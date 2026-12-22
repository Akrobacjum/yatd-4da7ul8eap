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
  let YD_RING_MODE = 'floor';   // the sample's variants: a ring on the 'floor', a disc 'under' the figure or 'beside' it
  const YD_RING_STEPS = 28, ydRingShapes = new Map(), ydRingOf = new WeakMap(), ydRingInks = new Map();
  const ydRingInk = c => { let v = ydRingInks.get(c); if (v === undefined) { const q = ydColour(c); v = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; ydRingInks.set(c, v); } return v; };
  // Every pixel near the ellipse once: how deep it lies under the rim and how far around it is, clockwise from the front.
  function ydRingShape(rx, ry, gap) {
    const id = rx + '|' + ry + '|' + gap; let s = ydRingShapes.get(id); if (s) return s;
    const pad = 5, w = 2 * (rx + pad) + 1, h = 2 * (ry + pad) + 1, px = [], a0 = Math.asin(Math.min(.9, gap / rx)) / Math.PI;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x - rx - pad, v = y - ry - pad, r = Math.hypot(u / rx, v / ry) || .001;
      const deep = rx === ry ? Math.floor(rx + .5 - r * rx) : Math.floor((1 - r) * r / (Math.hypot(u / rx / rx, v / ry / ry) || .001)); if (deep < -4) continue;
      const a = clamp((Math.atan2(Math.abs(u) / rx, v / ry) / Math.PI - a0) / (1 - a0), 0, .9999); px.push(y * w + x, deep, a, u < 0 ? a / 2 : .9999 - a / 2, u);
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
      return { bands: [[a.disabled ? 'off' : f < .28 ? 'moblow' : 'mob', ydRingStep(f), 3]], work: wait ? 'wait' : '', done: wait ? ydRingStep(1 - a.cd / cdOf(a.type)) : 0, rim: '', ward: 0, faith: 0 };
    }
    const fear = clamp(a.fear / (a.courage * (fl.fearless ? 1.3 : 1)), 0, 1), bands = [[f > .35 ? 'hp' : 'low', ydRingStep(f), 3], [fear >= .75 ? 'high' : 'fear', ydRingStep(fear), 2]]; let work = '', done = 0;
    if (a.manaMax > 0) bands.push(['mana', ydRingStep(a.mana / a.manaMax), 2]);
    const job = (left, all) => { work = 'ready'; done = ydRingStep(1 - left / all); };
    if (a.state === 'disarm' || a.state === 'loot' || a.state === 'free' || a.state === 'smash') job(a.timer, a.dur); else if (a.sip) job(a.sip.left, ACTION_SIP); else if (a.bombAim && a.state === 'fight') job(a.bombAim.left, ACTION_AIM);
    return { bands, work, done, rim: a.crystal ? '#ff6a5e' : a.split ? (inG2(a) ? '#e8b26a' : '#8ce0c8') : a.alone ? '#ffb35c' : '', ward: ydRingStep((a.shield || 0) / a.max), faith: a.type === 'priest' && a.faithMax ? Math.round(a.faith) : 0 };
  }
  function ydRingPicture(a, T, monster) {
    const n = ydGrain(T), big = a.boss === 'final' ? 1.3 : a.boss ? 1.18 : 1, tile = T * big / (ydUnit() * n), disc = YD_RING_MODE !== 'floor';
    const rx = disc ? monster ? 8 : clamp(Math.round(tile * .22), 12, 17) : Math.max(9, Math.round(tile * (monster ? .4 : .48) / 2) * 2), ry = disc ? rx : Math.max(5, Math.round(rx * SP));
    const s = ydRingState(a, monster), key = [rx, ry, a.lvl > 9 ? 1 : 0, YD_RING_MODE, ...Object.values(s)].join();
    let o = ydRingOf.get(a); if (o && o.key === key) return o;
    const S = ydRingShape(rx, ry, monster && !disc ? 0 : a.lvl > 9 ? 8 : 6);
    if (!o) { o = { cv: document.createElement('canvas') }; ydRingOf.set(a, o); }
    if (o.cv.width !== S.w || o.cv.height !== S.h || !o.img) { o.cv.width = S.w; o.cv.height = S.h; o.img = o.cv.getContext('2d').createImageData(S.w, S.h); o.ink = new Uint32Array(o.img.data.buffer); }
    o.key = key; o.S = S; o.n = n; o.ink.fill(0);
    const N = YD_RING_STEPS, dark = ydRingInk('#07060b'), px = S.px, lane = [];   // lane: what lies at each depth
    s.bands.forEach(([kind, step, wide], k) => { if (k < 2 && k) lane.push(null); for (let d = 0; d < wide; d++) lane.push([kind, step, d === 0 ? (wide > 2 ? 2 : 1) : d === wide - 1 ? (wide > 2 ? 0 : 1) : 1]); }); lane.push(null);
    // On the floor a band grows from the front to both sides at once, so its end is never lost behind the legs. On a disc it goes round like a clock's hand.
    for (let i = 0; i < px.length; i += 5) {
      const deep = px[i + 1], f = disc ? px[i + 3] : px[i + 2]; let c = 0;
      if (deep === -1) c = dark;
      else if (deep >= 0) {
        const L = lane[deep];
        if (L) { const C = YD_RING[L[0]]; c = f * N >= L[1] ? ydRingInk(YD_RING_VOID[L[0]]) : ydRingInk(L[1] - f * N < 1 && L[1] < N ? C[2] : C[L[2]]); if (deep === 0 && f * N < s.ward) c = ydRingInk(YD_RING.ward[1]); }
        else if (deep < lane.length || disc) c = dark;
      } else if (s.work) { const on = f * N < s.done; if (on) c = deep === -4 ? dark : ydRingInk(YD_RING[s.work][deep === -2 ? 1 : 0]); }
      else if (s.rim && deep === -2 && (px[i + 4] & 3) < 2) c = ydRingInk(s.rim);
      if (c) o.ink[px[i]] = c;
    }
    for (let k = 0; k < s.faith; k++) {   // the priest's faith: gold beads at the side
      const q = 1.25 + k * (disc ? .42 : .22), x = Math.round(S.rx + S.pad + Math.sin(q) * (S.rx + 1)), y = Math.round(S.ry + S.pad + Math.cos(q) * (S.ry + 1));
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
  const ydRingBack = (a, x, feet, T, monster) => { if (YD_RING_MODE !== 'floor' || fl.phase !== 'raid' && a.hp >= a.max) return; const was = ctx.globalAlpha; ctx.globalAlpha = was * ydRingShown(a); ydRingHalf(a, x, feet, T, monster, false); ctx.globalAlpha = was; };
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
  const YD_RING_SPOTS = { floor: [.75, -.75, 1.6, -1.6, 2.4, -2.4], under: [1.2, -1.2, 2.2, -2.2, .4, -.4], beside: [-1.2, -2.2, -3.1, 2.3, -.3, 1.2] };   // from the front: to one side, to the other, further back
  function ydDrawRings(T, side) {
    if (!ydCombatTags.length) return;
    const floor = YD_RING_MODE === 'floor', spots = YD_RING_SPOTS[YD_RING_MODE];
    ctx.save(); ydCombatTags.sort((a, b) => a.feet - b.feet);
    for (const t of ydCombatTags) {
      const a = t.actor, mob = t.monster; if (side !== undefined && !mob && (SPLIT.gid.get(a.id) || 0) !== side) continue;
      ctx.globalAlpha = ydRingShown(a);
      let o, S, u, x = t.x, y = t.feet;
      if (floor) { o = ydRingHalf(a, x, y, T, mob, true); S = o.S; u = ydUnit() * o.n; }
      else { o = ydRingPicture(a, T, mob); S = o.S; u = ydUnit() * o.n; if (YD_RING_MODE === 'under') y += (S.ry + 2) * u; else { x -= T * .3 + S.rx * u * .6; y -= S.ry * u * .5; } ydStamp(o.cv, x - (S.rx + S.pad + .5) * u, y - (S.ry + S.pad + .5) * u, o.n); }
      const w = (S.rx + 3) * u, h = (S.ry + 3) * u, dip = floor ? 6 : 5;
      if (mob) { if (a.lvl > 1) { const p = ydRingPlate(String(a.lvl), a.lvl > 2 ? '#ff9a3c' : '#f2b94b'); ydStamp(p, x - p.width * u / 2, y + (S.ry - (floor ? 5 : 3)) * u, o.n); } continue; }
      ydOccupied.push({ x: x - w, y: y - h * (floor ? .2 : 1), w: 2 * w, h: h * (floor ? 1.2 : 2) + 6 * u });
      const r = FEARR[fearRN] || (FEARR[fearRN] = { x: 0, y: 0, w: 0, h: 0, id: -1 }); fearRN++; r.x = x - w; r.y = y - h; r.w = 2 * w; r.h = 2 * h; r.id = a.id;
      let k = 0; const at = d => { const q = spots[k++]; return [x + Math.sin(q) * (S.rx + (floor ? 9 : 11)) * u - d * u, y + Math.cos(q) * (S.ry + (floor ? 10 : 11)) * u - d * u]; };
      const signs = heroStatusLayout(a, t.H, 5).n;
      for (let i = 0; i < signs; i++) {
        const id = ST_SHOW[i], pic = ydRingSign(id); if (!pic) continue; const p = at(8.5), many = id === 'poison' ? a.poison : id === 'infected' ? a.plague : 0; ydStamp(pic, p[0], p[1], o.n);
        if (many > 1) ydSay(String(many), p[0] + 16 * u, p[1] + 18 * u, '#f2f0e6', 'left', 'bottom', o.n);
      }
      const mark = fl.time < a.panicUntil ? '!!' : a.lost ? '?' : a.state === 'rest' ? 'z' : ''; if (mark) { const p = at(0); ydSay(mark, p[0], p[1], mark === '!!' ? '#ff826e' : '#ffe6ad', 'center', 'middle', o.n); }
      if (a.crystal) ydHeartChip(x, y + S.ry * u, 6 * u); else { const p = ydRingPlate(String(a.lvl), a.R.color); ydStamp(p, x - p.width * u / 2, y + (S.ry - dip) * u, o.n); }
    }
    ctx.restore();
  }
