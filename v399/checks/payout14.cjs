'use strict'
// Use the same graph roundtrip, collection and live pickup calls as mix5.
const assert=require('node:assert/strict')
const {setup,hero,html,body}=require('./mix5.cjs')
const data=html.slice(html.indexOf('    const earnedFear12='),html.indexOf('    const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,dread399'))
assert(data.includes('let dread399='))
const payment=html.match(/if\(paidTerror13&&pts>0\)paidTerror13\.credited\+=usedTerror13;/)[0]
const credit=new Function('pts','run' ,'h','amt','before','patientGuild12','caged','nemHold',`
const campaignPressure=()=>true,dreadShare399=(h,id,v)=>v,src={},attr='ghost',fearCap399=h=>h.courage;
${data}
${payment}
return dread399;`)
for(const wave of [1,2,5,6,7,10])for(const active of [false,true]){
 const {run,fl,take,steal,probe}=setup(false)
 Object.assign(run,{guild12:true,ledger13:active,wave})
 const seen=new Function('run','fl','legacyRun399',body('taleSightings399')+'\nreturn taleSightings399')(run,fl,false)
 const a=hero(1),b=hero(2);a.invCap=b.invCap=7
 for(let i=0;i<5;i++)take(a,steal(hero(i+3,[{type:'potion',r:1}])))
 const before=probe.greed
 assert.equal(seen(),5)
 take(b,steal(a))
 assert.equal(probe.points,5)
 assert.equal(probe.greed===before,active)
 assert.equal(seen(),active||wave>=6?5:6)
 take(b,steal(hero(9,[{type:'potion',r:1}])))
 assert.equal(seen(),active||wave>=6?6:7)
 assert(probe.greed>before)
 let h={courage:100};let tick=(d,p=0)=>credit(1,run,h,d,p,()=>true,()=>!!h.jailed,()=>false)
 if(active&&wave>=5){
  credit(0,run,h,90,0,()=>true,()=>false,()=>false)
  h=JSON.parse(JSON.stringify(h))
  assert.equal(h.terror13.credited,0)
 }
 assert.equal(tick(80),80)
 h.crystal=true;assert.equal(tick(40,80),active&&wave>=5?24:40)
 h.crystal=false;h.jailed=true
 h=JSON.parse(JSON.stringify(h))
 assert.equal(tick(50,120),active&&wave>=5?10:50)
 h.fleeing=true;assert.equal(tick(50,120),active||wave<=4?0:50)
 h.fleeing=false;run.wave++;assert.equal(tick(20),20)
 fl.stats={lootSeen:0,loot:0,itemsGot:0};take(a,steal(b));assert.equal(seen(),1)
}
console.log('PASS distinct sightings, loot recovered across save and next wave, fear scaling, carrier, captive, fleeing, old ledger')

