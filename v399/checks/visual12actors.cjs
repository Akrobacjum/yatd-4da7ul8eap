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
 const values={}
 for(const [index,id] of ids.entries()){
   const levels=[]
   for(let rank=0;rank<4;rank++){
     const a={type:id,lvl:Math.min(rank+1,3),branch:rank===3?'B':'A'}
     const hashes=new Set(),ink=[]
     for(let frame=-1;frame<21;frame++){
       g.clearRect(0,0,c.width,c.height)
       const res=GHCast39.draw(g,a,84,124,{scale:1,pose:frame<0?'idle':'attack',time:Math.max(frame,0)/12,face:1,progress:Math.max(frame,0)/20,vfx:false,hit:true,events:false,transition:false})
       const b=g.getImageData(0,0,c.width,c.height).data
       let size=0,hash=1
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
 return {values,png:board.toDataURL()}
}
;(async()=>{
 const raw=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 console.log('Visual12Actors',sha(raw))
 const html=once(raw,'  function frame(now) {','  function frame(now) {return;')
 const {output:r,blocks}=await probe(html,p=>p.evaluate(frames),{gpu:true,context:{reducedMotion:'no-preference'}})
 if(process.env.SHOTS12){
   fs.mkdirSync(process.env.SHOTS12,{recursive:true})
   fs.writeFileSync(path.join(process.env.SHOTS12,'actors12.png'),Buffer.from(r.png.split(',')[1],'base64'))
 }
 for(const [id,forms] of Object.entries(r.values)){
   console.log(id,forms.map(q=>q.poses))
   assert(forms.every(q=>q.poses>1&&q.min>16))
 }
 console.log('PASS Visual12Actors',Object.keys(r.values).length*4*22,blocks)
})().catch(err=>{console.error(err.stack?.slice(0,700));process.exitCode=1})
