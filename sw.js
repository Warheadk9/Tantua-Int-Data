// Lets the portal open without internet. Keep this file next to index.html.
// The page itself is fetched from the internet first (so updates show straight away) and only falls back to the saved copy when offline.
const C = 'tantua-portal-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('googleapis.com')) return; // Firebase data handles its own offline storage
  const page = r.mode === 'navigate' || u.pathname === '/' || u.pathname.endsWith('/index.html');
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; });
    if (page) return net.catch(() => hit);   // pages: internet first
    return hit || net.catch(() => hit);       // libraries: saved copy first
  }));
});
