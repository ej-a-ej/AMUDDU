/* AMUDDU : les voix. Chaque phrase est enregistrée une fois pour toutes, un paquet par langue (voix/, liste : js/voix-liste.js).
   Un paquet est gardé sur le téléphone dès qu'il a servi : la voix marche ensuite sans réseau. Sans paquet, la voix du téléphone prend le relais.
   Les paquets pèsent lourd (40 Mo en tout) : ailleurs que sur GitHub, l'app les prend quand même chez GitHub, pour ne pas épuiser l'hébergement du site. © E.J.A. */
"use strict";
const Voix = {
  liste: AMU.voix || {}, neuf: AMU.voixNeuf || {}, ok: false, packs: new Map(), clips: new Map(), CACHE: "app-amuddu-voix", el: null, dec: null,
  has: (l) => !!Voix.liste[l],
  file: (l) => "voix/" + Voix.liste[l][0],
  size: (ls = Object.keys(Voix.liste)) => ls.reduce((n, l) => n + (Voix.has(l) ? Voix.liste[l][1] : 0), 0) / 1048576,
  box: async () => { try { return "caches" in window ? await caches.open(Voix.CACHE) : null; } catch (e) { return null; } },
  /* les langues déjà gardées sur ce téléphone */
  async kept() { const c = await Voix.box(); if (!c) return []; const f = new Set((await c.keys()).map((r) => r.url.split("/").pop())); return Object.keys(Voix.liste).filter((l) => f.has(Voix.liste[l][0])); },
  /* d'où viennent les paquets : GitHub d'abord, puis le site lui-même. « Tout garder » ne se sert que chez le premier */
  loin: "https://ej-a-ej.github.io/AMUDDU/app/",
  async net(l, keep) {
    const u = Voix.file(l), ici = /(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname), b = ici ? [""] : keep ? [Voix.loin] : [Voix.loin, ""];
    for (const x of b) try { const r = await fetch(x + u); if (r.ok) return r; } catch (e) {} throw new Error(u);
  },
  /* keep : pour « tout garder », un paquet qui n'a pas pu être rangé (mémoire pleine, réseau coupé en route) ne compte pas */
  async fetch(l, keep) {
    const c = await Voix.box(), u = Voix.file(l); let r = c && await c.match(u); if (r) return r; r = await Voix.net(l, keep);
    if (keep) { if (!c) throw new Error("caches"); await c.put(u, r); return r; }
    if (c) await c.put(u, r.clone()).catch(() => {}); return r;
  },
  /* la langue d'un paquet gardé, d'après son nom ; et le paquet de la version d'avant, tant que le nouveau n'est pas arrivé */
  lang: (r) => r.url.split("/").pop().replace(/-[0-9a-f]+\.bin$/, ""),
  async old(l) { const c = await Voix.box(); if (!c || await c.match(Voix.file(l))) return null; const k = (await c.keys()).find((r) => Voix.lang(r) === l); return k ? c.match(k) : null; },
  /* un paquet : en-tête AMV1, nombre de prises, puis pour chacune son nom, ses morceaux et leur taille ; les sons suivent */
  read(b) {
    const v = new DataView(b), m = new Map(); if (v.getUint32(0) !== 0x414D5631) throw new Error("voix"); let n = v.getUint16(4, true), i = 6; const t = [];
    while (n--) { const id = String.fromCharCode(v.getUint8(i)) + v.getUint8(i + 1), k = v.getUint8(i + 2), z = []; i += 3; for (let j = 0; j < k; j++, i += 2) z.push(v.getUint16(i, true)); t.push([id, z]); }
    for (const [id, z] of t) m.set(id, z.map((s) => { const p = new Uint8Array(b, i, s); i += s; return p; })); return m;
  },
  get(l) {
    if (!Voix.has(l)) return Promise.resolve(null); let p = Voix.packs.get(l); if (p) { Voix.packs.delete(l); Voix.packs.set(l, p); return p; }
    p = Voix.old(l).catch(() => null).then((o) => {
      if (!o) return Voix.fetch(l).then((r) => r.arrayBuffer()).then(Voix.read);
      /* app mise à jour puis ouverte sans réseau : l'ancien paquet parle encore, sauf pour les phrases dont le texte a changé. Le nouveau arrive derrière */
      Voix.fetch(l).then(() => Voix.old(l)).then((x) => { if (x) return; if (Voix.packs.get(l) === p) Voix.packs.delete(l); for (const [k, u] of Voix.clips) if (k.startsWith(l + ":")) { URL.revokeObjectURL(u); Voix.clips.delete(k); } }).catch(() => {});
      return o.arrayBuffer().then(Voix.read).then((m) => { (Voix.neuf[l] || "").split(" ").forEach((k) => m.delete(k)); return m; });
    }).catch(() => { Voix.packs.delete(l); return null; }); Voix.packs.set(l, p); if (Voix.packs.size > 4) Voix.packs.delete(Voix.packs.keys().next().value); return p;
  },
  decoder() {
    return Voix.dec || (Voix.dec = AMU.load("js/opus.js").then(async (ok) => { if (!ok) throw 0; const d = new window["opus-decoder"].OpusDecoder({ sampleRate: 24000, channels: 1, streamCount: 1, coupledStreamCount: 0, channelMappingTable: [0], preSkip: 0 }); await d.ready; return d; }).catch(() => { Voix.dec = null; return null; }));
  },
  /* une ou plusieurs prises à la suite (« Je cherche » + « la pharmacie »), rendues en son lisible partout */
  async clip(l, ids) {
    const key = l + ":" + ids.join("+"), old = Voix.clips.get(key); if (old) return old;
    const [m, d] = await Promise.all([Voix.get(l), Voix.decoder()]); if (!m || !d || ids.some((i) => !m.has(i))) return "";
    const run = async () => { const a = []; for (const i of ids) { await d.reset(); const x = d.decodeFrames(m.get(i)).channelData[0]; a.push(ids.length > 1 ? Voix.trim(x, i !== ids[0], i !== ids[ids.length - 1]) : x.slice(156)); } return a; };
    const job = Voix.q = (Voix.q || Promise.resolve()).then(run, run), u = URL.createObjectURL(Voix.wav(await job)); Voix.clips.set(key, u);
    if (Voix.clips.size > 40) { const k = Voix.clips.keys().next().value; URL.revokeObjectURL(Voix.clips.get(k)); Voix.clips.delete(k); } return u;
  },
  trim(x, head, tail) { const on = (i) => Math.abs(x[i]) > .012; let a = 156, b = x.length; if (head) while (a < b && !on(a)) a++; if (tail) while (b > a && !on(b - 1)) b--; return x.slice(Math.max(156, a - 240), Math.min(x.length, b + (tail ? 700 : 0))); },
  wav(parts) {
    const n = parts.reduce((s, p) => s + p.length, 0), b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 24000, true); b.setUint32(28, 48000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, "data"); b.setUint32(40, n * 2, true);
    let o = 44; for (const p of parts) for (let i = 0; i < p.length; i++, o += 2) b.setInt16(o, clamp(p[i], -1, 1) * 32767, true); return new Blob([b], { type: "audio/wav" });
  },
  /* l'iPhone n'accepte un son que dans le geste qui le demande : le lecteur démarre tout de suite, à vide, et reçoit la voix juste après */
  player() { if (!Voix.el) { const e = Voix.el = new Audio(); e.preload = "auto"; e.setAttribute("playsinline", ""); Voix.nil = URL.createObjectURL(Voix.wav([new Float32Array(240)])); } return Voix.el; },
  /* même chose pour la voix du téléphone, qui peut devoir prendre le relais : une fois, à vide, dans le premier geste */
  prime() { const e = Voix.player(); if (!Voix.ok) try { speechSynthesis.speak(new SpeechSynthesisUtterance(" ")); Voix.ok = speechSynthesis.speaking || speechSynthesis.pending; speechSynthesis.cancel(); } catch (x) {} e.onended = e.onerror = e.onpause = null; e.src = Voix.nil; const p = e.play(); p && p.catch(() => {}); },
  /* tout garder : une langue après l'autre, on peut fermer et reprendre */
  busy: null,
  async keepAll(step, ls = Object.keys(Voix.liste)) {
    if (Voix.busy) return Voix.busy; const run = async () => {
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
      const have = await Voix.kept(), todo = ls.filter((l) => !have.includes(l)), all = Voix.size(ls); let done = Voix.size(ls.filter((l) => have.includes(l))), bad = 0;
      for (const l of todo) { step && step(done, all); let ok = false; for (let i = 0; i < 2 && !ok; i++) { try { await Voix.fetch(l, true); ok = true; } catch (e) { if (e && e.name === "QuotaExceededError") { bad = 3; break; } if (i) bad++; else await wait(900); } } if (ok) done += Voix.size([l]); if (bad > 2) break; } step && step(done, all); return !bad;
    }; Voix.busy = run(); try { return await Voix.busy; } finally { Voix.busy = null; }
  },
  /* un paquet remplacé par une nouvelle version n'est effacé qu'une fois le nouveau rangé : sans réseau, l'ancienne voix reste */
  async tidy() { const c = await Voix.box(); if (!c) return; const ks = await c.keys(), f = new Set(ks.map((r) => r.url.split("/").pop())); for (const r of ks) { const v = Voix.liste[Voix.lang(r)]; if (!v || (r.url.split("/").pop() !== v[0] && f.has(v[0]))) await c.delete(r); } },
  /* ma langue et celle d'en face d'abord, dès que l'app est tranquille */
  async warm() { for (const l of [other(), LG.mine()]) if (Voix.has(l)) await Voix.fetch(l).catch(() => {}); }
};

