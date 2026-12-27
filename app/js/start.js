/* AMUDDU : départ. Choisit le thème et la langue avant le premier dessin, puis charge l'app dans l'ordre.
   Seules les langues utiles sont chargées au départ : la vôtre, celle d'en face et l'anglais. Les autres suivent en silence. */
(function () {
  var doc = document, h = doc.documentElement, LANGS = "fr en es ar ur fa zh tr sw pt de ja am ru".split(" "),
    /* langues ajoutées : leurs phrases et leurs menus sont traduits, le reste s'affiche dans leur langue de repli */
    PLUS = { fr: "ht gcf gcf-mq rcf mfe mg kab x-bam x-wol x-lin x-ful x-shi-latn x-shi-tfng", fa: "ps", en: "it ro uk pl nl hi bn vi ko id el sq hr ka hy ku ta ne pa hu cs bg sk sv da az mn fil x-hau x-yor x-som x-tir x-orm" },
    TEL = { bs: "hr", sr: "hr", sh: "hr", tl: "fil", bm: "x-bam", wo: "x-wol", ln: "x-lin", ff: "x-ful", shi: "x-shi-tfng", zgh: "x-shi-tfng", ha: "x-hau", yo: "x-yor", so: "x-som", ti: "x-tir", om: "x-orm", kmr: "ku" };
  function plus(c) { for (var b in PLUS) if ((" " + PLUS[b] + " ").indexOf(" " + c + " ") >= 0) return b; return ""; }
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k) { try { return JSON.parse(raw(k)); } catch (e) { return null; } }
  /* affichée à l'intérieur du site de quelqu'un d'autre : on ne montre qu'un lien. Sinon, on pourrait faire toucher un bouton de l'app sans que la personne le sache */
  if (self !== top && /\.github\.io$/.test(location.hostname)) {
    var meme = false; try { meme = top.location.origin === location.origin; } catch (e) {}
    if (!meme) { h.innerHTML = '<body><p style="font:700 20px/1.4 system-ui,sans-serif;text-align:center;padding:40px 16px"><a style="color:#fff" target="_blank" rel="noopener" href="' + location.pathname.replace(/[^\w\/.-]/g, "") + '">AMUDDU ↗</a></p></body>'; h.style.background = "#1f6545"; window.stop(); return; }
  }
  if (navigator.standalone === true) h.classList.add("ios-app");
  var t = raw("mt-theme"), l = raw("medical-traveler-language");
  h.dataset.theme = t === "dark" || t === "light" ? t : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  /* la vitrine transmet la langue choisie : ?l=ar ouvre l'app en arabe pour cette visite, même si une autre langue est déjà enregistrée */
  var q = (/[?&]l=([a-z-]{2,10})(?:&|$)/.exec(location.search) || [])[1] || "", a = json("k2-lg-on"), own = "";
  if (LANGS.indexOf(q) < 0 && !plus(q)) q = "";
  /* les langues du téléphone que l'app connaît, dans l'ordre */
  var tel = (navigator.languages || [navigator.language || "en"]).map(function (x) { x = x.toLowerCase(); var k = x.split("-")[0]; return /^shi-latn/.test(x) ? "x-shi-latn" : TEL[k] || k; }).filter(function (x) { return LANGS.indexOf(x) >= 0 || plus(x); });
  /* « k2-lg-on » absent : personne n'a choisi à la main. Une langue rangée d'office par la page du site ne compte pas, celle du téléphone passe avant */
  if (raw("k2-lg-on") === null && (l === "en" || tel.indexOf(l) >= 0)) l = null;
  var saved = !q && LANGS.indexOf(l) >= 0;
  if (q) try { history.replaceState(null, "", location.pathname + location.search.replace(/([?&])l=[a-z-]{2,10}(&|$)/, "$1").replace(/[?&]$/, "") + location.hash); } catch (e) {}
  /* la langue, dans l'ordre : celle du lien, celle déjà choisie, celle du téléphone parmi les soixante connues */
  if (q) { l = plus(q) || q; own = plus(q) ? q : ""; a = null; }
  else if (saved) { if (a && plus(a)) own = a; }
  else {
    var t2 = tel[0] || "en";
    own = plus(t2) ? t2 : ""; l = own ? plus(t2) : t2;
  }
  h.lang = own ? own.replace(/^x-/, "") : l; h.dir = /^(ar|ur|fa)$/.test(l) && (!own || own === "ps") ? "rtl" : "ltr";
  var wait = {}, AMU = window.AMU = {
    packs: {}, dico: {}, icons: {}, base: null, visit: q ? l : "", deb: l, saved: saved, own: own, tel: TEL,
    lang: function (c, p) { AMU.packs[c] = p; if (AMU.take) AMU.take(c, p); },
    dire: function (c, p) { AMU.dico[c] = p; if (AMU.takeDire) AMU.takeDire(c, p); },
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
  var o = json("k2-other-lang"), first = ["js/base.js", "js/lang/en.js", "js/plan.js"], mot = function (c) { var f = "js/mots/" + c + ".js"; if (first.indexOf(f) < 0) first.push(f); };
  if (l !== "en") first.push("js/lang/" + l + ".js");
  if (LANGS.indexOf(o) >= 0 && o !== l && o !== "en") first.push("js/lang/" + o + ".js");
  mot("en"); mot(l); if (own) mot(own); if (LANGS.indexOf(o) >= 0 || plus(o)) mot(o);
  var core = ["js/icons.js", "js/voix-liste.js", "js/core.js", "js/voix.js", "js/motion.js", "js/art.js", "js/ui.js", "js/coffre.js", "js/screens.js", "js/flows.js", "js/parler.js", "js/evts.js", "js/guide.js"], left = core.length + first.length;
  /* réseau coupé pendant la première ouverture : on propose de réessayer au lieu de rester sur le logo */
  function lost() { var s = doc.getElementById("splash"); if (s && !window.AMU_READY) s.classList.add("lost"); }
  function get(f) { AMU.load(f).then(function (ok) { left--; if (!ok && first.indexOf(f) !== 1) lost(); }); }
  /* les textes tout de suite ; l'app seulement quand la page est complète : déjà copiée sur le téléphone, elle pourrait la devancer et ne rien trouver à dessiner */
  first.forEach(get);
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { core.forEach(get); }); else core.forEach(get);
  setTimeout(lost, 20000);
  doc.addEventListener("click", function (e) { if (e.target && e.target.id === "retry") { e.preventDefault(); location.reload(); } });
})();
