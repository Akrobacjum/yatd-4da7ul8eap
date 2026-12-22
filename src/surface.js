  // Surfaces of the things a player builds: traps, fittings and furniture. Every solid face keeps its own
  // colour and shape and gets the matter it is made of on top: wood grain and knots, scratched and rusting
  // iron, tarnished brass, pitted stone, cracked bone, worn paint. Side faces collect dirt at the floor and
  // lose their edge at the top. The rooms themselves are never touched: the layer is on only while an item draws.
  const ydSkin = (() => {
    const N = 96, PER = 48;   // texels of a sheet, texels of a tile
    const sheets = {}, kinds = new Map();
    let depth = 0, home = null, ox = 0, oy = 0, fx = 0, fy = 0, plain = false;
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
    const F = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    function lay(g, kind, a, b, c, d, e, f, paint) {
      const p = sheet(kind), old = g.fillStyle, soft = g.imageSmoothingEnabled, sh = g.shadowBlur > 0 ? g.shadowColor : null;
      F.a = a; F.b = b; F.c = c; F.d = d; F.e = e; F.f = f; p.setTransform(F);
      if (sh) g.shadowColor = 'rgba(0,0,0,0)';
      g.imageSmoothingEnabled = false; g.fillStyle = p; plain = true;
      try { paint(); } finally { plain = false; g.fillStyle = old; g.imageSmoothingEnabled = soft; if (sh) g.shadowColor = sh; }
    }
    // Any other solid shape: the matter lies in the plane the shape is drawn in.
    function coat(g, paint) {
      const col = g.fillStyle; if (typeof col !== 'string' || col.length !== 7) return;
      const kind = matter(col); if (!kind) return;
      const m = g.getTransform(), size = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) / DPR;
      if (size > 4) { const k = 1 / PER; lay(g, kind, k, 0, 0, k, 0, 0, paint); }
      else { const k = cam.s / PER, flat = Math.abs(m.b) > 1e-6; lay(g, kind, k, 0, 0, k, flat ? fx : ox, flat ? fy : oy, paint); }
    }
    const P = CanvasRenderingContext2D.prototype, fill = P.fill, fillRect = P.fillRect;
    function hookFill(...a) { fill.apply(this, a); if (this === home && !plain) coat(this, () => fill.apply(this, a)); }
    function hookRect(x, y, w, h) { fillRect.call(this, x, y, w, h); if (this === home && !plain) coat(this, () => fillRect.call(this, x, y, w, h)); }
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
        const go = () => { g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.lineTo(D[0], D[1]); g.closePath(); g.fill(); };
        const a = ux * iu, b = uy * iu, c = vx * iv, d = vy * iv;
        if (along) lay(g, kind, a, b, c, d, A[0] + a * s, A[1] + b * s, go); else lay(g, kind, c, d, a, b, A[0] + c * s, A[1] + d * s, go);
        if (T < 30 || !up || GFX.lvl) return;
        const px = 24 * k / Math.max(.02, wv), top = Math.max(0, 1 - Math.min(px, .8)), x0 = A[0] + vx * top, y0 = A[1] + vy * top, r = (1 - top) / 24;
        if (H > 5) lay(g, 'grime', a, b, vx * r, vy * r, x0, y0, () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(B[0] + vx * top, B[1] + vy * top); g.lineTo(C[0], C[1]); g.lineTo(D[0], D[1]); g.closePath(); g.fill(); });
        if (H > 6) { const w = Math.min(.3, 2 * k / Math.max(.02, wv)), n = w / 2; lay(g, 'edge', a, b, vx * n, vy * n, A[0], A[1], () => { g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(B[0] + vx * w, B[1] + vy * w); g.lineTo(A[0] + vx * w, A[1] + vy * w); g.closePath(); g.fill(); }); }
      },
      // Draws an item at (x, y) of the map with the layer on.
      wear(x, y, fn) {
        const real = ctx.isPen ? ctx._target() : ctx;
        if (depth || GFX.lvl > 1 || detT(cam.s) < 21 || !(real instanceof CanvasRenderingContext2D)) return fn();
        const p = W2S(x, y, 0); ox = p[0]; oy = p[1]; fx = x * cam.s; fy = y * cam.s;
        depth++; home = real; api.on = !ctx.isPen; P.fill = hookFill; P.fillRect = hookRect;
        try { return fn(); } finally { depth--; home = null; api.on = false; P.fill = fill; P.fillRect = fillRect; }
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
