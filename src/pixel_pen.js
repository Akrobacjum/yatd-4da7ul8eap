  // A pen for the effects. It takes the canvas calls the effects already make
  // (arcs, curves, lines, tilted floor shapes) and fills whole scene pixels
  // instead, without grey edges: a ring of smoke, a puddle or a spark comes out
  // as pixel art of the scene's own density. One shape is one fill, so a
  // see-through shape never covers itself twice.
  const ydPen = (() => {
    const MAX = 4096;
    let g = null, M = null, subs = [], cur = null, dash = [], real = false;
    const mat = () => M || (M = g.getTransform());
    const pt = (x, y) => { const m = mat(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
    const size = () => { const m = mat(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); };
    const start = p => { cur = [p]; cur.shut = false; subs.push(cur); };
    const add = p => { if (cur) cur.push(p); else start(p); };
    // whole-pixel boxes in one path; the paint keeps the caller's own transform (gradients)
    function ink(boxes, style) {
      if (!boxes.length) return;
      const m = mat(), old = g.fillStyle;
      g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath();
      for (let i = 0; i < boxes.length; i += 4) g.rect(boxes[i], boxes[i + 1], boxes[i + 2], boxes[i + 3]);
      g.setTransform(m); if (style !== undefined) g.fillStyle = style;
      g.fill(); if (style !== undefined) g.fillStyle = old;
    }
    function cover(paths, even) {
      const H = g.canvas.height, W = g.canvas.width, edges = []; let top = MAX, end = -MAX, left = MAX, right = -MAX;
      for (const s of paths) {
        const n = s.length; if (n < 2) continue;
        for (let i = 0; i < n; i++) {
          const a = s[i], b = s[(i + 1) % n];
          if (a[0] < left) left = a[0]; if (a[0] > right) right = a[0]; if (a[1] < top) top = a[1]; if (a[1] > end) end = a[1];
          if (a[1] !== b[1]) edges.push(a[1] < b[1] ? [a[1], b[1], a[0], (b[0] - a[0]) / (b[1] - a[1]), 1] : [b[1], a[1], b[0], (a[0] - b[0]) / (a[1] - b[1]), -1]);
        }
      }
      const out = []; if (right < 0 || left > W || end < 0 || top > H || top === MAX) return out;
      // Something smaller than a pixel still leaves one.
      if (right - left < 1.2 && end - top < 1.2) { out.push(Math.floor((left + right) / 2), Math.floor((top + end) / 2), 1, 1); return out; }
      const y0 = Math.max(0, Math.ceil(top - .5)), y1 = Math.min(H - 1, Math.floor(end - .5)); let px = -1, pw = -1, k = -4;
      edges.sort((a, b) => a[0] - b[0]);
      let live = [], next = 0;
      for (let y = y0; y <= y1; y++) {
        const c = y + .5, xs = [];
        while (next < edges.length && edges[next][0] <= c) live.push(edges[next++]);
        live = live.filter(e => e[1] > c);
        for (const e of live) xs.push([e[2] + (c - e[0]) * e[3], e[4]]);
        xs.sort((a, b) => a[0] - b[0]);
        let w = 0, spans = 0;
        for (let i = 0; i + 1 < xs.length; i++) {
          w += even ? 1 : xs[i][1]; if (even ? w % 2 === 0 : w === 0) continue;
          let a = Math.max(0, Math.ceil(xs[i][0] - .5)), b = Math.min(W, Math.ceil(xs[i + 1][0] - .5));
          if (b <= a) { if (xs[i + 1][0] - xs[i][0] < .3 || xs[i][0] < 0 || xs[i][0] >= W) continue; a = Math.floor((xs[i][0] + xs[i + 1][0]) / 2); b = a + 1; }
          spans++;
          if (spans === 1 && a === px && b - a === pw && out[k + 1] + out[k + 3] === y) out[k + 3]++;
          else { k = out.length; out.push(a, y, b - a, 1); }
          px = a; pw = b - a;
        }
        if (spans !== 1) px = -1;
      }
      return out;
    }
    function trace(paths, width) {
      const w = Math.max(1, Math.round(width)), o = Math.floor((w - 1) / 2), out = [], W = g.canvas.width + w, H = g.canvas.height + w;
      const beat = dash.length ? dash.map(d => Math.max(1, d * size())) : null, all = beat && beat.reduce((a, b) => a + b, 0);
      for (const s of paths) {
        const n = s.length + (s.shut ? 1 : 0); let run = 0, lx = null, ly = null;
        for (let i = 1; i < n; i++) {
          const a = s[i - 1], b = s[i % s.length], dx = b[0] - a[0], dy = b[1] - a[1];
          if (Math.max(a[0], b[0]) < -w || Math.max(a[1], b[1]) < -w || Math.min(a[0], b[0]) > W || Math.min(a[1], b[1]) > H) { run += Math.hypot(dx, dy); continue; }
          const steps = Math.min(MAX, Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))))), part = Math.hypot(dx, dy) / steps;
          for (let q = i === 1 ? 0 : 1; q <= steps; q++) {
            run += part;
            if (beat) { let u = run % all, j = 0; while (u >= beat[j]) { u -= beat[j]; j = (j + 1) % beat.length; } if (j % 2) continue; }
            const x = Math.floor(a[0] + dx * q / steps), y = Math.floor(a[1] + dy * q / steps);
            if (x === lx && y === ly) continue; lx = x; ly = y;
            if (w > 3) { out.push(x - o, y - o + 1, w, w - 2, x - o + 1, y - o, w - 2, w); } else out.push(x - o, y - o, w, w);
          }
        }
      }
      return out;
    }
    const pen = {
      beginPath() { subs = []; cur = null; }, moveTo(x, y) { start(pt(x, y)); }, lineTo(x, y) { add(pt(x, y)); },
      closePath() { if (cur && cur.length) { cur.shut = true; const p = cur[0]; cur = [p]; subs.push(cur); } },
      quadraticCurveTo(a, b, x, y) { const c = pt(a, b), e = pt(x, y); if (!cur) start(c); const s = cur[cur.length - 1], n = Math.min(16, Math.max(3, Math.ceil(Math.hypot(e[0] - s[0], e[1] - s[1]) / 4) + 2)); for (let i = 1; i <= n; i++) { const t = i / n, r = 1 - t; cur.push([r * r * s[0] + 2 * r * t * c[0] + t * t * e[0], r * r * s[1] + 2 * r * t * c[1] + t * t * e[1]]); } },
      bezierCurveTo(a, b, c, d, x, y) { const p = pt(a, b), q = pt(c, d), e = pt(x, y); if (!cur) start(p); const s = cur[cur.length - 1], n = Math.min(20, Math.max(4, Math.ceil(Math.hypot(e[0] - s[0], e[1] - s[1]) / 4) + 3)); for (let i = 1; i <= n; i++) { const t = i / n, r = 1 - t; cur.push([r * r * r * s[0] + 3 * r * r * t * p[0] + 3 * r * t * t * q[0] + t * t * t * e[0], r * r * r * s[1] + 3 * r * r * t * p[1] + 3 * r * t * t * q[1] + t * t * t * e[1]]); } },
      arc(x, y, r, a, b, back) { pen.ellipse(x, y, r, r, 0, a, b, back); },
      ellipse(x, y, rx, ry, rot, a, b, back) {
        const full = Math.PI * 2; let sweep = b - a;
        if (back) { sweep = -((-sweep % full + full) % full || (sweep ? full : 0)); } else if (sweep >= full) sweep = full; else sweep = (sweep % full + full) % full;
        const n = Math.max(6, Math.min(40, Math.ceil(Math.sqrt(Math.max(rx, ry) * size()) * 5 * Math.abs(sweep) / full))), c = Math.cos(rot), s = Math.sin(rot);
        for (let i = 0; i <= n; i++) { const t = a + sweep * i / n, u = Math.cos(t) * rx, v = Math.sin(t) * ry; add(pt(x + u * c - v * s, y + u * s + v * c)); }
      },
      rect(x, y, w, h) { start(pt(x, y)); cur.push(pt(x + w, y), pt(x + w, y + h), pt(x, y + h)); cur.shut = true; cur = null; },
      fill(p, rule) {
        if (p && typeof p === 'object') return rule ? g.fill(p, rule) : g.fill(p);
        if (g.shadowBlur > 0) { real = true; pen._native(); g.setTransform(mat()); return; }
        ink(cover(subs, p === 'evenodd'));
      },
      stroke(p) { if (p) return g.stroke(p); ink(trace(subs, g.lineWidth * size()), g.strokeStyle); },
      fillRect(x, y, w, h) {
        const m = mat();
        if (Math.abs(m.b) + Math.abs(m.c) < 1e-6) {   // upright: one plain box, much cheaper than a path
          const p = m.a * x + m.e, q = m.a * w, r = m.d * y + m.f, s = m.d * h, W = Math.max(1, Math.round(Math.abs(q))), H = Math.max(1, Math.round(Math.abs(s)));
          g.fillRect((Math.round(q < 0 ? p + q : p) - m.e) / m.a, (Math.round(s < 0 ? r + s : r) - m.f) / m.d, W / m.a, H / m.d);
        }
        else { const s = [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)]; ink(cover([s], false)); }
      },
      strokeRect(x, y, w, h) { const s = [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)]; s.shut = true; ink(trace([s], g.lineWidth * size()), g.strokeStyle); },
      _native() { const m = mat(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); for (const s of subs) { s.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (s.shut) g.closePath(); } if (real) { g.fill(); real = false; } g.setTransform(m); },
      clip(p, rule) { if (p && typeof p === 'object') return rule ? g.clip(p, rule) : g.clip(p); pen._native(); g.clip(p || 'nonzero'); },
      setLineDash(d) { dash = d || []; }, getLineDash() { return dash; },
      save() { g.save(); }, restore() { g.restore(); M = null; }
    };
    // A soft gradient becomes a few flat steps.
    const step = gr => { const list = [], own = gr.addColorStop.bind(gr); gr.addColorStop = (at, c) => { list.push([at, c]); if (at < 1 && list.length < 9) return; ydSteps(list).forEach(q => own(q[0], q[1])); }; return gr; };
    pen.createLinearGradient = (...a) => step(g.createLinearGradient(...a));
    pen.createRadialGradient = (...a) => step(g.createRadialGradient(...a));
    for (const k of ['translate', 'scale', 'rotate', 'transform', 'setTransform', 'resetTransform']) pen[k] = (...a) => { g[k](...a); M = null; };
    for (const k of ['drawImage', 'fillText', 'strokeText', 'measureText', 'getTransform', 'clearRect', 'createPattern', 'getImageData', 'putImageData']) pen[k] = (...a) => g[k](...a);
    for (const k of ['canvas', 'fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'globalCompositeOperation', 'font', 'textAlign', 'textBaseline', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'shadowColor', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter'])
      Object.defineProperty(pen, k, { get: () => g[k], set: v => { g[k] = v; } });
    pen.isPen = true;
    pen._target = () => g;
    pen.on = c => { const keep = [g, M, subs, cur, dash]; g = c; M = null; subs = []; cur = null; dash = []; return keep; };
    pen.off = keep => { [g, M, subs, cur, dash] = keep; };
    return pen;
  })();
  // Runs fn with the pen in place of the canvas. The lowest graphics levels keep the plain calls.
  function ydPixels(fn) {
    if (ctx.isPen || GFX.lvl > 2) return fn();
    const c = ctx, old = rc, keep = ydPen.on(c); ctx = rc = ydPen;
    c.save();
    try { return fn(); } finally { c.restore(); ctx = c; rc = old; ydPen.off(keep); }
  }
  const ydRGBA = new Map();
  function ydColour(c) {
    let v = ydRGBA.get(c); if (v) return v;
    let m = /^#([0-9a-f]{3,8})$/i.exec(c);
    if (m) { let h = m[1]; if (h.length < 6) h = [...h].map(q => q + q).join(''); v = [0, 2, 4, 6].map(i => i < h.length ? parseInt(h.slice(i, i + 2), 16) : 255); v[3] /= 255; }
    else { m = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); v = [m[0], m[1], m[2], m[3] ?? 1]; }
    if (ydRGBA.size > 2000) ydRGBA.clear(); ydRGBA.set(c, v); return v;
  }
  // The stops of a smooth ramp turned into n flat bands.
  function ydSteps(stops, n = 6) {
    const s = stops.map(q => [q[0], ydColour(q[1])]).sort((a, b) => a[0] - b[0]);
    const at = u => { let i = 0; while (i < s.length - 2 && s[i + 1][0] < u) i++; const a = s[i], b = s[Math.min(i + 1, s.length - 1)], k = b[0] > a[0] ? clamp((u - a[0]) / (b[0] - a[0]), 0, 1) : 0; return a[1].map((v, j) => v + (b[1][j] - v) * k); };
    const out = [], lo = s[0][0], hi = s[s.length - 1][0];
    for (let i = 0; i < n; i++) { const c = at(lo + (hi - lo) * (i + .5) / n), css = 'rgba(' + c.slice(0, 3).map(Math.round) + ',' + c[3].toFixed(3) + ')'; out.push([lo + (hi - lo) * i / n, css], [lo + (hi - lo) * (i + 1) / n, css]); }
    return out;
  }
  // One fire for every flame in the game. Hot gas rises through a drifting
  // noise: the edge tears, tongues of uneven length part and go out, nothing is
  // mirrored. Each size and colour is a short film of whole pixels, painted
  // frame by frame when first needed. h: its height, w: its width (CSS px).
  const YD_FIRE = ['#8e2430', '#d8502c', '#ff8b38', '#ffd36e', '#fff3c0'], YD_FIRE_N = 24, ydFilms = new Map();
  function ydFireNoise(x, y, wrap, salt) {
    const X = Math.floor(x), Y = Math.floor(y); let a = x - X, b = y - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const c = (i, j) => { let h = Math.imul(i + salt * 57, 374761393) + Math.imul(((j % wrap) + wrap) % wrap, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const p = c(X, Y), q = c(X, Y + 1); return (p + (c(X + 1, Y) - p) * a) * (1 - b) + (q + (c(X + 1, Y + 1) - q) * a) * b;
  }
  function ydFireFrame(film, n) {
    const { W, H, half, tall, ink, kind } = film, img = new ImageData(W, H), d = img.data, t = n / YD_FIRE_N, big = Math.min(1, tall / 26), wide = clamp(half * 2.2 / tall, .7, 2.6), across = wide * Math.max(1, half / 12), up = Math.max(1, tall / 40), body = clamp((half - 9) / 14, 0, 1);
    for (let j = 0; j < H; j++) {
      const v = (H - 1 - j) / tall, sway = ((ydFireNoise(v * 1.6 + 3, -t * 4 + v * 1.7, 4, kind) - .5) * 1.5 + (ydFireNoise(v * 3.4, -t * 9 + v * 3, 9, kind + 3) - .5) * .6) * Math.pow(v, .8);
      const wall = v < .16 ? .62 + v * 2.2 : .98 * Math.pow(Math.max(0, 1.18 - v), .85) * (v > 1.1 ? .5 : 1);
      for (let i = 0; i < W; i++) {
        const u = (i + .5 - W / 2) / (half + .5), a = Math.abs(u - sway) / Math.max(.08, wall);
        const noise = ydFireNoise(u * 1.5 * across + 20, v * 2.6 * up - t * 10 + 40, 10, kind + 7) * .62 + ydFireNoise(u * 3.3 * across + 9, v * 5 * up - t * 20 + 80, 20, kind + 11) * .38;
        const heat = 1 - a + (noise - .52) * (.55 + 2.5 * v) * (.6 + .4 * big) - Math.max(0, v - .75) * .9 - (v < .1 ? Math.pow(Math.abs(u), 1.5) * (.1 - v) * 9 : 0)
          - body * Math.max(0, v - .2) * (.35 + 2.6 * Math.max(0, ydFireNoise(u * 2.6 + 31, -t * 5, 5, kind + 17) - .32));   // a wide fire has several tongues
        if (heat < .1) continue;
        const hot = heat * (1.12 - v * .62) + .05, k = hot > .86 ? 4 : hot > .6 ? 3 : hot > .36 ? 2 : hot > .19 || tall < 9 ? 1 : 0, o = (j * W + i) * 4, c = ink[k];
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    film.pic.getContext('2d').putImageData(img, n * W, 0); film.done[n] = 1;
  }
  function ydFlame(x, y, h, w, seed = 0, ink = YD_FIRE, time = realNow) {
    const u = ydUnit(), step = Math.max(1, Math.round(h / u * .12)), tall = Math.max(3, Math.min(220, Math.round(h / u / step) * step)), half = Math.max(1, Math.min(120, Math.round(w / u / 2))), kind = Math.abs(Math.round(seed * 7)) % 4;
    const id = tall + '|' + half + '|' + kind + '|' + ink[1] + ink[3]; let film = ydFilms.get(id);
    if (!film) {
      if (ydFilms.size > 150) ydFilms.clear();
      const W = Math.ceil(half * 3.1) + 3, H = Math.ceil(tall * 1.22) + 1, pic = document.createElement('canvas'); pic.width = W * YD_FIRE_N; pic.height = H;
      ydFilms.set(id, film = { W, H, half, tall, kind, pic, ink: ink.map(c => ydColour(c)), done: new Uint8Array(YD_FIRE_N) });
    }
    const n = reduceMotion ? Math.abs(Math.floor(seed * 5)) % YD_FIRE_N : ((Math.floor(time * 12 + seed * 3.7) % YD_FIRE_N) + YD_FIRE_N) % YD_FIRE_N;
    if (!film.done[n]) ydFireFrame(film, n);
    const old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(film.pic, n * film.W, 0, film.W, film.H, ydSnapX(x - film.W * u / 2), ydSnapY(y) - film.H * u, film.W * u, film.H * u); ctx.imageSmoothingEnabled = old;
    if (!reduceMotion && tall > 5 && GFX.lvl < 3) ydEmbers(x, y, h, w, seed, ink, time, tall);
  }
  // What a fire throws around it: glowing embers carried by the hot air, quick
  // sparks that crackle out and fall, a flake of ash. No two flights are alike:
  // each one draws new numbers. Fewer on the lower graphics levels.
  function ydEmbers(x, y, h, w, seed, ink, time, tall) {
    const u = ydUnit(), big = tall < 12 ? .4 : tall < 20 ? .75 : 1, own = Math.round(Math.abs(seed) * 131), lv = clamp(GFX.lvl, 0, 2), wide = w * .5 + u * 2;
    const go = (n, salt, life, vary, paint) => {
      for (let i = 0; i < Math.ceil(n * big); i++) {
        const L = life + vary * ydCell(i, own, salt), t = time / L + ydCell(i, own, salt + 1), c = Math.floor(t);
        paint(t - c, q => ydCell(i * 7 + q, own + c * 13, salt + 2));
      }
    };
    go([11, 6, 3][lv], 11, 1.1, 1.5, (k, r) => {
      if (r(0) < .15) return;
      const rise = h * (.35 + r(1) * 1.5 + .35) * (1 - (1 - k) * (1 - k) * .55 - .45 * (1 - k)), curl = Math.sin(k * (3 + r(2) * 5) + r(3) * 6.3) * (.25 + k) + (r(4) - .5) * 2.6 * k;
      if (k > .55 && ydCell(Math.floor(time * 14), own, Math.round(r(5) * 999)) < (k - .5) * 1.3) return;   // it glimmers before it goes out
      const px = x + (r(6) - .5) * w * .8 + curl * wide, py = y - h * .22 - rise, fat = r(7) > .5 && k < .7 && tall > 14;
      if (fat && lv < 2) { ctx.save(); ctx.globalAlpha *= .28; ctx.fillStyle = ink[2]; ydDot(px, py, 4, 2); ydDot(px, py, 2, 4); ctx.restore(); }   // the glow of a big one
      ctx.fillStyle = ink[k < .22 ? 4 : k < .5 ? 3 : k < .78 ? 2 : 1]; ydDot(px, py, fat ? 2 : 1);
    });
    go([4, 2, 1][lv], 31, .8, 1.4, (k, r) => {
      const q = k * 2.6; if (q > 1 || r(0) < .35) return;   // a crackle, then a pause
      const vx = (r(1) - .5) * 5.2 * wide, vy = h * (1.1 + r(2) * 1.1), at = v => [x + vx * v, y - h * .4 - vy * v + h * 1.25 * v * v];
      ctx.fillStyle = ink[q < .45 ? 4 : q < .75 ? 3 : 2]; ydDot(...at(q), 1);
      if (q > .06 && q < .8) { ctx.fillStyle = ink[2]; ydDot(...at(q - .06), 1); }
    });
    if (lv < 1 && tall > 18) go(2, 51, 2.6, 2, (k, r) => {
      ctx.save(); ctx.globalAlpha *= .75 * Math.sin(k * Math.PI); ctx.fillStyle = '#8b8590';
      ydDot(x + (r(1) - .5) * w + Math.sin(k * 7 + r(2) * 6) * wide * .7 + (r(3) - .5) * wide * 3 * k, y - h * (.8 + k * 1.5), 1); ctx.restore();
    });
  }
  const ydFireInk = (outer, inner) => [ydTint(ydHex(outer), -.35), ydHex(outer), ydMix(outer, inner, .5), ydHex(inner), ydTint(ydHex(inner), .6)];
  const ydInkSets = new Map();
  function ydInks(outer, inner) { const id = outer + inner; let v = ydInkSets.get(id); if (!v) ydInkSets.set(id, v = ydFireInk(outer, inner)); return v; }
  const ydHex = c => '#' + ydColour(c).slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const ydMix = (a, b, k) => { const p = ydColour(a), q = ydColour(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * k).toString(16).padStart(2, '0')).join(''); };
