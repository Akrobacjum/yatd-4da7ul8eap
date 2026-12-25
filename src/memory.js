  // "Sala pamięci" (0.37.0): five keepsakes of the player's own runs. Since 0.37.1 the hall is the front of the
  // Overlord's study (ydMemoryHall in office.js), together with the four cases of the most used projects. The keepsakes give nothing and cost nothing. The data
  // starts with this version and stays on this device, like the run history.
  const YD_MEMORY_KEY = ydEditionKey('yatd15-memory');
  const YD_MEMORY = {
    mem_trophies:{name:L('Trofea bossów','Boss trophies'), desc:L('Każdy zabity boss: ile razy, w której fali i co go dobiło.','Every boss you killed: how often, in which wave and what finished them.')},
    mem_return:{name:L('Najwytrwalszy gość','Most persistent guest'), desc:L('Bohater, który najwięcej razy wrócił w jednym runie.','The hero who came back the most times in one run.')},
    mem_thief:{name:L('Złodziej, który zakończył run','The thief who ended a run'), desc:L('Ostatni bohater, który uciekł z Gloomheartem.','The last hero who escaped with the Gloomheart.')},
    mem_monster:{name:L('Zasłużony potwór','Monster of merit'), desc:L('Potwór, który w jednym runie zabił najwięcej bohaterów.','The monster that killed the most heroes in one run.')},
    mem_days:{name:L('Znak serii dni','Sign of the streak'), desc:L('Seria dni z ukończonym wyzwaniem dnia.','Days in a row with a finished daily challenge.')}
  };
  function ydMemory() {
    let m = null; try { m = JSON.parse(localStorage.getItem(YD_MEMORY_KEY)); } catch {}
    m = m && typeof m === 'object' ? m : {};
    return {v:1, last:m.last || '', bosses:m.bosses && typeof m.bosses === 'object' ? m.bosses : {}, back:HEROES[m.back?.type] ? m.back : null, thief:HEROES[m.thief?.type] ? m.thief : null, monster:MONSTERS[m.monster?.type] ? m.monster : null};
  }
  // Counted on the monster itself, so a wave played again from the save does not count twice.
  function ydSlain(h,by) {
    h.slainBy = by;
    if (h.killer?.denId&&(h.nemesis||h.returning||h.boss)) denShift(h.killer).knownKill=true;
    if (h.killer && MONSTERS[h.killer.type]) h.killer.slain = (h.killer.slain || 0) + 1;
  }
  const ydFaceOf = h => ({nm:[].concat(h.nm || HEROES[h.type].name[h.female ? 1 : 0])[0], female:!!h.female, type:h.type, lvl:h.lvl || 1, boss:h.boss || null, bossKind:h.bossKind || null});
  function ydMemoryWave() {
    if (!userStarted || !run?.yd || run.yd.demo || run.ydBenchmark || run.testGrant) return;
    const m = ydMemory(), stamp = run.id + ':' + run.wave, at = Date.now(); if (m.last === stamp) return;
    let news = false;
    for (const h of fl.heroes) {
      if (h.boss && h.dead) { const k = h.bossKind || h.boss, b = m.bosses[k] || {n:0}; m.bosses[k] = {n:ydNat(b.n) + 1, wave:Math.max(ydNat(b.wave),run.wave), by:ITEMS[h.slainBy] ? h.slainBy : b.by || '', at}; news = true; }
      const times = ydNat(h.entry?.times); if (times > ydNat(m.back?.times)) { m.back = {...ydFaceOf(h), times, wave:run.wave, at}; news = true; }
    }
    const thief = run.defeatCause === 'theft' && fl.heroes.find(h => h.carriedOut);
    if (thief) { m.thief = {...ydFaceOf(thief), n:ydNat(m.thief?.n) + 1, wave:run.wave, at}; news = true; }
    fl.items.forEach(it => { if (MONSTERS[it.type] && !it.temp && (ydNat(it.slain) > ydNat(m.monster?.n)||ydNat(it.slain)===ydNat(m.monster?.n)&&(it.fame||0)>(m.monster?.fame||0))) { m.monster = {...ydDenRecord(it),type:it.type, lvl:it.lvl || 1, n:it.slain, wave:run.wave, at}; news = true; } });
    if (!news) return;
    m.last = stamp; try { localStorage.setItem(YD_MEMORY_KEY,JSON.stringify(m)); } catch {}
  }

  /* ----- the keepsakes ----- */
  let ydMemoryStatue = null;   // the monster cast for the case, set when the office opens
  const ydMemoryHas = (id,m = ydMemory()) => id === 'mem_trophies' ? Object.keys(m.bosses).length > 0 : id === 'mem_return' ? !!m.back : id === 'mem_thief' ? !!m.thief : id === 'mem_monster' ? !!m.monster : ydDailyBook().done > 0;
  const ydMemoryDay = at => at ? new Date(at).toLocaleDateString(L('pl-PL','en-GB'),{day:'numeric',month:'short'}) : '';
  const ydMemoryFace = who => { const pic = ydPortrait({...who, inv:[], seed:ART.hash(who.nm)}); pic.setAttribute('aria-hidden','true'); return pic; };
  function ydMemoryPicture(id,m = ydMemory()) {
    if (id === 'mem_return' && m.back) return ydMemoryFace(m.back);
    if (id === 'mem_thief' && m.thief) return ydMemoryFace(m.thief);
    return ydProjectIcon(id === 'mem_monster' && m.monster ? m.monster.type : id);
  }
  function ydMemoryLines(id,m = ydMemory()) {
    const when = x => L('fala ','wave ') + x.wave + ', ' + ydMemoryDay(x.at), who = x => x.nm + ', ' + (x.bossKind && YD_BOSSES[x.bossKind] ? YD_BOSSES[x.bossKind].name[0] : HEROES[x.type].name[x.female ? 1 : 0]) + L(', poziom ',', level ') + x.lvl + '.';
    if (id === 'mem_days') { const b = ydDailyBook(); return b.done ? [L('Obecna seria: ','Current streak: ') + ydDailyStreak(b) + L('. Najdłuższa: ','. Longest: ') + b.best + '.',L('Ukończone wyzwania: ','Finished challenges: ') + b.done + '.'] : [L('Ukończ liczone podejście w wyzwaniu dnia, a znak się tu pojawi.','Finish a scored attempt of the daily challenge and the sign will appear here.')]; }
    if (!ydMemoryHas(id,m)) return [YD_MEMORY[id].desc,L('Gablota jest jeszcze pusta.','This case is still empty.')];
    if (id === 'mem_trophies') { const kinds = Object.keys(m.bosses).filter(k => YD_BOSSES[k]); return [L('Różni bossowie: ','Different bosses: ') + kinds.length + '/' + Object.keys(YD_BOSSES).length + '.',L('Zabici łącznie: ','Killed in total: ') + kinds.reduce((n,k) => n + ydNat(m.bosses[k].n),0) + '.']; }
    if (id === 'mem_return') return [who(m.back),L('Powroty w jednym runie: ','Returns in one run: ') + m.back.times + ' (' + when(m.back) + ').'];
    if (id === 'mem_thief') return [who(m.thief),L('Ostatnia kradzież: ','Last theft: ') + when(m.thief) + L('. Runy zakończone kradzieżą: ','. Runs ended by theft: ') + m.thief.n + '.'];
    if(m.monster.denName)return ydDenLegacy(m.monster);
    return [ITEMS[m.monster.type].name + L(', poziom ',', level ') + ydRoman(m.monster.lvl) + '.',L('Zabici bohaterowie w jednym runie: ','Heroes killed in one run: ') + m.monster.n + ' (' + when(m.monster) + ').'];
  }
  YD_CHRONICLE.mem_trophies = body => {
    const m = ydMemory();
    for (const [kind,B] of Object.entries(YD_BOSSES)) { const b = m.bosses[kind]; if (b) body.append(ydChronicleRow(ydBossFigure(kind),B.name[0] + ' ×' + b.n,L('Najdalsza fala: ','Furthest wave: ') + b.wave + '. ' + L('Ostatnio: ','Last time: ') + ydMemoryDay(b.at) + '.',ITEMS[b.by] ? L('Ostatni cios: ','Final blow: ') + ITEMS[b.by].name + '.' : '')); }
  };

  /* ----- pictures of the five cases ----- */
  function ydMemoryIcon(type,K) {
    const {rect, poly, line, oval, path, skull, spark, gem, coin} = K, {ink, slate, iron, steel, oak, wood, brass, gold, cream, red, orange, lilac} = K.C;
    switch (type) {
      case 'mem_trophies': poly([10,8,54,8,54,36,32,60,10,36],ink); poly([12,10,52,10,52,35,32,57,12,35],brass); poly([15,13,49,13,49,34,32,52,15,34],'#5a2330'); line(14,50,50,14,ink,6); line(14,50,50,14,steel,3); line(50,50,14,14,ink,6); line(50,50,14,14,steel,3); skull(32,30,1.05); return true;
      case 'mem_return': rect(11,4,42,56,ink).rect(13,6,38,52,brass).rect(17,10,30,44,'#2b2438'); oval(32,27,8,9,'#d8ae88'); poly([22,54,24,40,32,37,40,40,42,54],'#4d6a8a'); poly([23,25,24,15,32,12,40,15,41,25,32,20],'#6e4333'); path([19,49,14,42,20,38],gold,3); poly([18,34,25,38,18,43],gold); return true;
      case 'mem_thief': rect(12,6,40,53,ink).rect(14,8,36,49,'#e3cfa1').rect(14,54,36,3,'#b99b6b'); rect(19,12,26,4,'#7d2230'); oval(32,30,9,10,'#6a5a4c'); rect(22,26,20,7,ink).rect(26,28,4,3,cream).rect(34,28,4,3,cream); gem(32,48,5,red); line(38,8,46,20,'#8d7a59',1.5); oval(32,8,2.6,2.6,red); return true;
      case 'mem_monster': rect(14,46,36,14,ink).rect(16,48,32,10,iron).rect(16,48,32,3,steel); rect(20,40,24,8,ink).rect(22,42,20,5,slate); poly([22,40,24,24,40,24,42,40],'#8a93a6'); oval(32,19,10,9,ink).oval(32,19,8.5,7.6,'#a9b4c2'); poly([23,17,15,9,26,12],'#a9b4c2'); poly([41,17,49,9,38,12],'#a9b4c2'); rect(27,17,4,3,ink).rect(34,17,4,3,ink); rect(26,51,12,4,gold); spark(50,30,4,gold); return true;
      case 'mem_days': oval(32,32,25,25,ink).oval(32,32,23,23,brass).oval(32,32,18,18,'#2b2438'); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7; oval(32 + 20.5 * Math.cos(a),32 + 20.5 * Math.sin(a),3,3,ink).oval(32 + 20.5 * Math.cos(a),32 + 20.5 * Math.sin(a),2.1,2.1,cream); } poly([36,14,22,35,31,35,27,50,43,28,34,28],ink); poly([35,17,25,33,33,33,30,45,40,30,32,30],orange); return true;
    }
    return false;
  }
