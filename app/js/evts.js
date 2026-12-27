/* AMUDDU : Événements. Deux choses s'y rangent : les cartes signées des partenaires (hôtel, festival, association…), et les événements que l'on crée et que l'on se passe par QR code.
   Tout est sur le téléphone. Rien n'est affiché d'avance : tant qu'il n'y a rien, la page explique à quoi elle sert. © E.J.A. */
"use strict";
Screens.tones.evts = "#14294a";
/* ---------- de quoi s'agit-il ? un dessin et un mot déjà traduit dans toutes les langues : rien à écrire ---------- */
const EK = [["fork-knife", "#a8571a"], ["confetti", "#9a3a6a"], ["music-notes", "#5b4a94"], ["film-slate", "#2a4f7a"], ["soccer-ball", "#1f6545"], ["chalkboard-teacher", "#1f6d73"], ["users-three", "#3c6b3f"], ["binoculars", "#8f6200"], ["basket", "#9a4322"], ["balloon", "#b0426f"], ["calendar-check", "#2a4f7a"], ["hand-heart", "#b3261e"]];
const ekName = (k) => k < 10 ? U("ek" + k) : k === 10 ? U("appts") : shelfName(7);
/* catégories des cartes partenaires, dans l'ordre du format d'origine */
const CATS = ["restaurants", "loisirs", "culture", "sport", "conferences", "destinations", "offres"], CATI = [["fork-knife", "#a8571a"], ["balloon", "#b0426f"], ["bank", "#5b4a94"], ["soccer-ball", "#1f6545"], ["microphone-stage", "#1f6d73"], ["airplane-tilt", "#2a4f7a"], ["tag", "#9a4322"]];
const catName = (i) => (U("cats") || "").split("|")[i] || "";

/* ---------- dates : dans ma langue si le téléphone la connaît, sinon en chiffres ---------- */
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;
const evDay = (d) => new Date(d + "T12:00"), evTags = {}, evTag = () => {
  const l = LG.mine(); if (l in evTags) return evTags[l]; const t = LOCALE[l] || tagOf(l); let r = "";
  /* certains navigateurs disent connaître une langue, puis écrivent « M01 » pour janvier : autant rester en chiffres */
  try { if (t && Intl.DateTimeFormat.supportedLocalesOf([t]).length && !/M0?1/.test(new Intl.DateTimeFormat(GREG(t), { month: "long" }).format(new Date(2026, 0, 5)))) r = GREG(t); } catch (e) {} return evTags[l] = r;
};
const evD = (d, o) => { const t = evTag(), [y, m, j] = d.split("-"); if (!t) return o.weekday && !o.day ? "" : o.month === "short" && !o.day ? m : !o.month ? j : `${j}/${m}/${y}`; return new Intl.DateTimeFormat(t, o).format(evDay(d)); };
const evH = (h) => h ? Say.raw({ h: +h.slice(0, 2), m: +h.slice(3) }, LG.mine()) : "";
const evSep = () => dirOf(LG.mine()) === "rtl" ? "، " : /^(zh|ja)$/.test(LG.mine()) ? " " : ", ";
/* « aujourd'hui », « demain », « dans 3 jours » */
const evIn = (d) => { const n = Math.round((evDay(d) - evDay(ymd())) / 864e5), t = evTag(); if (!n) return U("today"); if (n === 1) return up1(Say.d(LG.mine()).w[64] || evD(d, { day: "numeric", month: "long" })); if (!t) return ""; try { return cap(new Intl.RelativeTimeFormat(t, { numeric: "auto" }).format(n, "day")); } catch (e) { return ""; } };

