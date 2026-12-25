  // Only game progress crosses devices. The two checkpoints share a run id
  // with the payment ledger. They must travel together, even across a reload.
  const ydSnapshotLimit = 1800000;
  const ydSnapshotLocal = new Set((
    'player playerId playerName device deviceId clientId dev screen settings consent reportConsent officeAtStart '+
    'telemetry reports sessions sessNew activeSec resumed logState lastLog waveDocs waveStart timeline tl tutLog '+
    'perf errors buildSec raidSec pauseTime ffTime autoFF autoFFTime trayPauses previewVis previewOpened previewN pv '+
    'fearUi cpm frozen afterModals'
  ).split(' '));
  const ydLegacyOfficeFields = ('coins xp identity collection earnedRubies bonusDay daily weekly owned bestWave wins '+
    'runs waves kills fled tormentProgress career claimed receipts pending halls goal workshop').split(' ');
  const ydOfficeFields = [...ydLegacyOfficeFields,'progressVersion'];
  const ydSnapshotSize = value => new TextEncoder().encode(JSON.stringify(value)).length;
  function ydSnapshotRequire(ok) { if (!ok) throw Error('invalid'); }

  function ydCloudSnapshot(day, data = ydSnapshotBase()) {
    // Two games at once can be too large together. The campaign goes first, the challenge gives way.
    const base = Object.fromEntries(Object.entries(data.office.career).filter(([k]) => !ydDailyCloudKey(k)));
    for (const part of ['raid','save','book']) {
      const career = {...base, ...ydDailyCloud(part,day,base)};
      const full = {...data, office:{...data.office, career}};
      if (ydSnapshotSize(full) <= ydSnapshotLimit) return ydCheckSnapshot(full);
    }
    return ydCheckSnapshot({...data,office:{...data.office,career:base}});
  }
  // A live raid as it travels: without the fields of this device.
  function ydSnapshotRaid(save) {
    const raid = ydReadRaid(save);
    if (!raid) return null;
    // Removing an edge alone would leave the log and its strings in
    // unreachable nodes. Repacking keeps aliases and discards orphans.
    for (const [kind,fields] of raid.nodes) if (kind === 'obj')
      for (let i=fields.length-1;i>=0;i--)
        if (ydSnapshotLocal.has(fields[i][0])) fields.splice(i,1);
    const {gv,id,wave,at,demo} = raid;
    return {gv,id,wave,at,demo,nodes:ydPackGraph(ydUnpackGraph(raid.nodes))};
  }
  function ydSnapshotBase() {
    ydSnapshotRequire(!ydDemo);
    const p = ydAlbumOwner(false), {best,wave,wins,runs} = loadRecords();
    const office = Object.fromEntries(ydOfficeFields.map(k => [k,p[k]]));
    const earned = ydReadMedals();
    const medals = ydMilestones.map(([id]) => id).filter(id => earned.has(id));
    const save = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    const data = JSON.parse(JSON.stringify({
      v:1, office, medals, records:{best,wave,wins,runs}, best:loadBest(), save, raid:null
    }, (k,v) => ydSnapshotLocal.has(k) ? undefined : v));
    if (save?.stage === 'build') {
      try {
        data.raid = ydSnapshotRaid(save);
        if (data.raid) return ydCheckSnapshot(data);
      } catch (_) {
        // A corrupt or oversized live raid still has a pre-wave checkpoint.
        data.raid = null;
        data.fallback = true;
      }
    }
    return ydCheckSnapshot(data);
  }

  // Treat even a successful response as untrusted. In addition to ordinary
  // JSON keys, the packed graph stores object keys as strings in pairs.
  function ydCheckSnapshot(data) {
    const ok = ydSnapshotRequire, nat = n => Number.isSafeInteger(n) && n >= 0;
    const dict = o => !!o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype;
    const exact = (o,keys) => dict(o) && Object.keys(o).length === keys.length && keys.every(k => Object.hasOwn(o,k));
    const list = (a,n=10000) => Array.isArray(a) && a.length <= n;
    const strings = a => list(a) && a.every(s => typeof s === 'string');
    const safeKey = k => typeof k === 'string' && k !== 'prototype' && !Object.hasOwn(Object.prototype,k) &&
      !ydSnapshotLocal.has(k) && !/[<>"\x00-\x1f]/.test(k);
    ok(!ydDemo && data?.v === 1 && (data.fallback == null || data.fallback === true));
    ok(exact(data,['v','office','medals','records','best','save','raid',...(data.fallback ? ['fallback'] : [])]));
    if (ydSnapshotSize(data) > ydSnapshotLimit) throw Error('size');
    function inspect(x,depth=0) {
      ok(depth <= 48);
      if (x == null || typeof x === 'boolean') return;
      if (typeof x === 'number') return ok(Number.isFinite(x));
      if (typeof x === 'string') return ok(x.length <= 8192 && !/[<\x00]/.test(x) &&
          x !== 'prototype' && !Object.hasOwn(Object.prototype,x));
      if (Array.isArray(x)) { for (const v of x) inspect(v,depth+1); return; }
      ok(dict(x));
      for (const [k,v] of Object.entries(x)) {
        ok(safeKey(k));
        if (k === '__m') ok(exact(x,[k]) && list(v,100000) && v.every(e => list(e,2) && e.length === 2));
        if (k === '__s') ok(exact(x,[k]) && list(v,100000));
        // Profile names only go into textContent and input.value.
        // The daily challenge is looked at apart, below.
        if ((x !== data.office?.identity || k !== 'nick') && (x !== data.office?.career || k !== YD_DAILY_RUN)) inspect(v,depth+1);
      }
    }
    inspect(data);
    const {office:p,medals,records,save,raid} = data;
    const legacy=exact(p,ydLegacyOfficeFields);
    ok((legacy || (exact(p,ydOfficeFields) && p.progressVersion===YD_PROGRESS_VERSION)) &&
      exact(p.identity,['nick','avatar','frame']));
    if(legacy)ok(p.identity.avatar<10&&p.identity.frame<3);
    const identity = ydCleanIdentity(p.identity,ydAccountXP(p));
    ok(Object.keys(identity).every(k => p.identity[k] === identity[k]));
    ok(['coins','xp','earnedRubies','bonusDay','bestWave','wins','runs','waves','kills','fled','tormentProgress'].every(k => nat(p[k])));
    ok(strings(p.owned) && strings(p.halls) && strings(p.claimed) && typeof p.goal === 'string' &&
      dict(p.career) && dict(p.workshop) && strings(p.collection?.cards) &&
      strings(p.collection.fused) && dict(p.collection.runes));
    const placements=counts=>dict(counts)&&Object.entries(counts).every(([id,n])=>ydDisplayItems.has(id)&&nat(n)&&n>0);
    if(p.collection.placements!==undefined)ok(placements(p.collection.placements));
    for (const kind of ['daily','weekly']) ok(p[kind] === null || ydReadBoard(p[kind],kind));
    ok(list(p.pending) && ydReadPending(p.pending,p).length === p.pending.length);
    ok(list(p.receipts,32) && p.receipts.every(r => typeof r?.id === 'string' && r.id && nat(r.wave) &&
      r.wave > 0 && nat(r.total) && (r.xp == null || nat(r.xp))) &&
      new Set(p.receipts.map(r => r.id)).size === p.receipts.length);
    ok(strings(medals) && medals.every(id => ydMilestones.some(m => m[0] === id)));
    ok(nat(data.best) && exact(records,['best','wave','wins','runs']) && Object.values(records).every(nat));
    if (data.fallback) ok(save?.stage === 'build' && raid === null);
    // A broken challenge is left out. It must not lock the player out of the whole save.
    const extra = p.career[YD_DAILY_RUN];
    if (extra !== undefined) try {
      ok(exact(extra,['save','raid']) && extra.save !== null); inspect(extra,3); checkGame(extra.save,extra.raid,true);
    } catch (_) { delete p.career[YD_DAILY_RUN]; }
    if (save === null) { ok(raid === null); return data; }
    checkGame(save,raid,false);
    return data;
    function checkGame(save,raid,daily) {
    // 1.35.1 and 1.35.2 did not stamp entryGuard. resumeRun upgrades the
    // waiting party only when that flag is absent.
    ok(exact(save,['v','gv','at','stage','run',...(save.entryGuard === true ? ['entryGuard'] : [])]) &&
      save.v === SAVE_VER && save.gv === LOG_VERSION && nat(save.at) &&
      (save.stage === 'build' || save.stage === 'summary'));
    function checkRun(r) {
      if(r?.ydPlacements!==undefined)ok(exact(r.ydPlacements,['wave','counts'])&&
        nat(r.ydPlacements.wave)&&r.ydPlacements.wave>0&&r.ydPlacements.wave<=r.wave&&placements(r.ydPlacements.counts));
      ok(!!r?.daily === daily && (!daily || dict(r.daily) && ydValidDay(r.daily.day) && typeof r.daily.scored === 'boolean' && strings(r.daily.pool) && strings(r.daily.gifts)));
      ok(dict(r) && !r.over && !r.ydBenchmark && r.yd?.demo === false &&
        typeof r.id === 'string' && r.id && r.id.length <= 128 && nat(r.wave) && r.wave > 0 &&
        r.wave <= 10000 && nat(r.startedAt) && r.startedAt < 8640000000000000 &&
        Number.isFinite(r.total) && Number.isFinite(r.essence) && list(r.waves) &&
        nat(r.deckSize) && r.deckSize <= 512 && nat(r.maxCrystals) && r.maxCrystals <= 512 &&
        (r.rankIdx == null || nat(r.rankIdx)) && (r.fused == null || strings(r.fused)) &&
        r.waves.every(w => nat(w?.wave) && w.wave <= r.wave && dict(w.stats)) &&
        strings(r.deck) && strings(r.upgrades) && strings(r.stash) && list(r.pendingUpgrades) &&
        (r.next === null || (list(r.next,256) && r.next.every(h => Object.hasOwn(HEROES,h?.type)))));
      const L = r.layout;
      ok(L?.cells instanceof Map && L.edges instanceof Map && L.cells.size <= 4096 &&
        L.cells.has(L.entrance) && L.cells.has(L.heartKey) && r.items instanceof Map &&
        r.unlocked instanceof Set && r.rumor?.tiles instanceof Map && r.rumor.traps instanceof Map);
      let maxX=0,maxY=0;
      for (const [id,c] of L.cells) {
        ok(nat(c.cx) && nat(c.cy) && id === cellKey(c.cx,c.cy) && list(c.objs,256) &&
          [c.x0,c.x1,c.y0,c.y1].every(nat) && c.x0 <= c.x1 && c.y0 <= c.y1 &&
          c.x0 >= c.cx*CELL && c.x1 < (c.cx+1)*CELL && c.y0 >= c.cy*CELL && c.y1 < (c.cy+1)*CELL);
        maxX=Math.max(maxX,c.cx); maxY=Math.max(maxY,c.cy);
      }
      ok((maxX+3)*(maxY+2)*CELL*CELL <= 2000000 && nat(L.entX) && L.entX < (maxX+2)*CELL);
      for (const [id,e] of L.edges) {
        const a=L.cells.get(e.a),b=L.cells.get(e.b);
        ok(a && b && id === edgeKey(e.a,e.b) && nat(e.pa) && nat(e.pb) && (e.horiz ?
          a.cx+1===b.cx && a.cy===b.cy && a.y0<=e.pa && e.pa<=a.y1 && b.y0<=e.pb && e.pb<=b.y1 :
          a.cy+1===b.cy && a.cx===b.cx && a.x0<=e.pa && e.pa<=a.x1 && b.x0<=e.pb && e.pb<=b.x1));
      }
      for (const [id,it] of r.items) ok(Object.hasOwn(ITEMS,it.type) && nat(it.x) && nat(it.y) && id === key(it.x,it.y));
    }
    const restored = JSON.parse(JSON.stringify(save.run), (k,x) =>
      x?.__m ? new Map(x.__m) : x?.__s ? new Set(x.__s) : x);
    checkRun(restored);
    if (raid !== null) {
      ok(exact(raid,['gv','id','wave','at','demo','nodes']) && save.stage === 'build' && raid.gv === save.gv && raid.at === save.at &&
        raid.id === restored.id && raid.wave === restored.wave && raid.demo === false && list(raid.nodes,100000));
      for (const [kind,fields] of raid.nodes) if (kind === 'obj') {
        const seen=new Set();
        for (const [k] of fields) {
          ok(safeKey(k) && !seen.has(k));
          seen.add(k);
        }
      }
      const s = ydUnpackGraph(raid.nodes), f = s.fl, n = s.WW*s.WH;
      checkRun(s.run);
      if (daily) ok(s.run.daily.day === restored.daily.day && s.run.daily.scored === restored.daily.scored);
      ok(s.run.id === raid.id && s.run.wave === raid.wave && f?.phase === 'raid' && !f.finishing &&
        nat(s.WW) && nat(s.WH) && n > 0 && n <= 2000000 && f.items === s.run.items &&
        f.tiles instanceof Uint8Array && f.danger instanceof Float32Array &&
        f.roomAt instanceof Int16Array && f.known instanceof Uint8Array &&
        [f.tiles,f.roomAt,f.known,f.danger].every(a => ArrayBuffer.isView(a) && a.length === n) &&
        list(f.heroes,256) && list(f.queue,256) && list(f.rooms) && dict(f.stats) && list(s.orbs) &&
        f.doors instanceof Map && f.objects instanceof Map && f.rooms.filter(room => room?.kind !== 'gone').length === s.run.layout.cells.size+s.run.layout.edges.size &&
        f.rooms.every(room => [room.x0,room.x1,room.y0,room.y1].every(nat) &&
          room.x0 <= room.x1 && room.x1 < s.WW && room.y0 <= room.y1 && room.y1 < s.WH && list(room.tiles)) &&
        [s.zoom,s.camCentre?.x,s.camCentre?.y,s.realNow,f.time,f.essence,f.score].every(Number.isFinite));
      // Hero colour is interpolated into an SVG attribute by the wave ledger.
      for (const h of f.heroes) ok(Object.hasOwn(HEROES,h.type) && h.T?.color === HEROES[h.type].color && list(h.inv));
    }
    }
  }

  function ydSnapshotWrites(save,raid,daily) {
    const localRun = {waveDocs:[],sessions:[],activeSec:0,buildSec:0,raidSec:0};
    const packRaid = raid => {
      if (!raid) return null;
      const s = ydUnpackGraph(raid.nodes);
      Object.assign(s.run,localRun);
      s.fl.autoFFTime = s.fl.stats.ffTime = s.fl.stats.pauseTime = 0;
      return JSON.stringify({...raid,nodes:ydPackGraph(s)});
    };
    const packSave = save => save && JSON.stringify({...save,run:{...save.run,...localRun}});
    return [[ydSaveKey(daily),packSave(save)],[ydRaidKey(daily),packRaid(raid)]];
  }
  function ydDayWrites(day) {
    if (!day) return [];
    return [[YD_DAILY_KEY,day.book && JSON.stringify(day.book)],
      ...(day.keep ? [] : ydSnapshotWrites(day.save,day.raid,true))];
  }
  async function ydApplySnapshot(data, link) {
    // Let the one-time migration finish against the old owner before switching.
    // Keep reports on this device. They must never seed the incoming album.
    await ydCardCollectionReady;
    const {office,medals,records,best,save,raid} = ydCheckSnapshot(data);
    const mine = !!link?.tag && ydCloudLink()?.tag === link.tag, day = ydDailyArrives(office.career,mine);
    // The local office, including conversations, belongs to its owner. An import
    // of a different profile replaces those keepsakes in the same transaction.
    const previousTag = ydCloudLink()?.tag || ydReadProfile(false).identity.nick + (localStorage.getItem(ydSuffixKey) || '');
    const replaceMemory = previousTag !== link?.tag;
    const oldMemory = replaceMemory ? [ydNewsKey382(false),ydOfficeKey(false)+'-tales38',
      YD_MEMORY_KEY,ydRepertoireKey38,...(ydLegacyNews382(false) ? ['yd_lastDen38'] : [])] : [];
    // A disconnected device may know a finished day the incoming copy lacks.
    // Queue only real changes, never an unconditional upload on every load.
    if (mine && day?.book && Object.entries(ydDailyCloud('book',day,office.career)).some(([k,v]) => office.career[k] !== v))
      link = {...link,dirty:ydCloudOp()};
    const career = Object.fromEntries(Object.entries(office.career).filter(([k]) => !ydDailyCloudKey(k)));
    const writes = [
      [ydOfficeKey(false),JSON.stringify({...office,career,collectionImported:true})],
      [YD_MEDALS_KEY,JSON.stringify(medals)], [YD_RECORDS_KEY,JSON.stringify(records)], [YD_BEST_KEY,String(best)],
      ...ydSnapshotWrites(save,raid,false), ...ydDayWrites(day),
      ...oldMemory.map(k => [k,null]),
      [ydNoticeKey,ydNoticeVersion], [ydTourKey,'imported'],
      [ydCloudKey,JSON.stringify(link)], [ydCloudChoiceKey,'on'],
      // Reuse the reset notification so older tabs drop their active game
      // before pagehide. This does not clear local reports or preferences.
      [ydResetKey,String(Date.now())]
    ];
    ydStoreSnapshot(writes);
    userStarted = false;
    clearTimeout(saveTimer);
    ydProfiles.delete(ydOfficeKey(false));
    if (replaceMemory) { ydResidentClocks[0].clear(); ydMemoryStatue=null; ydOfficeGeneration383++; }
    return true;
  }
  function ydStoreSnapshot(writes) {
    // localStorage has no multi-key transaction. Stage everything in memory
    // and free any shrinking slots first, including on a quota rollback.
    let before;
    try { before = writes.map(([k]) => [k,localStorage.getItem(k)]); }
    catch (_) { throw Error('storage'); }
    function store(pairs) {
      for (const [k,v] of pairs) if (v === null) localStorage.removeItem(k);
      for (const [k,v] of pairs) if (k !== ydResetKey && k !== ydCloudKey && v !== null && v.length < (localStorage.getItem(k)?.length || 0))
        localStorage.setItem(k,v);
      for (const [k,v] of pairs) {
        if (v !== null && localStorage.getItem(k) !== v) localStorage.setItem(k,v);
        if (localStorage.getItem(k) !== v) throw Error('storage');
      }
    }
    try {
      store(writes);
    } catch (_) {
      for (const [k,v] of before) if ((localStorage.getItem(k)?.length || 0) > (v?.length || 0)) localStorage.removeItem(k);
      store(before);
      throw Error('storage');
    }
  }
