  const YD_CAMPAIGN = Object.freeze({ hp: 1.15, hunger: 1.2, essence: -3 });
  function ydControls(options) {
    return { mode: options?.mode === 'classic' ? 'classic' : 'auto', demo: !!options?.demo };
  }
  function ydRestoreControls() {
    run.yd = ydControls(run.yd);
    window.YD = { ...run.yd };
  }
  function ydStarved(r=run){return !!r?.starved}
  function ydDefeated(r=run){return ydStarved(r)||r?.crystals<=0}
  function ydBeginRun() {
    run.yd = ydControls(window.YD);
    run.benefits=ydStartBenefits(run.daily?{workshop:{},collection:ydEmptyCollection(),halls:[]}:ydReadProfile(run.yd.demo));
    if(run.daily)delete run.benefits.levels;   // all three levels, for everyone
    run.essence = Math.max(0, run.essence + YD_CAMPAIGN.essence);
    if(userStarted&&!run.daily&&typeof sharingSession==='function'){
      run.reportConsent=sharingSession();
      if(run.reportConsent)try{run.officeAtStart=ydMetaSnapshot()}catch(_){}
    }
    run.ydCoins = run.ydWaveCoins = 0;
    run.ydXP = run.ydWaveXP = 0;
    run.ydQuests = [];
  }
  function ydApplyMods(m) { m.hungerK *= YD_CAMPAIGN.hunger; }
  function ydHeldWave() {
    run.demoDone = !!(run.yd?.demo && run.wave >= 5 && !ydDefeated());
    run.ydWaveCoins = 0;
    run.ydWaveXP = 0;
    run.ydQuests = [];
    if (!userStarted || !run.yd || run.ydBenchmark) return;
    if (run.daily) return ydDailyScore();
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
  const ydInquisitorHp = hp => Math.round(hp * 1.10);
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
    e.hp = e.max = ydInquisitorHp(e.max);
    e.rank = Math.max(1, e.rank);
  }

