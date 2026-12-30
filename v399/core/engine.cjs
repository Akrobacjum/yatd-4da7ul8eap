
'use strict';
module.exports=tools=>{
 const {put,before,after,range,set,get,once}=tools;
 put("function areaOf(it) {","  function areaOf(it) {");
 // Each fixture now has its own identity in the live item and mesh registries.
 // Source 398 caches active groups and area lookups. Preserve these caches.
 const adapt=(s,k,v)=>{
  if(k==="      if (it.anim > 0) it.anim = Math.max(0, it.anim - dt);"||k==='const k = it && KIND_OF[it.type]; return !!k')return s;
  return once(s,k,v)
 };
 for(const p of ['../../sim399/traps','../../sim399/mobs','../../run399/rooms','../collections/cardnew','../../run399/ranks','../../b399/units/branch']){
  set(require(p+'.cjs')(get(),adapt));
 }
 set(get().replaceAll('.labRank','.lvl').replaceAll('.labBranch','.branch'));
 range("function installRegions399(", "function simRoomActive399(", "");
 const loc=get().indexOf('\ninstallRegions399(');
 if(loc<0)throw Error('Missing rooms');
 set(get().slice(0,loc)+get().slice(get().indexOf('\n',loc+1)));
 put("const yes=it=>!!it?.sim399&&Object.hasOwn(cd,it.sim399);","const yes=it=>!!it&&Object.hasOwn(cd,it.type);");
 put("const k=it.sim399;\n  if(k==='wick'","const k=it.type;\n  if(k==='wick'");
 put("if(it.type!=='arrows')return [[it.x,it.y]];", "if(ITEMS[k].slot!=='wall')return [[it.x,it.y]];");
 put("return areaOfRaw(it).filter", "return areaOfRaw({type:'arrows',x:it.x,y:it.y}).filter");
 set(get().replaceAll("it.type==='creak'||k==='maw'","ITEMS[k].slot==='door'||k==='maw'"));
 put("function areaOf(it) {if(simT399.yes(it))return simT399.area(it);","function areaOf(it) {");
 after("function areaOfRaw(it) {",`
    if(simT399.yes(it))return simT399.area(it);
    if(V8_CATALOG[it.type]?.kind==='M')return roomTilesNear(it.x,it.y,({toad:3,salamander:3,scribe:2,banshee:3,vulture:3,drummer:2}[it.type]||1.5),roomOf(it.x,it.y));
 `);
 before("if(simT399.yes(it))return !!simT399.wanted(it);",`if(V8_CATALOG[it.type]?.kind==='M')return false;
    `);
 put("special:[],monsters:[]","special:[],monsters:[],traps399:[]");
 after("if(MONSTERS[it.type]) g.monsters.push(it);","else if(simT399.yes(it))g.traps399.push(it);");
 after("function tickActive398(dt) {",`
  const group=groups398();
  for(const it of group.traps399){
    it.sim399=it.type;
    if(it.wave399!==run.wave)resetTrap399(it);
    simT399.advance(it)
  }
  for(const m of group.monsters)if(V8_CATALOG[m.type]?.kind==='M'&&m.wave399!==run.wave)simM399.enrol(m);
 `);
 before("function tickActive398(dt) {",`
 function resetTrap399(it){
   it.sim399=it.type;it.wave399=run.wave;
   for(const k of ['simQ','simWet','simVapor','simWait','simLast','simIncoming','simPrev','simEntrant','simLoaded','simUsed','simDeath399','bGrace399'])delete it[k];
 }
 `);
 // In-wave placement gets the same per-instance state as a purchased defender.
 range('    fl.items.forEach(m=>{\n      delete m.sBeat399;','      m.simFires=m.simProcs=',`    fl.items.forEach(m=>{
      if(simT399.yes(m))resetTrap399(m);
      enrol(m);
    });
  }
  function enrol(m){
      if(!Object.hasOwn(cfg,m.type))return;
      const s=fl.sMob399;
      m.sim399=m.type;m.wave399=run.wave;
      delete m.sBeat399;
 `);
 put("if(m.sim399==='vulture')s.birds.push(m);\n    });","if(m.sim399==='vulture')s.birds.push(m);");
 put("return {setup,tick,down,arrow,meleeFactor,buff,burns,heal}","return {setup,enrol,tick,down,arrow,meleeFactor,buff,burns,heal}");
 put("const live=m=>m&&m.hp>0&&!m.down&&!m.disabled;", "const live=m=>m&&m.hp>0&&!m.down&&!m.disabled&&fl.items.get(key(m.x,m.y))===m;");
 put("const k = LVL_MON[it.lvl] / LVL_MON[was], fraction",`const k=V8_CATALOG[it.type]?.kind==='M'?(was===1?({drummer:100,banshee:90,toad:95,homunculus:125,salamander:90,charcoal:130,badger:145,armadillo:140,scribe:100,vulture:105}[it.type]/ITEMS[it.type].hp):1):LVL_MON[it.lvl]/LVL_MON[was],fraction`);
 put("it.power *= k;","if(!V8_CATALOG[it.type])it.power *= k;");
 after("const lvlPow = it => {",`if(V8_CATALOG[it.type])return mods.fuseLv?.[it.type]?1.25:1;`);
 put("const [,cd,range,basePower,kind]=cfg[id];","const [,cooldown,range,basePower,kind]=cfg[id],cd=cdOf(id);");
 put("if(id==='banshee'&&!alone(o))continue;","if(id==='banshee'&&!alone(o)&&!traitA(m))continue;");
 
};

