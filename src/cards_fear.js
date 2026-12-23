  // Theatre of fear. Direct hits leave room for a second act, then timed
  // triggers turn the extra time into new ways to frighten a party.
  ydAddon('dfMercy','l','hero','soul vitrail priest wings',.25,
    'Prawo łaski','Right of Mercy','ocalenie','reprieve',
    'Raz na falę każdy bohater przeżywa śmiertelny cios potwora lub pułapki i zwalnia o 25% na 3 s.',
    'Each hero survives one fatal monster or trap hit per wave and walks 25% slower for the next 3 s.',{theme:'pain',unique:true,stage:3});
  ydAddon('dfPortions','r','hero','rose nave balance blood',.50,
    'Małymi porcjami','Small Portions','limit ciosu','soft cap',
    'Gdy cios potwora lub pułapki przekracza 18% maks. PŻ, nadwyżka maleje o 50% (maks. 90%).',
    'If a monster or trap hit exceeds 18% of max HP, reduce the excess by 50% (up to 90%).',{theme:'pain',stage:2});
  ydAddon('dfThread','c','hero','rose web thornheart',.16,
    'Na włosku','By a Thread','ranny się boi','wound fear',
    'Poniżej 35% PŻ bohater przyjmuje o 16% słabsze ciosy potworów i pułapek, ale rany straszą go o 32% mocniej.',
    'Below 35% HP, monster and trap hits are 16% weaker but wounds cause 32% more fear.',{theme:'pain',stage:2});
  ydAddon('dfOpening','c','hero','steel storm arrows bell',.30,
    'Strzał ostrzegawczy','Warning Shot','pierwszy cios','first hit',
    'Pierwszy cios pułapki lub potwora w każdego bohatera zadaje o 30% mniej obrażeń (maks. 80%). Przez 4 s strach tej ofiary rośnie o 30% mocniej.',
    'Each hero takes 30% less damage from their first trap or monster hit (up to 80%). For 4 s they gain 30% more fear.',{theme:'dread',stage:2});
  ydAddon('dfWitness','r','hero','violet vitrail party gaze',.12,
    'Przy świadkach','In Plain Sight','w grupie','together',
    'Jeśli w tej samej sali lub korytarzu jest sojusznik, ciosy pułapek i potworów są o 12% słabsze, a rany dają o 24% więcej Grozy.',
    'With an ally in the same room or corridor, trap and monster hits are 12% weaker and wounds yield 24% more Dread.',{theme:'pain',stage:2});
  ydAddon('dfDrip','r','hero','rose cave potion hourglass',.10,
    'Kroplówka','Slow Drip','leczenie co 12 s','heal every 12 s',
    'Po 12 i 24 s bólu lub strachu ranny bohater odzyskuje po 10% maks. PŻ. Każda dawka działa tylko raz.',
    'After 12 and 24 s wounded or afraid, an injured hero recovers 10% of max HP. Each dose triggers once.',{theme:'pain',stage:2});
  ydAddon('dfTruce','c','fear','ice moon panic shield',.18,
    'Pakt tchórzy','Cowards’ Pact','panika','panic',
    'W panice bohater przyjmuje o 18% słabsze ciosy pułapek i potworów. Jego strach daje wtedy o 36% więcej Grozy.',
    'During panic, trap and monster hits are 18% weaker. Fear then yields 36% more Dread.',{theme:'pain',stage:2});
  ydAddon('dfSuture','c','hero','toxic roots potion blood',.22,
    'Żywe szwy','Living Stitches','wolna śmierć','slow death',
    'Podpalenie, krwawienie i zatrucie zadają o 22% mniej obrażeń, ale strach od tych ran rośnie o 66% mocniej.',
    'Burning, bleeding and poison deal 22% less damage but fear from these wounds increases by 66%.',{theme:'venom',stage:3,needs:['spikes','fire','miasma','spider']});

  // Timing a scare. Burst and sustained sources use the actual fear gain
  // before skill-specific changes, so an aura tick cannot fill a burst meter.
  ydAddon('dfOmen','c','fear','violet eclipse bell gaze',.065,
    'Złe przeczucie','Bad Feeling','pierwszy lęk','first fright',
    'Pierwszy przyrost strachu każdego bohatera zyskuje dodatkowo 6,5% jego odwagi.',
    'Each hero’s first scare adds an extra 6.5% of their courage as fear.',{theme:'dread',stage:2});
  ydAddon('dfWhisper','r','fear','ice thorns shade mask',.28,
    'Półgłosem','Hushed Voices','pod progiem','keep them here',
    'Poniżej 30% strachu bohater boi się o 28% mocniej. Od 70% boi się o 28% słabiej (maks. redukcja 65%). Nie działa na nosiciela Gloomhearta.',
    'Fear gains rise by 28% below 30% fear and fall by 28% at 70% or more (max reduction 65%). Excludes the Gloomheart carrier.',{theme:'dread',stage:2});
  ydAddon('dfRefrain','r','fear','violet nave bard bell',.09,
    'Trzeci dzwonek','Third Bell','co trzeci lęk','third scare',
    'Co trzeci skok strachu o przynajmniej 4% odwagi dodaje jeszcze 9% odwagi jako strach. Każdy bohater ma własny licznik.',
    'Every third scare worth at least 4% of courage adds another 9% of courage as fear. Counted per hero.',{theme:'dread',stage:2});
  ydAddon('dfSilence','c','fear','ice cave lantern clock',.30,
    'Głucha cisza','Dead Silence','6 s ciszy','6 s silence',
    'Jeśli od ostatniego przyrostu strachu minęło co najmniej 6 s, kolejny jest o 30% większy.',
    'After at least 6 s without gaining fear, the next scare is 30% stronger.',{theme:'dread',stage:2});
  ydAddon('dfCounterpoint','c','fear','violet vitrail mirrors bell',.18,
    'Kontrapunkt','Counterpoint','zmiana źródła','switch sources',
    'Zmiana źródła strachu w ciągu 3 s wzmacnia kolejny skok o 18%. Liczą się skoki od 2% odwagi.',
    'Switch fear sources within 3 s to boost the second scare by 18%. Only scares worth at least 2% of courage count.',{theme:'combo',stage:2});
  ydAddon('dfAudience','c','fear','steel web+chains cage scream',.22,
    'Widownia','Captive Audience','niewola','captivity',
    'W klatce lub pod wpływem spowolnienia bohater boi się o 22% mocniej.',
    'Caged or slowed heroes gain 22% more fear.',{theme:'control',stage:2,needs:['cage','web','spider','oilslick','flood','tar','lich','sapper','jailer','frostbreath']});
  ydAddon('dfIntermission','l','hero','gold vitrail mask hourglass',.12,
    'Antrakt','Intermission','oddech przy 60%','pause at 60%',
    'Raz na bohatera po osiągnięciu 60% strachu przywraca 12% maks. PŻ i odejmuje 20% odwagi ze strachu. Pomija uciekających i nosiciela.',
    'Once per hero at 60% fear, restore 12% of max HP and remove fear equal to 20% of courage. Skips fleeing heroes and the carrier.',{theme:'dread',stage:3,unique:true});
  ydAddon('dfScars','c','fear','rose thorns skull slash',.20,
    'Pęknięta zbroja','Cracked Armour','po traumie','after trauma',
    'Bohater, który doznał już traumy w tej fali, boi się o 20% mocniej także z innych przyczyn.',
    'Once a hero suffers trauma this wave, all fear gains increase by 20%, even from other sources.',{theme:'pain',stage:3});

  // Reward windows count the same wounded-or-afraid time as the base game.
  ydAddon('dfInterest','c','power','gold catacomb hourglass coins',.05,
    'Długi pobyt','Long Stay','co 10 s','each 10 s',
    'Każde 10 s bólu lub strachu dodaje 5% Grozy za kolejne rany i strach tej osoby. Maksymalnie 4 stopnie.',
    'Every 10 s wounded or afraid adds 5% Dread to that hero’s future wounds and fear. Up to 4 steps.',{theme:'pain',stage:2});
  ydAddon('dfPoise','r','power','rose seal balance mask',.33,
    'Złoty środek','Sweet Spot','30–70%','30–70%',
    'Gdy zarówno PŻ, jak i strach bohatera wynoszą od 30% do 70%, jego rany i strach dają o 33% więcej Grozy.',
    'When both HP and fear are between 30% and 70%, the hero’s wounds and fear yield 33% more Dread.',{theme:'pain',stage:2});
  ydAddon('dfMidnight','r','power','violet eclipse clock wings',.38,
    'Godzina duchów','Witching Hour','od 8 do 12 s','8 to 12 s',
    'Od 8. do 12. sekundy bólu lub strachu bohatera jego rany i strach dają o 38% więcej Grozy. Okno powtarza się co 12 s.',
    'From 8 to 12 s spent wounded or afraid, that hero’s wounds and fear yield 38% more Dread. Repeats every 12 s.',{theme:'combo',stage:2});
  ydAddon('dfDuet','r','power','fire vitrail twins bell',.21,
    'Duet','Duet','ból po strachu','pain after fear',
    'Jeśli po skoku strachu o co najmniej 5% odwagi w ciągu 4 s pojawi się rana, daje ona o 21% więcej Grozy. Premia obejmuje jedną ranę.',
    'A scare of at least 5% courage primes the next wound within 4 s to yield 21% more Dread. Consumed on one wound.',{theme:'combo',stage:2});
  ydAddon('dfInk','c','power','rose nave book slash',.065,
    'Kronika blizn','Scar Ledger','różne rany','mixed damage',
    'Każdy inny typ obrażeń doznany przez bohatera w tej fali dodaje 6,5% Grozy za jego strach. Do 5 typów.',
    'Each different damage type a hero has taken this wave adds 6.5% Dread to their fear. Up to 5 types.',{theme:'combo',stage:3});
  ydAddon('dfOpera','c','power','soul vitrail chorus wings',.27,
    'Opera upiorów','Ghost Opera','bez ran','unwounded',
    'Strach bohatera z pełnym zdrowiem daje o 27% więcej Grozy.',
    'A hero at full HP yields 27% more Dread from fear.',{theme:'dread',stage:2});
  ydAddon('dfMute','c','power','ash catacomb mask blood',.23,
    'Niemy krzyk','Silent Scream','spokojne rany','calm wounds',
    'Rany bohatera poniżej 25% strachu dają o 23% więcej Grozy.',
    'Wounds yield 23% more Dread while the hero has less than 25% fear.',{theme:'pain',stage:2});
  ydAddon('dfOperaGlass','l','power','gold nave gaze pulse',.42,
    'Bis','Encore','powrót na scenę','second act',
    'Gdy zdrowie spadnie poniżej 35%, a potem wróci do 50%, przez 10 s rany i strach dają o 42% więcej Grozy. Raz na bohatera.',
    'After falling below 35% HP and recovering to 50%, wounds and fear yield 42% more Dread for 10 s. Once per hero.',{theme:'pain',stage:3,unique:true});

  // Lost scouts, hidden rooms, divided parties and linked fears.
  ydAddon('dfFog','c','hero','violet forest maze lantern',.10,
    'Błędny szlak','False Trail','zgubieni','lost heroes',
    'Zgubiony bohater idzie o 10% wolniej. Efekt pozostaje jeszcze 4 s po odnalezieniu drogi.',
    'Lost heroes walk 10% slower. The effect lasts 4 more seconds after they find their way.',{theme:'control',stage:2});
  ydAddon('dfVigil','c','fear','ice tower wanderer lantern',.25,
    'Nocna warta','Night Watch','sam na sam','on their own',
    'Strach wynikający z osamotnienia lub odłączenia od grupy narasta o 25% szybciej.',
    'Fear caused by being alone or splitting from the party builds 25% faster.',{theme:'dread',stage:2});
  ydAddon('dfFootfall','c','power','steel thorns wanderer chains',.18,
    'Kroki za plecami','Footsteps Behind','samotny w przejściu','alone in halls',
    'W korytarzu rany i strach samotnego bohatera dają o 18% więcej Grozy.',
    'In a corridor, a lone hero’s wounds and fear yield 18% more Dread.',{theme:'depth',stage:2});
  ydAddon('dfLostChoir','r','fear','soul forest chorus lantern',.22,
    'Zew z oddali','Distant Call','rozłąka','separation',
    'Gdy w lochu jest zgubiony bohater, pozostali boją się o 22% mocniej. Zgubieni nie wzmacniają się wzajemnie.',
    'While any hero is lost, heroes who are not lost gain 22% more fear.',{theme:'dread',stage:2});
  ydAddon('dfReunion','r','power','gold forest party lights',.32,
    'Powitanie','Back Together','po rozłące','reunion',
    'Gdy samotny bohater wraca do grupy, przez 5 s jego strach daje o 32% więcej Grozy.',
    'When a lone hero rejoins the party, their fear yields 32% more Dread for 5 s.',{theme:'dread',stage:2});
  ydAddon('dfGuilt','r','power','rose chains twins mask',.24,
    'Więzy winy','Guilty Ties','ranny partner','wounded partner',
    'Jeśli żywy partner bohatera z więzią ma mniej niż połowę PŻ, rany i strach tego bohatera dają o 24% więcej Grozy.',
    'When a hero’s living bond partner has less than half HP, that hero’s wounds and fear yield 24% more Dread.',{theme:'pain',stage:3,req:()=>run.wave>=2});
  ydAddon('dfGaoler','r','hero','steel catacomb cage key',.17,
    'Na przepustce','On Parole','po uwolnieniu','after release',
    'Po wyjściu z klatki lub ustąpieniu unieruchomienia bohater idzie o 17% wolniej przez 5 s.',
    'When a hero escapes a cage or regains movement after being immobilised, they walk 17% slower for 5 s.',{theme:'control',stage:3,needs:['cage','jailer','frostbreath','snare','bait','oilslick','bolt','coffin','spider']});
  ydAddon('dfBleak','l','fear','violet thorns wanderer lantern',.10,
    'Ostatnia latarnia','Last Lantern','6 s w samotności','6 s alone',
    'Po 6 s nieprzerwanej samotności ranny lub przestraszony bohater odzyskuje 10% maks. PŻ i zyskuje strach równy 10% odwagi. Raz na bohatera.',
    'After 6 s continuously alone while wounded or afraid, a hero regains 10% max HP and gains 10% of courage as fear. Once per hero.',{theme:'control',stage:3,unique:true});

  // Escaped adventurers tell stories. These pay for leaving survivors alive.
  ydAddon('dfReturn','c','hero','soul moon+forest portal wanderer',.16,
    'Stały bywalec','Regular Guest','powracający','returning',
    'Powracający bohater przyjmuje o 16% słabsze ciosy pułapek i potworów. Jego strach daje o 32% więcej Grozy.',
    'Returning heroes take 16% weaker trap and monster hits. Their fear yields 32% more Dread.',{theme:'dread',stage:3,req:()=>!!run.returners?.length});
  ydAddon('dfGrudge','r','power','ash catacomb warrior mask',.30,
    'Osobista uraza','Vendetta','zawzięci','vengeful',
    'Rany i strach zawziętych bohaterów dają o 30% więcej Grozy. Ten sam efekt działa na każdego powracającego z mniej niż 30% PŻ.',
    'Wounds and fear yield 30% more Dread from a vengeful hero or a returning hero below 30% HP.',{theme:'hunt',stage:3,req:()=>!!run.returners?.length});
  ydAddon('dfRumour','c','fear','gold cave parchment bell',.24,
    'Karczemne plotki','Tavern Tales','znane zagrożenia','known threats',
    'Źródła strachu znane drużynie z poprzednich wypraw wywołują o 24% więcej strachu.',
    'Fear from sources the party knows from earlier raids is 24% stronger.',{theme:'dread',stage:2,req:()=>run.wave>=2});
  ydAddon('dfRetell','r','fear','ice nave bard book',.15,
    'Podaj dalej','Pass It On','opowieść ocalałego','survivor’s tale',
    'Gdy powracający bohater zaczyna uciekać, żywi towarzysze w tej samej sali lub korytarzu zyskują strach równy 15% odwagi.',
    'When a returning hero flees, allies in the same room or corridor gain 15% of their courage as fear.',{theme:'dread',stage:3,req:()=>!!run.returners?.length});
  ydAddon('dfFamiliar','r','hero','ice grave portal chains',.12,
    'Znajomy chłód','Familiar Chill','pamięć lęku','remembered fear',
    'Pierwszy raz, gdy powracający bohater osiągnie 40% strachu, zwalnia o 12% na 10 s.',
    'The first time a returning hero reaches 40% fear, they slow by 12% for 10 s.',{theme:'control',stage:3,req:()=>!!run.returners?.length});
  ydAddon('dfLegends','l','power','gold vitrail book mask',.07,
    'Legenda lochu','Dungeon Legend','ocaleni','survivors',
    'Każdy powracający w tej drużynie zwiększa Grozę za rany i strach wszystkich bohaterów o 7%. Do 3 powracających, także po ich śmierci.',
    'Each returning member of this party adds 7% Dread from all heroes’ wounds and fear. Counts up to 3, even after death.',{theme:'dread',stage:3,unique:true,req:()=>!!run.returners?.length});

  // Pursuit. Avoid permanent roots and keep the Heart’s passive burden capped.
  ydAddon('dfChain','r','hero','rose catacomb thief chains',.12,
    'Kula u nogi','Ball and Chain','nosiciel w strachu','scared carrier',
    'Nosiciel Gloomhearta idzie o 12% wolniej przy co najmniej 60% strachu.',
    'The Gloomheart carrier walks 12% slower at 60% fear or more.',{theme:'hunt',stage:3});
  ydAddon('dfThorns','c','hero','steel thorns panic arrows',.11,
    'Ciernista droga','Thorny Path','ucieczka','flight',
    'Uciekający ze strachu bohater idzie o 11% wolniej, dopóki jest ranny.',
    'Heroes fleeing in terror walk 11% slower while wounded.',{theme:'hunt',stage:2});
  ydAddon('dfAmbush','c','power','violet tower shade key',.25,
    'Myto','Exit Toll','korytarz powrotny','exit corridor',
    'Gdy bohater zmierza do wyjścia, jego rany i strach w korytarzu dają o 25% więcej Grozy.',
    'When a hero heads for the exit, their wounds and fear in corridors yield 25% more Dread.',{theme:'hunt',stage:2});
  ydAddon('dfHounds','r','fear','fire eclipse hound gaze',.32,
    'Zapach krwi','Scent of Blood','znamię nosiciela','carrier mark',
    'Po ciosie potwora w nosiciela Gloomhearta przez 4 s pułapki i potwory straszą go o 32% mocniej.',
    'After a monster hits the Gloomheart carrier, their fear from traps and monsters increases by 32% for 4 s.',{theme:'hunt',stage:3});
  ydAddon('dfGold','c','hero','gold thorns thief bag',.025,
    'Ciężar łupu','Weight of Loot','złoto spowalnia','gold slows',
    'Każda sztuka złota przy bohaterze dodatkowo spowalnia go o 2,5%. Liczą się najwyżej 4 sztuki.',
    'Each gold coin a hero carries slows them by an extra 2.5%. Counts up to 4 coins.',{theme:'loot',stage:2,needs:['loot','bait']});
  ydAddon('dfStampede','l','hero','ash storm panic hourglass',.25,
    'Wąskie gardło','Bottleneck','tłok przy ucieczce','stampede',
    'Gdy ktoś zaczyna uciekać ze strachu, pozostali w jego sali lub korytarzu zwalniają o 25% na 4 s. Kolejna ucieczka odnawia czas.',
    'When a hero flees in terror, others in the same room or corridor slow by 25% for 4 s. Another escape refreshes the duration.',{theme:'hunt',stage:3,unique:true});

  // Per-hero state stays on the current raid's actor. Counters survive
  // a mid-raid reload but never travel with a returning adventurer.
  function ydDfPresent(o) {
    return !!o && !o.dead && !o.fled && !o.gone;
  }
  function ydDfTogether(h) {
    return h.room >= 0 && fl.heroes.some(o => o !== h && o.room === h.room && ydDfPresent(o));
  }

  function ydDfDamage(h, amt, kind, attr) {
    if (!(amt > 0)) return amt;
    if (mods.dfSuture) {
      // The next 'dmg' scare belongs to this hit, even for an anonymous bleed.
      h.dfDot = kind === 'burn' || kind === 'bleed' || kind === 'poison';
      if (h.dfDot) return amt * (1 - Math.min(.8, mods.dfSuture));
    }
    if (kind !== 'trap' && kind !== 'monster') return amt;
    if (mods.dfHounds && h.crystal && (kind === 'monster' || MONSTERS[attr])) h.dfMarkUntil = fl.time + 4;
    if (mods.dfPortions) amt -= Math.max(0, amt - .18 * h.max) * Math.min(.9, mods.dfPortions);
    let reduction = 0;
    if (mods.dfThread && h.hp < .35 * h.max) reduction += mods.dfThread;
    if (mods.dfOpening && h.dfOpeningUntil == null) {
      h.dfOpeningUntil = fl.time + 4;
      reduction += mods.dfOpening;
    }
    if (mods.dfWitness && ydDfTogether(h)) reduction += mods.dfWitness;
    if (mods.dfTruce && panicking(h)) reduction += mods.dfTruce;
    if (mods.dfReturn && h.returning) reduction += mods.dfReturn;
    amt *= 1 - Math.min(.8, reduction);
    if (mods.dfMercy && h.dfGraceUntil == null) {
      // Match damageRaw's shield absorption, including the acid room.
      const acid = h.shield > 0 && inB('acid', h.room);
      if (amt - Math.min(h.shield, amt * (acid ? .5 : 1)) >= h.hp) {
        const spare = Math.max(0, h.hp - 1);
        amt = Math.min(h.shield + spare, acid ? 2 * spare : amt);
        h.dfGraceUntil = fl.time + 3;
        floatHero(h, L('Łaska!', 'Mercy!'), '#b8f3e5', 14, -.9);
      }
    }
    return amt;
  }

  function ydDfFear(h, amt, attr, src) {
    if (!(amt > 0)) return amt;
    let bonus = 0, fixed = 0;
    if (mods.dfOmen && !h.dfFirstScare) {
      h.dfFirstScare = true;
      fixed += mods.dfOmen;
    }
    if (mods.dfWhisper && !h.crystal) {
      if (h.fear < .3 * h.courage) bonus += mods.dfWhisper;
      else if (h.fear >= .7 * h.courage) bonus -= Math.min(.65, mods.dfWhisper);
    }
    if (mods.dfRefrain && amt >= .04 * h.courage) {
      h.dfBells = ((h.dfBells || 0) + 1) % 3;
      if (!h.dfBells) fixed += mods.dfRefrain;
    }
    if (mods.dfSilence) {
      if (fl.time - h.dfLastFear >= 6) bonus += mods.dfSilence;
      h.dfLastFear = fl.time;
    }
    if (mods.dfCounterpoint && amt >= .02 * h.courage) {
      const key = attr || src || 'other';
      if (fl.time - h.dfSourceAt <= 3 && key !== h.dfSource) bonus += mods.dfCounterpoint;
      h.dfSource = key;
      h.dfSourceAt = fl.time;
    }
    if (mods.dfAudience && (caged(h) || webbed(h))) bonus += mods.dfAudience;
    if (mods.dfScars && Object.keys(h.trauma).length) bonus += mods.dfScars;
    if (mods.dfVigil && (src === 'alone' || src === 'split')) bonus += mods.dfVigil;
    if (mods.dfLostChoir && !h.lost && fl.heroes.some(o => o.lost && ydDfPresent(o))) bonus += mods.dfLostChoir;
    if (mods.dfRumour && attr && fl.knownTypes?.has(attr)) bonus += mods.dfRumour;
    if (mods.dfOpening && h.dfOpeningUntil > fl.time) bonus += mods.dfOpening;
    if (mods.dfHounds && h.crystal && h.dfMarkUntil > fl.time && ACTIVE[attr]) bonus += mods.dfHounds;
    if (src === 'dmg' || src === 'roar') {
      if (mods.dfThread && h.hp < .35 * h.max) bonus += 2 * mods.dfThread;
      if (mods.dfSuture && h.dfDot) bonus += 3 * mods.dfSuture;
    }
    amt = amt * (1 + Math.min(1.25, bonus)) + h.courage * Math.min(.45, fixed);
    if (mods.dfDuet && amt >= .05 * h.courage) h.dfDuetUntil = fl.time + 4;
    return amt;
  }

  function ydDfDread(h, pts, fear) {
    if (!(pts > 0)) return pts;
    const age = h.tormentTime || 0;
    let bonus = 0;
    if (mods.dfInterest) bonus += mods.dfInterest * Math.min(4, Math.floor(age / 10));
    if (mods.dfPoise && h.hp >= .3 * h.max && h.hp <= .7 * h.max &&
        h.fear >= .3 * h.courage && h.fear <= .7 * h.courage) bonus += mods.dfPoise;
    if (mods.dfMidnight && age % 12 >= 8) bonus += mods.dfMidnight;
    if (mods.dfOperaGlass && h.dfEncoreUntil > fl.time) bonus += mods.dfOperaGlass;
    if (mods.dfGuilt && h.bond) {
      const partner = bondOf(h);
      if (ydDfPresent(partner) && partner.hp < .5 * partner.max) bonus += mods.dfGuilt;
    }
    if (mods.dfGrudge && (h.nemesis || (h.returning && h.hp < .3 * h.max))) bonus += mods.dfGrudge;
    if (mods.dfLegends) {
      if (fl.dfLegends == null) fl.dfLegends = Math.min(3, (run.next || []).filter(e => e.returning).length);
      bonus += mods.dfLegends * fl.dfLegends;
    }
    if ((mods.dfFootfall || mods.dfAmbush) && fl.rooms[h.room]?.kind === 'hall') {
      if (h.alone) bonus += mods.dfFootfall;
      if (mods.dfAmbush && exiting(h)) bonus += mods.dfAmbush;
    }
    if (fear) {
      if (mods.dfTruce && panicking(h)) bonus += 2 * mods.dfTruce;
      if (mods.dfReturn && h.returning) bonus += 2 * mods.dfReturn;
      if (mods.dfInk) bonus += mods.dfInk * Math.min(5, Object.keys(h.dmgBy).length);
      if (mods.dfOpera && h.hp >= h.max) bonus += mods.dfOpera;
      if (mods.dfReunion && !h.alone && h.dfReunionUntil > fl.time &&
          fl.heroes.some(o => o !== h && ydDfPresent(o))) bonus += mods.dfReunion;
    } else {
      if (mods.dfWitness && ydDfTogether(h)) bonus += 2 * mods.dfWitness;
      if (mods.dfMute && h.fear < .25 * h.courage) bonus += mods.dfMute;
      if (mods.dfDuet && h.dfDuetUntil > fl.time) {
        bonus += mods.dfDuet;
        h.dfDuetUntil = 0;
      }
    }
    return pts * (1 + Math.min(1, bonus));
  }

  function ydDfHeal(h, fraction) {
    const heal = Math.min(h.max - h.hp, h.max * fraction);
    if (heal <= 0) return;
    h.hp += heal;
    floatHero(h, '+' + Math.round(heal) + L(' PŻ', ' HP'), '#a2f6c2', 13, -.9);
  }
  function ydDfTick(h, dt) {
    if (!(mods.dfDrip || mods.dfIntermission || mods.dfBleak || mods.dfFog ||
        mods.dfOperaGlass || mods.dfReunion || mods.dfGaoler || mods.dfFamiliar)) return;
    if (!ydDfPresent(h)) return;
    if (mods.dfFog && h.lost) h.dfTrailUntil = fl.time + 4;
    if (mods.dfReunion && h.alone) h.dfReunionUntil = fl.time + 5;
    if (mods.dfGaoler && (caged(h) || rooted(h))) h.dfParoleUntil = fl.time + 5;
    if (mods.dfFamiliar && h.returning && h.dfChillUntil == null && h.fear >= .4 * h.courage) h.dfChillUntil = fl.time + 10;
    if (mods.dfOperaGlass && h.hp < .35 * h.max) h.dfEncoreLow = true;
    if (mods.dfDrip) {
      const doses = Math.min(2, Math.floor(((h.tormentTime || 0) + 1e-8) / 12));
      const due = doses - (h.dfDoses || 0);
      if (due > 0) {
        h.dfDoses = doses;
        ydDfHeal(h, due * mods.dfDrip);
      }
    }
    if (mods.dfIntermission && !h.dfPause && !h.crystal && !h.fleeing && h.fear >= .6 * h.courage) {
      h.dfPause = true;
      h.fear -= .2 * h.courage;
      ydDfHeal(h, mods.dfIntermission);
    }
    if (mods.dfBleak && !h.dfLantern) {
      h.dfAloneTime = h.alone && (h.hp < h.max || h.fear > 0) ? (h.dfAloneTime || 0) + dt : 0;
      if (h.dfAloneTime + 1e-8 >= 6) {
        h.dfLantern = true;
        ydDfHeal(h, mods.dfBleak);
        addFear(h, mods.dfBleak * h.courage, null, 'alone');
      }
    }
    if (mods.dfOperaGlass && h.dfEncoreLow && h.dfEncoreUntil == null && h.hp >= .5 * h.max) {
      h.dfEncoreUntil = fl.time + 10;
      floatHero(h, L('Bis!', 'Encore!'), '#ffd270', 14, -1.2);
    }
  }

  function ydDfPace(h) {
    if (!(mods.dfMercy || mods.dfFog || mods.dfGaoler || mods.dfFamiliar ||
        mods.dfChain || mods.dfThorns || mods.dfGold || mods.dfStampede)) return 1;
    let slow = 0;
    if (h.dfGraceUntil > fl.time) slow += mods.dfMercy;
    if (h.lost || h.dfTrailUntil > fl.time) slow += mods.dfFog;
    if (h.dfParoleUntil > fl.time) slow += mods.dfGaoler;
    if (h.dfChillUntil > fl.time) slow += mods.dfFamiliar;
    if (h.crystal && h.fear >= .6 * h.courage) slow += mods.dfChain;
    if (h.fleeing && h.hp < h.max) slow += mods.dfThorns;
    if (h.gold) slow += mods.dfGold * Math.min(4, h.gold);
    if (h.dfBottleneckUntil > fl.time) slow += mods.dfStampede;
    return 1 - Math.min(.45, slow);
  }

  function ydDfFlee(h) {
    if (!(mods.dfStampede || (mods.dfRetell && h.returning)) || !(h.room >= 0)) return;
    for (const o of fl.heroes) {
      if (o === h || !ydDfPresent(o) || o.room !== h.room) continue;
      if (mods.dfStampede) o.dfBottleneckUntil = fl.time + 4;
      if (mods.dfRetell && h.returning) addFear(o, Math.min(.45, mods.dfRetell) * o.courage, null, 'screams');
    }
  }
