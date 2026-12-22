
  /* One mode per run. Migrate unknown / retired modes to ordinary activation.
     Manual uses the timing system in p6_loop, including graze and crit memory. */
  function combatMode() {
    return window.YD && window.YD.mode === 'classic' ? 'classic' : 'auto';
  }
  function combatHint() {
    return combatMode() === 'classic'
      ? L('Traf w złote pole, by uzyskać krytyk. W zielonym tylko draśniesz bohatera.',
          'Hit the gold zone to land a crit. Green only grazes a hero.')
      : L('Pułapki odpalają się automatycznie z normalną mocą. Przytrzymaj mapę, żeby przyspieszyć.',
          'Traps fire automatically at normal power. Hold the map to speed up.');
  }

  function combatFire() {
    for (const it of fl.items.values()) {
      if (!checkWanted(it) || !fire(it, 1)) continue;
      fl.stats.autoFires = (fl.stats.autoFires || 0) + 1;
      bt(it.type).ok++;
      shapeStat(CHECK_SHAPE[it.type] || 'bar', 'auto');
    }
  }

  // Adapt descriptions at the data source, so shop, deck and help use the same
  // rules. The labels revert when switching to Classic on a subsequent run.
  const combatCopy = [];
  function combatText(obj, key, val) {
    if (obj) combatCopy.push({ obj, key, original: obj[key], val });
  }
  {
    ITEMS.goblin.desc = L('Co 6 s skraca odnowienie sąsiedniego mechanizmu o 1,25 s. Może dodać żar lub jad.',
      'Every 6 s, shortens an adjacent mechanism’s cooldown by 1.25 s. Can add embers or venom.');
    ITEMS.goblin.more = (ITEMS.goblin.more || '') + L(' W kuźni lub w pobliżu ognia nakłada żar. W laboratorium, na bagnie lub przy wyziewach nakłada jad. Po 0,75 s następne trafienie podpala na 2 s lub dodaje 1 stos trucizny.',
      ' Adds embers in the forge or near fire, venom in the lab, a swamp or near miasma. After 0.75 s the next hit burns for 2 s or adds 1 poison stack.');
    CLASS_SKILL.paladin += L(', może przejąć znamię od kompana za 8 many', ', can take an ally’s mark for 8 mana');
    CLASS_SKILL.bard += L(', kontrpieśnią łamie urok Kusicielki za 12 many', ', counters the Temptress’s call for 12 mana');
    CLASS_SKILL.ranger += L(', osłania tropionego kompana', ', covers a hunted ally');
    ITEMS.siren.more = L('Lata i straszy. Zew wabi najmniej odważnego w promieniu 4 pól na 4 s, potem dodaje 30 strachu. Kapłan i paladyn chronią pokój. Bard może uwolnić kompana w promieniu 2,5 pola, jeśli słyszą się przez 0,72 s.',
      'Flies and spreads fear. The call lures the least brave hero within 4 tiles for 4 s, then adds 30 fear. Priests and paladins ward the room. A bard can save an ally within 2.5 tiles if they stay in earshot for 0.72 s.');
    ITEMS.ogre.desc = L('Bije wszystkich w zwarciu. Przejmuje 35% ciosów w rannego sąsiada, póki ma ponad 30% PŻ.',
      'Hits everyone in melee. Takes 35% of a wounded neighbour’s damage while above 30% HP.');
    ITEMS.archer.desc = L('Celuje najpierw w naznaczonych, niosących Gloomheart i unieruchomionych.',
      'Targets marked heroes, Gloomheart carriers and immobilised heroes first.');
    for (const item of Object.values(ITEMS)) {
      if (item.more && /skill check/i.test(item.more)) {
        combatText(item, 'more', item.more.replace(/skill check/gi, L('Aktywacja', 'Trigger')));
      }
    }
    combatText(TRAITS_B.pendulum, 1, L('spowolnieni i unieruchomieni bohaterowie krwawią przez 4 s', 'slowed or immobilised heroes bleed for 4 s'));
    combatText(TRAITS_B.shaman, 1, L('przez 8 s bohaterowie w pokoju uspokajają się dwa razy wolniej i dostają +20% obrażeń', 'for 8 s, heroes in the room calm down half as fast and take +20% damage'));
    combatText(TRAITS_B.bell, 1, L('aktywacja leczy wszystkie potwory w lochu o 20%', 'each trigger heals every monster in the dungeon by 20%'));
  }

  function combatUI() {
    const style = combatMode();
    if (combatUI.style === style) return;
    combatUI.style = style;
    for (const c of combatCopy) c.obj[c.key] = style === 'classic' ? c.original : c.val;
  }

  function combatSound(kind,critical) {
    return sfx(ACTIVE[kind]?kind:'strike',critical);
  }
