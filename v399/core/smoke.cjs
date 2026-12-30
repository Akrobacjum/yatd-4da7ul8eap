
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');

const {run:probe,once}=require('../checks/harness.cjs');
function test(){
  function dismiss(){for(let i=0;i<30&&modalKind;i++) closeModal(); if(modalKind) throw Error('Modal stack '+modalKind)}
  dismiss();realNow=600;speechClock=0;paused=false;
  const demo=!!window.YD.demo,p=ydReadProfile(demo);
  const check=(v,m)=>{if(!v)throw Error(m)};
  check(ydRankOf(p,'archer')===1&&ydRankOf(p,'creak')===1,'starter rank');
  check(ydRankOf(p,'spikes')===3,'starter rank III');
  p.coins=6979;ydSaveProfile(p,demo);
  const ledger=[YD_STOCK.length,ydResearch.size,ydHallPlans.length,Object.keys(TRAPS).length,Object.keys(MONSTERS).length,Object.keys(FAMILIES).length,Object.keys(KIND_INFO).length,Object.keys(RT_INFO).length,Object.keys(V8_CATALOG).length];
  for(const g of YD_RESEARCH){
    if(!p.halls.includes(g.theme)){const r=ydBuyHall(g.theme);check(r.ok,g.theme+' '+r.reason)}
    for(let depth=0;depth<4;depth++){
      if(depth>0){const r=ydBuyRoom(g.theme,depth-1);check(r.ok,g.theme+' '+depth+' '+r.reason)}
      for(const id of g.diagram[depth]){
        if(!p.owned.includes(id)){const r=ydBuy(id);check(r.ok,id+' '+r.reason)}
        if(ACTIVE[id]){
          for(let n=ydRankOf(p,id);n<3;n++){const r=ydBuyRank(id,n);check(r.ok,id+' '+n+' '+r.reason)}
        }
        check(ITEMS[id]&&ydAccess399(p,id)&&ydProjectHall(id).theme===g.theme,'access '+id);
      }
    }
  }
  check(p.coins===0,'left '+p.coins);check(ydStore().projects.length===166,'count');
  const current=JSON.stringify(p);ydProfiles.clear();const afterProfile=ydReadProfile(demo);
  check(ydRankOf(afterProfile,'archer')===3&&ydRankOf(afterProfile,'creak')===3,'persist');
  return {ledger,started:p.owned.length,rooms:ydPowerRooms399(p),wallet:p.coins};
}
(async()=>{
  let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'core.html'),'utf8');
  html=once(html,'  const yatd = { longDoc:','window.testCore399='+test.toString()+';\n  const yatd = { longDoc:');
  const p=await probe(html,async p=>await p.evaluate(()=>testCore399()));
  console.log(p.output)
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});

