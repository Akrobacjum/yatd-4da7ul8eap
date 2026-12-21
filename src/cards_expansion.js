  // Register before the id index and language tables are built. Each numeric
  // effect owns a separate counter so selling, copying, framing and fusion
  // all use the same path as the original deck.
  const ydCardCounters={},ydCardScales={};
  function ydAddon(id,rar,fusion,plate,value,name,enName,tag,enTag,text,enText,opts={}){
    const u={id,rar,plate,name,text,tag,kind:opts.instant?'instant':'card',addon:true,
      en:{name:enName,text:enText,tag:enTag},theme:opts.theme,fusion,req:opts.req,
      needs:opts.needs,all:opts.all,unique:!!opts.unique,stage:Math.min(ONB_FULL,opts.stage||1)};
    if(opts.heart)u.group='heart';
    if(opts.instant)u.apply=opts.instant;
    else{
      ydCardCounters[id]=0;
      if(!opts.fixed)ydCardScales[id]=id;
      u.apply=m=>{m[id]+=value};
    }
    UPGRADES.push(u);
  }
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
  function ydAffinities(){
    const affinities=new Set();
    for(const id of run.deck){const theme=ydCardTheme(UPG[id]);if(theme)affinities.add(theme)}
    if(Object.values(run.famLv||{}).some(v=>v>0))affinities.add('runes');
    for(const it of fl?.items?.values()||[]){
      if(it.temp||it.dropped)continue;
      const theme=ydOldThemes[it.type];
      if(theme)affinities.add(theme);
      if(MONSTERS[it.type])affinities.add('pack');
      if(LOOT_KIND[it.type])affinities.add('loot');
    }
    return affinities;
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
      const affinities=ydAffinities(),fits=pool.filter(u=>affinities.has(ydCardTheme(u)));
      if(fits.length)return pick(fits);
    }
    return pick(pool);
  }
