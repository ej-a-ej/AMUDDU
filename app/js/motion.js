/* AMUDDU iPhone : mouvement. Ressorts, navigation, feuilles, plein écran, alertes, menus, toasts.
   Règles : tout part de la valeur affichée, garde la vitesse du doigt, et peut être interrompu. */
"use strict";
const EASE = "cubic-bezier(.23,1,.32,1)", EASE_IO = "cubic-bezier(.77,0,.175,1)", EASE_IOS = "cubic-bezier(.32,.72,0,1)";

/* ---------- ressort (amortissement + réponse, comme UIKit) ---------- */
const Tick = {
  set: new Set(), id: 0, last: 0,
  add(s) { Tick.set.add(s); if (!Tick.id) { Tick.last = performance.now(); Tick.id = requestAnimationFrame(Tick.run); } },
  run(now) {
    /* même durée à 120, 60 ou 15 images par seconde : un téléphone lent saute des images, il ne ralentit pas */
    const dt = Math.min(.12, Math.max(.001, (now - Tick.last) / 1000)); Tick.last = now;
    Tick.set.forEach((s) => s.step(dt));
    Tick.id = Tick.set.size ? requestAnimationFrame(Tick.run) : 0;
  }
};
class Spring {
  constructor(x = 0, on = () => {}, { d = 1, r = .36, eps = .4 } = {}) { this.x = x; this.t = x; this.v = 0; this.on = on; this.eps = eps; this.conf(d, r); }
  conf(d, r) { const w = 2 * Math.PI / r; this.k = w * w; this.c = 2 * d * w; return this; }
  to(t, { v, d, r, done } = {}) {
    if (d || r) this.conf(d || 1, r || .36);
    if (v !== undefined) this.v = v;
    this.t = t; const old = this.done; this.done = done; if (old && old !== done) old(false);
    if (REDUCED()) { this.x = t; this.v = 0; this.on(t); this.done = null; done && done(true); return this; }
    Tick.add(this); return this;
  }
  jump(x) { Tick.set.delete(this); this.x = this.t = x; this.v = 0; this.on(x); return this; }
  hold() { Tick.set.delete(this); return this; }
  step(dt) {
    const n = Math.max(6, Math.ceil(dt / .005)), h = dt / n;
    for (let i = 0; i < n; i++) { this.v += (-this.k * (this.x - this.t) - this.c * this.v) * h; this.x += this.v * h; }
    if (Math.abs(this.x - this.t) < this.eps && Math.abs(this.v) < this.eps * 12) { Tick.set.delete(this); this.x = this.t; this.v = 0; this.on(this.x); const f = this.done; this.done = null; f && f(true); }
    else this.on(this.x);
  }
}
const project = (v, k = .994) => (v / 1000) * k / (1 - k);
const rubber = (o, dim, c = .55) => (o * dim * c) / (dim + c * Math.abs(o));
const RS = () => LG.dir() === "rtl" ? -1 : 1;

/* suivi de vitesse sur les 90 dernières millisecondes */
class Track {
  constructor() { this.p = []; }
  add(x, t = performance.now()) { this.p.push([x, t]); while (this.p.length > 2 && t - this.p[0][1] > 90) this.p.shift(); }
  v() { if (this.p.length < 2) return 0; const a = this.p[0], b = this.p[this.p.length - 1]; return b[1] - a[1] < 4 ? 0 : (b[0] - a[0]) / (b[1] - a[1]) * 1000; }
}

const anim = (el, kf, o = {}) => el.animate(REDUCED() ? [{ opacity: kf[0].opacity ?? 1 }, { opacity: kf[kf.length - 1].opacity ?? 1 }] : kf, { duration: 320, easing: EASE, fill: "both", ...o, ...(REDUCED() ? { duration: 160, delay: 0 } : {}) });

