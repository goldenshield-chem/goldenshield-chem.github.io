/* Golden Shield invoices - service worker v2 (no caching, self-cleaning) */
const SW_VERSION = "gs-sw-v2-2026-12-11";
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil((async function(){
    try{
      const keys = await caches.keys();
      await Promise.all(keys.map(function(k){ return caches.delete(k); }));
    }catch(err){}
    try{ await self.clients.claim(); }catch(err){}
  })());
});
self.addEventListener('fetch', function(e){ /* pass-through: always network, never a stale cache */ });
self.addEventListener('message', function(e){ if (e.data === 'skip-waiting'){ self.skipWaiting(); } });
