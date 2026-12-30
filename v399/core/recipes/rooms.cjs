// V8 source recipe · run399/rooms.cjs. Compiled with the 398 runtime adapters.
'use strict';
// Research only. Load after sim399/mobs.cjs and sim399/traps.cjs.
// Use the original build costs and toolMarkers -> applyTool path.
// Geometry and graphical representation of extensions use the default room shell.
const sites399={
 burrow:['Matecznik','armadillo badger hive briar'],kiln:['Sala organowa','bellows knocker drummer banshee'],
 vivarium:['Wiwarium','toad homunculus ampoule still'],court:['Sąd dłużników','brand scale scribe inkwell chalice'],
 spider:[null,'leeches'],guard:[null,'sling'],armory:[null,'harpoon press'],forge:[null,'salamander charcoal wick grate'],
 prison:[null,'stocks'],ossuary:[null,'censer vulture'],graveyard:[null,'threshold'],abyssgate:[null,'maw']
};
const families399={
 mech:'harpoon press stocks brand',fire:'bellows salamander charcoal wick grate',alch:'toad homunculus ampoule still',
 haunt:'knocker banshee',undead:'threshold censer vulture',beast:'leeches hive armadillo briar badger',green:'sling drummer',
 demons:'maw scale scribe inkwell chalice'
};
function installRegions399(sites,fit){
 for(const [rk,[title,names]] of Object.entries(sites)){
  const id='k_'+rk,members=names.split(' ');
  for(const a of members)KIND_OF[a]=rk;
  if(!title)continue;
  KINDS[id]=rk;
  KIND_INFO[rk]={name:title,item:id,items:members,tag:title,glyph:'*',color:'#ca937a',en:{name:title,tag:title}};
  ITEMS[id]={name:title,cost:KIND_COST,slot:'roomkind',tag:title,tool:true,rk,desc:title,more:title};
  TOOLS[id]=1;
 }
 for(const [rt,title] of [['ash','Pył kostny'],['vertigo','Osaczenie']]){
  const id='r_'+rt;
  ROOMTYPES[id]=rt;RT_INFO[rt]={name:title,item:id,glyph:'*',color:'#d99caa',en:{name:title}};
  ITEMS[id]={name:title,cost:ITEMS.r_fog.cost,slot:'roomtype',tag:title,tool:true,rt,desc:title,more:title};
  TOOLS[id]=1;
 }
 for(const [id,names] of Object.entries(fit))for(const t of names.split(' '))FAMILY_OF[t]=id;
}
function simRoomActive399(h,key) {}
function simRoomProc399(it){
 if(!it?.sim399||!fl.sRooms399)return;
 const rec=fl.sRooms399;
 rec.traits++;
 rec.by[it.sim399]=(rec.by[it.sim399]||0)+1;
}
function simNext399(h,r=1.5,ok=()=>true){
 if(!h)return null;
 return fl.heroes.find(o=>o!==h&&live397(o)&&o.hp>0&&hdist(o,h)<=r&&ok(o));
}
function simRange399(h,r){
 return h.ashTime399>fl.time&&h.ashKey399===h.room?Math.max(1,r-1):r;
}
function simClimate399(dt){
 const g=fl.sRooms399;
 if(!g||!g.has)return;
 for(const h of fl.heroes){
  if(!live397(h)||!(h.hp>0))continue;
  const r=h.room,rt=rtOf(r);
  if(h.rClimate399!==r){
   h.rClimate399=r;h.sSolo399=0;h.ashTime399=-1;h.ashStep399=h.simTravel||0;
  }
  if(h.completed399?.has(r))continue;
  if(rt==='ash'&&['ranger','mage','alchemist'].includes(h.type)){
   if((h.simTravel||0)-h.ashStep399<2-1e-8)continue;
   (h.completed399??=new Set()).add(r);h.ashTime399=fl.time+3;h.ashKey399=r;
   g.ash++;simRoomActive399(h,'ash');
  }else if(rt==='vertigo'){
   let companion=false,seen=false;
   for(const o of fl.heroes)if(o!==h&&live397(o)&&o.hp>0){companion=true;if(canSee(h,o)){seen=true;break}}
   if(!companion||seen){h.sSolo399=0;continue}
   h.sSolo399=(h.sSolo399||0)+dt;
   if(h.sSolo399<1.5-1e-8)continue;
   (h.completed399??=new Set()).add(r);g.vertigo++;
   addFear(h,8,'r_vertigo');simRoomActive399(h,'vertigo');
  }
 }
}
module.exports=(s,once)=>{
 const fix=(a,b)=>{s=once(s,a,b)},after=(a,b)=>fix(a,a+b),before=(a,b)=>fix(a,b+a);
 before("  const yatd = { longDoc:",[installRegions399,simRoomActive399,simRoomProc399,simNext399,simRange399,simClimate399].join('\n')+'\ninstallRegions399('+JSON.stringify(sites399)+','+JSON.stringify(families399)+');\n');
 fix('const k = it && KIND_OF[it.type]; return !!k','const k = it && KIND_OF[it.sim399||it.type]; return !!k');
 fix("mods.skullwall && KIND_OF[it.type] === 'ossuary'","mods.skullwall && KIND_OF[it.sim399||it.type] === 'ossuary'");
 fix("const greenNear = m => KIND_OF[m.type]","const greenNear = m => m.sim399 ? FAMILY_OF[m.sim399]==='green' : KIND_OF[m.type]");
 fix('if (FAMILY_OF[it.type]) fams.add(FAMILY_OF[it.type]);','if (FAMILY_OF[it.sim399||it.type]) fams.add(FAMILY_OF[it.sim399||it.type]);');
 fix("mods.abyssPact && FAMILY_OF[m.type] === 'demons'","mods.abyssPact && FAMILY_OF[m.sim399||m.type] === 'demons'");
 fix("const holy = h.type === 'paladin' && (FAMILY_OF[m.type] === 'undead' || FAMILY_OF[m.type] === 'demons');","const holy = h.type === 'paladin' && ['undead','demons'].includes(FAMILY_OF[m.sim399||m.type]);");
 fix("if (FAMILY_OF[m.type] !== 'beast' && m.type !== 'hound') return 1;","if (FAMILY_OF[m.sim399||m.type] !== 'beast' && m.type !== 'hound') return 1;");
 for(const t of ['it','m'])fix('skullK('+t+') * famK('+t+'.type) * omenPow','skullK('+t+') * ( '+t+'.sim399 ? (1+.08*ydRunePower('+t+'.sim399))*ydOfficePower('+t+'.type) : famK('+t+'.type)) * omenPow');
 after("fl.phase = 'raid'; fl.time = 0;","fl.sRooms399={ash:0,vertigo:0,traits:0,by:{},has:fl.rooms.some(r=>r.rt==='ash'||r.rt==='vertigo')};");
 fix("pick(SAY[RT_SAY[rt]])","pick(SAY[RT_SAY[rt]]||(rt==='ash'?['Pył. Osłońcie oczy!']:['Trzymajmy się razem!']))");
 before('    monstersTick(dt);','    simClimate399(dt);\n');
 fix('!ydLocal38(m,h,4.5,false)','!ydLocal38(m,h,simRange399(h,4.5),false)');
 fix("if (d >= 4.01) continue;","if (d >= simRange399(h,4.01)) continue;");
 fix("if (!ydAim382(o,h) || !ydLocal38(o,h,4,false)) return; const d =","if (!ydAim382(o,h) || !ydLocal38(o,h,simRange399(h,4),false)) return; const d =");
 // Each new project gets its A trait only in its assigned lair. No extra rank-I stat multiplier.
 if(s.includes('function simMobHooks399()')){
  fix('function heal(h,amount){','function heal(h,amount,from){');
  after('paid(m,h,charge);',"if(from&&from!==h&&live397(from)&&inKind(m)){paid(m,from,charge*.5);simRoomProc399(m)}");
  fix('simM399.heal(o,a);','simM399.heal(o,a,h);');
  fix('simM399.heal(o,o.hp-before);','simM399.heal(o,o.hp-before,h);');
  fix('simM399.heal(f,f.hp-before);','simM399.heal(f,f.hp-before,g);');
  after('if(s.roll>fl.time){m.simProcs++;','s.stopped399=true;');
  after('strike(m,h,20,\'blunt\');s.ready=now+cd}',"if(h&&s.stopped399&&inKind(m)){setStatus(h,'bleed',2,m);simRoomProc399(m)}s.stopped399=false;");
  after('if(o)o.simProcs++;',"if(o&&inKind(o)&&live(o)){strike(o,h,6,'pierce');simRoomProc399(o)}");
  before("if(!can(m,h,range)||(id==='banshee'&&!alone(h)))","if(id==='banshee'&&can(m,h,range)&&!alone(h)&&inKind(m)){const v=simNext399(h);if(v){paid(m,h,6);paid(m,v,6);simRoomProc399(m);m.simHits++;return}}");
  fix("if(strike(m,h,power,kind)&&ready&&h.shatteredUntil>now)m.simProcs++","if(strike(m,h,power,kind)&&ready&&h.shatteredUntil>now){m.simProcs++;if(inKind(m)){const v=simNext399(h);if(v){strike(m,v,10,'blunt');simRoomProc399(m)}}}");
  after('else m.simWhiff++;',String.raw`if(inKind(m)){
          const alt=[...fl.items.values()].filter(o=>o!==receiver&&o!==m&&live(o)&&!o.sim399&&greens.has(o.type)&&mRoom(o)===mRoom(m)&&Math.hypot(o.x-m.x,o.y-m.y)<=2&&!(o.sBeat399?.end>now));
          if(alt.length){alt.sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0].sBeat399={owner:m,end:now+3};m.simBuffs++;simRoomProc399(m)}
         }`);
  after("if(id==='toad'&&!oiled&&!wet&&setStatus(h,'wet',2,m))m.simProcs++;",String.raw`
    if(id==='toad'&&!oiled&&!wet&&inKind(m)){
      s.splash399=(s.splash399||0)+1;
      if(s.splash399%2===0){const v=simNext399(h,1.5,o=>!statusOn(o,'oiled'));if(v&&setStatus(v,'wet',1.5,m))simRoomProc399(m)}
    }
    if(id==='salamander'&&!oiled&&m.simHits%3===0&&inKind(m)&&setStatus(h,'burn',2,m))simRoomProc399(m);`);
  after("s.charged=false;m.simProcs++;strike(m,h,16,'fire')",";if(inKind(m)){const v=simNext399(h);if(v){strike(m,v,8,'fire');simRoomProc399(m)}}");
  after("if(div){s.charged=false;m.simProcs++}","if(div&&inKind(m)&&setStatus(h,'bleed',2,m))simRoomProc399(m);");
 }
 if(s.includes('function factory399()')){
  after("const k=it.sim399,t=fl.time;","const trait399=inKind(it);");
  fix("&&ready(last)&&pull(last,it))extra()","&&ready(last)){if(pull(last,it))extra();else if(trait399&&setStatus(last,'bleed',2,it.type))simRoomProc399(it)}");
  fix("for(const h of onPlate().slice(0,2))hurt(h,22,'blunt')","const ls=onPlate().slice(0,2);for(const h of ls){const lone=trait399&&ls.length===1;if(lone)simRoomProc399(it);hurt(h,lone?34:22,'blunt')}");
  after("case 'sling':hurt(last,list.length>1?14:8,'blunt');","if(trait399){const v=simNext399(last);if(v&&hurt(v,6,'blunt'))simRoomProc399(it)}");
  fix("if(burn&&h&&setStatus(h,'burn',2,it.type))extra()","if(burn&&trait399){for(const v of alive().filter(v=>v!==a&&hdist(v,a)<=1.5).slice(0,2)){if(setStatus(v,'burn',1,it.type)){simRoomProc399(it);extra()}}}else if(burn&&h&&setStatus(h,'burn',2,it.type))extra()");
  after("if(ready(a)&&!alive().some(h=>h!==a&&hdist(h,a)<=1.5)&&scare(a,10))extra()",";else if(trait399&&ready(a)){const v=simNext399(a);if(v){scare(a,4);scare(v,4);simRoomProc399(it)}}");
  fix("hdist(v,a)<=1);","hdist(v,a)<=(trait399?2:1));");
  fix("if(h&&setStatus(h,'bleed',1,it.type))extra()","if(h&&setStatus(h,'bleed',trait399?2:1,it.type)){extra();if(trait399)simRoomProc399(it)}");
  fix("if(hurt(a,7))extra()","if(hurt(a,7)){extra();if(trait399&&setStatus(a,'bleed',1.5,it.type))simRoomProc399(it)}");
  after("h.simBrace=0;if(hurt(h,9,'blunt'))extra();","if(trait399&&scare(h,7))simRoomProc399(it);");
  fix("const sting=()=>{const h=heroesInArea(it)[0];if(!h)return false;hurt(h,7);return true};","let first399=null,count399=0;const sting=()=>{const h=heroesInArea(it)[0];if(!h)return false;if(!first399)first399=h;const ok=hurt(h,7);if(ok&&h===first399&&++count399===3&&trait399&&setStatus(h,'poison',1,it.type))simRoomProc399(it);return true};");
  fix("if(point(a,it))hurt(a,16)","if(point(a,it)&&hurt(a,16)&&trait399&&setStatus(a,'bleed',2,it.type))simRoomProc399(it)");
  after("if(setStatus(a,'infected',1,it.type))extra()",";if(trait399&&setStatus(a,'slow',2,it.type))simRoomProc399(it)");
  after("scare(a,it.simLoaded?15:8);","if(trait399&&it.simLoaded&&hurt(a,8,'fire'))simRoomProc399(it);");
  after("hurt(a,8*(1+n),'blunt');","if(trait399&&n>=2){const v=simNext399(a);if(v&&hurt(v,12,'blunt'))simRoomProc399(it)}");
  after("return hit.size<2});deferred++",";if(trait399)later(2.2,()=>{const v=[...hit].at(-1);if(v&&hurt(v,8,'fire'))simRoomProc399(it)})");
  after('h.burnUntil+=1;h.simExt=h.burnUntil;extra()',';if(trait399&&hurt(h,8,\'fire\'))simRoomProc399(it)');
  after("!statusOn(h,'wet')&&hurt(h,10))extra()",";else if(trait399&&statusOn(h,'wet')&&scare(h,8))simRoomProc399(it)");
  after("for(const q of alive())if(q.tx===x&&q.ty===y)hurt(q,18,'blunt')",";if(trait399&&ready(h)&&(h.tx!==x||h.ty!==y)){it.cd=Math.max(0,it.cd-2);simRoomProc399(it)}");
  after("pay:h=>{if(scare(h,10))extra()",";if(trait399){const v=simNext399(h,2);if(v&&scare(v,6))simRoomProc399(it)}");
  after("pay:v=>{hurt(v,12);scare(v,6);extra()",";if(trait399){const q=simNext399(v,2);if(q&&scare(q,8))simRoomProc399(it)}");
  after("if(a.simStole===a.room){a.simStole=null;hurt(a,12);extra()}","else if(trait399&&a.trait==='greedy'&&scare(a,5))simRoomProc399(it)");
 }
 return s
};

