'use strict';
// During Pages deployment, the builder pins a SHA-256 digest for every file.
// A broken transfer never replaces a working offline installation.
const release = {"version":"0.39.6","id":"84000bd4d5b0e0838a54b97bb29b657b3aca110ed801085c2c7caca93fb21db2","files":[["index.html","63251c3db5232ca718b4b3db2331b1a2fa5ac7270ff9a67339d3eb7f97d2d664",17781,"text/html; charset=utf-8"],["launch.js","209cdf5b2ccf520c33f4a5eb7f287ac4a761e68c1ff81ce155eb9b117834116f",3396,"text/javascript; charset=utf-8"],["manifest.webmanifest","cd8df2db4282faaf53ddb9394f5e6a10eb39130073b161692ce1ccddd2aa0bc7",811,"application/manifest+json"],["../apple-touch-icon.png","b3af3d4591e5dbc0b7a520bbb16046d57e88ab5ddd6cbc74675b7836e118af45",45572,"image/png"],["../icon-192.png","3d94221f7456e5c708802e2d2c03da5b23fb91069f8b2eeff7b5cebaa23c427e",50552,"image/png"],["../icon-512.png","e7eb858bf0dbe524c1b66125f40d78e63350f3556a4beb282226bfe380f2b157",235775,"image/png"],["../icon-maskable-512.png","9e85ebdd20d206083b333a198ead9e8468f9496b204a7bfd93dbe1a29887c232",267503,"image/png"],["play.html","94f9b80430dff1b8604825455110897eb6e7bd12e34c939135139d11c783779f",72551286,"text/html; charset=utf-8"]]};
const scope = self.registration.scope;
const key = 'gloomheart-apple:' + new URL(scope).pathname + ':';
const current = key + release.id;
const url = path => new URL(path, scope).href;
const names = new Map(release.files.map(([path])=>[url(path),path]));
names.set(scope, 'index.html');
const hex = bytes => Array.from(new Uint8Array(bytes), x=>x.toString(16).padStart(2,'0')).join('');

async function matches(data,hash,size) {
  return data.byteLength===size && hex(await crypto.subtle.digest('SHA-256',data))===hash;
}
// Reuse only from this installation scope. New hashes and MIME types
// always come from the deployment manifest, never the old cache.
async function previousData(name, resource, hash, size) {
  if (!name || size>1024*1024) return null;
  try {
    const saved=await caches.match(resource,{cacheName:name});
    if (saved?.status===200) {
      const data=await saved.arrayBuffer();
      if (await matches(data,hash,size)) return data;
    }
  } catch (_) {}
  return null;
}
async function install() {
  const cache = await caches.open(current);
  try {
    const previous=(await caches.keys().catch(()=>[])).reverse().find(n=>n.startsWith(key)&&n!==current);
    for (const [file, hash, size, mime] of release.files) {
      const resource = url(file);
      let data=await previousData(previous,resource,hash,size);
      if (!data) {
        const request = new URL(resource);
        request.searchParams.set('gh',hash.slice(0,20));
        const response = await fetch(request.href, {cache:'no-store', credentials:'omit', redirect:'error'});
        if (response.status !== 200) throw Error('Download failed: '+file);
        data = await response.arrayBuffer();
        if (!await matches(data,hash,size)) throw Error('Unexpected game data: '+file);
      }
      await cache.put(resource,new Response(data,{headers:{
        'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'
      }}));
    }
  } catch (error) {
    await caches.delete(current);
    throw error;
  }
  await self.skipWaiting();
}
self.addEventListener('install', e=>e.waitUntil(install()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  await self.clients.claim();
  for (const name of await caches.keys()) {
    if (name.startsWith(key) && name !== current) await caches.delete(name);
  }
})()));
self.addEventListener('fetch', e=>{
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('Range')) return;
  const address = new URL(req.url);
  address.search = ''; address.hash = '';
  const file = names.get(address.href);
  if (!file) return; // No player data, archives or cloud requests in this cache.
  e.respondWith((async()=>{
    const saved = await caches.match(url(file),{cacheName:current}).catch(()=>null);
    if (saved) return saved;
    return fetch(req,{cache:'no-cache'});
  })());
});
