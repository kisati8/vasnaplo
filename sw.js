/* Offline működés: minden fájl a telefonon van, a hálózat csak frissítéshez kell. A verzió a fájlok tartalmából számolt lenyomat. */
const V = 'vasnaplo-a121200e8023', FILES = ["css/app.css","fonts/sofia-sans-condensed-latin-ext-wght-normal.woff2","fonts/sofia-sans-condensed-latin-wght-normal.woff2","fonts/sofia-sans-latin-ext-wght-normal.woff2","fonts/sofia-sans-latin-wght-normal.woff2","icons/apple-180.png","icons/icon-192.png","icons/icon-512.png","icons/mask-512.png","./","js/calc.js","js/content.js","js/exercises.js","js/fast.js","js/foods.js","js/her.js","js/main.js","js/micro.js","js/micro_data.js","js/native.js","js/pack.js","js/pwa.js","js/scan.js","js/screens.js","js/sheets.js","js/store.js","js/ui.js","js/zxing.js","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(async f => { const r = await fetch(new Request(f, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(f, r); })))));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('vasnaplo-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(V), r = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); return r || fetch(e.request); })());
});
