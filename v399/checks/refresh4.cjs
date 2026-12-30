'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {run:probe,once}=require('./harness.cjs');

async function contractsTest399(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const before=Date.now,sunday=Date.UTC(2031,3,6,23,59,59);
 const card=document.querySelector('#card'),get=s=>card.querySelector(s);
 const later=PL?'dostępna później':'available later';
 const demo=!!window.YD.demo,p=ydReadProfile(demo);
 const snapshot=()=>JSON.stringify([p.daily,p.weekly,p.pending,p.coins,p.earnedRubies]);
 let hostCalls=0;
 const provider=ydCreateServices({platform:'android',refreshPrice:2,
   verifiedAccount:async()=>({rubies:20,noAds:false}),adConsent:()=>true,
   readyRewarded:()=>{hostCalls++;return true},exchangeQuest:async a=>{hostCalls++;return {...a,granted:true}}});
 check(await provider.sync(),'mock provider');
 const count={};
 try{
   Date.now=()=>sunday;
   ydRotateBoards(p);
   for(const kind of ['daily','weekly']){
     const q=p[kind].slots[0];q.progress=ydSlotGoal(q,kind);
   }
   ydSaveProfile(p,demo);
   const boards=ydStore(),initial=snapshot();
   const locked=(kind,n)=>{
     const controls=[...card.querySelectorAll('#of-refresh,.of-swap')];
     check(controls.length===n+1&&get('#of-refresh'),kind+' controls '+controls.length);
     for(const b of controls){
       check(b.matches('button:disabled')&&b.getAttribute('aria-disabled')==='true','native disabled');
       check(b.title.includes(later)&&b.getAttribute('aria-label')===b.title,'translated reason');
       const css=getComputedStyle(b);
       check(b.offsetWidth>0&&css.filter.includes('grayscale(1)')&&css.cursor==='not-allowed','visible grey control '+css.filter);
       b.click();
       b.dispatchEvent(new MouseEvent('click',{bubbles:true}));
       check(!get('.of-refresh-note,#of-accept-refresh'),'opened exchange');
     }
     return controls.length;
   };
   ydContracts(card,'daily');
   for(const kind of ['daily','weekly']){
     get('#of-'+kind).click();
     const board=boards[kind],q=board.quests.find(q=>!q.done&&!q.ready);
     count[kind]=locked(kind,2);
     check(!ydFreeRefresh(board.period).ok&&!ydFreeRefresh(board.period,q.id).ok,'prototype swap');
     for(const method of ['ad','rubies']){
       check(!(await ydReroll(method,board.period,q.id,ydSwapFor(board.period))).ok,'paid swap');
       check(!await provider.refreshQuest(method,board.period,q.id),'native swap');
     }
     check(snapshot()===initial&&provider.wallet().rubies===20&&!hostCalls,'debit, ad or mutation');
     get('#of-page-help').click();
     check(get('.of-refresh-note').textContent.includes(later),'help');
     get('#of-cancel-refresh').click();
   }
   get('#of-quests').click();check(!get('#of-refresh,.of-swap'),'career');
   get('#of-daily').click();
   const start=p.coins,paid=boards.daily.quests[0].reward;
   get('.of-claim:enabled').click();
   check(p.coins===start+paid,'claim before expiry');
   Date.now=()=>sunday+3000;
   // The open board should roll over on its own one-second timer.
   for(let i=0;i<30&&p.daily.day===Math.floor(sunday/YD_DAY);i++)await new Promise(r=>setTimeout(r,100));
   check(p.daily.day===Math.floor((sunday+3000)/YD_DAY)&&p.weekly.day===p.daily.day,'UTC Monday rotation');
   for(const kind of ['daily','weekly']){
     check(!p[kind].draws&&!p[kind].round,'manual redraw');
     get('#of-'+kind).click();locked(kind,3);
   }
   get('.of-previous .of-claim:enabled').click();
   check(p.coins===start+paid+boards.weekly.quests[0].reward,'pending claim');
   check(!ydClaimQuest(boards.weekly.period,boards.weekly.quests[0].id).ok,'duplicate');
   return {lang:PL?'pl':'en',count,hostCalls,rotated:true};
 } finally {Date.now=before}
}
(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8');
 html=once(html,'  const yatd = { longDoc:','window.contractsTest399='+contractsTest399.toString()+';\n  const yatd = { longDoc:');
 html=once(html,'  function frame(now) {','  function frame(now) {return;');
 for(const mobile of [true,false])for(const lang of ['pl','en']){
   const {output}=await probe(html,p=>p.evaluate(()=>window.contractsTest399()),{
     init:lang==='en'?()=>localStorage.setItem('yatd-lang','en'):undefined,
     context:{isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',viewport:mobile?{width:800,height:450}:{width:1440,height:900}}});
   assert.equal(output.lang,lang);
   console.log('PASS',mobile?'mobile':'desktop',JSON.stringify(output));
 }
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});
