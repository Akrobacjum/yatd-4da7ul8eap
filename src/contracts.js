  // Daily and weekly contracts share an objective but have separate targets.
  // Read only wave-end facts. Do not rely on a future card draw, a particular
  // combat mode, the active save's permits or a proposal in the research tree.
  function ydExtraContracts() {
    const rows = [];
    function add(id, projects, daily, weekly, reward, count, name, desc, minWave = 1) {
      const need = projects ? projects.split(' ') : [];
      const eligible = (p, demo) => (!demo || minWave <= 5) &&
        (p.bestWave || 0) >= minWave - 1 && need.every(t => {   // 'ogre:3' asks for the element with its level III unlocked
          const [id, level] = t.split(':');
          return p.owned.includes(id) && (!level || ydRankOf(p, id) >= +level);
        });
      const read = typeof count === 'string' ? s => s[count] : count;
      rows.push([id, name, desc, daily, weekly, reward,
        s => Math.max(0, Math.floor((Number(read(s)) || 0) + 1e-8)), eligible]);
    }
    const held = test => s => !ydDefeated() && test(s);
    const heroes = test => () => (fl.heroes || []).filter(test).length;
    const living = t => [...fl.items?.values() || []].some(it =>
      it.type === t && !it.temp && !it.down && it.hp > 0);
    const visited = (key, value) => (fl.rooms || []).some(r => r.visited && r[key] === value);
    const hits = t => fl.byType?.[t]?.hits || 0;
    const hurt = t => (fl.byType?.[t]?.dmg || 0) + (fl.byType?.[t]?.passiveDmg || 0);
    const fear = t => fl.byType?.[t]?.fear || 0;

    // Starter board. A second of torment is per hero and comes from the
    // simulation clock. Time spent both hurt and afraid counts only once.
    add('hours', '', 120, 4200, 3,
      () => (fl.heroes || []).reduce((n,h) => n + (h.tormentTime || 0), 0),
      L('Roboczogodziny','Billable hours'),
      L('Zbieraj sekundy, które bohaterowie spędzają ranni lub przestraszeni.',
        'Accumulate seconds heroes spend wounded or afraid.'));
    add('patience', '', 3, 65, 4, heroes(h => h.tormentTime >= 30 - 1e-8),
      L('Długa wizyta','A long visit'),
      L('Utrzymaj bohaterów w stanie zranienia lub strachu przez co najmniej 30 s na osobę.',
        'Keep heroes wounded or afraid for at least 30 s each.'));
    add('interest', '', 16, 285, 4, 'tormentG',
      L('Odsetki od bólu','Interest on pain'),
      L('Zbieraj premię do Grozy za dalsze rany i strach u cierpiących bohaterów.',
        'Earn bonus Dread from further wounds and scares after prolonged suffering.'));
    add('twins', '', 2, 26, 4, held(s => s.tormented >= 2),
      L('Pokój dwuosobowy','Double occupancy'),
      L('Obroń fale, w których co najmniej 2 bohaterów cierpiało po 15 s.',
        'Hold waves in which at least 2 heroes spent 15 s each wounded or afraid.'));
    add('witness', '', 2, 18, 4, heroes(h => !h.dead && h.fled && h.tormentTime >= 15 - 1e-8),
      L('Na pamiątkę','A souvenir'),
      L('Niech bohaterowie wyjdą żywi po co najmniej 15 s cierpienia.',
        'Let heroes leave alive after at least 15 s wounded or afraid.'));
    add('scar', '', 2, 9, 4, heroes(h => !h.dead && h.fled && h.hp < h.max / 2),
      L('Blizny zostają','Scars remain'),
      L('Niech bohaterowie wyjdą żywi z mniej niż połową PŻ.',
        'Let heroes leave alive with less than half their HP.'));
    add('panic', '', 4, 32, 3, 'panics',
      L('Zimny pot','Cold sweat'),
      L('Wywołuj panikę u bohaterów.', 'Send heroes into a panic.'));
    add('flight', '', 3, 17, 4, 'scared',
      L('Drzwi są tam','There’s the door'),
      L('Przegoń bohaterów strachem aż do wyjścia.', 'Scare heroes all the way out of the dungeon.'));
    add('solitude', '', 20, 110, 4, 'loneTime',
      L('Gdzie są wszyscy?','Where is everybody?'),
      L('Zbieraj sekundy osamotnienia bohaterów.', 'Accumulate seconds heroes spend alone.'));
    add('mercy', 'portrait', 1, 12, 5, held(s => !s.kills && s.scared > 0),
      L('Miękkie serce','Soft spot'),
      L('Obroń fale bez zabójstw, płosząc co najmniej jednego bohatera.',
        'Hold waves with no kills and at least one hero scared away.'));
    add('refill', '', 1, 18, 5, held(s => fl.hunger?.fedWave && s.tormented >= 2),
      L('Wolne gotowanie','Slow cooking'),
      L('Nakarm Gloomheart bez rezerwy i obroń falę. Niech dwóch bohaterów cierpi po 15 s.',
        'Feed the Gloomheart without reserves and hold the wave with 2 heroes suffering for 15 s each.'));
    add('reclaim', '', 1, 6, 5, 'crystalSaved',
      L('Wróć do mnie','Come back to me'),
      L('Odzyskaj Gloomheart z rąk bohaterów.', 'Recover the Gloomheart from the heroes.'));
    add('depth', '', 2, 21, 4, held(s => s.roomsVisited >= 3),
      L('Oprowadzanie','Guided tour'),
      L('Obroń fale, w których bohaterowie odwiedzili co najmniej 3 pokoje.',
        'Hold waves in which heroes visited at least 3 rooms.'));
    add('baited', 'loot', 4, 70, 3, 'loot',
      L('Drobne na drogę','Pocket change'),
      L('Skłoń bohaterów do zbierania łupów.', 'Get heroes to collect loot.'));
    add('toll', 'loot', 2, 19, 4, held(s => s.loot > 0 && s.tormented > 0),
      L('Opłata za wstęp','Entry fee'),
      L('Obroń fale, w których drużyna zebrała łup i ktoś cierpiał przez 15 s.',
        'Hold waves with loot collected and at least one hero suffering for 15 s.'));
    add('crossfire', 'spikes arrows', 2, 28, 3, () => hits('spikes') > 0 && hits('arrows') > 0,
      L('Z góry i z dołu','High and low'),
      L('Trafiaj kolcami i strzałami w tej samej fali.', 'Land hits with both spikes and arrows in the same wave.'));
    add('winding', 'goblin spikes', 3, 24, 4, 'goblinAssists',
      L('Złota rączka','Handyman'),
      L('Niech gobliny nakręcają sąsiednie pułapki, np. kolce.',
        'Have goblins wind adjacent traps such as spikes.'));
    add('frontline', 'goblin', 1, 6, 4, held(s => hurt('goblin') > 0 && !s.monstersLost),
      L('Bez strat','No casualties'),
      L('Obroń fale bez straty potworów. Gobliny muszą zadać obrażenia.',
        'Hold waves without losing a monster and deal damage with goblins.'));
    add('duet', 'goblin arrows', 2, 17, 3, () => hurt('goblin') > 0 && hits('arrows') > 0,
      L('Zasłona ogniowa','Covering fire'),
      L('W tej samej fali zrań bohaterów goblinem i traf strzałami.',
        'Deal goblin damage and land arrow trap hits in the same wave.'));
    add('rhythm', 'spikes arrows', 1, 28, 4, s => s.maxCombo >= 3 && s.tormented > 0,
      L('Odpowiednie tempo','Set the pace'),
      L('Połącz combo ×3 z co najmniej 15 s cierpienia bohatera w tej samej fali.',
        'Reach a ×3 combo and make a hero suffer for at least 15 s in the same wave.'));
    add('dread', '', 2, 28, 4, held(s => s.fearDealt >= 100),
      L('Wieczór grozy','Fright night'),
      L('Obroń fale. W każdej wywołaj co najmniej 100 pkt strachu.', 'Hold waves with at least 100 fear inflicted in each.'));
    add('mixed', 'spikes', 2, 28, 3, s => hurt('spikes') >= 40 && s.fearDealt >= 40,
      L('Ból i strach','Pain and fear'),
      L('W jednej fali zadaj kolcami 40 obrażeń i wywołaj 40 pkt strachu z dowolnego źródła.',
        'In one wave deal 40 spike damage and inflict 40 fear from any source.'));
    add('fifth_wave', '', 1, 5, 6, held(() => run.wave === 5),
      L('Wizyta czempiona','The champion calls'),
      L('Obroń piątą falę.', 'Hold the fifth wave.'), 5);
    add('resolute', '', 1, 6, 6, held(s => run.wave >= 7 && s.tormented >= 3),
      L('Stała klientela','Regular customers'),
      L('Obroń falę 7. lub dalszą. Niech trzech bohaterów cierpi po 15 s.',
        'Hold wave 7 or later with 3 heroes suffering for 15 s each.'), 7);

    // Projects are explicit, even when a normal purchase path would imply
    // another permit. Imported profiles can own just a branch's final item.
    function strike(type, d, w, name, desc) {
      add('hit_' + type, type, d, w, 3, () => hits(type), name, desc);
    }
    strike('web', 5, 140, L('Lepki korytarz','Sticky corridor'),
      L('Łap bohaterów w sieci.', 'Catch heroes in webs.'));
    strike('snare', 3, 65, L('Krok za daleko','One step too far'),
      L('Łap bohaterów we wnyki.', 'Catch heroes in snares.'));
    strike('pendulum', 4, 135, L('Tik, tak','Tick, tock'),
      L('Trafiaj bohaterów wahadłami.', 'Hit heroes with pendulums.'));
    strike('fire', 6, 125, L('Stopnie gorączki','Fever pitch'),
      L('Trafiaj bohaterów pułapkami ogniowymi.', 'Hit heroes with fire traps.'));
    strike('powder', 3, 34, L('Zapalnik','Short fuse'),
      L('Trafiaj bohaterów wybuchem prochu.', 'Catch heroes in gunpowder blasts.'));
    strike('flood', 6, 100, L('Mokre buty','Wet boots'),
      L('Zmocz bohaterów zalewnią.', 'Drench heroes with floodgates.'));
    strike('miasma', 4, 90, L('Bez oddechu','Out of breath'),
      L('Trafiaj bohaterów wyziewami przy uruchomieniu pułapki.',
        'Catch heroes in the initial burst of miasma.'));
    strike('tar', 3, 46, L('Lepka kąpiel','Sticky bath'),
      L('Oblewaj bohaterów smołą z kotła.', 'Douse heroes with tar from a cauldron.'));
    strike('bolt', 4, 130, L('Grzmot pod ziemią','Underground thunder'),
      L('Trafiaj bohaterów runą piorunów.', 'Hit heroes with lightning runes.'));
    strike('mimic', 3, 32, L('Skrzynia z zębami','A chest with teeth'),
      L('Ugryź bohaterów mimikami.', 'Have mimics bite heroes.'));
    strike('falsedoor', 2, 27, L('Tędy proszę','Right this way'),
      L('Nabierz bohaterów na fałszywe przejścia.', 'Fool heroes with false passages.'));
    strike('musicbox', 4, 65, L('Dobranocka','Bedtime tune'),
      L('Niech bohaterowie usłyszą melodię pozytywki.', 'Catch heroes in the music box melody.'));
    strike('coffin', 3, 55, L('Przeciąg w trumnie','A draft in the coffin'),
      L('Przestrasz bohaterów otwarciem trumny.', 'Scare heroes with opening coffins.'));
    add('below', 'trapdoor', 2, 34, 4, 'falls',
      L('Bez schodów','Skip the stairs'),
      L('Spuść bohaterów przez zapadnie.', 'Drop heroes through trapdoors.'));
    add('locked', 'cage', 2, 20, 4, 'cages',
      L('Areszt domowy','House arrest'),
      L('Schwytaj bohaterów w klatki.', 'Trap heroes in cages.'));
    add('division', 'gate', 1, 8, 4, 'gateSplits',
      L('Po dwóch stronach','Opposite sides'),
      L('Rozdziel drużynę za pomocą kraty.', 'Split the party with a portcullis.'));
    add('snack', 'bait', 2, 28, 4, 'baits',
      L('Darmowa próbka','Free sample'),
      L('Skłoń bohaterów do połknięcia przynęty.', 'Get heroes to take the bait.'));
    add('curse', 'lcursed', 2, 15, 4, 'cursed',
      L('Z drobnym haczykiem','One small catch'),
      L('Sprowadź klątwę na bohaterów przeklętym łupem.', 'Curse heroes with cursed loot.'));
    add('caltrops', 'sapper', 3, 55, 4, 'caltrops',
      L('Rozsypane kłopoty','Scattered trouble'),
      L('Niech bohaterowie wpadną w pułapki rozrzucone przez goblina sapera.',
        'Have heroes trigger traps scattered by goblin sappers.'));

    function scare(type, d, w, name, desc) {
      add('fear_' + type, type, d, w, 3, () => fear(type), name, desc);
    }
    scare('portrait', 75, 2500, L('Rodzina patrzy','Family portrait'),
      L('Wywołuj strach portretami.', 'Inflict fear with portraits.'));
    scare('eyes', 50, 2350, L('Bez mrugnięcia','Unblinking'),
      L('Wywołuj strach oczami.', 'Inflict fear with eyes.'));
    scare('mirror', 65, 2650, L('Drugie oblicze','Second face'),
      L('Wywołuj strach lustrami.', 'Inflict fear with mirrors.'));
    scare('creak', 60, 1750, L('Brak smaru','Out of oil'),
      L('Wywołuj strach skrzypiącymi zawiasami.', 'Inflict fear with creaking hinges.'));
    scare('ghost', 75, 1950, L('Powiew chłodu','A cold draft'),
      L('Wywołuj strach duchami.', 'Inflict fear with ghosts.'));
    scare('shade', 60, 1550, L('Krok za tobą','One step behind'),
      L('Wywołuj strach cieniami.', 'Inflict fear with shades.'));
    scare('siren', 40, 1000, L('Głos otchłani','Voice of the abyss'),
      L('Wywołuj strach kusicielkami.', 'Inflict fear with temptresses.'));
    add('rattle', 'bones', 70, 1600, 3, () => fear('bones') + fear('rattle'),
      L('Koncert kości','Bone concerto'),
      L('Wywołuj strach kośćmi.', 'Inflict fear with bones.'));
    add('knell', 'bell', 2, 14, 4, 'bellTolls',
      L('Ostatni dźwięk','Final note'),
      L('Niech dzwon żałobny zabrzmi po śmierci bohatera.',
        'Have a funeral bell toll when a hero dies.'));
    add('melody', 'musicbox:3 upgrade', 1, 6, 5, 'lullNaps',
      L('Słodkich snów','Sweet dreams'),
      L('Uśpij rannych bohaterów ulepszoną pozytywką.', 'Put wounded heroes to sleep with an upgraded music box.'));

    add('intercept', 'ogre goblin', 45, 450, 4, 'ogreGuard',
      L('Żywa tarcza','Living shield'),
      L('Niech ogry przejmują obrażenia za rannych sojuszników.', 'Have ogres intercept damage for wounded allies.'));
    add('throw', 'ogre:3 upgrade', 1, 10, 5, 'ogreThrows',
      L('Lot bez biletu','No boarding pass'),
      L('Rzucaj bohaterami dzięki ulepszeniu ogra.', 'Hurl heroes with an upgraded ogre.'));
    add('medic', 'shaman goblin', 75, 1850, 4, 'shamanHeal',
      L('Dyżur nocny','On call'),
      L('Przywróć potworom PŻ za pomocą szamanów.', 'Restore monster HP with shamans.'));
    add('rebuild', 'skeleton', 2, 22, 4, 'skelUp',
      L('Kość do kości','Bone by bone'),
      L('Niech powalone szkielety złożą się z powrotem.', 'Have fallen skeletons reassemble.'));
    add('revive', 'lich goblin', 1, 6, 5, 'lichRaise',
      L('Druga zmiana','Second shift'),
      L('Wskrzeszaj potwory liczem w tym samym pokoju.', 'Revive monsters with a lich in their room.'));
    add('pickpocket', 'imp', 1, 18, 4, 'impStole',
      L('Lekkie palce','Light fingers'),
      L('Niech chochliki wykradną przedmioty bohaterom.', 'Have imps steal items from heroes.'));
    add('scatter', 'bats', 2, 16, 4, 'batScatter',
      L('Trzepot skrzydeł','Flutter of wings'),
      L('Spłosz bohaterów atakiem nietoperzy.', 'Spook heroes with a bat attack.'));
    add('volley', 'archer', 85, 2900, 3, () => hurt('archer'),
      L('Pełny kołczan','Full quiver'),
      L('Zadaj obrażenia łucznikami.', 'Deal damage with archers.'));
    add('swarm', 'rats', 70, 1550, 3, () => hurt('rats'),
      L('Głodne pyszczki','Hungry mouths'),
      L('Zadaj obrażenia rojami szczurów.', 'Deal damage with rat swarms.'));
    add('pack', 'hound', 2, 13, 4, s => hurt('hound') > 0 && s.panics > 0,
      L('Na dźwięk wycia','At the sound of howling'),
      L('W tej samej fali wywołaj panikę i zrań bohatera ogarem piekielnym.',
        'Trigger panic and deal hellhound damage in the same wave.'));
    add('banner', 'warlord goblin', 1, 8, 4, held(() => living('warlord') && living('goblin')),
      L('Wierna załoga','Loyal crew'),
      L('Obroń fale z żywym hersztem goblinów i żywym goblinem.',
        'Hold waves with both a goblin warlord and a goblin alive.'));
    add('inferno', 'demon', 1, 9, 4, held(() => hurt('demon') > 0 && fear('demon') > 0),
      L('Z dna otchłani','From the abyss'),
      L('Obroń fale, w których demon otchłani zranił i przestraszył bohaterów.',
        'Hold waves with both damage and fear inflicted by an Abyss Demon.'));
    add('alarm', 'alarmplate', 4, 40, 3, 'alarmPlates',
      L('Czujna posadzka','Watch your step'),
      L('Uruchamiaj płyty alarmowe.', 'Trigger alarm plates.'));
    add('relay', 'alarmplate bellkeeper', 2, 12, 4, 'bellRelays',
      L('Echo alarmu','Echoing alarm'),
      L('Niech dzwonnicy przekażą alarm.', 'Have bell keepers relay alarms.'));
    add('wet_trail', 'tracker flood', 1, 7, 5, 'wetTracks',
      L('Ślady w kałuży','Puddle prints'),
      L('Niech ogary tropiące podejmą mokry trop. Użyj zalewni.',
        'Have tracker hounds pick up wet trails. Try a floodgate.'));
    add('pursuit', 'tracker', 1, 6, 5, 'carrierHunts',
      L('Po zapachu Gloomhearta','Scent of the Gloomheart'),
      L('Wyślij ogara tropiącego w pościg za nosicielem Gloomhearta.',
        'Get a tracker hound to pursue the Gloomheart carrier.'));
    add('lockdown', 'returngate', 1, 6, 4, 'returnGates',
      L('Koniec przepustki','Pass revoked'),
      L('Zatrzaśnij kraty powrotne.', 'Close return gates.'));

    // Give each reaction a complete recipe available in the office.
    function reaction(id, projects, daily, weekly, name, desc) {
      add('react_' + id, projects, daily, weekly, 5, s => s.reactions?.[id], name, desc);
    }
    reaction('shock', 'flood bolt', 2, 35, L('Prąd wody','Electric current'),
      L('Wywołaj Porażenie piorunem na mokrym bohaterze.', 'Trigger Shock with lightning on wet heroes.'));
    reaction('blaze', 'oilslick fire', 2, 21, L('Dolej oliwy','Add fuel'),
      L('Wywołaj Pożar, podpalając olej na bohaterach.', 'Trigger Blaze by igniting oiled heroes.'));
    reaction('steam', 'fire flood', 1, 12, L('Wrzątek','Boiling point'),
      L('Wywołaj Parę, gasząc płonących bohaterów wodą.', 'Trigger Steam by dousing burning heroes.'));
    reaction('frost', 'flood r_ice', 2, 22, L('Zamrożona dostawa','Frozen delivery'),
      L('Wywołaj Szron na mokrych bohaterach w Lodowni.', 'Trigger Frost on wet heroes in the Icehouse.'));
    reaction('seep', 'miasma spikes upgrade', 1, 26, L('Zakażenie','Contamination'),
      L('Wywołaj Jad w ranie. Połącz krwawienie i truciznę, np. ulepszone kolce i wyziewy.',
        'Trigger Seep. Combine bleeding and poison, for example upgraded spikes and miasma.'));
    reaction('detonate', 'miasma fire', 1, 16, L('Mieszanka wybuchowa','Volatile mixture'),
      L('Wywołaj Detonację ogniem na bohaterze z co najmniej 2 stosami trucizny.',
        'Trigger Detonation with fire on a hero with at least 2 poison stacks.'));
    reaction('outbreak', 'zombie ogre', 1, 5, L('Zaraźliwy cios','Contagious blow'),
      L('Wywołaj Rozprysk. Niech ogr uderzy zarażonego obok zdrowego bohatera.',
        'Trigger Outbreak. Have an ogre hit an infected hero near a healthy one.'));
    reaction('spark', 'oilslick bolt', 1, 14, L('Prąd na tłusto','Greased lightning'),
      L('Wywołaj Iskrę piorunem na oblanym bohaterze.', 'Trigger Spark with lightning on oiled heroes.'));
    reaction('webfire', 'web fire', 1, 16, L('Pranie na sucho','Dry cleaning'),
      L('Wywołaj Płonącą sieć ogniem na bohaterze złapanym w sieć.', 'Trigger Burning Web with fire on webbed heroes.'));
    reaction('cornered', 'snare portrait', 1, 18, L('Rozmowa dyscyplinująca','Disciplinary meeting'),
      L('Wywołaj Potrzask. Nastrasz unieruchomionego bohatera, np. portretem obok wnyków.',
        'Trigger Cornered. Scare a rooted hero, for example with a portrait next to a snare.'));
    reaction('frenzy', 'spikes rats upgrade', 1, 10, L('Obiad w biegu','Lunch on the run'),
      L('Wywołaj Szał krwi. Niech bestia ugryzie krwawiącego, np. obok ulepszonych kolców.',
        'Trigger Blood Frenzy. Have a beast bite a bleeding hero, for example near upgraded spikes.'));
    add('temper', 'goblin spikes fire', 1, 8, 5, 'coatedHits',
      L('Ręczna robota','Handcrafted'),
      L('Traf pułapką pokrytą przez goblina żarem lub jadem. Spróbuj połączyć kolce z ogniem.',
        'Hit with a trap coated by a goblin in embers or venom. Try spikes next to fire.'));

    // "Visited" is set on actual room entry, including by fleeing heroes.
    add('slide', 'r_ice', 3, 45, 3, 'slips',
      L('Śliska sprawa','Slippery business'),
      L('Niech bohaterowie poślizgną się w Lodowni.', 'Make heroes slip in the Icehouse.'));
    add('silence', 'r_hush spikes', 2, 20, 4, 'hushUnlearned',
      L('Bez ostrzeżenia','Without warning'),
      L('Uruchom w Głuszy niewykryte pułapki na oczach bohaterów.', 'Fire undetected traps in sight of heroes in a Hush room.'));
    add('mist', 'r_fog', 2, 19, 4, held(s => visited('rt','fog') && s.tormented > 0),
      L('We mgle','Into the fog'),
      L('Obroń fale. Zwab drużynę we Mgłę i dręcz bohatera przez co najmniej 15 s.',
        'Hold waves with a Fog room visited and a hero suffering for at least 15 s.'));
    add('bog', 'r_swamp', 2, 18, 4, held(s => visited('rt','swamp') && s.fearDealt >= 60),
      L('Grząski grunt','Sinking feeling'),
      L('Obroń fale. Zwab drużynę na Bagno i wywołaj łącznie co najmniej 60 pkt strachu.',
        'Hold waves with a Swamp visited and at least 60 fear inflicted in total.'));
    add('den', 'k_goblin goblin', 2, 10, 4, held(() => visited('rk','goblin') && living('goblin')),
      L('Domownicy','At home'),
      L('Obroń fale, w których drużyna weszła do Gobliniej nory i przeżył goblin.',
        'Hold waves in which heroes entered a Goblin Den and a goblin survived.'));
    add('silk', 'k_spider web', 2, 17, 4, held(() => visited('rk','spider') && hits('web') > 0),
      L('Jedwabne ściany','Silk walls'),
      L('Obroń fale. Zwab drużynę do Leża pająków i złap bohatera w sieć.',
        'Hold waves with a Spider Lair visited and a web hit.'));
    add('arsenal', 'k_armory arrows spikes', 1, 16, 4,
      held(() => visited('rk','armory') && hits('arrows') > 0 && hits('spikes') > 0),
      L('Przegląd broni','Arms inspection'),
      L('Obroń fale. Zwab drużynę do Zbrojowni i traf bohaterów kolcami oraz strzałami.',
        'Hold waves with an Armory visited and hits from both spikes and arrows.'));
    add('exhibition', 'k_gallery portrait', 2, 17, 4, held(() => visited('rk','gallery') && fear('portrait') > 0),
      L('Wernisaż','Opening night'),
      L('Obroń fale. Zwab drużynę do Galerii i przestrasz bohatera portretem.',
        'Hold waves with a Gallery visited and fear inflicted by a portrait.'));
    add('burial', 'r_crypt coffin', 1, 14, 4, held(() => visited('rt','crypt') && hits('coffin') > 0),
      L('Wycieczka do krypty','Crypt tour'),
      L('Obroń fale. Zwab drużynę do Krypty i przestrasz bohatera otwarciem trumny.',
        'Hold waves with a Crypt visited and a coffin hit.'));
    add('vault', 'r_vault loot', 2, 16, 4, held(s => visited('rt','vault') && s.loot > 0),
      L('Dzień wypłaty','Payday'),
      L('Obroń fale, w których bohaterowie odwiedzili Sezam i zebrali łup.',
        'Hold waves in which heroes visited a Vault and collected loot.'));
    add('prison', 'k_prison cage', 1, 11, 4, held(s => visited('rk','prison') && s.cages > 0),
      L('Za kratkami','Behind bars'),
      L('Obroń fale. Zwab drużynę do Więzienia i schwytaj bohatera w klatkę.',
        'Hold waves with a Prison visited and a hero caught in a cage.'));
    add('gears', 'r_gears spikes arrows', 2, 19, 4, held(s => visited('rt','gears') && s.maxCombo >= 3),
      L('Wszystko się zazębia','Clockwork'),
      L('Obroń fale. Zwab drużynę do pokoju z Zębatkami i osiągnij combo ×3 lub wyższe.',
        'Hold waves with a Gears room visited and a combo of ×3 or higher.'));
    strike('boulder', 2, 30, L('Uwaga, toczy się','Mind the boulder'),
      L('Trafiaj bohaterów toczącym się głazem.', 'Hit heroes with rolling boulders.'));
    strike('frostbreath', 4, 85, L('Zimny wychów','A chilly reception'),
      L('Trafiaj bohaterów mroźnym oddechem.', 'Catch heroes in frost breath.'));
    strike('junkheap', 3, 45, L('Wiosenne porządki','Spring cleaning'),
      L('Przysypuj bohaterów chwiejną stertą.', 'Bury heroes under wobbly heaps.'));
    add('storm', 'stormjar flood', 1, 12, 4, () => hits('stormjar'),
      L('Burza w słoiku','Storm in a jar'),
      L('Raź mokrych bohaterów słojem piorunów. Użyj zalewni.', 'Strike wet heroes with a storm jar. Try a floodgate.'));
    scare('weepdoll', 40, 950, L('Mamusiu?','Mummy?'),
      L('Wywołuj strach płaczącą lalką.', 'Inflict fear with weeping dolls.'));
    scare('mourner', 40, 950, L('Cudze łzy','Borrowed tears'),
      L('Wywołuj strach płaczką.', 'Inflict fear with mourners.'));
    scare('mara', 50, 1250, L('Nieproszony sen','Uninvited dream'),
      L('Wywołuj strach marą.', 'Inflict fear with maras.'));
    add('lured', 'weepdoll', 2, 28, 4, 'ncLured',
      L('Chodź tu, kochanie','Come here, dear'),
      L('Odciągaj bohaterów od drużyny, np. płaczącą lalką.', 'Lure heroes away from the party, for example with a weeping doll.'));
    add('toll_booth', 'bridgetroll', 1, 14, 4, 'tolls',
      L('Mostowe','Bridge fee'),
      L('Pobieraj myto trolem mostowym.', 'Collect tolls with a bridge troll.'));
    add('gulp', 'jelly', 1, 12, 4, 'swallowed',
      L('Połknięci w całości','Swallowed whole'),
      L('Połykaj bohaterów galaretą.', 'Swallow heroes with a jelly.'));
    add('shove', 'pushfloor spikes', 1, 12, 4, 'ncPushed',
      L('Pan tu nie stał','Back of the queue'),
      L('Wepchnij bohaterów cofającą posadzką w zasięg innej pułapki, np. kolców.', 'Shove heroes into another trap, such as spikes, with a pushback floor.'));
    strike('knobless', 2, 28, L('Wyjście awaryjne','Emergency exit'),
      L('Zatrzaskuj drzwi bez klamki przed uciekinierami.', 'Slam knobless doors on fleeing heroes.'));
    strike('jailer', 3, 45, L('Kontrola kluczy','Key inspection'),
      L('Dosięgaj bohaterów atakiem klucznika.', 'Strike heroes with jailers.'));
    add('smelter', 'slaggolem', 60, 1500, 3, () => hurt('slaggolem'),
      L('Praca przy piecu','Furnace duty'),
      L('Zadaj obrażenia golemami żużlowymi.', 'Deal damage with slag golems.'));
    add('troll_work', 'bridgetroll', 55, 1400, 3, () => hurt('bridgetroll'),
      L('Nerwy z kamienia','Nerves of stone'),
      L('Zadaj obrażenia trolami mostowymi.', 'Deal damage with bridge trolls.'));
    add('skittles', 'boulder', 1, 9, 4, held(() => hits('boulder') >= 2),
      L('Kręgle','Skittles'),
      L('Obroń fale, w których głaz trafi co najmniej 2 razy.', 'Hold waves with at least 2 boulder hits.'));
    add('joint_effort', 'heavychest', 1, 9, 4, 'chests',
      L('Wspólny wysiłek','Joint effort'),
      L('Niech bohaterowie otwierają ciężkie kufry.', 'Have heroes open heavy chests.'));
    add('relocation', 'hoarder loot', 1, 10, 4, 'hoards',
      L('Przeprowadzka','Moving day'),
      L('Niech skarbnicy przenoszą łup do innych pokojów.', 'Have hoarders carry loot to other rooms.'));
    add('directions', 'signpost', 1, 10, 4, 'signposts',
      L('Spór o drogę','A matter of direction'),
      L('Skłócaj drużyny drogowskazem.', 'Start arguments with a signpost.'));
    add('remembrance', 'gravestone', 1, 7, 4, 'graves',
      L('Minuta ciszy','A minute of silence'),
      L('Niech bohaterowie przeczytają nagrobek poległego z wcześniejszej fali.',
        'Have heroes read the gravestone of someone who fell in an earlier wave.'));
    add('bomb_lunch', 'gargoyle', 1, 6, 4, 'bombsEaten',
      L('Podano do stołu','Dinner is served'),
      L('Połykaj bomby bohaterów głodnym gargulcem.', 'Swallow heroes’ bombs with a hungry gargoyle.'));
    add('house_rules', 'gargoyle', 1, 10, 4, held(s => s.fearDealt >= 60 && (fl.rooms || []).some(r => r.visited && inB('gargoyle', r.id))),
      L('Pod czujnym okiem','Under a watchful eye'),
      L('Obroń fale. W każdej zwab bohaterów do pokoju z głodnym gargulcem i wywołaj co najmniej 60 pkt strachu.',
        'Hold waves. In each, lead heroes into a room with a hungry gargoyle and inflict at least 60 fear.'));
    add('blank', 'r_oblivion', 1, 12, 4, 'forgot',
      L('Czarna dziura','A blank page'),
      L('Niech bohaterowie wejdą do pokoju z Zapomnieniem, wyjdą i go zapomną.',
        'Have heroes enter an Oblivion room, leave and forget it.'));
    add('reheat', 'slaggolem fire', 60, 900, 4, 'slagHeal',
      L('Dorzuć do pieca','Stoke the furnace'),
      L('Przywracaj PŻ golemom żużlowym pułapkami ogniowymi.', 'Restore slag golem HP with fire traps.'));
    add('quench', 'slaggolem flood', 1, 9, 4, 'quenched',
      L('Hartowanie w wodzie','Water quench'),
      L('Studź golemy żużlowe zalewnią.', 'Quench slag golems with a floodgate.'));
    add('drafty', 'r_draft weepdoll', 2, 16, 4, held(() => visited('rt','draft') && fear('weepdoll') > 0),
      L('Wieje grozą','An ill wind'),
      L('Obroń fale. Zwab drużynę do pokoju z Przeciągiem i przestrasz bohatera płaczącą lalką.',
        'Hold waves with a Draft room visited and fear inflicted by a weeping doll.'));
    add('sauna', 'r_heat fire', 2, 16, 4, held(() => visited('rt','heat') && hits('fire') > 0),
      L('Łaźnia parowa','Steam room'),
      L('Obroń fale. Zwab drużynę do pokoju ze Skwarem i traf bohatera ogniem.',
        'Hold waves with a Swelter room visited and a fire trap hit.'));
    add('blackout', 'r_dark portrait', 2, 16, 4, held(() => visited('rt','dark') && fear('portrait') > 0),
      L('Awaria świateł','Blackout'),
      L('Obroń fale. Zwab drużynę do pokoju z Mrokiem i przestrasz bohatera portretem.',
        'Hold waves with a Gloom room visited and fear inflicted by a portrait.'));
    add('sentry', 'k_guard jailer', 2, 16, 4, held(() => visited('rk','guard') && hits('jailer') > 0),
      L('Nocna warta','Night watch'),
      L('Obroń fale. Zwab drużynę do Wartowni i dosięgnij bohatera klucznikiem.',
        'Hold waves with a Guardroom visited and a jailer hit.'));
    add('icebound', 'frostbreath flood', 2, 22, 5, s => hits('frostbreath') > 0 && s.reactions?.frost,
      L('Lód pod stopami','Ice underfoot'),
      L('Wywołuj Szron w falach, w których trafi mroźny oddech. Zmocz bohaterów zalewnią.',
        'Trigger Frost in waves with a frost breath hit. Drench heroes with a floodgate.'));
    add('ogre_games', 'k_ogre boulder', 2, 14, 4, held(() => visited('rk','ogre') && hits('boulder') > 0),
      L('Ogrze igrzyska','Ogre games'),
      L('Obroń fale. Zwab drużynę do Jaskini ogra i traf bohatera głazem.',
        'Hold waves with an Ogre Cave visited and a boulder hit.'));
    add('tidy_up', 'k_junk junkheap', 2, 14, 4, held(() => visited('rk','junk') && hits('junkheap') > 0),
      L('Kiedyś się przyda','It might come in handy'),
      L('Obroń fale. Zwab drużynę do Graciarni i przysyp bohatera chwiejną stertą.',
        'Hold waves with a Junk Room visited and a wobbly heap hit.'));
    // Credited by daily.js when the scored attempt ends.
    add('challenge', '', 1, 4, 5, () => 0,
      L('Wyzwanie dnia','Daily challenge'), L('Ukończ liczone podejście w wyzwaniu dnia.', 'Finish a scored attempt of the daily challenge.'), 6);
    add('omen_wave', '', 1, 4, 4, held(() => !!OMENS[run.omens?.[run.wave]]),
      L('Pod złym znakiem','Under a bad sign'), L('Obroń fale z omenem.','Hold waves under an omen.'), 3);
    add('boss_hunt', '', 1, 4, 5, () => fl.careerScene?.boss,
      L('Polowanie na bossa','Boss hunt'), L('Zabij bossów, którzy prowadzą drużyny.','Kill the bosses who lead the parties.'), 5);
    add('cell_block', 'jailer cage', 1, 12, 4, held(s => s.cages > 0 && hits('jailer') > 0),
      L('Oddział zamknięty','Cell block'),
      L('Obroń fale. Złap bohatera w klatkę i dosięgnij kogoś klucznikiem.',
        'Hold waves with a caged hero and a jailer hit.'));
    return rows;
  }
