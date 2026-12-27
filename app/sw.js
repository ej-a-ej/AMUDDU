/* AMUDDU, E.J.A. Service worker : toute l'app est copiée sur le téléphone à la première ouverture.
   Ensuite elle s'ouvre toujours depuis cette copie, même sans réseau ; une nouvelle version se télécharge en silence.
   Le nom du cache ne commence pas par « amuddu- » : le site d'origine efface les caches portant ce préfixe.
   PUBLIER UNE NOUVELLE VERSION : changer VERSION ci-dessous, et rien d'autre dans ce fichier sauf si un fichier s'ajoute. */
const VERSION = "3.2.0", CACHE = "app-amuddu-" + VERSION;
/* ces deux réserves survivent aux mises à jour : les voix (un paquet par langue) et les modèles de traduction */
const VOIX = "app-amuddu-voix", TRAD = "app-amuddu-trad";
const LANGUES = "fr en es ar ur fa zh tr sw pt de ja am ru".split(" ");
/* les langues de « Parler » (60, dont le tachelhit en deux écritures) : phrases, mots et menus */
const MOTS = "fr en es ar ur fa zh tr sw pt de ja am ru ht it ro uk pl nl hi bn vi ko id el sq hr ka hy ku ps ta ne pa hu cs bg sk sv da az mn fil mg gcf gcf-mq rcf mfe kab x-bam x-wol x-lin x-hau x-yor x-som x-tir x-orm x-shi-latn x-shi-tfng x-ful".split(" ");
const FILES = ["./", "./index.html", "./legal.html", "./licences.txt", "./manifest.webmanifest", "./css/app.css", "./fonts/lexend.woff2", "./fonts/lexend-ext.woff2",
  ..."start base plan icons icons2 voix-liste core voix opus motion art ui coffre screens flows parler evts cartes qr jsqr trad moteur guide duo ecran passer".split(" ").map((f) => `./js/${f}.js`), ...LANGUES.map((l) => `./js/lang/${l}.js`), ...MOTS.map((l) => `./js/mots/${l}.js`),
  "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/qr.svg"];
self.addEventListener("install", (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  /* le numéro de version dans l'adresse évite de mélanger d'anciens et de nouveaux fichiers ; s'il en manque un seul, l'ancienne copie reste */
  await Promise.all(FILES.map(async (f) => { const r = await fetch(new Request(`${f}?v=${VERSION}`, { cache: "reload" })); if (!r.ok) throw new Error(f + " " + r.status); await c.put(f, r); }));
  await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("app-amuddu-") && k !== CACHE && k !== VOIX && k !== TRAD) await caches.delete(k);
  await self.clients.claim();
})()));
/* si l'app est rangée dans un sous-dossier du site d'origine, on lui rend sa propre page hors ligne. Personne n'attend ce téléchargement : ni la copie de l'app, ni une page rouverte */
self.addEventListener("activate", async () => {
  try { const up = new URL("../", self.registration.scope), old = (await caches.keys()).find((k) => k.startsWith("amuddu-")); if (old) { const r = await fetch(new URL("index.html", up), { cache: "reload" }); if (r.ok) await (await caches.open(old)).put(new URL("index.html", up), r); } } catch (x) {}
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;
  /* les adresses des services de soins se lisent toujours en ligne : on peut les changer ou les couper sans nouvelle version */
  if (u.pathname.endsWith("/services.json")) return;
  /* voix et moteur de traduction : js/voix.js et js/trad.js les rangent eux-mêmes, on répond depuis leur réserve */
  const keep = /\/voix\/[^/]+\.bin$/.test(u.pathname) ? VOIX : /\/moteur-[0-9a-f]+\.wasm$/.test(u.pathname) ? TRAD : ""; if (keep) { e.respondWith(caches.match(r, { cacheName: keep, ignoreSearch: true }).then((hit) => hit || fetch(r))); return; }
  const mine = (f, o) => caches.match(f, { cacheName: CACHE, ...o });
  if (r.mode === "navigate") { const p = (u.pathname.match(/(legal\.html|licences\.txt)$/) || [])[1]; e.respondWith(mine("./" + (p || "index.html")).then((hit) => hit || fetch(r))); return; }
  e.respondWith(mine(r, { ignoreSearch: true }).then((hit) => hit || fetch(r)));
});
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then((w) => w.length ? w[0].focus() : self.clients.openWindow("./"))); });
