'use strict'
// Test the shipped reducers. Compare legacy saves, new campaigns, tutorial,
// demo and later waves against the verified RC11 build.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {sha}=require('./harness.cjs')
const [game,base]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))
assert.equal(sha(base),'efb6db453b690313a2e37494bc1239b11794953375765a26f05b470c56eb5524')
function part(s,start,end='\n'){
 const i=s.indexOf(start),j=s.indexOf(end,i+start.length)
 assert(i>=0&&j>i,start);return s.slice(i,j)
}
for(const [a,b] of [['const V8_PRICES='],['const XP_LV12='],['const SINGLE_NEED ='],['const tLimit = ydLootTime38()'],['function hungerParts(n, projectedK39)','\n  }'],['function hungerTab(n)','\n  }'],['function feedHeart() {','  const OFIARA_MAX = '],['function partyHeroHp(type, levelHp, n, boss)','\n  }'],['function fearCap399(h)','\n  }'],['  function levelStats(L)','\n  }']])assert.equal(part(game,a,b),part(base,a,b),a)
function curve(s){
 const p=part(s,'  // The preview and combat use the same health total','  // Extra HP does not inflate')
 const trait=part(s,'courage: Math.round(R.courage * opening.courage'.replace('R.courage * opening.courage',''),', phys, phobia').slice(9)
 return new Function('run','n','lvl','ck','boss','pre',[
   part(s,'const singleCampaign ='),part(s,'const campaignPressure ='),
   part(s,'const BASE_STATS =','  const EARLY_HP ='),p,
   'const R={courage:60*Math.pow(1.175,lvl-1)},opening=openingStats(n);',
   'return [opening.hp,'+trait+'];'
 ].join('\n'))
}
const a=curve(base),b=curve(game),fresh={oneHeart:true,guild12:true}
let tests=0
for(let n=1;n<=10;n++)for(const lvl of [1,2,3,7])for(const ck of [.72,.8,.9,1,1.2,1.4])for(const boss of [false,true,'final'])for(const pre of [{},{nemesis:true}]){
 const params=[n,lvl,ck,boss,pre]
 for(const run of [{oneHeart:true},{...fresh,tutorial:true},{...fresh,yd:{demo:true}},fresh]){
  const old=a(run,...params),now=b(run,...params)
  if(run!==fresh||n>=4)assert.deepEqual(now,old)
  else {assert(now[0]>old[0]);assert(now[1]>=old[1]);assert(now[1]>52.9)}
  tests++
 }
}
console.log('Opening hp and courage, level 1, no traits',[1,2,3].map(n=>[n,a(fresh,n,1,1,false,{}),b(fresh,n,1,1,false,{})]),tests)
const family={spikes:'mech',arrows:'mech',press:'mech',web:'beast',spider:'beast',fire:'fire',wick:'fire',toad:'alch',flood:'alch',jailer:'cells',gate:'cells',shaman:'green',imp:'demons',siren:'demons',ghost:'haunt',coffin:'undead'}
function reactions(s,n,active){
 const run={wave:n,heartXp12:true,guild12:active},fl={phase:'raid',time:4,ending:null,stats:{},items:new Map(),frightSources399:new Set(Object.keys(family))}
 const h={hp:1e4},o={hp:1e4},dmg=[],fear=[],points=[]
 const ctx={run,fl,legacyRun399:false,campaignPressure:()=>true,FAMILY_OF:family,live397:()=>true,damage:(_,n)=>dmg.push(n),addFear:(_,n)=>fear.push(n),setStatus:()=>{},S:{dmg:1},alive:()=>[h,o],addPts:n=>points.push(n)}
 const fn=new Function(...Object.keys(ctx),part(s,'  const REACTIONS399={','  const beforeWalk399=')+';return {markFamily399,applyFamily399,counter399,reactionPower399}')
 const q=fn(...Object.values(ctx))
 function hit(...ids){for(const id of ids){q.markFamily399(h,id);q.applyFamily399()}}
 const monster={hp:60,max:100,type:'shaman'}
 function counter(){q.counter399(monster,h,20);q.applyFamily399()}
 function config(){return [...new Set(Object.values(family))].map(f=>q.reactionPower399(f))}
 return {config,h,o,hit,fl,dmg,fear,points,counter,monster}
}
for(let n=1;n<=10;n++){
 const old=reactions(base,n,false).config()
 assert.deepEqual(old,reactions(game,n,false).config())
 if(n>=6)assert.deepEqual(old,reactions(game,n,true).config())
 if(n>2)continue
 for(const [a,b] of [['web','spider'],['fire','wick'],['toad','flood'],['arrows','press']]){
  const r=reactions(game,n,true)
  r.hit(a,a);assert.equal(r.dmg.length,0)
  r.fl.time+=21;r.hit(b);assert.equal(r.dmg.length,0)
  r.hit(a);assert(r.dmg[0]>0);const hits=r.dmg.length
  r.fl.time+=30;r.hit(a,b);assert.equal(r.dmg.length,hits)
 }
 const starter=reactions(game,n,true);starter.hit('arrows','spikes');assert.equal(starter.dmg.length,0)
 const green=reactions(game,n,true);green.counter();green.counter()
 assert.equal(green.dmg.length,1);assert.equal(green.points.length,n-1)
 const cross=reactions(game,n,true);cross.hit('fire','web','toad','arrows')
 assert.equal(cross.dmg.length,0)
}
console.log('PASS RC12. Opening and reaction windows, carryover, pricing and settlement.',sha(game))

// A return attack is available only in the opening of a fresh campaign.
// It must be armed by a distinct source before the actual theft.
if(game.includes('const intercept12=')){
 for(const n of [1,2,3,4,5,6])for(const active of [false,true]){
  for(const [a,b,f] of [['siren','imp','demons'],['arrows','press','mech']]){
   const r=reactions(game,n,active)
   r.hit(a);r.h.crystal=true;r.hit(a)
   assert.equal(r.fl.stats.reactions399?.[f]?.returns||0,0)
   r.hit(b,a,b)
   assert.equal(r.fl.stats.reactions399?.[f]?.returns||0,Number(active&&n<=4))
   const q=reactions(game,n,active)
   q.h.crystal=true;q.hit(a,b)
   assert.equal(q.fl.stats.reactions399?.[f]?.returns||0,0)
  }
  const q=reactions(game,n,active)
  q.hit('spikes');q.h.crystal=true;q.hit('arrows')
  assert.equal(q.fl.stats.reactions399?.mech?.returns||0,0)
 }
 console.log('PASS Interception: first trigger, freeze, old saves, starter traps, timing')
}
