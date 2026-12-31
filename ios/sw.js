'use strict';
// During Pages deployment, the builder pins a SHA-256 digest for every file.
// A broken transfer never replaces a working offline installation.
const release = {"version":"0.40.2","id":"f100b9b011387f7de6c381ef2e2878201b62653b143f40d084a99d2abddae896","files":[["index.html","63251c3db5232ca718b4b3db2331b1a2fa5ac7270ff9a67339d3eb7f97d2d664",17781,"text/html; charset=utf-8"],["launch.js","209cdf5b2ccf520c33f4a5eb7f287ac4a761e68c1ff81ce155eb9b117834116f",3396,"text/javascript; charset=utf-8"],["manifest.webmanifest","cd8df2db4282faaf53ddb9394f5e6a10eb39130073b161692ce1ccddd2aa0bc7",811,"application/manifest+json"],["../apple-touch-icon.png","b3af3d4591e5dbc0b7a520bbb16046d57e88ab5ddd6cbc74675b7836e118af45",45572,"image/png"],["../icon-192.png","3d94221f7456e5c708802e2d2c03da5b23fb91069f8b2eeff7b5cebaa23c427e",50552,"image/png"],["../icon-512.png","e7eb858bf0dbe524c1b66125f40d78e63350f3556a4beb282226bfe380f2b157",235775,"image/png"],["../icon-maskable-512.png","9e85ebdd20d206083b333a198ead9e8468f9496b204a7bfd93dbe1a29887c232",267503,"image/png"],["play.html","ec8f3956dffd79ca85e99c908739d2fbe5953522481184df5b8cf419321b3d8e",85426627,"text/html; charset=utf-8"]],"deltas":[{"baseId":"98054c0fe2ea976b08c9cebfac31dd8249f0b990272e887e0ac6a3591fa20157","from":"37b685fbd09a35e7ace5d72323964b908973862c65492cc5804453d7cf99bfa5","size":42608,"hash":"86e024cc03240d194630a1f91305e00a49689dcd5be767c4cae6049b8726d427"},{"baseId":"d9480622fd00f5f35dd1dff973876b8c5b0244ad996856b37a7d5416507a70ff","from":"935665f9c1cc1af881302df62b325da8d4e61b533e2d6e7a8421e617ac750a01","size":43587,"hash":"4c526b5f2419d50199f3a3d6f97d517f2d9a0fe86eb339bd1e08014cc83880c1"},{"baseId":"97c1a603c0a8339c5b9e6c1701d54a085e80c2b99f22cb80a91b4d13ee920821","from":"c6844a679cd5af630bebfdcbd15d71ae8e1da683ffcb9667ac6a88d00a2ad223","size":40973,"hash":"b107a95dc8d4d0973bed691d5aa190b47eca30a8afb5817d68cdc4d005cc73e2"},{"baseId":"ea790181c178bc26b8245bb9f0d76a773a007b3a65846c5aaa958f9c4c0f05b4","from":"ddc8a04d92f9c84c9621b69d89a777628f614ef4ca7639702b0acb696c732ee6","size":419328,"hash":"f57dc14ca703841290f9d69b819f6402374a57706941b88c815aebfb6dc4af1c"}]};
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
  if (!name) return null;
  try {
    const saved=await caches.match(resource,{cacheName:name});
    if (saved?.status===200) {
      const data=await saved.arrayBuffer();
      if (await matches(data,hash,size)) return data;
    }
  } catch (_) {}
  return null;
}
// Fixed-length, bounded reads. Never buffer the whole old and new page together.
async function receive(path,size,hash) {
  const request=new URL(url(path));
  request.searchParams.set('gh',hash.slice(0,20));
  const control=new AbortController();
  const timer=setTimeout(()=>control.abort(),path.endsWith('.bin')?24000:110000);
  try {
    const response=await fetch(request.href,{cache:'no-store',credentials:'omit',redirect:'error',signal:control.signal});
    if(response.status!==200)throw Error('HTTP '+response.status);
    const reader=response.body.getReader(),out=new Uint8Array(size);
    let pos=0;
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if(value.length>size-pos)throw Error('Oversize response');
      out.set(value,pos);pos+=value.length;
    }
    if(pos!==size||!await matches(out,hash,size))throw Error('Bad content '+path);
    return out;
  } finally {clearTimeout(timer);control.abort()}
}

