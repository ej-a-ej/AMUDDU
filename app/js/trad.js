/* AMUDDU : traduire une phrase libre, sur le téléphone. Le moteur et les modèles (Mozilla, MPL-2.0) se téléchargent une fois, à la demande ;
   ensuite tout marche sans réseau et rien de ce qui est écrit ne part sur Internet. Chaque morceau est vérifié par son empreinte. © E.J.A. */
"use strict";
const Trad = {
  CDN: "https://cdn.jsdelivr.net/npm/@langle/mt-", CACHE: "app-amuddu-trad", WASM: "moteur-f21990b8.wasm",
  /* paire : version, empreinte SHA-256 de son manifeste, poids en Mo */
  MO: {"fr-en":["2026.1125.0","7UtVNE5Tua+g0S7L3+qz0ZHAzasxhCbqNfPWM06P3wQ",35.5],
    "en-fr":["2026.1125.0","jc0Jf/BqZMpUSgYvuMMIc1OMm1QTTaMKydE9AX1qzmE",35],
    "ar-en":["2026.1211.0","+SRE6esJSe/nI+Fxt5D0pIridVyMAN48vGis7kfA+w0",35.3],
    "en-ar":["2026.1125.0","xLdo3GD+RZcQjAijBdqSDORY8o3m0TfuHK+UkSjdAYE",33.9],
    "de-en":["2026.1125.0","l8ETKqZCGkQICkxFG5p8uqmN5IA1+4ryhzsyDREcqXg",35.6],
    "es-en":["2026.1125.0","XLaMm/KwgSyiPYxLBX5VOM+Ig0PdrT20cOPzA44ZmBA",35.3],
    "it-en":["2026.1206.0","1roqAU7eaTSoNW196A28YQT4YAzr3FtUEYzObMCHUCY",35.4],
    "ja-en":["2026.1207.0","VdaS28Yk8LlWEfqywwT1UzR+7nQoDa1V/rwlh/IDStY",52.2],
    "ko-en":["2026.1210.0","MlheQiqF3Nxt0A/sldKNbd/M5zxXeV2bMyGx4ffsXRU",51.5],
    "pt-en":["2026.1206.0","up/e/fq8kD6DxwijFaNMxZRvEot8hEsKabg2ek7OQoM",35.3],
    "ru-en":["2026.1207.0","S6z2vFso65LuCq3NA2gNgHbOaQXdnuZx+Qzru8yR2c0",35.2],
    "zh-en":["2026.1207.0","m8vHQzzkLfqsKYoeaXFt6qqnaXOChAra7NOydV9u2mk",52],
    "en-bn":["2026.1207.0","VCJVZtQu7xFDIjgz6XXIUVcJzHhn+lLgWrA/sNOs4ag",20.3],
    "en-de":["2026.1125.0","x4SFCQtH+7ZrtWvcVOBSEV8Jk2LWilx/UPdJatmVtec",35],
    "en-es":["2026.1125.0","Tsup6p6H5UAOxpy9/gT7+24auVOfx+mSCW9NYaN4M2U",34.9],
    "en-fa":["2026.1207.0","E10SrQZJC67LBN4C2yU4Ilus5S93uoPN7tKIwpYnS4A",20.6],
    "en-hi":["2026.1125.0","tGm7EVvA0XO433xq6zZaOA1U9lhGHzNOAk5hs7n29BA",20.6],
    "en-id":["2026.1125.0","Lv/7FnCfI+H3zAb6jH+PD/02TCLclDAKv3P5ZzDwtPQ",20.4],
    "en-it":["2026.1125.0","IZr3kRy3cg2kQatIb2u1uj9pA02ImnpZnnJCQZxDNDQ",34.8],
    "en-ja":["2026.1125.0","ln9tQvCmrBEYK7j2VHnMQi9rr4brONtf3TWilCUEU4Y",47.3],
    "en-ko":["2026.1125.0","Px85oVsDtzilaMoZPZMsDOXCoYayTpyqesRa7OljYJc",49.5],
    "en-nl":["2026.1212.0","56Wq1QxD0MT/Xnqm65GGF4rbLLpD6FxOGelBrcnXsA0",34.7],
    "en-pl":["2026.1125.0","9Led3bJFgLiNx7nzTVKd4XLBO9amg7rvAkvQi4+wZ4s",34.3],
    "en-pt":["2026.1125.0","gWHJ34BS4/iPmKpR1JdhQ76b+QvuJ9FFAmBPfaRy1D8",34.7],
    "en-ro":["2026.1212.0","A3T+PWQwqdQBPlId+OErvJR1tgC2OJ8LaUjMv+IoXKw",20.7],
    "en-ru":["2026.1125.0","0PTnwATYd+53cRPRGm/KPBVuhdT/8pz3wT714Gn5ItY",33.6],
    "en-ta":["2026.1207.0","V/Y/hyFlqqgPOA3EaabbFzB1Gc2mdvTRxXTiU2XQ0N8",33.8],
    "en-tl":["2026.1212.0","Yn9l39gKxG9atTJqWOxWZ9HOJAJSO7r0E/4lluHjqpI",33.5],
    "en-tr":["2026.1125.0","YPBUJR0VTG10YWknwhIsinfhg1f2EcJwKigBR4sLjXk",20.2],
    "en-uk":["2026.1206.0","yEwgRLgmqc5/4HvojsKJNINv87sLq3ZtmfQ2Gyn1CI4",33.9],
    "en-ur":["2026.1207.0","OXHjpBsIPPHkRzmlK4LXIoKv9JZqt98Srq0lwZS7DCc",33.8],
    "en-vi":["2026.1206.0","jOQ+LYZRNuJh4bYyxsG9XC1MeBYPdDiG/k6zxkhV2oM",35.2],
    "en-zh":["2026.1125.0","8L/adZCrmbCTN9ymzAQb9WCtJSVZqFqtMtrTIfatFjI",47.6]},
  can: () => !FRAMED && "caches" in window && !!window.Worker && !!window.WebAssembly && !!(window.crypto && crypto.subtle),
  route(a, b) { const c = (l) => l === "fil" ? "tl" : l; a = c(a); b = c(b); if (a === b || !Trad.can()) return null; const r = a === "en" ? ["en-" + b] : b === "en" ? [a + "-en"] : [a + "-en", "en-" + b]; return r.every((p) => Trad.MO[p]) ? r : null; },
  base: (p) => `${Trad.CDN}${p}@${Trad.MO[p][0]}/`,
  box: () => caches.open(Trad.CACHE),
  /* un modèle est prêt quand son manifeste est gardé : il s'écrit en dernier */
  have: async (p) => { try { return !!(await (await Trad.box()).match(Trad.base(p) + "manifest.json")); } catch (e) { return false; } },
  ready: async (r) => { for (const p of r) if (!(await Trad.have(p))) return false; return true; },
  async size(r) { let n = 0; for (const p of r) if (!(await Trad.have(p))) n += Trad.MO[p][2]; return n; },
  kept: async () => { const o = []; for (const p of Object.keys(Trad.MO)) if (await Trad.have(p)) o.push(p); return o; },
  /* place prise en Mo, téléchargement interrompu et anciens modèles compris */
  used: async () => { let n = 0; try { const c = await Trad.box(); for (const k of await c.keys()) n += +((await c.match(k)).headers.get("x-n") || 0); } catch (e) {} return n / 1048576; },
  wipe: async () => { Trad.stop(); await caches.delete(Trad.CACHE); },
  sum: async (b) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", b)))).replace(/=+$/, ""),
  async bytes(u, seen) { const r = await fetch(u); if (!r.ok) throw new Error(u + " " + r.status); if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); seen(b.byteLength); return new Uint8Array(b); } const d = r.body.getReader(), a = []; let n = 0; for (;;) { const { done, value } = await d.read(); if (done) break; a.push(value); n += value.length; seen(value.length); } const o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; },
  /* un morceau : gardé s'il est juste, repris une fois sinon */
  async part(c, u, sum, seen) { const old = await c.match(u); if (old) { seen(+old.headers.get("x-n") || 0); return; } for (let i = 0; ; i++) { let n = 0; try { const b = await Trad.bytes(u, (k) => { n += k; seen(k); }); if (await Trad.sum(b) !== sum) throw new Error("empreinte " + u); await c.put(u, new Response(b, { headers: { "x-n": b.length } })); return; } catch (e) { seen(-n); if (i) throw e; await wait(1200); } } },
  busy: null, done: 0, all: 1,
  /* télécharge ce qui manque ; on peut fermer et reprendre, ce qui est fait reste fait */
  get(route) {
    if (Trad.busy) return Trad.busy; const run = async () => {
      const c = await Trad.box(), hex = (h) => btoa(h.match(/../g).map((x) => String.fromCharCode(parseInt(x, 16))).join("")).replace(/=+$/, ""); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
      const todo = []; for (const p of route) if (!(await Trad.have(p))) todo.push(p); Trad.done = 0; Trad.all = todo.reduce((n, p) => n + Trad.MO[p][2] * 1048576, 0) || 1; const seen = (n) => { Trad.done += n; dispatchEvent(new Event("amu-trad")); };
      await Trad.engine();
      for (const p of todo) { const b = Trad.base(p), m = await Trad.bytes(b + "manifest.json", () => {}); if (await Trad.sum(m) !== Trad.MO[p][1]) throw new Error("manifeste " + p); for (const f of Object.values(JSON.parse(new TextDecoder().decode(m)).files)) for (const x of f.parts) await Trad.part(c, b + x.path, hex(x.sha256), seen); await c.put(b + "manifest.json", new Response(m)); }
    }; Trad.busy = run().then(() => true, (e) => { console.warn(e); return false; }).finally(() => { Trad.busy = null; dispatchEvent(new Event("amu-trad")); }); return Trad.busy;
  },
  async engine() { const c = await Trad.box(), u = new URL("js/" + Trad.WASM, location.href).href; let r = await c.match(u); if (!r) { r = await fetch(u); if (!r.ok) throw new Error(u); await c.put(u, r.clone()); } return r.arrayBuffer(); },
  w: null, id: 0, wait: new Map(),
  start() {
    return Trad.w || (Trad.w = Trad.engine().then((b) => new Promise((ok, no) => { const w = new Worker("js/moteur.js"); w.onmessage = (e) => { const d = e.data, f = Trad.wait.get(d.id); Trad.wait.delete(d.id); if (f) d.err ? f[1](new Error(d.err)) : f[0](d); }; w.onerror = (e) => { Trad.wait.forEach((f) => f[1](new Error(e.message))); Trad.wait.clear(); Trad.w = null; no(e); }; const id = ++Trad.id; Trad.wait.set(id, [() => ok(w), no]); w.postMessage({ id, wasm: b }, [b]); })).catch((e) => { Trad.w = null; throw e; }));
  },
  /* « chambre n° 12 » : écrit en entier, sinon il passe par l'anglais « No. 12 » et devient « chambre non 12 » */
  num: { fr: "numéro", es: "número", pt: "número", it: "numero" },
  async run(route, text) {
    /* « no 12 » veut aussi dire numéro en français ; en espagnol c'est « pas 12 », en portugais « au 12 » : là, seulement « nº » */
    const f = route[0].slice(0, 2), s = Trad.num[f]; if (s) text = text.replace(f === "fr" ? /(^|[^\p{L}])n(?:\s?[°º]|o)s?\.?\s?(?=\d)/giu : /(^|[^\p{L}])n\.?\s?[°º]s?\.?\s?(?=\d)/giu, `$1${s} `);
    const w = await Trad.start(), id = ++Trad.id; return new Promise((ok, no) => { Trad.wait.set(id, [(d) => ok(d.text), no]); w.postMessage({ id, text, route: route.map(Trad.base), cache: Trad.CACHE }); }); },
  stop() { Trad.w && Trad.w.then((w) => w.terminate(), () => {}); Trad.w = null; Trad.wait.clear(); },
  /* l'écran se ferme : les modèles quittent la mémoire, ils restent sur le téléphone */
  rest() { clearTimeout(Trad.t); Trad.t = setTimeout(Trad.stop, 20000); },

  /* ---------- la carte sous le champ ---------- */
  n: 0,
  async card(el, text) {
    clearTimeout(Trad.t); const n = ++Trad.n, a = LG.mine(), b = other(), r = Trad.route(a, b), live = () => n === Trad.n && el.isConnected, put = (h) => { if (live()) el.innerHTML = h; };
    if (!r) return put(text ? note(U("wrNo"), "info") : "");
    if (!(await Trad.ready(r))) { const q = Trad.route(b, a), all = [...new Set([...r, ...(q || [])])]; const mb = await Trad.size(r); if (!live()) return; el._get = r; el._mb = mb; Trad.follow(el); return Trad.offer(el); }
    if (!text) return put(""); const old = $(".big", el); if (old) old.classList.add("wait"); else put(`<div class="tr"><h2>${icon("translate")}${esc(U("wrAuto"))}</h2><p class="big wait">…</p></div>`);
    let z; try { z = (await Trad.run(r, text)).trim(); } catch (e) { console.warn(e); return put(note(U("wrFail"), "warning")); } if (!live()) return; const x = { t: text, l: a, z, o: b }; el._x = x;
    const q = Trad.route(b, a), ok = q && await Trad.ready(q), mb = q && !ok ? await Trad.size(q) : 0; if (!live()) return;
    put(`<div class="tr"><h2>${icon("translate")}${esc(U("wrAuto"))}</h2><p class="big" lang="${tagOf(b)}" dir="${dirOf(b)}">${esc(z)}</p>${ok ? `<p class="bk"><small>${esc(U("wrBack"))}</small><span dir="auto">…</span></p>` : ""}<div class="two">${Voice.best(b) ? `<button class="btn" data-a="wsay">${icon("speaker-high")}<span>${esc(U("say"))}</span></button>` : ""}<button class="btn ${Voice.best(b) ? "soft" : ""}" data-a="wshow">${icon("chats-circle")}<span>${esc(U("show"))}</span></button></div>${q && !ok ? `<button class="btn plain small" data-a="wback">${esc(U("wrChk", mo(mb)))}</button>` : ""}<p class="mut">${esc(U("wrCare"))}</p></div>`);
    if (ok) { try { const k = await Trad.run(q, z), s = live() && $(".bk span", el); if (s) { s.textContent = k.trim(); anim(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); } } catch (e) {} }
  },
  /* le téléchargement continue écran fermé : l'écran ouvert, même rouvert entre-temps, suit la progression puis traduit */
  follow(el) { if (el._up) return; const up = el._up = () => { if (el.isConnected && Trad.busy) return Trad.offer(el); removeEventListener("amu-trad", up); el._up = null; const w = el.isConnected && el.closest(".write"); w && w._again(); }; addEventListener("amu-trad", up); },
  offer(el) { const b = Trad.busy, p = clamp(Trad.done / Trad.all, 0, 1); el.innerHTML = `<div class="tr"><h2>${icon("translate")}${esc(U("wrAuto"))}</h2><p class="mut">${esc(U("wrGetS"))}</p>${b ? `<div><b>${esc(U("dl"))}</b> <small>${Math.round(p * 100)} %</small><i class="pbar"><u style="--p:${p}"></u></i></div>` : `<button class="btn soft" data-a="wget">${icon("download-simple")}<span>${esc(U("wrGet", mo(el._mb)))}</span></button>`}</div>`; }
};
A.wget = async (b) => { const el = b.closest("#wa"); haptic(12); const p = Trad.get(el._get); Trad.offer(el); if (!(await p)) UI.toast(U("wrFail"), "warning", 4200); };
A.wback = async (b) => { const el = b.closest("#wa"), q = Trad.route(other(), LG.mine()); haptic(12); b.classList.add("busy"); const up = () => { if (b.isConnected && Trad.busy) b.textContent = `${U("dl")} ${Math.round(clamp(Trad.done / Trad.all, 0, 1) * 100)} %`; }; addEventListener("amu-trad", up); const ok = await Trad.get(q); removeEventListener("amu-trad", up); if (!ok) UI.toast(U("wrFail"), "warning", 4200); const w = el.isConnected && el.closest(".write"); w && w._again(); };
A.wsay = (b) => { const x = b.closest("#wa")._x; haptic(); Wrote.keep(x); b.classList.add("busy"); Voice.say(x.z, x.o, () => b.classList.remove("busy")); };
A.wshow = (b) => { const x = b.closest("#wa")._x; Wrote.keep(x); A.duo(b.closest(".tr"), null, null, x); };
