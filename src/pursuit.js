  // 1.33. Ground units keep a permanent building slot and a separate, live
  // position. A step ends on empty floor only. While crossing a door or trap
  // the original key stays occupied, so neither the trap nor its save is lost.
  const YD_PATROL = { goblin: 1.35, spider: 1.65, rats: 1.8, zombie: .95 };
  const YD_HUNTER = { hound: 2.65, tracker: 3.05 };
  const YD_NERVE = { tracker: .58, goblin: .45, rats: .38, spider: .33 };
  const ydCountHunt = k => { fl.stats[k] = (fl.stats[k] || 0) + 1; };
  const ydFloorBusy = (x, y) => !!(fl.ydHomes?.has(key(x, y)) || fl.ydTransit?.has(key(x, y)));
  const ydOnDuty = m => MONSTERS[m.type] && !DRIFT[m.type] && m.hp > 0 && !m.disabled && !m.down && !hiddenAmbush(m);

  // Count an intervening corridor as part of the same doorway. Closed grates
  // stop both sound and scent. A hidden passage does not: monsters know it.
  function ydHearing(start, radius) {
    const rooms = new Set([start]), todo = [[start, 0]];
    for (let i = 0; i < todo.length; ++i) {
      const [r, depth] = todo[i];
      if (depth >= radius) continue;
      for (const d of fl.rooms[r]?.doors || []) {
        const to = d.a === r ? d.b : d.a;
        if (to < 0 || rooms.has(to) || !monsterPass(d.x, d.y)) continue;
        rooms.add(to);
        todo.push([to, depth + (fl.rooms[to]?.kind === 'hall' ? 0 : 1)]);
      }
    }
    return rooms;
  }
  // One ordinary call and a separate one for the chase. Neither can be
  // refreshed by a hand-off, a second theft or a neighbouring relay.
  const ydCanRing = (m,h) => h.crystal ? !m.ydMob?.rangOut : !m.ydMob?.rang;
  function ydRing(m, hero) {
    const s = m.ydMob || (m.ydMob = {});
    if (hero.crystal) {
      s.rangOut = true;
      ydCountHunt('bellIntercepts');
    }
    s.rang = true;
    m.ydRingUntil = fl.time + .85;
    tacticalCue(m, 'cast', .85);
    floatTile(m.x, m.y, hero.crystal ? L('Odciąć drogę!', 'Cut them off!') : L('Na pomoc!', 'To arms!'), '#e4be75', 13, -.95);
    fxTiles(roomTilesNear(m.x, m.y, 2, roomOf(m.x, m.y)), '210,168,92', .36);
    ydCountHunt('bellCalls');
  }
  function ydRaiseAlarm(sourceRoomId, hero, durationSeconds, radiusInRooms = 1, keeper = null) {
    if (!hero || sourceRoomId < 0) return 0;
    const queue = [[sourceRoomId, radiusInRooms, keeper]], alerted = new Set();
    if (keeper) {
      if (!ydCanRing(keeper, hero)) return 0;
      ydRing(keeper, hero);
    }
    // A keeper's A bonus never stacks recursively along a chain of bells.
    for (let i = 0; i < queue.length; ++i) {
      const [r, radius, bell] = queue[i], heard = ydHearing(r, radius);
      const until = fl.time + durationSeconds + (bell && t3(bell) ? 4 : 0);
      for (const m of fl.items.values()) {
        if (!MONSTERS[m.type] || !heard.has(roomOf(m.x, m.y))) continue;
        // A plate or bell before the theft stores one rally, including for
        // downed trackers. The Heart's own alarm cannot grant this charge.
        if (m.type === 'tracker' && !m.disabled && !m.temp && !hero.crystal && !fl.stats.crystalTaken) {
          (m.ydMob ||= {}).primed = true;
        }
        if (!ydOnDuty(m)) continue;
        const s = m.ydMob || (m.ydMob = {});
        if (m.type === 'bellkeeper' && ydCanRing(m, hero)) {
          ydRing(m, hero);
          queue.push([roomOf(m.x, m.y), 1, m]);
          ydCountHunt('bellRelays');
        }
        if (bell && bell !== m && t3B(bell)) s.boost = Math.max(s.boost || 0, until);
        if (!YD_PATROL[m.type] && !YD_HUNTER[m.type]) continue;
        // An escort on a plate cannot steal a live call for the carrier.
        if (s.alarm > fl.time && byId(s.called)?.crystal && !hero.crystal) continue;
        s.alarm = Math.max(s.alarm || 0, until);
        s.called = hero.id;
        s.next = 0;
        alerted.add(m);
      }
    }
    return alerted.size;
  }
  const ydAlarmPower = m => m.ydMob?.boost > fl.time ? 1.2 : 1;

  // The hero changes, but a call for the crystal keeps its original expiry.
  // Never teleport the hunter out of a step or transfer a bite mid-windup.
  function ydPassScent(from, to) {
    for (const m of fl.items.values()) {
      if (!ydOnDuty(m) || !(YD_HUNTER[m.type] || YD_PATROL[m.type])) continue;
      const s = m.ydMob;
      if (!s || s.called !== from.id && s.windup !== from.id && m.hunt?.id !== from.id) continue;
      if (s.called === from.id && s.alarm > fl.time) {
        s.called = to.id;
        ydCountHunt('alarmTransfers');
      }
      if (s.windup === from.id) s.hitAt = 0;
      if (m.hunt?.id === from.id) m.hunt.id = to.id;
      s.next = 0;
    }
  }

  // At most once per primed hound per wave. A hint precedes the rise, so
  // the party can still walk past. Recheck scent and reservations at commit.
  function ydRallyTracker(m, carrier, occupied) {
    const s = m.ydMob;
    if (!s?.primed || s.rallyCheck > fl.time || m.disabled || m.temp) return;
    s.rallyCheck = fl.time + .2;
    const target = roomOf(carrier.tx,carrier.ty);
    if (!ydHearing(roomOf(m.x,m.y), t3(m) ? 4 : 2).has(target < 0 && passable(carrier.tx,carrier.ty) ? carrier.room : target)) {
      s.waking = 0;
      return;
    }
    if (!s.waking || s.wakeTheft !== fl.stats.crystalTaken) {
      s.wakeTheft = fl.stats.crystalTaken;
      s.waking = fl.time + .8;
      particles.push({ring:true,x:m.x+.5,y:m.y+.5,r:.2,maxR:1,life:.8,color:'#ffca7b'});
      return;
    }
    if (s.waking > fl.time || occupied.has(m.y * WW + m.x) || fl.ydTransit.has(key(m.x,m.y))) return;
    s.primed = false;
    s.called = carrier.id;
    s.alarm = Math.max(s.alarm || 0, fl.time + 6);
    s.next = s.hitAt = s.waking = 0;
    m.down = false;
    m.downR = null;
    m.hp = Math.max(1, Math.round(.4 * m.max));
    m.cueUntil = m.ydFearUntil = 0;
    fl.threatDirty = true;
    ydCountHunt('trackerRallies');
    floatTile(m.x, m.y, L('Drugi oddech!', 'Second wind!'), '#ffd68a', 13, -.85);
    burst(m.x + .5, m.y + .5, '#d3ab78', 7);
  }

  // One contact per carrier and sustained engagement, not once per
  // simulation frame. Include active bites, melee and pursuit lunges.
  function ydCarrierContact(m, h) {
    if (!h.crystal || h.dead) return;
    const s = m.ydMob || (m.ydMob = {});
    if (s.contact !== h.id || !(s.contactUntil > fl.time)) ydCountHunt('carrierContacts');
    s.contact = h.id;
    s.contactUntil = fl.time + 1.5;
  }
  function ydTrackerBite(m, h) {
    if (!h.crystal || h.dead) return;
    const s = m.ydMob || (m.ydMob = {});
    // A hunt ordered by an alarm or a marked trail is rewarded once per
    // carrier, across the entire pack and all three bite paths.
    if (!h.ydPinned && (statusOn(h,'marked') || s.called === h.id && s.alarm > fl.time)) {
      h.ydPinned = true;
      ydCountHunt('trackerAmbushes');
      if (setStatus(h,'root',1.25,'tracker')) {
        ydCountHunt('trackerPins');
        floatHero(h, L('Ogar trzyma!', 'Pinned!'), '#ffcb83', 13, -.8);
      }
      addFear(h, .12 * h.courage, 'tracker');
    }
    if (!h.crystal || !t3B(m)) return;
    if (s.ankle > fl.time) return;
    s.ankle = fl.time + 4;
    if (setStatus(h, 'slow', 1.5, 'tracker')) ydCountHunt('ankleSnaps');
  }
  // A ranger reacts to an actual chase or the wind-up of a bite, never
  // a stale scent, an idle dog or one running away from the party.
  function ydCovering(h, m) {
    if (!YD_HUNTER[m.type] || h.coverWave === run.wave || m.ydMob?.back) return false;
    const id = m.ydMotion === 'chase' || m.ydMotion === 'alarm' ? m.hunt?.id :
      m.ydMob?.hitAt > fl.time ? m.ydMob.windup : null;
    const ally = id == null ? null : byId(id);
    return ally && ally !== h && !ally.dead && !ally.gone && !ally.fled && ally.room === h.room;
  }
  function ydHuntTarget(m, s, heroes) {
    const r = roomOf(m.x, m.y), home = roomOf(m.homeX ?? m.x, m.homeY ?? m.y);
    const tracker = m.type === 'tracker', dog = !!YD_HUNTER[m.type];
    let best = null, top = -Infinity, near, wide;
    for (const h of heroes) {
      if (h.dead || h.fled || h.gone) continue;
      const tileRoom = roomOf(h.tx, h.ty);
      // A doorway belongs to neither room. Keep the last scent until the
      // carrier actually crosses; otherwise the pack turns back at each door.
      const target = tileRoom < 0 && passable(h.tx, h.ty) ? h.room : tileRoom;
      if (target < 0) continue;
      const alarm = s.alarm > fl.time && s.called === h.id;
      const bleeding = statusOn(h, 'bleed'), wet = tracker && statusOn(h, 'wet');
      const fleeing = h.fleeing || panicking(h);
      const marked = dog && statusOn(h,'marked');
      const trail = bleeding || wet || fleeing || marked;
      if (!alarm && target !== home) {
        if (!dog) continue;
        if (tracker && h.crystal) {
          wide ||= ydHearing(home, t3(m) ? 4 : 2);
          if (!wide.has(target)) continue;
        } else {
          if (!trail) continue;
          near ||= ydHearing(home, 1);
          if (!near.has(target)) continue;
        }
      }
      if (!alarm && !dog && target !== r) continue;
      const d = Math.hypot(m.x - h.tx, m.y - h.ty);
      const holdsLine = standing(h) && h.stand.m === m && d <= 2;
      const score = ydDenAim(m,h) + (holdsLine ? 700 : h.crystal ? 600 : alarm ? 500 : bleeding ? 400 :
        marked ? 350 : wet ? 300 : fleeing ? 200 : rooted(h) ? 140 : 100) - d;
      if (score > top) { top = score; best = { h, alarm, wet: wet && !h.crystal && !bleeding }; }
    }
    return best;
  }
  // Search only when at a tile centre, and keep only the first step of
  // the shortest path. Re-evaluating the destination follows hand-offs,
  // moving targets and gates without allocating a full-world Dijkstra grid.
  const ydGroundStop = (m, x, y) => walkable(x, y) && !fl.items.has(key(x, y)) &&
    (!fl.ydHomes.has(key(x, y)) || x === m.homeX && y === m.homeY);
  function ydRoute(m, goal, sameRoom, occupied, retreat) {
    const start = m.y * WW + m.x, r = roomOf(m.x, m.y);
    const prev = new Map([[start, -1]]), todo = [start];
    let end = -1, far = 0;
    for (let i = 0; i < todo.length && i < (retreat ? 22 : 650); ++i) {
      const id = todo[i], x = id % WW, y = Math.floor(id / WW);
      if (i && ydGroundStop(m, x, y)) {
        if (retreat) {
          const d = Math.hypot(goal.tx - x, goal.ty - y);
          if (d > far) { far = d; end = id; }
        } else if (Math.abs(goal.tx - x) + Math.abs(goal.ty - y) <= goal.range) {
          end = id;
          break;
        }
      }
      for (const [dx, dy] of DIRS) {
        const a = x + dx, b = y + dy, n = b * WW + a;
        if (prev.has(n) || occupied.has(n) || (sameRoom && roomOf(a, b) !== r) || !monsterPass(a, b)) continue;
        const k = key(a, b), it = fl.items.get(k);
        if (fl.ydTransit.has(k) ||
            (it && MONSTERS[it.type] && !DRIFT[it.type])) continue;
        prev.set(n, id);
        todo.push(n);
      }
    }
    if (end < 0) return null;
    const path = [];
    for (let p = end; p !== start; p = prev.get(p)) {
      const x = p % WW, y = Math.floor(p / WW);
      if (ydGroundStop(m, x, y)) path.length = 0;
      path.push([x, y]);
    }
    return path.reverse();
  }
  function ydStopGround(m) {
    if (m.ydMob?.step) {
      for (const [x, y] of m.ydMob.step) fl.ydTransit.delete(key(x, y));
      m.ydMob.step = null;
    }
    m.walking = false;
    m.ydMotion = '';
    m.hunt = null;
    m.gx = m.x + .5;
    m.gy = m.y + .5;
  }
  function ydBeginStep(m, s, path, mode, target) {
    if (!path?.length) return false;
    if (m.homeX == null) {
      m.homeX = m.x; m.homeY = m.y;
      fl.ydHomes.add(key(m.x, m.y));
    }
    for (const [x, y] of path) fl.ydTransit.add(key(x, y));
    s.step = path;
    s.index = 0;
    s.back = false;
    m.walking = true;
    m.ydMotion = mode;
    m.hunt = mode === 'patrol' || mode === 'return' ? null : { id: target?.id };
    m.gx = s.lx = m.x + .5; m.gy = s.ly = m.y + .5;
    m.face = Math.sign(path[0][0] - m.x - path[0][1] + m.y) || m.face;
    return true;
  }
  function ydAdvanceGround(m, s, dt, occupied) {
    let [x, y] = s.step[s.index];
    if (!s.back && (!monsterPass(x, y) || occupied.has(y * WW + x))) {
      // If the gate shuts during the approach, retrace the actual steps.
      s.back = true;
    }
    if (s.back) [x, y] = s.index ? s.step[s.index - 1] : [m.x, m.y];
    // 0.36.1: s.lx, s.ly is the line from tile to tile, m.gx, m.gy where it really goes, round the furniture
    s.lx ??= m.gx; s.ly ??= m.gy;
    const dx = x + .5 - s.lx, dy = y + .5 - s.ly, d = Math.hypot(dx, dy);
    const speed = m.hunt ? YD_HUNTER[m.type] || 2.35 : YD_PATROL[m.type] || 1.7;
    const distance = speed * dt * ydDenPace(m);
    if (d > 0) m.face = Math.sign(dx - dy) || m.face;
    if (d > distance) {
      s.lx += dx * distance / d;
      s.ly += dy * distance / d;
      const p = ydSmooth(m, { x: s.lx, y: s.ly });
      m.gx = p.x; m.gy = p.y;
      return;
    }
    m.gx = s.lx = x + .5; m.gy = s.ly = y + .5;
    if (s.back) {
      if (s.index-- > 0) return;
      s.next = fl.time + .25;
    } else {
      if (++s.index < s.step.length) return;
      if (fl.items.has(key(x, y)) || !walkable(x, y)) {
        s.back = true;
        --s.index;
        return;
      }
      fl.items.delete(key(m.x, m.y));
      m.x = x; m.y = y; ydRoomHealth38(m);
      fl.items.set(key(x, y), m);
      fl.threatDirty = true;
      s.next = m.ydMotion === 'patrol' ? fl.time + .8 + s.quirk * 1.6 : 0;
    }
    ydStopGround(m);
  }
  function ydDisengage(m, s, enemies, occupied) {
    const limit = YD_NERVE[m.type];
    if (!limit || s.ran || m.hp > m.max * limit || (m.type !== 'tracker' && s.quirk > .88) ||
        enemies.some(h => h.crystal) || ydAlarmPower(m) > 1) return false;
    const path = ydRoute(m, enemies[0], true, occupied, true);
    if (!ydBeginStep(m, s, path, 'flee', enemies[0])) return false;
    s.ran = true;
    m.ydFearUntil = fl.time + 2.6;
    m.cueUntil = 0;
    for (const h of enemies) {
      h.state = 'walk'; h.foe = null; h.needPlan = true; h.path = [];
      if (h.front === m) h.front = null;
    }
    floatTile(m.x, m.y, L('Odwrót!', 'Retreat!'), '#dbc096', 12, -.86);
    ydCountHunt('monsterRetreats');
    return true;
  }
  // A pursuit only earns a free strike after a readable wind-up. Normal
  // melee, including all retaliation and cover rules, takes priority.
  function ydReachStrike(m, s, h) {
    m.face = Math.sign(h.tx - m.x - h.ty + m.y) || m.face;
    if (s.recover > fl.time) return;
    if (s.windup !== h.id || !s.hitAt) {
      s.windup = h.id;
      s.hitAt = fl.time + (m.type === 'tracker' && h.crystal ? .18 : .3);
      tacticalCue(m, 'strike', .6);
      return;
    }
    if (s.hitAt > fl.time) return;
    s.hitAt = 0;
    s.recover = fl.time + 1.5;
    const p = heroPos(h);
    const reach = m.type === 'tracker' && h.crystal ? 1.68 : 1.38;
    if (Math.hypot(p.x - m.x - .5, p.y - m.y - .5) > reach) return;
    if (h.crystal) {
      ydCountHunt('carrierStrikes');
      if (m.type === 'tracker') ydCarrierContact(m, h);
    }
    const guard = h.crystal && guardOf(h, m);
    const d = ITEMS[m.type].melee * .62 * monDmg(m) * ydMealPower(m);
    if (guard) {
      tacticalCue(guard, 'block', .62);
      const cover = guard.type === 'warrior' ? .7 : .5;
      damage(guard, d * cover, m);
      fl.stats.guardSoakDmg = (fl.stats.guardSoakDmg || 0) + d * cover;
      damage(h, d * (1 - cover), m);
    } else damage(h, d, m);
    if (m.type === 'tracker') ydTrackerBite(m, h);
    ydCountHunt('pursuitStrikes');
  }
  // The debug harness also ticks a single hellhound in isolation.
  function houndTrack(m, room, dt) { ydGroundTick(dt, m); }
  function ydGroundTick(dt, only = null) {
    if (fl.phase !== 'raid' || (!fl.gateOpen && !only)) return;
    const heroes = alive(), occupied = new Set();
    for (const h of heroes) {
      occupied.add(h.y * WW + h.x);
      if (h.nx != null) occupied.add(h.ny * WW + h.nx);
    }
    fl.ydHomes ||= new Set();
    fl.ydTransit ||= new Set();
    const movers = [], carrier = carrierOf();
    // A movement commit deletes and reinserts its map entry. Snapshot first
    // to avoid processing the new entry twice during this tick.
    for (const m of fl.items.values()) {
      if (only && m !== only) continue;
      if (m.type === 'tracker' && m.down && carrier) ydRallyTracker(m, carrier, occupied);
      if (!ydOnDuty(m)) continue;
      if (m.type === 'bellkeeper' && (!m.ydMob?.rang || carrier && !m.ydMob?.rangOut)) {
        const r = roomOf(m.x, m.y), intruder = carrier && roomOf(carrier.tx,carrier.ty) === r ? carrier :
          heroes.find(h => roomOf(h.tx, h.ty) === r && ydCanRing(m,h));
        if (intruder) ydRaiseAlarm(r, intruder, 8, 1, m);
      }
      if ((YD_PATROL[m.type] || YD_HUNTER[m.type] || m.type === 'hoarder' || m.ydMob?.step || m.homeX!=null) && !m.temp) movers.push(m);
    }
    for (const m of movers) {
      const s = m.ydMob || (m.ydMob = {});
      s.quirk ??= ((m.x * 17 + m.y * 31 + run.wave * 13) % 97) / 97;
      if (s.step) { ydAdvanceGround(m, s, dt, occupied); continue; }
      if (s.next > fl.time || fl.check?.lock?.has(m)) continue;
      const enemies = heroes.filter(h => !h.dead && h.state === 'fight' && h.foe === m);
      if (enemies.length) {
        s.hitAt = 0;
        ydDisengage(m, s, enemies, occupied);
        s.next = fl.time + .24;
        continue;
      }
      if(!YD_HUNTER[m.type]&&!YD_PATROL[m.type]&&m.type!=='hoarder'&&m.homeX!=null) {
        if((m.homeX!==m.x||m.homeY!==m.y)&&!enemies.length) {
          const path=ydRoute(m,{tx:m.homeX,ty:m.homeY,range:0},true,occupied,false);
          if(path)ydBeginStep(m,s,path,'return');else s.next=fl.time+.45;
        }
        continue;
      }
      if (m.type === 'hoarder') { ydNcHoard(m, s, occupied); continue; }
      if (m.cueUntil > fl.time && !s.hitAt) continue;
      if (ydMealPower(m) !== 1) continue;
      s.next = fl.time + .23;
      const target = ydHuntTarget(m, s, heroes);
      const h = target?.h;
      const hx = m.homeX ?? m.x, hy = m.homeY ?? m.y;
      if (m.ydFearUntil > fl.time) {
        if (h && Math.hypot(m.x - h.tx, m.y - h.ty) < 3)
          ydBeginStep(m, s, ydRoute(m, h, true, occupied, true), 'flee', h);
        continue;
      }
      if (h && !h.dead) {
        // The tracker sidesteps dry, unsuspecting intruders. A wounded
        // hound that broke from melee saves its last sprint for the thief.
        if (m.type === 'tracker' && !h.crystal && !standing(h) &&
            (s.ran || (!target.alarm && !statusOn(h,'marked') && !statusOn(h,'bleed') && !statusOn(h,'wet') && !h.fleeing && !panicking(h)))) {
          s.hitAt = 0;
          if (Math.hypot(m.x - h.tx, m.y - h.ty) < 2.1)
            ydBeginStep(m, s, ydRoute(m, h, true, occupied, true), 'patrol');
          continue;
        }
        // Lunge diagonally only around an open corner, never through a wall.
        const diagonal = m.type === 'tracker' && h.crystal && Math.abs(h.tx - m.x) === 1 &&
          Math.abs(h.ty - m.y) === 1 && (passable(m.x, h.ty) || passable(h.tx, m.y));
        if (diagonal || Math.abs(h.tx - m.x) + Math.abs(h.ty - m.y) === 1) {
          ydReachStrike(m, s, h);
          s.next = fl.time + .08;
          continue;
        }
        s.hitAt = 0;
        const patrol = !YD_HUNTER[m.type] && !target.alarm;
        const path = ydRoute(m, { tx: h.tx, ty: h.ty, range: 1 }, patrol, occupied, false);
        if (!ydBeginStep(m, s, path, target.alarm ? 'alarm' : 'chase', h)) {
          s.next += .4;
          continue;
        }
        s.roundLeft = 0;
        if (s.trail !== h.id || (h.crystal && !s.crystalTrail)) {
          s.trail = h.id;
          s.crystalTrail = !!h.crystal;
          ydCountHunt('monsterChases');
          if (m.type === 'tracker' && target.wet) ydCountHunt('wetTracks');
          if (m.type === 'tracker' && h.crystal) ydCountHunt('carrierHunts');
          if (m.type === 'hound' && statusOn(h, 'bleed')) ydCountHunt('houndTrack');
          if (YD_HUNTER[m.type]) floatTile(m.x, m.y, h.crystal ? L('Gloomheart!', 'Gloomheart!') :
            target.wet ? L('Mokry ślad!', 'Wet trail!') : L('Na tropie!', 'On the trail!'), '#dbb288', 12, -.85);
          else if (!(fl.ydShoutAt > fl.time)) {   // 0.36.0: the others give a sign too, one at a time
            fl.ydShoutAt = fl.time + 4;
            floatTile(m.x, m.y, m.type === 'goblin' ? L('Intruz!', 'Intruder!') : L('Pościg!', 'Chase!'), '#dbb288', 12, -.85);
          }
        }
        continue;
      }
      s.trail = null;
      s.hitAt = 0;
      if (YD_PATROL[m.type] && heroes.length &&
          (s.roundLeft > 0 || hx === m.x && hy === m.y)) {
        // A short circuit with pauses, then back to the assigned post.
        // Never wander out of a room or consume the game's encounter RNG.
        if (!s.roundLeft) s.roundLeft = 2 + Math.floor(s.quirk * 2);
        s.round = (s.round ?? Math.floor(s.quirk * 4)) + 1;
        s.next = fl.time + 1.8 + s.quirk * 2.8;
        let patrolling = false;
        for (let i = 0; i < 4; ++i) {
          const d = DIRS[(s.round + i) % 4], x = m.x + d[0], y = m.y + d[1];
          if (roomOf(x, y) !== roomOf(hx, hy) || Math.abs(hx - x) + Math.abs(hy - y) > 2 ||
              !walkable(x, y) || fl.items.has(key(x, y)) || ydFloorBusy(x, y) || ydDear(x, y) ||
              (s.prevX === x && s.prevY === y) || occupied.has(y * WW + x)) continue;
          s.prevX = m.x; s.prevY = m.y;
          --s.roundLeft;
          patrolling = ydBeginStep(m, s, [[x, y]], 'patrol');
          break;
        }
        if (patrolling) continue;
        s.roundLeft = 0;
      }
      if (hx !== m.x || hy !== m.y) {
        const path = ydRoute(m, { tx: hx, ty: hy, range: 0 }, false, occupied, false);
        ydBeginStep(m, s, path, 'return');
        if (!path) s.next += .5;
      }
    }
  }
