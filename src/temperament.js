  // Situational affinities change priorities, never the chance of rolling a
  // personality. The character keeps their full identity when pressure changes.
  const ydTraitsMore38={},ydWantsMore38={};
  function ydDisposition38(id,m,f,en,usual,under,test,agree,defy,play){
    HERO_TRAITS[id]={name:L([m,f],[en,en]),w:1,en:{name:[en,en]}};
    ydTraitsMore38[id]={usual,under,test,accord:[agree,defy,play]};
  }
  const ydWeary38=h=>h.winded||h.mood?.fatigue>36;
  const ydCross38=h=>h.mood?.anger>18;
  const ydScared38=h=>h.fleeing||h.fear>.45*h.courage||h.watch38?.ran;
  const ydPleased38=h=>h.mood?.pride>16;
  const ydHurt38=h=>h.hp<h.max*.72;
  const ydRich38=h=>h.gold>1||h.loot>0||h.fame>=3;
  const ydAlone38=h=>h.alone||h.lost||!!h.den&&!Object.keys(h.den.links).length;
  const ydThreat38=h=>h.state==='fight'||!!h.foe||h.watch38?.active;
  ydDisposition38('reckless','lekkomyślny','lekkomyślna','reckless','hothead','brave',ydHurt38,1,1.3,1.4);
  ydDisposition38('patient','cierpliwy','cierpliwa','patient','careful','loyal',ydWeary38,1.7,.5,.9);
  ydDisposition38('jealous','zazdrosny','zazdrosna','jealous','vain','spiteful',ydCross38,.8,2,.8);
  ydDisposition38('generous','hojny','hojna','generous','caring','sentimental',ydRich38,2.4,.4,.7);
  ydDisposition38('stoic','stoicki','stoicka','stoic','careful','brave',ydScared38,1.1,.7,.5);
  ydDisposition38('showoff','popisowy','popisowa','showy','dramatic','vain',ydPleased38,.8,.9,2.3);
  ydDisposition38('weary','zgryźliwy','zgryźliwa','irritable','lazy','spiteful',ydWeary38,.5,1.7,1.3);
  ydDisposition38('sceptic','sceptyczny','sceptyczna','sceptical','careful','curious',ydScared38,.8,1.2,1.2);
  ydDisposition38('sly','przebiegły','przebiegła','sly','greedy','careful',ydThreat38,.6,1.5,1.1);
  ydDisposition38('ideal','idealistyczny','idealistyczna','idealistic','loyal','dramatic',ydCross38,1.8,.9,.8);
  ydDisposition38('melancholy','melancholijny','melancholijna','melancholic','sentimental','tearful',ydAlone38,1.3,.8,.4);
  ydDisposition38('restless','niespokojny','niespokojna','restless','curious','coward',ydAlone38,.8,1,1.6);
  ydDisposition38('stubborn','uparty','uparta','stubborn','proud','hothead',ydHurt38,.6,1.9,.7);
  ydDisposition38('masked','skryty','skryta','secretive','careful','greedy',ydRich38,.7,1.3,.6);
  ydDisposition38('hopeful','pogodny','pogodna','optimistic','brave','caring',ydHurt38,1.6,.4,1.9);
  ydDisposition38('suspicious','podejrzliwy','podejrzliwa','suspicious','superstitious','spiteful',ydScared38,.5,2,.6);
  ydDisposition38('peacemaker','pojednawczy','pojednawcza','conciliatory','caring','loyal',ydCross38,2.6,.3,1.1);
  ydDisposition38('gambler','ryzykant','ryzykantka','daredevil','greedy','brave',ydRich38,.9,1,2.3);
  ydDisposition38('gloomy','pesymistyczny','pesymistyczna','pessimistic','coward','tearful',ydHurt38,.7,1.1,.6);
  ydDisposition38('frugal','oszczędny','oszczędna','frugal','careful','lazy',ydRich38,.9,1.4,.8);
  ydDisposition38('strict','surowy','surowa','strict','loyal','proud',ydThreat38,1.3,1.2,.25);
  ydDisposition38('sarcastic','sarkastyczny','sarkastyczna','sarcastic','spiteful','dramatic',ydPleased38,.6,1.4,2.6);
  ydDisposition38('daydreamer','rozmarzony','rozmarzona','dreamy','sentimental','curious',ydAlone38,1.1,.6,1.7);
  ydDisposition38('gullible','łatwowierny','łatwowierna','gullible','curious','superstitious',ydScared38,2,.4,1.4);
  ydDisposition38('dutiful','obowiązkowy','obowiązkowa','dutiful','loyal','careful',ydWeary38,1.9,.7,.4);
  ydDisposition38('boisterous','hałaśliwy','hałaśliwa','boisterous','dramatic','hothead',ydThreat38,1,1.2,2);
  ydDisposition38('timid','nieśmiały','nieśmiała','shy','coward','sentimental',ydPleased38,1.5,.4,.6);
  ydDisposition38('vengeful','mściwy','mściwa','vindictive','proud','spiteful',ydHurt38,.7,2.5,.6);
  ydDisposition38('inquisitive','dociekliwy','dociekliwa','inquisitive','curious','careful',ydThreat38,1.2,.9,1.3);
  ydDisposition38('tender','łagodny','łagodna','gentle','caring','tearful',ydScared38,2.3,.25,.6);
  ydDisposition38('moody','kapryśny','kapryśna','fickle','vain','lazy',ydCross38,.75,1.5,1.6);
  ydDisposition38('daring','zuchwały','zuchwała','audacious','brave','proud',ydPleased38,.95,1.55,1.45);
  function ydNature38(a){
    const t=ydTraitsMore38[a?.trait];
    return t?(t.test(a)?t.under:t.usual):a?.trait;
  }
  function ydLonging38(id,pl,en,first,next,test){
    ydWishes38[id]=L(pl,en);ydWantsMore38[id]={first,next,test};
  }
  ydLonging38('portrait','własny portret','a portrait','fame','praise',ydPleased38);
  ydLonging38('tea','gorąca herbata','a hot tea','meal','peace',ydWeary38);
  ydLonging38('library','zakazana księga','a forbidden book','secret','safety',ydScared38);
  ydLonging38('inheritance','spadek','an inheritance','treasure','home',ydRich38);
  ydLonging38('song','pieśń o sobie','a personal ballad','glory','story',ydPleased38);
  ydLonging38('pardon','przebaczenie','forgiveness','friend','peace',ydCross38);
  ydLonging38('medal','odznaczenie','a medal','praise','glory',ydThreat38);
  ydLonging38('sleep','ciepłe łóżko','a warm bed','peace','home',ydWeary38);
  ydLonging38('pet','oswojony szczur','a pet rat','friend','secret',ydAlone38);
  ydLonging38('feast','uczta z przyjaciółmi','a feast with friends','meal','friend',ydRich38);
  ydLonging38('retire','emerytura','retirement','treasure','peace',ydHurt38);
  ydLonging38('alibi','wiarygodne alibi','a watertight alibi','story','safety',ydThreat38);
  ydLonging38('justice','sprawiedliwość','justice','revenge','friend',ydHurt38);
  ydLonging38('record','pobicie rekordu','a new record','glory','revenge',ydCross38);
  ydLonging38('shelter','własny kąt','a place of one’s own','safety','treasure',ydAlone38);
  ydLonging38('map','pełna mapa','a complete map','secret','home',ydWeary38);
  ydLonging38('family','odnalezienie rodziny','a family reunion','home','friend',ydAlone38);
  ydLonging38('luck','szczęśliwy traf','a lucky break','treasure','safety',ydHurt38);
  ydLonging38('applause','owacja','a standing ovation','praise','fame',ydPleased38);
  ydLonging38('mentor','prawdziwy mistrz','a true mentor','friend','glory',ydThreat38);
  ydLonging38('escape','wolność','freedom','home','revenge',ydCross38);
  ydLonging38('recipe','tajny przepis','a secret recipe','meal','secret',ydRich38);
  ydLonging38('mystery','rozwiązanie zagadki','an answer to a riddle','story','secret',ydAlone38);
  ydLonging38('truce','rozejm','a truce','peace','safety',ydThreat38);
  function ydMotive38(a){
    const w=ydWantsMore38[a?.wish];return w?(w.test(a)?w.next:w.first):a?.wish;
  }
  function ydTemperWeights38(b,w){
    const t=ydTraitsMore38[b?.trait],v=ydMotive38(b);
    const factors=[['friend','praise','safety'].includes(v)?1.5:1,v==='revenge'?1.9:1,['story','fame'].includes(v)?1.7:1];
    return w.map((x,i)=>x*(t?.accord[i]??1)*(factors[i]??1));
  }
  function ydHabitMore38(pl,en,open,reply){
    ydHabits38.push(L(pl,en));ydHabitLines38(open,reply);
  }
  ydHabitMore38('nadaje imiona drzwiom','names doors','To są drzwi zwane Arturem.|Artur nie chce puścić.|Zapukam uprzejmie.|Chce myta?|Zaraz padnie Artur.|Pociągnij, panie Arturze!',
    'This door is called Arthur.|Arthur won’t let us through.|I’ll knock politely.|Does he want a toll?|Down goes Arthur.|Pull, Sir Arthur!');
  ydHabitMore38('poleruje monety','polishes coins','Polerujemy drobne?|Masz szmatkę do monet?|Oddam ci skrawek peleryny.|Za jeden błyszczący grosz.|Zetrzesz nominał.|Widzę swoją łysinę!',
    'Let’s shine our coins.|Got a polishing rag?|Take the hem of my cape.|For a shiny penny.|You’ll rub off the value.|I can see my bald spot!');
  ydHabitMore38('puka na szczęście','knocks for luck','Puknij trzy razy.|Trzy stuknięcia. Pomożesz?|Dwa ty, jedno ja.|Kto liczy odsetki?|Masz łeb z drewna. Pukaj.|Odpukali cztery.',
    'Knock three times.|Three taps. Help me?|Two for you, one for me.|With interest?|Use that wooden head.|It knocked back four.');
  ydHabitMore38('zbiera korki','collects corks','Korki do lewej kieszeni.|Masz korek z mikstury?|Zachowam kolejny.|Płacisz od sztuki?|Zatkaj sobie uszy.|Właśnie połykam.',
    'Corks go in my left pocket.|Spare potion cork?|I’ll save the next one.|How much per cork?|Plug your ears.|I’m swallowing it now.');
  ydHabitMore38('głaszcze kamienie','pets rocks','Ten kamyk lubi głaskanie.|Też pogłaszczesz?|Za uszkiem?|To kosztuje.|Nie przyzwyczajaj go.|Mruczy. Albo to gruz.',
    'This pebble loves a pat.|Give it a scratch?|Behind its ear?|That’ll cost you.|Don’t spoil it.|Purring. Or a landslide.');
  ydHabitMore38('odwraca mapę','reads maps upside down','Odwróć mapę.|Północ była na dole?|Już. Teraz widzę.|Druga strona dodatkowo.|Nic dziwnego, że błądzimy.|O, drugi sufit.',
    'Turn the map over.|North at the bottom, yes?|I see it now.|Other side costs extra.|That explains the detour.|Look, a second ceiling.');
  ydHabitMore38('liczy oddechy','counts breaths','Na cztery wydech.|Oddychasz do rytmu?|Ja na dwa, ty na cztery.|Płacę też za powietrze?|Przestań liczyć za mnie.|A kiedy wdech?',
    'Exhale on four.|Breathing in time?|Two for me, four for you.|Do we pay for air too?|Stop counting mine.|When do we breathe in?');
  ydHabitMore38('miewa czkawkę','gets hiccups','Znowu czka… hik!|Wystrasz mnie na czkawkę.|Buu! Lepiej?|Za straszenie jest dopłata.|Zatrzymaj oddech na rok.|Hik! O nie.',
    'Here come the hic… hic!|Scare my hiccups away?|Boo! Better?|Scares cost extra.|Hold your breath for a year.|Hic! Oh no.');
  ydHabitMore38('szuka tajnych klamek','tests handles','Pociągnij za tę klamkę.|Widzisz tu ukrytą klamkę?|Sprawdzę niżej.|Dzielimy znalezisko.|To mój łokieć.|Wyszła ze ścianą.',
    'Try this handle.|See a secret handle?|I’ll check lower down.|Split the proceeds.|That’s my elbow.|The wall came with it.');
  ydHabitMore38('salutuje pochodniom','salutes torches','Ukłoń się przy pochodni.|Oddasz ogniowi cześć?|Tak jak ty?|Co mi to da?|Nie mamy na to czasu.|Właśnie przygasła.',
    'Attention for the flame!|Salute the light?|Helms off.|What’s the pay?|Put yourself out.|It saluted back.');
  ydHabitMore38('liczy cegły','counts bricks','Brakuje jednej cegły.|Też widzisz tę lukę?|Zaznaczę na mapie.|Sprzedamy jako okno.|W głowie masz większą.|Zajrzyj z drugiej strony.',
    'One brick missing.|See the gap?|I’ll mark it.|Sell it as a window.|Your head has a bigger one.|Check the other side.');
  ydHabitMore38('wróży z okruchów','reads crumbs','Okruchy mówią, że skręcimy.|Wróżymy z chleba?|Dorzucę piętkę.|Chcę swoją dolę.|Głodna ta przepowiednia.|Przyszłość mi chrupie.',
    'Crumbs say we turn here.|A bread reading?|I’ll add the crust.|I want my share.|Hungry prophecy.|My future is crunchy.');
  ydHabitMore38('szuka przeciągu','follows draughts','Czuję przeciąg.|Skąd tak wieje?|Chodź, sprawdzimy.|Może tam jest skarbiec?|To pewnie nic.|Patrz na płomień.',
    'I feel a draught.|Which way is the wind blowing?|Follow me. Got it.|Let’s rent a windmill.|Close your mouth.|My shoelace is waving.');
  ydHabitMore38('zbiera kurz','collects dust','Świetny kurz do słoika.|Pozwolisz zetrzeć kurz?|Zacznij od moich butów.|Za uncję srebra.|Sprzątasz na zlecenie?|To był mój obiad.',
    'Prime dust for my jar.|Can I dust you off?|Start with my boots.|An ounce of silver.|Working for the cleaners?|That was my lunch.');
  ydHabitMore38('przedstawia własny cień','introduces a shadow','Poznaj mój cień.|Widzisz mojego kompana?|Miło poznać.|Też chce udział?|Wolę jego.|Czemu ma rogi?',
    'Meet my shadow.|See my companion?|Charmed.|Does he get a share?|I prefer him.|Why the horns?');
  ydHabitMore38('próbuje śpiewać basem','tries a deep voice','Mam już głos jak dzwon.|Brzmię dostojnie?|Ćwiczmy razem.|Daj na zatyczki.|Jak pęknięty nocnik.|Zadrżało mi kolano.',
    'Hear my mighty bass.|Do I sound dignified?|Let’s practise.|Pay for earplugs.|Like a split chamber pot.|My knee just shook.');
  ydHabitMore38('kłóci się z butami','argues with boots','Lewy but się buntuje.|Dogadasz się z butem?|Znam się na skórze.|Za parę groszy.|Zdejmij i zostaw.|Prawy żąda adwokata.',
    'My left boot is rebelling.|Can you talk to my boot?|I speak leather.|For a pair of pennies.|Leave it behind.|The right wants a lawyer.');
  ydHabitMore38('znakuje drogę nitką','leaves a thread','Trzymaj koniec nitki.|Mamy jeszcze nić?|Mam, nie puszczę.|Za metr płacisz ty.|Właśnie się urwała.|Kto pruł mój sweter?',
    'Hold the end of the thread.|Any thread left?|Got it. Holding tight.|You pay by the yard.|Just snapped.|Who unravelled my jumper?');
  ydHabitMore38('liczy pająkom nogi','counts spider legs','Osiem nóg. Ile par?|Pająki mają kolana?|Sprawdzę z daleka.|Płacimy od nogi?|Zapytaj osobiście.|Wszystkie w moją stronę.',
    'Eight legs. How many pairs?|Do spiders have knees?|I’ll check from here.|Do we pay per leg?|Ask one in person.|All pointing at me.');
  ydHabitMore38('daje napiwki pułapkom','tips traps','Zostaw coś dla kolców.|Napiwek za obsługę?|Masz drobne.|Tylko za pokwitowaniem.|Mają już moją krew.|Dorzucę skarpetkę.',
    'Tip the spikes.|A little something for service?|Here’s some change.|Only with a receipt.|They have my blood.|I’ll throw in a sock.');
  ydHabitMore38('szyje kieszenie','sews pockets','Przyszyć ci kieszeń?|Gdzie zmieści się kieszeń?|Na ramieniu. Dzięki.|Zostaw tam zaliczkę.|Nie zbliżaj się z igłą.|W drugiej kieszeni.',
    'Need a pocket sewn on?|Room for a pocket?|On my shoulder. Thanks.|Leave a deposit inside.|Keep that needle away.|Inside my other pocket.');
  ydHabitMore38('mówi do płomieni','talks to flames','Ogień pyta o imię.|Co mam powiedzieć ogniowi?|Powiedz, że jesteśmy razem.|Najpierw cena drewna.|Zdmuchnę rozmówcę.|Powiedz mu coś ciepłego.',
    'The fire wants a name.|What do I tell the flame?|Say we’re together.|Get a price for wood.|I’ll blow your friend out.|Something heartwarming.');
  ydHabitMore38('robi zielnik','presses leaves','Przytrzymasz mój zielnik?|Włożymy tu ten listek?|Mam kawałek papieru.|Chcę połowę zbioru.|Wyrzuć te chwasty.|To szczypior.',
    'Hold my herb book?|Can we press this leaf?|I’ve got some paper.|Half the harvest is mine.|Chuck those weeds.|That’s a chive.');
  ydHabitMore38('chowa okruszki','saves crumbs','Okruszek na czarną godzinę.|Potrzymasz ten okruszek?|Mam na niego pudełko.|Ile waży w złocie?|Oddaj go szczurom.|Muszę go najpierw znaleźć.',
    'A crumb for a rainy day.|Mind this crumb?|Got a box for it.|Worth its weight in gold?|Give it to the rats.|First I have to find it.');
  ydHabitMore38('przeprasza podłogę','apologises to floors','Podłogo, wybacz ciężar.|Też przeprosisz posadzkę?|Od nas obojga.|Nie płacę za rysy.|Jeszcze ją pocałuj.|Wybaczyła. Skrzypnęła.',
    'Sorry about the weight, floor.|Will you apologise too?|On behalf of us both.|I won’t pay for scratches.|Kiss it while you’re there.|It creaked forgiveness.');
  ydHabitMore38('sprawdza węzły','checks knots','Daj sprawdzić węzeł.|Ta pętla jest pewna?|Zawiążmy razem.|Dopłata za drugą pętlę.|To nie twoja lina.|A jak to zdjąć?',
    'Let me check the knot.|Is that loop safe?|Tie it with me.|Second loop costs extra.|Leave my rope alone.|How do I get out?');
  ydHabitMore38('rysuje kredą wąsy','draws chalk moustaches','Dorysuję tu wąsy.|Masz kredę na wąsy?|Dorysuję brwi.|Tylko za pozowanie.|Zetrzyj to z mojej zbroi.|Teraz wygląda jak wójt.',
    'I’ll add a moustache.|Chalk for a moustache?|Let me add eyebrows.|Pay the model first.|Get that off my armour.|Looks like the mayor now.');
  ydHabitMore38('prowadzi spis win','keeps a list of sins','Dopisuję małą przewinę.|Zgłaszasz coś do spisu win?|Dopisz mi połowę.|Sprzedam ci cudze.|Zacznij nowy tom.|Dział ciast czy kłamstw?',
    'One small sin for the list.|Anything to confess?|Put half on me.|I can sell you someone else’s.|Start a new volume.|Pastries or lies?');
  ydHabitMore38('szuka czterolistnej koniczyny','hunts for clovers','Ile listków ma ta kępka?|Znajdziemy cztery listki?|Sprawdzę tamtą stronę.|Szczęście na sprzedaż?|W lochu? Powodzenia.|Sklejmy dwie pary.',
    'How many leaves on that one?|Think we’ll find four leaves?|I’ll search over there.|Selling luck?|In a dungeon? Good luck.|Glue two pairs together.');
  ydHabitMore38('rozdaje tytuły','bestows titles','Mianuję cię marszałkiem.|Chcesz szlachetny tytuł?|Wspólnie ku chwale!|Jest z tego pensja?|Zatrzymaj go sobie.|Marszałek od zamiatania?',
    'I appoint you marshal.|Fancy a noble title?|Together to glory!|Does it come with a salary?|Keep it.|Marshal of the broom?');
  ydHabitMore38('obwąchuje zamki','sniffs locks','Zamek pachnie miedzią.|Powąchasz ten zamek?|Trzymaj, ja sprawdzę.|Za próbkę miedzi.|Nie liż go znowu.|Mnie pachnie kluczem.',
    'The lock smells of copper.|Sniff this lock?|Hold it steady for me.|For a copper sample.|Don’t lick it again.|Smells like a key to me.');
  ydHabitMore38('przesuwa przecinki w umowach','edits contracts','Tu brakuje przecinka.|Poprawimy zapis o łupie?|Dyktuj, zapiszę.|Po słowie „milion”?|Podpis już złożony.|Zrobiło się pięć zer.',
    'Missing a comma here.|Shall we amend the loot clause?|Dictate it to me.|After the word million?|Too late. Signed.|Where did five zeros come from?');
  ydHabitMore38('zbiera pióra','collects feathers','Które piórko ładniejsze?|Potrzymasz moje piórka?|Po jednym na hełm.|To z kaczki za grosz.|Masz już cały kurnik.|Kichnę i odlecą.',
    'Which feather looks best?|Hold these feathers?|One for each helm.|A penny for the duck one.|You’ve got a whole henhouse.|One sneeze and they’re gone.');
  ydHabitMore38('wymyśla hasła','invents passwords','Dziś hasło to rabarbar.|Zapamiętasz rabarbar?|Odzew to kompot.|Z cukrem drożej.|Odmawiam. Brzmi głupio.|Rabar… bar? Gdzie bar?',
    'Password today is rhubarb.|Can you remember rhubarb?|Answer with custard.|Sugar costs extra.|I refuse to say it.|Rhu… bar? Where’s the bar?');
  ydHabitMore38('szepcze do talizmanu','whispers to charms','Talizman mówi, że zdążymy.|Ufasz temu amuletowi?|Zdaję się na was.|Gwarancja na piśmie?|Rzuć nim i uciekaj.|On już chce do domu.',
    'My charm says we have time.|Trust this amulet?|I’ll trust you both.|Written guarantee?|Throw it and run.|It wants to go home.');
  ydHabitMore38('liczy zgubione włosy','counts lost hairs','Kolejny włos na ziemi.|To mój włos czy twój?|Zachowam na pamiątkę.|Odliczę od czynszu.|Masz gorsze problemy.|To wąs szczura.',
    'Another hair on the floor.|Your hair or mine?|I’ll keep it safe.|Deduct it from the rent.|You have bigger problems.|It’s a whisker.');
  ydHabitMore38('nosi zapasowe sznurowadło','carries spare laces','Mam zapasową sznurówkę.|Przyda ci się sznurówka?|Zwiążemy nasze torby.|Tylko z butem w cenie.|Zwiąż sobie ręce.|Idealna na pas.',
    'I have a spare lace.|Need a shoelace?|Let’s tie our bags together.|Only if shoes are included.|Tie your hands with it.|Perfect belt.');
  ydHabitMore38('porównuje odciski','compares footprints','To mój ślad czy bestii?|Pokaż podeszwę do porównania.|Idziemy po śladzie.|Tropię za pieniądze.|Szukaj własnego tropu.|Nosicie ten sam rozmiar.',
    'My track or a beast’s?|Let’s compare soles.|We can follow it.|Tracking isn’t free.|Find your own track.|You wear the same size.');
  ydHabitMore38('układa kamienie w wieże','stacks pebbles','Jeszcze piętro wieży.|Podasz płaski kamyk?|Przytrzymam podstawę.|Wynajmuję parter.|Przewrócę to.|Potrzebujesz pozwolenia.',
    'One more storey.|Pass a flat pebble?|I’ll steady the base.|I’m renting the ground floor.|I’ll knock it over.|You’ll need a permit.');
  ydHabitMore38('liczy dni do świąt','counts days to holidays','Już niedługo święta!|Ile dni do świąt?|Zrobimy je dziś.|Kto kupuje prezenty?|Znowu zaczynasz?|Tu nawet nie ma wtorku.',
    'Nearly the holidays!|How long until the holidays?|Let’s celebrate today.|Who buys the gifts?|Here we go again.|We don’t even have Tuesdays.');
  ydHabitMore38('prowadzi próby chóru','rehearses a choir','Oddech i razem!|Weźmiesz drugi głos?|Ty zacznij, ja wejdę.|Za udział w koncertach.|Zamilcz na zawsze.|Mam tylko jeden.',
    'Breathe and sing!|Will you take second voice?|You start. I’ll join.|For a cut of the tour.|Silence. Forever.|I only have one.');
  ydHabitMore38('szuka idealnego kija','seeks the perfect stick','Idealny kij! Widzisz?|Potrzymasz ten patyk?|Zrobię ci uchwyt.|Ile za drewno?|Zwykła drzazga.|Nada się na berło.',
    'Perfect stick! See?|Hold this twig?|I’ll make a handle.|What’s timber worth?|Just a splinter.|Fine sceptre, though.');
  ydHabitMore38('wstaje lewą nogą','starts on the left foot','Ruszaj lewą nogą.|Którą nogą zaczynamy?|Razem. Lewa!|Najpierw zapłać za marsz.|Zacznę, jak zechcę.|A jeśli mam same prawe?',
    'Left foot first.|Which foot do we start with?|Together. Left!|Pay the marching fee.|I’ll start how I like.|What if I only have right feet?');
  ydHabitMore38('uczy się po goblińsku','studies Goblin','Jak jest „pokój” po goblińsku?|Powtórz za mną. Gruk?|Gruk! Mam nadzieję.|Chyba pytasz o cenę.|Właśnie obrażasz matkę.|Zamawiasz dwa sery.',
    'Goblin for peace?|Repeat after me. Gruk?|Gruk! Hopefully.|That sounds like bargaining.|You just insulted someone’s mum.|You ordered two cheeses.');
  ydHabitMore38('liczy ukryte oczy','counts hidden eyes','Ktoś patrzy z dziury.|Ile oczu widzisz?|Ja sprawdzę wyżej.|Bilety dla widowni.|Patrzą na twoje uszy.|Nieparzyście. Niedobrze.',
    'Eyes in that hole.|How many can you see?|I’ll check up high.|Charge admission.|Staring at your ears.|An odd number. Bad sign.');
  ydHabitMore38('myli strony świata','mixes up directions','Wschód mamy z lewej?|Gdzie teraz zachód?|Spójrzmy na mapę.|Sprzedam ci kompas.|Z tobą donikąd.|Słońce dziś pod ziemią?',
    'East on our left?|Where’s west now?|Let’s check the map.|Buy my compass.|Never following you.|Is the sun underground today?');
  ydHabitMore38('wypatruje mysich królów','looks for mouse kings','Widzisz małą koronę?|To on, mysi król?|Złożymy ukłon.|Żądam daniny.|Zdepczę ten dwór.|To kawałek sera.',
    'See a tiny crown?|The mouse king himself?|Let’s bow.|I demand tribute.|I’ll crush that court.|That’s a bit of cheese.');
  ydHabitMore38('testuje sprężystość podłogi','tests the floor for bounce','Raz podskocz dla pewności.|Podłoga sprężynuje?|Trzymaj się mnie.|Tylko za zwrot kosztów.|Skacz na własny rachunek.|Oddała mi kopniaka.',
    'One jump to be sure.|Does this floor bounce?|Hold on to me.|If expenses are covered.|Jump at your own risk.|It kicked back.');
  ydHabitMore38('dzieli racje na ćwiartki','quarters rations','Dwie ćwiartki dla ciebie.|Pomóc ci podzielić obiad?|Dzielimy sprawiedliwie.|Dla mnie trzy.|Łapy precz od chleba.|Pierwsza zniknęła.',
    'Two quarters for you.|Need help dividing lunch?|Fair shares.|I get three.|Hands off the bread.|First one’s gone.');
  ydHabitMore38('gubi rękawiczki','loses gloves','Brakuje mi rękawiczki.|Gdzie się podziała lewa?|Sprawdzę drogę za nami.|Daj za znaleźne.|Wróć tam samotnie.|Masz obie na prawej.',
    'Missing a glove.|Where’s the left one?|I’ll check behind us.|Offer a reward.|Go back on your own.|Both on your right hand.');
  ydHabitMore38('szuka okna','looks for a window','Chcę otworzyć okno.|Widzisz choć jedno okno?|Pomogę zrobić nowe.|Płacisz za szybę.|Tutaj? W skale?|Mamy widok na kamień.',
    'I want a window open.|See a single window?|I’ll help make one.|You pay for glass.|Here? Through rock?|A lovely view of stone.');
  ydHabitMore38('zostawia autografy','leaves autographs','Tu się podpiszę.|Chcesz mój podpis?|Dopisz i mnie.|Na wekslu. Tak.|Jako ostrzeżenie?|Tylko pisz czytelnie.',
    'I’ll sign here.|Want my autograph?|Put me down too.|On a blank cheque, yes.|As a warning?|Make it legible.');
  ydHabitMore38('wypatruje rodzinnego herbu','looks for family crests','To wygląda jak nasz herb.|Czyj to znak?|Może mamy wspólny?|Herby dobrze się sprzedają.|Ogórki w koronie?|To znak toalety.',
    'Looks like our crest.|Whose mark is that?|Maybe we share it?|Crests sell well.|Cucumbers in a crown?|It’s the privy sign.');
  ydHabitMore38('szepcze do brzucha','negotiates with hunger','Ciszej, brzuchu, proszę.|Słyszysz, co mówi brzuch?|Mój mu odpowie.|Mam chleb na sprzedaż.|Zagłusz go pięścią.|Brzmi jak mały ogr.',
    'Hush now, stomach.|Hear what my belly says?|Mine will answer.|Bread for sale.|Punch it quiet.|Sounds like a baby ogre.');
  ydHabitMore38('szuka wyjścia awaryjnego','checks emergency exits','Wyjście awaryjne tam?|W razie czego którędy?|Zapamiętam drogę za nas.|Za mną. Za opłatą.|Każdy sobie.|Podążaj za krzykiem.',
    'Emergency exit that way?|Which way if it goes wrong?|I’ll remember for both of us.|Follow me. For a fee.|Every soul for itself.|Follow the screaming.');
  ydHabitMore38('szuka miejsca na hamak','looks for hammock hooks','Hamak między kolumnami?|Tu by się spało, co?|Ja przywiążę drugi koniec.|Wynajmę na godzinę.|Tutaj śpisz na wieki.|Kto będzie bujał?',
    'Hammock between the pillars?|Good spot for a nap?|I’ll tie the other end.|I’ll rent it by the hour.|Sleep here and never wake.|Who does the rocking?');
  ydHabitMore38('odlicza do kichnięcia','counts down to sneezes','Trzy, dwa, zaraz kichnę!|Zasłonisz mnie na kichnięcie?|Schowaj się za mną.|Za czyste rękawy płacisz.|Kichaj w ścianę.|Uciekło? Zawołaj!',
    'Three, two, sneeze incoming!|Cover me while I sneeze?|Get behind me.|You owe me clean sleeves.|Sneeze at the wall.|Gone? Call it back!');
  ydHabitMore38('nadaje tytuły rozdziałom','names story chapters','Rozdział piąty. Zguba!|Jak nazwiemy ten rozdział?|O dwojgu dzielnych.|O podziale kosztów.|O twojej porażce.|Gdzie są pierwsze cztery?',
    'Chapter five. Doom!|What do we call this chapter?|Two brave souls.|Splitting the bill.|Your downfall.|Where are the first four?');
  ydHabitMore38('szuka smoczych łusek','hunts dragon scales','Może smocza łuska?|Coś się tu błyszczy.|Przyświecę ci.|Chcę pół smoka.|Nabierasz się na wszystko.|To guzik od spodni.',
    'Dragon scale, perhaps?|Something glitters here.|I’ll bring the light.|I want half a dragon.|You fall for anything.|Trouser button.');
  ydHabitMore38('wita każdy zakręt','greets every corner','Dzień dobry, zakręcie!|Przywitasz się z zakrętem?|Dobry, niech nam sprzyja.|A zapłaci za wizytę?|To zostań tu z nim.|Odpowie za rogiem.',
    'Morning, corner!|Will you greet the bend?|Good day and safe passage.|Will it pay for the visit?|Stay here with it.|It’ll answer around the corner.');
