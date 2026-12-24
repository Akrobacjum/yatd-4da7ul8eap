
  /* ================= Esencja ================= */
  // Carried over between waves, refilled after each wave, and during a wave fed by pain, fear and souls.
  let orbs = [];
  function regenParts() { const base = S.regenBase / 10 * mods.regen; return { base, total: base }; }
  // Prototype 1.01: no purse limit. heart = the part the hungry heart took first.
  // 1.02 (author): two separate flights. While a combo lasts, violet Groza orbs fly from the heroes into the Groza box of the
  // equation, in real time (grozaOrbs); when the chain is cashed in, red Esencja orbs leave the result box (from = 'eq') for
  // the big number (the purse) and the ♥ (the heart's share).
  const ORB_MAX = 90;
  function gainEssence(from, amt, stat, heart) {
    if (!fl || !((amt || 0) + (heart || 0) > 0)) return;
    const before = Math.floor(fl.essence);
    if (amt > 0) { fl.essence += amt; fl.stats[stat] = (fl.stats[stat] || 0) + amt; }
    if(from==='eq')ydEssenceFlight38(amt,heart);
    if (Math.floor(fl.essence) !== before) { updateTray(); essPulse(); }
  }
  function ydEssenceFlight38(amt,heart){
      const e = $('#eq-e'), r = e && e.getBoundingClientRect();
      if (r && r.width) {
        const put = (n, to) => { for (let i = 0; i < n && orbs.length < ORB_MAX; i++) orbs.push({ ax: r.left + r.width * (0.25 + 0.5 * Math.random()), ay: r.top + r.height * (0.3 + 0.4 * Math.random()), t: -i * 0.035 - Math.random() * 0.05, dur: 0.5 + Math.random() * 0.2, to }); };
        put(Math.min(24, Math.max(heart > 0 ? 1 : 0, Math.round((heart || 0) / 0.6))), 'heart');
        put(Math.min(30, Math.max(amt > 0 ? 1 : 0, Math.round((amt || 0) / 0.4))), 'score');
      }
  }
  // violet orbs carrying Groza from a hero to the equation (the Groza number there grows as they land)
  function grozaOrbs(h, g) {
    if (!fl || !h || !(g > 0) || reduceMotion) return;
    if (h.gOrbC !== fl.chain) { h.gOrb = 0; h.gOrbC = fl.chain; }   // a crumb left from the last chain stays there
    h.gOrb = (h.gOrb || 0) + g;
    const n = Math.min(5, Math.floor(h.gOrb / 0.08)); if (!n) return;
    const v = h.gOrb / n; h.gOrb = 0;
    const p = heroScreen(h), C = fl.chain;
    for (let i = 0; i < n; i++) {
      if (orbs.length >= ORB_MAX) { break; }
      orbs.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y + (Math.random() - 0.5) * 12, t: -i * 0.06, dur: 0.45 + Math.random() * 0.2, to: 'groza', v, c: C });
      if (C) C.fly = (C.fly || 0) + v;   // counted per chain, so orbs still flying from a cashed-in chain never dent the next one
    }
  }
  // 1.10 (author: like the Groza ones, for consistency): gold orbs carry Chciwość from the loot that raised it to its box in
  // the equation, ice-blue ones carry Combo from the trap that raised it (+0,25 a step) to the Combo box. Each box shows its
  // number less what is still flying, so it grows as they land. fl.gFly / fl.kFly = what is in the air; a combo that ends
  // starts a new count (fl.kRun), so orbs left from the old one never dent the new one.
  function tileScreen(x, y, z) {
    const V = splitViews(); let c = cam;
    if (V) { let b = null, bd = 1e9; fl.heroes.forEach(h => { if (h.dead || h.fled || h.gone) return; const p = heroPos(h), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; b = h; } }); c = V[b ? SPLIT.gid.get(b.id) || 0 : 0]; }
    return { x: vX(x, y) * c.s - c.ox, y: vY(x, y, z || 0) * c.s - c.oy };
  }
  function boxOrbs(to, x, y, v, n) {
    if (!fl || fl.phase !== 'raid' || !(v > 0) || reduceMotion) return;
    const p = tileScreen(x + 0.5, y + 0.5, 0.4), f = fl, each = v / n;
    for (let i = 0; i < n; i++) {
      if (orbs.length >= ORB_MAX) break;
      orbs.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y + (Math.random() - 0.5) * 12, t: -i * 0.07, dur: 0.5 + Math.random() * 0.2, to, v: each, f, k: f.kRun || 0 });
      if (to === 'greed') f.gFly = (f.gFly || 0) + each; else f.kFly = (f.kFly || 0) + each;
    }
  }
  const greedOrbs = (x, y, g) => boxOrbs('greed', x, y, g, clamp(Math.round(g / 0.04), 1, 6));
  const comboOrbs = (x, y) => boxOrbs('combo', x, y, 0.25, 3);
  function comboReset() { fl.kRun = (fl.kRun || 0) + 1; fl.kFly = 0; }
  const lootMult = h => 1 + 0.25 * Math.min(4, h.inv.length);   // a hero carrying gear sheds more when hurt
  function regenTick(dt) {
    const r = regenParts();
    if (r.total <= 0) return;
    const before = Math.floor(fl.essence);
    const gain = r.total * dt;
    fl.essence += gain; fl.stats.essBase += gain;
    if (Math.floor(fl.essence) !== before) { updateTray(); essPulse(); }
  }
  function essPulse() {}   // Prototype 1.0: the big number counts up by itself (tickScore); an orb landing in it gives it a knock (scoreHit)
  function scoreHit() { const e = $('#h-score'); if (!e || realNow - (scoreHit.t || -1) < 0.1) return; scoreHit.t = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  function grozaHit() { const e = $('#eq-g'); if (!e || realNow - (grozaHit.t || -1) < 0.09) return; grozaHit.t = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  function boxHit(id) { const e = $('#' + id); if (!e || realNow - (boxHit[id] || -1) < 0.09) return; boxHit[id] = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  function heartHit() { const e = $('#h-heart'); if (!e || realNow - (heartHit.t || -1) < 0.12) return; heartHit.t = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }

  /* ================= sound ================= */
  let actx = null;
  function sfx(type,critical=false) {
    if(!(S.volume>0)||document.hidden||!actx||actx.state==='closed')return false;
    try {
      const fast=fl?.phase==='raid'&&(ff||ffAuto>1);
      return ydEffects.play(actx,type,critical,fast);
    } catch(_) { return false; } // Audio failures cannot interrupt input or a wave.
  }

  // Vibration on phones that have it (Android); a game setting turns it off.
  function buzz(ms) { if (!S.haptics || !navigator.vibrate) return; try { navigator.vibrate(ms); } catch (e) {} }

  /* ================= skill checks ================= */
  // A hero walks into a ready trap: time slows and a bar appears at the trap. Tap the MAP on green (graze 70%)
  // or red (critical 180%, may kill). Taps on buttons and the tray never answer a check. No tap = the trap waits.
  const CHECK_DUR = 1.15;
  const CHECK_PREP = 0.5;
  const CHECK_SLOW = 0.25;   // 1.09: the world's speed under a check
  const BASE_DMG = { alarmplate: 0, returngate: 70, bellkeeper: 9, tracker: 18, pendulum: 32, snare: 25, miasma: 0, oilslick: 0, bolt: 22, flood: 0, bell: 0, falsedoor: 0, tar: 25, knobless: 0, weepdoll: 0, frostbreath: 0, stormjar: 32, pushfloor: 20, boulder: 40, junkheap: 30, jailer: 20, mourner: 0, jelly: 6, slaggolem: 38, hoarder: 0, bridgetroll: 34, mara: 0,
    skeleton: 20, zombie: 15, lich: 25, imp: 0, hound: 30, siren: 0, demon: 40, sapper: 0, warlord: 30, rats: 8,   // 1.26
    spikes: 35, arrows: 25, fire: 20, gate: 60, powder: 130, mimic: 40, trapdoor: 20, goblin: 35, archer: 22, spider: 30, ogre: 45, ghost: 5, web: 0, cage: 0, portrait: 0, shaman: 0,
    eyes: 0, bones: 0, mirror: 0, creak: 0, coffin: 0, musicbox: 0, shade: 0, bats: 6 };
  function predictedDmg(it, pw) {
    const D = S.dmg, burn = 18 * D;   // the skull counts the burn too
    pw *= lvlPow(it) * mods.pactPower;   // the skull knows about upgrades too
    if (it.type === 'fire') return 20 * D * mods.fireDmg * pw * trapBoost(it) + burn * (t3(it) ? 2 : 1);
    if (it.type === 'arrows') return 25 * D * pw * trapBoost(it) + (mods.arrowBurn ? burn : 0);
    if (it.type === 'spikes') return 35 * D * mods.spikeDmg * (1 + 0.04 * (run.stacks.hunger || 0) * mods.hunger) * pw * trapBoost(it) + (t3(it) ? burn : 0);
    const m = { spikes: mods.spikeDmg, gate: mods.gateCrush, mimic: mods.mimicDmg, trapdoor: mods.fallDmg }[it.type] || 1;
    return BASE_DMG[it.type] * D * m * (MONSTERS[it.type] ? it.power : 1) * pw * trapBoost(it);
  }
  // 1.24 (C): the tiles of an area as numbers in a Set, kept with the area's (remembered) list: checkTick asked this of every element
  // twice a step, each time making a Set of text keys
  const AREA_KEYS = new WeakMap();
  function areaKeys(A) { let s = AREA_KEYS.get(A); if (s && s.ww === WW) return s; s = new Set(); A.forEach(t => s.add(t[1] * WW + t[0])); s.ww = WW; AREA_KEYS.set(A, s); return s; }
  function heroesInArea(it) {
    if (it.type === 'returngate') { const h = ydReturnTarget(it); return h ? [h] : []; }
    if (it.type === 'ghost') { const r = roomOf(it.x, it.y); return alive().filter(h => h.room === r); }
    const own = ydNcTargets(it); if (own) return own;
    const keys = areaKeys(areaOf(it)); return alive().filter(h => keys.has(h.ty * WW + h.tx) && (it.type !== 'trapdoor' || !tdSafe(h, it)));   // 1.24: not one it cannot take any more; 1.24 (C): numeric keys, kept with a remembered area
  }
  function checkWanted(it) {
    if (it.walking) return false;
    if (!ACTIVE[it.type] || it.disabled || it.cd > 0 || it.jamUntil > fl.time || (it.skipUntil || 0) > fl.time || (MONSTERS[it.type] && it.hp <= 0)) return false;
    if (it.type === 'gate') return alive().some(h => (h.tx === it.x && h.ty === it.y) || (h.nx === it.x && h.ny === it.y) || (h.path.length && h.path[0][0] === it.x && h.path[0][1] === it.y && Math.abs(h.tx - it.x) + Math.abs(h.ty - it.y) <= 1));   // 1.24 (C, addendum 2: the author): only one at most 1 tile from the door (in it, stepping into it, or next to it and going in; was 1-2 steps)
    if (it.type === 'shaman') {
      const r = roomOf(it.x, it.y); let need = false;
      fl.items.forEach(m => { if (MONSTERS[m.type] && m !== it && m.hp > 0 && m.hp < 0.6 * m.max && roomOf(m.x, m.y) === r) need = true; });
      return need;
    }
    if (it.type === 'ghost') return alive().some(h => { const p = heroPos(h); return h.room === roomOf(it.x, it.y) && Math.hypot(p.x - it.gx, p.y - it.gy) <= 3; });
    if (it.type === 'trapdoor') {   // 1.24: one past his falls who stands at an unknown trapdoor sees it (the party knows it from then on)
      if (!it.detected) { const s = alive().find(h => (h.tdFalls || 0) >= tdCap(h) && areaOf(it).some(t => t[0] === h.tx && t[1] === h.ty)); if (s) { learnTrap(it, 'seen', s); fl.stats.tdSeen = (fl.stats.tdSeen || 0) + 1; } }
      return heroesInArea(it).length > 0;
    }
    if (it.type === 'cage') return heroesInArea(it).some(h => !caged(h));   // v14.1: the one inside does not trigger it again
    return heroesInArea(it).length > 0;
  }
  const NO_KILL = { knobless: 1, weepdoll: 1, frostbreath: 1, pushfloor: 1, mourner: 1, hoarder: 1, mara: 1, alarmplate: 1, web: 1, shaman: 1, cage: 1, portrait: 1, eyes: 1, bones: 1, mirror: 1, creak: 1, coffin: 1, musicbox: 1, shade: 1 };
  // what reaches the hero after his own protection: a talisman's ward, armour (acid halves both), a curse (+30%)
  function takenK(h, it) {
    const acid = inB('acid', h.room) ? 0.5 : 1, ar = gearR(h, 'armor');
    return (fl.time < h.wardUntil && !(it.type === 'arrows' && t3(it)) ? 1 - h.wardK * acid : 1) * (ar ? 1 - (1 - Math.pow(0.92, ar * itemPow(h))) * acid : 1) * (h.cursed ? 1.3 : 1);
  }
  const lethalFor = (it, pw) => !NO_KILL[it.type] && heroesInArea(it).some(h => (it.type !== 'gate' || (h.tx === it.x && h.ty === it.y)) && h.hp + h.shield <= predictedDmg(it, pw) * trapMult(h, it.type, it) * takenK(h, it));
  const SERIES_MAX = 6;
  // Shapes: a bar (blades and mechanisms), a ring (fire, the portrait, webs), a pulse closing in (falls and cages), a swinging
  // needle (monsters, three passes). The zones sit at a random spot of the shape. The needle is faster against stronger heroes
  // (the strongest one in the area); an upgraded trap gets wider zones (level 2: +15%, level 3: +30%).
  // v14: seven shapes, every kind of element has its own: bar (blades and bars), dial (fire), fuse (powder: the spark speeds up),
  // double dial (scares: two chances), spiral (webs and spiders), closing ring (falls and cages), pendulum (monsters).
  const CHECK_SHAPE = { knobless: 'bar', weepdoll: 'double', frostbreath: 'ring', stormjar: 'fuse', pushfloor: 'bar', boulder: 'swing', junkheap: 'fuse',
    jailer: 'bar', mourner: 'double', jelly: 'pulse', slaggolem: 'swing', hoarder: 'bar', bridgetroll: 'swing', mara: 'spiral', alarmplate: 'pulse', returngate: 'bar', bellkeeper: 'double', tracker: 'swing', pendulum: 'swing', snare: 'pulse', miasma: 'spiral', oilslick: 'ring', bolt: 'double', flood: 'pulse', bell: 'fuse', falsedoor: 'double', tar: 'fuse',   // 1.26
    skeleton: 'swing', zombie: 'swing', lich: 'double', imp: 'double', hound: 'swing', siren: 'double', demon: 'swing', sapper: 'bar', warlord: 'swing', rats: 'pulse',
    spikes: 'bar', arrows: 'bar', gate: 'bar', mimic: 'bar', powder: 'fuse', fire: 'ring', portrait: 'double', ghost: 'double', web: 'spiral', spider: 'spiral',
    trapdoor: 'pulse', cage: 'pulse', goblin: 'swing', archer: 'swing', ogre: 'swing', shaman: 'swing',
    eyes: 'double', bones: 'pulse', mirror: 'ring', creak: 'bar', coffin: 'fuse', musicbox: 'spiral', shade: 'double', bats: 'swing' };   // v15.1
  // 1.24 (D, P0-6): checks by shape in the wave's stats: checkByShape[shape] = { ok, crit, miss, skip } (+ auto: fired by itself in the
  // calm gap of P1-3)
  function shapeStat(shape, res) { const B = fl.stats.checkByShape || (fl.stats.checkByShape = {}), o = B[shape] || (B[shape] = { ok: 0, crit: 0, miss: 0, skip: 0 }); o[res] = (o[res] || 0) + 1; }
  // 1.24 (D, P1-6; testers: 81% misses on the trapdoor's pulse, 32% on the monsters' swing against the bar's ~half): the graze window
  // of these two x S.okPulse / S.okSwing (the crit strip as before). Measured at wave 4 (t124d_data widths, 16 checks each, a 390 px
  // phone), how long the bead stays in the graze window and its size: bar 0,42 s (113 px); pulse 0,40 -> 0,64 s (a ring band of
  // 18 -> 28 px); swing 0,26 -> 0,45 s a pass (it has two; the zones sit in the fast middle of the arc; 49 -> 81 px).
  const OK_WIDE = { pulse: () => S.okPulse || 1, swing: () => S.okSwing || 1 };
  // 1.24 (D, P1-3; a tester got 23 checks in 29 s of wave 1): in waves 1-S.calmWaves and while the guide runs, after a check the next
  // one waits S.calmGap s (game time; the world runs at its normal speed then); what wants a check meanwhile fires by itself as a
  // graze (not remembered: it still asks later), counted in stats.calmAuto and checkByShape[shape].auto. From wave 3 as before.
  const calmChecks = () => S.calmGap > 0 && !!run && (run.wave <= S.calmWaves || run.tut >= 0);
  function calmFire() {
    for (const it of fl.items.values()) {
      if (!checkWanted(it) || skullHolds(it) || !needsCheck(it)) continue;
      if (fire(it, mods.okPw)) { fl.stats.calmAuto = (fl.stats.calmAuto || 0) + 1; bt(it.type).ok++; shapeStat(CHECK_SHAPE[it.type] || 'bar', 'auto'); }
    }
  }
  const SHAPE_NAME = L({ bar: 'pasek', ring: 'tarcza', fuse: 'lont', double: 'podwójna tarcza', spiral: 'spirala', pulse: 'krąg', swing: 'wahadło' },
    { bar: 'bar', ring: 'dial', fuse: 'fuse', double: 'double dial', spiral: 'spiral', pulse: 'ring', swing: 'pendulum' });
  const SHAPE_DUR = { bar: 1, ring: 1.15, pulse: 0.95, swing: 1.55, fuse: 1.25, double: 1.2, spiral: 1.25 }, LVL_ZONE = [1, 1, 1.15, 1.3];
  // Swing: there and back (two passes). It speeds up towards the middle and slows near the ends (±35%), a pendulum.
  // v12 had three passes of a full pendulum (20% crits in the real run), v12.1 two slow ones (86%, "too slow").
  const SWING_PASSES = 2, SWING_EASE = 0.35;
  const checkPos = (c, u) => {
    u = clamp(u, 0, 1);
    if (c.shape === 'fuse') return Math.pow(u, 1.7);   // the spark crawls, then races
    if (c.shape !== 'swing') return u;
    const k = Math.min(SWING_PASSES - 1, Math.floor(u * SWING_PASSES)), s = u * SWING_PASSES - k;
    const q = s - SWING_EASE * Math.sin(2 * Math.PI * s) / (2 * Math.PI);
    return k % 2 ? 1 - q : q;
  };
  // A stronger hero makes the needle quicker: +1.5% "difficulty" a level, the needle by its square root (level 11 +7%, level 21 +14%).
  const CHECK_LV_SPEED = 0.015;
  // 1.05 (testers: no time to watch the heroes, a check every 2-5 s and the world standing ~38% of a wave; the author's rules):
  // one check decides how a trap works for the rest of the wave. A crit or a graze is remembered and the trap then fires by
  // itself with that strength; a miss (or no tap) asks again the next time it fires. A hit that would kill always asks (the
  // skull), and letting that one go switches the trap off until it can hit without killing.
  // 1.09 (author): the answer stays with the trap from wave to wave. Only an upgrade asks again (the answer belongs to a level),
  // or the heroes putting the trap out of use in any way (disarmed, smashed, a monster killed, jammed, its furniture broken);
  // moving it, or taking it down and putting it back on the same spot, keeps it. A miss asks again the next time it fires, and a
  // hit that would kill always asks (the skull). Kept as two plain fields, so the save keeps them too.
  const memOf = it => it.memRes && it.memLvl === (it.lvl || 1) ? it.memRes : null;
  function forgetMem(it, quiet) { if (!it.memRes) return; it.memRes = null; if (!quiet) { fl.stats.memLost = (fl.stats.memLost || 0) + 1; bt(it.type).memLost = (bt(it.type).memLost || 0) + 1; } }
  const putOut = it => !it.worn && (it.disabled || it.broken || it.jamUntil > fl.time);   // the heroes stopped it (worn: its own limit or a card)
  const memPw = it => { const m = memOf(it); return m === 'crit' ? mods.critPw : m === 'ok' ? mods.okPw : 0; };
  function skullHolds(it) {   // switched off at a skull: it stays off while its hit (the remembered one, or a graze) would kill
    if (!it.skullOff) return false;
    if (lethalFor(it, memPw(it) || mods.okPw)) return true;
    it.skullOff = false; return false;
  }
  const needsCheck = it => { const pw = memPw(it); return !pw || lethalFor(it, pw); };
  function checkTick() {
    if (fl.check || fl.ending !== null) return;
    if (combatMode() !== 'classic') { combatFire(); return; }
    // what already has an answer fires by itself; with a finger held on the map (fast-forward) everything does,
    // and what has no answer yet fires at graze strength (v14)
    for (const it of fl.items.values()) {
      if (it.memRes && putOut(it)) forgetMem(it);
      if (!checkWanted(it) || skullHolds(it)) continue;
      const pw = memPw(it);
      if (ff) { if (fire(it, pw || mods.okPw)) { fl.stats.autoFires = (fl.stats.autoFires || 0) + 1; if (!pw) bt(it.type).ok++; } }
      else if (pw && !lethalFor(it, pw) && fire(it, pw)) { fl.stats.memFires = (fl.stats.memFires || 0) + 1; bt(it.type).memFires = (bt(it.type).memFires || 0) + 1; }
    }
    if (ff || fl.time < fl.checkGap) return;
    if (calmChecks() && fl.time < (fl.calmUntil || 0)) { calmFire(); return; }   // 1.24 (D, P1-3)
    for (const it of fl.items.values()) {
      if (!checkWanted(it) || skullHolds(it) || !needsCheck(it)) continue;
      const inA = heroesInArea(it), shape = CHECK_SHAPE[it.type] || 'bar';
      const maxL = inA.reduce((a, h) => Math.max(a, h.lvl), 1);
      const kz = S.checkDiff * (1 + 0.02 * Math.min(10, run.wave - 1)) / LVL_ZONE[it.lvl || 1], ks = S.checkDiff * (1 + CHECK_LV_SPEED * Math.min(20, maxL - 1));
      const rw = 0.09 / kz, lo = shape === 'swing' ? 0.08 : 0.12;
      const gw = Math.min(0.4 / kz * (OK_WIDE[shape] ? OK_WIDE[shape]() : 1), 0.96 - lo - rw);   // 1.24 (D, P1-6): wider for the pulse and the swing, never off the shape
      // where the zones sit: anywhere on the shape (the critical strip before or after the green one; in a pulse always inside)
      const start = lo + Math.random() * Math.max(0, 0.96 - lo - gw - rw);
      let g0, g1, r0, r1, z2 = null;
      if (shape === 'double') {   // two smaller windows, one in each half of the dial: two chances, less room
        const g = gw * 0.7, r = rw * 0.85, a = 0.08 + Math.random() * Math.max(0, 0.46 - 0.08 - g - r), b = 0.52 + Math.random() * Math.max(0, 0.94 - 0.52 - g - r);
        g0 = a; g1 = a + g; r0 = g1; r1 = r0 + r; z2 = { g0: b, g1: b + g, r0: b + g, r1: b + g + r };
      } else if (shape !== 'pulse' && Math.random() < 0.5) { r0 = start; r1 = r0 + rw; g0 = r1; g1 = g0 + gw; }
      else { g0 = start; g1 = g0 + gw; r0 = g1; r1 = r0 + rw; }
      // Seria: everything else that is ready to fire right now joins this check, so one tap answers the whole volley
      const extra = [];
      if (S.series) for (const o of fl.items.values()) { if (o !== it && extra.length < SERIES_MAX && checkWanted(o) && !skullHolds(o) && needsCheck(o)) extra.push(o); }
      const all = [it].concat(extra);
      const lock = new Map(all.map(o => [o, heroesInArea(o)]));   // 1.09: who it aims at, pinned (they keep walking in the slow motion)
      fl.check = { it, extra, shape, maxL, lock, t0: realNow + CHECK_PREP, prepT0: realNow, go: false, dur: CHECK_DUR / Math.sqrt(ks) * SHAPE_DUR[shape], g0, g1, r0, r1, z2, rot: Math.random() * Math.PI * 2,
        lethalOk: all.some(o => lethalFor(o, mods.okPw)), lethalCrit: all.some(o => lethalFor(o, mods.critPw)), result: null, resT: 0 };
      fl.stats.checks++; all.forEach(o => { bt(o.type).checks++; });
      if (extra.length) { fl.stats.volleys = (fl.stats.volleys || 0) + 1; fl.stats.volleyTraps = (fl.stats.volleyTraps || 0) + extra.length; }
      fl.check.note = [inA.some(h => h.state === 'disarm' && h.item === it) ? L('rozbraja ją!', 'disarming it!') : '',
        inA.some(h => h.crystal) ? L('niesie Gloomheart!', 'has the Gloomheart!') : '',
        it.type === 'spikes' && inA.some(held) ? L('stoi: ×', 'standing: ×') + dec(1.5) : '',
        inA.some(caged) ? L('w klatce +50%', 'caged +50%') : '',
        inA.some(webbed) && it.type !== 'web' ? L('w sieci +30%', 'webbed +30%') : '',
        it.type === 'spikes' && mods.stickySpikes && inA.some(h => webbed(h) || rooted(h)) ? L('lepkie kolce ×', 'sticky spikes ×') + dec(1 + mods.stickySpikes) : '',
        calmReady(it) ? L('cisza ×', 'calm ×') + dec(1 + mods.calmStorm) : '',
        TRAPS[it.type] && mods.bloodRite && fl.stats.kills ? L('krew ×', 'blood ×') + fmt2(1 + mods.bloodRite * fl.stats.kills) : '',
        inA.some(h => h.type === 'warrior' && fl.time < h.shieldUpUntil) ? L('tarcza -', 'shield -') + Math.round((1 - Math.min(...inA.filter(h => h.type === 'warrior' && fl.time < h.shieldUpUntil).map(h => h.R.shield))) * 100) + '%' : '',
        inA.some(h => h.fear >= 0.6 * h.courage) ? L('blisko ucieczki', 'about to flee') : '',
        inA.some(h => fl.time < h.wardUntil) ? L('talizman', 'charm') : '',
        maxL >= 12 ? L('poz. ' + maxL + ': szybciej', 'lvl ' + maxL + ': faster') : ''].filter(Boolean).join(' · ');
      sfx('warn');
      if (run.checkHints > 0 && run.tut < 0) { run.checkHints--; setHint(L('Skill check: po "Uwaga!" stuknij mapę. Obwódka to draśnięcie, wypełniona strefa to krytyk, czaszka znaczy, że ktoś zginie. Pułapka pamięta trafiony wynik, też w kolejnych falach, i dalej bije sama.', 'Skill check: after "Watch out!", tap the map. The outline is a graze, the filled zone a crit, a skull means someone dies. The trap remembers a hit, in later waves too, and keeps striking on its own.')); }
      if (run.tut >= 0) tutEvent('check');
      return;
    }
  }
  function resolveCheck(p) {   // p (tests): a position on the shape; a tap: where the needle is right now
    const c = fl.check;
    if (!c || c.result) return;
    if (p === undefined) { if (realNow < c.t0) return; p = checkPos(c, (realNow - c.t0) / c.dur); }
    let res = 'miss', pw = 0;
    const z = c.z2;
    if ((p >= c.r0 && p <= c.r1) || (z && p >= z.r0 && p <= z.r1)) { res = 'crit'; pw = mods.critPw; }
    else if ((p >= c.g0 && p <= c.g1) || (z && p >= z.g0 && p <= z.g1)) { res = 'ok'; pw = mods.okPw; }
    c.result = res; c.resT = realNow; c.p = p; shapeStat(c.shape, res);   // 1.24 (D, P0-6)
    const all = [c.it].concat(c.extra || []);
    // 1.05: the answer stays (1.09: from wave to wave); a skull check of a trap that already had one decides only this hit
    if (res !== 'miss') all.forEach(o => { if (!memOf(o)) { o.memRes = res; o.memLvl = o.lvl || 1; } o.skullOff = false; });
    tl('ch', c.it.type, c.it.x, c.it.y, res, heroesInArea(c.it).length, all.length - 1, c.maxL || 1, Math.round((p - (c.r0 + c.r1) / 2) * 100));   // v36: the strongest level near it and how far from the red strip the tap landed (in % of the shape)
    sfx(res); if (res === 'crit') buzz(25);
    all.forEach(o => { bt(o.type)[res === 'crit' ? 'crit' : res === 'ok' ? 'ok' : 'miss']++; });
    if (run.tut >= 0) tutEvent('resolved');
    // 1.04: a tester grazed 37 times in a row and never aimed at the crit: after 6 checks without one, say it once a run
    if (res === 'crit') run.noCrit = 0; else run.noCrit = (run.noCrit || 0) + 1;
    if (run.noCrit >= 6 && !run.critHinted) { run.critHinted = true; setHint(L('Celuj w wypełnioną strefę: krytyk bije ok. 2,5 raza mocniej niż draśnięcie (obwódka).', 'Aim for the filled zone: a crit hits about 2.5 times harder than a graze (the outline).')); }
    if (res === 'miss') {
      all.forEach(o => { o.cd = cdOf(o.type) * 0.5 || 1; });
      floatTile(c.it.x, c.it.y, L('Pudło', 'Miss'), '#a69bbb', 15, -0.8); fl.stats.checkMiss++;
      tutSpikeSure(c);   // 1.24 (B, P1-5)
      return;
    }
    const victims = new Set();
    all.forEach(o => heroesInArea(o).concat((c.lock && c.lock.get(o)) || []).forEach(h => victims.add(h)));
    const lk = o => c.lock && c.lock.get(o);
    fire(c.it, pw, { lock: lk(c.it) });
    (c.extra || []).forEach(o => { if (fl.items.get(key(o.x, o.y)) === o && !o.disabled && !(o.jamUntil > fl.time) && !(MONSTERS[o.type] && o.hp <= 0)) fire(o, pw, { lock: lk(o) }); });
    if (res === 'crit') {
      fl.stats.checkCrit++; shake = Math.max(shake, 0.22); floatTile(c.it.x, c.it.y, all.length > 1 ? L('SERIA: KRYTYK!', 'VOLLEY CRIT!') : L('KRYTYK!', 'CRIT!'), '#ff6b6b', 19, -1.2);
      knockCriticalLoot(victims);
    }
    else { fl.stats.checkOk++; floatTile(c.it.x, c.it.y, L('Draśnięcie', 'Graze'), '#8be38f', 14, -1.2); }
  }
  function knockCriticalLoot(victims) {
      victims.forEach(h => {   // a critical knocks a piece of gear out of the hero's pack (v13: no Esencja for it, so loot is a risk again)
        if (h.dead || !h.inv.length) return;
        const lost = h.inv.splice(rand(0, h.inv.length - 1), 1)[0];
        const q = heroPos(h); burst(q.x, q.y, rarColor(lost.r), 10);
        floatHero(h, L(G3(HITEMS[lost.type].g, 'Wypadł', 'Wypadła', 'Wypadły') + ' ' + HITEMS[lost.type].name + '!', 'Dropped ' + HITEMS[lost.type].name + '!'), '#c3b2ff', 14, -1.0);
        // 1.20: it lands next to him (it used to vanish), no greed for it, and he wants it back (lootDecision); no room: gone as before
        if (dropItem(h, lost, 0, true, { knocked: true })) {
          fl.stats.gearKnocked = (fl.stats.gearKnocked || 0) + 1; tl('kn', h.id, lost.type);
          if (Math.random() < 0.6) fl.party.queueSay.push({ id: h.id, text: pick(SAY.gearKnocked), at: fl.time + 0.3, prio: 2 });
        }
      });
  }
  function skipCheck() {
    const c = fl.check; if (!c || c.result) return;
    c.result = 'skip'; c.resT = realNow; fl.stats.checkSkip++; shapeStat(c.shape, 'skip');   // 1.24 (D, P0-6)
    // 1.05: let go at a skull, the trap stays quiet while its hit would kill; otherwise it asks again next time
    [c.it].concat(c.extra || []).forEach(o => { o.skipUntil = fl.time + 1.2; bt(o.type).skip++; if ((c.lethalOk || c.lethalCrit) && lethalFor(o, memPw(o) || mods.okPw)) { o.skullOff = true; fl.stats.skullOff = (fl.stats.skullOff || 0) + 1; } });
    tl('ch', c.it.type, c.it.x, c.it.y, 'skip', heroesInArea(c.it).length);
    if (c.lethalOk && c.lethalCrit) { fl.stats.skipLethal++; bt(c.it.type).skipLethal++; }
    tutSpikeSure(c);   // 1.24 (B, P1-5)
  }
  // 1.24 (B, P1-5: a tester's spikes never went off in the guide): in the guide's first wave every spikes go off at least once. A miss
  // or a let-go check of spikes that have not fired yet still springs them, at graze strength (once each).
  function tutSpikeSure(c) {
    const it = c && c.it;
    if (!run || run.tut < 0 || run.wave !== 1 || !it || it.type !== 'spikes' || it.tutSure || (it.w && it.w.f > 0)) return false;
    if (fl.items.get(key(it.x, it.y)) !== it || it.disabled) return false;
    it.tutSure = true; it.cd = 0; it.skipUntil = 0; it.jamUntil = 0;
    const ok = fire(it, mods.okPw, { lock: c.lock && c.lock.get(it) });
    if (ok) { floatTile(it.x, it.y, L('Kolce i tak kłują', 'Spikes strike anyway'), '#ffd27a', 13, -1.3); fl.stats.tutSpike = (fl.stats.tutSpike || 0) + 1; }
    return ok;
  }
  function clearCheck() { fl.check = null; fl.checkGap = fl.time + 0.25; if (calmChecks()) fl.calmUntil = fl.time + S.calmGap; }   // 1.24 (D, P1-3): the calm gap
  function updateCheck() {
    const c = fl.check;
    if (!c) return;
    if (c.result) { if (realNow - c.resT > 0.35) clearCheck(); return; }
    if (!c.go && realNow >= c.t0) { c.go = true; sfx('go'); }
    if ((realNow - c.t0) / c.dur >= 1) skipCheck();
  }

  /* ================= simulation step (game time) ================= */
  const heroCode = h => h.gone ? 'g' : h.state === 'caged' ? 'c' : h.crystal ? 'k' : h.fleeing ? 'f' : h.state === 'rest' ? 'r' : h.state === 'fight' ? 'b' : h.state === 'disarm' ? 'x' : h.state === 'boss' ? 'h' : h.lost ? 'l' : fl.time < h.panicUntil ? 'p' : 'w';
  // One pursuit spans all hand-offs. Only its starting time is needed in
  // a suspended game. A legacy raid might already be carrying the gem.
  function ydFinishChase(saved){
    const s=fl.stats;
    if(Number.isFinite(fl.chaseAt)){
      const elapsed=Math.round(Math.max(0,fl.time-fl.chaseAt)*10)/10;
      s.lastChaseSeconds=elapsed;
      s.chaseSeconds=Math.round(((s.chaseSeconds||0)+elapsed)*10)/10;
    }
    fl.chaseAt=null;
    if(saved)fl.lastRescue=fl.time;
  }
  function takeCrystal(atHeart) {
    const P = fl.party, carrier = atHeart.slice().sort((a, b) => b.hp - a.hp)[0];
    if (!carrier) return;
    fl.gemFlight = null;
    fl.chaseAt=fl.time;
    carrier.crystalAt = fl.time; carrier.crystalSource = 'heart';
    carrier.crystal = true; carrier.fleeing = false; P.carrierId = carrier.id; P.plan = 'escape'; P.steal = 0;
    fl.stats.crystalTaken++; tl('ct', carrier.id); ydRaidMark('c', carrier); buzz(70); sfx('stolen');
    ydDhTheft(carrier);
    ydDnEvent('theft', carrier);
    if (singleCampaign() && fl.stats.crystalTaken === 1) {
      // One six-second alarm from the Heart. Handoffs and subsequent thefts
      // do not refresh it, and disarmed or jammed devices stay that way.
      ydSignalIntruder({x:fl.heart.x, y:fl.heart.y, type:'heart'}, carrier, roomOf(fl.heart.x,fl.heart.y), 1);
      for (const it of fl.items.values()) {
        if (TRAPS[it.type] && !it.disabled && ITEMS[it.type].slot === 'floor' && it.cd > 0) it.cd *= .5;
      }
      fl.threatDirty = true;
    }
    if(run.oneHeart && mods.secondHeart && !fl.stats.secondHeart){
      fl.stats.secondHeart=1;
      const held=setStatus(carrier,'root',2.5,'secondheart');
      if(!held)setStatus(carrier,'slow',2.5,'secondheart');
      floatHero(carrier,held?L('Gloomheart trzyma!','Gloomheart snare!'):L('Spowolnienie','Slowed'),'#ffad94',14,-1.3);
      tl('cx2',carrier.id,held?'hold':'slow');
    }
    floatTile(fl.heart.x, fl.heart.y, L('Wyrwali Gloomheart!', 'Gloomheart taken!'), '#ff6b6b', 18, -1.2); shake = Math.max(shake, 0.2);
    say(carrier, pick(SAY.steal), 4, 2.2);
    alive().forEach(h => {   // 1.17: those who see it or hear it head out (h.plan); the rest learn when they rejoin
      if (h !== carrier && !perceives(h, carrier, true)) return;
      h.plan = 'escape'; if (h.state === 'boss' || h.state === 'rest' || h.state === 'talk') h.state = 'walk'; h.needPlan = true; if (h !== carrier && Math.random() < 0.4) say(h, pick(SAY.escape), 2);
    });
    if (!tutPop('theft')) setHint(L('Niosą Gloomheart! Wystrasz lub zabij nosiciela przed wyjściem, a Gloomheart wróci do komnaty.', 'They have the Gloomheart! Scare or kill the carrier before they escape to return the Gloomheart to its chamber.'));
  }
  const stealNeed = () => ((singleCampaign() ? 6.5 : 5) + 1.5 * (mods.heavyCrystal || 0)) / Math.pow(2, mods.glass);
  function step(dt) {
    if(fl.ending!=null||(run.oneHeart&&ydDefeated()))return;
    fl.time += dt;
    gameLaterRun();   // 1.26
    fl.cardMult = cardMultNow();
    fl.quietCheckT = (fl.quietCheckT || 0) - dt;
    if (fl.quietCheckT <= 0) { fl.quietCheckT = 0.1; fl.quiet = quietNow(); }   // v15.1: checked 10 times a second (was 5)
    if (fl.quiet) { fl.quietT += dt; if (autoFFOn()) fl.autoFFTime += dt; } else fl.quietT = 0;
    fl.cclock += dt * (fl.quiet ? S.comboQuiet : 1);   // 1.12.1: in the quiet the combo clock runs slower (S.comboQuiet), not stopped (1.11.1) and not at full speed (1.12)
    chainTick();   // Prototype 1.01: a combo chain that ran out is cashed in
    if (mods.hauntedGallery) fl.portraitRooms = portraitRooms();
    if (fl.echoQ && fl.echoQ.length) {   // Echo mechanizmów
      const due = fl.echoQ.filter(e => e.at <= fl.time);
      fl.echoQ = fl.echoQ.filter(e => e.at > fl.time);
      due.forEach(e => { if (fl.items.get(key(e.it.x, e.it.y)) === e.it && fire(e.it, e.pw, { echo: true })) { floatTile(e.it.x, e.it.y, 'Echo!', '#ffd27a', 14, -1.1); fl.stats.echoes = (fl.stats.echoes || 0) + 1; } });
    }
    if (ff) fl.stats.ffTime += dt;
    if ((UI.speed || 1) > 1) fl.stats.speedTime = (fl.stats.speedTime || 0) + dt;
    if (fl.queue.length) {
      // the rest of the party waits at the door while the ones inside run out; then they go in as a new group
      const routed = fl.party.plan === 'flee' && fl.heroes.length > 0;
      if (routed && alive().length && (fl.holdT = (fl.holdT || 0) + dt) < 8) { /* waiting outside */ }
      else {
        if (routed) regroupAtDoor();
        fl.spawnTimer -= dt;
        ydOmenDoor();
        // 0.36.0: one after another, each as soon as the doorway is free. When somebody is held in it, the next one comes in
        // beside him after 4 s, and after 12 s whatever happens, so nobody can lock the others out. Nobody moves before the
        // gate opens, so that time does not count.
        if (fl.spawnTimer <= 0) {
          const free = doorClear(), wait = fl.doorWait = free || !fl.gateOpen ? 0 : (fl.doorWait || 0) + dt, side = !free && wait > 4 ? doorSide() : null;
          if (free || side || wait > 12) { spawnHero(fl.queue.shift(), side); fl.spawnTimer = 0.25; fl.doorWait = 0; }
        }
      }
    }
    ydOmenTick(dt); ydBossTick(); ydDqTick();
    fl.items.forEach(it => {
      if (it.cd > 0) { it.cd = Math.max(0, it.cd - dt); if (it.detected && it.cd <= 0.3 && it.cd + dt > 0.3) fl.threatDirty = true; }
      if (it.jamUntil && it.jamUntil <= fl.time && it.jamUntil > fl.time - dt - 1e-6) fl.threatDirty = true;
      if (it.anim > 0) it.anim = Math.max(0, it.anim - dt);
    });
    if (fl.zones.length) fl.zones = fl.zones.filter(z => z.until > fl.time);
    hazardsTick(dt); plagueAirTick(dt);   // 1.26: Wyziewy, Kolczatki, Morowe powietrze
    regenTick(dt);
    if (fl.silence) fl.stats.silenceTime += dt;
    if (fl.threatDirty) rebuildThreat();
    fl.doors.forEach(d => { if (d.wasClosed && d.closedUntil <= fl.time) { d.wasClosed = false; replanAll(); } });
    fl.party.thinkT -= dt;
    if (fl.party.thinkT <= 0) { partyThink(0.25 - fl.party.thinkT); fl.party.thinkT = 0.25; checkThresholds(run.total + fl.score); }
    ydDirect38(dt);sayTick();   // 1.10: lines waiting for their turn
    if (fl.tl) {   // once a second: where everyone is, how hurt and how scared (for the test log)
      fl.tl.smpT -= dt;
      if (fl.tl.smpT <= 0 && fl.tl.smp.length < 1200) {
        fl.tl.smpT = 1;
        const row = [Math.round(fl.time)];
        fl.heroes.forEach(h => { if (!h.dead && !h.fled) row.push(h.id, h.tx, h.ty, Math.round(h.hp), Math.round(h.fear), heroCode(h)); });
        fl.tl.smp.push(row);
      }
    }
    ydRaidTick();   // 0.37.0: the raid map
    fl.disarmKeys = null;
    fl.heroes.forEach(h => { if (h.state === 'disarm' && h.item && !h.dead && h.item.detected) { fl.disarmKeys = fl.disarmKeys || new Set(); areaOf(h.item).forEach(t => fl.disarmKeys.add(key(t[0], t[1]))); } });
    // 1.04: the party gathers at the door while "Fala N" shows, then goes in (testers met the first check 0,1-0,9 s after
    // the start and often missed it): no hero moves and no trap fires until then
    if (!fl.gateOpen && fl.time >= GATE_T) { fl.gateOpen = true; const L = leader(); if (L) say(L, pick(SAY.gate), 2, 1.6); }   // 1.17: the leader ('za mną'), not the first one in
    if (fl.gateOpen) {
      fl.heroes.forEach(h => { if (!h.dead && !h.fled && !run.defeatCause) updateHero(h, dt); });
      if(run.defeatCause)return;
      checkTick();
    }
    tickEncounters();
    monstersTick(dt);
    // The Heart burns the first attacker while the group pulls it free.
    const P = fl.party, atHeart = alive().filter(h => h.state === 'boss' && !rooted(h) && h.type !== 'cultist');   // 1.26: held fast he cannot pry, a cultist drinks instead
    if (!atHeart.length && P.steal > 0) P.steal = Math.max(0, P.steal - 0.5 * dt);   // 1.17 (6.8 #12): pried loose half way and left, the crystal settles back
    if (atHeart.length && P.plan === 'assault' && fl.ending === null) {
      // 1.26 (5.4) Ostatni zryw: one of them below 30% HP: the whole group pries x1,5 (desperation)
      const zryw = atHeart.some(h => h.hp < 0.3 * h.max);
      if (zryw && !fl.zrywSaid) { fl.zrywSaid = true; const d = atHeart.find(h => h.hp < 0.3 * h.max); floatHero(d, L('Ostatni zryw!', 'Last push!'), '#ff9a3c', 15, -1); say(d, pick(SAY.lastPush), 4, 2); fl.stats.lastPush = (fl.stats.lastPush || 0) + 1; }
      // Keep at least one second of visible effort even for a full party
      // with Glass Heart. Being tired reduces leverage but never blocks theft.
      const effort = atHeart.reduce((total, h, i) => total + (i ? .5 : 1) * (h.winded ? .75 : 1), 0);
      P.steal += dt * Math.min(stealNeed(), effort * (zryw ? 1.5 : 1));
      const best=fl.stats.stealMax||0;
      fl.stats.stealMax = Math.max(best, P.steal / stealNeed());
      // Once per threshold, even if the group lets go and tries again.
      if(best<.12&&fl.stats.stealMax>=.12)sfx('danger');
      else if(best<.72&&fl.stats.stealMax>=.72)sfx('breach');
      fl.heartHit = 0.12;
      const campaign = campaignPressure();
      damage(atHeart[0], (!campaign && run.wave > 1 && singleCampaign() ? 8 : 5) * dt, HEART);
      if (run.wave >= 2) {
        const cry = ((campaign ? .04 : .06) + (mods.heartCry || 0)) * (omenK(run.wave, 'heartCry') || 1);
        for (const h of atHeart) if (!h.boss) addFear(h, cry * h.courage * dt, null, 'heartcry');
        if (!fl.cryShown) { fl.cryShown = true; floatTile(fl.heart.x, fl.heart.y, L('Gloomheart krzyczy!', 'Gloomheart screams!'), '#ff9ab0', 15, -1.6); tutPop('heartCry'); }
      } else if (run.wave === 1) {
        // Only the guided opening, demo and legacy runs guarantee first-wave safety.
        for (const h of atHeart) addFear(h, (campaign ? .15 : .30) * h.courage * dt, null, 'heart');
        if (!campaign && P.steal >= 0.85 * stealNeed()) {
          P.steal = 0.85 * stealNeed(); fl.stats.repelled = 1;
          say(atHeart[0], pick(SAY.heartRepel), 4, 2.2); floatTile(fl.heart.x, fl.heart.y, LL('Gloomheart ich odpycha!', 'Gloomheart repels them!'), '#ff9ab0', 15, -1);
          atHeart.forEach(h => { addFear(h, 0.4 * h.courage, null, 'heart'); if (!h.fleeing && !h.dead) startFlee(h); });
          P.plan = 'leave'; alive().forEach(h => { h.needPlan = true; if (h.state === 'rest' || h.state === 'talk' || h.state === 'boss') h.state = 'walk'; });
          const L = atHeart.find(h => !h.fleeing && !h.dead) || alive().find(h => !h.fleeing && atHeart.some(a => canHear(h, a))); if (L) say(L, pick(SAY.leave), 3);   // 1.17: one who was there
        }
      }
      // The Heart can kill the last attacker on this very tick.
      if (P.steal >= stealNeed()) { const by = atHeart.filter(h => !h.dead && !h.fled && !h.gone && h.state === 'boss' && !rooted(h)); if (by.length) takeCrystal(by); }
    }
    // 1.26 Kultysta: Spijanie: he takes back what the heart already ate (fl.fed), 6 x (1 + 0,05 L) a second; it has to be fed again
    { const dr = alive().filter(h => h.state === 'drink'); if (dr.length && fl.ending === null) dr.forEach(h => { const x = Math.min(fl.fed, 6 * (1 + 0.05 * h.lvl) * dt); if (x > 0) { fl.fed -= x; h.drank = (h.drank || 0) + x; fl.stats.essDrained = (fl.stats.essDrained || 0) + x; fl.heartHit = 0.12; if (fl.time - (h.drinkFT || -9) > 1.5) { if (!h.drinkSaid || Math.random() < 0.15) { h.drinkSaid = true; say(h, pick(SAY.cultDrink), 2); } h.drinkFT = fl.time; floatTile(fl.heart.x, fl.heart.y, L('Spija −', 'Drinks −') + fmtE(x / dt * 1.5), '#c86a7a', 13, -1.1); } } }); }
    if (fl.heartHit > 0) fl.heartHit -= dt;
    // 0.38: only the patience clock stops. Combat and hazards continue.
    fl.patT = (fl.patT || 0) + ydPatience38(dt);
    if (!fl.fearless && fl.ending === null && fl.patT >= ydPatienceLimit38()) becomeImpatient();   // 1.26 Pośpiech: 60 s
    if (fl.ending === null && !fl.exhausted && fl.patT >= S.waveTime + 60) waveExhausted();   // 1.24: worn out, they walk out (up to 1.23 they were teleported out here)
    if (fl.ending === null && (fl.exhausted || fl.patT >= S.waveTime)) homeRunTick(dt);   // 1.27.3: the way home (stuck ones walk out by themselves)
    if (fl.ending === null && fl.patT >= S.waveTime + 150) waveForceOut();
    if (fl.ending === null && fl.time >= (fl.longAt || 240)) { fl.longAt = fl.time + 120; try { logLong(); } catch (e) { perfErr(e); } }   // 1.27.4: a long wave reports itself   // 1.24: the true safety net: nobody stays forever
    if (fl.ending === null && fl.queue.length === 0 && fl.heroes.length && fl.heroes.every(h => h.dead || h.fled)) {
      // The final pose gets a beat on the floor, even when fast-forwarding.
      // Keep the existing length for a party walking out without a last kill.
      gemHome();
      const lastDeath=fl.heroes.reduce((last,h)=>h.dead&&h.outR>last?h.outR:last,-Infinity);
      fl.ending=Math.max(1.2, HERO_OUT + .95 - (realNow-lastDeath));
      fl.check=null;
    }
    fl.heroes.forEach(h => { if (h.bubble && h.bubble.until <= fl.time) h.bubble = null; });
  }

  /* ================= main loop (real time) ================= */
  function timeScale() {
    if (!fl || modalOpen || fl.phase !== 'raid' || fl.ending!=null || paused) return 0;
    if (fl.check && !fl.check.result) return tutCheckHold() ? 0 : CHECK_SLOW;   // 1.09 (author: more time to watch the heroes): slowed, not stopped (was 0.06); 1.15.1: the guide's first check stops the world
    const sp = 1;   // v14: no speed button; holding the finger speeds up
    if (ff) return Math.max(S.ffSpeed, sp);
    return Math.max(sp, ffAuto);   // nothing happening: the game hurries on by itself (1.02: speeds up smoothly, slows down at once)
  }
  let ffAuto = 1;
  const GATE_T = 1.8;   // s at the door before a wave goes in
  // 1.13 (author: the quiet goes on while they rest and talk it over): talks, the stop before a known room and rests are
  // quiet like any other moment with nothing of yours near (1.12.1 held the fast-forward back in the scenes)
  // Presentation only. Do not change quietWhy, the combo clock or manual FF.
  const ydSpotlight38=()=>fl.party?.duel38?(fl.party.duel38.battle?L('Bitwa obozów','Party battle'):L('Pojedynek','Duel')):fl.scene38?.focus38||(fl.highlight38?.until>fl.time&&fl.highlight38.label);
  const autoFFOn = () => S.autoFF > 1 && fl && fl.phase === 'raid' && fl.quietT > 0.3 && !fl.check && fl.gateOpen && !ydSpotlight38();   // v15.1: after 0,3 s of quiet (was 0,8)
  // "Quiet" = nobody near anything of yours: no hero within a step of the tiles a ready trap, a monster or loot reaches
  // (1.02; up to 1.01 the whole room counted), nobody fighting, caged, disarming or at the heart.
  // Resting after a retreat counts as quiet, and so (1.13) does the stop before a known room: they only talk there.
  // (Up to 1.12.1 that stop, P.prep, was never quiet; the rush into the room is still caught by the rule below.)
  const QUIET = { r: 1, cd: 1 };   // 1.02: steps from a hero to anything of yours that still count as quiet (0 = the old room rule)
  const quietNow = () => !quietWhy();
  function quietWhy() {   // 1.02: names what keeps it from being quiet (null = quiet); the tests read it
    if (fl.ending !== null) return 'ending';
    const crew = alive(), inPit = fl.heroes.filter(h => h.gone && !h.dead && !h.fled);
    // 1.13 (author: quiet while a hero is down a trapdoor, and while all of them sit in cages): nobody left up here but
    // the ones in a trapdoor, or everyone caged, is quiet: nothing happens until they climb out or a cage opens
    if (!crew.length) return inPit.length ? null : 'empty';
    if (crew.every(h => caged(h))) return null;
    for (const h of crew) {
      if (h.sip) return 'potion';
      if (h.state === 'fight' || h.state === 'disarm' || h.state === 'boss' || h.state === 'free' || h.state === 'loot' || h.state === 'smash') return h.state;   // 1.20: searching a body
      if (caged(h)) return 'caged';
    }
    const live = it => (ACTIVE[it.type] && !it.disabled && !(MONSTERS[it.type] && it.hp <= 0)) || isLoot(it.type);
    if (!QUIET.r) {   // the old rule (up to 1.01): a whole room is busy if anything of yours is in it or reaches into it
      const busyRooms = new Set();
      fl.items.forEach(it => { if (live(it)) { busyRooms.add(slotRoom(it.type, it.x, it.y)); areaOf(it).forEach(t => busyRooms.add(roomOf(t[0], t[1]))); } });
      for (const h of crew) {
        if (busyRooms.has(roomOf(h.tx, h.ty))) return 'room';
        if (h.nx !== null && busyRooms.has(roomOf(h.nx, h.ny))) return 'next';
      }
      return null;
    }
    // 1.02: busy only when a hero is a few steps from the tiles a trap, monster or loot actually reaches
    const hot = new Set(), pits = new Set(inPit.map(h => h.y * WW + h.x));   // 1.13: a trapdoor with someone down it is no threat to the others
    fl.items.forEach(it => { if (live(it) && !((it.cd || 0) > QUIET.cd) && !pits.has(it.y * WW + it.x)) { hot.add(it.y * WW + it.x); areaOf(it).forEach(t => hot.add(t[1] * WW + t[0])); } });   // a trap still reloading can't surprise anyone
    for (const h of crew) {
      let front = [[h.tx, h.ty]]; const seen = new Set([h.ty * WW + h.tx]);
      if (hot.has(h.ty * WW + h.tx)) return 'near';
      for (let d = 0; d < QUIET.r && front.length; d++) {
        const nxt = [];
        for (const [x, y] of front) for (const [dx, dy] of DIRS) {
          const tx = x + dx, ty = y + dy, k = ty * WW + tx;
          if (seen.has(k)) continue; seen.add(k);
          if (hot.has(k)) return 'near';
          if (passable(tx, ty)) nxt.push([tx, ty]);
        }
        front = nxt;
      }
    }
    return null;
  }
  let lastT = performance.now(), lastInputAt = 0, frameNo = 0;
  ['pointerdown', 'pointermove', 'wheel', 'keydown'].forEach(ev => window.addEventListener(ev, e => {
    if (ev === 'pointermove' && e.clientX === FP.mx && e.clientY === FP.my) return;   // 1.24 (C): a browser's own move with the mouse standing still (sent after the page changes under it) is no input: it kept waking the loop
    if (ev === 'pointermove') { FP.mx = e.clientX; FP.my = e.clientY; }
    lastInputAt = realNow; FP.input = performance.now(); if (ev !== 'pointermove' || e.buttons) FP.touch = FP.input; kick();   // 1.24 (C): FP.input wakes the loop; FP.touch (a finger or a pressed button) runs it at 60
  }, { capture: true, passive: true }));
  ['pointerup', 'pointercancel'].forEach(ev => window.addEventListener(ev, () => { FP.input = FP.touch = performance.now(); kick(); }, { capture: true, passive: true }));   // 1.24 (C)
  // 1.24 (C, the author: phones get hot): frame pacing. Up to 1.23 every display refresh ran the game and drew the whole map (a 90 or
  // 120 Hz phone 90-120 times a second, building half of that when idle). Now: the raid as it runs at most 60 frames a second;
  // building, a paused raid and the screens between waves 30 (60 while a finger is on the map or moves it, the tray folds or the
  // camera tilts); with nothing moving and nothing touched for 2 s the picture stands still: a frame is drawn only when something on
  // it changed (FP.sig), the clocks go on once a second. A tap, a key, a resize or a test hook (window.__yatd) wakes it at once.
  const FP = { raf: false, ticket: 0, poll: 0, due: 0, iv: 0, input: -1e9, touch: -1e9, mx: null, my: null, wake: false, sig: '', last: 0, still: 0, drawn: 0, skipped: 0, modes: { fast: 0, calm: 0, still: 0 }, parked: false, pageHidden: false };
  const IV_FAST = 1000 / 60, IV_CALM = 1000 / 30, IV_STILL = 1000;
  const fpBusy = () => orbs.length > 0 || floats.length > 0 || particles.length > 0 || shake > 0 || (fl && fl.fx.length > 0) || (WA.moving && WA.moving.size > 0) || (!modalOpen && run && run.tut >= 0);
  function frameIv(now) {
    // Let animations finish under translucent sheets, then leave the map intact.
    // Scrolling through an inventory doesn't require redrawing that backdrop.
    if (modalOpen) return FP.wake || TRAY.t < 1 || VIEW.t < 1 || fpBusy() ? IV_CALM : IV_STILL;
    if (fl && fl.phase === 'raid' && !paused) {
      // A skill check keeps 60 frames in every mode: its zone is a few of them wide.
      if (GFX.auto === 30 && !fl.check) return IV_CALM;
      if (!GFX.auto && GFX.lvl > 2 && !fl.check && !pointers.size && VIEW.t >= 1 && TRAY.t >= 1) return IV_CALM;
      return IV_FAST;
    }
    const since = now - FP.input;
    if (pointers.size > 0 || now - FP.touch < 250 || TRAY.t < 1 || VIEW.t < 1 || movingKey || holdInfo) return GFX.auto === 30 ? IV_CALM : IV_FAST;
    if (since < 2000 || FP.wake || fpBusy()) return IV_CALM;
    return IV_STILL;
  }
  const frameSig = () => fl ? [fl.phase, modalOpen ? 1 : 0, paused ? 1 : 0, FW, FH, OX, OY, cw, ch, DPR, cam.s, cam.ox, cam.oy, VIEW.p, fl.items.size, fl.tiles && fl.tiles.length, selected || '', run ? run.wave : 0, SPLIT.k].join('|') : 'none|' + FW + '|' + FH;
  // The title, the office and the raid map own their canvases. No dungeon timer or RAF while
  // covered by them, including when a touch gesture moves the office camera.
  const fpCovered = () => FP.pageHidden || document.hidden || (modalOpen && (modalKind === 'start' || modalKind === 'raidmap'));
  function kick() {
    if (FP.raf || fpCovered()) return;
    clearTimeout(FP.poll); FP.poll = 0;
    FP.raf = true; FP.ticket = requestAnimationFrame(frameR);
  }
  function fpSync() {
    if (fpCovered()) {
      if (FP.raf) cancelAnimationFrame(FP.ticket);
      clearTimeout(FP.poll); FP.raf = false; FP.poll = FP.ticket = 0;
      FP.parked = true; FP.runs = false;
      FP.iv = IV_STILL;
      document.documentElement.classList.add('still');
      GQ.pending = null;
      PERF.last = GQ.last = GQ.ht = GQ.hn = 0;
      GQ.hjs.length = GQ.js.length = GQ.t = 0;
      return;
    }
    if (FP.parked) lastT = performance.now();
    FP.parked = false; FP.due = 0; FP.wake = true; FP.sig = '';
    kick();
  }
  document.addEventListener('visibilitychange', fpSync);
  window.addEventListener('pagehide', () => { FP.pageHidden = true; fpSync(); });
  window.addEventListener('pageshow', () => { FP.pageHidden = false; fpSync(); });
  // Closing a modal can be programmatic (restore, a timer, or Android back).
  new MutationObserver(fpSync).observe(document.getElementById('overlay'), {
    attributes: true, attributeFilter: ['class','hidden']
  });
  const frameR = now => { FP.raf = false; FP.ticket = 0; frame(now); };
  function frame(now) {   // 1.24 (C): paced (see FP)
    if (fpCovered()) { fpSync(); return; }
    const iv = frameIv(now);
    if (iv < FP.iv) FP.due = 0;   // faster now (a tap, the raid goes on): at once
    if ((iv === IV_STILL) !== (FP.iv === IV_STILL)) document.documentElement.classList.toggle('still', iv === IV_STILL);   // the endless CSS decorations stand still too (p0: html.still)
    FP.iv = iv;
    if (iv === IV_STILL) {   // still: only a changed picture is drawn; the clocks go on once a second
      const sig = frameSig();
      if (sig === FP.sig && now - FP.last < IV_STILL - 1) {
        FP.skipped++; clearTimeout(FP.poll); FP.poll = setTimeout(kick, IV_STILL - (now - FP.last)); return;
      }
      FP.still = sig === FP.sig ? 1 : 0;   // 1 = the clocks only, no drawing
    } else {
      if (now < FP.due - 2) { FP.skipped++; kick(); return; }
      // Realign after stalls. The old half-frame deadline followed a hitch
      // with a redundant 8 ms interval on a 120 Hz phone.
      FP.due = (now - FP.due >= iv * .5 ? now : FP.due) + iv; FP.still = 0;
    }
    FP.last = now; FP.wake = false; FP.modes[iv === IV_FAST ? 'fast' : iv === IV_CALM ? 'calm' : 'still']++;
    const runs = !!(fl && fl.phase === 'raid' && !paused && !modalOpen);
    if (runs && !FP.runs && now - lastT > IV_CALM + 5) { realNow += (now - lastT - IV_FAST) / 1000; lastT = now - IV_FAST; }   // the raid goes on after a still stretch: the clock gets the real gap, the world one frame (as when every frame ran)
    FP.runs = runs;
    if (GQ.pending != null && gfxCalm(now)) {
      const level = GQ.pending;
      GQ.pending = null;
      if (GFX.auto && !FP.still) gfxSet(level);
    }
    const t0 = performance.now();
    try { frameBody(now); } catch (e) { perfErr(e); try { e.seen = 1; } catch (_) { } setTimeout(() => { throw e; }); }   // thrown again outside the loop: the console (and the tests) still see it
    const js = performance.now() - t0; perfNote(now, js); gfxNote(now, js, !FP.still, runs);   // 1.28.0: gfxNote
    if (iv === IV_STILL && !FP.raf && !FP.wake && frameIv(now) === IV_STILL) {
      clearTimeout(FP.poll); FP.poll = setTimeout(kick, IV_STILL);
    } else kick();
  }
  // 1.04: how smoothly the wave runs on the player's device goes to the wave log (a lag was reported in wave 1 only and could not
  // be reproduced here): the gaps between frames and the time the game's own code takes, counted only while the wave is on screen
  // and running (no pause, no card open). An error in a frame no longer stops the game (the next frame is always asked for) and
  // the first few go to the log too.
  // 1.05: also how long the world stood still under a skill check (ms of frames with a check up) and the wave's real running time
  const PERF = { gaps: [], js: [], last: 0, made0: 0, direct: 0, split: 0, errs: [], fz: 0, ms: 0, sim: [], drw: [], steps: [], T: [], walls: [], so: [], wc: [0, 0, 0], long: [] };
  // 1.28.0 (analysis 26.10: telemetry first): per frame the simulation's and the drawing's own time, the steps, the tile size on
  // screen, how many wall blocks and depth-sorted things were drawn
  const DRAWN = { w: 0, so: 0, T: 0, wh: 0, wb: 0, wl: 0 }, FRAME = { sim: 0, drw: 0, steps: 0 };
  function perfReset() { PERF.sim = []; PERF.drw = []; PERF.steps = []; PERF.T = []; PERF.walls = []; PERF.so = []; PERF.wc = [0, 0, 0]; PERF.gaps = []; PERF.js = []; PERF.last = 0; PERF.made0 = TC.made || 0; PERF.direct = 0; PERF.split = 0; PERF.fz = 0; PERF.ms = 0; PERF.gl = [0, 0, 0, 0]; PERF.gch = 0; PERF.long = []; }
  const perfErr = e => {   // the message and where: the function and the line of the built file
    if (PERF.errs.length >= 8) return;
    const at = /at (?:(\S+) \()?.*?:(\d+):\d+\)?/.exec(String((e && e.stack) || '').split('\n')[1] || '');
    PERF.errs.push(String((e && e.message) || e).slice(0, 160) + (at ? ' @' + (at[1] || '?') + ':' + at[2] : ''));
  };
  window.addEventListener('error', ev => { if (!(ev.error && ev.error.seen)) perfErr(ev.error || ev.message); });
  function perfNote(now, js) {
    const on = !!(fl && fl.phase === 'raid' && !paused && !modalOpen && document.visibilityState !== 'hidden');
    if (on && PERF.last) { const g = Math.min(100, now - PERF.last); PERF.ms += g; if (fl.check && !fl.check.result) PERF.fz += g; (PERF.gl || (PERF.gl = [0, 0, 0, 0]))[GFX.lvl] += g; }   // 1.28.0: PERF.gl, time at each graphics level
    if (on && PERF.last && PERF.gaps.length < 40000) {
      PERF.gaps.push(Math.round((now - PERF.last) * 10) / 10); PERF.js.push(Math.round(js * 10) / 10);
      PERF.sim.push(Math.round(FRAME.sim * 10) / 10); PERF.drw.push(Math.round(FRAME.drw * 10) / 10); PERF.steps.push(FRAME.steps); PERF.T.push(Math.round(DRAWN.T)); PERF.walls.push(DRAWN.w); PERF.so.push(DRAWN.so);
      if (!PERF.wc || PERF.gaps.length === 1) PERF.wc = [0, 0, 0];
      PERF.wc[0] += DRAWN.wh; PERF.wc[1] += DRAWN.wb; PERF.wc[2] += DRAWN.wl;   // 1.28.0: the wall cache: blocks pasted, stamps made, blocks drawn live
      if (TC.direct) PERF.direct++;
      if (SPLIT.k > 0.5) PERF.split++;
    }
    if (on && PERF.last && PERF.prev && now - PERF.last > 40) longNote(now - PERF.last, PERF.prev);
    PERF.last = on ? now : 0;
    PERF.prev = { js, sim: FRAME.sim, drw: FRAME.drw, model: TOOK.model, wall: TOOK.wall, cast: TOOK.cast, T: DRAWN.T, lvl: GFX.lvl, on: (SPLIT.k > 0 ? 's' : '') + (WC.still ? '' : 'z') + (PERF.lvl === GFX.lvl ? '' : 'l') };
    PERF.lvl = GFX.lvl; TOOK.model = TOOK.wall = TOOK.cast = 0;
  }
  // The longest gaps between frames of a wave and what the game did in the frame before each (its work is what the gap waits for):
  // when (s of the wave), the gap, that frame's JS, simulation and drawing, the pictures it made (ms: models, walls, carved
  // things), the tile size, the heroes, the level, and marks: s split screen, z the camera zooming, l the level just changed.
  // Nothing about the player.
  const TOOK = { model: 0, wall: 0, cast: 0 }, LONG_MOST = 12, r1 = x => Math.round((x || 0) * 10) / 10;
  function longNote(gap, p) {
    const L = PERF.long; let k = L.length;
    if (k >= LONG_MOST) { k = 0; for (let i = 1; i < L.length; i++) if (L[i].gap < L[k].gap) k = i; if (L[k].gap >= gap) return; }
    L[k] = { t: r1(fl.time), gap: r1(gap), js: r1(p.js), sim: r1(p.sim), drw: r1(p.drw), model: r1(p.model), wall: r1(p.wall), cast: r1(p.cast),
      T: Math.round(p.T), n: fl.heroes.length, lvl: p.lvl, on: p.on };
  }
  const med = (a, k) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * k))]; };   // 1.28.0
  function devInfo() {   // 1.28.0: what the device is (cores, memory in GB where the browser tells, the phone model from the user agent)
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '', m = /Android[^;)]*;\s*([^;)]+?)(?:\s+Build|[;)])/.exec(ua);
    return { cores: (navigator && navigator.hardwareConcurrency) || null, mem: (navigator && navigator.deviceMemory) || null, model: m ? m[1].trim().slice(0, 40) : /iPhone|iPad/.test(ua) ? (/iPad/.test(ua) ? 'iPad' : 'iPhone') : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '?' };
  }
  function perfSummary() {
    const n = PERF.gaps.length; if (n < 20) return null;
    const g = PERF.gaps.slice().sort((a, b) => a - b), j = PERF.js.slice().sort((a, b) => a - b), q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
    let sum = 0; PERF.gaps.forEach(x => { sum += x; });
    return { frames: n, fps: Math.round(n / sum * 10000) / 10, gapMed: q(g, 0.5), gapP90: q(g, 0.9), gapMax: g[n - 1], slow: Math.round(g.filter(x => x > 50).length / n * 1000) / 10,
      jsMed: q(j, 0.5), jsP90: q(j, 0.9), jsMax: j[n - 1], realSec: Math.round(PERF.ms / 100) / 10, frozen: PERF.ms > 0 ? Math.round(PERF.fz / PERF.ms * 1000) / 10 : 0, dpr: DPR, w: Math.round(cw), h: Math.round(ch), direct: Math.round(PERF.direct / n * 100), split: Math.round(PERF.split / n * 100), chunks: (TC.made || 0) - PERF.made0,
      simMed: med(PERF.sim, 0.5), simP90: med(PERF.sim, 0.9), drawMed: med(PERF.drw, 0.5), drawP90: med(PERF.drw, 0.9), stepsMed: med(PERF.steps, 0.5), stepsMax: med(PERF.steps, 1), tileMed: med(PERF.T, 0.5), tileMin: med(PERF.T, 0), wallsMed: med(PERF.walls, 0.5), soMed: med(PERF.so, 0.5), soMax: med(PERF.so, 1), wcHit: PERF.wc ? Math.round(PERF.wc[0] / Math.max(1, PERF.wc[0] + PERF.wc[2]) * 1000) / 10 : null, wcMade: PERF.wc ? PERF.wc[1] : null, wcLive: PERF.wc ? PERF.wc[2] : null, wcMB: Math.round(WC.px * 4 / 1e5) / 10, dev: devInfo(),   // 1.28.0
      long: PERF.long.slice().sort((a, b) => a.t - b.t),
      gfxMode: GFX.mode, gfxLvl: GFX.lvl, gfxScale: GFX.scale, gfxSec: (PERF.gl || [0, 0, 0, 0]).map(x => Math.round(x / 100) / 10), gfxCh: PERF.gch || 0 };   // 1.28.0: graphics: the mode, the level and resolution now, seconds at levels 0/1/2/3, level changes in the wave
  }
  // 1.28.0 (analysis 26.10, proposal 4): automatic graphics quality. Only frames the game really draws are watched: the running raid,
  // and the build while a finger moves the map (the fast pace); idle frames and the 30-a-second build pace say nothing. Every second
  // of such frames is one window: its median JS time and its fps. Two bad windows in a row (JS too long or too few
  // frames a second, see GQ_LIMITS) step effect quality down (GFX.lvl 0 -> 1 -> 2 -> 3); a long run
  // of good windows (well under budget: GQ.up of them) steps it back up. A level
  // the device fell from after coming back up to it waits twice as long the next time (no flapping). Settings: 'auto60' or 'auto30'
  // (this, with the frame rate it aims for) or one fixed level: 'ultra' 0, 'high' 1, 'medium' 2, 'low' 3. Saved per device ('yatd-gfx').
  // By frame rate: [JS ms too long, fps too low, JS ms with room to spare, fps good enough].
  // A step up costs at most about a quarter more JS time (measured 0.36.0), so the third number stays that much under the first:
  // at 7 a phone that held 60 frames with 7-9 ms never came back from the lowest level.
  const GQ_LIMITS = { 60: [12, 45, 9.5, 53], 30: [24, 25, 18, 28] };
  const GQ_UP0 = 20, GQ_UPMAX = 160, GQ_SCALE = 0.75;
  const GQ = { js: [], t: 0, bad: 0, good: 0, skip: 0, up: GQ_UP0, rose: -1, last: 0, ch: 0, hud: null, hn: 0, hjs: [], ht: 0, pending: null, since: 0 };
  // A change of level costs a slower frame (new sizes, other layers), so it waits for a moment when nobody sees it: the camera
  // rests and no skill check is up. A device that cannot keep up waits at most GQ_WAIT ms, except for the check.
  const GQ_WAIT = 4000;
  const gfxCalm = now => !(fl && fl.phase === 'raid') || !fl.check && ((WC.drift < 8e-4 && SPLIT.k <= 0) || GQ.pending > GFX.lvl && now - GQ.since > GQ_WAIT);
  // A device that reports little memory starts lower and can still climb.
  const gfxStart = () => { const m = navigator.deviceMemory || 8, c = navigator.hardwareConcurrency || 8; return m <= 2 || c <= 2 ? 3 : m <= 3 || c <= 4 && m <= 4 ? 2 : 0; };
  // The weakest devices ran at 30 frames in the single auto mode of earlier versions, the others at up to 60.
  const gfxAutoMode = () => gfxStart() > 2 ? 'auto30' : 'auto60';
  const gfxAutoRate = m => m === 'auto30' ? 30 : m === 'auto60' ? 60 : 0;
  const gfxMode = v => ({ full: 'ultra', eco: 'low', auto: gfxAutoMode() })[v] || (gfxAutoRate(v) || v in GFX_LEVELS ? v : '');
  // Pixels per CSS pixel at each level: on phones and dense screens, and on ordinary monitors.
  const GFX_DENSE = [2, 1.35, 1, .75], GFX_PLAIN = [1, .85, .7, .55], GFX_AUTO = [1.65, 1.65, 1.65, 1];
  const gfxDetail = () => GFX.auto ? GFX.lvl > 2 ? 2 : 0 : GFX.lvl;
  function gfxMark() { document.documentElement.dataset.gfx = Object.keys(GFX_LEVELS)[GFX.lvl]; }   // theme.css drops costly page effects by it
  GFX.mode = gfxAutoMode();
  try { GFX.mode = gfxMode(localStorage.getItem('yatd-gfx')) || GFX.mode; } catch (e) {}
  GFX.auto = gfxAutoRate(GFX.mode);
  // The level the automatic mode worked out is kept for the next start, so the first wave does not search for it again.
  const gfxKeep = () => { if (GFX.auto) try { localStorage.setItem('yatd-gfx-auto', GFX.mode + ':' + GFX.lvl); } catch (e) {} };
  const gfxKept = () => { try { const m = /^(auto\d+):([0-3])$/.exec(localStorage.getItem('yatd-gfx-auto') || ''); return m && m[1] === GFX.mode ? +m[2] : null; } catch (e) { return null; } };
  GFX.lvl = GFX.auto ? gfxKept() ?? gfxStart() : GFX_LEVELS[GFX.mode];
  GFX.det = gfxDetail(); gfxMark();
  // Auto reduces particles and layers under load and keeps the bitmap size
  // while panning or zooming. Only its last step lowers the resolution.
  const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)');
  function gfxScaleFor(base) {
    const touch = coarsePointer && coarsePointer.matches;
    let cap;
    if (GFX.auto) cap = touch ? GFX_AUTO[GFX.lvl] : GFX.lvl > 2 ? base * GQ_SCALE : base;
    else if (touch || base > 1.25) cap = GFX_DENSE[GFX.lvl];
    else cap = base * GFX_PLAIN[GFX.lvl];
    if (GFX.mode === 'low' || GFX.mode === 'medium') {   // a ceiling of pixels, so 4K does not cost four times Full HD
      const most = GFX.mode === 'low' ? 0.9e6 : 2.1e6;
      cap = Math.min(cap, Math.sqrt(most / Math.max(1, FW * FH)));
    }
    return Math.min(1, cap / base);
  }
  // Layers of the picture that a level leaves out.
  const gfxHas = { dust: () => GFX.lvl < 1, air: () => GFX.lvl < 1, pools: () => GFX.lvl < 2, light: () => GFX.lvl < 3, decor: () => GFX.lvl < 3 };
  function gfxSet(lvl) {
    lvl = clamp(lvl, 0, 3); if (lvl === GFX.lvl) return;
    if (GFX.auto) { if (lvl > GFX.lvl && GQ.rose === GFX.lvl) GQ.up = Math.min(GQ_UPMAX, GQ.up * 2); GQ.rose = lvl < GFX.lvl ? lvl : -1; }   // falling again from a level it came back up to: twice as long a wait next time
    GFX.lvl = lvl; GFX.det = gfxDetail(); gfxMark(); gfxKeep(); GQ.ch++; PERF.gch = (PERF.gch || 0) + 1; GQ.bad = GQ.good = 0; GQ.skip = 1; GQ.js = []; GQ.t = 0;
    FP.wake = true;
    if (fl && gfxScaleFor(gfxBase()) !== GFX.scale) resize();
  }
  function setGfxMode(m) {   // from the Settings
    m = gfxMode(m); if (!m) return;
    GFX.mode = m; GFX.auto = gfxAutoRate(m); try { localStorage.setItem('yatd-gfx', m); } catch (e) {}
    GQ.up = GQ_UP0; GQ.rose = -1; GQ.pending = null;
    GQ.bad = GQ.good = GQ.t = GQ.js.length = GQ.last = 0;
    gfxSet(GFX.auto ? gfxStart() : GFX_LEVELS[m]);
    GFX.det = gfxDetail(); gfxKeep();
    TC.tiles = null; wcClear();
    if (fl) resize();
  }
  const gfxAsk = (lvl, now) => { if (GQ.pending !== lvl) { GQ.pending = lvl; GQ.since = now; } };
  function gfxNote(now, js, drew, runs) {
    if (drew && GQ.hud) { GQ.hn++; GQ.hjs.push(js); }
    if (GQ.hud && now - GQ.ht >= 500) {   // the test's fps counter (#perf): frames drawn a second, the median JS ms, the level
      const dt = (now - GQ.ht) / 1000, j = GQ.hjs.sort((a, b) => a - b)[GQ.hjs.length >> 1] || 0;
      if (GQ.ht) GQ.hud.textContent = Math.round(GQ.hn / dt) + ' fps  ' + j.toFixed(1) + ' ms  L' + GFX.lvl + (GFX.scale < 1 ? ' x' + GFX.scale : '');
      GQ.ht = now; GQ.hn = 0; GQ.hjs = [];
    }
    const on = drew && (runs || FP.iv === IV_FAST || GFX.auto === 30 && pointers.size > 0) && document.visibilityState !== 'hidden';
    const g = now - GQ.last; GQ.last = on ? now : 0;
    if (!on || !GFX.auto || g > 250 || g <= 0) return;   // (the first frame after a gap has no gap of its own)
    GQ.js.push(js); GQ.t += g;
    if (GQ.t < 1000) return;
    const n = GQ.js.length, jm = GQ.js.sort((a, b) => a - b)[n >> 1], fps = n / (GQ.t / 1000);
    GQ.js = []; GQ.t = 0; GQ.w = [Math.round(jm * 10) / 10, Math.round(fps)];   // (the last window, for the tests)
    if (GQ.skip) { GQ.skip--; return; }   // allow one window to settle after a change
    // Apply effect changes at the start of the next painted frame.
    const [jsBad, fpsBad, jsGood, fpsGood] = GQ_LIMITS[GFX.auto];
    if (jm > jsBad || fps < fpsBad) {
      GQ.good = 0; if (GQ.pending < GFX.lvl) GQ.pending = null;   // (a way up that no longer holds)
      if (++GQ.bad >= 2 && GFX.lvl < 3) gfxAsk(GFX.lvl + 1, now);
    } else {
      GQ.bad = 0; if (GQ.pending > GFX.lvl) GQ.pending = null;   // (it went well again before the calm moment came)
      if (jm < jsGood && fps >= fpsGood) {
        if (++GQ.good >= GQ.up && GFX.lvl > 0) gfxAsk(GFX.lvl - 1, now);
      } else GQ.good = Math.max(0, GQ.good - 2);
    }
  }
  function perfHud(on) {   // 1.28.0: the small fps counter in the top corner (the performance test only)
    if (!on) { if (GQ.hud) GQ.hud.remove(); GQ.hud = null; GQ.hn = GQ.hjs.length = GQ.ht = 0; return; }
    if (GQ.hud) return;
    const d = document.createElement('div'); d.id = 'perf-hud';
    d.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top, 0px) + 2px);right:4px;z-index:9999;pointer-events:none;font:11px/1.2 ui-monospace,monospace;color:#cfe8c8;background:rgba(0,0,0,0.6);padding:2px 5px;border-radius:3px;white-space:pre';
    document.body.appendChild(d); GQ.hud = d; GQ.ht = 0;
  }
  function frameBody(now) {
    const rdt = clamp((now - lastT) / 1000, 0, fl && fl.phase === 'raid' && !paused && !modalOpen ? 0.05 : 1.2);
    lastT = now; realNow += rdt;
    trayTick(rdt);   // 1.08: before the camera, which keeps the middle of the map while the stage changes
    if (run && fl) {
      if (fl.check) { if (modalOpen || paused) { fl.check.t0 += rdt; fl.check.prepT0 += rdt; fl.check.resT += rdt; } else updateCheck(); }
      if (paused && fl.phase === 'raid') fl.stats.pauseTime += rdt;
      const ffWant = autoFFOn() ? S.autoFF : 1; ffAuto = ffWant > ffAuto ? Math.min(ffWant, ffAuto + rdt * 4) : ffWant;
      const dt = rdt * timeScale(); FRAME.sim = 0; FRAME.steps = 0;
      if (dt > 0) {   // fast-forward runs in small steps so nothing tunnels through
        speechClock += rdt;   // time to read, independent of raid speed and frozen while paused
        const n = Math.ceil(dt / 0.05), s0 = performance.now();
        for (let i = 0; i < n && fl.phase === 'raid'; i++) step(dt / n);
        FRAME.sim = performance.now() - s0; FRAME.steps = n;   // 1.28.0
      }
      if (fl.gemFlight && !paused && !modalOpen) {
        fl.gemFlight.age += rdt;
        if(fl.gemFlight.age >= fl.gemFlight.duration + .22 || fl.phase !== 'raid') fl.gemFlight=null;
      }
      if (fl.phase === 'raid' && fl.ending !== null && !modalOpen && !paused) {
        fl.ending -= rdt;
        if (fl.ending <= 0) { fl.ending = null; finishWave(); }
      }
      fl.items.forEach(it => { if (it.preview > 0) it.preview -= rdt; });
      if (fl.fx.length) {
        fl.fx.forEach(f => { f.life -= rdt; });
        fl.fx = fl.fx.filter(f => f.life > 0);
      }
      autoCam(rdt);
      updateHud();
      combatUI();
      if (run.tut >= 0) tutTick();
    }
    orbs.forEach(o => { o.t += rdt; });
    if (orbs.some(o => o.t >= o.dur && o.to === 'score')) scoreHit();
    if (orbs.some(o => o.t >= o.dur && o.to === 'heart')) heartHit();
    if (orbs.some(o => o.t >= o.dur && o.to === 'groza')) { grozaHit(); orbs.forEach(o => { if (o.t >= o.dur && o.to === 'groza' && o.c) { o.c.fly = (o.c.fly || 0) - o.v; if (o.c.fly < 1e-6) o.c.fly = 0; } }); }
    if (orbs.some(o => o.t >= o.dur && (o.to === 'greed' || o.to === 'combo'))) {
      orbs.forEach(o => {
        if (o.t < o.dur || !o.f) return;
        if (o.to === 'greed') { boxHit('eq-c'); o.f.gFly = Math.max(0, (o.f.gFly || 0) - o.v); if (o.f.gFly < 1e-6) o.f.gFly = 0; }
        else if (o.to === 'combo') { boxHit('eq-k'); if (o.k === (o.f.kRun || 0)) { o.f.kFly = Math.max(0, (o.f.kFly || 0) - o.v); if (o.f.kFly < 1e-6) o.f.kFly = 0; } }
      });
    }
    if (orbs.length) orbs = orbs.filter(o => o.t < o.dur);
    floats.forEach(f => { f.life -= rdt; f.lift += 0.9 * rdt; });
    if (floats.length) floats = floats.filter(f => f.life > 0);
    const drag = particles.length ? Math.pow(0.9, rdt * 60) : 1;
    particles.forEach(p => {
      p.life -= rdt;
      if (p.ring) p.r += (p.maxR - p.r) * Math.min(1, rdt * 12);
      else { p.x += p.vx * rdt; p.y += p.vy * rdt; p.vx *= drag; p.vy *= drag; }
    });
    if (particles.length) particles = particles.filter(p => p.life > 0);
    if (shake > 0) shake = Math.max(0, shake - rdt);
    // 1.03: building with nothing touched for 2 s: every other frame was enough. 1.24 (C): the pacing (FP) does it now: building 30
    // a second, still when idle (the clocks only, unless the picture changed)
    if (!FP.still) {
      const d0 = performance.now();
      draw();
      FRAME.drw = performance.now() - d0;
      FP.drawn++;
      FP.sig = FP.runs || FP.iv === IV_FAST ? '' : frameSig();
    }
  }

  /* ================= camera ================= */
  // 1.07 (author): an isometric camera. Both views turn the dungeon by 45 degrees (north-west is at the top of the screen) and
  // differ only in tilt: building = high isometry (55 degrees), the wave and its preview = 2:1 isometry (30 degrees). The tray
  // decides: open = building view, folded = wave view; a change of tilt is animated around the centre of the screen.
  // The camera itself works as before, only in "view" units instead of tiles: view = the dungeon turned and tilted,
  // screen = view * cam.s - cam.ox/oy. vX/vY take a point of the dungeon (tiles, z = height in tiles) into view units.
  const PITCH_BUILD = 55, PITCH_RAID = 30, HM = 1.25;   // HM: headroom over the top row (walls, figures) in tiles
  const VIEW = { p: PITCH_BUILD, from: PITCH_BUILD, to: PITCH_BUILD, t: 1, dur: 0.45 };
  let SP = Math.sin(PITCH_BUILD * Math.PI / 180), CP = Math.cos(PITCH_BUILD * Math.PI / 180);
  const R2 = Math.SQRT1_2;
  const vX = (x, y) => (x - y + WH) * R2;
  const vY = (x, y, z) => (x + y) * R2 * SP + (HM - (z || 0)) * CP;
  const viewW = () => (WW + WH) * R2, viewH = () => (WW + WH) * R2 * SP + HM * CP;
  function fromView(u, v) { const a = u / R2 - WH, b = (v - HM * CP) / (R2 * SP); return { x: (a + b) / 2, y: (b - a) / 2 }; }
  // a point of the dungeon on the screen (with the camera being drawn: in a split screen, that half's)
  const W2S = (x, y, z) => [vX(x, y) * cam.s - cam.ox, vY(x, y, z) * cam.s - cam.oy];
  const camCentre = () => fromView((cam.ox + cw / 2) / cam.s, (cam.oy + ch / 2) / cam.s);
  function setPitchNow(p) { VIEW.p = p; SP = Math.sin(p * Math.PI / 180); CP = Math.cos(p * Math.PI / 180); }
  // which view the moment asks for: the tray open = building, folded = the wave (its preview between waves)
  function wantPitch() { return !fl || trayIsOpen() ? PITCH_BUILD : PITCH_RAID; }
  function viewTick(rdt) {
    const want = wantPitch();
    if (want !== VIEW.to) {
      VIEW.from = VIEW.p; VIEW.to = want; VIEW.t = 0;
      if (want === PITCH_BUILD) { SPLIT.k = 0; SPLIT.want = false; SPLIT.c = null; SPLIT.cams = [null, null]; }   // building: one screen
    }
    if (VIEW.t >= 1) return;
    const c = cw > 0 ? camCentre() : null;
    VIEW.t = reduceMotion ? 1 : Math.min(1, VIEW.t + rdt / VIEW.dur);
    const e = VIEW.t * VIEW.t * (3 - 2 * VIEW.t);
    setPitchNow(VIEW.from + (VIEW.to - VIEW.from) * e);
    if (c) centerOn(c.x, c.y);
  }
  const viewSettling = () => VIEW.t < 1;
  // Building: you move it. Raid: it follows the party and zooms out as they spread; a drag takes over for a few seconds.
  const fitScale = () => Math.min(cw / viewW(), ch / viewH());
  // Keep the map legible past the HUD's font-size cap on large monitors.
  let worldZoom = 1, MAX_S = 72, previousBuildScale = 0;
  const baseScale = () => clamp(cw / 10.5, fitScale(), 44 * worldZoom);
  function buildScale() {
    const normal = baseScale();
    if (FW < 960 || FH <= 560 || !fl?.ent || !fl.heart) return normal;
    // The initial focus is the midpoint between the door and the Heart.
    // Leave room around both targets and a readable minimum tile size.
    const dx = fl.ent.x - fl.heart.x, dy = fl.ent.y - fl.heart.y;
    const spanX = Math.abs(dx - dy) * R2, spanY = Math.abs(dx + dy) * R2 * Math.sin(PITCH_BUILD * Math.PI / 180);
    return Math.min(normal, Math.max(30, fitScale(), Math.min(cw / (spanX + 8), ch / (spanY + 7))));
  }
  // free: a drag, the touchpad or the keys move it: a dungeon smaller than the view still moves a quarter of the view each way
  // (1.25, author: on a computer dragging did nothing; with the whole dungeon in view the camera stood in the middle)
  function clampCam(free) {
    const mw = viewW() * cam.s, mh = viewH() * cam.s, fx = free ? cw * 0.25 : 0, fy = free ? ch * 0.25 : 0;
    cam.ox = mw <= cw ? clamp(cam.ox, (mw - cw) / 2 - fx, (mw - cw) / 2 + fx) : clamp(cam.ox, -cw * 0.3, mw - cw * 0.7);
    cam.oy = mh <= ch ? clamp(cam.oy, (mh - ch) / 2 - fy, (mh - ch) / 2 + fy) : clamp(cam.oy, -ch * 0.3, mh - ch * 0.7);
  }
  function centerOnView(u, v, free = false) { cam.ox = u * cam.s - cw / 2; cam.oy = v * cam.s - ch / 2; clampCam(free); }
  function centerOn(tx, ty) { centerOnView(vX(tx, ty), vY(tx, ty, 0)); }
  function zoomAt(ns, sx, sy) {
    const wx = (sx + cam.ox) / cam.s, wy = (sy + cam.oy) / cam.s;
    cam.s = clamp(ns, fitScale() * 0.95, MAX_S);
    cam.ox = wx * cam.s - sx; cam.oy = wy * cam.s - sy; clampCam(fl?.phase === 'build');
  }
  // a point on the screen -> the spot of the floor under it (tiles)
  const toWorld = (sx, sy) => { const V = splitViews(), c = V ? V[splitSide(sx, sy)] : cam; return fromView((sx + c.ox) / c.s, (sy + c.oy) / c.s); };
  // The lens closes in on a tight formation, with extra vertical room for
  // silhouettes and the tutorial. The build camera has its own wider scale.
  const raidLens = () => Math.min(MAX_S, Math.max(59,baseScale()*1.60));
  function autoCam(rdt) {
    // Don't chase the now empty entrance or merge a split behind the report.
    // startBuild resets the lens only once the player leaves the wave report.
    if(fl && (fl.phase==='summary'||(fl.phase==='raid'&&fl.ending!=null)))return;
    viewTick(rdt);
    if (!fl || fl.phase !== 'raid') { SPLIT.k = 0; SPLIT.want = false; SPLIT.c = null; return; }
    if (paused || trayIsOpen()) return;
    if (realNow < cam.manualUntil) { SPLIT.want = false; SPLIT.k = Math.max(0, SPLIT.k - rdt * 3); return; }   // a drag takes the camera: one screen
    const pts = alive().map(heroPos);
    if (fl.check && fl.check.it) pts.push({ x: fl.check.it.x + 0.5, y: fl.check.it.y + 0.5 });
    if (!pts.length) { pts.push({ x: fl.ent.x + 0.5, y: fl.ent.y + 0.5 }); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(p => { const u = vX(p.x, p.y), v = vY(p.x, p.y, 0.5); x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v); });
    const bw = x1 - x0 + 3.8, bh = y1 - y0 + 3.7;
    // 1.04: with the tutorial coach at the top of the map the party is framed in the space below it (the door is at the top)
    const ins = coachInset, hc = ins + (ch - ins) / 2;
    const fit = Math.min(cw / bw, (ch - ins) / bh);
    const ts = clamp(fit, fitScale(), raidLens());
    const k = 1 - Math.exp(-rdt * 3.45);
    // Back away faster than we push in, to keep a sudden dash on screen.
    const zoom = 1 - Math.exp(-rdt * (ts < cam.s ? 4.8 : 2.45));
    const cx = (cam.ox + cw / 2) / cam.s, cy = (cam.oy + hc) / cam.s;
    const tx = (x0 + x1) / 2, ty = (y0 + y1) / 2;
    cam.s += (ts - cam.s) * zoom;
    const nx = cx + (tx - cx) * k, ny = cy + (ty - cy) * k;
    cam.ox = nx * cam.s - cw / 2; cam.oy = ny * cam.s - hc; clampCam();
    // the automatic camera keeps the dungeon in frame instead of showing the void around it
    const mw = viewW() * cam.s, mh = viewH() * cam.s, pad = cam.s * 0.6;
    if (mw > cw) cam.ox = clamp(cam.ox, -pad, mw - cw + pad);
    if (mh > ch) cam.oy = clamp(cam.oy, -pad - ins, mh - ch + pad);
    // Give speech, hats and health bars headroom as the lens closes in.
    // The reserve is constant at a given zoom, independent of who is talking.
    const topEdge = y0 * cam.s - figH(cam.s,false)*1.44 - ins - 47*UIZ;
    const footEdge = y1 * cam.s + cam.s*.84 - ch;
    if (footEdge < topEdge) cam.oy = clamp(cam.oy,footEdge,topEdge);
    splitCam(rdt, Math.min(cw / bw, ch / bh));
  }
  // Split when the full party no longer fits at a readable scale. A
  // separate threshold for rejoining prevents chatter near the boundary.
  const SPLIT = { k: 0, want: false, ang: 0, c: null, gid: new Map(), polys: null, tg: [null, null], cams: [null, null] };
  const SPLIT_T = 24;
  const splitSide = (sx, sy) => ((sx - cw / 2) * Math.cos(SPLIT.ang) + (sy - ch / 2) * Math.sin(SPLIT.ang)) > 0 ? 1 : 0;
  function splitPolys(ang, full) {   // the screen cut in two: [the side away from the direction, the side towards it]
    const n = [Math.cos(ang), Math.sin(ang)], c = [cw / 2, ch / 2], R = full ? [[-OX, -OY], [FW - OX, -OY], [FW - OX, FH - OY], [-OX, FH - OY]] : [[0, 0], [cw, 0], [cw, ch], [0, ch]];   // 1.24 (B): full = the whole canvas (drawing), else the view (framing)
    const cut = sg => {
      const out = [];
      for (let i = 0; i < 4; i++) {
        const p = R[i], q = R[(i + 1) % 4], dp = sg * ((p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1]), dq = sg * ((q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1]);
        if (dp <= 0) out.push(p);
        if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
      return out;
    };
    return [cut(1), cut(-1)];
  }
  function polyCentroid(P) {
    let a = 0, x = 0, y = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], f = p[0] * q[1] - q[0] * p[1]; a += f; x += (p[0] + q[0]) * f; y += (p[1] + q[1]) * f; }
    return Math.abs(a) < 1e-6 ? [cw / 2, ch / 2] : [x / (3 * a), y / (3 * a)];
  }
  function rayOut(P, o, d) {   // how far from o along d until the polygon's edge
    let best = 1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], den = d[0] * ey - d[1] * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((p[0] - o[0]) * ey - (p[1] - o[1]) * ex) / den, u = ((p[0] - o[0]) * d[1] - (p[1] - o[1]) * d[0]) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t);
    }
    return best;
  }
  function splitCam(rdt, sMerge) {
    const crew = alive().filter(h => !h.gone);
    let want = S.split !== 0 && crew.length >= 2 && fitScale() < SPLIT_T && sMerge < SPLIT_T * (SPLIT.want ? 1.12 : 1);
    if (crew.length >= 2 && (want || SPLIT.k > 0)) {
      const P = crew.map(h => { const p = heroPos(h); return { x: vX(p.x, p.y), y: vY(p.x, p.y, 0.5), id: h.id }; });   // 1.07: in view units
      const mean = g => ({ x: g.reduce((s, p) => s + p.x, 0) / g.length, y: g.reduce((s, p) => s + p.y, 0) / g.length });
      const group = (a, b) => {   // two groups by k-means, a few rounds
        let ga = [], gb = [];
        for (let r = 0; r < 4; r++) {
          ga = []; gb = [];
          P.forEach(p => ((p.x - a.x) ** 2 + (p.y - a.y) ** 2 <= (p.x - b.x) ** 2 + (p.y - b.y) ** 2 ? ga : gb).push(p));
          if (!ga.length || !gb.length) break;
          a = mean(ga); b = mean(gb);
        }
        return [ga, gb];
      };
      let G = SPLIT.c ? group(SPLIT.c[0], SPLIT.c[1]) : null;
      if (!G || !G[0].length || !G[1].length) {   // the two heroes farthest apart start it
        let best = -1, a = P[0], b = P[1];
        P.forEach(p => P.forEach(q => { const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2; if (d > best) { best = d; a = p; b = q; } }));
        G = group({ x: a.x, y: a.y }, { x: b.x, y: b.y });
      }
      if (G[0].length && G[1].length) {
        const ca = mean(G[0]), cb = mean(G[1]);
        SPLIT.c = [ca, cb]; SPLIT.gid = new Map(); G[0].forEach(p => SPLIT.gid.set(p.id, 0)); G[1].forEach(p => SPLIT.gid.set(p.id, 1));
        const box = G.map(g => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; g.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); return [x0, y0, x1, y1]; });
        if (fl.check && fl.check.it) {   // the trap of a running check belongs on the screen of the group it is closest to
          const t = { x: vX(fl.check.it.x + 0.5, fl.check.it.y + 0.5), y: vY(fl.check.it.x + 0.5, fl.check.it.y + 0.5, 0.5) }, i = (t.x - ca.x) ** 2 + (t.y - ca.y) ** 2 <= (t.x - cb.x) ** 2 + (t.y - cb.y) ** 2 ? 0 : 1, B = box[i];
          box[i] = [Math.min(B[0], t.x), Math.min(B[1], t.y), Math.max(B[2], t.x), Math.max(B[3], t.y)];
        }
        const ta = Math.atan2(cb.y - ca.y, cb.x - ca.x);
        if (SPLIT.k <= 0) SPLIT.ang = ta;
        else { let d = ta - SPLIT.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; SPLIT.ang += clamp(d, -2.4 * rdt, 2.4 * rdt); }
        SPLIT.polys = splitPolys(SPLIT.ang); SPLIT.fullPolys = splitPolys(SPLIT.ang, true);   // 1.24 (B): the halves go on under the HUD
        const m = 1.55, fit = [0, 1].map(i => {
          const B = box[i], P2 = SPLIT.polys[i], o = polyCentroid(P2);
          const ex = Math.min(rayOut(P2, o, [1, 0]), rayOut(P2, o, [-1, 0])), ey = Math.min(rayOut(P2, o, [0, 1]), rayOut(P2, o, [0, -1]));
          return { o, cx: (B[0] + B[2]) / 2, cy: (B[1] + B[3]) / 2, s: 0.9 * Math.min(ex / ((B[2] - B[0]) / 2 + m), ey / ((B[3] - B[1]) / 2 + m)) };
        });
        const s = clamp(Math.min(fit[0].s, fit[1].s), fitScale(), raidLens()), kk = 1 - Math.exp(-rdt * 3);
        fit.forEach((f, i) => {
          const tg = { s, wx: f.cx, wy: f.cy, ax: f.o[0], ay: f.o[1] };
          const cur = SPLIT.k <= 0 || !SPLIT.cams[i] ? { s: cam.s, wx: (f.o[0] + cam.ox) / cam.s, wy: (f.o[1] + cam.oy) / cam.s, ax: f.o[0], ay: f.o[1] } : SPLIT.cams[i];
          SPLIT.cams[i] = { s: cur.s + (tg.s - cur.s) * kk, wx: cur.wx + (tg.wx - cur.wx) * kk, wy: cur.wy + (tg.wy - cur.wy) * kk, ax: cur.ax + (tg.ax - cur.ax) * kk, ay: cur.ay + (tg.ay - cur.ay) * kk };
        });
      } else want = false;
    } else want = false;
    SPLIT.want = want;
    SPLIT.k = clamp(SPLIT.k + (want ? 1 : -1) * rdt * 2, 0, 1);
    if (SPLIT.k <= 0) { SPLIT.c = null; SPLIT.cams = [null, null]; }
  }
  // the camera(s) to draw with: null = one screen; else for each half its outline and a camera blended in from the main one
  function splitViews() {
    if (!(SPLIT.k > 0.01) || !SPLIT.polys || !SPLIT.cams[0] || !SPLIT.cams[1]) return null;
    const e = SPLIT.k * SPLIT.k * (3 - 2 * SPLIT.k);
    return [0, 1].map(i => {
      const c = SPLIT.cams[i], mx = (c.ax + cam.ox) / cam.s, my = (c.ay + cam.oy) / cam.s;   // where the main camera has this half's anchor
      const s = cam.s + (c.s - cam.s) * e, wx = mx + (c.wx - mx) * e, wy = my + (c.wy - my) * e;
      return { poly: (SPLIT.fullPolys || SPLIT.polys)[i], s, ox: wx * s - c.ax, oy: wy * s - c.ay, e };   // 1.24 (B): drawn over the whole canvas
    });
  }
  // a hero's place on the screen (in a split screen: in the half of his group)
  function heroScreen(h) {
    const p = heroPos(h), V = splitViews(), c = V ? V[SPLIT.gid.get(h.id) || 0] : cam;
    return { x: vX(p.x, p.y) * c.s - c.ox, y: vY(p.x, p.y, 0.6) * c.s - c.oy };
  }
  // 1.25 (author: the prototype on a phone, a tablet and a computer): the screen decides the layout. --ui (the short side / 600,
  // 1 to 1,3 in steps of 0,05) makes the interface bigger on a tablet or a monitor (CSS zoom on the HUD, the tray, the buttons and the
  // cards; the canvas draws its panels that much bigger too). html.wide: wider than tall and taller than a phone held sideways (more
  // than 560 px): the build in a panel on the right, the HUD in the top left corner over the map (a phone sideways keeps the 1.24
  // column). html.mouse: a mouse is the pointer (a touch takes it away again): hover tips and the texts say click.
  let ZOOM_OK = true; try { ZOOM_OK = !window.CSS || CSS.supports('zoom', '2'); } catch (e) {}   // a browser without CSS zoom (Firefox before 126) keeps the phone's size
  function applyLayout() {
    const w = innerWidth, h = innerHeight, de = document.documentElement;
    const z = ZOOM_OK ? clamp(Math.round(Math.min(w, h) / 600 * 20) / 20, 1, 1.3) : 1, wide = w >= h * 1.1 && h > 560;
    if (z !== UIZ || de.style.getPropertyValue('--ui') === '') { UIZ = z; de.style.setProperty('--ui', String(z)); }
    worldZoom = Math.max(z, 1.3 * Math.min(1.75, Math.min(w, h) / 1080));
    MAX_S = 72 * worldZoom;
    de.classList.toggle('big', z > 1); de.classList.toggle('wide', wide);
  }
  try { if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.documentElement.classList.add('mouse'); } catch (e) {}
  ['pointerdown', 'pointermove'].forEach(ev => window.addEventListener(ev, e => {
    const m = e.pointerType === 'mouse'; if (ev === 'pointermove' && !m) return;
    if (m !== document.documentElement.classList.contains('mouse')) document.documentElement.classList.toggle('mouse', m);
  }, { capture: true, passive: true }));
  applyLayout();
  const gfxBase = () => Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  function resize() {
    applyLayout();
    // Hiding the raid HUD resizes the stage asynchronously. Its new centre
    // must not shift the last frame under the report. Rotation still resizes.
    const holdingShot=fl&&(fl.phase==='summary'||(fl.phase==='raid'&&fl.ending!=null));
    if(holdingShot&&cw>0&&document.documentElement.clientWidth===FW&&document.documentElement.clientHeight===FH)return;
    const base = gfxBase();   // 1.03: at most 2x (3x is 2,25 times the pixels for little to see)
    const rect = stage.getBoundingClientRect();
    const had = cw > 0, cx = had ? (cam.ox + cw / 2) / cam.s : 0, cy = had ? (cam.oy + ch / 2) / cam.s : 0;
    cw = Math.max(60, Math.floor(rect.width)); ch = Math.max(60, Math.floor(rect.height));
    // 1.08: folding and unfolding the tray never makes the canvas anew (a new one is blank until drawn, and costs); ch is only how
    // much of the map shows. 1.24 (B, no frame): the canvas is the whole screen, the HUD and the tray stand on it; the camera
    // frames the dungeon in the free part (#stage), which starts at OX, OY.
    const de = document.documentElement;
    const oldW = FW, oldH = FH;
    FW = Math.max(cw, de.clientWidth || innerWidth); FH = Math.max(ch, de.clientHeight || innerHeight); OX = Math.round(rect.left); OY = Math.round(rect.top);
    GFX.scale = gfxScaleFor(base); DPR = base * GFX.scale; WORLD_DENSITY = GFX.det > 1 ? 1 : 1.25;
    const W = Math.round(FW * DPR), H = Math.round(FH * DPR); FP.wake = true; kick();   // 1.24 (C): a new size is drawn at once
    if (cv.width !== W || cv.height !== H) {
      FP.due = 0; // the backing bitmap is now empty, paint on the very next refresh
      cv.width = W; cv.height = H;
    }
    if (cv.style.width !== FW + 'px') cv.style.width = FW + 'px';
    if (cv.style.height !== FH + 'px') cv.style.height = FH + 'px';
    const nextBuildScale = buildScale();
    // Preserve the player's relative zoom and focus during a window resize.
    // Folding the tray and changing HUD height must not zoom the camera.
    if (had && previousBuildScale && fl?.phase === 'build' && (oldW !== FW || oldH !== FH)
        && Math.max(oldW, FW) >= 960) cam.s *= nextBuildScale / previousBuildScale;
    previousBuildScale = nextBuildScale;
    // Keep the build camera's pan allowance when the map fits on one axis.
    // Otherwise an ultrawide window silently replaces the player's focus with
    // the grid centre, which can hide the entrance when the window narrows.
    if (had) { cam.s = clamp(cam.s, fitScale() * 0.95, MAX_S); centerOnView(cx, cy, fl?.phase === 'build'); }
  }

