'use strict'
// Replay deterministic leaf angles through real geometry, at the retained
// projection. Synchronous pixel reads here only, never on a playing frame.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const {file,fixture}=require('./display6.cjs')
let s=fixture(fs.readFileSync(file,'utf8'))
s=once(s,'function raster399(){','function raster399(self=globalThis){')
s=once(s,'       try{lane.worker.postMessage(lane.jobs)}',`       const state8=window.sheets8??={actors:new Map(),images:0,poses:0}
       for(const j of lane.jobs)if(!state8.actors.has(j.key))state8.actors.set(j.key,structuredClone(j))
       try{lane.worker.postMessage(lane.jobs)}`)
s=once(s,'             for(const image of data.images){',`             window.sheets8.images+=data.images.length
             window.sheets8.poses+=data.height.length
             for(const image of data.images){`)
s=once(s,'if(!c.skip8)prepareDoors8(c,v)','if(window.live8)freeDoors8(c);else if(!c.skip8)prepareDoors8(c,v)')
s=once(s,'const opening=Math.round(f),prev=gate.open391;',`const opening=window.angle8?window.angle8(gate):Math.round(f),prev=gate.open391;`)
s=once(s,'};canvas.getCamera39=()=>',`};
window.poses8=()=>{
   let result
   const dest={postMessage(v){result=v}}
   raster399(dest)
   const {actors,images,poses}=window.sheets8,jobs=[...actors.values()]
   dest.onmessage({data:structuredClone(jobs)})
   const surface=()=>new OffscreenCanvas(224,160).getContext('2d',{willReadFrequently:true})
   const g=surface(),d=surface(),colors=p=>new Uint32Array(p.getImageData(0,0,224,160).data.buffer)
   let i=0,bad=0,heights=0,painted=0
   for(const image of result.images){
      for(let x=0;x<image.width;x+=224,i++){
         g.clearRect(0,0,224,160);d.clearRect(0,0,224,160)
         const {person,options}=jobs[i]
         const h=GHCast39.draw(g,person,112,135,{...options,office6:true,scale:1,events:false,vfx:false,reduceMotion:false})
         if(h!==result.height[i])heights++
         d.drawImage(image,x,0,224,160,0,0,224,160)
         const a=colors(g),b=colors(d)
         for(let j=0;j<a.length;j++){
            if(a[j]!==b[j])bad++
            if(a[j])painted++
         }
      }
      image.close()
   }
   return {images,poses,n:i,packed:result.images.length,bad,heights,painted}
}
window.replay8=()=>{
    source.manual39=true;still39=true;manual39();ratio=1
    time39=8;dx=0;dy=0
    const {gl,stats}=engineV3,W=canvas.width,H=canvas.height
    const eyes=new Uint8Array(W*H*4)
    function grab(){
       gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,eyes)
       return new Uint32Array(eyes.buffer)
    }
    const test=portals391[3],all=portals391.length
    const angle=(gate,t)=>gate===test?t%13:(portals391.indexOf(gate)*5+3)%13
    const at=(t,x=0,y=0)=>{
       window.angle8=g=>angle(g,t);dx=x;dy=y
       const b=stats.tris,j=stats.calls,n=stats.sillDraws8
       refresh()
       return [stats.tris-b,stats.calls-j,stats.sillDraws8-n]
    }
    const diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n}
    // Reference path renders the same doors independently of the cache.
    window.live8=true;frame392.k=null
    const live=at(0),reference=grab().slice()
    const base=at(1),next=grab().slice()
    window.live8=false;frame392.k=null
    at(0)
    const start=diff(reference,grab()),first=at(1),middle=diff(next,grab())
    const bakes=stats.bakes6
    let panTris=0,panCalls=0
    for(let i=1;i<=16;i++){
       const [tr,c]=at(1,i*8,5*i-32)
       panTris+=tr;panCalls+=c
    }
    at(1)
    let moved=diff(next,grab()),bad=0
    for(let t=2;t<=13;t++)at(t)
    const end=diff(reference,grab())
    // Exercise every hinge, every direction and disappearance of the
    // old leaf silhouette when crossing from open to closed.
    for(let t=0;t<=13;t++){
       window.angle8=g=>(t+portals391.indexOf(g)*3)%13;refresh()
       if(!t)reference.set(grab())
    }
    bad=diff(reference,grab())
    const result={all,live,base,first,start,middle,end,moved,bad,panTris,panCalls,rebakes:stats.bakes6-bakes,
      bytes:stats.sillBytes8,draws:stats.sillDraws8,candidates:stats.sillCandidates8,err:gl.getError()}
    window.angle8=null;ratio=1.2;refresh()
    result.released=stats.sillBytes8===0&&stats.retainedBytes6===0
    return result
};canvas.getCamera39=()=>`)
const width=+process.env.WIDTH||1536,height=+process.env.HEIGHT||864,dpr=+process.env.DPR||1.25
run(s,async p=>{
   await p.evaluate(()=>startDesk6())
   await p.waitForFunction(()=>window.replay8&&window.v3stats?.scene==='office')
   await p.evaluate(()=>office6.frame(true));await p.waitForTimeout(330)
   await p.waitForFunction(()=>window.sheets8?.poses>400)
   const a=await p.evaluate(()=>poses8())
   console.log(a)
   assert(a.images<a.poses*.5&&a.n>=40&&a.painted>1000&&a.packed===Math.ceil(a.n/4))
   assert.equal(a.heights,0);assert.equal(a.bad,0)
   const z=await p.evaluate(()=>replay8())
   console.log(z)
   assert.equal(z.err,0);assert(z.released)
   assert(z.all>=48&&z.bytes>0&&z.draws<z.candidates)
   assert(z.first[0]<z.base[0]*.15&&z.first[1]<z.base[1]*.15&&z.first[2]>0)
   assert.equal(z.rebakes,0);assert.equal(z.panTris,0);assert.equal(z.panCalls,16)
   assert.deepEqual([z.start,z.middle,z.end,z.moved,z.bad],[0,0,0,0,0])
   console.log('PASS all door poses, single-door updates, colour, depth, pan and release')
},{gpu:true,context:{viewport:{width,height},hasTouch:false,isMobile:false,deviceScaleFactor:dpr}})
.then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,1024));process.exit(1)})
