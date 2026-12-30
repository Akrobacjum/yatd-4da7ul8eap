'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {sha}=require('./harness.cjs')
const [game,base]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))
assert.equal(sha(base),'499b1c87fdfe31f6e2d289cacc3b61b6d791158655e87ccf8c4e7b5fd26ed29c')
function chunk(text,key,end='\n'){
 const i=text.indexOf(key),j=text.indexOf(end,i+key.length);assert(i>=0&&j>i,key)
 return text.slice(i,j)
}
for(const [key,end] of [['const HUNGER_T ='],['function hungerTab(n)','\n  }'],['function hungerParts(n, projectedK39)','\n  }'],['const hungerNeed ='],['const tLimit = ydLootTime38()'],['function focusDread9(h,id)','\n  }'],['function dreadShare399(h,id,amount)','\n  }']])assert.equal(chunk(game,key,end),chunk(base,key,end),key)
const prices=s=>JSON.parse(s.match(/const V8_PRICES=(\{[^\n]*?\});/)[1])
const prev=prices(base),now=prices(game)
assert.equal(Object.keys(now).length,91)
for(const [id,[p,a,b]] of Object.entries(prev))assert.deepEqual(now[id],[p,Math.round(a*1.5),Math.round(b*1.5)],id)
assert(game.includes('const XP_LV12=[0,100,240,430,670,960,1300,1690];'))
assert(!/gh\.private\.balance|window\.setTable13|window\.sim11/.test(game))
const families={spikes:'mech',arrows:'mech',snare:'mech',boulder:'mech',gate:'cells',stocks:'cells',flood:'alch',toad:'alch',shaman:'green',imp:'demons',siren:'demons'}
function check(src,wave,current){
 const run={wave,heartXp12:current}
 const fl={phase:'raid',time:4,ending:null,stats:{},items:new Map(),frightSources399:new Set(Object.keys(families))}
 const h={hp:1e4},o={hp:1e4},dmg=[],fear=[],points=[]
 const ctx={run,fl,legacyRun399:false,FAMILY_OF:families,live397:()=>true,damage:(_,n)=>dmg.push(n),addFear:(_,n)=>fear.push(n),setStatus:()=>{},S:{dmg:1},alive:()=>[h,o],addPts:n=>points.push(n)}
 const init=new Function(...Object.keys(ctx),chunk(src,'  const REACTIONS399={','  const beforeWalk399=')+';return {markFamily399,applyFamily399,counter399,reactionPower399}')
 const a=init(...Object.values(ctx))
 function hit(...ids){for(const id of ids){a.markFamily399(h,id);a.applyFamily399()}}
 const monster={hp:60,max:100,type:'shaman'}
 function counter(){a.counter399(monster,h,20);a.applyFamily399()}
 function config(){return Object.fromEntries([...new Set(Object.values(families))].map(f=>[f,a.reactionPower399(f)]))}
 return {config,h,o,hit,fl,dmg,fear,points,counter,monster}
}
for(let n=1;n<=10;n++){
 const before=check(base,n,false)
 assert.deepEqual(check(game,n,false).config(),before.config())
 if(n>=6)assert.deepEqual(check(game,n,true).config(),before.config())
}
for(const n of [1,2]){
 const a=check(game,n,true)
 a.hit('spikes','arrows','spikes');assert.equal(a.dmg.length,0)
 a.hit('snare');assert.equal(a.dmg.length,1);a.hit('boulder');assert.equal(a.dmg.length,1)
 const b=check(game,n,true);b.hit('flood','flood');assert.equal(b.dmg.length,0)
 b.hit('toad');assert(b.dmg.length&&b.dmg.every(x=>x>0))
 const cross=check(game,n,true);cross.hit('flood','siren');assert.equal(cross.dmg.length,0)
 cross.h.crystal=true;cross.hit('toad');assert.equal(cross.fl.stats.reactions399.alch.returns,1)
 cross.hit('flood');assert.equal(cross.fl.stats.reactions399.alch.returns,1)
 const c=check(game,n,true);c.counter();assert(c.monster.hp>60);c.counter();assert.equal(c.dmg.length,1)
 const d=check(game,n,true);d.hit('stocks','gate');assert(d.fear.length)
 const old=check(game,n,false);old.hit('gate','stocks','flood','toad','snare','arrows');old.counter();assert.equal(old.dmg.length+old.fear.length,0)
 for(const x of [a,b,c,d,cross])assert.equal(x.points.length,0)
}
console.log('PASS 91 price rows, unchanged hunger and time, no new bonus for a starter pair, no opening payouts, 10 legacy and 5 late configurations',sha(game))
