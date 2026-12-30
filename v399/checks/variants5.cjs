'use strict'
// Small counterfactuals for loot and fear. Instrument only an in-memory copy.
const fs=require('fs'),{run,once}=require('./harness.cjs'),{lines,trial}=require('../core/runs-rc.cjs')
process.chdir(__dirname)
const base=require('../out/rc5/full5.json').results, plans=require('../core/solo-plans.json')
let code=fs.readFileSync('../out/game.html','utf8')
function put(a,b){code=once(code,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put('  const yatd = { longDoc:','window.trialRC='+trial.toString()+';\n  const yatd = { longDoc:')
const gain=process.argv[2]==='testgain'
if(!gain&&process.argv[2]!=='testfear')throw Error('Use testgain or testfear')
if(gain){
put('const dg = addGreed(g * ydDcSight(it,by,kind)',`const factor5=it.recovered399===run.wave?(window.mode==='self'?(by&&it.from===by.id?0:1):window.mode==='half'?.5:window.mode==='fresh'?0:1):1;
    const dg = addGreed(factor5 * g * ydDcSight(it,by,kind)`)
put('greedOrbs(it.x, it.y, dg); fl.stats.lootSeen++;','if(dg>0)greedOrbs(it.x,it.y,dg); if(factor5>0)fl.stats.lootSeen++;')
put("floatTile(it.x, it.y, L('Chciwość ×', 'Greed ×')", "if(dg>0)floatTile(it.x, it.y, L('Chciwość ×', 'Greed ×')")
}else{
put('const dg = addGreed(g * ydDcSight(it,by,kind)',"const own5=window.mode==='owner'&&by&&it.from===by.id&&it.item?.pilferWave399===run.wave;const dg = addGreed((own5?.5:1) * g * ydDcSight(it,by,kind)")
put('const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,amt / h.courage * GZ.fear', "const adj5=h.fleeing&&(attr==='eyes'||attr==='imp')&&window.mode!=='owner'?(window.mode==='limit'&&before>=fearCap399(h)?0:window.mode==='half'?.5:1):1;const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,adj5 * amt / h.courage * GZ.fear")
}
const variants=gain?['self','half','fresh']:['limit','half','owner']
const tasks=[...plans.filter(x=>x.family==='demons'),...base.filter(x=>x.mode==='family'&&x.family==='demons'),...base.filter(x=>x.mode==='mixed'&&(gain?['undead','fire','beast','mech','alch']:['undead','fire','beast']).includes(x.family))]
if(process.argv.includes('--check')){console.log('Scenarios',tasks.length*variants.length);process.exit(0)}
let jobs=tasks.flatMap(x=>variants.map(variant=>({x,variant}))),results=[]
const worker=()=>run(code,async p=>{
while(jobs.length){
 let {variant,x}=jobs.shift(),{family,mode,seed,bot,plan}=x;
 const q={family,seed,version:399,mixed:mode==='mixed',line:plan?x.line.join(' '):lines[family],bot,plan}
 let r=await p.evaluate(({variant,q})=>{window.mode=variant;return trialRC(q)},{variant,q})
 results.push({mode:plan?'proof':mode,variant,family,seed,old:x.held,was:x.won,held:r.held,won:r.won,reason:r.reason})
 if(results.length%12===0||jobs.length<3){console.log(results.length);fs.writeFileSync('../out/rc5/'+process.argv[2]+'.json',JSON.stringify(results))}
}
})
Promise.all(Array.from({length:+process.env.WORKERS||4},worker)).then(()=>{
for(const v of variants)for(const m of ['proof','family','mixed']){
 let s=results.filter(a=>a.mode===m&&a.variant===v)
 if(s.length)console.log(v,m,s.length,s.reduce((n,x)=>n+x.held,0),s.filter(x=>x.won).length,s.filter(x=>x.was).length)
}
process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,610));process.exit(1)})
