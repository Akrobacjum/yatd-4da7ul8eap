  // Only anonymous scene IDs and outcome numbers outlive the campaign.
  // Never carry relationships, names, map knowledge or power into a new run.
  const ydRepertoireKey38=SAVE_KEY+'-repertoire38';
  function ydReadPlaybill38(){
    if(!run||run.tutorial||run.daily||run.ydBenchmark)return [];
    if(run.playbill38)return run.playbill38;
    let v;try{v=JSON.parse(localStorage.getItem(ydRepertoireKey38))}catch{}
    // Up to 4096 anonymous exposure counters, no acting character IDs.
    const tally=run.exposure38={};
    if(v?.counts)for(const [id,n] of Object.entries(v.counts).slice(-4096)){
      if(/^[a-z][a-z0-9._#-]{0,78}$/i.test(id)&&Number.isSafeInteger(n)&&n>0)tally[id]=Math.min(65535,n);
    }
    // Age by campaign, not wave. Store only anonymous keys. A restored run
    // publishes the same ages again, even if a wave ends more than once.
    run.combatPast38={};
    for(const [k,n] of Object.entries(v?.combat||{}).slice(-1024)){
      if(/^combat\.[a-z0-9.]{1,68}$/i.test(k)&&Number.isInteger(n)&&n>=1&&n<=4)run.combatPast38[k]=n;
    }
    const last=v?.last||v;
    return run.playbill38=Array.isArray(last)?last.filter(x=>typeof x==='string'&&x.length<80).slice(-240):[];
  }
  function ydLastPlayed38(k){
    const bill=ydReadPlaybill38(),from=bill.lastIndexOf(k);
    return from<0?Infinity:bill.length-from;
  }
  function ydVariety38(k){
    const age=ydLastPlayed38(k);
    const recent=age<20?.12:age<60?.35:age<120?.7:age<Infinity?1:2.4;
    return recent/Math.sqrt(1+(run?.exposure38?.[k]||0));
  }
  function ydArchiveScene38(s){
    if(run.tutorial||run.daily||run.ydBenchmark)return;
    const list=ydReadPlaybill38();
    const counts=run.exposure38||={};
    for(const k of s.ending!=null?[s.key,s.key+'#'+s.ending]:[s.key]){
      list.push(k);counts[k]=Math.min(65535,(counts[k]||0)+1);
    }
    if(list.length>240)list.splice(0,list.length-240);
  }
  function ydPublishBill38(){
    if(run?.playbill38&&!run.daily&&!run.tutorial&&!run.ydBenchmark)
      try{
        const combat={};
        for(const [k,n] of Object.entries(run.combatPast38||{}))if(n>1)combat[k]=n-1;
        Object.assign(combat,run.combatNow38);
        localStorage.setItem(ydRepertoireKey38,JSON.stringify({last:run.playbill38,counts:run.exposure38,combat}));
      }catch{}
  }
  // The promise is made on the move. Fate can only be decided later,
  // by a different event. Each quirk has two invitations and four stances.
  const ydHabitTalk38=[];
  function ydHabitLines38(pl,en){ydHabitTalk38.push(L(pl,en).split('|'))}
  ydHabitLines38('Liczymy od drzwi?|Trzysta sześć. Potwierdzisz?|Ja liczę zakręty.|Płacisz od kroku?|Siedem. Osiem. Ha!|Trzysta sześć i pół.',
    'Count from the door?|Three hundred and six, right?|I’ll count corners.|Are we paid by the step?|Seven. Eight. Ha!|Three hundred and a half.');
  ydHabitLines38('Krzesło chce z nami iść.|Ława prosi o eskortę.|Wezmę z drugiej strony.|Stawka za cztery nogi.|Niech idzie na piechotę.|Daj mu moje buty.',
    'The chair wants to join.|The bench needs an escort.|I’ll lift the other end.|Quadruple fare.|It can walk.|Give it my boots.');
  ydHabitLines38('Słyszysz gdakanie?|Powiedz, że tu nie ma kur.|Jak co, stanę z przodu.|Za jajko cię zasłonię.|Ko, ko, ko!|To tylko mój brzuch.',
    'Was that a cluck?|No chickens in here, right?|I’ll face the flock.|Protection costs one egg.|Cluck cluck!|Just my stomach.');
  ydHabitLines38('Oddasz mi guzik?|Potrzebuję jednego guzika.|Weź z mojego mankietu.|Za klamrę z pasa.|To sobie odpruj.|Jeden trzyma mi spodnie.',
    'Got a spare button?|I’m one button short.|Here, take my cuff.|Trade you for a buckle.|Cut your own loose.|It’s holding up my trousers.');
  ydHabitLines38('To Dorota. Mój miecz.|Co powiesz na „Dorotę” dla miecza?|Niech pilnuje nam tyłów.|Wliczamy ją w podział?|Przedstaw jej ostrzałkę.|Moja ciotka ma tak samo.',
    'My blade is called Dot.|Does Dorothy suit a sword?|Dot’s got our backs.|Does Dot get a cut?|Introduce her to a whetstone.|So is my aunt.');
  ydHabitLines38('Przyłóż ucho do ściany.|Z tej cegły ktoś woła.|Ja sprawdzę drugą stronę.|Najpierw podaj stawkę.|To ty tak sapiesz.|O, już zajęte.',
    'Put your ear to the wall.|Someone’s in that brick.|I’ll check the other side.|How much for a rescue?|That’s you panting.|Oh, occupied.');
  ydHabitLines38('Obudź mnie, jak zanucę.|Znów śpiewam przez sen?|Szturchnę cię łokciem.|Bilety dzielimy po równo.|We śnie też fałszujesz.|Dopiero przy refrenie.',
    'Wake me if I start humming.|Am I singing in my sleep again?|You’ll get a gentle nudge.|Split the ticket money?|Still flat, even asleep.|Only on the chorus.');
  ydHabitLines38('Monetę sprawdza się zębem.|Masz co ugryźć? Ze złota.|Sprawdzimy na mojej.|Odgryź najwyżej połowę.|Kto potem to przyjmie?|Mnie oddaj ząb.',
    'Always bite your gold.|Got any gold I can chew?|Try mine first.|Mind my half.|Who’ll take it after that?|Can I keep the tooth?');
  ydHabitLines38('Przywitaj się z czaszką.|Ta czaszka nas chyba zna.|Dobry wieczór, sąsiedzie.|Nazwisko i stan sakiewki?|Niech pierwsza zagada.|Tak miło się szczerzy.',
    'Say hello to that skull.|I think it knows us.|Evening, neighbour.|Name and net worth?|Let it speak first.|What a winning grin.');
  ydHabitLines38('Echo idzie za mną.|Możesz zagłuszyć echo?|Zagadam je.|A płaci za wstęp?|Za mną… za mną…|Przynajmniej znamy drogę.',
    'That echo is following me.|Drown out the echo, please?|I’ll keep it talking.|Has it paid admission?|Me… me… me…|We can ask it for directions.');
  ydHabitLines38('Drzwiom należy się ukłon.|Razem na trzy. Ukłon!|Ja zdejmę hełm.|Kto płaci odźwiernemu?|Skłoń się niżej. W próg.|Skrzypnęły z uznaniem.',
    'Bow to the door.|On three. A deep bow!|I’ll take off my helm.|Who tips the doorman?|Lower. Kiss the sill.|It creaked in approval.');
  ydHabitLines38('Pokaż zęby, policzę.|Sprawdzimy stan uzębienia?|Dobra. Teraz twoja kolej.|Złoty licz podwójnie.|Własnych ci mało?|Chwila, wyjmę górę.',
    'Let me count your teeth.|Dental inspection?|All right. You’re next.|Gold counts double.|Run out of your own?|Let me take the top row out.');
  ydHabitLines38('Moja pleśń zakwitła.|Potrzymasz moją hodowlę?|Przy pasie będzie ciepło.|To gatunek jadalny?|Oddaj to ścianie.|Czemu ma już oczy?',
    'My mould is in bloom.|Hold my little culture?|It’ll be warm in my belt.|Is it edible?|Give it back to the wall.|When did it grow eyes?');
  ydHabitLines38('Rzucisz grosz na szczęście?|Przekupimy los?|Dorzucę swój.|Na jaki procent?|Los ma cię dosyć.|Reszty nie wydaje.',
    'A penny for luck?|Shall we bribe fate?|I’ll chip in.|What’s the return?|Fate’s had enough of you.|Fate keeps the change.');
  ydHabitLines38('Jak się boję, to ki…|Mam łaskotki w nosie.|Masz chustkę. Oddychaj.|Jedna chustka, dwa grosze.|Śmiało. Zwołaj ich.|Na zdro… Za wcześnie?',
    'Fear makes me sne…|My nose is twitching.|Here. Have a hanky.|Two coppers per tissue.|Go on, summon them all.|Bless y… Too soon?');
  ydHabitLines38('Daj klucz do kolekcji.|Brakuje mi zardzewiałego.|Jak znajdę, jest twój.|Wolę go zastawić.|Najpierw znajdź drzwi.|Mój pasuje do sera.',
    'A key for my collection?|Still missing a rusty one.|Next one’s yours.|I’d rather pawn it.|Find a door first.|Mine opens the cheese.');
  ydHabitLines38('Kto do lochu, ten po trochu…|Rym do słowa „krew”?|Podpowiem. Zew!|Złotem płać za śpiew.|Już mnie bierze gniew.|Marchew. Prawie.',
    'A rhyme for doom?|Down below, in a gloomy…|I know. Tomb!|Rent out the room.|Meet my broom.|Mushroom. Close enough.');
  ydHabitLines38('Nie stawaj na szczelinie.|Podasz rękę nad tą szparą?|Razem przeskoczymy.|Most płatny z góry.|To kreska kredą.|Za późno. Już tam mieszkam.',
    'Don’t step on a crack.|Give me a hand across?|We’ll jump together.|Toll in advance.|It’s a chalk line.|Too late. I live here now.');
  ydHabitLines38('Czujesz ten stary papier?|Jak pachnie ta księga?|Sprawdźmy rozdział drugi.|Ile za okładkę?|Kurz. Zamknij ją.|Jak mokry czarodziej.',
    'Smell that old paper?|What’s this book smell like?|Let’s sniff chapter two.|How much for the cover?|Dust. Close it.|A damp wizard.');
  ydHabitLines38('We śnie tu skręcamy.|To miejsce już mi się śniło.|Dobra, prowadź.|A co ze skarbem ze snu?|Obudź się wreszcie.|Też nie masz tam spodni?',
    'We turn here in my dream.|I’ve dreamt of this place.|Lead the way.|Any treasure in that dream?|Time to wake up.|No trousers in yours either?');
  ydHabitLines38('Szukam kogoś z moją twarzą.|Widzisz tu mój sobowtór?|Zerknę za róg.|Ile za znaleźne?|Jedno z was to za dużo.|Zajrzyj do wypolerowanej tarczy.',
    'Looking for my double.|Seen anyone with my face?|I’ll check around the corner.|What’s the finder’s fee?|One of you is plenty.|Try a polished shield.');
  ydHabitLines38('Mrugam do odbicia.|A jeśli lustro mrugnie?|Ja patrzę. Ty mrugaj.|Które z was ma portfel?|Tamto lepiej wygląda.|Właśnie zamknęło oba oczy.',
    'I’m winking at my reflection.|What if it winks back?|I’ll watch. You wink.|Which of you has the purse?|That one looks better.|It shut both eyes.');
  ydHabitLines38('Ile za ten korytarz?|Wycenisz mi te ściany?|Zmierzmy razem.|Doliczam robociznę.|Za ciebie dają mniej.|Z lokatorami czy bez?',
    'How much for the corridor?|Can you price these walls?|Let’s measure up.|Labour costs extra.|You’d fetch less.|With tenants or without?');
  ydHabitLines38('Schowasz mi dwie łyżki?|Brzęczą mi łyżki.|Do mojej torby z nimi.|Jedną biorę za fatygę.|Oddaj je kuchni.|Też mam sześć.',
    'Hide a couple of spoons?|My spoons are rattling.|Into my pack they go.|One for my trouble.|Take them back to the kitchen.|I’ve got six myself.');
  ydHabitLines38('Potrzymaj kamień szczęścia.|Głazik ma zły dzień.|Podgrzeję go w dłoni.|Ile waży to szczęście?|Wyrzuć go wreszcie.|Głazik chce na spacer.',
    'Hold my lucky pebble.|Rocky’s having a bad day.|I’ll warm him up.|How heavy is your luck?|Throw it away already.|Rocky needs a walk.');
  ydHabitLines38('Chcesz plotkę z gildii?|Obiecasz nie powtarzać?|Ani słowa. Przysięgam.|Wymienię na dwie moje.|Już wiedzą wszyscy.|Powtórzę tylko raz.',
    'Want some guild gossip?|Promise to keep a secret?|My lips are sealed.|I’ll trade you two of mine.|Everybody knows already.|I’ll only tell it once.');
  ydHabitLines38('Podpiszesz skargę na loch?|Masz pióro? Piszę skargę.|Dopiszę coś od siebie.|Za podpis chcę zwrot kosztów.|Zacznij od siebie.|Podpisał się już loch?',
    'Sign my dungeon complaint?|A quill for my grievance?|I’ll add a paragraph.|I need expenses first.|Complain about yourself.|Has the dungeon signed?');
  ydHabitLines38('Ten szczur to hrabia.|Jak nazwiemy tego szczura?|Hrabia Serowy. Pasuje.|Sprzedam mu tytuł.|Zabierz stąd hrabiego.|A te sto to jego dwór?',
    'That rat is a count.|What shall we call this rat?|Count Cheddar. Perfect.|I can sell it a title.|Get his lordship out of here.|And those hundred courtiers?');
  ydHabitLines38('Przeraża mnie ta cisza.|Powiesz cokolwiek?|Jestem tu, słyszysz?|Słowo kosztuje.|Wolę ciszę.|Cokolwiek.',
    'Silence gives me chills.|Say something, please?|I’m right here. Hear me?|Words cost money.|I prefer silence.|Something.');
  ydHabitLines38('Wybacz ten hałas.|Za głośno stąpam?|Pójdę w twoim rytmie.|Zapłać za moje uszy.|Słychać cię w gildii.|A to nie lawina?',
    'Sorry about the racket.|Are my boots too loud?|I’ll match your stride.|Compensation for my ears?|They hear you back at the guild.|I thought it was an avalanche.');
  // Follow-ups fire on observable changes, never on a delay alone.
  const ydPayoffs38={};
  function ydPayoff38(k,pl,en){ydPayoffs38[k]=L(pl,en).split('|')}
  ydPayoff38('wound','Masz jeszcze bandaż?|Krew mi leci. Pomożesz?|Daj rękę. Mocniej zacisnę.|Za mnie. Zasłonię cię.|Trzeba było mnie słuchać.|Czekaj, urwę rękaw.',
    'I could use a hand now.|That’s rather a lot of blood.|Hold still. I have a bandage.|I’ll cover you. Then we swap.|Told you to take this seriously.|Best I can do is a clean sleeve.');
  ydPayoff38('cell','Koniec żartów. Wypuść mnie.|Pamiętasz naszą umowę?|Wygniemy te pręty razem.|Dopisz mi przysługę.|Poćwicz tu cierpliwość.|Wydech. Teraz bokiem!',
    'Joke’s over. Get me out.|Remember our deal?|Let’s bend these bars together.|Put it on my tab.|Practise patience in there.|Breathe out. Turn sideways!');
  ydPayoff38('money','To jednak było coś warte.|Jak dzielimy znaleźne?|Masz. Zasłużona moneta.|Biorę zaliczkę.|Moje. Za straty moralne.|Wypadł kant. Rzucam znowu.',
    'Turns out it was worth something.|How do we split the proceeds?|Here. One well-earned coin.|I’ll take an advance.|Mine. For pain and suffering.|Landed on the edge. Toss again.');
  ydPayoff38('afraid','Wiesz, co mnie teraz pocieszy?|Nie zostawiaj mnie z tym.|Trzymaj mnie za pasek.|Obiecaj, że oddasz przysługę.|Nie mam czasu na twoje lęki.|Boję się za nas oboje.',
    'Know what would cheer me up?|Don’t leave me with this.|Hold on to my belt.|Promise you’ll return the favour.|No time for your nerves.|I’m scared enough for two.');
  ydPayoff38('fight','Teraz albo nigdy!|Pokaż, że mogę ci ufać!|Pilnuję twojej lewej!|Ja pierwsze dwa ciosy!|Wolę popatrzeć.|Która to była lewa?',
    'It’s now or never!|Show me I can trust you!|I’ve got your left!|First two blows are mine!|I’ll just watch.|Which left was that?');
  ydPayoff38('alone','Gdzie cię wcięło?|Wracasz po mnie?|Przecież cię tu nie zostawię.|Teraz jesteśmy kwita.|To jedyna droga do wyjścia.|Wiesz co? Chyba chodzimy w kółko.',
    'Found each other after all.|You came back for me?|Not going anywhere without you.|One less debt.|Only road through.|Shall I get us lost again?');
  ydPayoff38('shadow','Ciemno tu. Dalej razem?|Teraz nie widać nawet butów.|Znam twój krok. Chodź.|Prowadzę do pierwszych drzwi.|Szukaj mnie po omacku.|To były twoje buty?',
    'Pitch dark. Stick together?|Can’t even see my boots.|I know your footsteps. Come on.|I’ll lead as far as the door.|Find me if you can.|Those were your boots?');
  ydPayoff38('meal','Zgłodniało mi się po drodze.|Masz jeszcze coś na ząb?|Bierz moją porcję.|Ostatni kęs za monetę.|Radzę żuć pasek.|Powąchaj sakwę. Prawie obiad.',
    'That walk made me hungry.|Anything left to eat?|Take my ration.|One coin for the last bite.|Try chewing your belt.|Smell the bag. Almost a meal.');
  ydPayoff38('sorrow','Po tym wszystkim brak słów.|Kto o nas będzie pamiętał?|Ja opowiem naszą historię.|Jeśli wrócę, zapalę świecę.|Żywi mają pierwszeństwo.|Jakoś tu pusto bez kłótni.',
    'I’ve run out of words.|Who will remember us?|I’ll tell our story.|If I get back I’ll light a candle.|The living come first.|I miss the arguing.');
  ydPayoff38('find','Co robimy z odkryciem?|Chwalić się tym w gildii?|Wpiszę nas oboje.|Tylko za nagrodę.|Twoje nazwisko pominę.|Narysujmy tu smoka.',
    'Who gets credit for this find?|Should we tell the guild?|Both our names go on it.|Only for a reward.|I’ll leave your name out.|Let’s draw a dragon here.');
  ydPayoff38('trap','Tutaj uważaj na stopy.|Widzisz tę samą pułapkę?|Idź po moich śladach.|Ja sprawdzę. Ty zapłacisz.|Sprawdź na własnej skórze.|Wolałoby się mieć skrzydła.',
    'Watch your feet here.|Can you see that trap too?|Walk in my tracks.|I’ll test it. You pay.|Test it yourself.|Wings would be nice.');
  ydPayoff38('route','Na rozstaju co z umową?|Nadal idziemy razem?|Tym razem ty prowadzisz.|Do kolejnego skrętu.|Idź na własny rachunek.|Losujmy. Która ręka?',
    'At a fork. What about our pact?|Still travelling together?|Your turn to lead.|Until the next corner.|You’re on your own.|Pick a hand. Let fate decide.');
  ydPayoff38('glory','Już widzę nasze imiona w księdze.|Jak to opowiemy po powrocie?|Powiem, kto miał odwagę.|Po równo chwały i złota.|W mojej wersji giniesz.|Dodajmy trochę grzmotów.',
    'Our names will be in books.|How will we tell this one?|I’ll name the brave one.|Half the glory, half the gold.|You die in my version.|Throw in some thunder.');
  ydPayoff38('blight','Niedobrze mi od tej trucizny.|Ta trucizna działa za szybko.|Oddychaj. Znam odtrutkę.|Pomogę za drobną przysługę.|Może następnym razem.|Może wytrzęsiemy jad?',
    'This poison makes me sick.|That venom works fast.|Breathe. I know the remedy.|For a small favour, sure.|Perhaps next time.|Could we shake it out?');
  ydPayoff38('watch','Co z wartą przy potworze?|Kto teraz pilnuje tyłów?|Ja. Tobie ufam z przodu.|Warta za wartę.|Mam lepsze zajęcie.|Niech bestia pilnuje nas.',
    'What about the monster watch?|Who guards the rear now?|Me. I trust you up front.|A watch for a watch.|I have better things to do.|Let the beast guard us.');
  ydPayoff38('flame','Zgaś mnie! Płonę!|Gorąco! Widzisz płomienie?|Na ziemię! Pomogę!|Oddasz za płaszcz!|Teraz robi ci się ciepło?|Mam wodę! Nie, to ocet!',
    'Get it off! I’m burning!|Hot! See the flames?|Drop! I’ve got you!|You owe me a cloak!|Warm enough now?|I have water! Wait, vinegar!');
  // Each take is self-contained. Rotate wording without changing which
  // consequence was chosen or using an extra simulation random number.
  const ydMorePayoffs38={
    wound:[
      L('Możesz zerknąć? Nie widzę, jak głęboko.|Chyba puścił szew.|Nie ruszaj się. Już wiążę.|Stań za mną. Potem się zamienimy.|Teraz mam cię jeszcze niańczyć?|Zębami się tego nie urwie. Daj nóż.',
        'Can you see how deep it is?|I think a stitch tore.|Hold still. I’m tying it now.|Behind me. We’ll swap later.|Am I your nurse now?|My teeth won’t do it. Pass the knife.'),
      L('Pomóż mi to zatamować.|Cały rękaw mam czerwony.|Uciskaj tu. Owinę resztę.|Kryję cię. Będziemy kwita.|A kto mi pomógł przy wejściu?|Dobrze, że mam szalik.',
        'Help me stop the bleeding.|My sleeve is soaked through.|Press here. I’ll wrap it.|I’ll cover you. Then we’re even.|Who helped me at the gate?|Good thing I brought this scarf.'),
      L('Nie czuję palców.|Dasz radę to związać?|Tak. Tylko rozluźnij dłoń.|Schowaj się za mną. Masz u mnie dług.|Obie ręce mam zajęte.|Pół koszuli pójdzie na to.',
        'I can’t feel my fingers.|Can you bind this up?|Yes. Relax your hand.|Get behind me. You owe me.|Both hands are full.|There goes half my shirt.')
    ],
    trap:[
      L('Widzisz, co jest pod nogami?|Tędy da się przejść?|Stawaj tam, gdzie ja.|Za monetę idę przodem.|Sprawdź. Poczekam.|Da się. Pytanie, ile razy.',
        'See what’s underfoot?|Can we get across?|Step where I step.|I’ll go first for a coin.|Try it. I’ll wait.|Sure. How many times, though?'),
      L('Nie podoba mi się ta podłoga.|Tu coś wystaje. Widzisz?|Tak. Przy ścianie będzie łatwiej.|Prowadzę do zakrętu. Dalej ty.|Zamknij oczy i idź.|Mnie bardziej martwi sufit.',
        'I don’t like this floor.|See that bit sticking out?|Yes. Stay by the wall.|I’ll lead to the bend. Then you.|Close your eyes and walk.|I’m more worried about the ceiling.')
    ],
    blight:[
      L('Język mi drętwieje.|Kręci mi się w głowie. Masz coś na jad?|Pod język. Tylko nie połykaj.|Pomogę, ale to ostatni raz za darmo.|Dla siebie ledwo mam.|Mam coś. Tylko czemu tu jest czaszka?',
        'My tongue’s gone numb.|I’m dizzy. Got anything for venom?|Under your tongue. Don’t swallow.|Last time I do this for free.|I barely have enough for me.|I have something. Why is there a skull on it?'),
      L('Czujesz to? Jakby metal.|Jak długo działa ta trucizna?|Przeżuj te liście. Zaraz puści.|Masz. Odkupisz mi w mieście.|Zapytaj kogoś, kto przeżył.|Wszystko ci powiem, jak przestaniesz się dwoić.',
        'Taste that? Like metal.|How long does this poison last?|Chew these leaves. It’ll pass.|Here. Replace it in town.|Ask someone who survived it.|I’ll tell you when I stop seeing two of you.')
    ],
    sorrow:[
      L('Kto powie rodzinie?|Co im powiemy w domu?|Pójdę z tobą. Powiemy prawdę.|Wezmę to na siebie. Zapamiętaj to.|Najpierw sami musimy stąd wyjść.|Jeszcze słyszę te kroki.',
        'Who’ll tell the family?|What do we tell them back home?|I’ll come along. We’ll tell the truth.|I’ll do it. Remember that.|We have to get out ourselves first.|I can still hear those footsteps.')
    ],
    alone:[
      L('Skąd wiesz, że tu jestem?|Jak udało ci się mnie znaleźć?|Po śladach. Dalej razem.|Szukanie cię kosztuje.|Idę tędy do wyjścia.|Po drodze było słychać przekleństwa.',
        'How did you know I was here?|How did you find me?|Your tracks. Let’s stick together.|Finding you costs money.|This is my way out.|I could hear the swearing.')
    ]
  };
  // Only transient tokens live on the party. All effects use existing game
  // resources. A reply is picked before spending anything and respects both
  // people's inventories, including simultaneous theft or a dropped ration.
  function ydArcCue38(a,b,x){
    if(caged(a))return 'cell';
    if(statusOn(a,'burn'))return 'flame';
    if(a.poison>0)return 'blight';
    if((fl.deaths||[]).slice(x.dead).some(d=>d.knows?.has(a.id)&&d.knows?.has(b.id)))return 'sorrow';
    if(a.gold>x.gold||b.gold>x.other)return 'money';
    if(a.hp<x.hp)return 'wound';
    if(a.fear>x.fear+10)return 'afraid';
    if(a.state==='fight')return 'fight';
    if(x.apart)return 'alone';
    if(x.room===a.room)return null;
    if(ydSiteOf38(a))return 'find';
    if(isRt(a.room,'dark'))return 'shadow';
    if(b.rations>0&&(ydMotive38(a)==='meal'||a.stamina<a.staminaMax*.4))return 'meal';
    if(a.room===fl.heart.room)return 'glory';
    for(const it of fl.items.values())if(Math.hypot(a.tx-it.x,a.ty-it.y)<3){
      if(MONSTERS[it.type]&&it.hp>0)return 'watch';
      if(TRAPS[it.type]&&a.saw.has(it.type))return 'trap';
    }
    return 'route';
  }
  function ydArcPick38(a,b,key,old,cue){
    const rel=ydRelation38(b,a), m=b.mood;
    const weights=[
      Math.max(.4,4+rel.trust/12+(ydMotive38(b)==='friend'||ydNature38(b)==='caring'||ydNature38(b)==='loyal'?4:0)+(old===0?4:0)),
      ydNature38(b)==='greedy'||ydMotive38(b)==='treasure'||old===1?7:2,
      Math.max(.3,1+m.anger/15-rel.like/12+(ydNature38(b)==='spiteful'||old===2?5:0)),
      ydNature38(b)==='dramatic'||ydMotive38(b)==='story'||old===3?6:1.6
    ];
    [weights[0],weights[2],weights[3]]=ydTemperWeights38(b,[weights[0],weights[2],weights[3]]);
    if(cue==='money'&&b.gold<1)weights[0]=0;
    if((cue==='meal'||cue==='money')&&a.gold<1)weights[1]=0;
    return ydEnding38(key,weights);
  }
  function ydArcHands382(a,b,cue,k){
    const x=fl.promise38;
    if(!x||x.a!==a.id||x.b!==b.id||!canHear(a,b)||!ydCoLive(a)||!ydCoLive(b)||
       fl.party.duel38||fl.party.council||caged(b)||hdist(a,b)>3)return false;
    const physical=['cell','money','meal','flame','blight','wound'].includes(cue);
    if(!physical)return !caged(a);
    if(!ydHands382(a,b)||ydArcCue38(a,b,x)!==cue)return false;
    if(cue==='cell'&&b.refuse38===a.id)return false;
    if((cue==='money'||cue==='meal')&&!ydGive382(a,b))return false;
    if(cue==='money'&&k===0&&b.gold<1)return false;
    if((cue==='money'||cue==='meal')&&k===1&&a.gold<1)return false;
    return cue!=='meal'||b.rations>0;
  }
  function ydArcSettle38(a,b,x,cue,k){
    const friend=k===0,deal=k===1,snob=k===2,comic=k===3;
    const good=friend||deal;
    const coin=(a,b)=>{if(a.gold>=1){a.gold--;b.gold++;ydGesture38(b,'$',a)}};
    if(cue==='cell'&&good&&hdist(a,b)<=2)freeCaged(a,true,'rescue',b);
    if(cue==='money'&&friend)coin(b,a);
    if(cue==='money'&&deal)coin(a,b);
    if(cue==='meal'&&good&&b.rations>0){
      if(deal)coin(a,b);
      ydShareSupply382(b,a);a.stamina=Math.min(a.staminaMax,a.stamina+14);
      a.hp=Math.min(a.max,a.hp+Math.ceil(a.max*.035));
    }
    if(cue==='flame'&&good)setStatus(a,'wet',3);
    if(cue==='blight'&&good)a.poison=Math.max(0,a.poison-2);
    if(cue==='wound'&&(friend||comic)){a.bleedUntil=fl.time;a.hp=Math.min(a.max,a.hp+(friend?4:1))}
    if(cue==='wound'&&(friend||comic)||good&&['flame','blight','meal'].includes(cue))ydOweHelp38(a,b);
    if(cue==='find')a.claim38={with:b.nm[0],honest:friend,exaggerate:comic};
    if(snob&&cue==='cell')b.refuse38=a.id;
    if(good&&['watch','shadow','fight','trap','route','alone','wound'].includes(cue))b.cover38={id:a.id,room:a.room,until:fl.time+(deal?7:17)};
    // In the first wave the tactical watcher is inactive. Make a promise
    // of cover valid for one nearby hit, with the usual distance checks.
    if(run.wave===1&&b.cover38?.id===a.id&&b.cover38.until>fl.time&&!a.guard38&&hdist(a,b)<=2.6){
      a.guard38={id:b.id,until:fl.time+4};b.cover38=null;
    }
    if(snob){a.rethink38=true;b.rethink38=true}
    if(comic){fl.party.strain38=Math.max(0,(fl.party.strain38||0)-6);a.mood.anger=Math.max(0,a.mood.anger-8)}
    if(friend)a.fear=Math.max(0,a.fear-6);
    if(deal)ydRelation38(a,b).debt=true;
    const why=snob?'insult':comic?'joke':x.start===2?'peace':cue==='cell'?'rescue':'gift';
    ydCoShift(a,b,[12,3,-14,6][k],[16,5,-18,3][k],why);
    ydCoShift(b,a,[6,1,-5,4][k],[8,2,-7,4][k],why,true);
    const witness=alive().find(o=>o!==a&&o!==b&&o.room===a.room&&hdist(a,o)<4&&canSee(o,b));
    if(witness&&Math.abs(ydRelation38(witness,a).like)>20){
      const side=ydRelation38(witness,a).like>0?1:-1;
      ydCoShift(witness,b,side*(snob?-9:5),side*(snob?-12:5),why);
    }
    const s=fl.stats;s.settled38=(s.settled38||0)+1;
    ((fl.chainLog38||=[])).push([x.habit,x.start,cue,k,!!witness]);
    if(fl.scene38){
      const label={
        cell:good?L('Ratunek z klatki','Cage rescue'):L('Za kratami','Behind bars'),
        wound:friend||comic?L('Opatrunek','First aid'):deal?L('Osłona','Cover'):L('Odmowa pomocy','Help refused'),
        money:good?L('Podział łupu','Loot split'):L('Spór o łup','Loot dispute'),
        flame:good?L('Gaszenie ognia','Fire put out'):L('W płomieniach','On fire'),
        blight:good?L('Odtrutka','Antidote'):L('Zatrucie','Poisoning'),
        meal:good?L('Wspólny posiłek','Shared meal'):L('Ostatnia porcja','Last ration'),
        sorrow:L('Po stracie','In mourning'),alone:L('Znów razem','Reunited'),
        afraid:L('Chwila strachu','A moment of fear'),fight:L('Próba odwagi','A test of courage'),
        find:L('Odkrycie','Discovery'),route:L('Na rozstaju','At a fork')
      };
      fl.scene38.focus38=label[cue]||L('Próba zaufania','A test of trust');
      fl.scene38.chain=[x.habit,x.start,cue,k];
      if(good||comic&&cue==='wound')tacticalCue(b,'help',1.2);
    }
  }
  function ydArcTick38(){
    if(!ydCoSocial38()||fl.arcCheck38>fl.time||fl.time<5||fl.ending!=null||fl.fearless||goingOut())return;
    fl.arcCheck38=fl.time+.55;
    const crew=alive().filter(h=>h.room>=0&&!h.crystal&&!h.fleeing&&!h.goHome&&!panicking(h));
    const x=fl.promise38;
    if(x){
      const a=byId(x.a),b=byId(x.b);
      if(!ydCoLive(a)||!ydCoLive(b)){fl.promise38=null;return}
      // Passing a doorway a step apart is not a reunion.
      if(a.room!==b.room||hdist(a,b)>5){
        x.separatedAt??=fl.time;
        if(fl.time-x.separatedAt>=2.5||hdist(a,b)>5)x.apart=true;
        return;
      }
      delete x.separatedAt;
      if(fl.party.duel38||fl.party.council||!canHear(a,b)||!crew.includes(a)||!crew.includes(b)||caged(b)||fl.time<x.at+4||fl.scene38||hdist(a,b)>3)return;
      const cue=ydArcCue38(a,b,x);if(!cue||cue==='cell'&&hdist(a,b)>2)return;
      const key='payoff.'+cue, ending=ydArcPick38(a,b,key,x.start,cue);
      if(ending===-1)return;
      const physical=['cell','money','meal','flame','blight','wound'].includes(cue);
      if(!ydArcHands382(a,b,cue,ending))return;
      const takes=ydMorePayoffs38[cue];
      const index=takes?(run.exposure38?.[key]||0)%(takes.length+1):0;
      const lines=index?takes[index-1].split('|'):ydPayoffs38[cue];
      if(!ydScene38({a,b,key,kind:'promise',title:a.nm[0]+' · '+b.nm[0],lines:[ydFresh38(lines.slice(0,2)),lines[2+ending]],icon:['🤝','$','☁','?'][ending],ending}))return;
      fl.scene38.arc382=cue;
      if(physical)ydPauseHands382(fl.scene38);
      return;
    }
    if(fl.scene38||fl.time<fl.breath38||fl.party.duel38||fl.party.council)return;
    const pairs=[];
    for(const a of crew){
      if(caged(a)||a.state==='fight'||a.bubble?.until>fl.time||a.offered38)continue;
      const k=a.quirk,room=fl.rooms[a.room];
      if(!room||room.kind!=='room')continue;
      if(k===27&&!a.saw.has('rats')||k===21&&!a.saw.has('mirror')||k===8&&!a.saw.has('bones')||k===14&&!a.fear||k===7&&a.gold<1)continue;
      const b=crew.find(o=>o!==a&&o.room===a.room&&o.state!=='fight'&&!caged(o)&&hdist(a,o)<=3&&canHear(a,o)&&!(o.bubble?.until>fl.time));
      if(b)pairs.push([a,b]);
    }
    const pair=ydPick38(pairs,([a,b])=>ydVariety38('habit.'+a.quirk)*(ydMotive38(a)==='friend'||ydNature38(a)==='curious'?2:1));
    if(!pair)return;
    const [a,b]=pair;
    // A wish can be especially apt in a particular room. Both ways of
    // opening the conversation can lead to any of the later dilemmas.
    const wishKey='wish.'+a.wish,habitKey='habit.'+a.quirk,urge=ydMotive38(a);
    const relevant=a.wish===b.wish||urge==='friend'&&ydRelation38(a,b).like>15||
      urge==='meal'&&a.winded||urge==='safety'&&a.fear>a.courage*.4||
      urge==='treasure'&&a.gold||urge==='revenge'&&a.mood.anger>18||urge==='secret'&&ydSiteOf38(a);
    const wish=ydPick38([false,true],yes=>ydVariety38(yes?wishKey:habitKey)*(yes?(relevant?2:.55):1));
    const key=wish?wishKey:habitKey,ending=ydArcPick38(a,b,key),lines=wish?ydWishTalk38[a.wish]:ydHabitTalk38[a.quirk];
    if(ending===-1||!lines)return;
    if(!ydScene38({a,b,key,kind:'promise',title:a.nm[0]+' · '+(wish?ydWish(a):ydQuirk(a)),lines:[ydFresh38(lines.slice(0,2)),lines[ending+2]],icon:['🤝','$','☁','?'][ending],ending}))return;
    fl.scene38.offer382={habit:wish?wishKey:a.quirk};
  }
  function ydArcOffer382(s){
    const {a,b,ending}=s;
    a.offered38=true;
    fl.promise38={a:a.id,b:b.id,hp:a.hp,gold:a.gold,other:b.gold,fear:a.fear,room:a.room,at:fl.time,dead:(fl.deaths||[]).length,habit:s.offer382.habit,start:ending};
    fl.stats.promises38=(fl.stats.promises38||0)+1;
    ydCoShift(a,b,[5,1,-6,3][ending],[8,2,-6,1][ending],['joke','bet','insult','joke'][ending],true);
  }
