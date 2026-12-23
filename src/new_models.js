  // 0.36.0: the solid bodies of the new traps, objects and the heavy chest (their meshes; model_forge.js draws them).
  // Rank 2 adds iron and bands, III A brass, III B cobalt, as on every other trap. Small whole numbers are the state.
  const ydNewArt = (() => {
    const F = ydForge, M = F.makers, S = [-1, 1], PI = Math.PI, move = F.move, turn = F.turn;
    const trim = (n, B) => n === 3 ? B ? 'cobalt' : 'brass' : n === 2 ? 'steel' : 'iron';
    const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const swing = (x, y, a) => [move(x, y, 0), turn('z', a)];

    // Drzwi bez klamki: a door of heavy boards. The handle was torn off, only its plate, the holes and the scratches stay.
    M.knobless = (m, n, B, shut) => {
      const H = 1.16, met = trim(n, B);
      for (const s of S) {
        m.box(s * .455, 0, 0, .11, .19, H, 'dark', { rough: .012 }); m.box(s * .455, 0, 0, .145, .225, .1, 'stone', { rough: .014 });
        for (const z of [.2, .86]) m.box(s * .455, 0, z, .126, .206, .055, 'black');
      }
      m.box(0, 0, H, 1.04, .2, .12, 'dark', { rough: .012 }); m.box(0, 0, H + .115, 1.08, .235, .035, n > 1 ? met : 'oak');
      m.box(0, .0, 0, .82, .17, .025, 'slate', { rough: .01 });
      m.group(swing(-.395, -.02, shut ? 0 : 1.12), () => {
        const w = .152;
        for (let i = 0; i < 5; i++) m.box(.085 + i * w, (i % 2) * .008, .03, w - .008, .062, 1.11 - (i * 7 % 3) * .012, i === 3 ? 'oak|#7d5434' : 'oak|#86603e', { seed: 20 + i, rough: .01 });
        for (const z of [.17, .87]) {   // strap hinges: a long tongue with a forked end
          for (const s of S) m.box(.35, s * .041, z, .66, .017, .062, 'black', { seed: 7 }); m.box(.7, .043, z + .026, .1, .017, .022, 'black', { turn: [turn('y', .45)] }); m.box(.7, .043, z + .012, .1, .017, .022, 'black', { turn: [turn('y', -.45)] });
          m.cyl(.0, .0, z - .015, .032, .1, 'black', { seg: 10 }); m.rivets(range(5, i => [.1 + i * .13, .052, z + .031]), .013, 'steel');
        }
        m.group([move(.63, .043, .53)], () => {   // the torn plate, two empty holes, a bent nail
          m.plate([[-.055, -.11], [.04, -.12], [.056, -.02], [.047, .1], [-.02, .118], [-.06, .07]], .016, 'black');
          m.ball(-.004, .012, .035, [.022, .006, .022], 'coal'); m.ball(-.004, .012, -.045, [.013, .006, .021], 'coal'); m.rod([.035, .01, .083], [.055, .045, .07], .006, 'steel');
          for (let i = 0; i < 6; i++) m.rod([-.13 + i * .021, .001, -.12 - (i % 3) * .02], [-.16 + i * .025, .001, -.28 + (i % 2) * .04], .0045, 'pale');
        });
        if (n > 1) { for (const s of S) m.box(.39, s * .046, .5, .7, .02, .05, met); m.rivets(range(6, i => [.1 + i * .115, .06, .525]), .016, met); }
        if (n === 3 && !B) for (const q of [[.2, .7], [.46, .74], [.27, .35], [.52, .3]]) m.lathe(q[0], .04, q[1], [[0, .034], [.02, .03], [.09, .001]], met, { seg: 8, turn: [turn('x', -PI / 2)] });
        if (n === 3 && B) for (const z of [.4, .72]) m.chain([.03, .062, z], [.74, .062, z + .04], 10, .044, met, .05);
      });
      if (n > 1) for (const s of S) m.box(s * .455, .0, .5, .14, .22, .06, met);
      if (n === 3 && !B) { m.skull(0, .09, H - .02, .085, PI / 2); for (const s of S) m.tube([[s * .1, .1, H + .05], [s * .2, .13, H + .1], [s * .24, .1, H + .22]], [.03, .022, .004], 'bone'); }
      if (n === 3 && B) for (const s of S) { m.box(s * .3, .1, H - .02, .1, .07, .1, met); m.ring(s * .3, .13, H - .07, .045, .013, met, { turn: [turn('x', PI / 2)] }); }
    };

    // Płacząca lalka: a porcelain doll slumped on a stool, one eye gone, tears of ink on her cheeks.
    M.weepdoll = (m, n, B, hot) => {
      const met = trim(n, B), dress = n === 3 ? B ? 'blue' : 'cloth' : 'violet|#73517f';
      m.cyl(0, 0, .2, .235, .05, 'dark', { seg: 16, dent: .02 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .4; m.tube([[Math.cos(a) * .15, Math.sin(a) * .15, .21], [Math.cos(a) * .21, Math.sin(a) * .21, .005]], [.03, .022], 'dark'); }
      m.ring(0, 0, .11, .168, .012, 'dark', { seg: 18 });
      if (n > 1) m.ring(0, 0, .226, .24, .015, met, { seg: 22 });
      m.group([move(0, 0, .25), turn('z', PI / 4), turn('y', hot ? -.1 : .1)], () => {   // she looks out of the tile, along +x of the group
        const fold = (a, z) => .19 * (1 - z * 1.9) + .018 * Math.sin(a * 9 + 1) * (1 - z * 2.6);
        m.sheet((u, v) => { const a = u * PI * 2, z = v * .3; return [Math.cos(a) * fold(a, z), Math.sin(a) * fold(a, z), z]; }, 44, 5, dress);
        m.sheet((u, v) => { const a = u * PI * 2, r = .196 + .012 * Math.sin(a * 13), z = .002 + v * .03; return [Math.cos(a) * (r + .012 - v * .01), Math.sin(a) * (r + .012 - v * .01), z]; }, 44, 1, 'linen');
        for (const s of S) {   // legs hang over the edge, arms lie in her lap
          m.tube([[.1, s * .055, .035], [.215, s * .06, .03], [.225, s * .062, -.1]], [.034, .031, .027], 'linen'); m.ball(.243, s * .062, -.115, [.045, .028, .024], 'coal|#3a2830');
          m.tube(hot ? [[.02, s * .085, .27], [.12, s * .15, .33], [.23, s * .12, .42]] : [[.02, s * .085, .27], [.09, s * .135, .16], [.17, s * .045, .11]], [.032, .029, .02], dress); m.ball(...(hot ? [.24, s * .118, .435] : [.185, s * .036, .107]), .024, 'skin', { seg: 10 });
        }
        m.lathe(0, 0, .285, [[0, .085], [.02, .062], [.035, .035]], 'linen', { seg: 16 });
        m.ball(.012, 0, .42, [.118, .114, .125], 'skin', { seg: 22 });
        for (const s of S) m.ball(.112, s * .056, .39, [.018, .024, .017], 'skin|#d58f86', { seg: 8 });
        m.ball(.11, .045, .435, [.022, .024, .027], 'coal|#17121c'); m.ball(.124, .045, .438, [.01, .012, .013], F.glow(hot ? '#ff6a78' : '#8fd4e8', .9), { seg: 8 });
        m.ball(.113, -.045, .432, [.017, .028, .031], 'coal|#17121c'); m.box(.126, -.045, .43, .008, .06, .007, 'coal', { turn: [turn('x', .7)], bevel: 0 }); m.box(.126, -.045, .43, .008, .06, .007, 'coal', { turn: [turn('x', -.7)], bevel: 0 });
        for (const s of S) m.tube([[.121, s * .045, .41], [.128, s * .05, .37], [.112, s * .053, .335]], [.007, .0085, .004], hot ? F.glow('#7db9dd', .6) : 'coal|#2a2236');
        m.ball(.127, 0, .398, [.012, .011, .01], 'skin', { seg: 8 }); m.ball(.12, 0, .362, [.008, hot ? .022 : .017, hot ? .02 : .006], 'cloth|#8d2f3e', { seg: 8 });
        m.tube([[.09, .075, .5], [.117, .06, .465], [.113, .083, .44]], .0035, 'coal');   // a crack in the glaze
        m.ball(-.018, 0, .445, [.125, .127, .122], 'hair|#6b3d2c', { seg: 20, rough: .06, smooth: true });
        for (let i = 0; i < 12; i++) { const a = PI * (.42 + i * 1.16 / 11), cx = Math.cos(a) * .125 - .012, cy = Math.sin(a) * .13; m.tube(range(5, k => [cx - k * .006 + .008 * Math.sin(k * 2 + i), cy + .009 * Math.cos(k * 2.1 + i), .47 - k * (.042 + (i * 5 % 4) * .004)]), [.02, .024, .022, .021, .009], 'hair', { seg: 6 }); }
        for (const s of S) { m.sheet((u, v) => [-.02 + .03 * v, s * (.015 + u * .085), .555 + (v - .5) * (.03 + .07 * u) + .012 * Math.sin(u * 5)], 5, 3, n === 3 ? 'cloth|#c79a58' : 'cloth'); } m.ball(-.01, 0, .555, .02, n === 3 ? 'cloth|#c79a58' : 'cloth', { seg: 8 });
      });
      if (n > 1) for (const s of S) { m.box(s * .2, -.13 * s, .25, .05, .05, .04, met); m.gem(s * .2, -.13 * s, .325, .026, '#a184dd'); }
      if (n === 3 && !B) { m.candle(-.19, .05, .25, .11); m.candle(-.15, .14, .25, .07); m.candle(.05, -.2, .25, .09); }
      if (n === 3 && B) { m.ring(-.05, -.05, .93, .15, .014, met, { seg: 26 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.rod([-.05 + Math.cos(a) * .15, -.05 + Math.sin(a) * .15, .93], [-.05 + Math.cos(a) * .15, -.05 + Math.sin(a) * .15, .84 - (i % 2) * .04], .003, 'linen'); m.ball(-.05 + Math.cos(a) * .15, -.05 + Math.sin(a) * .15, .82 - (i % 2) * .04, .02, i % 2 ? F.glow('#9ad8ef', .5) : 'brass', { seg: 8 }); } m.tube([[-.17, -.17, .25], [-.2, -.2, .7], [-.13, -.13, .97]], .012, met); }
    };

    // Mroźny oddech: a stone face in the wall, its beard and mouth furred with frost. Model space: along, out, up (0 = middle).
    M.frostbreath = (m, n, B, hot) => {
      const met = trim(n, B), st = 'slate|#6b7489';
      m.box(0, .02, -.4, .66, .055, .8, 'basalt', { rough: .02 }); for (const s of S) { m.box(s * .3, .05, -.39, .09, .05, .77, st, { rough: .02 }); m.box(s * .3, .055, .335, .12, .075, .07, n > 1 ? met : st); m.box(s * .3, .055, -.41, .12, .075, .07, n > 1 ? met : st); }
      m.box(0, .05, .33, .56, .06, .065, st); m.box(0, .05, -.4, .56, .06, .06, st);
      m.ball(0, .045, .02, [.225, .12, .275], st, { seg: 22, rough: .07 });
      for (const s of S) {
        m.ball(s * .09, .135, .105, [.052, .02, .036], 'coal|#141a28', { seg: 12 }); m.ball(s * .09, .15, .103, [.02, .012, .017], F.glow(hot ? '#e8fbff' : '#74c7ea', .95), { seg: 8 });
        m.tube([[s * .02, .16, .125], [s * .09, .16, .175], [s * .175, .115, .15]], [.026, .032, .02], st, { rough: .15 }); m.ball(s * .13, .115, .0, [.066, .05, .055], st, { rough: .1 });
        m.tube([[s * .11, .1, .27], [s * .2, .13, .33], [s * .27, .1, .29], [s * .27, .11, .2]], [.042, .034, .026, .006], 'bone');
      }
      m.lathe(0, .13, .0, [[0, .05], [.05, .04], [.13, .02]], st, { seg: 8, turn: [turn('x', -.25)] });
      m.ball(0, .125, -.095, [hot ? .1 : .085, .035, hot ? .078 : .05], 'coal|#0d1320', { seg: 16 }); if (hot) m.ball(0, .14, -.095, [.055, .022, .045], F.glow('#bff0ff', .9), { seg: 12 });
      m.ring(0, .14, -.095, hot ? .1 : .088, .021, 'ice', { turn: [turn('x', PI / 2)], seg: 20, rough: .3 });
      for (let i = 0; i < 11; i++) { const u = -.15 + i * .03, l = .1 + (i * 37 % 5) * .023 + (.15 - Math.abs(u)) * .55; m.lathe(u, .115 + .035 * Math.cos(u * 9), -.155 - Math.abs(u) * -.15, [[-l, .001], [-l * .5, .012], [0, .021]], 'ice', { seg: 6, dent: .25 }); }
      for (const [u, z, r] of [[-.3, .3, .05], [.27, .37, .06], [-.21, -.33, .055], [.3, -.28, .05], [.06, .38, .045], [-.09, .28, .035]]) m.ball(u, .085, z, [r, r * .62, r * .55], 'ice|#c9e6ef', { seg: 9, rough: .3 });
      if (n > 1) { m.ring(0, .115, .02, .262, .015, met, { turn: [turn('x', PI / 2)], seg: 26, flat: .93 }); }
      if (n === 3 && !B) for (let i = 0; i < 5; i++) m.lathe(-.2 + i * .1, .09, .37, [[0, .028], [.05, .024], [i === 2 ? .23 : .15 - (i % 2) * .03, .001]], 'ice', { seg: 6, facet: true });
      if (n === 3 && B) { for (const s of S) { m.lathe(s * .3, .11, -.05, [[-.12, .02], [-.09, .046], [.07, .046], [.1, .02]], met, { seg: 12 }); m.gem(s * .3, .165, -.06, .034, '#7fd9f5'); m.tube([[s * .3, .11, -.16], [s * .22, .14, -.23], [s * .1, .15, -.12]], .014, met); } m.box(0, .1, .37, .24, .09, .06, met); m.gem(0, .15, .4, .036, '#7fd9f5'); }
    };

    // Słój piorunów: a big glass jar in a copper cradle, a coil, a knob on top and lightning asleep inside. q: 0..3 charge
    M.stormjar = (m, n, B, q) => {
      const met = trim(n, B), cop = n === 3 ? B ? 'cobalt' : 'brass' : 'copper';
      m.cyl(0, 0, 0, .29, .055, 'dark', { seg: 22, dent: .015 }); m.cyl(0, 0, .055, .25, .035, 'black', { seg: 22 }); m.rivets(range(8, i => [Math.cos(i * PI / 4) * .27, Math.sin(i * PI / 4) * .27, .058]), .014, cop);
      const prof = [[.09, .15], [.12, .195], [.2, .215], [.43, .215], [.53, .175], [.58, .11], [.62, .1]];
      m.lathe(0, 0, 0, prof, q ? F.glow(['', '#33587d', '#3f76a8', '#62a9dc'][q], .55) : 'glass|#47687c', { seg: 24 });
      m.lathe(0, 0, 0, [[.09, .152], [.12, .197], [.2, .2175], [.285, .2175]], 'brass|#a88a62', { seg: 24, open: true });   // foil round the foot of the jar
      for (let k = 0; k < 2 + q; k++) { const a = -.5 + k * .62 + PI / 4 - .3; m.tube(range(7, i => { const z = .31 + i * .037, r = .226 - Math.max(0, z - .43) * .38, w = a + (i % 2 ? .12 : -.09) + (k * 7 + i * 3) % 5 * .03; return [Math.cos(w) * r, Math.sin(w) * r, z]; }), [.004, .008, .006, .008, .006, .006, .003], F.glow(q ? '#dcf5ff' : '#79b8dc', .95), { seg: 5 }); }
      m.cyl(0, 0, .61, .115, .035, 'black', { seg: 18 }); m.cyl(0, 0, .645, .085, .05, 'oak', { seg: 16, dent: .04 }); m.cyl(0, 0, .69, .022, .13, cop, { seg: 10 }); m.ball(0, 0, .86, .062, cop, { seg: 16 });
      m.tube(range(34, i => { const a = i * .56; return [Math.cos(a) * .036, Math.sin(a) * .036, .7 + i * .0031]; }), .0075, 'copper', { seg: 5 });
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4 + .78, c = Math.cos(a), s = Math.sin(a); m.tube([[c * .25, s * .25, .08], [c * .262, s * .262, .3], [c * .24, s * .24, .5], [c * .13, s * .13, .635]], .017, cop); m.ball(c * .264, s * .264, .3, .027, cop, { seg: 10 }); }
      m.ring(0, 0, .3, .243, .012, cop, { seg: 26 }); m.ring(0, 0, .5, .222, .011, cop, { seg: 26 });
      if (n > 1) { m.ring(0, 0, .4, .248, .016, met, { seg: 26 }); for (const s of S) { m.box(s * .3, 0, .0, .07, .11, .11, met); m.gem(s * .3, 0, .17, .034, '#83d3f3'); } }
      if (n === 3 && !B) for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3, c = Math.cos(a), s = Math.sin(a); m.tube([[c * .06, s * .06, .85], [c * .16, s * .16, .9], [c * .2, s * .2, 1.02]], [.018, .015, .009], met); m.ball(c * .2, s * .2, 1.045, .032, met, { seg: 10 }); }
      if (n === 3 && B) { m.ring(0, 0, .97, .12, .017, met, { seg: 22, turn: [turn('x', PI / 2), turn('y', PI / 4)] }); m.gem(0, 0, .97, .05, '#9be4ff'); for (const s of S) m.ring(s * .13, -s * .13, .1, .07, .012, met, { turn: [turn('y', 1.2)] }); }
    };

    // Cofająca posadzka: three iron rollers under slats, a ratchet at the side; the arrowheads show where it throws you.
    M.pushfloor = (m, n, B, q) => {
      const met = trim(n, B);
      m.box(0, 0, 0, .9, .9, .035, 'basalt', { rough: .012 });
      for (const s of S) { m.box(s * .415, 0, .03, .07, .9, .07, n > 1 ? met : 'dark', { rough: .012 }); m.box(0, s * .425, .03, .76, .05, .05, 'black'); }
      for (let i = 0; i < 9; i++) { const y = -.36 + ((i + q / 4) % 9) * .09; m.box(0, y, .055, .74, .078, .03, i % 3 === 1 ? 'oak|#8a6846' : 'oak|#77563b', { seed: 40 + i, rough: .012, turn: [turn('x', .06)] }); for (const s of S) m.ball(s * .33, y, .088, .012, 'steel', { seg: 7 }); }
      for (const [k, c] of [[0, .13], [1, -.13]]) {   // hammered chevrons
        for (const s of S) m.box(s * .095, c - .045, .088, .23, .055, .017, n === 3 ? met : 'brass|#b98a4e', { turn: [turn('z', s * .62)], bevel: .006 });
      }
      for (const s of S) { m.lathe(s * .42, .27, .105, [[0, .075], [.02, .08], [.035, .065]], 'black', { seg: 14 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + q * .2; m.box(s * .42 + Math.cos(a) * .083, .27 + Math.sin(a) * .083, .108, .034, .03, .02, 'steel', { turn: [turn('z', a)], bevel: .004 }); } m.cyl(s * .42, .27, .135, .026, .03, 'brass', { seg: 10 }); m.tube([[s * .42, .15, .12], [s * .42, .03, .14], [s * .42, -.1, .12]], .016, 'steel'); m.ball(s * .42, -.1, .125, .03, 'black', { seg: 10 }); }
      m.debris([[-.33, .4, .025], [.27, -.41, .03], [-.4, -.37, .02]]);
      if (n > 1) for (const a of S) for (const b of S) { m.box(a * .415, b * .405, .09, .1, .1, .05, met); m.ball(a * .415, b * .405, .145, .03, met, { seg: 10 }); }
      if (n === 3 && !B) for (let i = 0; i < 6; i++) m.lathe(-.3 + i * .12, -.425, .07, [[0, .034], [.03, .03], [.17, .001]], met, { seg: 8 });
      if (n === 3 && B) for (const s of S) { for (let i = 0; i < 5; i++) m.ring(s * .33, -.3 + i * .15, .125, .06, .013, met, { turn: [turn('y', PI / 2)], seg: 16 }); m.rod([s * .33, -.37, .13], [s * .33, .37, .13], .014, 'steel'); }
    };

    // Głaz: a hewn mouth in the wall and the boulder that waits in it. Model space as on frostbreath. gone: rolled out
    M.boulder = (m, n, B, gone) => {
      const met = trim(n, B);
      m.ball(0, -.005, -.03, [.36, .03, .4], 'coal|#15121a', { seg: 20 });
      for (let i = 0; i < 11; i++) { const a = -.35 + i * (PI + .7) / 10, r = .4; m.box(Math.cos(a) * r, .045, Math.sin(a) * r - .06, .15, .085, .115, 'stone|#6c6875', { rough: .035, bevel: .02, turn: [turn('y', -a + PI / 2 + (i * 13 % 5 - 2) * .05)] }); }
      if (!gone) M.rollrock(m, n, B, 0, true);
      m.box(0, .11, -.47, .62, .18, .07, 'dark', { rough: .014 }); m.box(0, .17, -.405, .5, .04, .035, 'oak', { rough: .012 });
      for (const s of S) { m.box(s * .33, .1, -.49, .085, .16, .21, 'dark', { rough: .012 }); m.tube([[s * .31, .16, -.3], [s * .3, .2, -.1], [s * .36, .1, .2]], .016, 'rope', { rough: .2 }); m.ball(s * .33, .15, -.25, .032, 'rope', { seg: 9, rough: .15 }); }
      m.moss([[-.34, .1, -.19], [.27, .09, .27], [-.17, .085, .36], [.39, .1, -.09]], .055); m.debris([[-.2, .21, .035], [.23, .23, .03]].map(p => p)); 
      if (n > 1) { for (const s of S) { m.box(s * .33, .1, -.36, .115, .19, .055, met); m.rivets([[s * .33, .2, -.335]], .02, met); } m.box(0, .195, -.45, .3, .03, .055, met); }
      if (n === 3 && !B) for (const s of S) for (const z of [.05, .28]) m.lathe(s * (.43 - z * .25), .08, z, [[0, .045], [.03, .04], [.19, .001]], met, { seg: 8, turn: [turn('x', -PI / 2 + .3)] });
      if (n === 3 && B) { m.chain([-.36, .14, .28], [.36, .14, .28], 9, .06, met, .16); for (const s of S) m.ring(s * .38, .12, .3, .055, .017, met, { turn: [turn('x', PI / 2)] }); }
    };
    // The boulder itself, a sphere about its own middle; q turns it on (8 steps a round). In the wall it sits a little out.
    M.rollrock = (m, n, B, q, inWall) => m.group(inWall ? [move(0, .05, -.06)] : [move(0, 0, .3), turn('x', -q * PI / 4)], () => {
      const met = trim(n, B); m.ball(0, 0, 0, .295, 'sand|#8a7f7c', { seg: 20, rough: .1, seed: 5 });
      for (const [a, b] of [[.4, 1.1], [1.9, .8], [3.4, 1.4], [5, 1], [2.6, 2.2], [.9, 2.3]]) m.ball(Math.cos(a) * Math.sin(b) * .27, Math.sin(a) * Math.sin(b) * .27, Math.cos(b) * .27, [.08, .07, .065], 'sand|#77706f', { seg: 9, rough: .28 });
      m.moss([[.1, .2, .17], [-.17, .12, .18], [.02, -.22, .16]], .07);
      if (n > 1) m.ring(0, 0, 0, .297, .021, met, { turn: [turn('y', PI / 2)], seg: 26 });
      if (n === 3 && !B) for (const [a, b] of [[1.57, 1.57], [1.2, .7], [2.1, .9], [1, 2.3], [2.2, 2.2], [4.7, 1.57], [4.3, .8], [0, 1.57], [3.14, 1.4]]) m.group([turn('z', a), turn('y', b)], () => m.lathe(0, 0, .27, [[0, .05], [.04, .042], [.15, .001]], met, { seg: 8 }));
      if (n === 3 && B) m.ring(0, 0, 0, .3, .021, met, { seg: 26 });
    });

    // Chwiejna sterta: a leaning tower of junk held by one rope. fallen: it lies all over the tile
    M.junkheap = (m, n, B, fallen) => {
      const met = trim(n, B);
      if (fallen) {
        m.box(-.15, .1, 0, .36, .3, .2, 'dark', { turn: [turn('z', .5), turn('x', .25)], rough: .015 }); m.box(.2, -.16, .02, .3, .28, .05, 'oak', { turn: [turn('z', -.4), turn('y', .3)] });
        m.cyl(.22, .22, .11, .12, .28, 'oak', { turn: [turn('x', PI / 2), turn('z', .4)], seg: 14 }); m.lathe(-.27, -.22, .02, [[0, .08], [.04, .14], [.14, .15]], 'copper', { turn: [turn('x', .8)], open: true, dent: .1 }); m.ring(.02, .33, .05, .15, .02, 'black', { turn: [turn('x', .3)] });
        m.rod([-.35, .3, .03], [.12, -.02, .17], .02, 'pale'); m.rod([.05, -.37, .02], [.4, .05, .04], .017, 'pale'); m.debris([[.37, .02, .04], [-.4, .04, .04], [-.02, -.33, .05], [.1, .4, .04]], 'oak');
      } else {
        m.box(0, 0, 0, .5, .44, .23, 'dark|#6d4a33', { rough: .02 }); for (const s of S) { m.box(s * .19, .0, .005, .065, .465, .24, 'oak', { rough: .012 }); } m.box(0, .225, .09, .5, .02, .05, 'oak'); m.box(.255, 0, .09, .02, .44, .05, 'oak');
        m.cyl(-.09, .05, .24, .14, .2, 'oak', { seg: 16, dent: .04 }); for (const z of [.27, .38]) m.ring(-.09, .05, z, .142, .011, 'black', { seg: 18 });
        m.box(.13, -.05, .24, .17, .23, .15, 'rot', { turn: [turn('z', .3)], rough: .02 }); m.box(.12, -.06, .39, .2, .15, .035, 'cloth|#7a3b35', { turn: [turn('z', .5)] }); m.box(.125, -.055, .426, .18, .14, .035, 'blue', { turn: [turn('z', .1)] });
        m.group([move(.02, .0, .455), turn('z', .4), turn('x', -.14)], () => {   // a chair standing on the barrel
          m.box(0, 0, .16, .24, .23, .03, 'oak'); for (const a of S) for (const b of S) m.box(a * .095, b * .09, 0, .032, .032, .165, 'dark'); for (const a of S) m.box(a * .1, -.098, .19, .03, .03, .25, 'dark'); m.box(0, -.1, .39, .23, .022, .06, 'oak'); m.box(0, -.1, .29, .21, .018, .03, 'oak');
        });
        m.lathe(.02, .035, .655, [[0, .06], [.02, .1], [.09, .115], [.1, .125]], 'copper', { seg: 18, dent: .07, turn: [turn('x', .16)] }); m.ring(.13, .1, .745, .05, .01, 'copper', { turn: [turn('y', 1.2)] });
        m.ring(-.2, .18, .2, .15, .017, 'black', { turn: [turn('x', 1.25), turn('y', .3)], seg: 20 }); for (let i = 0; i < 3; i++) m.group([move(-.2, .18, .2), turn('x', 1.25), turn('y', .3), turn('z', i * 1.05)], () => m.rod([-.145, 0, 0], [.145, 0, 0], .009, 'dark'));
        m.tube([[.24, .2, 0], [.13, .16, .3], [.09, .12, .6], [.02, .08, .72]], .011, 'rope', { rough: .25 }); m.rod([.27, -.24, .01], [.18, -.13, .72], .019, 'pale'); m.box(.177, -.128, .7, .15, .03, .07, 'iron', { turn: [turn('z', .5)] });
        m.debris([[-.33, -.12, .035], [.35, .11, .035], [.1, .34, .03], [-.34, .33, .03]], 'oak');
      }
      if (n > 1) { m.box(-.0, fallen ? -.3 : .235, .16, .3, .02, .05, met, fallen ? { turn: [turn('z', .4)] } : {}); m.rivets([[-.11, .25, .185], [.11, .25, .185]], .014, met); if (!fallen) { m.ring(-.09, .05, .325, .147, .016, met, { seg: 20 }); } }
      if (n === 3 && !B) for (const [x, y, z, a] of [[-.24, .2, .2, .9], [.24, .1, .22, .9], [.0, .21, .5, 1.1], [.15, .02, .6, .7]]) m.lathe(x, y, fallen ? .1 : z, [[0, .036], [.03, .03], [.17, .001]], met, { seg: 7, turn: [turn('z', .785), turn('y', a)] });
      if (n === 3 && B) { m.chain([-.25, .24, fallen ? .06 : .52], [.26, .24, fallen ? .05 : .3], 8, .055, met, .05); m.chain([.26, .23, fallen ? .05 : .3], [.26, -.2, fallen ? .06 : .44], 6, .055, met, .04); }
    };

    // Ciężki kufer: twice the size of a common chest, iron-bound, two rings to lift and two locks. open: 0, 1
    M.heavychest = (m, open) => {
      const w = .8, d = .5, h = .3;
      for (const a of S) for (const b of S) m.ball(a * .33, b * .19, .035, [.055, .055, .045], 'brass', { seg: 10 });
      for (let i = 0; i < 3; i++) { m.box(0, 0, .05 + i * .083, w - .01, d - .01, .08, i === 1 ? 'dark|#5f3d2a' : 'dark|#69442e', { seed: 60 + i, rough: .012 }); }
      if (open) { m.box(0, 0, .285, w - .1, d - .1, .02, 'coal'); for (let i = 0; i < 22; i++) m.cyl((hash(i) - .5) * .56, (hash(i + 40) - .5) * .3, .295 + hash(i + 80) * .045, .045, .016, 'gold', { seg: 10, turn: [turn('x', hash(i + 9) * .8 - .4), turn('y', hash(i + 19) * .8 - .4)] }); m.ball(.16, .05, .36, .05, F.glow('#d64a5a', .4), { seg: 7, rough: .1 }); m.lathe(-.17, .02, .32, [[0, .05], [.02, .02], [.08, .02], [.12, .06], [.18, .065]], 'gold', { seg: 14, turn: [turn('y', .5)] }); }
      const lid = () => {
        const n = 9, r = d / 2, at = (k, R) => [Math.cos(PI * k / n) * R, Math.sin(PI * k / n) * R * .62];
        for (let k = 0; k < n; k++) { const a = at(k, r), b = at(k + 1, r), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1]); m.box(0, mid[0] * .95, mid[1] * .95 - .012, w - .02, len + .012, .024, k % 2 ? 'dark|#6d4830' : 'dark|#5f3e2b', { seed: 70 + k, rough: .006, turn: [turn('x', Math.atan2(b[1] - a[1], b[0] - a[0]))] }); }
        for (const s of S) { m.plate(range(n + 1, k => at(k, r * .96)), .03, 'dark', { seed: 81 }); }
        for (const x of [-.385, -.14, .14, .385]) for (let k = 0; k < n; k++) { const a = at(k, r + .016), b = at(k + 1, r + .016), len = Math.hypot(b[0] - a[0], b[1] - a[1]); m.box(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .014, .062, len + .01, .028, 'iron', { seed: 90, turn: [turn('x', Math.atan2(b[1] - a[1], b[0] - a[0]))] }); if (k % 2) m.ball(x, (a[0] + b[0]) / 2 * 1.06, (a[1] + b[1]) / 2 * 1.06, .013, 'brass', { seg: 8 }); }
        for (const s of S) m.group([move(s * .39, 0, 0), turn('z', PI / 2)], () => m.plate(range(n + 1, k => at(k, r * .985)), .022, 'dark'));
      };
      if (open) m.group([move(0, -.235, .3), turn('x', 1.05), move(0, .235, 0)], lid); else { m.box(0, 0, .295, w + .02, d + .02, .022, 'iron'); m.group([move(0, 0, .315)], lid); }
      for (const x of [-.385, -.14, .14, .385]) { m.box(x, d / 2, .045, .062, .024, h - .05, 'iron', { seed: 91 }); m.rivets([[x, d / 2 + .013, .08], [x, d / 2 + .013, .25]], .014, 'brass'); }
      for (const y of [-.2, .2]) m.box(w / 2, y, .045, .024, .062, h - .05, 'iron', { seed: 92 });
      for (const s of S) { m.box(s * .262, d / 2 + .012, .15, .13, .04, .14, 'brass'); m.ball(s * .262, d / 2 + .034, .225, [.016, .006, .016], 'coal', { seg: 8 }); m.box(s * .262, d / 2 + .032, .175, .012, .006, .04, 'coal', { bevel: 0 }); }
      m.box(w / 2 + .015, 0, .17, .03, .14, .04, 'black'); m.ring(w / 2 + .035, 0, .13, .06, .014, 'steel', { turn: [turn('y', PI / 2)], seg: 18 });
      m.ring(0, d / 2 + .03, .14, .06, .014, 'steel', { turn: [turn('x', PI / 2)], seg: 18 }); m.box(0, d / 2 + .012, .17, .13, .03, .04, 'black');
    };
    const hash = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

    // Krzywy drogowskaz: too many boards, and no two of them agree.
    M.signpost = (m, n) => {
      const met = trim(n, false);
      m.ball(0, 0, .0, [.2, .19, .07], 'soil', { rough: .2, seg: 16 }); m.debris([[.16, .09, .06], [-.13, .13, .055], [.05, .19, .045], [-.17, -.08, .05], [.12, -.14, .05]]); if (n > 1) m.cyl(0, 0, 0, .17, .1, 'stone', { seg: 9, dent: .1 });
      m.group([turn('y', .05), turn('x', -.06)], () => {
        m.tube([[0, 0, -.02], [.012, .005, .4], [-.008, 0, .82], [.008, .01, 1.13]], [.05, .044, .042, .036], 'dark|#6a4a34', { seg: 9, rough: .12, ax: 2 }); m.lathe(.008, .01, 1.12, [[0, .042], [.03, .036], [.1, .002]], 'dark|#6a4a34', { seg: 9 });
        const arrow = (z, a, l, tilt, c, k) => m.group([move(0, 0, z), turn('z', a), turn('y', tilt), move(0, Math.abs(a) > 1.6 ? -.055 : .055, 0)], () => { m.plate([[-.13, -.06], [l - .09, -.065], [l, .002], [l - .09, .062], [-.12, .055], [-.095, .0]], .032, c); for (let i = 0; i < 4; i++) for (const s of S) m.box(-.03 + i * (l - .13) / 4, s * .018, -.018 + (i * k % 3) * .012, .035, .006, .012 + (i + k) % 3 * .012, 'coal|#2b1c1c', { bevel: 0, rough: .006 }); m.rivets([[0, .02, .035], [0, .02, -.035]], .012, 'steel'); });
        arrow(.98, -.45, .38, .1, 'oak|#94693f', 1); arrow(.82, 2.6, .36, -.14, 'oak|#7b5839', 2); arrow(.65, -1.1, .34, .22, 'rot|#79614a', 3); arrow(.47, 1.95, .32, -.09, 'oak|#8b613d', 5);
        if (n > 1) { m.lathe(0, 0, .55, [[0, .055], [.035, .055]], met, { seg: 12 }); m.lathe(0, 0, .9, [[0, .055], [.035, .055]], met, { seg: 12 }); arrow(1.09, 2.2, .28, .3, 'oak|#a5764a', 4); }
        if (n === 3) { m.tube([[0, 0, 1.12], [.1, .1, 1.2], [.19, .19, 1.15]], .013, met); m.rod([.19, .19, 1.15], [.19, .19, 1.09], .004, 'black'); m.lathe(.19, .19, .93, [[0, .045], [.02, .055]], met, { seg: 8 }); m.lathe(.19, .19, .95, [[0, .042], [.09, .042]], F.glow('#ffbe62', .85), { seg: 8 }); m.lathe(.19, .19, 1.04, [[0, .058], [.02, .05], [.055, .01]], met, { seg: 8 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; m.rod([.19 + Math.cos(a) * .046, .19 + Math.sin(a) * .046, .95], [.19 + Math.cos(a) * .046, .19 + Math.sin(a) * .046, 1.045], .006, met); } }
      });
    };

    // Nagrobek: a leaning, moss-grown stone over a mound, candles in front. named: a hero lies here (the inscription glows)
    M.gravestone = (m, n, named) => {
      const met = trim(n, false), st = 'stone|#6f7180';
      m.ball(.03, .1, .0, [.27, .33, .085], 'soil', { seg: 20, rough: .16 }); for (const s of S) m.box(s * .3, .1, 0, .055, .56, .06, 'slate', { rough: .025 }); m.box(0, .4, 0, .6, .055, .06, 'slate', { rough: .025 });
      m.box(0, -.23, 0, .58, .22, .09, st, { rough: .02, bevel: .02 });
      m.group([move(0, -.235, .08), turn('x', .07), turn('y', -.04)], () => {
        const arch = (r, h) => [[-r, 0], [r, 0], [r, h], ...range(9, i => { const a = i * PI / 8; return [Math.cos(a) * r, h + Math.sin(a) * r * .95]; }).slice(1, 8), [-r, h]];
        m.plate(arch(.225, .47), .12, st); m.plate(arch(.18, .45).map(p => [p[0], p[1] + .035]), .135, 'stone|#7f8190'); m.plate([[-.1, .655], [-.055, .61], [-.02, .625], [.03, .55], [.06, .53], [.025, .52], [-.02, .59], [-.06, .575]], .137, 'coal|#383745');
        const g = named ? F.glow('#8fe0c8', .75) : 'coal|#2c2b38'; m.box(0, .07, .42, .02, .012, .16, g, { bevel: 0 }); m.box(0, .07, .515, .1, .012, .02, g, { bevel: 0 }); for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) m.box(-.095 + k * .062 + i * .03, .07, .31 - i * .055, .042 - (k * 3 + i) % 3 * .008, .01, .015, g, { bevel: 0 });
        m.moss([[-.19, .06, .06], [.18, .06, .1], [-.2, .04, .4], [.1, .02, .69], [-.05, .05, .685]], .05);
      });
      m.moss([[-.26, -.13, .1], [.25, -.12, .09], [.1, .3, .07], [-.29, .33, .06]], .055); m.candle(.2, .3, .05, .09); m.candle(-.17, .31, .045, .06);
      for (let i = 0; i < 9; i++) { const x = -.24 + i * .06, y = -.08 + (i * 7 % 5) * .08; m.tube([[x, y, .04], [x + .012, y + .01, .11], [x + .03 * (i % 2 ? 1 : -1), y + .02, .15 + (i % 3) * .015]], [.008, .006, .001], i % 2 ? 'soil|#6d8550' : 'soil|#50683f', { seg: 4 }); }
      if (n > 1) { for (const s of S) { m.box(s * .285, -.23, .08, .07, .2, .33, st, { rough: .02 }); m.box(s * .285, -.23, .41, .095, .23, .045, met); } }
      if (n === 3) { for (const s of S) { m.skull(s * .285, -.2, .45, .062, PI / 2 - s * .2); m.rod([s * .3, .4, .05], [s * .3, .4, .3], .013, met); m.lathe(s * .3, .4, .29, [[0, .02], [.03, .026], [.08, .001]], met, { seg: 7 }); } m.chain([-.3, .4, .25], [.3, .4, .25], 9, .042, met, .08); }
    };

    // Złamany sztandar: the order's banner, its pole snapped, the cloth slashed and singed.
    M.brokenbanner = (m, n) => {
      const met = trim(n, false), c = n === 3 ? 'cloth|#99303c' : 'cloth|#7f3440';
      for (let i = 0; i < 7; i++) { const a = i * .9; m.ball(Math.cos(a) * .15, Math.sin(a) * .13, .04, [.09, .08, .065], 'stone', { rough: .25, seg: 9 }); } m.ball(0, 0, .09, [.1, .1, .07], 'stone', { rough: .25, seg: 9 });
      m.group([turn('y', -.07), turn('x', -.05)], () => {
        m.tube([[0, 0, .05], [.005, 0, .5], [0, 0, .98]], [.027, .025, .023], 'dark', { ax: 2 }); for (let i = 0; i < 5; i++) m.tube([[Math.cos(i * 1.3) * .013, Math.sin(i * 1.3) * .013, .96], [Math.cos(i * 1.3) * .02, Math.sin(i * 1.3) * .02, 1.03 + (i * 3 % 4) * .02]], [.011, .001], 'pale', { seg: 5 });
        m.group([move(0, 0, .985), turn('z', -.75), turn('y', 1.05)], () => { m.tube([[0, 0, .02], [0, 0, .3]], .022, 'dark', { ax: 2 }); m.lathe(0, 0, .3, [[0, .03], [.02, .036], [.05, .02], [.14, .001]], n > 1 ? met : 'iron', { seg: 8 }); });
        m.rod([-.05, .04, .9], [.36, -.33, .83], .016, 'dark'); for (const e of [[-.05, .04, .9], [.36, -.33, .83]]) m.ball(...e, .026, n > 1 ? met : 'iron', { seg: 10 });
        const X = (u, v) => { const r = .36 * u, sway = Math.sin(v * 5 + u * 4) * .035 * v + Math.sin(u * 13) * .014; return [-.02 + r + sway, .02 - r * .9 + sway * .9 + .03, .885 - .06 * u - v * (.6 + .08 * Math.sin(u * 17) + (u > .45 && u < .56 ? -.17 : 0))]; };
        const rent = (u, v) => Math.abs(u - .3 - v * .12) < .025 && v > .52 || Math.hypot((u - .74) * 1.2, v - .66) < .085 || v > .93 && (Math.floor(u * 18) * 7 % 3 === 0);
        m.sheet(X, 34, 26, c, { hole: rent }); m.sheet((u, v) => { const p = X(.04 + u * .92, .02 + v * .045); return [p[0] + .006, p[1] + .006, p[2]]; }, 20, 1, 'brass|#b98f52');
        const sig = n === 3 ? 'linen|#e0c68a' : 'linen'; m.sheet((u, v) => { const p = X(.46 + u * .09, .14 + v * .44); return [p[0] + .007, p[1] + .007, p[2]]; }, 2, 12, sig, { hole: (u, v) => rent(.46 + u * .09, .14 + v * .44) }); m.sheet((u, v) => { const p = X(.3 + u * .42, .25 + v * .09); return [p[0] + .007, p[1] + .007, p[2]]; }, 12, 2, sig, { hole: (u, v) => rent(.3 + u * .42, .25 + v * .09) });
      });
      m.group([move(.17, .2, .03), turn('z', .3)], () => { m.plate([[-.1, .06], [.0, .1], [.1, .06], [.08, -.06], [0, -.13], [-.08, -.06]], .03, 'steel|#8e99a6'); });
      if (n > 1) { m.ring(0, 0, .14, .06, .015, met); m.ring(0, 0, .3, .034, .01, met); } if (n === 3) { m.skull(-.13, .19, .06, .08, 1.2); m.candle(.27, .06, 0, .1); m.candle(.06, .29, 0, .07); }
    };

    // Zatarte ślady: a patch of raked mud with prints that lead in a ring, a birch broom left beside it.
    M.falsetracks = (m, n) => {
      const met = trim(n, false);
      m.ball(0, 0, -.005, [.43, .41, .045], 'soil|#66503e', { seg: 30, rough: .07 });
      for (let i = 0; i < 7; i++) { const a = i * .88 + .3, r = .27, x = Math.cos(a) * r, y = Math.sin(a) * r; m.group([move(x, y, .02), turn('z', a + PI / 2 + (i % 2 ? .3 : -.2))], () => { m.ball(.03, 0, .012, [.052, .03, .012], 'coal|#2c2120', { seg: 10 }); m.ball(-.045, 0, .012, [.028, .025, .012], 'coal|#2c2120', { seg: 9 }); m.ring(.0, 0, .012, .042, .008, 'soil|#7c634c', { flat: 1.9, seg: 14, rough: .4 }); }); }
      for (let i = 0; i < 6; i++) m.tube([[-.12 + i * .045, -.13, .044], [-.1 + i * .045, .02, .046], [-.13 + i * .047, .14, .043]], .006, 'soil|#48372d', { seg: 5, rough: .4 });
      m.group([move(-.24, .16, .05), turn('z', -.8)], () => { m.tube([[0, 0, .02], [.3, .02, .06], [.56, 0, .1]], [.018, .017, .015], 'pale|#8d6b48', { rough: .15 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .02 + (i % 4) * .013; m.tube([[.02, Math.cos(a) * .015, .02 + Math.sin(a) * .015], [-.13, Math.cos(a) * r, .02 + Math.sin(a) * r * .8], [-.24 - (i % 5) * .012, Math.cos(a) * r * 1.8, .02 + Math.sin(a) * r * .9]], [.006, .005, .002], i % 3 ? 'pale|#a07c4a' : 'dark', { seg: 4 }); } for (const x of [.0, -.05]) m.ring(x, 0, .02, .028, .009, 'rope', { turn: [turn('y', PI / 2)], seg: 12 }); });
      m.debris([[.36, .1, .035], [-.36, .16, .04], [.1, .38, .03], [.3, -.26, .04]]); m.moss([[-.33, .25, .02], [.37, -.12, .02], [-.05, -.38, .02]], .05);
      if (n > 1) for (const [x, y] of [[.36, .27], [-.27, .35], [.33, -.33]]) { m.rod([x, y, 0], [x, y, .2], .013, 'dark'); m.sheet((u, v) => [x + u * .1, y - u * .06, .2 - v * .08 * (1 - u) - u * .02], 3, 2, n === 3 ? 'cloth|#c79a58' : 'cloth'); }
      if (n === 3) { m.ring(0, 0, .035, .43, .013, met, { seg: 34 }); m.bone([.1, .06, .06], [-.09, .11, .06], .017); m.cyl(.03, -.03, .045, .05, .028, met, { seg: 14 }); m.cyl(.03, -.03, .071, .04, .006, 'linen', { seg: 14 }); m.rod([.0, -.05, .082], [.06, -.01, .082], .005, 'red'); }
    };

    // Zwietrzały alembik: a still gone bad: green copper, a cracked bulb, something grey dripping into a jar.
    M.stalealembic = (m, n) => {
      const met = trim(n, false), cu = 'copper|#9a7257';
      m.box(0, 0, 0, .66, .5, .05, 'dark', { rough: .014 }); for (const a of S) for (const b of S) m.box(a * .27, b * .19, -.0, .08, .08, .07, 'dark');
      m.cyl(-.13, -.03, .05, .15, .07, 'stone', { seg: 10, dent: .06 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; m.rod([-.13 + Math.cos(a) * .16, -.03 + Math.sin(a) * .16, .05], [-.13 + Math.cos(a) * .13, -.03 + Math.sin(a) * .13, .27], .013, 'black'); } m.ring(-.13, -.03, .27, .135, .014, 'black', { seg: 20 });
      m.lathe(-.13, -.03, .19, [[0, .05], [.03, .12], [.1, .165], [.18, .15], [.25, .09], [.29, .06], [.36, .055]], cu, { seg: 22, dent: .035 }); m.ring(-.13, -.03, .3, .166, .009, 'brass', { seg: 22 }); m.lathe(-.13, -.03, .54, [[0, .06], [.02, .095], [.08, .115], [.15, .085], [.19, .03]], cu, { seg: 20, dent: .03 }); m.ball(-.13, -.03, .75, .026, 'brass', { seg: 10 });
      m.tube([[-.06, .02, .65], [.05, .1, .67], [.15, .14, .57], [.19, .15, .42], [.2, .15, .34]], [.035, .028, .022, .018, .014], cu, { seg: 9 }); m.ring(-.0, .065, .665, .035, .009, 'brass', { turn: [turn('y', 1.2), turn('x', -.5)] });
      m.lathe(.2, .15, .05, [[0, .07], [.03, .095], [.11, .09], [.16, .05], [.21, .042], [.225, .055]], 'glass|#7f9a7c', { seg: 18 }); m.lathe(.2, .15, .05, [[.005, .073], [.03, .098], [.08, .096]], 'soil|#78885a', { seg: 18, open: true }); m.ball(.2, .15, .305, .011, 'soil|#a7b57a', { seg: 7 });
      m.tube([[.29, .16, .17], [.265, .19, .13], [.283, .18, .09], [.262, .2, .07]], .004, 'coal', { seg: 4 });
      m.lathe(.15, -.14, .05, [[0, .045], [.08, .045], [.1, .025], [.13, .025]], 'glass|#8d6f8f', { seg: 12 }); m.cyl(.15, -.14, .175, .024, .025, 'pale', { seg: 8 }); m.lathe(.27, -.08, .05, [[0, .035], [.05, .035], [.065, .02], [.09, .02]], 'glass|#a4824d', { seg: 12, turn: [turn('x', .0)] });
      m.box(-.02, .19, .05, .16, .1, .025, 'cloth|#5b4634', { turn: [turn('z', .3)] }); m.box(-.02, .19, .075, .145, .09, .008, 'linen', { turn: [turn('z', .3)] }); m.moss([[-.28, .16, .06], [.06, .22, .055], [-.2, .1, .35]], .035); m.debris([[.31, .2, .02], [-.3, -.2, .025]], 'coal');
      if (n > 1) { for (const s of S) { m.box(s * .32, 0, .045, .035, .5, .035, met); } m.ring(-.13, -.03, .47, .068, .014, met, { seg: 16 }); m.lathe(.05, -.18, .05, [[0, .05], [.03, .065], [.1, .06], [.14, .03], [.17, .03]], 'glass|#6f94a3', { seg: 14 }); }
      if (n === 3) { m.tube([[-.13, -.03, .75], [-.13, -.06, .87], [-.05, -.17, .85], [.05, -.18, .6], [.05, -.18, .23]], [.02, .018, .016, .014, .012], met); m.ring(-.13, -.03, .23, .16, .016, met, { seg: 22 }); m.skull(-.27, .18, .05, .06, 1); }
    };

    // Fałszywy idol: a squat, smiling thing of black stone with a bowl in its lap.
    M.falseidol = (m, n, lit) => {
      const met = trim(n, false), st = 'basalt|#645a72', eye = F.glow(lit ? '#ff7a4a' : '#a86ad8', .95);
      m.box(0, 0, 0, .62, .62, .08, 'basalt', { rough: .02, bevel: .02 }); m.box(0, 0, .08, .52, .52, .09, 'slate|#5f5a6b', { rough: .02 }); if (n > 1) for (const [x, y, w, d] of [[0, .262, .54, .02], [.262, 0, .02, .54]]) m.box(x, y, .1, w, d, .04, met);
      m.group([move(0, 0, .17), turn('z', PI / 4)], () => {
        m.ball(-.03, 0, .2, [.2, .23, .2], st, { seg: 20, rough: .06 }); for (const s of S) { m.tube([[-.02, s * .17, .07], [.17, s * .21, .08], [.21, s * .05, .06]], [.085, .08, .06], st, { rough: .06 }); m.ball(.215, s * .03, .05, [.05, .05, .035], st, { seg: 10 }); m.tube([[-.04, s * .21, .33], [.06, s * .25, .2], [.19, s * .12, .17]], [.07, .055, .045], st, { rough: .06 }); for (let k = 0; k < 3; k++) m.ball(.215, s * (.09 + k * .022), .165 + k * .012, [.03, .012, .014], st, { seg: 7 }); }
        m.lathe(.19, 0, .14, [[0, .05], [.02, .085], [.06, .115], [.065, .1], [.045, .08]], 'gold', { seg: 18, open: true }); m.cyl(.19, 0, .185, .092, .008, F.glow(lit ? '#e2573a' : '#7d2f52', .5), { seg: 18 });
        m.ball(0, 0, .5, [.17, .185, .165], st, { seg: 22, rough: .05 }); m.ball(.09, 0, .43, [.1, .14, .075], st, { seg: 14, rough: .04 });
        for (const s of S) { m.ball(.145, s * .075, .53, [.03, .045, .024], 'coal'); m.ball(.162, s * .075, .53, [.018, .03, .012], eye, { seg: 10 }); m.tube([[.14, s * .02, .565], [.165, s * .08, .585], [.12, s * .14, .56]], [.017, .021, .012], st); m.ball(.0, s * .19, .47, [.035, .025, .065], st, { seg: 10 }); m.ring(.0, s * .205, .4, .026, .008, 'gold', { turn: [turn('x', PI / 2)], seg: 12 }); m.tube([[-.02, s * .1, .63], [-.02, s * .17, .72], [.03, s * .15, .81]], [.04, .028, .004], 'bone|#b8a68b', { seg: 8 }); }
        m.ball(.17, 0, .485, [.03, .032, .035], st, { seg: 10 }); m.tube(range(7, i => { const v = (i - 3) / 3; return [.178 - Math.abs(v) * .035, v * .1, .418 + v * v * .035]; }), [.006, .012, .015, .016, .015, .012, .006], 'coal|#1a1119', { seg: 6 }); for (let i = 0; i < 6; i++) m.lathe(.183 - Math.abs(i - 2.5) * .008, (i - 2.5) * .028, .424, [[-.022, .001], [0, .009]], 'bone', { seg: 5 });
        m.gem(.155, 0, .635, .022, lit ? '#ff9a5a' : '#c78bf0');
      });
      if (n > 1) { m.candle(-.2, .22, .17, .07); m.candle(.22, -.2, .17, .09); }
      if (n === 3) { m.group([move(-.03, -.03, .67), turn('z', PI / 4)], () => { m.ring(-.05, 0, .0, .25, .018, met, { turn: [turn('y', PI / 2)], seg: 30 }); for (let i = 0; i < 9; i++) { const a = i * PI / 8; m.group([move(-.05, Math.cos(a) * .25, Math.sin(a) * .25), turn('x', a - PI / 2)], () => m.lathe(0, 0, 0, [[0, .025], [.03, .022], [i % 2 ? .1 : .15, .001]], met, { seg: 6 })); } }); m.skull(.24, .24, 0, .06, PI / 4); }
    };

    // Głodny gargulec: squats on a scorched block with a napkin round his neck. With `fed` a lit bomb sits between his teeth.
    M.gargoyle = (m, n, fed) => {
      const met = trim(n, false), st = 'slate|#6d7286', dk = 'basalt|#4a4c5e', eye = F.glow(fed ? '#ffd24a' : '#ff8a3a', .95);
      m.box(0, 0, 0, .64, .64, .09, 'basalt', { rough: .02, bevel: .02 }); m.box(0, 0, .09, .5, .5, .12, 'stone', { rough: .02 }); m.box(0, 0, .21, .58, .58, .06, 'basalt', { rough: .015, bevel: .015 });
      if (n > 1) for (const [x, y, w, d] of [[0, .252, .52, .02], [.252, 0, .02, .52]]) m.box(x, y, .125, w, d, .045, met);
      m.debris([[.26, .28, .035], [.29, .22, .022], [-.27, .27, .028]], 'stone');
      m.group([move(-.02, -.02, .27), turn('z', PI / 4)], () => {
        for (const s of S) {   // wings folded behind him, three fingers each
          const tip = [[-.2, s * .4, .62], [-.17, s * .47, .4], [-.12, s * .4, .16]], root = [-.13, s * .1, .3];
          for (const [i, q] of tip.entries()) m.tube([root, [(root[0] + q[0]) / 2 - .03, (root[1] + q[1]) / 2, (root[2] + q[2]) / 2 + .05], q], [.03, .021, i ? .008 : .012], dk, { rough: .05 });
          m.sheet((u, v) => { const k = u * 2, i = Math.min(1, Math.floor(k)), f = k - i, q = tip[i].map((c, j) => c + (tip[i + 1][j] - c) * f), sag = 1 - .22 * Math.sin(f * PI) * v; return [0, 1, 2].map(j => root[j] + (q[j] - root[j]) * v * sag); }, 12, 5, st);
          m.lathe(-.2, s * .4, .6, [[0, .016], [.07, .001]], 'bone|#b8a68b', { seg: 6 });
          // haunches, feet and the hands that hold the edge of the block
          m.ball(-.0, s * .165, .12, [.15, .085, .125], st, { seg: 16, rough: .06 }); m.tube([[.07, s * .19, .16], [.15, s * .19, .07], [.18, s * .19, .02]], [.06, .045, .04], st, { rough: .06 });
          m.tube([[-.02, s * .165, .34], [.09, s * .185, .22], [.17, s * .085, .06]], [.058, .046, .038], st, { rough: .06 });
          for (let k = 0; k < 3; k++) { m.tube([[.17, s * (.155 + k * .034), .02], [.235, s * (.15 + k * .038), .018], [.262, s * (.15 + k * .04), -.02]], [.02, .016, .004], k % 2 ? st : dk); m.tube([[.17, s * (.05 + k * .03), .04], [.22, s * (.048 + k * .032), .035], [.243, s * (.048 + k * .032), -.005]], [.017, .013, .004], st); }
        }
        m.ball(-.02, 0, .2, [.165, .165, .19], st, { seg: 20, rough: .05 }); m.ball(.06, 0, .15, [.13, .135, .13], 'stone|#868798', { seg: 18, rough: .04 });
        for (let i = 0; i < 5; i++) m.lathe(-.17 + i * .012, 0, .16 + i * .065, [[-.02, .024], [.035, .001]], dk, { seg: 5, turn: [turn('y', -1.1)] });
        // the napkin: tied behind, a red check, crumbs of soot
        m.sheet((u, v) => { const a = (u - .5) * 2.2, w = 1 - v * .72; return [.115 + .055 * Math.sin(v * 2.4) + .01 * Math.sin(u * 11) + (1 - Math.abs(a) * .3) * .03, a * .115 * w, .36 - v * .21]; }, 12, 8, n === 3 ? 'cloth|#a5353f' : 'linen|#d6cbb2');
        m.ring(-.0, 0, .355, .125, .02, n === 3 ? 'cloth|#a5353f' : 'linen|#d6cbb2', { seg: 20 });
        // the head: more mouth than anything else
        m.ball(-.0, 0, .52, [.175, .19, .15], st, { seg: 24, rough: .05 });
        m.ball(.085, 0, .555, [.13, .165, .07], st, { seg: 18, rough: .05 });
        m.tube(range(9, i => { const a = (i - 4) / 4 * 1.25; return [.03 + .165 * Math.cos(a), .185 * Math.sin(a), (fed ? .385 : .37) + .035 * Math.abs(i - 4) / 4]; }), [.026, .036, .042, .046, .048, .046, .042, .036, .026], st, { rough: .06 });
        m.ball(.075, 0, .455, [.115, .15, .075], 'coal|#1a0f16', { seg: 18 }); m.tube([[.05, 0, .405], [.15, .01, .42], [.215, .025, .395], [.225, .03, .355]], [.05, .046, .036, .012], 'cloth|#a8434f', { seg: 10 });
        for (let i = 0; i < 7; i++) { const a = (i - 3) / 3 * 1.02, c = Math.cos(a), q = Math.sin(a), big = i === 1 || i === 5; m.lathe(.035 + .165 * c, .172 * q, .515, [[big ? -.075 : -.045, .001], [0, big ? .021 : .015]], 'bone', { seg: 6 }); if (i !== 3) m.lathe(.038 + .165 * c, .178 * q, .415, [[0, big ? .015 : .018], [big ? .035 : .055, .001]], 'bone', { seg: 6 }); }
        for (const s of S) {
          m.ball(.15, s * .085, .6, [.032, .045, .034], 'coal', { seg: 12 }); m.ball(.17, s * .085, .6, [.018, .029, .021], eye, { seg: 10 }); m.ball(.187, s * .08, .602, [.006, .008, .014], 'coal', { seg: 6 });
          m.tube([[.19, s * .02, .618], [.175, s * .09, .655], [.1, s * .165, .64]], [.022, .03, .016], dk, { rough: .08 }); m.ball(.208, s * .022, .572, [.018, .014, .013], 'coal', { seg: 7 });
          m.tube([[-.01, s * .11, .64], [-.04, s * .2, .72], [-.01, s * .235, .84], [.05, s * .21, .9]], [.046, .036, .02, .003], 'bone|#a9987f', { seg: 10 }); m.ring(-.028, s * .165, .685, .042, .007, met, { turn: [turn('x', s * -.9)], seg: 12 });
          m.sheet((u, v) => [-.03 - v * .05, s * (.17 + v * .16), .56 + (u - .5) * .13 * (1 - v) + v * .06], 5, 5, st);
          if (fed) m.ball(.05, s * .175, .47, [.075, .05, .06], st, { seg: 12 });
        }
        if (fed) { m.ball(.215, 0, .462, [.1, .105, .1], 'black|#4d5470', { seg: 22 }); m.ring(.25, 0, .462, .08, .008, 'iron', { turn: [turn('y', PI / 2)], seg: 20 }); m.cyl(.255, .07, .535, .026, .028, 'steel', { seg: 10 }); m.tube([[.255, .07, .56], [.27, .11, .6], [.29, .16, .595]], [.011, .01, .008], 'rope', { seg: 6 }); m.ball(.296, .172, .6, [.026, .026, .03], F.glow('#ffe07a', 1), { seg: 8 }); for (const q of [[.03, .0, .045], [.0, .045, .02], [.02, -.03, .035]]) m.ball(.296 + q[0], .172 + q[1], .6 + q[2], .012, F.glow('#ff8a3a', 1), { seg: 6 }); }
        if (n > 1) { m.ring(0, 0, .335, .15, .017, met, { seg: 24 }); m.gem(.165, 0, .33, .02, '#ffb35c'); }
      });
      if (n > 1) { m.ball(.24, -.22, .315, [.045, .045, .043], 'black|#2f3142', { seg: 14 }); m.cyl(.24, -.22, .35, .014, .018, 'iron', { seg: 8 }); m.tube([[.24, -.22, .37], [.255, -.21, .395], [.275, -.215, .4]], .005, 'rope', { seg: 5 }); }
      if (n === 3) { m.lathe(-.24, .24, .27, [[0, .03], [.012, .07], [.02, .078], [.014, .05]], met, { seg: 18 }); m.tube([[-.27, .25, .3], [-.21, .23, .3]], [.013, .01], 'bone', { seg: 7 }); for (const x of [-.275, -.205]) m.ball(x, .24, .302, [.016, .02, .014], 'bone', { seg: 7 }); m.box(0, .252, .125, .16, .035, .06, met); m.skull(0, .275, .125, .045, PI / 2); }
    };

    return { rank: n => Math.min(3, Math.max(1, n | 0 || 1)) };
  })();
