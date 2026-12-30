'use strict'
// On the RC6 build compare two alternative ways of grouping scares from wave 7.
// Strict plans and solo paths are covered again on the selected build.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const folder=path.join(__dirname,'../out/rc7')
fs.mkdirSync(folder,{recursive:true})
const [file=path.join(folder,'RC6.html'),tag='scares7']=process.argv.slice(2)
const inputs={main:require('../out/rc6/confirmed6.json'),duos:require('../out/rc6/focus6.json'),extra:require('../out/rc6/held6.json')}
const sample=Object.entries(inputs).flatMap(([group,v])=>v.results.filter(r=>r.version===399&&r.reached>=7).map(r=>({...r,group})))
assert.equal(sample.length,101+24+58)
const jobs=sample.filter(t=>t.mode!=='family').flatMap(x=>[30,0].map(seconds=>({...x,seconds}))),results=[],started=Date.now()
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
function put(a,b){html=once(html,a,b)}
put("fl.stats.lootSeen++; tl('ls',", "fl.stats.lootSeen++;if(!legacyRun399&&run.wave>=6&&it.recovered399===run.wave&&it.item?.pilferWave399===run.wave)fl.stats.seenAgain399=(fl.stats.seenAgain399||0)+1; tl('ls',")
put('Math.min(TALE_LOOT, fl.stats.lootSeen)','Math.min(TALE_LOOT, fl.stats.lootSeen-(fl.stats.seenAgain399||0))')
put('until:fl.time+15,best:0','until:fl.time+(run.wave>=7?(window.seconds7||1e9):15),best:0')
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put('    fl.base += g;',String.raw`    if(run.wave>=6){
      const o=fl.audit6??={}, k=stat||'other';
      o[k]=(o[k]||0)+e;
      if(stat==='fearPts'&&h&&h.fear>=fearCap399(h))o.highFear=(o.highFear||0)+e;
      if(stat==='fearPts'&&h&&h.fleeing)o.fleeFear=(o.fleeFear||0)+e;
    }
    fl.base += g;`)
let code=trial.toString().replace('log.need=fl.needNow','log.g0=fl.greed;log.need=fl.needNow').replace('log.familyEvents=',"log.econ=fl.audit6;log.familyEvents=")
put('  const yatd = { longDoc:','window.trialRC='+code+';\n  const yatd = { longDoc:')
async function worker(){
 return run(html,async p=>{
   while(jobs.length){
     const x=jobs.shift()
     const q={seed:x.seed,family:x.family,version:399,line:x.line.join(' '),mixed:false}
     const r=await p.evaluate(({q,seconds})=>{window.seconds7=seconds;return trialRC(q)},{q,seconds:x.seconds})
     assert.equal(r.layout,x.layout)
     assert.equal(r.start,x.start)
     for(let i=0;i<6;i++){
       // Match the archived JSON representation (no undefined optional fields).
       const log=JSON.parse(JSON.stringify(r.history[i]))
       assert.deepEqual(log,x.history[i],JSON.stringify([q.seed,q.family,i]))
     }
     results.push({group:x.group,seed:x.seed,family:x.family,mode:x.mode,partner:x.partner,seconds:x.seconds,was:x.held,held:r.held})
     if(results.length%24===0||!jobs.length){console.log(results.length,jobs.length,Math.round((Date.now()-started)/1000)+'s');save()}
   }
 })
}
function save(){fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify({hash,results}))}
Promise.all(Array.from({length:+process.env.WORKERS||4},worker)).then(()=>{
 assert.equal(results.length,2*sample.filter(x=>x.mode!=='family').length)
 results.sort((a,b)=>a.seed-b.seed||a.family.localeCompare(b.family)||a.mode.localeCompare(b.mode))
 save()
 console.log('PASS',results.length,hash)
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
