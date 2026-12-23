  // Blood, embers, venom and sparks. Everything here is drawn from the wave's
  // own clock: a paused wave holds the picture still, and nothing reads or
  // changes the game's state or its random numbers.
  const YD_WOUND_INK = {
    blood: ['#7d1f33', '#b6303f', '#f0705f'], fire: ['#c23b2c', '#ff8b38', '#ffe08a'], toxin: ['#3f7a45', '#8fc65a', '#e4f6a0'],
    shock: ['#4a78c8', '#8fd8ff', '#f2ffff'], dust: ['#5d5968', '#9c96a4', '#ddd8d0'], ecto: ['#3f7f86', '#7fd0c4', '#e0fff2'],
    frost: ['#4a7fb8', '#9fdcf4', '#f2ffff'], water: ['#33608f', '#6fb7ff', '#dff4ff'], oil: ['#1a130e', '#5a4630', '#b89a62'],
    charm: ['#a83269', '#ff8ac8', '#ffe2f0'], hex: ['#5a3a94', '#b48cff', '#efe2ff'], gold: ['#a8702a', '#f2c260', '#fff3c4'],
    steel: ['#5b6172', '#b4bfcc', '#ffffff'], life: ['#2f8a5c', '#7fe39a', '#ecffe0'], holy: ['#c08a3c', '#ffe08a', '#fffbe0'],
    plague: ['#4c5a2e', '#a8c86a', '#eaf2b4'], web: ['#8a879a', '#cfcbd8', '#ffffff'], shade: ['#2a2038', '#6a4f94', '#c3a8ee']
  };
  const ydGather = new WeakMap();
  const YD_DRY = new Set(['skeleton', 'ghost', 'shade', 'lich', 'mimic', 'portrait']);
  const ydWounds = { wave: null, drops: [], stains: [], flares: [], n: 0 };
  const ydWoundRoll = k => { const x = Math.sin((ydWounds.n * 12.9898 + k * 78.233)) * 43758.5453; return x - Math.floor(x); };
  // power: the part of the health that this hit took (0..1)
  function ydWound(x, y, ink, power, fromX, fromY) {
    if (!fl || fl.phase !== 'raid') return;
    const W = ydWounds, most = [96, 56, 24, 8][GFX.lvl], floor = [70, 40, 16, 0][GFX.lvl];
    if (W.wave !== fl) { W.wave = fl; W.drops = []; W.stains = []; W.flares = []; }
    W.n++;
    const n = Math.round(clamp(4 + power * 26, 4, 18) * [1, .75, .5, .3][GFX.lvl]);
    const away = fromX === undefined || Math.hypot(x - fromX, y - fromY) < .2 ? null : Math.atan2(y - fromY, x - fromX);
    if (!reduceMotion) for (let i = 0; i < n; i++) {
      const a = away === null ? ydWoundRoll(i) * 6.283 : away + (ydWoundRoll(i) - .5) * 1.9;
      const v = .5 + ydWoundRoll(i + 40) * 1.5, up = .9 + ydWoundRoll(i + 80) * 1.9;
      W.drops.push({ t: fl.time, x, y, z: .55 + ydWoundRoll(i + 120) * .25, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: up, ink, k: i % 3, big: i % 4 === 0, stain: ink === 'blood' && i % 3 === 0 && floor > 0 });
    }
    if (ink === 'blood' && power > .08 && floor) ydStain(x + (ydWoundRoll(7) - .5) * .5, y + (ydWoundRoll(8) - .5) * .5, .1 + Math.min(.16, power * .4));
    if (W.drops.length > most) W.drops.splice(0, W.drops.length - most);
    if (W.stains.length > floor) W.stains.splice(0, W.stains.length - floor);
  }
  // One burst of particles. mode: spray (thrown, falls), rise (floats up),
  // ring (runs out along the floor), pull (drawn in to the middle), rain.
  function ydBurst(x, y, ink, n, mode = 'spray', o = {}) {
    if (!fl || fl.phase !== 'raid' || reduceMotion) return;
    const W = ydWounds, most = [140, 80, 34, 10][GFX.lvl];
    if (W.wave !== fl) { W.wave = fl; W.drops = []; W.stains = []; W.flares = []; }
    W.n++; n = Math.max(1, Math.round(n * [1, .7, .45, .25][GFX.lvl]));
    const r = o.r || .5, z = o.z ?? .5;
    // A short flash in the same colour, and a wave along the floor for a ring.
    if (GFX.lvl < 3 && n > 5) { W.flares.push({ t: fl.time + (o.wait || 0), x, y, z, ink, r, ring: mode === 'ring' || mode === 'pull' ? mode : '' }); if (W.flares.length > 14) W.flares.shift(); }
    for (let i = 0; i < n; i++) {
      const a = mode === 'ring' || mode === 'pull' ? i / n * 6.283 + W.n : ydWoundRoll(i) * 6.283, q = ydWoundRoll(i + 40);
      const d = { t: fl.time + (o.wait || 0) + (o.stagger || 0) * i / n, x, y, z, vx: 0, vy: 0, vz: 0, ink, k: i % 3, big: i % 4 === 0, mode, a, r, life: (o.life || .9) * (.7 + q * .5), glyph: o.glyph && i % 2 === 0 ? o.glyph : '' };
      if (mode === 'rise') { d.x += Math.cos(a) * r * q; d.y += Math.sin(a) * r * q; d.z = z * q; d.vz = .5 + q * .9; }
      else if (mode === 'rain') { d.x += Math.cos(a) * r * q; d.y += Math.sin(a) * r * q; d.z = 1.3 + q * .5; d.vz = -1.6; }
      else if (mode === 'spray') { const v = (.4 + q * 1.4) * r * 2; d.vx = Math.cos(a) * v; d.vy = Math.sin(a) * v; d.vz = 1 + ydWoundRoll(i + 80) * 1.8; d.g = 6; }
      W.drops.push(d);
    }
    if (W.drops.length > most) W.drops.splice(0, W.drops.length - most);
  }
  // Little signs in whole world pixels: '#' body, '+' light, '-' shade.
  const YD_GLYPHS = {
    heart: ['.##.##.', '#+####-', '#+####-', '.####-.', '..##-..', '...-...'], star: ['...+...', '...+...', '..+#+..', '+#####+', '..###..', '..#.#..', '.#...#.'],
    note: ['...##.', '...###', '...#.#', '...#..', '.###..', '####..', '.##...'], plus: ['..+#..', '..+#..', '++####', '####--', '..#-..', '..#-..'],
    bolt: ['...+#', '..+#.', '.+#..', '+####', '..##.', '.##..', '.#...'], skull: ['.++##.', '++####', '#..#..', '#..#..', '.#####', '..#.#.', '..#.#.'],
    rune: ['...+...', '..+.#..', '.+...#.', '+..#..#', '.#...-.', '..#.-..', '...-...']
  };
  const ydGlyphPics = new Map();
  function ydGlyph(name, x, y, grain, colour) {
    const id = name + colour;
    let pic = ydGlyphPics.get(id);
    if (!pic) {
      const rows = YD_GLYPHS[name], w = rows[0].length, h = rows.length, ink = { '#': colour, '+': ydTint(colour, .6), '-': ydTint(colour, -.35) };
      pic = document.createElement('canvas'); pic.width = w + 2; pic.height = h + 2; const g = pic.getContext('2d');
      g.fillStyle = ydTint(colour, -.8); rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { g.fillRect(i, j + 1, 3, 1); g.fillRect(i + 1, j, 1, 3); } });
      rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { g.fillStyle = ink[row[i]]; g.fillRect(i + 1, j + 1, 1, 1); } });
      ydGlyphPics.set(id, pic);
    }
    const u = ydUnit() * grain; ydStamp(pic, x - pic.width * u / 2, y - pic.height * u / 2, grain);
  }
  function ydStain(x, y, r) { ydWounds.stains.push({ t: fl.time, x, y, r, s: ydWounds.n % 7 }); }
  // What a hit throws off: fire burns, lightning sparks, venom splashes, blunt
  // blows raise dust as well as blood.
  function ydHeroHit(h, real, dtp, src) {
    if (!(real > 0)) return;
    // A sword fight is many small ticks: gather them into one visible hit.
    real += ydGather.get(h) || 0;
    if (real < h.max * .05 && !h.dead && h.hp > 0) { ydGather.set(h, real); return; }
    ydGather.delete(h);
    const p = heroPos(h), ink = { fire: 'fire', shock: 'shock', poison: 'toxin' }[dtp] || 'blood';
    ydWound(p.x, p.y, ink, real / h.max, src && src.x !== undefined ? src.x + .5 : undefined, src && src.y !== undefined ? src.y + .5 : undefined);
    if (dtp === 'blunt') ydWound(p.x, p.y, 'dust', .05);
  }
  function ydMonsterHit(m, dmg, by) {
    if (!(dmg > 0)) return;
    dmg += ydGather.get(m) || 0;
    if (dmg < m.max * .08 && m.hp > 0) { ydGather.set(m, dmg); return; }
    ydGather.delete(m);
    const p = by && by.type && by.nm ? heroPos(by) : null;
    ydWound(m.gx ?? m.x + .5, m.gy ?? m.y + .5, m.type === 'ghost' || m.type === 'shade' ? 'ecto' : YD_DRY.has(m.type) ? 'dust' : 'blood', Math.min(.4, dmg / Math.max(1, m.max)), p?.x, p?.y);
  }
  function ydDrawStains(T) {   // on the floor, under everything that stands
    const W = ydWounds; if (W.wave !== fl || !W.stains.length) return;
    ctx.save();
    for (const s of W.stains) {
      const age = fl.time - s.t; if (age > 24) continue;
      ctx.globalAlpha = Math.min(1, age * 6) * (age > 16 ? (24 - age) / 8 : 1) * .62;
      const u = 1 / 16;   // squares on the tile's own grid, like the rest of the floor
      const put = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect((Math.round((s.x + dx) / u) * u) * T, (Math.round((s.y + dy) / u) * u) * T, Math.ceil(w / u) * u * T, Math.ceil(h / u) * u * T); };
      put(-s.r, -s.r * .6, s.r * 2, s.r * 1.2, '#641a2c'); put(-s.r * .6, -s.r, s.r * 1.2, s.r * 2, '#641a2c');
      put(-s.r * .5, -s.r * .5, s.r * .7, s.r * .6, '#8d2638');
      put(s.r * 1.3 * (s.s % 2 ? 1 : -1.4), s.r * (s.s % 3 - 1), u, u, '#641a2c');
    }
    ctx.restore();
  }
  function ydDrawWounds(T) {   // in the air (screen space)
    const W = ydWounds; if (W.wave !== fl || !(W.drops.length + W.flares.length) || detT(T) < 10) return;
    ctx.save();
    const n1 = ydGrain(T);
    W.flares = W.flares.filter(f => fl.time - f.t < .42);
    for (const f of W.flares) {
      if (fl.time < f.t) continue;
      const u = clamp((fl.time - f.t) / .42, 0, 1), q = W2S(f.x, f.y, f.z), ink = YD_WOUND_INK[f.ink], R = T * f.r * (.55 + u * .5);
      if (!['oil', 'dust', 'blood', 'shade'].includes(f.ink)) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - u) ** 2 * .6;
        ctx.drawImage(glowSprite('burst-' + f.ink, [[0, ink[1]], [.35, ink[1] + '66'], [1, ink[1] + '00']]), q[0] - R, q[1] - R, R * 2, R * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (f.ring) {
        const g = W2S(f.x, f.y, .02), k = f.ring === 'ring' ? 1 - (1 - u) ** 2 : 1 - u, rr = T * f.r * 1.3 * k, n = Math.max(12, Math.round(f.r * 22));
        ctx.globalAlpha = (1 - u) * .85;
        for (let i = 0; i < n; i++) { const a = i / n * 6.283; ctx.fillStyle = ink[1 + i % 2]; ydDot(g[0] + Math.cos(a) * rr, g[1] + Math.sin(a) * rr * SP, n1 * (i % 3 ? 2 : 3), n1 * (i % 3 ? 1 : 2)); }
      }
    }
    let keep = 0;
    for (const d of W.drops) {
      const u = fl.time - d.t;
      if (u < 0) { W.drops[keep++] = d; continue; }
      const hot = d.ink === 'fire' || d.ink === 'ecto', g = d.mode ? d.g || 0 : hot ? 1.1 : d.ink === 'dust' ? 3 : 6.5, life = d.life || (hot ? .8 : 1.1);
      let wx = d.x + d.vx * u, wy = d.y + d.vy * u, z = d.z + d.vz * u - g * u * u * .5;
      const f = u / life;
      if (d.mode === 'ring' || d.mode === 'pull') { const k = d.mode === 'ring' ? 1 - (1 - f) ** 2 : 1 - f; wx += Math.cos(d.a + f) * d.r * k; wy += Math.sin(d.a + f) * d.r * k; if (d.mode === 'pull') z += f * .5; }
      else if (d.mode === 'rise') wx += Math.sin(d.a + u * 5) * .06;
      if (f > 1 || z < 0) { if (d.stain && W.stains.length < [70, 40, 16, 0][GFX.lvl]) ydStain(wx, wy, .045); continue; }
      W.drops[keep++] = d;
      const q = W2S(wx, wy, z), ink = YD_WOUND_INK[d.ink], soft = d.mode && !d.g || hot || d.ink === 'dust', puff = soft && d.mode && (d.ink === 'dust' || d.ink === 'web' || d.ink === 'toxin' || d.ink === 'plague' || d.ink === 'shade'), s = n1 * (puff ? (d.big ? 3 : 2) + Math.floor(f * 3) : (d.big ? 3 : 2) - (soft && f > .6 ? 1 : 0));
      ctx.globalAlpha = puff ? (1 - f) * .6 : Math.min(1, (1 - f) * 3.5);
      if (d.glyph) { ydGlyph(d.glyph, q[0], q[1], n1, ink[1]); continue; }
      ctx.fillStyle = ink[d.k]; ydDot(q[0], q[1], s, soft ? s : s + n1);
      if (d.big && !puff) { ctx.fillStyle = ink[2]; ydDot(q[0], q[1] - n1 * ydUnit() * .5, n1); }
    }
    W.drops.length = keep;
    ctx.restore();
  }
  // A burning hero: flames that lick up the body, embers and a warm glow.
  // Behind: the back row and the glow; in front: the low flames.
  function ydBurning(h, x, feet, H, front) {
    if (fl.phase !== 'raid' || !(fl.time < h.burnUntil) || h.burnBy === 'spikes') return;
    const t = reduceMotion ? h.id * .4 : fl.time + h.id * .37, u = ydUnit() * ydGrain(H * YD_FIGURE_TILE / 66), fade = Math.min(1, (h.burnUntil - fl.time) * 3);
    ctx.save(); ctx.globalAlpha = fade;
    if (!front && GFX.lvl < 3) {
      const r = H * (.62 + .05 * Math.sin(t * 13));
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(glowSprite('burning', [[0, 'rgba(255,140,50,.5)'], [.5, 'rgba(255,84,26,.2)'], [1, 'rgba(255,70,20,0)']]), x - r, feet - H * .5 - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    // Fire in columns one pixel wide: tongues that lean and part, four colours from the rim to the core.
    if (front) ctx.globalAlpha = fade * .9;
    const half = Math.round(H * (front ? .25 : .4) / u), tall = H * (front ? .34 : 1.02) / u, beat = Math.floor(t * 14) / 14, x0 = ydSnapX(x), y0 = ydSnapY(feet);
    for (let i = -half; i <= half; i++) {
      const v = i / half, wave = Math.sin(v * 7.3 + beat * 5.1) * .5 + Math.sin(v * 13.1 - beat * 8.7) * .3 + Math.sin(v * 23.7 + beat * 12.9) * .2;
      const lick = Math.abs(((v * 2.6 + Math.sin(beat * 3.3) * .35 + 9) % 1) - .5) * 2;   // peaks of the tongues
      const top = tall * Math.sqrt(1 - v * v) * (.5 + .32 * lick + .24 * wave) - (Math.abs(v) > .8 ? 2 : 0);
      if (top < 1) continue;
      const base = Math.min(Math.round(v * v * H * .06 / u), Math.floor(top * .1)), core = Math.max(0, 1 - Math.abs(v) * 1.35), bands = [['#8e2430', 1], ['#d8502c', .9], ['#ff8b38', .4 + .36 * core], ['#ffd36e', .16 + .42 * core], ['#fff3c0', .3 * core]];
      for (const [c, k] of bands) { const n = Math.round(top * k); if (n < 1) continue; ctx.fillStyle = c; ctx.fillRect(x0 + i * u, y0 - n * u, u, (n - base) * u); }
    }
    if (front && GFX.lvl < 3) for (let i = 0; i < [8, 6, 3][GFX.lvl]; i++) {
      const w = (t * 1.1 + i * .237) % 1, ex = x + Math.sin(i * 4.1 + w * 5) * H * .3;
      ctx.globalAlpha = fade * (1 - w); ctx.fillStyle = i % 2 ? '#ffd36e' : '#ff8b38';
      ydDot(ex, feet - H * (.25 + w * 1.05), Math.round(u / ydUnit()) * (i % 3 ? 1 : 2));
    }
    ctx.restore();
  }
  // What a trap or a monster throws out when it acts: [ink, count, mode, options].
  const YD_ACT_FX = {
    spikes: ['steel', 8, 'spray', { r: .35 }], arrows: ['steel', 6, 'spray', { r: .3 }], pendulum: ['steel', 14, 'spray', { r: .6 }], snare: ['steel', 12, 'spray', { r: .4, z: .1 }],
    trapdoor: ['dust', 16, 'ring', { r: .8, z: .05 }], gate: ['dust', 14, 'ring', { r: .7, z: .05 }], cage: ['steel', 12, 'spray', { r: .5 }],
    fire: ['fire', 22, 'rise', { r: .9 }], powder: ['fire', 34, 'spray', { r: 1 }], tar: ['oil', 18, 'rain', { r: .6 }], oilslick: ['oil', 20, 'spray', { r: .7, z: .1 }],
    flood: ['water', 30, 'spray', { r: .9, z: .1 }], miasma: ['toxin', 28, 'rise', { r: 1.4, life: 1.5 }], web: ['web', 14, 'pull', { r: 1 }], bolt: ['shock', 24, 'spray', { r: .9, glyph: 'bolt' }],
    bell: ['gold', 26, 'ring', { r: 2.2, z: .6, life: .8 }], musicbox: ['charm', 10, 'rise', { r: .8, glyph: 'note', life: 1.4 }], bones: ['dust', 14, 'spray', { r: .5 }], coffin: ['shade', 18, 'rise', { r: .8 }],
    eyes: ['hex', 12, 'pull', { r: 1.1 }], portrait: ['hex', 14, 'ring', { r: 1.2, z: .6 }], mirror: ['steel', 12, 'spray', { r: .5 }], creak: ['dust', 8, 'rain', { r: .4 }], falsedoor: ['hex', 12, 'pull', { r: .9 }],
    bait: ['gold', 14, 'spray', { r: .5 }], mimic: ['blood', 14, 'spray', { r: .6 }], decoy: ['steel', 8, 'spray', { r: .4 }], returngate: ['steel', 14, 'spray', { r: .5 }], rune: ['shock', 18, 'pull', { r: 1.1, glyph: 'rune' }],
    howl: ['shade', 18, 'ring', { r: 1.8, z: .5 }], veil: ['hex', 16, 'rise', { r: .7 }], shackles: ['steel', 10, 'spray', { r: .4 }], altar: ['holy', 14, 'rise', { r: .6 }], acid: ['toxin', 18, 'spray', { r: .6 }],
    goblin: ['gold', 10, 'spray', { r: .5 }], archer: ['steel', 6, 'spray', { r: .3 }], spider: ['web', 14, 'spray', { r: .6 }], ogre: ['dust', 26, 'ring', { r: 1.4, z: .05 }], shaman: ['life', 18, 'rise', { r: .7, glyph: 'skull' }],
    ghost: ['ecto', 20, 'ring', { r: 1.3, z: .6 }], shade: ['shade', 16, 'pull', { r: 1 }], bats: ['shade', 16, 'spray', { r: .8 }], skeleton: ['dust', 10, 'spray', { r: .5 }], zombie: ['plague', 14, 'spray', { r: .5 }],
    lich: ['hex', 24, 'pull', { r: 1.3, glyph: 'skull' }], imp: ['fire', 18, 'spray', { r: .6 }], demon: ['fire', 28, 'ring', { r: 1.5, z: .1 }], warlord: ['blood', 18, 'ring', { r: 1.6, z: .4 }], siren: ['charm', 14, 'rise', { r: .8, glyph: 'heart', life: 1.4 }],
    hound: ['fire', 12, 'spray', { r: .5 }], tracker: ['dust', 10, 'ring', { r: .7, z: .05 }], rats: ['dust', 8, 'spray', { r: .4 }], sapper: ['fire', 14, 'spray', { r: .5 }], bellkeeper: ['gold', 20, 'ring', { r: 1.8, z: .7 }], alarmplate: ['gold', 14, 'ring', { r: 1.4, z: .1 }],
    knobless: ['dust', 14, 'ring', { r: .6, z: .05 }], weepdoll: ['hex', 14, 'rise', { r: .7, glyph: 'note', life: 1.3 }], frostbreath: ['frost', 28, 'spray', { r: 1.1, z: .4, life: 1.1 }],
    stormjar: ['shock', 26, 'spray', { r: 1.1, glyph: 'bolt' }], pushfloor: ['dust', 14, 'spray', { r: .6, z: .05 }], boulder: ['dust', 24, 'spray', { r: .8, z: .1 }], junkheap: ['steel', 20, 'spray', { r: .9 }],
    jailer: ['steel', 14, 'spray', { r: .5 }], mourner: ['ecto', 18, 'rise', { r: .9, life: 1.2 }], jelly: ['toxin', 18, 'spray', { r: .7, z: .1 }], slaggolem: ['fire', 26, 'ring', { r: 1.3, z: .05 }],
    hoarder: ['gold', 14, 'spray', { r: .5 }], bridgetroll: ['dust', 26, 'ring', { r: 1.4, z: .05 }], mara: ['hex', 20, 'pull', { r: 1.2 }]
  };
  function ydActFx(it, area) {
    const fx = YD_ACT_FX[it.type] || ['dust', 8, 'spray', { r: .4 }], w = WALL_ITEM[it.type] ? wallSpot(it) : { x: it.gx ?? it.x + .5, y: it.gy ?? it.y + .5 };
    ydBurst(w.x, w.y, ...fx);
    // A wide trap also marks a few of the tiles it reaches.
    if (area && area.length > 2 && ['fire', 'tar', 'oil', 'water', 'toxin'].includes(fx[0])) for (let i = 0; i < Math.min(4, area.length); i++) { const a = area[Math.floor(i * area.length / 4)]; ydBurst(a[0] + .5, a[1] + .5, fx[0], 7, fx[2], { r: .4, z: fx[3].z, stagger: .2 }); }
  }
  // The heroes' skills and gear, by the name of the pose's effect.
  const YD_SKILL_FX = {
    heal: ['life', 14, 'rise', { r: .4, glyph: 'plus', life: 1.2 }], ward: ['frost', 22, 'ring', { r: 1.1, z: .5 }], shield: ['steel', 10, 'spray', { r: .4, z: .7 }], rage: ['fire', 18, 'rise', { r: .45 }],
    smash: ['dust', 18, 'ring', { r: .9, z: .05 }], dodge: ['dust', 8, 'ring', { r: .5, z: .05 }], potion: ['life', 12, 'rise', { r: .3, glyph: 'plus' }], charm: ['frost', 14, 'pull', { r: .8, z: .3 }], boots: ['gold', 10, 'ring', { r: .6, z: .05 }],
    light: ['holy', 16, 'rise', { r: .6 }], pry: ['steel', 8, 'spray', { r: .3 }], sparks: ['steel', 12, 'spray', { r: .5 }], notes: ['gold', 10, 'rise', { r: .6, glyph: 'note', life: 1.4 }], exorcism: ['holy', 24, 'rain', { r: .5, glyph: 'star' }],
    jam: ['shock', 14, 'spray', { r: .5 }]
  };
  function ydSkillFx(kind, x, y) { const fx = YD_SKILL_FX[kind]; if (fx) ydBurst(x, y, ...fx); }
  // A status taking hold of a hero, and two statuses reacting.
  const YD_STATUS_FX = {
    slow: ['frost', 10, 'pull', { r: .6, z: .1 }], root: ['steel', 10, 'spray', { r: .4, z: .1 }], burn: ['fire', 16, 'spray', { r: .5 }], poison: ['toxin', 12, 'spray', { r: .4 }], oiled: ['oil', 12, 'rain', { r: .3 }],
    wet: ['water', 14, 'rain', { r: .35 }], infected: ['plague', 14, 'rise', { r: .5, glyph: 'skull' }], marked: ['hex', 16, 'pull', { r: .9, glyph: 'rune' }], seduced: ['charm', 12, 'rise', { r: .4, glyph: 'heart', life: 1.3 }], dazed: ['gold', 10, 'spray', { r: .5, z: .9, glyph: 'star' }]
  };
  const YD_REACT_FX = {
    blaze: ['fire', 40, 'spray', { r: 1 }], detonate: ['toxin', 40, 'spray', { r: 1.2 }], shock: ['shock', 34, 'spray', { r: 1, glyph: 'bolt' }], steam: ['web', 30, 'rise', { r: .9, life: 1.5 }], frost: ['frost', 30, 'spray', { r: .7, glyph: 'star' }],
    shatter: ['frost', 34, 'spray', { r: 1 }], outbreak: ['plague', 32, 'ring', { r: 1.8, z: .5 }], discord: ['charm', 26, 'ring', { r: 1.8, z: .5, glyph: 'note' }], seep: ['toxin', 22, 'pull', { r: .8 }], rise: ['plague', 26, 'rise', { r: .7 }],
    spark: ['shock', 30, 'spray', { r: 1.1, glyph: 'bolt' }], webfire: ['fire', 36, 'ring', { r: 1.6, z: .3 }], cornered: ['hex', 28, 'pull', { r: 1.1, glyph: 'skull' }], frenzy: ['blood', 30, 'spray', { r: .9 }]
  };
  function ydStatusBurst(h, k) { const fx = YD_STATUS_FX[k]; if (!fx || h.queued) return; const p = heroPos(h); ydBurst(p.x, p.y, ...fx); }
  // While a status lasts: a small sign of its own around the body.
  function ydStatusAir(h, x, feet, H, face) {
    if (fl.phase !== 'raid' || GFX.lvl > 2 || reduceMotion) return;
    const t = fl.time + h.id * .41, n1 = ydGrain(H * YD_FIGURE_TILE / 66), px = ydUnit() * n1, now = fl.time, top = feet - H;
    const dot = (dx, dy, c, a = 1, s = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ydDot(x + dx, feet - dy, n1 * Math.round(s * 1.3)); };
    ctx.save();
    if (now < (h.dazedUntil || -1) || now < (h.stunUntil || -1)) for (let i = 0; i < 3; i++) {   // stars round the head
      const a = t * 4 + i * 2.094; if (Math.sin(a) < -.75) continue;
      ctx.globalAlpha = .95; ydGlyph('star', x + Math.cos(a) * H * .26, top - H * .02 + Math.sin(a) * H * .07, n1, i ? '#ffe08a' : '#fffbe0');
    }
    if (now < (h.stunUntil || -1)) for (let i = 0; i < 4; i++) { const k = Math.floor(t * 14) + i * 7, a = Math.sin(k * 12.9) * .3 * H, b = (.2 + .6 * Math.abs(Math.sin(k * 7.3))) * H; dot(a, b, '#8fd8ff', .9, 2.4); dot(a + px * 2, b + px * 2, '#f2ffff', .9); }
    if (now < (h.seduceUntil || -1)) for (let i = 0; i < 3; i++) {
      const u = (t * .7 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); ydGlyph('heart', x + Math.sin(u * 6 + i * 2) * H * .22, feet - H * (.65 + .55 * u), n1, i % 2 ? '#ffb4da' : '#ff6fb5');
    }
    if (now < (h.markUntil || -1)) {   // a sigil that turns at the feet and an eye of light above
      for (let i = 0; i < 10; i++) { const a = t * 1.3 + i * .628; dot(Math.cos(a) * H * .34, -Math.sin(a) * H * .12, i % 2 ? '#c39bff' : '#efe2ff', .85, i % 2 ? 1 : 1.6); }
      ctx.globalAlpha = .7 + .3 * Math.sin(t * 5); ydGlyph('rune', x + face * H * .3, top + H * .06, n1, '#d9bcff');
    }
    if ((h.plague || 0) > 0) for (let i = 0; i < 5; i++) { const a = t * (3 + i * .6) + i * 1.9; dot(Math.cos(a) * H * (.2 + .05 * i), H * (.55 + .28 * Math.sin(a * 1.4 + i)), i % 2 ? '#2c3318' : '#a8c86a', .9); }   // flies
    if (now < h.slowUntil && !(now < h.frostUntil)) for (let i = 0; i < 5; i++) { const u = (t * .45 + i * .2) % 1; dot(Math.sin(i * 2.4) * H * .3, H * (.5 * (1 - u)), '#a9c6ff', .8 * (1 - u), 1.3); }
    if (now < h.frostUntil) for (let i = 0; i < 5; i++) { const u = (t * .5 + i * .2) % 1; dot(Math.sin(i * 2.1 + u * 3) * H * .32, H * (1 - u), '#e6fbff', .9 * Math.sin(u * 3.14), 1.2); }
    if (now < (h.wetUntil || -1)) for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * .5) % 1; if (u > .6) { const k = (u - .6) / .4; for (const d of [-1, 1]) dot((i - .5) * H * .4 + d * k * H * .1, H * .06 * Math.sin(k * 3.14), '#c8e6ff', 1 - k); } }
    if (now < (h.oilUntil || -1)) for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; dot((i - 1) * H * .16, H * .5 * (1 - u * u), i % 2 ? '#2a1f14' : '#8a6a3a', .95, 1.5); }
    if (now < (h.hexUntil || -1) || h.cursed) for (let i = 0; i < 4; i++) { const u = (t * .6 + i * .25) % 1, a = i * 1.57 + u * 4; dot(Math.cos(a) * H * .27, H * (.1 + .8 * u), i % 2 ? '#7b56c0' : '#c3a8ee', .85 * Math.sin(u * 3.14), 1.3); }
    if (now < h.wardUntil) for (let i = 0; i < 6; i++) { const a = t * 2 + i * 1.047; dot(Math.cos(a) * H * .36, H * (.5 + .4 * Math.sin(a)), i % 2 ? '#7fb8ff' : '#e6f4ff', .85); }
    if (now < h.sprintUntil) for (let i = 0; i < 4; i++) { const u = (t * 2.4 + i * .25) % 1; dot(-face * H * (.15 + .4 * u), H * (.04 + .07 * u), '#d8cfc0', .7 * (1 - u), 1.6); }
    ctx.restore();
  }
