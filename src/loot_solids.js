  // 0.36.0: treasure and gear lying in the dungeon.
  // The treasure itself is sculpted: see sculpt.js. Sizes are in tiles.
  const ydRivet = (x, y, z, r, m) => ydUnite(sdBall(x, y, z, r), m);
  function ydChestSdf(metal, gem) {
    const M = YD_STUFF, W = .25, D = .175, H = .2;
    return (x, y, z) => {
      const ax = Math.abs(x), ay = Math.abs(y), swell = 1 + z * .28, qx = x / swell, qy = y / swell, aqx = Math.abs(qx);
      // planks: a groove every so often, each board a little out of line
      const n = Math.floor((z - .03) / .058), f = (z - .03) / .058 - n, groove = Math.max(0, .1 - Math.min(f, 1 - f)) * .075, off = (ydCell(n, 3, 1) - .5) * .008;
      if (z < .27) {
        ydUnite(Math.max(sdBox(qx, qy, z - .115, W + off, D + off, .088, .012) + groove, -9), M.oak);
        for (const s of [.2]) ydUnite(sdBox(aqx - s - .02, Math.abs(qy) - .145, z - .018, .035, .035, .02, .008), metal);   // feet
        ydUnite(sdBox(aqx - W + .012, Math.abs(qy) - D + .012, z - .115, .024, .024, .094, .008), metal);   // corner irons
        ydUnite(sdBox(aqx - .115, qy, z - .115, .024, D + .014, .09, .006), metal);
        ydUnite(sdBox(qx, qy, z - .037, W + .01, D + .01, .014, .006), metal);
        for (const h of [.075, .15]) { ydRivet(aqx - .115, qy - D - .015, z - h, .011, metal); ydRivet(qx - W - .013, Math.abs(qy) - D + .014, z - h, .01, metal); }
      }
      // the lid: boards round a barrel, bands with rivets, a rolled lip
      const lz = z - .215, lr = Math.sqrt(y * y + (lz * 1.12) ** 2), la = Math.atan2(lz, y) / Math.PI * 9, lf = la - Math.floor(la), lg = Math.max(0, .1 - Math.min(lf, 1 - lf)) * .06, R = D * 1.07;
      if (z > .16) {
        const cut = -lz + .004, lid = r => Math.max(lr - r, cut);
        ydUnite(Math.max(lid(R) + lg, ax - W * 1.065) * .85, M.oak);
        ydUnite(Math.max(lid(R + .014), Math.abs(ax - .12) - .025) * .85, metal);
        ydUnite(Math.max(lid(R + .009), Math.abs(ax - W * 1.065 + .008) - .017) * .85, metal);
        ydUnite(sdBox(x, y, z - .222, W * 1.08, D * 1.1, .011, .005), metal);
        for (const a of [.62, 1.15, 1.75]) ydRivet(ax - .12, y - Math.cos(a) * (R + .012), lz - Math.sin(a) * (R + .012) / 1.12, .012, metal);
      }
      // lock: a plate with a hasp, a keyhole and a stone; rings on the sides
      const fy = y - D * 1.1;
      let plate = sdBox(x, fy, z - .172, .062, .02, .062, .012); plate = Math.max(plate, -sdBox(x, fy - .024, z - .142, .008, .012, .018, .004)); ydUnite(plate, metal);
      ydUnite(sdBox(x, fy - .012, z - .238, .03, .02, .036, .01), metal);
      ydUnite(sdEgg(x, fy - .022, z - .186, .03, .02, .03), gem); { const q = Math.hypot(x, z - .186) - .033; ydUnite(Math.hypot(q, fy - .02) - .008, M.gold); }
      const ex = x - W * 1.09; { const q = Math.hypot(y, (z - .118) * 1.2) - .045; ydUnite(Math.hypot(q, ex) - .01, metal); } ydUnite(sdBox(ex + .005, y, z - .165, .014, .024, .014, .005), metal);
    };
  }
  // Coins: thick, with a milled edge and a raised rim; a stack is never straight.
  function ydCoinSdf(piles, loose) {
    const M = YD_STUFF, T = .031, R = .079;
    const coin = (x, y, z) => { const r = Math.sqrt(x * x + y * y); if (r > .2 || Math.abs(z) > .12) return Math.max(r - R, Math.abs(z) - T / 2);
      const a = Math.atan2(y, x), mill = Math.abs(((a * 7) % 1 + 1) % 1 - .5) * .006, face = r < R * .74 ? .005 - Math.max(0, .004 - Math.abs(r - R * .42 + Math.cos(a * 4) * .009) * .35) : 0;
      return Math.max(r - R + mill, Math.abs(z) - T / 2 + .0025 + face) - .0025; };
    return (x, y, z) => {
      for (const [px, py, n, id] of piles) {
        const dx = x - px, dy = y - py; if (dx * dx + dy * dy > .05) { ydUnite(Math.sqrt(dx * dx + dy * dy) - R - .03, M.gold); continue; }
        const k = Math.round(z / T - .5); for (let i = Math.max(0, k - 1); i <= Math.min(n - 1, k + 1); i++) ydUnite(coin(dx - (ydCell(i, id, 1) - .5) * .034, dy - (ydCell(i, id, 2) - .5) * .034, z - (i + .5) * T) * .9, M.gold);
        if (k > n) ydUnite(z - n * T, M.gold); 
      }
      for (const [px, py, pz, tx, ty] of loose) { const dx = x - px, dy = y - py, dz = z - pz, w = dz - dx * tx - dy * ty, l = Math.sqrt(1 + tx * tx + ty * ty); ydUnite(coin(dx + w * tx * .3, dy + w * ty * .3, w / l) * .85, M.gold); }
    };
  }
  const ydLace = (q, a, b, w) => { const t = ((q - a) / (b - a)) * w, f = t - Math.floor(t); return Math.abs(f - .5) * 2; };   // 0..1 wave along a wound cord
  Object.assign(ydSculptures, {
    gear: { box: [.42, .5], sdf: ydChestSdf(YD_STUFF.iron, YD_STUFF.sapphire) },
    gear2: { box: [.42, .5], sdf: ydChestSdf(YD_STUFF.brass, YD_STUFF.sapphire) },
    cursed: { box: [.42, .5], sdf: ydChestSdf(YD_STUFF.violet, YD_STUFF.amethyst) },
    cursed2: { box: [.42, .5], sdf: ydChestSdf(YD_STUFF.gold, YD_STUFF.amethyst) },
    coins: { box: [.3, .2], sdf: ydCoinSdf([[-.09, -.07, 4, 1], [.09, -.09, 2, 2]], [[.02, .09, .03, .12, -.34], [.17, .05, .017, 0, .05], [-.13, .11, .017, .06, 0]]) },
    hoard: { box: [.4, .32], sdf: ydCoinSdf([[-.17, -.13, 4, 1], [.02, -.18, 7, 2], [-.04, -.01, 8, 3], [.17, -.08, 5, 4], [-.21, .06, 3, 5], [.12, .1, 4, 6]], [[-.06, .17, .034, .1, -.4], [.24, .06, .035, -.45, .1], [.03, .24, .017, .03, .04], [-.17, .2, .017, 0, .06], [.25, .18, .017, -.05, 0], [.1, .1, .15, .22, -.2]]) },
    relic: { box: [.34, .7], sdf(x, y, z) {   // a chalice: lobed foot and cup, a knot on the stem, a set of stones
      const M = YD_STUFF, r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x), lobe = Math.pow(Math.abs(Math.cos(a * 4)), .6);
      ydUnite(sdDisc(x, y, z - .015, .16, .015, .008), M.gold); ydUnite(sdRing(x, y, z - .036, .145, .011), M.brass);
      const foot = .03 + .115 * Math.pow(Math.max(0, 1 - (z - .03) / .13), 2.2) + (z < .11 ? lobe * .012 : 0); ydUnite(Math.max(r - foot, z - .2, .02 - z) * .7, M.gold);
      ydUnite(Math.max(r - .024 - .005 * Math.abs(Math.sin(z * 90)), z - .32, .1 - z) * .8, M.brass);
      ydUnite(sdEgg(x, y, z - .2, .058 + lobe * .008, .058 + lobe * .008, .036) * .8, M.gold); ydUnite(sdRing(x, y, z - .245, .03, .012), M.gold); ydUnite(sdRing(x, y, z - .155, .031, .011), M.gold);
      const h = z - .27, cup = h < 0 ? 0 : .155 * Math.pow(Math.min(1, h / .13), .45) + (h > .2 ? (h - .2) * .22 : 0);
      if (z > .24) { const shell = Math.max(r - cup - (h < .13 ? lobe * .013 : 0), z - .575, .272 - z) * .62; ydUnite(Math.max(shell, -(Math.max(r - cup + .02, .33 - z)) * .62), r < cup - .012 ? M.brass : M.gold); }
      ydUnite(sdRing(x, y, z - .575, .17, .013), M.gold); ydUnite(sdRing(x, y, z - .515, .16, .007), M.brass); ydUnite(sdRing(x, y, z - .42, .157, .008), M.brass);
      const s = Math.PI / 4, k = Math.round((a - s) / (s * 1.0)) * s + s, sx = x - Math.cos(k) * .162, sy = y - Math.sin(k) * .162, odd = Math.round((k - s) / s) & 1;
      ydUnite(sdBall(sx, sy, (z - .468) * 1, odd ? .017 : .029), odd ? M.ivory : M.ruby); if (!odd) { const q = Math.hypot(z - .468, sx * Math.sin(k) - sy * Math.cos(k)) - .031; ydUnite(Math.hypot(q, sx * Math.cos(k) + sy * Math.sin(k)) - .008, M.gold); }
    } },
    potion: { box: [.3, .56], sdf(x, y, z) {
      const M = YD_STUFF, r = Math.sqrt(x * x + y * y), [u, v] = ydFace(x, y);
      let g = sdEgg(x, y, z - .155, .175, .175, .155); g = sdMelt(g, Math.max(r - .05, Math.abs(z - .33) - .075), .09); ydUnite(g * .9, z < .262 + Math.sin(u * 30) * .004 ? M.blood : M.glass);
      ydUnite(sdRing(x, y, z - .4, .054, .016), M.glass); ydUnite(Math.max(r - .043 - (z - .4) * .12, Math.abs(z - .435) - .042) + (ydGrit(x * 40, y * 40, z * 40) - .5) * .006, M.cork);
      ydUnite(sdRing(x, y, z - .302 - Math.sin(u * 40) * .003, .058, .0085), M.twine); ydUnite(sdRing(x, y, z - .32, .056, .0085), M.twine); ydUnite(sdRing(x, y, z - .338, .057, .0085), M.twine);
      ydUnite(sdRing(x, y, z - .02, .1, .018), M.iron);   // an iron ring it stands in
      const p = sdBox(u, v - .174 + (u * u + (z - .155) ** 2) * 2.9, z - .185, .056, .009, .018, .006), q = sdBox(u, v - .174 + (u * u + (z - .155) ** 2) * 2.9, z - .185, .018, .009, .054, .006); ydUnite(Math.min(p, q) * .7, M.ivory);
      ydUnite(sdChain(u, v, z, [[.05, .035, .31], [.09, .07, .27], [.1, .1, .235]], .006), M.twine); ydUnite(sdBox(u - .105, v - .115, z - .2, .02, .006, .032, .004), M.suede);
    } },
    weapon: { box: [.34, .84], sdf(x, y, z) {   // a sword driven into the floor, leaning a little
      const M = YD_STUFF; let [u, v] = ydFace(x, y); for (let i = 0; i < 5; i++) { const a = i * 1.26 + .4, q = .09 + ydCell(i, 7, 1) * .05, h = .03 + ydCell(i, 8, 1) * .035; ydUnite(sdBox((x - Math.cos(a) * q) * .8 + z * .25, y - Math.sin(a) * q, z - h * .4, h, h * .85, h * .7, .008) + (ydGrit(x * 24, y * 24, z * 24) - .5) * .022, M.stone); }
      u -= (z - .3) * .13; const w = .046 + (z < .16 ? 0 : 0) - (.52 - z) * .012, nick = (ydGrit(z * 32, 2, u > 0 ? 3 : 8) - .62) * .03, blade = Math.max(Math.abs(u) + Math.abs(v) * 1.9 - w + Math.max(0, nick), z - .53, -z - .02) * .5;
      if (z < .56) ydUnite(Math.max(blade, -sdRod(Math.abs(u), v - .024, z, [0, 0, .12], [0, 0, .56], .0125)), M.steel);
      const bend = u * u * 1.5; ydUnite(sdBox(u, v, z - .525 + bend, .135, .022, .02, .012) * .9, M.brass); ydUnite(sdBall(Math.abs(u) - .14, v, z - .492, .029), M.brass); ydUnite(sdBox(u, v, z - .53, .045, .034, .034, .014), M.brass);
      const e = z - .555; ydUnite(Math.max(Math.hypot(u, v) - .025 - ydLace(z + u * .35, .55, .71, 7) * .006, z - .705, .54 - z) * .85, M.hide); ydUnite(sdRing(u, v, z - .7, .022, .011), M.brass);
      ydUnite(sdEgg(u, v, z - .745, .045, .034, .042), M.brass); ydUnite(sdBall(u, v - .03, z - .745, .02), M.ruby);
    } },
    armor: { box: [.38, .68], sdf(x, y, z) {   // a cuirass with its shoulders on a wooden stand
      const M = YD_STUFF, [u, v] = ydFace(x, y), au = Math.abs(u), r = Math.hypot(u, v);
      ydUnite(sdBox(u, v, z - .02, .16, .03, .02, .008), M.oak); ydUnite(sdBox(u, v, z - .02, .03, .13, .02, .008), M.oak); ydUnite(Math.max(Math.hypot(u, v) - .022, z - .3), M.post);
      const t = z - .33, belly = .125 + .055 * Math.max(0, Math.min(1, (z - .2) / .2)) - Math.max(0, z - .43) * .35, deep = .095 + .035 * Math.max(0, 1 - ((z - .38) / .16) ** 2), ridge = Math.max(0, .03 - au) * .5;
      const k = Math.sqrt((u / belly) ** 2 + (v / (deep + (v > 0 ? ridge : 0))) ** 2); let body = Math.max((k - 1) * .095, z - .53 + au * .16, .185 - z); body = sdCarve(body, sdRod(au, v, z, [.215, 0, .42], [.215, 0, .5], .07), .02);
      ydUnite(body * .8, M.steel);
      if (z > .4) ydUnite(Math.max(Math.abs(Math.sqrt((u / .078) ** 2 + (v / .07) ** 2) - 1) * .07 - .01, Math.abs(z - .535) - .028), M.steel); { const q = Math.hypot(Math.sqrt((u / .08) ** 2 + (v / .072) ** 2) * .075 - .075, z - .565) - .011; ydUnite(q, M.brass); }
      ydUnite(Math.max(Math.hypot(u, v * 1.1) - .062, Math.abs(z - .545) - .004), M.dark);
      for (let i = 0; i < 3; i++) {   // three plates over the hips
        const zc = .195 - i * .034, w = .135 + i * .017, q = Math.sqrt((u / w) ** 2 + (v / (w * .82)) ** 2); ydUnite(Math.max(Math.abs(q - 1) * w * .82 - .008, Math.abs(z - zc) - .021) * .85, M.steel); ydRivet(au - w * .7, v - w * .82 * .714, z - zc, .009, M.brass); }
      { const w = .143, q = Math.sqrt((u / w) ** 2 + (v / (w * .84)) ** 2); ydUnite(Math.max(Math.abs(q - 1) * w * .82 - .012, Math.abs(z - .222) - .017) * .85, M.hide); ydUnite(sdBox(u, v - .13, z - .222, .024, .01, .022, .005), M.brass); }
      for (let i = 0; i < 3; i++) {   // and three over each shoulder
        const px = au - .178 - i * .012, pz = z - .455 + i * .037, d = sdEgg(px, v, pz, .078 - i * .006, .088 - i * .005, .066); ydUnite(Math.max(d, -sdEgg(px, v, pz + .013, .07, .08, .06), -pz - .012 + (i ? 0 : 0)) * .85, M.steel); }
      ydUnite(sdRod(au, v, z, [.105, .085, .505], [.13, -.02, .53], .014), M.hide); ydRivet(au - .108, v - .098, z - .498, .013, M.brass);
      const d = Math.hypot(u, z - .4); if (v > 0 && d < .08) ydUnite(Math.max(Math.abs(d - .036) - .007, Math.abs(k - 1.03) * .1 - .01), M.brass);
    } },
    boots: { box: [.36, .56], sdf(x, y, z) {
      const M = YD_STUFF;
      for (const s of [-1, 1]) {
        const c = s > 0 ? .1 : -.02, X = x - s * .1, Y = y - c, lean = s > 0 ? .1 : -.05, slouch = Math.max(0, z - .2) * lean, a = X - slouch, b = Y + .055 + (s > 0 ? 0 : Math.max(0, z - .22) * .1);
        if (X * X + Y * Y > .13) { ydUnite(Math.sqrt(X * X + Y * Y) - .28, M.hide); continue; }
        const foot = sdMelt(sdEgg(X, Y - .1, z - .062, .062, .095, .05), sdEgg(X, Y + .035, z - .075, .056, .085, .062), .05), crease = Math.sin(z * 95 + X * 24 + s) * .0045 * (z > .13 && z < .3 ? 1 : .2), leg = Math.max(Math.hypot(a, b) - .056 - (z - .1) * .055 + crease, z - .36, .06 - z);
        let d = sdMelt(foot, leg, .075) + (Y > .02 && z > .07 ? Math.sin(Y * 105) * .0022 : 0);
        d = Math.max(d, .018 - z); ydUnite(d * .82, M.hide);
        ydUnite(Math.max(sdMelt(Math.hypot(X / .92, (Y - .1)) - .083, Math.hypot(X, Y + .04) - .07, .07), Math.abs(z - .014) - .013) * .85, M.black); ydUnite(sdBox(X, Y + .068, z - .02, .048, .04, .022, .01), M.black);   // sole and heel
        const q = Math.hypot(a, b), cuff = Math.max(Math.abs(q - .076 + (z - .36) * .16) - .013, Math.abs(z - .352) - .036 - Math.sin(Math.atan2(b, a) * 3 + s) * .008); ydUnite(cuff * .8, M.suede);
        if (z > .3) ydUnite(Math.max(q - .066, Math.abs(z - .352) - .004), M.dark);
        ydUnite(Math.hypot(q - .064, (z - .165 - X * .1) * .55) - .0105, M.black); ydUnite(sdBox(a - .058, b - .032, z - .168, .012, .02, .02, .004), M.brass);   // a strap with a buckle
        for (let i = 0; i < 3; i++) ydUnite(sdRod(X, Y, z, [-.024, .012 + i * .027, .128 - i * .012], [.024, .016 + i * .027, .124 - i * .012], .0065), M.suede);
      }
    } },
    bomb: { box: [.32, .66], sdf(x, y, z) {
      const M = YD_STUFF, [u, v] = ydFace(x, y), Z = z - .185, r = Math.sqrt(x * x + y * y + Z * Z);
      let b = r - .185 + (ydGrit(x * 11, y * 11, z * 11) - .5) * .012; b = Math.min(b, Math.max(Math.abs(u * .94 + Z * .34) - .009, r - .193, v - .04));   // cast in two halves
      ydUnite(b * .9, M.black); ydUnite(Math.hypot(Math.hypot(x, y) - .062, z - .366) - .013, M.iron); ydUnite(sdDisc(x, y, z - .372, .058, .03, .008), M.iron); ydUnite(sdDisc(x, y, z - .4, .04, .012, .004), M.dark);
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + .3; ydRivet(x - Math.cos(a) * .1, y - Math.sin(a) * .1, z - .34, .012, M.iron); }
      ydUnite((sdChain(u, v, z, [[0, 0, .38], [.0, .0, .45], [.03, .0, .5], [.075, .01, .53], [.12, .02, .525]], .0155) + Math.sin(z * 130 + u * 130) * .003) * .8, M.twine);
      const Zk = Z - .045, eye = Math.min(Math.hypot((Math.abs(u) - .038), Zk - .012) - .022, sdBox(u, 0, Zk + .034, .006, 1, .014, .002)); if (v > 0) { const skull = Math.min(Math.hypot(u, (Zk - .008) * 1.1) - .073, sdBox(u, 0, Zk + .066, .042, 1, .026, .008)); ydUnite(Math.max(skull, -eye, r - .1885), M.ivory); }
    } },
    charm: { box: [.34, .62], sdf(x, y, z) {   // a shield leaning on a block
      const M = YD_STUFF; let [u, v] = ydFace(x, y); ydUnite(sdBox(u - .03, v + .1, z - .06, .1, .06, .06, .012) + (ydGrit(x * 22, y * 22, z * 22) - .5) * .02, M.stone);
      v += (z - .02) * .24 - .06; const Z = z - .295, au = Math.abs(u), edge = q => { const low = Math.max(0, -Z - .02); return Math.max(au - .185 * Math.sqrt(Math.max(0, 1 - Math.pow(low / .27, 2.1))) - q + .001, Z - .225 + (au > .1 ? 0 : 0) + Math.sin(au * 17) * .012 - q, -Z - .275 - q); }, V = v + u * u * 1.4;
      const f = edge(0) * .75; ydUnite(Math.max(f, Math.abs(V) - .017) * .85, M.blue); ydUnite(Math.max(f, Math.abs(V + .012) - .012) * .85, M.oak); ydUnite((Math.hypot(f + .008, Math.max(0, Math.abs(V - .003) - .014)) - .019) * .85, M.brass);
      const c = Math.min(Math.max(au - .026 - Math.abs(Z + .01) * .07, Math.abs(Z + .02) - .19), Math.max(Math.abs(Z - .03) - .026 - au * .07, au - .135)); ydUnite(Math.max(c, Math.abs(V - .02) - .01, f + .03) * .85, M.ivory); ydUnite(sdEgg(u, V - .026, Z - .03, .045, .03, .045), M.brass);
      for (const [a, b] of [[.15, .17], [.165, .04], [.12, -.115], [.05, .19]]) ydRivet(au - a, V - .02, Z - b, .012, M.iron);
    } },
    amulet: { box: [.36, .3], sdf(x, y, z) {   // on a cushion with piping and tassels, the chain round it
      const M = YD_STUFF, ax = Math.abs(x), ay = Math.abs(y), pinch = Math.max(0, ax * ay * 5.4), h = .068 * Math.pow(Math.max(0, 1 - Math.pow(ax / .215, 3.4)), .5) * Math.pow(Math.max(0, 1 - Math.pow(ay / .2, 3.4)), .5) + .008, fold = Math.sin(Math.atan2(ay, ax) * 12) * .003 * Math.min(1, (ax + ay) * 4);
      const sink = Math.max(0, .03 - Math.hypot(x - .03, y - .03) * .16); ydUnite(Math.max(Math.abs(z - .068) - h + fold + (z > .068 ? sink : 0), Math.max(ax - .214, ay - .2)) * .55, M.velvet);
      const pi = Math.max(Math.abs(ax) - .205, Math.abs(ay) - .19); ydUnite(Math.hypot(Math.max(ax - .212, ay - .197) , z - .068 - pinch * .02) * .8 - .011 + Math.abs(Math.sin((x - y) * 75)) * .0025, M.gold);
      { const tx = ax - .23, ty = ay - .213; ydUnite(sdBall(tx, ty, z - .066, .021), M.gold); ydUnite(sdRod(tx, ty, z, [.012, .012, .055], [.026, .026, .016], .012, .02) + Math.abs(Math.sin((x + y) * 160)) * .003, M.twine); }
      const top = .128, a = Math.atan2((y + .035) / .115, (x + .02) / .135), n = 22, k = Math.round(a / (2 * Math.PI) * n), t = k / n * 2 * Math.PI, cx = -.02 + Math.cos(t) * .135, cy = -.035 + Math.sin(t) * .115, lz = z - top + .004 - (Math.cos(t) * Math.sin(t)) * .008;
      { const dx = x - cx, dy = y - cy, l = Math.hypot(Math.sin(t) * .135, Math.cos(t) * .115), px = (-Math.sin(t) * .135 * dx + Math.cos(t) * .115 * dy) / l, py = (Math.cos(t) * .115 * dx + Math.sin(t) * .135 * dy) / l; ydUnite((k & 1 ? sdRing(px * .72, py, lz, .014, .0062) : sdRing(px * .72, lz, py, .014, .0062)) * .75, M.gold); }
      const gx = x - .06, gy = y - .06, gz = z - top - .008, ga = Math.atan2(gy, gx), gr = Math.hypot(gx, gy); ydUnite(sdDisc(gx, gy, gz, .073 + Math.abs(Math.cos(ga * 4)) * .012, .013, .006), M.gold); ydUnite(sdRing(gx, gy, gz - .014, .05, .009), M.brass);
      const fa = (ga / (Math.PI / 4) - Math.floor(ga / (Math.PI / 4)) - .5) * Math.PI / 4, fr = gr * Math.cos(fa); ydUnite(Math.max(fr + (gz - .02) * .75 - .044, gz - .042, -gz) * .75, M.amethyst); { const q = ga / (Math.PI / 4), kk = Math.round(q) * Math.PI / 4; ydRivet(gx - Math.cos(kk) * .067, gy - Math.sin(kk) * .067, gz - .014, .009, M.gold); }
    } },
    lantern: { box: [.32, .68], sdf(x, y, z) {
      const M = YD_STUFF, ax = Math.abs(x), ay = Math.abs(y), m = Math.max(ax, ay);
      ydUnite(sdBox(x, y, z - .02, .142, .142, .02, .008), M.brass); ydUnite(sdBox(x, y, z - .052, .12, .12, .016, .008), M.brass); ydUnite(sdBox(ax - .118, ay - .118, z - .012, .026, .026, .016, .01), M.brass);
      const tw = Math.sin(z * 85 + Math.atan2(ay - .104, ax - .104)) * .0035; ydUnite((Math.max(Math.hypot(ax - .104, ay - .104) - .0165 + tw, Math.abs(z - .17) - .11)) * .85, M.brass);
      ydUnite(sdBox(x, y, z - .165, .088, .088, .1, .004), M.lamp);
      for (const h of [.19]) ydUnite(Math.max(Math.abs(m - .094) - .005, Math.abs(z - h) - .004, m - .1), M.brass); ydUnite(Math.max(Math.min(ax, ay) - .004, Math.abs(m - .094) - .006, Math.abs(z - .165) - .1), M.brass);
      ydUnite(sdBox(x, y, z - .278, .128, .128, .016, .008), M.brass);
      const k = Math.max(0, Math.min(1, (z - .29) / .12)), w = .112 * Math.pow(1 - k, 1.5) + .036; ydUnite(Math.max(m - w - Math.max(0, .02 - Math.abs(ax - ay)) * .5, z - .41, .285 - z) * .62, M.brass);
      ydUnite(sdDisc(x, y, z - .425, .036, .02, .006), M.brass); ydUnite(sdDisc(x, y, z - .447, .05, .008, .004), M.brass); ydUnite(sdBall(x, y, z - .463, .02), M.brass);
      const [u, v] = ydFace(x, y); ydUnite(Math.hypot(Math.hypot(u, z - .53) - .052, v) - .0115, M.iron);
    } },
    crowbar: { box: [.4, .34], sdf(x, y, z) {   // lying on a stone, claw up
      const M = YD_STUFF, [u, v] = ydFace(x, y); ydUnite(sdBox(u - .13, v + .015, z - .035, .062, .055, .045, .01) + (ydGrit(x * 22, y * 22, z * 22) - .5) * .026, M.stone);
      const w = v + u * .16, bar = (P, r) => { let d = 9; for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], a = B[0] - A[0], b = B[1] - A[1], t = Math.max(0, Math.min(1, ((u - A[0]) * a + (z - A[1]) * b) / (a * a + b * b))), p = Math.hypot(u - A[0] - a * t, z - A[1] - b * t), q = Math.abs(w); d = Math.min(d, Math.max(p, q, (p + q) * .72) - r); } return d; };
      ydUnite(bar([[-.29, .032], [.2, .115], [.255, .14], [.282, .185], [.27, .232], [.235, .25]], .029) * .85, M.iron);
      const cu = u - .2, cz = z - .238; ydUnite(Math.max(sdBox(cu, w, cz, .055, .042 + (.03 - cu) * .1, .015 + (cu + .05) * .06, .005), -(Math.max(Math.abs(w) - .012 + (cu + .02) * .2, cu - .012))) * .75, M.iron);
      ydUnite(sdBox(u + .31, w, z - .026, .045, .036, .012 + Math.max(0, u + .32) * .25, .005) * .8, M.iron);
      const t = (u + .04) * .986 + (z - .075) * .167, q = (z - .075) * .986 - (u + .04) * .167, wrap = ydLace(t + w * .25, -.1, .1, 6) * .0055; ydUnite(Math.max(Math.hypot(w, q) - .037 - wrap, Math.abs(t) - .098 - Math.sin(w * 60) * .006) * .85, M.red);
      ydUnite(sdRod(u, w, z, [.05, .03, .1], [.085, .055, .035], .013, .017), M.red);
    } }
  });
  // The fittings a room's level and the treasure family add to loot (ydTreasureRank).
  for (let n = 1; n < 7; n++) ydSculptures['stack' + n] = { box: [.12, .04 + n * .036], sdf: ydCoinSdf([[0, 0, n, 7 + n * 3]], []) };
  const ydSpikeSdf = metal => (x, y, z) => {
    const M = YD_STUFF, t = Math.max(0, z - .03) / .2, q = Math.max(Math.abs(x), Math.abs(y)), d = (Math.abs(x) + Math.abs(y)) * R2;
    ydUnite(sdBox(x, y, z - .012, .05, .05, .013, .006), M[metal]); ydUnite(sdRing(x, y, z - .032, .036, .009), M[metal]);
    ydUnite(Math.max(Math.max(q, d) - .034 * (1 - t) - .003, .02 - z, z - .235) * .8, M[metal]); ydUnite(sdRing(x, y, z - .1, .022, .007), M[metal]);
  };
  const ydGemSdf = (gem, metal = 'gold') => (x, y, z) => {   // a cut stone in a claw setting
    const M = YD_STUFF, h = z - .055, k = Math.max(Math.abs(x) + Math.abs(y) * .5, Math.abs(y) + Math.abs(x) * .5, Math.abs(h) * .8 + (Math.abs(x) + Math.abs(y)) * .62);
    ydUnite((k - .042) * .7, M[gem]); ydUnite(sdRing(x, y, z - .04, .04, .01), M[metal]); ydUnite(sdDisc(x, y, z - .012, .035, .013, .006), M[metal]);
    const a = Math.abs(x), b = Math.abs(y); ydUnite(sdRod(a, b, z, [.028, .028, .03], [.021, .021, .084], .008, .005), M[metal]);
  };
  Object.assign(ydSculptures, {
    stud: { box: [.08, .08], sdf(x, y, z) { const M = YD_STUFF; ydUnite(sdDisc(x, y, z - .01, .042, .011, .005), M.iron); ydUnite(sdEgg(x, y, z - .016, .03, .03, .036) * .8, M.steel); } },
    spike: { box: [.09, .25], sdf: ydSpikeSdf('iron') }, spike2: { box: [.09, .25], sdf: ydSpikeSdf('gold') },
    gem1: { box: [.08, .12], sdf: ydGemSdf('lamp', 'brass') }, gem2: { box: [.08, .12], sdf: ydGemSdf('sapphire') }, gem3: { box: [.08, .12], sdf: ydGemSdf('amethyst') },
    gem4: { box: [.08, .12], sdf: ydGemSdf('ruby') }, gem5: { box: [.08, .12], sdf: ydGemSdf('ivory') },
    bollard: { box: [.1, .22], sdf(x, y, z) {   // a turned post with worn hoops
      const M = YD_STUFF, r = Math.sqrt(x * x + y * y), lean = r - .04 - .008 * Math.cos(z * 34) - (z < .03 ? .012 : 0);
      ydUnite(Math.max(lean, z - .185, -z) * .8, M.post); for (const h of [.045, .15]) ydUnite(sdDisc(x, y, z - h, .053, .012, .004), M.iron);
      ydUnite(sdDisc(x, y, z - .19, .048, .012, .006), M.brass);
    } },
    handle: { box: [.13, .24], sdf: (x, y, z) => { const [u, v] = ydFace(x, y); ydUnite(Math.hypot(Math.hypot(u, (z - .1) * .75) - .062, v) - .014, YD_STUFF.iron); ydUnite(sdBall(u, v, z - .012, .024), YD_STUFF.iron); } },
    handle2: { box: [.13, .24], sdf: (x, y, z) => { const [u, v] = ydFace(x, y); ydUnite(Math.hypot(Math.hypot(u, (z - .1) * .75) - .062, v) - .014, YD_STUFF.gold); ydUnite(sdBall(u, v, z - .012, .024), YD_STUFF.gold); ydUnite(sdBall(u, v, z - .2, .024), YD_STUFF.ruby); } }
  });
  const YD_LOOT_NAMES = new Set(['weapon', 'armor', 'boots', 'bomb', 'charm', 'amulet', 'lantern', 'crowbar']);
  function ydLootName(it) {
    const kind = LOOT_KIND[it.type];
    if (kind === 'potion') return 'potion';
    if (it.item && YD_LOOT_NAMES.has(it.item.type) && kind !== 'relic') return it.item.type;
    const rich = !it.dropped && ydDecorLevel(it.x, it.y, it.type) >= 2 ? '2' : '';   // a high rank gilds the bands
    return kind === 'cursed' ? 'cursed' + rich : kind === 'relic' ? 'relic' : kind === 'gear' ? 'gear' + rich : (it.gold || 1) > 1 ? 'hoard' : 'coins';
  }
  // The model with its foot on a point, a tile being s wide, and its live fire.
  function ydLootAt(name, x, foot, s, live, u = ydUnit(), pitch = VIEW.p) {
    if (name === 'lantern') { const R = s * .55, y = foot - s * .17 * CP; ctx.save(); ctx.globalAlpha *= .55; ctx.drawImage(glowSprite('lamp', [[0, 'rgba(255,190,90,.9)'], [1, 'rgba(255,120,30,0)']]), x - R, y - R, R * 2, R * 2); ctx.restore(); }
    ydSculpt(name, x, foot, s, live, u, pitch);
    if (u !== ydUnit()) return;
    const cp = Math.cos(pitch * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
    if (name === 'bomb') ydFlame(x + s * .125, foot - s * (.525 * cp - .02 * sp) + s * .01, s * .16, s * .1, 3, ydInks('#ff7a3c', '#fff0ae'), realNow);
    if (name === 'lantern') for (const q of [-1, 1]) ydFlame(x + q * s * .064, foot - s * (.085 * cp - .064 * sp), s * .12, s * .06, 5 + q, ydInks('#ff9a3c', '#fffbe0'), realNow);
  }
  // A picture of it for the pages: the raid camera, 40 pixels.
  const ydSolidPics = new Map();
  function ydSolidPic(name) {
    let pic = ydSolidPics.get(name); if (pic) return pic;
    pic = document.createElement('canvas'); pic.width = pic.height = 40;
    const keep = ctx; ctx = pic.getContext('2d');
    try { ydLootAt(ydSculptures[name] ? name : 'gear', 20, 33, 52, false, 1, PITCH_RAID); } finally { ctx = keep; }
    ydSolidPics.set(name, pic); return pic;
  }
