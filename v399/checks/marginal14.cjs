'use strict'
// One synthetic screening wave per invocation, never a campaign or a win-rate estimate.
//   CHROMIUM=/tmp/chromium node v399/checks/marginal14.cjs work/e.html results/slots14 3
// Filters: --slots=spikes,archer --ranks=I,II,IIIA,IIIB --rooms=both|plain|matched
//          --start=1 --end=90 (1-based, inclusive), --batch=4 --limit=8 --seconds=180
//          --preflight=1 checks the same purchases without launching a raid.
// Same file, wave and directory resume automatically. Use one writer per wave.
// Files are atomically replaced. Touch OUT/STOP to pause after the current fight.
// No cards, rune upgrades, buybacks or input during raids. Funds are synthetic only
// to decouple defense from affordability. Game methods debit a separate build purse.
// Every trial restores the same *ordinary* opening balance just before the raid.
// Both the bare room and the paid room without a defender are controls. The latter
// is shared only by trials at exactly the same room key and room type.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file='v399/out/game.html',out='results/slots14',waveArg='1',...args]=process.argv.slice(2)
const wave=Number(waveArg),ranks=['I','II','IIIA','IIIB']
assert([1,3,6].includes(wave),'one wave required: 1, 3 or 6')
const opts={}
for(const arg of args){
 const m=/^--(slots|ranks|rooms|start|end|batch|limit|seconds|preflight)=(.+)$/.exec(arg)
 assert(m,'invalid flag '+arg);opts[m[1]]=m[2]
}
const integer=(k,d)=>{if(!opts[k])return d;const n=Number(opts[k]);assert(Number.isSafeInteger(n)&&n>0,k);return n}
const batch=integer('batch',4),limit=integer('limit',Infinity),seconds=integer('seconds',Infinity)
const first=integer('start',1),last=integer('end',90),rooms=opts.rooms||'both'
const preflight=opts.preflight==='1'
assert(first<=last&&last<=90&&['both','plain','matched'].includes(rooms))
const pick=(arg,values)=>{
 if(!arg)return values
 const list=arg.split(',')
 assert(list.every(x=>values.includes(x)),'unknown filter '+arg)
 return list
}
const levels=pick(opts.ranks,ranks)
const dest=path.join(out,'wave'+wave+'.json'),stop=path.join(out,'STOP')
const clock=fs.readFileSync(path.join(__dirname,'../core/clock.cjs'),'utf8')
const head=clock.slice(clock.indexOf('function test399('),clock.indexOf('  function place('))
const protocol=sha(fs.readFileSync(__filename)+'\n'+head)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
const old=!preflight&&fs.existsSync(dest)?JSON.parse(fs.readFileSync(dest)):null
if(old){
 assert.equal(old.hash,hash,'wrong build');assert.equal(old.protocol,protocol,'protocol changed')
 assert.equal(old.wave,wave)
}
fs.mkdirSync(out,{recursive:true})
const clean=obj=>JSON.parse(JSON.stringify(obj))

