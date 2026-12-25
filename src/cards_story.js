  // 0.38. These effects change the order, a veteran or a discovery, not
  // general monster damage, generic income, or the strength of old rumours.
  // Keep the unit counter at 1. Its recipient owns the unit (s, %, Essence).
  function ydStoryCard38(id,rar,fuse,art,theme,pl,en,req) {
    const [name,tag,text]=pl.split('|'),[nameEN,tagEN,textEN]=en.split('|');
    ydAddon('story'+id,rar,fuse,art,1,name,nameEN,tag,tagEN,text,textEN,{theme,stage:3,fixed:id==='rumor6',req:()=>run.wave>=2&&req()});
  }
  const ydOffersOrder38=()=>!run.daily&&!run.tutorial&&run.wave>=2&&stageOf()>=3;
  const ydOffersDen38=()=>[...fl.items.values()].some(m=>MONSTERS[m.type]&&!m.temp);
  const ydOffersFind38=()=>!!run.finds38&&Object.values(run.finds38).some(x=>!x.buried);
  ydStoryCard38('order1','r','ess','gold tower+seal parchment coins','craft',
    'Złamana pieczęć|za cały plan|Udaremnij wszystkie kroki jednego planu gildii, a dostaniesz 5 Esencji.',
    'Broken Seal|foil a whole plan|Thwart every step of one guild plan to earn 5 Essence.',ydOffersOrder38);
  ydStoryCard38('order2','c','ess','rose tower target sword','hunt',
    'Wolny etat|za specjalistę|Śmierć specjalisty z planu gildii daje 2 Esencji.',
    'Vacancy|specialist bounty|Earn 2 Essence when the guild’s designated specialist dies.',ydOffersOrder38);
  ydStoryCard38('rumor1','c','power','violet moon+forest bard parchment','control',
    'Głuchy telefon|zmyślone historie|Szansa, że ocalały coś zmyśli, rośnie o 3 p.p. Łącznie najwyżej 55%.',
    'Whisper Chain|tall tales|Survivors are 3 percentage points more likely to make things up, up to 55%.',ydOffersOrder38);
  ydStoryCard38('rumor2','c','ess','soul nave book coins','craft',
    'Sprostowanie|za kłamstwo|Pierwsza zdemaskowana plotka w każdej fali daje 2 Esencji.',
    'Printed Correction|exposed lies|The first rumour disproved each wave earns 2 Essence.',ydOffersOrder38);
  ydStoryCard38('goal1','r','power','ash gears+chains clock lock','control',
    'Ostatni rygiel|wolniejszy cel|Praca przy każdym celu misji trwa o 1 s dłużej. Nie dotyczy polowania na weterana.',
    'One More Bolt|slow their mission|Work on any mission objective takes 1 extra second. Hunting a veteran is unaffected.',ydOffersOrder38);
  ydStoryCard38('goal2','r','power','gold vault chest shield','loot',
    'Podwójne dno|mniejsza strata|Po udanym rabunku skarbca drużyna zabiera o 4 p.p. mniej z sakiewki.',
    'False Bottom|protect your purse|Vault raiders steal 4 percentage points less from your purse.',ydOffersOrder38);
  ydStoryCard38('veteran1','c','fear','soul moon+grave warlord crown','dread',
    'Pieśń o bestii|sława za ucieczkę|Potwór, który spłoszy bohatera, dostaje 1 dodatkowy punkt sławy.',
    'Ballad of the Beast|fame for a rout|A monster that scares a hero into fleeing earns 1 extra fame.',ydOffersDen38);
  ydStoryCard38('veteran2','l','power','rose forge+seal skull shield','pack',
    'Pamięć mięśni|nauka po porażce|Pokonany potwór ma 20% szans, by walka liczyła się do jego historii.',
    'Muscle Memory|learn from defeat|A fallen monster has a 20% chance to count the fight toward its history.',ydOffersDen38);
  ydStoryCard38('find1','c','ess','gold cave+chains pick coins','depth',
    'Prawo znalazcy|za odkrycie|Odkrycie ukrytego miejsca przy kopaniu daje 4 Esencji.',
    'Finder’s Fee|discovery reward|Unearth a hidden site to earn 4 Essence.',()=>!!run.finds38&&Object.values(run.finds38).some(x=>!x.seen));
  ydStoryCard38('find2','r','fear','violet cave+grave scream skull','dread',
    'Echo poprzednika|strach przy odkryciu|Pierwszy kontakt bohatera z danym odkryciem w każdej fali wywołuje 3 strachu.',
    'Echoes Below|fear at hidden sites|Each hero gains 3 fear on first contact with a site each wave.',ydOffersFind38);
  ydStoryCard38('find3','c','power','ice cave+web clock pick','control',
    'Grząski wykop|poślizg przy odkryciu|Pierwszy kontakt z odkrytym miejscem w fali spowalnia bohatera na 1 s.',
    'Loose Footing|slow at hidden sites|Each hero slows for 1 second on first contact with a site each wave.',ydOffersFind38);
  ydStoryCard38('order3','c','power','ice tower+web parchment clock','control',
    'Pomyłka kuriera|spóźniony marsz|Pierwszy członek wyprawy gildii w komnacie zwalnia na 2 s. Raz na falę.',
    'Late Courier|delayed march|The first guild raider to enter a chamber slows for 2 seconds. Once per wave.',ydOffersOrder38);
  ydStoryCard38('order4','r','fear','rose tower+moon target gaze','dread',
    'Czerwony atrament|piętno specjalisty|W ostatniej fali planu gildii specjalista dostaje piętno na 8 s, gdy wejdzie do komnaty.',
    'Red Ink|marked specialist|On the last wave of a guild plan, the specialist is marked for 8 seconds on entering their first chamber.',ydOffersOrder38);
  ydStoryCard38('order5','c','hero','ash tower+forest party parchment','hunt',
    'Forsowny marsz|zmiana rozkazu|Po zmianie rozkazu pierwsza trójka intruzów w komnatach traci po 7 wytrzymałości.',
    'Forced March|revised orders|On a revised order, the first three raiders to enter chambers lose 7 stamina each.',ydOffersOrder38);
  ydStoryCard38('order6','r','fear','violet nave+chains warlord bell','dread',
    'Dzwon na zbiórkę|strach w szeregu|Raz na falę pierwsza para z wyprawy gildii w jednej komnacie dostaje po 5 strachu.',
    'Muster Bell|fear in the ranks|Once per wave the first two guild raiders together in a chamber gain 5 fear each.',ydOffersOrder38);
  ydStoryCard38('rumor3','c','power','ash gears+seal spikes parchment','control',
    'Zamazana mapa|słabsze raporty|Prawdziwe meldunki ocalałych o pułapkach tracą 14 punktów wiarygodności, do minimum 5.',
    'Smudged Map|weaker reports|True trap reports from survivors lose 14 credibility, down to a minimum of 5.',ydOffersOrder38);
  ydStoryCard38('rumor4','r','power','gold nave+seal bard crown','craft',
    'Złotousty świadek|mocniejsze kłamstwa|Zmyślone meldunki ocalałych zyskują 16 punktów wiarygodności, do maksimum 100.',
    'Silver Tongue|credible lies|Invented reports from survivors gain 16 credibility, up to 100.',ydOffersOrder38);
  ydStoryCard38('rumor5','r','hero','violet moon+chains book lock','control',
    'Spór o drogę|błąd na mapie|Pierwszy intruz, który obali meldunek o miejscu pułapki, traci dostęp do przedmiotów na 5 s w tej fali.',
    'Wrong Turn|map dispute|The first raider each wave to disprove a trap location cannot use items for 5 seconds.',ydOffersOrder38);
  ydStoryCard38('rumor6','c','power','soul forest+moon gang book','pack',
    'Błąd w rachubie|mniejsze stada|W prawdziwych meldunkach ocalałych liczebność każdej grupy potworów maleje o 1, do minimum 1.',
    'Bad Headcount|smaller packs|Survivors undercount each monster group by 1 in true reports, down to a minimum of 1.',ydOffersOrder38);
  ydStoryCard38('goal3','c','hero','steel nave+chains lock clock','control',
    'Zacięty zamek|zajęte ręce|Kto pierwszy zacznie pracę przy celu misji, nie może używać przedmiotów przez 4 s.',
    'Jammed Lock|hands full|The first raider to start work on the mission objective cannot use items for 4 seconds.',ydOffersOrder38);
  ydStoryCard38('goal4','c','hero','ash vault+gears hammer chains','control',
    'Żeliwna klapa|wysiłek przy celu|Rozpoczęcie pracy przy celu misji odbiera pierwszemu wykonawcy 10 wytrzymałości.',
    'Iron Hatch|strenuous work|The first raider to start work on the mission objective loses 10 stamina.',ydOffersOrder38);
  ydStoryCard38('goal5','r','fear','violet tower+grave wanderer gaze','dread',
    'Bez asysty|samotny wykonawca|Jeśli na początku pracy przy celu w komnacie jest tylko jeden intruz, dostaje 10 strachu.',
    'No Backup|lone operative|If only one raider is in the chamber when work on the objective begins, they gain 10 fear.',ydOffersOrder38);
  ydStoryCard38('goal6','l','power','steel gears+seal gear spikes','combo',
    'Przeciwwaga|pobudka pułapek|Początek pracy przy celu skraca o 2 s odnowienie pułapek w komnacie. Raz na misję.',
    'Counterweight|wake the traps|Starting work on the objective cuts 2 seconds off trap cooldowns in that chamber. Once per mission.',ydOffersOrder38);
  ydStoryCard38('veteran3','c','power','rose forge+grave warlord target','hunt',
    'Stary przeciwnik|skupienie weterana|Po pierwszym trafieniu w fali potwór z pamiątką skupia się na trafionym wrogu na 4 s.',
    'Old Adversary|veteran focus|After the first hit each wave, a monster with a memento focuses on that target for 4 seconds.',ydOffersDen38);
  ydStoryCard38('veteran4','r','power','steel forge+chains skull shield','pack',
    'Druga skóra|osłona weterana|Po pierwszym trafieniu w fali potwór z pamiątką otrzymuje osłonę na 5 s.',
    'Second Skin|veteran cover|A monster with a memento gains cover for 5 seconds after its first hit each wave.',ydOffersDen38);
  ydStoryCard38('veteran5','c','hero','gold grave+seal ogre crown','pack',
    'Ciężar sławy|cios sławy|Potwór z co najmniej 3 punktami sławy odbiera pierwszemu trafionemu w fali 6 wytrzymałości.',
    'Weight of Fame|famous blow|A monster with at least 3 fame drains 6 stamina from the first raider it hits each wave.',ydOffersDen38);
  ydStoryCard38('veteran6','r','power','ice roots+chains warlord heart','hunt',
    'Przysięga straży|pościg za sercem|Raz na falę każdy potwór z pamiątką może spowolnić nosiciela kryształu na 2 s, gdy go trafi.',
    'Watchman’s Oath|heart pursuit|Once per wave each monster with a memento can slow the crystal carrier for 2 seconds on hit.',ydOffersDen38);
  ydStoryCard38('find4','c','power','ice cave+storm whirlpool pick','fire',
    'Przeciek|woda w wykopie|W każdym odkrytym miejscu pierwszy intruz w fali moknie na 6 s. Woda gasi ogień.',
    'Seepage|flooded dig|At each hidden site the first raider each wave gets wet for 6 seconds. Water puts out fire.',ydOffersFind38);
  ydStoryCard38('find5','r','fear','rose cave+seal gaze target','dread',
    'Ślad sadzy|piętno drugiego|Drugi intruz w każdym odkrytym miejscu dostaje piętno na 6 s. Raz na miejsce w fali.',
    'Soot Trail|second mark|The second raider to visit each hidden site is marked for 6 seconds each wave.',ydOffersFind38);
  ydStoryCard38('find6','c','hero','gold cave+roots bag pick','loot',
    'Głęboki muł|brzemię złota|Każdy intruz ze złotem traci 8 wytrzymałości przy pierwszej wizycie w danym odkryciu w fali.',
    'Deep Silt|burden of gold|Raiders carrying gold lose 8 stamina on their first visit to each site each wave.',ydOffersFind38);
  ydStoryCard38('find7','c','hero','soul cave+seal shards clock','control',
    'Głodna żyła|odpływ many|Pierwszy użytkownik magii przy każdym odkryciu w fali traci 9 many.',
    'Hungry Vein|mana drain|The first magic user at each hidden site each wave loses 9 mana.',ydOffersFind38);
  ydStoryCard38('find8','r','power','ash cave+web skull gaze','control',
    'Tuman pyłu|pył na oczach|Pierwszy intruz przy każdym odkryciu w fali nie wykrywa nowych pułapek przez 3 s.',
    'Dust Cloud|dust in the eyes|The first raider at each site each wave cannot spot new traps for 3 seconds.',ydOffersFind38);
  ydStoryCard38('find9','l','fear','violet cave+moon bell scream','dread',
    'Wtóre echo|szybki następca|Jeśli drugi intruz dotrze do odkrycia do 4 s po pierwszym, dostaje 9 strachu. Raz na miejsce w fali.',
    'Second Echo|close pursuit|If the second raider reaches a site within 4 seconds of the first, they gain 9 fear. Once per site each wave.',ydOffersFind38);
