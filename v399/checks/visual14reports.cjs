'use strict'
// Test offline in an isolated profile. No purchases, contact, or remote calls.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
async function audit(){
 const ok=(x,m)=>{if(!x)throw Error(m)}
 const results=[],card=document.getElementById('card')
 const tick=()=>new Promise(r=>requestAnimationFrame(r))
 await document.fonts.ready
 ok(!navigator.onLine,'offline fixture')
 const demo=!!window.YD.demo
 const p=ydReadProfile(demo)
 p.runs=8;p.identity.nick='WWWWWWWWWWWWWWWW'
 p.coins=27010;p.earnedRubies=210
 ydRotateBoards(p)
 for(const period of ['daily','weekly']){
   const ids=['o399_15_d_k_abyssgate','o399_15_d_returngate','hours']
   p[period].slots=ids.map((id,i)=>{const slot={id,tier:2,done:false};slot.progress=Math.floor(ydSlotGoal(slot,period)*(i?.51:1));return slot})
 }
 ydSaveProfile(p,demo)
 const sample={key:80199,v:1,at:Date.now(),end:'quit',won:false,held:10,total:3100,rank:0,sec:4500,scared:146,kills:140,waves:Array.from({length:10},(_,i)=>[i+1,36+i*11,0,0,0]),best:[['returngate',126],['homunculus',115],['salamander',112]],deck:['tithe','heartcore','luckydraw'],tips:[],miss:[],maps:[]}
 ydHistorySave(Array.from({length:7},(_,i)=>({...sample,key:sample.key-i,at:sample.at-i*70000})))
 const view=async(name,parent=card)=>{
   await tick();await tick()
   const visible=n=>n.clientWidth>0&&n.clientHeight>0&&getComputedStyle(n).visibility!=='hidden'
   const buttons=[...parent.querySelectorAll('button:not(:disabled),input:not(:disabled)')].filter(n=>visible(n)&&!n.closest('[inert]'))
   ok(buttons.length,'no controls '+name)
   const errors=[]
   for(const node of buttons){
     node.focus({preventScroll:true})
     if(document.activeElement!==node)errors.push('focus '+(node.id||node.className))
   }
   for(const n of [parent,...parent.querySelectorAll('button,label,h2,h3,b,strong,p,article,nav,header,footer,.rh-stats,.yd-row,.copy89,.vault-wallet')]){
     if(!visible(n))continue
     const {overflowX,overflowY,textOverflow}=getComputedStyle(n)
     const track=(dir,size)=>errors.push(dir+':'+size+' '+n.tagName+'.'+(n.id||n.className||n.parentElement.className)+' '+n.innerText.slice(0,24))
     if(n.scrollWidth>n.clientWidth+3&&overflowX!=='auto'&&textOverflow!=='ellipsis')track('x',n.scrollWidth-n.clientWidth)
     if(n.matches('button,label,h2,h3,p,strong')&&n.scrollHeight>n.clientHeight+3&&overflowY!=='auto'&&overflowY!=='visible')track('y',n.scrollHeight-n.clientHeight)
   }
   results.push({name,controls:buttons.length,errors:[...new Set(errors)]})
 }
 ydContracts(card,'daily')
 for(const n of ['daily','weekly','quests']){
   document.getElementById('of-'+n).click()
   await view(n)
 }
 ydVault(card)
 for(const n of ['exchange','store','pass']){
   document.getElementById('vault-'+n).click()
   await view(n)
   if(n==='store'){
     const art=card.querySelectorAll('button.vault-pack')
     ok(art.length===7&&[...art].every(x=>x.disabled),'unexpected store state')
     for(const c of card.querySelectorAll('.vault-pack>.vault-cost')){
       const box=c.getBoundingClientRect(),tile=c.parentElement.getBoundingClientRect()
       ok(box.left>=tile.left-1&&box.right<=tile.right+1&&box.bottom<=tile.bottom+1,'offer outside card '+c.innerText)
     }
   }
 }
 document.getElementById('vault-exchange').click()
 const review=document.getElementById('vault-review')
 if(review&&!review.disabled){
   review.click()
   await view('review')
   document.getElementById('yd-back').click()
   ok(document.activeElement===document.getElementById('vault-review'),'mint return focus')
 }
 ydBook(card)
 for(let i=0;i<6;i++){
   document.getElementById('section-'+i).click()
   await view('codex'+i)
 }
 openModal({type:'runs',back:()=>{}})
 card.querySelector('.rh-open').click()
 ok(card.querySelector('.rh-more .rh-deck'),'history missing old cards')
 await view('history')
 ydProfileEditor(card,card.querySelector('.rh-open'),()=>{})
 const d=document.getElementById('yd-profile-window')
 await view('profile',d)
 d.close();await tick();await tick()
 ydOpenCloud(card,'WWWWWWWWWWWWWWWW')
 const cloud=document.getElementById('yd-cloud-window')
 if(cloud){await view('account',cloud);cloud.close();await tick();await tick()}
 // Exercise real report construction after a short isolated raid.
 const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()}
 let seed=414
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 userStarted=true;realNow=4;paused=false;dismiss();setOnb(5);newRun(false,ONB_FULL);dismiss()
 run.tut=-1;run.wave=6;startBuild(true);dismiss();fl.essence=360
 startWave();dismiss();paused=false
 for(let i=0;i<360&&fl.heroes.length<3;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
 await entry39.load();await GHField39.prepare();resize()
 S.split=1;SPLIT.k=1;SPLIT.ang=.333;SPLIT.want=true
 SPLIT.gid=new Map(fl.heroes.map((a,i)=>[a.id,i%2]))
 SPLIT.polys=splitPolys(SPLIT.ang);SPLIT.fullPolys=splitPolys(SPLIT.ang,true)
 SPLIT.cams=[0,1].map(n=>({s:cam.s,ax:0,ay:0,wx:(cam.ox+n*60)/cam.s,wy:cam.oy/cam.s}))
 draw();ok(splitViews()?.length===2,'split')
 finishWave();dismiss()
 fl.phase='summary'
 openModal({type:'wave'});await view('summary')
 card.querySelector('#wave-details').click()
 for(const tab of ['ledger','items','nums','chronicle','heroes','map']){
   const b=card.querySelector('#wtab-'+tab)
   if(b){b.click();await view('report-'+tab)}
 }
 const raid=run.waves.at(-1)?.raid
 ok(raid?.v>=2,'raid drawing not recorded')
 ydHistorySave([{...sample,maps:[{wave:6,time:15,raid}]}])
 openModal({type:'runs',back:()=>{}})
 card.querySelector('.rh-open').click()
 const link=card.querySelector('.rh-more .rf-link')
 ok(link,'history map link');link.focus();link.click()
 await tick();await tick()
 const back=card.querySelector('#rm-back')
 ok(back,'map failed to open');back.click()
 await tick();await tick()
 ok(document.activeElement?.matches('.rh-more .rf-link'),'lost history map focus')
 await view('history-after-map')
 return {lang:L('pl','en'),results}
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 console.log('Visual14Reports',sha(html))
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'  const yatd = { longDoc:','window.audit12='+audit.toString()+';\n  const yatd = { longDoc:')
 const all=[]
 for(const small of [true,false])for(const lang of [small?'pl':'en']){
  const viewport=small?{width:320,height:568}:{width:768,height:390}
  const {output:r,blocks}=await probe(html,async p=>{
   await p.context().setOffline(true)
   return p.evaluate(()=>audit12())
  },{gpu:true,init:lang==='pl'?()=>localStorage.setItem('yatd-lang','pl'):()=>localStorage.setItem('yatd-lang','en'),context:{locale:lang==='pl'?'pl-PL':'en-US',viewport,hasTouch:small,isMobile:small,reducedMotion:'reduce'}})
  assert.equal(r.lang,lang)
  const bad=r.results.filter(v=>v.errors.length)
  console.log(lang,viewport.width,r.results.map(v=>v.name).join(' '),r.results.reduce((n,r)=>n+r.controls,0),JSON.stringify(bad),blocks)
  all.push(...bad)
 }
 assert.equal(all.length,0)
 console.log('PASS Visual14Reports')
})().catch(err=>{console.error(err.stack?.slice(0,700));process.exitCode=1})
