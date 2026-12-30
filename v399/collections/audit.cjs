
'use strict';
const fs=require('fs'),path=require('path');

const {run:probe,once}=require('../checks/harness.cjs');
async function collect(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const demo=!!window.YD.demo,key=ydOfficeKey(demo),profile=ydReadProfile(demo),before=Date.now;
 const dismiss=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()};
 const out={language:PL?'pl':'en'};
 const card=document.querySelector('#card');
 const sunday=Date.UTC(2031,3,6,23,59,59);
 Date.now=()=>sunday;
 profile.bestWave=0;
 ydRotateBoards(profile);profile.weekly.round=2;
 for(const board of ['daily','weekly'])for(const q of profile[board].slots)q.progress=ydSlotGoal(q,board);
 ydSaveProfile(profile,demo);
 const weekly=ydBoard(profile,'weekly'),daily=ydBoard(profile,'daily'),initial=profile.coins;
 check(ydWeekReady(profile),'week');
 const day=ydDayKey(),empty={done:0,streak:0,best:0,last:''};
 const active={book:{...empty,days:{[day]:{id:'one',end:''}}},save:{run:{id:'one',daily:{day,scored:true}}}};
 const complete={book:{...empty,days:{[day]:{id:'two',end:'win'}}}};
 check(!ydDailyJoin(active,complete).save&&!ydDailyJoin(complete,active).save,'cloud restored an ended challenge');
 check(ydDailyJoin(active,null).save?.run.id==='one','lost valid challenge');
 const practice=structuredClone(active);practice.save.run.daily.scored=false;
 check(ydDailyJoin(practice,complete).save?.run.id==='one','lost training');
 ydContracts(card,'weekly');check(card.querySelector('#of-refresh')?.disabled,'weekly refresh should be disabled');
 card.querySelector('#of-refresh').click();
 check(!card.querySelector('#of-accept-refresh'),'disabled refresh opened a notice');
 Date.now=()=>sunday+3000;
 check(!ydDailyJoin(active,null).save,'old day not expired');
 const paid=ydClaimQuest(weekly.period,'ruby');
 check(paid.ok&&paid.rubies===1,'bonus lost '+JSON.stringify(paid));
 const paidSlot=ydClaimQuest(daily.period,daily.quests[0].id);
 check(paidSlot.ok,'expired daily lost');
 ydProfiles.delete(key);
 check(!ydClaimQuest(weekly.period,'ruby').ok&&!ydClaimQuest(daily.period,daily.quests[0].id).ok,'dup claim');
 check(!ydFreeRefresh(weekly.period).ok,'stale refresh');
 const rest=ydClaimAll(); const all=[...daily.quests,...weekly.quests].reduce((s,q)=>s+q.reward,0);
 check(ydReadProfile(demo).coins===initial+all,'pay mismatch '+JSON.stringify({rest,all,balance:ydReadProfile(demo).coins,initial}));
 ydProfiles.delete(key);
 check(!ydClaimAll().ok,'duplicate rewards');
 const review=ydReviewExchange(1);
 check(review&&await ydCommitExchange(review)==='ok','exchange failed');
 check(await ydCommitExchange(review)!=='ok'&&ydReadProfile(demo).coins===initial+all+10,'mint duplicated');
 out.utc={all,bonus:paid.rubies,retained:ydReadProfile(demo).coins};
 for(const tab of ['daily','weekly','quests'])ydContracts(card,tab);
 for(const id of ['exchange','store','pass'])ydVault(card,id);
 ydBook(card);
 for(let i=0;i<6;i++)card.querySelector('#section-'+i).click();
 Date.now=before;
 dismiss();realNow=600;speechClock=0;paused=false;userStarted=true;
 let seed=381729;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 Math.random=rng;
 for (const full of [false,true]){
   const p=ydReadProfile(demo);
   if(full){p.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));p.halls=ydHallPlans.map(h=>h.theme);ydSaveProfile(p,demo)}
   newRun(false,ONB_FULL);dismiss();run.wave=6;startBuild(true);dismiss();run.tut=-1;fl.essence=800;
   const picks=full?['press','banshee','badger','salamander','stocks','bellows','hive','web','sling','wick','fire','charcoal']:[];
   for(const t of ['archer','creak','goblin','loot',...picks])outer:for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(t,x,y)){tryPlace(t,x,y);dismiss();break outer}
   run.deck=['pawnshop','panic','heavy'];run.stash=[];run.fused=[];run.freePicks=0;recomputeMods();
   let all=0,dead=0,usefulFusions=0,shown=0,offers=0;
   for(let i=0;i<100;i++){
     fl.essence=(i%2?(run.oneHeart?hungerReserve(run.wave):0):0)+i%30;
     const budget=fl.essence-(run.oneHeart?hungerReserve(run.wave):0);
     const ids=shopRoll(i);run.shop={ids,wave:run.wave,paid38:{},rerolls:0};
     const v=ydFitView(),best=ydBestOffer(v);
     if(best){shown++;check(priceOf(UPG[best])<=budget&&reqOk(UPG[best])&&cardFit(UPG[best],v).state==='ok','bad pick '+best)}
     for(const id of ids){
       const u=UPG[id],fit=cardFit(u,v);all++;
       if(fit?.state==='no'||fit?.state==='part'&&!fit.ok)dead++;
       if(fuses(u)&&fit?.ok!==false)usefulFusions++;
       if(u.new399)offers++;
     }
   }
   check(shown>0,'never suggests affordable offers');
   out[full?'full':'starter']={all,dead,usefulFusions,shown,offers};
 }
 const u=UPGRADES.find(u=>u.kind==='card'&&u.rar==='l'&&u.group!=='heart'&&!u.unique&&reqOk(u)&&!isGift(u.id));
 let trades=[];
 for(const dest of ['d','s'])for(const free of [false,true])for(const copies of [1,2]){
   run.wave=5;run.freePicks=free?1:0;run.deck=['pawnshop'];run.fused=['pawnshop'];run.stash=[];recomputeMods();fl.essence=100;
   run.shop={ids:[u.id,u.id],wave:5,paid38:{},rerolls:0};
   for(let i=0;i<copies;i++){const res=shopBuy(i,i?'d':dest);check(['ok','stash','fused'].includes(res),'failed buy '+res)}
   const paid=100-fl.essence,now=sellFor(u.id);
   check(now<=paid+.01,'same wave profit');
   const save=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({run,fl}))));
   run=save.run;fl=save.fl;recomputeMods();
   check(now===sellFor(u.id),'lost receipt');
   run.wave++;shopRefresh(true);
   const next=dest==='s'?sellStash(0):sellCard(run.deck.indexOf(u.id));
   trades.push({dest,free,copies,paid,now,next});
   check(!ownsCard(u.id),'sale failed');
 }
 out.trades=trades;out.price=priceOf(UPG.pawnshop);
 return out
}
(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'result.html'),'utf8');
 html=once(html,'  const yatd = { longDoc:','window.testAudit399='+collect.toString()+';\n  const yatd = { longDoc:');
 html=once(html,'  function frame(now) {','  function frame(now) {return;');
 for (const lang of ['pl','en']){
  const p=await probe(html,async p=>await p.evaluate(()=>testAudit399()),{init:lang==='en'?()=>localStorage.setItem('yatd-lang','en'):undefined,context:{reducedMotion:'reduce',isMobile:lang==='pl',viewport:lang==='pl'?{width:800,height:450}:{width:1280,height:720}}});
  console.log(JSON.stringify(p.output))
 }
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});
