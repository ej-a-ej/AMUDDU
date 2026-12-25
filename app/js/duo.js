/* AMUDDU : face à face. Le téléphone est posé entre deux personnes : chacune lit et répond de son côté, dans sa langue, sans réseau.
   Les phrases sont dans js/lang/, clé « duo », toujours dans le même ordre. © E.J.A. */
"use strict";
/* à chaque question ses réponses : une phrase (nombre), une direction (w), des minutes (m), un moment (W), un chiffre */
const DS = { yn: [3, 4, 44, "w4", 43, 52], ack: [43, 1, 167, 44, 45, 3, 4], way: ["w0", "w1", "w2", "w3", 45, 46, 47, 48, "m5", "m10", "m20", "w4"], far: [47, 48, "m5", "m10", "m20", "w4"], hi: [0, 53, 1, 159, 3, 4, 7], bye: [8, 64, 1], well: [54, 1, 53, 151], name: [56, 62, 57], name2: [62, 56, 57], from: [58, 59, 60], when: ["W62", "W63", "W64", "W66", "W67", "W68", "W69", "W71", "w4"], meal: [171, 172, "w4"], need: [3, 65, 36, 77, 35, 4] };
/* monnaie du pays où se trouve le téléphone */
const DM = Object.fromEntries("EUR FR BE ES IT DE PT NL LU AT GR IE|XOF SN CI ML TG BJ BF NE|XAF CM GA|CHF CH|GBP GB|MAD MA|DZD DZ|TND TN|TRY TR|CNY CN|KES KE|TZS TZ|USD US|CAD CA|MXN MX|BRL BR|ARS AR|COP CO|JPY JP|INR IN|PKR PK|IRR IR|RUB RU|UAH UA|ETB ET|EGP EG|SAR SA|AED AE|NGN NG|GHS GH|ZAR ZA|MGA MG|MRU MR|HKD HK".split("|").flatMap((x) => { const [c, ...p] = x.split(" "); return p.map((k) => [k, c]); }));
const Duo = {
  /* pendant un temps mort : les deux alphabets sont mis en forme une première fois, l'ouverture n'attend plus */
  warm() { const e = document.createElement("div"); e.className = "ffwarm"; e.setAttribute("aria-hidden", "true"); e.innerHTML = [LG.mine(), other()].map((x) => `<div lang="${tagOf(x)}"><p class="ffx" style="--z:3"><b>${esc(Say.text(0, x))}</b></p>${Say.d(x).p.slice(0, 60).map((t) => `<p class="fc"><span>${esc(t)}</span></p>`).join("")}</div>`).join(""); document.body.append(e); e.offsetHeight; e.remove(); },
  ask: (x) => typeof x === "number" ? PLAN.dq[x] || "ack" : x && x.s !== undefined ? ["way", "way", "yn", "yn", "ack", "yn", "price", "ack"][x.s] : "ack",
  size(t, l) { const n = [...t].length * (/^(zh|ja|ko)$/.test(l) ? 1.9 : /^(am|x-tir|ta|ka|x-shi-tfng)$/.test(l) ? 1.18 : 1); return n < 9 ? 3.3 : n < 16 ? 2.6 : n < 28 ? 2.05 : n < 70 ? 1.62 : 1.34; },
  /* x0 : la phrase déjà choisie dans « Parler », donnée dès l'ouverture */
  open(b, x0) {
    const L = [LG.mine(), other()], tab = [{ k: "cat", i: 0 }, { k: "cat", i: 0 }], ans = [null, null], comp = [null, null]; let cur = { x: 0, by: 0 }, voice = S.get("k2-ff-voice", true), flat = S.get("k2-ff-flat", false), cy = DM[country()] || "USD", board = null, fin = false;
    UI.full({ from: b, tone: "#0f4636", cls: "ff", label: U("ffT"), onClose: () => { fin = true; Voice.stop(); }, body: `<section class="ffh them" data-s="1"></section><section class="ffh me" data-s="0"></section><div class="ffr" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#0f4636"/><circle class="rg" cx="32" cy="32" r="17.500" fill="none" stroke="#f6f4ee" stroke-width="5"/><circle class="dt" cx="32" cy="32" r="5.200" fill="#f2bf40"/></svg></div>`, ready(w, close) {
      w.dataset.lock = "1"; w.classList.toggle("flat", flat);
      const H = [$(".me", w), $(".them", w)], at = (s, q) => $(q, H[s]);
      /* la touche choisie s'ouvre et dit son nom ; les autres restent des dessins */
      const cats = (s) => { const l = L[s], t = tab[s], B = (k, i, ic, n, on) => `<button data-t="${k}${i}" class="${on ? "on" : ""}" aria-pressed="${!!on}" aria-label="${esc(n)}">${icon(ic)}${on ? `<b>${esc(n)}</b>` : ""}</button>`; return (ans[s] ? B("ans", "", "chat-circle-dots", Ul("answers", l), t.k === "ans") : "") + B("cat", 0, PLAN.rayons[0][0], shelfName(0, l), t.k === "cat" && t.i === 0) + B("comp", "", "plus", Ul("compT", l), t.k === "comp") + PLAN.rayons.map((x, i) => i && x[1].some(ok) ? B("cat", i, x[0], shelfName(i, l), t.k === "cat" && t.i === i) : "").join("") + B("price", "", "tag", Ul("ffNum", l), t.k === "price" || t.k === "time") + B("draw", "", "pencil-line", Ul("ffDraw", l), false); };
      const ok = (x) => Say.both(x, L[0], L[1]);
      const chip = (s) => (x, i) => `<button class="fc" data-x="${i}" style="--i:${Math.min(i, 9)}">${icon(Say.icon(x))}<span>${esc(Say.text(x, L[s], !s))}</span></button>`;
      const list = (s) => (tab[s].k === "ans" ? DS[ans[s]] : tab[s].k === "cat" ? PLAN.rayons[tab[s].i][1] : tab[s].k === "comp" && comp[s] !== null ? PLAN.debuts[comp[s]][1].map((w) => ({ s: comp[s], w })) : []).filter(ok);
      const unit = (c, l) => c ? (new Intl.NumberFormat(locOf(l) + "-u-nu-latn", { style: "currency", currency: c }).formatToParts(1).find((p) => p.type === "currency") || {}).value || c : "123";
      /* une longue phrase rapetisse jusqu'à tenir entre la ligne et les touches */
      const fit = (e) => { const m = e.parentNode.clientHeight, c = e.classList, put = (k, on) => c.contains(k) !== on && c.toggle(k, on); let z = +e.dataset.z; if (+e.style.getPropertyValue("--z") !== z) e.style.setProperty("--z", z); put("tight", m < 96); put("gone", m < 34); for (let i = 0; i < 7 && m > 20 && e.offsetHeight > m; i++) e.style.setProperty("--z", z *= .88); return e; };
      const tray = (s, still, first) => {
        if (tab[s].k === "cat" && !list(s).length) tab[s] = { k: "cat", i: 0 }; const t = tab[s], l = L[s], z = at(s, ".fft"); let h = ""; z._x = list(s);
        if (t.k === "lang") h = `<div class="ffp ffla" data-scroll role="radiogroup">${langOrder(l).map((x, i) => `<button class="fc ln" role="radio" aria-checked="${x === l}" data-l="${x}" lang="${tagOf(x)}" style="--i:${Math.min(i, 9)}"><span>${esc(nameOf(x))}</span></button>`).join("")}</div>`;
        else if (t.k === "comp" && comp[s] === null) h = `<div class="ffp" data-scroll-x>${PLAN.debuts.map(([ic], i) => Say.d(l).s[i] && Say.d(L[1 - s]).s[i] ? `<button class="fc" data-c="${i}" style="--i:${i}">${icon(ic)}<span>${esc(nb(Say.d(l).s[i], l))}</span></button>` : "").join("")}</div>`;
        else if (t.k === "comp") h = `<div class="ffp" data-scroll-x><button class="fc bk" data-c="" aria-label="${esc(Tl("cancel", l))}">${icon("arrow-left")}</button>${list(s).map((x, i) => `<button class="fc wd" data-x="${i}" style="--i:${Math.min(i, 9)}">${icon(Say.icon(x))}<span>${esc(Say.d(l).w[x.w])}</span></button>`).join("")}</div>`;
        else if (t.k === "price") h = `<div class="ffk" dir="ltr"><button class="un" data-u>${esc(unit(cy, l))}</button>${["1", "2", "3", "4", "5", "<", "6", "7", "8", "9", "0", "."].map((k) => `<button data-k="${k}" ${k === "<" ? `aria-label="${esc(Tl("cancel", l))}"` : ""}>${k === "<" ? icon("backspace") : k === "." ? "," : k}</button>`).join("")}<button class="ck" data-u="time" aria-label="${esc(Ul("ffNum", l))}">${icon("clock")}</button></div>`;
        else if (t.k === "time") { const x = cur.by === s && cur.x.h !== undefined ? cur.x : {}; h = `<div class="ffk hr" dir="ltr"><button class="un" data-u="price" aria-label="${esc(Ul("ffNum", l))}">${icon("tag")}</button><div data-scroll-x>${Array.from({ length: 24 }, (_, n) => `<button data-h="${n}" class="${x.h === n ? "on" : ""}">${n}</button>`).join("")}</div><div data-scroll-x>${Array.from({ length: 12 }, (_, n) => `<button data-m="${n * 5}" class="${x.m === n * 5 ? "on" : ""}">${String(n * 5).padStart(2, "0")}</button>`).join("")}</div></div>`; }
        else h = `<div class="ffp" data-scroll-x>${list(s).map(chip(s)).join("")}</div>`;
        const cx = $(".ffc", z), sx = cx ? cx.scrollLeft : 0; z.innerHTML = h + `<div class="ffc" dir="ltr" data-scroll-x>${cats(s)}</div>`; z.classList.toggle("still", !!still); z.classList.toggle("tall", t.k === "lang"); const c1 = $(".ffc", z), on = $(".on", c1); c1.scrollLeft = sx; if (on) { const l0 = on.offsetLeft - c1.offsetLeft, w0 = c1.clientWidth, tx = l0 - (w0 - on.offsetWidth) / 2; if (first || Math.abs(tx - sx) > w0 * .3) c1.scrollLeft = tx; }
        const hs = $(".hr [data-h]", z); if (hs) { const n = cur.x.h !== undefined ? cur.x.h : new Date().getHours(), e = $(`[data-h="${n}"]`, z); e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.offsetLeft - 120; }
        first || $$(".ffm>.ffx", H[s]).forEach((e) => { if (e.style.position !== "absolute") fit(e); });
      };
      const bar = (s) => { const l = L[s], pill = `<button class="ffl" data-lang aria-label="${esc(nameOf(l))}">${esc(nameOf(l))}${icon("caret-down")}</button>`; return s ? `<div>${pill}</div><div><button class="round" data-rep aria-label="${esc(Tl("readAloud", l))}">${icon("speaker-high")}</button></div>` : `<div><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button>${pill}</div><div><button class="round" data-flat aria-pressed="${flat}" aria-label="${esc(U("ffFlip"))}">${icon("device-rotate")}</button><button class="round" data-voice aria-pressed="${voice}" aria-label="${esc(U("ffVoice"))}">${icon(voice ? "speaker-high" : "speaker-slash")}</button></div>`; };
      const word = (s) => { const t = Say.text(cur.x, L[s], !cur.by) || Say.text(cur.x, (D.LG_BUILT[L[s]] || {}).base || "en", !cur.by), e = document.createElement("div"), sent = cur.by === s; e.className = "ffx" + (sent ? " sent" : ""); e.dataset.z = Duo.size(t, L[s]); e.style.setProperty("--z", e.dataset.z); e.innerHTML = `${icon(Say.icon(cur.x))}<b dir="auto">${esc(t)}</b>`; return e; };
      const half = (s, first) => { const h = H[s]; h.lang = tagOf(L[s]); h.dir = dirOf(L[s]); h.innerHTML = `<div class="ffb">${bar(s)}</div><div class="ffm" ${s ? "" : 'aria-live="polite"'}></div><div class="fft"></div>`; tray(s, false, true); const e = word(s); at(s, ".ffm").append(e); first || fit(e); };
      /* la phrase part de la touche, passe la ligne d'horizon et ressort de l'autre côté dans l'autre langue */
      const cross = (s, from) => {
        const o = 1 - s, still = REDUCED();
        const box = (e) => ({ x: e.offsetLeft - (e.parentNode.matches("[data-scroll-x]") ? e.parentNode.scrollLeft : 0), y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }), up = (k) => flat && k ? 1 : -1, off = (k, r) => up(k) < 0 ? -(r.y + r.h + 8) : H[k].offsetHeight - r.y + 8;
        const src = from && from.isConnected && box(from); [s, o].forEach((k) => $$(".ffx", at(k, ".ffm")).forEach((e) => { if (still) { e.remove(); return; } e.style.position = "absolute"; e.animate([{ opacity: 1 }, { opacity: 0, transform: `translateY(${up(k) * 22}px)` }], { duration: 130, easing: "ease-out", fill: "forwards" }).finished.catch(() => {}).finally(() => e.remove()); }));
        const a = word(s), z = word(o); at(s, ".ffm").append(a); at(o, ".ffm").append(z); fit(a); fit(z); if (still) { [a, z].forEach((e) => anim(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 })); return; }
        const ra = box(a), rz = box(z); /* elle se pose, s'élance (son double passe la ligne), puis revient en rappel, plus petite */
        a.animate([{ transform: src ? `translate(${src.x + src.w / 2 - ra.x - ra.w / 2}px,${src.y + src.h / 2 - ra.y - ra.h / 2}px) scale(.6)` : "scale(.9)", opacity: src ? .4 : 0, easing: EASE }, { transform: "none", opacity: 1, offset: .24 }, { transform: "none", opacity: 0, offset: .245 }, { transform: "scale(.94)", opacity: 0, offset: .66, easing: EASE }, { transform: "none", opacity: .92 }], { duration: 900 });
        const g = a.cloneNode(true); g.className = "ffx sent ghost"; g.setAttribute("aria-hidden", "true"); g.style.cssText += `;left:${ra.x - 2}px;top:${ra.y}px;width:${ra.w + 4}px;height:${ra.h}px`; H[s].append(g);
        g.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${off(s, ra)}px) scale(1.42)`, opacity: 1 }], { duration: 310, delay: 214, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }).finished.catch(() => {}).finally(() => g.remove());
        z.animate([{ transform: `translateY(${off(o, rz)}px) scale(.72)` }, { transform: "none" }], { duration: 560, delay: 400, easing: "cubic-bezier(.12,.7,.18,1.04)", fill: "backwards" });
        const d = s ? 1 : -1; $(".dt", w).animate([{ transform: "none" }, { transform: `translateY(${d * 11}px) scale(1.25)`, offset: .45 }, { transform: "none" }], { duration: 760, delay: 170, easing: EASE_IO }); $(".rg", w).animate([{ strokeWidth: "5px" }, { strokeWidth: "9px", offset: .4 }, { strokeWidth: "5px" }], { duration: 620, delay: 240, easing: EASE_IO }); setTimeout(() => haptic(10), 430);
      };
      const speak = (s, again) => fin || Say.voice(cur.x, L[s], { again, quiet: !again, nom: !cur.by });
      const send = (s, x, from) => {
        const same = cur.by === s && (x.v !== undefined && cur.x.v !== undefined || x.h !== undefined && cur.x.h !== undefined), o = 1 - s; cur = { x, by: s };
        if (same) { [0, 1].forEach((k) => { const e = word(k); at(k, ".ffm").replaceChildren(e); fit(e); anim($("b", e), [{ transform: "scale(1.07)" }, { transform: "none" }], { duration: 160 }); }); clearTimeout(send.t); send.t = setTimeout(() => voice && !w.inert && speak(o), 900); return; }
        cross(s, from); if (voice) { clearTimeout(send.t); if (typeof x === "object") send.t = setTimeout(() => !w.inert && speak(o), 900); else speak(o); }
        const q = Duo.ask(x); if (q === "draw") { ans[o] = "ack"; setTimeout(() => { if (!fin && cur.x === x && !board) slate(true); }, 1300); return; }
        ans[o] = DS[q] ? q : "yn"; tab[o] = q === "price" || q === "time" ? { k: q } : q === "num" ? { k: "price" } : { k: "ans" }; if (q === "num") cy = ""; else if (q === "price" && !cy) cy = DM[country()] || "USD"; comp[o] = null; if (!s) Say.keep(x); setTimeout(() => { if (cur.x === x) tray(o); }, 460);
      };
      /* l'ardoise : ce que l'un dessine apparaît à l'endroit chez l'autre */
      const slate = (on) => {
        w.classList.toggle("slate", on); if (!on) { board = null; $$(".ffd", w).forEach((e) => e.remove()); [0, 1].forEach((s) => tray(s)); return; }
        Voice.stop(); [0, 1].forEach((s) => { at(s, ".fft").insertAdjacentHTML("afterbegin", '<div class="ffd"><canvas></canvas></div>'); $(".ffc", H[s]).innerHTML = `<button data-t="end" aria-label="${esc(Tl("cancel", L[s]))}">${icon("arrow-left")}</button><button data-t="clr" aria-label="${esc(Tl("replyClear", L[s]))}">${icon("trash")}</button>`; });
        const cs = [0, 1].map((s) => $("canvas", H[s])), h = Math.min(...cs.map((c) => c.parentNode.clientHeight)), W = cs[0].parentNode.clientWidth, k = Math.min(3, devicePixelRatio || 1); const X = cs.map((c) => { c.width = W * k; c.height = h * k; c.style.height = h + "px"; const x = c.getContext("2d"); x.scale(k, k); x.lineCap = x.lineJoin = "round"; x.lineWidth = 5; return x; });
        board = { X, W, h, live: new Map() };
        cs.forEach((c, s) => {
          const pt = (e) => { const r = c.getBoundingClientRect(), turn = s && !flat; return [turn ? r.right - e.clientX : e.clientX - r.left, turn ? r.bottom - e.clientY : e.clientY - r.top]; }, ink = s ? "#b4530f" : "#1f6545";
          const seg = (a, m, b2) => X.forEach((x) => { x.strokeStyle = ink; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(m[0], m[1], b2[0], b2[1]); x.stroke(); });
          c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); const p = pt(e); board.live.set(e.pointerId, [p, p]); seg(p, p, [p[0] + .1, p[1]]); };
          c.onpointermove = (e) => { const q = board && board.live.get(e.pointerId); if (!q) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e).forEach((v) => { const p = pt(v), mid = [(q[1][0] + p[0]) / 2, (q[1][1] + p[1]) / 2]; seg(q[0], q[1], mid); q[0] = mid; q[1] = p; }); };
          c.onpointerup = c.onpointercancel = (e) => board && board.live.delete(e.pointerId);
        });
      };
      const relang = async (s, l) => { await need(l); L[s] = l; if (s) { S.set("k2-other-lang", l); $$(".t-ff .ffo").forEach((e) => { const o = l; e.textContent = Say.text(0, o); e.lang = tagOf(o); e.dir = dirOf(o); }); langUsed(l); } tab[s] = ans[s] ? { k: "ans" } : { k: "cat", i: 0 }; half(s); const e = at(s, ".ffx"); REDUCED() || anim(e, [{ transform: "scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); comp[0] = comp[1] = null; tray(1 - s); if (s) pairChanged(); };
      half(1, true); half(0, true); $$(".ffm>.ffx", w).forEach(fit); if (x0 !== undefined && x0 !== null) setTimeout(() => !w.inert && send(0, x0), 380); else if (!REDUCED()) setTimeout(() => w.isConnected && cross(0), 420);
      w.addEventListener("click", (e) => {
        const h = e.target.closest(".ffh"); if (!h) return; const s = +h.dataset.s, k = e.target.closest("button"); if (!k) { if (e.target.closest(".ffx")) speak(s, true); return; } const d = k.dataset; if (d.close !== undefined) return; haptic(d.x !== undefined ? 14 : 8);
        if (d.lang !== undefined) { tab[s] = tab[s].k === "lang" ? { k: "cat", i: 0 } : { k: "lang" }; if (board) slate(false); tray(s); }
        else if (d.l) relang(s, d.l);
        else if (d.rep !== undefined) speak(s, true);
        else if (d.c !== undefined) { comp[s] = d.c === "" ? null : +d.c; tray(s); }
        else if (d.voice !== undefined) { voice = !voice; S.set("k2-ff-voice", voice); if (!voice) Voice.stop(); k.innerHTML = icon(voice ? "speaker-high" : "speaker-slash"); k.setAttribute("aria-pressed", voice); }
        else if (d.flat !== undefined) { flat = !flat; S.set("k2-ff-flat", flat); k.setAttribute("aria-pressed", flat); const go = () => w.classList.toggle("flat", flat); REDUCED() ? go() : (H[1].animate([{ opacity: 1 }, { opacity: 0, scale: .94 }], { duration: 140, fill: "both" }).finished.then((a) => { go(); a.cancel(); H[1].animate([{ opacity: 0, scale: .94 }, { opacity: 1, scale: 1 }], { duration: 260, easing: EASE }); })); }
        else if (d.x !== undefined) { const x = at(s, ".fft")._x[+d.x]; if (x !== undefined) send(s, x, k); }
        else if (d.k) { let v = cur.by === s && cur.x.v !== undefined ? cur.x.v : ""; if (d.k === "<") v = v.slice(0, -1); else if (d.k === "." ? v.includes(".") : v.replace(".", "").length > 8 || /\.\d\d/.test(v)) return shake(k); else v = (v === "0" && d.k !== "." ? "" : v || (d.k === "." ? "0" : "")) + d.k; send(s, { v: v.replace(/\.$/, ".") || "0", c: cy }, k); }
        else if (d.u === "time" || d.u === "price") { tab[s] = { k: d.u }; tray(s, true); }
        else if (d.u !== undefined) { const u = [...new Set([DM[country()] || "USD", "EUR", "USD", ""])]; cy = u[(u.indexOf(cy) + 1) % u.length]; k.textContent = unit(cy, L[s]); if (cur.by === s && cur.x.v !== undefined) send(s, { v: cur.x.v, c: cy }); }
        else if (d.h !== undefined || d.m !== undefined) { const c = cur.by === s && cur.x.h !== undefined ? cur.x : { h: 12, m: 0 }; send(s, { h: d.h !== undefined ? +d.h : c.h, m: d.m !== undefined ? +d.m : c.m }, k); $$(d.h !== undefined ? "[data-h]" : "[data-m]", h).forEach((x) => x.classList.toggle("on", x === k)); }
        else if (d.t === "draw") slate(true); else if (d.t === "end") slate(false); else if (d.t === "clr") board.X.forEach((x) => x.clearRect(0, 0, board.W, board.h));
        else if (d.t) { tab[s] = d.t.startsWith("cat") ? { k: "cat", i: +d.t.slice(3) } : { k: d.t }; comp[s] = null; tray(s); }
      });
    } });
  }
};
