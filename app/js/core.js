/* AMUDDU iPhone : socle. Stockage, langues, téléphone, fichiers.
   Les clés de stockage sont celles du site d'origine : les données et les sauvegardes sont compatibles. */
"use strict";
const D = AMU.base, VERSION = "2.2";

/* ---------- textes : un fichier par langue dans js/lang/. L'app ne charge que les langues utiles, puis le reste en silence ---------- */
Object.assign(D, { TX: {}, OT: {}, NAMES: {}, LOST: {}, WAY: {}, DUO: {}, CATS: {}, TYPES: {}, NUMS: {}, INT: {}, Q: {}, BOOKS: {}, NOTICE: {}, SHORT: {} });
const UX = {}, OX = {};
AMU.take = (l, p) => {
  if (l === "afrique") { for (const k in p) Object.assign(D.LG_BUILT[k], p[k]); return; }
  D.TX[l] = p.site; D.OT[l] = p.divers; D.NAMES[l] = p.noms; D.LOST[l] = p.perdu; D.WAY[l] = p.chemin; D.DUO[l] = p.duo; D.CATS[l] = p.cats; D.TYPES[l] = p.types; D.NUMS[l] = p.nums; D.INT[l] = p.autre; D.Q[l] = p.q; D.BOOKS[l] = p.livre;
  if (p.notice) D.NOTICE[l] = p.notice; if (p.court) D.SHORT[l] = p.court; UX[l] = p.ui; OX[l] = p.rep;
};
for (const l in AMU.packs) AMU.take(l, AMU.packs[l]);
const has = (l) => l === "afrique" ? !!AMU.packs.afrique : !!D.TX[l];
/* rend une promesse ; sans réseau ni copie, l'app reste en anglais au lieu de se bloquer */
const need = (...ls) => Promise.all(ls.filter((l) => l && !has(l)).map((l) => AMU.load("js/lang/" + l + ".js")));

/* ---------- petits outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* rapproche les mots sans tenir compte des accents ni des signes, dans toutes les écritures */
const norm = (v) => String(v ?? "").toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[’'`´·.,;:!?¿¡()\-_/]/g, " ").replace(/\s+/g, " ").trim();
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
      q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
    }));
  },
  async run(mode, fn) {
    const db = await Photos.open();
    return new Promise((ok, no) => { const t = db.transaction("p", mode), r = fn(t.objectStore("p")); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); });
  },
  get: (id) => Photos.run("readonly", (s) => s.get(id)),
  put: (id, b) => Photos.run("readwrite", (s) => s.put(b, id)),
  del: (id) => Photos.run("readwrite", (s) => s.delete(id)),
  async all() { const k = await Photos.run("readonly", (s) => s.getAllKeys()), o = {}; for (const id of k || []) o[id] = await Photos.get(id); return o; },
  clear: () => Photos.run("readwrite", (s) => s.clear()),
  urls: new Map(),
  async url(id) { if (Photos.urls.has(id)) return Photos.urls.get(id); const b = await Photos.get(id).catch(() => null); if (!b) return ""; const u = URL.createObjectURL(b); Photos.urls.set(id, u); return u; }
};
const blobToData = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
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
const LANGS = D.LANGS, RTL = ["ar", "ur", "fa"];
const LOCALE = { fr: "fr-FR", en: "en-GB", es: "es-ES", ar: "ar", ur: "ur-PK", fa: "fa-IR", zh: "zh-CN", tr: "tr-TR", sw: "sw-KE", pt: "pt-BR", de: "de-DE", ja: "ja-JP", am: "am-ET", ru: "ru-RU" };
/* code international d'une langue : les lecteurs d'écran et les traducteurs le comprennent */
const TAGS = { "x-shi-tfng": "shi-Tfng", "x-shi-latn": "shi-Latn", "x-hau": "ha", "x-ful": "ff", "x-wol": "wo", "x-bam": "bm", "x-lin": "ln", "x-som": "so", "x-tir": "ti", "x-yor": "yo", "x-orm": "om" }, tagOf = (c) => TAGS[c] || (c.startsWith("x-") ? "" : c);
const dirOf = (l) => RTL.includes(l) ? "rtl" : "ltr";
let LANG = AMU.visit || S.raw("medical-traveler-language"); /* AMU.visit : langue choisie sur la vitrine */
const LANG_CHOSEN = LANGS.includes(LANG);
if (!LANG_CHOSEN) LANG = (navigator.languages || [navigator.language || "en"]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGS.includes(l)) || "en";

