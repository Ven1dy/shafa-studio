/* Копия страницы для работы без интернета. Сначала сеть, при обрыве или долгом ответе берется сохраненный файл. */
const BOX = 'garderob', WAIT = 4000, FILES = ['./', 'index.html', 'style.css', 'book.css', 'tex.js', 'store.js', 'model.js', 'calc.js', 'mats.js', 'fx.js', 'photo.js', 'scene.js', 'draw.js', 'movie.js', 'film.js', 'popup.js', 'album.js', 'shop.js', 'side.js', 'out.js', 'link.js', 'portal.js', 'manifest.webmanifest', 'icon-192.png', 'vendor/three.min.js', 'vendor/OrbitControls.js', 'vendor/xlsx.full.min.js', 'vendor/golos-cyr.woff2', 'vendor/golos-lat.woff2'];
let slow = 0; // после одного долгого ответа остальные файлы страницы берутся из копии, чтобы не смешать версии
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || /\.(mp4|pdf)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(BOX), old = await c.match(q, { ignoreSearch: true }), net = () => fetch(q).then(r => { if (r.ok && r.status === 200) c.put(u.origin + u.pathname, r.clone()); return r; });
    if (!old) return net(); if (Date.now() < slow) return old;
    const live = net().catch(() => null); e.waitUntil(live); const r = await Promise.race([live, new Promise(y => setTimeout(y, WAIT, 'slow'))]);
    if (r === 'slow') { slow = Date.now() + 30000; return old; } return r && r.ok ? r : old;
  })());
});
