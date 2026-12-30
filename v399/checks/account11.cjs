'use strict'
// A local page, a disposable browser context and an in-memory cloud replica.
// No user profile, credentials, deployed service or network are needed.
const path=require('node:path')
const {run:probe,once}=require('./harness.cjs')
async function testAccount11(){
 const report={},ok=(value,label)=>{if(!value)throw Error(label)}
 const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()}
 const copy=x=>JSON.parse(JSON.stringify(x))
 await ydCardCollectionReady
 ok(!window.YD.demo&&!navigator.onLine,'need isolated offline full build')
 let now=Date.UTC(2026,11,27,23,59,59)
 Date.now=()=>now
 const key=ydOfficeKey(false)
 const read=()=>{ydProfiles.delete(key);return ydReadProfile(false)}
 const put=p=>{ydSaveProfile(p,false);ok(p.persistent,'profile write failed')}
 const quota=async(slot,act,persistent=false)=>{
  const write=Storage.prototype.setItem
  let hit=0
  Storage.prototype.setItem=function(k,v){
   if((k===slot||slot==='*')&&(!hit++||persistent)){throw new DOMException('Quota','QuotaExceededError')}
   return write.call(this,k,v)
  }
  try{return await act()}finally{Storage.prototype.setItem=write;ok(hit,'injection not reached '+slot)}
 }
 const owned=[...new Set([...YD_BASIC,'spikes','arrows','goblin','loot','crate','archer','creak'])]
 const halls=['steel','iron','green','armory','chronicle']
 const oldProfile=(n=12)=>({
  progressVersion:2,runs:1,coins:n,identity:{nick:'Test11',avatar:0,frame:0},owned,halls,
  workshop:{levels:{archer:2,creak:2},rooms:{steel:2,iron:2,green:1,armory:1}}
 })
 for(let i=0;i<100;i++){
  localStorage.removeItem(key)
  const p=read()
  ok(p.persistent&&p.coins===0&&!p.workshop.credit399&&!p.claimed.length,'fresh profile '+i)
  put(p);ok(read().coins===0,'fresh profile balance after reload')
  const old=oldProfile(i)
  old.owned=owned.filter(id=>id==='archer'?i%2===1:id==='creak'?i%4>=2:true)
  const bonus=15*(i%2)+12*Number(i%4>=2)
  localStorage.setItem(key,JSON.stringify(old))
  for(let j=0;j<3;j++){
   const m=read()
   ok(m.coins===i+bonus&&m.workshop.office399===1&&m.workshop.rooms.chronicle===3,'migration '+[i,j,m.coins,bonus,m.workshop.rooms.chronicle])
   for(const id of ['archer','creak'])if(old.owned.includes(id))ok(m.workshop.levels[id]===2,'lost rank '+id)
   put(m)
  }
 }
 localStorage.setItem(key,JSON.stringify({...oldProfile(),halls:halls.filter(id=>id!=='iron')}))
 ok(read().coins===12,'incomplete legacy office paid')
 report.profiles={fresh:100,migrated:100,readsEach:3,partialClaimRejected:true}
 localStorage.setItem(key,JSON.stringify(oldProfile()))
 let p=read()
 ok(p.coins===39&&p.workshop.credit399===27,'missing legacy credit')
 p.daily=p.weekly=null;p.pending=[]
 ydRotateBoards(p,now,false)
 for(const kind of ['daily','weekly'])for(const q of p[kind].slots)q.progress=ydSlotGoal(q,kind)
 const d=ydBoard(p,'daily'),w=ydBoard(p,'weekly')
 const jobs=[...d.quests,...w.quests,{period:w.period,id:'ruby',reward:0},{period:'quests',id:'first',reward:3}]
 ok(d.resetAt===w.resetAt&&d.resetAt===now+1000&&ydWeekReady(p),'Sunday mock')
 put(p)
 now+=2000
 const stored=localStorage.getItem(key)
 const denied=await quota(key,()=>ydClaimQuest(d.period,d.quests[0].id))
 ok(!denied.ok&&localStorage.getItem(key)===stored&&read().coins===39,'failed claim altered ledger')
 let expected=39
 for(const q of jobs){
  const first=ydClaimQuest(q.period,q.id)
  expected+=q.reward
  ok(first.ok&&first.coins===q.reward&&first.rubies===Number(q.id==='ruby')&&read().coins===expected,'claim '+[q.id,q.period,JSON.stringify(first)])
  ok(!ydClaimQuest(q.period,q.id).ok&&read().coins===expected,'duplicate claim '+q.id)
 }
 p=read()
 ok(p.earnedRubies===1&&!p.pending.length&&p.claimed.includes('first'),'missing receipt')
 const all=ydClaimAll()
 expected+=all.coins
 ok(read().coins===expected&&!ydClaimAll().ok&&read().earnedRubies===1,'duplicate collect-all')
 now-=2000
 p=read();ydRotateBoards(p)
 ok(p.daily.day===d.resetAt/YD_DAY&&p.weekly.day===w.resetAt/YD_DAY,'clock rollback revived old boards')
 now+=2000
 report.contracts={daily:3,weekly:3,bonus:1,career:1,quotaRollback:true,duplicateClaims:0,utcRotation:true,clockRollback:true}
 console.log('[probe] '+JSON.stringify(report))

 userStarted=true;realNow=4;paused=false;dismiss();setOnb(5);newRun(false);dismiss()
 const raid=daily=>{
  startWave();dismiss();paused=false
  for(let i=0;i<10;i++){speechClock+=1/60;realNow+=1/60;advance399(1/60);dismiss()}
  ok(ydSaveRaid(),'raid save '+[daily,run.id,run.wave,fl.phase])
  const sv=loadSave(daily)
  ok(sv?.run?.id===run.id&&ydReadRaid(sv),'read checkpoint '+daily)
 }
 const campaign=run.id
 saveRun('build')
 ok(loadSave(false)?.run?.id===campaign,'build checkpoint')
 raid(false)
 const ordinary=()=>ok(loadSave(false)?.run?.id===campaign&&ydReadRaid(loadSave(false)),'campaign lost')
 const day=ydDayKey()
 ok(ydDailyStart(false)&&run.daily.scored,'scored run reservation')
 dismiss();raid(true);ordinary()
 const meta={tag:'Test11#1234',generation:'g11',revision:1,at:now}
 ydLaunched=true;ydCloudReady=true
 ydCloudStore(meta)
 localStorage.setItem(ydCloudChoiceKey,'on')
 const before=ydCloudSnapshot()
 const scored=run.id
 ok(before.save?.run?.id===campaign&&before.raid&&before.office.career.m_dayrun,'cloud snapshot slots')
 const balance=read().coins
 run.wave=1;ydDailyPayout(1,false)
 ok(read().coins===balance+5,'first payout')
 run.ydCoins=0;ydDailyPayout(1,false)
 ok(read().coins===balance+5,'stale checkpoint paid again')
 run.wave=RUN_WAVES;run.waves=Array.from({length:RUN_WAVES},()=>({}))
 run.total=123;run.won=true;run.crystals=1
 ydDailyScore('win')
 ok(read().coins===balance+80&&ydDailyBook().days[day].end==='win','winning payout '+[balance,read().coins,run.wave,run.ydCoins])
 run.ydCoins=0
 ydDailyScore('win');ydDailyPayout(RUN_WAVES,true)
 ok(read().coins===balance+80&&read().receipts.filter(t=>t.id===scored).length===1,'duplicate win')
 ok(ydDailyStart(true)&&!run.daily.scored,'practice start')
 dismiss();ydDailyPayout(RUN_WAVES,true);ydDailyScore('win')
 ok(read().coins===balance+80,'practice paid')
 ordinary()
 report.challenge={payout:80,practice:0,receiptCount:1,campaignProtected:true}
 console.log('[probe] '+JSON.stringify(report.challenge))
 let remote={...meta},snapshot,offline=true,lost=true,uploads=0
 window.mock11=async msg=>{
  if(offline)throw Error('offline')
  ok(msg.tag===meta.tag,'unexpected tag')
  if(msg.action==='head')return copy(remote)
  ok(msg.action==='save'&&msg.base===remote.revision,'unexpected action or revision')
  snapshot=copy(msg.data)
  ydCheckSnapshot(snapshot)
  remote={...remote,revision:remote.revision+1,op:msg.op};uploads++
  if(lost){lost=false;throw Error('lost')}
  return copy(remote)
 }
 const expectError=async(fn,reason)=>{
  let message=''
  try{await fn()}catch(err){message=err.message}
  ok(message===reason,'expected '+reason+' got '+message)
 }
 await expectError(()=>ydCloudBackground(true),'offline')
 ok(ydCloudLink().dirty&&read().coins===balance+80,'offline state')
 offline=false
 await expectError(()=>ydCloudBackground(true),'lost')
 ok(ydCloudLink().sent===remote.op&&ydCloudLink().dirty,'lost ack not queued')
 await ydCloudBackground(true)
 ok(uploads===1&&!ydCloudLink().dirty&&ydCloudLink().revision===2,'retry duplicate upload')
 ok(snapshot.office.coins===balance+80,'cloud balance')
 await ydApplySnapshot(copy(snapshot),copy(remote))
 ok(read().coins===balance+80&&ydDailyBook().days[day].end==='win','win import')
 ok(!ydClaimQuest('quests','first').ok&&!ydClaimQuest(w.period,'ruby').ok,'duplicate after cloud import')
 ordinary()
 report.sync={offline:true,lostAck:true,uploads,revision:remote.revision}
 console.log('[probe] '+JSON.stringify(report.sync))

 // A selected backup predates the win. Repeat the merge used by the restore dialog.
 const card=document.getElementById('card')
 const tick=()=>new Promise(r=>setTimeout(r,25))
 const remotePreview={...remote,data:copy(before),versions:[{revision:1,at:now-4000}]}
 ydOpenCloud(card,'',{before:localStorage.getItem(ydCloudKey),r:remotePreview,revision:1})
 const dialog=document.querySelector('#yd-cloud-window')
 const keys=[...dialog.querySelectorAll('.yc-summary strong')].map(e=>e.textContent)
 ok(keys.length===2&&keys[0].includes(L('Źródło','Source'))&&keys[1].includes(L('Cel','Target')),'backup direction')
 ok(dialog.querySelectorAll('.yc-different11 .yc-marker11').length>=2,'backup diff')
 ok(dialog.innerText.includes(L('pozostanie zamknięte','stays closed')),'missing backup loss warning')
 dialog.querySelector('#yc-back').click()
 await tick()
 ok(read().coins===balance+80,'backup preview changed wallet')
 report.compare={direction:true,markers:true,lossWarning:true,cancel:true}
 const recent=ydDailyArrives(snapshot.office.career,true)
 const rollback=ydCloudSnapshot(ydDailyJoin(ydDailyRemote(before.office.career),recent),copy(before))
 const oldText=[key,YD_DAILY_KEY,SAVE_KEY,YD_RAID_KEY,ydCloudKey].map(k=>[k,localStorage.getItem(k)])
 const reverted={...remote,revision:remote.revision+1}
 await expectError(()=>quota(ydCloudKey,()=>ydApplySnapshot(copy(rollback),copy(reverted))),'storage')
 ok(oldText.every(([k,v])=>v===localStorage.getItem(k)),'partial snapshot after quota')
 await ydApplySnapshot(copy(rollback),copy(reverted))
 ordinary()
 ok(!ydDailyScorable(ydDailyBook(),day)&&ydDailyBook().days[day].end==='win'&&!loadSave(true)?.run?.daily?.scored,'backup unlocked scored attempt')
 const coinsAfterBackup=read().coins
 ok(coinsAfterBackup===balance,'backup did not restore wallet')
 ok(ydDailyStart(false)&&!run.daily.scored,'second scored attempt')
 dismiss();ydDailyPayout(RUN_WAVES,true)
 ok(read().coins===coinsAfterBackup,'double reward after rewind')
 report.backup={atomicImport:true,dayLocked:true,duplicateReward:0,walletChange:coinsAfterBackup-(balance+80)}
 console.log('[probe] '+JSON.stringify(report.backup))
 await ydApplySnapshot(copy(snapshot),copy(remote))
 now+=YD_DAY
 ok(ydDailyStart(false)&&run.daily.scored,'next day')
 dismiss();raid(true)
 const expired=localStorage.getItem(ydSaveKey(true)),prior=ydCloudSnapshot()
 now+=YD_DAY
 ok(ydExpired398(run)&&!ydSaveRaid(),'expired run re-saved')
 ok(!loadSave(true)&&!localStorage.getItem(ydRaidKey(true)),'expired local run loaded')
 ordinary()
 await ydApplySnapshot(copy(prior),copy(remote))
 ok(!loadSave(true)&&!localStorage.getItem(ydRaidKey(true)),'expired cloud run loaded')
 ordinary()
 ok(ydDailyStart(false)&&run.daily.scored,'third day')
 dismiss();raid(true);ydForgetDay398(expired)
 ok(loadSave(true)?.run.id===run.id&&ydReadRaid(loadSave(true)),'old day removed new attempt')
 ordinary()
 report.midnight={local:true,cloud:true,staleExpiryGuard:true}
 console.log('[probe] '+JSON.stringify(report.midnight))
 // Verify a transient failure at the receipt write followed by profile reload.
 const initial=read().coins
 run.wave=1
 await quota(key,()=>ydDailyPayout(1,false))
 const inMemory=ydReadProfile(false).coins-initial
 read();ydDailyPayout(1,false)
 const persisted=read().coins-initial
 ok(inMemory===5&&persisted===5,'transient payout missing or repeated')
 run.wave=RUN_WAVES;run.waves=Array.from({length:RUN_WAVES},()=>({}))
 run.total=123;run.won=true;run.crystals=1;run.ydWaveCoins=0
 p=read();p.bestWave=6;ydRotateBoards(p,now,false);ok(ydJobAvailable(YD_JOBS.get('challenge'),p,false),'challenge locked')
 for(const kind of YD_PERIODS){
  p[kind].slots=[ydNewSlot(p,kind,'challenge'),...p[kind].slots.filter(q=>q.id!=='challenge').slice(0,2)]
 }
 put(p)
 await quota(key,()=>ydDailyScore('win'),true)
 ok(run.ydCoins===5&&run.ydWaveCoins===0&&ydReadProfile(false).coins===initial+5,'phantom payout during denial')
 ok(ydDailyBook().days[ydDayKey()].pending11&&ydDayWarning11(),'unconfirmed payment not queued')
 for(let i=0;i<4;i++){
  ydDailyScore('win')
  const deniedRetry=await quota(key,()=>ydRetryDaily11(),true)
  ok(deniedRetry.waiting&&deniedRetry.received===0&&read().coins===initial+5,'persistent profile quota')
  ok(YD_PERIODS.every(k=>read()[k].slots[0].progress===0),'pending result already advanced a contract')
 }
 const deniedBook=await quota(YD_DAILY_KEY,()=>ydRetryDaily11(),true)
 ok(deniedBook.waiting&&read().coins===initial+5,'partial write after book quota')
 const pane=document.createElement('div')
 ydDailyPane(pane)
 ok(pane.textContent.includes(L('Odebrano korony: 75','Crowns received: 75')),'missing delayed payment status')
 ok(read().coins===initial+80&&!ydDailyBook().days[ydDayKey()].pending11&&!ydRetryDaily11().received,'retry payout missing or repeated')
 for(let i=0;i<4;i++){
  run.ydCoins=5;ydDailyScore('win');ydDailyPayout(10,true)
  ok(!ydRetryDaily11().received&&read().coins===initial+80,'recurrent stale save paid twice')
  ok(YD_PERIODS.every(k=>read()[k].slots[0].progress===1),'unexpected challenge progress '+JSON.stringify(YD_PERIODS.map(k=>read()[k].slots[0])))
 }
 ordinary()
 now+=YD_DAY
 ok(ydDailyStart(false)&&run.daily.scored,'full quota trial');dismiss()
 run.wave=1;run.waves=[{}];run.ydWaveCoins=0
 await quota('*',()=>ydDailyScore(),true)
 ok(!run.ydCoins&&!run.ydWaveCoins&&read().coins===initial+80&&ydDayWarning11().includes(L('Nie udało','Could not save')),'all storage denied without warning')
 ydDailyScore()
 ok(run.ydCoins===5&&read().coins===initial+85&&!ydDayWarning11(),'recovery after storage denial')
 report.quotaPayout={transient:persisted,permanent:0,failedRetries:4,recovered:75,staleRetries:4,duplicate:0,challengeCredits:1,totalDenialWarning:true}
 console.log('[probe] '+JSON.stringify(report.quotaPayout))
 // Receive another disposable owner, then recover the original on this device.
 const other=copy(snapshot)
 other.office.identity.nick='Other11';other.office.coins=4;other.office.career={}
 other.save=other.raid=null
 localStorage.setItem(YD_MEMORY_KEY,'{}')
 await ydApplySnapshot(other,{...remote,tag:'Other11#4321',generation:'g22'})
 ok(read().identity.nick==='Other11'&&read().coins===4&&!localStorage.getItem(YD_MEMORY_KEY)&&!loadSave(false)&&!loadSave(true),'owner data leak')
 await ydApplySnapshot(copy(snapshot),copy(remote))
 ok(read().identity.nick==='Test11'&&read().coins===balance+80&&ydCloudLink().tag===meta.tag,'profile recovery')
 ordinary()
 report.restore={separateOwners:true,localMemoryCleared:true,campaignRaid:true}
 let deletion=[]
 window.mock11=async msg=>{
  ok(msg.action==='delete'&&msg.tag===meta.tag,'unexpected deletion')
  deletion.push(msg.op)
  if(deletion.length===1)throw Error('offline')
  return {ok:true,deleted:true,op:msg.op}
 }
 ydDeleteAccount(document.body)
 const confirm=document.getElementById('yd-delete-confirm')
 ok(confirm,'missing deletion button')
 confirm.click();await tick()
 ok(unresolvedDeletion39()&&ydCloudLink()?.tag===meta.tag,'deletion without confirmation')
 await expectError(()=>ydEraseProgress(),'pending')
 confirm.click();await tick()
 ok(!unresolvedDeletion39()&&!ydCloudLink()&&deletion.length===2&&deletion[0]===deletion[1],'retry deletion')
 ordinary()
 ok(read().coins===balance+80&&localStorage.getItem(ydCloudChoiceKey)==='off','cloud deletion lost local progress')
 const language=localStorage.getItem('yatd-lang')
 await ydEraseProgress()
 ok(!localStorage.getItem(key)&&!localStorage.getItem(SAVE_KEY)&&!localStorage.getItem(YD_RAID_KEY)&&!localStorage.getItem(YD_DAILY_KEY)&&localStorage.getItem('yatd-lang')===language,'progress reset scope')
 report.erase={retrySameOperation:true,offlineGuard:true,localKept:true,deviceReset:true,preferencesKept:true}
 return report
}
;(async()=>{
 let html=require('fs').readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8')
 for(const [key,addition] of [
  ["    ydProfiles.clear();ydClearTelemetry();","return;"],
  ['  function frame(now) {','return;'],
  ['  async function ydCloudRequest(message){','return window.mock11(message);'],
  ['  function ydCloudSchedule(ms=1200,check=false){','return;']
 ])html=once(html,key,key+addition)
 html=once(html,'  const yatd = { longDoc:','window.account11='+testAccount11.toString()+';\n  const yatd = { longDoc:')
 const english=process.argv.includes('--en')
 const result=await probe(html,async p=>{
  await p.context().setOffline(true)
  return p.evaluate(()=>account11())
 },{context:{viewport:english?{width:360,height:720}:{width:1366,height:768},isMobile:english,hasTouch:english},init:english?()=>localStorage.setItem('yatd-lang','en'):undefined})
 console.log('PASS',english?'en':'pl',JSON.stringify(result))
})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1})
