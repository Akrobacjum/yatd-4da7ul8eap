  // The ten omens added in 0.37.0: what does not fit a number read with omenK. The table is OMENS in p1_config.js.
  function ydOmenSpawn(h) {
    const wet = omenK(run.wave, 'soak');
    if (wet) setStatus(h, 'wet', wet, 'omen');   // Burza
  }
  // Burza: lightning and fire. Rodzinna wyprawa: they cover each other.
  function ydOmenHit(h, dtp, kind) {
    if (kind === 'heart') return 1;
    let k = dtp === 'fire' ? omenK(run.wave, 'fireK') || 1 : dtp === 'shock' ? omenK(run.wave, 'shockK') || 1 : 1;
    const aid = omenK(run.wave, 'aidK');
    if (aid && fl.heroes.some(o => o !== h && !o.dead && !o.fled && !o.gone && hdist(o, h) <= 2)) k *= aid;
    return k;
  }
  // Dzień długów: once for each hero who came back
  function ydOmenDebt(h, p) {
    if (!omenK(run.wave, 'debt') || h.debtPaid) return;
    h.debtPaid = true;
    const n = bountyOf(h.entry || h) || 6 + run.wave;
    gainEssence(null, n, 'essBounty'); fl.stats.debts = (fl.stats.debts || 0) + 1;
    addFloat(p.x, p.y - 0.6, L('Dług spłacony! +' + n + ' Esencji', 'Debt settled! +' + n + ' Essence'), '#ffd27a', 16, -1.3);
  }
  // Dwie drużyny: the second half waits, then takes the other way in.
  function ydOmenDoor() {
    const wait = omenK(run.wave, 'split');
    if (!wait || fl.splitDone) return;
    if (fl.heroes.length < Math.ceil(run.next.length / 2)) return;
    if (fl.splitAt == null) { fl.splitAt = fl.time + wait; fl.spawnTimer = wait; return; }
    if (fl.time < fl.splitAt) { fl.spawnTimer = Math.max(fl.spawnTimer, .05); return; }
    fl.splitDone = true;
    if (!fl.breach) return;
    fl.spawnAt = 'breach'; fl.stats.breach = 1; tl('br', fl.breach.x, fl.breach.y);
    floatTile(fl.breach.x, fl.breach.y, L('Druga drużyna!', 'The second party!'), '#ff9a6b', 16, -1.4); sfx('breach');
  }
  // Głośne serce: a beat every 4 s
  function ydOmenTick(dt) {
    const beat = omenK(run.wave, 'beat');
    if (!beat || fl.phase !== 'raid' || fl.fearless || fl.ending !== null || (fl.beatT = (fl.beatT || 0) + dt) < 4) return;
    fl.beatT = 0;
    const near = new Set([fl.heart.room, ...nbrRooms(fl.heart.room)]), scared = alive().filter(h => near.has(h.room) && !h.boss);
    fl.heartHit = Math.max(fl.heartHit || 0, 0.12);
    if (!scared.length) return;
    floatTile(fl.heart.x, fl.heart.y, L('Bum-bum!', 'Thump!'), '#ff9ab0', 15, -1.2);
    for (const h of scared) addFear(h, beat * h.courage, null, 'heartcry');
  }
