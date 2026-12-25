  // Discovery identity belongs to the layout, not to an item or a room type.
  const ydSiteNames38=L(['Podziemne źródło','Stary grobowiec','Ruiny cudzego lochu','Zapomniana kapliczka','Kryształowa ściana','Zapadnięty szyb','Śpiące legowisko','Skarbiec poprzednika'],
    ['Underground spring','Ancient tomb','Ruined dungeon','Forgotten shrine','Crystal wall','Collapsed shaft','Sleeping den','The old treasury']);
  const ydSiteRules38=L([
    'Źródło leczy 8% zdrowia. Mokre ubrania przewodzą prąd.',
    'Pierwsze otwarcie w każdej fali daje 6 monet albo budzi szkielet.',
    'Pierwszy intruz uruchamia stare sidła. Zyskuje też trop do skarbu.',
    'Modlitwa koi strach. Ktoś obok usłyszy wyznanie.',
    'Reakcje żywiołów dosięgają kolejnego sąsiada. Odłamek może też zranić obrońcę.',
    'Jednokierunkowy skrót przenosi jednego śmiałka w głąb lochu. Reszta zostaje.',
    'Hałas budzi ogra. W półśnie bije także inne potwory.',
    'Na otwarcie zamka potrzeba czterech sekund. W środku czeka 8 monet.'
  ],[
    'The spring heals 8% of health. Wet clothes conduct lightning.',
    'Once per wave the sarcophagus gives up six coins or an angry skeleton.',
    'Old snares catch the first intruder, who also finds a clue to some loot.',
    'Prayer calms the nerves. Someone nearby hears a confession.',
    'Elemental reactions reach one more neighbour. Shards can hit defenders too.',
    'One brave soul takes a one-way shortcut deeper into the dungeon.',
    'Noise wakes an ogre. Half asleep, it even strikes other monsters.',
    'The lock takes four seconds to pick. Eight coins lie beyond it.'
  ]);
  const ydSiteArts38=['flood','coffin','snare','altar','mirror','trapdoor','ogre','heavychest'];
  function ydSites38(){
    if(!run?.layout||run.tutorial||run.finds38)return;
    const pool=new Set(), map=run.layout;
    for(const c of map.cells.values())for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const k=cellKey(c.cx+x,c.cy+y);
      if(inStart(c.cx+x,c.cy+y)&&!map.cells.has(k))pool.add(k);
    }
    const cells=[...pool],kinds=ydSiteNames38.map((_,i)=>i);
    // Keep the main simulation RNG stream unchanged, including on the first wave.
    const dice=ydDayRandom('dig38/'+(run.daily?.day||run.id||'legacy')+'/'+[...map.cells.keys()].join('/'));
    run.finds38={};
    for(let i=0;i<2&&cells.length;i++)run.finds38[cells.splice(Math.floor(dice()*cells.length),1)[0]]={kind:kinds.splice(Math.floor(dice()*kinds.length),1)[0]};
  }
  function ydUncover38(k){
    const site=run.finds38?.[k]; if(!site||site.seen)return;
    site.seen=true;
    // The marker is present even for a zero reward. Reopening the dialog
    // must not run the discovery or credit the card a second time.
    site.pendingBonus=4*ydCard38('find1');
    fl.essence+=site.pendingBonus;
    openModal({type:'find38',k,bonus:site.pendingBonus});
    return true;
  }
  function ydResumeSite38(){
    for(const [k,site] of Object.entries(run.finds38||{})){
      // Older versions saved "seen" before the player chose an option.
      // Both completed outcomes wrote an explicit boolean to buried.
      if(site.seen && site.buried==null && run.layout.cells.has(k)){
        site.pendingBonus ??= 0;
        queueModal({type:'find38',k,bonus:site.pendingBonus});
      }
    }
  }
  function ydRenderSite38(card,m){
    const site=run.finds38[m.k], i=site.kind;
    card.append(el('div','eyebrow',L('ODKRYCIE PODCZAS KOPANIA','EXCAVATION FIND')),el('h2','',ydSiteNames38[i]));
    const art=el('div','gh-find38');art.innerHTML=ydIllustrate38(ydSiteArts38[i]);card.append(art);
    card.append(el('p','lead',ydSiteRules38[i]));
    if(m.bonus)card.append(el('p','', '+'+(Number.isInteger(m.bonus)?m.bonus:fmt2(m.bonus))+L(' Esencji',' Essence')));
    const act=bury=>{
      if(site.buried!=null||run.finds38?.[m.k]!==site)return;
      site.buried=bury;
      delete site.pendingBonus;
      const saved=fl.phase==='build'?saveRun('build'):ydSaveRaid();
      closeModal();
      if(!saved)note(L('Nie udało się zapisać wyboru.', 'Could not save your choice.'));
      setHint(bury?L('Zasypano. Pozostał zwykły pokój.','Filled in. An ordinary room remains.'):ydSiteNames38[i]);
    };
    card.append(btn('primary',L('Zostaw','Keep it'),L('Nie zajmuje pola budowy.','Uses no building slot.'),()=>act(false)),
      btn('',L('Zasyp','Fill it in'),L('Na stałe wyłącza efekt.','Permanently removes this effect.'),()=>act(true)));
  }
  // Raid room IDs are stable through excavation. Keep the current closure
  // separate from the next mission's room and from the saved room upgrade.
  const ydSackedRoom38=r=>fl.phase==='raid'&&r>=0&&fl.sackedId38===r;
  const ydSackHint38=()=>L('Komnata zniszczona do końca fali.', 'Chamber wrecked until the wave ends.');
  function ydSackEffects38(){
    const s=fl.rooms[fl.sackedId38];
    if(s&&ydSackedRoom38(s.id)){s.rt=null;s.rk=null}
  }
  function ydDisable38(resume=false){
    if(!resume)ydMissionStart38();
    if(!resume||fl.sackedId38==null)fl.sackedId38=run.sacked38?.wave===run.wave?(fl.rooms.find(r=>r.key===run.sacked38.room)?.id??-1):-1;
    ydSackEffects38();
    for(const m of fl.items.values())if(denOff(m)||fl.sackedId38>=0&&!m.temp&&!m.dropped&&
      ydSackedRoom38(slotRoom(m.type,m.homeX??m.x,m.homeY??m.y))){
      m.muted38=run.wave;m.disabled=true;
      if(MONSTERS[m.type]){m.hp=0;m.down=false}
    }
    fl.bRooms=computeBRooms();
  }
  function ydSiteOf38(h){
    const r=fl.rooms[h.room],s=run.finds38?.[r?.key];return s?.seen&&s.pendingBonus==null&&!s.buried&&s.blocked38!==run.wave?s:null;
  }
  function ydCrystal38(h,k){
    if(ydSiteOf38(h)?.kind!==4||fl.crystalEcho38>fl.time)return;
    // A blunt attack also shatters a target after a fall. Only the ice
    // version is elemental. The echo must not trigger itself on a daze.
    if(k==='shatter'?!(h.frostUntil>fl.time):!['shock','spark','steam','frost','blaze','detonate','webfire'].includes(k))return;
    fl.crystalEcho38=fl.time+.6;
    const o=alive().find(x=>x!==h&&hdist(h,x)<=2);
    if(o){setStatus(o,'dazed',1.5);floatHero(o,ydSiteNames38[4],'#a4ecff',12,-1)}
    const m=[...fl.items.values()].find(x=>MONSTERS[x.type]&&x.hp>1&&Math.hypot(x.x-h.tx,x.y-h.ty)<=2);
    if(m){m.hp=Math.max(1,m.hp-3);m.flash=.25}
  }
  function ydSiteTick38(a,b,site,dt){
    if(a.crystal||a.fleeing||a.gone||caged(a)||a.state==='fight'&&site.kind!==6)return;
    if(site.wave!==run.wave){site.wave=run.wave;site.visitors=[];site.fired=false;site.progress=0}
    const i=site.kind,first=!site.visitors.includes(a.id);
    if(first){
      site.visitors.push(a.id);floatHero(a,ydSiteNames38[i],'#ffe29e',12,-1);
      const fear=ydCard38('find2'),slow=ydCard38('find3');
      if(fear)addFear(a,3*fear,'trapdoor');
      if(slow)setStatus(a,'slow',slow);
      ydStoryDig38(a,site);
      if(i===0){a.hp=Math.min(a.max,a.hp+Math.ceil(.08*a.max));setStatus(a,'wet',9)}
      if(i===3){a.fear=Math.max(0,a.fear-14);if(b)ydCoShift(b,a,a.loot? -4:6,4,'gift')}
      if(i===4)a.mood.pride+=4;
    }
    if(i>=8)return ydExtraSite38(a,b,site,dt,first);
    if(site.fired||[0,3,4].includes(i))return;
    if(i===5&&(a.nx!==null||a.state!=='walk'||goingOut()))return;
    if(i===6&&!(a.state==='fight'||a.hurtAt>fl.time-1||a.bubble?.until>fl.time||b))return;
    if(i===7){
      if(!ydWorker382(a)||!ydSafe38(a)||a.job382===fl.time)return;
      site.progress+=dt;
      if(site.progress<4){a.state='wait';a.timer=.7;a.needPlan=true;tacticalCue(a,'repair',.5);return}
    }
    site.fired=true;
    if(i===1||i===6){
      const m=(i===6||Math.random()<.5)&&riseZombie(a,i===6?'ogre':'skeleton');
      if(m){ydDenInit(m);if(i===6)m.awake38=true}
      else dropAt(a.tx,a.ty,null,6,true);
    }
    if(i===2){setStatus(a,'root',2.4);dropAt(a.tx,a.ty,null,2,true)}
    if(i===5){
      const d=q=>Math.hypot(q[0]-fl.ent.x,q[1]-fl.ent.y);
      const to=fl.rooms.filter(r=>r.id!==a.room&&r.kind==='room'&&r.id!==fl.heart.room)
        .flatMap(r=>r.tiles).filter(([x,y])=>walkable(x,y)&&!ydFloorBusy(x,y)&&!fl.items.has(key(x,y))).sort((a,b)=>d(b)-d(a))[0];
      if(!to){site.fired=false;return}
      a.path=[];a.x=a.tx=to[0];a.y=a.ty=to[1];a.needPlan=true;
      visitGuardRoom(a,roomOf(...to));reveal(a);a.inR=realNow;setStatus(a,'dazed',2);
    }
    if(i===7)dropAt(a.tx,a.ty,null,8,true);
    ydHighlight38('site.'+i,L('Odkrycie','Discovery'),ydNote38(ydSiteNames38[i],a.nm[0]+' · '+ydSiteRules38[i],'◆',6));
  }
  const ydVigilLines38=L([
    'Nie zostawię cię tu po ciemku.','Powiem im, gdzie cię szukać.','W domu zapalą drugą świecę.',
    'Zostanę, aż zgaśnie.','Przepraszam. Nie dam rady cię zabrać.','Niech chociaż będzie ci ciepło.',
    'Znam drogę. Teraz już znam.','Już możesz puścić miecz.','Kto mi teraz powie, że źle skręcam?'
  ],[
    'I won’t leave you in the dark.','I’ll tell them where to find you.','They’ll light another candle back home.',
    'I’ll stay until it goes out.','I’m sorry. I can’t carry you out.','At least you’ll be warm.',
    'I know the way now. Finally.','You can let go of the sword now.','Who’s going to tell me I took a wrong turn?'
  ]);
  // The living choose what to do at the body. A disposition alone does not
  // create a bond. An ally busy with a fight is still a witness.
  const ydLastWords38={
    vigil:[L('Pożegnanie','Farewell'), '✦',ydVigilLines38],
    resolve:[L('Przysięga','A vow'),'⚔',L([
      'Dobra. Teraz moja kolej.','Nie daruję im tego.','Jeszcze z nimi nie kończę.',
      'Mieliśmy wrócić razem.','Pożałują tego.','Wiem już, po co tu jestem.'
    ],[
      'Right. My turn.','They won’t get away with this.','I’m not done with them.',
      'We were meant to go home together.','They’ll regret this.','Now I know why I’m here.'
    ])],
    homeward:[L('Decyzja o odwrocie','Turning back'),'↩',L([
      'Wybacz. Muszę stąd wyjść.','Ktoś musi wrócić i im powiedzieć.',
      'Wracam. Choćby na kolanach.','Nie chcę tu zostać.','Dość. Wracam do domu.','Nie udźwignę cię. Wybacz.'
    ],[
      'Forgive me. I have to get out.','Someone has to go back and tell them.',
      'I’ll crawl home if I have to.','I don’t want to stay here.','Enough. I’m going home.','I can’t carry us both.'
    ])],
    truce:[L('Koniec sporu','Making peace'),'☁',L([
      'Teraz już nieważne, kto miał rację.','Głupio wyszło z tą kłótnią.',
      'Możemy już przestać się kłócić?','Chyba też mam za co przeprosić.',
      'Nie tak miało się to skończyć.','Odwołuję to, co wtedy padło.'
    ],[
      'Doesn’t matter who was right anymore.','That was a stupid fight.',
      'Can we stop arguing now?','I owe you an apology too.',
      'It wasn’t meant to end like this.','I take it back. All of it.'
    ])]
  };
  function ydLastChoice38(a,dead){
    const link=ydRelation38(a,dead),nature=ydNature38(a),wish=ydMotive38(a);
    const close=link.kin||link.debt||link.like>=25&&link.trust>=15;
    const caring=['loyal','caring','sentimental','tearful'].includes(nature);
    const helped=link.facts?.aid||link.facts?.guard||link.facts?.rescue;
    const fearful=a.fear/a.courage,anger=a.mood.anger;
    if(fearful>.65||a.hp<.35*a.max||exiting(a)||a.crystal)return;
    if((link.like<0||link.trust<0)&&!link.kin){
      if(caring&&['insult','split','bet','fight','lie','theft'].includes(link.why))return 'truce';
      return;
    }
    if(!close&&!helped&&!(caring&&link.like>0&&link.trust>0))return;
    if((wish==='safety'||wish==='home'||nature==='coward'||nature==='careful')&&
       (fearful>.4||a.hp<a.max*.6)&&!a.boss&&!a.stand&&fl.party.leaderId!==a.id&&alive().length>1)return 'homeward';
    if((wish==='revenge'||anger>=55||nature==='hothead'&&anger>=30)&&
       a.hp>=.45*a.max&&fearful<.5&&!inB('shackles',a.room))return 'resolve';
    if(close||helped&&caring)return 'vigil';
  }
  function ydPyre38(crew){
    if(fl.scene38||goingOut()||fl.party.duel38||fl.party.council||fl.fearless||fl.exhausted)return;
    for(const dead of fl.heroes){
      if(!ydFallenHero(dead)||dead.pyre38!=null)continue;
      const pos=ydBodyPoint(dead);
      const range=3.6;
      const visible=crew.filter(h=>ydLocal38(h,{tx:Math.floor(pos.x),ty:Math.floor(pos.y)},7,false)&&
        Math.hypot(h.tx+.5-pos.x,h.ty+.5-pos.y)<range&&ydFallenVisible(h,Math.floor(pos.x),Math.floor(pos.y)));
      const near=ydVoiceGroup38(visible.filter(h=>ydSafe38(h)&&!caged(h)&&!panicking(h))
        .sort((a,b)=>ydRelation38(b,dead).like-ydRelation38(a,dead).like));
      if(near.length===1&&visible.length===1){
        const a=near[0],d=fl.deaths?.find(x=>x.id===dead.id);
        if(!d?.sawBody?.has(a.id)||fl.time-d.t<3||hdist(a,dead)>2.6||a.bubble?.until>fl.time)continue;
        const key=ydLastChoice38(a,dead);
        if(!key)continue;
        const [title,icon,words]=ydLastWords38[key],line=ydFresh38(words);
        if(!ydScene38({a,key,ending:words.indexOf(line),kind:'party',title:title+' · '+a.nm[0]+' / '+dead.nm[0],
          lines:[line],icon,major:true,calm:key!=='homeward',story38:key+'.'+dead.id,focus38:title,duration:key==='vigil'?4.2:3}))continue;
        dead.pyre38=fl.time;dead.solo382=true;lookAt(a,pos.x,pos.y);
        if(key==='homeward'){a.goHome=true;a.needPlan=true;ydCoStats('turnBack38')}
        else if(key==='resolve'){
          a.rageUntil=Math.max(a.rageUntil||0,fl.time+7);a.mood.anger=Math.max(a.mood.anger,70);
          tacticalCue(a,'strike',.7);ydCoStats('griefVows38');
        }else if(key==='truce'){
          a.mood.anger=Math.max(0,a.mood.anger-25);
          if(a.offended38?.id===dead.id)a.offended38=null;
          ydCoShift(a,dead,12,10,'peace',true);ydCoStats('reconciled38');
        }else{ydCoStats('vigils38');a.fear=Math.max(0,a.fear-4)}
        return;
      }
      if(near.length<2)continue;
      const [a,b]=near, r=ydRelation38(a,dead);
      if(!canHear(a,b))continue;
      const lines=L([
        ['Podaj ogień. Ja zostanę.','Zostaniemy razem.'],
        ['Na stosie była jeszcze sakwa.','I niech tam zostanie.'],
        ['Zawsze prosił o ciepły kąt.','Może odrobinę mniej ciepły.'],
        ['Kto zaniesie popiół do domu?','Podzielimy drogę na pół.'],
        ['Jeszcze jeden dług do oddania.','Spłać go, osłaniając żywych.'],
        ['Wrzucę do ognia ostatni grosz.','Żeby było na przewóz.'],
        ['Kto opowie, jak było?','Ja. I nic nie upiększę.'],
        ['Zgaś moją pochodnię.','Przez chwilę wystarczy ten ogień.'],
        ['Zostawię tu nasz znak.','Dorysuję brakującą kreskę.']
      ],[
        ['Pass the torch. I’ll stay.','We’ll stay together.'],
        ['There was a purse on the pyre.','Leave it there.'],
        ['Always wanted a warm hearth.','Maybe a little less warm.'],
        ['Who takes the ashes home?','You go halfway. I’ll take the rest.'],
        ['I still owe a debt.','Pay it by guarding the living.'],
        ['One last coin for the flames.','That should cover the crossing.'],
        ['Who will tell the story?','I will. No embellishments.'],
        ['Put my torch out.','This flame will do for now.'],
        ['I’ll leave our mark here.','Let me add the missing stroke.']
      ]);
      if(dead.female&&lines[2][0].includes('prosił'))lines[2][0]='Zawsze prosiła o ciepły kąt.';
      const ending=ydEnding38('pyre',[r.like>20?10:4,ydNature38(b)==='greedy'?7:1,r.like<0?5:1,
        ydMotive38(a)==='home'?8:2,r.debt?11:1,a.gold>0?4:0,
        near.some(h=>h.type==='chronicler')?10:2,a.fear>15?6:1,ydNature38(a)==='sentimental'?8:2]);
      if(ending===-1)return;
      if(!ydScene38({a,b,key:'pyre',kind:'party',title:L('Ostatni ogień','A final flame')+' · '+dead.nm[0],
        lines:lines[ending],icon:'✦',major:true,calm:true,ending,duration:5.4}))return;
      fl.scene38.focus38=L('Ostatni ogień','A final flame');
      fl.scene38.story38='pyre.'+dead.id;
      ydHighlight38(fl.scene38.story38,fl.scene38.focus38);
      dead.pyre38=fl.time;dead.solo382=false;fl.stats.pyres38=(fl.stats.pyres38||0)+1;
      for(const h of near){h.fear=Math.max(0,h.fear-6);h.mood.anger=Math.max(0,h.mood.anger-8);lookAt(h,pos.x,pos.y)}
      if(ending===3)ydCoShift(a,b,9,10,'gift',true);
      if(ending===4){ydRelation38(a,b).debt=true;r.debt=false}
      if(ending===5){a.gold--;ydGesture38(a,'$',b)}
      if(ending===6){b.claim38={honest:true,fallen:true,with:dead.nm[0]};b.mood.pride+=7}
      if(ending===7)for(const h of near)h.fear=Math.max(0,h.fear-4);
      if(ending===8){ydGesture38(a,'♥',b);b.mood.fatigue=Math.max(0,b.mood.fatigue-8)}
      ydCoShift(b,a,ending===1?-6:7,ending===1?-5:6,ending===1?'body':'joke');
      fl.party.strain38=Math.max(0,(fl.party.strain38||0)-6);return;
    }
  }
  function ydIllustrate38(t){
    const src=ART.tile(ITEMS[t]?t:'cage');
    return '<img alt="" src="'+src+'" />';
  }
  function ydTrapCase38(a,b,crew){
    const status=k=>statusOn(a,k);
    if(caged(a))return ydRelation38(b,a).trust<0?3:crew.some(x=>x!==a&&caged(x))?2:1;
    if(fl.gem&&Math.hypot(a.tx-fl.gem.x,a.ty-fl.gem.y)<4)return 35;
    if(status('oiled'))return statusOn(b,'burn')||b.inv.some(i=>i.type==='torch')?5:4;
    if(status('root')&&a.saw?.has('frostbreath'))return 6;
    if(status('poison')&&statusOn(b,'poison'))return 7;
    if(status('seduced'))return 9;
    if(a.cursed)return a.loot?19:8;
    if(status('burn'))return 26;
    if(status('marked'))return 25;
    if(status('bleed'))return 24;
    if(a.state==='disarm')return 15;
    if(a.crystal)return 34;
    if(a.phobiaSeen?.size)return 31;
    if(a.entry.scar&&a.hp<a.max*.6)return 32;
    if(a.hp<a.max*.5&&b.inv.some(i=>i.type==='potion'))return 33;
    if(a.course38?.plan==='bait'&&a.loot)return 17;
    if(isRt(a.room,'dark'))return 23;
    if((fl.deaths||[]).some(d=>d.id!==a.id&&d.knows.has(a.id)&&fl.heroes[d.id]?.room===a.room))return 37;
    const cases={mirror:10,portrait:11,alarmplate:12,pendulum:13,arrows:14,mimic:18,heavychest:20,loot3:20,knobless:21,gate:22,returngate:22,fountain:27,cauldron:27,coffin:28,bones:29,weepdoll:30,bridgetroll:36};
    for(const it of fl.items.values())if(Math.hypot(it.x-a.tx,it.y-a.ty)<2.6){
      if(it.jamUntil>fl.time)return 39;
      if(TRAPS[it.type]&&a.entry.returning&&a.saw.has(it.type))return a.rank<b.rank?40:16;
      if(cases[it.type])return cases[it.type];
      if(isLoot(it.type))return ydNature38(a)==='careful'||ydMotive38(a)==='safety'?17:38;
    }
    return 0;
  }
  function ydSharedPotion382(a,b){
    return b.inv.find(i=>i.type==='potion'&&!i.cursed&&canTake(a,i));
  }
  function ydWorldHands382(a,b,n){
    if(!ydHands382(a,b))return false;
    if(n<=3)return caged(a)&&b.refuse38!==a.id;
    if(caged(a))return false;
    if(n===4||n===5)return statusOn(a,'oiled');
    if(n===6)return a.rootUntil>fl.time;
    if(n===7)return statusOn(a,'poison')&&statusOn(b,'poison');
    if(n===8||n===19)return a.cursed&&b.type==='priest';
    if(n===33)return a.hp<a.max*.5&&ydGive382(a,b)&&!!ydSharedPotion382(a,b);
    return statusOn(a,n===24?'bleed':'burn');
  }
  function ydWorldEvent38(a,b,group,n){
    const id=group+n, key='world.'+id, r=ydRelation38(b,a);
    if(fl.worldSeen38?.[id])return;
    const ending=ydEnding38(key,ydTemperWeights38(b,[Math.max(.5,4+r.trust/12+(ydNature38(b)==='caring'?5:0)),Math.max(.4,1-r.like/12+b.mood.anger/20+(ydNature38(b)==='spiteful'?4:0)),ydNature38(b)==='dramatic'?6:2]));
    if(ending===-1)return;
    const physical=group==='trap'&&(n<=7||ending===0&&([24,26,33].includes(n)||
      b.type==='priest'&&(n===8||n===19)));
    if(physical&&!ydWorldHands382(a,b,n))return;
    const calm=({trap:[19,27,29,37],guild:[1,4,11],find:[1,2,3,4,6,7,11]})[group].includes(n);
    const title=group==='find'?ydSiteNames38[ydSiteOf38(a).kind]:group==='guild'?ydOrderNames38[run.plan38.family]:a.nm[0]+' · '+b.nm[0];
    const lines=ydWorldLines(group,n,a,b,ending);
    if(!ydScene38({a,b,key,kind:'world',title,lines,icon:group==='guild'?'⚑':ending===1?'!':'?',ending,major:calm,calm}))return;
    if(physical){
      fl.scene38.hand382=n;
      ydPauseHands382(fl.scene38);
      return;
    }
    fl.scene38.world382={group,n};
  }
  function ydSettleWorld382(a,b,group,n,ending){
    (fl.worldSeen38||={})[group+n]=true;
    if(group==='trap'&&ending===0&&(n<=7||[24,26,33].includes(n)))tacticalCue(b,n<=3?'work':'help',.95);
    const help=ending===0,nasty=ending===1;
    ydCoShift(a,b,help?8:nasty?-10:4,help?8:nasty?-11:1,help?'gift':nasty?'insult':'joke');
    if(help){a.fear=Math.max(0,a.fear-4);b.mood.pride+=5}
    else if(nasty){a.mood.anger=Math.min(100,a.mood.anger+12);a.needPlan=true}
    else {fl.party.strain38=Math.max(0,(fl.party.strain38||0)-4);b.mood.fatigue=Math.max(0,b.mood.fatigue-6)}
    if(group==='guild'){
      if(help)b.orders38=true;
      if(nasty)a.reject38=true;
      if(n===12&&help)b.escort=true;
    }
    if(group==='find'&&n===6)ydCoShift(b,a,help?10:-3,help?5:-5,'joke');
    if(group!=='trap')return;
    if(n<=3&&hdist(a,b)<=2){
      if(help){freeCaged(a,true,'rescue',b);ydCoShift(a,b,18,24,'rescue');ydRelation38(a,b).debt=true}
      else if(nasty){b.needPlan=true;b.refuse38=a.id}
      else a.cageUntil+=1.2;
    }
    if(n===4||n===5){
      if(help)clearStatus(a,'oiled');
      else if(nasty&&n===5)setStatus(a,'burn',1.2,'fire');
      else setStatus(b,'slow',1.5);
    }
    if(n===6&&!nasty){a.rootUntil=Math.min(a.rootUntil,fl.time+(help?.1:1));if(!help)setStatus(b,'slow',1.2)}
    if(n===7){const x=help?a:nasty?b:pick([a,b]);x.poison=Math.max(0,x.poison-1)}
    if((n===8||n===19)&&b.type==='priest'&&help)ydLiftCurse382(a);
    if(n===9&&!nasty)clearStatus(a,'seduced');
    if(n===26&&help)setStatus(a,'wet',3);
    if(n===24&&help)a.bleedUntil=fl.time;
    if(n===33&&help){
      const gift=ydSharedPotion382(a,b);
      if(gift){
        b.inv.splice(b.inv.indexOf(gift),1);a.inv.push(gift);
        ydRelation38(a,b).debt=true;ydCoStats('potionsGiven');
        b.giveCd=fl.time+10;
      }
    }
    if([10,11,16,31,32].includes(n))a.fear=clamp(a.fear+(help?-5:nasty?4:0),0,a.courage);
  }
  function ydRescueScene38(a,b,crew,g,order){
    const name=run.prison38?.name;
    // An ally from this party may have been caged in the very room
    // where the guild expects to find its missing veteran.
    const wrong=g.label&&name&&g.label!==name||
      crew.some(h=>h.room===a.room&&caged(h)&&h.nm[0]!==g.label);
    if(order.lied||wrong)return 5;
    return ydSafe38(a)&&ydSafe38(b)&&ydNature38(a)==='careful'?4:3;
  }
  function ydWorldTick(dt){
    if(run.tutorial||fl.worldAt38>fl.time)return;
    if(run.wave===1){
      fl.worldAt38=fl.time+.45;
      if(!run.daily)ydPyre38(alive().filter(h=>h.room>=0));
      return;
    }
    const elapsed=Math.min(.65,fl.time-(fl.worldPrev38||0));
    fl.worldPrev38=fl.time;fl.worldAt38=fl.time+.45;
    const crew=alive().filter(h=>h.room>=0);
    ydStoryOrders38(crew);
    ydGoalTick38(crew,elapsed);
    ydPyre38(crew);
    for(const m of fl.items.values())if(m.awake38&&m.hp>0&&!(m.swing38>fl.time)){
      const t=[...fl.items.values()].find(x=>x!==m&&MONSTERS[x.type]&&x.hp>0&&ydLocal38(m,x,1.5,false)&&Math.hypot((m.gx??m.x+.5)-(x.gx??x.x+.5),(m.gy??m.y+.5)-(x.gy??x.y+.5))<=1.5);
      if(t){m.swing38=fl.time+2.5;tacticalCue(m,'strike',.55);ydGesture38(m,'⚔',t);hurtMonster(t,6,null);m.anim=.4}
    }
    for(const a of crew){
      const site=ydSiteOf38(a);
      if(!site&&(fl.scene38||fl.nextWorld38>fl.time))continue;
      const b=crew.find(x=>x!==a&&x.room===a.room&&ydHands382(a,x))||
        crew.find(x=>x!==a&&x.room===a.room&&hdist(a,x)<=3&&!caged(x));
      if(site)ydSiteTick38(a,b,site,elapsed);
      if(!b||a.room!==b.room||fl.scene38||fl.nextWorld38>fl.time)continue;
      const g=run.goal38,order=run.plan38,atGoal=g&&!g.vacant382&&fl.rooms[a.room]?.key===g.room;
      const t=ydTrapCase38(a,b,crew);
      if(t)ydWorldEvent38(a,b,'trap',t);
      if(!fl.scene38&&site?.kind>=8)ydExtraSiteChat38(a,b,site);else if(!fl.scene38&&site){
        const choices=[[1,2],[3,4],[5],[6],[7],[8],[9,10],[11]][site.kind];
        ydWorldEvent38(a,b,'find',choices.find(i=>!fl.worldSeen38?.['find'+i])||12);
      }
      if(!fl.scene38&&order&&fl.time>3&&atGoal&&!g.done&&ydTasks38[g.id])ydMissionScene38(a,b,g);
      else if(!fl.scene38&&order&&fl.time>3){
        const rescue=g?.id==='captive'&&atGoal?ydRescueScene38(a,b,crew,g,order):3;
        const n=g?.done?(g.id==='treasure'&&atGoal&&!fl.worldSeen38?.guild8?8:12):atGoal?({captive:rescue,room:6,veteran:7,treasure:9})[g.id]:order.adjust?10:order.lied?11:g?2:1;
        ydWorldEvent38(a,b,'guild',n);
      }
      if(fl.scene38)fl.nextWorld38=fl.time+13;
    }
  }
