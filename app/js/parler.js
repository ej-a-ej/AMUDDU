/* AMUDDU : Parler. Seize rayons de phrases, une phrase à composer, une phrase à écrire. Tout est sur le téléphone, les voix aussi. © E.J.A. */
"use strict";
/* ---------- ce qui peut se dire ----------
   un nombre : une phrase de js/mots/ ; { s, w } : un début et un mot ; « W62 » : un mot seul ; { t, l, z } : un texte écrit et sa traduction ; « w2 » : une direction ; « m10 » : des minutes ; { v, c } : un prix ; { h, m } : une heure */
const CJK = (l) => /^(zh|ja)$/.test(l), LATIN = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u;
const Say = {
  d: (l) => Dico[l] || Dico.en,
  raw(x, l) {
    const d = Say.d(l); if (typeof x === "number") return d.p[x] || ""; if (typeof x === "string") return x[0] === "W" ? up1(d.w[+x.slice(1)] || "") : x[0] === "w" ? (D.WAY[l] || D.WAY.en)[DW[x][0]] : mins(+x.slice(1), l, "long");
    if (x.t !== undefined) return x.l === l ? x.t : x.z || x.t;
    if (x.s !== undefined) return Say.join(x.s === 0 && x.w === 2 && d.pl ? d.pl : d.s[x.s], d.w[x.w], l);
    const loc = locOf(l) + "-u-nu-latn"; if (x.h !== undefined) return new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 5, x.h, x.m));
    const n = (x.v.split(".")[1] || "").length, o = { minimumFractionDigits: n, maximumFractionDigits: n }; return new Intl.NumberFormat(loc, x.c ? { style: "currency", currency: x.c, ...o } : o).format(+x.v || 0);
  },
  /* « Je m'appelle… » se complète avec le prénom de ma fiche */
  text(x, l, mine) { const t = Say.raw(x, l); return nb(x === 56 && Store.me.prenom && mine !== false ? t.replace(/\s*…/, " " + Store.me.prenom) : t, l); },
  join(s, w, l) {
    if (!s || !w) return ""; const [a, b] = s.split("…"), cap1 = (t) => LATIN.test(t) ? t.charAt(0).toLocaleUpperCase(LOCALE[l]) + t.slice(1) : t, gap = CJK(l) ? "" : " ";
    if (!a) return cap1(w) + (/^[\s?؟!,:;.、？]/.test(b) ? "" : gap) + b; return a + (/[\s'’ለ]$/.test(a) || CJK(l) && !/:$/.test(a) ? "" : " ") + w + b;
  },
  has: (x, l) => typeof x === "number" ? !!Say.d(l).p[x] : typeof x === "string" ? x[0] !== "W" || !!Say.d(l).w[+x.slice(1)] : x && x.s !== undefined ? !!(Say.d(l).s[x.s] && Say.d(l).w[x.w]) : true,
  both: (x, a = LG.mine(), b = other()) => Say.has(x, a) && Say.has(x, b),
  /* les prises enregistrées de cette phrase ; vide : la voix du téléphone lit le texte */
  ids(x, l) { if (typeof x === "number") return ["p" + x]; if (typeof x === "string") return x[0] === "W" ? ["w" + x.slice(1)] : x[0] === "w" ? ["v" + DW[x][0]] : minIds(+x.slice(1)); if (x.s === undefined) return null; const s = x.s === 0 && x.w === 2 && Say.d(l).pl ? "s8" : "s" + x.s; return /^…/.test(Say.d(l).s[x.s] || "") ? ["w" + x.w, s] : [s, "w" + x.w]; },
  voice(x, l, o = {}) { const nom = x === 56 && o.nom && Store.me.prenom && Voice.best(l), ids = nom ? null : Say.ids(x, l), text = Say.text(x, l, nom ? true : l === LG.mine()); return ids ? Voice.play(ids, l, { text, ...o }) : Voice.say(text, l, o.done, o.quiet); },
  icon: (x) => typeof x === "number" ? PLAN.di[x] : typeof x === "string" ? (DW[x] ? DW[x][1] : x[0] === "W" ? PLAN.wi[+x.slice(1)] : "person-simple-walk") : x.w !== undefined ? PLAN.wi[x.w] : x.t !== undefined ? "pencil-line" : x.h !== undefined ? "clock" : "tag",
  key: (x) => typeof x === "number" ? "" + x : x.s !== undefined ? x.s + "." + x.w : "", from(k) { const [a, b] = String(k).split(".").map(Number); return b === undefined || isNaN(b) ? a : { s: a, w: b }; },
  recent: () => S.get("k2-dire", []).map(Say.from), keep(x) { const k = Say.key(x); if (!k) return; S.set("k2-dire", [k, ...S.get("k2-dire", []).filter((y) => y !== k)].slice(0, 12)); }
};
/* directions : numéro du texte dans « chemin », dessin */
const DW = { w0: [1, "arrow-left"], w1: [2, "arrow-up"], w2: [3, "arrow-right"], w3: [4, "arrow-down"], w4: [9, "question"] };

/* ---------- rayons : la couleur dit la famille (se déplacer, corps, urgence, s'installer, le quotidien) ---------- */
const RC = ["#8f6200", "#8f6200", COL.green, COL.green, COL.ochre, COL.ochre, COL.plum, COL.red, COL.blue, COL.blue, COL.blue, COL.blue, COL.blue, COL.green, COL.plum, "#8f6200"];
const shelf = (i) => PLAN.rayons[i][1].filter((n) => Say.both(n)), shelfName = (i, l = LG.mine()) => Say.d(l).c[i] || Dico.en.c[i];
const eqs = '<span class="eq"><i></i><i></i><i></i></span>';
const hearBtn = (k) => Voice.can(other()) ? `<button class="say" data-a="hear" data-v="${k}" aria-label="${esc(U("say"))}">${eqs}${icon("speaker-high")}</button>` : "";
/* une phrase : on la touche pour la montrer, le haut-parleur la dit */
const phrase = (x, c) => { const o = other(), k = Say.key(x); return `<div class="row phr"><button class="phr-m" data-a="phrase" data-v="${k}"><i class="tile" style="--c:${c || "var(--tone)"}">${icon(Say.icon(x))}</i><span class="row-t"><b>${esc(Say.text(x, LG.mine()))}</b> <small lang="${tagOf(o)}" dir="${dirOf(o)}">${esc(Say.text(x, o, false))}</small></span></button>${hearBtn(k)}</div>`; };
const phraseCol = (x) => typeof x === "number" ? RC[PLAN.rayons.findIndex((r) => r[1].includes(x))] || COL.ochre : COL.ochre;
const drafts = () => [LG.mine(), other()].some(draft) ? note(U("langDraftS"), "translate") : "";

Screens.parler = ({ dir } = {}) => ({
  tone: COL.ochre, bar: Screens.tones.parler, title: U("tabTalk"), sub: U("talkS"), hero: Scene.tab("parler", dir), cls: "tabh",
  body: `${part("pair")}<button class="ask-bar" data-a="write">${icon("pencil-line")}<span>${esc(U("talkFind"))}</span></button><div class="duo">${Home.duo(true)}<button class="bt t-cmp" data-a="compose">${Art.compo}<span class="bt-t"><b${lw(U("compT"), 12)}>${esc(U("compT"))}</b> <small>${esc(U("compS"))}</small></span></button></div>${part("recents")}${part("shelves")}`,
  after: () => { if (!AMU.icons["hand-waving"] || !Say.recent().every((x) => AMU.icons[Say.icon(x)])) drawn().then(() => redraw("recents")); }
});
P.recents = () => { const l = Say.recent().filter((x) => Say.both(x)).slice(0, 4); return l.length ? sec(U("recent"), group(...l.map((x) => phrase(x, phraseCol(x))))) : ""; };
P.shelves = () => `<div class="shelves">${PLAN.rayons.map(([ic], i) => shelf(i).length ? `<button class="sh" style="--c:${RC[i]}" data-a="rayon" data-v="${i}"><i>${icon(ic)}</i><b${lw(shelfName(i), 10)}>${esc(shelfName(i))}</b></button>` : "").join("")}</div>${drafts()}`;
const drawn = () => AMU.load("js/icons2.js");
A.rayon = async (b, v) => { haptic(); await drawn(); const l = Nav.top(); if (l && l.name === "rayon") { if (l.params.i === +v) return; l.params.i = +v; const sc = Screens.rayon(l.params); l.sc = sc; l.el.style.setProperty("--tone", sc.tone); l.el.style.setProperty("--bar", sc.tone); $("h1", l.el).textContent = sc.title; $(".bar-t", l.el).textContent = sc.title; const li = $(".rail-l", l.el); $$(".rail .chip", l.el).forEach((c) => { const on = c.dataset.v === v; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); }); li.dataset.arg = v; li.innerHTML = P.rayon(l.params.i); railTo(l.el); anim(li, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 240 }); UI.sync(); return; } Nav.push("rayon", { i: +v }, b); };
const railTo = (el) => { const r = $(".rail", el), c = r && $(".chip.on", r); if (c) r.scrollTo({ left: c.offsetLeft - r.clientWidth / 2 + c.offsetWidth / 2, behavior: REDUCED() ? "auto" : "smooth" }); };
P.rayon = (i) => group(...shelf(i).map((n) => phrase(n, RC[i]))) + drafts();
Screens.rayon = ({ i }) => ({ tone: RC[i], title: shelfName(i), art: Art.talk, body: `<div class="rail" data-scroll-x>${PLAN.rayons.map(([ic], n) => shelf(n).length ? chip(icon(ic) + `<span>${esc(shelfName(n))}</span>`, n === i, "rayon", n) : "").join("")}</div>${part("pair")}<div class="rail-l" data-part="rayon" data-arg="${i}">${P.rayon(i)}</div>`, after: railTo });
A.phrase = (b, v) => { const x = Say.from(v); Say.keep(x); A.duo(b, null, null, x); setTimeout(() => redraw("recents"), 700); };
A.hear = (b, v) => { const x = Say.from(v), on = b.classList.contains("on"); haptic(); if (on && b.classList.contains("wait")) return; $$(".say.on").forEach((e) => e.classList.remove("on")); if (on && Voice.on) { Voice.stop(); return; } Say.keep(x); b.classList.add("on"); if (!Say.voice(x, other(), { again: true, wait: (y) => b.classList.toggle("wait", y), done: () => b.classList.remove("on") })) b.classList.remove("on"); };

