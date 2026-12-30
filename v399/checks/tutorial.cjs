
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once}=require('./harness.cjs')
async function test399(){
 const demo=!!window.YD.demo
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 const ok=(v,m)=>{if(!v)throw Error(m)}
 const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()}
 userStarted=true;realNow=4;paused=false;dismiss();setOnb(1);newRun(true,1);dismiss()
 run.guided=true;run.tutorial=true;tutStart()
 const choose=guideStep('place');run.tut=choose;tutShow()
 const tile=tutTarget()
 ok(tile&&canPlace('spikes',...tile),'legal spikes')
 tryPlace('spikes',...tile);tutTick()
 ok(countType('spikes')>=1,'placed')
 ok(TUT[run.tut]?.id==='go','go')
 const formula=document.querySelector('#coach .equation399')
 ok(formula?.textContent===(PL?'Groza × Chciwość × Combo = Esencja':'Dread × Greed × Combo = Essence'),'formula')
 ok(!formula.closest('details').open&&formula.getBoundingClientRect().height>0,'visible before expansion')
 if(window.shot399){
   await entry39.load();await GHField39.prepare();resize();updateHud();draw()
   await new Promise(resolve=>setTimeout(resolve,240))
   await window.shot399('formula')
   formula.click();await frame();await window.shot399('expanded');formula.click()
 }
 startWave();dismiss();paused=false
 for(let i=0;i<60*90&&fl.ending==null;i++){
   speechClock+=1/60;realNow+=1/60;advance399(1/60);if(modalKind)dismiss()
   if(fl.check&&!fl.check.result){fl.check=null;tutFlags.resolved=true}
   if(run.lesson399)break
 }
 const info={tile,own:run.lesson399,method:typeof ydBuyRoom}
 const flag=ydTourKey+'-pay399'
 ydMarkTour('pending')
 ydRecordWave()
 ok(localStorage.getItem(flag)==='pending','first tutorial wave triggers office')
 const credited=ydReadProfile(demo)
 ydRecordWave()
 ok(credited.runs===1&&ydReadProfile(demo).runs===1,'one run credited')
 run.over=true;userStarted=false
 const p=ydReadProfile(demo)
 p.runs=1;p.coins=0;p.claimed=[];ydSaveProfile(p,demo)
 ydMet=true
 const card=document.querySelector('#card'),overlay=document.querySelector('#overlay')
 overlay.classList.add('home');overlay.hidden=false
 const office=async(first=false)=>{
   if(first)ydArriveOffice(card);else ydOffice(card)
   await frame();await frame()
   const b=card.querySelector('#lesson399'),txt=b?.closest('dialog')?.textContent
   if(!b)throw Error('guide missing '+card.innerText.slice(0,148))
   ok(card.querySelectorAll('dialog[open]').length===1&&!card.querySelector('#ux39-next'),'only one guide')
   info.headings??=[];info.headings.push(txt.slice(0,100))
   return b
 }
 const claim=await office(true)
 if(window.shot399)await window.shot399('claim')
 ok(ydTourStage()==='done','slide coach retired')
 await frame();ok(card.querySelectorAll('dialog[open]').length===1,'no duplicate')
 ok(ydReadProfile(demo).coins===0,'no auto grant')
 claim.click();await frame()
 ok(card.querySelector('.of-contracts'),'career')
 ydOffice(card);await frame();await frame();ok(!card.querySelector('.tour39'),'no repeated step on back')
 ydClaimQuest('quests','first')
 ok(ydReadProfile(demo).coins===3,'claim')
 ydClaimQuest('quests','first')
 ok(ydReadProfile(demo).coins===3,'no double claim')
 const missing=await office()
 ok(missing.closest('dialog').textContent.includes('1'),'cost gap')
 missing.click()
 const r=ydReadProfile(demo);r.coins=4;ydSaveProfile(r,demo)
 const row=await office()
 row.click();await frame();await frame();await frame()
 ok(card.querySelector('[data-node="snare"]'),'snare')
 ok(ydReadProfile(demo).coins===4,'manual purchase')
 const hold=card.querySelector('#ux39-buy')
 ok(!hold.disabled,'real upgrade enabled')
 hold.focus({preventScroll:true})
 hold.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
 const until=performance.now()+3600
 while(hold.isConnected&&performance.now()<until)await frame()
 window.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter',bubbles:true,cancelable:true}))
 ok(ydReadProfile(demo).workshop.rooms.steel===1,'first upgrade '+hold.dataset.hold39+' focus '+document.activeElement?.id+' '+hold.innerText+' '+ydReadProfile(demo).coins)
 ok(!card.querySelector('[data-node="snare"]').hasAttribute('data-required399'),'unlocked immediately')
 ok(!ydBuyRoom('steel',0).ok,'no repeat')
 ok(ydReadProfile(demo).coins===0,'paid 4')
 const end=await office();end.click();await frame()
 ok(!ydReadProfile(demo).owned.includes('snare'),'optional research')
 ok(localStorage.getItem(flag)==='done','done')
 ydOffice(card);ydGuideOffice(card);await frame();await frame()
 ok(!card.querySelector('.tour39'),'no repeated lesson')
 ydGuideOffice(card,true);await frame()
 ok(card.querySelectorAll('.tour39[open]').length===1,'one replay')
 ok(card.querySelector('#yd-guide-dungeon'),'replay dungeon')
 card.querySelector('#later399').click()
 ydGuideOffice(card);await frame();ok(!card.querySelector('.tour39'),'skipped')
 const empty=ydReadProfile(demo);empty.runs=0;ydSaveProfile(empty,demo)
 ydGuideOffice(card,true);await frame()
 ok(card.querySelector('#yd-begin')&&!card.querySelector('.tour39'),'no blank career on fresh tutorial')
 return info
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'  const yatd = { longDoc:','window.study399='+test399.toString()+';\n  const yatd = { longDoc:')
 const en=process.argv.includes('--en'),out=process.env.UI_SHOTS
 const width=+process.env.UI_WIDTH||411,height=+process.env.UI_HEIGHT||692
 const result=await probe(html,async p=>{
   if(out){
     fs.mkdirSync(out,{recursive:true})
     await p.exposeFunction('shot399',async id=>{await p.screenshot({path:path.join(out,'tutorial-'+(en?'en-':'')+width+'-'+id+'.png')})})
   }
   return p.evaluate(()=>study399())
 },{gpu:true,context:{deviceScaleFactor:1,viewport:{width,height}},init:en?()=>localStorage.setItem('yatd-lang','en'):undefined})
 console.log('PASS',result.output)
})().catch(err=>{console.error(err.stack?.slice(0,720));process.exitCode=1})