/* mesures prises dans l'app, qui n'est pas collée au bord sur un ordinateur */
const appBox = () => $("#app").getBoundingClientRect(), appW = () => $("#app").offsetWidth;
const rel = (el) => { const r = el.getBoundingClientRect(), a = appBox(); return { top: r.top - a.top, left: r.left - a.left, right: a.right - r.right, bottom: a.bottom - r.bottom, width: r.width, height: r.height, cx: r.left - a.left + r.width / 2, cy: r.top - a.top + r.height / 2 }; };
const insetOf = (q, R) => `inset(${Math.max(0, q.top)}px ${Math.max(0, q.right)}px ${Math.max(0, q.bottom)}px ${Math.max(0, q.left)}px round ${Math.min(R, 60)}px)`;
const FULLCLIP = "inset(0 0 0 0 round 0px)", radius = (el) => parseFloat(getComputedStyle(el).borderRadius) || 22;

/* chiffres qui défilent */
function countUp(el, to, k = 0, from = 0) { const s = new Spring(from, (x) => { el.textContent = fmtN(x, k); }, { r: .9, eps: k ? .02 : .4 }); s.to(to); return s; }

/* éclat de signes tifinagh : anneau, point, tente */
function burst(x, y, colors = ["#f2bf40", "#1f6545", "#a8571a", "#7a3d6c"], n = 16) {
  if (REDUCED()) return;
  const box = document.createElement("div"), o = appBox(); box.className = "burst"; box.style.cssText = `left:${x - o.left}px;top:${y - o.top}px`;
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length], s = 9 + (i % 4) * 4, k = i % 3, e = document.createElement("i"), a = (i / n) * Math.PI * 2 + (i % 2) * .3, R = 60 + (i * 37 % 70);
    e.innerHTML = `<svg width="${s}" height="${s}" viewBox="0 0 20 20" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${k === 0 ? '<circle cx="10" cy="10" r="7"/>' : k === 1 ? `<circle cx="10" cy="10" r="5" fill="${c}"/>` : '<path d="M3 17 10 3l7 14"/>'}</svg>`;
    box.append(e);
    e.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * R}px),calc(-50% + ${Math.sin(a) * R}px)) scale(1) rotate(${i * 40}deg)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * R * 1.15}px),calc(-50% + ${Math.sin(a) * R * 1.15 + 46}px)) scale(.7) rotate(${i * 70}deg)`, opacity: 0 }], { duration: 900 + (i % 5) * 70, easing: EASE, fill: "forwards" });
  }
  $("#fx").append(box); setTimeout(() => box.remove(), 1400);
}
const burstAt = (el, c, n) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, c, n); };

/* retirer une ligne : elle se replie au lieu de disparaître */
async function collapse(el) {
  if (!el) return; const h = el.offsetHeight; el.style.overflow = "hidden";
  await anim(el, [{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0, marginBlock: "0px", paddingBlock: "0px" }], { duration: 260 }).finished.catch(() => {});
}

/* ---------- fond de scène : recule quand une feuille monte ---------- */
const Stage = {
  n: 0,
  set(p) {
    const s = $("#stage"); if (!s) return;
    if (p <= .001) { s.style.transform = s.style.borderRadius = s.style.overflow = ""; $("#veil").style.opacity = 0; $("#veil").style.pointerEvents = "none"; return; }
    if (!REDUCED()) { s.style.borderRadius = "38px"; s.style.overflow = "hidden"; s.style.transform = `translate3d(0,${p * 10}px,0) scale(${1 - p * .065})`; }
    $("#veil").style.opacity = p; $("#veil").style.pointerEvents = "auto";
  }
};

/* ---------- navigation par poussée, avec retour en balayant depuis le bord ---------- */
const Nav = {
  stack: [],
  top: () => Nav.stack[Nav.stack.length - 1],
  under: (l) => { const i = Nav.stack.indexOf(l); return i > 0 ? Nav.stack[i - 1].el : $("#root"); },
  paint(l, p) {
    const s = RS(), u = Nav.under(l); l.p = p;
    l.el.style.transform = p >= 1 ? "" : `translate3d(${s * (1 - p) * 100}%,0,0)`;
    u.style.transform = p <= 0 ? "" : `translate3d(${-s * p * 26}%,0,0)`; u.style.visibility = p >= .999 ? "hidden" : "";
    l.shade.style.opacity = p * .5;
  },
  push(name, params = {}, from) {
    if (Nav.busy) return; Nav.busy = true; setTimeout(() => { Nav.busy = false; }, 260);
    haptic(); document.activeElement && document.activeElement.blur && document.activeElement.blur();
    const shade = document.createElement("div"); shade.className = "shade";
    const el = document.createElement("section"); el.className = "view pushed"; el.setAttribute("role", "region");
    const src = from && from.isConnected && !REDUCED() ? from : null, q = src && rel(src), R = src && radius(src), art0 = src && $(".art", src), qa = art0 && art0.getBoundingClientRect();
    $("#stack").append(shade, el);
    const l = { name, params, el, shade, p: 0, key: from && from.dataset ? { a: from.dataset.a, v: from.dataset.v } : null }; Nav.stack.push(l); UI.draw(l); el.setAttribute("aria-label", $(".head h1", el) ? $(".head h1", el).textContent : name);
    l.spring = new Spring(0, (x) => Nav.paint(l, x / 1000), { r: .42, eps: .8 }); Nav.edge(l);
    const land = () => { const h = $(".head h1", el); if (h && Nav.top() === l && !l.gone && !Layers.list.length) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
    if (!src) { Nav.paint(l, 0); el.classList.add("enter"); l.spring.to(1000, { done: land }); }
    else {
      const u = Nav.under(l), o = { duration: 460, easing: EASE_IOS }; l.spring.x = l.spring.t = 1000; l.p = 1; el.style.transform = "";
      Nav.dive(u, shade, q, o);
      Nav.veil(el, src); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 70 });
      el.animate([{ clipPath: insetOf(q, R) }, { clipPath: FULLCLIP }], o).finished.then(() => { if (!l.gone) Nav.paint(l, 1); land(); }).catch(() => {});
      const hi = $(".head-in", el), bd = $(".body", el), ft = $(".foot", el), hd = $(".hd-art .art", el);
      hi && hi.animate([{ transform: "translate3d(0,22px,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, delay: 110, easing: EASE, fill: "backwards" });
      bd && bd.animate([{ transform: "translate3d(0,70px,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: 90, easing: EASE, fill: "backwards" });
      ft && ft.animate([{ transform: "translate3d(0,60px,0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, delay: 200, easing: EASE, fill: "backwards" });
      if (hd && qa) Nav.fly(hd, qa, o);
    }
    UI.sync(); return l;
  },
  /* on plonge dans la tuile : ce qui l'entoure s'écarte autour d'elle et s'assombrit */
  dive(u, shade, q, o, back) { const c = `${q.left + q.width / 2}px ${q.top + q.height / 2}px`, k = [{ transform: "scale(1)", transformOrigin: c }, { transform: "scale(1.07)", transformOrigin: c }], d = [{ opacity: 0 }, { opacity: .32 }]; u.animate(back ? k.reverse() : k, o); shade.animate(back ? d.reverse() : d, o); },
  /* la couleur de la tuile couvre l'écran au départ et au retour : c'est la tuile qui grandit, pas deux images l'une sur l'autre */
  veil(el, src, back) {
    const c = getComputedStyle(src), v = document.createElement("div"), s = $(".scroll", el) || el; v.className = "zveil"; v.style.cssText = `top:${s.scrollTop}px;background:${c.backgroundImage === "none" ? c.backgroundColor : c.backgroundImage}`; s.append(v);
    v.animate(back ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: back ? 150 : 260, delay: back ? 0 : 60, easing: "ease-out", fill: "both" }).finished.then(() => { if (!back) v.remove(); }).catch(() => {});
  },
  /* le dessin de la tuile vole jusqu'à sa place dans l'écran */
  fly(hd, qa, o, back) { const b = hd.getBoundingClientRect(); if (!b.width) return; hd.parentNode.style.zIndex = 7; if (!back) setTimeout(() => { hd.parentNode.style.zIndex = ""; }, 290); const t = `translate(${qa.left + qa.width / 2 - b.left - b.width / 2}px,${qa.top + qa.height / 2 - b.top - b.height / 2}px) scale(${qa.width / b.width})`, k = [{ transform: t, opacity: 1 }, { transform: "none", opacity: getComputedStyle(hd).opacity }]; hd.animate(back ? k.reverse() : k, o); },
  find(u, k) { return !k || !k.a ? null : $$(`[data-a="${k.a}"]`, u).find((e) => { if (k.v !== undefined && e.dataset.v !== k.v) return false; const q = rel(e); return q.width && q.top > -q.height * .5 && q.bottom > -q.height * .5; }); },
  pop(v) {
    const l = Nav.top(); if (!l || l.gone) return; l.gone = true; Voice.stop(); l.off && l.off();
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
    Nav.stack.pop(); const back = Nav.stack.length ? Nav.top() : null; Nav.stack.push(l);
    if (back) UI.draw(back, true); else UI.refreshTab();
    const u = back ? back.el : $("#root"), end = () => { Nav.stack = Nav.stack.filter((x) => x !== l); l.el.remove(); l.shade.remove(); u.style.transform = u.style.visibility = ""; UI.sync(); const f = Nav.find(u, l.key); f && f.focus && f.focus({ preventScroll: true }); };
    if (v === undefined && l.key && !REDUCED()) {
      u.style.transform = u.style.visibility = ""; const t = Nav.find(u, l.key);
      if (t) {
        const o = { duration: 360, easing: EASE_IOS, fill: "forwards" }, ta = $(".art", t), ha = $(".hd-art .art", l.el); l.shade.style.opacity = 0; $(".scroll", l.el).scrollTop > 40 || (ha && ta && Nav.fly(ha, ta.getBoundingClientRect(), o, true));
        Nav.dive(u, l.shade, rel(t), { duration: 380, easing: EASE_IOS }, true);
        Nav.veil(l.el, t, true); const ft = $(".foot", l.el); ft && ft.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "forwards" });
        l.el.animate([{ clipPath: FULLCLIP }, { clipPath: insetOf(rel(t), radius(t)) }], o); l.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, delay: 270, fill: "both" }).finished.then(end, end); return;
      }
      Nav.paint(l, 1);
    }
    l.spring.to(0, { v, r: .36, done: end });
  },
  home() { while (Nav.stack.length > 1) { const l = Nav.stack.shift(); l.off && l.off(); l.el.remove(); l.shade.remove(); } if (Nav.stack.length) Nav.pop(); },
  edge(l) {
    let on = null; const W = () => appW();
    l.el.addEventListener("touchstart", (e) => { const t = e.touches[0], x = RS() > 0 ? t.clientX : W() - t.clientX; if (e.touches.length === 1 && x < 30 && Nav.top() === l && !l.gone) { on = { x, y: t.clientY, go: false, tr: new Track() }; } }, { passive: true });
    l.el.addEventListener("touchmove", (e) => {
      if (!on) return; const t = e.touches[0], x = RS() > 0 ? t.clientX : W() - t.clientX, dx = x - on.x;
      if (!on.go) { if (Math.abs(t.clientY - on.y) > 12) { on = null; return; } if (dx < 8) return; on.go = true; on.x = x; l.spring.hold(); }
      e.preventDefault(); on.tr.add(x); l.spring.x = 1000 * clamp(1 - (x - on.x) / W(), 0, 1); Nav.paint(l, l.spring.x / 1000);
    }, { passive: false });
    const end = () => { if (!on) return; const o = on; on = null; if (!o.go) return; const v = o.tr.v(), px = (1 - l.spring.x / 1000) * W(); if (px + project(v) > W() * .5) { haptic(); Nav.pop(-v / W() * 1000); } else l.spring.to(1000, { v: -v / W() * 1000 }); };
    l.el.addEventListener("touchend", end); l.el.addEventListener("touchcancel", end);
  }
};

/* ---------- glisser vers le bas pour fermer (feuilles et plein écran) ---------- */
function dragDown(el, { can, start, move, end }) {
  let on = null;
  el.addEventListener("touchstart", (e) => { if (e.touches.length !== 1) { on = null; return; } const t = e.touches[0]; on = { x: t.clientX, y: t.clientY, go: false, tr: new Track(), sc: e.target.closest("[data-scroll]"), no: e.target.closest("canvas,[data-nodrag],input[type=range]") }; }, { passive: true });
  el.addEventListener("touchmove", (e) => {
    if (!on || on.no) return; const t = e.touches[0], dy = t.clientY - on.y, dx = t.clientX - on.x;
    if (!on.go) { if (Math.abs(dx) > Math.abs(dy) + 4) { on.no = true; return; } if (dy < 5) { if (dy < -5) on.no = !!on.sc; return; } if (on.sc && on.sc.scrollTop > 0) { on.no = true; return; } if (can && !can()) { on.no = true; return; } on.go = true; on.y = t.clientY; start && start(); }
    e.preventDefault(); on.tr.add(t.clientY); move(t.clientY - on.y);
  }, { passive: false });
  const fin = () => { if (on && on.go) end(on.tr.v()); on = null; };
  el.addEventListener("touchend", fin); el.addEventListener("touchcancel", fin);
}

const Layers = {
  list: [], top: () => Layers.list[Layers.list.length - 1], closeAll() { [...Layers.list].reverse().forEach((l) => l.close()); },
  sync() { const n = Layers.list.length; $("#stage").inert = n > 0; document.body.classList.toggle("covered", n > 0); Layers.list.forEach((l, i) => { l.el.inert = i < n - 1; }); },
  add(L, from) { L.from = from; Layers.list.push(L); Layers.sync(); L.el.tabIndex = -1; requestAnimationFrame(() => { if (Layers.top() === L && !L.el.contains(document.activeElement)) L.el.focus({ preventScroll: true }); }); },
  out(L) { const i = Layers.list.indexOf(L); if (i < 0) return; Layers.list.splice(i, 1); L.el.inert = true; Layers.sync(); const f = L.from; if (f && f.isConnected && f !== document.body && !f.matches("input,textarea") && !Layers.list.length) f.focus({ preventScroll: true }); }
};

const UI = {
  /* feuille du bas */
  sheet({ title = "", body = "", tone = "", ready, onClose, tall = false, foot = "" }) {
    const opener = document.activeElement;
    const w = document.createElement("div"); w.className = "sheet" + (tall ? " tall" : ""); if (tone) w.style.setProperty("--tone", tone); w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", title);
    w.innerHTML = `<div class="grab"></div><div class="sheet-top"><h2>${esc(title)}</h2><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button></div><div class="sheet-body" data-scroll>${body}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ""}`;
    $("#layers").append(w); document.activeElement && document.activeElement.blur && document.activeElement.blur();
    let H = w.offsetHeight + 40, base = Stage.n; Stage.n++;
    const sp = new Spring(H, (y) => { w.style.transform = `translate3d(0,${y < 0 ? rubber(y, 500) : y}px,0)`; if (!base) Stage.set(clamp(1 - y / H, 0, 1)); else w.style.setProperty("--p", 1); }, { r: .4, d: .92 });
    sp.on(H); let closed = false;
    const L = { el: w, close(v) { if (closed) return; closed = true; Stage.n--; w.contains(document.activeElement) && document.activeElement.blur(); Kb.close(); Layers.out(L); onClose && onClose(); sp.to(H = w.offsetHeight + 60, { v: typeof v === "number" ? v : undefined, d: 1, r: .32, done: () => { w.remove(); if (!Stage.n) Stage.set(0); } }); } };
    Layers.add(L, opener); $("[data-close]", w).onclick = () => { haptic(); L.close(); };
    dragDown(w, { start: () => sp.hold(), move: (d) => { sp.x = d; sp.on(d < 0 ? d : d); }, end: (v) => { if (sp.x + project(v) > H * .42) { haptic(); L.close(v); } else sp.to(0, { v, d: .82 }); } });
    ready && ready(w, L.close); requestAnimationFrame(() => { H = w.offsetHeight + 40; sp.to(0, { d: .88, r: .42 }); });
    return L;
  },
  /* plein écran qui grandit depuis l'élément touché */
  full({ from, body = "", tone = COL.green, cls = "", label = "", ready, onClose }) {
    const opener = document.activeElement, src = from && from.isConnected ? from : null, q = src && rel(src), rad = src && radius(src);
    const w = document.createElement("div"); w.className = "full " + cls; w.style.setProperty("--tone", tone); w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.innerHTML = body; $("#layers").append(w);
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
    const shut = src ? insetOf(q, rad) : `inset(100% 0 0 0 round 40px)`, org = src ? `${q.left + q.width / 2}px ${q.top + q.height / 2}px` : "50% 50%", far = { transform: src ? "scale(1.07)" : "scale(.94)", transformOrigin: org }, near = { transform: "scale(1)", transformOrigin: org };
    Stage.n++; const k = $("#stage"); if (!REDUCED()) k.animate([near, far], { duration: 460, easing: EASE_IOS, fill: "forwards", id: "f" });
    if (REDUCED()) anim(w, [{ opacity: 0 }, { opacity: 1 }]); else { w.animate([{ clipPath: shut }, { clipPath: FULLCLIP }], { duration: 460, easing: EASE_IOS, fill: "both" }).finished.then((a) => { a.cancel(); }).catch(() => {}); if (src) w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 70 }); }
    w.classList.add("enter"); let closed = false; const veil = src && cls !== "sosfull";
    const L = { el: w, close() { if (closed) return; closed = true; Stage.n--; Layers.out(L); Voice.stop(); Kb.close(); onClose && onClose();
      k.getAnimations().filter((a) => a.id === "f").forEach((a) => { if (!Stage.n) { k.animate([far, near], { duration: 360, easing: EASE_IOS }); a.cancel(); } });
      const fr = w.style.transform || "translateY(0)";
      (REDUCED() ? anim(w, [{ opacity: 1 }, { opacity: 0 }]) : L.y > 8 ? w.animate([{ transform: fr, opacity: 1 }, { transform: "translateY(100%)", opacity: 1 }], { duration: 300, easing: EASE_IOS, fill: "both" }) : !src ? w.animate([{ clipPath: FULLCLIP }, { clipPath: shut }], { duration: 340, easing: EASE_IOS, fill: "both" }) : (veil && Nav.veil(w, src, true), w.animate([{ clipPath: FULLCLIP }, { clipPath: shut }], { duration: 360, easing: EASE_IOS, fill: "both" }), w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, delay: 270, fill: "both" }))).finished.finally(() => w.remove()); } };
    const sp = new Spring(0, (y) => { L.y = y; w.style.transform = y > .5 ? `translate3d(0,${y}px,0) scale(${1 - y / 4200})` : ""; w.style.borderRadius = y > .5 ? "44px" : ""; w.style.overflow = y > .5 ? "hidden" : ""; });
    dragDown(w, { can: () => !w.dataset.lock, start: () => sp.hold(), move: (d) => { sp.x = Math.max(0, d); sp.on(sp.x); }, end: (v) => { if (sp.x + project(v) > appH() * .4) { haptic(); L.close(); } else sp.to(0, { v, d: .85 }); } });
    w.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) { haptic(); L.close(); } });
    ready && ready(w, L.close); if (closed) return L; if (veil && !REDUCED()) Nav.veil(w, src); const nm = label || ($("h1,h2,.rt", w) || {}).textContent || "AMUDDU"; w.setAttribute("aria-label", nm); Layers.add(L, opener); return L;
  },
  /* confirmation au centre */
  ask({ title, text = "", ok, danger = false, extra = "", cancel = true, onExtra }) {
    const opener = document.activeElement;
    return new Promise((res) => {
      const w = document.createElement("div"); w.className = "alert"; w.innerHTML = `<div class="alert-box" role="alertdialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}${extra}<div class="alert-btns">${ok ? `<button class="btn ${danger ? "danger" : ""}" data-r="1">${esc(ok)}</button>` : ""}${cancel ? `<button class="btn soft" data-r="0">${esc(cancel !== true ? cancel : ok ? T("cancel") : O(9))}</button>` : ""}</div></div>`;
      $("#layers").append(w); haptic(12); const b = $(".alert-box", w);
      anim(w, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); anim(b, [{ transform: "scale(1.12)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 280 });
      const L = { el: w, close(v) { Layers.out(L); anim(b, [{ transform: "scale(1)" }, { transform: "scale(.96)" }], { duration: 160 }); anim(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).finished.finally(() => w.remove()); res(!!v); } };
      Layers.add(L, opener); w.addEventListener("click", (e) => { const x = e.target.closest("[data-r]"); if (x) L.close(x.dataset.r === "1"); else if (onExtra && e.target.closest("[data-x]")) onExtra(e.target.closest("[data-x]")); else if (e.target === w && cancel) L.close(false); });
    });
  },
  /* menu qui sort de son bouton */
  menu(from, items) {
    const opener = document.activeElement, r = rel(from), w = document.createElement("div"); w.className = "menu-wrap"; items = items.filter(Boolean);
    w.innerHTML = `<div class="menu" role="menu">${items.map((i, n) => `<button role="menuitem" data-i="${n}" class="${i.danger ? "danger" : ""} ${i.on ? "on" : ""}"><span>${esc(i.label)}</span>${i.on ? icon("check") : i.icon ? icon(i.icon) : i.html || ""}</button>`).join("")}</div>`;
    $("#layers").append(w); const m = $(".menu", w), W = m.offsetWidth, H = m.offsetHeight, bas = r.top + r.height, left = clamp(r.cx - W / 2, 12, appW() - W - 12), up = bas + H + 20 > appH() && r.top > H + 20, topY = up ? r.top - H - 8 : Math.max(12, Math.min(bas + 8, appH() - H - 20));
    m.style.left = left + "px"; m.style.top = topY + "px"; m.style.transformOrigin = `${r.cx - left}px ${up ? H : 0}px`; haptic();
    anim(m, [{ transform: "scale(.86)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 240 });
    const L = { el: w, close() { Layers.out(L); anim(m, [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.94)", opacity: 0 }], { duration: 140 }).finished.finally(() => w.remove()); } };
    Layers.add(L, opener); w.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); L.close(); if (b) { haptic(); items[+b.dataset.i].do(); } });
  },
  /* petite pastille en haut, comme la Dynamic Island */
  toast(text, ic = "check", ms = 2600, act) {
    const box = $("#toasts"); $$(".toast", box).forEach((t) => t._out && t._out());
    const t = document.createElement("div"); t.className = "toast"; t.innerHTML = `<b>${icon(ic)}</b><span>${esc(text)}</span>${act ? `<button class="tact">${esc(act.label)}</button>` : ""}`; box.append(t); if (act) $(".tact", t).onclick = (e) => { e.stopPropagation(); act.do(); }; haptic();
    const sp = new Spring(-120, (y) => { t.style.transform = `translate3d(-50%,${y}px,0) scale(${clamp(1 + y / 500, .8, 1)})`; }, { d: .78, r: .42 }); sp.on(-120); sp.to(0);
    let out = false; t._out = () => { if (out) return; out = true; sp.to(-140, { d: 1, r: .3, done: () => t.remove() }); }; let y0 = 0; t.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true }); t.addEventListener("touchmove", (e) => { if (y0 - e.touches[0].clientY > 8) t._out(); }, { passive: true }); t.onclick = t._out; setTimeout(t._out, Math.max(ms, text.length * 55));
  }
};

