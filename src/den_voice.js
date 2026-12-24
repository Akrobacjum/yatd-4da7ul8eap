  // The resident opens. A visitor can befriend, bargain, refuse or joke.
  // The two openings share the same four answers in each language.
  const ydTraitTalk38={
    proud:L(
      'Zapamiętasz imię strażnika?|Moje imię do kroniki, proszę.|Wyryję je przy swoim.|Za przejście dostaniesz cały rozdział.|Nie ma miejsca na wrogów.|Jak to się pisze po ludzku?',
      'Will you remember your guard’s name?|My name belongs in your chronicle.|I’ll carve it beside mine.|Let me pass and you get a chapter.|No room for enemies.|How do you spell it in Human?').split('|'),
    lazy:L(
      'Przełożymy walkę na jutro?|Daj mi jeszcze godzinkę snu.|Przykryję cię płaszczem.|Za klucz nawet dwie drzemki.|Pobudka. Już świt.|Śpij. Walczę z twoim chrapaniem.',
      'Can we fight tomorrow instead?|Give me one more hour of sleep.|Here, take my cloak as a blanket.|Two naps if I get the key.|Rise and shine. It’s dawn.|Sleep on. I’m fighting your snoring.').split('|'),
    caring:L(
      'Nie uwiera cię ten pas?|Rozluźnić ci klamrę?|Dzięki. Ledwo oddycham.|Ty klamrę, ja opatrzę ci ranę.|Ani kroku do mojego pasa.|Puści klamra, spadnie cały rycerz.',
      'Is that belt digging in?|Shall I loosen the buckle?|Please. I can barely breathe.|You do my buckle, I’ll dress your wound.|Stay away from my belt.|Undo that and a whole knight falls out.').split('|'),
    spiteful:L(
      'Kamyczek do buta?|Wrzucić ci żwir do cholewy?|Wolę kwiatek. Masz jakiś?|Tylko w zamian za piach w zębach.|Spróbuj, a pożałujesz.|Dziękuję, mam już pół kopalni.',
      'A pebble for your boot?|Shall I put gravel in your shoe?|A flower would be nice. Got one?|Only in exchange for grit in your teeth.|Try it and you’ll regret it.|Thanks, I’ve got half a quarry in there.').split('|'),
    dramatic:L(
      'Jak zabrzmi mój ostatni krzyk?|Posłuchasz próby mego skonu?|Potrzymam cię przy tym za rękę.|Za miejsce w pierwszym rzędzie płacę.|Daj sobie spokój z teatrem.|Bis, jeśli przeżyjesz.',
      'How should my last cry sound?|Care to watch me rehearse my death?|I’ll hold your hand through it.|I’d pay for a front row seat.|Spare me the theatrics.|Encore, if you survive.').split('|'),
    tearful:L(
      'Masz coś do otarcia łez?|Pożyczysz mi chustkę? Chlip.|Masz. Zatrzymaj ją.|Za suchą chustkę chcę suchą drogę.|Rękaw też się nada.|Mam wiadro. Starczy?',
      'Anything to dry my eyes with?|Could I borrow a hanky? Sniff.|Here. It’s yours to keep.|A dry cloth for a dry route.|Use your sleeve.|I’ve got a bucket. Big enough?').split('|'),
    sentimental:L(
      'Mam tu pierwszy mleczny kieł.|Widzisz mój stary ząbek na rzemyku?|Też noszę pamiątkę z domu.|Za taki kieł dam dwa srebrniki.|Schowaj to paskudztwo.|Ciekawe, czy wróżka nadal płaci.',
      'I kept my first baby fang.|See that little tooth on my necklace?|I carry a keepsake from home too.|Two silver pieces for that fang.|Put that horrible thing away.|Wonder if the fairy still pays out.').split('|'),
    vain:L(
      'Z którego profilu groźniej wyglądam?|Mam się odwrócić do portretu?|Stój tak. Pięknie pada światło.|Pozowanie za darmo, portret za złoto.|Nie mam czasu na portrety.|Pokaż ten trzeci profil.',
      'Which side looks fiercer?|Shall I turn for the portrait?|Hold it. Lovely light.|Posing is free. Portraits cost gold.|I have no time for portraits.|Show me your third good side.').split('|'),
    greedy:L(
      'Ile masz złota w butach?|Coś ci brzęczy pod piętą.|Pokażę ci schowek. Tylko cicho.|Połowa dla ciebie za bezpieczny skrót.|Moje buty, moja sprawa.|Płacą mi od kroku.',
      'How much gold is in your boots?|Something jingles under your heel.|I’ll show you the pocket. Quietly.|Half for you if I get a safe shortcut.|My boots, my business.|I get paid by the step.').split('|'),
    coward:L(
      'Możemy się minąć z zamkniętymi oczami?|Zamkniemy oczy na trzy?|Podaj łapę, poprowadzę cię.|Najpierw odsuń pułapkę.|Wolę widzieć, co knujesz.|Już. Kto zgasił świat?',
      'Can we pass with our eyes shut?|Eyes shut on the count of three?|Give me your paw. I’ll guide you.|Move the trap first.|I’d like to see what you’re up to.|Done. Who switched off the world?').split('|'),
    brave:L(
      'Wyjdę przed resztę. Tylko ty i ja?|Jeden na jednego, bez świadków?|Uczciwie. Masz moje słowo.|Wygrana za prawo przejścia.|Moi ludzie zostają ze mną.|Echo liczy się jako świadek?',
      'I’ll step out front. Just you and me?|Single combat, no witnesses?|Fair and square. You have my word.|Winner gets the right of way.|My people stay with me.|Does the echo count as a witness?').split('|'),
    careful:L(
      'Przystań. Ta płyta się ugina.|Sprawdzimy grunt przed krokiem?|Razem. Ja trzymam linę.|Wskaż mi płyty za sztukę złota.|Nie potrzebuję przewodnika.|To dlatego podłoga łapie oddech.',
      'Wait. That slab gives way.|Shall we test the floor before we step?|Together. I’ll hold the rope.|One coin if you point out the bad slabs.|I don’t need a guide.|So that’s why the floor is breathing.').split('|'),
    superstitious:L(
      'Rzuć za siebie szczyptę soli.|Masz sól na złe oko?|Sypnę też za ciebie.|Dam ci szczyptę za amulet.|Nie wierzę w te uroki.|Pieprz też odstrasza pecha?',
      'Toss a pinch of salt over your shoulder.|Got salt to ward off the evil eye?|I’ll throw some for you too.|A pinch for that amulet.|I don’t believe in curses.|Does pepper work on bad luck?').split('|'),
    curious:L(
      'Co ludzie trzymają w hełmach?|Dasz zajrzeć pod swój hełm?|Proszę, zobaczysz, jak go szyję.|Pokażę za rzut oka na mapę.|Ręce precz od hełmu.|Zwykle głowę. Dziś kanapkę.',
      'What do humans keep in helmets?|May I peek under that helmet?|Look, I’ll show you the stitching.|A peek for a look at your map.|Hands off the helmet.|Usually a head. Today, a sandwich.').split('|'),
    loyal:L(
      'Przysięga trzyma mnie przy tej bramie.|Nie opuszczę bramy bez zmiany.|Poczekam z tobą na wartę.|A jeśli opłacę zastępstwo?|Tędy idę. Zejdź mi z drogi.|Bramę też obowiązuje przysięga?',
      'My oath binds me to this gate.|I can’t leave until my relief arrives.|I’ll wait with you for the next guard.|What if I pay for a replacement?|I’m coming through. Move.|Did the gate swear an oath too?').split('|'),
    hothead:L(
      'Jeszcze jedno słowo i gryzę!|Chcesz poczuć moje zęby?!|Spokojnie, opowiedz, co cię gryzie.|Gryź mój ser, oddaj mi klucz.|Trzymaj zęby za wargami.|Jedno słowo. Dentysta.',
      'One more word and I bite!|Want to feel my teeth?!|Easy. What’s eating you?|Bite my cheese and give me the key.|Keep those teeth to yourself.|One word. Dentist.').split('|'),
    reckless:L(
      'Skaczemy do szybu bez liny?|Kto pierwszy na dnie szybu?|Poczekaj! Skoczymy razem.|Za taki skok chcę cały łup.|Moje kości zostają na górze.|Spytaj tamtych na dnie.',
      'Jump down the shaft without a rope?|Race you to the bottom of the shaft?|Wait! Let’s jump together.|I want all the loot for that leap.|My bones are staying up here.|Ask the ones at the bottom.').split('|'),
    patient:L(
      'Poczekajmy, aż opadnie kurz.|Nigdzie się nie śpieszę. A ty?|Usiądę obok na chwilę.|Minuta za monetę.|Każda chwila to strata jadła.|Do wiosny mam czas.',
      'Let’s wait for the dust to settle.|I’m in no hurry. Are you?|I’ll sit beside you for a while.|A coin a minute.|Every moment costs us food.|I’m free until spring.').split('|'),
    jealous:L(
      'Tamta bestia straszy lepiej ode mnie?|Kto tu straszniejszy, ja czy sąsiad?|Przy tobie sąsiad to kociak.|Kup mi obiad, a wygrasz.|Nie będę was oceniać.|Ceny w karczmie biją was oboje.',
      'Does that beast scare you more than I do?|Who’s scarier, me or my neighbour?|Next to you, that’s a kitten.|Buy me lunch and you win.|I’m not judging this contest.|Tavern prices beat you both.').split('|'),
    generous:L(
      'Podzielę się ostatnią skórką.|Chcesz kawałek mojego chleba?|Przełamiemy się po równo.|Dam ci za to plaster sera.|Zachowaj chleb dla swoich.|Da się tym wybić zamek?',
      'I’ll share my last crust.|Want some of my bread?|We’ll split it down the middle.|I’ll trade you a slice of cheese.|Keep your bread for your people.|Can we break a lock with it?').split('|'),
    stoic:L(
      'Boli. Da się z tym żyć.|Ból mija. Warta trwa.|Nie musisz tego znosić w ciszy.|Mam maść. Zamienię za wskazówkę.|Nie licz na moją litość.|Mój kręgosłup ma inne zdanie.',
      'It hurts. I can live with it.|Pain passes. The watch goes on.|You needn’t bear it in silence.|I have salve. Trade you for a tip.|Don’t count on my pity.|My spine begs to differ.').split('|'),
    showoff:L(
      'Chcesz zobaczyć salto przez tarczę?|Zrobię salto. Patrzysz?|Kibicuję! Złapię cię na końcu.|Za dwa salta rzucę grosz.|Za dużo tu ostrzy na takie sztuczki.|Sufit też patrzy. Z bliska.',
      'Want to see me flip over a shield?|I’m doing a flip. Watching?|Go on! I’ll catch you at the end.|Two flips earn a penny.|Too many blades around for tricks.|The ceiling’s watching too. Up close.').split('|'),
    weary:L(
      'Czy te buty muszą tak skrzypieć?|Ciszej z tym tupaniem!|Przejdę na palcach. Obiecuję.|Zaoliwię buty, jeśli dasz mi oliwę.|Przywyknij. Długa droga przed nami.|To kolana. Buty są ciche.',
      'Do those boots have to squeak?|Enough with the stomping!|I’ll tiptoe. Promise.|I’ll oil my boots if you supply the oil.|Get used to it. Long way to go.|It’s my knees. The boots are quiet.').split('|'),
    sceptic:L(
      'Ponoć na górze pada woda z nieba.|Mam uwierzyć w ten wasz deszcz?|Kiedyś pokażę ci burzę.|Przyniosę deszczówkę za pięć monet.|Nie będę ci udowadniać pogody.|Ktoś tam często myje podłogę.',
      'They say water falls from the sky.|You expect me to believe in rain?|I’ll show you a storm someday.|Five coins for a jar of rainwater.|I’m not here to prove the weather.|Someone up there mops a lot.').split('|'),
    sly:L(
      'Schowam ci sakwę na czas walki.|Przypilnować ci pieniędzy?|Ufam ci. Zawiąż mocno sznurek.|Dostaniesz grosz po zwrocie.|Znam ten numer. Sakwa zostaje.|Ostrzegam, moja sakwa gryzie.',
      'I’ll keep your purse safe during the fight.|Want me to guard your money?|I trust you. Tie the string tight.|A penny when I get it back.|I know that trick. The purse stays.|Fair warning, my purse bites.').split('|'),
    ideal:L(
      'Zbudujmy loch bez krat.|Wyobrażasz sobie świat bez klatek?|Pomogę ci otworzyć pierwszą.|Odkupię żelazo po cenie złomu.|Nie. Za dużo tu potworów.|A w czym trzymać kanarka?',
      'Let’s build a dungeon without bars.|Imagine a world without cages.|I’ll help you open the first one.|I’ll buy the iron at scrap prices.|No. Too many monsters around.|Where would I keep my canary?').split('|'),
    melancholy:L(
      'Pamiętasz zapach mokrych liści?|Tęsknię za lasem po deszczu.|Mam w torbie gałązkę sosny. Powąchaj.|Za przepustkę przyniosę ci mech.|Nie wracam myślami do lasu.|Tu też coś gnije. Prawie jak w lesie.',
      'Remember the smell of wet leaves?|I miss the woods after rain.|Here, smell this sprig of pine.|A pass in exchange for some moss?|I try to forget those woods.|Something rots here too. Almost a forest.').split('|'),
    restless:L(
      'Ile tu kroków od ściany do ściany?|Znowu obchodzę pokój. Policzysz kroki?|Pójdę obok, liczmy razem.|Za grosz zmierzę też sufit.|Od tego krążenia kręci mi się w głowie.|Zależy, czyje nogi mierzą.',
      'How many steps from wall to wall?|Another lap. Count my steps?|I’ll walk beside you. Let’s count.|A penny and I’ll measure the ceiling too.|All that pacing makes me dizzy.|Depends whose legs do the measuring.').split('|'),
    stubborn:L(
      'Z tego kamienia się nie ruszę.|Tutaj stoję i tu zostanę.|Dobrze, obejdę cię bokiem.|Ile za pół kroku w lewo?|Przesunę cię siłą.|Kamień już wystawił rachunek za postój.',
      'I won’t budge from this stone.|Here I stand and here I stay.|All right, I’ll go around you.|How much for half a step to the left?|I’ll move you by force.|The stone just billed you for parking.').split('|'),
    masked:L(
      'Za ścianą mam kryjówkę. Sza.|Nikomu ani słowa o mojej norze.|Twój sekret jest u mnie bezpieczny.|Za milczenie chcę nocleg.|Gildia się o niej dowie.|Późno mówisz. Myszy już wiedzą.',
      'I hide behind that wall. Hush.|Don’t tell anyone about my hideout.|Your secret is safe with me.|A bed for the night buys my silence.|The guild will hear of it.|Too late. The mice already know.').split('|'),
    hopeful:L(
      'A może dziś wszyscy wrócą do domu?|Dziś nikt nie zginie. Zgoda?|Zgoda. Przekażę reszcie.|Bezpieczny powrót za oddanie łupu?|Nie mogę ci tego obiecać.|Nawet ten szkielet?',
      'What if everyone makes it home today?|No deaths today. Agreed?|Agreed. I’ll tell the others.|Safe return in exchange for the loot?|I can’t promise you that.|Even the skeleton?').split('|'),
    suspicious:L(
      'Co chowasz za plecami?|Pokaż obie ręce. Powoli.|Widzisz? Nic ci nie grozi.|Najpierw pokaż swoje.|Nie wydawaj mi rozkazów.|Mam tam jeszcze dwie na zapas.',
      'What’s behind your back?|Show me both hands. Slowly.|See? You’re safe with me.|Show me yours first.|Don’t give me orders.|I keep two spare hands back there.').split('|'),
    peacemaker:L(
      'Podajmy sobie dłonie na zgodę.|Uścisk zamiast ciosu?|Chodź tu. Już się nie gniewam.|Za uścisk poproszę zwrot sakwy.|Nie dotykaj mnie.|Ile dłoni mam przygotować?',
      'Let’s shake hands and make up.|A handshake instead of a blow?|Come here. No hard feelings.|A handshake if I get my purse back.|Don’t touch me.|How many hands should I get ready?').split('|'),
    gambler:L(
      'Orzeł czy reszka? Gramy o klucz.|Rzut monetą o klucz do bramy?|Orzeł. Ty rzucaj, ufam ci.|Podwajam stawkę. Dorzuć zamek.|Nie gram z potworami.|A jak moneta stanie na kancie?',
      'Heads or tails for the key?|Flip a coin for the gate key?|Heads. You toss it, I trust you.|Double the stakes. Throw in the lock.|I don’t gamble with monsters.|What if it lands on its edge?').split('|'),
    gloomy:L(
      'I tak nam się sufit zawali.|Stawiam, że dach runie przed świtem.|Wesprzemy go razem belką.|Za obiad podeprę strop.|Nie kracz. Trzyma się od wieków.|Nareszcie okno na świat!',
      'The ceiling will cave in anyway.|I bet the roof falls before dawn.|We’ll prop it up together with a beam.|I’ll brace the roof for a meal.|Don’t jinx it. It’s held for ages.|Finally, a skylight!').split('|'),
    frugal:L(
      'Zgaś jedną pochodnię. Szkoda oliwy.|Po co tyle światła? To kosztuje.|Podzielimy się moim światłem.|Za połowę oszczędności zgaszę dwie.|Wolę widzieć, gdzie stawiam nogi.|Ciemność też macie na licznik?',
      'Put one torch out. Save the oil.|Why so much light? It costs money.|We can share my light.|Half the savings and I’ll put out two.|I prefer to see where I step.|Do you meter the darkness too?').split('|'),
    strict:L(
      'Błoto zostawiamy przed progiem.|Przepis siódmy. Wycierać buty!|Zaraz. Pomogę też zamieść.|Ile wynosi grzywna za ślady?|Nie podlegam waszym przepisom.|A gdzie mam wytrzeć konia?',
      'Leave the mud outside.|Rule seven. Wipe your boots!|Of course. I’ll help sweep up too.|What’s the fine for muddy tracks?|Your rules don’t apply to me.|Where do I wipe the horse?').split('|'),
    sarcastic:L(
      'Wspaniały plan. Prosto w kolce.|Cóż za kunszt w szukaniu pułapek.|Przyda mi się twoje bystre oko.|Zapłacę za wskazanie następnej.|Zachowaj uwagi dla siebie.|Dziękuję. Ćwiczę od dziecka.',
      'Brilliant plan. Straight into the spikes.|Such talent for finding traps.|I could use those sharp eyes of yours.|I’ll pay you to point out the next one.|Keep your comments to yourself.|Thank you. I’ve practised since childhood.').split('|'),
    daydreamer:L(
      'Kiedyś odpłynę stąd na chmurze.|W moich snach chmury niosą pasażerów.|Zostawisz mi miejsce obok?|Zapłacę za lot nad morzem.|Wolę twardy grunt.|Tylko uważaj na dziury w chmurach.',
      'One day I’ll sail away on a cloud.|In my dreams clouds carry passengers.|Save me a seat beside you?|I’d pay for a flight over the sea.|I prefer solid ground.|Watch out for holes in the clouds.').split('|'),
    gullible:L(
      'Podobno z monety wyrośnie skarbiec.|Naprawdę trzeba podlewać posadzone złoto?|Ktoś cię nabiera. Wykopmy monety.|Sprzedam ci nasiona srebra.|Nie wciągaj mnie w te brednie.|A jesienią grabisz odsetki.',
      'They say a coin grows into a treasury.|Do you really water gold after planting it?|Someone tricked you. Let’s dig it up.|I can sell you silver seeds.|Leave me out of this nonsense.|Then rake up the interest in autumn.').split('|'),
    dutiful:L(
      'Potrzebuję podpisu w księdze wejść.|Podpiszesz mi listę intruzów?|Jasne. Dopiszę też resztę.|Podpis za pieczątkę na odwrocie.|Nie zostawiam tu nazwiska.|Krzyżyk krwią czy wystarczy atrament?',
      'I need a signature in the visitors’ book.|Will you sign my list of intruders?|Of course. I’ll add the others too.|A signature for a stamp on the back.|I’m not leaving my name here.|A cross in blood or will ink do?').split('|'),
    boisterous:L(
      'KRZYCZYMY RAZEM NA TRZY!|KTO GŁOŚNIEJ WRZAŚNIE?!|DAWAJ! AŻ ZADRŻĄ MURY!|Za każdą pękniętą szybę płacisz ty.|Oszczędzam gardło.|Co? Głośniej, proszę!',
      'LET’S YELL TOGETHER ON THREE!|WHO CAN SHOUT LOUDER?!|COME ON! MAKE THE WALLS SHAKE!|You pay for every broken window.|I’m saving my voice.|What? Louder, please!').split('|'),
    timid:L(
      'Mogę pomachać ci z daleka?|Odmachasz mi, jeśli się odważę?|Już macham. Widzisz?|Pomachaj w stronę skarbu, dam ci grosz.|Bez poufałości, proszę.|Tylko nie tą łapą z toporem.',
      'May I wave to you from here?|Will you wave back if I dare?|Already waving. See?|Wave towards the treasure for a penny.|Let’s keep this formal.|Just not with the paw holding the axe.').split('|'),
    vengeful:L(
      'Kto z was ukruszył mi róg?|Szukam sprawcy tej szczerby na rogu.|Pomogę ci go skleić.|Podam nazwisko za darowanie winy.|Nie wydam nikogo z drużyny.|Przesłuchaj najniższą framugę.',
      'Which of you chipped my horn?|Who put this nick in my horn?|I’ll help glue it back on.|A name in exchange for a pardon.|I won’t betray my party.|Question the lowest doorway.').split('|'),
    inquisitive:L(
      'Dlaczego ludzie boją się mroku?|Co was właściwie przeraża w ciemności?|Pokażę ci, co widzimy po zmroku.|Tajemnica za tajemnicę. Czego boisz się ty?|Nie zdradzę ci naszych słabości.|Rzeczy, które zadają tam pytania.',
      'Why do people fear the dark?|What exactly scares you in the darkness?|I’ll show you what we see at night.|A secret for a secret. What scares you?|I won’t reveal our weaknesses.|Things that ask questions in it.').split('|'),
    tender:L(
      'Cicho, tu śpi mały nietoperz.|Nie zbudź tego malucha pod sklepieniem.|Przejdziemy cichutko. Śpij, maleństwo.|Cisza za ciszę. Nie wołaj straży.|Nie będę chodzić na palcach.|Chrapie jak mój wuj po weselu.',
      'Quiet, a baby bat sleeps here.|Don’t wake the little one on the ceiling.|We’ll be quiet. Sleep tight, little one.|Silence for silence. Don’t call the guard.|I refuse to tiptoe.|Snores like my uncle after a wedding.').split('|'),
    moody:L(
      'Jednak nie chcę złota. Masz kwiaty?|Dziś za przejście chcę bukiet.|Uplotę ci wianek, jeśli chcesz.|Ile stokrotek za całą drużynę?|Dosyć. Na nic więcej się nie zgadzam.|Mam kalafior. Prawie róża.',
      'Forget gold. Have you got flowers?|Today the toll is a bouquet.|I’ll weave you a crown if you like.|How many daisies for the whole party?|Enough. No more deals.|I have a cauliflower. Close enough.').split('|'),
    daring:L(
      'Wyzywam twoją gildię na pojedynek!|Cała gildia przeciw mnie. Przekażesz?|Zaniosę wyzwanie osobiście.|Za srebrnika dostarczę je do rąk mistrza.|Gildia nie przyjmuje wyzwań.|Księgowość też ma walczyć?',
      'I challenge your guild to a duel!|Your whole guild against me. Tell them?|I’ll carry your challenge in person.|One silver to deliver it to the master.|The guild declines all challenges.|Even the accounting department?').split('|')
  };
