  const YD_DIFFICULTIES = [
    { id: 'easy', name: L('Łatwy', 'Easy'), hp: 0.85, hunger: 0.8, essence: 5,
      desc: L('+5 Esencji na start. Wrogowie −15% PŻ, głód −20%.', '+5 starting Essence. Hero HP −15%, hunger −20%.') },
    { id: 'normal', name: L('Normalny', 'Normal'), hp: 1, hunger: 1, essence: 0,
      desc: L('Podstawowe zdrowie bohaterów i głód serca.', 'Standard hero health and heart hunger.') },
    { id: 'hard', name: L('Trudny', 'Hard'), hp: 1.15, hunger: 1.2, essence: -3,
      desc: L('−3 Esencji na start. Wrogowie +15% PŻ, głód +20%. +1 korona za każdą przetrwaną falę.', '−3 starting Essence. Hero HP +15%, hunger +20%. +1 Crown per wave survived.') }
  ];
  function ydDifficulties() { return YD_DIFFICULTIES.map(({id,name,desc}) => ({id,name,desc})); }
  function ydDifficulty() {
    return YD_DIFFICULTIES.find(d => d.id === run?.yd?.difficulty) || YD_DIFFICULTIES[1];
  }
  function ydStarved(r=run){return !!r?.starved}
  function ydDefeated(r=run){return ydStarved(r)||r?.crystals<=0}
  function ydBeginRun() {
    const opt = window.YD || {};
    const difficulty = YD_DIFFICULTIES.find(d => d.id === opt.difficulty) || YD_DIFFICULTIES[1];
    run.yd = { difficulty: difficulty.id, mode: opt.mode === 'classic' ? 'classic' : 'auto', demo: !!opt.demo };
    run.benefits=ydStartBenefits(ydReadProfile(run.yd.demo));
    run.essence = Math.max(0, run.essence + difficulty.essence);
    if(userStarted&&typeof sharingSession==='function'){
      run.reportConsent=sharingSession();
      if(run.reportConsent)try{run.officeAtStart=ydMetaSnapshot()}catch(_){}
    }
    run.ydCoins = run.ydWaveCoins = 0;
    run.ydQuests = [];
  }
  function ydApplyMods(m) { m.hungerK *= ydDifficulty().hunger; }
  function ydHeldWave() {
    run.demoDone = !!(run.yd?.demo && run.wave >= 5 && !ydDefeated());
    run.ydWaveCoins = 0;
    run.ydQuests = [];
    if (!userStarted || !run.yd || run.ydBenchmark) return;
    ydRecordWave();
  }
  function ydDemoEnd() {
    if (!run.yd?.demo || run.wave < 5 || ydDefeated()) return false;
    run.demoDone = true;
    endRun(L('Demo ukończone. Czempion pokonany! W pełnej grze czeka 10 fal, a potem tryb bez końca.',
      'Demo complete. You beat the champion! The full game has 10 waves and an endless mode.'), 'demo');
    return true;
  }
  // The guild's wave 8 specialist studies the previous battle report. A
  // returning Nemesis takes priority so the player's own stories persist.
  function ydInquisitor(party) {
    if (party.some(h => h.nemesis)) return;
    const e = party.find(h => !h.boss && !h.returning && !h.hunter && h.type !== 'cultist');
    if (!e) return;
    const last = run.waves[run.waves.length - 1];
    let best = -1, target = null;
    run.items.forEach(it => {
      if (it.temp || !(TRAPS[it.type] || MONSTERS[it.type])) return;
      const pts = last?.items?.[it.type] || {};
      const val = (pts.dmg || 0) + (pts.passiveDmg || 0) + (pts.fear || 0);
      if (val > best) { best = val; target = {type:it.type, x:it.x, y:it.y}; }
    });
    e.nemesis = {title: L(e.female ? 'Inkwizytorka' : 'Inkwizytor', 'the Inquisitor'), grudge: target, since: 8, rooms: [], traps: []};
    e.courage = Math.round(e.courage * 1.25);
    e.hp = e.max = Math.round(e.max * 1.10);
    e.rank = Math.max(1, e.rank);
  }

