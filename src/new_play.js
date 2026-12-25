  /* ================= the 28 new dungeon elements: how they work ================= */
  // Function declarations only: the older modules call them through small hooks. State of a wave lives on fl, the heroes and the
  // items as plain data, so a raid saved half way comes back with it.
  const ydNcAct = m => m && m.hp > 0 && !m.down && !m.disabled;
  function ydNcRoomHas(type, r, ok) {
    if (r < 0) return null;
    for (const m of fl.items.values()) if (m.type === type && ydNcAct(m) && roomOf(m.x, m.y) === r && (!ok || ok(m))) return m;
    return null;
  }
  const ydNcBusy = h => h.dead || h.gone || h.fled || caged(h) || exiting(h) || panicking(h) || h.fleeing || !!h.crystal || h.boss === 'final';
  const ydNcRunning = h => !h.dead && !h.gone && !h.fled && !caged(h) && h.boss !== 'final' && (exiting(h) || panicking(h) || h.fleeing);
  const ydNcCheb = (it, h) => Math.max(Math.abs(h.tx - it.x), Math.abs(h.ty - it.y));

  /* ---- reach ---- */
  function ydNcArea(it, out, addIf) {
    const x = it.x, y = it.y;
    const square = () => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) addIf(x + dx, y + dy, true); };
    switch (it.type) {
      case 'knobless': out.push([x, y]); if (fl.doors.get(key(x, y))) DIRS.forEach(d => { if (walkable(x + d[0], y + d[1])) out.push([x + d[0], y + d[1]]); }); break;
      case 'pushfloor': out.push([x, y]); break;
      case 'weepdoll': case 'junkheap': case 'jailer': case 'jelly': case 'slaggolem': case 'bridgetroll': square(); break;
      case 'frostbreath':
        wallDirs(x, y).forEach(d => {
          const px = d[1], py = d[0], n = t3(it) ? 5 : 2;
          for (let p = -1; p <= 1; p++) for (let k = 1; k <= n; k++) {
            const tx = x + d[0] * k + px * p, ty = y + d[1] * k + py * p;
            if (!walkable(tx, ty)) break;
            out.push([tx, ty]);
          }
        });
        break;
      case 'boulder':
        wallDirs(x, y).forEach(d => { for (let k = 1; k < 14; k++) { const tx = x + d[0] * k, ty = y + d[1] * k; if (!walkable(tx, ty)) break; out.push([tx, ty]); } });
        break;
      case 'stormjar': roomTilesNear(x, y, 99, roomOf(x, y)).forEach(t => out.push(t)); break;
      case 'hoarder': roomTilesNear(x, y, 3, roomOf(x, y)).forEach(t => out.push(t)); break;
      case 'mourner': roomTilesNear(x, y, 99, roomOf(x, y)).forEach(t => out.push(t)); break;
      case 'mara': {
        const gx = it.gx !== undefined ? it.gx : x + 0.5, gy = it.gy !== undefined ? it.gy : y + 0.5;
        roomTilesNear(Math.floor(gx), Math.floor(gy), 2, roomOf(x, y)).forEach(t => out.push(t));
        break;
      }
    }
  }
  // Whom it would act on right now (null: everyone standing in its reach, as for the older ones).
  function ydNcTargets(it) {
    const r = roomOf(it.x, it.y);
    switch (it.type) {
      case 'knobless': return alive().filter(h => ydNcAtDoor(h, it));
      case 'weepdoll': {
        const near = new Set(nbrRooms(r).concat([r])), L = leader(), n = alive().filter(h => !h.lost).length;
        return alive().filter(h => near.has(h.room) && !ydNcBusy(h) && !h.lost && !h.ncLure && h.callFor == null && h.state !== 'fight' && h.state !== 'free' &&
          h.state !== 'rest' && !(h === L && n > 1) && !(h.ncSeen && h.ncSeen.has('doll' + key(it.x, it.y))));
      }
      case 'stormjar': {
        if ((it.ncQ || 0) < (t3B(it) ? 2 : 3)) return [];
        return alive().filter(h => h.room === r);
      }
      case 'pushfloor': return alive().filter(h => h.tx === it.x && h.ty === it.y && !h.sliding && !caged(h) && h.boss !== 'final' && !(h.ncPushImm > fl.time) && ydNcPushTo(h, it));
      case 'jailer': return alive().filter(h => ydNcCheb(it, h) <= 1 && h.room === r && !caged(h) && !(fl.time < (h.rootImm || -1)));
      case 'mourner': return alive().filter(h => h.room === r && !statusOn(h, 'marked'));
      case 'jelly': return it.ncIn != null ? [] : alive().filter(h => ydNcCheb(it, h) <= 1 && !caged(h) && !h.boss && !h.crystal && !(h.ncSwallowImm > fl.time));
      case 'slaggolem': return ydNcStill(it) ? [] : null;
      case 'hoarder': return it.ncCarry ? [] : alive().filter(h => h.room === r && !ydNcBusy(h) && !h.ncLure && h.state !== 'fight' && ydNcCheb(it, h) > 1 && ydNcCheb(it, h) <= 3 && !(h.ncSeen && h.ncSeen.has('coins' + key(it.homeX ?? it.x, it.homeY ?? it.y))));
      case 'bridgetroll': return alive().filter(h => ydNcCheb(it, h) <= 1 && !ydNcPaid(h, it) && h.ncPay == null);
    }
    return null;
  }

  /* ---- firing ---- */
  function ydNcFire(it, c) {
    const { pw, cpow, D, area, cd } = c, list = c.list, T = ydNcTargets(it), r = roomOf(it.x, it.y);
    let hit = 0;
    const base = it.power || 1;
    switch (it.type) {
      case 'knobless':
        it.cd = 0.4; it.anim = 0.5;
        (T || []).forEach(h => {
          (h.ncSeen || (h.ncSeen = new Set())).add('door' + key(it.x, it.y));
          const dur = (t3(it) ? 8 : 5) * Math.min(1.4, Math.max(1, pw));
          if (h.nx === it.x && h.ny === it.y) { h.nx = null; h.ny = null; h.prog = 0; }
          h.ncHold = { x: it.x, y: it.y, until: fl.time + dur }; ydDnEvent('held', h, it); h.path = []; h.needPlan = true;
          it.ncShut = Math.max(it.ncShut || 0, fl.time + dur);
          addFear(h, 24 * pw * cpow, 'knobless');
          if (t3B(it)) setStatus(h, 'bleed', 5, 'knobless');
          const pts = addPts(GZ.cage * 0.5 * depthMult(h.room), 'dmgPts', h); bt('knobless').pts += pts;
          floatHero(h, L('Zatrzaśnięte!', 'Slammed shut!'), '#e2c98f', 13, -0.7); say(h, pick(SAY.ncDoor), 4, null, 'loud'); hit++;
        });
        it.cd = hit ? Math.min(cd, 1) : 0.4;
        break;
      case 'weepdoll': {
        it.cd = cd; it.anim = 0.8;
        const kind = h => (h.trait === 'loyal' ? 3 : h.trait === 'curious' ? 3 : h.trait === 'coward' ? 0 : 1) + (h.room === r ? 0.5 : 0) + Math.random() * 0.4;
        (T || []).map(h => [kind(h), h]).sort((a, b) => b[0] - a[0]).slice(0, t3B(it) ? 2 : 1).forEach(([, h]) => {
          h.ncSeen = h.ncSeen || new Set(); h.ncSeen.add('doll' + key(it.x, it.y));
          ydNcLure(h, it.x, it.y, 'doll', 12, it, pw * cpow);
          if (t3(it)) setStatus(h, 'marked', 8, 'weepdoll');
          say(h, pick(SAY.ncDoll), 3); hit++;
        });
        break;
      }
      case 'frostbreath':
        it.cd = cd; it.anim = 0.6; fxTiles(area, '170,225,255', 0.6);
        list.forEach(h => {
          const wet = statusOn(h, 'wet');
          ydDnEvent('frost', h, it); setStatus(h, 'slow', 2 * lvlDur(it), 'frostbreath'); addFear(h, 12 * pw * cpow, 'frostbreath');
          if (wet && setStatus(h, 'root', 1.25 * lvlDur(it), 'frostbreath')) { clearStatus(h, 'wet'); h.frostUntil = h.rootUntil; reaction(h, 'frost'); }
          else floatHero(h, L('Mróz!', 'Frost!'), '#bfe8ff', 13, -0.6);
          if (t3B(it)) h.blindUntil = Math.max(h.blindUntil || -1, fl.time + 4);
          hit++;
        });
        break;
      case 'stormjar': {
        it.cd = cd; it.anim = 0.5; it.ncQ = 0;
        const all = T && T.length ? T : list.filter(h => statusOn(h, 'wet')), struck = new Set(all);
        shake = Math.max(shake, 0.12); if (all.length) ydDnEvent('spark', null, it);
        all.slice().sort((a, b) => statusOn(b, 'wet') - statusOn(a, 'wet')).forEach(h => {
          const p = heroPos(h), wet = statusOn(h, 'wet');
          fxLine(it.x + 0.5, it.y + 0.5, p.x, p.y, 0.32, '170,215,255');
          const oily = statusOn(h, 'oiled');   // Iskra
          if (wet || oily || t3(it)) damage(h, 32 * D * pw * (wet || oily ? 1 : 0.5), it, cpow, struck);
          if (!h.dead) { setStatus(h, 'slow', 2.5 * lvlDur(it), 'stormjar'); addFear(h, 14 * pw * cpow, 'stormjar'); } hit++;
        });
        break;
      }
      case 'pushfloor':
        it.cd = cd; it.anim = 0.7;
        (T || []).slice(0, 1).forEach(h => {
          const to = ydNcPushTo(h, it); if (!to) return;
          ydNcFreeHands(h);
          h.ncPushImm = fl.time + 4; h.path = []; h.nx = to[0]; h.ny = to[1]; h.prog = 0; h.sliding = true; h.passing = null; h.ncLand = t3B(it) ? 2 : 1; ydDnEvent('push', h, it);
          const pts = addPts(GZ.web * depthMult(h.room) * loneMult(h), 'dmgPts', h); bt('pushfloor').pts += pts;
          addFear(h, 16 * pw * cpow, 'pushfloor'); damage(h, BASE_DMG.pushfloor * D * pw, it, cpow); hit++; if (h.dead) return;
          floatHero(h, L('Z powrotem!', 'Back you go!'), '#e2c98f', 13, -0.7); say(h, pick(SAY.ncPush), 3, null, 'loud');
        });
        break;
      case 'boulder':
        it.cd = cd; it.anim = 0.5; shake = Math.max(shake, 0.15); hit = -1;
        wallDirs(it.x, it.y).forEach(d => {
          let n = 0; while (n < 13 && walkable(it.x + d[0] * (n + 1), it.y + d[1] * (n + 1))) n++;
          if (n) (fl.rolls || (fl.rolls = [])).push({ it, x: it.x, y: it.y, dx: d[0], dy: d[1], len: n, pos: 0.2, back: false, hit: new Set(), pw, cpow });
        });
        break;
      case 'junkheap':
        it.cd = cd; it.anim = 0.6; shake = Math.max(shake, 0.12); fxTiles(area, '176,150,110', 0.5);
        list.forEach(h => {
          damage(h, 30 * D * pw, it, cpow); hit++; if (h.dead) return;
          setStatus(h, 'slow', 2.5 * lvlDur(it), 'junkheap'); h.blindUntil = Math.max(h.blindUntil || -1, fl.time + 2.5);
          if (t3(it)) setStatus(h, 'root', 1.5, 'junkheap');
          if (t3B(it)) { addFear(h, 15 * pw * cpow, 'junkheap'); floatHero(h, L('Szczur!', 'A rat!'), '#c9b48a', 12, -0.9); }
        });
        burst(it.x + 0.5, it.y + 0.5, '#b09a70', 16);
        break;
      case 'jailer': {
        it.cd = cd; it.anim = 0.4;
        const h = (T || []).sort((a, b) => (b.crystal ? 1 : 0) - (a.crystal ? 1 : 0) || a.hp - b.hp)[0];
        if (h) {
          damage(h, 20 * D * base * pw, actSrc('jailer'), cpow); hit++;
          if (!h.dead && setStatus(h, 'root', t3(it) ? 3.5 : 2, 'jailer')) { floatHero(h, L('Kajdany!', 'Manacles!'), '#c9d5e2', 13, -0.6); ydDnEvent('cuff', h, it); say(h, pick(SAY.ncCuffs), 3, null, 'loud'); }
        }
        break;
      }
      case 'mourner':
        it.cd = cd; it.anim = 0.6;
        (T || []).sort((a, b) => a.courage - a.fear - b.courage + b.fear).slice(0, t3(it) ? 2 : 1).forEach(h => {
          const p = heroPos(h); fxLine(it.gx ?? it.x + 0.5, it.gy ?? it.y + 0.5, p.x, p.y, 0.4, '150,190,215');
          setStatus(h, 'marked', 5, 'mourner'); addFear(h, 5 * pw * cpow, 'mourner');
          if (t3B(it)) h.ncGrief = fl.time + 5;
          floatHero(h, L('Opłakan' + (h.female ? 'a' : 'y'), 'Mourned'), '#a9cfe0', 13, -0.7); say(h, pick(SAY.ncMourned), 3); hit++;
        });
        break;
      case 'jelly': {
        it.cd = cd; it.anim = 0.5;
        const h = (T || []).sort((a, b) => (b.foe === it) - (a.foe === it))[0];
        if (h) { damage(h, 6 * D * base * pw, actSrc('jelly'), cpow); if (!h.dead) ydNcSwallow(it, h); hit++; }
        break;
      }
      case 'slaggolem': case 'bridgetroll': {
        const slag = it.type === 'slaggolem';
        it.cd = cd; it.anim = 0.45; shake = Math.max(shake, 0.16); fxTiles(area, slag ? '255,140,60' : '170,150,120', 0.4);
        (slag ? list : list.filter(h => !ydNcPaid(h, it))).forEach(h => {
          damage(h, (slag ? 38 : 34) * D * base * pw, actSrc(it.type), cpow); hit++;
          if (slag && t3(it) && !h.dead) setStatus(h, 'burn', 3, 'slaggolem');
        });
        break;
      }
      case 'hoarder': {
        it.cd = cd; it.anim = 0.5;
        const want = h => (h.trait === 'greedy' ? 4 : 0) + (h.type === 'thief' ? 2 : 0) + Math.min(2, (h.gold || 0) * 0.3) - (h === leader() ? 1 : 0);
        const h = (T || []).sort((a, b) => want(b) - want(a))[0];
        if (h) {
          (h.ncSeen || (h.ncSeen = new Set())).add('coins' + key(it.homeX ?? it.x, it.homeY ?? it.y));
          ydNcLure(h, it.x, it.y, 'coins', 6, it, 1); ydDnEvent('coins', h, it);
          greedOrbs(it.x, it.y, addGreed(0.06 * pw * mods.greedMult / (1 + 0.15 * (fl.stats.lootSeen || 0))));
          if (t3B(it)) setStatus(h, 'marked', 8, 'hoarder');
          burst(it.x + 0.5, it.y + 0.5, '#f2b94b', 10); say(h, pick(SAY.ncCoins), 3); hit++;
        }
        break;
      }
      case 'mara':
        it.cd = cd; it.anim = 0.6; fxTiles(area, '120,90,160', 0.5);
        list.forEach(h => { addFear(h, 25 * pw * cpow * (h.state === 'rest' ? 2 : 1), 'mara'); floatHero(h, L('Zmora!', 'Nightmare!'), '#c3b2ff', 13, -0.6); hit++; });
        break;
    }
    return hit;
  }
  // Another trap went off: the storm jars of its room charge, a golem and a jelly take what it was made of.
  function ydNcAfterFire(it, area) {
    if (!TRAPS[it.type]) return;
    ydDnAfterFire(it);
    const r = slotRoom(it.type, it.x, it.y), dt = DMG_OF[it.type];
    const water = it.type === 'flood', fire = dt === 'fire', oil = it.type === 'oilslick' || it.type === 'tar', venom = it.type === 'miasma' || dt === 'poison';
    fl.items.forEach(o => {
      if (o === it) return;
      if (o.type === 'stormjar' && !o.disabled && roomOf(o.x, o.y) === r) {
        const n = t3B(o) ? 2 : 3;
        if ((o.ncQ || 0) < n) {
          o.ncQ = (o.ncQ || 0) + 1; fxLine(it.x + 0.5, it.y + 0.5, o.x + 0.5, o.y + 0.5, 0.25, '150,200,255');
          floatTile(o.x, o.y, o.ncQ >= n ? L('Naładowany!', 'Charged!') : o.ncQ + '/' + n, '#9fd6ff', 13, -0.8);
        }
      } else if (o.type === 'slaggolem' && ydNcAct(o) && roomOf(o.x, o.y) === r) {
        if (fire && !(o.ncHot > fl.time)) {
          o.ncHot = fl.time + 1; const a = Math.min(o.max - o.hp, 0.25 * o.max);
          if (a > 0) { o.hp += a; floatTile(o.x, o.y, '+' + Math.round(a), '#ff9a3c', 14, -0.8); burst(o.x + 0.5, o.y + 0.5, '#ff9a3c', 10); fl.stats.slagHeal = (fl.stats.slagHeal || 0) + a; }
        }
        if (water) ydNcQuench(o);
      } else if (o.type === 'jelly' && ydNcAct(o)) {
        if (!(water && roomOf(o.x, o.y) === r) && !area.some(t => t[0] === o.x && t[1] === o.y)) return;
        ydNcSoak(o, water ? 'wet' : oil ? 'oiled' : fire ? 'burn' : venom ? 'poison' : null, dt === 'blunt');
      }
    });
  }
  function ydNcQuench(m) {
    if (ydNcStill(m)) return;
    m.ncStop = fl.time + 3; fl.stats.quenched = (fl.stats.quenched || 0) + 1; floatTile(m.x, m.y, L('Ostygł!', 'Quenched!'), '#9fd6ff', 14, -0.9);
    const h = alive().filter(o => o.room === roomOf(m.x, m.y)).sort((a, b) => ydNcCheb(m, a) - ydNcCheb(m, b))[0];
    fxTiles(roomTilesNear(m.x, m.y, 1.5, roomOf(m.x, m.y)), '225,235,240', 0.7);
    if (h && ydNcCheb(m, h) <= 2) steamCloud(h);
  }
  const ydNcStill = m => !!m && m.type === 'slaggolem' && fl.time < (m.ncStop || -1);
  function ydNcSoak(m, k, blunt) {
    if (k) m.ncSoak = k;
    if (blunt && m.ncIn != null) ydNcSpit(byId(m.ncIn), true);
  }
  // Weapons and spells on the new monsters: who cannot touch them, and the crust of the golem.
  const ydNcUntouch = (m, by) => (m.type === 'mourner' || m.type === 'mara') && !!by && by.type !== 'priest' && by.type !== 'mage';
  function ydNcHurt(m, dmg, by) {
    if (ydNcUntouch(m, by)) return 0;
    const spell = by && (by.type === 'mage' || by.type === 'alchemist' || by.type === 'priest');
    if (m.type === 'slaggolem' && t3B(m) && by && !spell) dmg *= 0.75;
    if (m.type === 'jelly' && by && (by.type === 'mage' || by.type === 'alchemist')) ydNcSoak(m, 'burn');
    return dmg;
  }
  function ydNcMelee(m, h, dt) {
    if (m.type === 'slaggolem' && t3(m) && Math.random() < dt / 2) setStatus(h, 'burn', 3, 'slaggolem');
  }
  // Naoliwione zamki
  function ydNcCd(it) {
    return (it.type === 'cage' || it.type === 'snare') && ydNcRoomHas('jailer', slotRoom(it.type, it.x, it.y), t3B) ? 0.7 : 1;
  }
  const ydNcJailed = h => !!ydNcRoomHas('jailer', h.room, m => ydNcCheb(m, h) <= 3);
  // A snare opened under the jailer's eye takes a second longer (called twice a second).
  function ydNcSlowFree(h, t) {
    if (!ydNcJailed(t)) return false;
    h.ncFree = (h.ncFree || 0) + 1;
    if (h.ncFree >= 3) { h.ncFree = 0; return false; }
    return true;
  }

  /* ---- the door without a knob ---- */
  function ydNcAtDoor(h, it) {
    if (!ydNcRunning(h) || (h.ncSeen && h.ncSeen.has('door' + key(it.x, it.y))) || h.sliding) return false;
    if (h.x === it.x && h.y === it.y) return false;
    const to = h.nx !== null ? [h.nx, h.ny] : h.path && h.path[0];
    return !!to && to[0] === it.x && to[1] === it.y && Math.abs(h.x - it.x) + Math.abs(h.y - it.y) === 1;
  }
  const ydNcHeld = h => !!h.ncHold && fl.time < h.ncHold.until;
  function ydNcDoor(h, n) {   // true: he does not step there yet
    const H = h.ncHold; if (!H) return false;
    if (fl.time < H.until && ydNcRunning(h)) { if (n[0] !== H.x || n[1] !== H.y) return false; tacticalCue(h, 'strike', 0.5); return true; }
    h.ncHold = null;
    if (n[0] === H.x && n[1] === H.y) { floatHero(h, L('Zamek puścił!', 'The lock gave way!'), '#ffd27a', 13, -0.8); burst(H.x + 0.5, H.y + 0.5, '#c9a46a', 8); fl.stats.ncLocks = (fl.stats.ncLocks || 0) + 1; }
    return false;
  }

  /* ---- called somewhere: the doll, the coins, runaway loot, the idol, the heavy chest ---- */
  function ydNcLure(h, x, y, kind, dur, src, k) {
    h.ncLure = { x, y, kind, until: fl.time + dur, src: src || null, k: k || 1 };
    if (h.state === 'talk' || h.state === 'wait' || h.state === 'loot') h.state = 'walk';
    h.lootIt = null; h.talkUntil = Math.min(h.talkUntil || -1, fl.time); h.path = []; h.needPlan = true; fl.stats.ncLured = (fl.stats.ncLured || 0) + 1; ydDnEvent('lure', h); tl('nl', h.id, kind);
  }
  const ydNcLured = h => !!h.ncLure && fl.time < h.ncLure.until && !ydNcBusy(h) && h.state !== 'fight';
  function ydNcLureGoal(h) {   // the search to use and the tile next to what calls him
    const q = h.ncLure, b = bfs(h.x, h.y, { noDanger: true });
    const own = q.y * WW + q.x, spots = DIRS8.map(d => [q.x + d[0], q.y + d[1]]).filter(t => walkable(t[0], t[1]) && !heroBlock(h, t[0], t[1])).map(t => t[1] * WW + t[0]);
    return { b, goal: q.kind === 'loot' && b.dist[own] >= 0 ? own : nearestOf(b, spots) };
  }
  function ydNcLureTick(h) {
    const q = h.ncLure; if (!q) return;
    if (!ydNcLured(h)) { h.ncLure = null; h.needPlan = true; return; }
    if (h.nx !== null || Math.max(Math.abs(h.x - q.x), Math.abs(h.y - q.y)) > (q.kind === 'loot' ? 0 : 1)) return;
    if (q.kind === 'chest') {
      const it = fl.items.get(key(q.x, q.y));
      if (!it || !alive().some(o => o !== h && o.state === 'loot' && o.lootIt === it)) { h.ncLure = null; h.needPlan = true; return; }
      h.state = 'wait'; h.timer = 0.4; h.path = []; lookAt(h, q.x, q.y); tacticalCue(h, 'help', 0.5); return;
    }
    h.ncLure = null; h.needPlan = true; h.path = [];
    if (q.kind === 'doll') {
      const it = q.src, prev = fl.firing;
      if (!it || it.disabled || fl.items.get(key(it.x, it.y)) !== it) return;
      it.anim = 0.8; lookAt(h, q.x, q.y); h.state = 'wait'; h.timer = 1; ydDnEvent('doll', h, it);
      fl.firing = it; try { addFear(h, 28 * q.k, 'weepdoll'); } finally { fl.firing = prev; }
      bt('weepdoll').hits++; floatHero(h, L('Ona żyje!', 'It is alive!'), '#c3b2ff', 14, -0.8); say(h, pick(SAY.ncDollScare), 4, null, 'loud'); learnTrap(it, 'seen', h);
    } else if (q.kind === 'idol') {
      h.state = 'wait'; h.timer = 6; lookAt(h, q.x, q.y); tacticalCue(h, 'drink', 3); say(h, pick(SAY.ncIdol), 3);
      floatHero(h, L('Pije... z kamienia', 'Drinking... from a stone'), '#ff9aa4', 13, -0.8); fl.stats.ncIdols = (fl.stats.ncIdols || 0) + 1; ydDnEvent('idol', h);
    } else if (q.kind === 'coins') { h.state = 'wait'; h.timer = 1.5; lookAt(h, q.x, q.y); }
  }

  /* ---- pushed back, rolled over, swallowed ---- */
  function ydNcFreeHands(h) {
    h.state = 'walk'; h.foe = null; h.item = null; h.lootIt = null; h.smashIt = null; h.disarmT = null; h.huddle = false; h.toSafe = false; h.needPlan = true;
  }
  function ydNcPushTo(h, it) {
    const d = h.ldx || h.ldy ? [-Math.sign(h.ldx || 0), h.ldx ? 0 : -Math.sign(h.ldy || 0)] : null, n = t3(it) ? 4 : 2;
    const go = d => {
      let to = null;
      for (let k = 1; k <= n; k++) {
        const x = it.x + d[0] * k, y = it.y + d[1] * k, g = fl.items.get(key(x, y));
        if (!passable(x, y) || isExitTile(x, y) || (x === fl.heart.x && y === fl.heart.y) || (g && MONSTERS[g.type] && !DRIFT[g.type] && g.hp > 0)) break;
        if (!heroBlock(h, x, y)) to = [x, y];
      }
      return to;
    };
    return d ? go(d) : DIRS.map(go).find(Boolean) || null;
  }
  function ydNcLanded(h) {
    const k = h.ncLand; h.ncLand = 0;
    if (k === 2) setStatus(h, 'dazed', 2, 'pushfloor');
    [...fl.items.values()].forEach(o => {
      if (h.dead || h.gone || !TRAPS[o.type] || o.type === 'pushfloor' || o.type === 'knobless' || o.type === 'weepdoll' || !areaOf(o).some(t => t[0] === h.x && t[1] === h.y) || !checkWanted(o)) return;
      if (fire(o, (memPw(o) || mods.okPw) * ydDnLand())) { fl.stats.ncPushed = (fl.stats.ncPushed || 0) + 1; ydDnEvent('land', h, o); }
    });
  }
  const YD_ROLL = 6.5;
  function ydNcRolls(dt) {
    if (!fl.rolls || !fl.rolls.length) return;
    fl.rolls = fl.rolls.filter(o => {
      o.pos += (o.back ? -1 : 1) * YD_ROLL * dt;
      const x = o.x + o.dx * o.pos, y = o.y + o.dy * o.pos, prev = fl.firing;
      fl.firing = o.it;
      try {
        alive().forEach(h => {
          if (o.hit.has(h.id)) return;
          const p = heroPos(h); if (Math.abs(p.x - x - 0.5) > 0.62 || Math.abs(p.y - y - 0.5) > 0.62) return;
          o.hit.add(h.id); damage(h, 40 * S.dmg * o.pw * (o.back ? 0.5 : 1) * ydDnRoll(o), o.it, o.cpow); bt('boulder').hits++;
          if (!h.dead && t3B(o.it)) setStatus(h, 'dazed', 3, 'boulder');
          const m = o.it.w; if (m) m.h++;
        });
        fl.items.forEach(m => { if (m.type === 'jelly' && ydNcAct(m) && Math.abs(m.x - x) < 0.6 && Math.abs(m.y - y) < 0.6) ydNcSoak(m, null, true); });
      } finally { fl.firing = prev; }
      if (!o.back && o.pos >= o.len) {
        shake = Math.max(shake, 0.12); burst(o.x + o.dx * o.len + 0.5, o.y + o.dy * o.len + 0.5, '#a49a88', 10);
        if (!t3(o.it)) return false;
        o.back = true; o.hit = new Set(); o.pos = o.len;
      }
      return !(o.back && o.pos <= 0.2);
    });
  }
  function ydNcSwallow(m, h) {
    ydNcFreeHands(h);
    h.nx = null; h.ny = null; h.prog = 0; h.path = []; h.sliding = false; h.ncLure = null;
    h.gone = true; h.state = 'fallen'; h.outR = realNow; h.outKind = 'fall';
    h.swallow = { until: fl.time + (t3(m) ? 7 : 5), by: m }; h.fallUntil = h.swallow.until;
    m.ncIn = h.id; m.ncSoak = m.ncSoak || 'poison'; fl.stats.swallowed = (fl.stats.swallowed || 0) + 1; ydDnEvent('gulp', h, m); tl('sw', h.id);
    if (h.crystal) crystalReturns(h);
    const P = fl.party; if (P.leaderId === h.id) P.leaderId = -1; if (P.scoutId === h.id) P.scoutId = -1; if (P.scoutMate === h.id) P.scoutMate = -1; h.split = false;
    addFear(h, 12, 'jelly'); say(h, pick(SAY.ncGulp), 4, null, 'loud'); floatTile(m.x, m.y, L('Mlask!', 'Gulp!'), '#a7d8a0', 15, -1);
    const pts = addPts(GZ.cage * depthMult(roomOf(m.x, m.y)), 'dmgPts', h); bt('jelly').pts += pts;
  }
  // Out he comes, in whatever the jelly was in last.
  function ydNcSpit(h, early) {
    if (!h || !h.swallow) return;
    const m = h.swallow.by, soak = m.ncSoak || 'poison'; h.swallow = null; m.ncIn = null;
    const free = DIRS8.map(d => [m.x + d[0], m.y + d[1]]).filter(t => walkable(t[0], t[1]) && !heroBlock(h, t[0], t[1]) && !(fl.items.get(key(t[0], t[1])) && MONSTERS[fl.items.get(key(t[0], t[1])).type]));
    const t = free.length ? pick(free) : [h.x, h.y];
    h.x = t[0]; h.y = t[1]; h.tx = t[0]; h.ty = t[1]; h.gone = false; h.state = 'walk'; h.needPlan = true; h.inR = realNow; h.outKind = null;
    h.ncSwallowImm = fl.time + 8; ydDnEvent('spit', h, m); h.lost = false; h.noPathT = 0;
    visitGuardRoom(h, roomOf(h.x, h.y)); reveal(h);
    if (soak === 'wet') setStatus(h, 'wet', 6, 'jelly'); else if (soak === 'oiled') setStatus(h, 'oiled', 6, 'jelly'); else if (soak === 'burn') setStatus(h, 'burn', 3, 'jelly'); else setStatus(h, 'poison', 1, 'jelly');
    if (t3B(m)) setStatus(h, 'poison', 2, 'jelly');
    floatTile(m.x, m.y, early ? L('Wypluła!', 'Spat out!') : L('Tfu!', 'Ptooey!'), '#a7d8a0', 14, -1); say(h, pick(SAY.ncSpit), 3); m.ncSoak = null;
  }
  function ydNcInside(h) {   // updateHero of a swallowed one; true: nothing else happens to him
    if (!h.swallow) return false;
    const m = h.swallow.by;
    if (fl.time >= h.swallow.until || m.hp <= 0 || fl.items.get(key(m.x, m.y)) !== m) ydNcSpit(h, m.hp <= 0);
    return true;
  }

  /* ---- the bridge troll's toll ---- */
  const ydNcTollKey = m => 'toll' + key(m.homeX ?? m.x, m.homeY ?? m.y);
  const ydNcPaid = (h, m) => !!h.ncSeen && h.ncSeen.has(ydNcTollKey(m));
  // 0: he fights as usual, 1: he stands there paying, 2: he may walk past
  function ydNcToll(h, m) {
    if (m.type !== 'bridgetroll') return 0;
    if (ydNcPaid(h, m)) {
      if (h.ncPay != null) { h.ncPay = null; h.needPlan = true; }
      return h.intent === 'fight' ? 0 : 2;
    }
    const loot = h.inv.filter(x => x.src === 'loot' || x.src === 'relic');
    if (h.crystal || h.boss === 'final' || h.intent === 'fight' || !(h.gold > 0 || loot.length)) return 0;
    const dur = t3(m) ? 5 : 3, lose = x => { if (x) h.inv.splice(h.inv.indexOf(x), 1); };
    if (h.gold > 0) h.gold = t3(m) ? 0 : h.gold - 1; else lose(loot[0]);
    if (t3B(m) && h.inv.length) lose(pick(h.inv));
    (h.ncSeen || (h.ncSeen = new Set())).add(ydNcTollKey(m));
    h.ncPay = fl.time + dur; h.state = 'wait'; h.timer = dur; h.path = []; lookAt(h, m.x, m.y);
    tacticalCue(m, 'rally', 1); burst(m.x + 0.5, m.y + 0.5, '#f2b94b', 8);
    floatTile(m.x, m.y, L('Myto!', 'Toll!'), '#f2b94b', 15, -1); say(h, pick(SAY.ncToll), 3); fl.stats.tolls = (fl.stats.tolls || 0) + 1; ydDnEvent('toll', h, m); tl('tn', h.id);
    const pts = addPts(GZ.web * depthMult(h.room), 'dmgPts', h); bt('bridgetroll').passivePts += pts;
    return 1;
  }

  /* ---- the ones who fly ---- */
  function ydNcDriftTarget(m, crew, dist) {
    let best = null, bs = -1e9;
    crew.forEach(h => {
      const low = m.type === 'mourner' ? 60 * (1 - (h.courage - h.fear) / 100) : h.state === 'rest' ? 200 : t3B(m) && (rooted(h) || caged(h)) ? 120 : 0;
      const sc = low - dist(h); if (sc > bs) { bs = sc; best = h; }
    });
    return best;
  }
  function ydNcDriftNear(m, h, dd, dt) {
    if (m.type === 'mourner') { if (dd <= 1.6) { sawAdd(h, itemTags(m)); addFear(h, 1.5 * dt, 'mourner'); } return; }
    const asleep = h.state === 'rest', held = t3B(m) && (rooted(h) || caged(h));
    if (dd <= 1.1 && (asleep || held)) {
      sawAdd(h, itemTags(m)); addFear(h, 6 * dt, 'mara'); m.ncSit = fl.time + 0.3;
      if (asleep && h.ncMara !== h.restAt) {
        h.ncMara = h.restAt; h.ncHeavy = t3(m) ? 1 : 0;
        const P = fl.party;
        if (h.napUntil > fl.time) h.napUntil += 4;
        if (P.restSince > 0 && P.ncMara !== P.retreatLock) { P.ncMara = P.retreatLock; P.restSince = Math.min(fl.time, P.restSince + 4); }
        say(h, pick(SAY.ncMara), 2); fl.stats.maraRests = (fl.stats.maraRests || 0) + 1; ydDnEvent('mara', h, m);
      }
    } else if (dd <= 1.6 && !asleep) { sawAdd(h, itemTags(m)); addFear(h, 3.5 * dt, 'mara'); }
  }

  /* ---- the hoarder ---- */
  function ydNcHoard(m, s, occupied) {   // from ydGroundTick, standing on a tile, nobody fighting him
    const r = roomOf(m.x, m.y), hx = m.homeX ?? m.x, hy = m.homeY ?? m.y;
    s.next = fl.time + 0.25;
    if (m.ncCarry) {
      const q = m.ncTo;
      if (q && Math.abs(m.x - q[0]) + Math.abs(m.y - q[1]) <= 1) { ydNcPutDown(m, q); return; }
      if (!q || ++m.ncTry > 12 || !ydBeginStep(m, s, ydRoute(m, { tx: q[0], ty: q[1], range: 1 }, false, occupied, false), 'chase')) if (!q || m.ncTry > 12) ydNcPutDown(m, null);
      return;
    }
    if ((m.ncRuns || 0) < (t3(m) ? 2 : 1)) {
      let it = null, bd = 1e9;
      fl.items.forEach(o => {
        if (!LOOT_KIND[o.type] || o.type === 'bait' || o.body != null || o.dropped || o.homeX != null || o.seenWave !== run.wave || roomOf(o.x, o.y) !== roomOf(hx, hy)) return;
        if (alive().some(h => h.lootIt === o)) return;
        const d = Math.abs(o.x - m.x) + Math.abs(o.y - m.y); if (d < bd) { bd = d; it = o; }
      });
      if (it && r === roomOf(hx, hy)) {
        if (bd > 1) { ydBeginStep(m, s, ydRoute(m, { tx: it.x, ty: it.y, range: 1 }, false, occupied, false), 'chase'); return; }
        const rooms = nbrRooms(r).filter(q => q >= 0 && fl.rooms[q] && fl.rooms[q].kind === 'room' && q !== fl.heart.room);
        const tiles = rooms.length ? fl.rooms[pick(rooms)].tiles.filter(t => ydNcFreeTile(t[0], t[1])) : [];
        if (!tiles.length) return;
        fl.items.delete(key(it.x, it.y)); it.homeX = it.x; it.homeY = it.y; m.ncCarry = it; m.ncTo = pick(tiles); m.ncTry = 0; m.ncRuns = (m.ncRuns || 0) + 1;
        m.ncChase = alive().filter(h => h.room === r && !ydNcBusy(h) && !h.lost && h.state !== 'fight' && (h.trait === 'greedy' || h.type === 'thief')).map(h => h.id);
        tacticalCue(m, 'repair', 0.5); floatTile(m.x, m.y, L('Moje!', 'Mine!'), '#f2b94b', 15, -0.9); fl.stats.hoards = (fl.stats.hoards || 0) + 1; ydDnEvent('hoard', null, m); tl('hd', m.x, m.y); replanAll();
        const w = byId(m.ncChase[0]) || alive().find(h => h.room === r); if (w) say(w, pick(SAY.ncThief), 4, null, 'loud');
        return;
      }
    }
    if (hx !== m.x || hy !== m.y) ydBeginStep(m, s, ydRoute(m, { tx: hx, ty: hy, range: 0 }, false, occupied, false), 'return');
  }
  const ydNcFreeTile = (x, y) => walkable(x, y) && slotOf(x, y) === 'floor' && !fl.items.has(key(x, y)) && !ydFloorBusy(x, y);
  function ydNcPutDown(m, at) {
    const it = m.ncCarry; if (!it) return;
    let t = at && ydNcFreeTile(at[0], at[1]) ? at : null;
    if (!t) { const R = fl.rooms[roomOf(m.x, m.y)], c = (R ? R.tiles : []).filter(q => ydNcFreeTile(q[0], q[1])).sort((a, b) => Math.hypot(a[0] - m.x, a[1] - m.y) - Math.hypot(b[0] - m.x, b[1] - m.y)); t = c[0]; }
    if (!t) return;
    m.ncCarry = null; m.ncTo = null; it.x = t[0]; it.y = t[1]; fl.items.set(key(it.x, it.y), it); burst(it.x + 0.5, it.y + 0.5, '#f2b94b', 8);
    (m.ncChase || []).forEach(id => {
      const h = byId(id); if (!h || ydNcBusy(h) || h.state === 'fight') return;
      ydNcLure(h, it.x, it.y, 'loot', 14, m, 1); if (t3B(m)) setStatus(h, 'marked', 8, 'hoarder');
    });
    m.ncChase = null; replanAll();
  }
  function ydNcCarryHome() {   // before a save and before the next build: nothing stays in his hands
    const items = run && run.items; if (!items) return;
    [...items.values()].forEach(m => {
      const it = m.ncCarry; if (!it) return; m.ncCarry = null; m.ncTo = null;
      let x = it.homeX, y = it.homeY;
      if (items.has(key(x, y))) { const R = fl && fl.rooms[roomOf(x, y)], t = (R ? R.tiles : []).find(q => ydNcFreeTile(q[0], q[1])); if (t) { x = t[0]; y = t[1]; } }
      it.x = x; it.y = y; it.homeX = it.homeY = null; items.set(key(x, y), it);
    });
  }

  /* ---- a chest for two ---- */
  function ydNcChest(h, it) {   // how long he alone would need; and he calls someone
    const o = alive().filter(q => q !== h && q.room === h.room && !ydNcBusy(q) && !q.lost && !q.ncLure && q.callFor == null && q.state !== 'fight' && q.state !== 'loot' && q.state !== 'rest').sort((a, b) => hdist(a, h) - hdist(b, h))[0];
    if (o) { ydNcLure(o, it.x, it.y, 'chest', 14, it, 1); say(h, pick(SAY.ncChest), 3); }
    return 12;
  }
  const ydNcHelper0 = (h, it) => alive().find(o => o !== h &&
    !(o.stunUntil > fl.time) && !caged(o) && !panicking(o) && !exiting(o) && canSee(h,o) && o.ncLure && o.ncLure.kind === 'chest' && o.ncLure.src === it && hdist(o, h) <= 1.6) || null;
  const ydNcLootK = h => h.lootIt && h.lootIt.type === 'heavychest' && ydNcHelper0(h, h.lootIt) ? 2 : 1;
  function ydNcChestDone(h, o) {
    fl.stats.chests = (fl.stats.chests || 0) + 1; ydDnEvent('chest', h, o, h.room);
    if (!o || o.dead) return;
    o.ncLure = null; o.needPlan = true;
    if (Math.random() >= 0.5) return;
    fl.party.morale = Math.max(0.15, fl.party.morale - 0.05); say(o, pick(SAY.ncOffended), 4); floatHero(o, L('Obraza!', 'Offended!'), '#ff9a9a', 13, -0.8);
  }

  /* ---- Głodny gargulec: a bomb thrown in his room ends up in his mouth, and then back with whoever threw it ---- */
  const YD_GULP = { eat: 0.35, chew: 1.1, land: 1.45 };   // seconds after the throw: it is in his mouth, he spits it out, it lands
  const ydNcGargoyle = r => inB('gargoyle', r) ? [...fl.items.values()].find(o => o.type === 'gargoyle' && !o.broken && roomOf(o.x, o.y) === r) || null : null;
  const ydNcBombShy = (h, r) => !!(h.ncSeen && h.ncSeen.has('gargoyle')) && inB('gargoyle', r);
  function ydNcBombEaten(h, bomb, r) {
    const it = ydNcGargoyle(r); if (!it) return false;
    const a = heroPos(h);
    afx('throw', a.x, a.y, { x2: it.x + 0.5, y2: it.y + 0.5, col: '#ffb35c', d: 'bomb', m: 'gulp' });
    (fl.ncBombs || (fl.ncBombs = [])).push({ x: it.x, y: it.y, room: r, h: h.id, tx: h.tx, ty: h.ty, k: Math.sqrt(Math.min(4, bomb.r || 1)), at: fl.time, fed: false, out: false });
    fl.stats.bombsEaten = (fl.stats.bombsEaten || 0) + 1;
    ydDnEvent('bomb', h, it, r);
    alive().forEach(o => { if (o === h || o.room === r) (o.ncSeen || (o.ncSeen = new Set())).add('gargoyle'); });
    return true;
  }
  function ydNcBombs() {
    if (!fl.ncBombs || !fl.ncBombs.length) return;
    fl.ncBombs = fl.ncBombs.filter(b => {
      const t = fl.time - b.at, h = alive().find(o => o.id === b.h);
      if (!b.fed && t >= YD_GULP.eat) { b.fed = true; floatTile(b.x, b.y, L('Połknięta!', 'Swallowed!'), '#ffcf8a', 14, -0.9); }
      if (t < YD_GULP.chew) return true;
      if (!b.out) {   // the aim is taken here; a hero gone in the meantime gets it where he last stood
        b.out = true; if (h && !h.gone) { b.tx = h.tx; b.ty = h.ty; }
        afx('throw', b.x + 0.5, b.y + 0.5, { x2: b.tx + 0.5, y2: b.ty + 0.5, col: '#ffb35c', d: 'bomb', z: 0.5 });
      }
      if (h && !h.gone && Math.max(Math.abs(h.tx - b.tx), Math.abs(h.ty - b.ty)) <= 2) { b.tx = h.tx; b.ty = h.ty; }   // a step aside does not save him
      if (t < YD_GULP.land) return true;
      const src = { kind: 'trap', type: 'gargoyle', x: b.x, y: b.y };
      burst(b.tx + 0.5, b.ty + 0.5, '#ff9a3c', 18); shake = Math.max(shake, 0.14); floatTile(b.tx, b.ty, L('Zwrot!', 'Returned!'), '#ffb35c', 14, -0.7);
      for (const o of alive()) {
        if (o.gone || Math.max(Math.abs(o.tx - b.tx), Math.abs(o.ty - b.ty)) > 1) continue;
        const own = o.id === b.h;
        bt('gargoyle').hits++; damage(o, (own ? 40 : 20) * S.dmg * b.k, src);
        if (own && !o.dead) { ydDnEvent('bombBack', o, null, b.room); say(o, pick(SAY.ncBombBack), 4); }
      }
      return false;
    });
  }

  /* ---- objects and room effects, every step ---- */
  function ydNcTick(dt) {
    ydNcRolls(dt); ydNcBombs();
    fl.items.forEach(m => { if (m.ncCarry && m.hp <= 0) ydNcPutDown(m, null); if (m.type === 'knobless' && m.ncShut && fl.time >= m.ncShut) m.ncShut = 0; });
    fl.ncT = (fl.ncT || 0) - dt; if (fl.ncT > 0) return; fl.ncT = 0.5;
    if (fl.fearless) return;
    const P = fl.party, done = fl.ncDone || (fl.ncDone = new Set()), L = leader();
    if (L && !L.lost && L.room >= 0 && fl.rooms[L.room].kind === 'room' && !goingOut() && P.plan !== 'retreat') {
      const r = L.room;
      if (inB('signpost', r) && !done.has('sign' + r) && ydNcSigns().includes(r) && talk(6, [pick(SAY.ncSignA), pick(SAY.ncSignB), pick(SAY.ncSignC)])) {
        done.add('sign' + r); fl.stats.signposts = (fl.stats.signposts || 0) + 1; ydDnEvent('sign', L, null, r); floatHero(L, LL('Którędy?!', 'Which way?!'), '#ffd27a', 14, -0.9);
      }
      const G = run.ncGrave;
      if (inB('gravestone', r) && G && G.wave < run.wave && !done.has('grave') && talk(3, [nameFill(pick(SAY.ncGrave), G)])) {
        done.add('grave'); fl.stats.graves = (fl.stats.graves || 0) + 1; ydDnEvent('grave', L, null, r);
        alive().forEach(h => { if (h.room !== r) return; const knew = (G.mates || []).includes(h.nm[0]); addFear(h, knew ? 25 : 10, 'gravestone'); if (knew) say(h, nameFill(pick(SAY.ncKnew), G), 4); });
      }
      if (inB('falsetracks', r) && !done.has('tracks') && alive().some(h => h.type === 'ranger' && h.room === r && !h.lost) && maybeDetour(L, r, true)) {
        done.add('tracks'); fl.stats.falseTracks = (fl.stats.falseTracks || 0) + 1; ydDnEvent('tracks', L, null, r);
        const o = alive().find(h => h.type === 'ranger' && h.room === r); if (o) say(o, pick(SAY.ncTracks), 4);
      }
    }
    fl.rooms.forEach(R => {   // Zapomnienie
      if (R.rt !== 'oblivion' || R.kind !== 'room' || done.has('obl' + R.id)) return;
      if (fl.heroes.some(h => !h.dead && !h.fled && (h.gone ? h.swallow && roomOf(h.swallow.by.x, h.swallow.by.y) === R.id : h.room === R.id || (h.nx !== null && roomOf(h.nx, h.ny) === R.id)))) { done.add('in' + R.id); return; }
      if (!done.has('in' + R.id)) return;
      done.add('obl' + R.id); ydNcForget(R);
    });
  }
  // At most two signposts work: the first two put up.
  function ydNcSigns() { const out = []; fl.items.forEach(it => { if (it.type === 'signpost' && !it.broken && out.length < 2) out.push(roomOf(it.x, it.y)); }); return out; }
  // They keep only the way from door to door in mind (nobody may be cut off from the exit), the rest is unexplored again.
  function ydNcForget(R) {
    const mine = new Set(R.tiles.map(t => t[1] * WW + t[0])), keep = new Set(), first = R.doors[0];
    const inner = d => DIRS.map(q => (d.y + q[1]) * WW + d.x + q[0]).find(i => mine.has(i) && passable(i % WW, (i / WW) | 0));
    if (first) {
      const s = inner(first), prev = new Map([[s, -1]]), todo = [s];
      if (s !== undefined) for (let k = 0; k < todo.length; k++) for (const q of DIRS) { const n = todo[k] + q[1] * WW + q[0]; if (mine.has(n) && !prev.has(n) && passable(n % WW, (n / WW) | 0)) { prev.set(n, todo[k]); todo.push(n); } }
      R.doors.forEach(d => { for (let i = inner(d); i !== undefined && i >= 0 && prev.has(i); i = prev.get(i)) keep.add(i); });
    }
    mine.forEach(i => { if (!keep.has(i)) fl.known[i] = 0; });
    R.visited = false; R.sensed = false;
    const P = fl.party; if (P.lookRolled) P.lookRolled.delete(R.id); if (P.aheadRoom === R.id) P.aheadRoom = -1;
    fl.items.forEach(it => { if (TRAPS[it.type] && it.detected && !it.disabled && slotRoom(it.type, it.x, it.y) === R.id) it.detected = false; else if (MONSTERS[it.type] && roomOf(it.x, it.y) === R.id) it.trackedW = 0; });
    fl.knowDirty = true; fl.threatDirty = true; fl.stats.forgot = (fl.stats.forgot || 0) + 1; ydDnEvent('forget', null, null, R.id); tl('ob', R.id);
    floatTile(Math.round((R.x0 + R.x1) / 2), Math.round((R.y0 + R.y1) / 2), L('Zapomniane', 'Forgotten'), '#b8c4e8', 15, -0.5);
    const h = alive().find(q => !panicking(q) && !exiting(q)); if (h) fl.party.queueSay.push({ id: h.id, text: pick(SAY.ncForgot), at: fl.time + 0.6, prio: 2, late: 5 });
    replanAll();
  }
  // Every step for every hero on his feet.
  function ydNcHero(h, dt) {
    if (h.ncLure) ydNcLureTick(h);
    if (h.ncHeavy != null && h.state !== 'rest') { if (h.ncHeavy) setStatus(h, 'slow', 4, 'mara'); h.ncHeavy = null; }
    const rt = rtOf(h.room);
    if (rt === 'heat' && fl.time < (h.wetUntil || -1)) h.wetUntil -= dt;
    if (rt === 'draft') {
      if (fl.time < h.burnUntil) { clearStatus(h, 'burn'); fl.stats.blownOut = (fl.stats.blownOut || 0) + 1; floatHero(h, L('Zdmuchnięte', 'Blown out'), '#cfe3ea', 12, -0.6); }
      h.inv.forEach(x => { if (x.type === 'lantern') { if (!(x.outUntil > fl.time)) { floatHero(h, L('Lampa zgasła!', 'Lantern out!'), '#ffe08a', 13, -0.8); fl.stats.lanternOut = (fl.stats.lanternOut || 0) + 1; } x.outUntil = Math.max(x.outUntil || 0, fl.time + 0.5); } });
    }
    if (h.type === 'cultist' && inB('falseidol', h.room) && !ydNcBusy(h) && !h.ncLure && h.state !== 'fight' && !(h.ncSeen && h.ncSeen.has('idol'))) {
      const it = [...fl.items.values()].find(o => o.type === 'falseidol' && !o.broken && roomOf(o.x, o.y) === h.room);
      if (it) { (h.ncSeen || (h.ncSeen = new Set())).add('idol'); ydNcLure(h, it.x, it.y, 'idol', 12, it, 1); }
    }
  }
  function ydNcEnter(h, r, changed) {
    if (h.ncLand) ydNcLanded(h);
    if (!changed || r < 0 || h.dead || h.gone) return;
    const holy = h.type === 'priest' || h.type === 'paladin', seen = h.ncSeen || (h.ncSeen = new Set());
    if (h.type === 'paladin' && inB('brokenbanner', r) && !seen.has('banner')) { seen.add('banner'); addFear(h, 15, 'brokenbanner'); say(h, pick(SAY.ncBanner), 4); }
    if (holy && inB('falseidol', r) && !seen.has('idol')) { seen.add('idol'); addFear(h, 10, 'falseidol'); ydDnEvent('holy', h); say(h, pick(SAY.ncHoly), 3); }
  }
  function ydNcDeath(h) {   // the gravestone: the first to fall in a wave
    if (run.ncGrave && run.ncGrave.wave === run.wave) return;
    run.ncGrave = { nm: h.nm.slice(), female: !!h.female, type: h.type, wave: run.wave, mates: fl.heroes.filter(o => o !== h).map(o => o.nm[0]) };
  }
  const ydNcDark = h => isRt(h.room, 'dark') && !lanternNear(h);
  const ydNcCalm = h => (ydNcDark(h) ? 0 : 1) * (fl.time < (h.ncGrief || -1) ? 0.5 : 1);
  const ydNcFearK = h => (ydNcDark(h) ? 1.1 : 1) * (inB('brokenbanner', h.room) ? 1.1 : 1) * (inB('gargoyle', h.room) ? 1.1 : 1);
  const ydNcOath = r => !inB('brokenbanner', r);
  // Przeciąg: against the wind, that is away from the exit
  function ydNcPace(h) {
    if (h.nx === null || !isRt(roomOf(h.nx, h.ny), 'draft')) return 1;
    if (!fl.ncWind || fl.time >= fl.ncWindT) { fl.ncWind = bfs(fl.ent.x, fl.ent.y, { noDanger: true }).dist; fl.ncWindT = fl.time + 5; }
    return fl.ncWind[h.ny * WW + h.nx] > fl.ncWind[h.y * WW + h.x] ? 0.7 : 1;
  }
  function ydNcAntidote(o) {
    const on = ANTIDOTE_STATUSES.filter(k => statusOn(o, k));
    (inB('stalealembic', o.room) ? on.slice(0, 1) : on).forEach(k => clearStatus(o, k));
  }
  const ydNcSip = h => { if (!inB('stalealembic', h.room)) return 1; ydDnEvent('sip', h); return 0.75; };
  function ydNcReset(it) {   // between waves
    it.ncQ = 0; it.ncShut = 0; it.ncStop = 0; it.ncHot = 0; it.ncIn = null; it.ncSoak = null; it.ncRuns = 0; it.ncChase = null; it.ncSit = 0;
  }

  /* ---- what they say ---- */
  Object.assign(SAY.trap, {
    knobless: L(['Nie ma klamki!', 'Kto robi drzwi bez klamki?!', 'Zatrzasnęło się!'], ['There is no knob!', 'Who makes a door without a knob?!', 'It slammed shut!']),
    weepdoll: L(['Słyszycie ten płacz?', 'Ktoś tam płacze...', 'To brzmi jak dziecko.'], ['Do you hear that crying?', 'Someone is crying over there...', 'It sounds like a child.']),
    frostbreath: L(['Zimno! Jak zimno!', 'Ta ściana dmucha mrozem!', 'Zamarzły mi brwi!'], ['Cold! So cold!', 'That wall is blowing frost!', 'My eyebrows are frozen!']),
    stormjar: L(['Ten słój iskrzy!', 'Pioruny! W słoju!', 'Włosy mi stanęły!'], ['That jar is sparking!', 'Lightning! In a jar!', 'My hair is standing up!']),
    pushfloor: L(['Podłoga jedzie!', 'Kamienie uciekają mi spod nóg!', 'Wracam! Wbrew sobie!'], ['The floor is moving!', 'The stones are sliding away!', 'Going back! Not my choice!']),
    boulder: L(['Głaz!', 'Toczy się na nas!', 'Pod ścianę! Kamień!'], ['Boulder!', 'It is rolling at us!', 'To the wall! A rock!']),
    junkheap: L(['Sterta leci!', 'Zasypało nas!', 'Uwaga, graty!'], ['The heap is falling!', 'We are buried!', 'Look out, junk!'])
  });
  Object.assign(SAY, {
    rtDraft: L(['Ale wieje!', 'Wiatr prosto w oczy.', 'Skąd tu przeciąg?', 'Trzymajcie kapelusze!'], ['What a wind!', 'The wind is right in our eyes.', 'Where does this draft come from?', 'Hold on to your hats!']),
    rtOblivion: L(['Po co my tu przyszliśmy?', 'Miał{em|am} coś powiedzieć... Nieważne.', 'Byliśmy tu już? Chyba nie.', 'Dziwnie mi lekko w głowie.'], ['Why did we come here?', 'There was something to say... Never mind.', 'Have we been here? I think not.', 'My head feels strangely light.']),
    rtHeat: L(['Gorąco jak w piecu!', 'Pot mi leci do oczu.', 'Kto tu napalił?', 'Zbroja mnie parzy.'], ['Hot as an oven!', 'Sweat in my eyes.', 'Who lit the stove?', 'My armour is burning me.']),
    rtDark: L(['Nic nie widzę.', 'Ta ciemność jest gęsta.', 'Ma ktoś światło?', 'Trzymajcie się za ręce.'], ['I cannot see a thing.', 'This darkness is thick.', 'Does anyone have a light?', 'Hold hands, everyone.']),
    ncDoor: L(['Otwieraj się! No otwieraj!', 'Gdzie jest klamka?!', 'Zamknęło nas! Zamknęło!', 'Weszliśmy tędy! Wyjdziemy tędy!'], ['Open! Come on, open!', 'Where is the knob?!', 'We are locked in!', 'We came in this way! We are leaving this way!']),
    ncDoll: L(['Ktoś płacze. Sprawdzę.', 'Zaraz wracam, tam jest dziecko.', 'Nie zostawię nikogo we łzach.'], ['Someone is crying. I will check.', 'Back in a moment, there is a child.', 'I leave nobody in tears.']),
    ncDollScare: L(['To lalka! Ona na mnie patrzy!', 'Aaa! Mrugnęła!', 'Lalka?! Lalka płakała?!'], ['It is a doll! It is looking at me!', 'Aaah! It blinked!', 'A doll?! The doll was crying?!']),
    ncPush: L(['Hej! Idę w drugą stronę!', 'Znowu tu?!', 'Podłoga mnie nie lubi!'], ['Hey! I was going the other way!', 'Here again?!', 'The floor hates me!']),
    ncCuffs: L(['Kajdany! Zdejmijcie to!', 'Ja nic nie zrobił{em|am}!', 'Gdzie jest klucz?!'], ['Manacles! Take them off!', 'I did nothing!', 'Where is the key?!']),
    ncMourned: L(['Czemu ona płacze nade mną?', 'Ja jeszcze żyję!', 'Nie opłakuj mnie, kobieto!'], ['Why is she crying over me?', 'I am still alive!', 'Do not mourn me, woman!']),
    ncGulp: L(['Coś mnie połyka!', 'Glu... glu...', 'Ratunku! Ona jest zimna!'], ['It is swallowing me!', 'Glub... glub...', 'Help! It is cold!']),
    ncSpit: L(['Fuj. Fuj, fuj, fuj.', 'Nikomu o tym nie mówcie.', 'Mam to nawet w butach.'], ['Yuck. Yuck, yuck, yuck.', 'Tell nobody about this.', 'It is even in my boots.']),
    ncCoins: L(['Moneta? Dla mnie?', 'Chwila, coś tu się świeci.', 'Zaraz was dogonię, tylko podniosę.'], ['A coin? For me?', 'Wait, something is shining here.', 'I will catch up, just picking this up.']),
    ncThief: L(['Stój! To nasz łup!', 'Ukradł! Ten mały ukradł!', 'Za nim! Zabrał wszystko!'], ['Stop! That is our loot!', 'Thief! That little one is a thief!', 'After him! He took it all!']),
    ncToll: L(['Zapłacę, tylko opuść maczugę.', 'Myto? Tutaj? W lochu?', 'A paragon będzie?'], ['I will pay, just lower the club.', 'A toll? Here? In a dungeon?', 'Do I get a receipt?']),
    ncMara: L(['Coś mi siedzi na piersi...', 'Nie mogę... oddychać...', 'Zejdź ze mnie...'], ['Something is sitting on my chest...', 'I cannot... breathe...', 'Get off me...']),
    ncChest: L(['Ciężki. Pomoże mi ktoś?', 'Sam{|a} tego nie ruszę. Do mnie!', 'We dwoje pójdzie szybciej.'], ['It is heavy. Some help?', 'I cannot move this alone. Over here!', 'Two of us will do it faster.']),
    ncOffended: L(['A ja to co? Powietrze?', 'Świetnie. Następnym razem radź sobie bez pomocy.', 'Połowa była moja!'], ['And what am I? Air?', 'Great. Next time do it without help.', 'Half of it was mine!']),
    ncSignA: L(['Tam pisze: wyjście. I tam też.', 'Drogowskaz! Nareszcie. O nie.'], ['It says: exit. So does that one.', 'A signpost! At last. Oh no.']),
    ncSignB: L(['Idziemy w lewo.', 'Ta strzałka jest większa, więc tam.'], ['We go left.', 'This arrow is bigger, so that way.']),
    ncSignC: L(['W prawo! Zawsze w prawo!', 'Kto cię uczył czytać?'], ['Right! Always right!', 'Who taught you to read?']),
    ncGrave: L(['{n}... Tu jest wyryte: {n}.', 'Patrzcie. {n}. Niech spoczywa.', 'Minuta ciszy. {n}.'], ['{n}... It is carved here: {n}.', 'Look. {n}. Rest in peace.', 'A moment of silence. {n}.']),
    ncKnew: L(['{n}... Piliśmy razem jeszcze tydzień temu.', 'Nie. Nie {n}.'], ['{n}... We were drinking together a week ago.', 'No. Not {n}.']),
    ncTracks: L(['Wszędzie tu pułapki. Idziemy naokoło.', 'Te ślady mi się nie podobają. Inną drogą.'], ['Traps everywhere here. We go around.', 'I do not like these tracks. Another way.']),
    ncIdol: L(['Mistrzu... jesteś mniejszy, niż myślał{em|am}.', 'Piję... czemu to smakuje jak kamień?'], ['Master... you are smaller than I thought.', 'I drink... why does it taste like stone?']),
    ncHoly: L(['Bluźnierstwo!', 'Zasłońcie oczy, to idol!'], ['Blasphemy!', 'Cover your eyes, it is an idol!']),
    ncBombBack: L(['To była moja bomba!', 'On ją... odpluł?!', 'Zwroty bez paragonu?!'], ['That was my bomb!', 'Did it just... spit it back?!', 'Returns without a receipt?!']),
    ncBanner: L(['Nasz sztandar... kto go złamał?', 'Moja przysięga... nie czuję jej tutaj.'], ['Our banner... who broke it?', 'My oath... I cannot feel it here.']),
    ncForgot: L(['Gdzie my przed chwilą byliśmy?', 'Był tu jakiś pokój? Nie pamiętam.'], ['Where were we a moment ago?', 'Was there a room here? I cannot recall.'])
  });
  Object.assign(SAY.rkEnter, { k_guard: L(['Wartownia. Ktoś tu trzyma straż.', 'Dzwon, płyty, psie miski. Cicho.', 'Jeszcze ciepła kolacja. Strażnik jest blisko.'], ['A guardroom. Someone keeps watch here.', 'A bell, plates, dog bowls. Quiet.', 'The supper is still warm. The guard is near.']) });
