/* AMUDDU ⴰⵎⵓⴷⴷⵓ - E.J.A. - service worker : l'appli se rouvre sans réseau.
   Le site ej-a-ej.github.io est partagé avec TOTONOERU : on n'efface que les caches « amuddu-… ». */
const CACHE = 'amuddu-v10';
const FILES = ['./', './index.html', './mentions.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('amuddu-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  /* l'app rangée dans app/ a son propre service worker : ses pages ne doivent pas remplacer celle du site */
  if (new URL(r.url).pathname.startsWith(new URL('./app/', self.location).pathname)) return;
  /* la page des mentions légales a sa propre copie : elle ne doit pas prendre la place de l'appli */
  const page = r.mode === 'navigate', copie = new URL(r.url).pathname.endsWith('/mentions.html') ? './mentions.html' : './index.html';
  e.respondWith(page
    ? fetch(r).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(copie, copy)); return res; }).catch(() => caches.match(copie))
    : caches.match(r).then((hit) => hit || fetch(r)));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => w.length ? w[0].focus() : self.clients.openWindow('./'))); });
