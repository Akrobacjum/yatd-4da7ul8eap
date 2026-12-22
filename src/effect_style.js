  // Effects drawn with the figures' own pixels. A picture is painted once at the
  // size it is needed in and then only stamped, so a shield of light has as many
  // pixels to its height as the hero who raises it.
  const ydPaints = new Map();
  function ydPainted(id, w, h, tone) {   // tone(x, y) gives a colour or nothing
    const key = id + '|' + w + '|' + h; let pic = ydPaints.get(key); if (pic) return pic;
    if (ydPaints.size > 90) ydPaints.delete(ydPaints.keys().next().value);
    pic = document.createElement('canvas'); pic.width = w; pic.height = h;
    const g = pic.getContext('2d'), img = g.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = tone(x, y); if (!c) continue; const q = ydPaintInk(c), o = (y * w + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
    g.putImageData(img, 0, 0); ydPaints.set(key, pic); return pic;
  }
  const ydPaintInks = new Map(), ydPaintInk = c => ydPaintInks.get(c) || (ydPaintInks.set(c, ydColour(c)), ydPaintInks.get(c));
  // A length in CSS px as a number of figure pixels, in steps, so that a zoom does not repaint at every frame.
  const ydSpan = (l, n) => { const v = Math.max(3, Math.round(l / (ydUnit() * n))); return v < 12 ? v : v < 40 ? v & ~1 : v & ~3; };
  const YD_BAYERFx = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], ydGrid = (x, y) => (YD_BAYERFx[(y & 3) * 4 + (x & 3)] + .5) / 16;
  // The lit copy of a picture, for a gleam that runs across it.
  function ydLit(id, pic) {
    return ydPainted(id + '+', pic.width, pic.height, (() => { const d = pic.getContext('2d').getImageData(0, 0, pic.width, pic.height).data; return (x, y) => { const o = (y * pic.width + x) * 4; return d[o + 3] ? '#' + [0, 1, 2].map(i => Math.round(d[o + i] + (255 - d[o + i]) * .72).toString(16).padStart(2, '0')).join('') : null; }; })());
  }
  function ydGleam(pic, lit, x, y, n, at, wide, slope) {   // whole pixels of the lit copy, row by row
    const u = ydUnit() * n, x0 = ydSnapX(x), y0 = ydSnapY(y), old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    for (let j = 0; j < pic.height; j++) { const a = Math.max(0, Math.round(at - j * slope)), b = Math.min(pic.width, Math.round(at - j * slope) + wide); if (b > a) ctx.drawImage(lit, a, j, b - a, 1, x0 + a * u, y0 + j * u, (b - a) * u, u); }
    ctx.imageSmoothingEnabled = old;
  }
  const YD_OIL = ['#09070d', '#17121d', '#2f2636', '#5d4f6b', '#b9a8cc', ''], YD_IRON = ['#12141d', '#363c4d', '#667085', '#a1adc0', '#e6f0fa', ''], YD_WOOD = ['#24170f', '#4a3120', '#7a5434', '#ad8250', '#e2c08a', ''], YD_BONE = ['#4a3f3c', '#8b7b6c', '#c2b49c', '#e9dfc8', '#fffbee', ''];

  /* ---- the raised shield ---- */
  const YD_CREST = { field: ['#16295c', '#21418a', '#2f62b6', '#4489dc', '#73b8f4'], rim: ['#0d1430', '#5d7cae', '#a9c8e8', '#f2fbff'], gold: ['#6b3b1c', '#c07f32', '#ffcf5c', '#fff4c4'] };
  function ydCrestFx(h) {
    const w = Math.round(h * .8) | 1, c = (w - 1) / 2, S = YD_CREST;
    const inside = (x, y) => { if (y < 0 || y >= h) return false; const u = Math.abs(x - c) / (c + .5), v = (y + .5) / h; if (v < .07 * (1 - u) * (u < .82 ? 1 : 0)) return false; const t = Math.max(0, (v - .4) / .6); return u <= Math.pow(1 - t * t, .62); };
    const deep = (x, y) => { for (let r = 0; r < 4; r++) for (let i = -r - 1; i <= r + 1; i++) { const m = r + 1 - Math.abs(i); if (!inside(x + i, y + m) || !inside(x + i, y - m)) return r; } return 4; };
    const arm = h * .3, my = h * .43;
    const cross = (x, y) => { const a = Math.abs(x - c), b = Math.abs(y - my), long = y > my ? arm * 1.28 : arm; return (b <= long && a <= h * .035 + b * .2) || (a <= arm * .92 && b <= h * .035 + a * .2) || a * a + b * b < h * h * .0075; };
    return ydPainted('crest', w, h, (x, y) => {
      if (!inside(x, y)) return null;
      const d = h < 16 ? Math.min(4, deep(x, y) * 2) : deep(x, y), u = (x - c) / c, v = y / h, lit = -u * .55 - (v - .45) * 1.1;
      if (d === 0) return S.rim[0];
      if (d === 1) return S.rim[lit > .12 ? 3 : lit > -.3 ? 2 : 1];
      if (d === 2 && h >= 16) return S.rim[lit > .3 ? 2 : 1];
      if (d === 3 && h >= 24) return S.rim[0];
      if (cross(x, y)) { if (h < 16) return S.gold[2]; const up = !cross(x - 1, y) || !cross(x, y - 1), low = !cross(x + 1, y) || !cross(x, y + 1); return S.gold[low && !up ? 1 : up && !low ? 3 : 2]; }
      if (h >= 16 && (cross(x - 1, y) || cross(x, y - 1) || cross(x + 1, y) || cross(x, y + 1))) return cross(x - 1, y) || cross(x, y - 1) ? S.gold[0] : S.field[0];
      // a domed field of light: brightest at the upper left, darker to the edge, quartered
      const quarter = (x < c) === (y < my) ? .07 : -.07, f = .5 + lit * .42 + quarter + (ydHaze(x * 2.1 + 5, y * 2.1 + 3) - .5) * .34 + (ydGrid(x, y) - .5) * .1;
      return S.field[clamp(Math.floor(f * 5), 0, 4)];
    });
  }
  AFX_DRAW.shield = function (f, k, P, T, H, face) {
    const n = ydGrain(T), u = ydUnit() * n, ink = YD_MAGIC.frost, pic = ydCrestFx(ydSpan(H * .58, n)), w = pic.width, h = pic.height;
    const x = P[0] + face * H * (.3 + .05 * Math.min(1, k * 5)), y = P[1] - H * .5, x0 = x - w * u / 2, y0 = y - h * u / 2, a = Math.min(1, (1 - k) * 2.8), show = Math.min(1, k / .16);
    ydGlow('frost', x, y, H * .62, .55 * ydSwell(k));
    // Light runs together into the shield, which opens from its middle.
    if (k < .3) ydMotes(16, f.n, k / .3, .3, ink, (i, v, r) => { const q = r(0) * 6.283, d = H * (.7 * (1 - v)); return [x + Math.cos(q) * d, y + Math.sin(q) * d, v > .6 ? 4 : 3, 1]; });
    ctx.globalAlpha = a;
    if (show < 1) { const half = Math.max(1, Math.round(h * show / 2)), top = Math.round(h / 2) - half, old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(ydLit('crest', pic), 0, top, w, half * 2, ydSnapX(x0), ydSnapY(y0) + top * u, w * u, half * 2 * u); ctx.imageSmoothingEnabled = old; }
    else { ydStamp(pic, x0, y0, n); const g = (k - .16) / .5; if (g < 1) ydGleam(pic, ydLit('crest', pic), x0, y0, n, g * (w + h * .55 + 8) - 4, Math.max(2, Math.round(w * .2)), -.5 * (face > 0 ? 1 : -1)); }
    ctx.globalAlpha = 1;
    // Its rim throws off light: a broken arc in front, then motes that drift away.
    const q0 = face > 0 ? 0 : Math.PI, R = H * (.36 + .2 * ydOut(k)), m = Math.round(R * 2.3 / u);
    if (GFX.lvl < 3) for (let i = 0; i <= m; i++) { const v = i / m - .5, q = q0 + v * 2.3; if (ydChance(i >> 1, f.n) > .82 - k * .7) continue; ctx.globalAlpha = (1 - k) * (1 - Math.abs(v) * 1.5) * .95; ctx.fillStyle = ink[i % 7 ? 3 : 4]; ydDot(x + Math.cos(q) * R * .7, y + Math.sin(q) * R, n); ctx.fillStyle = ink[1]; ydDot(x + Math.cos(q) * (R - u * 1.6) * .7, y + Math.sin(q) * (R - u * 1.6), n); }
    ctx.globalAlpha = 1; if (k > .16) ydMotes(16, f.n + 3, (k - .16) / .84, .3, ink, (i, v, r) => { const q = q0 + (r(0) - .5) * 2.6, d = H * (.28 + .38 * v); return [x + Math.cos(q) * d * .8, y + Math.sin(q) * d - H * .16 * v, undefined, i % 4 ? 1 : 2]; });
  };
  // While the shield is up: a wall of light bent around the front of the figure.
  function ydBulwark(x, feet, H, face, T) {
    const n = ydGrain(T), u = ydUnit() * n, h = ydSpan(H * 1.06, n), w = Math.max(4, Math.round(h * .34)), ink = YD_MAGIC.frost, id = 'bulwark' + (face > 0 ? 'r' : 'l');
    const pic = ydPainted(id, w, h, (x0, y) => {
      const px = face > 0 ? x0 : w - 1 - x0, v = (y + .5) / h * 2 - 1, edge = Math.sqrt(1 - v * v) * (w - .5), d = edge - px - .5; if (d < 0) return null;
      const seam = Math.abs(((y + d * .35) / h * 6 + .5) % 1 - .5) < 3 / h, body = w * (.2 + .42 * (1 - v * v));
      if (d < 1) return ink[v < .55 ? 4 : 3]; if (d < 2) return ink[3]; if (d < 3) return ink[2]; if (d > body) return null;
      const f = 1 - d / body; return seam && f > .18 ? ink[3] : ydGrid(x0, y) < f * .85 ? ink[f > .6 ? 2 : 1] : null;
    });
    const x0 = face > 0 ? x + H * .2 : x - H * .2 - w * u, y0 = feet - H * 1.02, was = ctx.globalAlpha; ctx.globalAlpha = was * .9;
    ydGlow('frost', x + face * H * .42, feet - H * .5, H * .5, .3); ydStamp(pic, x0, y0, n);
    if (GFX.lvl < 2 && !reduceMotion) ydGleam(pic, ydLit(id, pic), x0, y0, n, ((fl.time * .7) % 1) * (h * 1.6 + w) - h * .3, Math.max(2, w >> 2), face > 0 ? 1 : -1);
    ctx.globalAlpha = was;
  }
  // A talisman's ward: a thin bubble, thick with light only at its edge.
  function ydBubble(x, feet, H, T, el = 'frost') {
    const n = ydGrain(T), u = ydUnit() * n, h = ydSpan(H * 1.2, n), w = Math.round(h * .74), ink = YD_MAGIC[el];
    const pic = ydPainted('bubble' + el, w, h, (x0, y) => {
      const a = (x0 + .5) / w * 2 - 1, b = (y + .5) / h * 2 - 1, r = Math.sqrt(a * a + b * b); if (r > 1) return null;
      const d = (1 - r) * w / 2, lit = -a * .6 - b * .8;
      if (d < 1) return ink[lit > .5 ? 4 : lit > -.2 ? 3 : 2]; if (d < 2) return ink[lit > .5 ? 3 : lit > -.5 ? 2 : 1];
      if (lit > .62 && r > .78 && r < .86 && Math.abs(a / b) < 1.6) return ink[4];   // the window's reflection
      const f = Math.max(0, (r - .7) / .3); return ydGrid(x0, y) < f * f * .7 ? ink[1] : null;
    });
    const was = ctx.globalAlpha; ctx.globalAlpha = was * .8; ydStamp(pic, x - w * u / 2, feet - H * 1.1, n); ctx.globalAlpha = was;
  }

  /* ---- traps ---- */
  // Iron with a lit and a dark side, between two points that stand one over the other.
  function ydIronBar(x, y0, y1, n, wide = 3) { const u = ydUnit() * n, h = y1 - y0; if (h <= 0) return; x = ydSnapX(x - wide * u / 2); ctx.fillStyle = YD_IRON[0]; ydBox(x - u, y0, u * (wide + 2), h); ctx.fillStyle = YD_IRON[2]; ydBox(x, y0, u * wide, h); ctx.fillStyle = YD_IRON[4]; ydBox(x, y0, u, h); if (wide > 2) { ctx.fillStyle = YD_IRON[1]; ydBox(x + u * (wide - 1), y0, u, h); } }
  function ydIronRail(pts, n) { const u = ydUnit() * n, low = pts.map(p => [p[0], p[1] + u]); ydPath(low, YD_IRON[0], u * 3); ydPath(pts, YD_IRON[2], u * 2); ydPath(pts.map(p => [p[0], p[1] - u * .5]), YD_IRON[4], u); }
  const ydLand = (P, T, f, k, ink, r = .8) => { ydHoop(P[0], P[1], T * r * ydOut(k), ink, 1 - k, ydGrain(T), 1); ydFling(P, T, 18, f, k, ink, r, .45); };
  // Two rows of teeth that meet; the upper row is painted, the lower is its mirror.
  function ydJaws(x, y, w, gap, n, id, gum, tooth) {
    const u = ydUnit() * n, W = ydSpan(w, n) | 1, h = Math.max(5, Math.round(W * .34)), c = (W - 1) / 2, step = Math.max(4, Math.round(W / 6));
    for (const s of [0, 1]) {
      const pic = ydPainted('jaw' + id + s, W, h, (x0, y0) => {
        const j = s ? h - 1 - y0 : y0, a = (x0 - c) / (c + .5), arch = Math.round(a * a * h * .42), g = Math.max(2, Math.round(h * .3)), t = j - arch; if (t < 0) return null;
        if (t < g) return gum[t === 0 ? 0 : t === 1 ? (s ? 1 : 3) : a < 0 ? 2 : 1];
        const m = (x0 + (s ? step >> 1 : 0)) % step - (step - 1) / 2, long = (h - g - Math.abs(a) * h * .2), v = (t - g) / long, half = (1 - v) * step / 2; if (v >= 1 || Math.abs(m) > half) return null;
        return tooth[Math.abs(m) > half - 1 ? (m < 0 ? 3 : 1) : m < 0 ? 4 : 3];
      });
      ydStamp(pic, x - W * u / 2, s ? y + gap - u : y - gap - h * u + u, n);
    }
  }
  // The trace of something that moves along a path: thick in the middle, its tail torn.
  function ydTrace(at, m, ink, thick, k, n) {
    const u = ydUnit() * n, head = Math.min(1, k * 2), tail = Math.max(0, k * 1.6 - .6);
    for (let i = 0; i < m; i++) {
      const t = i / m; if (t < tail || t > head) continue;
      const p = at(t), q = at(t + .02), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, w = Math.max(1, Math.round(thick / u * Math.sin(Math.PI * (t - tail) / (head - tail + .001) * .85 + .25))), old = (head - t) / head;
      for (let j = 0; j < w; j++) { if (old > .35 && ydChance((i >> 1) * 13 + j, 3) < old * .9 - .2) continue; ctx.fillStyle = ink[j === 0 ? 4 : j < w * .4 ? 3 : j < w * .75 ? 2 : 1]; ydDot(p[0] + nx * j * u, p[1] + ny * j * u, n + (j ? 1 : 0)); }
    }
  }
  function ydBeamFx(Q, T, reach, ink, n, k) {   // a star of light, its long arms upright and level
    const u = ydUnit() * n;
    for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, l = Math.round(T * reach * (i % 2 ? .42 : 1) / u); for (let j = 0; j < l; j++) { const v = j / l; if (v > .75 && j % 2) continue; ctx.fillStyle = ink[v < .3 ? 4 : v < .65 ? 3 : 2]; ydDot(Q[0] + Math.cos(q) * j * u, Q[1] + Math.sin(q) * j * u, n * (v < .5 && !(i % 2) ? 2 : 1)); } }
    ctx.fillStyle = ink[4]; ydDot(Q[0], Q[1], n * 3); void k;
  }
  const YD_TONIC = ['...#####...', '...#wWv#...', '...#wWv#...', '..#######..', '...#gG#....', '...#gG#....', '..#gG.G#...', '.#g....G#..', '#g+++oo-G#.', '#g+*ooo-G#.', '#go+oooo-#.', '#gooooo--#.', '.#Goo---#..', '..#G---#...', '...####....'];
  const ydTonic = (id, ink) => ydPainted('tonic' + id, 11, 15, (x, y) => { const c = YD_TONIC[y][x]; return c === '.' ? (y > 5 && y < 9 && x > 2 && x < 8 ? '#40506a' : null) : { '#': '#120f1c', w: '#e2b87a', W: '#b07c46', v: '#74492c', g: '#f2fbff', G: '#8fb0c8', '+': ink[3], '*': ink[4], o: ink[2], '-': ink[1] }[c]; });
  const YD_BONES = [['.##....##.', '#+++##+++#', '#-++++++-#', '.##----##.'], ['##....', '#+#...', '.#+#..', '..#+#.', '...#+#', '....##'], ['.##.', '#++#', '.++.', '.+-.', '.+-.', '#+-#', '.##.'], ['....##', '...#+#', '..#+#.', '.#+#..', '#+#...', '##....']];
  const ydBone = i => ydPainted('bone' + i, YD_BONES[i][0].length, YD_BONES[i].length, (x, y) => ({ '#': YD_BONE[1], '+': YD_BONE[4], '-': YD_BONE[2] })[YD_BONES[i][y][x]] || null);
  const ydEye = () => ydPainted('eye', 9, 5, (x, y) => ({ '#': '#3a0d1c', o: '#e2483f', '+': '#ffcf8a', w: '#fffbe0' })[['..#####..', '.#oo+oo#.', '#oo+w+oo#', '.#oo+oo#.', '..#####..'][y][x]] || null);
  const ydBombPic = r => ydPainted('bomb', r * 2 + 1, r * 2 + 1, (x, y) => { const a = (x - r) / (r + .3), b = (y - r) / (r + .3), d = a * a + b * b; if (d > 1) return null; const lit = (a + .4) ** 2 + (b + .45) ** 2; return d > .78 ? '#08070d' : lit < .05 ? '#d8d6ea' : lit < .2 ? '#7c7a92' : lit < .6 ? '#45435a' : lit < 1.2 ? '#2a2838' : '#171520'; });
  AFX_FLOOR.trapdoor = function (f, k, P, T) {
    const o = Math.sin(Math.PI * Math.min(1, k * 1.15)), R = T * .5 * o; if (R < 2) return;
    [[1, YD_WOOD[0]], [.92, YD_WOOD[2]], [.84, YD_WOOD[0]], [.76, '#07060b']].forEach(([s, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(P[0], P[1], R * s, R * s * SP, 0, 0, 6.2832); ctx.fill(); });
  };
  AFX_FLOOR.web = function (f, k, P, T) {   // silk shot out over the floor: threads that sag between the spokes
    const R = T * 1.4 * ydOut(Math.min(1, k * 2.5)), n = ydGrain(T), u = ydUnit() * n, ink = YD_MAGIC.web, m = GFX.lvl > 1 ? 7 : 11, at = (i, r) => { const q = (i + (ydChance(i % m, f.n) - .5) * .55) / m * 6.283 + f.n; return [P[0] + Math.cos(q) * R * r, P[1] + Math.sin(q) * R * r * SP]; };
    ctx.globalAlpha = Math.min(1, (1 - k) * 1.8);
    const draw = (dy, a, b) => { const down = p => [p[0], p[1] + dy]; for (let i = 0; i < m; i++) ydPath([down(P), down(at(i, 1 - .2 * ydChance(i, f.n, 1)))], ydTint(ink[b], 0), u); for (let j = 1; j < (GFX.lvl ? 4 : 5); j++) { const pts = []; for (let i = 0; i <= m; i++) { const A = at(i % m, j * .19 + .02), B = at((i + 1) % m, j * .19 + .02); pts.push(down(A)); if (i < m) pts.push(down([P[0] + ((A[0] + B[0]) / 2 - P[0]) * .84, P[1] + ((A[1] + B[1]) / 2 - P[1]) * .84])); } ydPath(pts, ydTint(ink[a], 0), u); } };
    if (GFX.lvl < 2) draw(u, 0, 0); draw(0, 2, 3);
    ctx.fillStyle = ink[4]; for (let i = 0; i < m; i++) for (let j = 1; j < 5; j += 2) { const p = at(i, j * .19 + .02); ydDot(p[0], p[1], n * (i % 3 ? 1 : 2)); }
  };
  // A wave along the floor: a bright front and a darker wake, torn here and there.
  function ydRipple(x, y, r, color, T) {
    const n = ydGrain(T), u = ydUnit() * n, m = Math.min([300, 200, 110, 60][GFX.lvl], Math.max(12, Math.round(r * 5.2 / u))), front = ydTint(color, .3), body = color, wake = ydTint(color, -.4);
    for (let i = 0; i < m; i++) { const q = i / m * 6.283, c = Math.cos(q), s = Math.sin(q) * SP, rag = ydHaze(i * 34 / m + 7, r * .2); if (rag < .3) continue; ctx.fillStyle = wake; ydDot(x + c * (r - u * 3), y + s * (r - u * 3), n * 2, n); ctx.fillStyle = body; ydDot(x + c * (r - u), y + s * (r - u), n * 2); if (rag > .45) { ctx.fillStyle = front; ydDot(x + c * r, y + s * r, n * 2, n); } }
  }
  // Ice that holds the feet: crystals with a lit and a dark face, a snowy foot.
  function ydIceGrip(x, feet, H, T, grow) {
    const n = ydGrain(T), u = ydUnit() * n, w = ydSpan(H * .62, n) | 1, h = ydSpan(H * .36, n), S = YD_MAGIC.frost, c = (w - 1) / 2, spikes = [[-.78, .5, -.35, .2], [-.42, .85, -.18, .22], [-.05, .55, .05, .2], [.34, 1, .16, .24], [.75, .6, .4, .2]];
    const pic = ydPainted('icegrip', w, h, (x0, y) => {
      const v = (h - y - .5) / h, a = (x0 - c) / c; let out = null;
      for (const [at, tall, lean, wide] of spikes) { const t = v / tall; if (t >= 1) continue; const d = a - at - lean * t * .5, half = wide * (t < .65 ? 1 - t * .25 : (1 - t) * 2.4), px = 1 / c; if (Math.abs(d) > half) continue; out = Math.abs(d) > half - px * .9 ? S[d < 0 ? 1 : 0] : d < -half * .25 ? S[4] : d < half * .3 ? S[3] : S[2]; }
      if (v < .16 && Math.abs(a) < 1 - v) out = ydGrid(x0, y) < .5 ? S[4] : S[3]; return out;
    }), m = Math.max(1, Math.round(h * grow)), old = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(pic, 0, 0, w, m, ydSnapX(x - w * u / 2), ydSnapY(feet + 2 * u) - m * u, w * u, m * u); ctx.imageSmoothingEnabled = old;
  }
  // Held fast: two chains thrown across the figure, pulled tight to pegs in the floor. The
  // far halves are left out, so they lie round the body. They loosen as the time runs out.
  const YD_LINK = [['.######.', '#++++oo#', '#+o##o-#', '#oo##--#', '#oo----#', '.######.'], ['######', '#++oo#', '#o---#', '######']];
  const ydLink = i => ydPainted('link' + i, YD_LINK[i][0].length, YD_LINK[i].length, (x, y) => ({ '#': YD_IRON[0], '+': YD_IRON[4], o: '#bcc8d8', '-': '#7f8ca2' })[YD_LINK[i][y][x]] || null);
  function ydCuffs(x, feet, H, T, left = 9, seed = 0) {
    const n = ydGrain(T), u = ydUnit() * n, w = H * .27, slack = Math.max(0, 1 - left * 2.5), pull = reduceMotion ? 0 : Math.round(Math.sin(fl.time * 5 + seed)) * u, was = ctx.globalAlpha;
    ydGlow('steel', x, feet - H * .3, H * .5, .5); ctx.globalAlpha = was * (1 - slack * .5);
    const run = (A, B, sag) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(2, Math.round(L / (u * 5.4))); for (const odd of [1, 0]) for (let i = odd; i <= m; i += 2) { const t = i / m, pic = ydLink(odd); ydStamp(pic, A[0] + (B[0] - A[0]) * t - pic.width * u / 2, A[1] + (B[1] - A[1]) * t + Math.sin(Math.PI * t) * (sag + slack * H * .12) - pic.height * u / 2, n); } };
    const ground = [[-1.75, .02], [1.75, .02]].map(q => [x + q[0] * w, feet + H * q[1]]);
    for (const [i, s] of [[0, -1], [1, 1]]) {   // the pegs, a chain from each to the hip and on across the body
      const G = ground[i], hip = [x + s * w * .95 + pull, feet - H * .33]; run(G, hip, H * .02); run(hip, [x - s * w * .9 + pull, feet - H * (i ? .5 : .56)], H * .07);
      ctx.fillStyle = YD_IRON[0]; ydDot(G[0], G[1] - u * 2, n * 5, n * 9); ctx.fillStyle = YD_IRON[2]; ydDot(G[0], G[1] - u * 2, n * 3, n * 7); ctx.fillStyle = YD_IRON[4]; ydDot(G[0] - u, G[1] - u * 2, n, n * 7); ydDot(G[0], G[1] - u * 6, n * 5, n * 2);
    }
    run([x - w * .8, feet - H * .08], [x + w * .8, feet - H * .08], H * .035); ctx.globalAlpha = was;
  }
  // Speed: long streaks of light torn off the body, and dust kicked up by the heels.
  function ydStreaks(x, feet, H, face, T, seed = 0) {
    const n = ydGrain(T), u = ydUnit() * n, ink = YD_MAGIC.holy, was = ctx.globalAlpha, t = reduceMotion ? .3 : fl.time, m = GFX.lvl > 1 ? 5 : 9;
    ydGlow('holy', x - face * H * .3, feet - H * .4, H * .55, .4);
    for (let i = 0; i < m; i++) {
      const v = (t * (1.5 + ydChance(i, seed) * .8) + i * .37) % 1, y = feet - H * (.06 + .9 * ((i * 4 % m) / m)), l = H * (.75 - .3 * v) * (.6 + .5 * ydChance(i, seed, 1)), at = x - face * H * (.12 + .5 * v), big = i % 3 === 0 ? 2 : 1;
      for (let j = 0; j < 3; j++) { const d = l * (1 - j * .3); ctx.globalAlpha = was * Math.min(1, (1 - v) * 1.8) * [.45, .8, 1][j]; ctx.fillStyle = ink[j + 2]; ydBox(face > 0 ? at - d : at, y + (j ? 0 : u), d, u * (j < 2 ? big + 1 : big)); }
    }
    for (let i = 0; i < (GFX.lvl > 1 ? 5 : 10); i++) {   // dust, rising and spreading behind
      const v = (t * 1.7 + i * .1) % 1, r = ydChance(i, seed, 2), px = x - face * H * (.08 + .7 * v * (.6 + .5 * r)), py = feet - H * .22 * Math.sin(v * 1.9) * r, w = Math.round(3 + 5 * v); ctx.globalAlpha = was * (1 - v) * .9;
      ctx.fillStyle = YD_MAGIC.dust[1]; ydDot(px, py + u, n * w); ctx.fillStyle = YD_MAGIC.dust[3]; ydDot(px, py, n * (w - 1)); ctx.fillStyle = YD_MAGIC.dust[4]; ydDot(px - u, py - u, n * Math.max(1, w - 4));
    }
    ctx.globalAlpha = was;
  }
  // Bad air on the floor: two drifting layers of whole squares over a soft base.
  function ydMiasma(tiles, a, T) {
    const N = 24, pic = i => ydPainted('miasma' + i, 88, 88, (x, y) => { const g = ydHaze(x + i * 19, y + i * 31) * .75 + ydHaze(x * 2 + 9, y * 2) * .25, d = ydGrid(x, y) * .1; return g > .64 + d ? ['#a9d65a', '#d3ef86'][i] : g > .54 + d ? ['#7db04a', '#aeda5e'][i] : null; }), t = reduceMotion ? 0 : fl.time, was = ctx.globalAlpha, old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < (GFX.lvl > 1 ? 1 : 2); i++) { ctx.globalAlpha = was * a * [.34, .26][i]; const sx = Math.floor(t * (i ? -3 : 4)), sy = Math.floor(t * (i ? 2.5 : 1.5)); for (const q of tiles) ctx.drawImage(pic(i), (q[0] * N + sx) & 63, (q[1] * N + sy) & 63, N, N, q[0] * T, q[1] * T, T, T); }
    ctx.globalAlpha = was; ctx.imageSmoothingEnabled = old;
  }
  Object.assign(AFX_DUR, { web: .8, trapdoor: .7, cage: .8, rattle: .65 });
  Object.assign(AFX_DRAW, {
    resonance(f, k, p, T) {   // sparks that jump from the trap before to this one
      const q = W2S(f.x2, f.y2, f.d), el = f.col === '#ffcd72' ? 'holy' : 'hex', ink = YD_MAGIC[el], n = ydGrain(T), at = t => [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t - Math.sin(Math.PI * t) * T * .75], head = 1 - (1 - k) ** 2, m = GFX.lvl > 1 ? 14 : 30;
      for (let i = m; i >= 0; i--) { const v = i / m, t = head - v * .55 * (1 - k * .4); if (t <= 0) continue; const c = at(t), w = Math.sin(i * 1.7 + k * 14) * T * .045 * v; ctx.globalAlpha = (1 - v) * Math.min(1, (1 - k) * 2.5); ctx.fillStyle = ink[v < .2 ? 4 : v < .5 ? 3 : v < .8 ? 2 : 1]; ydDot(c[0] + w, c[1] + w, n * (v < .35 ? 2 : 1)); }
      const c = at(head); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydGlow(el, c[0], c[1], T * .4, .6); ydBeamFx(c, T, .16, ink, n, k);
    },
    potion(f, k, P, T, H) { ydGlow('life', P[0], P[1] - H * .5, H * .7, .4 * ydSwell(k)); ydRise(P, T, H, 20, f, k, YD_MAGIC.life, .42, 1.2); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydHealthFlask(ctx, P[0], P[1] - H * (1.02 + .22 * ydOut(Math.min(1, k * 2))), T * .32); },
    pry(f, k, P, T) {
      const Q = W2S(f.x, f.y, .5), a = -.9 + .8 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2), L = T * .32, n = ydGrain(T), u = ydUnit() * n, c = Math.cos(a), s = Math.sin(a), bar = [[Q[0] - c * L, Q[1] - s * L], [Q[0] + c * L, Q[1] + s * L], [Q[0] + c * L - s * u * 4, Q[1] + s * L + c * u * 4]];
      ctx.globalAlpha = Math.min(1, (1 - k) * 3); ydPath(bar, YD_IRON[0], u * 5); ydPath(bar, YD_IRON[2], u * 3); ydPath(bar.map(p => [p[0] - u * .5, p[1] - u * .5]), YD_IRON[4], u);
      ctx.globalAlpha = 1; if (k > .4) ydFling([bar[1][0], bar[1][1]], T, 14, f, (k - .4) / .6, YD_MAGIC.holy, .4, .35);
    },
    spikes(f, k, P, T) {
      const h = Math.sin(Math.PI * Math.min(1, k * 1.4)), n = ydGrain(T), u = ydUnit() * n, tall = ydSpan(T * .5, n), pic = ydPainted('spike', 5, tall, (x, y) => { const w = (y + 1) / tall * 2.6, a = x - 2; return Math.abs(a) > w ? null : Math.abs(a) > w - 1 && w > 1 ? (a < 0 ? YD_IRON[3] : YD_IRON[0]) : YD_IRON[a < 0 ? 4 : a ? 1 : y < tall * .3 ? 4 : 2]; });
      const old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      for (const o of [[-.22, -.22], [0, -.22], [-.22, 0], [.22, -.22], [0, 0], [-.22, .22], [.22, 0], [0, .22], [.22, .22]]) { const q = W2S(f.x + o[0], f.y + o[1], 0), m = Math.round(tall * h * (.8 + .2 * ydChance(Math.round(o[0] * 9 + o[1] * 31) + 12, f.n))); if (m > 1) ctx.drawImage(pic, 0, 0, 5, m, ydSnapX(q[0] - 2.5 * u), ydSnapY(q[1]) - m * u, 5 * u, m * u); }
      ctx.imageSmoothingEnabled = old;
    },
    gate(f, k, P, T) {
      const e = Math.min(1, k / .45), z1 = 1.3, zb = z1 * (1 - e * e), door = fl.doors.get(key(Math.floor(f.x), Math.floor(f.y))), hz = !!(door && door.horiz), n = ydGrain(T), u = ydUnit() * n, bars = []; ctx.globalAlpha = Math.min(1, (1 - k) * 3);
      for (let i = 0; i < 5; i++) { const o = -.36 + i * .18, x = hz ? f.x + o : f.x, y = hz ? f.y : f.y + o; bars.push([W2S(x, y, z1 + .2), W2S(x, y, zb)]); }
      for (const [a, b] of bars) { ydIronBar(b[0], a[1], b[1] - u * 4, n, 2); for (let j = 0; j < 4; j++) { const w = Math.max(1, 4 - j); ctx.fillStyle = YD_IRON[j ? 2 : 1]; ydDot(b[0], b[1] - u * (3.5 - j), n * w, n); ctx.fillStyle = YD_IRON[4]; ydDot(b[0] - u * (w - 1) / 2, b[1] - u * (3.5 - j), n); } }
      for (const z of [.3, .78]) ydIronRail([0, 4].map(i => [bars[i][1][0], bars[i][1][1] + (bars[i][0][1] - bars[i][1][1]) * z]), n);
      ctx.globalAlpha = 1; if (k > .45) ydLand(W2S(f.x, f.y, 0), T, f, (k - .45) / .55, YD_MAGIC.dust);
    },
    trapdoor(f, k, P, T) { ydFling(P, T, 22, f, k, YD_MAGIC.dust, .9, .7); ydFling(P, T, 10, { n: f.n + 5 }, k, YD_WOOD, .7, .9); },
    cage(f, k, P, T) {   // the cage itself falls (trap_models.js); this is its landing
      const v = (k - .33) / .67; if (v <= 0) return;
      ydLand(P, T, f, v, YD_MAGIC.dust, 1.15); for (let i = 0; i < 4; i++) { const q = W2S(f.x + (i & 1 ? .42 : -.42), f.y + (i & 2 ? .42 : -.42), 0); ydFling(q, T, 6, { n: f.n + i }, v, YD_MAGIC.holy, .5, .35); }
    },
    web(f, k, P, T) { ydMotes(18, f.n, k, .1, YD_MAGIC.web, (i, v, r) => { const q = r(0) * 6.283, d = 1.5 * ydOut(v) * (.5 + .5 * r(1)); return [P[0] + Math.cos(q) * T * d, P[1] + Math.sin(q) * T * d * SP - T * .5 * v * (1 - v), v < .5 ? 4 : 2]; }); },
    mimic(f, k, P, T) { const Q = W2S(f.x, f.y, f.z), shut = Math.sin(Math.PI * Math.min(1, k * 1.5)); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ydJaws(Q[0], Q[1], T * .85, T * .26 * (1 - shut), ydGrain(T), 'mimic', ['#2a0c18', '#6e1c32', '#b8344a', '#ee7a78', '#ffc0a8'], YD_BONE); ctx.globalAlpha = 1; if (k > .3) ydFling(Q, T, 16, f, (k - .3) / .7, YD_WOOD, .7, .5); },
    snap(f, k, P, T) { const y = P[1] - T * .15; ctx.globalAlpha = Math.min(1, (1 - k) * 2); ydJaws(P[0], y, T * .72, T * .28 * (1 - Math.min(1, k * 3.4)), ydGrain(T), 'iron', YD_IRON, YD_IRON); ctx.globalAlpha = 1; if (k > .28) { const q = (k - .28) / .72; ydHoop(P[0], P[1], T * .75 * ydOut(q), YD_MAGIC.steel, (1 - q) * .8, ydGrain(T), 1); ydFling([P[0], y], T, 16, f, q, YD_MAGIC.holy, .7, .5); } },
    flash(f, k, P, T) { const Q = W2S(f.x, f.y, f.z), a = ydSwell(k, .25); ydGlow('frost', Q[0], Q[1], T * .8, .55 * a); ctx.globalAlpha = a; ydBeamFx(Q, T, .25 + .5 * ydOut(k), YD_MAGIC.frost, ydGrain(T), k); ctx.globalAlpha = 1; ydFling(Q, T, 18, f, k, YD_MAGIC.steel, .8, .5); },
    rattle(f, k, P, T) { const n = ydGrain(T), u = ydUnit() * n; ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); for (let i = 0; i < 7; i++) { const pic = ydBone((i + Math.floor(k * 7)) % 4), hop = Math.abs(Math.sin(k * Math.PI * 2.5 + i * 1.3)) * (1 - k * .6); ydStamp(pic, P[0] + (i - 3) * T * .14 * (1 + .25 * k) - pic.width * u / 2, P[1] - hop * T * .36 - pic.height * u + (i % 3 - 1) * T * .07, n); } ctx.globalAlpha = 1; ydFling(P, T, 12, f, k, YD_BONE, .6, .3); },
    creak(f, k, P, T) { const Q = W2S(f.x, f.y, f.z), n = ydGrain(T), ink = YD_BONE; for (const d of [0, .16, .32]) { const q = (k - d) / (1 - d); if (q <= 0) continue; const r = T * (.2 + .75 * ydOut(q)), m = Math.round(r * 2.2 / (ydUnit() * n)); ctx.globalAlpha = (1 - q) * .95; for (let i = 0; i <= m; i++) { const v = i / m; if (Math.floor(v * 9) % 3 === 2) continue; const a = -Math.PI * (.85 - .7 * v); ctx.fillStyle = ink[Math.abs(v - .5) < .3 ? 4 : 3]; ydDot(Q[0] + Math.cos(a) * r, Q[1] + Math.sin(a) * r, n, n * 2); ctx.fillStyle = ink[1]; ydDot(Q[0] + Math.cos(a) * (r - ydUnit() * n * 2), Q[1] + Math.sin(a) * (r - ydUnit() * n * 2), n); } } ctx.globalAlpha = 1; ydFling(Q, T, 12, f, k, YD_MAGIC.dust, .4, .15, -T * .4); },
    swing(f, k, P, T) {
      const A = W2S(f.x, f.y, .9), B = W2S(f.x2, f.y2, .4), C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + T * .4], n = ydGrain(T), at = t => [(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1]], L = Math.hypot(A[0] - B[0], A[1] - B[1]) + T * .4;
      ydTrace(at, Math.min(220, Math.ceil(L / (ydUnit() * n) * 1.05)), YD_MAGIC.steel, T * .15, k, n); ydMotes(16, f.n, k, .4, YD_MAGIC.steel, (i, v, r) => { const p = at(Math.min(1, i / 16)); return [p[0] + (r(0) - .5) * T * .3 * v, p[1] + T * .3 * v * v]; });
    },
    splash(f, k, P, T) { ydFling(P, T, 26, f, k, YD_OIL, 1, .6); ydHoop(P[0], P[1], T * .9 * ydOut(k), YD_OIL, 1 - k, ydGrain(T), 1); },
    shimmer(f, k, P, T, H) { const a = ydSwell(k, .25); ydGlow('hex', P[0], P[1] - H * .55, H * .8, .4 * a); ctx.globalAlpha = .55 * a; ydPillar(P[0], P[1] + T * .05, H * 1.15, T * .8, YD_MAGIC.hex, Math.min(.44, k), f.n); ctx.globalAlpha = 1; ydRise(P, T, H, 24, f, k, YD_MAGIC.hex, .5, 1.1); },
    pour(f, k, P, T) {   // thick streams from the rim, and a pool that spreads
      const Q = W2S(f.x, f.y, 1.2), n = ydGrain(T), u = ydUnit() * n, len = P[1] - Q[1], fall = Math.min(1, k * 2.6), cut = Math.max(0, k * 2 - 1); ctx.globalAlpha = Math.min(1, (1 - k) * 3);
      const r = T * .5 * Math.min(1, Math.max(0, k - .25) * 2.4); if (r > 2) [[1, YD_OIL[0]], [.8, YD_OIL[1]], [.4, YD_OIL[2]]].forEach(([s, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(P[0], P[1], r * s, r * s * SP, 0, 0, 6.2832); ctx.fill(); });
      for (let i = -3; i <= 3; i++) { const v = ydChance(i + 4, f.n), w = i % 2 ? 1 : 2, y0 = Q[1] + len * cut * (.8 + .4 * v), y1 = Q[1] + len * Math.min(1, fall * (.75 + .5 * v)), x = P[0] + i * u * 2.5; if (y1 <= y0) continue; ctx.fillStyle = YD_OIL[1]; ydBox(x, y0, u * (w + 1), y1 - y0); ctx.fillStyle = YD_OIL[i % 2 ? 2 : 3]; ydBox(x, y0, u, y1 - y0); }
      ctx.globalAlpha = 1; if (k > .3) ydFling(P, T, 14, f, (k - .3) / .7, YD_OIL, .7, .4);
    },
    caltrop(f, k, P, T) { ydFling(P, T, 20, f, k, YD_IRON, .9, .6); },
    swarm(f, k, P, T) {   // small bodies that scatter, tails behind them
      const n = ydGrain(T), u = ydUnit() * n; ydFling(P, T, 14, f, k, YD_MAGIC.dust, .9, .25); ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
      for (let i = 0; i < ydFew(9); i++) { const a = i * 2.4 + f.n, r = T * (.25 + 1.1 * k) * (.5 + .5 * ydChance(i, f.n)), s = Math.cos(a) < 0 ? -1 : 1, x = P[0] + Math.cos(a) * r, y = P[1] + Math.sin(a) * r * SP - Math.abs(Math.sin(k * 16 + i)) * u * 2; ctx.fillStyle = '#17121a'; ydDot(x, y, n * 7, n * 4); ctx.fillStyle = '#6b5750'; ydDot(x, y, n * 5, n * 2); ctx.fillStyle = '#a08a7c'; ydDot(x - s * u, y - u * .5, n * 2, n); ctx.fillStyle = '#c98a8a'; ydDot(x - s * u * 5, y + u, n * 3, n); ctx.fillStyle = '#ff9a6a'; ydDot(x + s * u * 2, y - u * .5, n); }
    }
  });
  { const draw = AFX_DRAW.throw; AFX_DRAW.throw = function (f, k, P, T, H, face) {   // a draught handed over: a small bottle in its own colour
      if (f.d) return draw(f, k, P, T, H, face);
      const el = f.col === '#9dcbff' ? 'frost' : 'holy', A = W2S(f.x, f.y, 1), B = W2S(f.x2, f.y2, .6), n = ydGrain(T), u = ydUnit() * n, q = Math.min(1, k / .7), at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - Math.sin(Math.PI * t) * T];
      if (k < .7) { const p = at(q), pic = ydTonic(el, YD_MAGIC[el]); ydMotes(10, f.n, q, 0, YD_MAGIC[el], (i, v, r) => { const b = at(Math.max(0, q - r(0) * .25)); return [b[0], b[1] + (r(1) - .5) * T * .1]; }); ydGlow(el, p[0], p[1], T * .3, .35); ydStamp(pic, p[0] - 5 * u, p[1] - 7.5 * u, n); }
      else { const v = (k - .7) / .3; ydGlow(el, B[0], B[1], T * .6, .5 * (1 - v)); ydFling(B, T, 16, f, v, YD_MAGIC[el], .5, .4); }
    };
  }
