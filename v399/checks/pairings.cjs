
'use strict'
const {lines,trial}=require('../core/runs-rc.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const families=Object.keys(lines),seeds=[855287,651518,168076,918533,591723,512058,650607,987345]
const jobs=[],results=[],label=process.argv[3]||'pairs3',version=Number(process.argv[4]||399)
const data=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
const main=once(once(once(data,'  function frame(now) {','  function frame(now) {return;'),"() => rollWave(n)","() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)"),'  const yatd = { longDoc:','window.trialRC='+trial.toString()+';\n  const yatd = { longDoc:')
const file=path.join(__dirname,'../out/rc3',label+'.json')
fs.mkdirSync(path.dirname(file),{recursive:true})
for(const [i,seed] of seeds.entries())for(const [j,family] of families.entries()){
 const partner=families[(j+i+1)%families.length],a=lines[family].split(' '),b=lines[partner].split(' ')
 for(const mixed of [false,true]){
   const line=mixed?a.flatMap((id,k)=>[id,b[k]]).slice(0,10).join(' '):lines[family]
   jobs.push({family,seed,line,partner:mixed?partner:null,version})
 }
}
const report=()=>{
 if(!results.length)return
 const pairs=results.filter(a=>a.partner).map(b=>[results.find(a=>!a.partner&&a.seed===b.seed&&a.family===b.family),b])
 for(const [a,b] of pairs)if(a){assert.equal(b.layout,a.layout);assert.deepEqual(a.history[0].party,b.history[0].party)}
 const tags=new Map(families.flatMap(k=>lines[k].split(' ').map(id=>[id,k])))
 const summary=[false,true].map(m=>{
  const rr=results.filter(a=>!!a.partner===m)
  const diverse=rr.filter(a=>new Set(a.history.flatMap(w=>w.buys.map(([id])=>tags.get(id))).filter(Boolean)).size>1).length
  return {mixed:m,count:rr.length,diverse,mean:rr.reduce((s,r)=>s+r.held,0)/rr.length,win:rr.filter(r=>r.won).length,theft:rr.filter(r=>r.reason==='theft').length}
 })
 fs.writeFileSync(file,JSON.stringify({summary,results}))
 console.log(JSON.stringify(summary))
}
async function worker(){
 return run(main,async p=>{
  while(jobs.length){
   const q=jobs.shift(),r=await p.evaluate(q=>trialRC(q),q)
   results.push({...r,mode:q.partner?'pair':'family',partner:q.partner})
   if(results.length%24===0)report()
  }
 })
}
Promise.all(Array.from({length:+process.env.WORKERS||2},worker)).then(()=>{assert.equal(results.length,144);report();process.exit(0)}).catch(e=>{console.error(e.stack.slice(0,480));process.exit(1)})
