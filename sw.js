// Cache des médias (images, voix, musique, polices, sons) : visites suivantes plus rapides, jeu hors ligne
const C = 'a6e-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !/\/(img|voix|musique|fonts|audio)\//.test(e.request.url)) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.status === 200) c.put(e.request, n.clone()); return n; }))));
});
