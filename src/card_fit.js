  // "Pasuje do Twojego lochu" (0.37.0): every card gets a rating with a reason, so every card can be recommended.
  // Two sources: the elements the card works with (CARD_NEEDS, the card's own req / needs / all) and, for the cards that name no
  // element, a signal: a number the game already keeps about the last waves, the dungeon or the deck.
  // States: ok (fits), part (partly or weakly), any (works everywhere, nothing says more yet), no (nothing to work with now).
  const YD_ROOT = ['web','snare','spider','cage','trapdoor','coffin','flood','oilslick','tar','frostbreath','jelly','jailer','knobless','r_swamp','r_ice'];
  const YD_PIERCE = Object.keys(DMG_OF).filter(t => DMG_OF[t] === 'pierce'), YD_VENOM = ['spider','miasma','zombie','shaman','jelly'];
  const YD_FIT_ALSO = {dbBarbs:['spikes'], doubleedge:YD_ROOT, dbSputter:YD_VENOM, dbSludge:YD_PIERCE, tarsulfur:YD_PIERCE, dbTremor:MON_T, cageghost:null, dbSilk:null};
  // A room effect that only doubles a card which works anywhere.
  const YD_FIT_ANY = {body:'r_hush'};
  const YD_FIT_SIGNS = {
    // what the heroes' torment is made of
    fear:'haunt nightmares:phobia dread heartdread dfOpening dfWhisper dfRefrain dfSilence dfOmen dfOpera dhVeil dhResonance dfInk dfCounterpoint dcVelvet dcLantern chronicle:fled heartcry dfDuet dcFermata dhRitual dfRumour:fear',
    fled:'harvest echo panic screams fearcrown dfStampede dfThorns dhFarewell dhToll dhLastWord dcDirge dfRetell dfReunion:lost',
    pain:'weakspot dfThread dfWitness dfTruce dfInterest dfPoise dfMidnight dfMute dfDrip dfOperaGlass dhNurse dhRibs dhMirror dhPendulum dhWinding dhBell dhHour dhLull lonewolf:lost dfGuilt dfIntermission:fear',
    spare:'dfMercy dfPortions dbMercy',
    trauma:'scars dfScars',
    kills:'soul blood hunger:spikekill granary bloodpact:steady lastgasp badnews bloodcredit bloodbath skulls:kills execdiary dcBones',
    monkill:'kingsfeast',
    lost:'lonely maze isolation dfFog dfVigil dfFootfall dfLostChoir dfBleak dcBlackMap',
    phobia:'anatomy oddbodies',
    back:'memories survivors dfReturn dfGrudge dfFamiliar dfLegends dhEchoes',
    // the Gloomheart
    theft:'curse heavycrystal secondheart dfChain dfAmbush dfHounds dhChain dhBeacon dhScream dhAmbush',
    guard:'warden', heartroom:'heartroom heartpulse',
    sated:'heartbeat dhFrost dhRelay gluttony heartecho pantry',
    hungry:'fasting lastbreath stoneheart dhFeast',
    tithe:'tithe glutton',
    steady:'fever infamous glass wager bank risinglegend cursedcrown croesus heartgreed',
    early:'income tempered:traps essence heartcore',
    purse:'usurer',
    react:'chainreact dhCrucible dhSpiral dxRecipe',
    combo:'rhythm bloodflow dcHallClock dcWaltz dcRelay dcOverture dcLoom dcDrum dcEncore dcAmbit:upg dcArtificer:upg dhConduct dhChorus dhKeeper dhArtery dbRelay:both dbRelayBack:both dcAntiphon:both',
    // the dungeon
    traps:'cooldown echofire calm overload quickarm trails lure deaf:fear', elems:'heartguide heartpatience sharedmech:traps suicide:disarm', disarm:'disarm',
    mons:'dbSentry dbBrothers dbStand dbThorns dbBandage:greens dbCoalition', both:'dbBarricade dbTripwire',
    kinds:'collector', few:'miser minimalist', upg:'gilded', upable:'darkforge', fams:'palette', dmg:'arsenal',
    loot:'cursed:items coins goldendream dcCurio', build:'dig mole cheapwalls', rooms:'depth thickwalls dcFork dcCircle dcBackWall onemore',
    deep:'dcBasement dhLantern dhBeaconDeep', themed:'dcTwinDoor', arrows:'dbQuills dbRedTrail',
    // the deck, the shop, the runes
    slots:'broker luckydraw darklore patron dcBargain dcAwl:pairs', full:'pawnshop deepstash', stash:'hoard dcOverbook', check:'gambler heartmem',
    cards:'resonance copyist soulmirror', commons:'dcCommoner', stars:'dcBinder dhGlass', order:'dcBookends dcTriptych', noble:'dhSilence',
    runes:'dcEcho dcEtchedGate dcTapestry dhGems dcTwinned dcEtch dcBlank dcOnly', runebuy:'dcDiscount dcSpare', monrune:'dbRunic dhBloodline',
    // bosses, omens and the endless part
    boss:'dqBounty dqKneel dqExample', bossdown:'dqWall', omen:'dqSign dqAlmanac dqSuperstition dqAugur', clear:'dqClear', late:'dqDeeper', laws:'dqLawbook', held:'dqVeteran'
  };
  const ydSignOf = {};
  for (const [sign,ids] of Object.entries(YD_FIT_SIGNS)) for (const x of ids.split(' ')) { const [id,other] = x.split(':'); ydSignOf[id] = other || sign; }

  // With none of these the card does nothing at all.
  const YD_FIT_EMPTY = new Set(['traps','mons','greens','elems','both','guard','loot','arrows','runes','monrune','stash','stars','themed','upg','cards','laws']);

  // One picture of the run for all cards on the screen: the last three waves, the dungeon, the deck.
  function ydFitView() {
    const live = [...fl.items.values()].filter(it => !it.temp && !it.dropped && ITEMS[it.type]), act = live.filter(it => ACTIVE[it.type]);
    const waves = (run.waves || []).filter(w => !w.partial).slice(-3), S = k => waves.reduce((n,w) => n + (w.stats?.[k] || 0),0), pts = {}, used = new Set();
    for (const w of waves) { for (const [id,n] of ydWavePts(w)) pts[id] = (pts[id] || 0) + n; Object.keys(w.items || {}).forEach(id => used.add(id)); }
    const cards = run.deck.filter(id => UPG[id]?.kind === 'card' && !isGift(id)), fam = Object.values(run.famLv || {}).filter(v => v > 0);
    return {live, act, traps:act.filter(it => TRAPS[it.type]), mons:act.filter(it => MONSTERS[it.type]), waves, S, pts, used, cards, fam,
      count:t => live.filter(it => it.type === t).length, heroes:waves.reduce((n,w) => n + w.heroes.length,0), dead:waves.reduce((n,w) => n + w.heroes.filter(h => h.out === 'dead').length,0),
      best:Object.entries(pts).sort((a,b) => b[1] - a[1]).slice(0,3).filter(x => x[1] > 0).map(x => x[0])};
  }
  // sign -> [value, enough, what it says when it fits, what it says when it does not, needs a finished wave]
  const YD_FIT_RULES = {
    fear:v => { const f = v.S('fearPts') + v.S('scarePts'), all = f + v.S('dmgPts') + v.S('killPts'), n = all ? Math.round(100 * f / all) : 0; return [n,35,L('strach daje Ci {n}% Grozy','fear brings {n}% of your Dread'),L('strach daje na razie {n}% Grozy','fear brings only {n}% of your Dread so far'),1]; },
    pain:v => { const d = v.S('dmgPts'), all = d + v.S('fearPts') + v.S('scarePts') + v.S('killPts'), n = all ? Math.round(100 * d / all) : 0; return [n,40,L('rany dają Ci {n}% Grozy','wounds bring {n}% of your Dread'),L('rany dają na razie {n}% Grozy','wounds bring only {n}% of your Dread so far'),1]; },
    fled:v => [v.S('scared'),2,L('ucieczki ze strachu w ostatnich falach: {n}','heroes scared away in recent waves: {n}'),L('ucieczki ze strachu w ostatnich falach: {n}','heroes scared away in recent waves: {n}'),1],
    spare:v => [v.heroes ? Math.round(100 * v.dead / v.heroes) : 0,35,L('ginie {n}% bohaterów, a ta karta dłużej trzyma ich przy życiu','{n}% of heroes die, and this card keeps them alive longer'),L('ginie tylko {n}% bohaterów','only {n}% of heroes die'),1],
    trauma:v => [v.S('traumas'),1,L('traumy w ostatnich falach: {n}','traumas in recent waves: {n}'),L('ostatnio nikt nie doznał traumy','no trauma in recent waves'),1],
    kills:v => [v.dead,2,L('zabici w ostatnich falach: {n}','heroes killed in recent waves: {n}'),L('zabici w ostatnich falach: {n}','heroes killed in recent waves: {n}'),1],
    monkill:v => [v.S('killsMon'),1,L('zabici przez potwory w ostatnich falach: {n}','heroes killed by monsters in recent waves: {n}'),L('potwory ostatnio nikogo nie zabiły','monsters have killed no one recently'),1],
    spikekill:v => [v.waves.reduce((n,w) => n + (w.items.spikes?.kills || 0),0),1,L('zabici kolcami w ostatnich falach: {n}','heroes killed by spikes in recent waves: {n}'),L('kolce ostatnio nikogo nie zabiły','spikes have killed no one recently'),1],
    lost:v => [Math.round(v.S('lostTime') + v.S('loneTime')),20,L('bohaterowie często się gubią albo zostają sami ({n} s)','heroes often get lost or stay alone ({n} s)'),L('bohaterowie rzadko się gubią i rzadko zostają sami','heroes rarely get lost or stay alone'),1],
    phobia:v => { const n = (run.next || []).filter(e => e.known?.includes('phobia')).length; return [n,1,L('znane fobie w następnej drużynie: {n}','known phobias in the next party: {n}'),L('nie znasz żadnej fobii następnej drużyny','no phobia of the next party is known')]; },
    back:v => { const n = (run.next || []).filter(e => e.returning).length + (run.returners || []).length; return [n,1,L('bohaterowie, którzy wrócą: {n}','heroes who will return: {n}'),L('nikt na razie nie wraca','no one is returning yet')]; },
    theft:v => [v.S('crystalTaken'),1,L('wyrwania Gloomhearta w ostatnich falach: {n}','Gloomheart grabs in recent waves: {n}'),L('ostatnio nikt nie dotarł do Gloomhearta','no one has reached the Gloomheart recently'),1],
    guard:v => { const n = v.mons.filter(it => ydFitHeart(it)).length; return [n,1,L('potwory w pokoju Gloomhearta: {n}',"monsters in the Gloomheart's room: {n}"),L('w pokoju Gloomhearta nie ma potwora',"no monster in the Gloomheart's room")]; },
    heartroom:v => { const n = v.act.filter(ydFitHeart).length; return [n,1,L('elementy w pokoju Gloomhearta: {n}',"elements in the Gloomheart's room: {n}"),L('pokój Gloomhearta jest pusty',"the Gloomheart's room is empty")]; },
    sated:v => { const n = v.waves.filter(w => w.hunger && !ydWaveLost(w) && !(w.hunger.tookPurse > 0)).length; return [n,1,L('Gloomheart najadł się do syta w ostatnich falach: {n}','recent waves with a full Gloomheart: {n}'),L('Gloomheart ostatnio nie najadł się do syta','the Gloomheart has not been full recently'),1]; },
    hungry:v => { const n = v.waves.filter(w => w.hunger?.tookPurse > 0).length; return [n,1,L('fale, w których Gloomheart sięgnął do sakiewki: {n}','waves in which the Gloomheart took from your purse: {n}'),L('Gloomheart ostatnio najada się bez problemu','the Gloomheart has been fed without trouble'),1]; },
    tithe:v => [v.waves.reduce((n,w) => n + (w.tithePts || 0),0),1,L('Danina z ostatnich fal: {n} Esencji','Tithe of recent waves: {n} Essence'),L('ostatnio nie było nadwyżki na Daninę','no surplus for the Tithe recently'),1],
    steady:v => [v.waves.filter(w => !ydWaveLost(w)).length,2,L('fale obronione z rzędu: {n}, więc możesz zaryzykować','waves held in a row: {n}, so you can take the risk'),L('najpierw obroń kilka fal, bo ta karta podnosi stawkę','hold a few waves first, because this card raises the stakes'),1],
    early:v => [Math.max(0,RUN_WAVES - run.wave + 1),4,L('zdąży się zwrócić, zostało fal: {n}','it has time to pay off, waves left: {n}'),L('ma mało czasu, żeby się zwrócić, zostało fal: {n}','little time left to pay off, waves left: {n}')],
    purse:v => [Math.floor(fl.essence),30,L('często zostaje Ci Esencja, teraz masz {n}','you have Essence to spare, {n} now'),L('masz teraz tylko {n} Esencji','you have only {n} Essence now')],
    react:v => [v.S('reactN'),2,L('reakcje w ostatnich falach: {n}','reactions in recent waves: {n}'),L('w ostatnich falach prawie nie było reakcji','hardly any reactions in recent waves'),1],
    combo:v => [Math.max(0,...v.waves.map(w => w.stats?.maxCombo || 0)),4,L('najdłuższe combo ostatnio: {n}','your longest recent combo: {n}'),L('najdłuższe combo ostatnio to tylko {n}','your longest recent combo is only {n}'),1],
    traps:v => [v.traps.length,4,L('pułapki w lochu: {n}','traps in the dungeon: {n}'),L('pułapki w lochu: {n}, przydałoby się więcej','traps in the dungeon: {n}, more would help')],
    mons:v => [v.mons.length,2,L('potwory w lochu: {n}','monsters in the dungeon: {n}'),L('potwory w lochu: {n}, przydałoby się więcej','monsters in the dungeon: {n}, more would help')],
    greens:v => { const n = v.mons.filter(it => FAMILY_OF[it.type] === 'green').length; return [n,2,L('Zielonoskórzy w lochu: {n}','Greenskins in the dungeon: {n}'),L('Zielonoskórzy w lochu: {n}, potrzeba co najmniej 2','Greenskins in the dungeon: {n}, at least 2 are needed')]; },
    elems:v => [v.act.length,5,L('pułapki i potwory w lochu: {n}','traps and monsters in the dungeon: {n}'),L('pułapki i potwory w lochu: {n}, przydałoby się więcej','traps and monsters in the dungeon: {n}, more would help')],
    both:v => [Math.min(v.traps.length,v.mons.length),1,L('masz w lochu i pułapki, i potwory','you have both traps and monsters'),L('potrzebujesz i pułapki, i potwora','you need both a trap and a monster')],
    disarm:v => [v.S('disarmed') + v.S('disarmFails'),1,L('próby rozbrojenia w ostatnich falach: {n}','disarm attempts in recent waves: {n}'),L('ostatnio nikt nie rozbrajał pułapek','no one has disarmed traps recently'),1],
    kinds:v => [new Set(v.act.map(it => it.type)).size,6,L('rodzaje pułapek i potworów w lochu: {n}','kinds of traps and monsters: {n}'),L('rodzaje pułapek i potworów w lochu: {n}, przydałoby się więcej','kinds of traps and monsters: {n}, more would help')],
    few:v => [Math.max(0,13 - v.act.length),1,L('masz mały loch, pułapek i potworów: ','your dungeon is small, traps and monsters: ') + v.act.length,L('masz za duży loch, pułapek i potworów: ','your dungeon is too big, traps and monsters: ') + v.act.length],
    upg:v => [v.act.filter(it => it.lvl >= 2).length,2,L('elementy na poziomie 2 lub 3: {n}','elements at level 2 or 3: {n}'),L('elementy na poziomie 2 lub 3: {n}, najpierw coś ulepsz','elements at level 2 or 3: {n}, upgrade something first')],
    upable:v => [v.act.filter(it => (it.lvl || 1) < 3).length,4,L('elementy, które możesz jeszcze ulepszyć: {n}','elements you can still upgrade: {n}'),L('elementy, które możesz jeszcze ulepszyć: {n}','elements you can still upgrade: {n}')],
    fams:v => [new Set(v.live.map(it => FAMILY_OF[it.type]).filter(Boolean)).size,5,L('rodziny w lochu: {n}, wystarczy 5','families in the dungeon: {n}, 5 are enough'),L('rodziny w lochu: {n}, potrzeba 5','families in the dungeon: {n}, 5 are needed')],
    dmg:v => [new Set(v.act.map(it => DMG_OF[it.type]).filter(Boolean)).size,4,L('typy obrażeń w lochu: {n}, wystarczą 4','damage types in the dungeon: {n}, 4 are enough'),L('typy obrażeń w lochu: {n}, potrzeba 4','damage types in the dungeon: {n}, 4 are needed')],
    loot:v => { const n = v.live.filter(it => LOOT_KIND[it.type]).length; return [n,1,L('łup w lochu: {n}','loot in the dungeon: {n}'),L('w lochu nie ma łupu','there is no loot in the dungeon')]; },
    items:v => [v.S('itemsUsed') + v.S('potions') + v.S('charms') + v.S('shields'),2,L('użycia przedmiotów przez bohaterów ostatnio: {n}','item uses by heroes recently: {n}'),L('bohaterowie ostatnio prawie nie używali przedmiotów','heroes have hardly used items recently'),1],
    build:v => [Math.max(0,9 - roomCount()),1,L('loch jest jeszcze mały, pokojów: ','the dungeon is still small, rooms: ') + roomCount(),L('masz już duży loch, pokojów: ','the dungeon is already big, rooms: ') + roomCount()],
    rooms:v => [roomCount(),5,L('pokoje w lochu: {n}','rooms in the dungeon: {n}'),L('pokoje w lochu: {n}, przydałoby się więcej','rooms in the dungeon: {n}, more would help')],
    deep:v => [Math.max(0,...fl.rooms.map(R => R.dist || 0)),3,L('najgłębszy pokój jest {n} przejścia od wejścia lub dalej','your deepest room is {n} passages from the entrance'),L('loch jest za płytki, potrzeba 3 przejść od wejścia','the dungeon is too shallow, 3 passages from the entrance are needed')],
    themed:v => [fl.rooms.filter(R => R.rk && R.rt).length,1,L('pokoje z komnatą i klimatem: {n}','rooms with both a chamber and a climate: {n}'),L('żaden pokój nie ma i komnaty, i klimatu','no room has both a chamber and a climate')],
    arrows:v => [v.live.filter(it => it.type === 'arrows' || it.type === 'archer').length,1,L('Strzały i łucznicy w lochu: {n}','Arrows and archers in the dungeon: {n}'),L('w lochu nie ma Strzał','there are no Arrows in the dungeon')],
    slots:v => [run.deckSize - deckUsed(),1,L('wolne miejsca w talii: {n}','free deck slots: {n}'),L('talia jest pełna, nowe karty kupisz tylko na wymianę','your deck is full, new cards only replace old ones')],
    full:v => [deckUsed() >= run.deckSize ? 1 : 0,1,L('talia jest pełna, więc częściej wymieniasz karty','your deck is full, so you swap cards more often'),L('masz jeszcze wolne miejsca w talii','you still have free deck slots')],
    pairs:v => [v.cards.filter(id => !isFused(id) && !UPG[id].unique && UPG[id].rar !== 'c').length,1,L('rzadkie karty, które możesz połączyć w ★: {n}','rare cards you can fuse into ★: {n}'),L('nie masz rzadkiej karty do połączenia w ★','no rare card to fuse into ★')],
    stash:v => [(run.stash || []).length,1,L('karty w schowku: {n}','cards in the stash: {n}'),L('schowek jest pusty','the stash is empty')],
    check:v => [v.S('checkCrit') + v.S('checkOk'),4,L('udane skill checki w ostatnich falach: {n}','successful skill checks in recent waves: {n}'),L('udane skill checki w ostatnich falach: {n}','successful skill checks in recent waves: {n}'),1],
    cards:v => [v.cards.length,2,L('karty w talii: {n}','cards in your deck: {n}'),L('karty w talii: {n}, przydałoby się więcej','cards in your deck: {n}, more would help')],
    commons:v => [v.cards.filter(id => UPG[id].rar === 'c' && !isFused(id)).length,2,L('zwykłe karty bez ★ w talii: {n}','common cards without ★ in your deck: {n}'),L('zwykłe karty bez ★ w talii: {n}, przydałoby się więcej','common cards without ★ in your deck: {n}, more would help')],
    noble:v => [Math.max(0,5 - v.cards.filter(id => UPG[id].rar === 'c').length),1,L('zwykłych kart w talii jest najwyżej 4','your deck has at most 4 common cards'),L('masz w talii więcej niż 4 zwykłe karty','your deck has more than 4 common cards')],
    stars:v => [v.cards.filter(isFused).length,1,L('karty ★ w talii: {n}','★ cards in your deck: {n}'),L('nie masz jeszcze karty ★','you have no ★ card yet')],
    order:v => [v.cards.length,3,L('karty w talii: {n}, ułóż je w odpowiedniej kolejności','cards in your deck: {n}, put them in the right order'),L('karty w talii: {n}, potrzeba co najmniej 3','cards in your deck: {n}, at least 3 are needed')],
    runes:v => [v.fam.length,1,L('rody z runą: {n}','families with a rune: {n}'),L('nie masz jeszcze żadnej runy','you have no rune yet')],
    runebuy:v => [run.shop?.rune ? 1 : 0,1,L('sklep ma teraz runę do kupienia','the shop has a rune on offer now'),L('sklep nie ma teraz runy','the shop has no rune now')],
    boss:v => { const next = Math.ceil(run.wave / 5) * 5; return [next - run.wave <= 3 ? 1 : 0,1,next === run.wave ? L('w tej fali idzie boss','a boss leads this wave') : L('boss przyjdzie w fali ','a boss comes in wave ') + next,L('następny boss dopiero w fali ','the next boss comes only in wave ') + next]; },
    bossdown:v => [run.bossDown || 0,1,L('bossowie zabici w tym runie: {n}','bosses killed this run: {n}'),L('w tym runie nie zabito jeszcze bossa','no boss killed this run yet')],
    omen:v => { const n = v.waves.filter(w => run.omens?.[w.wave]).length + (run.omens?.[run.wave] ? 1 : 0); return [n,1,L('ostatnie i nadchodząca fala z omenem: {n}','recent and coming waves with an omen: {n}'),L('ostatnio nie było omenu','no omen recently')]; },
    clear:v => { const n = v.waves.filter(w => !run.omens?.[w.wave]).length + (run.omens?.[run.wave] ? 0 : 1); return [n,2,L('ostatnie i nadchodząca fala bez omenu: {n}','recent and coming waves without an omen: {n}'),L('teraz często są omeny','omens come often now')]; },
    late:v => [run.wave,8,L('premia działa od 8. fali, a to fala {n}','the bonus works from wave 8, and this is wave {n}'),L('premia zacznie działać dopiero od 8. fali','the bonus starts only from wave 8')],
    laws:v => [(run.laws || []).length,1,L('pakty głębi: {n}','pacts of the deep: {n}'),L('nie masz jeszcze paktu głębi','you have no pact of the deep yet')],
    held:v => [Math.max(0,run.wave - 1),5,L('obronione fale: {n}','waves held: {n}'),L('obronione fale: {n}, z czasem da więcej','waves held: {n}, it will give more later')],
    monrune:v => { const n = v.mons.filter(it => run.famLv?.[FAMILY_OF[it.type]] > 0).length; return [n,1,L('potwory z runą rodu: {n}','monsters with a family rune: {n}'),L('żaden Twój potwór nie ma runy rodu','none of your monsters has a family rune')]; }
  };
  const ydFitHeart = it => ydRaidPlace(it) === fl.heart.room;
  // What the card names: a list of groups, each group is satisfied by any (or, for `every`, by all) of its elements.
  function ydFitGroups(u) {
    const g = [], add = (ids,every) => { ids = ids?.filter(t => ITEMS[t]); if (ids?.length) g.push({ids,every:!!every}); };
    if (YD_FIT_ANY[u.id]) return g;
    if (typeof u.req === 'string' && !CARD_NEEDS[u.id]) add([u.req]);   // beside CARD_NEEDS the req is only what the shop asks for
    add(u.needs); add(u.all,true); add(CARD_NEEDS[u.id],CARD_ALL[u.id]); add(YD_EXTRA_NEEDS[u.id]); add(YD_FIT_ALSO[u.id]);
    // A group another one already covers says nothing new.
    const covers = (a,b) => !b.every && (a.every ? a.ids.some(t => b.ids.includes(t)) : a.ids.every(t => b.ids.includes(t)));
    return g.filter((b,i) => !g.some((a,j) => j !== i && covers(a,b) && !(covers(b,a) && j > i)));
  }
  // At most three names: what the player owns goes first, because that is what they can place now.
  function ydFitNames(ids) {
    const own = ids.filter(t => run.unlocked.has(t)), list = [...own,...ids.filter(t => !own.includes(t))];
    const names = list.slice(0,3).map(t => ITEMS[t].name), last = names.pop();
    return (list.length > 3 ? L('np. ','e.g. ') : '') + (names.length ? names.join(', ') + L(' lub ',' or ') : '') + last;
  }
  function cardFit(u, v) {
    if (!u || u.kind !== 'card' || !fl || !run) return null;
    v ||= ydFitView();
    const out = (state,text,score) => ({score:state === 'ok' ? score : 0, state:state === 'low' ? 'part' : state, ok:state !== 'no', text:({ok:L('Pasuje: ','Fits: '), part:L('Pasuje częściowo: ','Partly fits: '), any:'', low:L('Na razie słabo pasuje: ','A weak fit for now: '), no:L('Na razie nic nie da: ','No use yet: ')})[state] + text + '.'});
    if (u.id==='copyist'||u.id==='soulmirror') {
      if(!run.deck.some(id=>copyOk(UPG[id])))return out('no',L('w talii brakuje karty do skopiowania','no eligible card in the deck'));
      if(run.deck.includes(u.id)&&!copyTarget(u.id))return out('no',L('zmień kolejność kart w talii','reorder the cards in your deck'));
      if(u.id==='soulmirror'&&!copyOk(UPG[run.deck[0]]))return out('no',L('przesuń kartę do skopiowania na początek talii','move an eligible card to the front of the deck'));
    }
    if (YD_FIT_ANY[u.id]) return needHas(YD_FIT_ANY[u.id]) ? out('ok',L('masz w lochu pokój, który podwaja jej działanie','your dungeon has the room that doubles its effect'),.7) : out('any',L('Działa w każdym lochu, a w jednym rodzaju pokoju dwa razy mocniej: ','Works in any dungeon, twice as strong in one kind of room: ') + ITEMS[YD_FIT_ANY[u.id]].name);
    const groups = ydFitGroups(u);
    if (groups.length) {
      const here = [], miss = [];
      for (const g of groups) { const has = g.ids.filter(needHas); here.push(...has); if (g.every ? has.length < g.ids.length : !has.length) miss.push(...(g.every ? g.ids.filter(t => !has.includes(t)) : [g])); }
      const names = miss.map(m => typeof m === 'string' ? ITEMS[m].name : ydFitNames(m.ids)).join(L(' oraz ',' and ')), missing = miss.map(m => typeof m === 'string' ? m : m.ids.find(t => run.unlocked.has(t)) || m.ids[0]);
      if (miss.length) return Object.assign(here.length ? out('part',L('w lochu ','you have ') + ITEMS[here[0]].name + L(', potrzebujesz jeszcze: ',', still needed: ') + names) : out('no',L('potrzebujesz w lochu: ','your dungeon needs: ') + names),{missing,ok:false});
      const uniq = [...new Set(here)], n = t => v.count(t), top = uniq.sort((a,b) => (v.pts[b] || 0) - (v.pts[a] || 0) || n(b) - n(a))[0], label = ITEMS[top].name + (n(top) > 1 ? ' × ' + n(top) : '');
      const all = Object.values(v.pts).reduce((a,b) => a + b,0), share = all ? uniq.reduce((a,t) => a + (v.pts[t] || 0),0) / all : 0, score = .5 + Math.min(.4,share);
      if (v.best.includes(top)) return out('ok',label + L(', najlepsze źródło Grozy w ostatnich falach',', your best source of Dread recently'),score);
      if (uniq.every(t => ACTIVE[t] && v.used.has(t) && !(v.pts[t] > 0))) return out('low',label + L(', ale w ostatnich falach bez Grozy',', but no Dread from it in recent waves'));
      return out('ok',label + (uniq.length > 1 ? L(' i jeszcze rodzajów: ',' and more kinds: ') + (uniq.length - 1) : L(' w Twoim lochu',' in your dungeon')),score);
    }
    const sign = YD_FIT_RULES[ydSignOf[u.id]];
    if (!sign) return out('any',L('Działa w każdym lochu','Works in any dungeon'));
    const [n,enough,yes,not,played] = sign(v);
    if (played && !v.waves.length) return out('any',L('Działa w każdym lochu. Dokładniejszą ocenę dostaniesz po pierwszej fali','Works in any dungeon. You get a closer rating after the first wave'));
    return out(n >= enough ? 'ok' : !n && YD_FIT_EMPTY.has(ydSignOf[u.id]) ? 'no' : 'low',(n >= enough ? yes : not).replace('{n}',n),.5 + Math.min(.4,(n / enough - 1) * .2));
  }
  // At most one offer is the best one: the highest score among those that fit. When none fits, none is marked.
  function ydBestOffer(v) {
    let best = null, top = 0;
    for (const id of run?.shop?.ids || []) { const s = cardFit(UPG[id],v)?.score; if (s > top) { top = s; best = id; } }
    return best;
  }
