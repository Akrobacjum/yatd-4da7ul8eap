
'use strict';
const fs=require('fs');
module.exports=({before,after,fix,maybe,get})=>{
 const signals=fs.readFileSync(__dirname+'/signals.js','utf8');
 before('  const YD_CAREER = (()=>{',signals+'\n');
 after("h.hp -= rest;",`if(real>0&&(kind==='monster'||kind==='trap')&&src?.type){
    const owner=fl.firing?.type===src.type?fl.firing:src;
    v8Real(src.type,h,owner,'hit',real,{monster:!!MONSTERS[src.type],before:hpBefore,loss:Math.min(hpBefore,rest),primary:src.type==='bolt'&&owner.boltTarget399===h.id});
    if(h.beatFrom399&&h.beatFrom399.at===fl.time&&kind==='monster'){
      const buff=h.beatFrom399;h.beatFrom399=null;v8Real('drummer',h,buff.owner,'effect',1,{ally:owner.denId,fatal:h.hp<=0});
    }
  }`);
 after('h.fear += amt; if(MONSTERS[attr])ydDenScare(h,attr,amt);',`if(amt>0){if(src==='echo')v8Add(122);else if(attr||src)v8Real(attr||src,h,fl.firing?.type===attr?fl.firing:src?.type?src:null,'fear',amt,{debt:attr==='scribe'})}`);
 after('h.panicUntil = fl.time + 2 + Math.random() * 2; h.needPlan = true; fl.stats.panics++;',`if(attr)v8Real(attr,h,fl.firing,'panic');`);
 after('if(!had){ydStatusBurst(h,k);emitCue39(h,\"hero.status\",0.81);}',`if(src)v8Real(typeof src==='string'?src:src.type,h,typeof src==='string'?fl.firing:src,'state:'+k,1,{had});`);
 after('const r = roomOf(h.x, h.y), changed = r >= 0 && r !== h.enteredRoom;',`v8Step(h,r,changed);`);
 before("    gameLaterRun();   // 1.26", "    v8Monitor(dt);\n");
 before('    ydNcAfterFire(it, area);',`    if(hit>0&&TRAPS[it.type])v8Trap(it,list);\n`);
 after("fl.stats.shamanHeal = (fl.stats.shamanHeal || 0) + amt;",`if(amt>0&&sh!==m)v8Real('shaman',null,m,'effect');`);
 after("m.raised = (m.raised || 0) + 1;",`d.v8Raised399=run.wave;`);
 after("fl.stats.impStole = (fl.stats.impStole || 0) + 1;",`v8Real('imp',h,m,'effect');`);
 after("const m = h.swallow.by, soak = m.ncSoak || 'poison';",`if(!early)v8Real('jelly',h,m,'effect');`);
 after("m.ncCarry = null; m.ncTo = null; it.x = t[0];",`m.brought399=run.wave;`);
 after('    quarrelWon(h, k);',`if(!it.dropped){if(item&&it.type==='loot2')item.found399=h.id;v8Real(it.type,h,it,'loot',1,{helped:it.type==='heavychest'&&!!ydNcHelper0(h,it)})}`);
 after("baitBite(h, it);",`v8Real('bait',h,it,'loot');`);
 before("damage(tgt, 22 * D * pw, it, cpow, struck);","it.boltTarget399=tgt.id;");
 after("h.cutUntil = fl.time + dur; n++;",`v8Real('gate',h,it,'effect');`);
 before("    if (TRAPS[it.type]) it.lastFire = fl.time;",`    it.v8Fire399=fl.time;\n`);
 after("if(pull(last,it)){extra();",`v8Real('harpoon',last,it,'effect');`);
 after("if(it.simExtra>xw)c399.fear(a,'v8Crosswind',8)",`;if(it.simExtra>xw)v8Real('bellows',a,it,'effect');`);
 after("c399.fear(a,'v8_knocker',4)",`;v8Once(64,it.x+'/'+it.y+'/'+t);const j=v8Book().heroes[a.id]??={};j.knocked=true;if(j.soloSling)v8Once(192,a.id)`);
 before("if(mods.v8_briar)hurt",`v8Real('briar',a,it,'effect');`);
 after("h.simBrace=Math.max(h.simBrace||0,t+(up?1.8:1.4));",`v8Real('stocks',h,it,'effect');`);
 before("if(mods.v8Pall){a.cPall399",`v8Real('threshold',a,it,'effect');if(it.loadedBy399==='skeleton')v8Add(66);`);
 fix("if(nearest)nearest.simUsed=nearest.simLoaded=true","if(nearest){nearest.simUsed=nearest.simLoaded=true;nearest.loadedBy399=m.type}");
 before("if(it.simLoaded)c399.fear(a,'v8_censer',4)",`if(it.simLoaded)v8Real('censer',a,it,'effect');`);
 before("if(n&&!a.cDuty399)",`if(n)v8Real('scale',a,it,'effect',1,{items:n,charged:true});`);
 after("h.burnUntil+=1;h.simExt=h.burnUntil;extra();",`v8Real('wick',h,it,'effect');`);
 before("c399.fear(h,'v8_ampoule',4)",`v8Real('ampoule',h,it,'effect');`);
 after("const h=it.simVapor,x=h.tx,y=h.ty;",`v8Real('still',h,it,'effect');`);
 before("a.simInk={until:t+4",`if(!(a.simInk?.until>t))v8Real('inkwell',a,it,'effect');`);
 before("c399.fear(h,'v8_inkwell',8)",`v8Real('inkwell',h,it,'effect',1,{drank:true,had:true});`);
 before("h.simSeal={it,door",`v8Real('brand',h,it,'effect');`);
 before("c399.fear(v,'v8_brand',8)",`v8Real('brand',v,it,'effect',1,{returned:true});`);
 before("a.simStole=null;hurt(a,", "v8Add(133);");
 before("if(trait399){const v=simNext399(last);",`if(it.simProcs>before)v8Real('sling',last,it,'effect',1,{multiple:list.length>1});`);
 after("plus(a.it,'simBlock',take);",`if(take>0){v8Real('maw',h,a.it,'effect',Math.min(m.hp,take),{ally:'m'+m.denId});if(mods.v8Bite&&!a.card399){m.cBite399=fl.time+3;a.card399=true}}`);
 after("a.spent=true;plus(a.it,'simBlock',Math.min(n,ii(a.it)?24:18));",`v8Real('maw',h,a.it,'effect',Math.min(m.hp,n,ii(a.it)?24:18),{ally:'m'+m.denId});`);
 after("m.bShield399.health-=take;dmg-=take;",`if(take>0){const owner=m.bShield399.owner;if(owner.type==='drummer')v8Real('drummer',by,owner,'effect',take,{ally:m.denId});if(owner.type==='charcoal'&&!owner.bShield399?.credited399){v8Real('charcoal',by,owner,'effect');m.bShield399.credited399=true}}`);
 before("paid(m,h,charge);",`v8Real('scribe',h,m,'effect');`);
 after("if(s.roll>fl.time){m.simProcs++;",`v8Real('armadillo',shooter,m,'effect',amount*.5);`);
 after("bc399(o);hurtMonster(o,amount*.5,shooter);",`v8Once(7,'wave');`);
 after("const o=h.sBadger399;",`if(o)v8Real('badger',h,o,'effect');`);
 after('b.owner.simProcs++;',`victim.beatFrom399={owner:b.owner,at:fl.time};`);
 after("m.simFires++;s.ready=now+cd;",`m.v8Fire399=now;`);
 after("m.simFires++;m.simBuffs++;s.ready=now+cd;",`m.v8Fire399=now;`);
 after("if(strike(m,h,power,kind)&&ready&&h.shatteredUntil>now){m.simProcs++;",`v8Add(13);`);
 after("if(id==='salamander'&&oiled&&!statusOn(h,'oiled'))m.simProcs++;",`if(id==='salamander'&&oiled&&!statusOn(h,'oiled'))v8Real('salamander',h,m,'effect');if(id==='toad'&&(wet||oiled))v8Real('toad',h,m,'effect');`);
 before("s.charged=false;m.simProcs++;strike(m,h,",`v8Real('charcoal',h,m,'effect');`);
 after("if(div){s.charged=false;m.simProcs++",`;v8Real('vulture',h,m,'effect');`);
 after("s.roll=fl.time+1.4;",`m.unrolled399=0;`);
 after('s.stopped399=false;',`m.unrolled399=run.wave;`);
 after('m.simFear+=Math.max(0,h.fear-before);',`if(h.fear>before)c399.roomHit(h,m,false);`);
 after("function ydCreditBoards(p,demo=!!window.YD.demo) {",`v8Settle();`);
 after("function ydCareerCounts() {",`v8Settle();`);
 after("function reaction(h, k) {",`if(fl?.phase==='raid'&&h&&['shock','frost'].includes(k)&&v8Book().heroes[h.id]?.wetBy==='toad'){v8Add(13);v8Book().heroes[h.id].wetBy=null}`);
 after("h.ncHold = { x: it.x, y: it.y, until: fl.time + dur };",`h.cBolt399=fl.time+3;if(h.fleeing)(v8Book().heroes[h.id]??={}).hold=h.ncHold.until;`);
 after("h.webUntil = Math.max(h.webUntil || -1, end89);",`if(catalyst39(owner89)==='spider')v8Real('spider',h,fl.firing,'effect');`);
 fix('if (ydCanRing(it,tgt)) ydRaiseAlarm(r, tgt, 8, 1, it);',"if (ydCanRing(it,tgt)){ydRaiseAlarm(r,tgt,8,1,it);v8Real('bellkeeper',tgt,it,'effect')}");
 after("h.lootMemo.set(k, { go, t: fl.time });",`if(go&&it.type==='loot3')h.relicRoom399=roomOf(it.x,it.y);`);
 before("h.fled = true; h.bubble = null; fl.stats.escaped++;",`if(!h.crystal){const old=v8Book().heroes[h.id];if(old?.veil){v8Once(107,h.id);if(old.howl)v8Once(136,h.id)}}`);
};




