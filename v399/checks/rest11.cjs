'use strict'
// Node-only probes of the transformed game, with real tile, movement, party
// and recovery guards. The room geometry and actor inputs are fixtures.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../out/game.html'),'utf8')
function part(a,b){
 const i=text.indexOf(a),j=text.indexOf(b,i+a.length)
 assert(i>=0&&j>i&&text.indexOf(a,i+a.length)<0,'bad rest span '+a)
 return text.slice(i,j)
}
const code=[
 part('  function rally399(L,room){','  function partyFlee() {'),
 part('  function heroBlock(h, x, y) {','  // 0.36.0 (Dawid:'),
 part('  function restApart(h) {','  // 1.12.1: a hero standing idle'),
 ...['unsafeAt','standOk','panicking','goingOut','goingOutH','planOf','exiting','onScout'].map(id=>part('  const '+id+' = ','\n')),
 part('  function nearestOf(b, list) {','\n'),
 `function plan(h){let intent='',goal=-1;const P=fl.party;
    if(false){} `+part('    else if (restingOrder11(h)) {','    } else if (h.lost) {')+`}return goal}`,
 `function step(h){const r=roomOf(h.x,h.y),P=fl.party;
    `+part('    if(r===P.retreatRoom&&restingOrder11(h)','    if (graspHeart(h)) return;')+'}',
 `function tick(L,avgHp=.9){const P=fl.party,grp=alive(),crew=grp;
   if(P.plan==='retreat'){`+part('      if(!checkRest399(L,P))return;', '    } else if (L.R.coord && fl.time > P.retreatLock')+'}}',
 `function heal(h,dt=1){const P=fl.party;`+part('      if(!(h.napUntil>fl.time)&&(!restingOrder11(h)',"    if (h.state === 'disarm') {")
].join('\n')
const WW=12,key=(x,y)=>x+y*WW,roomOf=(x,y)=>y===1&&x<6&&x>0?0:1
const fl={},ctx={
 fl,WW,key,roomOf,MONSTERS:{ogre:true},LOOKS_TRAP:t=>t==='spikes',DIRS:[[1,0],[0,1],[-1,0],[0,-1]],
 alive:()=>fl.heroes.filter(h=>!h.dead&&!h.fled&&!h.gone),groupOf:()=>ctx.alive(),
 walkable:(x,y)=>x>0&&x<9&&y>0&&y<3,passable:(x,y)=>ctx.walkable(x,y),
 isExitTile:(x,y)=>x===1,heartP:()=>false,caged:h=>!!h.caged,rooted:()=>false,
 B:()=>({dist:Array.from({length:WW*3},(_,i)=>i)}),safestRoom:()=>0,replanAll(){},
 partySay(k){if(k==='restDone')fl.done++},restScene(){fl.scenes++},isRt:()=>false
}
vm.runInNewContext(code,ctx)
function reset(){
 const heroes=[2,3,4].map((x,i)=>({id:i+1,type:'knight',state:'walk',hp:50,max:100,burnUntil:0,
  x,y:1,tx:x,ty:1,nx:null,ny:null,room:0,prog:0,napUntil:-1,path:[]}))
 Object.assign(fl,{time:1,heroes,party:{scoutId:-1},stats:{},rooms:[{id:0,tiles:[1,2,3,4,5].map(x=>[x,1]),seen:true,kind:'room'}],
  items:new Map(),heart:{x:8,y:2,room:1},danger:new Float32Array(WW*4),simResumed:false,scenes:0,done:0})
 ctx.rally399(heroes[0],0)
 return heroes
}
const at=(h,x)=>Object.assign(h,{x,tx:x,apart:key(x,1)})
function notPaid(){assert.equal(fl.simResumed,false);assert.equal(fl.done,0)}
const invalid=[
 ([h])=>at(h,1), ([h])=>at(h,7), ([h])=>fl.danger[key(h.x,h.y)]=.5,
 ([h])=>fl.items.set(key(h.x,h.y),{type:'spikes',detected:true}),
 ([h,b])=>at(b,h.x), ([h,b])=>Object.assign(b,{nx:h.x,ny:1}),
 ([h])=>fl.party.scoutId=h.id, ([h])=>h.plan='explore', ([h])=>h.caged=true,
 ([h])=>h.lost=true, ([h])=>h.panicUntil=3, ([h])=>h.fleeing=true
]
for(const setup of invalid){
 const team=reset(),[h]=team
 h.apart=key(h.x,h.y);setup(team)
 ctx.step(h);assert.equal(h.state,'walk','arrival '+setup)
 ctx.plan(h);assert.equal(h.state,'walk','planning '+setup)
 h.state='rest';ctx.heal(h);assert.equal(h.hp,50,'healing '+setup)
 notPaid()
}
{
 const [h,b,c]=reset()
 at(h,7);at(b,2);at(c,3);Object.assign(b,{nx:4,ny:1})
 assert.equal(ctx.plan(h),key(5,1))
 fl.items.set(key(5,1),{type:'coin'})
 assert.equal(ctx.plan(h),-1)
 ctx.tick(h);assert.equal(fl.party.plan,'explore');notPaid()
}
{
 const [h,b]=reset()
 at(b,h.x);b.state='rest';ctx.heal(b)
 assert.equal(b.hp,50);assert.equal(b.state,'walk');assert.equal(b.apart,key(3,1))
 fl.danger[b.apart]=1;at(b,3);ctx.step(b);assert.equal(b.state,'walk')
}
function sit(){
 const team=reset()
 team.forEach(h=>ctx.step(h));ctx.tick(team[0])
 assert.equal(fl.party.restSince,1);assert.equal(fl.scenes,1)
 return team
}
const breakRest=[
 ([h])=>h.state='walk', ([h])=>h.dead=true, ([h])=>h.napUntil=50,
 ([h,b,c])=>{b.state=c.state='walk'}, ([h])=>fl.party.council={},
 ([h])=>fl.items.set(key(5,1),{type:'ogre',hp:4}),
 ([h])=>fl.danger[key(h.x,h.y)]=.8, ([h])=>fl.party.scoutId=h.id
]
for(const setup of breakRest){
 const team=sit(),[h,b]=team
 fl.time=28;setup(team);ctx.tick(h.dead?b:h)
 assert.equal(fl.party.plan,'explore',String(setup));assert.equal(fl.party.restSince,-1)
 assert.equal(fl.party.retreatLock,43);notPaid()
}
{
 const [h]=reset();at(h,8)
 ctx.tick(h);fl.time+=8;ctx.tick(h);fl.time++;ctx.tick(h);fl.time+=8;ctx.tick(h)
 assert.equal(fl.party.plan,'explore');notPaid()
}
for(const [hp,limit] of [[.9,10],[.45,26]]){
 const [h]=sit();ctx.heal(h);assert.equal(h.hp,54)
 fl.time=1+limit-.01;ctx.tick(h,hp);notPaid()
 fl.time=1+limit;ctx.tick(h,hp);ctx.tick(h,hp)
 assert.equal(fl.done,1);assert.equal(fl.simResumed,true);assert.equal(fl.party.plan,'explore')
}
{
 const [h]=reset();h.napUntil=20;h.state='rest';fl.party.plan='explore'
 ctx.heal(h);assert.equal(h.hp,54);notPaid()
}
console.log('PASS rest11',invalid.length,'invalid stops,',breakRest.length,'interruptions, occupied route, retry timeout, 10/26s, nap, no false rewards')