/* ---------- cartes partenaires : signées, vérifiées ici, sans réseau (js/cartes.js) ---------- */
/* clé fondatrice d'AMUDDU, moitié publique : la seule que l'app connaît d'avance. La même que sur le site */
const FOND = "BI3LkI91NDWGfYqrI_6GJDnxAN_fu5TMsfjsMt9XjMl5QbtJZk2DrPuN2lVppqn-4mSCkixWGF437iv14e-cv20";
/* d'anciennes versions livraient des cartes d'essai : s'il en reste sur un téléphone, elles ne s'affichent plus */
const ESSAI = /^(8LE8DXjsjdzh|IVdbCRo8xus8|Oo-PKFuOPm53|YnS9G_BUCort)/;
const Roots = {
  susp: (k) => { const x = S.get("k2-susp", {})[k]; return !!x && x >= ymd(); },
  known: () => { const out = S.get("k2-retraits", []); return [{ nom: "AMUDDU", cle: FOND, type: "fondateur" }, ...S.get("k2-racines", []).filter((r) => r.fond === FOND && (!r.au || r.au >= ymd()))].filter((r) => !out.includes(r.cle)); },
  all: () => Roots.known().filter((r) => !Roots.susp(r.cle))
};
/* ce qui est gardé peut venir d'une vieille sauvegarde : une liste abîmée ne doit pas empêcher l'app de s'ouvrir */
const liste = (k) => { const x = S.get(k, []); return Array.isArray(x) ? x : []; };
/* du texte, ou rien : une carte mal faite ne doit pas empêcher la page de s'ouvrir */
const brut = (x) => typeof x === "string" || typeof x === "number" ? String(x) : "";
const Cards = {
  l: liste("k2-cartes"), save: () => S.set("k2-cartes", Cards.l), kc: () => AMU.load("js/cartes.js"),
  mine: () => Cards.l.filter((c) => c && c.fichier && c.fichier.carte && !ESSAI.test(brut(c.fichier.carte.sig))),
  live: () => Cards.mine().filter((c) => !Cards.dead(c)), old: () => Cards.mine().filter(Cards.dead), dead: (c) => c.statut === "expiree" || (DAY.test(brut(c.fichier.carte.fin)) && c.fichier.carte.fin < ymd()),
  key: (c) => brut(c.fichier.carte.id) + "|" + brut(c.fichier.carte.emetteur), get: (k) => Cards.mine().find((c) => Cards.key(c) === k),
  /* ce qui est écrit sur une carte vient de l'extérieur : on n'en montre que ce qui est attendu, à la bonne taille */
  see(c) {
    const k = c.fichier.carte, s = (x, n) => typeof x === "string" || typeof x === "number" ? net1(String(x)).slice(0, n).replace(/ (?=[%€])/g, "\u00a0") : "", a = (x) => Array.isArray(x) ? x.slice(0, 60) : [];
    return { nom: s(k.emetteur, 80) || "?", fin: DAY.test(brut(k.fin)) ? k.fin : "", ad: s(k.adresse, 240), l: a(k.langues).find((x) => typeof x === "string" && known(x)) || "",
      of: a(k.encarts).filter((x) => x && s(x.titre, 1)).map((x) => ({ c: CATS.indexOf(x.cat), t: s(x.titre, 160), code: s(x.code, 40), d: DAY.test(brut(x.date)) ? x.date : "", h: HOUR.test(brut(x.heure)) ? x.heure : "", p: s(x.lieu, 120) })),
      co: a(k.consignes).map((x) => s(x, 300)).filter(Boolean), mo: a(k.mots).filter((x) => x && s(x.mot, 1)).map((x) => [s(x.mot, 80), [s(x.sens, 120), s(x.langue, 40)].filter(Boolean).join(", ")]), li: k.livre && s(k.livre.titre, 1) ? [s(k.livre.titre, 160), s(k.livre.code, 40)] : null };
  },
  async refresh() { const l = Cards.mine(); if (!l.length || !(await Cards.kc())) return; for (const c of l) { try { const r = await KC.verifier(c.fichier, Roots.all(), ymd()); c.statut = r.statut; c.via = r.via || null; c.raison = r.raison || ""; } catch (e) { c.statut = "non_verifiee"; } } Cards.save(); },
  /* un lien peut venir de n'importe qui : on dit de qui est la carte, et elle n'entre que si la personne le veut */
  veut(f) { const a = f.retrait || f.suspension || f.levee, n = f.carte ? f.carte.emetteur : f.racine ? f.racine.nom : a ? (Roots.known().find((r) => r.cle === a.cle) || {}).nom : ""; return typeof n === "string" && n.trim() ? UI.ask({ title: net1(n).slice(0, 80), text: U("evCards"), ok: T("addOk") }) : true; },
  /* une carte, ou l'annonce d'une organisation reconnue (admise, retirée, mise en pause, rétablie) */
  async take(f) {
    const no = { ok: false }, d = ymd(), R = () => S.get("k2-racines", []), say = async (nom) => { await Cards.refresh(); return { ok: true, msg: clean(nom) }; };
    if (f.type === "racine") { /* retirée une fois, retirée pour de bon : son ancienne admission ne la fait pas revenir */ if (S.get("k2-retraits", []).includes((f.racine || {}).cle)) return no; const r = await KC.verifierRacine(f, Roots.all(), d, FOND); if (!r.ok) return no; S.set("k2-racines", R().filter((x) => x.cle !== r.cle).concat({ nom: r.nom, cle: r.cle, type: r.type, au: r.au, provisoire: !!r.provisoire, fond: FOND })); return say(r.nom); }
    if (f.type === "retrait") { const r = await KC.verifierRetrait(f, Roots.all(), FOND, Roots.known()); if (!r.ok) return no; S.set("k2-retraits", S.get("k2-retraits", []).concat(r.cle)); S.set("k2-racines", R().filter((x) => x.cle !== r.cle)); return say(r.nom); }
    const cle = (f.suspension || f.levee || {}).cle, vu = String(S.get("k2-susp-du", {})[cle] || ""), note = (q, a) => S.set("k2-susp-du", { ...S.get("k2-susp-du", {}), [q]: a > vu ? a : vu });
    if (f.type === "suspension") { const r = await KC.verifierSuspension(f, Roots.known(), FOND, d, S.get("k2-levees", {})[cle] || null, vu); if (!r.ok) return no; S.set("k2-susp", { ...S.get("k2-susp", {}), [r.cle]: r.au }); note(r.cle, r.du); return say(r.nom); }
    /* « L » : ce jour-là, la suspension a été levée ; la carte de suspension du même jour ne revient pas */
    if (f.type === "levee") { const r = await KC.verifierLevee(f, Roots.all(), FOND, Roots.known(), S.get("k2-susp", {})[cle] || null, vu); if (!r.ok) return no; const s = S.get("k2-susp", {}), le = r.du < d ? r.du : d; delete s[r.cle]; S.set("k2-susp", s); note(r.cle, le + "L"); if (!r.parFondateur) S.set("k2-levees", { ...S.get("k2-levees", {}), [r.cle]: r.du }); return say(r.nom); }
    const k = f.carte; if (!k || typeof k !== "object" || typeof k.emetteur !== "string" || !k.emetteur.trim() || ESSAI.test(k.sig || "") || JSON.stringify(f).length > 60000) return no;
    const r = await KC.verifier(f, Roots.all(), d), c = { fichier: f, statut: r.statut, via: r.via || null, raison: r.raison || "", ajout: d }, old = Cards.get(Cards.key(c));
    /* une carte non signée ne prend pas la place d'une carte vérifiée du même nom : on montre la vraie */
    if (old && r.statut === "non_verifiee" && (await KC.verifier(old.fichier, Roots.all(), d)).statut === "verifiee") return { ok: true, a: "pcard", v: Cards.key(old) };
    Cards.l = Cards.l.filter((x) => !(x && x.fichier && x.fichier.carte && Cards.key(x) === Cards.key(c))).concat(c); if (!Cards.save()) return { ok: false, plein: true }; return { ok: true, a: "pcard", v: Cards.key(c) };
  }
};
/* les signes invisibles qui retournent un texte ne passent pas : un nom ne doit pas pouvoir se déguiser */
const net1 = (x) => x.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim();

