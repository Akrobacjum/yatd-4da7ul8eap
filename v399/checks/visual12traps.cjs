'use strict'
// V9 reference rasterizer, real trap meshes and event poses, no lighting overrides.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
async function test(){
 const types=[...Object.keys(GHArt399.slots),'gate','returngate']
 const layer=Place39.create({load:group=>{
   if(group!=='trap-E')throw Error('Unexpected bank '+group)
   return Uint8Array.from(atob(document.getElementById('gh394-6').textContent),c=>c.charCodeAt(0))
 }})
 const items=types.map((type,i)=>({x:i+1,y:2,type,lvl:3,branch:'B',anim:1}))
 const scene=await layer.prepare({fl:{items,phase:'raid',time:4},WW:32,WH:6})
 if(scene.list.length!==24)throw Error('Scene incomplete')
 const W=196,H=230,X=58,Y=29,Z=63
 const frame=document.createElement('canvas'),g=frame.getContext('2d',{willReadFrequently:true})
 frame.width=W;frame.height=H
 const sheets=[],reports=[]
 const gate=layer.v3Bank.packs.get('trap-E').models
 for(const rank of ['I','II','IIIA','IIIB']){
   const {v}=gate['returngate-'+rank].v8extra
   const z=v.filter((_,i)=>i%3===2)
   if(!(z.some(n=>n<.1)&&z.some(n=>n>1.2)))throw Error('Return gate mark '+rank)
 }
 for(let i=0;i<types.length;i++){
   if(i%6===0){
     const el=document.createElement('canvas')
     el.width=8*W;el.height=Math.min(6,types.length-i)*H
     const pen=el.getContext('2d')
     pen.fillStyle='#24212d';pen.fillRect(0,0,el.width,el.height)
     sheets.push(el)
   }
   const id=types[i],p=scene.list.find(q=>q.id===id)
   const view={W,H,X,Y,Z,project:(x,y,z)=>[W*.5+(x-p.x-y+p.y)*X,H*.69+(x-p.x+y-p.y)*Y-(z-p.z)*Z]}
   const out=sheets.at(-1).getContext('2d')
   const loot=id==='purse'||id==='forgery'
   const idle=new Set(),motion=new Set()
   const ranks=loot?['I']:['I','II','IIIA','IIIB']
   for(const [rank,variant] of ranks.entries()){
     const sample={...p,variant}
     const current={...scene,list:[sample]}
     for(let j=0;j<(loot?1:13);j++){
       sample.event={cell:p.cell,verified39:true,progress:j/12,rest39:false}
       g.clearRect(0,0,W,H)
       const res=layer.draw(g,current,view,{effects:false})
       if(!res.stats.triangles||res.missing.length)throw Error('Absent model '+id)
       const pixels=g.getImageData(0,0,W,H).data
       let hash=1,ink=0
       for(let k=3;k<pixels.length;k+=4)if(pixels[k]){
         ink++;hash=Math.imul(hash^(k+pixels[k-3]+pixels[k-2]*256+pixels[k-1]*65536),16777619)>>>0
       }
       if(!ink)throw Error('Empty frame '+id+' '+variant+' '+j)
       if(!j)idle.add(hash)
       if(rank===3)motion.add(hash)
       if(!j||rank===3&&j%3===0){
         const x=W*(j?3+j/3:rank),y=H*(i%6)
         out.drawImage(frame,x,y)
         out.fillStyle='#dec9a7';out.font='11px monospace'
         out.fillText(j?'III B '+Math.round(100*j/12)+'%':id+' '+variant,x+3,y+12)
       }
     }
   }
   reports.push([id,idle.size,motion.size])
 }
 return {png:sheets.map(c=>c.toDataURL()),reports}
}
;(async()=>{
 const raw=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 console.log('Visual12Traps',sha(raw))
 const html=once(raw,'  function frame(now) {','  function frame(now) {return;')
 const {output:r,blocks}=await probe(html,p=>p.evaluate(test),{gpu:true,context:{reducedMotion:'no-preference'}})
 if(process.env.SHOTS12){
   fs.mkdirSync(process.env.SHOTS12,{recursive:true})
   for(const [i,png] of r.png.entries())fs.writeFileSync(path.join(process.env.SHOTS12,'traps12-'+i+'.png'),Buffer.from(png.split(',')[1],'base64'))
 }
 console.log(JSON.stringify(r.reports))
 for(const [id,levels,active] of r.reports){
   if(['purse','forgery'].includes(id))assert.equal(levels,1)
   else {assert.equal(levels,4,id+' visual ranks');assert(active>1,id+' activation')}
 }
 console.log('PASS Visual12Traps',blocks)
})().catch(err=>{console.error(err.stack?.slice(0,700));process.exitCode=1})
