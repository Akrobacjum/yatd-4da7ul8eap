  // Keep the first-visit form separate from the per-release notes. Both
  // markers are local, so a save imported from another device cannot dismiss
  // this installation's notes or change its reporting preferences.
  const ydNoticeVersion='0.38.2';
  const ydNewsKey='yatd-news-v1'+(window.YD.demo?'-demo':'');
  const ydGameName='Gloomheart: Dungeon Roguelike';
  // One series for players, saves and signed updates: Beta from 0.29, then
  // 1.0.0. Releases up to 1.36.0 were numbered 1.x (and v1 to v15 before
  // that). Their archive files and the markers they left keep those numbers.
  function ydModernVersion(id){
    if(id==='1.0')return '0.1.0';
    if(id==='1.01')return '0.1.1';
    const old=id.match(/^1\.(\d\d)(?:\.(\d+))?$/);
    return old?'0.'+(+old[1])+'.'+(+(old[2]||0)):id;
  }
  function ydVersionName(version){
    const text=String(version).trim(),id=ydModernVersion(text.split(/\s+/).pop());
    if(/^v/i.test(id)){
      const order=ydFirstVersions.indexOf(id.toLowerCase());
      return order<0?id:'Pre-Alpha 0.0.'+(order+1);
    }
    const [major,minor]=id.split('.').map(Number);
    const stage=major?'':!minor?'Pre-Alpha ':minor<29?'Alpha ':'Beta ';
    return (/^demo/i.test(text)?'Demo   /   ':'')+stage+id;
  }
  const ydFirstVersions='v1 v2 v2.1 v2.2 v3 v4 v4.1 v4.2 v4.3 v4.4 v5 v5.1 v5.1a v5.2 v5.3 v5.4 v5.5 v6 v6.1 v7 v8 v9 v10 v11 v12 v12.1 v13 v14 v14.1 v15 v15.1 v15.2'.split(' ');
  // Raise this only when a release adds notes, so a patch stays silent.
  const ydNotesVersion='0.38.2';
  function ydNotesSeen(){
    try{return [ydNoticeVersion,ydNotesVersion].includes(localStorage.getItem(ydNewsKey))}catch(_){return false}
  }
  const ydNewerVersion=(a,b)=>{
    const x=a.split('.').map(Number),y=b.split('.').map(Number);
    for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];
    return false;
  };
  // The last version this device is known to have played, read before the
  // welcome screen can raise its own marker. Empty when there is no record:
  // a new installation, also one that has just loaded a cloud save. Loading
  // leaves the current version in the notice marker, so that proves nothing.
  let ydPlayedPreview=false;
  const ydPlayedVersion=(()=>{
    let last='';
    try{
      for(const key of [ydNewsKey,'yatd-notice-v1'+(window.YD.demo?'-demo':'')]){
        const mark=localStorage.getItem(key)||'',v=ydModernVersion(mark);
        // 1.36.0 was the first build of Beta 0.36.0 and held only a part of
        // it, so its players see the notes of the whole release.
        if(mark==='1.36.0')ydPlayedPreview=true;
        else if(mark!==ydNoticeVersion&&/^\d+\.\d+\.\d+$/.test(v)&&(!last||ydNewerVersion(v,last)))last=v;
      }
    }catch(_){}
    return last;
  })();
  // Every note starts with the version that brought it. A player sees what came
  // after their last version, or everything since 0.28 if it is unknown. The
  // changelog lists everything back to the first prototype, one heading for
  // each release; early_notes.js holds the ones before 0.28.
  function ydReleaseNotes(android,since=ydPlayedVersion,all=false){
    const reports=typeof ydPublicTests==='function'&&ydPublicTests();
    const groups=[
      ['Beta 0.38',[
        ['0.38.2','manual',L('Od wyzwania do walki','From challenge to combat'),L('Rywale podchodzą do siebie, a osłona może uratować ich przed pierwszą raną. Przekazanie zapasów wymaga bliskości. Dymki i wspomnienia w biurze łatwiej przeczytać. Wynik fali uwzględnia trwające Combo.','Rivals close the gap and shields can prevent first blood. Sharing supplies requires being close. Speech bubbles and office stories are easier to read. The wave score includes your current combo.')],
        ['0.38.1','gallery',L('Kto ma teraz przerwę?','Who’s on break?'),L('Zajrzyj do świetlicy. Potwory zaglądają tam po drodze, wdają się w rozmowy i wracają na korytarz. Im więcej gatunków odblokujesz, tym różniejsza będzie załoga.','Peek into the common room. Monsters stop by for a chat before heading back out. Unlock more species to meet a wider mix of staff.')],
        ['0.38.0','manual',L('Długi i przysługi','Debts and favours'),L('Bohaterowie pamiętają, kto podał im miksturę, a kto zostawił ich w klatce. W ich kartach znajdziesz plany i powody sporów.','Remember who handed over a potion or left you in a cage? Heroes do. Check their cards for plans and grudges.')],
        ['0.38.0','gallery',L('Po godzinach','Off duty'),L('Potwory odgryzają się bohaterom w walce. Po służbie plotkują o najeździe w biurze.','Monsters trade blows and words with heroes, then swap raid stories at the office.')],
        ['0.38.0','map',L('Rozkazy gildii','Guild orders'),L('Ocaleni składają raporty. Sprawdź w Zwiadzie, kogo gildia przyśle i po co. Podczas kopania możesz znaleźć ukryte miejsce.','Survivors tell tales. Scout the guild’s next move and watch for discoveries as you dig.')],
        ['0.38.0','manual',L('Esencja od razu','Instant Essence'),L('Swoją część Esencji możesz wydać w trakcie Combo. Na końcu serii zobaczysz cały wynik.','Spend your share of Essence while the Combo is active. The full score appears at the end.')],
        ['0.38.0','defense',L('Co ma przy sobie?','What are they carrying?'),L('Na karcie bohatera dotknij przedmiotu przy sylwetce albo w plecaku, żeby sprawdzić, co daje.','Tap an item by the hero or in the pack to see its effects.')],
        ['0.38.0','map',L('Śladami skarbów','Treasure trail'),L('Każdy zebrany skarb daje drużynie 2 s cierpliwości, do 10 s na falę. Na mapie sprawdzisz, gdzie zebrano łupy i co zraniło bohaterów.','Each treasure adds 2 s of party patience, up to 10 s per wave. Check the raid map for pickups and sources of damage.')],
        ['0.38.0','trophy',L('Nowe twarze','New faces'),L('Szlachcic płaci, kucharz karmi, a kronikarz pisze. Zajrzyj do Kroniki w szczegółach fali.','The noble pays, the cook feeds and the chronicler writes. Open the Chronicle in wave details.')],
      ]],
      ['Beta 0.37',[
        ['0.37.3','map',L('Porady po fali','Wave advice'),L('Po fali zobaczysz pełną podpowiedź. W Bilansie znajdziesz więcej porad, a na mapie najazdu sprawdzisz trasy i losy bohaterów.','The wave summary shows a full tip. Open the ledger for more tips or check the raid map for hero routes and outcomes.')],
        ['0.37.2','map',L('Podsumowanie fali','Wave summary'),L('Wrócił układ sprzed 0.37. Stuknij ilustrację, żeby otworzyć mapę najazdu. Pełną poradę znajdziesz w szczegółach.','The pre-0.37 layout returns. Tap the illustration to open the raid map. See Details for the full tip.')],
        ...(window.YD.demo?[]:[['0.37.2','trophy',L('Seria w wyzwaniu dnia','Daily challenge streak'),L('Znak serii zobaczysz przy nicku, w profilu i na liście znajomych. Trening po północy nie zużywa nowej próby.','Look for the streak badge by your name, in your profile and on your friends list. Practice after midnight keeps your scored attempt available.')]]),
        ['0.37.2','hammer',L('Zapisy i rozliczenia','Saves and scoring'),L('Gra pamięta postawione i ulepszone obiekty po wczytaniu. Cofnięte ulepszenia nie liczą się do zleceń.','Resuming a game keeps the build and upgrade counts. Undone upgrades no longer count towards contracts.')],
        ['0.37.1','map',L('Mapa najazdu działa płynniej','Raid map runs smoother'),L('Przyciski bohaterów na dole chowają teraz trasę, znaki i kolorowe plamy tej postaci. Esencja jest czerwona, a obrażenia żółte.','The hero buttons at the bottom now hide the route, the marks and the coloured clouds of that hero. Essence is red and damage is yellow.')],
        ['0.37.1','manual',L('Szczegóły runu po staremu','Run details as before'),L('Ekran wrócił do wyglądu sprzed 0.37, a dane dodane w 0.37 zostały.','The screen looks as it did before 0.37 and keeps the data added in 0.37.')],
        ['0.37.1','gallery',L('Sala pamięci w Gabinecie','Memory hall in the Study'),L('Gabinet jest większy i mieści z przodu pięć gablot z pamiątkami. Osobna sala zniknęła.','The Study is larger and holds the five memory cases at the front. The separate hall is gone.')],
        ...(window.YD.demo?[]:[['0.37.1','trophy',L('Wyzwanie dnia w chmurze','Daily challenge in the cloud'),L('Podejście w toku, wynik i seria przechodzą na drugie urządzenie. Zaktualizuj grę na każdym z nich.','Your attempt in progress, score and streak move to your other device. Update the game on each of them.')]]),
        ['0.37.1','hammer',L('Poprawki wyglądu','Visual fixes'),L('Karty „Znak na niebie” i „Almanach mechanika” mają ilustracje, a opisy i przyciski w biurze mieszczą się na swoich miejscach.','The cards Sign in the Sky and Mechanic’s Almanac have their pictures, and office texts and buttons keep to their places.')],
        ['0.37.0','map',L('Mapa najazdu i porady','Raid map and advice'),L('Podsumowanie fali pokazuje na mapie lochu, którędy szli bohaterowie, co zadziałało i gdzie wędrował Gloomheart. Po porażce dostaniesz porady dopasowane do tego, co się stało.','The wave summary shows on the dungeon map where the heroes went, what worked and where the Gloomheart wandered. After a defeat you get advice that fits what happened.')],
        ['0.37.0','chase',L('Nowi mistrzowie i finał','New champions and a new finale'),L('Komornik gildii, Pogromczyni i Burzyciel przychodzą na zmianę z Czempionem, a w finale może czekać Były Overlord. Każdy ma zdolność i słaby punkt.','The Guild Bailiff, the Beast Tamer and the Wallbreaker take turns with the Champion, and a Former Overlord may wait in the finale. Each has an ability and a weak spot.')],
        ['0.37.0','play',L('Gra bez końca','Endless play'),L('Po wygranej co 5 fal wybierasz jeden z trzech Paktów „Progu głębi”. Doszły trzy rangi powyżej Legendy, 10 omenów i gałąź „Gildia” w drzewku rozwoju.','After a victory you pick one of three Pacts of the Threshold of the Deep every 5 waves. There are three new ranks above Legend, 10 omens and a Guild branch in the research tree.')],
        ...(window.YD.demo?[]:[['0.37.0','trophy',L('Wyzwanie dnia','Daily challenge'),L('Codziennie nowy loch, taki sam dla wszystkich. Pierwsza próba daje wynik i Korony za obronione fale, następne są treningiem.','A new dungeon every day, the same for everyone. The first attempt gives a score and Crowns for the waves you hold, the next ones are training.')]]),
        ['0.37.0','gallery',L('Sala pamięci','Memory hall'),L('Pięć gablot w biurze pamięta między innymi zabitych bossów, złodzieja z Gloomheartem i najlepszego potwora, który stoi tam jako figurka. Zapisuje rozgrywki od tej wersji.','Five display cases in the office remember, among others, the bosses you killed, the thief with the Gloomheart and your best monster, which stands there as a figurine. They record runs from this version on.')],
        ['0.37.0','deck',L('Karty łatwiej ocenić','Cards are easier to judge'),L('Znak na karcie pokazuje jej motyw, licznik nad talią - motywy w talii, a okno karty wyjaśnia, czy pasuje do lochu. Karty komnat trafiają się dopiero, gdy masz taką komnatę. Doszło 20 kart.','A sign on each card shows its theme, a counter above the deck shows the themes in it, and the card window explains whether it fits your dungeon. Chamber cards are offered only once you have that chamber. There are 20 new cards.')],
        ['0.37.0','traps',L('Wyrównane pułapki','Evened-out traps'),L('Najsłabsze są mocniejsze, Wahadło i Wyziewy słabsze, a ceny w Esencji i Koronach odpowiadają sile. Proch nie niszczy już mebla i wybucha dwa razy na falę.','The weakest are stronger, Pendulum and Miasma weaker, and prices in Essence and Crowns match their strength. Gunpowder no longer destroys the furniture and explodes twice a wave.')],
        ['0.37.0','combos',L('Nowe reakcje','New reactions'),L('Iskra, Płonąca sieć, Potrzask i Szał krwi. Wszystkie reakcje są mocniejsze, a przy stawianiu widać, co z czym zadziała w pokoju.','Spark, Burning Web, Cornered and Blood Frenzy. All reactions are stronger, and while placing you see what works together in the room.')],
        ['0.37.0','gallery',L('Głodny gargulec','Hungry Gargoyle'),L('Połyka bomby rzucone w jego pokoju i odpluwa je w rzucającego. Rozbrojony Wabik chroni do końca fali pozostałe pułapki w pokoju.','It swallows bombs thrown in its room and spits them back at the thrower. A disarmed Decoy protects the other traps in its room until the wave ends.')],
        ['0.37.0','heart',L('Danina po fali','The Tithe after the wave'),L('Gloomheart pobiera ją raz, po fali, i tylko z nadwyżki. Poziomy serca też przychodzą po fali.','The Gloomheart takes it once, after the wave, and only from the surplus. Heart levels come after the wave as well.')],
        ['0.37.0','defense',L('Półpierścienie','Half rings'),L('Pierścienie postaci i pułapek leżą od strony kamery i już nie drżą. Tabliczka z poziomem wisi pod nimi.','The rings of figures and traps lie on the camera’s side and no longer tremble. The level plate hangs below them.')],
        ['0.37.0','jobs',L('Prostsze zlecenia tygodniowe','Simpler weekly contracts'),L('Nie wymagają już postępu w kilku rozgrywkach. Liczy się tylko cel.','They no longer need progress in several runs. Only the goal counts.')],
        ['0.37.0','exchange',L('Wymiana rubinów i ceny','Ruby exchange and prices'),L('Suwakiem albo przyciskiem „Wszystkie” wybierzesz, ile rubinów zamienić na Korony. Sklep pokazuje ceny w Twojej walucie.','Use the slider or “All” to choose how many rubies to trade for Crowns. The shop shows prices in your currency.')],
        ['0.37.0','lock',L('Prywatność','Privacy'),L('Raporty z gier wysyłasz tylko za swoją zgodą. W ustawieniach usuniesz konto w chmurze, a obraźliwy nick możesz zgłosić. Nemezis to teraz Zawzięty.','Game reports are sent only with your consent. You can delete your cloud account in the settings and report an offensive nickname. The Nemesis is now called Vengeful.')]
      ]],
      ['Beta 0.36',[
        ['0.36.1','defense',L('Pierścienie pod postaciami','Rings under the figures'),L('Zastępują ramki i paski. Biały pokazuje odnowienie potwora albo pracę bohatera, dalej są zdrowie, strach i mana. Tabliczka z przodu, np. lv03, pokazuje poziom bohatera i ma kolor zależny od jego wysokości. Statusy są wokół pierścienia. Bohaterowie rosną razem z przybliżeniem i nie są już mniejsi od zwykłych potworów.','They replace the frames and bars. White shows a monster’s cooldown or a hero’s work, then come health, fear and mana. A plate in front, such as lv03, shows a hero’s level and is coloured by its height. The statuses are around the ring. Heroes grow with the zoom and are no longer smaller than ordinary monsters.')],
        ['0.36.1','map',L('Tabliczki w korytarzach','Corridor signs'),L('Mnożnik i liczbę miejsc korytarza przeczytasz na szczycie jego ściany, tak jak w pokojach. Zwykły pokój też jest podpisany.','Read a corridor’s multiplier and number of places on top of its wall, as in rooms. A plain room has its caption too.')],
        ['0.36.1','map',L('Ukryte przejście','Secret Passage'),L('Ma nową grafikę: ścianę z fioletowym okiem. Stuknij ją, żeby ją usunąć albo zasypać korytarz. Potwory znają przejście od początku i chodzą nim swobodnie, a bohaterowie nadal muszą je odkryć.','It has a new look: a wall with a violet eye. Tap it to remove it or fill the corridor in. Monsters know the passage from the start and walk through freely, while heroes still have to find it.')],
        ['0.36.1','hammer',L('Mysz działa jak dotyk','The mouse works like touch'),L('Kliknij postawioną rzecz, żeby ją przenieść, kliknij dwa razy, żeby ulepszyć, przytrzymaj, żeby usunąć. Koszt i zwrot pokazuje podpowiedź po najechaniu. Opisy w pokojach biura mieszczą się teraz także na dużych ekranach.','Click a placed thing to move it, double-click to upgrade, hold to remove. Hover over it to see the cost and refund. Descriptions in the office rooms now fit on large screens too.')],
        ['0.36.1','hammer',L('Kopanie w trakcie fali','Digging during a raid'),L('Zapauzuj najazd, a otworzą się też zakładki Kopanie, Komnaty, Klimat i Obiekty. Pokoje z bohaterami i ich sąsiedztwo są zamknięte, a gdy Gloomheart jest poza komnatą, niczego nie zasypiesz.','Pause a raid and the Dig, Chambers, Climate and Objects tabs open as well. Rooms with heroes and the walls next to them stay closed, and nothing can be filled in while the Gloomheart is out of its chamber.')],
        ['0.36.1','play',L('Płynniejszy obraz','A smoother picture'),L('Najazd z ruchomą kamerą, podzielony ekran i biuro wymagają mniej pracy od urządzenia. Automatyczna grafika zmienia poziom w spokojnej chwili i pamięta go na następny raz.','Raids with a moving camera, the split screen and the office ask less of your device. Automatic graphics changes level at a calm moment and remembers it for next time.')],
        ['0.36.1','traps',L('Równy styl efektów','Effects in one style'),L('Blok tarczą, pułapki i stany bohaterów mają tę samą gęstość pikseli co postacie. Klatka wisi na łańcuchu i spada na bohatera, a sieć, olej i ostrze wahadła mają nowe modele.','Shield blocks, traps and hero states share the pixel size of the figures. The cage hangs on a chain and falls on the hero, and the web, the oil and the pendulum blade have new models.')],
        ['0.36.1','chase',L('Meble stoją na drodze','Furniture gets in the way'),L('Bohaterowie i chodzące potwory obchodzą meble, zamiast przez nie przechodzić.','Heroes and walking monsters go round the furniture instead of through it.')],
        ['0.36.1','eat',L('Więcej Esencji po udanej fali','More Essence after a good wave'),L('Gloomheart zabiera większość nadwyżki dopiero powyżej progu, który rośnie o 5 Esencji co falę: od 50 w fali 1 do 95 w fali 10.','The Gloomheart takes most of the excess only above a limit that grows by 5 Essence each wave, from 50 in wave 1 to 95 in wave 10.')],
        ['0.36.0','heart',L('Nowa nazwa: Gloomheart','A new name: Gloomheart'),L('Tak nazywa się teraz gra i serce, którego bronisz. Zapisy i postępy zostają.','It is the name of the game and of the heart you guard. Saves and progress stay.')],
        ['0.36.0','gallery',L('Nowi mieszkańcy lochu','New dungeon dwellers'),L('26 nowych pułapek, potworów, obiektów i pokojów. Odblokujesz je w drzewie rozwoju.','26 new traps, monsters, objects and rooms. Unlock them in the research tree.')],
        ['0.36.0','deck',L('105 nowych kart','105 new cards'),L('Współgrają z nową zawartością. Runy rodzin mają teraz własny rysunek na każdy poziom.','They work with the new content. Every level of a family rune has its own picture now.')],
        ['0.36.0','jobs',L('Więcej zleceń','More contracts'),L('31 nowych zleceń i 137 zadań kariery związanych z nową zawartością.','31 new contracts and 137 career tasks for the new content.')],
        ['0.36.0','hammer',L('Budowa w trakcie fali','Building during a raid'),L('Zapauzuj najazd, żeby przenosić, ulepszać i usuwać rzeczy w pokojach bez bohaterów. Sterujesz tak samo jak między falami i możesz cofnąć ruch.','Pause a raid to move, upgrade and remove things in rooms without heroes. The controls are the same as between waves, undo included.')],
        ['0.36.0','chase',L('Czytelniejszy najazd','Raids are easier to read'),L('Bohaterowie wchodzą pojedynczo, gdy przejście jest wolne, a do wyjścia ustawiają się w kolejce. Zdrowie i strach zawsze widać pod nimi, a panel drużyny w rogu zniknął.','Heroes enter one by one once the way is clear, and queue at the exit. Health and fear always show under them, and the party panel in the corner is gone.')],
        ['0.36.0','defense',L('Sprawniejsi bohaterowie','Heroes on the move'),L('Nie stoją już bezczynnie i nie krążą między dwoma polami. Stojąc przy Gloomhearcie, od razu zaczynają go wyrywać.','They no longer stand about or pace between two tiles. Next to the Gloomheart they start tearing it free at once.')],
        ['0.36.0','heart',L('Gloomheart na ziemi','The Gloomheart on the floor'),L('Gdy ktoś zagrodzi drogę bohaterowi z Gloomheartem, ten oddaje go towarzyszowi albo kładzie na ziemi i walczy. Po fali Gloomheart wraca do komnaty.','A blocked carrier hands the Gloomheart to a friend or puts it down and fights. After the wave it returns to its chamber.')],
        ['0.36.0','skit',L('Więcej się dzieje','More going on'),L('Bohaterowie częściej się kłócą, zakładają, gubią i mszczą, a potwory częściej im przeszkadzają.','Heroes quarrel, bet, get lost and seek revenge more often, and monsters meddle with them more.')],
        ['0.36.0','gallery',L('Nowe efekty','New effects'),L('Ogień, trucizna, krew, lód i każdy inny status mają własne cząsteczki. Wszystkie efekty, także pochodnie, są teraz w pixel arcie.','Fire, poison, blood, ice and every other status have particles of their own. Every effect is pixel art now, torches included.')],
        ['0.36.0','combos',L('Magia, która świeci','Magic that glows'),L('Czary, ataki i umiejętności bohaterów oraz potworów mają nowe efekty: kule magii, pioruny, płomienie, lód i kręgi na podłodze. Ogień i magia oświetlają pokój i postacie.','Spells, attacks and the abilities of heroes and monsters have new effects: orbs of magic, lightning, flames, ice and circles on the floor. Fire and magic light the room and the figures.')],
        ['0.36.0','eat',L('Trudniejsze najazdy','Harder raids'),L('Od fali 5 bohaterowie są wytrzymalsi, a Gloomheart trudniej nakarmić. Za ukończenie 10 fal dostajesz dodatkowe 10 koron.','From wave 5 heroes are tougher and the Gloomheart is harder to feed. Holding all 10 waves pays 10 extra Crowns.')],
        ['0.36.0','traps',L('Mocniejsze pułapki','Stronger traps'),L('Płyta alarmowa bardziej straszy i spowalnia bohatera. Plama oleju spowalnia dłużej i też straszy.','The Alarm Plate scares heroes more and slows them down. The Oil Slick slows them for longer and scares them too.')],
        ['0.36.0','vault',L('Skarby i ekwipunek w 3D','Treasure and gear in 3D'),L('Leżą w lochu jako bryły w stylu mebli. Monety i relikwie błyszczą.','They lie in the dungeon as solid models, like the furniture. Coins and relics glint.')],
        ['0.36.0','gallery',L('Faktury i zabrudzenia','Grain and dirt'),L('Pułapki, obiekty i meble mają słoje, rdzę i ślady używania.','Traps, objects and furniture show grain, rust and wear.')],
        ['0.36.0','trophy',L('Poziomy za korony','Levels for Crowns'),L('Poziomy II i III pułapek i potworów odblokujesz w drzewie rozwoju. Zachowujesz poziomy wszystkiego, co już masz.','Unlock levels II and III of traps and monsters in the research tree. You keep the levels of everything you already own.')],
        ['0.36.0','traps',L('Porządek w menu budowy','A tidier build menu'),L('Pod zakładkami jest stała belka: na niej leżą podkategorie, a w talii Sklep i Rodziny.','A bar stays under the tabs. It holds the subcategories, and the Shop and Families in the Deck tab.')],
        ['0.36.0','map',L('Nazwy na ścianach','Names on the walls'),L('Nazwa, mnożnik i miejsca pokoju leżą w jednej ramce na szczycie jego ściany.','A room’s name, multiplier and places share one frame on top of its wall.')],
        ['0.36.0','study',L('Ulepszenia pokojów biura','Office room upgrades'),L('Pokoje załogi mają po trzy poziomy drobnych premii. Kuźnia czeka w pokoju Ostrza i bełty, a Jubiler w Łupach i przynętach.','Staff rooms have three levels of small bonuses. The Forge waits in Blades & bolts and the Jeweller in Loot & bait.')],
        ['0.36.0','jobs',L('Zlecenia bez stron','Contracts without pages'),L('Dzienne i tygodniowe mieszczą się na jednym ekranie. Długie listy przewijasz.','Daily and weekly contracts fit on one screen. Long lists scroll.')],
        ['0.36.0','gear',L('Tryby grafiki','Graphics modes'),L('Oszczędny celuje w 30 klatek, Płynny w 60, a w Ręcznym wybierasz stały poziom, od niskiego po ultra. Znajdziesz je w ustawieniach.','Saver aims for 30 frames, Smooth for 60, and Manual holds the level you pick, from low to ultra. Find them in Settings.')],
        ['0.36.0','traps',L('Czytelne plotki','Clear rumours'),L('Małe oko oznacza pułapkę, o której wie gildia. Gdy stawiasz lub przenosisz pułapkę, przekreślone oko pokazuje miejsca, gdzie gildia spodziewa się jej na próżno.','A small eye marks a trap the guild knows about. While you place or move a trap, a struck out eye shows where the guild expects one in vain.')],
        ['0.36.0','sleep',L('Spokojny ekran','A calmer screen'),L('Na niskiej grafice liczba Esencji już nie migocze, a krótkie napisy nie znikają od razu. Przyciski w biurze nie drżą przy zmianie zbliżenia, a ekran nie miga przy otwieraniu okien. Za to Złodupiec znajduje czas, by umoczyć pióro w kałamarzu.','On low graphics the Essence number no longer flickers and short messages stay long enough to read. Office buttons no longer shake while you zoom, and opening a window no longer makes the screen blink. The Overlord, meanwhile, finds time to dip the quill.')],
        ['0.36.0','play',L('Gra na komputerze','Playing on a PC'),L('Program na Windows ma instalator i od razu otwiera się na pełnym ekranie.','The Windows app has an installer and opens in full screen.')],
        ...(reports?[['0.36.0','jobs',L('Anonimowe raporty','Anonymous reports'),L('Pomagają poprawiać grę. Gra wysyła je tylko za Twoją zgodą. Zmienisz ją w ustawieniach.','They help improve the game. They are sent only with your consent, which you can change in Settings.')]]:[]),
        ['0.36.0','exchange',L('Podgląd sklepu z rubinami','Ruby shop preview'),L('Obejrzysz sześć zestawów. Zakupy są na razie wyłączone.','Have a look at six packs. Purchases are off for now.')],
        ...(ydCloudEnabled?[['0.36.0','lock',L('Zielony tag','A green tag'),L('Przy wczytywaniu zapisu z chmury tag zmienia kolor na zielony, gdy gra znajdzie gracza.','When you load a cloud save, the tag turns green once the game finds the player.')]]:[]),
        ['0.36.0','archive',L('Lista zmian','Changelog'),L('Otworzysz ją w ustawieniach albo numerem wersji na ekranie startu.','Open it in Settings or with the version number on the title screen.')],
        ['0.36.0','manual',L('Samouczek w nowej kolejności','Tutorial in a new order'),L('Po starcie wybierasz nick albo wczytujesz zapis. Nowi gracze zaczynają w lochu, a biuro poznają po pierwszej wyprawie.','After Start you pick a nickname or load a save. New players begin in the dungeon and meet the office after their first run.')]
      ]],
      ['Beta 0.35',[
        ...(ydCloudEnabled?[
          ['0.35.10','friends',L('Znajomi i zapis w chmurze','Friends and cloud saves'),L('Zaproś gracza po nicku. Tag przeniesie postępy na inne urządzenie.','Invite a player by nickname. A tag moves your progress to another device.')]
        ]:[]),
        ['0.35.7','heart',L('Kradzież Gloomhearta','The Gloomheart can be stolen'),L('Bohaterowie wynoszą bijący Gloomheart. Dopadnij nosiciela przed wyjściem.','Heroes carry off the living Gloomheart. Catch the carrier before the exit.')],
        ['0.35.7','deck',L('352 karty','352 cards'),L('Nowe rodziny kart, dary Gloomhearta i fuzje z własnymi ilustracjami.','New card families, Gloomheart gifts and fusions with their own art.')],
        ['0.35.5','study',L('Profil gracza','Player profile'),L('Poziom konta, portrety i ramki do odblokowania.','Account levels, portraits and frames to unlock.')],
        ['0.35.9','trophy',L('461 zleceń kariery','461 career contracts'),L('Gotowe nagrody odbierzesz jednym przyciskiem.','Claim finished rewards with one button.')],
        ...(android?[['0.35.8','gear',L('Automatyczne aktualizacje','Automatic updates'),L('Aplikacja sama pobiera nowe wersje gry.','The app downloads new versions of the game by itself.')]]:[]),
        ...(reports?[['0.35.9','jobs',L('Raporty i ankieta','Reports and survey'),L('Po pierwszej grze możesz ją ocenić. Raporty wyłączysz w ustawieniach.','You can rate your first run. Turn reports off in Settings.')]]:[])
      ]],
      ['Beta 0.32 - 0.34',[
        ['0.33.0','map',L('25 pomieszczeń biura','25 office rooms'),L('Kupuj sale i oglądaj potwory przy pracy, posiłkach i odpoczynku.','Buy halls and watch monsters work, eat and rest.')],
        ['0.34.1','vault',L('Album i warsztaty','Album and workshops'),L('Odkryte karty i runy trafiają do kolekcji. Korony dają małe, stałe premie.','Discovered cards and runes join your collection. Crowns buy small lasting bonuses.')],
        ['0.34.0','archive',L('Archiwum gry','Game archive'),L('Dawne wersje uruchomisz z ustawień.','Play earlier versions from Settings.')]
      ]],
      ['Beta 0.29 - 0.31',[
        ['0.30.0','study',L('Biuro Złodupca','The Overlord’s office'),L('Między wyprawami wydajesz korony na nowe pułapki, potwory i łupy.','Spend Crowns between runs on new traps, monsters and loot.')],
        ['0.30.0','jobs',L('Zlecenia','Contracts'),L('Cele dzienne, tygodniowe i kariery.','Daily, weekly and career goals.')],
        ['0.29.0','traps',L('Automatyczne pułapki','Automatic traps'),L('Wybierz auto albo ręczne trafianie w złote pole.','Choose auto or time your own hits on the gold.')]
      ]],
      ['Alpha 0.28',[
        ['0.28.0','gear',L('Płynniejsza gra','Smoother play'),L('Loch rysuje się szybciej, a w ustawieniach można wybrać jakość grafiki.','The dungeon draws faster, and Settings let you choose the graphics quality.')],
        ['0.28.1','chase',L('Wolniejszy złodziej','A slower thief'),L('Bohater z łupem z komnaty serca idzie wolniej, więc łatwiej go dogonić.','A hero carrying the prize from the heart chamber walks slower and is easier to catch.')],
        ['0.28.2','deck',L('Droższe nowe oferty','Pricier rerolls'),L('Odświeżenie sklepu kosztuje mniej więcej tyle co zwykła karta, a każde kolejne o 2 więcej.','Rerolling the shop costs about as much as a common card, and 2 more each time.')]
      ]]
    ];
    // Smaller changes of earlier releases. The changelog lists them, the
    // "What's new?" window keeps to the highlights above.
    const smaller=()=>[
      ['0.35.12','hammer',L('Budowa myszą','Building with a mouse'),L('Kliknij postawioną rzecz, żeby ją przenieść lub usunąć. Ctrl+Z cofa zmianę.','Click a placed thing to move or remove it. Ctrl+Z takes a change back.')],
      ['0.35.12','manual',L('Spokojniejsze okna','Steadier windows'),L('Okna zachowują rozmiar, a karty proporcje.','Windows keep their size and cards their proportions.')],
      ['0.35.11','play',L('Aktualizacje bez wychodzenia','Updates without leaving'),L('Aplikacje sprawdzają nowe wydanie przed startem i po powrocie do gry.','The apps look for a new release before the start and when you come back.')],
      ['0.35.8','map',L('Nowy układ biura','A new office layout'),L('30 przejść działa w obie strony, a strzałki zgadzają się z mapą.','30 passages work both ways and the arrows match the map.')],
      ['0.35.8','archive',L('Okno „Co nowego?”','The “What’s new?” window'),L('Po aktualizacji zobaczysz najważniejsze zmiany.','See the main changes after an update.')],
      ['0.35.7','trophy',L('Nagrody do poziomu 50','Rewards up to level 50'),L('Co 5 poziomów konta odblokujesz awatar i ramkę.','Every 5 account levels unlock an avatar and a frame.')],
      ['0.35.7','defense',L('Szyk w głębi lochu','Formations deep down'),L('Osłona drużyny słabnie z każdą odwiedzoną głębiej komnatą.','A party’s cover fades with every deeper room it visits.')],
      ...(ydCloudEnabled?[['0.35.6','archive',L('Zapis z tagiem','Saves with a tag'),L('Opcjonalny zapis przenosi biuro między stroną, Androidem i Windowsem.','An optional save carries your office between the website, Android and Windows.')]]:[]),
      ['0.35.6','play',L('Samouczek dla nowych graczy','A tutorial for new players'),L('Zaczyna się po wpisaniu nicku. Wczytane biuro go pomija.','It starts once you enter a nickname. A loaded office skips it.')],
      ['0.35.6','map',L('Jeden przycisk Wstecz','One Back button'),L('Z komnaty wracasz prosto do planu biura.','It takes you from a chamber straight to the office map.')],
      ['0.35.4','manual',L('Księga lochu','The dungeon codex'),L('Lore i mechaniki gry w jednym miejscu.','Lore and mechanics in one place.')],
      ['0.35.4','jobs',L('Większa kariera','A bigger career'),L('94 nowe serie zleceń po cztery stopnie, zakładki i filtry.','94 new contract series of four steps each, with tabs and filters.')],
      ['0.35.4','gallery',L('Nowe wyglądy postaci','New character designs'),L('Między innymi Złodziej, Chochlik, Kusicielka, Ogr i Demon otchłani.','The Thief, Imp, Siren, Ogre and Abyss Demon among others.')],
      ['0.35.3','chase',L('Pościg za Gloomheartem','Chasing the Gloomheart'),L('Wystrasz nosiciela, zanim dotrze do wyjścia. Odzyskany Gloomheart wraca do komnaty.','Scare the carrier before the exit. A recovered Gloomheart returns to its chamber.')],
      ['0.35.3','defense',L('Drużyna w szyku','Parties in formation'),L('Przy wejściu bohaterowie osłaniają się nawzajem i uczą się powtarzanych ataków.','Heroes cover each other near the entrance and learn repeated attacks.')],
      ['0.35.3','trophy',L('Jeden raport końcowy','One final report'),L('Ilustracja pokazuje, jak skończyła się rozgrywka.','A picture shows how the run ended.')],
      ['0.35.2','heart',L('Jedna kampania','One campaign'),L('Zamiast poziomów trudności wybierasz tylko automatyczne albo ręczne pułapki.','Instead of difficulty levels you only choose automatic or manual traps.')],
      ['0.35.2','combos',L('Przedłużona udręka','Lasting torment'),L('Im dłużej bohater jest ranny lub przestraszony, tym więcej Grozy daje.','The longer a hero stays hurt or scared, the more Dread it gives.')],
      ['0.35.1','gallery',L('Stroje bohaterów','Hero outfits'),L('Wygląd zależy od klasy, ekwipunku i poziomu.','Looks depend on class, gear and level.')],
      ['0.35.1','map',L('Biuro w rzucie lochu','The office in dungeon view'),L('25 komnat z meblami, drzwiami i eksponatami w bryłach.','25 rooms with solid furniture, doors and exhibits.')],
      ['0.35.0','chase',L('Ciała zostają w lochu','Bodies stay in the dungeon'),L('Odkrycie ciała wywołuje strach u bohaterów.','Finding a body frightens the heroes.')],
      ['0.35.0','deck',L('Karty na przeciąganie','Drag your cards'),L('Przeciągasz karty między talią i schowkiem albo na sprzedaż.','Drag cards between the deck and the stash, or to sell them.')],
      ['0.34.1','play',L('Dłuższa muzyka','Longer music'),L('Każda ścieżka trwa około czterech minut.','Every track lasts about four minutes.')],
      ['0.34.0','heart',L('Jedno serce do obrony','One heart to guard'),L('Bronisz jednego serca, a jego głód rozlicza się po każdej fali.','You guard a single heart. Its hunger is settled after every wave.')],
      ['0.33.0','traps',L('Alarmy i pościgi','Alarms and hunts'),L('Płyta alarmowa, Dzwonnik, Ogar tropiący i Krata powrotna.','The Alarm Plate, Bellkeeper, Tracker Hound and Return Gate.')],
      ['0.33.0','deck',L('Kolekcja kart','Card collection'),L('Album zapamiętuje odkryte karty i runy.','The album remembers the cards and runes you discover.')],
      ['0.32.0','map',L('Plan biura','Office map'),L('17 sal połączonych przejściami, po których chodzą potwory.','17 connected halls with monsters walking around.')],
      ['0.32.0','exchange',L('Rubiny','Rubies'),L('Za trzy zlecenia tygodniowe dostajesz rubin, który wymienisz na korony.','Three weekly contracts earn a ruby you can trade for Crowns.')],
      ['0.31.0','study',L('Drzewo rozwoju','Research tree'),L('Odblokowujesz projekty na nowe rozgrywki.','Unlock projects for your next runs.')],
      ['0.31.0','deck',L('Karty w dłoni','Cards in hand'),L('Kupujesz, układasz i sprzedajesz przeciąganiem.','Buy, arrange and sell by dragging.')],
      ['0.31.0','defense',L('Gildia uczy się pułapek','The guild learns traps'),L('Na falach 8-10 powtarzane pułapki działają słabiej.','On waves 8-10 repeated traps lose strength.')]
    ];
    if(all){
      const releases=new Map();
      for(const [version,...note] of [...groups.flatMap(([,rows])=>rows),...smaller(),...ydEarlyNotes()]){
        if(!releases.has(version))releases.set(version,[]);
        releases.get(version).push(note);
      }
      return [...releases].sort(([a],[b])=>ydNewerVersion(a,b)?-1:1).map(([version,rows])=>[ydVersionName(version),rows]);
    }
    const list=groups.map(([name,rows],i)=>[name,rows.filter(row=>since?ydNewerVersion(row[0],since):i<3||!ydPlayedPreview).map(row=>row.slice(1))])
      .filter(([,rows])=>rows.length);
    // Whatever the markers say, the window is never empty.
    return list.length?list:groups.slice(0,1).map(([name,rows])=>[name,rows.map(row=>row.slice(1))]);
  }
  function ydNotesList(groups){
    const body=el('div','yd-news-body');
    groups.forEach(([name,rows])=>{
      const list=el('ul','yd-news-list');
      for(const [icon,label,detail] of rows){
        const item=el('li'),copy=el('div');
        copy.append(el('strong','',label),el('p','',detail));
        item.append(ydPixelIcon(icon),copy);list.append(item);
      }
      body.append(el('h3','yd-news-series',name),list);
    });
    return body;
  }
  // The changelog, from Settings and the version number on the title screen.
  function ydChangelog(opener){
    if($('#yd-changes'))return;
    const sheet=el('dialog','');sheet.id='yd-changes';
    const box=el('section','yd-welcome yd-news'),head=el('header','yd-news-heading');
    const title=el('h2','',L('Lista zmian','Changelog'));
    title.id='yd-changes-title';sheet.setAttribute('aria-labelledby',title.id);
    head.append(el('div','yd-news-version',ydVersionName(ydNoticeVersion)),title);
    const body=ydNotesList(ydReleaseNotes(typeof ydAndroidReports!=='undefined'&&ydAndroidReports,'',true));
    const foot=el('footer','yd-news-actions');
    const done=ydButton(foot,'yd-changes-close',L('Gotowe','Done'),()=>sheet.close(),'yd-major');
    box.append(head,body,foot);sheet.append(box);document.body.append(sheet);
    sheet.addEventListener('close',()=>{
      sheet.remove();
      if(opener?.isConnected)opener.focus({preventScroll:true});
    },{once:true});
    sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});
    sheet.showModal();body.tabIndex=0;ydScroller(body);done.focus({preventScroll:true});
  }
  function ydChangelogSettings(card){
    const link=btn('',L('Lista zmian','Changelog'),L('Co przyniosła każda wersja gry.','What each version of the game brought.'),()=>ydChangelog(link));
    link.id='yd-changelog';link.setAttribute('aria-haspopup','dialog');
    card.append(link);
  }
  function ydNews(card,enter,android){
    const seen=()=>{try{localStorage.setItem(ydNewsKey,ydNoticeVersion)}catch(_){}};
    // Notes are for people who played an earlier version. Everything is new
    // to a first-time player anyway.
    if(ydNewVisitor){seen();return enter()}
    if(ydNotesSeen()){seen();return enter()}
    card.replaceChildren();card.dataset.page='news';card.scrollTop=0;
    const box=el('section','yd-welcome yd-news'),head=el('header','yd-news-heading');
    const title=el('h2','',L('Co nowego?','What’s new?'));
    title.id='yd-news-title';
    box.setAttribute('aria-labelledby',title.id);
    head.append(el('div','yd-news-version',(ydPlayedPreview&&!ydPlayedVersion?'':ydVersionName(ydPlayedVersion||'0.28.0')+' → ')+ydVersionName(ydNotesVersion)),title);
    const body=ydNotesList(ydReleaseNotes(android));
    box.append(head);
    const offer=ydOfferAutoCloud();
    const foot=el('footer','yd-news-actions');
    function start(useCloud){
      if(!box.isConnected)return;
      if(offer)ydChooseCloud(useCloud);
      seen();
      enter();
    }
    if(offer){
      box.classList.add('yd-offer-cloud');
      const info=el('p','yd-cloud-info',L('Chmura zapisuje profil i grę na serwerze. Tag pozwala przenieść postępy na inne urządzenie.',
        'Cloud saves store your profile and game on the server. Use your tag to transfer progress to another device.'));
      info.id='yd-cloud-info';
      const buttons=el('div','yd-save-mode');
      const cloud=ydButton(buttons,'yd-news-cloud',L('Graj z chmurą','Play with cloud saves'),()=>start(true),'yd-major');
      cloud.setAttribute('aria-describedby',info.id);
      ydButton(buttons,'yd-news-go',L('Tylko lokalnie','Local only'),()=>start(false),'yd-minor');
      foot.append(info,buttons);
    }else{
      const go=ydButton(foot,'yd-news-go',L('Do biura','Enter office'),()=>start(false),'yd-major');
      go.prepend(ydPixelIcon('study'));
    }
    box.append(body,foot);
    card.append(box);
    body.tabIndex=0;
    ydScroller(body);
  }
  function ydWelcome(card,enter){
    const android=typeof ydAndroidReports!=='undefined'&&ydAndroidReports;
    let previous='';
    try{previous=localStorage.getItem(ydNoticeKey)}catch(_){}
    const proceed=()=>ydAskConsent(card,()=>ydNews(card,enter,android));
    if(previous)return proceed();
    card.replaceChildren();card.dataset.page='welcome';card.scrollTop=0;
    const box=el('section','yd-welcome'),art=el('canvas'),copy=el('div','welcome-copy');
    box.setAttribute('aria-labelledby','welcome-title');
    art.width=288;art.height=131;art.setAttribute('aria-hidden','true');
    const picture=new Image();
    picture.onload=()=>ydDrawScenePlate(art,picture);
    picture.src='WELCOME_ART_URL';
    const title=el('h2','',L('Witaj w prototypie','Welcome to the'));
    title.id='welcome-title';
    title.append(' ',el('strong','',L('Gloomheart','Gloomheart prototype')));
    const prompt=el('p','welcome-prompt');
    const feedback=el('span','',L('Pomóż mi przetestować loch. Jak długo zdołasz karmić Gloomheart bólem i strachem bohaterów?',
        'Help me test the dungeon. How long can you feed the Gloomheart on the heroes’ pain and fear?'));
    feedback.id='yd-welcome-guide';
    prompt.append(el('strong','',L('Dziękuję za zainteresowanie grą!', 'Thanks for your interest in the game!')),' ',feedback);
    const link=ydBoundTag();
    const choose=ydCloudEnabled&&!link;
    const hint=el('p','welcome-help',L('Cyfry dodajemy automatycznie. Chmura zapisze profil i grę na serwerze.',
      'We add the digits for you. Cloud saves store your profile and game on the server.'));
    hint.id='yd-welcome-guide';
    if(choose){
      box.classList.add('welcome-choice');
      feedback.remove();
      prompt.replaceChildren(prompt.firstElementChild,' ',L('Pomóż mi przetestować loch.','Help me test the dungeon.'));
    }
    const label=el('label','welcome-nick'),nick=ydNickField('yd-welcome-nick',link,choose?hint:feedback),original=nick.value;
    if(link)feedback.textContent=nick.title;
    label.htmlFor=nick.id;
    label.append(el('span','',link?L('Tag zapisu','Save tag'):L('Twój nick','Nickname')),ydNickWithNumber(nick,link));
    const note=el('div','welcome-report'),online=typeof ydPublicTests==='function' && ydPublicTests();
    copy.append(el('div','welcome-version',ydVersionName(ydNoticeVersion)),title,prompt);
    note.append(el('p','',online?L('Gra nie wysyła raportów z rozgrywek bez Twojej zgody.','The game sends no playtest reports without your consent.'):
      L('W tej wersji raporty zostają na urządzeniu. Gra nie wysyła ich do twórcy.','Reports stay on this device. This version does not send them to the creator.')));
    const privacy=ydButton(note,'yd-welcome-privacy',L('Informacja o danych','Data and privacy'),()=>ydDataInfo(privacy),'yd-consent-link');
    privacy.setAttribute('aria-haspopup','dialog');
    const actions=el('div','welcome-actions');
    function next(useCloud){
      if(!box.isConnected||box.dataset.mode==='restore'||$('#yd-cloud-window'))return;
      nick.blur();
      if(!nick.readOnly&&!ydNickAllowed(nick.value)){
        const say=choose?hint:feedback;
        say.textContent=ydNickRefusal();say.classList.add('nick-warning');nick.focus();return;
      }
      if(!nick.readOnly&&nick.value!==original&&!ydUpdateIdentity({nick:nick.value})){
        (choose?hint:feedback).textContent=L('Brak miejsca na zapis na tym urządzeniu.','No space to save on this device.');return;
      }
      if(choose){
        if(useCloud&&ydCloudChoice()==='off'){
          try{localStorage.removeItem(ydCloudChoiceKey)}catch(_){}
        }
        ydChooseCloud(useCloud);
      }
      try{localStorage.setItem(ydNoticeKey,ydNoticeVersion)}catch(_){}
      proceed();
    }
    if(!choose){
      copy.append(label,note,actions);
      if(link){
        const manage=ydButton(actions,'yd-welcome-cloud',L('Zapis w chmurze','Cloud save'),
          ()=>ydOpenCloud(card,ydAlbumOwner(false).identity.nick),'yd-minor');
        manage.setAttribute('aria-haspopup','dialog');
      }
      const go=ydButton(actions,'yd-welcome-go',ydNewVisitor&&ydFirstDungeon?L('Do lochu','Enter dungeon'):ydNotesSeen()?L('Do biura','Enter office'):L('Dalej','Continue'),
        ()=>next(false),'yd-major');
      go.prepend(ydPixelIcon('study'));
    }else{
      const modes=el('div','welcome-modes');
      modes.setAttribute('role','group');
      modes.setAttribute('aria-label',L('Wybór profilu','Choose a profile'));
      const fresh=ydButton(modes,'yd-welcome-new',L('Nowy gracz','New player'),()=>select(false));
      const saved=ydButton(modes,'yd-welcome-cloud',L('Mam już zapis','Load a save'),()=>select(true));
      fresh.prepend(ydPixelIcon('study'));
      saved.prepend(ydPixelIcon('archive'));

      const tagLabel=el('label','welcome-nick'),tag=el('input');
      tagLabel.htmlFor=tag.id='yd-welcome-tag';
      tag.type='text';tag.autocomplete='off';tag.autocapitalize='none';tag.spellcheck=false;
      tag.enterKeyHint='go';tag.maxLength=520;tag.dir='ltr';tag.placeholder='Nick#1234';
      tagLabel.append(el('span','',L('Pełny tag','Full tag')),tag);
      const tip=el('p','welcome-help',L('Przepisz nick, # i cztery cyfry z profilu na poprzednim urządzeniu.',
        'Enter your nickname, # and four digits from your profile on the other device.'));
      tip.id='yd-welcome-tip';tip.setAttribute('role','status');
      const tipText=tip.textContent;
      const found=ydDetectTag(tag,on=>{tip.textContent=on?L('Znaleziono zapis tego gracza. Możesz go obejrzeć i wczytać.',
        'Found this player’s save. You can preview and load it.'):tipText});
      const error=el('p','welcome-error');error.id='yd-welcome-error';error.setAttribute('role','alert');
      tag.setAttribute('aria-describedby',tip.id+' '+error.id);
      tag.oninput=()=>{error.textContent='';tag.removeAttribute('aria-invalid')};
      const restore=el('div','welcome-actions');
      const inspect=L('Pokaż zapis','Preview save');
      const load=ydButton(restore,'yd-welcome-load',inspect,preview,'yd-major');
      load.setAttribute('aria-haspopup','dialog');
      const play=ydButton(actions,'yd-welcome-go',L('Graj z chmurą','Use cloud saves'),()=>next(true),'yd-major');
      play.setAttribute('aria-describedby',hint.id);
      ydButton(actions,'yd-welcome-local',L('Tylko lokalnie','Local only'),()=>next(false),'yd-minor');
      const help=el('div','welcome-guidance');
      help.append(hint,tip,error);
      copy.append(modes,label,tagLabel,help,actions,restore,note);
      let checking=false;
      function select(existing){
        if(checking)return;
        box.dataset.mode=existing?'restore':'new';
        fresh.setAttribute('aria-pressed',String(!existing));
        saved.setAttribute('aria-pressed',String(existing));
        label.hidden=hint.hidden=actions.hidden=existing;
        tagLabel.hidden=tip.hidden=restore.hidden=error.hidden=!existing;
      }
      select(false);
      // A pasted save tag belongs in the restore field. Never create an
      // account from a pasted tag or make a request until explicitly asked.
      nick.addEventListener('input',e=>{
        if(e.isComposing)return;
        const raw=nick.value.normalize('NFC').trim();
        if(!raw.includes('#'))return;
        nick.value=original;tag.value=raw;tag.oninput();found(false);select(true);tag.focus();
      },true);
      tag.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();load.click()}
      };
      async function preview(){
        if(checking||box.dataset.mode!=='restore'||!box.isConnected)return;
        const code=tag.value.trim().normalize('NFC');
        if(!ydValidTag(code)){
          error.textContent=L('Wpisz cały tag, np. Mrok#0042.','Enter the full tag, e.g. Shade#0042.');
          tag.setAttribute('aria-invalid','true');tag.focus();return;
        }
        tag.blur();error.textContent='';checking=true;
        if(!tag.classList.contains('yd-tag-found'))found(false);   // this read replaces a waiting check
        fresh.disabled=saved.disabled=load.disabled=tag.disabled=true;
        load.textContent=L('Szukam zapisu…','Finding save…');
        try{
          const data=await ydReadCloudPreview(code);
          found(true);
          if(box.isConnected)ydOpenCloud(card,'',data);
        }catch(e){
          if(e.message==='not_found')found(false);
          error.textContent=e.message==='not_found'?L('Brak zapisu. Sprawdź tag i chmurę na poprzednim urządzeniu.',
            'Save not found. Check your tag and cloud saves on the other device.'):
            e.message==='limited'?L('Za dużo prób. Spróbuj ponownie za kilka minut.','Too many attempts. Try again in a few minutes.'):
            e.message==='invalid'?L('Nie udało się odczytać tego zapisu.','Could not read this save.'):
            L('Nie można połączyć się z chmurą. Sprawdź internet i spróbuj ponownie.',
              'Could not reach cloud saves. Check your connection and try again.');
        }finally{
          fresh.disabled=saved.disabled=load.disabled=tag.disabled=checking=false;
          load.textContent=inspect;
        }
      }
    }
    box.append(art,copy);card.append(box);
    // Some mobile browsers shrink only the visual viewport for the keyboard.
    // In that case shift the form as one piece, keeping its dimensions and
    // the focused field (plus the tabs and action row, when possible) visible.
    const viewport=window.visualViewport;
    if(viewport)for(const input of box.querySelectorAll('input')){
      const fit=()=>{
        box.style.translate='';
        if(viewport.height>=innerHeight-1)return;
        const top=viewport.offsetTop+6,bottom=top+viewport.height-12;
        const field=input.getBoundingClientRect();
        const tabs=box.querySelector('.welcome-modes')?.getBoundingClientRect();
        const buttons=box.querySelector('.welcome-actions:not([hidden])').getBoundingClientRect();
        const first=tabs?.height?tabs.top:field.top;
        const full=buttons.bottom-first<=bottom-top;
        const dy=Math.max(top-(full?first:field.top),Math.min(0,bottom-(full?buttons.bottom:field.bottom)));
        box.style.translate='0 '+dy+'px';
      };
      input.onfocus=()=>{
        viewport.addEventListener('resize',fit);
        viewport.addEventListener('scroll',fit);
        fit();
      };
      input.onblur=()=>{
        viewport.removeEventListener('resize',fit);
        viewport.removeEventListener('scroll',fit);
        box.style.translate='';
      };
    }
  }
