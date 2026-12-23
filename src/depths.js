  // "Próg głębi" (0.36.2): in the endless part the player picks one of three laws after wave 10 and then every 5 waves. A law
  // holds to the end of the run and always has a price. run.laws = the laws in force, run.lawOffers[wave] = what was offered.
  const YD_LAW_STEP = 5;
  const YD_LAWS = {
    deck:{name:['Pakt długiej talii','Pact of the Long Deck'], good:['Talia ma 1 miejsce więcej.','Your deck has 1 more slot.'], bad:['Gloomheart chce o 10% więcej.','The Gloomheart wants 10% more.'], take:() => { run.deckSize++; }, apply:m => { m.hungerK *= 1.1; }},
    crowd:{name:['Pakt tłumu','Pact of the Crowd'], good:['Chciwość +0,15.','Greed +0.15.'], bad:['W każdej fali przychodzi 1 bohater więcej.','1 more hero comes in every wave.'], party:true, crowd:1, apply:m => { m.lawGreed += .15; }},
    gears:{name:['Pakt ciężkich zębatek','Pact of Heavy Gears'], good:['Pułapki ranią o 20% mocniej.','Traps deal 20% more damage.'], bad:['Odnawiają się o 15% dłużej.','They recharge 15% slower.'], apply:m => { m.lawTrap *= 1.2; m.cooldown *= 1.15; }},
    pack:{name:['Pakt stada','Pact of the Pack'], good:['Ciosy potworów są o 25% mocniejsze.','Monster hits are 25% stronger.'], bad:['Karty w sklepie są o 15% droższe.','Shop cards cost 15% more.'], apply:m => { m.lawMon *= 1.25; m.shopDisc -= .15; }},
    whispers:{name:['Pakt szeptów','Pact of Whispers'], good:['Strach rośnie o 20% szybciej.','Fear grows 20% faster.'], bad:['Pułapki i potwory ranią o 10% słabiej.','Traps and monsters deal 10% less damage.'], apply:m => { m.fearMult *= 1.2; m.lawTrap *= .9; m.lawMon *= .9; }},
    market:{name:['Pakt targu','Pact of the Market'], good:['Karty w sklepie są o 20% tańsze.','Shop cards cost 20% less.'], bad:['Ulepszenia pułapek i potworów są o 15% droższe.','Trap and monster upgrades cost 15% more.'], apply:m => { m.shopDisc += .2; m.upgDisc -= .15; }},
    masons:{name:['Pakt kamieniarzy','Pact of the Masons'], good:['Kopanie pokojów i korytarzy jest tańsze o 6 Esencji.','Digging rooms and tunnels costs 6 Essence less.'], bad:['Złodziej rozbraja pułapki o 25% szybciej.','Thieves disarm traps 25% faster.'], apply:m => { m.digDiscount += 6; m.disarm *= .75; }},
    vault:{name:['Pakt skarbca','Pact of the Vault'], good:['Po każdej fali dostajesz 12 Esencji.','You get 12 Essence after every wave.'], bad:['Bohaterowie mają o 1 poziom więcej.','Heroes are 1 level higher.'], party:true, apply:m => { m.income += 12; m.lawLv += 1; }},
    feast:{name:['Pakt uczty','Pact of the Feast'], good:['Danina daje o 40% więcej Nasycenia.','The Tithe gives 40% more Satiety.'], bad:['Gloomheart chce o 8% więcej.','The Gloomheart wants 8% more.'], apply:m => { m.satietyK *= 1.4; m.hungerK *= 1.08; }},
    locks:{name:['Pakt zardzewiałych zamków','Pact of Rusty Locks'], good:['Złodziej rozbraja pułapki o połowę wolniej.','Thieves disarm traps 50% slower.'], bad:['Strach rośnie o 10% wolniej.','Fear grows 10% slower.'], apply:m => { m.disarm *= 1.5; m.fearMult *= .9; }}
  };
  for (const [id,W] of Object.entries(YD_LAWS)) { W.id = id; for (const k of ['name','good','bad']) W[k] = L(...W[k]); }
  const ydLawMods = m => { for (const id of run?.laws || []) YD_LAWS[id]?.apply(m); };
  const ydLawHit = kind => kind === 'trap' ? mods.lawTrap : kind === 'monster' ? mods.lawMon : 1;
  const ydLawCrowd = () => (run?.laws || []).reduce((n,id) => n + (YD_LAWS[id]?.crowd || 0),0);
  // The build phase of waves 11, 16, 21... opens with the choice.
  const ydLawWave = n => n > RUN_WAVES && (n - RUN_WAVES - 1) % YD_LAW_STEP === 0;
  function ydLawOffer(n) {
    run.lawOffers ||= {};
    if (run.lawOffers[n]) return run.lawOffers[n];
    const seen = new Set(Object.values(run.lawOffers).flat()), left = Object.keys(YD_LAWS).filter(id => !(run.laws || []).includes(id));
    const list = shuffle(left.filter(id => !seen.has(id))).concat(shuffle(left.filter(id => seen.has(id)))).slice(0,3);
    return run.lawOffers[n] = list;
  }
  const ydLawDue = () => !!run?.won && userStarted && !run.yd?.demo && fl?.phase === 'build' && ydLawWave(run.wave) && !(run.lawTaken || {})[run.wave] && ydLawOffer(run.wave).length > 0;
  function ydTakeLaw(id) {
    if (!ydLawDue() || !ydLawOffer(run.wave).includes(id)) return false;
    const W = YD_LAWS[id];
    (run.laws ||= []).push(id); (run.lawTaken ||= {})[run.wave] = id;
    W.take?.(); recomputeMods();
    if (W.party) { run.next = makeWave(run.wave); run.nextFor = run.wave; }   // the party was made before the choice
    setHint(waveHint()); sfx('omen'); saveRun('build');
    return true;
  }

  function ydLawRow(id, tag = 'div') {
    const W = YD_LAWS[id], b = el(tag,'law'), t = el('span','lawtx'), icon = ydProjectIcon('law_' + id);
    icon.setAttribute('aria-hidden','true');
    t.append(el('b','',W.name),el('span','good',W.good),el('span','bad',W.bad)); b.append(icon,t);
    return b;
  }
  function renderLaw(card) {
    const ids = ydLawOffer(run.wave), have = run.laws || [];
    card.append(el('div','sub',waveName()),el('h2','',L('Próg głębi','Threshold of the Deep')),
      el('p','lead',(have.length || Object.keys(run.lawOffers).length > 1 ? '' : L('Loch sięgnął głębiej, a głębia proponuje układ. Pakt to stała zasada: coś zyskujesz i coś za to oddajesz. ','The dungeon has reached deeper and the deep offers a deal. A pact is a lasting rule: you gain something and give something for it. ')) +
        L('Wybierz jeden pakt. Działa do końca runu, a następny wybór będzie za ' + YD_LAW_STEP + ' fal.','Pick one pact. It works until the end of the run, and the next choice comes in ' + YD_LAW_STEP + ' waves.')));
    card.append(el('p','note law-key',L('Zielona linia to zysk, czerwona pod nią to cena.','The green line is the gain, the red one below is the price.')));
    const box = el('div','lawlist');
    ids.forEach(id => {
      const b = ydLawRow(id,'button'); b.type = 'button'; b.dataset.law = id;
      b.addEventListener('click',() => { if (ydTakeLaw(id)) closeModal(); });
      box.append(b);
    });
    card.append(box);
    if (have.length) card.append(el('p','note',L('Już działają: ','Already in force: ') + have.map(id => YD_LAWS[id].name).join(', ') + '.'));
  }
