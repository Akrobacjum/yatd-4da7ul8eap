'use strict'
// Bones III B only and a single fresh member of a real rolled party.
// No equipment, fear or damage is rewritten. Uses checkTick + resolveCheck
// in Classic. Conditional and automatic-only actions are NOT forced.
// Records the synchronous result before the next simulation step. A delayed
// projectile, ongoing aura or later status tick is therefore not a one-shot.
// CHROMIUM=/tmp/chromium node audit/ghost/bones14.cjs work/j.html audit/ghost/bonesJ.json 4
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('../../v399/checks/harness.cjs')
const [file,out,N='4']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../../v399/core/clock.cjs'),'utf8')
const head=clock.slice(clock.indexOf('function test399('),clock.indexOf('  function place('))
function pool(){
 Date.now=()=>Date.UTC(2026,11,30,12)
 const {wave}=opts
 ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
 const profile=ydReadProfile(false)
 profile.owned=[...new Set([...profile.owned,'bones'])]
 profile.workshop.levels.bones=3
 ydSaveProfile(profile,false)
 window.YD.mode='classic';boot(false,wave)
 ok(run.wave===wave&&run.guild12&&campaignPressure()&&combatMode()==='classic','fresh campaign')
 fl.items.clear();run.items.clear();fl.byType={};clearUndo()
 ok(!run.deck.length&&!Object.values(run.famLv).some(Boolean),'unexpected perks')
 const goods=['bones']
 ok(run.unlocked.has('bones')&&ydLevelCap('bones')===3,'bones permit')
 const party=run.next.map(h=>({type:h.type,lvl:h.lvl,trait:h.trait,max:h.max,hp:h.hp,courage:h.courage,phobia:h.phobia,gear:h.inv.map(z=>z.type)}))
 const P=shortestPath(),entry=roomOf(fl.ent.ix,fl.ent.iy),loads=roomLoads()
 const choices={}
 for(const t of goods){
   const list=[]
   ok(ACTIVE[t]&&run.unlocked.has(t)&&ydOfficePower(t)===1,'unsupported project '+[t,!!ACTIVE[t],run.unlocked.has(t),ydOfficePower(t)])
   for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
     if(!canPlace(t,x,y,loads))continue
     const room=slotRoom(t,x,y),isDoor=ITEMS[t].slot==='door'
     const it={type:t,x,y,lvl:1,gx:x+.5,gy:y+.5}
     const targets=areaOf(it).filter(([i,j])=>passable(i,j)&&(!MONSTERS[t]||i!==x||j!==y))
     if(!targets.length)continue
     const near=targets.map(([i,j])=>{
       const n=P.findIndex(([u,v])=>i===u&&j===v)
       const proximity=Math.hypot(i-x,j-y)
       const value=(room===entry?500:0)+(roomOf(i,j)===room?100:0)+(n>=0?20:0)
         +(isDoor&&i===x&&j===y?200:0)-proximity*25-(n>=0?n/10:0)
       return {x,y,i,j,value}
     }).sort((a,b)=>b.value-a.value)
     list.push(near[0])
   }
   choices[t]=list.sort((a,b)=>b.value-a.value)[0]||null
 }
 const data=JSON.stringify(ydPackGraph({run,fl,WW,WH}))
 const snap=h=>({hp:round(h.hp),max:round(h.max),fear:round(h.fear),cap:round(fearCap399(h)),
    dead:h.dead,fleeing:h.fleeing,panic:h.panicUntil>fl.time,alone:h.alone,lost:h.lost})
 function trial(t,k){
   clearTimeout(saveTimer)
   const state=ydUnpackGraph(JSON.parse(data));run=state.run;fl=state.fl;WW=state.WW;WH=state.WH
   recomputeMods();clearUndo();dismiss()
   realNow=600;speechClock=0;seed=opts.seed*3;cosmeticState39=8188
   const c=choices[t]
   if(!c)return {skip:'noLegalTarget'}
   const {x,y,i,j}=c
   run.essence=fl.essence=100
   ok(tryPlace(t,x,y),'tryPlace '+t);dismiss()
   const it=fl.items.get(key(x,y))
   ok(it?.lvl===1&&!inKind(it)&&!fl.rooms.some(r=>r.rt||r.rk)&&fl.items.size===1,'room or rank '+t)
   ok(canUpgradeNow(it)&&upgradeItem(it,undefined,true),'II')
   ok(canUpgradeNow(it)&&upgradeItem(it,'B',true)&&it.lvl===3&&it.branch==='B','III B')
   const cost=100-fl.essence
   seed=opts.seed*7;startWave();dismiss()
   if(V8_CATALOG[t]?.kind==='M')return {skip:'noCriticalMode'}
   if(!passable(i,j))return {skip:'occupied'}
   const chosen=fl.queue[k];fl.queue.splice(k,1)
   const room=tileAt(i,j)===DOOR?fl.doors.get(key(i,j))?.a:null
   const adjacent=room!=null?DIRS.map(([dx,dy])=>[i+dx,j+dy]).find(([u,v])=>roomOf(u,v)===room):null
   spawnHero(chosen,{x:i,y:j,ix:adjacent?.[0]??i,iy:adjacent?.[1]??j})
   const h=fl.heroes[0]
   const fresh=()=>!h.dead&&!h.fleeing&&!h.fled&&h.hp===h.max&&h.fear===0
   if(!fresh())return {skip:'notPristineAtSpawn'}
   checkTick()
   // Let genuine enter/step conditions occur. Stop immediately on contamination.
   for(let i=0;!fl.check&&i<80&&fresh()&&fl.ending===null&&!ydDefeated();i++){
     realNow+=1/60;speechClock+=1/60;advance399(1/60);if(modalKind||paused)dismiss()
   }
   if(!fl.check||fl.check.it!==it)return {skip:'notTriggered'}
   if(!fresh())return {skip:'notPristineAtTrigger'}
   if(fl.heroes.length!==1)return {skip:'otherHero'}
   const before=snap(h),at=round(fl.time),check=fl.check
   resolveCheck((check.r0+check.r1)/2)
   if(check.result!=='crit'||fl.byType[t]?.fires!==1)return {skip:'noSingleCriticalCast'}
   const alias=h.fearBy?.rattle,book=h.shock14?.hits?.bones
   ok(alias>0&&book&&!h.shock14?.hits?.rattle,'alias '+JSON.stringify([h.fearBy,h.shock14]))
   ok(!h.dead&&!h.fleeing&&!panicking(h)&&h.fear<=fearCap399(h)*.5+1e-6,'shock limit')
   return {alias,book,cost,branch:it.branch,level:it.lvl,before,after:snap(h),at,power:check.power399,reason:h.scare399||null,trigger:h.fearTrigger399||null}
 }
 const rows=[]
 for(const t of goods)for(let k=0;k<party.length;k++){
   let r
   try{r=trial(t,k)}catch(e){r={skip:'error',error:e.message,stack:e.stack.slice(0,320)}}
   rows.push({t,k,...r})
 }
 return {seed:opts.seed,wave,party,choices,rows,labels:Object.fromEntries(goods.map(t=>[t,ITEMS[t].name]))}
}
const boot=head+pool.toString().slice(pool.toString().indexOf('{')+1)
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  const yatd = { longDoc:','window.pool14='+boot+';\n  const yatd = { longDoc:')
const data={hash,protocol:sha(fs.readFileSync(__filename)),sets:[]}
run(html,async p=>{
 for(let i=0;i<Number(N);i++)for(const wave of [1,2,3]){
   const seed=39902+[0,25,77,339,421,855,1195,1587][i%8]+Math.floor(i/8)*2010
   const set=await p.evaluate(o=>pool14(o),{wave,seed,mode:'fresh-crit'})
   data.sets.push(set)
   fs.writeFileSync(out+'.tmp',JSON.stringify(data));fs.renameSync(out+'.tmp',out)
   const clean=set.rows.filter(x=>x.after),errors=set.rows.filter(x=>x.error)
   console.log(wave,seed,clean.length,set.rows.length,'errors',errors.length,'exceptions',clean.filter(x=>x.after.dead||x.after.fleeing).map(x=>[x.t,set.party[x.k].type,x.after.dead?'dead':'fear']))
   if(errors.length){console.log(errors[0]);throw Error('Fix trial errors')}assert.equal(clean.length,set.party.length)
 }
 console.log('PASS',data.sets.length,hash)
}).catch(e=>{console.error(e.stack.slice(0,1250));process.exitCode=1})
