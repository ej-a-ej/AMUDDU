/* AMUDDU iPhone : composants, dessin des écrans, événements. */
"use strict";
const Screens = {}, P = {}, A = {}, I = {};
const TABS = ["home", "espace", "evts", "sante"];
let TAB = "home";

/* ---------- briques ---------- */
const part = (k, arg) => `<div data-part="${k}"${arg !== undefined ? ` data-arg="${esc(arg)}"` : ""}>${P[k](arg)}</div>`;
const redraw = (...ks) => ks.forEach((k) => $$(`[data-part="${k}"]`).forEach((e) => { e.innerHTML = P[k](e.dataset.arg); UI.after(e); }));
const sec = (title, inner, extra = "") => `<section class="sec">${title ? `<div class="sec-h"><h2>${esc(title)}</h2>${extra}</div>` : ""}${inner}</section>`;
const group = (...rows) => `<div class="group">${rows.filter(Boolean).join("")}</div>`;
const row = ({ ic, tint, label, sub, val, a, v, chev = true, danger, html, href }) => {
  const tag = href ? "a" : a ? "button" : "div";
  return `<${tag} class="row ${danger ? "danger" : ""}" ${href ? `href="${esc(href)}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ""}` : ""} ${a ? `data-a="${a}"` : ""} ${v !== undefined ? `data-v="${esc(v)}"` : ""}>${ic ? `<i class="tile" style="--c:${tint || "var(--tone)"}">${icon(ic)}</i>` : ""}<span class="row-t"><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${val !== undefined ? `<em>${esc(val)}</em>` : ""}${html || ""}${(a || href) && chev ? icon("caret-right", "chev") : ""}</${tag}>`;
};
const field = ({ id, label, value = "", ph = "", type = "text", inp, ch, area, mode, cap, dis, dir = "auto" }) => `<label class="field"><span>${esc(label)}</span>${area ? `<textarea id="${id}" rows="${area}" ${inp ? `data-in="${inp}"` : ""} placeholder="${esc(ph)}" dir="${dir}" ${dis ? "disabled" : ""}>${esc(value)}</textarea>` : `<input id="${id}" type="${type}" value="${esc(value)}" ${inp ? `data-in="${inp}"` : ""} ${ch ? `data-ch="${ch}"` : ""} placeholder="${esc(ph)}" ${mode ? `inputmode="${mode}"` : ""} autocapitalize="${cap || "sentences"}" ${type === "text" ? `dir="${dir}"` : ""} ${dis ? "disabled" : ""} enterkeyhint="done">`}${kbBtn(type)}</label>`;
const kbBtn = (type = "text") => Kb.want() && type === "text" ? `<button type="button" class="kb-b" data-a="kb" aria-label="${esc(O(21))}">${icon("keyboard")}</button>` : "";
const toggle = (id, on, a, v) => `<button class="switch ${on ? "on" : ""}" role="switch" aria-checked="${!!on}" id="${id}" data-a="${a}" ${v !== undefined ? `data-v="${esc(v)}"` : ""}><i></i></button>`;
const seg = (a, items, cur) => `<div class="seg" role="tablist" style="--n:${items.length};--i:${Math.max(0, items.findIndex((x) => x[0] === cur))}"><i></i>${items.map(([k, l]) => `<button role="tab" data-a="${a}" data-v="${k}" aria-selected="${k === cur}" class="${k === cur ? "on" : ""}">${l}</button>`).join("")}</div>`;
const chip = (label, on, a, v, extra = "") => `<button class="chip ${on ? "on" : ""}" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}" ${extra}>${label}</button>`;
const empty = (text, btn = "") => `<div class="empty">${Art.empty()}<p>${esc(text)}</p>${btn}</div>`;
const note = (t, ic = "info") => `<p class="note">${icon(ic)}<span>${esc(t)}</span></p>`;
const segSet = (el) => { const s = el.closest(".seg"); if (!s) return; const b = $$("button", s), i = b.indexOf(el); s.style.setProperty("--i", i); b.forEach((x) => { x.classList.toggle("on", x === el); x.setAttribute("aria-selected", x === el); }); };

