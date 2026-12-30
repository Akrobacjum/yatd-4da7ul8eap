'use strict';
// Backport the signed game to the 32 MiB readers. Change only the container,
// retain static pictures, game logic, the 0.39.8 sound bank and all archives.
const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const [input,out,config]=process.argv.slice(2)
const base=fs.readFileSync(input)
assert.equal(sha(base),'13753b6f1628521abcabfacfe261c8456237793bda19ec2fb65b26eee845eb48')
let html=base.toString('utf8')
function replace(s,a,b){
 const i=s.indexOf(a);assert(i>=0&&s.indexOf(a,i+1)<0,a.slice(0,40))
 return s.slice(0,i)+b+s.slice(i+a.length)
}
// Five printable script-safe digits (including HTML whitespace) carry
// 32 or 33 bits. No '<', NUL, carriage return or multi-byte characters.
function encode(bytes){
 const map=Buffer.from([9,10,12,...Array.from({length:95},(_,i)=>i+32).filter(n=>n!==60)])
 const n=bytes.length,result=Buffer.alloc(8+5*Math.ceil(n/4))
 result.write(n.toString(16).padStart(8,'0'))
 let bits=0,v=0,i=0,pos=8
 while(i<n||bits>0){
  while(bits<33&&i<n){v+=bytes[i++]*2**bits;bits+=8}
  const k=v%4294967296<4292372961?33:32
  let value=v%2**k
  v=Math.floor(v/2**k);bits-=k
  for(let j=0;j<5;j++){result[pos++]=map[value%97];value=Math.floor(value/97)}
  assert(value===0)
 }
 return result.toString('latin1',0,pos)
}
function decode97(s){
 const n=parseInt(s.slice(0,8),16),m=(s.length-8)/5
 if(!n||n>33554432||m%1||m<Math.ceil(n*8/33)||m>Math.ceil(n/4))throw Error('Size')
 const out=new Uint8Array(n)
 let v=0,bits=0,w=0
 for(let p=8;p<s.length;p+=5){
  let x=0
  for(let i=p+4;i>=p;i--){
   const c=s.charCodeAt(i)
   const d=c===9?0:c===10?1:c===12?2:c-29-(c>60)
   if(d<0||d>96||c===60||w>=n)throw Error('Digit')
   x=x*97+d
  }
  v+=x*(1<<bits);bits+=x%4294967296<4292372961?33:32
  while(bits>=8&&w<n){out[w++]=v&255;v=Math.floor(v/256);bits-=8}
 }
 if(w!==n||v)throw Error('Padding')
 return out
}
function recode(id,change=x=>x){
 const from=html.indexOf('>',html.indexOf('id="'+id+'"'))+1,to=html.indexOf('</script>',from)
 assert(from>0&&to>from)
 const raw=change(Buffer.from(html.slice(from,to),'base64'))
 const encoded=encode(raw)
 assert(raw.equals(decode97(encoded)))
 html=html.slice(0,from)+encoded+html.slice(to)
}
const tags=[...html.matchAll(/<script type="application\/octet-stream" id="gh25-([^"]+)">([^<]+)<\/script>\n?/g)]
assert.equal(tags.length,1999)
const atlas=tags.map(t=>t[1]+':'+t[2]).join('|')
assert.equal(sha(atlas),'76d14d1c41ebd42644e09e6ffe1ecbdd9df30046e0e651a35cb94dabb8bc2e75')
const first=tags[0].index,last=tags.at(-1).index+tags.at(-1)[0].length
assert.equal(last-first,tags.reduce((p,x)=>p+x[0].length,0))
html=html.slice(0,first)+html.slice(last)
let animation
recode('gh399',raw=>{
 const pack=JSON.parse(zlib.gunzipSync(raw))
 const ops=pack.rows.find(([id])=>id===183)[1]
 const j=ops.findIndex(s=>typeof s==='string'&&s.startsWith(' const paper399='))
 const graft=ops[j],start=graft.indexOf('})({')+3,end=graft.lastIndexOf(');')
 const cards=JSON.parse(graft.slice(start,end)),extra={}
 assert.equal(Object.keys(cards).length,44)
 for(const [name,list] of Object.entries(cards))extra[name]=list.map(row=>{
   const atlas={}
   assert(row.master&&row.wide)
   for(const k of ['motion','motionWide'])if(row[k]){
     assert(/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(row[k]))
     atlas[k]=row[k];delete row[k]
   }
   return atlas
 })
 animation=JSON.stringify(extra)
 const full=JSON.parse(JSON.stringify(cards))
 for(const [name,list] of Object.entries(full))list.forEach((v,i)=>Object.assign(v,extra[name][i]))
 assert.deepEqual(full,JSON.parse(graft.slice(start,end)))
 // Only image data may come from the network. Never feed response bytes
 // through the source decoder or inject them into an executable script.
 const join="\n  const extra399=window.__ghAtlas399;delete window.__ghAtlas399;\n  if(extra399)for(const [id,list] of Object.entries(plates))list.forEach((row,i)=>{for(const k of ['motion','motionWide']){const url=extra399[id]?.[i]?.[k];if(url&&url.startsWith('data:image/png;base64,'))row[k]=url}});"
 ops[j]=graft.slice(0,start).replace('graft399(plates){','graft399(plates){'+join)+JSON.stringify(cards)+graft.slice(end)
 return zlib.gzipSync(Buffer.from(JSON.stringify(pack)),{level:9})
})
recode('gh39-text')
recode('gh39-audio')
const prefix=',"art399":',pos=72086160
const art={offset:pos+prefix.length,size:Buffer.byteLength(animation),sha256:sha(animation)}
html=replace(html,"   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);","   return decode97(s);\n   "+decode97.toString())
html=replace(html,'   const bin=atob(s),a=new Uint8Array(bin.length);\n   for(let j=0;j<a.length;j++)a[j]=bin.charCodeAt(j);\n   return a','')
html=replace(html,'     function attach(data){','     const pack399=pack('+JSON.stringify(art)+');\n     function attach(data){')
html=replace(html,"if(allowSkip)say('Pobieranie ilustracji • 32 MB','Downloading artwork • 32 MB');","if(allowSkip)say('Pobieranie ilustracji • '+Math.round(size/1e6)+' MB','Downloading artwork • '+Math.round(size/1e6)+' MB');")
// Keep the old loader's offline fallback for uncached 395 art. Copy the
// locally signed 399 card and rune functions into that fallback as well.
html=replace(html,'     async function offline(current){','     async function offline(current,live=false){')
html=replace(html,'       return current.slice(0,newRunes)+old.slice(oldRunes,mark(old,faces,oldRunes))+',`       let legacy=old.slice(oldDeck,oldSigns);
       if(live){
         const start=mark(current,' const paper399=',newDeck);
         const at=mark(current,' function face(id,state={})',start);
         const more=current.slice(start,at);
         const handle=mark(current,'   if(r.v399)',at);
         const route=current.slice(handle,mark(current,'\\n',handle));
         const begin=mark(legacy,' function face(id,state={})');
         const dispatch=mark(legacy,'   const hidden=',begin);
         const rune=" const oldTall399=ART.runeTall;ART.rune=(id,rank=1)=>id==='cells'?uri(paper399(id,Math.max(0,Math.min(4,rank-1)),false,true,true)):prior.rune(id,rank);ART.runeTall=(id,rank=1)=>id==='cells'?uri(paper399(id,Math.max(0,Math.min(4,rank-1)),false,false,true)):oldTall399(id,rank);ART.runeCanvas=(id,tall=false,rank=1)=>id==='cells'?paper399(id,Math.max(0,Math.min(4,rank-1)),false,!tall,true).bitmap:prior.runeCanvas(id,tall,rank);";
         legacy=legacy.slice(0,begin)+more.replace('!still())entry','false)entry')+rune+legacy.slice(begin,dispatch)+route+'\\n'+legacy.slice(dispatch)
       }
       return current.slice(0,newRunes)+old.slice(oldRunes,mark(old,faces,oldRunes))+`)
