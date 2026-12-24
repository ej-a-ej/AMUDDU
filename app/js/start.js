/* AMUDDU : départ. Choisit le thème et la langue avant le premier dessin, puis charge l'app dans l'ordre.
   Seules les langues utiles sont chargées au départ : la vôtre et l'anglais. Les autres suivent en silence. */
(function () {
  var doc = document, h = doc.documentElement, LANGS = "fr en es ar ur fa zh tr sw pt de ja am ru".split(" ");
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k) { try { return JSON.parse(raw(k)); } catch (e) { return null; } }
  if (navigator.standalone === true) h.classList.add("ios-app");
  var t = raw("mt-theme"), l = raw("medical-traveler-language");
  h.dataset.theme = t === "dark" || t === "light" ? t : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  /* la vitrine transmet la langue choisie : ?l=ar ouvre l'app en arabe pour cette visite, même si une autre langue est déjà enregistrée */
  var q = (/[?&]l=([a-z]{2})(?:&|$)/.exec(location.search) || [])[1]; if (LANGS.indexOf(q) < 0) q = "";
  if (q) { l = q; try { history.replaceState(null, "", location.pathname + location.search.replace(/([?&])l=[a-z]{2}(&|$)/, "$1").replace(/[?&]$/, "") + location.hash); } catch (e) {} }
  if (LANGS.indexOf(l) < 0) l = (navigator.languages || [navigator.language || "en"]).map(function (x) { return x.slice(0, 2).toLowerCase(); }).filter(function (x) { return LANGS.indexOf(x) >= 0; })[0] || "en";
  h.lang = l; h.dir = /^(ar|ur|fa)$/.test(l) ? "rtl" : "ltr";
  var wait = {}, AMU = window.AMU = {
    packs: {}, icons: {}, base: null, visit: q,
    lang: function (c, p) { AMU.packs[c] = p; if (AMU.take) AMU.take(c, p); },
    load: function (src) {
      return wait[src] || (wait[src] = new Promise(function (ok) {
        var s = doc.createElement("script"); s.src = src; s.async = false;
        s.onload = function () { ok(true); }; s.onerror = function () { delete wait[src]; ok(false); };
        doc.head.appendChild(s);
      }));
    }
  };
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); AMU.inst = e; dispatchEvent(new Event("amu-inst")); });
  addEventListener("appinstalled", function () { AMU.inst = null; dispatchEvent(new Event("amu-inst")); });
  var o = json("k2-other-lang"), a = json("k2-lg-on"), first = ["js/base.js", "js/lang/en.js"];
  if (l !== "en") first.push("js/lang/" + l + ".js");
  if (LANGS.indexOf(o) >= 0 && o !== l && o !== "en") first.push("js/lang/" + o + ".js");
  if (a) first.push("js/lang/afrique.js");
  var core = ["js/icons.js", "js/carte.js", "js/core.js", "js/motion.js", "js/art.js", "js/ui.js", "js/screens.js", "js/flows.js", "js/guide.js"], left = core.length + first.length;
  /* réseau coupé pendant la première ouverture : on propose de réessayer au lieu de rester sur le logo */
  function lost() { var s = doc.getElementById("splash"); if (s && !window.AMU_READY) s.classList.add("lost"); }
  function get(f) { AMU.load(f).then(function (ok) { left--; if (!ok && first.indexOf(f) !== 1) lost(); }); }
  /* les textes tout de suite ; l'app seulement quand la page est complète : déjà copiée sur le téléphone, elle pourrait la devancer et ne rien trouver à dessiner */
  first.forEach(get);
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { core.forEach(get); }); else core.forEach(get);
  setTimeout(lost, 20000);
  doc.addEventListener("click", function (e) { if (e.target && e.target.id === "retry") location.reload(); });
})();
