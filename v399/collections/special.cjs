
'use strict';
const fs=require('node:fs'),path=require('node:path');

const {run:probe,once}=require('../checks/harness.cjs');
function special(opts){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const same=(a,b,m)=>check(Number.isFinite(a)&&Math.abs(a-b)<1e-6,m+' ('+a+', expected '+b+')');
 const round=x=>Math.round(x*1e5)/1e5;
 function closeAll(){for(let i=0;i<30&&modalKind;i++)closeModal();check(!modalKind,'modal')};
 const out={language:PL?'pl':'en'},p=ydReadProfile(false);
 p.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));p.halls=ydHallPlans.map(h=>h.theme);p.workshop.levels=Object.fromEntries(p.owned.map(id=>[id,3]));ydSaveProfile(p,false);
 function fresh(){
   let s=717233;
   Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
   closeAll();realNow=600;speechClock=0;paused=false;userStarted=true;
   newRun(false,ONB_FULL);closeAll();run.unlocked=new Set(Object.keys(ITEMS));run.wave=6;startBuild(true);closeAll();
   run.tut=-1;run.deck=[];run.fused=[];run.stash=[];run.freePicks=0;recomputeMods();
   run.essence=fl.essence=5000;fl.items.clear();run.items.clear();fl.byType={};
   run.famLv={};clearUndo();
 }
 function reload(){
   const graph=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({run,fl}))));
   run=graph.run;fl=graph.fl;recomputeMods();
 }
 const item=t=>[...fl.items.values()].find(m=>m.type===t);
 function place(t,lv=1){
   for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(t,x,y)){
     tryPlace(t,x,y);closeAll();
     const m=fl.items.get(key(x,y));if(m?.type!==t)continue;
     if(lv>=2)upgradeItem(m);if(lv===3)upgradeItem(m,'A');
     if(lv>1)check(m.lvl===lv,t+' level '+m.lvl);
     return m
   }
   throw Error('cannot place '+t)
 }
 function buy(card){run.shop.ids=[card];const result=shopBuy(0);check(['ok','fused'].includes(result),'buy '+card+' '+result)}
 function rune(f){
   run.shop.rune=f;
   const before=fl.essence,lv=run.famLv[f]||0,cost=runePrice(lv);
   check(runeBuy()==='ok'&&run.famLv[f]===lv+1&&runeBuy()==='no','repeat rune '+f);
   same(before-fl.essence,cost,'rune charged once');
 }
 function raid(n=1){
   startWave();closeAll();fl.gateOpen=true;fl.time=10;
   const names=new Set();
   for(let i=0;i<n;i++){
     spawnHero(makeHero('mage',2,run.wave,names));
     const h=fl.heroes.at(-1);h.inv=[];h.hp=h.max=1e5;h.courage=1e5;h.fear=0;
   }
   check(fl.heroes.length===n,'heroes');
   for(const it of fl.items.values())it.cd=0;
 }
 function fireAt(it,i=0){
   const h=fl.heroes[i],pt=areaOf(it)[0];
   check(pt,'no coverage '+it.type);
   [h.tx,h.ty]=[h.x,h.y]=pt;h.room=roomOf(...pt);
   const count=run.fires;
   fire(it,1,{lock:[h]});check(run.fires>count,'did not fire '+it.type+' '+it.cd)
 }
 function exchange(){
   fresh();
   const rooms=[run.layout.heartKey,[...run.layout.cells.keys()].find(r=>r!==run.layout.heartKey)];
   const result=[];
   for(const [group,a,b] of [['rk','k_forge','k_court'],['rt','r_fog','r_ash']])for(const room of rooms){
     const cell=()=>run.layout.cells.get(room);
     const tool=t=>toolMarkers(t).find(m=>m.room===room);
     const kind=t=>(group==='rk'?KINDS:ROOMTYPES)[t];
     const old=cell()[group];
     if(old){const t=(group==='rk'?KIND_INFO:RT_INFO)[old]?.item;check(applyTool(tool(t)),'clear '+old)}
     const setup=tool(a),next=tool(b),price=ITEMS[a].cost,target=ITEMS[b].cost-Math.floor(price/2);
     check(setup&&next,'marker '+room+' '+a+' '+b);
     run.essence=fl.essence=price;
     check(applyTool(setup)&&cell()[group]===kind(a),'buy '+a);same(fl.essence,0,'full');
     same(toolCost(b,next),target,'stale quote');same(trayCost399(b),target,'affordability');
     run.essence=fl.essence=target-1;
     check(!applyTool(next)&&cell()[group]===kind(a),'overdraw');
     run.essence=fl.essence=target;
     check(applyTool(next)&&cell()[group]===kind(b),'swap '+b);same(fl.essence,0,'extra refund');
     undo();same(fl.essence,target,'undo price');check(cell()[group]===kind(a),'undo cell');
     check(applyTool(tool(b)),'redo');same(fl.essence,0,'redo price');reload();
     check(cell()[group]===kind(b),'reloaded '+b);
     check(applyTool(tool(b))&&!cell()[group],'detach');same(fl.essence,Math.floor(ITEMS[b].cost/2),'detach refund');
     result.push([group,room===rooms[0]?'heart':'room',price,target,fl.essence]);
   }
   return result
 }
 function runes(){
   fresh();
   const old=Object.fromEntries(Object.keys(ITEMS).filter(t=>ACTIVE[t]&&ITEMS[t].cd>0).map(t=>[t,cdOf(t)]));
   const families=Object.keys(FAMILIES);
   let count=0;
   for(const f of families){
     for(let level=1;level<=5;level++){
       rune(f);
       for(const t of FAMILIES[f].items){
         same(ydRunePower(t),level,t+' rune');same(famK(t)/ydOfficePower(t),1+.08*level,t+' power');
         if(old[t]){same(cdOf(t)/old[t],1-.04*level,t+' cooldown');count++}
       }
     }
     run.shop.rune=f;check(runeBuy()==='no','level cap '+f);
   }
   reload();
   check(families.every(f=>run.famLv[f]===5),'rune save');
   check(fl.stats.runes===50,'purchases '+fl.stats.runes);
   return {families:families.length,tiers:fl.stats.runes,cooldowns:count}
 }
 function kiss(){
   fresh();place('siren',3);place('siren',3);raid();
   const sirens=()=>[...fl.items.values()].filter(o=>o.type==='siren');
   const start=fl.heroes[0].courage;
   fireAt(sirens()[0]);same(fl.heroes[0].courage,.8*start,'first kiss');
   reload();fl.time+=7;fireAt(sirens()[1]);same(fl.heroes[0].courage,.8*start,'second kiss');
   check(statusOn(fl.heroes[0],'seduced'),'second attempt');
   return [1,.8,fl.heroes[0].courage/start]
 }
 function web(copy){
   fresh();place('web');
   if(copy)buy('copyist');buy('web');buy('web');
   check(run.fused.includes('web'),'web fusion');raid();
   fireAt(item('web'));
   const dur=fl.heroes[0].webUntil-fl.time;
   check(dur>0&&Number.isFinite(dur),'missing web');
   reload();same(fl.heroes[0].webUntil-fl.time,dur,'web reload');
   return {factor:round(mods.webDur),duration:round(dur)}
 }
 function arrows(copy){
   fresh();place('arrows');if(copy)buy('copyist');
   for(const t of ['overload','overload','cooldown','cooldown','walls','walls'])buy(t);
   for(let n=0;n<5;n++)rune('mech');
   raid();let shots=0,hits=0,cd=0;
   // First force a run without breakage to measure the maximum firing rate, then trigger Overload once.
   Math.random=()=>.97;
   for(let i=0;i<180;i++){
     if(i===90)reload();
     const it=item('arrows'),h=fl.heroes[0];
     if(it.cd<=0){
       const hp=h.hp;fireAt(it);shots++;if(h.hp<hp)hits++;
       cd=it.cd;check(Number.isFinite(cd)&&cd>0,'nonpositive cooldown');
       const fired=run.fires;fire(it,1,{lock:[h]});same(run.fires,fired,'same-tick extra shot');
     }
     fl.time+=1/60;tickActive398(1/60)
   }
   check(shots>1&&hits>0,'no chain '+shots+' / '+hits+' cd '+cd);
   const trap=item('arrows');fl.time+=1;tickActive398(1);Math.random=()=>.001;fireAt(trap);check(trap.worn&&trap.disabled,'overload ignored');return {cd:round(cd),shots,hits,broken:trap.worn}
 }
 function family(){
   fresh();place('spikes');place('arrows');raid(2);
   const pair=i=>{for(const t of ['spikes','arrows'])markFamily399(fl.heroes[i],t);applyFamily399()};
   const stats=()=>fl.stats.reactions399?.mech;
   pair(0);pair(0);same(stats()?.awards,1,'once');
   paused=true;document.querySelector('#drawer').classList.remove('closed');
   check(raidWorkshop(),'raid controls');
   const it=item('spikes');let moved=false;
   const room=fl.rooms.find(r=>r.kind==='room'&&r.id!==roomOf(it.x,it.y));
   for(const h of fl.heroes){h.x=h.tx=Math.floor((room.x0+room.x1)*.5);h.y=h.ty=Math.floor((room.y0+room.y1)*.5);h.room=room.id}
   for(let y=0;y<WH&&!moved;y++)for(let x=0;x<WW&&!moved;x++)if(canMoveTo(it,x,y)&&(x!==it.x||y!==it.y))moved=moveItem(it,x,y);
   check(moved,'move '+raidMoveBlock(it));
   upgradeItem(it);check(it.lvl===2,'upgrade');
   const foreign=place('web');pair(0);same(stats().awards,1,'no early reset');
   fl.time+=5;pair(0);same(stats().awards,2,'mixed family preserved');
   removeItem(foreign);undo();check(item('web'),'undo sale');reload();
   same(stats().awards,2,'undo reset');
   fl.time+=5;pair(0);same(stats().awards,3,'award 3');
   fl.time+=5;pair(0);same(stats().hits,3,'individual cap');
   pair(1);same(stats().hits,4,'another hero');same(stats().awards,3,'shared payout cap');same(stats().total,7.5,'award value');
   return stats()
 }
 for(const [name,fn] of Object.entries({exchange,runes,kiss,web:()=>[web(false),web(true)],arrows:()=>[arrows(false),arrows(true)],family})){
   if(opts.only&&!opts.only.includes(name))continue;
   try{out[name]=fn()}catch(e){(out.errors??={})[name]=String(e.stack).slice(0,320)}
 }
 return out
}
(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'dev.html'),'utf8');
 html=once(html,'  const yatd = { longDoc:','window.special399='+special.toString()+';\n  const yatd = { longDoc:');
 html=once(html,'  function frame(now) {','  function frame(now) {return;');
 const opts=JSON.parse(process.argv[3]||'{}');
 const p=await probe(html,async p=>await p.evaluate(o=>special399(o),opts),{init:opts.en?()=>localStorage.setItem('yatd-lang','en'):undefined});
 console.log(JSON.stringify(p.output));if(p.output.errors)process.exitCode=1
})().catch(err=>{console.error(err.stack?.slice(0,1600));process.exitCode=1});
