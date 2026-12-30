'use strict'
// Validate the shipped gameplay sources against standalone RC12. Fail if
// a price, hunger function, defence upgrade table or Heart rule changes.
const fs=require('node:fs'),assert=require('node:assert/strict')
const [file,old]=process.argv.slice(2)
const [game,base]=[file,old].map(p=>fs.readFileSync(p,'utf8'))
const {sha}=require('./harness.cjs')
assert.equal(sha(base),'a56e6f09284bff849b019f3e30d55e3836af55af7a953b4af0639d3096fa9209')
const between=(s,key,end='\n')=>{
 const start=s.indexOf(key),stop=s.indexOf(end,start+key.length)
 assert(start>=0&&stop>=0,key);return s.slice(start,stop)
}
const part=(s,key)=>between(s,'  function '+key+'(', '\n  }')+'\n  }'
for(const k of ['const upgCost =','const costOf =','const V8_PRICES=','const SINGLE_NEED =','const XP_LV12=','const heartLvAt=','const hungerNeed =','const tLimit = ydLootTime38()','const TORMENT_CAP =','const guildEndurance12=']){
 assert.equal(between(game,k),between(base,k),k)
}
for(const k of ['hungerParts','hungerTab','feedHeart','partyHeroHp','levelStats','fearCap399','finishDread12','focusDread9','dreadShare399','advance399','toolCost']){
 assert.equal(part(game,k),part(base,k),k)
}
const value=new Function('run','fl','FAMILY_OF','otherMechanism399',[
  between(game,'  const sourceValue13=','  function addTormentPts('),
  part(game,'blink13'),
  'function patientGuild12(){return !run.tutorial&&!run.demo&&run.guild12}',
  'return {sourceValue13,early13,woundValue13,blink13}'
].join('\n'))
const fam={spikes:'mech',arrows:'mech',boulder:'mech',gate:'cells',fire:'fire',jelly:'alch',creak:'haunt',coffin:'undead',spider:'beast',ogre:'green',imp:'demons'}
let count=0
for(const ledger13 of [true,false])for(const demo of [true,false])for(const tutorial of [true,false])for(const wave of [1,3,6,9,10]){
 const ctx={ledger13,guild12:true,tutorial,demo,wave}
 const ids=Object.keys(fam),fl={frightSources399:new Set(ids)}
 const a=value(ctx,fl,fam,t=>t!=='arrows'&&t!=='spikes')
 assert.equal(Object.keys(a.sourceValue13).length,9)
 for(const t of ids){
  const valid=ledger13&&!demo&&!tutorial&&!['arrows','spikes'].includes(t)
  assert.equal(a.woundValue13(t),valid?((wave>=2&&wave<=4?a.early13[fam[t]]:null)??a.sourceValue13[fam[t]]):1)
  fl.frightSources399.delete(t);assert.equal(a.woundValue13(t),1)
  fl.frightSources399.add(t)
  assert.equal(a.woundValue13(t),valid?((wave>=2&&wave<=4?a.early13[fam[t]]:null)??a.sourceValue13[fam[t]]):1)
  count+=3
 }
 const prev=Math.random
 try{
  Math.random=()=>.99999
  const m={}
  assert.equal(a.blink13(m),ledger13&&!demo&&!tutorial)
  assert.equal(a.blink13(m),false)
  assert.equal(a.blink13({played13:true}),false)
  Math.random=()=>.49;assert.equal(a.blink13(m),true)
 }finally{Math.random=prev}
}
console.log('PASS',count,'source checks, 40 Imp contexts, costs, hunger, Heart and simulation clock',sha(game))
for(const wave of [1,5,6,7,9,10])for(const active of [false,true]){
 const run={wave,ledger13:active},fl={time:2,frightSources399:new Set(Object.keys(fam))}
 const hit=Function('run','fl','FAMILY_OF','otherMechanism399','patientGuild12',part(game,'lateWound13')+';return lateWound13')(run,fl,fam,k=>!['spikes','arrows'].includes(k),()=>active)
 let h={}
 assert(hit(h,'spikes'));assert(hit(h,'spider'))
 h=JSON.parse(JSON.stringify(h))
 assert.equal(hit(h,'imp'),!active||wave<7)
 assert(hit({},'imp'));assert(hit(h,'arrows'));assert(hit(h,'spider'))
 fl.time=17;assert(hit(h,'imp'))
 run.wave++;assert(hit(h,'spider'))
}
console.log('PASS wound window, time boundary, per hero, wave change and starter exceptions')

// Exercise the actual damage call signature. Damage is entered with
// a null stat. Its attribution is recorded by the caller after addPts.
const sign=game.match(/addTormentPts\(h, ydDnDread\(h,ydDhDread\(h,ydDfDread\(h,pts,false\),false\),false\), (\w+),attr/)
assert.equal(sign?.[1],'null')
for(const wave of [6,7,10]){
 const fl={time:1,frightSources399:new Set(Object.keys(fam))},run={wave,ledger13:true}
 const hit=Function('run','fl','FAMILY_OF','otherMechanism399','patientGuild12',[
  'const legacyRun399=false,tormentBonus=()=>0,addPts=v=>v;',
  between(game,'  const sourceValue13=','  function addTormentPts('),
  part(game,'focusDread9'),part(game,'addTormentPts'),
  'return (h,id,stat)=>addTormentPts(h,100,stat,id)'
 ].join('\n'))(run,fl,fam,k=>!['spikes','arrows'].includes(k),()=>true)
 const h={}
 assert(hit(h,'spider',null)>0)
 assert.equal(hit(h,'imp',null),0)
 assert.equal(hit(h,'imp','fearPts')>0,wave>=7)
 assert(hit(h,'spikes',null)>0)
 fl.time=16;assert(hit(h,'imp',null)>0)
}
console.log('PASS actual damage signature, overlap, exceptions and fear independence')
