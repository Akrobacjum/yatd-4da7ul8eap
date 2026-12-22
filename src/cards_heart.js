  // Gifts enter only the Heart's draw. Thresholds belong to each visitor,
  // while alarms, payouts and spell windows belong to the current wave.
  function ydGift(id,rar,group,plate,value,theme,name,enName,tag,enTag,text,enText,opts={}){
    ydAddon('dh'+id,rar,group,plate,value,name,enName,tag,enTag,text,enText,{...opts,theme,heart:true});
  }
  ydGift('Nurse','r','hero','rose vitrail potion',.12,'pain',
    'Czuła rana','Tender Wound','leczenie po 10 s','heal at 10 s',
    'Po 10 s udręki bohater odzyskuje 12% maks. PŻ. Raz na bohatera.',
    'At 10 s of torment each hero recovers 12% of max HP once.');
  ydGift('Pendulum','r','power','gold eclipse hourglass',2,'control',
    'Wahadło głodu','Hunger Pendulum','sytość po 15 s','satiety at 15 s',
    'Po 15 s udręki każdy bohater daje Gloomheartowi 2 Nasycenia.',
    'Each hero grants the Gloomheart 2 Satiety at 15 s of torment.');
  ydGift('Winding','r','power','steel thorns clock',3,'combo',
    'Nakręć mnie','Wind Me Up','odnowienie po 20 s','recharge at 20 s',
    'Po 20 s udręki bohater skraca odnowienie pułapek w swojej komnacie o 3 s.',
    'At 20 s of torment each hero cuts trap cooldowns in their room by 3 s.');
  ydGift('Bell','l','hero','violet nave bell',4,'control',
    'Dzwon pokutny','Penance Bell','zastój po 25 s','drag at 25 s',
    'Po 25 s udręki bohater idzie o 35% wolniej przez 4 s.',
    'At 25 s of torment each hero moves 35% slower for 4 s.');
  ydGift('Lull','r','power','ice moon wingheart',.2,'pain',
    'Kołysanka głodu','Hungry Lullaby','łagodne ciosy','softer blows',
    'Dopóki Gloomheart jest głodny, ciosy pułapek i potworów zabierają o 20% mniej PŻ, a ból daje o 20% więcej Grozy.',
    'While the Gloomheart is hungry, trap and monster hits deal 20% less damage and pain earns 20% more Dread.',{unique:true});
  ydGift('Veil','r','power','soul thorns mask',.18,'dread',
    'Maska opieki','Mask of Care','ochrona rannych','protect the wounded',
    'Poniżej 35% PŻ bohater otrzymuje o 18% mniej obrażeń od pułapek i potworów, a jego strach daje o 18% więcej Grozy.',
    'Below 35% HP, a hero takes 18% less trap and monster damage and yields 18% more Dread from fear.',{unique:true});
  ydGift('Lantern','r','fear','gold catacomb+moon lantern',.20,'depth',
    'Światło na dnie','Light Below','strach w głębi','fear at depth',
    'Strach rośnie o 20% w komnatach o głębokości co najmniej 3, także w bocznych odnogach.',
    'Fear is 20% stronger in rooms at depth 3 or deeper, including side paths.');
  ydGift('Hour','l','fear','rose gears hourglass',.25,'dread',
    'Godzina wilka','Hour of the Wolf','strach po 18 s','fear after 18 s',
    'Po 18 s udręki bohater odczuwa o 25% więcej strachu do końca fali.',
    'After 18 s of torment the hero suffers 25% more fear for the rest of the wave.');
  ydGift('Scent','r','power','toxic roots blood',.22,'venom',
    'Zapach rdzy','Scent of Rust','jad i ból','poison and pain',
    'Ból zatrutych bohaterów daje o 22% więcej Grozy.',
    'Pain inflicted on poisoned heroes grants 22% more Dread.',{stage:2,needs:['spider','miasma','zombie','arrows']});
  ydGift('Torch','r','power','fire eclipse lantern',.25,'fire',
    'Wieczny znicz','Eternal Torch','ogień i strach','fire and fear',
    'Strach płonącego bohatera daje o 25% więcej Grozy.',
    'Fear earns 25% more Dread from burning heroes.',{stage:2,needs:['fire','arrows','oilslick','imp']});
  ydGift('Echoes','r','power','soul catacomb mirrors',.2,'dread',
    'Blizny pamięci','Memory Scars','powracający','returning heroes',
    'Ból i strach powracających bohaterów dają o 20% więcej Grozy.',
    'Returning heroes yield 20% more Dread from pain and fear.',{stage:2});
  ydGift('Coin','r','power','gold thorns bag ghost',.20,'loot',
    'Okup za duszę','Soul Ransom','ból rabusia','looter pain',
    'Ból bohatera, który zebrał skarb w tej fali, daje o 20% więcej Grozy.',
    'Pain earns 20% more Dread from heroes who collected treasure this wave.',{req:'loot'});
  ydGift('Vow','r','power','steel vitrail chains',.21,'control',
    'Śluby milczenia','Vow of Silence','uwięzieni','restrained',
    'Unieruchomieni i spowolnieni pajęczyną bohaterowie dają o 21% więcej Grozy ze strachu.',
    'Rooted or webbed heroes grant 21% more Dread from fear.',{needs:['web','cage','spider','snare']});
  ydGift('Ribs','r','power','ash catacomb+chains stairs',.06,'depth',
    'Żebra lochu','Ribs of the Dungeon','ból za głębokość','pain per depth',
    'Ból daje o 6% więcej Grozy za każdy punkt głębokości bieżącej komnaty. Liczą się do 4 punktów.',
    'Pain earns 6% more Dread per point of current room depth, counting up to 4 points.');
  ydGift('Ritual','l','power','violet eclipse chalice',.26,'combo',
    'Rytuał trzech','Rite of Three','combo i strach','combo and fear',
    'Przy combo ×1,5 lub większym strach daje o 26% więcej Grozy.',
    'At a combo of ×1.5 or higher, fear earns 26% more Dread.',{stage:2});
  ydGift('Mirror','l','power','rose moon mirrors',.22,'pain',
    'Strach przed bólem','Fear of Pain','dwa progi','double threshold',
    'Bohater z co najwyżej połową PŻ i strachem równym co najmniej połowie odwagi daje o 22% więcej Grozy z bólu i strachu.',
    'Heroes at half HP or less with fear at least half their Courage grant 22% more Dread from pain and fear.');
  ydGift('Crucible','r','power','fire forge reliquary',3,'fire',
    'Tygiel Gloomhearta','Gloomheart Crucible','pierwsza reakcja','first reaction',
    'Pierwsza reakcja statusów na każdym bohaterze daje 3 Nasycenia.',
    'The first status reaction on each hero grants 3 Satiety.',{stage:3});
  ydGift('Spiral','l','power','toxic storm whirlpool',3,'fire',
    'Spirala przemian','Changing Spiral','reakcja i pułapki','reaction recharge',
    'Reakcja statusów skraca odnowienie pułapek w komnacie o 3 s. Najwyżej raz na 5 s na komnatę.',
    'A status reaction cuts trap cooldowns in that room by 3 s. Once per room every 5 s.',{stage:3});
  ydGift('Farewell','r','power','soul eclipse wanderer',2,'dread',
    'Pożegnalny toast','Farewell Toast','ucieczka po 10 s','flight after 10 s',
    'Każdy bohater, który zaczyna uciekać po co najmniej 10 s udręki, daje 2 Nasycenia. Raz na bohatera.',
    'Each hero who starts fleeing after at least 10 s of torment grants 2 Satiety once.');
  ydGift('Toll','r','hero','gold nave wingheart',3,'hunt',
    'Dzwon na trwogę','Alarm Bell','panika drużyny','party panic',
    'Pierwsza ucieczka w fali spowalnia pozostałych bohaterów o 25% na 3 s.',
    'The first fleeing hero each wave slows the other heroes by 25% for 3 s.');
  ydGift('Chorus','r','power','soul vitrail+seal chorus',2,'combo',
    'Chór trzech głosów','Three Voices','trzy ofiary','three victims',
    'Wypłata łańcucha Grozy od co najmniej 3 bohaterów daje 2 Nasycenia. Do 3 razy na falę.',
    'A Dread chain from at least 3 heroes pays 2 Satiety. Up to 3 times per wave.');
  ydGift('LastWord','r','power','rose eclipse scream',2.5,'dread',
    'Ostatnie słowo','Last Word','ucieczka w combo','flight in combo',
    'Wypłata combo ×1,25 lub wyższego z ucieczką ze strachu daje 2,5 Nasycenia.',
    'Cashing a combo of ×1.25 or higher that includes a flight from fear grants 2.5 Satiety.');
  ydGift('Conduct','l','power','steel gears pulse',2,'combo',
    'Batuta Gloomhearta','Gloomheart Baton','odnowienie po combo','combo recharge',
    'Pierwsze 2 wypłaty combo ×1,75 lub wyższego w fali skracają odnowienie wszystkich pułapek o 2 s.',
    'The first 2 combo payouts of ×1.75 or higher each wave cut all trap cooldowns by 2 s.');
  ydGift('Artery','r','power','rose thorns pulse',.18,'pack',
    'Tętnica łowów','Hunting Artery','po serii pułapek','after a trap chain',
    'Po wypłacie combo ×1,5 lub wyższego zdolności potworów są o 18% silniejsze przez 6 s.',
    'After a combo payout of ×1.5 or higher, monster abilities gain 18% power for 6 s.');
  ydGift('Keeper','r','power','gold vault key',4,'loot',
    'Klucz skarbnika','Treasurer’s Key','duża wypłata','large payout',
    'Pierwszy łańcuch o wartości co najmniej 10 Esencji w fali przed odliczeniem Głodu i Daniny daje 4 Nasycenia.',
    'The first chain worth at least 10 Essence before Hunger and Tithe each wave grants 4 Satiety.');
  ydGift('Frost','r','hero','ice vitrail thornheart',4,'control',
    'Zimna krew','Cold Blood','sytość i mróz','satiety and frost',
    'Gdy Gloomheart zaspokoi Głód, bohaterowie idą o 25% wolniej przez 4 s. Raz na falę.',
    'Once per wave when Hunger is met, heroes move 25% slower for 4 s.');
  ydGift('Relay','r','power','fire gears heart',2.5,'combo',
    'Przekaźnik','Gloomheart Relay','sytość i pułapki','satiety recharge',
    'Gdy Gloomheart zaspokoi Głód, odnowienie każdej pułapki skraca się o 2,5 s. Raz na falę.',
    'Once per wave when Hunger is met, all trap cooldowns drop by 2.5 s.');
  ydGift('Resonance','r','fear','violet vitrail pulse',.18,'dread',
    'Głos sytości','Voice of Plenty','sytość i strach','fed fear',
    'Gdy Gloomheart jest syty, bohaterowie odczuwają o 18% więcej strachu.',
    'Once Hunger is met, heroes suffer 18% more fear.');
  ydGift('Feast','l','power','rose nave reliquary',.23,'pack',
    'Mięsopust','Carnival','głodne stado','hungry pack',
    'Dopóki Gloomheart jest głodny, zdolności potworów są o 23% silniejsze.',
    'While the Gloomheart is hungry, monster abilities gain 23% power.');
  ydGift('Chain','r','hero','steel chains thornheart',3,'hunt',
    'Kajdany złodzieja','Thief’s Shackles','powolny złodziej','slow thief',
    'Po pierwszym wyrwaniu Gloomhearta w fali jego nosiciel idzie o 35% wolniej przez 3 s. Zmiana nosiciela nie odnawia czasu.',
    'For 3 s after the first theft each wave, the carrier moves 35% slower. Passing the Gloomheart does not restart the timer.');
  ydGift('Beacon','r','power','fire tower lantern',3,'hunt',
    'Latarnia powrotu','Homeward Beacon','zasadzka przy wejściu','entrance ambush',
    'Pierwsze wyrwanie Gloomhearta w fali skraca o 3 s odnowienie pułapek na głębokości do 1.',
    'The first theft each wave cuts trap cooldowns at depth 1 or less by 3 s.');
  ydGift('Scream','l','fear','ash thorns scream',.3,'hunt',
    'Krzyk spod żeber','Scream Within','strach nosiciela','carrier fear',
    'Nosiciel Gloomhearta odczuwa o 30% więcej strachu.',
    'The hero carrying the Gloomheart suffers 30% more fear.');
  ydGift('Ambush','r','power','steel catacomb spikes',.2,'hunt',
    'Odwrócony labirynt','Reversed Maze','pułapki w pościgu','pursuit traps',
    'Dopóki bohater niesie Gloomheart, pułapki poza jego pierwotną komnatą działają o 20% mocniej.',
    'While a hero carries the Gloomheart, traps outside its home room gain 20% power.');
  ydGift('Gems','r','greed','gold vitrail crown',.08,'runes',
    'Korona rodów','Dynasty Crown','chciwość za runy','greed per rune',
    'Każdy inny ród z kupioną runą zwiększa początkową Chciwość o 0,08. Liczy się do 5 rodów.',
    'Each family with a purchased rune adds 0.08 starting Greed. Up to 5 families.',{stage:2});
  ydGift('Glass','r','greed','soul vault frame',.10,'craft',
    'Witraż sukcesu','Stained Glass','chciwość za ★','greed per ★',
    'Każda połączona karta ★ w aktywnej talii zwiększa początkową Chciwość o 0,1. Liczą się do 4 kart.',
    'Each fused ★ card in the active deck adds 0.1 starting Greed. Counts up to 4 cards.');
  ydGift('Silence','r','greed','ash eclipse mask',.32,'craft',
    'Głód pustki','Hunger for Nothing','mała talia','small deck',
    'Jeśli w talii są najwyżej 4 zwykłe karty, początkowa Chciwość rośnie o 0,32. Dary nie liczą się do limitu.',
    'Start with 0.32 more Greed if the deck holds at most 4 ordinary cards. Gifts do not count.');
  ydGift('BeaconDeep','r','power','violet catacomb compass',.15,'depth',
    'Igła kompasu','Compass Needle','głębokie pułapki','deep traps',
    'Pułapki na głębokości co najmniej 3 zyskują 15% mocy.',
    'Traps at depth 3 or deeper gain 15% power.');
  ydGift('Bloodline','l','power','rose roots twins',.06,'runes',
    'Więzy krwi','Blood Ties','moc za runy','power per rune',
    'Każdy poziom runy rodu potwora dodaje 6% mocy jego zdolnościom.',
    'Each level of a monster’s family rune adds 6% power to its abilities.',{stage:2});

  // One-off gifts. A cached offer may outlive its target (e.g. moving the
  // last card into storage). The alternatives are part of the card text.
  function ydDhSmithTarget(){return run.deck.find(id=>!isGift(id)&&fuses(UPG[id]))}
  function ydDhRuneTarget(){
    const lv=run.famLv||{};
    return Object.keys(FAMILIES).filter(f=>lv[f]>0&&lv[f]<RUNE_MAX).sort((a,b)=>lv[a]-lv[b])[0];
  }
  function ydDhFavour(){run.freePicks=(run.freePicks||0)+1}
  ydGift('Smith','l','shop','fire forge thornheart hammer',0,'craft',
    'Pieczęć kowala','Smith’s Seal','pierwsza karta ★','first card ★',
    'Połącz w ★ pierwszą zwykłą kartę w talii, którą można połączyć. Jeśli jej zabraknie, dostaniesz darmowy wybór w sklepie.',
    'Fuse the first eligible ordinary card in your deck into ★. If none remain, get a free shop pick.',
    {req:ydDhSmithTarget,instant:()=>{
      const id=ydDhSmithTarget();
      if(!id||!fuseCard(id))return ydDhFavour();
      // The shop rolled before this Gift. Replace its now invalid third copy.
      const ids=run.shop?.ids;
      if(ids?.includes(id)){
        const pool=UPGRADES.filter(u=>u.group!=='heart'&&u.kind!=='unlock'&&
          !u.heartOnly&&!ids.includes(u.id)&&!isFused(u.id)&&!(u.unique&&ownsCard(u.id))&&
          (ONB_CARD[u.id]||1)<=stageOf()&&reqOk(u)&&u.rar===UPG[id].rar);
        ids[ids.indexOf(id)]=pool.length?ydRelatedChoice(pool).id:null;
      }
      const seen=run.collectedFused||(run.collectedFused=[]);
      if(!seen.includes(id))seen.push(id);
    }});
  ydGift('Scribe','l','shop','soul nave book blood',0,'runes',
    'Pismo krwi','Blood Script','najsłabsza runa +1','lowest rune +1',
    'Podnieś poziom najsłabszej kupionej runy o 1. Jeśli wszystkie osiągnęły limit, dostaniesz darmowy wybór w sklepie.',
    'Raise your lowest purchased rune by 1 level. If all are at the cap, get a free shop pick.',
    {stage:2,req:ydDhRuneTarget,instant:()=>{
      const f=ydDhRuneTarget(); if(!f)return ydDhFavour();
      run.famLv[f]++;(run.runes||=[]).push(f);
      if(run.shop?.rune===f&&run.famLv[f]>=RUNE_MAX){run.shop.rune=null;run.shop.runeDone=f}
      fl.stats.runes=(fl.stats.runes||0)+1;fl.threatDirty=true;
    }});
  ydGift('Token','r','shop','gold nave coin skull',0,'craft',
    'Żeton grabarza','Gravedigger’s Token','wybór i odświeżenie','pick and refresh',
    'Następny wybór w sklepie jest darmowy. Licznik płatnych i darmowych odświeżeń wraca do zera.',
    'Your next shop pick is free. Reset the shop’s paid and free reroll counter.',
    {instant:()=>{ydDhFavour();if(run.shop)run.shop.rerolls=0}});
  ydGift('Toast','r','power','rose forge chalice ghost',0,'dread',
    'Puchar pamięci','Cup of Memory','sytość za ucieczki','satiety per survivor',
    'Zyskaj 10 Nasycenia i dodatkowe 4 za każdego powracającego bohatera zapowiedzianego w tej fali, maks. 30 łącznie.',
    'Gain 10 Satiety plus 4 per returning hero in the upcoming wave, up to 30 total.',
    {instant:()=>satietyAdd(10+4*Math.min(5,(run.next||[]).filter(h=>h.returning).length),'dhToast')});
  ydGift('Cache','r','power','gold catacomb+frost chest',0,'craft',
    'Zapas na zimę','Winter Stores','sytość za schowek','satiety from storage',
    'Gloomheart dostaje 8 Nasycenia za każdą kartę w schowku. Liczą się do 4 kart. Pusty schowek daje 8.',
    'Gain 8 Satiety per stored card, counting up to 4 cards. An empty stash grants 8.',
    {stage:2,req:()=>run.stash?.length>0,instant:()=>satietyAdd(8*Math.max(1,Math.min(4,run.stash?.length||0)),'dhCache')});
  ydGift('Tuning','r','power','violet thorns fate',0,'combo',
    'Struna przeznaczenia','Fate String','sytość za motywy','satiety per theme',
    'Gloomheart dostaje 5 Nasycenia za każdy inny motyw w aktywnej talii, w tym w Darach. Minimum 5, maksimum 30.',
    'Gain 5 Satiety per distinct theme in the active deck, including Gifts. Minimum 5, maximum 30.',
    {instant:()=>satietyAdd(5*Math.max(1,Math.min(6,new Set(run.deck.map(id=>ydCardTheme(UPG[id])).filter(Boolean)).size)),'dhTuning')});

  function ydDhCool(seconds,accept){
    if(!(seconds>0))return;
    for(const it of fl.items.values()){
      if(!TRAPS[it.type]||it.disabled||!(it.cd>0))continue;
      if(accept&&!accept(slotRoom(it.type,it.x,it.y)))continue;
      const closed=['gate','returngate'].includes(it.type)?(fl.doors.get(key(it.x,it.y))?.closedUntil||0)-fl.time:0;
      it.cd=Math.max(0,Math.min(it.cd,closed),it.cd-seconds);
    }
  }
  function ydDhTick(h,before){
    const m=mods;
    if(!(m.dhNurse||m.dhPendulum||m.dhWinding||m.dhBell))return;
    const at=s=>before<s&&h.tormentTime>=s;
    if(m.dhNurse&&at(10)&&h.hp>0&&h.hp<h.max){
      const gain=Math.min(h.max-h.hp,h.max*m.dhNurse);
      h.hp+=gain;floatHero(h,'+'+Math.ceil(gain)+' ♥','#8be699',13,-1);
    }
    if(m.dhPendulum&&at(15))satietyAdd(m.dhPendulum,'dhPendulum');
    if(m.dhWinding&&at(20)&&h.room>=0)ydDhCool(m.dhWinding,r=>r===h.room);
    if(m.dhBell&&at(25))h.dhBellUntil=fl.time+m.dhBell;
  }
  function ydDhPace(h){
    const t=fl.time;
    return (h.dhBellUntil>t ? .65:1)*(h.dhTollUntil>t ? .75:1)*
      (fl.dhFrostUntil>t ? .75:1)*(h.crystal&&fl.dhChainUntil>t ? .65:1);
  }
  function ydDhHungry(){return hungerNeed(run.wave)>0&&!heartFedNow()}
  function ydDhDamage(h,a,kind){
    if(kind!=='monster'&&kind!=='trap')return a;
    if(mods.dhLull&&ydDhHungry())a*=1-mods.dhLull;
    if(mods.dhVeil&&h.hp<.35*h.max)a*=1-mods.dhVeil;
    return a;
  }
  function ydDhFear(h,a){
    const m=mods;
    let k=0;
    if(m.dhLantern&&fl.rooms[h.room]?.dist>=3)k+=m.dhLantern;
    if(m.dhHour&&h.tormentTime>=18)k+=m.dhHour;
    if(m.dhResonance&&heartFedNow())k+=m.dhResonance;
    if(m.dhScream&&h.crystal)k+=m.dhScream;
    return a*(1+k);
  }
  function ydDhDread(h,g,fear){
    const m=mods;
    let k=0;
    if(m.dhEchoes&&h.returning)k+=m.dhEchoes;
    if(m.dhMirror&&h.hp<=.5*h.max&&h.fear>=.5*h.courage)k+=m.dhMirror;
    if(fear){
      if(m.dhVeil&&h.hp<.35*h.max)k+=m.dhVeil;
      if(m.dhTorch&&h.burnUntil>fl.time)k+=m.dhTorch;
      if(m.dhVow&&(rooted(h)||webbed(h)||caged(h)))k+=m.dhVow;
      if(m.dhRitual&&comboNow()>=3)k+=m.dhRitual;
    }else{
      if(m.dhLull&&ydDhHungry())k+=m.dhLull;
      if(m.dhScent&&h.poison>0)k+=m.dhScent;
      if(m.dhCoin&&h.loot>0)k+=m.dhCoin;
      if(m.dhRibs)k+=m.dhRibs*Math.min(4,Math.max(0,fl.rooms[h.room]?.dist||0));
    }
    return g*(1+k);
  }
  function ydDhReaction(h){
    if(mods.dhCrucible&&!h.dhCrucible){h.dhCrucible=true;satietyAdd(mods.dhCrucible,'dhCrucible')}
    if(mods.dhSpiral&&h.room>=0){
      const timers=fl.dhSpiral||={};
      if(!(timers[h.room]>fl.time)){
        timers[h.room]=fl.time+5;ydDhCool(mods.dhSpiral,r=>r===h.room);
      }
    }
  }
  function ydDhFlee(h){
    if(mods.dhFarewell&&!h.dhFarewell&&h.tormentTime>=10){h.dhFarewell=true;satietyAdd(mods.dhFarewell,'dhFarewell')}
    if(mods.dhToll&&!fl.dhToll){
      fl.dhToll=true;
      for(const o of alive())if(o!==h)o.dhTollUntil=fl.time+mods.dhToll;
    }
  }
  function ydDhChain(C,e){
    const m=mods;
    if(m.dhChorus&&C.who.size>=3&&(fl.dhChorus||0)<3){
      fl.dhChorus=(fl.dhChorus||0)+1;satietyAdd(m.dhChorus,'dhChorus');
    }
    if(m.dhLastWord&&C.cm>=1.25&&C.fled)satietyAdd(m.dhLastWord,'dhLastWord');
    if(m.dhConduct&&C.cm>=1.75&&(fl.dhConduct||0)<2){
      fl.dhConduct=(fl.dhConduct||0)+1;ydDhCool(m.dhConduct);
    }
    if(m.dhArtery&&C.cm>=1.5)fl.dhArteryUntil=fl.time+6;
    if(m.dhKeeper&&e>=10&&!fl.dhKeeper){fl.dhKeeper=true;satietyAdd(m.dhKeeper,'dhKeeper')}
  }
  function ydDhFull(){
    if(fl.dhFed||!(mods.dhFrost||mods.dhRelay))return;
    fl.dhFed=true;
    if(mods.dhFrost)fl.dhFrostUntil=fl.time+mods.dhFrost;
    ydDhCool(mods.dhRelay);
  }
  function ydDhTheft(){
    if(fl.stats.crystalTaken!==1)return;
    if(mods.dhChain)fl.dhChainUntil=fl.time+mods.dhChain;
    ydDhCool(mods.dhBeacon,r=>fl.rooms[r]?.dist<=1);
  }
  function ydDhGreedParts(parts){
    const m=mods;
    if(m.dhGems)parts.push([UPG.dhGems.name,m.dhGems*Math.min(5,Object.values(run.famLv||{}).filter(v=>v>0).length)]);
    if(m.dhGlass)parts.push([UPG.dhGlass.name,m.dhGlass*Math.min(4,run.deck.filter(isFused).length)]);
    if(m.dhSilence&&deckUsed()<=4)parts.push([UPG.dhSilence.name,m.dhSilence]);
  }
  function ydDhCast(it){
    const m=mods;
    let k=0;
    if(MONSTERS[it.type]){
      if(m.dhArtery&&fl.dhArteryUntil>fl.time)k+=m.dhArtery;
      if(m.dhFeast&&ydDhHungry())k+=m.dhFeast;
      if(m.dhBloodline)k+=m.dhBloodline*(run.famLv?.[FAMILY_OF[it.type]]||0);
    }else if(TRAPS[it.type]&&(m.dhAmbush||m.dhBeaconDeep)){
      const r=slotRoom(it.type,it.x,it.y);
      if(m.dhAmbush&&r!==fl.heart.room&&fl.heroes.some(h=>h.crystal&&!h.dead&&!h.fled))k+=m.dhAmbush;
      if(m.dhBeaconDeep&&fl.rooms[r]?.dist>=3)k+=m.dhBeaconDeep;
    }
    return 1+k;
  }
