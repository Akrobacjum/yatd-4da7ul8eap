'use strict'
// V8 #15: paired level-I screen. No assistance, no extra cards or purchases.
// Keep the post-purchase purse equal in each trial and log the actual price.
// One shared layout, natural party and combat RNG seed per wave. Wave 3/6
// is a fresh start at the requested wave, not a continuation of wave 1.
const {run,once,sha}=require('./harness.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [file='v399/out/game.html',out='logs/slots12',waveList='1,3,6']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
let boot=clock.slice(clock.indexOf('function test399('),clock.indexOf('  function place('))
boot+=`
 Date.now=()=>Date.UTC(2026,11,30,12)
 const {wave}=opts
 ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
 boot(true,wave)
 run.unlocked=new Set(Object.keys(ITEMS));run.deck=[];run.stash=[];run.fused=[];run.freePicks=0;recomputeMods()
 ok(run.guild12&&campaignPressure(),'legacy or tutorial')
 fl.items.clear();run.items.clear();fl.byType={};clearUndo()
 const bank=fl.essence,P=shortestPath(),pathSet=new Set(P.map(t=>key(...t))),loads=roomLoads()
 const goods=Object.entries(FAMILY_ITEMS399).filter(([f])=>f!=='treasure').flatMap(([,v])=>v)
 ok(new Set(goods).size===90,'expected 90 projects')
 const choices={}
 for(const t of goods){
   const list=[]
   for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
     if(!canPlace(t,x,y,loads))continue
     const cover=areaOf({type:t,x,y,lvl:1}).filter(z=>pathSet.has(key(...z))).length
     const on=pathSet.has(key(x,y)),d=Math.min(...P.map(([a,b])=>Math.hypot(a-x,b-y)))
     const rooms=servedRooms(t,x,y),heart=rooms.some(id=>fl.rooms[id]?.key===run.layout.heartKey)
     list.push({x,y,cover,heart,on,value:(heart?500:0)+cover*100+(on?50:0)-d})
   }
   if(!list.length)return {skip:t}
   choices[t]=list.sort((a,b)=>b.value-a.value)[0]
 }
 const data=JSON.stringify(ydPackGraph({run,fl}))
 const results={seed:opts.seed,wave,bank,goods,path:P,choices}
 let stamp
 window.slot12=(t)=>{
   const state=ydUnpackGraph(JSON.parse(data));run=state.run;fl=state.fl;recomputeMods();clearUndo()
   realNow=600;speechClock=0;seed=opts.seed*3;cosmeticState39=8188;dismiss()
   let it,cost=0
   if(t){
     const {x,y}=choices[t]
     tryPlace(t,x,y);dismiss();it=fl.items.get(key(x,y))
     cost=round(bank-fl.essence)
     ok(it?.type===t&&it.lvl===1&&cost>0,'placement '+t+' '+cost)
   }
   const party=run.next.map(h=>[h.type,h.lvl,h.hp,h.inv?.map(z=>z.type)])
   run.essence=fl.essence=bank;seed=opts.seed*7;cosmeticState39=8188;startWave();dismiss()
   const battle=fl.battleSeed399
   const signature=JSON.stringify([party,battle,fl.spawnAt,fl.breach?.x,fl.breach?.y,shortestPath()])
   stamp??=signature;ok(stamp===signature,'layout or party drift '+t)
   let ticks=0,first=null
   window.hit12=0
   for(;fl.ending===null&&!ydDefeated()&&ticks<60*600;ticks++){
     realNow+=1/60;speechClock+=1/60;advance399(1/60);if(modalKind)dismiss()
     const b=t&&fl.byType[t]
     if(t&&first==null&&(b?.fires||b?.dmg||b?.passiveDmg||b?.fear||it.simFires||it.simProcs||it.simBuffs||it.v8Fire399!=null))first=round(fl.time)
   }
   const b=fl.byType[t]||{}
   const row={wave,t,family:FAMILY_OF[t],cost,...(!t?{party,battle}:{}),first,casts:Math.max(b.fires||0,it?.simFires||0),procs:it?.simProcs||0,
     directDamage:round((b.dmg||0)+(b.passiveDmg||0)),directFear:round(b.fear),damage:round(window.hit12),fear:round(fl.stats.fearDealt),
     time:round(fl.time),score:round(fl.score),lost:!!fl.crystalLost,complete:fl.ending!==null||ydDefeated()}
   window.hit12=null
   return row
 }
 return results
}`
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'    ydRaidHit(h, real, kind, attr, dtp);','    if(window.hit12!=null)window.hit12+=real; ydRaidHit(h, real, kind, attr, dtp);')
html=once(html,'  const yatd = { longDoc:','window.prep12='+boot+';\n  const yatd = { longDoc:')
fs.mkdirSync(out,{recursive:true})
const start=Date.now(),elapsed=()=>Math.round((Date.now()-start)/1000)
run(html,async p=>{
 for(const wave of waveList.split(',').map(Number)){
   let sample
   for(let seed=39900+wave;seed<39920+wave;seed++){
     sample=await p.evaluate(o=>prep12(o),{wave,seed,mode:'slot'})
     if(!sample.skip)break
     console.log({wave,seed,skip:sample.skip})
   }
   assert(!sample.skip)
   const play=t=>p.evaluate(q=>slot12(q),t)
   const control=await play(null),rows=[]
   const save=(verified=false)=>{
     fs.writeFileSync(path.join(out,'wave'+wave+'.json'),JSON.stringify({hash,...sample,control,rows,verified},null,2))
     console.log(elapsed(),wave,rows.length,rows.filter(x=>x.first!=null).length)
   }
   console.log(control)
   for(const t of sample.goods){
     const r=await play(t)
     r.delta=Object.fromEntries(['damage','fear','time','score'].map(k=>[k,+((r[k]-control[k]).toFixed(4))]))
     rows.push(r)
     if(rows.length%5===0)save()
     if(elapsed()>=Number(process.env.SLOT_LIMIT||213)||fs.existsSync(path.join(out,'STOP'))){save();return}
   }
   assert.deepEqual(await play(null),control)
   save(true)
 }
}).catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
