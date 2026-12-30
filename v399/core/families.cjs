
'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=({put,get,set,before,after,once})=>{
 before("  function step(dt) {",fs.readFileSync(path.join(__dirname,'reactions.js'),'utf8'));
 put('SURPLUS_STEP = 5, SURPLUS_SHARE = .9','SURPLUS_STEP = 3, SURPLUS_SHARE = .9');
 // Reapplying the call while active kept pushing its end forward and
 // prevented the hero's existing six seconds of immunity from starting.
 // Choose the next eligible hero before casting. Keep the guard at the
 // status entry point too, so another cast cannot extend the same call.
 put("const tgt = list.filter(h => (h.type !== 'paladin' || !ydNcOath(h.room)) && !h.boss)",
     "const tgt = list.filter(h => (h.type !== 'paladin' || !ydNcOath(h.room)) && !h.boss && (legacyRun399||(!(h.seduceUntil>fl.time)&&!(h.seduceImm>fl.time)&&!h.fleeing)))");
 put("if (k === 'seduced' && h.type === 'paladin'",`if(!legacyRun399&&k==='seduced'&&h.fleeing)return false;
    if (k === 'seduced' && h.type === 'paladin'`);
 put("case 'seduced': if ((h.seduceImm || -1) > t)", "case 'seduced': if ((!legacyRun399&&had)||(h.seduceImm || -1) > t)");
 put('if (t3(it)) tgt.courage *= 0.8;',`if(t3(it)&&tgt.kissed399!==run.wave){tgt.kissed399=run.wave;tgt.courage*=.8;}`);
 set(require('./recipes/patch.cjs')(get(),once));
 after('h.hp -= rest;'," if(real>0&&(kind==='monster'||kind==='trap'))markFamily399(h,src?.type);");
 after('ydRaidFear(h, amt, attr, src);','if(amt>0)markFamily399(h,src?.type||attr);');
 before('m.hp -= dmg; ydMonsterHit(m, dmg, by);','counter399(m,by,dmg);');
 before('    gameLaterRun();   // 1.26','    applyFamily399();\n');
 after("h,0,it.type); fl.stats.loot++;","if(!it.dropped)h.simStole=h.room;");
 put("if(a.simStole===a.room)","if(a.simStole!=null&&a.simStole===a.room)");
 put("const h=s.queued;s.queued=null;",`let h=s.queued;s.queued=null;if(id==='homunculus'){let f=fl.heroes.find(o=>shatterable(o)&&can(m,o,range));if(f&&f!==h)h=f}`);
 put("for (const o of nearby) if (!struck.has(o) && statusOn(o, 'wet')) jump(o, 1);",`it.arc399=false;for(const o of nearby)if(!struck.has(o)&&statusOn(o,'wet')){it.arc399=true;jump(o,1)}`);
 put('o.ncQ = (o.ncQ || 0) + 1;',`o.ncQ=Math.min(n,(o.ncQ||0)+(it.type==='bolt'&&it.arc399?2:1));`);
 put("if (m.type === 'ogre' || DRIFT[m.type] || m.hp > m.max / 2 || !by || dmg <= 0) return dmg;",`const ward=FAMILY_OF[m.type]==='green';
    if(m.type==='ogre'||DRIFT[m.type]||(!ward&&m.hp>m.max/2)||!by||dmg<=0)return dmg;`);
 put('cheb(m.x, m.y, g.x, g.y) > 1 ||','cheb(m.x, m.y, g.x, g.y) > (ward?2:1) ||');
 before('if(od<=2&&od<d){receiver=o;d=od}',`if(!bb&&((o.sBeat399?.end>now)||(!fl.heroes.some(h=>live397(h)&&close(o,h))&&!(o.type==='archer'&&archerTarget(o,mRoom(o))))))continue;
        `);
 put('for (let k = 0; k < (t3(it) ? 2 : 1) && tgt.inv.length; k++) impSteal(it, tgt);',`const has=tgt.inv.length;for (let k = 0; k < (t3(it) ? 2 : 1) && tgt.inv.length; k++) impSteal(it, tgt);
 if(has>tgt.inv.length&&it.lvl<3&&it.rob399!==run.wave&&[...fl.items.values()].some(t=>t.type==='siren'&&!t.down&&t.hp>0&&roomOf(t.x,t.y)===roomOf(it.x,it.y))){it.rob399=run.wave;setStatus(tgt,'marked',4,'imp')}`);
 put("const r = roomOf(it.x, it.y), tgt = alive().filter(h => h.room === r && !h.gone).sort((a, b) => b.fear / b.courage - a.fear / a.courage)[0];",`const r=roomOf(it.x,it.y), tgt=alive().filter(h=>h.room===r&&!h.gone).sort((a,b)=>Number(!!statusOn(b,'seduced'))-Number(!!statusOn(a,'seduced'))||b.fear/b.courage-a.fear/a.courage)[0];
 const bite=tgt&&statusOn(tgt,'seduced')&&!tgt.fleeing&&!panicking(tgt)&&it.bite399!==run.wave;if(bite)it.bite399=run.wave;`);
 put('pw * houndK(it, tgt), actSrc(it.type)','pw * houndK(it, tgt)*(bite?2:1), actSrc(it.type)');
 put("function simRoomActive399(h,key){c399.active(h,key)}","function simRoomActive399(h,key){c399.active(h,key);if(typeof v8Event==='function')v8Event('r_'+key,h,null,'climate',1,{room:h.room})}");
 after("rec.traits++;",`if(typeof v8Event==='function')v8Event('k_'+KIND_OF[it.type],null,it,'room',1,{room:slotRoom(it.type,it.x,it.y)});`);
 put("it.cd=cd[k]*cdBase/ITEMS[it.type].cd;it.anim=.4;","arm398(it).cd=cd[k]*cdBase/ITEMS[it.type].cd;it.anim=.4;");
 after("function strike(m,h,dmg,kind){","arm398(m).anim=.35;tacticalCue(m,'strike',.35);");
};
