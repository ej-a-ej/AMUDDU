/* AMUDDU : face à face. Le téléphone est posé entre deux personnes : chacune lit et répond de son côté, dans sa langue, sans réseau.
   Les phrases sont dans js/lang/, clé « duo », toujours dans le même ordre. © E.J.A. */
"use strict";
/* un dessin par phrase : on reconnaît avant de lire */
const DI = ["hand-waving", "heart", "hands-praying", "check", "x", "hand", "ear", "gauge", "hand-waving",
  "toilet", "train", "bus", "taxi", "clock", "ruler", "pencil-line",
  "drop", "fork-knife", "carrot", "prohibit", "warning", "smiley", "receipt",
  "tag", "money-wavy", "credit-card", "money", "shopping-bag", "eye",
  "calendar-check", "bed", "moon-stars", "wifi-high", "coffee", "wrench",
  "lifebuoy", "stethoscope", "ambulance", "shield-star", "identification-card", "handbag-simple", "baby", "phone",
  "thumbs-up", "hourglass", "footprints", "map-pin", "person-simple-walk", "arrows-out-line-horizontal", "gift", "door-open", "door", "prohibit"];
const DC = [[0, 9, "chats-circle"], [9, 16, "signpost"], [16, 23, "fork-knife"], [23, 29, "shopping-bag"], [29, 35, "bed"], [35, 43, "first-aid"]];
/* à chaque question ses réponses : w = directions, m = minutes de marche */
const DS = { yn: [3, 4, 44, "w4", 43, 52], ack: [43, 1, 44, 45, 3, 4], way: ["w0", "w1", "w2", "w3", 45, 46, 47, 48, "m5", "m10", "m20", "w4"], far: [47, 48, "m5", "m10", "m20", "w4"], hi: [0, 1, 3, 4, 7], bye: [8, 1] };
const DQ = "hi ack ack ack ack yn ack ack bye way way way way time far draw yn yn yn yn ack ack price price price yn way ack ack yn yn price draw time ack ack way ack ack ack ack ack yn".split(" ");
const DW = { w0: [1, "arrow-left"], w1: [2, "arrow-up"], w2: [3, "arrow-right"], w3: [4, "arrow-down"], w4: [9, "question"] };
/* monnaie du pays où se trouve le téléphone */
const DM = Object.fromEntries("EUR FR BE ES IT DE PT NL LU AT GR IE|XOF SN CI ML TG BJ BF NE|XAF CM GA|CHF CH|GBP GB|MAD MA|DZD DZ|TND TN|TRY TR|CNY CN|KES KE|TZS TZ|USD US|CAD CA|MXN MX|BRL BR|ARS AR|COP CO|JPY JP|INR IN|PKR PK|IRR IR|RUB RU|UAH UA|ETB ET|EGP EG|SAR SA|AED AE|NGN NG|GHS GH|ZAR ZA|MGA MG|MRU MR".split("|").flatMap((x) => { const [c, ...p] = x.split(" "); return p.map((k) => [k, c]); }));
const Duo = {
  phrase: (n, l) => ((D.DUO[l] || D.DUO.en).p[n]),
  text(x, l) {
    if (typeof x === "number") return Duo.phrase(x, l);
    if (typeof x === "string") return x[0] === "w" ? (D.WAY[l] || D.WAY.en)[DW[x][0]] : mins(+x.slice(1), l, "long");
    const loc = (LOCALE[l] || l) + "-u-nu-latn";
    if (x.h !== undefined) return new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 5, x.h, x.m));
    const d = (x.v.split(".")[1] || "").length, o = { minimumFractionDigits: d, maximumFractionDigits: d }; return new Intl.NumberFormat(loc, x.c ? { style: "currency", currency: x.c, ...o } : o).format(+x.v || 0);
  },
  /* pendant un temps mort : les deux alphabets sont mis en forme une première fois, l'ouverture n'attend plus */
  warm() { const o = other(), l = o === "libre" || !D.DUO[o] ? "en" : o, e = document.createElement("div"); e.className = "ffwarm"; e.setAttribute("aria-hidden", "true"); e.innerHTML = [LANG, l].map((x) => `<div lang="${x}"><p class="ffx" style="--z:3"><b>${esc(Duo.phrase(0, x))}</b></p>${D.DUO[x] ? D.DUO[x].p.map((t) => `<p class="fc"><span>${esc(t)}</span></p>`).join("") : ""}</div>`).join(""); document.body.append(e); e.offsetHeight; e.remove(); },
  icon: (x) => typeof x === "number" ? DI[x] : typeof x === "string" ? (DW[x] ? DW[x][1] : "person-simple-walk") : x.h !== undefined ? "clock" : "tag",
  ask: (x) => typeof x === "number" ? DQ[x] || "ack" : "ack",
  size(t, l) { const n = [...t].length * (/^(zh|ja)$/.test(l) ? 1.9 : l === "am" ? 1.15 : 1); return n < 9 ? 3.3 : n < 16 ? 2.6 : n < 28 ? 2.05 : 1.62; },
  open(b) {
    const o0 = other(), start = o0 === "libre" || !D.DUO[o0] ? (LANG === "en" ? "fr" : "en") : o0;
    const L = [LANG, start], tab = [{ k: "cat", i: 0 }, { k: "cat", i: 0 }], ans = [null, null]; let cur = { x: 0, by: 0 }, voice = S.get("k2-ff-voice", true), flat = S.get("k2-ff-flat", false), cy = DM[country()] || "USD", board = null;
    UI.full({ from: b, tone: "#0f4636", cls: "ff", label: U("ffT"), onClose: () => Voice.stop(), body: `<section class="ffh them" data-s="1"></section><section class="ffh me" data-s="0"></section><div class="ffr" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#0f4636"/><circle class="rg" cx="32" cy="32" r="17.500" fill="none" stroke="#f6f4ee" stroke-width="5"/><circle class="dt" cx="32" cy="32" r="5.200" fill="#f2bf40"/></svg></div>`, ready(w, close) {
      w.dataset.lock = "1"; w.classList.toggle("flat", flat);
      const H = [$(".me", w), $(".them", w)], at = (s, q) => $(q, H[s]);
      const cats = (s) => { const l = L[s], c = (D.DUO[l] || D.DUO.en).c, t = tab[s], B = (k, i, ic, n, on) => `<button data-t="${k}${i}" class="${on ? "on" : ""}" aria-pressed="${!!on}" aria-label="${esc(n)}">${icon(ic)}</button>`; return (ans[s] ? B("ans", "", "chat-circle-dots", Ul("answers", l), t.k === "ans") : "") + DC.map((x, i) => B("cat", i, x[2], c[i], t.k === "cat" && t.i === i)).join("") + B("price", "", "tag", Ul("ffNum", l), t.k === "price" || t.k === "time") + B("draw", "", "pencil-line", Ul("ffDraw", l), false); };
      const chip = (s) => (x, i) => `<button class="fc" data-x="${i}" style="--i:${Math.min(i, 9)}">${icon(Duo.icon(x))}<span>${esc(Duo.text(x, L[s]))}</span></button>`;
      const list = (s) => tab[s].k === "ans" ? DS[ans[s]] : tab[s].k === "cat" ? Array.from({ length: DC[tab[s].i][1] - DC[tab[s].i][0] }, (_, n) => DC[tab[s].i][0] + n) : [];
      const unit = (c, l) => c ? (new Intl.NumberFormat((LOCALE[l] || l) + "-u-nu-latn", { style: "currency", currency: c }).formatToParts(1).find((p) => p.type === "currency") || {}).value || c : "123";
      /* une longue phrase rapetisse jusqu'à tenir entre la ligne et les touches */
      const fit = (e) => { const m = e.parentNode.clientHeight, c = e.classList, put = (k, on) => c.contains(k) !== on && c.toggle(k, on); let z = +e.dataset.z; if (+e.style.getPropertyValue("--z") !== z) e.style.setProperty("--z", z); put("tight", m < 96); put("gone", m < 34); for (let i = 0; i < 7 && m > 20 && e.offsetHeight > m; i++) e.style.setProperty("--z", z *= .88); return e; };
      const tray = (s, still, first) => {
        const t = tab[s], l = L[s], z = at(s, ".fft"); let h = "";
        if (t.k === "lang") h = `<div class="ffp" data-scroll-x role="radiogroup">${LANGS.map((x, i) => `<button class="fc ln" role="radio" aria-checked="${x === l}" data-l="${x}" lang="${x}" style="--i:${Math.min(i, 9)}"><span>${esc(D.LANG_NAMES[x])}</span></button>`).join("")}</div>`;
        else if (t.k === "price") h = `<div class="ffk" dir="ltr"><button class="un" data-u>${esc(unit(cy, l))}</button>${["1", "2", "3", "4", "5", "<", "6", "7", "8", "9", "0", "."].map((k) => `<button data-k="${k}" ${k === "<" ? `aria-label="${esc(Tl("cancel", l))}"` : ""}>${k === "<" ? icon("backspace") : k === "." ? "," : k}</button>`).join("")}<button class="ck" data-u="time" aria-label="${esc(Ul("ffNum", l))}">${icon("clock")}</button></div>`;
        else if (t.k === "time") { const x = cur.by === s && cur.x.h !== undefined ? cur.x : {}; h = `<div class="ffk hr" dir="ltr"><button class="un" data-u="price" aria-label="${esc(Ul("ffNum", l))}">${icon("tag")}</button><div data-scroll-x>${Array.from({ length: 24 }, (_, n) => `<button data-h="${n}" class="${x.h === n ? "on" : ""}">${n}</button>`).join("")}</div><div data-scroll-x>${Array.from({ length: 12 }, (_, n) => `<button data-m="${n * 5}" class="${x.m === n * 5 ? "on" : ""}">${String(n * 5).padStart(2, "0")}</button>`).join("")}</div></div>`; }
        else h = `<div class="ffp" data-scroll-x>${list(s).map(chip(s)).join("")}</div>`;
        z.innerHTML = h + `<div class="ffc" dir="ltr">${cats(s)}</div>`; z.classList.toggle("still", !!still);
        const hs = $(".hr [data-h]", z); if (hs) { const n = cur.x.h !== undefined ? cur.x.h : new Date().getHours(), e = $(`[data-h="${n}"]`, z); e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.offsetLeft - 120; }
        first || $$(".ffm>.ffx", H[s]).forEach((e) => { if (e.style.position !== "absolute") fit(e); });
      };
      const bar = (s) => { const l = L[s], pill = `<button class="ffl" data-lang aria-label="${esc(D.LANG_NAMES[l])}">${esc(s || !LG.active() || l !== LANG ? D.LANG_NAMES[l] : LG.name())}${icon("caret-down")}</button>`; return s ? `<div>${pill}</div><div><button class="round" data-rep aria-label="${esc(Tl("readAloud", l))}">${icon("speaker-high")}</button></div>` : `<div><button class="round" data-close aria-label="${esc(O(9))}">${icon("x")}</button>${pill}</div><div><button class="round" data-flat aria-pressed="${flat}" aria-label="${esc(U("ffFlip"))}">${icon("device-rotate")}</button><button class="round" data-voice aria-pressed="${voice}" aria-label="${esc(U("ffVoice"))}">${icon(voice ? "speaker-high" : "speaker-slash")}</button></div>`; };
      const word = (s) => { const t = Duo.text(cur.x, L[s]), e = document.createElement("div"), sent = cur.by === s; e.className = "ffx" + (sent ? " sent" : ""); e.dataset.z = Duo.size(t, L[s]); e.style.setProperty("--z", e.dataset.z); e.innerHTML = `${icon(Duo.icon(cur.x))}<b dir="auto">${esc(t)}</b>`; return e; };
      const half = (s, first) => { const h = H[s]; h.lang = L[s]; h.dir = dirOf(L[s]); h.innerHTML = `<div class="ffb">${bar(s)}</div><div class="ffm" ${s ? "" : 'aria-live="polite"'}></div><div class="fft"></div>`; tray(s, false, true); const e = word(s); at(s, ".ffm").append(e); first || fit(e); };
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
      const speak = (s) => { const l = L[s]; Voice.say(Duo.text(cur.x, l), l, null, true); };
      const send = (s, x, from) => {
        const same = typeof x === "object" && typeof cur.x === "object" && cur.by === s && (cur.x.h === undefined) === (x.h === undefined), o = 1 - s; cur = { x, by: s };
        if (same) { [0, 1].forEach((k) => { const e = word(k); at(k, ".ffm").replaceChildren(e); fit(e); anim($("b", e), [{ transform: "scale(1.07)" }, { transform: "none" }], { duration: 160 }); }); clearTimeout(send.t); send.t = setTimeout(() => voice && speak(o), 900); return; }
        cross(s, from); if (voice) { clearTimeout(send.t); if (typeof x === "object") send.t = setTimeout(() => speak(o), 900); else speak(o); }
        const q = Duo.ask(x); if (q === "draw") { ans[o] = "ack"; setTimeout(() => slate(true), 1300); return; }
        ans[o] = DS[q] ? q : "yn"; tab[o] = q === "price" || q === "time" ? { k: q } : { k: "ans" }; setTimeout(() => { if (cur.x === x) tray(o); }, 460);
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
      const relang = async (s, l) => { await need(l); L[s] = l; if (s) { S.set("k2-other-lang", l); $$(".t-ff .ffo").forEach((e) => { const o = l === LANG ? L[0] : l; e.textContent = Duo.phrase(0, o); e.lang = o; e.dir = dirOf(o); }); } tab[s] = ans[s] ? { k: "ans" } : { k: "cat", i: 0 }; half(s); const e = at(s, ".ffx"); REDUCED() || anim(e, [{ transform: "scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); if (s) redraw("pair", "lostcard", "lostbtn"); };
      half(1, true); half(0, true); $$(".ffm>.ffx", w).forEach(fit); if (!REDUCED()) setTimeout(() => w.isConnected && cross(0), 420);
      w.addEventListener("click", (e) => {
        const h = e.target.closest(".ffh"); if (!h) return; const s = +h.dataset.s, k = e.target.closest("button"); if (!k) { if (e.target.closest(".ffx")) speak(s); return; } const d = k.dataset; if (d.close !== undefined) return; haptic(d.x !== undefined ? 14 : 8);
        if (d.lang !== undefined) { tab[s] = tab[s].k === "lang" ? { k: "cat", i: 0 } : { k: "lang" }; if (board) slate(false); tray(s); }
        else if (d.l) relang(s, d.l);
        else if (d.rep !== undefined) speak(s);
        else if (d.voice !== undefined) { voice = !voice; S.set("k2-ff-voice", voice); if (!voice) Voice.stop(); k.innerHTML = icon(voice ? "speaker-high" : "speaker-slash"); k.setAttribute("aria-pressed", voice); }
        else if (d.flat !== undefined) { flat = !flat; S.set("k2-ff-flat", flat); k.setAttribute("aria-pressed", flat); const go = () => { w.classList.toggle("flat", flat); if (board) { slate(false); slate(true); } }; REDUCED() ? go() : (H[1].animate([{ opacity: 1 }, { opacity: 0, scale: .94 }], { duration: 140, fill: "both" }).finished.then((a) => { go(); a.cancel(); H[1].animate([{ opacity: 0, scale: .94 }, { opacity: 1, scale: 1 }], { duration: 260, easing: EASE }); })); }
        else if (d.x !== undefined) send(s, list(s)[+d.x], k);
        else if (d.k) { let v = cur.by === s && cur.x.v !== undefined ? cur.x.v : ""; if (d.k === "<") v = v.slice(0, -1); else if (d.k === "." ? v.includes(".") : v.replace(".", "").length > 8 || /\.\d\d/.test(v)) return shake(k); else v = (v === "0" && d.k !== "." ? "" : v || (d.k === "." ? "0" : "")) + d.k; send(s, { v: v.replace(/\.$/, ".") || "0", c: cy }, k); }
        else if (d.u === "time" || d.u === "price") { tab[s] = { k: d.u }; tray(s, true); }
        else if (d.u !== undefined) { const u = [...new Set([DM[country()] || "USD", "EUR", "USD", ""])]; cy = u[(u.indexOf(cy) + 1) % u.length]; k.textContent = unit(cy, L[s]); if (cur.by === s && cur.x.v !== undefined) send(s, { v: cur.x.v, c: cy }); }
        else if (d.h !== undefined || d.m !== undefined) { const c = cur.by === s && cur.x.h !== undefined ? cur.x : { h: 12, m: 0 }; send(s, { h: d.h !== undefined ? +d.h : c.h, m: d.m !== undefined ? +d.m : c.m }, k); $$(d.h !== undefined ? "[data-h]" : "[data-m]", h).forEach((x) => x.classList.toggle("on", x === k)); }
        else if (d.t === "draw") slate(true); else if (d.t === "end") slate(false); else if (d.t === "clr") board.X.forEach((x) => x.clearRect(0, 0, board.W, board.h));
        else if (d.t) { tab[s] = d.t.startsWith("cat") ? { k: "cat", i: +d.t[3] } : { k: d.t }; tray(s); }
      });
    } });
  }
};
