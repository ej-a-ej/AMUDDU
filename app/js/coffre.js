/* AMUDDU iPhone : le code, facultatif, sur un dossier ou sur une sauvegarde. © E.J.A.
   MÊME FORMAT que la première version (index.html, « Dossier à code ») : ce qui est fermé là-bas s'ouvre ici, et l'inverse.
   Ne changer aucun réglage d'un seul côté : des dossiers ne s'ouvriraient plus.
   Chiffré dans le téléphone : PBKDF2-SHA-256 (600 000 tours), puis AES-GCM 256. Le code n'est jamais enregistré : oublié, le contenu est perdu.
   Fermé, l'app ne connaît que le nom, le type, la couleur et l'épingle. Ouvert, le contenu est en clair dans la mémoire seulement : ce qui s'écrit reste chiffré. */
"use strict";
const Coffre = {
  TOURS: 600000, DUREE: 180000, MIN: 10, MARQUE: [76, 89, 65, 49], ouverts: new Map(), suite: Promise.resolve(), fini: false,
  dispo: () => !!(window.crypto && crypto.subtle),

  /* ---------- chiffrer et relire ---------- */
  b64(u) { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); },
  de64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; },
  norme: (c) => String(c).normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " "),
  valide: (x) => !!(x && typeof x === "object" && typeof x.s === "string" && typeof x.iv === "string" && typeof x.c === "string" && x.t >= 100000 && x.t <= 5000000),
  async cle(code, sel, tours) {
    const m = await crypto.subtle.importKey("raw", new TextEncoder().encode(Coffre.norme(code)), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sel, iterations: tours }, m, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  },
  async coder(cle, texte) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: Coffre.b64(iv), c: Coffre.b64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, new TextEncoder().encode(texte)))) }; },
  async decoder(cle, x) { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: Coffre.de64(x.iv) }, cle, Coffre.de64(x.c))); },
  /* essaie un code. « abime » : le contenu fermé n'est plus entier ; « code » : ce n'est pas le bon */
  async essaie(code, x) {
    let sel; try { if (!Coffre.valide(x)) throw 0; sel = Coffre.de64(x.s); Coffre.de64(x.iv); } catch (e) { throw new Error("abime"); }
    const cle = await Coffre.cle(code, sel, x.t); try { return { cle, t: await Coffre.decoder(cle, x) }; } catch (e) { throw new Error("code"); }
  },

  /* ---------- un dossier ---------- */
  prendre: (f) => ({ notes: f.notes || "", lat: f.lat || "", lon: f.lon || "", numbers: f.numbers || [], photos: f.photos || [] }),
  vide: (f) => ({ notes: "", lat: "", lon: "", numbers: [], photos: (f.photos || []).map((p) => ({ id: p.id })), locked: true }),
  texte: (f) => JSON.stringify(Coffre.prendre(f)),
  coquille(f) { const o = { ...f, ...Coffre.vide(f) }; delete o.toJSON; return o; },
  /* ce qui aurait été écrit à côté pendant que le dossier était fermé (une version plus ancienne) n'est pas perdu */
  fondre(f, x) {
    f.notes = [f.notes, x.notes].filter(Boolean).join("\n"); if (x.lat) { f.lat = x.lat; f.lon = x.lon; }
    f.numbers = [...(f.numbers || []), ...fiches(x.numbers)]; const ph = fiches(x.photos); f.photos = [...ph, ...(f.photos || []).filter((p) => !ph.some((q) => q.id === p.id))];
  },
  ouvert: (f) => { const o = Coffre.ouverts.get(f.id); return !!o && o.f === f; },
  /* ce que l'écran doit montrer : fermé, même quand le rangement se termine encore */
  ferme: (f) => !!f.coffre && (!Coffre.ouvert(f) || !!Coffre.ouverts.get(f.id).clos),
  toucher(f, ms = Coffre.DUREE) { const o = Coffre.ouverts.get(f.id); if (o && o.f === f && !o.clos) o.fin = Date.now() + ms; },
  suivre(f, cle, vu) { Coffre.ouverts.set(f.id, { f, cle, vu, fin: Date.now() + Coffre.DUREE }); Object.defineProperty(f, "toJSON", { configurable: true, enumerable: false, value() { return Coffre.coquille(this); } }); },
  lacher(f) { Coffre.ouverts.delete(f.id); delete f.toJSON; (f.photos || []).forEach((p) => { const u = Photos.urls.get(p.id); if (u) { URL.revokeObjectURL(u); Photos.urls.delete(p.id); } }); },
  /* rechiffre ce qui a changé dans les dossiers ouverts ; un appel à la fois */
  maj() {
    return Coffre.suite = Coffre.suite.then(async () => {
      let change = false;
      for (const o of [...Coffre.ouverts.values()]) {
        if (Coffre.fini) return; if (!Store.card.folders.includes(o.f)) { Coffre.lacher(o.f); continue; }
        const t = Coffre.texte(o.f); if (t === o.vu) continue;
        const x = await Coffre.coder(o.cle, t); if (!Coffre.ouvert(o.f)) continue;
        o.f.coffre = { ...o.f.coffre, ...x }; o.vu = t; change = true;
      }
      if (change && !Coffre.fini) S.set("mt-card-v2", Store.card);
    }).catch(() => {});
  },
  /* le texte en clair ne s'en va que si la dernière modification est chiffrée */
  async fermer(f) {
    for (let i = 0; i < 5 && Coffre.ouvert(f) && !Coffre.fini; i++) {
      await Coffre.maj(); if (!Coffre.ouvert(f)) break;
      if (Coffre.texte(f) === Coffre.ouverts.get(f.id).vu) { Coffre.lacher(f); Object.assign(f, Coffre.vide(f)); Store.saveCard(); }
    }
  },
  /* met un code : on vérifie que l'on sait relire, puis que c'est bien écrit, AVANT d'enlever le texte en clair */
  async mettre(f, code, vif = () => true) {
    const sel = crypto.getRandomValues(new Uint8Array(16)), cle = await Coffre.cle(code, sel, Coffre.TOURS); if (!vif()) throw new Error("annule");
    const t = Coffre.texte(f), x = await Coffre.coder(cle, t); if ((await Coffre.decoder(cle, x)) !== t) throw new Error("relecture");
    f.coffre = { v: 1, s: Coffre.b64(sel), t: Coffre.TOURS, ...x }; Coffre.suivre(f, cle, t); Coffre.ouverts.get(f.id).pris = true; Store.saveCard();
    if (S.raw("mt-card-v2") !== JSON.stringify(Store.card)) { Coffre.lacher(f); delete f.coffre; Store.saveCard(); throw new Error("place"); }
    await Coffre.photos(f, cle, true);
    /* l'adresse recopiée de ce dossier dans « Je suis perdu » s'en va aussi : elle y serait restée lisible */
    if (S.get("k2-lost-addr", "") === f.id) ["k2-lost-addr", "k2-lost-addrtxt", "k2-lost-gps"].forEach(S.del);
    await Coffre.fermer(f); const o = Coffre.ouverts.get(f.id); if (o) delete o.pris;
  },
  async ouvrir(f, code, vif = () => true) {
    const { cle, t } = await Coffre.essaie(code, f.coffre); if (!vif()) throw new Error("annule");
    if (Coffre.ouvert(f)) { delete Coffre.ouverts.get(f.id).clos; Coffre.toucher(f); return; }
    Coffre.fondre(f, propre(JSON.parse(t)) || {}); Coffre.suivre(f, cle, t); Store.saveCard(); await Coffre.photos(f, cle, true);
  },
  /* enlève le code. Une photo qui n'a pas pu être remise en clair (mémoire pleine) garde le code en place : sans lui, elle serait perdue */
  async retirer(f) {
    const o = Coffre.ouverts.get(f.id); if (!o || o.f !== f) return; o.pris = true;
    try { if (await Coffre.photos(f, o.cle, false)) { await Coffre.photos(f, o.cle, true); throw new Error("photos"); } if (!Coffre.ouvert(f)) return; Coffre.lacher(f); delete f.coffre; f.locked = false; Store.saveCard(); } finally { delete o.pris; }
  },
  /* referme : l'écran se cache tout de suite, le rangement suit */
  async refermer(f) {
    const o = Coffre.ouverts.get(f.id); if (!o || o.f !== f || o.pris) return;
    if (!o.clos) { o.clos = true; if (curF() === f) { Layers.closeAll(); Coffre.dessine(); } }
    await Coffre.fermer(f); redraw("folders");
  },
  /* trois minutes sans y toucher : le dossier se referme. La boussole ouverte depuis ce dossier guide quelqu'un : on ne lui coupe pas la route */
  veille() {
    for (const o of [...Coffre.ouverts.values()]) {
      if (o.fin > Date.now() || o.pris) continue; const haut = Layers.top();
      if (curF() === o.f && haut && haut.el.matches(".full:not(.photos)")) Coffre.toucher(o.f); else Coffre.refermer(o.f);
    }
  },

  /* ---------- ses photos : chiffrées une par une, avec une marque au début ; le type reste « image » pour que la sauvegarde les emporte ---------- */
  async marquee(b) { try { const u = new Uint8Array(await b.slice(0, 4).arrayBuffer()); return Coffre.MARQUE.every((x, i) => u[i] === x); } catch (e) { return false; } },
  async photoCoder(cle, b) { const iv = crypto.getRandomValues(new Uint8Array(12)); return new Blob([new Uint8Array(Coffre.MARQUE), iv, await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, await b.arrayBuffer())], { type: b.type || "image/jpeg" }); },
  async photoLire(cle, b) { const u = new Uint8Array(await b.arrayBuffer()); return new Blob([await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(4, 16) }, cle, u.slice(16))], { type: b.type || "image/jpeg" }); },
  photo: async (f, b) => Coffre.ouvert(f) ? Coffre.photoCoder(Coffre.ouverts.get(f.id).cle, b) : b,
  async lire(id, b) {
    if (!b || !(await Coffre.marquee(b))) return b;
    for (const o of Coffre.ouverts.values()) if (!o.clos && (o.f.photos || []).some((p) => p.id === id)) try { return await Coffre.photoLire(o.cle, b); } catch (e) {}
    return undefined;
  },
  /* rend le nombre de photos restées comme avant. Une photo illisible, même avec le bon code, ne bloque pas les autres */
  async photos(f, cle, coder) {
    let reste = 0;
    for (const p of [...(f.photos || [])]) try {
      const b = await Photos.brut(p.id); if (!b) continue; const c = await Coffre.marquee(b); if (c === coder) continue;
      let n; try { n = coder ? await Coffre.photoCoder(cle, b) : await Coffre.photoLire(cle, b); } catch (e) { if (coder) reste++; continue; }
      await Photos.put(p.id, n);
    } catch (e) { reste++; }
    return reste;
  },

  /* ---------- une sauvegarde entière ---------- */
  async proteger(blob, code) {
    const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), cle = await Coffre.cle(code, sel, Coffre.TOURS), clair = await blob.arrayBuffer();
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, clair)); if ((await crypto.subtle.decrypt({ name: "AES-GCM", iv }, cle, c)).byteLength !== clair.byteLength) throw new Error("relecture");
    const m = [`{"eja_protege":1,"s":"${Coffre.b64(sel)}","t":${Coffre.TOURS},"iv":"${Coffre.b64(iv)}","c":"`]; for (let i = 0; i < c.length; i += 786432) m.push(new Blob([Coffre.b64(c.subarray(i, i + 786432))]));
    m.push("\"}"); return new Blob(m, { type: "application/json" });
  },
  /* rend le contenu, ou rien si la personne renonce */
  async lireFichier(x) {
    if (!Coffre.valide(x)) throw new Error("abime"); let y;
    await codeSheet({ title: U("bkAsk"), ok: U("cfOpen"), run: async (c) => { y = JSON.parse((await Coffre.essaie(c, x)).t); } }); return y;
  },

  /* ---------- ce qui s'affiche ---------- */
  /* ouvert ou fermé, l'écran n'a plus la même hauteur : on repart du haut */
  dessine() { const l = Nav.top(); if (l) l.el._y = 0; redF(); },
  ecran(f) {
    if (!Coffre.valide(f.coffre)) return note(U("cfBroken"), "warning");
    return `<div class="card cfc"><i class="tile big">${icon("lock-key-f")}</i><h2>${esc(U("cfClosed"))}</h2>${codeChamps()}<button class="btn" data-ok><span>${esc(U("cfOpen"))}</span></button><button class="btn plain" data-a="cfforgot">${esc(U("cfForgot"))}</button></div>`;
  },
  lie(el, f) { const w = $(".cfc", el); if (w) codeLie(w, { run: (c, vif) => Coffre.ouvrir(f, c, vif), fin: () => { haptic(12); Coffre.dessine(); redraw("folders"); } }); },
  bandeau: (f) => `<div class="card cfo">${icon("lock-key-open")}<p>${esc(U("cfOpenS"))}</p><button class="btn small soft" data-a="cfshut" data-v="${esc(f.id)}">${esc(U("cfShut"))}</button></div>`
};

