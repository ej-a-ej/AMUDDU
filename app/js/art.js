/* AMUDDU iPhone : dessins. Le paysage d'accueil, les illustrations, le corps, le visage de la douleur.
   Tout part de l'alphabet tifinagh et de l'Atlas : ⴰ l'anneau (le soleil), ⴷ la tente, le point (vous). */
"use strict";
/* couleurs du ciel et de l'Atlas selon l'heure */
const SKY = {
  dawn: { top: "#22364a", mid: "#80657a", low: "#f4c49a", far: "#a58d95", m1: "#7d6b80", m2: "#675a74", sn: "#ffe9da", h1: "#4f7468", h2: "#3c6457", ne: "#1f5443", tr: "#f2bf40", star: .4, win: 1 },
  day: { top: "#0f4636", mid: "#3a8567", low: "#d8ead0", far: "#93c0a6", m1: "#6aa587", m2: "#548f72", sn: "#f6f8ee", h1: "#3f8465", h2: "#317254", ne: "#1a5a3e", tr: "#f2bf40", star: 0, win: 0 },
  dusk: { top: "#2f1b3a", mid: "#8c4656", low: "#f3ac66", far: "#a8607a", m1: "#834b68", m2: "#6a3d5c", sn: "#ffd9bd", h1: "#4d4059", h2: "#3c3650", ne: "#1f3b36", tr: "#f7cf6b", star: .5, win: 1 },
  night: { top: "#06120f", mid: "#0e2c26", low: "#2b6352", far: "#234f43", m1: "#1b4137", m2: "#15352d", sn: "#a9c6b8", h1: "#133029", h2: "#0f2822", ne: "#0a1c17", tr: "#f2bf40", star: .9, win: 1 }
};
/* Quatre lieux sur un même chemin : la vallée (accueil), la tente (mon espace), la kasbah en fête (événements), le lac (santé).
   L'anneau et le point d'or sont le logo ; le point blanc qui marche, c'est vous. */
