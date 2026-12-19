/* تكاليف جولدن شيلد كيم — خدمة العمل بدون إنترنت (نطاق /costapp/ فقط) */
const CACHE = 'gsc-cost-v41';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-512-mask.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}) }).then(function () { return self.skipWaiting() }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});

/* الشبكة أولاً، ولو مفيش نت يرجع النسخة المحفوظة */
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(function (r) {
      if (r && r.ok && r.type === 'basic') {
        const cp = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, cp) });
      }
      return r;
    }).catch(function () {
      return caches.match(req).then(function (m) { return m || caches.match('./index.html') });
    })
  );
});
