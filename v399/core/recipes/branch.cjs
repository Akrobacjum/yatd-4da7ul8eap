// V8 source recipe · b399/units/branch.cjs. Compiled with the 398 runtime adapters.
'use strict';
// Adapters for each lab prototype III B in the 0.39.9 design. Load last.
function unique(input,needle,value){
 const start=input.indexOf(needle);
 if(start<0||input.indexOf(needle,start+1)>=0)throw Error('Oczekiwano jednego wystąpienia '+needle);
 return input.slice(0,start)+value+input.slice(start+needle.length)
}
module.exports=(s,once=unique)=>{
const p=(a,b)=>{s=once(s,a,b)},add=(a,b)=>p(a,a+b),pre=(a,b)=>p(a,b+a);
// Only temporary effects. Keep the paid rank and branch on future waves.
add("fl.phase = 'raid'; fl.time = 0;",`fl.items.forEach(o=>{delete o.bShield399;delete o.iceCD399;delete o.bWick399;delete o.bGrace399;delete o.bCount399});`);
pre('  const simT399=',`  const labB399=o=>o?.labRank===3&&o?.labBranch==='B';
  function bc399(o){o.bCount399=(o.bCount399||0)+1;return true}
  function shield399(owner,target,health,seconds){
   Object.defineProperty(target,'bShield399',{value:{health,until:fl.time+seconds,owner},writable:true,configurable:true});
   bc399(owner);
  }
  function frost399(h){
    for(const o of fl.sMob399?.mobs||[])if(labB399(o)&&o.sim399==='homunculus'&&o.hp>0&&!o.down&&!(o.iceCD399>fl.time)&&roomOf(o.x,o.y)===h.room&&Math.hypot(o.x-h.tx,o.y-h.ty)<=1.5){
      const state=o.sMob399;if(state.ready>fl.time){state.ready=Math.max(fl.time,state.ready-1);o.iceCD399=fl.time+5;bc399(o)}
    }
  }
`);
add('dmg=simT399.protect(m,dmg,by);',`if(m.bShield399?.until>fl.time&&m.bShield399.health>0&&dmg>0){
 const take=Math.min(m.bShield399.health,dmg);m.bShield399.health-=take;dmg-=take;
 m.bShield399.owner.simBlock=(m.bShield399.owner.simBlock||0)+take
}`);
p('h.R.calm * mods.calmK * ydNcCalm(h)','(h.bHush399>fl.time?0:h.bSoft399>fl.time?.5:1) * h.R.calm * mods.calmK * ydNcCalm(h)');
p('const sprint = fl.time < h.sprintUntil ?', 'const sprint = !(h.bHeavy399>fl.time)&&fl.time < h.sprintUntil ?');
p('(panicking(h) ? 1.2 : 1) * (h.fleeing ? 1.15 : 1)','(h.bHeavy399>fl.time?1:((panicking(h) ? 1.2 : 1) * (h.fleeing ? 1.15 : 1)))');
p('((fl.time < P.rushUntil || fl.time < h.prepRushUntil) && !exiting(h) ? 1.25 : 1)','(!(h.bHeavy399>fl.time)&&(fl.time < P.rushUntil || fl.time < h.prepRushUntil) && !exiting(h) ? 1.25 : 1)');
p("simM399.meleeFactor(h) * h.T.dps","(h.bAsh399>fl.time?.85:1)*simM399.meleeFactor(h) * h.T.dps");
p("h.frostUntil = h.rootUntil; reaction(h, 'frost');","h.frostUntil = h.rootUntil;frost399(h); reaction(h, 'frost');");
p("h.frostUntil = h.rootUntil;\n      reaction(h, 'frost');","h.frostUntil = h.rootUntil;frost399(h);\n      reaction(h, 'frost');");
// Monsters. Branch B uses rank II stats except where specified.
add('const [,cd,range,basePower,kind]=cfg[id];','const bb=labB399(m);');
p('if(!receiver.sBeat399||receiver.sBeat399.end<=now)','if(bb)shield399(m,receiver,18,3);else if(!receiver.sBeat399||receiver.sBeat399.end<=now)');
add('paid(m,h,power*(m.simPower??1))',';if(bb){h.bHush399=now+2;bc399(m)}');
p('if(m){m.sMob399.charged=true;m.sMob399.last=h.id;m.simBuffs++',"if(m){if(labB399(m))shield399(m,m,18,4);else{m.sMob399.charged=true;m.sMob399.last=h.id}m.simBuffs++");
p("h.sWeaken399=now+2;h.sBadger399=m;m.simBuffs++;","if(bb)shield399(m,m,15,2);else{h.sWeaken399=now+2;h.sBadger399=m}m.simBuffs++;");
p("const hit=strike(m,h,power*(1+spit)+div+bonus,kind);","const hit=strike(m,h,power*(1+spit)+(bb?0:div)+bonus,kind);");
add('if(div){s.charged=false;m.simProcs++}',"if(div&&bb){paid(m,h,12);bc399(m)}");
p("if(h){m.simFires++;strike(m,h,ii(m)?24:20,'blunt');s.ready=now+cd}","if(h&&!bb){m.simFires++;strike(m,h,ii(m)?24:20,'blunt');s.ready=now+cd}");
pre("if(m.sim399!=='armadillo'||amount<=0)return amount;",`if(amount>0)for(const o of fl.sMob399?.mobs||[]){
 if(o!==m&&live(o)&&labB399(o)&&o.sim399==='armadillo'&&o.sMob399.fold<=fl.time&&mRoom(o)===mRoom(m)&&Math.hypot(o.x-m.x,o.y-m.y)<=1.5){
  o.sMob399.fold=fl.time+7;o.sMob399.roll=fl.time+1.4;bc399(o);hurtMonster(o,amount*.5,shooter);return amount*.5
 }
}
`);
pre("if(id==='toad'&&!oiled&&!wet&&setStatus",`if(id==='toad'&&bb&&wet&&s.doused===h&&can(m,h,1.5)&&setStatus(h,'root',1.25,m)){
 clearStatus(h,'wet');h.frostUntil=h.rootUntil;reaction(h,'frost');s.doused=null;bc399(m)
}
if(id==='toad'&&bb&&!oiled&&!wet)s.doused=h;
if(id==='salamander'&&bb&&oiled){
 const v=fl.heroes.find(v=>v!==h&&can(m,v,range)&&statusOn(v,'oiled'));
 if(v&&strike(m,v,power*.5,kind))bc399(m)
}
`);
add('function sip(h){',`for(const m of fl.sMob399?.scribes||[])if(labB399(m)&&m.hp>0&&!m.down&&roomOf(m.x,m.y)===h.room&&setStatus(h,'marked',3,m)){bc399(m);break}
`);
// Traps.
add("const k=it.sim399,t=fl.time,up=ii(it);","const bb=labB399(it);");
p("hurt(last,up?14:10)","hurt(last,bb?8:up?14:10)");
p("if(h.nx!==null&&h.nx-h.x===dx&&h.ny-h.y===dy&&h.prog<.5)h.prog+=.5;",`if(labB399(it)){h.x=nx;h.y=ny;h.nx=null;h.ny=null;h.prog=0;h.path=[];h.needPlan=true;h.passing=null;bc399(it)}
 else if(h.nx!==null&&h.nx-h.x===dx&&h.ny-h.y===dy&&h.prog<.5)h.prog+=.5;`);
add('const ls=onPlate().slice(0,2);',`if(bb&&ls.length){const v=alive().find(v=>Math.abs(it.x-v.tx)+Math.abs(it.y-v.ty)===1);if(v&&hurt(v,10))bc399(it)}`);
p(":(up?11:8),'blunt');if(trait399)",":(bb&&bc399(it)?18:up?11:8),'blunt');if(trait399)");
add("hurt(a,up?11:8,'blunt');",`if(bb&&burn&&!h&&a.bFire399!==a.burnUntil){a.burnUntil+=1.5;a.bFire399=a.burnUntil;bc399(it)}`);
add("extra();c399.fear(a,'v8_knocker',4)", " ;if(bb){a.bSoft399=fl.time+2;bc399(it)}");
p("const h=statusOn(a,'wet')&&alive().find", "const h=!bb&&statusOn(a,'wet')&&alive().find");
add("setStatus(a,'bleed',up?3:2,it.type);","if(bb&&setStatus(a,'slow',1.5,it.type))bc399(it);");
add("const travel=a.simTravel||0;hurt(a,up?10:8);","if(bb)later(1.2,()=>{if((a.simTravel||0)-travel<1&&scare(a,8))bc399(it)});");
add("h.simBrace=Math.max(h.simBrace||0,t+(up?1.8:1.4));","if(bb)later(1.8,()=>{if(ready(h)&&h.simBrace>=t+1.8){h.bHeavy399=fl.time+2;bc399(it)}});");
pre("let first399=null,count399=0,stung=false;",`if(bb&&list.length>=2){for(const v of list.slice(0,2))if(hurt(v,5))bc399(it)}
`);
pre("a.spent=true;plus(a.it,'simBlock',Math.min(n,ii(a.it)?24:18));",`if(labB399(a.it)){
 const take=Math.min(n,a.remaining??24);a.remaining=(a.remaining??24)-take;
 if(a.again){bc399(a.it);a.spent=true}else{a.again=true;a.spent=!a.remaining}
 plus(a.it,'simBlock',take);plus(a.it,'simExtra');return n-take
}
`);
add("if(setStatus(a,'infected',1,it.type))extra();","if(bb){const v=simNext399(a);if(v&&scare(v,14))bc399(it)}");
p("scare(a,(up?12:8)+(it.simLoaded?7:0))","scare(a,(up?12:8)+(!bb&&it.simLoaded?7:0));if(bb&&it.simLoaded){const v=simNext399(a,1);if(v&&scare(v,10))bc399(it)}");
p("if(k==='brand')return !!it.simIncoming;",`if(k==='brand')return !!it.simIncoming;
  if(k==='scale'&&labB399(it)&&it.simEntrant&&!it.bGrace399&&!it.simEntrant.simLoot?.size){it.bGrace399=true;bc399(it);return false}`);
add("const n=Math.min(2,a.simLoot?.size||0);","if(bb&&n&&scare(a,12))bc399(it);");
add("hit.add(h);hurt(h,(up?18:14)+(hit.size===2?c399.power('v8_grate',4):0),'fire')",";if(bb&&hit.size===1){h.bAsh399=fl.time+2;bc399(it)}");
add("h.burnUntil+=1;h.simExt=h.burnUntil;extra();",`if(bb&&it.bWick399!==t){const v=simNext399(h,1.5,x=>statusOn(x,'burn'));if(v){v.burnUntil+=.5;it.bWick399=t;bc399(it)}}`);
add("hurt(h,6);h.simGlass=t+2;",`if(bb){const v=simNext399(h);if(v&&hurt(v,7))bc399(it)}`);
add("const h=it.simVapor,x=h.tx,y=h.ty;",`if(bb)later(.4,()=>{const v=alive().find(v=>Math.abs(v.tx-x)+Math.abs(v.ty-y)===1);if(v&&hurt(v,10,'blunt'))bc399(it)});`);
add("case 'inkwell':if(a){hurt(a,up?10:7);",`if(bb)later(4,()=>{if(a.simInk?.until===t+4){a.simInk=null;if(hurt(a,6))bc399(it)}});`);
add("const {h,door}=it.simIncoming;",`if(bb)later(4,()=>{if(h.simSeal?.it===it&&h.simSeal.until===t+6){h.simSeal=null;if(hurt(h,9))bc399(it)}});`);
add("hurt(a,(up?16:12)+c399.power('v8_chalice',8));extra()",";if(bb){const v=alive().find(v=>v!==a&&v.room===a.room);if(v&&scare(v,9))bc399(it)}");
return s;
};

