/* AMUDDU iPhone : SOS, je suis perdu, page libre, où j'ai mal, soins, boussole, lecteur, QR, PDF, rappels. */
"use strict";

/* ================= SOS : 3 appuis ================= */
const SOSC = ["#b3261e", "#d99a00", "#d9660a", "#b3261e"];
const sosText = () => { const p = Geo.last; return U("sosMsg") + (p ? ` ${Geo.link(p.lat.toFixed(5), p.lon.toFixed(5))} (${p.lat.toFixed(5)} ${p.lon.toFixed(5)})` : " ?"); };
P.sosbox = () => { const a = Store.sos(), n = Store.sosNames(); return a.length ? a.map((x) => `<div class="sr"><span class="av">${esc((n[x] || "?")[0])}</span><b>${esc(n[x] || x)}</b><a class="ib" data-sms="${esc(x)}" href="${esc(smsUrl(x, sosText()))}" aria-label="SMS ${esc(n[x] || x)}">${icon("chat-circle-text")}</a><a class="ib" target="_blank" rel="noopener" data-wa="${esc(x)}" href="${esc(waUrl(x, sosText()))}" aria-label="WhatsApp ${esc(n[x] || x)}">${icon("whatsapp-logo")}</a><a class="ib" href="tel:${esc(digits(x))}" aria-label="${esc(O(83))} ${esc(n[x] || x)}">${icon("phone")}</a></div>`).join("") : `<button class="sr add" data-a="soscontacts">${icon("plus")}<b>${esc(T("okNone"))}</b></button>`; };
P.sosnums = () => emGrid();
A.sos = (b) => {
  haptic(20); let n = 0, t = 0, off = null, sent = false;
  UI.full({
    from: b && b.closest ? b.closest("#sos,.ong-b") || b : null, tone: SOSC[0], cls: "sosfull", label: "SOS", body: `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button><span class="gps" id="sGps"><i></i><b>${esc(O(59))}</b></span></div>
    <div class="sos-c"><div class="waves"><i></i><i></i><i></i></div><button class="sos-b" aria-label="SOS"><svg viewBox="0 0 280 280" aria-hidden="true"><circle class="bg" cx="140" cy="140" r="122"/>${[0, 1, 2].map((i) => `<circle class="arc" cx="140" cy="140" r="122" pathLength="100" transform="rotate(${-88 + i * 120} 140 140)"/>`).join("")}</svg><b>SOS</b></button><p class="sos-t" aria-live="assertive">${esc(U("sosTap"))}</p></div>
    <div class="sos-l stagger">${part("sosbox")}<p class="sos-n">${esc(U("sosNot"))} <button data-a="country">${esc(countryName(country()))}${icon("caret-down")}</button></p>${part("sosnums")}${meFull() ? `<button class="sr add" data-a="idshow">${icon("identification-card")}<b>${esc(U("idT"))}</b>${icon("caret-right")}</button>` : ""}</div>`,
    onClose: () => { clearTimeout(t); off && off(); UI.sync(); },
    ready: (w) => {
      const btn = $(".sos-b", w), txt = $(".sos-t", w), arcs = $$(".arc", w), g = $("#sGps", w), waves = $$(".waves i", w);
      /* la position se cherche dès l'ouverture, pour être prête au 3e appui */
      const upd = () => { $$("[data-sms]", w).forEach((a) => { a.href = smsUrl(a.dataset.sms, sosText()); }); $$("[data-wa]", w).forEach((a) => { a.href = waUrl(a.dataset.wa, sosText()); }); const o = $("#sosOpen", w); if (o) o.href = smsUrl(Store.sos(), sosText()); };
      const lost = () => { if (!Geo.last) { g.className = "gps no"; $("b", g).textContent = U("posNo"); } };
      if (Geo.last && Date.now() - Geo.last.ts > 600000) Geo.last = null;
      off = Geo.on((p) => { g.className = "gps ok"; $("b", g).textContent = `${U("posOk")} · \u2066±${Math.round(p.acc || 0)} m\u2069`; upd(); }, lost); if (!Geo.ok()) lost(); setTimeout(lost, 12000);
      const reset = () => { n = 0; arcs.forEach((a) => a.classList.remove("on")); w.style.setProperty("--tone", SOSC[0]); if (!sent) txt.textContent = U("sosTap"); };
      const press = () => {
        n++; clearTimeout(t); haptic(30); const i = waves[(n - 1) % 3]; i.style.animation = "none"; i.offsetWidth; i.style.animation = ""; i.classList.add("go"); arcs[n - 1] && arcs[n - 1].classList.add("on"); w.style.setProperty("--tone", SOSC[n]); btn.animate([{ transform: "scale(.93)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 420, easing: EASE });
        if (n < 3) { txt.textContent = U("sosMore", 3 - n); t = setTimeout(reset, 4000); return; }
        fire();
      };
      const fire = () => {
        const l = Store.sos(); sent = true; upd(); w.classList.add("fired"); if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 120]);
        if (!l.length) { txt.innerHTML = esc(T("okNone")); shake($(".sos-l", w)); setTimeout(reset, 900); return; }
        txt.innerHTML = `<a class="btn white" id="sosOpen" href="${esc(smsUrl(l, sosText()))}">${icon("paper-plane-tilt")}<span>${esc(U("sosOpen"))}</span></a><small>${esc(U("sosSend"))}</small>`; if (!FRAMED) openUrl(smsUrl(l, sosText())); setTimeout(reset, 1200);
      };
      btn.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); }); btn.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(); } });
    }
  });
};

/* ================= FACE À FACE ================= (js/duo.js, chargé en silence après le démarrage) */
A.duo = async (b, v, e, x) => { const src = b && b.closest ? b.closest(".bt,.ong-b,.row,.compo") : null; if (x !== undefined && S.get("k2-ff-voice", true) && Voix.has(other())) Voix.prime(); if ((await Promise.all([AMU.load("js/icons2.js"), AMU.load("js/duo.js")])).every(Boolean)) { await need(other()); Duo.open(src, x); } };

/* ================= JE SUIS PERDU·E ================= */
/* un dossier « liste à cocher » (☐ passeport…) n'est pas un lieu : ces lignes ne se montrent jamais comme une adresse */
const noTick = (t) => String(t || "").split("\n").filter((x) => !/^\s*[☐☑]/.test(x)).join("\n").trim();
const placeText = (f) => { const n = noTick(f.notes); return n || f.lat || n === String(f.notes || "").trim() ? [f.name, n].filter(Boolean).join("\n") : ""; };
const LI = ["bed", "stethoscope", "hospital", "pill", "buildings", "train", "airplane-tilt", "shield-star", "bank"];
/* les mêmes lieux dans js/mots/ : hôtel, médecin, hôpital, pharmacie, centre-ville, gare, aéroport, police, ambassade */
const LW = [7, 52, 1, 0, 16, 3, 6, 15, 20];
const Lost = { what: () => S.get("k2-lost-what", 0), l: () => { const o = other(); return D.LOST[o] ? o : "en"; },
  /* « Je cherche : » et le lieu, dans une langue complète ou ajoutée */
  goal(l, w) { const h = D.LOST[l] || D.LOST.en; return h[1] ? [h[1], h[2][w]] : ["", Say.join(Say.d(l).s[1], Say.d(l).w[LW[w]], l) || h[2][w]]; },
  ids(l, w = Lost.what()) { const x = { s: 1, w: LW[w] }; return Say.has(x, l) ? ["l", ...Say.ids(x, l)] : null; },
  addr() { const t = String(S.get("k2-lost-addrtxt", "") || "").trim(), x = noTick(t), f = x !== t && Store.folder(S.get("k2-lost-addr", "")); return f && x === String(f.name || "").trim() ? "" : x; }, gps: () => String(S.get("k2-lost-gps", "") || ""), pos() { const [a, b] = Lost.gps().split(/,\s*/).map(Number); return a && b ? { lat: a, lon: b } : null; }, say(w = Lost.what()) { const h = D.LOST[Lost.l()], g = Lost.goal(Lost.l(), w); return `${h[0]} ${g[0]} ${g[1]}${Lost.addr() ? ". " + Lost.addr() : ""}`; } };
