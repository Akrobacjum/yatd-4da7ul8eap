  // 0.36.0: treasure and gear are solid things, built of the same small bodies
  // as the furniture and lit the same way: top light, south face mid, east dark.
  // Everything goes through W2S, so one model serves the dungeon, the pages and
  // the previews.
  const YD_OAK = ['#8f6239', '#71492e', '#4d3127'], YD_CHEST_TRIM = {
    gear: ['#c3cbd3', '#7d8796', '#4c5466'], cursed: ['#b79ad6', '#775a9c', '#483463'], gold: ['#e9c27a', '#ad7639', '#6b4730'] };
  // A flat outline (u along x, v up) with a thickness along y: cut iron, a shield.
  function ydCutOut(x, y, z, pts, d, col, edge) {
    const face = q => pts.map(p => W2S(x + p[0], q, z + p[1]));
    for (let i = 0; i < 4; i++) poly(face(y - d / 2 + d * i / 4), edge || kSh(col, .58));
    poly(face(y + d / 2), col);
  }
  // The lid of a chest: strips over a half circle, each as bright as it faces up.
  function ydChestLid(x, y, z, w, r, h, ink, cap) {
    const n = 6, at = (k, e) => { const a = Math.PI * k / n; return W2S(x + e * w / 2, y + Math.cos(a) * r, z + Math.sin(a) * h); };
    for (let k = n - 1; k >= 0; k--) poly([at(k, -1), at(k, 1), at(k + 1, 1), at(k + 1, -1)], k > 3 ? kSh(ink[0], .8) : k > 1 ? ink[0] : k ? kSh(ink[1], 1.12) : ink[1]);
    if (cap) { const side = []; for (let k = 0; k <= n; k++) side.push(at(k, 1)); poly(side, ink[2]); }
  }
  function ydChest(x, y, metal, gem) {
    const w = .52, d = .38, h = .22;
    isoBox(x, y, w, d, h, null, YD_OAK[1], YD_OAK[2]);
    const seam = (z, c) => { pLine(W2S(x - w / 2, y + d / 2, z), W2S(x + w / 2, y + d / 2, z), c, Math.max(.8, cam.s * .016)); pLine(W2S(x + w / 2, y + d / 2, z), W2S(x + w / 2, y - d / 2, z), c, Math.max(.8, cam.s * .016)); };
    if (cam.s >= 26) { seam(.075, '#3b2623'); seam(.145, '#3b2623'); }
    ydChestLid(x, y, h, w, d / 2, .15, YD_OAK, true);
    seam(h, '#2a1b1d');
    for (const s of [-1, 1]) {   // bands that run up the front and over the lid
      isoBox(x + s * .19, y + d / 2 + .006, .075, .022, h, null, metal[1], metal[2]);
      ydChestLid(x + s * .19, y, h, .075, d / 2 + .016, .166, metal, s > 0);
    }
    for (const q of [-1, 1]) isoBox(x + w / 2 + .006, y + q * .155, .02, .05, h, null, metal[1], metal[2]);
    isoBox(x, y + d / 2 + .015, .15, .04, .155, metal[0], metal[1], metal[2], .125);   // the lock
    if (gem) { const g = W2S(x, y + d / 2 + .04, .2); pKnob(g[0], g[1], cam.s * .043, gem); }
  }
  function ydCoinPile(x, y, n) {
    const put = (px, py, k, tall) => { for (let i = 0; i < tall; i++) pCyl(x + px, y + py, .082, .03, i % 2 ? '#a9712f' : '#8c5a2c', (k + i) % 2 ? '#f2cf74' : '#dfae4c', i * .034); };
    const heap = n > 1 ? [[-.16, -.12, 2], [.03, -.17, 5], [-.2, .06, 4], [.17, -.05, 3], [-.03, .03, 6], [.07, .17, 2], [-.13, .2, 1], [.23, .13, 1]] : [[-.08, -.06, 3], [.12, -.02, 1], [-.04, .13, 1]];
    heap.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach((q, k) => put(q[0], q[1], k, q[2]));
  }
  const YD_SOLIDS = {
    coins(x, y) { ydCoinPile(x, y, 1); },
    hoard(x, y) { ydCoinPile(x, y, 7); },
    gear(x, y) { ydChest(x, y, YD_CHEST_TRIM.gear, '#5b9fe0'); },
    cursed(x, y) { ydChest(x, y, YD_CHEST_TRIM.cursed, '#d19bff'); },
    relic(x, y) {   // a turned chalice: a foot, a stem with a knot, a deep cup
      const T = cam.s;
      pCyl(x, y, .15, .035, '#8d5c26', '#d99a3c'); pCyl(x, y, .1, .03, '#a8742c', '#efc068', .035);
      pCyl(x, y, .035, .2, '#a8742c', '#d99a3c', .06); pBall(x, y, .12, .055, '#d99a3c', 'rgba(80,40,0,0.35)');
      const m = lathe3D(x, y, [[.22, .035], [.26, .11], [.33, .162], [.42, .175], [.5, .162], [.56, .148]], '#d99a3c', null, null), ry = m[2] * SP;
      ctx.fillStyle = '#4d2f12'; ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a4e1a'; ctx.beginPath(); ctx.ellipse(m[0] - m[2] * .05, m[1] - ry * .2, m[2] * .86, ry * .62, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#a8742c'; ctx.lineWidth = Math.max(1.2, T * .035); ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], ry, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = Math.max(1, T * .02); ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], ry, 0, Math.PI * .55, Math.PI * 1.9); ctx.stroke();
      pBall(x + .12, y + .12, .36, .04, '#e04a5a', 'rgba(60,0,10,0.4)');
    },
    potion(x, y) {   // a round flask of glass, red up to its shoulder, a cork
      const T = cam.s, m = lathe3D(x, y, [[0, .1], [.04, .16], [.11, .185], [.19, .17], [.25, .12]], '#c23a48', null, null);
      ctx.fillStyle = '#ee7f7a'; ctx.beginPath(); ctx.ellipse(m[0], m[1], m[2], m[2] * SP, 0, 0, 7); ctx.fill();
      pCyl(x, y, .058, .12, '#8fb0c4', '#c7dde6', .27); pCyl(x, y, .078, .025, '#a9c6d6', '#e4f1f4', .38); pCyl(x, y, .046, .07, '#8a5d3a', '#c08d58', .4);
      { const c = W2S(x + .13, y + .13, .13); ctx.fillStyle = '#fff1cf'; ctx.fillRect(c[0] - T * .07, c[1] - T * .022, T * .14, T * .044); ctx.fillRect(c[0] - T * .022, c[1] - T * .065, T * .044, T * .13); }
      const g = W2S(x - .11, y + .06, .19); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(g[0], g[1], T * .02, T * .045, .3, 0, 7); ctx.fill();
    },
    weapon(x, y) {   // a sword driven into the floor
      const c = '#c6d0da';
      for (const [px, py] of [[-.07, -.02], [.06, .02], [.0, .08]]) isoBox(x + px, y + py, .1, .08, .03, '#6b6a7a', '#4d4b5b', '#373544');
      ydCutOut(x, y, .0, [[-.05, 0], [.05, 0], [.05, .44], [-.05, .44]], .03, c, '#7c8798');
      ydCutOut(x, y + .018, .02, [[-.012, 0], [.05, 0], [.05, .42], [-.012, .42]], .004, '#93a0b2');
      isoBox(x, y, .3, .075, .05, '#efc873', '#b57f3a', '#74502f', .43);
      for (const s of [-1, 1]) isoBox(x + s * .14, y, .05, .09, .075, '#efc873', '#b57f3a', '#74502f', .425);
      pCap(x, y, .48, x, y, .62, .03, '#8a4a38'); pBall(x, y, .62, .045, '#e2ae55', 'rgba(80,40,0,.4)');
    },
    armor(x, y) {   // a breastplate on its stand
      const S = ['#c5ced8', '#8592a3', '#566173'], G = ['#ecc677', '#b98440', '#74502f'];
      isoBox(x, y, .32, .24, .04, ...YD_OAK); pCyl(x, y, .035, .1, '#5a3a2c', '#7a5136', .04);
      pBox(x, y, .22, .17, .1, [S[0], S[1], S[2]], .1);
      const lift = (w0, d0, w1, d1, z0, z1, ink) => { const B = (a, b) => W2S(x + a * w0 / 2, y + b * d0 / 2, z0), U = (a, b) => W2S(x + a * w1 / 2, y + b * d1 / 2, z1);
        poly([B(-1, 1), B(1, 1), U(1, 1), U(-1, 1)], ink[1]); poly([B(1, -1), B(1, 1), U(1, 1), U(1, -1)], ink[2]); poly([U(-1, -1), U(1, -1), U(1, 1), U(-1, 1)], ink[0]); };
      lift(.24, .19, .37, .23, .2, .42, S); lift(.37, .23, .27, .17, .42, .5, S);
      isoBox(x, y, .262, .21, .06, null, G[1], G[2], .19);
      { const a = W2S(x, y + .1, .21), b = W2S(x, y + .118, .42); pLine(a, b, '#5f6b7c', Math.max(1, cam.s * .02)); pLine([a[0] - cam.s * .02, a[1]], [b[0] - cam.s * .02, b[1]], '#dfe6ea', Math.max(.8, cam.s * .014)); }
      for (const s of [-1, 1]) { pBall(x + s * .185, y, .36, .082, '#aab5c2', 'rgba(30,36,60,.42)'); }
      { const c = W2S(x, y, .5); ctx.fillStyle = '#1d1a27'; ctx.beginPath(); ctx.ellipse(c[0], c[1], cam.s * .085, cam.s * .085 * SP, 0, 0, 7); ctx.fill(); }
    },
    boots(x, y) {
      const L = ['#a9713f', '#83522f', '#573627'];
      for (const [dx, dy] of [[-.115, -.05], [.115, .05]]) {
        const a = x + dx, b = y + dy;
        isoBox(a, b + .05, .135, .3, .03, null, '#3b3542', '#282430');
        isoBox(a, b + .05, .13, .29, .075, ...L, .03);
        pDome(...W2S(a, b + .12, .1), cam.s * .062, cam.s * .05 * SP, cam.s * .05 * CP + 1, L[0]);
        isoBox(a, b - .035, .125, .13, .24, ...L, .1);
        isoBox(a, b - .035, .13, .135, .028, '#ecc677', '#b98440', '#74502f', .15);
        isoBox(a, b - .035, .15, .155, .055, '#ead0a0', '#c69c69', '#8b6748', .33);
        poly([W2S(a - .045, b - .08, .386), W2S(a + .045, b - .08, .386), W2S(a + .045, b + .01, .386), W2S(a - .045, b + .01, .386)], '#33222a');
      }
    },
    bomb(x, y) {
      pBall(x, y, 0, .19, '#454b63', 'rgba(8,8,20,.45)'); pCyl(x, y, .066, .05, '#7a8598', '#aab4c0', .33);
      const a = W2S(x, y, .38), b = W2S(x + .1, y - .1, .5), c = W2S(x, y, .54); pCurve(a, c, b, Math.max(1.4, cam.s * .03), '#d8a266');
      if (GFX.lvl > 2) pKnob(b[0], b[1], cam.s * .04, '#ffb14a'); else ydFlame(b[0], b[1] + cam.s * .02, cam.s * .15, cam.s * .1, 3, ydInks('#ff7a3c', '#fff0ae'), realNow);
    },
    charm(x, y) {   // a small shield with a cross, leaning on nothing: it stands on a foot
      const o = [[0, .03], [.12, .12], [.17, .26], [.17, .44], [0, .5], [-.17, .44], [-.17, .26], [-.12, .12]], sm = o.map(p => [p[0] * .78, .275 + (p[1] - .275) * .8]);
      isoBox(x, y - .02, .2, .14, .04, ...YD_OAK);
      ydCutOut(x, y, 0, o, .07, '#e2b35c', '#8a5a2e'); ydCutOut(x, y + .037, 0, sm, .006, '#3f78bd', '#27477c');
      ydCutOut(x, y + .045, 0, [[-.025, .13], [.025, .13], [.025, .43], [-.025, .43]], .012, '#fff0c4', '#b18b58'); ydCutOut(x, y + .045, 0, [[-.1, .29], [.1, .29], [.1, .34], [-.1, .34]], .012, '#fff0c4', '#b18b58');
    },
    amulet(x, y) {   // on a cushion, its chain laid round it
      pBox(x, y, .4, .36, .09, ['#7a4c93', '#563370', '#3b2450'], 0); for (const a of [-1, 1]) for (const b of [-1, 1]) pBall(x + a * .19, y + b * .17, .02, .035, '#e2b35c', 'rgba(80,40,0,.4)');
      const c = W2S(x - .02, y - .04, .1); pRing(c[0], c[1], cam.s * .16, cam.s * .13 * SP, Math.max(1.4, cam.s * .028), '#e2b35c');
      pCyl(x + .06, y + .06, .1, .035, '#a8742c', '#efc068', .09); pBall(x + .06, y + .06, .1, .065, '#b48cff', 'rgba(40,10,90,.45)');
    },
    lantern(x, y) {
      const G = ['#ecc677', '#b98440', '#74502f'], p = W2S(x, y, .2), R = cam.s * .5;
      ctx.save(); ctx.globalAlpha *= .55; ctx.drawImage(glowSprite('lamp', [[0, 'rgba(255,190,90,.9)'], [1, 'rgba(255,120,30,0)']]), p[0] - R, p[1] - R, R * 2, R * 2); ctx.restore();
      isoBox(x, y, .26, .26, .05, ...G); isoBox(x, y, .18, .18, .22, '#ffd98a', '#ffcf6a', '#ef9440', .05);
      { const a = W2S(x, y + .09, .07); if (GFX.lvl <= 2) ydFlame(a[0], a[1], cam.s * .13, cam.s * .08, 5, ydInks('#ff9a3c', '#fffbe0'), realNow); }
      for (const [a, b] of [[-1, 1], [1, 1], [1, -1]]) isoBox(x + a * .1, y + b * .1, .035, .035, .22, null, G[1], G[2], .05);
      isoBox(x, y, .27, .27, .035, ...G, .27);
      const e = W2S(x, y, .42), q = (a, b) => W2S(x + a * .12, y + b * .12, .305); poly([q(-1, 1), q(1, 1), e], G[1]); poly([q(1, -1), q(1, 1), e], G[2]); poly([q(-1, -1), q(-1, 1), e], G[0]);
      const r = W2S(x, y, .47); pRing(r[0], r[1], cam.s * .055, cam.s * .055, Math.max(1.2, cam.s * .025), '#e2b35c');
    },
    crowbar(x, y) {   // lying, both claws up
      const w = Math.max(1.8, cam.s * .06), a = [x - .2, y + .16], b = [x + .16, y - .2];
      const at = (t, z) => W2S(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z);
      pCurve(at(0, .03), at(-.12, .03), at(-.1, .13), w, '#9fabb9'); pRod(at(0, .03), at(1, .03), w, '#9fabb9'); pRod(at(.3, .03), at(.7, .03), w * 1.12, '#c0424a');
      pCurve(at(1, .03), at(1.24, .05), at(1.1, .2), w, '#9fabb9');
    }
  };
  function ydLootName(it) {
    const kind = LOOT_KIND[it.type];
    if (kind === 'potion') return 'potion';
    if (it.item && YD_SOLIDS[it.item.type] && it.item.type !== 'potion' && kind !== 'relic') return it.item.type;
    return kind === 'cursed' ? 'cursed' : kind === 'relic' ? 'relic' : kind === 'gear' ? 'gear' : (it.gold || 1) > 1 ? 'hoard' : 'coins';
  }
  // The same model with its foot at a screen point, a tile being s wide.
  function ydSolidAt(name, px, foot, s) {
    const o = W2S(0, 0, 0), k = s / cam.s;
    ctx.save(); ctx.translate(px, foot); ctx.scale(k, k); ctx.translate(-o[0], -o[1]); YD_SOLIDS[name](0, 0); ctx.restore();
  }
  // A picture of it for the pages: the raid camera, 40 pixels.
  const ydSolidPics = new Map();
  function ydSolidPic(name) {
    let pic = ydSolidPics.get(name); if (pic) return pic;
    pic = document.createElement('canvas'); pic.width = pic.height = 40;
    const keep = [ctx, cam.s, cam.ox, cam.oy], pitch = VIEW.p;
    ctx = pic.getContext('2d'); cam.s = 56; cam.ox = cam.oy = 0; setPitchNow(PITCH_RAID);
    try { ydSolidAt(YD_SOLIDS[name] ? name : 'gear', 20, 33, 56); } finally { [ctx, cam.s, cam.ox, cam.oy] = keep; setPitchNow(pitch); }
    ydSolidPics.set(name, pic); return pic;
  }
