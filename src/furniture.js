  /* 0.36.1 (Dawid: heroes and monsters walked through the furniture): what stands on the floor has a footprint, and whoever
     walks goes round it. Three rules keep every way open:
     - the small things stand in the corner of their tile, by the wall if there is one, so there is room to pass;
     - a figure is led round a footprint inside its tile (ydAround), never into a wall;
     - a big thing in the middle of a clear space (a campfire, a cauldron) takes up its tile, but only while all eight tiles
       round it are free, so it can cut nothing off. Other big ones only make their tile a dearer way (bfs).
     What lies flat (straw, sticks, a rug) is stepped over. Furniture still yields to anything the player puts on its tile. */
  const YD_FOOT = {   // radius on the floor, in tiles
    campfire: .38, cauldron: .38, gcauldron: .36, labtable: .4, gmound: .42, gd_table: .42, brazier: .3, target: .3, rack: .3, anvil: .28,
    shroom: .18, rocks: .22, totem: .13, eggs: .22, cocoon: .22, bones: .24, boulder: .28, candlesB: .16, candlesW: .16, chair: .25, urn: .17,
    stalag: .22, skullpile: .26, bonestack: .22, shield: .2, arrowsUp: .12, bucketW: .18, ingots: .2, bucket: .18, crateS: .24, barrelS: .22,
    bottles: .16, books: .18, sack: .24, post: .1, bust: .22, vase: .2, candelabra: .16, blocks: .22, ball: .14, teddy: .18, drum: .18, top: .12,
    flasks: .18, headstone: .22, gcross: .15, rbrazier: .22, brimstone: .18, horns: .18,
    rx_snag: .16, rx_reeds: .16, rx_stump: .22, rx_toad: .16, rx_stalag: .22, rx_gcrystal: .22, rx_tomb: .24, rx_candlesV: .16, rx_candlesH: .16,
    rx_urn: .18, rx_coins: .22, rx_chest: .24, rx_bars: .22, rx_bedroll: .22, rx_jug: .16, rx_cog: .24, rx_pipe: .2, rx_lever: .16, rx_bale: .24,
    rx_snuffed: .16, rx_bell: .2, rx_shard: .2, rx_iceblock: .24, rx_drift: .24, gd_bell: .2, gd_brazier: .22, gd_halberds: .24,
    ob_book: .18, ob_mirror: .22, ob_poppies: .16, ht_bowl: .22, ht_rock: .22, ht_well: .3, dk_lantern: .16, dk_lump: .22, dk_thorn: .2,
    dr_lamp: .14, dr_vane: .16
  };
  const YD_DEPTH = { bed: .6, desk: .5, workbench: .5, altar: .5, labdesk: .5, broken: .46 };   // the pieces along a wall: how far they stand out
  // placed on purpose: these keep their spot
  const YD_FIXED = { campfire: 1, cauldron: 1, gcauldron: 1, gmound: 1, gd_table: 1, brazier: 1, target: 1, post: 1, rx_drift: 1 };
  const YD_BODY = .2, YD_EASE = .1, YD_DETOUR = 3;
  const ydFootOf = p => (YD_FOOT[p.t] || 0) * (p.s || 1);
  // a small thing goes to the corner of its tile (the office draws rooms with no dungeon, so only the room itself is asked)
  function ydTuck(R, list) {
    const own = new Set(R.tiles.map(q => q[0] + ',' + q[1]));
    for (const p of list) {
      const r = ydFootOf(p); if (!r || YD_FIXED[p.t]) continue;
      const tx = Math.floor(p.x), ty = Math.floor(p.y), base = clamp(.48 - r, .2, .3);
      const to = (o, lo, hi) => { const s = lo !== hi ? (lo ? 1 : -1) : o < 0 ? -1 : 1; return .5 + s * Math.min(.32, base + .1 * Math.abs(o)); };
      p.x = tx + to(p.x - tx - .5, own.has((tx - 1) + ',' + ty), own.has((tx + 1) + ',' + ty));
      p.y = ty + to(p.y - ty - .5, own.has(tx + ',' + (ty - 1)), own.has(tx + ',' + (ty + 1)));
    }
    return list;
  }
  const YDF = { tiles: null, sig: '', near: [], dear: null, mid: null };
  function ydField() {
    const A = ydArchitecture;
    if (A.tiles !== fl.tiles) { wallSetup(); ydPlan(); }
    if (YDF.tiles === fl.tiles && YDF.sig === A.sig) return YDF;
    const N = WW * WH, F = Object.assign(YDF, { tiles: fl.tiles, sig: A.sig, near: new Array(N), dear: new Uint8Array(N), mid: new Uint8Array(N) });
    const put = (f, x0, y0, x1, y1) => { for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(WH - 1, Math.floor(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(WW - 1, Math.floor(x1)); x++) (F.near[y * WW + x] ||= []).push(f); };
    for (const a of A.rooms) {
      const list = a.R.rk ? a.shapes.filter(p => !A.occupied.has(key(Math.floor(p.x), Math.floor(p.y)))) : a.props;
      for (const p of new Set(list.concat(a.fxShapes || []))) {
        const r = ydFootOf(p); if (!r) continue;
        const tx = Math.floor(p.x), ty = Math.floor(p.y), i = ty * WW + tx, f = { tx, ty, x: p.x, y: p.y, R: r + YD_BODY };
        const d = Math.hypot(p.x - tx - .5, p.y - ty - .5);
        if (d < .25 && r >= .26) F.mid[i] = 1;
        if (f.R - d > .17) F.dear[i] = 1;
        // nobody may walk straight at its middle: he would have to jump from one side to the other
        const off = v => { const o = v - Math.floor(v) - .5; return Math.abs(o) < .12 ? (o < 0 ? -.12 : .12) - o : 0; };
        const ox = off(p.x), oy = off(p.y); f.x += ox; f.y += oy; f.R += Math.max(Math.abs(ox), Math.abs(oy));
        const w = f.R + YD_EASE; put(f, f.x - w, f.y - w, f.x + w, f.y + w);
      }
    }
    for (const p of A.faces.values()) {
      const dep = YD_DEPTH[p.role]; if (!dep) continue;
      const S = p.face === 'S', tx = p.x + (S ? 0 : 1), ty = p.y + (S ? 1 : 0);
      F.dear[ty * WW + tx] = 1;
      put({ tx, ty, wall: p, S, D: dep + YD_BODY }, tx - (S ? .5 : 0), ty - (S ? 0 : .5), tx + (S ? 1.5 : .99), ty + (S ? .99 : 1.5));
    }
    return F;
  }
  const YD_EIGHT = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
  // the thing in the middle of a clear space: its tile is taken
  function ydTaken(x, y) {
    if (!ydField().mid[y * WW + x] || !ydPropFree(x, y)) return false;
    const r = roomOf(x, y);
    return YD_EIGHT.every(([a, b]) => roomOf(x + a, y + b) === r && ydOpen(x + a, y + b));
  }
  const ydOpen = (x, y) => tileAt(x, y) === FLOOR && !isHeart(x, y) && !fl.objects.has(key(x, y)) && !blockerAt(x, y) && !YDF.mid[y * WW + x];
  const ydDear = (x, y) => !!ydField().dear[y * WW + x] && ydPropFree(x, y);
  // where a figure on its way through (x, y) really goes; the same object back if nothing stands there
  function ydAround(p) {
    const tx = Math.floor(p.x), ty = Math.floor(p.y), L = tx >= 0 && ty >= 0 && tx < WW && ty < WH ? ydField().near[ty * WW + tx] : null;
    if (!L) return p;
    let x = p.x, y = p.y;
    for (let n = 0; n < 2; n++) for (const f of L) {
      if (n === 0) f.on = ydPropFree(f.tx, f.ty);
      if (!f.on) continue;
      if (f.wall) {
        const u = f.S ? x - f.tx : y - f.ty, e = f.S ? y - f.ty : x - f.tx, k = clamp(Math.min(u + .5, 1.5 - u) / .35, 0, 1) * clamp((e - .2) / .25, 0, 1);
        if (e >= f.D || k <= 0) continue;
        const to = e + (f.D - e) * k * k * (3 - 2 * k); if (f.S) y = f.ty + to; else x = f.tx + to;
        continue;
      }
      const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy) || .001; if (d >= f.R + YD_EASE) continue;
      const t = Math.max(0, d - f.R + YD_EASE) / (2 * YD_EASE), to = f.R + YD_EASE * t * t;
      x = f.x + dx / d * to; y = f.y + dy / d * to;
    }
    if (x === p.x && y === p.y) return p;
    const shut = (a, b) => tileAt(a, b) !== DOOR && !passable(a, b), m = YD_BODY;
    if (x < tx + m && shut(tx - 1, ty)) x = Math.min(p.x, tx + m); else if (x > tx + 1 - m && shut(tx + 1, ty)) x = Math.max(p.x, tx + 1 - m);
    if (y < ty + m && shut(tx, ty - 1)) y = Math.min(p.y, ty + m); else if (y > ty + 1 - m && shut(tx, ty + 1)) y = Math.max(p.y, ty + 1 - m);
    return { x, y };
  }
  // the same, but never at a jump: the way round grows and shrinks at a walking pace (u keeps it from one tick to the next)
  const YD_SIDESTEP = 5;   // tiles a second
  function ydSmooth(u, p) {
    const q = ydAround(p), L = u.ydSide;
    if (q === p && !L) return p;
    const now = fl.time, dx = q.x - p.x, dy = q.y - p.y;
    if (!L || now < L.t || now - L.t > .4) { u.ydSide = { t: now, x: dx, y: dy, fx: dx, fy: dy }; return q; }
    if (now > L.t) { L.dt = now - L.t; L.t = now; L.fx = L.x; L.fy = L.y; }
    const ex = dx - L.fx, ey = dy - L.fy, e = Math.hypot(ex, ey), k = Math.min(1, YD_SIDESTEP * (L.dt || 0) / (e || 1));
    L.x = L.fx + ex * k; L.y = L.fy + ey * k;
    if (q === p && Math.abs(L.x) + Math.abs(L.y) < .001) { u.ydSide = null; return p; }
    return { x: p.x + L.x, y: p.y + L.y };
  }
