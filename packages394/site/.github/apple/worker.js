'use strict';
// During Pages deployment, the builder pins a SHA-256 digest for every file.
// A broken transfer never replaces a working offline installation.
const release = __GH_BUILD__;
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
