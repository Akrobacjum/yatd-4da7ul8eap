'use strict'
// A single ordinary Ghost, a fresh party and only the free starter traps.
// Sample every fear tick during play, aggregate separately from Shriek.
// At each target's first Shriek also record the zero-fear counterfactual.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file,out,N='12']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
let boot=clock.slice(clock.indexOf('function test399('),clock.indexOf('  const difficulty='))
boot+=`
  ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
  boot(true,opts.n);
  ok(place('ghost'),'place');
  startWave();dismiss();
  const battle=fl.battleSeed399
  for(let tick=0;fl.ending===null&&!ydDefeated()&&tick<60*200;tick++){
    realNow+=1/60;speechClock+=1/60;advance399(1/60)
    if(modalKind)dismiss()
    if(fl.heroes.length>=3&&fl.heroes.every(h=>h.fleeing||h.dead||h.fled||h.fear12?.shriek.length))break;
  }
  return {...opts,battle,results:fl.heroes.map(h=>({id:h.id,type:h.type,lvl:h.lvl,trait:h.trait,max:h.max,courage:h.courage,phobia:h.phobia,trigger:h.fearTrigger399,measured:h.fear12}))}
}`
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put("h.fearSource399=attr||src||null;h.fear += amt;",`
    if(attr==='ghost'&&!h.fleeing){
      const o=h.fear12??={ticks:0,aura:0,shriek:[],contact:fl.time};
      if(src==='dmg'||src==='roar'){
        const hit=o.shriek.at(-1)
        if(hit?.at===fl.time)hit.wound={before,raw,amt,after:before+amt,trauma:!!h.trauma?.[dtp],dtp};
      }else if(raw>=10){
        const threshold=fearCap399(h);
        o.shriek.push({at:fl.time,raw,amt,threshold,before,after:before+amt,zero:amt>=threshold,active:before+amt>=threshold,alone:h.alone,src,trauma:h.trauma&&{...h.trauma},boost:amt>raw+.00001});
      }else{o.ticks++;o.aura+=amt}
    }
    h.fearSource399=attr||src||null;h.fear += amt;`)
put('  const yatd = { longDoc:','window.ghost12='+boot+';\n  const yatd = { longDoc:')
async function check(){
 const rows=[]
 for(const n of [1,2,3]){
  await run(html,async p=>{
   for(let i=0;i<+N;i++)rows.push(await p.evaluate(q=>ghost12(q),{mode:'ghost',n,seed:375922+i*763}))
  })
  fs.writeFileSync(out,JSON.stringify({hash,rows}))
  const hs=rows.filter(v=>v.n===n).flatMap(v=>v.results),all=hs.flatMap(h=>h.measured?.shriek.slice(0,1)||[]),norm=all.filter(a=>!a.boost)
  console.log(n,hs.length,'hits',all.length,'ordinary',norm.length,'could break fresh',norm.filter(a=>a.zero).length,'boosted',all.filter(a=>a.boost&&a.zero).length,'crossed',all.filter(a=>a.active).length,'fled on hit',hs.filter(h=>h.trigger?.at===h.measured?.shriek[0]?.at&&h.trigger).length)
  assert(all.length)
  const complete=all.filter(a=>a.amt+(a.wound?.amt||0)>=a.threshold)
  console.log('incl. wound from zero',complete.length,'on multipliers',complete.filter(a=>a.boost).length)
 }
}
check().catch(e=>{console.error(e);process.exit(1)})