/* ---------- mes événements ---------- */
const Evts = {
  l: propre(liste("k2-evts")).filter((x) => x && typeof x.id === "string" && DAY.test(x.d) && (!x.h || HOUR.test(x.h))), save: () => S.set("k2-evts", Evts.l), get: (id) => Evts.l.find((x) => x.id === id), name: (x) => x.n || (EK[x.k] ? ekName(x.k) : ""), col: (x) => EK[x.k] ? EK[x.k][1] : COL.blue, ic: (x) => EK[x.k] ? EK[x.k][0] : "calendar-star",
  pos: (x) => { const [a, b] = String(x.g || "").split(",").map(Number); return a && b && Math.abs(a) <= 90 && Math.abs(b) <= 180 ? { lat: a, lon: b } : null; },
  /* reçu de quelqu'un : seulement ce qu'on attend, à la bonne taille */
  read(o) {
    const s = (x, n) => typeof x === "string" ? net1(x).slice(0, n) : "", k = Number.isInteger(o.k) && EK[o.k] ? o.k : -1, n = s(o.n, 60), d = s(o.d, 10), h = s(o.h, 5); if (!DAY.test(d) || (k < 0 && !n)) return null;
    const x = { id: s(o.id, 24) || uid(), k, n, d, h: HOUR.test(h) ? h : "", p: s(o.p, 90), g: s(o.g, 30), t: s(o.t, 160), l: typeof o.l === "string" && known(o.l) ? o.l : "" }; if (!Evts.pos(x)) x.g = ""; return x;
  },
  /* dans un QR code ou un lien : le même emballage que les cartes. Aucun nom, aucune signature : la personne qui le reçoit est prévenue */
  async link(x) { if (!(await Cards.kc())) return ""; const e = { v: 1, id: x.id, d: x.d }; ["k", "n", "h", "p", "g", "t", "l"].forEach((k) => { if (x[k] !== "" && x[k] !== undefined && x[k] !== -1) e[k] = x[k]; }); return "https://amuddu-app.vercel.app/app/#" + await KC.emballer({ kairos: 1, type: "evenement", evenement: e }); },
  /* les miens, et les rendez-vous datés des cartes vérifiées, dans l'ordre */
  all() {
    const a = Evts.l.map((x) => ({ a: "evt", v: x.id, d: x.d, h: x.h, t: Evts.name(x), p: x.p, ic: Evts.ic(x), c: Evts.col(x) }));
    Cards.mine().filter((c) => c.statut === "verifiee").forEach((c) => { const k = Cards.see(c); k.of.forEach((x) => x.d && a.push({ a: "pcard", v: Cards.key(c), d: x.d, h: x.h, t: x.t, p: x.p || k.nom, ic: (CATI[x.c] || CATI[6])[0], c: (CATI[x.c] || CATI[6])[1] })); });
    return a.sort((x, y) => (x.d + (x.h || "99")).localeCompare(y.d + (y.h || "99")));
  },
  next: () => Evts.all().filter((x) => x.d >= ymd()), past: () => Evts.all().filter((x) => x.d < ymd()).reverse(), today: () => Evts.all().filter((x) => x.d === ymd()),
  /* un texte lu dans un QR code, collé, ou un fichier. Rend ce qu'il faut ouvrir. « lien » : l'app a été ouverte par un lien ; un événement se montre tout de suite, une carte de partenaire attend l'accord de la personne */
  async take(txt, lien) {
    txt = String(txt || "").trim(); const m = /K1\.[A-Za-z0-9_-]{8,}/.exec(txt); let f = null; if (txt.length > 90000 || !(await Cards.kc())) return { ok: false }; try { f = m ? await KC.deballer(m[0]) : JSON.parse(txt); } catch (e) {} if (!f || typeof f !== "object") return { ok: false };
    if (f.type !== "evenement") { if (lien && !(await Cards.veut(f))) return { ok: false, non: true }; return Cards.take(f).catch(() => ({ ok: false })); }
    const x = Evts.read(f.evenement || {}); if (!x) return { ok: false }; const old = Evts.get(x.id); if (old && !old.r) return { ok: true, a: "evt", v: old.id };
    Evts.l = Evts.l.filter((y) => y !== old).concat({ ...x, r: ymd() }); return Evts.save() ? { ok: true, a: "evt", v: x.id } : { ok: false, plein: true };
  }
};
const evDraw = () => { redraw("evx", "today", "simpev"); };