/* les champs du code, les mêmes partout : un seul pour ouvrir, deux pour choisir */
const codeChamps = (deux) => {
  const n = codeChamps.n = (codeChamps.n || 0) + 1, un = (i, l) => `<label class="field"><span>${esc(l)}</span><input id="cf${n}-${i}" type="password" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="${deux && !i ? "next" : "go"}"></label>`;
  return `<div class="cff"><div class="form">${un(0, U("cfCode"))}${deux ? un(1, U("cfCode2")) : ""}<button type="button" class="row cfv" role="switch" aria-checked="false"><span class="row-t"><b>${esc(U("cfSee"))}</b></span><span class="switch"><i></i></span></button></div><p class="cferr" role="alert"></p></div>`;
};
/* « vif » dit si la fenêtre est encore là : fermée pendant le calcul, plus rien ne se fait */
const codeLie = (w, { deux, run, fin, vif = () => w.isConnected }) => {
  const champs = $$(".cff input", w), go = $("[data-ok]", w), err = $(".cferr", w), zone = w.closest("[data-scroll]") || $("[data-scroll]", w); let occupe = false;
  const dit = (t, i = 0) => { err.textContent = t; shake(champs[i].closest(".field")); champs[i].focus({ preventScroll: true }); champs[i].select(); };
  $(".cfv", w).onclick = (e) => { const b = e.currentTarget, on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", on); $(".switch", b).classList.toggle("on", on); champs.forEach((x) => { x.type = on ? "text" : "password"; }); haptic(); };
  const va = async () => {
    if (occupe) return; const c = champs[0].value, n = Coffre.norme(c); err.textContent = ""; if (!n) return dit("");
    if (deux && n.length < Coffre.MIN) return dit(U("cfShort")); if (deux && n !== Coffre.norme(champs[1].value)) return dit(U("cfDiff"), 1);
    occupe = true; go.classList.add("busy"); go.setAttribute("aria-busy", "true"); go.insertAdjacentHTML("afterbegin", icon("arrows-clockwise")); let mal;
    try { await run(c, vif); } catch (e) { mal = String(e && e.message); }
    occupe = false; if (!vif()) return; go.classList.remove("busy"); go.removeAttribute("aria-busy"); $(".ic", go).remove();
    if (mal === undefined) { champs.forEach((x) => { x.value = ""; }); fin(); } else { haptic(20); dit(U(mal === "code" ? "cfBad" : mal === "abime" ? "cfBroken" : "cfFail")); }
  };
  go.onclick = va;
  champs.forEach((x, i) => { x.addEventListener("keydown", (e) => { if (e.key !== "Enter" || e.isComposing) return; e.preventDefault(); champs[i + 1] ? champs[i + 1].focus() : va(); }); x.addEventListener("focus", () => setTimeout(() => { if (zone && document.activeElement === x) zone.scrollBy({ top: $(".cff", w).getBoundingClientRect().top - zone.getBoundingClientRect().top - (zone.contains(w) ? 90 : 8), behavior: "smooth" }); }, 340)); });
};
/* la feuille : quelques lignes à lire, le code, un bouton. Rend vrai quand c'est fait */
const codeSheet = ({ title, points = [], alerte, deux, ok, danger, run }) => new Promise((res) => {
  let fait = false, la = true;
  UI.sheet({ title, body: `${points.length ? `<div class="card privc cfp">${points.map(([i, t]) => `<p>${icon(i)}<span>${esc(t)}</span></p>`).join("")}</div>` : ""}${alerte ? note(alerte, "warning") : ""}${codeChamps(deux)}`, foot: `<button class="btn ${danger ? "danger" : ""}" data-ok><span>${esc(ok)}</span></button>`,
    onClose: () => { la = false; res(fait); }, ready: (w, close) => codeLie(w, { deux, run, vif: () => la, fin: () => { fait = true; close(); } }) });
});

A.cfset = async (b, v) => {
  const f = Store.folder(v); if (!f || f.coffre) return; if (!Coffre.dispo()) { UI.toast(U("cfFail"), "warning", 3600); return; }
  if (!(await codeSheet({ title: U("cfT"), deux: true, ok: U("cfT"), alerte: U("cfLost"), points: [["pencil-line", U("cfHow")], ["lifebuoy", U("cfHelp")], ["folder-simple", U("cfName")], S.get("k2-lost-addr", "") === f.id ? ["compass", U("cfAddr", N(7))] : null].filter(Boolean), run: async (c, vif) => { await Coffre.mettre(f, c, vif); if (curF() === f) Coffre.dessine(); redraw("folders"); } }))) return;
  haptic(12); Prep.check(true);
  /* une sauvegarde d'avant le code contient encore le dossier lisible */
  if (!S.get("k2-last-backup", null)) UI.toast(U("cfClosed"), "lock-key-f"); else if (await UI.ask({ title: U("cfClosed"), text: U("cfAfter"), ok: T("save"), cancel: U("later") })) A.backup();
};
A.cfshut = (b, v) => { const f = Store.folder(v); if (!f) return; haptic(12); Coffre.refermer(f); };
A.cfoff = async (b, v) => {
  const f = Store.folder(v); if (!f || Coffre.ferme(f)) return; Coffre.toucher(f);
  if (!(await UI.ask({ title: U("cfOff"), text: U("cfOffS"), ok: U("cfOff") })) || Coffre.ferme(f)) return;
  try { await Coffre.retirer(f); } catch (e) { UI.toast(U("cfFail"), "warning", 3600); } redF(); redraw("folders");
};
A.cfforgot = () => UI.ask({ title: U("cfForgot"), text: U("cfForgotS") });

setInterval(Coffre.veille, 4000);
["visibilitychange", "pageshow"].forEach((k) => addEventListener(k, () => { if (!document.hidden) Coffre.veille(); }, true));
/* un geste sur l'écran du dossier, ou dans ce qu'il a ouvert, repousse la fermeture ; s'il arrive trop tard (téléphone resté en veille), le dossier se referme */
["pointerdown", "keydown"].forEach((k) => addEventListener(k, () => { if (!Coffre.ouverts.size) return; Coffre.veille(); const f = curF(); if (f) Coffre.toucher(f); }, { passive: true, capture: true }));
