
  /* ================= traps ================= */
  // A trap that went off in front of the heroes may be remembered (veterans almost always, rookies often not);
  // the thief, elites and amulets spot traps before they fire. Known traps are avoided if they can be.
  function learnTrap(it, how, by) {
    if (it.detected) return;
    if (how !== 'seen' && run && run.tut >= 0 && run.wave === 1 && it.type === 'spikes' && !(it.w && it.w.f > 0)) return;   // 1.24: the guide's first spikes are not spotted (and walked around) before they have fired once
    it.detected = true; fl.threatDirty = true;
    if (how === 'seen') { fl.stats.learned++; floatTile(it.x, it.y, L('Zapamiętali', 'Remembered'), '#ffe066', 12, -0.5); }
    if (by) { sawAdd(by, itemTags(it)); sayNow(itemTags(it), () => say(by, how === 'seen' ? pick(SAY.learn) : how === 'tap' ? pick(SAY.tapFound) : (gearR(by, 'amulet') && by.type !== 'thief' ? pick(SAY.amulet) : pick(SAY.detect)), 2)); }   // 1.17.1: he sees what he found (1.22: 'tap', found with a stick)
    else if (how === 'seen' && fl.party && Math.random() < 0.5) {   // 1.17 (6.8 #1: never said): one who saw it go off tells the others, after the shout
      const r = slotRoom(it.type, it.x, it.y), w = alive().find(h => h.room === r && !h.lost && !panicking(h) && !caged(h));
      if (w) fl.party.queueSay.push({ id: w.id, text: pick(SAY.learn), at: fl.time + 1.2, prio: 2, late: 3 });
    }
    if (t3(it)) {   // a level 3 trap makes an impression
      const r = slotRoom(it.type, it.x, it.y), w = by || alive().find(h => h.room === r);
      if (w && Math.random() < 0.7) sayNow(itemTags(it), () => say(w, pick(SAY.nastyTrap), 3));
    }
  }
  // Path cost: known loaded traps hard, reloading ones barely; rumoured traps that are not there count as real;
  // monsters they can see make them look for another way.
  function rebuildThreat() {
    fl.threatDirty = false;
    fl.knownTypes = new Set(); fl.items.forEach(it => { if (LOOKS_TRAP(it.type) && it.detected) fl.knownTypes.add(it.type); });
    fl.danger.fill(0);
    const add = (tiles, w) => tiles.forEach(t => { const i = t[1] * WW + t[0]; fl.danger[i] = Math.min(6, fl.danger[i] + w); });
    fl.items.forEach(it => {
      if (LOOKS_TRAP(it.type) && it.detected && !it.disabled) add(areaOf(it), (SCARE[it.type] ? 1 : (it.cd > 0.3 || it.jamUntil > fl.time) ? 0.4 : 4) * (it.grudgeW === run.wave ? 2 : 1));   // 1.23: a Nemezis' grudge they walk round
      else if (MONSTERS[it.type] && it.hp > 0 && (fl.known[it.y * WW + it.x] || it.trackedW === run.wave) && !hiddenAmbush(it)) add(DRIFT[it.type] ? roomTilesNear(Math.floor(it.gx), Math.floor(it.gy), 1.5, roomOf(it.x, it.y)) : areaOf(it), it.type === 'archer' ? 1 : DRIFT[it.type] ? 1.5 : 2);
    });
    fl.ghosts.forEach(g => add(g.tiles, 4));
    // 1.26 (14.4) Lęk przed zgrają: a leader of rank 1+ walks round a room with 3+ monsters they know of, when there is another way
    { const L = fl.party && byId(fl.party.leaderId);
      if (L && L.rank >= 1) {
        const cnt = {}; fl.items.forEach(m => { if (MONSTERS[m.type] && m.hp > 0 && !m.down && (fl.known[m.y * WW + m.x] || m.trackedW === run.wave) && !hiddenAmbush(m)) { const r = roomOf(m.x, m.y); if (r >= 0) cnt[r] = (cnt[r] || 0) + 1; } });
        const big = Object.keys(cnt).filter(r => cnt[r] >= 3).map(Number);
        if (big.length) { fl.packRooms = big; for (let i = 0; i < fl.danger.length; i++) if (big.indexOf(fl.roomAt[i]) >= 0) fl.danger[i] = Math.min(6, fl.danger[i] + 2); } else fl.packRooms = null;
      } else fl.packRooms = null; }
    replanAll();
  }
  // 1.18 Zasadzka w norze: goblins and shamans in their Goblinia nora sit hidden: no danger on the map (rebuildThreat), nobody walks
  // round them or picks a fight with them, until one strikes or a hero runs into it (it.shown, reset every wave in setupFl)
  const hiddenAmbush = m => !!mods.ambush && !!m && !m.shown && (m.type === 'goblin' || m.type === 'shaman') && inKind(m);
  function showAmbush(m) {
    if (m.shown) return;
    m.shown = true; m.ambushUntil = fl.time + 1; fl.threatDirty = true; fl.stats.ambushes = (fl.stats.ambushes || 0) + 1; tl('ab', m.type, m.x, m.y);
    floatTile(m.x, m.y, L('Zasadzka!', 'Ambush!'), '#a7d060', 15, -0.9);
  }
  // 1.18 Mur z czaszek: kości, trumny and archers in a Kaplica czaszek, +5% for every hero killed in a Kaplica this run (at most +50%)
  const skullK = it => mods.skullwall && KIND_OF[it.type] === 'ossuary' && inKind(it) ? 1 + Math.min(0.5, 0.05 * (run.stacks.skullwall || 0) * mods.skullwall) : 1;
  // 1.18 Zdarte pancerze: spikes or arrows in a Zbrojownia may knock a talisman, an amulet or armour off him (50% a copy); it lands
  // next to him as loot, and loot is something to come back for, through the same spikes
  function stripGear(h, it) {
    if (!mods.strip || h.dead || !inKind(it)) return false;
    const g = h.inv.filter(x => x.type === 'charm' || x.type === 'amulet' || x.type === 'armor');
    if (!g.length || Math.random() >= Math.min(1, 0.5 * mods.strip)) return false;
    const x = pick(g);
    if (!dropItem(h, x, 0, false, { knocked: true })) return false;   // nowhere to fall: he keeps it (1.20: knocked, he wants it back)
    h.inv.splice(h.inv.indexOf(x), 1); fl.stats.stripped = (fl.stats.stripped || 0) + 1; tl('st', h.id, x.type);   // 1.20: 'st' (it was 'sp', the code of a hero coming in)
    floatHero(h, L('Strącone: ', 'Knocked off: ') + HITEMS[x.type].name, '#c9d5e2', 12, -0.6);
    return true;
  }
  // 1.20: a mimic blown up by a bomb or smashed by an axe spits out what it ate (its belly, up to 6 items, kept between waves)
  // around its furniture, as loot
  function mimicSpill(it, h) {
    if (!it || it.type !== 'mimic' || !it.belly || !it.belly.length) return 0;
    let n = 0; it.belly.forEach(x => { if (dropAt(it.x, it.y, x, 0, false)) n++; });
    it.belly = [];
    if (!n) return 0;
    fl.stats.mimicSpill = (fl.stats.mimicSpill || 0) + n; tl('mx', it.x, it.y, n);
    floatTile(it.x, it.y, L('Wypluwa ' + n + (n === 1 ? ' przedmiot' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? ' przedmioty' : ' przedmiotów'), 'Spits out ' + n + (n === 1 ? ' item' : ' items')), '#d8434f', 13, -0.7);
    const o = h && !h.dead ? h : alive().sort((a, b) => Math.hypot(a.tx - it.x, a.ty - it.y) - Math.hypot(b.tx - it.x, b.ty - it.y))[0];
    if (o) { sawAdd(o, ['mimic']); sayNow(['mimic'], () => say(o, pick(SAY.mimicSpill), 3)); }
    return n;
  }
  // 1.20 Latarnia: a ghost, a shade or bats hitting its bearer may blow it out for 8 s (half the time; a level 3 shade always)
  function douseLantern(h, it) {
    const lt = h.inv.find(x => x.type === 'lantern');
    if (!lt || h.dead || fl.time < (lt.outUntil || 0) || Math.random() >= (it.type === 'shade' && t3(it) ? 1 : 0.5)) return false;
    lt.outUntil = fl.time + 8; floatHero(h, L('Lampa zgasła!', 'Lantern out!'), '#ffe08a', 13, -0.8); say(h, pick(SAY.lanternOut), 3);
    fl.stats.lanternOut = (fl.stats.lanternOut || 0) + 1; tl('la', h.id);
    return true;
  }
  function disarmSpots(it) {
    const x = it.x, y = it.y;
    if (it.type === 'alarmplate' || it.type === 'returngate') return [[x, y]];
    if (it.type === 'spikes' || it.type === 'web' || it.type === 'gate' || it.type === 'trapdoor' || it.type === 'cage' || it.type === 'bones' || it.type === 'creak' || it.type === 'snare' || it.type === 'falsedoor' || it.type === 'tar' || it.type === 'knobless' || it.type === 'pushfloor') return [[x, y]];
    if (WALL_TRAP[it.type]) return wallDirs(x, y).map(d => [x + d[0], y + d[1]]);
    return DIRS.map(d => [x + d[0], y + d[1]]).filter(t => walkable(t[0], t[1]));
  }
  function heroesOn(keys) { return alive().filter(h => keys.has(key(h.tx, h.ty))); }
  const WALL_TRAP = { arrows: 1, fire: 1, portrait: 1, eyes: 1, mirror: 1, pendulum: 1, bolt: 1, frostbreath: 1, boulder: 1 };   // 1.26
  // Nawiedzona galeria: a ghost haunting a room that has a portrait scares (1 + copies) times harder
  const galleryK = g => mods.hauntedGallery && fl.portraitRooms && fl.portraitRooms.has(roomOf(g.x, g.y)) ? 1 + mods.hauntedGallery : 1;
  const cdOf = type => ITEMS[type].cd * mods.cooldown * ydDqCool() * (WALL_TRAP[type] ? mods.wallCd : 1) * (1 - 0.04 * ydRunePower(type));   // 1.26: a Runa rodu -4% a level
  // Card boosts on a trap's power: Cisza przed burzą (idle 20 s or not fired yet this wave) and Krwawy rytuał (kills this wave).
  const calmReady = it => mods.calmStorm > 0 && TRAPS[it.type] && (it.lastFire == null || fl.time - it.lastFire >= 20);
  const heartFed = () => { if (!mods.heartbeat) return false; const n = hungerNeed(run.wave); return n > 0 && fl.fed >= n; };   // Bijące serce (1.01: the heart is fed in this wave)   // Bijące serce (v15: you hold enough to feed the heart)
  const heartFedNow = () => { const n = hungerNeed(run.wave); return n > 0 && fl.fed >= n - 1e-6; };   // 1.26
  const heartK = it => (mods.heartPulse && heartFedNow() && slotRoom(it.type, it.x, it.y) === fl.heart.room ? 1 + mods.heartPulse : 1) * (mods.lastBreath && run.lastBreathW === run.wave ? 1 + mods.lastBreath : 1);   // 1.26 Puls serca, Ostatni oddech
  const trapBoost = it => MONSTERS[it.type] ? kataK(it.type) * heartK(it) * (mods.warden && roomOf(it.x, it.y) === fl.heart.room ? 1 + mods.warden : 1) : !TRAPS[it.type] ? 1 : kataK(it.type) * heartK(it) * (heartFed() ? 1 + mods.heartbeat : 1) * (calmReady(it) ? 1 + mods.calmStorm : 1) * (1 + mods.bloodRite * fl.stats.kills) * (1 + 0.01 * Math.floor((run.stacks.tempered || 0) / 4) * mods.tempered);
  // Levels stretch the slows, the oil, the water and the roots of a trap too: a trap that only slows would gain next to nothing.
  const lvlDur = it => it && it.lvl > 1 ? [1, 1, 1.25, 1.5][Math.min(3, it.lvl)] : 1;
  const lvlAt = (T, L) => L < T.length ? T[L] : T[T.length - 1] * Math.pow(T[T.length - 1] / T[T.length - 2], L - T.length + 1);   // 1.24: past level 3 the last step again
  const lvlPow = it => { const f = (mods.fuseLv && mods.fuseLv[it.type]) || 0, L = it.lvl || 1; return TRAPS[it.type] ? lvlAt(LVL_POW, L + f) : f ? lvlAt(LVL_MON, L + f) / LVL_MON[L] : 1; };   // monsters grow through HP and power instead; 1.24: a fused ★ card for it: one level more
  // Setting a hero on fire; with Pożoga the flames jump to the heroes right next to him (one hop).
  function ignite(h, by, dur) {
    if (isRt(h.room, 'heat')) dur = (dur || 3) + 1;   // Skwar
    if (statusOn(h, 'wet')) return false;
    h.burnUntil = Math.max(h.burnUntil, fl.time + (dur || 3)); h.burnBy = by;
    if (!mods.wildfire) return true;
    const p = heroPos(h), R = 1 + 0.5 * mods.wildfire;
    alive().forEach(o => {
      if (o === h || fl.time < o.burnUntil || statusOn(o, 'wet')) return;
      const q = heroPos(o);
      if (Math.hypot(p.x - q.x, p.y - q.y) <= R) { o.burnUntil = fl.time + (dur || 3); o.burnBy = by; floatHero(o, L('Pożoga!', 'Wildfire!'), '#ff9a3c', 13, -0.6); fl.stats.wildfire = (fl.stats.wildfire || 0) + 1; }
    });
    return true;
  }
  // Mechanizm samobójczy: the trap being taken apart fires in the face of whoever is doing it.
  function rigged(it) {
    if (!mods.suicideMech || Math.random() >= mods.suicideMech) return false;
    it.cd = 0; it.jamUntil = 0;
    floatTile(it.x, it.y, L('Samozniszczenie!', 'Self-destruct!'), '#ff9a3c', 14, -0.9);
    fl.stats.rigged = (fl.stats.rigged || 0) + 1;
    fire(it, 1);
    return true;
  }
  // Wabik: taking it apart rings the alarm and every ready trap in its room goes off at once.
  // 0.37.0: whoever took the bait also locked the other traps of the room: none can be disarmed till the end of the wave,
  // unless the decoy is smashed. Under the axe it only rings (lock = false).
  const decoyLocked = r => { for (const o of fl.items.values()) if (o.type === 'decoy' && o.locks && !o.broken && roomOf(o.x, o.y) === r) return true; return false; };
  const disarmLocked = it => it.type !== 'decoy' && decoyLocked(slotRoom(it.type, it.x, it.y));
  function decoyAlarm(it, by, lock) {
    if (!it || it.type !== 'decoy' || it.alarmed) return;
    it.alarmed = true; it.disabled = true; it.locks = !!lock; fl.threatDirty = true;
    const r = roomOf(it.x, it.y); let n = 0;
    floatTile(it.x, it.y, 'Alarm!', '#ff9a3c', 17, -1); shake = Math.max(shake, 0.18);
    if (lock) floatTile(it.x, it.y, L('Pułapki zablokowane', 'Traps locked'), '#ffd27a', 13, -0.4);
    fl.items.forEach(o => { if (TRAPS[o.type] && slotRoom(o.type, o.x, o.y) === r && !o.disabled && o.cd <= 0 && fire(o, 1)) n++; });
    fl.stats.alarms = (fl.stats.alarms || 0) + 1; tl('al', it.x, it.y, n);
    const w = by && !by.dead ? by : alive().find(h => h.room === r); sawItem(it, w ? [w] : null, ['decoy']); if (w) { sayNow(['decoy'], () => say(w, pick(SAY.bDecoy), 4)); }
  }
  // 1.05: while a trap fires, the wounds and the fright it causes are remembered by each hero (what he will tell in the tavern)
  function fire(it, pw, opt) { const prev = fl.firing, nb = nemBefore(it); fl.firing = it; try { const r = sayNow(itemTags(it, true), () => fireRaw(it, pw, opt)); if (r && nb) nemMissed(it, nb); return r; } finally { fl.firing = prev; } }   // 1.17.1: what went off is the thing of the moment; 1.23: a trap a Nemezis knew misses him
  function feltBy(h, v) { const it = fl && fl.firing; if (!it || !h.felt || !(v > 0)) return; const k = key(it.x, it.y); h.felt.set(k, (h.felt.get(k) || 0) + v); }
  function fireRaw(it, pw, opt) {
    if(it.muted38===run.wave)return;
    pw = pw || 1; opt = opt || {};
    if (!fl || fl.phase !== 'raid' || !ACTIVE[it.type] || it.disabled || (it.cd > 0 && !opt.echo) || it.jamUntil > fl.time || (MONSTERS[it.type] && it.hp <= 0)) return false;
    // Neither decoys nor echoes can drop a return gate before the carrier has passed.
    const carrier = it.type === 'returngate' && ydReturnTarget(it, opt.lock);
    if (it.type === 'returngate' && !carrier) return false;
    const basePw = pw, boost = trapBoost(it), s0 = fl.prov || 0, k0 = fl.stats.kills;   // 1.16.1: s0 counts what this firing is worth (fl.score only moves when a chain is cashed in, so a card nearly always said 0)
    if (calmReady(it) && !opt.echo) floatTile(it.x, it.y, L('Cisza przed burzą ×', 'Calm before the storm ×') + fmt2(1 + mods.calmStorm).replace(/[.,]00$/, ''), '#ffd27a', 13, -1.4);
    pw *= boost * ydAlarmPower(it) * lvlPow(it) * kindPow(it) * mods.pactPower * skullK(it) * famK(it.type) * omenPow(it);   // upgrade level, 1.15: its komnata, and Krwawa umowa; 1.18: Mur z czaszek; 1.26: Runa rodu, omen
    pw *= ydDbCast(it,opt) * ydDhCast(it,opt) * ydDnCast(it,opt);
    if (TRAPS[it.type]) fl.fireN = (fl.fireN || 0) + 1;
    if (it.quick && !opt.echo) { it.quick = false; pw *= 1.5; floatTile(it.x, it.y, L('Szybki montaż ×1,5', 'Quick Assembly ×1.5'), '#ffd27a', 13, -1.2); }   // 1.18 Szybki montaż: built during the wave, its first shot +50%
    if (TRAPS[it.type]) it.lastFire = fl.time;
    // Echo mechanizmów: every k-th trap firing goes off a second time a moment later
    if (mods.echoFire && TRAPS[it.type] && it.type !== 'returngate' && !opt.echo && !opt.choir) {
      fl.trapFires = (fl.trapFires || 0) + 1;
      if (fl.trapFires % Math.max(2, 6 - mods.echoFire) === 0 && it.type !== 'powder') (fl.echoQ = fl.echoQ || []).push({ it, at: fl.time + 0.4, pw: basePw });
    }
    if (mods.heartEcho && TRAPS[it.type] && !opt.echo && !opt.choir && it.type !== 'powder' && it.type !== 'returngate' && fl.heartEchoW !== run.wave && heartFedNow()) { fl.heartEchoW = run.wave; (fl.echoQ = fl.echoQ || []).push({ it, at: fl.time + 0.4, pw: basePw }); floatTile(it.x, it.y, L('Echo Gloomhearta!', "Gloomheart's Echo!"), '#ff9aa4', 14, -1.3); }   // 1.26
    const chorus = [];
    // combo: a different trap within the window (on the combo clock, which waits while the party walks through empty rooms)
    if (fl.cclock - fl.lastTrapC < (fl.comboWinNow || S.comboWin)) { if ((fl.lastTrapType !== it.type || isRt(slotRoom(it.type, it.x, it.y), 'gears') || mods.sharedMech) && fl.combo < 7) { fl.combo++; comboOrbs(it.x, it.y); } }   // 1.10: in Zębatki the same trap again counts too   // only a different type builds combo (1.10: its orbs fly to the Combo box)
    else { if (fl.chain && fl.chain.trap) payChain(); fl.combo = 1; comboReset(); }   // 1.01: the old chain is cashed in before a new one starts
    const dcFire = ydDcFire(it); pw *= dcFire.power;
    fl.lastTrapAt = fl.time; fl.lastTrapC = fl.cclock; fl.lastTrapType = it.type; fl.lastTrapRoom = slotRoom(it.type, it.x, it.y);
    fl.comboWinNow = (S.comboWin + mods.rhythm + dcFire.time) * (isRt(slotRoom(it.type, it.x, it.y), 'grotto') ? 1.5 : 1);   // Grota: the echo holds the combo longer; 1.18 Rytm lochu +1 s a copy
    bt(it.type).fires++;
    fl.stats.maxCombo = Math.max(fl.stats.maxCombo, fl.combo);
    // 1.12 (author: combo should also make the traps hit and scare harder, so fewer, well grouped traps pay): the combo step
    // adds COMBO_POW to the power of a trap's wounds and scares (x1,72 at combo 7; scare traps had x1,25 a step since v14,
    // wounding ones nothing). comboMult stays the Esencja multiplier shown over the trap.
    const comboMult = 1 + 0.25 * (fl.combo - 1), cpow = 1 + COMBO_POW * (fl.combo - 1), D = S.dmg;
    run.fires++;
    fl.heroes.forEach(h => {
      if (h.item !== it || h.state !== 'disarm') return;
      h.state = 'walk'; h.item = null; h.needPlan = true; say(h, pick(CURSED[it.type] ? SAY.blessHit : SAY.disarmHit), 3, null, 'loud');   // 1.17: a priest's broken prayer
      // 1.13.4: he keeps trying the trap he chose (disarmJob), but not forever: the 2nd time it goes off in his face he leaves it
      const hm = h.disarmHits || (h.disarmHits = new Map()), n = (hm.get(it) || 0) + 1; hm.set(it, n);
      if (n >= 2) { h.disarmT = null; fl.stats.disarmQuit = (fl.stats.disarmQuit || 0) + 1; }
    });
    const area = areaOf(it), keys = new Set(area.map(t => key(t[0], t[1])));
    let list = heroesOn(keys);
    if (opt.lock && opt.lock.length) list = [...new Set(list.concat(opt.lock.filter(h => !h.dead && !h.fled && !h.gone && !h.fleeing)))];   // 1.09: a check's targets stay its targets
    if (carrier) list = [carrier];
    fl.surprise = TRAPS[it.type] && !it.detected;
    sawItem(it, list);   // 1.17.1: whoever sees it go off (or gets it) remembers it
    if (TRAPS[it.type]) hearFar(it, list);   // 1.17: heard from another room
    if (TRAPS[it.type]) {
      const rooms = new Set(area.map(t => roomOf(t[0], t[1])));
      const witnesses = alive().filter(h => rooms.has(h.room) && !(fl.time < (h.blindUntil || -1)));   // 1.26.1: blinded (Para, Łzawiące wyziewy) see nothing, learn nothing
      if (witnesses.length) {
        if (!it.detected) say(list[0] || witnesses[0], pickS(SAY.trap[it.type] || SAY.trapGeneric), 3, 1.4, 'loud');   // 1.10: a shout, over anyone
        const p = Math.max(...witnesses.map(h => h.R.learn));
        if (isRt(slotRoom(it.type, it.x, it.y), 'hush')) { if (!it.detected) fl.stats.hushUnlearned = (fl.stats.hushUnlearned || 0) + 1; }   // 1.10: Głusza: nobody can call out what he saw
        else if (Math.random() < p) learnTrap(it, 'seen', null);
        else if (!it.detected) { fl.stats.notLearned++; say(witnesses[0], pick(SAY.noLearn), 2); }
      }
      if (it.detected) fl.threatDirty = true;
      // two traps on the party within a couple of seconds = an ambush: they stop and their nerves fray
      const P = fl.party;
      const Lh = leader();   // 1.17: only traps on the leader's group make an ambush
      if (list.some(h => Lh && (h === Lh || canSee(h, Lh) || canHear(h, Lh)))) { if (fl.time - P.ambushT < 3) P.ambushN++; else P.ambushN = 1; P.ambushT = fl.time; }
    }
    const cdBase = cdOf(it.type) * (isRt(slotRoom(it.type, it.x, it.y), 'gears') ? 0.75 : 1) * (inB('rune', slotRoom(it.type, it.x, it.y)) ? 0.9 : 1) * ydNcCd(it) * ydDnCd(it);   // 1.10: Zębatki; 1.26: Runa -10%
    let hit = 0;
    switch (it.type) {
      case 'spikes':
        it.cd = cdBase; it.anim = 0.45;
        list.forEach(h => {
          damage(h, 35 * D * mods.spikeDmg * (1 + 0.04 * (run.stacks.hunger || 0) * mods.hunger) * pw, it, cpow); hit++;
          if (t3(it) && !h.dead) { setStatus(h, 'bleed', 7, 'spikes'); floatHero(h, L('Krwawi', 'Bleeding'), '#ff6b6b', 12, -0.4); }   // Krwawienie (1.26: a status of its own)
          if (t3B(it) && !h.dead && setStatus(h, 'root', 1, 'spikes')) floatHero(h, L('Zadziory!', 'Barbs!'), '#e2c98f', 12, -0.7);   // 1.26 B: Zadziory
          if (mods.doubleEdge && !h.dead && (rooted(h) || fl.time < h.slowUntil)) { damage(h, 35 * D * mods.spikeDmg * pw * mods.doubleEdge, it, cpow); floatHero(h, L('Drugi cios!', 'Second hit!'), '#ffd27a', 12, -0.9); fl.stats.doubleEdge = (fl.stats.doubleEdge || 0) + 1; }   // 1.26 Podwójne ostrze
          stripGear(h, it);   // 1.18
        });
        break;
      case 'web': {
        it.cd = cdBase;
        const dur = 3 * mods.webDur * pw;
        fl.zones.push({ keys, tiles: area, until: fl.time + dur, src: it });
        list.forEach(h => {
          h.slowUntil = Math.max(h.slowUntil, fl.time + dur); ydWebbed(h, dur);
          if (t3(it)) h.acidWebUntil = Math.max(h.acidWebUntil || -1, fl.time + dur);   // Kwaśna sieć
          if (t3B(it)) h.noItemUntil = fl.time + 4;   // 1.26 B: Kokon
          const pts = addPts(GZ.web * depthMult(h.room) * loneMult(h), 'dmgPts', h); bt('web').pts += pts;
          floatHero(h, '+' + fmtE(pts) + L(' sieć', ' web'), '#ff7a86', 14); addFear(h, 6, 'web'); hit++;
        });
        break;
      }
      case 'trapdoor':
        it.cd = cdBase; it.anim = 0.6;
        list.filter(h => !tdSafe(h, it)).forEach(h => { damage(h, 20 * D * mods.fallDmg * pw * (t3B(it) ? 3 : 1), it, cpow); if (t3B(it) && !h.dead) setStatus(h, 'bleed', 4, 'trapdoor'); if (!h.dead) fall(h, pw, it); hit++; });   // 1.26 B: Kolce na dnie
        break;
      case 'cage':
        it.cd = cdBase; it.anim = 0.4;
        list.filter(h => !caged(h)).slice(0, 1).forEach(h => { cageHero(h, it, 6 * mods.cageTime * Math.max(1, pw), t3(it) ? 2 : 1); addFear(h, 30 * pw * cpow, 'cage'); const pts = addPts(GZ.cage * 2 * depthMult(h.room), 'dmgPts', h); bt('cage').pts += pts; floatHero(h, '+' + fmtE(pts) + L(' klatka', ' cage'), '#ff7a86', 14); hit++; });
        break;
      case 'arrows':
        it.cd = cdBase;
        wallDirs(it.x, it.y).forEach(d => {
          let k = 1; while (walkable(it.x + d[0] * k, it.y + d[1] * k)) k++;
          if (k > 1) fxLine(it.x + 0.5, it.y + 0.5, it.x + d[0] * (k - 1) + 0.5, it.y + d[1] * (k - 1) + 0.5, 0.28, '235,225,200');
        });
        list.forEach(h => { damage(h, 25 * D * pw * (t3(it) ? 1.3 : 1), it, cpow); if (mods.arrowBurn && !h.dead) ignite(h, 'arrows'); if (t3B(it) && !h.dead) setStatus(h, 'poison', 1, 'arrows'); stripGear(h, it); hit++; });   // 1.26 B: Zatrute groty   // level 3: piercing (trapMult, talismans); 1.18: Zdarte pancerze
        break;
      case 'fire':
        it.cd = cdBase;
        fxTiles(area, '255,140,50', 0.5);
        list.forEach(h => { damage(h, 20 * D * mods.fireDmg * pw, it, cpow); if (!h.dead) setStatus(h, 'burn', t3(it) ? 6 : 3, 'fire'); hit++; });   // level 3: Napalm
        if (t3B(it)) fireWall(it);   // 1.26 B: Ściana ognia
        break;
      case 'portrait':
        it.cd = cdBase; it.anim = 0.8;
        fxTiles(area, '170,120,255', 0.5);
        list.forEach(h => { addFear(h, 20 * pw * mods.portraitFear * cpow, 'portrait'); if (t3B(it)) setStatus(h, 'marked', 8, 'portrait'); floatHero(h, t3B(it) ? L('Oczy śledzą!', 'The eyes follow!') : L('Groza!', 'Dread!'), '#c3b2ff', 14, -0.5); hit++; });   // 1.26 B
        if (list.length) say(list[0], pickS(SAY.trap.portrait), 3);
        if (mods.choir && !opt.choir) {   // Chór potępionych: the other ready portraits in the room join in
          const r = slotRoom('portrait', it.x, it.y);
          fl.items.forEach(o => { if (o !== it && o.type === 'portrait' && !o.disabled && o.cd <= 0 && !(o.jamUntil > fl.time) && slotRoom('portrait', o.x, o.y) === r) chorus.push(o); });
        }
        break;
      // v15.1: the new things that only scare
      case 'eyes':
        it.cd = cdBase; it.anim = 0.7;
        fxTiles(area, '255,224,102', 0.3);
        list.forEach(h => { const lone = h.alone || h.lost, k = lone ? (t3(it) ? 3 : 2) : 1; addFear(h, 13 * k * pw * cpow, 'eyes'); if (t3B(it)) setStatus(h, 'slow', 2, 'eyes'); floatHero(h, lone ? L('Patrzą na mnie!', "They're watching!") : L('Groza!', 'Dread!'), '#c3b2ff', 13, -0.5); hit++; });
        break;
      case 'bones':
        it.cd = cdBase; it.anim = 0.5;
        fxTiles(area, '232,224,208', 0.3);
        list.forEach(h => { addFear(h, 16 * (h.rank === 0 ? (t3B(it) ? 2 : 1.5) : 1) * pw * cpow, t3B(it) ? 'rattle' : 'bones'); floatHero(h, L('Grzechot!', 'Rattle!'), '#e8e0d0', 13, -0.5); hit++; });   // 1.26 B: Grzechot (fobia hałasu)
        break;
      case 'mirror':
        it.cd = cdBase; it.anim = 0.8;
        fxTiles(area, '190,220,255', 0.4);
        list.forEach(h => { const k = 1 + 1.5 * clamp(h.fear / h.courage, 0, 1); addFear(h, 14 * k * pw * cpow, 'mirror'); if (t3B(it)) h.reflectUntil = fl.time + 8; floatHero(h, k >= 1.75 ? L('Odbicie!', 'Reflection!') : L('Groza!', 'Dread!'), '#bfe0ff', 13, -0.5); hit++; });
        if (list.length) say(list[0], pickS(SAY.trap.mirror), 3);
        break;
      case 'creak':
        it.cd = cdBase; it.anim = 0.7;
        list.forEach(h => { const close = Math.abs(h.tx - it.x) + Math.abs(h.ty - it.y) <= 1; addFear(h, (close ? 27 : 13) * pw * cpow, 'creak'); if (close && t3(it)) h.slowUntil = Math.max(h.slowUntil, fl.time + 2); hit++; });
        if (t3B(it)) { const nb = nbrRooms(slotRoom('creak', it.x, it.y)); alive().forEach(h => { if (nb.includes(h.room) && !list.includes(h)) addFear(h, 7.5 * pw, 'creak'); }); }   // 1.26 B: Skrzyp nocy
        floatTile(it.x, it.y, L('Skrzyp!', 'Creak!'), '#d9c9a8', 14, -0.6);
        break;
      case 'coffin': {
        it.cd = cdBase; it.anim = 1;
        const crypt = isRt(roomOf(it.x, it.y), 'crypt') ? 1.5 : 1;
        let near = null, bd = 99; list.forEach(h => { const dd = Math.hypot(h.tx - it.x, h.ty - it.y); if (dd < bd) { bd = dd; near = h; } });
        list.forEach(h => { const main = h === near; addFear(h, (main ? 44 * (t3(it) ? 1.5 : 1) : 18) * crypt * pw * cpow, 'coffin'); if (main && t3(it)) h.slowUntil = Math.max(h.slowUntil, fl.time + 3); hit++; });
        if (near) floatHero(near, L('Trumna!', 'Coffin!'), '#c3b2ff', 15, -0.6);
        if (near && t3B(it)) setStatus(near, 'root', 2, 'coffin');   // 1.26 B: Wieko
        shake = Math.max(shake, 0.08);
        break;
      }
      case 'musicbox': {
        it.cd = cdBase; it.anim = 0.6;
        const dur = t3(it) ? 8 : 4, r = roomOf(it.x, it.y);
        it.playUntil = fl.time + dur;
        list.forEach(h => { addFear(h, 12 * pw * cpow, 'musicbox'); h.lullUntil = fl.time + dur; h.lullK = 7 * pw; h.lullRoom = r; hit++; });   // 1.26: 6 -> 12, 5 -> 7
        if (list.length) say(list[0], pick(SAY.lull), 3);
        if (t3B(it)) list.forEach(h => { if (h.hp < 0.6 * h.max && !h.napped && !caged(h) && !exiting(h) && !panicking(h) && fl.time >= h.burnUntil) { h.napped = true; h.dream = true; h.napUntil = fl.time + 3; h.restAt = fl.time; h.dreamSaid = false; h.state = 'rest'; h.path = []; h.intent = 'nap'; fl.stats.lullNaps = (fl.stats.lullNaps || 0) + 1; floatHero(h, L('Zasypia', 'Dozes off'), '#e6d2ff', 12, -0.8); } });   // 1.26 B: Usypianka
        floatTile(it.x, it.y, L('♪ Kołysanka', '♪ Lullaby'), '#e6d2ff', 14, -0.6);
        break;
      }
      case 'alarmplate': {
        it.cd = cdBase; it.anim = .8;
        const h = list.find(o => o.crystal) || list[0];
        if (h) {
          if (t3B(it)) setStatus(h, 'marked', 6, 'alarmplate');
          ydSignalIntruder(it, h, roomOf(it.x, it.y), t3(it) ? 2 : 1);
          addFear(h, 40 * pw * cpow, 'alarmplate'); setStatus(h, 'slow', 2.5 * lvlDur(it), 'alarmplate'); hit++;
          alive().forEach(o => { if (o !== h && o.room === h.room) { addFear(o, 15 * pw * cpow, 'alarmplate'); setStatus(o, 'slow', 1.5 * lvlDur(it), 'alarmplate'); } });   // the noise reaches everyone in the room
        }
        break;
      }
      case 'returngate': {
        const isolated = ydCloseReturnGate(it, carrier, cdBase);
        damage(carrier, BASE_DMG.returngate * (isolated ? 2 : 1) * D * pw, it, cpow); if (!carrier.dead) addFear(carrier, 30 * pw * cpow, 'returngate'); hit++;
        break;
      }
      case 'gate': {
        // Prototype 1.01: shut for a fixed time (power crushes harder, it does not hold longer) and the cooldown starts when it
        // opens again, so there is always a gap. Level 3 (Żelazna krata) gives 2 more closings instead of endless ones.
        const shut = 6 * mods.gateDur;   // 1.26 (6.1): 4 -> 6 s
        it.cd = shut + cdBase;
        const d = fl.doors.get(key(it.x, it.y));
        d.closedUntil = fl.time + shut; d.wasClosed = true;
        it.uses = (it.uses || 0) + 1;
        if (it.uses >= mods.gateUses + (t3(it) ? 2 : 0)) { it.disabled = true; it.worn = true; fl.threatDirty = true; floatTile(it.x, it.y, L('Ostatnie zamknięcie', 'Final drop'), '#c9c2d8', 13, -0.6); }
        fl.heroes.forEach(h => { if (!h.dead && !h.fled && h.nx === it.x && h.ny === it.y && h.prog < 0.5) { h.nx = null; h.ny = null; h.prog = 0; } });
        list.forEach(h => { damage(h, 60 * D * mods.gateCrush * pw * (t3B(it) ? 2 : 1), it, cpow); hit++; });   // 1.26 B: Gilotyna
        gateSplit(it, shut);   // 1.26 Rozdzielenie
        const near = alive().find(h => Math.abs(h.tx - it.x) + Math.abs(h.ty - it.y) <= 2);
        if (near) { say(near, pick(SAY.gateBlocked), 3, null, 'loud'); alive().forEach(o => { if (Math.abs(o.tx - it.x) + Math.abs(o.ty - it.y) <= 2) addFear(o, 16 * pw * cpow, 'gate'); }); }
        replanAll();
        shake = Math.max(shake, 0.12);
        break;
      }
      case 'powder': {
        // The keg burns out and the furniture stays. There are two kegs a wave, 15 s apart, and new ones the next wave (startBuild
        // clears "worn"). Beczki z kuźni: a third one in a Kuźnia.
        it.uses = (it.uses || 0) + 1;
        if (it.uses < (mods.restock && inKind(it) ? 3 : 2)) { it.cd = 15; floatTile(it.x, it.y, L('Nowa beczka', 'A new keg'), '#ffd27a', 13, -1.1); }
        else { it.disabled = true; it.worn = true; }
        fl.threatDirty = true;
        list.forEach(h => { damage(h, BASE_DMG.powder * D * pw, it, cpow); if (!h.dead) addFear(h, 35 * pw * cpow, 'powder'); if (t3(it) && !h.dead) setStatus(h, 'burn', 3, 'powder'); if (t3B(it) && !h.dead) setStatus(h, 'bleed', 3, 'powder'); hit++; });   // level 3: Ognisty proch; 1.26 B: Odłamki
        burst(it.x + 0.5, it.y + 0.5, '#ff9a3c', 26); burst(it.x + 0.5, it.y + 0.5, '#ffd27a', 12);
        particles.push({ ring: true, x: it.x + 0.5, y: it.y + 0.5, r: 0.3, maxR: mods.powderR + 0.5, life: 0.35, color: '#ffb35c' });
        shake = 0.35;
        replanAll();
        break;
      }
      case 'mimic':
        it.cd = cdBase; it.anim = 0.35;
        fxTiles(area, '216,67,79', 0.3);
        list.forEach(h => {
          damage(h, 40 * D * mods.mimicDmg * pw * (1 + 0.1 * Math.min(6, (it.belly || []).length)), it, cpow); hit++;   // 1.20: +10% for each item in its belly
          if (t3(it) && !h.dead && h.inv.length) {   // Pożeracz (1.20: the item goes into its belly, at most 6, kept between waves)
            const lost = h.inv.splice(rand(0, h.inv.length - 1), 1)[0]; floatHero(h, L('Pożarte: ', 'Eaten: ') + HITEMS[lost.type].name, '#d8434f', 12, -0.6);
            (it.belly || (it.belly = [])).push(Object.assign({}, lost, { cdUntil: 0 })); if (it.belly.length > 6) it.belly.shift(); fl.stats.mimicAte = (fl.stats.mimicAte || 0) + 1;
          }
        });
        break;
      case 'goblin': {
        it.cd = cdBase; it.anim = 0.3;
        const near = alive().filter(h => Math.max(Math.abs(h.tx - it.x), Math.abs(h.ty - it.y)) <= 1);
        const tgt = near.find(h => h.foe === it) || near[0];
        const amb = !!tgt && hiddenAmbush(it);   // 1.18 Zasadzka w norze: the first blow from hiding hits twice as hard
        if (tgt) { damage(tgt, 35 * D * it.power * pw * (amb ? 2 : 1), actSrc(it.type), cpow); hit++; if (t3(it) && !tgt.dead) tgt.slowUntil = Math.max(tgt.slowUntil, fl.time + 1.5); }   // Podcięcie
        if (amb) showAmbush(it);
        break;
      }
      case 'archer':
        it.cd = cdBase;
        list.forEach(h => { const p = heroPos(h); fxLine(it.x + 0.5, it.y + 0.5, p.x, p.y, 0.25); damage(h, 22 * D * it.power * pw, actSrc(it.type), cpow); if (t3(it) && !h.dead) setStatus(h, 'burn', 3, 'archer'); if (t3B(it) && !h.dead) setStatus(h, 'poison', 1, 'archer'); hit++; });
        break;
      case 'spider':
        it.cd = cdBase; it.anim = 0.35;
        const hold = mods.spiderNest ? 2 : 0;   // 1.18 Pajęcze gniazdo: a spider's web holds 2 s longer
        fl.zones.push({ keys, tiles: area, until: fl.time + 4 * pw + hold, src: it });
        fxTiles(area, '220,230,255', 0.35);
        list.forEach(h => { h.slowUntil = Math.max(h.slowUntil, fl.time + 4 * pw + hold); ydWebbed(h, 4 * pw + hold); damage(h, ydFrenzy(it, h) * 30 * D * it.power * pw, actSrc(it.type), cpow); setStatus(h, 'poison', 1, 'spider'); if (t3B(it) && !h.dead) setStatus(h, 'root', 1.5, 'spider'); hit++; });   // 1.26: the bite poisons; B: Jad paraliżujący
        break;
      case 'ogre':
        it.cd = cdBase; it.anim = 0.35; shake = Math.max(shake, 0.2);
        fxTiles(area, '200,180,140', 0.35);
        list.forEach(h => { damage(h, 45 * D * it.power * pw, actSrc(it.type), cpow); if (t3(it) && !h.dead) addFear(h, 22 * pw, 'ogre'); hit++; });
        if (t3B(it)) { const h = list.find(h => !h.dead && !(h.hurledUntil > fl.time)); if (h) ogreThrow(it, h); }   // one hero a blow, and nobody twice in 10 s   // Grzmot; 1.26 B: Rzut
        break;
      case 'shaman': {
        it.cd = cdBase;
        const r = roomOf(it.x, it.y);
        fl.items.forEach(m => { if (MONSTERS[m.type] && m.hp > 0 && roomOf(m.x, m.y) === r) shamanHeal(it, m, 60 * pw); });   // 1.24 (C, addendum 2): counted, shown, a trace of Groza
        if (t3B(it)) alive().forEach(h => { if (h.room === r) { h.hexUntil = fl.time + 8; floatHero(h, L('Klątwa!', 'Cursed!'), '#b48cff', 12, -0.7); } });   // 1.26 B: Klątwa
        fxTiles(area, '120,220,130', 0.4);
        floatTile(it.x, it.y, L('Potwory leczone', 'Monsters healed'), '#8be38f', 13, -0.6);
        hit = -1;
        break;
      }
      case 'ghost':
        it.cd = cdBase; it.anim = 0.6;
        fxTiles(area, '200,210,255', 0.4);
        list.forEach(h => { addFear(h, 50 * pw * mods.ghostAura * galleryK(it) * cpow, 'ghost'); damage(h, 5 * D * pw, actSrc(it.type), cpow); douseLantern(h, it); hit++; });   // 1.20: douseLantern
        floatTile(it.x, it.y, L('Wrzask!', 'Shriek!'), '#dfe6ff', 15, -0.6);
        break;
      case 'shade': {   // a whisper: the one it follows hears it best (the lonely twice as well)
        it.cd = cdBase; it.anim = 0.6;
        let tgt = null, bs = -1e9;
        list.forEach(h => { const p = heroPos(h), sc = (h.alone || h.lost ? 100 : 0) - Math.hypot(p.x - it.gx, p.y - it.gy); if (sc > bs) { bs = sc; tgt = h; } });
        list.forEach(h => { addFear(h, (h === tgt ? 40 : 10) * (h.alone || h.lost ? 2 : 1) * pw * cpow, 'shade'); douseLantern(h, it); hit++; });   // 1.20: douseLantern
        if (tgt) {
          floatHero(tgt, L('Szept...', 'Whisper...'), '#9a8fb8', 14, -0.6); say(tgt, pick(SAY.shade), 3, null, 'loud');
          if (t3B(it) && !tgt.whispered) { tgt.whispered = true; tgt.courage *= 0.85; floatHero(tgt, L('Odwaga -15%', 'Courage -15%'), '#9a8fb8', 12, -1.1); }   // 1.26 B: Szept
          if (t3(it) && tgt.alone && !tgt.lost && leader() !== tgt) getLost(tgt, 'shade');   // Pożeracz światła
        }
        break;
      }
      case 'bats': {   // the swarm: bites, scares and sends them running blind
        it.cd = cdBase; it.anim = 0.5;
        fxTiles(area, '70,56,84', 0.3);
        const L = leader();
        list.forEach(h => {
          addFear(h, 20 * pw * cpow, 'bats'); const hp0 = h.hp; damage(h, 6 * D * pw, actSrc(it.type), cpow); douseLantern(h, it); hit++;   // 1.20: douseLantern
          if (t3B(it)) { const got = Math.max(0, hp0 - h.hp); fl.items.forEach(m => { if (MONSTERS[m.type] && m.hp > 0 && m !== it && roomOf(m.x, m.y) === roomOf(it.x, it.y)) m.hp = Math.min(m.max, m.hp + got); }); }   // 1.26 B: Wampiry
          if (!h.dead && !h.fleeing && !h.crystal && !caged(h) && h !== L && Math.random() < (h.rank === 0 ? 0.6 : 0.35) * (t3(it) ? 1.3 : 1)) {
            h.panicUntil = fl.time + 2.5; h.needPlan = true; fl.stats.batScatter = (fl.stats.batScatter || 0) + 1;
            floatHero(h, LL(h.female ? 'Spłoszona!' : 'Spłoszony!', 'Spooked!'), '#c9c0d8', 13, -0.8); say(h, pick(SAY.batScatter), 2, null, 'loud');
            // 1.18 Spłoszeni w mrok: from a Gniazdo nietoperzy he runs blind and may lose the party (40%, a rookie 60%, +20% a copy)
            if (mods.batscatter && inKind(it) && !h.lost && Math.random() < Math.min(1, (h.rank === 0 ? 0.6 : 0.4) + 0.2 * (mods.batscatter - 1))) { getLost(h, 'bats'); fl.stats.batLost = (fl.stats.batLost || 0) + 1; }
          }
        });
        break;
      }
      // ===== 1.26 (plan 8): the new traps =====
      case 'pendulum':
        it.cd = cdBase; it.anim = 0.5;
        fxTiles(area, '210,220,235', 0.3);
        list.forEach(h => { damage(h, 32 * D * pw, it, cpow); if (t3B(it) && !h.dead && (combatMode() === 'classic' ? basePw >= mods.critPw - 1e-6 : statusOn(h, 'slow') || rooted(h))) setStatus(h, 'bleed', 4, 'pendulum'); hit++; });   // B: Ścięcie
        if (t3(it) && !opt.echo) (fl.echoQ = fl.echoQ || []).push({ it, at: fl.time + 0.6, pw: basePw * 0.5 });   // A: Podwójne
        break;
      case 'snare':
        it.cd = cdBase; it.anim = 0.4;
        list.slice(0, 1).forEach(h => {
          damage(h, 25 * D * pw, it, cpow); if (h.dead) return;
          if (setStatus(h, 'root', (basePw < 1 ? 3.5 : 5) * lvlDur(it), 'snare')) floatHero(h, L('Wnyki!', 'Snared!'), '#e2c98f', 13, -0.6);
          if (t3(it)) setStatus(h, 'bleed', 3, 'snare');   // A: Zębate
          if (t3B(it)) { const o = alive().filter(q => q !== h && !q.gone).sort((a, b) => hdist(a, h) - hdist(b, h))[0]; if (o && hdist(o, h) <= 3 && setStatus(o, 'root', 2, 'snare')) floatHero(o, L('Łańcuch!', 'Chain!'), '#e2c98f', 12, -0.6); }   // B: Łańcuch
          if (!h.snareSaid) { h.snareSaid = true; say(h, pick(SAY.snare), 4, null, 'loud'); }
          hit++;
        });
        break;
      case 'miasma': {
        it.cd = cdBase; it.anim = 0.5;
        const dur = t3(it) ? 8 : 5;
        (fl.clouds || (fl.clouds = [])).push({ keys, tiles: area, until: fl.time + dur, src: it, kind: 'miasma', tear: t3B(it), seen: new Set(list.map(h => h.id)) });   // 1.26.1: the ones caught now are already in it
        list.forEach(h => { h.cloudT = 0; });
        fxTiles(area, '150,200,90', 0.6);
        list.forEach(h => { ydCloudPoison(h, it); addFear(h, 10 * pw * cpow, 'miasma'); hit++; });
        break;
      }
      case 'oilslick':
        it.cd = cdBase; it.anim = 0.4;
        fxTiles(area, '200,170,80', 0.5);
        list.forEach(h => {
          if (setStatus(h, 'oiled', 8 * lvlDur(it), 'oilslick')) {
            h.oilA = t3(it); h.oilSlipK = t3B(it) ? 0.5 : 0.25;
            floatHero(h, L(h.female ? 'Oblana' : 'Oblany', 'Oiled'), '#d6b25a', 12, -0.6);
          } else if (statusOn(h, 'wet')) floatHero(h, L('Olej spływa', 'Oil washed off'), '#9fd6ff', 12, -0.6);
          setStatus(h, 'slow', 2.5 * lvlDur(it), 'oilslick'); addFear(h, 6 * pw * cpow, 'oilslick'); hit++;
        });
        break;
      case 'bolt': {
        it.cd = cdBase; it.anim = 0.4;
        it.boltN = (it.boltN || 0) + 1;
        const tgt = list.slice().sort((a, b) => Math.hypot(a.tx - it.x, a.ty - it.y) - Math.hypot(b.tx - it.x, b.ty - it.y))[0];
        if (tgt) {
          fxLine(it.x + 0.5, it.y + 0.5, heroPos(tgt).x, heroPos(tgt).y, 0.3, '170,215,255');
          const struck = new Set([tgt]);
          damage(tgt, 22 * D * pw, it, cpow, struck);
          if (t3B(it) && it.boltN % 3 === 0 && !tgt.dead) { tgt.stunUntil = Math.max(tgt.stunUntil || -1, fl.time + 2); floatHero(tgt, L(tgt.female ? 'Ogłuszona!' : 'Ogłuszony!', 'Stunned!'), '#9fd6ff', 12, -0.7); }   // B: Przeciążenie
          // Prioritize natural conductors before Storm rolls for dry targets.
          const nearby = alive().filter(o => o.room === tgt.room && o !== tgt);
          const jump = (o, k) => {
            struck.add(o);
            fxLine(heroPos(tgt).x, heroPos(tgt).y, heroPos(o).x, heroPos(o).y, 0.25, '170,215,255');
            damage(o, 22 * D * pw * k, it, cpow, struck);
          };
          for (const o of nearby) if (!struck.has(o) && statusOn(o, 'wet')) jump(o, 1);
          if (t3(it)) {
            let extra = 0;
            for (const o of nearby) if (!struck.has(o) && !o.dead && Math.random() < 0.5) {
              jump(o, 0.6);
              if (++extra === 2) break;
            }
          }
          hit += struck.size;
        }
        break;
      }
      case 'flood': {
        it.cd = cdBase; it.anim = 0.6;
        fxTiles(area, '90,150,230', 0.6);
        list.forEach(h => {
          setStatus(h, 'wet', 8 * lvlDur(it), 'flood'); setStatus(h, 'slow', 2 * lvlDur(it), 'flood'); addFear(h, 6 * pw * cpow, 'flood'); hit++;
          if (t3B(it)) h.icyUntil = h.wetUntil;   // B: Lodowata woda
        });
        if (t3(it)) fl.zones.push({ keys, tiles: area, until: fl.time + 12, src: it });   // A: Topiel (the room slows while they are in it)
        break;
      }
      case 'bell': {
        it.cd = cdBase; it.anim = 0.8;
        list.forEach(h => { addFear(h, 22 * pw * cpow, 'bell'); hit++; });
        if (t3B(it)) fl.items.forEach(m => { if (MONSTERS[m.type] && m.hp > 0) m.hp = Math.min(m.max, m.hp + 0.2 * m.max); });   // B: Namaszczenie
        floatTile(it.x, it.y, L('Bim... bom...', 'Ding... dong...'), '#c9d4b0', 14, -0.8);
        break;
      }
      case 'falsedoor': {
        it.cd = cdBase; it.anim = 0.5;
        const h = list.find(q => !(q.fooled && q.fooled.has(it)) && !(q.type === 'mage' && q.lvl >= 8) && !q.boss);
        if (h) {
          (h.fooled || (h.fooled = new Set())).add(it); hit++;
          addFear(h, 28 * pw * cpow, 'falsedoor');
          if (t3B(it) && h.ldx != null && (h.ldx || h.ldy)) {   // B: Pętla: back the way he came
            for (let k = 3; k >= 1; k--) { const tx = h.tx - h.ldx * k, ty = h.ty - h.ldy * k; if (walkable(tx, ty) && !heroBlock(h, tx, ty)) { h.x = h.tx = tx; h.y = h.ty = ty; h.nx = null; h.ny = null; h.prog = 0; h.path = []; visitGuardRoom(h, roomOf(tx, ty)); h.needPlan = true; break; } }
            floatHero(h, L('Pętla!', 'Loop!'), '#ecc65e', 13, -0.8);
          } else if (h !== leader() || !alive().some(o => o !== h)) { getLost(h, 'falsedoor'); h.fdLostUntil = fl.time + (t3(it) ? 18 : 12); floatHero(h, L('Zły skręt!', 'Wrong turn!'), '#ecc65e', 13, -0.8); }
          else { h.fdLostUntil = 0; floatHero(h, L('Zły skręt!', 'Wrong turn!'), '#ecc65e', 13, -0.8); h.needPlan = true; fl.party.detour = null; }
        }
        break;
      }
      case 'tar': {
        it.cd = cdBase; it.anim = 0.6;
        const h = list.slice().sort((a, b) => (Math.abs(a.tx - it.x) + Math.abs(a.ty - it.y)) - (Math.abs(b.tx - it.x) + Math.abs(b.ty - it.y)))[0];
        if (h) {
          damage(h, 25 * D * pw, it, cpow); hit++;
          if (!h.dead) { setStatus(h, 'oiled', 8 * lvlDur(it), 'tar'); setStatus(h, 'slow', t3B(it) ? 6 : 3 * lvlDur(it), 'tar'); if (t3(it)) setStatus(h, 'burn', 4, 'tar'); floatHero(h, L('Smoła!', 'Tar!'), '#6a4a2a', 13, -0.6); }
        }
        break;
      }
      // ===== 1.26 (plan 9): the new monsters' skill checks =====
      case 'skeleton': {
        it.cd = cdBase; it.anim = 0.3;
        const near = alive().filter(h => Math.max(Math.abs(h.tx - it.x), Math.abs(h.ty - it.y)) <= 1), tgt = near.find(h => h.foe === it) || near[0];
        if (tgt) { damage(tgt, 20 * D * it.power * pw, actSrc(it.type), cpow); hit++; }
        break;
      }
      case 'zombie': {
        it.cd = cdBase; it.anim = 0.4;
        const near = alive().filter(h => Math.max(Math.abs(h.tx - it.x), Math.abs(h.ty - it.y)) <= 1), tgt = near.find(h => h.foe === it) || near[0];
        if (tgt) { damage(tgt, 15 * D * it.power * pw, actSrc(it.type), cpow); if (!tgt.dead) setStatus(tgt, 'poison', 2, 'zombie'); hit++; }
        break;
      }
      case 'lich':
        it.cd = cdBase; it.anim = 0.5;
        fxTiles(area, '170,210,255', 0.4);
        list.forEach(h => { damage(h, 25 * D * it.power * pw, actSrc(it.type), cpow); if (!h.dead) setStatus(h, 'slow', 2, 'lich'); hit++; });
        break;
      case 'imp': {
        it.cd = cdBase; it.anim = 0.4;
        const tgt = list.filter(h => h.inv.length).sort(() => Math.random() - 0.5)[0] || list[0];
        if (tgt) {
          addFear(tgt, 20 * pw * cpow, 'imp'); hit++;
          for (let k = 0; k < (t3(it) ? 2 : 1) && tgt.inv.length; k++) impSteal(it, tgt);
          if (t3(it)) setStatus(tgt, 'marked', 8, 'imp');
        }
        break;
      }
      case 'bellkeeper':
      case 'tracker': {
        const bell = it.type === 'bellkeeper';
        it.cd = cdBase; it.anim = bell ? .65 : .4;
        const r = roomOf(it.x, it.y);
        const targets = list.filter(h => roomOf(h.tx, h.ty) === r && !h.dead && !h.gone);
        const tgt = targets.find(h => h.crystal) || targets.find(h => h.foe === it) || targets[0];
        if (tgt) {
          const p = heroPos(tgt);
          if (bell) {
            if (ydCanRing(it,tgt)) ydRaiseAlarm(r, tgt, 8, 1, it);
            it.ydRingUntil = fl.time + .7;
          }
          fxLine(it.x + .5, it.y + .5, p.x, p.y, .26, bell ? '211,176,99' : '191,157,120');
          if (!bell) ydCarrierContact(it, tgt);
          damage(tgt, (bell ? 9 : 18 * ydFrenzy(it, tgt)) * D * it.power * pw, actSrc(it.type), cpow);
          if (bell && !tgt.dead) addFear(tgt, 7 * pw * cpow, 'bellkeeper');
          if (!bell) ydTrackerBite(it, tgt);
          hit++;
        }
        break;
      }
      case 'hound': {
        it.cd = cdBase; it.anim = 0.4;
        const r = roomOf(it.x, it.y), tgt = alive().filter(h => h.room === r && !h.gone).sort((a, b) => b.fear / b.courage - a.fear / a.courage)[0];
        if (tgt) { const p = heroPos(tgt); fxLine(it.x + 0.5, it.y + 0.5, p.x, p.y, 0.25, '255,120,60'); damage(tgt, ydFrenzy(it, tgt) * 30 * D * it.power * pw * houndK(it, tgt), actSrc(it.type), cpow); if (t3B(it) && !tgt.dead) setStatus(tgt, 'burn', 3, 'hound'); hit++; }
        break;
      }
      case 'siren': {
        it.cd = cdBase; it.anim = 0.6;
        // Clergy still ward the room. A bard must actually sing in range
        // and can be interrupted or lured away before the song lands.
        const guard = alive().some(o => (o.type === 'priest' || o.type === 'paladin' && ydNcOath(o.room)) && o.room === roomOf(it.x, it.y));
        const tgt = list.filter(h => (h.type !== 'paladin' || !ydNcOath(h.room)) && !h.boss).sort((a, b) => a.courage - b.courage)[0];
        if (tgt && !guard) { if (setStatus(tgt, 'seduced', 4, it)) { hit++; floatHero(tgt, L('Zew...', 'The call...'), '#ff8ac8', 13, -0.7); say(tgt, pick(SAY.seduced), 3); if (t3(it)) tgt.courage *= 0.8; if (t3B(it)) { fl.party.morale = Math.max(0.15, fl.party.morale - 0.1); fl.stats.sirenQuarrel = (fl.stats.sirenQuarrel || 0) + 1; } } }
        else if (tgt && guard) floatTile(it.x, it.y, L('Zew przerwany', 'Call broken'), '#ff8ac8', 12, -0.7);
        break;
      }
      case 'demon':
        it.cd = cdBase; it.anim = 0.5; shake = Math.max(shake, 0.18);
        fxTiles(roomTilesNear(it.x, it.y, 99, roomOf(it.x, it.y)), '255,90,40', 0.5);
        alive().forEach(h => { if (h.room !== roomOf(it.x, it.y)) return; damage(h, 40 * D * it.power * pw * demonK(it), actSrc(it.type), cpow); if (!h.dead) setStatus(h, 'burn', 3, 'demon'); hit++; });
        break;
      case 'sapper': {
        it.cd = cdBase; it.anim = 0.4;
        const sets = (fl.caltrops || []).filter(c => c.by === it).length;
        if (sets < 9) {
          const near = []; list.forEach(h => DIRS8.forEach(d => { const tx = h.tx + d[0], ty = h.ty + d[1]; if (walkable(tx, ty) && !fl.items.has(key(tx, ty)) && !near.some(q => q[0] === tx && q[1] === ty)) near.push([tx, ty]); }));
          shuffle(near).slice(0, 3).forEach((t, k) => { (fl.caltrops || (fl.caltrops = [])).push({ x: t[0], y: t[1], by: it, bomb: t3(it) && k === 0 && !(fl.caltrops || []).some(c => c.by === it && c.bomb), pw }); });
          fxTiles(near.slice(0, 3), '200,200,180', 0.5); hit = near.length ? 1 : 0; floatTile(it.x, it.y, L('Kolczatki!', 'Caltrops!'), '#c9c2b8', 13, -0.7);
        }
        if (t3B(it) && !it.rewound) { const d = [...fl.items.values()].find(o => TRAPS[o.type] && o.disabled && !o.bent && slotRoom(o.type, o.x, o.y) === roomOf(it.x, it.y)); if (d) { it.rewound = true; d.disabled = false; d.cd = 0; fl.threatDirty = true; floatTile(d.x, d.y, L('Znów uzbrojona!', 'Rearmed!'), '#a7d060', 13, -0.8); } }   // B: Zwijacz
        break;
      }
      case 'warlord':
        it.cd = cdBase; it.anim = 0.4;
        fxTiles(roomTilesNear(it.x, it.y, 99, roomOf(it.x, it.y)), '170,210,90', 0.35);
        alive().forEach(h => { if (h.room !== roomOf(it.x, it.y)) return; damage(h, 30 * D * it.power * pw, actSrc(it.type), cpow); addFear(h, 15 * pw * cpow, 'warlord'); hit++; });
        break;
      case 'rats':
        it.cd = cdBase; it.anim = 0.4;
        fxTiles(roomTilesNear(it.x, it.y, 99, roomOf(it.x, it.y)), '120,100,80', 0.3);
        alive().forEach(h => { if (h.room !== roomOf(it.x, it.y)) return; damage(h, ydFrenzy(it, h) * 8 * D * it.power * pw * ratsK(it), actSrc(it.type), cpow); if (t3(it) && !h.dead) setStatus(h, 'infected', 1, 'rats'); if ((t3B(it) || it.nest) && !h.dead) setStatus(h, 'slow', 3.5, 'rats'); hit++; });   // B: they get under everyone's feet
        break;
      default: hit += ydNcFire(it, { list, pw, cpow, basePw, D, area, opt, cd: cdBase });   // new_play.js
    }
    ydNcAfterFire(it, area);
    fl.surprise = false;
    if (MONSTERS[it.type]) {
      const cue = it.type === 'archer' ? 'archery' : it.type === 'warlord' ? 'rally' :
        DRIFT[it.type] || it.type === 'shaman' || it.type === 'lich' || it.type === 'bellkeeper' ? 'cast' :
        it.type === 'sapper' ? 'repair' : 'strike';
      tacticalCue(it, cue, .56);
    }
    trapFx(it, area);   // 1.24 (B): the trap's own animation
    combatSound(it.type, combatMode() === 'classic' && basePw >= mods.critPw - 1e-6);
    // 1.18 Sprzężone tryby: a trap going off in Zębatki winds the other traps of that room on by 1 s a copy (not an echo or a choir, no loops)
    if (mods.gearlink && TRAPS[it.type] && !opt.echo && !opt.choir) {
      const gr = slotRoom(it.type, it.x, it.y);
      if (gr >= 0 && isRt(gr, 'gears')) fl.items.forEach(o => { if (o !== it && TRAPS[o.type] && o.cd > 0 && slotRoom(o.type, o.x, o.y) === gr) { o.cd = Math.max(0, o.cd - mods.gearlink); fl.stats.gearLinks = (fl.stats.gearLinks || 0) + 1; } });
    }
    if (TRAPS[it.type] && hit > 0 && mods.tempered) run.stacks.tempered = (run.stacks.tempered || 0) + hit;   // Zaprawione mechanizmy
    if (mods.overload && TRAPS[it.type] && it.type !== 'powder' && !opt.echo && fl.items.get(key(it.x, it.y)) === it && Math.random() < mods.overload) {   // Przeciążenie
      it.disabled = true; it.worn = true; fl.threatDirty = true; floatTile(it.x, it.y, L('Zepsuta!', 'Broken!'), '#a69bbb', 13, -1.1); fl.stats.broken = (fl.stats.broken || 0) + 1;
    }
    if (!opt.echo && !opt.choir && hit > 0) goblinAssist(it);
    if (TRAPS[it.type] && list.some(h => h.rank === 0) && Math.random() < 0.3) {   // a veteran has seen this before
      const v = alive().find(o => o.rank >= 2 && !list.includes(o) && hdist(o, list[0]) < 7);
      if (v) say(v, pick(SAY.vetWarn), 2);
    }
    tl('fi', it.type, it.x, it.y, Math.max(0, hit), Math.round(pw * 10) / 10);
    if (chorus.length) {
      const k = 0.6 + 0.4 * (mods.choir - 1);
      floatTile(it.x, it.y, L('Chór! ×', 'Choir! ×') + (chorus.length + 1), '#c3b2ff', 15, -1.6);
      fl.stats.chorus = (fl.stats.chorus || 0) + chorus.length;
      chorus.forEach(o => fire(o, basePw * k, { choir: true }));
    }
    const w = it.w || (it.w = { f: 0, h: 0, p: 0, k: 0 }); w.f++; w.h += Math.max(0, hit); w.p += (fl.prov || 0) - s0; w.k += fl.stats.kills - k0;
    if (hit > 0) {
      bt(it.type).hits += hit;
      if (fl.combo > 1) floatTile(it.x, it.y, 'Combo ×' + fmt2(comboMult), '#cbb0ff', 14, -0.75, 'combo');
    } else if (hit === 0 && it.type !== 'gate') {
      floatTile(it.x, it.y, L('pudło', 'miss'), '#857a99', 13);
    }
    return true;
  }
  // Trapdoor: down into the dark, out somewhere else a few seconds later, alone and shaken.
  // A hero falls through a given trapdoor once per wave: after that he knows where the edge is and steps around it.
  // 1.24 (author: trapdoors are too strong): at most 2 falls a hero a wave (any trapdoors), 1 for an elite (rank 2+) or a hero of
  // level 12+; after that he sees every trapdoor (one he stands at is known to the party, checkWanted) and none fires on him
  const tdCap = h => (h.rank >= 2 || h.lvl >= 12) ? 1 : 2;   // 1.24
  const tdSafe = (h, it) => (!!h.fellFrom && h.fellFrom.has(it)) || (h.tdFalls || 0) >= tdCap(h);   // 1.24
  function fall(h, pw, it) {
    if (it) { (h.fellFrom = h.fellFrom || new Set()).add(it); h.tdFalls = (h.tdFalls || 0) + 1; learnTrap(it, 'seen', null); if (t3(it)) h.deepFall = true; }   // 1.24: tdFalls
    h.fallRoom = it ? slotRoom('trapdoor', it.x, it.y) : -1; h.fallRk = it ? rkOf(h.fallRoom) : null;   // 1.18: Cela pod zapadnią
    h.gone = true; h.state = 'fallen'; h.fallUntil = fl.time + mods.fallTime * Math.max(1, pw); h.outR = realNow; h.outKind = 'fall';   // 1.09: sinks into the floor
    h.path = []; h.nx = null; h.ny = null; h.prog = 0; h.foe = null; h.item = null;
    fl.stats.falls++; say(h, pick(SAY.fall), 4); tl('tr', h.id);
    if (h.crystal && mods.bottomless) { floatHero(h, L('Gloomheart w studni!', 'Gloomheart down the well!'), '#ff9ab0', 15, -1); crystalReturns(h); }
    const p = heroPos(h); burst(p.x, p.y, '#3a2e4a', 12);
    addFear(h, 25, 'trapdoor');
    if (fl.party.leaderId === h.id) fl.party.leaderId = -1;
    if (fl.party.scoutId === h.id) fl.party.scoutId = -1;
    if (fl.party.scoutMate === h.id) fl.party.scoutMate = -1;
    h.split = false;
  }
  // 1.18 Cela pod zapadnią: down a trapdoor of a Więzienie he lands in a ready cage of a Więzienie (the one in that room first) and it
  // shuts on him: the cage fires on him (its Groza, the combo, the party's rescue, as for any cage). No ready cage: the usual landing.
  function cellLand(h) {
    const cages = [...fl.items.values()].filter(c => c.type === 'cage' && !c.disabled && c.cd <= 0 && !(c.jamUntil > fl.time) && rkOf(slotRoom('cage', c.x, c.y)) === 'prison' && walkable(c.x, c.y) && !heroBlock(h, c.x, c.y));
    if (!cages.length) return false;
    const c = cages.find(q => slotRoom('cage', q.x, q.y) === h.fallRoom) || pick(cages);
    h.x = c.x; h.y = c.y; h.tx = c.x; h.ty = c.y; h.nx = null; h.ny = null; h.prog = 0; h.gone = false; h.state = 'walk'; h.needPlan = true; h.deepFall = false;
    visitGuardRoom(h, roomOf(h.x, h.y)); h.lost = false; h.noPathT = 0;
    reveal(h);
    fl.stats.cellDrops = (fl.stats.cellDrops || 0) + 1; tl('ce', h.id, c.x, c.y);
    fire(c, 1);
    addFear(h, 10, 'trapdoor');
    if (mods.firepit && ignite(h, 'trapdoor', 3 * mods.firepit)) { floatHero(h, L('Płonie!', 'On fire!'), '#ff9a3c', 13, -0.9); }   // Ognista otchłań
    return true;
  }
  function landFallen(h) {
    h.inR = realNow;   // 1.09: pops in where he climbs out
    if (mods.cell && h.fallRk === 'prison' && cellLand(h)) return;   // 1.18
    const L = leader(), lp = L ? heroPos(L) : { x: fl.ent.x, y: fl.ent.y };
    const rooms = fl.rooms.filter(r => r.kind === 'room' && r.id !== fl.heart.room);
    // With the crystal he comes out as far from every way out as possible (picking "far from the leader" used to drop him at the door).
    let exitD = null;
    if (h.crystal) {
      const a = bfs(fl.ent.x, fl.ent.y, { noDanger: true }).dist, b = fl.breach ? bfs(fl.breach.x, fl.breach.y, { noDanger: true }).dist : null;
      exitD = i => { const da = a[i], db = b ? b[i] : -1; return da < 0 ? db : db < 0 ? da : Math.min(da, db); };
    }
    let best = null, bd = -1;
    for (let k = 0; k < 30; k++) {
      const R = pick(rooms), t = pick(R.tiles);
      if (!walkable(t[0], t[1]) || heroBlock(h, t[0], t[1])) continue;   // 1.12.1: not onto another hero
      const d = exitD ? exitD(t[1] * WW + t[0]) + Math.random() * 2 : Math.hypot(t[0] - lp.x, t[1] - lp.y) + Math.random() * 3;
      if (d > bd) { bd = d; best = t; }
    }
    if (!best) best = [fl.ent.x, fl.ent.y + 1];
    h.x = best[0]; h.y = best[1]; h.tx = h.x; h.ty = h.y; h.gone = false; h.state = 'walk'; h.needPlan = true;
    visitGuardRoom(h, roomOf(h.x, h.y));
    reveal(h);
    h.lost = !!(L && (hdist(h, L) > 6 || isRt(h.room, 'fog'))); h.noPathT = 0;   // in the fog he has no idea where he is
    if (h.lost) { fl.stats.gotLost++; tl('lo', h.id, 'fall'); }
    say(h, pick(SAY.landed), 4);
    addFear(h, 10, 'trapdoor');
    setStatus(h, 'dazed', 3);   // 1.26 (6.1): the landing leaves him dazed (Spowolniony 3 s)
    if (h.deepFall) { h.deepFall = false; h.lost = true; h.noPathT = 0; addFear(h, 25, 'trapdoor'); floatHero(h, LL(h.female ? 'Zgubiona w ciemności' : 'Zgubiony w ciemności', 'Lost in the dark'), '#c3b2ff', 12, -0.6); }   // Bezdenny szyb
    if (mods.firepit && ignite(h, 'trapdoor', 3 * mods.firepit)) { floatHero(h, LL('Płonie!', 'On fire!'), '#ff9a3c', 13, -0.9); }   // Ognista otchłań
  }
  // Cage: stuck for a while, taking extra damage. The party decides whether to come back for him.
  function cageHero(h, it, dur, fearK) {
    if (h.nx !== null) { if (h.prog >= 0.5) { h.x = h.nx; h.y = h.ny; } h.nx = null; h.ny = null; h.prog = 0; }
    h.tx = h.x; h.ty = h.y;
    // A refusal applies to this imprisonment, not a future cage.
    for(const o of fl.heroes) if(o.refuse38===h.id)delete o.refuse38;
    h.state = 'caged'; h.cageUntil = fl.time + dur; h.cagedAt = fl.time; h.cageIt = it; h.path = []; h.foe = null; h.item = null;
    fl.stats.cages++; say(h, pick(SAY.cage), 4); tl('cg', h.id);
    addFear(h, 20 * mods.cageFear * (fearK || 1), 'cage');
    fl.party.cageDecided.delete(h.id);
  }
  // Once a cage has been opened (pried by a friend, worn through, or torn apart in panic) its bars are bent: no more catches this wave.
  function freeCaged(h, rescued, how, rescuer) {
    if (h.state !== 'caged') return;
    const it = h.cageIt;
    if (it && fl.items.get(key(it.x, it.y)) === it && !it.disabled) { it.disabled = true; it.bent = true; fl.threatDirty = true; floatTile(it.x, it.y, L('Klatka wygięta', 'Cage bent'), '#a69bbb', 12, -0.5); }
    h.state = 'walk'; h.cageUntil = -1; h.cageIt = null; h.needPlan = true;
    tl('cf', h.id, how || (rescued ? 'rescue' : 'time'));
    if (fl.party.rescueId === h.id) fl.party.rescueId = -1;
    if (rescued && rescuer && it && t3B(it) && setStatus(rescuer,'root',3,'cage')) {
      floatHero(rescuer, L('Pułapka na ratownika!', 'Rescuer trap!'), '#e2c98f', 12, -0.8);
    }
    if (rescued) { fl.stats.rescues++; say(h, pick(SAY.freed), 3); h.fear = Math.max(0, h.fear - 15); if (h.fear >= h.courage && !h.fleeing && !h.crystal) startFlee(h); }
  }
  // v14.1: the cage's time is up. A friend on the way gets a few more seconds; nobody coming = he dies in the cage.
  // A boss is too strong for the bars: he tears them apart (the cage is bent for this wave).
  function cageEnds(h) {
    if(ydHold38(h))return;
    const P = fl.party, it = h.cageIt;
    if (h.boss) { freeCaged(h, false, 'break'); say(h, pick(SAY.cageBreak), 4); floatHero(h, L(h.female ? 'Wyłamała kraty!' : 'Wyłamał kraty!', 'Broke the bars!'), '#ffd27a', 14, -0.9); return; }
    const helper = (P.rescueId === h.id && alive().some(o => o !== h && !caged(o) && !o.fleeing && !o.lost && !o.gone && ydCoCanHelp(o,h))) || (P.g2 && P.g2.plan === 'rescue' && P.g2.partner === h.id);   // 1.21: his pair on the way
    if (helper && fl.time < h.cageUntil + 8) return;   // someone is coming: wait for him (up to 8 s more)
    h.state = 'walk'; h.cageUntil = -1; h.cageIt = null; if (P.rescueId === h.id) P.rescueId = -1;
    tl('cf', h.id, 'death'); fl.stats.cageDeaths = (fl.stats.cageDeaths || 0) + 1;
    say(h, pick(SAY.cageDie), 4, 2); floatHero(h, L(h.female ? 'Zmarła w klatce' : 'Zmarł w klatce', 'Died in the cage'), '#d8434f', 15, -1);
    h.hp = 0; h.dead = true; kill(h, 'trap', 'cage');
    if (it && fl.items.get(key(it.x, it.y)) === it) { it.anim = 0.4; it.cd = Math.max(it.cd, ITEMS.cage.cd * 0.5); }   // the bars open on a body: the cage is ready again soon
  }
  // Help is limited to one adjacent ally. A second goblin cannot wind the
  // same spring and an ogre can never transfer a blow to another ogre.
  const WINDABLE = { spikes: 1, arrows: 1, snare: 1, pendulum: 1 };
  function goblinAssist(it) {
    if (!WINDABLE[it.type] || it.disabled || it.cd <= .6) return;
    const r = slotRoom(it.type, it.x, it.y);
    for (const g of fl.items.values()) {
      if (g.type !== 'goblin' || g.hp <= 0 || g.down || g.disabled || hiddenAmbush(g) ||
          g.assistWave === run.wave && g.assistUntil > fl.time ||
          cheb(it.x, it.y, g.x, g.y) > 1 || r < 0 || roomOf(g.x, g.y) !== r) continue;
      g.assistWave = run.wave;
      g.assistUntil = fl.time + 4;
      it.cd = Math.max(.6, it.cd - 1.25);
      fl.threatDirty = true;
      tacticalCue(g, 'repair', .75);
      ydStartCoating(g, it, r);
      fxLine(g.x + .5, g.y + .5, it.x + .5, it.y + .5, .42, '215,188,128');
      floatTile(g.x, g.y, L('Nakręcam!', 'Winding!'), '#e1c48b', 12, -.9);
      if (!reduceMotion) burst(it.x + .5, it.y + .5, '#d6a86a', 5);
      fl.stats.goblinAssists = (fl.stats.goblinAssists || 0) + 1;
      return;
    }
  }
  function guardMonster(m, dmg, by) {
    if (m.type === 'ogre' || DRIFT[m.type] || m.hp > m.max / 2 || !by || dmg <= 0) return dmg;
    for (const g of fl.items.values()) {
      if (g.type !== 'ogre' || g.hp <= .3 * g.max || g.down || g.disabled ||
          cheb(m.x, m.y, g.x, g.y) > 1 || roomOf(g.x, g.y) !== roomOf(m.x, m.y)) continue;
      const absorb = Math.min(dmg * .35, g.hp - .3 * g.max);
      if (g.guardWave !== run.wave || !(g.guardUntil > fl.time)) {
        g.guardWave = run.wave;
        g.guardUntil = fl.time + 2;
        tacticalCue(g, 'block', .7);
        fxLine(g.x + .5, g.y + .5, m.x + .5, m.y + .5, .55, '155,190,228');
        floatTile(g.x, g.y, L('Osłaniam!', 'Cover!'), '#adceeb', 12, -.8);
      }
      hurtMonster(g, absorb, by, true);
      fl.stats.ogreGuard = (fl.stats.ogreGuard || 0) + absorb;
      return dmg - absorb;
    }
    return dmg;
  }
  function archerTarget(m, room) {
    let best = null, top = -Infinity;
    for (const h of alive()) {
      if (roomOf(h.tx, h.ty) !== room) continue;
      const distance = Math.hypot(h.tx - m.x, h.ty - m.y);
      if (distance > 4) continue;
      const score = ydDenAim(m,h) + (statusOn(h, 'marked') ? 14 : 0) + (h.crystal ? 10 : 0) +
        (rooted(h) ? 5 : h.slowUntil > fl.time ? 3 : 0) + (h.winded ? 1 : 0) +
        (h.type === 'priest' ? 1 : 0) - 2 * h.hp / h.max - distance;
      if (score > top) { top = score; best = h; }
    }
    return best;
  }
  function interceptArrow(target) {
    if (!target.crystal && target.hp >= target.max / 2 && target.type !== 'priest') return target;
    for (const guard of alive()) {
      if (guard === target || guard.type !== 'warrior' || guard.room !== target.room ||
          guard.hp <= .45 * guard.max || guard.coverUntil > fl.time || guard.crystal ||
          panicking(guard) || caged(guard) || rooted(guard) || hdist(guard, target) > 1.5 ||
          !canSee(guard, target) || !spendStamina(guard, 12, 'block')) continue;
      guard.coverUntil = fl.time + 4;
      const a = heroPos(guard), b = heroPos(target);
      lookAt(guard, target.tx, target.ty);
      fxLine(a.x, a.y, b.x, b.y, .35, '155,190,228');
      heroFx('shield', guard);
      floatHero(guard, L('Za mną!', 'Behind me!'), '#a7c7ed', 12, -.8);
      fl.stats.arrowsCaught = (fl.stats.arrowsCaught || 0) + 1;
      return guard;
    }
    return target;
  }
  // Immunity is checked both before committing resources and at impact.
  // Concealment only prevents deliberate targeting; splash can still connect.
  function ydHurtable382(m, hero) {
    if (!hero) return true;
    if (m.type==='shade' || (m.type==='ghost' && mods.ghostPriestOnly)) return hero.type==='priest';
    if (m.type==='ghost' || m.type==='bats') return hero.type==='priest' || hero.type==='mage';
    return !ydNcUntouch(m, hero);
  }
  function ydAim382(m, hero) {
    return MONSTERS[m.type] && m.hp>0 && !m.down && !m.disabled && !hiddenAmbush(m) && ydHurtable382(m, hero);
  }
  function hurtMonster(m, dmg, by, powerApplied=false) {
    if (m.hp <= 0 || !ydHurtable382(m, by)) return;
    const r = roomOf(m.x, m.y);
    if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && Math.random() < 0.5) { m.blinkCd = fl.time + 2; const R = fl.rooms[r]; if (R) { const t = pick(R.tiles); m.gx = t[0] + 0.5; m.gy = t[1] + 0.5; } floatTile(m.x, m.y, 'Teleport!', '#ff7a5a', 12, -0.8); return; }   // 1.26 Chochlik: half the hits miss as it blinks
    if (by && !powerApplied) dmg *= vanguardAttack(by);
    dmg = guardMonster(m, dmg, by);
    if (m.type === 'skeleton' && t3B(m) && by && by.type !== 'mage') dmg *= 0.6;   // 1.26 B: Kościany pancerz (blades and arrows, not the fire)
    if ([...fl.items.values()].some(o => o.type === 'shaman' && t3(o) && o.hp > 0 && roomOf(o.x, o.y) === r)) dmg *= 0.7;   // Tarcza ducha
    dmg = ydNcHurt(m, ydDnGuard(m, ydDbGuard(m,dmg,by)), by); if (!(dmg > 0)) return;
    dmg=ydDenHit(m,dmg,by); m.hp -= dmg; ydMonsterHit(m, dmg, by);
    // Continuous melee ticks must leave enough time to see the attack pose.
    if (m.hitPoseWave !== run.wave || !(m.hitPoseUntil > fl.time) || m.hp <= 0) {
      m.flash = .12;
      m.hitPoseWave = run.wave;
      m.hitPoseUntil = fl.time + .72;
    }
    if (m.hp <= 0) {   // 1.26 Odrodzenie (4.7): knocked down for the rest of the wave; it stands again in the next build (+1 to the next hunger)
      sfx('dust');
      m.hp = 0; if (m.walking) ydStopGround(m); fl.stats.monstersLost++; bt(m.type).died++; tl('mn', m.type, m.x, m.y);
      if (m.temp) fl.items.delete(key(m.x, m.y)); else { m.down = true; m.downR = realNow; m.foeT = 0; if (!monsterDown(m, by)) { floatTile(m.x, m.y, L('Rozsypał się... wstanie', 'Crumbled... will rise'), '#efe6cc', 13, -0.8); } }
      if (m.grow) m.grow = 0;   // Rój szczurów: back to its base strength
      if (!m.temp) tutPop('revive');
      if (!DRIFT[m.type]) { const gx = m.gx !== undefined ? m.gx : m.x + 0.5, gy = m.gy !== undefined ? m.gy : m.y + 0.5; fl.fx.push({ kind: 'corpse', type: m.type, x: gx, y: gy, face: m.face || 1, h: { ogre: 1.25, goblin: 0.8, archer: 0.95, shaman: 0.9, spider: 0.6 }[m.type] || 0.9, life: 0.75, max: 0.75 }); burst(gx, gy, '#8a8378', 8); }   // 1.09: it falls
      floatTile(m.x, m.y, m.temp ? ITEMS[m.type].name + L(' ginie', ' dies') : ITEMS[m.type].name + L(' leży (+1 głodu)', ' down (+1 Hunger)'), '#9be37a', 14);
      const killer = fl.heroes.find(h => h.foe === m && !h.dead && !h.fled && !h.gone);   // 1.13: whoever fought it may brag about it
      if (killer) convoStart(killer, 'monsterDown');
      burst((m.gx || m.x + 0.5), (m.gy || m.y + 0.5), '#7fbf5a', 12);
      fl.heroes.forEach(h => { if (h.foe === m) { h.state = 'walk'; h.foe = null; h.needPlan = true; } });
      fl.threatDirty = true;
    }
  }
  const monDmg = m => ydDenPower(m) * S.monDmg * ydAlarmPower(m) * m.power * kataK(m.type) * (mods.bonesUp && m.type === 'skeleton' && m.reN ? 1.2 : 1) * (mods.abyssPact && FAMILY_OF[m.type] === 'demons' ? 1.2 : 1) * kindPow(m) * mods.pactPower * skullK(m) * famK(m.type) * omenPow(m) * warlordK(m) * (heartFed() ? 1 + mods.heartbeat : 1) * heartK(m) * (mods.warden && roomOf(m.x, m.y) === fl.heart.room ? 1 + mods.warden : 1) *   // 1.18: Mur z czaszek; 1.26: Puls serca, Ostatni oddech, Strażnik
    (mods.pack && [...fl.items.values()].some(o => o !== m && MONSTERS[o.type] && o.hp > 0 && roomOf(o.x, o.y) === roomOf(m.x, m.y)) ? 1 + mods.pack : 1);   // Stado
  // v15.1: the floating monsters. The ghost follows the nearest hero, the shade the lonely one or the last in line,
  // the bats flit from one hero to another. They never block the way and nobody fights them hand to hand.
  const DRIFT_SPEED = { ghost: 0.9, shade: 1.1, bats: 2.2, imp: 1.8, siren: 0.8, mourner: 0.85, mara: 1 };   // 1.26
  function driftTarget(m, room) {
    if(m.watch38?.focus>fl.time&&m.watch38.mark!=null){
      const h=byId(m.watch38.mark);
      if(h&&!h.dead&&!h.fled&&!h.gone&&h.room===room)return h;
    }
    if (m.type === 'mourner' || m.type === 'mara') return ydNcDriftTarget(m, alive().filter(h => h.room === room), h => { const p = heroPos(h); return Math.hypot(p.x - m.gx, p.y - m.gy); });
    const crew = alive().filter(h => h.room === room || (m.type === 'ghost' && t3B(m) && !h.gone && Math.hypot(h.tx - m.x, h.ty - m.y) <= 7));   // 1.26 Duch B: Nawiedzenie (follows into the next room)
    const mk = crew.find(h => fl.time < (h.markUntil || -1) && DRIFT[m.type]); if (mk) return mk;   // 1.26: the flying ones take the Naznaczony
    if (!crew.length) return null;
    const dist = h => { const p = heroPos(h); return Math.hypot(p.x - m.gx, p.y - m.gy); };
    const ls = crew.find(h => standing(h) && dist(h) <= 3); if (ls) return ls;   // 1.22: one making a last stand draws it
    let best = null, bs = -1e9;
    if (m.type === 'shade') {
      const L = leader();
      crew.forEach(h => { const sc = (h.alone || h.lost ? 100 : 0) + (L && h !== L ? Math.min(12, hdist(h, L)) : 0) - 0.3 * dist(h); if (sc > bs) { bs = sc; best = h; } });
      return best;
    }
    if (m.type === 'bats') {
      const t = m.batTgt;
      if (!t || t.dead || t.fled || t.gone || t.room !== room || fl.time > (m.batT || 0)) { m.batTgt = pick(crew); m.batT = fl.time + 1.2 + Math.random(); }
      return m.batTgt;
    }
    crew.forEach(h => { const d = -dist(h); if (d > bs) { bs = d; best = h; } });
    return best;
  }
  function driftTick(m, room, dt) {
    const R = fl.rooms[room], tgt = driftTarget(m, room);
    const ox=m.gx,oy=m.gy;
    // At a cut corner, glide along the wall. A level-three ghost can phase through it.
    function slide() {
      if(!R?.form || (m.type==='ghost' && t3B(m))) return;
      const inside=(x,y)=>roomOf(Math.floor(x),Math.floor(y))===room;
      if(inside(m.gx,m.gy)) return;
      if(inside(ox,m.gy)) m.gx=ox;
      else if(inside(m.gx,oy)) m.gy=oy;
      else {m.gx=ox;m.gy=oy;}
    }
    if (!tgt) { if (R) { m.gx += ((m.x + 0.5) - m.gx) * Math.min(1, dt); m.gy += ((m.y + 0.5) - m.gy) * Math.min(1, dt); slide(); } return; }
    const p = heroPos(tgt), d = Math.max(0.01, Math.hypot(p.x - m.gx, p.y - m.gy)), sp = Math.min(d, DRIFT_SPEED[m.type] * dt);
    m.gx += (p.x - m.gx) / d * sp; m.gy += (p.y - m.gy) / d * sp;
    if (m.type === 'bats') { m.gx += Math.sin(fl.time * 9 + m.x) * 0.9 * dt; m.gy += Math.cos(fl.time * 7 + m.y) * 0.9 * dt; }   // the swarm flutters
    if (R && !(m.type === 'ghost' && t3B(m))) { m.gx = clamp(m.gx, R.x0 + 0.3, R.x1 + 0.7); m.gy = clamp(m.gy, R.y0 + 0.3, R.y1 + 0.7); }
    slide();
    alive().forEach(h => {
      const q = heroPos(h), dd = Math.hypot(q.x - m.gx, q.y - m.gy);
      if (m.type === 'mourner' || m.type === 'mara') ydNcDriftNear(m, h, dd, dt);
      else if (m.type === 'ghost') {   // chills everyone close
        if (dd <= (t3(m) ? 2.6 : 1.6)) { sawAdd(h, itemTags(m)); addFear(h, 12 * dt * mods.ghostAura * galleryK(m), 'ghost'); if (!h.ghostSaid) { h.ghostSaid = true; say(h, pick(SAY.ghost), 3, null, 'loud'); if (h.type === 'warrior') say(h, pick(SAY.ghostOnly), 2); } }
        if (dd <= 0.8) damage(h, 5 * monDmg(m) * dt, m);
      } else if (m.type === 'shade') {   // a cold breath on the neck, twice as bad for the lonely
        if (dd <= 1.4) { sawAdd(h, itemTags(m)); addFear(h, 7 * dt * (h.alone || h.lost ? 2 : 1), 'shade'); if (!h.shadeSaid) { h.shadeSaid = true; say(h, pick(SAY.shade), 3, null, 'loud'); } }
      } else if (m.type === 'imp') { if (dd <= 1.6) { sawAdd(h, itemTags(m)); addFear(h, 4 * dt, 'imp'); }   // 1.26: an imp cackles, a siren sings
      } else if (m.type === 'siren') { if (dd <= 2) { sawAdd(h, itemTags(m)); addFear(h, 5 * dt, 'siren'); }
      } else if (dd <= (t3(m) ? 1.6 : 1.0)) {   // bats: tiny bites and wings in the face
        sawAdd(h, itemTags(m)); addFear(h, 4 * dt, 'bats'); damage(h, 3 * monDmg(m) * dt, m);
        if (!h.batSaid) { h.batSaid = true; say(h, pick(SAY.bats), 3, null, 'loud'); }
      }
    });
  }
  // 1.24 (C, addendum 2: the author): the shaman's heals show as a green "+N" over the healed monster, merged per second, and pay
  // a trace of Groza (SHAMAN_GZ x healed HP / the monster's max HP) through addPts as a passive source of the shaman (its card and
  // the summary show it). The HP healed is exactly what it was (the heal itself is unchanged).
  const SHAMAN_GZ = 0.1;   // 1.26: 0,02 -> 0,1
  // 1.26 (6.2): the heals of several shamans do not add up (a monster takes the strongest one's), and all of them together heal a monster
  // at most its max HP in a wave (m.healGot)
  function shamanHeal(sh, m, amt) {
    const real = Math.min(m.max, m.hp + amt, m.hp + Math.max(0, m.max - (m.healGot || 0))) - m.hp; if (!(real > 0)) return;
    if (!(sh.cueUntil > fl.time) && !hiddenAmbush(sh)) {
      tacticalCue(sh, 'cast', .88);
      if (m !== sh) fxLine(sh.x + .5, sh.y + .5, m.x + .5, m.y + .5, .35, '147,208,158');
    }
    m.healGot = (m.healGot || 0) + real;
    m.hp += real; m.healAcc = (m.healAcc || 0) + real; m.healBy = sh; if (m.healT0 == null) m.healT0 = fl.time;
  }
  function healFlush(m) {
    const amt = m.healAcc || 0, sh = m.healBy; m.healAcc = 0; m.healT0 = null; if (!(amt > 0) || !sh) return;
    const n = Math.round(amt);
    if (n >= 1 && m.hp > 0) { if (m.gx !== undefined) addFloat(m.gx, m.gy, '+' + n, '#7fe08a', 13, -0.5); else floatTile(m.x, m.y, '+' + n, '#7fe08a', 13, -0.5); }
    const e = addPts(SHAMAN_GZ * amt / m.max, null, null);
    bt('shaman').passivePts += e; fl.stats.shamanHeal = (fl.stats.shamanHeal || 0) + amt;
    const w = sh.w || (sh.w = { f: 0, h: 0, p: 0, k: 0 }); w.p += e; w.hl = (w.hl || 0) + amt;
  }
  // 1.26 B Ściana ognia: the fire shuts the nearest door of its room for 3 s (the passage burns): who is near it is frightened
  function fireWall(it) {
    const R = fl.rooms[slotRoom(it.type, it.x, it.y)]; if (!R || !R.doors) return;
    let best = null, bd = 1e9; R.doors.forEach(d => { const q = fl.doors.get(key(d.x, d.y)); const dd = Math.hypot(d.x - it.x, d.y - it.y); if (q && dd < bd) { bd = dd; best = q; } });
    if (!best) return;
    best.closedUntil = Math.max(best.closedUntil || 0, fl.time + 3); best.wasClosed = true;
    fxTiles([[best.x, best.y]], '255,120,40', 3); alive().forEach(h => { if (Math.abs(h.tx - best.x) + Math.abs(h.ty - best.y) <= 2) addFear(h, 10, 'fire'); });
    floatTile(best.x, best.y, L('Ściana ognia!', 'Wall of fire!'), '#ff9a3c', 14, -0.8); replanAll();
  }
  // 1.26 B Rzut: the ogre throws a hero into a room next door (alone; often lost)
  function ogreThrow(it, h) {
    if (h.boss || caged(h) || h.gone) return;
    const nb = nbrRooms(roomOf(it.x, it.y)).filter(r => r >= 0 && fl.rooms[r] && fl.rooms[r].kind === 'room');
    if (!nb.length) return;
    const R = fl.rooms[pick(nb)], spots = R.tiles.filter(t => walkable(t[0], t[1]) && !heroBlock(h, t[0], t[1]));
    if (!spots.length) return;
    const t = pick(spots);
    h.hurledUntil = fl.time + 10;
    h.x = t[0]; h.y = t[1]; h.tx = t[0]; h.ty = t[1]; h.nx = null; h.ny = null; h.prog = 0; h.path = []; h.state = 'walk'; h.needPlan = true; visitGuardRoom(h, roomOf(t[0], t[1])); h.foe = null;
    if (h !== leader() && Math.random() < (h.rank === 0 ? 0.7 : 0.4)) { h.lost = true; h.noPathT = 0; fl.stats.gotLost++; tl('lo', h.id, 'ogre'); }
    reveal(h); addFear(h, 12, 'ogre'); floatHero(h, L('Rzut!', 'Hurled!'), '#d99a6c', 14, -0.9); fl.stats.ogreThrows = (fl.stats.ogreThrows || 0) + 1;
  }
  // 1.26: the shaman (the one at the highest level, then the first) whose heal a monster takes
  function bestHealer(o) {
    let b = null; fl.items.forEach(s => { if (s.type === 'shaman' && s.hp > 0 && Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y)) <= 2 && (!b || (s.lvl || 1) > (b.lvl || 1))) b = s; });
    return b;
  }
  // 1.26 (6.1) Rozdzielenie: a gate shutting cuts off the ones on the far side from their leader: alone for 6 s (8 s Gilotyna)
  function gateSplit(it, shut) {
    const L = leader(); if (!L) return;
    const dur = t3B(it) ? 8 : 6, ax = doorAlong(it.x, it.y);
    const side = h => ax ? Math.sign(h.ty - it.y) : Math.sign(h.tx - it.x), ls = side(L);
    let n = 0;
    alive().forEach(h => { if (h === L || h.gone || caged(h) || Math.abs(h.tx - it.x) + Math.abs(h.ty - it.y) > 6) return; const s = side(h); if (s && ls && s !== ls) { h.cutUntil = fl.time + dur; n++; floatHero(h, LL('Odcięt' + (h.female ? 'a' : 'y') + '!', 'Cut off!'), '#c9c2d8', 12, -0.8); } });
    if (n) { fl.stats.gateSplits = (fl.stats.gateSplits || 0) + 1; tl('gs', it.x, it.y, n); }
  }
  function monstersTick(dt) {
    ydGroundTick(dt);
    fl.items.forEach(m => {
      if (!MONSTERS[m.type]) return;
      if (m.healAcc > 0 && fl.time - m.healT0 >= 1) healFlush(m);   // 1.24 (C, addendum 2): once a second
      if (m.flash > 0) m.flash -= dt;   // 1.27.1: before the knocked-down return (the killing blow's flash stayed and the monster stood up white)
      if (m.hp <= 0) { if (m.type === 'skeleton' && m.reAt) newMonsterTick(m, roomOf(m.x, m.y), dt); return; }   // 1.26: Składanie runs while it lies there
      const room = roomOf(m.x, m.y);
      if (m.type === 'shaman') fl.items.forEach(o => {
        if (MONSTERS[o.type] && o.hp > 0 && o.hp < o.max && Math.max(Math.abs(o.x - m.x), Math.abs(o.y - m.y)) <= 2 && bestHealer(o) === m) shamanHeal(m, o, 8 * dt * ydDenMagic(m,o));   // 1.24 (C, addendum 2); 1.26: only the strongest shaman in reach
      });
      if (m.type === 'archer') {
        m.shot -= dt;
        if (m.shot <= 0) {
          const target = archerTarget(m, room);
          if (target) {
            const tgt = interceptArrow(target);
            tacticalCue(m, 'archery', .48);
            m.shot = 1.2;
            const p = heroPos(tgt);
            fxLine(m.x + .5, m.y + .5, p.x, p.y, .15);
            damage(tgt, 12 * monDmg(m), m);
            if (t3(m) && !tgt.dead) setStatus(tgt, 'burn', 3, 'archer');
            if (t3B(m) && !tgt.dead) setStatus(tgt, 'poison', 1, 'archer');
          } else m.shot = .3;
        }
      }
      newMonsterTick(m, room, dt);   // 1.26
      if (DRIFT[m.type]) { driftTick(m, room, dt); return; }
      const fighters = fl.heroes.filter(h => !h.dead && !h.fled && !h.gone && h.state === 'fight' && h.foe === m);
      if (!fighters.length) return;
      if (hiddenAmbush(m)) showAmbush(m);   // 1.18 Zasadzka w norze: he ran into it; its first second of fighting hits twice as hard
      tacticalCue(m, 'strike', .6);
      const ambK = fl.time < (m.ambushUntil || 0) ? 2 : 1;
      // 1.22: the warrior holding the front takes the blows first; a guard next to the carrier steps into half of a blow meant for
      // him (a warrior 70%)
      (ydNcStill(m) ? [] : m.type === 'ogre' || m.type === 'demon' || m.type === 'rats' ? fighters : [fighters.find(h => h.type === 'warrior' && h.front === m) || fighters[0]]).forEach(h => {   // 1.26: the demon and a swarm hit everyone fighting them
        let d = ITEMS[m.type].melee * ydMealPower(m) * monDmg(m) * ambK * dt * houndK(m, h) * ratsK(m) * (m.type === 'demon' ? demonK(m) : 1);   // 1.26: Polowanie, a grown swarm, Pan otchłani
        const gd = h.crystal ? guardOf(h, m) : null;
        if (gd) { const k = gd.type === 'warrior' ? 0.7 : 0.5; damage(gd, d * k, m); d *= 1 - k; fl.stats.guardSoakDmg = (fl.stats.guardSoakDmg || 0) + d * k / (1 - k); }
        if (m.type === 'tracker') ydCarrierContact(m, h);
        d *= ydFrenzy(m, h);
        damage(h, d, m); ydNcMelee(m, h, dt); if (m.type === 'tracker') ydTrackerBite(m, h); if (m.type === 'ogre' && t3(m)) addFear(h, 4 * dt, 'ogre'); if (m.type === 'hound' && t3B(m) && Math.random() < dt / 2) setStatus(h, 'burn', 3, 'hound'); if (m.type === 'rats' && t3(m) && Math.random() < dt / 2) setStatus(h, 'infected', 1, 'rats');
      });
      if (m.type === 'spider') {
        m.webT = (m.webT || 0) - dt;
        if (m.webT <= 0) {
          m.webT = 3;
          const t = fighters.find(h => !h.dead && !rooted(h) && !statusOn(h, 'slow')) || fighters.find(h => !h.dead);
          if (t) {
            tacticalCue(m, 'cast', .55);
            const p = heroPos(t);
            fxLine(m.x + .5, m.y + .5, p.x, p.y, .35, '200,212,228');
          }
          const hold = mods.spiderNest ? 2 : 0;   // 1.18 Pajęcze gniazdo: 3x3 without the trait (as before) and every spider's web 2 s longer
          if (mods.spiderNest || t3(m)) { const tiles = areaOf(m); fl.zones.push({ keys: new Set(tiles.map(q => key(q[0], q[1]))), tiles, until: fl.time + 3 + hold, src: m }); }
          if (t) { t.slowUntil = Math.max(t.slowUntil, fl.time + 2.5 + hold); ydWebbed(t, 2.5 + hold); sawAdd(t, ['web', 'spider', 'monster']); if (!t.spiderSaid) { t.spiderSaid = true; say(t, pick(SAY.spider), 2, null, 'loud'); } }
        }
      }
      let dmgIn = 0;
      const attackers = fighters.filter(h => !h.dead && !h.fled && !h.gone && !(h.stunUntil > fl.time) && h.foe === m && h.state === 'fight');
      if (!attackers.length) return;
      attackers.forEach(h => {
        tacticalCue(h, 'strike', h.winded ? .85 : .55);
        const holy = h.type === 'paladin' && (FAMILY_OF[m.type] === 'undead' || FAMILY_OF[m.type] === 'demons');
        dmgIn += h.T.dps * h.R.dps * vanguardAttack(h) * (h.type === 'warrior' ? 1.4 : 1) * (holy ? 1.5 : 1) *
          (raging(h) ? 1.5 : 1) * vowK(h) * nemK(h, m) * (h.winded ? .68 : 1) *
          (1 + .25 * gearR(h, 'weapon') * itemPow(h)) * dt;
      });
      if (m.type === 'sapper' && [...fl.items.values()].some(o => o !== m && MONSTERS[o.type] && o.hp > 0 && !o.down && o.type !== 'sapper' && Math.max(Math.abs(o.x - m.x), Math.abs(o.y - m.y)) <= 1)) dmgIn *= 0.6;   // 1.26.1: the saper keeps behind the others
      hurtMonster(m, dmgIn, attackers[0], true);
    });
  }

  /* ================= 1.26 statuses and reactions (plan 7) ================= */
  // Flags with a time on the hero (no objects): slowUntil (as before), burnUntil (as before; burnBy), bleedUntil, rootUntil and rootImm,
  // oilUntil, wetUntil, markUntil, seduceUntil (seducer), dazedUntil, stunUntil; stacks: poison, plague. Reactions are counted
  // only when an element hits (a burning tick on an Oblany counts too), never from a reaction's own damage (kind 'react').
  const POISON_CAP = () => 6 + (mods.toxicCap || 0);
  function statusOn(h, k) {
    const t = fl.time;
    switch (k) {
      case 'slow': return t < h.slowUntil; case 'root': return t < (h.rootUntil || -1) || t < (h.stunUntil || -1); case 'burn': return t < h.burnUntil;
      case 'bleed': return t < (h.bleedUntil || -1); case 'poison': return (h.poison || 0) > 0; case 'oiled': return t < (h.oilUntil || -1);
      case 'wet': return t < (h.wetUntil || -1); case 'infected': return (h.plague || 0) > 0; case 'marked': return t < (h.markUntil || -1);
      case 'seduced': return t < (h.seduceUntil || -1); case 'dazed': return t < (h.dazedUntil || -1);
    }
    return false;
  }
  const statusList = h => Object.keys(STATUS).filter(k => statusOn(h, k));
  const rooted = h => !!h && !h.dead && fl.time < Math.max(h.rootUntil || -1, h.stunUntil || -1);
  // dur = seconds (stacks for poison and infected); src = what put it on (for the stats and the first-time card)
  function setStatus(h, k, dur, src) {
    if (!h || h.dead || h.fled || h.gone || !(dur > 0) || !fl) return false;
    const t = fl.time, sh = inB('shackles', h.room) ? 1 : 0;   // Okowy (6.4): a hold lasts 1 s longer here
    if (h.boss === 'final' && (k === 'root' || k === 'seduced')) return false;   // the hero of the prophecy cannot be held
    if (k === 'seduced' && h.type === 'paladin' && ydNcOath(h.room)) return false;   // 1.26: the paladin's oath is deaf to the siren
    const had = statusOn(h, k);
    { const st = typeof src === 'string' ? src : src && src.type; if (st && ITEMS[st] && k !== 'root') dur *= famK(st); }   // 1.26.1: a Runa rodu lengthens its family's statuses (+8% a level; the hold keeps its 5 s cap)
    switch (k) {
      case 'slow': h.slowUntil = Math.max(h.slowUntil, t + dur + sh); break;
      case 'dazed': h.dazedUntil = Math.max(h.dazedUntil || -1, t + dur); h.slowUntil = Math.max(h.slowUntil, t + dur); break;
      case 'root': if (t < (h.rootImm || -1)) return false; h.rootUntil = Math.min(t + 5, Math.max(h.rootUntil || -1, t + dur + sh)); h.rootImm = h.rootUntil + 3; h.path = h.path || []; break;
      case 'burn': if (!ignite(h, src || 'fire', dur)) return false; break;
      case 'bleed': h.bleedUntil = Math.max(h.bleedUntil || -1, t + dur); sawNear(h, ['blood']); break;
      case 'poison': h.poison = Math.min(POISON_CAP(), (h.poison || 0) + Math.round(dur)); break;
      case 'oiled':
        if (statusOn(h, 'wet')) return false;
        if (!statusOn(h, 'oiled')) clearStatus(h, 'oiled');
        h.oilUntil = Math.max(h.oilUntil, t + dur); break;
      case 'wet': {
        const burning = statusOn(h, 'burn');
        h.wetUntil = Math.max(h.wetUntil || -1, t + dur);
        clearStatus(h, 'oiled');
        if (burning) { clearStatus(h, 'burn'); steamCloud(h); }
        break;
      }
      case 'infected': h.plague = Math.min(POISON_CAP(), (h.plague || 0) + Math.round(dur)); break;
      case 'marked': h.markUntil = Math.max(h.markUntil || -1, t + dur); break;
      case 'seduced': if ((h.seduceImm || -1) > t) return false; h.seduceUntil = t + dur; h.seducer = src || null; h.needPlan = true; break;
    }
    if (h.staminaMax && (k === 'root' || k === 'dazed')) h.stamina = Math.max(0, h.stamina - (k === 'root' ? 6 : 10));
    if (!had) ydStatusBurst(h, k);
    const by = fl.stats.status || (fl.stats.status = {}); by[k] = (by[k] || 0) + 1;
    if (!fl.statusShown) { fl.statusShown = true; tutPop('status'); }
    // Either order works. Changing stacks directly avoids recursive reactions.
    if (fl.phase === 'raid' && (k === 'bleed' || k === 'poison') && !(h.seepReady > t) &&
        h.poison > 0 && h.poison < POISON_CAP() && h.bleedUntil > t) {
      h.bleedUntil = Math.max(t, h.bleedUntil - 1);
      h.poison = Math.min(POISON_CAP(), h.poison + 2);
      h.seepReady = t + 7;
      reaction(h, 'seep');
    }
    if (fl.phase === 'raid' && (k === 'seduced' || k === 'marked') && h.seduceUntil > t &&
        h.markUntil > t && h.room >= 0 && !hushAt(h) && !(h.discordReady > t)) {
      clearStatus(h, 'marked');
      h.discordReady = h.seduceUntil;
      reaction(h, 'discord');
      for (const o of alive()) if (o.room === h.room && hdist(o,h) <= 2) addFear(o, 18, 'siren');
    }
    return true;
  }
  function clearStatus(h, k) {
    switch (k) {
      case 'slow': h.slowUntil = fl.time; h.dazedUntil = -1; h.acidWebUntil = -1; h.webUntil = -1; break; case 'root': h.rootUntil = fl.time; h.frostUntil = -1; break; case 'burn': h.burnUntil = fl.time; break; case 'bleed': h.bleedUntil = fl.time; break;
      case 'poison': h.poison = 0; h.miasmaN = 0; break; case 'oiled': h.oilUntil = -1; h.oilA = false; h.oilSlipK = 0; h.oilSlipT = 0; break;
      case 'wet': h.wetUntil = -1; h.icyUntil = -1; break; case 'infected': h.plague = 0; break;
      case 'marked': h.markUntil = -1; break; case 'seduced': h.seduceUntil = -1; h.seducer = null; break; case 'dazed': h.dazedUntil = -1; break;
    }
  }
  // All splashes, including a thrown tonic, have the same ordering. Water on
  // a flame creates steam. A flame on a wet target is simply dampened.
  function steamCloud(h) {
    reaction(h, 'steam');
    const p = heroPos(h);
    for (const o of alive()) {
      if (o.room !== h.room) continue;
      const q = heroPos(o);
      if (Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) > 1.5) continue;
      addFear(o, 18, 'steam', 'steam');
      o.blindUntil = Math.max(o.blindUntil || -1, fl.time + 3);
    }
  }
  function terrainStatus(h, room) {
    const rt = rtOf(room), t = fl.time;
    // No constant refresh after an antidote, shock or an about-turn at the door.
    if (rt !== 'swamp') { if (h.swampRoom >= 0) h.swampRoom = -1; }
    else if (h.swampRoom !== room) {
      h.swampRoom = room;
      if (!(h.swampReady > t) && setStatus(h, 'wet', 4, 'swamp')) h.swampReady = t + 6;
    }
    if (rt === 'ice' && statusOn(h, 'wet') && !rooted(h) && setStatus(h, 'root', 1.25, 'ice')) {
      clearStatus(h, 'wet');
      h.frostUntil = h.rootUntil;
      reaction(h, 'frost');
    }
  }
  // Wyziewy: the cloud alone gives at most 3 stacks (4 with trait A), and they leave the blood a while after the last breath of it.
  // Without that a single cloud kept hurting to the end of the wave. Poison from anything else stays as it was.
  function ydCloudPoison(h, it) {
    if ((h.miasmaN || 0) < (t3(it) ? 4 : 3)) { const n0 = h.poison || 0; setStatus(h, 'poison', 1, 'miasma'); if ((h.poison || 0) > n0) h.miasmaN = (h.miasmaN || 0) + 1; }
    h.miasmaUntil = fl.time + 10 * lvlDur(it);
  }
  // the ticks: bleeding (piercing), poison and plague (2 a second a stack), burning also scares (+2 fear a second)
  function statusTick(h, dt) {
    const t = fl.time;
    if (t < (h.bleedUntil || -1)) { damage(h, 6 * S.dmg * dt, BLEED); if (h.dead) return; }
    if (h.miasmaN && t > h.miasmaUntil) { h.poison = Math.max(0, (h.poison || 0) - h.miasmaN); h.miasmaN = 0; }
    const st = (h.poison || 0) + (h.plague || 0);
    if (st > 0) { damage(h, 2 * st * S.dmg / 0.7 * dt, POISONT); if (h.dead) return; }
    if (t < h.burnUntil) addFear(h, 2 * dt, 'fire', 'burn');
    if (t < (h.oilUntil || -1) && h.nx !== null && !h.oilSlipT) { h.oilSlipT = t; if (Math.random() < (h.oilSlipK || 0.25) && setStatus(h, 'root', 1, 'oil')) { floatHero(h, L('Poślizg!', 'Slip!'), '#d6b25a', 12, -0.6); } }
    if (h.nx === null) h.oilSlipT = 0;
    if (t >= (h.seduceUntil || -1) && h.seducer) seduceEnd(h);
  }
  // Uwiedziony: when it ends he is frightened (30) and far from the party
  function seduceEnd(h) {
    const s = h.seducer; h.seducer = null; h.seduceImm = fl.time + 6; h.needPlan = true;
    addFear(h, 30 * (s && s.pw30 || 1), 'siren'); floatHero(h, L('Co ja robię?!', 'What am I doing?!'), '#ff8ac8', 12, -0.7);
    h.cutUntil = Math.max(h.cutUntil || 0, fl.time + 4);
  }
  // a reaction: the word, +0,9 Groza x depth (once a hero), an extra step of combo (once a firing)
  function reaction(h, k) {
    ydCrystal38(h,k);
    ydDbReaction(h,k);
    ydDnReaction(h,k);
    ydDhReaction(h);
    sfx(k);
    const R = REACTIONS[k], p = heroPos(h);
    addFloat(p.x, p.y - 0.4, R.name.toUpperCase() + '!', R.color, 18, -1.2);
    burst(p.x, p.y, R.color, 14);
    const by = fl.stats.reactions || (fl.stats.reactions = {}), kinds = new Set([...Object.keys(by), k]).size;
    addPts(REACT_GZ * depthMult(h.room) * (1 + (mods.reactGz || 0) + (mods.dxRecipe || 0) * Math.min(5, kinds)), 'reactPts', h);
    if (mods.dxWire && (k === 'shock' || k === 'spark') && fl.firing && TRAPS[fl.firing.type]) { const it = fl.firing; setTimeoutGame(() => ydDbRefresh(it, mods.dxWire)); }
    by[k] = (by[k] || 0) + 1; fl.stats.reactN = (fl.stats.reactN || 0) + 1; tl('re', k, h.id);
    // A flooded icehouse can freeze a whole party on the same step. Count
    // each reaction, but award only one combo step for that room and tick.
    const fid = fl.firing || (k === 'frost' ? 'frost@' + h.room : null);
    if (!fid || fl.reactFire !== fid || fl.reactFireT !== fl.time) {
      fl.reactFire = fid; fl.reactFireT = fl.time;
      if (comboLive() || fl.firing) { if (fl.combo < 7) { fl.combo++; comboOrbs(Math.floor(p.x), Math.floor(p.y)); } fl.lastTrapC = fl.cclock; fl.lastTrapAt = fl.time; }
      if (mods.chainReact) { fl.comboWinNow = (fl.comboWinNow || S.comboWin) + mods.chainReact; if (fl.combo < 7) fl.combo++; }
      fl.stats.maxCombo = Math.max(fl.stats.maxCombo, fl.combo);
    }
    if (!fl.reactShown) { fl.reactShown = true; tutPop('reaction'); }
  }
  // Only an active attack, never a tick of contact damage. One target in
  // a sweep cannot immediately pass on a stack it caught from that sweep.
  function ydBluntHit(h, amt) {
    const t = fl.time, end = Math.max(h.frostUntil || -1, h.dazedUntil || -1);
    if (end > t && !(h.shatteredUntil > t)) {
      h.shatteredUntil = end;
      reaction(h, 'shatter');
      amt *= 1.5;
    }
    if (h.plague > 0 && h.room >= 0 && h.outbreakWave !== run.wave && h.infectedAt !== t) {
      let target = null, dist = 2;
      for (const o of alive()) {
        if (o === h || o.room !== h.room || o.plague > 0) continue;
        const d = hdist(h,o);
        if (d <= dist) { target = o; dist = d; }
      }
      if (target && setStatus(target, 'infected', 2, 'outbreak')) {
        h.outbreakWave = run.wave;
        target.infectedAt = t;
        const p = heroPos(h), q = heroPos(target);
        fxLine(p.x,p.y,q.x,q.y,.38,'166,199,97');
        tacticalCue(target,'block',.46);
        reaction(h, 'outbreak');
      }
    }
    return amt;
  }
  // fire and shock meeting a status (damageRaw calls it with the hit's amount; returns the amount to deal)
  function reactHit(h, amt, dtp, kind, src, struck) {
    if (kind === 'react' || !fl || fl.phase !== 'raid') return amt;
    const t = fl.time;
    if (dtp === 'fire') {
      if (statusOn(h, 'wet')) {
        clearStatus(h, 'burn');
        if (kind === 'trap' && !(h.dampCue > t)) {
          h.dampCue = t + 2;
          floatHero(h, L('Ogień −50%', 'Fire −50%'), '#9fd6ff', 12, -.65);
        }
        return amt * 0.5;
      }
      if (t < (h.oilUntil || -1)) {   // Pożar
        clearStatus(h, 'oiled'); amt *= REACT_K;
        const p = heroPos(h), wave = fl;
        // Set the base burn immediately, before a second trap or a tonic can
        // put it out. A queued extension must never resurrect that flame.
        if (!statusOn(h, 'burn')) h.burnBy = 'fire';
        h.burnUntil = Math.max(h.burnUntil, t + 3);
        setTimeoutGame(() => { if (fl === wave && !h.dead && !statusOn(h, 'wet') && statusOn(h, 'burn')) h.burnUntil = fl.time + Math.max(6, 2 * (h.burnUntil - fl.time)); });   // 1.26.1: twice as long (at least 6 s)
        reaction(h, 'blaze');
        alive().forEach(o => { if (o === h || !(fl.time < (o.oilUntil || -1))) return; const q = heroPos(o); if (Math.hypot(q.x - p.x, q.y - p.y) <= 1.5) { clearStatus(o, 'oiled'); ignite(o, 'fire', 4); floatHero(o, L('Pożar!', 'Ablaze!'), '#ff7a2a', 13, -0.6); } });
        return amt;
      }
      if ((h.poison || 0) >= 2) {   // Detonacja
        const n = h.poison, k = 1.25 * (mods.toxicDet || 1); h.poison = 0; h.miasmaN = 0;
        reaction(h, 'detonate');
        const p = heroPos(h);
        alive().forEach(o => { const q = heroPos(o); if (Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 1.5) damage(o, 8 * S.dmg * n * k / 1.25, { kind: 'react', dtp: 'poison', type: 'detonate' }); });
        particles.push({ ring: true, x: p.x, y: p.y, r: 0.3, maxR: 1.8, life: 0.35, color: '#b6e05a' });
        return amt;
      }
      if (t < (h.webUntil || -1)) return ydWebfire(h, amt);
    }
    if (dtp === 'shock' && t < (h.oilUntil || -1)) {   // Iskra: oil and water never meet on one hero, so it cannot steal a Shock
      reaction(h, 'spark');
      for (const o of alive()) {
        if (o.room !== h.room || !(t < (o.oilUntil || -1))) continue;
        clearStatus(o, 'oiled'); ignite(o, 'fire', 4);
        if (o !== h) { const p = heroPos(h), q = heroPos(o); fxLine(p.x, p.y, q.x, q.y, 0.25, '255,226,122'); }
      }
      return amt * 1.5;
    }
    if (dtp === 'shock' && t < (h.wetUntil || -1)) {   // Porażenie
      clearStatus(h, 'wet'); amt *= REACT_K; h.stunUntil = Math.max(h.stunUntil || -1, t + 0.5);
      reaction(h, 'shock');
      for (const o of alive()) {
        if (o === h || o.room !== h.room || struck?.has(o)) continue;
        if (!statusOn(o, 'wet') && !(mods.conduct && statusOn(o, 'slow'))) continue;
        struck?.add(o);
        clearStatus(o, 'wet');
        o.stunUntil = Math.max(o.stunUntil || -1, t + 0.5);
        damage(o, amt * 0.6, { kind: 'react', dtp: 'shock', type: 'shock' });
        fxLine(heroPos(h).x, heroPos(h).y, heroPos(o).x, heroPos(o).y, 0.25, '160,210,255');
      }
      return amt;
    }
    return amt;
  }
  // Płonąca sieć: the threads carry the flame to everyone they hold, and are gone. Whoever was caught stays slowed for the time left.
  function ydWebbed(h, dur) { h.webUntil = Math.max(h.webUntil || -1, fl.time + dur); }
  function ydWebfire(h, amt) {
    const t = fl.time, p = heroPos(h), burnt = new Set([key(h.tx, h.ty)]);
    fl.zones.forEach(z => {
      if (!(z.src && (z.src.type === 'web' || z.src.type === 'spider')) || !z.keys.has(key(h.tx, h.ty)) || z.until <= t) return;
      z.until = t; z.keys.forEach(q => burnt.add(q)); fxTiles(z.tiles, '255,140,60', 0.6);
    });
    reaction(h, 'webfire');
    for (const o of alive()) {
      const q = heroPos(o), near = Math.hypot(q.x - p.x, q.y - p.y) <= 1.5;
      if (o !== h && (o.room !== h.room || !near && !burnt.has(key(o.tx, o.ty)))) continue;
      o.webUntil = -1; ignite(o, 'fire', 4);
    }
    return amt * 1.5;
  }
  // Potrzask: a scare with nowhere to run. Called at the end of a real scare, never from its own fear.
  function ydCornered(h, attr, src, raw) {
    if (!fl.firing || fl.firing.type !== attr || !SCARES(attr) || src === 'echo' || raw < 3 || fl.phase !== 'raid') return;
    if (h.dead || h.fled || h.fleeing || !(rooted(h) || caged(h)) || h.corneredReady > fl.time) return;
    h.corneredReady = fl.time + 6;
    reaction(h, 'cornered');
    addFear(h, 12 + (mods.dxNowhere || 0), 'cornered', 'cornered');
    setStatus(h, 'marked', 5, 'cornered');
  }
  // Szał krwi: the smell of a wound. A bite in a fight or a skill, for beasts and hounds.
  function ydFrenzy(m, h) {
    const t = fl.time;
    if (FAMILY_OF[m.type] !== 'beast' && m.type !== 'hound') return 1;
    if (statusOn(h, 'bleed') && !(h.frenzyReady > t) && !h.dead) {
      h.frenzyReady = t + 8; m.frenzyUntil = t + 5 + (mods.dxScent || 0);
      tacticalCue(m, 'rally', .8);
      reaction(h, 'frenzy');
    }
    return t < (m.frenzyUntil || 0) ? 1.6 : 1;
  }
  // a small queue of things to do on the next step (the burn after Pożar must outlast the ignite of the same hit)
  let gameLater = [];
  function setTimeoutGame(f) { gameLater.push(f); }
  function gameLaterRun() { if (!gameLater.length) return; const L = gameLater; gameLater = []; L.forEach(f => { try { f(); } catch (e) { perfErr(e); } }); }

  /* ================= 1.26: families and runes (10), the new monsters' passives (9) ================= */
  const famLv = t => { const f = FAMILY_OF[t]; return f && run && run.famLv ? Math.min(5, run.famLv[f] || 0) : 0; };
  const famK = t => (1 + 0.08 * ydRunePower(t)) * ydOfficePower(t);   // Runa rodu: +8% power a level (rany, strach)
  const omenPow = it => MONSTERS[it.type] && omenK(run.wave, 'monDmg') ? omenK(run.wave, 'monDmg') : 1;   // Krwawy księżyc
  const greenNear = m => KIND_OF[m.type] === 'goblin' || m.type === 'archer' || m.type === 'ogre';   // Zielonoskórzy
  function warlordK(m) {   // a warlord in the room (A: next door too): greenskins x1,5; after a goblin fell near him, +50% for 6 s
    if (!greenNear(m)) return 1;
    let k = 1; const r = roomOf(m.x, m.y);
    fl.items.forEach(w => { if (w.type !== 'warlord' || w.hp <= 0 || w === m) return; const wr = roomOf(w.x, w.y); if (wr === r || (t3(w) && nbrRooms(wr).includes(r))) k = Math.max(k, 1.5 * (fl.time < (w.furyUntil || -1) ? 1.5 : 1)); });
    if (m.type === 'warlord' && fl.time < (m.furyUntil || -1)) k *= 1.5;
    return k;
  }
  const houndK = (m, h) => (h && (h.fleeing || panicking(h)) ? (mods.hellPack ? 3 : 2) : 1) * (m.type === 'hound' ? 1 + 0.25 * (t3(m) ? [...fl.items.values()].filter(o => o !== m && o.type === 'hound').length : 0) : 1);
  const demonK = m => 1 + 0.25 * [...fl.items.values()].filter(o => o !== m && o.type === 'demon' && o.hp > 0 && t3(o)).length;   // Pan otchłani (another demon's A)
  const ratsK = m => 1 + 0.8 * Math.min(3, m.grow || 0);
  // Chochlik: the item goes to a random tile of another room as loot (greed when seen); B: it blows up in his hands first
  function impSteal(m, h) {
    if (!h.inv.length) return false;
    const x = h.inv.splice(rand(0, h.inv.length - 1), 1)[0];
    floatHero(h, L('Zwędzone: ', 'Swiped: ') + HITEMS[x.type].name, '#ff7a5a', 12, -0.8); fl.stats.impStole = (fl.stats.impStole || 0) + 1;
    if (t3B(m)) { damage(h, 15 * S.dmg, { kind: 'react', dtp: 'fire', type: 'imp' }); const p = heroPos(h); burst(p.x, p.y, '#ff9a3c', 10); return true; }
    const rooms = fl.rooms.filter(R => R.kind === 'room' && R.id !== roomOf(m.x, m.y) && R.id !== fl.heart.room);
    for (let k = 0; k < 12 && rooms.length; k++) { const R = pick(rooms), t = pick(R.tiles); if (walkable(t[0], t[1]) && !fl.items.has(key(t[0], t[1])) && dropAt(t[0], t[1], x, 0, false, { from: h })) return true; }
    return true;
  }
  // passives of the new monsters, every step (from monstersTick)
  // 1.26 Morowe powietrze: every 3 s the plague jumps from every Zarażony to those next to him
  function plagueAirTick(dt) {
    if (!mods.plagueAir) return; fl.plagueT = (fl.plagueT || 0) + dt; if (fl.plagueT < 3) return; fl.plagueT = 0;
    const sick = alive().filter(h => h.plague > 0); sick.forEach(h => alive().forEach(o => { if (o !== h && hdist(o, h) <= 1.5 && setStatus(o, 'infected', 1, 'plague')) fl.stats.plagueJumps = (fl.stats.plagueJumps || 0) + 1; }));
  }
  function newMonsterTick(m, room, dt) {
    if (m.type === 'zombie') {   // Zaraza: a stack of plague every 1,5 s on whoever fights it
      m.plT = (m.plT || 0) + dt;
      if (m.plT >= 1.5) { m.plT = 0; fl.heroes.forEach(h => { if (!h.dead && !h.fled && h.state === 'fight' && h.foe === m) setStatus(h, 'infected', 1, 'zombie'); }); }
      if (t3(m)) { m.epT = (m.epT || 0) + dt; if (m.epT >= 4) { m.epT = 0; alive().forEach(h => { if (!(h.plague > 0)) return; alive().forEach(o => { if (o !== h && !(o.plague > 0) && hdist(o, h) <= 1.5) setStatus(o, 'infected', 1, 'zombie'); }); }); } }   // A: Epidemia
    } else if (m.type === 'rats' && t3B(m) && !m.temp && m.nora !== run.wave && alive().some(h => h.room === room)) {   // B: Nora: once a wave three smaller swarms join it
      m.nora = run.wave;
      const R = fl.rooms[room], hp = Math.max(35, Math.round(m.max * .5)), power = Math.max(1, m.power * .6);
      const free = R ? R.tiles.filter(t => walkable(t[0], t[1]) && !fl.items.has(key(t[0], t[1])) && !ydFloorBusy(t[0], t[1]) && slotOf(t[0], t[1]) === 'floor') : [];
      free.sort((a, b) => Math.hypot(a[0] - m.x, a[1] - m.y) - Math.hypot(b[0] - m.x, b[1] - m.y)).slice(0, 3)
        .forEach(t => fl.items.set(key(t[0], t[1]), { type: 'rats', x: t[0], y: t[1], cd: 1, anim: 0, disabled: false, hp, max: hp, power, shot: 0.5, flash: 0, preview: 0, gx: t[0] + 0.5, gy: t[1] + 0.5, lvl: 1, spent: 0, temp: true, nest: true }));
      if (free.length) { fl.threatDirty = true; floatTile(m.x, m.y, L('Z nory!', 'Out of the den!'), '#c9a97c', 13, -0.9); }
    } else if (m.type === 'lich') {
      alive().forEach(h => { if (h.room === room && Math.hypot(h.tx - m.x, h.ty - m.y) <= 2) addFear(h, 8 * dt, 'lich'); });
      const max = t3B(m) ? 2 : 1;
      if ((m.raised || 0) < max) { const d = [...fl.items.values()].find(o => MONSTERS[o.type] && o.down && !o.temp && o !== m && roomOf(o.x, o.y) === room && !DRIFT[o.type]); if (d) { tacticalCue(m, 'cast', .85); m.raised = (m.raised || 0) + 1; d.down = false; d.hp = Math.round(0.5 * d.max); d.downR = null; floatTile(d.x, d.y, L('Licz go podnosi!', 'The lich raises it!'), '#a6e8ff', 14, -1); burst(d.x + 0.5, d.y + 0.5, '#a6e8ff', 12); fl.stats.lichRaise = (fl.stats.lichRaise || 0) + 1; fl.threatDirty = true; } }
    } else if (m.type === 'demon') {
      alive().forEach(h => { if (h.room === room && Math.hypot(h.tx - m.x, h.ty - m.y) <= 2.5) addFear(h, 6 * dt, 'demon'); });
    } else if (m.type === 'skeleton' && m.reAt && fl.time >= m.reAt) {
      m.reAt = 0; m.down = false; m.downR = null; m.hp = Math.round(0.5 * m.max); floatTile(m.x, m.y, L('Kości się składają!', 'Bones rejoin!'), '#efe6cc', 14, -1); fl.stats.skelUp = (fl.stats.skelUp || 0) + 1; fl.threatDirty = true;
    }
  }
  // a monster knocked down: the new ones' last word (true: it stands again at once, no knock-down)
  function monsterDown(m, by) {
    ydDenDown(m,by); ydDbDown(m,by);
    ydDnDown(m);
    if (m.type === 'skeleton' && (m.reN || 0) < (t3(m) ? 2 : 1) + (mods.bonesUp || 0) && !(by && (by.type === 'paladin' || by.type === 'priest' || (by.type === 'barbarian' && raging(by))))) {   // Składanie
      m.reN = (m.reN || 0) + 1; m.reAt = fl.time + 5; return false;
    }
    if (m.type === 'zombie' && t3B(m)) fl.heroes.forEach(h => { if (!h.dead && !h.fled && h.state === 'fight' && h.foe === m) setStatus(h, 'poison', 3, 'zombie'); });   // B: Gnijące mięso
    if (m.type === 'goblin') fl.items.forEach(w => { if (w.type === 'warlord' && w.hp > 0 && roomOf(w.x, w.y) === roomOf(m.x, m.y)) { w.furyUntil = fl.time + 6; tacticalCue(w, 'rally', 1); } });   // the warlord's band goes berserk
    return true;
  }
  // Wyziewy clouds, Kolczatki and the false door's lost time, every step (from step)
  function hazardsTick(dt) {
    ydNcTick(dt);
    [fl.zones, fl.clouds || []].forEach(L => L.forEach(z => { if (z.offUntil && fl.time >= z.offUntil) { z.offUntil = 0; z.keys = z.keysOff; z.tiles = z.tilesOff; } }));   // 1.26.1: a neutralized zone comes back
    if (fl.clouds && fl.clouds.length) {
      fl.clouds = fl.clouds.filter(c => c.until > fl.time);
      fl.clouds.forEach(c => alive().forEach(h => {
        if (!c.keys.has(key(h.tx, h.ty))) return;
        if (!c.seen.has(h.id)) { c.seen.add(h.id); ydCloudPoison(h, c.src); addFear(h, 10, 'miasma'); h.cloudT = 0; }
        h.cloudT = (h.cloudT || 0) + dt; if (h.cloudT >= 1.5) { h.cloudT = 0; ydCloudPoison(h, c.src); }
        if (c.tear) h.blindUntil = Math.max(h.blindUntil || -1, fl.time + 0.6);   // B: Łzawiące
      }));
    }
    if (fl.caltrops && fl.caltrops.length) fl.caltrops = fl.caltrops.filter(c => {
      const h = alive().find(q => q.tx === c.x && q.ty === c.y && !q.gone); if (!h) return true;
      if (c.bomb) { alive().forEach(o => { if (Math.max(Math.abs(o.tx - c.x), Math.abs(o.ty - c.y)) <= 1) damage(o, 40 * S.dmg * (c.pw || 1), { kind: 'trap', type: 'sapper', x: c.x, y: c.y }); }); burst(c.x + 0.5, c.y + 0.5, '#ff9a3c', 14); floatTile(c.x, c.y, L('Bum!', 'Boom!'), '#ff9a3c', 14, -0.8); }
      else { damage(h, 15 * S.dmg * (c.pw || 1), actSrc('sapper')); setStatus(h, 'slow', 1.5, 'sapper'); floatHero(h, L('Kolczatki!', 'Caltrops!'), '#c9c2b8', 12, -0.6); }
      fl.stats.caltrops = (fl.stats.caltrops || 0) + 1; return false;
    });
    alive().forEach(h => { if (h.fdLostUntil && fl.time >= h.fdLostUntil) { h.fdLostUntil = 0; if (h.lost) { h.lost = false; h.noPathT = 0; h.needPlan = true; reveal(h); } } });
  }
  // Przynęta: whoever picks it up is caught (Unieruchomiony 3 s, a wound), those near are frightened, the bait stays
  function baitBite(h, it) {
    if (fl.time < (it.cdUntil || -1)) return false;
    it.cdUntil = fl.time + ITEMS.bait.cd * mods.cooldown;
    const pw = famK('bait') * (it.lvl ? lvlAt(LVL_POW, it.lvl) : 1);
    damage(h, 20 * S.dmg * pw, { kind: 'trap', type: 'bait', x: it.x, y: it.y });
    if (!h.dead) setStatus(h, 'root', 3, 'bait');
    alive().forEach(o => { if (o !== h && hdist(o, h) <= 3) addFear(o, 8, 'bait'); });
    floatTile(it.x, it.y, L('Przynęta!', 'Bait!'), '#f2b94b', 15, -0.9); burst(it.x + 0.5, it.y + 0.5, '#f2b94b', 10);
    fl.stats.baits = (fl.stats.baits || 0) + 1; bt('bait').fires = (bt('bait').fires || 0) + 1; bt('bait').hits = (bt('bait').hits || 0) + 1;
    h.lootMemo.set(key(it.x, it.y), { go: false, t: fl.time + 30 });
    return true;
  }