/* ================= L'ONGLET ================= */
Screens.evts = ({ dir } = {}) => ({ tone: COL.blue, bar: Screens.tones.evts, title: N(1), sub: U("evS"), hero: Scene.tab("evts", dir), cls: "tabh", body: part("evx") });
/* affichage simple : pas d'onglets. Un gros bouton apparaît dès qu'il y a un événement ou une carte, et mène à la même page */
const SIMP = () => S.get("k2-ong", false);
Screens.evp = () => ({ ...Screens.evts(), hero: "", cls: "", bar: "", art: Art.evn });
A.tabevts = (b) => Nav.push("evp", {}, b);
P.simpev = () => Evts.next().length || Cards.live().length ? `<div class="ong-g"><button class="ong-b wide" style="--c:${COL.blue}" data-a="tabevts">${icon("calendar-star")}<b>${esc(N(1))}</b></button></div>` : "";
const evTiles = () => `<div class="duo"><button class="bt t-scan" data-a="evscan">${Art.scan}<span class="bt-t"><b${lw(U("evScan"), 11)}>${esc(U("evScan"))}</b> <small>${esc(U("evScanS"))}</small></span></button><button class="bt t-evn" data-a="evnew">${Art.evn}<span class="bt-t"><b${lw(U("evNew"), 11)}>${esc(U("evNew"))}</b> <small>${esc(U("evNewS"))}</small></span></button></div>`;
const evWhat = () => `<p class="lead">${esc(U("evWs"))}</p><p class="evk">${icon("device-mobile")}<span>${esc(U("evKeep"))}</span></p>`;
P.evx = () => {
  const n = Evts.next(), o = Evts.past(), c = Cards.live(), x = Cards.old(), code = row({ ic: "clipboard-text", label: U("evCode"), a: "evcode" });
  /* première ouverture : la page dit à quoi elle sert. Rien d'autre */
  if (!n.length && !o.length && !c.length && !x.length) return `<section class="card evw"><h2>${esc(U("evW"))}</h2>${evWhat()}</section>${evTiles()}${group(code)}`;
  return `${evTiles()}${n.length ? sec(U("evNext"), evTicket(n[0]) + (n.length > 1 ? group(...n.slice(1).map(evRow)) : "")) : ""}${c.length ? sec(U("evCards"), `<div class="deck">${c.map(passHtml).join("")}</div>`) : ""}${o.length || x.length ? `<details class="more"><summary>${esc(U("evPast"))}</summary><div class="stack">${o.length ? group(...o.slice(0, 30).map(evRow)) : ""}${x.length ? `<div class="deck">${x.map(passHtml).join("")}</div>` : ""}</div></details>` : ""}${group(code, row({ ic: "question", label: U("evW"), a: "evwhat" }))}`;
};
A.evwhat = () => UI.sheet({ title: U("evW"), tone: COL.blue, body: evWhat() });
/* le prochain rendez-vous, en grand ; les suivants, en liste */
const evTicket = (x) => `<button class="tkt" data-a="${x.a}" data-v="${esc(x.v)}" style="--c:${x.c}"><span class="tk-d"><small>${esc(evD(x.d, { month: "short" }))}</small><b>${esc(evD(x.d, { day: "numeric" }).replace(/[日일]/, ""))}</b><small>${esc(evD(x.d, { weekday: "short" }))}</small></span><span class="tk-t"><small class="tk-in">${esc([evIn(x.d), evH(x.h)].filter(Boolean).join(" · "))}</small><b dir="auto">${esc(x.t)}</b>${x.p ? `<small dir="auto">${esc(x.p)}</small>` : ""}</span><i>${icon(x.ic)}</i></button>`;
const evRow = (x) => `<button class="row evr ${x.d < ymd() ? "dim" : ""}" data-a="${x.a}" data-v="${esc(x.v)}" style="--c:${x.c}"><span class="cal"><small>${esc(evD(x.d, { month: "short" }))}</small><b>${esc(evD(x.d, { day: "numeric" }).replace(/[日일]/, ""))}</b></span><span class="row-t"><b dir="auto">${esc(x.t)}</b> <small>${esc([x.d < ymd() ? "" : evIn(x.d), evH(x.h)].filter(Boolean).join(" · "))}${x.p ? ` · <bdi>${esc(x.p)}</bdi>` : ""}</small></span>${icon("caret-right", "chev")}</button>`;