/* ---------- composer : un début, un mot en images ---------- */
const Comp = { s: 1, w: 0, g: 0, words: () => PLAN.debuts[Comp.s][1].filter((w) => Say.both({ s: Comp.s, w })), groups: () => PLAN.mots.map((m, i) => [i, m]).filter(([, m]) => Comp.words().some((w) => w >= m[1] && w < m[2])), fix() { if (!Comp.words().length) { const i = PLAN.debuts.findIndex(([, l], s) => l.some((w) => Say.both({ s, w }))); if (i < 0) return; Comp.s = i; } const ws = Comp.words(), gs = Comp.groups(); if (!gs.some(([i]) => i === Comp.g)) Comp.g = gs[0][0]; const [, a, b] = PLAN.mots[Comp.g]; if (!ws.includes(Comp.w)) Comp.w = ws.find((w) => w >= a && w < b) ?? ws[0]; } };
A.compose = async (b) => { await drawn(); const ok = PLAN.debuts.findIndex((_, i) => { Comp.s = i; return Comp.words().length; }); if (ok < 0) return; Comp.s = Say.has({ s: 1, w: 0 }, LG.mine()) && Say.has({ s: 1, w: 0 }, other()) ? 1 : ok; Comp.fix(); Nav.push("compose", {}, b && b.closest && b.closest(".bt,.row")); };
P.cstart = () => (Comp.fix(), `<div class="starts" data-scroll-x>${PLAN.debuts.map(([ic], i) => { const t = Say.d(LG.mine()).s[i], o = Say.d(other()).s[i]; return t && o ? chip(icon(ic) + esc(nb(t.replace(/\s*…\s*/, " … ").replace(/^ … /, "… ").replace(/ … $/, " …").replace(/:\s*…/, "…"))), i === Comp.s, "cstart", i) : ""; }).join("")}</div>`);
P.cwords = () => { const g = Comp.groups(), [, a, b] = PLAN.mots[Comp.g], d = Say.d(LG.mine()); return `${g.length > 1 ? seg("cgroup", g.map(([i, m]) => ["" + i, esc(d.g[i] || Dico.en.g[i])]), "" + Comp.g) : ""}<div class="goals">${Comp.words().filter((w) => w >= a && w < b).map((w) => `<button class="wh ${w === Comp.w ? "on" : ""}" data-a="cword" data-v="${w}" aria-pressed="${w === Comp.w}">${icon(PLAN.wi[w])}<small>${esc(d.w[w])}</small></button>`).join("")}</div>`; };
P.cfoot = () => { const x = { s: Comp.s, w: Comp.w }, o = other(), me = LG.mine(); return `<div class="compo"><p><b lang="${tagOf(o)}" dir="${dirOf(o)}">${esc(Say.text(x, o))}</b><small>${esc(Say.text(x, me))}</small></p><div class="two">${Voice.can(o) ? `<button class="btn" data-a="csay">${icon("speaker-high")}<span>${esc(U("say"))}</span></button>` : ""}<button class="btn ${Voice.can(o) ? "soft" : ""}" data-a="cshow">${icon("chats-circle")}<span>${esc(U("show"))}</span></button></div></div>`; };
Screens.compose = () => ({ tone: COL.ochre, title: U("compT"), art: Art.talk, body: `${part("pair")}${part("cstart")}${part("cwords")}${drafts()}`, foot: part("cfoot"), after: () => { Comp.fix(); } });
const compShow = () => { redraw("cfoot"); const e = $(".view.pushed .compo b"); e && anim(e, [{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220 }); };
A.cstart = (b, v) => { haptic(); Comp.s = +v; Comp.fix(); $$("[data-a=cstart]").forEach((c) => { const on = c.dataset.v === v; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); }); redraw("cwords"); compShow(); };
A.cgroup = (b, v) => { segSet(b); haptic(); Comp.g = +v; const [, a, z] = PLAN.mots[Comp.g]; if (Comp.w < a || Comp.w >= z) Comp.w = Comp.words().find((w) => w >= a && w < z) ?? Comp.w; redraw("cwords"); compShow(); };
A.cword = (b, v) => { haptic(); Comp.w = +v; $$("[data-a=cword]").forEach((c) => { const on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); }); compShow(); };
A.csay = (b) => { const x = { s: Comp.s, w: Comp.w }; haptic(); Say.keep(x); b.classList.add("busy"); Say.voice(x, other(), { again: true, done: () => b.classList.remove("busy") }); };
A.cshow = (b) => { const x = { s: Comp.s, w: Comp.w }; Say.keep(x); A.duo(b.closest(".compo"), null, null, x); };

