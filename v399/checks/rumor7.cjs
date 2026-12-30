'use strict'
// Test isolated late-wave changes to the information that leaves the dungeon.
const {run,once}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../out/rc7')
const base=require('../out/rc6/confirmed6.json').results
const proof=require('../out/rc6/strict6.json').map(r=>({...r,mode:'proof'}))
const [file=root+'/RC6.html',tag='tales',list]=process.argv.slice(2)
const variants=(list||({tales:'unique,goods,owner',gear:'kit,one,once',limit:'two,group'})[tag]).split(','),jobs=[],results=[],started=Date.now()
const sample=[...proof,...base].filter(x=>x.reached>=7&&(tag==='tales'||x.line.includes('imp')))
for(const x of sample)for(const mode of variants)jobs.push({x,mode})
let html=fs.readFileSync(file,'utf8')
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put("if (fl.stats.lootSeen > 0) {",`const seen7=fl.stats.lootSeen-(fl.stats.exempt7||0);
      if (seen7 > 0) {`)
put('Math.min(TALE_LOOT, fl.stats.lootSeen)','Math.min(TALE_LOOT, seen7)')
put('fl.stats.lootSeen++; tl(\'ls\',',`fl.stats.lootSeen++;
    if(run.wave>=6&&it.item?.pilferWave399===run.wave){
      fl.stats.stolen7=(fl.stats.stolen7||0)+1;
      const dup=it.recovered399===run.wave;
      if(dup)fl.stats.dups7=(fl.stats.dups7||0)+1;
      if(dup||window.test7==='goods'||(window.test7==='owner'&&by&&it.from===by.id)||window.test7==='kit'&&['kit','trophy','guild'].includes(it.item.src))fl.stats.exempt7=(fl.stats.exempt7||0)+1;
    }
    tl('ls',`)
put('      h.loot++;\n    }',`      h.loot++;
      if(run.wave>=6&&it.item?.pilferWave399===run.wave&&(window.test7==='kit'?['kit','trophy','guild'].includes(it.item.src):window.test7==='owner'?it.from===h.id:window.test7!=='unique'))h.found7=(h.found7||0)+1;
    }`)
put("if (h.loot) run.rumor.gold += 0.05 * h.loot + 0.02 * (h.gold || 0);",`if(h.loot){
 const recovered=h.found7||0,extra7=window.test7==='two'?2:window.test7==='group'?Math.max(0,run.next.length-(fl.stats.known7||0)):window.test7==='one'||(window.test7==='once'&&!fl.stats.known7)?1:0;
 const exclude7=Math.max(0,recovered-extra7);
 fl.stats.known7=(fl.stats.known7||0)+recovered-exclude7;
 fl.stats.left7=(fl.stats.left7||0)+exclude7;
 run.rumor.gold+=0.05*Math.max(0,h.loot-exclude7)+0.02*(h.gold||0)
}`)
const code=trial.toString().replace('log.need=fl.needNow','log.g0=fl.greed;log.need=fl.needNow').replace('log.familyEvents=',`log.trace7={reported:fl.stats.known7,left:fl.stats.left7,seen:fl.stats.lootSeen,dup:fl.stats.dups7,stolen:fl.stats.stolen7,excluded:fl.stats.exempt7,tales:fl.stats.treasureTale,rumor:run.rumor.gold};log.familyEvents=`)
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