/* ================= UN ÉVÉNEMENT ================= */
A.evt = (b, v) => {
  let x = Evts.get(v); if (!x) return; haptic();
  UI.full({ from: b, tone: Evts.col(x), cls: "evfull", label: Evts.name(x), ready: function draw(w, close) {
    x = Evts.get(v); if (!x) return close(); const g = Evts.pos(x), nm = Evts.name(x), when = [cap(evD(x.d, { weekday: "long", day: "numeric", month: "long" })), evH(x.h)].filter(Boolean).join(evSep()), ago = x.d >= ymd() ? evIn(x.d) : ""; w.style.setProperty("--tone", Evts.col(x));
    w.innerHTML = `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button><span></span>${Voice.best(LG.mine()) ? sayBtn([nm, when, x.p, x.t].filter(Boolean).join(". "), LG.mine(), "round") : ""}<button class="round" data-more aria-label="${esc(U("more"))}">${icon("dots-three")}</button></div>
      <div class="full-scroll" data-scroll><header class="ev-h"><p>${icon(Evts.ic(x))}<span>${esc(x.n && EK[x.k] ? ekName(x.k) : N(1))}</span></p><h1 dir="auto">${esc(nm)}</h1><div class="ev-w"><b>${esc(when)}</b>${ago ? `<em>${esc(ago)}</em>` : ""}</div></header>
      <div class="paper stagger">${x.r ? note(U("evNo"), "user") : ""}${x.p || g ? `<section class="card ev-p"><p>${icon("map-pin-f")}<b dir="auto">${esc(x.p || x.g)}</b></p><div class="two"><button class="btn soft" data-a="evlost" data-v="${esc(x.id)}">${icon("compass")}<span>${esc(N(7))}</span></button><a class="btn soft" target="_blank" rel="noopener" href="${esc(g ? Geo.go(g.lat, g.lon) : Geo.near(x.p))}">${icon("navigation-arrow")}<span>${esc(O(51))}</span></a></div></section>` : ""}${x.t ? `<section class="card"><p class="ev-t" dir="auto">${esc(x.t)}</p></section>` : ""}<div class="ev-tr"></div><button class="btn" data-qr>${icon("qr-code")}<span>${esc(O(29))}</span></button>${x.d >= ymd() ? `<button class="btn soft" data-cal>${icon("calendar-plus")}<span>${esc(U("cal"))}</span></button>` : ""}</div></div>`;
    $("[data-qr]", w).onclick = () => evShare(x); const cal = $("[data-cal]", w); if (cal) cal.onclick = () => giveFile(ics([{ at: new Date(x.d + "T" + (x.h || "00:00")), day: !x.h, title: nm, place: x.p, min: 90, alarms: x.h ? [60, 1440] : [900] }]), "amuddu-evenement.ics");
    $("[data-more]", w).onclick = (e) => UI.menu(e.currentTarget, [x.r ? null : { label: U("edit"), icon: "pencil-simple", do: () => evForm(x, () => draw(w, close)) }, { label: O(87), icon: "trash", danger: true, do: async () => { if (!(await UI.ask({ title: nm, text: when, ok: T("del"), danger: true }))) return; Evts.l = Evts.l.filter((y) => y.id !== x.id); Evts.save(); close(); setTimeout(evDraw, 380); } }]);
    if (x.r) evTrad($(".ev-tr", w), x.l, [x.n, x.t].filter(Boolean), x.tr, (z) => { x.tr = z; Evts.save(); });
  } });
};
/* « Je suis perdu·e », en grand, avec cette adresse à montrer. Celle que la personne a notée pour elle ne bouge pas */
A.evlost = (b, v) => { const x = Evts.get(v); if (x) evGo(b, x.p, Evts.pos(x)); };
const evGo = (b, ad, g) => { Lost.tmp = { a: ad || "", g: g ? g.lat + ", " + g.lon : "" }; A.lostshow(b); };
/* ce que l'autre personne a écrit, dans ma langue : le traducteur du téléphone, celui de « Écrire ». Traduit une fois, gardé ensuite */
async function evTrad(box, from, lines, memo, keep) {
  const me = LG.mine(); if (!box || !from || from === me || !lines.length || !(await AMU.load("js/trad.js"))) return; const r = Trad.route(from, me); if (!r || !box.isConnected) return;
  const show = (z) => { if (box.isConnected) box.innerHTML = `<section class="card tr"><h2>${icon("translate")}${esc(U("wrAuto"))}</h2>${z.map((t) => `<p class="ev-t" lang="${tagOf(me)}" dir="${dirOf(me)}">${esc(t)}</p>`).join("")}<p class="mut">${esc(U("wrCare"))}</p></section>`; };
  if (memo && memo.l === me && Array.isArray(memo.z) && !/<0x[0-9a-f]{2}>/i.test(memo.z.join(" "))) return show(memo.z);
  const go = async () => { box.innerHTML = `<section class="card tr"><h2>${icon("translate")}${esc(U("wrAuto"))}</h2><p class="ev-t wait">…</p></section>`; try { const z = []; for (const t of lines) z.push((await Trad.run(r, t)).trim()); Trad.rest(); keep({ l: me, z }); show(z); } catch (e) { console.warn(e); if (box.isConnected) box.innerHTML = note(U("wrFail"), "warning"); } };
  if (await Trad.ready(r)) return go(); const mb = await Trad.size(r); if (!box.isConnected) return;
  box.innerHTML = `<button class="btn plain">${icon("translate")}<span>${esc(U("wrAuto"))} · ${esc(mo(mb))}</span></button>`; const b = $(".btn", box), up = () => { if (b.isConnected && Trad.busy) $("span", b).textContent = `${U("dl")} ${Math.round(clamp(Trad.done / Trad.all, 0, 1) * 100)} %`; };
  b.onclick = async () => { if (b.classList.contains("busy")) return; haptic(12); b.classList.add("busy"); addEventListener("amu-trad", up); const ok = await Trad.get(r); removeEventListener("amu-trad", up); if (ok && await Trad.ready(r)) { if (box.isConnected) go(); } else { b.classList.remove("busy"); if (b.isConnected) $("span", b).textContent = U("wrAuto") + " · " + mo(mb); UI.toast(U("wrFail"), "warning", 4200); } };
}