// Spliced into the same lexical scope as the existing clock test. This is the only
// code run in the page other than the two observational hooks below.
function fixture(){
 Date.now=()=>Date.UTC(2026,11,30,12)
 const {wave}=opts
 ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
 boot(true,wave)
 run.deck=[];run.stash=[];run.fused=[];run.freePicks=0;recomputeMods()
 ok(run.guild12&&campaignPressure()&&run.wave===wave&&fl.phase==='build','campaign build')
 fl.items.clear();run.items.clear();fl.byType={};clearUndo()
 const goods=Object.entries(FAMILY_ITEMS399).filter(([f])=>f!=='treasure').flatMap(([,v])=>v)
 ok(goods.length===90&&new Set(goods).size===90,'expected 90 projects')
 const bank=fl.essence,P=shortestPath(),pathSet=new Set(P.map(t=>key(...t))),loads=roomLoads()
 const data=JSON.stringify(ydPackGraph({run,fl,WW,WH})),office=localStorage.getItem(ydOfficeKey(demo))
 const ledger=1000
 function reset14(){
   clearTimeout(saveTimer);ydProfiles.clear();localStorage.clear()
   localStorage.setItem('yatd-cloud-choice-v1','off')
   if(office)localStorage.setItem(ydOfficeKey(demo),office)
   const state=ydUnpackGraph(JSON.parse(data));run=state.run;fl=state.fl;WW=state.WW;WH=state.WH;recomputeMods();clearUndo()
   realNow=600;speechClock=0;seed=opts.seed*3;cosmeticState39=8188;dismiss()
   run.essence=fl.essence=ledger
 }
 const choices={}
 for(const t of goods){
   const kind=KIND_OF[t]||null,tool=kind?KIND_INFO[kind].item:null
   ok(ACTIVE[t]&&TRAITS_B[t]&&run.unlocked.has(t)&&ydLevelCap(t)>=3,'rank unavailable: '+t)
   if(tool)ok(run.unlocked.has(tool)&&KINDS[tool]===kind,'room unavailable: '+tool)
   const markers=tool?toolMarkers(tool).filter(m=>!m.has&&!m.other):[]
   const list=[]
   for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
     if(!canPlace(t,x,y,loads))continue
     const served=servedRooms(t,x,y).map(id=>fl.rooms[id]).filter(r=>r?.kind==='room')
     const match=served.find(r=>markers.some(m=>m.room===r.key))
     if(tool&&!match)continue
     const cover=areaOf({type:t,x,y,lvl:1}).filter(z=>pathSet.has(key(...z))).length
     const on=pathSet.has(key(x,y)),d=Math.min(...P.map(([a,b])=>Math.hypot(a-x,b-y)))
     const heart=served.some(r=>r.key===run.layout.heartKey)
     list.push({x,y,cover,heart,on,value:(heart?500:0)+cover*100+(on?50:0)-d,
       family:FAMILY_OF[t],slot:ITEMS[t].slot,name:ITEMS[t].name,kind,tool,room:match?.key??null})
   }
   // Buying a lair can reshape the room, changing the first wall direction,
   // available floor cells, or the approach to the Heart. Evaluate the original
   // order of locations, keeping only a legal common spot after the real purchase.
   list.sort((a,b)=>b.value-a.value)
   if(!tool)choices[t]=list[0]
   else {
     const tried=new Set()
     let selected=Infinity
     for(let i=0;i<list.length&&i<selected;i++){
       const room=list[i].room
       if(tried.has(room))continue
       tried.add(room);reset14()
       const marker=toolMarkers(tool).find(m=>!m.has&&!m.other&&m.room===room)
       if(!marker||!applyTool(marker)){dismiss();continue}
       dismiss()
       const j=list.findIndex(c=>c.room===room&&canPlace(t,c.x,c.y)&&inKind({type:t,x:c.x,y:c.y}))
       if(j>=0&&j<selected){
         selected=j
         choices[t]={...list[j],rejected:j,roomPath:shortestPath()}
       }
     }
     reset14()
   }
   if(!choices[t])return {skip:t}
 }
 let stamp
 window.slot14=({t,rank,withRoom,onlyRoom,dry})=>{
   reset14()
   const c=choices[t],prices={room:0,place:0,II:0,III:0}
   const charge=(key14,expected,perform)=>{
     const before=fl.essence
     perform();dismiss()
     const paid=round(before-fl.essence)
     ok(paid>0&&paid===expected,'price '+t+' '+key14+' '+paid+' != '+expected)
     prices[key14]=paid
   }
   if(withRoom){
     const m=toolMarkers(c.tool).find(m=>!m.has&&!m.other&&m.room===c.room)
     ok(m,'marker '+t)
     charge('room',toolCost(c.tool,m),()=>ok(applyTool(m),'apply '+c.tool))
     ok(fl.rooms.some(r=>r.key===c.room&&r.rk===c.kind),'room missing '+c.room)
   }
   let it
   if(t&&!onlyRoom){
     const {x,y}=c
     ok(canPlace(t,x,y),'spot '+t)
     charge('place',costOf(t),()=>ok(tryPlace(t,x,y),'tryPlace '+t))
     it=fl.items.get(key(x,y))
     ok(it?.type===t&&it.lvl===1,'placement '+JSON.stringify([t,x,y,it?.type,it?.lvl]))
     if(!!inKind(it)!==!!withRoom)throw Error('wrong room '+JSON.stringify({t,rank,withRoom,c,
       actual:servedRooms(t,x,y).map(r=>[r,fl.rooms[r]?.key,rkOf(r)]),expected:KIND_OF[t]}))
     const upgrade=(level,branch)=>{
       ok(canUpgradeNow(it),'illegal upgrade '+t)
       charge(level,upgCost(it),()=>ok(upgradeItem(it,branch,true),'upgrade '+t))
     }
     if(rank!=='I')upgrade('II')
     if(rank==='IIIA'||rank==='IIIB')upgrade('III',rank.at(-1))
     ok((it.lvl===3?'III'+it.branch:it.lvl===2?'II':'I')===rank,'wrong rank '+t)
   }
   ok(fl.items.size===(it?1:0),'extra project')
   const cost=round(ledger-fl.essence)
   ok(cost===Object.values(prices).reduce((a,b)=>a+b,0),'untracked expense')
   run.essence=fl.essence=bank;seed=opts.seed*7;cosmeticState39=8188
   ok(JSON.stringify(shortestPath())===JSON.stringify(withRoom?c.roomPath:P),'path drift from corresponding empty control '+t)
   if(dry)return {cost,prices}
   startWave();dismiss()
   ok(fl.phase==='raid'&&fl.essence===bank,'post-build purse')
   const party=fl.queue.map(h=>[h.type,h.trait,h.lvl,h.hp,h.courage,h.inv?.map(z=>z.type)])
   const battle=fl.battleSeed399
   const signature=JSON.stringify([party,battle,fl.spawnAt,fl.breach?.x,fl.breach?.y,
     fl.ent.x,fl.ent.y,fl.heart.x,fl.heart.y,[...fl.doors.keys()]])
   stamp??=signature;ok(stamp===signature,'layout or party drift '+t)
   const g0=round(fl.greed),need=fl.needNow
   let first=null
   window.hit14=0
   for(let ticks=0;fl.ending===null&&!ydDefeated()&&ticks<60*600;ticks++){
     realNow+=1/60;speechClock+=1/60;advance399(1/60)
     if(modalKind||paused)dismiss()
     if(it&&first==null){
       const b=fl.byType[t]
       if(b?.fires||b?.hits||b?.dmg||b?.passiveDmg||b?.fear||it.w?.f||it.simFires||
         it.simProcs||it.simBuffs||it.v8Fire399!=null||it.bCount399)first=round(fl.time)
     }
   }
   ok(fl.ending!==null||ydDefeated(),'timeout '+t)
   const b=it?fl.byType[t]||{}:{}
   const row={prices,cost,...(!t?{party,battle}:{}),first,triggered:first!=null,
     casts:Math.max(b.fires||0,it?.simFires||0,it?.w?.f||0),procs:it?.simProcs||0,
     buffs:it?.simBuffs||0,branchEvents:it?.bCount399||0,roomEvents:fl.sRooms399?.traits||0,
     directDamage:round((b.dmg||0)+(b.passiveDmg||0)),directFear:round(b.fear),
     damage:round(window.hit14),fear:round(fl.stats.fearDealt),scared:fl.stats.scared||0,
     kills:fl.stats.kills||0,escaped:fl.stats.escaped||0,drops:fl.stats.crystalDropped||0,
     time:round(fl.time),lost:!!fl.crystalLost,defended:!fl.crystalLost,g0,greed:round(fl.greed),
     need,earned:round(fl.stats.essWave),fedInRaid:round(fl.fed),beforePayment:round(fl.essence)}
   window.hit14=null
   seed=opts.seed*11;finishWave();dismiss()
   return {...row,paid:round(fl.stats.heartTook),fed:round(fl.fed),payout:round(fl.stats.essWave),
     score:round(fl.score),income:round(run.lastIncome),cash:round(run.essence),held:!ydDefeated(),
     reason:ydDefeated()?row.lost?'theft':'hunger':'held'}
 }
 return {seed:opts.seed,wave,bank,ledger,goods,path:P,choices}
}
const boot=head+fixture.toString().slice(fixture.toString().indexOf('{')+1)
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'    ydRaidHit(h, real, kind, attr, dtp);','    if(window.hit14!=null)window.hit14+=real; ydRaidHit(h, real, kind, attr, dtp);')
html=once(html,'  const yatd = { longDoc:','window.prep14='+boot+';\n  const yatd = { longDoc:')
const start=Date.now(),elapsed=()=>Math.round((Date.now()-start)/1000)
async function screen(p){
 let sample
 for(let seed=old?.seed??39900+wave;seed<39920+wave;seed++){
   sample=clean(await p.evaluate(o=>prep14(o),{wave,seed,mode:'slot'}))
   if(!sample.skip)break
   console.log('skip',seed,sample.skip)
 }
 assert(!sample.skip,'no common layout: '+sample.skip)
 if(old)for(const k in sample)assert.deepEqual(old[k],sample[k],k+' drift')
 const slots=pick(opts.slots,sample.goods).filter(t=>sample.goods.slice(first-1,last).includes(t))
 assert(slots.length,'no slots requested')
 const play=async q=>clean(await p.evaluate(o=>slot14(o),q))
 const control=await play({t:null,dry:preflight})
 if(old)assert.deepEqual(old.control,control,'control drift')
 const rows=old?.rows||[],controls=old?.controls||{},seen=new Set(rows.map(r=>r.id))
 assert.equal(rows.length,seen.size)
 let jobs=[],expected=0
 for(const t of sample.goods)for(const rank of ranks)for(const withRoom of [false,true]){
   const c=sample.choices[t]
   if(withRoom&&!c.tool)continue
   expected++
   const id=[t,rank,+withRoom].join('/')
   if(seen.has(id)||!slots.includes(t)||!levels.includes(rank))continue
   if(rooms!=='both'&&(rooms==='matched')!==withRoom)continue
   jobs.push({id,t,rank,withRoom,controlKey:withRoom?c.tool+'@'+c.room:'empty'})
 }
 if(preflight){
   for(let i=0;i<jobs.length;i+=8){
     const errors=await p.evaluate(qs=>qs.flatMap(q=>{
       try { slot14({...q,dry:true});return [] } catch(e){ return [[q.id,e.message]] }
     }),jobs.slice(i,i+8))
     assert.deepEqual(errors,[])
   }
   console.log('PREFLIGHT',wave,jobs.length,expected,elapsed()+'s')
   return
 }
 const save=verified=>{
   const state={hash,protocol,...sample,expected,control,controls,rows,verified,complete:verified&&rows.length===expected}
   fs.writeFileSync(dest+'.tmp',JSON.stringify(state));fs.renameSync(dest+'.tmp',dest)
   console.log(verified?'CHECK':'SAVE',wave,rows.length,expected,elapsed()+'s')
 }
 let done=0
 for(const q of jobs){
   if(done>=limit||elapsed()>=seconds||fs.existsSync(stop))break
   if(q.withRoom&&!controls[q.controlKey])controls[q.controlKey]=await play({...q,onlyRoom:true})
   const r=await play(q)
   if(q.withRoom)assert.equal(controls[q.controlKey].cost,r.prices.room)
   rows.push({...q,...r});done++
   if(done===1||done%batch===0)save(false)
 }
 if(done>0)save(false)
 assert.deepEqual(await play({t:null}),control,'control changed after batch')
 save(true)
 if(rows.length===expected)console.log('PASS',wave,expected,hash)
}
if(fs.existsSync(stop))console.log('paused',stop)
else if(old?.complete)console.log('PASS',wave,old.expected,hash)
else run(html,screen).catch(e=>{console.error(e.stack.slice(0,1400));process.exitCode=1})
