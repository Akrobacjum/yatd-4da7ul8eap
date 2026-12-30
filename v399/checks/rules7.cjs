'use strict'
const assert=require('node:assert/strict')
const {setup,hero,html,body}=require('./mix5.cjs')
const functions=body('taleSightings399')+'\nreturn taleSightings399'
for(const legacy of [false,true])for(const wave of [1,5,6,7,10]){
 const {run,fl,take,steal,probe}=setup(legacy)
 const seen=new Function('run','fl','legacyRun399',functions)(run,fl,legacy)
 run.wave=wave
 const a=hero(1),b=hero(2),active=!legacy&&wave>=6
 a.invCap=6
 for(let i=0;i<5;i++)take(a,steal(hero(i+3,[{type:'potion',r:1}])))
 assert.equal(a.loot,5)
 assert.equal(seen(),5)
 assert.equal(probe.points,5)
 const pull=probe.greed
 take(b,steal(a))
 assert(probe.greed>pull,'the item still attracts heroes')
 assert.equal(seen(),active?5:6)
 assert.equal(fl.stats.lootSeen,6)
 assert.equal(b.loot,legacy?1:0)
 take(b,steal(hero(9,[{type:'potion',r:1}])))
 assert.equal(b.loot,legacy?2:1)
 assert.equal(seen(),active?6:7)
 run.wave++
 fl.stats={lootSeen:0,loot:0,itemsGot:0}
 take(a,steal(b))
 assert.equal(seen(),1)
}
assert(html.includes('0.05 * h.loot + 0.02'))
assert(html.includes('undead:{relay:{start:8,ranks:3,hit:120,slow:3,fear:25}}'))
assert(html.includes('Math.min(TALE_LOOT, sightings399)'))
assert(html.includes('Od 7. fali ten czas wynosi 30 s.'))
assert(html.includes('From wave 7 this window lasts 30 s.'))
console.log('PASS distinct tales, repeat theft, independent heroes, no cap on treasure, campaign boundary, PL/EN')
