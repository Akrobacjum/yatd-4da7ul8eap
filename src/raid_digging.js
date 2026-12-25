  // 0.36.1 (author): digging, chambers, effects and objects also in a paused raid. Between waves the dungeon is simply built
  // again; here heroes, monsters and traps are standing in it, so the new map is merged into the running one: tiles and rooms
  // keep their numbers, what the heroes know stays, and only what really changed is forgotten.
  // A doorway belongs to both of its sides. Counts where a hero stands, where he steps and what he is about to enter.
  function roomsAt(x, y) {
    const d = fl.doors.get(key(x, y));
    return d ? [d.a, d.b] : [roomOf(x, y)];
  }
  function heroRooms(h) {
    if (h.gone) return h.swallow ? [roomOf(h.swallow.by.x, h.swallow.by.y)] : [];
    const out = [h.room, ...roomsAt(h.x, h.y), ...roomsAt(h.tx, h.ty)];
    if (h.nx != null) out.push(...roomsAt(h.nx, h.ny));
    return out.filter(r => r >= 0);
  }
  const inDungeon = () => fl.heroes.filter(h => !h.dead && !h.fled);
  const raidRoomBusy = r => inDungeon().some(h => heroRooms(h).includes(r));
  // What a tool's marker touches, as keys of the layout.
  function toolKeys(m) {
    const L = run.layout;
    if (m.tool === 'dig') return [m.from];
    if (m.tool === 'tunnel') return [m.a, m.b];
    if (m.edge) return m.tool === 'expand' ? [m.edge] : [m.edge, ...m.edge.split('|')];
    if (m.tool !== 'demolish') return [m.room];
    const out = new Set([m.room]);
    L.edges.forEach((e, k) => { if (e.a === m.room || e.b === m.room) { out.add(k); out.add(e.a); out.add(e.b); } });
    return [...out];
  }
  // Heroes who could walk out through open passages must still be able to.
  function raidWayOut(cells, edges) {
    const L = run.layout, seen = new Set([L.entrance]);
    if (fl.breach && L.breach && cells.has(L.breach.cell)) seen.add(L.breach.cell);
    for (let grew = true; grew;) {
      grew = false;
      edges.forEach((e, k) => {
        if (seen.has(k) || (e.secret && !fl.secretFound?.has(k)) || !(seen.has(e.a) || seen.has(e.b))) return;
        seen.add(k); seen.add(e.a); seen.add(e.b); grew = true;
      });
    }
    return seen;
  }
  function toolBlock(m) {   // why not now, in a paused raid; '' when it can be done
    if (fl.phase !== 'raid') return '';
    if (!raidWorkshop()) return L('Najpierw wstrzymaj najazd.', 'Pause the raid first.');
    if(m.room&&ydSackedRoom38(fl.sackedId38)&&fl.rooms[fl.sackedId38]?.key===m.room)return ydSackHint38();
    if (breachBlocks(m)) return L('Tu jest wyłom gildii.', "The guild's breach is here.");
    const Y = run.layout, demolish = m.tool === 'demolish', hide = m.tool === 'secret' && !(m.has && !m.known);
    if (demolish && fl.dugNow?.has(m.room || m.edge)) return L('Wykopane w tej fali. Zasypiesz po fali.', 'Dug during this wave. Fill it in after the wave.');
    if ((demolish || hide) && (carrierOf() || fl.gem)) return L('Gloomheart jest poza komnatą. Nie zamkniesz teraz drogi.', 'The Gloomheart is out of its chamber. No way can be closed now.');
    const keys = new Set(toolKeys(m)), area = new Set(); fl.rooms.forEach(R => { if (R.kind !== 'gone' && keys.has(R.key)) area.add(R.id); });
    if (inDungeon().some(h => heroRooms(h).some(r => area.has(r))))
      return keys.size > 1 || m.tool === 'dig' ? L('Bohaterowie są tutaj albo tuż obok. Poczekaj, aż odejdą.', 'Heroes are here or right next to it. Wait until they leave.') : RAID_BUSY();
    const C = fl.check, used = new Set(C ? [C.it, ...(C.extra || []), ...(C.lock || [])] : []);
    const mine = it => [...editRooms(it.type, it.x, it.y), roomOf(it.homeX ?? it.x, it.homeY ?? it.y), roomOf(Math.floor(it.gx), Math.floor(it.gy))].some(r => area.has(r));
    for (const it of used) if (it && ITEMS[it.type] && mine(it)) return L('Najpierw dokończ próbę zręczności.', 'Finish the skill check first.');
    if (alive().some(h => [h.foe, h.item, h.disarmT, h.cageIt, h.lootIt, h.smashIt?.ref].some(o => o && fl.items.get(key(o.x, o.y)) === o && mine(o))))
      return L('Bohater właśnie zajmuje się czymś w tym miejscu.', 'A hero is busy with something here right now.');
    if (hide) {
      const H = fl.rooms.find(R => R.key === m.edge);
      if (H && [...H.tiles, ...H.doors.map(d => [d.x, d.y])].some(t => fl.known[t[1] * WW + t[0]])) return L('Bohaterowie już widzieli to przejście.', 'The heroes have already seen this passage.');
    }
    if (demolish || hide) {
      const cells = new Map(Y.cells), edges = new Map(Y.edges);
      if (m.room) { cells.delete(m.room); Y.edges.forEach((e, k) => { if (e.a === m.room || e.b === m.room) edges.delete(k); }); }
      else if (demolish) edges.delete(m.edge); else edges.set(m.edge, { ...edges.get(m.edge), secret: true });
      const before = raidWayOut(Y.cells, Y.edges), after = raidWayOut(cells, edges);
      if (inDungeon().some(h => heroRooms(h).some(r => { const R = fl.rooms[r]; return R && before.has(R.key) && !after.has(R.key); })))
        return L('To odcięłoby bohaterom drogę do wyjścia.', 'This would cut the heroes off from the way out.');
    }
    return '';
  }
  // The map as it stands, for a step back. An edit replaces these and never writes into them, so the references are enough.
  const raidMap = () => ({ WH, tiles: fl.tiles, roomAt: fl.roomAt, rooms: fl.rooms, doors: fl.doors, ent: fl.ent, heart: fl.heart, heartAdj: fl.heartAdj, maxD: fl.maxD, breach: fl.breach,
    known: fl.known, danger: fl.danger, zones: fl.zones, clouds: fl.clouds, ghosts: fl.ghosts, dugNow: fl.dugNow, secretFound: new Set(fl.secretFound) });
  function raidMapBack(map) {
    const { WH: h, ...rest } = map, moved = fl.tiles !== rest.tiles;
    setRaidHeight(h); Object.assign(fl, rest);
    fl.rooms.forEach(R => {   // a capacity, a chamber or an effect is written into the room itself
      const c = R.kind === 'room' ? run.layout.cells.get(R.key) : R.kind === 'hall' ? run.layout.edges.get(R.key) : null;
      if (c) { R.lvl = c.lvl || 0; if (R.kind === 'room') { R.rt = c.rt || null; R.rk = c.rk || null; } }
    });
    ydSackEffects38();
    if (moved) raidRoutes(null);
  }
  function rebuildRaid() {   // null: it can't be done (the guild's breach would close)
    const map = buildMap(run.layout, fl.rooms);
    return fl.breach && !map.breach ? null : mergeRaid(map);
  }
  const RAID_GEOM = new Set(['form', 'plotArea', 'left', 'front', 'nbrs', 'secret']), RAID_DOOR = new Set(['secret', 'breach']);
  function mergeRaid(map) {
    const N = WW * WH, was = { tiles: fl.tiles, roomAt: fl.roomAt, objects: fl.objects, doors: fl.doors }, old = new Map(), changed = new Set();
    ydField();   // the furniture as it stands now: the other rooms keep theirs, people walk round it
    fl.rooms.forEach(R => { if (R.kind !== 'gone') old.set(R.key, R); if (R.kind === 'room') R.look ??= ydArchitecture.byRoom[R.id]?.base; });
    const keep = (to, from, not) => { for (const k of Object.keys(from)) if (!(k in to) && !not.has(k)) to[k] = from[k]; };
    map.rooms.forEach(R => { const o = R.kind !== 'gone' && old.get(R.key); if (o) keep(R, o, RAID_GEOM); });
    map.doors.forEach((d, k) => { const o = was.doors.get(k); if (o) { d.closedUntil = o.closedUntil; d.wasClosed = o.wasClosed; keep(d, o, RAID_DOOR); } });
    const known = new Uint8Array(N); known.set(fl.known);
    for (let i = 0; i < N; i++) if (map.tiles[i] !== was.tiles[i] || map.roomAt[i] !== was.roomAt[i]) { known[i] = 0; changed.add(i); }
    map.rooms.forEach(R => { if (R.kind === 'room' && old.has(R.key) && R.visited) R.tiles.forEach(t => { const i = t[1] * WW + t[0]; if (changed.has(i)) known[i] = 1; }); });   // a room they walked through keeps no corner to explore
    // furniture: the same pieces; what was smashed in this wave stays smashed
    const objects = new Map();
    map.objects.forEach((o, k) => { const at = was.objects.get(k), R = map.rooms[map.roomAt[o.y * WW + o.x]]; if (at) objects.set(k, at); else if (R && !old.has(R.key)) objects.set(k, o); });
    was.objects.forEach((o, k) => { if (!objects.has(k) && !changed.has(o.y * WW + o.x)) objects.set(k, o); });
    map.objects = objects;
    const clean = L => (L || []).filter(z => !(z.tiles || []).some(t => changed.has(t[1] * WW + t[0])));
    Object.assign(fl, map, { known, danger: new Float32Array(N), zones: clean(fl.zones), ghosts: clean(fl.ghosts) });
    ydSackEffects38();
    if (fl.clouds) fl.clouds = clean(fl.clouds);
    const back = raidSettle(changed);
    raidRoutes(changed);
    return back;
  }
  // Whatever lost its place: a monster on the prowl goes back to its post, the rest is taken down as if by hand.
  function raidSettle(changed) {
    const near = (x, y) => changed.has(y * WW + x) || DIRS.some(d => changed.has((y + d[1]) * WW + x + d[0]));
    const fits = (it, x, y) => !near(x, y) || (BUILDINGS[it.type] && !SOFT_BUILD[it.type] && !it.broken ? blockerOk(x, y) : slotOf(x, y) === ITEMS[it.type].slot);
    let back = 0;
    [...fl.items.values()].forEach(it => {
      const hx = it.homeX ?? it.x, hy = it.homeY ?? it.y, away = hx !== it.x || hy !== it.y;
      const post = fits(it, hx, hy), here = !away || !near(it.x, it.y) || walkable(it.x, it.y);
      const lostStep = it.ydMob?.step?.some(t => changed.has(t[1] * WW + t[0])) || changed.has(Math.floor(it.gy) * WW + Math.floor(it.gx));
      if (it.ydMob?.step && (lostStep || !here || !post)) ydStopGround(it);
      if (post && !here && !fl.items.has(key(hx, hy))) { fl.items.delete(key(it.x, it.y)); it.x = hx; it.y = hy; fl.items.set(key(hx, hy), it); ydStopGround(it); return; }
      if (post && here) { if (MONSTERS[it.type] && lostStep) { it.gx = it.x + 0.5; it.gy = it.y + 0.5; } return; }
      if (it.homeX != null) fl.ydHomes?.delete(key(it.homeX, it.homeY));
      if (TRAPS[it.type] && it.cd > ARM_TIME) (fl.cooling ||= []).push({ type: it.type, until: fl.time + it.cd });
      fl.items.delete(key(it.x, it.y));
      if (!it.temp) back += itemBack(it);
    });
    if (back) { fl.essence += back; floatTile(fl.ent.x, fl.ent.y + 1, '+' + back + L(' Esencji', ' Essence'), '#ff7a86', 15); }
    return back;
  }
  // Plans that led through what has changed.
  function raidRoutes(changed) {
    const P = fl.party, gone = r => r >= 0 && fl.rooms[r]?.kind === 'gone', lost = i => i >= 0 && (!changed || changed.has(i));
    fl.exitMap = null; fl.exitMapT = 0; fl.ncWind = null; fl.ncWindT = 0; fl.disarmKeys = null; fl.knowDirty = true; fl.newKnowAt = fl.time; fl.threatDirty = true;
    if (P.detour && lost(P.detour.goal)) P.detour = null;
    if (P.searchId >= 0 && lost(P.searchGoal)) P.searchId = -1;
    if (P.prep && gone(P.prep.room)) P.prep = null;
    if (P.plan === 'retreat' && gone(P.retreatRoom)) { P.plan = heartP() ? 'assault' : 'explore'; P.restSince = -1; }
    fl.heroes.forEach(h => {
      if (h.dead || h.fled) return;
      if ((h.path || []).some(t => lost(t[1] * WW + t[0]))) h.path = [];
      if (h.checkAt && gone(h.checkAt.room)) h.checkAt = null;
      if (h.firstInto && gone(h.firstInto.room)) h.firstInto = null;
      if (h.look && !h.look.done && (h.look.st || []).some(lost)) h.look.done = true;
      h.needPlan = true;
    });
  }
