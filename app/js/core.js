/* AMUDDU iPhone : socle. Stockage, langues, téléphone, fichiers.
   Les clés de stockage sont celles du site d'origine : les données et les sauvegardes sont compatibles. */
"use strict";
const D = AMU.base, VERSION = "3.2.0";

/* ---------- textes : un fichier par langue dans js/lang/. L'app ne charge que les langues utiles, puis le reste en silence ---------- */
Object.assign(D, { TX: {}, OT: {}, NAMES: {}, LOST: {}, WAY: {}, TYPES: {}, NUMS: {}, INT: {}, Q: {} });
const UX = {}, OX = {};
AMU.take = (l, p) => {
  D.TX[l] = p.site; D.OT[l] = p.divers; D.NAMES[l] = p.noms; D.LOST[l] = p.perdu; D.WAY[l] = p.chemin; D.TYPES[l] = p.types; D.NUMS[l] = p.nums; D.INT[l] = p.autre; D.Q[l] = p.q;
  UX[l] = p.ui; OX[l] = p.rep;
};
for (const l in AMU.packs) AMU.take(l, AMU.packs[l]);

/* ---------- les phrases : js/mots/, un fichier par langue, toujours dans le même ordre (dessins et rayons : js/plan.js) ---------- */
const PLAN = AMU.plan, Dico = {}, words = (s) => String(s || "").split(" "), span = (s) => words(s).flatMap((x) => { const [a, b = a] = x.split("-").map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
PLAN.di = words(PLAN.di); PLAN.dq = words(PLAN.dq); PLAN.wi = words(PLAN.wi); PLAN.menu = words(PLAN.menu).map((x) => x.split(".")); PLAN.menu2 = words(PLAN.menu2).map((x) => x.split(".")); PLAN.menu3 = words(PLAN.menu3).map((x) => x.split(".")); PLAN.rayons = PLAN.rayons.map(([i, r]) => [i, span(r)]); PLAN.debuts = PLAN.debuts.map(([i, r]) => [i, span(r)]);
/* le géorgien n'a pas de majuscule en début de phrase : ses grandes lettres sont une autre écriture, absente de bien des téléphones */
const GEO = /^[\u10d0-\u10ff]/, up1 = (t) => GEO.test(t) ? t : t.charAt(0).toUpperCase() + t.slice(1);
/* les mots sont écrits avec leur article, pour les phrases ; une étiquette s'en passe */
const ART = { it: /^(la |l’|un )/, nl: /^(de |een |het )/, el: /^(το |ένας )/, hu: /^a /, sq: /^një /, ro: /^un /, sv: /^en /, da: /^en /, ht: /^yon | l?a$/, rcf: /^(la |in )/, gcf: /^on |-la$/, "gcf-mq": /^an |-l?a$/, mfe: /^enn /, "x-wol": / bi$/, hy: /ը$/ };
AMU.takeDire = (c, o) => {
  const z = (k) => o[k] ? o[k].split("|") : [], e = Dico[c] = { p: z("p"), w: z("w"), s: z("s"), c: z("c"), g: z("g"), v: z("v"), l: o.l || "", pl: o.pl || "" }, b = D.LG_BUILT[c]; if (!b) return;
  /* langue ajoutée : son chemin, sa fiche d'urgence et ses menus viennent du même fichier */
  const x = z("x"), t = b.t = { ...o.t }, u = b.u = {}, n = b.n = o.n ? [...o.n] : [], d = b.o = {}, put = (m, k, v) => { if (v) m[k] = v; };
  [["m", PLAN.menu], ["e", PLAN.menu2], ["j", PLAN.menu3]].forEach(([q, l]) => z(q).forEach((v, i) => { const [m, k] = l[i]; put({ t, u, n, o: d }[m], k, v); }));
  ["answers", "ffNum", "ffDraw"].forEach((k, i) => put(u, k, x[i])); put(u, "idT", x[6]); put(u, "idWarn", x[10]); ["readAloud", "cancel", "replyClear"].forEach((k, i) => put(t, k, x[3 + i])); ["allergie", "traitement", "groupe"].forEach((k, i) => put(t, k, x[7 + i])); put(t, "parle", x[11]);
  put(u, "hi", e.p[0]); put(u, "hiE", e.p[0]); [["pharm", 0], ["doctor", 52], ["hosp", 1]].forEach(([k, i]) => e.w[i] && put(u, k, up1(e.w[i].replace(ART[c] || "\n", ""))));
  D.TX[c] = t; UX[c] = u; D.WAY[c] = e.v.map((v, i) => v || Dico.en && Dico.en.v[i] || ""); D.LOST[c] = [e.l, "", [7, 52, 1, 0, 16, 3, 6, 15, 20].map((i) => e.w[i] || Dico.en.w[i])];
};
["en", ...Object.keys(AMU.dico)].forEach((c) => AMU.dico[c] && !Dico[c] && AMU.takeDire(c, AMU.dico[c]));
/* langue complète (interface et questionnaire médical) ou langue ajoutée (phrases et menus) */
const full = (l) => D.LANGS.includes(l), known = (l) => l in D.ALL, nameOf = (l) => known(l) ? [].concat(D.ALL[l])[0] : (LG.packs()[l] || {}).name || l, draft = (l) => Array.isArray(D.ALL[l]);
const has = (l) => !!Dico[l] && (!full(l) || !!D.Q[l]);
/* rend une promesse ; sans réseau ni copie, l'app reste en anglais au lieu de se bloquer */
const need = (...ls) => Promise.all(ls.filter((l) => l && known(l) && !has(l)).flatMap((l) => [full(l) && AMU.load("js/lang/" + l + ".js"), AMU.load("js/mots/" + l + ".js")]));

/* ---------- petits outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* un mot plus long que sa tuile rétrécit au lieu d'être coupé en deux */
const lw = (t, n) => { const m = Math.max(...String(t).split(/[\s/·\u00ad-]+/).map((w) => [...w.replace(/\p{M}/gu, "")].length * (/[԰-֏]/.test(w) ? 1.45 : /[Ⴀ-ჿ]/.test(w) ? 1.12 : /[Ѐ-ӿ]/.test(w) ? 1.2 : 1))); return m > n ? ` style="--k:${Math.max(.8, n / m).toFixed(2)}"` : ""; };
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* rapproche les mots sans tenir compte des accents ni des signes, dans toutes les écritures */
const norm = (v) => String(v ?? "").toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\u00ad/g, "").replace(/[’'`´·.,;:!?¿¡()\-_/]/g, " ").replace(/\s+/g, " ").trim();
const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${AMU.icons[n] || ""}</svg>`;
/* date locale (jamais UTC : après minuit, le jour doit déjà avoir changé) */
const ymd = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hm = (d = new Date()) => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");

/* ---------- stockage ---------- */
const S = {
  raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { return S.put(k, JSON.stringify(v)); },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  keys() { const o = []; try { for (let i = 0; i < localStorage.length; i++) o.push(localStorage.key(i)); } catch (e) {} return o.filter((k) => /^(mt-|medical-traveler|k2-)/.test(k)); }
};

/* photos : IndexedDB « mt-photos », comme sur le site */
const Photos = {
  db: null,
  open() {
    return Photos.db || (Photos.db = new Promise((ok, no) => {
      const q = indexedDB.open("mt-photos", 1);
      q.onupgradeneeded = () => { try { q.result.createObjectStore("p"); } catch (e) {} };
      /* iPhone : après un long passage en arrière-plan la base peut se fermer toute seule ; on la rouvre à la demande suivante */
      q.onsuccess = () => { const d = q.result; d.onclose = () => { Photos.db = null; }; ok(d); }; q.onerror = () => { Photos.db = null; no(q.error); };
    }));
  },
  /* l'iPhone coupe parfois la base quand l'app est restée en arrière-plan : on la rouvre une fois. Mémoire pleine : « abort », sans « error » */
  async run(mode, fn, again = true) {
    try {
      const db = await Photos.open();
      return await new Promise((ok, no) => { const t = db.transaction("p", mode), r = fn(t.objectStore("p")); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); });
    } catch (e) { Photos.db = null; if (!again) throw e; return Photos.run(mode, fn, false); }
  },
  brut: (id) => Photos.run("readonly", (s) => s.get(id)),
  /* une photo d'un dossier fermé avec un code est chiffrée : elle ne se lit que si le dossier est ouvert */
  get: async (id) => Coffre.lire(id, await Photos.brut(id)),
  put: (id, b) => Photos.run("readwrite", (s) => s.put(b, id)),
  del: (id) => Photos.run("readwrite", (s) => s.delete(id)),
  async all() { const k = await Photos.run("readonly", (s) => s.getAllKeys()), o = {}; for (const id of k || []) o[id] = await Photos.brut(id); return o; },
  clear: () => Photos.run("readwrite", (s) => s.clear()),
  urls: new Map(),
  async url(id) { if (Photos.urls.has(id)) return Photos.urls.get(id); const b = await Photos.get(id).catch(() => null); if (!b) return ""; const u = URL.createObjectURL(b); Photos.urls.set(id, u); return u; }
};
const blobToData = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(""); r.readAsDataURL(b); });
const readText = (f) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result || "")); r.onerror = () => ok(""); r.readAsText(f); });
function shrink(file, max = 1280, type = "image/jpeg", q = .78) {
  return new Promise((ok, no) => {
    const i = new Image(), u = URL.createObjectURL(file);
    i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob((b) => b ? ok(b) : no(), type, q); };
    i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u;
  });
}
/* position GPS inscrite dans une photo JPEG */
async function exifGps(file) {
  try {
    const v = new DataView(await file.slice(0, 524288).arrayBuffer()); if (v.getUint16(0) !== 0xFFD8) return null;
    let o = 2, t = -1;
    while (o < v.byteLength - 4) { if (v.getUint16(o) === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) { t = o + 10; break; } o += 2 + v.getUint16(o + 2); }
    if (t < 0) return null;
    const le = v.getUint16(t) === 0x4949, g16 = (p) => v.getUint16(p, le), g32 = (p) => v.getUint32(p, le), rat = (p) => g32(p + 4) ? g32(p) / g32(p + 4) : 0;
    const i0 = t + g32(t + 4); let g = -1;
    for (let i = 0; i < g16(i0); i++) { const e = i0 + 2 + i * 12; if (g16(e) === 0x8825) g = t + g32(e + 8); }
    if (g < 0) return null;
    let la = null, lo = null, lr = "N", or = "E";
    for (let i = 0; i < g16(g); i++) {
      const e = g + 2 + i * 12, tag = g16(e), p = t + g32(e + 8), dms = () => rat(p) + rat(p + 8) / 60 + rat(p + 16) / 3600;
      if (tag === 1) lr = String.fromCharCode(v.getUint8(e + 8)); if (tag === 2) la = dms(); if (tag === 3) or = String.fromCharCode(v.getUint8(e + 8)); if (tag === 4) lo = dms();
    }
    if (la == null || lo == null || isNaN(la) || isNaN(lo) || (!la && !lo)) return null;
    return { lat: (lr === "S" ? -la : la).toFixed(6), lon: (or === "W" ? -lo : lo).toFixed(6) };
  } catch (e) { return null; }
}

/* ---------- langues ---------- */
const LANGS = D.LANGS, RTL = ["ar", "ur", "fa", "ps"];
const LOCALE = { it: "it-IT", ro: "ro-RO", uk: "uk-UA", pl: "pl-PL", nl: "nl-NL", hi: "hi-IN", bn: "bn-BD", vi: "vi-VN", ko: "ko-KR", id: "id-ID", el: "el-GR", sq: "sq-AL", hr: "hr-HR", ka: "ka-GE", hy: "hy-AM", ku: "ku-TR", ps: "ps-AF", ta: "ta-LK", ne: "ne-NP", pa: "pa-IN", hu: "hu-HU", cs: "cs-CZ", bg: "bg-BG", sk: "sk-SK", sv: "sv-SE", da: "da-DK", az: "az-AZ", mn: "mn-MN", fil: "fil-PH", mg: "mg-MG", ht: "ht-HT", fr: "fr-FR", en: "en-GB", es: "es-ES", ar: "ar", ur: "ur-PK", fa: "fa-IR", zh: "zh-CN", tr: "tr-TR", sw: "sw-KE", pt: "pt-BR", de: "de-DE", ja: "ja-JP", am: "am-ET", ru: "ru-RU" };
/* code international d'une langue : les lecteurs d'écran et les traducteurs le comprennent */
const TAGS = { "x-shi-tfng": "shi-Tfng", "x-shi-latn": "shi-Latn", "x-hau": "ha", "x-ful": "ff", "x-wol": "wo", "x-bam": "bm", "x-lin": "ln", "x-som": "so", "x-tir": "ti", "x-yor": "yo", "x-orm": "om", "gcf-mq": "gcf" }, tagOf = (c) => TAGS[c] || (c.startsWith("x-") ? "" : c);
/* la langue des nombres et des heures : celle du téléphone la plus proche */
const locOf = (l) => LOCALE[l] || (D.LG_BUILT[l] ? LOCALE[D.LG_BUILT[l].base] : TAGS[l] || l) || "en-GB";
const dirOf = (l) => RTL.includes(l) ? "rtl" : "ltr";
let LANG = AMU.deb; /* choisie par start.js : celle du lien, celle choisie à la main, sinon celle du téléphone */
const LANG_CHOSEN = AMU.saved;

/* « Ma langue » : langues d'Afrique fournies, langues créées, corrections de textes */
const LG = {
  stored: () => S.get("k2-lg-packs", {}),
  packs() {
    const st = LG.stored(), o = { ...st };
    for (const [c, b] of Object.entries(D.LG_BUILT)) o[c] = { map: {}, ...(st[c] || {}), name: b.name, base: b.base, dir: b.dir, kb: b.kb === "am" ? D.KB.am : b.kb, perso: true, builtin: true };
    return o;
  },
  active() { const c = AMU.visit || !LANG_CHOSEN && !S.raw("k2-lg-on") ? AMU.own : S.get("k2-lg-on", null); return c && LG.packs()[c] ? c : null; },
  code: () => LG.active() || LANG,
  /* la langue dans laquelle je parle : la mienne si l'app connaît ses phrases, sinon celle de l'interface */
  mine: () => { const a = LG.active(); return a && known(a) ? a : LANG; },
  name: () => { const a = LG.active(); return a ? LG.packs()[a].name : D.LANG_NAMES[LANG]; },
  dir: () => { const a = LG.active(), p = a && LG.packs()[a]; return (p && p.dir) || dirOf(LANG); },
  cache: null,
  load() { const a = LG.active(); LG.cache = { map: (LG.stored()[LG.code()] || {}).map || {}, built: a ? D.LG_BUILT[a] : null, edit: LG.cache ? LG.cache.edit : false, rev: new Map() }; }
};
LG.load();
/* la langue annoncée aux lecteurs d'écran : la mienne quand presque toute l'interface y est traduite, sinon celle de repli */
const PRESQUE = "ht it ro uk pl nl hi bn vi ko id el sq hr ka hy ku ta ne pa hu cs bg sk sv da az mn fil".split(" ");
const pageLang = () => { const a = LG.active(); return a && PRESQUE.includes(a) ? tagOf(a) : LANG; };
/* les textes d'origine portent des émojis : l'app dessine ses propres icônes */
const clean = (s) => String(s ?? "").replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, (m) => /[©®™]/.test(m) ? m : "").replace(/^[^\p{L}\p{N}{«“"„¿¡(（「『《【]+/u, "").replace(/[\s—–▸▾▲💚🎮\u{1F5FA}\uFE0F→]+$/u, "").trim();
/* en français, pas de ligne qui commence par « ? » ou « : » */
const nb = (s, l = LANG) => l === "fr" ? String(s).replace(/ (?=[:;?!»])/g, "\u00a0").replace(/« /g, "«\u00a0") : s;
function tr(base, shown) {
  const c = clean(base), m = LG.cache.map; let v = m[c] ?? m[String(base).trim()];
  v = nb(v !== undefined ? clean(v) : clean(shown ?? base));
  if (LG.cache.edit) LG.cache.rev.set(v, c);
  return v;
}
const T = (k, n) => { const b = (D.TX[LANG] || {})[k] ?? D.TX.en[k] ?? k, p = LG.cache.built; return tr(b, p && p.t && p.t[k]).replace("{n}", n ?? ""); };
const U = (k, n) => { const b = LG.cache.built, x = (UX[LANG] || UX.en)[k] ?? UX.en[k] ?? k; return tr(x, b && (k === "tagline" ? b.t && b.t.tagline : b.u && b.u[k])).replace("{n}", n ?? ""); };
const N = (i) => { const b = LG.cache.built; return tr((D.NAMES[LANG] || D.NAMES.en)[i], b && b.n && b.n[i]); };
/* un texte dans la langue de l'autre personne */
const Tl = (k, l) => nb(clean((D.TX[l] || D.TX.en)[k] ?? D.TX.en[k]), l), Ul = (k, l) => nb((UX[l] || UX.en)[k] ?? UX.en[k], l);
const O = (i) => { const b = LG.cache.built; return tr((D.OT[LANG] || D.OT.en)[i], b && b.o && b.o[i]); };
/* questionnaire médical : questions et réponses dans n'importe laquelle des 14 langues complètes */
const Q = (k, l = LANG) => (D.Q[l] || {})[k] || D.Q.en[k] || k;
/* en français, le mot de la liste reste la clé ; js/lang/fr.js peut en donner une version plus simple à lire (« En casque » : « Tout autour de la tête ») */
const optT = (o, l = LANG) => { const i = D.OPT_FR.indexOf(D.OPT_VAR[o] || o); if (l === "fr") return i < 0 || !OX.fr || OX.fr[i] === D.OPT_FR[i] ? o : OX.fr[i]; return i < 0 ? o : (OX[l] || OX.en)[i]; };
const needsDetail = (o) => /préciser|semaines\)/.test(o);
const typeName = (t) => { const x = D.TYPES[LANG] || D.TYPES.en; return tr(x[t] || x.other); };
const numLabel = (n) => n.label === "other" && n.label2 ? n.label2 : n.label === "guide" || n.label === "family" ? tr((D.NUMS[LANG] || D.NUMS.en)[n.label]) : n.label === "hotel" ? typeName("hotel").split(/\s*[/／]\s*/)[0] : typeName("other");
const countryName = (c) => { if (c === "INT") return tr(D.INT[LANG] || D.INT.en); try { return new Intl.DisplayNames([LOCALE[LANG]], { type: "region" }).of(c); } catch (e) { return c; } };
/* toujours le calendrier et les chiffres que l'autre personne lit aussi : en persan, le téléphone écrirait sinon « 12 dey » pour le 2 janvier */
const GREG = (t) => t + "-u-ca-gregory-nu-latn";
const fmtD = (d, o) => { try { return new Intl.DateTimeFormat(GREG(LOCALE[LANG]), o).format(d); } catch (e) { return d.toLocaleDateString(); } };
const fmtN = (n, k = 1) => { try { return new Intl.NumberFormat(LOCALE[LANG], { maximumFractionDigits: k }).format(n); } catch (e) { return String(n); } };
/* « 1 jour », « 5 jours » : la bonne forme dans chaque langue */
const fmtDays = (n) => { if (!LG.active()) try { return new Intl.NumberFormat(LOCALE[LANG], { style: "unit", unit: "day", unitDisplay: "long" }).format(n); } catch (e) {} return n + " " + O(80); };
const cap = (s) => s && !GEO.test(s) ? s.charAt(0).toLocaleUpperCase(LOCALE[LANG]) + s.slice(1) : s;

/* ---------- téléphone ---------- */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const appH = () => { const a = document.getElementById("app"); return (a && a.offsetHeight) || innerHeight; };
const ANDROID = /Android/i.test(navigator.userAgent);
/* lien ouvert dans Instagram, TikTok, Facebook… : cette fenêtre ne sait ni installer l'app ni garder les données */
const INAPP = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|\bLine\/|MicroMessenger|LinkedInApp|Pinterest|Twitter/i.test(navigator.userAgent);
const STANDALONE = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const FRAMED = (() => { try { return self !== top; } catch (e) { return true; } })();
const REDUCED = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* retour haptique : vibration, sinon l'interrupteur natif d'iOS qui « clique » sous le doigt */
let hapEl = null;
function haptic(ms = 8) {
  try {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (navigator.vibrate) return navigator.vibrate(ms);
    if (!IOS) return;
    if (!hapEl) { hapEl = document.createElement("label"); hapEl.setAttribute("aria-hidden", "true"); hapEl.style.cssText = "position:fixed;left:-99px;opacity:0;pointer-events:none"; hapEl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(hapEl); }
    hapEl.click();
  } catch (e) {}
}

/* position GPS : la puce du téléphone marche sans réseau */
/* sur l'iPhone l'app de cartes s'appelle Plans, ailleurs Maps */
const cartes = (t) => IOS ? t : t.replace(/Plans/, "Maps");
const Geo = {
  last: null, watch: null, subs: new Set(),
  ok: () => "geolocation" in navigator,
  now(fresh = 120000) {
    if (Geo.last && Date.now() - Geo.last.ts < fresh) return Promise.resolve(Geo.last);
    return new Promise((ok, no) => {
      if (!Geo.ok()) return no();
      navigator.geolocation.getCurrentPosition((p) => ok(Geo.take(p)), no, { enableHighAccuracy: true, timeout: 20000, maximumAge: fresh });
    });
  },
  take(p) { Geo.last = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, ts: Date.now() }; Geo.subs.forEach((f) => f(Geo.last)); return Geo.last; },
  on(f, err) { Geo.subs.add(f); if (Geo.last) f(Geo.last); if (Geo.watch == null && Geo.ok()) Geo.watch = navigator.geolocation.watchPosition(Geo.take, err || (() => {}), { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 }); return () => { Geo.subs.delete(f); if (!Geo.subs.size && Geo.watch != null) { navigator.geolocation.clearWatch(Geo.watch); Geo.watch = null; } }; },
  dist(a, b) { const R = 6371000, r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); },
  bearing(a, b) { const r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r); return (Math.atan2(y, x) / r + 360) % 360; },
  fmt: (m) => m < 1000 ? fmtN(Math.round(m / 10) * 10, 0) + " m" : fmtN(m / 1000, m < 10000 ? 1 : 0) + " km",
  /* ce qui part vers un service de carte : arrondi à une centaine de mètres */
  round: (p) => ({ lat: +(+p.lat).toFixed(3), lon: +(+p.lon).toFixed(3) }),
  link: (la, lo) => `https://maps.google.com/?q=${la},${lo}`,
  go: (a, o, la = encodeURIComponent(a), lo = encodeURIComponent(o)) => IOS ? `https://maps.apple.com/?daddr=${la},${lo}` : ANDROID ? `geo:${la},${lo}?q=${la},${lo}` : `https://www.openstreetmap.org/directions?to=${la},${lo}`,
  /* montrer un lieu : dans l'app de cartes du téléphone, sinon sur OpenStreetMap */
  view: (a, o, la = encodeURIComponent(a), lo = encodeURIComponent(o)) => IOS ? `https://maps.apple.com/?ll=${la},${lo}&q=${la},${lo}` : ANDROID ? `geo:${la},${lo}?q=${la},${lo}` : `https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=17/${la}/${lo}`,
  /* « autour de moi » dans l'app de cartes du téléphone : c'est elle qui cherche, sans limite d'utilisateurs */
  near: (q, p) => { q = encodeURIComponent(q); return ANDROID ? `geo:${p ? p.lat + "," + p.lon : "0,0"}?q=${q}` : IOS || /Mac/.test(navigator.platform) ? `https://maps.apple.com/?q=${q}${p ? `&sll=${p.lat},${p.lon}` : ""}` : `https://www.openstreetmap.org/search?query=${q}`; }
};

/* chiffres arabes, persans, hindis, bengalis, pendjabis, tamouls et pleine chasse → 0-9 */
const west = (s) => String(s ?? "").replace(/[٠-٩۰-۹०-९০-৯੦-੯௦-௯０-９]/g, (c) => { const n = c.charCodeAt(0); return n - [0xFF10, 0xBE6, 0xA66, 0x9E6, 0x966, 0x6F0, 0x660].find((z) => n >= z); });
/* « +33 (0)6 12… » : le zéro entre parenthèses ne se compose pas */
const digits = (n) => west(n).replace(/^(\s*(?:\+|00)[\d\s.-]*)\(0\)/, "$1").replace(/[^+0-9]/g, "");
/* un SMS en lettres simples tient dans deux fois moins de messages : moins cher, et il passe mieux sur un réseau faible */
const plain = (s) => String(s).replace(/[\u00a0\u202f\u2066-\u2069]/g, (c) => c < "\u2050" ? " " : "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, "...").replace(/[–—]/g, "-").replace(/\s?»/g, '"').replace(/«\s?/g, '"');
/* un seul message pour tous les contacts : iPhone accepte une liste d'adresses */
function smsUrl(nums, body) {
  nums = [].concat(nums).map(digits).filter(Boolean); const b = encodeURIComponent(plain(body));
  if (IOS) return nums.length > 1 ? `sms:/open?addresses=${nums.join(",")}&body=${b}` : `sms:${nums[0]}&body=${b}`;
  return `sms:${nums.join(",")}?body=${b}`;
}
/* WhatsApp n'ouvre une discussion que sur un numéro international ; avec un numéro du pays, il laisse choisir le contact */
const waUrl = (num, body) => { const d = digits(num).replace(/^00/, "+"); return `https://wa.me/${d[0] === "+" ? d.slice(1) : ""}?text=${encodeURIComponent(body)}`; };
function openUrl(u) { if (/^(sms|tel):/.test(u)) { location.href = u; return; } const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); }

/* partager ou enregistrer un fichier avec la feuille de partage de l'iPhone */
async function giveFile(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (FRAMED) {
    const d = window.claude && window.claude.use ? await window.claude.use("downloads").catch(() => null) : null;
    if (d) { try { await d.save({ filename: name, data: blob }); } catch (e) {} } else UI.toast(U("preview"), "info");
    return;
  }
  if (navigator.canShare && navigator.canShare({ files: [file] }) && (IOS || matchMedia("(pointer:coarse)").matches)) {
    try { await navigator.share({ files: [file] }); return true; }
    catch (e) {
      if (e && e.name === "AbortError") return false;
      /* le geste a expiré pendant la fabrication du fichier : un bouton le relance */
      return new Promise((ok) => { let p = false; UI.sheet({ title: name, body: `<button class="btn" data-go>${icon("export")}<span>${esc(O(29))}</span></button>`, ready: (el, close) => { $("[data-go]", el).onclick = () => { p = navigator.share({ files: [file] }).then(() => true, () => false); close(); }; }, onClose: () => ok(p) }); });
    }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true;
}
async function shareText(title, text, files = []) {
  if (navigator.share && !FRAMED) {
    try { const d = { title, text }; if (files.length && navigator.canShare && navigator.canShare({ files })) d.files = files; await navigator.share(d); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(text); UI.toast(O(84), "check"); } catch (e) { UI.sheet({ title, body: `<p class="lead" dir="auto" style="-webkit-user-select:text;user-select:text">${esc(text).replace(/\n/g, "<br>")}</p>` }); }
}

/* ---------- données de l'app ---------- */
/* ce qui vient d'un fichier reçu, ou d'une autre page du même site : les textes ne bougent pas, mais les champs techniques (numéro interne, couleur, position, heure, mesure)
   ne gardent que ce qu'ils doivent contenir. Appliqué à la restauration, et encore à chaque ouverture */
const SIGNES = { id: /[^\w.:-]/g, color: /[^#\w(),.% -]/g, lat: /[^\d.,+-]/g, lon: /[^\d.,+-]/g, time: /[^\d:]/g, date: /[^\d-]/g, type: /[^\w-]/g }, MESURES = ["v", "kg"], SUIVIS = ["meds", "rdvs", "gly", "pds", "hab"];
const propre = (v, k) => { if (v && typeof v === "object") { for (const c of Object.keys(v)) v[c] = propre(v[c], Array.isArray(v) ? k : c); return v; } return typeof v !== "string" ? v : MESURES.includes(k) ? Number(v) || 0 : SIGNES[k] instanceof RegExp ? v.replace(SIGNES[k], "") : v; };
/* une liste reste une liste : un rangement abîmé ne doit pas empêcher l'app de s'ouvrir */
const fiches = (x) => (Array.isArray(x) ? x : []).filter((y) => y && typeof y === "object"), suivi = (h) => { h = propre(h && typeof h === "object" ? h : {}); SUIVIS.forEach((k) => { h[k] = fiches(h[k]); }); return h; };
const COL = { green: "#1f6545", ochre: "#a8571a", plum: "#7a3d6c", red: "#b3261e", blue: "#2a4f7a" };
const FCOL = ["", "#e5484d", "#e08700", "#2e7d32", "#1976d2", "#8e24aa", "#00838f"];
const Store = {
  card: (() => { const c = propre(S.get("mt-card-v2", null)) || { folders: [] }; c.folders = fiches(c.folders); c.folders.forEach((f) => { f.numbers = Array.isArray(f.numbers) ? f.numbers : []; f.photos = Array.isArray(f.photos) ? f.photos : []; f.pin = !!f.pin; f.locked = !!f.locked; }); return c; })(),
  /* un dossier ouvert avec son code s'écrit toujours fermé ; ce qui a changé dedans est rechiffré juste après */
  saveCard: () => { const ok = S.set("mt-card-v2", Store.card); if (Coffre.ouverts.size) Coffre.maj(); return ok; },
  health: { taille: "", ...suivi(S.get("mt-sante-v1", {})) },
  saveHealth: () => S.set("mt-sante-v1", Store.health),
  me: Object.assign({ prenom: "", allergie: "", traitement: "", groupe: "" }, S.get("k2-moi", {})),
  saveMe: () => S.set("k2-moi", Store.me),
  sos: () => S.get("mt-sos-nums", []), sosNames: () => S.get("k2-sos-names", {}),
  folder: (id) => Store.card.folders.find((f) => f.id === id),
  fname: (f) => f.name || (f.type === "other" && f.custom) || typeName(f.type)
};
/* pays : celui choisi à la main, sinon celui de l'horloge du téléphone. Aucune position GPS n'est lue pour ça */
const zoneCountry = () => { try { return D.TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || null; } catch (e) { return null; } };
const country = () => S.get("k2-country", null) || zoneCountry() || "INT";
/* la langue d'en face : celle choisie, sinon la première langue du pays qui n'est pas la mienne */
const other = () => { const me = LG.mine(), o = S.get("k2-other-lang", null) || S.get("k2-lost-lang", null); if (o && known(o) && o !== me) return o; return words(D.COUNTRY_LANG[country()] || "").concat("en", "fr").find((l) => l && l !== me); };
/* pour le questionnaire médical, qui n'existe que dans les langues complètes */
const otherQ = () => { const o = other(); return full(o) ? o : (D.LG_BUILT[o] || {}).base || "en"; };
const emNums = () => D.EMERGENCY[country()] || D.EMERGENCY.INT;
const EMI = { ambulance: "ambulance", police: "shield-star", fire: "fire-truck", allServ: "siren" };

/* une adresse qui ne répond pas ne bloque pas l’écran : on abandonne au bout de ms */
const net = (u, o = {}, ms = 30000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, { ...o, signal: c.signal }).finally(() => clearTimeout(t)); };
/* services de carte : la liste est dans services.json, pour pouvoir en changer sans toucher à l'app */
const Services = {
  v: null,
  async get() {
    if (Services.v) return Services.v;
    const d = { chercher: "https://nominatim.openstreetmap.org/search", soins: ["https://ovp.dresel.systems/{zone}/interpreter", "https://overpass.private.coffee/api/interpreter"], actif: true };
    try { const r = await net("services.json", { cache: "no-store" }, 5000); if (r.ok) Object.assign(d, await r.json()); } catch (e) {}
    return Services.v = d;
  },
  /* un serveur « {zone} » a une base par partie du monde : la plus probable d'abord, puis ses voisines (hors de sa zone, il répond une liste vide) */
  zones({ lat, lon }) {
    const z = [["api", 34, 82, -32, 66], ["api-af", -36, 38, -26, 64], ["api-as", -11, 82, 25, 180], ["api-ca", 7, 28, -93, -59], ["api-sa", -57, 14, -93, -32], ["api-na", 14, 84, -180, -50], ["api-oc", -50, 21, 110, 180]].filter(([, a, b, c, d]) => lat >= a && lat <= b && lon >= c && lon <= d).map((x) => x[0]);
    const un = lat < 34 && lon > -26 ? (lon < (lat > 12.5 ? 34.9 + (29.5 - lat) / 2 : 52) ? "api-af" : "api-as") : lon > -26 && lon < 11.6 && lat < (lon < -1 ? 35.95 : 37.4) ? "api-af" : (lon > 35.6 && lat < 37.2) || lon > 45 ? "api-as" : lon < -26 ? (lat > 28 || (lat > 14 && lon < -86) ? "api-na" : lat > 7 && lon < -59 ? "api-ca" : "api-sa") : "api";
    return z.sort((a, b) => (b === un) - (a === un));
  },
  soins: (s, p) => s.soins.flatMap((u) => u.includes("{zone}") ? Services.zones(p).map((z) => u.replace("{zone}", z)) : [u])
};

/* ---------- sauvegarde : même format que le site, photos en plus ---------- */
const Backup = {
  line: () => { const d = S.get("k2-last-backup", null); return d ? T("last") + " " + d : T("lastNo"); },
  /* le nom range les fichiers tout seul : l'app, le jour, l'heure */
  nom: (code) => { const d = new Date(), z = (x) => String(x).padStart(2, "0"); return `AMUDDU ${ymd()} ${z(d.getHours())}h${z(d.getMinutes())}${code ? " - " + U("bkY") : ""}.json`; },
  /* le fichier entier ; avec un code, il est illisible sans lui, même les noms des dossiers */
  async fichier(code) {
    await Coffre.maj(); const data = {}; S.keys().filter((k) => !/^k2-last-(backup|photos)$/.test(k)).forEach((k) => { data[k] = S.raw(k); });
    const photos = {}; try { const a = await Photos.all(); for (const id in a) { const d = a[id] && await blobToData(a[id]); if (d) photos[id] = d; } } catch (e) {}
    /* une photo manque : on le dit */
    const ph = Store.card.folders.flatMap((f) => f.photos), ok = ph.filter((p) => photos[p.id]).length; if (ok < ph.length) UI.toast(`${ok}/${ph.length} · ${U("photos")}`, "warning", 6000);
    const b = new Blob([JSON.stringify({ kairos_sauvegarde: 1, date: ymd(), data, photos })], { type: "application/json" }); return code ? Coffre.proteger(b, code) : b;
  },
  /* la date n'est écrite que si le fichier est vraiment parti */
  async donner(b, code) { if (await giveFile(b, Backup.nom(code))) S.set("k2-last-backup", ymd()); const l = Nav.top(); if (l) UI.draw(l, true); },
  /* ce qui appartient au téléphone et ne vient jamais d'un fichier : la date de la dernière sauvegarde, et les clés à qui l'on fait confiance (cartes des partenaires) */
  tel: /^k2-(last-(backup|photos)|racines|retraits|susp|susp-du|levees)$/, mien: /^(mt-|medical-traveler|k2-)/,
  /* un fichier peut venir de quelqu'un d'autre : champs techniques nettoyés, listes vérifiées, et codes de langue réduits à des lettres et des chiffres */
  net(d) {
    const lu = (k) => JSON.parse(d[k]), mets = (k, v) => { d[k] = JSON.stringify(v); };
    ["mt-card-v2", "mt-encart-v1", "k2-evts", "k2-app-care"].forEach((k) => { if (d[k]) mets(k, propre(lu(k))); }); if (d["mt-sante-v1"]) mets("mt-sante-v1", suivi(lu("mt-sante-v1"))); if (d["k2-app-care"] && !Array.isArray((lu("k2-app-care") || {}).items)) delete d["k2-app-care"];
    ["mt-encart-v1", "mt-books-user", "mt-books-lib", "k2-evts", "k2-cartes"].forEach((k) => { if (d[k]) mets(k, fiches(lu(k)).filter((x) => k !== "mt-books-user" || Array.isArray(x.pages))); }); if (d["mt-sos-nums"]) mets("mt-sos-nums", [].concat(lu("mt-sos-nums")).filter((x) => typeof x === "string"));
    if (d["k2-lg-packs"]) mets("k2-lg-packs", Object.fromEntries(Object.entries(lu("k2-lg-packs") || {}).filter(([c, p]) => /^[\p{L}\p{M}\p{N}_-]{1,62}$/u.test(c) && p && typeof p === "object").map(([c, p]) => [c, { ...p, name: String(p.name || c).slice(0, 60), dir: p.dir === "rtl" || p.dir === "ltr" ? p.dir : "", kb: [].concat(p.kb || []).map(String).slice(0, 8), map: p.map && typeof p.map === "object" ? p.map : {} }])));
  },
  dossiers: (j) => JSON.parse(j.data["mt-card-v2"] || '{"folders":[]}').folders,
  /* rien : la personne a renoncé à taper le code ; null : ce n'est pas une sauvegarde */
  async read(file) {
    try {
      let j = JSON.parse(await readText(file)); if (j && j.eja_protege === 1 && !(j = await Coffre.lireFichier(j))) return undefined; const d = j && j.data; if (!j || j.kairos_sauvegarde !== 1 || !d || typeof d !== "object" || !Object.keys(d).some((k) => Backup.mien.test(k))) return null;
      Backup.net(d);
      /* une carte de partenaire est revérifiée ici : son « vérifiée » ne se copie pas d'un fichier */
      if (d["k2-cartes"]) d["k2-cartes"] = JSON.stringify(JSON.parse(d["k2-cartes"]).map((c) => ({ ...c, statut: "non_verifiee", via: null })));
      if (d["mt-pdf-logo"] && !/^data:image\/[\w.+-]+;base64,[\w+/=]+$/.test(d["mt-pdf-logo"])) delete d["mt-pdf-logo"];
      return Array.isArray(Backup.dossiers(j)) ? j : null;
    } catch (e) { return null; }
  },
  /* les photos d'abord ; puis tout le reste d'un coup, juste avant de relancer : l'app encore ouverte n'a pas le temps de réécrire ses anciennes données par-dessus */
  async restore(j) {
    const veut = Backup.dossiers(j).flatMap((f) => (f && Array.isArray(f.photos) ? f.photos : []).map((p) => p && p.id)), ph = Object.entries(j.photos && typeof j.photos === "object" ? j.photos : {}).filter(([id]) => veut.includes(id)); let rate = 0;
    for (const [id, d] of ph) { try { const [h, b] = String(d).split(","), s = atob(b); await Photos.put(id, new Blob([Uint8Array.from(s, (c) => c.charCodeAt(0))], { type: (/^data:(image\/(?:jpeg|png|webp|gif|avif|hei[cf]|bmp));/.exec(h) || [])[1] || "image/jpeg" })); } catch (e) { rate++; } }
    /* mémoire pleine : on le dit, et on peut encore renoncer avant que rien ne soit remplacé */
    if (rate && !(await UI.ask({ title: `${ph.length - rate}/${ph.length} · ${U("photos")}`, text: T("restoreTxt"), ok: T("restoreOk"), danger: true }))) return;
    /* un dossier encore ouvert ne doit plus rien écrire par-dessus */
    await Coffre.maj(); Coffre.fini = true;
    /* si l'écriture échoue, tout redevient comme avant */
    const avant = {}; S.keys().forEach((k) => { avant[k] = S.raw(k); });
    const ecrire = (o) => { S.keys().filter((k) => !Backup.tel.test(k)).forEach(S.del); return Object.entries(o).filter(([k]) => Backup.mien.test(k) && !Backup.tel.test(k)).map(([k, v]) => S.put(k, String(v))).every(Boolean); };
    if (!ecrire(j.data)) { ecrire(avant); Coffre.fini = false; UI.ask({ title: T("restore"), text: T("restoreBad") }); return; }
    /* les photos que cette sauvegarde ne connaît pas s'en vont : sinon elles repartiraient, invisibles, dans la suivante */
    await Promise.race([(async () => { for (const id of await Photos.run("readonly", (s) => s.getAllKeys())) if (!veut.includes(id)) await Photos.del(id); })().catch(() => {}), wait(4000)]);
    ecrire(j.data); location.reload();
  },
  /* les voix et les traductions gardées montrent quelles langues on parle : elles partent aussi */
  async erase() { Coffre.fini = true; await Promise.race([Photos.clear().catch(() => {}), wait(4000)]); try { for (const k of ["app-amuddu-voix", "app-amuddu-trad"]) await caches.delete(k); } catch (e) {} S.keys().forEach(S.del); location.reload(); }
};

/* ---------- rappels dans le Calendrier de l'iPhone ---------- */
function ics(events) {
  const pad = (d) => ymd(d).replace(/-/g, "") + "T" + hm(d).replace(":", "") + "00", t = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EJA//AMUDDU//FR", ...events.flatMap((e) => ["BEGIN:VEVENT", "UID:" + uid() + "@amuddu", "DTSTAMP:" + pad(new Date()), ...(e.day ? ["DTSTART;VALUE=DATE:" + pad(e.at).slice(0, 8)] : ["DTSTART:" + pad(e.at), "DURATION:PT" + (e.min || 10) + "M"]), "SUMMARY:" + t(e.title), ...(e.place ? ["LOCATION:" + t(e.place)] : []), ...(e.daily ? ["RRULE:FREQ=DAILY"] : []), ...(e.alarms || [0]).flatMap((m) => ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + t(e.title), "TRIGGER:-PT" + m + "M", "END:VALARM"]), "END:VEVENT"]), "END:VCALENDAR"].join("\r\n")], { type: "text/calendar" });
}
