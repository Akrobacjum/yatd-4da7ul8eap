  // Short, silent exchanges between two guards in earshot. Actors keep
  // attacking and patrolling. A handoff is never a substitute for combat.
  function ydHandoff38(a,near,group,guests){
    if(run.wave<2||run.tutorial||!near.length||fl.time<3||fl.shiftAt38>fl.time||fl.scene38?.major)return;
    const t=a.watch38;
    if(t.handoffAt>fl.time||fl.scene38?.a===a||fl.scene38?.b===a||a.gesture38?.until>fl.time)return;
    const b=near.find(m=>m!==fl.scene38?.a&&m!==fl.scene38?.b&&!(m.watch38?.handoffAt>fl.time)&&!(m.gesture38?.until>fl.time));
    if(!b)return;
    const u=denShift(b),bond=denAffinity(a,b),trait=denNature(a),want=denMotive(a);
    const now=fl.time,target=group.find(h=>h.foe===a)||guests.find(h=>!h.gone&&!h.dead&&!h.crystal);
    const close=Math.hypot(a.x-b.x,a.y-b.y)<4;
    const same=roomOf(a.x,a.y)===roomOf(b.x,b.y);
    const weary=b.mood.fatigue>9||b.hp<b.max*.6,competitive=bond<0||['proud','vain','spiteful'].includes(trait);
    let id,icon,reply;
    const tried=kind=>t.handoffs?.includes(kind+':'+b.denId);
    if(target&&a.den.promise===b.denId&&!tried('debt')){
      id='debt';icon='🤝';reply='♥';delete a.den.promise;
      u.cover=now+2.5;t.sulk=now+2.5;denRelate(b,a,2);
    }else if(target&&competitive&&!tried('race')){
      id='race';icon='⚔';reply='!';t.raceWith=b.denId;t.raceAt=t.scares-u.scares;
      t.mark=target.id;t.focus=now+2;t.sulk=now+4;
    }else if(target&&u.raceWith===a.denId&&u.raceAt!==u.scares-t.scares){
      id='score';icon=u.scares-t.scares>u.raceAt?'☁':'♥';reply='⚔';
      u.raceWith=0;denRelate(a,b,-1);a.mood.pride+=icon==='♥'?6:0;
    }else if(target&&!same&&!tried('signal')){
      id='signal';icon='!';reply='?';u.mark=target.id;u.focus=now+3;u.sulk=now+5;
      if(denNature(b)==='careful'||bond>0)denCall(b,target,2);
    }else if(close&&weary&&!tried('relief')&&bond>=0){
      id='relief';icon='+';reply='♥';b.mood.fatigue=Math.max(0,b.mood.fatigue-12);a.mood.fatigue+=8;
      denRelate(b,a,1);u.cover=now+2;t.sulk=now+2;
    }else if(!group.length&&same&&!tried('post')&&denStep(a,b)){
      id='post';icon='🤝';reply='!';a.mood.fatigue+=6;b.mood.fatigue=Math.max(0,b.mood.fatigue-6);
      if(!competitive)a.den.promise=b.denId;
    }else if((trait==='caring'||want==='friend'||want==='peace')&&!tried('truce')){
      id='truce';icon='♥';reply=bond<0?'?':'🤝';b.mood.anger=Math.max(0,b.mood.anger-8);denRelate(b,a,1);
    }else if(target&&close&&!tried('bait')){
      id='bait';icon='?';reply='!';u.mark=target.id;u.focus=now+2;t.sulk=now+2;
      if(denNature(b)==='greedy')u.snatch=true;
    }else if(!tried('pledge')){
      id='pledge';icon=competitive?'⚔':'🤝';reply=bond<0?'☁':'!';
      if(competitive){denRelate(b,a,-1);b.mood.anger+=5}
      else {a.den.promise=b.denId;denRelate(b,a,1)}
    }else return;
    (t.handoffs||=[]).push(id+':'+b.denId);
    t.handoffAt=now+8;u.handoffAt=now+5;fl.shiftAt38=now+3.8;
    ydGesture38(a,icon,b);ydGesture38(b,reply,a);
    denCount('handoff38');denCount('handoff_'+id);
  }
