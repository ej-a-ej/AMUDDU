/* AMUDDU iPhone : ce qui guide. Préparation du voyage, pays, recherche, fiche d'urgence, informations légales, découverte, démarrage. */
"use strict";

/* ================= PRÊT À PARTIR : quatre étapes, une seule carte ================= */
const Prep = {
  steps() {
    const addr = Lost.addr() || Lost.gps() || Store.card.folders.some((f) => /^(hotel|addr)$/.test(f.type) && (f.name || f.notes || f.lat));
    return [["app", STANDALONE || !IOS || FRAMED], ["sos", !!Store.sos().length], ["me", meFull()], ["addr", !!addr]];
  },
  part: () => Prep.steps().filter((x) => x[1]).length / 4,
  /* après chaque étape remplie : la carte se met à jour et le point avance sur le chemin */
  check(quiet) {
    const n = Prep.part(), old = S.get("k2-app-walk", 0); if (n === old) return;
    if (TAB === "home" && !Nav.stack.length) setTimeout(UI.refreshTab, 420); else if (!quiet) redraw("prep");
    if (n === 1 && !S.get("k2-app-ready", false)) { S.set("k2-app-ready", true); setTimeout(() => { UI.toast(U("prepDone"), "tent", 4200); burst(innerWidth / 2, 150, undefined, 26); }, 900); }
  }
};
P.prep = () => {
  const st = Prep.steps(), n = st.filter((x) => x[1]).length; const inst = AMU.inst && !STANDALONE; if ((n === 4 && !inst) || S.get("k2-app-prep", "") === "off") return "";
  const info = { sos: ["siren", COL.red, U("prepSos"), U("prepSosS")], me: ["identification-card", COL.plum, U("prepMe"), U("prepMeS")], addr: ["bed", COL.green, U("prepAddr"), U("prepAddrS")], app: ["device-mobile", COL.blue, U("prepApp"), ""] };
  /* une seule ligne : l'anneau, la prochaine étape ; le reste vient après */
  const k = inst ? "app" : st.find((x) => !x[1])[0], x = info[k];
  return `<section class="prep" aria-label="${esc(U("prepT"))}"><button class="prep-m" data-a="prepgo" data-v="${k}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25"/>${n ? `<circle class="pr" cx="32" cy="32" r="25" pathLength="1" style="--p:${n / 4}"/>` : ""}<g transform="translate(19 19) scale(.1016)" fill="currentColor">${AMU.icons[x[0]] || ""}</g></svg><span><small>${esc(U("prepT"))} · ${n}/4</small><b>${esc(x[2])}</b>${x[3] ? `<small class="ps">${esc(x[3])}</small>` : ""}</span></button><button class="mini" data-a="prepoff" aria-label="${esc(U("later"))}">${icon("x")}</button></section>`;
};
A.prepoff = async (b) => { S.set("k2-app-prep", "off"); await collapse(b.closest(".prep")); redraw("prep"); };
A.prepgo = (b, v) => { if (v === "sos") A.soscontacts(); if (v === "me") A.editme(); if (v === "app") A.install(); if (v === "addr") { Nav.push("lost"); setTimeout(() => { const t = $("#la"); if (t) { t.scrollIntoView({ block: "center", behavior: "smooth" }); t.focus({ preventScroll: true }); } }, 520); } };
/* Android et ordinateur : le téléphone pose la question lui-même. iPhone : trois gestes, montrés */
A.install = async () => { if (AMU.inst) { const e = AMU.inst; AMU.inst = null; try { await e.prompt(); await e.userChoice; } catch (x) {} redraw("prep"); return; } Inst.sheet(); };
addEventListener("amu-inst", () => redraw("prep"));
const Inst = { sheet: () => UI.sheet({ title: U("instT"), body: `<div class="how" aria-hidden="true"><div class="h1"><i></i><i></i><i></i><b>${icon("export")}</b></div><div class="h2"><i></i><b>${icon("plus")}<u></u></b><i></i></div><div class="h3"><i></i><i></i><i></i><i></i><i></i><b class="mini-logo"></b></div></div><div class="inst"><ol><li>${icon("export")}<span>${esc(+(/Version\/(\d+)/.exec(navigator.userAgent) || [])[1] >= 26 ? U("inst26") : U("inst1"))}</span></li><li>${icon("plus")}<span>${esc(U("inst2"))}</span></li><li><i class="mini-logo"></i><span>${esc(U("inst3"))}</span></li></ol></div><p class="mut">${esc(U("prepAppS"))}</p>` }) };

