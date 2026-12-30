'use strict'
// Offline replica on loopback. Two independent browser storage partitions.
// Drive real client fetch and cloud functions. Only scheduled delays and the
// game frame clock are suspended for reproducible UTC and checkpoint tests.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {once,sha}=require('./harness.cjs')
const {chromium}=require(process.env.PW_MODULE||'playwright')
const [file=path.join(__dirname,'../out/game.html'),out=path.join(__dirname,'../out/check14.json')]=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
function device14(){
 const ok=(x,m)=>{if(!x)throw Error(m)}
 const dismiss=()=>{for(let i=0;i<32&&modalKind;i++)closeModal();paused=false}
 const clock=Date.UTC(2026,11,27,23,59,58)
 let now=clock,pre=[]
 Date.now=()=>now
 const read=()=>ydReadProfile(false)
 const state=()=>{
  const a=ydCloudLink(),sv=loadSave(false),dy=loadSave(true),day=ydDayKey(),book=ydDailyBook()
  return {coins:read().coins,rubies:read().earnedRubies,nick:read().identity.nick,tag:a?.tag,rev:a?.revision,
   dirty:!!a?.dirty,newer:a?.newer,sent:!!a?.sent,day,open:ydDailyScorable(book,day),result:book.days[day]?.end,
   campaign:sv?.run?.id,raid:!!ydReadRaid(sv),daily:dy?.run?.id,dailyRaid:!!ydReadRaid(dy),
   pending:read().pending.length,receipts:read().receipts.length}
 }
 async function flush(){
   await ydCloudWork
   await ydCloudSync(true)
   return state()
 }
 function raid(daily){
  startWave();dismiss()
  for(let i=0;i<30;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
  ok(ydSaveRaid()&&ydReadRaid(loadSave(daily)),'raid not stored')
 }
 return {
  state,flush,
  catalog(){return {display:[...ydDisplayItems],projects:[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])],halls:ydHallPlans.map(h=>h.theme)}},
  async invite(target){await ydFriendsRequest('invite',{target})},
  async accept(){const incoming=await ydFriendsRequest('list');await ydFriendsRequest('accept',{id:incoming.incoming[0].id})},
  async init(nick){
    await ydCardCollectionReady
    ydLaunched=true;ydCloudReady=true;realNow=4
    const p=read()
    p.identity={nick,avatar:0,frame:0};p.coins=12;p.runs=1;p.bestWave=6
    p.daily=p.weekly=null;p.pending=[]
    ydRotateBoards(p,now,false)
    for(const kind of YD_PERIODS){
      for(const q of p[kind].slots)q.progress=ydSlotGoal(q,kind)
      const board=ydBoard(p,kind)
      for(const q of board.quests)pre.push([board.period,q.id])
      if(kind==='weekly')pre.push([board.period,'ruby'])
    }
    ydSaveProfile(p,false);ok(p.persistent,'cannot seed profile')
    dismiss();userStarted=true;newRun(false,ONB_FULL);dismiss();raid(false)
    userStarted=false;clearTimeout(saveTimer)
    localStorage.removeItem(ydCloudChoiceKey);ydChooseCloud(true);await ydCloudWork
    ok(ydCloudLink()?.tag,'missing account '+ydCloudStatus())
    return state()
  },
  async visit(){
    const contacts=await ydFriendsRequest('list')
    const guest=contacts.friends[0]
    ok(guest?.office&&!Object.hasOwn(guest.office,'coins'),'private field')
    const d=ydOpenFriends()
    for(let i=0;i<100&&!d.querySelector('.yf-open:enabled');i++)await new Promise(r=>setTimeout(r,25))
    d.querySelector('.yf-open').click();d.querySelector('#yf-visit').click()
    const c=document.querySelector('#yf-office-window[open]')
    ok(c?.querySelector('.of-host bdi').textContent===guest.nick&&!c.querySelector('#ux39-buy'),'unsafe guest')
    c.querySelector('#yf-leave').click();d.close();return state()
  },
  async pull(tag){
    const preview=await ydReadCloudPreview(tag)
    const r=preview.r
    await ydApplySnapshot(r.data,ydCloudMeta(r,r.data.fallback))
    ydLaunched=true;ydCloudReady=true
    return state()
  },
  monday(){now=clock+4000;return state()},
  claims(){
    const before=state()
    const claims=pre.map(([k,id])=>ydClaimQuest(k,id))
    const after=state()
    const dup=pre.filter(([k,id])=>ydClaimQuest(k,id).ok)
    ok(!dup.length&&after.coins===state().coins&&after.rubies===state().rubies,'duplicate claim')
    return {before,after,claimed:claims.filter(t=>t.ok).length}
  },
  startDaily(){
    ok(ydDailyStart(false)&&run.daily.scored,'day not playable')
    dismiss();raid(true);return state()
  },
  mark(){ydCloudMark()},
  win(){
    run.wave=RUN_WAVES;run.waves=Array.from({length:RUN_WAVES},()=>({}))
    run.total=123;run.won=true;run.crystals=1
    ydDailyScore('win')
    const first=state()
    run.ydCoins=0;ydDailyScore('win');ydDailyPayout(RUN_WAVES,true)
    ok(first.coins===state().coins,'second payment for stale result')
    userStarted=false;clearTimeout(saveTimer)
    return state()
  },
  boundary(){
    // Exercise the local byte threshold with a disposable padded description.
    const d=ydSnapshotBase()
    ok(d.raid,'expected campaign raid')
    d.save.run.testPadding14=[]
    const gap=ydSnapshotLimit-ydSnapshotSize(d)-5
    for(let n=gap;n>3;n-=8003)d.save.run.testPadding14.push('z'.repeat(Math.min(8000,n-3)))
    const full=ydCloudSnapshot(undefined,d)
    return {fallback:!!full.fallback,raid:!!full.raid,closed:ydDailyRemote(full.office.career).book?.days[ydDayKey()]?.end}
  },
  async preview({tag,revision}){
    const v=await ydReadCloudPreview(tag,revision)
    document.querySelector('#overlay').hidden=false
    ydOpenCloud(document.querySelector('#card'),'',v)
    return !!document.querySelector('#yc-accept')
  },
  practice(){
    const before=state()
    ok(ydDailyStart(false)&&!run.daily.scored,'duplicate scored attempt')
    dismiss();ydDailyPayout(RUN_WAVES,true);ydDailyScore('win')
    ok(before.coins===state().coins,'practice paid')
    userStarted=false;clearTimeout(saveTimer)
    return state()
  },
  erase(){document.querySelector('#overlay').hidden=false;ydDeleteAccount(document.body);document.querySelector('#yd-delete-confirm').click()},
  pending(){return !!unresolvedDeletion39()}
 }
}
const anchor='  const yatd = { longDoc:'
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  function ydCloudSchedule(ms=1200,check=false){','  function ydCloudSchedule(ms=1200,check=false){ms=180000;')
html=once(html,"fetch('https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1',","fetch('/sync/v1',")
html=once(html,anchor,'window.initDevice14='+device14.toString()+';\n'+anchor)
async function main(){
 const sim=await require('./save14server.cjs')(html)
 let browser
 const report={hash,server:sim.real?'worker+sqlite':'replica',events:sim.events},errors=[]
 try{
   browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
   async function device(lang){
     const c=await browser.newContext({locale:lang,serviceWorkers:'block',viewport:{width:980,height:660}})
     const p=await c.newPage()
     await c.route('**/*',r=>{
       const u=r.request().url()
       if((u===sim.url+'/game/'&&r.request().isNavigationRequest())||(u===sim.url+'/sync/v1'&&r.request().method()==='POST'))return r.continue()
       return r.abort()
     })
     p.setDefaultTimeout(75000)
     p.on('pageerror',e=>{errors.push(e.message);console.error('page',e.message.slice(0,200))})
     await p.addInitScript(lang=>{localStorage.setItem('yatd-lang',lang);if(!localStorage.getItem('yatd-cloud-choice-v1'))localStorage.setItem('yatd-cloud-choice-v1','off')},lang)
     await p.goto(sim.url+'/game/',{waitUntil:'domcontentloaded'})
     await p.waitForSelector('#yd-start:enabled')
     await p.evaluate(()=>{window.d14=initDevice14()})
     return {c,p,call:(action,data)=>p.evaluate(([action,data])=>d14[action](data),[action,data])}
   }
   const A=await device('pl'),B=await device('en')
   const a=await A.call('init','InitialA'),b=await B.call('init','InitialB')
   assert.notEqual(a.campaign,b.campaign);assert(a.raid&&b.raid)
   if(sim.real){
     const expected=require('../../sync/catalog14.json'),actual=await A.call('catalog')
     report.catalog={}
     for(const k of Object.keys(expected)){
       report.catalog[k]={matched:expected[k].filter(id=>actual[k].includes(id)).length,extra:actual[k].filter(id=>!expected[k].includes(id)),absent:expected[k].filter(id=>!actual[k].includes(id))}
     }
     console.log('Runtime catalog',JSON.stringify(report.catalog))
     await A.call('invite','InitialB');await B.call('accept')
   }
   assert.deepEqual(await B.call('visit'),b)
   const source=await B.call('pull',a.tag)
   assert.equal(source.campaign,a.campaign);assert.equal(source.nick,a.nick);assert(source.raid)
   console.log('PASS create, visit and recover campaign raid')
   await A.c.setOffline(true);await B.c.setOffline(true)
   await A.call('monday');await B.call('monday')
   const c=await A.call('claims')
   assert.equal(c.claimed,7);assert.equal(c.after.rubies,1)
   const live=await A.call('startDaily');assert(live.dirty&&live.dailyRaid)
   assert.equal((await A.call('flush')).rev,a.rev)
   const linked=sim.owners.get(a.tag)
   sim.refuse='daily-raid'
   await A.c.setOffline(false);await A.call('flush')
   const daily=linked.list.at(-1).data.office.career
   report.reduced=!!daily.m_dayrun?.save&&!daily.m_dayrun.raid
   sim.refuse=null
   await A.call('mark');await A.call('flush')
   report.fullRestored=!!linked.list.at(-1).data.office.career.m_dayrun?.raid
   const win=await A.call('win');assert.equal(win.coins,c.after.coins+80)
   sim.refuse='book'
   const latest=linked.list.length
   const refused=await A.call('flush')
   report.rejectedKeepsPending=refused.dirty&&linked.list.length===latest
   console.log('Fallbacks',JSON.stringify({reduced:report.reduced,fullRestored:report.fullRestored,pending:report.rejectedKeepsPending}))
   assert(report.rejectedKeepsPending,'book rejection published a reward without the completion record')
   assert(report.reduced&&report.fullRestored)
   sim.refuse=null;sim.dropAck='save';await A.call('flush')
   const ack=await A.call('flush')
   assert(!ack.dirty&&!ack.sent&&linked.list.length===latest+1)
   const local=await B.call('claims');assert.equal(local.claimed,7)
   await B.c.setOffline(false)
   const conflict=await B.call('flush')
   assert(conflict.dirty&&conflict.newer===ack.rev)
   const received=await B.call('pull',a.tag)
   assert.equal(received.coins,win.coins);assert.equal(received.rubies,1)
   assert.equal(received.result,'win');assert(!received.open&&received.raid)
   assert.equal((await B.call('claims')).claimed,0)
   console.log('PASS offline UTC, 7 rewards, one 80 Crown win, conflict, lost ACK and recovery')
   report.rewards={claims:c.claimed,paid:c.after.coins-c.before.coins,rubies:c.after.rubies,challenge:win.coins-c.after.coins}
   report.boundary=await A.call('boundary')
   assert.deepEqual(report.boundary,{fallback:true,raid:false,closed:'win'})
   assert(await B.call('preview',{tag:a.tag,revision:a.rev}))
   console.log('PASS size ceiling, backup preview')
   await Promise.all([B.p.waitForEvent('domcontentloaded',{timeout:35000}),B.p.locator('#yc-accept').click({timeout:15000})])
   console.log('Reloaded after backup')
   await B.p.waitForSelector('#yd-start:enabled');await B.p.evaluate(()=>{window.d14=initDevice14();d14.monday()})
   const reverted=await B.call('state')
   assert.equal(reverted.coins,a.coins);assert.equal(reverted.result,'win');assert(!reverted.open)
   const mirror=await A.call('pull',a.tag)
   assert.equal(mirror.coins,a.coins);assert.equal(mirror.result,'win');assert(!mirror.open)
   await B.call('practice')
   console.log('PASS rollback UI including reload, locked day on both devices, practice unpaid')
   sim.dropAck='delete';await B.call('erase')
   await B.p.waitForFunction(()=>d14.pending()&&document.querySelector('#yd-delete-confirm:enabled'),undefined,{timeout:10000})
   console.log('PASS deletion queued',sim.events.at(-1))
   assert(await B.call('pending'))
   await B.p.locator('#yd-delete-confirm').evaluate(b=>b.click())
   await B.p.waitForFunction(()=>!d14.pending()||document.querySelector('#yd-delete-confirm:enabled'),undefined,{timeout:10000})
   assert(!await B.call('pending'),await B.p.locator('#yd-delete-window').innerText())
   assert(!sim.owners.has(a.tag)&&sim.owners.has(b.tag))
   assert.equal((await B.call('state')).coins,a.coins)
   assert(!(await A.call('flush')).tag)
   assert.deepEqual(errors,[])
   if(sim.real)for(const item of Object.values(report.catalog)){assert.deepEqual(item.extra,[]);assert.deepEqual(item.absent,[])}
   report.ok=true
   console.log('PASS delete and retry, local campaign kept, other device disconnected',hash)
 }finally{
   fs.writeFileSync(out,JSON.stringify(report,null,2))
   await browser?.close()
   sim.close()
 }
}
main().catch(e=>{console.error(e.stack.slice(0,1700));process.exitCode=1})
