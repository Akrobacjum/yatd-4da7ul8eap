  // Register before the id index and language tables are built. Each numeric
  // effect owns a separate counter so selling, copying, framing and fusion
  // all use the same path as the original deck.
  const ydCardCounters={},ydCardScales={};
  function ydAddon(id,rar,fusion,plate,value,name,enName,tag,enTag,text,enText,opts={}){
    const u={id,rar,plate,name,text,tag,kind:opts.instant?'instant':'card',addon:true,
      en:{name:enName,text:enText,tag:enTag},theme:opts.theme,fusion,req:opts.req,
      needs:opts.needs,all:opts.all,place:opts.place,unique:!!opts.unique,stage:Math.min(ONB_FULL,opts.stage||1)};
    if(opts.heart)u.group='heart';
    if(opts.instant)u.apply=opts.instant;
    else{
      ydCardCounters[id]=0;
      if(!opts.fixed)ydCardScales[id]=id;
      u.apply=m=>{m[id]+=value};
    }
    UPGRADES.push(u);
  }
  // 0.37: three cards that did the same as another one, only weaker, joined it. They still work where a player has them (a saved
  // run, the album), but no shop offers them any more.
  const YD_JOINED={dfVigil:'isolation',doubleedge:'sticky',dnScorch:'dnCinders'};
  // A card of a chamber comes only while the chamber stands. Without a dungeon (the album, the plan of the day) nothing is checked.
  const ydPlaceStands=place=>!place||!fl?.rooms||fl.rooms.some(R=>(place[0]==='r'?R.rt:R.rk)===place.slice(2));
  // Existing favourites seed the same offer themes as the new cards.
  const ydThemes={
    dread:L('Strach','Fear'),pain:L('Ból','Pain'),hunt:L('Pościg','Pursuit'),combo:'Combo',
    depth:L('Głębia','Depth'),control:L('Kontrola','Control'),loot:L('Skarby','Treasure'),
    fire:L('Żywioły','Elements'),venom:L('Trucizny','Poison'),pack:L('Stado','Pack'),
    craft:L('Warsztat','Workshop'),runes:L('Runy','Runes')
  };
  const ydOldThemes={};
  for(const [theme,ids] of Object.entries({
    dread:'deaf chronicle anatomy oddbodies body falsecall frames lullsleep badnews fearcrown farecho hgallery eyes mirror musicbox creak coffin falsedoor haunt panic portrait ghost nightmares screams dread monsterroar memories heartcry heartdread echo',
    pain:'pact suicide strip heartcore soul gluttony fasting kingsfeast bloodbath skulls execdiary pendulum spikes blood weakspot scars bloodpact harvest sharp heavy hunger heartpatience lastgasp',
    hunt:'well glass trails lonewolf heartbeat alarmplate returngate tracker hound curse heavycrystal warden secondheart heartpulse lastbreath survivors',
    combo:'walls disarm calm gambler overload quickarm onemore sharedmech heartecho doubleedge rhythm cooldown echofire choir bloodflow gearlink',
    depth:'thickwalls wisps depth maze lonely dig mole cheapwalls heartroom',
    control:'sticky cell cocoons deepsleep snare flood isolation cage web gate trapdoor mire blackice cageghost heavyair',
    loot:'loottrap infamous collector cursed nopick wager drawers vaultsnap risinglegend cursedcrown goldendream reliquary greed hoard fever coins golddust lure miser gilded croesus heartgreed',
    fire:'oilslick chainreact conduct bolt tar imp arrows powder fire oil wildfire tarsulfur firepit',
    venom:'plague miasma rats zombie venom toxicfume tainted cauldron spider',
    pack:'batscatter skullwall hellpack bonesunbroken undyingarmy abysspact monster pack mimic ambush restock risen heartguide',
    craft:'crystal infusion gift essence income usurer luckydraw granary bank regrow heartmem tithe stoneheart bloodcredit glutton minimalist pantry copyist soulmirror heartgrowth broker pawnshop deepstash patron darklore darkforge tempered',
    runes:'palette arsenal resonance'
  }))for(const id of ids.split(' '))ydOldThemes[id]=theme;
  const ydCardTheme=u=>u?.theme||ydOldThemes[u?.id];
  function ydCardMotif(u){
    const t=ydCardTheme(u);
    return t?ydThemes[t]:'';
  }
  // Cards in the deck, Gifts included. The stash is inactive and stays out.
  function ydThemeCounts(){
    const counts=new Map();
    for(const id of run.deck){
      const theme=ydCardTheme(UPG[id]);
      if(theme)counts.set(theme,(counts.get(theme)||0)+1);
    }
    return new Map([...counts].sort((a,b)=>b[1]-a[1]));
  }
  // How strongly the run leans towards each theme. Cards are deliberate
  // choices, so one counts for two kinds of traps. A fused card counts twice.
  // Repeated copies of the same trap add nothing.
  function ydAffinities(){
    const score=new Map(),add=(theme,n)=>{if(theme)score.set(theme,(score.get(theme)||0)+n)};
    for(const id of run.deck)add(ydCardTheme(UPG[id]),isFused(id)?4:2);
    add('runes',Math.min(4,2*Object.values(run.famLv||{}).filter(v=>v>0).length));
    const placed=new Set();
    for(const it of fl?.items?.values()||[])if(!it.temp&&!it.dropped)placed.add(it.type);
    for(const type of placed){
      add(ydOldThemes[type],1);
      if(MONSTERS[type]&&ydOldThemes[type]!=='pack')add('pack',1);
      if(LOOT_KIND[type]&&ydOldThemes[type]!=='loot')add('loot',1);
    }
    for(const [theme,n] of score)if(!n)score.delete(theme);
    return new Map([...score].sort((a,b)=>b[1]-a[1]));
  }
  // Bias at most one draw. Keep rarity, unlocks, fixed gifts and the
  // remaining random choices intact. No ghost offers for absent cards.
  function ydRelatedChoice(pool){
    if(pool.length<2)return pool[0];
    const r=Math.random();
    if(r<.28){
      const pairs=pool.filter(u=>fuses(u));
      if(pairs.length)return pick(pairs);
    }
    if(r<.78){
      // Follow the strongest theme this pool can serve. Ties share the draw.
      const affinities=ydAffinities(),power=u=>affinities.get(ydCardTheme(u))||0;
      const top=Math.max(...pool.map(power));
      if(top>0)return pick(pool.filter(u=>power(u)===top));
    }
    return pick(pool);
  }
