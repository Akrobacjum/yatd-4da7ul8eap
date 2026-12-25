  // Construction counters belong to the same edit as its cost and map.
  // Undo must leave combat counters alone, even when the raid is paused.
  const ydEditKeys = ['built','patched','upgrades','upgradeAll','secretMade','repeatPlace','raidMoves'];
  function ydEditCounts() {
    return Object.fromEntries(ydEditKeys.map(k => [k, ydNat(fl.stats[k])]));
  }
  // A build checkpoint only stores the run. Keep the evidence for contracts
  // there until setupFl reconstructs the wave, then discard the extra copy.
  function ydBuildEdits() {
    const byType = {};
    for (const [id,b] of Object.entries(fl.byType)) {
      if (b.placed || b.spent || b.upgraded)
        byType[id] = {placed:b.placed, spent:b.spent, upgraded:b.upgraded};
    }
    return {wave:run.wave, counts:ydEditCounts(), byType};
  }
  function ydRestoreBuildEdits() {
    const edits = run.ydBuildEdits;
    delete run.ydBuildEdits;
    if (!edits || edits.wave !== run.wave) return;
    for (const k of ydEditKeys) fl.stats[k] = ydNat(edits.counts?.[k]);
    for (const [id,b] of Object.entries(edits.byType || {})) {
      // Refunds may make both placement and spending totals negative.
      if (!Object.hasOwn(ITEMS,id) || !Number.isSafeInteger(b?.placed) || !Number.isFinite(b.spent)) continue;
      const row = bt(id);
      row.placed = b.placed; row.spent = b.spent;
      if (ydNat(b.upgraded)) row.upgraded = b.upgraded;
    }
  }

  // Mid-wave checkpoints. Keep the existing pre-wave save as an independent
  // fallback. The simulation owns a graph, not a JSON tree: a hero can hold a
  // reference to a trap that is also a Map key in the pending skill check.
  const YD_RAID_KEY = SAVE_KEY + '-raid-v1', ydRaidKey = daily => ydSaveKey(daily) + '-raid-v1';
  const YD_ARRAY_TYPES = new Map([
    Uint8Array, Int8Array, Uint16Array, Int16Array, Uint32Array, Int32Array,
    Float32Array, Float64Array
  ].map(T => [T.name, T]));

  function ydPackGraph(root) {
    const ids = new Map(), nodes = [];
    function ref(x) {
      if (typeof x === 'undefined') return ['u'];
      if (typeof x === 'number' && !Number.isFinite(x)) return [String(x)];
      if (typeof x === 'function') throw Error('Cannot checkpoint a callback');
      if (!x || typeof x !== 'object') return x;
      if (ids.has(x)) return [ids.get(x)];
      const i = nodes.length;
      ids.set(x, i);
      nodes.push(null);
      if (x instanceof Map) nodes[i] = ['map', Array.from(x, ([k,v]) => [ref(k), ref(v)])];
      else if (x instanceof Set) nodes[i] = ['set', Array.from(x, ref)];
      else if (Array.isArray(x)) nodes[i] = ['array', Array.from(x, ref)];
      else if (ArrayBuffer.isView(x) && YD_ARRAY_TYPES.has(x.constructor.name)) {
        nodes[i] = [x.constructor.name, Array.from(x, ref)];
      } else {
        const fields = [];
        for (const k of Object.keys(x)) {
          // Exclude the logging backend and per-session log metadata only.
          if (x === run && ['lastLog','afterModals'].includes(k)) continue;
          if (k === 'timeline' && x !== fl) continue;
          fields.push([k,ref(x[k])]);
        }
        nodes[i] = ['obj',fields];
      }
      return [i];
    }
    ref(root);
    return nodes;
  }

  function ydUnpackGraph(nodes) {
    if (!Array.isArray(nodes) || !nodes.length || nodes.length > 200000) throw Error('Bad checkpoint');
    const objects = nodes.map(([kind, data]) => {
      if (!Array.isArray(data)) throw Error('Bad node');
      if (kind === 'map') return new Map();
      if (kind === 'set') return new Set();
      if (kind === 'array') return [];
      if (kind === 'obj') return {};
      if (!YD_ARRAY_TYPES.has(kind)) throw Error('Unknown array type');
      return new (YD_ARRAY_TYPES.get(kind))(data.length);
    });
    function read(x) {
      if (x === null || typeof x !== 'object') return x;
      if (!Array.isArray(x) || x.length !== 1) throw Error('Bad reference');
      const i = x[0];
      if (i === 'u') return undefined;
      if (i === 'Infinity' || i === '-Infinity' || i === 'NaN') return Number(i);
      if (!Number.isInteger(i) || i < 0 || i >= objects.length) throw Error('Missing reference');
      return objects[i];
    }
    nodes.forEach(([kind, data], i) => {
      const o = objects[i];
      if (kind === 'obj') {
        for (const [k,v] of data) {
          if (typeof k !== 'string' || k === '__proto__' || k === 'prototype' || k === 'constructor') throw Error('Bad key');
          o[k] = read(v);
        }
      } else if (kind === 'map') for (const [k,v] of data) o.set(read(k),read(v));
      else if (kind === 'set') for (const v of data) o.add(read(v));
      else data.forEach((v,j) => { o[j] = read(v); });
    });
    return objects[0];
  }

  function ydClearRaid(daily = !!run?.daily) {
    try { localStorage.removeItem(ydRaidKey(daily)); } catch (_) {}
  }

  function ydReadRaid(sv) {
    if (!sv || sv.stage !== 'build' || !sv.run) return null;
    const packet = JSON.parse(localStorage.getItem(ydRaidKey(sv.run.daily)) || 'null');
    if (!packet || packet.gv !== LOG_VERSION || packet.at !== sv.at ||
        packet.id !== sv.run.id || packet.wave !== sv.run.wave ||
        packet.demo !== !!sv.run.yd?.demo || packet.demo !== !!window.YD.demo) return null;
    return packet;
  }
  function ydRaidAvailable(sv) {
    try { return !!ydReadRaid(sv); } catch (_) { return false; }
  }

  function ydSaveRaid() {
    if (!userStarted || !run || run.over || fl?.phase !== 'raid' || fl.finishing) return false;
    try {
      const sv = loadSave(!!run.daily);
      if (!sv || sv.stage !== 'build' || sv.run.id !== run.id || sv.run.wave !== run.wave) return false;
      // Apply pending next-step operations (hound movement, burn extension).
      // Never persist closures or execute data as code during restoration.
      gameLaterRun();
      const nodes = ydPackGraph({run, fl, WW, WH, realNow, payN, orbs,
        tutFlags, tutT, camCentre: camCentre(), zoom: cam.s});
      localStorage.setItem(ydRaidKey(run.daily), JSON.stringify({
        gv: LOG_VERSION, id: run.id, wave: run.wave, at: sv.at, demo: !!run.yd?.demo, nodes
      }));
      ydCloudMark();
      return true;
    } catch (e) {
      console.warn('Raid checkpoint unavailable; retaining previous checkpoint.', e);
      return false;
    }
  }

  function ydRestoreRaid(sv) {
    const old = {run, fl, WW, WH, mods, realNow, payN, orbs};
    try {
      const packet = ydReadRaid(sv);
      if (!packet) return false;
      const s = ydUnpackGraph(packet.nodes);
      const n = s.WW * s.WH;
      if (!Number.isInteger(s.WW) || !Number.isInteger(s.WH) || s.WW < 1 || s.WH < 1 ||
          s.run.id !== sv.run.id || s.run.wave !== sv.run.wave || s.run.over ||
          !!s.run.yd?.demo !== packet.demo || s.fl.phase !== 'raid' || !Number.isFinite(s.fl.time) ||
          !(s.run.items instanceof Map) || s.fl.items !== s.run.items || !Array.isArray(s.fl.heroes) ||
          !(s.fl.tiles instanceof Uint8Array) || !(s.fl.danger instanceof Float32Array) ||
          [s.fl.tiles,s.fl.roomAt,s.fl.known,s.fl.danger].some(a => a.length !== n)) throw Error('Invalid simulation');
      run = s.run; fl = s.fl; WW = s.WW; WH = s.WH;
      ydSites38();
      for(const h of fl.heroes){ydPersona(h);if(h.entry)Object.assign(h.entry,{trait:h.trait,quirk:h.quirk,wish:h.wish});}
      for(const m of fl.items.values())ydDenInit(m);
      fl.chronicle38 ||= [];
      realNow = s.realNow; payN = s.payN; orbs = s.orbs;
      ydRestoreControls();
      Object.assign(run, { afterModals:null, resumed:(run.resumed || 0) + 1,
        sessNew:true, logState:'', best:loadBest() });
      mods = buildMods();
      ydDisable38(true);
      fl.items.forEach(m=>ydRoomHealth38(m,m.postMax38==null));
      ydCreditChain38();
      tutFlags = s.tutFlags; tutPausedIt = false; tutPopDrop();
      selected = movingKey = movingObj = holdInfo = null;
      clearUndo(); clearTimeout(saveTimer);
      floats = []; particles = []; gameLater = []; shake = 0;
      paused = true; ff = false; ffAuto = 1;
      lastInputAt = realNow;
      SPLIT.k = 0; SPLIT.want = false; SPLIT.c = null;
      perfReset();
      setTrayOpen(true); resize();
      cam.s = clamp(s.zoom, fitScale() * 0.95, MAX_S);
      cam.manualUntil = 0;
      centerOn(s.camCentre.x, s.camCentre.y);
      updateTray(); updateAction(); combatUI();
      if (run.tut >= 0) { tutShow(); tutT = s.tutT; }
      setHint(L('Najazd wstrzymany. Zwiń panel budowy, aby wznowić.', 'Raid paused. Close the build panel to resume.'));
      kick();
      return true;
    } catch (e) {
      console.warn('Returning to pre-wave checkpoint.', e);
      ({run, fl, WW, WH, mods, realNow, payN, orbs} = old);
      ydRestoreControls();
      ydClearRaid(!!sv.run.daily);
      return false;
    }
  }