/* « Ma langue » : langues d'Afrique fournies, langues créées, corrections de textes */
const LG = {
  stored: () => S.get("k2-lg-packs", {}),
  packs() {
    const st = LG.stored(), o = { ...st };
    for (const [c, b] of Object.entries(D.LG_BUILT)) o[c] = { map: {}, ...(st[c] || {}), name: b.name, base: b.base, dir: b.dir, kb: b.kb === "am" ? D.KB.am : b.kb, perso: true, builtin: true };
    return o;
  },
  active() { const c = AMU.visit ? null : S.get("k2-lg-on", null); return c && LG.packs()[c] ? c : null; },
  code: () => LG.active() || LANG,
  name: () => { const a = LG.active(); return a ? LG.packs()[a].name : D.LANG_NAMES[LANG]; },
  dir: () => { const a = LG.active(), p = a && LG.packs()[a]; return (p && p.dir) || dirOf(LANG); },
  cache: null,
  load() { const a = LG.active(); LG.cache = { map: (LG.stored()[LG.code()] || {}).map || {}, built: a ? D.LG_BUILT[a] : null, edit: LG.cache ? LG.cache.edit : false, rev: new Map() }; }
};
LG.load();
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
const U = (k, n) => { const b = LG.cache.built, x = (UX[LANG] || UX.en)[k] ?? UX.en[k] ?? k; return tr(x, k === "tagline" && b && b.t ? b.t.tagline : undefined).replace("{n}", n ?? ""); };
const N = (i) => { const b = LG.cache.built; return tr((D.NAMES[LANG] || D.NAMES.en)[i], b && b.n && b.n[i]); };
/* un texte dans la langue de l'autre personne */
const Tl = (k, l) => nb(clean((D.TX[l] || D.TX.en)[k]), l), Ul = (k, l) => nb((UX[l] || UX.en)[k] ?? UX.en[k], l);
const O = (i) => tr((D.OT[LANG] || D.OT.en)[i]);
/* questionnaire médical : questions et réponses dans n'importe laquelle des 14 langues */
const Q = (k, l = LANG) => (D.Q[l] || {})[k] || D.Q.en[k] || k;
const optT = (o, l = LANG) => { if (l === "fr") return o; const i = D.OPT_FR.indexOf(D.OPT_VAR[o] || o); return i < 0 ? o : (OX[l] || OX.en)[i]; };
const needsDetail = (o) => /préciser|semaines\)/.test(o);
const typeName = (t) => { const x = D.TYPES[LANG] || D.TYPES.en; return tr(x[t] || x.other); };
const catName = (k) => tr((D.CATS[LANG] || D.CATS.en)[Object.keys(D.CAT).indexOf(k)]);
const numLabel = (n) => n.label === "other" && n.label2 ? n.label2 : n.label === "guide" || n.label === "family" ? tr((D.NUMS[LANG] || D.NUMS.en)[n.label]) : n.label === "hotel" ? typeName("hotel").split(/\s*[/／]\s*/)[0] : typeName("other");
const countryName = (c) => { if (c === "INT") return tr(D.INT[LANG] || D.INT.en); try { return new Intl.DisplayNames([LOCALE[LANG]], { type: "region" }).of(c); } catch (e) { return c; } };
const fmtD = (d, o) => { try { return new Intl.DateTimeFormat(LOCALE[LANG], o).format(d); } catch (e) { return d.toLocaleDateString(); } };
const fmtN = (n, k = 1) => { try { return new Intl.NumberFormat(LOCALE[LANG], { maximumFractionDigits: k }).format(n); } catch (e) { return String(n); } };
/* « 1 jour », « 5 jours » : la bonne forme dans chaque langue */
const fmtDays = (n) => { if (!LG.active()) try { return new Intl.NumberFormat(LOCALE[LANG], { style: "unit", unit: "day", unitDisplay: "long" }).format(n); } catch (e) {} return n + " " + O(80); };
const cap = (s) => s ? s.charAt(0).toLocaleUpperCase(LOCALE[LANG]) + s.slice(1) : s;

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
  go: (la, lo) => IOS ? `https://maps.apple.com/?daddr=${la},${lo}` : ANDROID ? `geo:${la},${lo}?q=${la},${lo}` : `https://www.openstreetmap.org/directions?to=${la},${lo}`,
  /* « autour de moi » dans l'app de cartes du téléphone : c'est elle qui cherche, sans limite d'utilisateurs */
  near: (q, p) => { q = encodeURIComponent(q); return ANDROID ? `geo:${p ? p.lat + "," + p.lon : "0,0"}?q=${q}` : IOS || /Mac/.test(navigator.platform) ? `https://maps.apple.com/?q=${q}${p ? `&sll=${p.lat},${p.lon}` : ""}` : `https://www.openstreetmap.org/search?query=${q}`; }
};

