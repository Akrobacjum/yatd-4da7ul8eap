'use strict'
// Test timing of secondary reactions and overlapping scares separately.
// Changes are per target and always exclude the shared pair of starting traps.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const folder=path.join(__dirname,'../out/rc8')
fs.mkdirSync(folder,{recursive:true})
const [file=path.join(folder,'RC7.html'),tag='overlap',list='reaction5,scare5']=process.argv.slice(2)
const before=require('../out/rc7/late7.json')
const sample=before.results.filter(r=>r.group!=='duos'&&r.mode!=='family')
assert.equal(sample.length,86)
const variants=list.split(',')
const jobs=sample.flatMap(x=>variants.map(variant=>({x,variant}))),results=[],started=Date.now()
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
assert.equal(hash,before.hash)
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
const source="    if(!f||!(fl.frightSources399??=frightSources399()).has(id))return amount;"
put(source,source+`
    if(window.flee8&&run.wave>=7&&h.fleeing&&h.scare399==='fear'){
      const cause=h.fearTrigger399?.source,held=cause?.type||cause
      if(FAMILY_OF[held]&&FAMILY_OF[held]!==f&&otherMechanism399(held)&&fl.frightSources399.has(held)){
         fl.stats.block8=(fl.stats.block8||0)+amount
         return 0
      }
    }`)
const steps="    if(family==='undead'||q.next>fl.time||q.seen.includes(id))return;"
put(steps,`    if(window.series8&&run.wave>=7&&otherMechanism399(id)&&fl.frightSources399?.has(id)){
      const a=h.lastContact8
      if(a&&a.wave===run.wave&&a.family!==family){
         const old=h.families399[a.family]
         if(old?.last!=null){
           old.seen.length=0;old.last=null
           fl.stats.cool8=(fl.stats.cool8||0)+1
         }
      }
      if(a?.family!==family||a.wave!==run.wave)h.lastContact8={wave:run.wave,family}
    }
`+steps)
put('const dread399=dreadShare399(h,src?.type||attr,amt);','const dread399=paid8??dreadShare399(h,src?.type||attr,amt);')
const take8="    const prior=a.sums[f]||0;"
put(take8,`    if(window.priority8&&run.wave>=7){
       if(!a.first8)a.first8=f
       if(f!==a.first8){
          fl.stats.block8=(fl.stats.block8||0)+amount
          return 0
       }
    }
`+take8)
const opportunity="        if(op.yield&&run.wave>=2&&line.awards<(op.maxY||3)){"
put(opportunity,`        const live8=h.fright399;
        const blocked8=window.free8&&run.wave>=7&&!op.basic399&&fl.frightSources399?.has(id)&&live8?.wave===run.wave&&fl.time<live8.until&&live8.best>(live8.sums[f]||0);
        if(blocked8)fl.stats.block8=(fl.stats.block8||0)+1;
        if(!blocked8&&op.yield&&run.wave>=2&&line.awards<(op.maxY||3)){`)
const pay="          const grant399=reactionShare399(op,line.awards);"
put(pay,`          let grant399=reactionShare399(op,line.awards);
          if(window.focus8&&grant399>0&&run.wave>=7&&!op.basic399){
            const a=h.fright399
            if(a?.wave===run.wave&&fl.time<a.until&&a.best>(a.sums[f]||0)&&fl.frightSources399?.has(id)){
               fl.stats.block8=(fl.stats.block8||0)+grant399
               grant399=0
            }
          }`)
const anchor="    power.basic399=family==='mech'&&q.seen.every(t=>!otherMechanism399(t));"
put(anchor,anchor+`
    if(run.wave>=7&&window.react8&&!power.basic399&&fl.frightSources399?.has(id)){
       const a=h.reactionBeat8;
       if(a?.wave===run.wave&&a.family!==family&&a.until>fl.time){
          q.seen.pop();fl.stats.cool8=(fl.stats.cool8||0)+1;return;
       }
       h.reactionBeat8={family,wave:run.wave,until:fl.time+window.react8}
    }`)
const fear='    amt = ydDnFear(h,ydDhFear(h,amt,attr,src)) * ydDqFear();'
put(fear,fear+`
    let paid8
    if(window.group8&&run.wave>=7&&amt>0&&!legacyRun399){
       paid8=dreadShare399(h,src?.type||attr,amt)
       const delta8=window.damp8*Math.max(0,amt-paid8)
       fl.stats.block8=(fl.stats.block8||0)+delta8
       amt-=delta8
    }
    if(run.wave>=7&&amt>0&&window.scare8&&!legacyRun399){
      const id8=src?.type||attr,f8=FAMILY_OF[id8]
      if(f8&&otherMechanism399(id8)&&fl.frightSources399?.has(id8)){
        let a=h.near8
        if(!a||a.wave!==run.wave||fl.time>=a.until)a=h.near8={wave:run.wave,until:fl.time+window.scare8,best:0,sums:{}}
        const prior=a.sums[f8]||0
        a.sums[f8]=prior+amt
        const part=Math.min(amt,Math.max(0,a.best-prior))
        a.best=Math.max(a.best,a.sums[f8])
        if(part>0){
           fl.stats.block8=(fl.stats.block8||0)+part*window.damp8
           amt-=part*window.damp8
        }
      }
    }`)
let code=trial.toString().replace('log.familyEvents=',"log.events8=[fl.stats.cool8||0,fl.stats.block8||0];log.familyEvents=")
put('  const yatd = { longDoc:','window.trialRC='+code+';\n  const yatd = { longDoc:')
async function worker(){
 return run(html,async p=>{
  while(jobs.length){
   const {x,variant}=jobs.shift(),q={seed:x.seed,family:x.family,version:399,line:x.line.join(' '),mixed:false}
   const r=await p.evaluate(({q,v})=>{
     window.group8=v.includes('group')
     window.focus8=v.includes('focus')
     window.priority8=v.includes('priority')
     window.free8=v.includes('free')
     window.flee8=v.includes('flee')
     window.series8=v.includes('series')
     window.react8=+(v.match(/reaction(\d+)/)?.[1]||0)
     window.scare8=+(v.match(/scare(\d+)/)?.[1]||0)
     window.damp8=+(v.match(/damp(\d+)/)?.[1]||50)/100
     return trialRC(q)
   },{q,v:variant})
   assert.equal(r.layout,x.layout)
   for(let i=0;i<6;i++)for(const key of ['wallet','reason','greed','seconds','buys','tech','cards','party','score'])assert.deepEqual(r.history[i][key],x.history[i][key],[q.seed,q.family,i,key].join(' '))
   results.push({group:x.group,variant,seed:x.seed,family:x.family,partner:x.partner,mode:x.mode,was:x.held,held:r.held,history:r.history.slice(6).map(({n,events8,seconds,familyEvents,earned,need,fed,greed,reason,kills,score,fear})=>({n,events8,seconds,familyEvents,earned,need,fed,greed,reason,kills,score,fear}))})
   if(results.length%16===0||!jobs.length){console.log(results.length,jobs.length,Math.round((Date.now()-started)/1000)+'s');save()}
  }
 })
}
function save(){fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify({hash,results}))}
Promise.all(Array.from({length:+process.env.WORKERS||4},worker)).then(()=>{
 assert.equal(results.length,sample.length*variants.length)
 save()
 console.log('PASS',results.length,hash)
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
