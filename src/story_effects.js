  // Counters come from recomputeMods, so fusion, frames and selling affect
  // future triggers. No active effects or cooldowns carry into another wave.
  // Each receiver clamps its own domain (credibility, health, time, etc.).
  // A fused card, frames and a base copy all contribute to the raw effect.
  const ydStoryLevel38=id=>ydCard38(id);
  function ydStoryOrders38(crew){
    const p=run.plan38,P=fl.party;
    if(run.wave<2||p?.step!==run.wave||!crew.length)return;
    const delay=ydStoryLevel38('order3'),seal=p.last===run.wave&&ydStoryLevel38('order4'),
      march=p.adjust&&ydStoryLevel38('order5'),bell=ydStoryLevel38('order6');
    if(!(delay&&!P.late38||seal&&!P.sealed38||march&&(P.march38||0)<3||bell&&!P.bell38))return;
    for(const h of crew){
      if(fl.rooms[h.room]?.kind!=='room')continue;
      if(delay&&!P.late38){P.late38=true;setStatus(h,'slow',2*delay)}
      if(seal&&h.entry?.agent38&&!P.sealed38){P.sealed38=true;setStatus(h,'marked',8*seal)}
      if(march&&!h.marched38&&(P.march38||0)<3){
        h.marched38=true;P.march38=(P.march38||0)+1;h.stamina=Math.max(0,h.stamina-7*march);
      }
      if(bell&&!P.bell38){
        const mate=crew.find(o=>o!==h&&o.room===h.room);
        if(mate){P.bell38=true;addFear(h,5*bell,'bell');addFear(mate,5*bell,'bell')}
      }
    }
  }
  function ydStoryReport38(entries){
    const blur=ydStoryLevel38('rumor3'),lie=ydStoryLevel38('rumor4'),count=ydStoryLevel38('rumor6');
    if(!blur&&!lie&&!count)return;
    for(const r of entries){
      if(r.false){
        if(lie)r.trust=Math.min(100,r.trust+16*lie);
      }else if(MONSTERS[r.type]){
        if(count&&r.n>1)r.n=Math.max(1,r.n-Math.round(count));
      }else if(blur&&TRAPS[r.type])r.trust=Math.max(5,r.trust-14*blur);
    }
  }
  function ydStoryLie38(h){
    const time=ydStoryLevel38('rumor5');
    if(!time||fl.party.wrongTurn38)return;
    fl.party.wrongTurn38=true;
    h.noItemUntil=Math.max(h.noItemUntil||0,fl.time+5*time);
  }
  function ydStoryGoal38(g,h){
    // Mission dialogue can push g.work back to zero. Trigger only once.
    if(run.wave<2||g.id==='veteran'||g.workStarted38)return;
    const lock=ydStoryLevel38('goal3'),weight=ydStoryLevel38('goal4'),
      alone=ydStoryLevel38('goal5'),reset=ydStoryLevel38('goal6');
    if(!lock&&!weight&&!alone&&!reset)return;
    g.workStarted38=true;
    if(lock)h.noItemUntil=Math.max(h.noItemUntil||0,fl.time+4*lock);
    if(weight)h.stamina=Math.max(0,h.stamina-10*weight);
    if(alone&&!alive().some(o=>o!==h&&o.room===h.room))addFear(h,10*alone);
    if(reset)for(const m of fl.items.values()){
      if(m.cd>0&&!m.disabled&&TRAPS[m.type]&&slotRoom(m.type,m.x,m.y)===h.room)m.cd=Math.max(0,m.cd-2*reset);
    }
  }
  function ydStoryVeteran38(m,h,s){
    if(run.wave<2||m.temp)return;
    const old=m.history38?.length;
    if(!s.firstBlow38){
      s.firstBlow38=true;
      const focus=old&&ydStoryLevel38('veteran3'),cover=old&&ydStoryLevel38('veteran4'),
        weight=m.fame>=3&&ydStoryLevel38('veteran5');
      if(focus){s.mark=h.id;s.focus=Math.max(s.focus||0,fl.time+4*focus)}
      if(cover)s.cover=Math.max(s.cover||0,fl.time+5*cover);
      if(weight)h.stamina=Math.max(0,h.stamina-6*weight);
    }
    if(old&&h.crystal&&!s.oath38){
      const slow=ydStoryLevel38('veteran6');
      if(slow){s.oath38=true;setStatus(h,'slow',2*slow)}
    }
  }
  function ydStoryDig38(h,site){
    // ydSiteTick38 calls this once for each new visitor. The visitors list
    // resets with the wave and records distinct heroes in arrival order.
    if(run.wave<2||site.buried)return;
    const n=site.visitors.length;
    if(n===1){
      site.firstAt38=fl.time;site.mage38=false;
      const wet=ydStoryLevel38('find4'),dust=ydStoryLevel38('find8');
      if(wet)setStatus(h,'wet',6*wet);
      if(dust){h.blindUntil=Math.max(h.blindUntil||0,fl.time+3*dust);h.needPlan=true}
    }else if(n===2){
      const mark=ydStoryLevel38('find5'),echo=ydStoryLevel38('find9');
      if(mark)setStatus(h,'marked',6*mark);
      if(echo&&fl.time-site.firstAt38<=4)addFear(h,9*echo);
    }
    const silt=h.gold>0&&ydStoryLevel38('find6'),drain=h.manaMax&&!site.mage38&&ydStoryLevel38('find7');
    if(silt)h.stamina=Math.max(0,h.stamina-8*silt);
    if(drain){site.mage38=true;h.mana=Math.max(0,h.mana-9*drain)}
  }
