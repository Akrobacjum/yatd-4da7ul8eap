  // Battle lines. Base numbers below are per copy. Position is a monster's
  // stationed tile, even for fliers, as with the Shaman and Warlord auras.
  ydAddon('dbSentry','c','power','steel tower+moon goblin shield',.12,
    'Sam na warcie','Lone Sentry','Samotnik','Solo',
    'Jedyny żywy potwór w komnacie przyjmuje o 12% mniej obrażeń.',
    'The only living monster in a room takes 12% less damage.',{theme:'pack'});
  ydAddon('dbBrothers','c','power','gold forest+chains gang shield',.10,
    'Ramię w ramię','Shoulder to Shoulder','Sąsiedzi','Formation',
    'Potwór obok krewniaka w tej samej komnacie przyjmuje o 10% mniej obrażeń.',
    'Monsters adjacent to kin in their room take 10% less damage.',{theme:'pack'});
  ydAddon('dbCoalition','r','power','violet nave+seal party crown',.16,
    'Pakt trzech','Pact of Three','Trzy rody','Three families',
    'Gdy w komnacie żyją potwory z co najmniej 3 rodów, każdy przyjmuje o 16% mniej obrażeń.',
    'With 3 or more monster families alive in a room, each takes 16% less damage.',
    {theme:'pack',stage:3,req:()=>new Set(Object.keys(MONSTERS).filter(t=>run.unlocked.has(t)).map(t=>FAMILY_OF[t])).size>=3});
  ydAddon('dbStand','l','power','rose eclipse warlord hourglass',1.5,
    'Ani kroku w tył','Hold the Line','Ostatnia szansa','Last stand',
    'Każdy stały potwór raz na falę przeżywa śmiertelny cios z 1 PŻ i jest odporny przez 1,5 s.',
    'Once per wave, each permanent monster survives a lethal hit at 1 HP and is invulnerable for 1.5 s.',
    {theme:'pack',stage:3,unique:true});
  ydAddon('dbRibs','c','power','ash catacomb skeleton shield',.18,
    'Zapas żeber','Spare Ribs','Szkielet','Skeleton',
    'Po złożeniu szkielet przyjmuje o 18% mniej obrażeń do końca fali.',
    'A reassembled skeleton takes 18% less damage for the rest of the wave.',
    {theme:'pack',req:'skeleton'});
  ydAddon('dbTremor','r','hero','toxic web+seal sword potion',.05,
    'Drżąca ręka','Shaky Hand','Trucizna','Poison',
    'Potwór przyjmuje o 5% mniej obrażeń za każdy z pierwszych 4 stosów trucizny na napastniku.',
    'Monsters take 5% less damage per poison stack on the attacker, counting up to 4 stacks.',
    {theme:'venom',stage:2,needs:['spider','miasma','zombie','archer']});
  ydAddon('dbBarricade','c','power','ash gears+tower goblin spikes',.13,
    'Za zasiekami','Behind the Spikes','Zasłona','Cover',
    'Gdy sąsiednia pułapka w komnacie się ładuje, potwór przyjmuje o 13% mniej obrażeń.',
    'A monster takes 13% less damage while an adjacent trap in its room is recharging.',
    {theme:'craft',stage:2});
  ydAddon('dbThorns','c','hero','rose thorns ogre blood',2,
    'Kolczasty grzbiet','Bristleback','Odwet','Retaliation',
    'Kiedy potwór pierwszy raz w fali spada do 50% PŻ lub niżej, napastnik krwawi przez 2 s.',
    'The first hit per wave that drops a monster to 50% HP or less makes its attacker bleed for 2 s.',
    {theme:'pain',stage:2});

  // Five different consequences of losing a permanent defender.
  ydAddon('dbTripwire','c','power','steel gears+grave clock skull',1.5,
    'Ostatnia linka','Dead Man’s Switch','Pułapki','Traps',
    'Upadek stałego potwora skraca ładowanie pułapek w komnacie o 1,5 s.',
    'When a permanent monster falls, traps in its room recharge 1.5 s faster.',{theme:'craft'});
  ydAddon('dbBandage','r','power','toxic forest+seal shaman blood',.12,
    'Braterstwo krwi','Blood Brothers','Zielonoskórzy','Greenskins',
    'Gdy pada Zielonoskóry, pozostali w komnacie odzyskują po 12% swojego maks. PŻ.',
    'When a Greenskin falls, other Greenskins in that room recover 12% of their max HP.',
    {theme:'pack',stage:2});
  ydAddon('dbEpitaph','c','fear','soul catacomb lich gaze',5,
    'Epitafium','Epitaph','Nieumarli','Undead',
    'Upadek stałego Nieumarłego naznacza zabójcę na 5 s. Znak wzmacnia strach o 30%.',
    'A fallen permanent Undead marks its killer for 5 s. Marked heroes suffer 30% more fear.',
    {theme:'dread',req:'skeleton'});
  ydAddon('dbFleas','r','hero','toxic thorns rats skull',1,
    'Pchli targ','Flea Market','Bestie','Beasts',
    'Upadek stałej Bestii nakłada na zabójcę 1 stos zarazy. Śmierć zarażonego może dać zombie.',
    'A fallen permanent Beast infects its killer with 1 plague stack. Infected heroes can rise as zombies.',
    {theme:'venom',needs:['rats','tracker'],stage:3});
  ydAddon('dbPitch','c','hero','fire grave+blaze imp potion',5,
    'Smolista krew','Pitch Blood','Demony','Demons',
    'Gdy pada Demon, oblewa zabójcę olejem na 5 s. Woda chroni przed olejem.',
    'A fallen Demon coats its killer in oil for 5 s. Wet heroes resist oil.',
    {theme:'fire',all:['imp','fire'],stage:2});

  // Activations. Repeated echoes never supply extra beats or cooldown refunds.
  ydAddon('dbRelay','c','power','steel gears+forest archer clock',.12,
    'Zmiana warty','Changing the Guard','Pułapka → potwór','Trap → monster',
    'Aktywuj potwora tuż po pułapce w tej samej komnacie. Masz 4 s. Potwór odzyska 12% maks. PŻ.',
    'Using a monster skill right after a trap in the same room within 4 s heals that monster for 12% of max HP.',
    {theme:'combo'});
  ydAddon('dbRelayBack','c','fear','gold cave+gears spikes goblin',3,
    'Na mój znak','On My Mark','Potwór → pułapka','Monster → trap',
    'Uruchom pułapkę tuż po zdolności potwora w ciągu 4 s. Naznacz walczących w tej komnacie na 3 s.',
    'Trigger a trap right after a monster skill within 4 s in the same room. Mark fighting heroes there for 3 s.',
    {theme:'combo'});
  ydAddon('dbTriad','l','power','violet vitrail+seal gears crown',.32,
    'Trójprzymierze','Triple Alliance','Trzy rody','Three families',
    'Trzecia z 3 kolejnych aktywacji różnych rodów w jednej komnacie w ciągu 6 s ma +32% mocy.',
    'Trigger 3 different families in a row in one room within 6 s. The third gains 32% power.',
    {theme:'combo',stage:3,unique:true,needs:['rats','web','imp','flood','fire','portrait','bones','ghost','skeleton','tracker','creak']});
  ydAddon('dbSilk','c','power','violet web+forest spider clock',2,
    'Drganie nici','Twitching Silk','Sieć','Web',
    'Aktywacja sieci skraca ładowanie zdolności Bestii w komnacie o 2 s.',
    'Triggering a web cuts Beast skill cooldowns in its room by 2 s.',
    {theme:'pack',req:'web',needs:['rats','tracker']});
  ydAddon('dbFirstAid','r','power','soul forest+roots shaman potion',.15,
    'Polowy lazaret','Field Hospital','Szaman','Shaman',
    'Leczenie szamana jest o 15% silniejsze za każdego potwora w komnacie poniżej połowy PŻ. Liczy do 3.',
    'Shaman healing gains 15% per monster below half HP in the room, counting up to 3.',
    {theme:'pack',req:'shaman'});
  ydAddon('dbAfterimage','c','fear','ice moon+vitrail ghost lantern',.20,
    'Powidok','Afterimage','Nawiedzenie','Haunting',
    'Zdolności ducha i cienia mają +20% mocy w komnacie z naznaczonym bohaterem.',
    'Ghost and Shade skills gain 20% power in a room with a marked hero.',
    {theme:'dread',req:'ghost',needs:['imp','skeleton','tracker','portrait','alarmplate'],stage:2});
  ydAddon('dbRunic','r','power','soul gears+seal sword shards',.04,
    'Rodowe znaki','Family Crests','Runy','Runes',
    'Każdy poziom runy potwora dodaje 4% mocy jego zdolności, jeśli w komnacie żyje krewniak.',
    'Each rune level grants 4% skill power to monsters with living kin in the room.',
    {theme:'runes',stage:3});
  ydAddon('dbFlank','c','power','gold tower+forest archer target',.15,
    'Ogień krzyżowy','Crossfire','Szyk','Formation',
    'Salwa łucznika ma +15% mocy, gdy inny potwór stoi co najmniej 3 pola dalej w tej samej komnacie.',
    'An archer’s volley gains 15% power with an ally at least 3 tiles away in the same room.',
    {theme:'pack',req:'archer'});
  ydAddon('dbBoiler','r','power','fire storm+forge kettle bolt',2,
    'Kocioł parowy','Steam Boiler','Woda i ogień','Fire and water',
    'Zalewnia i pułapki Ognia w komnacie skracają sobie nawzajem ładowanie o 2 s. Raz na 3 s na pułapkę.',
    'Flood and Fire traps cut each other’s cooldowns by 2 s in the same room. Once per trap every 3 s.',
    {theme:'fire',all:['flood','fire'],stage:2});
  ydAddon('dbConcert','r','fear','violet vitrail+moon siren bell',3,
    'Aria dla dwojga','Aria for Two','Kusicielka','Siren',
    'Zdolność chochlika naznacza na 3 s bohatera o najniższej odwadze w komnacie. Uwiedź go, by wywołać Dysonans.',
    'Imp skills mark the hero with the least courage in the room for 3 s. Seduce that hero to trigger Discord.',
    {theme:'dread',req:'siren',stage:3});

  // The damage hook sees both rapid melee ticks and deliberate activations.
  ydAddon('dbBarbs','c','hero','rose forge+thorns spikes slash',2,
    'Poszarpane groty','Ragged Tips','Krwawienie','Bleeding',
    'Kolce nakładają 2 s krwawienia na spowolnionego lub unieruchomionego bohatera.',
    'Spikes make slowed or rooted heroes bleed for 2 s.',
    {theme:'pain',needs:['web','snare','trapdoor','spider'],stage:2});
  ydAddon('dbQuills','c','hero','toxic forest+thorns arrows potion',1,
    'Zatrute lotki','Poison Fletching','Trucizna','Poison',
    'Strzały z pułapki nakładają 1 stos trucizny na walczącego bohatera. Raz na 4 s na cel.',
    'Trap arrows apply 1 poison stack to a hero fighting a monster. Once per target every 4 s.',
    {theme:'venom',stage:2});
  ydAddon('dbRedTrail','c','fear','rose forest+moon arrows gaze',4,
    'Krwawy trop','Blood Trail','Znamię','Mark',
    'Trafienie krwawiącego strzałami z pułapki lub łuku naznacza go na 4 s.',
    'Trap and archer arrows mark bleeding heroes for 4 s.',
    {theme:'hunt',stage:2});
  ydAddon('dbShepherd','c','hero','gold thorns tracker teeth',1.5,
    'Chwyt za nogę','Ankle Biter','Bestie','Beasts',
    'Bestie spowalniają naznaczony cel na 1,5 s. Raz na 5 s na bohatera.',
    'Beast hits slow a marked hero for 1.5 s. Once every 5 s per hero.',
    {theme:'hunt',needs:['tracker','rats'],stage:2});
  ydAddon('dbHammer','r','hero','steel storm+forge hammer arrows',.22,
    'Klin po młocie','Hammer and Wedge','Obuch → ostrze','Blunt → pierce',
    'Po aktywnym ciosie obuchowym kolejne aktywne trafienie kłute w ciągu 5 s zadaje +22% obrażeń.',
    'After an active blunt hit, the next active piercing hit within 5 s deals 22% more damage.',
    {theme:'pain',needs:['ogre','trapdoor','bellkeeper','warlord','returngate','lich','gate','boulder','junkheap','jailer','slaggolem','hoarder','bridgetroll'],stage:2});
  ydAddon('dbConcussion','r','hero','ash tower+storm ogre hammer',2.5,
    'Miękkie kolana','Weak Knees','Krwawienie → obuch','Bleed → blunt',
    'Aktywny cios obuchowy w krwawiącego oszałamia na 2,5 s i pozwala na Roztrzask. Raz na 8 s na cel.',
    'An active blunt hit on a bleeding hero dazes them for 2.5 s, enabling Shatter. Once per target every 8 s.',
    {theme:'control',needs:['ogre','trapdoor','bellkeeper','warlord','returngate','lich','gate','boulder','junkheap','jailer','slaggolem','hoarder','bridgetroll'],stage:3});
  ydAddon('dbKindling','c','fear','fire thorns+blaze flame mask',10,
    'Żar pod skórą','Smouldering Skin','Ogień → strach','Fire → fear',
    'Trafienie płonącego celu ogniem daje 10 strachu zamiast 20% obrażeń z tego trafienia. Raz na 4 s na cel.',
    'A fire hit on a burning target trades 20% of its damage for 10 fear. Once per target every 4 s.',
    {theme:'fire',needs:['fire','hound'],stage:2});
  ydAddon('dbSputter','c','hero','ice storm+gears bolt blood',2,
    'Iskry we krwi','Sparks in the Blood','Piorun','Lightning',
    'Piorun w zatruty cel wywołuje 2 s krwawienia. Może wyzwolić Jad w ranie.',
    'Lightning makes poisoned heroes bleed for 2 s. Can trigger Seep.',
    {theme:'venom',req:'bolt',stage:2});
  ydAddon('dbSludge','r','hero','toxic cave+roots whirlpool potion',1,
    'Zatrute rozlewisko','Tainted Pool','Woda → trucizna','Water → poison',
    'Aktywne trafienie kłute w mokry cel nakłada 1 stos trucizny. Raz na 4 s na cel.',
    'Active piercing hits apply 1 poison stack to a wet hero. Once per target every 4 s.',
    {theme:'venom',req:'flood',stage:2});
  ydAddon('dbOath','r','fear','soul catacomb+chains skeleton scythe',8,
    'Przysięga grobu','Grave Vow','Nieumarli','Undead',
    'Gdy Nieumarły trafia zarażonego, pozostali bohaterowie w komnacie zyskują 8 strachu. Raz na 6 s na cel.',
    'When Undead hit an infected hero, other heroes in the room gain 8 fear. Once per target every 6 s.',
    {theme:'dread',req:'zombie',stage:3});
  ydAddon('dbMercy','l','fear','violet eclipse+chains goblin mask',13,
    'Jeszcze oddycha','Still Breathing','Niska żywotność','Low health',
    'Poniżej 30% PŻ bohater dostaje od potworów połowę obrażeń. Raz na 6 s takie trafienie daje 13 strachu.',
    'Below 30% HP, heroes take half damage from monsters. The first such hit every 6 s adds 13 fear.',
    {theme:'dread',unique:true,stage:3});
  ydAddon('dbAcid','r','hero','toxic gears+forge shield potion',.07,
    'Żrąca powłoka','Corrosive Coating','Trucizna → ostrze','Poison → pierce',
    'Aktywne trafienia kłute zadają +7% obrażeń za każdy z pierwszych 3 stosów trucizny na celu.',
    'Active piercing hits deal 7% extra damage per poison stack already on the target, up to 3 stacks.',
    {theme:'venom',needs:['archer','spider','miasma','zombie'],stage:2});

  // Reaction payoffs never call damage or reapply their own triggering pair.
  ydAddon('dbNumb','c','hero','toxic thorns+web spider hourglass',2,
    'Odrętwienie','Numbness','Jad w ranie','Seep',
    'Jad w ranie spowalnia ofiarę na 2 s.',
    'Seep slows its victim for 2 s.',{theme:'venom',needs:['archer','spider','miasma','zombie'],stage:2});
  ydAddon('dbDiscord','r','fear','rose nave+moon siren chains',1.5,
    'Zaklęty refren','Binding Chorus','Dysonans','Discord',
    'Dysonans unieruchamia uwiedzionego na 1,5 s, jeśli nie jest odporny.',
    'Discord roots the seduced hero for 1.5 s unless immune.',{theme:'control',req:'siren',stage:3});
  ydAddon('dbSplinters','c','hero','ice frost+forge hammer shards',3,
    'Drzazgi','Splinters','Roztrzask','Shatter',
    'Roztrzask zostawia w ranie odłamki. Ofiara krwawi przez 3 s.',
    'Shatter leaves fragments in the wound. The victim bleeds for 3 s.',
    {theme:'pain',req:'trapdoor',stage:2});
  ydAddon('dbAsh','r','fear','fire catacomb+blaze skull gaze',5,
    'Czarny dym','Black Smoke','Pożar','Blaze',
    'Pożar naznacza na 5 s bohaterów w promieniu 2 pól w tej samej komnacie.',
    'Blaze marks heroes within 2 tiles in the same room for 5 s.',
    {theme:'fire',req:'oilslick',stage:2});
  ydAddon('dbBlast','r','hero','toxic storm+blaze kettle skull',2,
    'Fala uderzeniowa','Shockwave','Detonacja','Detonation',
    'Detonacja oszałamia na 2 s bohaterów w obrębie 3×3 w komnacie. Otwiera drogę do Roztrzasku.',
    'Detonation dazes heroes in a 3×3 area in the room for 2 s, setting up Shatter.',
    {theme:'venom',req:'fire',needs:['archer','spider','miasma','zombie'],stage:3});
  ydAddon('dbDynamo','r','power','ice gears+storm gear bolt',1.5,
    'Prądnica','Dynamo','Porażenie','Shock',
    'Porażenie skraca ładowanie Mechanizmów w komnacie o 1,5 s. Raz na 3 s na komnatę.',
    'Shock cuts Mechanism cooldowns in the room by 1.5 s. Once every 3 s per room.',
    {theme:'combo',req:'bolt',stage:2});
  ydAddon('dbScald','c','fear','ash storm+forge kettle mask',10,
    'Wrząca mgła','Scalding Mist','Para','Steam',
    'Para daje dodatkowe 10 strachu każdemu mokremu bohaterowi w komnacie.',
    'Steam adds 10 fear to each wet hero in the room.',
    {theme:'fire',all:['fire','flood'],stage:2});
  ydAddon('dbFeast','r','power','soul grave+seal zombie blood',.12,
    'Uczta zarazy','Plague Feast','Zaraza','Plague',
    'Rozprysk lub Powstanie leczy żyjących Nieumarłych w komnacie o 12% maks. PŻ.',
    'Outbreak or Rise heals surviving Undead in the room for 12% of their max HP.',
    {theme:'pack',req:'zombie',stage:3});
  ydAddon('dbMetronome','l','power','gold eclipse+gears clock shards',2.5,
    'Rytm przemian','Changing Tempo','Reakcje','Reactions',
    'Dwie różne reakcje w komnacie w ciągu 5 s skracają ładowanie potworów i pułapek o 2,5 s. Potem zacznij parę od nowa.',
    'Pair two different reactions in one room within 5 s to cut monster and trap cooldowns by 2.5 s. Then start a new pair.',
    {theme:'combo',stage:4,unique:true,needs:['bolt','miasma','zombie','siren','oilslick','r_ice','spider']});

  // Per-room memory belongs to the raid graph. A checkpoint keeps the
  // sequence, a new wave clears it even when the room itself persists.
  function ydDbMemory(r) {
    const room=fl.rooms[r];
    if(room.dbBeat?.wave!==run.wave) room.dbBeat={wave:run.wave};
    return room.dbBeat;
  }
  function ydDbMembers(r,fn) {
    if(r<0)return;
    for(const o of fl.items.values()) {
      if(!ACTIVE[o.type]||o.disabled||o.down||(MONSTERS[o.type]&&!(o.hp>0)))continue;
      if(slotRoom(o.type,o.x,o.y)===r) fn(o);
    }
  }
  function ydDbRefresh(o,n) {
    if(!(o.cd>0)||!(n>0))return;
    // A gate's cooldown includes the time it stays shut. Never consume that.
    const door=o.type==='gate'||o.type==='returngate'?fl.doors.get(key(o.x,o.y)):null;
    const floor=door?Math.max(0,(door.closedUntil||0)-fl.time)+.5:0;
    o.cd=Math.min(o.cd,Math.max(floor,o.cd-n));
  }
  function ydDbHeal(m,k) {
    if(!(m.hp>0&&m.hp<m.max))return;
    const n=Math.min(m.max-m.hp,m.max*Math.min(.5,k));
    m.hp+=n;
    floatTile(m.x,m.y,'+'+Math.round(n)+L(' PŻ',' HP'),'#9be37a',12,-.75);
  }
  function ydDbGuard(m,dmg,by) {
    if(!fl||fl.phase!=='raid'||!(dmg>0))return dmg;
    if(mods.dbStand&&m.dbStandWave===run.wave&&m.dbStandUntil>fl.time)return 0;
    let guard=0;
    if(mods.dbSentry||mods.dbBrothers||mods.dbCoalition||mods.dbBarricade) {
      let others=0,close=false,cover=false;
      const family=FAMILY_OF[m.type],clans=mods.dbCoalition?new Set([family]):null;
      ydDbMembers(roomOf(m.x,m.y),o=>{
        if(o===m)return;
        const near=cheb(o.x,o.y,m.x,m.y)<=1;
        if(MONSTERS[o.type]) {
          others++;
          if(near&&FAMILY_OF[o.type]===family)close=true;
          if(clans)clans.add(FAMILY_OF[o.type]);
        } else if(near&&o.cd>0)cover=true;
      });
      if(!others)guard+=mods.dbSentry;
      if(close)guard+=mods.dbBrothers;
      if(cover)guard+=mods.dbBarricade;
      if(clans?.size>=3)guard+=mods.dbCoalition;
    }
    if(mods.dbRibs&&m.type==='skeleton'&&m.reN>0)guard+=mods.dbRibs;
    if(mods.dbTremor&&by?.poison>0)guard+=Math.min(4,by.poison)*mods.dbTremor;
    // The cards share a ceiling. Even several fused auras leave a way through.
    dmg*=1-Math.min(.55,guard);
    if(mods.dbThorns&&by&&m.dbThornsWave!==run.wave&&m.hp>m.max*.5&&m.hp-dmg<=m.max*.5) {
      m.dbThornsWave=run.wave;
      setStatus(by,'bleed',Math.min(8,mods.dbThorns));
    }
    if(mods.dbStand&&!m.temp&&dmg>=m.hp&&m.dbStandWave!==run.wave) {
      m.dbStandWave=run.wave;
      m.dbStandUntil=fl.time+Math.min(4,mods.dbStand);
      floatTile(m.x,m.y,L('Ani kroku w tył!','Hold the line!'),'#ffcb71',13,-.75);
      tacticalCue(m,'block',.75);
      // A previous fractional tick can leave less than one hit point.
      if(m.hp<1)m.hp=1;
      return m.hp-1;
    }
    return dmg;
  }
  function ydDbDown(m,by) {
    if(!fl||fl.phase!=='raid'||m.temp)return;
    const family=FAMILY_OF[m.type],heal=family==='green'&&mods.dbBandage;
    if(mods.dbTripwire||heal) ydDbMembers(roomOf(m.x,m.y),o=>{
      if(TRAPS[o.type])ydDbRefresh(o,Math.min(6,mods.dbTripwire));
      if(heal&&m!==o&&FAMILY_OF[o.type]==='green')ydDbHeal(o,heal);
    });
    if(!by)return;
    if(mods.dbEpitaph&&family==='undead')setStatus(by,'marked',Math.min(18,mods.dbEpitaph));
    if(mods.dbFleas&&family==='beast')setStatus(by,'infected',mods.dbFleas);
    if(mods.dbPitch&&family==='demons')setStatus(by,'oiled',Math.min(18,mods.dbPitch));
  }
  function ydDbCast(it,opt) {
    if(!fl||fl.phase!=='raid'||opt?.echo||opt?.choir)return 1;
    const t=it.type,monster=!!MONSTERS[t],family=FAMILY_OF[t];
    const cadence=mods.dbRelay||mods.dbRelayBack||mods.dbTriad;
    const aid=mods.dbFirstAid&&t==='shaman',silk=mods.dbSilk&&t==='web';
    const flank=mods.dbFlank&&t==='archer',boil=mods.dbBoiler&&(t==='flood'||family==='fire');
    const runic=monster&&mods.dbRunic&&famLv(t);
    const haunt=mods.dbAfterimage&&monster&&family==='haunt',concert=mods.dbConcert&&t==='imp';
    if(!(cadence||aid||silk||flank||boil||runic||haunt||concert))return 1;
    const r=slotRoom(t,it.x,it.y),now=fl.time;
    if(!fl.rooms[r])return 1;
    let boost=0;
    if(cadence) {
      const beat=ydDbMemory(r);
      if(now-beat.at<=4&&beat.monster!==monster) {
        if(monster&&mods.dbRelay)ydDbHeal(it,mods.dbRelay);
        if(!monster&&mods.dbRelayBack)for(const h of alive()) {
          if(h.room===r&&h.state==='fight')setStatus(h,'marked',Math.min(12,mods.dbRelayBack));
        }
      }
      if(mods.dbTriad&&now-beat.prevAt<=6&&beat.prev!==beat.family&&family!==beat.prev&&family!==beat.family)boost+=mods.dbTriad;
      beat.prev=beat.family;beat.prevAt=beat.at;
      beat.family=family;beat.at=now;beat.monster=monster;
    }
    if(aid||silk||flank||boil||runic) {
      let wounded=0,kin=false,far=false;
      ydDbMembers(r,o=>{
        if(MONSTERS[o.type]) {
          if(o.hp<o.max*.5)wounded++;
          if(o!==it&&FAMILY_OF[o.type]===family)kin=true;
          if(cheb(it.x,it.y,o.x,o.y)>=3)far=true;
          if(silk&&FAMILY_OF[o.type]==='beast')ydDbRefresh(o,Math.min(7,mods.dbSilk));
        } else if(boil&&o.cd>0&&(t==='flood'?FAMILY_OF[o.type]==='fire':o.type==='flood')) {
          if(o.dbBoilerWave===run.wave&&o.dbBoilerAt>now)return;
          o.dbBoilerWave=run.wave;
          o.dbBoilerAt=now+3;
          ydDbRefresh(o,Math.min(6,mods.dbBoiler));
        }
      });
      if(aid)boost+=Math.min(3,wounded)*mods.dbFirstAid;
      if(flank&&far)boost+=mods.dbFlank;
      if(runic&&kin)boost+=runic*mods.dbRunic;
    }
    if(haunt&&alive().some(h=>h.room===r&&statusOn(h,'marked')))boost+=mods.dbAfterimage;
    if(concert) {
      let weakest=null;
      for(const h of alive())if(h.room===r&&(!weakest||h.courage<weakest.courage))weakest=h;
      if(weakest)setStatus(weakest,'marked',Math.min(12,mods.dbConcert));
    }
    if(boost>0)floatTile(it.x,it.y,'+'+Math.round(100*Math.min(.75,boost))+'%','#ffcb71',12,-1);
    return 1+Math.min(.75,boost);
  }
  function ydDbHit(h,amt,kind,src,dtp) {
    if(!fl||fl.phase!=='raid'||!(amt>0)||!src||(kind!=='trap'&&kind!=='monster'))return amt;
    const t=src.type,active=kind==='trap',monster=MONSTERS[t],now=fl.time;
    if(mods.dbMercy&&monster&&h.hp<h.max*.3) {
      amt*=.5;
      if(!(h.dbMercyAt>now)) {
        h.dbMercyAt=now+6;
        addFear(h,mods.dbMercy,null,'dbMercy');
      }
    }
    if(mods.dbShepherd&&monster&&FAMILY_OF[t]==='beast'&&!(h.dbBiteAt>now)&&statusOn(h,'marked')) {
      h.dbBiteAt=now+5;
      setStatus(h,'slow',Math.min(4,mods.dbShepherd));
    }
    if(mods.dbOath&&monster&&FAMILY_OF[t]==='undead'&&h.plague>0&&h.room>=0&&!(h.dbOathAt>now)) {
      h.dbOathAt=now+6;
      for(const o of alive())if(o!==h&&o.room===h.room)addFear(o,mods.dbOath,null,'dbOath');
    }
    if(mods.dbKindling&&dtp==='fire'&&!(h.dbCinderAt>now)&&statusOn(h,'burn')) {
      h.dbCinderAt=now+4;
      addFear(h,mods.dbKindling,null,'dbKindling');
      amt*=.8;
    }
    if(mods.dbRedTrail&&(t==='arrows'||t==='archer')&&statusOn(h,'bleed'))setStatus(h,'marked',Math.min(16,mods.dbRedTrail));
    if(!active)return amt;
    if(dtp==='pierce') {
      // Snapshot the incoming poison before this attack adds a stack.
      let bonus=mods.dbAcid*Math.min(3,h.poison||0);
      if(mods.dbHammer&&h.dbBreachUntil>now) {
        h.dbBreachUntil=0;
        bonus+=mods.dbHammer;
      }
      amt*=1+Math.min(.7,bonus);
      if(mods.dbBarbs&&t==='spikes'&&(statusOn(h,'slow')||rooted(h)))setStatus(h,'bleed',Math.min(8,mods.dbBarbs));
      if(mods.dbQuills&&t==='arrows'&&h.state==='fight'&&!(h.dbQuillsAt>now)) {
        h.dbQuillsAt=now+4;
        setStatus(h,'poison',mods.dbQuills);
      }
      if(mods.dbSludge&&statusOn(h,'wet')&&!(h.dbSludgeAt>now)) {
        h.dbSludgeAt=now+4;
        setStatus(h,'poison',mods.dbSludge);
      }
    } else if(dtp==='blunt') {
      if(mods.dbHammer)h.dbBreachUntil=now+5;
      if(mods.dbConcussion&&statusOn(h,'bleed')&&!(h.dbDazeAt>now)) {
        h.dbDazeAt=now+8;
        setStatus(h,'dazed',Math.min(7,mods.dbConcussion));
      }
    } else if(dtp==='shock'&&mods.dbSputter&&h.poison>0)setStatus(h,'bleed',Math.min(8,mods.dbSputter));
    return amt;
  }
  function ydDbReaction(h,k) {
    if(!fl||fl.phase!=='raid'||!h)return;
    if(k==='seep'&&mods.dbNumb)setStatus(h,'slow',Math.min(7,mods.dbNumb));
    if(k==='discord'&&mods.dbDiscord)setStatus(h,'root',mods.dbDiscord);
    if(k==='shatter'&&mods.dbSplinters)setStatus(h,'bleed',Math.min(10,mods.dbSplinters));
    const r=h.room;
    if(!fl.rooms[r])return;
    if(k==='blaze'&&mods.dbAsh)for(const o of alive()) {
      if(o.room===r&&hdist(o,h)<=2)setStatus(o,'marked',Math.min(18,mods.dbAsh));
    }
    if(k==='detonate'&&mods.dbBlast)for(const o of alive()) {
      if(o.room===r&&cheb(h.tx,h.ty,o.tx,o.ty)<=1)setStatus(o,'dazed',Math.min(6,mods.dbBlast));
    }
    if(k==='steam'&&mods.dbScald)for(const o of alive()) {
      if(o.room===r&&statusOn(o,'wet'))addFear(o,mods.dbScald,null,'dbScald');
    }
    const dynamo=k==='shock'&&mods.dbDynamo,feast=(k==='outbreak'||k==='rise')&&mods.dbFeast;
    if(!mods.dbMetronome&&!dynamo&&!feast)return;
    const beat=ydDbMemory(r),now=fl.time;
    let cuts=0,mech=0;
    if(mods.dbMetronome) {
      if(beat.reaction&&beat.reaction!==k&&now-beat.reactionAt<=5) {
        cuts=Math.min(5,mods.dbMetronome);
        beat.reaction=null;
        floatHero(h,L('Rytm przemian','Changing Tempo'),'#ffcb71',12,-1.7);
      } else {
        beat.reaction=k;
        beat.reactionAt=now;
      }
    }
    if(dynamo&&!(beat.dynamoAt>now)) {
      beat.dynamoAt=now+3;
      mech=Math.min(5,mods.dbDynamo);
    }
    if(cuts||mech||feast)ydDbMembers(r,o=>{
      if(feast&&MONSTERS[o.type]&&FAMILY_OF[o.type]==='undead')ydDbHeal(o,mods.dbFeast);
      ydDbRefresh(o,cuts+(FAMILY_OF[o.type]==='mech'?mech:0));
    });
  }
