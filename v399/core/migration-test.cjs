
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');

const {run:probe,once}=require('../checks/harness.cjs');

function oldProfile(){
  for(let i=0;i<30&&modalKind;i++) closeModal();
  const demo=!!window.YD.demo,p=ydReadProfile(demo);
  p.coins=12000;ydSaveProfile(p,demo);
  let cost=0,all=[];
  const need=r=>{if(!r.ok)throw Error('398 permit '+r.reason)};
  for(const id of ['archer','creak']){
    const t=p.coins;need(ydBuy(id));cost+=t-p.coins;
    need(ydBuyRank(id,1)); if(id==='archer')need(ydBuyRank(id,2));
  }
  for(const id of ['alchemy','chronicle','watch','relics'])need(ydBuyHall(id));
  for(const [id,n] of Object.entries({steel:2,iron:1,alchemy:2,watch:3,relics:2,armory:1}))for(let i=0;i<n;i++)need(ydBuyRoom(id,i));
  const canonical=JSON.parse(localStorage.getItem(ydOfficeKey(demo)));
  const bonus=['gallery','den','vault','archive'].map(w=>ydRoomBonus(p.workshop.rooms,w));
  return {canonical,cost,bonus};
}
function test(old){
  const demo=!!window.YD.demo,key=ydOfficeKey(demo);
  const check=(v,m)=>{if(!v)throw Error(m)};
  const read=(raw=null)=>{
    ydProfiles.clear();
    if(raw)localStorage.setItem(key,JSON.stringify(raw));
    else if(raw===null)localStorage.removeItem(key);
    return ydReadProfile(demo);
  };
  check(old.cost===27,'old cost='+old.cost);
  const {canonical:o}=old;
  const verify=p=>{
    check(o.owned.every(id=>p.owned.includes(id)),'lost projects');
    check(o.halls.every(id=>p.halls.includes(id)),'lost halls');
    check(p.workshop.rooms.chronicle===3,'chronicle');
    check(p.workshop.rooms.cells===2&&p.workshop.rooms.armory===2,'split rows');
    check(ydRankOf(p,'archer')===3&&ydRankOf(p,'creak')===2,'ranks');
    check(p.coins===o.coins+27&&p.workshop.credit399===27,'ledger '+p.coins+' vs '+o.coins);
    const bonus=['gallery','den','vault','archive'].map(w=>ydRoomBonus(ydPowerRooms399(p),w));
    check(bonus.every((v,i)=>v===old.bonus[i]),'legacy bonus duplicated '+bonus+' vs '+old.bonus);
  };
  for(let i=0;i<2;i++){
    const p=read(o);verify(p);ydSaveProfile(p,demo);
    verify(read(false));verify(read(false));
  }
  for(const left of ['archer','creak','none']){
    const p=read({...o,owned:o.owned.filter(id=>!['archer','creak'].includes(id)||id===left)});
    check(p.coins===o.coins+(left==='archer'?15:left==='creak'?12:0),'individual refund '+left)
  }
  for(const missing of ['halls','coins','workshop','progressVersion']){
    const r={...o};delete r[missing];check(read(r).workshop.credit399===0,'incomplete '+missing)
  }
  for(let i=0;i<100;i++){
    const p=read();
    check(p.coins===0&&p.owned.length===13&&p.workshop.credit399===0,'initial profile '+i);
    check(p.halls.length===9,'fresh halls '+p.halls.length);
    check(YD_STOCK.filter(it=>ydAccess399(p,it.id)&&!p.owned.includes(it.id)).length===7,'initial offers');
    p.coins=6979;
    // Rotate room order for each profile. Use the same access check as purchases.
    for(let n=0;n<20;n++){
      const g=YD_RESEARCH[(n+i)%20];
      if(!p.halls.includes(g.theme)){p.coins-=g.price;p.halls.push(g.theme)}
      for(let depth=0;depth<4;depth++){
        if(depth){p.coins-=4*depth;p.workshop.rooms[g.theme]=depth}
        for(const id of g.diagram[depth]){
          if(!p.owned.includes(id)){check(ydAccess399(p,id),'locked '+id);p.owned.push(id)}
          p.coins-=YD_COSTS399[id].reduce((s,c)=>s+c,0);
          if(ACTIVE[id])p.workshop.levels[id]=3;
        }
      }
    }
    check(p.owned.length===172&&p.coins===0,'full ledger '+i);
    ydSaveProfile(p,demo);
    const end=read(false);check(end.owned.length===172&&end.coins===0,'restore ledger '+i);
  }
  useLegacyFamilies399(true);
  check(FAMILY_OF.eyes==='haunt'&&FAMILY_OF.jailer==='mech'&&FAMILIES.cells.items.length===0,'398 affiliation');
  useLegacyFamilies399(false);
  check(FAMILY_OF.eyes==='demons'&&FAMILY_OF.jailer==='cells'&&FAMILIES.cells.items.length===10,'399 affiliation');
  return {restored:true,fresh:100,oldCosts:old.cost,bonus:old.bonus};
}
async function inspect(file,fn,payload){
  let html=fs.readFileSync(file,'utf8');
  html=once(html,'  const yatd = { longDoc:','window.testCore399='+fn.toString()+';\n  const yatd = { longDoc:');
  const p=await probe(html,async p=>await p.evaluate(data=>testCore399(data),payload));
  return p.output;
}
(async()=>{
  const old=await inspect(path.join(__dirname,'../../ios/play.html'),oldProfile);
  console.log(await inspect(process.argv[2]||path.join(__dirname,'core.html'),test,old));
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});

