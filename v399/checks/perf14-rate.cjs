'use strict'
// Node-only active drawing decisions on synthetic RAF timings. No claim
// about device performance, GPU timings, temperature or scan-out.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
let candidate=read(process.argv[2])
if(process.argv.includes('--apply'))candidate=require('../perf14.cjs')(candidate)
const base=read(process.argv[3])
function engine(text){
  const block=(a,b)=>{const i=text.indexOf(a),j=text.indexOf(b,i);assert(i>=0&&j>i,a);return text.slice(i,j)}
  const frame=block('  function frame(now) {','    FP.last = now; FP.wake = false;')
  const decide=frame.slice(frame.lastIndexOf('    } else {')+12)
  const fp={}
  return new Function('FP',block('function pace398(','  const FP = {')+block('function qualityPolicy39(){','  const policy39=qualityPolicy39()')+
    `function draw(now,mode){
       const GFX={auto:mode},iv=1000/mode,trace398={on:false},kick=()=>{};
       {${decide}
       return true
     }
     return {controller:qualityPolicy39().controller,draw,fp:FP}`)(fp)
}
const orig=engine(base),now=engine(candidate)
// Keep the original file and all 48 assertions. Replace the single gate
// with actual active frame code. #74 removed both auto-mode ceilings.
let suite=read(require.resolve('../../tests/adaptive-398.cjs'))
assert(suite.includes('if(!pace398(fp,t,iv))continue;'))
assert(suite.includes('assert(Math.abs(a.frames-mode*16)<3);'))
suite=suite.slice(suite.indexOf('let n=0;')).replace('if(!pace398(fp,t,iv))continue;','if(!draw(t,mode))continue;')
 .replace('assert(Math.abs(a.frames-mode*16)<3);','assert.equal(a.frames,Math.ceil(hz*16));')
new Function('assert','qualityPolicy39','draw','fp',suite+';assert.equal(n,48)')(assert,()=>now,now.draw,now.fp)
let checks=0
for(const mode of [30,60])for(const hz of [59.94,60,72,75,90,100,119.88,120,144,165,180,240]){
 const c=now.controller();c.select(mode,0)
 for(const offset of [0,57000]){
    let count=0
    for(let i=0;i<20*hz;i++){
      const t=offset+i*1000/hz
      if(now.draw(t,mode)){count++;assert.equal(c.note(t,3,true,true),null)}
    }
    assert.equal(count,Math.ceil(20*hz))
    assert(c.read().lastSample.max<17)
    assert.equal(c.read().level,0)
    c.suspend();assert.equal(c.read().lastSample,null)
    checks++
 }
}
console.log('PASS',checks,'active 20 s windows including 37 s suspension and resume')
function edge(engine,mode,limit){
 const c=engine.controller()
 c.select(mode,0);engine.fp.due=0
 let t=0,lvl=0,below=0,fail=0,events=[],restored=null,probe=false
 // A renderer hitting a refresh deadline or missing it if one preset too high.
 // The same load goes away at t=60s. Measure the first return to a higher level.
 while(t<79000){
   const tight=t<60000&&lvl<limit
   const dt=1000/(mode*(tight?.75:t>=60000?2:1))
   if(engine.draw(t,mode)){
    const q=c.note(t,t>=60000?2:8,true,true)
    if(q!=null){
      if(t<60000){
         if(q<lvl)probe=true
         if(probe&&q>lvl){fail++;probe=false}
      }else if(q<lvl&&restored===null)restored=t-60000
      lvl=q;events.push([+t.toFixed(1),lvl])
    }
   }
   if(tight)below+=Math.min(60000-t,dt)
   t+=dt
 }
 return {mode,limit,below:Math.round(below),fail,restored:Math.round(restored??Infinity),lvl,events,
   full:events.find(([ms,q])=>ms>=60000&&q===0)?.[0]-60000}
}
for(const mode of [30,60]){
 const limit=mode===30?1:2
 const before=edge(orig,mode,limit),after=edge(now,mode,limit)
 console.log(JSON.stringify({before,after}))
 assert(after.fail<before.fail);assert(after.below<before.below)
 assert(after.restored<5000);assert(after.full<5000);assert.equal(after.lvl,0)
}
