'use strict'
// #16. Controlled in-game events, distinct from the naturally equipped pair sample.
// Scripted inventories and cast times exercise legal effects independent of path RNG.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file,out]=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
if(html.includes('first ? .80 : .50'))html=once(html,'first ? .80 : .50','first ? 1 : .50')
assert(html.includes('Math.random()<(first ? 1 : .50)')&&html.includes('blink13(m)) { m.blinkCd = fl.time + 2;'))
const tested=sha(html)
let boot=clock.slice(clock.indexOf('function test399('),clock.indexOf('  const difficulty='))
boot+=`
  ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
  boot(true,opts.n);
  ok(run.ledger13&&patientGuild12(),'campaign')
  fl.essence=100
  ok(place('imp'),'imp')
  const m=[...fl.items.values()].find(m=>m.type==='imp')
  ok(m.hp===40&&fl.essence===97,'price+hp')
  const r=roomOf(m.x,m.y)
  let lich
  if(opts.mode==='raised'){
   const t=fl.rooms[r].tiles.find(([x,y])=>canPlace('lich',x,y))
   ok(t,'lich slot')
   tryPlace('lich',t[0],t[1]);dismiss();lich=fl.items.get(key(t[0],t[1]))
   ok(lich?.type==='lich','lich placed')
  }
  startWave();dismiss();
  for(let i=0;i<60&&!fl.heroes.length;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);if(modalKind)dismiss()}
  ok(fl.heroes.length>0&&fl.phase==='raid','arrival '+fl.phase)
  fl.time=1
  const trials=window.trials14=[]
  const result={mode:opts.mode,trials}
  if(opts.mode==='raised'){
    hurtMonster(m,5000,null,true)
    ok(m.hp===40&&m.blinkCd===3&&trials.length===1&&trials[0].draws===1,'first blink '+JSON.stringify(trials))
    fl.time=2
    hurtMonster(m,5000,null,true)
    ok(m.down&&m.hp===0&&trials.length===1,'second inside cooldown')
    fl.time=4;newMonsterTick(lich,r,1/60)
    Object.assign(result,{revivedHP:m.hp,revived:fl.stats.lichRaise,tried:m.tried13,played:m.played13})
    // The lich excludes DRIFT units. Keep the synthetic HP restoration
    // separate to demonstrate that merely recovering HP never renews protection.
    ok(DRIFT.imp&&m.hp===0&&m.down&&m.tried13&&!fl.stats.lichRaise,'unexpected raise '+JSON.stringify(result))
    result.lichExcluded=true
    m.down=false;m.hp=20;result.syntheticRecovery=true
    ok(!blink13(m)&&trials[1].draws===1,'second .99 must fail')
    return result
  }
  const h=fl.heroes[0],branch=opts.mode
  fl.heroes.forEach(o=>{o.inv=[];o.delay=o===h?0:1000})
  fl.heroes=[h]
  h.dead=h.fled=h.gone=h.fleeing=false
  if(branch!=='empty'){
    m.lvl=3;m.branch=branch
    h.inv=[{type:'potion'},{type:'potion'}]
    ok(t3(m)===(branch==='A')&&t3B(m)===(branch==='B'),'branch')
  }
  const startHp=h.hp,inventory=h.inv.length,fear=h.fear,point=[m.gx,m.gy]
  m.cd=0;fireRaw(m,1,{lock:[h]})
  Object.assign(result,{removed:inventory-h.inv.length,stole:fl.stats.impStole||0,acted:m.played13,damage:startHp-h.hp,fear:h.fear-fear,point,postPoint:[m.gx,m.gy],moved:m.gx!==point[0]||m.gy!==point[1]})
  ok(m.played13&&!m.tried13&&trials.length===0,'no free blink at cast '+JSON.stringify(result))
  ok(!blink13(m)&&trials[0].draws===1,'after action .99 must fail')
  if(branch==='empty')ok(!result.stole&&result.fear>0,'empty target')
  if(branch==='A')ok(result.removed===2&&result.stole===2,'double '+JSON.stringify(result))
  if(branch==='B')ok(result.removed===1&&result.stole===1&&result.damage>0,'fire '+JSON.stringify(result))
  return result
}`
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  const yatd = { longDoc:',`window.script14=${boot};
const original14=blink13;
blink13=function(m){
 const prev=Math.random;
 const t={tried:!!m.tried13,acted:!!m.played13,draws:0};
 try{
  Math.random=()=>{t.draws++;return .99};
  t.hit=original14(m);
  window.trials14.push(t);
  return t.hit;
 }finally{Math.random=prev}
};
  const yatd = { longDoc:`)
const rows=[]
run(html,async p=>{
 for(const mode of ['empty','A','B','raised']){
   try{
    const x=await p.evaluate(q=>script14(q),{mode,n:6,seed:375922})
    console.log(JSON.stringify(x));rows.push(x)
   }catch(e){rows.push({mode,error:e.message.slice(0,320)});console.error(e.message.slice(0,412))}
   fs.writeFileSync(out,JSON.stringify({hash,tested,rows},null,2))
 }
 assert(rows.every(x=>!x.error))
}).then(()=>console.log('PASS imp14cases',tested)).catch(e=>{console.error(e.stack.slice(0,412));process.exit(1)})
