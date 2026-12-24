  // Each entry is one fixed exchange, monster first. Keep IDs stable across saves.
  const ydCombatLines38={};
  function ydDuelLine38(topic,id,pl,reply,en,answer){
    (ydCombatLines38[topic]||=[]).push({key:"combat."+topic+"."+id,lines:L([pl,reply],[en,answer])});
  }

  ydDuelLine38("mob.goblin", 1, "Ej, po palcach!", "To puść rękojeść!", "Ow, my fingers!", "Let go of the hilt!");
  ydDuelLine38("mob.goblin", 2, "Od dołu też umiem!", "Moje kolano…", "I can swing low too!", "My knee…");
  ydDuelLine38("mob.goblin", 3, "Patrz za siebie!", "Drugi raz się nie nabiorę.", "Behind you!", "Not falling for that again.");
  ydDuelLine38("mob.goblin", 4, "Tu śpi mój brat.", "To go obudź. Przyda ci się.", "My brother sleeps here.", "Wake him. You need the help.");
  ydDuelLine38("mob.goblin", 5, "Widzisz ten nóż?", "Ten drugi też.", "See this knife?", "And the other one.");
  ydDuelLine38("mob.goblin", 6, "Poddasz się? Proszę?", "Aż tak ci zależy?", "Give up? Please?", "That desperate?");

  ydDuelLine38("mob.spider", 1, "Szarp się dalej.", "Tylko ciaśniej się robi…", "Go on, struggle.", "It just gets tighter…");
  ydDuelLine38("mob.spider", 2, "Czuję każdy twój krok.", "Po nitkach. Jasne.", "I feel every step you take.", "The threads. Of course.");
  ydDuelLine38("mob.spider", 3, "Już prawie koniec.", "Jeszcze mam wolną rękę.", "Almost done.", "I still have a hand free.");
  ydDuelLine38("mob.spider", 4, "Cicho. Małe śpią.", "Ile ich tu jest?!", "Quiet. The little ones are asleep.", "How many are there?!");
  ydDuelLine38("mob.spider", 5, "Ostrożnie z siecią.", "Trzymaj ją z dala od mojej twarzy!", "Mind the web.", "Keep it out of my face!");
  ydDuelLine38("mob.spider", 6, "Nie patrz w górę.", "Za późno.", "Don’t look up.", "Too late.");

  ydDuelLine38("mob.skeleton", 1, "Nie po żebrach!", "A gdzie tu celować?!", "Not the ribs!", "Where else do I aim?!");
  ydDuelLine38("mob.skeleton", 2, "Tę kość zostaw.", "To wyjmij ją z mojego buta.", "Leave that bone alone.", "Get it out of my boot.");
  ydDuelLine38("mob.skeleton", 3, "Mnie już nie boli.", "Sprawdzimy.", "I can’t feel pain anymore.", "Let’s see.");
  ydDuelLine38("mob.skeleton", 4, "Tak samo zginąłem.", "Jak? Mów!", "That’s how I died.", "How? Tell me!");
  ydDuelLine38("mob.skeleton", 5, "Jeszcze raz. Wyżej.", "Ty mnie uczysz czy zabijasz?", "Again. Higher.", "Are you teaching me or killing me?");
  ydDuelLine38("mob.skeleton", 6, "Słyszysz ten trzask?", "Błagam, powiedz, że to ty.", "Hear that crack?", "Please tell me that was you.");

  ydDuelLine38("mob.ghost", 1, "Przez środek. Śmiało.", "Przecież trafiam!", "Right through me. Go on.", "I know I hit you!");
  ydDuelLine38("mob.ghost", 2, "Znam tę drogę.", "Gdzie jest wyjście?", "I came this way once.", "Where’s the way out?");
  ydDuelLine38("mob.ghost", 3, "Zimno ci?", "Przestań przez mnie przechodzić.", "Cold?", "Stop walking through me.");
  ydDuelLine38("mob.ghost", 4, "Pamiętasz moje imię?", "Nie znam cię!", "Do you remember my name?", "I don’t know you!");
  ydDuelLine38("mob.ghost", 5, "Zostaniesz ze mną?", "Mam do kogo wracać.", "Will you stay with me?", "Someone’s waiting for me.");
  ydDuelLine38("mob.ghost", 6, "Za tobą.", "Jak ty to robisz?!", "Behind you.", "How do you do that?!");

  ydDuelLine38("mob.ogre", 1, "Nie uciekaj mi pod nogi!", "Tam nie sięgasz!", "Get out from under my feet!", "You can’t reach me here!");
  ydDuelLine38("mob.ogre", 2, "Teraz drugą ręką.", "O, cholera.", "Now the other hand.", "Oh, hell.");
  ydDuelLine38("mob.ogre", 3, "Coś mnie ukłuło.", "To był najlepszy cios…", "Something stung me.", "That was my best shot…");
  ydDuelLine38("mob.ogre", 4, "Chcesz przejść?", "Chociaż pół kroku.", "Want to get past?", "Even half a step would do.");
  ydDuelLine38("mob.ogre", 5, "Złapię cię.", "Tylko nie za głowę!", "I’ll catch you.", "Not by the head!");
  ydDuelLine38("mob.ogre", 6, "Stań prosto.", "Wolę zachować głowę.", "Stand up straight.", "I like my head where it is.");

  ydDuelLine38("mob.archer", 1, "Jeszcze krok w lewo.", "W moje czy twoje?", "One step left.", "My left or yours?");
  ydDuelLine38("mob.archer", 2, "Mam cię na celowniku.", "No to strzelaj!", "Got you in my sights.", "Then shoot!");
  ydDuelLine38("mob.archer", 3, "Nie zdążysz dobiec.", "Załóż się.", "You won’t reach me in time.", "Care to bet?");
  ydDuelLine38("mob.archer", 4, "Nisko trzymasz gardę.", "Wiem, na co czekasz.", "Your guard’s low.", "I know what you’re waiting for.");
  ydDuelLine38("mob.archer", 5, "Widzisz grot?", "Zdecydowanie za blisko.", "See the tip?", "Far too close.");
  ydDuelLine38("mob.archer", 6, "Nie ruszaj się przez chwilę.", "Aż przeładujesz? Jasne.", "Hold still a moment.", "Until you reload? Sure.");

  ydDuelLine38("mob.shaman", 1, "Czujesz mrowienie?", "W obu dłoniach…", "Feel that tingling?", "In both hands…");
  ydDuelLine38("mob.shaman", 2, "Powtórz za mną.", "Nie znam się na klątwach.", "Repeat after me.", "I don’t speak curses.");
  ydDuelLine38("mob.shaman", 3, "Duchy chcą twojej krwi.", "Niech same po nią przyjdą.", "The spirits want your blood.", "They can come get it.");
  ydDuelLine38("mob.shaman", 4, "Zaraz ugną ci się kolana.", "Już mi się trzęsą.", "Your knees will buckle.", "They’re shaking already.");
  ydDuelLine38("mob.shaman", 5, "Kto cię tu przysłał?", "Nie dam ci imienia.", "Who sent you?", "You’re not getting a name.");
  ydDuelLine38("mob.shaman", 6, "Jeszcze jedno słowo…", "Nie dam ci skończyć!", "One more word…", "You won’t finish it!");

  ydDuelLine38("mob.shade", 1, "Twój cień został ze mną.", "Oddaj go.", "Your shadow stayed with me.", "Give it back.");
  ydDuelLine38("mob.shade", 2, "Nie odwracaj się.", "Słyszę cię z obu stron.", "Don’t turn around.", "I hear you on both sides.");
  ydDuelLine38("mob.shade", 3, "Za jasno tu.", "Dla mnie w sam raz.", "Too bright in here.", "Just right for me.");
  ydDuelLine38("mob.shade", 4, "Patrzysz w złą stronę.", "Mam cię po głosie.", "You’re looking the wrong way.", "I can follow your voice.");
  ydDuelLine38("mob.shade", 5, "Tuż przy twojej dłoni.", "Złaź ze mnie!", "Right by your hand.", "Get off me!");
  ydDuelLine38("mob.shade", 6, "Widzisz mnie jeszcze?", "Jak przez mgłę.", "Can you still see me?", "Only just.");

  ydDuelLine38("mob.bats", 1, "Tędy! Nad głową!", "Wynocha z włosów!", "Over here! Above the head!", "Out of my hair!");
  ydDuelLine38("mob.bats", 2, "Niżej, siostry!", "Za dużo was!", "Lower, sisters!", "Too many of you!");
  ydDuelLine38("mob.bats", 3, "Słyszymy twój oddech.", "To posłuchajcie tego!", "We hear you breathing.", "Then listen to this!");
  ydDuelLine38("mob.bats", 4, "Rozdzielić się!", "Hej, wracać tu!", "Split up!", "Hey, get back here!");
  ydDuelLine38("mob.bats", 5, "Do oczu!", "Nie widzę!", "Go for the eyes!", "I can’t see!");
  ydDuelLine38("mob.bats", 6, "Omińcie ręce!", "No chodźcie, po jednej!", "Watch the hands!", "Come on, one at a time!");

  ydDuelLine38("mob.zombie", 1, "Moja… ręka…", "Nadal mnie trzyma!", "My… hand…", "It’s still holding me!");
  ydDuelLine38("mob.zombie", 2, "Głodny…", "Nie gryź!", "Hungry…", "Don’t bite!");
  ydDuelLine38("mob.zombie", 3, "Ciepło…", "Puść moją szyję!", "Warm…", "Let go of my neck!");
  ydDuelLine38("mob.zombie", 4, "Znam… cię…", "Spójrz na mnie. Kto to zrobił?", "I… know you…", "Look at me. Who did this?");
  ydDuelLine38("mob.zombie", 5, "Nie… odejdziesz…", "A ty już dawno musisz odejść.", "You… won’t leave…", "It’s time you did.");
  ydDuelLine38("mob.zombie", 6, "Boli…", "Jeszcze coś czujesz?", "It hurts…", "You can still feel that?");

  ydDuelLine38("mob.lich", 1, "Masz jeszcze puls.", "Zamierzam go zachować.", "You still have a pulse.", "I intend to keep it.");
  ydDuelLine38("mob.lich", 2, "Po wszystkim cię podniosę.", "Raz wystarczy.", "I’ll raise you when we’re done.", "Once is enough.");
  ydDuelLine38("mob.lich", 3, "Potrzebuję twoich dłoni.", "Znajdź sobie inne.", "I have a use for your hands.", "Find another pair.");
  ydDuelLine38("mob.lich", 4, "Śmierć cię nie zwolni.", "Z gildii też nie?", "Death won’t release you.", "Not even from the guild?");
  ydDuelLine38("mob.lich", 5, "Ktoś cię będzie szukać?", "Już tu idą.", "Will anyone come looking?", "They’re on the way.");
  ydDuelLine38("mob.lich", 6, "Ile lat ci zostało?", "Więcej niż tobie.", "How many years have you left?", "More than you.");

  ydDuelLine38("mob.imp", 1, "Dmuchnij.", "Chcesz mnie podpalić?!", "Blow on it.", "Trying to set me on fire?!");
  ydDuelLine38("mob.imp", 2, "Patrz, iskra!", "Z dala od pasa!", "Look, a spark!", "Keep it away from my belt!");
  ydDuelLine38("mob.imp", 3, "Pudło!", "Masz szczęście, że latasz.", "Missed!", "Lucky you can fly.");
  ydDuelLine38("mob.imp", 4, "Au! To mój ogon!", "Teraz cię mam.", "Ow! That’s my tail!", "Got you now.");
  ydDuelLine38("mob.imp", 5, "Powiedz, że się boisz.", "Ciebie? Trochę.", "Say you’re scared.", "Of you? A little.");
  ydDuelLine38("mob.imp", 6, "Ładnie ci bez brwi.", "Ty mały…", "You look good without eyebrows.", "Why, you little…");

  ydDuelLine38("mob.hound", 1, "Wrrr…", "Spokojnie. Dobry pies.", "Grrrr…", "Easy. Good dog.");
  ydDuelLine38("mob.hound", 2, "Hau! Hau!", "Nie wołaj reszty!", "Bark! Bark!", "Don’t call the others!");
  ydDuelLine38("mob.hound", 3, "Grr… chaps!", "Puść nogawkę!", "Grr… snap!", "Let go of my trousers!");
  ydDuelLine38("mob.hound", 4, "Wrr… hau!", "No już, masz. Łap!", "Grr… woof!", "All right, here. Fetch!");
  ydDuelLine38("mob.hound", 5, "Hrrr…", "Nie patrz tak na moją łydkę.", "Rrrr…", "Stop eyeing my calf.");
  ydDuelLine38("mob.hound", 6, "Hau!", "Przecież się cofam!", "Woof!", "I’m backing up!");

  ydDuelLine38("mob.siren", 1, "Znasz tę melodię?", "Mama mi ją śpiewała.", "Know this tune?", "My mother sang it to me.");
  ydDuelLine38("mob.siren", 2, "Podejdź. Ciszej zaśpiewam.", "Ani kroku bliżej.", "Come closer. I’ll sing softly.", "Not one step closer.");
  ydDuelLine38("mob.siren", 3, "Już nucisz.", "Jak to zatrzymać?!", "You’re humming already.", "How do I stop?!");
  ydDuelLine38("mob.siren", 4, "Słuchaj tylko mnie.", "Nic innego nie słyszę.", "Listen only to me.", "I can’t hear anything else.");
  ydDuelLine38("mob.siren", 5, "Oddaj mi głos.", "Spróbuj go wziąć.", "Give me your voice.", "Try taking it.");
  ydDuelLine38("mob.siren", 6, "Jeszcze jedna zwrotka?", "Błagam, skończ.", "One more verse?", "Please, stop.");

  ydDuelLine38("mob.demon", 1, "Kropla krwi i cię puszczę.", "Może być twoja?", "One drop of blood and you’re free.", "Will yours do?");
  ydDuelLine38("mob.demon", 2, "Czego chcesz najbardziej?", "Żebyś zszedł mi z drogi.", "What do you want most?", "You out of my way.");
  ydDuelLine38("mob.demon", 3, "Daj słowo.", "Najpierw pokaż umowę.", "Give me your word.", "Show me the contract first.");
  ydDuelLine38("mob.demon", 4, "Mogę to cofnąć.", "Za jaką cenę?", "I can undo this.", "What’s the price?");
  ydDuelLine38("mob.demon", 5, "Wystarczy skinąć głową.", "Już znam tę sztuczkę.", "Just nod.", "I know that trick.");
  ydDuelLine38("mob.demon", 6, "Słyszę twoją prośbę.", "Modlę się do kogoś innego.", "I hear your plea.", "I’m praying to someone else.");

  ydDuelLine38("mob.sapper", 1, "Słyszysz syk?", "Gdzie jest lont?!", "Hear that hiss?", "Where’s the fuse?!");
  ydDuelLine38("mob.sapper", 2, "Nie stawaj tam!", "A ty czemu odskakujesz?!", "Don’t stand there!", "Why are you jumping back?!");
  ydDuelLine38("mob.sapper", 3, "Zaraz huknie!", "To czemu stoisz obok?", "It’s about to blow!", "Then why are you next to it?");
  ydDuelLine38("mob.sapper", 4, "Nie ruszaj torby.", "Co w niej masz?", "Hands off the bag.", "What’s in there?");
  ydDuelLine38("mob.sapper", 5, "Zdmuchniesz mi lont!", "Taki mam plan.", "You’ll blow out the fuse!", "That’s the plan.");
  ydDuelLine38("mob.sapper", 6, "Zatkaj uszy.", "A czym mam się bronić?", "Cover your ears.", "And fight with what?");

  ydDuelLine38("mob.hoarder", 1, "Nie ruszaj tego!", "Nawet nie wiem, o czym mówisz!", "Don’t touch that!", "Touch what?!");
  ydDuelLine38("mob.hoarder", 2, "To też moje.", "Mój pas?!", "That’s mine too.", "My belt?!");
  ydDuelLine38("mob.hoarder", 3, "Zabierz ręce od kufra.", "Spróbuj mnie odciągnąć.", "Hands off the chest.", "Try pulling me away.");
  ydDuelLine38("mob.hoarder", 4, "Zostaw coś na wymianę.", "Mam trochę krwi.", "Leave something in exchange.", "I can spare some blood.");
  ydDuelLine38("mob.hoarder", 5, "Brakuje jednej monety.", "Przeszukaj mnie, jak wygrasz.", "I counted. One’s missing.", "Search me if you win.");
  ydDuelLine38("mob.hoarder", 6, "Nic tu nie ma!", "To czego tak bronisz?", "There’s nothing here!", "Then what are you guarding?");

  ydDuelLine38("mob.jailer", 1, "Ręce za plecy.", "Sam je tam sobie włóż.", "Hands behind your back.", "Put them there yourself.");
  ydDuelLine38("mob.jailer", 2, "Mam wolną celę.", "To się w niej zamknij.", "I’ve got an empty cell.", "Lock yourself in it.");
  ydDuelLine38("mob.jailer", 3, "Przymierz kajdany.", "Jeszcze mam ślady po poprzednich.", "Try these irons on.", "The last pair left marks.");
  ydDuelLine38("mob.jailer", 4, "Nie licz na klucz.", "Już wiem, gdzie go nosisz.", "Forget the key.", "I know where you keep it.");
  ydDuelLine38("mob.jailer", 5, "Kto cię tu wpuścił?", "Drzwi były otwarte.", "Who let you in?", "The door was open.");
  ydDuelLine38("mob.jailer", 6, "Na ziemię!", "Po tobie.", "On the ground!", "After you.");

  ydDuelLine38("mob.mourner", 1, "Jak ci na imię?", "Jeszcze mnie nie żegnaj.", "What’s your name?", "Don’t say goodbye yet.");
  ydDuelLine38("mob.mourner", 2, "Kto cię opłacze?", "Lepiej, żeby się nie dowiedzieli.", "Who will mourn you?", "I hope they never find out.");
  ydDuelLine38("mob.mourner", 3, "Nie bój się końca.", "A ty czemu płaczesz?", "Don’t fear the end.", "Then why are you crying?");
  ydDuelLine38("mob.mourner", 4, "Już widzę twój grób.", "Powiedz, że daleko.", "I see your grave.", "Tell me it’s far away.");
  ydDuelLine38("mob.mourner", 5, "Tak mi przykro.", "To przestań mnie bić!", "I’m so sorry.", "Then stop hitting me!");
  ydDuelLine38("mob.mourner", 6, "Dokończysz za mnie modlitwę?", "Brakuje mi tchu.", "Will you finish the prayer for me?", "I’m out of breath.");

  ydDuelLine38("mob.jelly", 1, "Jeszcze kawałek…", "Oddawaj but!", "Just a bit more…", "Give me my boot back!");
  ydDuelLine38("mob.jelly", 2, "Zmieścisz się.", "Co tam jeszcze pływa?!", "You’ll fit.", "What else is in there?!");
  ydDuelLine38("mob.jelly", 3, "Nie szarp się.", "Nie mogę wyciągnąć ręki!", "Stop pulling.", "My hand’s stuck!");
  ydDuelLine38("mob.jelly", 4, "Smakujesz żelazem.", "To chyba krew.", "You taste of iron.", "That’s probably blood.");
  ydDuelLine38("mob.jelly", 5, "Rozetniesz mnie na pół?", "A będzie was dwoje?", "Going to cut me in half?", "Will that make two of you?");
  ydDuelLine38("mob.jelly", 6, "Bul… bul…", "Czy to jest czyjś hełm?", "Glub… glub…", "Is that someone’s helmet?");

  ydDuelLine38("mob.rats", 1, "Do kostek!", "Nie pod nogawkę!", "Go for the ankles!", "Not up my leg!");
  ydDuelLine38("mob.rats", 2, "Tu pachnie jedzeniem!", "Macie. Zostawcie mnie!", "Smells like food!", "Take it. Leave me alone!");
  ydDuelLine38("mob.rats", 3, "Od tyłu, bracia!", "Słyszę was!", "From behind, brothers!", "I can hear you!");
  ydDuelLine38("mob.rats", 4, "Trzymajcie but!", "Puszczajcie, zaraz spadnę!", "Hold the boot!", "Let go, I’m going to fall!");
  ydDuelLine38("mob.rats", 5, "Pod spodem! Szybko!", "Ile was tam wlazło?!", "Underneath! Quick!", "How many got in there?!");
  ydDuelLine38("mob.rats", 6, "Ten kawałek dla mnie!", "To mój palec!", "That bit’s mine!", "That’s my finger!");

  ydDuelLine38("mob.slaggolem", 1, "Podejdź do ognia.", "Już czuję go przez buty.", "Come to the fire.", "I can feel it through my boots.");
  ydDuelLine38("mob.slaggolem", 2, "Stal mięknie.", "Jeszcze trzyma.", "Steel softens.", "It’s holding for now.");
  ydDuelLine38("mob.slaggolem", 3, "Widzisz pęknięcie?", "Właśnie tam celuję.", "See the crack?", "That’s where I’m aiming.");
  ydDuelLine38("mob.slaggolem", 4, "Nie ostygnę.", "Przyniosę wodę.", "I won’t cool down.", "I’ll get water.");
  ydDuelLine38("mob.slaggolem", 5, "Zaraz stopię ten złom.", "To rodowa pamiątka!", "I’ll melt that scrap.", "That’s a family heirloom!");
  ydDuelLine38("mob.slaggolem", 6, "Jeszcze goręcej.", "Nie mam czym oddychać!", "Hotter still.", "I can’t breathe!");

  ydDuelLine38("mob.warlord", 1, "Patrz mi w oczy!", "Wolę patrzeć na twoje ręce.", "Look me in the eye!", "I’d rather watch your hands.");
  ydDuelLine38("mob.warlord", 2, "Odsłaniasz bok.", "Dalej. Spróbuj.", "Your flank’s open.", "Go on. Try it.");
  ydDuelLine38("mob.warlord", 3, "Kto tu dowodzi?", "Na pewno nie ty.", "Who’s in charge here?", "Certainly not you.");
  ydDuelLine38("mob.warlord", 4, "Na kolana!", "Zmuś mnie.", "Kneel!", "Make me.");
  ydDuelLine38("mob.warlord", 5, "Dobrze walczysz.", "To czemu się uśmiechasz?", "You fight well.", "Then why are you smiling?");
  ydDuelLine38("mob.warlord", 6, "Wycofaj się póki możesz.", "Mam rozkazy.", "Fall back while you can.", "I have orders.");

  ydDuelLine38("mob.bridgetroll", 1, "Myto!", "Przecież tu nie ma mostu!", "Toll!", "There’s no bridge here!");
  ydDuelLine38("mob.bridgetroll", 2, "Przejście kosztuje.", "Ile za powrót?", "Passage costs money.", "How much to go back?");
  ydDuelLine38("mob.bridgetroll", 3, "Płacisz czy walczysz?", "A jak wygram, to ty płacisz?", "Paying or fighting?", "If I win, do you pay?");
  ydDuelLine38("mob.bridgetroll", 4, "W zębach też przyjmuję.", "Tylko nie przednie!", "I take teeth too.", "Not the front ones!");
  ydDuelLine38("mob.bridgetroll", 5, "Stój! Drugi raz płacisz.", "Pierwszy raz cię widzę!", "Stop! Pay again.", "We’ve never met!");
  ydDuelLine38("mob.bridgetroll", 6, "Nie ma zniżek.", "To po co ta karta gildii?", "No discounts.", "What’s the guild card for then?");

  ydDuelLine38("mob.mara", 1, "Zamknij oczy.", "Wtedy cię widzę.", "Close your eyes.", "That’s when I see you.");
  ydDuelLine38("mob.mara", 2, "To tylko sen.", "Więc czemu boli?", "It’s only a dream.", "Why does it hurt then?");
  ydDuelLine38("mob.mara", 3, "Znów ten sam korytarz.", "Skąd wiesz, co mi się śni?", "The same corridor again.", "How do you know my dreams?");
  ydDuelLine38("mob.mara", 4, "Słyszysz, jak cię wołają?", "Ich tu nie ma.", "Hear them calling?", "They aren’t here.");
  ydDuelLine38("mob.mara", 5, "Możesz już odpocząć.", "Jeszcze nie teraz.", "You can rest now.", "Not just yet.");
  ydDuelLine38("mob.mara", 6, "Nikt cię nie obudzi.", "To zostanę na nogach.", "No one will wake you.", "Then I’ll stay on my feet.");

  ydDuelLine38("mob.bellkeeper", 1, "Dzwonić po resztę?", "Ani się waż!", "Shall I ring for the others?", "Don’t you dare!");
  ydDuelLine38("mob.bellkeeper", 2, "Słyszysz dzwon?", "Nic innego od wejścia.", "Hear the bell?", "Nothing else since I got here.");
  ydDuelLine38("mob.bellkeeper", 3, "Jeszcze jedno uderzenie.", "Pęknie mi głowa!", "One more toll.", "My head’s going to split!");
  ydDuelLine38("mob.bellkeeper", 4, "Za kogo dziś dzwonimy?", "Za ciebie, jak tak dalej pójdzie.", "Who do we toll for today?", "You, at this rate.");
  ydDuelLine38("mob.bellkeeper", 5, "Co, za głośno?", "CO?!", "What, too loud?", "WHAT?!");
  ydDuelLine38("mob.bellkeeper", 6, "Ręce precz od sznura!", "To puść go pierwszy!", "Hands off the rope!", "You let go first!");

  ydDuelLine38("mob.tracker", 1, "Znam twój zapach.", "Wywęszysz mnie nawet w wodzie?", "I know your scent.", "Even in water?");
  ydDuelLine38("mob.tracker", 2, "Zostawiasz ślady.", "A ty robisz hałas.", "You leave tracks.", "You make noise.");
  ydDuelLine38("mob.tracker", 3, "Wiem, którędy wrócisz.", "To już wiesz więcej ode mnie.", "I know your way back.", "That makes one of us.");
  ydDuelLine38("mob.tracker", 4, "Trop kończy się tutaj.", "Twoje polowanie też.", "The trail ends here.", "So does your hunt.");
  ydDuelLine38("mob.tracker", 5, "Czuję strach.", "Swój czy mój?", "I smell fear.", "Yours or mine?");
  ydDuelLine38("mob.tracker", 6, "Nie zgubisz mnie.", "Wcale nie próbuję.", "You won’t lose me.", "I’m not trying to.");

  ydDuelLine38("class.warrior", 1, "Tego uczą w wojsku?", "To akurat od brata.", "Army teach you that?", "My brother did.");
  ydDuelLine38("class.warrior", 2, "Krok w tył, żołnierzu.", "Ani piędzi.", "Step back, soldier.", "Not an inch.");
  ydDuelLine38("class.warrior", 3, "Znam tę gardę.", "To znasz też kontrę.", "I know that guard.", "Then you know the counter.");

  ydDuelLine38("class.thief", 1, "Widzę drugą rękę.", "A noża już nie.", "I see the other hand.", "But you missed the knife.");
  ydDuelLine38("class.thief", 2, "Zostaw moje kieszenie!", "Sprawdzam, gdzie masz nóż.", "Stay out of my pockets!", "Checking for a knife.");
  ydDuelLine38("class.thief", 3, "Skradanie ci nie wyszło.", "Plan był inny.", "So much for sneaking.", "That wasn’t the plan.");

  ydDuelLine38("class.priest", 1, "Pomodlisz się też za mnie?", "Jak tylko przestaniesz.", "Will you pray for me too?", "As soon as you stop.");
  ydDuelLine38("class.priest", 2, "Kto ci teraz pomoże?", "Ten, co zawsze.", "Who’ll help you now?", "The same one as always.");
  ydDuelLine38("class.priest", 3, "Oszczędź mi kazania.", "To ostatnie namaszczenie.", "Spare me the sermon.", "These are the last rites.");

  ydDuelLine38("class.mage", 1, "Znam koniec tego zaklęcia.", "To dokończ.", "I know how that spell ends.", "Finish it then.");
  ydDuelLine38("class.mage", 2, "Co tam mamroczesz?", "Zaraz poczujesz.", "What are you muttering?", "You’ll feel it soon.");
  ydDuelLine38("class.mage", 3, "Ile masz jeszcze zaklęć?", "Wystarczy jedno.", "How many spells left?", "I only need one.");

  ydDuelLine38("class.bard", 1, "O mnie też będzie zwrotka?", "Jeśli stąd wyjdę.", "Do I get a verse too?", "If I get out.");
  ydDuelLine38("class.bard", 2, "Śpiewaj dalej!", "Daj mi złapać oddech!", "Keep singing!", "Let me catch my breath!");
  ydDuelLine38("class.bard", 3, "Czemu tak cicho, grajku?", "Słucham rytmu twoich ciosów.", "Why so quiet, minstrel?", "Learning the rhythm of your blows.");

  ydDuelLine38("class.barbarian", 1, "Głośniej się nie da?", "DA SIĘ!", "Any louder?", "YES!");
  ydDuelLine38("class.barbarian", 2, "Po co ten ryk?", "Żeby zagłuszyć strach.", "Why the roar?", "To drown out the fear.");
  ydDuelLine38("class.barbarian", 3, "Co za dzikus!", "Dopiero się rozkręcam.", "What a brute!", "I’m just warming up.");

  ydDuelLine38("class.paladin", 1, "Przysięga każe ci tu ginąć?", "Każe mi wrócić.", "Sworn to die here?", "Sworn to return.");
  ydDuelLine38("class.paladin", 2, "Zdejmij tę blachę.", "Zaraz. Pomóż mi z klamrą.", "Take that tin off.", "Sure. Help with the buckle.");
  ydDuelLine38("class.paladin", 3, "Twoje światło gaśnie.", "Moja wiara nie.", "Your light is fading.", "My faith isn’t.");

  ydDuelLine38("class.ranger", 1, "Kto tu na kogo poluje?", "Zaraz się dowiemy.", "Who’s hunting whom?", "We’ll find out.");
  ydDuelLine38("class.ranger", 2, "Zgubił ci się las?", "Tu też umiem tropić.", "Missing your forest?", "I can track in here too.");
  ydDuelLine38("class.ranger", 3, "Tu nie masz gdzie się ukryć.", "Ty też nie.", "Nowhere to hide here.", "For either of us.");

  ydDuelLine38("class.alchemist", 1, "Czym tak cuchnie?!", "Nie wdychaj tego.", "What’s that stench?!", "Don’t breathe it in.");
  ydDuelLine38("class.alchemist", 2, "Co tam mieszasz?", "Nie przerywaj, bo wybuchnie!", "What are you mixing?", "Don’t interrupt or it’ll blow!");
  ydDuelLine38("class.alchemist", 3, "Spróbuj tego osobiście.", "Wciąż mam po tym bliznę.", "Try it yourself.", "I still have a scar.");

  ydDuelLine38("class.cultist", 1, "Słyszysz bicie serca?", "Właśnie po to tu jestem.", "Hear that heartbeat?", "That’s why I’m here.");
  ydDuelLine38("class.cultist", 2, "Ono cię nie chce.", "Przecież mnie woła!", "It doesn’t want you.", "But it’s calling me!");
  ydDuelLine38("class.cultist", 3, "Nie dotkniesz go!", "Wystarczy mi jeden łyk.", "You won’t touch it!", "One sip is all I need.");

  ydDuelLine38("class.cook", 1, "Co na obiad?", "Jak tak dalej pójdzie, to ja.", "What’s for dinner?", "Me, at this rate.");
  ydDuelLine38("class.cook", 2, "Pachniesz czosnkiem.", "Całe rano kroję.", "You smell of garlic.", "Been chopping all morning.");
  ydDuelLine38("class.cook", 3, "Masz coś do jedzenia?", "Bijesz mnie, a potem prosisz?!", "Got any food?", "You hit me, then you ask?!");

  ydDuelLine38("class.noble", 1, "Gdzie teraz twój dwór?", "Miał iść za mną!", "Where’s your court now?", "They were right behind me!");
  ydDuelLine38("class.noble", 2, "Tytuł cię nie ochroni.", "Ale okup może.", "Your title won’t save you.", "A ransom might.");
  ydDuelLine38("class.noble", 3, "Ukłonić się jeszcze?", "Wystarczy, że ustąpisz.", "Shall I bow too?", "Just step aside.");

  ydDuelLine38("class.chronicler", 1, "Zapisz ten cios!", "Widzę. Czuję. Pamiętam.", "Write that one down!", "I see it. I feel it. I’ll remember.");
  ydDuelLine38("class.chronicler", 2, "Co tam skrobiesz?", "Twój opis. Stań na chwilę.", "What are you scribbling?", "Your description. Hold still.");
  ydDuelLine38("class.chronicler", 3, "Jak kończy się ta historia?", "Jeszcze piszę.", "How does this story end?", "Still writing.");

  ydDuelLine38("event.wound", 1, "Ledwo stoisz.", "Jeszcze stoję.", "Barely standing.", "Still standing.");
  ydDuelLine38("event.wound", 2, "Zostaw tę ranę, walcz!", "Krew mi zalewa oczy!", "Forget the wound, fight!", "There’s blood in my eyes!");
  ydDuelLine38("event.wound", 3, "Nie dojdziesz do drzwi.", "W takim razie zostaję.", "You won’t make the door.", "Then I’ll stay.");
  ydDuelLine38("event.wound", 4, "Ile jeszcze wytrzymasz?", "Chcesz się przekonać?", "How much more can you take?", "Want to find out?");

  ydDuelLine38("event.fear", 1, "Ręce ci się trzęsą.", "Wiem. Widzę.", "Your hands are shaking.", "I know. I can see.");
  ydDuelLine38("event.fear", 2, "Boję się mniej niż ty.", "Ty też się boisz?", "I’m less afraid than you.", "You’re scared too?");
  ydDuelLine38("event.fear", 3, "Słyszę, jak ci serce wali.", "Nie podchodź!", "I hear your heart pounding.", "Stay back!");
  ydDuelLine38("event.fear", 4, "Gdzie się podziała odwaga?", "Przy wejściu było łatwiej.", "Where’s your courage?", "It was easier at the gate.");

  ydDuelLine38("event.last", 1, "Jeszcze nie padam!", "Do następnego ciosu.", "I’m not down yet!", "One more hit.");
  ydDuelLine38("event.last", 2, "Daj mi chwilę…", "Żeby cię dobić?", "Give me a moment…", "To finish you off?");
  ydDuelLine38("event.last", 3, "Nie chcę tu zginąć.", "To przepuść mnie!", "I don’t want to die here.", "Then let me through!");
  ydDuelLine38("event.last", 4, "Jeszcze mogę walczyć.", "Po co?", "I can still fight.", "What for?");

  ydDuelLine38("event.rematch", 1, "Znowu ty!", "Tym razem bez niespodzianek.", "You again!", "No surprises this time.");
  ydDuelLine38("event.rematch", 2, "Pamiętam, jak bijesz.", "To uważaj na drugi cios.", "I remember how you fight.", "Watch for the second blow.");
  ydDuelLine38("event.rematch", 3, "Wciąż mam po tobie ślad.", "Pokaż. Poprawię.", "I still have a mark from you.", "Show me. I’ll fix it.");
  ydDuelLine38("event.rematch", 4, "Myślisz, że zapomnę?", "Była taka nadzieja.", "Think I’d forget?", "I was hoping you would.");

  ydDuelLine38("event.gold", 1, "Słyszę monety.", "To spróbuj je wziąć.", "I hear coins.", "Try and take them.");
  ydDuelLine38("event.gold", 2, "Rzuć sakwę!", "Najpierw odsuń się od drzwi.", "Drop the purse!", "Step away from the door first.");
  ydDuelLine38("event.gold", 3, "Warto za to ginąć?", "Zaczynam mieć wątpliwości.", "Worth dying for?", "I’m having doubts.");
  ydDuelLine38("event.gold", 4, "Podzielisz się?", "Tylko mnie przepuść.", "Going to share?", "Just let me through.");

  ydDuelLine38("event.tired", 1, "Brakuje tchu?", "Chwilę…", "Out of breath?", "A moment…");
  ydDuelLine38("event.tired", 2, "Zwolnić trochę?", "Spróbuj się zatrzymać.", "Should I slow down?", "Try stopping.");
  ydDuelLine38("event.tired", 3, "Już ledwo dyszysz.", "A ty ciągle gadasz.", "You’re gasping for air.", "And you’re still talking.");
  ydDuelLine38("event.tired", 4, "Ciężkie nogi?", "Jak z ołowiu.", "Heavy legs?", "Like lead.");

  ydDuelLine38("event.outnumbered", 1, "Wszyscy na mnie?!", "Mamy losować?", "All of you against me?!", "Want us to draw straws?");
  ydDuelLine38("event.outnumbered", 2, "Po kolei!", "Nie mamy czasu.", "One at a time!", "We’re in a hurry.");
  ydDuelLine38("event.outnumbered", 3, "Chodź tu bez reszty!", "Nie po to ich biorę.", "Face me alone!", "That defeats the point.");
  ydDuelLine38("event.outnumbered", 4, "Ilu was jeszcze jest?", "Zaraz się dowiesz.", "How many more of you?", "You’ll soon find out.");

  ydDuelLine38("event.poison", 1, "Jad już działa?", "Nie czuję palców.", "Venom kicking in?", "I can’t feel my fingers.");
  ydDuelLine38("event.poison", 2, "Zielono ci na twarzy.", "Odsuń się, bo zaraz…", "Looking a bit green.", "Step back or I’ll…");
  ydDuelLine38("event.poison", 3, "Za późno na odtrutkę.", "Masz ją przy sobie?!", "Too late for an antidote.", "You have one?!");
  ydDuelLine38("event.poison", 4, "Jak smakuje trucizna?", "Metalicznie.", "How does the poison taste?", "Like metal.");

  ydDuelLine38("event.fire", 1, "Płoniesz!", "Wiem!", "You’re on fire!", "I KNOW!");
  ydDuelLine38("event.fire", 2, "Czuję spaleniznę.", "Pomóż mi to zgasić!", "I smell burning.", "Help me put it out!");
  ydDuelLine38("event.fire", 3, "Nie podchodź z ogniem!", "Teraz się boisz?", "Keep that fire away!", "Scared now?");
  ydDuelLine38("event.fire", 4, "Tarzaj się!", "Żeby oberwać w plecy?!", "Roll on the ground!", "So you can finish me off?!");

  ydDuelLine38("event.shield", 1, "Ta osłona zaraz pęknie.", "Jeszcze trzyma!", "That ward’s about to break.", "Still holding!");
  ydDuelLine38("event.shield", 2, "Schowaj się za osłoną.", "Przecież to robię!", "Hide behind that shield.", "That’s what I’m doing!");
  ydDuelLine38("event.shield", 3, "Jak długo to działa?", "Oby dłużej niż ta walka.", "How long does that last?", "Longer than this fight, I hope.");
  ydDuelLine38("event.shield", 4, "Znowu w osłonę!", "Jeszcze raz, śmiało.", "That shield again!", "Go on, try again.");

  ydDuelLine38("event.heart", 1, "Oddaj serce!", "Chodź po nie!", "Give back the Heart!", "Come get it!");
  ydDuelLine38("event.heart", 2, "Odłóż je powoli.", "Ono się rusza!", "Put it down slowly.", "It’s moving!");
  ydDuelLine38("event.heart", 3, "Trzymasz je za mocno!", "Wyślizguje mi się!", "You’re squeezing it!", "It’s slipping!");
  ydDuelLine38("event.heart", 4, "Dokąd je niesiesz?!", "Jak najdalej stąd!", "Where are you taking it?!", "Far away from here!");

  ydDuelLine38("event.veteran", 1, "Wielu już tu próbowało.", "Ilu wróciło?", "Many have tried.", "How many came back?");
  ydDuelLine38("event.veteran", 2, "Znam każdy kamień w tej sali.", "To wybierz sobie wygodny.", "I know every stone in this hall.", "Pick a comfortable one.");
  ydDuelLine38("event.veteran", 3, "Mam już dość tych najazdów.", "Przepuść mnie i będzie po sprawie.", "I’m tired of these raids.", "Let me through and it’s over.");
  ydDuelLine38("event.veteran", 4, "Tu jest mój dom.", "Wiem. Przykro mi.", "This is my home.", "I know. I’m sorry.");

  ydDuelLine38("common", 1, "Dalej nie pójdziesz.", "Nie mam dokąd wrócić.", "You go no further.", "I’ve nowhere to go back to.");
  ydDuelLine38("common", 2, "Puść!", "Ty najpierw!", "Let go!", "You first!");
  ydDuelLine38("common", 3, "Po co tu wracasz?", "Mylisz mnie z kimś.", "Why come back?", "You’ve got the wrong person.");
  ydDuelLine38("common", 4, "Słyszysz mnie?", "Niestety.", "Can you hear me?", "Unfortunately.");
  ydDuelLine38("common", 5, "Daleko do wyjścia.", "W którą stronę?", "Long way to the exit.", "Which way?");
  ydDuelLine38("common", 6, "Za wolno.", "Wystarczy raz trafić.", "Too slow.", "I only need one hit.");
  ydDuelLine38("common", 7, "Czekaj!", "Na co?!", "Wait!", "For what?!");
  ydDuelLine38("common", 8, "To było ostrzeżenie.", "Wystarczyło powiedzieć!", "That’s a warning.", "Use words next time!");
  ydDuelLine38("common", 9, "Poddaj się.", "Daj mi powód.", "Surrender.", "Give me a reason.");
  ydDuelLine38("common", 10, "Nie patrz na drzwi.", "Szukam miejsca na unik.", "Stop looking at the door.", "I need room to dodge.");
  ydDuelLine38("common", 11, "Już po tobie.", "Nie zapeszaj.", "You’re done.", "Don’t jinx it.");
  ydDuelLine38("common", 12, "Masz jeszcze siłę?", "Na ciebie wystarczy.", "Any strength left?", "Enough for you.");
  ydDuelLine38("common", 13, "Co ci obiecali?", "Że będzie łatwo.", "What did they promise you?", "That it would be easy.");
  ydDuelLine38("common", 14, "Tak bardzo chcesz zginąć?", "Chcę wrócić do domu.", "So eager to die?", "I want to go home.");
  ydDuelLine38("common", 15, "Ostatnia szansa.", "Dla ciebie też.", "Last chance.", "For you too.");

  ydDuelLine38("mob.goblin", 7, "Czekaj, zmienię rękę.", "Ja też.", "Wait, let me switch hands.", "Me too.");
  ydDuelLine38("mob.goblin", 8, "Widzisz mnie z tej wysokości?", "Aż za dobrze.", "Can you see me from up there?", "All too well.");
  ydDuelLine38("mob.goblin", 9, "Nie śmiej się ze mnie!", "Próbuję złapać oddech!", "Don’t laugh at me!", "I’m trying to breathe!");
  ydDuelLine38("mob.goblin", 10, "A jak zawołam starszego brata?", "To ilu was tu mieszka?", "What if I call my big brother?", "How many of you are there?");
  ydDuelLine38("mob.goblin", 11, "No chodź, schyl się.", "Żeby dostać w nos?", "Come on, bend down.", "So you can break my nose?");
  ydDuelLine38("mob.goblin", 12, "To mój pierwszy dzień.", "Mój też. Co teraz?", "It’s my first day.", "Mine too. Now what?");
  ydDuelLine38("mob.goblin", 13, "Daj się chociaż raz trafić.", "Właśnie ci się udało.", "Let me get one hit in.", "You just did.");
  ydDuelLine38("mob.goblin", 14, "No i co? Mały jestem?", "Teraz cię widzę, spokojnie.", "Still think I’m small?", "I see you now, all right?");
  ydDuelLine38("mob.goblin", 15, "Zaraz wejdę ci na plecy.", "Spróbuj, to się przewrócę.", "I’ll climb on your back.", "Try it and I’ll fall over.");
  ydDuelLine38("mob.goblin", 16, "A można gryźć?", "Kto tu ustala zasady?!", "Is biting allowed?", "Who makes the rules here?!");
  ydDuelLine38("mob.goblin", 17, "Mam jeszcze jeden nóż.", "Gdzie ty je wszystkie trzymasz?", "I’ve got another knife.", "Where do you keep them all?");
  ydDuelLine38("mob.goblin", 18, "Daj mi wygrać. Patrzą.", "To czemu nikt ci nie pomaga?", "Let me win. They’re watching.", "Why won’t they help you?");
  ydDuelLine38("mob.goblin", 19, "Po co ci taki wielki plecak?", "Zmieścisz się. Chcesz?", "Why such a big pack?", "You’d fit. Want a ride?");
  ydDuelLine38("mob.goblin", 20, "Spójrz pod nogi.", "Tym razem cię widzę.", "Look down.", "I can see you this time.");
  ydDuelLine38("mob.goblin", 21, "Nie krzycz, bo mnie zwolnią.", "To wyciągnij ten nóż!", "Don’t yell, they’ll sack me.", "Then pull the knife out!");
  ydDuelLine38("mob.goblin", 22, "Zawsze celuj w kolana.", "To rada dla mnie?", "Always aim for the knees.", "Is that advice for me?");
  ydDuelLine38("mob.goblin", 23, "Au, ucho!", "Drugie też odstaje.", "Ow, my ear!", "The other one sticks out too.");
  ydDuelLine38("mob.goblin", 24, "Tu się kończy mój patrol.", "To się ładnie pożegnajmy.", "My patrol ends here.", "Let’s part on good terms.");
  ydDuelLine38("mob.goblin", 25, "Podoba ci się mój nóż?", "Z daleka bardziej.", "Like my knife?", "Better from a distance.");
  ydDuelLine38("mob.goblin", 26, "Mogę cię potem przeszukać?", "Zależy, kto będzie leżał.", "Can I search you afterwards?", "Depends who’s still standing.");
  ydDuelLine38("mob.goblin", 27, "Nie ruszaj kieszeni!", "Co tam piszczy?", "Leave my pockets alone!", "What’s squeaking in there?");
  ydDuelLine38("mob.goblin", 28, "Głowa niżej. Jeszcze…", "Przestań przymierzać!", "Head lower. A little more…", "Stop lining up the shot!");
  ydDuelLine38("mob.goblin", 29, "Jak zginę, powiedz, że było blisko.", "Przecież jest blisko.", "If I die, tell them it was close.", "It is close.");
  ydDuelLine38("mob.goblin", 30, "Nie wchodź mi na teren.", "Dokąd sięga?", "Stay off my turf.", "Where does it end?");

  ydDuelLine38("mob.bridgetroll", 7, "Ile osób przechodzi?", "Na razie żadna.", "How many crossing?", "None so far.");
  ydDuelLine38("mob.bridgetroll", 8, "Gdzie masz bilet?", "W tamtej ręce. Patrz!", "Where’s your ticket?", "Other hand. Look!");
  ydDuelLine38("mob.bridgetroll", 9, "Wczoraj było taniej.", "Wczoraj mnie tu nie było.", "It was cheaper yesterday.", "I wasn’t here yesterday.");
  ydDuelLine38("mob.bridgetroll", 10, "Mam wydać resztę?", "Najpierw puść mi rękę.", "Want your change?", "Let go of my hand first.");
  ydDuelLine38("mob.bridgetroll", 11, "Most zamknięty.", "To którędy objazd?", "Bridge is closed.", "Where’s the detour?");
  ydDuelLine38("mob.bridgetroll", 12, "Wiesz, ile kosztuje kamień?", "Zabierz mi go ze stopy!", "Know what stone costs?", "Get it off my foot!");
  ydDuelLine38("mob.bridgetroll", 13, "Za broń osobno.", "A jak ci ją tu zostawię?", "Weapons cost extra.", "What if I leave it with you?");
  ydDuelLine38("mob.bridgetroll", 14, "Nie przepuszczam uzbrojonych.", "A rozbrojeni wracają?", "No armed travellers.", "Do the unarmed ones return?");
  ydDuelLine38("mob.bridgetroll", 15, "Znowu ktoś bez biletu.", "Gdzie tu jest kasa?", "Another fare dodger.", "Where’s the ticket office?");
  ydDuelLine38("mob.bridgetroll", 16, "Po co się tak spieszyć?", "Zaraz mi złamiesz żebra!", "What’s the hurry?", "You’re about to break my ribs!");
  ydDuelLine38("mob.bridgetroll", 17, "W prawo, pod ręką.", "Tam jest pięść!", "To the right, under my arm.", "There’s a fist there!");
  ydDuelLine38("mob.bridgetroll", 18, "Od ściany do ściany. Moje.", "To przejdę po tobie.", "Wall to wall. Mine.", "Then I’ll go over you.");
  ydDuelLine38("mob.bridgetroll", 19, "Za każdego liczę osobno.", "Ile za pół człowieka?", "I charge by the head.", "How much for half a person?");
  ydDuelLine38("mob.bridgetroll", 20, "Nie przyjmuję obietnic.", "A list od gildii?", "No promises accepted.", "How about a guild letter?");
  ydDuelLine38("mob.bridgetroll", 21, "Nie zejdę z drogi.", "Wystarczy, że wciągniesz brzuch.", "I won’t step aside.", "Just tuck your belly in.");
  ydDuelLine38("mob.bridgetroll", 22, "Masz drobne?", "Za chwilę będę mieć.", "Got any small change?", "I will in a moment.");
  ydDuelLine38("mob.bridgetroll", 23, "Tyle hałasu o parę monet.", "To opuść cenę!", "All this fuss over a few coins.", "Lower the price then!");
  ydDuelLine38("mob.bridgetroll", 24, "Co wieziesz?", "Na własnych plecach?!", "What’s your cargo?", "On my back?!");
  ydDuelLine38("mob.bridgetroll", 25, "Tu już jest druga strona.", "Czyli mogę iść?", "This is the far side.", "So I can go?");
  ydDuelLine38("mob.bridgetroll", 26, "Pod mostem też pilnuję.", "Właśnie tam cię poślę.", "I guard underneath too.", "That’s where I’ll send you.");
  ydDuelLine38("mob.bridgetroll", 27, "Zaraz spadniesz!", "W co?!", "You’re going to fall!", "Into what?!");
  ydDuelLine38("mob.bridgetroll", 28, "Nie wolno biegać!", "To mnie nie goń!", "No running!", "Then stop chasing me!");
  ydDuelLine38("mob.bridgetroll", 29, "Wszystko trzeba po was naprawiać.", "Kto zaczął rzucać kamieniami?", "I fix everything you break.", "Who started throwing rocks?");
  ydDuelLine38("mob.bridgetroll", 30, "Za powrót płaci się z góry.", "Ale powrót gwarantujesz?", "Pay the return fare now.", "Do you guarantee the return?");

  ydDuelLine38("mob.spider", 7, "Tego węzła nie rozwiążesz.", "Dlatego tnę.", "You won’t undo that knot.", "That’s why I’m cutting it.");
  ydDuelLine38("mob.spider", 8, "Nie ciągnij, bo spadnę!", "Właśnie na to liczę.", "Stop pulling, I’ll fall!", "That’s the idea.");
  ydDuelLine38("mob.spider", 9, "Tyle pracy w jedną noc…", "Oplotę cię tym z powrotem.", "A whole night’s work…", "I’ll wrap it round you instead.");
  ydDuelLine38("mob.spider", 10, "Patrz, gdzie stawiasz nogi.", "Które z nich są moje?!", "Watch your feet.", "Which ones are mine?!");
  ydDuelLine38("mob.spider", 11, "Przytrzymaj koniec.", "Ej, to się klei!", "Hold the end.", "Hey, that’s sticky!");
  ydDuelLine38("mob.spider", 12, "Oddychaj spokojnie.", "Poluzuj trochę przy szyi.", "Breathe slowly.", "Loosen it around my neck.");
  ydDuelLine38("mob.spider", 13, "Tylko jedno ukłucie.", "Widzę dwa kły.", "Just one little prick.", "I see two fangs.");
  ydDuelLine38("mob.spider", 14, "Słabo się trzymasz.", "Zaraz zabiorę cię ze sobą.", "Losing your grip?", "You’re coming down with me.");

  ydDuelLine38("mob.ghost", 7, "Przez ciebie pamiętam.", "Co takiego?", "You make me remember.", "Remember what?");
  ydDuelLine38("mob.ghost", 8, "Nie mam już ciała.", "To czemu czuję twoją dłoń?", "I have no body left.", "Then why can I feel your hand?");
  ydDuelLine38("mob.ghost", 9, "Nie zostawiaj mnie tu.", "Pokaż mi drogę, to pójdziemy razem.", "Don’t leave me here.", "Show me the way and we’ll go together.");
  ydDuelLine38("mob.ghost", 10, "To było moje miejsce.", "Już schodzę!", "That was my spot.", "I’m moving!");
  ydDuelLine38("mob.ghost", 11, "Słyszysz kroki?", "To chyba moje.", "Hear footsteps?", "Probably mine.");
  ydDuelLine38("mob.ghost", 12, "Nie uciekaj przez ścianę.", "Przecież nie mogę!", "Don’t flee through the wall.", "I can’t!");
  ydDuelLine38("mob.ghost", 13, "Mów dalej. Lubię ten głos.", "Aż mi przechodzą ciarki.", "Keep talking. I like your voice.", "You’re giving me chills.");
  ydDuelLine38("mob.ghost", 14, "Cios prosto w serce.", "Masz je jeszcze?", "Right through the heart.", "Do you still have one?");

  ydDuelLine38("mob.hound", 7, "Hau! Wrrr…", "Tak, tak, to twój teren.", "Woof! Grrr…", "Yes, yes, it’s your territory.");
  ydDuelLine38("mob.hound", 8, "Hau! Hau! Hau!", "Daję słowo, nie mam już kiełbasy!", "Woof! Woof! Woof!", "I swear I’m out of sausage!");
  ydDuelLine38("mob.hound", 9, "Wrr…", "Pokaż, co masz w pysku.", "Rrrrr…", "Show me what’s in your mouth.");
  ydDuelLine38("mob.hound", 10, "Hau! Grrr…", "Nie, ten but zostaje.", "Bark! Grrr…", "No, I’m keeping this boot.");
  ydDuelLine38("mob.hound", 11, "Auuu!", "O nie, teraz usłyszą.", "Awooo!", "Oh no, they’ll hear us.");
  ydDuelLine38("mob.hound", 12, "Wrr… chaps!", "Dobry pies! Zły pomysł!", "Grrr… chomp!", "Good dog! Bad idea!");

  ydDuelLine38("event.alone", 1, "Gdzie reszta?", "Tu gdzieś… byli.", "Where’s the rest?", "They were… right here.");
  ydDuelLine38("event.alone", 2, "Nikt cię tu nie słyszy.", "To czemu szepczesz?", "No one can hear you here.", "Why are you whispering then?");
  ydDuelLine38("event.alone", 3, "Teraz tylko ty i ja.", "Tak mi wygodniej.", "Just the two of us.", "I prefer it that way.");
  ydDuelLine38("event.alone", 4, "Nikt ci nie pomoże.", "Jeszcze ktoś może przyjść.", "No help coming.", "Someone might still come.");
  ydDuelLine38("event.alone", 5, "Czemu idziesz bez obstawy?", "Też się nad tym zastanawiam.", "Why walk without a guard?", "I’ve been wondering that.");
  ydDuelLine38("event.alone", 6, "Liczyć cię jako całą wyprawę?", "Na razie tak.", "Do you count as the whole party?", "For now.");

  ydDuelLine38("event.fresh", 1, "Ani draśnięcia?", "Nie narzekam.", "Not a scratch?", "No complaints here.");
  ydDuelLine38("event.fresh", 2, "Zaraz poleci pierwsza krew.", "Jeszcze nie wiesz czyja.", "First blood any moment.", "You don’t know whose.");
  ydDuelLine38("event.fresh", 3, "Tak ci się spieszy do walki?", "Póki mam siłę.", "So eager to fight?", "While I have the strength.");
  ydDuelLine38("event.fresh", 4, "Czekaj, poprawię chwyt.", "Ja zacznę.", "Let me fix my grip.", "I’ll start.");
  ydDuelLine38("event.fresh", 5, "Ciekawe, kto pierwszy krzyknie.", "Zaraz usłyszysz.", "Wonder who’ll scream first.", "You’ll hear soon enough.");
  ydDuelLine38("event.fresh", 6, "Na co czekasz?", "Na twój błąd.", "What are you waiting for?", "A mistake.");

  ydDuelLine38("event.crowd", 1, "Trochę tu ciasno!", "To się przesuń!", "Getting crowded here!", "Move over then!");
  ydDuelLine38("event.crowd", 2, "Kto mnie popchnął?!", "Nie wiem, mnie też!", "Who pushed me?!", "No idea, they got me too!");
  ydDuelLine38("event.crowd", 3, "Nie zasłaniaj się innymi.", "Próbuję się przecisnąć!", "Stop hiding behind the others.", "I’m trying to squeeze past!");
  ydDuelLine38("event.crowd", 4, "Co za tłum…", "Jeszcze się wszyscy zmieścimy.", "What a crowd…", "We can all fit.");
  ydDuelLine38("event.crowd", 5, "Uwaga, z boku!", "Prawie się nabieram.", "Watch your side!", "I almost trusted you.");
  ydDuelLine38("event.crowd", 6, "Gdzie się podziewasz?", "Tu, przed tobą!", "Where did you go?", "Right in front of you!");
