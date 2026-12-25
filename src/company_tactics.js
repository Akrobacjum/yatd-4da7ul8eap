  // Situational choices stay inside the existing AI. The party's retreat,
  // rescue and combat orders retain priority over optional manoeuvres.
  const ydCoModes38={
    rush:['breach','finish','charge'],flank:['fork','rear','archer'],careful:['bypass','sapper','warn'],
    loot:['rich','medicine','cash'],scout:['edge','door','report'],bait:['draw','dash','lure'],
    rest:['nap','snack','circle'],cover:['weak','caster','leader'],keep:['hide','share','deliver'],leave:['run','pair','last']
  };
  const ydCoModeNames38=L([
    'prosto do serca','dobij ranną bestię','szarża parami','drugi korytarz','za plecy wroga','obejdź łuczników',
    'omijaj ryzyko','chroń rozbrajającego','ostrzegaj o sidłach','najrzadszy łup','zapas mikstur','złoto do kieszeni',
    'granica mapy','sprawdź wyjścia','wróć z meldunkiem','ściągnij patrol','sprint na wabia','zwab pod tarcze',
    'krótka drzemka','zjedz rację','wspólny posiłek','chroń rannych','broń magii','u boku dowódcy',
    'unikaj walki','podziel ciężar','dostarcz łup','najszybsza droga','odprowadź bliskich','tylna straż'
  ],[
    'straight to the Heart','finish a wounded beast','paired charge','alternate corridor','get behind the enemy','flank the archers',
    'avoid risks','shield the sapper','warn about traps','rarest loot','stock up on potions','pocket gold',
    'map edge','check exits','report back','draw a patrol','decoy sprint','lure to shields',
    'short nap','eat a ration','share a meal','cover the wounded','protect spellcasters','guard the captain',
    'avoid fights','split the load','deliver loot','quickest way home','bring friends home','rear guard'
  ]);
  const ydCoModeLabels=Object.fromEntries(Object.values(ydCoModes38).flat().map((mode,i)=>[mode,ydCoModeNames38[i]]));
  const ydCoAvoid38=h=>({breach:.52,bypass:2.1,sapper:1.35,warn:1.18,dash:.62,lure:.78,draw:.85,hide:1.8,run:.7,pair:1.5})[h.course38?.mode]||1;
  function ydCoLootCost38(h,it,steps,r) {
    if(steps<=0)return steps;
    const mode=h.course38?.mode,kind=LOOT_KIND[it.type];
    const factor=mode==='rich'?1/(1+.85*(r-1)):mode==='medicine'&&kind==='potion'?.26:
      mode==='cash'&&(kind==='gold'||it.gold>0)?.24:1;
    return steps*factor;
  }
  function ydCoJob38(h,B) {
    if(!ydCoOn()||!h.course38?.mode||h.lost||onScout(h)||h.crystal||h.goHome||h.fleeing||
        fl.fearless||fl.exhausted||goingOut()||fl.party.council||fl.party.searchId>=0||fl.party.duel38||
        fl.gem||h.type==='cultist'||fl.time<3||h.room<0)return null;
    return typeof ydCoRoute38==='function'?ydCoRoute38(h,B):null;
  }
  function ydCoChooseMode38(h,team,c) {
    const t=ydCoNature(h),w=ydCoMotive(h),who=team.filter(o=>!exiting(o)&&!o.fleeing);
    const loyal=who.some(o=>ydRelation38(h,o).trust>30)||['loyal','caring','sentimental'].includes(t)||w==='friend';
    const aggressive=['hothead','brave','proud'].includes(t)||['glory','revenge'].includes(w)||h.mood.anger>45;
    const cautious=['coward','careful','tearful'].includes(t)||['safety','home'].includes(w);
    const vain=t==='vain'||t==='dramatic'||w==='praise'||w==='fame';
    const wealth=t==='greedy'||w==='treasure', curious=t==='curious'||w==='story'||w==='secret';
    const weary=h.mood.fatigue>35||t==='lazy'||w==='peace', tired=h.winded||c.strength<.4;
    const touchy=who.some(o=>ydRelation38(h,o).like<0);
    const ally=who.length>0, allyShort=who.some(o=>o.hp<o.max*.68||o.winded);
    const odds={
      rush:[aggressive?8:3,touchy||vain?7:3,ally?(loyal?10:4):0],
      flank:[curious?8:3,ally?(aggressive?8:4):0,cautious?9:4],
      careful:[cautious?9:3,who.some(o=>o.type==='thief'||o.state==='disarm')?8:0,ally?(loyal?10:4):0],
      loot:[vain||curious?9:4,c.hp<.72||allyShort?10:2,wealth?9:4],
      scout:[aggressive||vain?8:3,curious?9:4,ally?(loyal||cautious?9:3):0],
      bait:[aggressive?8:3,tired?0:vain?9:3,ally?(loyal?10:4):0],
      rest:[weary?10:3,h.rations||h.tonics?(tired||w==='meal'?8:4):0,ally&&h.rations?(loyal||allyShort?9:3):0],
      cover:[allyShort||loyal?9:3,who.some(o=>o.manaMax)?6:0,who.some(o=>o.id===fl.party.leaderId)?(vain?10:4):0],
      keep:[cautious||wealth?9:3,h.gold&&ally?(loyal?9:4):0,weary||w==='home'?9:4],
      leave:[cautious||weary?9:4,ally?(loyal?10:4):0,ally?(aggressive?8:3):0]
    };
    const plan=c.plan,mode=ydPick38(ydCoModes38[plan],(_,i)=>odds[plan][i]);
    c.mode=mode;c.strengthAt=c.strength;
    const log=fl.stats.tactics38||={};log[mode]=(log[mode]||0)+1;
    return mode;
  }
  function ydCoTacticalTick38(h,crew) {
    const c=h.course38,P=fl.party;
    if(!c||!c.mode||fl.time<3||h.lost||caged(h)||h.fleeing||h.crystal||h.captive38||
      h.homeRun||h.stunUntil>fl.time||panicking(h)||fl.fearless||fl.exhausted||P.council||P.duel38||
      h.type==='cultist'||h.room<0||fl.time<(c.next||0)||talking(h))return;
    c.next=fl.time+1.25;
    const mode=c.mode,ally=crew.filter(o=>o!==h&&o.room===h.room&&!caged(o)&&!o.lost&&!o.fleeing&&!o.captive38&&
      (P.allied38||h.banner38===o.banner38)&&canSee(h,o)&&ydCoCanHelp(h,o));
    const priority=o=>ydRelation38(h,o).trust/120 + .3*(1-o.hp/o.max) - hdist(h,o)/10;
    const best=filter=>ally.filter(filter).sort((a,b)=>priority(b)-priority(a))[0];
    const friend=best(()=>true);
    const cover=o=>{
      c.ally=o.id;
      if(hdist(o,h)>2.6||o.guard38?.until>fl.time)return false;
      o.guard38={id:h.id,until:fl.time+7};
      c.done=true;
      ydGesture38(h,'🤝',o);return true;
    };
    const sprint=o=>{
      if(!(o.sprintUntil>fl.time)&&spendStamina(o,4,'rally')){
        o.sprintUntil=fl.time+2.6;o.sprintK=1.18;return true;
      }
    };
    if(c.done)return;
    if(mode==='weak'||mode==='caster'||mode==='leader'||mode==='sapper'||mode==='last'){
      const filters={
        weak:o=>o.hp<.82*o.max||o.winded,
        caster:o=>o.manaMax>0,
        leader:o=>o.id===P.leaderId||o.id===P.g2?.leaderId,
        sapper:o=>o.type==='thief'||o.state==='disarm',
        last:o=>exiting(o)||o.crystal||o.hp<.55*o.max
      };
      const target=best(filters[mode]);
      if(target)cover(target);
      if(mode==='last'&&target?.crystal)h.escort=true;
    }
    if(mode==='charge'&&friend&&hdist(h,friend)<=3&&(h.foe||P.plan==='assault')&&sprint(h)){
      sprint(friend);c.done=true;
    }
    if(mode==='warn'&&friend){
      const seen=[...h.saw].filter(t=>TRAPS[t]&&!friend.saw.has(t));
      if(seen.length&&canHear(h,friend)){
        for(const t of seen)friend.saw.add(t);
        friend.echoPlan38={goal:'careful',until:fl.time+19};friend.rethink38=true;
        ydGesture38(h,'!',friend);c.done=true;
      }
    }
    if(mode==='report'){
      if(h.room!==c.room)c.found=true;
      const captain=best(o=>o.id===P.leaderId||o.id===P.g2?.leaderId)||friend;
      if(c.found&&captain&&canHear(h,captain)){
        for(const t of h.saw)captain.saw.add(t);
        captain.rethink38=true;c.done=true;
        ydGesture38(h,'?',captain);
      }
    }
    if(['draw','dash','lure'].includes(mode)&&h.hp>.5*h.max&&!exiting(h)){
      const range=ydHearing(h.room,mode==='draw'?1:0);
      const patrol=[...fl.items.values()].find(m=>ydOnDuty(m)&&(YD_PATROL[m.type]||YD_HUNTER[m.type])&&
        range.has(roomOf(m.x,m.y))&&!(m.ydMob?.alarm>fl.time));
      if(patrol){
        const guard=best(o=>['warrior','paladin'].includes(o.type)||o.hp>.7*o.max);
        if(mode==='draw'){denCall(patrol,h,5);c.done=true;}
        if(mode==='dash'&&sprint(h)){denCall(patrol,h,3);c.done=true;}
        if(mode==='lure'&&guard){denCall(patrol,h,4);c.ally=guard.id;h.guard38={id:guard.id,until:fl.time+5};c.done=true;}
        if(c.done){ydGesture38(h,'!',patrol);h.needPlan=true;}
      }
    }
    if(c.plan==='rest'&&ydSafe38(h)&&!isRt(h.room,'hush')&&P.plan!=='assault'&&P.plan!=='retreat'&&
       !h.goHome&&!omenK(run.wave,'noRest')&&!h.napped&&h.state==='walk'&&h.nx===null){
      if(mode==='nap'&&standOk(h,h.x,h.y)&&!heroBlock(h,h.x,h.y)&&!fl.danger[tIdx(h)]){
        h.napUntil=fl.time+2.5;h.napped=true;h.restAt=fl.time;h.state='rest';h.path=[];h.intent='nap';
        c.done=true;ydCoStats('naps');
      }
      if(mode==='snack'){
        const belt=h.tonics&&h.mana<h.manaMax*.72?'tonics':h.rations&&h.stamina<h.staminaMax*.75?'rations':null;
        if(belt&&takeSupply(h,belt))c.done=true;
      }
      if(mode==='circle'&&h.rations&&canUseBelt(h)){
        const o=best(o=>ydSafe38(o)&&o.stamina<o.staminaMax*.78&&hdist(h,o)<=2&&canUseBelt(o));
        if(o){
          ydShareSupply382(h,o);h.nextSupply=fl.time+6;
          for(const diner of [o,h])diner.stamina=Math.min(diner.staminaMax,diner.stamina+16);
          tacticalCue(h,'help',.8);ydCoShift(o,h,8,7,'meal');c.done=true;
        }
      }
    }
    if(mode==='share'&&h.gold>=2&&ydSafe38(h)){
      const o=best(o=>o.gold<h.gold-1&&hdist(h,o)<=2&&ydSafe38(o));
      if(o){
        const n=Math.floor((h.gold-o.gold)/2);h.gold-=n;o.gold+=n;
        ydCoShift(o,h,10,8,'gift');ydGesture38(o,'$',h);c.done=true;
      }
    }
    if(mode==='pair'&&friend&&hdist(h,friend)<=2.6){
      h.guard38={id:friend.id,until:fl.time+8};cover(friend);
      if((exiting(h)||exiting(friend))&&h.hp<h.max*.3&&friend.hp<friend.max*.3&&
         ![h,friend].some(o=>o.boss||o.id===P.leaderId||o.crystal||o.type==='cultist'||onScout(o))){
        for(const o of [h,friend]){o.goHome=true;o.needPlan=true;}
      }
    }
    if((mode==='deliver'||mode==='run')&&exiting(h)&&sprint(h))c.done=true;
    if(c.done)ydCoStats('manoeuvres38');
  }
  // An optional detour has a fixed target and a short deadline. Finishing
  // or losing a target releases the hero back to normal path planning.
  function ydCoRoute38(h,B) {
    const c=h.course38, P=fl.party, mode=c.mode;
    if(c.spent||fl.time<c.at+1||fl.time>c.at+12||!['breach','finish','fork','rear','archer','edge','door','report',
        'sapper','lure','weak','leader','caster','last','hide','deliver'].includes(mode))return null;
    if(c.route){
      const r=c.route;
      if(fl.time>=r.until||tIdx(h)===r.goal||B().dist[r.goal]<=0||
         (r.intent==='scout'&&!isFrontierTile(r.goal))||
         (r.intent==='fight'&&!(fl.items.get(key(r.goal%WW,Math.floor(r.goal/WW)))?.hp>0))){
        c.route=null;c.spent=true;return null;
      }
      return {intent:r.intent,goal:r.goal};
    }
    if(fl.time<(c.retry||0)||h.state!=='walk'||h.hp<.22*h.max)return null;
    c.retry=fl.time+1.5;
    const reach=(goal,intent,max=7)=>{
      if(goal<0||goal===tIdx(h)||B().dist[goal]<=0||pathFrom(B(),goal).length>max)return null;
      c.route={goal,intent,until:fl.time+Math.min(5,max)};
      ydCoStats('tacticalRoutes38');
      return {intent,goal};
    };
    if(mode==='breach'&&c.known&&P.plan==='assault')return reach(nearestOf(B(),heartGoals(h)),'heart',12);
    if(['finish','rear','archer'].includes(mode)){
      const foes=[...fl.items.values()].filter(m=>ydOnDuty(m)&&roomOf(m.x,m.y)===h.room&&fl.known[m.y*WW+m.x]);
      if(!foes.length)return null;
      const target=mode==='archer'?foes.find(m=>['archer','lich','shaman'].includes(m.type)):
        mode==='finish'?foes.filter(m=>m.hp<.72*m.max).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0]:
        foes.find(m=>alive().some(o=>o!==h&&o.foe===m));
      if(!target)return null;
      if(mode==='finish')return reach(target.y*WW+target.x,'fight');
      const opposite=mode==='rear'?alive().find(o=>o.foe===target&&o!==h):h;
      const around=DIRS.map(([dx,dy])=>[target.x+dx,target.y+dy]).filter(([x,y])=>walkable(x,y)&&fl.known[y*WW+x]&&
        B().dist[y*WW+x]>0&&!fl.danger[y*WW+x]&&!heroBlock(h,x,y));
      const d=([x,y])=>Math.hypot(x-opposite.tx,y-opposite.ty);
      const spot=around.sort((x,y)=>mode==='rear'?d(y)-d(x):d(x)-d(y))[0];
      if(spot)return reach(spot[1]*WW+spot[0],'fight',6);
    }
    if((mode==='fork'||mode==='edge'||mode==='door'||mode==='report')&&P.plan==='explore'&&!P.g3&&!h.split&&!inG2(h)){
      if(mode==='report'&&c.found)return null;
      const choices=frontier().filter(i=>B().dist[i]>0&&!fl.danger[i]&&i!==P.g2?.target);
      const score=i=>{
        const x=i%WW,y=Math.floor(i/WW),d=B().dist[i];
        if(mode==='door')return d-6*Number(tileAt(x,y)===DOOR||DIRS.some(([dx,dy])=>tileAt(x+dx,y+dy)===DOOR));
        if(mode==='fork')return i===P.target?Infinity:d-.7*Math.hypot(x-P.target%WW,y-Math.floor(P.target/WW));
        if(mode==='report')return d-3*Number(roomOf(x,y)!==h.room);
        return d;
      };
      const target=choices.sort((a,b)=>score(a)-score(b))[0];
      if(target!==undefined&&Number.isFinite(score(target)))return reach(target,'scout',mode==='edge'?5:8);
    }
    const o=byId(c.ally);
    if(ydCoLive(o)&&canSee(h,o)&&hdist(h,o)>2)return reach(tIdx(o),'follow',4);
    if(mode==='hide'){
      const escort=alive().find(o=>o!==h&&o.room===h.room&&o.hp>o.max*.65&&canSee(h,o)&&['warrior','paladin'].includes(o.type));
      if(escort&&hdist(escort,h)>2.5)return reach(tIdx(escort),'follow',4);
    }
    if(mode==='deliver'&&h!==groupLeaderOf(h)&&c.loaded&&fl.patT>.7*S.waveTime&&h.hp<h.max*.45){
      h.goHome=true;h.needPlan=true;c.spent=true;
    }
    return null;
  }
  // Captains choose a stance independently. Their negotiation then decides
  // what an alliance, a separation or a challenge actually entails.
  const ydCoParleys38={
    fight:['steel','toll','brawl'],apart:['borders','maps','recruit'],join:['wall','camp','command']
  };
  const ydCoTerms38={
    steel:['Wyzwanie dowódców','Captains’ challenge','Wystarczą dwa miecze.|Reszta zostaje z tyłu!|Do pierwszej krwi.|Zwycięzca wybiera przejście.','Two swords will do.|Everybody else stand back!|First blood.|Winner picks the passage.'],
    toll:['Haracz za przejście','A toll in gold','Moneta albo miecz!|Kto przegra, ten płaci.|Zobaczymy, kto sięgnie do kieszeni.|Tylko bez fałszywych monet!','Coin or sword!|Loser pays.|We’ll see who reaches for a purse.|No counterfeit coins!'],
    brawl:['Wezwanie do walki','A call to arms','Cały oddział do broni!|Która ekipa silniejsza?|Zaraz się przekonacie!|Pokażemy wam, jak się bije drużyna!','Company, draw your weapons!|Which party is stronger?|You’re about to find out!|We’ll show you how a team fights!'],
    borders:['Podział korytarzy','Divide the corridors','Omińcie nasz korytarz.|Każdy w swoją stronę?|Dobrze. Za tym zakrętem jesteśmy sami.|Nie wchodźcie nam w drogę.','Stay out of our passage.|Separate ways?|Fine. We’re on our own past the bend.|Don’t cross our path.'],
    maps:['Wymiana ostrzeżeń','Trade warnings','Moja lista pułapek za waszą.|Podzielimy się wiedzą o sidłach?|Zgoda. Potem idziemy osobno.|Tylko pułapki. Ani słowa o łupach.','My trap list for yours.|Trade what we know of traps?|Deal. Then we part.|Traps only. No talk of loot.'],
    recruit:['Zmiana barw','Changing sides','Ktoś od was chce iść z nami.|Przejście między oddziałami dozwolone?|Wybór jest wolny. Weźcie ochotnika.|Nie zatrzymuję nikogo siłą.','One of yours wants to join us.|Allowed to switch sides?|Free choice. Take the volunteer.|I won’t keep anyone by force.'],
    wall:['Wspólna osłona','Shared shields','Połączmy tarcze!|Osłonimy sobie plecy?|Rannych dajcie do środka.|Zgoda, jeden szyk!','Join shields!|Cover each other?|Wounded in the centre.|Agreed, one formation!'],
    camp:['Wspólne zapasy','Pool supplies','Zapasy na jeden stos!|Podzielimy się racjami?|Jedzą najpierw wyczerpani.|Dobrze. Mamy dodatkowe usta do wykarmienia.','One pile for supplies!|Share our rations?|The exhausted eat first.|Fine. More mouths to feed.'],
    command:['Jeden dowódca','One commander','Wasi prowadzą, my za wami.|Przejmiecie komendę nad całością?|Zgoda. Wszyscy do mnie!|Przyjmuję dowództwo. Ruszamy.','Your lot lead, we follow.|Will you take overall command?|Agreed. Everyone on me!|I accept command. Move out.']
  };
  function ydCoNegotiate38(a,b,left,right,key) {
    if(!canHear(a,b))return;
    const P=fl.party, crew=ydVoiceGroup38([a,b,...left.concat(right).filter(o=>o!==a&&o!==b)]);
    const chosen=right.filter(o=>crew.includes(o)&&o!==b&&!o.boss&&!o.lost&&!caged(o)&&!exiting(o)&&o.type!=='cultist'&&canHear(a,o))
      .sort((x,y)=>ydRelation38(y,a).like-ydRelation38(x,a).like)[0];
    const share=crew.flatMap(food=>food.rations>0?crew
      .filter(o=>o!==food&&o.stamina<o.staminaMax&&ydGive382(food,o))
      .map(recipient=>({food,recipient})):[])
      .sort((x,y)=>x.recipient.stamina/x.recipient.staminaMax-y.recipient.stamina/y.recipient.staminaMax)[0];
    const {food,recipient}=share||{};
    const hot=ydCoNature(a)==='hothead'||ydCoNature(b)==='hothead'||P.strain38>50;
    const greedy=ydCoNature(a)==='greedy'||ydCoNature(b)==='greedy'||ydCoMotive(b)==='treasure';
    const weights={
      steel:5,toll:a.gold||b.gold?(greedy?10:4):0,brawl:crew.length<4?0:hot?8:3,
      borders:4,maps:[...a.saw,...b.saw].some(t=>TRAPS[t])?6:1,
      recruit:chosen?(ydRelation38(chosen,a).like>ydRelation38(chosen,b).like?8:2):0,
      wall:crew.some(o=>o.hp<o.max*.7)?8:4,camp:food&&recipient?(recipient.winded?10:4):0,
      command:a.boss||b.type==='cultist'||caged(b)||exiting(b)?0:b.rank>a.rank?8:3
    };
    const pool=ydCoParleys38[key].filter(x=>weights[x]>0);
    const term=ydPick38(pool,x=>weights[x]);
    if(key==='fight'){
      if(P.duel38)return;
      ydCoChallenge(a,b,term==='brawl',true);
      if(!P.duel38)return;
      P.duel38.wager=term==='toll';
    }
    const text=ydCoTerms38[term],reason=L(text[0],text[1]), lines=L(text[2],text[3]).split('|');
    const sig=key==='fight'?'⚔':key==='join'?'🤝':'⇆';
    const id='terms.'+term,k=ydEnding38(id,[1,1]);
    const offered=k>=0&&ydScene38({a,b,key:id,kind:'party',title:reason,icon:sig,ending:k,lines:[ydFresh38(lines.slice(0,2)),lines[2+k]]});
    // A captain can issue a challenge unilaterally. Sharing supplies or
    // accepting a new command needs the other captain's actual reply.
    if(key==='fight'){
      if(!offered)ydCoSuggest(a,b,'d16',true);
      ydParleyNote382(a,b,key,term,sig,reason);
    }else{
      if(!offered)return;
      fl.scene38.parley382={key,term,ids:crew.map(o=>o.id),food:food?.id,recipient:recipient?.id,chosen:chosen?.id};
      ydPauseHands382(fl.scene38);
    }
    return term;
  }
  function ydParleyNote382(a,b,key,term,sig,reason){
    const P=fl.party,title=L('Dwie drużyny','Two parties');
    floatHero(a,sig+' '+reason,'#ffd582',13,-1.2);floatHero(b,sig,'#94d4ff',16,-1.1);
    P.meetingId38='meeting.'+term+'.'+Math.round(fl.time*100);
    ydHighlight38(P.meetingId38,title,ydNote38(title,reason,sig,6));
    ydCoStats('meeting38_'+key);ydCoStats('treaty38_'+term);
    P.meeting38=key;P.treaty38=term;
  }
  function ydParleyCrew382(s){
    return ydVoiceGroup38(s.parley382.ids.map(byId).filter(ydCoLive));
  }
  function ydParleyReady382(s){
    const {a,b,parley382:p}=s;
    if(fl.party.duel38||fl.party.council||fl.fearless||goingOut()||!canHear(a,b)||
       [a,b].some(h=>caged(h)||exiting(h)||h.stunUntil>fl.time||panicking(h)))return false;
    if(p.key==='apart'&&!fl.party.g2)return false;
    const crew=ydParleyCrew382(s);
    if(p.term==='recruit'){
      const h=byId(p.chosen);
      return crew.includes(h)&&!caged(h)&&!exiting(h)&&fl.party.g2.ids.has(h.id);
    }
    if(p.term!=='camp')return true;
    const food=byId(p.food),recipient=byId(p.recipient);
    return crew.includes(food)&&crew.includes(recipient)&&food.rations>0&&ydGive382(food,recipient);
  }
  function ydParleyReply382(s){
    const {a,b,parley382:p}=s,{key,term}=p,P=fl.party,crew=ydParleyCrew382(s);
    ydParleyNote382(a,b,key,term,s.icon,s.title);
    if(key==='join'){
      P.allied38=true;
      if(P.g2?.why==='banner')g2End('merge');
      const map=new Set(crew.flatMap(o=>[...o.saw]));
      for(const o of crew){o.saw=new Set(map);o.banner38=0;o.needPlan=true;}
      ydCoShift(a,b,13,16,'peace',true);ydCoShift(b,a,13,16,'peace',true);
      if(term==='command'){P.leaderId=b.id;b.mood.pride=Math.min(100,b.mood.pride+12);replanAll();}
      if(term==='wall'){
        const line=crew.filter(o=>!caged(o)).sort((x,y)=>x.hp/x.max-y.hp/y.max);
        for(let i=0;i<Math.floor(line.length/2);i++){
          const guard=line[line.length-1-i],weak=line[i];
          weak.guard38={id:guard.id,until:fl.time+14};guard.cover38={id:weak.id,room:guard.room,until:fl.time+20};
        }
      }
      if(term==='camp'){
        const food=byId(p.food),recipient=byId(p.recipient);
        ydShareSupply382(food,recipient);recipient.rations++;ydCoShift(recipient,food,8,7,'meal',true);
        if(recipient.stamina<recipient.staminaMax*.7)takeSupply(recipient,'rations');
      }
    }else if(key==='apart'&&P.g2){
      if(term==='maps'){
        for(const who of crew)for(const t of [...a.saw,...b.saw])if(TRAPS[t])who.saw.add(t);
        a.echoPlan38=b.echoPlan38={goal:'careful',until:fl.time+18};a.rethink38=b.rethink38=true;
      }
      if(term==='recruit'){
        const chosen=byId(p.chosen);
        P.g2.ids.delete(chosen.id);chosen.banner38=0;chosen.plan=P.plan;chosen.needPlan=true;
        ydCoShift(chosen,a,15,12,'friend');ydCoShift(b,chosen,-17,-12,'split');ydCoSuggest(chosen,a,'d18');
      }
      P.g2.target=g2Target(b,a);b.needPlan=true;
      if(term==='borders'){
        const route=nearestOf(bfs(a.x,a.y,{known:true}),frontier().filter(i=>i!==P.g2.target));
        if(route>=0){P.target=route;a.needPlan=true;}
      }
    }
    return term;
  }
