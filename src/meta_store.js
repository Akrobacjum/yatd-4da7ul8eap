  // Durable office profile. The demo has its own ledger. A run takes a copy
  // of the current permits at creation and never mutates the office inventory.
  const YD_BASIC = ['dig', 'tunnel', 'expand', 'demolish', 'move', 'upgrade'];
  const YD_KIT = [...YD_BASIC, 'spikes', 'arrows', 'goblin', 'loot', 'crate'];
  const YD_PRICES = {
    web: 5, trapdoor: 6, portrait: 5, fire: 8, snare: 7, powder: 7,
    archer: 6, skeleton: 6, rats: 7, ghost: 8, spider: 9, ogre: 13,
    demon: 28, lich: 24, warlord: 21, secret: 9, r_fog: 6, k_goblin: 8, k_armory: 8
  };
  const YD_STOCK = TABS.flatMap(tab => tab.items
    .filter(id => ITEMS[id] && !YD_BASIC.includes(id))
    .map(id => {
      const item = ITEMS[id], kind = tab.id === 'traps' ? 'trap' : tab.id;
      const base = {trap: 7, monster: 8, object: 5, loot: 4, dungeon: 5}[kind];
      const price = YD_KIT.includes(id) ? 0 : YD_PRICES[id] || base + Math.min(10, Math.ceil(item.cost || 0));
      return {id, kind, price, name: item.name, role: item.tag || '', desc: item.desc || ''};
    }));
  // An array is [project, ...children]. The same edges drive the map and the
  // purchase check. Each lair follows a tool that actually benefits from it.
  const YD_RESEARCH = [
    {label:L('Pułapki','Traps'), trees:[
      ['spikes', ['web', 'k_spider', 'snare'], ['trapdoor', ['cage', 'gate', 'k_prison']], 'pendulum'],
      ['arrows', 'k_armory', ['fire', ['powder', 'k_forge'], ['oilslick', 'tar']],
        ['flood', 'bolt', ['miasma', 'k_lab']]]
    ]},
    {label:L('Potwory','Monsters'), trees:[
      ['goblin', ['archer', ['skeleton', ['zombie', 'lich'], 'k_graveyard']],
        ['shaman', 'warlord', 'sapper'], 'k_goblin', ['ogre', 'k_ogre']],
      ['rats', ['bats', 'k_bats'], 'spider'],
      ['imp', ['hound', 'demon'], 'siren', 'k_abyssgate']
    ]},
    {label:L('Groza','Fear'), trees:[
      ['portrait', ['eyes', ['mirror', 'falsedoor']], 'k_gallery'],
      ['bones', ['coffin', 'bell'], 'k_ossuary'],
      ['creak', ['musicbox', 'k_nursery']],
      ['ghost', 'shade', 'k_haunt']
    ]},
    {label:L('Skarbiec','Vault'), trees:[
      ['loot', ['loot2', 'loot3', 'lcursed'], ['lpotion', 'bait']],
      ['crate', ['mimic', 'k_junk'], ['decoy', 'veil'], ['fortify', 'shackles', 'acid'],
        ['rune', 'altar', 'howl']]
    ]},
    {label:L('Loch','Dungeon'), trees:[
      ['r_fog', ['r_swamp', 'r_ice'], ['r_grotto', 'r_hush', 'r_crypt']],
      ['secret', ['r_vault', 'r_gears'], 'r_haven']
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
  const ydOfferable = (id, owned) => {
    const node = ydResearch.get(id);
    // Imported permits stay usable even if their new predecessor is missing.
    return !!node && (owned.includes(id) || !node.parent || owned.includes(node.parent));
  };
  const ydOfficeKey = demo => 'yatd-office-v1' + (demo ? '-demo' : '');
  const ydProfiles = new Map();
  const ydProfileSource = new WeakMap();
  const ydNat = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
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
    const p = {
      persistent, coins: ydNat(raw.coins),
      // Local weekly rewards are separate from verified native purchases.
      earnedRubies: ydNat(raw.earnedRubies), bonusDay: ydNat(raw.bonusDay),
      daily: ydReadBoard(raw.daily,'daily'), weekly: ydReadBoard(raw.weekly,'weekly'),
      owned: YD_KIT.concat(YD_STOCK.filter(o => o.price && owned.includes(o.id)).map(o => o.id)),
      bestWave: ydNat(raw.bestWave), wins: ydNat(raw.wins), runs: ydNat(raw.runs),
      waves: ydNat(raw.waves), kills: ydNat(raw.kills), fled: ydNat(raw.fled),
      claimed: Array.isArray(raw.claimed) ? raw.claimed.filter(q => typeof q === 'string') : [],
      receipts: Array.isArray(raw.receipts) ? raw.receipts.filter(r =>
        typeof r?.id === 'string' && ydNat(r.wave) > 0 && ydNat(r.total) === r.total).slice(-32) : []
    };
    ydProfileSource.set(p, data);
    ydProfiles.set(key, p);
    return p;
  }
  function ydSaveProfile(p, demo) {
    try {
      const data = JSON.stringify(p);
      localStorage.setItem(ydOfficeKey(demo), data);
      ydProfileSource.set(p, data);
      p.persistent = true;
    }
    catch (e) { p.persistent = false; }  // Keep the entire ledger in RAM for private WebViews.
  }
  window.addEventListener('storage', e => {
    if (e.key == null) ydProfiles.clear();
    else if (ydProfiles.get(e.key)?.persistent) ydProfiles.delete(e.key);
  });
  function ydProgress() {
    const {coins, earnedRubies, owned, bestWave, wins, runs, waves, persistent} = ydReadProfile();
    const premium = earnedRubies + (typeof ydServices !== 'undefined' ? ydServices.wallet().rubies : 0);
    return {coins, premium, earnedRubies, bestWave, wins, runs, waves, persistent, owned: owned.slice()};
  }
  function ydOwned(id) { return ydReadProfile().owned.includes(id); }
  function ydQuests(p, demo) {
    const jobs = [
      ['first', L('Pierwsza wypłata', 'First payday'), L('Dokończ pierwszą falę.', 'Finish your first wave.'), p.runs, 1, 3],
      ['kills', L('Nabór do krypty', 'Crypt recruitment'), L('Pokonaj 10 bohaterów.', 'Kill 10 heroes.'), p.kills, 10, 7],
      ['champion', L('Do pięciu razy sztuka', 'Fifth time lucky'), L('Przetrwaj falę 5.', 'Survive wave 5.'), p.bestWave, 5, 10],
      ['panic', L('Wyjście awaryjne', 'Emergency exit'), L('Przegoń 5 bohaterów strachem.', 'Scare off 5 heroes.'), p.fled, 5, 9],
      demo
        ? ['ten', L('Praca na dwie zmiany', 'Double shift'), L('Przetrwaj łącznie 10 fal.', 'Survive 10 waves in total.'), p.waves, 10, 12]
        : ['win', L('Złodupiec roku', 'Villain of the year'), L('Zachowaj choć jeden kryształ po 10. fali.', 'Keep at least one crystal after wave 10.'), p.wins, 1, 20]
    ];
    return jobs.map(([id,name,desc,value,goal,reward]) => ({
      id, name, desc, goal, reward, progress: Math.min(goal,value), done: p.claimed.includes(id)
    }));
  }
  // Daily and weekly pools share definitions so an objective never appears
  // twice on the same board. Every task works with the initial build kit in
  // either combat mode. Daily and weekly goals and payouts are separate.
  const YD_DAY = 86400000;
  const YD_PERIODS = ['weekly','daily'];
  const YD_JOBS = new Map([
    // id, name, instructions, daily goal, weekly goal, base reward, wave progress
    ['hold', L('Nocna zmiana','Night shift'), L('Przetrwaj fale najazdów.', 'Survive waves.'), 3, 16, 4,
      () => +(run.crystals > 0)],
    ['hunt', L('Lista gości','Guest list'), L('Pokonaj bohaterów.', 'Kill heroes.'), 7, 36, 4,
      s => s.kills],
    ['clean', L('Spis z natury','Stock check'), L('Przetrwaj fale bez utraty kryształu.', 'Survive waves without losing a crystal.'), 2, 9, 5,
      () => +(run.crystals > 0 && !fl.crystalLost && !fl.hunger?.ate)],
    ['fear', L('Gęsia skórka','Goosebumps'), L('Zadaj punkty strachu.', 'Inflict fear points.'), 180, 950, 4,
      s => Math.round(s.fearDealt)],
    ['combo', L('Efekt domina','Domino effect'), L('Zrób combo ×3 lub wyższe w różnych falach.', 'Reach a combo of 3 or higher in separate waves.'), 2, 10, 5,
      s => +(s.maxCombo >= 3)],
    ['springs', L('Przegląd techniczny','Routine maintenance'), L('Uruchamiaj pułapki.', 'Trigger traps.'), 18, 90, 4,
      () => Object.keys(fl.byType).reduce((n,t) => n + (TRAPS[t] ? fl.byType[t].fires || 0 : 0), 0)],
    ['spikes', L('Boso po lochu','Barefoot in the dark'), L('Trafiaj bohaterów kolcami.', 'Hit heroes with spikes.'), 7, 35, 4,
      () => fl.byType.spikes?.hits],
    ['arrows', L('Poczta ekspresowa','Express delivery'), L('Trafiaj bohaterów strzałami.', 'Hit heroes with arrows.'), 5, 25, 4,
      () => fl.byType.arrows?.hits],
    ['upgrades', L('Awans służbowy','Promotion day'), L('Ulepszaj pułapki lub potwory.', 'Upgrade traps or monsters.'), 3, 14, 5,
      s => s.upgrades],
    ['meal', L('Pełna miska','A square meal'), L('Nakarm serce w czasie fali bez dopłaty z rezerwy.', 'Feed the heart during a wave without drawing from reserves.'), 2, 8, 6,
      () => +!!fl.hunger?.fedWave],
    ['essence', L('Utarg','Cash flow'), L('Zdobywaj Esencję w walce.', 'Earn Essence in combat.'), 180, 1050, 5,
      () => Math.round(fl.score)],
    ['teeth', L('Rozmowa kwalifikacyjna','Job interview'), L('Zadaj obrażenia potworami.', 'Deal damage with monsters.'), 180, 900, 5,
      () => Math.round(Object.entries(fl.byType).reduce((n,[t,b]) =>
        n + (MONSTERS[t] ? (b.dmg || 0) + (b.passiveDmg || 0) : 0), 0))],
    ['guard', L('Związek zawodowy','Union rules'), L('Przetrwaj fale z żywym potworem na straży.', 'Survive waves with a living monster on guard.'), 2, 9, 5,
      () => +(run.crystals > 0 && [...fl.items.values()].some(it => MONSTERS[it.type] && !it.temp && !it.down && it.hp > 0))],
    ['dig', L('Więcej piwnicy','Cellar extension'), L('Wykop nowe pokoje.', 'Dig new rooms.'), 2, 8, 5,
      () => fl.byType.dig?.placed],
    ['march', L('Wizyta kontrolna','Inspection day'), L('Przetrwaj falę trzecią lub dalszą.', 'Survive wave 3 or later.'), 1, 7, 6,
      () => +(run.wave >= 3 && run.crystals > 0)]
  ].map(([id,name,desc,daily,weekly,reward,count]) => [id, {name,desc,daily,weekly,reward,count}]));
  function ydReadBoard(raw, kind) {
    if (!raw || !ydNat(raw.day) || raw.day > 99999990 || !Array.isArray(raw.slots) || raw.slots.length !== 3 ||
        (kind === 'weekly' && (raw.day + 3) % 7 !== 0)) return null;
    const seen = new Set(), slots = [];
    for (const q of raw.slots) {
      if (!YD_JOBS.has(q?.id) || seen.has(q.id)) return null;
      const goal = YD_JOBS.get(q.id)[kind];
      slots.push({id:q.id, progress:q.done ? goal : Math.min(goal,ydNat(q.progress)),
        done:!!q.done, replaced:YD_JOBS.has(q.replaced) ? q.replaced : ''});
      seen.add(q.id);
    }
    return {day:raw.day, slots};
  }
  function ydCandidates(p, kind, day) {
    // Deterministic shuffle independent from the combat RNG. Exclude both
    // current sets, including discarded tasks, before drawing replacements.
    const unavailable = new Set();
    for (const k of YD_PERIODS) for (const q of p[k]?.slots || []) {
      unavailable.add(q.id);
      if (q.replaced) unavailable.add(q.replaced);
    }
    const ids = [...YD_JOBS.keys()].filter(id => !unavailable.has(id));
    let seed = (day * 2 + +(kind === 'weekly')) >>> 0;
    for (let i=ids.length-1;i>0;i--) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      const j = Math.floor((i+1) * seed / 4294967296);
      [ids[i],ids[j]] = [ids[j],ids[i]];
    }
    return ids;
  }
  function ydRotateBoards(p, now=Date.now()) {
    // Day 0 was Thursday. Keep the latest observed day across clock rollback.
    const today = Math.max(Math.floor(now / YD_DAY), p.daily?.day || 0, p.weekly?.day || 0);
    let changed = false;
    for (const kind of YD_PERIODS) {
      const day = kind === 'daily' ? today : today - (today + 3) % 7;
      if (p[kind]?.day === day) continue;
      const ids = ydCandidates(p, kind, day);
      p[kind] = {day, slots:ids.slice(0,3).map(id => ({id,progress:0,done:false,replaced:''}))};
      changed = true;
    }
    return changed;
  }
  function ydBoard(p,kind) {
    const {day,slots} = p[kind];
    const period = kind + ':' + new Date(day*YD_DAY).toISOString().slice(0,10);
    const resetAt = (day + (kind === 'daily' ? 1 : 7)) * YD_DAY;
    const quests = slots.map(q => {
      const {id,progress,done} = q, job = YD_JOBS.get(id);
      return {id,progress,done,name:job.name,desc:job.desc,goal:job[kind],
        reward:job.reward*(kind === 'daily' ? 1 : 3),rerolled:!!q.replaced};
    });
    return {period,resetAt,quests};
  }
  function ydCreditBoards(p) {
    ydRotateBoards(p);
    let earned = 0;
    for (const kind of YD_PERIODS) {
      const {quests} = ydBoard(p,kind);
      p[kind].slots.forEach((q,i) => {
        if (q.done) return;
        const {name,goal,reward} = quests[i];
        q.progress = Math.min(goal,q.progress + ydNat(YD_JOBS.get(q.id).count(fl.stats)));
        if (q.progress < goal) return;
        q.done = true;
        earned += reward;
        run.ydQuests.push(name + ' +' + reward);
      });
    }
    if (p.weekly.day > p.bonusDay && p.weekly.slots.every(q => q.done) &&
        Number.isSafeInteger(p.earnedRubies + 1)) {
      p.earnedRubies++;
      p.bonusDay = p.weekly.day;
      run.ydQuests.push(L('Komplet tygodniowy +1 rubin','Weekly set +1 ruby'));
      ydObserve('claim',{board:'weekly',method:'rubies',reward:1});
    }
    return earned;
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
  async function ydReroll(method, period, id) {
    const failed = reason => ({ok:false,reason});
    const unchanged = L('Nie zmieniono zadania.', 'The task was not changed.');
    const expired = L('Zestaw zadań się zmienił.', 'The task list has changed.');
    if (ydRerollBusy || (userStarted && run && !run.over) || !['ad','rubies'].includes(method)) return failed(unchanged);
    const store = ydStore();
    const kind = YD_PERIODS.find(k => store[k].period === period);
    if (!kind || store[kind].resetAt - Date.now() < 60000) return failed(L('Poczekaj na nowy zestaw zadań.', 'Wait for the next set of tasks.'));
    const q = store[kind].quests.find(s => s.id === id);
    if (!q || q.done || q.rerolled) return failed(unchanged);
    const opt = ydRefreshOptions();
    if (!opt[method] || (method === 'rubies' && store.premium < opt.cost)) return failed(unchanged);
    ydRerollBusy = true;
    try {
      if (await ydServices.refreshQuest(method,period,id) !== true) return failed(unchanged);
      // A video can outlive a reset. Recheck the slot against the current
      // ledger before making changes, even after a successful host receipt.
      const p = ydReadProfile(false);
      if (ydRotateBoards(p)) ydSaveProfile(p,false);
      if (ydBoard(p,kind).period !== period) return failed(expired);
      const slot = p[kind].slots.find(s => s.id === id);
      if (!slot || slot.done || slot.replaced) return failed(expired);
      const [replacement] = ydCandidates(p,kind,p[kind].day);
      if (!replacement) return failed(unchanged);
      Object.assign(slot,{id:replacement,progress:0,replaced:id});
      ydSaveProfile(p,false);
      ydObserve('reroll',{board:kind,method,id:replacement,previous:id});
      return {ok:true,reason:''};
    } catch (e) { return failed(unchanged); }
    finally { ydRerollBusy = false; }
  }
  function ydStore() {
    const p = ydReadProfile();
    if (ydRotateBoards(p)) ydSaveProfile(p,!!window.YD.demo);
    const projects = YD_STOCK.map(o => ({...o, owned: p.owned.includes(o.id)}));
    const catalog = projects.filter(o => ydOfferable(o.id, p.owned))
      .sort((a,b) => a.price - b.price);
    return {...ydProgress(), projects, catalog, total:YD_STOCK.length, quests:ydQuests(p,!!window.YD.demo),
      daily:ydBoard(p,'daily'), weekly:ydBoard(p,'weekly'), bonusClaimed:p.bonusDay===p.weekly.day};
  }
  function ydBuy(id) {
    if (userStarted && run && !run.over) return {ok:false,reason:L('Zakupy dopiero między rozgrywkami.', 'Buy between runs.')};
    const p = ydReadProfile(), item = YD_STOCK.find(o => o.id === id);
    if (!item || !ydOfferable(id, p.owned)) return {ok:false,reason:L('Niedostępne.', 'Unavailable.')};
    if (p.owned.includes(id)) return {ok:false,reason:L('Już masz ten projekt.', 'Already owned.')};
    if (p.coins < item.price) return {ok:false,reason:L('Za mało koron.', 'Not enough Crowns.')};
    p.coins -= item.price;
    p.owned.push(id);
    ydObserve('unlock',{item:id,price:item.price,balance:p.coins});
    ydSaveProfile(p, !!window.YD.demo);
    return {ok:true,reason:''};
  }
  const YD_KEEP_BONUS = 5;
  function ydRecordWave() {
    const p = ydReadProfile(run.yd.demo);
    // A kill/reload between the profile commit and saving the wave summary
    // must not pay twice, even if the player bought a permit after that wave.
    const receipt = p.receipts.find(r => r.id === run.id);
    if (receipt && receipt.wave >= run.wave) {
      run.ydCoins = receipt.total;
      return;
    }
    const held = run.crystals > 0;
    const won = held && !run.yd.demo && run.wave === RUN_WAVES && run.won;
    if (!receipt) p.runs++;
    if (held) {
      p.bestWave = Math.max(p.bestWave, run.wave);
      p.waves++;
      if (won) p.wins++;
    }
    p.kills += ydNat(fl.stats.kills);
    p.fled += ydNat(fl.stats.scared);
    // The first completed wave always pays enough for a new trap or monster.
    const first = p.runs === 1 && run.wave === 1;
    let earned = (held || first) ? 3 : 0;
    if (held && run.yd.difficulty === 'hard') earned++;
    if (held && run.wave % 5 === 0) earned += won ? 8 : 4;
    // The finale still only requires surviving. Hunger is a separate risk,
    // and recovering a stolen crystal before it leaves the dungeon counts.
    if (won && !fl.crystalLost) {
      earned += YD_KEEP_BONUS;
      fl.stats.keepBonus = YD_KEEP_BONUS;
      run.ydQuests.push(L('Finał bez kradzieży', 'No theft in the finale') + ' +' + YD_KEEP_BONUS);
    }
    for (const q of ydQuests(p,run.yd.demo)) {
      if (q.done || q.progress < q.goal) continue;
      p.claimed.push(q.id);
      run.ydQuests.push(q.name + ' +' + q.reward);
      earned += q.reward;
    }
    earned += ydCreditBoards(p);
    p.coins += earned;
    run.ydWaveCoins = earned;
    run.ydCoins = (receipt?.total || 0) + earned;
    if (receipt) p.receipts.splice(p.receipts.indexOf(receipt),1);
    p.receipts.push({id:run.id, wave:run.wave, total:run.ydCoins});
    if (p.receipts.length > 32) p.receipts.shift();
    ydSaveProfile(p, run.yd.demo);
  }
  // CARD_NEEDS drives the existing "not placed yet" hint. Reject offers
  // whose requirements cannot be met with this particular run's permits.
  const YD_EXTRA_NEEDS = {
    sticky:['web','spider'], heavyair:['r_fog','r_crypt'], restock:['powder'],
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
    const need = CARD_NEEDS[u.id], extra = YD_EXTRA_NEEDS[u.id];
    if (need && !(CARD_ALL[u.id] ? need.every(owns) : need.some(owns))) return false;
    if (extra && !extra.some(owns)) return false;
    if (u.id === 'palette' && Object.values(FAMILIES).filter(f => f.items.some(owns)).length < 5) return false;
    if (u.id === 'arsenal' && new Set(Object.keys(DMG_OF).filter(t => ACTIVE[t] && owns(t)).map(t => DMG_OF[t])).size < 4) return false;
    return true;
  }
