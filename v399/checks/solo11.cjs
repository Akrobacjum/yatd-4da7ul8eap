'use strict'
// Replay the nine recorded solo builds first. Any new recipes are separate
// examples of viability, not additional data for pricing or win rates.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const folder=path.resolve(process.argv[4]||'v399/out/solo11')
fs.mkdirSync(folder,{recursive:true})
const [file=path.join(__dirname,'../out/game.html')]=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put('  const yatd = { longDoc:','window.trialRC='+trial.toString()+';\n  const yatd = { longDoc:')
const jobs=JSON.parse(fs.readFileSync(process.argv[3])).map(({seed,family,line,bot,plan})=>({version:399,seed,family,line:Array.isArray(line)?line.join(' '):line,bot,plan}))
if(process.env.SELECT)for(let i=jobs.length-1;i>=0;i--)if(!process.env.SELECT.split(',').includes(jobs[i].family))jobs.splice(i,1);const total=jobs.length
const write=(k,x)=>fs.writeFileSync(path.join(folder,k+'.json'),JSON.stringify(x))
const list=[],records=[],examples=[],start=Date.now()
function save(){
 write('progress',{hash,list,records,examples})
}
const variants=[
 {saver:.93,guard:.94,cap:2,paid:0,focus:.68,branch:'B'},
 {saver:.04,guard:.05,cap:4,paid:1,focus:.3,first:2,branch:'B'},
 {saver:.53,guard:.6,rankAt:2,paid:1,focus:.75,first:1,upgrade:true,branch:'A'},
 {saver:.38,guard:.36,rankAt:3,hallAt:4,climateAt:5,cap:2,focus:.52,first:4,branch:'A'},
 {saver:.12,guard:.12,cap:4,paid:0,first:5,focus:.1,branch:'A',upgrade:false},
 {saver:.72,guard:.85,rankAt:3,hallAt:4,climateAt:9,cap:2,paid:0,focus:.68},
 {saver:.28,guard:.28,route:true,cap:2,rankAt:2,focus:.88,branch:'B'},
 {saver:.46,guard:.5,paid:2,focus:.75,cap:3,first:2,upgrade:true,branch:'A'},
 {saver:.8,guard:.8,paid:1,first:2,branch:'B',rankAt:2,focus:.22},
 {saver:.48,guard:.4,paid:1,route:true,focus:.5,relocate:2,rankAt:2,branch:'A'},
 {saver:.01,guard:.01,paid:2,first:1,rankAt:2,focus:.8,branch:'B'},
 {saver:.62,guard:.64,cap:3,paid:0,first:3,focus:.28,branch:'A',upgrade:true}
].map(v=>({strict:true,onlyCards:true,...v}))
async function worker(){
 return run(html,async p=>{
   while(jobs.length){
     const q=jobs.shift()
     const entry={family:q.family,seed:q.seed,attempts:[]}
     records.push(entry)
     async function simulate(config,change){
       const r=JSON.parse(JSON.stringify(await p.evaluate(opts=>trialRC(opts),config)))
       assert(r.history.every(h=>!h.foreignTargets.length&&(!h.rune||h.rune===r.family)&&
         h.buys.every(([t])=>r.line.includes(t))&&h.ranks.every(([t])=>r.line.includes(t)||t==='arrows'||t==='spikes')))
       assert([config.bot,...Object.values(config.plan||{})].every(o=>o.strict&&o.onlyCards))
       entry.attempts.push({change,held:r.held,reason:r.reason})
       return r
     }
     let best=await simulate(q,null),choice=q
     list.push(best)
     save()
     while(!best.won&&entry.attempts.length<(+process.env.LIMIT||30)){
       const checkpoint=best.held
       candidates: for(const n of [best.reached,best.reached-1]){
         if(n<1)continue
         for(let j=0;j<variants.length&&entry.attempts.length<(+process.env.LIMIT||30);j++){
           const cfg={...choice,plan:{...choice.plan,[n]:variants[j]}}
           const t=await simulate(cfg,[n,j]);if(entry.attempts.length%5===0)save()
           if(t.held>best.held){best=t;choice=cfg;break candidates}
         }
       }
       if(best.held===checkpoint)break
     }
     entry.best=best.held
     if(best.won)examples.push(choice)
     entry.bestPlan=choice
     console.log(q.family,entry.attempts.length,entry.attempts[0].held,best.held,Math.round((Date.now()-start)/1000)+'s')
     save()
   }
 })
}
Promise.all(Array.from({length:+process.env.WORKERS||3},worker)).then(()=>{
 assert.equal(list.length,total)
 for(const a of [list,records,examples])a.sort((x,y)=>x.family.localeCompare(y.family))
 write('proof11',{hash,list,variants,records,examples})
 write('examples',examples)
 console.log('PASS',examples.length,'feasible;',list.filter(x=>x.won).length,'unchanged')
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