/* ================= OÙ ÊTES-VOUS ? un seul choix règle les numéros et la langue d'en face ================= */
function setCountry(c) {
  S.set("k2-country", c === zoneCountry() ? null : c); S.set("k2-other-lang", null); Near.ix = null; S.set("k2-app-moved", ""); haptic(12);
  $$(".sos-n [data-a=country]").forEach((b) => { b.innerHTML = esc(countryName(c)) + icon("caret-down"); }); redraw("emrow", "sosnums", "crisis"); return need(other()).then(() => { $$(".where b").forEach((b) => { b.textContent = countryName(c); anim(b, [{ transform: "translateY(9px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260 }); }); redraw("emrow", "sosnums", "crisis", "moved"); pairChanged(); const l = Nav.top(); if (l && l.name === "settings") UI.draw(l, true); UI.toast(U("whereOk", countryName(c)), "map-pin-f"); });
}
A.country = () => {
  const z = zoneCountry(), cur = country(), all = Object.keys(D.EMERGENCY).filter((c) => c !== "INT").map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], LOCALE[LANG]));
  const li = (c, n) => `<button class="row" data-c="${c}"><span class="row-t"><b>${esc(n)}</b> <small>${esc([...new Set(D.EMERGENCY[c].map((x) => x[1]))].join(" · "))}${c === "INT" ? "" : " · " + esc(words(D.COUNTRY_LANG[c]).map(nameOf).join(", "))}</small></span>${c === cur ? icon("check", "ck") : ""}</button>`;
  UI.sheet({ title: U("whereT"), tall: true, body: `<p class="lead">${esc(U("whereTxt"))}</p><label class="srch">${icon("magnifying-glass")}<input id="qc" type="search" enterkeyhint="search" placeholder="${esc(U("country"))}" aria-label="${esc(U("country"))}" dir="auto"></label>${z ? `<div id="qz"><h3>${esc(U("whereAuto"))}</h3>${group(li(z, countryName(z)))}</div>` : ""}<div id="ql">${group(...all.map(([c, n]) => li(c, n)), li("INT", countryName("INT")))}</div>`, ready: (w, close) => {
    $("#qc", w).addEventListener("input", (e) => { const v = norm(e.target.value); $("#qz", w) && ($("#qz", w).hidden = !!v); $$("#ql [data-c]", w).forEach((b) => { b.hidden = !!v && !norm(b.textContent).includes(v); }); });
    w.addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { close(); setCountry(b.dataset.c); } });
  } });
};
/* l'horloge du téléphone dit qu'on a changé de pays : on propose, on n'impose pas */
P.moved = () => { const z = zoneCountry(), c = S.get("k2-country", null); return !c || !z || z === c || S.get("k2-app-moved", "") === z ? "" : `<div class="card moved">${icon("airplane-tilt")}<span><b>${esc(U("whereNew", countryName(z)))}</b> <small>${esc(U("whereTxt"))}</small></span><div class="two"><button class="btn" data-a="movedok">${esc(U("adapt"))}</button><button class="btn soft" data-a="movedno">${esc(U("later"))}</button></div></div>`; };
A.movedok = () => setCountry(zoneCountry());
A.movedno = async (b) => { S.set("k2-app-moved", zoneCountry()); await collapse(b.closest(".card")); redraw("moved"); };

/* ================= CHERCHER : un mot suffit ================= */
const DULL = /^(Oui|Non|Rien|Aucune?|Autre|Un peu|Parfois|Je ne sais|Normal|Modéré|Peu|Beaucoup|\d|<|>)/;
const Find = {
  use: () => S.get("k2-app-use", {}),
  hit(k) { const u = Find.use(); u[k] = (u[k] || 0) + 1; S.set("k2-app-use", u); },
  /* ouvre un écran une fois la recherche refermée */
  then: (fn) => { Layers.closeAll(); setTimeout(fn, 300); },
  index() {
    const x = [], kw = U("kw").split("/"), push = (g, id, t, s, ic, tint, go, k = "", w = 0) => { if (t) x.push({ g, id, t, s, ic, tint, go, h: norm(t), k: norm(s + " " + k), w }); };
    const at = (id, t, s, ic, tint, go, k, w = 12) => push(0, id, t, s, ic, tint, () => Find.then(go), k, w), tab = (t, sel) => () => { Nav.home(); UI.tab(t, t === TAB); setTimeout(() => { const e = $(`.view.on [data-part="${sel}"]`); e && e.scrollIntoView({ block: "center", behavior: "smooth" }); }, 420); };
    at("sos", "SOS", T("sosT"), "siren", COL.red, () => A.sos($("#sos")), kw[0], 20); at("lost", N(7), U("tLost"), "compass", COL.green, () => A.lost(), kw[1], 18); at("hurt", N(3), U("tHurt"), "person-arms-spread", COL.plum, () => A.hurt(), kw[2], 18);
    at("free", N(8), U("tFree"), "scribble-loop", COL.ochre, () => A.free($(".view.on .t-free")), kw[3], 14); at("duo", U("ffT"), U("ffS"), "chats-circle", "#8f6200", () => A.duo($(".view.on .t-ff")), kw[3] + " traduire parler translate talk speak hablar falar sprechen konuş تكلم 说话 翻译 話す", 19); at("pass", U("shT"), U("shS"), "qr-code", COL.green, () => A.pass(), "partager partage share compartir partilhar teilen paylaş شارك اشتراک شیئر поделиться 分享 共有 shiriki ያጋሩ qr", 6); at("wall", U("wlT"), U("wlS"), "device-mobile", COL.green, () => A.wall(), kw[6], 8); at("okay", T("okBtn"), U("tOk"), "heart", "#2e7d4f", () => A.okay(), kw[4], 14);
    [["pharmacy", "pharm", "pill"], ["doctor", "doctor", "stethoscope"], ["hospital", "hosp", "hospital"]].forEach(([c, u, ic], i) => at("care" + i, U(u), U("careT"), ic, COL.red, () => { CT = c; A.care(); }, kw[5], 16));
    at("id", U("idT"), U("idTxt"), "identification-card", COL.green, () => meFull() ? A.idshow() : A.editme(), kw[6]); at("where", U("whereT"), countryName(country()), "map-pin", COL.ochre, () => A.country(), U("country"));
    at("contacts", T("sosT"), U("addContact"), "users-three", COL.red, () => A.soscontacts(), kw[4]); at("papers", T("papT"), T("dossiers"), "folder-simple", COL.green, tab("espace", S.get("k2-pap-done", false) ? "folders" : "papers"), kw[8]);
    at("med", U("meds"), N(2), "pill", COL.plum, () => A.medadd(), kw[9]); at("rdv", U("appts"), N(2), "calendar-check", COL.plum, () => A.rdvadd()); at("gly", U("gly"), N(2), "drop", COL.plum, tab("sante", "tracks")); at("pds", U("weight"), U("bmi"), "scales", COL.plum, tab("sante", "tracks")); at("hab", U("habits"), N(2), "heartbeat", COL.plum, tab("sante", "tracks")); at("talk", U("tabTalk"), U("talkS"), "chats-circle", COL.ochre, () => { Nav.home(); UI.tab("parler", TAB === "parler"); }, kw[3], 17); at("evts", N(1), U("evS"), "calendar-star", COL.blue, () => { Nav.home(); UI.tab("evts", TAB === "evts"); }, kw[7], 13); at("evscan", U("evScan"), U("evScanS"), "qr-code", COL.blue, () => A.evscan(), kw[7] + " qr code scan k1", 11); at("evnew", U("evNew"), U("evNewS"), "calendar-plus", COL.blue, () => A.evnew(), kw[7] + " " + EK.map((_, i) => ekName(i)).join(" "), 10); at("compose", U("compT"), U("compS"), "plus", COL.ochre, () => A.compose(), kw[3], 10); at("write", U("talkFind"), U("tabTalk"), "pencil-line", COL.ochre, () => A.write($(".view.on .ask-bar")), kw[3], 11); at("voix", U("vcT"), U("vcNat"), "speaker-high", COL.ochre, () => Nav.push("settings"), "voix voice voz stimme ses голос صوت 声音 声 sauti", 7);
    PLAN.rayons.forEach(([ic], i) => { if (shelf(i).length) push(6, "sh" + i, shelfName(i), U("tabTalk"), ic, RC[i], () => Find.then(() => Nav.push("rayon", { i })), "", 9); });
    { const me = LG.mine(), o = other(); Say.d(me).p.forEach((t, i) => { if (t && i < 171 && Say.both(i)) push(6, "ph" + i, Say.text(i, me), Say.text(i, o, false), PLAN.di[i], phraseCol(i), () => Find.then(() => { Say.keep(i); A.duo(null, null, null, i); }), "", 1); }); }
    const st = (id, t, ic, go, k) => at(id, t, U("settings"), ic, "#55606e", go, k, 6); st("lang", U("lang"), "translate", () => Nav.push("langs"), "language idioma lingua sprache لغة 语言 言語 язык dil lugha"); st("look", U("look") + " : " + U("light") + ", " + U("dark"), "moon", () => Nav.push("settings")); st("save", T("save"), "download-simple", () => Nav.push("settings"), kw[10]); st("rest", T("restore"), "upload-simple", () => Nav.push("settings"), kw[10]); st("ong", U("simpT"), "squares-four", () => Nav.push("settings")); st("priv", U("privT"), "shield-check", () => Nav.push("priv"), kw[11]); st("legal", U("legalT"), "scroll", () => Nav.push("legal"), kw[11] + " mentions legal notice imprint impressum licence license conditions éditeur"); st("notice", T("notice"), "question", () => Nav.push("notice")); st("disc", T("discT"), "sparkle", () => discover(false)); st("kb", U("kbT"), "keyboard", () => Nav.push("settings")); st("erase", T("erase"), "trash", () => Nav.push("settings"));
    emNums().forEach(([k, n]) => push(1, "em" + n, `${U(k)} · ${n}`, U("emTxt"), EMI[k], COL.red, () => openUrl("tel:" + n), kw[0], 10));
    (D.LOST[LG.mine()] || D.LOST.en)[2].forEach((t, i) => push(2, "w" + i, cap(t), N(7), LI[i], COL.green, () => Find.then(() => { S.set("k2-lost-what", i); A.lost(); }), "", 6));
    D.SECTIONS.forEach((s) => { const sc = Q("sec." + s.id); push(3, "s" + s.id, sc, N(3), SI[s.id], COL.plum, () => Find.pain(s.id), "", 5); s.q.forEach((q) => { const k = s.id + "." + q.k, t = Q("q." + k); push(3, "q" + k, t, sc, SI[s.id], COL.plum, () => Find.pain(s.id, k), "", 2); q.o.forEach((o) => { if (!DULL.test(o) && optT(o).length > 1) push(3, "o" + k + o, optT(o), t, SI[s.id], COL.plum, () => Find.pain(s.id, k, o), "", 3); }); }); });
    Store.card.folders.forEach((f) => push(4, "f" + f.id, clean(Store.fname(f)), Coffre.ferme(f) ? U("cfClosed") : f.locked ? "••••" : String(f.notes || "").split("\n")[0] || typeName(f.type), FI[f.type] || "folder-simple", f.color || COL.green, () => Find.then(() => Nav.push("folder", { id: f.id })), f.locked ? "" : f.notes + " " + f.numbers.map((n) => n.num).join(" "), 14));
    Evts.all().forEach((x) => push(4, "ev" + x.v + x.d + x.t, x.t, [evD(x.d, { day: "numeric", month: "long" }), evH(x.h)].filter(Boolean).join(" · "), x.ic, x.c, () => Find.then(() => A[x.a](null, x.v)), x.p, 12)); Cards.live().forEach((c) => { const k = Cards.see(c); push(4, "k" + Cards.key(c), k.nom, U("evCards"), "ticket", COL.blue, () => Find.then(() => A.pcard(null, Cards.key(c))), k.of.map((x) => x.t).join(" "), 12); }); Store.sos().forEach((n) => push(4, "c" + n, Store.sosNames()[n] || n, n, "phone", COL.red, () => openUrl("tel:" + digits(n)), "", 14)); Store.health.meds.forEach((m) => push(4, "m" + m.id, m.nom, medTimes(m).join(" · "), "pill", COL.plum, () => Find.then(tab("sante", "tracks")), "", 12)); Store.health.rdvs.forEach((r) => push(4, "r" + r.id, r.label || U("appts"), r.date + " " + r.time, "calendar-check", COL.plum, () => Find.then(tab("sante", "tracks")), "", 12));
    Object.keys(D.EMERGENCY).forEach((c) => { if (c !== "INT") push(5, "p" + c, countryName(c), U("whereT"), "map-pin", COL.ochre, () => Find.then(() => setCountry(c)), D.EMERGENCY[c].map((e) => e[1]).join(" "), 4); });
    Object.keys(D.ALL).forEach((l) => push(5, "l" + l, nameOf(l), U("lang") + " · " + langIn(l), "translate", "#55606e", () => Find.then(() => setLang(l)), "", 4));
    return x;
  },
  pain(id, k, o) {
    if (k && o) { const m = MULTI.includes(k), cur = Ph.a[k] || []; if (!cur.includes(o)) Ph.a[k] = m ? cur.concat(o) : [o]; if (k === "douleur.zone") { const z = Object.keys(Body.opt).find((y) => Body.opt[y] === o); if (z && z !== "arm" && z !== "leg" && !Ph.z.includes(z)) Ph.z.push(z); } phSave(); }
    Find.then(() => { A.hurt(); if (k !== "douleur.zone" && k !== "douleur.intensite") setTimeout(() => { A.hsec.to = k || null; A.hsec(null, id); }, 560); });
  },
  run(ix, q) {
    const ts = norm(q).split(" ").filter(Boolean); if (!ts.length) return [];
    return ix.map((e) => { let n = e.w; for (const t of ts) { const i = e.h.indexOf(t); if (i === 0) n += 100; else if (i > 0) n += e.h[i - 1] === " " ? 74 : t.length > 1 || t > "\u0590" ? 34 : -999; else { const j = e.k.indexOf(t); if (j < 0) return null; n += j === 0 || e.k[j - 1] === " " ? 42 : t.length > 2 || t > "\u2e80" ? 14 : -999; } } return n > 0 ? { e, n: n - e.t.length * .12 } : null; }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 24).map((y) => y.e);
  }
};
A.find = (b) => {
  const from = (b && b.closest && b.closest(".ask-bar")) || $(".view.on .ask-bar"); let ix = null, res = [];
  UI.full({ from, tone: "var(--bg)", cls: "find-full", label: U("find"), body: `<div class="find-bar"><label class="srch">${icon("magnifying-glass")}<input id="fq" type="search" enterkeyhint="go" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc(U("find"))}" aria-label="${esc(U("find"))}" dir="auto"></label><button class="find-x" data-close>${esc(O(9))}</button></div><div class="full-scroll" data-scroll><div class="find-res" id="fr" aria-live="polite"></div></div>`, ready: (w) => {
    const q = $("#fq", w), out = $("#fr", w), li = (r, i) => `<button class="row" data-n="${i}" style="--d:${Math.min(i, 8)}"><i class="tile" style="--c:${r.tint}">${icon(r.ic)}</i><span class="row-t"><b dir="auto">${esc(r.t)}</b>${r.s ? `<small>${esn(r.s)}</small>` : ""}</span>${icon("caret-right", "chev")}</button>`;
    const draw = () => {
      ix = ix || Find.index(); const v = q.value.trim(); w.classList.toggle("typing", !!v);
      if (!v) { const u = Find.use(), best = ["duo", "talk", "lost", "hurt", "care0", "id", "contacts", "where"].map((id) => ix.find((e) => e.id === id)).filter(Boolean).concat(ix.filter((e) => u[e.id] && e.g !== 1)).filter((e, i, a) => a.indexOf(e) === i).sort((a, c) => (u[c.id] || 0) - (u[a.id] || 0)).slice(0, 8); res = best; out.innerHTML = `<h2>${esc(U("findOften"))}</h2>${group(...res.map(li))}<h2>${esc(U("emNums"))} · ${esc(countryName(country()))}</h2>${emGrid()}`; return; }
      res = Find.run(ix, v); out.innerHTML = res.length ? group(...res.map(li)) : `<div class="empty">${Art.empty()}<p>${esc(U("findNone", v))}</p><button class="btn soft" data-free>${icon("scribble-loop")}<span>${esc(N(8))}</span></button></div>`;
    };
    const go = (i) => { const r = res[i]; if (!r) return; haptic(); Find.hit(r.id); q.blur(); r.go(); };
    q.addEventListener("input", draw); q.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.stopPropagation(); e.preventDefault(); if (q.value.trim()) go(0); } });
    out.addEventListener("click", (e) => { const r = e.target.closest("[data-n]"); if (r) go(+r.dataset.n); else if (e.target.closest("[data-free]")) Find.then(() => A.free($(".view.on .t-free"))); });
    q.focus(); AMU.load("js/icons2.js").then(draw);
  } });
};

