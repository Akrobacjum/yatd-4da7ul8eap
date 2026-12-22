  // Spells, shots and blows. Everything is made of whole world pixels, five
  // tones to an element, and lives on the raid's own clock: a paused raid holds
  // the picture, and nothing here reads or changes the rules or their dice.
  // No effect blinks: each one swells once and dies away.
  const YD_MAGIC = {
    fire: [...YD_FIRE, '#ff8b38'], frost: ['#23478f', '#3f83d8', '#7fd0ff', '#c4f1ff', '#ffffff', '#7fc8ff'],
    shock: ['#2b3fa0', '#4f7df0', '#86c8ff', '#d3f1ff', '#ffffff', '#8cc4ff'], toxin: ['#2f5a32', '#579145', '#9ed24e', '#dcf58a', '#faffd8', '#a8dc58'],
    holy: ['#8a5426', '#d18a34', '#ffcf5c', '#ffeea0', '#fffdf0', '#ffd878'], life: ['#1d6a58', '#2fa678', '#70efa1', '#c2ffc4', '#f6fff0', '#70efa1'],
    hex: ['#3c1f78', '#6f3fc4', '#a878ff', '#dcc0ff', '#fdf4ff', '#a878ff'], shade: ['#171026', '#33214f', '#5f4292', '#9a78cf', '#dccbf6', '#7a58b8'],
    charm: ['#7c1f56', '#c93a86', '#ff74b9', '#ffb8dc', '#fff0f8', '#ff74b9'], soul: ['#1f5a63', '#3a98a0', '#7fe0d2', '#c6fff0', '#f6fffb', '#7fe0d2'],
    war: ['#541626', '#9c2436', '#e2483f', '#ff9268', '#ffe6c0', '#ff6a4a'], steel: ['#4a5064', '#7f8ba0', '#b9c8da', '#e8f2fb', '#ffffff', ''],
    dust: ['#3d3843', '#645d68', '#948b90', '#c3b8b2', '#ece3d6', ''], web: ['#5c5a70', '#8d8aa0', '#bcb9ca', '#e4e2ee', '#ffffff', '']
  };
  const ydMagic = { wave: null, shots: [], fields: [], n: 0 };
  const ydMagicWave = () => { const M = ydMagic; if (M.wave !== fl) { M.wave = fl; M.shots = []; M.fields = []; } return M; };
  // Smooth noise that repeats every 64 cells, painted once and only looked up later.
  const ydHaze = (() => {
    const N = 64, raw = n => { const v = new Float32Array(n * n); for (let i = 0; i < v.length; i++) { const h = Math.imul(i + 11 * n, 374761393) ^ Math.imul(i + 7, 668265263); v[i] = ((Math.imul(h ^ (h >>> 13), 1274126177) >>> 8) & 65535) / 65535; } return v; };
    const out = new Float32Array(N * N);
    for (const [n, k] of [[8, .6], [16, .4]]) { const v = raw(n); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x * n / N, fy = y * n / N, X = fx | 0, Y = fy | 0; let a = fx - X, b = fy - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const c = (i, j) => v[(j % n) * n + i % n];
      out[y * N + x] += k * ((c(X, Y) * (1 - a) + c(X + 1, Y) * a) * (1 - b) + (c(X, Y + 1) * (1 - a) + c(X + 1, Y + 1) * a) * b);
    } }
    return (x, y) => out[(Math.floor(y) & 63) * 64 + (Math.floor(x) & 63)];
  })();
  // Short films of whole pixels: a ball of magic that churns, and a blast that
  // opens, tears and drifts off as smoke. Frames are painted when first shown.
  const ydReels = new Map(), YD_REEL = { orb: 10, blast: 14 };
  function ydReelFrame(reel, n) {
    const { kind, R, W, ink, N } = reel, img = new ImageData(W, W), d = img.data, c = W / 2, k = n / N;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const dx = x + .5 - c, dy = y + .5 - c, r = Math.sqrt(dx * dx + dy * dy) / R; let tone = -1;
      if (kind === 'orb') {
        if (r > 1.02) continue;
        const a = k * 6.283, g = ydHaze(dx * 26 / R + Math.cos(a) * 11 + 20, dy * 26 / R + Math.sin(a) * 11 + 20), hot = 1.18 - r + (g - .5) * .95 - (dx + dy) / R * .12;
        tone = hot > .92 ? 4 : hot > .6 ? 3 : hot > .3 ? 2 : r > .84 ? 0 : 1;
      } else {
        const open = .3 + .7 * (1 - (1 - k) ** 3), s = 30 / R, g = ydHaze(dx * s - dx * s * k * .35 + 17, dy * s - dy * s * k * .35 + k * 16 + 9), g2 = ydHaze(dx * s * 2.1 + 40, dy * s * 2.1 + k * 26);
        const edge = open * (.68 + .5 * g); if (r > edge) continue;
        const gone = Math.max(0, k - .22) * 1.3; if (g * .55 + g2 * .45 < gone * (1.15 - .35 * r)) continue;   // it tears from the inside
        const hot = (1 - r / edge) * .75 + g2 * .5 + .38 - k * 1.05;
        tone = hot > .8 ? 4 : hot > .56 ? 3 : hot > .3 ? 2 : hot > .06 ? 1 : 0;
      }
      const o = (y * W + x) * 4, q = ink[tone]; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
    }
    reel.pic.getContext('2d').putImageData(img, n * W, 0); reel.done[n] = 1;
  }
  // R in CSS px; k from 0 to 1 is the place in the film.
  function ydReel(kind, el, x, y, R, k) {
    const px = R / ydUnit(); if (px < 1.5) return;
    let size = 2; while (size * 1.18 < px && size < 78) size = Math.ceil(size * 1.2);
    const id = kind + el + size; let reel = ydReels.get(id);
    if (!reel) {
      if (ydReels.size > 26) ydReels.delete(ydReels.keys().next().value);   // the oldest makes room
      const W = size * 2 + 2, N = YD_REEL[kind], pic = document.createElement('canvas'); pic.width = W * N; pic.height = W;
      ydReels.set(id, reel = { kind, R: size, W, N, pic, ink: YD_MAGIC[el].slice(0, 5).map(ydColour), done: new Uint8Array(N) });
    }
    const n = kind === 'orb' ? ((Math.floor(k) % reel.N) + reel.N) % reel.N : clamp(Math.floor(k * reel.N), 0, reel.N - 1), u = ydUnit(), w = reel.W;
    if (!reel.done[n]) ydReelFrame(reel, n);
    const old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(reel.pic, n * w, 0, w, w, ydSnapX(x - w * u / 2), ydSnapY(y - w * u / 2), w * u, w * u); ctx.imageSmoothingEnabled = old;
  }
  const ydGlowPic = c => glowSprite('magic' + c, [[0, c + 'cc'], [.3, c + '6a'], [.65, c + '20'], [1, c + '00']]);
  function ydGlow(el, x, y, R, a) {   // light in the air; none for steel and dust, none on the lowest level
    const c = YD_MAGIC[el][5]; if (!c || GFX.lvl > 2 || !(a > .02)) return;
    const op = ctx.globalCompositeOperation, was = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(.8, a);
    ctx.drawImage(ydGlowPic(c), x - R, y - R, R * 2, R * 2); ctx.globalAlpha = was; ctx.globalCompositeOperation = op;
  }
  const ydFew = n => Math.max(1, Math.round(n * [1, .7, .42, .2][GFX.lvl]));
  const ydChance = (i, s, k = 0) => ydCell(i * 3 + 1, Math.round(s * 97) + 5, k + 61);
  const ydSwell = (k, rise = .15) => k < 0 || k > 1 ? 0 : Math.min(1, k / rise) * Math.min(1, (1 - k) / .45);
  // A ring on the floor: squares along an ellipse, the front bright and its wake darker.
  function ydHoop(x, y, r, ink, a, size, gaps = 0, spin = 0) {
    if (a <= .02 || r < 2) return;
    const n = Math.min(GFX.lvl > 1 ? 34 : 84, Math.max(10, Math.round(r * 3.1 / (size * ydUnit())))), was = ctx.globalAlpha;
    ctx.globalAlpha = was * Math.min(1, a);
    for (let i = 0; i < n; i++) {
      if (gaps && (i * gaps | 0) % 5 === 4) continue;
      const q = i / n * 6.283 + spin, c = Math.cos(q), s = Math.sin(q) * SP;
      ctx.fillStyle = ink[1]; ydDot(x + c * r * .9, y + s * r * .9, size); ctx.fillStyle = ink[i % 3 ? 2 : 3]; ydDot(x + c * r, y + s * r, size + (i % 4 ? 0 : 1), size);
    }
    ctx.globalAlpha = was;
  }
  const ydPath = (pts, ink, w) => { ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  // A magic circle under the caster: two rings, a star between them, signs that turn.
  function ydSigil(x, y, r, el, k, spin, points = 6) {
    const ink = YD_MAGIC[el], a = ydSwell(k), n = ydGrain(cam.s), u = ydUnit() * n, R = r * (.55 + .45 * Math.min(1, k * 4)); if (a <= .02) return;
    if (GFX.lvl > 2) { ydHoop(x, y, R, ink, a * .7, n); return; }
    ctx.save(); ctx.globalAlpha *= a * .95;
    const at = (q, f) => [x + Math.cos(q) * R * f, y + Math.sin(q) * R * f * SP];
    ydHoop(x, y, R, ink, 1, n, 1, spin); ydHoop(x, y, R * .7, ink, .8, n, 0, -spin);
    if (GFX.lvl < 2) {
      const step = points % 2 ? 2 : points / 2 - 1 || 1; ctx.globalAlpha *= .8;
      for (let i = 0; i < points; i++) ydPath([at(spin + i / points * 6.283, .7), at(spin + (i + step) / points * 6.283, .7)], ink[1], u);
      ctx.globalAlpha /= .8; ctx.fillStyle = ink[4];
      for (let i = 0; i < points; i++) { const p = at(-spin * .7 + i / points * 6.283, .85); ydDot(p[0], p[1], n * 3, n); ydDot(p[0], p[1], n, n * 3); }
    }
    ctx.restore();
  }
  // Lightning: a broken line with side branches, a blue body and a white core.
  // It takes a new shape at most ten times a second and only ever grows dimmer.
  function ydForked(A, B, ink, seed, age, a) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = clamp(Math.round(L / 11), 3, 13), nx = -(B[1] - A[1]) / (L || 1), ny = (B[0] - A[0]) / (L || 1), s = seed + Math.floor(age * 10) * 3.1, u = ydUnit() * ydGrain(cam.s), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, w = i && i < n ? (ydChance(i, s) - .5) * Math.min(L * .3, cam.s * .55) : 0; pts.push([A[0] + (B[0] - A[0]) * t + nx * w, A[1] + (B[1] - A[1]) * t + ny * w]); }
    ctx.save(); ctx.globalAlpha *= a;
    const arms = GFX.lvl > 1 ? [] : [1, 2, 3].map(j => { const p = pts[Math.min(n - 1, Math.max(1, Math.round(n * j / 4)))], q = ydChance(j, s, 1) * 6.283, l = cam.s * (.2 + .3 * ydChance(j, s, 2)); return [p, [p[0] + Math.cos(q) * l * .5 + nx * 3, p[1] + Math.sin(q) * l * .5], [p[0] + Math.cos(q + .5) * l, p[1] + Math.sin(q + .5) * l]]; });
    ctx.globalAlpha *= .55; ydPath(pts, ink[0], u * 6); ctx.globalAlpha /= .55; ydPath(pts, ink[1], u * 4);
    arms.forEach(p => { ydPath(p, ink[1], u * 2); ydPath(p, ink[3], u); }); ydPath(pts, ink[3], u * 2); ydPath(pts, ink[4], u); ctx.restore();
  }
  // The trace of a blow: a crescent, thick in the middle, its tail falling apart.
  function ydCrescent(x, y, R, from, to, ink, thick, k, squash = .8) {
    const n = ydGrain(cam.s), u = ydUnit() * n, sweep = to - from, head = Math.min(1, k * 2.4), tail = Math.max(0, k * 1.5 - .5), m = Math.min(70, Math.ceil(Math.abs(sweep) * R / u * .9)); if (tail >= head) return;
    for (let i = 0; i <= m; i++) {
      const t = i / m; if (t < tail || t > head) continue;
      const q = from + sweep * t, body = Math.sin(Math.PI * (t - tail) / (head - tail + .001) * .82 + .3), w = Math.max(1, Math.round(thick / u * body)), c = Math.cos(q), s = Math.sin(q) * squash, old = (head - t) / head;
      for (let j = 0; j < w; j++) {
        if (old > .5 && (i + j) % 2) continue;
        ctx.fillStyle = ink[j === 0 ? 4 : j < w * .4 ? 3 : j < w * .75 ? 2 : 1]; ydDot(x + c * (R - j * u), y + s * (R - j * u), n + (j ? 1 : 0));
      }
    }
  }
  // The same given for a figure that faces right; for one that faces left it is mirrored.
  const ydBlow = (x, y, R, from, to, face, ...rest) => face < 0 ? ydCrescent(x, y, R, Math.PI - from, Math.PI - to, ...rest) : ydCrescent(x, y, R, from, to, ...rest);
  // A column of light that comes down, stands and thins out.
  function ydPillar(x, y, h, w, ink, k, seed) {
    const n = ydGrain(cam.s), u = ydUnit() * n, wide = w * (k < .15 ? k / .15 : 1 - Math.max(0, k - .45) * 1.5), half = Math.max(0, Math.round(wide / u / 2)), top = ydSnapY(y - h), foot = ydSnapY(y), a = ctx.globalAlpha;
    for (let i = -half; i <= half; i++) {
      const v = Math.abs(i) / (half + .5), g = ydHaze(i * 5 + seed * 9, k * 40), len = (foot - top) * (.72 + .28 * g) * Math.min(1, k * 6);
      ctx.globalAlpha = a * (.34 + .5 * (1 - v)); ctx.fillStyle = ink[v < .22 ? 4 : v < .55 ? 3 : 2]; ctx.fillRect(ydSnapX(x) + i * u, foot - len + v * v * h * .1, u, len - v * v * h * .03);
    }
    ctx.globalAlpha = a;
  }
  // Loose sparks of an effect: paint(i, life 0..1, dice) returns a place, a tone and a size.
  function ydMotes(count, seed, k, spread, ink, place) {
    const n = ydGrain(cam.s), was = ctx.globalAlpha;
    for (let i = 0, m = ydFew(count); i < m; i++) {
      const f = (k - spread * i / m) / (1 - spread); if (f <= 0 || f >= 1) continue;
      const p = place(i, f, j => ydChance(i, seed, j)); if (!p) continue;
      ctx.globalAlpha = was * Math.min(1, (1 - f) * 3); ctx.fillStyle = ink[p[2] ?? (f < .3 ? 4 : f < .6 ? 3 : f < .85 ? 2 : 1)]; const s = n * (p[3] ?? (i % 3 ? 1 : 2) + (f < .5 ? 1 : 0)); ydDot(p[0], p[1], s);
    }
    ctx.globalAlpha = was;
  }
  // Ice thrust up from the floor in a ring: cut crystals with a lit face, a dark
  // face and a slanted tip. With stone set, lumps of the floor heave up instead.
  function ydShards(P, T, r, count, ink, k, seed, tall = .5, stone = false) {
    const n = ydGrain(T), u = ydUnit() * n, up = Math.min(1, k * 5) * (1 - Math.max(0, k - .6) / .4), all = [];
    for (let i = 0, m = Math.max(3, ydFew(count)); i < m; i++) { const q = (i + ydChance(i, seed) * .7) / m * 6.283, d = r * (.7 + .45 * ydChance(i, seed, 1)); all.push([i, P[0] + Math.cos(q) * d, P[1] + Math.sin(q) * d * SP, q]); }
    all.sort((a, b) => a[2] - b[2]);
    const row = (x, y, a, b, c) => { if (b > a) { ctx.fillStyle = c; ctx.fillRect(x + a * u, y, (b - a) * u, u); } };
    for (const [i, x0, y0, q] of all) {
      const x = ydSnapX(x0), y = ydSnapY(y0), big = .5 + .7 * ydChance(i, seed, 2);
      if (stone) {
        const full = Math.max(2, Math.round(T * tall * .34 * big / u)), pw = 1.3 + 2.4 * ydChance(i, seed, 6), skew = (ydChance(i, seed, 7) - .5) * .9, w = Math.max(2, Math.round(full * (.7 + .5 * ydChance(i, seed, 3)))), lift = Math.round(full * .8 * Math.sin(Math.PI * Math.min(1, k * 1.8))), h = Math.round(full * Math.min(1, up * 1.4));
        ctx.fillStyle = '#120d14'; ctx.fillRect(x - w * u, y - u, w * 2 * u, u * 2);
        for (let j = 0; j < h; j++) { const v = j / full, round = 1 - v ** pw, l = Math.round(w * (skew * v - round) + (ydChance(i * 7 + j, seed, 4) - .5) * 1.6), e = Math.round(w * (skew * v + round * .9) + (ydChance(i * 7 + j, seed, 5) - .5) * 1.6), yy = y - (j + 1 + lift) * u; row(x, yy, l - 1, e + 1, ink[0]); row(x, yy, l, e, v > .7 ? ink[3] : ink[2]); row(x, yy, Math.round(l + (e - l) * (.55 + .2 * v)), e, ink[1]); }
        continue;
      }
      for (let c = 0; c < 2; c++) {   // a tall one and a short one leaning away from it
        const h = Math.round(T * tall * big * (c ? .5 : 1) * up / u), w = Math.max(1, Math.round((c ? .7 : 1) * Math.min(3.4, T * .045 / u + 1))), lean = Math.cos(q) * .3 + (c ? (i % 2 ? .4 : -.4) : 0), cut = .5 + .25 * ydChance(i, seed, 3), sx = x + (c ? (i % 2 ? w + 1 : -w - 1) * u : 0);
        for (let j = 0; j < h; j++) {
          const v = j / h, tip = Math.max(0, (v - cut) / (1 - cut)), s = Math.round(lean * j), l = s - w + Math.round(w * 1.2 * tip), e = s + w - Math.round(w * .8 * tip), yy = y - (j + 1) * u, mid = Math.round(l + (e - l) * .42);
          row(sx, yy, l - 1, e + 1, ink[0]); row(sx, yy, l, mid, ink[3]); row(sx, yy, mid, e, v < .25 ? ink[1] : ink[2]); if (tip || (j + i) % 5 === 0) row(sx, yy, mid - 1, mid, ink[4]);
        }
      }
    }
  }
  function ydCracks(P, T, r, ink, k, seed, hot) {   // the floor splits outward
    const n = ydGrain(T), u = ydUnit() * n, m = GFX.lvl > 1 ? 4 : 7, go = Math.min(1, k * 4);
    for (let i = 0; i < m; i++) {
      const pts = [[P[0], P[1]]]; let q = i / m * 6.283 + ydChance(i, seed) * .6;
      for (let j = 1; j < 5; j++) { q += (ydChance(i * 5 + j, seed, 1) - .5) * .9; const d = r * go * j / 4; pts.push([P[0] + Math.cos(q) * d, P[1] + Math.sin(q) * d * SP]); }
      ydPath(pts, '#120d14', u * 3); if (hot) { ydPath(pts, ink[1], u * 2); ydPath(pts.slice(0, 4), ink[3], u); } else ydPath(pts.map(p => [p[0], p[1] + u]), ink[2], u);
    }
  }

  /* ---- what flies ---- */
  // Chosen by the colour that the rules give to fxLine. speed: tiles a second.
  const YD_SHOTS = {
    '255,150,60': { el: 'fire', look: 'orb', r: .17, arc: .5, speed: 11, blast: 1.25, big: 1 }, '255,120,60': { el: 'fire', look: 'orb', r: .11, arc: .1, speed: 14, blast: .7 },
    '255,240,200': { el: 'steel', look: 'arrow', speed: 17, arc: .1 }, '220,200,150': { el: 'steel', look: 'arrow', speed: 17, arc: .1 }, '235,225,200': { el: 'steel', look: 'wind', speed: 20 },
    '170,215,255': { el: 'shock', look: 'bolt', blast: .6 }, '160,210,255': { el: 'shock', look: 'bolt', blast: .5 }, '150,200,255': { el: 'shock', look: 'bolt', blast: .35 },
    '150,190,215': { el: 'soul', look: 'orb', r: .12, wave: .22, speed: 8, blast: .7, glyph: 'skull' }, '200,212,228': { el: 'web', look: 'web', r: .1, arc: .35, speed: 10, blast: .5 },
    '147,208,158': { el: 'life', look: 'stream', wave: .2, speed: 7, glyph: 'plus' }, '166,199,97': { el: 'toxin', look: 'orb', r: .12, wave: .12, speed: 8, blast: .75 },
    '211,176,99': { el: 'holy', look: 'wind', speed: 12, blast: .4 }, '191,157,120': { el: 'dust', look: 'wind', speed: 14, blast: .4 },
    '215,188,128': { el: 'holy', look: 'stream', arc: .25, speed: 7 }, '255,214,140': { el: 'holy', look: 'stream', arc: .2, speed: 7, glyph: 'plus' }, '155,190,228': { el: 'frost', look: 'stream', arc: .15, speed: 8 }
  };
  // Returns the seconds of flight, so that what follows can wait for the landing.
  function fxLine(x0, y0, x1, y1, life, rgb = '255,240,200') {
    if (!fl || fl.phase !== 'raid') return 0;
    const M = ydMagicWave(), S = YD_SHOTS[rgb] || YD_SHOTS['215,188,128'], fly = S.look === 'bolt' ? .04 : clamp(Math.hypot(x1 - x0, y1 - y0) / S.speed, .14, .5), after = S.look === 'bolt' ? .42 : .45;
    M.n++; M.shots.push({ S, x0, y0, x1, y1, t: fl.time, fly, dur: fly + after, seed: M.n % 50 * .37 }); if (M.shots.length > 28) M.shots.shift();
    if (S.big) ydBurst(x1, y1, 'fire', 30, 'spray', { r: 1, wait: fly });
    else if (S.blast) ydBurst(x1, y1, { web: 'web', soul: 'ecto', holy: 'gold' }[S.el] || S.el, S.look === 'bolt' ? 14 : 10, 'spray', { r: .5, wait: fly, glyph: S.look === 'bolt' ? 'bolt' : S.glyph });
    return fly;
  }
  const ydShotAt = (f, u) => { const S = f.S, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u; return [x, y, .62 + (.5 - .62) * u + (S.arc || 0) * 4 * u * (1 - u) + (S.wave || 0) * Math.sin(u * 9 + f.seed * 5) * Math.sin(Math.PI * u)]; };
  function ydDrawShot(f, T) {
    const age = fl.time - f.t; if (age < 0 || age >= f.dur) return;
    const S = f.S, ink = YD_MAGIC[S.el], n = ydGrain(T), at = u => W2S(...ydShotAt(f, clamp(u, 0, 1))), B = at(1), u = age / f.fly, k = (age - f.fly) / (f.dur - f.fly); if (!onScreen(B, T * 6) && !onScreen(at(0), T * 6)) return;
    if (reduceMotion || GFX.lvl > 2) {   // the plain picture: where from, where to
      const A = at(0); ctx.save(); ctx.globalAlpha = 1 - age / f.dur; ydPath([A, B], ink[1], ydUnit() * 3); ydPath([A, B], ink[3], ydUnit()); ctx.restore(); return;
    }
    ctx.save();
    if (S.look === 'bolt') { const a = Math.min(1, (1 - age / f.dur) * 1.5); ydGlow(S.el, B[0], B[1], T * .9, a * .5); ydForked(at(0), B, ink, f.seed, age, a); }
    else if (S.look === 'stream') {   // a ribbon of motes from one to the other
      ydMotes(26, f.seed, age / f.dur, .5, ink, (i, v, r) => { const q = at(v * 1.05), w = Math.sin(v * 9 + i % 2 * 3.14) * T * .1; if (S.glyph && i % 6 === 0 && v < .9) { ydGlyph(S.glyph, q[0], q[1] - w, n, ink[2]); return null; } return [q[0] + (r(0) - .5) * T * .1, q[1] + w + (r(1) - .5) * T * .08]; });
      ydGlow(S.el, ...at(u), T * .5, .35 * ydSwell(age / f.dur));
    } else if (u < 1) {
      const H = at(u), back = at(u - .08), dx = H[0] - back[0], dy = H[1] - back[1];
      if (S.look === 'arrow' || S.look === 'wind') {
        for (let i = 0; i < (S.look === 'wind' ? 3 : 2); i++) { const off = (i - .5) * T * .1, a = at(u - .32 - i * .07), b = at(u - .04); ctx.globalAlpha = .55 - i * .12; ydPath([[a[0], a[1] + off], [b[0], b[1] + off]], ink[i ? 1 : 3], ydUnit() * n); }
        ctx.globalAlpha = 1; if (S.look === 'arrow') { const p = ydShotAt(f, u), wx = f.x1 - f.x0, wy = f.y1 - f.y0, wl = Math.hypot(wx, wy) || 1, L = .44; arrow3D(p[0] - wx / wl * L, p[1] - wy / wl * L, p[2], wx / wl, wy / wl, L, T, .22); }
      } else {   // a ball of magic: its wake, sparks it sheds, the light round it
        const r = Math.max(2.5, T * S.r), L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, wake = S.big ? .42 : .3, bits = ydFew(S.big ? 22 : 14);
        ydGlow(S.el, H[0], H[1], T * (S.big ? 1.15 : .75), .6);
        for (let i = bits; i > 0; i--) {
          const v = i / bits; if (u - v * wake < 0) continue;
          const q = at(u - v * wake), s = Math.max(1, Math.round((1 - v) ** 1.3 * r * 1.5 / ydUnit()));   // tongues that part from the middle line
          for (const side of [-1, 0, 1]) {
            const g = ydHaze(i * 13 + side * 21 + f.seed * 31, age * 110 + i * 5); if (side && g < .35 + v * .3) continue;
            const wob = side * r * (.35 + .9 * v * g) + (g - .5) * r * 1.5 * v, hot = v + Math.abs(side) * .22 + (g - .5) * .3; ctx.fillStyle = ink[hot < .2 ? 3 : hot < .48 ? 2 : hot < .8 ? 1 : 0];
            ydDot(q[0] + nx * wob, q[1] + ny * wob - (S.el === 'fire' ? v * r * 1.1 : 0), side ? Math.max(1, Math.round(s * .6)) : s, side ? Math.max(1, Math.round(s * .5)) : Math.max(1, Math.round(s * (.6 + .5 * g))));
          }
        }
        for (let i = 0; i < ydFew(12); i++) { const v = (age * 3.4 + i * .27) % 1, from = u - v * wake * 1.3; if (from < 0) continue; const q = at(from); ctx.fillStyle = ink[v < .35 ? 4 : v < .7 ? 3 : 2]; ydDot(q[0] + (ydChance(i, f.seed) - .5) * r * 5 * v, q[1] + (ydChance(i, f.seed, 1) - .7) * r * 5 * v + r * 3 * v * v, n * (v < .5 && i % 2 ? 2 : 1)); }
        if (S.look === 'web') { ctx.fillStyle = ink[2]; for (let i = 0; i < 6; i++) { const q = i * 1.047 + age * 9; ydDot(H[0] + Math.cos(q) * r * 1.6, H[1] + Math.sin(q) * r * 1.6, n * 2); } }
        ydReel('orb', S.el, H[0], H[1], r * 1.25, age * 16);
      }
    } else if (S.blast) {   // the landing
      ydGlow(S.el, B[0], B[1], T * S.blast * 1.5, .75 * (1 - k) ** 2); const F = W2S(f.x1, f.y1, .02);
      if (S.el !== 'dust' && S.el !== 'steel') ydHoop(F[0], F[1], T * S.blast * (.3 + .9 * (1 - (1 - k) ** 2)), ink, (1 - k) * .9, n * (S.big ? 2 : 1));
      ydReel('blast', S.el, B[0], B[1] - T * .12 * k, T * S.blast * .78, k);
    }
    ctx.restore();
  }

  /* ---- what covers tiles ---- */
  const YD_FIELDS = {
    '255,140,50': 'fire', '255,120,40': 'fire', '255,90,40': 'fire', '255,140,60': 'fire', '170,120,255': 'hex', '200,180,255': 'hex', '255,224,102': 'holy', '232,224,208': 'dust', '190,220,255': 'frost', '216,67,79': 'war',
    '220,230,255': 'web', '200,180,140': 'dust', '120,220,130': 'life', '200,210,255': 'soul', '70,56,84': 'shade', '120,90,160': 'shade', '210,220,235': 'steel', '150,200,90': 'toxin', '170,210,90': 'war', '200,170,80': 'holy', '90,150,230': 'frost', '170,210,255': 'frost',
    '200,200,180': 'steel', '120,100,80': 'dust', '170,225,255': 'frost', '176,150,110': 'dust', '170,150,120': 'dust', '225,235,240': 'web', '210,168,92': 'holy'
  };
  function fxTiles(tiles, rgb, life, wait = 0) {
    if (!fl || fl.phase !== 'raid' || !tiles || !tiles.length) return;
    const M = ydMagicWave(); let mx = 0, my = 0; tiles.forEach(t => { mx += t[0] + .5; my += t[1] + .5; }); mx /= tiles.length; my /= tiles.length;
    let far = 1; tiles.forEach(t => { far = Math.max(far, Math.hypot(t[0] + .5 - mx, t[1] + .5 - my)); });
    M.n++; M.fields.push({ tiles: tiles.map(t => [t[0], t[1], Math.hypot(t[0] + .5 - mx, t[1] + .5 - my) / far]), el: YD_FIELDS[rgb] || 'dust', t: fl.time + wait, dur: Math.max(.6, life), mx, my, far, seed: M.n % 50 }); if (M.fields.length > 14) M.fields.shift();
  }
  // Patches of light on the stone: 16 squares to a tile, the grid that stains
  // use. The noise runs on over four tiles by four, so no tile repeats its neighbour.
  const ydWeavePics = new Map(), YD_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ydWeave(el, step) {
    const id = el + step; let c = ydWeavePics.get(id); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), ink = YD_MAGIC[el];
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = ydHaze(x, y) * .75 + ydHaze(x * 3 + 5, y * 3) * .25 - .2 - step * .075 + (YD_BAYER[(y % 4) * 4 + x % 4] / 16 - .5) * .16; if (v > .1) continue; g.fillStyle = ink[v < -.16 ? 3 : v < -.02 ? 2 : 1]; g.fillRect(x, y, 1, 1); }
    ydWeavePics.set(id, c); return c;
  }
  // Each tile takes its turn as the wave runs out from the middle: up once, then slowly gone.
  const ydFieldAt = (f, d) => { const a = fl.time - f.t - d * .16; return a < 0 || a > f.dur ? 0 : Math.min(1, a / .1) * Math.min(1, (f.dur - a) / Math.min(.45, f.dur * .7)); };
  function ydFieldFloor(f, T) {
    ctx.save(); const old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    for (const [x, y, d] of f.tiles) { const a = ydFieldAt(f, d); if (a <= .03 || !onScreen(W2S(x + .5, y + .5, 0), T)) continue;
      if (GFX.lvl > 2) { ctx.globalAlpha = a * .3; ctx.fillStyle = YD_MAGIC[f.el][2]; ctx.fillRect(x * T, y * T, T, T); continue; }
      const step = Math.max(0, Math.min(4, Math.floor(a * 4.99)) - Math.round(d * 2)); ctx.globalAlpha = .2 + .42 * a; ctx.drawImage(ydWeave(f.el, step), (x & 3) * 16, (y & 3) * 16, 16, 16, x * T, y * T, T, T);
    }
    ctx.imageSmoothingEnabled = old; ctx.restore();
  }
  function ydFieldAir(f, T) {
    if (GFX.lvl > 2 || reduceMotion || detT(T) < 12) return;
    const ink = YD_MAGIC[f.el], n = ydGrain(T), most = [18, 11, 5][GFX.lvl], skip = Math.max(1, Math.ceil(f.tiles.length / most)); ctx.save();
    for (let i = f.seed % skip; i < f.tiles.length; i += skip) {
      const [x, y, d] = f.tiles[i], a = ydFieldAt(f, d), age = fl.time - f.t - d * .16; if (a <= .03) continue;
      const px = x + .25 + .5 * ydChance(i, f.seed), py = y + .25 + .5 * ydChance(i, f.seed, 1), q = W2S(px, py, 0); if (!onScreen(q, T)) continue;
      ctx.globalAlpha = Math.min(1, a * 1.5);
      if (f.el === 'fire') { ydFlame(q[0], q[1], T * (.3 + .55 * a) * (.75 + .5 * ydChance(i, f.seed, 2)), T * .42, i + f.seed, YD_FIRE, fl.time); continue; }
      if (f.el === 'frost' && i % 2) { ydShards(q, T, T * .12, 3, ink, clamp(age / f.dur, 0, 1), i + f.seed, .28); continue; }
      const flat = f.el === 'dust' || f.el === 'steel';
      for (let j = 0; j < 3; j++) { const v = age / f.dur * (1 - j * .16), h = flat ? Math.sin(Math.PI * Math.min(1, v * 1.3)) * .5 : v * 1.1; if (v <= 0 || v >= 1) continue; const p = W2S(px + (ydChance(i * 3 + j, f.seed, 3) - .5) * .9 * (.4 + v), py + (ydChance(i * 3 + j, f.seed, 4) - .5) * .7, h * (.5 + .5 * ydChance(j, i, 5))); ctx.fillStyle = ink[v < .3 ? 4 : v < .6 ? 3 : 2]; ydDot(p[0], p[1], n * (j ? 1 : 2)); }
    }
    ctx.restore();
  }

  /* ---- abilities ---- */
  // The heal's colour says whose gift it is.
  const YD_GIFT = { '#ffe9a8': 'holy', '#fff2c0': 'holy', '#bfe8ff': 'frost', '#e070b0': 'charm', '#ff8ac8': 'charm', '#e6d2ff': 'hex', '#7fb8ff': 'frost', '#c3b2ff': 'hex', '#73d6c6': 'soul', '#f2b94b': 'holy' };
  const ydGiftInk = (f, base) => YD_GIFT[f.col] || base, ydOut = k => 1 - (1 - k) ** 2;
  const YD_RAGE = ['#541626', '#a32a30', '#e2483f', '#ff8a4e', '#ffe0a8'];
  // The part that lies on the floor is painted before walls and figures.
  const AFX_FLOOR = {
    heal(f, k, P, T) { ydSigil(P[0], P[1], T * .72, ydGiftInk(f, 'life'), k, k * 2 + f.n, 4); },
    ward(f, k, P, T) { ydSigil(P[0], P[1], T * 1.5, 'frost', k, k * 1.2 + f.n, 6); ydHoop(P[0], P[1], T * (.4 + 2.2 * ydOut(k)), YD_MAGIC.frost, 1 - k, ydGrain(T) * 2); },
    exorcism(f, k, P, T) { ydSigil(P[0], P[1], T * .9, 'holy', k, k * 1.5 + f.n, 5); ydHoop(P[0], P[1], T * 1.4 * ydOut(k), YD_MAGIC.holy, 1 - k, ydGrain(T) * 2); },
    jam(f, k, P, T) { ydSigil(P[0], P[1], T * .55, 'hex', k, -k * 3 + f.n, 3); },
    rage(f, k, P, T) { const a = ydSwell(k); if (GFX.lvl < 3) for (let i = 0; i < 5; i++) { const q = Math.PI * (1 + i / 4); ydFlame(P[0] + Math.cos(q) * T * .46, P[1] + Math.sin(q) * T * .3 * SP, T * (.3 + .75 * a) * (.75 + .4 * ydChance(i, f.n)), T * .34, i + 1, YD_RAGE, fl.time); } ydCracks(P, T, T * .9, YD_MAGIC.war, k, f.n, true); ydHoop(P[0], P[1], T * 1.3 * ydOut(k), YD_MAGIC.war, 1 - k, ydGrain(T) * 2); },
    smash(f, k, P, T) { if (k < .3) return; const q = (k - .3) / .7, B = W2S(f.x2, f.y2, 0); ydCracks(B, T, T * .8, YD_MAGIC.dust, q, f.n); ydHoop(B[0], B[1], T * 1.1 * ydOut(q), YD_MAGIC.dust, 1 - q, ydGrain(T) * 2); },
    charm(f, k, P, T) { ydSigil(P[0], P[1], T * .6, ydGiftInk(f, 'hex'), k, k * 4 + f.n, 3); },
    light(f, k, P, T) { ydHoop(P[0], P[1], T * 1.9 * ydOut(k), YD_MAGIC.holy, (1 - k) * .9, ydGrain(T) * 2, 1); },
    notes(f, k, P, T) { for (const d of [0, .22]) if (k > d) ydHoop(P[0], P[1], T * 2 * ydOut((k - d) / (1 - d)), YD_MAGIC[ydGiftInk(f, 'holy')], (1 - k) * .8, ydGrain(T), 1, k * 2); },
    powder(f, k, P, T) { ydHoop(P[0], P[1], T * 1.7 * ydOut(k), YD_MAGIC.fire, 1 - k, ydGrain(T) * 3); },
    frost(f, k, P, T) { ydSigil(P[0], P[1], T * 1.1, 'hex', k, k * 1.6 + f.n, 5); },
    inferno(f, k, P, T) { ydSigil(P[0], P[1], T * 1.7, 'fire', k, k * .9 + f.n, 5); ydCracks(P, T, T * 1.3, YD_MAGIC.fire, k, f.n, true); },
    warcry(f, k, P, T) { for (const d of [0, .18, .36]) if (k > d) { const q = (k - d) / (1 - d); ydHoop(P[0], P[1], T * 2.3 * ydOut(q), YD_MAGIC.war, (1 - q) * .9, ydGrain(T) * 2); } },
    quake(f, k, P, T) { const el = f.col === 'fire' ? 'fire' : 'dust'; ydCracks(P, T, T * 1.5, YD_MAGIC[el], k, f.n, el === 'fire'); ydHoop(P[0], P[1], T * 1.9 * ydOut(k), YD_MAGIC[el], 1 - k, ydGrain(T) * 3); },
    wail(f, k, P, T) { ydHoop(P[0], P[1], T * 2.1 * ydOut(k), YD_MAGIC.soul, (1 - k) * .8, ydGrain(T) * 2, 1); },
    dread(f, k, P, T) { ydSigil(P[0], P[1], T * 1.1, 'shade', k, -k * 2 + f.n, 3); },
    totem(f, k, P, T) { ydSigil(P[0], P[1], T * 1.05, 'life', k, k * 1.4 + f.n, 4); },
    kiss(f, k, P, T) { ydSigil(P[0], P[1], T * .95, 'charm', k, k * 1.5 + f.n, 5); },
    wave(f, k, P, T) { for (const d of [0, .14, .28]) if (k > d) { const q = (k - d) / (1 - d); ydHoop(P[0], P[1], T * 2 * ydOut(q), YD_MAGIC.frost, 1 - q, ydGrain(T) * 2); } }
  };
  const ydRise = (P, T, H, count, f, k, ink, wide = .5, tall = 1.3) => ydMotes(count, f.n, k, .45, ink, (i, v, r) => { const q = i * 2.4 + v * 5 + f.n; return [P[0] + Math.cos(q) * T * wide * (1 - v * .45), P[1] + Math.sin(q) * T * wide * SP * .6 - H * tall * v]; });
  const ydFling = (P, T, count, f, k, ink, reach = .9, up = .9, base = 0) => ydMotes(count, f.n, k, .08, ink, (i, v, r) => { const q = r(0) * 6.283, d = reach * (.35 + .65 * r(1)); return [P[0] + Math.cos(q) * T * d * v, P[1] - base + Math.sin(q) * T * d * v * SP - T * up * (.6 + .8 * r(2)) * 2.6 * v * (1 - v) + base * v * v]; });
  const YD_SHIELD = ['..#####..', '.#+++++#.', '#+++o+++#', '#++ooo++#', '#+++o+++#', '#++-o-++#', '.#+-o-+#.', '.#+---+#.', '..#+-+#..', '...#+#...', '....#....'];
  Object.assign(AFX_DUR, { heal: 1, ward: .95, exorcism: .9, rage: .95, smash: .55, shield: .75, inferno: .95, warcry: .95, frost: .85, kiss: 1.1, poof: .6, slash: .42, bite: .45, lunge: .45, quake: .8, wail: .9, dread: .95, totem: .95, storm: .6, splat: .6, flurry: .5, zap: .45, powder: .75, fire: .75, puff: 1.1, light: 1.1 });
  Object.assign(TRAP_FX, { ogre: 'quake', ghost: 'wail', shade: 'dread', shaman: 'totem', bats: 'flurry', goblin: 'slash', tracker: 'lunge' });
  Object.assign(AFX_DRAW, {
    heal(f, k, P, T, H) {
      const el = ydGiftInk(f, 'life'), ink = YD_MAGIC[el], n = ydGrain(T); ydGlow(el, P[0], P[1] - H * .5, H * .85, .5 * ydSwell(k)); ctx.globalAlpha = .32 * ydSwell(k); ydPillar(P[0], P[1] + T * .1, H * 1.5, T * .7, ink, k, f.n); ctx.globalAlpha = 1;
      ydRise(P, T, H, 26, f, k, ink, .42); for (let i = 0; i < 3; i++) { const q = k * 1.35 - i * .16; if (q <= 0 || q >= 1) continue; ctx.globalAlpha = Math.min(1, (1 - q) * 3); ydGlyph('plus', P[0] + (i - 1) * T * .32, P[1] - H * (.35 + .95 * q), n + (i === 1 ? 1 : 0), ink[2]); }
    },
    ward(f, k, P, T, H) {   // a dome of cold light, plate by plate
      const ink = YD_MAGIC.frost, n = ydGrain(T), R = T * (.55 + .65 * Math.min(1, k * 3)), a = ydSwell(k); ydGlow('frost', P[0], P[1] - R * .4, R * 1.3, .4 * a);
      for (let j = 0; j < 7; j++) { const lat = j / 7 * 1.5, w = Math.cos(lat) * R, y = P[1] - Math.sin(lat) * R * 1.15, m = Math.max(3, Math.round(w * 2.6 / (5 * n * ydUnit()))); for (let i = 0; i < m; i++) { const q = (i + j % 2 * .5) / m * 6.283, s = Math.sin(q), lit = Math.abs(((q / 6.283 + j * .06 - k * 1.3) % 1 + 1) % 1 - .5) < .09; ctx.globalAlpha = a * (s > 0 ? .95 : .4); ctx.fillStyle = ink[lit ? 4 : s > 0 ? 3 : 1]; ydDot(P[0] + Math.cos(q) * w, y + s * w * SP * .8, n * (lit ? 3 : 2), n * (lit ? 3 : 1)); } }
      ctx.globalAlpha = a; for (let i = 0, m = Math.min(90, Math.round(R * 2.6 / (n * ydUnit()))); i <= m; i++) { const q = Math.PI * (1 + i / m), top = -Math.sin(q); ctx.fillStyle = ink[1]; ydDot(P[0] + Math.cos(q) * R * .96, P[1] - top * R * 1.24, n * 2); ctx.fillStyle = ink[Math.abs(i / m - k) < .12 ? 4 : 3]; ydDot(P[0] + Math.cos(q) * R, P[1] - top * R * 1.3, n * (i % 5 ? 2 : 3)); }   // its rim
    },
    shield(f, k, P, T, H, face) {
      const n = Math.max(2, Math.round(H * .062 / ydUnit())), u = ydUnit(), ink = YD_MAGIC.frost, pop = k < .12 ? .6 + k * 4 : 1.05 - .05 * k, x = P[0] + face * H * .34, y = P[1] - H * .55; ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydGlow('frost', x, y, H * .55, .5 * ydSwell(k));
      YD_SHIELD.forEach((row, j) => { for (let i = 0; i < 9; i++) { const c = row[i]; if (c === '.') continue; const gleam = Math.abs(i + j - k * 34) < 1.6; ctx.fillStyle = gleam ? '#ffffff' : c === '#' ? '#1d2c55' : c === 'o' ? '#ffd878' : c === '-' ? ink[1] : ink[2]; ydDot(x + (i - 4) * n * u, y + (j - 5) * n * u * pop, n); } });
      for (let i = 0; i < ydFew(12); i++) { const q = (i / 12 - .5) * 2.6 + (face < 0 ? Math.PI : 0), r = H * (.36 + .4 * ydOut(k)); ctx.fillStyle = ink[i % 2 ? 3 : 2]; ydDot(x + Math.cos(q) * r * .6, y + Math.sin(q) * r, ydGrain(T) * 2); }
    },
    exorcism(f, k, P, T, H) {
      const ink = YD_MAGIC.holy; ydGlow('holy', P[0], P[1] - H * .5, H, .6 * ydSwell(k)); ctx.globalAlpha = .85 * ydSwell(k, .08); ydPillar(P[0], P[1] + T * .12, H * 2.6, T * .85, ink, k, f.n); ctx.globalAlpha = 1;
      if (k > .1) ydReel('blast', 'holy', P[0], P[1] - H * .35, T * .55, (k - .1) / .9); ydRise(P, T, H, 26, f, k, ink, .55, 1.8); if (k < .7) { ctx.globalAlpha = 1 - k / .7; ydGlyph('star', P[0], P[1] - H * (1.1 + k * .5), ydGrain(T) * 2, ink[2]); }
    },
    jam(f, k, P, T) { const ink = YD_MAGIC.hex; ydGlow('hex', P[0], P[1] - T * .2, T * .6, .45 * ydSwell(k)); ydRise(P, T, T, 14, f, k, ink, .4, .9); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydGlyph('rune', P[0], P[1] - T * (.35 + .35 * ydOut(k)), ydGrain(T) * 2, ink[2]); },
    rage(f, k, P, T, H) {
      const ink = YD_MAGIC.war, a = ydSwell(k); ydGlow('war', P[0], P[1] - H * .45, H, .5 * a); ctx.globalAlpha = Math.min(1, a * 1.4);
      for (const s of [-1, 1]) for (let i = 0; i < (GFX.lvl > 1 ? 1 : 2); i++) ydFlame(P[0] + s * T * (.36 + .14 * i), P[1] + T * (.1 - .08 * i), T * (.12 + .26 * a) * (i ? .75 : 1), T * .17, i * 2 + s + 3, YD_RAGE, fl.time);   // low, and beside the body
      ctx.globalAlpha = 1; ydRise(P, T, H, 24, f, k, ink, .55, 1.7);
      for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + (i - 2) * .5, l = H * (.6 + .35 * ydOut(k)), x = P[0] + Math.cos(q) * l * .8, y = P[1] - H * .5 + Math.sin(q) * l; ctx.globalAlpha = 1 - k; ydPath([[x, y], [x + Math.cos(q) * T * .18, y + Math.sin(q) * T * .18]], ink[3], ydUnit() * ydGrain(T) * 2); }
    },
    smash(f, k, P, T, H, face) {
      const c = P[1] - H * .5, B = W2S(f.x2, f.y2, 0); if (Math.abs(B[0] - P[0]) > T * .1) face = Math.sign(B[0] - P[0]);   // towards what it breaks
      ydBlow(P[0] + face * T * .1, c, H * .75, -2.1, .9, face, YD_MAGIC.steel, T * .2, Math.min(1, k * 1.5));
      if (k > .3) { const q = (k - .3) / .7; ydReel('blast', 'dust', B[0], B[1] - T * .15, T * .55, q); ydFling(B, T, 20, f, q, YD_MAGIC.dust, .9, .7); }
    },
    sparks(f, k, P, T) { ydFling(W2S(f.x, f.y, .3), T, 20, f, k, YD_MAGIC.holy, .6, .5); },
    dodge(f, k, P, T, H, face) {
      const ink = YD_MAGIC.soul, u = ydUnit() * ydGrain(T);
      for (let i = 0; i < (GFX.lvl > 1 ? 5 : 11); i++) { const y = P[1] - H * (.08 + .085 * i), w = H * (.25 + .5 * ydChance(i, f.n)) * (1 - k), x = P[0] - face * H * (.2 + .45 * k + .2 * ydChance(i, f.n, 1)); ctx.globalAlpha = (1 - k) * .8; ctx.fillStyle = ink[i % 3 + 1]; ydBox(face > 0 ? x - w : x, y, w, u); }
    },
    charm(f, k, P, T, H) { const el = ydGiftInk(f, 'hex'), ink = YD_MAGIC[el]; ydGlow(el, P[0], P[1] - H * .5, H * .7, .45 * ydSwell(k)); ydRise(P, T, H, 24, f, k, ink, .48, 1.3); for (let i = 0; i < 3; i++) { const q = k * 5 + i * 2.094; ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydGlyph('rune', P[0] + Math.cos(q) * T * .5, P[1] - H * .5 + Math.sin(q) * T * .2, ydGrain(T), ink[2]); } },
    boots(f, k, P, T, H, face) { ydMotes(22, f.n, k, .3, YD_MAGIC.holy, (i, v, r) => [P[0] - face * H * (.1 + 1.1 * v * r(0)), P[1] - H * (.05 + .32 * r(1) * v)]); const u = ydUnit() * ydGrain(T); for (let i = 0; i < 4; i++) { ctx.globalAlpha = (1 - k) * .8; ctx.fillStyle = YD_MAGIC.holy[1 + i % 3]; const w = H * .55 * (1 - k); ydBox(P[0] - face * H * (.25 + .3 * k) - (face > 0 ? w : 0), P[1] - H * (.06 + .1 * i), w, u); } },
    light(f, k, P, T, H) { ydGlow('holy', P[0], P[1] - T * .3, T * (.8 + .8 * ydOut(k)), .6 * ydSwell(k)); ydRise(P, T, H, 24, f, k, YD_MAGIC.holy, .9, 1.1); },
    // traps
    fire(f, k, P, T) { const tiles = f.d || [[f.x - .5, f.y - .5]], a = ydSwell(k, .2), m = [9, 6, 3, 2][GFX.lvl]; for (let i = 0; i < tiles.length && i < m; i++) { const q = W2S(tiles[i][0] + .5, tiles[i][1] + .5, 0); ydGlow('fire', q[0], q[1] - T * .3, T * .8, .35 * a); ydFlame(q[0], q[1] + T * .1, T * (.35 + .95 * a), T * .62, i * 1.7 + 1, YD_FIRE, fl.time); } },
    powder(f, k, P, T, H) { const Q = W2S(f.x, f.y, f.z + .2); ydGlow('fire', Q[0], Q[1], T * 2, .8 * (1 - k) ** 2); ydReel('blast', 'fire', Q[0], Q[1] - T * .3 * k, T * 1.25, k); if (k > .3) { ctx.globalAlpha = .7; ydReel('blast', 'dust', Q[0] + T * .2, Q[1] - T * (.3 + .7 * k), T * .7, k); ctx.globalAlpha = 1; } ydFling(Q, T, 34, f, k, YD_MAGIC.fire, 1.7, 1.1); },
    zap(f, k, P, T) { const A = W2S(f.x, f.y, f.z || .7); ydGlow('shock', A[0], A[1], T * .8, .5 * (1 - k)); ydFling(A, T, 14, f, k, YD_MAGIC.shock, .6, .5); },
    storm(f, k, P, T) { const A = W2S(f.x, f.y, .7), a = 1 - k; ydGlow('shock', A[0], A[1], T, .6 * a); for (let i = 0; i < (GFX.lvl > 1 ? 2 : 4); i++) { const q = i * 1.57 + f.n; ydForked(A, [A[0] + Math.cos(q) * T * .75, A[1] + Math.sin(q) * T * .55], YD_MAGIC.shock, f.n + i, k * .6, a); } },
    puff(f, k, P, T, H) { for (let i = 0; i < 3; i++) { const v = clamp(k * 1.25 - i * .12, 0, 1); if (v <= 0 || v >= 1) continue; ctx.globalAlpha = .8; ydReel('blast', 'toxin', P[0] + (i - 1) * T * .5, P[1] - H * (.2 + .45 * v) - (i % 2) * T * .2, T * .62, v); } ctx.globalAlpha = 1; ydRise(P, T, H, 16, f, k, YD_MAGIC.toxin, .9, 1.1); },
    mist(f, k, P, T, H) { for (let i = 0; i < 3; i++) { const v = clamp(k * 1.25 - i * .12, 0, 1); if (v <= 0 || v >= 1) continue; ctx.globalAlpha = .85; ydReel('blast', 'shade', P[0] + (i - 1) * T * .28, P[1] - T * .2 - H * .8 * v, T * .45, v); } ctx.globalAlpha = 1; ydRise(P, T, H, 18, f, k, YD_MAGIC.shade, .5, 1.4); },
    gaze(f, k, P, T) { const A = W2S(f.x, f.y, f.z), B = W2S(f.x2, f.y2, .5), g = Math.min(1, k * 3.5), E = [A[0] + (B[0] - A[0]) * g, A[1] + (B[1] - A[1]) * g], ink = YD_MAGIC.holy, u = ydUnit() * ydGrain(T), w = Math.max(1, Math.round((1 - k) * 4)); ctx.globalAlpha = Math.min(1, (1 - k) * 1.8); ydGlow('holy', A[0], A[1], T * .7, .5 * (1 - k)); ydPath([A, E], ink[1], u * (w + 3)); ydPath([A, E], ink[2], u * (w + 1)); ydPath([A, E], ink[4], u * Math.max(1, w - 1)); ydMotes(18, f.n, k, .3, ink, (i, v, r) => { const t = r(0) * g; return [A[0] + (B[0] - A[0]) * t + (r(1) - .5) * T * .5 * v, A[1] + (B[1] - A[1]) * t - T * .5 * v * r(2)]; }); },
    glare(f, k, P, T) { const Q = W2S(f.x, f.y, f.z), ink = YD_MAGIC.hex, n = ydGrain(T), a = ydSwell(k); ydGlow('war', Q[0], Q[1], T * .6, .5 * a); ctx.globalAlpha = a; for (let i = 0; i < 10; i++) { const q = i * .628 + f.n, l = T * (.28 + .6 * ydOut(k)); ctx.fillStyle = ink[1 + i % 3]; ydDot(Q[0] + Math.cos(q) * l, Q[1] + Math.sin(q) * l, n * 2); ydDot(Q[0] + Math.cos(q) * l * .8, Q[1] + Math.sin(q) * l * .8, n); } for (const s of [-1, 1]) { ctx.fillStyle = '#9c2436'; ydDot(Q[0] + s * T * .1, Q[1] - T * .05, n * 5, n * 3); ctx.fillStyle = '#ffb48a'; ydDot(Q[0] + s * T * .1, Q[1] - T * .05, n * 2); } },
    toll(f, k, P, T, H) { const Q = W2S(f.x, f.y, f.z || .6), ink = YD_MAGIC.holy; ydGlow('holy', Q[0], Q[1] - H * .3, T * .9, .4 * ydSwell(k)); for (const d of [0, .18, .36]) { const q = (k - d) / (1 - d); if (q <= 0) continue; const r = T * (.3 + 1.4 * ydOut(q)), m = Math.min(48, Math.round(r / 2)); ctx.globalAlpha = 1 - q; for (let i = 0; i < m; i++) { if (i % 4 === 3) continue; const a = i / m * 6.283; ctx.fillStyle = ink[i % 2 ? 2 : 3]; ydDot(Q[0] + Math.cos(a) * r, Q[1] - H * .3 + Math.sin(a) * r * .8, ydGrain(T) * 2); } } },
    wave(f, k, P, T) { ydFling(P, T, 24, f, k, YD_MAGIC.frost, 1.5, .5); },
    // monsters
    slash(f, k, P, T, H, face) { ydBlow(P[0] + face * T * .12, P[1] - H * .5, T * .68, -1.9, .9, face, YD_MAGIC.steel, T * .15, k); ydFling([P[0], P[1] - H * .3], T, 8, f, k, YD_MAGIC.steel, .7, .3); },
    bite(f, k, P, T, H, face) { for (let i = 0; i < 3; i++) ydBlow(P[0] + face * T * (.12 + (i - 1) * .16), P[1] - H * .45, T * .45, -1.9, .7, face, YD_MAGIC.toxin, T * .07, clamp(k * 1.2 - i * .08, 0, 1), 1.1); ydFling([P[0], P[1] - H * .4], T, 16, f, k, YD_MAGIC.toxin, .7, .4); },
    lunge(f, k, P, T, H, face) { const hot = f.col !== 'steel', ink = hot ? YD_MAGIC.fire : YD_MAGIC.steel; if (hot) ydGlow('fire', P[0], P[1] - H * .3, T * .7, .45 * (1 - k)); for (let i = 0; i < 3; i++) ydBlow(P[0] + face * T * (.12 + (i - 1) * .15), P[1] - H * .3, T * .52, -1.9, .7, face, ink, T * .08, clamp(k * 1.25 - i * .1, 0, 1), 1); ydFling([P[0], P[1] - H * .2], T, 18, f, k, ink, .9, .4); },
    poof(f, k, P, T, H) { ydGlow('fire', P[0], P[1] - H * .5, T * 1.1, .65 * (1 - k) ** 2); ydReel('blast', 'fire', P[0], P[1] - H * .5, T * .8, k); ydFling([P[0], P[1] - H * .5], T, 22, f, k, YD_MAGIC.fire, 1.1, .6); },
    frost(f, k, P, T, H) {   // the lich: grave cold, bone-white spikes, souls drawn in
      const ink = YD_MAGIC.frost; ydGlow('hex', P[0], P[1] - H * .5, T * 1.2, .5 * ydSwell(k)); ydShards(P, T, T * .85, 11, ink, k, f.n, .6);
      ydMotes(28, f.n, k, .4, YD_MAGIC.hex, (i, v, r) => { const q = i * 2.4 + v * 4, d = T * 1.5 * (1 - v); return [P[0] + Math.cos(q) * d, P[1] - H * (.2 + .7 * v) + Math.sin(q) * d * SP, v < .4 ? 1 : v < .8 ? 2 : 4]; }); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydGlyph('skull', P[0], P[1] - H * (1.15 + .3 * k), ydGrain(T) * 2, YD_MAGIC.hex[2]);
    },
    kiss(f, k, P, T, H) { const ink = YD_MAGIC.charm; ydGlow('charm', P[0], P[1] - H * .5, T * 1.1, .5 * ydSwell(k)); ydRise(P, T, H, 30, f, k, ink, .85, 1.4); for (let i = 0; i < 5; i++) { const v = k * 1.4 - i * .1; if (v <= 0 || v >= 1) continue; const q = i * 1.257 + v * 4; ctx.globalAlpha = Math.min(1, (1 - v) * 3); ydBigSign('♥', P[0] + Math.cos(q) * T * .75 * v, P[1] - H * (.6 + .8 * v) + Math.sin(q) * T * .2, ink[i % 2 ? 2 : 1]); } },
    inferno(f, k, P, T, H) {
      const a = ydSwell(k), R = T * (.4 + 1.5 * ydOut(k)), m = [16, 11, 6, 3][GFX.lvl]; ydGlow('fire', P[0], P[1] - T * .3, T * 2.2, .65 * a); if (k < .7) ydReel('blast', 'fire', P[0], P[1] - H * .4, T * 1.05, k / .7);
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); for (let i = 0; i < m; i++) { const q = i / m * 6.283 + f.n; ydFlame(P[0] + Math.cos(q) * R, P[1] + Math.sin(q) * R * SP, T * (.35 + .6 * a) * (.8 + .4 * ydChance(i, f.n)), T * .4, i % 4 + 1, YD_FIRE, fl.time); } ctx.globalAlpha = 1; ydFling(P, T, 30, f, k, YD_MAGIC.fire, 2, 1);
    },
    warcry(f, k, P, T, H) { const ink = YD_MAGIC.war, Q = [P[0], P[1] - H * .75]; ydGlow('war', Q[0], Q[1], T, .45 * ydSwell(k)); for (const d of [0, .15, .3]) { const q = (k - d) / (1 - d); if (q <= 0) continue; ctx.globalAlpha = 1 - q; for (const s of [-1, 1]) ydCrescent(Q[0], Q[1], T * (.35 + 1.1 * ydOut(q)), s > 0 ? -.7 : Math.PI - .7, s > 0 ? .7 : Math.PI + .7, ink, T * .07, .42, 1); } ctx.globalAlpha = 1; ydRise(P, T, H, 22, f, k, ink, .7, 1.5); },
    quake(f, k, P, T) { const el = f.col === 'fire' ? 'fire' : 'dust', ink = YD_MAGIC[el]; if (el === 'fire') { ydGlow('fire', P[0], P[1], T * 1.7, .55 * ydSwell(k)); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); for (let i = 0; i < [8, 5, 3, 0][GFX.lvl]; i++) { const q = i * .785 + f.n; ydFlame(P[0] + Math.cos(q) * T, P[1] + Math.sin(q) * T * SP, T * .5 * ydSwell(k), T * .3, i % 4, YD_FIRE, fl.time); } ctx.globalAlpha = 1; } ydShards(P, T, T * 1.05, 12, YD_MAGIC.dust, k, f.n, .55, true); ydFling(P, T, 30, f, k, ink, 1.7, .9); },
    wail(f, k, P, T, H) {   // a cry one can see: arcs of cold light and torn wisps
      const ink = YD_MAGIC.soul, Q = [P[0], P[1] - H * .7]; ydGlow('soul', Q[0], Q[1], T * 1.1, .5 * ydSwell(k)); for (const d of [0, .16, .32]) { const q = (k - d) / (1 - d); if (q <= 0) continue; const r = T * (.3 + 1.3 * ydOut(q)), m = Math.min(46, Math.round(r / 1.8)); ctx.globalAlpha = (1 - q) * .9; for (let i = 0; i < m; i++) { const a = i / m * 6.283, w = Math.sin(a * 7 + k * 12) * T * .05; ctx.fillStyle = ink[i % 3 + 1]; ydDot(Q[0] + Math.cos(a) * (r + w), Q[1] + Math.sin(a) * (r + w) * .7, ydGrain(T) * (i % 4 ? 1 : 2) + 1); } } ctx.globalAlpha = 1; ydRise(P, T, H, 20, f, k, ink, 1, 1.4);
    },
    dread(f, k, P, T, H) {   // shadow climbs out of the floor in tendrils
      const ink = YD_MAGIC.shade, n = ydGrain(T), grow = Math.min(1, k * 3) * (1 - Math.max(0, k - .65) / .35); ydGlow('shade', P[0], P[1] - H * .4, T, .4 * ydSwell(k));
      for (let i = 0; i < (GFX.lvl > 1 ? 4 : 8); i++) { const q = i * .785 + f.n, x = P[0] + Math.cos(q) * T * .75, y = P[1] + Math.sin(q) * T * .75 * SP, m = Math.round(H * (.6 + .5 * ydChance(i, f.n)) * grow / (ydUnit() * n * 2)); for (let j = 0; j < m; j++) { const v = j / m, bend = Math.sin(v * 5 + k * 8 + i) * T * .12 * v - Math.cos(q) * T * .4 * v * v; ctx.fillStyle = ink[v > .8 ? 3 : v > .5 ? 2 : 1]; ydDot(x + bend, y - j * ydUnit() * n * 2, Math.max(n, Math.round(n * 5 * (1 - v)))); } }
      ydRise(P, T, H, 20, f, k, YD_MAGIC.hex, .8, 1.2);
    },
    totem(f, k, P, T, H) { const ink = YD_MAGIC.life; ydGlow('life', P[0], P[1] - H * .5, T, .45 * ydSwell(k)); ydRise(P, T, H, 28, f, k, ink, .8, 1.5); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydGlyph('skull', P[0], P[1] - H * (1.1 + .35 * k), ydGrain(T) * 2, ink[2]); },
    splat(f, k, P, T) { ydReel('blast', 'toxin', P[0], P[1] - T * .25, T * .85, k); ydFling(P, T, 26, f, k, YD_MAGIC.toxin, 1.4, .8); },
    flurry(f, k, P, T, H) { for (let i = 0; i < 4; i++) ydCrescent(P[0] + Math.cos(i * 1.9) * T * .3, P[1] - H * .55 + Math.sin(i * 1.9) * T * .2, T * .32, i * 1.7, i * 1.7 + 2.4, YD_MAGIC.shade, T * .06, clamp(k * 1.3 - i * .08, 0, 1), 1); ydRise(P, T, H, 14, f, k, YD_MAGIC.shade, .8, .9); }
  });
  // The thrown things keep their own drawings; what they do on landing is new.
  { const draw = AFX_DRAW.throw, breaks = { bomb: ['fire', 1.2], flask: ['toxin', .8], potion: ['life', .3] };
    AFX_DRAW.throw = function (f, k, P, T, H, face) {
      const how = breaks[f.d]; if (!how) return draw(f, k, P, T, H, face);
      const A = W2S(f.x, f.y, 1), B = W2S(f.x2, f.y2, .3), n = ydGrain(T), at = q => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q - Math.sin(Math.PI * q) * T * 1.1];
      if (k < .5) {
        const q = k * 2, p = at(q);
        if (f.d === 'bomb') { ydMotes(16, f.n, q, 0, YD_MAGIC.fire, (i, v, r) => { const b = at(Math.max(0, q - r(0) * .3)); return [b[0] + (r(1) - .5) * T * .2, b[1] - T * .1 * r(2), 1 + Math.floor(r(3) * 4), 1 + Math.round(r(4))]; }); ctx.fillStyle = '#120f18'; ydDot(p[0], p[1], n * 9, n * 7); ydDot(p[0], p[1], n * 7, n * 9); ctx.fillStyle = '#3c3a4a'; ydDot(p[0], p[1], n * 6); ctx.fillStyle = '#9a98ac'; ydDot(p[0] - n, p[1] - n, n * 2); ydGlow('fire', p[0], p[1] - T * .12, T * .4, .6); ctx.fillStyle = '#ffe08a'; ydDot(p[0] + n * 2, p[1] - n * 5, n * 2); }
        else ydHealthFlask(ctx, p[0], p[1] + T * .14, T * .31);
      } else { const q = (k - .5) * 2, [el, r] = how; ydGlow(el, B[0], B[1], T * r * 1.5, .7 * (1 - q) ** 2); ydHoop(B[0], B[1] + T * .2, T * r * 1.1 * ydOut(q), YD_MAGIC[el], 1 - q, n * 2); ydReel('blast', el, B[0], B[1], T * r * .75, q); ydFling(B, T, 24 * r, f, q, YD_MAGIC[el], 1.2 * r, .7); }
    };
    AFX_DUR.throw = .7;
  }

  /* ---- passes ---- */
  const ydAfxAge = f => (fl.time - f.sim) / f.dur;
  function ydAfxSpot(f) { let x = f.x, y = f.y; if (f.hid >= 0) { const h = fl.heroes[f.hid]; if (h && !h.dead && !h.gone) { const p = heroPos(h); x = p.x; y = p.y; } } else if (f.m && f.m.gx !== undefined) { x = f.m.gx; y = f.m.gy; } return [x, y]; }
  function ydMagicFloor(T) {   // called in floor space, before the walls
    if (fl.phase !== 'raid') return; const M = ydMagicWave(); M.fields = M.fields.filter(f => fl.time - f.t < f.dur + .2);
    for (const f of M.fields) if (fl.time >= f.t) ydFieldFloor(f, T);
    if (GFX.lvl > 2) return;
    ctx.save(); screenT();
    for (const f of AFX) { const paint = f.on && AFX_FLOOR[f.kind]; if (!paint) continue; const k = ydAfxAge(f); if (k < 0 || k >= 1) continue; const P = W2S(...ydAfxSpot(f), 0); if (!onScreen(P, T * 4)) continue; ctx.save(); paint(f, k, P, T); ctx.restore(); }
    ctx.restore();
  }
  function ydMagicAir(T) { const M = ydMagicWave(); for (const f of M.fields) if (fl.time >= f.t) ydFieldAir(f, T); M.shots = M.shots.filter(f => fl.time - f.t < f.dur); for (const f of M.shots) ydDrawShot(f, T); }
  // Fire and magic light the room: the pools on the floor, the halo in the air and
  // the figures nearby. The strongest few only, and none on the two lowest levels.
  const YD_CAST = new Set(['cast', 'rally']), YD_AFX_LAMP = { heal: ['life', 1.6], ward: ['frost', 2.4], exorcism: ['holy', 2.4], rage: ['war', 1.8], shield: ['frost', 1.3], charm: ['hex', 1.5], light: ['holy', 2.8], powder: ['fire', 3.4], frost: ['hex', 2.4], inferno: ['fire', 3.6], poof: ['fire', 2], kiss: ['charm', 2.2], warcry: ['war', 2.2], wail: ['soul', 2.2], dread: ['shade', 1.6], totem: ['life', 2], storm: ['shock', 2.6], jam: ['hex', 1.3], notes: ['holy', 1.8], splat: ['toxin', 1.6] };
  function ydSpellLamps(T) {
    if (fl.phase !== 'raid' || GFX.lvl > 1 || reduceMotion || detT(T) < 14) return;
    const A = ydArchitecture, M = ydMagicWave(), found = [];
    const add = (x, y, z, el, radius, power) => { const color = YD_MAGIC[el][5]; if (color && power > .06) found.push({ gx: x, gy: y, z, room: roomOf(Math.floor(x), Math.floor(y)), color, radius, power: Math.min(1, power), prop: true, spell: true }); };
    for (const f of M.shots) { const age = fl.time - f.t, u = age / f.fly, S = f.S, big = S.big ? 1.5 : 1; if (age < 0 || S.look === 'arrow' || S.look === 'wind') continue; if (u < 1 && S.look !== 'bolt') { const p = ydShotAt(f, u); add(p[0], p[1], p[2], S.el, 1.7 * big, Math.min(1, u * 5) * .85); } else if (S.blast) { const k = clamp((age - f.fly) / (f.dur - f.fly), 0, 1); add(f.x1, f.y1, .5, S.el, (1.6 + S.blast) * big, (1 - k) ** 1.5); } }
    for (const f of M.fields) if (fl.time >= f.t) add(f.mx, f.my, .4, f.el, Math.min(4.5, 1.2 + f.far), ydFieldAt(f, .3) * .8);
    for (const f of AFX) { if (!f.on) continue; const k = ydAfxAge(f), L = f.kind === 'throw' ? k > .5 && f.d === 'bomb' ? ['fire', 3] : null : f.kind === 'quake' ? f.col === 'fire' ? ['fire', 2.8] : null : YD_AFX_LAMP[f.kind]; if (!L || k < 0 || k >= 1) continue; const p = f.kind === 'throw' ? [f.x2, f.y2] : ydAfxSpot(f), el = f.kind === 'heal' || f.kind === 'charm' || f.kind === 'notes' ? ydGiftInk(f, L[0]) : L[0]; add(p[0], p[1], .6, el, L[1], f.kind === 'throw' ? (1 - k) * 2 : ydSwell(k)); }
    const caster = (o, x, y) => { if (!(o.cueUntil > fl.time) || !YD_CAST.has(o.actionCue) || o.type === 'spider') return; const k = (fl.time - o.cueAt) / Math.max(.05, o.cueUntil - o.cueAt); add(x, y, .8, YD_CAST_EL[o.cueInk || ydSpellInk[o.type]] || 'frost', 1.7, ydSwell(k, .3) * .8); };
    fl.heroes.forEach(h => { if (!h.dead && !h.fled && !h.gone) { const p = heroPos(h); caster(h, p.x, p.y); } }); fl.items.forEach(m => { if (MONSTERS[m.type] && m.hp > 0) caster(m, m.gx ?? m.x + .5, m.gy ?? m.y + .5); });
    found.sort((a, b) => b.power * b.radius - a.power * a.radius); found.length = Math.min(found.length, GFX.lvl ? 4 : 8);
    for (const l of found) { A.active.push(l); if (A.byRoom[l.room]) A.byRoom[l.room].lamps.push(l); }
  }
  const YD_CAST_EL = { frost: 'frost', holy: 'holy', life: 'life', charm: 'charm', fire: 'fire', spirit: 'hex', iron: 'frost', toxin: 'toxin' };
