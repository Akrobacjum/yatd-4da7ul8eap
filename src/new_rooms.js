  // 0.36.0: the looks of the four new room effects (draft, oblivion, heat, dark) and of the guardroom. They fill the same
  // tables as the older ones: a still floor, what moves on it, what hangs in the air, the walls, what stands about.
  (() => {
    const F = ydForge, M = F.makers, S = [-1, 1], PI = Math.PI, move = F.move, turn = F.turn, range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const px = (q, u, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(ydSnapX(q[0], u), ydSnapY(q[1], u), u * w, u * h); };
    // ---------- the things that stand in them: meshes with the grain and dirt of the other models ----------
    Object.assign(M, {
      dr_vane(m, v) {   // an iron weather vane on a post: a bat, chasing its own arrow; a rag on the mast
        m.debris([[.12, .05, .05], [-.1, .1, .04], [.03, -.12, .045]]); m.lathe(0, 0, 0, [[0, .13], [.05, .115], [.07, .06]], 'stone', { seg: 9, dent: .06 });
        m.tube([[0, 0, .05], [.012, 0, .4], [0, 0, .72]], [.026, .02, .013], 'black'); m.ring(0, 0, .3, .03, .01, 'brass', { seg: 10 });
        for (const a of [0, PI / 2]) { m.rod([-Math.cos(a) * .13, -Math.sin(a) * .13, .47], [Math.cos(a) * .13, Math.sin(a) * .13, .47], .008, 'iron'); for (const s of S) m.ball(s * Math.cos(a) * .135, s * Math.sin(a) * .135, .47, .017, 'brass', { seg: 8 }); }
        m.group([move(0, 0, .69), turn('z', PI / 4 + (v ? .5 : -.35))], () => {
          m.rod([-.24, 0, 0], [.23, 0, 0], .0095, 'iron'); m.plate([[.2, -.045], [.3, 0], [.2, .045]], .016, 'iron'); m.plate([[-.31, -.06], [-.2, -.02], [-.2, .02], [-.31, .06], [-.27, 0]], .014, 'iron');
          m.plate([[-.17, .1], [-.1, .15], [-.04, .12], [-.03, .17], [0, .135], [.03, .17], [.04, .12], [.1, .15], [.17, .1], [.11, .09], [.075, .05], [.04, .075], [0, .02], [-.04, .075], [-.075, .05], [-.11, .09]], .018, 'black');
          m.rod([0, 0, 0], [0, 0, .06], .01, 'iron');
        });
        m.sheet((a, b) => [.01 + a * .27, .03 * Math.sin(a * 7 + 1) * a + a * .06, .37 - b * (.1 - a * .03) - a * .055 + .012 * Math.sin(a * 9)], 14, 5, v ? 'blue|#4c7f85' : 'cloth|#8c4c49', { hole: (a, b) => a > .8 && b > .35 && b < .6 || a > .55 && b > .85 });
      },
      dr_leaves(m, v) {   // what the wind has swept together: dry leaves, a lost page, a hat somebody ran after
        const h = (i, k) => { const q = Math.sin(i * 91.7 + k * 37.3 + v * 13.1) * 4375.5; return q - Math.floor(q); };
        for (let i = 0; i < 34; i++) { const a = h(i, 1) * 6.28, r = Math.sqrt(h(i, 2)) * .25, z = .018 + (1 - r / .27) * .085 * h(i, 3), s = .036 + .022 * h(i, 4), c = ['cloth|#a2683a', 'cloth|#7f4d30', 'cloth|#b98544', 'cloth|#6d5a35'][i % 4];
          m.group([move(Math.cos(a) * r * 1.15, Math.sin(a) * r * .85, z), turn('z', h(i, 5) * 6.28), turn('x', (h(i, 6) - .5) * 1.7), turn('y', (h(i, 7) - .5) * 1.2)], () => m.sheet((x, y) => { const w = Math.sin(x * PI) * (y - .5) * 1.1; return [(x - .5) * s * 2, w * s, Math.abs(y - .5) * s * .5 + (x - .5) * (x - .5) * s * .9]; }, 5, 2, c)); }
        if (v) m.group([move(.06, .02, .105), turn('z', .5), turn('x', -.22)], () => { m.lathe(0, 0, 0, [[0, .15], [.012, .15], [.014, .09], [.07, .078], [.12, .03], [.15, .006]], 'dark|#5c4a63', { seg: 16, dent: .14 }); m.lathe(0, 0, .016, [[0, .092], [.022, .088]], 'cloth', { seg: 16 }); });
        else m.group([move(.07, .05, .12), turn('z', .35), turn('x', .4)], () => { m.sheet((x, y) => [(x - .5) * .2, (y - .5) * .26, .03 * Math.sin(x * 4 + y * 2)], 6, 6, 'linen|#cdbf9d'); for (let i = 0; i < 5; i++) m.rod([-.06, -.08 + i * .04, .034], [.05 - (i % 3) * .02, -.08 + i * .04, .026], .0035, 'coal'); });
      },
      dr_lamp(m, v) {   // a lantern the wind has thrown over and blown out
        m.group([move(-.02, .0, .085), turn('z', v ? .3 : 1.1), turn('y', PI / 2 - .12)], () => {
          m.lathe(0, 0, -.16, [[0, .085], [.02, .095], [.035, .08]], 'black', { seg: 8 }); m.lathe(0, 0, -.125, [[0, .06], [.17, .066]], 'glass|#5b7280', { seg: 12 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; m.rod([Math.cos(a) * .077, Math.sin(a) * .077, -.13], [Math.cos(a) * .077, Math.sin(a) * .077, .05], .008, 'black'); }
          m.lathe(0, 0, .045, [[0, .098], [.015, .095], [.06, .05], [.085, .03], [.1, .018]], 'black', { seg: 8 }); m.ring(0, .0, .175, .05, .008, 'iron', { seg: 14, turn: [turn('x', PI / 2 - .5)] }); m.cyl(0, 0, -.12, .026, .055, 'wax', { seg: 9 });
        });
        for (let i = 0; i < 5; i++) m.box(.12 + (i % 3) * .035, .1 - i * .05, .003, .03, .02, .006, 'glass', { turn: [turn('z', i * 1.7)], bevel: 0 });
      },
      ob_book(m, v) {   // a great book, open; its writing has slid off the pages and lies on the floor
        m.box(0, 0, 0, .37, .3, .06, 'sand', { rough: .02, turn: [turn('z', .1)] }); m.box(0, 0, .06, .3, .24, .035, 'stone', { rough: .015, turn: [turn('z', .1)] });
        m.group([move(0, 0, .1), turn('z', PI / 4 - .15)], () => {
          for (const s of S) { m.box(s * .088, 0, .005, .18, .25, .016, 'cloth|#6a5a84'); for (let k = 0; k < 4; k++) m.sheet((x, y) => [s * (.004 + x * (.165 - k * .004)), (y - .5) * (.232 - k * .003), .024 + k * .009 + .03 * Math.sin(Math.min(1, x * 1.5) * PI * .75) * (1 - x * .4)], 8, 3, 'linen|#dcd3c0'); }
          m.rod([0, -.125, .02], [0, .125, .02], .014, 'cloth|#6a5a84');
          if (v) m.sheet((x, y) => [.01 - .02 * x + .05 * x * x, (y - .5) * .22, .06 + x * .13], 7, 3, 'linen|#e6dec9');   // a page that turns by itself
          for (let i = 0; i < 2; i++) m.rod([-.13 + i * .02, .03 + i * .05, .064], [-.105 + i * .02, .03 + i * .05, .066], .004, 'coal|#83789a');
        });
        for (let i = 0; i < 11; i++) { const a = -.2 + i * .19, r = .23 + (i * 7 % 5) * .018; m.group([move(Math.cos(a) * r, Math.sin(a) * r, .006), turn('z', i * 1.3)], () => { m.rod([-.014, 0, 0], [.014, .004, 0], .0055, 'coal|#40384e'); if (i % 2) m.rod([0, 0, 0], [.006, .02, 0], .005, 'coal|#40384e'); }); }
      },
      ob_poppies(m, v) {   // poppies as pale as paper: smell one and the morning is gone
        const at = v ? [[0, 0, .43], [.11, -.03, .31], [-.1, .05, .36], [.03, .12, .24]] : [[.02, -.03, .4], [-.12, 0, .29], [.1, .08, .33]];
        m.ball(0, 0, .01, [.17, .14, .05], 'soil', { rough: .25 }); m.debris([[.14, .07, .035], [-.13, .09, .03]]);
        at.forEach(([x, y, h], i) => {
          m.tube([[x * .4, y * .4, .03], [x * .7 + .02, y * .7, h * .5], [x, y, h]], [.012, .009, .008], 'soil|#66805c');
          for (let k = 0; k < 3; k++) m.sheet((a, b) => { const q = k * 2.1 + i, r = a * .13; return [x * .4 + Math.cos(q) * r + Math.sin(q) * (b - .5) * .05 * Math.sin(a * PI), y * .4 + Math.sin(q) * r - Math.cos(q) * (b - .5) * .05 * Math.sin(a * PI), .04 + a * .09 - a * a * .07]; }, 6, 2, 'soil|#5c7655');
          m.group([move(x, y, h), turn('x', -.25 + i * .12), turn('y', .3)], () => {
            for (let k = 0; k < 5; k++) { const q = k * 1.257; m.sheet((a, b) => { const w = q + (b - .5) * 1.5, r = .018 + Math.sin(a * 1.7) * .072; return [Math.cos(w) * r, Math.sin(w) * r, a * .055 + .012 * Math.sin(b * 8 + k)]; }, 5, 5, k % 2 ? 'linen|#e2d8ea' : 'linen|#cdbfdc'); }
            m.ball(0, 0, .028, [.021, .021, .026], 'coal|#3c3246', { seg: 10 }); m.ball(0, 0, .054, [.017, .017, .006], 'soil|#9ba77c', { seg: 8 });
          });
        });
      },
      ob_mirror(m, v) {   // a standing mirror in a worn gilt frame: fog where a face should be
        m.group([turn('z', -PI / 4 + (v ? .35 : -.2))], () => {
          for (const s of S) { m.tube([[s * .19, 0, .05], [s * .2, 0, .4], [s * .17, 0, .66]], .02, 'dark'); m.tube([[s * .19, -.13, .012], [s * .19, 0, .055], [s * .19, .13, .012]], .018, 'dark'); m.ball(s * .205, 0, .4, .026, 'brass', { seg: 10 }); m.ball(s * .17, 0, .68, .025, 'brass', { seg: 10 }); }
          m.group([move(0, 0, .4), turn('x', -.14)], () => {
            const oval = (r, n) => range(n, i => [Math.cos(i / n * 2 * PI) * r * .8, Math.sin(i / n * 2 * PI) * r * 1.18]);
            m.plate(oval(.213, 26), .03, 'brass|#b39a6a'); m.group([move(0, .014, 0)], () => m.plate(oval(.182, 26), .012, F.glow('#a89ec0', .5)));
            for (let k = 0; k < 4; k++) m.group([move(-.035 + (k * 5 % 4) * .025, .0225, -.09 + k * .055)], () => m.plate(oval(.055 - k * .006, 12).map(([a, b]) => [a * 1.6, b * .5]), .004, F.glow(['#c3bad6', '#d9d2e6', '#b7adcd', '#cfc7e0'][k], .55)));
            m.ball(0, .01, .26, [.05, .022, .04], 'brass', { seg: 10 }); m.gem(0, .03, .25, .017, '#c8a8ff');
          });
        });
      },
      ht_bowl(m, v) {   // a bowl of coals on three claws
        for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; m.tube([[Math.cos(a) * .11, Math.sin(a) * .11, .22], [Math.cos(a) * .2, Math.sin(a) * .2, .12], [Math.cos(a) * .15, Math.sin(a) * .15, .015]], [.022, .02, .014], 'black'); m.ball(Math.cos(a) * .155, Math.sin(a) * .155, .015, [.035, .035, .017], 'black', { seg: 8 }); }
        m.lathe(0, 0, .15, [[0, .07], [.03, .14], [.08, .195], [.12, .212], [.14, .222], [.142, .195]], 'black', { seg: 18, dent: .03 }); m.ring(0, 0, .285, .212, .014, v ? 'copper' : 'iron', { seg: 20 });
        for (let i = 0; i < 24; i++) { const a = i * 2.4, r = Math.sqrt(i / 24) * .175; m.ball(Math.cos(a) * r, Math.sin(a) * r, .285 + (1 - r / .18) * .05, [.04, .036, .03], i % 3 ? 'coal' : F.glow(i % 2 ? '#ff8a3c' : '#ffc35c', .92), { seg: 7, rough: .22 }); }
      },
      ht_rock(m, v) {   // a split boulder, still molten inside
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + v * .6, r = .11, h = .16 + (i * 5 % 4) * .055; m.group([move(Math.cos(a) * r, Math.sin(a) * r, 0), turn('z', a), turn('y', .16)], () => m.lathe(0, 0, 0, [[0, .092], [h * .5, .085], [h * .86, .055], [h, .012]], 'basalt', { seg: 6, facet: true, dent: .12 })); }
        m.lathe(0, 0, 0, [[0, .12], [.12, .1], [.2, .065], [.24, .02]], F.glow('#ff7a2e', .95), { seg: 9, dent: .1 });
        for (let i = 0; i < 5; i++) { const a = i * 1.26 + .4; m.tube([[Math.cos(a) * .15, Math.sin(a) * .15, .02], [Math.cos(a) * .22, Math.sin(a) * .22, .008], [Math.cos(a + .2) * .27, Math.sin(a + .2) * .27, .004]], [.02, .013, .004], F.glow('#ff9440', .9)); }
        m.debris([[.24, .06, .035], [-.2, .15, .04], [.05, .25, .03]], 'basalt');
      },
      ht_well(m, v) {   // the last bucket of water: dry since Tuesday; the one who waited for the rain still holds the rope
        m.lathe(0, 0, 0, [[0, .125], [.24, .165]], 'pale', { seg: 14 }); m.lathe(0, 0, .235, [[0, .162], [.006, .15], [-.19, .115]], 'rot', { seg: 14 });
        for (const [z, r] of [[.05, .139], [.18, .161]]) m.ring(0, 0, z, r, .011, 'iron', { seg: 18 }); m.cyl(0, 0, .03, .115, .01, 'sand|#b59a72', { seg: 14 });
        m.tube([[-.115, -.115, .235], [-.09, -.09, .33], [.05, .05, .36], [.115, .115, .235]], .009, 'iron');
        m.skull(v ? .2 : .21, v ? .07 : .05, 0, .075, PI / 4); m.bone([.03, .24, .02], [.2, .22, .025], .017); m.bone([.05, .29, .018], [.17, .17, .03], .015);
        m.tube([[.0, .16, .22], [.05, .24, .04], [.17, .29, .012], [.27, .2, .012]], .009, 'rope');
      },
      dk_lantern(m, v) {   // a lantern on a crooked post; what is inside is not a flame
        m.debris([[.1, .08, .045], [-.09, .07, .05]], 'slate'); m.tube([[-.05, 0, 0], [-.03, .01, .3], [-.06, 0, .6], [.02, 0, .68], [.12, 0, .64]], [.034, .026, .021, .017, .009], 'rot'); m.tube([[-.04, 0, .5], [-.13, .02, .57], [-.15, .02, .66]], [.014, .009, .003], 'rot');
        m.chain([.115, 0, .635], [.115, 0, .53], 3, .021, 'black'); m.group([move(.115, 0, .36)], () => {
          m.lathe(0, 0, 0, [[0, .055], [.012, .078], [.03, .066]], 'black', { seg: 8 }); m.lathe(0, 0, .03, [[0, .052], [.1, .056]], 'coal|#191522', { seg: 10 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3; m.rod([Math.cos(a) * .066, Math.sin(a) * .066, .02], [Math.cos(a) * .066, Math.sin(a) * .066, .135], .007, 'black'); }
          m.lathe(0, 0, .13, [[0, .08], [.03, .048], [.05, .014]], 'black', { seg: 8 });
          for (const s of S) m.ball(.044 - s * .014, .044 + s * .014, .08, [.013, .013, v ? .008 : .017], F.glow('#c9a0ff', .95), { seg: 8 });
        });
      },
      dk_thorn(m, v) {   // thorns of hardened darkness
        const list = v ? [[0, 0, .56, .1, -.1], [.12, .02, .36, .28, .05], [-.12, .04, .42, -.24, .1], [.03, .14, .26, .1, .3], [-.05, -.12, .33, -.12, -.25]] : [[.02, -.04, .48, -.08, .06], [-.13, .03, .33, -.3, .1], [.12, .06, .4, .24, .12], [0, .14, .23, 0, .35]];
        m.ball(0, 0, 0, [.2, .17, .05], 'coal|#241f33', { rough: .3 });
        list.forEach(([x, y, h, a, b], i) => { m.group([move(x, y, 0), turn('y', a), turn('x', -b)], () => m.lathe(0, 0, 0, [[0, .058], [h * .3, .05], [h * .72, .024], [h, .001]], i % 2 ? 'coal|#352b4d' : 'coal|#28213c', { seg: 6, facet: true })); });
        for (let i = 0; i < 3; i++) m.ball(.1 - i * .09, .16 + (i % 2) * .03, .03, [.02, .02, .013], F.glow('#8d5ee0', .8), { seg: 7 });
      },
      dk_lump(m, v) {   // a lump of the dark with feet. It is as afraid of you as you are of it
        m.sheet((a, b) => { const q = a * 2 * PI, z = 1 - b, r = Math.sin(Math.min(1, b * 1.15 + .02) * PI * .55) * (.17 + .02 * Math.sin(q * 5) * b); return [Math.cos(q) * r, Math.sin(q) * r, .02 + z * .3 + .012 * Math.sin(q * 5 + 1) * b]; }, 30, 10, 'hair|#2a2338');
        for (const s of S) m.ball(.13 - s * .07, .13 + s * .07, .018, [.05, .035, .02], 'hair|#3b314e', { seg: 9 }); for (let i = 0; i < 5; i++) { const a = i * 1.25; m.tube([[Math.cos(a) * .03, Math.sin(a) * .03, .3], [Math.cos(a) * .07, Math.sin(a) * .07, .37 + (i % 2) * .03]], [.018, .002], 'hair|#2a2338'); }
        for (const s of S) { m.ball(.092 - s * .048, .092 + s * .048, .19, [.036, .036, v ? .041 : .034], F.glow('#f1e6c2', .85), { seg: 12 }); m.ball(.118 - s * .046, .118 + s * .046, .185, [.013, .013, .019], 'coal|#120d1a', { seg: 8 }); }
        m.group([move(.121, .121, .11), turn('z', -PI / 4)], () => { for (let i = 0; i < 4; i++) m.box(-.03 + i * .02, .012, 0, .013, .012, .02, 'bone', { bevel: .002 }); m.box(0, .0, -.006, .09, .02, .032, 'coal|#120d1a', { bevel: 0 }); });
      },
      gd_table(m, v) {   // the watch's table: dice, cards, a cold supper and nobody looking at the door
        for (const x of S) for (const y of S) { m.box(x * .3, y * .16, 0, .055, .055, .29, 'dark', { rough: .01 }); } for (const x of S) m.box(x * .3, 0, .1, .035, .3, .035, 'dark'); m.box(0, 0, .11, .6, .035, .03, 'dark');
        for (let i = 0; i < 4; i++) m.box(0, -.168 + i * .112, .29, .76 - (i % 2) * .02, .105, .035, i % 2 ? 'oak' : 'oak|#7c5333', { rough: .008, seed: 4 + i }); m.rivets([[-.33, .17, .325], [.33, .17, .325], [-.33, -.17, .325], [.33, -.17, .325]], .012, 'iron');
        m.lathe(-.24, .05, .325, [[0, .05], [.012, .054], [.1, .05]], 'pale', { seg: 12 }); m.lathe(-.24, .05, .42, [[0, .05], [.012, .04], [.024, .001]], 'linen|#e2d8bd', { seg: 10 }); for (const z of [.35, .4]) m.ring(-.24, .05, z, .053, .006, 'iron', { seg: 14 }); m.ring(-.29, .08, .375, .03, .008, 'iron', { seg: 10, turn: [turn('z', .5), turn('x', PI / 2)] });
        m.lathe(.0, -.08, .325, [[0, .07], [.012, .09], [.014, .078]], 'iron', { seg: 14 }); m.bone([-.04, -.08, .35], [.05, -.07, .352], .015); m.box(.02, -.11, .338, .05, .035, .028, 'wax|#d9b659', { turn: [turn('z', .4)] });
        for (let i = 0; i < 4; i++) m.group([move(.02 + i * .045, .1 + (i % 2) * .012, .327), turn('z', -.4 + i * .25)], () => { m.box(0, 0, 0, .05, .075, .004, 'linen|#d9ccad', { bevel: 0, rough: 0 }); m.box(0, 0, .004, .016, .02, .002, i % 2 ? 'cloth' : 'coal', { bevel: 0, turn: [turn('z', PI / 4)] }); });
        for (const [x, y, a] of [[.18, .02, .3], [.235, .05, 1.1]]) { m.box(x, y, .325, .034, .034, .034, 'bone', { turn: [turn('z', a)], bevel: .005 }); m.ball(x, y, .36, [.006, .006, .003], 'coal', { seg: 6 }); }
        m.cyl(.28, -.1, .325, .045, .012, 'iron', { seg: 12 }); m.candle(.28, -.1, .337, .09, .022); m.ball(.28, -.1, .456, [.012, .012, .024], F.glow('#ffd27a', .95), { seg: 8 });
        for (const [x, y, z] of [[.02, .33, 0], [-.42, -.05, 1]]) { m.cyl(x, y, .15, .095, .03, 'oak', { seg: 12 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + z; m.rod([x + Math.cos(a) * .05, y + Math.sin(a) * .05, .15], [x + Math.cos(a) * .085, y + Math.sin(a) * .085, 0], .013, 'dark'); } }
      },
      gd_halberds(m, v) {   // the watch's halberds in a stand
        m.group([turn('z', -PI / 4 + (v ? .12 : -.12))], () => {
          m.box(0, 0, 0, .56, .2, .05, 'dark', { rough: .01 }); for (const s of S) m.box(s * .255, 0, .05, .04, .05, .47, 'dark'); m.box(0, .02, .47, .58, .05, .045, 'oak'); m.rivets([[-.255, .048, .49], [.255, .048, .49]], .014, 'iron');
          for (let i = 0; i < 3; i++) { const x = -.16 + i * .16; m.rod([x, .055, .045], [x + (i - 1) * .015, .0, .78], .014, i % 2 ? 'dark' : 'oak'); m.group([move(x + (i - 1) * .015, 0, .78)], () => {
            m.cyl(0, 0, -.03, .02, .06, 'iron', { seg: 9 }); if (i === 1 && v) { m.lathe(0, 0, .02, [[0, .02], [.05, .032], [.17, .001]], 'steel', { seg: 4 }); m.ring(0, 0, .0, .03, .009, 'cloth', { seg: 10 }); }
            else { m.plate([[.01, -.04], [.08, -.075], [.125, -.02], [.125, .05], [.07, .08], [.01, .04]], .018, 'steel'); m.plate([[-.01, -.02], [-.085, -.005], [-.01, .025]], .016, 'steel'); m.lathe(0, 0, .02, [[0, .016], [.13, .001]], 'steel', { seg: 5 }); }
          }); }
        });
      },
      gd_bell(m, v) {   // the alarm bell and its hammer; the rope is frayed from being pulled
        m.box(0, 0, 0, .4, .22, .045, 'dark', { turn: [turn('z', -PI / 4)] });
        m.group([turn('z', -PI / 4)], () => {
          for (const s of S) { m.box(s * .165, 0, .04, .045, .055, .5, 'oak', { rough: .01 }); m.rod([s * .165, .09, .045], [s * .165, .01, .23], .014, 'dark'); } m.box(0, 0, .53, .44, .065, .055, 'oak', { rough: .01 }); for (const s of S) m.box(s * .165, 0, .47, .055, .067, .02, 'iron');
          m.cyl(0, 0, .5, .012, .04, 'iron', { seg: 8 }); m.lathe(0, 0, .27, [[0, .118], [.012, .122], [.05, .095], [.13, .072], [.18, .06], [.21, .032], [.225, .001]], 'brass', { seg: 20 }); m.ring(0, 0, .285, .12, .008, 'brass', { seg: 22 }); m.ring(0, 0, .4, .074, .006, 'brass', { seg: 18 }); m.ball(0, 0, .255, .028, 'iron', { seg: 10 });
          m.tube([[0, 0, .25], [.015, .015, .16], [.0, .03, .075]], .009, 'rope'); m.ball(0, .03, .07, [.018, .018, .026], 'rope', { seg: 9 });
          if (v) m.group([move(.09, .1, .055), turn('z', .3)], () => { m.rod([-.12, 0, .02], [.09, 0, .02], .012, 'pale'); m.cyl(.0, 0, 0, .032, .06, 'dark', { seg: 9 }); });
        });
      },
      gd_brazier(m, v) {   // a basket of fire on a pole, for a night that never ends
        for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3; m.rod([0, 0, .1], [Math.cos(a) * .16, Math.sin(a) * .16, .01], .015, 'black'); } m.rod([0, 0, .08], [0, 0, .42], .02, 'black'); m.ring(0, 0, .25, .03, .01, 'iron', { seg: 10 });
        m.lathe(0, 0, .41, [[0, .04], [.02, .085], [.035, .09]], 'black', { seg: 12 }); for (const [z, r] of [[.47, .1], [.55, .125]]) m.ring(0, 0, z, r, .009, 'black', { seg: 16 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; m.tube([[Math.cos(a) * .085, Math.sin(a) * .085, .43], [Math.cos(a) * .125, Math.sin(a) * .125, .55], [Math.cos(a) * .15, Math.sin(a) * .15, .59]], [.01, .009, .004], 'black'); }
        for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt(i / 12) * .085; m.ball(Math.cos(a) * r, Math.sin(a) * r, .485, [.035, .035, .03], i % 3 ? 'coal' : F.glow('#ff9a45', .92), { seg: 7, rough: .2 }); }
      }
    });
    const HOT = { ht_bowl: [.33, 1], gd_brazier: [.54, .9] };   // the older fire burns over these: [height, size]
    Object.keys(M).filter(k => /^(dr|ob|ht|dk|gd)_/.test(k)).forEach(k => {
      PROP[k] = (p, T) => {
        ctx.save(); { const a = W2S(p.x, p.y, 0); ctx.translate(a[0], a[1]); ctx.scale(1 / PROP_K, 1 / PROP_K); ctx.translate(-a[0], -a[1]); }   // its pixels are the scene's, so drawProp's scale is undone
        const sc = k === 'gd_table' ? 1.12 : p.s < .84 ? 1 : 1.2;
        groundShadow(p.x + .02, p.y + .03, .24 * sc, .2 * sc, .34); F.draw(k, p.x, p.y, [p.v & 1], { scale: sc });
        if (HOT[k]) { const q = W2S(p.x, p.y, HOT[k][0] * sc); pFlame(q[0], q[1], T * .34 * HOT[k][1] * sc, reduceMotion ? 0 : realNow, p.seed, '#ffe39a', '#ff8a34', ['rxheat', [[0, 'rgba(255,170,80,0.4)'], [1, 'rgba(255,120,40,0)']]]); }
        ctx.restore();
      };
    });

    // ---------- Przeciąg: swept stone, a wind that comes in by the door on the way out ----------
    const WIND = new WeakMap();
    function wind(R) {   // which way it blows in this room: from the door nearest to the exit, inwards
      const e = WIND.get(R); if (e && e.t === fl.tiles) return e.d;
      let d = [1, 0];
      if (fl.ent && R.doors && R.doors.length) { const D = bfs(fl.ent.x, fl.ent.y, { noDanger: true }).dist, [mx, my] = roomMid(R); let best = Infinity;
        for (const q of R.doors) { const v = D[q.y * WW + q.x]; if (v >= 0 && v < best) { best = v; const dx = mx - q.x - .5, dy = my - q.y - .5; d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1]; } } }
      WIND.set(R, { t: fl.tiles, d }); return d;
    }
    RFX_PLAN.draft = (R, P, o, lite, taken) => rxScatter(R, o, 821, .5, .07, q => q < .4 ? ['dr_vane', .75] : q < .78 ? ['dr_leaves', .2] : ['dr_lamp', .2], lite, taken);
    RFX_FLOOR.draft = (c, R, T, lite, P) => {   // pale scoured slabs, long curved scratches, dust heaped along the walls
      const x = R.x0 * T, y = R.y0 * T, w = (R.x1 - R.x0 + 1) * T, h = (R.y1 - R.y0 + 1) * T;
      c.fillStyle = 'rgba(128,172,168,0.2)'; c.fillRect(x, y, w, h);
      R.tiles.forEach(([tx, ty]) => { const X = tx * T, Y = ty * T;
        c.fillStyle = (tx + ty) % 2 ? 'rgba(210,232,226,0.07)' : 'rgba(18,40,44,0.13)'; c.fillRect(X, Y, T, T); c.strokeStyle = 'rgba(14,30,34,0.42)'; c.lineWidth = Math.max(1, T * .025); c.strokeRect(X + T * .02, Y + T * .02, T * .96, T * .96);
        if (kH(tx, ty, 822) > .45) { c.fillStyle = 'rgba(178,190,170,0.2)'; rxBlob(c, (tx + .3 + .4 * kH(tx, ty, 823)) * T, (ty + .3 + .4 * kH(tx, ty, 824)) * T, T * .4, T * .13, tx * 17 + ty * 5); c.fill(); } });
      c.strokeStyle = 'rgba(214,240,234,0.24)'; c.lineWidth = Math.max(1, T * .018); c.beginPath();
      R.tiles.forEach(([tx, ty]) => { for (let k = 0; k < 2; k++) { const a = (tx + .05 + .3 * kH(tx, ty, 825 + k)) * T, b = (ty + .15 + .7 * kH(tx, ty, 827 + k)) * T, L = T * (.4 + .5 * kH(tx, ty, 829 + k)); c.moveTo(a, b); c.quadraticCurveTo(a + L * .5, b - T * .07, a + L, b + T * .04); } }); c.stroke();
      rxEdgeGlow(c, R, T, 'rgba(206,204,176,0.34)', .42, P.set);
    };
    RFX_LIVE.draft = (c, R, T, t, lite) => {   // gusts running over the floor, broken into dashes
      const d = wind(R), W = R.x1 - R.x0 + 1, H = R.y1 - R.y0 + 1, L = d[0] ? W : H, B = d[0] ? H : W, u = Math.max(1, Math.round(T / 34));
      for (let k = 0; k < (lite ? 4 : 8); k++) {
        const p = (t * (.32 + .1 * (k % 3)) + kH(R.x0, k, 831)) % 1, b = (.12 + .76 * kH(R.y0, k + Math.floor(t * (.32 + .1 * (k % 3)) + kH(R.x0, k, 831)) * 3, 832)) * B, a = Math.sin(p * PI) * .5;
        for (let j = 0; j < 9; j++) { const q = p * (L + 1) - j * .13; if (q < 0 || q > L) continue; const s = d[0] + d[1] > 0 ? q : L - q, f = b + .09 * Math.sin(q * 2.4 + k); const X = (R.x0 + (d[0] ? s : f)) * T, Y = (R.y0 + (d[0] ? f : s)) * T;
          c.fillStyle = 'rgba(222,246,240,' + (a * (1 - j / 10)).toFixed(2) + ')'; c.fillRect(X, Y, d[0] ? T * .09 : u * 2, d[0] ? u * 2 : T * .09); }
      }
    };
    RFX_CLIP.draft = 1;
    RFX_AIR.draft = (R, T, t, P, lite, ph, seed, W, H) => {   // leaves tumbling with the wind; thin streaks higher up
      const d = wind(R), L = d[0] ? W : H, B = d[0] ? H : W, u = ydUnit(), leaf = ['#c98a48', '#94602f', '#d9a75c', '#7d7a44'];
      for (let k = 0; k < (lite ? 5 : 11); k++) {
        const p = ph(k, .15 + .05 * (k % 3)), s = d[0] + d[1] > 0 ? p * L : L - p * L, b = (.1 + .8 * kH(seed, k, 833)) * B + .22 * Math.sin(p * 9 + k), q = W2S(R.x0 + (d[0] ? s : b), R.y0 + (d[0] ? b : s), .16 + .4 * Math.abs(Math.sin(p * 7 + k * 2)) + .35 * (k % 3));
        const f = Math.floor(t * 7 + k) % 4; ctx.globalAlpha = Math.min(1, Math.sin(p * PI) * 2); px(q, u, f % 2 ? 2 : 3, f % 2 ? 2 : 1, leaf[k % 4]); if (f === 1) px([q[0] + 2 * u, q[1] - u], u, 1, 1, leaf[(k + 2) % 4]);
      }
      for (let k = 0; k < (lite ? 2 : 4); k++) { const p = ph(k + 30, .42), s0 = p * (L + .6); ctx.globalAlpha = .4 * Math.sin(p * PI); for (let j = 0; j < 12; j++) { const q0 = s0 - j * .07; if (q0 < 0 || q0 > L) continue; const s = d[0] + d[1] > 0 ? q0 : L - q0, b = (.15 + .7 * kH(seed, k, 834)) * B + .05 * Math.sin(q0 * 5), q = W2S(R.x0 + (d[0] ? s : b), R.y0 + (d[0] ? b : s), .7 + .2 * k); px(q, u, 1, 1, '#e4f6f1'); } }
    };
    RT_WALL.draft = (h, t, s) => {   // scoured pale along the foot, dust in the joints
      ctx.fillStyle = rtGrad('draft', h, 0, h, [[0, 'rgba(120,170,168,0.1)'], [1, 'rgba(190,214,200,0.26)']]); ctx.fillRect(0, 0, 1, h);
      ctx.fillStyle = 'rgba(224,242,234,0.2)'; for (let k = 0; k < 4; k++) { const v = h - .16 - k * .17, a = (s * .31 + k * .23) % .5; ctx.fillRect(a, v, .3 + .2 * ((s + k) % 3) / 2, .014); }
    };
    RFX_WALL3D.draft = (F, h, T, t, s, lite) => {   // rags nailed to the wall, all pointing the same way
      if (s % 3 === 1) return;
      const n = lite ? 2 : 3, cols = [['#5f8d8a', '#34595a'], ['#9a6a58', '#5e3c36'], ['#b0a583', '#6f6750']];
      for (let k = 0; k < n; k++) { const u = .16 + k * .26, z = Math.min(1.32, h - .16) - .14 * ((k + s) % 2), [lit, dark] = cols[(k + s) % 3], sw = q => Math.sin(t * 7 + s + k * 2 + q * 3.4) * .035 * q;
        const top = [], bot = []; for (let j = 0; j <= 5; j++) { const q = j / 5; top.push(F.P(u + q * .3, .04 + q * .1 + sw(q) * .8, z + sw(q) - q * .05)); bot.push(F.P(u + q * .27, .04 + q * .1 + sw(q) * .8, z - .19 + sw(q) * 1.3 + q * .07 - (j % 2) * .02)); }
        for (let j = 0; j < 5; j++) { ctx.fillStyle = (j + Math.floor(t * 4)) % 2 ? lit : dark; ctx.beginPath(); ctx.moveTo(top[j][0], top[j][1]); ctx.lineTo(top[j + 1][0] + .5, top[j + 1][1]); ctx.lineTo(bot[j + 1][0] + .5, bot[j + 1][1]); ctx.lineTo(bot[j][0], bot[j][1]); ctx.closePath(); ctx.fill(); }
        const q = F.P(u, .045, z - .03); pKnob(q[0], q[1], Math.max(1, T * .022), '#8a8f98'); }
    };
    RFXW_LIVE.draft = () => true; RT_TINT.draft = 'rgba(150,196,190,0.2)';

    // ---------- Zapomnienie: the room is fading, and so are the footprints ----------
    RFX_PLAN.oblivion = (R, P, o, lite, taken) => { const [mx, my] = roomMid(R); P.spots.push([mx, my, Math.min(R.x1 - R.x0 + 1, R.y1 - R.y0 + 1) * (lite ? .28 : .4)]); rxScatter(R, o, 841, .5, .08, q => q < .38 ? ['ob_book', .3] : q < .72 ? ['ob_poppies', .45] : ['ob_mirror', .75], lite, taken); };
    RFX_FLOOR.oblivion = (c, R, T, lite, P) => {   // violet-grey slabs washed out in patches; a maze that never closes
      const x = R.x0 * T, y = R.y0 * T, w = (R.x1 - R.x0 + 1) * T, h = (R.y1 - R.y0 + 1) * T;
      c.fillStyle = 'rgba(118,100,146,0.26)'; c.fillRect(x, y, w, h);
      R.tiles.forEach(([tx, ty]) => { const X = tx * T, Y = ty * T, a = kH(tx, ty, 842);
        c.strokeStyle = 'rgba(26,18,40,' + (.5 * (1 - a * .7)).toFixed(2) + ')'; c.lineWidth = Math.max(1, T * .03); c.strokeRect(X + T * .03, Y + T * .03, T * .94, T * .94);
        if (a > .4) { c.fillStyle = 'rgba(226,216,240,' + (.08 + .16 * a).toFixed(2) + ')'; rxBlob(c, X + T * (.3 + .4 * kH(tx, ty, 843)), Y + T * (.3 + .4 * kH(tx, ty, 844)), T * .46, T * .36, tx * 13 + ty * 31); c.fill(); } });
      P.spots.forEach(([mx, my, r]) => { const n = 4;   // rings with gaps, each turned from the last
        for (const [col, off, lw] of [['rgba(22,14,36,0.5)', T * .02, .05], ['rgba(224,208,248,0.46)', 0, .035]]) { c.strokeStyle = col; c.lineWidth = Math.max(1, T * lw); c.beginPath();
          for (let k = 0; k < n; k++) { const rr = r * T * (k + 1) / n, g = 1.1 / (k + 1.2), a0 = k * 2.3 + .4; c.moveTo(mx * T + off + Math.cos(a0 + g) * rr, my * T + off + Math.sin(a0 + g) * rr); c.arc(mx * T + off, my * T + off, rr, a0 + g, a0 + PI * 2 - g); if (k < n - 1) { const b = a0 + 2.4, r2 = r * T * (k + 2) / n; c.moveTo(mx * T + off + Math.cos(b) * rr, my * T + off + Math.sin(b) * rr); c.lineTo(mx * T + off + Math.cos(b) * r2, my * T + off + Math.sin(b) * r2); } }
          c.stroke(); } });
      rxEdgeGlow(c, R, T, 'rgba(222,212,238,0.3)', .8, P.set);
    };
    RFX_LIVE.oblivion = (c, R, T, t, lite, P) => {   // somebody's footprints, going round and going out
      P.spots.forEach(([mx, my, r]) => { for (let k = 0; k < 9; k++) { const n = Math.floor(t * 1.6) - k, a = n * .43 / Math.max(.6, r), q = (k + (t * 1.6 % 1)) / 9, rr = r * .82 * T, sd = n % 2 ? 1 : -1, X = mx * T + Math.cos(a) * (rr + sd * T * .07), Y = my * T + Math.sin(a) * (rr + sd * T * .07);
        c.save(); c.translate(X, Y); c.rotate(a + PI / 2); c.fillStyle = 'rgba(28,18,46,' + (.6 * (1 - q)).toFixed(2) + ')'; c.fillRect(-T * .06, -T * .035, T * .09, T * .07); c.fillRect(T * .045, -T * .03, T * .035, T * .06); c.restore(); } });
    };
    RFX_AIR.oblivion = (R, T, t, P, lite, ph, seed, W, H) => {   // blank pages going up, letters coming off them, pale dust
      const u = ydUnit();
      for (let k = 0; k < (lite ? 2 : 5); k++) { const p = ph(k, .06), sx = R.x0 + .4 + (W - .8) * kH(seed, k, 845) + Math.sin(t * .6 + k) * .2, sy = R.y0 + .4 + (H - .8) * kH(seed, k, 846), q = W2S(sx, sy, .15 + p * 1.35), f = Math.floor(t * 3 + k * 1.7) % 4;
        ctx.globalAlpha = Math.min(1, Math.sin(p * PI) * 1.8); const w = [5, 4, 2, 4][f]; px([q[0] - w * u / 2, q[1]], u, w, 6, '#4a405c'); px([q[0] - w * u / 2, q[1] - u], u, w, 6, f === 2 ? '#b9afc9' : '#ece5d6'); if (w > 3 && p < .55) for (let j = 0; j < 2; j++) px([q[0] - u, q[1] + u * (1 + j * 2)], u, 2 - j, 1, '#8d829f');
        if (p > .4 && p < .85) for (let j = 0; j < 3; j++) px([q[0] + (j - 1) * 3 * u, q[1] + (6 + (p - .4) * 30 + j * 2) * u], u, 1, j === 1 ? 2 : 1, '#5d5273'); }
      ctx.globalAlpha = 1; for (let k = 0; k < (lite ? 4 : 9); k++) { const p = ph(k + 40, .045), a = Math.sin(p * PI); px(W2S(R.x0 + .3 + (W - .6) * kH(seed, k, 847) + Math.sin(t * .4 + k) * .2, R.y0 + .3 + (H - .6) * kH(seed, k, 848), .2 + 1.2 * p), u, 1, 1, 'rgba(236,226,250,' + (.7 * a).toFixed(2) + ')'); }
    };
    RT_WALL.oblivion = (h, t, s) => {   // paler where a picture hung; whoever it showed is gone
      ctx.fillStyle = rtGrad('oblivion', h, 0, h, [[0, 'rgba(224,214,240,0.2)'], [1, 'rgba(110,92,140,0.2)']]); ctx.fillRect(0, 0, 1, h);
      if (s % 3 === 0) { ctx.fillStyle = 'rgba(232,224,244,0.22)'; ctx.fillRect(.28, h * .26, .42, h * .36); ctx.strokeStyle = 'rgba(40,28,60,0.4)'; ctx.lineWidth = .016; ctx.strokeRect(.28, h * .26, .42, h * .36); ctx.fillStyle = 'rgba(30,20,44,0.6)'; ctx.fillRect(.485, h * .22, .02, .03); }
    };
    RFX_WALL3D.oblivion = (F, h, T, t, s, lite) => {   // a gilt frame hanging askew with nothing left in it
      if (lite || s % 3 !== 1) return; const K = kwKit(F, .36, 1.4);
      K.shadow(() => { ctx.rect(.24, .1, .52, .64); ctx.fill(); }, .3, 1.2); K.box(.24, .76, .1, .74, 0, .06, ['#c3a873', '#a3885a', '#6d5638']); K.plane(.061);
      ctx.fillStyle = 'rgba(255,240,206,0.3)'; ctx.fillRect(.24, .1, .52, .022); ctx.fillRect(.24, .1, .022, .64); ctx.fillStyle = 'rgba(50,34,24,0.5)'; ctx.fillRect(.24, .722, .52, .018);
      K.recess(.061, .04, () => ctx.rect(.31, .17, .38, .5), '#b9adc6', () => { ctx.fillStyle = '#cdc3da'; ctx.fillRect(.31, .17, .38, .5); ctx.fillStyle = 'rgba(120,104,146,0.4)'; ctx.beginPath(); ctx.arc(.5, .35, .075, 0, 7); ctx.fill(); ctx.fillRect(.4, .46, .2, .21); ctx.fillStyle = 'rgba(232,224,242,0.75)'; ctx.beginPath(); ctx.ellipse(.52, .38, .15, .07, -.3, 0, 7); ctx.ellipse(.46, .54, .16, .05, .25, 0, 7); ctx.fill(); });
      screenT();
    };
    RT_TINT.oblivion = 'rgba(150,130,180,0.22)';

    // ---------- Skwar: dried mud, embers in the cracks ----------
    RFX_PLAN.heat = (R, P, o, lite, taken) => { R.tiles.forEach(([tx, ty]) => { if (kH(tx, ty, 851) < (lite ? .2 : .42)) P.spots.push([tx + .25 + .5 * kH(tx, ty, 852), ty + .25 + .5 * kH(tx, ty, 853), tx * 23 + ty * 7]); }); rxScatter(R, o, 855, .5, .07, q => q < .34 ? ['ht_bowl', .5] : q < .7 ? ['ht_rock', .3] : ['ht_well', .35], lite, taken); };
    const seams = (c, P, T, f) => { c.beginPath(); P.spots.forEach(([x, y, sd]) => rxCrack(c, x * T, y * T, T, 5, sd, .15)); f(); };
    RFX_FLOOR.heat = (c, R, T, lite, P) => {   // ochre crust broken into plates, their edges curling, a glow far down
      const x = R.x0 * T, y = R.y0 * T, w = (R.x1 - R.x0 + 1) * T, h = (R.y1 - R.y0 + 1) * T;
      c.fillStyle = lite ? 'rgba(150,76,30,0.22)' : 'rgba(158,82,34,0.32)'; c.fillRect(x, y, w, h);
      R.tiles.forEach(([tx, ty]) => {   // four plates of crust to a tile, each a little off
        for (let k = 0; k < 4; k++) { const a = tx + (k & 1) * .5, b = ty + (k >> 1) * .5, j = q => (kH(tx * 4 + k, ty, 856 + q) - .5) * .13, X = [[a + .04 + j(0), b + .04 + j(1)], [a + .46 + j(2), b + .05 + j(3)], [a + .45 + j(4), b + .46 + j(5)], [a + .05 + j(6), b + .45 + j(7)]];
          c.fillStyle = 'rgba(' + (kH(tx * 4 + k, ty, 865) > .5 ? '206,136,74' : '112,58,32') + ',' + (.1 + .14 * kH(tx * 4 + k, ty, 866)).toFixed(2) + ')'; c.beginPath(); X.forEach((q, i) => i ? c.lineTo(q[0] * T, q[1] * T) : c.moveTo(q[0] * T, q[1] * T)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(34,12,8,0.5)'; c.lineWidth = Math.max(1, T * .028); c.stroke();
          c.strokeStyle = 'rgba(255,206,142,0.2)'; c.lineWidth = Math.max(1, T * .014); c.beginPath(); c.moveTo(X[3][0] * T, X[3][1] * T); c.lineTo(X[0][0] * T, X[0][1] * T); c.lineTo(X[1][0] * T, X[1][1] * T); c.stroke(); } });
      c.strokeStyle = 'rgba(36,10,6,0.85)'; c.lineWidth = Math.max(1.5, T * .075); seams(c, P, T, () => c.stroke()); c.strokeStyle = 'rgba(214,74,22,0.85)'; c.lineWidth = Math.max(1, T * .038); seams(c, P, T, () => c.stroke()); c.strokeStyle = 'rgba(255,196,96,0.85)'; c.lineWidth = Math.max(1, T * .014); seams(c, P, T, () => c.stroke());
      rxEdgeGlow(c, R, T, 'rgba(40,14,8,0.36)', .5, P.set);
    };
    RFX_LIVE.heat = (c, R, T, t, lite, P) => {   // the cracks breathe
      const spr = glowSprite('rxember', [[0, 'rgba(255,170,80,0.5)'], [.5, 'rgba(255,100,34,0.16)'], [1, 'rgba(255,90,30,0)']]);
      P.spots.forEach(([x, y], k) => { const r = T * (.5 + .08 * Math.sin(t * 2.1 + k * 1.7)); c.globalAlpha = .45 + .35 * Math.sin(t * 1.5 + k * 2.3); c.drawImage(spr, x * T - r, y * T - r, r * 2, r * 2); }); c.globalAlpha = 1;
    };
    RFX_AIR.heat = (R, T, t, P, lite, ph, seed, W, H) => {   // embers going up; the air itself wavering
      const u = ydUnit();
      P.spots.forEach(([x, y], k) => { for (let j = 0; j < 2; j++) { const p = ph(k * 2 + j, .22 + .04 * (k % 3)); if (lite && j) continue; px(W2S(x + Math.sin(p * 7 + k) * .1, y, .03 + p * 1.25), u, p < .4 && k % 2 ? 2 : 1, 1, p < .3 ? '#ffe7a0' : p < .65 ? 'rgba(255,160,66,' + (1.3 - p).toFixed(2) + ')' : 'rgba(196,62,34,' + (1 - p).toFixed(2) + ')'); } });
      for (let k = 0; k < (lite ? 3 : 7); k++) { const p = ph(k + 60, .13), sx = R.x0 + .4 + (W - .8) * kH(seed, k, 867), sy = R.y0 + .4 + (H - .8) * kH(seed, k, 868), z = .2 + p * .9; ctx.globalAlpha = .34 * Math.sin(p * PI); for (let j = 0; j < 10; j++) { const q = W2S(sx, sy, z + j * .045); px([q[0] + Math.round(Math.sin(j * 1.1 + t * 5) * 1.6) * u, q[1]], u, 1, 1, '#ffd9a4'); } }
    };
    RT_WALL.heat = (h, t, s, T) => {   // scorched at the foot; the joints glow near the floor
      if (wSt()) { ctx.fillStyle = rtGrad('heat', h, h, h - 1.1, [[0, 'rgba(255,126,46,0.34)'], [.35, 'rgba(158,64,26,0.24)'], [1, 'rgba(70,26,14,0.12)']]); ctx.fillRect(0, 0, 1, h); ctx.fillStyle = 'rgba(24,8,6,0.3)'; for (let k = 0; k < 3; k++) ctx.fillRect((s * .23 + k * .37) % .86, h - .5 - .13 * ((s + k) % 3), .11, .5 + .13 * ((s + k) % 3)); }
      if (!wLv()) return; const a = .55 + .3 * Math.sin(t * 1.6 + s); ctx.strokeStyle = 'rgba(255,150,62,' + a.toFixed(2) + ')'; ctx.lineWidth = .02; ctx.beginPath(); let u = .2 + .5 * (s % 5) / 4, v = h; ctx.moveTo(u, v); for (let k = 0; k < 4; k++) { u += ((s * (k + 3)) % 7 - 3) * .03; v -= .1 + .04 * ((s + k) % 3); ctx.lineTo(u, v); } ctx.stroke();
    };
    RTW_LIVE.heat = () => true; RTW_MIX.heat = 1;
    RFX_WALL3D.heat = (F, h, T, t, s, lite) => {   // an iron grate low in the wall, with a fire behind it
      if (s % 4 !== (lite ? 1 : s % 8 < 4 ? 1 : 0)) return; const K = kwKit(F, .1, .74), f = .8 + .2 * Math.sin(t * 6 + s) * Math.sin(t * 3.7);
      if (wSt()) K.box(.2, .8, .1, .94, 0, .055, ['#5a4a48', '#40343a', '#2c242c']);
      K.recess(.056, .05, () => ctx.rect(.27, .2, .46, .62), '#2a0d08', () => { if (wLv()) { const g = ctx.createLinearGradient(0, .85, 0, .2); g.addColorStop(0, 'rgba(255,206,110,' + (.95 * f).toFixed(2) + ')'); g.addColorStop(.5, 'rgba(255,112,40,' + (.75 * f).toFixed(2) + ')'); g.addColorStop(1, 'rgba(120,30,16,0.25)'); ctx.fillStyle = g; ctx.fillRect(.27, .2, .46, .62); } });
      if (wSt()) { screenT(); for (let k = 0; k < 4; k++) pRod(K.P(.33 + k * .115, .18, .07), K.P(.33 + k * .115, .84, .07), Math.max(1.5, T * .032), '#4c4a56'); pRod(K.P(.24, .5, .075), K.P(.76, .5, .075), Math.max(1.5, T * .032), '#4c4a56'); }
      if (wLv()) { screenT(); const q = F.P(.5, .2, .34); ctx.globalAlpha = .55 * f; ctx.drawImage(glowSprite('rxgrate', [[0, 'rgba(255,160,70,0.6)'], [1, 'rgba(255,100,40,0)']]), q[0] - T * .5, q[1] - T * .4, T, T * .8); ctx.globalAlpha = 1; }
    };
    RFXW_LIVE.heat = () => true; RFXW_MIX.heat = 1; RT_TINT.heat = 'rgba(210,104,44,0.24)';

    // ---------- Mrok: darkness with things in it ----------
    RFX_PLAN.dark = (R, P, o, lite, taken) => rxScatter(R, o, 871, .5, .08, q => q < .36 ? ['dk_lantern', .7] : q < .74 ? ['dk_thorn', .5] : ['dk_lump', .35], lite, taken);
    RFX_FLOOR.dark = (c, R, T, lite, P) => {   // almost black; ink running in from the walls in fingers
      const x = R.x0 * T, y = R.y0 * T, w = (R.x1 - R.x0 + 1) * T, h = (R.y1 - R.y0 + 1) * T;
      c.fillStyle = lite ? 'rgba(20,13,38,0.4)' : 'rgba(20,13,38,0.54)'; c.fillRect(x, y, w, h);
      R.tiles.forEach(([tx, ty]) => { c.strokeStyle = 'rgba(150,124,210,0.2)'; c.lineWidth = Math.max(1, T * .02); c.strokeRect(tx * T + T * .04, ty * T + T * .04, T * .92, T * .92); if (kH(tx, ty, 872) > .5) { c.fillStyle = 'rgba(6,3,14,0.45)'; rxBlob(c, (tx + .5) * T, (ty + .5) * T, T * .44, T * .34, tx * 3 + ty * 41); c.fill(); } });
      rxEdgeGlow(c, R, T, 'rgba(5,2,12,0.6)', .7, P.set);
      R.tiles.forEach(([tx, ty]) => [[0, -1], [-1, 0], [0, 1], [1, 0]].forEach(([dx, dy], e) => { if (P.set.has((tx + dx) + ',' + (ty + dy))) return;
        for (let k = 0; k < 3; k++) { const a = (k + .2 + .6 * kH(tx, ty, 873 + k + e * 3)) / 3, L = .22 + .4 * kH(tx, ty, 886 + k + e), bx = dx ? tx + (dx > 0 ? 1 : 0) : tx + a, by = dy ? ty + (dy > 0 ? 1 : 0) : ty + a, sx = dx ? 0 : .06, sy = dx ? .06 : 0, b = (kH(tx, ty, 899 + k + e) - .5) * .2;
          c.fillStyle = '#07040f'; c.beginPath(); c.moveTo((bx - sx) * T, (by - sy) * T); c.quadraticCurveTo((bx - dx * L * .5 + (dx ? 0 : b)) * T, (by - dy * L * .5 + (dx ? b : 0)) * T, (bx - dx * L) * T, (by - dy * L) * T); c.quadraticCurveTo((bx - dx * L * .4 + sx + (dx ? 0 : b)) * T, (by - dy * L * .4 + sy + (dx ? b : 0)) * T, (bx + sx) * T, (by + sy) * T); c.fill(); } }));
    };
    RFX_LIVE.dark = (c, R, T, t) => {   // patches of deeper dark, drifting
      const W = R.x1 - R.x0 + 1, H = R.y1 - R.y0 + 1, spr = glowSprite('rxink', [[0, 'rgba(6,3,16,0.5)'], [.6, 'rgba(8,4,20,0.2)'], [1, 'rgba(8,4,20,0)']]);
      for (let k = 0; k < 4; k++) { const cx = R.x0 + W * (.5 + .42 * Math.sin(t * .16 * (1 + k * .3) + k * 2)), cy = R.y0 + H * (.5 + .42 * Math.cos(t * .13 * (1 + k * .2) + k * 1.3)), r = T * 1.2; c.drawImage(spr, cx * T - r, cy * T - r, r * 2, r * 2); }
    };
    RFX_CLIP.dark = 1;
    RFX_AIR.dark = (R, T, t, P, lite, ph, seed, W, H) => {   // eyes that open by the walls, look about, blink, and are gone
      const u = ydUnit(), edge = R.tiles.filter(([x, y]) => edgeTile(R, x, y)), n = Math.min(lite ? 3 : 6, Math.ceil(edge.length / 2)); if (!edge.length) return;
      for (let k = 0; k < n; k++) { const c = t * .11 + k * .37 + seed * .013, p = c % 1, e = edge[Math.floor(kH(seed + Math.floor(c), k, 902) * edge.length) % edge.length], q = W2S(e[0] + .5 + (kH(seed, k + Math.floor(c), 903) - .5) * .5, e[1] + .3 + .3 * kH(seed, k, 904), .35 + .5 * kH(k, seed + Math.floor(c), 905));
        if (p > .62) continue; const open = p < .05 || p > .57 || p > .3 && p < .33 ? 1 : 3, look = p < .22 ? 0 : p < .45 ? 1 : -1, big = k % 3 === 0 ? 3 : 2, col = ['#d8b8ff', '#ffd98a', '#a9f0c8'][k % 3];
        for (const s of S) { const a = [q[0] + s * (big + 1) * u - big * u / 2, q[1] - open * u / 2]; px(a, u, big, open, col); if (open > 1) px([a[0] + (look > 0 ? big - 1 : look < 0 ? 0 : Math.floor(big / 2)) * u, a[1] + u], u, 1, 1, '#140a20'); } }
      for (let k = 0; k < (lite ? 4 : 10); k++) { const p = ph(k + 20, .07), a = Math.sin(p * PI), q = W2S(R.x0 + .2 + (W - .4) * kH(seed, k, 906) + Math.sin(t * .5 + k) * .15, R.y0 + .2 + (H - .4) * kH(seed, k, 907), p * 1.1); px(q, u, 2, 2, 'rgba(10,5,22,' + (.75 * a).toFixed(2) + ')'); px([q[0] + u, q[1] - 2 * u], u, 1, 2, 'rgba(66,46,110,' + (.6 * a).toFixed(2) + ')'); }
    };
    RT_WALL.dark = (h, t, s) => {   // the dark comes down from the top in tongues
      ctx.fillStyle = 'rgba(8,4,20,0.44)'; ctx.fillRect(0, 0, 1, h); ctx.fillStyle = '#080412'; ctx.beginPath(); ctx.moveTo(0, 0); for (let k = 0; k <= 6; k++) { const u = k / 6, L = h * (.12 + .34 * (((s * 7 + k * 13) % 9) / 8)); if (k) ctx.quadraticCurveTo(u - .1, h * .08, u - .06, h * .1); ctx.lineTo(u, L); ctx.lineTo(Math.min(1, u + .05), h * .1); } ctx.lineTo(1, 0); ctx.fill();
    };
    RFX_WALL3D.dark = (F, h, T, t, s, lite) => {   // a sconce whose candle burns black; or a hand of shadow holding on to the edge
      if (s % 3 === 0) { const z = Math.min(.92, h - .5); if (wSt()) { pRod(F.P(.5, 0, z - .1), F.P(.5, .13, z), Math.max(1.6, T * .035), '#4a4858'); const [x, y] = F.W(.5, .13); pCyl(x, y, .055, .03, '#4a4858', '#5e5c70', z); pCyl(x, y, .028, .16, '#8a8296', '#a49cb0', z + .03); }
        if (wLv()) { const [x, y] = F.W(.5, .13), q = W2S(x, y, z + .19); pFlame(q[0], q[1], T * .2, t, s, '#5a3f92', '#100820', null); } return; }
      if (s % 3 === 1 && !lite && wLv()) for (let k = 0; k < 4; k++) { const u = .28 + k * .12, m = .03 * Math.sin(t * .9 + k + s), a = F.P(u, .02, h), b = F.P(u + .02, .09, h - .16), c = F.P(u - .01 + m, .05, h - .34 - .05 * (k % 2)); pCurve(a, b, c, Math.max(2, T * .055), '#1a1228'); }
    };
    RFXW_LIVE.dark = (s, l) => s % 3 === 0 || s % 3 === 1 && !l; RFXW_MIX.dark = 1; RT_TINT.dark = 'rgba(10,6,22,0.5)';

    // ---------- Wartownia ----------
    WALL_STYLE.guard = { s: '#5c5148', e: '#453c37', top: '#695d52', lip: '#4d433b',
      tex(g, rnd, v) {   // warm dressed stone, a beam at head height with iron straps, red wash below it; days on duty counted in chalk
        courses(g, rnd, .34, .5, ['#5c5148', '#564b43', '#63574d', '#5a4f47'], 'rgba(18,12,10,0.5)', true);
        g.fillStyle = 'rgba(126,48,36,0.42)'; g.fillRect(0, .98, 1, WALL_H - .98); g.fillStyle = 'rgba(20,8,6,0.22)'; per(g, () => { for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(rnd(), 1.02 + rnd() * .5, .05 + rnd() * .06, .02 + rnd() * .05, 0, 0, 7); g.fill(); } });
        g.fillStyle = '#5a3d28'; g.fillRect(0, .84, 1, .14); g.fillStyle = 'rgba(255,214,160,0.16)'; g.fillRect(0, .84, 1, .018); g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(0, .962, 1, .03);
        g.strokeStyle = 'rgba(28,16,8,0.45)'; g.lineWidth = .007; g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(0, .875 + k * .03); g.lineTo(1, .88 + k * .03); } g.stroke();
        for (const u of [.12, .62]) { g.fillStyle = '#2e2d33'; g.fillRect(u, .825, .085, .17); g.fillStyle = 'rgba(214,220,232,0.2)'; g.fillRect(u, .825, .085, .012); for (const y of [.86, .955]) { g.fillStyle = '#969ba6'; g.beginPath(); g.arc(u + .042, y, .015, 0, 7); g.fill(); } }
        if (v === 1) { g.strokeStyle = 'rgba(232,224,204,0.62)'; g.lineWidth = .014; g.beginPath(); for (let j = 0; j < 2; j++) for (let k = 0; k < 5 - j; k++) { const x = .26 + k * .045 + j * .27, y = .5 + j * .05; if (k < 4) { g.moveTo(x, y); g.lineTo(x + .008, y + .15); } else { g.moveTo(.235, y + .12); g.lineTo(.43, y + .03); } } g.stroke(); }
      },
      topTex(g) { g.fillStyle = '#695d52'; g.fillRect(0, 0, 1, 1); g.strokeStyle = 'rgba(18,12,10,0.45)'; g.lineWidth = .025; g.strokeRect(.04, .04, .92, .44); g.strokeRect(.04, .52, .44, .44); g.strokeRect(.52, .52, .44, .44); },
      crown(x, y, h, T) {   // a merlon with a slit; on some a crossbow bolt that missed
        isoBox(x + .5, y + .5, .6, .5, .24, '#73665a', '#5c5148', '#453c37', h); isoBox(x + .5, y + .5, .66, .56, .045, '#80705f', '#665a4e', '#4c423b', h + .24);
        const a = W2S(x + .17, y + .78, h + .285), b = W2S(x + .83, y + .78, h + .285), c = W2S(x + .83, y + .22, h + .285); ctx.strokeStyle = 'rgba(255,230,190,0.26)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        if (tileHash(x * 5 + 1, y * 7 + 3) % 4 === 0) { const p = W2S(x + .6, y + .75, h + .15), q = W2S(x + .68, y + 1.02, h + .3); pRod(p, q, Math.max(1.4, T * .028), '#8a6840'); pKnob(q[0], q[1], Math.max(1, T * .03), '#a04438'); }
      } };
    KIND_FLOOR.guard = (c, R, T) => {   // flags worn pale where the watch walks its round; chalk games in the corner
      const x = R.x0 * T, y = R.y0 * T, W = R.x1 - R.x0 + 1, H = R.y1 - R.y0 + 1; c.fillStyle = 'rgba(150,104,58,0.17)'; c.fillRect(x, y, W * T, H * T);
      R.tiles.forEach(([tx, ty]) => { const X = tx * T, Y = ty * T, v = (tx * 3 + ty) % 2; c.fillStyle = 'rgba(' + (kH(tx, ty, 911) > .5 ? '224,184,130' : '34,20,12') + ',' + (.05 + .09 * kH(tx, ty, 912)).toFixed(2) + ')'; c.fillRect(X, Y, T, T); c.strokeStyle = 'rgba(22,12,8,0.5)'; c.lineWidth = Math.max(1, T * .03); c.beginPath(); c.rect(X + T * .02, Y + T * .02, T * .96, T * .96); if (v) { c.moveTo(X + T * .5, Y); c.lineTo(X + T * .5, Y + T); } c.stroke();
        c.strokeStyle = 'rgba(255,226,180,0.1)'; c.lineWidth = Math.max(1, T * .018); c.beginPath(); c.moveTo(X + T * .05, Y + T * .95); c.lineTo(X + T * .05, Y + T * .05); c.lineTo(X + T * .95, Y + T * .05); c.stroke(); });
      const m = Math.min(W, H) >= 3 ? .62 : .4; c.strokeStyle = 'rgba(236,206,160,0.16)'; c.lineWidth = T * .34; c.lineJoin = 'round'; c.strokeRect(x + m * T, y + m * T, (W - 2 * m) * T, (H - 2 * m) * T); c.lineJoin = 'miter';
      const g = [R.x1 + .16, R.y0 + .2]; c.strokeStyle = 'rgba(232,226,208,0.5)'; c.lineWidth = Math.max(1, T * .02); c.beginPath(); for (let k = 1; k < 3; k++) { c.moveTo((g[0] + k * .2) * T, g[1] * T); c.lineTo((g[0] + k * .2) * T, (g[1] + .6) * T); c.moveTo(g[0] * T, (g[1] + k * .2) * T); c.lineTo((g[0] + .6) * T, (g[1] + k * .2) * T); }
      const O = (i, j) => { c.moveTo((g[0] + .165 + i * .2) * T, (g[1] + .1 + j * .2) * T); c.arc((g[0] + .1 + i * .2) * T, (g[1] + .1 + j * .2) * T, T * .06, 0, 7); }, Q = (i, j) => { const a = (g[0] + .1 + i * .2) * T, b = (g[1] + .1 + j * .2) * T, s = T * .05; c.moveTo(a - s, b - s); c.lineTo(a + s, b + s); c.moveTo(a + s, b - s); c.lineTo(a - s, b + s); };
      O(0, 0); O(1, 1); O(2, 1); Q(2, 0); Q(0, 2); Q(1, 2); c.stroke();
    };
    KIND_LIVE.guard = (c, R, T, t) => {   // candlelight on the table's flags
      const [mx, my] = roomMid(R), r = T * (1.05 + .05 * Math.sin(t * 6.3) * Math.sin(t * 4.1)); c.globalAlpha = .5; c.drawImage(glowSprite('kwatch', [[0, 'rgba(255,200,110,0.5)'], [.5, 'rgba(255,170,80,0.16)'], [1, 'rgba(255,150,60,0)']]), mx * T - r, my * T - r, r * 2, r * 2); c.globalAlpha = 1;
    };
    PROP_PLAN.guard = (R, o) => {
      const [mx, my] = roomMid(R); o.push(['gd_table', mx, my, 1, 0, .5]);
      R.tiles.forEach(([tx, ty]) => { const e = edgeTile(R, tx, ty); if (!e || kH(tx, ty, 921) > .5 || Math.abs(tx + .5 - mx) < .9 && Math.abs(ty + .5 - my) < .9) return; const q = kH(tx, ty, 922), t = q < .42 ? ['gd_halberds', .9] : q < .7 ? ['gd_brazier', .75] : ['gd_bell', .6]; o.push([t[0], tx + .3 + .4 * kH(tx, ty, 923), ty + .3 + .4 * kH(tx, ty, 924), 1, Math.floor(kH(tx, ty, 925) * 4), t[1]]); });
    };
    const keys = (K, T) => {   // a board of keys, one hook empty
      K.shadow(() => { ctx.rect(.2, .16, .6, .56); ctx.fill(); }, .28, 1.2); K.box(.2, .8, .16, .72, 0, .045, KW_WOOD); K.plane(.046); ctx.fillStyle = 'rgba(30,16,8,0.4)'; ctx.fillRect(.2, .43, .6, .014); ctx.fillStyle = 'rgba(255,220,170,0.14)'; ctx.fillRect(.2, .16, .6, .018); screenT();
      for (let k = 0; k < 6; k++) { const u = .31 + (k % 3) * .19, v = k < 3 ? .25 : .5, q = K.P(u, v, .06); pKnob(q[0], q[1], Math.max(1, T * .02), '#a9adb8'); if (k === 4) continue; const a = K.P(u, v + .045, .06), b = K.P(u + .01, v + .15, .06), col = k % 2 ? '#c9a24e' : '#9aa0ac'; pRing(a[0], a[1], T * .032, T * .036, Math.max(1, T * .017), col); pRod(a, b, Math.max(1, T * .018), col); pRod(b, K.P(u + .05, v + .15, .06), Math.max(1, T * .018), col); }
    };
    const horn = (K, T) => {   // a horn on a strap
      const p = K.P(.5, .16, .04), a = K.P(.3, .42, .06), b = K.P(.56, .68, .08), c = K.P(.74, .4, .06); K.shadow(() => { ctx.lineWidth = .06; ctx.moveTo(.3, .42); ctx.quadraticCurveTo(.5, .74, .74, .4); ctx.stroke(); }, .3, 1.3);
      pCurve(p, K.P(.36, .24, .05), a, Math.max(1, T * .016), '#7a4c34'); pCurve(p, K.P(.66, .24, .05), c, Math.max(1, T * .016), '#7a4c34'); pKnob(p[0], p[1], Math.max(1.4, T * .03), '#9a9fa8');
      pCurve(a, K.P(.36, .62, .07), b, Math.max(2, T * .06), '#d8c7a0'); pCurve(b, K.P(.72, .66, .08), c, Math.max(2.4, T * .085), '#cdb88c'); pRing(c[0], c[1], T * .062, T * .045, Math.max(1.2, T * .024), '#c9a24e'); pRing(b[0], b[1], T * .036, T * .04, Math.max(1, T * .02), '#c9a24e'); pKnob(a[0], a[1], Math.max(1, T * .028), '#c9a24e');
    };
    KIND_WALL3D.guard = (F, h, T, t, s) => { const z = Math.min(1.4, h - .02); (s % 2 ? keys : horn)(kwKit(F, Math.max(.02, z - 1.06), z), T); };
    KW3_STILL.guard = 1; REPLACE_FLAT.guard = 1;
    KIND_WALL.guard = (K, t, u0, alt, T) => (alt ? keys : horn)(K, T); KWD_STILL.guard = 1;
    KIND_LIFE2.guard = (R, T, t, P, dot, glow, mx, my) => {   // smoke off the candle, dust in its light
      const u = ydUnit(); for (let k = 0; k < 6; k++) { const p = P(k, .16), q = W2S(mx + .28 + Math.sin(p * 6 + k) * .04 * p, my - .1, .55 + p * .7); px(q, u, 1 + (p > .5), 1 + (p > .5), 'rgba(206,196,190,' + (.42 * (1 - p)).toFixed(2) + ')'); }
      for (let k = 0; k < 6; k++) { const p = P(k + 9, .05); dot(mx + Math.sin(k * 2.2 + t * .25) * .9, my + Math.cos(k * 1.7 + t * .2) * .8, .3 + .9 * p, Math.max(1, T * .015), 'rgba(255,222,160,' + (.6 * Math.sin(p * PI)).toFixed(2) + ')'); }
    };
  })();