const Scene = {
  when(h = new Date().getHours() + new Date().getMinutes() / 60) { return h < 5.5 || h >= 21 ? "night" : h < 8 ? "dawn" : h < 18 ? "day" : "dusk"; },
  sun(h = new Date().getHours() + new Date().getMinutes() / 60) { const d = h >= 5.5 && h < 21, t = d ? (h - 5.5) / 15.5 : .62; return { x: 212 + (t - .5) * 26, y: 267 + (1 - Math.sin(t * Math.PI)) * (d ? 46 : 14), night: !d }; },
  wrap: (c, inner) => `<div class="scene" style="--top:${c[0]};--mid:${c[1]};--low:${c[2]}"><div class="flip">${inner}</div></div>`,
  layer: (cls, inner, H = 280, ax = "xMid") => `<svg class="sc ${cls}" viewBox="0 0 390 ${H}" preserveAspectRatio="${ax}YMax slice" aria-hidden="true">${inner}</svg>`,
  ring: (x, y, r, halo = .12, c = "#f6f4ee", night) => `<g transform="translate(${x} ${y})"><g class="sun"><circle r="${r * 1.62}" fill="${night ? "#f6f4ee" : "#f2bf40"}" opacity="${halo}" class="halo"/><circle r="${r}" fill="none" stroke="${c}" stroke-width="${r * .21}" class="ring"/><circle r="${r * .33}" fill="#f2bf40" class="dot"/></g></g>`,
  stars: (n, y0, dy, op) => `<g fill="#f6f4ee" opacity="${op}">${Array.from({ length: n }, (_, i) => `<circle cx="${(i * 97 + 31) % 390}" cy="${y0 + (i * 61) % dy}" r="${.9 + (i % 3) * .45}" style="--d:${i % 5}"/>`).join("")}</g>`,
  walker: (path, at, from = 0) => `<g class="walk" style="offset-path:path('${path}');--at:${at}%;--from:${from}%"><circle r="6.500" fill="#f6f4ee"/><circle r="2.700" fill="#f2bf40"/></g>`,
  win: (x, y, d, w = 5, h = 9) => `<rect class="win" style="--d:${d}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}"/>`,
  /* tente caïdale, avec sa frise */
  tent: (x, y, k, frise = false) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 44-86 88M62 44 86 88" stroke="#f6f4ee" stroke-width="2" opacity=".5"/><path d="M-66 46H66V86H-66z" fill="#efeee4"/><path d="M14 46h52v40H14z" fill="#cbd6c8"/><path d="M-18 86V46h36v40z" fill="#f2bf40" class="lamp"/><path d="M-11 86q2-28 11-39 9 11 11 39z" fill="#ffe9a8" class="lamp"/><path d="M-18 46q1 28-9 40h9zM18 46q-1 28 9 40h-9z" fill="#fffdf5"/><path d="M-80 46 0-12 80 46z" fill="#fffdf5"/><path d="M0-12 80 46H18z" fill="#dbe2d5"/><path d="M0-12-34 46M0-12-6 46M0-12 18 46" stroke="#1f6545" stroke-width="1.600" opacity=".2"/><path d="M0-12v-14" stroke="#fffdf5" stroke-width="3.400" stroke-linecap="round"/><path d="M0-26l17 5-17 5z" fill="#f2bf40" class="flag"/><path d="M-80 46H80v7q-6.700 8-13.300 0-6.700 8-13.300 0-6.700 8-13.400 0-6.700 8-13.300 0-6.700 8-13.300 0-6.700 8-13.400 0-6.700 8-13.300 0-6.700 8-13.300 0-6.700 8-13.400 0-6.700 8-13.300 0-6.700 8-13.300 0-6.700 8-13.400 0z" fill="#1f6545"/>${frise ? `<g fill="none" stroke="#f6f4ee" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${Array.from({ length: 12 }, (_, i) => i % 2 ? `<circle cx="${(-73.3 + i * 13.33).toFixed(1)}" cy="50.500" r="2.300"/>` : `<path d="M${(-76.6 + i * 13.33).toFixed(1)} 53l3.300-5.500 3.300 5.500"/>`).join("")}</g>` : ""}</g>`,
  /* tour de kasbah : murs en fruit, cornes aux angles, frise de losanges */
  tower(x, w, y, b, c, d) { const t = w * .09, z = x + w; return `<path fill="${c}" d="M${x} ${b}L${x + t} ${y}v-9l4 4h${w - 2 * t - 8}l4-4v9L${z} ${b}z"/><path fill="${d}" opacity=".5" d="M${x + w * .7} ${b}L${x + w * .68} ${y - 5}H${z - t - 4}l4-4v9L${z} ${b}z"/><path d="${Array.from({ length: Math.max(2, Math.round((w - 2 * t - 4) / 8)) }, (_, i) => `M${(x + t + 3 + i * 8).toFixed(1)} ${y + 9}l3-5 3 5-3 5z`).join("")}" fill="${d}" opacity=".7"/>`; },
  /* guirlande : anneau, point, tente */
  garland(x1, y1, x2, y2, sag, n, k0 = 0) {
    let o = `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * sag} ${x2} ${y2}" fill="none" stroke="#3a1a06" stroke-width="1.400" opacity=".6"/>`;
    for (let i = 1; i < n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t), k = (i + k0) % 3; o += `<g transform="translate(${x.toFixed(1)} ${(y + 6).toFixed(1)})"><g class="bulb" style="--d:${i + k0}">${k === 0 ? '<circle r="4.200" fill="#ffd873"/>' : k === 1 ? '<circle r="3.800" fill="none" stroke="#fff3d6" stroke-width="2.400"/>' : '<path d="M-4.500 3.600 0-4.400 4.500 3.600z" fill="#ffb648"/>'}</g></g>`; }
    return o;
  },
  trail: "M-10 392C60 368 118 392 186 378S262 356 292 356",
  html(to = 0, from = 0) {
    const c = SKY[Scene.when()], s = Scene.sun(), L = (a, b) => Scene.layer(a, b, 420);
    return Scene.wrap([c.top, c.mid, c.low], `${c.star ? L("s-star", Scene.stars(26, 88, 150, c.star)) : ""}
    ${L("s-sun", Scene.ring(s.x.toFixed(1), s.y.toFixed(1), 38, .12, "#f6f4ee", s.night))}
    ${L("s-far", `<path fill="${c.far}" d="M-20 420V322l40-20 30 14 44-34 36 26 30-20 40 26 36-18 40 24 40-30 44 28 50-24v126z"/>`)}
    ${L("s-pk", `<path fill="${c.m1}" d="M-20 420v-74l44-40 22 14 50-62q6-7 12 0l64 82 20-12 34 40v52zM196 420v-60l34-26 22 14 58-108q7-11 14 0l66 104 40-22v98z"/><path fill="${c.m2}" d="M102 254q4 0 6 4l64 82 20-12 34 40v18h-74l-28-44-18 14 8-36zM317 233q4 0 7 7l66 104 20-10v50h-76l-34-62-20 18 12-56z"/><path fill="${c.sn}" d="M96 258q6-7 12 0l19 24-9 9-8-9-9 13-9-11-10 7-5-9zM310 240q7-11 14 0l19 30-9 10-10-13-8 16-10-13-10 10-5-7z"/><path fill="${c.m2}" opacity=".22" d="M102 254q4 0 6 4l19 24-9 9-8-9-6 8zM317 233q4 0 7 7l19 30-9 10-10-13-5 10z"/>`)}
    ${L("s-mid", `<path fill="${c.h1}" d="M-20 420v-64q74-34 158-14t142-10 130 8v80z"/><path fill="${c.h2}" d="M-20 420v-42q60-30 130-16 70 16 120-2t180-4v64z"/><g transform="translate(60 324)"><path fill="${c.m2}" d="M0 36 2 6V0l3 3h8l3-3v6l2 30zM18 36V18h18v18zM36 36l2-26V4l3 3h7l3-3v6l2 26z"/>${c.win ? `<g fill="#ffd873">${Scene.win(7, 11, 0, 3, 6)}${Scene.win(25, 23, 1, 3, 5)}${Scene.win(43, 14, 2, 3, 6)}</g>` : ""}</g>`)}
    ${L("s-near", `<path fill="${c.ne}" d="M-20 420v-48q90-30 200-12t230-14v74z"/><path d="${Scene.trail}" fill="none" stroke="${c.tr}" stroke-width="3.200" stroke-linecap="round" stroke-dasharray=".1 10.500"/><g class="tent ${to >= 1 ? "lit" : ""}">${Scene.tent(326, 330, .42)}</g>${Scene.walker(Scene.trail, (8 + to * 84).toFixed(1), (8 + from * 84).toFixed(1))}`)}`);
  },
  /* un paysage par onglet */
  tab(name, dir = 1, ax) {
    const L = (c, i) => Scene.layer(c, i, 280, ax), a = dir < 0 ? 100 : 0;
    if (name === "espace") return Scene.wrap(["#0f3b2b", "#1f6545", "#79b394"], `${L("s-star", Scene.stars(13, 34, 110, .75))}${L("s-sun", Scene.ring(352, 156, 11))}
      ${L("s-far", `<path fill="#569a77" d="M-20 280V214l38-22 34 20 40-28 44 32 40-22 44 26 46-50 44 34 34-24 66 46v54z"/><path fill="#42855f" d="M92 184l44 32-16 20-24-22-20 22-18-22zM266 170l44 34-18 24-26-26-16 18-16-12zM18 192l34 20-16 18-18-18z"/>`)}
      ${L("s-mid", `<path fill="#2d7051" d="M-20 280v-54q80-22 160-4t150-10 120 6v62z"/><path d="M34 230l9-15 9 15M58 233l6-10 6 10" stroke="#9fd0b4" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`)}
      ${L("s-near", `<path fill="#174c35" d="M-20 290v-52q96-16 206-4t224-8v64z"/><path d="M-10 254C40 238 92 254 140 244S206 238 262 240" fill="none" stroke="#f2bf40" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 10"/><g class="tent lit">${Scene.tent(286, 160, 1, true)}</g>${Scene.walker("M-10 254C40 238 92 254 140 244S206 238 262 240", 56, a)}`)}`);
    if (name === "evts") { const t = Scene.tower, A = "#8f4817", B = "#9a4f1b", C = "#5f2b0b"; return Scene.wrap(["#43200a", "#a8571a", "#f6be78"], `${L("s-sun", Scene.ring(316, 166, 31, .2, "#ffeccb"))}
      ${L("s-far", '<path fill="#cf8038" d="M-20 280v-62l60-14 78 20 96-26 96 22 100-18v78z"/>')}
      ${L("s-mid", `${t(296, 30, 176, 280, A, C)}${t(150, 26, 206, 280, A, C)}<path fill="${A}" d="M172 280v-50h54v50zM318 280v-58h40v58z"/>${t(222, 26, 200, 280, B, C)}${t(352, 34, 190, 280, B, C)}<path fill="${A}" d="M-20 280v-42h42v42zM248 280v-40h50v40z"/>${t(16, 24, 220, 280, A, C)}<g fill="#ffd873">${[[307, 198], [314, 198], [160, 228], [186, 240], [204, 240], [232, 222], [364, 214], [364, 232], [334, 234], [266, 248], [282, 248], [25, 238]].map((p, i) => Scene.win(p[0], p[1], i)).join("")}</g>`)}
      ${L("s-gar", Scene.garland(28, 213, 163, 199, 13, 8) + Scene.garland(163, 199, 235, 193, 9, 5, 2) + Scene.garland(235, 193, 311, 169, 12, 5, 1) + Scene.garland(311, 169, 369, 183, 8, 4))}
      ${L("s-near", `<path fill="#5a270a" d="M-20 290v-52q100-14 208-2t222-6v60z"/><path d="M-10 251C60 237 120 251 190 243S320 233 404 237" fill="none" stroke="#ffd873" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 10"/>${Scene.walker("M-10 251C60 237 120 251 190 243S320 233 404 237", 34, a)}`)}`); }
    return Scene.wrap(["#351730", "#7a3d6c", "#eab6c4"], `${L("s-star", Scene.stars(12, 34, 110, .7))}${L("s-sun", Scene.ring(300, 164, 25, .18, "#fff3f7"))}
      ${L("s-far", '<path fill="#b87c9f" d="M-20 222V204l46-18 34 14 42-24 50 28 40-18 44 22 52-40 50 34 36-16 36 20v16z"/><path fill="#a06589" d="M102 176l50 28-20 18-26-22-18 14-16-14zM288 168l50 34-18 20h-30l-20-26zM26 186l34 14-16 14-14-10z"/>')}
      ${L("s-water", '<path fill="#935281" d="M-20 222h440v70H-20z"/><g stroke="#fff3f7" stroke-linecap="round" fill="none"><path d="M278 231h44" stroke-width="3.600" opacity=".75" class="rf" style="--d:0"/><path d="M286 239h34" stroke-width="3" opacity=".55" class="rf" style="--d:1"/><path d="M274 247h36" stroke-width="2.600" opacity=".4" class="rf" style="--d:2"/></g><g stroke="#d3a0bf" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M20 236h40M172 238h34M352 238h30M126 248h30M222 250h26"/></g>')}
      ${L("s-near", `<path d="M-20 222H96l9-12 11 28 14-52 13 44 8-8h259" fill="none" stroke="#fbe3ec" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round" opacity=".6"/><path pathLength="1" d="M-20 222H96l9-12 11 28 14-52 13 44 8-8h259" fill="none" stroke="#f2bf40" stroke-width="4.200" stroke-linejoin="round" stroke-linecap="round" class="pulse"/>${Scene.walker("M-20 222H96L105 210 116 238 130 186 143 230 151 222H410", 78, a)}<path fill="#4b2342" d="M-20 280v-18q60-12 130-4t150 6 150-4v20z"/><g stroke="#4b2342" stroke-width="3" stroke-linecap="round" fill="none" class="reed"><path d="M352 264q-2-30 4-54M362 264q2-24 12-42M343 264q-4-16-10-26"/></g>`)}`);
  },
  depth: { "s-star": .5, "s-sun": .52, "s-far": .36, "s-pk": .3, "s-mid": .2, "s-gar": .17, "s-water": .2, "s-near": .08 },
  scroll(root, y) {
    if (REDUCED()) return; const hd = $(".head", root), sc = $(".scene", root); if (!sc) return;
    if (!y && !sc._l) return; const H = hd.offsetHeight; if (!H) return;
    /* hors de l'écran, le paysage s'arrête : ni calcul, ni batterie */
    hd.classList.toggle("off", y > H - 40);
    if (y < 0) { sc.style.transform = `translate3d(0,${y}px,0) scale(${1 - y / Math.max(240, H)})`; return; }
    if (sc.style.transform) sc.style.transform = "";
    if (!sc._l) sc._l = $$(".sc", sc).map((e) => [e, Scene.depth[e.classList[1]] || 0]);
    if (y < H) sc._l.forEach(([e, k]) => { e.style.transform = y ? `translate3d(0,${y * k}px,0)` : ""; });
  },
  /* d'un onglet à l'autre, les plans glissent à des vitesses différentes : le chemin continue */
  slide(root, dir) { if (REDUCED()) return; $$(".sc", root).forEach((e) => { const k = { "s-star": 0, "s-sun": 18, "s-far": 34, "s-mid": 74, "s-gar": 74, "s-water": 60, "s-near": 120 }[e.classList[1]] || 0; if (k) e.animate([{ transform: `translate3d(${dir * k}px,0,0)` }, { transform: "none" }], { duration: 520, easing: EASE }); }); }
};

/* petites scènes animées des tuiles */
/* silhouette pleine, la même que le corps à toucher */
const Person = (c, w = 23) => `<g fill="${c}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><circle cx="110" cy="40" r="28" stroke="none"/><path stroke="none" d="M64 112q2-22 26-22h40q24 0 26 22l-10 64-4 34H78l-4-34z"/><path fill="none" stroke-width="${w}" d="M60 114 46 178 38 236M160 114l14 64 8 58"/><path fill="none" stroke-width="${w + 8}" d="M93 206 90 300 88 392M127 206l3 94 2 92"/></g>`;
const Art = {
  lost: `<svg viewBox="0 0 120 120" class="art a-lost" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="9"/><g class="needle"><path d="M60 26 70 60 60 94 50 60z" fill="currentColor" opacity=".35"/><path d="M60 26 70 60H50z" fill="#f2bf40"/></g><circle cx="60" cy="60" r="5" fill="currentColor"/></svg>`,
  hurt: `<svg viewBox="0 0 220 430" class="art a-hurt" aria-hidden="true">${Person("currentColor")}<circle cx="110" cy="140" r="21" fill="#f2bf40" class="hot"/><circle cx="110" cy="140" r="21" fill="none" stroke="#f2bf40" stroke-width="7" class="hotr"/></svg>`,
  free: `<svg viewBox="0 0 120 120" class="art a-free" aria-hidden="true"><path pathLength="1" class="scrib" d="M18 78c16-40 34-40 30-10s22 24 28-6 26-26 26 6" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle r="7" fill="#f2bf40" class="tip"/></svg>`,
  ok: `<svg viewBox="0 0 120 120" class="art a-ok" aria-hidden="true"><path class="beat" d="M60 98 24 62a22 22 0 0 1 36-24 22 22 0 0 1 36 24z" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/><circle cx="60" cy="62" r="7" fill="#f2bf40" class="beat"/></svg>`,
  /* ornements des écrans : une onde, un radar, des écritures */
  pulse: `<svg viewBox="0 0 120 120" class="art a-pulse" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="20" stroke-width="7"/><circle cx="60" cy="60" r="37" stroke-width="5" opacity=".5"/><circle cx="60" cy="60" r="54" stroke-width="3.500" opacity=".28"/></g><circle cx="60" cy="60" r="9" fill="#f2bf40" class="hot"/></svg>`,
  radar: `<svg viewBox="0 0 120 120" class="art a-radar" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="52" stroke-width="7"/><circle cx="60" cy="60" r="32" stroke-width="3" opacity=".5"/></g><path d="M60 40v40M40 60h40" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="92" cy="34" r="8" fill="#f2bf40"/></svg>`,
  ring: `<svg viewBox="0 0 120 120" class="art a-pulse" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="10"/><circle cx="60" cy="60" r="12" fill="#f2bf40"/></svg>`,
  /* confidentialité : l'anneau devient une serrure, vos données à l'intérieur */
  keep: `<svg viewBox="0 0 120 120" class="art a-pulse" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="9"/><path d="M53 62h14l5 27H48z" fill="currentColor"/><circle cx="60" cy="50" r="15" fill="currentColor"/><circle cx="60" cy="50" r="7" fill="#f2bf40"/></svg>`,
  scripts: `<svg viewBox="0 0 120 120" class="art a-scripts" aria-hidden="true"><g fill="currentColor" font-family="system-ui,sans-serif" font-weight="700" text-anchor="middle"><text x="26" y="42" font-size="34">A</text><text x="66" y="34" font-size="26" opacity=".6">文</text><text x="98" y="52" font-size="32" opacity=".8">ع</text><text x="40" y="84" font-size="30" opacity=".7">あ</text><text x="82" y="96" font-size="34">Я</text><text x="20" y="112" font-size="26" opacity=".5">አ</text></g><g fill="none" stroke="#f2bf40" stroke-width="5"><circle cx="58" cy="62" r="9"/></g><circle cx="58" cy="62" r="2" fill="#f2bf40"/></svg>`,
  /* découverte : ce qui se passe dans chacun des quatre paysages */
  step: [
    `<svg viewBox="0 0 390 420" class="step" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-20 330C90 290 150 170 420 120" fill="none" stroke="#f2bf40" stroke-width="3.500" stroke-dasharray=".1 12" stroke-linecap="round"/><g class="plane"><path d="M0-14 6-2 30 8v6L6 9 4 22l8 6v4L0 29l-12 3v-4l8-6-2-13-24 5V8L-6-2z" fill="#f6f4ee" transform="scale(1.35) rotate(78)"/></g></svg>`,
    `<svg viewBox="0 0 390 420" class="step" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="translate(34 132) scale(1.05)"><rect x="6" y="14" width="190" height="116" rx="20" fill="#2a4f7a" class="c1"/><rect x="6" y="14" width="190" height="116" rx="20" fill="#1f6545" class="c2"/><g class="c3"><rect x="6" y="14" width="190" height="116" rx="20" fill="#fffdf5"/><circle cx="42" cy="50" r="15" fill="none" stroke="#a8571a" stroke-width="6"/><circle cx="42" cy="50" r="4" fill="#f2bf40"/><path d="M72 44h84M72 60h52" stroke="#a8571a" stroke-width="7" stroke-linecap="round"/><path d="M28 104l11-17 11 17M62 104l11-17 11 17M96 104l11-17 11 17M130 104l11-17 11 17" fill="none" stroke="#a8571a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/></g></g></svg>`,
    `<svg viewBox="0 0 390 420" class="step" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="translate(26 158) scale(.62)">${Person("#fbf1f8")}</g><circle cx="94" cy="246" r="13" fill="#f2bf40" class="hot"/><circle cx="94" cy="246" r="13" fill="none" stroke="#f2bf40" stroke-width="4.500" class="hotr"/><g class="bub"><rect x="186" y="150" width="172" height="58" rx="22" fill="#fffdf5"/><path d="M210 172h112M210 187h70" stroke="#7a3d6c" stroke-width="8" stroke-linecap="round"/></g><g class="bub b2"><rect x="186" y="222" width="150" height="58" rx="22" fill="#f2bf40"/><path d="M312 244H214M312 259h-60" stroke="#4b2342" stroke-width="8" stroke-linecap="round"/></g></svg>`,
    ""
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
