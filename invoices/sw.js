/* Golden Shield invoices - service worker v3 (network-first + offline shell)
   v3 2026-12-15: keeps a copy of the app shell so the app still opens when the
   phone's connection drops; online it always goes to the network first, so a new
   build is never served stale. */
const SW_VERSION = "gs-inv-v3-2026-12-15";
const CACHE = "gs-inv-shell-v3";
const SHELL = ["./", "./index.html", "./d9.html", "./manifest.webmanifest", "./4-icon-192.png", "./5-icon-512.png"];

const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1"><title>فواتير جولدن شيلد</title></head>' +
  '<body style="font-family:system-ui;text-align:center;padding:44px 22px;direction:rtl">' +
  '<h2 style="margin:0 0 10px">مفيش اتصال بالنت</h2>' +
  '<p style="color:#555;line-height:1.7">افتح التطبيق تاني لما الشبكة ترجع.<br>بياناتك محفوظة على الجهاز.</p>' +
  '<button onclick="location.reload()" style="font:inherit;font-weight:700;padding:12px 26px;border:0;border-radius:10px;background:#e8112d;color:#fff">جرّب تاني</button>' +
  '</body></html>';

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil((async function(){
    try{
      const c = await caches.open(CACHE);
      await Promise.all(SHELL.map(function(u){
        return c.add(new Request(u, {cache:'reload'})).catch(function(){});
      }));
    }catch(err){}
  })());
});

self.addEventListener('activate', function(e){
  e.waitUntil((async function(){
    try{
      const keys = await caches.keys();
      await Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }catch(err){}
    try{ await self.clients.claim(); }catch(err){}
  })());
});

self.addEventListener('fetch', function(e){
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try{ url = new URL(req.url); }catch(err){ return; }
  if (url.origin !== location.origin) return;

  /* version.json must never come from cache, or the version guard could loop */
  if (url.pathname.slice(-13) === '/version.json'){
    e.respondWith(fetch(req).catch(function(){ return new Response('{}', {status:503, headers:{'Content-Type':'application/json'}}); }));
    return;
  }

  if (req.mode === 'navigate'){
    e.respondWith((async function(){
      try{
        const r = await fetch(req);
        if (r && r.ok){ try{ const c = await caches.open(CACHE); c.put(req, r.clone()); }catch(err){} }
        return r;
      }catch(err){
        const cached = await caches.match(req, {ignoreSearch:true});
        if (cached) return cached;
        const shell = await caches.match('./index.html', {ignoreSearch:true});
        if (shell) return shell;
        return new Response(OFFLINE_HTML, {headers:{'Content-Type':'text/html; charset=utf-8'}});
      }
    })());
    return;
  }

  e.respondWith((async function(){
    try{
      const r = await fetch(req);
      if (r && r.status === 200 && r.type === 'basic'){
        try{ const c = await caches.open(CACHE); c.put(req, r.clone()); }catch(err){}
      }
      return r;
    }catch(err){
      const cached = await caches.match(req, {ignoreSearch:true});
      if (cached) return cached;
      return Response.error();
    }
  })());
});

self.addEventListener('message', function(e){ if (e.data === 'skip-waiting'){ self.skipWaiting(); } });
