'use strict'
// Run the candidate on the complete matched sample, including early exits.
// Use original priorities, never restore state from a previous simulation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const folder=path.join(__dirname,'../out/rc6')
fs.mkdirSync(folder,{recursive:true})
const [file=path.join(folder,'../game.html'),tag='full6']=process.argv.slice(2)
const focus=process.argv.includes('--focus')
const blind=process.argv.includes('--holdout')
const prior=blind?require('../out/rc6/blind6.json').results:[]
const reference=prior.filter(x=>x.version===398)
const sample=blind?prior.filter(x=>x.version===399):require(focus?'../out/rc5/focus5.json':'../out/rc5/full5.json').results
const jobs=sample.slice(),results=[],started=Date.now()
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
function put(a,b){html=once(html,a,b)}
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
     const r=await p.evaluate(q=>trialRC(q),q)
     assert.equal(r.layout,x.layout)
     assert.equal(r.start,x.start)
     for(let i=0;i<Math.min(5,x.history.length);i++){
       const {econ,g0,...log}=r.history[i]
       assert.deepEqual(log,x.history[i],JSON.stringify([q.seed,q.family,i]))
     }
     results.push({...r,mode:x.mode,partner:x.partner})
     if(results.length%24===0||!jobs.length){console.log(results.length,jobs.length,Math.round((Date.now()-started)/1000)+'s');save()}
   }
 })
}
function save(){fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify({hash,results:[...reference,...results]}))}
Promise.all(Array.from({length:+process.env.WORKERS||4},worker)).then(()=>{
 assert.equal(results.length,blind?216:focus?80:504)
 results.sort((a,b)=>a.seed-b.seed||a.family.localeCompare(b.family)||a.mode.localeCompare(b.mode))
 save()
 console.log('PASS',results.length,hash)
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