/* ---------- choisir parmi soixante langues : les dernières servies d'abord, puis une recherche, dans toutes les écritures ---------- */
const langRec = () => S.get("k2-lang-rec", []).filter(known), langUsed = (l) => S.set("k2-lang-rec", [l, ...langRec().filter((x) => x !== l)].slice(0, 6));
const langOrder = (...top) => [...new Set([...top.filter(known), ...langRec(), ...Object.keys(D.ALL).sort((a, b) => nameOf(a).localeCompare(nameOf(b), "en"))])];
const langGrid = (cur, only) => { const all = langOrder().filter((l) => !only || only.includes(l)), /* d'abord celles dont on a sans doute besoin : les dernières, celles du pays, celles du téléphone */
  rec = [...new Set([...langRec(), ...words(D.COUNTRY_LANG[country()]), ...(navigator.languages || []).map((x) => { const k = x.toLowerCase().split("-")[0]; return AMU.tel[k] || k; }), "en", "ar", "es"])].filter((l) => known(l) && all.includes(l)).slice(0, 6), cell = (l) => { const s = langIn(l), n = nameOf(l); return `<button class="lgc ${l === cur ? "on" : ""}" role="radio" aria-checked="${l === cur}" data-l="${l}"><span><b lang="${tagOf(l)}" dir="auto">${esc(n)}</b>${s && norm(s) !== norm(n) ? `<small>${esc(s)}</small>` : ""}</span>${l === cur ? icon("check") : Voix.has(l) ? icon("speaker-high") : ""}</button>`; }; return `<label class="srch">${icon("magnifying-glass")}<input type="search" enterkeyhint="search" autocomplete="off" placeholder="${esc(U("langFind"))}" aria-label="${esc(U("langFind"))}" dir="auto"></label>${rec.length > 1 ? `<div class="lgs"><h2>${esc(U("langRec"))}</h2><div class="lgrid" role="radiogroup">${rec.map(cell).join("")}</div></div>` : ""}<div class="lgs all"><h2>${esc(U("langAll"))}</h2><div class="lgrid" role="radiogroup">${all.map(cell).join("")}</div></div>`; };