/* ---------- créer ou modifier ---------- */
A.evnew = () => evForm({ k: -1, n: "", d: ymd(), h: "", p: "", g: "", t: "" }, (x) => { evDraw(); A.evt(null, x.id); });
function evForm(o, done) {
  let k = o.k, g = o.g || "";
  UI.sheet({ title: o.id ? Evts.name(o) : U("evNew"), tone: COL.blue, tall: true, body: `<div class="ekg" role="radiogroup" aria-label="${esc(N(1))}">${EK.map(([ic, c], i) => `<button class="ek ${i === k ? "on" : ""}" role="radio" aria-checked="${i === k}" data-k="${i}" style="--c:${c}"><i>${icon(ic)}</i><small${lw(ekName(i), 9.6)}>${esc(ekName(i))}</small></button>`).join("")}</div>
    <div class="form"><div class="f2"><label class="field"><span>${esc(U("date"))}</span><input type="date" id="evd" value="${esc(o.d)}"></label><label class="field"><span>${esc(U("time"))}</span><input type="time" id="evh" value="${esc(o.h)}"></label></div>${field({ id: "evp", label: U("evPlace"), value: o.p, area: 1 })}${field({ id: "evn", label: U("name"), value: o.n, ph: T("opt") })}${field({ id: "evt", label: U("notes"), value: o.t, area: 2, ph: T("opt") })}</div>
    <button class="btn plain small evg" data-gps>${icon(g ? "check" : "crosshair")}<span>${esc(g ? U("posOk") : O(28))}</span></button>`, foot: `<button class="btn" data-ok>${esc(T("lgSave"))}</button>`, ready: (w, close) => {
    [["evp", 90], ["evn", 60], ["evt", 160]].forEach(([i, n]) => { $("#" + i, w).maxLength = n; }); const G = $(".ekg", w), P = $("[data-gps]", w), pos = () => { P.innerHTML = `${icon(g ? "check" : "crosshair")}<span>${esc(g ? U("posOk") : O(28))}</span>`; };
    G.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; haptic(); k = +b.dataset.k === k ? -1 : +b.dataset.k; $$(".ek", G).forEach((c) => { const on = +c.dataset.k === k; c.classList.toggle("on", on); c.setAttribute("aria-checked", on); }); };
    P.onclick = async () => { if (g) { g = ""; return pos(); } P.classList.add("busy"); try { const p = await Geo.now(15000); g = p.lat.toFixed(5) + "," + p.lon.toFixed(5); haptic(12); } catch (e) { UI.toast(FRAMED ? U("preview") : T("gpsErr"), "warning"); } P.classList.remove("busy"); pos(); };
    $("[data-ok]", w).onclick = () => {
      const v = (i) => net1($("#" + i, w).value), n = v("evn"), d = $("#evd", w).value; if (k < 0 && !n) { G.scrollIntoView({ block: "center", behavior: "smooth" }); shake(G); return; } if (!DAY.test(d)) { shake($("#evd", w).closest(".field")); return; }
      const x = { id: o.id || uid(), k, n, d, h: HOUR.test($("#evh", w).value) ? $("#evh", w).value : "", p: v("evp"), g, t: v("evt"), l: LG.mine() }; Evts.l = Evts.l.filter((y) => y.id !== x.id).concat(x); if (!Evts.save()) { UI.toast(U("wrFail"), "warning"); return; } close(); setTimeout(() => { evDraw(); done(x); }, 260);
    };
  } });
}

/* ---------- partager : un QR code fabriqué ici, sans réseau ; la personne le vise avec son appareil photo ---------- */
async function evShare(x) {
  const [u, ok] = await Promise.all([Evts.link(x).catch(() => ""), AMU.load("js/qr.js")]); if (!u) return UI.toast(U("wrFail"), "warning"); const q = ok && QR.make(u, 22), nm = Evts.name(x), when = [cap(evD(x.d, { weekday: "long", day: "numeric", month: "long" })), evH(x.h)].filter(Boolean).join(evSep()), text = [nm, when, x.p].filter(Boolean).join("\n") + "\n\n" + u;
  if (!q) return shareText(nm, text); const draw = (c, k, z = 0) => { c.width = c.height = (q.n + z * 2) * k; const g = c.getContext("2d"); if (z) { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); } g.fillStyle = "#0b1a2c"; for (let y = 0; y < q.n; y++) for (let i = 0; i < q.n; i++) if (q.on(i, y)) g.fillRect((i + z) * k, (y + z) * k, k, k); return c; };
  UI.sheet({ title: O(29), tone: COL.blue, tall: true, body: `<div class="ps evq"><div class="ps-c" style="--c:${Evts.col(x)}"><b class="ps-h" dir="auto">${esc(nm)}</b><p>${esc(when)}</p><div class="ps-q"><canvas role="img" aria-label="QR code · ${esc(nm)}"></canvas></div></div><p>${esc(U("evQr"))}</p></div>`, foot: `<div class="two"><button class="btn" data-go>${icon("export")}<span>${esc(O(29))}</span></button><button class="btn soft sq" data-pdf aria-label="PDF">${icon("file-pdf")}</button></div>`, ready: (w) => {
    draw($("canvas", w), Math.max(4, Math.round(720 / q.n))); $("[data-go]", w).onclick = () => shareText(nm, text);
    /* une affiche à imprimer : l'événement et son code */
    $("[data-pdf]", w).onclick = async () => { giveFile(await Pdf.make({ title: nm, blocks: [{ t: "h", x: when }, ...(x.p ? [{ t: "p", x: x.p }] : []), ...(x.t ? [{ t: "p", x: x.t }] : []), { t: "p", x: T("qrAim") }, { t: "q", im: draw(document.createElement("canvas"), 12, 4) }], dir: LG.dir() }), "AMUDDU-" + (nm.replace(/[^\p{L}\p{N}]+/gu, "_").slice(0, 40) || "evenement") + ".pdf"); };
  } });
}

