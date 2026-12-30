'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
const i=html.indexOf('  const REACTIONS399={'),j=html.indexOf('  const beforeWalk399=',i)
assert(i>0&&j>i)
const families={siren:'demons',imp:'demons',eyes:'demons',fire:'fire',ghost:'haunt',portrait:'haunt',web:'beast',spikes:'mech',arrows:'mech',coffin:'undead',zombie:'undead',skeleton:'undead'}
const functions=new Function('run','fl','legacyRun399','FAMILY_OF','live397','damage','addFear','setStatus','S','alive','addPts',html.slice(i,j)+';return {markFamily399,applyFamily399,dreadShare399}')
function setup(wave,legacy=false){
 const fl={phase:'raid',time:1,ending:null,stats:{},items:new Map(),frightSources399:new Set(Object.keys(families).filter(t=>t!=='fire'))}
 const run={wave},h={hp:1e4},o={hp:1e4},fear=[],points=[],dmg=[]
 const api=functions(run,fl,legacy,families,()=>true,(_,n)=>dmg.push(n),(_,n)=>fear.push(n),()=>{},{dmg:1},()=>[],n=>points.push(n))
 function hit(id,t=h){api.markFamily399(t,id);api.applyFamily399()}
 function scare(id,n,t=h){return api.dreadShare399(t,id,n)}
 return {fl,run,h,o,fear,points,dmg,hit,scare}
}
for(const wave of [5,6,7,8,10]){
 const {hit,h,fl}=setup(wave)
 hit('siren');hit('ghost');hit('imp')
 if(wave>=7){
   assert.equal(fl.stats.reactions399,undefined)
   assert.deepEqual(h.families399.demons.seen,['imp'])
   hit('eyes')
 }
 assert.equal(fl.stats.reactions399.demons.hits,1)
}
{
 const {hit,scare,h,fl,points,fear}=setup(7)
 assert.equal(scare('ghost',20),20)
 hit('imp');hit('eyes')
 assert.equal(fl.stats.reactions399.demons.awards,0)
 assert.equal(fl.stats.reactionPay399,undefined)
 assert.equal(points.length,0);assert(fear[0]>0)
 assert.equal(scare('ghost',4),4)
 hit('ghost');hit('portrait')
 assert.deepEqual(points,[5.5])
 assert.equal(fl.stats.reactions399.haunt.awards,1)
 assert.equal(h.families399.demons.hits,1)
}
for(const wave of [6,7,9]){
 for(const state of ['behind','tie','ahead','expired','separate','newWave']){
   const {hit,scare,h,o,fl,points}=setup(wave)
   scare('ghost',20,state==='separate'?o:h)
   if(state==='tie'||state==='ahead')scare('imp',state==='tie'?20:21)
   if(state==='expired')fl.time+=wave===6?15:30
   if(state==='newWave'){
     if(wave===6)assert.equal(h.fright399,undefined)
     else h.fright399.wave--
   }
   hit('imp');hit('siren')
   assert.deepEqual(points,state==='behind'&&wave>=7?[]:[3],wave+' '+state)
 }
}
{
 const {hit,h,o,fl}=setup(7)
 hit('siren');hit('spikes');hit('fire');hit('ghost',o);hit('arrows');hit('imp')
 assert.equal(fl.stats.reactions399.mech.hits,1)
 assert.equal(fl.stats.reactions399.demons.hits,1)
 assert.equal(fl.stats.reactions399.haunt,undefined)
 assert.equal(h.lastContact8.family,'demons')
}
{
 const {hit,h,fl}=setup(9)
 for(const id of ['skeleton','zombie','coffin'])fl.items.set(id,{type:id,lvl:2})
 hit('skeleton');hit('ghost');h.crystal=true;hit('coffin');hit('zombie')
 assert.equal(fl.stats.reactions399.undead.returns,1)
 hit('ghost');hit('portrait')
 const prior=h.families399.haunt.next
 hit('siren');hit('ghost');hit('portrait')
 assert.equal(fl.stats.reactions399.haunt.hits,1)
 assert.equal(h.families399.haunt.next,prior)
}
{
 const {hit,h,fl}=setup(7,true)
 hit('imp');hit('eyes')
 assert(!h.lastContact8&&!fl.stats.reactions399)
}
console.log('PASS sequence, prior reward, different heroes, starters, ambience, cooldowns, relay, tie, expiration, legacy')