const digits = (n) => String(n || "").replace(/[^+0-9]/g, "");
/* un SMS en lettres simples tient dans deux fois moins de messages : moins cher, et il passe mieux sur un réseau faible */
const plain = (s) => String(s).replace(/[\u00a0\u202f\u2066-\u2069]/g, (c) => c < "\u2050" ? " " : "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, "...").replace(/[–—]/g, "-").replace(/\s?»/g, '"').replace(/«\s?/g, '"');
/* un seul message pour tous les contacts : iPhone accepte une liste d'adresses */
function smsUrl(nums, body) {
  nums = [].concat(nums).map(digits).filter(Boolean); const b = encodeURIComponent(plain(body));
  if (IOS) return nums.length > 1 ? `sms:/open?addresses=${nums.join(",")}&body=${b}` : `sms:${nums[0]}&body=${b}`;
  return `sms:${nums.join(",")}?body=${b}`;
}
const waUrl = (num, body) => `https://wa.me/${digits(num).replace(/^\+/, "")}?text=${encodeURIComponent(body)}`;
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
    try { await navigator.share({ files: [file] }); return; }
    catch (e) {
      if (e && e.name === "AbortError") return;
      /* le geste a expiré pendant la fabrication du fichier : un bouton le relance */
      return UI.sheet({ title: name, body: `<button class="btn" data-go>${icon("export")}<span>${esc(O(29))}</span></button>`, ready: (el, close) => { $("[data-go]", el).onclick = () => { navigator.share({ files: [file] }).catch(() => {}); close(); }; } });
    }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function shareText(title, text, files = []) {
  if (navigator.share && !FRAMED) {
    try { const d = { title, text }; if (files.length && navigator.canShare && navigator.canShare({ files })) d.files = files; await navigator.share(d); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(text); UI.toast(O(84), "check"); } catch (e) { openUrl("https://wa.me/?text=" + encodeURIComponent(text)); }
}

/* voix du téléphone, hors ligne */
const Voice = {
  on: false,
  list: () => { try { return speechSynthesis.getVoices() || []; } catch (e) { return []; } },
  say(text, lang, done, quiet) {
    if (!text || !window.speechSynthesis) { quiet || UI.toast(T("noVoice"), "warning"); return false; }
    Voice.stop();
    const code = LOCALE[lang] || lang || "en-GB", vs = Voice.list(), v = vs.find((x) => x.lang.replace("_", "-").toLowerCase() === code.toLowerCase()) || vs.find((x) => x.lang.slice(0, 2).toLowerCase() === code.slice(0, 2));
    if (vs.length && !v) { if (quiet) return false; UI.toast(T("noVoice"), "warning"); }
    const u = new SpeechSynthesisUtterance(text); u.lang = code; if (v) u.voice = v; u.rate = .92; u.onend = u.onerror = () => { Voice.on = false; done && done(); };
    Voice.on = true; speechSynthesis.speak(u); return true;
  },
  stop() { Voice.on = false; try { speechSynthesis.cancel(); } catch (e) {} }
};
try { speechSynthesis.getVoices(); } catch (e) {}

/* ---------- données de l'app ---------- */
const COL = { green: "#1f6545", ochre: "#a8571a", plum: "#7a3d6c", red: "#b3261e", blue: "#2a4f7a" };
const FCOL = ["", "#e5484d", "#e08700", "#2e7d32", "#1976d2", "#8e24aa", "#00838f"];
const Store = {
  card: (() => { const c = S.get("mt-card-v2", null) || { folders: [] }; if (!Array.isArray(c.folders)) c.folders = []; c.folders.forEach((f) => { f.numbers = Array.isArray(f.numbers) ? f.numbers : []; f.photos = Array.isArray(f.photos) ? f.photos : []; f.pin = !!f.pin; f.locked = !!f.locked; }); return c; })(),
  saveCard: () => S.set("mt-card-v2", Store.card),
  health: Object.assign({ meds: [], rdvs: [], gly: [], pds: [], hab: [], taille: "" }, S.get("mt-sante-v1", {})),
  saveHealth: () => S.set("mt-sante-v1", Store.health),
  me: Object.assign({ prenom: "", allergie: "", traitement: "", groupe: "" }, S.get("k2-moi", {})),
  saveMe: () => S.set("k2-moi", Store.me),
  cards: S.get("k2-cartes", []), saveCards: () => S.set("k2-cartes", Store.cards),
  places: S.get("mt-encart-v1", []), notes: S.get("mt-encart-notes", {}),
  savePlaces: () => { S.set("mt-encart-v1", Store.places); S.set("mt-encart-notes", Store.notes); },
  books: S.get("mt-books-user", []), saveBooks: () => S.set("mt-books-user", Store.books),
  sos: () => S.get("mt-sos-nums", []), sosNames: () => S.get("k2-sos-names", {}),
  folder: (id) => Store.card.folders.find((f) => f.id === id),
  fname: (f) => f.name || (f.type === "other" && f.custom) || typeName(f.type)
};
/* pays : celui choisi à la main, sinon celui de l'horloge du téléphone. Aucune position GPS n'est lue pour ça */
const zoneCountry = () => { try { return D.TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || null; } catch (e) { return null; } };
const country = () => S.get("k2-country", null) || zoneCountry() || "INT";
const other = () => { const o = S.get("k2-other-lang", null) || S.get("k2-lost-lang", null); if (o === "libre" || LANGS.includes(o)) return o; const c = D.COUNTRY_LANG[country()] || "en"; return c === LANG ? (LANG === "en" ? "fr" : "en") : c; };
const emNums = () => D.EMERGENCY[country()] || D.EMERGENCY.INT;
const EMI = { ambulance: "ambulance", police: "shield-star", fire: "fire-truck", allServ: "siren" };

/* services de carte : la liste est dans services.json, pour pouvoir en changer sans toucher à l'app */
const Services = {
  v: null,
  async get() {
    if (Services.v) return Services.v;
    const d = { chercher: "https://nominatim.openstreetmap.org/search", lieux: ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"], actif: true };
    try { const r = await fetch("services.json", { cache: "no-store" }); if (r.ok) Object.assign(d, await r.json()); } catch (e) {}
    return Services.v = d;
  }
};

/* ---------- racines de confiance et cartes partenaires ---------- */
const Roots = {
  susp: (k) => { const x = S.get("k2-susp", {})[k]; return x && x >= ymd() ? x : null; },
  known: () => { const out = S.get("k2-retraits", []); return D.ROOTS.map((r) => ({ ...r, built: true })).concat(S.get("k2-racines", []).filter((r) => !r.au || r.au >= ymd())).filter((r) => !out.includes(r.cle)); },
  all: () => Roots.known().filter((r) => !Roots.susp(r.cle))
};
const Cards = {
  live: () => Store.cards.filter((c) => c.statut !== "expiree"), old: () => Store.cards.filter((c) => c.statut === "expiree"),
  async refresh() { for (const c of Store.cards) { try { const r = await KC.verifier(c.fichier, Roots.all(), ymd()); c.statut = r.statut; c.via = r.via || null; c.raison = r.raison || ""; } catch (e) { c.statut = "non_verifiee"; } } Store.saveCards(); },
  /* accepte une carte, une racine, un retrait, une suspension ou une levée. Rend {ok, msg, card} */
  async add(txt) {
    txt = String(txt || "").trim(); if (txt.includes("#K1.")) txt = txt.slice(txt.indexOf("#K1.") + 1);
    let f = null; try { f = txt.startsWith("K1.") ? await KC.deballer(txt) : JSON.parse(txt); } catch (e) {}
    const no = (m) => ({ ok: false, msg: m }), day = ymd(), F = D.FOUNDER;
    if (f && f.type === "racine") { const r = await KC.verifierRacine(f, Roots.all(), day, F); if (!r.ok) return no(T("rootBad") + " " + r.raison); S.set("k2-racines", S.get("k2-racines", []).filter((x) => x.cle !== r.cle).concat({ nom: r.nom, cle: r.cle, type: r.type, au: r.au, provisoire: !!r.provisoire })); await Cards.refresh(); return { ok: true, msg: T(r.confirmee ? "rootConfirmed" : "rootAdded") + " " + r.nom }; }
    if (f && f.type === "retrait") { const r = await KC.verifierRetrait(f, Roots.all(), F); if (!r.ok) return no(T("retraitBad") + " " + r.raison); S.set("k2-retraits", S.get("k2-retraits", []).concat(r.cle)); S.set("k2-racines", S.get("k2-racines", []).filter((x) => x.cle !== r.cle)); await Cards.refresh(); return { ok: true, msg: T("rootRemoved") + " " + r.nom }; }
    if (f && f.type === "suspension") { const r = await KC.verifierSuspension(f, Roots.known(), F, day, S.get("k2-levees", {})[f.suspension && f.suspension.cle] || null); if (!r.ok) return no(T("suspBad") + " " + r.raison); const s = S.get("k2-susp", {}); s[r.cle] = r.au; S.set("k2-susp", s); await Cards.refresh(); return { ok: true, msg: T("rootSuspended") + " " + r.nom }; }
    if (f && f.type === "levee") { const r = await KC.verifierLevee(f, Roots.all(), F, Roots.known()); if (!r.ok) return no(T("leveeBad") + " " + r.raison); const s = S.get("k2-susp", {}); delete s[r.cle]; S.set("k2-susp", s); if (!r.parFondateur) { const l = S.get("k2-levees", {}); l[r.cle] = r.du || day; S.set("k2-levees", l); } await Cards.refresh(); return { ok: true, msg: T("rootLifted") + " " + r.nom }; }
    if (!f || !f.carte) return no(T("bad"));
    const r = await KC.verifier(f, Roots.all(), day), k = f.carte;
    Store.cards = Store.cards.filter((c) => !(c.fichier.carte.id === k.id && c.fichier.carte.emetteur === k.emetteur));
    const c = { fichier: f, statut: r.statut, via: r.via || null, raison: r.raison || "", ajout: day }; Store.cards.push(c); Store.saveCards();
    return { ok: true, msg: T("added") + " " + k.emetteur, card: c };
  }
};

/* ---------- sauvegarde : même format que le site, photos en plus ---------- */
const Backup = {
  line: () => { const d = S.get("k2-last-backup", null); return d ? T("last") + " " + d : T("lastNo"); },
  async make() {
    const data = {}; S.keys().filter((k) => k !== "k2-last-backup").forEach((k) => { data[k] = S.raw(k); });
    const photos = {}; try { const a = await Photos.all(); for (const id in a) if (a[id]) photos[id] = await blobToData(a[id]); } catch (e) {}
    S.set("k2-last-backup", ymd());
    await giveFile(new Blob([JSON.stringify({ kairos_sauvegarde: 1, date: ymd(), data, photos })], { type: "application/json" }), "kairos-sauvegarde-" + ymd() + ".json");
  },
  async read(file) { try { const j = JSON.parse(await readText(file)); return j && j.kairos_sauvegarde === 1 && typeof j.data === "object" ? j : null; } catch (e) { return null; } },
  async restore(j) {
    S.keys().filter((k) => k !== "k2-last-backup").forEach(S.del);
    Object.entries(j.data).forEach(([k, v]) => { if (/^(mt-|medical-traveler|k2-)/.test(k)) S.put(k, String(v)); });
    if (j.photos) for (const [id, d] of Object.entries(j.photos)) { try { const [h, b] = String(d).split(","), s = atob(b); await Photos.put(id, new Blob([Uint8Array.from(s, (c) => c.charCodeAt(0))], { type: (h.match(/data:([^;]+)/) || [])[1] || "image/jpeg" })); } catch (e) {} }
    location.reload();
  },
  async erase() { S.keys().forEach(S.del); try { await Photos.clear(); } catch (e) {} location.reload(); }
};

/* ---------- rappels dans le Calendrier de l'iPhone ---------- */
function ics(events) {
  const pad = (d) => ymd(d).replace(/-/g, "") + "T" + hm(d).replace(":", "") + "00", t = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EJA//AMUDDU//FR", ...events.flatMap((e) => ["BEGIN:VEVENT", "UID:" + uid() + "@amuddu", "DTSTAMP:" + pad(new Date()), "DTSTART:" + pad(e.at), "DURATION:PT" + (e.min || 10) + "M", "SUMMARY:" + t(e.title), ...(e.daily ? ["RRULE:FREQ=DAILY"] : []), ...(e.alarms || [0]).flatMap((m) => ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + t(e.title), "TRIGGER:-PT" + m + "M", "END:VALARM"]), "END:VEVENT"]), "END:VCALENDAR"].join("\r\n")], { type: "text/calendar" });
}
