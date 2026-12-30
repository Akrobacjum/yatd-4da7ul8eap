'use strict'
const path=require('node:path')
const {run:probe,once}=require('./harness.cjs')
async function testUI11(){
 const frame=()=>new Promise(r=>requestAnimationFrame(r)),results={};
 const card=document.querySelector('#card');
 const ok=(v,m)=>{if(!v)throw Error(m+' '+card.innerText.slice(0,120))}
 const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()}
 userStarted=true;realNow=4;paused=false;dismiss();setOnb(5);newRun(false);dismiss();
 localStorage.setItem('yatd-noask-ess','1')
 openModal({type:'settings'})
 document.querySelector('#yd-opt-game').click()
 const c=document.querySelector('#yd-remind-essence')
 ok(!c.checked&&c.getBoundingClientRect().width,'option missing');c.click()
 ok(c.checked&&localStorage.getItem('yatd-noask-ess')===null,'restore failed');results.reminders=true
 openModal({type:'families'})
 results.families=card.querySelector('.famrow .fh b')?.textContent
 ok(results.families?.includes(' · 2'),'family count missing')
 run.over=true;userStarted=false;ydLaunched=true;ydNoticeShown=true;ydTourOffered=true;ydMarkTour('done')
 const demo=!!window.YD.demo
 const p=ydReadProfile(demo)
 p.runs=1;p.coins=0;p.claimed=[];ydSaveProfile(p,demo)
 const sample={key:80199,v:1,at:Date.now(),end:'quit',won:false,held:1,total:16,rank:0,sec:45,scared:1,kills:0,waves:[[1,16,0,0,0]],best:[],deck:[],tips:[],miss:[],maps:[]}
 ydHistorySave([sample])
 const hero=Object.keys(HEROES)[0]
 localStorage.setItem(YD_MEMORY_KEY,JSON.stringify({back:{type:hero,nm:'Fon',female:false,lvl:1,times:3,wave:1,at:Date.now(),runKey11:sample.key}}))
 openModal({type:'start'})
 await frame();await frame();
 const nav=[...card.querySelectorAll('.ux39-nav button')].map(b=>[b.innerText,b.clientWidth,b.scrollWidth,b.clientHeight,b.scrollHeight])
 ok(card.querySelectorAll('.office-note11').length===3,'visible label')
 ok(nav.slice(0,3).every(([name])=>name.includes('\n')),'missing caption')
 ok(nav[0][0].includes(L('Do odbioru','Ready to claim')),'claim label')
 ok(nav[1][0].includes(L('Podgląd','Preview')),'shop label')
 results.nav=nav
 ydOffice(card,{room:'memory'})
 await frame()
 const button=card.querySelector('#mem-history-mem_return')
 ok(button,'history missing')
 button.click()
 ok(card.querySelector('.rh-more'),'history closed')
 card.querySelector('#rh-back').click()
 await frame()
 ok(card.querySelector('#mem-history-mem_return'),'return failed')
 results.memory=true
 return results
}
;(async()=>{
let html=require('fs').readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf-8')
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  const yatd = { longDoc:','window.testUI11='+testUI11.toString()+';\n  const yatd = { longDoc:')
for(const [width,height,lang] of [[320,568,'pl'],[1366,768,'en'],[844,390,'pl']]){
 const result=await probe(html,p=>p.evaluate(()=>testUI11()),{context:{deviceScaleFactor:1,viewport:{width,height},isMobile:width<1000,hasTouch:width<1000},init:lang==='en'?()=>localStorage.setItem('yatd-lang','en'):()=>localStorage.setItem('yatd-lang','pl')})
 console.log('PASS',JSON.stringify({width,height,lang,...result}))
}
})().catch(err=>{console.error(err.stack?.slice(0,840));process.exitCode=1})
