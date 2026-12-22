  // 0.36.0: worked models for traps, objects and chests.
  // A model is a mesh of many small faces, bevelled and slightly uneven. It is lit the way the furniture is (top light,
  // south face mid, east face dark) and every surface carries grain, scratches, chips and dirt at the density of the
  // room's own stone. It is worked out once per size and tilt, kept as a picture and then only drawn.
  const ydForge = (() => {
    const TEXEL = 64, TAU = Math.PI * 2;
    const hash = (x, y, z) => ydCell(x | 0, y | 0, z | 0), noise = ydGrit;   // the sculptures' own noise (sculpt.js)
    const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
    // grain(p, n, s, o): [brightness, dirt 0..1, second colour 0..1] of a texel at the part's own place p
    const GRAIN = {
      wood(p, s) {   // fibres along the longest side, darker rings, a knot here and there
        const a = p[3], b = p[4], c = p[5], f = noise(a * 3 + s, b * 52, c * 52), r = noise(a * 1.4 + s * 3, b * 15, c * 15 + s);
        const knot = Math.hypot((a * 4 + s * .73) % 1 - .5, (b * 9 + s * .37) % 1 - .5), pores = hash(p[0] * TEXEL / 5, p[1] * TEXEL, p[2] * TEXEL + s) > .9 ? .84 : 1;
        return [(.8 + .2 * f + .24 * (r - .5)) * pores * (knot < .12 ? .72 : knot < .2 ? .88 : 1), Math.max(0, noise(a * 5, b * 6 + s, c * 6) - .56) * 1.5, 0];
      },
      stone(p, s) {   // speckle, broad stains, thin cracks, lichen
        const [x, y, z] = p, big = noise(x * 5 + s, y * 5, z * 5), sp = hash(x * TEXEL, y * TEXEL, z * TEXEL + s), mid = noise(x * 17, y * 17 + s, z * 17);
        const crack = Math.abs(noise(x * 4.4 + s, y * 4.4 + 7, z * 4.4) - .5) + .02 * mid;
        return [(.83 + .24 * (big - .3) + .2 * (mid - .5)) * (sp > .93 ? 1.17 : sp < .09 ? .75 : 1) * (crack < .018 ? .7 : crack < .03 ? 1.12 : 1), Math.max(0, big - .61) * 1.4, Math.max(0, noise(x * 8, y * 8, z * 8 + s + 31) - .66) * 2.4];
      },
      iron(p, s) {   // hammer marks, scratches, rust in the hollows
        const [x, y, z] = p, dent = noise(x * 20 + s, y * 20, z * 20), sc = noise(x * 9 + y * 60, z * 60 + s, y * 7) > .8 ? 1.2 : 1, sp = hash(x * TEXEL, y * TEXEL, z * TEXEL + s);
        return [(.85 + .3 * (dent - .4)) * sc * (sp < .07 ? .79 : 1), 0, Math.max(0, noise(x * 7, y * 7 + s, z * 7) - .5) * 1.9 * (.5 + sp * .7)];
      },
      brass(p, s) {   // tarnish instead of rust
        const [x, y, z] = p, dent = noise(x * 16 + s, y * 16, z * 16), sp = hash(x * TEXEL, y * TEXEL, z * TEXEL + s);
        return [(.86 + .28 * (dent - .4)) * (sp < .07 ? .82 : sp > .95 ? 1.13 : 1), Math.max(0, noise(x * 9, y * 9 + s, z * 9) - .57) * 1.6, 0];
      },
      cloth(p, s) {   // weave, worn patches, stains
        const [x, y, z] = p, q = (Math.floor(p[3] * TEXEL) + Math.floor(p[4] * TEXEL) + Math.floor(p[5] * TEXEL)) & 1;
        return [(q ? .93 : 1.04) * (.87 + .28 * (noise(x * 9 + s, y * 9, z * 9) - .4)), Math.max(0, noise(x * 5 + s, y * 5, z * 5 + 9) - .56) * 1.7, 0];
      },
      bone(p, s) {
        const [x, y, z] = p, sp = hash(x * TEXEL, y * TEXEL, z * TEXEL + s), c = Math.abs(noise(x * 9 + s, y * 9, z * 9) - .5);
        return [(.92 + .2 * (noise(x * 13, y * 13, z * 13 + s) - .5)) * (sp < .06 ? .84 : 1) * (c < .014 ? .73 : 1), Math.max(0, noise(x * 6 + s, y * 6, z * 6) - .54) * 1.4, 0];
      },
      glass(p, s) { return [.94 + .12 * noise(p[0] * 9 + s, p[1] * 9, p[2] * 9), 0, 0]; },
      soil(p, s) {
        const [x, y, z] = p, sp = hash(x * TEXEL / 1.6, y * TEXEL / 1.6, z * TEXEL / 1.6 + s);
        return [(.74 + .4 * noise(x * 14 + s, y * 14, z * 14)) * (sp > .88 ? 1.35 : sp < .16 ? .67 : 1), 0, Math.max(0, noise(x * 9, y * 9 + s, z * 9) - .58) * 2];
      },
      ice(p, s) {
        const [x, y, z] = p, c = Math.abs(noise(x * 6 + s, y * 6, z * 6) - .5), sp = hash(x * TEXEL, y * TEXEL, z * TEXEL + s);
        return [(.88 + .25 * (noise(x * 11, y * 11, z * 11 + s) - .4)) * (c < .02 ? 1.3 : 1) * (sp > .94 ? 1.17 : 1), 0, 0];
      }
    };
    // name: [colour, grain, gloss, second colour (rust, moss)]
    const MAT = {
      oak: ['#8c5e36', 'wood', 0], dark: ['#654430', 'wood', 0], pale: ['#b0875a', 'wood', 0], rot: ['#6a5747', 'wood', 0, '#58643f'], red: ['#7d3a33', 'wood', 0],
      iron: ['#737b8a', 'iron', .55, '#8a4c2c'], black: ['#4b4d60', 'iron', .42, '#7c4229'], steel: ['#a3b0bf', 'iron', .8, '#96603c'], cobalt: ['#7f9dbd', 'iron', .72, '#55688c'],
      brass: ['#d2a35f', 'brass', .75], gold: ['#eabd62', 'brass', .95], copper: ['#b9744b', 'brass', .7, '#5a9384'],
      stone: ['#767482', 'stone', 0, '#5f7153'], slate: ['#575a6e', 'stone', 0, '#566a58'], basalt: ['#474857', 'stone', 0, '#4d5e55'], sand: ['#988876', 'stone', 0, '#6b7650'],
      cloth: ['#8b3440', 'cloth', 0], linen: ['#b5a68c', 'cloth', 0], violet: ['#5f4680', 'cloth', 0], blue: ['#44608c', 'cloth', 0], rope: ['#a1855a', 'cloth', 0],
      bone: ['#d8caa9', 'bone', .1], wax: ['#dccfae', 'bone', .2], skin: ['#dcbf9f', 'bone', .15], hair: ['#5a3428', 'cloth', .1],
      glass: ['#7d9fb2', 'glass', 1.1], soil: ['#5a4639', 'soil', 0, '#5d7043'], ice: ['#a4d3e6', 'ice', .9], coal: ['#2d2831', 'stone', .2]
    };
    const mats = new Map();
    function mat(m) {
      if (typeof m === 'object') return m;
      let v = mats.get(m); if (v) return v;
      const [id, tint] = m.split('|'), d = MAT[id]; if (!d) throw Error('Unknown material ' + m);
      mats.set(m, v = { c: rgb(tint || d[0]), grain: GRAIN[d[1]], gloss: d[2], c2: rgb(d[3] || '#3c2f2c'), metal: /iron|brass/.test(d[1]), glow: 0 });
      return v;
    }
    const glow = (c, k = 1) => { const id = 'glow' + c + k; let v = mats.get(id); if (!v) mats.set(id, v = { c: rgb(c), grain: GRAIN.glass, gloss: 0, c2: rgb(c), glow: k }); return v; };

    const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    const mul = (a, b) => { const o = Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; };
    const at = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
    const dir = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
    const move = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
    const turn = (ax, a) => { const c = Math.cos(a), s = Math.sin(a); return ax === 'x' ? [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0] : ax === 'y' ? [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0] : [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

    class Model {
      constructor() { this.tri = []; this.m = I; this.stack = []; this.n = 1; this.jobs = []; }
      push(...ms) { this.stack.push(this.m); for (const q of ms) this.m = mul(this.m, q); return this; }
      pop() { this.m = this.stack.pop(); return this; }
      group(ms, fn) { this.push(...ms); fn(this); return this.pop(); }
      // one triangle: places and (optional) normals in the part's own space
      face(a, b, c, mt, na, nb, nc, seed, wear, ax, two) {
        const e = this.m; if (e[0] * (e[5] * e[10] - e[6] * e[9]) - e[1] * (e[4] * e[10] - e[6] * e[8]) + e[2] * (e[4] * e[9] - e[5] * e[8]) < 0) { let q = b; b = c; c = q; q = nb; nb = nc; nc = q; }   // on an east wall everything is mirrored
        const A = at(this.m, a), B = at(this.m, b), C = at(this.m, c), flat = na ? null : unit(cross(sub(B, A), sub(C, A)));
        this.tri.push({ p: [A, B, C], l: [a, b, c], n: na ? [unit(dir(this.m, na)), unit(dir(this.m, nb)), unit(dir(this.m, nc))] : [flat, flat, flat], mt, seed, wear: wear || null, ax: ax || 0, two: !!two });
      }
      quad(a, b, c, d, mt, N, seed, wear, ax, two) { this.face(a, b, c, mt, N && N[0], N && N[1], N && N[2], seed, wear, ax, two); this.face(a, c, d, mt, N && N[0], N && N[2], N && N[3], seed, wear, ax, two); }
      // a block w by d by h standing on z: worn, bevelled edges, corners a little out of true
      box(x, y, z, w, d, h, m, o = {}) {
        const mt = mat(m), seed = o.seed ?? this.n++, b = Math.min(o.bevel ?? .014, w * .3, d * .3, h * .3), j = o.rough ?? .006, t = o.taper || 0, lx = (o.lean || [0, 0])[0], ly = (o.lean || [0, 0])[1];
        const H = [w / 2, d / 2, h / 2], ax = w >= d && w >= h ? 0 : d >= h ? 1 : 2, V = {};
        const vert = (sx, sy, sz, k) => {   // k: which face the corner belongs to
          const id = sx + ',' + sy + ',' + sz + ',' + k; if (V[id]) return V[id];
          const q = [sx * (H[0] - (k === 0 ? 0 : b)), sy * (H[1] - (k === 1 ? 0 : b)), sz * (H[2] - (k === 2 ? 0 : b))], u = (q[2] + H[2]) / h, r = i => (hash(sx * 3 + seed, sy * 5 + i, sz * 7 + seed) - .5) * j;
          return V[id] = [q[0] * (1 - t * u) + r(1) + lx * u, q[1] * (1 - t * u) + r(2) + ly * u, q[2] + r(3)];
        };
        this.push(move(x, y, z + h / 2), ...(o.turn || []));
        const wear = { H, b }, Q = (...v) => { const c = [0, 1, 2].map(i => (v[0][i] + v[2][i]) / 2), f = cross(sub(v[1], v[0]), sub(v[2], v[0])); if (f[0] * c[0] + f[1] * c[1] + f[2] * c[2] < 0) v.reverse(); v.length === 4 ? this.quad(...v, mt, null, seed, wear, ax) : this.face(...v, mt, null, null, null, seed, wear, ax); };
        const S = [-1, 1];
        for (const s of S) { Q(vert(s, -1, -1, 0), vert(s, 1, -1, 0), vert(s, 1, 1, 0), vert(s, -1, 1, 0)); Q(vert(-1, s, -1, 1), vert(1, s, -1, 1), vert(1, s, 1, 1), vert(-1, s, 1, 1)); Q(vert(-1, -1, s, 2), vert(1, -1, s, 2), vert(1, 1, s, 2), vert(-1, 1, s, 2)); }
        if (b > .002) {
          for (const s of S) for (const t2 of S) {
            Q(vert(s, t2, -1, 0), vert(s, t2, 1, 0), vert(s, t2, 1, 1), vert(s, t2, -1, 1)); Q(vert(s, -1, t2, 0), vert(s, 1, t2, 0), vert(s, 1, t2, 2), vert(s, -1, t2, 2)); Q(vert(-1, s, t2, 1), vert(1, s, t2, 1), vert(1, s, t2, 2), vert(-1, s, t2, 2));
            for (const u of S) { const v = [vert(s, t2, u, 0), vert(s, t2, u, 1), vert(s, t2, u, 2)], c = v[0], f = cross(sub(v[1], v[0]), sub(v[2], v[0])); if (f[0] * c[0] + f[1] * c[1] + f[2] * c[2] < 0) v.reverse(); this.face(...v, mt, null, null, null, seed, wear, ax); }
          }
        }
        return this.pop();
      }
      // a turned body around z: prof = [[z, r], ...] from below; dents make it uneven
      lathe(x, y, z, prof, m, o = {}) {
        const mt = mat(m), seed = o.seed ?? this.n++, n = o.seg || 18, k0 = o.from || 0, k1 = o.to || TAU, dent = o.dent || 0;
        this.push(move(x, y, z), ...(o.turn || []));
        const R = (i, a) => prof[i][1] * (1 + dent * (noise(Math.cos(a) * 2 + seed, Math.sin(a) * 2 + 9, prof[i][0] * 9 + seed) - .5) * 2);
        const P = (i, a) => [Math.cos(a) * R(i, a), Math.sin(a) * R(i, a), prof[i][0]];
        for (let i = 0; i + 1 < prof.length; i++) {
          const dz = prof[i + 1][0] - prof[i][0], dr = prof[i + 1][1] - prof[i][1], s = o.inside ? -1 : 1;
          for (let k = 0; k < n; k++) {
            const a = k0 + (k1 - k0) * k / n, b = k0 + (k1 - k0) * (k + 1) / n, N = q => [Math.cos(q) * dz * s, Math.sin(q) * dz * s, -dr * s];
            const v = [P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)], g = [N(a), N(b), N(b), N(a)];
            if (o.inside) { v.reverse(); g.reverse(); }
            if (o.facet) this.quad(...v, mt, null, seed, null, 2); else this.quad(...v, mt, g, seed, null, 2);
          }
        }
        for (const e of [0, prof.length - 1]) if (!o.inside && !(e ? o.open : o.nofoot) && prof[e][1] > .001) for (let k = 0; k < n; k++) {
          const a = k0 + (k1 - k0) * k / n, b = k0 + (k1 - k0) * (k + 1) / n, c = [0, 0, prof[e][0]]; e ? this.face(c, P(e, a), P(e, b), mt, null, null, null, seed, null, 0) : this.face(c, P(e, b), P(e, a), mt, null, null, null, seed, null, 0);
        }
        return this.pop();
      }
      cyl(x, y, z, r, h, m, o = {}) { const b = Math.min(o.bevel ?? .012, r * .3, h * .3); return this.lathe(x, y, z, [[0, r - b], [b, r], [h - b, r], [h, r - b]], m, o); }
      // a lump: rough > 0 breaks it into the planes of a hewn or tumbled rock
      ball(x, y, z, r, m, o = {}) {
        const mt = mat(m), seed = o.seed ?? this.n++, R = Array.isArray(r) ? r : [r, r, r], nu = o.seg || 14, nv = Math.max(4, (o.seg || 14) * .6 | 0), rough = o.rough || 0;
        this.push(move(x, y, z), ...(o.turn || []));
        const P = (i, j) => { const a = TAU * (i % nu) / nu, b = Math.PI * j / nv, d = [Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)], q = 1 + rough * (noise(d[0] * 1.7 + seed * 3.1, d[1] * 1.7 + 5, d[2] * 1.7 + seed) - .5) * 2 + rough * .5 * (hash(j === 0 || j === nv ? 0 : i % nu, j, seed) - .5); return [d[0] * R[0] * q, d[1] * R[1] * q, d[2] * R[2] * q]; };
        const N = p => [p[0] / R[0] ** 2, p[1] / R[1] ** 2, p[2] / R[2] ** 2];
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const v = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; if (rough && !o.smooth) this.quad(...v, mt, null, seed); else this.quad(...v, mt, v.map(N), seed); }
        return this.pop();
      }
      // a round bar through points; r may change along it (roots, horns, ropes)
      tube(pts, r, m, o = {}) {
        const mt = mat(m), seed = o.seed ?? this.n++, n = o.seg || 8, L = pts.length, rs = i => Array.isArray(r) ? r[i] : r, rings = [];
        let acc = 0;
        for (let i = 0; i < L; i++) {
          const t = unit(sub(pts[Math.min(L - 1, i + 1)], pts[Math.max(0, i - 1)])), u = unit(cross(t, Math.abs(t[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), v = cross(t, u), ring = [];
          if (i) acc += Math.hypot(...sub(pts[i], pts[i - 1]));
          for (let k = 0; k < n; k++) { const a = TAU * k / n, d = [0, 1, 2].map(q => u[q] * Math.cos(a) + v[q] * Math.sin(a)), kk = rs(i) * (1 + (o.rough || 0) * (hash(k, i, seed) - .5) * 2); ring.push([[0, 1, 2].map(q => pts[i][q] + d[q] * kk), d]); }
          rings.push(ring);
        }
        for (let i = 0; i + 1 < L; i++) for (let k = 0; k < n; k++) { const a = rings[i][k], b = rings[i][(k + 1) % n], c = rings[i + 1][(k + 1) % n], d = rings[i + 1][k]; this.quad(d[0], c[0], b[0], a[0], mt, [d[1], c[1], b[1], a[1]], seed, null, o.ax ?? 0, true); }
        for (const i of [0, L - 1]) for (let k = 0; k < n; k++) this.face(pts[i], rings[i][k][0], rings[i][(k + 1) % n][0], mt, null, null, null, seed, null, 0, true);
        return this;
      }
      rod(a, b, r, m, o) { return this.tube([a, b], r, m, o); }
      ring(x, y, z, R, r, m, o = {}) {   // a hoop or a link; o.turn tips it, o.flat stretches it
        const pts = [], n = o.seg || 16; for (let i = 0; i <= n; i++) { const a = TAU * i / n; pts.push([Math.cos(a) * R * (o.flat || 1), Math.sin(a) * R, 0]); }
        return this.group([move(x, y, z), ...(o.turn || [])], () => this.tube(pts, r, m, { seg: 6, ...o }));
      }
      chain(a, b, n, r, m, sag = 0) {
        for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t); p[2] -= Math.sin(t * Math.PI) * sag; const d = unit(sub(b, a)), yaw = Math.atan2(d[1], d[0]), pitch = -Math.atan(d[2] / Math.hypot(d[0], d[1], .01) - Math.cos(t * Math.PI) * Math.PI * sag / Math.hypot(...sub(b, a))); this.ring(...p, r * .72, r * .27, m, { flat: 1.6, seg: 10, turn: [turn('z', yaw), turn('y', pitch), turn('x', i % 2 ? 1.35 : .3)] }); }
        return this;
      }
      // a cut-out board: outline in (u, v), thick along the third axis (its middle at 0)
      plate(pts, d, m, o = {}) {
        const mt = mat(m), seed = o.seed ?? this.n++, n = pts.length, F = (i, s) => [pts[i][0], s * d / 2, pts[i][1]];
        let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - a[1] * b[0]; }
        if (area < 0) pts = pts.slice().reverse();
        const idx = [...Array(n).keys()], tris = [], X = (a, b, c) => (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]);
        for (let guard = 0; idx.length > 2 && guard < 400; guard++) { const L = idx.length; let cut = false; for (let i = 0; i < L; i++) { const a = idx[(i + L - 1) % L], b = idx[i], c = idx[(i + 1) % L]; if (X(a, b, c) <= 1e-9) continue; if (idx.some(q => q !== a && q !== b && q !== c && X(a, b, q) >= 0 && X(b, c, q) >= 0 && X(c, a, q) >= 0)) continue; tris.push([a, b, c]); idx.splice(i, 1); cut = true; break; } if (!cut) break; }
        for (const [a, b, c] of tris) { this.face(F(a, -1), F(b, -1), F(c, -1), mt, null, null, null, seed, null, o.ax || 0); this.face(F(a, 1), F(c, 1), F(b, 1), mt, null, null, null, seed, null, o.ax || 0); }
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(F(i, -1), F(i, 1), F(j, 1), F(j, -1), mt, null, seed, null, o.ax || 0, true); }
        return this;
      }
      // a thin surface: fn(u, v) gives its places
      sheet(fn, nu, nv, m, o = {}) {
        const mt = mat(m), seed = o.seed ?? this.n++;
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { if (o.hole && o.hole((i + .5) / nu, (j + .5) / nv)) continue; const v = [fn(i / nu, j / nv), fn((i + 1) / nu, j / nv), fn((i + 1) / nu, (j + 1) / nv), fn(i / nu, (j + 1) / nv)]; this.quad(...v, mt, null, seed, null, 0, true); }
        return this;
      }
      rivets(list, r, m) { for (const p of list) this.ball(p[0], p[1], p[2], r, m, { seg: 8 }); return this; }
      candle(x, y, z, h, r = .022) { this.lathe(x, y, z, [[0, r * 1.5], [.012, r * 1.25], [.03, r], [h, r * .92]], 'wax', { seg: 10, dent: .12 }); this.rod([x, y, z + h], [x, y, z + h + .02], .004, 'coal'); return this; }
      skull(x, y, z, r, yaw = .785, m = 'bone') {   // looking along yaw (0: +x)
        return this.group([move(x, y, z), turn('z', yaw)], () => {
          this.ball(-r * .08, 0, r * 1.02, [r * .98, r * .86, r * .84], m, { seg: 16, rough: .04, smooth: true }); this.ball(r * .5, 0, r * .55, [r * .46, r * .56, r * .42], m, { seg: 12 });
          this.box(r * .5, 0, 0, r * .66, r * .84, r * .3, m, { bevel: r * .1 });
          for (const s of [-1, 1]) { this.ball(r * .73, s * r * .36, r * .93, [r * .2, r * .24, r * .24], 'coal|#1c1620', { seg: 10 }); this.ball(r * .16, s * r * .72, r * .7, [r * .3, r * .12, r * .18], m, { seg: 8 }); }
          this.ball(r * .95, 0, r * .58, [r * .07, r * .1, r * .13], 'coal|#1c1620', { seg: 6 });
          for (let i = -2; i <= 2; i++) this.box(r * .86, i * r * .15, r * .22, r * .1, r * .12, r * .16, m, { bevel: .002, rough: 0 });
        });
      }
      bone(a, b, r, m = 'bone') { this.tube([a, [0, 1, 2].map(i => a[i] * .6 + b[i] * .4), b], [r, r * .72, r], m, { seg: 8 }); const d = unit(sub(b, a)), n = [-d[1] * r * .8, d[0] * r * .8]; for (const e of [a, b]) for (const s of [-1, 1]) this.ball(e[0] + n[0] * s, e[1] + n[1] * s, e[2], r * 1.22, m, { seg: 8 }); return this; }
      gem(x, y, z, r, c) { return this.lathe(x, y, z - r * 1.3, [[0, .001], [r * 1.05, r * .82], [r * 1.5, r * .82], [r * 2.6, .001]], glow(c, .42), { seg: 6, facet: true }); }
      moss(list, r) { for (const [x, y, z] of list) this.ball(x, y, z, [r, r, r * .34], 'soil|#5c7244', { seg: 8, rough: .35 }); return this; }
      debris(list, m = 'stone') { for (const [x, y, r] of list) this.ball(x, y, r * .5, [r, r * .86, r * .7], m, { seg: 7, rough: .3 }); return this; }
    }

    // Rasterise with a depth buffer, then shade every pixel from its own place on its part.
    const LIGHT = [-.36, .36, .861], HALF = unit([-.36 + .52, .36 + .52, .861 + .68]);
    function paint(model, R, sp, cp, B, lift) {
      const W = B.w, H = B.h, N = W * H, zb = new Float32Array(N).fill(-1e9), id = new Int32Array(N).fill(-1), T = model.tri, ks = Math.SQRT1_2 * R, cp2 = cp;
      const scr = p => [(p[0] - p[1]) * ks - B.x, (p[0] + p[1]) * ks * sp - p[2] * R * cp - B.y, (p[0] + p[1]) * Math.SQRT1_2 * cp2 + p[2] * sp];
      for (let i = 0; i < T.length; i++) {
        const t = T[i], a = scr(t.p[0]), b = scr(t.p[1]), c = scr(t.p[2]), D = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (Math.abs(D) < 1e-6 || (D < 0 && !t.two)) { t.d = 0; continue; }   // x runs right and down, y left and down: a face turned to you has D > 0
        t.a = a; t.b = b; t.c = c; t.d = D;
        const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + .5, py = y + .5, v = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / D, w = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / D, u = 1 - v - w;
          if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
          const z = u * a[2] + v * b[2] + w * c[2], q = y * W + x; if (z > zb[q]) { zb[q] = z; id[q] = i; }
        }
      }
      const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
      const g = canvas.getContext('2d'), img = g.createImageData(W, H), out = img.data, near = Math.max(2, R * .035 | 0), P = [0, 0, 0, 0, 0, 0], fl0 = v => (Math.floor(v * TEXEL) + .5) / TEXEL;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const q = y * W + x, i = id[q]; if (i < 0) continue;
        const t = T[i], a = t.a, b = t.b, c = t.c, px = x + .5, py = y + .5, v = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / t.d, w = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / t.d, u = 1 - v - w;
        const L = t.l, l0 = u * L[0][0] + v * L[1][0] + w * L[2][0], l1 = u * L[0][1] + v * L[1][1] + w * L[2][1], l2 = u * L[0][2] + v * L[1][2] + w * L[2][2], wz = lift + u * t.p[0][2] + v * t.p[1][2] + w * t.p[2][2];
        P[0] = fl0(l0); P[1] = fl0(l1); P[2] = fl0(l2); P[3] = P[t.ax]; P[4] = P[(t.ax + 1) % 3]; P[5] = P[(t.ax + 2) % 3];
        const n = t.n, nx = u * n[0][0] + v * n[1][0] + w * n[2][0], ny = u * n[0][1] + v * n[1][1] + w * n[2][1], nz = u * n[0][2] + v * n[1][2] + w * n[2][2], nl = Math.hypot(nx, ny, nz) || 1, back = t.d < 0 ? -1 : 1;
        const m = t.mt, k = m.grain(P, t.seed * 7.31 % 97), dl = back * (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / nl;
        let sh = .83 + .42 * dl; if (dl < 0) sh += dl * .16;
        let e = 1;
        if (t.wear) {   // edges rubbed bare, a chip here and there
          const Hh = t.wear.H, ex = Hh[0] - Math.abs(l0), ey = Hh[1] - Math.abs(l1), ez = Hh[2] - Math.abs(l2), s1 = Math.min(ex + ey, ey + ez, ex + ez), r = noise(l0 * 22 + t.seed, l1 * 22, l2 * 22);
          if (s1 < .028) e = r > .42 ? 1.2 : 1.03; else if (s1 < .05 && r > .66) e = .78;
        }
        let ao = 0;   // hollows and joints gather shadow
        for (let s = 0; s < 8; s++) { const X = x + ((s % 3) - 1) * near * (s > 3 ? 2 : 1) | 0, Y = y + ((s * 5 % 3) - 1) * near * (s & 1 ? 2 : 1) | 0; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const dz = zb[Y * W + X] - zb[q]; if (dz > .02 && dz < .3) ao += 1 - dz / .3; }
        sh *= 1 - Math.min(.42, ao * .085);
        const soot = Math.max(0, 1 - Math.max(0, wz) / .13) * (.25 + .5 * noise(l0 * 11 + 3, l1 * 11, t.seed)) * .62, dirt = Math.min(.72, k[1] + soot), two = Math.min(.8, k[2] * (1 + soot));
        let r0 = m.c[0], g0 = m.c[1], b0 = m.c[2];
        r0 += (m.c2[0] - r0) * two; g0 += (m.c2[1] - g0) * two; b0 += (m.c2[2] - b0) * two;
        const br = k[0] * e, hi = m.gloss ? m.gloss * Math.pow(Math.max(0, back * (nx * HALF[0] + ny * HALF[1] + nz * HALF[2]) / nl), m.metal ? 15 : 26) * (1 - dirt) * 92 : 0, gl = m.glow, cool = 1 - sh;
        const f = (c0, dk, tint) => { const lit = (c0 * br * (1 - dirt) + dk * dirt) * Math.max(.2, sh - cool * tint) + hi; return lit * (1 - gl) + c0 * (.78 + .32 * br * Math.max(.5, sh)) * gl; };
        const o = q * 4; out[o] = f(r0, 38, .11); out[o + 1] = f(g0, 31, .13); out[o + 2] = f(b0, 36, -.05); out[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      return canvas;
    }

    const makers = {}, bank = new Map(), ahead = new Map(), REACH = 1.15, TOP = 1.75;
    const last = new Map(), sameOf = stem => { const p = stem.split('|'); p[1] = p[1].split(',').slice(0, 2).join(); return p.join('|'); };   // the picture a model of this level (the first two numbers of a state) showed last
    let tick = -1, spent = 0, lastTile = 0, changed = 0;
    const box = (R, sp, cp, z) => { const w = Math.ceil(REACH * 2 * Math.SQRT1_2 * R) + 4, up = Math.ceil((TOP - z) * cp * R + REACH * Math.SQRT1_2 * sp * R * .9), dn = Math.ceil(REACH * Math.SQRT1_2 * sp * R + z * cp * R + 2); return { w, h: up + dn, x: -(w >> 1), y: -up }; };
    const stemOf = (id, state, o, flat) => id + '|' + state.join(',') + '|' + (o.rot || 0) + '|' + (o.key || '') + '|' + (flat ? 1 : 0);
    function make(id, state, o, tile, flat) {
      const sp = flat ? .819152 : .5, cp = flat ? .573576 : .866025, m = new Model(); if (o.basis) m.push(o.basis); if (o.rot) m.push(turn('z', o.rot * Math.PI / 2));
      makers[id](m, ...state);
      const B = box(tile, sp, cp, o.basis ? .6 : 0); return { c: paint(m, tile, sp, cp, B, o.z || 0), B, tile, faces: m.tri.length };
    }
    // While building, what stands in the dungeon also gets its picture for the other tilt, one at a time and between frames, so
    // that the first moments of a wave do not have to make them all. A model that moves through many states can name them,
    // makers[id].frames = state => [states], and has them all ready for the wave (a blade that swings).
    let ahTimer = 0;
    function prepare(id, state, o, flat) {
      if (fl?.phase !== 'build' || api.sync || o.now || ctx.isPen || bank.size > 300) return;
      const all = makers[id].frames, list = all ? all(state) : [state];
      for (const s of list) for (const f of all ? [!flat, false] : [!flat]) {
        if (all && f) continue;   // the swing itself is only seen in the wave
        const stem = stemOf(id, s, o, f); if (bank.has(stem) || ahead.has(stem) || ahead.size > 160) continue;
        ahead.set(stem, [id, s.slice(), { ...o }, f]);
      }
      if (ahead.size && !ahTimer) ahTimer = setTimeout(nextAhead, 120);
    }
    function nextAhead() {
      ahTimer = 0; const raid = fl?.phase === 'raid';
      if (fl?.phase !== 'build') for (const [k, v] of ahead) if (!raid || !makers[v[0]].frames) ahead.delete(k);
      if (!ahead.size) return;
      if (!pointers.size && !document.hidden && VIEW.t >= 1) {
        const [stem, [id, state, o, flat]] = ahead.entries().next().value; ahead.delete(stem);
        const tile = clamp(Math.round((flat || raid ? cam.s : raidLens()) * (o.scale || 1) / ydUnit()), 6, 320);
        if (!bank.has(stem)) bank.set(stem, new Map([[tile, make(id, state, o, tile, flat)]]));
      }
      if (ahead.size) ahTimer = setTimeout(nextAhead, raid ? 150 : 60);
    }
    // Draw the model `id` (state: any small whole numbers) with its foot at x, y. rot turns it by quarters, basis sets it on
    // a wall. One pixel of the picture is one pixel of the scene, as with every other thing in it; a picture is kept.
    function draw(id, x, y, state = [], o = {}) {
      const u = ydUnit(), T = cam.s, tile = clamp(Math.round(T * (o.scale || 1) / u), 6, 320), flat = SP > .665;
      const stem = stemOf(id, state, o, flat); let own = bank.get(stem), pic = own && own.get(tile);
      if (own) bank.delete(stem); else own = new Map(); bank.set(stem, own);
      if (!pic) {
        if (tick !== realNow) { tick = realNow; spent = 0; }
        if (tile !== lastTile) { lastTile = tile; changed = performance.now(); }
        const free = o.now || api.sync, nearest = q => { if (!pic || Math.abs(q.tile - tile) < Math.abs(pic.tile - tile)) pic = q; };
        if (!free && own.size && makers[id].frames) { own.forEach(nearest); if (pic.tile / tile < .78 || pic.tile / tile > 1.28) pic = null; }   // in motion: a near size is as good
        if (pic) { }
        else if (!free && own.size && (spent > 9 || performance.now() - changed < 140)) { own.forEach(nearest); FP.wake = true; }   // zooming: the nearest size will do
        else if (!free && !own.size && spent > 4 && last.has(sameOf(stem))) { pic = last.get(sameOf(stem)); FP.wake = true; }   // enough new pictures in this frame: its last state stands in for a frame
        else {
          const t0 = performance.now(); pic = make(id, state, o, tile, flat);
          if (own.size > 3) own.delete(own.keys().next().value); own.set(tile, pic);
          if (bank.size > 400) bank.delete(bank.keys().next().value);
          const ms = performance.now() - t0; spent += ms; TOOK.model += ms;
        }
      }
      if (!api.sync) { const k = sameOf(stem); if (last.get(k) !== pic) { if (last.size > 160) last.clear(); last.set(k, pic); } prepare(id, state, o, flat); }
      const p = W2S(x, y, o.z || 0), k = T * (o.scale || 1) / pic.tile, was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pic.c, ydSnapX(p[0] + pic.B.x * k, u), ydSnapY(p[1] + pic.B.y * k, u), pic.B.w * k, pic.B.h * k);
      ctx.imageSmoothingEnabled = was;
      return pic;
    }
    // Where the wall kit K holds a picture: (u - .5, out of the wall, .5 - v) of the model, as a basis for draw.
    function onWall(K, it) {
      if (K.base) {   // lying on the lip of a cut wall: its top edge points away from the room
        const [c, s] = K.along, [bx, by] = K.base, q = v => Math.abs(v) < 1e-9 ? 0 : v;
        return { basis: [q(c), 0, q(-bx), 0, q(s), 0, q(-by), 0, 0, 1, 0, 0], x: it.x + .5, y: it.y + .5, z: WALL_LIP, key: 'L' + Math.round(c) + Math.round(s) };
      }
      const h = Math.round((K.z1 - K.z0) * 20) / 20, m = (K.z0 + K.z1) / 2;
      return { basis: K.S ? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, h, 0] : [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, h, 0], x: it.x + (K.S ? .5 : 1), y: it.y + (K.S ? 1 : .5), z: m, key: (K.S ? 'S' : 'E') + h, mirror: !K.S };
    }
    const api = { makers, draw, onWall, move, turn, glow, Model, bank, sync: false };   // sync: a picture that is kept elsewhere (a tile of the panel) gets its right size at once
    return api;
  })();
