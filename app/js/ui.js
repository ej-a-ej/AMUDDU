/* AMUDDU iPhone : composants, dessin des écrans, événements. */
"use strict";
const Screens = {}, P = {}, A = {}, I = {};
const TABS = ["home", "parler", "evts", "sante", "espace"];
let TAB = "home";

/* ---------- briques ---------- */
const part = (k, arg) => `<div data-part="${k}"${arg !== undefined ? ` data-arg="${esc(arg)}"` : ""}>${P[k](arg)}</div>`;
const redraw = (...ks) => ks.forEach((k) => $$(`[data-part="${k}"]`).forEach((e) => { e.innerHTML = P[k](e.dataset.arg); UI.after(e); }));
const sec = (title, inner, extra = "") => `<section class="sec">${title ? `<div class="sec-h"><h2>${esc(title)}</h2>${extra}</div>` : ""}${inner}</section>`;
/* un numéro se lit toujours de gauche à droite, même au milieu d'un écran en arabe */
const esn = (x) => /^[+\d][\d\s.()/·-]{2,}$/.test(String(x)) ? `<bdi dir="ltr">${esc(x)}</bdi>` : esc(x);
const group = (...rows) => `<div class="group">${rows.filter(Boolean).join("")}</div>`;
const row = ({ ic, tint, label, sub, val, a, v, chev = true, danger, html, href }) => {
  const tag = href ? "a" : a ? "button" : "div";
  return `<${tag} class="row ${danger ? "danger" : ""}" ${href ? `href="${esc(href)}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ""}` : ""} ${a ? `data-a="${a}"` : ""} ${v !== undefined ? `data-v="${esc(v)}"` : ""}>${ic ? `<i class="tile" style="--c:${tint || "var(--tone)"}">${icon(ic)}</i>` : ""}<span class="row-t"><b>${esn(label)}</b>${sub ? ` <small>${esn(sub)}</small>` : ""}</span>${val !== undefined ? `<em>${esc(val)}</em>` : ""}${html || ""}${(a || href) && chev ? icon("caret-right", "chev") : ""}</${tag}>`;
};
const field = ({ id, label, value = "", ph = "", type = "text", inp, ch, area, mode, cap, dis, dir = "auto" }) => `<label class="field"><span>${esc(label)}</span>${area ? `<textarea id="${id}" rows="${area}" ${inp ? `data-in="${inp}"` : ""} placeholder="${esc(ph)}" dir="${dir}" ${dis ? "disabled" : ""}>${esc(value)}</textarea>` : `<input id="${id}" type="${type}" value="${esc(value)}" ${inp ? `data-in="${inp}"` : ""} ${ch ? `data-ch="${ch}"` : ""} placeholder="${esc(ph)}" ${mode ? `inputmode="${mode}"` : ""} autocapitalize="${cap || "sentences"}" ${type === "text" ? `dir="${dir}"` : ""} ${dis ? "disabled" : ""} enterkeyhint="done">`}${kbBtn(type)}</label>`;
const kbBtn = (type = "text") => Kb.want() && type === "text" ? `<button type="button" class="kb-b" data-a="kb" aria-label="${esc(O(21))}">${icon("keyboard")}</button>` : "";
const toggle = (id, on, a, label, v) => `<button class="switch ${on ? "on" : ""}" role="switch" aria-label="${esc(label)}" aria-checked="${!!on}" id="${id}" data-a="${a}" ${v !== undefined ? `data-v="${esc(v)}"` : ""}><i></i></button>`;
const seg = (a, items, cur) => `<div class="seg" role="tablist" style="--n:${items.length};--i:${Math.max(0, items.findIndex((x) => x[0] === cur))}"><i></i>${items.map(([k, l]) => `<button role="tab" data-a="${a}" data-v="${k}" aria-selected="${k === cur}" class="${k === cur ? "on" : ""}">${l}</button>`).join("")}</div>`;
const chip = (label, on, a, v, extra = "") => `<button class="chip ${on ? "on" : ""}" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}" ${extra}>${label}</button>`;
const empty = (text, btn = "") => `<div class="empty">${Art.empty()}<p>${esc(text)}</p>${btn}</div>`;
const note = (t, ic = "info") => `<p class="note">${icon(ic)}<span>${esc(t)}</span></p>`;
const segSet = (el) => { const s = el.closest(".seg"); if (!s) return; const b = $$("button", s), i = b.indexOf(el); s.style.setProperty("--i", i); b.forEach((x) => { x.classList.toggle("on", x === el); x.setAttribute("aria-selected", x === el); }); };

