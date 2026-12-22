/* AMUDDU iPhone, E.J.A. Service worker : toute l'app est copiée sur le téléphone à la première ouverture.
   Ensuite elle s'ouvre toujours depuis cette copie, même sans réseau ; une nouvelle version se télécharge en silence.
   Le nom du cache ne commence pas par « amuddu- » : le site d'origine efface les caches portant ce préfixe. */
const CACHE = "app-amuddu-2.0.0";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./css/app.css", "./js/data.js", "./js/lexicon.js", "./js/icons.js", "./js/carte.js", "./js/core.js", "./js/motion.js", "./js/art.js", "./js/ui.js", "./js/screens.js", "./js/flows.js", "./js/jsqr.js", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("app-amuddu-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
  /* si l'app est rangée dans un sous-dossier du site d'origine, on lui rend sa propre page hors ligne */
  try { const up = new URL("../", self.registration.scope), old = (await caches.keys()).find((k) => k.startsWith("amuddu-")); if (old) { const r = await fetch(new URL("index.html", up), { cache: "reload" }); if (r.ok) await (await caches.open(old)).put(new URL("index.html", up), r); } } catch (x) {}
})()));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") { e.respondWith(caches.match("./index.html").then((hit) => hit || fetch(r))); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then((hit) => hit || fetch(r)));
});
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then((w) => w.length ? w[0].focus() : self.clients.openWindow("./"))); });
