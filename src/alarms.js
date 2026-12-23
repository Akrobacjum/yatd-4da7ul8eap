  // Both alarms use the same path check and bell keeper relay. A return gate
  // rings on the escape side, with the gate already closed to pursuers.
  function ydSignalIntruder(it, h, room, radius) {
    const n = ydRaiseAlarm(room, h, it.type === 'alarmplate' && t3(it) ? 10 : 6, radius);
    if (it.type === 'alarmplate') fl.stats.alarmPlates = (fl.stats.alarmPlates || 0) + 1;
    fl.stats.calledMonsters = (fl.stats.calledMonsters || 0) + n;
    tl('alarm', it.type, h.id, room, radius, n);
    floatTile(it.x, it.y, n ? L('Alarm!  ×', 'Alarm!  ×') + n : 'Alarm!', '#ffcc79', 14, -.9);
    particles.push({ ring: true, x: it.x + .5, y: it.y + .5, r: .25, maxR: 2, life: .42, color: '#ffc469' });
  }

  // Record a completed step off the door, including a slide on ice. Do not
  // infer it from proximity: before the theft everyone walks through freely.
  function ydLeaveGate(h) {
    const k = key(h.x - h.ldx, h.y - h.ldy), it = fl.items.get(k);
    if (it?.type !== 'returngate' || it.disabled || it.cd > 0 || it.jamUntil > fl.time) return;
    const door = fl.doors.get(k);
    if (!door || door.entrance || door.closedUntil > fl.time) return;
    fl.ydGatePass = { it, h, door, room: h.room, dx: h.ldx, dy: h.ldy, until: fl.time + .55 };
  }
  function ydReturnTarget(it, lock) {
    const pass = fl.ydGatePass;
    if (!pass || pass.it !== it || pass.door.closedUntil > fl.time) return null;
    const h = pass.h;
    if (h !== carrierOf() || (pass.until < fl.time && !lock?.includes(h))) return null;
    // A check may finish in slow motion. Don't drop the gate on someone who
    // has turned back into the doorway or fallen through a trapdoor.
    const side = pass.dx * (h.x - it.x) + pass.dy * (h.y - it.y);
    return side > 0 && Math.abs(h.x - it.x) + Math.abs(h.y - it.y) <= 2 ? h : null;
  }
  function ydCloseReturnGate(it, h, cdBase) {
    const { door, dx, dy, room } = fl.ydGatePass;
    fl.ydGatePass = null;
    const shut = t3(it) ? 6 : 4;
    door.closedUntil = fl.time + shut;
    door.wasClosed = true;
    it.cd = shut + cdBase;
    it.anim = .8;
    let behind = 0, accompanied = false;
    for (const o of alive()) {
      if (o === h) continue;
      // An escort may have reserved the door while following the carrier.
      // Leave it on its own tile and invalidate its path, even on ice.
      // A quick escort can have reached the gate before the next check.
      // Push it back to the tile it came from if it hasn't crossed yet.
      const onBars = o.x === it.x && o.y === it.y && (o.nx === null || o.prog < .5) &&
        o.ldx === dx && o.ldy === dy && passable(it.x-dx, it.y-dy);
      if (onBars || (o.nx === it.x && o.ny === it.y)) {
        if (onBars) { o.x -= dx; o.y -= dy; }
        o.nx = o.ny = o.passing = null;
        o.sliding = false; o.prog = 0; o.path = [];
        o.tx = o.x; o.ty = o.y; o.room = roomOf(o.x, o.y);
      }
      if (caged(o) || Math.abs(o.tx - it.x) + Math.abs(o.ty - it.y) > 6) continue;
      const side = dx * (o.tx - it.x) + dy * (o.ty - it.y);
      if (side < 0) {
        behind++;
        if (o.type === 'thief' || hasCrowbar(o)) o.returnBars = { door, it, until: door.closedUntil, work: 0 };
      }
      if (side > 0 && hdist(o, h) <= 4.5) accompanied = true;
    }
    if (behind) {
      fl.stats.gateSplits = (fl.stats.gateSplits || 0) + 1;
      if (!accompanied) {
        h.returnCut = { door, until: door.closedUntil };
        if (setStatus(h, 'marked', 4, 'returngate')) ydCountHunt('gateBrands');
        h.alone = true;
        floatHero(h, L('Bez eskorty!', 'No escort!'), '#e1ccac', 13, -.7);
      }
      say(h, pick(SAY.gateBlocked), 3, null, 'loud');
    }
    fl.stats.returnGates = (fl.stats.returnGates || 0) + 1;
    tl('returngate', it.x, it.y, h.id, behind, shut);
    if (t3B(it)) ydSignalIntruder(it, h, room, 1);
    replanAll();
    shake = Math.max(shake, .12);
    return behind > 0 && !accompanied;
  }

  // The party's usual lever action is suspended during an escape. Let a
  // stranded escort work on the bars without asking the carrier to wait.
  function ydPryReturnGate(h, dt) {
    const job = h.returnBars, { door, it } = job, bar = hasCrowbar(h);
    if (door.closedUntil <= fl.time || job.until <= fl.time || !carrierOf() || (!bar && h.type !== 'thief')) {
      h.returnBars = null;
      return false;
    }
    if (h.crystal || h.fleeing || panicking(h) || rooted(h) || h.nx !== null ||
        (h.state !== 'wait' && h.state !== 'walk') || Math.abs(h.x-door.x) + Math.abs(h.y-door.y) !== 1) return false;
    if (!job.work) sayNow(['gate'], () => say(h, pick(bar ? SAY.crowbarGate : SAY.gateLever), 3, 2));
    h.state = 'wait'; h.timer = .1; h.intent = 'pry'; h.path = [];
    tacticalCue(h, 'work', .35);
    job.work += dt * (h.type === 'thief' && h.lvl >= 6 ? 1.5 : 1) * (bar ? 1.5 : 1) * (it.lvl >= 3 ? .5 : 1);
    if (job.work >= 3) {
      door.closedUntil = fl.time;
      h.returnBars = null;
      it.disabled = it.detected = fl.threatDirty = true;
      if (bar) { fl.stats.crowbarGate = (fl.stats.crowbarGate || 0) + 1; tl('lm', h.id, it.type); }
      bt(it.type).disarmed++; fl.stats.disarmed++; tl('lg', h.id, door.x, door.y);
      afx('pry', door.x + .5, door.y + .5);
      floatTile(door.x, door.y, L('Krata podważona', 'Gate pried open'), '#c9c2d8', 13, -.6);
      replanAll();
    }
    return true;
  }
