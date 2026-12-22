  // One ring on the floor under every figure: life and mana on a band, fear on
  // a thin one inside it, work or a cooldown on a thin one outside, a square
  // with the level in front and the status signs around. It is made of the
  // figures' own pixels. The picture belongs to its owner and is painted again
  // only when something on it moves by a whole step, so a frame costs two
  // stamps a figure. The half behind the legs is drawn with the figure, the
  // front half over the crowd, so that nobody hides the numbers of another.
  const YD_RING = {
    hp: ['#1f6b45', '#46b874', '#a6f0b4'], low: ['#8a2434', '#ff6257', '#ffc0a4'], mob: ['#5c6f2c', '#a9cf72', '#e2f3ae'], moblow: ['#8c4a22', '#f4a365', '#ffdcae'],
    mana: ['#234a9c', '#4c9bf5', '#b4e2ff'], fear: ['#5b3aa8', '#b48cff', '#ece4ff'], high: ['#a98cf0', '#e4d8ff', '#ffffff'], ward: ['#3f78b8', '#8fc8ff', '#eaf8ff'],
    faith: ['#8a6a2c', '#ffe08a', '#fff8d8'], ready: ['#8a5a1c', '#f2b94b', '#ffe9a8'], wait: ['#4a4358', '#a69bbb', '#d8d0e6'], off: ['#3a3644', '#5c5668', '#857a99']
  };
  const YD_RING_VOID = { hp: '#15251f', low: '#331319', mob: '#1c2114', moblow: '#2c1c14', mana: '#131d38', fear: '#1f1733', high: '#2b2146', ready: '#241c14', wait: '#1d1a26', off: '#17151c' };
  let YD_RING_MODE = 'half';   // the sample's two layouts: 'half' or 'full'
  const YD_RING_STEPS = 28, ydRingShapes = new Map(), ydRingOf = new WeakMap(), ydRingInks = new Map();
  const ydRingInk = c => { let v = ydRingInks.get(c); if (v === undefined) { const q = ydColour(c); v = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; ydRingInks.set(c, v); } return v; };
  // Every pixel near the ellipse once: how deep it lies under the rim and how far along its half, from the front to the back.
  function ydRingShape(rx, ry, gap) {
    const id = rx + '|' + ry + '|' + gap; let s = ydRingShapes.get(id); if (s) return s;
    const pad = 5, w = 2 * (rx + pad) + 1, h = 2 * (ry + pad) + 1, px = [], a0 = Math.asin(Math.min(.9, gap / rx)) / Math.PI;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x - rx - pad, v = y - ry - pad, r = Math.hypot(u / rx, v / ry); if (r < .2) continue;
      const deep = Math.floor((1 - r) * r / Math.hypot(u / rx / rx, v / ry / ry)); if (deep < -4 || deep > 8) continue;
      const a = Math.atan2(Math.abs(u) / rx, v / ry) / Math.PI; px.push(y * w + x, deep, u < 0 ? 0 : 1, clamp((a - a0) / (1 - a0), 0, .9999), u);
    }
    if (ydRingShapes.size > 40) ydRingShapes.clear();
    s = { w, h, rx, ry, pad, px, n: px.length / 5 }; ydRingShapes.set(id, s); return s;
  }
  const ydRingStep = v => v <= 0 ? 0 : Math.max(1, Math.round(Math.min(1, v) * YD_RING_STEPS));
  // What the ring of this figure says now. Bands: [kind, steps] for the left and the right half.
  function ydRingState(a, monster) {
    const f = clamp(a.hp / a.max, 0, 1);
    if (monster) {
      const act = ACTIVE[a.type] && fl.phase === 'raid', left = act && a.cd > 0 && !a.disabled ? 1 - a.cd / cdOf(a.type) : 1;
      return { whole: a.disabled ? 'off' : f < .28 ? 'moblow' : 'mob', hp: ydRingStep(f), work: !act || a.disabled ? '' : a.cd > 0 ? 'wait' : '', done: ydRingStep(left), rim: '' };
    }
    const mana = a.manaMax > 0, limit = a.courage * (fl.fearless ? 1.3 : 1), fear = clamp(a.fear / limit, 0, 1); let work = '', done = 0;
    const job = (c, left, all) => { work = c; done = ydRingStep(1 - left / all); };
    if (a.state === 'disarm' || a.state === 'loot' || a.state === 'free' || a.state === 'smash') job('ready', a.timer, a.dur); else if (a.sip) job('ready', a.sip.left, ACTION_SIP); else if (a.bombAim && a.state === 'fight') job('ready', a.bombAim.left, ACTION_AIM);
    return { whole: mana ? '' : f > .35 ? 'hp' : 'low', left: mana ? (f > .35 ? 'hp' : 'low') : '', hp: ydRingStep(f), mana: mana ? ydRingStep(a.mana / a.manaMax) : 0, fear: fear > .04 ? ydRingStep(fear) : 0, high: fear >= .75, ward: ydRingStep((a.shield || 0) / a.max),
      faith: a.type === 'priest' && a.faithMax ? Math.round(a.faith) : 0, work, done, rim: a.crystal ? '#ff6a5e' : a.split ? (inG2(a) ? '#e8b26a' : '#8ce0c8') : a.alone ? '#ffb35c' : '' };
  }
  function ydRingPicture(a, T, monster) {
    const n = ydGrain(T), big = a.boss === 'final' ? 1.3 : a.boss ? 1.18 : 1, r = T * (monster ? .4 : .45) * big / (ydUnit() * n), rx = Math.max(9, Math.round(r / 2) * 2), ry = Math.max(5, Math.round(rx * SP)), s = ydRingState(a, monster), key = [rx, ry, monster ? 1 : 0, YD_RING_MODE, ...Object.values(s)].join();
    let o = ydRingOf.get(a); if (o && o.key === key) return o;
    const S = ydRingShape(rx, ry, monster ? 0 : a.lvl > 9 ? 9 : 6);
    if (!o) { o = { cv: document.createElement('canvas') }; ydRingOf.set(a, o); }
    if (o.cv.width !== S.w || o.cv.height !== S.h || !o.img) { o.cv.width = S.w; o.cv.height = S.h; o.img = o.cv.getContext('2d').createImageData(S.w, S.h); o.ink = new Uint32Array(o.img.data.buffer); }
    o.key = key; o.S = S; o.n = n; o.ink.fill(0);
    const wide = monster ? 3 : 4, N = YD_RING_STEPS, dark = ydRingInk('#07060b'), split = YD_RING_MODE === 'half', px = S.px;
    const band = (kind, on, step, f, deep, top, thick) => { if (f * N >= step) return ydRingInk(YD_RING_VOID[kind]); const C = YD_RING[kind], d = deep - top; return ydRingInk(step - f * N < 1 && step < N ? C[2] : thick > 2 ? C[d === 0 && thick > 3 ? 2 : d === thick - 1 ? 0 : 1] : C[d === 0 ? 1 : 0]); };
    for (let i = 0; i < px.length; i += 5) {
      const deep = px[i + 1], right = px[i + 2], f = px[i + 3], turn = right ? 1 - f / 2 : f / 2; let c = 0;   // turn: once around, clockwise from the front
      if (deep >= 0 && deep < wide) {
        if (monster) c = band(s.whole, 1, s.hp, turn, deep, 0, wide);
        else if (split && s.left) c = right ? band('mana', 1, s.mana, f, deep, 0, wide) : band(s.left, 1, s.hp, f, deep, 0, wide);
        else c = band(s.whole || s.left, 1, s.hp, turn, deep, 0, wide);
        if (!monster && deep === 0 && s.ward && (split && s.left ? !right && f : turn) * N < s.ward) c = ydRingInk(YD_RING.ward[1]);
      } else if (!monster && deep > wide && deep <= wide + 2) {
        if (split) { if (s.fear) c = band(s.high ? 'high' : 'fear', 1, s.fear, turn, deep, wide + 1, 2); }
        else if (right) { if (s.fear) c = band(s.high ? 'high' : 'fear', 1, s.fear, f, deep, wide + 1, 2); } else if (s.left) c = band('mana', 1, s.mana, f, deep, wide + 1, 2);
      } else if (deep === -1 || deep === wide || !monster && deep === wide + 3 && (split ? s.fear : right ? s.fear : s.left)) c = dark;
      else if (s.work && (deep === -2 || deep === -3)) { if (turn * N < s.done || s.done >= N) c = ydRingInk(YD_RING[s.work][deep === -2 ? 1 : 0]); }
      else if (s.work && deep === -4) c = turn * N < s.done || s.done >= N ? dark : 0;
      else if (!s.work && s.rim && deep === -2 && (px[i + 4] & 3) < 2) c = ydRingInk(s.rim);
      if (c) o.ink[px[i]] = c;
    }
    if (s.faith) for (let k = 0; k < s.faith; k++) {   // the priest's faith: gold beads on the mana's side
      const q = .95 + k * .2, x = Math.round(S.rx + S.pad + Math.sin(q + .35) * (S.rx + 1)), y = Math.round(S.ry + S.pad + Math.cos(q + .35) * (S.ry + 1));
      for (let j = -1; j < 3; j++) for (let l = -1; l < 3; l++) { if ((j < 0 || j > 1) && (l < 0 || l > 1)) continue; const at = (y + j) * S.w + x + l; if (at >= 0 && at < o.ink.length) o.ink[at] = j < 0 || j > 1 || l < 0 || l > 1 ? dark : ydRingInk(YD_RING.faith[j + l ? 1 : 2]); }
    }
    o.cv.getContext('2d').putImageData(o.img, 0, 0); return o;
  }
  function ydRingHalf(a, x, feet, T, monster, front) {
    const o = ydRingPicture(a, T, monster), S = o.S, u = ydUnit() * o.n, mid = S.ry + S.pad, x0 = ydSnapX(x - (S.rx + S.pad + .5) * u), y0 = ydSnapY(feet - (mid + .5) * u), old = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    if (front) ctx.drawImage(o.cv, 0, mid, S.w, S.h - mid, x0, y0 + mid * u, S.w * u, (S.h - mid) * u); else ctx.drawImage(o.cv, 0, 0, S.w, mid, x0, y0, S.w * u, mid * u);
    ctx.imageSmoothingEnabled = old; return o;
  }
  const ydRingShown = a => reduceMotion ? 1 : clamp((realNow - (a.inR || -9)) / .15, 0, 1);   // it comes with its figure
  const ydRingBack = (a, x, feet, T, monster) => { if (fl.phase !== 'raid' && a.hp >= a.max) return; const was = ctx.globalAlpha; ctx.globalAlpha = was * ydRingShown(a); ydRingHalf(a, x, feet, T, monster, false); ctx.globalAlpha = was; };
  // The square with the level: a dark plate with a rim in the colour of the hero's rarity.
  const ydRingPlates = new Map();
  function ydRingPlate(text, colour) {
    const id = text + colour; let pic = ydRingPlates.get(id); if (pic) return pic;
    const word = ydWord(text, colour, null), w = Math.max(13, word.ink + 6), h = 14, g = (pic = document.createElement('canvas')).getContext('2d'); pic.width = w; pic.height = h;
    g.fillStyle = '#07060b'; g.fillRect(0, 0, w, h); g.fillStyle = ydTint(colour, -.35); g.fillRect(1, 1, w - 2, h - 2); g.fillStyle = '#17141f'; g.fillRect(2, 2, w - 4, h - 4);
    g.drawImage(word, Math.round((w - word.ink) / 2) - 1, 12 - YD_PX_UP);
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
    let pic = ydRingSigns.get(id); if (pic) return pic; const art = YD_RING_ART[id]; if (!art) return null; const N = YD_RING_SIGN, c = (N - 1) / 2, ink = { '#': art[0], '+': ydTint(art[0], .55), '-': ydTint(art[0], -.35) };
    pic = document.createElement('canvas'); pic.width = pic.height = N; const g = pic.getContext('2d'), dot = (x, y, f) => { g.fillStyle = f; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - c, y - c); if (r < c + .45) dot(x, y, r > c - .6 ? '#07060b' : r > c - 1.6 ? ydTint(art[0], -.55) : '#14111c'); }
    for (let j = 1; j < art.length; j++) for (let i = 0; i < art[j].length; i++) if (ink[art[j][i]]) dot(i + 3, j + 2, ink[art[j][i]]);
    ydRingSigns.set(id, pic); return pic;
  }
  const YD_RING_SPOTS = [.75, -.75, 1.6, -1.6, 2.4, -2.4];   // from the front: to one side, to the other, further back
  function ydDrawRings(T, side) {
    if (!ydCombatTags.length) return;
    ctx.save(); ydCombatTags.sort((a, b) => a.feet - b.feet);
    for (const t of ydCombatTags) {
      const a = t.actor, mob = t.monster; if (side !== undefined && !mob && (SPLIT.gid.get(a.id) || 0) !== side) continue;
      ctx.globalAlpha = ydRingShown(a);
      const o = ydRingHalf(a, t.x, t.feet, T, mob, true), S = o.S, u = ydUnit() * o.n, w = (S.rx + 3) * u, h = (S.ry + 3) * u;
      if (mob) { if (a.lvl > 1) { const p = ydRingPlate(String(a.lvl), a.lvl > 2 ? '#ff9a3c' : '#f2b94b'); ydStamp(p, t.x - p.width * u / 2, t.feet + (S.ry - 5) * u, o.n); } continue; }
      ydOccupied.push({ x: t.x - w, y: t.feet - h * .2, w: 2 * w, h: h * 1.2 + 6 * u });
      const r = FEARR[fearRN] || (FEARR[fearRN] = { x: 0, y: 0, w: 0, h: 0, id: -1 }); fearRN++; r.x = t.x - w; r.y = t.feet - h; r.w = 2 * w; r.h = 2 * h; r.id = a.id;
      let k = 0; const at = (dx, dy) => { const q = YD_RING_SPOTS[k++]; return [t.x + Math.sin(q) * (S.rx + 9) * u - dx * u, t.feet + Math.cos(q) * (S.ry + 10) * u - dy * u]; };
      const signs = heroStatusLayout(a, t.H, 5).n;
      for (let i = 0; i < signs; i++) {
        const id = ST_SHOW[i], pic = ydRingSign(id); if (!pic) continue; const p = at(8.5, 8.5), many = id === 'poison' ? a.poison : id === 'infected' ? a.plague : 0; ydStamp(pic, p[0], p[1], o.n);
        if (many > 1) ydSay(String(many), p[0] + 16 * u, p[1] + 18 * u, '#f2f0e6', 'left', 'bottom', o.n);
      }
      const mark = fl.time < a.panicUntil ? '!!' : a.lost ? '?' : a.state === 'rest' ? 'z' : ''; if (mark) { const p = at(0, 0); ydSay(mark, p[0], p[1], mark === '!!' ? '#ff826e' : '#ffe6ad', 'center', 'middle', o.n); }
      if (a.crystal) ydHeartChip(t.x, t.feet + S.ry * u, 6 * u); else { const p = ydRingPlate(String(a.lvl), a.R.color); ydStamp(p, t.x - p.width * u / 2, t.feet + (S.ry - 6) * u, o.n); }
    }
    ctx.restore();
  }
