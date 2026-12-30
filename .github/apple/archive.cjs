'use strict'
// Build-time only. Archives in Git stay byte-for-byte unchanged. These three
// already share a base and the 0.39.6/7 readers require its exact byte ranges.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const shared=new Set(['0.39.5.html','0.39.6.html','0.39.7.html'])
async function openArchive399(){
 const data=document.getElementById('gh-gzip')
 let s=data.textContent.trim(),p=0
 data.remove()
 const input=new ReadableStream({pull(c){
   if(p>=s.length){s=null;c.close();return}
   const part=atob(s.slice(p,p+=65536)),b=new Uint8Array(part.length)
   for(let i=0;i<part.length;i++)b[i]=part.charCodeAt(i)
   c.enqueue(b)
 }})
 let html=await new Response(input.pipeThrough(new DecompressionStream('gzip'))).text()
 // A sandboxed game receives its own temporary storage in ydIsolatedBoot.
 // Apply the same exclusions as ydIsolateBuild would to uncompressed input.
 const embedded=!!Object.getOwnPropertyDescriptor(window,'ydArchiveHTML')?.get
 if(embedded)html=html.replace(/\x3clink\b[^>]*>/gi,'')
   .replace(/<script\x3e\s*(?:window\.YATD_WEB\s*=|if\(['"]serviceWorker['"] in navigator\))[^<]*<\/script>/gi,'')
 document.open()
 if(embedded)window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!e.repeat){
     e.stopImmediatePropagation();e.preventDefault()
     parent.postMessage('yd-archive-return','*')
   }
 },true)
 document.write(html)
 document.close()
}
function pack(bytes){
 const data=zlib.gzipSync(bytes,{level:6}).toString('base64')
 const page=Buffer.from('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gloomheart</title></head><body style="background:#0a0c15;color:#efdbb6"><p id="gh-msg">Gloomheart…</p><script id="gh-gzip" type="application/octet-stream">'+data+'</script><script>('+openArchive399.toString()+')().catch(()=>{document.getElementById("gh-msg").textContent="Otwórz archiwum w aktualnej przeglądarce. / Open the archive in an up-to-date browser."})</script></body></html>')
 if(page.length>=bytes.length)return bytes
 const a=page.indexOf('application/octet-stream">')+26,b=page.indexOf('</script>',a)
 assert(a>=26&&b>a&&zlib.gunzipSync(Buffer.from(page.toString('ascii',a,b),'base64')).equals(bytes))
 return page
}
module.exports={pack}
if(require.main===module){
 const target=process.argv[2];assert(target&&path.resolve(target)!==process.cwd())
 fs.mkdirSync(target,{recursive:true})
 let before=0,after=0,packed=0
 for(const name of fs.readdirSync('archiwum')){
   const file=path.join('archiwum',name),dest=path.join(target,name)
   if(!fs.statSync(file).isFile()){fs.cpSync(file,dest,{recursive:true});continue}
   const bytes=fs.readFileSync(file),data=name.endsWith('.html')&&!shared.has(name)?pack(bytes):bytes
   before+=bytes.length;after+=data.length;if(data!==bytes)packed++
   fs.writeFileSync(dest,data)
 }
 console.log('Verified archives', {packed,before,after})
}
