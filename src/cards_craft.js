  // Architecture. Distance is the shortest path from the entrance,
  // independent of the order in which the rooms were excavated.
  ydAddon('dcLantern','c','fear','soul catacomb lantern',.12,
    'Blady płomień','Pale Flame','nowe sale','new rooms',
    'Pierwszy strach w każdej sali poza wejściem daje +0,12 Grozy. Do 4 sal na bohatera.',
    'The first scare in each room past the entrance grants +0.12 Dread. Up to 4 rooms per hero.',{theme:'depth'});
  ydAddon('dcHallClock','c','power','steel catacomb hourglass',1.5,
    'Długie przejście','Long Passage','korytarze','corridors',
    'Aktywacja w korytarzu wydłuża czas na kolejny ruch combo o 1,5 s.',
    'A trigger in a corridor adds 1.5 s to the next combo window.',{theme:'depth'});
  ydAddon('dcFork','c','greed','gold tower+roots compass',.06,
    'Rozstaje','Crossroads','rozwidlenia','junctions',
    'Każda sala połączona z co najmniej 3 innymi daje +0,06 Chciwości na start. Do 3 sal.',
    'Each room linked to at least 3 others adds 0.06 starting Greed. Up to 3 rooms.',{theme:'depth',stage:2});
  ydAddon('dcCircle','r','greed','violet eclipse maze',.12,
    'Ouroboros','Ouroboros','pętle','loops',
    'Każde przejście domykające nową pętlę w lochu daje +0,12 Chciwości na start. Do 2 pętli.',
    'Each link that closes a new loop in the dungeon adds 0.12 starting Greed. Up to 2 loops.',{theme:'depth',stage:2});
  ydAddon('dcBackWall','r','power','ash cave+chains spikes',.30,
    'Pod ścianą','Cornered','ślepe zaułki','dead ends',
    'Pierwsza aktywacja w każdym ślepym zaułku ma +30% mocy. Pomija salę wejściową.',
    'The first trigger in each dead end gets +30% power. Excludes the entrance room.',{theme:'depth'});
  ydAddon('dcBasement','c','fear','violet catacomb stairs',.14,
    'Podziemia','Undercroft','głęboki strach','deep fear',
    'Strach w salach oddalonych o co najmniej 3 przejścia od wejścia daje +14% Grozy.',
    'Fear in rooms at least 3 links from the entrance yields +14% Dread.',{theme:'depth',stage:2});
  ydAddon('dcTwinDoor','r','power','rose vitrail key',.16,
    'Podwójna pieczęć','Double Seal','wystrój sali','room decor',
    'W pokoju z komnatą i klimatem każda aktywacja ma +16% mocy.',
    'Every trigger in a room with both a lair and a mood gets +16% power.',{theme:'depth',stage:3,req:()=>fl?.rooms?.some(r=>r.rk&&r.rt)});
  ydAddon('dcBlackMap','l','ess','toxic forest+thorns parchment compass',1.2,
    'Fałszywa mapa','False Map','zgubieni','lost heroes',
    'Zgubienie i rozdzielenie dają o 120% więcej Grozy od 2. przejścia w głąb lochu, wcześniej o 15% mniej.',
    'Being lost or split up yields +120% Dread at least 2 links in, but −15% closer to the entrance.',{theme:'depth',unique:true,stage:3});

  // Timing. Bonuses are measured on the combo clock, including quiet rooms.
  ydAddon('dcAntiphon','c','power','fire forge+chains ogre spikes',.18,
    'Antyfona','Antiphon','zmiana ról','switch roles',
    'Zmiana pułapki na potwora lub potwora na pułapkę w tym samym combo daje +18% mocy tej aktywacji.',
    'Switching from trap to monster or monster to trap in one combo gives that trigger +18% power.',{theme:'combo',stage:2,req:()=>Object.keys(MONSTERS).some(t=>run.unlocked.has(t))});
  ydAddon('dcWaltz','c','power','violet vitrail bard clock',.22,
    'Krwawy walc','Bloody Waltz','combo 3 i 6','combo 3 and 6',
    'Aktywacje przy combo 3 lub 6 mają +22% mocy.',
    'Triggers at combo 3 or 6 gain +22% power.',{theme:'combo'});
  ydAddon('dcRelay','r','power','soul tower+storm stairs bolt',1,
    'Sztafeta','Relay','w głąb','go deeper',
    'Raz na combo zyskujesz +1 do combo, gdy następna aktywacja jest dalej od wejścia niż poprzednia.',
    'Once per combo, gain +1 combo when the next trigger is farther from the entrance.',{theme:'combo',unique:true,fixed:true});
  ydAddon('dcOverture','c','power','ice nave bell hourglass',1.25,
    'Uwertura','Overture','otwarcie','opener',
    'Pierwsza aktywacja daje +1,25 s na dalsze combo. Przy combo 4 lub wyższym masz o 0,5 s mniej.',
    'Opening a combo adds 1.25 s to its window. At combo 4 or higher the window loses 0.5 s.',{theme:'combo',unique:true});
  ydAddon('dcLoom','r','power','steel gears+web gears',1.15,
    'Krosno','Loom','układ ABA','ABA sequence',
    'Powrót do typu A po jednym innym typie B w tym samym combo daje +1,15 s na kolejny ruch.',
    'Returning to type A after a single different type B in one combo adds 1.15 s to the next window.',{theme:'combo',stage:2});
  ydAddon('dcDrum','l','power','gold vitrail chorus',.055,
    'Orkiestra','Orchestra','rody w combo','family combo',
    'Za każdy ród użyty wcześniej w tym combo aktywacja ma +5,5% mocy. Do 3 rodów.',
    'A trigger gains +5.5% power per family used earlier in the combo. Up to 3 families.',{theme:'combo',stage:2});
  ydAddon('dcEncore','c','power','rose nave+chains bell',.13,
    'Zmiana tonacji','Key Change','jedna sala','one room',
    'Zmiana typu w tej samej sali w trakcie combo daje +13% mocy nowej aktywacji.',
    'Switching types in the same room mid-combo gives the new trigger +13% power.',{theme:'combo'});
  ydAddon('dcFermata','r','fear','rose eclipse mask hourglass',.9,
    'Fermata','Fermata','szczyt combo','combo peak',
    'Pierwszy strach przy combo 7 daje +0,9 Grozy. Raz na combo.',
    'The first scare at combo 7 grants +0.9 Dread. Once per combo.',{theme:'combo',stage:2});
  ydAddon('dcVelvet','l','fear','violet vitrail mask',.40,
    'Aksamitny cios','Velvet Blow','długi pokaz','long show',
    'Od combo 4 aktywacje mają o 20% mniej mocy, a strach daje o 40% więcej Grozy.',
    'At combo 4 or higher, triggers have 20% less power and fear yields 40% more Dread.',{theme:'combo',unique:true,stage:2});
  ydAddon('dcDirge','r','hero','ash eclipse+grave wanderer bell',2,
    'Na pożegnanie','Parting Song','ucieczka','flight',
    'Po wypłoszeniu bohatera następna aktywacja dostaje +2 do combo. Premie nie kumulują się.',
    'Scare off a hero to give the next trigger +2 combo. Does not stack.',{theme:'combo',unique:true,fixed:true,stage:2});

  // Loot. A sighting is a distinct event, even when the party leaves
  // a treasure in place for another adventurer to collect.
  ydAddon('dcBright','c','greed','gold eclipse coin',.90,
    'Pierwszy błysk','First Glint','pierwsze złoto','first gold',
    'Pierwsze złoto zauważone w tej fali daje o 90% więcej Chciwości.',
    'The first gold spotted this wave yields +90% Greed.',{theme:'loot',req:'loot'});
  ydAddon('dcCurio','r','greed','ice vault potion coins',.38,
    'Osobliwości','Curiosities','różne skarby','varied loot',
    'Zauważony skarb daje +38% Chciwości, jeśli jest innego rodzaju niż poprzedni.',
    'Spotting a different kind of treasure than the previous one grants +38% Greed.',{theme:'loot',stage:2,req:()=>new Set(Object.keys(LOOT_KIND).filter(t=>run.unlocked.has(t)).map(t=>LOOT_KIND[t])).size>=2});
  ydAddon('dcBones','c','greed','ash catacomb corpse bag',.85,
    'Spadek','Inheritance','rzeczy poległych','fallen gear',
    'Widok ekwipunku poległego bohatera daje +85% Chciwości.',
    'Spotting a fallen hero’s gear yields +85% Greed.',{theme:'loot',stage:4});
  ydAddon('dcWeight','c','fear','gold thorns bag chains',.18,
    'Ciężar złota','Weight of Gold','pełna sakwa','full purse',
    'Strach bohatera niosącego złoto daje o 18% więcej Grozy.',
    'Fear yields +18% Dread while the hero carries gold.',{theme:'loot',req:'loot'});
  ydAddon('dcReceipt','r','fear','rose vault parchment blood',.42,
    'Pokwitowanie','Receipt','po zebraniu','after pickup',
    'Po zebraniu łupu kolejny strach tego bohatera daje +0,42 Grozy. Premie nie kumulują się.',
    'After collecting loot, that hero’s next scare grants +0.42 Dread. Does not stack.',{theme:'loot',req:'loot'});
  ydAddon('dcFirstChamber','c','greed','soul vault+catacomb chest key',.27,
    'Szlak skarbów','Treasure Trail','nowe skarbce','new vaults',
    'Pierwszy skarb zauważony w każdej sali daje +27% Chciwości.',
    'The first treasure spotted in each room grants +27% Greed.',{theme:'loot',req:'loot'});
  ydAddon('dcColdCoins','r','greed','ice frost+vault coins mask',.55,
    'Zimny pot','Cold Sweat','strach 50%','50% fear',
    'Widok skarbu daje +55% Chciwości, gdy znalazca ma strach równy co najmniej połowie odwagi.',
    'Spotting treasure grants +55% Greed if the finder’s fear is at least half their courage.',{theme:'loot',req:'loot'});
  ydAddon('dcRansom','r','power','gold gears hourglass coins',1.4,
    'Wykup czasu','Buy Time','skarb w combo','loot mid-combo',
    'Pierwszy skarb zauważony w trakcie każdego combo wydłuża je o 1,4 s.',
    'The first treasure spotted during each combo extends it by 1.4 s.',{theme:'loot',req:'loot',stage:2});

  // Workshop. Read the actual ordered deck, excluding Heart gifts. A copy
  // from Copyist can increase the benefit but never adds a new deck slot.
  ydAddon('dcBookends','c','greed','steel vault book lock',.17,
    'Klamra','Bookends','krańce talii','deck ends',
    'Jeśli pierwsza i ostatnia karta mają tę samą rzadkość, +0,17 Chciwości. Min. 3 karty bez darów.',
    'Gain +0.17 Greed if the first and last cards share a rarity. At least 3 cards, ignoring gifts.',{theme:'craft',stage:2});
  ydAddon('dcTriptych','l','greed','gold vitrail book crown',.38,
    'Tryptyk','Triptych','trzy rzadkości','three rarities',
    'Trzy kolejne karty w talii w układzie zwykła, rzadka, legendarna dają +0,38 Chciwości. Raz, bez darów.',
    'Three adjacent cards in common, rare, legendary order give +0.38 Greed. Once, ignoring gifts.',{theme:'craft',stage:3});
  ydAddon('dcAwl','r','shop','fire forge+seal hammer book',2,
    'Złoty szew','Golden Stitch','tańsza fuzja','cheaper fusion',
    'W sklepie karta rzadka lub legendarna, która od razu połączy się w ★, kosztuje o 2 Esencje mniej.',
    'A rare or legendary shop card that will immediately fuse into a ★ costs 2 less Essence.',{theme:'craft',unique:true,fixed:true,stage:2});
  ydAddon('dcBargain','c','shop','ash vault balance coins',3,
    'Ostatnia cena','Final Offer','po odświeżeniu','after rerolls',
    'Po 2 odświeżeniach oferty w tej fali karty w sklepie kosztują o 3 Esencje mniej.',
    'After 2 rerolls this wave, shop cards cost 3 less Essence.',{theme:'craft',unique:true,fixed:true,stage:2});
  ydAddon('dcCommoner','c','greed','steel tower drawers parchment',.04,
    'Tani nakład','Cheap Print','zwykłe karty','common cards',
    'Każda zwykła karta w talii bez ★ daje +0,04 Chciwości. Do 4 kart, bez darów.',
    'Each common card without a ★ in your deck adds 0.04 Greed. Up to 4 cards, ignoring gifts.',{theme:'craft',stage:2});
  ydAddon('dcBinder','r','power','rose forge+chains book',.10,
    'Introligator','Bookbinder','sąsiedzi ★','★ neighbours',
    'Każda karta ★ tuż obok tej karty w talii daje +10% mocy aktywacji. Pomija dary.',
    'Each ★ card directly beside this card in your deck grants +10% trigger power. Ignores gifts.',{theme:'craft',stage:2});
  ydAddon('dcOverbook','r','greed','gold vault drawers key',.08,
    'Antykwariat','Curio Shop','schowek','stash',
    'Każda rzadkość kart w schowku daje +0,08 Chciwości. Do 3 rzadkości.',
    'Gain +0.08 Greed per distinct rarity in the stash. Up to 3 rarities.',{theme:'craft',stage:2});
  ydAddon('dcAmbit','r','power','fire gears+forge hammer spikes',.34,
    'Uczeń mistrza','Apprentice','poziom 3 do 1','level 3 to 1',
    'Aktywacja na poziomie 1 tuż po aktywacji na poziomie 3 w tym samym combo ma +34% mocy.',
    'A level 1 trigger immediately after a level 3 trigger in the same combo gains +34% power.',{theme:'craft',stage:2});
  ydAddon('dcArtificer','c','power','steel forge hourglass gear',.36,
    'Zegarmistrz','Clocksmith','ulepszenia','upgrades',
    'Aktywacja daje +0,36 s na kolejny ruch combo za każdy poziom powyżej 1. Do 2 poziomów.',
    'Each trigger adds 0.36 s to the next combo window per level above 1. Up to 2 levels.',{theme:'craft'});

  // Family runes. Never count level zero as a rune. Improve the bonus
  // provided by a rune rather than multiplying the entire item's strength.
  ydAddon('dcTwinned','r','power','ice seal mirrors',.30,
    'Bliźniacze ryty','Twin Sigils','równe poziomy','equal levels',
    'Runa jest o 30% silniejsza, jeśli przynajmniej jeden inny ród ma runę na tym samym poziomie.',
    'A rune is 30% stronger if another family has a rune of the same level.',{theme:'runes',stage:2});
  ydAddon('dcDiscount','c','shop','soul forge pick shards',2,
    'Pierwszy szlif','First Cut','pierwsza runa','first rune',
    'Pierwszy poziom runy każdego rodu kosztuje o 2 Esencje mniej.',
    'The first rune level of each family costs 2 less Essence.',{theme:'runes',unique:true,fixed:true,stage:2});
  ydAddon('dcTapestry','r','greed','violet thorns+seal frame',.22,
    'Gobelin rodów','Family Tapestry','trzy rody','three families',
    'Z runami co najmniej 3 rodów zyskujesz +0,22 Chciwości na początku fali.',
    'With runes in at least 3 families, gain +0.22 Greed at the start of the wave.',{theme:'runes',stage:2});
  ydAddon('dcEcho','c','power','violet storm+seal bell',.32,
    'Zew rodu','Family Call','debiut rodu','family debut',
    'Pierwsza aktywacja każdego rodu z runą ma +32% mocy. Raz na ród na falę.',
    'Each family with a rune gets +32% power on its first trigger each wave.',{theme:'runes',stage:2});
  ydAddon('dcOnly','l','power','rose eclipse+seal crown',.70,
    'Jedynak','Only Child','jeden ród','one family',
    'Jeśli masz runy tylko jednego rodu, ich premie są o 70% silniejsze.',
    'If only one family has runes, its rune bonuses are 70% stronger.',{theme:'runes',unique:true,stage:2,req:()=>ydDcFamilies()<=1});
  ydAddon('dcBlank','c','power','ice gears+seal parchment',.22,
    'Czysta karta','Blank Slate','bez runy','no rune',
    'Ród bez runy zyskuje +22% mocy aktywacji tuż po rodzie z runą w tym samym combo.',
    'A family without a rune gets +22% trigger power right after one with a rune in the same combo.',{theme:'runes',stage:2});
  ydAddon('dcEtch','r','power','toxic roots+seal hammer',.38,
    'Głęboki ryt','Deep Cut','młodsze runy','junior runes',
    'Jeśli masz runę na poziomie 3 lub wyższym, runy poziomu 1 i 2 są o 38% silniejsze.',
    'If you have a level 3 or higher rune, level 1 and 2 runes are 38% stronger.',{theme:'runes',stage:2});
  ydAddon('dcSpare','c','shop','gold forge+seal coins',1,
    'Odpryski','Offcuts','kolejne runy','rune upgrades',
    'Po odświeżeniu sklepu w tej fali poziomy run od 2 do 5 kosztują o 1 Esencję mniej.',
    'After a shop reroll this wave, rune levels 2 to 5 cost 1 less Essence.',{theme:'runes',unique:true,fixed:true,stage:2});
  ydAddon('dcEtchedGate','r','power','soul seal+chains bars key',1,
    'Sojusz rodów','Family Pact','zmiana rodu','switch family',
    'Raz na combo zyskujesz +1 do combo przy zmianie rodu, jeśli oba rody mają runy.',
    'Once per combo, switching families grants +1 combo if both families have runes.',{theme:'runes',unique:true,fixed:true,stage:2});

  function ydDcDread(g,stat,h,timed){
    const m=mods;
    // A hound killing its quarry also scores scarePts. Only an actual
    // escape queues the combo reward.
    if(stat==='scarePts'&&m.dcDirge&&h?.fled)fl.dcDirge=true;
    if(!h)return g;
    if(stat==='lootPts'&&m.dcReceipt)h.dcReceipt=true;
    if(m.dcBlackMap&&(stat==='lostPts'||stat==='splitPts')){
      return g*(fl.rooms[h.room]?.dist>=2?1+m.dcBlackMap:.85);
    }
    if(stat!=='fearPts'||!(m.dcLantern||m.dcBasement||m.dcFermata||m.dcVelvet||m.dcWeight||m.dcReceipt))return g;
    const r=fl.rooms[h.room],combo=comboNow();
    let extra=0,bonus=0;
    if(m.dcLantern&&r?.kind==='room'&&r.dist>0){
      const seen=h.dcLights??=new Set();
      if(seen.size<4&&!seen.has(r.id)){seen.add(r.id);extra+=m.dcLantern;}
    }
    if(m.dcBasement&&r?.kind==='room'&&r.dist>=3)bonus+=m.dcBasement;
    if(m.dcFermata&&combo===7&&fl.dcFermata!==fl.kRun){
      fl.dcFermata=fl.kRun;
      extra+=m.dcFermata;
    }
    if(m.dcVelvet&&combo>=4)bonus+=m.dcVelvet;
    if(m.dcWeight&&h.gold>0)bonus+=m.dcWeight;
    if(m.dcReceipt&&h.dcReceipt){h.dcReceipt=false;extra+=m.dcReceipt;}
    const factor=1+Math.min(1,bonus);
    if(timed)timed.amount*=factor;
    return g*factor+extra;
  }
  function ydDcGreedParts(parts){
    const m=mods;
    if(!(m.dcFork||m.dcCircle||m.dcBookends||m.dcTriptych||m.dcCommoner||m.dcOverbook||m.dcTapestry))return;
    const give=(id,count)=>{if(count>0)parts.push([UPG[id].name,m[id]*count]);};
    if(m.dcFork&&fl){
      const n=fl.rooms.filter(r=>r.kind==='room'&&r.doors.filter(d=>!d.entrance).length>=3).length;
      give('dcFork',Math.min(3,n));
    }
    if(m.dcCircle&&run.layout){
      // Every connected layout needs exactly (rooms - 1) links.
      give('dcCircle',Math.min(2,run.layout.edges.size-run.layout.cells.size+1));
    }
    if(m.dcBookends||m.dcTriptych||m.dcCommoner){
      const deck=run.deck.filter(id=>!isGift(id)),rar=deck.map(id=>UPG[id]?.rar).join('');
      if(m.dcBookends&&rar.length>=3&&rar[0]===rar[rar.length-1])give('dcBookends',1);
      if(m.dcTriptych&&rar.includes('crl'))give('dcTriptych',1);
      if(m.dcCommoner)give('dcCommoner',Math.min(4,deck.filter(id=>UPG[id]?.rar==='c'&&!isFused(id)).length));
    }
    if(m.dcOverbook)give('dcOverbook',new Set((run.stash||[]).map(id=>UPG[id]?.rar).filter(Boolean)).size);
    if(m.dcTapestry&&ydDcFamilies()>=3)give('dcTapestry',1);
  }
  function ydDcSight(it,by,kind){
    const m=mods;
    let bonus=0;
    if(it.body!=null)kind='body';
    if(m.dcBright&&kind==='gold'&&!fl.dcBright){fl.dcBright=true;bonus+=m.dcBright;}
    if(m.dcCurio){
      if(fl.dcLoot&&fl.dcLoot!==kind)bonus+=m.dcCurio;
      fl.dcLoot=kind;
    }
    if(m.dcBones&&kind==='body')bonus+=m.dcBones;
    if(m.dcFirstChamber){
      const r=roomOf(it.x,it.y),seen=fl.dcVaults??=new Set();
      if(fl.rooms[r]?.kind==='room'&&!seen.has(r)){seen.add(r);bonus+=m.dcFirstChamber;}
    }
    if(m.dcColdCoins&&by&&by.fear>=.5*by.courage)bonus+=m.dcColdCoins;
    if(m.dcRansom&&comboLive()&&fl.dcRansom!==fl.kRun){
      fl.dcRansom=fl.kRun;
      fl.comboWinNow=(fl.comboWinNow||S.comboWin)+m.dcRansom;
    }
    return 1+Math.min(3,bonus);
  }

  // fireRaw has advanced the count but still exposes the previous type,
  // room and clock. kRun is incremented once when a new combo starts.
  const ydDcNeutral={power:1,time:0};
  function ydDcFire(it){
    const m=mods;
    if(!(m.dcHallClock||m.dcBackWall||m.dcTwinDoor||m.dcAntiphon||m.dcWaltz||m.dcRelay||
         m.dcOverture||m.dcLoom||m.dcDrum||m.dcEncore||m.dcVelvet||m.dcDirge||m.dcBinder||
         m.dcAmbit||m.dcArtificer||m.dcEcho||m.dcBlank||m.dcEtchedGate))return ydDcNeutral;
    const type=it.type,level=it.lvl||1,room=slotRoom(type,it.x,it.y),r=fl.rooms[room];
    const prev=comboLive()?fl.lastTrapType:null,family=FAMILY_OF[type];
    let steps=0,power=0,time=0;
    if(m.dcDirge&&fl.dcDirge){fl.dcDirge=false;steps+=m.dcDirge;}
    if(prev){
      if(m.dcRelay&&fl.dcRelay!==fl.kRun&&r?.dist>fl.rooms[fl.lastTrapRoom]?.dist){
        fl.dcRelay=fl.kRun;
        steps+=m.dcRelay;
      }
      if(m.dcEtchedGate&&fl.dcEtchedGate!==fl.kRun&&family!==FAMILY_OF[prev]&&famLv(type)&&famLv(prev)){
        fl.dcEtchedGate=fl.kRun;
        steps+=m.dcEtchedGate;
      }
      if(m.dcAntiphon&&!!MONSTERS[prev]!==!!MONSTERS[type])power+=m.dcAntiphon;
      if(m.dcEncore&&prev!==type&&r?.kind==='room'&&room===fl.lastTrapRoom)power+=m.dcEncore;
      if(m.dcLoom&&type===fl.dcBeforeLast&&type!==prev)time+=m.dcLoom;
      if(m.dcAmbit&&fl.dcLevel===3&&level===1)power+=m.dcAmbit;
      if(m.dcBlank&&family&&!famLv(type)&&famLv(prev))power+=m.dcBlank;
    }
    if(m.dcLoom)fl.dcBeforeLast=prev;
    if(m.dcAmbit)fl.dcLevel=level;
    for(let i=0;i<steps&&fl.combo<7;i++){fl.combo++;comboOrbs(it.x,it.y);}
    if(m.dcWaltz&&(fl.combo===3||fl.combo===6))power+=m.dcWaltz;
    if(m.dcOverture)time+=!prev?m.dcOverture:fl.combo>=4?-.5:0;
    if(m.dcDrum){
      if(!prev||!fl.dcBand)fl.dcBand=new Set();
      power+=m.dcDrum*Math.min(3,fl.dcBand.size);
      if(family)fl.dcBand.add(family);
    }
    if(m.dcHallClock&&r?.kind==='hall')time+=m.dcHallClock;
    if(m.dcBackWall&&r?.kind==='room'&&r.dist>0&&r.doors.length===1){
      const seen=fl.dcEnds??=new Set();
      if(!seen.has(room)){seen.add(room);power+=m.dcBackWall;}
    }
    if(m.dcTwinDoor&&r?.rk&&r.rt)power+=m.dcTwinDoor;
    if(m.dcBinder){
      const i=run.deck.indexOf('dcBinder');
      for(const id of [run.deck[i-1],run.deck[i+1]])if(id&&!isGift(id)&&isFused(id))power+=m.dcBinder;
    }
    if(m.dcArtificer)time+=m.dcArtificer*Math.min(2,level-1);
    if(m.dcEcho&&famLv(type)){
      const seen=fl.dcDebuts??=new Set();
      if(!seen.has(family)){seen.add(family);power+=m.dcEcho;}
    }
    if(m.dcVelvet&&fl.combo>=4)power-=.20;
    return {power:1+Math.min(1,power),time:Math.min(4,time)};
  }

  function ydDcFamilies(){
    return Object.values(run?.famLv||{}).filter(n=>n>0).length;
  }
  function ydDcRune(t,n){
    const m=mods;
    if(!m||!(m.dcTwinned||m.dcOnly||m.dcEtch))return 1;
    const self=FAMILY_OF[t],levels=run.famLv;
    let solo=true,twin=false,senior=false;
    for(const f in levels){
      if(f===self||!levels[f])continue;
      solo=false;
      if(levels[f]===n)twin=true;
      if(levels[f]>=3)senior=true;
    }
    const boost=(solo?m.dcOnly:0)+(twin?m.dcTwinned:0)+(senior&&n<=2?m.dcEtch:0);
    return 1+Math.min(1,boost);
  }
  function ydDcRunePrice(lv){
    const discount=!lv?mods?.dcDiscount:run?.shop?.rerolls>0?mods?.dcSpare:0;
    return 5+lv-(discount||0);
  }
  function ydDcShop(u){
    if(!mods||!run||u.kind!=='card')return 0;
    let discount=run.shop?.rerolls>=2?mods.dcBargain:0;
    if(mods.dcAwl&&u.rar!=='c'&&fuses(u))discount+=mods.dcAwl;
    return -discount;
  }
