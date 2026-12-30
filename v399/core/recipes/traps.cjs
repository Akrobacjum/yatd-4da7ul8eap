// V8 source recipe · sim399/traps.cjs. Compiled with the 398 runtime adapters.
'use strict';
// Approximate tier I prototypes. Proxies supply native placement slots and art.
// They do not execute their stock attacks. The tested type lives in it.sim399.
const proxy={bellows:'arrows',threshold:'creak',leeches:'spikes',hive:'arrows',maw:'spikes',scale:'creak',harpoon:'arrows',press:'spikes',stocks:'spikes',brand:'arrows',wick:'arrows',grate:'spikes',ampoule:'arrows',still:'spikes',knocker:'creak',censer:'spikes',briar:'spikes',sling:'arrows',inkwell:'spikes',chalice:'arrows'};
function factory399(){
 const cd={bellows:7,threshold:6,leeches:7,hive:7,maw:8,scale:5,harpoon:8,press:9,stocks:7,brand:8,wick:6,grate:8,ampoule:7,still:7,knocker:6,censer:7,briar:6,sling:5,inkwell:7,chalice:8};
 const yes=it=>!!it?.sim399&&Object.hasOwn(cd,it.sim399);
 const ready=h=>!!h&&live397(h);
 const aliveIt=it=>!it.disabled&&!(it.jamUntil>fl.time)&&it.muted38!==run.wave;
 const mobArea=(it,r)=>roomTilesNear(it.x,it.y,r,slotRoom(it.type,it.x,it.y));
 const point=(h,it)=>h.tx===it.x&&h.ty===it.y;
 const dist=(h,it)=>Math.hypot(h.tx-it.x,h.ty-it.y);
 const plus=(it,name,n=1)=>it[name]=(it[name]||0)+n;
 function area(it){
  const k=it.sim399;
  if(k==='wick'||k==='still')return mobArea(it,2);
  if(k==='censer')return mobArea(it,99);
  if(it.type!=='arrows')return [[it.x,it.y]];
  const max=(k==='hive'||k==='ampoule')?2:3;
  return areaOfRaw(it).filter(([x,y])=>Math.abs(it.x-x)+Math.abs(it.y-y)<=max)
 }
 function advance(it){
  const t=fl.time;
  if(it.simQ?.length){
   const keep=[];
   for(const z of it.simQ){
    if(t+1e-8<z.time){keep.push(z);continue}
    const before=fl.firing;
    fl.firing=it;
    try{if(z.fn(t))keep.push(z)}finally{fl.firing=before}
   }
   it.simQ=keep
  }
  if(!aliveIt(it))return;
  const k=it.sim399;
  if(k==='still'){
    it.simWet??=new Map();
    it.simVapor=null;
    for(const h of fl.heroes)if(ready(h)){
     const past=it.simWet.get(h);
     if(past>0&&past<=t&&!(h.wetUntil>t)&&dist(h,it)<=2&&h.room===roomOf(it.x,it.y)&&!it.simVapor)it.simVapor=h;
     it.simWet.set(h,h.wetUntil>t?h.wetUntil:0)
    }
  }else if(k==='hive'){
   it.simWait??=new Map();
   const set=areaKeys(area(it));
   for(const h of fl.heroes){
    if(!ready(h)||!set.has(h.ty*WW+h.tx)){it.simWait.delete(h);continue}
    if(!it.simWait.has(h))it.simWait.set(h,t)
   }
  }else if(k==='brand'){
   const r=slotRoom(it.type,it.x,it.y);
   it.simLast??=new Map();it.simIncoming=null;
   for(const h of fl.heroes)if(ready(h)){
    const pos=key(h.tx,h.ty),last=it.simLast.get(h);
    if(last&&pos!==last.pos){
      if(tileAt(h.tx,h.ty)===DOOR&&h.simSeal?.it===it&&h.simSeal.until>=t&&h.simSeal.door===pos&&last.room===r&&h.simSeal.voluntary(h)){
       h.simSeal.pay(h);h.simSeal=null
      }
      if(h.room===r&&last.door&&tileAt(h.tx,h.ty)===FLOOR&&!it.simIncoming)it.simIncoming={h,door:last.pos};
    }
    it.simLast.set(h,{pos,room:h.room,door:tileAt(h.tx,h.ty)===DOOR})
   }
  }else if(it.type==='creak'||k==='maw'||k==='censer'){
   const targets=it.simPrev??new Set(),now=new Set();
   it.simEntrant=null;
   for(const h of fl.heroes)if(ready(h)&&(k==='censer'?h.room===roomOf(it.x,it.y):point(h,it))){
    now.add(h);
    if(!targets.has(h)&&!(h.simPulledAt===t)&&!it.simEntrant)it.simEntrant=h
   }
   it.simPrev=now
  }
 }
 function wanted(it){
  const k=it.sim399;
  if(k==='still')return !!it.simVapor;
  if(k==='brand')return !!it.simIncoming;
  if(it.type==='creak'||k==='maw'||k==='censer')return !!it.simEntrant;
  if(k==='hive')return it.simWait&&[...it.simWait.values()].some(t=>fl.time>=t+1.2-1e-8);
  if(k==='ampoule')return heroesInArea(it).some(h=>!statusOn(h,'wet')&&!(h.simGlass>fl.time));
  if(k==='stocks')return heroesInArea(it).some(h=>h.nx!=null&&!held(h));
  return heroesArea397(it,true)
 }
 function death(m){
  if(m.temp||m.simDeath399===run.wave)return;
  m.simDeath399=run.wave;
  const r=roomOf(m.x,m.y);
  let nearest=null;
  for(const a of fl.items.values())if(yes(a)&&aliveIt(a)){
   if(a.sim399==='censer'&&roomOf(a.x,a.y)===r)a.simLoaded=true;
   if(a.sim399==='threshold'&&!a.simUsed){
    const d=fl.doors.get(key(a.x,a.y));
    if((d?.a===r||d?.b===r)&&(!nearest||Math.hypot(a.x-m.x,a.y-m.y)<Math.hypot(nearest.x-m.x,nearest.y-m.y)))nearest=a
   }
  }
  if(nearest)nearest.simUsed=nearest.simLoaded=true
 }
 function protect(m,n,h){
  if(!h?.simGuards||m.temp||!(n>0))return n;
  for(const a of h.simGuards)if(!a.spent&&a.until>=fl.time&&aliveIt(a.it)&&Math.hypot((m.gx??m.x+.5)-a.it.x-.5,(m.gy??m.y+.5)-a.it.y-.5)<=1.5){
   a.spent=true;plus(a.it,'simBlock',Math.min(n,18));plus(a.it,'simExtra');
   return Math.max(n-18,0)
  }
  return n
 }
 function pull(h,it){
  if(h.simPullLock>fl.time||held(h)||h.sliding||!['walk','follow'].includes(h.state))return false;
  const dx=Math.sign(it.x-h.tx),dy=Math.sign(it.y-h.ty),nx=h.tx+dx,ny=h.ty+dy;
  if(tileAt(nx,ny)!==FLOOR||tileAt(h.tx,h.ty)!==FLOOR||!walkable(nx,ny)||heroBlock(h,nx,ny))return false;
  // Half a square represented on the 397 walk graph, then pathfind back from the target.
  if(h.nx!==null&&h.nx-h.x===dx&&h.ny-h.y===dy&&h.prog<.5)h.prog+=.5;
  else if(h.nx!==null&&h.x-h.nx===dx&&h.y-h.ny===dy&&h.prog>=.5)h.prog-=.5;
  else {h.x=nx;h.y=ny;h.nx=h.tx;h.ny=h.ty;h.prog=.499999;h.path=[];h.needPlan=true;h.passing=null}
  h.tx=h.prog>=.5?h.nx:h.x;h.ty=h.prog>=.5?h.ny:h.y;
  h.simPullLock=fl.time+3;h.simPulledAt=fl.time;return true
 }
 function fire399(it,list,pw,cpow,D,cdBase){
  const k=it.sim399,t=fl.time;
  it.cd=cd[k]*cdBase/ITEMS[it.type].cd;it.anim=.4;plus(it,'simFires');
  const extra=()=>plus(it,'simExtra');
  const later=(sec,fn)=>(it.simQ??=[]).push({time:t+sec,fn});
  function hurt(h,n,dtp='pierce'){
   if(!ready(h))return false;
   it.simMobDtp=dtp;const hp=h.hp;damage(h,n*D*pw,it,cpow);
   if(h.hp<hp){plus(it,'simDamage',hp-Math.max(0,h.hp));plus(it,'simProcs');return true}
   return false
  }
  function scare(h,n){
   if(!ready(h))return false;
   const f=h.fear;addFear(h,n*pw*cpow,it.type,it);
   if(h.fear>f){plus(it,'simFear',h.fear-f);plus(it,'simProcs');return true}
   return false
  }
  list=list.filter(ready).sort((a,b)=>dist(a,it)-dist(b,it)||a.id-b.id);
  const a=it.simEntrant||list[0],last=list.at(-1),onPlate=()=>alive().filter(h=>point(h,it));
  const before=it.simProcs||0;
  let deferred=0;
  switch(k){
   case 'harpoon':if(last){
    later(.35,()=>{if(ready(last)&&heroesInArea(it).includes(last)&&hurt(last,10)&&ready(last)&&pull(last,it))extra()});deferred++;
   } break;
   case 'press':
    later(.8,()=>{for(const h of onPlate().slice(0,2))hurt(h,22,'blunt')});deferred++;break;
   case 'sling':hurt(last,list.length>1?14:8,'blunt');break;
   case 'bellows':if(a){
    const burn=statusOn(a,'burn'),h=list.find(h=>h!==a&&dist(h,it)>dist(a,it)&&(h.tx-it.x)*(a.tx-it.x)+(h.ty-it.y)*(a.ty-it.y)>0);
    hurt(a,8,'blunt');if(burn&&h&&setStatus(h,'burn',2,it.type))extra()
   }break;
   case 'knocker':if(a){
    later(1,()=>{if(ready(a)&&!alive().some(h=>h!==a&&hdist(h,a)<=1.5)&&scare(a,10))extra()});deferred++
   }break;
   case 'leeches':if(a){
    const h=statusOn(a,'wet')&&alive().find(v=>v!==a&&statusOn(v,'wet')&&hdist(v,a)<=1);
    hurt(a,7);setStatus(a,'bleed',2,it.type);if(h&&setStatus(h,'bleed',1,it.type))extra()
   }break;
   case 'briar':if(a){
    const travel=a.simTravel||0;hurt(a,8);
    later(0,now=>{if(!ready(a)||now>t+1.2+1e-8)return false;if((a.simTravel||0)-travel<1)return true;if(hurt(a,7))extra()})
   }break;
   case 'stocks':{
    const h=list.find(v=>v.nx!=null&&!held(v));if(!h)break;
    h.simBrace=Math.max(h.simBrace||0,t+1.4);plus(it,'simProcs');
    later(.5,now=>{if(!ready(h)||now>t+1.4||h.simBrace<now)return false;
     if(h.nx!==null&&(h.fleeing||panicking(h)||fl.time<h.sprintUntil||fl.time<fl.party.rushUntil||fl.time<h.prepRushUntil)){
      h.simBrace=0;if(hurt(h,9,'blunt'))extra();return false
     }return true})
   }break;
   case 'hive':{
    const sting=()=>{const h=heroesInArea(it)[0];if(!h)return false;hurt(h,7);return true};
    if(sting()){let active=true;for(const dt of [.35,.7])later(dt,()=>{if(active){active=sting();if(active)extra()}})}
   }break;
   case 'maw':if(a){
    (a.simGuards??=[]).push({it,until:t+.9,spent:false});
    later(.9,()=>{if(point(a,it))hurt(a,16)});deferred++
   }break;
   case 'threshold':if(a){
    hurt(a,12);if(it.simLoaded){it.simLoaded=false;if(setStatus(a,'infected',1,it.type))extra()}
   }break;
   case 'censer':if(a){scare(a,it.simLoaded?15:8);if(it.simLoaded)extra();it.simLoaded=false}break;
   case 'scale':if(a){const n=Math.min(2,a.simLoot?.size||0);hurt(a,8*(1+n),'blunt');if(n)extra()}break;
   case 'grate':{
    const hit=new Set();later(.6,now=>{if(now>t+2.2)return false;for(const h of onPlate())if(!hit.has(h)&&hit.size<2){hit.add(h);hurt(h,14,'fire')}return hit.size<2});deferred++
   }break;
   case 'wick':for(const h of list){
    const burn=statusOn(h,'burn');hurt(h,7,'fire');
    if(burn&&ready(h)&&!(h.simExt>=t)){h.burnUntil+=1;h.simExt=h.burnUntil;extra()}
   }break;
   case 'ampoule':{
    const h=list.find(v=>!statusOn(v,'wet')&&!(v.simGlass>t));if(!h)break;
    hurt(h,6);h.simGlass=t+2;
    later(2,()=>{if(ready(h)&&!statusOn(h,'wet')&&hurt(h,10))extra()})
   }break;
   case 'still':if(it.simVapor){
    const h=it.simVapor,x=h.tx,y=h.ty;
    later(.4,()=>{for(const q of alive())if(q.tx===x&&q.ty===y)hurt(q,18,'blunt')});deferred++
   }break;
   case 'inkwell':if(a){hurt(a,7);a.simInk={until:t+4,pay:h=>{if(scare(h,10))extra()}}}break;
   case 'brand':if(it.simIncoming){
    const {h,door}=it.simIncoming;
    h.simSeal={it,door,until:t+5,voluntary:v=>v.nx!==null&&!v.sliding&&v.simPulledAt!==fl.time,pay:v=>{hurt(v,12);scare(v,6);extra()}};deferred++
   }break;
   case 'chalice':if(a){scare(a,9);if(a.simStole===a.room){a.simStole=null;hurt(a,12);extra()}}break;
  }
  return deferred+(it.simProcs||0)-before
 }
 function sip(h){if(h.simInk?.until>=fl.time){const c=h.simInk;h.simInk=null;c.pay(h)}}
 return {yes,area,wanted,advance,fire399,protect,death,sip}
}
module.exports=(s,once)=>{
 const patch=(k,w)=>s=once(s,k,w),before=(k,add)=>patch(k,add+k),after=(k,add)=>patch(k,k+add);
 before('  function areaOf(it) {','  const simT399=('+factory399.toString()+')();\n');
 after('  function areaOf(it) {','if(simT399.yes(it))return simT399.area(it);');
 after('      if (it.anim > 0) it.anim = Math.max(0, it.anim - dt);','if(simT399.yes(it))simT399.advance(it);');
 before("    if (it.type === 'gate') return fl.heroes.some(h => live397(h)",'    if(simT399.yes(it))return !!simT399.wanted(it);\n');
 patch("    let hit = 0;\n    switch (it.type) {\n      case 'spikes':","    let hit = 0;\n    if(simT399.yes(it))hit=simT399.fire399(it,list,pw,cpow,D,cdBase);else switch (it.type) {\n      case 'spikes':");
 before('m.hp -= dmg; ydMonsterHit(m, dmg, by);','dmg=simT399.protect(m,dmg,by);if(!(dmg>0))return;');
 before('m.hp = 0; if (m.walking) ydStopGround(m); fl.stats.monstersLost++;','simT399.death(m);');
 patch('const slow = (fl.time < h.slowUntil ? 0.35 : 1)','const slow = (fl.time < h.slowUntil ? 0.35 : fl.time < h.simBrace ? .60 : 1)');
 patch('    h.prog += spd * dt * ydDfPace(h) * ydDhPace(h) * ydNcPace(h);','    const stride399=spd * dt * ydDfPace(h) * ydDhPace(h) * ydNcPace(h);h.simTravel=(h.simTravel||0)+Math.min(stride399,1-h.prog);h.prog+=stride399;');
 before("    h.loot++;\n    quarrelWon(h, k);","    if(kind!=='bait')(h.simLoot??=new Set()).add(it);\n");
 before("h.loot++; scenePulse39.take(o);","(h.simLoot??=new Set()).add(o);");
 before('say(h, pick(SAY.potion), 3);','simT399.sip(h);');
 after("if (pot) { h.inv.splice(h.inv.indexOf(pot), 1); h.hp = Math.min(h.max, h.hp + h.max * potionHeal(pot) * itemPow(h) * taintedSip(h, pot));",'simT399.sip(h);');
 after('fl.stats.potionsGiven++; fl.stats.potions++;','simT399.sip(f);');
 return s
};
module.exports.proxy=proxy;
