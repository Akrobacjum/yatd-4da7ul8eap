
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
const begin=text.indexOf('  const REACTIONS399={'),end=text.indexOf('  function step(dt) {',begin)
assert(begin>0&&end>begin)
function scenario(wave=10,legacyRun399=false){
 const fl={phase:'raid',time:0,ending:null,stats:{},items:new Map()},run={wave}
 const h={hp:10000,max:600},harm=[],status=[],paid=[]
 const family={spikes:'mech',arrows:'mech',snare:'mech',press:'mech',boulder:'mech',pendulum:'mech',cage:'cells'}
 const api=new Function('run','fl','FAMILY_OF','legacyRun399','live397','damage','addPts','addFear','setStatus','S','alive',
 text.slice(begin,end)+';return {markFamily399,applyFamily399,reactionPower399}')(run,fl,family,legacyRun399,
 a=>!a.dead&&!a.gone,(a,d)=>{harm.push(d);a.hp-=d},d=>paid.push(d),()=>{},(a,tag,n)=>status.push([tag,n]),{dmg:1},()=>[h])
 function advance(dt){fl.time+=dt;api.applyFamily399()}
 function hit(id){api.markFamily399(h,id);advance(.05)}
 function go(){h.crystal=true;h.crystalAt=fl.time}
 const count=()=>fl.stats.reactions399?.mech?.returns||0
 return {fl,h,status,paid,harm,hit,go,advance,count,power:api.reactionPower399}
}
for(const wave of [1,2,3,4,5,6,9,10]){
 const a=scenario(wave)
 a.hit('spikes');a.hit('arrows')
 const multiplier=[0,0,0,.06,.12,.32][wave]??1
 assert.equal(a.power('mech').power,58*multiplier)
 assert.equal(a.paid[0]??0,wave<4?0:wave===4?.2:wave===5?.75:2.5)
 a.go();a.hit('spikes')
 assert.equal(a.count(),0,'starter pair')
}
for(const [wave,legacy] of [[9,false],[10,true]]){
 const a=scenario(wave,legacy);a.hit('snare');a.go();a.hit('press');assert.equal(a.count(),0)
}
const duplicate=scenario()
duplicate.hit('press');duplicate.go();duplicate.hit('press');assert.equal(duplicate.count(),0)
for(const mode of ['full','drop','switch','gone','dead','end']){
 const a=scenario()
 for(const id of ['arrows','spikes','press','snare','boulder','boulder'])a.hit(id)
 a.go();a.hit('pendulum')
 const n=a.harm.length,p=a.paid.length
 assert.equal(a.count(),1);assert.deepEqual(a.status,[['slow',3]])
 if(mode==='drop')a.h.crystal=false
 if(mode==='switch')a.h.crystalAt=a.fl.time
 if(mode==='dead')a.h.dead=true
 if(mode==='gone')a.h.gone=true
 if(mode==='end')a.fl.ending='win'
 for(let i=0;i<6;i++)a.advance(.43)
 assert.deepEqual(a.harm.slice(n),mode==='full'?[150,150,150,150]:[],mode)
 assert.equal(a.paid.length,p)
 if(mode==='full'){a.go();a.hit('press');assert.equal(a.count(),1)}
}
const light=scenario()
light.hit('press');light.go();light.hit('arrows')
assert.equal(light.count(),1);assert(light.harm.includes(46));assert.deepEqual(light.status,[['slow',.6]])
assert(!light.fl.pulses399?.length)
console.log('PASS family strength, payout, starter pair, legacy run, carrier, handoff, death, drop, cap, ending and no repeat')
