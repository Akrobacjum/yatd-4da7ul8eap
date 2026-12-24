  // 0.38. The first two beats are alternatives, the remaining four answer
  // *either* prompt. Each answer has a consequence in den.js:
  // back the speaker, challenge them, strike a bargain or back out.
  // Keep the speaker of each prompt on the left. No gender assumptions.
  const DEN_SCRIPT = {};
  function denLines(key, pl, en) {
    DEN_SCRIPT[key] = L(pl, en).split('|');
  }

  // On duty. The pair need not be of the same kind.
  denLines('watch',
    'Zmiana! Oddaj drzwi.|Ile jeszcze tu sterczysz?|Już. Uważaj, gryzą.|Do końca świata. Idź.|Daj mi najpierw stołek.|Jak się szef odwróci.',
    'Your shift’s over.|Still guarding that door?|All yours. It bites.|Till the hinges rot.|Trade you for a stool.|Wait till the boss looks away.');
  denLines('first',
    'Teraz ja straszę!|Moja kolej ryczeć.|Ja robię echo.|To był ryk?|Dobra. Ja biorę buty.|A ja przerwę.',
    'My turn to scare!|Let me roar next.|I’ll be your echo.|That was a roar?|Fine. I get the boots.|I’ll take a break.');
  denLines('bet',
    'Kto pierwszy da nogę?|Które z nas zwieje?|Razem. Na trzy.|Ty. Widać po piętach.|Dwa zęby, że ty.|Już mnie tu nie ma.',
    'Who runs first?|Which of us bolts?|Together. On three.|You. Your knees voted.|Two teeth says you.|I’m answering by post.');
  denLines('lesson',
    'Jak robi się grozę?|Pokaż mi dobry wrzask.|Nabierz powietrza…|Przestań się uśmiechać.|Pierwsza lekcja gratis.|Mam tremę.',
    'How do I do scary?|Show me a proper howl.|Breathe in…|Stop smiling first.|First lesson’s free.|I get stage fright.');
  denLines('claw',
    'Pożycz coś ostrego.|Masz czym podrapać?|Bierz. Oddasz po pracy.|Może od razu całą rękę?|Za pół kanapki.|Nie chcę wiedzieć po co.',
    'Got anything sharp?|Can I borrow a claw?|Sure. Back by dawn.|Why stop at the wrist?|Half a sandwich.|Don’t tell me what for.');
  denLines('spot',
    'To mój kąt.|To tu zwykle stoję.|Zmieścimy się.|Masz na to akt własności?|Wynajmę ci połowę.|Tu i tak wieje.',
    'This is my corner.|I haunt this spot.|We can share.|Show me the deed.|Want to sublet half?|It’s drafty anyway.');
  denLines('whisper',
    'Cicho. Zasadzka.|Na paluszkach…|Z lewej, rozumiem.|CO TAKIEGO?!|Za ciszę się płaci.|Ale mi w brzuchu burczy.',
    'Shh. Ambush.|Tiptoes, please.|I’ll take the left.|WHAT DID YOU SAY?!|Silence costs extra.|Tell that to my stomach.');
  denLines('sneeze',
    'A… a…|Kręci mnie w nosie.|Na zdrowie. Z góry.|Nawet o tym nie myśl.|Sprzedam chustkę.|Kichaj w tamtą stronę.',
    'Ah… ah…|My nose is itching.|Bless you in advance.|You wouldn’t dare.|Tissue? One copper.|Aim away from me.');
  denLines('list',
    'Piszę na ciebie skargę.|To już trzecia skarga na ciebie.|Pomogę z ortografią.|Mam na ciebie cztery!|Zgub kartkę za piątaka.|Zmieniam nazwisko.',
    'I’m reporting you.|Third complaint about you.|I’ll help with the spelling.|I’ve filed four about you!|Five says you lose it.|I’m changing my name.');
  denLines('lunch',
    'Kto ugryzł mi obiad?|Kto odgryzł mi pół kanapki?|Oddam ci pół mojego.|Zacznij od własnych zębów.|Wiem. Co dasz za imię?|Ja tu tylko wącham.',
    'Who bit my lunch?|Who ate half my sandwich?|Have half of mine.|Check your own teeth.|Names cost money.|Just here for the smell.');
  denLines('help',
    'Blisko mnie, dobra?|Osłonisz mi tył?|Aż do ostatniej kostki.|Znowu mam cię niańczyć?|Ty mnie potem też.|Tylko do tych drzwi.',
    'Stay close, yeah?|Watch my back?|To the last bone.|More babysitting?|You owe me one.|Only as far as the door.');
  denLines('promotion',
    'Szef mnie zauważył!|Chyba będzie awans.|Postawię ci kolejkę.|Widział twój bałagan.|Załatw mi stołek.|Nie wymieniaj nazwisk.',
    'The boss noticed me!|Promotion coming up!|Drinks on me.|He saw the mess.|Get me a desk job.|Keep my name out of it.');
  denLines('quiet',
    'Słyszysz tę ciszę?|Czemu tak tu cicho?|Nie psuj. Posłuchaj.|Bo nikt cię nie lubi.|Wynajmijmy pokój.|Coś tu nie gra.',
    'Hear that silence?|Why so quiet in here?|Enjoy it with me.|No one likes you.|Let’s rent the room out.|I don’t like this.');
  denLines('alarm',
    'Alarm! Chyba.|Tam coś się rusza!|Sprawdzimy razem.|To twój cień.|Brać za to nadgodziny?|Daj znać, jak przejdzie.',
    'Alarm! Probably.|Something moved!|Let’s check it out.|That’s your shadow.|Is this overtime?|Tell me when it’s gone.');
  denLines('speech',
    'Za szefa! Za loch!|Za przyszłość lochu!|I za ciebie!|Skróć przemowę.|Za pół stawki?|Czuję nadchodzący katar.',
    'For boss and burrow!|For our glorious future!|And for you!|Skip to the end.|On half pay?|I feel a cold coming on.');
  denLines('chorus',
    'Na trzy ryczymy.|Razem, z przepony!|Raz… dwa…|Fałszujesz już teraz.|A kto bierze solówkę?|Nie znam słów.',
    'Roar on three.|From the diaphragm!|One… two…|You’re already flat.|Who gets the solo?|I forgot the words.');
  denLines('clean',
    'Kto tu sprząta?|Czyja kolej z mopem?|Ja. Ty potrzymaj wiadro.|Twoja. Od roku.|Rzut monetą?|Nie ma mnie. Jest plama.',
    'Who’s on cleanup?|Whose turn to mop?|Me. Hold the bucket.|Yours, since last year.|Flip for it?|I’m part of the stain.');
  denLines('anniversary',
    'Rok tu razem gnijemy.|Dziś nasza rocznica.|Wciąż pamiętam zapach.|Najdłuższy dzień życia.|Należy się dodatek.|To już dziś?!',
    'A year rotting together.|It’s our anniversary.|I remember that smell.|Longest day of my life.|We deserve hazard pay.|That’s TODAY?!');
  denLines('rookie',
    'Jak tu jest na warcie?|Pierwszy dzień. Rady?|Trzymaj się mnie.|Nie dotykaj mojej ściany.|Tu się płaci wpisowe.|Też szukam wyjścia.',
    'Any tips for watch duty?|First shift. Advice?|Stick with me.|Stay off my wall.|There’s a joining fee.|I’m still lost too.');
  denLines('chair',
    'Znowu drzazga!|Znowu się wbiło!|Daj, wyciągnę.|Masz siedzieć na wrogu.|Sprzedajmy na opał.|Ja wolę podłogę.',
    'Another splinter!|It’s stuck again!|Let me get it out.|Sit on a hero instead.|Sell it as firewood.|I prefer the floor.');
  denLines('secret',
    'Lubimy się po cichu?|O nas ani słowa.|Jak zawsze, paskudo.|Nie schlebiaj sobie.|Za wspólny obiad.|Szef chyba słyszał.',
    'Secret friends?|No one knows about us.|Always, ugly.|Don’t flatter yourself.|Buy me lunch first.|Think the boss heard.');
  denLines('peace',
    'Zakopiemy topór?|Rozejm do jutra?|I koniec z gryzieniem.|W twoim czole?|Kto stawia kolację?|Daj mi się przespać.',
    'Bury the hatchet?|Truce till dawn?|No more biting.|In your skull?|Who’s buying dinner?|Let me sleep on it.');
  denLines('wrong',
    'Uwaga, coś za tobą!|Widzę cel!|Spokojnie, to ja.|Odłóż to, idioto!|Za celne trafienie płacisz.|Schowam się. Dla pewności.',
    'Behind you!|Target spotted!|Easy, it’s me.|Put that down, idiot!|Hit me and you pay.|I’ll duck, just in case.');
  denLines('return',
    'Znowu mam wszystkie zęby!|Powrót do żywych!|Brakowało mi ciebie.|Na jak długo tym razem?|Oddaj zaległy czynsz.|Już? To ja na przerwę.',
    'Got all my teeth back!|Back from the dead!|I missed your ugly mug.|For how long this time?|Rent’s overdue.|Already? My break then.');
  denLines('glory',
    'Widzisz? To moja zasługa.|Szef chyba patrzył!|Zrobisz to jeszcze raz?|Gdzie brawa dla mnie?|Podzielimy się premią.|To ja zejdę z drogi.',
    'All my doing!|The boss saw that!|Do it again!|Where’s my applause?|Split the bonus with me.|I’ll step aside then.');
  denLines('split',
    'Jak dzielimy fanty?|Co z łupem?|Pół na pół.|Nic ci się nie należy.|Ty worek. Ja zawartość.|Oddajmy, póki czas.',
    'How do we split it?|What about the loot?|Right down the middle.|You get nothing.|Bag for you, gold for me.|Put it back. Quickly.');
  denLines('pet',
    'Przygarniemy to małe?|Może tu z nami zostać?|Nazwiemy je Szef.|Już mam ciebie.|Kto płaci za karmę?|A jak urośnie?',
    'Can we keep it?|Let it stay with us?|Let’s name it Boss.|I’ve already got you.|Who pays for feed?|What if it gets bigger?');
  denLines('pass',
    'Chcę wolne w piątek.|Zastąpisz mnie na noc?|Jasne. Wyśpij się.|Nie ma tu piątków.|Za dwie twoje zmiany.|Ja też mam pogrzeb.',
    'I need Friday off.|Cover the night shift?|Sure. Get some sleep.|We don’t have Fridays.|You take two of mine.|I’m at a funeral too.');
  denLines('envy',
    'Wszyscy mówią o tobie.|Ponoć dobrze straszysz.|To dzięki tobie.|Boli, co?|Mogę dawać lekcje.|Kto im powiedział?',
    'Everyone talks about you.|Quite the scare, I hear.|You taught me well.|Stings, doesn’t it?|I give paid lessons.|Who told them?');
  denLines('night',
    'Też nie możesz spać?|O czym myślisz po nocy?|Dobrze, że tu jesteś.|O tym, jak cię uciszyć.|O podwyżce.|Czasem o słońcu.',
    'Still awake?|What keeps you up?|Glad you’re here.|How to shut you up.|My next raise.|I miss the sun sometimes.');

  // At the boundary, monster speaks first, hero answers.
  denLines('password',
    'Stój! Hasło!|Bez hasła ani kroku.|Hasło brzmi „proszę”.|Przecież nie ma hasła.|Znam tylko cenę.|Może jednak inne drzwi.',
    'Halt! Password?|No password, no entry.|It’s “please”.|There is no password.|I only know the price.|Wrong door. Sorry.');
  denLines('pension',
    'Też kiedyś był tu mój rajd.|Kiedyś też tu był mój łup.|Co się stało?|I to ma mnie wzruszyć?|Tu lepiej płacą?|Ja jeszcze mogę zawrócić.',
    'I used to raid this place.|Once I was on your side.|What happened?|Is this the sad bit?|Better pay down here?|I can still turn back.');
  denLines('toll',
    'Przejście płatne.|Myto od każdej nogi.|Daj kwit i idę.|To nie jest droga!|A jak przeskoczę?|To ja tu poczekam.',
    'There’s a toll.|We charge by the leg.|I’ll need a receipt.|This isn’t even a road!|What if I hop?|I’ll just wait here.');
  denLines('again',
    'Znam cię skądś.|My się już znamy, co?|Dobrze cię widzieć.|Wciąż ci mało?|Wisisz mi złotniaka.|Mylisz mnie z bratem.',
    'I know that face.|Haven’t we met?|Glad you’re still here.|Still got that nose, huh?|You owe me a copper.|I have a twin.');
  denLines('badscare',
    'BU! …No i?|Trochę strasznie, co?|Daj mi sekundę na krzyk.|Mój kot robi to lepiej.|Mam piszczeć za darmo?|Nie rób tak więcej.',
    'BOO! …Well?|Scared yet?|Give me a second to scream.|My cat does it better.|You paying for screams?|My heart skipped a nap.');
  denLines('sorry',
    'Hej, oddychaj!|Bez przesady. Tylko straszę.|Już lepiej. Dziękuję.|Prosto do ucha?!|Płać za leczenie.|Moje nogi idą same!',
    'Hey, breathe!|It was only a scare.|Better. Thanks.|Right in my ear?!|You owe me new pants.|My legs have other plans!');
  denLines('bars',
    'Podoba się apartament?|Wygodnie za kratami?|Ładny widok na ciebie.|Wypuść mnie, szkodniku!|Ile za klucz?|Szukam okna.',
    'Enjoying the suite?|Settled in behind bars?|Lovely view of you.|Get me out, vermin!|How much for a key?|Looking for a window.');
  denLines('insult',
    'Tchórz z ciebie.|Dużo gadasz jak na tchórza.|Może i tak.|Powtórz mi to z bliska.|Płacą mi za odwagę.|Chcę tylko przejść.',
    'Coward.|Big talk for a coward.|Maybe I am.|Say it to my face.|I get paid to be brave.|I just want to pass.');
  denLines('lost',
    'Gdzie jest mój pokój?|Ja tu chyba nie pracuję…|Chodź, poszukamy.|I ty mnie chcesz złapać?|Mam mapę. Tanio.|Też nie wiem, gdzie jestem.',
    'Which way is my room?|Is this even my dungeon?|Let’s go find out.|And you’re hunting me?|I sell maps. Cheap.|I’m lost too.');
  denLines('prisoner',
    'Ktoś za kratami cię woła.|Słyszysz ten płacz za ścianą?|Prowadź mnie.|Wiem, że to ty płaczesz.|Zamienimy się jeńcami?|Mam dziś zakaz ratowania.',
    'They’re calling for you.|Hear that sobbing inside?|Lead the way.|That’s you crying.|Prisoner exchange?|I’m off rescue duty.');
  denLines('weakness',
    'Tylko nie łaskocz.|Byle nie pod żebra.|Słowo honoru.|Dzięki za podpowiedź!|Co za to dostanę?|Też tego nie znoszę.',
    'No tickling!|Spare the ribs.|On my honour.|Thanks for the tip!|What’s in it for me?|Same here.');
  denLines('manners',
    'Uważaj, tu jest ślisko.|Ostrożnie. Łatwo tu upaść.|Dzięki za ostrzeżenie.|Wiem, co kombinujesz.|Ile za bezpieczne przejście?|Lepiej wrócę.',
    'Mind the step.|Your pack’s coming loose.|That’s very kind!|Hands to yourself!|Fine. You get a discount.|Now I’m really scared.');
  denLines('hush',
    'Ciszej, mam migrenę.|Zdejmij te brzękadła.|Zaraz. Już kończę rajd.|TO TAKA ZBROJA!|Kup mi kapcie.|Przepraszam. Już znikam.',
    'Quiet. Migraine.|Take off the jingles.|Almost done raiding.|IT’S THE ARMOUR!|Buy me slippers.|Sorry. I’ll be gone soon.');
  denLines('hire',
    'Szukamy kogoś na nocki.|Nie chcesz zmienić stron?|Od kiedy mogę zacząć?|W tym smrodzie?!|Ile za godzinę?|Mnie nie wolno po nocy.',
    'We need a night guard.|Ever thought of switching?|When do I start?|With this smell?!|Hourly rate?|I have a curfew.');
  denLines('fan',
    'Mam twój plakat!|Podpiszesz mi hełm?|Dla kogo podpisać?|Po walce, dobrze?!|Podpis za złoto.|Nie mów gildii.',
    'I’ve got your poster!|Sign my helmet?|Who’s it for?|After the fight, please!|Signatures cost gold.|Don’t tell the guild.');
  denLines('grudge',
    'Pamiętam tamten cios.|Jeszcze boli przez ciebie.|Mogę to opatrzyć.|Dziś zaboli bardziej.|Może odszkodowanie?|To musiał być ktoś inny.',
    'I remember that hit.|It still hurts, you know.|Let me dress it.|Wait till the next one.|Want a settlement?|I was never here.');
  denLines('echo',
    '„Szybko i po cichu”, tak?|„Nikt nas nie usłyszy”…|Dobry słuch!|Przestań przedrzeźniać!|Ile za milczenie?|Kto jeszcze słyszał?',
    '“Quick and quiet,” huh?|“No one will hear us”…|Nice ears!|Quit copying me!|Price for silence?|Who else heard that?');
  denLines('truce',
    'Chwila przerwy?|Rozejm na pięć oddechów?|Jeden wdech… drugi…|Już po przerwie!|Kupię szósty.|Nie umiem teraz oddychać.',
    'Quick break?|Truce for five breaths?|Breathe in… breathe out…|Break’s over!|I’ll buy a sixth.|I can’t breathe right now.');
  denLines('corpse',
    'Leżę. Nie widzisz?|Jestem trupem.|To śpij spokojnie.|Trupy nie pyskują.|Oszczędzę ci pogrzebu.|A to przepraszam!',
    'Can’t you see I’m dead?|I’m a corpse.|Rest in peace then.|Corpses don’t talk back.|Save on burial costs?|Oh! Pardon me!');
  denLines('furniture',
    'Jestem kredensem.|To ja, zwykła szafka.|Mogę się oprzeć?|Meble nie sapią.|Co masz w szufladach?|Takich mebli się boję.',
    'Just a cupboard.|Ordinary furniture here.|Can I lean on you?|Cabinets don’t pant.|What’s in the drawers?|I’m afraid of antiques.');
  denLines('hungry',
    'Też ci burczy w brzuchu?|Coś pachnie obiadem.|Mam pół racji.|To zapach twojej klęski.|Po ile tu zupa?|Nie patrz tak na mnie.',
    'Stomach growling too?|Smells like lunch.|We can share mine.|That’s the smell of defeat.|What’s soup going for?|Don’t look at me like that.');
  denLines('review',
    'Jak oceniasz obsługę?|Ile gwiazdek za grozę?|Pięć. Cudownie okropnie.|Jedna. I to za schody.|Przekup mnie.|Nie wrócę tu więcej.',
    'Rate our service?|How many stars for terror?|Five. Horribly good.|One. For the stairs.|Make me an offer.|I’m never coming back.');
  denLines('address',
    'To zły adres. Tu nie ma skarbca.|Skarbiec jest piętro niżej.|To pokaż, gdzie mam iść.|Nie nabiorę się.|Sprzedam ci adres gildii.|Czy to chociaż ten loch?',
    'No treasure here.|Treasure’s a floor down.|Show me the way?|Nice try.|Want the guild address?|Is this the right dungeon?');
  denLines('alike',
    'Wiesz co? My się dogadamy.|Coś nas łączy.|Też tak myślę.|Oby jak najkrócej.|Założymy spółkę?|To mnie właśnie martwi.',
    'I think we’ll get along.|We have a lot in common.|I thought so too.|Let’s put a stop to that.|Start a business?|That’s what worries me.');
  denLines('pride',
    'Z kim masz zaszczyt walczyć?|Wiesz, z kim tu walczysz?|Z kimś godnym mnie.|Z cudzą pomyłką.|Z kimś z nagrodą za głowę.|Właśnie sprawdzam w księdze.',
    'Who are you facing today?|Know who you’re facing?|A worthy opponent.|A clerical error.|A walking bounty.|Let me check the index.');
  denLines('bye',
    'Wpadnij jeszcze!|Już nas opuszczasz?|Jeszcze się zobaczymy!|Prędzej zjem buty.|Mam zniżkę na powrót?|Nie idź za mną!',
    'Come again!|Leaving so soon?|See you next raid!|I’d sooner eat my boots.|Discount on re-entry?|Don’t follow me!');
  denLines('last',
    'Mam ostatnią prośbę.|Zanim mnie dobijesz…|Słucham.|Nie przeciągaj.|Zależy, ile kosztuje.|Nie mogę patrzeć.',
    'One last request.|Before you finish me…|I’m listening.|Make it quick.|Depends on the cost.|I can’t watch.');
  denLines('shoes',
    'Pożycz mi jeden but.|Ładnie ci w tych butach.|Przymierz prawy.|Oddaj lewy!|Wymienię na klucz.|Boso też dam radę.',
    'Spare a boot?|Nice boots you’ve got.|Try the right one.|Give back the left!|Trade for a key?|I can run barefoot.');
  denLines('caught',
    'Widzę was, gołąbki.|Trochę prywatności?|Tak. Dzięki.|Pilnuj swoich spraw!|Płać za widok.|To tylko opatrunek!',
    'I see you, lovebirds.|Need some privacy?|Yes. Thank you.|Mind your business!|No free shows.|It’s just a bandage!');
  denLines('complaint',
    'Tu można składać skargi.|Co wpisać w raporcie?|Przemiła załoga.|Poproszę szefa!|Żądam zwrotu kosztów.|Zostaw mnie bez nazwiska.',
    'Taking complaints here.|What goes in my report?|Lovely staff.|Get me the boss!|I demand a refund.|Leave my name out.');
  denLines('bite',
    'Mogę cię ugryźć?|Lubisz ostre wrażenia?|Tylko delikatnie.|Najpierw umyj zęby.|Kolacja najpierw.|Nie przy ludziach!',
    'May I have a bite?|Feeling adventurous?|Go easy on me.|Brush your teeth first.|Dinner first.|Not in front of everyone!');
  denLines('witness',
    'Wciąż się kłócicie?|Nie przeszkadzam wam?|Rozsądź ten spór.|Ciebie też to czeka.|Za świadka płacę.|Powiedz, że mam rację!',
    'Still bickering?|Am I interrupting?|Settle this for us.|You’re next.|I pay my witnesses.|Tell them I’m right!');

  // Partnerships, in the planner order. The first speaker always has
  // the first body in DEN_DUETS, even if the second was placed first.
  denLines('web',
    'Gonię! Szykuj sieć!|Łap, biegnie do ciebie!|Już tkam!|Nie w moją sieć!|Połowa dla mnie.|To nie mucha!',
    'Coming your way!|Spin it! I’ve got one!|Web ready!|Off my silk!|I get half.|That’s not a fly!');
  denLines('song',
    'Celuj, ja zaśpiewam.|Za chwilę refren!|Na wysokim C!|Już nic nie słyszę!|Jedna nuta, jedna strzała.|Tylko mi nie tańcz.',
    'Take aim. I’ll sing.|Here comes the chorus!|Fire on high C!|My ears!|One shot per note.|No dancing, please.');
  denLines('bridge',
    'Prowadzę ci gościa!|Zamknij przejście!|Sam się nie przeciśnie.|Ty też nie przejdziesz.|A gdzie moje myto?|Przerwa na rozciąganie.',
    'Got you a visitor!|Block the passage!|No squeezing by.|You’re stuck too.|Where’s my toll?|Stretch break.');
  denLines('nightfall',
    'Gaszę światło.|Twój czas, cieniu!|Wreszcie mnie nie widać.|Ale nie wszystko naraz!|Pożycz mi swoją ciemność.|Gdzie są wszyscy?',
    'Lights out.|Your turn, Shadow!|Invisible at last.|One candle at a time!|Lend me your dark.|Where did everyone go?');
  denLines('bell',
    'Dzwonię na łowy!|Słyszysz sygnał?|Czuję też zapach!|Teraz słyszę tylko pisk.|Ile za trop?|Daj ucichnąć dzwonom.',
    'Hunt bell!|Hear my signal?|I smell it too!|All I hear is ringing.|Price per trail?|Let my ears recover.');
  denLines('heal',
    'Naprawiam ci żebra!|Trzymaj się, duży!|Mogę za dwóch!|To nie moje żebra!|Zrobisz też zęby?|Czekam na znieczulenie.',
    'Fixing your ribs!|Hang on, big guy!|Ready for round two!|Wrong ribs!|Do you do teeth?|I need a sedative.');
  denLines('bones',
    'Kości, do szeregu!|Wstań i idź!|Nogi na miejscu.|Mam dość wstawania.|Jeszcze jeden kręgosłup?|Nie widzę czaszki.',
    'Bones! Fall in!|Rise and walk!|Legs attached.|Sick of rising.|Spare a spine?|Where’s my skull?');
  denLines('key',
    'Schowaj klucz!|Masz klucz. Biegiem!|Już mnie nie ma.|Nie jestem wieszakiem!|Oddam za nagrodę.|Który klucz?',
    'Hide this key!|Take it and run!|Already gone.|I’m not a hook!|I’ll sell it back.|Which key?');
  denLines('bait',
    'Przynęta gotowa.|Gdzie wysypać złoto?|Tuż za zapalnikiem.|Nie ruszaj skarbca!|Zacznij od miedzi.|Ja tu nic nie mam.',
    'Bait’s ready.|Where does the gold go?|Right past the fuse.|Hands off the vault!|Try copper first.|What gold?');
  denLines('dream',
    'Zawodzę. Ty w sen!|Kołysanka gotowa.|Mam piękny koszmar.|Nie w tej tonacji!|Kto bierze sny?|Też mi się oczy kleją.',
    'I wail, you haunt.|Lullaby ready.|Got a lovely nightmare.|Wrong key!|Who gets the dreams?|I’m sleepy too.');
  denLines('rats',
    'Lepię! Teraz wy!|Tu łapy utkną na dobre.|Gryziemy z lewej!|Nas też łapiesz!|Tylko za ser.|Wyciągniesz nas?',
    'Stuck! Get in there!|Feet glued down!|Bite from the left!|We’re stuck too!|Only for cheese.|Can we get out?');
  denLines('furnace',
    'Żużel gotowy!|Rozgrzej mnie!|Ognia!|Już się topisz!|Daj paliwo.|Dym mi idzie w oczy.',
    'Slag ready!|Turn up the heat!|Fire it is!|You’re melting!|Feed the furnace.|Smoke in my eyes.');
  denLines('swarm',
    'Zasłonimy oczy!|Lećmy na głowy!|A ja po nogi.|Zła głowa!|Mózg dla mnie.|Nie widzę!',
    'We’ll cover their eyes!|Go for the head!|I’ll take the legs.|Wrong head!|Dibs on brains.|Can’t see!');
  denLines('volley',
    'Salwa na mój znak!|Strzelaj znad głowy!|Nie ruszaj się!|Sam sobie strzelaj!|Płacicie za strzały?|A jak trafię w szefa?',
    'Volley on my mark!|Over my head!|Hold still!|Do it yourself!|You buy the arrows?|What if I hit the boss?');
  denLines('terror',
    'Pokaż się we śnie.|Teraz go nawiedź!|Już tam jestem.|Znów mam grać babcię?|Połowa krzyku dla mnie.|Trochę tam ciasno.',
    'Haunt that dream.|Show up in their sleep!|Already there.|Grandma again?!|Half the scream is mine.|Bit crowded in there.');
  denLines('rivals',
    'Razem? Tylko ten raz.|Odłóżmy spór.|Na trzy!|Uciekaj mi z drogi!|A premia dla kogo?|Nie ufam ci.',
    'Together just this once?|Put the feud aside.|On three!|Out of my way!|Who gets the bonus?|I don’t trust you.');

  // History: veteran on the left except protégé and envy.
  denLines('scar',
    'Widzisz tę szramę?|Tu jeszcze boli.|Dobrze się trzymasz.|Mam większą!|Ile za taką?|Nie pokazuj mi tego.',
    'See this scar?|Still hurts here.|Looking good.|Mine’s bigger!|What did that cost?|Put it away!');
  denLines('habit',
    'Teraz robię to inaczej.|Mam swój sposób.|Pokaż mi.|I tak się nie uda.|Naucz mnie za grosz.|Wolę po staremu.',
    'I changed my routine.|I’ve got a trick.|Show me.|Won’t work.|Teach me for a penny?|I like the old way.');
  denLines('jealous',
    'Cały loch o tobie gada.|Znów cię wielbią.|Też o tobie wspomnę.|A ty wciąż w cieniu.|Chcesz kupić podpis?|Wolę ciszę.',
    'You’re all the rage.|Everyone adores you.|I’ll put in a good word.|Still in my shadow?|Want an autograph?|I’d like some quiet.');
  denLines('recognition',
    'Co się tak gapisz?|Znasz moją twarz?|Z pieśni w tawernie!|Ty?! To za przyjaciela!|Z listu gończego.|Tylko ze złych snów.',
    'What are you staring at?|Know this face?|From a tavern song!|You! This is for my friend!|From a wanted poster.|Only in nightmares.');
  denLines('ache',
    'Stara rana się odzywa.|Łupie mnie na deszcz.|Oprzyj się o mnie.|To od lenistwa.|Sprzedać ci maść?|Tylko nie mdlej.',
    'My old wound aches.|Rain in my bones.|Lean on me.|That’s just laziness.|Need some ointment?|Don’t faint on me.');
  denLines('student',
    'Mogę patrzeć, jak walczysz?|Naucz mnie tego ruchu.|Najpierw krok w bok.|Nie nadążysz.|To kurs płatny.|Nie pamiętam jak.',
    'Can I watch you fight?|Teach me that move.|First, step aside.|You can’t keep up.|Tuition’s extra.|I forget how.');
  denLines('trophy',
    'Widzisz, co mam u pasa?|Pamiątka z poprzedniej fali.|Należało ci się.|To tylko guzik!|Sprzedasz?|Oby nie przynosiła pecha.',
    'See what’s on my belt?|A little souvenir.|You earned it.|It’s a button!|For sale?|Hope it’s not cursed.');
  denLines('mistaken',
    'Ponoć był tu smok.|Znowu mówią o smoku.|To przez twój ryk.|To mój brzuch!|Bierz smoczą stawkę.|Gdzie?!',
    'They say a dragon lives here.|More dragon rumours.|That roar of yours.|That was my stomach!|Ask for dragon pay.|WHERE?!');
  denLines('memory',
    'Pamiętasz tamtą falę?|Dawniej to były rajdy.|Aż mi ciepło na sercu.|Znowu ta historia?|Za ile było wtedy złoto?|Nie chcę pamiętać.',
    'Remember that raid?|Those were real raids.|Warms my heart.|This story again?|What did gold cost then?|I’d rather forget.');
  denLines('fame',
    'Mam dość tej sławy.|Znowu chcą autografy.|Zasłonię cię.|Sami się o to prosimy.|Sprzedajemy od jutra.|Chyba ktoś tu idzie.',
    'I’m sick of fame.|More autograph hunters.|I’ll cover you.|We asked for this.|Start charging tomorrow.|I hear footsteps.');

  // Optional replies from the first speaker. Index = outcome, not a random
  // punchline. These can be used after either variant of the opening beat.
  const DEN_VOICE = {};
  function denVoice(trait,pl,en){ DEN_VOICE[trait]=L(pl,en).split('|'); }
  denVoice('loyal','Można na ciebie liczyć.|Ja swoich nie zostawiam.|Umowa to umowa.|W razie czego zostaję.','I knew I could count on you.|I stand by my own.|A deal’s a deal.|I’m staying.');
  denVoice('proud','Mamy klasę.|Zapamiętam tę zniewagę.|Honor ma swoją cenę.|Zejdź mi z drogi.','We have standards.|I’ll remember that insult.|Honour has a price.|Stand aside.');
  denVoice('lazy','Mniej roboty dla mnie.|Ale mi się nie chce…|Wpisz mi to w godziny.|To może drzemka?','Less work for me.|Too much effort.|Put it on my timesheet.|Nap time?');
  denVoice('caring','Dzięki. Potrzebujesz czegoś?|Hej, co się stało?|Też masz co jeść?|Dasz sobie radę?','Thanks. Need anything?|Hey, what’s wrong?|Got enough to eat?|You going to be okay?');
  denVoice('spiteful','Aż mi ciebie szkoda.|Jutro znajdziesz coś w bucie.|Licz palce po transakcji.|To nawet zabawne.','Almost feel sorry for you.|Check your boots tomorrow.|Count your fingers after.|That’s almost funny.');
  denVoice('dramatic','Niech piszą o nas pieśni!|O, jakże boli zdrada!|Świat jest na sprzedaż!|I znów pustka…','Let them sing of us!|Oh, the sting of betrayal!|All the world’s for sale!|And then… nothing.');
  denVoice('tearful','Aż się wzruszam…|To tylko kurz w oku.|Mam tylko mokrą chustkę.|Nie teraz, łzy…','I’m tearing up…|It’s dust in my eye.|All I have is a wet hanky.|Not now, tears…');
  denVoice('sentimental','Jak za dawnych lat.|Kiedyś było inaczej.|Zachowam to na pamiątkę.|Przynajmniej mamy wspomnienia.','Just like old times.|Things used to be different.|I’ll keep a souvenir.|We’ll have the memories.');
  denVoice('vain','Z moim urokiem łatwo.|Zawiść źle robi na cerę.|Mam płacić uśmiechem?|Czekaj, poprawię włosy.','It’s my natural charm.|Envy ages you.|Will a smile do?|Wait. My hair.');
  denVoice('greedy','Zysk dla nas obojga.|Tego nie było w umowie.|Zejdź trochę z ceny.|To nic nie kosztuje!','Profit for both of us.|That wasn’t in the deal.|Can you go lower?|It’s free!');
  denVoice('coward','Uff. Mogę wyjść?|Nie bij od razu!|Weź wszystko. Byle szybko.|Poczekaj na mnie!','Phew. Can I come out?|Don’t hit me!|Take it all. Hurry.|Wait for me!');
  denVoice('brave','Idziemy razem!|Nie boję się ciebie.|Nie potrzebuję nagrody.|To pójdę przodem.','Together we go!|You don’t scare me.|Keep the reward.|I’ll go first.');
  denVoice('careful','Sprawdźmy tylko wyjścia.|Potrzebuję planu B.|Na piśmie, proszę.|Rozejrzę się.','Let’s check the exits.|Time for plan B.|In writing, please.|I’ll take a look.');
  denVoice('superstitious','Dobry znak!|Tak mówiły karty.|Tylko nie trzynaście.|Oby to nie był znak…','Good omen!|The cards warned me.|Anything but thirteen.|I hope that’s no omen…');
  denVoice('curious','A jak to robisz?|Ciekawe. Dlaczego?|A co, jeśli odmówię?|Ale co dalej?','How do you do it?|Interesting. Why?|What if I refuse?|What happens next?');
  denVoice('hothead','Wreszcie!|Powtórz to!|Szybciej, szybciej!|Nie mam czasu!','Finally!|Say that again!|Get on with it!|No time for this!');
  const DEN_BOSS = {
    duty:L('Szefie! Drzwi nadal tu są.|Kontrola podłogi. Twarda.|Proszę o zmianę. Lub kanapkę.|Szefie, po co nam sufit tak nisko?|Stanowisko czeka na intruza.|Melduję, że nikt nie zginął. Jeszcze.','Boss! Door’s still here.|Floor inspection. Still hard.|Send relief. Or lunch.|Boss, why the low ceiling?|Ready for trespassers.|No casualties to report. Yet.'),
    scare:L('Szefie! Ten krzyk to mój!|Jeden uciekł. Taki był plan.|Czy to liczy się do premii?|Szefie, widzisz te pięty?|Proszę zapisać ten wrzask.|A miała być trudna zmiana!','Boss! That scream was mine!|One got away. As planned.|Does that count for my bonus?|See those heels, boss?|Put that shriek on my record.|So much for a hard shift!'),
    pain:L('Proszę o drugi komplet żeber.|Szefie, potrzebuję plastra.|Nie mówcie o tym w biurze.|To tylko rysa. Głęboka.|Mogę na chwilę do szamana?|Szefie, to była moja dobra strona!','I need a spare set of ribs.|Boss! A bandage, please.|Keep this out of the office.|Only a scratch. A deep one.|Can I see the shaman?|Boss, that was my good side!'),
    flee:L('To taktyczny odwrót, szefie!|Ja tylko nabieram rozpędu!|Bronię zaplecza!|Nie uciekam. Rozgrzewka!|Szefie, znasz jakiś skrót?|Gonię własny cień!','Tactical retreat, boss!|Just getting a running start!|Guarding the rear!|Not fleeing. Warming up!|Boss, know any shortcuts?|Chasing my shadow!')
  };

  // Two further self-contained exchanges per subject. Each five-line beat
  // has its own setup and four replies. The closing pair comments on the
  // original beat only, on acceptance or refusal respectively.
  const DEN_ALT={};
  function denAct(id,pl,en){ DEN_ALT[id]=L(pl,en).split('|'); }
  denAct('watch',
    'Zluzować cię?|Dzięki. Ledwo stoję.|O trzy godziny za późno.|Tylko za zastępstwo.|Nie, śpię na stojąco.|Kto liczy wchodzących?|Ja. Pierwszy twój.|A kto umie liczyć?|Doliczaj podatek.|Mylą mi się nogi.|Klucz pod wycieraczką.|To przestawiam drzwi.',
    'Need relief?|Thanks. Barely standing.|Three hours late.|Cover my next shift.|No, I sleep standing up.|Who counts visitors?|Me. First one’s yours.|Who here can count?|Add the tax.|Too many legs.|Key’s under the mat.|Moving the door then.');
  denAct('first',
    'Zacznę od zębów.|Ładnie lśnią.|Od mycia zacznij.|Pożycz dwa.|Ja zamknę oczy.|Skoczę zza rogu!|Dam ci znak.|Nie masz rogu.|Założę się, że nie trafisz.|Byle nie na mnie!|Przećwiczmy raz.|To przebij to!',
    'I’ll lead with teeth.|Nice and shiny.|Start with brushing.|Loan me two.|Eyes shut then.|Corner ambush!|I’ll give the signal.|There’s no corner.|Bet you miss.|Not on me!|Let’s rehearse.|Top that!');
  denAct('bet',
    'Założę się, że zwiejesz przede mną!|Daj mi tylko dobry pretekst.|A kto już stoi przy drzwiach?|Dwa zęby, że jednak ty.|A mogę już zacząć?|Kto stawia na remis?|Ja! Razem do drzwi.|Ty nie dotrzymasz kroku.|Jaki kurs?|A można nie biec?|Biegnij równo.|Sprawdzimy!',
    'Bet you’ll bolt first!|Just give me a good excuse.|Who’s already at the door?|Two teeth say it’ll be you.|Can I start now?|Anyone betting on a tie?|Me! Race to the door.|You’ll never match my pace.|What odds?|Can I sit this out?|Keep pace.|We’ll see!');
  denAct('lesson',
    'Dobrze tak? Grr?|Niżej, z brzucha.|Tak robi czajnik.|Za ocenę dopłać.|Trochę mi głupio.|Ćwiczymy z lustrem?|Razem przodem!|Pęknie od ciebie.|Kto odkupi szkło?|Odbicie mi grozi.|Chyba już łapię.|A tobą kto straszy?',
    'Like this? Grr?|Lower. From the gut.|That’s a kettle.|Grading costs extra.|Bit embarrassing.|Practice in a mirror?|Both face forward!|You’ll crack it.|Who pays for glass?|My reflection’s mean.|Getting the hang of it.|Who scares with you?');
  denAct('claw',
    'Muszę otworzyć puszkę.|Podważ tu.|Użyj głowy. Dosłownie.|Pół puszki za pomoc.|Nie lubię konserw.|Ktoś ma pilniczek?|Łap mój.|Spiłuj sobie język.|Oddasz z procentem.|Gdzieś tu leżał.|Zwrócę umyte.|Ostatni raz proszę.',
    'I need this tin open.|Pry here.|Use your head. Literally.|Half the tin’s mine.|Hate canned food.|Anyone got a file?|Catch mine.|File that tongue.|Return with interest.|Had one somewhere.|I’ll wash it first.|Last time I ask.');
  denAct('spot',
    'Przesuń się o włos.|O dwa, proszę.|Ani na krok.|Policzę od łokcia.|Który włos?|Kto tu postawił taboret?|Dla ciebie!|Wreszcie mnie widzisz?|To lokal na wynajem.|Podobno był tu zawsze.|Ustawmy wartę razem.|Wzywam mierniczego.',
    'Move over a hair.|Have two.|Not an inch.|Charging by the foot.|Which hair?|Who put a stool here?|It’s for you!|See me now?|That’s a rental.|Always been here.|Let’s stand together.|Calling a surveyor.');
  denAct('whisper',
    'Słyszysz kroki?|Już kucam.|To twoje zęby.|Ile par butów?|Nie oddycham.|Odwróć ich uwagę.|Pokażę ogon.|A co, boisz się?|Chcę ich sakwy.|Zauważą mnie!|Właśnie tak.|Sza, dzwonie!',
    'Footsteps?|Already crouching.|Your teeth chattering.|How many boots?|Holding my breath.|Distract them.|I’ll wag my tail.|Distract them yourself!|I want their bags.|They’ll see me!|Just like that.|Hush, bellhead!');
  denAct('sneeze',
    'A psik!|Sto lat.|Po zasadzce.|Płatne chorobowe?|Kryję się!|Uczulenie na bohaterów.|Mam tak samo.|A ja na ciebie.|Sprzedam syrop.|To się przenosi?|Dzięki za troskę.|No to kichnę.',
    'Achoo!|Bless you.|So much for stealth.|Paid sick leave?|Taking cover!|Allergic to heroes.|They make me itch too.|I’m allergic to you.|Buy some syrup?|Is that catching?|Thanks for caring.|I’ll sneeze then.');
  denAct('list',
    'Podpiszesz mi protokół?|Krzyżykiem?|Na twoim czole.|Co mi za to dasz?|Nie umiem pisać.|Gdzie mam wpisać bałagan?|W rubryce obok.|Pod własnym imieniem.|W koszty.|Nie było mnie tu.|Jak się pisze „tchórz”?|Zaraz cię przegonię.',
    'Sign the report?|Will an X do?|On your forehead.|What’s my cut?|I can’t write.|Where do I file the mess?|Next column.|Under your name.|Expenses.|I wasn’t here.|How do I spell “coward”?|I’ll catch up soon.');
  denAct('lunch',
    'Co masz w ustach?|Masz, zostaje pół.|Dowód zbrodni.|Próbkę towaru.|Nie mogę mówić.|Czy to mój ser?|Dojadamy razem?|Był twój.|Odkupisz?|To pleśń.|Weź większy kawałek.|Ja takich zębów nie mam.',
    'What’s in your mouth?|Here, half left.|Evidence.|Free sample.|Can’t talk.|Is that my cheese?|Share the rest?|It used to be.|Buy it back?|That’s mould.|Take the bigger half.|Those aren’t my teeth.');
  denAct('help',
    'Pilnuj mojej lewej!|Trzymam!|Druga lewa!|Za prawą dopłata.|Która to lewa?|Ktoś tu podejdzie od tyłu.|Będę czekać.|Ty zawsze tyłem.|Zastawmy płatny wstęp.|Tyłem też ucieknę.|Dobrze, że jesteś.|Pamiętam twoje prośby.',
    'Watch my left!|Got it!|Other left!|Right costs extra.|Which one’s left?|Someone’s coming behind us.|I’ll be ready.|You’re always backwards.|Charge admission.|I can backpedal.|I knew you’d help.|Remember when you begged?');
  denAct('promotion',
    'Dostanę własną celę!|Zrobię parapetówkę.|Wreszcie cię zamkną.|Podnajmij pół.|Z której strony krat?|Mam teraz tytuł!|Gratulacje!|„Winny”?|A pensję też?|Nie każ mi klękać.|Stawiam drugą.|To porządek twórczy.',
    'My very own cell!|Housewarming party!|Locked up at last.|Rent half out.|Which side of the bars?|I’ve got a title!|Congratulations!|“Guilty”?|And a salary?|Please don’t make me kneel.|Next round’s mine.|Creative clutter.');
  denAct('quiet',
    'Powiedz coś.|Jestem tu.|Coś.|Słowo za miedziaka.|Nie wypada.|Gdzie się podziało echo?|Może śpi.|Odeszło przez ciebie.|Dam ogłoszenie.|Nie wołaj go.|Minuta ciszy.|To przyzwyczajenie.',
    'Say something.|I’m here.|Something.|A penny a word.|Feels wrong.|Where did the echo go?|Maybe asleep.|You drove it off.|Put up a bounty.|Don’t call it.|A minute of silence.|Used to it.');
  denAct('alarm',
    'To szczur czy zwiadowca?|Pójdę sprawdzić.|Twoja rodzina.|Szczur tańszy.|Oby szczur.|Dzwonić drugi raz?|Dzwonimy razem.|Spróbuj, a pogryzę.|Kto płaci za sznur?|Nie dotykaj niczego.|Ty sprawdź prawą.|Cień nie ma miecza!',
    'Rat or scout?|I’ll check.|Family of yours.|Rats cost less.|Please be a rat.|Ring again?|Let’s both pull.|Try it and I bite.|Who pays for rope?|Don’t touch anything.|Check the right.|Shadows don’t carry swords!');
  denAct('speech',
    'Wolę umrzeć na stojąco!|Stanę obok.|Możemy zacząć od razu.|A dodatek pogrzebowy?|Ja wolę usiąść.|Bracia, siostry, grzyby!|Słuchamy!|Grzyby już wyszły.|A będzie poczęstunek?|Ja tu przypadkiem.|To za nas!|Jest jeszcze wstęp.',
    'I’ll die on my feet!|Right beside you.|We can arrange that.|Burial allowance?|I’ll take a seat.|Brothers, sisters, fungi!|We’re listening!|Fungi left.|Refreshments?|Just passing through.|To us then!|Still on the preface.');
  denAct('chorus',
    'Bierzesz bas?|A ty sopran.|Weź lepiej urlop.|Za jaką stawkę?|Mam chrypkę.|Próba głosu! La!|La la!|Błagam, koniec!|Bilety sprzedane?|Próby są obowiązkowe?|Trzy!|Potrzymaj nutę.',
    'You take bass?|You take treble.|Take a holiday.|What’s the rate?|My throat hurts.|Sound check! La!|La la!|Make it stop!|Sold any tickets?|Attendance mandatory?|Three!|Hold that note.');
  denAct('clean',
    'Plama znowu chodzi.|Zagonimy ją w róg.|To twój but.|Sprzedamy jako pupila.|Dajmy jej żyć.|Gdzie wiadro?|Niosę.|Na twojej głowie.|W zastawie.|Nie zaglądaj do środka.|Nie wyleję.|Tydzień ma ile dni?',
    'The stain’s moving.|Herd it into a corner.|That’s your boot.|Sell it as a pet.|Let it live.|Where’s the bucket?|On my way.|On your head.|Pawned it.|Don’t look inside.|I won’t spill.|How long’s a week?');
  denAct('anniversary',
    'Mamy święto!|Przyniosę świece.|Znowu udajesz urodziny.|Premia świąteczna?|Kto wie o tym?|Kto pamięta pierwszy dzień?|Ja. Lało z sufitu.|Chcę zapomnieć.|Ile płacili?|Mnie nie pytaj.|To był piękny smród.|A jutro drugi.',
    'It’s a holiday!|I’ll bring candles.|Another fake birthday.|Holiday bonus?|Does anyone know?|Who remembers day one?|Me. Ceiling leaked.|Trying to forget.|What was the wage?|Don’t ask me.|Beautiful stench.|Another day tomorrow.');
  denAct('rookie',
    'Gdzie szatnia?|Wskażę drogę.|Spójrz na siebie.|Wieszak za grosz.|Bezpieczniej w hełmie.|Czy szef gryzie?|Tylko w święta.|Ciebie na pewno.|Zależnie od premii.|Nie podchodzę do szefa.|Pójdę za tobą.|Niech ci będzie.',
    'Where’s the cloakroom?|Follow me.|Look at yourself.|Penny a hook.|Keep your helmet on.|Does the boss bite?|Only on holidays.|You, definitely.|Depends on the bonus.|Never asked.|Lead on.|Suit yourself.');
  denAct('chair',
    'Fotel na trzech nogach!|Dostawię czwartą.|I tak ma więcej od ciebie.|Będzie rabat?|Wolę stać.|To krzesło mi grozi.|Zwiążmy je.|Ma dobre powody.|Wystaw rachunek.|Chowam się.|Ciągnij z drugiej strony.|Może usiądę na tobie.',
    'Three legs on that chair!|I’ll find another.|Still beats you.|Discount?|I’ll stand.|This chair threatened me.|Tie it up.|It has good reasons.|Sue it.|I’m hiding.|Pull from the other side.|Maybe I’ll sit on you.');
  denAct('secret',
    'Ktoś nas widział razem.|Udawajmy kłótnię.|Cóż za wstyd.|Przekupimy świadka.|Trzeba uciekać.|Nie uśmiechaj się do mnie.|Dobra, mrugnę.|Nie mam powodu.|A kto mi zabroni?|To tylko skurcz.|Ty też, paskudo.|Masz rację. Już cisza.',
    'They saw us together.|Pretend to fight.|How embarrassing.|Bribe the witness.|Time to flee.|Don’t smile at me.|I’ll wink instead.|No reason to.|Who’s paying me not to?|Muscle spasm.|You too, ugly.|Right. Quiet.');
  denAct('peace',
    'Oddaję ci twoje rzeczy.|Zgoda.|To nie moje!|Brakuje drobnych.|Zostaw pod drzwiami.|Koniec wojny o stołek?|Siadamy na zmianę.|Dopiero początek.|Dzielimy czynsz.|Zostanę na podłodze.|Nawet w święta.|Nie z takim zamachem!',
    'Here’s your stuff back.|Peace.|That’s not mine!|Missing some change.|Leave it by the door.|End the stool war?|We’ll take turns.|Just getting started.|Split the rent.|I’ll sit on the floor.|Even on holidays.|Watch that swing!');
  denAct('wrong',
    'Nie ruszaj się. Celuję.|Spokojnie, pomogę.|Nie we mnie, głąbie!|Jaka nagroda?|Chowam głowę!|Czy to intruz?|Spójrz uważnie.|To twój portret!|Płacą od głowy?|Nie wiem, mrużę oczy.|Widzę cię teraz.|Ręce do góry!',
    'Hold still. Aiming.|Easy. I’ll help.|Not at me, fool!|What’s the bounty?|Ducking!|Is that a trespasser?|Look closely.|Your portrait!|Bounty per head?|Can’t see properly.|I see you now.|Hands up!');
  denAct('return',
    'Kto pozbierał moje części?|Wszyscy po trochu.|Sam bałagan po tobie.|Zapłać ekipie.|Jeszcze jedna pod stołem.|Liczymy kończyny?|Pomogę.|Nie mam całego dnia.|Od sztuki?|Wolę nie wiedzieć.|Dobrze być znowu tu.|Ustawię zegar.',
    'Who gathered my pieces?|Team effort.|What a mess.|Pay the crew.|One’s under the table.|Count my limbs?|Happy to help.|I haven’t got all day.|By the piece?|Rather not know.|Good to be back.|I’ll set a timer.');
  denAct('glory',
    'Widzisz mój styl?|Niezły obrót!|To był upadek.|Dajesz lekcje?|Zamykam oczy.|Brawa, proszę.|Brawo!|Nie mamy rąk.|Po ile za klask?|Ciszej, idą.|Powtórka gratis.|Twoja kolej.',
    'See that style?|Nice spin!|That was a fall.|Giving lessons?|Closing my eyes.|Applause, please.|Bravo!|We lack hands.|Price per clap?|Shh, company.|Free encore.|Your turn.');
  denAct('split',
    'Znalazła się moneta.|Na wspólny obiad.|Była moja!|Rzućmy nią.|Nie dotykaj, gryzie.|Tobie buty, mnie pas?|Uczciwie.|Chcę wszystko.|Dorzucisz sznurówki?|A gdzie właściciel?|Niech będzie pół.|A kto to niósł?',
    'Found a coin.|Lunch for two.|That was mine!|Flip it.|Don’t touch. It bites.|Boots for you, belt for me?|Fair.|I want it all.|Throw in the laces?|Where’s the owner?|Half it is.|Who carried it?');
  denAct('pet',
    'Idzie za nami.|Już nas lubi.|Ma twój zapach.|Będzie ciągnąć wóz.|Zgubmy je.|Słyszysz? Mruczy.|Pogłaszczę.|To warczenie!|Bierze napiwki?|Z daleka słyszę.|Szef numer dwa.|To nasza trójka.',
    'It’s following us.|It likes us.|It smells you.|Cart duty.|Let’s lose it.|Hear it purr?|I’ll pet it.|That’s growling!|Does it take tips?|From far away.|Boss number two.|Three of us then.');
  denAct('pass',
    'Dwie godziny poza lochem?|Wezmę wartę.|Chyba w worku.|Za potrójną stawkę.|Co jest na zewnątrz?|Wyjdę po chleb.|Weź też dla mnie.|Wracasz za rok?|Kup na kreskę.|Nie ufam piekarzom.|Przywiozę pamiątkę.|To wpisz inną datę.',
    'Two hours outside?|I’ve got your post.|In a sack, maybe.|Triple rate.|What’s outside?|Going out for bread.|Get me some too.|Back next year?|Put it on credit.|Don’t trust bakers.|I’ll bring a souvenir.|Pick another date.');
  denAct('envy',
    'Masz już swoich fanów?|Jesteś pierwszą osobą.|Więcej niż ty.|Zbieram składki.|Chyba mnie śledzą.|Podobno masz medal.|Oddam ci pół.|Znowu zazdrość?|Chcesz kupić?|To pokrywka.|Razem na szczyt.|Tylko odrobinę.',
    'Got fans yet?|You’re my first.|More than you.|Collecting dues.|They keep following me.|Heard you won a medal.|Take half.|Jealous again?|Want to buy it?|It’s a lid.|To the top together.|Only a little.');
  denAct('night',
    'Do świtu jeszcze długo?|Posiedzę z tobą.|Nie ma tu świtu.|Dopłacą za noc?|Zgubił mi się zegar.|Opowiesz mi bajkę?|Za siedmioma kratami…|Nie jesteś dzieckiem.|Za jeden kęs.|Tylko bez ludzi.|Ty też tu zostań.|To mów szeptem.',
    'Long till dawn?|I’ll sit with you.|There’s no dawn here.|Night bonus?|Lost my clock.|Tell me a story?|Once upon a cage…|Grow up.|One bite first.|No humans, please.|Stay a bit.|Whisper then.');

  // At the door, in front of witnesses or during a return visit.
  denAct('password',
    'Szeptem do ucha.|Psst. Rzepa.|Gildia nic nie szepcze!|Hasło za hasło.|Które tu jest ucho?|Znak rozpoznawczy?|Dwa palce w górę.|Spójrz na ostrze.|Moneta na sztandarze.|Mam tylko piegi.|I proszę bardzo.|A szkoda, ładne było.',
    'Whisper it in my ear.|Psst. Turnip.|The guild never whispers!|Password for password.|Which end is the ear?|Your identifying mark?|Two fingers up.|Check my blade.|Coin on a flag.|Only freckles.|And there you go.|Shame. It sounded nice.');
  denAct('pension',
    'Mam tu nawet stażowe.|To się opłaca.|Liczysz lata po śmierci?|Ile za stulecie?|Ja do jutra nie dożyję.|Też zaczynasz od miecza?|Potem biurko.|Potem twoja głowa.|Za szablę była dopłata.|Tak kazali.|Wypadek przy awansie.|Chcę cię ostrzec.',
    'I get seniority pay.|Smart move.|Dead years count?|Rate per century?|I won’t last a day.|Starting with a sword too?|Desk job next.|Your head next.|Sabres cost extra.|They made me.|Promotion accident.|I’m warning you.');
  denAct('toll',
    'Bilet do kasowania!|Oto i on.|Jadę na gapę!|Jest ulgowy?|Papier mi zamókł.|Za powrót płaci się dziś.|Dobrze wiedzieć.|Powrotu nie będzie.|Płacę w ratach.|A jak nie wrócę?|Proszę, jeszcze ciepły.|Tym gorzej dla drogi.',
    'Tickets please!|Here you go.|I’m sneaking in!|Child fare?|Mine got wet.|Return fare due now.|Good to know.|One way only.|Take instalments?|What if I die?|Still warm. Here.|Poor road then.');
  denAct('again',
    'Znowu te same kroki!|Pamiętasz rytm?|I ten sam kopniak.|Mogę dać lekcje.|To było echo!|Piwnica. Jesień. Ty.|Taniec z widłami!|Nic mi nie udowodnisz.|Wino było tanie.|Nie było mnie tam.|Twoje zdrowie.|Nos poznaje łgarzy.',
    'That same old tread!|Know the rhythm?|Same old kick too.|Lessons available.|It was the echo!|The cellar. Autumn. You.|The pitchfork dance!|Prove it.|The wine was cheap.|I wasn’t there.|To your health.|Smells like a liar.');
  denAct('badscare',
    'Czemu nie krzyczysz?|Oszczędzam głos.|Bo mnie rozśmieszasz.|Ile dajesz?|Bo drętwieję.|Widać kły z daleka?|Lśnią cudnie.|Brakuje jednego.|Złoty na sprzedaż?|Nie chcę widzieć.|Daję ci dwie.|Przyślij kota.',
    'Why no screaming?|Saving my voice.|You’re hilarious.|That’s premium.|I’m numb.|Can you see my fangs?|Lovely shine.|One’s missing.|Selling the gold one?|Eyes shut here.|Take two seconds.|Send the cat.');
  denAct('sorry',
    'Podać ci wody?|Dwa łyki.|Już dość pomocy!|A miód gratis?|Z tej kałuży?!|Był umówiony znak?|Macha się ręką.|Od pół godziny macham!|Za gwizdek się płaci.|Zapominam przy strachu.|Usiądź na chwilę.|W drugie też?',
    'Some water?|Two sips.|Enough help!|Free honey too?|From that puddle?!|Did we have a signal?|Wave a hand.|I’ve been waving for ages!|Whistles cost extra.|Fear wipes my mind.|Sit a minute.|Other ear too?');
  denAct('bars',
    'Co podać do celi?|Koc, jeśli można.|Piłę do krat.|Najtańszy obiad.|Telefon do mamy.|Czas na spacer.|Z tobą chętnie.|Otwórz, pogadamy.|Doliczasz kilometry?|Tu jest jeden krok.|Zaraz zmienię pozę.|Jeszcze słowo i śpiewam.',
    'Cell service!|Blanket please.|Hacksaw please.|Cheapest meal.|Call my mum.|Exercise time.|Glad to join you.|Open up. Let’s talk.|Mileage extra?|One pace each way.|I’ll pose for you.|I’ll start singing.');
  denAct('insult',
    'Łatwo ci się chować za innymi.|Bez nich byłoby ciężko.|To chodź, tylko my dwoje.|Płacę im za to.|Ja tu tylko niosę zapasy.|Ale z ciebie bohater…|Też mam gorsze dni.|Jeszcze się zdziwisz.|Za tę stawkę? Owszem.|Nie prosiło mnie o to żadne z was.|Przynajmniej szczerze.|No, podejdź.',
    'You armoured meat pie!|Almost poetry.|You tasteless soup!|Can I get that to go?|Is that dialect?|A pickle on your crest?|Dill, yes.|Mould on yours.|Cheap design.|Leave my family out!|Capital G, please.|Damp?!');
  denAct('lost',
    'Czy to już wyjście?|Szukamy razem?|Oby dla ciebie.|Zapłać przewodnikowi.|Od dwóch dni krążę.|Ten mur tu stał?|Od środy.|No jasne, ślepaku.|Zburzę za piątaka.|On się rusza…|Złap mnie za rękę.|Przynajmniej próbuję.',
    'Is this the exit?|Look together?|For you, I hope.|Pay your guide.|Two days in circles.|Was that wall there?|Since Wednesday.|Obviously, fool.|Five to knock it down.|It’s moving…|Hold my hand.|At least I’m trying.');
  denAct('prisoner',
    'Przesyłka do celi?|List od bliskich.|Taran z dostawą!|Okup do negocjacji.|Pomyłka pięter.|Kto odbiera więźnia?|Gildia. Mam kwit.|Nikt cię nie pyta.|Zależy od wagi.|To dziś?|Nie zgub się.|Mam wrażliwe oczy.',
    'Delivery for the cell?|Letter from home.|One battering ram!|Ransom negotiable.|Wrong floor.|Who’s collecting?|Guild. Here’s the slip.|No one asked you.|Depends on weight.|That’s today?|Don’t fall behind.|Sensitive eyes.');
  denAct('weakness',
    'Bez światła w oczy!|Zgaszę lampę.|Spójrz tutaj!|Daj na świece.|Mnie też razi.|Mam słaby punkt.|Każdy ma.|Zaraz go znajdę.|Kupię wskazówkę.|Nie zwierzaj mi się.|Wierzę na słowo.|Już żałuję.',
    'Mind my eyes!|I’ll dim the lamp.|Look over here!|Pay for candles.|Blinds me too.|I’ve a weak spot.|Everyone does.|I’ll find it.|I’ll buy a clue.|Too much information.|Your word will do.|I regret this.');
  denAct('manners',
    'Wycieraczka z lewej.|Wytrę buty.|Mam latać?!|Kupię taką do domu.|Nade mną warczy.|Życzę udanego najazdu!|Dzięki, nawzajem… chwila.|Zacznij od zejścia mi z drogi.|Dorzuć mapę, to dam napiwek.|To jakaś pułapka?|Tak mnie wychowano.|Odruch zawodowy.',
    'Mat’s on the left.|I’ll wipe my boots.|Should I fly?!|I’d buy one for home.|It’s growling at me.|Enjoy your raid!|Thanks, you too… wait.|Start by getting out of my way.|Add a map and I’ll tip.|Is this a trap?|How I was raised.|Force of habit.');
  denAct('hush',
    'Tu śpi małe zło.|Idę na palcach.|NIECH WSTAJE!|Opieka na godziny?|Tylko go nie budź.|Co tak dzwoni?|Przytrzymam łańcuch.|Twój pusty łeb.|Same drobniaki.|Coś w mojej głowie.|Przesunę pobudkę.|TO TAKI BÓL!',
    'Baby evil’s asleep.|Tiptoeing.|RISE AND SHINE!|Need a sitter?|Don’t wake it.|What’s ringing?|I’ll hold the chain.|Your hollow skull.|Loose change.|Inside my head.|I’ll snooze the alarm.|IT’S THAT BAD!');
  denAct('hire',
    'Miecz po godzinach?|Dorabiam czasem.|Za dnia cię wykończę.|Zaliczka z góry.|Szef by mnie zabił.|Wypełnisz ankietę?|Daj pióro.|Zero danych dla lochu.|Płacisz za literę?|Nie znam liter.|Od przedwczoraj.|Nos się przyzwyczai.',
    'Moonlighting?|Sometimes.|Dead by noon.|Cash up front.|Boss would kill me.|Fill in a form?|Pass a quill.|No data for dungeons.|Pay by the letter?|Can’t read.|Day before yesterday.|Nose gets used to it.');
  denAct('fan',
    'Zbieram twoje portrety.|Mam nowszy!|Oddaj list gończy.|Pierwsze wydanie?|Skąd masz ten z wanny?|Zrób tę minę!|Tę groźną?|Odejdź, dziwaku.|Tylko za obiad.|Bez lustra nie umiem.|Dla całej zmiany.|To obietnica?',
    'I collect your portraits.|Got a new one!|Return that poster.|First edition?|The bath one too?!|Do the face!|The scary one?|Back off, creep.|Only for a hot meal.|I need a mirror.|For the whole shift.|Promise?');
  denAct('grudge',
    'Pamiętasz kopniaka w żebra?|Wybacz. Cel był niżej.|Schyl się, to ci przypomnę!|Pokryję koszt leczenia.|To nie był mój but!|Rana zna twoje imię.|Pozdrów ją.|Zaraz dostanie siostrę.|Płacę za milczenie.|Ona mówi?!|Dziś bez igły.|Nie tylko mnie.',
    'Remember kicking my ribs?|Sorry. Aimed lower.|Bend down for a reminder!|I’ll pay the doctor.|That wasn’t my boot!|The wound knows your name.|Say hi for me.|I’ll give it a sister.|I pay for silence.|It talks?!|No needles today.|Not just me.');
  denAct('echo',
    'Ściany mówią twoim głosem.|Ćwiczymy chór.|Mój brzmi lepiej.|Sprzedam bilety.|To nie ja mówię.|„Łatwy pieniądz”…|Dobrze cytujesz.|Bez komentarza!|Chcesz połowę?|To był żart.|Słuch po babci.|„Przedrzeźniać!”',
    'Walls sound just like you.|Choir practice.|I sound better.|I’ll sell tickets.|I’m not speaking.|“Easy money”…|Accurate quote.|No comment!|Want half?|That was a joke.|Inherited ears.|“Quit copying me!”');
  denAct('truce',
    'Muszę kichnąć.|Na zdrowie.|W drugą stronę!|Chustka za grosz.|To zaraźliwe?|Policzmy do pięciu.|Po kolei.|Pięć!|Z odsetkami?|Jak to szło?|Nie tak szybko.|No to druga.',
    'I have to sneeze.|Gesundheit!|Face away!|Hanky for a penny.|Contagious?|Let’s count to five.|Take turns.|Five!|With interest?|How does it go?|Slower please.|Another break then.');
  denAct('corpse',
    'Nie deptać popiołu.|Położę kwiat.|Dla ciebie też mam drewno.|Stos prywatny?|Już schodzę!|Znicz mi gaśnie.|Mam zapałki.|To dmuchnę.|Kup większy.|Nie strasz mnie.|Piękna mowa.|Ty też zaczniesz.',
    'Mind the ashes.|I’ll leave a flower.|I have logs for you too.|Private pyre?|Stepping off!|My candle’s dying.|Got matches.|I’ll blow it out.|Buy a bigger one.|Don’t spook me.|Nice eulogy.|You’ll see soon.');
  denAct('furniture',
    'Proszę usiąść.|Och, fotel!|Z mebli wyrosły kły.|Czynsz od siedzenia?|Postoję.|Ładny ze mnie stolik?|Prawie dębowy.|Krzywe nogi.|Używany?|Mam alergię na drewno.|Tylko bez łokci.|Mam szuflady z astmą.',
    'Take a seat.|Oh, an armchair!|Chairs with fangs!|Rent per seat?|Rather stand.|Nice little table, eh?|Almost oak.|Wobbly legs.|Second hand?|Wood allergy.|No elbows.|Asthmatic drawers.');
  denAct('hungry',
    'Co masz do chleba?|Trochę smalcu.|Pięść!|Ser na wymianę.|Same okruszki.|Pachniesz pieczenią.|Pracuję w kuchni.|Ty spalenizną.|Znam dobry lokal.|To tylko perfumy.|Ta większa połowa?|Daj powąchać.',
    'What goes on your bread?|A little lard.|My fist!|Cheese for trade.|Only crumbs.|You smell like roast.|Kitchen job.|You smell burnt.|I know a place.|Just perfume.|The bigger half?|Let me sniff.');
  denAct('review',
    'Co poprawić w lochu?|Więcej pochodni.|Wywalić obsługę!|Wyższe nagrody.|Schody do wyjścia.|Wypełnisz ankietę grozy?|Zaznaczam „krzyk”.|Zaznaczam „nuda”.|Nagrody do wygrania?|Pióro mi drży.|Będzie premia!|To też moje schody.',
    'Any improvements?|More torches.|Fire the staff!|Better loot.|Exit stairs.|Terror survey?|I tick “scream”.|I tick “bored”.|Any prizes?|My quill shakes.|Bonus time!|My stairs too.');
  denAct('address',
    'Szewc jest obok.|A to przepraszam.|Nie szukam szewca!|Za ile zelówki?|A piekarnia?|Tu jest numer sześć.|Faktycznie!|Tabliczka wisi do góry nogami.|Ile za pokój?|Ja pod dziewiątkę.|Druga dziura w lewo.|Trudny klient.',
    'Cobbler’s next door.|Beg your pardon.|I need no cobbler!|How much for soles?|And the bakery?|This is number six.|So it is!|Sign’s upside down.|Rent per room?|I wanted nine.|Second hole left.|Tough customer.');
  denAct('alike',
    'To samo spojrzenie…|Rodzinne?|U mnie bystrzejsze.|Okulary z promocji.|Nie patrz tak.|Też nie lubisz poniedziałków?|Też wtorków.|Tylko ciebie.|Wolę wypłaty.|Jaki dziś dzień?|Przybij łapę.|Do pierwszej krwi?',
    'Same look in our eyes…|Family?|Mine’s sharper.|Discount lenses.|Don’t stare.|Hate Mondays too?|Tuesdays too.|Only you.|Prefer paydays.|What day is it?|High five!|Till first blood?');
  denAct('pride',
    'Mam tu pomnik.|Zasłużony.|To ogrodowy krasnal!|Z prawdziwego złota?|Ruszający się?|Znasz mój tytuł?|Groza Piwnic!|Głupek Roku!|Ile kosztował?|Pustka w głowie.|Godnie powiedziane.|Z pieczątką!',
    'They built me a statue.|Well deserved.|A garden gnome!|Solid gold?|Does it move?|Know my title?|Cellar Terror!|Fool of the Year!|What did it cost?|My mind’s blank.|Well spoken.|With an official seal!');
  denAct('bye',
    'Zamknij za sobą.|Z przyjemnością.|Trzasnę!|Za klamkę też płacę?|Jak się otwiera?|Napisz z domu!|Wyślę widokówkę.|Wyślę łowców.|Załącz znaczek.|Nie znam adresu.|Trzymam za słowo.|Dodaj soli.',
    'Close the door behind you.|Gladly.|I’ll slam it!|Handle tax too?|How do I open it?|Write from home!|Postcard coming.|I’ll send hunters.|Enclose a stamp.|No address.|I’ll hold you to it.|Add salt.');
  denAct('last',
    'Powiedz szefowi…|Przekażę.|Sam mu powiesz!|Poczta płatna.|Nie kończ.|Nie ruszaj mojej szafki.|Zostawię.|Teraz muszę zajrzeć.|Dzielimy zawartość?|Co z niej wystaje?|Podrap mnie za uchem.|To tylko jedno słowo.',
    'Tell the boss…|I’ll pass it on.|Tell the boss yourself!|Postage due.|Don’t finish that.|Leave my locker alone.|I’ll leave it.|Now I have to look.|Split the contents?|What’s sticking out?|Scratch behind my ear.|It’s just one word.');
  denAct('shoes',
    'Podeszwy ze skóry?|Tak, pomacaj.|Nie z twojej!|Tanie, prawda?|Nie sprawdzam.|Rozwiązało ci się.|Potrzymaj sznurówkę.|To przez ciebie!|Wiążesz za darmo?|To nie sznurówka.|Leży idealnie.|Zrobiliśmy parę.',
    'Leather soles?|Feel them.|Yours next!|Cheap, right?|I’d rather not check.|Your lace is loose.|Hold this end.|Your fault!|Do you tie for free?|That’s no lace.|Perfect fit.|We make a pair.');
  denAct('caught',
    'Odwrócić się?|Na moment.|Natychmiast!|Za ile zapomnisz?|Pomyłka!|Zawołać kapłana?|Tak, zna się na tym.|Ani mi się waż!|Drogo bierze?|To zwykłe otarcie!|Patrzę w ścianę.|To mój korytarz!',
    'Should I turn around?|For a moment.|Right now!|How much to forget?|Misunderstanding!|Call the priest?|Yes, an expert.|Don’t you dare!|High fees?|Just a scrape!|Facing the wall.|It’s my corridor!');
  denAct('complaint',
    'Zastrzeżenia do podłogi?|Dobrze się leży.|Wszędzie kolce!|Wolę dywan.|Coś tam oddycha.|Tu podpis i data.|Daj atrament.|Czytam drobny druk.|Zwracacie za tusz?|Nie podam nazwiska.|Szef się ucieszy.|Jest pod podłogą.',
    'Floor complaints?|Comfy to lie on.|Spikes everywhere!|I prefer carpet.|Something’s breathing.|Sign and date here.|Pass the ink.|Reading the fine print.|Ink reimbursed?|Name withheld.|Boss will be thrilled.|Under the floor.');
  denAct('bite',
    'Spróbujemy po kawałku?|Ty pierwszy.|Chyba ciebie.|Za duży apetyt.|Nie jestem daniem.|Pokaż rękę.|Tylko bez gryzienia.|Spróbuj, a stracisz zęby.|Może wolisz suszone mięso?|Nie, znam ten wzrok.|Ledwo uszczypnę.|A ty ręce.',
    'A little taste each?|You go first.|Of you maybe.|Big appetite.|I’m not a dish.|Got a tooth for you.|I see two.|You’ll lose it.|I can buy it.|Hurts already.|Just a nibble.|Wash your hands.');
  denAct('witness',
    'O co poszło tym razem?|O mapę.|O paskudne rady!|O trzy monety.|Już nie pamiętam.|Komu dać rację?|Losujemy.|Mnie, rzecz jasna!|Najwyższej ofercie.|Tylko bez krzyku.|Oboje winni.|Mam już termin?',
    'What started it?|The map.|Bad advice!|Three coins.|Forgot already.|Whose side to take?|Draw lots.|Mine, obviously!|Highest bidder.|No shouting please.|Both guilty.|Am I booked in?');

  // Partnerships. First and second speakers correspond to DEN_DUETS.
  denAct('web',
    'Szczeknę dwa razy.|Rozpinam hamak.|Obudzisz ofiarę!|Opłata od szczeku.|Psy mnie płoszą.|Zastawisz na buty?|Łapię oba.|Nie łowię śmieci!|Tylko skórzane.|A jak mnie zdepczą?|Gęściej przy ziemi.|Tylko jeden but.',
    'Two barks.|Rigging the hammock.|You’ll wake the prey!|Fee per bark.|Dogs scare me.|Can you catch boots?|Both at once.|No fishing for trash!|Leather only.|What if I get squashed?|Tighter near the floor.|Just one boot.');
  denAct('song',
    'Zanucę ci do ucha.|Trzymam rytm.|Odejdź od cięciwy!|Biorę bis.|Mam wrażliwe uszy.|Niech strzały zatańczą.|Na trzy czwarte!|To nie bal!|Płatne od taktu.|Nie znam kroków.|Jeszcze wyżej!|Teraz solo.',
    'A tune in your ear.|Keeping time.|Back off my bow!|Encore for me.|Sensitive ears.|Let arrows dance.|Three-quarter time!|It’s not a ball!|Pay per beat.|Don’t know the steps.|Higher still!|Solo time.');
  denAct('bridge',
    'Czas robić korek.|Wciągam brzuch. Wróć!|Nie pchaj mnie!|Opłata postojowa.|Ja się zaklinuję.|Stań w drzwiach!|Już tam idę.|Sam tam stań!|To ja zbieram myto.|Nie zmieszczę się.|Jeszcze trochę w bok.|Wlezę pod spodem.',
    'Time for a jam.|Sucking in. Wait!|Stop pushing!|Parking fee.|I’ll get stuck.|Need a wall.|In place.|I’m not a brick!|Price per yard?|Scared of heights.|Bit to the side.|I’ll crawl under.');
  denAct('nightfall',
    'Nakryjemy ich nocą.|Trzymam róg.|Nie ścielę łóżek.|Kto bierze kołdrę?|Nie zgub mnie!|Zgaś ostatnią gwiazdę.|Dmucham!|Tu nie ma nieba!|Mogę ją zachować?|Zostaw jedną.|Idealny kamuflaż.|Zacznę od rogu.',
    'Tuck them in shade.|Got a corner.|I don’t make beds.|Who gets the quilt?|Don’t lose me!|Snuff the last star.|Blowing!|No sky here!|Can I keep it?|Leave one.|Perfect camouflage.|I’ll start in the corner.');
  denAct('bell',
    'Dwa dzwony na trop!|Ślad jest świeży.|Spłoszysz zwierzynę!|Trzeci za premię.|Nie z tej strony.|Szukaj źródła hałasu!|Już węszę.|Stoi przede mną!|Daj próbkę.|Nie słyszę źródła.|Prowadź nosem.|To był pierwszy ton.',
    'Two bells for a trail!|Fresh tracks.|You’ll scare them off!|Third for a bonus.|Wrong direction.|Find that noise!|Sniffing now.|Right in front of me!|Give me a sample.|Can’t hear a thing.|Follow your nose.|That was note one.');
  denAct('heal',
    'Na trzy nastawiam!|Raz, dwa…|To moja głowa!|Zrób mi zniżkę.|Skończ na dwóch!|Otwórz szeroko.|Aaaa!|Najpierw zapukaj!|Dasz cukierka?|Boję się igieł.|To teraz za trzech!|Zaraz będą.',
    'Set it on three!|One, two…|That’s my head!|Discount please.|Stop at two, please.|Open wide.|Aaaaah!|Knock first!|Do I get a sweet?|Afraid of needles.|Make it three!|They will be.');
  denAct('bones',
    'Składanie na czas!|Pasuje!|Nogi odwrotnie!|Stawka za staw?|Instrukcja zginęła.|Trzymaj pion!|Mam kręgosłup.|To mi go oddaj!|Podeprę się złotem.|Za mało kolan.|Sprawdź też ręce.|To leż na baczność.',
    'Speed assembly!|It fits!|Legs backwards!|Pay per joint?|Manual’s missing.|Stand straight!|Got a spine.|Give mine back!|Gold props me up.|Short on knees.|Check the arms too.|Lie at attention then.');
  denAct('key',
    'Schowaj pęk pod język.|Mhm!|Ukłuje mnie!|Dorzuć monetę.|Już po połknięciu.|Pilnuj zamka.|Ani drgnie.|Znowu się zacina!|Za każdą dziurkę?|Trzęsą mi się ręce.|Wróć po drugi!|To awans.',
    'Keys under your tongue!|Mmph!|Too pointy!|Throw in a coin.|Swallowed already.|Watch the lock.|It won’t move.|Jammed again!|Per keyhole?|Hands are shaking.|Come back for more!|It’s a promotion.');
  denAct('bait',
    'Posypię proch złotem.|Ładny połysk.|Nie marnuj!|Dwie szczypty.|Kichnę i po nas.|Pożycz błyskotkę.|Masz broszkę.|Odłóż pierścień!|Kaucja za klejnot.|Tam leci iskra!|Zapalaj!|Tak było w planie.',
    'Gold on the powder?|It sparkles!|Don’t waste it!|Two pinches.|One sneeze and we’re done.|Lend me a trinket.|Take a brooch.|Put that ring down!|Gem deposit.|A spark!|Light it!|That was the plan.');
  denAct('dream',
    'Na dobranoc łzy.|I sen o bagnie.|Moczysz poduszkę!|Płaczesz za darmo?|Mnie też smutno.|Zawiodę do snu.|Ja do lasu.|Za głośno wyjesz!|Zmiana do świtu?|Znowu zasnę.|Niech się przyśni.|To zmienię ton.',
    'Tears at bedtime.|And a swamp dream.|The pillow’s soaked!|You weep for free?|I’m sad too.|I’ll sing them to sleep.|I’ll lead them astray.|Too loud!|Shift till dawn?|I’ll nod off.|Sweet nightmares.|I’ll change key.');
  denAct('rats',
    'Złapcie za sznurówki!|Ciach, ciach!|Znowu klej!|Bierzemy oba buty.|To są węże?|Kto chce okruszki?|Cały rój!|My chcemy posiłek!|Dołóż skórkę.|Śmierdzą kotem.|Ja trzymam prawą!|Tak z rozpędu.',
    'Get the laces!|Snip, snip!|More glue!|We take both boots.|Are those snakes?|Who wants crumbs?|All of us!|We want a meal!|Add the crust.|Smells of cat.|I’ll hold the right!|Got carried away.');
  denAct('furnace',
    'Iskra pod lewą pachę!|Leci iskra.|Pachniesz siarką!|Sprzedam całą garść.|Nie za blisko?|Rozpal mnie do białości.|Już dmucham!|Zgaś ten uśmiech!|Masz trochę węgla?|A jak pękniesz?|Goręcej!|To mój urok.',
    'Spark under my left arm!|Incoming spark.|You reek of sulphur!|Handful for sale.|Too close?|Get me white hot.|Fanning now!|Wipe off that grin!|Got any coal?|What if you crack?|Hotter!|That’s my charm.');
  denAct('swarm',
    'Pikujemy na hełmy!|Ja plączę nogi.|To mój hełm!|Ile za jeden?|Uwaga na rogi!|Podnieś ręce!|Obie naraz!|Najpierw znajdźcie lewą!|Dam wam jedną.|Jeszcze odpadną.|Nie pomyl nóg!|Następna głowa!',
    'Dive for helmets!|I’ll trip them.|My helmet!|Price per helm?|Watch the horns!|Raise your hands!|Both at once!|Find the left one first!|You can have one.|They’ll drop off.|Mind whose legs!|Next head!');
  denAct('volley',
    'Celuj w środek!|Sam środek.|Zasłaniasz!|Nagroda za trafienie?|Widzę trzy środki.|Groty w górę!|Napinam!|Sufit za nisko!|Zwrócą za groty?|A potem spadną…|Stoję jak posąg.|Oddaj łuk.',
    'Aim for centre!|Dead centre.|You’re in the way!|Prize per hit?|I see three centres.|Tips up!|Drawing!|Low ceiling!|Tips reimbursed?|Then they fall…|Still as a statue.|Hand over the bow.');
  denAct('terror',
    'Wpełznij pod powiekę.|Już mruga!|Obrzydliwe!|Jedno oko gratis.|Tam mokro.|Koszmar ma gościa.|To ja.|Bez zaproszenia?!|Wstęp wolny?|Nie otwieraj.|To teraz krzycz!|Tym razem dziadka.',
    'Slip under an eyelid.|Blinking now!|Disgusting!|One eye free.|Wet in there.|Nightmare has a guest.|That’s me.|Uninvited?!|Free entry?|Don’t open up.|Now scream!|Grandpa this time.');
  denAct('rivals',
    'Wrogowie po pracy?|Umowa.|Całą dobę!|Nadgodziny płatne?|Słowo?|Zakopmy topór.|Mam łopatę.|W twojej głowie!|Kupię trzonek.|Bez toporów proszę.|Ty licz, ja uderzam.|Z wielką ochotą.',
    'Enemies after work?|Deal.|Round the clock!|Overtime pay?|Promise me.|Bury the hatchet.|Got a shovel.|In your skull!|I’ll buy the handle.|No axes please.|You count, I strike.|With pleasure.');

  // Scars and memories.
  denAct('scar',
    'Dotkniesz blizny?|Ostrożnie.|Przestań się chwalić.|Na szczęście?|Nie umiem patrzeć.|Ślad po ostrzu.|To już pamiątka.|Chyba po łyżce.|Przydałby się medal.|Schowaj go.|Coraz lepiej.|Pokaż swoją.',
    'Touch the scar?|Gently.|Quit showing off.|For luck?|Can’t bear to look.|Blade mark.|A keepsake now.|More like a spoon.|Deserves a medal.|Hide it.|Better every day.|Show me yours.');
  denAct('habit',
    'Mam nowy odruch.|Pokaż powoli.|Podskakujesz jak pchła!|Płatny pokaz?|Uważaj na mnie.|Przy drzwiach robię unik.|Dobry nawyk.|I walisz w ścianę!|Ile za lekcję?|Nie umiem kucać.|Stań z boku.|Już raz się udało.',
    'New reflex.|Show me slowly.|Hopping like a flea!|Paid show?|Mind me.|I dodge at doors.|Good habit.|Into the wall!|Cost per lesson?|I can’t crouch.|Stand to one side.|Worked once.');
  denAct('jealous',
    'Wiecznie twoje imię!|Nasz wspólny sukces.|Zapamiętaj pisownię.|Wynajmuję nazwisko.|Męczy mnie to.|Znów masz własną pieśń.|Duet następnym razem.|A ty chrypkę!|Kup zwrotkę.|Zatykam uszy.|W drugiej zwrotce?|Ale w dobrym cieniu.',
    'Always your name!|Our shared success.|Learn to spell it.|Name for rent.|I’m sick of it.|Another song about you.|A duet next time.|And you’re hoarse!|Buy a verse.|Plugging my ears.|Second verse?|Good shade though.');
  denAct('recognition',
    'Patrzysz na moją szramę?|Dobrze się goi.|Druga w drodze.|Wyższa nagroda!|Niechcący.|Pamiętasz ten głos?|Nawet melodię.|Wolę ciszę!|Masz agenta?|Zły sen wrócił.|Zanuć kawałek.|Mam ich więcej.',
    'Eyeing my scar?|Healing nicely.|Another coming.|Higher bounty!|By accident.|Remember this voice?|Even the tune.|I prefer silence!|Got an agent?|Bad dream’s back.|Hum a bar.|I’ve got plenty.');
  denAct('ache',
    'Czuję zmianę pogody.|Podam koc.|A widzisz chmury?!|Podaj typ do zakładu.|Burza tu zejdzie?|Sztywnieje mi bok.|Rozruszaj się.|Wstawaj, leniu!|Masaż za drobne.|U mnie oba.|Dobrze cię mieć.|Zasłużonego.',
    'Weather’s turning.|Here’s a blanket.|See any clouds?!|Betting tip?|Storm down here?|Stiff on one side.|Stretch out.|Up, lazybones!|Cheap massage?|Both sides here.|Good to have you.|Well earned.');
  denAct('student',
    'Jeszcze raz ten unik?|Patrz na biodra.|Nie patrz pod nogi!|Lekcja druga płatna.|Bolą kolana.|Skąd wiesz, kiedy uderzyć?|Słucham oddechu.|Ty nigdy nie trafisz.|Sekret ma cenę.|Zgaduję.|Tak daleko?|To zwolnij.',
    'That dodge again?|Watch the hips.|Eyes up!|Second lesson costs.|Bad knees.|How do you time it?|Listen to breathing.|You’ll never hit!|Secrets have prices.|Guesswork.|That far?|Slow down then.');
  denAct('trophy',
    'Zawieszę to nad łóżkiem.|Pomogę wbić gwóźdź.|Spadnie ci na głowę!|Kupię ramkę.|Nie zasnę.|Pewnie po to wrócą.|Przypilnuję.|Oddaj i z głowy!|Wyznacz okup.|Schowajmy się.|Ciężko było.|Od królewskich spodni.',
    'Over my bed it goes.|I’ll drive the nail.|It’ll hit your head!|I’ll buy a frame.|I won’t sleep.|They’ll come back for it.|I’ll stand guard.|Give it back then!|Ask a ransom.|Let’s hide.|Hard won.|From royal trousers.');
  denAct('mistaken',
    'Liczą mi skrzydła.|Dopiszę dwa.|Policz im nosy!|Każde to dopłata.|Co im pokazać?|Podobno zieje ogniem.|Tak mówi legenda.|To tylko czosnek!|Kto płaci za drewno?|Schowaj zapałki.|Brzmię aż tak dobrze?|Nakarm bestię.',
    'They count my wings.|I’ll add two.|Count their noses!|Extra pay per wing.|What do I show?|They say it breathes fire.|So goes the tale.|Just garlic!|Who buys the wood?|Hide the matches.|I sound that good?|Feed the beast.');
  denAct('memory',
    'Kiedyś tu rosło drzewo.|Pamiętam cień.|To była miotła!|Sprzedali drewno?|Nawet drzewo uciekło?|Znów słyszę tamten krzyk.|Też za nim tęsknię.|To twój brzuch!|Warty każdej monety.|Nie przypominaj.|Jeszcze jedna historia?|Ta ma inny koniec.',
    'A tree grew here once.|I remember the shade.|It was a broom!|Sold the wood?|Even the tree ran?|I hear that old scream.|I miss it too.|Your stomach again!|Worth every coin.|Don’t remind me.|One more story?|Different ending now.');
  denAct('fame',
    'Podpisuję już tarcze.|Podam pióro.|Tylko im pomagaj!|Pobieraj zaliczkę.|Nie stawaj przed nimi.|Chcę zwykłej warty.|Zamieńmy się.|Za późno na skromność!|Daj mi swoje premie.|Tam czeka tłum.|Dobrze mieć cień.|Jutro zdejmę koronę.',
    'Signing shields now.|Here’s a quill.|Helping them now?!|Charge up front.|Stay behind them.|I want ordinary duty.|Let’s swap.|Too late for modesty!|Give me your bonuses.|Crowd’s waiting.|Nice to have shade.|Crown off tomorrow.');

  // A personal report for the Overlord on duty, after a rout, after injury or on retreat.
  const DEN_PERSONAL={};
  function denPersonal(trait,pl,en){ DEN_PERSONAL[trait]=L(pl,en).split('|'); }
  denPersonal('loyal','Szefie! Straż do końca.|Dla lochu, szefie!|Oddam ostatnie żebro.|Wrócę po swoich!','On guard till the end!|For the dungeon, boss!|Down to my last rib.|Going back for our own!');
  denPersonal('proud','Szefie, patrz na postawę.|Tak się robi legendę!|Blizna doda powagi.|To powrót w chwale.','Admire my posture.|A legend is born!|Scars lend gravitas.|A glorious return.');
  denPersonal('lazy','Szefie, ile do przerwy?|Nawet bez wstawania.|Zwolnienie na miesiąc?|Pobiegnę jutro.','Break time yet, boss?|Didn’t even stand up.|Month off sick?|I’ll run tomorrow.');
  denPersonal('caring','Szefie, masz ciepło?|Oby trafił do domu.|Nie mów o tym mamie.|Szefie, też się schowaj!','Warm enough, boss?|Hope they get home safe.|Don’t tell Mum.|Take cover too, boss!');
  denPersonal('spiteful','Szefie, mogę zastawić nogę?|I jeszcze w błoto!|Będzie bolało obie strony.|Niech gonią do pułapki.','Can I trip them, boss?|Right into the mud!|This will hurt us both.|Right into my trap.');
  denPersonal('dramatic','Publiczność zajęła miejsca.|Owacje na stojąco!|Kurtyna! No, powoli.|Schodzę ze sceny!','Audience seated.|Standing ovation!|Curtain! Slowly now.|Making my exit!');
  denPersonal('tearful','Szefie, brak mi chustek.|Aż płaczę ze szczęścia.|Już mi leci z obu oczu.|Łzy zasłaniają drogę!','Out of tissues, boss.|Tears of joy!|Both eyes watering now.|Tears in my way!');
  denPersonal('sentimental','Tu zaczęła się kariera.|Pierwszy krzyk był ładniejszy.|Stara rana ma koleżankę.|Jak za pierwszej fali!','My career began here.|Liked the first scream more.|Old wound has a friend.|Just like wave one!');
  denPersonal('vain','Poproszę lustro na wartę.|Pewnie oślepił ich mój blask.|Szefie! Tylko nie twarz!|Ładnie biegnę, prawda?','Mirror for guard duty?|Dazzled by my beauty.|Boss! Not the face!|Elegant stride, right?');
  denPersonal('greedy','Szefie, stawka nocna?|Ile za taką ucieczkę?|Dodatek za ryzyko!|Ratuję zawartość kieszeni!','Night rates, boss?|How much for that rout?|Hazard pay please!|Saving my pocket money!');
  denPersonal('coward','Szefie, stań bliżej.|Chyba już nie gonią.|Szefie, czy ja żyję?|Otwórz mi drzwi!','Stand closer, boss.|Think they’ve stopped chasing.|Am I alive, boss?|Open the door for me!');
  denPersonal('brave','Szefie, przód jest mój.|Jeszcze ktoś chętny?|Została druga ręka!|Zaraz zawracam, szefie!','Front’s mine, boss.|Any more takers?|Other arm still works!|Turning around, boss!');
  denPersonal('careful','Szefie, sprawdzam kąty.|Może to podstęp?|Proszę odkazić ostrze.|Wyjście numer dwa!','Checking corners, boss.|Could be a ploy.|Sterilise the blade please.|Exit number two!');
  denPersonal('superstitious','Szefie, podkowa wisi?|Odpukać w niemalowane!|Pękł mi amulet.|Czarny kot! Gdzieś tutaj!','Horseshoe up, boss?|Knock on wood!|My charm cracked.|Black cat around here!');
  denPersonal('curious','Szefie, co jest pod podłogą?|Co ich tak przeraziło?|Ciekawe, czy odrośnie.|Sprawdzam dokąd to prowadzi.','What’s under the floor?|What scared them so much?|Will it grow back?|Seeing where this leads.');
  denPersonal('hothead','Szefie, daj mi ich już!|Za wolno uciekają!|Kto mi to zrobił?!|To jeszcze nie koniec!','Let me at them, boss!|They run too slowly!|Who did this to me?!|I’ll settle this later!');

  // One short personal scene per habit in ydHabits38. These take place
  // between two guards while their rooms are clear, never on a combat turn.
  const DEN_HABITS=[];
  function denHabit(pl,en){ DEN_HABITS.push(L(pl,en).split('|')); }
  denHabit('Dwadzieścia trzy kroki do drzwi.|Policzmy też w drugą stronę.|Przecież stoisz przy nich!|Policz za mnie nadgodziny.|Nie przeszkadzam, licz dalej.',
    'Twenty-three steps to the door.|Let’s check together.|You’re standing by it!|Count my overtime too.|I’ll let you count.');
  denHabit('Taboret chce awansu.|Nada się na fotel.|Najpierw ja!|Więcej nóg, wyższa płaca.|Ja z nim nie rozmawiam.',
    'The stool wants a promotion.|It’d make a good chair.|Me first!|More legs, higher pay.|We’re not on speaking terms.');
  denHabit('To gdakanie czy mi się zdaje?|Odstraszę kurę.|Bogu ducha winna kura!|Sprzedam ci stracha na wróble.|Gdyby zniosła smoka…',
    'Did you hear clucking?|I’ll shoo the hen.|Leave the poor hen alone!|Want to buy a scarecrow?|What if it lays a dragon…');
  denHabit('Brakuje mi guzika od oficera.|Rozejrzę się za mundurem.|Odepnij sobie własny!|Mam dwa. Za ile kupisz?|Nie zbliżę się do oficera.',
    'I need an officer’s button.|I’ll look for a uniform.|Take your own off!|Got two. What’s your offer?|I avoid officers.');
  denHabit('Widły chcą mieć na imię Łucja.|Pasuje do zębów.|A Łucja o tym wie?|A ja pobieram za chrzest.|Wolę zostać przy widłach.',
    'The pitchfork likes “Lucy”.|Suits those teeth.|Does Lucy know?|I charge for baptisms.|I’ll stick to “Pitchfork”.');
  denHabit('Ściana znowu coś knuje.|Dostawię ucho.|To rury, geniuszu!|Ile za taki podsłuch?|Odsuń mnie od niej.',
    'Wall’s plotting again.|I’ll lend an ear.|Pipes, genius!|What’s the listening fee?|Keep me away from it.');
  denHabit('Co mi się nuciło przez sen?|Piosenka o chlebie.|Duet z chrapaniem!|Sprzedamy to bardom.|U mnie sen jak kamień.',
    'What did I hum in my sleep?|The bread song.|Duet with a snore!|Let’s sell it to bards.|I was dead asleep too.');
  denHabit('Moneta chrupie. Fałszywa?|To czekolada.|To twój ząb!|Wymienię na drobne.|Na pewno nie spróbuję.',
    'This coin crunches. Fake?|It’s chocolate.|That was a tooth!|I can make change.|I’m not tasting it.');
  denHabit('Przywitaj się z tą czaszką.|Kłaniam się nisko.|Jesteśmy pokłóceni.|Płaci za towarzystwo?|Ona się uśmiecha…',
    'Say hello to that skull.|My humblest greetings.|We fell out.|Does it pay for company?|It’s smiling at me…');
  denHabit('Moje echo mówi przed nami.|Będę cicho.|Masz powolne myśli.|Zapytaj o wynik zakładu.|To chodźmy stąd.',
    'My echo speaks before us.|I’ll keep quiet.|You think too slowly.|Ask who wins the bet.|Let’s get out of here.');
  denHabit('Drzwi nie oddają ukłonu.|Może ukłon we dwoje?|Kłaniasz się zawiasom!|Nasmaruj je za grosz.|Ja tylko przechodzę.',
    'The door won’t bow back.|Let’s both bow.|You’re bowing to hinges!|Oil it for a penny.|I’ll just walk through.');
  denHabit('Masz o dwa zęby za dużo.|Dzięki za przegląd.|Zajmij się własnymi!|Oddam jeden za złoto.|Nie licz tych na sznurku.',
    'You’ve two teeth too many.|Thanks for the checkup.|Count your own!|One for gold.|Ignore the ones on string.');
  denHabit('Pleśń wypuściła pierwszy pąk!|Podleję jutro.|Na mojej poduszce?!|Sprzedaj sadzonki.|Idę wstrzymać oddech.',
    'My mould’s first bud!|I’ll water it tomorrow.|On my pillow?!|Sell cuttings.|Holding my breath now.');
  denHabit('Los przyjmie miedziaka?|Dołożę swojego.|Spróbuj go przekupić pracą!|Los bierze tylko złoto.|Nie chcę mieć z nim sprawy.',
    'Think fate takes copper?|I’ll chip in.|Try bribing it with work!|Fate only takes gold.|I avoid fate.');
  denHabit('Zaraz kichnę z nerwów.|Dam ci chustkę.|Tylko nie we mnie!|Obstawiam trzy kichnięcia.|Chyba mnie też bierze.',
    'Nervous sneeze coming.|Take my hanky.|Not at me!|I bet on three sneezes.|I feel one too.');
  denHabit('Ten klucz pasuje do niczego.|Znajdziemy mu drzwi.|Znowu kradniesz śruby!|Kupię jako wisiorek.|Lepiej nie otwieraj.',
    'This key fits nothing.|We’ll find it a door.|Stealing bolts again!|I’d buy it as a pendant.|Leave it locked.');
  denHabit('W lochu po trochu ubywa…|Grochu!|Rymu i sensu.|Pensji. I miedziak za rym.|Nie kończ tego wiersza.',
    'Down the hall we slowly lose…|Shoes!|Any sense of rhythm.|Pay. A penny for my rhyme.|Spare me the rest.');
  denHabit('Przeskocz ze mną szczelinę.|Razem na znak.|To narysowana kreska!|Za darmo nie skaczę.|Obejdę ją bokiem.',
    'Jump the crack with me.|Together on cue.|It’s a chalk line!|No free jumps.|I’ll go round.');
  denHabit('Księga pachnie pieprzem.|Pewnie kucharska.|Wyjmij nos z przypisów!|Wymień na sól.|Oddaj, zanim kichnę.',
    'Book smells of pepper.|A cookbook perhaps.|Nose out of the footnotes!|Trade it for salt.|Return it before I sneeze.');
  denHabit('Śnił mi się twój triumf.|Weźmiemy go razem.|To czemu każesz mi sprzątać?|We śnie była też premia?|Nie mów, co było potem.',
    'I dreamt of your triumph.|We’ll share it.|Why am I mopping then?|A bonus in that dream?|Don’t tell me what followed.');
  denHabit('Może jesteśmy bliźniętami?|Też mam znamię.|Nie obrażaj mnie!|Dzielimy spadek?|Nie poznam twojej rodziny.',
    'Could we be twins?|Same birthmark.|How dare you!|Split the inheritance?|Don’t introduce me.');
  denHabit('Lustro pierwsze mrugnęło.|Wygrywasz!|To ja stoję po drugiej stronie!|Stawiam na rewanż.|Zasłoń je czymś.',
    'Mirror blinked first.|You win!|That’s me on the other side!|Betting on a rematch.|Cover it up.');
  denHabit('Twoja warta jest warta trzy monety.|Miło wiedzieć.|Tyle daję za ciszę!|Za cztery bierz zmianę.|Oby szef nie słyszał.',
    'Your shift is worth three coins.|Nice to know.|I’d pay that for silence!|For four you can take it.|Hope the boss didn’t hear.');
  denHabit('Ukryjesz dla mnie łyżki?|W moim bucie.|Oddaj je do kuchni!|Co trzecia moja.|Już mnie ściga kucharz.',
    'Hide these spoons for me?|Inside my boot.|Return them to the kitchen!|Every third one’s mine.|The cook’s after me already.');
  denHabit('Potrzymaj kamień na szczęście.|O, ciepły!|Przygniecie mnie!|Biorę połowę szczęścia.|A jak go upuszczę?',
    'Hold my lucky stone.|Oh, warm!|It’ll crush me!|Half the luck for me.|What if I drop it?');
  denHabit('Ponoć szef był kiedyś bardem.|Znam jego refren.|Przestań roznosić bajki!|Kupię dowody.|Z nikim o tym nie rozmawiam.',
    'Boss used to be a bard.|I know the chorus.|Stop spreading tales!|I’ll pay for proof.|You heard nothing from me.');
  denHabit('Gdzie się skarży na skargi?|Podejdźmy do biura.|Na pewno nie do mnie!|Wypełnię za dopłatą.|Twój stos mnie przeraża.',
    'Where do I file a complaint about complaints?|Try the office.|Anywhere but here!|I’ll file for a fee.|Your pile scares me.');
  denHabit('Ten szczur to hrabia Pyłek.|Miło mi, hrabio.|Wczoraj był księciem!|Pobiera czynsz od dziur?|Niech zostanie w norze.',
    'That rat is Count Dust.|Pleased to meet you, Count.|A duke yesterday!|Does he rent holes?|Keep him in his hole.');
  denHabit('Byle nie ta cisza.|Postukam ci do rytmu.|Właśnie się nią cieszę!|Za grosz zagram na kracie.|Nie umiem gwizdać.',
    'Anything but silence.|I’ll tap out a beat.|I was enjoying it!|One coin for a tune on bars.|Can’t whistle.');
  denHabit('Przepraszam za ten łomot.|Nic się nie stało.|Za późno, mur pękł.|Naprawisz na swój koszt?|Brzmiało jak burza.',
    'Sorry about the racket.|No harm done.|Too late. Wall’s cracked.|Will you pay for repairs?|Sounded like thunder.');

  // "After the raid". First speaker recruits a witness or an intruder.
  // The resident witness then addresses the instigator. Positive/negotiated
  // and hostile/withdrawn replies lead to different second openings.
  const DEN_STORIES={};
  function denStory(id,on,after,want,gain,pl,en){
    const row=L(pl,en).split('|');
    DEN_STORIES[id]={on,after,want,gain,lines:[row.slice(0,5),row.slice(5)]};
  }
  denStory('mask','quiet','fright','fame','pace',
    'Załóżmy tę maskę we dwoje.|Ja biorę lewe oko.|Śmierdzi tobą!|Daj mi większe kły.|A czym mam oddychać?|Jedna maska, dwa potwory. Działa?|Bez maski też strasznie?|Aż się mnie boisz.|Widać ci szwy!|Oddam za pół łupu.|Nie patrzmy w lustro.',
    'Wear this mask together?|Left eye’s mine.|It smells of you!|Give me bigger fangs.|How do I breathe?|One mask, two beasts. Works?|Scary without the mask too?|Even you’re scared.|Your seams show!|Yours for half the loot.|Avoid mirrors.');
  denStory('rescue','quiet','bruise','friend','shield',
    'Jak zakrzyknę, osłoń mnie.|Nasłuchuję.|Walcz za siebie!|Potem zamiana.|A kto osłoni mnie?|Słyszę krzyk. Teraz?|To już ten krzyk?|Tak. Blisko mnie!|Nie słyszysz różnicy?!|Obiecuję rewanż.|Już po strachu. Chyba.',
    'Cover me if I yell.|Listening out.|Fight for yourself!|Switch after that.|Who covers me?|There’s a yell. Now?|Was that your yell?|Yes. Stay close!|Can’t tell the difference?!|I owe you cover.|Safe now. I think.');
  denStory('chore','quiet','clear','peace','peace',
    'Wpiszesz mi dziś obecność?|Zostaw podpis.|Jeszcze czego!|Za dwie godziny snu.|Szef sprawdza listy.|Podpis gotowy. Jak cię wpisać?|Szef pyta, gdzie masz podpis.|W rubryce „zasłużeni”.|W tej samej dziurze co twój!|Podwójna zmiana za podpis.|Może dziś bez nazwisk?',
    'Clock me in today?|Leave a signature.|In your dreams!|Two hours of sleep first.|Boss checks the list.|Pen ready. Where do I sign?|Boss wants your signature.|Under “distinguished”.|In the same hole as yours!|Double shift for a signature.|No names today?');
  denStory('bucket','quiet','contact','meal','pace',
    'Kto trafi, zmywa po obiedzie.|Celuję w wiadro.|Będę pudłować!|Liczysz trafienia w mur?|Nie umiem zmywać.|Kto teraz bierze ścierkę?|Dalej chcesz pudłować?|Myjemy we dwoje.|Ty. Zdecydowanie ty.|Sprzedajmy brudne talerze.|Udawajmy, że nie jemy.',
    'First hit does dishes.|Aiming at the bucket.|I’ll miss then!|Wall hits count?|I can’t wash up.|Who gets the dishcloth now?|Still trying to miss?|We wash together.|You. Absolutely you.|Sell the dirty plates.|Pretend we don’t eat.');
  denStory('portrait','quiet','contact','glory','pace',
    'Uwiecznij moją pierwszą szarżę!|Szykuję węgiel.|Rysuję tylko martwe natury.|Taniej bez nóg.|Mam dwie lewe ręce.|Jaki podpis pod portretem?|To nadal chcesz ten portret?|„Odwaga w czystej postaci”.|„Więcej nie pozuję”.|„Dwa miedziaki za odbitkę”.|Może bez twarzy?',
    'Sketch my first charge!|Charcoal ready.|I only do still life.|Cheaper without legs.|All thumbs here.|Caption for the portrait?|Still want that portrait?|“Courage itself.”|“Never posing again.”|“Two coppers per print.”|Leave my face out?');
  denStory('cup','quiet','tomorrow','home','peace',
    'Schowaj mój kubek do jutra.|Pod trzecim kamieniem.|Kto mi odda mój?!|Wypiję, co zostało.|Nie biorę odpowiedzialności.|Pamiętasz skrytkę na kubek?|Masz dziś z czego pić?|Dzięki. Nalewam też tobie.|Mój kubek ma nowe zęby!|Zamienię kubek na kufel.|Dzisiaj tylko susza.',
    'Keep my mug till tomorrow?|Under stone three.|Where’s mine?!|I’ll drink what’s left.|No guarantees.|Remember the hiding place?|Got a mug today?|Thanks. Pouring you one too.|My mug grew teeth!|I’ll trade up to a tankard.|Staying dry today.');
  denStory('wire','quiet','contact','secret','shield',
    'Przywiążmy do drzwi nitkę.|Napnę ją nisko.|Chcesz nas przewrócić?!|Sprzedam mocną nić.|Zaraz się potknę.|Kto zerwał nitkę?|Przydałaby się ta nitka?|Jeszcze jedna i mamy sieć.|To twoja noga winna!|Za sznurek dam guzik.|Bez nici czuję się pewniej.',
    'Thread across the door?|I’ll keep it low.|Want us tripping?!|I sell strong thread.|I’ll trip first.|Who snapped our thread?|Wish we’d used that thread?|One more makes a web.|Blame your foot!|Button for a bit of string.|Safer without it.');
  denStory('legacy','quiet','bruise','safety','shield',
    'Jak padnę, karm mi szczura.|Będę nosić ser.|Ostatnio mnie pogryzł!|Przepisz mi też norę.|On jest większy ode mnie.|Szczur pyta, jak się czujesz.|Szczur wciąż patrzy na ciebie.|Niech prześle posiłki.|Mógłby raz pomóc!|Dam mu cały zapas sera.|Niech lepiej nie widzi ran.',
    'Feed my rat if I fall?|I’ll bring cheese.|It bit me last time!|I want the hole too.|It’s bigger than me.|Rat asks how you feel.|Rat’s still watching you.|Send rat reinforcements.|It could help for once!|All my cheese is his.|Hide the wounds from him.');
  denStory('alias','quiet','tomorrow','story','peace',
    'Jutro zamienimy się imionami?|Nauczę się twojego podpisu.|Swojego pilnuj!|Dopłać za nazwisko.|Zapomnę obu.|Które z nas ma dziś twoje imię?|Dalej chcesz zmienić imię?|Zawołajmy oba na próbę.|Moje imię ma dość ciebie!|Wynajmuję do północy.|Nie odpowiadam na żadne.',
    'Swap names tomorrow?|I’ll learn your signature.|Stick to yours!|Surname costs extra.|I’ll forget both.|Who has your name today?|Still want a new name?|Let’s try calling both.|My name’s sick of you!|Renting till midnight.|Answering to neither.');

  denStory('court','visit','later','praise','peace',
    'Rozsądzisz spór naszej dwójki?|Mów, słucham.|Oboje do lochu!|Sędzia bierze zaliczkę.|Nie znam prawa potworów.|Mamy sędziego. Jaka skarga?|Brak sędziego. Dalej się sądzimy?|Wnoszę o zgodę.|Oskarżam cię o chrapanie!|Ugoda za jeden koc.|Wycofuję zeznania.',
    'Settle a dispute for us?|Go on, I’m listening.|Dungeon for both of you!|Judge takes a deposit.|Don’t know monster law.|We have a judge. Your plea?|No judge. Keep arguing?|I move for peace.|I charge you with snoring!|Settle for one blanket.|I retract my statement.');
  denStory('betGuest','visit','clear','treasure','track',
    'Które z nas groźniejsze?|Ty, bez wątpienia.|To drugie ma większe kły.|Kto zapłaci za werdykt?|Nie każcie mi wybierać.|No i jak smakują pochwały?|Nie ma zgody co do kłów?|Obie paszcze groźne.|Moje kły, moja wygrana!|Podzielę nagrodę.|Bez dogrywki, błagam.',
    'Which of us is scarier?|You, hands down.|The other one has bigger fangs.|Who pays for my vote?|Don’t make me choose.|Enjoy your compliments?|Fang dispute unresolved?|Both mouths are deadly.|My fangs, my victory!|I’ll split the prize.|Please, no rematch.');
  denStory('carrier','visit','later','home','peace',
    'Zaniesiesz list do mojej mamy?|Napisz adres.|Nie pracuję na poczcie!|Ile waży koperta?|Mama też gryzie?|Co piszesz do mamy?|Co miało być w liście?|Że mam tu przyjaciela.|Że mieszkam z potworem!|Prośba o pieniądze.|Lepiej jej nie martwić.',
    'Deliver a letter to Mum?|Write the address.|I’m not a postman!|How heavy is it?|Does she bite too?|What are you writing to Mum?|What was the letter about?|I made a friend.|I live with a monster!|Asking for money.|Best not worry her.');
  denStory('mole','visit','later','secret','track',
    'Gildia szuka donosicieli?|Potrzebujemy oczu w lochu.|Nie ufam takim jak ty.|Płacimy za nazwiska.|Nie znam tej sprawy.|Chcesz sprzedać nasze sekrety?|Nie przyjęli cię do gildii?|To był podstęp.|Ty też masz swoją cenę!|Podam fałszywy adres.|Nie wspominaj o tym.',
    'Guild hiring informers?|We need eyes down here.|Don’t trust your kind.|We pay per name.|I know nothing.|Selling our secrets?|Did the guild turn you down?|It was a trick.|You’d sell me out!|I’ll give a false address.|Never mention it.');
  denStory('boots','visit','contact','friend','shield',
    'Stój, mój kumpel śpi!|Pójdę na palcach.|POBUDKA!|Kapcie za łup?|Nic nie obiecuję.|Tak mnie pilnujesz przez sen?|Kto tu urządza pobudkę?|Czuwam nad tobą.|Wstawaj, śpiochu!|Jutro ty pilnujesz.|Już nie śpij, proszę.',
    'Wait, my friend’s asleep!|I’ll tiptoe.|WAKE UP!|Slippers for loot?|No promises.|Guarding me in my sleep?|Who’s waking me up?|I watch over you.|Wake up, slacker!|You guard tomorrow.|Don’t sleep now, please.');
  denStory('stamp','coin','later','treasure','track',
    'Pokaż monetę. Sprawdzę rok.|Tylko jej nie zjedz.|Łapy precz od sakwy!|Wymienię na starszą.|Wstyd pokazywać.|Jaki rocznik monety?|Nie dali ci monety?|Rocznik naszej znajomości.|Żadna z twojej kolekcji!|Zamienię na dwie mniejsze.|Nie ufam błyskotkom.',
    'Let me date that coin.|Just don’t eat it.|Paws off the purse!|Trade for an older one?|Embarrassing date.|What year on the coin?|No coin for you?|Year we met.|None of yours!|Trade for two small ones.|I distrust shiny things.');
  denStory('lessonGuest','afraid','later','fame','pace',
    'Pokaż nam ten krzyk jeszcze raz.|Aaaaa!|Najpierw wy!|Opłata za każdą oktawę.|Głos mi się skończył.|Zapamiętasz melodię krzyku?|Trudno o dobry wrzask, co?|Ćwiczymy razem!|Za mało rozpaczy!|Nagram to za napiwek.|Daj odpocząć uszom.',
    'Show us that scream again.|Aaaaa!|You first!|Fee per octave.|Out of voice.|Remember the scream’s tune?|Good screams are scarce, eh?|Let’s practise together!|Not enough despair!|I’ll record it for tips.|Let my ears rest.');
  denStory('addressBook','repeat','later','revenge','track',
    'Mój kumpel ma cię na liście.|Postaw krzyżyk przy imieniu.|Też mam taką listę!|Ile za wykreślenie?|Może pomyłka imion?|Zaznaczamy na liście?|To na pewno nasz gość?|Tak, poznaję ten chód.|Moja lista, moje zasady!|Skreślamy po zapłacie.|Niech już idzie.',
    'You’re on my friend’s list.|Mark an X by my name.|I have a list too!|Cost to get off it?|Wrong name perhaps?|Mark the list?|Sure that’s our guest?|Yes, I know that walk.|My list, my rules!|Cross off after payment.|Let them go.');
  denStory('vacancy','visit','clear','safety','shield',
    'Przyjmiecie nas do gildii?|Będą dwa wolne miejsca.|Tylko jako cele ćwiczebne.|Dwie składki z góry.|Szef mnie wyrzuci.|Co zabieramy do gildii?|Znowu odrzucone podanie?|Zostajemy razem.|Nie pójdę z tobą!|Czekam na lepszą ofertę.|Boję się rozmów o pracę.',
    'Room for us in the guild?|Two openings soon.|Only as practice targets.|Two fees up front.|I’d get fired.|What do we take to the guild?|Rejected again?|We stick together.|I won’t go with you!|Waiting for a better offer.|Interviews scare me.');

  denStory('cast','old','tomorrow','fame','pace',
    'Zrobisz odlew mojej blizny?|Rozrobię glinę.|To ma być sztuka?!|A ile kopii?|Nie lubię dotykać blizn.|Komu dać odlew?|Dalej chcesz uwiecznić bliznę?|Do wspólnej gabloty!|Tobie ku przestrodze!|Na sprzedaż w biurze.|Nie chcę już na nią patrzeć.',
    'Cast my scar in clay?|I’ll mix the clay.|You call that art?!|How many copies?|I hate touching scars.|Who gets the cast?|Still want that scar preserved?|Our joint display!|A warning for you!|Sell it at the office.|Can’t look at it now.');
  denStory('tab','help','later','praise','shield',
    'Za osłonę należy mi się podziękowanie.|Wielkie dzięki!|Przecież to rozkaz!|Wolisz w miedzi?|Przy ludziach mi głupio.|Co jeszcze za ratunek?|Wciąż czekasz na podziękowanie?|Wystarczy twoja obecność.|Pokłoń się niżej!|Oddaj przysługę przy drzwiach.|Nieważne. Już mi przeszło.',
    'A little thanks for the cover?|Many thanks!|It was an order!|Prefer copper?|Embarrassing in public.|What else for saving me?|Still waiting for thanks?|Your company is enough.|Bow lower!|Return the favour at the door.|Never mind. I’m over it.');
  denStory('needle','blood','clear','safety','shield',
    'Masz igłę do tej rany?|Nawlekam nić.|Znowu mam cię zszywać?!|Tylko złotą.|Na widok krwi mdleję.|Jak się trzyma szew?|Rana wciąż otwarta?|Osłoń mnie na chwilę.|Ty mi tu nie zaglądaj!|Pokażę za plaster.|Nie chcę wiedzieć.',
    'Got a needle for my wound?|Threading now.|Stitching you up again?!|Only a gold one.|I faint at blood.|How’s the stitch?|Wound still open?|Cover me a moment.|No peeking!|Trade a peek for a bandage.|I’d rather not know.');
  denStory('encore','pair','contact','glory','pace',
    'Nazwijmy nasz duet.|Burza w Piwnicy!|Duet? Ja tu robię wszystko!|Kto zapłaci za szyld?|Po co nam nazwa?|Jak się przedstawimy?|Dalej nie mamy nazwy?|Dwa Cienie, Jeden Krzyk.|Solista i Ciężar!|Dwóch za Cenę Trzech.|Zostańmy anonimowi.',
    'Name our double act?|Cellar Storm!|I do all the work!|Who pays for the sign?|Why name it?|How do we introduce ourselves?|Still no name?|Two Shadows, One Scream.|Soloist and Burden!|Two for the Price of Three.|Let’s stay anonymous.');
  denStory('grudgeBook','feud','bruise','revenge','peace',
    'Zliczymy wzajemne urazy?|Zacznę od swoich.|Zabraknie papieru!|Po miedziaku od urazy.|Byle bez świadków.|Dopiszesz nową ranę?|To też moja wina?|Skreślamy wszystkie.|Podkreślę dwa razy!|Anuluję za opatrunek.|Zamknijmy księgę.',
    'Count our grudges?|I’ll start with mine.|Not enough paper!|Copper per grudge.|No witnesses please.|Add another wound?|My fault again?|Cross them all out.|Underline it twice!|A bandage clears the debt.|Close the book.');
  denStory('wayHome','trust','tomorrow','home','peace',
    'Gdyby się udało, uciekniemy razem?|Znam drogę.|Chcesz mnie wyrzucić?!|Zbieraj na podróż.|Za murami jest słońce.|Kiedy ruszamy do domu?|Wciąż myślisz o ucieczce?|Może tu jest nasz dom.|Byle dalej od ciebie!|Po następnej wypłacie.|Dziś jeszcze zostańmy.',
    'If we get a chance, run away together?|I know the way.|Throwing me out?!|Save for the journey.|There’s sun outside.|When do we set off home?|Still thinking of escape?|Maybe this is our home.|Far away from you!|After next payday.|Let’s stay another day.');
  denStory('funeral','loss','later','friend','peace',
    'Co mówili po mojej porażce?|Że dasz im jeszcze popalić.|Pytali o wakat!|Otworzyli zakłady.|Nie dało się słuchać.|Co im teraz powiesz?|Wciąż cię boli tamta klęska?|Mam tu kogoś po swojej stronie.|Niech sami walczą!|Za rewanż biorę podwójnie.|Nie wracajmy do tego.',
    'What did they say when I fell?|You’d come back stronger.|Asked about vacancies!|Opened the betting.|Couldn’t bear to listen.|What will you tell them?|Still sore about losing?|Someone here has my back.|Let them fight for once!|Double pay for a rematch.|Let’s drop it.');
  denStory('tale','scared','later','story','pace',
    'Zapisz, jak mi uciekają!|Już ostrzę pióro.|Tylko dzięki mnie!|Ile dopisać zer?|Litery mi uciekły.|Który tytuł do tej opowieści?|Jak nazwać tę ucieczkę?|Sława naszej warty.|Ja i mój nieudolny pomocnik!|Złoto na szybkich nogach.|To historia bez tytułu.',
    'Write down how they run from me!|Sharpening the quill.|All thanks to me!|How many zeroes?|Forgot my letters.|Title for this tale?|What do we call that rout?|Glory of Our Watch.|Me and My Useless Helper!|Gold on Fast Legs.|A story without a title.');
  denStory('pin','boast','later','praise','shield',
    'Chcesz przymierzyć mój order?|Przypnij tu.|Wolę własny!|Pożyczysz do jutra?|Boję się szpilki.|Jak się w tym walczy?|Order chyba przeszkadza w walce?|W duecie daje radę.|Zejdź, zasłaniasz go!|Za dopłatą zdejmę.|Zostawię w szafce.',
    'Try on my medal?|Pin it here.|I want my own!|Borrow it till tomorrow?|Afraid of the pin.|How do you fight in this?|Medal gets in the way?|Works fine as a pair.|Move, you’re blocking it!|I’ll take it off for a fee.|I’ll leave it in my locker.');