/* ================= AJOUTER : caméra, photo, code ou fichier ================= */
async function evOpen(txt, lien) {
  const r = await Evts.take(txt, lien); if (r.non) return false; if (!r.ok) { haptic(20); if (r.plein) UI.toast(U("wrFail"), "warning"); else UI.ask({ title: T("qrOther") }); return false; }
  Layers.closeAll(); if (Nav.stack.length) Nav.home(); if (TAB !== "evts" && !SIMP()) UI.tab("evts"); evDraw(); if (r.msg) UI.toast(r.msg, "seal-check-f", 3600); else setTimeout(() => A[r.a](null, r.v), 340); return true;
}
const evPhoto = () => pick({}, async ([f]) => { if (!f) return; const t = await Lire.photo(f); if (t) evOpen(t); else UI.ask({ title: T("qrOther") }); });
A.evcode = () => UI.sheet({ title: U("evCode"), tone: COL.blue, body: `<div class="form">${field({ id: "evc", label: "K1.", area: 3, ph: "https://… · K1.…", cap: "none", dir: "ltr" })}</div><div class="two"><button class="btn soft" data-file>${icon("folder-open")}<span>${esc(T("addFile"))}</span></button><button class="btn soft" data-ph>${icon("image")}<span>${esc(O(26))}</span></button></div>`, foot: `<button class="btn" data-ok>${esc(T("addOk"))}</button>`, ready: (w) => {
  $("[data-ok]", w).onclick = () => { const t = $("#evc", w).value.trim(); if (!t) { shake($(".field", w)); return; } evOpen(t); }; $("[data-ph]", w).onclick = evPhoto;
  $("[data-file]", w).onclick = () => pick({ accept: ".amuddu,.kairos,.json,.txt,application/json,text/plain" }, async ([f]) => { if (f) evOpen(f.size < 200000 ? await readText(f) : ""); });
} });
/* lire un QR code : le lecteur du téléphone s'il en a un, sinon jsQR. Rien ne sort du téléphone */
const Lire = {
  async det() { if (Lire.d === undefined) { Lire.d = null; try { if ("BarcodeDetector" in window && (await BarcodeDetector.getSupportedFormats()).includes("qr_code")) Lire.d = new BarcodeDetector({ formats: ["qr_code"] }); } catch (e) {} } return Lire.d; },
  c: null, img(s, w, h, max, inv) { const c = Lire.c || (Lire.c = document.createElement("canvas")), k = Math.min(1, max / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(s, 0, 0, c.width, c.height); const r = window.jsQR && jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: inv ? "attemptBoth" : "dontInvert" }); return r ? r.data : ""; },
  async photo(f) { try { const m = await createImageBitmap(f), d = await Lire.det(); if (d) { const r = await d.detect(m).catch(() => []); if (r[0]) return r[0].rawValue; } if (!(await AMU.load("js/jsqr.js"))) return ""; for (const n of [1000, 1600, 640]) { const t = Lire.img(m, m.width, m.height, n, true); if (t) return t; } } catch (e) {} return ""; }
};
A.evscan = (b) => {
  let flux = null, stop = false, n = 0;
  UI.full({ from: b, tone: "#0b0e12", cls: "scanner", label: U("evScan"), body: `<video playsinline muted autoplay></video><div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button><span></span><button class="round" data-torch hidden aria-label="${esc(U("light"))}">${icon("flashlight")}</button></div><div class="vf" aria-hidden="true"><i></i><i></i><i></i><i></i><u></u></div><div class="sc-b"><p class="hint" role="status">${esc(T("qrAim"))}</p><button class="btn white" data-ph>${icon("image")}<span>${esc(O(26))}</span></button></div>`, onClose: () => { stop = true; flux && flux.getTracks().forEach((t) => t.stop()); }, ready: async (w, close) => {
    const v = $("video", w), h = $(".hint", w), say = (t) => { if (h.textContent !== t) h.textContent = t; }; $("[data-ph]", w).onclick = evPhoto;
    try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false }); } catch (e) { say(T("qrNoCam")); w.classList.add("nocam"); h.insertAdjacentHTML("beforebegin", `<i class="nc">${icon("camera")}</i>`); return; }
    if (stop) { flux.getTracks().forEach((t) => t.stop()); return; } v.srcObject = flux; v.play().catch(() => {}); const tr = flux.getVideoTracks()[0], lamp = $("[data-torch]", w); try { if (tr.getCapabilities && tr.getCapabilities().torch) { let on = false; lamp.hidden = false; lamp.onclick = () => { on = !on; lamp.classList.toggle("on", on); tr.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); }; } } catch (e) {}
    const d = await Lire.det(); if (!d && !(await AMU.load("js/jsqr.js"))) { say(T("qrNoCam")); return; }
    (async function tour() { if (stop) return; let t = ""; try { if (v.readyState >= 2 && v.videoWidth && !document.hidden) { if (d) { const r = await d.detect(v); t = r[0] ? r[0].rawValue : ""; } else t = Lire.img(v, v.videoWidth, v.videoHeight, n++ % 3 ? 700 : 1000); } } catch (e) {} if (stop) return;
      if (/K1\.[A-Za-z0-9_-]{8,}/.test(t)) { stop = true; haptic(30); w.classList.add("hit"); await wait(300); evOpen(t).then((ok) => { if (!ok) close(); }); return; } if (t) { say(T("qrOther")); clearTimeout(w._t); w._t = setTimeout(() => say(T("qrAim")), 2600); } setTimeout(tour, d ? 160 : 90); })();
  } });
};

