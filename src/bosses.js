  // 0.37.0: more bosses. The champion and the hero of the prophecy stay as they were (h.boss says which wave it is, as before);
  // a new one also has h.bossKind, an ability of its own and a weakness that Scouting always shows.
  const YD_BOSSES = {
    champion: { of: 'champion', name: BOSS_NAME.champion,
      rule: L('Prowadzi drużynę i nie ucieka z resztą. Gdy ktoś wpada w panikę, jego okrzyk dodaje innym odwagi.', 'Leads the party and does not run with the others. When someone panics, the battle cry steadies the rest.'),
      weak: L('mocne pojedyncze ciosy i odciągnięcie od drużyny.', 'strong single hits and being drawn away from the party.') },
    bailiff: { of: 'champion', type: 'warrior', female: false, name: L(['Komornik gildii', 'Komornik gildii'], ['Guild Bailiff', 'Guild Bailiff']), hp: .82,
      rule: L('W każdym pokoju raz pieczętuje najsilniejszą pułapkę na 8 s. Wabik w pokoju zajmie zamiast niej.', 'Once in every room he seals the strongest trap for 8 s. A Decoy in the room is seized instead.'),
      weak: L('kilka słabszych pułapek w jednym pokoju, potwory, Wabik.', 'several weaker traps in one room, monsters, a Decoy.'),
      say: { enter: L(['Loch zalega z podatkiem. Zaczynamy zajęcie.', 'Dzień dobry. Komornik. Proszę nic nie wynosić.', 'Mam tu listę. Długą.'], ['This dungeon is behind on its taxes. We begin the seizure.', 'Good day. Bailiff. Please remove nothing.', 'I have a list here. A long one.']),
        power: L(['Zajęte!', 'Pieczęć i podpis.', 'To już własność gildii.', 'Proszę nie dotykać. Zabezpieczone.'], ['Seized!', 'Seal and signature.', 'Guild property now.', 'Do not touch. Impounded.']),
        lose: L('Złożę... odwołanie...', 'I will... appeal...'), win: L(['Gloomheart zajęty na poczet długu!', 'Dług spłacony. Do widzenia.'], ['The Gloomheart is seized against the debt!', 'Debt settled. Good day.']) } },
    tamer: { of: 'champion', type: 'ranger', female: true, name: L(['Pogromczyni', 'Pogromczyni'], ['Beast Tamer', 'Beast Tamer']), hp: 1,
      rule: L('Oswaja jednego potwora naraz. Chodzi za nią i nie walczy, dopóki nie zostanie ranna albo mocno przestraszona.', 'Tames one monster at a time. It follows her and does not fight until she is wounded or badly scared.'),
      weak: L('pułapki i strach. Nie opieraj obrony na jednym potworze.', 'traps and fear. Do not rely on a single monster.'),
      say: { enter: L(['Czuję futro i siarkę. Będzie zabawa.', 'Spokojnie, maluchy. Ciocia przyszła.', 'Nie gryzą. Jeszcze o tym nie wiedzą.'], ['I smell fur and brimstone. This will be fun.', 'Easy, little ones. Auntie is here.', 'They do not bite. They just do not know it yet.']),
        power: L(['Siad! Dobry potwór.', 'Do nogi!', 'No chodź, mam coś smacznego.'], ['Sit! Good monster.', 'Heel!', 'Come on, I have a treat.']),
        lose: L('Nie jedzcie... wszystkiego naraz...', 'Do not eat... it all at once...'), win: L(['Gloomheart też da się oswoić.', 'Grzeczne serduszko. Idziemy do domu.'], ['Even a Gloomheart can be tamed.', 'Good little heart. We are going home.']) } },
    breaker: { of: 'champion', type: 'barbarian', female: false, name: L(['Burzyciel', 'Burzyciel'], ['Wallbreaker', 'Wallbreaker']), hp: 1,
      rule: L('Raz na najazd wyburza ścianę i skraca drogę do Gloomhearta. Nigdy nie przebija się prosto do jego komnaty. Po fali ściana wraca.', 'Once a raid he breaks a wall and shortens the way to the Gloomheart, never straight into its chamber. The wall is back after the wave.'),
      weak: L('obrona tuż przy Gloomhearcie i droga bez pokoi leżących obok siebie.', 'defence right by the Gloomheart and a route without rooms lying side by side.'),
      say: { enter: L(['Drzwi są dla słabych.', 'Ładne ściany. Szkoda ich.', 'Kto to stawiał? Zaraz będzie poprawiał.'], ['Doors are for the weak.', 'Nice walls. What a pity.', 'Who built this? They will be rebuilding it soon.']),
        power: L(['Skrót!', 'Tu będzie przejście!', 'Raz, dwa i nie ma ściany!'], ['Shortcut!', 'There will be a passage here!', 'One, two, and no more wall!']),
        lose: L('Nośna... to była nośna...', 'Load-bearing... that one was load-bearing...'), win: L(['Rozbiórka zakończona!', 'Biorę Gloomheart, ściany zostawiam.'], ['Demolition complete!', 'I take the Gloomheart, you keep the walls.']) } },
    final: { of: 'final', name: BOSS_NAME.final,
      rule: L('Zna drogę do Gloomhearta i prowadzi drużynę prosto do niego. Gdy straci połowę zdrowia, wpada w szał, a kto idzie obok, boi się mniej.', 'Knows the way to the Gloomheart and leads the party straight to it. At half health comes a rage, and those close by fear less.'),
      weak: L('rozdzielenie drużyny i silny pokój zostawiony na drugą połowę walki.', 'splitting the party and a strong room kept for the second half of the fight.') },
    exlord: { of: 'final', type: 'mage', female: false, name: L(['Były Overlord', 'Były Overlord'], ['Former Overlord', 'Former Overlord']), hp: .85,
      rule: L('Zna drogę do Gloomhearta. Przy 75%, 50% i 25% zdrowia przejmuje komnatę, w której stoi: jej pułapki milkną na 12 s.', 'Knows the way to the Gloomheart. At 75%, 50% and 25% health he takes over the chamber he stands in: its traps go silent for 12 s.'),
      weak: L('obrona rozłożona na kilka komnat.', 'defence spread over several chambers.'),
      say: { enter: L(['Kiedyś to wszystko było moje.', 'Przesunąłbym te kolce. Ale kto by mnie słuchał.', 'Wróciłem. Oddaj klucze.'], ['All of this used to be mine.', 'I would move those spikes. But who listens to me.', 'I am back. Hand over the keys.']),
        power: L(['Ta komnata słucha mnie!', 'Pułapki, do mnie! Dobrze, siedzieć.', 'Pamiętacie jeszcze mój głos?'], ['This chamber obeys me!', 'Traps, to me! Good, stay.', 'Do you still remember my voice?']),
        lose: L('Znowu... zwolniony...', 'Fired... again...'), win: L(['Moje serce. Moje!', 'Nowe zarządzanie. Znowu stare.'], ['My heart. Mine!', 'New management. The old one again.']) } }
  };
  const ydBossDef = h => YD_BOSSES[h?.bossKind || h?.boss] || null;
  const bossName = h => ydBossDef(h).name[h.female ? 1 : 0];
  const ydBossSays = (h, what, prio = 4, dur = 2.6) => { const lines = YD_BOSSES[h.bossKind]?.say[what]; if (lines) say(h, Array.isArray(lines) ? pick(lines) : lines, prio, dur); };

  /* ----- who comes ----- */
  const YD_BOSS_KEY = 'yatd15-boss';
  function ydBossLast() { try { return JSON.parse(localStorage.getItem(YD_BOSS_KEY)) || {}; } catch { return {}; } }
  // The first boss of a new account is the classic one. Then a random one, never the same twice in a row; in the endless
  // part first those not met in this run. Like an omen, he is chosen once and stays with the wave.
  function ydBossKind(n) {
    const of = bossOf(n);
    if (!of || !run) return null;
    run.bosses ||= {};
    if (run.bosses[n]) return run.bosses[n];
    let kind = of;
    if ((userStarted || run.bossAlways) && !run.tutorial && !run.yd?.demo) {
      const last = ydBossLast(), met = new Set(Object.values(run.bosses));
      if (last[of] || ydReadProfile().bestWave >= (of === 'final' ? RUN_WAVES : 5)) {
        const pool = Object.keys(YD_BOSSES).filter(k => YD_BOSSES[k].of === of && k !== last[of]), fresh = pool.filter(k => !met.has(k));
        kind = pick(fresh.length ? fresh : pool);
      }
    }
    return run.bosses[n] = kind;
  }
  // A boss of his own class and look takes the lead; nobody else in the party has that class.
  function ydMakeBoss(list, lvl, n, used, boss) {
    const kind = ydBossKind(n), B = YD_BOSSES[kind], type = B?.type || list[0].type;
    if (B?.type) {
      const j = list.findIndex((e, i) => i && e.type === type && !e.returning);
      if (j > 0 && list[0].type !== type) { const e = list[j], was = { hunter: e.hunter, recruit: e.recruit, fog: e.fog, trait: e.trait }; list[j] = Object.assign(makeHero(list[0].type, e.lvl, n, used), was); }
    }
    let pre = null;
    if (B?.type) { const pool = (B.female ? NAMES_F : NAMES_M).filter(nm => !used.has(nm[0])); pre = { nm: pick(pool.length ? pool : B.female ? NAMES_F : NAMES_M), female: B.female }; }
    const e = makeHero(type, lvl, n, used, boss, pre);
    if (B?.type) { e.bossKind = kind; e.hp = e.max = Math.round(e.max * B.hp); }
    return e;
  }
  function ydBossMet(h) {
    if (!h.boss || !userStarted || run.daily) return;
    const last = ydBossLast(); last[h.boss] = h.bossKind || h.boss;
    try { localStorage.setItem(YD_BOSS_KEY, JSON.stringify(last)); } catch {}
  }

  /* ----- what they do ----- */
  const ydBossFree = h => !h.dead && !h.fled && !h.gone && !caged(h) && !panicking(h) && !h.fleeing && !(h.stunUntil > fl.time);
  function ydBossNote(h, text, color) {
    ydBossSays(h, 'power'); floatHero(h, text, color, 16, -1); heroFx('charm', h, { col: color });
    fl.stats.bossPower = (fl.stats.bossPower || 0) + 1; tl('bp', h.id, h.bossKind); ydRaidMark('s', h);
  }
  const ydTrapWorth = it => ITEMS[it.type].cost * (1 + .5 * ((it.lvl || 1) - 1));
  function ydSilence(it, sec, kind) {
    it.jamUntil = it.sealUntil = fl.time + sec; it.sealBy = kind; fl.threatDirty = true;
    afx('jam', it.x + .5, it.y + .5);
  }
  const ydRoomTraps = r => [...fl.items.values()].filter(it => (TRAPS[it.type] || it.type === 'decoy') && !it.disabled && !it.broken && !(it.jamUntil > fl.time) && slotRoom(it.type, it.x, it.y) === r);
  function ydBailiff(h) {
    const R = fl.rooms[h.room], done = h.bossRooms ||= new Set();
    if (!R || R.kind !== 'room' || done.has(h.room) || h.state === 'talk') return;
    const list = ydRoomTraps(h.room).filter(it => fl.check?.it !== it);
    if (!list.length) return;
    done.add(h.room);
    const it = list.find(o => o.type === 'decoy' && !o.alarmed) || list.filter(o => o.type !== 'decoy').sort((a, b) => ydTrapWorth(b) - ydTrapWorth(a))[0];
    if (!it) return;
    ydSilence(it, 8, 'bailiff'); ydBossNote(h, L('Pieczęć!', 'Sealed!'), '#ff9d6b');
    floatTile(it.x, it.y, L('Zajęte na 8 s', 'Seized for 8 s'), '#ffb58a', 13, -.8); sfx('dust');
  }
  // A tamed monster leaves the map's list and walks behind her, so nobody fights it and it blocks nothing.
  function ydTamer(h) {
    if (h.pet) {
      const p = heroPos(h), m = h.pet, d = Math.hypot(p.x - m.gx, p.y - m.gy);
      if (d > .95) { const k = (d - .95) / d; m.face = p.x - p.y - (m.gx - m.gy) < 0 ? -1 : 1; m.gx += (p.x - m.gx) * k; m.gy += (p.y - m.gy) * k; }
      m.walking = true; m.petStep = d > 1;
      if (!ydBossFree(h) || h.hp < h.petHp - .1 * h.max || h.fear > h.petFear + .2 * h.courage) ydPetGoes(h, L('Potwór się wyrwał!', 'The monster broke free!'));
      return;
    }
    if (!ydBossFree(h) || fl.time < (h.bossCd || 0) || exiting(h) || h.crystal) return;
    const near = [...fl.items.values()].filter(m => MONSTERS[m.type] && !DRIFT[m.type] && m.hp > 0 && !m.down && !m.temp && !m.swallow && m.ncIn == null && !(fl.check && (fl.check.it === m || (fl.check.extra || []).includes(m))) &&
      (roomOf(m.x, m.y) === h.room || h.foe === m) && Math.hypot(m.x - h.x, m.y - h.y) <= 3.5).sort((a, b) => (b.max - a.max));
    const m = near[0]; if (!m) return;
    ydStopGround(m);
    fl.items.delete(key(m.x, m.y));
    if (m.homeX != null) { fl.ydHomes?.delete(key(m.homeX, m.homeY)); m.x = m.homeX; m.y = m.homeY; }
    fl.heroes.forEach(o => { if (o.foe === m) { o.state = 'walk'; o.foe = null; o.needPlan = true; } if (o.front === m) o.front = null; if (o.wayFoe === m) o.wayFoe = null; });
    h.pet = m; h.petHp = h.hp; h.petFear = h.fear; (fl.pets ||= []).push(m); fl.threatDirty = true;
    fl.stats.tamed = (fl.stats.tamed || 0) + 1;
    ydBossNote(h, L('Oswojony!', 'Tamed!'), '#9be37a');
  }
  function ydPetGoes(h, text) {
    const m = h.pet; if (!m) return;
    h.pet = null; h.bossCd = fl.time + 6; fl.pets = fl.pets.filter(o => o !== m); m.petStep = false;
    if (text) floatHero(h, text, '#ffb46b', 14, -1.1);
    const free = (x, y) => slotOf(x, y) === 'floor' && !fl.items.has(key(x, y)) && !fl.heroes.some(o => !o.dead && !o.fled && ((o.x === x && o.y === y) || (o.nx === x && o.ny === y)));
    let at = !fl.items.has(key(m.x, m.y)) && walkable(m.x, m.y) ? [m.x, m.y] : null;
    if (!at) { const R = fl.rooms[roomOf(m.x, m.y)]; at = (R?.tiles || []).filter(t => free(t[0], t[1])).sort((a, b) => Math.hypot(a[0] - m.x, a[1] - m.y) - Math.hypot(b[0] - m.x, b[1] - m.y))[0]; }
    if (!at) { fl.essence += itemBack(m); return; }   // no place left: it is paid back like any removed element
    m.x = at[0]; m.y = at[1]; m.homeX = m.homeY = undefined; m.walking = false; m.gx = m.x + .5; m.gy = m.y + .5; m.flash = 0;
    ydRoomHealth38(m); fl.items.set(key(m.x, m.y), m); fl.threatDirty = true;
    burst(m.gx, m.gy, '#c9b38f', 8);
  }
  // The shortest way with one wall fewer. Rooms lie on a grid, so a shortcut always saves at least two corridors.
  function ydShortcut(from) {
    const Y = run.layout, open = new Map([...Y.edges].filter(([k, e]) => !e.secret || fl.secretFound?.has(k)));
    const far = layoutDist({ entrance: Y.heartKey, cells: Y.cells, edges: open }), c = Y.cells.get(from); if (!c) return null;
    let best = null;
    for (const [dx, dy] of DIRS) {
      const to = cellKey(c.cx + dx, c.cy + dy), ek = edgeKey(from, to);
      if (!Y.cells.has(to) || to === Y.heartKey || from === Y.heartKey || open.has(ek) || breachBlocks({ tool: 'tunnel', a: from, b: to })) continue;
      const gain = (far.get(from) ?? 99) - 1 - (far.get(to) ?? 99);
      if (gain > 0 && (!best || gain > best.gain)) best = { to, ek, gain, secret: Y.edges.has(ek) };
    }
    return best;
  }
  function ydBreaker(h) {
    if (fl.wallBroken || !ydBossFree(h) || h.state !== 'walk' || h.crystal || carrierOf() || fl.gem || fl.ending !== null || exiting(h) || fl.time < 5) return;
    if (h.breakAt) {
      if (fl.time < h.breakAt.t) { h.slowUntil = Math.max(h.slowUntil, fl.time + .2); return; }
      const at = h.breakAt; h.breakAt = null;
      if (fl.rooms[h.room]?.key !== at.from) return;
      return ydBreakWall(h, at.from);
    }
    const R = fl.rooms[h.room];
    if (!R || R.kind !== 'room' || h.breakLook === h.room) return;
    h.breakLook = h.room;
    if (ydShortcut(R.key)) { h.breakAt = { t: fl.time + 1.2, from: R.key }; ydBossSays(h, 'power', 5); tacticalCue(h, 'strike', 1.1); }
  }
  function ydBreakWall(h, from) {
    const s = ydShortcut(from), Y = run.layout; if (!s) return;
    if (s.secret) (fl.secretFound ||= new Set()).add(s.ek);
    else {
      let e = null, cost = Infinity;
      for (let i = 0; i < 12 && cost > 0; i++) {   // the doorway that knocks down the fewest of the player's things
        Y.edges.delete(s.ek); if (!addPassage(Y, from, s.to)) continue;
        const now = Y.edges.get(s.ek), n = edgeDoors(Y, now).reduce((k, d) => k + [...fl.items.values()].filter(it => Math.abs(it.x - d[0]) + Math.abs(it.y - d[1]) <= 1).length, 0);
        if (n < cost) { cost = n; e = now; }
      }
      if (!e) { Y.edges.delete(s.ek); return; }
      e.broken = run.wave; Y.edges.set(s.ek, e);
      if (rebuildRaid() === null) { Y.edges.delete(s.ek); return; }
    }
    fl.wallBroken = s.ek; fl.stats.wallBroken = 1;
    const H = fl.rooms.find(r => r.key === s.ek), B = fl.rooms.find(r => r.key === s.to), P = fl.party;
    if (H) { H.tiles.concat(H.doors.map(d => [d.x, d.y])).forEach(t => { fl.known[t[1] * WW + t[0]] = 1; }); H.doors.forEach(d => { burst(d.x + .5, d.y + .5, '#b9a58a', 14); dustAt(d.x, d.y); }); }
    if (B && !B.visited && P.plan === 'explore') { const d = H?.doors.find(q => q.a === B.id || q.b === B.id); if (d) { P.target = d.y * WW + d.x; P.targetRoom = B.id; } }
    fl.knowDirty = true; fl.threatDirty = true; fl.heroes.forEach(o => { o.needPlan = true; });
    shake = Math.max(shake, .35); sfx('breach'); ydBossNote(h, L('Ściana w gruzach!', 'Wall down!'), '#ffb46b');
  }
  // His walls stand again when the wave is over.
  function ydWallsBack() {
    let n = 0; run.layout.edges.forEach((e, k) => { if (e.broken) { run.layout.edges.delete(k); n++; } });
    return n;
  }
  function ydExlord(h) {
    const step = h.bossStep || 0;
    if (step > 2 || h.hp >= [.75, .5, .25][step] * h.max || h.dead) return;
    const R = fl.rooms[h.room]; if (!R || R.kind !== 'room') return;   // in a corridor he waits for the next chamber
    h.bossStep = step + 1;
    ydRoomTraps(h.room).forEach(it => ydSilence(it, 12, 'exlord'));
    fl.takenRoom = { id: h.room, until: fl.time + 12, at: fl.time };
    shake = Math.max(shake, .25); ydBossNote(h, L('Komnata przejęta!', 'Chamber taken!'), '#c58bff');
  }
  const YD_BOSS_ACT = { bailiff: ydBailiff, tamer: ydTamer, breaker: ydBreaker, exlord: ydExlord };
  function ydBossTick() {
    if (fl.phase !== 'raid') return;
    for (const h of fl.heroes) {
      if (!h.bossKind) continue;
      if (h.dead || h.fled || h.gone) { if (h.pet) ydPetGoes(h); continue; }
      if (h.bossKind === 'tamer' || ydBossFree(h)) YD_BOSS_ACT[h.bossKind]?.(h);
      if (!h.bossWon && carrierOf()) { h.bossWon = true; ydBossSays(h, 'win', 5); }
    }
  }
  function ydBossDead(h) {
    if (h.pet) ydPetGoes(h);
    if (h.boss) showBanner(bossName(h) + L(': koniec wyprawy', ': the raid ends here'), YD_BOSSES[h.bossKind]?.say.lose || '');
  }
  const ydPetsHome = () => fl.heroes.forEach(h => { if (h.pet) ydPetGoes(h); });

  /* ----- the marks on the map ----- */
  function ydDrawSeal(it, p, T) {
    const r = Math.max(5, T * .2), k = clamp((it.sealUntil - fl.time) / (it.sealBy === 'exlord' ? 12 : 8), 0, 1), lord = it.sealBy === 'exlord', x = p[0], y = p[1];
    ctx.save();
    ctx.globalAlpha = k < .1 ? k * 10 : 1;
    if (!lord) { ctx.fillStyle = '#e9d9b4'; ctx.strokeStyle = '#4b2f22'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.rect(x - r * .8, y - r * 1.25, r * 1.6, r * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8d7a59'; for (let i = 0; i < 3; i++) ctx.fillRect(x - r * .5, y - r + i * r * .34, r * (i === 2 ? .6 : 1), Math.max(1, r * .1)); }
    ctx.fillStyle = lord ? '#7a3fb8' : '#c22f36'; ctx.strokeStyle = '#1a0d14'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = r * (lord ? .95 : .62) * (i % 2 ? .86 : 1); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + (lord ? 0 : r * .55) + Math.sin(a) * q); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (lord) { ctx.fillStyle = '#f0dcff'; ctx.beginPath(); ctx.ellipse(x, y, r * .55, r * .3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#2b0f45'; ctx.beginPath(); ctx.arc(x, y, r * .2, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = lord ? '#d9b3ff' : '#ffcf9e'; ctx.lineWidth = Math.max(1.4, r * .16); ctx.beginPath(); ctx.arc(x, y, r * 1.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
    ctx.restore();
  }
  function ydDrawTaken(T) {
    const t = fl.takenRoom; if (!t || t.until <= fl.time) return;
    const R = fl.rooms[t.id]; if (!R) return;
    const a = Math.min(1, (t.until - fl.time) / 1.5, (fl.time - t.at) / .3) * (reduceMotion ? .2 : .17 + .05 * Math.sin(realNow * 3));
    ctx.fillStyle = 'rgba(150,80,220,' + a.toFixed(3) + ')';
    for (const q of R.tiles) ctx.fillRect(q[0] * T, q[1] * T, T, T);
  }
