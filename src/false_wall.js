  // Ukryte przejście. While nobody has found it, each end of the passage is a real block of the wall it hides in: the same
  // stone, cornice and height as its neighbours (WA.cur holds its height, see ydFalseWalls), drawn and kept with them. What
  // tells you, and only you, is a slab let into the face across the passage: a violet light in its joints and a carved eye.
  // Where the wall lies flat, the eye and the joints lie on its top. Once found, only the broken sides of the wall are left.
  const YD_HIDDEN = '#b48cff';
  // between waves: what the next party will know; in a wave: what this one has found
  const ydFalseOpen = d => fl.phase === 'build' ? !!run?.layout?.edges.get(d.secret)?.secretKnown : !!(fl.secretFound && fl.secretFound.has(d.secret));
  const ydFalseAt = i => { if (fl.tiles[i] !== DOOR) return null; const d = fl.doors.get(key(i % WW, Math.floor(i / WW))); return d && d.secret ? d : null; };
  // once a frame, after the walls have moved: a shut end stands as high as the wall beside it, and moves with it
  function ydFalseWalls(A) {
    fl.doors.forEach(d => {
      if (!d.secret) return; const i = d.y * WW + d.x; let h = 0, by = -1;
      if (!ydFalseOpen(d)) for (const j of d.horiz ? [i - WW, i + WW] : [i - 1, i + 1]) if (fl.tiles[j] === WALL && A.cur[j] > h) { h = A.cur[j]; by = j; }
      A.cur[i] = h; A.pp[i] = by < 0 ? 0 : A.pp[by]; if (by >= 0 && A.moving.has(by)) A.moving.add(i); else A.moving.delete(i);
    });
  }
  let ydFalseSlab, ydFalseLips, ydFalseRubble;
  (() => {
    const F = ydForge, M = F.makers, S = [-1, 1], PI = Math.PI, { turn } = F, chance = (i, s) => ydCell(i, s, 41);
    const LIGHT = F.glow(YD_HIDDEN, .8), IRIS = F.glow('#c9a4ff', .95);
    // the eye: a bronze rim, heavy stone lids, a violet stone with a slit. Its plane is x, z; it looks along y.
    const eye = (m, y, z, k) => {
      const rim = [], n = 12; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; rim.push([t * .2 * k, y + .012, z + (1 - t * t) * .105 * k]); }
      m.plate([...rim.map(p => [p[0], p[2]]), ...rim.slice(1, -1).reverse().map(p => [p[0], 2 * z - p[2]])], .03, 'coal', { y });
      m.tube(rim, .02 * k, 'brass', { seg: 7 }); m.tube(rim.map(p => [p[0], p[1], 2 * z - p[2]]), .017 * k, 'brass', { seg: 7 });
      for (const s of S) m.ball(s * .205 * k, y + .012, z, .027 * k, 'brass', { seg: 9 });
      m.ball(0, y + .012, z, [.082 * k, .035, .082 * k], IRIS, { seg: 14 }); m.ball(0, y + .04, z, [.02 * k, .016, .064 * k], 'coal|#17101f', { seg: 9 });
      m.tube([[-.15 * k, y + .02, z + .105 * k], [0, y + .03, z + .165 * k], [.15 * k, y + .02, z + .105 * k]], [.012 * k, .024 * k, .012 * k], 'stone', { seg: 8, rough: .1 });
    };
    // the slab on the face: rows of fitted stone in a lit joint, pushed out a little on one side
    M.falseslab = m => {
      const W = .54, H = 1.02, z0 = -.62;
      m.box(0, .012, z0 - .012, W + .075, .024, H + .05, 'coal', { bevel: .004 });
      for (const s of S) m.box(s * (W / 2 + .018), .026, z0, .03, .024, H + .012, LIGHT, { bevel: 0, rough: 0 }); m.box(0, .022, z0 + H, W + .05, .02, .022, LIGHT, { bevel: 0, rough: 0 });
      m.group([turn('z', -.05)], () => {
        const rows = [.2, .19, .24, .2, .19]; let z = z0;
        rows.forEach((h, r) => { const cut = r === 2 ? null : (r % 2 ? .1 : -.08) + (chance(r, 3) - .5) * .06;
          const put = (a, b, q) => m.box((a + b) / 2, .055 + chance(q, r) * .012, z, b - a - .008, .075, h - .008, ['slate', 'basalt', 'slate|#63667c'][Math.floor(chance(q + 5, r) * 3)], { bevel: .013, rough: .012, seed: r * 3 + q });
          if (cut === null) put(-W / 2, W / 2, 1); else { put(-W / 2, cut, 1); put(cut, W / 2, 2); } z += h; });
        eye(m, .105, z0 + .51, 1.12);
      });
    };
    M.falseeye = m => eye(m, .004, 0, 1.25);   // the eye alone, for a wall laid flat
    // What is left once it is found: the toothed sides of the wall (part 0 the far one, 1 the near one) and stones pushed aside.
    M.falsebroken = (m, horiz, part) => {
      const put = (u, v, z, w, d, h, c, o) => horiz ? m.box(u, v, z, w, d, h, c, o) : m.box(v, u, z, d, w, h, c, o), s = part ? 1 : -1, C = ['basalt|#444a60', 'basalt', 'slate|#4e536a', 'basalt|#51536a'];
      const tall = part ? 2 : 4;
      for (let r = 0; r < tall; r++) { const len = [.9, .74, .5, .27][r] + (chance(r, part) - .5) * .06, off = (len - .9) / 2 + (chance(r, 7 + part) - .5) * .03, cut = r % 2 ? .1 : -.1;
        for (const [a, b, q] of [[-len / 2, cut, 0], [cut, len / 2, 1]]) if (b - a > .08) put((a + b) / 2 + off, s * (.435 - chance(q + r, 9) * .012), r * .145, b - a - .01, .13, .14, C[(r + q + part) % 4], { bevel: .018, rough: .022, seed: r * 2 + q + part * 9 }); }
      const stones = part ? [[-.3, .3, .12], [.02, .31, .1], [.27, .27, .13], [.12, .24, .055], [-.13, .25, .06]] : [[-.27, -.29, .12], [.2, -.27, .15], [-.02, -.25, .07], [.38, -.3, .08], [-.4, -.24, .055]];
      stones.forEach(([u, v, k], i) => put(u, v, 0, k * 1.25, k, k * .75, C[(i + part) % 4], { bevel: k * .16, rough: k * .16, seed: 30 + i + part * 7, turn: [turn('z', chance(i, 13) * 3), turn('x', (chance(i, 14) - .5) * .5)] }));
      if (!part) put(-.02, -.31, .0, .2, .045, .17, 'slate', { bevel: .012, rough: .02, turn: [turn(horiz ? 'x' : 'y', horiz ? .5 : -.5)] });
      if (part) for (const [u, k] of [[.13, .045], [-.21, .035]]) m.gem(u, .22, k * .5, k, '#8a6cc4');   // the eye's stone, in pieces and dark
    };
    ydFalseSlab = (x, y, face, h) => {
      const E = face === 'E';
      ctx.save(); wallFrame(x, y, face).plane(.03, 0, h); ctx.globalAlpha *= .75; ctx.drawImage(ydHalo(YD_HIDDEN), -.1, .06, 1.2, .94); ctx.restore();
      F.draw('falseslab', x + (E ? 1 : .5), y + (E ? .5 : 1), [], { basis: E ? [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], key: face, z: h * .5, now: true });   // painted into the wall's kept picture
    };
    ydFalseLips = (lips, T) => {
      for (const i of lips) {
        const d = ydFalseAt(i); if (!d) continue; const q = Math.SQRT1_2;
        ctx.save(); floorT(WALL_LIP); ctx.translate(d.x * T, d.y * T); ctx.scale(T, T); if (!d.horiz) ctx.transform(0, 1, 1, 0, 0, 0);
        ctx.fillStyle = 'rgba(8,5,16,.6)'; ctx.fillRect(.07, .07, .86, .86); ctx.fillStyle = YD_HIDDEN; ctx.fillRect(.09, .09, .82, .82);
        ctx.restore(); ctx.save(); floorT(WALL_LIP); ctx.translate(d.x * T, d.y * T); ctx.scale(T, T);
        ctx.fillStyle = LIP_TOP; ctx.fillRect(.125, .125, .75, .75); if (T >= 13) ctx.drawImage(ydStone('cap', tileHash(d.x, d.y)), .125, .125, .75, .75); ctx.restore();
        screenT(); F.draw('falseeye', d.x + .5, d.y + .5, [], { basis: [q, 0, -q, 0, -q, 0, -q, 0, 0, 1, 0, 0], key: 'L', z: WALL_LIP });
      }
    };
    ydFalseRubble = (d, part) => { screenT(); F.draw('falsebroken', d.x + .5, d.y + .5, [d.horiz ? 1 : 0, part]); };
  })();
