'use strict'
// V8 #16. Each block shares the initial route, wave, budget, party and
// combat seed. Only the two purchases change. Use natural hero inventories.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file='v399/out/game.html',out='logs/pairs.json',N='3',seconds='180']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
// Match the 100% first-attempt variant of imp14.cjs, including its draw.
if(html.includes('first ? .80 : .50'))html=once(html,'first ? .80 : .50','first ? 1 : .50')
assert(html.includes('Math.random()<(first ? 1 : .50)')&&html.includes('blink13(m)) { m.blinkCd = fl.time + 2;'))
const tested=sha(html)
let boot=clock.slice(clock.indexOf('function test399('),clock.indexOf('  const difficulty='))
boot+=`
  ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
  boot(true,opts.n);
  ok(run.ledger13&&patientGuild12(),'campaign');
  const {mob,trap,side}=opts,budget=6
  fl.essence=budget
  const path=shortestPath(),pairs=[],loads12=roomLoads().map(n=>n+1)
  const legal=(x,y,a,b)=>canPlace('imp',x,y)&&canPlace('bats',x,y)&&canPlace('maw',a,b,loads12)&&canPlace('snare',a,b,loads12)
  for(const [a,b] of path)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const x=a+dx,y=b+dy
    if(legal(x,y,a,b)&&roomOf(x,y)===roomOf(a,b)&&fl.rooms[roomOf(x,y)]?.kind==='room')pairs.push([x,y,a,b])
  }
  if(!pairs.length)return {skip:'no common legal positions'}
  const [x,y,a,b]=side==='early'?pairs[0]:pairs.at(-1)
  tryPlace(mob,x,y);dismiss();tryPlace(trap,a,b);dismiss()
  const actor=fl.items.get(key(x,y)),support=fl.items.get(key(a,b))
  if(actor?.type!==mob||support?.type!==trap)return {skip:'cannot buy both'}
  const party=run.next.map(h=>[h.type,h.lvl,h.hp,h.inv?.length])
  const rest=fl.essence
  ok(rest===0,'unequal costs');
  startWave();dismiss()
  const battle=fl.battleSeed399
  window.watch12={actor,hits:[],acts:[],empty:[],stole:[],death:null}
  const t=window.watch12
  for(let tick=0;fl.ending===null&&!ydDefeated()&&tick<60*200;tick++){
    realNow+=1/60;speechClock+=1/60;advance399(1/60)
    if(modalKind)dismiss()
  }
  const {hits,acts,empty,stole,death}=t
  return {...opts,battle,party,pos:[x,y,a,b],budget,rest,hits,acts,empty,stole,death,alive:actor.hp>0,
    stopped:fl.ending!==null||ydDefeated(),end:fl.time,trapCasts:support.simFires||support.v8Fire399!=null&&1||0}
}`
function add(key,extra){html=once(html,key,extra+key)}
html=once(html,'  function frame(now) {','  function frame(now) {return;')
add('counter399(m,by,dmg);m.hp -= dmg;', 'if(window.watch12?.actor===m&&dmg>0)window.watch12.hits.push(fl.time);')
add('simT399.death(m);m.hp = 0;', 'if(window.watch12?.actor===m)window.watch12.death??=fl.time;')
add('const repeat11=run.heartXp12','if(window.watch12?.actor===it){window.watch12.acts.push(fl.time);if(!tgt.inv.length)window.watch12.empty.push(fl.time)}')
add("v8Real('imp',h,m,'effect');","if(window.watch12?.actor===m)window.watch12.stole.push(fl.time);")
add("addFear(h, 20 * pw * cpow, 'bats');","if(window.watch12?.actor===it&&window.watch12.acts.at(-1)!==fl.time){window.watch12.acts.push(fl.time);if(!list.some(o=>o.inv.length))window.watch12.empty.push(fl.time)}")
add('  const yatd = { longDoc:','window.pairs12='+boot+';\n')
const rows=[],summary={},skipped=[]
function summarize(){
 for(const side of ['early','late'])for(const mob of ['imp','bats'])for(const trap of ['maw','snare']){
  const r=rows.filter(q=>q.mob===mob&&q.side===side&&q.trap===trap),count=f=>r.filter(f).length
  const sum=f=>r.reduce((n,x)=>n+f(x),0)
  const med=values=>{const a=values.sort((a,b)=>a-b);return a.length?+((a[(a.length-1)>>1]+a[a.length>>1])/2).toFixed(3):null}
  summary[[side,mob,trap].join('/')]={
    n:r.length,budget:6,remaining:[...new Set(r.map(x=>x.rest))],deathBeforeAction:count(x=>x.death!=null&&!x.acts.length),
    actions:sum(x=>x.acts.length),acted:count(x=>x.acts.length),firstBeforeSecondHit:count(x=>x.acts.length&&(x.hits.length<2||x.acts[0]<x.hits[1])),
    hitsTaken:sum(x=>x.hits.length),secondHits:count(x=>x.hits.length>=2),secondHitSec:med(r.filter(x=>x.hits.length>=2).map(x=>x.hits[1])),
    intervalSec:med(r.filter(x=>x.hits.length>=2).map(x=>x.hits[1]-x.hits[0])),
    noLootActions:sum(x=>x.empty.length),firstActionNoLoot:count(x=>x.empty.length&&x.empty[0]===x.acts[0]),steals:sum(x=>x.stole.length),thieves:count(x=>x.stole.length),
    aliveAfterSteal:count(x=>x.stole.length&&x.alive&&x.stopped),survivors:count(x=>x.alive&&x.stopped),timeouts:count(x=>!x.stopped)
  }
 }
 fs.writeFileSync(out,JSON.stringify({hash,tested,dodge:1,summary,rows,skipped}))
}
async function check(){
 const start=Date.now()
 await run(html,async p=>{
  blocks:for(let i=0;i<+N;i++)for(const n of [1,6,3,9]){
   if(Date.now()-start>Number(seconds)*1000)break blocks
   const seed=375922+i*763
   for(const side of ['early','late']){
    const block=[]
    for(const mob of ['imp','bats'])for(const trap of ['maw','snare']){
      const x=await p.evaluate(q=>pairs12(q),{mode:'pairs',n,seed,side,mob,trap})
      if(x.skip){skipped.push({n,seed,side,reason:x.skip});continue}
      if(block.length){assert.deepEqual(x.pos,block[0].pos);assert.deepEqual(x.party,block[0].party);assert.equal(x.battle,block[0].battle)}
      block.push(x)
    }
    if(block.length===4)rows.push(...block)
   }
   summarize()
   console.log(Math.round((Date.now()-start)/1000),n,seed,rows.length,'completed',skipped.length,'skips')
  }
 })
 assert(rows.length>0)
 console.log('PASS imp14pairs',hash,JSON.stringify(summary))
}
check().catch(e=>{console.error(e);process.exit(1)})