/* voix fantaisie ou robotiques livrées avec iOS et macOS : jamais choisies */
const TOYS = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|grand-m[eè]re|grand-p[eè]re|reed|rocko|sandy|shelley|abuel[oa]|großmutter|großvater|nonn[oa]|av[oó])\b/i;
const Voice = {
  on: false, n: 0, fin: null, last: "", at: 0, slowed: false,
  rate: () => S.get("k2-voice-slow", false) ? .8 : 1,
  list: () => { try { return speechSynthesis.getVoices() || []; } catch (e) { return []; } },
  /* la voix du téléphone la plus naturelle dans cette langue */
  best(lang) {
    const code = (LOCALE[lang] || tagOf(lang) || lang || "en-GB").toLowerCase(), two = code.split("-")[0], tag = (v) => v.lang.replace("_", "-").toLowerCase();
    const note = (v) => (tag(v) === code ? 4 : 0) + (/premium|enhanced|natural|neural|siri|améliorée|erweitert/i.test(v.name + v.voiceURI) ? 6 : 0) + (/google/i.test(v.name) ? 2 : 0) - (TOYS.test(v.name) ? 20 : 0);
    /* une voix qui passerait par Internet n'est jamais prise : ce qui est écrit reste sur le téléphone */
    return Voice.list().filter((v) => v.localService !== false && tag(v).split("-")[0] === two).sort((a, b) => note(b) - note(a))[0];
  },
  can: (l) => Voix.has(l) || !!Voice.best(l),
  say(text, lang, done, quiet, slow) {
    Voice.stop(); const none = () => { if (!quiet) UI.toast(U("vcNone"), "speaker-slash", 3600); done && done(); return false; }; if (!text || !window.speechSynthesis) return none();
    const vs = Voice.list(), v = Voice.best(lang); if (vs.length && !v) return none();
    const u = new SpeechSynthesisUtterance(text); u.lang = v ? v.lang : LOCALE[lang] || tagOf(lang) || "en-GB"; if (v) u.voice = v; u.rate = (slow ? .68 : .94) * Voice.rate(); const n = Voice.n; u.onend = u.onerror = () => { if (n === Voice.n) Voice.stop(); };
    Voice.on = true; Voice.fin = done; speechSynthesis.speak(u); if (!speechSynthesis.speaking && !speechSynthesis.pending) { Voice.on = false; Voice.fin = null; return none(); } return true;
  },
  /* une phrase enregistrée ; touchée deux fois de suite, elle est redite plus lentement */
  play(ids, l, o = {}) {
    const key = l + ids, now = Date.now(), slow = o.again && Voice.last === key && now - Voice.at < 9000 && !Voice.slowed; Voice.last = key; Voice.at = now; Voice.slowed = !!slow; Voice.stop(); const n = Voice.n, end = () => { if (n === Voice.n) Voice.stop(); };
    if (!Voix.has(l)) return Voice.say(o.text, l, o.done, o.quiet, slow); Voix.prime(); Voice.on = true; Voice.fin = o.done;
    Voix.clip(l, ids).catch(() => "").then((u) => { if (n !== Voice.n) return; if (!u) { Voice.fin = null; return Voice.say(o.text, l, o.done, o.quiet, slow); } const e = Voix.player(); e.src = u; e.defaultPlaybackRate = e.playbackRate = (slow ? .7 : 1) * Voice.rate(); e.onended = e.onerror = end; e.onpause = () => e.ended || end(); const p = e.play(); p && p.catch(end); });
    return true;
  },
  /* couper la voix rend toujours la main au bouton qui l'avait lancée */
  stop() { const f = Voice.fin; Voice.fin = null; Voice.on = false; Voice.n++; try { speechSynthesis.cancel(); } catch (e) {} if (Voix.el) { Voix.el.onended = Voix.el.onpause = null; Voix.el.pause(); } f && f(); }
};
try { speechSynthesis.getVoices(); } catch (e) {}
