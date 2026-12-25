/* AMUDDU : écran verrouillé d'urgence. Dessine une image à la taille du téléphone, avec ce que les secours doivent savoir.
   Tout se fait sur le téléphone ; l'image ne part nulle part. © E.J.A. */
"use strict";
/* iPhone d'avant iOS 16 : les coins arrondis se tracent à la main */
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r]; this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath(); };
const Wall = {
  size() { const k = Math.min(3, devicePixelRatio || 2), a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), r = clamp(b / a, 1.7, 2.3); const W = Math.round(clamp(a * k, 1080, 1440)); return [W, Math.round(W * (a > 600 ? 2.16 : r))]; },
  async draw(cv) {
    const [W, H] = Wall.size(), g = cv.getContext("2d"), k = W / 390, h = H / k; cv.width = W; cv.height = H; g.scale(k, k);
    try { await Promise.all(["700", "760"].map((w) => document.fonts.load(w + " 30px Lexend"))); } catch (e) {}
    const F = (w, s) => `${w} ${s}px Lexend, -apple-system, system-ui, sans-serif`, o = other(), l = has(o) ? o : "en", m = Store.me, rtl = dirOf(l) === "rtl", two = l !== LG.mine();
    /* la nuit sur la vallée : le haut reste nu, l'horloge du téléphone s'y pose */
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#050f0b"); sky.addColorStop(.5, "#0b2a20"); sky.addColorStop(1, "#1b5a40"); g.fillStyle = sky; g.fillRect(0, 0, 390, h);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { g.globalAlpha = .25 + rnd() * .6; g.fillStyle = "#fff"; g.beginPath(); g.arc(rnd() * 390, rnd() * h * .62, .5 + rnd() * 1.1, 0, 7); g.fill(); } g.globalAlpha = 1;
    const hill = (c, pts) => { g.fillStyle = c; g.beginPath(); g.moveTo(-5, h + 5); pts.forEach(([x, y]) => g.lineTo(x, h - y)); g.lineTo(395, h + 5); g.fill(); };
    const snow = (x, y, w) => { g.fillStyle = "#e9f2ec"; g.beginPath(); [[0, 0], [w, -w * 1.05], [w * .55, -w * .82], [w * .1, -w * 1.12], [-w * .45, -w * .8], [-w, -w * 1.05]].forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](x + a, h - y - b)); g.fill(); };
    hill("#164a35", [[-5, 84], [34, 98], [84, 134], [128, 100], [176, 88], [236, 106], [292, 148], [340, 108], [395, 92]]); snow(84, 134, 20); snow(292, 148, 23);
    hill("#10392a", [[-5, 74], [60, 86], [130, 66], [210, 82], [300, 70], [395, 88]]); hill("#0a2a1e", [[-5, 42], [80, 55], [180, 37], [290, 53], [395, 41]]);
    g.fillStyle = "#f2bf40"; for (let x = 6; x < 390; x += 10.500) { g.beginPath(); g.arc(x, h - 30 - Math.sin(x / 62) * 9, 1.6, 0, 7); g.fill(); }
    /* la fiche */
    const X = 18, w = 354, R = 34, pad = 20, x0 = rtl ? X + w - pad : X + pad, dx = rtl ? -1 : 1; g.direction = rtl ? "rtl" : "ltr"; g.textAlign = "start"; g.textBaseline = "alphabetic";
    const ic = (n, x, y, z, c) => { g.save(); g.translate(x, y); g.scale(z / 256, z / 256); g.fillStyle = c; for (const p of String(AMU.icons[n] || "").matchAll(/ d="([^"]+)"/g)) g.fill(new Path2D(p[1])); g.restore(); };
    const put = (t, x, y, wt, z, c, mx, min = 11) => { g.fillStyle = c; do { g.font = F(wt, z); if (g.measureText(t).width <= mx) break; z -= .5; } while (z > min); g.fillText(t, x, y, mx); return z; };
    const wrap = (t, mx) => { for (let z = 19; z >= 13; z -= 1) { g.font = F(720, z); if (g.measureText(t).width <= mx) return { z, l: [t] }; if (z > 16) continue; const l = [""]; for (const p of t.match(/[^\s,;、，]*[\s,;、，]*/g).filter(Boolean)) { const a = l[l.length - 1] + p; if (g.measureText(a.trimEnd()).width > mx && l[l.length - 1]) l.push(p); else l[l.length - 1] = a; } if (z === 13 || l.length < 3 && l.every((x) => g.measureText(x.trimEnd()).width <= mx)) return { z, l: l.slice(0, 5).map((x, i) => x.trim() + (i === 4 && l.length > 5 ? "…" : "")) }; } };
    const rows = [["allergie", "warning"], ["traitement", "pill"]].filter(([n]) => m[n]).map(([n, i]) => { const t = wrap(m[n], w - 2 * pad - 40); return [n, i, t, 54 + (t.l.length - 1) * (t.z + 3)]; }), sos = Store.sos().slice(0, 2), nm = Store.sosNames(), ch = 62 + (m.prenom ? 66 : 14) + rows.reduce((a, x) => a + x[3], 0) + (sos.length ? 26 + sos.length * 50 : 0) + 12, top = Math.max(h * .37, h * .82 - ch);
    g.save(); g.shadowColor = "#0008"; g.shadowBlur = 26 * k; g.shadowOffsetY = 10 * k; g.fillStyle = "#fffdf6"; g.beginPath(); g.roundRect(X, top, w, ch, R); g.fill(); g.restore();
    g.fillStyle = "#b3261e"; g.beginPath(); g.roundRect(X, top, w, 48, [R, R, 0, 0]); g.fill(); ic("first-aid-kit", rtl ? x0 - 24 : x0, top + 12, 24, "#fff"); put(Ul("idT", l) + (two ? "  ·  " + U("idT") : ""), x0 + dx * 34, top + 31, 700, 16, "#fff", w - 86);
    let y = top + 48; const blood = !!m.groupe, bw = blood ? 74 : 0;
    if (blood) { const bx = rtl ? X + pad : X + w - pad - 62; g.fillStyle = "#b3261e"; g.beginPath(); g.roundRect(bx, y + 14, 62, 56, 18); g.fill(); g.save(); g.direction = "ltr"; g.textAlign = "center"; put(m.groupe, bx + 31, y + 51, 760, 25, "#fff", 54); g.restore(); }
    if (m.prenom) { put(m.prenom, x0, y + 42, 760, 32, "#13261c", w - 2 * pad - bw); put(`${Tl("parle", l)} ${langOf(LG.code(), l) || LG.name()}${two ? " (" + LG.name() + ")" : ""}`, x0, y + 62, 500, 13.500, "#4d6157", w - 2 * pad - bw); y += 66; } else y += 14;
    rows.forEach(([n, i, t, rh]) => { if (n === "allergie") { g.fillStyle = "#f8dc93"; g.beginPath(); g.roundRect(X + 10, y + 12, w - 20, rh - 6, 16); g.fill(); } ic(i, rtl ? x0 - 24 : x0, y + 24, 24, n === "allergie" ? "#8a4b00" : "#1f6545"); put(Tl(n, l) + (two && norm(T(n)) !== norm(Tl(n, l)) ? " · " + T(n) : ""), x0 + dx * 36, y + 30, 600, 12, "#5a5140", w - 2 * pad - 40); t.l.forEach((x, k) => put(x, x0 + dx * 36, y + 50 + k * (t.z + 3), 720, t.z, "#13261c", w - 2 * pad - 40)); y += rh; });
    if (sos.length) { y += 22; put(Ul("idWarn", l) + (two ? " · " + U("idWarn") : ""), x0, y + 6, 600, 12.500, "#4d6157", w - 2 * pad); y += 6; sos.forEach((n) => { ic("phone", rtl ? x0 - 22 : x0, y + 14, 22, "#2e7d4f"); if (nm[n]) put(nm[n], x0 + dx * 36, y + 20, 600, 13, "#3b4c43", w - 2 * pad - 40); g.save(); g.direction = "ltr"; g.textAlign = rtl ? "right" : "left"; put(n, x0 + dx * 36, y + (nm[n] ? 42 : 34), 740, 20, "#13261c", w - 2 * pad - 40); g.restore(); y += 50; }); }
    return cv;
  },
  open(b) {
    UI.full({ from: b, tone: "#0b2a20", cls: "wallfull", label: U("wlT"), body: `<div class="full-bar"><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button></div><div class="full-scroll" data-scroll><div class="wl stagger"><h1>${esc(U("wlT"))}</h1><div class="wl-p" role="img" aria-label="${esc(U("wlS"))}"><canvas></canvas><div aria-hidden="true"><small>${esc(fmtD(new Date(), { weekday: "short", day: "numeric", month: "long" }))}</small><b>${hm(new Date())}</b></div></div><p>${esc(U("wlHow"))}</p><p class="wl-w">${icon("info")}<span>${esc(U("wlWarn"))}</span></p></div></div><div class="foot"><button class="btn gold" data-save>${icon("image")}<span>${esc(U("wlSave"))}</span></button></div>`, ready: (w) => {
      const c = $("canvas", w), ok = wait(REDUCED() ? 0 : 430).then(() => Wall.draw(c)).then(() => anim(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }));
      $("[data-save]", w).onclick = async (e) => { const k = e.currentTarget; haptic(12); await ok; c.toBlob((f) => { giveFile(f, "AMUDDU-urgence.jpg"); burstAt(k, ["#f2bf40", "#fffdf6"], 16); }, "image/jpeg", .94); };
    } });
  }
};
