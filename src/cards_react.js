  // Reactions between families: what each side brings, which placed elements
  // work together, and the cards that lean on them. The rules themselves
  // live next to the other reactions in p4_traps.js.
  // `base` works from level I. `A` and `B` need that trait (level III or a lair).
  const YD_REACT_ROLES = {
    oil:{base:'oilslick tar'}, fire:{base:'fire powder tar hound demon slaggolem gargoyle'}, shock:{base:'bolt stormjar'},
    wet:{base:'flood'}, burn:{base:'fire demon',A:'powder tar archer slaggolem',B:'hound'}, ice:{base:'frostbreath'},
    poison:{base:'miasma spider zombie',B:'arrows archer'}, bleed:{A:'spikes snare',B:'pendulum trapdoor powder knobless'},
    mark:{base:'mourner returngate',A:'weepdoll imp',B:'portrait alarmplate hoarder'}, lure:{base:'siren'},
    daze:{base:'trapdoor',B:'pushfloor boulder'}, blunt:{base:'gate returngate trapdoor pushfloor boulder junkheap ogre warlord lich bellkeeper jailer slaggolem hoarder bridgetroll'},
    plague:{base:'zombie',A:'rats'}, web:{base:'web spider'}, hold:{base:'snare cage jailer',A:'junkheap',B:'spikes coffin spider'},
    scare:{base:'portrait eyes bones mirror creak coffin bell falsedoor alarmplate ghost shade'}, beast:{base:'spider bats rats tracker hound'}
  };
  const YD_REACT_RECIPES = {
    blaze:['oil','fire'], spark:['oil','shock'], detonate:['poison','fire'], webfire:['web','fire'],
    shock:['wet','shock'], steam:['burn','wet'], frost:['wet','ice'], seep:['bleed','poison'],
    shatter:['daze','blunt'], outbreak:['plague','blunt'], discord:['mark','lure'],
    cornered:['hold','scare'], frenzy:['bleed','beast']
  };
  const ydReactWho = {};
  for (const [role, sets] of Object.entries(YD_REACT_ROLES)) {
    const who = ydReactWho[role] = new Map();
    for (const [need, ids] of Object.entries(sets)) for (const id of ids.split(' ')) if (ITEMS[id]) who.set(id, need === 'base' ? '' : need);
  }
  // [[reaction, partner types, trait needed on this side]]
  function ydReactLinks(type) {
    const out = [];
    for (const [id, [a, b]] of Object.entries(YD_REACT_RECIPES)) for (const [mine, theirs] of [[a, b], [b, a]]) {
      const need = ydReactWho[mine].get(type);
      if (need === undefined || out.some(o => o[0] === id)) continue;
      const partners = [...ydReactWho[theirs].keys()].filter(t => t !== type);
      if (partners.length) out.push([id, partners, need, theirs]);
    }
    return out;
  }
  const ydReactHas = (it, need) => !need || (need === 'A' ? t3(it) : t3B(it));
  // Reactions that two placed elements can really cause as they stand now.
  function ydReactPair(it, other) {
    if (it === other || other.disabled || other.temp) return null;
    for (const [id, [a, b]] of Object.entries(YD_REACT_RECIPES)) for (const [mine, theirs] of [[a, b], [b, a]]) {
      const need = ydReactWho[mine].get(it.type), also = ydReactWho[theirs].get(other.type);
      if (need !== undefined && also !== undefined && ydReactHas(it, need) && ydReactHas(other, also)) return id;
    }
    return null;
  }
  // The line in every description of an element. In the dungeon it lights up
  // the reactions whose other half already stands in the same room.
  function ydReactRow(type, it) {
    const links = ydReactLinks(type);
    if (!links.length) return null;
    const live = new Set();
    if (it && fl) {
      const room = slotRoom(it.type, it.x, it.y);
      for (const o of fl.items.values()) if (o !== it && slotRoom(o.type, o.x, o.y) === room) { const id = ydReactPair(it, o); if (id) live.add(id); }
    }
    const row = el('div', 'yd-reacts');
    row.append(el('small', '', L('Reakcje', 'Reactions')));
    for (const [id, partners, need] of links) {
      const known = partners.filter(t => !run?.unlocked || run.unlocked.has(t)), show = known.length ? known : partners;
      const chip = el('span', live.has(id) ? 'live' : '');
      chip.style.setProperty('--react', REACTIONS[id].color);
      chip.append(el('b', '', REACTIONS[id].name + (need ? ' (' + L('cecha ', 'trait ') + need + ')' : '')), ' + ' + show.slice(0, 3).map(t => ITEMS[t].name).join(', ') + (show.length > 3 ? '…' : ''));
      row.append(chip);
    }
    return row;
  }

  // Marks over the elements that would react with the one in hand.
  const ydReactMark = color => ART.keep('react:' + color, () => {
    const c = document.createElement('canvas'); c.width = c.height = 11;
    const g = c.getContext('2d'), rows = ['.###...', '#...#..', '#..###.', '#.##.##', '.###..#', '..##..#', '...###.'];
    const paint = (dx, dy, ink) => { g.fillStyle = ink; rows.forEach((r, y) => { for (let x = 0; x < 7; x++) if (r[x] === '#') g.fillRect(x + 2 + dx, y + 2 + dy, 1, 1); }); };
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) paint(dx, dy, '#0c0a10');
    paint(0, 0, color);
    return c;
  });
  // The element being placed or moved, as if it already stood there.
  function ydReactInHand() {
    if (!fl || !editing()) return null;
    const it = movingKey ? fl.items.get(movingKey) : selected && ITEMS[selected] && !TOOLS[selected] && !MODES[selected] ? { type: selected, lvl: 1 } : null;
    return it && ydReactLinks(it.type).length ? it : null;
  }
  function ydReactRooms(it) {
    const rooms = new Map();
    for (const o of fl.items.values()) { const id = ydReactPair(it, o); if (id) { const r = slotRoom(o.type, o.x, o.y); if (!rooms.has(r)) rooms.set(r, id); } }
    return rooms;
  }
  function ydReactDraw(T) {
    const it = ydReactInHand();
    if (!it) return;
    for (const o of fl.items.values()) {
      const id = ydReactPair(it, o);
      if (!id) continue;
      const [x, y] = itemAnchor(o), pic = ydReactMark(REACTIONS[id].color), n = Math.max(1, Math.round(T * .42 / 11));
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pic, Math.round(x + T * .12), Math.round(y - T * .55), 11 * n, 11 * n);
      ctx.restore();
    }
  }

  ydAddon('dxWire','c','power','ice storm bolt gear',1.5,
    'Goły przewód','Bare Wire','piorun odnawia','lightning recharges',
    'Pułapka, która wywoła Porażenie lub Iskrę, odnawia się o 1,5 s wcześniej.',
    'A trap that causes Shock or Spark recharges 1.5 s sooner.',{theme:'fire',stage:2,needs:['bolt','stormjar']});
  ydAddon('dxThreads','c','power','fire web cocoons flame',.25,
    'Suche nitki','Dry Threads','ogień w sieci','fire in the web',
    'Ogień zadaje o 25% więcej obrażeń bohaterom złapanym w sieć.',
    'Fire deals 25% more damage to heroes caught in a web.',{theme:'control',stage:2,needs:['web','spider']});
  ydAddon('dxNowhere','r','fear','violet catacomb bars scream',8,
    'Nie ma dokąd uciec','Nowhere to Run','mocniejszy Potrzask','stronger Cornered',
    'Potrzask dodaje o 8 strachu więcej.',
    'Cornered adds 8 more fear.',{theme:'dread',stage:2,needs:['snare','cage','jailer']});
  ydAddon('dxScent','r','power','rose cave pack blood',3,
    'Woń świeżej rany','Fresh Wound','dłuższy Szał krwi','longer Blood Frenzy',
    'Szał krwi trwa o 3 s dłużej.',
    'Blood Frenzy lasts 3 s longer.',{theme:'pack',stage:3,needs:['spider','bats','rats','tracker','hound']});
  ydAddon('dxRecipe','l','power','gold gears alchemist book',.2,
    'Wielka receptura','Grand Recipe','różne reakcje','varied reactions',
    'Za każdy rodzaj reakcji wywołany w tej fali reakcje dają o 20% więcej Grozy. Liczy się do 5 rodzajów.',
    'Each kind of reaction triggered this wave makes reactions yield 20% more Dread, counting up to 5 kinds.',{theme:'combo',stage:2});