/* ================= FICHE D'URGENCE : à montrer aux secours, dans leur langue ================= */
A.idshow = (b) => {
  if (!meFull()) return A.editme();
  UI.full({ from: b && b.closest ? b.closest(".idcard,.row,.sr") : null, tone: "#0f3b2b", cls: "show idfull", label: U("idT"), body: "<div></div>", ready: function draw(w) {
    const l = has(other()) ? other() : "en", m = Store.me, ks = [["allergie", "warning"], ["traitement", "pill"], ["groupe", "drop"]].filter(([k]) => m[k]), a = Store.sos(), nm = Store.sosNames(), mine = l !== LG.mine();
    const txt = [Ul("idT", l), m.prenom, ...ks.map(([k]) => Tl(k, l) + " : " + m[k])].filter(Boolean).join(". ");
    w.innerHTML = `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button>${lpick(l)}${sayBtn(txt, l, "round")}</div><div class="full-scroll" data-scroll><div class="shout stagger" lang="${tagOf(l)}" dir="${dirOf(l)}"><p class="idk">${icon("first-aid-kit")}${esc(Ul("idT", l))}</p>${m.prenom ? `<h1 dir="auto">${esc(m.prenom)}</h1>` : ""}<p>${esc(Tl("parle", l))} ${esc(langOf(LG.code(), l) || LG.name())}${mine ? ` (${esc(LG.name())})` : ""}</p>${ks.map(([k, i]) => `<div class="idl ${k}">${icon(i)}<span><small>${esc(Tl(k, l))}${mine && norm(T(k)) !== norm(Tl(k, l)) ? ` · <i lang="${LANG}" dir="${dirOf(LANG)}">${esc(T(k))}</i>` : ""}</small><b dir="auto">${esc(m[k])}</b></span></div>`).join("")}</div><div class="paper"><h2>${esc(U("idWarn"))}${mine ? ` · <span lang="${tagOf(l)}">${esc(Ul("idWarn", l))}</span>` : ""}</h2>${a.length ? group(...a.map((x) => row({ ic: "phone", tint: "#2e7d4f", label: nm[x] || x, sub: nm[x] ? x : "", href: "tel:" + digits(x) }))) : `<button class="btn soft" data-a="soscontacts">${icon("plus")}<span>${esc(U("addContact"))}</span></button>`}${emGrid()}${group(row({ ic: "device-mobile", tint: "#0f4636", label: U("wlT"), sub: U("wlS"), a: "wall" }))}<button class="btn plain" data-ed>${icon("pencil-simple")}<span>${esc(U("edit"))}</span></button><p class="mut center">${esc(T("moiNote"))}</p></div></div>`;
    $(".lpick", w).onclick = () => langMenu(l, (x) => { S.set("k2-other-lang", x); draw(w); pairChanged(); });
    $("[data-ed]", w).onclick = () => { Layers.closeAll(); setTimeout(A.editme, 320); };
  } });
};

