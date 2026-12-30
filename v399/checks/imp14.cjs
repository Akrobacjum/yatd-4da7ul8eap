'use strict'
// V8 #16. Replay the imp13 24 x 4 x 3 test with 50 vs 80, also 100 if needed.
// Test instrumentation only. Gameplay code and all files under out/ are read-only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file,out,N='24',prior]=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
let boot=clock.slice(clock.indexOf('function test399('),clock.indexOf('  const difficulty='))
boot+=`
  ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
  boot(true,opts.n);
  window.d12=true;window.p14=opts.dodge;
  ok(run.ledger13&&patientGuild12(),"campaign");
  fl.essence=100;
  for(let i=0;i<3;i++)ok(place('imp'),'place')
  const imps=[...fl.items.values()].filter(m=>m.type==='imp')
  const pos=imps.map(m=>[m.x,m.y])
  ok(imps.length===3,'imps');
  const hp=imps.map(m=>m.hp),paid=100-fl.essence;
  ok(paid===9&&hp.every(h=>h===40),"price/hp "+JSON.stringify([paid,hp]));
  const party=run.next.map(h=>[h.type,h.lvl,h.hp,h.inv?.length]);
  startWave();dismiss();
  const battle=fl.battleSeed399
  for(let tick=0;fl.ending===null&&!ydDefeated()&&tick<60*200;tick++){
    realNow+=1/60;speechClock+=1/60;advance399(1/60)
    if(modalKind)dismiss()
    if(imps.every(m=>m.a12||m.dead12))break;
  }
  return {...opts,battle,pos,paid,hp,party,results:imps.map(m=>({hit:m.h12||0,dodge:m.dodge12||0,act:m.a12||0,death:m.dead12||0}))}
}`
function put(a,b){html=once(html,a,b)}
put(html.includes('first ? .80 : .50')?'first ? .80 : .50':'first ? 1 : .50','first ? window.p14 : .50')
put('  function frame(now) {','  function frame(now) {return;')
put("if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && blink13(m)) {", "if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && blink13(m) && window.d12) {m.dodge12=(m.dodge12||0)+1;")
put("counter399(m,by,dmg);m.hp -= dmg;","if(m.type==='imp'&&!m.a12)m.h12=(m.h12||0)+1;counter399(m,by,dmg);m.hp -= dmg;")
put('simT399.death(m);m.hp = 0;', "if(m.type==='imp')m.dead12=fl.time;simT399.death(m);m.hp = 0;")
put("const repeat11=run.heartXp12", "it.a12??=fl.time;const repeat11=run.heartXp12")
put('  const yatd = { longDoc:','window.imp12='+boot+';\n  const yatd = { longDoc:')

const old=prior&&JSON.parse(fs.readFileSync(prior,'utf8'))
const rows=[],summaries={}
function metric(rows){
 const all=rows.flatMap(r=>r.results),count=f=>all.filter(f).length
 return {units:all.length,acted:count(m=>m.act),deadBefore:count(m=>!m.act&&m.death),unreached:count(m=>!m.act&&!m.death),beforeHit2:count(m=>m.act&&m.hit<2)}
}
function score(d){
 const list=rows.filter(v=>v.dodge===d)
 return {total:metric(list),waves:Object.fromEntries([1,3,6,9].map(n=>[n,metric(list.filter(v=>v.n===n))]))}
}
function save(){fs.writeFileSync(out,JSON.stringify({hash,old:old?.hash,summaries,rows}))}
async function check(){
 const start=Date.now()
 await run(html,async p=>{
  for(const dodge of [.50,.80,1]){
   if(dodge===1&&3*summaries[.8].total.deadBefore<=2*summaries[.5].total.deadBefore)break
   let reproduction=0
   for(const n of [1,3,6,9]){
    for(let i=0;i<+N;i++){
      const seed=375922+i*763
      const x=await p.evaluate(q=>imp12(q),{mode:'imp',n,seed,dodge})
      const a=rows.find(v=>v.seed===seed&&v.n===n)
      if(a){assert.deepEqual(a.pos,x.pos);assert.equal(a.battle,x.battle);assert.deepEqual(a.party,x.party)}
      if(old){
       const b=old.rows.find(v=>v.seed===seed&&v.n===n&&v.dodge)
       assert.deepEqual(b.pos,x.pos);assert.equal(b.battle,x.battle)
       if(dodge===.8&&JSON.stringify(b.results)===JSON.stringify(x.results))reproduction++
      }
      rows.push(x)
    }
    summaries[dodge]=score(dodge)
    if(dodge===.8&&old)summaries[dodge].reproduction=reproduction
    save()
    console.log(((Date.now()-start)/1000).toFixed(2),n,dodge,JSON.stringify(summaries[dodge].waves[n]),reproduction)
   }
  }
 })
 console.log('PASS imp14',hash,JSON.stringify(summaries))
}
check().catch(e=>{console.error(e);process.exit(1)})
