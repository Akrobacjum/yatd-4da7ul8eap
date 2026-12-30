
'use strict';
// Each row represents one wave on an identical layout and party. Leave the last
// slot empty for the control. Keep the purse fixed after measuring build cost
// so purchasing an expensive rank cannot change the party or end the test.
const fs=require('node:fs'),path=require('node:path');

const {run:probe,once}=require('../checks/harness.cjs');
function marginal(opts){
 const {seed,wave,types,bank=36}=opts;
 const check=(v,m)=>{if(!v)throw Error(m)};
 const close=()=>{for(let i=0;i<30&&modalKind;i++)closeModal();check(!modalKind,'modal')};
 const round=x=>Math.round(x*1000)/1000;
 let rng=seed;
 Math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 Date.now=()=>Date.UTC(2026,11,30,12);cosmeticState39=8188;userStarted=true;
 Object.assign(window.YD,{demo:false,mode:'auto'});
 close();ydProfiles.clear();localStorage.clear();
 const p=ydReadProfile(false);
 p.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));p.workshop.levels=Object.fromEntries(p.owned.map(id=>[id,3]));ydSaveProfile(p,false);
 realNow=600;speechClock=0;paused=false;
 newRun(false,ONB_FULL);close();run.unlocked=new Set(Object.keys(ITEMS));run.wave=wave;startBuild(true);close();
 run.tut=-1;run.ydBenchmark=true;run.deck=[];run.fused=[];run.stash=[];run.freePicks=0;recomputeMods();
 fl.items.clear();run.items.clear();fl.byType={};run.essence=fl.essence=800;clearUndo();
 const P=shortestPath(),order=[...new Set(P.map(t=>roomOf(...t)).filter(r=>r>=0))],rooms=order.filter(j=>fl.rooms[j].kind==='room');
 const room=fl.rooms.find(r=>r.key===run.layout.heartKey).id;
 const segment=P.filter(t=>roomOf(...t)===room);
 const pathSet=new Set(P.map(t=>key(...t)));
 function candidates(type,r){
   const center=P.filter(t=>roomOf(...t)===r),target=center[Math.floor(center.length/2)]||[0,0],list=[],loads=roomLoads();
   for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
     if(!canPlace(type,x,y,loads)||!servedRooms(type,x,y).includes(r))continue;
     const cover=areaOf({type,x,y,lvl:1}).filter(t=>pathSet.has(key(...t))).length;
     const on=pathSet.has(key(x,y)),dist=Math.hypot(x-target[0],y-target[1]);
     list.push({x,y,cover,rank:cover*100+(on?50:0)-dist})
   }
   return list.sort((a,b)=>b.rank-a.rank)
 }
 function buy(t,spot,rank){
   const {x,y}=spot,cost=fl.essence;
   tryPlace(t,x,y);close();
   const it=fl.items.get(key(x,y));check(it?.type===t,t+' not placed');
   const n=rank==='I'?1:rank==='II'?2:3;
   if(n>=2)upgradeItem(it);if(n===3)upgradeItem(it,rank);
   check(it.lvl===n&&(n!==3||it.branch===rank),t+' bad level '+it.lvl+' '+rank);
   return {cost:round(cost-fl.essence),it}
 }
 const core=[];
 for(const [t,r] of [['spikes',rooms[0]],['arrows',rooms[0]],['fire',rooms[1]],['flood',rooms[1]]]){
   if(r==null||r===room)continue;
   const spot=candidates(t,r)[0];if(!spot)continue;
   buy(t,spot,'I');core.push([t,spot.x,spot.y]);
 }
 const save=()=>JSON.stringify(ydPackGraph({run,fl}));
 function load(data){
   rng=seed*3;cosmeticState39=8188;
   const state=ydUnpackGraph(JSON.parse(data));run=state.run;fl=state.fl;recomputeMods();
   realNow=600;speechClock=0;paused=false;clearUndo();close();
 }
 const original=save();
 let party;
 const controls={},rows=[],skips=[];
 function play(){
   rng=seed*7;cosmeticState39=8188;
   run.essence=fl.essence=bank;startWave();close();
   const stamp=JSON.stringify([fl.queue.map(x=>[x.type,x.lvl,x.trait,x.max||x.hp,x.inv?.map(z=>z.type),x.boss||'']),fl.rooms.map(r=>[r.x0,r.y0,r.x1,r.y1]),fl.breach?.x,fl.breach?.y,fl.spawnAt]);
   if(!party)party=stamp;
   check(party===stamp,'party or layout changed');
   let entered=false;
   for(let ticks=0;fl.ending===null&&!ydDefeated()&&ticks<60*(opts.limit||600);ticks++){
     const dt=1/60;realNow+=dt;speechClock+=dt;advance399(dt);
     if(!entered&&fl.heroes.some(h=>h.room===room))entered=true
   }
   const done=fl.ending!==null||ydDefeated(),loss=!!fl.crystalLost;
   if(done)finishWave();
   const starved=!!(fl.hunger?.starved||fl.hunger?.ate||run.starved);
   const res={done,entered,loss,starved,held:done&&!loss&&!starved&&!ydDefeated(),time:round(fl.time),score:round(fl.score),fee:round(fl.stats.heartTook||0),purse:round(fl.essence)};
   close();return res
 }
 const spot=new Map(),choices=new Map(),sets=new Map([['plain',[]]]);
 for(const t of types){
   const list=candidates(t,room);choices.set(t,list);const pos=list[0];if(!pos){skips.push([t,'no legal tile']);continue}
   spot.set(t,pos);sets.get('plain').push(t);
   const k=KIND_INFO[KIND_OF[t]]?.item;
   if(k){if(!sets.has(k))sets.set(k,[]);sets.get(k).push(t)}else skips.push([t,'no chamber']);
 }
 const states=new Map();
 for(const [hall,items] of sets){
   load(original);
   if(hall!=='plain'){
     const marker=toolMarkers(hall).find(m=>m.room===run.layout.heartKey);
     check(applyTool(marker),'chamber '+hall);close()
   }
   if(hall!=='plain')for(const t of items){
     const chosen=choices.get(t).find(({x,y})=>canPlace(t,x,y));
     if(chosen)spot.set(t,chosen);
   }
   states.set(hall,save());
 }
 for(const [hall,items] of sets){
   if(opts.only&&!opts.only[hall])continue;
   load(states.get(hall));
   const roomCost=round(800-fl.essence-core.reduce((a,[t,x,y])=>a+fl.items.get(key(x,y)).spent,0));
   const active=save();
   const baseline=controls[hall]=play();
   console.log('[probe] '+wave+' '+hall+' '+rows.length);
   for(const t of items){
     const {x,y,cover}=spot.get(t);
     for(const level of ['I','II','A','B']){
       if(opts.only&&!opts.only[hall].includes(t+'/'+level))continue;
       load(active);
       if(!canPlace(t,x,y)){skips.push([t,hall,'tile changed']);break}
       const {cost,it}=buy(t,{x,y},level);
       check(cost>0&&it.x===x&&it.y===y,'cost/position '+t);
       const result=play();
       const gross=round(result.score-baseline.score);
       rows.push({wave,seed,t,family:FAMILY_OF[t],hall,roomCost,slot:ITEMS[t].slot,x,y,cover,level,cost,gross,perE:round(gross/cost),net:round(result.purse-baseline.purse-cost),base:baseline.score,...result});
     }
   }
   load(active);const verify=play();check(JSON.stringify(verify)===JSON.stringify(baseline),'control drift '+hall+' '+JSON.stringify([verify,baseline]));
 }
 return {seed,wave,rows,skips,controls,core,party:JSON.parse(party)[0],path:segment}
}
(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'dev.html'),'utf8');
 html=once(html,'  const yatd = { longDoc:','window.marginal399='+marginal.toString()+';\n  const yatd = { longDoc:');
 html=once(html,'  function frame(now) {','  function frame(now) {return;');
 const opts=JSON.parse(process.argv[3]||'{}');
 const dest=process.argv[4]||path.join(__dirname,'marginal.jsonl');
 const trials=opts.trials||[[3,39903],[6,39906],[9,39909]];
 const types=opts.types||["harpoon","press","bellows","wick","grate","salamander","charcoal","ampoule","still","toad","homunculus","knocker","banshee","censer","vulture","threshold","leeches","hive","armadillo","briar","badger","sling","drummer","maw","scale","scribe","inkwell","chalice","stocks","brand","spikes","arrows","fire","flood","portrait","skeleton","web","goblin","siren","cage"];
 const file=fs.openSync(dest,'w');
 try{
   await probe(html,async p=>{
     for(const [wave,seed] of trials){
       const start=Date.now();
       const r=await p.evaluate(o=>marginal399(o),{...opts,wave,seed,types});
       fs.writeSync(file,JSON.stringify(r)+'\n');
       const count=r.rows.length+2*Object.keys(r.controls).length;
       console.log(JSON.stringify({wave,seed,count,seconds:(Date.now()-start)/1000,skips:r.skips,unfinished:r.rows.filter(r=>!r.done).length,entered:r.rows.filter(r=>r.entered).length}));
     }
   });
 }finally{fs.closeSync(file)}
})().catch(err=>{console.error(err.stack?.slice(0,1600));process.exitCode=1});