/* donner l'app à quelqu'un : un code dans sa langue (js/passer.js) */
A.pass = async () => { if (await AMU.load("js/passer.js")) Passer.open(); else UI.toast(U("wrFail"), "wifi-slash", 3600); };

/* la même fiche, en image pour l'écran verrouillé (js/ecran.js) */
A.wall = async (b) => { if (!meFull() && !Store.sos().length) return A.editme(); const s = b && b.closest ? b.closest(".row") : null; if (await AMU.load("js/ecran.js")) { await need(other()); Wall.open(s); } else UI.toast(U("wrFail"), "wifi-slash", 3600); };

/* ================= INFORMATIONS LÉGALES : un seul texte, legal.html, lu aussi hors de l'app ================= */
const legalDoc = async (id, el) => {
  const box = $("#legal", el), l = LANG === "fr" ? "fr" : "en"; let art = null;
  try { const d = new DOMParser().parseFromString(await (await fetch("legal.html")).text(), "text/html"); art = $(`article[lang="${l}"]`, d); } catch (e) {}
  if (!box) return; if (!art) { box.innerHTML = `<a class="btn soft" href="legal.html" target="_blank" rel="noopener">${icon("scroll")}<span>legal.html</span></a>`; return; }
  box.innerHTML = [...art.children].filter((s) => id ? s.id === id + "-" + l : s.matches("section,.maj")).map((s) => s.outerHTML).join(""); $$("a[href^=http]", box).forEach((a) => { a.target = "_blank"; a.rel = "noopener"; }); $$("a[href^='#']", box).forEach((a) => a.removeAttribute("href")); anim(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
};
Screens.legal = () => ({ tone: "#3a4640", title: U("legalT"), art: Art.ring, body: `${LANG === "fr" || LANG === "en" ? "" : note(U("fullFr"), "translate")}<article class="prose law" id="legal" lang="${LANG === "fr" ? "fr" : "en"}" dir="ltr"><p class="mut">…</p></article>`, after: (el) => { legalDoc("", el); } });
/* la confidentialité est écrite dans les 14 langues ; le texte complet suit */
Screens.priv = () => ({ tone: "#1f5a4a", title: U("privT"), art: Art.keep, body: `<div class="card privc">${[["lock-simple-f", "p1"], ["lock-key-f", "p9"], ["shield-check", "p2"], ["map-pin-f", "p3"], ["paper-plane-tilt", "p4"], ["speaker-high", "p7"], ["translate", "p8"], ["cloud-check", "p5"], ["trash", "p6"]].map(([i, k]) => `<p>${icon(i)}<span>${esc(U(k))}</span></p>`).join("")}</div>${group(row({ ic: "download-simple", label: T("save"), sub: Backup.line(), a: "backup" }), row({ ic: "trash", tint: COL.red, label: T("erase"), a: "erase" }))}${group(row({ ic: "scroll", tint: "#55606e", label: U("legalT"), a: "go", v: "legal" }))}${note(U("trNote"), "translate")}<article class="prose law" id="legal" lang="${LANG === "fr" ? "fr" : "en"}" dir="ltr"><p class="mut">…</p></article>`, after: (el) => { legalDoc("confidentialite", el); } });

/* ================= DÉCOUVRIR : on dit bonjour, on choisit sa langue, puis quatre moments du voyage ================= */
/* bonjour en soixante langues (PLAN.hi) : les écritures se suivent sans se ressembler */
const HELLO = words("fr ar en zh x-bam es hi ru gcf x-shi-tfng x-lin ja it am x-wol ko pt ka x-hau tr el fa ht de ta x-yor ur uk pa sw vi hy x-orm pl bn x-som ro ps kab nl x-tir mg id sq ne ku x-ful hu mn cs mfe bg fil sv rcf hr az da sk gcf-mq").filter((l) => PLAN.hi[l]).map((l) => [l, PLAN.hi[l]]);
/* un travail découpé en petits morceaux, pour que le doigt n'attende jamais */
const spread = (list, size, wait, fn) => { let i = 0; const go = () => { if (i >= list.length) return; fn(list.slice(i, i += size)); setTimeout(() => idle(go), 90); }; setTimeout(() => idle(go), wait); };
/* une démonstration sans explication : le mot passe la ligne et change de langue */
const RING = '<circle cx="32" cy="32" r="30" fill="#0f4636"/><circle cx="32" cy="32" r="17.500" fill="none" stroke="#f6f4ee" stroke-width="5"/><circle cx="32" cy="32" r="5.200" fill="#f2bf40"/>';
const ffDemo = () => { const h = PLAN.hi, my = LG.mine(), P = [["zh", my], ["en", my], ["ar", my], ["sw", my], ["es", my], ["ru", my], ["x-bam", my], ["pt", my], ["tr", my], ["fr", my]].filter(([x]) => x !== my).slice(0, 4), side = (i, c) => `<div class="${c}">${P.map((p, n) => `<b style="--i:${n}" lang="${tagOf(p[i])}" dir="${dirOf(p[i])}">${esc(h[p[i]])}</b>`).join("")}</div>`; return `<div class="ffdemo">${side(0, "g")}${side(1, "v")}<svg viewBox="0 0 64 64">${RING}</svg></div>`; };
/* première ouverture : la langue, le face à face, « si ça ne va pas ». Depuis les réglages : tout le voyage */
function discover(first) {
  const low = (k) => T(k).replace(/^\d\s*·\s*/, "").toLocaleLowerCase(LOCALE[LANG]).replace(/^./, (x) => x.toLocaleUpperCase(LOCALE[LANG]));
  const hi = (a, from) => a.map(([l, t], n) => `<span lang="${tagOf(l)}" dir="auto" style="--i:${n + from}">${t}</span>`).join("");
  const ST = { lang: ["#0f4636", () => Scene.html(0, 0) + `<div class="hello">${hi(HELLO.slice(0, 1), 0)}</div>`], ff: ["#0f4636", ffDemo, () => [U("ffS"), U("ffOn")]], talk: ["#43200a", () => Scene.tab("parler", 1, "xMax") + Art.step[0], () => [U("tabTalk"), U("dcTalk")]], bad: ["#351730", () => Scene.tab("sante", 1, "xMax") + Art.step[1], () => [low("d3t"), T("d3")]], evts: ["#14294a", () => Scene.tab("evts", 1, "xMax"), () => [N(1), U("evS")]], mine: ["#0f3b2b", () => Scene.tab("espace", 1, "xMax"), () => [N(0), U("dcMe")]] };
  const seq = first ? ["lang", "ff", "bad"] : ["lang", "ff", "talk", "bad", "evts", "mine"], N1 = seq.length, end = N1 - 1, txt = (k) => ST[k][2]();
  const dsc = document.createElement("div"); dsc.className = "dsc"; dsc.setAttribute("aria-hidden", "true"); dsc.innerHTML = `<div class="dsc-i">${ST.lang[1]()}</div>` + '<div class="dsc-i"></div>'.repeat(end);
  const scs = [...dsc.children], fill = (i) => { const e = scs[i]; if (e && !e.firstChild) e.innerHTML = ST[seq[i]][1](); }; let nx = 1; const ahead = () => { if (nx > end || !dsc.isConnected) return; fill(nx++); idle(ahead); };
  UI.hold = true;
  UI.full({ tone: ST.lang[0], cls: "disco" + (first ? " first" : ""), label: T("discT"), body: "<div></div>", onClose: () => { UI.hold = false; S.set("k2-discover-read", true); S.set("k2-lg-on", LG.active()); S.put("medical-traveler-language", LANG); if (UI.stale) { UI.stale = false; UI.all(); } else UI.refreshTab(); }, ready: function draw(w, close) {
    /* la langue du téléphone d'abord, puis les quatorze complètes, puis toutes les autres */
    const codes = [...new Set([LG.code(), ...(navigator.languages || []).map((x) => { const k = x.toLowerCase().split("-")[0]; return AMU.tel[k] || k; }).filter(known), ...LANGS, ...langOrder()])];
    /* les alphabets rares demandent au téléphone de chercher des polices : les premières langues d'abord, la suite juste après */
    const list = w._list = {}, li = (l) => `<button role="radio" aria-checked="${l === LG.code()}" data-l="${l}" lang="${tagOf(l)}">${esc(nameOf(l))}${icon("check")}</button>`; spread(codes.slice(8), 8, 350, (part) => { const g = $(".dlangs", w); g && list === w._list && g.insertAdjacentHTML("beforeend", part.map(li).join("")); });
    w.dataset.lock = "1"; w.innerHTML = `${first ? "" : `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button></div>`}<div class="dsheet"></div><div class="dpages" tabindex="0" role="group" aria-label="${esc(T("discT"))}">${seq.map((k, i) => i ? `<section><h1>${esc(txt(k)[0])}</h1><p>${esc(txt(k)[1])}</p></section>` : `<section><div class="dl-h"><h1>${esc(U("pickLang"))}</h1><button class="round" data-find aria-label="${esc(U("langFind"))}">${icon("magnifying-glass")}</button></div><div class="dlangs" data-scroll role="radiogroup" aria-label="${esc(U("pickLang"))}">${codes.slice(0, 8).map(li).join("")}</div></section>`).join("")}</div><div class="dfoot"><div class="pdots" aria-hidden="true">${"<i></i>".repeat(N1)}</div><button class="btn">${esc(U("next"))}</button></div>`; w.prepend(dsc);
    const s = $(".dpages", w), secs = $$("section", w), ds = $$(".pdots i", w), b = $(".dfoot .btn", w); let k = -1;
    const at = (x0) => {
      const x = typeof x0 === "number" ? x0 : Math.abs(s.scrollLeft) / s.clientWidth, i = clamp(Math.round(x), 0, end); if (x > .02) { fill(Math.floor(x)); fill(Math.ceil(x)); }
      scs.forEach((e, n) => { const d = n - x; e.style.visibility = Math.abs(d) < 1 ? "visible" : "hidden"; if (REDUCED()) { e.style.opacity = n === i ? 1 : 0; return; } e.style.transform = d > 0 ? `translate3d(${d * 100 * RS()}%,0,0)` : `translate3d(${d * 34 * RS()}%,0,0)`; });
      if (i !== k) { if (k >= 0) haptic(6); k = i; ds.forEach((d, n) => d.classList.toggle("on", n === i)); scs.forEach((e, n) => e.classList.toggle("play", n === i)); secs.forEach((e, n) => { e.inert = n !== i; }); w.style.setProperty("--tone", ST[seq[i]][0]); b.textContent = i === end ? T("discGo") : U("next"); }
    };
    s.addEventListener("scroll", at, { passive: true }); at(0);
    b.onclick = () => { haptic(); if (k < end) s.scrollTo({ left: (k + 1) * s.clientWidth * RS(), behavior: REDUCED() ? "auto" : "smooth" }); else { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, ["#f2bf40", "#1f6545"], 20); close(); } };
    const pick = async (l) => { haptic(); await setLang(l); scs.slice(1).forEach((x) => { x.innerHTML = ""; }); fill(1); draw(w, close); $(".dlangs [aria-checked=true]", w).focus({ preventScroll: true }); };
    $(".dlangs", w).onclick = (e) => { const l = e.target.closest("[data-l]"); if (l) pick(l.dataset.l); }; $("[data-find]", w).onclick = () => langMenu(LG.code(), pick, null, U("pickLang"));
  } });
  const t0 = performance.now(); let n = 1; spread(HELLO.slice(1), 3, 1100, (part) => { const h = $(".hello", dsc); h && h.insertAdjacentHTML("beforeend", hi(part, n - (performance.now() - t0) / 2000)); n += part.length; }); setTimeout(() => idle(ahead), 2300);
}
A.discover = () => discover(false);