const langBind = (w, pick) => { const q = $(".srch input", w); q.addEventListener("input", () => { const v = norm(q.value); $$(".lgs:not(.all)", w).forEach((e) => { e.hidden = !!v; }); $$(".lgs.all .lgc", w).forEach((b) => { b.hidden = !!v && !norm(b.textContent + " " + langIn(b.dataset.l, "fr") + " " + langIn(b.dataset.l, "en")).includes(v); }); }); w.addEventListener("click", (e) => { const b = e.target.closest("[data-l]"); if (b) { haptic(12); pick(b.dataset.l); } }); };
const langMenu = (cur, cb, only, title = U("theirLang")) => UI.sheet({ title, tall: true, body: langGrid(cur, only), ready: (w, close) => langBind(w, async (l) => { close(); await need(l); langUsed(l); cb(l); }) });
/* « votre langue » écrit dans plusieurs écritures : la personne en face comprend qu'elle peut changer */
const YOURS = ["Your language", "Votre langue", "Su idioma", "لغتك", "您的语言", "Ваш язык", "Lugha yako", "あなたの言語", "Diliniz"];
const lpick = (l) => `<button class="lpick">${icon("globe")}<span><span class="vh">${YOURS[0]} </span><small class="yours" aria-hidden="true">${YOURS.map((y, i) => `<i style="--i:${i}">${y}</i>`).join("")}</small><b>${esc(nameOf(l))}</b></span>${icon("caret-down")}</button>`;
/* le nom d'une langue tient dans sa case : sans parenthèse, plus petit ou sur deux lignes s'il le faut */
const pairName = (n) => { const t = n.replace(/ \(.*\)$/, ""), z = t.length; return `<b${z > 20 ? ` class="two"` : z > 12 ? ` style="--k:${Math.max(.74, 12.5 / z).toFixed(2)}"` : ""}>${esc(t)}</b>`; };
const pair = () => `<div class="pair"><button data-a="mylang"><small>${esc(U("myLang"))}</small>${pairName(LG.name())}</button><button class="swp" data-a="swap" aria-label="${esc(O(47))}">${icon("arrows-left-right")}</button><button data-a="other"><small>${esc(U("theirLang"))}</small>${pairName(nameOf(other()))}${icon("caret-down", "cv")}</button></div>`;
P.pair = pair;
/* la langue d'en face a changé : tout ce qui l'affiche se redessine */
const pairChanged = () => { Near.ix = null; redraw("pair", "lostcard", "lostbtn", "recents", "shelves", "rayon", "cstart", "cwords", "cfoot", "quiz", "ldraft"); $$(".t-ff .ffo").forEach((e) => { const l = other(); e.textContent = Say.text(0, l); e.lang = tagOf(l); e.dir = dirOf(l); }); $$(".write").forEach((w) => w._again && w._again()); Voix.has(other()) && idle(() => Voix.fetch(other()).catch(() => {})); };
A.other = () => langMenu(other(), (l) => { S.set("k2-other-lang", l); pairChanged(); });
A.mylang = () => langMenu(LG.code(), (l) => setLang(l), null, U("myLang"));
/* on passe le téléphone : toute l'app prend la langue de l'autre, et la mienne devient la sienne */
A.swap = async (b) => {
  const o = other(), mine = LG.mine(); if (o === mine) return; haptic(14); await need(o);
  const box = b.closest(".pair"), [x, , y] = box.children;
  if (!REDUCED()) { const d = y.getBoundingClientRect().left - x.getBoundingClientRect().left, k = { duration: 300, easing: EASE_IO }; b.animate([{ transform: "rotate(0)" }, { transform: "rotate(180deg)" }], k); x.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${d}px)`, opacity: .2 }], k); await y.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-d}px)`, opacity: .2 }], k).finished.catch(() => {}); }
  S.set("k2-other-lang", mine); await setLang(o); UI.toast(U("swapMsg"), "hand-waving", 4200);
};
P.lostgrid = () => { const m = D.LOST[LANG] || D.LOST.en; return `<div class="goals">${m[2].map((x, i) => `<button class="wh ${i === Lost.what() ? "on" : ""}" data-a="lostwhat" data-v="${i}" aria-pressed="${i === Lost.what()}">${icon(LI[i])}<small>${esc(x)}</small></button>`).join("")}</div>`; };
P.lostcard = () => { const l = Lost.l(), me = LG.mine(), w = Lost.what(), h = D.LOST[l], m = D.LOST[me] || D.LOST.en, a = Lost.addr(), g = Lost.gps(); return `<div class="lcard" lang="${tagOf(l)}" dir="${dirOf(l)}"><p>${esc(h[0])}</p><h2>${icon(LI[w])}<span>${esc(Lost.goal(l, w).join(" ").trim())}</span></h2>${a || g ? `<div class="ladr" dir="auto">${icon("map-pin-f")}<span>${esc(a)}${g ? `<small>GPS ${esc(g)}</small>` : ""}</span></div>` : ""}<div class="lmine" lang="${tagOf(me)}" dir="${dirOf(me)}">${sayBtn(Lost.say(), l, "", Lost.ids(l))}<span>${esc(m[0])} ${esc(Lost.goal(me, w).join(" ").trim())}</span></div></div>`; };
P.lostaddr = () => { const has = Lost.addr() || Lost.gps(), src = Store.card.folders.filter((f) => f.lat || placeText(f)).map((f) => ({ id: f.id, n: clean(Store.fname(f)), i: FI[f.type] })); return `<div class="form">${field({ id: "la", label: T("addrTxt"), value: Lost.addr(), inp: "laddr", area: 2, ph: T("addrPh") })}</div><div class="chips"><button class="chip" data-a="lostgps">${icon("crosshair")}${esc(T("gpsBtn"))}</button>${src.map((s) => `<button class="chip ${S.get("k2-lost-addr", "") === s.id ? "on" : ""}" data-a="lostsrc" data-v="${esc(s.id)}">${icon(s.i)}${esc(s.n)}</button>`).join("")}${has ? `<button class="chip" data-a="lostclr">${icon("x")}${esc(T("addrClear"))}</button>` : ""}</div>${has ? "" : note(T("addrWarn"), "warning")}`; };
P.lostbtn = () => `<div class="two"><button class="btn" data-a="lostshow">${icon("hand-waving")}<span>${esc(T("lostBig"))}</span></button>${Lost.pos() ? `<button class="btn soft sq" data-a="compasslost" aria-label="${esc(U("compass"))}">${icon("compass")}</button>` : ""}</div>`;
P.ldraft = () => drafts();
Screens.lost = () => ({ tone: COL.green, title: N(7), art: Art.lost, body: `${part("lostway")}${part("pair")}${sec(T("lostWhat"), part("lostgrid"))}${part("lostaddr")}${part("lostcard")}${part("ldraft")}`, foot: part("lostbtn") });
A.lost = (b) => Nav.push("lost", {}, b && b.closest && b.closest(".bt,.ong-b"));
A.lostwhat = (b, v) => { S.set("k2-lost-what", +v); haptic(); $$(".wh").forEach((x) => { const on = x.dataset.v === v; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); redraw("lostcard"); const c = $(".lcard h2"); c && anim(c, [{ transform: "translateY(10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260 }); };
I.laddr = (v) => { S.set("k2-lost-addrtxt", v); redraw("lostcard"); clearTimeout(I.lt); I.lt = setTimeout(() => Prep.check(true), 1500); };
A.lostgps = async (b) => { b.classList.add("busy"); UI.toast(T("gpsWait"), "crosshair"); try { const p = await Geo.now(30000); S.set("k2-lost-gps", p.lat.toFixed(5) + ", " + p.lon.toFixed(5)); redraw("lostaddr", "lostcard", "lostbtn"); UI.toast(T("gpsOk"), "map-pin"); } catch (e) { b.classList.remove("busy"); UI.toast(FRAMED ? U("preview") : T("gpsErr"), "warning"); } };
A.lostsrc = (b, v) => { const f = Store.folder(v); S.set("k2-lost-addr", v); S.set("k2-lost-addrtxt", placeText(f)); S.set("k2-lost-gps", f && f.lat ? f.lat + ", " + f.lon : ""); haptic(); redraw("lostaddr", "lostcard", "lostbtn"); };
A.lostclr = () => { ["k2-lost-addrtxt", "k2-lost-addr", "k2-lost-gps"].forEach((k) => S.set(k, "")); redraw("lostaddr", "lostcard", "lostbtn"); };
A.compasslost = (b) => { const p = Lost.pos(); Compass.open(b, p.lat, p.lon, Lost.addr().split("\n")[0]); };
/* ---------- la réponse : un chemin, composé touche après touche par la personne qui aide ---------- */
/* flèches, minutes de marche et transports servent autant de fois qu'il faut ; « je vous accompagne » et « je ne sais pas », une seule */
const WK = ["arrow-left", "arrow-up", "arrow-right", "arrow-down", 5, 10, 20, "taxi", "bus", "train", "handshake", "question"], ONCE = 10;
const mins = (n, l, d = "short") => { try { return new Intl.NumberFormat(l + "-u-nu-latn", { style: "unit", unit: "minute", unitDisplay: d }).format(n); } catch (e) { return n + " min"; } };
const Way = {
  key: "k2-lost-way",
  /* gardé un jour, puis effacé : un vieil itinéraire serait trompeur */
  get() { const o = S.get(Way.key, null); if (o && !(Date.now() - o.t < 864e5)) { S.del(Way.key); return null; } return o && Array.isArray(o.r) && o.r.length && o.r.every((i) => WK[i]) && LI[o.w] ? o : null; },
  /* des minutes qui se suivent s'additionnent : 5 et 10 font 15 */
  steps: (r) => r.reduce((a, i, n) => { const m = WK[i] > 0 ? WK[i] : 0, p = a[a.length - 1]; if (m && p && p.m) { p.m += m; p.n.push(n); } else a.push({ i, m, n: [n] }); return a; }, []),
  text: (s, l, d) => s.m ? mins(s.m, l, d) : (D.WAY[l] || D.WAY.en)[s.i < 4 ? s.i + 1 : s.i - 2],
  say: (r, l) => Way.steps(r).map((s) => Way.text(s, l, "long")).join(". ") + ".",
  /* ids : chaque étape garde son identité d'un dessin à l'autre, et peut être retirée */
  html: (r, w, l, ids) => `<ol class="way"><li class="w0" aria-hidden="true" data-id="w0"><i class="nd"></i></li>${Way.steps(r).map((s) => { const t = esc(Way.text(s, l)); return `<li class="${s.m ? "wm" : ""}" ${ids ? `data-id="s${ids[s.n[0]]}"` : ""}><i class="nd">${icon(s.m ? "person-simple-walk" : WK[s.i])}</i><b>${t}</b>${ids ? `<button class="wx" data-n="${s.n}" aria-label="${esc(O(87))} : ${t}">${icon("x")}</button>` : ""}</li>`; }).join("")}<li class="w1" data-id="w1"><i class="nd">${icon(LI[w])}</i><b>${esc(cap((D.LOST[l] || D.LOST.en)[2][w]))}</b></li></ol>`
};
/* sur l'écran « Je suis perdu·e » : l'itinéraire reçu, dans ma langue, à relire en marchant */
P.lostway = () => { const o = Way.get(); return !o || o.r.every((i) => i === 11) ? "" : `<div class="lcard wayc"><div class="way-h"><div><h2>${esc(O(51))}</h2><small><bdi>${hm(new Date(o.t))}</bdi></small></div>${sayBtn(Way.say(o.r, LANG), LANG)}</div>${Way.html(o.r, o.w, LANG)}<div class="way-f"><button data-a="lostshow" data-v="keep">${icon("pencil-simple")}<span>${esc(U("edit"))}</span></button><button data-a="wayclr">${icon("trash")}<span>${esc(O(87))}</span></button></div></div>`; };
const wayUndo = (back) => UI.toast(T("replyClear"), "trash", 5000, { label: T("cancel"), do: back });
A.wayclr = async (b) => { const o = S.get(Way.key, null); S.del(Way.key); haptic(12); await collapse(b.closest(".wayc")); redraw("lostway"); wayUndo(() => { S.set(Way.key, o); redraw("lostway"); }); };
/* v = "keep" : on reprend l'itinéraire affiché ; sinon la question est neuve, et l'ancien reste gardé tant que rien n'est touché */
A.lostshow = (b, v) => {
  const old = Way.get(), keep = v === "keep" && old, goal = keep ? old.w : Lost.what(); let seq = 0, touched = false, r = keep ? old.r.map((i) => ({ i, id: ++seq })) : [];
  const nums = () => r.map((x) => x.i), save = () => { touched = true; if (r.length) S.set(Way.key, { t: Date.now(), w: goal, r: nums() }); else if (old && !keep) S.set(Way.key, old); else S.del(Way.key); };
  /* en refermant, l'itinéraire attend en haut de l'écran */
  const onClose = () => { if (!touched) return; redraw("lostway"); const c = $('[data-part="lostway"] .wayc'), s = c && c.closest(".scroll"); if (s) { s.scrollTop = 0; anim(c, [{ transform: "translateY(-18px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: 140, fill: "backwards" }); } };
  UI.full({ from: b, tone: COL.green, cls: "show lostfull", body: "<div></div>", onClose, ready: function draw(w) {
    const l = Lost.l(), me = LG.mine(), h = D.LOST[l], m = D.LOST[me] || D.LOST.en, go = Lost.goal(l, goal), a = Lost.addr(), g = Lost.gps(), theirs = `lang="${tagOf(l)}" dir="${dirOf(l)}"`, my = `lang="${tagOf(me)}" dir="${dirOf(me)}"`, X = D.WAY[l] || D.WAY.en;
    const keyOf = (k, i) => k > 0 ? `<button data-r="${i}" class="k2"><span>${icon("person-simple-walk")}<b>${k}</b></span> <small>${esc(mins(k, l).replace(k, "").trim())}</small></button>` : `<button data-r="${i}" class="${i < 4 ? "k1" : ""}" ${i < ONCE ? "" : 'aria-pressed="false"'}>${icon(k)}<small>${esc(Way.text({ i }, l))}</small></button>`;
    w.innerHTML = `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button>${lpick(l)}${sayBtn(Lost.say(goal), l, "round", Lost.ids(l, goal))}</div>
    <div class="full-scroll" data-scroll><div class="shout stagger"><p ${theirs} data-id="p">${esc(h[0])}</p><h1 ${theirs} data-id="h">${icon(LI[goal])}<span>${go[0] ? `<small>${esc(go[0])}</small> ` : ""}${esc(go[1])}</span></h1>${a || g ? `<div class="ladr" dir="auto" data-id="a">${icon("map-pin-f")}<span>${esc(a)}${g ? `<small>GPS ${esc(g)}</small>` : ""}</span></div>` : ""}${l !== me ? `<p class="inmy" ${my} data-id="m">${esc(T("lostMine"))} ${esc(m[0])} ${esc(Lost.goal(me, goal).join(" ").trim())}</p>` : ""}<div class="wzone" ${my}></div></div></div>
    <div class="tkeys"><div class="tkeys-h"><div ${theirs}><h2>${esc(X[0])}</h2><p class="mut" ${my}>${esc(T("replyT"))}</p></div><button class="round" data-undo aria-label="${esc(T("cancel"))}">${icon("backspace")}</button></div><div class="rgrid" lang="${tagOf(l)}" dir="ltr">${WK.map(keyOf).join("")}</div><p class="vh" aria-live="polite" ${my}></p></div>`;
    const zone = $(".wzone", w), sc = $(".full-scroll", w), undo = $("[data-undo]", w), all = (s) => $$(s, w), byId = (id) => $(`[data-id="${id}"]`, w);
    const fill = () => {
      zone.innerHTML = r.length ? `<div class="way-h" data-id="t"><h2>${esc(O(51))}</h2>${sayBtn(Way.say(nums(), LANG), LANG)}<button class="round" data-clr aria-label="${esc(T("replyClear"))}">${icon("trash")}</button></div>${Way.html(nums(), goal, LANG, r.map((x) => x.id))}` : "";
      undo.disabled = !r.length; [10, 11].forEach((i) => { const on = r.some((x) => x.i === i), k = $(`[data-r="${i}"]`, w); k.classList.toggle("on", on); k.setAttribute("aria-pressed", on); });
    };
    /* la touche s'envole vers sa place dans le chemin */
    const fly = (key, nd) => { const o = w.getBoundingClientRect(), f = $(".ic", key).getBoundingClientRect(), z = nd.getBoundingClientRect(), c = nd.cloneNode(true), d = 360; c.classList.add("fly"); c.style.cssText = `left:${z.left - o.left}px;top:${z.top - o.top}px;width:${z.width}px;height:${z.height}px`; w.append(c); nd.animate([{ opacity: 0 }, { opacity: 0 }], { duration: d - 20 }); c.animate([{ transform: `translate(${f.left + f.width / 2 - z.left - z.width / 2}px,${f.top + f.height / 2 - z.top - z.height / 2}px) scale(.72)` }, { transform: "none" }], { duration: d, easing: EASE_IOS }).finished.catch(() => {}).finally(() => c.remove()); };
    /* change le chemin ; tout ce qui reste glisse de son ancienne place à la nouvelle, même au milieu d'un mouvement */
    const move = (change, key) => {
      const was = new Map(all("[data-id]").map((x) => [x.dataset.id, [x, x.getBoundingClientRect()]])), o = w.getBoundingClientRect(), v0 = sc.getBoundingClientRect(), still = REDUCED();
      all(".fly").forEach((x) => x.remove()); change(); save(); fill(); if (key) sc.scrollTop = 1e6;
      const last = key && Way.steps(nums()).find((s) => s.n.includes(r.length - 1)), li = last && byId("s" + r[last.n[0]].id); $("[aria-live]", w).textContent = last ? Way.text(last, LANG, "long") : "";
      if (still) { li && anim(li, [{ opacity: 0 }, { opacity: 1 }], { fill: "backwards" }); return; }
      let shift = 0; const first = !was.has("w0"), o3 = { duration: 380, easing: EASE, id: "mv" };
      all("[data-id]").forEach((x) => { x.getAnimations().forEach((q) => q.id === "mv" && q.cancel()); const p = was.get(x.dataset.id), d = p ? p[1].top - x.getBoundingClientRect().top : shift; if (p && Math.abs(d) > .5) { x.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], o3); if (!zone.contains(x)) shift = d; } else if (!p && x !== li) x.animate([{ transform: `translateY(${first ? d : 0}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], o3); });
      if (li) { fly(key, $(".nd", li)); anim($("b", li), last.n.length > 1 ? [{ transform: "scale(1.16)" }, { transform: "none" }] : [{ transform: `translateX(${-14 * RS()}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, delay: last.n.length > 1 ? 200 : 90, fill: "backwards" }); if (last.n.length < 2) { $(".wx", li).animate([{ opacity: 0 }, { opacity: .66 }], { duration: 200, delay: 180, fill: "backwards" }); li.parentNode.animate(first ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: `inset(0 0 ${li.offsetHeight}px 0)` }, { clipPath: "inset(0 0 0 0)" }], { duration: 380, delay: first ? 160 : 0, easing: EASE, fill: "backwards", pseudoElement: "::before" }); } }
      was.forEach(([x, q], id) => { if (byId(id) || q.top < v0.top || q.bottom > v0.bottom) return; const c = document.createElement(x.tagName === "LI" ? "ol" : "div"); x.removeAttribute("data-id"); c.className = "way out"; c.setAttribute("aria-hidden", "true"); c.style.cssText = `left:${q.left - o.left}px;top:${q.top - o.top}px;width:${q.width}px`; c.append(x); w.append(c); c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 170, easing: EASE, fill: "forwards" }).finished.catch(() => {}).finally(() => c.remove()); });
    };
    fill(); if (r.length) requestAnimationFrame(() => { sc.scrollTop = 1e6; });
    $(".lpick", w).onclick = () => langMenu(l, (x) => { S.set("k2-other-lang", x); draw(w); pairChanged(); });
    $(".rgrid", w).onclick = (e) => {
      const k = e.target.closest("[data-r]"); if (!k) return; const i = +k.dataset.r; haptic(12);
      if (i >= ONCE && r.some((x) => x.i === i)) return move(() => { r = r.filter((x) => x.i !== i); });
      if (r.length > 39) return shake(k); move(() => { r.push({ i, id: ++seq }); }, k);
    };
    undo.onclick = () => { haptic(12); move(() => { r = r.slice(0, -1); }); if (!r.length) $("[data-r]", w).focus({ preventScroll: true }); };
    zone.onclick = (e) => {
      const x = e.target.closest("[data-n],[data-clr]"); if (!x) return; haptic(12);
      if (x.dataset.n) { const n = x.dataset.n.split(",").map(Number); move(() => { r = r.filter((_, i) => !n.includes(i)); }); undo.focus({ preventScroll: true }); return; }
      const kept = r; move(() => { r = []; }); wayUndo(() => { if (w.isConnected) move(() => { r = kept; }); else { r = kept; save(); redraw("lostway"); } });
    };
  } });
};

/* ================= PAGE LIBRE ================= */
const CUES = ["HELLO", "I AM LOST", "HELP", "PAIN", "WHERE?", "HOW MUCH?", "WATER", "FOOD", "DOCTOR", "POLICE", "PHONE", "YES", "NO", "THANK YOU"];
A.free = (b) => UI.full({ from: b && b.closest ? b.closest(".bt,.ong-b,.btn") || b : null, tone: COL.ochre, cls: "freefull", label: N(8), body: "<div></div>", ready: (w) => {
  const st = { w: [], z: new Set(), p: null, side: "front" }, a = Lost.addr(), g = Lost.gps();
  w.innerHTML = `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button><span></span><button class="round" data-all aria-label="${esc(T("allClear"))} / Clear">${icon("trash")}</button></div><div class="msg" aria-live="polite"><p>…</p></div><div class="full-scroll" data-scroll><div class="paper" dir="ltr"><p class="mut" dir="auto">${esc(T("freeIntro"))}</p><h2>${esc(T("step1"))} <small>TAP A WORD</small></h2><div class="cues">${CUES.map((c) => `<button data-c="${c}">${c}</button>`).join("")}</div><h2>${esc(T("step2"))} <small>WHERE</small></h2>${seg("fside", [["front", esc(U("front")) + " · FRONT"], ["back", esc(U("backv")) + " · BACK"]], "front")}<div class="bwrap">${Body.svg("front")}</div><h2>${esc(T("step3"))} <small>PAIN 0–10</small></h2><div class="pain0"><div class="pf"></div><input type="range" min="0" max="10" step="1" value="0" aria-label="Pain"></div><h2>${esc(T("step4"))} <small>WRITE · DRAW</small></h2><div class="draw"><canvas width="1000" height="640" role="img" aria-label="${esc(T("freeDraw"))}"></canvas><button class="round" data-clr aria-label="${esc(T("freeClear"))}">${icon("eraser")}</button></div>${a || g ? `<h2>${esc(T("freeAddr"))} <small>ADDRESS</small></h2><div class="ladr" dir="auto">${icon("map-pin-f")}<span>${esc(a)}${g ? `<small>GPS ${esc(g)}</small>` : ""}</span></div>` : ""}</div></div>`;
  const msg = () => { const p = st.w.concat(st.z.size ? [[...st.z].map((z) => Body.en[z] || z).join(", ")] : []).concat(st.p != null ? [`PAIN ${st.p}/10`] : []), m = $(".msg p", w); m.textContent = p.length ? p.join(" · ") : "…"; if (p.length) anim(m, [{ transform: "scale(.97)" }, { transform: "scale(1)" }], { duration: 200 }); };
  $(".cues", w).onclick = (e) => { const b2 = e.target.closest("[data-c]"); if (!b2) return; const c = b2.dataset.c; st.w = st.w.includes(c) ? st.w.filter((x) => x !== c) : st.w.concat(c); b2.classList.toggle("on"); haptic(); msg(); };
  A.fside = (b2, v) => { segSet(b2); st.side = v; const h = $(".bwrap", w); flipBody(h, () => Body.svg(v, [...st.z])); };
  $(".bwrap", w).onclick = (e) => { const z = e.target.closest(".zone"); if (!z) return; const k = z.dataset.z; st.z.has(k) ? st.z.delete(k) : st.z.add(k); z.classList.toggle("on"); haptic(12); msg(); };
  const r = $("input[type=range]", w), f = $(".pf", w), face = () => { f.innerHTML = Face(+r.value) + `<b>${r.value}</b>`; }; face(); r.oninput = () => { st.p = +r.value; face(); haptic(5); msg(); };
  const cv = $("canvas", w), cx = cv.getContext("2d"), tr2 = (e) => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) * cv.width / q.width, (e.clientY - q.top) * cv.height / q.height]; }; cx.lineWidth = 9; cx.lineCap = cx.lineJoin = "round"; cx.strokeStyle = "#16201a"; let on = null;
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); on = tr2(e); cx.beginPath(); cx.arc(on[0], on[1], 4.5, 0, 7); cx.fillStyle = "#16201a"; cx.fill(); });
  cv.addEventListener("pointermove", (e) => { if (!on) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach((x) => { const p = tr2(x), m = [(on[0] + p[0]) / 2, (on[1] + p[1]) / 2]; cx.beginPath(); cx.moveTo(on.m ? on.m[0] : on[0], on.m ? on.m[1] : on[1]); cx.quadraticCurveTo(on[0], on[1], m[0], m[1]); cx.stroke(); on = p; on.m = m; }); });
  ["pointerup", "pointercancel"].forEach((k) => cv.addEventListener(k, () => { on = null; }));
  const clr = () => { cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).finished.then(() => cx.clearRect(0, 0, cv.width, cv.height)); };
  $("[data-clr]", w).onclick = clr; $("[data-all]", w).onclick = () => { st.w = []; st.z.clear(); st.p = null; r.value = 0; face(); $$(".cues .on,.zone.on", w).forEach((x) => x.classList.remove("on")); clr(); msg(); haptic(12); };
} });
function flipBody(h, html) { if (REDUCED()) { h.innerHTML = html(); return; } h.animate([{ transform: "perspective(700px) rotateY(0)" }, { transform: "perspective(700px) rotateY(90deg)" }], { duration: 160, easing: "ease-in-out" }).finished.then(() => { h.innerHTML = html(); h.animate([{ transform: "perspective(700px) rotateY(-90deg)" }, { transform: "perspective(700px) rotateY(0)" }], { duration: 260, easing: EASE }); }); }

