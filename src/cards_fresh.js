  // Four cards for each of the 27 elements added in 0.36, plus one for the whole set.
  // None is unique or one-time, so every one of them can be fused. Timers and counters of a wave are plain data on fl.dn and h.dn
  // (seconds of fl.time), so a raid saved half way comes back with them.
  function ydFresh(el,id,rar,group,plate,value,theme,name,enName,tag,enTag,text,enText,opts={}){
    ydAddon('dn'+id,rar,group,plate,value,name,enName,tag,enTag,text,enText,
      {stage:2,...(el?{req:el}:{}),...(/^[rk]_/.test(el||'')&&!opts.heart?{place:el}:{}),...opts,theme});
  }

  // --- Mechanisms
  ydFresh('knobless','Peephole','c','fear','soul catacomb+eclipse knobless',.22,'dread',
    'Judasz w drzwiach','Peephole','strach za drzwiami','fear at the door',
    'Bohater zatrzymany przez Drzwi bez klamki odczuwa o 22% więcej strachu.',
    'A hero held by the Knobless Door suffers 22% more fear.');
  ydFresh('knobless','Hinges','r','power','steel gears knobless gear',1.5,'combo',
    'Skrzypiące zawiasy','Creaking Hinges','odnowienie u drzwi','recharge at the door',
    'Gdy Drzwi bez klamki kogoś zatrzymają, pułapki w jego komnacie odnawiają się o 1,5 s wcześniej.',
    'When the Knobless Door holds a hero, traps in their room recharge 1.5 s sooner.');
  ydFresh('knobless','BackDoor','r','power','toxic catacomb ogre knobless',.25,'pack',
    'Plecami do drzwi','Back to the Door','potwory i drzwi','monsters and doors',
    'Potwory zadają o 25% większe obrażenia bohaterom zatrzymanym przez Drzwi bez klamki.',
    'Monsters deal 25% more damage to heroes held by the Knobless Door.');
  ydFresh('knobless','NoExit','l','power','violet chains knobless chains',.3,'hunt',
    'Bez wyjścia','No Exit','ucieczka i Groza','flight and Dread',
    'Gdy Drzwi bez klamki kogoś zatrzymają, uciekający bohaterowie dają o 30% więcej Grozy do końca fali.',
    'Once the Knobless Door has held someone, fleeing heroes yield 30% more Dread for the rest of the wave.',{heart:true});

  ydFresh('pushfloor','Round','c','power','steel gears pushfloor',.25,'combo',
    'Karuzela','Carousel','lądowanie w pułapce','landing in a trap',
    'Pułapka, na którą zepchnie bohatera Cofająca posadzka, działa o 25% mocniej.',
    'A trap that a hero lands on after the Pushback Floor works 25% harder.');
  ydFresh('pushfloor','Seasick','c','fear','toxic cave whirlpool pushfloor',.18,'dread',
    'Choroba lokomocyjna','Motion Sickness','strach po cofnięciu','fear after a push',
    'Przez 5 s po cofnięciu przez posadzkę bohater odczuwa o 18% więcej strachu.',
    'For 5 s after being pushed back by the floor, a hero suffers 18% more fear.');
  ydFresh('pushfloor','Treadmill','r','power','gold gears pushfloor clock',2,'combo',
    'Bieżnia','Treadmill','odnowienie posadzki','floor recharge',
    'Gdy posadzka zepchnie kogoś prosto na pułapkę, wszystkie Cofające posadzki odnawiają się o 2 s wcześniej.',
    'When the floor pushes someone onto a trap, all Pushback Floors recharge 2 s sooner.');
  ydFresh('pushfloor','DejaVu','r','power','violet eclipse pushfloor heart',.04,'depth',
    'Już tu byłem','Been Here Before','Groza za cofnięcia','Dread per push',
    'Każde cofnięcie przez posadzkę zwiększa Grozę z tego bohatera o 4% do końca fali. Liczy się do 5 cofnięć.',
    'Each push by the floor raises Dread from that hero by 4% for the wave, counting up to 5 pushes.',{heart:true});

  ydFresh('boulder','Snowball','c','power','ice cave boulder',.15,'pain',
    'Efekt kuli śnieżnej','Snowball Effect','kolejne trafienia','each next hit',
    'Głaz zadaje o 15% więcej obrażeń za każdego bohatera, którego już potrącił w tym samym przejeździe. Najwyżej 3 razy.',
    'The Boulder deals 15% more damage for each hero it already hit on the same roll, up to 3 times.');
  ydFresh('boulder','Gravel','c','fear','ash cave boulder skull',5,'dread',
    'Żwir w zębach','Gravel in the Teeth','strach obok głazu','fear near a boulder',
    'Gdy Głaz w kogoś trafi, pozostali w tej komnacie odczuwają 5 strachu.',
    'When the Boulder hits someone, others in the room suffer 5 fear.');
  ydFresh('boulder','Moss','r','hero','toxic forest boulder',3,'hunt',
    'Porośnięty mchem','Moss-Grown','głaz naznacza','boulder marks',
    'Trafienie Głazem nakłada Naznaczenie na 3 s.',
    'A hit from the Boulder applies Marked for 3 s.');
  ydFresh('boulder','Bowling','l','power','gold cave ogre boulder',.3,'pack',
    'Kręgle ogrów','Ogre Bowling','ogr i głaz','ogre and boulder',
    'Ogr i Głaz w tej samej komnacie zyskują po 30% mocy.',
    'An Ogre and a Boulder in the same room gain 30% power each.',{all:['boulder','ogre'],stage:3});

  ydFresh('junkheap','Dust','c','power','ash vault heap',.18,'pain',
    'Kurz w oczach','Dust in the Eyes','oślepieni','the blinded',
    'Pułapki zadają oślepionym bohaterom o 18% większe obrażenia.',
    'Traps deal 18% more damage to blinded heroes.');
  ydFresh('junkheap','Scrapyard','l','power','steel forge+vault mimic heap',.3,'pack',
    'Złomowisko','Scrapyard','sterta i mimik','heap and mimic',
    'Chwiejna sterta i Mimik w tej samej komnacie zyskują po 30% mocy.',
    'A Wobbly Heap and a Mimic in the same room gain 30% power each.',{all:['junkheap','mimic'],stage:3});
  ydFresh('junkheap','Nail','c','hero','rose catacomb heap spikes',3,'venom',
    'Zardzewiały gwóźdź','Rusty Nail','krwawienie','bleeding',
    'Zawalenie Chwiejnej sterty wywołuje Krwawienie na 3 s.',
    'A collapsing Wobbly Heap applies Bleeding for 3 s.');
  ydFresh('junkheap','JunkFair','c','greed','gold tower heap coins',.04,'loot',
    'Jarmark rupieci','Junk Fair','chciwość za sterty','greed per heap',
    'Każda Chwiejna sterta w lochu daje na początku fali +0,04 Chciwości. Liczą się do 3 stert.',
    'Each Wobbly Heap in the dungeon adds +0.04 Greed at the start of a wave, counting up to 3 heaps.');

  ydFresh('jailer','KeyRing','r','power','steel chains+gears jailer',.12,'combo',
    'Pęk kluczy','Ring of Keys','naczelnik Mechanizmów','warden of Mechanisms',
    'Mechanizmy w komnacie Klucznika odnawiają się o 12% szybciej.',
    'Mechanisms in the Jailer’s room recharge 12% faster.');
  ydFresh('jailer','Manacles','r','fear','ash chains+catacomb jailer chains',.24,'control',
    'Dyby','In the Stocks','strach skutych','fear of the held',
    'Unieruchomieni i spowolnieni w komnacie Klucznika odczuwają o 24% więcej strachu.',
    'Rooted and slowed heroes in the Jailer’s room suffer 24% more fear.');
  ydFresh('jailer','RollCall','c','power','steel tower keys shield',.2,'pack',
    'Apel więźniów','Roll Call','osłona Klucznika','jailer’s guard',
    'Dopóki w jego komnacie jest ktoś unieruchomiony, Klucznik otrzymuje o 20% mniej obrażeń.',
    'While anyone in his room is rooted, the Jailer takes 20% less damage.');
  ydFresh('jailer','Bail','r','ess','soul chains keys coin',2,'craft',
    'Kaucja','Bail Money','esencja za skucie','Essence for shackles',
    'Pierwszy bohater skuty w każdej fali daje 2 Esencji.',
    'The first hero shackled in each wave grants 2 Essence.');

  // --- Fire
  ydFresh('slaggolem','Furnace','r','power','fire forge+blaze slaggolem',.3,'fire',
    'Wielki piec','Blast Furnace','naczelnik Ognia','lord of Fire',
    'Elementy Ognia w komnacie Golema żużlowego działają o 30% mocniej.',
    'Fire elements in the Slag Golem’s room work 30% harder.');
  ydFresh('slaggolem','Tempered','c','hero','steel storm+forge slaggolem',.2,'pack',
    'Zahartowany','Tempered','osłona po zgaszeniu','guard when quenched',
    'Ostudzony Golem żużlowy otrzymuje o 20% mniej obrażeń, dopóki stoi w miejscu.',
    'A quenched Slag Golem takes 20% less damage while it stands still.');
  ydFresh(null,'Cinders','c','fear','rose blaze slaggolem flame',.2,'fire',
    'Swąd spalenizny','Smell of Burning','strach płonących','fear of the burning',
    'Płonący bohaterowie w komnacie z Golemem żużlowym lub Głodnym gargulcem odczuwają o 20% więcej strachu.',
    'Burning heroes in a room with a Slag Golem or a Hungry Gargoyle suffer 20% more fear.',{needs:['slaggolem','gargoyle']});
  ydFresh('slaggolem','HotHeart','r','power','fire eclipse+forge slaggolem heart',.2,'fire',
    'Gorące serce','Hot Heart','głodny ogień','hungry fire',
    'Dopóki Gloomheart jest głodny, Golemy żużlowe i pułapki Ognia działają o 20% mocniej.',
    'While the Gloomheart is hungry, Slag Golems and Fire traps work 20% harder.',{heart:true});

  // --- Alchemy
  ydFresh('frostbreath','Icicles','c','power','ice cave+frost frostjaw',.25,'pain',
    'Sople','Icicles','mróz i ostrza','frost and blades',
    'Przez 3 s po Mroźnym oddechu bohater otrzymuje o 25% większe obrażenia kłute.',
    'For 3 s after Frost Breath, a hero takes 25% more piercing damage.');
  ydFresh('frostbreath','Numb','c','fear','ice frost frosted',.2,'dread',
    'Szczękanie zębami','Chattering Teeth','strach na mrozie','fear in the cold',
    'Przez 5 s po Mroźnym oddechu bohater odczuwa o 20% więcej strachu.',
    'For 5 s after Frost Breath, a hero suffers 20% more fear.');
  ydFresh('frostbreath','Glacier','l','hero','ice storm+frost frostjaw chains',2,'control',
    'Lodowiec','Glacier','zamróz jednego','freeze one',
    'Gdy mokry bohater zamarza, pozostali w tej komnacie zwalniają na 2 s.',
    'When a wet hero freezes, others in the room are slowed for 2 s.',{needs:['flood','r_swamp','jelly'],stage:3});
  ydFresh('frostbreath','Compress','r','power','ice moon frosted heart',.21,'control',
    'Zimny okład','Cold Compress','Groza zmarzniętych','Dread of the frozen',
    'Przez 5 s po Mroźnym oddechu bohater daje o 21% więcej Grozy.',
    'For 5 s after Frost Breath, a hero yields 21% more Dread.',{heart:true});

  ydFresh('stormjar','Amber','c','hero','steel storm+vault jar',1.2,'control',
    'Bursztynowy korek','Amber Stopper','ogłuszenie','dazing',
    'Wyładowanie Słoja piorunów ogłusza trafionych na 1,2 s.',
    'A Storm Jar discharge dazes everyone it strikes for 1.2 s.');
  ydFresh('stormjar','Copper','r','power','ice storm jar bolt',.1,'fire',
    'Miedziany drut','Copper Wire','słój i woda','jar and water',
    'Słój piorunów zyskuje 10% mocy za każdego mokrego bohatera w komnacie. Liczy się do 4 bohaterów.',
    'The Storm Jar gains 10% power for each wet hero in its room, counting up to 4 heroes.',{needs:['flood','r_swamp','jelly']});
  ydFresh('stormjar','Leyden','c','power','gold gears+storm jar gear',.8,'combo',
    'Iskra zwrotna','Return Spark','szybsze ładowanie','faster charging',
    'Pułapka, która doładuje Słój piorunów, odnawia się o 0,8 s szybciej.',
    'A trap that charges a Storm Jar recharges 0.8 s faster.');
  ydFresh('stormjar','Stormfront','l','power','violet storm jar heart',1,'combo',
    'Front burzowy','Storm Front','słoje w łańcuchu','chained jars',
    'Wyładowanie Słoja piorunów dodaje po 1 ładunku pozostałym słojom w lochu.',
    'A Storm Jar discharge adds 1 charge to every other jar in the dungeon.',{heart:true});

  ydFresh('jelly','Retort','r','power','toxic cave+vitrail jelly',.08,'venom',
    'Żywa retorta','Living Retort','naczelnik Alchemii','lord of Alchemy',
    'Każda pułapka Alchemii odpalona w komnacie Galarety leczy ją o 8% maks. PŻ.',
    'Each Alchemy trap fired in the Jelly’s room heals it by 8% of max HP.',{needs:['miasma','flood','bolt','frostbreath','stormjar']});
  ydFresh('jelly','Indigestion','c','power','rose cave jelly skull',.3,'pain',
    'Niestrawność','Indigestion','cios po wypluciu','hit after spitting',
    'Pierwsza pułapka, która trafi bohatera w ciągu 4 s od wyplucia przez Galaretę, zadaje o 30% większe obrażenia.',
    'The first trap to hit a hero within 4 s of being spat out deals 30% more damage.');
  ydFresh('jelly','NotFunny','c','fear','violet vitrail jelly mask',.18,'dread',
    'To nie jest śmieszne','This Is Not Funny','strach widzów','fear of onlookers',
    'Dopóki Galareta trawi bohatera, pozostali w jej komnacie odczuwają o 18% więcej strachu.',
    'While the Jelly digests a hero, others in its room suffer 18% more fear.');
  ydFresh('jelly','TwoStomachs','r','power','toxic seal jelly heart',2,'venom',
    'Drugi żołądek','Second Stomach','sytość z połknięcia','satiety from swallowing',
    'Każdy bohater połknięty przez Galaretę daje Gloomheartowi 2 Nasycenia. Najwyżej 3 razy na falę.',
    'Each hero swallowed by the Jelly grants the Gloomheart 2 Satiety, up to 3 times per wave.',{heart:true});

  // --- Haunting
  ydFresh('weepdoll','Lullaby','c','hero','rose moon+web doll',2,'combo',
    'Kołysanka dla dorosłych','Grown-Up Lullaby','odnowienie u lalki','recharge by the doll',
    'Gdy bohater dojdzie do Płaczącej lalki, pułapki w jej komnacie odnawiają się o 2 s wcześniej.',
    'When a hero reaches the Weeping Doll, traps in its room recharge 2 s sooner.');
  ydFresh('weepdoll','Tears','c','fear','ice moon doll',.2,'dread',
    'Porcelanowe łzy','Porcelain Tears','strach po lalce','fear after the doll',
    'Przez 6 s po spotkaniu z Płaczącą lalką bohater odczuwa o 20% więcej strachu.',
    'For 6 s after meeting the Weeping Doll, a hero suffers 20% more fear.');
  ydFresh('','EmptyRoom','r','power','violet nave portal doll',.3,'depth',
    'Nikogo tu nie ma','Nobody Home','Groza zwabionych','Dread of the lured',
    'Bohater, którego coś zwabiło, daje o 30% więcej Grozy, dopóki idzie w tamtą stronę.',
    'A lured hero yields 30% more Dread while walking towards the lure.',{needs:['weepdoll']});
  ydFresh('weepdoll','Hush','r','power','rose seal doll heart',1,'pain',
    'Cicho, już dobrze','Hush Now','sytość od lalki','satiety from the doll',
    'Każdy bohater, który dojdzie do Płaczącej lalki, daje Gloomheartowi 1 Nasycenia. Najwyżej 4 razy na falę.',
    'Each hero who reaches the Weeping Doll grants the Gloomheart 1 Satiety, up to 4 times per wave.',{heart:true});

  ydFresh('mara','BadDream','r','power','violet moon+thorns mara',.18,'dread',
    'Zły sen','Bad Dream','naczelniczka Nawiedzenia','lady of Haunting',
    'Elementy Nawiedzenia w komnacie Mary działają o 18% mocniej.',
    'Haunting elements in the Mara’s room work 18% harder.');
  ydFresh('mara','Moth','c','power','soul forest mara wings',.25,'pack',
    'Skrzydła ćmy','Moth Wings','osłona Mary','the Mara’s guard',
    'Mara otrzymuje o 25% mniej obrażeń.',
    'The Mara takes 25% less damage.');
  ydFresh('mara','Insomnia','r','fear','ice moon+thorns mara hourglass',.2,'dread',
    'Bezsenność','Insomnia','strach po wizycie','fear after her visit',
    'Przez 15 s po wizycie Mary podczas odpoczynku bohater odczuwa o 20% więcej strachu.',
    'For 15 s after the Mara’s visit during a rest, a hero suffers 20% more fear.');
  ydFresh('mara','Sandman','r','power','gold moon mara heart',.25,'pain',
    'Piasek w oczach','Sandman','Groza śpiących','Dread of sleepers',
    'Odpoczywający bohaterowie dają o 25% więcej Grozy.',
    'Resting heroes yield 25% more Dread.',{heart:true});

  // --- Undead
  ydFresh('mourner','Cortege','r','fear','soul grave+nave mourner',8,'dread',
    'Kondukt','Funeral Procession','naczelniczka Nieumarłych','lady of the Undead',
    'Gdy w komnacie Płaczki padnie Nieumarły, bohaterowie w tej komnacie odczuwają 8 strachu.',
    'When an Undead falls in the Mourner’s room, heroes there suffer 8 fear.',{needs:['skeleton','zombie','lich']});
  ydFresh('mourner','BlackVeil','c','power','violet grave mourner mask',.16,'pack',
    'Czarny welon','Black Veil','Nieumarli i znak','Undead and the Mark',
    'Nieumarli działają o 16% mocniej w komnacie, w której jest Naznaczony bohater.',
    'Undead work 16% harder in a room with a Marked hero.');
  ydFresh('mourner','Wake','l','hero','ash grave+moon mourner bell',4,'hunt',
    'Stypa','The Wake','znak przechodzi','the Mark passes on',
    'Gdy Naznaczony bohater zginie albo rzuci się do ucieczki, Naznaczenie na 4 s przechodzi na najbliższego w tej komnacie.',
    'When a Marked hero dies or starts to flee, Marked passes to the nearest hero in the room for 4 s.');
  ydFresh('mourner','LastWill','r','power','rose grave mourner heart',.18,'pain',
    'Testament','Last Will','Groza Naznaczonych','Dread of the Marked',
    'Naznaczeni bohaterowie dają o 18% więcej Grozy.',
    'Marked heroes yield 18% more Dread.',{heart:true});

  // --- Greenskins
  ydFresh('bridgetroll','Cut','r','power','toxic roots+forest bridgetroll',.12,'pack',
    'Działka szefa','The Boss’s Cut','naczelnik Zielonoskórych','boss of Greenskins',
    'Zapłacone myto leczy Zielonoskórych w komnacie Trola mostowego o 12% maks. PŻ.',
    'A paid toll heals Greenskins in the Bridge Troll’s room by 12% of max HP.');
  ydFresh('bridgetroll','TollBill','c','greed','gold tower tollcoin parchment',.03,'loot',
    'Paragon','Proof of Payment','chciwość z myta','greed from tolls',
    'Każde zapłacone myto daje +0,03 Chciwości. Najwyżej 5 razy na falę.',
    'Each paid toll adds +0.03 Greed, up to 5 times per wave.');
  ydFresh('bridgetroll','NoChange','r','fear','ash cave bridgetroll tollcoin',.24,'dread',
    'Nie mam wydać','No Change Given','strach bez grosza','fear of the broke',
    'Bohaterowie bez złota odczuwają o 24% więcej strachu w komnacie Trola mostowego.',
    'Heroes with no gold suffer 24% more fear in the Bridge Troll’s room.');
  ydFresh('bridgetroll','Tip','r','power','gold roots bridgetroll heart',1.5,'loot',
    'Napiwek','A Little Tip','sytość z myta','satiety from tolls',
    'Każde zapłacone myto daje Gloomheartowi 1,5 Nasycenia. Najwyżej 4 razy na falę.',
    'Each paid toll grants the Gloomheart 1.5 Satiety, up to 4 times per wave.',{heart:true});

  // --- Treasure
  ydFresh('heavychest','TwoKeys','c','greed','gold vault coffer key',.06,'loot',
    'Na dwa klucze','Two Keys','chciwość we dwoje','greed for two',
    'Ciężki kufer otwarty we dwoje daje +0,06 Chciwości. Najwyżej 3 razy na falę.',
    'A Heavy Chest opened by two adds +0.06 Greed, up to 3 times per wave.');
  ydFresh('heavychest','Lid','l','power','steel vault coffer teeth',.3,'pain',
    'Ciężkie wieko','Heavy Lid','pułapki przy kufrze','traps by the chest',
    'Dopóki ktoś mocuje się z Ciężkim kufrem, pułapki w tej komnacie działają o 30% mocniej.',
    'While someone struggles with a Heavy Chest, traps in the room work 30% harder.');
  ydFresh('heavychest','Fingers','c','hero','rose vault coffer blood',4,'venom',
    'Przytrzaśnięte palce','Pinched Fingers','krwawienie','bleeding',
    'Kto otworzy Ciężki kufer, dostaje Krwawienie na 4 s.',
    'Whoever opens a Heavy Chest suffers Bleeding for 4 s.');
  ydFresh('heavychest','Envy','r','power','toxic vault+thorns coffer heart',.22,'pain',
    'Połowa była moja','Half Was Mine','Groza przy kufrze','Dread by the chest',
    'Bohaterowie otwierający Ciężki kufer i wezwani do pomocy dają o 22% więcej Grozy.',
    'Heroes opening a Heavy Chest or called to help yield 22% more Dread.',{heart:true});

  ydFresh('hoarder','BackVault','r','greed','gold vault+eclipse hoarder',.05,'loot',
    'Skarbiec na grzbiecie','Vault on His Back','naczelnik Skarbów','lord of Treasure',
    'Za każdym razem, gdy Skarbnik ucieknie ze skarbem, Chciwość rośnie o 0,05. Najwyżej 4 razy na falę.',
    'Each time the Hoarder runs off with treasure, Greed rises by 0.05, up to 4 times per wave.');
  ydFresh('hoarder','StopThief','r','power','ash forest hoarder tracks',.24,'hunt',
    'Łapać złodzieja','Stop, Thief!','pułapki w pogoni','traps in the chase',
    'Bohaterowie goniący Skarbnika otrzymują od pułapek o 24% większe obrażenia.',
    'Heroes chasing the Hoarder take 24% more damage from traps.');
  ydFresh('hoarder','MineMine','c','power','steel vault hoarder coffer',.2,'pack',
    'Moje, moje, moje','Mine, Mine, Mine','osłona Skarbnika','the Hoarder’s guard',
    'Skarbnik otrzymuje o 20% mniej obrażeń, dopóki w jego komnacie albo łapach jest skarb.',
    'The Hoarder takes 20% less damage while there is treasure in his room or paws.');
  ydFresh('hoarder','Shiny','r','power','gold seal hoarder heart',1.5,'loot',
    'Błyskotki','Shinies','odnowienie za monety','recharge for coins',
    'Gdy Skarbnik rzuci monety, pułapki w tej komnacie odnawiają się o 1,5 s wcześniej.',
    'When the Hoarder throws coins, traps in the room recharge 1.5 s sooner.',{heart:true});

  // --- Objects
  ydFresh('signpost','Quarrel','c','fear','violet forest signpost scream',8,'dread',
    'Nigdy nie słuchasz','You Never Listen','strach po kłótni','fear after a quarrel',
    'Kłótnia przy Drogowskazie budzi 8 strachu w każdym bohaterze w tej komnacie.',
    'A quarrel at the Signpost inflicts 8 fear on every hero in the room.');
  ydFresh('signpost','Shortcut','c','hero','toxic forest signpost',2,'combo',
    'Tędy na skróty','Shortcut This Way','czas dla pułapek','time for traps',
    'Kłótnia przy Drogowskazie skraca odnowienie pułapek w tej komnacie o 2 s.',
    'A quarrel at the Signpost cuts trap cooldowns in the room by 2 s.');
  ydFresh('signpost','Crowd','r','power','gold forest+moon signpost spikes',.18,'pain',
    'Zbiegowisko','Gathering Crowd','pułapki na tłum','traps for a crowd',
    'Pułapki w komnacie z Drogowskazem działają o 18% mocniej, gdy jest w niej co najmniej 3 bohaterów.',
    'Traps in a Signpost room work 18% harder while at least 3 heroes are in it.');
  ydFresh('signpost','AllRoads','r','power','rose forest signpost heart',.18,'depth',
    'Wszystkie drogi tutaj','All Roads Lead Here','Groza po kłótni','Dread after a quarrel',
    'Przez 10 s po kłótni przy Drogowskazie wszyscy bohaterowie dają o 18% więcej Grozy.',
    'For 10 s after a quarrel at the Signpost, all heroes yield 18% more Dread.',{heart:true});

  ydFresh('gravestone','Flowers','r','ess','toxic grave tombstone',2,'craft',
    'Świeże kwiaty','Fresh Flowers','esencja z żałoby','Essence of mourning',
    'Gdy drużyna zatrzyma się przy Nagrobku, dostajesz 2 Esencji.',
    'When the party stops at the Gravestone, you gain 2 Essence.');
  ydFresh('gravestone','Carved','c','fear','violet grave+moon tombstone hammer',.16,'dread',
    'Wykute w kamieniu','Carved in Stone','strach przy nagrobku','fear by the grave',
    'Gdy na Nagrobku jest już imię, strach w jego komnacie rośnie o 16%.',
    'Once there is a name on the Gravestone, fear in its room rises by 16%.');
  ydFresh('gravestone','Digger','r','power','soul grave tombstone pick',.18,'pack',
    'Nadgodziny grabarza','Gravedigger’s Overtime','Nieumarli przy grobie','Undead by the grave',
    'Nieumarli w komnacie z Nagrobkiem działają o 18% mocniej.',
    'Undead in the Gravestone’s room work 18% harder.',{needs:['bones','coffin','bell','skeleton','zombie','lich','mourner']});
  ydFresh('gravestone','Memorial','r','power','rose grave tombstone heart',3,'pain',
    'Minuta ciszy','Moment of Silence','sytość z żałoby','satiety of mourning',
    'Gdy drużyna zatrzyma się przy Nagrobku, Gloomheart dostaje 3 Nasycenia.',
    'When the party stops at the Gravestone, the Gloomheart gains 3 Satiety.',{heart:true});

  ydFresh('brokenbanner','Tatters','c','fear','ash storm banner',.16,'dread',
    'Strzępy chwały','Tattered Glory','strach i potwory','fear and monsters',
    'Gdy w komnacie ze Złamanym sztandarem stoi potwór, strach rośnie w niej o 16%.',
    'While a monster stands in the Broken Banner’s room, fear there rises by 16%.');
  ydFresh('brokenbanner','Deserter','r','power','steel tower banner skull',.22,'pain',
    'Dezerterzy','Deserters','ciosy w przerażonych','blows to the terrified',
    'Przy Złamanym sztandarze potwory zadają o 22% większe obrażenia bohaterom ze strachem od 50% odwagi.',
    'By the Broken Banner, monsters deal 22% more damage to heroes with fear at 50% of courage or more.');
  ydFresh('brokenbanner','Rout','c','power','gold storm banner tracks',.2,'hunt',
    'Odwrót na całej linii','Full Retreat','Groza uciekających','Dread of the fleeing',
    'Uciekający przez komnatę ze Złamanym sztandarem dają o 20% więcej Grozy.',
    'Heroes fleeing through the Broken Banner’s room yield 20% more Dread.');
  ydFresh('brokenbanner','WhiteFlag','l','power','rose tower banner heart',3,'hunt',
    'Biała flaga','White Flag','sytość z ucieczki','satiety from flight',
    'Gdy bohater rzuci się do ucieczki przy Złamanym sztandarze, Gloomheart dostaje 3 Nasycenia. Najwyżej 3 razy na falę.',
    'When a hero starts to flee by the Broken Banner, the Gloomheart gains 3 Satiety, up to 3 times per wave.',{heart:true});

  ydFresh('falsetracks','ColdTrail','r','power','toxic forest+moon tracks',.18,'pain',
    'Zimny trop','Cold Trail','niewykryte pułapki','unseen traps',
    'Niewykryte pułapki w komnacie z Fałszywymi śladami działają o 18% mocniej.',
    'Undetected traps in the False Tracks room work 18% harder.');
  ydFresh('falsetracks','Detour','l','power','gold forest tracks compass',4,'combo',
    'Dookoła świata','Around the World','objazd ładuje','detours recharge',
    'Gdy tropiciel poprowadzi drużynę naokoło, wszystkie pułapki odnawiają się o 4 s wcześniej.',
    'When a ranger leads the party around, all traps recharge 4 s sooner.');
  ydFresh('falsetracks','WrongTurn','c','fear','violet forest tracks lantern',.2,'depth',
    'Druga w lewo','Second Left','strach zgubionych','fear of the lost',
    'Zgubieni bohaterowie odczuwają o 20% więcej strachu.',
    'Lost heroes suffer 20% more fear.');
  ydFresh('falsetracks','OwnTrail','c','hero','steel forest ranger tracks',.2,'hunt',
    'Własne ślady','Own Footprints','pułapki na tropicieli','traps for rangers',
    'Pułapki w komnacie z Fałszywymi śladami zadają tropicielom o 20% większe obrażenia.',
    'Traps in the False Tracks room deal 20% more damage to rangers.');

  ydFresh('stalealembic','Mould','c','power','toxic cave alembic',.2,'venom',
    'Kożuch pleśni','Skin of Mould','silniejsza trucizna','stronger poison',
    'Trucizna zadaje o 20% większe obrażenia w komnacie ze Zwietrzałym alembikiem.',
    'Poison deals 20% more damage in the Stale Alembic’s room.',{needs:['miasma','spider','zombie','jelly','shaman']});
  ydFresh('stalealembic','Aftertaste','r','fear','violet vault alembic skull',10,'venom',
    'Posmak','Aftertaste','strach z mikstury','fear from potions',
    'Mikstura wypita w komnacie ze Zwietrzałym alembikiem budzi 10 strachu.',
    'A potion drunk in the Stale Alembic’s room inflicts 10 fear.');
  ydFresh('stalealembic','Vinegar','r','power','ash cave alchemist alembic',.25,'pain',
    'Same popłuczyny','Nothing but Dregs','Groza alchemików','Dread of alchemists',
    'Alchemicy w komnacie ze Zwietrzałym alembikiem dają o 25% więcej Grozy.',
    'Alchemists in the Stale Alembic’s room yield 25% more Dread.');
  ydFresh('stalealembic','Ferment','r','power','gold forge alembic clock',.14,'combo',
    'Fermentacja','Fermentation','szybsza Alchemia','faster Alchemy',
    'Elementy Alchemii w komnacie ze Zwietrzałym alembikiem odnawiają się o 14% szybciej.',
    'Alchemy elements in the Stale Alembic’s room recharge 14% faster.',{needs:['miasma','flood','bolt','frostbreath','stormjar','jelly']});

  ydFresh('falseidol','Branded','c','hero','rose nave idol target',5,'hunt',
    'Napiętnowani','Branded','znak dla świętych','Mark for the holy',
    'Kapłan i paladyn, którzy zobaczą Fałszywego idola, dostają Naznaczenie na 5 s.',
    'A priest or paladin who sees the False Idol is Marked for 5 s.');
  ydFresh('falseidol','Heresy','r','fear','violet nave idol scream',.24,'dread',
    'Herezja','Heresy','strach świętych','fear of the holy',
    'Kapłani i paladyni w komnacie z Fałszywym idolem odczuwają o 24% więcej strachu.',
    'Priests and paladins in the False Idol’s room suffer 24% more fear.');
  ydFresh('falseidol','Pilgrim','r','power','gold nave cultist idol',3,'combo',
    'Pielgrzymka','Pilgrimage','odnowienie za kult','recharge for worship',
    'Gdy kultysta dojdzie do Fałszywego idola, pułapki w tej komnacie odnawiają się o 3 s wcześniej.',
    'When a cultist reaches the False Idol, traps in the room recharge 3 s sooner.');
  ydFresh('falseidol','Offering','r','power','rose eclipse idol heart',.18,'pain',
    'Krwawa ofiara','Blood Offering','ból przed idolem','pain before the idol',
    'Ból w komnacie z Fałszywym idolem daje o 18% więcej Grozy.',
    'Pain in the False Idol’s room yields 18% more Dread.',{heart:true});

  ydFresh('gargoyle','Heartburn','c','power','gold blaze gargoyle',.22,'fire',
    'Zgaga','Heartburn','mocniejszy ogień','stronger fire',
    'Elementy Ognia w komnacie z Głodnym gargulcem działają o 22% mocniej.',
    'Fire elements in the Hungry Gargoyle’s room work 22% harder.',{needs:['fire','powder','oilslick','tar','slaggolem']});
  ydFresh('gargoyle','Scorch','c','fear','violet tower gargoyle flame',.2,'dread',
    'Osmalone brwi','Singed Eyebrows','strach płonących','fear of the burning',
    'Płonący bohaterowie w komnacie z Głodnym gargulcem odczuwają o 20% więcej strachu.',
    'Burning heroes in the Hungry Gargoyle’s room suffer 20% more fear.',{needs:['fire','powder','tar','slaggolem','hound']});
  ydFresh('gargoyle','Refund','r','hero','rose storm gargoyle target',8,'hunt',
    'Reklamacja uznana','Refund Approved','znak od bomby','Mark from a bomb',
    'Bohater trafiony bombą odplutą przez Głodnego gargulca dostaje Naznaczenie na 8 s.',
    'A hero hit by a bomb the Hungry Gargoyle spat back is Marked for 8 s.');
  ydFresh('gargoyle','Buffet','l','power','rose nave gargoyle heart',5,'pain',
    'Szwedzki stół','All You Can Eat','sytość z bomb','satiety from bombs',
    'Gdy Głodny gargulec połknie bombę, Gloomheart dostaje 5 Nasycenia. Najwyżej 3 razy na falę.',
    'When the Hungry Gargoyle swallows a bomb, the Gloomheart gains 5 Satiety, up to 3 times per wave.',{heart:true});

  // --- Moods of a room
  ydFresh('r_draft','Whistle','c','fear','ice tower+moon gust',.16,'dread',
    'Gwizd w szczelinach','Whistling Cracks','strach na wietrze','fear in the wind',
    'Strach w komnatach z Przeciągiem rośnie o 16%.',
    'Fear in Draft rooms rises by 16%.');
  ydFresh('r_draft','Howl','r','power','soul nave gust ghost',.18,'dread',
    'Wycie w kominie','Howling Chimney','Nawiedzenie na wietrze','Haunting in the wind',
    'Elementy Nawiedzenia w komnatach z Przeciągiem działają o 18% mocniej.',
    'Haunting elements in Draft rooms work 18% harder.',{needs:['portrait','eyes','mirror','creak','musicbox','falsedoor','ghost','shade','weepdoll','mara']});
  ydFresh('r_draft','Stiff','c','power','steel frost gust chains',.2,'control',
    'Przewiany','Caught a Chill','ciosy w spowolnionych','blows to the slowed',
    'Pułapki i potwory zadają o 20% większe obrażenia unieruchomionym i spowolnionym w komnatach z Przeciągiem.',
    'Traps and monsters deal 20% more damage to rooted and slowed heroes in Draft rooms.');
  ydFresh('r_draft','DoorAjar','l','power','gold tower gust lantern',.3,'hunt',
    'Kto nie zamknął drzwi','Who Left the Door Open','pułapki na złodzieja','traps for the thief',
    'Pułapki w komnatach z Przeciągiem zadają o 30% większe obrażenia temu, kto niesie Gloomhearta.',
    'Traps in Draft rooms deal 30% more damage to whoever carries the Gloomheart.');

  ydFresh('r_oblivion','FirstTime','l','power','violet moon oblivion',.5,'pain',
    'Jak za pierwszym razem','Like the First Time','pierwsza pułapka','first trap',
    'Pierwsza pułapka odpalona w zapomnianej komnacie działa o 50% mocniej.',
    'The first trap fired in a forgotten room works 50% harder.');
  ydFresh('r_oblivion','WhoAreYou','c','fear','ice moon oblivion mask',.18,'dread',
    'My się znamy?','Have We Met?','strach po zapomnieniu','fear after forgetting',
    'Przez 10 s po zapomnieniu komnaty wszyscy bohaterowie odczuwają o 18% więcej strachu.',
    'For 10 s after a room is forgotten, all heroes suffer 18% more fear.');
  ydFresh('r_oblivion','Again','r','greed','gold eclipse oblivion coins',.06,'depth',
    'Jeszcze raz od nowa','Once More from the Top','chciwość z niepamięci','greed from forgetting',
    'Każda zapomniana komnata daje +0,06 Chciwości. Najwyżej 4 razy na falę.',
    'Each forgotten room adds +0.06 Greed, up to 4 times per wave.');
  ydFresh('r_oblivion','Sweet','r','power','rose moon oblivion heart',2,'depth',
    'Słodka niepamięć','Sweet Oblivion','sytość z niepamięci','satiety from forgetting',
    'Każda zapomniana komnata daje Gloomheartowi 2 Nasycenia. Najwyżej 3 razy na falę.',
    'Each forgotten room grants the Gloomheart 2 Satiety, up to 3 times per wave.',{heart:true});

  ydFresh('r_heat','Tinder','c','power','fire forge sun',.2,'fire',
    'Sucho jak pieprz','Dry as Tinder','silniejszy ogień','stronger fire',
    'Ogień zadaje o 20% większe obrażenia w komnatach ze Skwarem.',
    'Fire deals 20% more damage in Swelter rooms.',{needs:['fire','powder','tar','arrows','oilslick','imp','demon','slaggolem']});
  ydFresh('r_heat','Sweat','r','power','fire blaze sun flame',.22,'fire',
    'Siódme poty','Sweating Buckets','Groza płonących','Dread of the burning',
    'Płonący bohaterowie w komnatach ze Skwarem dają o 22% więcej Grozy.',
    'Burning heroes in Swelter rooms yield 22% more Dread.',{needs:['fire','powder','tar','arrows','oilslick','imp','demon','slaggolem']});
  ydFresh('r_heat','Bellows','r','power','gold forge sun gear',.14,'combo',
    'Miechy','Bellows','szybszy Ogień','faster Fire',
    'Elementy Ognia w komnatach ze Skwarem odnawiają się o 14% szybciej.',
    'Fire elements in Swelter rooms recharge 14% faster.');
  ydFresh('r_heat','Fever','r','power','rose blaze sun heart',.2,'pain',
    'Gorączka','Fever','ból w skwarze','pain in the swelter',
    'Dopóki Gloomheart jest głodny, ból w komnatach ze Skwarem daje o 20% więcej Grozy.',
    'While the Gloomheart is hungry, pain in Swelter rooms yields 20% more Dread.',{heart:true});

  ydFresh('r_dark','PitchBlack','c','power','violet eclipse gloom',.18,'dread',
    'Choć oko wykol','Pitch Black','strach w mroku','fear in the dark',
    'Strach w komnatach z Mrokiem daje o 18% więcej Grozy.',
    'Fear in Gloom rooms yields 18% more Dread.');
  ydFresh('r_dark','Flutter','r','power','soul eclipse bats gloom',.2,'pack',
    'Trzepot w ciemności','Flutter in the Dark','latające potwory','flying monsters',
    'Latające potwory w komnatach z Mrokiem działają o 20% mocniej.',
    'Flying monsters in Gloom rooms work 20% harder.',{needs:['ghost','shade','bats','imp','siren','mourner','mara']});
  ydFresh('r_dark','HoldHands','l','fear','ash eclipse gloom wanderer',.35,'dread',
    'Nie puszczaj ręki','Do Not Let Go','sam w ciemności','alone in the dark',
    'Samotny bohater w komnacie z Mrokiem odczuwa o 35% więcej strachu.',
    'A lone hero in a Gloom room suffers 35% more fear.');
  ydFresh('r_dark','Ember','r','hero','rose eclipse gloom heart',.18,'pack',
    'Oczy w ciemności','Eyes in the Dark','osłona w mroku','guard in the dark',
    'Potwory w komnatach z Mrokiem otrzymują o 18% mniej obrażeń.',
    'Monsters in Gloom rooms take 18% less damage.',{heart:true});

  // --- Guardroom
  ydFresh('k_guard','RedAlert','r','power','gold tower watch bell',.22,'hunt',
    'Wszyscy na mury','All Hands','moc w pościgu','power in pursuit',
    'Dopóki ktoś niesie Gloomhearta, elementy w Wartowni działają o 22% mocniej.',
    'While someone carries the Gloomheart, elements in a Guardroom work 22% harder.');
  ydFresh('k_guard','NightShift','c','power','steel tower watch hourglass',.12,'combo',
    'Nocna zmiana','Night Shift','szybsza Wartownia','faster Guardroom',
    'Elementy w Wartowni odnawiają się o 12% szybciej.',
    'Elements in a Guardroom recharge 12% faster.');
  ydFresh('k_guard','Stew','r','hero','ash tower kettle watch',.18,'pack',
    'Ciepła kolacja','Hot Supper','osłona straży','the watch’s guard',
    'Potwory w Wartowni otrzymują o 18% mniej obrażeń.',
    'Monsters in a Guardroom take 18% less damage.');
  ydFresh('k_guard','Reveille','l','power','rose tower shieldeye heart',8,'hunt',
    'Pobudka','Reveille','wartownia na alarm','guardroom on alert',
    'Pierwsza kradzież Gloomhearta w fali skraca odnowienie wszystkiego w Wartowniach o 8 s.',
    'The first theft of the Gloomheart in a wave cuts all cooldowns in Guardrooms by 8 s.',{heart:true});

  // --- The whole set
  ydFresh('','StayAWhile','l','power','rose nave+moon doll knobless',.12,'control',
    'Zostańcie jeszcze','Stay a While','Groza za atrakcje','Dread for attractions',
    'Bohater daje o 12% więcej Grozy za każdy z tych sposobów, którym zatrzymał go loch w tej fali: zwabienie, cofnięcie, połknięcie, drzwi.',
    'A hero yields 12% more Dread for each way the dungeon has kept them this wave: lured, pushed back, swallowed, held at a door.',
    {needs:['knobless','pushfloor','jelly','weepdoll','hoarder','falseidol','heavychest'],stage:3});

  // The new elements steer the offer like the older ones do.
  for(const [theme,ids] of Object.entries({
    control:'knobless jailer frostbreath',combo:'pushfloor signpost falsetracks',pain:'boulder junkheap falseidol',fire:'slaggolem stormjar r_heat gargoyle',
    venom:'jelly stalealembic',dread:'weepdoll mara gravestone brokenbanner r_dark r_draft',pack:'mourner bridgetroll k_guard',loot:'heavychest hoarder',depth:'r_oblivion'
  }))for(const id of ids.split(' '))ydOldThemes[id]=theme;

  /* ---- what they do ---- */
  const ydDnLive=()=>!!fl&&fl.phase==='raid';
  const ydDnAt=(h,k,sec)=>!!h.dn&&h.dn[k]!==undefined&&fl.time-h.dn[k]<=sec;
  const ydDnStamp=(h,k)=>{(h.dn||(h.dn={}))[k]=fl.time};
  const ydDnTight=h=>rooted(h)||webbed(h)||caged(h);
  const ydDnRunning=h=>exiting(h)||panicking(h)||h.fleeing;
  const ydDnSum=(cap,k)=>1+Math.min(cap,k);
  // At most n times in a wave.
  function ydDnTimes(k,n){
    const d=fl.dn||(fl.dn={});
    if((d['n'+k]||0)>=n)return false;
    d['n'+k]=(d['n'+k]||0)+1;return true;
  }
  const ydDnMark=k=>{(fl.dn||(fl.dn={}))[k]=fl.time};
  const ydDnSince=(k,sec)=>!!fl.dn&&fl.dn[k]!==undefined&&fl.time-fl.dn[k]<=sec;
  function ydDnGreed(v,x,y){
    const dg=addGreed(v*mods.greedMult);if(!(dg>0))return;
    greedOrbs(x,y,dg);floatTile(x,y,L('Chciwość ×','Greed ×')+fmt2(fl.greed),'#f2b94b',14,-.6,'greed');
  }
  const ydDnHere=r=>o=>o===r;

  // One entry for everything the new elements report: a hero, the element and its room.
  function ydDnEvent(k,h,it,r){
    if(!ydDnLive())return;
    const m=mods;
    if(r===undefined)r=it?roomOf(it.x,it.y):h?h.room:-1;
    switch(k){
      case 'held':
        ydDnStamp(h,'held');ydDnMark('held');
        if(m.dnHinges)ydDhCool(m.dnHinges,ydDnHere(h.room));break;
      case 'push':ydDnStamp(h,'push');h.dn.pushes=(h.dn.pushes||0)+1;break;
      case 'land':if(m.dnTreadmill)fl.items.forEach(o=>{if(o.type==='pushfloor'&&!o.disabled)ydDbRefresh(o,m.dnTreadmill)});break;
      case 'lure':ydDnStamp(h,'lure');break;
      case 'doll':
        ydDnStamp(h,'doll');
        if(m.dnLullaby)ydDhCool(m.dnLullaby,ydDnHere(r));
        if(m.dnHush&&ydDnTimes('Hush',4))satietyAdd(m.dnHush,'dnHush');break;
      case 'idol':if(m.dnPilgrim)ydDhCool(m.dnPilgrim,ydDnHere(r));break;
      case 'coins':if(m.dnShiny)ydDhCool(m.dnShiny,ydDnHere(r));break;
      case 'frost':ydDnStamp(h,'frost');break;
      case 'spark':
        if(m.dnStormfront)fl.items.forEach(o=>{
          if(o.type!=='stormjar'||o===it||o.disabled)return;
          const n=t3B(o)?2:3,q=Math.min(n,(o.ncQ||0)+Math.max(1,Math.round(m.dnStormfront)));
          if(q>(o.ncQ||0)){o.ncQ=q;floatTile(o.x,o.y,q>=n?L('Naładowany!','Charged!'):q+'/'+n,'#9fd6ff',13,-.8)}
        });break;
      case 'cuff':if(m.dnBail&&ydDnTimes('Bail',1)){gainEssence(null,m.dnBail,'essDrop');floatHero(h,'+'+fmt2(m.dnBail)+L(' Esencji',' Essence'),'#adfff4',13,-1)}break;
      case 'gulp':ydDnStamp(h,'gulp');if(m.dnTwoStomachs&&ydDnTimes('Gulp',3))satietyAdd(m.dnTwoStomachs,'dnTwoStomachs');break;
      case 'spit':ydDnStamp(h,'spit');break;
      case 'toll':
        if(m.dnCut)ydDbMembers(r,o=>{if(MONSTERS[o.type]&&FAMILY_OF[o.type]==='green')ydDbHeal(o,m.dnCut)});
        if(m.dnTollBill&&ydDnTimes('Toll',5))ydDnGreed(m.dnTollBill,it.x,it.y);
        if(m.dnTip&&ydDnTimes('Tip',4))satietyAdd(m.dnTip,'dnTip');break;
      case 'hoard':if(m.dnBackVault&&ydDnTimes('Hoard',4))ydDnGreed(m.dnBackVault,it.x,it.y);break;
      case 'chest':   // it: the second pair of hands, if there was one
        if(m.dnFingers)setStatus(h,'bleed',Math.min(12,m.dnFingers),'heavychest');
        if(m.dnTwoKeys&&it&&!it.dead&&ydDnTimes('Keys',3))ydDnGreed(m.dnTwoKeys,h.tx,h.ty);break;
      case 'mara':ydDnStamp(h,'mara');break;
      case 'sign':
        ydDnMark('sign');
        if(m.dnShortcut)ydDhCool(m.dnShortcut,ydDnHere(r));
        if(m.dnQuarrel)alive().forEach(o=>{if(o.room===r)addFear(o,m.dnQuarrel,null,'dnQuarrel')});break;
      case 'grave':
        if(m.dnFlowers)gainEssence(null,m.dnFlowers,'essDrop');
        satietyAdd(m.dnMemorial,'dnMemorial');break;
      case 'tracks':ydDhCool(m.dnDetour);break;
      case 'holy':if(m.dnBranded)setStatus(h,'marked',Math.min(16,m.dnBranded),'falseidol');break;
      case 'bomb':if(m.dnBuffet&&ydDnTimes('Buffet',3))satietyAdd(m.dnBuffet,'dnBuffet');break;
      case 'bombBack':if(m.dnRefund)setStatus(h,'marked',Math.min(16,m.dnRefund),'gargoyle');break;
      case 'forget':
        ydDnMark('forget');(fl.dn.rooms||(fl.dn.rooms={}))[r]=1;
        if(m.dnAgain&&ydDnTimes('Again',4)){const t=fl.rooms[r].tiles[0];ydDnGreed(m.dnAgain,t[0],t[1])}
        if(m.dnSweet&&ydDnTimes('Sweet',3))satietyAdd(m.dnSweet,'dnSweet');break;
      case 'sip':if(m.dnAftertaste)addFear(h,m.dnAftertaste,null,'dnAftertaste');break;
      case 'theft':
        if(m.dnReveille&&fl.stats.crystalTaken===1)fl.rooms.forEach(R=>{if(R.rk==='guard')ydDbMembers(R.id,o=>ydDbRefresh(o,m.dnReveille))});break;
      case 'flee':if(m.dnWhiteFlag&&inB('brokenbanner',h.room)&&ydDnTimes('Flag',3))satietyAdd(m.dnWhiteFlag,'dnWhiteFlag');ydDnPass(h);break;
      case 'death':ydDnPass(h);break;
    }
  }
  // The Wake: the Mark goes to the nearest one left.
  function ydDnPass(h){
    if(!mods.dnWake||!(fl.time<(h.markUntil||-1)))return;
    const o=alive().filter(q=>q!==h&&q.room===h.room&&!statusOn(q,'marked')).sort((a,b)=>hdist(a,h)-hdist(b,h))[0];
    if(o)setStatus(o,'marked',Math.min(12,mods.dnWake),'mourner');
  }
  function ydDnAfterFire(it){   // a trap went off (not a monster)
    const jar=mods.dnLeyden,ret=mods.dnRetort&&FAMILY_OF[it.type]==='alch';
    if(!jar&&!ret)return;
    let spark=false;
    ydDbMembers(slotRoom(it.type,it.x,it.y),o=>{
      if(jar&&o.type==='stormjar'&&o!==it&&(o.ncQ||0)<(t3B(o)?2:3))spark=true;
      if(ret&&o.type==='jelly')ydDbHeal(o,mods.dnRetort);
    });
    if(spark)ydDbRefresh(it,jar);
  }
  // The trap he was pushed onto, and a boulder that has already met a few of them.
  const ydDnLand=()=>1+(mods.dnRound||0);
  const ydDnRoll=o=>1+(mods.dnSnowball||0)*Math.min(3,Math.max(0,o.hit.size-1));

  function ydDnReaction(h,k){
    if(k!=='frost'||!mods.dnGlacier||!ydDnLive())return;
    for(const o of alive())if(o!==h&&o.room===h.room)setStatus(o,'slow',Math.min(6,mods.dnGlacier),'frostbreath');
  }
  function ydDnDown(m){
    if(!mods.dnCortege||!ydDnLive()||FAMILY_OF[m.type]!=='undead')return;
    const r=roomOf(m.x,m.y);
    if(m.type!=='mourner'&&!ydNcRoomHas('mourner',r))return;
    for(const h of alive())if(h.room===r)addFear(h,mods.dnCortege,null,'dnCortege');
  }

  // Power of an element that is about to act.
  function ydDnCast(it,opt){
    if(!ydDnLive()||opt?.echo||opt?.choir)return 1;
    const m=mods,t=it.type,trap=!!TRAPS[t],family=FAMILY_OF[t],r=slotRoom(t,it.x,it.y);
    if(!fl.rooms[r])return 1;
    const rt=rtOf(r),has=k=>!!ydNcRoomHas(k,r);
    const inRoom=f=>alive().some(h=>h.room===r&&f(h));
    const other=k=>[...fl.items.values()].some(o=>o.type===k&&!o.disabled&&!(MONSTERS[k]&&!ydNcAct(o))&&slotRoom(k,o.x,o.y)===r);
    let k=0;
    if(m.dnCopper&&t==='stormjar')k+=m.dnCopper*Math.min(4,alive().filter(h=>h.room===r&&statusOn(h,'wet')).length);
    if(m.dnBowling&&(t==='ogre'&&other('boulder')||t==='boulder'&&other('ogre')))k+=m.dnBowling;
    if(m.dnScrapyard&&(t==='mimic'&&other('junkheap')||t==='junkheap'&&other('mimic')))k+=m.dnScrapyard;
    if(family==='fire'){
      if(m.dnFurnace&&has('slaggolem'))k+=m.dnFurnace;
      if(m.dnHeartburn&&inB('gargoyle',r))k+=m.dnHeartburn;
      if(m.dnHotHeart&&(trap||t==='slaggolem')&&ydDhHungry())k+=m.dnHotHeart;
    }
    if(family==='haunt'){
      if(m.dnBadDream&&has('mara'))k+=m.dnBadDream;
      if(m.dnHowl&&rt==='draft')k+=m.dnHowl;
    }
    if(family==='undead'){
      if(m.dnBlackVeil&&inRoom(h=>statusOn(h,'marked')))k+=m.dnBlackVeil;
      if(m.dnDigger&&inB('gravestone',r))k+=m.dnDigger;
    }
    if(m.dnFlutter&&DRIFT[t]&&rt==='dark')k+=m.dnFlutter;
    if(m.dnRedAlert&&rkOf(r)==='guard'&&fl.heroes.some(h=>h.crystal&&!h.dead&&!h.fled))k+=m.dnRedAlert;
    if(trap){
      if(m.dnLid&&inRoom(h=>h.state==='loot'&&h.lootIt?.type==='heavychest'))k+=m.dnLid;
      if(m.dnCrowd&&inB('signpost',r)&&alive().filter(h=>h.room===r).length>=3)k+=m.dnCrowd;
      if(m.dnColdTrail&&inB('falsetracks',r)&&!it.detected)k+=m.dnColdTrail;
      if(fl.dn?.rooms?.[r]){delete fl.dn.rooms[r];if(m.dnFirstTime)k+=m.dnFirstTime}
    }
    if(!(k>0))return 1;
    k=Math.min(1.4,k);
    floatTile(it.x,it.y,'+'+Math.round(100*k)+'%','#ffcb71',12,-1);
    return 1+k;
  }
  function ydDnCd(it){
    const m=mods;
    if(!(m.dnKeyRing||m.dnFerment||m.dnBellows||m.dnNightShift))return 1;
    const r=slotRoom(it.type,it.x,it.y),family=FAMILY_OF[it.type];let k=0;
    if(m.dnKeyRing&&family==='mech'&&ydNcRoomHas('jailer',r))k+=m.dnKeyRing;
    if(m.dnFerment&&family==='alch'&&inB('stalealembic',r))k+=m.dnFerment;
    if(m.dnBellows&&family==='fire'&&rtOf(r)==='heat')k+=m.dnBellows;
    if(m.dnNightShift&&rkOf(r)==='guard')k+=m.dnNightShift;
    return 1-Math.min(.45,k);
  }

  // A wound. The boulder and the heap also leave something behind.
  function ydDnHit(h,a,kind,src,dtp){
    if(!ydDnLive()||!(a>0))return a;
    const m=mods,trap=kind==='trap',monster=kind==='monster',t=src?.type,rt=rtOf(h.room);
    let k=0;
    if(trap){
      if(m.dnDust&&fl.time<(h.blindUntil||-1))k+=m.dnDust;
      if(m.dnIndigestion&&ydDnAt(h,'spit',4)){k+=m.dnIndigestion;delete h.dn.spit}
      if(m.dnStopThief&&h.ncLure?.kind==='loot')k+=m.dnStopThief;
      if(m.dnOwnTrail&&h.type==='ranger'&&inB('falsetracks',h.room))k+=m.dnOwnTrail;
      if(m.dnDoorAjar&&h.crystal&&rt==='draft')k+=m.dnDoorAjar;
      if(t==='boulder'){
        if(m.dnMoss)setStatus(h,'marked',Math.min(9,m.dnMoss),'boulder');
        if(m.dnGravel)for(const o of alive())if(o!==h&&o.room===h.room)addFear(o,m.dnGravel,null,'dnGravel');
      }
      if(t==='junkheap'&&m.dnNail)setStatus(h,'bleed',Math.min(9,m.dnNail),'junkheap');
      if(t==='stormjar'&&m.dnAmber)setStatus(h,'dazed',Math.min(3.5,m.dnAmber),'stormjar');
    }
    if(monster){
      if(m.dnBackDoor&&ydNcHeld(h))k+=m.dnBackDoor;
      if(m.dnDeserter&&h.fear>=.5*h.courage&&inB('brokenbanner',h.room))k+=m.dnDeserter;
    }
    if((trap||monster)&&m.dnStiff&&rt==='draft'&&ydDnTight(h))k+=m.dnStiff;
    if((trap||monster)&&m.dnIcicles&&dtp==='pierce'&&ydDnAt(h,'frost',3))k+=m.dnIcicles;
    if(m.dnMould&&dtp==='poison'&&inB('stalealembic',h.room))k+=m.dnMould;
    if(m.dnTinder&&dtp==='fire'&&rt==='heat')k+=m.dnTinder;
    return a*ydDnSum(1,k);
  }
  // Blows landing on a monster.
  function ydDnGuard(o,dmg){
    const m=mods;
    if(!ydDnLive()||!(m.dnRollCall||m.dnTempered||m.dnMoth||m.dnMineMine||m.dnStew||m.dnEmber))return dmg;
    const r=roomOf(o.x,o.y);let k=0;
    if(m.dnRollCall&&o.type==='jailer'&&alive().some(h=>h.room===r&&(rooted(h)||caged(h))))k+=m.dnRollCall;
    if(m.dnTempered&&ydNcStill(o))k+=m.dnTempered;
    if(m.dnMoth&&o.type==='mara')k+=m.dnMoth;
    if(m.dnMineMine&&o.type==='hoarder'&&(o.ncCarry||[...fl.items.values()].some(i=>LOOT_KIND[i.type]&&roomOf(i.x,i.y)===r)))k+=m.dnMineMine;
    if(m.dnStew&&rkOf(r)==='guard')k+=m.dnStew;
    if(m.dnEmber&&rtOf(r)==='dark')k+=m.dnEmber;
    return dmg*(1-Math.min(.7,k));
  }

  function ydDnFear(h,a){
    if(!ydDnLive()||!(a>0))return a;
    const m=mods,r=h.room,rt=rtOf(r);let k=0;
    if(m.dnPeephole&&ydNcHeld(h))k+=m.dnPeephole;
    if(m.dnTears&&ydDnAt(h,'doll',6))k+=m.dnTears;
    if(m.dnNumb&&ydDnAt(h,'frost',5))k+=m.dnNumb;
    if(m.dnSeasick&&ydDnAt(h,'push',5))k+=m.dnSeasick;
    if(m.dnInsomnia&&ydDnAt(h,'mara',15))k+=m.dnInsomnia;
    if(m.dnWhoAreYou&&ydDnSince('forget',10))k+=m.dnWhoAreYou;
    if(m.dnWrongTurn&&h.lost)k+=m.dnWrongTurn;
    if(m.dnManacles&&ydDnTight(h)&&ydNcRoomHas('jailer',r))k+=m.dnManacles;
    if(m.dnCinders&&statusOn(h,'burn')&&(ydNcRoomHas('slaggolem',r)||inB('gargoyle',r)))k+=m.dnCinders;
    if(m.dnNotFunny&&!h.swallow&&ydNcRoomHas('jelly',r,o=>o.ncIn!=null))k+=m.dnNotFunny;
    if(m.dnNoChange&&!(h.gold>0)&&ydNcRoomHas('bridgetroll',r))k+=m.dnNoChange;
    if(m.dnCarved&&run.ncGrave&&inB('gravestone',r))k+=m.dnCarved;
    if(m.dnTatters&&inB('brokenbanner',r)&&[...fl.items.values()].some(o=>MONSTERS[o.type]&&ydNcAct(o)&&roomOf(o.x,o.y)===r))k+=m.dnTatters;
    if(m.dnHeresy&&(h.type==='priest'||h.type==='paladin')&&inB('falseidol',r))k+=m.dnHeresy;
    if(m.dnScorch&&statusOn(h,'burn')&&inB('gargoyle',r))k+=m.dnScorch;
    if(m.dnWhistle&&rt==='draft')k+=m.dnWhistle;
    if(m.dnHoldHands&&h.alone&&rt==='dark')k+=m.dnHoldHands;
    return a*ydDnSum(1.1,k);
  }
  function ydDnDread(h,g,fear){
    if(!ydDnLive()||!(g>0))return g;
    const m=mods,r=h.room,rt=rtOf(r);let k=0;
    if(m.dnNoExit&&fl.dn?.held!==undefined&&ydDnRunning(h))k+=m.dnNoExit;
    if(m.dnEmptyRoom&&h.ncLure&&fl.time<h.ncLure.until)k+=m.dnEmptyRoom;
    if(m.dnDejaVu)k+=m.dnDejaVu*Math.min(5,h.dn?.pushes||0);
    if(m.dnCompress&&ydDnAt(h,'frost',5))k+=m.dnCompress;
    if(m.dnSandman&&h.state==='rest')k+=m.dnSandman;
    if(m.dnLastWill&&statusOn(h,'marked'))k+=m.dnLastWill;
    if(m.dnEnvy&&(h.state==='loot'&&h.lootIt?.type==='heavychest'||h.ncLure?.kind==='chest'))k+=m.dnEnvy;
    if(m.dnAllRoads&&ydDnSince('sign',10))k+=m.dnAllRoads;
    if(m.dnRout&&ydDnRunning(h)&&inB('brokenbanner',r))k+=m.dnRout;
    if(m.dnVinegar&&h.type==='alchemist'&&inB('stalealembic',r))k+=m.dnVinegar;
    if(m.dnSweat&&rt==='heat'&&statusOn(h,'burn'))k+=m.dnSweat;
    if(m.dnStayAWhile&&h.dn)k+=m.dnStayAWhile*['lure','push','gulp','held'].filter(w=>h.dn[w]!==undefined).length;
    if(fear){
      if(m.dnPitchBlack&&rt==='dark')k+=m.dnPitchBlack;
    }else{
      if(m.dnOffering&&inB('falseidol',r))k+=m.dnOffering;
      if(m.dnFever&&rt==='heat'&&ydDhHungry())k+=m.dnFever;
    }
    return g*ydDnSum(1,k);
  }
  function ydDnGreedParts(parts){
    if(mods.dnJunkFair&&fl)parts.push([UPG.dnJunkFair.name,mods.dnJunkFair*Math.min(3,[...fl.items.values()].filter(o=>o.type==='junkheap'&&!o.temp).length)]);
  }
