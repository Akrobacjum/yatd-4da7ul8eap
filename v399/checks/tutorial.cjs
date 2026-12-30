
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
 startWave();dismiss();paused=false
 for(let i=0;i<60*90&&fl.ending==null;i++){
   speechClock+=1/60;realNow+=1/60;advance399(1/60);if(modalKind)dismiss()
   if(fl.check&&!fl.check.result){fl.check=null;tutFlags.resolved=true}
   if(run.lesson399)break
 }
 const info={tile,own:run.lesson399,method:typeof ydBuyRoom}
 run.over=true;userStarted=false
 const p=ydReadProfile(demo)
 p.runs=1;p.coins=0;p.claimed=[];ydSaveProfile(p,demo)
 const flag=ydTourKey+'-pay399';localStorage.setItem(flag,'pending');ydMarkTour('done')
 const card=document.querySelector('#card'),overlay=document.querySelector('#overlay')
 overlay.classList.add('home');overlay.hidden=false
 const office=async()=>{
   ydOffice(card)
   await frame();await frame()
   const b=card.querySelector('#lesson399'),txt=b?.closest('dialog')?.textContent
   if(!b)throw Error('guide missing '+card.innerText.slice(0,148))
   info.headings??=[];info.headings.push(txt.slice(0,100))
   return b
 }
 const claim=await office()
 ok(ydReadProfile(demo).coins===0,'no auto grant')
 claim.click();await frame()
 ok(card.querySelector('.of-contracts'),'career')
 ydClaimQuest('quests','first')
 ok(ydReadProfile(demo).coins===3,'claim')
 ydClaimQuest('quests','first')
 ok(ydReadProfile(demo).coins===3,'no double claim')
 const missing=await office()
 ok(missing.closest('dialog').textContent.includes('1'),'cost gap')
 missing.click()
 const r=ydReadProfile(demo);r.coins=4;ydSaveProfile(r,demo)
 const row=await office()
 row.click();await frame()
 ok(card.querySelector('[data-node="snare"]'),'snare')
 ok(ydReadProfile(demo).coins===4,'manual purchase')
 ok(ydBuyRoom('steel',0).ok,'first upgrade')
 ok(!ydBuyRoom('steel',0).ok,'no repeat')
 ok(ydReadProfile(demo).coins===0,'paid 4')
 const end=await office();end.click();await frame()
 ok(!ydReadProfile(demo).owned.includes('snare'),'optional research')
 ok(localStorage.getItem(flag)==='done','done')
 return info
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'  const yatd = { longDoc:','window.study399='+test399.toString()+';\n  const yatd = { longDoc:')
 const result=await probe(html,p=>p.evaluate(()=>study399()),{gpu:true,context:{deviceScaleFactor:1,viewport:{width:411,height:692}}})
 console.log('PASS',result.output)
})().catch(err=>{console.error(err.stack?.slice(0,720));process.exitCode=1})