/* ================= OÙ J'AI MAL ================= */
const Ph = Object.assign({ a: {}, d: {}, free: "", z: [] }, S.get("k2-app-phrase", {}));
const phSave = () => S.set("k2-app-phrase", Ph);
const MULTI = ["douleur.zone", "douleur.type", "douleur.irradiation", "douleur.aggrave", "douleur.soulage", "mtc.emotion"];
const SI = { douleur: "crosshair", fievre: "thermometer", digestion: "orange", respiration: "wind", coeur: "heartbeat", neuro: "brain", grossesse: "gender-female", antecedents: "clock-counter-clockwise", allergies: "warning", medicaments: "pill", mode: "footprints", urgences: "siren", mtc: "asterisk" };
/* isole le texte tapé : « O+ » reste lisible au milieu de l’arabe */
const iso = (s) => "\u2068" + s + "\u2069";
const bare = (s) => s.replace(/\s*[（(][^）)]*[）)]\s*$/, "");
/* phrase dans une langue : question courte, réponse traduite */
function phLines(l) {
  const out = []; D.SECTIONS.forEach((s) => s.q.forEach((q) => { const k = s.id + "." + q.k, v = Ph.a[k]; if (!v || !v.length) return; const det = (Ph.d[k] || "").trim(); out.push({ s: s.id, q: Q("q." + k, l), v: v.map((o) => needsDetail(o) && det ? (/semaines/.test(o) ? optT(o, l) : bare(optT(o, l))) + " : " + iso(det) : needsDetail(o) && !/semaines/.test(o) ? bare(optT(o, l)) : optT(o, l)).join(", ") }); }));
  const m = Store.me; [["allergie", m.allergie], ["traitement", m.traitement], ["groupe", m.groupe]].forEach(([k, v]) => { if (v) out.push({ s: "me", q: clean((D.TX[l] || D.TX.en)[k]), v: iso(v) }); });
  Ph.free.split("\n").map((x) => x.trim()).filter(Boolean).forEach((x) => out.push({ s: "free", q: "", v: x })); return out;
}
const phCount = () => Object.values(Ph.a).filter((v) => v && v.length).length + (Ph.free.trim() ? 1 : 0);
let SIDE = "front";
/* le questionnaire n'existe que dans les langues complètes : on dit laquelle s'affichera */
P.quiz = () => full(other()) ? "" : note(U("quizNo", langOf(otherQ())), "translate");
Screens.hurt = () => ({ tone: COL.plum, title: N(3), art: Art.pulse, body: `${part("pair")}${part("quiz")}<div class="card hurtc">${seg("side", [["front", esc(U("front"))], ["back", esc(U("backv"))]], SIDE)}<div class="bwrap" id="hb">${Body.svg(SIDE, Ph.z)}</div>${part("hzone")}</div>${sec(Q("q.douleur.intensite"), part("hpain"))}${sec(Q("q.douleur.duree"), part("hdur"))}${sec(U("moreQ"), part("hsecs"))}${sec(U("ownWords"), `<div class="form">${field({ id: "hfree", label: U("ownNote"), value: Ph.free, inp: "hfree", area: 2 })}</div>`)}<button class="btn plain" data-a="hclear">${esc(T("allClear"))}</button><p class="mut">${esc(U("trNote"))} ${esc(T("santeNote"))}</p>`, foot: part("hfoot"), after: (el) => { const r = $("#hr", el); r && bindPain(el); $("#hb", el).onclick = (e) => { const z = e.target.closest(".zone"); if (!z) return; const k = z.dataset.z; Ph.z = Ph.z.includes(k) ? Ph.z.filter((x) => x !== k) : Ph.z.concat(k); Ph.a["douleur.zone"] = [...new Set(Ph.z.map((x) => Body.opt[x.split("-")[0]]))]; phSave(); z.classList.toggle("on"); haptic(14); redraw("hzone", "hfoot", "hsecs"); const p = $(".hz"); p && anim(p, [{ transform: "scale(.94)", opacity: .4 }, { transform: "scale(1)", opacity: 1 }], { duration: 240 }); }; } });
A.hurt = (b) => Nav.push("hurt", {}, b && b.closest && b.closest(".bt,.ong-b"));
/* « depuis quand ? » : la question que tout soignant pose, sans ouvrir de liste */
P.hdur = () => { const q = D.SECTIONS[0].q.find((x) => x.k === "duree"), v = Ph.a["douleur.duree"] || []; return `<div class="chips">${q.o.map((o) => chip(esc(optT(o)), v.includes(o), "hdurp", o)).join("")}</div>`; };
A.hdurp = (b, v) => { const on = (Ph.a["douleur.duree"] || []).includes(v); if (on) delete Ph.a["douleur.duree"]; else Ph.a["douleur.duree"] = [v]; phSave(); haptic(); $$(".chip", b.parentNode).forEach((c) => { const y = !on && c.dataset.v === v; c.classList.toggle("on", y); c.setAttribute("aria-pressed", y); }); redraw("hsecs", "hfoot"); };
A.side = (b, v) => { segSet(b); SIDE = v; haptic(); flipBody($("#hb"), () => Body.svg(v, Ph.z)); };
P.hzone = () => `<p class="hz">${Ph.a["douleur.zone"] && Ph.a["douleur.zone"].length ? Ph.a["douleur.zone"].map((o) => `<b>${esc(optT(o))}</b>`).join("") : `<span>${esc(T("freeBody"))}</span>`}</p>`;
P.hpain = () => { const v = Ph.a["douleur.intensite"], n = v ? +v[0] : 0; return `<div class="card pain ${v ? "" : "off"}"><div class="pf">${Face(n)}<b>${v ? n : "–"}</b></div><input type="range" id="hr" min="0" max="10" step="1" value="${n}" aria-label="${esc(Q("q.douleur.intensite"))}" style="--v:${n * 10}%"></div>`; };
function bindPain(el) { const r = $("#hr", el), c = r.closest(".card"); r.oninput = () => { const n = +r.value; Ph.a["douleur.intensite"] = [String(n)]; phSave(); c.classList.remove("off"); r.style.setProperty("--v", n * 10 + "%"); $(".pf", c).innerHTML = Face(n) + `<b>${n}</b>`; $(".pf .face", c).animate([{ transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 180, easing: EASE }); haptic(6); redraw("hfoot"); }; }
P.hsecs = () => `<div class="hs">${D.SECTIONS.map((s) => { const n = s.q.filter((q) => (Ph.a[s.id + "." + q.k] || []).length).length; return `<button class="hsx ${n ? "on" : ""}" data-a="hsec" data-v="${s.id}" ${s.id === "mtc" ? 'style="grid-column:1/-1"' : ""}>${icon(SI[s.id])}<b>${esc(Q("sec." + s.id))}</b>${n ? `<em>${n}</em>` : ""}</button>`; }).join("")}</div>`;
A.hsec = (b, v) => { const s = D.SECTIONS.find((x) => x.id === v), qs = s.q.filter((q) => !(v === "douleur" && (q.k === "zone" || q.k === "intensite"))); UI.sheet({ title: Q("sec." + v), tone: COL.plum, tall: qs.length > 4, body: qs.map((q) => { const k = v + "." + q.k; return `<div class="qq"><h3>${esc(Q("q." + k))}</h3><div class="chips">${q.o.map((o) => chip(esc(optT(o)), (Ph.a[k] || []).includes(o), "hopt", k + "|" + o)).join("")}</div><div class="form det" data-det="${k}" ${(Ph.a[k] || []).some(needsDetail) ? "" : "hidden"}>${field({ id: "d-" + k.replace(".", "-"), label: O(19), value: Ph.d[k] || "", inp: "hdet" })}</div></div>`; }).join(""), foot: `<button class="btn" data-close2>${esc(T("lgDone"))}</button>`, ready: (w, close) => { $("[data-close2]", w).onclick = close; if (v === "urgences") $(".sheet-body", w).insertAdjacentHTML("afterbegin", note(T("santeNote"), "warning") + part("crisis") + part("emrow")); if (A.hsec.to) { const k = A.hsec.to; A.hsec.to = null; setTimeout(() => { const t = $(`.det[data-det="${k}"]`, w); t && t.parentNode.scrollIntoView({ block: "start", behavior: "smooth" }); }, 420); } } }); };
/* si la réponse sur le suicide est oui, la ligne d'écoute du pays passe en premier */
P.crisis = () => { if ((Ph.a["urgences.suicide"] || [])[0] !== "Oui") return ""; const n = D.CRISIS[country()]; return `<div class="card crisis"><h2>${esc(U("crisis"))}</h2>${n ? `<a class="btn" href="tel:${digits(n)}">${icon("phone")}<span>${esc(U("crisisLine"))} · ${esc(n)}</span></a>` : `<a class="btn" href="tel:${emNums()[0][1]}">${icon("phone")}<span>${esc(U(emNums()[0][0]))} · ${emNums()[0][1]}</span></a>`}${Store.sos()[0] ? `<a class="btn soft" href="tel:${esc(digits(Store.sos()[0]))}">${icon("phone")}<span>${esc(Store.sosNames()[Store.sos()[0]] || Store.sos()[0])}</span></a>` : ""}</div>`; };
A.hopt = (b, v) => { const i = v.indexOf("|"), k = v.slice(0, i), o = v.slice(i + 1), cur = Ph.a[k] || [], on = cur.includes(o), none = /^(Non|Rien|Aucune?)$/; let nx = MULTI.includes(k) ? (on ? cur.filter((x) => x !== o) : none.test(o) ? [o] : cur.filter((x) => !none.test(x)).concat(o)) : on ? [] : [o]; if (nx.length) Ph.a[k] = nx; else delete Ph.a[k]; phSave(); haptic(); $$(".chip", b.parentNode).forEach((c) => { const y = c.dataset.v.slice(i + 1), z = nx.includes(y); c.classList.toggle("on", z); c.setAttribute("aria-pressed", z); }); const d = $(`[data-det="${k}"]`); if (d) d.hidden = !nx.some(needsDetail); redraw("hsecs", "hfoot"); if (k === "urgences.danger" && nx[0] === "Oui") { Layers.closeAll(); setTimeout(() => A.sos($("#sos")), 420); } if (k === "urgences.suicide") { redraw("crisis"); if (nx[0] === "Oui") { const m = $(".sheet .crisis"); m && m.scrollIntoView({ block: "center", behavior: "smooth" }); } } };
I.hdet = (v, el) => { Ph.d[el.id.slice(2).replace("-", ".")] = v; phSave(); }; I.hfree = (v) => { Ph.free = v; phSave(); redraw("hfoot"); };
P.hfoot = () => { const n = phCount(); return `<button class="btn" data-a="hshow" ${n ? "" : "disabled"}>${icon("hand-waving")}<span>${esc(U("show"))}</span>${n ? `<em>${n}</em>` : ""}</button>`; };
A.hclear = async () => { if (phCount() > 2 && !(await UI.ask({ title: T("allClear") + " ?", ok: T("allClear"), danger: true }))) return; Ph.a = {}; Ph.d = {}; Ph.z = []; Ph.free = ""; phSave(); haptic(12); const l = Nav.top(); l && UI.draw(l, true); };
A.hshow = (b) => { let flip = false; UI.full({ from: b, tone: COL.plum, cls: "show duoface", body: "<div></div>", ready: function draw(w) {
  const l = otherQ(), th = phLines(l), my = phLines(LANG), li = (x) => x.map((r) => `<li class="${r.s === "free" ? "own" : ""}">${r.q ? `<small>${esc(r.q)}</small>` : icon("quotes")}<b dir="auto">${esc(r.v)}</b></li>`).join(""), txt = (x) => x.map((r) => (r.q ? r.q + " " : "") + r.v).join(". ");
  w.innerHTML = `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button>${lpick(l)}<button class="round" data-flip aria-label="${esc(U("flip"))}">${icon("device-rotate")}</button></div><div class="theirs ${flip ? "flip" : ""}" data-scroll lang="${l}" dir="${dirOf(l)}"><div class="t-top">${Ph.z.length ? `<div class="mini-b">${Body.svg(Ph.z.includes("back") ? "back" : "front", Ph.z, true)}</div>` : ""}${sayBtn(txt(th), l)}</div><ul>${li(th)}</ul></div><div class="mine" ${l === LANG ? "hidden" : ""} data-scroll lang="${LANG}" dir="${dirOf(LANG)}"><div class="m-top"><b>${esc(LG.name())}</b>${sayBtn(txt(my), LANG)}<button class="ib" data-pdf aria-label="PDF">${icon("file-pdf")}</button><button class="ib" data-sh aria-label="${esc(O(29))}">${icon("export")}</button></div><ul>${li(my)}</ul></div>`;
  $(".lpick", w).onclick = () => langMenu(l, (x) => { S.set("k2-other-lang", x); draw(w); pairChanged(); }, LANGS);
  $("[data-flip]", w).onclick = () => { flip = !flip; haptic(12); $(".theirs", w).classList.toggle("flip", flip); };
  $("[data-sh]", w).onclick = () => shareText(O(48), txt(th).replace(/\. /g, "\n") + "\n\n" + txt(my).replace(/\. /g, "\n"));
  $("[data-pdf]", w).onclick = async () => { const bl = (x, ln) => [{ t: "k", x: D.LANG_NAMES[ln], dir: dirOf(ln) }, ...x.flatMap((r) => [...(r.q ? [{ t: "s", x: r.q, dir: dirOf(ln) }] : []), { t: "b", x: r.v, dir: dirOf(ln) }]), { t: "r" }]; giveFile(await Pdf.make({ title: O(48), blocks: [...bl(th, l), ...bl(my, LANG)], dir: LG.dir() }), "AMUDDU-phrase-" + l + ".pdf"); };
} }); };

/* ================= TROUVER DES SOINS =================
   Règles des services d'OpenStreetMap respectées ici : jamais de recherche pendant la frappe, une demande par seconde au plus,
   réponses gardées sur le téléphone, source affichée, position arrondie avant l'envoi, services remplaçables par services.json. */
let CT = "pharmacy", careSel = -1, careBusy = false, careErr = "", careLast = 0;
const calm = async () => { const w = 1100 - (Date.now() - careLast); if (w > 0) await wait(w); careLast = Date.now(); };
const OSM = "https://www.openstreetmap.org/copyright";
const Care = {
  get: () => S.get("k2-app-care", null), me: () => { const c = Care.get(), l = Geo.last; return c && l && Geo.dist(l, c) < 40000 && c.here ? l : c; },
  list() { const c = Care.get(); if (!c) return []; const m = Care.me(); return c.items.filter((x) => x.t === CT).map((x) => ({ ...x, d: Geo.dist(m, x), b: Geo.bearing(m, x) })).sort((a, b) => a.d - b.d).slice(0, 14); },
  /* une ville déjà cherchée ne repart pas sur Internet */
  async city(q) {
    const k = norm(q), m = S.get("k2-app-villes", {}); if (m[k]) return m[k]; const s = await Services.get(); if (!s.actif) throw 0; await calm();
    const d = await (await fetch(s.chercher + "?format=json&limit=1&accept-language=" + LANG + "&q=" + encodeURIComponent(q))).json(); if (!d[0]) return null;
    const p = { lat: +d[0].lat, lon: +d[0].lon }, ks = Object.keys(m); if (ks.length > 30) delete m[ks[0]]; m[k] = p; S.set("k2-app-villes", m); return p;
  },
  async load(p, name, here) {
    const old = Care.get(), at = Geo.round(p);
    /* même endroit, moins d'un jour : on montre la réponse déjà reçue */
    if (old && old.items.length && Date.now() - old.ts < 864e5 && Geo.dist(old, at) < 250) { S.set("k2-app-care", { ...old, name, here }); careBusy = false; careErr = ""; redraw("care"); return; }
    careBusy = true; careErr = ""; careSel = -1; redraw("care"); const q = (r) => `[out:json][timeout:25];nwr["amenity"~"^(pharmacy|doctors|clinic|hospital)$"](around:${r},${at.lat},${at.lon});out center 160;`;
    const ask = async (r) => { const s = await Services.get(); if (!s.actif) throw 0; for (const u of s.lieux) { try { await calm(); const x = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q(r)), headers: { "Content-Type": "application/x-www-form-urlencoded" } }); if (x.ok) { const j = await x.json(); if (j && j.elements) return j.elements; } } catch (e) {} } throw 0; };
    try { let e = await ask(3500), far = false; if (e.length < 6) { e = await ask(15000); far = true; } const K = { pharmacy: "pharmacy", doctors: "doctor", clinic: "doctor", hospital: "hospital" }; const items = e.map((x) => { const t = x.tags || {}, c = x.center || x; return { t: K[t.amenity], n: t.name || t["name:en"] || "", lat: c.lat, lon: c.lon, a: [t["addr:housenumber"], t["addr:street"], t["addr:city"]].filter(Boolean).join(" "), p: t.phone || t["contact:phone"] || "", h: t.opening_hours || "" }; }).filter((x) => x.lat && x.t); S.set("k2-app-care", { ...at, name, here, far, ts: Date.now(), items }); }
    catch (e) { careErr = navigator.onLine === false ? U("careNet") : U("careFail"); }
    careBusy = false; redraw("care"); haptic(12);
  }
};
Screens.care = () => ({ tone: COL.red, title: U("careT"), art: Art.radar, body: `${seg("ctype", [["pharmacy", icon("pill") + esc(U("pharm"))], ["doctor", icon("stethoscope") + esc(U("doctor"))], ["hospital", icon("hospital") + esc(U("hosp"))]], CT)}<div class="find"><label class="srch">${icon("magnifying-glass")}<input id="cq" type="search" enterkeyhint="search" placeholder="${esc(U("city"))}" aria-label="${esc(U("city"))}" dir="auto"></label><button class="btn" data-a="carehere">${icon("navigation-arrow-f")}<span>${esc(U("nearMe"))}</span></button><p class="mut why">${icon("shield-check")}<span>${esc(U("careWhat"))}</span></p></div>${part("care")}${part("emrow")}`, after: (el) => { $("#cq", el).addEventListener("change", (e) => A.carecity(e.target.value.trim())); } });
A.care = () => Nav.push("care"); A.ctype = (b, v) => { segSet(b); CT = v; careSel = -1; haptic(); redraw("care"); };
A.carehere = async () => { careBusy = true; redraw("care"); try { const p = await Geo.now(60000); await Care.load(p, U("nearMe"), true); } catch (e) { careBusy = false; careErr = FRAMED ? U("preview") : O(52); redraw("care"); } };
A.carecity = async (q) => { if (!q) return; careBusy = true; careErr = ""; redraw("care"); try { const p = await Care.city(q); if (!p) { careBusy = false; careErr = O(53); redraw("care"); return; } await Care.load(p, q, false); } catch (e) { careBusy = false; careErr = FRAMED ? U("preview") : navigator.onLine === false ? U("careNet") : U("careFail"); redraw("care"); } };
P.care = () => {
  const c = Care.get(), l = Care.list(), mx = l.length ? Math.max(...l.map((x) => x.d)) : 1, R = (d) => 26 + Math.sqrt(d / mx) * 104, m = Care.me(), g = Geo.last, maps = esc(Geo.near(U({ pharmacy: "pharm", doctor: "doctor", hospital: "hosp" }[CT]), m));
  return `<div class="radar ${careBusy ? "busy" : ""}"><svg viewBox="-150 -150 300 300" role="img" aria-label="${esc(U("careT"))}"><g class="rings"><circle r="130"/><circle r="88"/><circle r="46"/></g><path class="nor" d="M0-140l5 10H-5z"/>${l.map((x, i) => { const a = (x.b - 90) * Math.PI / 180, r = R(x.d); return `<g class="rp ${i === careSel ? "on" : ""}" data-a="careat" data-v="${i}" style="--d:${i}" transform="translate(${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)})"><circle r="17" fill="transparent"/><circle class="d" r="8"/></g>`; }).join("")}<circle class="me" r="9"/><circle class="mer" r="9"/></svg><i class="sweep"></i></div>
  ${careErr ? note(careErr, "wifi-slash") : ""}<a class="btn soft" target="_blank" rel="noopener" href="${maps}">${icon("map-trifold")}<span>${esc(IOS ? U("maps") : U("nearMe"))}</span></a>${careBusy ? `<p class="mut center">${esc(O(54))}</p>` : c && !careErr ? `<p class="mut center">${esc(c.name || "")} · ${esc(U("lastSearch"))} · ${esc(fmtD(new Date(c.ts), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}${c.far ? "<br>" + esc(O(55)) : ""}</p>` : ""}
  ${l.length ? `<div class="group" id="clist">${l.map((x, i) => `<div class="row care ${i === careSel ? "sel" : ""}" data-n="${i}"><button class="crow" data-a="careat" data-v="${i}" aria-expanded="${i === careSel}"><i class="bear" style="transform:rotate(${x.b}deg)">${icon("navigation-arrow-f")}</i><span class="row-t"><b>${esc(x.n || O(49))}</b> <small>${esc([x.a, x.h].filter(Boolean).join(" · "))}</small></span><em>${Geo.fmt(x.d)}</em></button>${i === careSel ? `<div class="acts sm">${x.p ? `<a class="act" href="tel:${esc(digits(x.p))}">${icon("phone")}<small>${esc(O(83))}</small></a>` : ""}<button class="act" data-a="compassxy" data-v="${x.lat}|${x.lon}|${esc(x.n)}">${icon("compass")}<small>${esc(U("compass"))}</small></button><a class="act" target="_blank" rel="noopener" href="${Geo.go(x.lat, x.lon)}">${icon("map-trifold")}<small>${esc(O(51))}</small></a><button class="act" data-a="caresave" data-v="${i}">${icon("folder-simple")}<small>${esc(T("lgSave"))}</small></button></div>` : ""}</div>`).join("")}</div><p class="mut center">${esc(U("careCheck"))}</p>` : c && !careBusy && !careErr ? `<p class="mut center">${esc(O(50))}</p>` : ""}
  ${c || careBusy ? `<p class="src">${g && c && c.here ? `<a target="_blank" rel="noopener" href="${posUrl({ lat: g.lat.toFixed(5), lon: g.lon.toFixed(5) })}">${icon("map-pin-f")}${esc(U("careMe"))} ${g.lat.toFixed(4)}, ${g.lon.toFixed(4)}</a>` : ""}<a target="_blank" rel="noopener" href="${OSM}">© OpenStreetMap contributors (ODbL)</a></p>` : ""}`;
};
A.careat = (b, v) => { careSel = careSel === +v ? -1 : +v; haptic(); redraw("care"); $$(".radar").forEach((x) => x.classList.add("still")); const r = $(`#clist [data-n="${v}"]`); r && r.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
A.caresave = (b, v) => { const x = Care.list()[+v], f = newFolder("health"); f.name = x.n; f.notes = [x.a, x.h].filter(Boolean).join("\n"); f.lat = x.lat.toFixed(6); f.lon = x.lon.toFixed(6); if (x.p) f.numbers.push({ label: "other", label2: "", num: x.p }); Store.saveCard(); burstAt(b, undefined, 10); UI.toast(x.n || T("dossiers"), "folder-simple"); };

/* ================= BOUSSOLE : retrouver un lieu sans réseau ================= */
const Compass = {
  open(from, lat, lon, name) {
    lat = +lat; lon = +lon; let off = null, head = null, cur = null; const sp = new Spring(0, () => {}, { d: .8, r: .5, eps: .05 });
    const onO = (e) => { const h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null); if (h != null) { head = h; upd(); } }; let upd = () => {};
    UI.full({ from, tone: "#124a3a", cls: "compass", body: `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button><span></span><a class="round" target="_blank" rel="noopener" href="${Geo.go(lat, lon)}" aria-label="${esc(U("maps"))}">${icon("map-trifold")}</a></div><h1>${esc(name || U("compass"))}</h1><div class="dial"><svg viewBox="-150 -150 300 300" aria-hidden="true"><g class="card-r">${Array.from({ length: 72 }, (_, i) => `<path d="M0-${i % 18 ? 126 : 122}V-136" transform="rotate(${i * 5})" class="${i % 18 ? "" : "m"}"/>`).join("")}<text y="-147">N</text></g><circle class="rg" r="112"/><g class="ptr"><path class="arw" d="M0-88 26-20Q0-34-26-20Z"/><circle class="tg" cy="-112" r="15"/></g></svg><p><b>…</b> <small></small></p></div><p class="mut">${esc(O(59))}</p><button class="btn white" data-on hidden>${icon("compass")}<span>${esc(U("next"))}</span></button>`,
      onClose: () => { off && off(); removeEventListener("deviceorientation", onO); removeEventListener("deviceorientationabsolute", onO); Tick.set.delete(sp); },
      ready: (w) => {
        const ptr = $(".ptr", w), cardr = $(".card-r", w), dst = $(".dial b", w), sub = $(".dial small", w), st = $("p.mut", w), btn = $("[data-on]", w); sp.on = (x) => ptr.setAttribute("transform", `rotate(${x})`); let last = 0;
        upd = () => { if (!cur) return; const b = Geo.bearing(cur, { lat, lon }), d = Geo.dist(cur, { lat, lon }); let a = b - (head || 0); while (a - last > 180) a -= 360; while (a - last < -180) a += 360; last = a; sp.to(a, { d: .8, r: .5 }); cardr.setAttribute("transform", `rotate(${-(head || 0)})`); dst.textContent = Geo.fmt(d); sub.textContent = head == null ? "N " + Math.round(b) + "°" : ""; st.textContent = `±${Math.round(cur.acc || 0)} m`; if (d < 25 && !w._in) { w._in = 1; burstAt(dst, undefined, 24); haptic(40); } };
        const err = () => { if (!cur) st.textContent = FRAMED ? U("preview") : T("gpsErr"); }; off = Geo.on((p) => { cur = p; upd(); }, err); if (!Geo.ok()) err();
        const start = () => { addEventListener("deviceorientation", onO); addEventListener("deviceorientationabsolute", onO); }; const DO = window.DeviceOrientationEvent; if (DO && DO.requestPermission) { DO.requestPermission().then((r) => { if (r === "granted") start(); }).catch(() => { btn.hidden = false; btn.onclick = () => DO.requestPermission().then((r) => { btn.hidden = true; if (r === "granted") start(); }).catch(() => {}); }); } else start();
      } });
  }
};
A.compass = (b, v) => { const f = Store.folder(v); Compass.open(b, f.lat, f.lon, clean(Store.fname(f))); };
A.compassxy = (b, v) => { const [a, o, ...n] = v.split("|"); Compass.open(b, a, o, n.join("|")); };

/* ================= PDF fabriqué sur le téléphone ================= */
const Pdf = {
  async make({ title, blocks, dir = "ltr" }) {
    const W = 1240, H = 1754, M = 110, font = '-apple-system,system-ui,"Segoe UI","Noto Sans",sans-serif', pages = []; let c, x, y; const page = () => { c = document.createElement("canvas"); c.width = W; c.height = H; x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.textBaseline = "top"; pages.push(c); y = M; }; page();
    const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }), wrap = (t, w) => { const o = []; for (const para of String(t).split("\n")) { let l = ""; for (const g of new Intl.Segmenter(undefined, { granularity: "word" }).segment(para)) { const n = l + g.segment; if (x.measureText(n).width > w && l) { o.push(l.trimEnd()); l = g.segment.trimStart(); } else l = n; } o.push(l); } return o; };
    const text = (t, size, weight, col, lh, d = dir) => { x.font = `${weight} ${size}px ${font}`; for (const l of wrap(t, W - 2 * M)) { if (y + size * lh > H - M) page(); x.font = `${weight} ${size}px ${font}`; x.fillStyle = col; x.direction = d; x.textAlign = d === "rtl" ? "right" : "left"; x.fillText(l, d === "rtl" ? W - M : M, y); y += size * lh; } };
    const li = S.raw("mt-pdf-logo"), lt = S.raw("mt-pdf-logo-text"); if (li) { const i = await load(li); if (i) { const h = 110, w = Math.min(500, i.width / i.height * h); x.drawImage(i, dir === "rtl" ? W - M - w : M, y, w, h); y += h + 34; } } else if (lt) { text(lt, 34, 800, "#1f6545", 1.3); y += 16; }
    text(title, 58, 800, "#16201a", 1.15); y += 34;
    for (const b of blocks) {
      if (b.t === "h") { text(b.x, 42, 700, "#16201a", 1.22, b.dir); y += 8; } else if (b.t === "k") { if (y > H - M - 240) page(); text(b.x, 24, 700, "#1f6545", 1.5, b.dir); } else if (b.t === "p") { text(b.x, 31, 400, "#26332b", 1.5, b.dir); y += 10; } else if (b.t === "b") { text(b.x, 36, 700, "#16201a", 1.3, b.dir); y += 14; } else if (b.t === "s") text(b.x, 25, 400, "#5e6b62", 1.5, b.dir); else if (b.t === "gap") y += 30; else if (b.t === "r") { y += 18; x.fillStyle = "#dfe5dd"; x.fillRect(M, y, W - 2 * M, 2); y += 34; }
      else if (b.t === "g") { const s = 320, gap = 30; let k = 0; y += 10; for (const p of b.im) { const u = URL.createObjectURL(p.b), i = await load(u); if (!i) continue; if (k % 3 === 0 && y + s + 60 > H - M) page(); const px = M + (k % 3) * (s + gap), m = Math.min(i.width, i.height); x.drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, px, y, s, s); if (p.c) { x.font = `400 20px ${font}`; x.fillStyle = "#5e6b62"; x.direction = dir; x.textAlign = dir === "rtl" ? "right" : "left"; x.fillText(p.c.slice(0, 34), dir === "rtl" ? px + s : px, y + s + 8); } URL.revokeObjectURL(u); if (++k % 3 === 0) y += s + 52; } if (k % 3) y += s + 52; }
    }
    pages.forEach((p, i) => { const q = p.getContext("2d"); q.font = `400 20px ${font}`; q.fillStyle = "#8a968d"; q.direction = "ltr"; q.textAlign = "center"; q.fillText(`AMUDDU · ${fmtD(new Date(), { day: "numeric", month: "long", year: "numeric" })} · ${i + 1}/${pages.length}`, W / 2, H - 70); });
    /* écriture du fichier : une image JPEG par page */
    const enc = new TextEncoder(), parts = []; let off = 0; const xs = [], w = (d) => { const u = typeof d === "string" ? enc.encode(d) : d; parts.push(u); off += u.length; }, obj = (n, s) => { xs[n] = off; w(`${n} 0 obj\n${s}\nendobj\n`); }; w("%PDF-1.4\n"); const n = pages.length; obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${n}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`);
    for (let i = 0; i < n; i++) { const a = 3 + i * 3, jp = new Uint8Array(await (await new Promise((r) => pages[i].toBlob(r, "image/jpeg", .9))).arrayBuffer()), cs = "q 595 0 0 842 0 0 cm /I Do Q"; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`); xs[a + 1] = off; w(`${a + 1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jp.length}>>\nstream\n`); w(jp); w("\nendstream\nendobj\n"); obj(a + 2, `<</Length ${cs.length}>>\nstream\n${cs}\nendstream`); }
    const at = off, N0 = 3 + n * 3; w(`xref\n0 ${N0}\n0000000000 65535 f \n${Array.from({ length: N0 - 1 }, (_, i) => String(xs[i + 1]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${N0}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`); return new Blob(parts, { type: "application/pdf" });
  }
};

