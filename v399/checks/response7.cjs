'use strict'
// Compare late pursuit and haunting variants, or alternative clear payouts.
const {run,once}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../out/rc7')
const base=require('../out/rc6/confirmed6.json').results
const proof=require('../out/rc6/strict6.json').map(r=>({...r,mode:'proof'}))
const [file=root+'/RC6.html',tag='response',list='alarm,echo']=process.argv.slice(2)
const variants=list.split(','),jobs=[],results=[],started=Date.now()
const {lines}=require('../core/runs-rc.cjs')
const uses=(q,f)=>q.line.some(id=>lines[f].split(' ').includes(id))
const kills=x=>x.history.slice(6).some(t=>t.party.length>0&&t.kills>=t.party.length&&t.need>t.fed)
const sample=[...proof,...base.filter(x=>x.reached>=7&&(tag==='settle'?kills(x):uses(x,'undead')||uses(x,'haunt')))]
for(const x of sample)for(const mode of variants)jobs.push({x,mode})
let html=fs.readFileSync(file,'utf8')
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
if(tag==='settle'){
 put("    run.greedNext = fl.stats.treasureTale || 0;",`
    if(!legacyRun399&&run.wave>=7&&fl.heroes.length>=1&&fl.heroes.length===run.next.length&&!fl.crystalLost&&fl.heroes.every(q=>q.dead)&&fl.fed<fl.needNow){
      const f7=Math.min(fl.needNow-fl.fed,fl.heroes.reduce((n,h)=>n+h.lvl,0)*Number(window.test7));
      fl.score+=f7;fl.stats.feastPts=(fl.stats.feastPts||0)+f7;
      fl.stats.wipe7=f7;essIn(f7,null);
    }
    run.greedNext = fl.stats.treasureTale || 0;`)
}else{
 put("undead:{relay:{start:8,ranks:3","undead:{relay:{start:7,ranks:3")
 put("haunt:{power:10,yield:1,late:","haunt:{relay:{start:7,ranks:3,hit:0,slow:2,fear:50},power:10,yield:1,late:")
 put("if(c.relay&&(run.wave<","if(f==='haunt'&&window.test7!=='echo')delete c.relay; if(c.relay&&(run.wave<")
 put("ITEMS[it.type].slot === 'floor' && it.cd > 0) it.cd *= .5;",`(ITEMS[it.type].slot === 'floor'||(window.test7==='alarm'&&run.wave>=7&&FAMILY_OF[it.type]==='haunt'&&!it.broken)) && it.cd > 0) it.cd *= .5;`)
}
const code=trial.toString().replace('log.need=fl.needNow','log.g0=fl.greed;log.need=fl.needNow').replace('log.reason=run.won',`log.trace7={wipe:fl.stats.wipe7,returns:fl.stats.reactions399?.undead?.returns,night:fl.stats.reactions399?.haunt?.returns};log.reason=run.won`)
put('  const yatd = { longDoc:','window.trialRC='+code+';\n  const yatd = { longDoc:')
function save(){fs.writeFileSync(path.join(root,tag+'.json'),JSON.stringify(results))}
async function worker(){
 return run(html,async p=>{
  while(jobs.length){
   const {x,mode}=jobs.shift(),q={seed:x.seed,family:x.family,version:399,line:x.line.join(' '),mixed:false,bot:x.bot,plan:x.plan}
   const r=await p.evaluate(({q,mode})=>{window.test7=mode;return trialRC(q)},{q,mode})
   assert.equal(r.layout,x.layout)
   for(let i=0;i<6;i++)for(const key of ['wallet','reason','greed','seconds','buys','tech','cards','party','score'])assert.deepEqual(r.history[i][key],x.history[i][key],[q.seed,q.family,i,key].join(' '))
   results.push({mode:x.mode,family:r.family,seed:r.seed,variant:mode,was:x.held,held:r.held,reason:r.reason,
     history:r.history.slice(5).map(({n,trace7,g0,score,earned,greed,reason})=>({n,trace7,g0,score,earned,greed,reason}))})
   if(results.length%12===0||!jobs.length){console.log(results.length,jobs.length,Math.round((Date.now()-started)/1000)+'s');save()}
  }
 })
}
Promise.all(Array.from({length:+process.env.WORKERS||4},worker)).then(()=>{
 assert.equal(results.length,sample.length*variants.length)
 save();console.log('PASS',results.length);process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