/* ================= CARTES PARTENAIRES, comme dans un portefeuille ================= */
const passCol = (c) => c.statut === "verifiee" && !Cards.dead(c) ? Art.tint(c.fichier.carte.emetteur) : Cards.dead(c) ? "#5f6963" : "#7d5a18";
const passState = (c) => cap(T(Cards.dead(c) ? "expired" : c.statut === "verifiee" ? "verified" : "unverified"));
const passHtml = (c, i) => { const k = Cards.see(c), ok = c.statut === "verifiee" && !Cards.dead(c); return `<button class="pass" style="--c:${passCol(c)};--i:${i}" data-a="pcard" data-v="${esc(Cards.key(c))}"><span class="p-top"><b dir="auto">${esc(k.nom)}</b><span class="seal">${icon(ok ? "seal-check-f" : "seal-warning-f")}${esc(passState(c))}</span></span>${Art.motif(k.nom)}<span class="p-bot"><span>${k.fin ? `<small>${esc(cap(T("until")))}</small>${esc(evD(k.fin, { day: "numeric", month: "short", year: "numeric" }))}` : ""}</span>${k.of.length ? `<span class="p-n">${icon("tag")}${k.of.length}</span>` : ""}</span></button>`; };
const codeBtn = (x) => x ? `<button class="code" data-a="copy" data-v="${esc(x)}">${esc(x)}</button>` : "";
A.pcard = (b, v) => {
  const c = Cards.get(v); if (!c) return; haptic(); const k = Cards.see(c), ok = c.statut === "verifiee" && !Cards.dead(c), col = passCol(c);
  UI.full({ from: b, tone: col, cls: "evfull passfull", body: `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button><button class="round" data-del aria-label="${esc(O(87))}">${icon("trash")}</button></div><div class="full-scroll" data-scroll><header class="ev-h"><p>${icon(ok ? "seal-check-f" : "seal-warning-f")}<span>${esc(passState(c))}${c.via ? ` · ${esc(T("via"))} ${esc(net1(c.via))}` : ""}</span></p><h1 dir="auto">${esc(k.nom)}</h1>${Art.motif(k.nom, 12)}${k.fin ? `<div class="ev-w"><b>${esc(cap(T("until")))} ${esc(evD(k.fin, { day: "numeric", month: "long", year: "numeric" }))}</b></div>` : ""}</header><div class="paper stagger">
    ${c.statut === "non_verifiee" ? note(U("evNo"), "warning") : ""}<div class="ev-tr"></div>${k.of.length || k.li ? `<p class="adv">${icon("megaphone")}<span><b>${esc(U("ad"))}</b> ${esc(U("adTxt", k.nom))}</span></p>` : ""}${k.of.length ? group(...k.of.map((x) => { const t = CATI[x.c] || CATI[6], s = [x.d ? cap(evD(x.d, { weekday: "short", day: "numeric", month: "short" })) : "", evH(x.h), x.p, x.d || x.p ? "" : catName(x.c)].filter(Boolean).join(" · "); return `<div class="row"><i class="tile" style="--c:${t[1]}">${icon(t[0])}</i><span class="row-t"><b dir="auto">${esc(x.t)}</b>${s ? ` <small>${esc(s)}</small>` : ""}</span>${codeBtn(x.code)}</div>`; })) : ""}
    ${k.co.length ? sec(T("consignes"), group(...k.co.map((x) => row({ ic: "info", tint: col, label: x })))) : ""}${k.mo.length ? sec(T("mots"), group(...k.mo.map(([m, s]) => row({ ic: "translate", tint: col, label: m, sub: s })))) : ""}${k.li ? sec(T("livre"), group(`<div class="row"><i class="tile" style="--c:${col}">${icon("book-open")}</i><span class="row-t"><b dir="auto">${esc(k.li[0])}</b></span>${codeBtn(k.li[1])}</div>`)) : ""}
    ${k.ad ? `<section class="card ev-p"><p>${icon("map-pin-f")}<b dir="auto">${esc(k.ad).replace(/\n/g, "<br>")}</b></p><div class="two"><button class="btn soft" data-go>${icon("compass")}<span>${esc(N(7))}</span></button><a class="btn soft" target="_blank" rel="noopener" href="${esc(Geo.near(k.ad.replace(/\n/g, ", ")))}">${icon("navigation-arrow")}<span>${esc(O(51))}</span></a></div></section>` : ""}</div></div>`, ready: (w, close) => {
    const go = $("[data-go]", w); if (go) go.onclick = () => evGo(go, k.ad, null);
    $("[data-del]", w).onclick = async () => { if (!(await UI.ask({ title: k.nom, ok: T("del"), danger: true }))) return; Cards.l = Cards.l.filter((x) => x !== c); Cards.save(); close(); setTimeout(evDraw, 380); };
    evTrad($(".ev-tr", w), k.l, [...k.of.map((x) => x.t), ...k.co].slice(0, 14), c.tr, (z) => { c.tr = z; Cards.save(); });
  } });
};
