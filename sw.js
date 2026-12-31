const CACHE = 'drape-v11';
const SHELL = ['./', 'index.html', 'orders.js', 'motion.js', 'rail.js', 'auth.js', 'polish.css', 'fonts/inter.woff2', 'fonts/bricolage.woff2', 'fonts/bricolage-ext.woff2', 'refs/tee.webp', 'refs/shirt.webp', 'refs/jeans.webp', 'refs/trousers.webp', 'refs/jacket.webp', 'refs/dress.webp', 'refs/shoes.webp', 'refs/cardigan.webp', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