/* ---------- clavier de l'app : pour les écritures que le téléphone ne connaît pas ---------- */
const Kb = {
  el: null, target: null, lang: null, shift: false,
  layouts() { const o = { ...D.KB }, p = LG.packs(); for (const c in p) if (p[c].kb && p[c].kb.length) o[c] = p[c].kb; return o; },
  names: { hi: "हिन्दी", mr: "मराठी", bn: "বাংলা", ta: "தமிழ்", te: "తెలుగు", ml: "മലയാളം", kn: "ಕನ್ನಡ", gu: "ગુજરાતી" },
  name: (c) => Kb.names[c] || D.LANG_NAMES[c] || (LG.packs()[c] || {}).name || c,
  /* affiché quand la langue active a besoin de lettres en plus, ou si on l'a demandé dans les réglages */
  want: () => { const a = LG.active(); return S.get("k2-app-kb", false) || !!(a && LG.packs()[a].kb && LG.packs()[a].kb.length); },
  open(t) {
    Kb.target = t; Kb.lang = Kb.lang || (Kb.layouts()[S.raw("mt-kb-lang")] ? S.raw("mt-kb-lang") : Kb.layouts()[LG.code()] ? LG.code() : "fr"); t.setAttribute("inputmode", "none"); t.blur(); t.focus({ preventScroll: true });
    if (!Kb.el) { Kb.el = document.createElement("div"); Kb.el.className = "kbd"; Kb.el.setAttribute("data-nodrag", ""); Kb.el.addEventListener("pointerdown", (e) => { e.preventDefault(); const b = e.target.closest("button"); if (b) Kb.press(b); }); $("#app").append(Kb.el); Kb.sp = new Spring(400, (y) => { Kb.el.style.transform = `translate3d(0,${y}px,0)`; }, { r: .36 }); Kb.sp.on(400); }
    Kb.draw(); Kb.sp.to(0); document.documentElement.style.setProperty("--kb", Kb.el.offsetHeight + "px"); setTimeout(() => t.scrollIntoView({ block: "center", behavior: "smooth" }), 120);
  },
  close() { if (Kb.target) { Kb.target.removeAttribute("inputmode"); Kb.target = null; } if (Kb.el) { Kb.sp.to(420); document.documentElement.style.setProperty("--kb", "0px"); } },
  draw() {
    const L = Kb.layouts(), rows = L[Kb.lang] || L.fr, up = (c) => Kb.shift ? c.toLocaleUpperCase() : c, ext = Kb.lang.startsWith("x-") && rows.join("").length < 26 ? D.KB.en.concat(rows) : rows;
    Kb.el.innerHTML = `<div class="kbd-langs" data-scroll>${Object.keys(L).sort((a, b) => (b === LG.code()) - (a === LG.code())).map((c) => `<button data-l="${esc(c)}" class="${c === Kb.lang ? "on" : ""}">${esc(Kb.name(c))}</button>`).join("")}</div>${ext.map((r) => `<div class="kbd-row">${[...new Intl.Segmenter().segment(r)].map((g) => `<button data-k="${esc(up(g.segment))}">${esc(up(g.segment))}</button>`).join("")}</div>`).join("")}<div class="kbd-row"><button data-s class="w ${Kb.shift ? "on" : ""}" aria-label="Shift">${icon("arrow-fat-up")}</button><button data-k=",">,</button><button data-k=" " class="sp" aria-label="Space"></button><button data-k=".">.</button><button data-b class="w" aria-label="Backspace">${icon("backspace")}</button><button data-ok class="w ok">${icon("check")}</button></div>`;
  },
  press(b) {
    haptic(5); const t = Kb.target; if (!t) return; if ("l" in b.dataset) { Kb.lang = b.dataset.l; S.put("mt-kb-lang", Kb.lang); return Kb.draw(); } if ("s" in b.dataset) { Kb.shift = !Kb.shift; return Kb.draw(); } if ("ok" in b.dataset) { t.blur(); return Kb.close(); }
    const a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a; if ("b" in b.dataset) { const cut = a === z ? [...t.value.slice(0, a)].slice(0, -1).join("").length : a; t.setRangeText("", cut, z, "end"); } else { t.setRangeText(b.dataset.k, a, z, "end"); if (Kb.shift) { Kb.shift = false; Kb.draw(); } }
    t.dispatchEvent(new Event("input", { bubbles: true })); t.dispatchEvent(new Event("change", { bubbles: true }));
  }
};