/* ---------- dessin d'un écran ---------- */
UI.html = (sc, back) => `<div class="bar" style="--tone:${sc.tone || COL.green}"><div class="bar-in">${back ? `<button class="back" data-a="back" aria-label="${esc(T("home"))}">${icon("caret-left")}</button>` : ""}<span class="bar-t">${esc(sc.title)}</span></div></div>
  <div class="scroll" data-scroll><header class="head ${sc.cls || ""}">${sc.hero || ""}<div class="head-in">${sc.kicker ? `<p class="kick">${esc(sc.kicker)}</p>` : ""}<h1>${esc(sc.big || sc.title)}</h1>${sc.sub ? `<p>${esc(sc.sub)}</p>` : ""}</div></header><div class="body stagger">${sc.body}</div></div>${sc.foot ? `<div class="foot">${sc.foot}</div>` : ""}`;
UI.mount = (el, sc, back, keep) => {
  const old = keep && $(".scroll", el) ? $(".scroll", el).scrollTop : 0;
  el.style.setProperty("--tone", sc.tone || COL.green); el.innerHTML = UI.html(sc, back); el.classList.toggle("has-foot", !!sc.foot);
  const s = $(".scroll", el), bar = $(".bar", el), hd = $(".head-in", el); s.scrollTop = old;
  const on = () => { const y = s.scrollTop, k = clamp((y - 52) / 26, 0, 1); bar.style.setProperty("--k", k); hd.style.opacity = clamp(1 - y / (sc.hero ? 90 : 62), 0, 1); if (y < 0 && !sc.hero) hd.style.transform = `translate3d(0,${y * .5}px,0) scale(${1 - y / 1400})`; else hd.style.transform = `translate3d(0,${y * .22}px,0)`; if (sc.hero) Scene.scroll(el, y); };
  s.addEventListener("scroll", on, { passive: true }); on(); UI.after(el); sc.after && sc.after(el);
};
UI.draw = (l, keep) => { const sc = Screens[l.name](l.params, l); l.sc = sc; UI.mount(l.el, sc, true, keep); if (keep) l.el.classList.remove("enter"); };
UI.after = (root) => { bindCharts(root); $$("[data-photo]", root).forEach((i) => Photos.url(i.dataset.photo).then((u) => { if (u) { i.src = u; i.classList.add("in"); } })); $$("textarea", root).forEach(grow); };
const grow = (t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 420) + "px"; };
UI.view = (t) => $(`#tabs [data-tab="${t}"]`);
UI.refreshTab = () => { const v = UI.view(TAB); if (v) { v.classList.remove("enter"); UI.mount(v, Screens[TAB]({}), false, true); } };
UI.tab = (t, silent) => {
  if (t === TAB && !silent) { const s = $(".scroll", UI.view(t)); s && s.scrollTo({ top: 0, behavior: "smooth" }); return; }
  const from = UI.view(TAB), i0 = TABS.indexOf(TAB), i1 = TABS.indexOf(t), el = UI.view(t), dir = (i1 > i0 ? 1 : -1) * RS(); TAB = t; Voice.stop();
  UI.mount(el, Screens[t]({}), false, true); el.classList.add("on", "enter");
  if (from && from !== el) { from.classList.remove("on"); if (!silent && !REDUCED()) { el.animate([{ transform: `translate3d(${dir * 34}px,0,0)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: EASE }); } }
  if (!REDUCED()) $$("[data-count]", el).forEach((b) => { const v = +b.dataset.count; countUp(b, v, +b.dataset.k, v * .6); });
  setTimeout(() => el.classList.remove("enter"), 1100); UI.bar();
};
/* barre d'onglets : la pastille s'étire vers l'onglet touché */
UI.bar = (first) => {
  const b = $("#tabbar"), ic = { home: "house", espace: "user-circle", evts: "ticket", sante: "heartbeat" }, name = { home: T("home"), espace: N(0), evts: N(1), sante: N(2) }, col = { home: COL.green, espace: COL.green, evts: COL.ochre, sante: COL.plum };
  if (!b._l || b._l !== LG.code() + LG.cache.edit || first) { b._l = LG.code() + LG.cache.edit; b.innerHTML = `<i class="blob"></i>` + TABS.map((t) => `<button data-a="tab" data-v="${t}"><span class="ti">${icon(ic[t], "o")}${icon(ic[t] + "-f", "f")}</span><span class="tl">${esc(name[t])}</span></button>`).join(""); UI.b1 = null; }
  const bs = $$("button", b), k = TABS.indexOf(TAB), t = bs[k]; bs.forEach((x, i) => { x.classList.toggle("on", i === k); x.setAttribute("aria-current", i === k ? "page" : "false"); });
  b.style.setProperty("--tone", col[TAB]); const blob = $(".blob", b), go = () => { const l = UI.b1.x, r = UI.b2.x; blob.style.transform = `translate3d(${l}px,0,0)`; blob.style.width = (r - l) + "px"; };
  const L = t.offsetLeft, R = L + t.offsetWidth; if (!UI.b1) { UI.b1 = new Spring(L, go); UI.b2 = new Spring(R, () => {}); go(); return; }
  const fwd = L > UI.b1.x; UI.b1.to(L, { d: .82, r: fwd ? .46 : .26 }); UI.b2.to(R, { d: .82, r: fwd ? .26 : .46 });
};
UI.sync = () => { const deep = Nav.stack.some((l) => !l.gone), ong = !!S.get("k2-ong", false); document.body.classList.toggle("deep", deep); document.body.classList.toggle("ong", ong); const tone = (Nav.top() && !Nav.top().gone && Nav.top().sc.tone) || Screens.tones[TAB]; document.documentElement.style.setProperty("--top", tone); const m = $("#tc"); m && m.setAttribute("content", tone); };
UI.all = () => { document.documentElement.lang = LANG; document.documentElement.dir = LG.dir(); TABS.forEach((t) => { const v = UI.view(t); if (t === TAB) UI.mount(v, Screens[t]({}), false, true); else v.innerHTML = ""; }); Nav.stack.forEach((l) => UI.draw(l, true)); UI.bar(true); $("#sos span").textContent = "SOS"; UI.sync(); };

/* transitions globales : langue (fondu) et thème (cercle) */
function morph(fn, at) {
  if (!document.startViewTransition || REDUCED()) return fn();
  const v = document.startViewTransition(fn);
  if (at) { const r = at.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, appH() - y)); document.documentElement.classList.add("vt-circle"); v.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 560, easing: EASE_IO, pseudoElement: "::view-transition-new(root)" })).catch(() => {}); v.finished.finally(() => document.documentElement.classList.remove("vt-circle")); }
}
const Theme = {
  get: () => { const t = S.raw("mt-theme"); return t === "dark" || t === "light" ? t : "auto"; },
  dark: () => Theme.get() === "dark" || (Theme.get() === "auto" && matchMedia("(prefers-color-scheme: dark)").matches),
  apply() { document.documentElement.dataset.theme = Theme.dark() ? "dark" : "light"; },
  set(t, at) { morph(() => { if (t === "auto") S.del("mt-theme"); else S.put("mt-theme", t); Theme.apply(); }, at); }
};
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", Theme.apply);
function setLang(code) {
  const p = LG.packs(); if (p[code] && p[code].perso) { S.set("k2-lg-on", code); LANG = LANGS.includes(p[code].base) ? p[code].base : "en"; } else { S.set("k2-lg-on", null); LANG = code; }
  S.put("medical-traveler-language", LANG); LG.load(); Kb.lang = null; morph(() => UI.all());
}

/* ---------- événements ---------- */
document.addEventListener("click", (e) => {
  if (LG.cache.edit && LangEdit.catch(e)) return;
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const f = A[b.dataset.a]; if (f) { if (b.tagName !== "A") e.preventDefault(); f(b, b.dataset.v, e); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const l = Layers.top(); l ? l.close() : Nav.pop(); } if ((e.key === "Enter" || e.key === " ") && e.target.closest(".zone")) { e.preventDefault(); e.target.closest(".zone").dispatchEvent(new MouseEvent("click", { bubbles: true })); } if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
document.addEventListener("input", (e) => { const t = e.target; if (t.tagName === "TEXTAREA") grow(t); const k = t.dataset.in; if (k && I[k]) I[k](t.value, t); });
document.addEventListener("change", (e) => { const k = e.target.dataset.ch; if (k && I[k]) I[k](e.target.value, e.target); });
document.addEventListener("focusin", (e) => { if (Kb.target && e.target !== Kb.target && e.target.matches("input,textarea")) Kb.open(e.target); });
/* clavier iPhone : l'app se place au-dessus, sans que la page défile */
if (window.visualViewport) { const f = () => { if (Kb.target) return; const k = Math.max(0, appH() - visualViewport.height - visualViewport.pageTop); document.documentElement.style.setProperty("--kb", (k > 80 ? k : 0) + "px"); if (k > 80 && !FRAMED) scrollTo(0, 0); }; visualViewport.addEventListener("resize", f); visualViewport.addEventListener("scroll", f); }
/* la page elle-même ne doit jamais rester décalée après une saisie, une rotation ou un retour dans l'app */
if (navigator.standalone === true) { const top = () => { if (scrollY || scrollX) scrollTo(0, 0); }; for (const n of ["focusout", "orientationchange", "pageshow", "resize"]) addEventListener(n, () => [0, 60, 220, 420].forEach((d) => setTimeout(top, d))); document.addEventListener("visibilitychange", top); }

Object.assign(A, {
  back: () => { haptic(); Nav.pop(); },
  tab: (b, v) => { haptic(); UI.tab(v); },
  go: (b, v) => Nav.push(v),
  kb: (b) => { const t = $("input,textarea", b.closest(".field,.ask-f")); if (Kb.target === t) Kb.close(); else if (t) Kb.open(t); },
  say: (b) => { if (Voice.on && b.classList.contains("on")) { Voice.stop(); b.classList.remove("on"); return; } haptic(); $$("[data-a=say].on").forEach((x) => x.classList.remove("on")); const [t, l] = A.sayText(b); if (Voice.say(t, l, () => b.classList.remove("on"))) b.classList.add("on"); }
});
A.sayText = (b) => [b.dataset.text || "", b.dataset.lang || LANG];
const sayBtn = (text, lang, cls = "") => `<button class="say ${cls}" data-a="say" data-text="${esc(text)}" data-lang="${lang}" aria-label="${esc(T("readAloud"))}"><span class="eq"><i></i><i></i><i></i></span>${icon("speaker-high")}</button>`;

/* ---------- corriger les textes : on touche un mot, on le réécrit ---------- */
const LangEdit = {
  start() { LG.cache.edit = true; Layers.closeAll(); UI.all(); document.body.classList.add("lg-edit"); $("#lgbar").innerHTML = `<span>${esc(T("lgBanner"))}</span><button class="btn small">${esc(T("lgDone"))}</button>`; $("#lgbar button").onclick = LangEdit.stop; },
  stop() { LG.cache.edit = false; document.body.classList.remove("lg-edit"); UI.all(); },
  catch(e) {
    if (e.target.closest("#lgbar,.alert,.kbd,.back,#tabbar")) return false; e.preventDefault(); e.stopPropagation();
    let n = null; const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null; if (r && r.startContainer.nodeType === 3) n = r.startContainer; const s = n ? n.data.trim() : (e.target.closest("button,a,p,h1,h2,b,span") || e.target).textContent.trim(), o = LG.cache.rev.get(s);
    if (!o) return true; LangEdit.one(o, s); return true;
  },
  async one(orig, cur) {
    const extra = `<p class="mut">${esc(T("lgOrig"))} ${esc(orig)}</p><div class="ask-f"><textarea id="lgNew" rows="3" dir="auto">${esc(cur)}</textarea>${kbBtn()}</div><button class="btn plain" data-x>${esc(T("lgBack"))}</button>`, p = UI.ask({ title: T("lgEditT"), extra, ok: T("lgSave"), onExtra: () => { $("#lgNew").value = orig; } }), t = $("#lgNew"); let v = cur; t.oninput = () => { v = t.value; }; const box = $("#lgNew").closest(".alert"); box.addEventListener("click", () => { v = t.value; }, true); if (!(await p)) return; LangEdit.set(orig, v);
  },
  set(orig, v) { const c = LG.code(), all = LG.stored(), pk = LG.packs()[c]; all[c] = all[c] || { name: pk ? pk.name : D.LANG_NAMES[c] || c, base: pk ? pk.base : c, map: {} }; all[c].map = all[c].map || {}; v = String(v || "").trim(); if (!v || v === orig) delete all[c].map[orig]; else all[c].map[orig] = v; S.set("k2-lg-packs", all); const ed = LG.cache.edit; LG.load(); LG.cache.edit = ed; UI.all(); }
};
