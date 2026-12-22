  // Surfaces of the things a player builds: traps, fittings and furniture. Every solid face keeps its own
  // colour and shape and gets the matter it is made of on top: wood grain and knots, scratched and rusting
  // iron, tarnished brass, pitted stone, cracked bone, worn paint. Side faces collect dirt at the floor and
  // lose their edge at the top. The rooms themselves are never touched: the layer is on only while an item draws.
  const ydSkin = (() => {
    const N = 96, PER = 48;   // texels of a sheet, texels of a tile
    const sheets = {}, kinds = new Map();
    let depth = 0, home = null, ox = 0, oy = 0, fx = 0, fy = 0;
    const cell = (x, y, px, py, s) => ydCell(((x % px) + px) % px, ((y % py) + py) % py, s);
    // smooth noise that repeats with the sheet: (cx, cy) texels in a cell
    function haze(x, y, cx, cy, s) {
      const px = N / cx, py = N / cy, u = x / cx, v = y / cy, X = Math.floor(u), Y = Math.floor(v);
      let a = u - X, b = v - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const p = cell(X, Y, px, py, s), q = cell(X + 1, Y, px, py, s), r = cell(X, Y + 1, px, py, s), t = cell(X + 1, Y + 1, px, py, s);
      return p + (q - p) * a + (r + (t - r) * a - p - (q - p) * a) * b;
    }
    const DARK = [10, 6, 14], LIT = [255, 236, 206];
    // each returns [colour, alpha] for a texel
    const tone = (v, d, l) => v < 0 ? [DARK, Math.min(d, -v * d)] : [LIT, Math.min(l, v * l)];
    const MATTER = {
      wood(x, y) {
        const kx = (x % 48) - 31, ky = (y % 32) - 17, k = Math.sqrt(kx * kx * .32 + ky * ky), bend = 5 * Math.exp(-k * k / 60) * Math.sign(ky || 1);
        const g = haze(x, y + bend + N, 24, 2, 1) * .55 + haze(x, y + bend + N, 12, 1, 2) * .45;
        if (k < 2.2) return [DARK, .5]; if (k < 3.4) return [LIT, .16];
        if (haze(x, y, 32, 1, 3) > .9) return [DARK, .42];
        return tone((g - .5) * 2.7, .46, .24);
      },
      iron(x, y) {
        const b = haze(x, y, 12, 12, 4) * .6 + haze(x, y, 4, 4, 5) * .4, rust = haze(x, y, 16, 8, 6) * .65 + haze(x, y, 3, 3, 7) * .35;
        if (rust > .75) return [[128, 72, 46], Math.min(.5, (rust - .71) * 4.5)];
        const s = (x + (y >> 2)) % N, scar = cell(Math.floor(s / 6), y, 16, N, 8);
        if (scar > .982) return [LIT, .28]; if (scar < .016) return [DARK, .34];
        return tone((b - .5) * 2.4 + (cell(x, y, N, N, 9) - .5) * .5, .42, .2);
      },
      brass(x, y) {
        const b = haze(x, y, 8, 8, 10) * .6 + haze(x, y, 3, 3, 11) * .4;
        if (b < .32) return [[50, 58, 34], Math.min(.5, (.36 - b) * 4)];
        if (cell(Math.floor(((x + (y >> 1)) % N) / 4), y, 24, N, 12) > .975) return [LIT, .36];
        return tone((b - .52) * 2.2 + (cell(x, y, N, N, 13) - .5) * .4, .34, .28);
      },
      stone(x, y) {
        const b = haze(x, y, 16, 16, 14) * .4 + haze(x, y, 6, 6, 15) * .35 + haze(x, y, 2, 2, 16) * .25, c = Math.abs(haze(x, y, 24, 24, 17) + haze(x, y, 6, 6, 18) * .3 - .65);
        if (c < .012) return [DARK, .5]; if (c < .026) return [LIT, .1];
        const p = cell(x, y, N, N, 19); if (p > .965) return [DARK, .42]; if (p < .03) return [LIT, .24];
        if (haze(x, y, 32, 16, 20) > .84) return [[62, 80, 58], .2];
        return tone((b - .5) * 2.8, .42, .2);
      },
      bone(x, y) {
        const b = haze(x, y, 12, 6, 21) * .6 + haze(x, y, 3, 3, 22) * .4, c = Math.abs(haze(x, y, 32, 8, 23) - .5);
        if (c < .02) return [[92, 58, 40], .5];
        if (b < .4) return [[126, 86, 46], Math.min(.42, (.42 - b) * 2.6)];
        return tone((b - .55) * 1.6, .24, .3);
      },
      cloth(x, y) {
        const b = haze(x, y, 16, 16, 24) * .7 + haze(x, y, 4, 4, 25) * .3, w = (x + (y >> 1)) % 3 === 0 ? -.3 : (y % 3 === 0 ? .16 : 0);
        if (haze(x, y, 8, 8, 26) > .86) return [DARK, .34];
        return tone((b - .52) * 1.9 + w, .38, .2);
      },
      // dirt climbing from the floor: one sheet row = the height of a skirt (24 texels, 4 of them)
      grime(x, y) {
        const v = (y % 24) / 24, n = haze(x, y, 12, 12, 27) * .5 + haze(x, y, 3, 3, 28) * .5, k = v * 1.25 + n * .9 - .95;
        return k > 0 ? [[17, 11, 12], Math.min(.6, k * 1.15)] : [DARK, 0];
      },
      // the edge that hands, boots and blades have polished: two texels high
      edge(x, y) { const n = haze(x, 0, 6, 6, 29) * .5 + cell(x, 0, N, N, 30) * .5; return y % 2 ? n > .6 ? [LIT, .26] : [DARK, 0] : n > .36 ? [LIT, .5] : [DARK, .3]; }
    };
    function sheet(kind) {
      if (sheets[kind]) return sheets[kind];
      const c = document.createElement('canvas'); c.width = c.height = N;
      const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const [q, a] = MATTER[kind](x, y), o = (y * N + x) * 4;
        d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = Math.round(255 * Math.max(0, a));
      }
      g.putImageData(im, 0, 0);
      return sheets[kind] = g.createPattern(c, 'repeat');
    }
    // What a colour is made of in this game. Light, glass and glowing things stay clean.
    function matter(col) {
      let k = kinds.get(col); if (k !== undefined) return k;
      const r = parseInt(col.slice(1, 3), 16) / 255, g = parseInt(col.slice(3, 5), 16) / 255, b = parseInt(col.slice(5, 7), 16) / 255;
      const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, c = hi - lo, s = c ? c / (1 - Math.abs(2 * l - 1)) : 0;
      const h = !c ? 0 : (hi === r ? ((g - b) / c + 6) % 6 : hi === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60;
      if (l < .055 || l > .93) k = null;
      else if (s < .17) k = l > .7 ? 'bone' : h > 200 && h < 250 && s > .1 && l < .34 ? 'iron' : 'stone';
      else if (h > 185 && h < 212 && s > .22 && l > .3) k = null;   // water, ice
      else if (h > 200 && h < 270 && s < .5) k = 'iron';
      else if (h >= 28 && h < 56 && l > .4 && l < .8 && s > .45 && s < .9) k = 'brass';
      else if (h >= 16 && h < 58 && l > .58 && s < .62) k = 'bone';
      else if (h >= 30 && h < 56 && l > .4 && s > .34) k = s > .95 && l > .7 ? null : 'brass';
      else if (h >= 8 && h < 48 && l < .6) k = s > .8 && l > .45 ? null : 'wood';
      else k = h > 70 && h < 185 && s > .4 && l > .4 || l > .6 && s > .5 || s > .85 && l > .5 ? null : 'cloth';
      if (kinds.size > 900) kinds.clear(); kinds.set(col, k); return k;
    }
    const F = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, P = CanvasRenderingContext2D.prototype, fill = P.fill, fillRect = P.fillRect;
    // Turns a sheet, unless it already lies that way: the shapes of one thing mostly share it.
    function put(p, a, b, c, d, e, f) {
      if (p.kA === a && p.kE === e && p.kF === f && p.kB === b && p.kC === c && p.kD === d) return p;
      F.a = p.kA = a; F.b = p.kB = b; F.c = p.kC = c; F.d = p.kD = d; F.e = p.kE = e; F.f = p.kF = f; p.setTransform(F); return p;
    }
    // Any other solid shape: the matter lies in the plane the shape is drawn in. paint: fill or fillRect, a: its arguments.
    function coat(g, paint, a) {
      const col = g.fillStyle, kind = typeof col === 'string' && col.length === 7 ? matter(col) : null;
      if (!kind) return paint.apply(g, a);
      paint.apply(g, a);
      const shade = g.shadowBlur > 0, m = g.getTransform(), b = m.b, size = Math.sqrt(Math.abs(m.a * m.d - b * m.c)) / DPR, soft = g.imageSmoothingEnabled, sh = shade ? g.shadowColor : null, p = sheet(kind);
      if (size > 4) put(p, 1 / PER, 0, 0, 1 / PER, 0, 0);
      else { const k = cam.s / PER, flat = Math.abs(b) > 1e-6; put(p, k, 0, 0, k, flat ? fx : ox, flat ? fy : oy); }
      if (shade) g.shadowColor = 'rgba(0,0,0,0)';
      if (soft) g.imageSmoothingEnabled = false;
      g.fillStyle = p; paint.apply(g, a); g.fillStyle = col;
      if (soft) g.imageSmoothingEnabled = true;
      if (shade) g.shadowColor = sh;
    }
    // A canvas that things are drawn on gets these two for good: taking them on and off for every thing costs more.
    function hookFill(...a) { if (this === home) coat(this, fill, a); else fill.apply(this, a); }
    function hookRect(...a) { if (this === home) coat(this, fillRect, a); else fillRect.apply(this, a); }
    const api = {
      on: false,
      // A flat face of four corners on the screen: a to b along the grain, a to d down. up: it stands on its lower edge.
      face(q, col, up) {
        const g = home, [A, B, C, D] = q, ux = B[0] - A[0], uy = B[1] - A[1], vx = D[0] - A[0], vy = D[1] - A[1], L = Math.hypot(ux, uy), H = Math.hypot(vx, vy);
        poly2(g, q, col); if (L < 1.5 || H < 1.5) return;
        const kind = col.length === 7 && col[0] === '#' && matter(col.toLowerCase()); if (!kind) return;
        const T = cam.s, k = 1 / PER, along = L >= H * .8 || kind !== 'wood';
        // world length of the two edges, so that texels keep one size on every face
        const wu = up ? L / (T * Math.hypot(R2, R2 * SP)) : L / (T * Math.hypot(R2, R2 * SP)), wv = up ? H / (T * CP) : H / (T * Math.hypot(R2, R2 * SP));
        const iu = 1 / Math.max(.02, wu) * k, iv = 1 / Math.max(.02, wv) * k, s = Math.floor((A[0] - ox + A[1] - oy) / T * 7) * 11;
        const go = (x0, y0, x1, y1, x2, y2, x3, y3) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); };
        const a = ux * iu, b = uy * iu, c = vx * iv, d = vy * iv, p = sheet(kind), soft = g.imageSmoothingEnabled, shade = g.shadowBlur > 0 ? g.shadowColor : null;
        if (shade) g.shadowColor = 'rgba(0,0,0,0)';
        g.imageSmoothingEnabled = false;
        go(A[0], A[1], B[0], B[1], C[0], C[1], D[0], D[1]);
        g.fillStyle = along ? put(p, a, b, c, d, A[0] + a * s, A[1] + b * s) : put(p, c, d, a, b, A[0] + c * s, A[1] + d * s); fill.call(g);
        if (T >= 30 && up && !GFX.lvl) {
          const px = 24 * k / Math.max(.02, wv), top = Math.max(0, 1 - Math.min(px, .8)), x0 = A[0] + vx * top, y0 = A[1] + vy * top, r = (1 - top) / 24;
          if (H > 5) { go(x0, y0, B[0] + vx * top, B[1] + vy * top, C[0], C[1], D[0], D[1]); g.fillStyle = put(sheet('grime'), a, b, vx * r, vy * r, x0, y0); fill.call(g); }
          if (H > 6) { const w = Math.min(.3, 2 * k / Math.max(.02, wv)), n = w / 2; go(A[0], A[1], B[0], B[1], B[0] + vx * w, B[1] + vy * w, A[0] + vx * w, A[1] + vy * w); g.fillStyle = put(sheet('edge'), a, b, vx * n, vy * n, A[0], A[1]); fill.call(g); }
        }
        g.fillStyle = col; g.imageSmoothingEnabled = soft; if (shade) g.shadowColor = shade;
      },
      // Draws an item at (x, y) of the map with the layer on.
      wear(x, y, fn) {
        const real = ctx.isPen ? ctx._target() : ctx;
        if (depth || GFX.lvl > 1 || detT(cam.s) < 21 || !(real instanceof CanvasRenderingContext2D)) return fn();
        const p = W2S(x, y, 0); ox = p[0]; oy = p[1]; fx = x * cam.s; fy = y * cam.s;
        depth++; home = real; api.on = !ctx.isPen;
        if (real.fill !== hookFill) { real.fill = hookFill; real.fillRect = hookRect; }
        try { return fn(); } finally { depth--; home = null; api.on = false; }
      }
    };
    function poly2(g, q, col) { g.fillStyle = col; g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); fill.call(g); }
    // Loot is sculpted (loot_solids.js), monsters are pixel figures: neither needs the layer.
    const bare = t => MONSTERS[t] || LOOT_KIND[t];
    for (const t of Object.keys(WALL_3D)) { const f = WALL_3D[t]; WALL_3D[t] = (K, it, hot, T) => api.wear(it.x + .5, it.y + .5, () => f(K, it, hot, T)); }
    for (const t of Object.keys(TOP_ART)) { const f = TOP_ART[t]; TOP_ART[t] = (it, T, px, py, s) => api.wear(it.x, it.y, () => f(it, T, px, py, s)); }
    for (const t of Object.keys(ISO_ART)) if (!bare(t)) { const f = ISO_ART[t]; ISO_ART[t] = (it, x, y, T) => api.wear(x, y, () => f(it, x, y, T)); }
    { const f = drawObjectIso; drawObjectIso = (o, T) => api.wear(o.x + .5, o.y + .5, () => f(o, T)); }
    { const f = cageFront; cageFront = (it, T) => api.wear(it.x + .5, it.y + .5, () => f(it, T)); }
    return api;
  })();
  SKIN_ON = true;
  // On the map a thing that stands idle is a picture of itself: drawn once in a few frames, by turns with the others,
  // and only laid down in the frames between. Whatever acts, grows, falls or is zoomed is drawn in every frame.
  // The picture is cut from the scene's own pixels, so it lies where the drawing would.
  (() => {
    let live = false, tick = 0, turn = 0, wait = 3;
    { const f = ydSceneGeometry; ydSceneGeometry = (...a) => { live = true; tick++; wait = FP.iv === IV_FAST ? 3 : FP.iv === IV_CALM ? 2 : 1; try { return f(...a); } finally { live = false; } }; }
    const state = it => it.type + '|' + it.lvl + '|' + it.x + '|' + it.y + '|' + (it.cd > 0) + !!it.broken + !!it.disabled + !!it.used + '|' + it.uses;
    function keep(bank, it, cx, cy, fn, [E, UP, DOWN]) {   // reach around the middle of its tile, in tiles
      const g = ctx;
      if (!live || wait < 2 || g.isPen || it.anim > 0 || it.walking || it.gx !== undefined || popK(it) !== 1 || GFX.lvl > 1 || detT(cam.s) < 21) return fn();
      const m = g.getTransform(), T = cam.s, S = T * DPR, id = state(it); let k = bank.get(it);
      const same = k && k.id === id && k.S === S && k.p === SP && k.alpha === g.globalAlpha && k.a === m.a && k.b === m.b && k.c === m.c && k.d === m.d && k.lvl === GFX.lvl;
      if (!same) {   // new, or changing: once it holds still for a frame it gets its picture
        if (!k) bank.set(it, k = { pic: null, turn: turn++ });
        k.id = id; k.S = S; k.p = SP; k.alpha = g.globalAlpha; k.a = m.a; k.b = m.b; k.c = m.c; k.d = m.d; k.lvl = GFX.lvl; k.drawn = -9;
        return fn();
      }
      const at = W2S(cx, cy, 0), px = (at[0] + OX) * DPR, py = (at[1] + OY) * DPR;
      if (px < -S * E || py < -S * DOWN || px > g.canvas.width + S * E || py > g.canvas.height + S * UP) return;
      if (k.drawn < 0 || tick - k.drawn >= wait || (tick + k.turn) % wait === 0) {
        const w = Math.ceil(S * E * 2) + 2, h = Math.ceil(S * (UP + DOWN)) + 2, x0 = Math.floor(px - S * E), y0 = Math.floor(py - S * UP);
        let c = k.pic; if (!c) c = k.pic = document.createElement('canvas').getContext('2d');
        c.canvas.width = w; if (c.canvas.height !== h) c.canvas.height = h;   // empties it, too
        const oldRC = rc, ox = OX, oy = OY;
        c.save(); c.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); c.globalAlpha = g.globalAlpha;
        c.shadowColor = g.shadowColor; c.shadowBlur = g.shadowBlur; c.shadowOffsetX = g.shadowOffsetX; c.shadowOffsetY = g.shadowOffsetY;
        ctx = rc = c; OX -= x0 / DPR; OY -= y0 / DPR;
        try { fn(); } finally { ctx = g; rc = oldRC; OX = ox; OY = oy; c.restore(); }
        k.dx = x0 - px; k.dy = y0 - py; k.drawn = tick;
      }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowColor = 'rgba(0,0,0,0)';
      g.drawImage(k.pic.canvas, Math.round(px + k.dx), Math.round(py + k.dy)); g.restore();
    }
    const LOW = [1, 1, .85], TALL = [1.1, 2, .85], flat = new WeakMap(), up = new WeakMap(), things = new WeakMap(), own = t => MONSTERS[t] || LOOT_KIND[t] || t === 'cage';   // a cage holds a hero who moves
    for (const t of Object.keys(TOP_ART)) if (!own(t)) { const f = TOP_ART[t]; TOP_ART[t] = (it, T, px, py, s) => keep(flat, it, it.x + .5, it.y + .5, () => f(it, T, px, py, s), LOW); }
    for (const t of Object.keys(ISO_ART)) if (!own(t)) { const f = ISO_ART[t]; ISO_ART[t] = (it, x, y, T) => keep(up, it, x, y, () => f(it, x, y, T), TALL); }
    { const f = drawObjectIso; drawObjectIso = (o, T) => keep(things, o, o.x + .5, o.y + .5, () => f(o, T), TALL); }
  })();
