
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
    ITEMS.goblin.desc = L('Blokuje drogę. Co 6 s skraca odnowienie sąsiedniego mechanizmu o 1,25 s.',
      'Blocks the path. Every 6 s, shortens an adjacent mechanism’s cooldown by 1.25 s.');
    ITEMS.ogre.desc = L('Bije wszystkich w zwarciu. Przejmuje 35% ciosów w rannego sąsiada, póki ma ponad 30% PŻ.',
      'Hits everyone in melee. Takes 35% of a wounded neighbour’s damage while above 30% HP.');
    ITEMS.archer.desc = L('Celuje najpierw w naznaczonych, niosących kryształ i unieruchomionych.',
      'Targets marked heroes, crystal carriers and immobilised heroes first.');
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

  /* Short procedural cues. Deliberately scheduled on the existing audio clock
     without consuming simulation RNG. Throttle simultaneous echoes and fast play. */
  const combatTones = {
    // waveform, pitch from/to in Hz, duration, level, delay
    cut: [['triangle',1650,340,.06,.075,0],['sine',230,85,.12,.14,.045]],
    shot: [['sine',1100,125,.09,.08,0],['triangle',280,80,.11,.14,.072]],
    boom: [['sawtooth',105,35,.23,.043,0],['sine',150,42,.35,.19,0]],
    heat: [['triangle',90,240,.18,.1,0],['sawtooth',510,170,.14,.021,.04]],
    bell: [['sine',1319,1319,.45,.065,0],['sine',659,659,.55,.09,0]],
    shade: [['sine',550,392,.32,.073,0],['sine',277,261,.29,.075,.05]],
    splash: [['sine',186,514,.13,.1,0],['sine',250,920,.09,.07,.07]],
    zap: [['sawtooth',970,110,.12,.04,0],['sine',1330,180,.1,.085,.025]],
    bite: [['triangle',117,290,.06,.07,0],['triangle',190,67,.18,.15,.035]],
    iron: [['triangle',1319,1280,.1,.046,0],['sine',210,62,.13,.14,.02]],
    strike: [['sine',200,56,.14,.13,0],['triangle',350,160,.06,.07,.006]]
  };
  const combatTimbres = {
    arrows:'shot', archer:'shot', spikes:'cut', pendulum:'cut', trapdoor:'boom',
    powder:'boom', ogre:'boom', fire:'heat', demon:'heat', tar:'heat',
    bellkeeper:'bell', alarmplate:'bell', returngate:'iron', tracker:'bite', bell:'bell', musicbox:'bell', shaman:'bell', ghost:'shade', eyes:'shade',
    portrait:'shade', shade:'shade', siren:'shade', lich:'shade', mirror:'shade',
    flood:'splash', web:'splash', oilslick:'splash', bolt:'zap', gate:'iron', cage:'iron',
    skeleton:'iron', snare:'iron', mimic:'bite', hound:'bite', spider:'bite', rats:'bite'
  };
  function combatSound(kind, critical) {
    if (!(S.volume > 0) || document.hidden) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      if (t < (combatSound.next || 0)) return;
      combatSound.next = t + .066;
      const notes = combatTones[combatTimbres[kind] || 'strike'];
      const gainScale = S.volume * (ff ? .48 : .78);
      for (const [type, start, end, len, level, lag] of notes) {
        const osc = actx.createOscillator(), gain = actx.createGain();
        const t0 = t + lag, k = critical ? 1.26 : 1;
        osc.type = type; osc.frequency.setValueAtTime(start * k, t0);
        osc.frequency.exponentialRampToValueAtTime(end * k, t0 + len);
        gain.gain.setValueAtTime(.00001, t0);
        gain.gain.linearRampToValueAtTime(level * gainScale, t0 + .005);
        gain.gain.exponentialRampToValueAtTime(.00001, t0 + len);
        osc.connect(gain); gain.connect(actx.destination);
        osc.start(t0); osc.stop(t0 + len + .01);
      }
    } catch (e) { /* Audio availability must never affect combat. */ }
  }
