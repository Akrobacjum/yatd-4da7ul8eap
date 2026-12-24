  // A wave only produces evidence for permanent contracts. Its receipt
  // commits progress once. Rewards are claimed separately in the office.
  function ydCareerGroups() {
    return {
      account:L('Overlord','Overlord'), defense:L('Obrona','Defense'), torment:L('Udręka','Torment'), fear:L('Strach','Fear'),
      heart:L('Gloomheart','Gloomheart'), rooms:L('Labirynt','Labyrinth'), traps:L('Pułapki','Traps'),
      monsters:L('Potwory','Monsters'), combos:L('Synergie','Synergies'), chase:L('Pościg','Pursuit'),
      supplies:L('Łupy','Loot'), expedition:L('Drużyna','Party'), oddities:L('Osobliwości','Oddities')
    };
  }

  // Capture facts that disappear when a corpse drops its purse, the carrier
  // returns the Heart or an escort leaves. The raid save includes this map.
  // Never infer that two unrelated deaths during a wave were the same event.
  function ydCareerDeath(h, attr) {
    if (fl.phase !== 'raid') return;
    const scene=fl.careerScene ||= {};
    function add(k){ scene[k]=(scene[k]||0)+1; }
    if (h.boss) { add('boss'); add('boss_'+(h.bossKind||h.boss)); }
    if (h.nemesis) add('nemesis');
    if (h.gold >= 3) add('purse');
    if (h.type==='thief' && TRAPS[attr]) add('burglar');
    if (attr==='goblin' && h.boss) add('promotion');
    if (attr==='spikes' && h.rootUntil>fl.time) add('pinned');
    if (h.type==='cultist' && h.drank>0) add('refund');
    if (attr==='bridgetroll' && !(h.gold>0)) add('debtor');
    if (h.crystal) {
      if (attr==='boulder') add('bowled');
      if (attr==='stormjar') add('struck');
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
    // Keep the 1.35.3 identifiers, thresholds and payouts. These ranks describe
    // individual objectives, independently of the campaign rules.
    const rank = new Map();
    for (const [i,ids] of [
      'goblin spikes arrows ambush fall cage chain alarm day_one',
      'day_seven streak_three appetite eviction archer rats spider guard restore imp powder swing stone timing shock blaze steam spark webfire cornered tinker ring nap slick',
      'story_order story_rumor streak_seven day_ten b_bailiff b_tamer b_breaker b_clean o_ten l_five shift courtesy chief hell demon throw bones lich life appraiser snooze toll burglar variety frost seep detonate shatter outbreak frenzy coating pinned scent gate save purse lunch chalk jam silent solo seal pushed gulp tolls tandem nightmare epitaph temper cuffed smelted bridge buried locks doused blown crowd bellyful',
      'story_sites story_goals story_veteran day_thirty b_exlord b_all w_twenty w_deep r_abyss o_all l_all hard overtime discord rise fetch bars relay cut doorstep last promotion refund nemesis sweep debtor bowled struck own_medicine'
    ].entries()) for(const id of ids.split(' ')) rank.set(id,i+1);
    function job(id,goal,reward,name,desc,value,mode='sum',full=false) {
      const count=typeof value==='function'?value:s=>s[value];
      jobs.push({id:'c_'+id,group,goal,reward,name,desc,count,best:mode==='best',full,
        difficulty:rank.get(id),ruby:false,fractional:id==='guard'||id==='restore'});
    }
    const kills=type=>()=>fl.byType?.[type]?.kills;
    const scene=key=>()=>fl.careerScene?.[key];
    const react=key=>s=>s.reactions?.[key];
    const held=()=>!ydDefeated();

    group='defense';
    job('shift',40,7,L('Pełny etat','Full time'),L('Obroń 40 fal.','Hold 40 waves.'),held);
    job('appetite',20,6,L('Bez dokładki','No seconds'),L('Nakarm Gloomheart w 20 falach bez dopłaty z rezerwy.','Feed the Gloomheart in 20 waves without a top-up.'),()=>fl.hunger?.fedWave);
    job('eviction',3,5,L('Eksmisja','Eviction'),L('Przegoń strachem 3 bohaterów w jednej fali.','Scare off 3 heroes in one wave.'),'scared','best');
    job('courtesy',1,5,L('Uprzejmie proszę wyjść','Please leave quietly'),L('Obroń falę 3. lub dalszą bez zabójstw, płosząc co najmniej 2 bohaterów.','Hold wave 3 or later with zero kills and at least 2 heroes scared away.'),s=>held()&&run.wave>=3&&!s.kills&&s.scared>=2);
    job('chief',5,9,L('Łowca głów','Headhunter'),L('Zabij 5 bossów.','Kill 5 bosses.'),scene('boss'));
    job('hard',1,10,L('Bez taryfy ulgowej','No leniency'),L('Wygraj, nie pozwalając wyrwać Gloomhearta w finale.','Win without letting the heroes take the Gloomheart in the final wave.'),s=>held()&&run.won&&run.wave===RUN_WAVES&&!s.crystalTaken,'sum',true);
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
    job('save',6,7,L('Biuro zwrotów','Returns desk'),L('Odzyskaj wyrwany Gloomheart 6 razy.','Recover the stolen Gloomheart 6 times.'),'crystalSaved');
    job('fetch',1,7,L('Aport!','Fetch!'),L('Dobij nosiciela Gloomhearta ogarem tropiącym.','Have a tracker hound finish the Gloomheart carrier.'),scene('fetch'));
    job('bars',1,7,L('Przytrzaśnięty','Mind the gap'),L('Zabij nosiciela uderzeniem kraty powrotnej.','Kill the carrier with a return gate strike.'),scene('bars'));
    job('relay',1,7,L('Koniec sztafety','End of the relay'),L('Zabij bohatera, gdy niesie Gloomheart przekazany przez kompana.','Kill the carrier after a teammate hands them the Gloomheart.'),scene('relay'));
    job('cut',1,7,L('Tylko dla personelu','Staff only'),L('Zabij nosiciela odciętego od eskorty, zanim krata powrotna się otworzy.','Kill an isolated carrier before the return gate reopens.'),scene('cut'));
    job('doorstep',1,8,L('Już witał się z gąską','So close'),L('Zabij nosiciela najwyżej 3 pola od wyjścia.','Kill the carrier within 3 tiles of an exit.'),scene('doorstep'));
    job('last',1,10,L('Zwrot w finale','Final recall'),L('Odzyskaj Gloomheart w 10. fali i wygraj.','Recover the Gloomheart in wave 10 and win.'),s=>held()&&run.won&&run.wave===RUN_WAVES&&s.crystalSaved>0,'sum',true);

    group='oddities';
    job('promotion',1,9,L('Awans ponad stan','Punching above your weight'),L('Zabij bossa goblinem.','Finish a boss with a goblin.'),scene('promotion'));
    job('purse',4,5,L('Podatek od chciwości','Greed tax'),L('Zabij 4 bohaterów niosących po co najmniej 3 monety.','Kill 4 heroes carrying at least 3 coins each.'),scene('purse'));
    job('refund',1,7,L('Reklamacja','Chargeback'),L('Zabij kultystę, który zdążył napić się z Gloomhearta.','Kill a cultist after they drink from the Gloomheart.'),scene('refund'),'sum',true);
    job('nemesis',3,8,L('Do trzech razy zemsta','Stay gone this time'),L('Zabij 3 zawziętych bohaterów.','Kill 3 vengeful heroes.'),scene('nemesis'),'sum',true);
    job('lunch',1,6,L('Po połowie','Half each'),L('Niech goblin podzieli się racją bohatera z rannym sąsiadem.','Have a goblin share a hero’s ration with a wounded neighbour.'),'sharedMeals');
    job('chalk',3,5,L('Objazd','Detour'),L('Nabierz bohaterów 3 razy na podrobione znaki z kredy.','Trick heroes with forged chalk marks 3 times.'),'misreadTrails');
    job('jam',3,5,L('Automat na monety','Coin operated'),L('Niech bohaterowie zatną mechanizmy monetami 3 razy.','Have heroes jam mechanisms with coins 3 times.'),'coinJams');
    job('silent',2,6,L('Po sygnale','Leave a message'),L('Zagłusz 2 wołania o pomoc w Głuszy.','Muffle 2 calls for help in a silent room.'),'hushLost');
    job('solo',1,6,L('Bis!','Encore!'),L('Sprowokuj barda do przerwania uwiedzenia kontrpieśnią.','Provoke a bard into breaking seduction with a countersong.'),'counterSongs');
    job('seal',1,6,L('Przesyłka zwrotna','Return to sender'),L('Skłoń paladyna do przejęcia znamienia kompana.','Make a paladin take an ally’s mark.'),'sealTransfers');
    job('nap',4,5,L('Zgasło!','Lights out'),L('Zgaś bohaterom latarnie 4 razy.','Extinguish 4 hero lanterns.'),'lanternOut');
    job('slick',10,5,L('Śliska sprawa','Slippery business'),L('Spowoduj 10 poślizgów na lodzie.','Make heroes slip on ice 10 times.'),'slips');

    // Each milestone has its own stable ID and can be collected once. All
    // milestones in a family see the same waves, including before a claim.
    const nouns={
      times:['raz','razy','razy','time','times'],
      waves:['falę','fale','fal','wave','waves'],
      heroes:['bohatera','bohaterów','bohaterów','hero','heroes'],
      rooms:['komnatę','komnaty','komnat','room','rooms'],
      coins:['monetę','monety','monet','coin','coins'],
      monsters:['potwora','potwory','potworów','monster','monsters'],
      items:['przedmiot','przedmioty','przedmiotów','item','items'],
      types:['rodzaj','rodzaje','rodzajów','type','types'],
      reactions:['reakcję','reakcje','reakcji','reaction','reactions'],
    };
    const continuous=new Set(['loneTime','fearDealt','lostTime','splitTime','tormentG','satietyGain','essTithe','healed']);
    // Keep introductory, scarce and single-wave objectives intact. For
    // cumulative tiers II to IV aim at +10%, +12% and +14%. Prefer round
    // targets within the band. At 12 events, one extra is kinder than two.
    function careerGoal(base,tier,best) {
      if(best||tier===1||base<7)return base;
      const target=base*(106+2*tier)/100;
      const step=base>=10000?500:base>=1000?100:base>=200?25:base>=50?5:1;
      const low=Math.ceil(base*110/100),high=Math.floor(base*115/100);
      const first=Math.ceil(low/step),last=Math.floor(high/step);
      if(first<=last)return step*Math.min(last,Math.max(first,Math.round(target/step)));
      return Math.min(high,Math.max(low,Math.round(target)));
    }
    function series(key,thresholds,value,name,text,{best=false,ruby=false,full=false,fractional=continuous.has(value)}={}) {
      const count=typeof value==='function'?value:s=>s[value];
      thresholds.forEach((legacyGoal,i)=>{
        const goal=careerGoal(legacyGoal,i+1,best);
        const gem=i===3&&ruby;
        const desc=text.replace(/\{(\w+)\}/g, (_,k)=>{
          if(k==='n') return goal;
          if(k==='times'&&goal===1) return L('raz','once');
          return nWord(goal,...nouns[k]);
        });
        jobs.push({id:'c_'+key+'_'+(i+1),group,goal,reward:gem?0:[1,1,2,3][i],name:name+' '+['I','II','III','IV'][i],
          desc,count,best,full,difficulty:i+1,ruby:gem,fractional,legacyGoal});
      });
    }
    const people=()=>fl.heroes||[];
    const howMany=test=>()=>people().filter(test).length;
    const survived=h=>h.fled&&!h.dead&&!h.carriedOut;
    const duration=h=>h.tormentTime||0;
    const reached=(h,t)=>duration(h)+1e-8>=t;
    const varied=marks=>Object.values(marks||{}).filter(n=>n>0).length;
    const status=k=>s=>s.status?.[k];
    const by=(type,stat)=>()=>fl.byType?.[type]?.[stat];
    const sources=(types,test)=>Object.keys(types).filter(t=>test(fl.byType?.[t]||{})).length;
    const active=b=>b.dmg>0||b.passiveDmg>0||b.fear>0;
    const best={best:true},gem={ruby:true},record={best:true,ruby:true},fraction={fractional:true};

    group='defense';
    series('mercy',[1,5,20,60],s=>held()&&!s.kills&&s.scared>0,L('Drzwi są otwarte','Open doors'),
      L('Obroń {waves} bez zabójstw, płosząc za każdym razem choć jednego bohatera.','Hold {waves} without a kill. Scare off at least one hero each time.'),gem);
    series('holdout',[3,10,30,90],s=>held()&&s.tormented>=2,L('Wolny wieczór','A long evening'),
      L('Obroń {waves}, przetrzymując w każdej co najmniej dwie osoby przez 15 s w bólu lub strachu.','Hold {waves} with at least two heroes per wave wounded or afraid for 15 s each.'));
    series('untouched',[4,18,55,120],s=>held()&&!s.crystalTaken,L('Za zamkniętymi drzwiami','Behind closed doors'),
      L('Obroń {waves}, w których nikt nie wyrwie Gloomhearta.','Hold {waves} without letting anyone take the Gloomheart.'));
    series('oath',[1,5,14,30],()=>held()&&run.wave%5===0,L('Goście honorowi','Guests of honour'),
      L('Obroń {waves} z bossem.','Hold {waves} against a boss.'));
    series('mixed',[2,8,24,65],()=>held()&&sources(TRAPS,active)>0&&sources(MONSTERS,active)>0,L('Wspólny front','United front'),
      L('Obroń {waves}. W każdej zrań lub przestrasz bohaterów zarówno pułapką, jak i potworem.','Hold {waves}. In each, use both a trap and a monster to wound or frighten heroes.'));
    series('long_watch',[3,12,35,100],()=>held()&&fl.time>=60,L('Po godzinach','After hours'),
      L('Obroń {waves}. Każda musi trwać przynajmniej minutę.','Hold {waves} lasting at least one minute each.'));

    group='torment';
    series('seconds',[60,600,3000,12000],()=>people().reduce((n,h)=>n+duration(h),0),L('Klepsydra bólu','Hourglass of pain'),
      L('Zbierz łącznie {n} s bólu lub strachu. Czas każdego bohatera liczy się osobno.','Accumulate {n} s of pain or fear. Each hero contributes separately.'),{...gem,...fraction});
    series('patience',[15,30,45,60],()=>Math.max(0,...people().map(duration)),L('Jeszcze chwilkę','Just a little longer'),
      L('Przetrzymaj jednego bohatera w bólu lub strachu przez {n} s.','Keep a single hero wounded or afraid for {n} s.'),{...record,...fraction});
    series('concert',[2,3,4,5],'tormented',L('Wszyscy razem','Full house'),
      L('Przetrzymaj {heroes} w jednej fali. Każdy ma spędzić 15 s w bólu lub strachu.','In one wave, keep {heroes} wounded or afraid for at least 15 s each.'),best);
    series('dread',[5,40,200,800],'tormentG',L('Procent składany','Compound interest'),
      L('Zdobądź {n} pkt Grozy z premii za przetrzymywanie rannych lub przestraszonych bohaterów.','Earn {n} bonus Dread by keeping heroes wounded or afraid.'));
    series('release',[2,12,45,130],howMany(h=>survived(h)&&reached(h,15)),L('Żywy dowód','Living proof'),
      L('Wypuść z lochu {heroes} bez Gloomhearta po co najmniej 15 s bólu lub strachu na osobę.','Let {heroes} escape alive without the Gloomheart after at least 15 s of pain or fear each.'),gem);
    series('ceiling',[1,8,36,100],howMany(h=>reached(h,30)),L('Pełna premia','Maximum bonus'),
      L('Zdobądź maksymalną premię za {heroes}. Każdy ma spędzić 30 s w bólu lub strachu.','Bring {heroes} to the maximum bonus for 30 s of pain or fear.'));
    series('rough_exit',[1,6,20,50],howMany(h=>survived(h)&&h.hp<h.max/2),L('Ledwo uszli','By a thread'),
      L('Wypuść {heroes} bez Gloomhearta, z mniej niż połową PŻ.','Let {heroes} leave without the Gloomheart and below half HP.'));
    series('many_wounds',[2,6,25,70],howMany(h=>reached(h,15)&&varied(h.dmgBy)>=2),L('Katalog ran','A catalogue of wounds'),
      L('Zrań {heroes} na co najmniej dwa różne sposoby. Każdy ma spędzić 15 s w bólu lub strachu.','Deal at least two types of damage to each of {heroes}. Keep each wounded or afraid for 15 s.'));
    series('patient_boss',[1,4,12,25],howMany(h=>h.boss&&reached(h,15)),L('Audiencja','An audience'),
      L('Przetrzymaj bossa w bólu lub strachu przez 15 s. Dokonaj tego {times}.','Keep a boss wounded or afraid for 15 s. Do this {times}.'));
    series('solitude',[30,240,900,3600],'loneTime',L('Bez świadków','No witnesses'),
      L('Niech bohaterowie spędzą w samotności łącznie {n} s.','Keep heroes alone for a combined {n} s.'));

    group='fear';
    series('terror',[250,1800,8000,30000],'fearDealt',L('Zimny pot','Cold sweat'),
      L('Wywołaj łącznie {n} pkt strachu.','Inflict {n} fear in total.'));
    series('panic_room',[3,15,60,200],'panics',L('Atak paniki','Panic attack'),
      L('Wywołaj panikę u bohaterów {times}.','Make heroes panic {times}.'));
    series('stampede',[1,6,20,50],'partyFlees',L('Ratuj się, kto może','Every hero for themselves'),
      L('Zmuś drużynę do ucieczki w popłochu {times}.','Send the party into a headlong flight {times}.'),gem);
    series('phobias',[4,24,120,400],'phobiaFear',L('Czuły punkt','A sore spot'),
      L('Wykorzystaj fobie bohaterów {times}, by nasilić strach.','Exploit a hero’s phobia to amplify fear {times}.'));
    series('scars',[2,12,50,175],'traumas',L('Blizny','Scars'),
      L('Wywołaj traumę u bohaterów {times}, zadając im ciężkie rany.','Inflict trauma {times} by severely wounding heroes.'));
    series('nightmares',[1,10,45,150],howMany(h=>survived(h)&&h.fleeing&&varied(h.fearBy)>=3),L('Trzy koszmary','Three nightmares'),
      L('Przegoń {heroes}. Każdego przestrasz na przynajmniej trzy różne sposoby.','Scare off {heroes}. Frighten each one in at least three different ways.'));
    series('gallery',[50,350,1400,4500],by('portrait','fear'),L('Rodzinny portret','Family portrait'),
      L('Wywołaj {n} pkt strachu za pomocą portretów.','Inflict {n} fear with portraits.'),fraction);
    series('reflection',[40,250,900,3000],by('mirror','fear'),L('Kto tam?','Who’s there?'),
      L('Wywołaj {n} pkt strachu przy użyciu luster.','Inflict {n} fear with mirrors.'),fraction);
    series('eyes',[40,200,800,2400],by('eyes','fear'),L('Ktoś patrzy','Being watched'),
      L('Wywołaj {n} pkt strachu za pomocą Oczu.','Inflict {n} fear with Eyes.'),fraction);
    series('echo',[20,100,400,1200],s=>s.fearSrc?.echo,L('Echo krzyku','An echo of screams'),
      L('Wywołaj {n} pkt strachu dzięki echu z Groty.','Inflict {n} fear with echoes from the grotto.'),fraction);

    group='heart';
    series('levels',[1,6,24,70],'heartUp',L('Mocniejsze bicie','A stronger beat'),
      L('Podnieś poziom Gloomhearta {times}.','Level up the Gloomheart {times} across all runs.'));
    series('satiety',[30,240,1100,4500],'satietyGain',L('Do syta','A full meal'),
      L('Zdobądź łącznie {n} pkt Nasycenia.','Gain {n} Satiety in total.'));
    series('offering',[10,60,240,750],'ofiara',L('Na tacy','On a platter'),
      L('Przekaż Gloomheartowi {n} Esencji w formie Ofiary.','Give the Gloomheart {n} Essence through offerings.'));
    series('feast',[25,60,125,225],'essTithe',L('Uczta','Feast'),
      L('W jednej fali oddaj Gloomheartowi {n} Esencji w ramach Daniny po zaspokojeniu głodu.','Pay the Gloomheart {n} Essence in tribute after feeding it in a single wave.'),best);
    series('vegetarian',[1,4,12,25],s=>fl.hunger?.fedWave&&!s.kills,L('Post','A meatless supper'),
      L('Nakarm Gloomheart bez zabijania i bez dopłaty z rezerwy {times}.','Feed the Gloomheart {times} with no kills and no top-up from the reserve.'),gem);
    series('seconds_helping',[1,5,15,40],s=>fl.hunger?.fedWave&&s.tormented>=3,L('Powolne gotowanie','Slow cooking'),
      L('Nakarm Gloomheart bez dopłaty {times}. Za każdym razem przetrzymaj 3 bohaterów przez 15 s bólu lub strachu.','Feed the Gloomheart {times} without a top-up. Each time, keep 3 heroes wounded or afraid for 15 s.'));
    series('chef',[1,3,8,18],()=>fl.hunger?.fedWave&&run.wave%5===0,L('Danie główne','Main course'),
      L('Nakarm Gloomheart bez dopłaty z rezerwy {times} podczas fal z bossem.','Feed the Gloomheart {times} during boss waves without using the reserve.'));

    group='rooms';
    const visited=()=>(fl.rooms||[]).filter(r=>r.kind==='room'&&r.visited);
    series('tour',[2,4,6,8],()=>visited().length,L('Trasa zwiedzania','Guided tour'),
      L('Niech bohaterowie odwiedzą {rooms} w jednej fali. Każda liczy się raz.','Lead heroes through {rooms} in one wave. Each room counts once.'),best);
    series('decor',[1,2,3,4],()=>new Set(visited().map(r=>r.rt).filter(Boolean)).size,L('Zmiana scenerii','A change of scenery'),
      L('Niech bohaterowie odwiedzą w jednej fali {types} specjalnych komnat.','Have heroes visit {types} of special room in one wave.'),record);
    series('lost',[2,10,40,120],'gotLost',L('Bez mapy','Off the map'),
      L('Spraw, by bohaterowie zgubili drogę {times}.','Make heroes lose their way {times}.'));
    series('lost_time',[20,100,450,1800],'lostTime',L('W kółko','Going in circles'),
      L('Niech zagubieni bohaterowie błądzą po lochu przez łącznie {n} s.','Keep lost heroes wandering for a combined {n} s.'));
    series('parting',[15,120,600,2400],'splitTime',L('Osobne drogi','Separate ways'),
      L('Utrzymaj rozdzielenie drużyny przez łącznie {n} s. Liczy się czas każdego oddzielonego bohatera.','Split the party for a combined {n} s. Each separated hero contributes individually.'));
    series('locked',[1,5,20,60],'gateSplits',L('Po drugiej stronie','On the other side'),
      L('Rozdziel bohaterów zamykającą się kratą {times}.','Split up the heroes with a closing gate {times}.'));
    series('secret_passage',[1,4,15,45],'secretFound',L('Pusta ściana','A hollow wall'),
      L('Pozwól bohaterom odkryć tajne przejście {times}.','Let heroes discover a secret passage {times}.'));
    series('masonry',[1,4,12,30],'patched',L('Murarz','Bricklayer'),
      L('Załataj wyłom {times}.','Patch a breach {times}.'));

    group='traps';
    series('toolbox',[2,4,6,8],()=>sources(TRAPS,b=>b.hits>0),L('Pełen arsenał','A full arsenal'),
      L('W jednej fali wykorzystaj {types} pułapek. Każdym rodzajem traf co najmniej raz.','Hit heroes with {types} of trap in a single wave.'),record);
    series('webs',[5,30,125,400],by('web','hits'),L('Lepkie powitanie','A sticky welcome'),
      L('Złap bohaterów w sieć {times}.','Catch heroes in webs {times}.'));
    series('snare',[2,12,45,150],by('snare','hits'),L('Krok w pułapkę','Watch your step'),
      L('Złap bohaterów we wnyki {times}.','Catch heroes in snares {times}.'));
    series('coffins',[3,20,75,240],by('coffin','hits'),L('Skrzypiące wieko','A creaking lid'),
      L('Przestrasz bohaterów trumną {times}.','Scare heroes with coffins {times}.'));
    series('false_door',[1,8,35,100],by('falsedoor','hits'),L('To nie tu','Wrong way'),
      L('Nabierz bohaterów na fałszywe przejście {times}.','Fool heroes with false doors {times}.'));
    series('bad_tools',[1,4,15,40],'disarmFails',L('Ręce precz','Hands off'),
      L('Niech pułapka zadziała przy nieudanym rozbrajaniu {times}.','Have failed disarm attempts trigger traps {times}.'));
    series('prison_break',[1,5,15,40],'rescues',L('Akcja ratunkowa','Jailbreak'),
      L('Zmuś drużynę do uwolnienia kompana z klatki {times}.','Make the party free a teammate from a cage {times}.'));

    group='monsters';
    series('pack',[1,2,3,5],()=>sources(MONSTERS,active),L('Wszystkie łapy na pokład','All claws on deck'),
      L('Zrań lub przestrasz bohaterów w jednej fali. Zaangażuj w to {types} potworów.','Use {types} of monster to wound or scare heroes in one wave.'),record);
    series('spectres',[100,500,2000,6000],by('ghost','fear'),L('Nawiedzony dom','Haunted house'),
      L('Wywołaj {n} pkt strachu dzięki duchom.','Inflict {n} fear with ghosts.'),fraction);
    series('shadows',[60,300,1200,4000],by('shade','fear'),L('Ciemny kąt','A dark corner'),
      L('Wywołaj {n} pkt strachu dzięki cieniom.','Inflict {n} fear with shades.'),fraction);
    series('wings',[60,300,1100,3600],by('bats','fear'),L('Trzepot skrzydeł','A flutter of wings'),
      L('Wywołaj {n} pkt strachu dzięki nietoperzom.','Inflict {n} fear with bats.'),fraction);
    series('serenade',[1,8,24,80],status('seduced'),L('Serenada','Serenade'),
      L('Uwiedź bohaterów za pomocą Kusicielki {times}.','Seduce heroes with a siren’s song {times}.'));
    series('contagion',[1,6,25,90],'plagueJumps',L('Wspólna niedola','Shared misery'),
      L('Niech zaraza przeniesie się na kolejnego bohatera {times}.','Spread plague from one hero to another {times}.'));
    series('blood_trail',[1,5,18,55],'houndTrack',L('Trop krwi','Trail of blood'),
      L('Niech ogar piekielny ruszy za krwawiącym bohaterem {times}.','Have hellhounds chase bleeding heroes {times}.'));

    group='combos';
    series('reactions',[3,18,80,300],'reactN',L('Reakcja łańcuchowa','Chain reaction'),
      L('Łącz efekty na bohaterach, by wywołać {reactions}.','Combine effects on heroes to trigger {reactions} in total.'));
    series('ailments',[2,4,6,8],s=>varied(s.status),L('Pełna diagnoza','A full diagnosis'),
      L('Nałóż na bohaterów {types} efektów statusu w jednej fali.','Apply {types} of status effect in one wave.'),record);
    series('roots',[4,24,90,280],status('root'),L('Wrośnięci w ziemię','Rooted to the spot'),
      L('Unieruchom bohaterów {times}.','Root heroes in place {times}.'));
    series('dizzy',[1,8,30,95],status('dazed'),L('Gwiazdki przed oczami','Seeing stars'),
      L('Oszołom bohaterów {times}.','Daze heroes {times}.'));
    series('cut_deep',[3,16,75,250],status('bleed'),L('Otwarta rana','An open wound'),
      L('Wywołaj krwawienie u bohaterów {times}.','Make heroes bleed {times}.'));
    series('brand',[1,10,45,150],status('marked'),L('Pod znakiem','Under the sign'),
      L('Naznacz bohaterów {times}.','Mark heroes {times}.'));
    series('burn',[2,16,70,260],status('burn'),L('Do żywego','Playing with fire'),
      L('Podpal bohaterów {times}.','Set heroes on fire {times}.'));
    series('decoration',[1,5,18,60],s=>s.maxCombo>=4&&s.reactN>0,L('Próba generalna','Dress rehearsal'),
      L('Osiągnij combo ×4 i wywołaj reakcję w tej samej fali. Dokonaj tego {times}.','Reach a ×4 combo and trigger a reaction in the same wave. Do this {times}.'));

    group='chase';
    series('drop',[1,3,8,20],'crystalDropped',L('Drżące ręce','Shaking hands'),
      L('Przestrasz nosiciela tak, by upuścił Gloomheart. Osiągnij to {times}.','Frighten the carrier into dropping the Gloomheart {times}.'),gem);
    series('safe_return',[5,30,120,400],s=>held()&&s.crystalSaved>0&&s.chaseSeconds,L('Wyścig z czasem','A race against time'),
      L('Ścigaj złodziei Gloomhearta przez łącznie {n} s. Liczą się obronione fale, w których go odzyskasz.','Accumulate {n} s chasing the stolen Gloomheart. Only count waves where you recover it and hold.'),fraction);
    series('pounce',[2,10,40,120],'carrierStrikes',L('Na piętach','Hot on their heels'),
      L('Niech ścigające potwory zaatakują nosiciela Gloomhearta {times}.','Have pursuing monsters strike the Gloomheart carrier {times}.'));
    series('ankles',[1,5,20,60],'ankleSnaps',L('Podcięcie','Hamstrung'),
      L('Spowolnij nosiciela Gloomhearta ugryzieniem ogara tropiącego {times}.','Slow the Gloomheart carrier with tracker hound bites {times}.'));
    series('gate_mark',[1,3,9,24],'gateBrands',L('Cel na plecach','A target on their back'),
      L('Odetnij nosiciela od eskorty kratą powrotną i naznacz go w ten sposób {times}.','Use a return gate to cut off and mark the Gloomheart carrier {times}.'));
    series('backup',[3,20,75,240],'calledMonsters',L('Posiłki w drodze','Reinforcements'),
      L('Wezwij alarmem łącznie {monsters}.','Call in {monsters} with alarms.'));
    series('intercept',[1,4,12,35],'trackerPins',L('Przechwycenie','Interception'),
      L('Unieruchom nosiciela Gloomhearta ogarem tropiącym {times}. Pomogą znamię lub alarm.','Pin the carrier with tracker hounds {times}. Use a mark or an alarm.'));

    group='supplies';
    series('gold',[5,30,125,450],'goldPicked',L('Gorączka złota','Gold fever'),
      L('Niech bohaterowie zbiorą {coins}.','Have heroes pick up {coins}.'));
    series('baited',[2,10,40,125],'baits',L('Darmowa próbka','Free sample'),
      L('Złap bohaterów na Przynętę {times}.','Catch heroes with bait {times}.'));
    series('temptation',[2,12,50,175],'lootRisked',L('Warto zaryzykować','Worth the risk'),
      L('Sprowokuj bohaterów, by zaryzykowali dla łupu {times}.','Get heroes to risk danger for loot {times}.'));
    series('curses',[1,8,30,100],'cursed',L('Drobny druk','Fine print'),
      L('Ściągnij na bohaterów klątwę {times}.','Curse heroes {times}.'));
    series('equipment',[2,16,75,250],'itemsGot',L('Z pełnym plecakiem','Loaded packs'),
      L('Niech bohaterowie zdobędą w lochu {items}.','Have heroes acquire {items} in the dungeon.'));
    series('bottoms_up',[2,12,60,200],'potions',L('Do dna','Bottoms up'),
      L('Skłoń bohaterów do użycia mikstury {times}.','Get heroes to use potions {times}.'));
    series('treasure_tales',[1,6,24,80],s=>s.treasureTale>0,L('Wieści w karczmie','Tavern tales'),
      L('Spraw, by przepłoszeni bohaterowie roznieśli wieść o skarbach. Dokonaj tego {times}.','Have frightened heroes spread tales of treasure after {waves}.'));
    series('purse_home',[1,5,15,40],howMany(h=>survived(h)&&h.fleeing&&h.gold>=2),L('Opłata za wyjście','Paid to leave'),
      L('Przepłosz {heroes}. Każdy ma wynieść przynajmniej 2 monety.','Scare off {heroes}. Each must carry out at least 2 coins.'),gem);

    group='expedition';
    series('retreat',[1,6,24,80],'retreats',L('Krok w tył','A step back'),
      L('Zmuś drużynę do taktycznego odwrotu {times}.','Force a tactical retreat {times}.'));
    series('roundup',[2,10,50,180],'regroups',L('Zbiórka','Regroup'),
      L('Zmuś drużynę do czekania na maruderów {times}.','Make the party stop to wait for stragglers {times}.'));
    series('search',[1,5,15,50],'searches',L('Gdzie reszta?','Where is everybody?'),
      L('Zmuś bohaterów do poszukiwania zaginionego kompana {times}.','Send heroes searching for a lost teammate {times}.'));
    series('dressing',[80,450,1800,6000],'healed',L('Kolejny opatrunek','Another bandage'),
      L('Zrań bohaterów tak, by kapłani przywrócili im łącznie {n} PŻ.','Wound heroes so priests restore a total of {n} HP.'));
    series('shields',[2,12,55,180],'shields',L('Za tarczą','Behind the shield'),
      L('Sprowokuj wojowników do uniesienia tarczy {times}.','Make warriors raise their shields {times}.'));
    series('faith',[1,5,20,60],'faithOut',L('Próba wiary','Test of faith'),
      L('Doprowadź do tego, by kapłanom zabrakło wiary {times}.','Run priests low on faith {times}.'));
    series('music',[1,6,24,75],'songs',L('Na otuchę','A song of courage'),
      L('Skłoń bardów do podniesienia morale pieśnią {times}.','Make bards rally the party with a song {times}.'));
    series('supplies',[1,6,24,80],'suppliesGiven',L('Podaj dalej racje','Pass the supplies'),
      L('Niech bohaterowie podzielą się zapasami {times}.','Have heroes share supplies {times}.'));
    series('all_home',[1,3,10,30],()=>held()&&people().length>=3&&people().every(h=>survived(h)&&reached(h,15)),L('Lista obecności','Roll call'),
      L('Obroń {waves} z co najmniej 3 bohaterami. Każdy ma przeżyć i spędzić 15 s w bólu lub strachu.','Hold {waves} against at least 3 heroes. Each must survive and spend 15 s wounded or afraid.'),gem);

    group='oddities';
    series('mockery',[1,4,16,48],'rivalMock',L('Śmiech na sali','A laughing matter'),
      L('Sprowokuj bohatera do wyśmiania rywala {times}.','Provoke heroes into mocking their rivals {times}.'));
    series('rune',[1,5,15,40],'runeBlocks',L('Magia wsiąkła','Spell sponge'),
      L('Pochłoń Runą zaklęcie maga {times}.','Absorb a mage’s spell with a rune {times}.'));
    series('altar',[1,6,20,60],'altarHeals',L('Słaba modlitwa','Faint prayers'),
      L('Osłab leczenie kapłana Ołtarzem {times}.','Weaken a priest’s healing with an altar {times}.'));
    series('anger',[1,5,18,60],'rages',L('Krótki lont','Short fuse'),
      L('Doprowadź bohaterów do furii {times}.','Send heroes into a rage {times}.'));
    series('shackles',[1,3,9,24],'shackleBlocks',L('Policz do dziesięciu','Count to ten'),
      L('Powstrzymaj furię bohatera Okowami {times}.','Stop a hero’s rage with shackles {times}.'));
    series('panic_exit',[1,4,12,36],'panicExits',L('Ostatni dzwonek','Just in time'),
      L('Niech bohater opuści loch w trakcie ataku paniki {times}.','Drive a hero out during a panic attack {times}.'));
    series('return_ticket',[1,4,15,40],howMany(h=>survived(h)&&h.entry?.times>=1&&reached(h,15)),L('Bilet powrotny','Return ticket'),
      L('Przetrzymaj powracającego bohatera przez 15 s w bólu lub strachu i wypuść go bez Gloomhearta. Zrób to {times}.','Keep a returning hero wounded or afraid for 15 s and let them leave without the Gloomheart. Do this {times}.'),{ruby:true,full:true});
    group='traps';
    job('stone',5,6,L('Kamień z serca','A weight off'),L('Zabij toczącym się głazem 5 bohaterów.','Kill 5 heroes with rolling boulders.'),kills('boulder'));
    job('pushed',10,5,L('Krok w tył','One step back'),L('Wepchnij bohaterów w zasięg innej pułapki 10 razy. Użyj cofającej posadzki.','Shove heroes into another trap 10 times with pushback floors.'),'ncPushed');

    group='monsters';
    job('gulp',10,6,L('Danie dnia','Dish of the day'),L('Połknij 10 bohaterów galaretą.','Swallow 10 heroes with jellies.'),'swallowed');
    job('tolls',15,5,L('Opłata drogowa','Road tax'),L('Pobierz myto trolem mostowym 15 razy.','Collect a troll toll 15 times.'),'tolls');
    job('temper',300,6,L('Hartowanie','Tempering'),L('Przywróć golemom 300 PŻ pułapkami ogniowymi.','Restore 300 golem HP with fire traps.'),'slagHeal');

    group='fear';
    job('nightmare',5,6,L('Śpij dobrze','Sleep tight'),L('Zakłóć odpoczynek bohaterów marą 5 razy.','Disturb resting heroes with maras 5 times.'),'maraRests');

    group='supplies';
    job('tandem',5,6,L('Robota dla dwojga','A two-hero job'),L('Niech bohaterowie otworzą 5 ciężkich kufrów.','Have heroes open 5 heavy chests.'),'chests');

    group='oddities';
    job('epitaph',3,6,L('Znajome nazwisko','A familiar name'),L('Niech bohaterowie przeczytają nagrobek 3 razy.','Have heroes read a gravestone 3 times.'),'graves');
    const inRt=rt=>visited().some(r=>r.rt===rt);

    group='traps';
    job('buried',6,6,L('Bałagan zabija','Death by clutter'),L('Zabij chwiejnymi stertami 6 bohaterów.','Kill 6 heroes with wobbly heaps.'),kills('junkheap'));
    job('locks',8,5,L('Zapomniałem klucza','Forgot my key'),L('Zatrzymaj uciekiniera drzwiami bez klamki, aż zamek puści. Zrób to 8 razy.','Hold a fleeing hero at a knobless door until the lock gives way. Do this 8 times.'),'ncLocks');
    job('sweep',2,8,L('Z jednego rzutu','One good roll'),L('Zabij głazami 2 bohaterów w jednej fali.','Kill 2 heroes with boulders in one wave.'),kills('boulder'),'best');
    series('boulders',[2,10,35,110],by('boulder','hits'),L('Kula śnieżna','Snowball effect'),
      L('Potrąć bohaterów głazem {times}.','Run heroes over with boulders {times}.'));
    series('no_handle',[2,12,45,140],by('knobless','hits'),L('Tylko do środka','Entry only'),
      L('Zatrzaśnij drzwi bez klamki przed uciekinierem {times}.','Slam a knobless door on a fleeing hero {times}.'));
    series('dolls',[2,12,45,140],by('weepdoll','hits'),L('Ktoś tu płacze','Someone is crying'),
      L('Zwab bohaterów do płaczącej lalki {times}.','Lead heroes to a weeping doll {times}.'));
    series('frostbite',[5,30,120,380],by('frostbreath','hits'),L('Zamknij okno','Shut the window'),
      L('Owiej bohaterów mroźnym oddechem {times}.','Chill heroes with frost breath {times}.'));
    series('jars',[2,12,45,150],by('stormjar','hits'),L('Nie odkręcać','Do not open'),
      L('Poraź bohaterów słojem piorunów {times}.','Shock heroes with storm jars {times}.'));
    series('pushback',[1,6,22,70],by('pushfloor','hits'),L('Jeszcze raz od początku','Once more from the top'),
      L('Cofnij bohaterów cofającą posadzką {times}.','Send heroes back with pushback floors {times}.'));
    series('clutter',[3,18,70,220],by('junkheap','hits'),L('Kto to tu postawił?','Who left this here?'),
      L('Przysyp bohaterów chwiejną stertą {times}.','Bury heroes under wobbly heaps {times}.'));

    group='monsters';
    job('cuffed',5,6,L('Zgubiony klucz','The lost key'),L('Zabij klucznikami 5 bohaterów.','Kill 5 heroes with jailers.'),kills('jailer'));
    job('smelted',8,6,L('Pełny wytop','Full smelt'),L('Zabij golemami żużlowymi 8 bohaterów.','Kill 8 heroes with slag golems.'),kills('slaggolem'));
    job('bridge',8,6,L('Pod mostem','Under the bridge'),L('Zabij trolami mostowymi 8 bohaterów.','Kill 8 heroes with bridge trolls.'),kills('bridgetroll'));
    job('debtor',3,7,L('Bez drobnych','No change'),L('Zabij trolem mostowym 3 bohaterów bez grosza przy duszy.','Kill 3 penniless heroes with bridge trolls.'),scene('debtor'));
    job('bellyful',3,6,L('Z dokładką','Second helping'),L('Połknij galaretami 3 bohaterów w jednej fali.','Swallow 3 heroes with jellies in one wave.'),'swallowed','best');
    job('doused',5,5,L('Zimny prysznic','Cold shower'),L('Ostudź golemy żużlowe wodą 5 razy.','Quench slag golems with water 5 times.'),'quenched');
    series('manacles',[3,20,75,240],by('jailer','hits'),L('Pęk kluczy','A ring of keys'),
      L('Dosięgnij bohaterów atakiem klucznika {times}.','Strike heroes with jailers {times}.'));
    series('mourning',[60,300,1100,3600],by('mourner','fear'),L('Zawodowa żałoba','Professional grief'),
      L('Wywołaj {n} pkt strachu dzięki płaczkom.','Inflict {n} fear with mourners.'),fraction);
    series('digestion',[1,6,22,70],'swallowed',L('Dobrze przeżute','Well chewed'),
      L('Połknij bohaterów galaretą {times}.','Swallow heroes with jellies {times}.'));
    series('slag',[150,700,2600,8000],by('slaggolem','dmg'),L('Prosto z pieca','Straight from the furnace'),
      L('Zadaj {n} obrażeń golemami żużlowymi.','Deal {n} damage with slag golems.'),fraction);
    series('hoarding',[1,6,22,70],'hoards',L('Moje i tylko moje','Mine, all mine'),
      L('Niech skarbnicy przeniosą łup do innego pokoju {times}.','Have hoarders carry loot to another room {times}.'));
    series('bridge_toll',[2,10,38,120],'tolls',L('Szlaban','The barrier'),
      L('Pobierz myto od bohaterów {times}.','Collect a toll from heroes {times}.'));
    series('bad_sleep',[60,300,1200,4000],by('mara','fear'),L('Ciężka noc','A heavy night'),
      L('Wywołaj {n} pkt strachu dzięki marom.','Inflict {n} fear with maras.'),fraction);
    series('recruits',[1,2,3,4],()=>sources({jailer:1,mourner:1,jelly:1,slaggolem:1,hoarder:1,bridgetroll:1,mara:1},b=>b.hits>0||active(b)),L('Okres próbny','Probation period'),
      L('Wykorzystaj {types} potworów w jednej fali. Liczą się klucznik, płaczka, galareta, golem żużlowy, skarbnik, trol mostowy i mara.','Use {types} of monster in one wave. Jailers, mourners, jellies, slag golems, hoarders, bridge trolls and maras count.'),record);

    group='fear';
    series('banner',[1,6,22,70],howMany(h=>h.fearBy?.brokenbanner>0),L('Upadły sztandar','The fallen banner'),
      L('Przestrasz paladynów złamanym sztandarem {times}.','Frighten paladins with a broken banner {times}.'));
    series('heresy',[1,6,20,60],howMany(h=>h.fearBy?.falseidol>0),L('Nie ten ołtarz','Wrong altar'),
      L('Przestrasz kapłanów i paladynów fałszywym idolem {times}.','Frighten priests and paladins with a false idol {times}.'));
    series('lights_out',[1,5,18,50],s=>held()&&inRt('dark')&&s.fearDealt>=80,L('Zgaś światło','Lights out'),
      L('Obroń {waves}. W każdej zwab bohaterów do pokoju z Mrokiem i wywołaj co najmniej 80 pkt strachu.','Hold {waves}. In each, lead heroes into a Gloom room and inflict at least 80 fear.'));

    group='rooms';
    job('blown',10,5,L('Kto zostawił otwarte?','Who left it open?'),L('Zdmuchnij Przeciągiem ogień z bohaterów 10 razy.','Blow out burning heroes with a Draft 10 times.'),'blownOut');
    series('crossroads',[1,5,18,55],'signposts',L('Którędy teraz?','Which way now?'),
      L('Skłóć drużynę drogowskazem {times}.','Start an argument with a signpost {times}.'));
    series('amnesia',[1,5,18,55],'forgot',L('Byliśmy tu już?','Have we been here?'),
      L('Niech bohaterowie zapomną pokój z Zapomnieniem {times}.','Make heroes forget an Oblivion room {times}.'));
    series('bomb_menu',[1,5,18,50],'bombsEaten',L('Danie gorące','Served hot'),
      L('Połknij bomby bohaterów głodnym gargulcem {times}.','Swallow heroes’ bombs with a hungry gargoyle {times}.'));
    job('own_medicine',1,7,L('Kto bombą wojuje','Hoist by their own bomb'),L('Zabij bohatera bombą odplutą przez głodnego gargulca.','Kill a hero with a bomb spat back by a hungry gargoyle.'),kills('gargoyle'));
    series('false_trail',[1,4,14,40],'falseTracks',L('Fachowa opinia','Expert opinion'),
      L('Zmyl tropicieli fałszywymi śladami {times}.','Mislead rangers with false tracks {times}.'));
    series('guardroom',[1,5,18,50],()=>held()&&visited().some(r=>r.rk==='guard'),L('Zmiana warty','Changing of the guard'),
      L('Obroń {waves}, w których bohaterowie odwiedzą Wartownię.','Hold {waves} in which heroes visit a Guardroom.'));
    series('snuffed',[1,5,18,55],'lanternOut',L('Oszczędzamy oliwę','Saving on oil'),
      L('Zgaś Przeciągiem lampę bohatera {times}.','Blow out a hero’s lantern with a Draft {times}.'));
    series('forecast',[1,2,3,4],()=>['draft','oblivion','heat','dark'].filter(inRt).length,L('Prognoza na dziś','Today’s forecast'),
      L('Niech bohaterowie odwiedzą w jednej fali {types} klimatu. Liczą się Przeciąg, Zapomnienie, Skwar i Mrok.','Have heroes visit {types} of climate in one wave. Draft, Oblivion, Swelter and Gloom count.'),record);

    group='combos';
    job('spark',5,5,L('Instalacja olejowa','Oil heating'),L('Wywołaj Iskrę 5 razy, rażąc piorunem oblanego bohatera.','Trigger Spark 5 times with lightning on oiled heroes.'),react('spark'));
    job('webfire',5,5,L('Lampion','Paper lantern'),L('Wywołaj Płonącą sieć 5 razy ogniem na bohaterze w sieci.','Trigger Burning Web 5 times with fire on webbed heroes.'),react('webfire'));
    job('cornered',8,5,L('Pod ścianą','Back to the wall'),L('Wywołaj Potrzask 8 razy, strasząc unieruchomionych lub zamkniętych w klatce.','Trigger Cornered 8 times by scaring rooted or caged heroes.'),react('cornered'));
    job('frenzy',4,6,L('Dokarmianie zwierząt','Do feed the animals'),L('Wywołaj Szał krwi 4 razy. Niech bestia lub ogar ugryzie krwawiącego.','Trigger Blood Frenzy 4 times by having a beast or hound bite a bleeding hero.'),react('frenzy'));
    job('crowd',4,6,L('Za głosem','Follow the voice'),L('Odciągnij bohaterów od drużyny 4 razy w jednej fali.','Lure heroes away from the party 4 times in one wave.'),'ncLured','best');
    series('led_astray',[3,20,75,240],'ncLured',L('Nie idź tam sam','Don’t go alone'),
      L('Odciągnij bohaterów od drużyny {times}. Pomogą lalka, skarbnik, ciężki kufer i fałszywy idol.','Lure heroes away from the party {times}. Dolls, hoarders, heavy chests and false idols all help.'));
    series('heatstroke',[1,5,18,50],s=>held()&&inRt('heat')&&s.status?.burn>0,L('Udar cieplny','Heatstroke'),
      L('Obroń {waves}. W każdej zwab bohaterów do pokoju ze Skwarem i podpal co najmniej jednego.','Hold {waves}. In each, lead heroes into a Swelter room and set at least one on fire.'));
    series('live_wire',[1,4,14,40],s=>fl.byType?.stormjar?.hits>0&&s.reactions?.shock>0,L('Pod napięciem','Live wire'),
      L('Traf słojem piorunów i wywołaj Porażenie w tej samej fali. Zrób to {times}.','Land a storm jar hit and trigger Shock in the same wave. Do this {times}.'),gem);

    group='chase';
    job('bowled',1,8,L('Do zera','Strike!'),L('Zabij nosiciela Gloomhearta głazem.','Kill the Gloomheart carrier with a boulder.'),scene('bowled'));
    job('struck',1,8,L('Rażący błąd','A shocking mistake'),L('Zabij nosiciela Gloomhearta słojem piorunów.','Kill the Gloomheart carrier with a storm jar.'),scene('struck'));

    group='supplies';
    series('two_hands',[1,6,22,70],'chests',L('Na trzy, cztery','On three'),
      L('Niech bohaterowie otworzą ciężki kufer {times}.','Have heroes open a heavy chest {times}.'));
    series('idol_drink',[1,4,14,40],'ncIdols',L('Z pustego nie nalejesz','Drinking from stone'),
      L('Zwab kultystów do fałszywego idola {times}.','Lure cultists to a false idol {times}.'),gem);

    // 0.37.0: bosses, omens, the endless part
    group='defense';
    for(const [kind,reward,name,desc] of [
      ['bailiff',7,L('Bezskuteczna egzekucja','Failed seizure'),L('Zabij Komornika gildii.','Kill the Guild Bailiff.')],
      ['tamer',7,L('Kto tu kogo tresuje','Who is training whom'),L('Zabij Pogromczynię.','Kill the Beast Tamer.')],
      ['breaker',7,L('Ściana miała rację','The wall was right'),L('Zabij Burzyciela.','Kill the Wallbreaker.')],
      ['exlord',10,L('Ze skutkiem natychmiastowym','Effective immediately'),L('Zabij Byłego Overlorda.','Kill the Former Overlord.')]
    ])job('b_'+kind,1,reward,name,desc,scene('boss_'+kind),'sum',true);
    job('b_clean',1,8,L('Pełny stan osobowy','Full headcount'),L('Obroń falę z bossem, mając w lochu co najmniej 3 potwory i nie tracąc żadnego.','Hold a boss wave with at least 3 monsters in the dungeon and lose none of them.'),()=>{
      const own=[...fl.items?.values()||[]].filter(it=>MONSTERS[it.type]&&!it.temp);
      return held()&&!!bossOf(run.wave)&&own.length>=3&&own.every(it=>it.hp>0&&!it.down);
    });
    job('b_all',6,12,L('Galeria sław','Hall of fame'),L('Zabij każdego z 6 bossów.','Kill each of the 6 bosses.'),()=>0,'best',true);
    jobs[jobs.length-1].ledger=c=>ydLedgerKinds(c,'boss');
    job('w_twenty',1,14,L('Dwudziesta zmiana','The twentieth shift'),L('Obroń falę 20. w trybie bez końca.','Hold wave 20 in endless mode.'),()=>held()&&run.wave===20,'sum',true);
    job('w_deep',1,18,L('Bez dna','Bottomless'),L('Obroń falę 25. w trybie bez końca.','Hold wave 25 in endless mode.'),()=>held()&&run.wave===25,'sum',true);
    job('r_abyss',1,10,L('Witaj w Otchłani','Welcome to the Abyss'),L('Osiągnij w jednym runie rangę Otchłań.','Reach the rank of Abyss in a single run.'),()=>run.total>=12000,'sum',true);
    group='oddities';
    series('omened',[1,6,20,60],()=>held()&&!!OMENS[run.omens?.[run.wave]],L('Zły znak','A bad sign'),
      L('Obroń {waves} z omenem.','Hold {waves} under an omen.'));
    job('o_ten',10,8,L('Niebo pełne znaków','A sky full of signs'),L('Obroń fale pod 10 różnymi omenami.','Hold waves under 10 different omens.'),()=>0,'best',true);
    jobs[jobs.length-1].ledger=c=>ydLedgerKinds(c,'omen');
    job('o_all',20,12,L('Encyklopedia omenów','Encyclopedia of omens'),L('Obroń falę pod każdym z 20 omenów.','Hold a wave under each of the 20 omens.'),()=>0,'best',true);
    jobs[jobs.length-1].ledger=c=>ydLedgerKinds(c,'omen');
    job('l_five',5,8,L('Układy z głębią','Deals with the deep'),L('Zawrzyj 5 różnych paktów głębi.','Make 5 different pacts of the deep.'),()=>0,'best',true);
    jobs[jobs.length-1].ledger=c=>ydLedgerKinds(c,'law');
    job('l_all',10,12,L('Podpis pod wszystkim','Signed them all'),L('Zawrzyj każdy z 10 paktów głębi.','Make each of the 10 pacts of the deep.'),()=>0,'best',true);
    jobs[jobs.length-1].ledger=c=>ydLedgerKinds(c,'law');
    // 0.38. Use the same receipt and permanent evidence as the five display cases.
    function story(id,goal,reward,name,desc,value){
      job('story_'+id,goal,reward,name,desc,()=>0,'best',true);
      jobs[jobs.length-1].ledger=value;
    }
    group='defense';
    story('order',1,7,L('Bez ostatniego słowa','No last word'),L('Udaremnij każdy krok jednego planu gildii.','Foil every step of a single guild plan.'),c=>ydNat(c.m_order38));
    story('goals',12,12,L('Tuzin odmów','A dozen refusals'),L('Udaremnij każdy z 12 celów gildii w kolejnych rozgrywkach.','Thwart all 12 guild objectives across your runs.'),c=>ydLedgerKinds(c,'goal38'));
    group='expedition';
    story('rumor',1,7,L('Zły adres','Wrong address'),L('Spraw, by gildia oparła rozkaz na fałszywej plotce.','Have the guild base an order on a false rumour.'),c=>ydNat(c.m_rumor38));
    group='monsters';
    story('veteran',1,10,L('Druga pamiątka','Second souvenir'),L('Niech jeden potwór zyska dwie blizny lub nawyki.','Have one monster earn two scars or habits.'),c=>ydNat(c.m_veteran38));
    group='rooms';
    story('sites',24,12,L('Pod spodem','Deep down'),L('Odkryj wszystkie 24 ukrytych miejsc w kolejnych rozgrywkach.','Discover all 24 hidden sites across your runs.'),c=>ydLedgerKinds(c,'site38'));
    group='oddities';
    // The daily challenge (daily.js) keeps its own counters and credits them when a scored attempt ends.
    const day=(id,goal,reward,name,desc,key)=>{job(id,goal,reward,name,desc,()=>0,'best',true);jobs[jobs.length-1].ledger=c=>ydNat(c[key])};
    day('day_one',1,4,L('Wyzwanie przyjęte','Challenge accepted'),L('Ukończ liczone podejście w wyzwaniu dnia.','Finish a scored attempt of the daily challenge.'),'m_daily');
    day('day_seven',7,8,L('Tydzień na posterunku','A week on duty'),L('Ukończ wyzwanie dnia w 7 różnych dniach.','Finish the daily challenge on 7 different days.'),'m_daily');
    day('day_thirty',30,14,L('Stały bywalec','A regular'),L('Ukończ wyzwanie dnia w 30 różnych dniach.','Finish the daily challenge on 30 different days.'),'m_daily');
    day('streak_three',3,6,L('Trzy z rzędu','Three in a row'),L('Ukończ wyzwanie dnia 3 dni z rzędu.','Finish the daily challenge 3 days in a row.'),'m_streak');
    day('streak_seven',7,12,L('Bez dnia przerwy','Not a day off'),L('Ukończ wyzwanie dnia 7 dni z rzędu.','Finish the daily challenge 7 days in a row.'),'m_streak');
    day('day_ten',10,10,L('Wyzwanie do końca','The whole challenge'),L('Obroń wszystkie 10 fal w liczonym podejściu wyzwania dnia.','Hold all 10 waves in a scored attempt of the daily challenge.'),'m_daywave');
    return jobs;
  })();

  function ydReadCareer(raw,demo,progressVersion) {
    const saved={};
    const legacy=ydNat(progressVersion)<2;
    for (const q of YD_CAREER) {
      if (demo&&q.full) continue;
      const v=raw?.[q.id];
      const n=q.fractional&&Number.isFinite(v)&&v>0?v:ydNat(v);
      // Old ledgers capped counters at their former thresholds, even for
      // rewards still waiting in the office. Carry those forward as ready
      // without claiming them. Partial counters retain their exact value.
      if (n) saved[q.id]=legacy&&q.legacyGoal&&n>=q.legacyGoal?q.goal:Math.min(q.goal,n);
    }
    for (const [k,v] of Object.entries(raw||{})) if (ydLedgerKey(k)&&ydNat(v)) saved[k]=v;   // the counters of the chronicle (guild.js)
    return saved;
  }
  function ydCareerCounts() {
    const counts={}, measures=new Map();
    for (const q of YD_CAREER) {
      if (run.yd.demo&&q.full) continue;
      // A family of four goals shares a measurement. Preserve fractional
      // seconds, fear and HP across waves. Round only for display.
      if(!measures.has(q.count)) measures.set(q.count, Number(q.count(fl.stats)));
      const n=measures.get(q.count);
      if (Number.isFinite(n)&&n>0) counts[q.id]=Math.min(n,q.goal);
    }
    return counts;
  }
  function ydCreditCareer(p) {
    const counts=ydCareerCounts(),claimed=new Set(p.claimed);
    ydCreditLedger(p);
    for (const q of YD_CAREER) {
      if (q.ledger&&!claimed.has(q.id)&&!(run.yd.demo&&q.full)) { const kinds=q.ledger(p.career); if (kinds) p.career[q.id]=Math.min(q.goal,kinds); continue; }
      const n=counts[q.id];
      if (!n||claimed.has(q.id)) continue;
      const before=p.career[q.id]||0;
      const value=q.best?Math.max(before,n):before+n;
      p.career[q.id]=value+1e-8>=q.goal?q.goal:value;
    }
  }
  function ydCareerQuests(p,demo) {
    const claimed=new Set(p.claimed);
    const level=ydAccountProgress(p.xp).level;
    // Account cosmetics unlock at the level itself. Only the currency
    // reward needs a click. Keep the two original IDs and their payouts.
    const milestones=[
      [5,L('Mroźna pieczęć','Frost seal'),5,2],
      [10,L('Korona Overlorda','Crown of the Overlord'),0,4],
      [15,L('Ametystowe skrzydła','Amethyst wings'),8,3],
      [20,L('Mosiężny zapalnik','Brass fuse'),0,4],
      [25,L('Widmo za zasłoną','Beyond the veil'),11,3],
      [30,L('Kły skarbca','Fangs of the vault'),0,4],
      [35,L('Pośród cierni','Among thorns'),14,3],
      [40,L('Żar otchłani','Infernal embers'),0,4],
      [45,L('Rycerz świtu','Knight of dawn'),17,3],
      [50,L('Rubinowy Gloomheart','Ruby Gloomheart'),0,4]
    ].map(([goal,name,reward,difficulty])=>{
      const id='account_'+goal;
      const avatar=ydAvatarName(ydAvatarLevels.indexOf(goal)),frame=ydFrameName(ydFrameLevels.indexOf(goal));
      const desc=L('Osiągnij '+goal+'. poziom konta. Odblokujesz portret „'+avatar+'” i ramkę „'+frame+'”.',
        'Reach account level '+goal+' to unlock the '+avatar+' portrait and '+frame+' frame.');
      return {id,group:'account',name,goal,reward,difficulty,ruby:reward===0,done:claimed.has(id),
        desc,progress:Math.min(goal,level)};
    });
    return YD_CAREER.filter(q=>!demo||!q.full).map(q=>{
      const {id,group,name,desc,goal,reward,difficulty,ruby}=q,done=claimed.has(id);
      return {id,group,name,desc,goal,reward,difficulty,ruby,done,progress:done?goal:Math.floor(p.career[id]||0)};
    }).concat(milestones);
  }
