  function ydCodexMechanics(row){
    row(L('Chciwość','Greed'),L(
      'Chciwość rośnie, gdy bohaterowie zauważą skarb, a potem gdy go podniosą. Połóż monety przed pułapkami, żeby od razu zarabiać więcej Esencji.',
      'Greed rises when heroes spot treasure and again when they pick it up. Place coins before your traps to earn more Essence from the first hit.'
    ),ydPixelIcon('vault'));
    row(L('Groza','Dread'),L(
      'Im dalej od wejścia, tym więcej Grozy dają rany i strach. Każdy z pierwszych czterech przedmiotów w plecaku bohatera dodaje 25% Grozy za rany.',
      'Wounds and scares earn more Dread deeper in the dungeon. Each of the first four items in a hero’s pack adds 25% to the Dread from wounds.'
    ),ydPixelIcon('skit'));
    row(L('Combo','Combo'),L(
      'Uruchamiaj na przemian różne pułapki lub zdolności potworów, zanim skończy się czas. Każdy krok dodaje 0,25 do mnożnika całej serii, aż do ×2,5. W Zębatkach liczą się też powtórki.',
      'Alternate traps or monster abilities before the timer runs out. Each step adds 0.25 to the multiplier for the whole chain, up to ×2.5. In a Gears room, repeats count too.'
    ),ydPixelIcon('combos'));
    row(L('Esencja','Essence'),L(
      'Pomnóż Grozę przez Chciwość i Combo, żeby oszacować zysk z serii. Esencję wydajesz na budowę, ulepszenia i zakupy. Zachowaj zapas na wypadek, gdyby Gloomheart wciąż był głodny po fali.',
      'Multiply Dread by Greed and Combo to estimate what a chain earns. Spend Essence on building, upgrades and shopping. Keep some in reserve in case the Gloomheart is still hungry after the wave.'
    ),ydPixelIcon('heart'));
    row(L('Pułapki','Traps'),L(
      'Pułapki ranią, trzymają, osłabiają lub straszą. Spowolnij drużynę Siecią w zasięgu Portretu, żeby wycisnąć więcej strachu bez dobijania rannych.',
      'Traps hurt, bind, weaken or scare. Slow the party with a Web in range of a Portrait to squeeze out more fear without finishing off wounded heroes.'
    ),ydPixelIcon('gallery'));
    row(L('Potwory','Monsters'),L(
      'Potwory walczą, wspierają lub straszą. Ustaw goblina tuż za drzwiami, a za nim szamana, który go uleczy. Duch krąży wokół bohaterów i straszy ich bez blokowania drogi.',
      'Monsters fight, support or scare. Place a goblin just inside the door and back it up with a shaman to heal it. Ghosts circle heroes and scare them without blocking their path.'
    ),ydPixelIcon('den'));
    row(L('Obiekty','Objects'),L(
      'Skrzynia blokuje drogę i mieści Proch, Mimika albo Pozytywkę. Budowle dobieraj do drużyny. Runa chroni pułapki przed magami, a Ołtarz osłabia leczenie w pokoju.',
      'A Crate blocks the way and can hold Gunpowder, a Mimic or a Music Box. Pick buildings to counter the party. A Rune protects traps from mages, while an Altar weakens healing in the room.'
    ),ydPixelIcon('hammer'));
    row(L('Typy obrażeń','Damage types'),L(
      'Obrażenia mogą być kłute, obuchowe, od ognia, trucizny lub porażenia. Klasa i budowa ciała zmieniają odporności. Wojownik lepiej znosi Kolce, ale mocniej odczuje cios ogra.',
      'A hero’s class and physique affect resistance to piercing, blunt, fire, poison and shock damage. A warrior resists Spikes but takes more damage from an ogre’s blow.'
    ),ydPixelIcon('play'));
    row(L('Reakcje','Reactions'),L(
      'Najpierw uruchom Zalewnię, potem Runę piorunów. Piorun zada Mokremu bohaterowi o 60% więcej obrażeń i przeskoczy na innych Mokrych w pokoju.',
      'Trigger a Floodgate before a Lightning Rune. Lightning deals 60% more damage to a Wet hero and jumps to other Wet heroes in the room.'
    ),ydPixelIcon('oddities'));
    row(L('Komnaty','Lairs'),L(
      'Pasująca komnata daje cechę A nawet przed ulepszeniem. W Zbrojowni wybierz dla Kolców gałąź B na III poziomie, by korzystać z obu cech i zyskać 25% mocy.',
      'A matching lair grants trait A even before you upgrade. In an Armory, choose branch B for level III Spikes to get both traits and 25% more power.'
    ),ydPixelIcon('archive'));
    row(L('Karty','Cards'),L(
      'Karty w talii działają stale, jednorazowe od razu po zdobyciu. Drugi egzemplarz zwykłej karty wzmacnia ją przez fuzję. Za każdy poziom Gloomhearta wybierasz w sklepie darmowy Dar, który nie zajmuje miejsca w talii.',
      'Deck cards stay active, while instant cards take effect on pickup. A second copy of a regular card fuses with the first. Each Gloomheart level gives you a free Gift at the shop that takes no deck slot.'
    ),ydPixelIcon('deck'));
    row(L('Motywy kart','Card themes'),L(
      'Znak na karcie pokazuje jej motyw, a licznik nad talią - ile kart masz z każdego. W kampanii jedna oferta w sklepie często pasuje do najmocniejszego motywu albo daje fuzję. Wypróbuj Czułą ranę i Wahadło głodu. Po 10 s udręki bohater odzyska część PŻ, a jeśli wytrzyma 15 s, nakarmi Gloomheart.',
      'The sign on a card shows its theme, and the counter above the deck shows how many cards you hold of each. In the campaign one shop offer often matches your strongest theme or gives a fusion. Pair Tender Wound with Hunger Pendulum. A hero heals after 10 s of torment and feeds the Gloomheart if they last 15 s.'
    ),ydPixelIcon('deck'));
    row(L('Runy rodów','Family runes'),L(
      'Runa ze sklepu wzmacnia całą rodzinę od razu, aż do V poziomu. Runa Bestii przyda się zarówno pająkom, jak i Sieciom.',
      'A shop rune immediately strengthens a whole family, up to level V. A Beasts rune benefits both spiders and Webs.'
    ),ydPixelIcon('rune'));
    row(L('Album','Album'),L(
      'W Skarbcu otwórz Kolekcję kart. Album pamięta zdobyte karty i runy ze wszystkich wypraw, nawet po sprzedaży kart. Za korony ulepszysz całą kategorię lub oprawisz wybraną kartę.',
      'Open Card collection in the Vault. The Album remembers cards and runes across runs, even if you sell a card. Spend Crowns to upgrade a category or frame a favourite card.'
    ),ydPixelIcon('manual'));
  }
  function ydCodexLore(row){
    row(L('Dzikie Gloomhearty','Wild Gloomhearts'),L(
      'Gloomhearty pojawiają się w ziemi samoistnie. Gdy jeden zaczyna bić pod wioską, w piwnicach rodzą się potwory, a na schodach wyrastają kolce.',
      'Gloomhearts grow naturally underground. When one starts beating beneath a village, monsters hatch in cellars and spikes sprout from the stairs.'
    ),ydPixelIcon('heart'));
    row(L('Overlordzi','Overlords'),L(
      'Overlordzi organizują wyprawy po dzikie Gloomhearty. Wokół każdego budują loch, żeby utrzymać Gloomheart przy życiu i uchronić go przed sprzedażą i przerobieniem na surowiec.',
      'Overlords send expeditions to retrieve wild Gloomhearts. They build a dungeon around each one to keep it alive and out of the hands of merchants who would sell it for parts.'
    ),ydPixelIcon('study'));
    row(L('Gildia','The Guild'),L(
      'Gildia chce usunąć Gloomhearty z okolicy. Zbiera zgłoszenia, wyznacza nagrody i wysyła bohaterów nawet do strzeżonych lochów. Tam, gdzie Overlord widzi życie do ocalenia, Gildia widzi zagrożenie i cenny towar.',
      'The Guild wants Gloomhearts removed. It collects reports, posts bounties and sends heroes even into guarded dungeons. Where an Overlord sees a life worth saving, the Guild sees a threat and a valuable commodity.'
    ),ydPixelIcon('defense'));
    row(L('Bohaterowie','Heroes'),L(
      'Jedni schodzą pod ziemię, żeby ich dzieci mogły bezpiecznie zejść do piwnicy. Inni już liczą złoto za wyniesiony Gloomheart. W drodze do wyjścia jedni i drudzy mają pełne ręce roboty.',
      'Some venture underground so their children can go safely into the cellar. Others are already counting the bounty. Both still have to carry the Gloomheart back out.'
    ),ydPortrait({type:'thief'}));
    row(L('Pamięć uciekinierów','Survivors remember'),L(
      'Bohater, który raz nadepnął na kolce za drzwiami, potrafi ostrzec kolejną drużynę. A gdy sam wraca, bywa, że niesie Twoje własne łupy i ma z Tobą osobiste porachunki.',
      'Step on spikes behind a door and you remember to warn the next party. Some survivors come back in person, carrying your own treasure and a grudge.'
    ),ydPixelIcon('map'));
    row(L('Twój Gloomheart','Your Gloomheart'),L(
      'Jako Overlord musisz karmić Gloomheart. Przetrzymaj bohaterów w lochu jak najdłużej. Im więcej bólu i strachu zaznają za życia, tym więcej Esencji zdobędziesz dla Gloomhearta.',
      'As an Overlord you must feed the Gloomheart. Keep heroes alive in your dungeon for as long as possible. The more pain and fear they experience, the more Essence you can earn for the Gloomheart.'
    ),ydPixelIcon('eat'));
  }
  function ydCodexSurvivors(row){
    row(L('Pamięć uciekinierów','Survivors remember'),L(
      'Jeśli ktoś wyjdzie żywy, następne drużyny mogą poznać układ komnat i położenie łupów. Każdy uciekinier opowiada o maksymalnie trzech pułapkach, które najbardziej go zraniły lub przestraszyły.',
      'If anyone escapes alive, later parties can learn the layout and loot locations. Each survivor can report up to three traps that caused them the most pain or fear.'
    ),ydPixelIcon('map'));
    row(L('Nieaktualne plotki','Outdated rumours'),L(
      'Wieści o pułapkach mogą przetrwać przez dwie kolejne fale. Przenieś zapamiętane kolce za następne drzwi. Drużyna może rozpoznać zasadzkę, jeśli zostawisz ją w tym samym miejscu. Podczas budowy małe oko nad pułapką znaczy, że gildia o niej wie. Gdy stawiasz lub przenosisz pułapkę, przekreślone oko pokazuje miejsce, gdzie bohaterowie spodziewają się pułapki, której już tam nie ma.',
      'Reports of traps can last for the next two waves. Move those familiar Spikes to the next doorway. The party may spot the ambush if you leave it where it was. While you build, a small eye over a trap means the guild knows about it. While you place or move a trap, a struck out eye marks a spot where heroes expect one that is no longer there.'
    ),ydPixelIcon('traps'));
    if(!ydDemo){
      row(L('Powrót po łupy','Returning heroes'),L(
        'Po dwóch lub trzech falach uciekinier może wrócić silniejszy, z dwoma najlepszymi trofeami. To, co go przepłoszyło, może stać się jego fobią. Ciężkie rany mogą go uodpornić.',
        'Two or three waves later a survivor may return stronger, carrying their two best trophies. What frightened them away may become a phobia. Severe wounds can build resistance.'
      ),ydPortrait({type:'ranger'}));
      row(L('Zawzięty bohater','Vengeful hero'),L(
        'Po drugiej udanej ucieczce bohater może się na Ciebie zawziąć. Pamięta odwiedzone komnaty i rozpoznaje znajome pułapki. Może nawet poprowadzić następną drużynę.',
        'A hero who escapes twice may turn vengeful. They remember rooms they visited, recognise familiar traps and can even lead the next party.'
      ),ydPixelIcon('chase'));
    }
    row(L('Gildia czyta raporty','The Guild studies reports'),L(
      'Gildia dobiera specjalistów do Twojej obrony. Sprawdź skład drużyny w Zwiadzie. Gdy Gildia przebije wyłom, bohaterowie mogą ominąć pierwsze komnaty. Załataj go za Esencję albo przygotuj zasadzkę przy nowym wejściu.',
      'The Guild sends specialists to counter your defences. Scout the party before each wave. A breach lets heroes bypass early rooms. Spend Essence to seal it or ambush them at their new entrance.'
    ),ydPixelIcon('defense'));
  }