html=replace(html,'current.slice(mark(current,faces,newRunes),newDeck)+old.slice(oldDeck,oldSigns)+current.slice(newSigns);','current.slice(mark(current,faces,newRunes),newDeck)+legacy+current.slice(newSigns);')
html=replace(html,"if(tags.length!==1999)throw Error('Missing bundled artwork');","if(tags.length!==1999)return offline(page);")
html=replace(html,`     if(document.querySelectorAll('script[id^="gh25-"]').length!==1999)throw Error('Missing bundled artwork');`,`     const artwork=await pack395.loadArt(true);
     if(artwork){
       attach(artwork);
       const motion=await pack399.loadArt(true);
       if(motion)window.__ghAtlas399=JSON.parse(new TextDecoder().decode(motion))
     }else code.textContent=await offline(code.textContent,true);`)
const packed=Buffer.from(html)
console.log({bytes:packed.length,sha:sha(packed),room:33554432-packed.length,art})
assert(packed.length<=33554432)
assert(!html.includes('\r')&&!html.includes('\0'))
assert.equal(html.split('window.YD.androidReports=true;').length,2)
assert(!html.includes('window.YD.desktopReports=true;'))
fs.writeFileSync(out,packed)
if(config){
 const current=fs.readFileSync(config)
 assert.equal(sha(current),'65decc091e8fe0c146bdc55c78796925cb3e45833b599ef584c1ebe4d7337ab8')
 assert.equal(current.subarray(pos).toString(),'}\n')
 assert.equal(current.subarray(39783894,72086159).toString(),atlas)
 const next=Buffer.concat([current.subarray(0,pos),Buffer.from(prefix+animation+'}\n')])
 assert.equal(sha(next.subarray(art.offset,art.offset+art.size)),art.sha256)
 assert.equal(sha(JSON.stringify(JSON.parse(next).art399)),art.sha256)
 fs.writeFileSync(config,next)
}else{
 fs.writeFileSync('still',atlas)
 fs.writeFileSync('motion',animation)
}
