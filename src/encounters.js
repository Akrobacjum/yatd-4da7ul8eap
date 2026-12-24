  // Short, interruptible encounters. Their clocks, costs and outcomes are part
  // of the checkpoint graph, never callbacks tied to the rendering framerate.
  const ydWalking = h=>!h.dead&&!h.fled&&!h.gone&&!h.crystal&&!h.fleeing&&!h.lost&&
    !h.dream&&!h.sliding&&!panicking(h)&&!rooted(h)&&!caged(h);
  const ydCanThrow = h=>ydWalking(h)&&!h.winded&&canUseBelt(h)&&
    (h.state==='walk'||h.state==='fight')&&!(h.cueUntil>fl.time&&h.actionCue!=='strike');
  function ydRouteRisk(h) {
    return h.ydWayUntil>fl.time?(h.ydWrongWay?1.35:.55):1;
  }
  function ydMealPower(m) {
    const s=fl.ydEncounters;
    return s?.wave===run.wave && s.fed===m && s.mealEnd>fl.time ? .35 : 1;
  }
  function ydCountEncounter(id,h) {
    fl.stats[id]=(fl.stats[id]||0)+1;
    tl('scene',id,h.id);
  }
  function ydThrowTo(s,kind,from,to) {
    const p=heroPos(from);
    s.flight={kind,from,to,x:p.x,y:p.y,t:fl.time,dur:.56,wind:.55*.45,hit:false};
    tacticalCue(from,'throw',.55);from.cueItem=kind;
    s.nextAct=fl.time+1.85;
    if(kind!=='coin')from.nextSupply=fl.time+3;
  }
  function ydLandThrow(s,f) {
    f.hit=true;
    const target=f.to;
    if(f.kind==='wrench')return ydLandTool(f);
    if(f.kind==='tonic') {
      if(target.dead||target.gone||target.fled)return;
      f.landed=true;
      setStatus(target,'wet',3.5);
      tacticalCue(target,'block',.46);
      floatHero(target,L('Mokro!','Soaked!'),'#9adcf4',14,-.94);
      ydCountEncounter('tonicSplashes',f.from);
      return;
    }
    if(fl.items.get(key(target.x,target.y))!==target||target.disabled)return;
    if(f.kind==='ration') {
      if(target.hp<=0)return;
      s.fed=target;
      s.mealEnd=fl.time+1.1;
      const heal=Math.min(6,target.max*.05),split=ydShareMeal(s,target,f.from,heal);
      target.hp=Math.min(target.max,target.hp+heal-split);
      f.split=!!split;
      if(!split)tacticalCue(target,'eat',1.1);
      floatTile(target.x,target.y,L('Mniam!','Yum!'),'#ffcf89',14,-1.2);
      ydCountEncounter('monsterMeals',f.from);
    } else if(target.cd>0) {
      // Only a spent mechanism. A coin can never cancel a skill check.
      target.cd+=1.35;
      fl.threatDirty=true;
      floatTile(target.x,target.y,L('Zacięcie +1,35 s','Jammed +1.35 s'),'#ffe4a0',13,-1);
      ydCountEncounter('coinJams',f.from);
    }
    f.landed=true;
  }
  // 0.36.0 (Dawid: every event far more often): what used to happen once a raid may come back a few times.
  const ydUsed=(s,k,max)=>(+s[k]||0)>=max;
  const ydUse=(s,k)=>{s[k]=(+s[k]||0)+1};
  function ydProvisions(s,heroes) {
    const now=fl.time;
    // A companion sacrifices their own tonic. The wet survivor is now a
    // better lightning target, so the rescue can backfire.
    if(!ydUsed(s,'splashed',3))for(const h of heroes) {
      if(h.gone||!(h.burnUntil>=now+1.05)||h.burnBy==='spikes'||h.room<0)continue;
      const friend=heroes.find(a=>a!==h && a.tonics>0 && a.mana>a.manaMax*.3 &&
        a.room===h.room && ydCanThrow(a) && hdist(a,h)<2.9);
      if(!friend)continue;
      friend.tonics--;
      ydUse(s,'splashed');
      ydThrowTo(s,'tonic',friend,h);
      say(friend,L('To był ostatni tonik!','That was my last tonic!'),3,1.8);
      return;
    }
    if(!s.mealTried&&!s.saved&&!s.share)for(const h of heroes) {
      const m=h.foe;
      if(h.state!=='fight'||!(h.rations>0)||!m||m.hp<=0||
        !YD_EATERS.has(m.type)||hiddenAmbush(m)||
        !(m.hp<m.max||h.hp<h.max)||!ydCanThrow(h))continue;
      h.rations--;
      // up to three bribes in a raid, two while a goblin still has to share
      s.meals=(s.meals||0)+1;
      s.mealTried=s.meals>2;
      ydThrowTo(s,'ration',h,m);
      say(h,L('Zjedz to. Mnie potem.','Eat this. Me later.'),3,1.8);
      return;
    }
    // A thief or a wounded adventurer may wedge a real coin in the reset
    // catch. A greedy one would rather risk another volley.
    if(!ydUsed(s,'jammed',3)&&now>=(s.nextJam||0))for(const h of heroes) {
      if(!(h.gold>0)||h.trait==='greedy'||h.room<0||!ydCanThrow(h)||
        !(h.type==='thief'||h.hp<h.max*.95))continue;
      for(const it of fl.items.values()) {
        if(!it.detected||it.disabled||it.cd<1||!['spikes','arrows','gate','pendulum'].includes(it.type)||
          slotRoom(it.type,it.x,it.y)!==h.room||Math.hypot(it.x-h.tx,it.y-h.ty)>2.35)continue;
        h.gold--;
        ydUse(s,'jammed');s.nextJam=now+12;
        ydThrowTo(s,'coin',h,it);
        say(h,L('Grosz za święty spokój.','A penny for some peace.'),3,1.8);
        return;
      }
    }
  }
  function ydChalk(s,heroes) {
    const t=fl.time;
    let a=s.mark;
    if(a&&t-a.t>=6.5){s.mark=null;a=null}
    if(!a) {
      if(s.rooms.length>=3 || heroes.length<2 || t<s.nextMark || t<s.nextAct)return;
      const h=heroes.find(h=>h.room>=0&&!s.rooms.includes(h.room)&&h.stamina>20&&
        h.nx!==null&&h.state==='walk'&&h.cueUntil<=t&&ydWalking(h)&&
        !fl.items.has(key(h.x,h.y))&&roomOf(h.x,h.y)===h.room);
      if(!h)return;
      s.mark={x:h.x+.5,y:h.y+.5,dx:h.x-h.nx,dy:h.y-h.ny,room:h.room,t,author:h.id,read:[]};
      s.rooms.push(h.room);
      s.nextMark=t+10;
      s.nextAct=t+.6;
      spendStamina(h,3,'work');
      if(s.rooms.length===1)say(h,L('Tędy wracamy. Oby.','Our way back. I hope.'),2,1.6);
      ydCountEncounter('chalkTrails',h);
      return;
    }
    if(t-a.t<.46)return;
    // An exposed goblin can alter the chalk trail from the same room. Hidden
    // ambushers are never revealed by an early gesture or by a chalk mark.
    if(!a.forged && t-a.t<3)for(const m of fl.items.values()) {
      if(!['goblin','sapper','warlord','archer','shaman','imp','hoarder'].includes(m.type)||m.hp<=0||m.disabled||
        roomOf(m.x,m.y)!==a.room||Math.hypot(m.x+.5-a.x,m.y+.5-a.y)>6||
        hiddenAmbush(m)||ydMealPower(m)<1||m.cueUntil>t)continue;
      a.forged=t;
      a.trickster=m;
      tacticalCue(m,'cast',.65);
      floatTile(m.x,m.y,L('Hi hi! Nie tędy!','Hee hee! Wrong way!'),'#dc8564',13,-.9);
      ydCountEncounter('forgedTrails',{id:a.author});
      break;
    }
    if(a.forged&&t-a.forged<.4)return;
    for(const h of heroes) {
      if(h.room!==a.room||h.gone||h.id===a.author||a.read.includes(h.id)||h.state!=='walk')continue;
      const p=heroPos(h);
      if(Math.hypot(a.x-p.x,a.y-p.y)>1.65)continue;
      a.read.push(h.id);
      h.ydWayUntil=t+5.5;
      h.ydWrongWay=!!a.forged;
      if(a.forged) {
        if(!a.fooled)say(h,L('Były dwie kreski czy trzy?!','Was that two marks or three?!'),3,1.8);
        a.fooled=true;
        addFear(h,4,a.trickster.type);
        ydCountEncounter('misreadTrails',h);
      } else {
        h.ydWayRead=t;
        ydCountEncounter('readTrails',h);
      }
    }
  }
  // Toolbox duels share the disarm timer. Never undo a completed disarm,
  // trigger a trap, or interfere with a manual skill check.
  const ydOnBoard = m=>m && fl.items.get(key(m.x,m.y))===m &&
    !m.disabled&&!m.down&&!m.walking&&!m.broken;
  const ydAlertMonster = m=>ydOnBoard(m)&&m.hp>0&&!hiddenAmbush(m)&&ydMealPower(m)===1;
  function ydDisarming(h,it) {
    return h.state==='disarm'&&h.intent==='disarm'&&h.item===it&&ydWalking(h)&&
      h.timer>0&&ydOnBoard(it)&&it.detected&&WINDABLE[it.type];
  }
  function ydThrowTool(s,heroes) {
    if(ydUsed(s,'toolThrown',3)||fl.time<(s.nextTool||0))return;
    for(const h of heroes) {
      const it=h.item;
      if(h.room<0||h.timer<.82||!ydDisarming(h,it))continue;
      for(const m of fl.items.values()) {
        if(!['goblin','sapper','imp'].includes(m.type)||roomOf(m.x,m.y)!==h.room||
          Math.hypot(m.x-it.x,m.y-it.y)>6||!ydAlertMonster(m)||m.cueUntil>fl.time)continue;
        ydUse(s,'toolThrown');s.nextTool=fl.time+10;
        s.flight={kind:'wrench',from:m,to:h,it,x:m.x+.5,y:m.y+.5,t:fl.time,dur:.76,wind:.58*.45,hit:false};
        tacticalCue(m,'throw',.58);m.cueItem='wrench';
        s.nextAct=fl.time+1.85;
        return;
      }
    }
  }
  function ydLandTool(f) {
    const h=f.to;
    if(!ydDisarming(h,f.it))return;
    // A close escort can still step between the flying tool and the thief.
    const guard=alive().find(o=>o!==h&&o.room===h.room&&
      (o.type==='warrior'||o.type==='paladin'||o.trait==='loyal')&&
      ['walk','fight','talk'].includes(o.state)&&ydWalking(o)&&!o.winded&&o.stamina>=5&&
      hdist(o,h)<=2.8);
    if(guard&&spendStamina(guard,5,'block')) {
      f.blockedBy=guard;
      floatHero(guard,L('Odbicie!','Parried!'),'#b4e9f8',14,-.94);
      ydCountEncounter('toolParries',guard);
    } else {
      h.timer+=.48;
      h.dur+=.48;
      tacticalCue(h,'block',.44);
      floatHero(h,L('Rozbrajanie +0,48 s','Disarm +0.48 s'),'#ffcb8a',13,-.94);
      ydCountEncounter('toolHits',h);
    }
    f.landed=true;
  }
  // An ordinary search has already cost 1.5–3 s. Salvage one clean strip of
  // cloth per party. A trapped piece of furniture never gives cloth as well.
  function ydSalvage(h,lk) {
    const s=fl.ydEncounters,o=fl.objects.get(key(lk.x,lk.y));
    if(!s||s.wave!==run.wave||s.cloth&&(!s.usedCloth||s.patch||s.cloths>=3)||!o||o.kind!==lk.sub||
      fl.items.has(key(lk.x,lk.y))||!ydWalking(h))return;
    s.cloth=h;s.usedCloth=false;ydUse(s,'cloths');
    tacticalCue(h,'help',.55);
    floatHero(h,L('+1 bandaż','+1 bandage'),'#f7e8ba',13,-.94);
    ydCountEncounter('clothFound',h);
  }
  function ydPatchPossible(h,o) {
    return ydWalking(h)&&!h.winded&&h.state==='walk'&&h.room>=0&&o.room===h.room&&
      !o.gone&&!o.dead&&!o.fled&&!caged(o)&&hdist(h,o)<=3&&statusOn(o,'bleed');
  }
  function ydStartPatch(s,heroes) {
    const h=s.cloth;
    if(!h||s.usedCloth||!ydCanThrow(h)||h.stamina<4)return;
    const o=heroes.filter(o=>o.bleedUntil>fl.time+.95&&ydPatchPossible(h,o))
      .sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
    if(!o||!spendStamina(h,4))return;
    s.patch={from:h,to:o,t:fl.time,dur:.85};
    s.usedCloth=true;
    s.nextAct=fl.time+1.85;
    tacticalCue(h,'bandage',.85);
  }
  function ydPatchTick(s,a) {
    if(!a.hit) {
      if(!ydPatchPossible(a.from,a.to)) {
        s.patch=null;
        if(a.from.actionCue==='bandage')a.from.cueUntil=fl.time;
        return;
      }
      if(fl.time-a.t<a.dur)return;
      a.hit=true;
      a.to.bleedUntil=Math.max(fl.time,a.to.bleedUntil-1.5);
      floatHero(a.to,L('Opatrunek','Patched up'),'#c8edcd',14,-.94);
      ydCountEncounter('clothUsed',a.from);
    }
    if(fl.time-a.t>a.dur+.56)s.patch=null;
  }
  // A goblin splits a bribe with its most wounded neighbour. The original
  // healing budget is divided, never duplicated. A downed ally cannot revive.
  // 0.36.0: anyone with a mouth who is hurt, anywhere in the room
  // (it was a goblin, hound, ogre or rats right beside him, badly hurt).
  const YD_EATERS=new Set(['goblin','hound','ogre','rats','archer','shaman','warlord','sapper','imp','hoarder','bridgetroll','jailer']);
  function ydHungryBuddy(m) {
    let buddy=null;
    for(const n of fl.items.values()) {
      if(n===m||!YD_EATERS.has(n.type)||
          roomOf(n.x,n.y)!==roomOf(m.x,m.y)||
          !ydAlertMonster(n)||n.hp>n.max-1)continue;
      if(!buddy||n.hp/n.max<buddy.hp/buddy.max)buddy=n;
    }
    return buddy;
  }
  // Nobody hurt beside him yet: he keeps half of it and
  // tosses it to the first neighbour who gets hurt.
  function ydShareMeal(s,m,h,heal) {
    if(m.type!=='goblin')return 0;
    const buddy=ydHungryBuddy(m);
    if(!buddy) {
      if(![...fl.items.values()].some(n=>n!==m&&YD_EATERS.has(n.type)&&n.hp>0&&
        roomOf(n.x,n.y)===roomOf(m.x,m.y)))return 0;
      s.saved={from:m,hero:h,heal:heal/2};
      return heal/2;
    }
    ydTossHalf(s,m,buddy,h,heal/2);
    return heal/2;
  }
  function ydSavedTick(s) {
    const a=s.saved,m=a.from;
    if(!ydOnBoard(m)||m.hp<=0){s.saved=null;return}
    if(m.hp<m.max*.4) {   // now he needs it more himself
      s.saved=null;
      m.hp=Math.min(m.max,m.hp+a.heal);
      return;
    }
    if(!ydAlertMonster(m)||m.cueUntil>fl.time)return;
    const buddy=ydHungryBuddy(m);
    if(!buddy)return;
    s.saved=null;
    ydTossHalf(s,m,buddy,a.hero,a.heal);
  }
  function ydTossHalf(s,m,buddy,h,heal) {
    s.share={kind:'ration',from:m,to:buddy,hero:h,x:m.x+.5,y:m.y+.5,
      t:fl.time,dur:.72,wind:.54*.45,heal,hit:false};
    tacticalCue(m,'throw',.54);
    m.cueItem='ration';
  }
  function ydShareTick(s,a) {
    const t=fl.time-a.t;
    if(!a.hit) {
      if(t<a.wind&&!ydOnBoard(a.from)){s.share=null;return}
      if(t<a.dur)return;
      a.hit=true;
      if(!ydAlertMonster(a.to))return;
      a.landed=true;
      a.to.hp=Math.min(a.to.max,a.to.hp+a.heal);
      tacticalCue(a.to,'eat',.5);
      floatTile(a.to.x,a.to.y,L('Po połowie!','Half each!'),'#ffce94',13,-1);
      ydCountEncounter('sharedMeals',a.hero);
    }
    if(t>a.dur+.75)s.share=null;
  }
  // The target stays mobile. A hold, panic, silence or a broken formation
  // can interrupt the cast. Pay once on wind-up, never again on resume.
  function ydVowRange(a) {
    const {from,to,song}=a;
    return ydWalking(from)&&!statusOn(from,'seduced')&&!to.dead&&!to.fled&&!to.gone&&
      from.room>=0&&from.room===to.room&&hdist(from,to)<=4.5&&
      (song ? statusOn(to,'seduced')&&canHear(to,from)&&!inB('howl',from.room)
            : statusOn(to,'marked')&&!statusOn(from,'marked'));
  }
  function ydStartVow(s,heroes) {
    if(s.vow||ydUsed(s,'sang',2)&&ydUsed(s,'swore',2))return;
    for(const from of heroes) {
      const song=from.type==='bard';
      if(song ? ydUsed(s,'sang',2) : from.type!=='paladin'||ydUsed(s,'swore',2))continue;
      if(!ydCanThrow(from)||from.mana<(song?12:8))continue;
      const to=heroes.find(o=>o!==from&&
        (song?o.seduceUntil:o.markUntil)>fl.time+.8&&ydVowRange({from,to:o,song}));
      if(!to||!spendMana(from,song?12:8,song?'rally':'help'))continue;
      ydUse(s,song?'sang':'swore');
      s.vow={from,to,song,t:fl.time,dur:.72};
      s.nextAct=fl.time+1.85;
      if(song)heroFx('notes',from,{col:'#85d9c7'});
      else tacticalCue(to,'block',.52);
      return;
    }
  }
  function ydVowTick(s) {
    const a=s.vow,{from,to,song}=a;
    if(!ydVowRange(a)){s.vow=null;return}
    if(fl.time<a.t+a.dur)return;
    s.vow=null;
    if(song) {
      clearStatus(to,'seduced');
      to.seduceImm=fl.time+6;
      to.needPlan=true;
      floatHero(to,L('Kontrpieśń!','Countersong!'),'#85d9c7',13,-1);
      ydCountEncounter('counterSongs',from);
    } else {
      setStatus(from,'marked',to.markUntil-fl.time);
      clearStatus(to,'marked');
      tacticalCue(from,'block',.52);
      floatHero(from,L('Biorę znamię!','I take the mark!'),'#dab2ff',13,-1);
      ydCountEncounter('sealTransfers',from);
    }
  }
  // An adjacent goblin can collect a single dose during its normal repair.
  // Choose by climate first, then by the nearest mechanism in the same room.
  function ydStartCoating(from,to,r) {
    const s=fl.ydEncounters;
    if(s?.wave!==run.wave||!ydAlertMonster(from)||to.ydCoat?.wave===run.wave||
        s.coatings?.some(a=>a.to===to))return;
    let kind=rkOf(r)==='forge'?'burn':rkOf(r)==='lab'||isRt(r,'swamp')?'poison':null;
    let source=null,dist=5;
    if(!kind)for(const m of fl.items.values()) {
      if((m.type!=='fire'&&m.type!=='miasma')||!ydOnBoard(m)||slotRoom(m.type,m.x,m.y)!==r)continue;
      const d=Math.hypot(m.x-to.x,m.y-to.y);
      if(d<=dist){dist=d;source=m}
    }
    if(source)kind=source.type==='fire'?'burn':'poison';
    if(!kind&&from.type==='goblin'&&run.wave>1)kind='poison';
    if(kind)(s.coatings||=[]).push({from,to,t:fl.time,dur:.75,kind,source});
  }
  function ydCoatingTick(s) {
    for(let i=s.coatings.length-1;i>=0;i--) {
      const a=s.coatings[i],{from,to,kind,source}=a;
      const valid=ydAlertMonster(from)&&ydOnBoard(to)&&(!source||ydOnBoard(source))&&
        cheb(from.x,from.y,to.x,to.y)<=1;
      if(valid&&fl.time<a.t+a.dur)continue;
      s.coatings.splice(i,1);
      if(!valid)continue;
      to.ydCoat={kind,wave:run.wave};
      const hot=kind==='burn';
      floatTile(to.x,to.y,hot?L('Żar','Embers'):L('Jad','Venom'),hot?'#ffae65':'#c6e776',12,-.72);
      ydCountHunt('trapCoatings');
    }
  }
  function ydCoatedHit(it,h) {
    const {kind,wave}=it.ydCoat;
    it.ydCoat=null;
    if(wave!==run.wave)return;
    const hot=kind==='burn';
    if(!setStatus(h,kind,hot?2:1,hot?'fire':'coating')) {
      if(hot)floatHero(h,L('Zgasło!','Doused!'),'#bce3f7',12,-.75);
      return;
    }
    ydCountHunt('coatedHits');
    if(!reduceMotion){const p=heroPos(h);burst(p.x,p.y,hot?'#ff9b55':'#b0d669',7)}
  }
  // Project endpoints on every frame. Notes travel out from the bard,
  // the seal returns towards the paladin, and droplets fall onto traps.
  function ydDrawCurrent(a,T) {
    const trap=!!a.kind,reverse=!trap&&!a.song;
    const p=trap?{x:a.from.x+.5,y:a.from.y+.5}:heroPos(reverse?a.to:a.from);
    const q=trap?null:heroPos(reverse?a.from:a.to);
    const [xa,ya]=W2S(p.x,p.y,0),[xb,yb]=trap?itemAnchor(a.to):W2S(q.x,q.y,0);
    if(!onScreen([xb,yb],T*4))return;
    const age=(fl.time-a.t)/a.dur,H=figH(T)*.68,z=Math.round(clamp(T*.057,1,3));
    const col=trap?(a.kind==='burn'?'#ff9b55':'#c6e776'):a.song?'#85d9c7':'#dab2ff';
    for(let i=0;i<4;i++) {
      const t=clamp((age-i*.075)/.775,0,1),k=t*t*(3-2*t);
      if(!k||k===1)continue;
      const x=Math.round(xa+(xb-xa)*k),y=Math.round(ya-H+(yb-ya+(trap?H:0))*k-Math.sin(k*Math.PI)*T*.55);
      ctx.globalAlpha=1-i*.2;
      ctx.fillStyle=col;
      ctx.fillRect(x-z,y-z,z*2,z*2);
      if(!i&&a.song){ctx.fillRect(x+z,y-4*z,z,5*z);ctx.fillRect(x+z,y-4*z,z*2,z)}
      if(!i&&reverse){ctx.fillRect(x-2*z,y-z,z*4,z*2);ctx.fillRect(x-z,y-2*z,z*2,z*4)}
      ctx.fillStyle='#fffae5';ctx.fillRect(x-z,y-z,z,z);
    }
    ctx.globalAlpha=1;
  }
  function tickEncounters() {
    if(fl.ending!==null||!fl.gateOpen)return;
    let s=fl.ydEncounters;
    if(!s||s.wave!==run.wave)s=fl.ydEncounters={wave:run.wave,nextCheck:0,nextMark:GATE_T+1,nextAct:0,rooms:[]};
    const t=fl.time,f=s.flight;
    if(f) {
      if(!f.hit&&t-f.t<f.wind) {
        if(f.kind==='wrench'&&!ydOnBoard(f.from))s.flight=null;
        if(f.kind!=='wrench') {
          const p=heroPos(f.from);
          f.x=p.x;f.y=p.y;
        }
      }
      if(!f.hit&&t-f.t>=f.dur)ydLandThrow(s,f);
      if(t-f.t>f.dur+1.05)s.flight=null;
    }
    if(s.share)ydShareTick(s,s.share);
    else if(s.saved)ydSavedTick(s);
    if(s.patch)ydPatchTick(s,s.patch);
    if(s.vow)ydVowTick(s);
    if(s.coatings?.length)ydCoatingTick(s);
    if(t<s.nextCheck)return;
    s.nextCheck=t+.13;
    const heroes=alive();
    if(!heroes.length)return;
    if(!s.flight&&t>=s.nextAct)ydThrowTool(s,heroes);
    if(!s.flight&&t>=s.nextAct)ydStartVow(s,heroes);
    if(!s.flight&&t>=s.nextAct)ydProvisions(s,heroes);
    if(!s.flight&&t>=s.nextAct)ydStartPatch(s,heroes);
    ydChalk(s,heroes);
  }
  // Pixel silhouettes, not bitmap assets. Position is projected every frame,
  // so a pan or change of zoom cannot separate a throw from its destination.
  function ydDrawParcel(kind,x,y,size,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/18,size/18);
    ctx.rotate(angle);
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
    const ink='#170f19', light='#fff5cb';
    if(kind==='tonic') {
      rect(-4,-10,8,7,ink);rect(-6,-5,12,13,ink);rect(-8,-2,16,8,ink);
      rect(-2,-9,4,3,'#e1aa70');rect(-2,-5,4,4,'#a8e7ff');
      rect(-5,-2,10,7,'#38619e');rect(-4,1,8,5,'#4bd5f7');rect(-4,-1,3,4,light);
    } else if(kind==='wrench') {
      rect(-3,-8,6,18,ink);rect(-6,-9,12,6,ink);rect(-7,-12,4,6,ink);rect(3,-12,4,6,ink);
      rect(-2,-6,4,15,'#6886a1');rect(-2,-5,1,13,'#c7e6ea');
      rect(-5,-8,10,4,'#a6c4d2');rect(-6,-11,2,6,'#ebf3ee');rect(4,-11,2,6,'#c0d5df');
      rect(-2,3,4,2,'#dca460');rect(-1,6,2,2,ink);
    } else if(kind==='coin') {
      ctx.lineWidth=2;ctx.strokeStyle=ink;
      ctx.fillStyle='#ffcb59';ctx.beginPath();ctx.ellipse(0,0,6,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      rect(-1,-5,2,10,'#a45234');rect(-4,-3,2,3,light);rect(2,1,2,3,'#ffe9a8');
    } else {
      rect(-10,-4,12,8,ink);rect(-10,-3,5,6,light);rect(-7,-1,7,2,light);
      rect(-4,-6,12,12,ink);rect(-6,-4,16,8,ink);rect(-1,-8,7,16,ink);
      rect(-3,-4,10,8,'#9b4126');rect(-4,-2,12,5,'#ce7030');rect(0,-6,5,11,'#e08a42');
      rect(0,-4,4,2,'#ffd989');rect(4,-2,2,2,'#ffd989');
    }
    ctx.restore();
  }
  function ydDrawFlight(f,T) {
    const age=fl.time-f.t,wind=f.wind??0;
    if(age<wind)return; // The parcel is still in the thrower's hand.
    const u=clamp((age-wind)/(f.dur-wind),0,1),tgt=f.to;
    const tonic=f.kind==='tonic',coin=f.kind==='coin',tool=f.kind==='wrench';
    const p=(tonic||tool)?heroPos(tgt):{x:tgt.gx??tgt.x+.5,y:tgt.gy??tgt.y+.5};
    const [origin,ya]=W2S(f.x,f.y,0),[xb,yb]=W2S(p.x,p.y,0);
    if(!onScreen([xb,yb],T*5))return;
    const height=figH(T);
    const xa=origin+Math.sign(xb-origin)*height*.2;
    const y0=ya-height*.92,y1=yb-(coin?T*.24:height*.55);
    const col=tonic?'#95e8ff':coin?'#ffe382':tool?'#c9e6f4':'#ffa95f';
    const size=clamp(T*.48,14,30)*(f.heal ? .78 : 1);
    ctx.globalAlpha=1;
    if(u<1) {
      const px=xa+(xb-xa)*u, arc=Math.max(T*.78,26)*(tool ? .62 : 1);
      const py=y0+(y1-y0)*u-4*arc*u*(1-u);
      ctx.beginPath();ctx.moveTo(xa,y0);ctx.quadraticCurveTo((xa+xb)/2,(y0+y1)/2-arc*2,xb,y1);
      ctx.setLineDash([3,5]);ctx.globalAlpha=.72;ctx.lineWidth=1.6;ctx.strokeStyle=col;ctx.stroke();
      ctx.setLineDash([]);ctx.globalAlpha=1;
      ydDrawParcel(f.kind,px,py,size,Math.PI*(u*(tool?2.6:1.6)-.48));
    } else if(f.landed) {
      const k=clamp((age-f.dur)/.8,0,1);
      if(k>=1)return;
      ctx.globalAlpha=1-k*k;
      if(f.kind==='ration'&&!f.split)ydDrawParcel(f.kind,xb+size*.38,y1+Math.sin(k*14)*3,size*(1-k*.7),-.55+k*.5);
      if(coin)ydDrawParcel(f.kind,xb,y1,size*(1-k*.7),1);
      if(tool) {
        const d=f.blockedBy ? (Math.sign(xa-xb)||1)*size*2.35 : size*.4;
        if(f.blockedBy) {
          // A short glint travels along the guard's swing. Keep the two
          // actors readable, without drawing a persistent line between them.
          const g=heroPos(f.blockedBy),[gx,gy]=W2S(g.x,g.y,0);
          const cy=gy-height*.62,side=Math.sign(gx-xb)||1;
          ctx.save();ctx.globalAlpha=(1-k)*(1-k);
          ctx.beginPath();ctx.moveTo(xb+side*size*.05,y1+size*.22);
          ctx.quadraticCurveTo(xb+side*size*.62,y1-size*.65,gx-side*size*.4,cy);
          ctx.lineWidth=size*.14;ctx.strokeStyle='rgba(158,208,239,.58)';ctx.stroke();
          ctx.lineWidth=size*.055;ctx.strokeStyle='#ebfaff';ctx.stroke();
          ctx.restore();
        }
        ydDrawParcel('wrench',xb+d*k,y1+size*k*(4.8*k-(f.blockedBy?4:1.6)),size*(1-k*.56),.4-6*k);
      }
      ctx.globalAlpha=1-k;
      for(let i=0;i<11;i++) {
        const a=i*2.39,c=(.55+i%3*.17)*size*(tonic?2.45:1.55);
        const dx=c*Math.cos(a)*k,dy=-c*(.85+.5*Math.sin(a))*k+size*k*k;
        ctx.fillStyle=i%3?col:'#fff2cb';ctx.fillRect(xb+dx,y1+dy,3,tonic?5:3);
      }
    }
  }
  function ydDrawPatch(a,T) {
    const p=heroPos(a.to),[x,y]=W2S(p.x,p.y,0);
    if(!onScreen([x,y],T*3))return;
    const age=fl.time-a.t,u=clamp(age/a.dur,0,1);
    const r=clamp(T*.27,7,18),cy=y-figH(T)*.44;
    ctx.globalAlpha=clamp(1-(age-a.dur)/.56,0,1);
    if(a.from!==a.to&&!a.hit) {
      const q=heroPos(a.from),[xx,yy]=W2S(q.x,q.y,0);
      ctx.strokeStyle='#f9e3bc';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(xx,yy-figH(T)*.56);
      ctx.quadraticCurveTo((xx+x)*.5,cy+r*(1-u),x,cy);ctx.stroke();
    }
    for(let i=0;i<3;i++) {
      const end=Math.min(1,3*u-i);
      if(end<=0)break;
      ctx.beginPath();
      ctx.ellipse(x,cy+(i-1)*r*.35,r,r*.21,i%2?-.25:.16,0,Math.PI*2*end);
      ctx.strokeStyle='#372630';ctx.lineWidth=4.5;ctx.stroke();
      ctx.strokeStyle=i===1?'#e1cba5':'#fff4d1';ctx.lineWidth=2.8;ctx.stroke();
    }
    if(a.hit) {
      const k=(age-a.dur)/.56;
      ctx.fillStyle='#beffbf';
      const py=cy-r*(.8+1.6*k);
      ctx.fillRect(x-2,py-6,4,12);ctx.fillRect(x-6,py-2,12,4);
    }
  }
  // Scuffed chalk on the flagstones. Paint in world space before the walls
  // and actors, so a passer-by can cover it and camera movement keeps scale.
  function ydDrawChalk(T) {
    const s=fl.ydEncounters,a=s?.mark;
    if(!a||s.wave!==run.wave||!onScreen(W2S(a.x,a.y,0),T))return;
    const age=fl.time-a.t,u=reduceMotion?1:clamp(age/.48,0,1);
    const forged=a.forged&&fl.time-a.forged>.39;
    ctx.save();floorT(.016);ctx.translate(a.x*T,a.y*T);
    ctx.rotate(Math.atan2(a.dy,a.dx));
    ctx.lineCap='round';ctx.lineWidth=clamp(T*.033,.9,2.4);
    ctx.globalAlpha=.78*(reduceMotion?1:clamp((6.5-age)*1.5,0,1));
    ctx.strokeStyle='#e3ddc8';
    function scratch(x,y,dx,dy,k) {
      if(k<=0)return;
      ctx.beginPath();ctx.moveTo(T*x,T*y);ctx.lineTo(T*(x+k*dx),T*(y+k*dy));ctx.stroke();
    }
    scratch(-.14,-.2,.19,.32,Math.min(1,u*2));
    scratch(-.02,-.16,.19,.35,Math.max(0,u*2-1));
    if(forged) {
      ctx.strokeStyle='#dc8564';
      scratch(-.16,.05,.35,-.18,reduceMotion?1:clamp((fl.time-a.forged-.39)/.17,0,1));
    }
    ctx.restore();
  }
  // Disturb only the actual object being searched. The source clocks pause
  // with the raid. No particle allocation or random draws in the simulation.
  function ydDrawHandling(h,T) {
    if(reduceMotion||rooted(h)||T<14)return;
    const lk=h.look;
    const rummage=lk?.kind==='obj'&&!lk.done&&lk.at>=0&&fl.time<lk.at+lk.dwell;
    const disarm=h.state==='disarm'&&h.intent==='disarm'&&h.item;
    let at,time;
    if(disarm) {
      at=itemAnchor(h.item);
      time=h.dur-h.timer;
    } else if(rummage) {
      const o=fl.objects.get(key(lk.x,lk.y));
      if(!o||!SEARCH_GOLD[o.kind])return;
      at=W2S(o.x+.5,o.y+.5,objTopZ(o));
      time=fl.time-lk.at;
    } else return;
    if(!onScreen(at,T))return;
    const [x,y]=at,r=clamp(T*.056,1,3);
    ctx.save();
    // Metalwork strikes the same point in short bursts. Fine wood dust
    // drifts up from a much wider area and settles after the last pull.
    for(let i=0;i<6;i++) {
      const u=disarm?((time*1.95)%1)*1.7-i*.044:(time*1.45+i*.41)%1;
      if(u<0||u>1)continue;
      const side=i%2?1:-1;
      const dx=side*T*(.08+i*.04)*(disarm?u:u+.24);
      const dy=-T*(.28+(i%3)*.1)*u;
      ctx.globalAlpha=(1-u)*(disarm ? .98 : .71);
      ctx.fillStyle=disarm?(i%2?'#ffcd76':'#fff1c1'):(i%2?'#b9a286':'#ead5aa');
      ctx.fillRect(x+dx,y+dy+(disarm ? .26 : .03)*T*u*u,r,r);
    }
    ctx.restore();
  }
  function drawEncounters(T) {
    const s=fl.ydEncounters;
    if(!s||s.wave!==run.wave||reduceMotion||(!s.flight&&!s.share&&!s.patch&&!s.vow&&!s.coatings?.length))return;
    ctx.save();
    if(s.flight)ydDrawFlight(s.flight,T);
    if(s.share)ydDrawFlight(s.share,T);
    if(s.patch)ydDrawPatch(s.patch,T);
    if(s.vow)ydDrawCurrent(s.vow,T);
    if(s.coatings?.length)for(const a of s.coatings)ydDrawCurrent(a,T);
    ctx.restore();
  }
