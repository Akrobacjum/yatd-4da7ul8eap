  // What happened in a raid, room by room (0.37.0). The log of a raid lives in fl.raid, a plain object, so a raid saved in the
  // middle keeps it. When the wave is settled it becomes w.raid: a small drawing of the dungeon with pain, fear and time for
  // every room and corridor, who hit whom there, and the way of every hero. It also keeps the plan of the dungeon and what
  // happened on every tile, so the map below is the usual picture of the dungeon with the raid painted over it.
  const YD_RAID_WAVES = 12;   // older waves of an endless run keep their numbers and lose their drawing
  const ydRaidLog = () => fl.raid || (fl.raid = {rooms:{}, by:{}, heroes:{}, ev:[], next:0, atHeart:0, heat:{}, W:WW});
  // Kept for every hero apart ('p:12' is the pierce of hero 12), so that the map can leave a hero out.
  // p pierce, b blunt, i fire, x poison, k shock, o other wounds, f fear, e Essence, t seconds. Tiles are numbered by the width of the raid.
  const YD_HEAT_OF = {pierce:'p', blunt:'b', fire:'i', poison:'x', shock:'k'};
  // A wound is stored ONCE: pM is piercing damage from a monster, pT from a trap.
  // Single-letter entries in older saves keep their type without guessing the source.
  const ydRaidCause38=(kind,attr)=>{
    if(kind==='monster'||(kind==='trap'&&MONSTERS[attr]))return 'M';
    if(kind==='trap'||kind==='loot')return 'T';
    if(kind==='bleed'||kind==='burn'&&attr==='spikes')return 'B';
    if(kind==='burn')return 'F';
    if(kind==='poison')return 'P';
    if(kind==='react')return 'R';
    if(kind==='heart')return 'H';
    if(kind==='clash')return 'C';
    return 'U';
  };
  function ydRaidHeat(layer,h,n,tile=null) {
    const heat = ydRaidLog().heat ||= {}, at = heat[layer + ':' + h.id] ||= {}, i = tile ? tile.y*WW+tile.x : h.ty * WW + h.tx;
    at[i] = (at[i] || 0) + n;
  }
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
  function ydRaidHit(h, real, kind, attr, dtp) {
    if (!(real > 0) || fl.phase !== 'raid') return;
    const room = ydRaidRoom(h.room);
    if (!room) return;
    room.p += real; ydRaidHeat((YD_HEAT_OF[dtp] || 'o')+ydRaidCause38(kind,attr),h,real);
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
    room.f += amount; ydRaidHeat('f',h,amount);
    ydRaidBy(h, attr && ITEMS[attr] ? attr : src === 'dmg' || src === 'roar' ? 'wounds' : src || 'other', 0, amount);
    const H = ydRaidHero(h);
    H.top = Math.max(H.top, h.fear / h.courage);
    if (amount >= .02 * h.courage) ydRaidTouch(h);
  }
  function ydRaidDread(h, dread, essence) {
    if (!h || h.id == null || fl.phase !== 'raid') return;
    const room = ydRaidRoom(h.room);
    if (room) { room.g += dread; room.e += essence; if(dread>0)ydRaidHeat('g',h,dread); if (essence > 0) ydRaidHeat('e',h,essence); }
  }
  // d died, f ran away in fear, o walked out, c took the Gloomheart, g put it on the floor, b lost it and it went home, w got out
  // with it, s a boss used the ability. The place is where the hero stood at that moment, also between two tiles.
  const ydRaidAt = h => { const p = heroPos(h); return [Math.round(10 * p.x - 5) / 10, Math.round(10 * p.y - 5) / 10]; };
  function ydRaidMark(code, h, by=null) {
    if (fl.phase !== 'raid') return;
    const log = ydRaidLog();
    const at = ydRaidAt(h);
    if (log.ev.length < 60) log.ev.push([code, h.id, at[0], at[1], Math.round(fl.time), by]);
    if (code === 'c') { log.carry ||= []; if (log.carry.length < 12) log.carry.push([fl.heart.x, fl.heart.y]); }
    if ('cgbw'.includes(code)) log.carry?.at(-1)?.push(...at);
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
      if (h.crystal && log.carry?.at(-1)?.length < 240) log.carry.at(-1).push(...ydRaidAt(h));   // the way of the Gloomheart itself
      ydRaidHeat('t',h,1);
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
      return [heroName(h), h.female ? 1 : 0, h.type, h.lvl, h.boss || 0, h.dead ? 'd' : h.carriedOut ? 'w' : h.fleeing ? 'f' : h.fled ? 'o' : 'i', H.way.slice()];
    });
    const heat = {};
    // One list of tiles per hero. What has no hero (a raid saved before 0.37.1) goes to the last list, one past the heroes.
    for (const [name,at] of Object.entries(log.heat || {})) {
      const [k,id] = name.split(':'), j = id && ids.has(+id) ? ids.get(+id) : heroes.length;
      const list = Object.entries(at).map(([i,n]) => [+i, k === 'e' || k === 'g' || n < 5 ? round(n) : Math.round(n)]).filter(q => q[1] > 0).flat();
      if (list.length) { const all = heat[k] ||= []; while (all.length <= j) all.push([]); all[j] = list; }
    }
    return {v:3, W:WW, plan:ydRaidPlan(run.layout), heat, rooms, by, items, heroes, ev:log.ev.filter(e => ids.has(e[1])).map(e => [e[0], ids.get(e[1]), e[2], e[3], e[4], e[5] || 0]), carry:log.carry || [],
      doors:[...fl.doors.values()].filter(d => d.x !== fl.ent.x || d.y !== fl.ent.y).flatMap(d => [d.x,d.y]), ent:[fl.ent.x, fl.ent.y], heart:[fl.heart.x, fl.heart.y]};
  }
  // The layout without what the picture does not need. Maps become lists.
  function ydRaidPlan(L) {
    const slim = o => Object.fromEntries(Object.entries(o).filter(([k,v]) => k !== 'born' && k !== 'key' && v !== null && v !== undefined && v !== false && v !== 0 && typeof v !== 'function' || ['cx','cy','x0','y0','x1','y1','pa','pb'].includes(k)));
    return JSON.parse(JSON.stringify({entrance:L.entrance, heartKey:L.heartKey, entX:L.entX, breach:L.breach || undefined, cells:[...L.cells.values()].map(slim), edges:[...L.edges.values()].filter(e => !e.broken).map(slim)}));
  }
  function ydRaidSettle(wave) {
    try { wave.raid = ydRaidRecord(); } catch (e) { perfErr(e); }
    const old = run.waves.at(-1 - YD_RAID_WAVES);
    if (old) delete old.raid;
  }

  /* ----- the map itself: the usual dungeon, drawn by the usual renderer, with the raid painted on its floor ----- */
  const YD_RAID_LAYERS = {
    pain:{of:'pbixko', tone:[255,196,72], name:L('Obrażenia','Damage'), unit:''},
    pierce:{of:'p', tone:[255,132,150], name:L('Kłute','Pierce'), unit:''},
    blunt:{of:'b', tone:[214,176,120], name:L('Obuchowe','Blunt'), unit:''},
    fire:{of:'i', tone:[255,128,32], name:L('Ogień','Fire'), unit:''},
    poison:{of:'x', tone:[126,220,70], name:L('Trucizna','Poison'), unit:''},
    shock:{of:'k', tone:[92,190,255], name:L('Porażenie','Shock'), unit:''},
    untyped:{of:'o',tone:[202,188,198],name:L('Bez typu','Untyped'),unit:''},
    traps:{of:'T',tone:[255,162,94],name:L('Pułapki','Traps'),unit:''},
    monsters:{of:'M',tone:[240,116,132],name:L('Potwory','Monsters'),unit:''},
    bleed:{of:'B',tone:[242,68,93],name:L('Krwawienie','Bleeding'),unit:''},
    burn:{of:'F',tone:[255,190,67],name:L('Podpalenie','Burning'),unit:''},
    venom:{of:'P',tone:[150,204,82],name:L('Zatrucie','Poison ticks'),unit:''},
    reactions:{of:'R',tone:[204,141,255],name:L('Reakcje','Reactions'),unit:''},
    heart:{of:'H',tone:[245,101,176],name:'Gloomheart',unit:''},
    clash:{of:'C',tone:[167,195,223],name:L('Pojedynki','Duels'),unit:''},
    misc:{of:'U',tone:[172,169,167],name:L('Pozostałe','Other'),unit:''},
    dread:{of:'g',tone:[219,138,237],name:L('Groza','Dread'),unit:''},
    loot:{of:'l',tone:[255,219,85],name:L('Łupy','Loot'),unit:''},
    fear:{of:'f', tone:[170,104,255], name:L('Strach','Fear'), unit:''},
    essence:{of:'e', tone:[232,28,62], name:L('Esencja','Essence'), unit:''},
    time:{of:'t', tone:[64,214,196], name:L('Czas','Time'), unit:' s'}
  };
  const ydRaidGroups38=[
    [L('Najazd','Raid'),['pain','fear','dread','essence','time','loot']],
    [L('Typ obrażeń','Damage type'),['pierce','blunt','fire','poison','shock','untyped']],
    [L('Źródło obrażeń','Damage source'),['traps','monsters','bleed','burn','venom','reactions','heart','clash','misc']]
  ];
  const ydRaidValue38=(id,value)=> (id==='essence'||id==='dread'?fmtE(value):value>0&&value<1?'<1':Math.round(value)) + YD_RAID_LAYERS[id].unit;
  const YD_RAID_OTHER = {clash:L('Walka bohaterów','Party infighting'), burn:L('Płomienie','Burning'), bleed:L('Krwawienie','Bleeding'), poison:L('Trucizna','Poison'), react:L('Reakcja statusów','Status reaction'),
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

  // The dungeon of a record as the game would have it between waves. Built apart from the run: nothing of it is ever saved.
  const ydRaidFloors = new WeakMap();
  function ydRaidFloor(raid) {
    if (ydRaidFloors.has(raid)) return ydRaidFloors.get(raid);
    const kept = {run, fl, WW, WH}, plan = structuredClone(raid.plan), items = new Map();
    const layout = {...plan, cells:new Map(plan.cells.map(c => [cellKey(c.cx,c.cy), {lvl:0, born:0, objs:[], ...c}])),
      edges:new Map(plan.edges.map(e => { const k = edgeKey(e.a,e.b); return [k,{lvl:0, born:0, horiz:false, ...e, key:k}]; }))};
    const dx = (1 - Math.min(...plan.cells.map(c => c.cx))) * CELL;   // a room dug in the raid may move the whole grid
    let made;
    try {
      run = fl = null;
      const map = buildMap(layout);
      for (const [type,x,y,lvl] of raid.items) {
        const hp = ITEMS[type]?.hp || 0;
        if (ITEMS[type]) items.set(key(x + dx,y), {type, x:x + dx, y, cd:0, anim:0, disabled:false, hp, max:hp, power:1, shot:.5, flash:0, preview:0, gx:x + dx + .5, gy:y + .5, lvl:lvl || 1});
      }
      run = Object.assign(Object.create(kept.run), {layout, items, tut:-1, laws:[]});
      fl = Object.assign(map, {items, heroes:[], queue:[], spawnTimer:0, time:0, phase:'map', essence:0, greed:1, base:0, combo:1, lastTrapAt:-99, lastTrapType:null, cclock:0, lastTrapC:-99, byType:{}, score:0, fed:0,
        fx:[], zones:[], danger:new Float32Array(WW * WH), ghosts:[], check:null, checkGap:0, known:new Uint8Array(WW * WH).fill(1), heartKnown:true, crystalLost:false, party:freshParty(), stats:newStats(), disarmKeys:null});
      fl.bRooms = computeBRooms();
      made = {run, fl, WW, WH, dx};
    } finally { ({run,fl,WW,WH} = kept); }
    ydRaidFloors.set(raid,made);
    return made;
  }
  // Runs fn with the renderer looking at that dungeon, through a camera and a canvas of its own. Always puts the game back.
  function ydRaidWith(raid,view,fn) {
    const D = ydRaidFloor(raid), kept = {run, fl, WW, WH, ctx, rc, cw, ch, OX, OY, FW, FH, DPR, shake, selected}, eye = {...cam}, look = {...VIEW};
    try {
      ({run,fl,WW,WH} = D); ctx = rc = view.g; cw = FW = view.w; ch = FH = view.h; OX = OY = 0; DPR = view.k; shake = 0; selected = null;
      Object.assign(cam,view.cam); VIEW.to = PITCH_BUILD; VIEW.t = 1; setPitchNow(PITCH_BUILD);
      return fn(D);
    } finally {
      ({run,fl,WW,WH,ctx,rc,cw,ch,OX,OY,FW,FH,DPR,shake,selected} = kept); Object.assign(cam,eye); Object.assign(VIEW,look); setPitchNow(look.p);
    }
  }
  // The tiles of a layer, hero by hero. Records of 0.37.0 hold one list for the whole party: it belongs to nobody and always stays.
  const ydRaidShares = (raid,layer) => {
    const of=YD_RAID_LAYERS[layer].of;
    return Object.entries(raid.heat).flatMap(([k,all])=>{
      if(!of.includes(k[0])&&!(k[1]&&of.includes(k[1])))return [];
      return typeof all[0]==='number'? [[-1,all]] : all.map((list,j)=>[j,list]);
    });
  };
  const ydRaidSum = (raid,layer,off=[]) => { const all = new Map(); for (const [j,list] of ydRaidShares(raid,layer)) if (!off.includes(j)) for (let i = 0; i < list.length; i += 2) all.set(list[i],(all.get(list[i]) || 0) + list[i+1]); return all; };
  // The name of one picture of a layer: the layer and the hidden heroes who gave anything to it, as 'essence|0,2'.
  const ydRaidLook = (raid,layer,off) => { const gave = new Set(ydRaidShares(raid,layer).filter(q => q[1].length).map(q => q[0])), out = off.filter(j => gave.has(j)).sort((a,b) => a - b); return out.length ? layer + '|' + out : layer; };
  // Read each layer once per immutable wave. Derive room totals from the
  // same samples as the legend, including unassigned data in older saves.
  const ydRaidSamples38=new WeakMap();
  function ydRaidInRoom38(raid,i,layer,off=[]){
    let table=ydRaidSamples38.get(raid);
    if(!table){
      const rooms=new Map();
      raid.rooms.forEach(([corridor,a],j)=>{
        if(corridor){
          for(let q=0;q<a.length;q+=2)rooms.set(a[q+1]*raid.W+a[q],j);
        }else{
          for(let y=a[1];y<=a[3];y++)for(let x=a[0];x<=a[2];x++)rooms.set(y*raid.W+x,j);
        }
      });
      table={rooms,layers:new Map()};ydRaidSamples38.set(raid,table);
    }
    let rows=table.layers.get(layer);
    if(!rows){
      rows=new Map();
      for(const [hero,list] of ydRaidShares(raid,layer)){
        if(!list.length)continue;
        if(!rows.has(hero))rows.set(hero,new Float64Array(raid.rooms.length));
        const values=rows.get(hero);
        for(let q=0;q<list.length;q+=2){
          const room=table.rooms.get(list[q]);
          if(room!==undefined)values[room]+=list[q+1];
        }
      }
      table.layers.set(layer,rows);
    }
    let total=0;
    for(const [hero,values] of rows)if(!off.includes(hero))total+=values[i];
    return total;
  }
  function ydRaidRoomSums(raid,i,off){
    return ['pain','fear','essence'].map(layer=>ydRaidInRoom38(raid,i,layer,off));
  }
  // A soft gradient over the floor: every tile gives its share to the ones around it. Walls stay clean.
  const YD_HEAT_Q = 6;
  function ydRaidGlow(raid,look) {
    const D = ydRaidFloor(raid), memo = D.glow ||= new Map();
    if (memo.has(look)) {
      const hit=memo.get(look);memo.delete(look);memo.set(look,hit);return hit;
    }
    const [layer,out] = look.split('|'), off = out ? out.split(',').map(Number) : [], full = off.length ? ydRaidGlow(raid,layer) : null;   // the scale stays that of the whole party
    const Q = YD_HEAT_Q, w = D.WW * Q, h = D.WH * Q, field = new Float32Array(w * h), R = Math.ceil(2.1 * Q), s2 = 2 * (.82 * Q) ** 2, sum = ydRaidSum(raid,layer,off);
    for (const [i,n] of sum) {
      const cx = (i % raid.W + D.dx + .5) * Q - .5, cy = (Math.floor(i / raid.W) + .5) * Q - .5;
      for (let y = Math.max(0,Math.ceil(cy - R)); y <= Math.min(h - 1,cy + R); y++) for (let x = Math.max(0,Math.ceil(cx - R)); x <= Math.min(w - 1,cx + R); x++) field[y * w + x] += n * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / s2);
    }
    const c = document.createElement('canvas'), top = full ? full.peak : field.reduce((a,b) => Math.max(a,b),0) || 1, tone = YD_RAID_LAYERS[layer].tone; c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w,h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = D.fl.tiles[Math.floor(y / Q) * D.WW + Math.floor(x / Q)], v = Math.sqrt(field[y * w + x] / top), i = 4 * (y * w + x);
      if (t === ROCK || t === WALL || v < .06) continue;
      const hot = Math.max(0,(v - .62) / .38);   // the densest spots turn light
      for (let j = 0; j < 3; j++) im.data[i + j] = tone[j] + (255 - tone[j]) * hot * .72;
      im.data[i + 3] = 255 * Math.min(.9,.1 + v * .85);
    }
    g.putImageData(im,0,0);
    // Bound the canvases retained by long runs with many layer changes.
    if(memo.size>=4)memo.delete(memo.keys().next().value);
    const result={canvas:c,peak:top,top:Math.max(0,...sum.values())};
    memo.set(look,result);return result;
  }
  let ydMapPaint = null;   // what the renderer paints on the floor, under everything that stands (called in p7_draw.js)
  // The dungeon with one layer of the raid. Nothing moves in it, so the map draws it rarely, on a plate, and slides the plate.
  function ydRaidScene(raid,view,layer) {
    const walls = WC.on, snap = WC.forceSnap;
    ydRaidWith(raid,view,D => {
      const T = cam.s, glow = layer && ydRaidGlow(raid,layer), B = viewBox();
      ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle = '#07070c'; ctx.fillRect(0,0,cw,ch);
      ydMapPaint = () => {
        ctx.save(); floorT(0);
        ctx.fillStyle = 'rgba(8,7,14,.42)';
        for (const R of D.fl.rooms) if (R.tiles) for (const [x,y] of R.tiles) ctx.fillRect(x * T,y * T,T + .5,T + .5);
        if (glow) { ctx.imageSmoothingEnabled = true; ctx.drawImage(glow.canvas,0,0,D.WW * T,D.WH * T); }
        ctx.restore();
      };
      WC.on = false; WC.forceSnap = true;   // drawn once: every wall at its full sharpness, without stamps for later
      try { ydDrawScene(T,(x,y) => x >= B.x0 - 2 && x <= B.x1 + 2 && y >= B.y0 - 2 && y <= B.y1 + 2,B.x0,B.y0,B.x1,B.y1); } finally { ydMapPaint = null; WC.on = walls; WC.forceSnap = snap; }
      // Figures keep a readable size on a small map and would hide the gradient, so it shines through them once more.
      if (glow) { ctx.save(); floorT(0); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = clamp(1.05 - T / 45,.2,.62); ctx.drawImage(glow.canvas,0,0,D.WW * T,D.WH * T); ctx.restore(); }
    });
  }
  // A plate is a picture of a part of the dungeon: box in cells of the screen [left, top, right, bottom], s pixels a cell.
  function ydRaidPlate(raid,layer,box,s,k) {
    const c = document.createElement('canvas'), w = Math.ceil((box[2] - box[0]) * s), h = Math.ceil((box[3] - box[1]) * s), plate = {c, layer, box, s, ox:box[0] * s, oy:box[1] * s};
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    ydRaidScene(raid,{g:c.getContext('2d'), w, h, k, cam:{s, ox:plate.ox, oy:plate.oy}},layer);
    return plate;
  }
  // The closer plate comes in tiles, the middle of the view first, one at a time, so that a finger never waits for all of it.
  function ydRaidTiles(layer,box,s,k,tile,mid) {
    const c = document.createElement('canvas'), at = v => Math.round(v * s * k) / k, ox = at(box[0]), oy = at(box[1]), w = Math.ceil(box[2] * s - ox), h = Math.ceil(box[3] * s - oy), todo = [];
    c.width = w * k; c.height = h * k;
    for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) todo.push([x,y,Math.min(tile,w - x),Math.min(tile,h - y)]);
    const far = ([x,y,w,h]) => Math.hypot(ox + x + w / 2 - mid[0] * s,oy + y + h / 2 - mid[1] * s);
    return {c, layer, box, s, k, ox, oy, todo:todo.sort((a,b) => far(a) - far(b))};
  }
  function ydRaidTile(raid,plate) {
    const [x,y,w,h] = plate.todo.shift(), {s,k} = plate, c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    ydRaidScene(raid,{g:c.getContext('2d'), w, h, k, cam:{s, ox:plate.ox + x, oy:plate.oy + y}},plate.layer);
    plate.c.getContext('2d').drawImage(c,Math.round(x * k),Math.round(y * k));
  }
  // One frame of the map: the plates at the place of the camera, then what belongs to the heroes, always sharp.
  function ydRaidPicture(raid,view,m,plates) {
    ydRaidWith(raid,view,D => {
      const T = cam.s;
      ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle = '#07070c'; ctx.fillRect(0,0,cw,ch);
      for (const p of plates) if (p) {
        const q = T / p.s, near = Math.abs(q - 1) < .002, dx = p.ox * q - cam.ox, dy = p.oy * q - cam.oy, at = near ? v => Math.round(v * DPR) / DPR : v => v;
        ctx.imageSmoothingEnabled = !near; ctx.drawImage(p.c,at(dx),at(dy),p.c.width / DPR * q,p.c.height / DPR * q);
      }
      ctx.imageSmoothingEnabled = true;
      ydRaidPicked(raid,D,T,m); screenT();
      ydRaidWays(raid,D,T,m); ydRaidCarry(raid,D,T,m); ydRaidSigns(raid,D,T,m);
    });
  }
  function ydRaidPicked(raid,D,T,m) {
    if (m.room == null || !raid.rooms[m.room]) return;
    ctx.save(); floorT(0);
    const r = raid.rooms[m.room], has = new Set(), tiles = [];
    if (r[0]) for (let j = 0; j < r[1].length; j += 2) tiles.push([r[1][j] + D.dx,r[1][j+1]]);
    else for (let y = r[1][1]; y <= r[1][3]; y++) for (let x = r[1][0] + D.dx; x <= r[1][2] + D.dx; x++) if (D.fl.tiles[y * D.WW + x] === FLOOR) tiles.push([x,y]);
    tiles.forEach(t => has.add(t.join()));
    ctx.fillStyle = 'rgba(255,230,166,.16)'; for (const [x,y] of tiles) ctx.fillRect(x * T,y * T,T + .5,T + .5);
    ctx.strokeStyle = '#ffe6a6'; ctx.lineWidth = Math.max(2,T * .11); ctx.beginPath();
    for (const [x,y] of tiles) for (const [dx,dy,a,b,c,d] of [[-1,0,.06,0,.06,1],[1,0,.94,0,.94,1],[0,-1,0,.06,1,.06],[0,1,0,.94,1,.94]]) if (!has.has([x + dx,y + dy].join())) { ctx.moveTo((x + a) * T,(y + b) * T); ctx.lineTo((x + c) * T,(y + d) * T); }
    ctx.stroke();
    ctx.restore();
  }
  // The way of every hero: dots of the class colour, each hero a little aside, always over the walls.
  function ydRaidWays(raid,D,T,m) {
    if (m.ways === false) return;
    const r = Math.max(1.5,T * .085), count = raid.heroes.length;
    raid.heroes.forEach((h,i) => {
      if (m.off?.includes(i)) return;
      const way = h[6], side = (i - (count - 1) / 2) * .13, dots = [];
      for (let j = 0; j + 3 < way.length; j += 2) {
        const a = W2S(way[j] + D.dx + .5 + side,way[j+1] + .5 + side,.04), b = W2S(way[j+2] + D.dx + .5 + side,way[j+3] + .5 + side,.04), n = Math.max(1,Math.round(Math.hypot(b[0] - a[0],b[1] - a[1]) / (r * 4.2)));
        for (let q = 0; q < n; q++) dots.push([a[0] + (b[0] - a[0]) * q / n,a[1] + (b[1] - a[1]) * q / n]);
      }
      for (const [grow,colour] of [[1.1,'#0b0a10'],[0,HEROES[h[2]].color]]) { ctx.fillStyle = colour; ctx.beginPath(); for (const [x,y] of dots) { ctx.moveTo(x + r + grow,y); ctx.arc(x,y,r + grow,0,7); } ctx.fill(); }
    });
  }
  // The way of the stolen Gloomheart: larger red dots over the ways of the heroes.
  // Each theft has its own way, in the order of the thefts, so it hides together with its thief.
  function ydRaidCarry(raid,D,T,m) {
    const r = Math.max(2.2,T * .13), dots = [], thieves = ydRaidThieves(raid);
    for (const [n,way] of (raid.carry || []).entries()) {
      if (m.off?.includes(thieves[n])) continue;
      let left = 0;
      for (let j = 0; j + 3 < way.length; j += 2) {
        const a = W2S(way[j] + D.dx + .5,way[j+1] + .5,.04), b = W2S(way[j+2] + D.dx + .5,way[j+3] + .5,.04), len = Math.hypot(b[0] - a[0],b[1] - a[1]), gap = r * 3.4;
        for (; left <= len && len; left += gap) dots.push([a[0] + (b[0] - a[0]) * left / len,a[1] + (b[1] - a[1]) * left / len]);
        left -= len;
      }
    }
    // A light ring keeps the dots apart from a red layer.
    for (const [grow,colour] of [[2.6,'#0b0a10'],[1.4,'#fff2dc'],[0,'#e0163c']]) { ctx.fillStyle = colour; ctx.beginPath(); for (const [x,y] of dots) { ctx.moveTo(x + r + grow,y); ctx.arc(x,y,r + grow,0,7); } ctx.fill(); }
  }
  const ydRaidThieves = raid => raid.ev.filter(e => e[0] === 'c').map(e => e[1]);
  const YD_RAID_SIGNS = {
    d:[['.#####.','#######','#..#..#','#..#..#','###.###','.#####.','.#.#.#.'],'#fff2dc',L('śmierć','death')],
    f:[['...#...','....#..','.....#.','######.','.....#.','....#..','...#...'],'#cdb8ff',L('ucieczka','flight')],
    s:[['...#...','...#...','.#####.','..###..','.##.##.','.#...#.','.......'],'#ffcf6b',L('zdolność bossa','boss ability')],
    // Every theft begins at the heart itself, so the map shows where it ended: carried out, dropped on the way or won back.
    w:[['.##.##.','#######','#######','#######','.#####.','..###..','...#...'],'#ff6b5e',L('wyniesiony Gloomheart','Gloomheart carried out')],
    g:[['.##.##.','###.###','##.####','###.###','.##.##.','..###..','...#...'],'#ffb35c',L('upuszczony Gloomheart','Gloomheart dropped')],
    b:[['.##.##.','#######','#######','#######','.#####.','..###..','...#...'],'#7fe0a0',L('odzyskany Gloomheart','Gloomheart back')]
  };
  function ydRaidSign(g,code,x,y,s) {
    const [rows,colour] = YD_RAID_SIGNS[code], left = Math.round(x - 3.5 * s), top = Math.round(y - 3.5 * s);
    for (const [dx,dy,col] of [[-1,0,'#0b0a10'],[1,0,'#0b0a10'],[0,-1,'#0b0a10'],[0,1,'#0b0a10'],[0,0,colour]]) {
      g.fillStyle = col;
      rows.forEach((row,j) => [...row].forEach((v,i) => { if (v === '#') g.fillRect(left + (i + dx) * s,top + (j + dy) * s,s,s); }));
    }
  }
  function ydRaidSigns(raid,D,T,m) {
    const s = Math.max(1.5,Math.round(T * .1)), spots = [];
    // Signs closer than a tile share one spot: each kind once, with a number, in a small block over the place.
    for (const [code,hero,x,y] of raid.ev) if (YD_RAID_SIGNS[code] && !m.off?.includes(hero)) {
      let spot = spots.find(o => Math.hypot(o.x - x,o.y - y) < 1);
      if (!spot) spots.push(spot = {x, y, codes:new Map()});
      spot.codes.set(code,(spot.codes.get(code) || 0) + 1);
    }
    for (const {x,y,codes} of spots) {
      const p = W2S(x + D.dx + .5,y + .5,.55), list = [...codes], wide = list.length === 4 ? 2 : 3;
      list.forEach(([code,n],i) => {
        const row = Math.floor(i / wide), inRow = Math.min(wide,list.length - row * wide), px = p[0] + (i % wide - (inRow - 1) / 2) * s * 10, py = p[1] + (row - (Math.ceil(list.length / wide) - 1) / 2) * s * 10;
        ydRaidSign(ctx,code,px,py,s);
        if (n > 1) { ctx.font = '700 ' + Math.max(11,Math.round(s * 5.5)) + 'px "Alegreya Sans",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#0b0a10'; ctx.fillStyle = '#fff'; ctx.strokeText(n,px + s * 4,py + s * 3.5); ctx.fillText(n,px + s * 4,py + s * 3.5); }
      });
    }
  }

  const ydRaidMaps = waves => (waves || []).filter(w => w.raid?.v === 2 || w.raid?.v === 3);
  // m: {waves, wave, back(), title, next:{label,go}}
  function ydOpenRaidMap(waves, wave, back, extra={}) {
    const list = ydRaidMaps(waves);
    if (!list.length) return false;
    openModal({type:'raidmap', waves:list, wave:list.some(w => w.wave === wave) ? wave : list.at(-1).wave, back, ...extra});
    return true;
  }
  function renderRaidMap(card, m) {
    card.classList.add('rm-root'); card.dataset.page = 'raidmap';
    const page = el('section','rm'), head = el('header','rm-head'), title = el('div'), field = el('div','rm-field'), canvas = el('canvas'), info = el('aside','rm-info');
    const side = el('div','rm-side'), views = el('nav','rm-views'), legend = el('div','rm-legend'), party = el('div','rm-party'), foot = el('footer','rm-foot'), when = el('span');
    title.append(when,el('h2','',L('Mapa najazdu','Raid map'))); head.append(title);
    const at = () => m.waves.findIndex(w => w.wave === m.wave), raid = () => m.waves[at()].raid;
    const step = (id,text,label,by) => { const b = ydButton(head, id, text, () => { m.wave = m.waves[at() + by].wave; m.room = null; m.off = []; draw(); }, 'rm-step'); b.setAttribute('aria-label',label); return b; };
    const before = step('rm-prev','‹',L('Wcześniejsza fala','Earlier wave'),-1), after = step('rm-next','›',L('Późniejsza fala','Later wave'),1);
    if (m.waves.length < 2) before.hidden = after.hidden = true;
    m.view = YD_RAID_LAYERS[m.view] ? m.view : 'pain'; m.room ??= null; m.off ||= [];
    views.setAttribute('aria-label',L('Co pokazuje mapa','What the map shows')); party.setAttribute('aria-label',L('Bohaterowie na mapie','Heroes on the map'));
    canvas.tabIndex = 0; canvas.setAttribute('role','img'); info.hidden = true;
    field.append(canvas,info); side.append(views,legend,party); page.append(head,field,side,foot); card.append(page); ydScroller(side);
    ydButton(foot,'rm-back',m.next ? L('Podsumowanie','Summary') : L('Wróć','Back'),m.back,'yd-back');
    if (m.next) { const b = ydButton(foot,'rm-go',m.next.label,m.next.go); b.classList.add('rm-next-step'); }
    const view = {g:canvas.getContext('2d'), w:0, h:0, k:1, cam:null};
    let queued = 0, rest = 0, whole = null, sharp = null, range = null, seen = null;
    const limits = () => range ||= ydRaidWith(raid(),{...view, cam:{}},() => { const fit = Math.min(cw / viewW(),ch / viewH()); return [fit,Math.max(fit * 1.2,60 * UIZ)]; });
    function clampEye() {
      const [low,high] = limits(), c = view.cam; c.s = clamp(c.s,low,high);
      ydRaidWith(raid(),view,() => { clampCam(false); c.ox = cam.ox; c.oy = cam.oy; });
    }
    // Fit what is dug, not the whole grid.
    function fitEye() {
      whole = sharp = range = null; seen = raid();
      view.cam = ydRaidWith(raid(),{...view, cam:{s:1, ox:0, oy:0}},D => {
        const P = D.fl.rooms.flatMap(R => (R.tiles || []).flatMap(([x,y]) => [W2S(x,y,2),W2S(x + 1,y + 1,-.9),W2S(x + 1,y,.5),W2S(x,y + 1,.5)])), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
        const a = Math.min(...xs) - .6, b = Math.max(...xs) + .6, c = Math.min(...ys) - .9, d = Math.max(...ys) + .6, s = Math.min(cw / (b - a),ch / (d - c),60 * UIZ);
        view.box = [a - .6,c - .6,b + .6,d + .6]; view.fit = s;
        return {s, ox:(a + b) / 2 * s - cw / 2, oy:(c + d) / 2 * s - ch / 2};
      });
    }
    function paint() {
      queued = 0;
      if (!card.contains(canvas) || !view.w) return;
      const look = ydRaidLook(raid(),m.view,m.off);
      if (whole?.layer !== look) { whole = ydRaidPlate(raid(),look,view.box,view.fit,view.k); if (sharp?.layer !== look) sharp = null; }
      ydRaidPicture(raid(),view,m,[whole,sharp]);
    }
    // While a finger moves the map only the plates slide. Once it rests, a closer look gets a plate of its own.
    function ask() { queued ||= requestAnimationFrame(paint); clearTimeout(rest); rest = setTimeout(sharpen,170); }
    function sharpen() {
      if (!card.contains(canvas) || !view.w || !view.cam) return;
      if (fingers.size) { rest = setTimeout(sharpen,170); return; }
      const {s,ox,oy} = view.cam, look = ydRaidLook(raid(),m.view,m.off), B = view.box, now = [ox / s,oy / s,(ox + view.w) / s,(oy + view.h) / s];
      if (s < view.fit * 1.08) { sharp = null; return; }
      const cut = b => [Math.max(b[0],B[0]),Math.max(b[1],B[1]),Math.min(b[2],B[2]),Math.min(b[3],B[3])], need = cut(now), near = sharp && sharp.layer === look && Math.abs(s / sharp.s - 1) < .002;
      if (need[0] >= need[2] || need[1] >= need[3]) return;
      const all = (B[2] - B[0]) * (B[3] - B[1]) * (s * view.k) ** 2 <= 4e6, w = (now[2] - now[0]) * .4, h = (now[3] - now[1]) * .4;
      if (!near || !need.every((v,i) => i < 2 ? v >= sharp.box[i] - .01 : v <= sharp.box[i] + .01))
        sharp = ydRaidTiles(look,all ? B : cut([now[0] - w,now[1] - h,now[2] + w,now[3] + h]),s,view.k,Math.max(240,Math.round(view.w / 3)),[(now[0] + now[2]) / 2,(now[1] + now[3]) / 2]);
      if (!sharp.todo.length) return;
      ydRaidTile(raid(),sharp);
      queued ||= requestAnimationFrame(paint); rest = setTimeout(sharpen,sharp.todo.length ? 40 : 170);
    }
    function size() {
      const box = field.getBoundingClientRect(), k = Math.min(2,devicePixelRatio || 1), w = Math.round(field.clientWidth), h = Math.round(field.clientHeight);
      if (!box.width || !box.height || w === view.w && h === view.h && k === view.k) return;
      view.w = w; view.h = h; view.k = k; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); fitEye(); ask();
    }
    const fact = (name,value) => { const d = el('div'); d.append(el('b','',value),el('span','',name)); return d; };
    function describe() {
      const R = raid(), i = m.room, r = R.rooms[i]; info.hidden = !r; info.replaceChildren(); if (!r) return;
      const [wounds,fear,essence] = ydRaidRoomSums(R,i,m.off), top = el('div','rm-top'), row = el('div','rm-facts'), sources = new Map();
      top.append(el('h3','',ydRaidRoomName(R,i) + ' ×' + fmt2(r[2] / 100))); ydButton(top,'rm-shut','✕',() => { m.room = null; draw(); }).setAttribute('aria-label',L('Zamknij','Close'));
      const seconds=R.heat.t?ydRaidInRoom38(R,i,'time',m.off):r[7];
      row.append(fact(L('Rany','Wounds'),ydRaidValue38('pain',wounds)),fact(L('Strach','Fear'),ydRaidValue38('fear',fear)),
        fact(L('Esencja','Essence'),fmtE(essence)),fact(R.heat.t?L('Czas łączny','Total time'):L('Czas','Time'),seconds+' s'));
      info.append(top);
      if(!['pain','fear','essence','time'].includes(m.view)){
        const active=YD_RAID_LAYERS[m.view],v=ydRaidInRoom38(R,i,m.view,m.off);
        const slice=el('div','rm-slice',active.name+' · '+ydRaidValue38(m.view,v));
        slice.style.color='rgb('+active.tone.join()+')';info.append(slice);
      }
      info.append(row);
      for (const [room,id,hero,dmg,fear] of R.by) if (room === i && !m.off.includes(hero)) { const s = sources.get(id) || [0,0]; s[0] += dmg; s[1] += fear; sources.set(id,s); }
      for (const [id,[dmg,fear]] of [...sources].sort((a,b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).slice(0,3)) {
        const one = el('div','rm-line'); one.append(el('span','',ydRaidSource(id)));
        const sum = el('b'); if (dmg) sum.append(el('i','rm-pain',dmg)); if (fear) sum.append(el('i','rm-fear',fear)); one.append(sum); info.append(one);
      }
      const idle = R.items.filter(it => it[6] === i && !it[4] && !it[5] && ACTIVE[it[0]]);
      if (idle.length) info.append(el('p','',L('Nie zadziałało: ','Never triggered: ') + [...new Set(idle.map(it => ITEMS[it[0]].name))].join(', ') + '.'));
    }
    function draw() {
      const i = at(), w = m.waves[i], R = w.raid, sum = (id,off) => [...ydRaidSum(R,id,off).values()].reduce((a,b) => a + b,0);
      when.textContent = (m.title ? m.title + ' · ' : '') + L('Fala ','Wave ') + w.wave + ' · ' + mmss(w.time);
      before.disabled = i <= 0; after.disabled = i >= m.waves.length - 1;
      const have = Object.keys(YD_RAID_LAYERS).filter(id => id === 'pain' || ydRaidShares(R,id).some(([,list])=>list.length)); if (!have.includes(m.view)) m.view = 'pain';
      const V = YD_RAID_LAYERS[m.view], focus = document.activeElement?.id; views.replaceChildren(); party.replaceChildren(); legend.replaceChildren();
      for(const [name,ids] of ydRaidGroups38){
        const layers=ids.filter(id=>have.includes(id));
        if(!layers.length)continue;
        const group=el('div','rm-group');
        group.setAttribute('role','group');group.setAttribute('aria-label',name);
        group.append(el('span','rm-group-name',name));views.append(group);
        for(const id of layers){
          const layer=YD_RAID_LAYERS[id],b=ydButton(group,'rm-'+id,layer.name,()=>{m.view=id;draw()});
          b.style.setProperty('--tone',layer.tone.join());b.setAttribute('aria-pressed',String(m.view===id));
        }
      }
      const bar = el('i','rm-bar'); bar.style.setProperty('--tone',V.tone.join());
      legend.append(el('span','',L('mało','little')),bar,el('span','',L('dużo','much')),el('b','',(m.view === 'time' ? L('Łączny czas: ','Total time: ') : L('Razem: ','Total: ')) + ydRaidValue38(m.view,sum(m.view,m.off))));
      const controls = el('div','rm-controls');
      party.append(controls);
      const ways = ydButton(controls,'rm-ways',L('Trasy','Routes'),() => { m.ways = m.ways === false; draw(); }); ways.setAttribute('aria-pressed',String(m.ways !== false));
      R.heroes.forEach((h,j) => {
        const b = ydButton(controls,'rm-hero-' + j,h[0],() => { m.off = m.off.includes(j) ? m.off.filter(x => x !== j) : [...m.off,j]; draw(); }); b.classList.add('rm-hero'); b.style.setProperty('--hero',HEROES[h[2]].color);
        b.setAttribute('aria-pressed',String(!m.off.includes(j))); const role=HEROES[h[2]].name[h[1]]+' '+h[3]+(h[4]?' · Boss':'');
        b.append(el('small','',role),el('span','rm-fate',ydRaidEnd[h[5]][h[1]]));
      });
      const k = Math.max(1,Math.round(devicePixelRatio || 1));
      for (const code of new Set(R.ev.map(e => e[0]))) if (YD_RAID_SIGNS[code]) {
        const s = el('span','rm-sign' + (R.ev.every(e => e[0] !== code || m.off.includes(e[1])) ? ' off' : '')), c = el('canvas'); c.width = c.height = 18 * k; ydRaidSign(c.getContext('2d'),code,9 * k,9 * k,2 * k); c.setAttribute('aria-hidden','true'); s.append(c,YD_RAID_SIGNS[code][2]); party.append(s);
      }
      if (R.carry?.some(way => way.length > 4)) { const by = ydRaidThieves(R), s = el('span','rm-sign rm-carry' + (R.carry.every((way,n) => m.off.includes(by[n])) ? ' off' : '')); s.append(el('i'),L('droga Gloomhearta','way of the Gloomheart')); party.append(s); }
      canvas.setAttribute('aria-label',L('Loch po fali ','The dungeon after wave ') + w.wave + '. ' + V.name);
      if (focus) document.getElementById(focus)?.focus({preventScroll:true});
      describe(); size(); if (view.w && seen !== R) fitEye(); ask();
    }
    // Drag, pinch and wheel, as on the usual map. A tap picks a room.
    const fingers = new Map(); let moved = 0;
    const spot = e => { const b = canvas.getBoundingClientRect(), z = b.width / view.w || 1; return [(e.clientX - b.left) / z,(e.clientY - b.top) / z]; };
    function zoomAt(p,k) { const c = view.cam, old = c.s, [low,high] = limits(), s = clamp(old * k,low,high); c.ox = (c.ox + p[0]) * s / old - p[0]; c.oy = (c.oy + p[1]) * s / old - p[1]; c.s = s; clampEye(); ask(); }
    canvas.addEventListener('pointerdown',e => { try { canvas.setPointerCapture(e.pointerId); } catch {} if (!fingers.size) moved = 0; fingers.set(e.pointerId,spot(e)); });
    canvas.addEventListener('pointermove',e => {
      const old = fingers.get(e.pointerId); if (!old || !view.cam) return;
      const now = spot(e), other = [...fingers].find(([id]) => id !== e.pointerId)?.[1]; moved += Math.hypot(now[0] - old[0],now[1] - old[1]);
      if (other) zoomAt([(now[0] + other[0]) / 2,(now[1] + other[1]) / 2],Math.hypot(now[0] - other[0],now[1] - other[1]) / Math.max(1,Math.hypot(old[0] - other[0],old[1] - other[1])));
      if (moved > 6) { view.cam.ox -= (now[0] - old[0]) / fingers.size; view.cam.oy -= (now[1] - old[1]) / fingers.size; clampEye(); ask(); }
      fingers.set(e.pointerId,now);
    });
    const lift = e => {
      const p = fingers.get(e.pointerId); fingers.delete(e.pointerId);
      if (!p || fingers.size || moved > 6 || e.type === 'pointercancel') return;
      const hit = ydRaidWith(raid(),view,D => { const q = fromView((p[0] + cam.ox) / cam.s,(p[1] + cam.oy) / cam.s), x = Math.floor(q.x) - D.dx, y = Math.floor(q.y);
        const inside = (r,pad) => r[0] ? r[1].some((v,j) => !(j % 2) && Math.abs(v - x) <= pad && Math.abs(r[1][j+1] - y) <= pad) : x >= r[1][0] - pad && x <= r[1][2] + pad && y >= r[1][1] - pad && y <= r[1][3] + pad;
        const at = raid().rooms.findIndex(r => inside(r,0)); return at >= 0 ? at : raid().rooms.findIndex(r => inside(r,1)); });
      m.room = hit < 0 || hit === m.room ? null : hit; draw();
    };
    canvas.addEventListener('pointerup',lift); canvas.addEventListener('pointercancel',lift);
    canvas.addEventListener('wheel',e => { e.preventDefault(); if (view.cam) zoomAt(spot(e),Math.exp(-e.deltaY * .0015)); },{passive:false});
    canvas.addEventListener('keydown',e => {
      const by = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key], n = raid().rooms.length;
      if ((e.key === '+' || e.key === '-') && view.cam) { e.preventDefault(); return zoomAt([view.w / 2,view.h / 2],e.key === '+' ? 1.25 : .8); }
      if (!by) return;
      e.preventDefault(); m.room = ((m.room ?? (by > 0 ? -1 : 0)) + by + n) % n; draw();
    });
    new ResizeObserver((_,o) => { if (!card.contains(canvas)) o.disconnect(); else size(); }).observe(field);
    $('#overlay').hidden = false;
    draw();
  }