/* ================= LIEN OUVERT DANS INSTAGRAM, TIKTOK… : on passe d'abord dans le vrai navigateur ================= */
const gate = (go) => {
  const n = IOS ? "Safari" : "Chrome", u = location.origin + location.pathname + (AMU.visit ? "?l=" + LG.code() : ""), href = IOS ? "x-safari-" + u : `intent://${u.split("://")[1]}#Intent;scheme=https;package=com.android.chrome;end`;
  UI.full({ tone: "#0f4636", cls: "gate disco", label: U("inT"), body: `<div class="dsc" aria-hidden="true"><div class="dsc-i play">${Scene.html(0, 0)}</div></div><div class="gt"><h1>${esc(U("inT"))}</h1><p>${esc(U("inX", n))}</p><a class="btn" href="${esc(href)}">${icon("compass")}<span>${esc(U("inGo", n))}</span></a><div class="two"><button class="btn soft" data-cp>${icon("link-simple")}<span>${esc(U("inCopy"))}</span></button><button class="btn plain" data-stay>${esc(U("inStay"))}</button></div></div><div class="gp" aria-hidden="true">${icon("arrow-up")}<b>•••</b></div>`, ready: (w, close) => {
    w.dataset.lock = "1"; $("[data-cp]", w).onclick = () => A.copy(null, u); $("[data-stay]", w).onclick = () => { S.set("k2-app-stay", true); haptic(); go(); setTimeout(close, 60); };
  } });
};

