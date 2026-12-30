'use strict'
// V8 #65. Disposable local Chromium context. The cloud transport is replaced
// before startup, the only allowed browser navigation is our localhost game.
// Nothing leaves the context, including invites and reports.
const fs=require('node:fs'),path=require('node:path')
const {run:probe,once,sha}=require('./harness.cjs')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8')
function profiles12(){
 const ok=(v,why)=>{if(!v)throw Error(why)}
 const tick=()=>new Promise(r=>setTimeout(r,25))
 async function wait(fn,why){for(let n=0;n<120;n++){if(fn())return;await tick()}ok(false,why)}
 async function fails(fn,why){
   let message
   try{await fn()}catch(err){message=err.message}
   ok(message===why,'expected '+why+', received '+message)
 }
 const local={tag:'Local12#1234',generation:'local',revision:1,at:Date.now()}
 const other={...local,tag:'Other12#5678',generation:'second'}
 const hidden='FixturePrivate12'
 const person={id:'a'.repeat(32),nick:'Guest12',xp:85,bestWave:6,runs:16,streak:3,avatar:0,frame:0,
   topUses:[{id:'spikes',count:11},{id:'invalid12',count:50}],
   office:{owned:['archer','spikes','invalid12'],halls:['green','steel','invalid12'],
     identity:{nick:hidden},coins:998,receipts:[hidden],save:{id:hidden}}}
 const payload={
   socialNick:'Local12',
   friends:[person,{id:'b'.repeat(32),nick:'Legacy12'}],
   incoming:[{...person,id:'c'.repeat(32),nick:'Pending12'}],outgoing:[]
 }
 const requests=[]
 let reply=tag=>tag===other.tag?{socialNick:'Other12',friends:[],incoming:[],outgoing:[]}:structuredClone(payload)
 window.mockSocial12=async msg=>{
   ok(msg.action==='friends'&&msg.command==='list','unexpected mock request')
   requests.push(msg.tag);return reply(msg.tag)
 }
 const credentials=()=>[ydOfficeKey(false),ydSaveKey(false),ydRaidKey(false),YD_DAILY_KEY,YD_MEMORY_KEY].map(k=>localStorage.getItem(k))
 let before
 const unchanged=()=>ok(JSON.stringify(credentials())===before,'visit modified local profile or saved game')
 const dialog=()=>document.querySelector('#yd-friends-window')
 return {
 async offline(){
   await ydCardCollectionReady
   ok(!navigator.onLine&&!window.YD.demo,'expected disposable offline full build')
   const p=ydReadProfile(false)
   p.identity={nick:'Local12',frame:0,avatar:0};p.coins=37;p.runs=1;ydSaveProfile(p,false)
   for(let i=0;i<20&&modalKind;i++)closeModal()
   userStarted=true;realNow=4;paused=false;newRun(false,ONB_FULL)
   ok(run.guild12===true&&saveRun('build'),'local campaign')
   userStarted=false;clearTimeout(saveTimer)
   const card=document.querySelector('#card')
   document.querySelector('#overlay').hidden=false
   card.replaceChildren();card.dataset.page='office'
   before=JSON.stringify(credentials())
   ydCloudStore(local)
   await fails(()=>ydFriendsRequest('list'),'offline')
   ydOpenFriends()
   await wait(()=>dialog().querySelector('#yf-status.yf-error'),'no offline message')
   ok(!requests.length&&!dialog().querySelector('.yf-open'),'offline list leaked')
   unchanged()
 },
 async local(){
   ok(navigator.onLine,'need locally emulated connection')
   const result=await ydFriendsRequest('list'),c=result.friends[0]
   ok(!JSON.stringify(result).includes(hidden)&&!JSON.stringify(result).includes('invalid12'),'private or invalid data')
   ok(c.nick==='Guest12'&&c.office.owned.includes('archer')&&c.topUses.length===1&&c.topUses[0].count===11,'public profile')
   ok(Object.keys(c.office).sort().join(',')==='halls,owned','private office')
   ok(result.friends[1].xp==null&&Object.keys(result.incoming[0]).sort().join(',')==='id,nick','nonfriend profile')
   const valid=reply
   reply=()=>({...payload,incoming:[person]})
   await fails(()=>ydFriendsRequest('list'),'invalid')
   reply=valid
   const d=dialog(),one=s=>{const el=d.querySelector(s);ok(el&&!el.disabled,'missing '+s);return el}
   one('#yf-refresh').click()
   await wait(()=>d.querySelector('.yf-open:enabled'),'missing friend')
   ok(d.querySelectorAll('.yf-person').length===2&&d.querySelectorAll('.yf-open').length===1,'legacy list')
   one('#yf-incoming').click()
   ok(!d.querySelector('.yf-open')&&!d.querySelector('#yf-visit'),'pending invitation exposed a profile')
   one('#yf-friends').click()
   one('[data-action=confirm]').click()
   one('[data-action=keep]').click()
   const opener=one('.yf-open')
   opener.click()
   ok(one('#yf-name').textContent==='Guest12'&&!d.textContent.includes(hidden),'profile changed owner')
   const visit=one('#yf-visit')
   visit.click()
   const guest=document.querySelector('#yf-office-window[open]')
   ok(guest&&guest.querySelector('.of-host bdi').textContent==='Guest12','missing guest office')
   ok(!guest.querySelector('#ux39-buy,#of-research,#yd-setup,#start-continue,#yd-contracts,#yd-profile'),'owner controls in guest view')
   guest.querySelector('#yf-memory391').click()
   ok(guest.querySelector('#yf-visit-title').textContent.includes(L('Tylko podgląd','Read only')),'missing guest label')
   ok(guest.querySelector('.memEntry39')?.textContent.includes('11')&&!guest.textContent.includes(hidden),'guest exhibits')
   guest.querySelector('#yf-leave').click()
   await wait(()=>!guest.isConnected&&document.activeElement===visit,'lost profile after leaving guest office')
   one('#yf-back').click()
   ok(document.activeElement===opener&&!d.querySelector('#yf-profile'),'lost list focus')
   unchanged()
   opener.click();one('#yf-visit').click()
   ydCloudStore(other)
   await wait(()=>!document.querySelector('#yf-office-window')&&!d.querySelector('#yf-profile')&&!d.querySelector('.yf-person'),'stale guest after account switch')
   d.close()
   await wait(()=>!dialog(),'friends dialog did not close')
   ydCloudStore(local)
   let resolve
   reply=()=>new Promise(end=>{resolve=end})
   const pending=ydFriendsRequest('list')
   ydCloudStore(other)
   resolve(payload)
   await fails(()=>pending,'changed')
   ok(ydCloudLink().tag===other.tag,'late reply restored previous owner')
   unchanged()
   return {offline:true,filtered:true,legacy:true,duplicateIdRejected:true,readOnly:true,focusRestored:true,accountSwitch:true,staleReplyRejected:true,profileAndCampaignUnchanged:true,mockListRequests:requests.length}
 }
 }
}
async function main(){
 const anchor='  const yatd = { longDoc:'
 let code=html
 for(const [key,insert] of [
   ['  function frame(now) {','return;'],
   ['  async function ydCloudRequest(message){','return window.mockSocial12(message);'],
   ['  function ydCloudSchedule(ms=1200,check=false){','return;']
 ])code=once(code,key,key+insert)
 code=once(code,anchor,'window.testProfile12='+profiles12.toString()+';\n'+anchor)
 const en=process.argv.includes('--en')
 const response=await probe(code,async p=>{
   await p.context().setOffline(true)
   await p.evaluate(async()=>{window.profile12=testProfile12();await profile12.offline()})
   await p.context().setOffline(false)
   return p.evaluate(()=>profile12.local())
 },{gpu:true,context:{viewport:en?{width:410,height:700}:{width:1100,height:680},isMobile:en,hasTouch:en},
    init:en?()=>localStorage.setItem('yatd-lang','en'):undefined})
 console.log('PASS profile12',en?'en':'pl',sha(html),JSON.stringify(response))
}
main().catch(e=>{console.error(e.stack.slice(0,1250));process.exitCode=1})
