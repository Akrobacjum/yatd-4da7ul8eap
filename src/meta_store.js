  // Durable office profile. The demo has its own ledger. A run takes a copy
  // of the current permits at creation and never mutates the office inventory.
  const YD_BASIC = ['dig', 'tunnel', 'expand', 'demolish', 'move', 'upgrade'];
  const YD_KIT = [...YD_BASIC, 'spikes', 'arrows', 'goblin', 'loot', 'crate'];
  const YD_PRICES = {
    bellkeeper: 12, tracker: 16,
    archer: 6, skeleton: 6, rats: 7, ghost: 8, spider: 9, ogre: 13,
    demon: 28, lich: 24, warlord: 21, secret: 9, r_fog: 6, k_goblin: 8, k_armory: 8
  };
  // Traps, the whole price. It follows how strong a trap is (its price in a run, 3 to 5 Essence) and only a little how deep
  // it is researched. The web, the alarm plate and the creaky hinges stay cheap, as first things to buy. The sum of all of
  // them is what it was, so the office takes as long to fill.
  const YD_TRAP_PRICES = {
    alarmplate: 14, returngate: 30, web: 16, trapdoor: 36, cage: 27, fire: 36, portrait: 32, gate: 30, powder: 27,
    mimic: 29, eyes: 29, bones: 32, mirror: 33, creak: 12, coffin: 36, musicbox: 29, pendulum: 36, snare: 27,
    miasma: 39, oilslick: 33, bolt: 33, flood: 23, bell: 27, falsedoor: 30, tar: 37, knobless: 30, weepdoll: 27,
    frostbreath: 37, stormjar: 30, pushfloor: 27, boulder: 33, junkheap: 37
  };
  // An array is [project, ...children]. The same edges drive the map and the
  // purchase check. Each lair follows a tool that actually benefits from it.
  const YD_RESEARCH = [
    {label:L('Pułapki','Traps'), trees:[
      ['spikes', ['web', 'k_spider', 'snare'], ['trapdoor', 'pushfloor', ['cage', ['gate', 'returngate', 'knobless'], 'k_prison']], 'pendulum'],
      ['arrows', 'k_armory', ['fire', ['powder', 'k_forge'], ['oilslick', 'tar']],
        ['flood', ['bolt', 'stormjar', 'frostbreath'], ['miasma', 'k_lab']]]
    ]},
    {label:L('Potwory','Monsters'), trees:[
      ['goblin', ['archer', ['skeleton', ['zombie', 'lich'], 'mourner', 'k_graveyard']],
        ['shaman', 'warlord', 'sapper'], 'k_goblin', ['ogre', 'bridgetroll', 'boulder', 'k_ogre']],
      ['rats', ['bats', 'k_bats'], 'spider'],
      ['imp', ['hound', 'demon'], 'siren', 'k_abyssgate'],
      ['jelly', 'slaggolem']
    ]},
    {label:L('Groza','Fear'), trees:[
      ['portrait', ['eyes', ['mirror', 'falsedoor']], 'k_gallery'],
      ['bones', ['coffin', 'bell'], 'k_ossuary'],
      ['creak', ['musicbox', 'weepdoll', 'k_nursery']],
      ['ghost', 'shade', 'mara', 'k_haunt']
    ]},
    {label:L('Skarbiec','Vault'), trees:[
      ['loot', ['loot2', 'loot3', ['heavychest', 'junkheap'], 'hoarder', 'lcursed'], ['lpotion', 'bait']],
      ['crate', ['mimic', 'k_junk'], ['decoy', 'veil'], ['fortify', 'shackles', 'acid'],
        ['rune', 'altar', 'howl']],
      ['signpost', 'gravestone', 'falsetracks', 'brokenbanner', ['stalealembic', ['falseidol', 'gargoyle']]]
    ]},
    {label:L('Loch','Dungeon'), trees:[
      ['r_fog', ['r_swamp', 'r_ice', 'r_heat'], ['r_grotto', 'r_hush', 'r_crypt', 'r_dark']],
      ['secret', ['r_vault', 'r_gears'], 'r_haven', ['r_draft', 'r_oblivion']],
      ['alarmplate', ['bellkeeper', 'jailer'], 'tracker', 'k_guard']
    ]},
    {label:L('Gildia','Guild'), knowledge:true, trees:[
      ['g_calendar', ['g_bounty', 'g_dossier', 'g_trophies'], ['g_seer', 'g_signs', 'g_debts']],
      ['g_depths', 'g_ranks'],
      ['g_order', ['g_rumor', 'g_goal'], 'g_veteran', 'g_find']
    ]}
  ];
  const ydResearch = new Map();
  YD_RESEARCH.forEach((group,chapter) => {
    group.nodes = [];
    let rows = 0;
    function place(tree,parent=null,depth=0) {
      const [id,...kids] = Array.isArray(tree) ? tree : [tree];
      const node = {id, chapter, parent, depth};
      ydResearch.set(id,node);
      group.nodes.push(node);
      const children = kids.map(k => place(k,id,depth+1));
      node.row = children.length ? (children[0] + children[children.length-1])/2 : rows++;
      return node.row;
    }
    group.trees.forEach(t => place(t));
    group.rows = rows;
    group.cols = Math.max(...group.nodes.map(n => n.depth)) + 1;
  });
  const YD_STOCK = TABS.flatMap(tab => tab.items
    .filter(id => ITEMS[id] && !YD_BASIC.includes(id))
    .map(id => {
      const item = ITEMS[id], kind = tab.id === 'traps' ? 'trap' : tab.id;
      const base = {trap: 7, monster: 8, object: 5, loot: 4, dungeon: 5}[kind];
      const basePrice = YD_KIT.includes(id) ? 0 : YD_PRICES[id] || base + Math.min(10, Math.ceil(item.cost || 0));
      // Deeper research costs more. A new price never revokes a permit.
      const depth = ydResearch.get(id).depth;
      const price = YD_TRAP_PRICES[id] ?? Math.ceil(basePrice * (2 + 0.5 * Math.min(depth,3)));
      return {id, kind, basePrice, price, name: item.name, role: item.tag || '', desc: item.desc || ''};
    })).concat(Object.entries(YD_GUILD).map(([id,G]) => ({id, kind:'guild', basePrice:G.base, price:Math.ceil(G.base * (2 + 0.5 * ydResearch.get(id).depth)),
      name:ITEMS[id].name, role:ITEMS[id].tag, desc:ITEMS[id].desc})));
  // Traps and monsters have three levels. The project itself brings level I,
  // levels II and III are bought on the same tile, each for a share of the
  // project's own price. The starting kit has all of them.
  const YD_RANK_SHARE = [0, 0, .25, .5], YD_RANK_MAX = 3;
  const ydRankPrice = (id, level) => ACTIVE[id] && YD_RANK_SHARE[level]
    ? Math.ceil((YD_STOCK.find(o => o.id === id)?.price || 0) * YD_RANK_SHARE[level]) : 0;
  function ydReadRanks(raw) {
    const out = {};
    if (raw && typeof raw === 'object') for (const {id, price} of YD_STOCK) {
      const level = Math.min(YD_RANK_MAX, ydNat(raw[id]));
      if (ACTIVE[id] && price && level > 1) out[id] = level;
    }
    return out;
  }
  // 0: not owned, or a thing without levels.
  function ydRankOf(p, id) {
    if (!ACTIVE[id] || !p.owned.includes(id)) return 0;
    return YD_KIT.includes(id) ? YD_RANK_MAX : p.workshop?.levels?.[id] || 1;
  }
  // The highest level an element can reach in the current run. A run saved
  // before levels had a price carries no list and keeps all three.
  function ydLevelCap(id) {
    const levels = run?.benefits?.levels;
    return !levels || YD_KIT.includes(id) ? YD_RANK_MAX : levels[id] || 1;
  }
  const ydRoman = level => ['', 'I', 'II', 'III'][level];
  const ydOfferable = (id, owned) => {
    const node = ydResearch.get(id);
    // Imported permits stay usable even if their new predecessor is missing.
    return !!node && (owned.includes(id) || !node.parent || owned.includes(node.parent));
  };
  const ydOfficeKey = demo => 'yatd-office-v1' + (demo ? '-demo' : '');
  const ydProfiles = new Map();
  const ydProfileSource = new WeakMap();
  const YD_TORMENT_GOAL = 10;
  const ydNat = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
  // Compare player placements, not attacks per second. A crate, a potion
  // and a fast monster each count once when the player puts them down.
  const ydDisplayItems = new Set(Object.keys(ITEMS).filter(id =>
    MONSTERS[id] || TRAPS[id] || LOOT_KIND[id] || BUILDINGS[id] || id === 'crate'));
  function ydAddPlacements(totals,counts){
    for(const [id,n] of Object.entries(counts||{}))if(ydDisplayItems.has(id)&&ydNat(n))
      totals[id]=Math.min(Number.MAX_SAFE_INTEGER,ydNat(totals[id])+n);
    return totals;
  }
  function ydTopUses(profile=ydReadProfile()){
    const counts=ydAddPlacements({},profile?.collection?.placements);
    return Object.entries(counts).map(([id,count])=>({id,count}))
      .sort((a,b)=>b.count-a.count||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,4);
  }
  function ydCountPlacement(id){
    if(!ydDisplayItems.has(id))return;
    // Keep an immutable per-wave snapshot for undo, local saves and raids.
    // An older live raid can already have placements when first resumed.
    const counts=run.ydPlacements?.wave===run.wave?run.ydPlacements.counts:ydPastPlacements(fl.byType,run.wave);
    run.ydPlacements={wave:run.wave,counts:ydAddPlacements({...counts},{[id]:1})};
  }
  function ydPastPlacements(items,wave){
    const counts={};
    for(const [id,stats] of Object.entries(items||{})){
      // Old first-wave reports also counted the two free starter traps.
      const free=wave===1&&START_TRAPS.some(([type])=>type===id)?1:0;
      const n=ydNat(stats?.placed)-free;
      if(n>0&&ydDisplayItems.has(id))counts[id]=n;
    }
    return counts;
  }
  // The rate of earning XP stays at 1 per combat Essence. Only pre-1.35.7
  // account totals are rescaled. Never rewrite a run receipt or wave score.
  const YD_PROGRESS_VERSION=2;
  function ydAccountXP(raw){
    const value=ydNat(raw?.xp);
    return raw?.progressVersion>=YD_PROGRESS_VERSION ? value : Math.min(Number.MAX_SAFE_INTEGER,value*2);
  }
  // Advancing from level L costs 300 L EXP. Invert the triangular sum
  // directly so an endless run can award several levels in the same wave.
  function ydAccountProgress(xp) {
    const total = ydNat(xp), step = 300;
    const level = Math.floor((1 + Math.sqrt(1 + 8 * Math.floor(total / step))) / 2);
    const required = step * level;
    return {level, current:total - required / 2 * (level - 1), required, total};
  }
  // The album records discoveries. It gives no extra copies or power to a
  // new run. Only named cards and known families can cross into the profile.
  const YD_COLLECTIBLE = new Set(UPGRADES.filter(u => u.kind === 'card' || u.kind === 'instant').map(u => u.id));
  const ydEmptyCollection = () => ({cards:[], fused:[], runes:{}});
  function ydMergeCollection(album, source) {
    if (!source || typeof source !== 'object' || source.ydBenchmark || source.daily) return false;
    let changed = false;
    function take(id, fused = false) {
      if (!YD_COLLECTIBLE.has(id)) return;
      if (!album.cards.includes(id)) { album.cards.push(id); changed = true; }
      if (fused && UPG[id].kind === 'card' && !UPG[id].unique && !album.fused.includes(id)) {
        album.fused.push(id); changed = true;
      }
    }
    const list = a => Array.isArray(a) ? a : [];
    // The historical 'sold' list includes cards explicitly declined by the
    // player. Ignore that list, the shop, pending choices and copied effects.
    for (const field of ['cards','upgrades','deck','stash','heartCards']) {
      for (const id of list(source[field])) take(id);
    }
    for (const field of ['fused','collectedFused']) for (const id of list(source[field])) take(id, true);
    take(source.heartPick?.took);
    for (const gift of list(source.heartPicks)) take(gift?.took);
    for (const family of Object.keys(FAMILIES)) {
      const current = album.runes[family] || 0;
      const level = Math.max(current, ...[source.famLv?.[family],source.runes?.[family]]
        .filter(lv => Number.isInteger(lv) && lv > 0 && lv <= RUNE_MAX),
        Math.min(RUNE_MAX, list(source.runes).filter(id => id === family).length),
        source.shop?.runeDone === family ? 1 : 0);
      if (level > current) { album.runes[family] = level; changed = true; }
    }
    return changed;
  }
  function ydCardCollection(demo = !!window.YD.demo) {
    const album = ydReadProfile(demo).collection;
    return {cards:album.cards.slice(),fused:album.fused.slice(),runes:{...album.runes}};
  }
  function ydCollectionReport(r) {
    if (r.ydBenchmark || r.daily) return {ydBenchmark:true};
    const known = ids => Array.isArray(ids) ? ids.filter(id => YD_COLLECTIBLE.has(id)) : [];
    const famLv = {};
    for (const id of Object.keys(FAMILIES)) {
      const n = ydNat(r.famLv?.[id]);
      if (n && n <= RUNE_MAX) famLv[id] = n;
    }
    return {stash:known(r.stash),heartCards:known(r.heartCards),collectedFused:known(r.collectedFused),famLv};
  }
  function ydAlbumOwner(demo) {
    const p = ydReadProfile(demo), key = ydOfficeKey(demo);
    // A report cursor may finish after a purchase in a different tab.
    try {
      if (p.persistent && ydProfileSource.get(p) !== localStorage.getItem(key)) {
        ydProfiles.delete(key);
        return ydReadProfile(demo);
      }
    } catch (_) {}
    return p;
  }
  function ydRecordCollection() {
    if (!userStarted || !run?.yd || run.over || run.ydBenchmark || run.daily || !!run.yd.demo !== !!window.YD.demo) return;
    const demo = !!run.yd.demo, p = ydAlbumOwner(demo);
    if (ydMergeCollection(p.collection,run)) ydSaveProfile(p,demo);
  }
  function ydTakeUpgrade(id) {
    run.upgrades.push(id);
    ydBindingReward(id);
    if (isFused(id)) {
      const seen = run.collectedFused || (run.collectedFused = []);
      if (!seen.includes(id)) seen.push(id);
    }
    ydRecordCollection();
  }
  // Recover evidence once, from the matching campaign and its local reports.
  // Read reports one at a time. Neither timelines nor player metadata are kept.
  const ydCardCollectionReady = Promise.resolve().then(async () => {
    const demo = ydDemo, initial=ydReadProfile(demo);
    const importCards=!initial.collectionImported;
    // The local archive can contain reports from an earlier owner. Match
    // only waves the current account has already settled, across both sources.
    const paid=new Map(initial.collection.placements?[]:initial.receipts.map(r=>[r.id,r.wave]));
    if (!importCards&&!paid.size) return;
    const placements={}, seen=new Set();
    const imported = ydEmptyCollection();
    function collect(owner, waves, long) {
      if (!owner || owner.ydBenchmark || (!demo && owner.status === 'demo') ||
          (owner.yd && !!owner.yd.demo !== demo)) return;
      if(importCards)ydMergeCollection(imported,owner);
      const id=owner.runId||owner.id,limit=paid.get(id);
      for (const batch of [waves,long]) if (Array.isArray(batch)) {
        for (const w of batch) {
          if(importCards){
            ydMergeCollection(imported,w);
            ydMergeCollection(imported,w?.summary);
          }
          const row=w?.summary||w,number=ydNat(row?.wave);
          if(!limit||!number||number>limit||w?.partial||row.partial||!row.items)continue;
          const key=id+':'+number;
          if(seen.has(key))continue;
          seen.add(key);
          ydAddPlacements(placements,ydPastPlacements(row.items,number));
        }
      }
    }
    const previous = loadSave()?.run;
    collect(previous,previous?.waves,previous?.waveDocs);
    // The local checkpoint must still count if IndexedDB is blocked or slow.
    const saved = ydAlbumOwner(demo);
    if (ydMergeCollection(saved.collection,imported)) {
      ydSaveProfile(saved,demo);
      window.dispatchEvent(new Event('yatd-collection'));
    }
    let complete = false;
    try {
      const db = await reportDB();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('reports','readonly');
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        const request = tx.objectStore('reports').openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) return;
          const doc = cursor.value;
          if (doc?.format === 'yatd-run') collect(doc.run,doc.waves,doc.long);
          cursor.continue();
        };
      });
      complete = true;
    } catch (_) {}   // Private browsing may have checkpoints but no IndexedDB.
    if(!importCards&&!seen.size)return;
    const p = ydAlbumOwner(demo);
    const recover=paid.size&&!p.collection.placements&&p.receipts.some(r=>paid.has(r.id));
    if(recover&&(complete||seen.size))p.collection.placements=placements;
    const changed = ydMergeCollection(p.collection,imported)||!!(recover&&seen.size);
    if(importCards)p.collectionImported = complete;
    if (changed || (complete && p.persistent && ydProfileSource.get(p) != null)) ydSaveProfile(p,demo);
    if (changed) window.dispatchEvent(new Event('yatd-collection'));
  });
  // These are independent construction permits. Room costs are paid once,
  // even when different research chapters share a room.
  const ydHallPrices = {
    steel:0, iron:0, alchemy:24, mirrors:24, relics:30,
    green:0, beast:18, undead:28, demons:42, watch:32,
    hoard:0, armory:0, ritual:32, album:0,
    lairs:0, workshop:24, tombs:36, grotto:22, blueprints:38, chronicle:45,
    kitchen:45, lounge:55, games:70, sports:90, tavern:110
  };
  const ydHallPlans=['gallery','den','vault','archive','club'].flatMap(wing=>
    ydOfficeHalls(wing).filter(h=>h.theme!=='memory').map((h,page)=>({...h,wing,page,room:page?wing+'-'+page:wing,price:ydHallPrices[h.theme]})));
  const ydProjectRooms=new Map(ydHallPlans.flatMap(h=>h.items.map(id=>[id,h])));
  const ydProjectHall=id=>ydProjectRooms.get(id);
  const ydResearchStock = new Map(YD_STOCK.map(item=>[item.id,item]));
  function ydBuiltHalls(raw,owned){
    const built=new Set(Array.isArray(raw)?raw:[]);
    return ydHallPlans.filter(h=>!h.price||built.has(h.theme)||h.items.some(id=>owned.includes(id))).map(h=>h.theme);
  }
  function ydBuyHall(theme){
    const fail=(pl,en)=>({ok:false,reason:L(pl,en)});
    if(userStarted&&run&&!run.over)return fail('Budowa między rozgrywkami.','Build between runs.');
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo),hall=ydHallPlans.find(h=>h.theme===theme);
    if(!hall||!Number.isSafeInteger(hall.price)||hall.price<=0||p.halls.includes(theme))
      return fail('Sala niedostępna lub już gotowa.','Unavailable or already built.');
    if(p.coins<hall.price)return fail('Za mało koron.','Not enough Crowns.');
    const before=p.coins;
    p.coins-=hall.price;p.halls.push(theme);
    ydSaveProfile(p,demo);
    if(!p.persistent){
      p.coins=before;p.halls.pop();
      return fail('Brak miejsca na zapis. Korony zostały w skarbcu.','Storage unavailable. No Crowns spent.');
    }
    sfx('construct');
    ydObserve('construction',{room:hall.wing,page:hall.page,price:hall.price,balance:p.coins});
    return {ok:true,reason:''};
  }
  function ydReadProfile(demo = !!window.YD.demo) {
    const key = ydOfficeKey(demo);
    if (ydProfiles.has(key)) return ydProfiles.get(key);
    let raw = {}, persistent = true, data = null;
    try {
      data = localStorage.getItem(key);
      if (data) raw = JSON.parse(data) || {};
      else if (!demo) {
        // Keep historic records without importing discontinued heart bonuses.
        const old = JSON.parse(localStorage.getItem('yatd-origins-v1') || '{}');
        raw = {bestWave: old?.bestWave, wins: old?.wins};
      }
    } catch (e) { persistent = false; }
    const owned = Array.isArray(raw.owned) ? raw.owned : [];
    const xp=ydAccountXP(raw);
    const p = {
      persistent, coins: ydNat(raw.coins), xp, progressVersion:YD_PROGRESS_VERSION,
      identity:ydCleanIdentity(raw.identity,xp),
      collection:ydEmptyCollection(), collectionImported:raw.collectionImported === true,
      // Local weekly rewards are separate from verified native purchases.
      earnedRubies: ydNat(raw.earnedRubies), bonusDay: ydNat(raw.bonusDay),
      daily: ydReadBoard(raw.daily,'daily'), weekly: ydReadBoard(raw.weekly,'weekly'),
      owned: YD_KIT.concat(YD_STOCK.filter(o => o.price && owned.includes(o.id)).map(o => o.id)),
      bestWave: ydNat(raw.bestWave), wins: ydNat(raw.wins), runs: ydNat(raw.runs),
      waves: ydNat(raw.waves), kills: ydNat(raw.kills), fled: ydNat(raw.fled),
      // Preserve unfinished legacy credit once. Future kills remain a separate statistic.
      tormentProgress: Math.min(YD_TORMENT_GOAL, ydNat(raw.tormentProgress ?? raw.kills)),
      career: ydReadCareer(raw.career,demo,raw.progressVersion),
      claimed: Array.isArray(raw.claimed) ? raw.claimed.filter(q => typeof q === 'string') : [],
      receipts: Array.isArray(raw.receipts) ? raw.receipts.filter(r =>
        typeof r?.id === 'string' && ydNat(r.wave) > 0 && ydNat(r.total) === r.total).slice(-32) : []
    };
    p.pending = ydReadPending(raw.pending,p);
    if (p.claimed.includes('kills')) p.tormentProgress = YD_TORMENT_GOAL;
    p.halls=ydBuiltHalls(raw.halls,p.owned);
    p.goal='';   // Pinned research goals were removed. Older cloud copies still expect the field.
    ydMergeCollection(p.collection,raw.collection);
    if(raw.collection?.placements)p.collection.placements=ydAddPlacements({},raw.collection.placements);
    p.workshop=ydReadBenefits(raw.workshop,p.collection);
    // An office from before levels had a price keeps every level of what it owns.
    if(data&&!raw.workshop?.levels)
      p.workshop.levels=ydReadRanks(Object.fromEntries(p.owned.map(id=>[id,YD_RANK_MAX])));
    ydProfileSource.set(p, data);
    ydProfiles.set(key, p);
    return p;
  }
  function ydSaveProfile(p, demo) {
    try {
      const data = JSON.stringify(p);
      const changed = !demo && localStorage.getItem(ydOfficeKey(demo)) !== data;
      localStorage.setItem(ydOfficeKey(demo), data);
      ydProfileSource.set(p, data);
      p.persistent = true;
      if (changed) ydCloudMark();
    }
    catch (e) { p.persistent = false; }  // Keep the entire ledger in RAM for private WebViews.
  }
  window.addEventListener('storage', e => {
    if (e.key == null) ydProfiles.clear();
    else if (ydProfiles.get(e.key)?.persistent) ydProfiles.delete(e.key);
  });
  function ydProgress() {
    const {coins, xp, earnedRubies, owned, halls, bestWave, wins, runs, waves, persistent} = ydReadProfile();
    const premium = earnedRubies + (typeof ydServices !== 'undefined' ? ydServices.wallet().rubies : 0);
    return {coins, xp, premium, earnedRubies, bestWave, wins, runs, waves, persistent, halls:halls.slice(), owned: owned.slice()};
  }
  function ydOwned(id) { return ydReadProfile().owned.includes(id); }
  function ydTormentGoal(count) {
    const heroes = count ? count + ' ' : '';
    return L('Przetrzymaj ' + heroes + 'bohaterów w lochu. Każdy musi spędzić co najmniej ' + TORMENT_GOAL_SECONDS + ' s w bólu lub strachu.',
      'Keep ' + heroes + 'heroes in the dungeon. Each must spend at least ' + TORMENT_GOAL_SECONDS + ' seconds wounded or afraid.');
  }
  function ydQuests(p, demo) {
    const jobs = [
      ['first', L('Pierwsza wypłata', 'First payday'), L('Dokończ pierwszą falę.', 'Finish your first wave.'), p.runs, 1, 3],
      ['kills', L('Przedłużony pobyt', 'Extended stay'), ydTormentGoal(YD_TORMENT_GOAL), p.tormentProgress, YD_TORMENT_GOAL, 7],
      ['champion', L('Do pięciu razy sztuka', 'Fifth time lucky'), L('Przetrwaj falę 5.', 'Survive wave 5.'), p.bestWave, 5, 10],
      ['panic', L('Wyjście awaryjne', 'Emergency exit'), L('Przegoń 5 bohaterów strachem.', 'Scare off 5 heroes.'), p.fled, 5, 9],
      demo
        ? ['ten', L('Praca na dwie zmiany', 'Double shift'), L('Przetrwaj łącznie 10 fal.', 'Survive 10 waves in total.'), p.waves, 10, 12]
        : ['win', L('Złodupiec roku', 'Villain of the year'), L('Obroń Gloomheart w 10. fali.', 'Defend the Gloomheart in wave 10.'), p.wins, 1, 20]
    ];
    return jobs.map(([id,name,desc,value,goal,reward]) => ({
      id, group:id==='kills'?'torment':id==='panic'?'fear':'defense', name, desc, goal, reward, ruby:false,
      difficulty:({first:1,kills:2,champion:2,panic:2,ten:2,win:3})[id],
      progress: Math.min(goal,value), done: p.claimed.includes(id)
    })).concat(ydCareerQuests(p,demo)).map(q => ({
      ...q, period:'quests', ready:!q.done && q.progress >= q.goal
    }));
  }
  // Daily and weekly pools share definitions so an objective never appears
  // twice. The first 15 work with the starting kit. Other definitions
  // can require permanent permits, groups of tools, or a full-length run.
  const YD_DAY = 86400000;
  const YD_PERIODS = ['weekly','daily'];
  const YD_JOBS = new Map([
    // id, name, instructions, daily goal, weekly goal, base reward, wave progress
    ['hold', L('Nocna zmiana','Night shift'), L('Przetrwaj fale najazdów.', 'Survive waves.'), 3, 36, 4,
      () => +(!ydDefeated())],
    ['hunt', L('Lista gości','Guest list'), ydTormentGoal(), 7, 100, 4,
      s => s.tormented],
    ['clean', L('Spis z natury','Stock check'), L('Obroń fale, nie pozwalając wyrwać Gloomhearta.', 'Hold waves without letting anyone take the Gloomheart.'), 2, 28, 5,
      s => +(!ydDefeated() && !s.crystalTaken && !fl.crystalLost && !fl.hunger?.ate)],
    ['fear', L('Gęsia skórka','Goosebumps'), L('Zadaj punkty strachu.', 'Inflict fear points.'), 180, 10000, 4,
      s => Math.round(s.fearDealt)],
    ['combo', L('Efekt domina','Domino effect'), L('Zrób combo ×3 lub wyższe w różnych falach.', 'Reach a combo of 3 or higher in separate waves.'), 2, 32, 5,
      s => +(s.maxCombo >= 3)],
    ['springs', L('Przegląd techniczny','Routine maintenance'), L('Uruchamiaj pułapki.', 'Trigger traps.'), 18, 550, 4,
      () => Object.keys(fl.byType).reduce((n,t) => n + (TRAPS[t] ? fl.byType[t].fires || 0 : 0), 0)],
    ['spikes', L('Boso po lochu','Barefoot in the dark'), L('Trafiaj bohaterów kolcami.', 'Hit heroes with spikes.'), 7, 150, 4,
      () => fl.byType.spikes?.hits],
    ['arrows', L('Poczta ekspresowa','Express delivery'), L('Trafiaj bohaterów strzałami.', 'Hit heroes with arrows.'), 5, 180, 4,
      () => fl.byType.arrows?.hits],
    ['upgrades', L('Awans służbowy','Promotion day'), L('Ulepszaj pułapki lub potwory.', 'Upgrade traps or monsters.'), 3, 48, 5,
      s => s.upgrades],
    ['meal', L('Pełna miska','A square meal'), L('Nakarm Gloomheart w czasie fali bez dopłaty z rezerwy.', 'Feed the Gloomheart during a wave without drawing from reserves.'), 2, 24, 6,
      () => +!!fl.hunger?.fedWave],
    ['essence', L('Utarg','Cash flow'), L('Zdobywaj Esencję w walce.', 'Earn Essence in combat.'), 180, 4200, 5,
      () => Math.round(fl.score)],
    ['teeth', L('Rozmowa kwalifikacyjna','Job interview'), L('Zadaj obrażenia potworami.', 'Deal damage with monsters.'), 180, 4500, 5,
      () => Math.round(Object.entries(fl.byType).reduce((n,[t,b]) =>
        n + (MONSTERS[t] ? (b.dmg || 0) + (b.passiveDmg || 0) : 0), 0))],
    ['guard', L('Związek zawodowy','Union rules'), L('Przetrwaj fale z żywym potworem na straży.', 'Survive waves with a living monster on guard.'), 2, 14, 5,
      () => +(!ydDefeated() && [...fl.items.values()].some(it => MONSTERS[it.type] && !it.temp && !it.down && it.hp > 0))],
    ['dig', L('Więcej piwnicy','Cellar extension'), L('Wykop nowe pokoje.', 'Dig new rooms.'), 2, 16, 5,
      () => fl.byType.dig?.placed],
    ['march', L('Wizyta kontrolna','Inspection day'), L('Przetrwaj falę trzecią lub dalszą.', 'Survive wave 3 or later.'), 1, 22, 6,
      () => +(run.wave >= 3 && !ydDefeated())],
    ...ydExtraContracts()
  ].map(([id,name,desc,daily,weekly,reward,count,eligible]) => [id, {name,desc,daily,weekly,reward,count,eligible}]));
  function ydJobAvailable(job,p,demo=!!window.YD.demo) {
    return !!job && (!job.eligible || !!job.eligible(p,demo));
  }
  // A weekly goal is fixed when drawn. Unlocking a project never moves the
  // finish line. Boards saved before 1.35.4 retain their original terms.
  const YD_WEEK_OLD = {hold:16,hunt:36,clean:9,fear:950,combo:10,springs:90,spikes:35,arrows:25,upgrades:14,meal:8,essence:1050,teeth:900,guard:9,dig:8,march:7};
  function ydNewSlot(p,kind,id,replaced=''){
    const q={id,progress:0,done:false,replaced};
    if(kind==='weekly'){
      const permits=p.owned.length-YD_KIT.length;
      q.tier=permits>=30?2:permits>=10?1:0;
    }
    return q;
  }
  function ydSlotGoal(q,kind) {
    const job=YD_JOBS.get(q.id);
    if(kind==='daily')return job.daily;
    if(q.tier==null && YD_WEEK_OLD[q.id])return YD_WEEK_OLD[q.id];
    return Math.ceil(job.weekly*(4+ydNat(q.tier))/4);
  }
  // The amount alone completes a contract, in one run or in many. The run
  // list in weekly boards saved before 0.37.0 is ignored.
  const ydSlotReady = (q,kind) => q.progress>=ydSlotGoal(q,kind);
  function ydReadBoard(raw, kind) {
    if (!raw || !ydNat(raw.day) || raw.day > 99999990 || !Array.isArray(raw.slots) || raw.slots.length !== 3 ||
        (kind === 'weekly' && (raw.day + 3) % 7 !== 0)) return null;
    const seen = new Set(), slots = [];
    for (const q of raw.slots) {
      if (!YD_JOBS.has(q?.id) || seen.has(q.id)) return null;
      const slot={id:q.id,done:!!q.done,replaced:YD_JOBS.has(q.replaced)?q.replaced:''};
      if(kind==='weekly' && (q.tier!=null || !YD_WEEK_OLD[q.id]))slot.tier=Math.min(2,ydNat(q.tier));
      const goal=ydSlotGoal(slot,kind);
      slot.progress=q.done?goal:Math.min(goal,ydNat(q.progress));
      slots.push(slot);
      seen.add(q.id);
    }
    return {day:raw.day, slots, round:ydNat(raw.round), draws:ydNat(raw.draws),
      bonusReady:kind==='weekly' && raw.bonusReady===true};
  }
  // Challenge rewards count completed attempts, at most one per UTC date.
  // Reserve enough dates for this specific weekly tier before drawing it.
  function ydCanFinishChallenge(q,kind,day,today,demo) {
    if (demo) return false;
    const until = day + (kind === 'weekly' ? 7 : 1);
    if (until-today < ydSlotGoal(q,kind)-q.progress) return false;
    const sv = loadSave(true)?.run, book = ydDailyBook(sv || null);
    let remaining = 0;
    for (let n=Math.max(day,today); n<until; n++) {
      const key = ydDayKey(n*YD_DAY), row = book.days[key];
      if (!row || (sv?.daily?.scored && sv.daily.day === key && ydDailyOpen(book,sv))) remaining++;
    }
    return q.progress + remaining >= ydSlotGoal(q,kind);
  }
  function ydCandidates(p, kind, day, demo=!!window.YD.demo, draw=0, today=Math.floor(Date.now()/YD_DAY)) {
    // Deterministic shuffle independent from the combat RNG. Exclude both
    // current sets, including discarded tasks, before drawing replacements.
    const unavailable = new Set();
    for (const k of YD_PERIODS) for (const q of p[k]?.slots || []) {
      unavailable.add(q.id);
      if (q.replaced) unavailable.add(q.replaced);
    }
    const ids = [...YD_JOBS.keys()].filter(id => !unavailable.has(id) && ydJobAvailable(YD_JOBS.get(id),p,demo) &&
      (id !== 'challenge' || ydCanFinishChallenge(ydNewSlot(p,kind,id),kind,day,today,demo)));
    let seed = (day * 2 + +(kind === 'weekly') + Math.imul(draw,0x9e3779b9)) >>> 0;
    for (let i=ids.length-1;i>0;i--) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      const j = Math.floor((i+1) * seed / 4294967296);
      [ids[i],ids[j]] = [ids[j],ids[i]];
    }
    return ids;
  }
  // Store only the identities of completed rewards left on older boards. The amount
  // and localized labels always come from the same definitions as live jobs.
  function ydReadPending(raw,p) {
    const seen = new Set(), pending = [];
    for (const q of Array.isArray(raw) ? raw : []) {
      if (!YD_PERIODS.includes(q?.kind)) continue;
      const {kind,day,id} = q, board=p[kind], round=ydNat(q.round);
      if (!ydNat(day) || !board || (kind === 'weekly' && (day+3)%7 !== 0)) continue;
      if (day > board.day || (day === board.day && round >= board.round)) continue;
      if (id === 'ruby' ? kind !== 'weekly' || day === board.day || round !== 0 : !YD_JOBS.has(id)) continue;
      const key = ydPeriod(kind,day,round) + ':' + id;
      if (!seen.has(key)) pending.push({kind,day,round,id,...(q.tier!=null?{tier:Math.min(2,ydNat(q.tier))}:{})});
      seen.add(key);
    }
    return pending;
  }
  function ydPeriod(kind,day,round=0) {
    // The initial board keeps its legacy key. Repeated jobs on the same
    // calendar day have different receipts after a manual refresh.
    return kind + ':' + new Date(day*YD_DAY).toISOString().slice(0,10) + (round ? ':'+round : '');
  }
  function ydWeekReady(p) {
    return p.weekly.day > p.bonusDay && (p.weekly.bonusReady ||
      p.weekly.slots.every(q => q.done || ydSlotReady(q,'weekly')));
  }
  function ydPendingQuest({kind,day,round,id,tier}) {
    const common = {kind,id,period:ydPeriod(kind,day,round),ready:true,done:false};
    if (id === 'ruby') return {...common,ruby:true,goal:3,progress:3,reward:0,
      name:L('Komplet tygodniowy','Weekly set'),
      desc:L('Wykonaj trzy zlecenia tygodniowe.','Complete all three weekly contracts.')};
    const job = YD_JOBS.get(id),goal=ydSlotGoal({id,tier},kind);
    return {...common,ruby:false,name:job.name,desc:job.desc,goal,progress:goal,
      reward:job.reward*(kind === 'daily' ? 1 : 3)};
  }
  function ydKeepRewards(p,kind,expired) {
    const {day,round=0}=p[kind];
    for (const q of ydBoard(p,kind).quests) {
      if (q.ready) p.pending.push({kind,day,round,id:q.id,tier:q.tier});
    }
    // A weekly bonus is always tied to its calendar week, across all sets.
    if (expired && kind==='weekly' && ydWeekReady(p)) p.pending.push({kind,day,round:0,id:'ruby'});
  }
  function ydRotateBoards(p, now=Date.now(), demo=!!window.YD.demo, creditingChallenge=false) {
    // Day 0 was Thursday. Keep the latest observed day across clock rollback.
    const today = Math.max(Math.floor(now / YD_DAY), p.daily?.day || 0, p.weekly?.day || 0);
    let changed = false;
    for (const kind of YD_PERIODS) {
      const day = kind === 'daily' ? today : today - (today + 3) % 7;
      const board=p[kind];
      if (board?.day === day) {
        // Repair only unavailable outstanding jobs on an imported board.
        const locked = q => !q.done && !ydSlotReady(q,kind) &&
          (!ydJobAvailable(YD_JOBS.get(q.id),p,demo) ||
           (q.id==='challenge' && !creditingChallenge && !q.progress && !ydCanFinishChallenge(q,kind,day,today,demo)));
        if (!board.slots.some(locked)) continue;
        const ids = ydCandidates(p,kind,day,demo,0,today);
        p[kind]={...board,slots:board.slots.map(q=>locked(q)?ydNewSlot(p,kind,ids.shift()):q)};
      } else {
        if (board) ydKeepRewards(p,kind,true);
        const ids = ydCandidates(p,kind,day,demo,0,today);
        p[kind] = {day,round:0,draws:0,bonusReady:false,slots:ids.slice(0,3).map(id=>ydNewSlot(p,kind,id))};
      }
      changed = true;
    }
    return changed;
  }
  function ydBoard(p,kind) {
    const {day,slots,round} = p[kind];
    const period = ydPeriod(kind,day,round);
    const resetAt = (day + (kind === 'daily' ? 1 : 7)) * YD_DAY;
    const quests = slots.map(q => {
      const {id,progress,done} = q, job = YD_JOBS.get(id);
      return {id,kind,period,progress,done,ready:!done && ydSlotReady(q,kind),name:job.name,desc:job.desc,goal:ydSlotGoal(q,kind),
        tier:q.tier,
        reward:job.reward*(kind === 'daily' ? 1 : 3),rerolled:!!q.replaced};
    });
    return {period,resetAt,quests};
  }
  function ydCreditBoards(p,demo=!!window.YD.demo) {
    ydRotateBoards(p,Date.now(),demo);
    const hadBonus = ydWeekReady(p);
    for (const kind of YD_PERIODS) {
      for (const q of p[kind].slots) {
        if (q.done || ydSlotReady(q,kind)) continue;
        const job=YD_JOBS.get(q.id), add=ydNat(job.count(fl.stats));
        if (!add) continue;
        q.progress=Math.min(ydSlotGoal(q,kind),q.progress+add);
        if (ydSlotReady(q,kind)) run.ydReadyQuests.push(job.name);
      }
    }
    if (!hadBonus && ydWeekReady(p)) run.ydReadyQuests.push(L('Komplet tygodniowy','Weekly set'));
  }
  function ydClaimQuest(period,id) {
    return ydClaimRewards({period,id});
  }
  function ydClaimAll(){
    return ydClaimRewards(null);
  }
  // Resolve against the latest profile, not a filtered or paginated screen.
  // Refreshes can repeat an ID. The period distinguishes each earned copy.
  function ydClaimRewards(only) {
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo);
    // Rotation may move expired jobs into pending. Stage that move too,
    // so a failed write leaves both the previous boards and balances intact.
    const next={...p,pending:p.pending.slice()};
    ydRotateBoards(next);
    let coins=0,rubies=0,count=0;
    const events=new Map();
    function take(q){
      if(!q.ready || (only && (q.id!==only.id || q.period!==only.period)))return false;
      const board=q.kind||'quests',method=q.ruby?'rubies':'coins',key=board+'/'+method;
      const value=q.ruby?1:q.reward;
      if(q.ruby)rubies+=value;else coins+=value;
      count++;
      // A large collection should not displace the whole activity log.
      if(!events.has(key))events.set(key,{board,method,reward:0,count:0});
      const event=events.get(key);
      event.reward+=value;event.count++;
      if(only)event.id=q.id;
      return true;
    }
    if(!only||only.period==='quests'){
      const ids=ydQuests(next,demo).filter(take).map(q=>q.id);
      if(ids.length)next.claimed=p.claimed.concat(ids);
    }
    for(const kind of YD_PERIODS){
      const board=ydBoard(next,kind);
      if(only&&only.period!==board.period)continue;
      if(kind==='weekly'&&take({kind,id:'ruby',period:board.period,ruby:true,ready:ydWeekReady(next)}))
        next.bonusDay=next.weekly.day;
      const slots=next[kind].slots.map((slot,i)=>take(board.quests[i])?{...slot,done:true}:slot);
      next[kind]={...next[kind],slots};
    }
    next.pending=next.pending.filter(row=>!take(ydPendingQuest(row)));
    if (!count || !Number.isSafeInteger(p.coins + coins) || !Number.isSafeInteger(p.earnedRubies + rubies)) {
      return {ok:false,reason:L('Brak nagrody do odbioru.','No reward to claim.'),coins:0,rubies:0};
    }
    next.coins+=coins;next.earnedRubies+=rubies;
    ydSaveProfile(next,demo);
    if (!next.persistent) return {ok:false,coins:0,rubies:0,
      reason:L('Nie udało się zapisać. Nagrody nadal czekają.', 'Could not save. Your rewards are still available.')};
    Object.assign(p,next);
    ydProfileSource.set(p,ydProfileSource.get(next));
    for(const event of events.values())ydObserve('claim',event);
    return {ok:true,reason:'',coins,rubies,count};
  }
  let ydRerollBusy = false;
  function ydRefreshOptions() {
    const off = {ad:false,rubies:false,cost:0};
    if (window.YD.demo || !ydReadProfile().persistent || typeof ydServices === 'undefined' ||
        !ydServices.refreshOptions || !ydServices.refreshQuest) return off;
    const options = ydServices.refreshOptions();
    const cost = ydNat(options?.cost);
    return {ad:options?.ad === true, rubies:options?.rubies === true && cost > 0, cost};
  }
  // Prototype fallback for clients without a live exchange provider. The
  // calendar and wallet never change. A replacement is committed atomically
  // with the saved rewards, so a failed disk write cannot lose progress.
  function ydFreeRefresh(period, id='') {
    const failed = {ok:false,reason:L('Zestaw się zmienił. Spróbuj ponownie.', 'The board changed. Try again.')};
    const options=ydRefreshOptions(), demo=!!window.YD.demo;
    if (ydRerollBusy || (userStarted && run && !run.over) || options.ad || options.rubies) return failed;
    const p=ydAlbumOwner(demo);
    if (ydRotateBoards(p)) ydSaveProfile(p,demo);
    const kind=YD_PERIODS.find(k=>ydPeriod(k,p[k].day,p[k].round)===period);
    if (!kind) return failed;
    const board=p[kind], draws=ydNat(board.draws)+1;
    const ids=ydCandidates(p,kind,board.day,demo,draws);
    if (ids.length<3 || !Number.isSafeInteger(draws)) return failed;
    const next={...p};
    if (id) {
      const slot=board.slots.find(q=>q.id===id);
      if (!slot || slot.done || ydSlotReady(slot,kind)) return failed;
      next[kind]={...board,draws,slots:board.slots.map(q=>q===slot?ydNewSlot(p,kind,ids[0],id):q)};
    } else {
      const round=ydNat(board.round)+1;
      if (!Number.isSafeInteger(round)) return failed;
      next.pending=p.pending.slice();
      ydKeepRewards(next,kind,false);
      next[kind]={day:board.day,round,draws,bonusReady:kind==='weekly' && ydWeekReady(p),
        slots:ids.slice(0,3).map(id=>ydNewSlot(p,kind,id))};
    }
    ydSaveProfile(next,demo);
    if (!next.persistent) return {ok:false,reason:L('Nie udało się zapisać. Zlecenia bez zmian.',
      'Could not save. Your contracts are unchanged.')};
    Object.assign(p,next);
    ydProfileSource.set(p,ydProfileSource.get(next));
    ydObserve('reroll',{board:kind,method:'free',count:id?1:3,...(id?{id:ids[0],previous:id}:{})});
    return {ok:true,reason:''};
  }
  // A paid swap is never a surprise: the player sees the next contract first.
  function ydSwapFor(period) {
    const p = ydAlbumOwner(!!window.YD.demo), kind = YD_PERIODS.find(k => ydBoard(p,k).period === period);
    return kind ? ydCandidates(p,kind,p[kind].day)[0] || '' : '';
  }
  async function ydReroll(method, period, id, shown='') {
    const failed = reason => ({ok:false,reason});
    const unchanged = L('Nie zmieniono zadania.', 'The task was not changed.');
    const expired = L('Zestaw zadań się zmienił.', 'The task list has changed.');
    if (ydRerollBusy || (userStarted && run && !run.over) || !['ad','rubies'].includes(method)) return failed(unchanged);
    const store = ydStore();
    const kind = YD_PERIODS.find(k => store[k].period === period);
    if (!kind || store[kind].resetAt - Date.now() < 60000) return failed(L('Poczekaj na nowy zestaw zadań.', 'Wait for the next set of tasks.'));
    const q = store[kind].quests.find(s => s.id === id);
    if (!q || q.done || q.ready || q.rerolled) return failed(unchanged);
    const opt = ydRefreshOptions();
    if (!opt[method] || (method === 'rubies' && store.premium < opt.cost)) return failed(unchanged);
    // Never take a ruby for a contract other than the one on the screen.
    if (method === 'rubies' && (!shown || ydSwapFor(period) !== shown)) return failed(expired);
    ydRerollBusy = true;
    try {
      if (await ydServices.refreshQuest(method,period,id) !== true) return failed(unchanged);
      // A video can outlive a reset. Recheck the slot against the current
      // ledger before making changes, even after a successful host receipt.
      const p = ydAlbumOwner(false);
      if (ydRotateBoards(p)) ydSaveProfile(p,false);
      if (ydBoard(p,kind).period !== period) return failed(expired);
      const slot = p[kind].slots.find(s => s.id === id);
      if (!slot || slot.done || slot.replaced || ydSlotReady(slot,kind)) return failed(expired);
      const next = ydCandidates(p,kind,p[kind].day), replacement = next.includes(shown) ? shown : next[0];
      if (!replacement) return failed(unchanged);
      Object.assign(slot,ydNewSlot(p,kind,replacement,id));
      ydSaveProfile(p,false);
      ydObserve('reroll',{board:kind,method,id:replacement,previous:id});
      return {ok:true,reason:''};
    } catch (e) { return failed(unchanged); }
    finally { ydRerollBusy = false; }
  }
  function ydStore() {
    const p = ydAlbumOwner(!!window.YD.demo);
    if (ydRotateBoards(p)) ydSaveProfile(p,!!window.YD.demo);
    const projects = YD_STOCK.map(o => {
      const rank = ydRankOf(p, o.id);
      return {...o, owned: p.owned.includes(o.id), rank, rankPrice: rank && rank < YD_RANK_MAX ? ydRankPrice(o.id, rank + 1) : 0};
    });
    const catalog = projects.filter(o => p.halls.includes(ydProjectHall(o.id).theme) && ydOfferable(o.id, p.owned))
      .sort((a,b) => a.price - b.price);
    const quests = ydQuests(p,!!window.YD.demo), daily = ydBoard(p,'daily'), weekly = ydBoard(p,'weekly');
    const pending = p.pending.map(ydPendingQuest), bonusReady = ydWeekReady(p);
    const readyCount = pending.length + Number(bonusReady) + quests.concat(daily.quests,weekly.quests).filter(q => q.ready).length;
    return {...ydProgress(), projects, catalog, total:YD_STOCK.length, quests, daily, weekly,
      pending, readyCount, bonusReady, bonusClaimed:p.bonusDay===p.weekly.day};
  }
  function ydBuy(id) {
    if (userStarted && run && !run.over) return {ok:false,reason:L('Zakupy dopiero między rozgrywkami.', 'Buy between runs.')};
    const p = ydAlbumOwner(!!window.YD.demo), item = YD_STOCK.find(o => o.id === id);
    if (item && !p.halls.includes(ydProjectHall(id).theme)) return {ok:false,reason:L('Najpierw zbuduj salę.','Build the room first.')};
    if (!item || !ydOfferable(id, p.owned)) return {ok:false,reason:L('Niedostępne.', 'Unavailable.')};
    if (p.owned.includes(id)) return {ok:false,reason:L('Już masz ten projekt.', 'Already owned.')};
    if (p.coins < item.price) return {ok:false,reason:L('Za mało koron.', 'Not enough Crowns.')};
    p.coins -= item.price;
    p.owned.push(id);
    ydObserve('unlock',{item:id,price:item.price,balance:p.coins});
    sfx('unlock');
    ydSaveProfile(p, !!window.YD.demo);
    return {ok:true,reason:''};
  }
  function ydBuyRank(id, expected) {
    const fail = (pl, en) => ({ok:false, reason:L(pl, en)});
    if (userStarted && run && !run.over) return fail('Zakupy dopiero między rozgrywkami.', 'Buy between runs.');
    const demo = !!window.YD.demo, p = ydAlbumOwner(demo), rank = ydRankOf(p, id), price = ydRankPrice(id, rank + 1);
    if (!rank || rank >= YD_RANK_MAX || !price || (expected != null && expected !== rank)) return fail('Niedostępne.', 'Unavailable.');
    if (p.coins < price) return fail('Za mało koron.', 'Not enough Crowns.');
    const old = p.workshop;
    p.workshop = {...old, levels:{...old.levels, [id]:rank + 1}};
    p.coins -= price;
    ydSaveProfile(p, demo);
    if (!p.persistent) {
      p.workshop = old; p.coins += price;
      return fail('Nie udało się zapisać. Korony zostały w skarbcu.', 'Could not save. No Crowns spent.');
    }
    ydObserve('unlock', {item:id, price, balance:p.coins, level:rank + 1});
    sfx('unlock');
    return {ok:true, reason:'', level:rank + 1};
  }
  const YD_KEEP_BONUS = 5;
  // A separate reward for holding all ten waves, on top of the win itself.
  const YD_RUN_BONUS = 10;
  function ydAddReceipt(p,receipt) {
    p.receipts.push(receipt);
    if (p.receipts.length <= 32) return;
    // Both modes share one ledger. The other checkpoint can outlive 32 shorter runs.
    const suspended = loadSave(!run.daily)?.run.id;
    p.receipts.splice(p.receipts[0].id === suspended ? 1 : 0,1);
  }
  function ydRecordWave() {
    run.ydReadyQuests = [];
    const p = ydAlbumOwner(run.yd.demo);
    ydMergeCollection(p.collection,run);
    // A kill/reload between the profile commit and saving the wave summary
    // must not pay twice, even if the player bought a permit after that wave.
    const receipt = p.receipts.find(r => r.id === run.id);
    run.ydLevelBefore = run.ydLevelAfter = ydAccountProgress(p.xp).level;
    run.ydXP = Math.min(ydNat(receipt?.xp), p.xp);
    if (receipt && receipt.wave >= run.wave) {
      run.ydCoins = receipt.total;
      run.ydWaveXP = 0;
      return;
    }
    const placed=run.ydPlacements?.wave===run.wave
      ?run.ydPlacements.counts:ydPastPlacements(fl.byType,run.wave);
    p.collection.placements=ydAddPlacements(p.collection.placements||{},placed);
    const held = !ydDefeated();
    const won = held && !run.yd.demo && run.wave === RUN_WAVES && run.won;
    const ready = new Set(ydQuests(p,run.yd.demo).filter(q => q.ready).map(q => q.id));
    if (!receipt) p.runs++;
    if (held) {
      p.bestWave = Math.max(p.bestWave, run.wave);
      p.waves++;
      if (won) p.wins++;
    }
    p.kills += ydNat(fl.stats.kills);
    p.tormentProgress = Math.min(YD_TORMENT_GOAL, p.tormentProgress + ydNat(fl.stats.tormented));
    p.fled += ydNat(fl.stats.scared);
    // The same rounded gross Essence as the wave report, including what
    // the Heart consumed. Starting funds, income and spending never enter it.
    run.ydWaveXP = Math.min(ydNat(Math.round(fl.score)), Number.MAX_SAFE_INTEGER - p.xp);
    p.xp += run.ydWaveXP;
    run.ydXP += run.ydWaveXP;
    run.ydLevelAfter = ydAccountProgress(p.xp).level;
    ydCreditCareer(p);
    // Credit the first attempt even if its first raid fails.
    const first = p.runs === 1 && run.wave === 1;
    let earned = held ? 4 : first ? 3 : 0;
    if (held && run.wave % 5 === 0) earned += won ? 8 : 4;
    if (won) {
      earned += YD_RUN_BONUS;
      fl.stats.runBonus = YD_RUN_BONUS;
      run.ydQuests.push(L('Ukończone ' + RUN_WAVES + ' fal', 'All ' + RUN_WAVES + ' waves held') + ' +' + YD_RUN_BONUS);
    }
    // The finale still only requires surviving. Hunger is a separate risk,
    // and the extra five crowns require a final wave without a pickup.
    if (won && !fl.crystalLost && (!run.oneHeart||!fl.stats.crystalTaken)) {
      earned += YD_KEEP_BONUS;
      fl.stats.keepBonus = YD_KEEP_BONUS;
      run.ydQuests.push(L('Finał bez kradzieży', 'No theft in the finale') + ' +' + YD_KEEP_BONUS);
    }
    for (const q of ydQuests(p,run.yd.demo)) {
      if (q.ready && !ready.has(q.id)) run.ydReadyQuests.push(q.name);
    }
    ydCreditBoards(p,run.yd.demo);
    p.coins += earned;
    run.ydWaveCoins = earned;
    run.ydCoins = (receipt?.total || 0) + earned;
    if (receipt) p.receipts.splice(p.receipts.indexOf(receipt),1);
    ydAddReceipt(p,{id:run.id, wave:run.wave, total:run.ydCoins, xp:run.ydXP});
    ydSaveProfile(p, run.yd.demo);
  }
  // CARD_NEEDS drives the existing "not placed yet" hint. Reject offers
  // whose requirements cannot be met with this particular run's permits.
  const YD_EXTRA_NEEDS = {
    sticky:['web','spider','snare','creak'], heavyair:['r_fog','r_crypt'], restock:['powder'],
    cell:['trapdoor'], tarsulfur:['oilslick','tar'], toxicfume:['miasma','zombie','rats','lcursed'],
    plague:['zombie','rats'], undyingarmy:['skeleton','zombie','lich'], abysspact:['imp','hound','siren','demon']
  };
  function ydCardVisible(u) {
    if (!u || u.kind === 'unlock') return false;
    const live = userStarted && run && !run.over;
    const mode = live ? run.yd?.mode : window.YD.mode;
    if (mode !== 'classic' && (u.id === 'gambler' || u.id === 'heartmem')) return false;
    const owns = live ? id => run.unlocked.has(id) : ydOwned;
    if (typeof u.req === 'string' && !owns(u.req)) return false;
    if(u.needs&&!u.needs.some(owns))return false;
    if(u.all&&!u.all.every(owns))return false;
    const need = CARD_NEEDS[u.id], extra = YD_EXTRA_NEEDS[u.id];
    if (need && !(CARD_ALL[u.id] ? need.every(owns) : need.some(owns))) return false;
    if (extra && !extra.some(owns)) return false;
    if (u.id === 'palette' && Object.values(FAMILIES).filter(f => f.items.some(owns)).length < 5) return false;
    if (u.id === 'arsenal' && new Set(Object.keys(DMG_OF).filter(t => ACTIVE[t] && owns(t)).map(t => DMG_OF[t])).size < 4) return false;
    return true;
  }
