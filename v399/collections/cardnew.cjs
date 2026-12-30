'use strict';
// Register story cards in the native draw, deck and fusion paths.
function support399(specs){
 const id=it=>it?.sim399||it?.type, f=it=>FAMILY_OF[id(it)],room=it=>it?.x!=null?slotRoom(it.type,it.x,it.y):-1,
   permanent=()=>[...fl.items.values()].filter(o=>!o.temp&&!o.dropped);
 function available(c,owns){
   const any=ids=>ids.split(' ').some(owns);
   if(c.id==='v8Bolt')return any('gate cage knobless returngate')&&owns('archer');
   if(c.id==='v8Parole')return owns('cage')&&FAMILIES.cells.items.some(t=>t!=='cage'&&owns(t));
   if(c.id==='v8Mercy')return FAMILIES.cells.items.some(t=>TRAPS[t]&&owns(t));
   if(c.id==='v8Watch')return FAMILIES.cells.items.some(owns)&&FAMILIES.mech.items.some(owns);
   if(c.id==='v8Concord')return Object.values(FAMILIES).filter(f=>f.items.some(owns)).length>=3;
   return owns(c.targets[0])
 }
 function canOffer(c){
   if(!run?.unlocked||!available(c,t=>run.unlocked.has(t)))return false;
   if(!fl?.items)return !!run.daily;
   const it=permanent(), mobs=it.filter(o=>MONSTERS[o.type]);
   const has=t=>it.some(o=>id(o)===t),any=ids=>ids.split(' ').some(has);
   const target=c.targets[0];
   if(c.id.startsWith('v8_k_')){if(c.id==='v8_k_vivarium'&&!any('flood toad'))return false;
     return fl.rooms.some((r,i)=>r.rk===target.slice(2)&&new Set(it.filter(x=>KIND_OF[id(x)]===r.rk&&servedRooms(x.type,x.x,x.y).includes(i)).map(id)).size>=(['k_kiln','k_court'].includes(target)?2:1))
   }
   if(c.id.startsWith('v8_r_'))return run.unlocked.has(target);
   switch(c.id){
    case 'v8Bolt':return any('gate cage knobless returngate')&&has('archer');
    case 'v8Parole':return has('cage')&&it.some(o=>id(o)!=='cage'&&f(o)==='cells');
    case 'v8Watch':return it.some(o=>f(o)==='cells'&&it.some(q=>room(q)===room(o)&&f(q)==='mech'));
    case 'v8Mercy':return it.some(o=>f(o)==='cells'&&!MONSTERS[o.type]);
    case 'v8Concord':return new Set(it.map(f).filter(Boolean)).size>=3;
   }
   if(!has(target))return false;
   switch(c.id){
    case 'v8_wick':case 'v8Crosswind':return any('fire powder tar slaggolem salamander charcoal');
    case 'v8_still':return any('flood toad');
    case 'v8_drummer':return mobs.some(m=>f(m)==='green'&&id(m)!=='drummer'&&id(m)!=='shaman');
    case 'v8Coal':return mobs.some(m=>id(m)!=='charcoal');
    case 'v8Dew':return any('bolt frostbreath');
    case 'v8Porcelain':return any('frostbreath trapdoor');
    case 'v8_censer':return mobs.some(m=>it.some(o=>id(o)==='censer'&&room(o)===room(m)));
    case 'v8Pall':case 'v8Bite':return !!mobs.length;
    case 'v8Blood':return any('rats spider bats tracker badger');
    case 'v8Hive':return any('web spider');
    case 'v8Duty':return any('loot lpotion loot2 loot3 lcursed heavychest');
    default:return true;
   }
 }
 for(const c of specs){
   const {id:key,name,text,rar,unique,fusion,heart}=c;
   ydAddon(key,rar,fusion,'ash cave+web skull gaze',1,name,c.en.name,heart?'Dar':'Synergia',heart?'Gift':'Synergy',text,c.en.text,{stage:2,req:()=>canOffer(c),theme:heart?'craft':fusion==='fear'?'dread':'pain',heart,unique,fixed:unique});
   const card=UPGRADES.at(-1);card.new399=c;if(!PL)c.gate=c.en.gate;
 }
 function mark(k){
   const cnt=fl.sCards399??={};cnt[k]=(cnt[k]||0)+1;
   return mods[k]||0
 }
 const power=(k,n)=>mods[k]?mark(k)*n:0;
 const fear=(h,k,n)=>{if(mods[k]&&h&&h.hp>0&&!h.dead&&!h.escaped)addFear(h,n*mark(k),null,'card')};
 function roomHit(h,it,dmg){
   if(!it?.type||!h||h.hp<=0||h.dead||h.escaped)return;
   const r=servedRooms(it.type,it.x,it.y).find(i=>rkOf(i)===KIND_OF[id(it)])??room(it),rk=rkOf(r),key='v8_k_'+rk;
   if(!mods[key]||KIND_OF[id(it)]!==rk)return;
   const R=fl.rooms[r];if(!R)return;
   if(rk==='burrow'&&dmg){
     const marks=R.markBur399??=new Set();
     if(!marks.has(id(it))&&marks.size<2){marks.add(id(it));fear(h,key,4)}
   } else if(rk==='kiln'&&!R.markKiln399){
     const notes=(h.chord399??={})[r]??={};
     if(Object.entries(notes).some(([t,at])=>t!==id(it)&&fl.time-at<=4)){R.markKiln399=true;fear(h,key,8)}
     notes[id(it)]=fl.time;
   } else if(rk==='court'&&!h.markCourt399){
     const notes=(h.verdict399??={})[r]??=new Set();
     notes.add(id(it));if(notes.size>1){h.markCourt399=true;fear(h,key,8)}
   }
 }
 function hit(h,it,kind){
   if(!it||!h||fl.phase!=='raid'||!(kind==='monster'||kind==='trap'))return;
   if(mods.v8Concord&&!fl.sConcord399&&f(it)){
     const r=h.room,notes=(h.contrib399??={})[r]??={};
     notes[f(it)]=fl.time;
     if(Object.values(notes).filter(x=>fl.time-x<=6).length>=3){fl.sConcord399=true;satietyAdd(power('v8Concord',5),'card')}
   }
   if(kind==='monster'&&mods.v8Blood&&h.cBlood399&&h.bleedUntil>fl.time&&f(it)==='beast'&&it.hp>0&&it.hp<it.max&&!h.cBlood399.done){
     h.cBlood399.done=true;it.hp=Math.min(it.max,it.hp+power('v8Blood',4))
   }
   if(kind==='trap'&&mods.v8Pall&&h.cPall399>fl.time&&f(it)==='undead'&&it!==h.cPallSource399){h.cPall399=0;fear(h,'v8Pall',12)}
   if(it.type)roomHit(h,it,true);
 }
 function before(h,it,kind){
   if(!it||!h)return 0;
   if(kind==='trap'&&mods.v8Porcelain&&h.cCrack399>fl.time)return power('v8Porcelain',.08);
   if(kind==='monster'&&mods.v8Bite&&it.cBite399>fl.time){it.cBite399=0;return power('v8Bite',.16)}
   if(kind==='monster'&&id(it)==='archer'&&mods.v8Bolt&&h.cBolt399>fl.time){h.cBolt399=0;return power('v8Bolt',.2)}
   return 0
 }
 function wet(h,it){
   if(!it?.type||!mods.v8_k_vivarium||!statusOn(h,'wet'))return 0;
   const r=room(it),R=fl.rooms[r];if(!R||R.rk!=='vivarium'||KIND_OF[id(it)]!==R.rk||R.cWet399)return 0;
   R.cWet399=true;return power('v8_k_vivarium',8)
 }
 function opened(it){
   if(!it||f(it)!=='cells'||!TRAPS[it.type])return;
   const r=room(it),R=fl.rooms[r];if(!R)return;
   if(mods.v8Watch&&!R.cWatch399){
     R.cWatch399=true;const m=permanent().filter(o=>o!==it&&room(o)===r&&f(o)==='mech'&&o.cd>0).sort((a,b)=>b.cd-a.cd)[0];
     if(m){arm398(m).cd=0;mark('v8Watch')}
   }
   if(mods.v8Mercy&&fl.simResumed&&!fl.sMercy399){fl.sMercy399=true;satietyAdd(power('v8Mercy',2),'card')}
 }
 function rescue(h,helper){
   if(mods.v8Parole&&helper&&helper!==h&&permanent().some(o=>id(o)!=='cage'&&f(o)==='cells'&&room(o)===h.room&&!o.disabled))fear(helper,'v8Parole',12)
 }
 function near(m,kind){
   const coal=kind==='v8Coal';if(!mods[kind])return;
   const dist=o=>Math.hypot(o.x-m.x,o.y-m.y);
   const a=permanent().filter(o=>room(o)===room(m)&&(coal?MONSTERS[o.type]&&o!==m&&o.hp>0&&o.hp<o.max:['bolt','frostbreath'].includes(id(o))&&o.cd>0)).sort((a,b)=>dist(a)-dist(b))[0];
   if(a){if(coal)a.hp=Math.min(a.max,a.hp+power(kind,8));else arm398(a).cd=Math.max(0,a.cd-power(kind,.4))}
 }
 function active(h,k){
   if(k==='ash'&&mods.v8_r_ash&&!h.cAshRooms399?.[h.room])h.cAsh399={room:h.room,end:fl.time+3};
   if(k==='vertigo'&&mods.v8_r_vertigo&&fl.rooms[h.room]&&!fl.rooms[h.room].cVert399){fl.rooms[h.room].cVert399=true;fear(h,'v8_r_vertigo',8)}
 }
 function step(h){
   const p=h.cAsh399;if(!p)return;
   if(fl.time<=p.end&&p.room===h.room&&h.nx!=null&&h.state!=='fight'&&h.simPulledAt!==fl.time&&!h.sliding){fear(h,'v8_r_ash',4);(h.cAshRooms399??={})[h.room]=true;h.cAsh399=null}
 }
 return {available,id,fear,hit,before,roomHit,wet,opened,rescue,active,step,near,power,mark}
}