/* ================= RAPPELS tant que l'app est ouverte ================= */
const fired = {}; let AC = null; document.addEventListener("pointerdown", () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.state === "suspended" && AC.resume(); } catch (e) {} }, { passive: true });
function chime() { try { [0, .22, .44].forEach((t, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = [659, 784, 988][i]; o.connect(g); g.connect(AC.destination); const a = AC.currentTime + t; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .02); g.gain.exponentialRampToValueAtTime(.001, a + .7); o.start(a); o.stop(a + .75); }); } catch (e) {} }
function remind(msg, ok, then) { chime(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); try { if (document.hidden && "Notification" in window && Notification.permission === "granted") navigator.serviceWorker.ready.then((r) => r.showNotification("AMUDDU", { body: msg, icon: "icons/icon-192.png", tag: "amuddu" })); } catch (e) {} UI.ask({ title: msg, ok }).then((y) => y && then && then()); }
setInterval(() => { const d = ymd(), t = hm(), H = Store.health; H.meds.forEach((m) => medTimes(m).forEach((h) => { const k = d + m.id + h; if (h === t && !fired[k] && !taken(m, h)) { fired[k] = 1; remind(`${O(67)} ${m.nom}, ${h}`, U("taken"), () => { m.pris = m.pris || {}; m.pris[d + "|" + h] = 1; Store.saveHealth(); redraw("today"); }); } })); H.rdvs.forEach((r) => { const k = d + r.id; if (r.date === d && r.time === t && !fired[k]) { fired[k] = 1; remind(`${O(68)} ${r.label}`, O(66)); } }); const o = S.get("k2-ok-time", ""); if (o && o === t && !fired[d + "ok"]) { fired[d + "ok"] = 1; remind(T("okRemindMsg"), T("okBtn"), A.okay); } }, 15000);