/* ce que j'ai écrit et traduit reste à portée, sur ce téléphone seulement */
const Wrote = {
  /* avant la 3.1.3, « ° », « € » ou un emoji sortaient en code (« <0xC2> ») : ces traductions-là ne se montrent plus */
  all: () => S.get("k2-ecrit", []).filter((x) => x && !/<0x[0-9a-f]{2}>/i.test(x.z)), here: () => Wrote.all().filter((x) => x.l === LG.mine() && x.o === other()),
  keep: (x) => S.set("k2-ecrit", [x, ...Wrote.all().filter((y) => y.t !== x.t || y.o !== x.o)].slice(0, 20)),
  html: () => { const l = Wrote.here().slice(0, 5); return l.length ? group(...l.map((x, i) => `<div class="row phr"><button class="phr-m" data-a="wrote" data-v="${i}"><i class="tile" style="--c:${COL.ochre}">${icon("pencil-line")}</i><span class="row-t"><b dir="auto">${esc(x.t)}</b> <small lang="${tagOf(x.o)}" dir="${dirOf(x.o)}">${esc(x.z)}</small></span></button><button class="ib" data-a="wrdel" data-v="${i}" aria-label="${esc(U("remove"))}">${icon("x")}</button></div>`)) : ""; }
};
A.wrote = (b, v) => { const x = Wrote.here()[+v]; if (x) { Wrote.keep(x); A.duo(b.closest(".row"), null, null, x); } };
A.wrdel = async (b, v) => { const x = Wrote.here()[+v]; haptic(12); await collapse(b.closest(".row")); S.set("k2-ecrit", Wrote.all().filter((y) => y !== x && (y.t !== x.t || y.o !== x.o))); const w = $(".write"); w && w._again(); };

