/* v100 — العامل ده بيلغي نفسه: كان بيعمل تعليق في المتصفح، فشلناه.
   أي نسخة قديمة متسجلة هتتنضف أول ما الصفحة تفتح. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      const ks = await caches.keys();
      await Promise.all(ks.filter(function (k) { return k.indexOf('gsc-cost-') === 0; }).map(function (k) { return caches.delete(k); }));
    } catch (err) {}
    try { await self.registration.unregister(); } catch (err) {}
    try {
      const cs = await self.clients.matchAll({ type: 'window' });
      cs.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} });
    } catch (err) {}
  })());
});
self.addEventListener('fetch', function () { /* مفيش تدخل — الشبكة على طول */ });