module.exports=(s,once)=>{
 const loc=s.lastIndexOf('\n<script>\n');if(loc>0)return s.slice(0,loc+10)+module.exports(s.slice(loc+10),once);
 const data=require('../data.json');
 const cards=data.cards.items.filter(c=>c.type==='new'&&c.id!=='rune:cells').map((c,i)=>({
   en:require('./english.cjs').card(i),id:c.id,name:c.name,text:c.effect,targets:c.targets,gate:c.gate,rar:({'Zwykła':'c','Rzadka':'r','Legendarna':'l'})[c.rarity],unique:c.scale.startsWith('Unikatowa'),fusion:c.scale.startsWith('Strach')?'fear':'power',heart:['v8Mercy','v8Concord'].includes(c.id)
 }));
 const fix=(k,v)=>s=once(s,k,v),after=(k,v)=>fix(k,k+v),before=(k,v)=>fix(k,v+k);
 before('  const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));','  const c399=('+support399.toString()+')('+JSON.stringify(cards)+');\n');
 after("function cardFit(u, v) {","if(u?.new399){const ok=u.req();return {state:ok?'ok':'no',score:ok?.65:0,ok,text:(ok?L('Pasuje: ','Fits: '):'')+u.new399.gate}}");

 after("const tkey = kind === 'trap' && src.type ? src.type : null;","if(kind==='monster'||kind==='trap'){amt=amt*(1+c399.before(h,src,kind))+c399.wet(h,src)}");
 before("if(kind==='monster'&&real>0)GHCast39.note(src,'hit',fl.time);","if(real>0)c399.hit(h,src,kind);");
 after("function addFear(h, amt, attr, src, dtp) {","if(mods.v8Ink&&h.cInk399>fl.time&&amt>0&&(TRAPS[attr]||TRAPS[src?.type])){amt*=1+c399.power('v8Ink',.2);h.cInk399=0}");
 after("h.fear += amt; if(MONSTERS[attr])ydDenScare(h,attr,amt);","if(src?.type&&amt>0)c399.roomHit(h,src,false);");
 after("if (TRAPS[it.type]) it.lastFire = fl.time;","if(mods.v8Watch||mods.v8Mercy)c399.opened(it);");
 after("if (rescued) { fl.stats.rescues++;","c399.rescue(h,rescuer);");
 after("h.cagedAt = fl.time; h.cageIt = it;","h.cBolt399=fl.time+3;");
 after("h.cutUntil = fl.time + dur; n++;","h.cBolt399=fl.time+3;");
 after("const isolated = ydCloseReturnGate(it, carrier, cdBase);","if(isolated)carrier.cBolt399=fl.time+3;");
 if(s.includes('function simRoomActive399(h,key) {}'))fix('function simRoomActive399(h,key) {}','function simRoomActive399(h,key){c399.active(h,key)}');
 after("h.simTravel=(h.simTravel||0)+Math.min(stride399,1-h.prog);","if(stride399>0)c399.step(h);");
 if(!s.includes('const trait399=inKind(it);'))throw Error('Apply rooms first');
 // Monster effects
 after("paid(m,h,charge);","if(mods.v8Ink)h.cInk399=fl.time+4;");
 after('m.sMob399.last=h.id;m.simBuffs++',";c399.near(m,'v8Coal')");
 fix('function arrow(m,amount){','function arrow(m,amount,shooter){');
 fix("gearR(h, 'weapon') * itemPow(h))), h);","gearR(h, 'weapon') * itemPow(h)),h), h);");
 after("if(s.roll>fl.time){m.simProcs++;","if(!s.spooked){s.spooked=true;c399.fear(shooter,'v8Carapace',8)}");
 after("s.roll=fl.time+1.4;","s.spooked=false;");
 fix('function buff(m,amt){','function buff(m,amt,victim){');
 fix('amt=simM399.buff(src,amt);','amt=simM399.buff(src,amt,h);');
 fix('b.owner.simProcs++;\n    return amt+6;', "b.owner.simProcs++;c399.roomHit(victim,b.owner,true);\n    return amt+6+c399.power('v8_drummer',8);");
 after("m.simProcs++;paid(m,h,power*(m.simPower??1))",";if(!s.solo){s.solo=true;c399.fear(h,'v8_banshee',8)}");
 after("if(strike(m,h,power,kind)&&ready&&h.shatteredUntil>now){m.simProcs++;","if(mods.v8Porcelain)h.cCrack399=now+3;");
 fix('const hit=strike(m,h,power+div,kind);',"const spit=id==='salamander'&&!oiled&&!(s.met??=new Set()).has(h.id)?c399.power('v8Spit',.16):0;if(id==='salamander')(s.met??=new Set()).add(h.id);let bonus=0;if(id==='vulture'&&!s.dive&&h.hp<h.max*.5){s.dive=true;bonus=c399.power('v8_vulture',8)}const hit=strike(m,h,power*(1+spit)+div+bonus,kind);");
 fix("if(id==='toad'&&!oiled&&!wet&&setStatus(h,'wet',2,m))m.simProcs++;","if(id==='toad'&&!oiled&&!wet&&setStatus(h,'wet',2,m)){m.simProcs++;c399.near(m,'v8Dew')}");
 after("h.sWeaken399=now+2;h.sBadger399=m;m.simBuffs++;","c399.fear(h,'v8_badger',4);");
 // Trap effects
 after("a.spent=true;plus(a.it,'simBlock',Math.min(n,18));","if(mods.v8Bite)m.cBite399=fl.time+3;");
 fix('if(pull(last,it))extra();','if(pull(last,it)){extra();if(mods.v8_harpoon)hurt(last,c399.power("v8_harpoon",4))}');
 fix("const ls=onPlate().slice(0,2);for(const h of ls)","let firstHit399=false;const ls=onPlate().slice(0,2);for(const h of ls)");
 fix("hurt(h,lone?34:22,'blunt')","if(hurt(h,lone?34:22,'blunt')){if(firstHit399)c399.fear(h,'v8_press',8);firstHit399=true}");
 fix("hurt(last,list.length>1?14:8,'blunt')","hurt(last,list.length>1?14+c399.power('v8_sling',4):8,'blunt')");
 before("const burn=statusOn(a,'burn'),h=list.find","const xw=it.simExtra||0;");
 after("else if(burn&&h&&setStatus(h,'burn',2,it.type))extra()",";if(it.simExtra>xw)c399.fear(a,'v8Crosswind',8)");
 fix("&&scare(a,10))extra();","&&scare(a,10)){extra();c399.fear(a,'v8_knocker',4)}");
 after("hurt(a,7);setStatus(a,'bleed',2,it.type);","if(mods.v8Blood&&a.bleedUntil>fl.time){a.cBlood399={done:false};if(h)h.cBlood399=a.cBlood399}");
 after("if(hurt(a,7)){extra();","if(mods.v8_briar)hurt(a,c399.power('v8_briar',4));");
 after("h.simBrace=Math.max(h.simBrace||0,t+1.4);plus(it,'simProcs');","if(mods.v8_stocks)later(1.4,()=>{if(h.simBrace>=t+1.4)c399.fear(h,'v8_stocks',4)});");
 fix("let first399=null,count399=0;","let first399=null,count399=0,stung=false;");
 fix("const ok=hurt(h,7);","const bonus=!stung&&webbed(h)?c399.power('v8Hive',8):0;const ok=hurt(h,7+bonus);if(bonus&&ok)stung=true;");
 after("if(it.simLoaded){it.simLoaded=false;","if(mods.v8Pall){a.cPall399=t+5;a.cPallSource399=it}");
 after("scare(a,it.simLoaded?15:8);","if(it.simLoaded)c399.fear(a,'v8_censer',4);");
 after("hurt(a,8*(1+n),'blunt');","if(n&&!a.cDuty399){a.cDuty399=true;c399.fear(a,'v8Duty',8)}");
 fix("hit.add(h);hurt(h,14,'fire')","hit.add(h);hurt(h,14+(hit.size===2?c399.power('v8_grate',4):0),'fire')");
 after("h.burnUntil+=1;h.simExt=h.burnUntil;extra()",";if(mods.v8_wick)hurt(h,c399.power('v8_wick',4),'fire')");
 fix("!statusOn(h,'wet')&&hurt(h,10))extra();","!statusOn(h,'wet')&&hurt(h,10)){extra();c399.fear(h,'v8_ampoule',4)}");
 fix("hurt(q,18,'blunt')","hurt(q,18+(q===h?c399.power('v8_still',8):0),'blunt')");
 fix("pay:h=>{if(scare(h,10))extra()","pay:h=>{c399.fear(h,'v8_inkwell',8);if(scare(h,10))extra()");
 fix("pay:v=>{hurt(v,12);scare(v,6);extra()","pay:v=>{hurt(v,12);scare(v,6);extra();c399.fear(v,'v8_brand',8)");
 fix("a.simStole=null;hurt(a,12);extra()","a.simStole=null;hurt(a,12+c399.power('v8_chalice',8));extra()");
 return s;
};
