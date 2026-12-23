  // Pixel art that shares the figures' grid. One world pixel is one cell of
  // the low-resolution scene (see ydWorldFrame), so a sign, a spark or a sword
  // on the floor has squares of the same size as a hero.
  const YD_FIGURE_TILE = 74;   // a figure's own pixels on one tile
  const ydUnit = () => 1 / Math.min(DPR, WORLD_DENSITY);
  const ydSnapX = (v, u = ydUnit()) => Math.round((v + OX) / u) * u - OX;
  const ydSnapY = (v, u = ydUnit()) => Math.round((v + OY) / u) * u - OY;
  // A square of whole world pixels around a point.
  function ydDot(x, y, w = 1, h = w) {
    const u = ydUnit();
    ctx.fillRect(ydSnapX(x - w * u / 2, u), ydSnapY(y - h * u / 2, u), w * u, h * u);
  }
  // The same for a box given by its corner: its edges fall between pixels, at least one pixel thick.
  function ydBox(x, y, w, h) {
    const u = ydUnit(), x0 = ydSnapX(x, u), y0 = ydSnapY(y, u);
    ctx.fillRect(x0, y0, Math.max(u, ydSnapX(x + w, u) - x0), Math.max(u, ydSnapY(y + h, u) - y0));
  }
  // How many world pixels one pixel of a figure takes at this zoom.
  const ydGrain = T => Math.max(1, Math.round(T / YD_FIGURE_TILE / ydUnit()));
  // Canvas in CSS coordinates, k world pixels for one pixel of the picture.
  function ydStamp(pic, x, y, k = 1) {
    const u = ydUnit() * k, old = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pic, ydSnapX(x), ydSnapY(y), pic.width * u, pic.height * u);
    ctx.imageSmoothingEnabled = old;
  }
  // What lies on the floor and must not tremble while the camera glides: a picture made for one size, the number of its pixels
  // on a tile, and laid down at the exact place and zoom instead of being cut anew to the grid in every frame. The size
  // changes only when the zoom has moved far enough for its pixels to differ from the scene's.
  let ydGlideTile = 0;
  function ydGlideGrid(T) {
    const want = T / (ydUnit() * ydGrain(T));
    if (!(ydGlideTile > want * .87 && ydGlideTile < want * 1.15)) ydGlideTile = Math.max(6, Math.round(want));
    return ydGlideTile;
  }
  // The same picture twice as big: laid down smoothly it keeps its square pixels, only their rims soften.
  function ydDouble(pic, into) {
    const c = into || document.createElement('canvas'); c.width = pic.width * 2; c.height = pic.height * 2;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(pic, 0, 0, c.width, c.height); return c;
  }
  // Signs the font does not have. '#' is the text's colour, '+' its light, '-' its shade.
  const YD_SIGNS = {
    '♥': ['.##.##.', '#+####-', '#+####-', '######-', '.####-.', '..##-..', '...-...'],
    '♪': ['...##..', '...###.', '...#.##', '...#..#', '.###...', '####...', '.##....'],
    '♫': ['..#####', '..#...#', '..#...#', '..#...#', '.##..##', '###.###', '.#...#.'],
    '★': ['....#....', '....#....', '...##-...', '#########', '.######-.', '..####-..', '.###.##-.', '.#.....#.'],
    '✦': ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
    '▶': ['##.....', '####...', '######.', '#######', '######.', '####...', '##.....'],
    '▸': ['#...', '##..', '###.', '####', '###.', '##..', '#...'],
    '▼': ['#######', '#######', '.#####.', '.#####.', '..###..', '...#...'],
    '▲': ['...#...', '..###..', '.#####.', '.#####.', '#######', '#######'],
    '↑': ['...##...', '..####..', '.######.', '########', '...##...', '...##...', '...##...', '...##...'],
    '↓': ['...##...', '...##...', '...##...', '...##...', '########', '.######.', '..####..', '...##...'],
    '→': ['....##..', '....###.', '#######.', '########', '#######.', '....###.', '....##..'],
    '☠': ['.######.', '########', '#..##..#', '#..##..#', '########', '.######.', '.#.##.#.', '.#.##.#.'],
    '⚡': ['...###', '..###.', '.###..', '######', '..###.', '.###..', '.##...', '.#....'],
    '✓': ['.......#', '......##', '#....##.', '##..##..', '.####...', '..##....'],
    '✕': ['##...##', '.##.##.', '..###..', '..###..', '.##.##.', '##...##'],
    '◆': ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
    '●': ['.###.', '#####', '#####', '#####', '.###.']
  };
  const ydTint = (hex, k) => {
    const m = /^#(..)(..)(..)/.exec(hex); if (!m) return hex;
    return 'rgb(' + [1, 2, 3].map(i => { const v = parseInt(m[i], 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }).join(',') + ')';
  };
  // Jersey 10 is drawn on a grid of 75/1400 em: at this size one square of a
  // letter is one pixel. Letters are cut without grey edges and get a rim.
  const YD_PX_FONT = '18.6667px "Jersey 10", monospace', YD_PX_UP = 15, YD_PX_H = 22;
  const ydWords = new Map();
  let ydWordPad;
  function ydWord(text, color = '#ffffff', rim = '#0a0b0d') {
    text = String(text);
    const id = text + '\n' + color + '\n' + rim;
    let pic = ydWords.get(id); if (pic) return pic;
    if (!ydWordPad) ydWordPad = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const g = ydWordPad, parts = [];
    g.font = YD_PX_FONT;
    let run = '', w = 0;
    const flush = () => { if (run) { parts.push([run, w]); w += Math.round(g.measureText(run).width); run = ''; } };
    for (const ch of text) {
      if (ch === '\uFE0E' || ch === '\uFE0F') continue;
      if (YD_SIGNS[ch]) { flush(); if (w) w++; parts.push([YD_SIGNS[ch], w]); w += YD_SIGNS[ch][0].length + 1; } else run += ch;
    }
    flush(); w = Math.max(1, w) + 3;
    g.canvas.width = w; g.canvas.height = YD_PX_H; g.font = YD_PX_FONT; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    const signs = [];
    for (const [what, x] of parts) if (typeof what === 'string') g.fillText(what, x + 1, YD_PX_UP); else signs.push([what, x + 1]);
    const src = g.getImageData(0, 0, w, YD_PX_H).data, on = new Uint8Array(w * YD_PX_H);
    for (let i = 0; i < on.length; i++) on[i] = src[i * 4 + 3] > 127 ? 1 : 0;
    signs.forEach(([rows, x]) => { const y0 = YD_PX_UP - 5 - Math.ceil(rows.length / 2); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') on[(y0 + j) * w + x + i] = row[i] === '+' ? 2 : row[i] === '-' ? 3 : 1; }); });
    pic = document.createElement('canvas'); pic.width = w; pic.height = YD_PX_H; pic.ink = w - 3;
    const c = pic.getContext('2d'), ink = [0, color, ydTint(color, .55), ydTint(color, -.25)];
    if (rim) { c.fillStyle = rim; for (let y = 0; y < YD_PX_H; y++) for (let x = 0; x < w; x++) if (on[y * w + x]) c.fillRect(x - 1, y - 1, 3, 3); }
    for (let y = 0; y < YD_PX_H; y++) for (let x = 0; x < w; x++) { const v = on[y * w + x]; if (v) { c.fillStyle = ink[v]; c.fillRect(x, y, 1, 1); } }
    if (document.fonts && !document.fonts.check(YD_PX_FONT)) return pic;   // the font is still on its way: do not keep the stand-in
    if (ydWords.size > 400) ydWords.clear();
    ydWords.set(id, pic); return pic;
  }
  const ydWordScale = size => Math.max(1, Math.floor((size || 0) / 26 * Math.min(DPR, WORLD_DENSITY) / 1.25 + .35));
  const ydWordWidth = (text, k = 1) => ydWord(text).ink * ydUnit() * k;
  const YD_CAP = 10;   // capitals and digits, in pixels
  // The middle of the capitals stands on (x, y); base 'bottom' and 'top' put them over or under it.
  function ydSay(text, x, y, color, align = 'center', base = 'middle', k = 1, rim) {
    const pic = ydWord(text, color, rim), u = ydUnit() * k;
    x -= (align === 'center' ? pic.ink / 2 : align === 'right' ? pic.ink : 0) * u + u;
    y -= (YD_PX_UP - (base === 'bottom' ? 0 : base === 'top' ? YD_CAP : YD_CAP / 2)) * u;
    ydStamp(pic, x, y, k);
  }

  // The notes and hearts that fly as effects are larger drawings, not larger squares.
  const YD_BIG = {
    '♥': ['..###...###..', '.#++##.####-.', '#++#########-', '#+##########-', '############-', '.##########-.', '..########-..', '...######-...', '....####-....', '.....##-.....', '......-......'],
    '♪': ['....##....', '....####..', '....#.###.', '....#...##', '....#....#', '....#....#', '....#...#.', '....#.....', '.####.....', '#+###.....', '#####.....', '.###......'],
    '♫': ['....########', '....########', '....#......#', '....#......#', '....#......#', '....#......#', '....#......#', '.####...####', '#+###..#+###', '#####..#####', '.###....###.']
  };
  Object.assign(YD_BIG, {
    skull: ['...#++++##...', '..#++++++##..', '.#+++++++###.', '.#++++++####.', '.#+..++..###.', '.#....+...##.', '.#...-#...##.', '.##.-###.##-.', '..####.####..', '...###.###-..', '...-#####-...', '...#.#.#.#...', '...#.#.#.-...'],
    rune: ['.......+.......', '......+#+......', '.....+#.#+.....', '....+#...##....', '...+#..+..##...', '..+#..+#+..##..', '.+#..+#.##..##.', '+#..+#...##..##', '.##..##.##..#-.', '..##..###..#-..', '...##..#..#-...', '....##...#-....', '.....##.#-.....', '......##-......', '.......-.......'],
    star: ['.......+.......', '.......+.......', '......++#......', '......++#......', '.....+++##.....', '+++++++++######', '.+++++++#####-.', '...+++++###-...', '....+++###-....', '....++####-....', '...++##-###-...', '...+##...##-...', '..+#.......#-..', '..#.........-..'],
    PLUS: ['...+++...', '...++#...', '...++#...', '+++++####', '+++#####-', '+####----', '...##-...', '...##-...', '...#--...'],
    plus: ['..++#..', '..++#..', '++++###', '+++###-', '##-#---', '..##-..', '..#--..']
  });
  const ydBigPics = new Map();
  function ydBigSign(ch, x, y, colour, k = ydGrain(cam.s)) {
    let pic = ydBigPics.get(ch + colour);
    if (!pic) {
      const rows = YD_BIG[ch], w = rows[0].length, h = rows.length, ink = { '#': colour, '+': ydTint(colour, .65), '-': ydTint(colour, -.3) };
      pic = document.createElement('canvas'); pic.width = w + 2; pic.height = h + 2; const g = pic.getContext('2d');
      g.fillStyle = ydTint(colour, -.82); rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { g.fillRect(i, j + 1, 3, 1); g.fillRect(i + 1, j, 1, 3); } });
      rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { g.fillStyle = ink[row[i]]; g.fillRect(i + 1, j + 1, 1, 1); } });
      ydBigPics.set(ch + colour, pic);
    }
    const u = ydUnit() * k; ydStamp(pic, x - pic.width * u / 2, y - pic.height * u / 2, k);
  }

  // Things on the floor, at the figures' own scale: a hero is 66 pixels tall and
  // so many of the same pixels fit in each picture. Whole pixels, few colours,
  // light from the upper left, a dark rim.
  // The glint is an effect of its own: a star opens on a coin or a relic, turns
  // to a cross and goes out, then another one somewhere else.
  const YD_GLINT = [[[0, 0, 0]], [[0, 0, 0], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]],
    [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [2, 0, 1], [-2, 0, 1], [0, 2, 1], [0, -2, 1], [0, -3, 2], [0, 3, 2], [3, 0, 2], [-3, 0, 2]],
    [[0, 0, 0], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [0, 2, 2], [0, -2, 2], [2, 0, 2], [-2, 0, 2]], [[0, 0, 1]]];
  const YD_GLINT_INK = { gold: ['#fffbe0', '#ffe08a', '#d99a3e'], relic: ['#ffffff', '#ffd27a', '#ff8b38'], gear: ['#ffffff', '#b9e4ff', '#5f9bd6'], cursed: ['#ffffff', '#d6b8f4', '#8f68c4'] };
  function ydGlints(it, x, foot, T) {
    const kind = LOOT_KIND[it.type], ink = YD_GLINT_INK[kind]; if (!ink || GFX.lvl > 2 || detT(T) < 14) return;
    const n = Math.max(1, ({ gold: (it.gold || 1) > 1 ? 3 : 2, relic: 4 }[kind] || 1) - GFX.lvl), seed = it.x * 7 + it.y * 13;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const span = kind === 'relic' ? 1.5 : 2.1, u = (reduceMotion ? .3 : realNow / span + i / n + seed * .37), beat = Math.floor(u), f = (u - beat) * 2.6;
      if (f >= 1) continue;
      const a = Math.sin((beat * 5 + i * 3 + seed) * 12.9898) * 43758.5453, b = Math.sin((beat * 3 + i * 7 + seed) * 78.233) * 12543.123, ra = a - Math.floor(a), rb = b - Math.floor(b);
      const px = x + (ra - .5) * T * .5, py = foot - T * (.06 + rb * .42), shape = YD_GLINT[Math.min(4, Math.floor(f * 5))];
      for (const [dx, dy, c] of shape) { ctx.fillStyle = ink[c]; const q = ydUnit(); ydDot(px + dx * q, py + dy * q); }
    }
    if (kind === 'relic' && GFX.lvl < 2 && !reduceMotion) for (let i = 0; i < 4; i++) {   // and motes that rise from it
      const u = (realNow * .45 + i * .25 + seed * .1) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.fillStyle = ink[i % 2 ? 1 : 2];
      ydDot(x + Math.sin(i * 2.4 + u * 4) * T * .24, foot - T * (.1 + u * .62), i % 2 ? 1 : 2);
    }
    ctx.restore();
  }
