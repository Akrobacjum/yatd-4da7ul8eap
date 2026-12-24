  // Trades draw from the same director as the rest of the party. A crowded
  // dialogue queue never prevents using a skill. Purses and meals belong to
  // the raid, not to the dungeon's economy.
  const ydTrade38={
    noble:L('Płatna ochrona|Myto za życie|Pusta sakiewka|Znajomy herb|Pojedynek o honor|Ostatnia moneta',
      'A hired guard|A toll for life|An empty purse|A familiar crest|A matter of honour|The last coin').split('|'),
    cook:L('Przerwa na zupę|Gość na obiedzie|Podejrzany składnik|Patelnia w boju|Specjalna porcja|Ostatni posiłek',
      'Soup break|A dinner guest|A suspect ingredient|Battle pan|A special serving|Last supper').split('|'),
    chronicler:L('Poprawki w kronice|Zapiski z bitwy|Odczyt|Wywiad z potworem|Wyrwana strona|Ostatni wpis',
      'A revised history|Battle notes|A reading|A monster interview|A missing page|The final entry').split('|')
  };
  function ydClassOffer(a,b,num,weights,calm=false,skill=false) {
    if(!ydLocal38(a,b))return -1;
    const t=a.type, key='trade_'+t+num, prior=a.tradeTold38||={};
    const available=!prior[num] && (!calm || ydSafe38(a) && (MONSTERS[b.type]||ydSafe38(b)));
    const ending=available?ydEnding38(key,weights):-1;
    const icon=t==='noble'?'$':t==='cook'?'+':'✦';
    if(ending>=0 && ydScene38({a,b,key,kind:'class',calm,major:calm,ending,icon,
        title:ydTrade38[t][num-1], lines:ydClassLines(t,num,a,b,ending)})) {
      prior[num]=true;
      ydCoStats('tradeScenes38');
      return ending;
    }
    if(!skill)return -1;
    // Leave room for the first exchange. Combat effects must still be quick.
    if(available && ending>=0) {
      if(a.pendingTrade38?.num!==num)a.pendingTrade38={num,until:fl.time+(calm?4:1.2)};
      if(a.pendingTrade38.until>fl.time)return -1;
    }
    ydGesture38(a,icon,b);
    return ydPick38([0,1,2],i=>weights[i]);
  }
  function ydClassNoble(a,mates,m) {
    a.purse38??=3;
    const pay=a.purse38>0, lavish=['caring','loyal','sentimental'].includes(ydCoNature(a)), stingy=ydCoNature(a)==='greedy';
    const b=ydPick38(mates,o=>1+(o.hp/o.max<.65?2:0)+Math.max(0,ydRelation38(a,o).like/20));
    if(m && pay && !(m.bribeWave38===run.wave && m.bribeUntil38>fl.time)) {
      const k=ydClassOffer(a,m,2,[ydCoNature(m)==='greedy'?12:5,stingy?6:2,2],false,true);
      if(k<0)return;
      if(k!==1){
        a.purse38--;m.bribeWave38=run.wave;m.bribeUntil38=fl.time+4;
        floatHero(a,L('Myto · −35% obrażeń','Toll · −35% damage'),'#e5c25e',12,-.9);
        ydCoStats('bribes38');
      }else a.fear=Math.min(a.courage,a.fear+3);
      tacticalCue(a,'cast',.85);
      return 9;
    }
    if(!b)return;
    const r=ydRelation38(b,a), cover=ydCoNature(a)==='coward'||a.hp<a.max*.6||a.fear>a.courage*.4;
    const duel=r.like<-20 && !a.tradeTold38?.[5] && ydSafe38(a) && ydSafe38(b);
    const crest=!a.tradeTold38?.[4] && !cover && (b.fear>15||ydCoNature(a)==='proud'||ydCoNature(a)==='vain');
    const num=duel?5:crest?4:!pay?3:a.purse38===1&&lavish?6:1;
    const k=ydClassOffer(a,b,num,[Math.max(.5,5+r.trust/15),r.like<0||stingy?5:1,2],duel,num===1||num===4||num===6);
    if(k<0)return;
    tacticalCue(a,'rally',.8);
    if(num===5){
      if(k===1&&!fl.party.duel38)ydCoChallenge(a,b,false,false,true);
      else ydCoShift(b,a,10,7,k===0?'peace':'joke',true);
    }else if(k===1){
      ydCoShift(a,b,-10,-6,'insult',true);
    }else if(num===4){
      for(const o of mates)o.fear=Math.max(0,o.fear-9);
      ydCoShift(b,a,6,9,'guard',true);ydCoStats('crests38');
    }else{
      if(pay && (num!==6||k===0)){
        a.purse38--;b.gold++;ydCoShift(b,a,9,13,'gift',true);
        floatHero(b,L('+1 złota','+1 gold'),'#f7d67a',12,-.8);
      }
      if(num!==6){
        a.guard38={id:b.id,until:fl.time+12};
        ydCoStats('hired38');
      }
    }
    return 17;
  }
  function ydClassCook(a,mates,m) {
    a.soup38??=3;
    if(m && m.scentWave38===run.wave && m.scentCook38===a.id && m.scentUntil38>fl.time) {
      const k=ydClassOffer(a,m,2,[ydCoNature(a)==='caring'?10:2,3,2]);
      if(k<0)return;
      m.scentUntil38=0;
      if(k===0 && a.soup38){
        a.soup38--;m.hp=Math.min(m.max,m.hp+Math.ceil(m.max*.07));
        tacticalCue(a,'cast',.8);ydCoStats('monsterMeals38');
      }
      return 9;
    }
    const b=ydPick38(mates,o=>1+8*(1-o.hp/o.max)+(o.winded?3:0)+(ydCoNature(a)==='spiteful'&&ydRelation38(a,o).like<0?8:0));
    if(!b)return;
    if(a.state==='fight'){
      const k=ydClassOffer(a,b,4,[4,1,3]);
      if(k<0)return;
      if(!k)a.guard38={id:b.id,until:fl.time+5};
      tacticalCue(a,'rally',.75);
      return 8;
    }
    if(!a.soup38||!ydSafe38(a)||!ydSafe38(b)||fl.time<9)return;
    if(b.hp>=b.max && !b.winded && a.hp>=a.max && !a.winded && fl.time<24)return;
    const spicy=ydCoNature(a)==='spiteful' && ydRelation38(a,b).like<0;
    const num=a.soup38===1?6:spicy?5:a.soup38===3?1:ydCoNature(b)==='careful'||ydCoNature(b)==='curious'?3:5;
    const k=ydClassOffer(a,b,num,[spicy?1:6,spicy?9:1,2],true,true);
    if(k<0)return;
    a.soup38--;
    tacticalCue(a,'cast',1);
    if(k===1){
      if(spicy){b.fear+=3;b.stamina=Math.max(0,b.stamina-6);ydCoShift(b,a,-16,-15,'insult');}
      if(ydCoNature(a)==='proud'||ydCoNature(a)==='vain')ydCoShift(a,b,-15,-4,'insult');
    }
    const diners=[a,...(num===1?mates.filter(ydSafe38):[b])];
    for(const o of diners){
      if(k===1&&o===b&&num!==6)continue;
      const before=o.hp;
      o.hp=Math.min(o.max,o.hp+Math.ceil(o.max*(num===1?.06:.11)));
      o.stamina=Math.min(o.staminaMax,o.stamina+9);
      heroFx('heal',o,{col:'#f7b976'});
      if(o!==a && o.hp>before){
        ydCoShift(o,a,10,9,'meal',true);
        if(o===b)ydCoThread('meal',a,b,{healed:o.hp-before});
      }
    }
    ydCoStats('meals38');
    const scent=ydHearing(a.room,1);
    const drawn=[...fl.items.values()].filter(o=>ydOnDuty(o) && (YD_PATROL[o.type]||YD_HUNTER[o.type]) &&
      scent.has(roomOf(o.x,o.y)) && !(o.ydMob?.alarm>fl.time)).sort((u,v)=>Math.hypot(u.x-a.tx,u.y-a.ty)-Math.hypot(v.x-a.tx,v.y-a.ty))[0];
    if(drawn){
      denCall(drawn,a,7);drawn.scentWave38=run.wave;drawn.scentCook38=a.id;drawn.scentUntil38=fl.time+16;
      ydGesture38(drawn,'?',a);ydCoStats('scents38');
      return 4;
    }
    return 20;
  }
  function ydClassChronicler(a,mates,m) {
    const final=goingOut()||fl.patT>.85*S.waveTime;
    const b=mates.find(o=>o.foe&&o.state==='fight')||mates.find(o=>o.stand||o.crystal||o.state==='free'||o.state==='disarm')||mates[0];
    const feat=b&&(b.state==='fight'||b.state==='free'||b.state==='disarm'||b.stand||b.crystal);
    const mishap=b&&(b.shakenUntil>fl.time||b.hurtAt>fl.time-5||b.fleeing);
    const ask=m&&!feat&&!final&&ydSafe38(a)&&!a.tradeTold38?.[4];
    if(!ask&&!b)return;
    const num=ask?4:final?6:b.state==='fight'?2:mishap?1:a.tradeTold38?.[3]?5:3;
    const who=ask?m:b, mean=ydCoNature(a)==='spiteful', dramatic=ydCoNature(a)==='dramatic';
    const k=ydClassOffer(a,who,num,[ydCoNature(a)==='loyal'?10:4,mean?8:1,dramatic?10:2],[3,4,5].includes(num),!ask&&feat);
    if(k<0)return;
    tacticalCue(a,'cast',.9);
    const note=dramatic?L('Na marginesie zieje ogniem smok.','A dragon breathes fire in the margin.'):
      mean&&mishap?L('Wpadka trafia do kroniki.','The blunder goes on record.'):
      mishap&&ydCoNature(a)==='loyal'?L('Kleks zasłania wpadkę.','An ink blot covers the blunder.'):ydTrade38.chronicler[num-1];
    a.entry38=note;
    if(!ask){
      if(feat){
        b.inspired38=fl.time+8;b.fear=Math.max(0,b.fear-6);
        floatHero(b,L('Wyczyn · +12% ataku','Feat · +12% attack'),'#99d6ff',12,-1);
        ydCoStats('inspired38');
      }
      if(k===1||mean&&mishap)ydCoShift(b,a,-11,-6,'insult',true);
      else ydCoShift(b,a,9,6,k===2?'joke':'record',true);
      if(feat||mishap||dramatic)ydNote38(a.nm[0]+' · '+b.nm[0],note,'✦',feat?3:2);
    }
    return 13;
  }
  function ydClassTick(dt) {
    if(!ydCoOn()||fl.ending!=null||fl.fearless||fl.time<(fl.tradeAt38||4))return;
    fl.tradeAt38=fl.time+.45;
    const crew=alive();
    for(const a of crew) {
      if(!ydTrade38[a.type]||a.tradeAt38>fl.time||caged(a)||panicking(a)||a.stunUntil>fl.time||a.captive38||
         a.lost||a.fleeing||a.crystal||a.gone||a.homeRun||talking(a))continue;
      const mates=crew.filter(o=>o!==a&&!o.captive38&&!caged(o)&&canHear(a,o)&&hdist(a,o)<=4&&
        (fl.party.allied38 || a.banner38===o.banner38));
      const m=[...fl.items.values()].find(o=>ydOnDuty(o)&&ydLocal38(a,o)&&roomOf(o.x,o.y)===a.room&&
        Math.abs(o.x-a.tx)+Math.abs(o.y-a.ty)<=(a.type==='chronicler'?7:4));
      const wait=(a.type==='cook'?ydClassCook:a.type==='noble'?ydClassNoble:ydClassChronicler)(a,mates,m);
      if(wait){a.tradeAt38=fl.time+wait;a.pendingTrade38=null;}
    }
  }