/* ================= TOUCHER LE SOLEIL : il dit bonjour, chaque fois dans une autre langue ================= */
let sunT = 0;
addEventListener("click", (e) => {
  const h = e.target.closest && e.target.closest(".home.hero"), g = h && !e.target.closest("button,a") && $(".ring", h); if (!g) return; const r = g.getBoundingClientRect(), a = $("#app").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (Math.hypot(e.clientX - x, e.clientY - y) > r.width * .9) return;
  let i = S.get("k2-app-sun", 0) % HELLO.length; if (HELLO[i][0] === LG.mine()) i = (i + 1) % HELLO.length; const [l, t] = HELLO[i], d = document.createElement("div"), h1 = $("h1", h), me = Store.me.prenom; S.set("k2-app-sun", i + 1); haptic(14); d.className = "sunw"; d.setAttribute("aria-hidden", "true"); d.style.cssText = `left:${x - a.left}px;top:${y - a.top}px;--r:${r.width}px`; d.innerHTML = "<i></i><i></i>"; $("#layers").append(d);
  h1.dataset.o = h1.dataset.o || h1.textContent; const put = (s, k) => { const go = () => { h1.textContent = s; h1.style.setProperty("--n", [...s].length); k ? h1.setAttribute("lang", tagOf(k)) : h1.removeAttribute("lang"); REDUCED() || anim(h1, [{ transform: "translateY(70%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: EASE }); }; REDUCED() ? go() : h1.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-55%)", opacity: 0 }], { duration: 130, easing: "ease-out" }).finished.then(go, go); };
  setTimeout(() => put(me ? `${t}, ${me}` : t, l), REDUCED() ? 0 : 160); clearTimeout(sunT); sunT = setTimeout(() => h1.isConnected && put(h1.dataset.o), 2900); REDUCED() || g.animate([{ strokeWidth: getComputedStyle(g).strokeWidth }, { strokeWidth: "16px", offset: .3 }, { strokeWidth: getComputedStyle(g).strokeWidth }], { duration: 700, easing: EASE }); setTimeout(() => d.remove(), 1600);
});

/* ================= SUR ORDINATEUR : l'app à droite, un code pour l'ouvrir sur le téléphone ================= */
const Desk = () => {
  const d = $("#desk"), wide = matchMedia("(min-width:900px) and (min-height:560px)");
  const draw = (e) => { d.hidden = !wide.matches; if (!wide.matches) { if (e) { UI.b1 = null; UI.bar(true); } return; } d.innerHTML = `${Scene.html(1, 1)}<div class="desk-t" dir="${LG.dir()}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="none" stroke="#f6f4ee" stroke-width="10"/><circle cx="60" cy="60" r="11" fill="#f2bf40"/></svg><p class="desk-n">AMUDDU</p><p class="desk-s">${esc(U("tagline"))}</p><div class="desk-q"><img src="icons/qr.svg" alt="amuddu-app.vercel.app/app" width="132" height="132"><p><b>${esc(U("deskT"))}</b>${esc(U("deskTxt"))}</p></div></div>`; UI.b1 = null; UI.bar(true); };
  wide.addEventListener("change", draw); draw(); return draw;
};

/* ================= DÉMARRAGE ================= */
(async function boot() {
  const tick = () => new Promise((r) => setTimeout(r));
  Theme.apply(); document.documentElement.lang = pageLang(); document.documentElement.dir = LG.dir(); await need(other());
  $("#tabs").innerHTML = TABS.map((t) => `<section class="view ${t === "home" ? "on" : ""}" data-tab="${t}"></section>`).join("");
  $("#sos").addEventListener("click", (e) => A.sos(e.currentTarget));
  /* un QR code d'événement visé avec l'appareil photo ouvre l'app ici : on montre l'événement tout de suite, dans la langue du téléphone. « Découvrir » attendra */
  const K1 = /^#K1\.[A-Za-z0-9_-]{8,}$/, lien = K1.test(location.hash), first = !S.get("k2-discover-read", false) && !lien, go = (new URLSearchParams(location.search).get("go") || "").toLowerCase();
  /* à la toute première ouverture, « Découvrir » couvre tout : l'accueil se dessine en le refermant */
  $("#app").style.visibility = "visible"; const hello = () => first && !go && discover(true), shut = INAPP && !STANDALONE && !FRAMED && !lien && !S.get("k2-app-stay", false);
  if (!first || go) UI.mount(UI.view("home"), Screens.home({}), false); if (shut) gate(hello); else hello(); await tick(); UI.bar(true); UI.sync(); addEventListener("resize", () => { UI.b1 = null; UI.bar(); if (UI.w !== innerWidth) UI.fit(); });
  await tick(); const desk = Desk(), all = UI.all; UI.all = () => { all(); desk(); }; window.AMU_READY = true;
  /* le logo du lancement devient le soleil de l'accueil */
  const sp = $("#splash"), sun = $("#tabs .s-sun .sun");
  const show = () => { UI.view("home").classList.add("enter"); setTimeout(() => UI.view("home").classList.remove("enter"), 1500); }, gone = () => { sp.remove(); document.documentElement.classList.add("ready"); };
  if ((first && !go) || shut) { anim(sp, [{ opacity: 1 }, { opacity: 0 }], { delay: 320, duration: 320 }).finished.then(gone, gone); }
  else if (!sun || REDUCED() || go) { anim(sp, [{ opacity: 1 }, { opacity: 0 }], { delay: 80, duration: 220 }).finished.then(gone, gone); show(); }
  else { sun.style.opacity = 0; setTimeout(() => { const m = $("svg", sp), a = m.getBoundingClientRect(), ring = $(".ring", sun), b = ring.getBoundingClientRect(), k = 2 * ring.r.baseVal.value * Math.abs(ring.getScreenCTM().a) / (a.width * 88 / 120); m.animate([{ transform: "none" }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${k})` }], { duration: 720, easing: EASE_IO, fill: "forwards" }); sp.animate([{ backgroundColor: "#1f6545" }, { backgroundColor: "#1f654500" }], { duration: 480, delay: 140, easing: "ease-out", fill: "both" }); show(); setTimeout(() => { sun.style.opacity = ""; gone(); }, 730); }, 160); }
  /* raccourcis : ?go=sos, lost, hurt, free, care, id (affiche, étiquette NFC, appui long sur l'icône) */
  const G = { talk: () => A.duo($(".t-ff")), sos: () => A.sos($("#sos")), lost: () => A.lost(), parler: () => SIMP() ? A.tabparler() : UI.tab("parler"), evts: () => SIMP() ? A.tabevts() : UI.tab("evts"), hurt: () => A.hurt(), free: () => A.free($(".t-free")), care: () => A.care(), id: () => A.idshow() }; if (G[go]) { try { history.replaceState(null, "", location.pathname); } catch (e) {} setTimeout(G[go], 260); }
  const hash = () => { if (!K1.test(location.hash)) return; const t = location.hash.slice(1); try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {} evOpen(t, true); }; addEventListener("hashchange", hash); if (lien) setTimeout(hash, 700);
  Way.get(); if (Cards.mine().length) setTimeout(() => idle(() => Cards.refresh().then(evDraw)), 1800);
  let day = ymd(), when = Scene.when(), zone = zoneCountry(); const wake = () => { if (document.hidden) return; if (ymd() !== day || Scene.when() !== when || zoneCountry() !== zone) { day = ymd(); when = Scene.when(); zone = zoneCountry(); redraw("today", "rdvs", "habits", "evx"); need(other()).then(() => { if (!Nav.stack.length && !Layers.list.length && TAB === "home") UI.refreshTab(); }); } }; document.addEventListener("visibilitychange", wake); setInterval(wake, 60000);
  if ("serviceWorker" in navigator && !FRAMED && /^https?:$/.test(location.protocol)) {
    /* « nouvelle version » seulement si c'est bien notre copie qui tournait : TOTONOERU, sur le même site, peut tenir la page à la première visite */
    const ctl = navigator.serviceWorker.controller, had = !!ctl && ctl.scriptURL === new URL("sw.js", location.href).href;
    const copie = () => navigator.serviceWorker.register("sw.js").then((r) => { r.addEventListener("updatefound", () => { const n = r.installing; n && n.addEventListener("statechange", () => { if (n.state === "activated" && had) UI.toast(U("newV"), "arrows-clockwise", 12000, { label: U("restart"), do: () => location.reload() }); }); }); }).catch(() => {});
    copie(); addEventListener("online", () => { const c = navigator.serviceWorker.controller; if (!c || c.scriptURL !== new URL("sw.js", location.href).href) copie(); });
  }
  try { navigator.storage && navigator.storage.persist && !FRAMED && navigator.storage.persist(); } catch (e) {}
  /* les autres langues arrivent quand le téléphone n'a rien d'autre à faire : changer de langue devient immédiat, même sans réseau */
  const rest = async () => {
    /* à la première visite, la copie hors ligne se fait d'abord : le reste se lit dedans, rien n'est téléchargé deux fois */
    try { if ("serviceWorker" in navigator && !FRAMED && !navigator.serviceWorker.controller) await Promise.race([navigator.serviceWorker.ready.then(() => wait(400)), wait(12000)]); } catch (e) {}
    if (await AMU.load("js/icons2.js") && await AMU.load("js/duo.js")) { idle(Duo.warm); if (TAB === "parler") redraw("recents"); }
    /* les voix : ma langue et celle d'en face d'abord ; app installée, toutes les autres suivent, une par une */
    await wait(1200); await Voix.tidy(); await Voix.warm(); const n = navigator.connection || {}; if (STANDALONE && !n.saveData && !/2g/.test(n.effectiveType || "") && S.get("k2-voix-auto", true)) { await wait(4000); Voix.keepAll((done, all) => { P.voix.w = { done, all }; redraw("voix"); }).catch(() => {}).then(() => { P.voix.k = undefined; redraw("voix"); return Voix.tidy(); }); }
  }; setTimeout(() => idle(rest), first ? 1500 : 2500);
})();