/* ---------- écrire : les phrases proches tout de suite, la traduction libre si elle est installée ---------- */
const Near = {
  /* mots que l'on tape souvent autrement */
  same: { wc: "toilettes", toilette: "toilettes", docteur: "medecin", toubib: "medecin", flic: "police", flics: "police", bouffe: "manger", nourriture: "manger", boire: "eau", prix: "combien", cout: "combien", coute: "combien", cher: "cher", tarif: "combien", avocat: "interprete", papiers: "documents", papier: "documents", rdv: "rendez vous", appart: "logement", appartement: "logement", maison: "logement", boulot: "travail", job: "travail", bosser: "travail", temperature: "fievre", mal: "mal", vol: "vole", volee: "vole", wifi: "wifi", internet: "wifi", dodo: "dormir", train: "train", gosse: "enfant", fils: "enfant", fille: "enfant", bebe: "enfant", portable: "telephone", mobile: "telephone", recharger: "recharger", bathroom: "toilet", restroom: "toilet", loo: "toilet", cops: "police", rent: "rent", job2: "work", kid: "child", son: "child", daughter: "child", cost: "much", price: "much" },
  stop: new Set("je j ai un une le la les l de du des d a au aux est c ce ca en y il elle on nous vous et ou qui que quoi pour avec dans sur mon ma mes me moi s se si pas ne plait the a an is are to of for in on i my me it you do can please and".split(" ")),
  toks: (t) => norm(t).split(" ").filter(Boolean), grams: (t) => { const a = [...norm(t).replace(/ /g, "")]; return a.length < 2 ? a : a.slice(1).map((c, i) => a[i] + c); },
  ix: null,
  index(l) {
    if (Near.ix && Near.ix.l === l && Near.ix.o === other()) return Near.ix.a; const d = Say.d(l), a = []; d.p.forEach((t, i) => { if (t && i < 171 && Say.both(i)) a.push({ x: i, t }); });
    PLAN.debuts.forEach(([, ws], s) => { if (s < 6) ws.forEach((w) => { const x = { s, w }; if (Say.both(x)) a.push({ x, t: Say.raw(x, l), k: .82 }); }); }); a.forEach((e) => { e.k = e.k || 1; e.w = Near.toks(e.t); e.g = new Set(Near.grams(e.t)); }); Near.ix = { l, o: other(), a }; return a;
  },
  find(q, l = LG.mine(), max = 6) {
    const spaced = /\s/.test(q.trim()) || LATIN.test(q.trim()), ts = Near.toks(q).map((t) => Near.same[t] || t).join(" ").split(" ").filter(Boolean); if (!ts.length) return [];
    const heavy = ts.filter((t) => !Near.stop.has(t)), use = heavy.length ? heavy : ts, gq = Near.grams(q);
    const r = Near.index(l).map((e) => {
      let n = 0; if (spaced) { for (const t of use) { let b = 0; for (const w of e.w) { const s = w === t ? 1 : t.length > 2 && (w.startsWith(t) || t.length > 4 && t.startsWith(w) && w.length > 3) ? .8 : t.length > 3 && w.length > 4 && w.slice(0, 5) === t.slice(0, 5) ? .7 : 0; if (s > b) b = s; } n += b; } n = n / use.length - Math.max(0, e.w.filter((w) => !Near.stop.has(w)).length - use.length) * .05; } else { let h = 0; gq.forEach((g) => { if (e.g.has(g)) h++; }); n = h / Math.max(1, gq.length); }
      return { x: e.x, n: n * e.k };
    }).sort((a, b) => b.n - a.n); const good = r.filter((e) => e.n > .42); return (good.length ? good.slice(0, max) : r.filter((e) => e.n > .14).slice(0, 3)).map((e) => e.x);
  }
};
A.write = async (b, v) => {
  await drawn();
  const from = b && b.closest && b.closest(".ask-bar,.row"); let last = "", job = 0;
  UI.full({ from, tone: "var(--bg)", cls: "find-full write", label: U("talkFind"), body: `<div class="find-bar"><label class="srch">${icon("pencil-line")}<textarea id="wq" rows="1" enterkeyhint="done" autocomplete="off" autocapitalize="sentences" maxlength="240" placeholder="${esc(U("wrPh"))}" aria-label="${esc(U("talkFind"))}" dir="auto"></textarea></label><button class="find-x" data-close>${esc(O(9))}</button></div><div class="full-scroll" data-scroll><div class="write-in">${part("pair")}<div id="wa"></div><div id="wr" aria-live="polite"></div></div></div>`, onClose: () => { Voice.stop(); typeof Trad === "object" && Trad.rest(); redraw("recents"); }, ready: (w) => {
    const q = $("#wq", w), near = $("#wr", w), auto = $("#wa", w); w.style.setProperty("--tone", COL.ochre);
    const draw = () => { const t = q.value.trim(); if (t) { const l = Near.find(t); near.innerHTML = l.length ? sec(U("wrNear"), group(...l.map((x) => phrase(x, phraseCol(x))))) : ""; } else { const l = Say.recent().filter((x) => Say.both(x)).slice(0, 6), r = l.length ? l : [13, 23, 67, 131, 36, 9].filter((x) => Say.both(x)); near.innerHTML = Wrote.html() + sec(l.length ? U("recent") : U("findOften"), group(...r.map((x) => phrase(x, phraseCol(x))))); } };
    const free = async (now) => { const t = q.value.trim(), n = ++job; if (!(await AMU.load("js/trad.js")) || n !== job) return; Trad.card(auto, t, now); };
    w._again = () => { Near.ix = null; q.placeholder = U("wrPh"); $(".find-x", w).textContent = O(9); draw(); free(); };
    q.addEventListener("input", () => { w.classList.add("typing"); grow(q); draw(); clearTimeout(w._t); w._t = setTimeout(free, 420); }); q.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.stopPropagation(); e.preventDefault(); q.blur(); free(true); } });
    if (v) q.value = v; grow(q); draw(); free(); q.focus();
  } });
};
