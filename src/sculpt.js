  // 0.36.0: small sculptures. A model is a distance field (round, bent, dented,
  // joined bodies instead of a few flat boxes) seen by the dungeon's camera and
  // lit like its furniture: light from above and the south, the east side dark.
  // Every material has its own grain, scratches and dirt in the corners. The
  // picture has one ray for one pixel of the scene and is kept, so on the map
  // it costs a single drawImage.
  //
  //   ydSculptures.name = { box: [half width, top], sdf(x, y, z) { ydUnite(distance, material); } }
  //
  // x, y: tiles from the middle of the thing, z: up from the floor. South is +y,
  // east is +x and the viewer stands south-east: see ydFace.
  const ydSculptures = {};
  let ydSD = 9, ydSM = null;   // the nearest surface so far and what it is made of
  const ydUnite = (d, m) => { if (d < ydSD) { ydSD = d; ydSM = m; } };
  // bodies
  const sdBox = (x, y, z, a, b, c, r = 0) => { const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r, i = Math.max(p, q, s); return i <= 0 ? i - r : Math.sqrt((p > 0 ? p * p : 0) + (q > 0 ? q * q : 0) + (s > 0 ? s * s : 0)) - r; };
  const sdDisc = (x, y, z, R, h, r = 0) => { const p = Math.sqrt(x * x + y * y) - R + r, q = Math.abs(z) - h + r, i = Math.max(p, q); return i <= 0 ? i - r : Math.sqrt((p > 0 ? p * p : 0) + (q > 0 ? q * q : 0)) - r; };
  const sdBall = (x, y, z, r) => Math.sqrt(x * x + y * y + z * z) - r;
  const sdEgg = (x, y, z, a, b, c) => { const k = Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)); return (k - 1) * Math.min(a, b, c) * (k > 1 ? 1 : .9); };
  const sdRing = (x, y, z, R, r) => { const q = Math.sqrt(x * x + y * y) - R; return Math.sqrt(q * q + z * z) - r; };   // lying flat
  const sdRod = (x, y, z, A, B, r, r2 = r) => { const a = B[0] - A[0], b = B[1] - A[1], c = B[2] - A[2], t = Math.max(0, Math.min(1, ((x - A[0]) * a + (y - A[1]) * b + (z - A[2]) * c) / (a * a + b * b + c * c))); return Math.sqrt((x - A[0] - a * t) ** 2 + (y - A[1] - b * t) ** 2 + (z - A[2] - c * t) ** 2) - r - (r2 - r) * t; };
  const sdChain = (x, y, z, P, r) => { let d = 9; for (let i = 1; i < P.length; i++) d = Math.min(d, sdRod(x, y, z, P[i - 1], P[i], r)); return d; };
  const sdMelt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };   // joined without an edge
  const sdCarve = (a, b, k) => -sdMelt(-a, b, k);   // b taken out of a
  // Turned towards the viewer: u runs right on the screen, v towards the camera.
  const ydFace = (x, y) => [(x - y) * R2, (x + y) * R2];
  // noise
  const ydCell = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function ydGrit(x, y, z) {   // 0..1, smooth
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
    const l = (p, q, t) => p + (q - p) * t;
    return l(l(l(ydCell(X, Y, Z), ydCell(X + 1, Y, Z), a), l(ydCell(X, Y + 1, Z), ydCell(X + 1, Y + 1, Z), a), b), l(l(ydCell(X, Y, Z + 1), ydCell(X + 1, Y, Z + 1), a), l(ydCell(X, Y + 1, Z + 1), ydCell(X + 1, Y + 1, Z + 1), a), b), c);
  }
  const ydRough = (x, y, z) => ydGrit(x, y, z) * .55 + ydGrit(x * 2.1 + 5, y * 2.1, z * 2.1) * .3 + ydGrit(x * 4.3, y * 4.3 + 9, z * 4.3) * .15;
  // Materials. ink: shade, body, light. paint(x, y, z, wear, dirt) gives how
  // far the colour moves (-1 to 1); rust is a second colour that settles in patches and corners.
  const ydStuff = (ink, q = {}) => Object.assign({ ink: ink.map(c => ydColour(c).slice(0, 3)), shine: 0, gloss: 12, wear: .3, grime: .6, rough: .5, grain: 26 }, q, { rust: q.rust && ydColour(q.rust).slice(0, 3) });
  const YD_STUFF = {
    oak: ydStuff(['#3d2620', '#80532f', '#b98a52'], { shine: .08, wear: .5, bump: .5, paint: (x, y, z) => (ydGrit(x * 9, y * 60, z * 60) - .5) * .9 + (ydGrit(x * 20 + 3, y * 130, z * 130) - .5) * .5 }),   // the grain runs along x
    post: ydStuff(['#3d2620', '#80532f', '#b98a52'], { shine: .08, wear: .5, bump: .5, paint: (x, y, z) => (ydGrit(x * 60, y * 60, z * 9) - .5) * 1.1 }),
    iron: ydStuff(['#2c3140', '#6d7789', '#c9d3dc'], { shine: .75, gloss: 16, wear: .75, rust: '#7a4a35', rusty: .3, bump: .35 }),
    steel: ydStuff(['#343c50', '#7f8da1', '#dbe5ea'], { shine: .7, gloss: 20, wear: .55, rust: '#6f5648', rusty: .16, bump: .22, paint: (x, y, z) => (ydGrit(x * 14 + z * 40, y * 14 - z * 40, z * 6) - .5) * .5 }),
    black: ydStuff(['#171a26', '#3f4458', '#8d96aa'], { shine: .7, gloss: 14, wear: .8, rust: '#65453a', rusty: .3, bump: .55 }),
    violet: ydStuff(['#2f2244', '#6d5493', '#c5aae2'], { shine: .65, gloss: 16, wear: .75, rust: '#3c2b4e', rusty: .35, bump: .35 }),
    gold: ydStuff(['#6a3b1c', '#c98b35', '#ffe08e'], { shine: .8, gloss: 14, wear: .45, rough: .32, grime: .8, rust: '#7a4a24', rusty: .2, bump: .2 }),
    brass: ydStuff(['#51331f', '#a87435', '#f0ca78'], { shine: .75, gloss: 14, wear: .7, grime: .85, rust: '#54563c', rusty: .3, bump: .3 }),
    hide: ydStuff(['#341f1b', '#80502e', '#c08b52'], { shine: .2, gloss: 7, wear: .6, bump: .8, grain: 42, rust: '#4b2e24', rusty: .35 }),
    suede: ydStuff(['#6b4a35', '#bd9464', '#ecd3a0'], { shine: .05, wear: .4, bump: .8, grain: 50, rust: '#86623f', rusty: .3 }),
    red: ydStuff(['#4a1420', '#a5343c', '#e0705c'], { shine: .1, wear: .5, bump: .7, grain: 40, rust: '#5c2a28', rusty: .3 }),
    velvet: ydStuff(['#251434', '#5b3378', '#a673c4'], { shine: .18, gloss: 4, wear: .2, bump: .5, grain: 60, rust: '#3c2152', rusty: .3 }),
    blue: ydStuff(['#152648', '#2f64a6', '#74aee0'], { shine: .3, gloss: 12, wear: .9, chip: '#8d7356', bump: .35 }),
    ivory: ydStuff(['#7c6146', '#dcc593', '#fff6d8'], { shine: .3, wear: .5, grime: .8, bump: .3, rust: '#a08357', rusty: .25 }),
    cork: ydStuff(['#573522', '#a87748', '#d9ad74'], { wear: .3, bump: 1, grain: 60, rust: '#6e4a30', rusty: .3 }),
    twine: ydStuff(['#5b4029', '#b58d55', '#e6c88f'], { wear: .3, bump: .6, grain: 70 }),
    stone: ydStuff(['#262735', '#575869', '#8d8d9b'], { shine: .05, wear: .6, bump: 1, grain: 22, rust: '#3d4440', rusty: .35 }),
    dark: ydStuff(['#120d15', '#241a22', '#3a2a2c'], { wear: 0, bump: .4 }),
    wax: ydStuff(['#a88555', '#e8cf97', '#fff6d0'], { shine: .2, wear: 0, grime: .3 }),
    blood: ydStuff(['#5a1022', '#c8303f', '#ff8d76'], { shine: 1.2, gloss: 40, wear: 0, grime: .2, bump: 0, glass: .5 }),
    glass: ydStuff(['#33485c', '#7d9fb2', '#dff2f4'], { shine: 1.3, gloss: 40, wear: 0, grime: .2, bump: 0, glass: .3 }),
    ruby: ydStuff(['#5c0f24', '#d43a4c', '#ffb09a'], { shine: 1.3, gloss: 24, wear: 0, grime: .3, glass: .45 }),
    sapphire: ydStuff(['#17386e', '#4a8fdc', '#d2efff'], { shine: 1.3, gloss: 24, wear: 0, grime: .3, glass: .45 }),
    amethyst: ydStuff(['#3d1d72', '#9562e0', '#f0d8ff'], { shine: 1.3, gloss: 24, wear: 0, grime: .3, glass: .55 }),
    lamp: ydStuff(['#d0682a', '#ffc25c', '#fff3c4'], { glow: 1, wear: 0, grime: .4 })
  };
  const YD_SUN = (() => { const v = [.12, .56, .82], l = Math.hypot(...v); return v.map(q => q / l); })();
  function ydSculptRow(job) {   // one line of the picture
    const { def, tile, W, x0, y0, sp, cp, data } = job, j = job.row++, b = (y0 - j - .5) / tile, [lx, ly, lz] = YD_SUN, far = def.box[0] * 1.5 + def.box[1];
    const D = (x, y, z) => { ydSD = 9; def.sdf(x, y, z); return ydSD; };
    const starts = job.starts, near = 2.9 / tile;
    if (j % 4 === 0) for (let i = 0; i < W; i += 4) {   // four by four rays go as one for as long as nothing is near
      const a = (i + 2 - x0) / tile, q = b - 1.5 / tile, bx = R2 * a - R2 * sp * q, by = -R2 * a - R2 * sp * q, bz = cp * q; let c = far, hit = false;
      for (let k = 0; k < 40; k++) { const z = bz + sp * c; if (z < -near) break; const d = D(bx + R2 * cp * c, by + R2 * cp * c, z) * .82; if (d < near) { hit = true; break; } c -= d - near * .6; }
      starts[i >> 2] = hit ? c + near : -99;
    }
    const nx = R2 * cp, ny = nx, nz = sp, hx = lx + nx, hy = ly + ny, hz = lz + nz, hl = Math.hypot(hx, hy, hz);
    for (let i = 0; i < W; i++) {
      const a = (i + .5 - x0) / tile, bx = R2 * a - R2 * sp * b, by = -R2 * a - R2 * sp * b, bz = cp * b;
      let c = starts[i >> 2], d = 9, x, y, z, k = 0;
      if (c < -9) continue;
      for (; k < 90; k++) {
        x = bx + nx * c; y = by + ny * c; z = bz + nz * c;
        if (z < -.004) break;
        d = D(x, y, z); if (d < .0022) break;
        c -= Math.max(.0016, d * .82);
      }
      if (d >= .006 || z < -.004) continue;
      let m = ydSM; const e = .5 / tile + .002;
      if (def.skin) m = def.skin(m, x, y, z) || m;
      const d1 = D(x + e, y - e, z - e), d2 = D(x - e, y - e, z + e), d3 = D(x - e, y + e, z - e), d4 = D(x + e, y + e, z + e);
      let gx = (d1 - d2 - d3 + d4) * .5, gy = (d3 - d1 - d2 + d4) * .5, gz = (d2 - d1 - d3 + d4) * .5;
      if (m.bump) { const s = m.grain, o = ydGrit(x * s, y * s, z * s), w = m.bump * e * .9; gx += (ydGrit(x * s + .6, y * s, z * s) - o) * w; gy += (ydGrit(x * s, y * s + .6, z * s) - o) * w; gz += (ydGrit(x * s, y * s, z * s + .6) - o) * w; }
      let g = Math.hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g;
      // corners are dark and hold dirt, edges are worn
      let ao = 1; for (const h of [.02, .05, .1]) ao -= Math.max(0, h - D(x + gx * h, y + gy * h, z + gz * h)) * (h < .03 ? 9 : 4.2); ao = Math.max(.25, ao);
      const edge = Math.min(1, Math.max(0, D(x - gx * .026, y - gy * .026, z - gz * .026) + .026) * 45);
      let shade = 1; for (let t = .03; t < .5;) { const q = D(x + lx * t, y + ly * t, z + lz * t); if (q < .003) { shade = 0; break; } shade = Math.min(shade, q * 9 / t); t += Math.max(.022, q); }
      const dif = Math.max(0, gx * lx + gy * ly + gz * lz) * (.32 + .68 * shade), spec = Math.pow(Math.max(0, (gx * hx + gy * hy + gz * hz) / hl), m.gloss) * m.shine * (.25 + .75 * shade);
      const rough = ydRough(x * 13 + 7, y * 13 + 3, z * 13), fine = ydGrit(x * 48, y * 48 + 11, z * 48);
      let tone = m.paint ? m.paint(x, y, z) : (rough - .5) * 1.1 + (fine - .5) * .5;
      tone += edge * m.wear * (.4 + fine) - (1 - ao) * m.grime;
      let light = .27 + .13 * Math.max(0, gz) + .95 * dif; light *= .5 + .5 * ao; if (z < .05) light *= .76 + z * 4.8;
      const [lo, mid, hi] = m.ink, at = Math.max(-1, Math.min(1, tone * m.rough * 1.1 + (light - .8) * .75 + (m.glass ? (1 - Math.abs(gx * nx + gy * ny + gz * nz)) * m.glass * 1.5 : 0))), p = at < 0 ? lo : hi, w = Math.abs(at) * .85;
      let out = [0, 1, 2].map(q => mid[q] + (p[q] - mid[q]) * w);
      if (m.rust) { const r = Math.max(0, Math.min(1, (rough + (1 - ao) * .5 - (1 - m.rusty)) * 4 - edge * .8 + .4)) * .72; out = out.map((v, q) => v + (m.rust[q] * (.7 + fine * .6) - v) * r); }
      if (m.chip && edge * .7 + rough + fine * .25 > 1.2) out = ydColour(m.chip).slice(0, 3).map(v => v * (.7 + fine * .5));
      const glow = m.glow || 0, o = (j * W + i) * 4;
      for (let q = 0; q < 3; q++) data[o + q] = Math.max(0, Math.min(255, out[q] * (glow ? .95 + light * .25 : .3 + light * .72) + spec * (m.ink[2][q] * .5 + 14) * ao));
      data[o + 3] = 255;
    }
    return job.row < job.H;
  }
  function ydSculptJob(name, tile, pitch) {
    const def = ydSculptures[name], sp = Math.sin(pitch * Math.PI / 180), cp = Math.cos(pitch * Math.PI / 180), [w, top] = def.box;
    const x0 = Math.ceil(w * tile) + 1, y0 = Math.ceil((top * cp + w * sp) * tile) + 1, W = x0 * 2, H = y0 + Math.ceil(w * sp * tile) + 1;
    const img = new ImageData(W, H); return { name, def, tile, W, H, x0, y0, sp, cp, img, data: img.data, row: 0, starts: new Float64Array((W >> 2) + 1) };
  }
  function ydSculptDone(job) { const pic = document.createElement('canvas'); pic.width = job.W; pic.height = job.H; pic.getContext('2d').putImageData(job.img, 0, 0); return { pic, x0: job.x0, y0: job.y0, tile: job.tile }; }
  const ydCasts = new Map(), ydCastJobs = new Map(); let ydCastTile = 0, ydCastAt = 0, ydCastTick = -1, ydCastLack = -1; const ydCastWants = new Map();
  // The picture for a tile of so many pixels. On the map it may come a few
  // frames later: meanwhile the nearest one there is, or a coarse one, stands in.
  function ydCast(name, tile, pitch, live) {
    pitch = pitch < (PITCH_BUILD + PITCH_RAID) / 2 ? PITCH_RAID : PITCH_BUILD; tile = Math.max(8, Math.min(320, Math.round(tile)));
    const id = name + '|' + pitch, own = ydCasts.get(id) || ydCasts.set(id, new Map()).get(id); let cast = own.get(tile);
    if (cast) {   // once nothing in sight is a stand-in: the other view's, before it is asked for
      if (live && live !== 2 && ydCastWants.size && ydCastTick !== realNow && !(realNow - ydCastLack < .2)) { FP.wake = true; const [k, w] = ydCastWants.entries().next().value; if (w[3] !== cam.s || ydCast(w[0], w[1], w[2], 2).tile === w[1]) ydCastWants.delete(k); }
      return cast;
    }
    const work = (job, until) => { while (ydSculptRow(job)) if (until && performance.now() > until) return false; return true; };
    if (live) {
      if (live !== 2) ydCastLack = realNow;
      if (cam.s !== ydCastTile) { ydCastTile = cam.s; ydCastAt = performance.now(); ydCastJobs.clear(); }
      const jid = id + '|' + tile; let near = null; for (const q of own.values()) if (!near || Math.abs(q.tile - tile) < Math.abs(near.tile - tile)) near = q;
      const c0 = performance.now();
      if (!near) { const job = ydSculptJob(name, Math.max(8, Math.round(tile / 2.5)), pitch); work(job); TOOK.cast += performance.now() - c0; near = ydSculptDone(job); own.set(near.tile, near); if (near.tile === tile) return near; }
      if (performance.now() - ydCastAt < 140 || ydCastTick === realNow) return near;   // zooming, or another one already worked in this frame
      ydCastTick = realNow; FP.wake = true;
      let job = ydCastJobs.get(jid); if (!job) ydCastJobs.set(jid, job = ydSculptJob(name, tile, pitch));
      const c1 = performance.now(), whole = work(job, c1 + 7); TOOK.cast += performance.now() - c1; if (!whole) return near;
      ydCastJobs.delete(jid); cast = ydSculptDone(job);
    } else { const job = ydSculptJob(name, tile, pitch); work(job); cast = ydSculptDone(job); }
    if (live) { const q = pitch === PITCH_RAID ? PITCH_BUILD : PITCH_RAID; if (!ydCasts.get(name + '|' + q)?.has(tile)) ydCastWants.set(name + q, [name, tile, q, cam.s]); }
    if (own.size > 5) own.delete(own.keys().next().value);
    own.set(tile, cast); return cast;
  }
  // Its foot on the point (x, y), a tile being s wide, u: the size of one pixel.
  function ydSculpt(name, x, y, s, live = false, u = ydUnit(), pitch = VIEW.p) {
    const c = ydCast(name, s / u, pitch, live), k = s / u / c.tile * u, old = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    const px = x - c.x0 * k, py = y - c.y0 * k; ctx.drawImage(c.pic, u === 1 ? Math.round(px) : ydSnapX(px, u), u === 1 ? Math.round(py) : ydSnapY(py, u), c.pic.width * k, c.pic.height * k); ctx.imageSmoothingEnabled = old;
  }
