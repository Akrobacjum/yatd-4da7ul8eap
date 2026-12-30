// V8 source recipe · sim399/mobs.cjs. Compiled with the 398 runtime adapters.
'use strict';
// Private model of rank-I projects, for throwaway isolated 0.39.7 raid contexts only.
// All measurements call the original damage, fear, status, melee and hunger logic.
const ids='drummer banshee toad homunculus salamander charcoal badger armadillo scribe vulture'.split(' ');
function simMobHooks399(){
  const cfg={ // base HP, cooldown, range in tiles, base damage, native damage type
    drummer:[85,5,1.5,8,'blunt'],banshee:[75,4,3,12,'fear'],toad:[80,3,3,8,'blunt'],
    homunculus:[105,2.8,1.5,19,'blunt'],salamander:[75,2.4,3,12,'fire'],
    charcoal:[110,2.4,1.5,14,'blunt'],badger:[125,3,1.5,12,'blunt'],
    armadillo:[120,2.3,1.5,12,'pierce'],scribe:[85,2.4,2,9,'pierce'],vulture:[90,3.5,3,12,'pierce']
  };
  const greens=new Set('goblin archer shaman ogre sapper bellkeeper bridgetroll warlord'.split(' '));
  const live=m=>m&&m.hp>0&&!m.down&&!m.disabled;
  const mRoom=m=>roomOf(m.x,m.y);
  const close=(m,h)=>h.state==='fight'&&h.foe===m;
  const dst=(m,h)=>{const p=heroPos(h);return Math.hypot(m.x+.5-p.x,m.y+.5-p.y)};
  function can(m,h,range){
    if(!h||!live397(h)||h.hp<=0)return false;
    if(close(m,h))return true;
    if(roomOf(h.tx,h.ty)!==mRoom(m)||dst(m,h)>range+.00001)return false;
    const dx=h.tx-m.x,dy=h.ty-m.y,steps=Math.max(Math.abs(dx),Math.abs(dy));
    const ok=(x,y)=>!fl.doors.has(key(x,y))&&passable(x,y);
    let x=m.x,y=m.y;
    for(let i=1;i<=steps;i++){
      const tx=m.x+Math.round(i*dx/steps),ty=m.y+Math.round(i*dy/steps);
      if(!ok(tx,ty)||(tx!==x&&ty!==y&&!ok(tx,y)&&!ok(x,ty)))return false;
      x=tx;y=ty;
    }
    return true
  }
  const alone=h=>!fl.heroes.some(o=>o!==h&&live397(o)&&o.hp>0&&hdist(h,o)<=1.5);
  const shatterable=h=>Math.max(h.frostUntil||-1,h.dazedUntil||-1)>fl.time&&!(h.shatteredUntil>fl.time);
  function setup(){
    fl.sMob399={mobs:[],debt:new Map(),coal:[],scribes:[],birds:[]};
    const s=fl.sMob399;
    fl.items.forEach(m=>{
      delete m.sBeat399;
      if(!Object.hasOwn(cfg,m.sim399))return;
      const [hp]=cfg[m.sim399];
      if(!m.sMax399){
        const scale=(m.postMax38??m.max)/ITEMS.archer.hp;
        m.sMax399=Math.round(hp*scale);
      }
      m.hp=m.max=m.postMax38=m.sMax399;
      m.simFires=m.simProcs=m.simHits=m.simWhiff=m.simDamage=m.simFear=m.simBuffs=0;
      m.sMob399={ready:0,queued:null,roll:0,fold:0,charged:false,bird:false};
      s.mobs.push(m);
      if(m.sim399==='charcoal')s.coal.push(m);
      if(m.sim399==='scribe')s.scribes.push(m);
      if(m.sim399==='vulture')s.birds.push(m);
    });
  }
  function strike(m,h,dmg,kind){
    const pre=h.hp+(h.shield||0);
    m.simMobDtp=kind;
    damage(h,dmg*monDmg(m)*(m.simPower??1),m);
    m.simMobDtp=null;
    const got=pre-h.hp-(h.shield||0);
    if(got>0){m.simHits++;m.simDamage+=got;return true}
    return false;
  }
  function paid(m,h,amt){
    if(!(amt>0)||!live397(h)||h.hp<=0)return;
    const before=h.fear;
    addFear(h,amt,m.type);
    m.simFear+=Math.max(0,h.fear-before);
  }
  function heal(h,amount){
    const s=fl.sMob399;
    if(!s?.scribes.length||fl.phase!=='raid'||!(amount>0)||h.hp<=0||!live397(h)||s.debt.get(h.room)>fl.time)return;
    const m=s.scribes.find(m=>live(m)&&mRoom(m)===h.room);
    if(!m)return;
    const charge=Math.min(18,Math.floor(amount/2));
    if(!charge)return;
    s.debt.set(h.room,fl.time+6);
    m.simProcs++;
    paid(m,h,charge);
  }
  function down(it){
    if(it.temp||!fl.sMob399?.birds.length)return;
    for(const m of fl.sMob399.birds)if(m!==it&&live(m)&&!m.sMob399.bird&&mRoom(it)===mRoom(m)){
      m.sMob399.bird=true;m.sMob399.charged=true;m.simBuffs++;
    }
  }
  function burns(){
    if(!fl.sMob399?.coal.length)return;
    for(const h of fl.heroes){
      if(!live397(h)||!(h.hp>0))continue;
      if(h.burnUntil>fl.time){h.sFlame399=h.burnUntil;continue}
      const natural=h.sFlame399>0&&h.sFlame399===h.burnUntil;
      h.sFlame399=0;
      if(!natural||statusOn(h,'wet'))continue;
      const m=fl.sMob399.coal.find(o=>live(o)&&mRoom(o)===h.room&&!o.sMob399.charged);
      if(m){m.sMob399.charged=true;m.sMob399.last=h.id;m.simBuffs++}
    }
  }
  function arrow(m,amount){
    if(m.sim399!=='armadillo'||amount<=0)return amount;
    const s=m.sMob399;
    if(s.roll>fl.time){m.simProcs++;return amount*.5}
    if(s.fold<=fl.time){s.fold=fl.time+7;s.roll=fl.time+1.4;m.simBuffs++}
    return amount;
  }
  function meleeFactor(h){
    if(h.sWeaken399>fl.time){
      const o=h.sBadger399;
      if(o)o.simProcs++;
      h.sWeaken399=0;h.sBadger399=null;
      // Original melee damage is continuous. The first strike is one .55s animation window, clipped to one engagement.
      h.sBlow399=fl.time+.55; h.sVictim399=h.foe;
    }
    return h.sVictim399===h.foe&&fl.time<h.sBlow399?.8:1;
  }
  function buff(m,amt){
    if(!m?.sBeat399||!(amt>0))return amt;
    const b=m.sBeat399;m.sBeat399=null;
    if(b.end<=fl.time)return amt;
    b.owner.simProcs++;
    return amt+6;
  }
  function tick(m){
    const id=m.sim399,s=m.sMob399,now=fl.time;
    if(!s||!live(m)||fl.ending!==null)return;
    const [,cd,range,power,kind]=cfg[id];
    if(s.queued){
      if(s.due>now)return;
      const h=s.queued;s.queued=null;
      if(!can(m,h,range)||(id==='banshee'&&!alone(h))){m.simWhiff++;return}
      if(id==='banshee'){m.simHits++;m.simProcs++;paid(m,h,power*(m.simPower??1))}
      else {
        const ready=shatterable(h);
        if(strike(m,h,power,kind)&&ready&&h.shatteredUntil>now)m.simProcs++
      }
      return;
    }
    if(id==='armadillo'&&s.roll){
      if(s.roll>now)return;
      s.roll=0;
      const h=fl.heroes.find(h=>can(m,h,range));
      if(h){m.simFires++;strike(m,h,20,'blunt');s.ready=now+cd}
      return;
    }
    if(s.ready>now)return;
    if(id==='drummer'){
      let receiver=null,d=Infinity;
      for(const o of fl.items.values()){
        if(o===m||!live(o)||o.sim399||!greens.has(o.type)||mRoom(m)!==mRoom(o))continue;
        const od=Math.hypot(o.x-m.x,o.y-m.y);
        if(od<=2&&od<d){receiver=o;d=od}
      }
      if(receiver){
        m.simFires++;m.simBuffs++;s.ready=now+cd;
        if(!receiver.sBeat399||receiver.sBeat399.end<=now)receiver.sBeat399={owner:m,end:now+3};
        else m.simWhiff++;
        return;
      }
    }
    let h=null,best=-Infinity;
    for(const o of fl.heroes){
      if(!can(m,o,range))continue;
      if(id==='banshee'&&!alone(o))continue;
      const dist=dst(m,o);
      let priority=(close(m,o)?2:0)-dist;
      if(id==='vulture')priority=-o.hp/o.max;
      if(id==='homunculus'&&shatterable(o))priority+=20;
      if(id==='salamander')priority+=(statusOn(o,'oiled')?18:statusOn(o,'wet')?0:9);
      if(id==='toad'){
        if(!statusOn(o,'wet')&&!statusOn(o,'oiled'))priority+=20;
        else if(dist>1.5&&!close(m,o))continue;
      }
      if(priority>best){best=priority;h=o}
    }
    if(!h)return;
    m.simFires++;s.ready=now+cd;
    if(id==='banshee'||id==='homunculus'){
      s.queued=h;s.due=now+(id==='banshee'?.6:.35);return
    }
    const oiled=statusOn(h,'oiled'),wet=statusOn(h,'wet');
    const div=id==='vulture'&&s.charged?9:0;
    const hit=strike(m,h,power+div,kind);
    if(!hit)return;
    if(id==='toad'&&!oiled&&!wet&&setStatus(h,'wet',2,m))m.simProcs++;
    if(id==='salamander'&&oiled&&!statusOn(h,'oiled'))m.simProcs++;
    if(id==='badger'&&m.simHits%2===0&&live397(h)){
      h.sWeaken399=now+2;h.sBadger399=m;m.simBuffs++;
    }
    if(id==='charcoal'&&s.charged&&h.id!==s.last&&live397(h)&&h.hp>0){
      s.charged=false;m.simProcs++;strike(m,h,16,'fire')
    }
    if(div){s.charged=false;m.simProcs++}
  }
  return {setup,tick,down,arrow,meleeFactor,buff,burns,heal}
}
module.exports=function apply(src,once){
  const fix=(a,b)=>{src=once(src,a,b)};
  fix('  function monstersTick(dt) {','  const simM399=('+simMobHooks399.toString()+')();\n  function monstersTick(dt) {\n    simM399.burns();');
  fix('fl.items.forEach(m => ydRoomHealth38(m));','simM399.setup();fl.items.forEach(m => ydRoomHealth38(m));');
  fix("      if (m.type === 'archer') {","      if (m.sMob399) simM399.tick(m); else if (m.type === 'archer') {");
  fix('(ydNcStill(m) ? [] : m.type', '(m.sMob399 || ydNcStill(m) ? [] : m.type');
  fix('dmgIn += h.T.dps * h.R.dps * vanguardAttack(h)','dmgIn += simM399.meleeFactor(h) * h.T.dps * h.R.dps * vanguardAttack(h)');
  fix("const dtp = kind === 'burn' ?", "const dtp = src?.simMobDtp ? src.simMobDtp : kind === 'burn' ?");
  fix('function damageRaw(h, amt, src, comboMult, struck) {','function damageRaw(h, amt, src, comboMult, struck) {\n    if(src?.sBeat399)amt=simM399.buff(src,amt);');
  fix("if (dtp === 'blunt' && amt > 0 && fl.firing && kind === 'trap' && fl.phase === 'raid') amt = ydBluntHit(h, amt);","if (dtp === 'blunt' && amt>0 && kind==='monster' && src?.sim399==='homunculus' && fl.phase==='raid'){ const prev=fl.firing;fl.firing=src;try{amt=ydBluntHit(h,amt)}finally{fl.firing=prev}}else if (dtp === 'blunt' && amt > 0 && fl.firing && kind === 'trap' && fl.phase === 'raid') amt = ydBluntHit(h, amt);");
  fix('hurtMonster(t, 12 * h.R.dps * (first ? 2.2 : 1.2) * (1 + .12 * gearR(h, \'weapon\') * itemPow(h)), h);',"hurtMonster(t, simM399.arrow(t,12 * h.R.dps * (first ? 2.2 : 1.2) * (1 + .12 * gearR(h, 'weapon') * itemPow(h))), h);");
  fix('  function monsterDown(m, by) {','  function monsterDown(m, by) {\n    simM399.down(m);');
  fix('o.hp += a; healed += a;', 'o.hp += a;simM399.heal(o,a); healed += a;');
  const sip="h.hp = Math.min(h.max, h.hp + h.max * potionHeal(pot) * itemPow(h) * taintedSip(h, pot));";
  if(src.split(sip).length!==3)throw Error('Potion hooks');
  src=src.replaceAll(sip,'{const before=h.hp;'+sip+'simM399.heal(h,h.hp-before);}');
  for(const [id,line] of [['f','f.hp = Math.min(f.max, f.hp + f.max * potionHeal(pot) * itemPow(f) * taintedSip(f, pot));'],['o','o.hp = Math.min(o.max, o.hp + 0.08 * o.max);']])fix(line,'{const before='+id+'.hp;'+line+'simM399.heal('+id+','+id+'.hp-before);}');
  return src;
};
module.exports.proxy=Object.fromEntries(ids.map(k=>[k,'archer']));

