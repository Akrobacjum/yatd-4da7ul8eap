'use strict'
// Fixed map, shop, party and combat draws. Input is a trimmed extract of
// the RC10 holdout dataset, preserving 398 and RC10 results separately.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const [file,input,dest,workers='3']=process.argv.slice(2)
assert(!fs.existsSync(dest))
const {hashes,data}=JSON.parse(fs.readFileSync(input))
assert.equal(hashes['398'],'7f80ee1876d31f48ceb6125350b25fe6199255dd8dd89a421832297ca39ef84a')
const html=fs.readFileSync(file,'utf8'),hash=sha(html)
let body=once(trial.toString(),'    log.reserveLeft=',`
    log.spent=round(wallet-fl.essence)
    log.roomCount=run.layout.cells.size
    log.reserveLeft=`)
body=once(body,'const fixedLine=line;', "result.geometry=JSON.stringify(run.layout,(_,v)=>v instanceof Map||v instanceof Set?[...v]:v);const fixedLine=line;")
let page=once(html,'  function frame(now) {','  function frame(now) {return;')
page=once(page,'() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
page=once(page,'  const yatd = { longDoc:','window.probe11='+body+';\n  const yatd = { longDoc:')
const jobs=data.filter(r=>!process.env.CHECK_UNDEAD || r.line.some(t=>t==='zombie'||t==='skeleton')),rows=[],started=Date.now(),n=jobs.length
function save(){fs.writeFileSync(dest,JSON.stringify({hash,hashes,n,rows}))}
async function worker(){
 while(jobs.length)await run(page,async p=>{
  for(let left=24;jobs.length&&left>0;left--){
   const q=jobs.shift()
   const r=JSON.parse(JSON.stringify(await p.evaluate(x=>probe11(x),{seed:q.seed,version:399,family:q.family,line:q.line.join(' '),bot:q.bot})))
   r.style=q.style;r.partner=q.partner
   assert.equal(r.layout,q.layout);assert.deepEqual(r.line,q.line)
   assert.equal(sha(r.geometry),q.shape);delete r.geometry
   assert.equal(r.start,22)
   assert.equal(r.history.length,r.reached)
   assert.equal(r.held,r.won?10:r.reached-1)
   rows.push(r)
   if(rows.length%36===0||rows.length===1){console.log(rows.length,n,Math.round((Date.now()-started)/1000)+'s');save()}
  }
 })
}
Promise.all(Array.from({length:+workers},worker)).then(()=>{
 rows.sort((a,b)=>a.seed-b.seed||a.family.localeCompare(b.family)||a.style.localeCompare(b.style))
 assert.equal(rows.length,n);save();console.log('PASS',n,hash);process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,1200));process.exit(1)})