/* quand le téléphone n'a rien d'autre à faire */
const idle = (f) => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60);

/* ---------- dessin d'un écran ---------- */
/* place prise par un titre : les lettres cyrilliques, grecques et éthiopiennes sont plus larges */
const wide = (t) => Math.round([...t].length * (/[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Ethiopic}\p{Script=Georgian}\p{Script=Armenian}]/u.test(t) ? 1.18 : /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(t) ? 1.8 : 1));
UI.html = (sc, back) => `<div class="bar" style="--tone:${sc.bar || sc.tone || COL.green}"><div class="bar-in">${back ? `<button class="back" data-a="back" aria-label="${esc(T("home"))}">${icon("caret-left")}</button>` : ""}<span class="bar-t" aria-hidden="true">${esc(sc.title)}</span></div></div>
  <div class="scroll" data-scroll><header class="head ${sc.hero ? "hero" : ""} ${sc.cls || ""}">${sc.hero || ""}${sc.art ? `<div class="hd-art" aria-hidden="true">${sc.art}</div>` : ""}<div class="head-in">${sc.kicker ? `<p class="kick">${esc(sc.kicker)}</p>` : ""}<h1 style="--n:${wide(sc.big || sc.title)}">${esc(sc.big || sc.title)}</h1>${sc.sub ? `<p>${esc(sc.sub)}</p>` : ""}${sc.pill || ""}</div></header><div class="body stagger">${sc.body}</div></div>${sc.foot ? `<div class="foot">${sc.foot}</div>` : ""}`;
