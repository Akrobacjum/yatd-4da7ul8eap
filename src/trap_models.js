  // Worked bodies for the last four traps that were drawn from plain lines: the web, the pool of oil, the cage and the
  // pendulum's blade (meshes of model_forge.js). And the signs of a trap on its tile, in the figures' pixels.
  (() => {
    const F = ydForge, M = F.makers, S = [-1, 1], PI = Math.PI, { move, turn } = F;
    const trim = (n, B) => n === 3 ? B ? 'cobalt' : 'brass' : n === 2 ? 'steel' : 'iron';
    const chance = (i, s) => ydCell(i, s, 77), rank = it => ydNcRank(it);
    const tint = c => ydColour(c).slice(0, 3);
    const SILK = { c: tint('#dfe3f0'), c2: tint('#8d89a4'), gloss: .4, glow: .62, grain: (p, s) => [.92 + .3 * ydGrit(p[0] * 24 + s, p[1] * 24, p[2] * 24), 0, Math.max(0, ydGrit(p[0] * 9, p[1] * 9 + s, 3) - .45) * 1.3] };
    const COCOON = { c: tint('#cfc9c0'), c2: tint('#7d7480'), gloss: .15, glow: 0, grain: (p, s) => [.78 + .4 * ydGrit(p[0] * 12 + s, p[1] * 12, p[2] * 70), 0, Math.max(0, ydGrit(p[0] * 10, p[1] * 10 + s, p[2] * 40) - .5) * 1.4] };
    // Oil: almost black, with bands of colour where the skin of it is thin.
    const film = (hue, dry) => ({ c: tint('#1c1622'), c2: tint(hue), gloss: 1.35, glow: 0, grain: (p) => { const w = ydGrit(p[0] * 5 + 3, p[1] * 5, 1), b = Math.abs(((w * 3.1 + ydGrit(p[0] * 13, p[1] * 13, 4) * .35) % 1) - .5) * 2; return [.72 + .5 * w, 0, Math.max(0, b - dry) * 1.1]; } });

    // Sieć: threads of uneven length between four stakes, sagging under dew; the middle hangs lowest.
    M.webtrap = (m, n, B, hot, fine) => {
      const met = trim(n, B), r = [.0085, .012, .017, .026][fine], K = 9, H = .115, dip = hot ? .015 : .028;
      const spoke = Array.from({ length: K }, (_, i) => { const corner = i < 4; return corner ? { a: PI / 4 + i * PI / 2, R: .5 } : { a: [0, 1.62, 2.66, 4.55, 5.75][i - 4], R: .36 + .05 * chance(i, 3) }; }).sort((p, q) => p.a - q.a);
      const at = (s, t) => { const f = Math.min(1, t); return [Math.cos(s.a) * s.R * t, Math.sin(s.a) * s.R * t, dip + (H - dip) * (s.R > .45 ? f ** 1.7 : f ** 1.7 * .55)]; };
      const sag = (a, b, d) => [a, [0, 1, 2].map(k => (a[k] + b[k]) / 2 * (k < 2 ? 1 - d : 1) - (k === 2 ? d * .1 : 0)), b];
      for (const x of S) for (const y of S) {   // rusty stakes, driven in askew, silk wound round their heads
        const lx = x * .012, ly = y * .01; m.lathe(x * .36, y * .36, 0, [[0, .05], [.012, .047], [.022, .03]], 'soil', { seg: 9, dent: .2 });
        m.tube([[x * .36, y * .36, 0], [x * .36 + lx, y * .36 + ly, H + .075]], [.03, .021], 'black', { seg: 8, rough: .12 }); m.ball(x * .36 + lx, y * .36 + ly, H + .08, [.034, .034, .019], met, { seg: 9 });
        m.lathe(x * .354 + lx * .7, y * .354 + ly * .7, H - .035, [[0, .024], [.012, .034], [.03, .031], [.045, .024]], SILK, { seg: 9, dent: .12 });
      }
      spoke.forEach(s => m.tube([at(s, .02), at(s, .35), at(s, .7), at(s, 1)], s.R > .45 ? r * 1.25 : r, SILK, { seg: 5 }));
      for (let j = 0; j < 5; j++) for (let i = 0; i < K; i++) {   // rings of thread; a few are torn
        if (chance(i * 7 + j, 5) < .13) continue; const a = spoke[i], b = spoke[(i + 1) % K], t = q => .17 + j * .155 + (chance(q * 5 + j, 9) - .5) * .05; if (a.R < .45 && b.R < .45 && j > 3) continue;
        m.tube(sag(at(a, t(i)), at(b, t((i + 1) % K)), .09), r * .85, SILK, { seg: 4 });
      }
      m.ball(0, 0, dip, [.034, .03, .018], SILK, { seg: 9 });
      const dew = n === 3 && !B ? F.glow('#a6dd5c', .75) : F.glow('#dff0ff', .45);   // drops; those of the acid web burn green
      for (let i = 0; i < (n === 3 && !B ? 15 : 7); i++) { const s = spoke[(i * 4) % K], p = at(s, .24 + .62 * chance(i, 21)); m.ball(p[0], p[1], p[2] - .008, n === 3 && !B ? .019 : .0115, dew, { seg: 6 }); }
      m.group([move(-.14, .1, .062), turn('z', .6), turn('y', PI / 2)], () => { m.lathe(0, 0, -.075, [[0, .006], [.02, .028], [.07, .037], [.12, .026], [.15, .006]], COCOON, { seg: 10, dent: .12 }); });   // something it caught before
      if (n === 3 && B) m.group([move(.05, -.03, .02), turn('x', .2)], () => { m.lathe(0, 0, 0, [[0, .05], [.05, .1], [.16, .125], [.27, .1], [.36, .045], [.38, .01]], COCOON, { seg: 16, dent: .12 }); for (let i = 0; i < 4; i++) m.ring(0, 0, .07 + i * .07, [.112, .127, .12, .09][i], .008, SILK, { turn: [turn('x', (i % 2 ? .25 : -.2))] }); m.box(.075, .075, .2, .035, .035, .02, 'black'); });
    };

    // Plama oleju: a thick pool from a jug that lies in it.
    M.oilpool = (m, n, B) => {
      const met = trim(n, B), skin = film(n === 3 ? B ? '#5aa9c4' : '#d27a3a' : '#7d66a8', n === 3 ? .45 : .6);
      const R = a => .37 + .045 * Math.sin(a * 2 + .6) + .04 * Math.sin(a * 3 + 2.1) + .025 * Math.sin(a * 5 + 1);
      m.sheet((u, v) => { const a = u * PI * 2, r = R(a) * v; return [Math.cos(a) * r, Math.sin(a) * r, .034 * Math.sqrt(Math.max(0, 1 - v ** 7)) + .003 * Math.sin(r * 34 + a * 2)]; }, 44, 14, skin);
      for (const [x, y, r] of [[.43, .2, .042], [-.36, .36, .055], [-.45, .02, .03]]) m.ball(x, y, .004, [r, r * .85, r * .4], skin, { seg: 10 });
      m.group([move(-.24, -.2, .115), turn('z', .75), turn('y', 1.82)], () => {   // the jug, on its side, its mouth in the pool
        m.lathe(0, 0, -.17, [[0, .055], [.015, .085], [.09, .122], [.17, .112], [.225, .06], [.255, .045], [.275, .058], [.29, .054]], 'copper|#8c5a44', { seg: 18, dent: .035, open: true });
        m.lathe(0, 0, .085, [[0, .04], [.036, .046]], 'coal', { seg: 14, inside: true });
        m.tube([[0, .055, .075], [0, .13, .05], [0, .145, -.02], [0, .11, -.06]], .015, 'copper|#8c5a44', { seg: 7 });
        if (n > 1) for (const z of [-.12, -.02]) m.ring(0, 0, z, z < -.1 ? .113 : .122, .013, met, { seg: 20 });
      });
      m.tube([[-.17, -.13, .1], [-.13, -.09, .055], [-.09, -.05, .03]], [.035, .045, .06], skin, { seg: 9 });
      if (n === 3 && !B) for (const [x, y, a] of [[.2, -.17, .4], [.27, .06, 1.9]]) { m.rod([x, y, .035], [x + Math.cos(a) * .15, y + Math.sin(a) * .15, .06], .013, 'oak'); m.ball(x + Math.cos(a) * .16, y + Math.sin(a) * .16, .062, .028, F.glow('#ff8b38', .8), { seg: 8 }); }   // spent torches still glimmer
      if (n === 3 && B) for (const [x, y] of [[.18, -.18], [.25, .1], [-.05, .24]]) m.ball(x, y, .036, [.045, .04, .024], F.glow('#8fd0e2', .35), { seg: 12 });
    };

    // Klatka: forged bars between riveted bands, a ribbed crown and an eye for the chain. half 0: the far sides, 1: the near.
    const CAGE = .415, TALL = .94;
    M.cagebody = (m, n, B, near) => {
      const met = trim(n, B), s = near ? 1 : -1, c = CAGE, w = c * 2;
      const side = along => {
        const at = (u, z) => along ? [u, s * c, z] : [s * c, u, z], bar = (z, h, d, mt) => along ? m.box(0, s * c, z, w + d, d, h, mt, { rough: .008, bevel: .01 }) : m.box(s * c, 0, z, d, w + d, h, mt, { rough: .008, bevel: .01 });
        for (let i = 0; i < 4; i++) { const u = -c + w * (i + 1) / 5, b = (chance(i + (along ? 9 : 0) + s * 3, 4) - .5) * .034; m.tube([at(u, .04), at(u + b, .36), at(u + b * .5, .66), at(u, TALL - .02)], .0165, 'iron|#7d8594', { seg: 8, rough: .1 }); }
        bar(0, .085, .055, 'black'); bar(.46, .05, .046, 'black'); bar(TALL - .07, .075, .055, 'black');
        const rv = []; for (const z of [.043, TALL - .032]) for (let i = 0; i < 5; i++) { const q = at(-c + w * i / 4, z); q[along ? 1 : 0] += s * .03; rv.push(q); } m.rivets(rv, .0145, 'steel');
        if (n > 1) bar(.1, .024, .062, met);
        if (n === 3 && !B) for (const z of [.27, .69]) for (let i = 0; i < 3; i++) { const q = at(-c + w * (i + 1) / 4, z); m.lathe(q[0], q[1], q[2], [[0, .026], [.02, .023], [.115, .001]], met, { seg: 7, turn: [along ? turn('x', s * PI / 2) : turn('y', s * PI / 2)] }); }   // teeth on the bars, points inward and out
        if (n === 3 && B) m.chain(at(-c, .62), at(c, .62), 11, .036, met, .07);
      };
      side(true); side(false);
      const post = (x, y) => { m.box(x * c, y * c, 0, .07, .07, TALL, 'black', { rough: .008 }); m.box(x * c, y * c, 0, .092, .092, .06, n > 1 ? met : 'iron'); m.lathe(x * c, y * c, TALL, [[0, .034], [.02, .046], [.045, .03], [.1, .002]], n > 1 ? met : 'iron', { seg: 9 }); };
      const rib = (x, y) => m.tube([[x * c, y * c, TALL - .02], [x * c * .86, y * c * .86, TALL + .1], [x * c * .45, y * c * .45, TALL + .2], [0, 0, TALL + .235]], [.021, .02, .019, .022], 'black', { seg: 8 });
      if (!near) { post(-1, -1); rib(-1, -1); }
      else {
        for (const [x, y] of [[-1, 1], [1, -1], [1, 1]]) { post(x, y); rib(x, y); }
        m.lathe(0, 0, TALL + .2, [[0, .05], [.02, .066], [.045, .06], [.07, .025]], n > 1 ? met : 'iron', { seg: 14 }); m.ring(0, 0, TALL + .31, .046, .015, 'steel', { turn: [turn('x', PI / 2), turn('y', .5)] });
        m.box(.05, c + .035, .4, .13, .05, .15, B ? 'cobalt' : 'brass|#a97b45', { bevel: .018 }); m.ball(.05, c + .064, .485, [.017, .008, .017], 'coal', { seg: 8 }); m.box(.05, c + .062, .435, .013, .01, .045, 'coal', { bevel: 0 });   // the lock
        if (n === 3 && B) m.tube([[.18, c + .04, .2], [.25, c + .09, .12], [.33, c + .08, .15], [.35, c + .06, .24]], [.018, .02, .017, .004], met);   // a hook for whoever opens it
      }
    };
    M.cagechain = m => { m.chain([0, 0, 0], [0, 0, .36], 5, .05, 'iron'); };
    M.cagesocket = (m, n, B) => {   // where it lands: four worn sockets let into the floor
      const met = trim(n, B); for (const x of S) for (const y of S) { m.box(x * CAGE, y * CAGE, 0, .13, .13, .018, 'black', { bevel: .006 }); m.box(x * CAGE, y * CAGE, .018, .075, .075, .006, 'coal', { bevel: .002 }); if (n > 1) m.rivets([[x * CAGE + .045, y * CAGE + .045, .02], [x * CAGE - .045, y * CAGE - .045, .02]], .014, met); }
      for (const q of S) { m.box(0, q * CAGE, 0, .64, .02, .007, 'slate', { bevel: .002 }); m.box(q * CAGE, 0, 0, .02, .64, .007, 'slate', { bevel: .002 }); }
    };

    // Ostrze wahadła: hammered steel with a ground edge full of nicks. deg: how far it has swung.
    M.pendulumblade = (m, n, B, deg) => {
      const met = trim(n, B), L = .6;
      const arc = (d0, d1, w, k, jag) => { const lo = [], hi = []; for (let i = 0; i <= k; i++) { const t = i / k * 2 - 1, u = t * w, e = 1 - t * t, j = jag && i % 3 === 1 ? .012 * chance(i, 6) : 0; lo.push([u, -L + .02 - e * d1 + j]); hi.push([u * (d0 < 0 ? .97 : .9), -L + .045 - e * d0]); } return lo.concat(hi.reverse()); };
      m.group([turn('y', -deg * PI / 180)], () => {
        m.tube([[0, 0, .02], [0, 0, -L * .5], [0, 0, -L]], [.024, .021, .026], 'iron', { seg: 9 }); m.cyl(0, 0, -.045, .043, .09, 'black', { seg: 12, turn: [turn('x', PI / 2), move(0, 0, -.045)] });
        m.plate(arc(.02, .2, .34, 18, 1), .02, 'steel|#dfe8ee'); m.plate(arc(.005, .158, .315, 18), .05, 'steel|#7f8b9b');   // the bright edge, the thick back
        for (const s of S) { m.rivets([[-.17, s * .028, -L - .035], [.17, s * .028, -L - .035], [-.09, s * .028, -L - .06], [.09, s * .028, -L - .06]], .015, n > 1 ? met : 'black'); m.tube([[-.2, s * .027, -L - .055], [0, s * .027, -L - .118], [.2, s * .027, -L - .055]], .006, 'black', { seg: 5 }); }
        m.box(0, 0, -L - .045, .13, .085, .15, n > 1 ? met : 'iron', { bevel: .018 }); m.box(0, 0, -L + .1, .085, .07, .05, 'black');
        if (n === 3 && !B) for (const s of S) m.plate([[0, -L * .42], [s * .19, -L * .36], [s * .165, -L * .52], [s * .1, -L * .62], [0, -L * .66]], .026, 'brass');
        if (n === 3 && B) for (const s of S) m.gem(0, s * .05, -L + .03, .034, '#99c9ee');
      });
    };

    // Every step of the swing, so that its pictures can be made ahead of a wave. ydSwingBlade rounds to the same steps.
    const swingStep = () => GFX.lvl > 1 ? 15 : 9;
    M.pendulumblade.frames = ([n, B]) => { const step = swingStep(), all = new Set(); for (let a = -8; a <= 8; a += 2) all.add(a); for (let a = 0; a <= 52 + step / 2; a += step) { all.add(a); all.add(-a); } return [...all].map(a => [n, B, a]); };

    /* ---- on their tiles ---- */
    TOP_ART.web = (it, T) => trapOnFloor(it, () => {
      const hot = it.anim > 0, cx = it.x + .5 + (hot && !reduceMotion ? Math.sin(realNow * 30) * .012 : 0), t = T / ydUnit();
      groundShadow(it.x + .53, it.y + .53, .36, .34, .24); F.draw('webtrap', cx, it.y + .5, [...rank(it), hot ? 1 : 0, t > 100 ? 0 : t > 66 ? 1 : t > 44 ? 2 : 3]);
    });
    TOP_ART.oilslick = (it, T) => trapOnFloor(it, () => {
      F.draw('oilpool', it.x + .5, it.y + .5, rank(it)); if (detT(T) < 20) return;
      const t = reduceMotion ? 0 : realNow * .22 + it.x * .37;   // light that slides over the skin of it
      for (let i = 0; i < 3; i++) { const a = t + i * 2.1, r = .15 + .07 * Math.sin(t * 1.7 + i), p = W2S(it.x + .55 + Math.cos(a) * r, it.y + .55 + Math.sin(a) * r, .035); ctx.fillStyle = ['#d8cdf2', '#a9b98f', '#e2c78f'][i]; ydDot(p[0], p[1], 4 - i, 1); ydDot(p[0] + 2 * ydUnit(), p[1] + ydUnit(), 2, 1); }
    });
    TOP_ART.cage = (it, T) => trapOnFloor(it, () => {   // the shadow of what hangs above, and its landing place
      F.draw('cagesocket', it.x + .5, it.y + .5, rank(it)); const z = height(it), k = 1 - .35 * z / HANG; groundShadow(it.x + .5, it.y + .5, .46 * k, .44 * k, .45 - .2 * z / HANG);
    });

    // The cage hangs from the dark above its tile. It falls when it catches someone, and is wound up again afterwards.
    const HANG = 1.25, FALL = 36, RISE = .62, lifts = new WeakMap();
    function height(it) {
      const now = fl.phase === 'raid' ? fl.time : realNow, down = cageShut(it); let q = lifts.get(it);
      if (!q || q.fl !== fl || now < q.t || now - q.t > 1.2) lifts.set(it, q = { fl, t: now, z: down ? 0 : HANG, v: 0 });
      const dt = now - q.t; q.t = now;
      if (down) { if (q.z > 0) { q.v += FALL * dt; q.z = Math.max(0, q.z - q.v * dt); } } else { q.v = 0; q.z = Math.min(HANG, q.z + RISE * dt); }
      if (q.z > 0 && q.z < HANG) FP.wake = true;
      return q.z < HANG && !down ? Math.floor(q.z * 14) / 14 : q.z;   // the winch goes tooth by tooth
    }
    function cage(it, bx, by, near) {
      const z = height(it), sway = z >= HANG && !reduceMotion ? Math.sin((fl.phase === 'raid' ? fl.time : realNow) * 1.1 + it.x * 2 + it.y) * .014 : 0, o = { z }, r = rank(it), x = bx + sway, y = by - sway;
      F.draw('cagebody', x, y, [...r, near ? 1 : 0], o); if (!near || ydForge.sync) return;   // no chain in its office case (sync): it would run out of the picture
      const was = ctx.globalAlpha; for (let i = 0; i < 4; i++) { ctx.globalAlpha = was * [1, .7, .38, .14][i]; F.draw('cagechain', x, y, [], { z: z + TALL + .33 + i * .36 }); } ctx.globalAlpha = was;
    }
    ISO_ART.cage = (it, bx, by) => cage(it, bx, by, false);
    cageFront = it => { ctx.save(); ctx.globalAlpha = fogged(it.x, it.y) ? .94 : 1; cage(it, it.x + .5, it.y + .5, true); ctx.restore(); };
    ydCageLift = height;

    // The blade alone; the frame it hangs from is the wall's (WALL_3D) or its own (drawPendulumStand).
    ydSwingBlade = (it, x, y, z, eastwest, a) => {
      const step = Math.abs(a) > .14 ? swingStep() : 2; F.draw('pendulumblade', x, y, [...rank(it), Math.round(a * 180 / PI / step) * step], { basis: eastwest ? [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], key: eastwest ? 'E' : 'S', z });
    };
  })();

  // The signs of a trap on its own plane (call with that plane's transform set): a band that fills while it rewinds, gold
  // when it is ready, its level as small lozenges, a cross when it was taken apart.
  const YD_BAND = { wait: ['#0d0b14', '#8f8ca0', '#f4f2ff'], rest: ['#0d0b14', '#26242e', '#33303d'], ready: ['#0d0b14', '#c98f38', '#f6cf78'] };
  // Every cooldown ring, under traps and under figures, lets the floor through.
  const YD_COOLDOWN_ALPHA = .5, YD_TRAP_RING = .63, ydTrapRings = new Map();
  // The whole ring as one picture, so that its layers do not add up when it is laid down half transparent. Traps in the same
  // state share it, and a rewinding one changes it only when another dot of it fills. Zooming scales it, so it holds still on
  // the floor (ydGlideGrid). ax..by: the tile's two sides in the picture's own pixels.
  function ydTrapPicture(id, ax, ay, bx, by, reach, paint) {
    let pic = ydTrapRings.get(id); if (pic) return pic;
    const half = (v, w) => Math.ceil(Math.hypot(v, w) * reach + 4), flat = ydTrapPicture.pad || (ydTrapPicture.pad = document.createElement('canvas'));
    let c; if (ydTrapRings.size > 90) { const old = ydTrapRings.keys().next().value; c = ydTrapRings.get(old); ydTrapRings.delete(old); }
    flat.width = half(ax, bx) * 2; flat.height = half(ay, by) * 2; const X = flat.width / 2, Y = flat.height / 2;
    paint(flat.getContext('2d'), (e, f) => [Math.round(X + ax * e + bx * f), Math.round(Y + ay * e + by * f)]);
    pic = ydDouble(flat, c); ydTrapRings.set(id, pic); return pic;
  }
  function ydTrapSigns(it, T) {
    const raid = fl.phase === 'raid' && ACTIVE[it.type], up = (it.lvl || 1) - 1; if (!raid && !up) return;
    const m = ctx.getTransform(); ctx.save(); screenT();
    const b = ctx.getTransform(), G = ydGlideGrid(T), px = T / G, side = [m.a / b.a / px, m.b / b.d / px, m.c / b.a / px, m.d / b.d / px], where = side.map(v => v.toFixed(2)).join();
    const cx = (m.a * .5 + m.c * .5 + m.e - b.e) / b.a, cy = (m.b * .5 + m.d * .5 + m.f - b.f) / b.d, was = ctx.globalAlpha;
    const lay = pic => ctx.drawImage(pic, cx - pic.width * px / 4, cy - pic.height * px / 4, pic.width * px / 2, pic.height * px / 2);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
    if (raid && !it.disabled) {
      const N = Math.min(150, Math.ceil(G * YD_TRAP_RING * 3.2)), done = it.cd > 0 ? Math.round(clamp(1 - it.cd / cdOf(it.type), 0, 1) * N) : -1;
      ctx.globalAlpha = was * YD_COOLDOWN_ALPHA;
      lay(ydTrapPicture(where + 'r' + G + ',' + done, ...side, YD_TRAP_RING, (g, at) => {
        const pts = [], turn = -Math.atan2(side[1], side[3]), left = side[0] * Math.cos(turn) + side[2] * Math.sin(turn) < 0;   // where the circle crosses its middle on the screen
        for (let i = 0; i < N; i++) { const k = (i + .5) / N, q = turn + Math.PI * (left ? k : 1 - k); pts.push([...at(Math.cos(q) * YD_TRAP_RING, Math.sin(q) * YD_TRAP_RING), done < 0 ? YD_BAND.ready : i < done ? YD_BAND.wait : YD_BAND.rest]); }
        for (const [x, y, k] of pts) { g.fillStyle = k[0]; g.fillRect(x - 2, y - 2, 4, 4); }
        for (const [x, y, k] of pts) { g.fillStyle = k[1]; g.fillRect(x - 1, y - 1, 2, 2); }
        for (const [x, y, k] of pts) { g.fillStyle = k[2]; g.fillRect(x - 1, y - 1, 2, 1); }
      }));
      ctx.globalAlpha = was;
    }
    const off = raid && it.disabled;
    if (off || up > 0) lay(ydTrapPicture(where + 'm' + G + ',' + up + (off ? 'x' : ''), ...side, .75, (g, at) => {
      if (off) for (const [w, c, dy] of [[4, '#0d0b14', 0], [2, '#857a99', 0], [1, '#b5aac8', -1]]) { g.fillStyle = c; for (let i = 0; i <= 26; i++) for (const s of [-1, 1]) { const t = -.2 + .4 * i / 26, p = at(t, s * t); g.fillRect(p[0] - (w >> 1), p[1] - (w >> 1) + (w === 1 ? dy : 0), w, w); } }
      for (let k = 0; k < up; k++) { const p = at(.36 - k * .17, .4), ink = it.lvl > 2 ? ['#ff9a3c', '#ffd08a'] : ['#f2b94b', '#ffe6a0']; for (const [r, c] of [[4, '#0d0b14'], [3, ink[0]]]) { g.fillStyle = c; for (let j = -r; j <= r; j++) g.fillRect(p[0] - r + Math.abs(j), p[1] + j, (r - Math.abs(j)) * 2 + 1, 1); } g.fillStyle = ink[1]; g.fillRect(p[0] - 1, p[1] - 1, 2, 1); }
    }));
    ctx.restore();
  }
