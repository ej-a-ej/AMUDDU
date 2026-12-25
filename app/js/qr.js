/* AMUDDU : fabrique un QR code sur le téléphone, sans réseau (ISO 18004, octets, correction M puis L). QR.make(texte) → { n, on(x, y), v } ou null si le texte est trop long. © E.J.A. */
"use strict";
const QR = (() => {
  /* octets de correction par bloc, et nombre de blocs, de la version 1 à la version 40 */
  const EC = { M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28], L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] };
  const BL = { M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49], L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25] };
  /* corps à 256 éléments */
  const E = new Uint8Array(512), G = new Uint8Array(256); for (let i = 0, x = 1; i < 255; i++) { E[i] = E[i + 255] = x; G[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  const mul = (a, b) => a && b ? E[G[a] + G[b]] : 0;
  const gen = (n) => { let p = [1]; for (let i = 0; i < n; i++) { const q = p.concat(0); for (let j = 0; j < p.length; j++) q[j + 1] ^= mul(p[j], E[i]); p = q; } return p.slice(1); };
  const rest = (d, g) => { const r = new Uint8Array(g.length); for (const b of d) { const f = b ^ r[0]; r.copyWithin(0, 1); r[g.length - 1] = 0; for (let i = 0; i < g.length; i++) r[i] ^= mul(g[i], f); } return r; };
  const raw = (v) => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = (v / 7 | 0) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };
  const room = (v, k) => (raw(v) >> 3) - EC[k][v - 1] * BL[k][v - 1];
  const marks = (v) => { if (v < 2) return []; const n = (v / 7 | 0) + 2, s = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, a = [6]; for (let p = v * 4 + 10; a.length < n; p -= s) a.splice(1, 0, p); return a; };
  function build(d, v, k) {
    /* octets utiles, coupés en blocs, chacun avec sa correction, puis entrelacés */
    const nb = BL[k][v - 1], ne = EC[k][v - 1], all = raw(v) >> 3, court = nb - all % nb, len = (all / nb | 0) - ne, g = gen(ne), B = []; let i = 0;
    for (let b = 0; b < nb; b++) { const x = d.slice(i, i += len + (b < court ? 0 : 1)); B.push([x, rest(x, g)]); }
    const out = []; for (let j = 0; j <= len; j++) for (const [x] of B) if (j < x.length) out.push(x[j]); for (let j = 0; j < ne; j++) for (const [, x] of B) out.push(x[j]);
    /* dessin : f garde ce qui ne se masque pas */
    const n = v * 4 + 17, m = new Uint8Array(n * n), f = new Uint8Array(n * n), put = (x, y, on) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y * n + x] = on ? 1 : 0; f[y * n + x] = 1; } };
    for (let t = 0; t < n; t++) { put(6, t, !(t & 1)); put(t, 6, !(t & 1)); }
    for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); put(cx + x, cy + y, r !== 2 && r !== 4); }
    const a = marks(v), z = a.length - 1; a.forEach((cx, p) => a.forEach((cy, q) => { if (p === 0 && q === 0 || p === 0 && q === z || p === z && q === 0) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) put(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const fmt = (mask) => { const w = (k === "L" ? 1 : 0) << 3 | mask; let r = w; for (let t = 0; t < 10; t++) r = r << 1 ^ (r >> 9) * 0x537; const b = (w << 10 | r) ^ 0x5412, on = (t) => b >> t & 1; for (let t = 0; t < 6; t++) put(8, t, on(t)); put(8, 7, on(6)); put(8, 8, on(7)); put(7, 8, on(8)); for (let t = 9; t < 15; t++) put(14 - t, 8, on(t)); for (let t = 0; t < 8; t++) put(n - 1 - t, 8, on(t)); for (let t = 8; t < 15; t++) put(8, n - 15 + t, on(t)); put(8, n - 8, 1); };
    fmt(0); if (v > 6) { let r = v; for (let t = 0; t < 12; t++) r = r << 1 ^ (r >> 11) * 0x1F25; const b = v << 12 | r; for (let t = 0; t < 18; t++) { const x = n - 11 + t % 3, y = t / 3 | 0; put(x, y, b >> t & 1); put(y, x, b >> t & 1); } }
    let p = 0; for (let r = n - 1; r > 0; r -= 2) { if (r === 6) r = 5; for (let t = 0; t < n; t++) for (let c = 0; c < 2; c++) { const x = r - c, y = (r + 1 & 2) ? t : n - 1 - t, o = y * n + x; if (!f[o] && p < out.length * 8) { m[o] = out[p >> 3] >> (7 - (p & 7)) & 1; p++; } } }
    /* le masque qui se lit le mieux */
    const MK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const flip = (q) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y * n + x] && !MK[q](x, y)) m[y * n + x] ^= 1; };
    const cost = () => {
      let s = 0, noir = 0; const line = (at) => { let c = -1, l = 0, h = 0; for (let t = 0; t < n; t++) { const b = at(t); if (b === c) { l++; if (l === 5) s += 3; else if (l > 5) s++; } else { c = b; l = 1; } h = (h << 1 | b) & 0x7FF; if (t > 9 && (h === 0x5D0 || h === 0x05D)) s += 40; } };
      for (let y = 0; y < n; y++) { line((t) => m[y * n + t]); line((t) => m[t * n + y]); }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const b = m[y * n + x]; noir += b; if (x && y && b === m[y * n + x - 1] && b === m[(y - 1) * n + x] && b === m[(y - 1) * n + x - 1]) s += 3; }
      return s + Math.floor(Math.abs(noir * 20 - n * n * 10) / (n * n)) * 10;
    };
    let best = 0, low = Infinity; for (let q = 0; q < 8; q++) { flip(q); fmt(q); const s = cost(); if (s < low) { low = s; best = q; } flip(q); } flip(best); fmt(best);
    return { n, v, k, on: (x, y) => m[y * n + x] === 1 };
  }
  return {
    make(text, max = 40) {
      const u = new TextEncoder().encode(text), need = (v) => Math.ceil((4 + (v < 10 ? 8 : 16) + u.length * 8) / 8);
      const fit = (k) => { for (let v = 1; v <= max; v++) if (need(v) <= room(v, k)) return v; return 0; }, m = fit("M"), k = m && m < 15 ? "M" : "L", v = k === "M" ? m : fit("L"); if (!v) return null;
      const bits = [], add = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }; add(4, 4); add(u.length, v < 10 ? 8 : 16); u.forEach((b) => add(b, 8)); const cap = room(v, k) * 8; add(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
      const d = []; for (let i = 0; i < bits.length; i += 8) d.push(bits.slice(i, i + 8).reduce((a, b) => a << 1 | b, 0)); for (let p = 0xEC; d.length < cap / 8; p ^= 0xFD) d.push(p); return build(d, v, k);
    }
  };
})();
