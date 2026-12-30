'use strict'
// Use the same software pixel surface as hero panels and the raid, at native resolution.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
async function frames(){
 const ids=['hound','salamander','toad','homunculus','armadillo','scribe','charcoal','badger','banshee','vulture','drummer']
 const board=document.createElement('canvas'),out=board.getContext('2d')
 board.width=168*9;board.height=136*ids.length
 out.imageSmoothingEnabled=false
 out.fillStyle='#24212d';out.fillRect(0,0,board.width,board.height)
 const c=document.createElement('canvas');c.width=168;c.height=136
 const g=c.getContext('2d',{willReadFrequently:true})
 g.imageSmoothingEnabled=false
 const values={},splits=[],clipped=[]
 function checkParts(p,w,h,id,rank,frame){
   const seen=new Uint8Array(w*h),queue=new Int32Array(w*h),parts=[]
   let border=false
   for(let j=0;j<w*h;j++){
     if(seen[j]||p[4*j+3]<120)continue
     queue[0]=j;seen[j]=1
     let size=1
     for(let k=0;k<size;k++){
       const q=queue[k],x=q%w,y=Math.floor(q/w)
       if(!x||!y||x===w-1||y===h-1){border=true;continue}
       for(const n of [q-1,q+1,q-w,q+w,q-w-1,q-w+1,q+w-1,q+w+1]){
         if(seen[n]||p[4*n+3]<120)continue
         seen[n]=1;queue[size++]=n
       }
     }
     if(size>=8)parts.push([size,j%w,Math.floor(j/w)])
   }
   if(parts.length>1)splits.push([id,rank,frame,parts.sort((a,b)=>b[0]-a[0])])
   if(border)clipped.push([id,rank,frame])
 }
 
 for(const [index,id] of ids.entries()){
   const levels=[]
   for(let rank=0;rank<4;rank++){
     const a={type:id,lvl:Math.min(rank+1,3),branch:rank===3?'B':'A'}
     const hashes=new Set(),ink=[]
     for(let frame=-1;frame<21;frame++){
       g.clearRect(0,0,c.width,c.height)
       const res=GHCast39.draw(g,a,84,124,{scale:1,pose:frame<0?'idle':'attack',time:Math.max(frame,0)/12,face:1,progress:Math.max(frame,0)/20,vfx:false,hit:true,events:false,transition:false})
       const b=g.getImageData(0,0,c.width,c.height).data
       checkParts(b,c.width,c.height,id,rank,frame);let size=0,hash=1
       for(let i=3;i<b.length;i+=4)if(b[i]){
         size++;hash=Math.imul(hash^(i+b[i-3]+b[i-2]*256+b[i-1]*65536),16777619)>>>0
       }
       if(!res||!size)throw Error('Missing '+id+' '+rank+' '+frame)
       ink.push(size)
       if(frame<0)levels.push(hash)
       else hashes.add(hash)
       if(frame<0||rank===3&&frame%5===0){
         const x=168*(frame<0?rank:4+frame/5),y=index*136
         out.drawImage(c,x,y)
         out.fillStyle='#dec9a7';out.font='11px monospace'
         out.fillText(frame<0?id+' '+['I','II','III A','III B'][rank]:'III B '+frame*5+'%',x+4,y+12)
       }
     }
     ;(values[id]??=[]).push({poses:hashes.size,min:Math.min(...ink),max:Math.max(...ink)})
   }
   if(new Set(levels).size!==4)throw Error('Repeated form '+id)
 }
 return {values,splits,clipped,png:board.toDataURL()}
}
;(async()=>{
 const raw=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 console.log('Visual14Actors',sha(raw))
 const html=once(raw,'  function frame(now) {','  function frame(now) {return;')
 const {output:r,blocks}=await probe(html,p=>p.evaluate(frames),{gpu:true,context:{reducedMotion:'no-preference'}})
 console.log('splits',r.splits.length,'clipped',r.clipped.length)
 assert.deepEqual(r.clipped,[])
 // Only intentional wisps, the thrown soil during a scoop, the accents
 // around drumsticks and the forward sound arcs leave the body.
 for(const [id,rank,frame,[main,...parts]] of r.splits){
   for(const [size,x,y] of parts){
     const effect=id==='banshee'&&(size<=8&&x<60||frame>=10&&frame<=16&&x>94)
        ||id==='badger'&&frame>=9&&frame<=17&&x>99
        ||id==='drummer'&&frame>=10&&frame<=14&&size<26
     assert(effect,JSON.stringify({id,rank,frame,size,x,y}))
   }
 }
 if(process.env.SHOTS12){
   fs.mkdirSync(process.env.SHOTS12,{recursive:true})
   fs.writeFileSync(path.join(process.env.SHOTS12,'splits14.json'),JSON.stringify([r.splits,r.clipped]))
 
   fs.mkdirSync(process.env.SHOTS12,{recursive:true})
   fs.writeFileSync(path.join(process.env.SHOTS12,'actors12.png'),Buffer.from(r.png.split(',')[1],'base64'))
 }
 for(const [id,forms] of Object.entries(r.values)){
   console.log(id,forms.map(q=>q.poses))
   assert(forms.every(q=>q.poses>1&&q.min>16))
 }
 console.log('PASS Visual14Actors',Object.keys(r.values).length*4*22,blocks)
})().catch(err=>{console.error(err.stack?.slice(0,700));process.exitCode=1})
