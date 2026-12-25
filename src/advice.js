  // Advice after a run (0.37.0): which tips fit, which two are shown, what to place or research. The words are in advice_text.js.
  // The conditions of a wave are checked when it is settled, while the whole raid is still in memory. The wave keeps only the
  // numbers: w.tips = [[id, params], ...]. Names travel as ids ('spikes', '#mech', '%rusty') or as '@Wojtek' for a person.
  const YD_HOLD = ['snare','web','gate','cage','knobless','jelly','spider','trapdoor','frostbreath','pushfloor'];
  const YD_SPOOK = ['portrait','bones','creak','eyes','ghost','musicbox','mirror','falsedoor','weepdoll','coffin','bell','shade','mara'];
  const YD_STATUSES = ['fire','flood','miasma','oilslick','web','bolt','frostbreath','tar','jelly'];
  // Weight, and what helps: the first thing on the list the player owns and has not placed, else the nearest project.
  const YD_TIPS = {
    A1:[9], A2:[8], A3:[6], A4:[7], A5:[7], A6:[7], A7:[6,['secret']], A8:[8], A9:[6,['fortify']], A10:[5], A11:[5], A12:[5], A13:[5],
    B1:[5,YD_HOLD], B2:[6,['web','snare','cage','gate']], B3:[5], B4:[6,['mara','r_haven']], B5:[7], B6:[5], B7:[6], B8:[5],
    C1:[6,YD_SPOOK], C2:[7,YD_SPOOK], C3:[7,['mirror']], C4:[5,['r_dark']], C5:[5,['howl']], C6:[5], C7:[4,['creak','bones','ghost']], C8:[6,['bell','mourner']],
    C9:[5,['eyes','shade']], C10:[4], C11:[4,['hound']], C12:[4,['veil','r_oblivion']],
    D1:[8,['gate','trapdoor','r_fog']], D2:[9,['snare','cage']], D3:[10], D4:[9,['returngate','tracker']], D5:[9], D6:[7], D7:[9,['archer']], D8:[7,['goblin']],
    D9:[8], D10:[8], D11:[7,['bellkeeper','alarmplate']], D12:[5], D13:[6],
    E1:[8], E2:[9], E3:[8], E4:[6], E5:[5], E6:[4,['r_vault']], E7:[6], E8:[7], E9:[6,['falseidol']], E10:[5], E11:[6],
    F1:[6,['loot','loot2','lpotion']], F2:[7,['loot']], F3:[5], F4:[4], F5:[5,['lcursed','loot']], F6:[5], F7:[5], F8:[4,['bait','mimic']], F9:[4,['r_vault']],
    G1:[7,['decoy']], G2:[6], G3:[5,['rune']], G4:[5,YD_HOLD], G5:[6], G6:[7], G7:[4], G8:[6], G9:[7], G10:[5], G11:[5], G12:[5,['web','snare']], G13:[4], G14:[5,YD_HOLD], G15:[4],
    H1:[6,['archer','skeleton','ogre']], H2:[6,['shaman','ogre']], H3:[4], H4:[5], H5:[4], H6:[5,['warlord']], H7:[5], H8:[4], H9:[6], H10:[4,['jailer']], H11:[5,['brokenbanner']], H12:[4], H13:[4,['lich','shaman']],
    I1:[5,['fire','flood','miasma']], I2:[4,['oilslick']], I3:[6,['fire']], I4:[6,['flood','r_swamp']], I5:[5,['frostbreath','bolt']], I6:[6], I7:[5,['stalealembic']], I8:[6], I9:[4], I10:[3], I11:[5], I12:[6],
    J1:[6,['altar']], J2:[4,['acid']], J3:[4,['shackles']], J4:[5,['falsetracks']], J5:[4,['imp']], J6:[5], J7:[5,['trapdoor','gate','r_fog']], J8:[4,['r_hush']], J9:[5], J10:[7], J11:[4], J12:[6,['shade','eyes']],
    K1:[6,['fire','miasma','flood']], K2:[6,YD_HOLD], K3:[6], K4:[7,['decoy']], K5:[6,['web','r_swamp']], K6:[6], K7:[6,['loot']], K8:[6], K9:[6], K10:[6], K11:[8], K12:[7], K13:[7],
    K14:[6], K15:[6,YD_HOLD], K16:[6,['bolt','stormjar']], K17:[6], K18:[6], K19:[6], K20:[6], K21:[6], K22:[6], K23:[6], K24:[8], K25:[8], K26:[8], K27:[7],
    L1:[5], L2:[7], L3:[5], L4:[5], L5:[4], L6:[4], L7:[5], L9:[3],
    M1:[8,['web','snare','trapdoor','cage']], M2:[8,['portrait','creak','bones','ghost']], M3:[5,['fire','flood']], M4:[9,['snare','returngate','tracker']], M5:[9,['loot2','lpotion','heavychest','r_vault']],
    M6:[7], M7:[6], M9:[5], M10:[5], M11:[4], M12:[4], M13:[5], M14:[5], M15:[6]
  };
  const YD_CLASS_COUNTER = {warrior:['acid'], thief:['decoy'], priest:['altar'], mage:['rune'], bard:['howl','r_hush'], barbarian:['shackles'], paladin:['brokenbanner'], ranger:['falsetracks'], alchemist:['stalealembic'], cultist:['falseidol']};
  const YD_OMEN_TIP = {siege:'K1', elite:'K2', inquisition:'K3', sappers:'K4', haste:'K5', bloodmoon:'K6', goldrush:'K7', warfog:'K8', pilgrimage:'K9', fearnight:'K10',
    banquet:'K14', loudheart:'K15', storm:'K16', darkness:'K17', family:'K18', apprentices:'K19', inspection:'K20', hush:'K21', twoparties:'K22', debtday:'K23'};

  function ydShopSeen() {
    const seen = run.ydOffers ||= {};
    for (const id of run.shop?.ids || []) if (id === 'secondheart' || run.deck.includes(id) && fuses(UPG[id])) seen[id] = run.wave;
  }
  const ydWavePts = w => Object.entries(w.items || {}).filter(([id]) => ITEMS[id] && !TOOLS[id]).map(([id,b]) => [id, (b.pts || 0) + (b.passivePts || 0) + (b.fearPts || 0)]).sort((a,b) => b[1] - a[1]);
  const ydWaveLost = w => !!(w && (w.crystalLost || w.hunger?.starved || w.hunger?.ate || w.defeatCause));
  const ydWaveCause = w => w.defeatCause || (w.hunger?.starved || w.hunger?.ate ? 'hunger' : 'theft');

  // Everything that happened in one wave. Called from recordWave, with fl still whole.
  function ydWaveTips(w) {
    const raid = w.raid, log = fl.raid || ydRaidLog(), s = fl.stats, out = [], wave = run.wave;
    if (!raid || w.partial) return out;
    const tip = (id,ok,p={}) => { if (ok) out.push([id,p]); };
    const lost = !!w.crystalLost, starved = !!(fl.hunger?.starved || fl.hunger?.ate), need = fl.hunger?.need || 0;
    const live = [...fl.items.values()].filter(it => !it.temp && !it.dropped && ITEMS[it.type]);
    const active = live.filter(it => ACTIVE[it.type]), traps = active.filter(it => TRAPS[it.type]), mons = active.filter(it => MONSTERS[it.type]), loot = live.filter(it => LOOT_KIND[it.type]);
    const has = (...ids) => live.some(it => ids.includes(it.type));
    const roomIx = (x,y) => { const at = raid.rooms.findIndex(r => r[0] ? r[1].some((v,i) => !(i % 2) && v === x && r[1][i+1] === y) : x >= r[1][0] && x <= r[1][2] && y >= r[1][1] && y <= r[1][3]); return at; };
    const place = new Map(live.map(it => [it, ydRaidPlace(it)])), R = it => fl.rooms[place.get(it)];
    const sum = (list,k) => list.reduce((n,r) => n + r[k],0), heart = roomIx(...raid.heart), top = raid.rooms[heart]?.[2] || 240;
    const depth = i => i < 0 ? 0 : Math.max(0, (raid.rooms[i][2] - 100) / Math.max(1, top - 100));
    const inRoom = i => raid.items.filter(it => it[6] === i), activeIn = i => inRoom(i).filter(it => ACTIVE[it[0]]);
    const rooms = raid.rooms.map((r,i) => ({r,i})).filter(o => !o.r[0]), been = rooms.filter(o => o.r[7] > 0), H = h => log.heroes[h.id] || {};
    const deepest = Math.max(0, ...raid.rooms.map((r,i) => r[7] ? depth(i) : 0)), acts = raid.items.filter(it => ACTIVE[it[0]]);
    const heroes = fl.heroes, dead = heroes.filter(h => h.dead), away = heroes.filter(h => !h.dead), who = h => ({a:'@' + h.nm[0]});
    const deaths = raid.ev.filter(e => e[0] === 'd'), mean = (list,f) => list.length ? list.reduce((n,x) => n + f(x),0) / list.length : 0;
    const longest = Math.max(0, ...heroes.map(h => h.tormentTime || 0)), carrier = heroes.find(h => h.carriedOut);

    // A. where
    const early = deaths.filter(e => depth(roomIx(e[2],e[3])) < 1/3).length;
    tip('A1', top > 130 && early >= 2 && early * 2 >= deaths.length);
    tip('A2', wave > 1 && deepest < .5 && rooms.length > 3);
    const work = raid.rooms.map((r,i) => ({r,i,n:r[3] + r[4]})).sort((a,b) => b.n - a.n), all = work.reduce((n,o) => n + o.n,0);
    tip('A3', all > 80 && work[0].r[2] < 150 && deepest > .5 && !work[0].r[0], {m:work[0]?.r[2] / 100});
    tip('A4', acts.length >= 3 && activeIn(heart).length >= .7 * acts.length);
    const bare = been.filter(o => !inRoom(o.i).length).length;
    tip('A5', bare >= 2 && bare * 3 >= been.length, {n:bare});
    const idle = acts.filter(it => it[6] >= 0 && !raid.rooms[it[6]][7]).length;
    tip('A6', deepest >= .5 && idle >= 3 && idle >= .3 * acts.length, {n:idle});
    const way = new Set(shortestPath().map(([x,y]) => roomIx(x,y)).filter(i => i >= 0 && !raid.rooms[i][0]));
    tip('A7', wave > 1 && way.size > 0 && way.size <= 3);
    const passed = rooms.filter(o => !o.r[7] && activeIn(o.i).length).length;
    tip('A8', s.breach > 0 && passed >= 2, {n:passed});
    const born = run.layout.breach?.born;
    tip('A9', born && wave - born >= 1, {n:wave - born + 1});
    tip('A10', fl.secretFound?.size > 0);
    tip('A11', acts.length >= 4 && all > 80 && been.length > 2 && work[0].n >= .6 * all, {n:Math.round(100 * work[0]?.n / Math.max(1,all))});
    const halls = raid.rooms.filter(r => r[0]), hallTime = sum(halls,7), time = sum(raid.rooms,7);
    tip('A12', hallTime >= 20 && hallTime >= .25 * time && !raid.rooms.some((r,i) => r[0] && activeIn(i).length), {n:hallTime});
    const loads = roomLoads(), full = been.filter(o => { const at = fl.rooms.find(q => q.kind === 'room' && q.x0 === o.r[1][0] && q.y0 === o.r[1][1]); return at && loads[at.id] >= roomCap(at); }).length;
    tip('A13', been.length > 1 && full === been.length && fl.essence >= 25);

    // B. how long
    tip('B1', dead.length >= 2 && mean(dead,h => h.tormentTime || 0) < 15, {n:Math.round(mean(dead,h => h.tormentTime || 0))});
    tip('B2', wave > 1 && fl.time < 60 && w.omen !== 'haste', {n:Math.round(fl.time)});
    const blows = {}; for (const h of dead) if (H(h).blow >= .5) { const by = raid.ev.find(e => e[0] === 'd' && e[1] === heroes.indexOf(h))?.[5]; if (ITEMS[by]) blows[by] = (blows[by] || 0) + 1; }
    const blow = Object.entries(blows).sort((a,b) => b[1] - a[1])[0];
    tip('B3', blow, {a:blow?.[0]});
    const rests = heroes.reduce((n,h) => n + (H(h).rests || 0),0);
    tip('B4', rests >= 4, {n:rests});
    const left = away.filter(h => h.fled && !h.fleeing && !h.carriedOut);
    tip('B5', !lost && left.length >= 2 && fl.time > 90, {n:left.length});
    const clean = away.filter(h => h.hp >= .85 * h.max && !h.fleeing).sort((a,b) => b.hp / b.max - a.hp / a.max)[0];
    tip('B6', clean && acts.length >= 3, clean && who(clean));
    const gap = Math.round(Math.max(0, ...heroes.map(h => H(h).gap || 0)));
    tip('B7', gap >= 20 && acts.length >= 3, {n:gap});
    tip('B8', heroes.length > 2 && longest < 15 && wave > 1, {n:Math.floor(longest)});

    // C. fear
    const dread = (s.dmgPts || 0) + (s.killPts || 0) + (s.fearPts || 0) + (s.scarePts || 0), share = ((s.fearPts || 0) + (s.scarePts || 0)) / Math.max(1,dread);
    const spooky = has(...YD_SPOOK, 'alarmplate', 'siren', 'demon');
    tip('C1', spooky && dread > 5 && share < .15, {n:Math.round(100 * share)});
    tip('C2', !spooky && wave > 1);
    const brink = away.filter(h => !h.fleeing && H(h).top >= .7).length;
    tip('C3', brink >= 2 && !s.scared, {n:brink});
    tip('C4', heroes.reduce((n,h) => n + (H(h).calm || 0),0) >= 3 && spooky && !s.scared);
    tip('C5', spooky && !s.scared && heroes.some(h => ['bard','paladin','priest'].includes(h.type)) && brink > 0 && brink < 2);
    const amulets = heroes.filter(h => h.inv.some(x => x.type === 'amulet')).length;
    tip('C6', heroes.length > 2 && amulets * 2 > heroes.length, {n:amulets});
    const scares = Object.entries(s.fearSrc || {}).filter(([id]) => ITEMS[id]).sort((a,b) => b[1] - a[1]), fearSum = scares.reduce((n,x) => n + x[1],0);
    tip('C7', fearSum >= 60 && scares[0][1] >= .8 * fearSum, {a:scares[0]?.[0]});
    tip('C8', s.kills >= 3 && !s.scared, {n:s.kills});
    tip('C9', s.loneTime >= 20 && !has('eyes','shade'), {n:Math.round(s.loneTime)});
    const afraid = heroes.find(h => h.phobia && h.known?.has?.('phobia'));
    tip('C10', afraid && !s.phobiaFear, afraid && {...who(afraid), b:'%' + afraid.phobia});
    tip('C11', s.scared >= 3 && !has('hound'), {n:s.scared});
    tip('C12', s.scared >= 2 && w.rumorRooms >= 5, {n:w.rumorRooms});

    // D. the theft
    const taken = s.crystalTaken > 0;
    tip('D1', taken && log.atHeart >= 3, {n:log.atHeart});
    tip('D2', taken && activeIn(heart).length && !activeIn(heart).some(it => YD_HOLD.includes(it[0])));
    tip('D3', taken && !activeIn(heart).length);
    if (lost) {
      tip('D4', carrier && !H(carrier).carry);
      const steps = carrier && H(carrier).way || [], x = steps.at(-2), y = steps.at(-1), far = p => Math.abs(p.x - x) + Math.abs(p.y - y);
      tip('D5', fl.breach && steps.length && far(fl.breach) < far(fl.ent));
      tip('D7', carrier && carrier.hp <= .25 * carrier.max, {n:Math.ceil(carrier?.hp || 0)});
      tip('D8', traps.length > 2 && log.steal?.cooling >= .5, {n:Math.round(100 * (log.steal?.cooling || 0))});
      const fit = heroes.filter(h => H(h).heartHp != null);
      tip('D9', fit.length && mean(fit,h => H(h).heartHp) >= .8, {n:Math.round(100 * mean(fit,h => H(h).heartHp))});
      tip('D10', carrier?.boss && dead.length === heroes.length - 1, carrier && who(carrier));
      const deaf = mons.filter(m => !m.down && !(m.lf || m.lp) && place.get(m) !== fl.heart.room).length;
      tip('D11', deaf >= 2 && !has('bellkeeper','alarmplate'), {n:deaf});
      tip('D12', run.ydOffers?.secondheart && !run.deck.includes('secondheart'));
      const alone = heroes.filter(h => !h.dead && !h.fleeing);
      tip('J12', heroes.length > 2 && alone.length === 1 && alone[0] === carrier && !carrier.boss, carrier && who(carrier));
    }
    tip('D6', s.crystalTaken >= 2, {n:s.crystalTaken});

    // E. hunger and Essence
    const short = fl.hunger?.shortfall || 0;
    if (starved && need) {
      tip('E1', short > 0 && short <= .1 * need, {e:short});
      tip('E2', short > .1 * need, {n:Math.round(100 * short / need)});
      tip('E3', fl.essW0 != null && fl.essW0 <= 5);
    }
    tip('E5', !starved && fl.fedAt > 0 && fl.fedAt > .8 * fl.time && fl.time > 40, {n:Math.round(fl.fedAt)});
    tip('E6', s.essSurplus > 40, {e:s.essSurplus});
    tip('E7', lost && fl.essence >= 60, {e:fl.essence});
    const demon = w.items.demon, cost = fl.hunger?.needDemon || 0;
    tip('E8', demon && cost > 0 && (demon.pts || 0) + (demon.passivePts || 0) + (demon.fearPts || 0) < cost, {n:Math.round(cost)});
    tip('E9', s.essDrained >= 10, {e:s.essDrained});

    // F. greed and loot
    tip('F1', wave >= 4 && loot.length && fl.greed < 1.5, {m:fl.greed});
    tip('F2', wave >= 2 && !loot.length && !s.loot);
    const unseen = loot.filter(it => it.seenWave !== wave).sort((a,b) => ITEMS[b.type].cost - ITEMS[a.type].cost)[0];
    tip('F3', unseen, {a:unseen?.type});
    tip('F4', s.loot >= 2 && !s.lootRisked, {n:s.loot});
    tip('F5', (s.swaps || 0) >= 2 && away.length > 1);
    tip('F6', s.detours >= 2 && idle >= 2, {n:idle});
    tip('F7', fl.greed >= 2.2 && fl.base < 3 * heroes.length, {m:fl.greed});
    const thief = heroes.map(h => [h, h.inv.filter(x => x.src === 'loot').length + (h.gold ? 1 : 0)]).sort((a,b) => b[1] - a[1]);
    tip('F8', s.loot >= 3 && thief[0]?.[1] >= 3 && thief[0][1] >= .7 * thief.reduce((n,x) => n + x[1],0), thief[0] && who(thief[0][0]));
    tip('F9', loot.length >= 3 && !fl.rooms.some(q => q.rt === 'vault'), {n:loot.length});

    // G. traps
    const guarded = new Set(mons.map(m => place.get(m)));
    tip('G1', s.disarmed >= 3, {n:s.disarmed});
    tip('G2', s.disarmed >= 2 && traps.length && !traps.some(it => guarded.has(place.get(it))));
    tip('G3', s.jams >= 3, {n:s.jams});
    tip('G4', s.dodges >= 4, {n:s.dodges});
    tip('G5', wave >= 8 && s.guildBlocks >= 5, {n:s.guildBlocks});
    tip('G6', wave >= 8 && traps.length > 2 && !mons.some(m => raid.rooms[roomIx(m.homeX ?? m.x, m.homeY ?? m.y)]?.[7]));
    const mute = traps.filter(it => !it.lf && !it.lp && raid.rooms[raid.items.find(q => q[1] === it.x && q[2] === it.y)?.[6]]?.[7]).sort((a,b) => ITEMS[b.type].cost - ITEMS[a.type].cost)[0];
    tip('G7', mute, {a:mute?.type});
    const pts = ydWavePts(w), sumPts = pts.reduce((n,x) => n + x[1],0), best = pts.find(([id]) => ACTIVE[id]);
    tip('G8', wave >= 2 && best?.[1] > 5 && ydLevelCap(best[0]) > 1 && active.some(it => it.type === best[0]) && active.filter(it => it.type === best[0]).every(it => (it.lvl || 1) < 2), {a:best?.[0]});
    tip('G9', wave >= 4 && active.length >= 8 && active.every(it => (it.lvl || 1) < 2) && active.some(it => ydLevelCap(it.type) > 1), {n:active.length});
    tip('G10', best && pts.length >= 3 && sumPts > 20 && best[1] >= .5 * sumPts, {a:best?.[0], n:Math.round(100 * (best?.[1] || 0) / Math.max(1,sumPts))});
    tip('G11', traps.length >= 4 && s.maxCombo <= 3, {n:s.maxCombo});
    const blade = active.find(it => it.type === 'pendulum') || active.find(it => it.type === 'spikes');
    tip('G12', blade && !has(...YD_HOLD), {a:blade?.type});
    tip('G13', active.some(it => { const q = R(it); return it.type === 'arrows' && it.lf && q?.kind === 'room' && Math.max(q.x1 - q.x0, q.y1 - q.y0) + 2 <= Math.max(...been.map(o => Math.max(o.r[1][2] - o.r[1][0], o.r[1][3] - o.r[1][1]))); }));
    tip('G14', active.some(it => it.type === 'powder' && it.lf && !it.lh));
    const told = [...(run.rumor?.traps?.values?.() || [])].filter(v => v.wave === wave - 1).length;
    tip('G15', s.rumorTraps >= 3 && told >= 0, {n:s.rumorTraps});

    // H. monsters
    const down = mons.filter(m => m.down), mates = m => mons.filter(o => o !== m && place.get(o) === place.get(m)).length, near = (a,b,d) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= d;
    tip('H1', wave >= 4 && mons.length < 2 && traps.length > 2, {n:mons.length});
    tip('H2', down.length >= 2 && down.length * 2 > mons.length, {n:down.length});
    tip('H3', down.length >= 2 && heroes.some(h => h.type === 'ranger'));
    tip('H4', mons.some(m => m.type === 'shaman' && !mates(m)));
    tip('H5', traps.length && mons.some(m => m.type === 'goblin' && !traps.some(it => near(it,{x:m.homeX ?? m.x, y:m.homeY ?? m.y},2))));
    const green = mons.filter(m => FAMILY_OF[m.type] === 'green').length;
    tip('H6', green >= 3 && !has('warlord'), {n:green});
    tip('H7', mons.length >= 3 && mons.every(m => !mates(m)), {n:mons.length});
    tip('H8', mons.some(m => m.type === 'archer' && m.down && !mates(m)));
    tip('H9', mons.some(m => m.type === 'slaggolem' && (R(m)?.rt === 'swamp' || live.some(it => it.type === 'flood' && place.get(it) === place.get(m)))));
    tip('H10', s.rescues >= 3 && has('cage'), {n:s.rescues});
    const unholy = mons.filter(m => ['undead','demons'].includes(FAMILY_OF[m.type])).length;
    tip('H11', unholy >= 4 && heroes.some(h => h.type === 'paladin'), {n:unholy});
    tip('H12', wave > 1 && mons.some(m => m.type === 'rats' && m.down));
    const big = down.filter(m => ITEMS[m.type].cost >= 7).sort((a,b) => ITEMS[b.type].cost - ITEMS[a.type].cost)[0];
    tip('H13', big && !has('lich'), {a:big?.type});

    // I. statuses and sets
    const water = has('flood') || fl.rooms.some(q => q.rt === 'swamp'), lit = has('fire','tar');
    tip('I1', wave >= 3 && !has(...YD_STATUSES) && !water);
    tip('I2', has('fire') && !has('oilslick'));
    tip('I3', has('oilslick') && !lit);
    tip('I4', has('bolt') && !water);
    tip('I5', water && !has('bolt','frostbreath','stormjar'));
    tip('I6', live.some(it => it.type === 'flood' && live.some(o => o.type === 'fire' && place.get(o) === place.get(it))));
    const cures = (s.cleanses || 0) + (s.antidotes || 0);
    tip('I7', cures >= 3 && heroes.some(h => h.type === 'alchemist'), {n:cures});
    tip('I8', traps.some(it => it.type === 'stormjar' && !traps.some(o => o !== it && place.get(o) === place.get(it))));
    const fams = {}; for (const it of active) if (FAMILY_OF[it.type]) fams[FAMILY_OF[it.type]] = (fams[FAMILY_OF[it.type]] || 0) + 1;
    const fam = Object.entries(fams).sort((a,b) => b[1] - a[1]);
    tip('I9', wave >= 3 && fam[0]?.[1] >= 3 && !run.famLv?.[fam[0][0]], {a:'#' + fam[0]?.[0], n:fam[0]?.[1]});
    tip('I10', fam.length >= 5, {n:fam.length});
    const sets = {}; for (const it of active) { const k = KIND_OF[it.type], q = R(it); if (k && q?.kind === 'room' && q.rk !== k) sets[q.id + '|' + k] = (sets[q.id + '|' + k] || 0) + 1; }
    const set = Object.entries(sets).sort((a,b) => b[1] - a[1])[0], lair = set && KIND_INFO[set[0].split('|')[1]].item;
    tip('I11', set?.[1] >= 3, {n:set?.[1], want:lair});
    tip('I12', has('alarmplate') && !mons.length);

    // J. heroes
    tip('J1', s.healed >= .4 * heroes.reduce((n,h) => n + h.max,0), {n:s.healed});
    tip('J2', s.shields >= 6, {n:s.shields});
    tip('J3', s.smashes >= 3 && heroes.some(h => h.type === 'barbarian'), {n:s.smashes});
    tip('J4', s.detected >= 5 && heroes.some(h => h.type === 'ranger'), {n:s.detected});
    tip('J5', s.potions >= 4, {n:s.potions});
    tip('J6', s.bombs >= 2, {n:s.bombs});
    tip('J7', heroes.length > 2 && fl.time > 60 && !s.splits && !s.gotLost && s.loneTime < 3);
    tip('J8', s.bardCalls >= 2, {n:s.bardCalls});
    const again = away.find(h => h.times >= 2 && !h.nemesis), grudge = away.find(h => h.nemesis);
    tip('J9', again, again && {...who(again), n:again.times + 1});
    tip('J10', grudge && (lost || starved), grudge && who(grudge));
    tip('J11', wave >= 4 && run.guild?.kind);

    // K. omens and bosses
    if (lost || starved) {
      const omen = YD_OMEN_TIP[w.omen];
      tip(omen, omen && (omen !== 'K4' || s.disarmed), omen === 'K4' ? {n:s.disarmed} : {});
      const boss = heroes.find(h => h.boss), reached = boss && (boss === carrier || H(boss).heartHp != null);
      const kind = boss && (boss.bossKind || boss.boss);
      tip('K11', kind === 'champion' && reached);
      tip('K12', kind === 'final' && spooky && share < .3);
      tip('K13', kind === 'final' && !boss.dead && boss.hp < .6 * boss.max);
      tip('K24', kind === 'bailiff' && !boss.dead, {want:'decoy'});
      tip('K25', kind === 'tamer' && !boss.dead && mons.length);
      tip('K26', kind === 'breaker' && !boss.dead);
      tip('K27', kind === 'exlord' && !boss.dead);
    }
    for (const [,p] of out) for (const k of ['n','e','m']) if (k in p) p[k] = k === 'n' ? Math.round(p[k]) : Math.round(p[k] * 10) / 10;
    return out;
  }
  function ydTipsSettle(w) {
    try {
      const first = run.ydCardWave ||= {};
      for (const id of run.deck) first[id] ??= run.wave;
      w.tips = ydWaveTips(w);
    } catch (e) { perfErr(e); }
  }

  // The deck, the whole run and the office. Checked when the summary opens.
  function ydRunTips(store=ydStore(), past=ydHistory()) {
    const out = [], tip = (id,ok,p={}) => { if (ok) out.push([id,p]); }, waves = run.waves.filter(w => !w.partial), last = waves.at(-1);
    if (!last) return out;
    const lost = ydWaveLost(last), cause = lost ? ydWaveCause(last) : null, sum = f => waves.reduce((n,w) => n + (f(w) || 0),0);
    const saved = sum(w => ydWaveLost(w) ? 0 : w.stats?.crystalSaved);
    tip('D13', cause === 'theft' && saved >= 2, {n:saved});
    const purse = waves.filter(w => !ydWaveLost(w) && w.hunger?.tookPurse > 0).length;
    tip('E4', purse >= 2, {n:purse});
    tip('E10', run.ydRerolls >= 25, {e:run.ydRerolls});
    let dug = 0, spent = 0;
    for (const w of waves) for (const [id,b] of Object.entries(w.items || {})) { spent += b.spent || 0; if (['dig','tunnel','expand','secret'].includes(id)) dug += b.spent || 0; }
    tip('E11', spent > 30 && dug > .5 * spent, {n:Math.round(100 * dug / Math.max(1,spent))});
    const free = run.deckSize - deckUsed(), cards = run.deck.filter(id => UPG[id]?.kind === 'card');
    tip('L1', waves.length >= 3 && free > 0, {n:free});
    tip('L2', lost && run.heartPicks?.length > 0);
    const view = ydFitView(), unmet = cards.filter(id => cardFit(UPG[id],view)?.ok === false), kind = unmet.map(id => [id, cardFit(UPG[id],view).missing?.[0]]).find(x => x[1]);
    tip('L3', kind, kind && {a:'$' + kind[0], b:kind[1]});
    tip('L4', unmet.length >= 3, {n:unmet.length});
    tip('L5', waves.length >= 6 && !(run.fused || []).length);
    const twin = Object.keys(run.ydOffers || {}).find(id => run.deck.includes(id) && fuses(UPG[id]));
    tip('L6', twin, {a:'$' + twin});
    const earned = {}, scores = {};
    for (const w of waves) for (const [id,n] of ydWavePts(w)) { scores[id] = (scores[id] || 0) + n; if (FAMILY_OF[id]) earned[FAMILY_OF[id]] = (earned[FAMILY_OF[id]] || 0) + n; }
    const fam = Object.entries(earned).sort((a,b) => b[1] - a[1])[0];
    tip('L7', waves.length >= 5 && fam && !run.famLv?.[fam[0]], {a:'#' + fam?.[0]});
    const old = cards.filter(id => (run.ydCardWave?.[id] ?? 99) <= 2 && UPG[id].rar === 'c').length;
    tip('L9', waves.length >= 7 && deckFull() && old >= 2, {n:old});

    const owned = new Set(store.owned), own = list => list.some(id => owned.has(id));
    tip('M1', !own(YD_HOLD)); tip('M2', !own(YD_SPOOK)); tip('M3', !own(YD_STATUSES));
    const row = why => { if (cause !== why) return 0; let n = 1; for (const r of past) { if (r.end !== why) break; n++; } return n; };
    tip('M4', row('theft') >= 2, {n:row('theft')}); tip('M5', row('hunger') >= 2, {n:row('hunger')});
    const foe = last.crystalLost && last.heroes.find(h => h.out === 'crystal')?.type;
    tip('M6', foe && YD_CLASS_COUNTER[foe] && past.slice(0,4).filter(r => r.cls === foe).length >= 2, {a:'~' + foe, want:YD_CLASS_COUNTER[foe]?.[0]});
    const fav = ydTopUses().find(({id}) => ACTIVE[id] && owned.has(id) && ydRankOf(store,id) < YD_RANK_MAX);
    tip('M7', fav, fav && {a:fav.id, b:'@' + ydRoman(ydRankOf(store,fav.id) + 1), tree:fav.id, price:ydRankPrice(fav.id,ydRankOf(store,fav.id) + 1)});
    const pay = ydReportRewards(store);
    tip('M9', store.coins >= 60, {n:store.coins});
    tip('M10', pay.amount > 0, {n:pay.amount});
    const job = [...store.quests, ...store.weekly.quests].filter(q => !q.ready && !q.done && q.goal > 1 && q.progress >= .75 * q.goal && q.progress < q.goal).sort((a,b) => (a.goal - a.progress) / a.goal - (b.goal - b.progress) / b.goal)[0];
    tip('M11', job, job && {a:'@' + job.name, n:Math.ceil(job.goal - job.progress)});
    const runs = past.length + 1, empty = YD_RESEARCH.find(g => !g.knowledge && !g.nodes.some(n => owned.has(n.id) && !YD_KIT.includes(n.id)));
    tip('M12', runs >= 5 && empty, empty && {a:'@' + empty.label, n:runs, want:empty.nodes.find(n => !owned.has(n.id) && ydOfferable(n.id,store.owned))?.id});
    const used = ydReadProfile()?.collection?.placements || {}, dusty = store.owned.find(id => !YD_KIT.includes(id) && ydDisplayItems.has(id) && !used[id]);
    tip('M13', dusty, {a:dusty});
    const packs = {}; for (const [id,b] of Object.entries(last.items || {})) if (MONSTERS[id] && KIND_OF[id]) packs[KIND_OF[id]] = (packs[KIND_OF[id]] || 0) + (b.fires || b.dmg || b.placed ? 1 : 0);
    const pack = Object.keys(packs).filter(k => packs[k] && !owned.has(KIND_INFO[k].item)).sort((a,b) => packs[b] - packs[a])[0];
    tip('M14', waves.length >= 4 && pack, pack && {want:KIND_INFO[pack].item});
    const five = past.slice(0,4), here = waves.filter(w => !ydWaveLost(w)).length;
    tip('M15', lost && five.length === 4 && five.every(r => r.held <= here + 1) && five.some(r => r.held >= here) && here < RUN_WAVES, {n:5, a:'@' + Math.max(here, ...five.map(r => r.held))});
    return out;
  }

  /* ----- the words ----- */
  const ydTipName = v => {
    if (typeof v !== 'string') return '';
    const rest = v.slice(1);
    return ({'@':() => rest, '#':() => FAMILIES[rest]?.name, '%':() => PHOBIAS[rest]?.name, '$':() => UPG[rest]?.name, '~':() => HEROES[rest]?.name[0]}[v[0]] || (() => ITEMS[v]?.name))() || '';
  };
  function ydPlural(n,forms) {
    if (forms.length < 3) return n === 1 ? forms[0] : forms.at(-1);
    return n === 1 ? forms[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? forms[1] : forms[2];
  }
  const ydTipFill = (text,p) => text.replace(/\{(\w)(?:\|([^}]*))?\}/g, (_,k,forms) =>
    forms ? p[k] + ' ' + ydPlural(p[k],forms.split('|')) : k === 'n' ? String(p.n) : k === 'e' ? fmtE(p.e) : k === 'm' ? fmt2(p.m) : ydTipName(p[k]));
  const ydTipSeed = id => [...id].reduce((n,c) => n * 7 + c.charCodeAt(0),0);
  const ydTipText = (id,p,turn=0,texts=YD_TIP_TEXT) => { const forms = texts[id][L(0,1)]; return ydTipFill(forms[(ydTipSeed(id) + turn) % forms.length],p); };
  // What helps: {id, text, tree}. tree is the project to open.
  function ydTipHelp(id,p,store) {
    if (p.tree) return {id:p.tree, tree:p.tree, text:ydTipPrice(p.price,store)};
    const list = p.want ? [p.want] : YD_TIPS[id][1];
    if (!list) return null;
    const placed = new Set([...fl.items.values()].filter(it => !it.temp).map(it => it.type)), owned = new Set(store.owned);
    const mine = list.filter(t => owned.has(t) && !placed.has(t) && !fl.rooms.some(q => ROOMTYPES[t] && q.rt === ROOMTYPES[t] || KINDS[t] && q.rk === KINDS[t]));
    if (mine.length) return {id:mine[0], text:L('Masz już: ','You own: ') + ITEMS[mine[0]].name + '.'};
    if (!p.want && list.some(t => owned.has(t))) return null;
    const open = t => { const hall = ydProjectHall(t); return store.halls.includes(hall.theme); }, price = t => YD_STOCK.find(o => o.id === t)?.price || 0;
    const ready = list.filter(t => !owned.has(t) && ydOfferable(t,store.owned)).sort((a,b) => open(b) - open(a) || price(a) - price(b))[0];
    if (ready) return {id:ready, tree:ready, text:L('Do zbadania: ','To research: ') + ITEMS[ready].name + '. ' + (open(ready) ? ydTipPrice(price(ready),store) : L('Najpierw sala: ','Build the hall first: ') + ydProjectHall(ready).name + '.')};
    const deep = list.find(t => !owned.has(t));
    if (!deep) return null;
    let first = deep; while (!ydOfferable(first,store.owned)) first = ydResearch.get(first).parent;
    return {id:deep, tree:first, text:L('Do zbadania: ','To research: ') + ITEMS[deep].name + L(', najpierw ',', after ') + ITEMS[first].name + '. ' + ydTipPrice(price(first),store)};
  }
  const ydTipPrice = (price,store) => L('Koszt: ','Cost: ') + price + L(' Koron',' Crowns') + (store.coins < price ? L(', brakuje ',', short by ') + (price - store.coins) : '') + '.';

  /* ----- the choice ----- */
  // Every fitting tip once, best first: {id, p, wave, score}.
  function ydRankTips(cause=null, store=ydStore(), past=ydHistory()) {
    const found = new Map(), waves = run.waves.filter(w => w.tips), last = waves.at(-1), recent = new Set(past.slice(0,3).flatMap(r => r.tips || []));
    const add = (id,p,wave,k) => {
      if (!YD_TIPS[id] || !YD_TIP_TEXT[id]) return;
      const score = YD_TIPS[id][0] * k, old = found.get(id);
      if (!old) found.set(id,{id,p,wave,score,times:1});
      else { old.times++; old.score += .4; if (score > old.score) { old.score = score; old.p = p; old.wave = wave; } }
    };
    for (const w of waves.slice(-6)) for (const [id,p] of w.tips) if (w === last || !'DK'.includes(id[0])) add(id,p,w.wave,w === last ? 1 : .5);
    for (const [id,p] of ydRunTips(store,past)) add(id,p,null,1);
    for (const t of found.values()) {
      const g = t.id[0];
      if (cause === 'theft') t.score *= g === 'D' ? 2.4 : g === 'E' || g === 'F' ? .6 : 1;
      if (cause === 'hunger') t.score *= g === 'E' ? 2.4 : 'ABF'.includes(g) ? 1.25 : g === 'D' ? .3 : 1;
      if (t.id === 'M4' || t.id === 'M5') t.score *= 1.2;
      if (recent.has(t.id)) t.score *= .3;
      t.score *= 1 + .3 * ((ydTipSeed(t.id) * 31 + past.length * 57) % 100) / 100;   // equal tips take turns from run to run
    }
    // In the daily challenge nothing from the office helps, so tips about buying have no use there.
    return [...found.values()].filter(t => !run.daily || t.id[0] !== 'M' && !ydTipHelp(t.id,t.p,store)?.tree).sort((a,b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  }
  // The first one explains the end, the second says what to develop, from another group.
  function ydPickTips(cause,store,past) {
    const needs = t => ydTipHelp(t.id,t.p,store)?.tree, open = id => store.owned.includes(id) || store.halls.includes(ydProjectHall(id).theme);
    // What can be fixed with the things the player already has goes first. A purchase is the second tip's job.
    const all = ydRankTips(cause,store,past), first = all.slice().sort((a,b) => b.score * (needs(b) ? .72 : 1) - a.score * (needs(a) ? .72 : 1))[0];
    if (!first) return {top:[], rest:[]};
    const topic = t => t.p.want ? [t.p.want] : YD_TIPS[t.id][1] || [], same = new Set(topic(first));   // not the same advice twice in other words
    const others = all.filter(t => t !== first && t.id[0] !== first.id[0] && !topic(t).some(x => same.has(x))).map(t => ({t, s:t.score * (needs(t) ? open(needs(t)) ? 1.7 : 1.25 : 'LM'.includes(t.id[0]) ? 1.3 : 1)})).sort((a,b) => b.s - a.s);
    const top = [first, ...others.slice(0,1).map(o => o.t)];
    return {top, rest:all.filter(t => !top.includes(t))};
  }
  function ydPraise(record,past) {
    const waves = run.waves.filter(w => !w.partial), last = waves.at(-1), all = [];
    if (!last) return null;
    const held = waves.filter(w => !ydWaveLost(w)).length, sum = k => waves.reduce((n,w) => n + (w.stats?.[k] || 0),0);
    const hero = waves.flatMap(w => (w.raid?.heroes || []).map((h,i) => [h[0], w.heroes[i]?.tormentTime || 0])).sort((a,b) => b[1] - a[1])[0];
    const scores = {}; for (const w of waves) for (const [id,n] of ydWavePts(w)) scores[id] = (scores[id] || 0) + n;
    const best = Object.entries(scores).sort((a,b) => b[1] - a[1])[0], greed = Math.max(...waves.map(w => w.greed || 1)), H = last.hunger;
    if (record && held > 1) all.push(['N1',{n:held}]);
    if (past[0] && held > past[0].held) all.push(['N10',{n:held - past[0].held}]);
    if (H?.shortfall > 0 && H.shortfall <= .1 * H.need) all.push(['N8',{}]);
    if (waves.some(w => !ydWaveLost(w) && w.heroes.some(h => h.boss && h.out !== 'crystal'))) all.push(['N6',{}]);
    if (!run.daily && (!past.length || held < 1)) all.push(['N9',{}]);
    if (sum('crystalSaved') > 1) all.push(['N3',{n:sum('crystalSaved')}]);
    if (sum('scared') > 3) all.push(['N5',{n:sum('scared')}]);
    if (hero?.[1] >= 45) all.push(['N2',{a:'@' + hero[0], n:hero[1]}]);
    if (greed >= 2.5) all.push(['N7',{m:greed}]);
    if (best?.[1] > 0) all.push(['N4',{a:best[0], n:Math.round(best[1])}]);
    return all[0] ? ydTipText(all[0][0],all[0][1],past.length,YD_PRAISE_TEXT) : null;
  }
  // One line of advice as it is drawn everywhere: icon, sentence, what helps, and a way to go there.
  function ydTipRow({id,p},store,turn,go) {
    const row = el('div','ad-tip'), help = ydTipHelp(id,p,store), text = el('div'), face = help?.id || (ITEMS[p.a] ? p.a : null);
    row.dataset.tip = id;
    if (face) { const icon = ydProjectIcon(face); icon.setAttribute('aria-hidden','true'); row.append(icon); }
    else { const i = el('i','',{A:'⌖',B:'◷',C:'!',D:'♥',E:'◆',F:'◆',G:'⚙',H:'♞',I:'✦',J:'⚔',K:'☾',L:'▤',M:'✧'}[id[0]]); i.setAttribute('aria-hidden','true'); row.append(i); }
    text.append(el('p','',ydTipText(id,p,turn)));
    if (help) text.append(el('small','',help.text));
    row.append(text);
    const act = go?.({id,p,help});
    if (act) { const b = ydButton(row,'',act[0],act[1],'ad-go'); b.setAttribute('aria-label',act[0]); }
    return row;
  }
  // The one tip of a held wave. Office advice waits for the end of the run, and a tip does not return at once.
  function ydWaveAdviceSet() {
    const last = run.waves.at(-1);
    if (!last?.tips || (run.tut >= 0 && last.wave < 2)) return null;
    if (run.ydWaveTip?.wave === last.wave && run.ydWaveTip.more) return run.ydWaveTip;
    const store = ydStore(), shown = run.ydTipsShown ||= {};
    const list = ydRankTips(null,store).filter(t => t.id[0] !== 'M' && t.id !== 'L2').map(t => {
      const age = last.wave - (shown[t.id] ?? -99), help = ydTipHelp(t.id,t.p,store);
      return {t, s:t.score * (age < 4 ? .2 : 1) * (help?.tree ? .55 : help ? 1.15 : 1)};
    }).sort((a,b) => b.s - a.s);
    // Retain the old primary tip when resuming a 0.37.2 save. Only the
    // featured tip affects repetition penalties for subsequent waves.
    const tip = (run.ydWaveTip?.wave === last.wave && run.ydWaveTip.tip) || list[0]?.t || null;
    if (tip) shown[tip.id] = last.wave;
    const more = list.filter(({t}) => t.id !== tip?.id).slice(0,6).map(({t}) => t);
    return run.ydWaveTip = {wave:last.wave, tip, more};
  }
  function ydWaveTip() { return ydWaveAdviceSet()?.tip || null; }
  function ydWaveAdvice(card,m) {
    const wave = run.waves.at(-1), advice = ydWaveAdviceSet(), tip = advice?.tip;
    card.classList.toggle('ws-guided',!!tip && !m.details);
    if (m.details && m.tab && m.tab !== 'ledger') return;
    if (tip) {
      const store = ydStore(), box = el('section','rf-box ws-advice');
      const heading = el('h3','',L('Co poprawić','What to improve'));
      box.append(heading,ydTipRow(tip,store,wave.wave));
      if (m.details) {
        if (advice.more.length) {
          const more = el('section','rf-box rf-more ws-advice');
          more.append(el('h3','',L('Więcej porad','More advice')));
          for (const extra of advice.more) more.append(ydTipRow(extra,store,wave.wave));
          card.querySelector('#wave-tile-history').before(more);
        }
        card.querySelector('.flist').prepend(box);
      } else card.append(box);
    }
    if (m.details || !wave?.raid) return;
    const tile = card.querySelector('.ws-event'), tale = tile.querySelector('.ws-tale');
    const open = el('button','ws-event'); open.type = 'button'; open.id = 'wave-map';
    tale.append(el('span','ws-link',L('Mapa najazdu','Raid map') + ' ›')); open.append(...tile.childNodes); tile.replaceWith(open);
    open.addEventListener('click',() => ydOpenRaidMap(run.waves,wave.wave,() => openModal(m),{next:{label:ydShopCta(), go:() => { closeModal(); afterSummary(); }}}));
  }
