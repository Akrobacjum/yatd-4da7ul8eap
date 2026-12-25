  // 0.36.0: the new traps, objects and monsters on the map. The models are in new_models.js, the figures in the monster
  // modules; here they are put on their tile, on their wall, in their doorway, and told what they are doing.
  const ydNcRank = it => [ydNewArt.rank(it.lvl), it.branch === 'B' ? 1 : 0];
  const ydNcTier = it => ydDecorTier(it.x, it.y, it.type);   // objects follow the level of their room, like the old ones
  const ydNcRaid = () => !!fl && fl.phase === 'raid';
  (() => {
    const F = ydForge;
    const stand = (id, r, state, o) => (it, bx, by, T) => { groundShadow(bx + .03, by + .04, r, r * .84, .36); F.draw(id, bx, by, state(it), o ? o(it) : undefined); };
    Object.assign(MON_H2, { jailer: 1.02, mourner: .95, jelly: .95, slaggolem: 1.22, hoarder: .84, bridgetroll: 1.28, mara: .98 });

    // ---- traps ----
    ISO_ART.knobless = (it, bx, by, T) => {   // leaves stand open against the wall until someone runs; then it slams
      const shut = ydNcRaid() ? it.ncShut > fl.time : it.anim > 0;
      groundShadow(bx, by, .42, .3, .3); F.draw('knobless', bx, by, [...ydNcRank(it), shut ? 1 : 0], { rot: doorAlongX(it.x, it.y) ? 0 : 1 });
    };
    ISO_ART.weepdoll = stand('weepdoll', .3, it => [...ydNcRank(it), it.anim > 0 ? 1 : 0]);
    ISO_ART.stormjar = (it, bx, by, T) => {
      const B = it.branch === 'B' && it.lvl >= 3, full = B ? 2 : 3, q = ydNcRaid() ? Math.min(3, Math.round((it.ncQ || 0) * 3 / full)) : 1;
      groundShadow(bx + .03, by + .04, .32, .27, .36);
      if (q) { const p = W2S(bx, by, .38), r = T * (.36 + .13 * q); ctx.save(); ctx.globalAlpha *= .35 + .15 * q; ctx.drawImage(glowSprite('stormjar', [[0, 'rgba(140,210,255,0.6)'], [1, 'rgba(110,170,255,0)']]), p[0] - r, p[1] - r, r * 2, r * 2); ctx.restore(); }
      F.draw('stormjar', bx, by, [...ydNcRank(it), q]);
      if (q && !reduceMotion && detT(T) > 20) {   // sparks between the knob and the air
        const n = Math.floor(realNow * 9 + it.x * 3), u = ydUnit();
        if (tileHash(n, it.y) % 7 < q * 2) {
          let p = W2S(bx, by, .8), x = p[0], y = p[1];
          for (let i = 0; i < 5; i++) { const h = tileHash(n + i, i * 7 + it.x), nx = x + ((h % 5) - 2) * u * 1.5, ny = y - (1 + h % 3) * u; ctx.fillStyle = i % 2 ? '#8fdcff' : '#f2fdff'; ctx.fillRect(ydSnapX(Math.min(x, nx), u), ydSnapY(ny, u), Math.max(u, Math.abs(nx - x)), u); x = nx; y = ny; }
        }
      }
    };
    ISO_ART.junkheap = stand('junkheap', .4, it => [...ydNcRank(it), it.anim > 0 || ydNcRaid() && it.cd > .6 ? 1 : 0]);
    // Flat things lie in the floor pass, but stand in screen space like the snare and the bait.
    FLAT_ART.pushfloor = 1; FLAT_ART.falsetracks = 1;
    TOP_ART.pushfloor = it => trapOnFloor(it, () => F.draw('pushfloor', it.x + .5, it.y + .5, [...ydNcRank(it), it.anim > 0 && !reduceMotion ? Math.floor(realNow * 14) % 4 : 0]));
    TOP_ART.falsetracks = it => trapOnFloor(it, () => F.draw('falsetracks', it.x + .5, it.y + .5, [ydNcTier(it)]));
    // On a wall.
    Object.assign(WALL_ITEM, { frostbreath: 1, boulder: 1 });
    WALL_3D.frostbreath = (K, it, hot, T) => {
      const o = F.onWall(K, it); F.draw('frostbreath', o.x, o.y, [...ydNcRank(it), hot ? 1 : 0], o);
      if (reduceMotion || GFX.lvl > 1 || detT(T) < 20) return;
      const u = ydUnit(), n = hot ? 14 : 3;   // breath from the mouth: crystals that fall and fade
      for (let i = 0; i < n; i++) {
        const k = (realNow * (hot ? 1.5 : .35) + i / n + it.x * .37) % 1, s = Math.sin(i * 4.7 + it.y), p = K.S ? W2S(o.x + s * .3 * k, o.y + .12 + k * (hot ? 1.5 : .3), .52 - k * k * .42) : W2S(o.x + .12 + k * (hot ? 1.5 : .3), o.y + s * .3 * k, .52 - k * k * .42);
        ctx.fillStyle = i % 3 ? 'rgba(178,228,246,' + (.75 * (1 - k)).toFixed(2) + ')' : 'rgba(240,252,255,' + (.9 * (1 - k)).toFixed(2) + ')'; ctx.fillRect(ydSnapX(p[0], u), ydSnapY(p[1], u), u * (i % 4 ? 1 : 2), u * (i % 4 ? 1 : 2));
      }
    };
    WALL_3D.boulder = (K, it) => { const o = F.onWall(K, it); F.draw('boulder', o.x, o.y, [...ydNcRank(it), ydNcRaid() && ((fl.rolls || []).some(r => r.it === it) || !t3(it) && it.cd > 1) ? 1 : 0], o); };

    // ---- objects ----
    for (const [t, r, state] of [
      ['signpost', .2, it => [ydNcTier(it)]], ['brokenbanner', .26, it => [ydNcTier(it)]], ['stalealembic', .3, it => [ydNcTier(it)]],
      ['gravestone', .34, it => [ydNcTier(it), typeof run !== 'undefined' && run && run.ncGrave && run.ncGrave.wave < run.wave ? 1 : 0]],
      ['falseidol', .33, it => [ydNcTier(it), it.anim > 0 || ydNcRaid() && fl.heroes.some(h => h.state === 'wait' && Math.max(Math.abs(h.x - it.x), Math.abs(h.y - it.y)) <= 1) ? 1 : 0]],
      ['gargoyle', .33, it => [ydNcTier(it), ydNcRaid() && (fl.ncBombs || []).some(b => b.fed && !b.out && b.x === it.x && b.y === it.y) ? 1 : 0]],
      ['heavychest', .46, () => [0]]]) ISO_ART[t] = stand(t, r, state);

    // ---- monsters ----
    const walks = { jailer: [.32, 1.06], jelly: [.42, 1], slaggolem: [.42, 1.2], hoarder: [.3, .88], bridgetroll: [.43, 1.25] };
    for (const [t, [r, min]] of Object.entries(walks)) ISO_ART[t] = (it, bx, by, T) => {
      const p = W2S(bx, by, 0), q = it.flash > 0 ? clamp(it.flash / .12, 0, 1) : 0;
      groundShadow(bx, by, r, r * .74, .42);
      if (t === 'slaggolem' && !ydNcStill(it)) { const g = W2S(bx, by, .5); ctx.drawImage(glowSprite('slag', [[0, 'rgba(255,140,60,0.42)'], [1, 'rgba(255,110,50,0)']]), g[0] - T * .8, g[1] - T * .8, T * 1.6, T * 1.6); }
      drawPixelFigure(t, p[0], p[1], Math.max(FIG_MIN * min, monH(it, T) * 1.15), monFace(it, bx, by), { frame: it.anim > 0 ? 1 : 0, flash: q > 0, kx: 1 + .14 * q, ky: 1 - .12 * q });
      if (t === 'hoarder' && it.ncCarry) ydNcCarried(it.ncCarry, p, T, monH(it, T) * 1.15);
      if (t === 'jelly' && it.ncIn != null) ydNcGulped(byId(it.ncIn), p, Math.max(FIG_MIN, monH(it, T) * 1.15), T);
      if (t === 'slaggolem' && ydNcRaid() && ydNcStill(it) && !reduceMotion) ydNcSmoke(p, T, it);
    };
    for (const [t, z, tint] of [['mourner', .16, 'rgba(150,170,235,0.34)'], ['mara', .22, 'rgba(150,96,214,0.4)']]) ISO_ART[t] = (it, bx, by, T) => {
      const bob = reduceMotion ? 0 : Math.sin(realNow * 2.1 + it.x * 1.7) * .05, p = W2S(bx, by, z + bob), g = W2S(bx, by, .72);
      groundShadow(bx, by, .24, .18, .25);
      ctx.drawImage(glowSprite('nc-' + t, [[0, tint], [1, 'rgba(90,70,150,0)']]), g[0] - T * .75, g[1] - T * .75, T * 1.5, T * 1.5);
      drawPixelFigure(t, p[0], p[1], Math.max(FIG_MIN, monH(it, T) * 1.15), monFace(it, bx, by), { frame: Math.floor(realNow * 3) % 4, flash: it.flash > 0 });
    };
    // What the hoarder holds over his head; who sits in the jelly; steam off a quenched golem.
    function ydNcCarried(loot, p, T, H) {
      const pic = ydMiniature(loot.type); if (!pic) return;
      const w = Math.round(T * .62), u = ydUnit(), was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pic, ydSnapX(p[0] - w / 2, u), ydSnapY(p[1] - H * 1.02 - w * .8, u), w, w); ctx.imageSmoothingEnabled = was;
    }
    function ydNcGulped(h, p, H, T) {
      if (!h) return;
      const wob = reduceMotion ? 0 : Math.sin(realNow * 5) * T * .03, keep = ydMonsterGroup.current; ydMonsterGroup.current = null;
      ctx.save(); ctx.globalAlpha *= .5; try { drawPixelFigure(h.type, p[0] + wob, p[1] - H * .16, H * .62, 1, { pose: 'panic', t: realNow, seed: h.id, level: h.lvl || 1, female: h.female, light: .6 }); } finally { ctx.restore(); ydMonsterGroup.current = keep; }
    }
    function ydNcSmoke(p, T, it) {
      const u = ydUnit();
      for (let i = 0; i < 9; i++) { const k = (realNow * .8 + i / 9) % 1, s = u * (2 + Math.floor(k * 3)); ctx.fillStyle = 'rgba(222,230,236,' + (.5 * (1 - k)).toFixed(2) + ')'; ctx.fillRect(ydSnapX(p[0] + Math.sin(i * 2.4 + k * 3) * T * .28, u), ydSnapY(p[1] - T * (.3 + k * 1.1), u), s, s); }
    }
  })();
  // A boulder on its way through the room: it turns as it rolls and drags its shadow and dust along.
  // Keep the depth-sort tags distinct from each other and from the dropped heart (11).
  const YD_PENDULUM_STAND = 10, YD_ROLLING_BOULDER = 12;
  function ydNcRollsSO(SO, seen) {
    if (fl.rolls) for (const o of fl.rolls) { const x = o.x + o.dx * o.pos + .5, y = o.y + o.dy * o.pos + .5; if (seen(Math.floor(x), Math.floor(y))) SO.push([x + y, YD_ROLLING_BOULDER, o, x, y, .7]); }
  }
  function ydNcDrawRoll(o, x, y, T) {
    const q = ((Math.floor(o.pos * 4 / Math.PI / .3 * .5) % 8) + 8) % 8, turn = o.dy > 0 ? q : (8 - q) % 8;
    groundShadow(x, y, .34, .28, .45);
    ydForge.draw('rollrock', x, y, [...ydNcRank(o.it), turn, 0], { rot: o.dx ? 1 : 0 });
    if (reduceMotion || detT(T) < 18) return;
    const u = ydUnit(), s = o.back ? 1 : -1;
    for (let i = 0; i < 8; i++) { const k = (realNow * 2.3 + i / 8) % 1, p = W2S(x + s * o.dx * (.25 + k * .5) + Math.sin(i * 3.1) * .2 * (o.dy ? 1 : .4), y + s * o.dy * (.25 + k * .5) + Math.cos(i * 2.3) * .2 * (o.dx ? 1 : .4), .05 + k * .2); ctx.fillStyle = 'rgba(176,160,138,' + (.6 * (1 - k)).toFixed(2) + ')'; ctx.fillRect(ydSnapX(p[0], u), ydSnapY(p[1], u), u * (2 + i % 2), u * (2 + i % 2)); }
  }
  // ---- what each of them throws out when it acts ----
  Object.assign(YD_ACT_FX, {
    knobless: ['dust', 14, 'ring', { r: .6, z: .05 }], weepdoll: ['ecto', 16, 'ring', { r: 1.4, z: .5 }], frostbreath: ['frost', 28, 'spray', { r: 1, glyph: 'star' }], stormjar: ['shock', 32, 'spray', { r: 1.3, glyph: 'bolt' }],
    pushfloor: ['steel', 14, 'spray', { r: .5, z: .1 }], boulder: ['dust', 22, 'spray', { r: .7, z: .1 }], junkheap: ['dust', 30, 'ring', { r: 1.4, z: .1 }],
    jailer: ['steel', 16, 'spray', { r: .7 }], mourner: ['ecto', 24, 'ring', { r: 1.8, z: .7 }], jelly: ['toxin', 20, 'spray', { r: .7 }], slaggolem: ['fire', 30, 'ring', { r: 1.4, z: .08 }],
    hoarder: ['gold', 18, 'spray', { r: .7 }], bridgetroll: ['dust', 28, 'ring', { r: 1.5, z: .05 }], mara: ['hex', 24, 'pull', { r: 1.4 }]
  });
  Object.assign(TRAP_FX, { knobless: 'gate', weepdoll: 'gaze', stormjar: 'storm', pushfloor: 'snap', frostbreath: 'frost', jailer: 'snap', mourner: 'wail', slaggolem: 'quake', bridgetroll: 'quake', jelly: 'splat', mara: 'dread', hoarder: 'sparks' });
  Object.assign(ydSpellInk, { mourner: 'frost', mara: 'spirit', jelly: 'toxin', slaggolem: 'fire', jailer: 'iron', bridgetroll: 'iron', hoarder: 'holy' });