UI.mount = (el, sc, back, keep) => {
  const old = keep && $(".scroll", el) ? el._y || 0 : 0;
  el.style.setProperty("--tone", sc.tone || COL.green); el.style.setProperty("--bar", sc.bar || sc.tone || COL.green); el.innerHTML = UI.html(sc, back); el.classList.toggle("has-foot", !!sc.foot);
  const s = $(".scroll", el), bar = $(".bar", el), hd = $(".head-in", el), ha = $(".hd-art", el), hero = !!sc.hero; if (old) s.scrollTop = old; let k0 = -1;
  const on = (at) => {
    const y = el._y = typeof at === "number" ? at : s.scrollTop, k = clamp((y - 52) / 26, 0, 1); if (k !== k0) { bar.style.setProperty("--k", k); k0 = k; }
    hd.style.opacity = clamp(1 - y / (hero ? 96 : 62), 0, 1);
    hd.style.transform = y < 0 && !hero ? `translate3d(0,${y * .5}px,0) scale(${1 - y / 1400})` : `translate3d(0,${y * .22}px,0)`;
    if (ha && !REDUCED()) ha.style.transform = `translate3d(0,${y * .34}px,0) rotate(${clamp(y, -120, 260) * .16}deg)`;
    if (hero) Scene.scroll(el, y);
  };
  s.addEventListener("scroll", on, { passive: true }); on(old);
  /* ce qui est sous l'écran se met en page juste après : l'écran s'ouvre plus vite, l'animation reste fluide */
  clearTimeout(el._lz); el.classList.toggle("lazy", !old); if (!old) { const all = () => { clearTimeout(el._lz); el.classList.remove("lazy"); }; el._lz = setTimeout(() => idle(all), 800); ["touchstart", "wheel", "keydown", "scroll"].forEach((k) => s.addEventListener(k, all, { once: true, passive: true })); }
  UI.after(el); sc.after && sc.after(el);
};
UI.draw = (l, keep) => { const sc = Screens[l.name](l.params, l); l.sc = sc; UI.mount(l.el, sc, true, keep); if (keep) l.el.classList.remove("enter"); };
UI.after = (root) => { bindCharts(root); $$("[data-photo]", root).forEach((i) => Photos.url(i.dataset.photo).then((u) => { if (u) { i.src = u; i.classList.add("in"); } })); $$("textarea", root).forEach(grow); };
const grow = (t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 420) + "px"; };
UI.view = (t) => $(`#tabs [data-tab="${t}"]`);
UI.refreshTab = () => { const v = UI.view(TAB); if (v) { v.classList.remove("enter"); UI.mount(v, Screens[TAB]({}), false, true); } };
UI.seen = { home: 1 };
UI.tab = (t, silent) => {
  if (t === TAB && !silent) { const s = $(".scroll", UI.view(t)); s && s.scrollTo({ top: 0, behavior: REDUCED() ? "auto" : "smooth" }); return; }
  const from = UI.view(TAB), i0 = TABS.indexOf(TAB), i1 = TABS.indexOf(t), el = UI.view(t), dir = (i1 > i0 ? 1 : -1) * RS(), first = !UI.seen[t]; TAB = t; UI.seen[t] = 1; Voice.stop();
  el.classList.add("on", "swap"); if (from && from !== el) from.classList.remove("on"); UI.mount(el, Screens[t]({ dir: i1 > i0 ? 1 : -1 }), false, true); el.classList.toggle("enter", first);
  if (from && from !== el) {
    if (!silent && !REDUCED()) {
      Scene.slide(el, dir); const go = (e, x, ms) => e && e.animate([{ transform: `translate3d(${dir * x}px,0,0)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: ms, easing: EASE });
      go($(".head-in", el), 30, 340); if (!first) go($(".body", el), 44, 300);
    }
  }
  if (first && !REDUCED()) $$("[data-count]", el).forEach((b) => { const v = +b.dataset.count; countUp(b, v, +b.dataset.k, v * .6); });
  clearTimeout(UI.tt); UI.tt = setTimeout(() => el.classList.remove("enter", "swap"), 1200); UI.bar(); UI.sync();
};
/* barre d'onglets : la pastille s'étire vers l'onglet touché */
UI.bar = (first) => {
  const b = $("#tabbar"), ic = { home: "house", parler: "chats-circle", evts: "calendar-star", sante: "heartbeat", espace: "user-circle" }, name = { home: T("home"), parler: U("tabTalk"), evts: N(1), sante: N(2), espace: N(0) }, col = { home: COL.green, parler: COL.ochre, evts: COL.blue, sante: COL.plum, espace: COL.green };
  /* nom court, là où le nom entier serait coupé */
  if (LG.code() === "ru") name.espace = "Моё";
  if (!b._l || b._l !== LG.code() + LG.cache.edit || first) { b._l = LG.code() + LG.cache.edit; b.innerHTML = `<i class="blob"></i>` + TABS.map((t) => `<button data-a="tab" data-v="${t}"><span class="ti">${icon(ic[t], "o")}${icon(ic[t] + "-f", "f")}</span><span class="tl">${esc(name[t])}</span></button>`).join(""); UI.b1 = null; idle(UI.fit); }
  const bs = $$("button", b), k = TABS.indexOf(TAB), t = bs[k]; bs.forEach((x, i) => { x.classList.toggle("on", i === k); x.setAttribute("aria-current", i === k ? "page" : "false"); });
  b.style.setProperty("--tone", col[TAB]); const blob = $(".blob", b), go = () => { const l = UI.b1.x, r = UI.b2.x; blob.style.transform = `translate3d(${l}px,0,0)`; blob.style.width = (r - l) + "px"; };
  /* le bord droit arrive parfois après le gauche : chacun redessine la pastille */
  const L = t.offsetLeft, R = L + t.offsetWidth; if (!UI.b1) { UI.b1 = new Spring(L, go); UI.b2 = new Spring(R, go); go(); return; }
  const fwd = L > UI.b1.x; UI.b1.to(L, { d: .82, r: fwd ? .46 : .26 }); UI.b2.to(R, { d: .82, r: fwd ? .26 : .46 });
};
/* cinq noms sur une ligne : cinq cases égales si tout tient ; sinon chaque case prend la largeur de son nom, et s'il le faut toutes les lettres rapetissent d'autant */
UI.fit = () => {
  const b = $("#tabbar"), t = $$(".tl", b), W = b.clientWidth - 10; if (!t.length || W < 50) return; b.classList.remove("prop"); b.style.removeProperty("--tl");
  const w = t.map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().width; }), k = (W - 34) / w.reduce((a, x) => a + x, 0); if (Math.max(...w) + 7 <= W / 5) { UI.w = innerWidth; return; }
  b.classList.add("prop"); if (k < 1) b.style.setProperty("--tl", Math.max(.74, k).toFixed(3)); UI.w = innerWidth; UI.b1 = null; UI.bar();
};
UI.sync = () => { const deep = Nav.stack.some((l) => !l.gone), ong = !!S.get("k2-ong", false); document.body.classList.toggle("deep", deep); document.body.classList.toggle("ong", ong); const top = Nav.top(), tone = (top && !top.gone && (top.sc.bar || top.sc.tone)) || Screens.tones[TAB]; document.documentElement.style.setProperty("--top", tone); const m = $("#tc"); m && m.setAttribute("content", tone); };
UI.all = () => { document.documentElement.lang = pageLang(); document.documentElement.dir = LG.dir(); document.title = "AMUDDU, " + U("tagline").replace(/^./, (c) => c.toLocaleLowerCase(LOCALE[LANG])); if (UI.hold) UI.stale = true; else { TABS.forEach((t) => { const v = UI.view(t); if (t === TAB) UI.mount(v, Screens[t]({}), false, true); else v.innerHTML = ""; }); Nav.stack.forEach((l) => UI.draw(l, true)); $$(".write").forEach((w) => { redraw("pair"); w._again && w._again(); }); } UI.bar(true); $("#sos span").textContent = "SOS"; UI.sync(); };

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
async function setLang(code) {
  const p = LG.packs(), own = p[code] && p[code].perso, base = own ? (LANGS.includes(p[code].base) ? p[code].base : "en") : code;
  await need(base, own ? code : null); if (known(code)) langUsed(code);
  AMU.visit = ""; AMU.own = own ? code : ""; S.set("k2-lg-on", own ? code : null); LANG = base; S.put("medical-traveler-language", LANG); LG.load(); await need(other()); Kb.lang = null; morph(() => UI.all());
}

/* ---------- événements ---------- */
document.addEventListener("click", (e) => {
  if (LG.cache.edit && LangEdit.catch(e)) return;
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const f = A[b.dataset.a]; if (f) { if (b.tagName !== "A") e.preventDefault(); f(b, b.dataset.v, e); }
});
addEventListener("keydown", (e) => { if (e.key === "Tab" || (/^Arrow/.test(e.key) && !e.target.matches("input,textarea,select"))) document.documentElement.classList.add("keys"); }, true);
addEventListener("pointerdown", () => document.documentElement.classList.remove("keys"), true);
/* dix secondes sans un geste : les dessins s'immobilisent, ils repartent au premier contact */
const Calm = { at: 0, wake() { const n = Date.now(); if (n - Calm.at < 600) return; Calm.at = n; clearTimeout(Calm.t); document.body.classList.remove("calm"); Calm.t = setTimeout(() => { Calm.at = 0; document.body.classList.add("calm"); }, 10000); } };
["pointerdown", "scroll", "keydown", "visibilitychange"].forEach((k) => addEventListener(k, Calm.wake, { passive: true, capture: true })); Calm.wake();
document.addEventListener("keydown", (e) => { if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !e.target.matches("input,textarea,select"))) { e.preventDefault(); if (!Layers.list.length) A.find(); } if (e.key === "Escape") { const l = Layers.top(); l ? l.close() : Nav.pop(); } if ((e.key === "Enter" || e.key === " ") && e.target.closest(".zone")) { e.preventDefault(); e.target.closest(".zone").dispatchEvent(new MouseEvent("click", { bubbles: true })); } if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
document.addEventListener("input", (e) => { const t = e.target; if (t.tagName === "TEXTAREA") grow(t); const k = t.dataset.in; if (k && I[k]) I[k](t.value, t); });
document.addEventListener("change", (e) => { const k = e.target.dataset.ch; if (k && I[k]) I[k](e.target.value, e.target); });
document.addEventListener("focusin", (e) => { if (Kb.target && e.target !== Kb.target && e.target.matches("input,textarea")) Kb.open(e.target); });
/* clavier iPhone : l'app se place au-dessus, sans que la page défile */
if (window.visualViewport) { const f = () => { if (Kb.target) return; const k = Math.max(0, appH() - visualViewport.height - visualViewport.pageTop); document.documentElement.style.setProperty("--kb", (k > 80 ? k : 0) + "px"); if (k > 80 && !FRAMED) scrollTo(0, 0); }; visualViewport.addEventListener("resize", f); visualViewport.addEventListener("scroll", f); }
/* la page elle-même ne doit jamais rester décalée après une saisie, une rotation ou un retour dans l'app */
if (navigator.standalone === true) { const top = () => { if (scrollY || scrollX) scrollTo(0, 0); }; for (const n of ["focusout", "orientationchange", "pageshow", "resize"]) addEventListener(n, () => [0, 60, 220, 420].forEach((d) => setTimeout(top, d))); document.addEventListener("visibilitychange", top); }

/* ---------- Android : le bouton Retour referme ce qui est ouvert au lieu de quitter l'app ----------
   Une entrée d'historique par écran ouvert, et une hors de l'accueil. Refermé par sa croix ou d'un geste, l'écran rend la sienne. */
const Retour = {
  n: 0, moi: 0, t: 0, at: () => (history.state && history.state.amu) || 0,
  open: () => (TAB === "home" ? 0 : 1) + Nav.stack.filter((l) => !l.gone).length + Layers.list.filter((l) => !/(^| )(first|gate)( |$)/.test(l.el.className)).length,
  later() { clearTimeout(Retour.t); Retour.t = setTimeout(Retour.sync, 40); },
  sync() {
    if (Retour.moi) return; const n = Retour.open(); while (Retour.n < n) history.pushState({ amu: ++Retour.n }, "");
    /* sans réponse du navigateur, on relit où en est l'historique */
    if (Retour.n > n) { Retour.moi = setTimeout(() => { Retour.moi = 0; Retour.n = Retour.at(); Retour.later(); }, 1500); history.go(n - Retour.n); }
  },
  back() {
    Retour.n = Retour.at(); if (Retour.moi) { clearTimeout(Retour.moi); Retour.moi = 0; return Retour.later(); }
    if (Retour.open() > Retour.n) { const l = Layers.top(); if (l) l.close(); else if (Nav.stack.some((x) => !x.gone)) Nav.pop(); else UI.tab("home"); } Retour.later();
  },
  start() { Retour.n = Retour.at(); [Layers, UI].forEach((o) => { const f = o.sync; o.sync = () => { f(); Retour.later(); }; }); addEventListener("popstate", Retour.back); }
};
if (ANDROID && !FRAMED) Retour.start();

Object.assign(A, {
  back: () => { haptic(); Nav.pop(); },
  tab: (b, v) => { haptic(); UI.tab(v); },
  go: (b, v) => Nav.push(v),
  kb: (b) => { const t = $("input,textarea", b.closest(".field,.ask-f")); if (Kb.target === t) Kb.close(); else if (t) Kb.open(t); },
  say: (b) => { if (Voice.on && b.classList.contains("on")) { if (b.classList.contains("wait")) return; Voice.stop(); b.classList.remove("on"); return; } haptic(); $$("[data-a=say].on").forEach((x) => x.classList.remove("on")); const [t, l] = A.sayText(b), done = () => b.classList.remove("on"), ids = b.dataset.ids; b.classList.add("on"); if (!(ids ? Voice.play(ids.split("+"), l, { text: t, done, again: true, wait: (on) => b.classList.toggle("wait", on) }) : Voice.say(t, l, done))) done(); }
});
A.sayText = (b) => [b.dataset.text || "", b.dataset.lang || LANG];
/* ids : les prises enregistrées de ce texte, s'il y en a */
const sayBtn = (text, lang, cls = "", ids) => ids && ids.length ? `<button class="say ${cls}" data-a="say" data-ids="${ids.join("+")}" data-text="${esc(text)}" data-lang="${lang}" aria-label="${esc(T("readAloud"))}">${eqs}${icon("speaker-high")}</button>` : `<button class="say ${cls}" data-a="say" data-text="${esc(text)}" data-lang="${lang}" aria-label="${esc(T("readAloud"))}"><span class="eq"><i></i><i></i><i></i></span>${icon("speaker-high")}</button>`;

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
