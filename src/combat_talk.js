  // Keep the fight running. Contact comes from damage resolution, never from
  // a room scan. The response belongs to that same opponent even in a crowd.
  function ydContact38(m,h,s){
    if(!h||!HEROES[h.type]||byId(h.id)!==h)return;
    s.contactId=h.id;s.contactAt=fl.time;
  }
  function ydCombatPair38(m,h){
    if(!h||denOff(m)||m.disabled||m.down||m.hp<=0||hiddenAmbush(m)||h.hp<=0||h.dead||h.fled||h.gone||
       h.fleeing||caged(h)||hushAt(h)||isRt(roomOf(m.x,m.y),'hush')||
       h.stunUntil>fl.time||m.stunUntil>fl.time)return false;
    return ydLocal38(m,h)&&Math.hypot((m.gx??m.x+.5)-h.tx-.5,(m.gy??m.y+.5)-h.ty-.5)<7;
  }
  function ydCombatPick38(m,h,t){
    ydReadPlaybill38();
    const random=ydDayRandom([run.wave,m.denId,h.id,fl.stats.combatOpen38||0,Math.floor(fl.time)].join('/'));
    let best=null,low=Infinity;
    function pool(topic,weight){
      const rows=ydCombatLines38[topic]||[];
      for(const row of rows){
        const {key,lines}=row,roll=random();
        if(run.combatPast38?.[key]>0||run.combatNow38?.[key])continue;
        if(lines.some(x=>run.spoken38?.includes(x)))continue;
        // A fresh pair always beats a previously heard one. Break ties with a
        // seeded draw independent of pathfinding, loot and combat rolls.
        const cost=(run.exposure38?.[key]||0)+(ydLastPlayed38(key)<80?.45:0)+
          (1-Math.pow(roll,rows.length/weight));
        if(cost<low){best=row;low=cost}
      }
    }
    pool('mob.'+m.type,7);
    // Establish the speaker's own voice before moving to shared topics.
    if(best&&!fl.stats.combatOpen38)return best;
    // Keep distinct non-human speech even when the usual pool runs dry.
    if(['hound','zombie','rats','bats'].includes(m.type))return best;
    pool('class.'+h.type,2);
    pool('common',.65);
    const allies=alive().filter(a=>a!==h&&a.room===h.room);
    const events={alone:!allies.length,crowd:allies.length>=2,fresh:h.hp>=h.max*.95&&m.hp>=m.max*.85,wound:h.hp<h.max*.45,fear:h.fear>h.courage*.45,last:m.hp<m.max*.35,
      rematch:t.oldHurt?.includes(denHeroName(h)),gold:h.gold>0,tired:h.winded,
      outnumbered:alive().some(a=>a!==h&&a.state==='fight'&&a.foe===m),
      poison:statusOn(h,'poison'),fire:statusOn(h,'burn'),shield:h.shield>0,
      heart:h.crystal,veteran:m.history38?.length};
    for(const [id,yes] of Object.entries(events))if(yes)pool('event.'+id,id==='heart'||id==='rematch'?8:2);
    return best;
  }
  function ydCombatTalk38(){
    if(run.tutorial||fl.ending!=null||fl.phase!=='raid'){fl.banter38=null;return}
    const now=fl.time,s=fl.banter38;
    const busy=a=>a.bubble?.until>now&&a.bubble.prio>=3;
    if(s){
      if(now<s.next)return;
      fl.banter38=null;
      const {a:m,b:h}=s,t=m.watch38;
      if(!ydCombatPair38(m,h)||busy(h)||![...fl.items.values()].includes(m)||
         !(h.state==='fight'&&h.foe===m||t?.contactId===h.id&&now-t.contactAt<1.6))return;
      ydSpeak38(s);
      h.bubble.combat38=true;
      fl.stats.combatReplies38=(fl.stats.combatReplies38||0)+1;
      return;
    }
    if(now<fl.banterAt38||now<fl.banterCheck38||fl.scene38?.major)return;
    fl.banterCheck38=now+.14;
    if((fl.party.queueSay||[]).some(q=>q.cv&&q.at<now+1))return;
    for(const m of fl.items.values()){
      const t=m.watch38;
      if(!t||t.wave!==run.wave||t.contactAt==null||now-t.contactAt>.65||now<t.banterUntil||busy(m))continue;
      const h=byId(t.contactId);
      if(!ydCombatPair38(m,h)||busy(h)||now<h.banterUntil38)continue;
      const scene=fl.scene38;
      if(scene&&[scene.a,scene.b].some(a=>a===m||a===h))continue;
      const row=ydCombatPick38(m,h,t);
      if(!row){t.banterUntil=now+3;continue}
      const talk=fl.banter38={a:m,b:h,kind:'mixed',key:row.key,i:0,lines:row.lines.slice(),
        title:m.denName+' · '+denHeroName(h),icon:'⚔'};
      (run.seen38||={})[row.key]=run.wave;
      // Even if combat cuts off the reply, the player heard the opener.
      ydArchiveScene38(talk);talk.archived38=true;
      (run.combatNow38||={})[row.key]=4;
      ydSpeak38(talk);
      m.bubble.combat38=true;
      talk.next=now+.72;
      t.banterUntil=now+13;h.banterUntil38=now+10;fl.banterAt38=now+6.5;
      fl.stats.combatOpen38=(fl.stats.combatOpen38||0)+1;
      return;
    }
  }
