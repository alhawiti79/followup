// يحفظ الصفحة لتفتح دون اتصال: الشبكة أولاً للصفحة، والمخزن أولاً للملفات الثابتة.
const C = 'v1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'icon-192.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), own = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !(own || font)) return;
  if (e.request.mode === 'navigate') {
    const net = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(C)).put('./', r.clone()); return r; });
    e.respondWith(Promise.race([net, new Promise((_, j) => setTimeout(j, 5000))]).catch(async () => (await caches.match('./')) || net)); return;
  }
  e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(async r => { if (r.ok) { const k = r.clone(); await (await caches.open(C)).put(e.request, k); } return r; })));
});
