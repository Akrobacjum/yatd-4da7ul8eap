// You are the dungeon (web): network first, so a new version always wins; the cache only helps when the network is gone.
const C = 'yatd-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('Range')) return;
  const u = new URL(r.url);
  // Keep the reporting endpoint's credentials and no-store policy intact.
  if (u.pathname.endsWith('/web_settings.json') || u.pathname.endsWith('/web_config.json')) return;
  if (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  // 1.27.2: same-origin files are revalidated with the server (GitHub Pages lets the browser keep them 10 minutes, so a
  // fresh release did not show up right away)
  const net = u.origin === location.origin ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r);
  // Clone before returning the original stream. A slow or full cache
  // must never hold up a response, including the offline page.
  e.waitUntil(net.then(async res => {
    if (res.status !== 200 && !(res.type==='opaque' && u.origin!==location.origin)) return;
    if (res.headers.has('content-range')) return;
    const copy=res.clone(),tag=res.headers.get('etag');
    try {
      const cache=await caches.open(C);
      if (tag && tag.startsWith('"') && tag.endsWith('"')) {
        const old=await cache.match(r);
        if (old?.status===200 && old.headers.get('etag')===tag && old.url===res.url &&
            old.headers.get('content-type')===res.headers.get('content-type')) {
          copy.body?.cancel().catch(()=>{});
          return;
        }
      }
      await cache.put(r,copy);
    } catch (_) { if (!copy.bodyUsed) copy.body?.cancel().catch(()=>{}); }
  }).catch(()=>{}));
  e.respondWith(net.catch(()=>caches.match(r,{cacheName:C})));
});
