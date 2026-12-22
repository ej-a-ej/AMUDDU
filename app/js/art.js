/* AMUDDU iPhone : dessins. Le paysage d'accueil, les illustrations, le corps, le visage de la douleur.
   Tout part de l'alphabet tifinagh : ⴰ l'anneau (soleil), ⴷ la tente (montagne), le point (vous). */
"use strict";
const SKY = {
  dawn: { top: "#2b3c4c", mid: "#8a6f74", low: "#f1bd8e", far: "#93808a", fs: "#75687a", mi: "#4d6f66", ne: "#235946", tr: "#f2bf40", star: .35 },
  day: { top: "#124a3a", mid: "#3f8a6d", low: "#cfe3c6", far: "#79ae93", fs: "#5f977c", mi: "#377a5e", ne: "#1f6545", tr: "#f2bf40", star: 0 },
  dusk: { top: "#35203f", mid: "#8a4a55", low: "#eda362", far: "#90556a", fs: "#73425a", mi: "#4b3f55", ne: "#233f38", tr: "#f7cf6b", star: .5 },
  night: { top: "#07120f", mid: "#10302a", low: "#23594a", far: "#1e463a", fs: "#173830", mi: "#122f27", ne: "#0c211b", tr: "#f2bf40", star: 1 }
};
const Scene = {
  when(h = new Date().getHours() + new Date().getMinutes() / 60) { return h < 5.5 || h >= 21 ? "night" : h < 8 ? "dawn" : h < 18 ? "day" : "dusk"; },
  /* le soleil se lève et se couche dans la vallée, entre les deux montagnes ⴷⴷ */
  sun(h = new Date().getHours() + new Date().getMinutes() / 60) { const d = h >= 5.5 && h < 21, t = d ? (h - 5.5) / 15.5 : .62; return { x: 212 + (t - .5) * 26, y: 238 + (1 - Math.sin(t * Math.PI)) * (d ? 62 : 20), night: !d }; },
  html() {
    const c = SKY[Scene.when()], s = Scene.sun(), stars = c.star ? Array.from({ length: 26 }, (_, i) => { const x = (i * 97 + 31) % 390, y = 24 + (i * 61) % 190, r = 1 + (i % 3) * .5; return i % 7 ? `<circle cx="${x}" cy="${y}" r="${r}" style="--d:${i % 5}"/>` : `<circle cx="${x}" cy="${y}" r="3.4" fill="none" stroke="#f6f4ee" stroke-width="1.4" style="--d:${i % 5}"/>`; }).join("") : "";
    const svg = (cls, inner) => `<svg class="sc ${cls}" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
    return `<div class="scene" style="--top:${c.top};--mid:${c.mid};--low:${c.low}">
    ${stars ? svg("s-star", `<g fill="#f6f4ee" opacity="${c.star}">${stars}</g>`) : ""}
    ${svg("s-sun", `<g transform="translate(${s.x} ${s.y})"><g class="sun"><circle r="66" fill="${s.night ? "#f6f4ee" : "#f2bf40"}" opacity=".10" class="halo"/><circle r="46" fill="none" stroke="#f6f4ee" stroke-width="9" opacity="${s.night ? .85 : .95}" class="ring"/><circle r="${s.night ? 11 : 15}" fill="#f2bf40" class="dot"/></g></g>`)}
    ${svg("s-cloud", `<g fill="#fff" opacity="${s.night ? .05 : .16}"><path d="M40 150h92a15 15 0 0 0-14-20 25 25 0 0 0-46-6 18 18 0 0 0-32 26z"/><path d="M270 118h74a12 12 0 0 0-11-16 20 20 0 0 0-37-5 15 15 0 0 0-26 21z"/></g>`)}
    ${svg("s-far", `<path fill="${c.far}" d="M-20 420V318l58-46 34 24 58-82q8-10 16 0l66 92 30-34 56-78q8-10 16 0l72 104 24-16v138z"/><path fill="${c.fs}" d="M138 207q5 0 8 7l66 92-34 30-30-52-22 14 8-40zM314 187q5 0 8 7l72 104v60l-46-54-26 16-14-46zM38 272l34 24-10 34-22-20z"/>`)}
    ${svg("s-mid", `<path fill="${c.mi}" d="M-20 420V338q70-40 150-12t150-8 130 10v92z"/><g fill="none" stroke="${c.tr}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M296 322l13-24 13 24"/><path d="M330 326l10-18 10 18"/></g><circle cx="309" cy="315" r="2.4" fill="${c.tr}"/>`)}
    ${svg("s-near", `<path fill="${c.ne}" d="M-20 420v-52q90-34 200-10t230-8v70z"/><path id="trail" d="M-10 402C70 372 120 404 190 384S300 340 316 326" fill="none" stroke="${c.tr}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray=".1 11"/><circle r="6.5" fill="#f6f4ee" class="walker"/><circle r="2.6" fill="${c.tr}" class="walker"/>`)}
    </div>`;
  },
  scroll(root, y) {
    if (REDUCED()) return; const m = [["s-star", .5], ["s-sun", .52], ["s-cloud", .42], ["s-far", .34], ["s-mid", .2], ["s-near", .08]];
    if (y < 0) { const k = 1 - y / 420; const sc = $(".scene", root); if (sc) sc.style.transform = `translate3d(0,${y}px,0) scale(${k})`; return; }
    const sc = $(".scene", root); if (sc && sc.style.transform) sc.style.transform = "";
    m.forEach(([c, k]) => { const e = $("." + c, root); if (e) e.style.transform = `translate3d(0,${y * k}px,0)`; });
  }
};

/* petites scènes animées des tuiles */
/* silhouette pleine, la même que le corps à toucher */
const Person = (c, w = 23) => `<g fill="${c}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><circle cx="110" cy="40" r="28" stroke="none"/><path stroke="none" d="M64 112q2-22 26-22h40q24 0 26 22l-10 64-4 34H78l-4-34z"/><path fill="none" stroke-width="${w}" d="M60 114 46 178 38 236M160 114l14 64 8 58"/><path fill="none" stroke-width="${w + 8}" d="M93 206 90 300 88 392M127 206l3 94 2 92"/></g>`;
const Art = {
  lost: `<svg viewBox="0 0 120 120" class="art a-lost" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="9"/><g class="needle"><path d="M60 26 70 60 60 94 50 60z" fill="currentColor" opacity=".35"/><path d="M60 26 70 60H50z" fill="#f2bf40"/></g><circle cx="60" cy="60" r="5" fill="currentColor"/></svg>`,
  hurt: `<svg viewBox="0 0 220 430" class="art a-hurt" aria-hidden="true">${Person("currentColor")}<circle cx="110" cy="140" r="21" fill="#f2bf40" class="hot"/><circle cx="110" cy="140" r="21" fill="none" stroke="#f2bf40" stroke-width="7" class="hotr"/></svg>`,
  free: `<svg viewBox="0 0 120 120" class="art a-free" aria-hidden="true"><path pathLength="1" class="scrib" d="M18 78c16-40 34-40 30-10s22 24 28-6 26-26 26 6" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="102" cy="68" r="7" fill="#f2bf40" class="tip"/></svg>`,
  ok: `<svg viewBox="0 0 120 120" class="art a-ok" aria-hidden="true"><path class="beat" d="M60 98 24 62a22 22 0 0 1 36-24 22 22 0 0 1 36 24z" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/><circle cx="60" cy="62" r="7" fill="#f2bf40" class="beat"/></svg>`,
  /* quatre moments du voyage */
  step: [
    `<svg viewBox="0 0 300 220" class="step st1" aria-hidden="true"><circle cx="150" cy="120" r="70" fill="none" stroke="#f6f4ee" stroke-width="12"/><path id="fly" d="M20 190C90 190 80 60 170 50s100 20 120-10" fill="none" stroke="#f2bf40" stroke-width="4" stroke-dasharray=".1 12" stroke-linecap="round"/><g class="plane"><path d="M0-14 6-2 30 8v6L6 9 4 22l8 6v4L0 29l-12 3v-4l8-6-2-13-24 5V8L-6-2z" fill="#f6f4ee" transform="rotate(78)"/></g><circle cx="150" cy="120" r="13" fill="#f2bf40"/></svg>`,
    `<svg viewBox="0 0 300 220" class="step st2" aria-hidden="true"><g class="deck"><rect x="62" y="70" width="176" height="108" rx="20" fill="#2a4f7a"/><rect x="62" y="70" width="176" height="108" rx="20" fill="#a8571a" class="c2"/><g class="c3"><rect x="62" y="70" width="176" height="108" rx="20" fill="#f6f4ee"/><circle cx="98" cy="106" r="15" fill="none" stroke="#1f6545" stroke-width="6"/><circle cx="98" cy="106" r="4" fill="#f2bf40"/><path d="M126 100h80M126 114h50" stroke="#1f6545" stroke-width="6" stroke-linecap="round"/><path d="M84 154l10-16 10 16M116 154l10-16 10 16M148 154l10-16 10 16M180 154l10-16 10 16" fill="none" stroke="#1f6545" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/></g></g></svg>`,
    `<svg viewBox="0 0 300 220" class="step st3" aria-hidden="true"><g transform="translate(28 4) scale(.5)">${Person("#f6f4ee")}</g><circle cx="83" cy="76" r="11" fill="#f2bf40" class="hot"/><circle cx="83" cy="76" r="11" fill="none" stroke="#f2bf40" stroke-width="4" class="hotr"/><g class="bub"><rect x="152" y="38" width="128" height="50" rx="19" fill="#f6f4ee"/><path d="M174 63h84" stroke="#7a3d6c" stroke-width="9" stroke-linecap="round"/></g><g class="bub b2"><rect x="152" y="104" width="128" height="50" rx="19" fill="#f2bf40"/><path d="M174 129h56" stroke="#3a2347" stroke-width="9" stroke-linecap="round"/></g></svg>`,
    `<svg viewBox="0 0 300 220" class="step st4" aria-hidden="true"><circle cx="210" cy="70" r="34" fill="none" stroke="#f6f4ee" stroke-width="9"/><circle cx="210" cy="70" r="10" fill="#f2bf40"/><path d="M10 200 92 76q8-10 16 0l82 124z" fill="#f6f4ee" opacity=".9"/><path d="M130 200l60-84q8-10 16 0l74 84z" fill="#f6f4ee" opacity=".55"/><path d="M76 200l24-40 24 40" fill="none" stroke="#1f6545" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="100" cy="188" r="6" fill="#f2bf40" class="hot"/></svg>`
  ],
  empty: (k) => `<svg viewBox="0 0 160 90" class="empty-art" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M14 80 44 32l30 48" opacity=".35"/><path pathLength="1" d="M66 80l30-48 30 48" opacity=".35"/><circle pathLength="1" cx="124" cy="24" r="13"/><circle cx="124" cy="24" r="2" stroke="var(--gold)"/></svg>`,
  /* frise en signes, une par émetteur */
  motif(seed, n = 9) {
    let h = 7; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const g = [(x) => `<circle cx="${x}" cy="13" r="8"/>`, (x) => `<path d="M${x - 9} 21 ${x} 5l9 16"/>`, (x) => `<circle cx="${x}" cy="13" r="8"/><circle cx="${x}" cy="13" r="1.4"/>`, (x) => `<path d="M${x - 8} 5v16M${x + 8} 5v16M${x - 8} 13h16"/>`, (x) => `<path d="M${x - 8} 21 ${x + 8} 5M${x - 8} 5l16 16"/>`, (x) => `<path d="M${x - 9} 5 ${x} 21l9-16"/>`];
    const a = [h % 6, (h >>> 3) % 6, (h >>> 6) % 6, (h >>> 9) % 6]; return `<svg class="motif" viewBox="0 0 ${n * 30} 26" preserveAspectRatio="xMinYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${Array.from({ length: n }, (_, i) => g[a[i % 4]](15 + i * 30)).join("")}</svg>`;
  },
  tint(seed) { let h = 5; for (const c of String(seed)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return ["#2a4f7a", "#1f6d73", "#9a4322", "#5b4a94", "#6b3a5e", "#3c6b3f"][h % 6]; }
};

/* corps à toucher : face et dos */
const Body = {
  opt: { head: "Tête", neck: "Cou / nuque", chest: "Poitrine", belly: "Ventre", back: "Dos", arm: "Bras / main", leg: "Jambe / pied" },
  en: { head: "HEAD", neck: "NECK", chest: "CHEST", belly: "BELLY", back: "BACK", "arm-l": "LEFT ARM", "arm-r": "RIGHT ARM", "leg-l": "LEFT LEG", "leg-r": "RIGHT LEG" },
  svg(side = "front", on = [], small = false) {
    const f = side === "front", z = (id, inner) => `<g class="zone ${on.includes(id) ? "on" : ""}" data-z="${id}" ${small ? "" : `role="button" tabindex="0" aria-pressed="${on.includes(id)}" aria-label="${esc(optT(Body.opt[id.split("-")[0]]))}"`}>${inner}</g>`;
    /* de face, le bras droit de la personne est à gauche du dessin */
    const L = f ? "r" : "l", R = f ? "l" : "r";
    return `<svg class="bodymap" viewBox="0 0 220 430" aria-label="Body">
      ${z("arm-" + L, `<path class="ln" d="M58 112 44 176 34 236"/><circle class="fl" cx="32" cy="250" r="13"/>`)}${z("arm-" + R, `<path class="ln" d="M162 112l14 64 10 60"/><circle class="fl" cx="188" cy="250" r="13"/>`)}
      ${z("leg-" + L, `<path class="lg" d="M90 238 86 320 84 392"/><path class="ft" d="M84 408 68 412"/>`)}${z("leg-" + R, `<path class="lg" d="M130 238l4 82 2 72"/><path class="ft" d="M136 408l16 4"/>`)}
      ${f ? z("belly", `<path class="fl" d="M76 160h68l-2 46q-1 18-16 20H94q-15-2-16-20z"/>`) + z("chest", `<path class="fl" d="M66 108q2-18 24-18h40q22 0 24 18l-6 46q-1 3-4 3H76q-3 0-4-3z"/>`) : z("back", `<path class="fl" d="M66 108q2-18 24-18h40q22 0 24 18l-8 60-2 38q-1 18-16 20H94q-15-2-16-20l-4-38z"/><path class="sp" d="M110 104v106"/>`)}
      ${z("neck", `<rect class="fl" x="98" y="68" width="24" height="20" rx="8"/>`)}${z("head", `<circle class="fl" cx="110" cy="38" r="27"/>${f ? '<circle class="ey" cx="101" cy="36" r="2.6"/><circle class="ey" cx="119" cy="36" r="2.6"/>' : ""}`)}
    </svg>`;
  }
};
const PAINC = ["#3f9a55", "#5fae53", "#8bb84a", "#b9c043", "#e2c23a", "#f0ae33", "#ee9230", "#e8742f", "#de552d", "#cf372b", "#ad1f24"];
const Face = (n) => { const k = n / 10, m = 14 - k * 26, b = k * 7; return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="${PAINC[Math.round(n)]}"/><g fill="none" stroke="#141712" stroke-width="5.5" stroke-linecap="round"><path d="M30 ${36 + b * .3}l12 ${-3 + b}M70 ${36 + b * .3}l-12 ${-3 + b}" opacity="${clamp(k * 2.4 - .5, 0, 1)}"/><path d="M33 ${66 - m * .35}Q50 ${66 + m} 67 ${66 - m * .35}"/></g><circle cx="37" cy="${46 + b * .2}" r="4.6" fill="#141712"/><circle cx="63" cy="${46 + b * .2}" r="4.6" fill="#141712"/></svg>`; };

/* courbe : une seule série, repères discrets, dernière valeur annoncée */
function lineChart(id, pts, { k = 1, unit = "" } = {}) {
  if (pts.length < 2) return ""; const W = 320, H = 128, a = pts.map((p) => p.v); let lo = Math.min(...a), hi = Math.max(...a); const pad = (hi - lo || hi * .1 || 1) * .22; lo -= pad; hi += pad;
  const x = (i) => 8 + i / (pts.length - 1) * (W - 24), y = (v) => 12 + (1 - (v - lo) / (hi - lo)) * (H - 34), d = pts.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.v).toFixed(1)).join(""), n = pts.length - 1;
  return `<figure class="chart" data-chart="${id}" data-nodrag><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pts.map((p) => fmtN(p.v, k)).join(", "))}"><path class="gr" d="M8 ${y(Math.max(...a)).toFixed(1)}H${W - 16}M8 ${y(Math.min(...a)).toFixed(1)}H${W - 16}"/><path class="ar" d="${d}L${x(n)} ${H - 20}L8 ${H - 20}Z"/><path class="li" pathLength="1" d="${d}"/><circle class="pt" cx="${x(n)}" cy="${y(a[n])}" r="5.5"/><g class="cur" opacity="0"><path d="M0 6V${H - 20}"/><circle r="5.5"/></g><text x="8" y="${H - 4}">${esc(pts[0].d)}</text><text x="${W - 16}" y="${H - 4}" text-anchor="end">${esc(pts[n].d)}</text></svg><figcaption><b data-count="${a[n]}" data-k="${k}">${fmtN(a[n], k)}</b> ${esc(unit)} <span>${esc(pts[n].d)}</span></figcaption></figure>`;
}
const chartPts = {};
function bindCharts(root) {
  $$("[data-chart]", root).forEach((f) => {
    if (f._b) return; f._b = 1; const o = chartPts[f.dataset.chart], svg = $("svg", f), cur = $(".cur", f), capt = $("figcaption", f), base = capt.innerHTML; let last = -1;
    const go = (e) => { const r = svg.getBoundingClientRect(), i = clamp(Math.round(((e.clientX - r.left) / r.width * 320 - 8) / 296 * (o.pts.length - 1)), 0, o.pts.length - 1); if (i === last) return; last = i; haptic(4); const a = o.pts.map((p) => p.v); let lo = Math.min(...a), hi = Math.max(...a); const pad = (hi - lo || hi * .1 || 1) * .22; lo -= pad; hi += pad; const X = 8 + i / (a.length - 1) * 296, Y = 12 + (1 - (a[i] - lo) / (hi - lo)) * 94; cur.setAttribute("opacity", 1); $("path", cur).setAttribute("transform", `translate(${X} 0)`); $("circle", cur).setAttribute("cx", X); $("circle", cur).setAttribute("cy", Y); capt.innerHTML = `<b>${fmtN(a[i], o.k)}</b> ${esc(o.unit || "")} <span>${esc(o.pts[i].d)}</span>`; };
    svg.addEventListener("pointerdown", (e) => { svg.setPointerCapture(e.pointerId); go(e); }); svg.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "mouse") go(e); });
    const off = () => { last = -1; cur.setAttribute("opacity", 0); capt.innerHTML = base; }; svg.addEventListener("pointerup", off); svg.addEventListener("pointercancel", off); svg.addEventListener("pointerleave", off);
  });
}
const chart = (id, pts, o) => { chartPts[id] = { pts, ...o }; return lineChart(id, pts, o); };
