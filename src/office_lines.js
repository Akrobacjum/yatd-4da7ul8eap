  // Order follows the office catalogue. Each take is a complete conversation
  // (A B A B), not two random halves of a joke. The room director scores the
  // five possible endings for rapport, temperament, tiredness and witnesses.
  const ydOfficeLines = [
    // 1. Mirror queue
    [
      ['Twoja kolej.|Potrzymaj mi głowę.|A reszta?|Reszta się czesze.', 'You’re up.|Hold my head.|What about the rest?|Still doing its hair.'],
      ['Kto ostatni?|Odbicie.|Długo stoi?|Od wczoraj.', 'Who’s last?|My reflection.|Long wait?|Since yesterday.'],
      ['Ze szlifem czy bez?|Sam uśmiech.|Który rząd zębów?|Dziś wszystkie.', 'Polish or trim?|Just the smile.|Which row?|All three. Big day.'],
      ['Mam worki pod oczami.|Też mam.|Oddaj moje.|Skąd wiesz, że twoje?', 'I’ve got bags under my eyes.|Me too.|I want mine back.|Show me the receipt.'],
      ['Odsuń się ciut.|Lepiej?|Teraz widać rogi.|Przecież to kran.', 'One step left.|How’s that?|Nice horns!|That’s the tap.']
    ],
    // 2. Calling in sick
    [
      ['Nie mam pulsu.|To na pewno grypa.|Dostanę wolne?|Zupę i koc.', 'No pulse today.|Sounds like the flu.|Day off?|Soup and a blanket.'],
      ['Chyba mnie łamie.|Gdzie?|W poniedziałek.|Co tydzień tak samo.', 'Something hurts.|Where?|Monday.|Always the same spot.'],
      ['Gorączka! Dotknij!|Odłóż pogrzebacz.|Teraz?|Teraz masz lodowate ręce.', 'Feel that fever!|Drop the poker.|Better?|Now it’s frostbite.'],
      ['Kaszel mnie męczy.|Pokaż.|Khe.|Brakuje mi w tym pasji.', 'Awful cough.|Let’s hear it.|Ahem.|I need to feel it.'],
      ['Nie mogę wstać.|Wołają na obiad.|Gdzie?!|Cud przy świadkach.', 'Can’t move a muscle.|Lunch is up.|Where?!|Look! A miracle!']
    ],
    // 3. Overslept
    [
      ['Jak długo śpię?|Jedną wartę.|Kto mnie krył?|Jeszcze śpię za ciebie.', 'How late am I?|One shift.|Who covered for me?|I’m still in your bed.'],
      ['Który dziś?|Wtorek.|A miesiąc?|Oho.', 'What day is it?|Tuesday.|Which year?|Oh dear.'],
      ['Dzwon nie dzwonił.|Dzwonił.|Nie słyszę.|Bo na nim śpisz.', 'My alarm never rang.|It did.|Can’t hear it.|It’s under your pillow.'],
      ['Jeszcze pięć minut.|Trzeci raz to mówisz.|To już kwadrans?|Pięć godzin.', 'Five more minutes.|You said that three times.|Fifteen, then?|It’s dark outside.'],
      ['Już po apelu?|Tak.|I co szef na to?|Chrapał głośniej.', 'Did I miss roll call?|Yep.|Boss notice?|He snores even louder.']
    ],
    // 4. Missing sandwich
    [
      ['Gdzie moja kanapka?|W połowie tutaj.|A druga połowa?|Dla ciebie. Bez śladów zębów.', 'Where’s my sandwich?|Half of it’s here.|And the rest?|Saved you the clean end.'],
      ['To mój ser.|Był bez podpisu.|A te dziury?|To twoje imię?', 'My cheese!|No name on it.|Read the holes.|That’s your handwriting?'],
      ['Masz okruszek na brodzie.|I co?|I moją szynkę w zębach.|To poszlaki.', 'Crumbs on your chin.|So?|My ham in your teeth.|Circumstantial.'],
      ['Kto zjadł mój obiad?|Obiad uciekł.|A ty?|Udało mi się go dogonić.', 'Who took my lunch?|It ran.|And you?|Caught it in time.'],
      ['Kto ruszał chleb?|Pół załogi.|Były dwie kromki!|Bardzo cienko kroję.', 'Who ate my bread?|Half the crew.|Two slices?!|I cut them very thin.']
    ],
    // 5. Debrief
    [
      ['Wszyscy cali?|Prawie.|Czego szukasz?|Twojego drugiego ucha.', 'Everyone in one piece?|Nearly.|Lost something?|Your other ear.'],
      ['Co zadziałało?|Drzwi.|Które?|Te, co się nie otwarły.', 'What went right?|The door.|Which one?|The one that stuck.'],
      ['Kto miał pilnować wejścia?|Ty.|A kto wyjścia?|To te same drzwi.', 'Who was on entrance duty?|You.|And exits?|Same door, genius.'],
      ['Co wpisać w raporcie?|Było ciemno.|I tyle?|Pisz czarnym po czarnym.', 'What goes in the report?|It was dark.|That’s all?|Black ink. Black paper.'],
      ['Po kolei. Co się stało?|Bohaterowie.|Konkretniej.|Za dużo bohaterów.', 'Tell us what happened.|Heroes.|Be specific.|An excess of heroes.']
    ],
    // 6. Worker of the wave
    [
      ['Brawo, {w}!|To za współpracę.|Daj dotknąć medalu.|Możesz odgryźć pół.', 'Cheers for {w}!|A team effort.|Can I touch the medal?|Here, have a bite.'],
      ['{w} znowu na tablicy.|Ładny portret.|Ładny gwóźdź.|Mój projekt.', 'Another plaque for {w}.|Lovely portrait.|Lovely nail.|My design.'],
      ['{w} ma premię?|Cały worek.|Czego?|Dodatkowych zmian.', 'A bonus for {w}?|A whole sack.|Of gold?|Of extra shifts.'],
      ['{w} goni jak wiatr.|Szkoda, że bez hamulców.|Bardzo boli?|Ściana pękła.', 'Did you see {w} run?|No brakes, though.|Much damage?|We need a new wall.'],
      ['Toast za {w}!|Czym pijemy?|Tym, co w hełmie.|To będzie krótka impreza.', 'To {w}!|What’s in the helmet?|Only one way to find out.|Short party, then.']
    ],
    // 7. Excuses
    [
      ['{f} zwiewa jak zając.|Po pomoc.|A gdzie pomoc?|Przecież już tu jest.', 'That was fast, {f}.|Went to get help.|Did help come?|You’re looking at it.'],
      ['{f} zna wszystkie wyjścia.|Rekonesans.|Tyłem?|Szerokie pole widzenia.', 'Every exit, {f}?|Scouting.|Backwards?|Better view.'],
      ['{f}, zgubione buty?|Planowana zasadzka.|Na kogo?|Na kogoś z moim rozmiarem.', 'Lost your boots, {f}?|It’s a trap.|For whom?|Anyone my size.'],
      ['{f}, aż się kurzyło!|To był manewr.|Jak się nazywa?|Byle dalej.', 'Quite the dust cloud, {f}!|A tactical move.|What’s it called?|Anywhere but here.'],
      ['{f} wygrywa wyścig!|Jaki wyścig?|Do domu.|Gdzie puchar?', 'First place goes to {f}!|In what?|The race home.|Where’s my cup?']
    ],
    // 8. The returning hero
    [
      ['{a} znowu wraca.|Już wisi na tarczy.|Dasz mi rzutkę?|Ostatnią. Celuj w nos.', 'Here comes {a} again.|Already on the board.|Spare dart?|Last one. Aim for the nose.'],
      ['O, {a}! Wąsy?|Dorysowane.|Po co?|Większy cel.', 'Is that {a}? With a beard?|I added it.|Why?|Bigger target.'],
      ['{a} ma dziurę w czole.|Na obrazku.|Wiem.|To przestań wiwatować.', 'Got {a} in the forehead!|On paper.|I know.|Stop celebrating.'],
      ['Ile za trafienie w hełm?|Pięć.|A w szefa?|Uciekaj.', 'How much for the helmet?|Five.|And the boss?|Start running.'],
      ['{a} znów na plakacie.|Niech się ustawi w kolejce.|Po co?|Po autograf. Mój.', 'Another poster of {a}.|Tell them to queue.|For what?|My autograph.']
    ],
    // 9. Birthday
    [
      ['Ile świeczek?|Po jednej na ząb.|Został ci jeden.|I jedno życzenie.', 'How many candles?|One for each tooth.|Just the one?|Just the one wish.'],
      ['Od kiedy liczymy wiek?|Od wskrzeszenia.|Którego?|Pokrójmy już tort.', 'Do we count from birth?|From resurrection.|Which one?|Let’s just eat cake.'],
      ['Ten tort jest starszy ode mnie.|Masz dowód?|Pamięta datę.|Nie pytaj przy gościach.', 'This cake’s older than me.|Prove it.|It knows its birthday.|Don’t ask in public.'],
      ['Zdmuchniesz świeczki?|Pożycz mi płuca.|Znów?|Tylko do północy.', 'Blow them out!|Lend me some lungs.|Again?|Back by midnight.'],
      ['Sto lat!|Ile jeszcze?|Zaczynamy od nowa.|Niech ktoś zamknie drzwi.', 'Many happy returns!|How many?|Back to verse one.|Lock the doors.']
    ],
    // 10. Dice
    [
      ['Rzucaj kośćmi.|Własnymi?|Możesz pożyczyć moje.|Dzięki. Oddam w komplecie.', 'Roll the bones.|Mine?|Here, use mine.|You’ll get the whole set back.'],
      ['Wypadło sześć.|Na obu?|Na jednej.|Drugą wciągnął dywan.', 'Six!|On both?|Just the one.|The rug ate the other.'],
      ['Sześć szóstek z rzędu?|Szczęście.|Pokaż spód.|Siódemka.', 'Six sixes in a row?|Lucky streak.|Show me the bottom.|Seven.'],
      ['Stawiam ząb.|Masz jeszcze?|W kieszeni.|To mój!', 'I bet a tooth.|Got any left?|One in my pocket.|That’s mine!'],
      ['Gramy o nocną wartę?|Przegrany idzie.|A remis?|Budzi się szefa.', 'Night shift on the line?|Loser takes it.|Tie?|We wake the boss.']
    ],
    // 11. Pulling faces
    [
      ['Straszna mina!|Naprawdę?|Aż mi ciepło na sercu.|To chyba zgaga.', 'That face!|Too much?|Warms my heart.|Might be heartburn.'],
      ['Patrz na lewą brew.|Widzę.|Drży?|Ucieka.', 'Watch my left eyebrow.|Watching.|Is it twitching?|It’s making a break for it.'],
      ['Teraz moja kolej.|Już wygrywasz.|Jeszcze nic nie robię.|Właśnie.', 'My turn next.|You win.|I haven’t started.|Exactly.'],
      ['Wystaw język.|Dalej?|Jeszcze troszeczkę.|Przydepniesz mi.', 'Stick your tongue out.|More?|Another inch.|Mind your boots.'],
      ['Mam sposób na rycerzy.|Pokaż.|Tak!|Ktoś złapie sędziego?', 'This one scares knights.|Let’s see.|Boo!|Somebody catch the judge!']
    ],
    // 12. Choir practice
    [
      ['Trzymaj ton.|Ten niski?|Tak, ja biorę górę.|Ależ nam wyje!', 'Hold that note.|Down low?|I’ll take the top.|Listen to us howl!'],
      ['A teraz ciszej.|Tak?|Jeszcze.|To już dyrygent skrzypi.', 'Softer, please.|This soft?|Softer.|That’s the conductor creaking.'],
      ['Kto tu fałszuje?|Echo.|Dziwnie znajome.|Przecież śpiewasz solo.', 'Who’s flat?|The echo.|Sounds familiar.|It’s your solo.'],
      ['Gdzie sopran?|W piwnicy.|A bas?|Jeszcze głębiej.', 'Where’s our soprano?|Downstairs.|And the bass?|Two floors down.'],
      ['Wszyscy od początku!|Z tekstem?|Ta.|Aaaaaa!', 'From the top!|With words?|Please.|Aaaaaa!']
    ],
    // 13. Union meeting
    [
      ['Podpiszesz petycję?|Czego chcemy?|Płatnych pogrzebów.|Z rodziną czy bez?', 'Sign here?|What’s the demand?|Paid funerals.|Family included?'],
      ['Kto będzie skarbnikiem?|Ile mamy składek?|Jedną.|Rzucimy monetą.', 'We need a treasurer.|How much have we got?|One coin.|Flip it.'],
      ['Strajkujemy!|Co to znaczy?|Nie ruszamy się.|A co robiliśmy dotąd?', 'We’re on strike!|What do we do?|Stand still.|How will they know?'],
      ['Walczymy o przerwy!|Teraz?|Po drzemce.|Zapisuję się.', 'We fight for breaks!|Right now?|After a nap.|Count me in.'],
      ['Precz z nadgodzinami!|Głośniej!|PRECZ!|Dobra. Szef się obudził.', 'No more overtime!|Louder!|NO MORE!|That woke the boss.']
    ],
    // 14. Misdelivered love letter
    [
      ['„Moje słodkie kły…”|To chyba do ciebie.|Czytaj dalej.|Teraz już się wstydzę.', '“My sweet little fangs…”|Sounds like you.|Read on.|I’m blushing already.'],
      ['Do kogo ten list?|„Dla O.”|Ogr czy Overlord?|Sprawdź wielkość serca.', 'Who’s it for?|“To my O.”|Ogre or Overlord?|How big is the heart?'],
      ['Kto całuje koperty?|Powąchaj.|Czosnek.|Mamy trop.', 'A kiss on the envelope?|Give it a sniff.|Garlic.|We have a suspect.'],
      ['List pachnie różami.|Przekaż adresatowi.|Komu?|Kompostownikowi.', 'Smells of roses.|Deliver it, then.|Where?|Compost heap.'],
      ['„Śnię o twojej skórze”.|Jaki romantyk!|Podpis niezbyt czytelny.|To garbarz.', '“I dream of your skin.”|How romantic!|Can’t read the signature.|It’s the tanner.']
    ],
    // 15. Office romance
    [
      ['Po zmianie do krypty?|We dwoje?|Jeśli nikt nie wstanie.|To wezmę świece.', 'Meet in the crypt later?|Just us two?|If nobody gets up.|I’ll bring candles.'],
      ['Masz dziś inne oczy.|Zauważasz takie rzeczy?|Mhm.|Wczoraj były twoje.', 'New eyes today?|You noticed?|Mm-hm.|Used to be yours.'],
      ['To dla mnie kwiaty?|Zgadza się.|Z czyjego grobu?|Liczysz się tylko ty.', 'Flowers? For me?|Of course.|Whose grave?|You’re all that matters.'],
      ['Motyle w brzuchu?|Coś takiego.|Od kiedy?|Od obiadu.', 'Butterflies in your tummy?|Something like that.|Since when?|Since lunch.'],
      ['Mam ci coś do powiedzenia.|Słucham.|Na osobności.|Wszyscy zatkajcie uszy!', 'I have a confession.|Go on.|In private.|Everyone cover your ears!']
    ],
    // 16. Ambiguous report
    [
      ['„Zwarcie trwało do rana”.|Brzmi nieźle.|Dopisać „z wrogiem”?|Po co psuć?', '“Locked in combat till dawn.”|Nice.|Mention the enemy?|Spoils the mood.'],
      ['„Od tyłu szło łatwiej”.|Drzwi?|No tak.|Wpisz, że drzwi.', '“Easier from the rear.”|The door?|Yes.|Put the door in.'],
      ['„Próba nowego bicza”.|Co z nią?|Brakuje nazwisk.|I niech tak zostanie.', '“Whip testing.”|And?|No names on the list.|Keep it that way.'],
      ['„Całą noc na stojąco”.|Ojej.|Mowa o warcie.|To też współczuję.', '“Up all night.”|Oh my.|On guard duty.|My condolences.'],
      ['„Dwie osoby w szafie”.|Ćwiczenia z ukrycia?|Tak.|Czemu szafa klaszcze?', '“Two in the wardrobe.”|Stealth drills?|Correct.|Why is it applauding?']
    ],
    // 17. Party cleanup
    [
      ['Ja biorę kufle.|Ja stoły.|A goście?|Razem jakoś wyniesiemy.', 'I’ll take the mugs.|I’ll take the tables.|What about the guests?|We’ll lift together.'],
      ['Czyja to głowa?|Spytaj.|Hej, czyja jesteś?|Ciii. Śpi.', 'Whose head is this?|Ask it.|Hello? Who owns you?|Shh. It’s asleep.'],
      ['Twoja kolej na mop.|Przecież jest czysto.|Spójrz na sufit.|Daj mi drabinę.', 'Your turn to mop.|It’s spotless.|Look up.|I need a ladder.'],
      ['Sprzątajmy po cichu.|Dlaczego?|Boli mnie każdy dźwięk.|BRZĘK.', 'Let’s tidy up quietly.|Why?|Every sound hurts.|CLANG.'],
      ['Zostało coś z imprezy?|Pół beczki.|Pełnej?|Pół. Drugiej nie ma.', 'Any beer left?|Half a barrel.|Half full?|Half a barrel. Literally.']
    ],
    // 18. First shift
    [
      ['Gdzie mam spać?|Tu masz koc.|A poduszka?|Podzielimy się.', 'Where do I sleep?|Take this blanket.|Pillow?|You can share mine.'],
      ['Co z odprawą?|Przeżyj próbny.|Jak długo trwa?|Do pierwszej śmierci.', 'When’s severance pay due?|After probation.|How long’s that?|Until you die.'],
      ['Tu się odbija kartę?|Nie.|A co?|Ciosy.', 'Do we punch in?|No.|What do we punch?|Knights.'],
      ['Dają odzież roboczą?|Hełm po poprzedniku.|Coś w środku grzechocze.|Nie potrząsaj nim.', 'Do we get uniforms?|Last recruit’s helmet.|Something’s rattling.|Stop shaking him.'],
      ['Jak mam mówić do szefa?|Z szacunkiem.|Na przykład?|Przepraszam.', 'How do I address the boss?|Respectfully.|Give me an example.|I’m sorry.']
    ],
    // 19. Broken bell
    [
      ['Dzwon zaniemówił.|Pomogę.|Na trzy?|BIM!', 'Bell’s lost its voice.|I’ll stand in.|On three?|DONG!'],
      ['Dzwoni, ale cicho.|Gdzie serce?|W lochu.|To od dzwonu!', 'Barely a sound.|Where’s the tongue?|In my mouth.|The bell’s!'],
      ['Kto wypchał dzwon sianem?|Nocna zmiana.|Po co?|Ty serio pytasz?', 'Who stuffed it with straw?|Night shift.|Why?|Is that a real question?'],
      ['Pękł.|Naprawimy go jutro.|A pobudka?|Właśnie.', 'It cracked.|Fix it tomorrow.|How will we wake up?|Exactly.'],
      ['Posłuchajcie!|Cisza.|Teraz?|Ktoś stuka od środka.', 'Listen, everyone!|Nothing.|Now?|Someone’s knocking inside.']
    ],
    // 20. Missing stamp
    [
      ['Zginęła pieczątka.|Masz tusz?|Mam.|Daj łapę.', 'The seal’s gone.|Got ink?|Yes.|Give me your paw.'],
      ['Na co ten druk?|Zgłoszenie zguby.|Brak pieczęci.|No właśnie.', 'What’s this form?|Lost property.|Needs a stamp.|Exactly.'],
      ['Pokaż kieszenie.|Puste.|A trzecia?|To pępek.', 'Empty your pockets.|Done.|What about the third one?|Belly button.'],
      ['Masz coś na czole.|Co?|„Zatwierdzono”.|Już wiem, na czym śpię.', 'Something on your forehead.|What?|“Approved.”|That explains the pillow.'],
      ['Kto zabrał stempel?|Nie wiadomo.|Są ślady?|Ratyfikowane schody.', 'Who took the stamp?|Not a clue.|Any tracks?|An officially signed staircase.']
    ],
    // 21. Napping on the job
    [
      ['Śpisz na moich butach.|Tak miękko.|Zdjąć je?|Nie. Tak jest cieplej.', 'You’re asleep on my boots.|So soft.|Shall I take them off?|No, they’re warm like this.'],
      ['To nie łóżko.|A co?|Skrzynia na łup.|Tym bardziej pasuję.', 'That’s no bed.|What is it?|A treasure chest.|I belong here, then.'],
      ['Złaź ze stołu.|Czemu?|Podają obiad.|Już schodzę!', 'Get off the table.|Why?|Lunch is served.|I’m moving!'],
      ['Tu się drzemie?|Tylko w godzinach pracy.|A potem?|Śpi się porządnie.', 'Is this the nap room?|Only on the clock.|After hours?|Proper sleep.'],
      ['Coś chrapie w beczce.|Obudź to.|Jak?|Zakręć kran.', 'Something’s snoring in the keg.|Wake it up.|How?|Turn off the tap.']
    ],
    // 22. Renovation
    [
      ['Podasz młotek?|Trzymaj.|A palce?|Też potrzymam.', 'Pass the hammer?|Here.|And my fingers?|I’ll hold those too.'],
      ['Miało być okno.|Wyszła dziura.|Jaka różnica?|W cenie.', 'Ordered a window.|Got a hole.|What’s the difference?|The bill.'],
      ['Ściana jest krzywa.|Stań prosto.|Stoję.|To podłoga.', 'That wall leans.|Stand up straight.|I am.|It’s the floor.'],
      ['Pomalować jeszcze raz?|Tak.|Na jaki kolor?|Suchy.', 'Another coat of paint?|Yes.|What colour?|Dry.'],
      ['Kto burzy ścianę?|Ekipa od drzwi.|A ta druga ekipa?|Od ściany.', 'Who’s knocking that down?|Door crew.|And the others?|Wall crew.']
    ],
    // 23. Lunch
    [
      ['Chcesz dokładkę?|Mogę?|Wyciągnij miskę.|Mam dwie.', 'Seconds?|Really?|Hold out your bowl.|I brought two.'],
      ['Zupa patrzy.|Zamieszaj.|Teraz mruga.|Smakuje jej.', 'The soup is staring.|Stir it.|Now it’s winking.|It likes you.'],
      ['Co za zapach!|Rodzinny przepis.|Czyjej rodziny?|Śledztwo trwa.', 'What a smell!|Family recipe.|Whose family?|Still investigating.'],
      ['Znowu kasza?|Dziś wyjątkowa.|Co w niej jest?|Wczorajsza kasza.', 'Porridge again?|Chef’s special.|What’s in it?|Yesterday’s porridge.'],
      ['Kto chce ostatni kotlet?|Ja!|Łap!|Szybki skubaniec.', 'Last cutlet, anyone?|Me!|Catch!|Fast little thing.']
    ],
    // 24. Chair thief
    [
      ['Siedzisz na moim miejscu.|Przesunę się.|Zmieszczę się?|Wciągniemy brzuchy.', 'That’s my seat.|I’ll scoot over.|Enough space?|We’ll both breathe in.'],
      ['Ten stołek ma moje imię.|Naprawdę?|Felek.|Ładnie cię nazwali.', 'It has my name on it.|Really?|Stoolbert.|Lovely name.'],
      ['Oddaj krzesło.|Udowodnij, że twoje.|Wstawaj.|Sprytnie.', 'Give it back.|Prove it’s yours.|Stand up.|Nice try.'],
      ['Gdzie mój fotel?|Wziął wolne.|Na ile?|Na cztery nogi.', 'Where’s my chair?|Gone for a walk.|It can walk?|Four legs, isn’t it?'],
      ['Kto siada ostatni, myje!|A gdzie krzesła?|W zlewie.|Genialne.', 'Last to sit does the dishes!|Where are the chairs?|In the sink.|Genius.']
    ],
    // 25. Fire drill
    [
      ['W razie pożaru za mną!|A jeśli się zgubię?|Chwyć mój ogon.|Który?', 'In a fire, follow me!|What if I get lost?|Grab my tail.|Which one?'],
      ['To próbny alarm.|A ogień?|Też próbny.|Nieźle mu idzie.', 'This is a drill.|The fire too?|It’s practising.|Getting good at it.'],
      ['Najpierw ratujemy szefa.|Zgoda.|Gdzie jest?|Zamknięty w sejfie.', 'Boss comes first.|Agreed.|Where is he?|Locked in the safe.'],
      ['Wszyscy do wyjścia!|Na piechotę?|A jak?|Poczekam na nosze.', 'Everyone out!|On foot?|How else?|I’ll wait for a stretcher.'],
      ['Brakuje jednej osoby.|Kogo?|Tego, kto liczy.|Zacznij od siebie.', 'We’re one short.|Who’s missing?|The one counting.|Start with yourself.']
    ],
    // 26. The office plant
    [
      ['Puściła pączek.|Jak go nazwiemy?|Mały Głód.|Już otwiera buzię.', 'It’s growing a bud.|Name it?|Little Hunger.|Look at that tiny mouth.'],
      ['Czym ją podlewasz?|Łzami.|Często?|Co wypłatę.', 'What do you water it with?|Tears.|How often?|Every payday.'],
      ['Oddaj palec!|Mów do niej czule.|Kochanie…|Widzisz? Przeżuwa wolniej.', 'Give me back my finger!|Try kindness.|Darling…|See? Chewing slower.'],
      ['Więdnie nam kwiatek.|Może chce słońca?|Co to takiego?|Spytam w archiwum.', 'Our flower’s wilting.|Needs sunlight?|What’s that?|I’ll check the archives.'],
      ['Wyrosła nad parapet.|Była taka mała.|Przesadzimy ją?|Pyta, czy ma wybór.', 'It’s taller than the sill.|Used to be tiny.|Repot it?|It wants a vote.']
    ],
    // 27. Layoff rumours
    [
      ['Mają zwalniać parami.|To chodź ze mną.|Serio?|Razem otworzymy loch.', 'They’re firing us in pairs.|Come with me.|Really?|We’ll open our own dungeon.'],
      ['Redukują załogę.|O ile?|O połowę.|W pionie czy w poziomie?', 'They’re cutting staff.|By how much?|Half.|Lengthways?'],
      ['Twoje imię jest na liście.|Jakiej?|Do odstrzału.|To skład łuczników.', 'You’re on the list.|Which one?|The firing list.|That’s archery practice.'],
      ['Zwolnią mnie?|Za co?|Za spanie.|Musieliby cię obudzić.', 'Am I getting fired?|For what?|Sleeping.|They’d have to wake you.'],
      ['Plotka o zwolnieniach!|Od kogo?|Od drzwi.|Znowu coś podsłuchały.', 'Layoffs coming!|Who told you?|The door.|Always eavesdropping.']
    ],
    // 28. Notice board
    [
      ['„Szukam przyjaciela”.|Aktualne?|Tak.|To zdejmuję.', '“Friend wanted.”|Still looking?|Yes.|Take it down.'],
      ['Nowy regulamin.|Ile stron?|Jedna.|Pismo drobniejsze od pcheł.', 'New handbook.|How many pages?|One.|Smaller print than fleas.'],
      ['Nie wolno gryźć tablicy.|Od kiedy?|Od dziś.|Zdążę zjeść zakaz.', 'No biting the board.|Since when?|Today.|I can eat the notice.'],
      ['„Pilne”.|Co takiego?|Nie wiem.|Poczekajmy, aż przejdzie.', '“Urgent.”|What is?|No idea.|Give it a day.'],
      ['Ktoś powiesił mój portret.|Ładny.|A podpis?|Uwaga, gryzie.', 'They put my picture up.|Good likeness.|Caption?|Beware of teeth.']
    ],
    // 29. Lost and found
    [
      ['Zgubił się mały cień.|Boi się?|Trzęsie się cały.|Daj mu trochę mroku.', 'Little shadow got lost.|Scared?|Shaking all over.|Wrap it in some dark.'],
      ['Czyjaś lewa ręka.|Skąd wiesz, że lewa?|Pokazała.|Bardzo uprzejmie.', 'Found a left hand.|How do you know it’s left?|It pointed.|How helpful.'],
      ['Znaleziono monetę.|Moja!|Jaki nominał?|Najwyższy.', 'Found a coin.|Mine!|What denomination?|The expensive one.'],
      ['Szukam motywacji.|Jak wygląda?|Już nie pamiętam.|Sprawdź pod łóżkiem.', 'Lost my motivation.|What does it look like?|Can’t remember.|Try under the bed.'],
      ['Ktoś zgubił klucze?|Do czego?|Do klatek.|Oho. Sporo zgłoszeń.', 'Anyone lose keys?|To what?|The cages.|Quite a queue outside.']
    ],
    // 30. Reading lessons
    [
      ['Powoli. Litera po literze.|D… o… m.|Brawo!|Jeszcze raz. Lubię to słowo.', 'One letter at a time.|H… o… m… e.|Well done!|Again. I like that word.'],
      ['Co tu jest napisane?|„Pchać”.|A niżej?|„Z drugiej strony”.', 'What’s it say?|“Push.”|Below that?|“From the other side.”'],
      ['To nie jest „jeść”.|Pokaż.|„Nie jeść”.|Pierwsze słowo znikło.', 'It doesn’t say “eat.”|Let me see.|“Do not eat.”|First two words are gone.'],
      ['Składamy sylaby.|Drrrr…|Co to ma być?|Drzemka.', 'Sound it out.|Sssss…|And next?|Sleep.'],
      ['Przeczytaj na głos.|„Przyzywam…”|Czekaj!|Za późno. Już puka.', 'Read it aloud.|“I hereby summon…”|Wait!|Too late. It’s knocking.']
    ],
    // 31. Insomnia
    [
      ['Nie mogę zasnąć.|Zaśpiewać ci?|Tylko bez krzyku.|Dobrze. Pierwszą zwrotkę.', 'I can’t sleep.|Want a lullaby?|No screaming.|Just for the first verse.'],
      ['Liczę owce.|Pomaga?|Nie.|Znowu głód?', 'Counting sheep.|Working?|No.|Hungry again?'],
      ['Słyszysz to chrapanie?|Słyszę.|Zrób coś.|Spróbuj zamknąć usta.', 'Hear that snoring?|Yes.|Make it stop.|Try closing your mouth.'],
      ['Od trzech dni nie śpię.|A w nocy?|W nocy tak.|Kamień z serca.', 'Three days without sleep.|What about at night?|Oh, at night I sleep.|What a relief.'],
      ['Kto chodzi po suficie?|Sąsiad.|Czy on kiedyś śpi?|Tak. Na naszej podłodze.', 'Who’s on the ceiling?|Neighbour.|Does he ever sleep?|Yes. On our floor.']
    ],
    // 32. Crate accident
    [
      ['Podnieś skrzynię.|Raz, dwa…|Dzięki.|Sprawdź, czy masz oba buty.', 'Lift the crate.|One, two…|Thanks.|Count your toes.'],
      ['Co jest w środku?|Napisali „kruche”.|A co tak wrzeszczy?|Zawartość.', 'What’s inside?|It says “fragile.”|What’s all that screaming?|The contents.'],
      ['Kto to tak ustawił?|Specjalista.|Od czego?|Od pułapek.', 'Who stacked these?|A specialist.|In what?|Traps.'],
      ['Znowu boli mnie łapa.|Lód przyłożyć?|Przyda się.|Jest pod skrzynią.', 'My foot hurts again.|Need ice?|Please.|Under the crate.'],
      ['Trzymaj dół!|Który dół?|Już nieważne.|O, piętro niżej biją brawo.', 'Hold the bottom!|Which end’s that?|Never mind.|Applause from downstairs.']
    ],
    // 33. A draught
    [
      ['Zimno ci?|Troszkę.|Zamknę okno.|A ja oddam ci koc.', 'Feeling cold?|A bit.|I’ll shut the window.|You can have your blanket back.'],
      ['Kto otworzył okno?|Przeciąg.|Co chce?|Drugiego okna.', 'Who opened the window?|The draught.|What’s it after?|Another window.'],
      ['Duszę się tutaj.|To otwórz.|Przecież przez ciebie!|A, już puszczam.', 'I can’t breathe in here.|Open it, then.|It’s your grip!|Oh. Sorry.'],
      ['Wpuśćmy świeże powietrze.|Na chwilę.|I co?|Chce wyjść.', 'Let some fresh air in.|Just for a minute.|Well?|It wants out.'],
      ['Śmierdzi z zewnątrz!|To skarga?|Tak.|Od sąsiadów?', 'It stinks outside!|A complaint?|Yes.|From the neighbours?']
    ],
    // 34. Pair training
    [
      ['Ty ryczysz, ja wyskakuję.|Już?|Tak.|Chodź, zrobimy to razem.', 'You roar, I jump.|Ready?|Ready.|Let’s jump together.'],
      ['Na mój znak!|Jaki znak?|Ten.|To było kichnięcie.', 'On my signal!|What signal?|That one.|That was a sneeze.'],
      ['Miał być atak z zaskoczenia!|I jest.|Na wroga!|Teraz już wiesz.', 'A surprise attack!|Surprised?|On the enemy!|Next time, specify.'],
      ['Co dziś ćwiczymy?|Padanie trupem.|Jak długo?|Do obiadu.', 'What’s today’s drill?|Playing dead.|How long?|Until lunch.'],
      ['Wspólny okrzyk!|Raz, dwa, trzy!|Ha!|Kto powiedział „miau”?', 'Battle cry!|One, two, three!|Ha!|Who said “meow”?']
    ],
    // 35. Making peace
    [
      ['Przepraszam za tamto.|Za co konkretnie?|Za wszystko.|Dobra. Chodź tu.', 'Sorry about that.|Which bit?|All of it.|All right. Come here.'],
      ['Zgoda?|Na jak długo?|Do następnej fali.|Uczciwie.', 'Truce?|How long?|Until the next wave.|Fair enough.'],
      ['Nie gniewasz się już?|Odrobinkę.|Ile to jest?|Jeden solidny kopniak.', 'Still angry?|Just a little.|How little?|One good kick.'],
      ['Nie chcę się już kłócić.|Brakuje ci siły?|Tak.|Przyniosę zupę.', 'I’m done fighting.|Out of strength?|Yes.|I’ll fetch some soup.'],
      ['Podajmy sobie ręce.|Które?|Te od wczoraj.|Świadkowie, patrzeć!', 'Let’s shake hands.|Which ones?|The ones from yesterday.|Witnesses, watch closely!']
    ],
    // 36. Reminiscing
    [
      ['Pamiętasz nasz pierwszy loch?|Jeden pokój.|Jedna świeca.|I zawsze miejsce dla ciebie.', 'Remember our first dungeon?|One room.|One candle.|Always room for you.'],
      ['Kiedyś było inaczej.|Lepiej?|Ciemniej.|To zgaś świecę.', 'Things were different once.|Better?|Darker.|Blow the candle out.'],
      ['Kiedyś każdy się mnie bał.|Wiem.|Ty też?|Ja udaję do dziś.', 'They used to fear me.|I know.|Even you?|Still pretending.'],
      ['Pamiętasz starą wartę?|Jak przez mgłę.|Było aż tak dawno?|Była mgła.', 'Remember the old watch?|It’s all foggy.|That long ago?|It was foggy.'],
      ['Opowiedz o tym smoku!|Już znacie.|Ostatnio miał dwie głowy.|Dziś ma trzy.', 'Tell us about the dragon!|You know the story.|Two heads last time.|Three today.']
    ],
    // 37. Fashion
    [
      ['Do twarzy ci w tym.|Serio?|Szczególnie ten guzik.|Możesz go zatrzymać.', 'That really suits you.|Really?|Especially that button.|Keep it.'],
      ['Pasują mi te rogi?|Do czego?|Do oczu.|Do framugi na pewno nie.', 'Do these horns match?|Match what?|My eyes.|Won’t fit the door.'],
      ['To najnowsza moda.|Dziury w płaszczu?|Tak.|Łucznicy są zachwyceni.', 'It’s high fashion.|Holes in the cloak?|Yes.|The archers love it.'],
      ['W co się dziś ubrać?|W coś wygodnego.|Mam koc.|Masz też wyjście.', 'What should I wear?|Something comfy.|I’ve got a blanket.|There’s the door.'],
      ['Ktoś tu pachnie luksusem.|Nowe perfumy.|Nazwa?|Ostatni oddech.', 'Smells expensive in here.|New perfume.|What’s it called?|Last Breath.']
    ],
    // 38. At the boss’s door
    [
      ['Myślisz, że nas lubi?|Dał nam wolne.|Kiedy?|Jak tylko skończymy.', 'Think he likes us?|He gave us time off.|When?|Once we finish.'],
      ['Co tam słychać?|Skrobanie.|Pisze dekret?|Liczy drobne.', 'What do you hear?|Scratching.|Another decree?|Counting pennies.'],
      ['Powiedz mu o podwyżce.|Ty powiedz.|Razem?|Oddychaj ciszej.', 'Ask him for a raise.|You ask.|Together?|Breathe quieter.'],
      ['Chyba śpi.|Skąd wiesz?|Dyktuje przez sen.|Zapisuj.', 'I think he’s asleep.|How can you tell?|Dictating in his sleep.|Take notes.'],
      ['To zostaje między nami.|Jasne.|I kto jeszcze wie?|Drzwi się otworzyły.', 'This stays between us.|Of course.|Who else knows?|The door’s open.']
    ],
    // 39. Goodbye before duty
    [
      ['Wracaj w jednym kawałku.|Postaram się.|Obiecaj.|Dobrze. Zostaw mi obiad.', 'Come back in one piece.|I’ll try.|Promise?|Promise. Save me lunch.'],
      ['Masz wszystko?|Hełm, buty, klucz.|Odwagę?|Zostaje przy tobie.', 'Packed everything?|Helmet, boots, key.|Courage?|Leaving that with you.'],
      ['Gdyby coś mi się stało…|Biorę łóżko.|Chodziło mi o kwiaty.|Też biorę.', 'If anything happens to me…|I get your bed.|I meant my flowers.|Those too.'],
      ['Znowu idę na wartę.|Chodź, odprowadzę cię.|Jak daleko?|Do tego krzesła.', 'Off to work again.|I’ll walk with you.|How far?|As far as that chair.'],
      ['Życzcie mi szczęścia!|Połamania nóg!|Czyich?|Byle cudzych.', 'Wish me luck!|Break a leg!|Whose?|Somebody else’s.']
    ],
    // 40. After a loss
    [
      ['Nikomu się nie chce gadać.|Usiądę obok.|Po co?|Żeby razem pomilczeć.', 'Nobody feels like talking.|I’ll sit here.|Why?|We can be quiet together.'],
      ['Tak tu cicho po porażce.|Słyszę nawet zegar.|Przecież stanął.|Właśnie.', 'So quiet after a loss.|I can hear the clock.|It stopped.|Exactly.'],
      ['Czyja to wina?|Najłatwiej zwalić na drzwi.|Broniły do końca.|Lepiej niż my.', 'Whose fault was it?|Blame the door.|It held to the end.|Longer than we did.'],
      ['Spróbujemy jeszcze raz?|Jutro.|Obiecujesz?|Najpierw się wyśpijmy.', 'Try again?|Tomorrow.|Promise?|Let’s get some sleep first.'],
      ['Szef nic nie powiedział.|To źle?|Bardzo.|To zostanę tu z wami.', 'Boss didn’t say a word.|Is that bad?|Very.|I’ll stay here with you.']
    ],
    // 41. At dawn the alarm clock changes hands.
    [
      ['Obudzisz mnie jutro?|Przed dzwonkiem?|Kwadrans później.|Zajmę ci miejsce przy stole.', 'Wake me tomorrow?|Before the bell?|A quarter hour after.|I’ll save you a seat.'],
      ['Co tak cyka w szafie?|Budzik.|Czemu w szafie?|Nie chcę, żeby mnie znalazł.', 'What’s ticking in the closet?|The alarm clock.|Why in there?|I don’t want it to find me.'],
      ['Budzik znów dzwoni!|Rzuć nim o ścianę.|Przez twoją ścianę?|Cofam propozycję.', 'That clock again!|Throw it at the wall.|Through your wall?|I take it back.'],
      ['Który dziś dzień?|Sądząc po budziku…|No?|Ten sam co wczoraj.', 'What day is it?|Going by the alarm…|Well?|Same one as yesterday.'],
      ['Pobudka!|Obudź też nocną zmianę.|Właśnie się kładą.|Niech wiedzą, jak to jest.', 'Rise and shine!|Wake the night shift too.|They just went to bed.|Let them see how it feels.']
    ],
    // 42. The first pot of coffee
    [
      ['W kubku zostało pół.|Bierz.|A ty?|Już się budzę na twój widok.', 'Half a cup left.|Have it.|What about you?|You brighten my morning.'],
      ['Ta kawa stawia na nogi.|Naprawdę?|Wlej do czaszki.|O, już idzie.', 'This coffee wakes the dead.|Really?|Pour it in that skull.|There it goes.'],
      ['Gdzie moja kawa?|Była podpisana?|Była.|To dobrze pamiętam smak.', 'Where’s my coffee?|Had your name on it?|Yes.|Then I remember the taste.'],
      ['Poproszę coś mocnego.|Podwójną?|Poduszkę.|To ty trzymaj dzbanek.', 'I need something strong.|A double?|A sleeping draught.|Here, hold the pot.'],
      ['Co tak pachnie?|Pierwsza kawa dnia.|Czemu wszyscy biegną?|Jest też ostatnia.', 'What smells so good?|First coffee of the day.|Why the stampede?|It’s also the last.']
    ],
    // 43. Sunrise underground
    [
      ['Jak wygląda wschód słońca?|Zgaś pochodnię.|I co?|Teraz zapal. Pomału.', 'What does sunrise look like?|Put out the torch.|And now?|Light it. Slowly.'],
      ['Podobno już świta.|Kto widział?|Kret.|Wiarygodne źródło.', 'Apparently it’s dawn.|Says who?|A mole.|Reliable witness.'],
      ['Kto tu namalował okno?|Za ciemno było.|Na mojej tarczy?|Trzeba było ją umyć.', 'Who painted this window?|It was dark in here.|On my shield?|You should clean it more.'],
      ['Prześpimy wschód słońca.|Znowu?|To już piąty raz.|Zaczyna nam wychodzić.', 'We’ll sleep through sunrise.|Again?|Fifth time in a row.|We’re getting good at it.'],
      ['Kogut pieje.|Mamy koguta?|Mamy praktykanta.|Niech poprawi końcówkę.', 'A rooster crowing!|We have a rooster?|We have an intern.|Tell him to work on the ending.']
    ],
    // 44. Time to punch in
    [
      ['Wpiszesz mnie na listę?|Jesteś tu od świtu.|Skąd wiesz?|Czyje to ślady na suficie?', 'Sign me in?|You’ve been here since dawn.|How do you know?|Whose tracks are on the ceiling?'],
      ['Pieczątka na wejściu?|Przyłóż łapę.|Do czego?|Teraz już do niczego.', 'Do we stamp in?|Give me your paw.|Where do I put it?|Too late. Done.'],
      ['Spóźnienie o minutę.|Przecież zegar stoi.|I właśnie dlatego…|Nie zaczynaj.', 'A minute late.|That clock is broken.|All the more reason…|Don’t start.'],
      ['Gdzie lista obecności?|Pod głową szefa.|Znowu tu nocował?|Zaznacz obecność za jutro.', 'Where’s the register?|Under the boss’s head.|Slept here again?|Mark him in for tomorrow.'],
      ['Liczymy do dziesięciu!|Osiem, dziewięć…|Kogo brak?|Tego, co liczy.', 'Count off to ten!|Eight, nine…|Who’s missing?|The one doing the counting.']
    ],
    // 45. A safety audit
    [
      ['Trzeba oznaczyć dół.|Przyniosę kredę.|I drabinę.|Jesteś tam na dole?!', 'We should mark this pit.|I’ll bring chalk.|And a ladder.|You’re down there?!'],
      ['Kask chroni przed gruzem.|A przed ogrem?|Na to mamy drugi kask.|Dla ogra?', 'Hard hats stop falling rocks.|And ogres?|That takes a second hat.|For the ogre?'],
      ['Znowu otwarty właz!|Jest ostrzeżenie.|Od spodu!|Pomaga w drodze powrotnej.', 'Hatch left open again!|There’s a warning.|Underneath!|Useful on the way back.'],
      ['Przerwa na odpoczynek.|A kontrola?|Też odpoczywa.|Na wszelki wypadek nie chrap.', 'Time for a break.|What about the inspector?|Also on break.|Better keep the snoring down.'],
      ['Alarm próbny za trzy…|Już uciekają!|Wpisz sukces.|Ciebie też mam wpisać?', 'Fire drill in three…|They’re running already!|Mark it a success.|Should I count you too?']
    ],
    // 46. A plumber for the trap drain
    [
      ['Słyszysz kapanie?|Trzymaj wiadro.|A ty gdzie?|Po drugie. Jeszcze tu wrócę.', 'Hear that drip?|Hold this bucket.|Where are you going?|To get another. I’ll be back.'],
      ['Rura śpiewa.|Kiedy odkręcasz?|Gdy zakręcam.|Ma gust.', 'The pipe sings.|When you turn the tap on?|When I turn it off.|Good taste.'],
      ['Kto zatkał odpływ?|Wyjmij tę skarpetę.|To rękawica.|To wyjmij łapę.', 'Who clogged the drain?|Pull out that sock.|It’s a glove.|Let go of the pipe, then.'],
      ['To już ostatni przeciek?|Tak.|Na pewno?|Na tym piętrze.', 'Last leak?|Yes.|You sure?|On this floor.'],
      ['Woda wróciła!|W kranie?|W korytarzu.|Zwołajmy flotę.', 'The water’s back!|In the tap?|In the corridor.|Summon the fleet.']
    ],
    // 47. Occupational training
    [
      ['Pokażesz mi ten unik?|Patrz na kolana.|Twoje?|Nie. Na te, które nadlatują.', 'Show me that dodge?|Watch the knees.|Yours?|No. The incoming ones.'],
      ['Kurs języka ludzi.|Znam dwa słowa.|Jakie?|Uciekaj, głupcze!', 'Human language class.|I know two words.|Which ones?|Run, fool!'],
      ['Trzeci raz pokazuję.|A ja trzeci raz patrzę.|Zamknij książkę.|To moje notatki!', 'Third demonstration.|Third time I’ve watched.|Put the book away.|These are my notes!'],
      ['Ile jeszcze ćwiczeń?|Jedno.|Co ćwiczymy?|Leżenie w zasadzce.', 'How many drills left?|One.|What’s the subject?|Lying in wait.'],
      ['Kto chce być bohaterem?|Ja!|Reszta na miejsca.|Chwileczkę…', 'Who wants to play the hero?|Me!|Everyone else, take aim.|Hang on…']
    ],
    // 48. A suspicious parcel
    [
      ['Ciężka ta paczka?|Chwyć z drugiej strony.|Już trzymam.|To kto jest w środku?', 'Heavy parcel?|Grab the far end.|Got it.|Then who’s inside?'],
      ['Paczka do rąk własnych.|Skąd mam wiedzieć czyich?|Sama cię złapie.|O.', 'Personal delivery.|Whose hands do I need?|It’ll grab yours.|Oh.'],
      ['Ta skrzynka warczy.|Na ciebie.|Czemu?|Pamięta reklamację.', 'That crate growls.|At you.|Why me?|It remembers the complaint.'],
      ['Paczka ma napis „góra”.|To dobrze.|Na spodzie.|Oj.', 'This crate says “up”.|That’s helpful.|On the bottom.|Oh dear.'],
      ['Uwaga, kruche!|Daj, złapię!|…|Złapię następne.', 'Careful, fragile!|Throw it here!|…|I’ll catch the next one.']
    ],
    // 49. The afternoon snack
    [
      ['Mam dwie połówki.|Dla mnie też?|Tak, tę większą.|Udawajmy, że są równe.', 'I’ve got two halves.|One for me?|Yes, the bigger one.|Let’s pretend they’re equal.'],
      ['Co jest w tej bułce?|Niespodzianka.|Rusza się.|Już wie.', 'What’s in this bun?|A surprise.|It’s moving.|It knows.'],
      ['Tego ciastka nie ruszaj.|Czemu?|Jest moje.|Było bardzo dobre.', 'Hands off that biscuit.|Why?|It’s mine.|It was lovely.'],
      ['Kto idzie po dokładkę?|Ja nie.|Dlaczego?|Ledwo tu wracam z pierwszą.', 'Who’s getting seconds?|Not me.|Why?|I barely got back with the first.'],
      ['Uwaga na okruszki.|Będą szczury?|Już są.|Przyniosły ser.', 'Watch those crumbs.|Will they bring rats?|Already here.|They brought cheese.']
    ],
    // 50. A game of cards
    [
      ['Naucz mnie gry w karty.|Widzisz tę damę?|Widzę.|Nie mów mi tego przy stole.', 'Teach me to play cards.|See that queen?|Yes.|Never tell me that at the table.'],
      ['As w rękawie?|Nie mam rękawów.|A to co?|Kieszeń na asy.', 'Ace up your sleeve?|No sleeves.|Then what’s that?|An ace pocket.'],
      ['Tasujesz trzeci raz.|Karty są krzywe.|Karty czy zasady?|Daj mi chwilę.', 'Third shuffle already.|The cards are crooked.|Cards or rules?|Give me a minute.'],
      ['Wygrywam?|Wszyscy spasowali.|Czemu?|Trzy godziny na twój ruch.', 'Am I winning?|Everyone folded.|Why?|Your turn took three hours.'],
      ['Pokaż karty!|Proszę.|Jedna jest moja.|Tak się właśnie wygrywa.', 'Show your hand!|Here.|One of those is mine.|That’s how it’s done.']
    ],
    // 51. A walk on the bridge
    [
      ['Spacer po obiedzie?|A jeśli się urwie?|Pójdziemy bliżej ściany.|Złap mnie za rękę.', 'Walk off lunch?|What if the bridge snaps?|We’ll stay near the wall.|Hold my hand.'],
      ['Doliczę do stu kroków.|Most ma osiem.|Tam i z powrotem.|Będę na mecie.', 'I’ll do a hundred steps.|The bridge is eight long.|Back and forth.|I’ll be at the finish.'],
      ['Zejdź mi z drogi.|Idź drugą stroną.|Nie ma drugiej!|To poczekaj na swoją.', 'Out of my way.|Use the other side.|There isn’t one!|Wait your turn, then.'],
      ['Jak daleko do ławki?|Za mostem.|A stąd?|Też za mostem.', 'How far to the bench?|Across the bridge.|And from here?|Still across the bridge.'],
      ['Sznur puścił!|Który?!|Od spodni.|Przerwa w ruchu!', 'The rope snapped!|Which rope?!|My belt.|Close the bridge!']
    ],
    // 52. Borrowed books
    [
      ['Którą stronę czytasz?|Czternastą.|Poczekasz na mnie?|Zacznę od pierwszej.', 'Which page are you on?|Fourteen.|Wait for me?|I’ll start again.'],
      ['To poradnik ciszy?|Tak.|Czemu pusty?|Najlepszy rozdział.', 'A guide to silence?|Yes.|Why is it blank?|Best chapter.'],
      ['Kto zagiął rogi?!|Książce?|A komu?|Już mi lepiej.', 'Who bent the corners?!|On the book?|What else?|What a relief.'],
      ['Strasznie długi ten tom.|To spis treści.|A dalej?|Drugi tom.', 'This book goes on forever.|That’s the index.|What’s next?|Volume two.'],
      ['Kto chce czytać na głos?|Ja!|Od słowa „potwór”.|A mogę ryknąć?', 'Who wants to read aloud?|Me!|Start at “monster”.|Can I roar instead?']
    ],
    // 53. Night patrol
    [
      ['Nie zasnę na warcie.|Pogadamy?|Do rana?|Dziś moja kolej ci pomóc.', 'I won’t fall asleep on watch.|Want to talk?|Until dawn?|My turn to help you.'],
      ['Hasło?|Cisza.|Prawidłowo.|Może teraz jej spróbujemy?', 'Password?|Silence.|Correct.|Shall we try some?'],
      ['Kto tam?!|Przecież to ja.|A cień?|Wraca ze mną.', 'Who goes there?!|It’s me, remember?|And the shadow?|It’s with me.'],
      ['Została godzina.|Mówiło się tak godzinę temu.|Teraz naprawdę.|Obudź mnie za dwie.', 'An hour left.|You said that an hour ago.|For real this time.|Wake me in two.'],
      ['Słyszę kroki!|Stać, kto idzie!|Echo.|Aresztuj oba.', 'Footsteps!|Halt! Who goes there?|An echo.|Arrest them both.']
    ],
    // 54. An orphaned candle
    [
      ['Knot się kończy.|Przysuń krzesło.|Zobaczysz tekst?|Ty mi przeczytasz.', 'The wick’s almost gone.|Pull up a chair.|Can you still see the text?|You can read it to me.'],
      ['Ta świeca pachnie jabłkiem.|A tamta?|Spalonym jabłkiem.|To jeszcze chwila.', 'This candle smells of apple.|The other one?|Burnt apple.|Give it a moment.'],
      ['Zgaś światło!|Boję się ciemności.|No i?|Będę się bać za nas dwoje.', 'Put that light out!|I’m scared of the dark.|So?|I’ll be scared for both of us.'],
      ['Płomień tańczy.|Patrz na niego.|Po co?|Oczy się same zamkną.', 'The flame dances.|Watch it.|Why?|Your eyes will close.'],
      ['Do kogo ta świeczka?|Do jubilata.|A tort?|W drodze był zakręt.', 'Who’s that candle for?|The birthday kid.|Where’s the cake?|There was a sharp turn.']
    ],
    // 55. Telltale snores
    [
      ['Jeśli chrapię, szturchnij.|Czym?|Łokciem.|Dobrze. Odłożę kij.', 'Nudge me if I snore.|With what?|Your elbow.|Good. I’ll put the stick away.'],
      ['Tu ktoś piłuje drewno.|To chrapanie.|A trociny?|Ma drewniane zęby.', 'Someone’s sawing wood.|That’s snoring.|And the sawdust?|Wooden teeth.'],
      ['Przez ciebie nie śpię.|Przez ścianę też słychać?|Jeszcze jak.|Zasłoń dziurkę od klucza.', 'You’re keeping me up.|You can hear it through the wall?|Every bit.|Cover the keyhole.'],
      ['Przestało chrapać.|Na chwilę.|Skąd wiesz?|Nabiera powietrza.', 'The snoring stopped.|Just for a moment.|How do you know?|Taking a breath.'],
      ['Co za zgodny rytm!|Chrapią na trzy głosy.|Brakuje basu.|Zaraz dołączę.', 'Perfect rhythm!|Three-part snoring.|Needs a bass.|I’ll join them in a minute.']
    ],
    // 56. A dream in need of an ending
    [
      ['Śniło mi się morze.|Jakie jest?|Wielkie i słone.|Jak zupa, tylko bez kości.', 'I dreamt of the sea.|What’s it like?|Huge and salty.|Like soup without the bones.'],
      ['We śnie latam.|Na skrzydłach?|Na miotle.|Pożycz na rano.', 'I fly in my dreams.|On wings?|On a broom.|Lend it to me in the morning.'],
      ['We śnie ty tu rządzisz.|I jak mi idzie?|Budzą się z krzykiem.|Z szacunku.', 'In my dream you’re in charge.|How am I doing?|They wake up screaming.|Out of respect.'],
      ['Nie pamiętam końca snu.|Zamknij oczy.|A jeśli się nie uda?|Wymyślimy lepszy.', 'I forget how my dream ended.|Close your eyes.|What if it doesn’t work?|We’ll make up a better one.'],
      ['Mam sen o złocie.|A ja o smoku.|To ten sam sen!|Zaraz się spotkamy!', 'I’m dreaming of gold.|And I’m dreaming of a dragon.|Same dream!|See you in a minute!']
    ],
    // 57. Regulars meeting again after a wave
    [
      ['No, oboje cali.|Nie ruszaj się.|Co jest?|Policzę ci palce.', 'We both made it.|Hold still.|What’s wrong?|Let me count your fingers.'],
      ['Znowu przy tym stoliku.|Możemy zmienić.|Stolik?|Temat. Jak tam plecy?', 'Our usual table again.|We could change it.|The table?|The subject. How’s your back?'],
      ['Nie masz mi czegoś oddać?|Oddaję.|To nie moja łyżka.|Weź dwie.', 'Don’t you owe me something?|Here you go.|That isn’t my spoon.|Have two.'],
      ['Tym razem bez gadania?|Bez.|Już?|Tak. Zostań jeszcze.', 'No talking this time?|None.|Starting now?|Yes. Stay a while.'],
      ['Zakład jak ostatnio?|O cały kufel?|O dwa.|Kto będzie świadkiem?', 'Same bet as last time?|A full mug?|Two.|Who’ll witness it?']
    ],
    // 58. Old allies
    [
      ['Znowu ramię w ramię?|Wiesz, gdzie mnie znaleźć.|A jak nie wrócę?|To ja znajdę ciebie.', 'Side by side again?|You know where to find me.|What if I don’t come back?|Then I’ll find you.'],
      ['Pamiętasz nasz tajny znak?|Mrugnięcie?|Dwa mrugnięcia.|To wyciągnij mi ten pyłek.', 'Remember our secret signal?|A wink?|Two winks.|Get this dust out of my eye.'],
      ['Mamy wyglądać groźnie.|Nie uśmiechaj się.|To przez ciebie!|Dobra. Stań tyłem.', 'We need to look scary.|Stop smiling.|You’re making me laugh!|Fine. Turn around.'],
      ['Przypilnuj mi miejsca.|Na ile?|Na jeden sen.|Jak zwykle dwa, rozumiem.', 'Save my spot.|How long?|One nap.|Two as usual, then.'],
      ['Kto ma klucz do spiżarni?|Nie patrz tak na mnie.|Nie muszę.|Dobra, chodź.', 'Who has the pantry key?|Don’t give me that look.|I don’t have to.|Fine. Come on.']
    ],
    // 59. Old rivals
    [
      ['Zawieszenie broni?|Do końca przerwy.|Ręka?|Trzymaj, ale oddaj.', 'Truce?|Until break’s over.|Shake on it?|Give the hand back after.'],
      ['Ty tu znowu?|To też moje miejsce pracy.|Wciąż?|Też mnie to dziwi.', 'You again?|I work here too.|Still?|Surprises me too.'],
      ['Jesteśmy kwita.|Zapominasz o drzwiach.|Których?|Tych, co były tutaj.', 'We’re even.|You forgot the door.|Which door?|The one that used to be here.'],
      ['Odłóżmy spór do jutra.|Jutro mam wolne.|Pojutrze?|Po śniadaniu.', 'Let’s fight tomorrow.|I’m off tomorrow.|Day after?|After breakfast.'],
      ['Rewanż!|Przy świadkach!|Do pierwszej krwi?|Do pierwszej skargi.', 'Rematch!|With witnesses!|First blood?|First complaint.']
    ],
    // 60. A name from the previous raid, superseded on the honour board
    [
      ['{old} znika z tablicy.|A zdjęcie?|Mam w kieszeni.|Przypnij tu, obok.', '{old} is off the board.|What about the picture?|In my pocket.|Pin it here, beside the new one.'],
      ['{w} na samej górze!|A gdzie {old}?|Piętro niżej.|Szybki zjazd.', '{w} at the very top!|Where’s {old}?|One floor down.|That was quick.'],
      ['Wczoraj {old}, dziś {w}.|A jutro?|Na pewno nie ty.|Założymy się?', 'First {old}, now {w}.|And tomorrow?|Anyone but you.|Wanna bet?'],
      ['Znowu zmiana tabliczki.|Komu teraz?|{w}.|Obudź mnie, jak powieszą moją.', 'Another nameplate.|For whom?|{w}.|Wake me when they put up mine.'],
      ['{w} przejmuje koronę!|A co na to {old}?|Że ciasna.|Zróbmy większą!', '{w} takes the crown!|What did {old} say?|It’s too tight.|Make a bigger one!']
    ],
    // 61. The same winner twice in a row
    [
      ['{w} drugi raz z rzędu!|Można tak?|Można.|Nauczymy się razem?', '{w} again! Two in a row!|Is that allowed?|Yes.|Let’s learn how.'],
      ['Tablica wciąż ta sama.|{w} znów wygrywa.|Nie trzeba myć.|To też zwycięstwo.', 'Same board as before.|Another win for {w}.|No cleaning needed.|That’s a win too.'],
      ['{w} znowu na podium.|Przecież widzę.|Nie patrz tak.|Podium jest moje.', '{w} on the podium again.|I can see.|Don’t glare.|I built that podium.'],
      ['Znów {w}. Co za forma.|Pewnie dużo śpi.|Spróbujemy?|Już próbuję.', '{w} again. What a streak.|Must get plenty of sleep.|Shall we try?|Already trying.'],
      ['Medal dla {w}!|Przecież już ma.|Daj drugi.|Niedługo zabraknie szyi.', 'A medal for {w}!|Already got one.|Give another.|Running out of neck.']
    ],
    // 62. The avenger remains on the board
    [
      ['{a} dalej wisi na tarczy.|Wymienić papier?|Jeszcze nie.|Przyniosę klej.', '{a} is still on the target.|Fresh paper?|Not yet.|I’ll get glue.'],
      ['{a} wraca jak bumerang.|Znasz się na bumerangach?|Tak.|To czemu ciągle masz guza?', '{a} keeps coming back.|Like a boomerang.|I’m good with those.|What’s that lump, then?'],
      ['Znów {a}.|Kto pilnował wyjścia?|Ty.|To jest wejście.', 'It’s {a} again.|Who watched the exit?|You did.|That’s the entrance.'],
      ['Na plakacie znowu {a}.|Wiem.|Przestało cię to ruszać?|Rezerwuję czas na strach.', 'Another poster of {a}.|I know.|Doesn’t it bother you?|I save my panic for later.'],
      ['{a} znów na liście!|Znamy już słaby punkt?|Ten papier.|Rozdaj rzutki!', '{a} made the list again!|Know the weak spot yet?|The paper.|Hand out the darts!']
    ],
    // 63. Returning to work after losing the previous Heart
    [
      ['Jesteśmy z powrotem.|Nie wszyscy.|Zostawmy wolne krzesło.|I kubek.', 'We’re back.|Not all of us.|Let’s leave an empty chair.|And a cup.'],
      ['Pamiętasz tamtą ciszę?|Po przegranej?|Tak.|Teraz chrapie pół sali.', 'Remember the silence?|After we lost?|Yes.|Now half the room is snoring.'],
      ['Ktoś odmalował tę rysę.|Została pod spodem.|Wiesz skąd?|Tak. Nie pytaj.', 'They painted over that crack.|Still underneath.|Know how it got there?|Yes. Don’t ask.'],
      ['Pierwsza spokojna noc.|Zostaw świecę.|Boisz się?|Chcę widzieć, że tu jesteś.', 'First peaceful night.|Leave the candle.|Scared?|I want to see you’re here.'],
      ['Nowy początek!|Znowu?|Masz lepszy pomysł?|Tym razem zacznijmy od ciasta.', 'A fresh start!|Again?|Any better ideas?|Let’s start with cake this time.']
    ],
    // 64. One more loss
    [
      ['Znowu się nie udało.|Przyjdź jutro wcześniej.|Po co?|Poćwiczymy razem.', 'We lost again.|Come early tomorrow.|What for?|We’ll practise together.'],
      ['Ile razy można przegrać?|Przestań liczyć.|Dlaczego?|Potrzebuję palców.', 'How often can we lose?|Stop counting.|Why?|I need my fingers back.'],
      ['Miał być lepszy plan.|Był.|I co?|Został w szufladzie.', 'I thought we had a better plan.|We did.|So?|It stayed in the drawer.'],
      ['Może dziś bez odprawy?|Masz coś do dodania?|Tylko tyle.|Zapisuję.', 'Can we skip the debrief?|Anything else to add?|That’s all.|I’ll put it in the minutes.'],
      ['Nie mamy już czym płakać.|Mam wiadro.|Pełne?|Po ostatnim razie.', 'No tears left.|I have a bucket.|Full?|From last time.']
    ]
  ];
  // Three two-turn exchanges per stop. Each group is [A pl,B pl,A en,B en].
  const ydErrands38={
    study:['Pukać?','Znów liczy. Czekaj.','Knock?','Wait. He’s counting again.',
      'Szef patrzy?', 'Udawaj, że pracujesz.', 'Boss looking?', 'Pretend you’re busy.',
      'Podać mu atrament?', 'Jeszcze podpisuje od wczoraj.', 'More ink?', 'He’s still signing yesterday’s pile.'],
    site:['Tu będzie pokój?','Na razie tu jest kurz.','Room going up?','Just the dust.',
      'Podaj młotek.', 'Ktoś nim podparł ścianę.', 'Pass the hammer.', 'It’s holding the wall up.',
      'Tu będzie okno?', 'To dziura po ograch.', 'A new window?', 'That’s where the ogres were.'],
    kitchen:['Kto zamawiał bez kości?','Wyłów te większe.','Boneless, right?','Fish out the big ones.',
      'Co wrzucić do gara?', 'Rzuć cokolwiek. Uchyli się.', 'What goes in the pot?', 'Anything. It’ll duck.',
      'Pachnie czosnkiem.', 'Zaraz przyjdą skargi z krypty.', 'Smells of garlic.', 'Expect complaints from the crypt.'],
    tavern:['Trzymaj kufel prosto!','To podłoga się kiwa.','Hold it level!','The floor’s swaying.',
      'Rachunek proszę.', 'Tylko nie patrz na sumę.', 'The bill, please.', 'Don’t look at the total.',
      'Czego się napijesz?', 'Dzisiaj? Wody. Z daleka.', 'What’ll you have?', 'Water. From far away.'],
    games:['Gdzie biała wieża?','Podpiera stół.','Missing a white rook?','It props up the table.',
      'Jeszcze jedna runda?', 'Za co? Został mi guzik.', 'One more round?', 'All I’ve got is a button.',
      'Kto tu wygrywa?', 'Właściciel stołu.', 'Who’s winning?', 'Whoever owns the table.'],
    sports:['Podaj piłkę!','Tylko bez gryzienia.','Pass the ball!','No biting this one.',
      'Liczy się poprzeczka?', 'Zamknięte oczy liczą podwójnie.', 'Does the crossbar count?', 'Double with your eyes shut.',
      'Sędzia śpi.', 'Bramka i tak za wąska.', 'The referee’s asleep.', 'The goal is still too narrow.'],
    lounge:['Doczytaj do końca.','Brakuje końca.','Read the ending.','Someone tore it out.',
      'Ciii, zasypia.', 'To już trzeci rozdział.', 'Shh, he’s nodding off.', 'Chapter three already.',
      'Dziś czytamy bajkę?', 'To instrukcja obsługi pieca.', 'Another bedtime story?', 'That’s the stove manual.'],
    green:['Komu dokładkę?','Nie patrz im w oczy.','Seconds, anyone?','Avoid eye contact.',
      'Czyj to koc?', 'Teraz mój.', 'Whose blanket is this?', 'Mine now.',
      'Gdzie te wszystkie buty?', 'Łóżka mają krzywe nogi.', 'Where are all the boots?', 'The beds have uneven legs.'],
    undead:['Tu kładziemy zupę?','Tak. Oni mają czas.','Leave the soup here?','Yes. They can wait.',
      'Kość pod poduszką?', 'Czeka na wróżkę.', 'Bone under the pillow?', 'Waiting for the fairy.',
      'Brakuje jednej ręki.', 'Zostaw kartkę na szafce.', 'One arm short.', 'Leave a note on the shelf.'],
    beast:['Porcja dla szczurów.','Cała taca dla jednego?','Rat rations.','An entire tray each?',
      'Kto pogryzł drzwi?', 'Ciężko zawęzić krąg.', 'Who chewed the door?', 'Hard to narrow it down.',
      'Słyszysz mruczenie?', 'Stój. Lubią, gdy uciekasz.', 'Hear that purring?', 'Stay still. They love a chase.'],
    demons:['Woda gorąca?','Sama się gotuje.','Water still hot?','It boils itself.',
      'Podaj sól.', 'Znowu robisz krąg?', 'Pass the salt.', 'Making another circle?',
      'Skąd tyle dymu?', 'Próba generalna.', 'All that smoke?', 'Dress rehearsal.'],
    watch:['Śniadanie na wartę!','Cicho. Pełnią ją przez sen.','Breakfast on duty!','Shh. They’re sleepwalking.',
      'Zmiana warty!', 'A poprzednia już wie?', 'Changing the guard!', 'Did anyone tell the old one?',
      'Odbijemy klucz?', 'Najpierw znajdź drzwi.', 'Get the key back?', 'Find the door first.'],
    steel:['Podaj śrubkę.','Tę od wahadła?','Pass that bolt.','From the pendulum?',
      'Drży ci ręka.', 'Odłóż najpierw ostrze.', 'Your hand’s shaking.', 'Put the blade down first.',
      'Tępe jak łyżka.', 'A to nie łyżka?', 'Blunt as a spoon.', 'Isn’t that a spoon?'],
    iron:['Jak zamknąć tę klatkę?','Z zewnątrz, lepiej wyjdź.','How do we lock this?','From outside. Get out.',
      'Kłódka gotowa.', 'Sprawdź, po której stoisz stronie.', 'Lock’s in place.', 'Check which side you’re on.',
      'Krata znowu skrzypi.', 'Mamy alarm za darmo.', 'The bars squeak again.', 'Free alarm.'],
    alchemy:['Zielone się pieni.','Czyli świeże.','It’s foaming green.','Still fresh, then.',
      'Nie wąchaj!', 'Późno mówisz.', 'Don’t sniff it!', 'A little late.',
      'To miało być błękitne.', 'A ty masz być zielony?', 'It was meant to turn blue.', 'Should you be turning green?'],
    mirrors:['Ktoś za nami chodzi.','Nie patrz w lustro.','We’re being followed.','Ignore the mirror.',
      'Pomachaj odbiciu.', 'Pierwsze mi pomachało.', 'Wave at your reflection.', 'It waved first.',
      'Widzę dwa wyjścia.', 'Wybierz to bez klamki.', 'I see two ways out.', 'Take the one without a knob.'],
    relics:['Słyszysz płacz?','Nie dotykaj lalki.','Hear that crying?','Leave the doll alone.',
      'Do kogo ten szept?', 'Nie odpowiadaj.', 'Who’s whispering?', 'Don’t answer.',
      'Ta lalka mruga.', 'Ona też ma przerwę.', 'The doll blinked.', 'It’s on break too.'],
    hoard:['Przeliczymy skarb?','Po połowie.','Count the gold?','Half each.',
      'Czemu worek jest lżejszy?', 'Gdzieś nam kapie złoto.', 'Why is the bag lighter?', 'We’re leaking gold.',
      'Podaj koronę.', 'Którą z osiemnastu?', 'Hand me the crown.', 'Which of the eighteen?'],
    armory:['Od kogo ta skrzynia?','Pyta o to samo.','Who sent the crate?','It asked about you too.',
      'Przymierz hełm.', 'Już mam dwa.', 'Try on the helmet.', 'I’m wearing two.',
      'Komu taki mały miecz?', 'Do otwierania listów.', 'Who needs such a tiny sword?', 'It’s a letter opener.'],
    ritual:['Kto zdmuchnął świece?','To nie były świece.','Who blew the candles out?','Those weren’t candles.',
      'Kto rozsypał kredę?', 'Nikt nie wychodzi poza linię.', 'Who spilled the chalk?', 'Stay inside the line.',
      'Kocioł coś mówi.', 'Zapytaj, co na kolację.', 'The cauldron’s talking.', 'Ask what’s for supper.'],
    album:['Wymiana kart?','Masz coś z ogrem?','Care to trade?','Got any ogres?',
      'Szukam ostatniej karty.', 'Zajrzyj pod stół.', 'Missing the last card.', 'Look under the table.',
      'Ta jest rzadka.', 'Wiem. Mam osiem.', 'This one’s rare.', 'I know. I have eight.'],
    lairs:['Łóżka zasłane?','Pokryte pajęczyną.','Are the beds made?','Spun by hand.',
      'Czujesz ten zapach?', 'Dla nich to dom.', 'What’s that smell?', 'Smells like home to them.',
      'Kto zajmuje tę norę?', 'Włóż palec i policz do dwóch.', 'Who lives in this hole?', 'Put a finger in and count to two.'],
    workshop:['Gdzie są obcęgi?','Trzymają młotek.','Where are the tongs?','Holding the hammer.',
      'Dokręć jeszcze trochę.', 'Już zostało mi w ręce.', 'A little tighter.', 'It just came off in my hand.',
      'Trzymaj prosto!', 'To podłoga jest krzywa.', 'Keep it straight!', 'The floor’s crooked.'],
    tombs:['Nie tup tak mocno.','Już wstają?','Walk softly.','Are they up yet?',
      'Która to krypta?', 'Zawołaj po nazwisku.', 'Which crypt is it?', 'Call out the family name.',
      'Kto puka od spodu?', 'Przestań odpowiadać.', 'Who’s knocking down there?', 'Stop knocking back.'],
    grotto:['Daj latarnię.','Masz. Jest mokra.','Pass the lantern.','Here. Bit damp.',
      'Ładny kamień.', 'Odłóż. Miał zęby.', 'Pretty rock.', 'Put it down. It had teeth.',
      'Znowu nietoperze?', 'Udają, że ich tu nie ma.', 'More bats?', 'They’re pretending to be invisible.'],
    blueprints:['Tu są tajne przejścia?','Ciii, to sekret.','Any hidden doors?','That’s classified.',
      'Plan do góry nogami.', 'Łatwiej czytać z sufitu.', 'Map’s upside down.', 'Easier to read from the ceiling.',
      'Gdzie ten skrót?', 'Pół dnia drogi stąd.', 'Where’s the shortcut?', 'Half a day’s walk from here.'],
    chronicle:['Znowu nowy rozkaz?','Czekam na streszczenie.','New orders again?','Waiting for the short version.',
      'Gildia znowu pisze?', 'Tym razem bez pogróżek.', 'Another guild letter?', 'No threats this time.',
      'To nasza historia?', 'Tylko wersja oficjalna.', 'Is that our story?', 'Just the official version.']
  };
  // Each room has three serials. The cast and the chosen path stay fixed.
  // Rows: opening, two decisions, and the two corresponding consequences.
  // The job pairs are short office routines, never changes to combat stats.
  const ydOfficeTales38={
    green:[
      {prop:41,jobs:[['watch','sleep'],['work','watch']],script:[
        ['Ktoś ukradł serce budzika.|Sprężynę?|Jest pod twoim łóżkiem.|Cicho. Wreszcie śpią.', 'Someone stole the alarm’s heart.|The spring?|It’s under your bed.|Hush. They’re finally asleep.'],
        ['Nie oddamy sprężyny.|Co z pobudką?|Obudzę każdego po cichu.|Mnie na końcu.', 'Keep the spring.|Who’ll wake us?|I’ll go round and whisper.|Me last, please.'],
        ['Szef chce budzik z powrotem.|Czym go nakręcić?|Załóż dwie sprężyny.|Obudzi też sąsiadów.', 'The boss wants his clock back.|How do I wind it?|Fit two springs.|That’ll wake the neighbours.'],
        ['Pierwsza cicha pobudka.|Wszyscy wstali?|Poza tobą.|Przecież jestem na końcu.', 'First quiet morning.|Everyone up?|Except you.|I’m last, remember?'],
        ['Dzwonił trzy razy!|W koszarach?|Raz tutaj. Dwa piętra wyżej.|Złap go, zanim spadnie!', 'Three rings!|Here in the barracks?|Once here. Twice upstairs.|Catch it before it falls!']
      ]},
      {prop:'mushroom',jobs:[['eat','eat'],['watch','work']],script:[
        ['Pod łóżkiem rośnie grzyb.|Jadalny?|Przynieś talerze.|Najpierw zapytaj grzyba.', 'There’s a mushroom under the bed.|Edible?|Get the plates.|Ask it first.'],
        ['Są już trzy grzyby.|Zostawmy najmniejszy.|Po co?|Na przyszłe śniadanie.', 'There are three now.|Leave the smallest one.|Why?|For next breakfast.'],
        ['Grzyb zajął dolną pryczę.|Bierzemy czynsz.|W czym zapłaci?|W kapeluszach.', 'It’s taken the bottom bunk.|Charge it rent.|What can it pay in?|Caps.'],
        ['Kto ma ochotę na omlet?|Z grzybami?|Z własnego ogródka.|Będę podlewać po kolacji.', 'Who wants an omelette?|With mushrooms?|Homegrown.|I’ll water them after supper.'],
        ['Nasz lokator nie zapłacił.|Wyrzucamy?|Sam wyszedł.|Kto teraz posprząta?', 'Our tenant hasn’t paid.|Eviction?|Walked out on its own.|Who gets to clean up?']
      ]},
      {prop:'laundry',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Czyje to spodnie?|Zielone?|Wszystkie są zielone.|To po co pytasz?", "Whose trousers are these?|Green ones?|They’re all green.|Why ask then?"],
        ["Wszyjmy imiona.|Igła jest?|Tak. Jak się piszesz?|Pokaż, narysuję.", "Let’s sew names inside.|Got a needle?|How do you spell yours?|Here, I’ll draw it."],
        ["Kto pierwszy wstaje, ten wybiera.|Zgoda.|To ja już nie śpię.|Jeszcze się nie położyliśmy.", "First one up gets first pick.|Deal.|I’m up.|We haven’t gone to bed yet."],
        ["Mam twoje spodnie.|Skąd wiesz?|Gryzą mnie w udo.|Poznały cię!", "I’ve got your trousers.|How can you tell?|They’re biting my leg.|They know you!"],
        ["Nikt nie spał?|Nikt.|I tak są za krótkie.|To były rękawy.", "Nobody slept?|Nobody.|Still too short.|Those were sleeves."]
      ]}
    ],
    beast:[
      {prop:'egg',jobs:[['work','watch'],['watch','sleep']],script:[
        ['Co to za jajko?|Leżało pod drzwiami.|Jeszcze ciepłe.|Przyniosę słomę.', 'Whose egg is this?|Found it by the door.|Still warm.|I’ll bring straw.'],
        ['Stuka od środka!|Odpowiedz.|Ile razy?|Tyle, ile masz serc.', 'It’s tapping inside!|Tap back.|How many times?|Once for each heart.'],
        ['A jeśli to smok?|Zanieśmy za próg.|A jeśli wróci?|Zmiana warty co godzinę.', 'What if it’s a dragon?|Put it outside.|What if it comes back?|Hourly watches.'],
        ['Co się wykluło?|Małe i włochate.|Teraz ty karmisz.|A ty pilnujesz, żeby nie jadło mnie.', 'What hatched?|Small and furry.|Your turn to feed it.|Keep it from eating me.'],
        ['Sprawdź, co pod drzwiami.|Skorupka.|Gdzie reszta?|Chrapie pod twoim łóżkiem.', 'Check the doorstep.|An eggshell.|Where’s the rest?|Snoring under your bed.']
      ]},
      {prop:'bone',jobs:[['talk','work'],['work','watch']],script:[
        ['Pamiętasz ten zapach?|Kość z pierwszej wyprawy!|Pękła na pół.|Szukamy drugiej części?', 'Remember this smell?|Our first expedition bone!|It broke in half.|Find the other half?'],
        ['Trop prowadzi do pająka.|Ma tę kość?|Wplątała się w sieć.|Pomóż mi rozplątać.', 'The trail leads to the spider.|Has it got the bone?|It’s stuck in the web.|Help me untangle it.'],
        ['Za dużo tropów.|Wykopmy wszystko.|Razem z podłogą?|Od czego mamy pazury?', 'Too many trails.|Dig it all up.|Even the floor?|What are claws for?'],
        ['Obie połówki pasują.|Skleisz?|Nie. Jedna dla ciebie.|Ale chowamy je razem.', 'A perfect fit.|Glue them?|No. One half each.|Let’s bury them together.'],
        ['Ile kości?|Cały dół.|Znaleźliśmy tę naszą?|Będę tu sortować do rana.', 'How many bones?|A pit full.|Did we find ours?|I’ll be sorting till dawn.']
      ]},
      {prop:'tracks',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Czyje są te ślady?|Moje.|A te mniejsze?|Nie mam pojęcia.", "Whose tracks are those?|Mine.|And the little ones?|No idea."],
        ["Zostawmy mu miskę.|Co je?|Nie wiem.|Dam dwie.", "Leave it a bowl.|What does it eat?|No idea.|I’ll leave two."],
        ["Zamknij drzwi.|A jak już tu jest?|To otwórz.|Zdecyduj się.", "Shut the door.|What if it’s inside?|Open it.|Make up your mind."],
        ["Miska pusta?|Jednej w ogóle nie ma.|A ślady?|Trochę większe.", "Empty bowl?|One’s gone entirely.|And the tracks?|A little bigger."],
        ["Już wiem, kto to.|Kto?|Masz dziurę w bucie.|A, mały palec.", "Mystery solved.|Who was it?|Your boot has a hole.|Ah. My little toe."]
      ]}
    ],
    undead:[
      {prop:'hand',jobs:[['work','talk'],['watch','work']],script:[
        ['Ta dłoń nie jest moja.|Sprawdź podpis.|Inicjały na kciuku.|Kto tu ma trzy imiona?', 'This hand isn’t mine.|Check the signature.|Initials on the thumb.|Who has three names here?'],
        ['Dłoń chce coś napisać.|Daj jej kredę.|Co tam jest?|Adres zwrotny.', 'The hand wants to write.|Give it chalk.|What’s that?|A return address.'],
        ['Dłoń zna szyfr do zamka.|Nie wypuszczaj jej.|Za późno.|Łap za mały palec!', 'The hand knows the code.|Don’t let it out.|Too late.|Grab the pinkie!'],
        ['Przyszła pocztówka z krypty.|Od właściciela?|Od dłoni.|Ładny charakter pisma.', 'Postcard from the crypt.|From the owner?|From the hand.|Lovely handwriting.'],
        ['Złapana?|Tak, ale nie sama.|Ile ich jest?|Licz po pięć.', 'Caught it?|Yes. It brought friends.|How many?|Count in fives.']
      ]},
      {prop:54,jobs:[['sleep','talk'],['watch','sleep']],script:[
        ['W pustej trumnie pali się światło.|Ktoś wrócił?|Zajrzymy?|Najpierw zapukaj.', 'There’s light in the empty coffin.|Someone back?|Shall we look?|Knock first.'],
        ['Ktoś tu czyta po nocach.|Przynieś zakładkę.|A potem?|Niech dokończy rozdział.', 'Someone reads here at night.|Bring a bookmark.|And then?|Let them finish the chapter.'],
        ['Ciągle się świeci.|Zgaś.|Przez zamknięte wieko?|Dmuchaj przez szczelinę.', 'Still glowing.|Blow it out.|Through a closed lid?|Try the crack.'],
        ['Teraz czyta na głos.|Boję się zakończenia.|Zasypiasz w połowie.|Dlatego się boję.', 'Now they read aloud.|I dread the ending.|You sleep through it.|That’s why.'],
        ['Zgasło.|I dobrze.|A teraz świeci u mnie.|Przestaw trumnę.', 'It went out.|Good.|Now it’s in mine.|Move your coffin.']
      ]},
      {prop:'letter',jobs:[['talk','work'],['watch','sleep']],script:[
        ["List do zmarłego.|Do którego?|Jest tylko data.|Pokaż rok.", "A letter for the deceased.|Which one?|Just a date.|Show me the year."],
        ["To rocznik z dolnej półki.|Zaniesiesz?|Zaniesiemy.|Wezmę drabinę.", "That year’s on the bottom shelf.|Take it over?|Together.|I’ll get the ladder."],
        ["Zwróćmy nadawcy.|Nie ma adresu.|Jest pieczęć.|To ślad po kubku.", "Return to sender.|No address.|There’s a seal.|That’s a coffee stain."],
        ["Jest odpowiedź!|Co pisze?|„Dziękuję za pamięć”.|Pamięta nas?", "A reply!|What does it say?|“Thanks for remembering.”|They remember us?"],
        ["List wrócił.|Znowu?|Ktoś dopisał adres.|Przecież to moje łóżko.", "It came back.|Again?|Someone added an address.|That’s my bed."]
      ]}
    ],
    demons:[
      {prop:'duck',jobs:[['talk','sleep'],['work','watch']],script:[
        ['Kto puścił kaczkę do wanny?|Sama wpłynęła.|Przez odpływ?|Ma swoje dojścia.', 'Who put a duck in the bath?|Swam in.|Through the drain?|She has connections.'],
        ['Dajmy jej imię.|Księżna?|Za mało.|Księżna Wszystkich Miednic.', 'Let’s name her.|Duchess?|Too modest.|Duchess of All Washbasins.'],
        ['Kaczka zajmuje mój ręcznik.|Wyproś ją grzecznie.|Próbuję od godziny.|Daj szczotkę.', 'The duck’s on my towel.|Ask her nicely.|Tried that for an hour.|Fetch a brush.'],
        ['Księżna zasnęła.|Nie budź jej.|A kąpiel?|Dziś myjemy się na palcach.', 'The Duchess is asleep.|Don’t wake her.|What about our bath?|We bathe on tiptoe.'],
        ['Gdzie szczotka?|W gnieździe.|A ręcznik?|Też. Pilnuj mydła.', 'Where’s the brush?|In the nest.|My towel?|Same. Guard the soap.']
      ]},
      {prop:42,jobs:[['eat','talk'],['sleep','work']],script:[
        ['Para pachnie miętą.|To moja herbata.|W całej łaźni?|Torebka wpadła do pieca.', 'The steam smells of mint.|That’s my tea.|In the whole bathhouse?|The bag fell into the furnace.'],
        ['Przynieś kubki.|Dla wszystkich?|Każdy chce spróbować.|Wlej prosto z czajnika.', 'Bring cups.|For everyone?|Everybody wants a taste.|Pour straight from the kettle.'],
        ['Trzeba wywietrzyć.|Tylko bez przeciągu.|Które drzwi otworzyć?|Wszystkie naraz!', 'We need fresh air.|No draughts.|Which door should I open?|All of them!'],
        ['Miętowa godzina otwarta!|Został miód?|Pół słoika.|Już lecę po łyżki.', 'Mint hour starts now!|Any honey left?|Half a jar.|I’ll get the spoons.'],
        ['Zimno…|Podaj ręcznik.|Ostatni zamarzł.|Rozpal piec jeszcze raz.', 'So cold…|Pass a towel.|The last one froze.|Light the fire again.']
      ]},
      {prop:'candle',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Twoja świeca nie gaśnie.|Dmuchnij.|Dmucham.|No tak. Ogniem.", "Your candle won’t go out.|Blow on it.|I am.|Right. Fire."],
        ["Pożyczymy wiadro?|Mam czapkę.|Nie szkoda ci jej?|Trochę.", "Borrow a bucket?|I have a hat.|You sure about the hat?|Not really."],
        ["Niech sobie płonie.|W nocy też?|Zasłoń oczy.|Wszystkie?", "Let it burn.|All night?|Cover your eyes.|All of them?"],
        ["Zgasła!|A czapka?|Przymierz.|Ciepła.", "It’s out!|And the hat?|Try it on.|Warm."],
        ["Całą noc było jasno.|Nie dało się spać?|Za to mam za sobą całą książkę.|Którą?", "It was bright all night.|Couldn’t sleep?|I read a book.|Which one?"]
      ]}
    ],
    watch:[
      {prop:'bell',jobs:[['watch','talk'],['work','sleep']],script:[
        ['Dzwon ma pęknięcie.|Jak brzmi?|Jak płacz dziecka.|Kto ma dobry słuch?', 'The bell’s cracked.|How does it sound?|Like a crying baby.|Who’s got a good ear?'],
        ['A gdyby dodać mały dzwonek?|Jeden na alarm.|Drugi na obiad.|Nie pomyl ich.', 'What about a smaller bell?|One for the alarm.|One for lunch.|Don’t mix them up.'],
        ['Owińmy go kocem.|To uciszy dzwon.|I skargi.|Dobra, trzymaj drabinę.', 'Wrap it in a blanket.|That’ll muffle it.|And the complaints.|Hold the ladder.'],
        ['Dwa krótkie, jeden długi!|Co to znaczy?|Alarm przy obiedzie.|Biorę miskę i hełm.', 'Two short, one long!|What does it mean?|Lunch under attack.|Bowl and helmet, then.'],
        ['Czy był alarm?|Podobno tak.|Kto go słyszał?|Koc.', 'Did the alarm go off?|Apparently.|Who heard it?|The blanket.']
      ]},
      {prop:44,jobs:[['work','watch'],['watch','watch']],script:[
        ['Na liście wart jest wolne miejsce.|Kto odszedł?|Atrament wyblakł.|Pamiętasz imię?', 'A gap on the duty roster.|Who left?|The ink faded.|Remember the name?'],
        ['Sprawdźmy stare grafiki.|O, tutaj jest kleks.|Zetrzyj.|To odcisk łapy!', 'Check the old rosters.|A blot here.|Rub it off.|It’s a paw print!'],
        ['Dopiszmy się oboje.|Na tę samą godzinę?|Będzie bezpieczniej.|Albo głośniej.', 'Let’s both sign up.|For the same hour?|Safer that way.|Or louder.'],
        ['Znalazł się wartownik.|Który?|Ten z ogonem.|Teraz podpisuje się nosem.', 'Found our missing guard.|Which one?|The one with the tail.|Signs with his nose now.'],
        ['Wygodnie ci na warcie?|Ty stoisz na mojej nodze.|Masz jeszcze drugą.|To twoja.', 'Comfy on watch?|You’re standing on my foot.|You’ve got another.|That one’s yours.']
      ]},
      {prop:'keyring',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Mam klucz.|Do czego?|Właśnie cię o to pytam.|Chodź, sprawdzimy.", "I’ve got a key.|What for?|That’s what I’m asking you.|Let’s find out."],
        ["Zostały ostatnie drzwi.|Te bez klamki?|Tak.|Podsadź mnie.", "One door left.|The one with no handle?|Yes.|Give me a boost."],
        ["Oddaj go szefowi.|A jak zapyta, co otwiera?|Powiedz, że wszystko.|Ty oddaj.", "Give it to the boss.|What if he asks what it opens?|Say everything.|You give it back."],
        ["Pasuje?|Tak.|Co jest za drzwiami?|Pęk kluczy.", "Does it fit?|Yes.|What’s behind the door?|A ring of keys."],
        ["Szef go poznał?|Od razu.|I?|Kazał szukać zamka.", "Did the boss recognise it?|Right away.|And?|We’re to find the lock."]
      ]}
    ],
    kitchen:[
      {prop:'onion',jobs:[['eat','work'],['work','eat']],script:[
        ['Zniknęła ostatnia cebula.|Znowu?|Są ślady łap.|Prowadzą do mojego fartucha.', 'Last onion’s gone.|Again?|Paw prints.|Leading to my apron.'],
        ['Zamiast cebuli damy jabłko.|Do gulaszu?|Mogę spróbować?|Masz pierwszą łyżkę.', 'Try an apple instead.|In stew?|Can I taste it?|You get the first spoonful.'],
        ['Zamknij kuchnię.|Kogo szukamy?|Kogoś, komu łzawią oczy.|Wszyscy płaczą z głodu.', 'Lock the kitchen.|Who are we after?|Someone with watery eyes.|Everyone’s crying with hunger.'],
        ['Znowu zamawiają ten gulasz.|Z jabłkiem?|Z całym sadem.|Trzeba obrać gruszki.', 'They want that stew again.|With apple?|With a whole orchard.|Better peel some pears.'],
        ['Mam cebulę!|Gdzie była?|W kieszeni fartucha.|To teraz ty gotujesz.', 'Found the onion!|Where?|In the apron pocket.|Your turn to cook, then.']
      ]},
      {prop:'pancake',jobs:[['work','talk'],['watch','eat']],script:[
        ['Naleśnik przykleił się do sufitu.|Pierwszy?|Pierwszy w tym rzędzie.|Trzeba to jakoś zdjąć.', 'A pancake’s stuck to the ceiling.|The first one?|First in this row.|We should get it down.'],
        ['Stań mi na ramionach.|Podaj łopatkę.|Trzymasz się?|A ty?', 'Stand on my shoulders.|Pass the spatula.|Got a grip?|Have you?'],
        ['Zaczekamy, aż spadną.|Z talerzem?|Po jednym na łeb.|Ustaw ich w kolejce.', 'We’ll wait for them to fall.|With a plate?|One per head.|Line everyone up.'],
        ['Sufit czysty!|A podłoga?|Dziś twoja kolej.|To podaj mi wiadro.', 'Clean ceiling!|What about the floor?|Your turn tonight.|Pass the bucket, then.'],
        ['Jak było na kolacji?|Deszcz naleśników.|Smaczne?|Tylko tynk trochę chrupał.', 'How was supper?|Raining pancakes.|Tasty?|The plaster was crunchy.']
      ]},
      {prop:'broth',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Spróbuj zupy.|Brakuje czegoś.|Soli?|Łyżki.", "Try the soup.|Something’s missing.|Salt?|A spoon."],
        ["Znalazła się łyżka?|Cała szuflada.|Wołaj resztę.|Już stoją.", "Found a spoon?|A whole drawer.|Call the others.|They’re here."],
        ["Daj kubek.|Proszę.|Coś w nim siedzi.|To daj drugi.", "Pass a mug.|Here.|Something lives in it.|Pass another."],
        ["I jak zupa?|Nie wiem.|Nie starczyło?|Zostawili nam garnek.", "How’s the soup?|No idea.|Ran out?|They left us the pot."],
        ["Mogę już pić?|Dmuchaj.|Za gorące?|Nie. Wciąż tam siedzi.", "Can I drink now?|Blow on it.|Too hot?|No. It’s still in there."]
      ]}
    ],
    tavern:[
      {prop:42,jobs:[['talk','work'],['watch','talk']],script:[
        ['Ktoś zostawił tu pusty kufel.|To chyba normalne?|W środku jest list.|No to czytaj.', 'Someone left an empty mug.|Isn’t that normal?|There’s a letter inside.|Read it, then.'],
        ['„Spotkajmy się o północy”.|Bez podpisu?|Dostaw drugi kufel.|I dwa krzesła.', '“Meet me at midnight.”|No signature?|Put out another mug.|And two chairs.'],
        ['„Nie zaglądaj do piwnicy”.|Masz klucz?|Miał być pod beczką.|Wezmę latarnię.', '“Stay out of the cellar.”|Got the key?|Supposed to be under the keg.|I’ll get a lantern.'],
        ['Przyszli oboje.|Kto taki?|Ktoś z kuchni i ktoś z warty.|Niech mają do rana spokój.', 'They both came.|Who?|Someone from kitchen and a guard.|Give them till dawn.'],
        ['Co było w piwnicy?|Drugi list.|Co tym razem?|„Teraz zamknij za sobą”.', 'What was in the cellar?|A second letter.|What did it say?|“Now close the door behind you.”']
      ]},
      {prop:'tab',jobs:[['eat','talk'],['work','watch']],script:[
        ['Na rachunku jest siedem kresek.|Czyich?|Nikt się nie przyznaje.|To będzie długa noc.', 'Seven marks on the tab.|Whose?|Nobody will say.|Long night ahead.'],
        ['Zrzutka po jednej monecie?|Dorzucę dwie.|A ja posprzątam.|Zaraz będzie po długu.', 'A coin each?|I’ll put in two.|I’ll sweep up.|Soon we’ll be square.'],
        ['Zrobimy próbę pisma.|Nie umiem pisać.|Narysuj kreskę.|Chyba już wiem, czyja.', 'Let’s check the handwriting.|I can’t write.|Draw a line.|I think I know whose it is.'],
        ['Dług spłacony.|To kolejka?|Na koszt domu.|Powiedz to głośniej.', 'Debt settled.|Another round?|On the house.|Say that louder.'],
        ['Te kreski to nie rachunek.|A co?|Dni od ostatniej bójki.|Wyzeruj licznik.', 'Those marks aren’t a tab.|Then what?|Days since the last brawl.|Reset the counter.']
      ]},
      {prop:'seat',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Kto tu siedział?|Nie wiem.|Zostawił pełny kufel.|To nie był nikt z naszych.", "Who sat here?|No idea.|Left a full mug.|Can’t be one of ours."],
        ["Poczekamy na właściciela.|Długo?|Aż wróci.|Przysuń krzesło.", "Let’s wait for the owner.|How long?|Until they come back.|Pull up a chair."],
        ["Zanieś za ladę.|Nie mogę.|Ciężki?|Przyklejony.", "Take it to the bar.|I can’t.|Heavy?|Glued down."],
        ["Coś ubyło.|Też widzę.|Kto pije?|Zapytaj ducha.", "The level’s dropping.|I see it too.|Who’s drinking?|Ask the ghost."],
        ["Kto przykleił kufel?|Karczmarz.|Po co?|Trzeci stół w tym miesiącu.", "Who glued it down?|The barkeep.|Why?|Third table this month."]
      ]}
    ],
    games:[
      {prop:'die',jobs:[['talk','eat'],['work','watch']],script:[
        ['Na tej kostce są trzy szóstki.|Gramy dalej?|Najpierw pokaż drugą.|Też trzy.', 'Three sixes on this die.|Keep playing?|Show me the other one.|Three as well.'],
        ['Zagrajmy tak, żeby nikt nie przegrał.|Jak?|Każda szóstka to remis.|Ładne zasady.', 'Let’s play so nobody loses.|How?|Every six is a draw.|Fair enough.'],
        ['Zrób własną kostkę.|Z czego?|Z tej rzepy.|Nie obiecuję równych ścian.', 'Make your own die.|Out of what?|That turnip.|No promises on the edges.'],
        ['Dwudziesty remis.|Jaka nagroda?|Dzielimy ciasto.|Rzućmy jeszcze o wisienkę.', 'Twentieth draw.|What’s the prize?|We split the cake.|Roll for the cherry?'],
        ['Jak działa kostka z rzepy?|Zniknęła w przerwie.|Kto ją ma?|Sprawdź w zupie.', 'How’s the turnip die?|Gone during the break.|Who took it?|Check the soup.']
      ]},
      {prop:50,jobs:[['talk','sleep'],['watch','work']],script:[
        ['Brakuje czerwonego króla.|Może abdykował?|A dama?|Też jej nie ma.', 'Red king’s missing.|Abdicated?|And the queen?|Gone too.'],
        ['Karty zostały w książce.|Robiły za zakładki?|Na tej samej stronie.|Nie rozdzielajmy ich.', 'The cards are in a book.|Bookmarks?|On the same page.|Let’s keep them together.'],
        ['Pod stołem jest tunel.|Z kart?|Ze wszystkich pików.|Sprawdź, dokąd prowadzi.', 'Tunnel under the table.|Made of cards?|All the spades.|See where it leads.'],
        ['Gramy bez króla i damy?|Mają wolne.|Kto rządzi?|Dziś wszyscy są równi.', 'No king or queen today?|They’re on holiday.|Who rules?|Today we’re all equal.'],
        ['Dokąd prowadzi tunel?|Do nowej talii.|A nasza para?|Mają już własny zamek.', 'Where does it lead?|To a fresh deck.|And our pair?|Their own castle at last.']
      ]},
      {prop:'pawn',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Brakuje pionka.|Jak wyglądał?|Mały, czerwony.|Ile miał nóg?", "We’re a piece short.|What did it look like?|Small, red.|How many legs?"],
        ["Jest pod szafą.|Czym go wywabić?|Postaw królową.|Patrzy!", "It’s under the cupboard.|How do we coax it out?|Put down the queen.|It’s looking!"],
        ["Zagrajmy monetą.|Dobrze.|Twoja kolej.|Gdzie moneta?", "Let’s use a coin.|Fine.|Your move.|Where’s the coin?"],
        ["Wrócił na planszę.|Sam?|Za królową.|To teraz twój ruch.", "Back on the board.|On its own?|Following the queen.|Your move then."],
        ["Znalazł się pionek?|Tak.|A moneta?|Kupił za nią konia.", "Found the pawn?|Yes.|And the coin?|It bought a horse."]
      ]}
    ],
    sports:[
      {prop:'ball',jobs:[['work','talk'],['watch','work']],script:[
        ['Piłka znów wpadła do dołu.|Ostatnia?|Ostatnia okrągła.|Przyniosę linę.', 'Ball’s down the pit again.|Last one?|Last round one.|I’ll get rope.'],
        ['Mam linę.|Zawiążmy sieć.|Nad dołem?|Tak. Nie będę tam schodzić.', 'Got the rope.|Let’s tie a net.|Over the pit?|Yes. I’m not going down there.'],
        ['Lina za krótka.|Stań na bramce.|A piłka?|Będziemy grać hełmem.', 'Rope’s too short.|You’re in goal.|What about the ball?|We’ll use a helmet.'],
        ['Sieć gotowa!|Co wpadło?|Dwie piłki i bohater.|Może chce zagrać?', 'Net’s up!|What did we catch?|Two balls and a hero.|Maybe they want to play?'],
        ['Wynik?|Hełm wygrał.|Przecież miał stać na bramce!|Właściciel wrócił w połowie meczu.', 'Score?|The helmet won.|It was supposed to be in goal!|Its owner came back at halftime.']
      ]},
      {prop:60,jobs:[['talk','work'],['work','sleep']],script:[
        ['Kto wygra bieg do bramy?|Najszybsze nogi.|A nagroda?|Złoty guzik z płaszcza szefa.', 'Who’ll win the race to the gate?|Fastest feet.|And the prize?|A gold button off the boss’s cloak.'],
        ['Pobiegnijmy w parze.|Razem na metę?|Nie zgub kroku.|Liczymy do trzech.', 'Let’s run as a pair.|Finish together?|Keep in step.|On three.'],
        ['Znam krótszą drogę.|Przez zbrojownię?|Przez pralnię.|Uważaj na mokre schody.', 'I know a shortcut.|Through the armoury?|Through the laundry.|Watch those wet steps.'],
        ['Remis na mecie!|Jak podzielić guzik?|Jedno nosi za dnia.|Drugie w nocy.', 'A tie at the finish!|How do we split a button?|One wears it by day.|The other by night.'],
        ['Długi ten skrót.|Za to czyściutko.|Gdzie jesteśmy?|W suszarni. Odpocznijmy.', 'Some shortcut.|Nice and clean, though.|Where are we?|Drying room. Take a break.']
      ]},
      {prop:'weights',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Policzysz mi?|Jasne.|Zaczynam.|Raz.", "Will you count for me?|Sure.|Here goes.|One."],
        ["Jeszcze jedno.|Nie dam rady.|Pomogę.|Łap od dołu.", "One more.|I can’t.|I’ll help.|Grab it underneath."],
        ["Ile było?|Raz.|Przecież ćwiczę od rana!|A ja liczę od teraz.", "How many?|One.|I’ve been at it all morning!|I just started counting."],
        ["Udało się.|Zapisuję rekord.|Komu?|Obu.", "We did it.|A new record.|Whose?|Ours."],
        ["Teraz ja liczę.|Dobra.|Raz.|To była rozgrzewka!", "My turn to count.|Fine.|One.|I was warming up!"]
      ]}
    ],
    lounge:[
      {prop:'book',jobs:[['talk','work'],['sleep','talk']],script:[
        ['Ktoś wyrwał koniec bajki.|W którym miejscu?|Smok otworzył pysk…|I co?!', 'Someone tore out the ending.|Where does it stop?|The dragon opened its mouth…|And?!'],
        ['Dopiszmy własny koniec.|Co robi smok?|Prosi o szklankę wody.|Bo ma zgagę?', 'Let’s write an ending.|What does the dragon do?|Asks for a glass of water.|Heartburn?'],
        ['Zostawmy pustą stronę.|Jak to?|Każdy dopowie resztę przez sen.|Kładę się pierwszy raz od rana.', 'Leave the page blank.|Why?|Everyone can dream the rest.|First nap since breakfast.'],
        ['Bajka gotowa.|Smok dostał wodę?|Tak. I własny staw.|Przeczytamy ją małym.', 'Story finished.|Did the dragon get water?|Yes. And a pond.|Let’s read it to the little ones.'],
        ['Co ci się śniło?|Smok zjada ostatnią stronę.|To dlatego jej nie ma!|Ciekawe, co zje jutro.', 'What did you dream?|The dragon ate the last page.|That’s why it’s gone!|Wonder what it’ll eat tomorrow.']
      ]},
      {prop:54,jobs:[['sleep','sleep'],['work','talk']],script:[
        ['Ten fotel pamięta poprzedniego szefa.|Jak to?|Wzdycha na dźwięk dzwonka.|Posłuchaj.', 'This chair remembers the old boss.|How so?|It sighs when the bell rings.|Listen.'],
        ['Przenieśmy go bliżej ognia.|I co jeszcze?|Koc na oparcie.|Niech odpocznie od siedzenia.', 'Move it closer to the fire.|Anything else?|Blanket over the back.|Give it a rest from sitting.'],
        ['To tylko stara sprężyna.|Naoliwisz?|Trzymaj poduszkę.|Coś pod nią jest.', 'Just an old spring.|Can you oil it?|Hold the cushion.|Something underneath.'],
        ['Już nie wzdycha.|A ten dźwięk?|Teraz mruczy.|Przynieś drugi koc.', 'No more sighs.|What’s that sound?|Purring now.|Bring another blanket.'],
        ['Co jest pod poduszką?|Ostatnia wola szefa.|Czytaj!|„Fotel zostaje tutaj”.', 'What’s under the cushion?|The old boss’s will.|Read it!|“The chair stays here.”']
      ]},
      {prop:'blanket',jobs:[['talk','work'],['watch','sleep']],script:[
        ["Podaj koc.|Ten z frędzlami?|Tak.|Trzyma się fotela.", "Pass the blanket.|The one with tassels?|Yes.|It’s holding on to the chair."],
        ["Zmieścimy się obok?|Przesuń poduszkę.|Już.|Teraz ostrożnie.", "Can we fit beside it?|Move the cushion.|Done.|Careful now."],
        ["Pociągnij mocniej.|Zawarczał.|Koc?|Fotel.", "Pull harder.|It growled.|The blanket?|The chair."],
        ["Ciepło ci?|Bardzo.|To czemu drżysz?|To fotel mruczy.", "Warm enough?|Very.|Why are you shaking?|The chair’s purring."],
        ["Koc jest twój.|A fotel?|Poszedł.|Dokąd?", "Here’s your blanket.|And the chair?|It left.|Where to?"]
      ]}
    ]
  };

  // Retell only facts recorded in this expedition. Keep the four turns together.
  const ydOfficeRaid38={
    duel:[
      ["Wiesz, kto zaczął pojedynek?|Któryś z naszych?|Obaj byli z gildii.|No proszę.", "Who started that duel?|One of ours?|Both were guild members.|Well, well."],
      ["Dwóch z gildii biło się ze sobą.|A my?|Staliśmy z boku.|Słusznie. Mieli sprawę.", "Two raiders fought each other.|And us?|We stood aside.|Right. Private business."],
      ["Co wpisać za ten pojedynek?|Dwa trafienia.|Przecież to oni się tłukli.|To wpisz im.", "How do I log that duel?|Two hits.|They hit each other.|Give them the credit."]
    ],
    battle:[
      ["Pobili się całymi grupami.|Z nami?|Między sobą.|I kto tu jest potworem?", "Whole groups were fighting.|Us?|Each other.|Who are the monsters here?"],
      ["Kto tam walczył z kim?|Gildia z gildią.|A my po czyjej stronie?|Drzwi.", "Who fought who again?|Guild against guild.|What side were we on?|The other side of the door."],
      ["Widzisz te dwie flagi?|Tak.|Obie z tego samego najazdu.|To o co się pobili?", "See those two banners?|Yeah.|Both from the same raid.|So why did they fight?"]
    ],
    vigil:[
      ["Przy ciele została jedna osoba.|Na długo?|Na parę słów.|Tyle czasem wystarczy.", "Someone stayed with the body.|For long?|Just a few words.|Sometimes that’s enough."],
      ["Czemu tam było tak cicho?|Ktoś się żegnał.|Z kim?|Z kimś, kto już nie odpowie.", "Why was it so quiet in there?|Someone was saying goodbye.|To whom?|Someone who couldn’t answer."],
      ["Tylko jedno z nich się zatrzymało.|Przy ciele?|Tak.|Dobrze, że chociaż jedno.", "Only one of them stopped.|By the body?|Yes.|I’m glad somebody did."]
    ],
    pyre:[
      ["Skąd ten popiół?|Z pogrzebu.|Zostaw go.|Tylko zamknę okno.", "Where’s the ash from?|The funeral.|Leave it be.|I just wanted to shut the window."],
      ["Rozpalili stos.|Tutaj?|Nie mieli gdzie indziej.|No tak.", "They lit a pyre.|In here?|Where else could they go?|Fair enough."],
      ["Jak długo trwał pogrzeb?|Krótko.|Ktoś został do końca?|Było ich kilkoro.", "How long was the funeral?|Short.|Did anyone stay?|A few of them."]
    ],
    resolve:[
      ["Ktoś przy ciele poprzysiągł zemstę.|Jaka?|Że nam nie darują.|Zmienię się z tobą na warcie.", "Someone swore an oath by the body.|What oath?|To make us pay.|I’ll take your shift."],
      ["Po tej śmierci ktoś wpadł w szał.|Ze strachu?|Ze złości.|To gorsze.", "Someone flew into a rage after that death.|Scared?|Angry.|That’s worse."],
      ["Podobno mamy się bać.|Kto tak mówi?|Ktoś, kto właśnie stracił przyjaciela.|To akurat rozumiem.", "Apparently we should be afraid.|Says who?|Someone who just lost a friend.|I can understand that."]
    ],
    truce:[
      ["Słyszysz? Przeprosiny.|Tak.|Szkoda, że tak późno.|Mhm.", "Did you hear that apology?|Yes.|Shame it came so late.|Yeah."],
      ["W końcu koniec kłótni.|Pogodzili się?|Tylko jedno mogło mówić.|Och.", "That argument’s over.|They made up?|Only one could still speak.|Oh."],
      ["Wciąż jesteś na mnie zły?|Trochę. A co?|Po tym, co tam padło przy ciele…|Dobra. Pogadajmy.", "Still mad at me?|A little. Why?|After what they said by the body…|All right. Let’s talk."]
    ],
    homeward:[
      ["Przy ciele ktoś zawrócił.|Ze strachu?|Może.|Też bym wrócił.", "Someone turned back at the body.|Scared?|Maybe.|I’d have turned back too."],
      ["Jedno z nich ruszyło do domu.|Bez reszty?|Po tym, co się stało.|Nie dziwię się.", "One of them headed home.|Without the others?|After what happened.|Can’t blame them."],
      ["Przy ciele zmienił się plan.|Na jaki?|Wrócić żywym.|Dobry plan.", "A change of plan by the body.|What’s the new plan?|Get home alive.|Good plan."]
    ],
    aid:[
      ["Jedno opatrzyło drugie.|I co?|Dług spłacony.|Czemu u nas tak nie można?", "One patched up the other.|And?|Debt paid.|Why can’t we do that?"],
      ["Podali sobie bandaż.|Z wdzięczności?|Tak.|Masz jeszcze ten mój?", "They shared a bandage.|As a thank you?|Yes.|Still got mine?"],
      ["Jak się odwdzięczyć za ratunek?|Tam użyli bandaża.|Mam tylko sznurek.|To już wolę podziękowania.", "How do you repay a rescue?|They used a bandage.|All I have is string.|A thank you will do."]
    ],
    refusal:[
      ["Pamiętasz ten dług za ratunek?|Tak.|Odmowa.|I jak tu komuś ufać?", "Remember that rescue debt?|Yeah.|They refused.|How do you trust anyone?"],
      ["Ktoś odmówił pomocy.|Po tym, jak go ratowali?|Tak.|Zapamiętają.", "Someone refused to help.|After being rescued?|Yeah.|They’ll remember that."],
      ["Dług za pomoc wciąż otwarty?|Tak.|Nie było okazji?|Była. Padło „nie”.", "Still owe that favour?|They do.|No chance to repay it?|They had one. They said no."]
    ],
    cover:[
      ["Jak spłacili dług?|Osłoną.|Dobrze wiedzieć.|Oddaj mi jednak te trzy grosze.", "How did they repay the debt?|Cover.|Good to know.|I still want my three coins."],
      ["Ktoś osłonił swojego wybawcę.|Bez gadania?|Po krótkiej rozmowie.|To i tak szybciej niż my.", "Someone covered their rescuer.|No questions asked?|A short chat first.|Still faster than us."],
      ["Można spłacać długi tarczą?|U nich tak.|Dobrze.|Zostaw moją.", "Can a shield pay off a debt?|Theirs can.|Good.|Hands off mine."]
    ],
    meal:[
      ["O co im chodziło z tym obiadem?|Kto komu co dał.|Ile tego było?|Mniej niż gadania.", "What was that lunch business?|Who gave what to whom.|A lot of food?|More talk than food."],
      ["U nich też liczą porcje.|Po czym poznajesz?|Wciąż wracają do tamtego obiadu.|Jak ty.", "They count portions too.|How can you tell?|Still talking about that meal.|Just like you."],
      ["Znów gadali o jedzeniu.|W środku najazdu?|A ty o czym myślisz na warcie?|O kolacji.", "They talked about food again.|During a raid?|What’s on your mind on duty?|Dinner."]
    ],
    gold:[
      ["Skończyli liczyć monety?|Nie wiem.|A ty?|Cicho, bo się pomylę.", "Done counting their coins?|No idea.|And you?|Shh. I’ll lose count."],
      ["Znowu mowa o podziale łupu.|Ile dla nas?|Nic.|To po co słuchasz?", "More talk about splitting the loot.|What’s our cut?|Nothing.|Why listen then?"],
      ["Kto miał trzymać ich sakiewkę?|Nie wiem.|To o czym tak gadali?|Właśnie o tym.", "Who was to hold their purse?|No idea.|What were they talking about?|That very question."]
    ],
    dose:[
      ["Wrócił temat tej fiolki.|Tej schowanej?|Tak.|Nic się przed nimi nie ukryje.", "That vial came up again.|The hidden one?|Yes.|Nothing gets past them."],
      ["Wciąż się rozchodzi o lekarstwo?|Tak.|Lepiej sprawdź naszą apteczkę.|Już sprawdzam.", "Still about the medicine?|Yes.|Better check our first aid kit.|On it."],
      ["Gdyby ktoś schował lekarstwo…|Jak tamci?|Tak.|To bym zapytał dlaczego.", "If someone hid the medicine…|Like they did?|Yes.|I’d ask why."]
    ],
    roar:[
      ["Wciąż mówią o tym ryku.|To dobrze?|Pamiętają nas.|A ja wciąż słyszę pisk.", "Still talking about that roar.|Is that good?|They remember us.|My ears are still ringing."],
      ["Przestraszyliśmy ich.|Skąd wiesz?|Jeszcze o tym gadają.|Miło.", "We scared them.|How do you know?|They’re still talking about it.|Nice."],
      ["Kto ich tak nastraszył?|Nasi.|Ale kto?|Zaraz wszyscy się zgłoszą.", "Who scared them so badly?|One of us.|But who?|Everyone’s about to take credit."]
    ],
    needle:[
      ["I jak ten szew po walce?|Trzyma.|A gdzie igła?|Nie siadaj.", "How’s that stitch holding up?|Fine.|Where’s the needle?|Don’t sit down."],
      ["Kto pożyczał igłę do rany?|Nasi.|A nitkę?|O to lepiej nie pytaj.", "Who borrowed a needle for a wound?|Our lot.|And the thread?|Best not to ask."],
      ["Skończyli już z tym szyciem?|Tak.|Dobrze. Teraz mój rękaw.|Najpierw zdejmij.", "Done with the stitching?|Yes.|Good. My sleeve next.|Take it off first."]
    ],
    wayHome:[
      ["Nasi gadali o ucieczce.|Razem?|Tak.|Aż tak źle było?", "Our guards talked about escaping.|Together?|Yes.|Was it that bad?"],
      ["Podobno chcą wracać do domu.|Którędy?|Jeszcze to omawiają.|Niech wezmą mapę.", "They’re thinking of going home.|Which way?|Still discussing it.|Give them a map."],
      ["Dwójka z warty chce stąd zwiać.|Razem?|Razem.|Tyle dobrego.", "Two on duty talked about running away.|Together?|Together.|That’s something."]
    ],
    tab:[
      ["Ktoś z naszych czekał na podziękowanie.|Za co?|Za osłonę.|Słusznie.", "One of our lot wanted a thank you.|For what?|Providing cover.|Fair."],
      ["Na warcie też mają długi.|Za pieniądze?|Za osłonę.|To chyba trudniej oddać.", "They owe each other on duty, too.|Money?|Cover.|Harder to pay back."],
      ["Osłaniasz kogoś i co słyszysz?|Co?|O to właśnie poszło na warcie.|A. Dzięki.", "When you cover someone, what do you hear?|What?|That’s what came up on duty.|Oh. Thanks."]
    ],
  };
