'use strict'
// V8 #16. Test a real placed Imp in early and late raids with the normal
// dodge, then the same map, party and battle draws with just dodge ignored.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file,out,N='10']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
let boot=clock.slice(clock.indexOf('function test399('),clock.indexOf('  const difficulty='))
boot+=`
  ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
  boot(true,opts.n);
  window.d12=opts.dodge;
  fl.essence=100;
  for(let i=0;i<3;i++)ok(place('imp'),'place')
  const imps=[...fl.items.values()].filter(m=>m.type==='imp')
  const pos=imps.map(m=>[m.x,m.y])
  ok(imps.length===3,'imps');
  startWave();dismiss();
  const battle=fl.battleSeed399
  for(let tick=0;fl.ending===null&&!ydDefeated()&&tick<60*200;tick++){
    realNow+=1/60;speechClock+=1/60;advance399(1/60)
    if(modalKind)dismiss()
    if(imps.every(m=>m.a12||m.dead12))break;
  }
  return {...opts,battle,pos,results:imps.map(m=>({hit:m.h12||0,dodge:m.dodge12||0,act:m.a12||0,death:m.dead12||0}))}
}`
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put("if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && Math.random() < 0.5) {", "if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && Math.random() < 0.5 && window.d12) {m.dodge12=(m.dodge12||0)+1;")
put("counter399(m,by,dmg);m.hp -= dmg;","if(m.type==='imp'&&!m.a12)m.h12=(m.h12||0)+1;counter399(m,by,dmg);m.hp -= dmg;")
put('simT399.death(m);m.hp = 0;', "if(m.type==='imp')m.dead12=fl.time;simT399.death(m);m.hp = 0;")
put("const repeat11=run.heartXp12", "it.a12??=fl.time;const repeat11=run.heartXp12")
put('  const yatd = { longDoc:','window.imp12='+boot+';\n  const yatd = { longDoc:')
async function check(){
 const rows=[]
 for(const n of [1,3,6,9]){
 await run(html,async p=>{
  for(let i=0;i<+N;i++)for(const dodge of [false,true]){
   const x=await p.evaluate(q=>imp12(q),{mode:'imp',n,seed:375922+i*763,dodge})
   if(dodge){const a=rows.at(-1);assert.deepEqual(a.pos,x.pos);assert.equal(a.battle,x.battle)}
   rows.push(x)
  }
 })
 fs.writeFileSync(out,JSON.stringify({hash,rows}))
 console.log(n,[false,true].map(d=>{
  const all=rows.filter(v=>v.n===n&&v.dodge===d).flatMap(v=>v.results)
  return [all.length,all.filter(m=>m.act).length,all.filter(m=>!m.act&&m.death).length,all.filter(m=>m.act&&m.hit<2).length]
 }))
 }
}
check().catch(e=>{console.error(e);process.exit(1)})
