  // Permanent contracts. A wave only produces evidence. Progress and rewards
  // are committed with the same receipt as the office's normal wave payout.
  function ydCareerGroups() {
    return {defense:L('Obrona','Defense'), monsters:L('Potwory','Monsters'),
      traps:L('Pułapki','Traps'), combos:L('Synergie','Synergies'),
      chase:L('Pościg','Pursuit'), oddities:L('Osobliwości','Oddities')};
  }

  // Capture facts that disappear when a corpse drops its purse, the carrier
  // returns the crystal or an escort leaves. The raid save includes this map.
  // Never infer that two unrelated deaths during a wave were the same event.
  function ydCareerDeath(h, attr) {
    if (fl.phase !== 'raid') return;
    const scene=fl.careerScene ||= {};
    function add(k){ scene[k]=(scene[k]||0)+1; }
    if (h.boss) add('boss');
    if (h.nemesis) add('nemesis');
    if (h.gold >= 3) add('purse');
    if (h.type==='thief' && TRAPS[attr]) add('burglar');
    if (attr==='goblin' && h.boss) add('promotion');
    if (attr==='spikes' && h.rootUntil>fl.time) add('pinned');
    if (h.type==='cultist' && h.drank>0) add('refund');
    if (h.crystal) {
      if (attr==='tracker') add('fetch');
      if (attr==='returngate') add('bars');
      if (h.crystalSource==='handoff') add('relay');
      if (h.returnCut?.until>fl.time && h.returnCut.door?.closedUntil>fl.time) add('cut');
      if (fl.ent && exitGoals().some(i=>Math.hypot(i%WW-h.tx,Math.floor(i/WW)-h.ty)<=3)) add('doorstep');
    }
  }

  // "best" records a per-wave high score. Other contracts add receipts over
  // any number of runs. No career award is part of the rotating board pool.
  const YD_CAREER = (()=>{
    const jobs=[];
    let group;
    function job(id,goal,reward,name,desc,value,mode='sum',full=false) {
      jobs.push({id:'c_'+id,group,goal,reward,name,desc,count:typeof value==='function'?value:s=>s[value],best:mode==='best',full});
    }
    const kills=type=>()=>fl.byType?.[type]?.kills;
    const scene=key=>()=>fl.careerScene?.[key];
    const react=key=>s=>s.reactions?.[key];
    const held=()=>!ydDefeated();

    group='defense';
    job('shift',40,7,L('Pełny etat','Full time'),L('Obroń 40 fal.','Hold 40 waves.'),held);
    job('appetite',20,6,L('Bez dokładki','No seconds'),L('Nakarm Serce w 20 falach bez dopłaty z rezerwy.','Feed the Heart in 20 waves without a top-up.'),()=>fl.hunger?.fedWave);
    job('eviction',3,5,L('Eksmisja','Eviction'),L('Przegoń strachem 3 bohaterów w jednej fali.','Scare off 3 heroes in one wave.'),'scared','best');
    job('courtesy',1,5,L('Uprzejmie proszę wyjść','Please leave quietly'),L('Obroń falę 3. lub dalszą bez zabójstw, płosząc co najmniej 2 bohaterów.','Hold wave 3 or later with zero kills and at least 2 heroes scared away.'),s=>held()&&run.wave>=3&&!s.kills&&s.scared>=2);
    job('chief',5,9,L('Łowca głów','Headhunter'),L('Zabij 5 bossów.','Kill 5 bosses.'),scene('boss'));
    job('hard',1,10,L('Bez taryfy ulgowej','No leniency'),L('Wygraj na wysokim poziomie trudności. W finale nie pozwól wyrwać kryształu.','Win on Hard without a crystal pickup in the final wave.'),s=>held()&&run.won&&run.wave===RUN_WAVES&&run.yd.difficulty==='hard'&&!s.crystalTaken,'sum',true);
    job('overtime',1,12,L('Płatne nadgodziny','Paid overtime'),L('Obroń falę 15. w trybie bez końca.','Hold wave 15 in endless mode.'),()=>held()&&run.wave===15,'sum',true);

    group='monsters';
    // byType.kills is credited only inside kill(). Active monster attacks
    // also pass an item type, even though their score uses the trap formula.
    job('goblin',10,5,L('Pracownik miesiąca','Employee of the month'),L('Zabij goblinami 10 bohaterów.','Kill 10 heroes with goblins.'),kills('goblin'));
    job('archer',15,6,L('Dostawa z dystansu','Long distance delivery'),L('Zabij łucznikami 15 bohaterów.','Kill 15 heroes with archers.'),kills('archer'));
    job('rats',5,6,L('Stołówka dla gryzoni','Rodent buffet'),L('Zabij rojami szczurów 5 bohaterów.','Kill 5 heroes with rat swarms.'),kills('rats'));
    job('spider',8,6,L('Osiem nóg, osiem ofiar','Eight legs, eight victims'),L('Zabij pająkami 8 bohaterów.','Kill 8 heroes with spiders.'),kills('spider'));
    job('hell',2,6,L('Listonosz nie przyjdzie','No mail today'),L('Ogar piekielny ma zabić 2 bohaterów w panice lub podczas ucieczki.','Have hellhounds kill 2 panicking or fleeing heroes.'),'houndHunt');
    job('demon',10,7,L('Zaległy czynsz','Rent is due'),L('Zabij demonami otchłani 10 bohaterów.','Kill 10 heroes with Abyss Demons.'),kills('demon'));
    job('guard',250,6,L('Biorę to na klatę','I can take it'),L('Niech ogry przejmą 250 obrażeń za sojuszników.','Have ogres intercept 250 damage for allies.'),'ogreGuard');
    job('throw',4,6,L('Rzut wolny','Free throw'),L('Rzuć bohaterami 4 razy dzięki ulepszeniu ogra.','Hurl heroes 4 times with upgraded ogres.'),'ogreThrows');
    job('restore',400,6,L('Zakładowa przychodnia','Staff infirmary'),L('Przywróć potworom 400 PŻ dzięki szamanom.','Restore 400 monster HP with shamans.'),'shamanHeal');
    job('bones',12,6,L('Montaż w cenie','Assembly included'),L('Niech szkielety złożą się z powrotem 12 razy.','Have skeletons reassemble 12 times.'),'skelUp');
    job('lich',5,6,L('Cofnięte wypowiedzenie','Rehired'),L('Wskrześ liczem 5 potworów.','Revive 5 monsters with a lich.'),'lichRaise');
    job('imp',6,5,L('Dział rzeczy znalezionych','Lost and found'),L('Niech chochliki ukradną 6 przedmiotów.','Have imps steal 6 items.'),'impStole');
    job('ambush',12,5,L('A kuku!','Peekaboo!'),L('Wyprowadź 12 potworów z zasadzki.','Spring 12 monster ambushes.'),'ambushes');

    group='traps';
    job('spikes',25,5,L('Wkład własny','Stakeholders'),L('Zabij kolcami 25 bohaterów.','Kill 25 heroes with spikes.'),kills('spikes'));
    job('arrows',25,5,L('Przesyłka polecona','Signed delivery'),L('Zabij strzałami 25 bohaterów.','Kill 25 heroes with arrows.'),kills('arrows'));
    job('powder',6,5,L('Palarnia','Smoking area'),L('Zabij prochem 6 bohaterów.','Kill 6 heroes with gunpowder.'),kills('powder'));
    job('swing',8,5,L('Czas pracy','On the clock'),L('Zabij wahadłem 8 bohaterów.','Kill 8 heroes with pendulums.'),kills('pendulum'));
    job('fall',15,5,L('Piętro niżej','Going down'),L('Spuść bohaterów przez zapadnię 15 razy.','Drop heroes through trapdoors 15 times.'),'falls');
    job('cage',10,5,L('Komplet gości','Fully booked'),L('Schwytaj bohaterów w klatkę 10 razy.','Catch heroes in cages 10 times.'),'cages');
    job('life',2,6,L('Dożywocie','Life sentence'),L('Dopilnuj, by 2 więźniów zginęło po upływie czasu w klatce.','Let 2 prisoners die when their cage timers expire.'),'cageDeaths');
    job('appraiser',4,5,L('Degustator','Taste tester'),L('Niech mimiki połkną 4 przedmioty.','Have mimics swallow 4 items.'),'mimicAte');
    job('snooze',2,6,L('Jeszcze pięć minut','Five more minutes'),L('Uśpij pozytywką 2 bohaterów.','Put 2 heroes to sleep with music boxes.'),'lullNaps');
    job('toll',12,6,L('Za kogo bije dzwon','For whom it tolls'),L('Uruchom dzwon żałobny 12 śmierciami.','Ring the funeral bell with 12 deaths.'),'bellTolls');
    job('timing',12,5,L('Punktualność','Perfect timing'),L('Zdobądź 12 trafień krytycznych w trybie ręcznym.','Score 12 critical hits in manual mode.'),'checkCrit');
    job('burglar',3,6,L('Fachowiec','The specialist'),L('Zabij pułapkami 3 złodziei.','Kill 3 thieves with traps.'),scene('burglar'));

    group='combos';
    job('chain',7,5,L('Szczęśliwa siódemka','Lucky seven'),L('Osiągnij combo ×7.','Reach a ×7 combo.'),'maxCombo','best');
    job('variety',3,7,L('Praca zbiorowa','Group project'),L('Wywołaj 3 różne reakcje w jednej fali.','Trigger 3 distinct reactions in one wave.'),s=>Object.values(s.reactions||{}).filter(n=>n>0).length,'best');
    job('shock',8,5,L('Instalacja pod napięciem','Live wires'),L('Poraź piorunem mokrego bohatera 8 razy.','Trigger Shock 8 times with lightning on wet heroes.'),react('shock'));
    job('blaze',8,5,L('Tłusty czwartek','Grease fire'),L('Wywołaj 8 Pożarów, podpalając olej na bohaterach.','Trigger Blaze 8 times by igniting oiled heroes.'),react('blaze'));
    job('steam',4,5,L('Łaźnia publiczna','Public baths'),L('Wywołaj Parę 4 razy, gasząc płonących bohaterów wodą.','Trigger Steam 4 times by dousing burning heroes.'),react('steam'));
    job('frost',6,5,L('Chłodna recepcja','Cold reception'),L('Wywołaj Szron 6 razy na mokrych bohaterach w lodowej sali.','Trigger Frost 6 times on wet heroes in an icy room.'),react('frost'));
    job('seep',5,5,L('Sól w ranie','Salt in the wound'),L('Połącz krwawienie z trucizną 5 razy, wywołując Jad w ranie.','Combine bleeding and poison to trigger Seep 5 times.'),react('seep'));
    job('detonate',4,6,L('Wstrząśnij przed użyciem','Shake before use'),L('Wywołaj 4 Detonacje ogniem na bohaterach z co najmniej 2 stosami trucizny.','Trigger 4 Detonations with fire on heroes with at least 2 poison stacks.'),react('detonate'));
    job('shatter',3,6,L('Kruszenie lodów','Icebreaker'),L('Wywołaj 3 Roztrzaski ciosem obuchowym po upadku lub Szronie.','Trigger Shatter 3 times with a blunt hit after a fall or Frost.'),react('shatter'));
    job('discord',2,7,L('Fałszywa nuta','Off key'),L('Połącz znamię z uwiedzeniem poza strefą ciszy, wywołując 2 Dysonanse.','Combine a mark and seduction outside silence to cause Discord twice.'),react('discord'));
    job('outbreak',3,6,L('Efekt uboczny','Side effect'),L('Wywołaj Rozprysk 3 razy, uderzając obuchowo zarażonego obok zdrowego kompana.','Trigger Outbreak 3 times by hitting an infected hero near a healthy ally with a blunt attack.'),react('outbreak'));
    job('rise',2,7,L('Noc żywych trupów','Night shift of the dead'),L('Wywołaj 2 Powstania w jednej fali. Zostaw miejsce dla nieumarłych.','Trigger Rise twice in one wave. Leave space for undead.'),react('rise'),'best');
    job('tinker',30,5,L('Konserwator','Maintenance crew'),L('Niech gobliny skrócą odnowienie sąsiednich pułapek 30 razy.','Have goblins shorten a nearby trap cooldown 30 times.'),'goblinAssists');
    job('coating',5,6,L('Przepis szefa','House special'),L('Traf 5 razy pułapką pokrytą żarem lub jadem przez goblina.','Land 5 hits with traps coated by goblins with embers or venom.'),'coatedHits');
    job('pinned',3,6,L('Proszę się nie ruszać','Hold still'),L('Dobij kolcami 3 unieruchomionych bohaterów.','Finish 3 rooted heroes with spikes.'),scene('pinned'));

    group='chase';
    job('alarm',20,5,L('Pobudka','Wake-up call'),L('Uruchom płytę alarmową 20 razy.','Trigger alarm plates 20 times.'),'alarmPlates');
    job('ring',5,5,L('Podaj dalej','Pass it on'),L('Niech dzwonnicy przekażą alarm 5 razy.','Have bell keepers relay alarms 5 times.'),'bellRelays');
    job('scent',3,5,L('Mokry nos','Wet nose'),L('Niech ogary tropiące 3 razy podejmą mokry trop.','Have tracker hounds pick up a wet trail 3 times.'),'wetTracks');
    job('gate',5,5,L('Drzwi się zamykają','Doors closing'),L('Zatrzaśnij kratę powrotną 5 razy.','Close return gates 5 times.'),'returnGates');
    job('save',6,7,L('Biuro zwrotów','Returns desk'),L('Odzyskaj wyrwany kryształ 6 razy.','Recover the stolen crystal 6 times.'),'crystalSaved');
    job('fetch',1,7,L('Aport!','Fetch!'),L('Dobij nosiciela kryształu ogarem tropiącym.','Have a tracker hound finish the crystal carrier.'),scene('fetch'));
    job('bars',1,7,L('Przytrzaśnięty','Mind the gap'),L('Zabij nosiciela uderzeniem kraty powrotnej.','Kill the carrier with a return gate strike.'),scene('bars'));
    job('relay',1,7,L('Koniec sztafety','End of the relay'),L('Zabij bohatera, gdy niesie kryształ przekazany przez kompana.','Kill the carrier after a teammate hands them the crystal.'),scene('relay'));
    job('cut',1,7,L('Tylko dla personelu','Staff only'),L('Zabij nosiciela odciętego od eskorty, zanim krata powrotna się otworzy.','Kill an isolated carrier before the return gate reopens.'),scene('cut'));
    job('doorstep',1,8,L('Już witał się z gąską','So close'),L('Zabij nosiciela najwyżej 3 pola od wyjścia.','Kill the carrier within 3 tiles of an exit.'),scene('doorstep'));
    job('last',1,10,L('Zwrot w finale','Final recall'),L('Odzyskaj kryształ w 10. fali i wygraj.','Recover the crystal in wave 10 and win.'),s=>held()&&run.won&&run.wave===RUN_WAVES&&s.crystalSaved>0,'sum',true);

    group='oddities';
    job('promotion',1,9,L('Awans ponad stan','Punching above your weight'),L('Zabij bossa goblinem.','Finish a boss with a goblin.'),scene('promotion'));
    job('purse',4,5,L('Podatek od chciwości','Greed tax'),L('Zabij 4 bohaterów niosących po co najmniej 3 monety.','Kill 4 heroes carrying at least 3 coins each.'),scene('purse'));
    job('refund',1,7,L('Reklamacja','Chargeback'),L('Zabij kultystę, który zdążył napić się z Serca.','Kill a cultist after they drink from the Heart.'),scene('refund'),'sum',true);
    job('nemesis',3,8,L('Do trzech razy zemsta','Stay gone this time'),L('Zabij 3 Nemezis.','Kill 3 Nemeses.'),scene('nemesis'),'sum',true);
    job('lunch',1,6,L('Po połowie','Half each'),L('Niech goblin podzieli się racją bohatera z rannym sąsiadem.','Have a goblin share a hero’s ration with a wounded neighbour.'),'sharedMeals');
    job('chalk',3,5,L('Objazd','Detour'),L('Nabierz bohaterów 3 razy na podrobione znaki z kredy.','Trick heroes with forged chalk marks 3 times.'),'misreadTrails');
    job('jam',3,5,L('Automat na monety','Coin operated'),L('Niech bohaterowie zatną mechanizmy monetami 3 razy.','Have heroes jam mechanisms with coins 3 times.'),'coinJams');
    job('silent',2,6,L('Po sygnale','Leave a message'),L('Zagłusz 2 wołania o pomoc w Głuszy.','Muffle 2 calls for help in a silent room.'),'hushLost');
    job('solo',1,6,L('Bis!','Encore!'),L('Sprowokuj barda do przerwania uwiedzenia kontrpieśnią.','Provoke a bard into breaking seduction with a countersong.'),'counterSongs');
    job('seal',1,6,L('Przesyłka zwrotna','Return to sender'),L('Skłoń paladyna do przejęcia znamienia kompana.','Make a paladin take an ally’s mark.'),'sealTransfers');
    job('nap',4,5,L('Zgasło!','Lights out'),L('Zgaś bohaterom latarnie 4 razy.','Extinguish 4 hero lanterns.'),'lanternOut');
    job('slick',10,5,L('Śliska sprawa','Slippery business'),L('Spowoduj 10 poślizgów na lodzie.','Make heroes slip on ice 10 times.'),'slips');
    return jobs;
  })();

  function ydReadCareer(raw,demo) {
    const saved={};
    for (const q of YD_CAREER) {
      if (demo&&q.full) continue;
      const v=raw?.[q.id];
      const n=(q.id==='c_guard'||q.id==='c_restore')&&Number.isFinite(v)&&v>0?v:ydNat(v);
      if (n) saved[q.id]=Math.min(q.goal,n);
    }
    return saved;
  }
  function ydCareerCounts() {
    const counts={};
    for (const q of YD_CAREER) {
      if (run.yd.demo&&q.full) continue;
      // Preserve fractional HP across waves. The board displays whole points.
      const n=Number(q.count(fl.stats));
      if (Number.isFinite(n)&&n>0) counts[q.id]=Math.min(n,q.goal);
    }
    return counts;
  }
  function ydCreditCareer(p) {
    const counts=ydCareerCounts();
    for (const q of YD_CAREER) {
      const n=counts[q.id];
      if (!n||p.claimed.includes(q.id)) continue;
      const before=p.career[q.id]||0;
      p.career[q.id]=Math.min(q.goal,q.best?Math.max(before,n):before+n);
    }
  }
  function ydCareerQuests(p,demo) {
    return YD_CAREER.filter(q=>!demo||!q.full).map(q=>{
      const {id,group,name,desc,goal,reward}=q,done=p.claimed.includes(id);
      return {id,group,name,desc,goal,reward,done,progress:done?goal:Math.floor(p.career[id]||0)};
    });
  }
