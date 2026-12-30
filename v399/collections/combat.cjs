
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');

const {run:probe,once}=require('../checks/harness.cjs');
function test(opts){
  function dismiss(){for(let i=0;i<30&&modalKind;i++) closeModal(); if(modalKind) throw Error('Modal stack '+modalKind)}
  dismiss();realNow=600;speechClock=0;paused=false;userStarted=true;
  const demo=!!window.YD.demo,p=ydReadProfile(demo);
  p.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));p.halls=ydHallPlans.map(h=>h.theme);p.workshop.levels=Object.fromEntries(p.owned.map(id=>[id,3]));ydSaveProfile(p,demo);
  const out=[],go=opts.runs||1;
  for(let trial=0;trial<go;trial++){
    let seed=3657399+trial,ri=0;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(const [family,def] of Object.entries(FAMILIES)){
      if(opts.family&&family!==opts.family)continue;
      try{
        newRun(false,ONB_FULL);dismiss();run.unlocked=new Set(Object.keys(ITEMS));run.wave=opts.wave||6;startBuild(true);dismiss();
        run.tut=-1;run.deck=UPGRADES.filter(u=>u.new399).map(u=>u.id);run.fused=run.deck.filter(id=>!UPG[id].unique);recomputeMods();fl.essence=800;fl.items.clear();run.items.clear();fl.byType={};
        const P=shortestPath(),order=[...new Set(P.map(t=>roomOf(...t)).filter(r=>r>=0))],rooms=order.filter(j=>fl.rooms[j].kind==='room');
        for(const [i,r] of rooms.entries()){fl.rooms[r].rt=i%2?'ash':'vertigo';fl.rooms[r].rk=['court','burrow','vivarium','kiln'][i%4]}
        const placed=[],skipped=[];
        let pos=0,types=def.items.slice().sort((a,b)=>+!!V8_CATALOG[b]-+!!V8_CATALOG[a]);
        for(const t of types){
          const pick=[];
          for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(t,x,y)){
            const a=areaOf({type:t,x,y,lvl:1});const hits=P.reduce((s,[u,v])=>s+Number((u===x&&v===y)||a.some(([X,Y])=>u===X&&v===Y)),0);
            pick.push([x,y,hits]);
          }
          if(!pick.length){skipped.push(t);continue}
          pick.sort((a,b)=>b[2]-a[2]);let [x,y]=pick[0];
          tryPlace(t,x,y);dismiss();
          const item=fl.items.get(key(x,y));
          if(!item||item.type!==t){skipped.push(t);continue}
          if(ACTIVE[t]&&opts.up!==false){upgradeItem(item);upgradeItem(item,opts.branch||'A');}
          placed.push(item);
        }
        fl.essence=30;startWave();dismiss();
        let ticks=0,snapshots=0;
        for(;fl.ending===null&&ticks<60*(opts.seconds||180);ticks++){
          const dt=1/60;realNow+=dt;speechClock+=dt;step(dt);if(modalKind)dismiss();
          if(opts.save&&fl.phase==='raid'&&fl.ending===null&&ticks%17===2&&(snapshots===0||snapshots<6&&[...fl.items.values()].some(t=>t.simQ?.length))){
            const after=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({run,fl}))));
            fl=after.fl;run=after.run;snapshots++;
          }
        }
        if(opts.report){
          const render=(fn,opts={})=>{const c=document.createElement('div');fn(c,opts);if(!c.children.length)throw Error('empty '+fn.name);return c};
          render(renderEsencja);render(renderFamilies);render(renderHungerTip);
          if(fl.heroes[0])render(renderHero,{id:fl.heroes[0].id,entry:fl.heroes[0].entry});
          if(fl.phase==='raid'){finishWave();dismiss()}
          const wave=run.waves.at(-1);
          if(!wave)throw Error('missing wave');
          for(const tab of ['ledger','heroes','items','nums','chronicle']){
            const c=render(renderWave,{type:'wave',details:true,tab});
            if(tab==='ledger'&&!c.querySelector('.wave-event399'))throw Error('missing breakdown')
          }
          render(renderWave,{type:'wave'});
          if(ydNextParty().length)render(renderNews,{type:'news',back:{type:'wave'}});
          if(wave?.raid&&ydRaidMaps([wave]).length){
            for(const view of ['pain','time'])render(renderRaidMap,{waves:[wave],wave:wave.wave,view,back:()=>{},panel39:view==='pain'})
          }
          render(renderEnd,{type:'end'});
        }
        const res=ydCareerCounts();out.push({family,credits:Object.keys(res).filter(k=>k.startsWith('c_o399')).length,progress:Object.keys(fl.journal399?.n||{}),cards:fl.sCards399,snapshots,seconds:Math.round(ticks/60),ending:fl.ending,skipped,events:[...fl.items.values()].filter(it=>it.sim399).map(it=>[it.type,it.simFires||0]),power:fl.stats?.reactions399});
      }catch(e){throw Error(family+' '+e.stack)}
    }
  }
  return out;
}
(async()=>{
  let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'result.html'),'utf8');
  html=once(html,'  const yatd = { longDoc:','window.testCore399='+test.toString()+';\n  const yatd = { longDoc:');
  html=once(html,'  function frame(now) {','  function frame(now) {return;');
  const opts=JSON.parse(process.argv[3]||'{}');
  const p=await probe(html,async p=>await p.evaluate(opts=>testCore399(opts),opts),{init:opts.en?()=>localStorage.setItem('yatd-lang','en'):undefined});
  console.log(JSON.stringify(p.output))
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});




