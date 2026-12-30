
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');

const {run:probe,once}=require('../checks/harness.cjs');

function test(stage){
  function dismiss(){for(let i=0;i<30&&modalKind;i++) closeModal(); if(modalKind) throw Error('Modal stack '+modalKind)}
  const check=(v,m)=>{if(!v)throw Error(m)};
  const select=t=>{selected=t;updateAction();return document.querySelector('#btn-action small')?.textContent};
  if(stage){
    resize();setTrayOpen(true,true);
    const rows={};
    for(const t of ['spikes','goblin','loot','crate','dig','tunnel','move','upgrade',null]){
      const label=select(t),b=document.querySelector('#btn-action'),sm=b.querySelector('small');
      if(!sm||!sm.clientWidth||sm.scrollWidth>sm.clientWidth+1||b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)rows[t]=[label,sm?.scrollWidth,sm?.clientWidth,b.scrollWidth,b.clientWidth,b.scrollHeight,b.clientHeight];
    }
    return {size:[innerWidth,innerHeight],cuts:rows}
  }
  dismiss();realNow=600;speechClock=0;paused=false;userStarted=true;
  const demo=!!window.YD.demo,p=ydReadProfile(demo);
  p.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));p.halls=ydHallPlans.map(h=>h.theme);p.workshop.levels=Object.fromEntries(p.owned.map(id=>[id,3]));ydSaveProfile(p,demo);
  newRun(false,ONB_FULL);dismiss();run.unlocked=new Set(Object.keys(ITEMS));run.wave=2;startBuild(true);dismiss();
  run.tut=-1;fl.essence=20;
  const hints=Object.fromEntries(['spikes','goblin','loot','crate','dig','tunnel','move','upgrade','press','purse','forgery','k_court','r_ash',null].map(t=>[t,select(t)]));
  for (const [t,f] of [['spikes',/Jedno pole|One tile/],['goblin',/Patrol/],['loot',/pokoju|this room/],['crate',/Blokuje|Blocks/],['dig',/→/]]){
    check(f.test(hints[t])&&hints[t].startsWith(costOf(t)+' E'),t+' hints '+JSON.stringify(hints));
  }
  for(const t of Object.keys(ITEMS))check(!/undefined|null|NaN/.test(buildChoice399(t)),t+' label');
  check(earn399(run.wave,5)===hungerNeed(run.wave)-15,'earn '+earn399(run.wave,5));
  check(!suggestBuys(9999).length,'exceeds reserve');
  fl.essence=hungerReserve(run.wave)+6;
  check(suggestBuys(9999).reduce((n,x)=>n+x.c,0)<=6,'joint budget');
  fl.essence=95;
  const sg=suggestBuys(9999);
  check(sg.length&&sg.every(q=>costOf(q.t)<=fl.essence-hungerReserve(run.wave)),'choices '+JSON.stringify(sg));
  const card=el('div'),action=(fn,args)=>{card.replaceChildren();fn(card,args);return card.textContent};
  run.layout.breach={fresh:true};fl.breach={x:fl.ent.x,y:fl.ent.y};run.wave=BREACH_FIRST_WAVE+3;fl.essence=58;
  const breach=action(renderBreach,{});
  check(/95 E · brak 37 E|95 E · short 37 E/.test(breach)&&card.querySelector('#sheet-patch').disabled,'breach '+breach);
  fl.essence=95;check(/Po naprawie|After repairs/.test(action(renderBreach,{})),'breach payable');
  run.layout.breach=null;fl.breach=null;run.wave=2;
  const edge=run.layout.edges.keys().next().value;run.layout.edges.get(edge).secret=true;
  const passage=action(renderPassage,{edge});check(/Gildia widzi|guild sees/.test(passage),'passage '+passage);
  run.layout.edges.get(edge).secret=false;
  run.finds38={'a':{kind:0}};const site=action(ydRenderSite38,{k:'a'});check(/intruzów|intruders/.test(site),'site '+site);
  const law=ydLawRow(ydLawOffer(15)[0]);check(/Zysk|Gain/.test(law.textContent)&&/Koszt|Cost/.test(law.textContent),'law '+law.textContent);
  let k,it;
  for(let y=0;y<WH&&!it;y++)for(let x=0;x<WW&&!it;x++)if(canPlace('spikes',x,y)){
    tryPlace('spikes',x,y);dismiss();k=key(x,y);it=fl.items.get(k);
  }
  check(it&&it.type==='spikes','placement');
  action(renderItem,{k});check(/Gotowa|Ready/.test(card.querySelector('.trap-status399')?.textContent),'status '+card.textContent);
  upgradeItem(it);dismiss();
  const branch=action(renderBranch,{k});check(/Krwawienie|Bleeding/.test(branch)&&/Blokada|Root/.test(branch),'branch '+branch);
  check(/Zablokowana|Jammed/.test(trapStatus399({jamUntil:fl.time+1.25})),'jammed');
  check(/Wyciszona|Silenced/.test(trapStatus399({muted38:run.wave})),'silenced');
  for(const t of ['press','toad']){
    let hit=false;
    for(let y=0;y<WH&&!hit;y++)for(let x=0;x<WW&&!hit;x++)if(canPlace(t,x,y)){
      tryPlace(t,x,y);dismiss();
      const kk=key(x,y),obj=fl.items.get(kk);
      if(obj?.type!==t)continue;
      hit=true;const details=action(renderItem,{k:kk});
      check(!/Moc teraz|Power now|power ×|moc ×/i.test(details),'false multiplier '+details);
      check(card.querySelector('.rank-preview399')?.textContent.includes(V8_CATALOG[t].ii),t+' missing preview '+details);
      upgradeItem(obj);dismiss();action(renderBranch,{k:kk});
      check(/poziomu II|level II/.test(card.textContent),'branch preservation '+card.textContent)
    }
    check(hit,'no '+t+' placement');
  }
  const day=ydDayKey(),plan=JSON.stringify(ydDailyPlan(day)),saved=localStorage.getItem(ydSaveKey(false));
  localStorage.setItem(YD_DAILY_KEY,JSON.stringify({days:{[day]:{id:'399',held:4,total:56,end:'quit',at:Date.now()}}}));
  const daily=ydDailyLabel();check(/Trening|Practice/.test(daily)&&daily.includes('4/10'),'training '+daily);
  const pane=el('div');ydDailyPane(pane);
  check(/Trenuj|Practise/.test(pane.querySelector('#dy-go')?.textContent),'training go '+pane.textContent.slice(-130));
  check(plan===JSON.stringify(ydDailyPlan(day))&&saved===localStorage.getItem(ydSaveKey(false)),'day changed');
  fl.essence=20;dismiss();setTrayOpen(true,true);updateTray();
  return {LANG,hints,sg:sg.map(c=>c.t),names:[TRAITS.scribe[0],TRAITS_B.toad[0],TRAITS.hive[0]]};
}
(async()=>{
  let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'core.html'),'utf8');
  html=once(html,'  const yatd = { longDoc:','window.testCore399='+test.toString()+';\n  const yatd = { longDoc:');
  html=once(html,'  function frame(now) {','  function frame(now) {return;');
  for(const en of [false,true]){
    const p=await probe(html,async p=>{
      const o=await p.evaluate(()=>testCore399());
      o.sizes=[];
      for(const [width,height] of [[320,568],[411,692],[844,390],[1440,900]]){
        await p.setViewportSize({width,height});await p.waitForTimeout(100);
        o.sizes.push(await p.evaluate(()=>testCore399(1)));
      }return o
    },en?{init:()=>{localStorage.setItem('yatd-lang','en')}}:{});
    console.log(JSON.stringify(p.output))
  }
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});
