  // What happened in a raid, room by room (0.36.2). The log of a raid lives in fl.raid, a plain object, so a raid saved in the
  // middle keeps it. When the wave is settled it becomes w.raid: a small drawing of the dungeon with pain, fear and time for
  // every room and corridor, who hit whom there, and the way of every hero. The map below draws only from that record.
  const YD_RAID_WAVES = 12;   // older waves of an endless run keep their numbers and lose their drawing
  const ydRaidLog = () => fl.raid || (fl.raid = {rooms:{}, by:{}, heroes:{}, ev:[], next:0, atHeart:0});
  function ydRaidRoom(r) {
    const R = fl.rooms[r];
    if (!R) return null;
    const rooms = ydRaidLog().rooms;
    return rooms[R.key] || (rooms[R.key] = {p:0, f:0, g:0, e:0, s:0});
  }
  function ydRaidHero(h) {
    const all = ydRaidLog().heroes;
    return all[h.id] || (all[h.id] = {way:[], hitAt:-1, gap:0, gapRoom:null, top:0, calm:0, rests:0, carry:0, heartHp:null, blow:0});
  }
  function ydRaidBy(h, id, dmg, fear) {
    const R = fl.rooms[h.room];
    if (!R) return;
    const by = ydRaidLog().by, k = R.key + '|' + id + '|' + h.id;
    const row = by[k] || (by[k] = [0,0,0]);
    row[0] += dmg; row[1] += fear;
    if (dmg > 0 || fear >= 1) row[2]++;
  }
  function ydRaidTouch(h) {
    const H = ydRaidHero(h), from = H.hitAt < 0 ? (fl.gateOpen ? GATE_T : fl.time) : H.hitAt;
    if (fl.time - from > H.gap) { H.gap = fl.time - from; H.gapRoom = fl.rooms[h.room]?.key ?? null; }
    H.hitAt = fl.time;
  }
  // Called with the wound already taken off his health.
  function ydRaidHit(h, real, kind, attr) {
    if (!(real > 0) || fl.phase !== 'raid') return;
    const room = ydRaidRoom(h.room);
    if (!room) return;
    room.p += real;
    ydRaidBy(h, attr && ITEMS[attr] ? attr : kind, real, 0);
    const H = ydRaidHero(h);
    if (kind !== 'heart') ydRaidTouch(h);
    if (h.crystal && kind !== 'heart') H.carry += real;
    if (h.hp <= 0) H.blow = Math.min(1, (h.hp + real) / h.max);
  }
  function ydRaidFear(h, amount, attr, src) {
    if (!(amount > 0) || fl.phase !== 'raid') return;
    const room = ydRaidRoom(h.room);
    if (!room) return;
    room.f += amount;
    ydRaidBy(h, attr && ITEMS[attr] ? attr : src === 'dmg' || src === 'roar' ? 'wounds' : src || 'other', 0, amount);
    const H = ydRaidHero(h);
    H.top = Math.max(H.top, h.fear / h.courage);
    if (amount >= .02 * h.courage) ydRaidTouch(h);
  }
  function ydRaidDread(h, dread, essence) {
    if (!h || h.id == null || fl.phase !== 'raid') return;
    const room = ydRaidRoom(h.room);
    if (room) { room.g += dread; room.e += essence; }
  }
  // d died, f ran away in fear, o walked out, c took the Gloomheart, b lost it again, w got out with it, s a boss used the ability.
  function ydRaidMark(code, h, by=null) {
    if (fl.phase !== 'raid') return;
    const log = ydRaidLog();
    if (log.ev.length < 60) log.ev.push([code, h.id, h.tx, h.ty, Math.round(fl.time), by]);
    if (code === 'c' && log.ev.filter(e => e[0] === 'c').length === 1) {
      const traps = [...fl.items.values()].filter(it => TRAPS[it.type] && !it.temp);
      log.steal = {near:log.atHeart, cooling:traps.length ? traps.filter(it => it.cd > .5 || it.disabled).length / traps.length : 0,
        left:fl.heroes.filter(o => !o.dead && !o.fled).length};
    }
  }
  // Once a second: where everyone is.
  function ydRaidTick() {
    const log = ydRaidLog();
    if (fl.time < log.next) return;
    log.next = Math.floor(fl.time) + 1;
    let near = 0;
    for (const h of fl.heroes) {
      if (h.dead || h.fled || h.gone) continue;
      const H = ydRaidHero(h), room = ydRaidRoom(h.room), n = H.way.length;
      if (room && room.at !== log.next) { room.at = log.next; room.s++; }   // seconds with anyone inside, not hero-seconds
      if (h.state === 'boss') near++;
      if (!n || Math.abs(H.way[n-2] - h.tx) + Math.abs(H.way[n-1] - h.ty) >= 2) if (n < 480) H.way.push(h.tx, h.ty);
      if (h.room === fl.heart.room && H.heartHp == null) H.heartHp = Math.round(100 * h.hp / h.max) / 100;
      const resting = h.state === 'rest';
      if (resting && !H.resting) H.rests++;
      H.resting = resting;
      const calm = h.fear < .02 * h.courage;
      if (calm && H.top > .15 && !H.wasCalm) H.calm++;
      H.wasCalm = calm;
      if (H.hitAt < 0 && fl.gateOpen) H.gap = Math.max(H.gap, fl.time - GATE_T);
    }
    log.atHeart = Math.max(log.atHeart, near);
  }
  const ydRaidPlace = it => { const r = roomOf(it.x, it.y); return r >= 0 ? r : slotRoom(it.type, it.x, it.y); };
  // The record kept with the wave. Lists instead of objects: it travels in every save.
  function ydRaidRecord() {
    const log = ydRaidLog(), round = n => Math.round(n * 10) / 10, order = new Map();
    const rooms = [];
    for (const R of fl.rooms) {
      if (R.kind === 'gone' || !R.tiles.length) continue;
      const a = log.rooms[R.key] || {p:0, f:0, g:0, e:0, s:0};
      order.set(R.key, rooms.length);
      rooms.push([R.kind === 'room' ? 0 : 1, R.kind === 'room' ? [R.x0,R.y0,R.x1,R.y1] : R.tiles.flatMap(t => [t[0],t[1]]),
        Math.round(100 * depthMult(R.id)), Math.round(a.p), Math.round(a.f), round(a.g), round(a.e), a.s, R.rt || 0, R.rk || 0]);
    }
    const ids = new Map(fl.heroes.map((h,i) => [h.id,i])), by = [];
    for (const [k,[dmg,fear,n]] of Object.entries(log.by)) {
      const at = k.lastIndexOf('|'), mid = k.lastIndexOf('|', at - 1), room = k.slice(0,mid), id = k.slice(mid + 1,at), hero = k.slice(at + 1);   // a corridor's key has bars of its own
      if (order.has(room) && ids.has(+hero) && (dmg >= 1 || fear >= 1))
        by.push([order.get(room), id, ids.get(+hero), Math.round(dmg), Math.round(fear), n]);
    }
    const items = [...fl.items.values()].filter(it => !it.temp && !it.dropped && ITEMS[it.type]).map(it =>
      [it.type, it.x, it.y, it.lvl || 1, it.lf || 0, Math.round(it.lp || 0), order.get(fl.rooms[ydRaidPlace(it)]?.key) ?? -1]);
    const heroes = fl.heroes.map(h => {
      const H = log.heroes[h.id] || {way:[]};
      return [h.nm[0], h.female ? 1 : 0, h.type, h.lvl, h.boss || 0, h.dead ? 'd' : h.carriedOut ? 'w' : h.fleeing ? 'f' : h.fled ? 'o' : 'i', H.way.slice()];
    });
    return {v:1, rooms, by, items, heroes, ev:log.ev.filter(e => ids.has(e[1])).map(e => [e[0], ids.get(e[1]), e[2], e[3], e[4], e[5] || 0]),
      doors:[...fl.doors.values()].filter(d => d.x !== fl.ent.x || d.y !== fl.ent.y).flatMap(d => [d.x,d.y]), ent:[fl.ent.x, fl.ent.y], heart:[fl.heart.x, fl.heart.y]};
  }
  function ydRaidSettle(wave) {
    try { wave.raid = ydRaidRecord(); } catch (e) { perfErr(e); }
    const old = run.waves.at(-1 - YD_RAID_WAVES);
    if (old) delete old.raid;
  }

  /* ----- the map itself ----- */
  const YD_RAID_VIEWS = {
    pain:{at:3, tone:[214,72,66], name:L('Ból','Pain'), of:n => L('Rany ','Wounds ') + n},
    fear:{at:4, tone:[150,110,232], name:L('Strach','Fear'), of:n => L('Strach ','Fear ') + n},
    time:{at:7, tone:[219,164,82], name:L('Czas','Time'), of:n => n + ' s'}
  };
  const YD_RAID_OTHER = {burn:L('Płomienie','Burning'), bleed:L('Krwawienie','Bleeding'), poison:L('Trucizna','Poison'), react:L('Reakcja statusów','Status reaction'),
    wounds:L('Ból od ran','Pain from wounds'), alone:L('Samotność','Being alone'), death:L('Śmierć towarzysza','A friend\'s death'), phobia:L('Fobia','Phobia'), heart:'Gloomheart', heartcry:L('Krzyk Gloomhearta','Gloomheart\'s cry'),
    loot:L('Pułapka w łupie','Trapped loot'), echo:L('Echo','Echo'), screams:L('Krzyki','Screams'), panic:L('Panika','Panic')};
  const ydRaidSource = id => ITEMS[id] ? ITEMS[id].name : YD_RAID_OTHER[id] || (FEAR_SRC[id] ? FEAR_SRC[id][0].toUpperCase() + FEAR_SRC[id].slice(1) : L('Inne','Other'));
  const ydRaidRoomName = (raid,i) => {
    const r = raid.rooms[i], at = raid.heart;
    if (r[0]) return L('Korytarz','Corridor');
    if (at[0] >= r[1][0] && at[0] <= r[1][2] && at[1] >= r[1][1] && at[1] <= r[1][3]) return L('Pokój Gloomhearta','Gloomheart room');
    const id = Object.keys(KINDS).find(k => KINDS[k] === r[9]) || Object.keys(ROOMTYPES).find(k => ROOMTYPES[k] === r[8]);
    return id ? ITEMS[id].name : L('Pokój','Room');
  };
  const ydRaidEnd = {d:[L('zginął','died'),L('zginęła','died')], w:[L('wyniósł Gloomheart','escaped with the Gloomheart'),L('wyniosła Gloomheart','escaped with the Gloomheart')],
    f:[L('uciekł ze strachu','fled in fear'),L('uciekła ze strachu','fled in fear')], o:[L('wyszedł','walked out'),L('wyszła','walked out')], i:[L('został w lochu','still inside'),L('została w lochu','still inside')]};
  const ydRaidArt = new Map();
  const ydRaidIcon = id => { if (!ydRaidArt.has(id)) ydRaidArt.set(id, ydProjectIcon(id)); return ydRaidArt.get(id); };

  function ydRaidDraw(canvas, raid, view, picked, width, height, scale) {
    const V = YD_RAID_VIEWS[view], tiles = raid.rooms.flatMap(r => r[0] ? r[1] : [r[1][0],r[1][1],r[1][2],r[1][3]]);
    const xs = tiles.filter((_,i) => !(i % 2)).concat(raid.ent[0]), ys = tiles.filter((_,i) => i % 2).concat(raid.ent[1]);
    const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1, w = Math.max(...xs) - x0 + 2, h = Math.max(...ys) - y0 + 2;
    const t = Math.max(3, Math.min(26 * scale, Math.floor(Math.min(width / w, height / h))));
    const ox = Math.floor((width - w * t) / 2), oy = Math.floor((height - h * t) / 2);
    canvas.width = width; canvas.height = height;
    const c = canvas.getContext('2d'), X = x => ox + (x - x0) * t, Y = y => oy + (y - y0) * t;
    c.imageSmoothingEnabled = false;
    const most = Math.max(1, ...raid.rooms.map(r => r[V.at])), mix = (a,b,k) => Math.round(a + (b - a) * k);
    const px = Math.max(1, Math.round(t / 9));
    raid.rooms.forEach((r,i) => {
      const k = r[V.at] / most, dead = !r[7], base = dead ? [31,32,40] : [52,49,54];
      const heat = k > 0 ? .16 + .84 * Math.sqrt(k) : 0, tone = V.tone.map((v,j) => mix(base[j], v, heat * .82));
      const fill = f => `rgb(${tone.map(v => Math.min(255, Math.round(v * f))).join()})`;
      const cells = [];
      if (r[0]) for (let j = 0; j < r[1].length; j += 2) cells.push([r[1][j], r[1][j+1]]);
      else for (let y = r[1][1]; y <= r[1][3]; y++) for (let x = r[1][0]; x <= r[1][2]; x++) cells.push([x,y]);
      for (const [x,y] of cells) {
        c.fillStyle = fill((x + y) % 2 ? 1 : .91); c.fillRect(X(x), Y(y), t, t);
        if (dead) { c.fillStyle = '#00000052'; for (let q = 0; q < t; q += 4 * px) c.fillRect(X(x) + q, Y(y) + (t - q - px), 2 * px, px); }
      }
      if (!r[0]) {
        const [a,b,d,e] = r[1], W = (d - a + 1) * t, H = (e - b + 1) * t;
        c.fillStyle = picked === i ? '#ffe2a2' : dead ? '#4a4852' : fill(1.35);
        const q = picked === i ? 2 * px : px;
        c.fillRect(X(a), Y(b), W, q); c.fillRect(X(a), Y(b) + H - q, W, q); c.fillRect(X(a), Y(b), q, H); c.fillRect(X(a) + W - q, Y(b), q, H);
      } else if (picked === i) for (const [x,y] of cells) { c.fillStyle = '#ffe2a255'; c.fillRect(X(x), Y(y), t, t); }
    });
    for (let j = 0; j < (raid.doors || []).length; j += 2) { c.fillStyle = '#5a4636'; c.fillRect(X(raid.doors[j]), Y(raid.doors[j+1]), t, t); c.fillStyle = '#2b221d'; c.fillRect(X(raid.doors[j]) + 2 * px, Y(raid.doors[j+1]) + 2 * px, t - 4 * px, t - 4 * px); }
    for (const [id,x,y,,fires,pts,room] of raid.items) {
      const art = ydRaidIcon(id), size = Math.max(t * 1.7, 13 * scale), idle = !fires && !pts;
      c.globalAlpha = idle ? .42 : 1;
      c.imageSmoothingEnabled = true;
      c.drawImage(art, X(x) + t / 2 - size / 2, Y(y) + t / 2 - size * .6, size, size);
    }
    c.globalAlpha = 1; c.imageSmoothingEnabled = false;
    // The way of the party: small squares of the class colour, each hero a little aside.
    raid.heroes.forEach((h,i) => {
      const way = h[6], colour = HEROES[h[2]].color, side = (i - (raid.heroes.length - 1) / 2) * Math.max(px, t * .13), dot = Math.max(2 * scale, Math.round(t * .16));
      c.fillStyle = colour; c.globalAlpha = .8;
      for (let j = 0; j + 3 < way.length; j += 2) {
        const ax = X(way[j]) + t / 2 + side, ay = Y(way[j+1]) + t / 2 + side, bx = X(way[j+2]) + t / 2 + side, by = Y(way[j+3]) + t / 2 + side;
        const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (dot * 2.1)));
        for (let q = 0; q < n; q++) c.fillRect(Math.round(ax + (bx - ax) * q / n - dot / 2), Math.round(ay + (by - ay) * q / n - dot / 2), dot, dot);
      }
    });
    c.globalAlpha = 1;
    const sprite = (rows,x,y,colour) => {
      const s = Math.max(scale, Math.round(t * 1.15 / 9)), W = rows[0].length * s, left = Math.round(X(x) + t / 2 - W / 2), top = Math.round(Y(y) + t / 2 - rows.length * s / 2);
      for (const [dx,dy,col] of [[-1,0,'#0b0a10'],[1,0,'#0b0a10'],[0,-1,'#0b0a10'],[0,1,'#0b0a10'],[0,0,colour]]) {
        c.fillStyle = col;
        rows.forEach((row,j) => [...row].forEach((v,i) => { if (v === '#') c.fillRect(left + (i + dx) * s, top + (j + dy) * s, s, s); }));
      }
    };
    const SKULL = ['.#####.','#######','#..#..#','#..#..#','###.###','.#####.','.#.#.#.'], DOOR = ['..###..','.#...#.','#.....#','#.....#','#...#.#','#.....#','#######'],
      STAR = ['...#...','...#...','.#####.','..###..','.##.##.','.#...#.','.......'], HEART = ['.##.##.','#######','#######','#######','.#####.','..###..','...#...'], RUN = ['...#...','....#..','.....#.','######.','.....#.','....#..','...#...'];
    sprite(DOOR, raid.ent[0], raid.ent[1], '#f0d7a4');
    sprite(HEART, raid.heart[0], raid.heart[1], '#ff6b72');
    for (const [code,hero,x,y] of raid.ev) {
      if (code === 'd') sprite(SKULL, x, y, '#fff2dc');
      else if (code === 'f') sprite(RUN, x, y, '#cdb8ff');
      else if (code === 's') sprite(STAR, x, y, '#ffcf6b');
      else if (code === 'c' || code === 'b') sprite(HEART, x, y, code === 'c' ? '#ffb35c' : '#7fe0a0');
    }
    return (cx,cy) => {
      const x = Math.floor((cx - ox) / t) + x0, y = Math.floor((cy - oy) / t) + y0;
      const inside = (r,pad) => r[0] ? r[1].some((v,j) => !(j % 2) && Math.abs(v - x) <= pad && Math.abs(r[1][j+1] - y) <= pad) :
        x >= r[1][0] - pad && x <= r[1][2] + pad && y >= r[1][1] - pad && y <= r[1][3] + pad;
      const hit = raid.rooms.findIndex(r => inside(r,0));
      return hit >= 0 ? hit : raid.rooms.findIndex(r => inside(r,1));
    };
  }

  const ydRaidMaps = waves => (waves || []).filter(w => w.raid?.v === 1);
  // m: {waves, wave, back(), title}
  function ydOpenRaidMap(waves, wave, back, extra={}) {
    const list = ydRaidMaps(waves);
    if (!list.length) return false;
    openModal({type:'raidmap', waves:list, wave:list.some(w => w.wave === wave) ? wave : list.at(-1).wave, back, ...extra});
    return true;
  }
  function renderRaidMap(card, m) {
    card.classList.add('rm-root'); card.dataset.page = 'raidmap';
    const page = el('section','rm'), head = el('header','rm-head'), title = el('div');
    const views = el('nav','rm-views'), field = el('div','rm-field'), canvas = el('canvas'), info = el('aside','rm-info'), foot = el('footer','rm-foot');
    const heading = el('h2','',L('Mapa najazdu','Raid map')), when = el('span');
    title.append(when, heading); head.append(title);
    const step = (id,text,label,by) => { const b = ydButton(head, id, text, () => { m.wave = m.waves[at() + by].wave; m.room = null; draw(); }, 'rm-step'); b.setAttribute('aria-label',label); return b; };
    const at = () => m.waves.findIndex(w => w.wave === m.wave);
    const before = step('rm-prev','‹',L('Wcześniejsza fala','Earlier wave'),-1), after = step('rm-next','›',L('Późniejsza fala','Later wave'),1);
    if (m.waves.length < 2) before.hidden = after.hidden = true;
    m.view ||= 'pain'; m.room ??= null;
    for (const [id,V] of Object.entries(YD_RAID_VIEWS)) ydButton(views, 'rm-' + id, V.name, () => { m.view = id; draw(); });
    views.setAttribute('aria-label',L('Co pokazuje mapa','What the map shows'));
    canvas.tabIndex = 0; canvas.setAttribute('role','img');
    field.append(canvas);
    page.append(head, views, field, info, foot);
    card.append(page);
    ydButton(foot, 'rm-back', L('Wróć','Back'), m.back, 'yd-back');
    let pick = null;
    const line = (name,value,cls) => { const row = el('div','rm-line' + (cls ? ' ' + cls : '')); row.append(el('span','',name), el('b','',value)); return row; };
    function describe(w) {
      const raid = w.raid, V = YD_RAID_VIEWS[m.view], box = el('div','rm-list'), i = m.room;
      if (i != null && raid.rooms[i]) {
        const r = raid.rooms[i];
        box.append(el('h3','',ydRaidRoomName(raid,i)));
        const row = el('div','rm-facts');
        for (const [name,value] of [[L('Mnożnik','Multiplier'),'×' + fmt2(r[2] / 100)],[L('Rany','Wounds'),r[3]],[L('Strach','Fear'),r[4]],[L('Czas','Time'),r[7] + ' s'],[L('Esencja','Essence'),fmtE(r[6])]]) {
          const d = el('div'); d.append(el('b','',value), el('span','',name)); row.append(d);
        }
        box.append(row);
        const sources = new Map();
        for (const [room,id,hero,dmg,fear] of raid.by) if (room === i) {
          if (!sources.has(id)) sources.set(id,{sum:0, dmg:0, fear:0, who:[]});
          const s = sources.get(id); s.dmg += dmg; s.fear += fear; s.sum += dmg + fear;
          s.who.push([raid.heroes[hero][0], dmg + fear]);
        }
        for (const [id,s] of [...sources].sort((a,b) => b[1].sum - a[1].sum).slice(0,8)) {
          const one = el('div','rm-source'), text = el('div');
          if (ITEMS[id]) { const icon = ydRaidIcon(id), copy = el('canvas'); copy.width = icon.width; copy.height = icon.height; copy.getContext('2d').drawImage(icon,0,0); copy.setAttribute('aria-hidden','true'); one.append(copy); }
          else one.append(el('i'));
          text.append(el('strong','',ydRaidSource(id)), el('span','',s.who.sort((a,b) => b[1] - a[1]).map(([n,v]) => n + ' ' + v).join(' · ')));
          const sum = el('div','rm-sum');
          if (s.dmg) sum.append(el('b','rm-pain',s.dmg));
          if (s.fear) sum.append(el('b','rm-fear',s.fear));
          one.append(text, sum); box.append(one);
        }
        const idle = raid.items.filter(it => it[6] === i && !it[4] && !it[5] && ACTIVE[it[0]]);
        if (idle.length) box.append(el('p','',L('Nie zadziałało: ','Never triggered: ') + idle.map(it => ITEMS[it[0]].name).join(', ') + '.'));
        if (!r[7]) box.append(el('p','',L('Nikt tu nie wszedł.','Nobody came here.')));
        else if (!sources.size) box.append(el('p','',L('Przeszli tędy i nic ich nie spotkało.','They walked through and nothing happened.')));
      } else {
        const rooms = raid.rooms.map((r,i) => [r,i]), sum = k => rooms.reduce((n,[r]) => n + r[k],0), top = rooms.slice().sort((a,b) => b[0][V.at] - a[0][V.at]);
        const deadRooms = rooms.filter(([r]) => !r[0] && !r[7]).length;
        box.append(el('h3','',L('Cały najazd','The whole raid')));
        for (const [r,j] of top.slice(0,3)) if (r[V.at] > 0) {
          const b = ydButton(box, '', '', () => { m.room = j; draw(); }, 'rm-line rm-go');
          b.append(el('span','',ydRaidRoomName(raid,j) + ' ×' + fmt2(r[2] / 100)), el('b','',V.of(r[V.at]) + (sum(V.at) ? ' · ' + Math.round(100 * r[V.at] / sum(V.at)) + '%' : '')));
        }
        box.append(line(L('Pokoje, do których nikt nie wszedł','Rooms nobody entered'), deadRooms));
        box.append(el('h3','',L('Bohaterowie','Heroes')));
        raid.heroes.forEach((h,j) => {
          const dmg = raid.by.filter(b => b[2] === j).reduce((n,b) => n + b[m.view === 'fear' ? 4 : 3],0), row = line(h[0] + ' · ' + ydRaidEnd[h[5]][h[1]], m.view === 'time' ? '' : dmg);
          row.style.setProperty('--hero', HEROES[h[2]].color); row.classList.add('rm-hero'); box.append(row);
        });
        box.append(el('p','rm-hint',L('Stuknij pokój albo korytarz, żeby zobaczyć, co tam kogo trafiło. Wyblakłe elementy nie zadziałały ani razu.','Tap a room or corridor to see what hit whom there. Faded elements never triggered.')));
      }
      info.replaceChildren(box); ydScroller(box);
    }
    function paint() {
      const w = m.waves[at()], box = field.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1);
      if (!box.width || !box.height) return;
      pick = ydRaidDraw(canvas, w.raid, m.view, m.room, Math.round(box.width * k), Math.round(box.height * k), Math.max(1, Math.round(k)));
      canvas.dataset.k = k;
    }
    function draw() {
      const i = at(), w = m.waves[i];
      when.textContent = (m.title ? m.title + ' · ' : '') + L('Fala ','Wave ') + w.wave + ' · ' + mmss(w.time);
      before.disabled = i <= 0; after.disabled = i >= m.waves.length - 1;
      for (const id of Object.keys(YD_RAID_VIEWS)) $('#rm-' + id).setAttribute('aria-pressed', String(m.view === id));
      canvas.setAttribute('aria-label', L('Loch po fali ','The dungeon after wave ') + w.wave + '. ' + YD_RAID_VIEWS[m.view].name);
      paint(); describe(w);
    }
    canvas.addEventListener('click', e => {
      const box = canvas.getBoundingClientRect(), k = +canvas.dataset.k, hit = pick ? pick((e.clientX - box.left) * k, (e.clientY - box.top) * k) : -1;
      m.room = hit < 0 || hit === m.room ? null : hit; draw();
    });
    canvas.addEventListener('keydown', e => {
      const by = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key], n = m.waves[at()].raid.rooms.length;
      if (!by) return;
      e.preventDefault(); m.room = ((m.room ?? (by > 0 ? -1 : 0)) + by + n) % n; draw();
    });
    new ResizeObserver((_,o) => { if (!card.contains(canvas)) o.disconnect(); else paint(); }).observe(field);
    $('#overlay').hidden = false;
    draw();
  }
