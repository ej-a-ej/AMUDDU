/* AMUDDU ⴰⵎⵓⴷⴷⵓ - E.J.A. - service worker : l'appli se rouvre sans réseau.
   Le site ej-a-ej.github.io est partagé avec TOTONOERU : on n'efface que les caches « amuddu-… ». */
const CACHE = 'amuddu-v25';
const FILES = ['./', './index.html', './mentions.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('amuddu-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  /* l'app rangée dans app/ a son propre service worker : ses pages ne doivent pas remplacer celle du site */
  if (new URL(r.url).pathname.startsWith(new URL('./app/', self.location).pathname)) return;
  const page = r.mode === 'navigate', ici = new URL('./', self.location).pathname, moi = [ici, ici + 'index.html'].includes(new URL(r.url).pathname);
  /* seule la vraie page de l'appli, bien reçue, remplace la copie hors ligne : ni une page d'erreur, ni un autre fichier ouvert par un mauvais lien */
  e.respondWith(page
    ? fetch(r).then((res) => { if (moi && res.ok && res.type === 'basic' && !res.redirected) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {})); } return res; }).catch(() => caches.match(new URL(r.url).pathname === ici + 'mentions.html' ? './mentions.html' : './index.html'))
    : caches.match(r).then((hit) => hit || fetch(r)));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => w.length ? w[0].focus() : self.clients.openWindow('./'))); });
