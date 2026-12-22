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
        if (Math.abs(m.b) + Math.abs(m.c) < 1e-6) { const a = pt(x, y), b = pt(x + w, y + h), l = Math.round(Math.min(a[0], b[0])), t = Math.round(Math.min(a[1], b[1])); ink([l, t, Math.max(1, Math.round(Math.abs(b[0] - a[0]))), Math.max(1, Math.round(Math.abs(b[1] - a[1])))]); }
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
  // One flame for every fire in the game: tongues made of columns a pixel wide,
  // four flat colours from the rim to the core. h: its height, w: its width (CSS px).
  const YD_FIRE = ['#8e2430', '#d8502c', '#ff8b38', '#ffd36e', '#fff3c0'];
  function ydFlame(x, y, h, w, seed = 0, ink = YD_FIRE, time = realNow) {
    const u = ydUnit(), t = reduceMotion ? seed : Math.floor(time * 13 + seed * 3) / 13, half = Math.max(1, Math.round(w / u / 2)), tall = h / u;
    const lean = reduceMotion ? 0 : Math.sin(t * 5.1 + seed) * .16, x0 = ydSnapX(x), y0 = ydSnapY(y);
    for (let i = -half; i <= half; i++) {
      const v = i / (half + .6), a = Math.abs(v - lean * .8), wave = Math.sin(v * 5.3 + t * 8.1 + seed * 2.1) * .5 + Math.sin(v * 9.7 - t * 12.3 + seed) * .5;
      const top = tall * Math.pow(Math.max(0, 1 - a), .8) * (.86 + .22 * wave * (1 - a * .5)), low = Math.round(v * v * tall * .16);
      if (top < 1) continue;
      const core = Math.max(0, 1 - Math.abs(v) * 1.25), part = [1, .9, .55 + .3 * core, .28 + .42 * core, .42 * core];
      for (let k = tall < 20 ? 1 : 0; k < 5; k++) { const n = Math.round(top * part[k]) - low; if (n < 1) continue; ctx.fillStyle = ink[k]; ctx.fillRect(x0 + i * u, y0 - (n + low) * u, u, n * u); }
    }
    if (!reduceMotion && tall > 8 && GFX.lvl < 3) for (let i = 0; i < 2; i++) {   // sparks that part from it
      const k = (time * 1.1 + i * .5 + seed * .37) % 1; ctx.fillStyle = ink[k > .55 ? 2 : 3]; if (k < .9) ydDot(x + Math.sin(k * 6 + i * 3 + seed) * w * .4, y - h * (.75 + k * .8), 1);
    }
  }
  const ydFireInk = (outer, inner) => [ydTint(ydHex(outer), -.35), ydHex(outer), ydMix(outer, inner, .5), ydHex(inner), ydTint(ydHex(inner), .6)];
  const ydInkSets = new Map();
  function ydInks(outer, inner) { const id = outer + inner; let v = ydInkSets.get(id); if (!v) ydInkSets.set(id, v = ydFireInk(outer, inner)); return v; }
  const ydHex = c => '#' + ydColour(c).slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const ydMix = (a, b, k) => { const p = ydColour(a), q = ydColour(b); return '#' + [0, 1, 2].map(i => Math.round(p[i] + (q[i] - p[i]) * k).toString(16).padStart(2, '0')).join(''); };
