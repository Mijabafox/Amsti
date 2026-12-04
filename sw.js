// Offline-Modus: App-Dateien, zuletzt geladene Daten, Bilder und Kartenkacheln werden zwischengespeichert.
const V = 'amsti-v13';
const SHELL = ['/', '/index.html', '/app.js', '/styles.css', '/manifest.webmanifest', '/vendor/leaflet.js', '/vendor/leaflet.css', '/vendor/leaflet.markercluster.js', '/vendor/MarkerCluster.css', '/vendor/MarkerCluster.Default.css', '/vendor/chart.umd.js', '/vendor/fonts/archivo.woff2', '/vendor/fonts/inter.woff2', '/images/hero.jpg', '/images/icon-192.png'];
const DATA_FIRST = ['/api/state']; // immer frisch, offline letzter Stand
const SWR = ['/api/places', '/api/weather', '/api/fx', '/api/gplace', '/api/route', '/api/preview'];
const IMG = ['/api/img', '/api/gphoto', '/api/photo', '/images/'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(V + '-shell').then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !k.startsWith(V)).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });

async function trim(name, max) { const c = await caches.open(name); const ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }
async function networkFirst(req, name) {
  const c = await caches.open(name);
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
  catch (e) { const hit = await c.match(req); if (hit) { const h = new Headers(hit.headers); h.set('x-offline', '1'); return new Response(await hit.blob(), { status: 200, headers: h }); } throw e; }
}
async function staleWhileRevalidate(req, name, max) {
  const c = await caches.open(name); const hit = await c.match(req);
  const net = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); if (max) trim(name, max); } return r; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    // Sprachnachrichten direkt laden: Safari braucht Range-Anfragen, die der Cache nicht kann
    if (req.headers.has('range') || (u.pathname.startsWith('/api/photo') && (/^vo_/.test(u.searchParams.get('id') || '') || u.searchParams.has('dl') || u.searchParams.has('stats')))) return;
    if (DATA_FIRST.some((p) => u.pathname.startsWith(p))) return e.respondWith(networkFirst(req, V + '-data'));
    if (SWR.some((p) => u.pathname.startsWith(p))) return e.respondWith(staleWhileRevalidate(req, V + '-api', 600));
    if (IMG.some((p) => u.pathname.startsWith(p))) return e.respondWith(staleWhileRevalidate(req, V + '-img', 300));
    if (req.mode === 'navigate') return e.respondWith(networkFirst(req, V + '-shell').catch(() => caches.match('/index.html')));
    // App-Dateien immer frisch holen, nur ohne Netz aus dem Speicher (sonst hängt eine alte Version fest)
    if (/^\/(app\.js|styles\.css|index\.html|manifest\.webmanifest)?$/.test(u.pathname)) return e.respondWith(networkFirst(req, V + '-shell').catch(() => caches.match(req)));
    return e.respondWith(staleWhileRevalidate(req, V + '-shell'));
  }
  if (/tile\.openstreetmap\.org$/.test(u.hostname)) return e.respondWith(staleWhileRevalidate(req, V + '-tiles', 1500));
});

// Push-Erinnerungen
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Amsterdam', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Amsterdam Crew-Guide', { body: d.body || '', tag: d.tag || 'amsti', icon: '/images/icon-192.png', badge: '/images/icon-192.png', data: { url: d.url || '/#plan' }, renotify: true }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/#plan';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { for (const c of cs) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } } return self.clients.openWindow(url); }));
});
