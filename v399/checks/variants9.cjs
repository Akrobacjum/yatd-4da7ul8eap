'use strict'
// Replay the RC8 holdout only. New prospective maps never enter training.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const dir=path.join(__dirname,'../out/rc9')
const [tag='first',list='pay,half,wake,wakepay']=process.argv.slice(2)
const variants=list.split(',')
const sample=['fresh','shop'].flatMap(series=>require('../out/rc8/validation/'+series+'-RC8.json').results).filter(x=>x.mode!=='family')
assert.equal(sample.length,288)
const jobs=sample.flatMap(x=>variants.map(variant=>({x,variant}))),results=[],started=Date.now()
let html=fs.readFileSync(path.join(dir,'RC8.html'),'utf8')
const hash=sha(html)
assert.equal(hash,'c5edb35452b3b05ded74db83651318301b39d071a90092fcc781724e0cec87a3')
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put('!legacyRun399&&run.wave>=6)fl.frightSources399','!legacyRun399)fl.frightSources399')
put('legacyRun399||run.wave<6||!(amount>0)','legacyRun399||(!window.pay9&&run.wave<6)||!(amount>0)')
put('legacyRun399||run.wave<6||op.basic399','legacyRun399||(!window.pay9&&run.wave<6)||op.basic399')
put('run.wave>=7?30:15','run.wave>=7?30:run.wave>=6?15:window.span9')
const anchor="if(real>0&&(kind==='monster'||kind==='trap'))markFamily399(h,src?.type);"
put(anchor,anchor+`
    if(window.wake9&&run.wave<=6&&h.seducer&&(!window.valid9||h.seduceUntil>fl.time)&&real>0&&(kind==='monster'||kind==='trap')&&otherMechanism399(src?.type)&&FAMILY_OF[src?.type]&&FAMILY_OF[src.type]!=='demons'&&fl.frightSources399?.has(src.type)){
      clearStatus(h,'seduced');h.seduceImm=fl.time+6;h.needPlan=true
      fl.events9=(fl.events9||0)+1
    }`)
const fear='    if (attr) h.fearBy[attr] = (h.fearBy[attr] || 0) + amt;'
put(fear,`    if(run.wave<=6&&window.part9&&amt>0){
      const id9=src?.type||attr,f9=FAMILY_OF[id9]
      if(f9&&otherMechanism399(id9)&&fl.frightSources399?.has(id9)){
        let a=h.near9
        if(!a||a.wave!==run.wave||fl.time>=a.until)a=h.near9={wave:run.wave,until:fl.time+window.span9,best:0,sums:{}}
        const prior=a.sums[f9]||0
        a.sums[f9]=prior+amt
        const part=Math.min(amt,Math.max(0,a.best-prior))
        a.best=Math.max(a.best,a.sums[f9])
        if(part>0){
          fl.block9=(fl.block9||0)+part*window.part9
          amt-=part*window.part9
          if(amt<=0)return
        }
      }
    }
`+fear)
// Alternative. Combine Dread for simultaneous pain and fear on one target
// before applying Greed and combo. Never cap fear, damage or status effects.
const pay='    const extra = g * tormentBonus(h);'
put(pay,`    if(window.joint9&&run.wave<=6&&g>0&&otherMechanism399(source39)&&fl.frightSources399?.has(source39)){
      const f=FAMILY_OF[source39]
      if(f){
        let a=h.pain9
        if(!a||a.wave!==run.wave||fl.time>=a.until)a=h.pain9={wave:run.wave,until:fl.time+window.joint9,best:0,sums:{}}
        const prior=a.sums[f]||0
        a.sums[f]=prior+g
        const part=Math.min(g,Math.max(0,a.best-prior))
        a.best=Math.max(a.best,a.sums[f])
        if(part>0){
          fl.block9=(fl.block9||0)+part
          g-=part
        }
      }
    }
`+pay)
put('function dreadShare399(h,id,amount){','function dreadShare399(h,id,amount){if(window.joint9&&run.wave<=6)return amount;')
// Second tuning pass. The first attacker can claim a short window per hero.
// This changes Dread on actual hits, never HP, fear, movement or active statuses.
const start='    const extra = g * tormentBonus(h);'
put(start,`    if(window.front9&&run.wave<=6&&g>0&&otherMechanism399(source39)&&fl.frightSources399?.has(source39)){
      const f=FAMILY_OF[source39]
      if(f){
        let a=h.opening9
        if(!a||a.wave!==run.wave||fl.time>=a.until)a=h.opening9={wave:run.wave,until:fl.time+window.front9,f}
        if(a.f!==f){
          fl.block9=(fl.block9||0)+g
          return 0
        }
      }
    }
`+start)
put('if(window.joint9&&run.wave<=6)return amount;', 'if((window.joint9||window.front9)&&run.wave<=6)return amount;')
// When another family has already frightened a hero, a stolen item can
// still be retrieved but no longer counts as new treasure on first sight.
put('    if (!h.inv.length) return false;\n    const x = h.inv.splice',`    if (!h.inv.length) return false;
    const f=h.fright399;
    const warned9=window.warn9&&run.wave<=6&&f&&f.wave===run.wave&&fl.time<f.until&&Object.keys(f.sums).some(k=>k!=='demons');
    const x = h.inv.splice`)
put('from: h, pilfer399: !legacyRun399','from: h, warned9, pilfer399: !legacyRun399')
put('if (opt?.pilfer399 && pile.item) {',`if(opt?.warned9){pile.noGreed=true;fl.events9=(fl.events9||0)+1}
    if (opt?.pilfer399 && pile.item) {`)
const code=trial.toString().replace('log.familyEvents=',"log.events9=[fl.events9||0,fl.block9||0];log.familyEvents=")
put('  const yatd = { longDoc:','window.trialRC='+code+';\n  const yatd = { longDoc:')
async function worker(){
 return run(html,async p=>{
  while(jobs.length){
   const {x,variant}=jobs.shift(),q={seed:x.seed,family:x.family,version:399,line:x.line.join(' '),mixed:false,bot:x.bot}
   const r=await p.evaluate(({q,v})=>{
     window.front9=+(v.match(/front(\d+)/)?.[1]||0)
     window.warn9=v.includes('warn')
     window.joint9=+(v.match(/joint(\d+)/)?.[1]||0)
     window.pay9=v.includes('pay')
     window.wake9=v.includes('wake')
     window.valid9=v.includes('valid')
     window.part9=v.includes('half')?.5:v.includes('full')?1:0
     window.span9=v.includes('long')?15:5
     return trialRC(q)
   },{q,v:variant})
   assert.equal(r.layout,x.layout)
   for(const k of ['buys','party','tech','wallet','need','cards'])assert.deepEqual(r.history[0][k],x.history[0][k])
   results.push({variant,seed:x.seed,family:x.family,partner:x.partner,mode:x.mode,shop:!!x.bot,was:x.held,held:r.held,history:r.history.map(({n,events9,seconds,earned,wallet,reserveLeft,need,fed,greed,reason,kills,score,fear})=>({n,events9,seconds,earned,wallet,reserveLeft,need,fed,greed,reason,kills,score,fear}))})
   if(results.length%72===0){console.log(results.length,jobs.length,Math.round((Date.now()-started)/1000)+'s');save()}
  }
 })
}
function save(){fs.writeFileSync(path.join(dir,tag+'.json'),JSON.stringify({hash,results}))}
Promise.all(Array.from({length:+process.env.WORKERS||6},worker)).then(()=>{
 assert.equal(results.length,sample.length*variants.length)
 save()
 console.log('PASS',results.length,hash)
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
