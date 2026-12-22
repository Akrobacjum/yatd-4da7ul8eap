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
  const ydBigPics = new Map();
  function ydBigSign(ch, x, y, colour) {
    let pic = ydBigPics.get(ch + colour);
    if (!pic) {
      const rows = YD_BIG[ch], w = rows[0].length, h = rows.length, ink = { '#': colour, '+': ydTint(colour, .65), '-': ydTint(colour, -.3) };
      pic = document.createElement('canvas'); pic.width = w + 2; pic.height = h + 2; const g = pic.getContext('2d');
      g.fillStyle = ydTint(colour, -.82); rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { g.fillRect(i, j + 1, 3, 1); g.fillRect(i + 1, j, 1, 3); } });
      rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { g.fillStyle = ink[row[i]]; g.fillRect(i + 1, j + 1, 1, 1); } });
      ydBigPics.set(ch + colour, pic);
    }
    const u = ydUnit(); ydStamp(pic, x - pic.width * u / 2, y - pic.height * u / 2);
  }

  // Things on the floor, at the figures' own scale: a hero is 66 pixels tall and
  // so many of the same pixels fit in each picture. Whole pixels, few colours,
  // light from the upper left, a dark rim.
  const ydLootPics = new Map();
  function ydLootPic(name) {
    let pic = ydLootPics.get(name); if (pic) return pic;
    const N = 40, buf = new Array(N * N).fill(null);
    const K = { ink: '#120f1b', slate: '#343850', iron: '#5d6680', steel: '#8fa3b8', edge: '#d3dfe4', white: '#fbfff4',
      oak: '#4d2c2b', wood: '#84503a', bark: '#b0764a', tan: '#d8a266', brass: '#8f5a2e', gold: '#c98f3c', amber: '#edc05c', cream: '#fff0ae',
      wine: '#6d1c31', red: '#b23340', rose: '#ec6a5a', navy: '#27375f', blue: '#4470ad', sky: '#7fb6df', plum: '#4b3170', lilac: '#8f68c4', pale: '#d6b8f4', fire: '#e0672e' };
    const px = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) buf[y * N + x] = c && (K[c] || c); };
    const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const poly = (pts, c) => {   // squares whose middle lies inside
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) { const yi = pts[i + 1], yj = pts[j + 1]; if ((yi > y + .5) !== (yj > y + .5) && x + .5 < (pts[j] - pts[i]) * (y + .5 - yi) / (yj - yi) + pts[i]) hit = !hit; }
        if (hit) px(x, y, c);
      }
    };
    const oval = (cx, cy, rx, ry, c) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) px(x, y, c); };
    const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
    const map = (x, y, key, rows) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (key[row[i]]) px(x + i, y + j, key[row[i]]); });
    const stack = (x, y, n) => {   // n coins, 11 wide, the lowest rim at y
      for (let i = 0; i < n; i++) {
        const t = y - 3 - i * 3;
        rect(x + 1, t, 9, 3, 'gold'); rect(x, t, 11, 2, 'gold'); rect(x, t + 1, 2, 1, 'amber'); rect(x + 7, t, 4, 2, 'brass'); rect(x + 1, t + 2, 9, 1, 'oak');
        px(x + 3, t + 1, 'cream'); px(x + 5, t + 1, 'amber');
      }
      const t = y - 3 - n * 3 + 1;
      map(x, t - 1, { a: 'amber', c: 'cream', g: 'gold', b: 'brass' }, ['..caaaaag..', 'caaggggaagb', 'aagbbbbgagb', '.agggggggb.']);
    };
    const chest = trim => {
      rect(6, 15, 28, 18, 'oak'); rect(7, 16, 26, 6, 'wood'); rect(7, 16, 26, 1, 'bark'); rect(7, 19, 26, 1, 'oak'); rect(7, 21, 26, 1, 'ink');
      rect(7, 22, 26, 10, 'wood'); rect(7, 22, 26, 1, 'bark'); rect(7, 25, 26, 1, 'oak'); rect(7, 28, 26, 1, 'oak'); rect(26, 16, 7, 16, null);
      rect(26, 16, 7, 5, '#6b3e33'); rect(26, 21, 7, 1, 'ink'); rect(26, 22, 7, 10, '#6b3e33'); rect(26, 19, 7, 1, 'oak'); rect(26, 25, 7, 1, 'oak'); rect(26, 28, 7, 1, 'oak');
      for (const x of [8, 28]) { rect(x, 14, 4, 20, trim[1]); rect(x, 14, 1, 20, trim[2]); rect(x + 3, 14, 1, 20, trim[0]); rect(x, 14, 4, 1, trim[3]); px(x + 1, 17, trim[3]); px(x + 1, 30, trim[3]); }
      rect(12, 32, 16, 1, trim[0]);
      poly([20, 14, 27, 22, 20, 31, 13, 22], 'ink');
    };
    const jewel = (cx, cy, r, c) => {   // dark, middle, light, glint
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.abs(x) + Math.abs(y) > r) continue; px(cx + x, cy + y, x < 0 ? y < 0 ? c[2] : c[1] : y < 0 ? c[1] : c[0]); }
      px(cx - 1, cy - 1, c[3]); if (r > 3) { px(cx - 2, cy - 1, c[3]); px(cx - 1, cy - 2, c[3]); }
    };
    switch (name) {
      case 'coins': stack(8, 33, 2); stack(20, 33, 1); break;
      case 'hoard': stack(18, 27, 5); stack(6, 30, 3); stack(25, 31, 2); stack(15, 34, 1); break;
      case 'gear': chest(['slate', 'iron', 'steel', 'edge']); jewel(20, 22, 5, ['navy', 'blue', 'sky', 'white']); break;
      case 'relic':
        chest(['brass', 'gold', 'amber', 'cream']); jewel(20, 22, 5, ['brass', 'fire', 'amber', 'cream']);
        map(12, 6, { a: 'amber', g: 'gold', b: 'brass', r: 'red', c: 'cream' }, ['.......c........', 'c.....caa.....a.', 'ca...caagg...gg.', 'caa.caaaggg.ggb.', 'caaaaaaggggggbb.', 'caaararggrgrgbb.', '.aaaaagggggggb..', '.gggggbbbbbbbb..']); break;
      case 'cursed':
        chest(['plum', '#6b4a94', 'lilac', 'pale']);
        map(14, 19, { w: 'cream', e: 'lilac', i: 'ink', p: 'pale' }, ['....www....', '..wwweeww..', 'wwwpeiieeww', '..wweiieww.', '....www....']); break;
      case 'potion':
        rect(17, 5, 6, 4, 'bark'); rect(20, 5, 3, 4, 'wood'); rect(15, 9, 10, 2, 'edge'); rect(20, 9, 5, 2, 'steel'); rect(17, 11, 6, 5, 'iron'); rect(17, 11, 1, 5, 'edge');
        oval(20, 24, 10.5, 10, 'steel'); oval(20, 24, 9, 8.6, 'slate'); oval(20, 25.5, 9, 7.4, 'wine'); oval(18.5, 25, 7.6, 6.4, 'red'); rect(12, 20, 16, 1, 'rose');
        rect(19, 21, 3, 9, 'cream'); rect(16, 24, 9, 3, 'cream'); rect(13, 18, 2, 4, 'edge'); px(14, 17, 'white'); px(26, 29, 'rose'); break;
      case 'weapon':
        for (let i = 0; i < 19; i++) { const x = 14 + i, y = 24 - i; px(x - 1, y - 1, 'white'); px(x, y - 1, 'edge'); px(x, y, 'iron'); px(x + 1, y, 'steel'); px(x + 1, y + 1, 'iron'); px(x - 1, y, 'edge'); }
        px(33, 5, 'white'); px(33, 6, 'steel'); px(32, 4, null); px(34, 5, null);
        for (let i = 0; i < 11; i++) { px(9 + i, 18 + i, 'amber'); px(9 + i, 19 + i, 'gold'); px(8 + i, 19 + i, 'brass'); }
        rect(8, 17, 3, 3, 'amber'); px(8, 17, 'cream'); px(10, 19, 'brass'); rect(18, 27, 3, 3, 'gold'); px(18, 27, 'cream'); px(20, 29, 'brass');
        for (let i = 0; i < 6; i++) { px(12 - i, 25 + i, i % 2 ? 'bark' : 'wood'); px(13 - i, 25 + i, i % 2 ? 'wood' : 'oak'); px(12 - i, 26 + i, 'oak'); }
        rect(5, 30, 4, 4, 'red'); px(5, 30, 'rose'); px(6, 30, 'rose'); px(8, 33, 'wine'); break;
      case 'armor':
        poly([5, 11, 13, 6, 17, 9, 23, 9, 27, 6, 35, 11, 32, 19, 29, 18, 30, 33, 20, 36, 10, 33, 11, 18, 8, 19], 'iron');
        poly([7, 11, 13, 7, 17, 11, 20, 11, 20, 35, 11, 32, 12, 17, 9, 18], 'steel');
        poly([7, 11, 13, 7, 15, 10, 9, 14], 'edge'); rect(12, 17, 1, 14, 'edge'); rect(29, 19, 1, 13, 'slate');
        rect(17, 9, 6, 2, 'ink'); rect(18, 11, 4, 1, 'slate'); rect(20, 12, 1, 22, 'slate');
        line(13, 20, 19, 23, 'edge'); line(13, 21, 19, 24, 'iron'); line(21, 23, 28, 20, 'steel'); line(21, 24, 28, 21, 'slate'); line(13, 26, 19, 28, 'iron'); line(21, 28, 28, 26, 'slate');
        rect(11, 29, 18, 3, 'brass'); rect(11, 29, 11, 1, 'cream'); rect(22, 29, 7, 1, 'amber'); rect(11, 30, 9, 1, 'gold'); rect(18, 28, 5, 5, 'gold'); rect(19, 29, 3, 3, 'oak'); px(18, 28, 'cream');
        px(10, 11, 'amber'); px(29, 11, 'gold'); jewel(20, 16, 2, ['navy', 'blue', 'sky', 'white']); break;
      case 'boots':
        for (const [x, y] of [[18, 5], [6, 9]]) {
          rect(x + 1, y + 3, 8, 16, 'wood'); rect(x + 1, y + 3, 2, 19, 'bark'); rect(x + 7, y + 3, 2, 14, 'oak'); poly([x + 1, y + 17, x + 9, y + 16, x + 15, y + 20, x + 15, y + 23, x + 1, y + 23], 'wood');
          rect(x + 1, y + 17, 2, 6, 'bark'); line(x + 9, y + 17, x + 14, y + 20, 'bark'); rect(x + 7, y + 21, 8, 2, 'oak');
          rect(x, y, 10, 4, 'tan'); rect(x, y, 10, 1, 'cream'); rect(x + 7, y + 1, 3, 3, 'bark'); rect(x, y + 3, 10, 1, 'bark');
          rect(x + 1, y + 23, 15, 1, 'slate'); rect(x + 1, y + 24, 5, 1, 'slate'); rect(x + 10, y + 24, 6, 1, 'slate');
          rect(x + 1, y + 13, 8, 2, 'oak'); rect(x + 1, y + 13, 8, 1, 'gold'); rect(x + 4, y + 12, 3, 4, 'amber'); px(x + 5, y + 13, 'oak'); px(x + 5, y + 14, 'oak');
        } break;
      case 'bomb':
        oval(18, 24, 11.5, 11.5, 'slate'); oval(16.5, 22.5, 9, 9, '#4a4f6b'); oval(20, 26.5, 8.6, 8, 'slate'); oval(13, 18.5, 3, 3, 'iron'); rect(11, 17, 3, 3, 'edge'); px(11, 17, 'white'); rect(15, 16, 2, 1, 'steel');
        line(25, 30, 28, 26, 'iron'); line(22, 33, 25, 30, 'iron');
        map(22, 11, { s: 'steel', e: 'edge', i: 'iron', k: 'slate' }, ['..eei...', '.eessii.', 'eesssiik', '.sssiik.', '..siik..', '...ik...']);
        line(28, 11, 29, 8, 'tan'); line(29, 8, 32, 7, 'tan'); line(29, 11, 30, 9, 'wood');
        map(30, 1, { r: 'red', f: 'fire', a: 'amber', c: 'cream' }, ['..r....', '..fr.r.', '.ffrrr.', 'rfaaffr', 'rfaccfr', '.faccf.', '..faf..']); break;
      case 'charm':
        poly([20, 4, 33, 9, 32, 23, 20, 37, 8, 23, 7, 9], 'gold'); poly([20, 4, 20, 37, 8, 23, 7, 9], 'amber'); poly([20, 7, 30, 11, 29, 22, 20, 33, 11, 22, 10, 11], 'navy'); poly([20, 7, 20, 33, 11, 22, 10, 11], 'blue');
        line(8, 10, 19, 5, 'cream'); line(8, 10, 9, 22, 'cream'); line(32, 10, 31, 23, 'brass'); line(31, 24, 20, 36, 'brass');
        rect(19, 11, 3, 16, 'cream'); rect(14, 15, 13, 3, 'cream'); rect(21, 11, 1, 16, 'tan'); rect(14, 17, 5, 1, 'tan'); rect(22, 17, 5, 1, 'tan'); line(12, 12, 12, 20, 'sky'); px(20, 5, 'white'); break;
      case 'amulet':
        for (let i = 0; i < 12; i++) { const c = i % 3 === 0 ? 'cream' : i % 3 === 1 ? 'amber' : 'gold', y = 3 + i, a = Math.round(i * i / 14); rect(7 + a, y, 2, 1, c); rect(31 - a, y, 2, 1, i % 3 === 0 ? 'amber' : i % 3 === 1 ? 'gold' : 'brass'); }
        line(16, 15, 18, 17, 'amber'); line(24, 15, 22, 17, 'gold');
        oval(20, 26, 10, 10, 'brass'); oval(19.5, 25.5, 9.4, 9.4, 'gold'); oval(19, 25, 8.4, 8.4, 'amber'); oval(20, 26, 7.4, 7.4, 'plum'); rect(18, 16, 4, 2, 'cream');
        line(12, 21, 15, 18, 'cream'); jewel(20, 26, 6, ['plum', 'lilac', 'pale', 'white']); break;
      case 'lantern':
        map(14, 2, { a: 'amber', c: 'cream', g: 'gold', b: 'brass' }, ['...caaag...', '..ca...gg..', '..a.....g..', '..a.....g..', '..gg...bb..', '....gab....']);
        poly([20, 8, 30, 14, 10, 14], 'gold'); line(19, 8, 11, 13, 'cream'); rect(9, 14, 22, 2, 'amber'); rect(22, 14, 9, 2, 'brass'); rect(9, 14, 13, 1, 'cream');
        rect(11, 16, 18, 14, '#7b2f22'); oval(20, 24, 7, 7, 'fire'); map(16, 17, { a: 'amber', c: 'cream', f: 'fire' }, ['....f...', '...af...', '..aaaf..', '..acaa..', '.aacca..', '.accca..', '.acccaa.', '.accccaa', '..acccaa', '..accca.', '...cca..', '...aa...']);
        for (const x of [11, 28]) { rect(x, 16, 1, 14, 'steel'); } rect(15, 16, 1, 14, 'iron'); rect(24, 16, 1, 14, 'iron');
        rect(9, 30, 22, 2, 'amber'); rect(9, 30, 13, 1, 'cream'); rect(22, 30, 9, 2, 'gold'); rect(8, 32, 24, 3, 'gold'); rect(20, 32, 12, 3, 'brass'); rect(8, 32, 10, 1, 'amber'); break;
      case 'crowbar':
        for (let i = 0; i < 19; i++) { const x = 9 + i, y = 30 - i; px(x - 1, y - 1, 'edge'); px(x, y - 1, 'steel'); px(x, y, 'steel'); px(x + 1, y, 'iron'); px(x + 1, y + 1, 'slate'); px(x - 1, y, 'edge'); }
        map(26, 5, { e: 'edge', s: 'steel', i: 'iron', k: 'slate' }, ['..eeee...', '.eessse..', 'eesiiiss.', 'esii.iiss', 'sii...iis', 'ii....iik', '......ik.', '......k..']);
        map(4, 29, { e: 'edge', s: 'steel', i: 'iron' }, ['...ees..', '..eessi.', 'eessii..', 'es.sii..', '..ssi...', '..si....']);
        for (const i of [6, 7, 8, 10, 11, 12]) { const x = 9 + i, y = 30 - i; px(x - 1, y - 1, 'rose'); px(x, y - 1, 'red'); px(x, y, 'red'); px(x + 1, y, 'wine'); px(x + 1, y + 1, 'wine'); px(x - 1, y, 'rose'); } break;
    }
    pic = document.createElement('canvas'); pic.width = N; pic.height = N;
    const g = pic.getContext('2d'), at = (x, y) => x >= 0 && y >= 0 && x < N && y < N && buf[y * N + x];
    let foot = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = at(x, y); if (c) foot = y + 1;
      if (c || at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) { g.fillStyle = c || K.ink; g.fillRect(x, y, 1, 1); }
    }
    pic.foot = foot; ydLootPics.set(name, pic); return pic;
  }
  function ydLootName(it) {
    const kind = LOOT_KIND[it.type];
    if (kind === 'potion') return 'potion';
    if (it.item && ITEM_COLOR[it.item.type] && it.item.type !== 'potion' && kind !== 'relic') return it.item.type;
    return kind === 'cursed' ? 'cursed' : kind === 'relic' ? 'relic' : kind === 'gear' ? 'gear' : (it.gold || 1) > 1 ? 'hoard' : 'coins';
  }
  // Same scaling rule as the figures: exact squares from their native size up,
  // a small filter below it.
  function ydLootStand(name, x, foot, T, k = 1) {
    const pic = ydLootPic(name), s = T / YD_FIGURE_TILE * k, m = ctx.getTransform(), old = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = s * Math.hypot(m.a, m.b) < .95;
    ctx.drawImage(pic, ydSnapX(x - pic.width * s / 2), ydSnapY(foot - pic.foot * s), pic.width * s, pic.height * s);
    ctx.imageSmoothingEnabled = old;
  }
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