async function applyDelta(saved,d,from,hash,size) {
  const view=new DataView(d.buffer,d.byteOffset,d.length);
  const old=view.getUint32(4),count=view.getUint32(12);
  if(view.getUint32(0)!==0x47485531||!old||old>134217728||view.getUint32(8)!==size||
     !count||count>65536||hex(d.subarray(16,48))!==from||hex(d.subarray(48,80))!==hash)
    throw Error('Bad patch header');
  const reader=saved.body.getReader(),out=new Uint8Array(size);
  let p=80,w=0,r=0,chunk=new Uint8Array(0);
  async function advance(end,copy) {
    if(end<r||end>old)throw Error('Bad source');
    while(r<end) {
      if(!chunk.length){
        const {value,done}=await reader.read();
        if(done||value.length>old-r)throw Error('Invalid source');
        chunk=value;
      }
      const n=Math.min(end-r,chunk.length);
      if(copy){out.set(chunk.subarray(0,n),w);w+=n}
      chunk=chunk.subarray(n);r+=n;
    }
  }
  try {
    for(let i=0;i<count;i++){
      const op=view.getInt32(p),n=Math.abs(op);p+=4;
      if(!n||n>size-w)throw Error('Bad length');
      if(op<0){
        if(n>d.length-p)throw Error('Truncated patch');
        out.set(d.subarray(p,p+n),w);p+=n;w+=n;
      }else{
        const at=view.getUint32(p);p+=4;
        await advance(at,false);await advance(at+n,true);
      }
    }
    if(w!==size||p!==d.length||!await matches(out,hash,size))throw Error('Bad result');
    return out;
  } finally {await reader.cancel().catch(()=>{})}
}

async function gameData(names,resource,hash,size){
  const previous=names[0];
  if(!previous)return null;
  try {
    const meta=release.deltas.find(x=>names.includes(key+x.baseId));
    const saved=await caches.match(resource,{cacheName:meta?key+meta.baseId:previous});
    if(saved?.status!==200)return null;
    if(meta){
      const d=await receive('delta/'+hash+'/'+meta.from+'.bin',meta.size,meta.hash);
      return await applyDelta(saved,d,meta.from,hash,size);
    }
    // Older installations lack the digest header. Avoid a 70 MiB speculative
    // read unless this is the same page or a pre-delta installation.
    const tag=saved.headers.get('X-GH-SHA256');
    if(tag&&tag!==hash)return null;
    const bytes=await saved.arrayBuffer();
    if(await matches(bytes,hash,size))return bytes;
  }catch(_){}
  return null;
}

async function install() {
  const before=await caches.keys();
  const cache = await caches.open(current);
  try {
    const previous=before.reverse().filter(n=>n.startsWith(key)&&n!==current&&/^[0-9a-f]{64}$/.test(n.slice(key.length)));
    for (const [file, hash, size, mime] of release.files) {
      const resource = url(file);
      let data=file==='play.html'?await gameData(previous,resource,hash,size):
          await previousData(previous[0],resource,hash,size);
      if(!data)data=await receive(file,size,hash);
      await cache.put(resource,new Response(data,{headers:{
        'X-GH-SHA256':hash,'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'
      }}));
    }
  } catch (error) {
    if(!before.includes(current))await caches.delete(current);
    throw error;
  }
  await self.skipWaiting();
}
self.addEventListener('install', e=>e.waitUntil(install()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  await self.clients.claim();
  for (const name of await caches.keys()) {
    if (name.startsWith(key) && name !== current && /^[0-9a-f]{64}$/.test(name.slice(key.length))) await caches.delete(name);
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
    const [,hash,size,mime]=release.files.find(row=>row[0]===file);
    try {
      const data=await receive(file,size,hash);
      const reply=new Response(data,{headers:{'Content-Type':mime,'X-Content-Type-Options':'nosniff','X-GH-SHA256':hash}});
      const c=await caches.open(current);
      await c.put(url(file),reply.clone()).catch(()=>{});
      return reply;
    } catch(_){return Response.error()}
  })());
});
