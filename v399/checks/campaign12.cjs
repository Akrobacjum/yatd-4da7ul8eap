'use strict'
// V8 #03. Real campaign AI and raid storage, not a reconstruction of movement.
// Fixture skips to wave 4, carries the Mercy gift and wounds the party once
// as its leader enters the corridor. The clock stops at precise simulation ticks.
// The gift callback is exercised separately from trap selection and targeting.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8')
function campaign12({i,control}){
 const check=(v,why)=>{if(!v)throw Error('checkpoint '+i+': '+why)}
 const dismiss=()=>{for(let n=0;n<32&&modalKind;n++)closeModal();check(!modalKind,'modal');paused=false}
 const snapshot=()=>{
   const p=fl.party
   return {
     time:fl.time,seed:fl.battleSeed399,credit:fl.stepCredit399,wave:run.wave,
     id:run.id,guild:run.guild12,heart:run.heartXp12,cash:fl.essence,fed:fl.fed,
     progress:run.satiety,paid:!!fl.sMercy399,card:fl.stats.sat_card||0,
     party:[p.plan,p.leaderId,p.retreatRoom,p.restSince,p.retreatLock,p.restScouted,p.scoutId,!!fl.simResumed],
     rally:p.rally399&&{...p.rally399},retreats:fl.stats.retreats,
     heroes:fl.heroes.map(h=>[h.id,h.type,h.hp,h.max,h.fear,h.state,h.plan,h.intent,h.room,
       h.x,h.y,h.nx,h.ny,h.prog,h.tx,h.ty,h.needPlan,h.apart,h.restAt,h.path.slice()])
   }
 }
 const advance=until=>{
   for(let n=0;n<60*75&&fl.ending===null&&!ydDefeated();n++){
     realNow+=1/60;speechClock+=1/60;advance399(1/60)
     if(modalKind)dismiss()
     const p=fl.party,h=byId(p.leaderId)
     if(h&&until(h,p))return
   }
   throw Error('step '+i+' timed out '+JSON.stringify(snapshot()).slice(0,900))
 }
 dismiss();userStarted=true
 let restored
 if(i===0){
   let seed=39982
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   cosmeticState39=8188;realNow=600;speechClock=0
   newRun(false,ONB_FULL);dismiss();run.id='probe399Campaign12'
   run.wave=4;startBuild(true);dismiss()
   deckAdd('v8Mercy');mods=buildMods()
   startWave();dismiss()
   advance(h=>h.R.coord&&!fl.queue.length&&safestRoom(h)>=0&&safestRoom(h)!==h.room)
   for(const h of alive())h.hp=.34*h.max
 }else{
   check(resumeRun(false)&&fl.phase==='raid'&&paused,'missed paused raid checkpoint')
   restored=snapshot()
   setTrayOpen(false)
   check(!paused,'still paused after folding drawer')
 }
 check(run.guild12===true&&run.heartXp12===true&&campaignPressure()&&!run.tutorial,'new campaign rules')
 check(mods.v8Mercy,'missing gift')
 const mercy=(trap,delta)=>{
   const before=run.satiety
   const [x,y]=fl.rooms[fl.party.retreatRoom].tiles.find(([a,b])=>!fl.items.has(key(a,b))&&slotRoom(trap,a,b)===fl.party.retreatRoom)
   c399.opened({type:trap,x,y})
   check(Math.abs(run.satiety-before-delta)<1e-8,'Mercy award '+JSON.stringify([run.satiety,before,trap,FAMILY_OF[trap],fl.simResumed,fl.sMercy399,fl.stats.sat_card,mods.v8Mercy,run.heartLv]))
 }
 const motion=h=>h.state==='walk'&&h.nx!=null&&h.prog>.1&&h.prog<.9
 const stages=[
   ()=>{
     advance((h,p)=>p.plan==='retreat'&&p.rally399&&h.intent==='retreat'&&motion(h)&&h.room!==p.retreatRoom)
     check(fl.party.restSince<0&&!fl.simResumed&&fl.stats.retreats===1,'premature rest')
     mercy('cage',0)
   },
   ()=>{
     advance((h,p)=>p.restSince>=0&&fl.time-p.restSince>=4)
     const h=byId(fl.party.leaderId)
     check(gathered11(h,groupOf(h))&&!fl.simResumed,'rest without quorum')
     mercy('cage',0)
   },
   ()=>{
     const since=fl.party.restSince,h=byId(fl.party.leaderId),hp=h.hp
     advance(()=>fl.simResumed)
     check(h.hp>hp&&fl.time-since>=10&&fl.time-since<27,'rest duration or healing')
     check(fl.party.plan!=='retreat'&&!fl.party.rally399&&fl.party.restSince<0,'stuck at rally')
     advance(motion)
     check(!fl.sMercy399,'automatic Mercy')
     mercy('spikes',0)
   },
   ()=>{
     mercy('cage',2)
     check(fl.sMercy399,'missing paid marker')
   },
   ()=>{
     mercy('cage',0)
     const end=fl.time+5
     advance(()=>fl.time>=end)
     check(fl.stats.retreats===1&&fl.party.plan!=='retreat'&&fl.sMercy399,'duplicate rally or payment')
   }
 ]
 const result=[]
 do{
   stages[i++]()
   result.push(snapshot())
 }while(control&&i<stages.length)
 if(!control&&i<stages.length)check(ydSaveRaid()&&ydRaidAvailable(loadSave(false)),'missing raid save')
 return {result,restored}
}
async function main(){
 const anchor='  const yatd = { longDoc:'
 const code=once(once(html,'  function frame(now) {','  function frame(now) {return;'),anchor,
    'window.campaign12='+campaign12.toString()+';\n'+anchor)
 const response=await probe(code,async p=>{
   const run=(i,control=false)=>p.evaluate(opts=>window.campaign12(opts),{i,control})
   const {result:reference}=await run(0,true)
   await p.evaluate(()=>localStorage.clear())
   const names=['walking','seated','returning','gift','continued']
   const events=[]
   for(const [i,name] of names.entries()){
     await p.reload({waitUntil:'domcontentloaded',timeout:90000})
     await p.waitForSelector('#yd-start:enabled')
     const {restored,result:[now]}=await run(i)
     if(i)assert.deepEqual(restored,reference[i-1])
     assert.deepEqual(now,reference[i])
     const event={name,time:Math.round(now.time*100)/100,plan:now.party[0],paid:now.paid}
     console.log('Matched',JSON.stringify(event))
     events.push(event)
   }
   return {events,reloads:events.length-1}
 },{gpu:true})
 console.log('PASS campaign12',sha(html),JSON.stringify(response))
}
main().catch(e=>{console.error(e.stack.slice(0,2300));process.exitCode=1})
