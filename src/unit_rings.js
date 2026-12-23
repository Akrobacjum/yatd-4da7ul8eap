  // Half a ring on the floor under every figure, on the side of the camera. From the
  // outside in: a white band for a monster's cooldown or a hero's work under way, life,
  // fear and mana, each filled from left to right like a bar. A hero's level hangs on a
  // plate below it, the status signs stand around. The ring is made of the figures' own
  // pixels. The picture belongs to its owner and is painted again only when something on
  // it moves by a whole step, so a frame costs one stamp a figure. It lies over the crowd,
  // so that nobody hides the numbers of another.
  const YD_RING = {
    hp: ['#1f6b45', '#46b874', '#a6f0b4'], low: ['#8a2434', '#ff6257', '#ffc0a4'], mob: ['#5c6f2c', '#a9cf72', '#e2f3ae'], moblow: ['#8c4a22', '#f4a365', '#ffdcae'],
    mana: ['#234a9c', '#4c9bf5', '#b4e2ff'], fear: ['#5b3aa8', '#b48cff', '#ece4ff'], high: ['#a98cf0', '#e4d8ff', '#ffffff'], ward: ['#3f78b8', '#8fc8ff', '#eaf8ff'],
    faith: ['#8a6a2c', '#ffe08a', '#fff8d8'], wait: ['#8f8ca0', '#f4f2ff', '#ffffff'], off: ['#3a3644', '#5c5668', '#857a99']
  };
  const YD_RING_VOID = { hp: '#15251f', low: '#331319', mob: '#1c2114', moblow: '#2c1c14', mana: '#131d38', fear: '#1f1733', high: '#2b2146', wait: '#26242e', off: '#17151c' };
  // The plate shows how high the level is, by the hero's rank (levels 1-2, 3-5, 6-9 and 10 up): sand, yellow, orange, and a
  // plate all of orange at the top. No band of a hero's ring uses these: they are green, red, violet, blue and white.
  const YD_RING_LEVEL = ['#c2a878', '#ffe44d', '#ff9420', '#ff9420'];
  const YD_RING_WAIT_ALPHA = 128;   // the white band is half see-through, like the cooldown rings under traps
  const YD_RING_STEPS = 28, ydRingShapes = new Map(), ydRingOf = new WeakMap(), ydRingInks = new Map();
  const ydRingInk = c => { let v = ydRingInks.get(c); if (v === undefined) { const q = ydColour(c); v = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; ydRingInks.set(c, v); } return v; };
  // Every pixel near the front half of the ellipse once: how deep it lies under the rim and how far along from the left end. The row above it closes the ends.
  function ydRingShape(rx, ry) {
    const id = rx + '|' + ry; let s = ydRingShapes.get(id); if (s) return s;
    const pad = 5, w = 2 * (rx + pad) + 1, h = 2 * (ry + pad) + 1, px = [], X = rx + .5, Y = ry + .5;   // half a pixel more, so that the lowest row is flat and has no tip
    for (let y = ry + pad - 1; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x - rx - pad, v = y - ry - pad, r = Math.hypot(u / X, v / Y); if (r < .1) continue;
      const deep = Math.floor((1 - r) * r / Math.hypot(u / X / X, v / Y / Y)); if (deep < -4) continue;
      px.push(y * w + x, deep, v < 0 ? -1 : clamp(Math.atan2(u / rx, v / ry) / Math.PI + .5, 0, .9999), u);
    }
    if (ydRingShapes.size > 40) ydRingShapes.clear();
    s = { w, h, rx, ry, pad, px }; ydRingShapes.set(id, s); return s;
  }
  const ydRingStep = v => v <= 0 ? 0 : Math.max(1, Math.round(Math.min(1, v) * YD_RING_STEPS));
  // What the ring of this figure says now. Bands from the outside in: [kind, steps, width].
  function ydRingState(a, monster) {
    const f = clamp(a.hp / a.max, 0, 1);
    if (monster) {
      const act = ACTIVE[a.type] && fl.phase === 'raid', wait = act && a.cd > 0 && !a.disabled;
      return { bands: [[a.disabled ? 'off' : f < .28 ? 'moblow' : 'mob', ydRingStep(f), 3]], work: wait, done: wait ? ydRingStep(1 - a.cd / cdOf(a.type)) : 0, rim: '', ward: 0, faith: 0 };
    }
    const fear = clamp(a.fear / (a.courage * (fl.fearless ? 1.3 : 1)), 0, 1), bands = [[f > .35 ? 'hp' : 'low', ydRingStep(f), 3], [fear >= .75 ? 'high' : 'fear', ydRingStep(fear), 2]]; let work = false, done = 0;
    if (a.manaMax > 0) bands.push(['mana', ydRingStep(a.mana / a.manaMax), 2]);
    const job = (left, all) => { work = true; done = ydRingStep(1 - left / all); };
    if (a.state === 'disarm' || a.state === 'loot' || a.state === 'free' || a.state === 'smash') job(a.timer, a.dur); else if (a.sip) job(a.sip.left, ACTION_SIP); else if (a.bombAim && a.state === 'fight') job(a.bombAim.left, ACTION_AIM);
    return { bands, work, done, rim: a.crystal ? '#ff6a5e' : a.split ? (inG2(a) ? '#e8b26a' : '#8ce0c8') : a.alone ? '#ffb35c' : '', ward: ydRingStep((a.shield || 0) / a.max), faith: a.type === 'priest' && a.faithMax ? Math.round(a.faith) : 0 };
  }
  function ydRingPicture(a, T, monster) {
    const G = ydGlideGrid(T), big = a.boss === 'final' ? 1.3 : a.boss ? 1.18 : 1, tile = G * big;
    const rx = Math.max(9, Math.round(tile * (monster ? .4 : .48) / 2) * 2), ry = Math.max(5, Math.round(rx * SP));
    const s = ydRingState(a, monster), key = [rx, ry, ...Object.values(s)].join();
    let o = ydRingOf.get(a); if (o && o.key === key) return o;
    const S = ydRingShape(rx, ry);
    if (!o) { o = { cv: document.createElement('canvas') }; ydRingOf.set(a, o); }
    if (o.cv.width !== S.w || o.cv.height !== S.h || !o.img) { o.cv.width = S.w; o.cv.height = S.h; o.img = o.cv.getContext('2d').createImageData(S.w, S.h); o.ink = new Uint32Array(o.img.data.buffer); }
    o.key = key; o.S = S; o.G = G; o.work = s.work; o.beads = s.faith > 0; o.ink.fill(0);
    const N = YD_RING_STEPS, dark = ydRingInk('#07060b'), px = S.px, lane = [];   // lane: what lies at each depth
    s.bands.forEach(([kind, step, wide], k) => { if (k < 2 && k) lane.push(null); for (let d = 0; d < wide; d++) lane.push([kind, step, d === 0 ? (wide > 2 ? 2 : 1) : d === wide - 1 ? (wide > 2 ? 0 : 1) : 1]); }); lane.push(null);
    for (let i = 0; i < px.length; i += 4) {
      const deep = px[i + 1], on = px[i + 2] * N; let c = 0;
      if (on < 0) c = deep >= -1 && deep < lane.length ? dark : 0;
      else if (deep === -1) c = dark;
      else if (deep >= 0) {
        const L = lane[deep];
        if (L) { const C = YD_RING[L[0]]; c = ydRingInk(on >= L[1] ? YD_RING_VOID[L[0]] : L[1] - on < 1 && L[1] < N ? C[2] : C[L[2]]); if (deep === 0 && on < s.ward) c = ydRingInk(YD_RING.ward[1]); }
        else if (deep < lane.length) c = dark;
      } else if (s.work) c = ((deep === -4 ? dark : ydRingInk(on < s.done ? YD_RING.wait[deep === -2 ? 1 : 0] : YD_RING_VOID.wait)) & 0xffffff | YD_RING_WAIT_ALPHA << 24) >>> 0;
      else if (s.rim && deep === -2 && (px[i + 3] & 3) < 2) c = ydRingInk(s.rim);
      if (c) o.ink[px[i]] = c;
    }
    for (let k = 0; k < s.faith; k++) {   // the priest's faith: gold beads from the right end on, behind the figure
      const q = 1.78 + k * .2, x = Math.round(S.rx + S.pad + Math.sin(q) * (S.rx + 1)), y = Math.round(S.ry + S.pad + Math.cos(q) * (S.ry + 1));
      for (let j = -1; j < 3; j++) for (let l = -1; l < 3; l++) { if ((j < 0 || j > 1) && (l < 0 || l > 1)) continue; const at = (y + j) * S.w + x + l; if (at >= 0 && at < o.ink.length) o.ink[at] = j < 0 || j > 1 || l < 0 || l > 1 ? dark : ydRingInk(YD_RING.faith[j + l ? 1 : 2]); }
    }
    o.cv.getContext('2d').putImageData(o.img, 0, 0); o.big = ydDouble(o.cv, o.big); return o;
  }
  function ydRingHalf(a, x, feet, T, monster, front) {   // it glides with its figure, not cut to the grid anew in every frame; only a priest's beads lie behind it, and share a row with the front, so that no gap shows
    const o = ydRingPicture(a, T, monster), S = o.S, px = T / o.G, mid = S.ry + S.pad - 2, x0 = x - S.w * px / 2, y0 = feet - S.h * px / 2, old = ctx.imageSmoothingEnabled, fine = ctx.imageSmoothingQuality;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
    if (front) ctx.drawImage(o.big, 0, mid * 2, S.w * 2, (S.h - mid) * 2, x0, y0 + mid * px, S.w * px, (S.h - mid) * px); else ctx.drawImage(o.big, 0, 0, S.w * 2, mid * 2 + 2, x0, y0, S.w * px, (mid + 1) * px);
    ctx.imageSmoothingEnabled = old; ctx.imageSmoothingQuality = fine; return o;
  }
  const ydRingShown = a => reduceMotion ? 1 : clamp((realNow - (a.inR || -9)) / .15, 0, 1);   // it comes with its figure
  const ydRingBack = (a, x, feet, T, monster) => { if (monster || !ydRingPicture(a, T, monster).beads) return; const was = ctx.globalAlpha; ctx.globalAlpha = was * ydRingShown(a); ydRingHalf(a, x, feet, T, monster, false); ctx.globalAlpha = was; };
  // The plate with a hero's level: "lv" and at least two digits. Monsters have none. It hangs under the ring
  // on two links; the white band takes their place while it shows, so the plate never moves and never covers a band.
  const ydRingPlates = new Map(), YD_RING_LINK = 4;
  function ydRingPlate(lvl, work) {
    const id = lvl + (work ? 'w' : ''); let pic = ydRingPlates.get(id); if (pic) return pic;
    const rank = tierOf(lvl), colour = YD_RING_LEVEL[rank], full = rank === 3, ink = full ? '#1d0f08' : colour, sign = ydWord('lv', full ? '#5a2c0c' : ydTint(colour, -.3), null), word = ydWord(String(lvl).padStart(2, '0'), ink, null);
    const w = sign.ink + word.ink + 8, h = 14, g = (pic = document.createElement('canvas')).getContext('2d'); pic.width = w; pic.height = h + YD_RING_LINK;
    if (!work) for (const x of [4, w - 8]) { g.fillStyle = '#07060b'; g.fillRect(x, 0, 4, YD_RING_LINK); g.fillStyle = ydTint(colour, full ? .2 : -.2); g.fillRect(x + 1, 0, 2, YD_RING_LINK); }
    g.translate(0, YD_RING_LINK); g.fillStyle = '#07060b'; g.fillRect(0, 0, w, h); g.fillStyle = full ? ydTint(colour, .45) : ydTint(colour, -.35); g.fillRect(1, 1, w - 2, h - 2); g.fillStyle = full ? colour : '#17141f'; g.fillRect(2, 2, w - 4, h - 4);
    g.drawImage(sign, 3, 12 - YD_PX_UP); g.drawImage(word, 4 + sign.ink, 12 - YD_PX_UP);
    if (document.fonts && !document.fonts.check(YD_PX_FONT)) return pic;
    if (ydRingPlates.size > 80) ydRingPlates.clear(); ydRingPlates.set(id, pic); return pic;
  }
  // The status signs, drawn anew for the ring: '+' is lit, '#' the colour, '-' its shade.
  const YD_RING_ART = {
    root: ['#c9d2e0', '..+++......', '.+#.##.....', '+#...##....', '+#...#-....', '.##.#-+++..', '..##-+#.##.', '....+#...#-', '....+#...#-', '.....##.#-.', '......##-..'],
    burn: ['#ff8a3c', '.....+.....', '....++.....', '....+#..+..', '..+.+##.#..', '.++.+##.##.', '.+#+###+##.', '+##++####-.', '+##+++###-.', '.##+++##-..', '..##++#-...'],
    poison: ['#8fd45a', '.....+.....', '....++.....', '....+#.....', '...+##.....', '..++###....', '.++####-...', '.+#####-...', '.+#####-.+.', '.#####--.##', '..###--..#-'],
    oiled: ['#a58fc4', '.....+.....', '....+#.....', '...++#-....', '..++##--...', '..+###--...', '.++####--..', '.+#####--..', '.+#.###--..', '..#..#--...', '...###-....'],
    wet: ['#7cc4e8', '...+.......', '..++...+...', '..+#..++...', '.++##.+#...', '.+###++##..', '.+##-+###-.', '..#-.+###-.', '.....+###-.', '......##-..', '...........'],
    marked: ['#c39bff', '...+++++...', '..+#...##..', '.+#.....##.', '+#..+++..#-', '+#.++##-.#-', '+#..##-..#-', '.##.....#-.', '..##...#-..', '...#####-..', '.....-.....'],
    seduced: ['#ff8ac8', '..++...++..', '.++##.+###.', '+++######--', '++#######--', '+########--', '.#######--.', '..#####--..', '...###--...', '....#--....', '.....-.....'],
    bleed: ['#f0525e', '.....+.....', '.....+.....', '....++#....', '....+##....', '...++##-...', '..++####-..', '..+#####-..', '..+#####-..', '..######-..', '...####-...'],
    slow: ['#a9c6ff', '+++++++++#.', '.+......#..', '.+#++++#-..', '..+####-...', '...+##-....', '....+-.....', '...+.#-....', '..+.+.#-...', '.+.+##.#-..', '+++++++++#.'],
    infected: ['#b9c86a', '...++++#...', '..+++####..', '.++######-.', '.+--##--#-.', '.+--##--#-.', '.+##--###-.', '..######-..', '..+#+#+#-..', '..#-#-#-...', '...........'],
    dazed: ['#ffe08a', '.....+.....', '.....+.....', '....++#....', '++++++####.', '.+++####-..', '..++###-...', '..++###-...', '.++#-.##-..', '.+#-...#-..', '...........']
  };
  // A status sign: its picture on a dark disc with a rim of its colour.
  const ydRingSigns = new Map(), YD_RING_SIGN = 17;
  function ydRingSign(id) {
    let pic = ydRingSigns.get(id); if (pic) return pic; const art = YD_RING_ART[id], N = YD_RING_SIGN, c = (N - 1) / 2, ink = { '#': art[0], '+': ydTint(art[0], .55), '-': ydTint(art[0], -.35) };
    pic = document.createElement('canvas'); pic.width = pic.height = N; const g = pic.getContext('2d'), dot = (x, y, f) => { g.fillStyle = f; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - c, y - c); if (r < c + .45) dot(x, y, r > c - .6 ? '#07060b' : r > c - 1.6 ? ydTint(art[0], -.55) : '#14111c'); }
    for (let j = 1; j < art.length; j++) for (let i = 0; i < art[j].length; i++) if (ink[art[j][i]]) dot(i + 3, j + 2, ink[art[j][i]]);
    ydRingSigns.set(id, pic); return pic;
  }
  const YD_RING_SPOTS = [.75, -.75, 1.6, -1.6, 2.4, -2.4];   // from the front: to one side, to the other, further back
  function ydDrawRings(T, side) {
    if (!ydCombatTags.length) return;
    ctx.save(); ydCombatTags.sort((a, b) => !!a.actor.crystal - !!b.actor.crystal || a.feet - b.feet);   // the Gloomheart's carrier over all others
    for (const t of ydCombatTags) {
      const a = t.actor, mob = t.monster;
      ctx.globalAlpha = ydRingShown(a);
      const x = t.x, y = t.feet, o = ydRingHalf(a, x, y, T, mob, true), S = o.S, n = ydGrain(T), u = ydUnit() * n, px = T / o.G, rx = S.rx * px, ry = S.ry * px, w = rx + 3 * u, h = ry + 3 * u;
      if (mob) continue;
      ydOccupied.push({ x: x - w, y: y - 2 * u, w: 2 * w, h: ry + 21 * u });
      if (side === undefined || (SPLIT.gid.get(a.id) || 0) === side) {   // on a split screen a tap belongs to the half that follows the hero
        const r = FEARR[fearRN] || (FEARR[fearRN] = { x: 0, y: 0, w: 0, h: 0, id: -1 }); fearRN++; r.x = x - w; r.y = y - h; r.w = 2 * w; r.h = 2 * h; r.id = a.id;
      }
      let k = 0; const at = d => { const q = YD_RING_SPOTS[k++], side = Math.sin(q) * (S.rx * px / u + 9); return [x + (Math.abs(q) < 1 ? Math.sign(q) * Math.max(Math.abs(side), 25) : side) * u - d * u, y + Math.cos(q) * (ry + 10 * u) - d * u]; };
      for (const id of heroStatuses(a, 5)) {
        const pic = ydRingSign(id), p = at(8.5), many = id === 'poison' ? a.poison : id === 'infected' ? a.plague : 0; ydStamp(pic, p[0], p[1], n);
        if (many > 1) ydSay(String(many), p[0] + 16 * u, p[1] + 18 * u, '#f2f0e6', 'left', 'bottom', n);
      }
      const mark = fl.time < a.panicUntil ? '!!' : a.lost ? '?' : a.state === 'rest' ? 'z' : ''; if (mark) { const p = at(0); ydSay(mark, p[0], p[1], mark === '!!' ? '#ff826e' : '#ffe6ad', 'center', 'middle', n); }
      if (a.crystal) ydHeartChip(x, y + ry + 8 * u, 6 * u);
      else { const p = ydRingPlate(a.lvl, o.work); ydStamp(p, x - p.width * u / 2, y + ry - u, n); }
    }
    ctx.restore();
  }
