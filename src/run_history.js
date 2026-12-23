  // The last thirty runs on this device (0.37.0). They stay here: the cloud copy of an account has a fixed list of fields.
  const YD_HISTORY_MAX = 30, YD_HISTORY_KEY = window.YD.demo ? 'yatd15-history-demo' : 'yatd15-history';
  let ydHistoryCache = null;
  function ydHistory() {
    if (ydHistoryCache) return ydHistoryCache;
    let list = [];
    try { list = JSON.parse(localStorage.getItem(YD_HISTORY_KEY)) || []; } catch {}
    return ydHistoryCache = (Array.isArray(list) ? list : []).filter(r => r && r.v === 1 && Number.isFinite(r.at) && Array.isArray(r.waves));
  }
  function ydHistorySave(list) {
    ydHistoryCache = list.slice(0,YD_HISTORY_MAX);
    // Only the three newest runs keep their drawings. A full store drops them first.
    ydHistoryCache.forEach((r,i) => { if (i > 2) delete r.maps; });
    for (const n of [YD_HISTORY_MAX,10,3]) try {
      localStorage.setItem(YD_HISTORY_KEY, JSON.stringify(ydHistoryCache.slice(0,n))); return;
    } catch { ydHistoryCache.forEach(r => { delete r.maps; }); }
  }
  // One entry a run. The endless part of a won run updates the same entry.
  function ydHistoryAdd(end,tips,miss=[]) {
    const waves = run.waves, key = run.startedAt || 0;
    if (!waves.length || run.testGrant) return;
    const scores = {}; for (const w of waves) for (const [id,n] of ydWavePts(w)) if (n > 0) scores[id] = (scores[id] || 0) + n;
    const last = waves.at(-1);
    const entry = {v:1, key, at:Date.now(), end, won:!!run.won, ...(run.daily && {daily:run.daily.day, scored:!!run.daily.scored}), held:waves.filter(w => !w.partial && !ydWaveLost(w)).length, total:Math.round(run.total),
      rank:rankOf(run.total).i, sec:Math.round(waves.reduce((n,w) => n + (w.time || 0),0)), scared:waves.reduce((n,w) => n + (w.stats?.scared || 0),0), kills:waves.reduce((n,w) => n + (w.stats?.kills || 0),0),
      cls:last.crystalLost && last.heroes.find(h => h.out === 'crystal')?.type || null, deck:run.deck.slice(0,16), fused:(run.fused || []).slice(0,16),
      waves:waves.slice(-20).map(w => [w.wave, Math.round(w.score || 0), ydWaveLost(w) ? 1 : 0, w.omen || 0, (b => b?.bossKind || b?.boss || 0)(w.heroes.find(h => h.boss))]),
      best:Object.entries(scores).sort((a,b) => b[1] - a[1]).slice(0,5).map(([id,n]) => [id,Math.round(n)]), tips, miss,
      maps:waves.filter(w => w.raid).slice(-3).map(w => ({wave:w.wave, time:w.time, raid:w.raid}))};
    ydHistorySave([entry, ...ydHistory().filter(r => r.key !== key)]);
  }
  // Projects the advice asked for, from the newest runs. The research tree points at them.
  const ydMissing = ({top,rest},store) => [...new Set([...top,...rest].map(t => ydTipHelp(t.id,t.p,store)?.tree).filter(Boolean))].slice(0,4);
  function ydWanted(store=ydStore()) {
    const votes = {};
    ydHistory().filter(r => !r.daily).slice(0,5).forEach((r,i) => (r.miss || []).forEach((id,j) => { if (!store.owned.includes(id) && ydOfferable(id,store.owned)) votes[id] = (votes[id] || 0) + (5 - i) * (4 - j); }));
    return Object.keys(votes).sort((a,b) => votes[b] - votes[a]).slice(0,3);
  }

  /* ----- the list of runs ----- */
  const ydRunEnd = r => ({hunger:L('Głód','Hunger'), theft:L('Kradzież','Theft'), quit:L('Przerwany','Ended early'), win:L('Zwycięstwo','Victory'), demo:'Demo'})[r.end] || '';
  function ydHistoryStats(list) {
    const lost = list.filter(r => r.end === 'hunger' || r.end === 'theft'), count = (all,f) => { const o = {}; for (const r of all) for (const [k,n] of f(r)) if (k) o[k] = (o[k] || 0) + n; return Object.entries(o).sort((a,b) => b[1] - a[1])[0]; };
    const cause = count(lost,r => [[r.end,1]]), item = count(list,r => r.best || []), card = {};
    for (const r of list) for (const id of new Set(r.deck)) if (UPG[id]?.kind === 'card') { (card[id] ||= []).push(r.held); }
    const cards = Object.entries(card).filter(([,v]) => v.length >= 3).map(([id,v]) => [id,v.reduce((a,b) => a + b,0) / v.length]).sort((a,b) => b[1] - a[1])[0];
    const omen = count(list,r => (r.waves || []).filter(w => w[2] && w[3]).map(w => [w[3],1]));
    return {wins:list.filter(r => r.won).length, held:list.reduce((n,r) => n + r.held,0) / Math.max(1,list.length), cause:cause && [cause[0],Math.round(100 * cause[1] / lost.length)], item, card:cards, omen};
  }
  function renderRuns(card,m) {
    card.classList.add('rm-root'); card.dataset.page = 'runs';
    const list = ydHistory(), page = el('section','rh'), head = el('header','rm-head'), title = el('div'), body = el('div','rh-list'), foot = el('footer','rm-foot');
    title.append(el('span','',L('Na tym urządzeniu · ostatnie ','On this device · last ') + YD_HISTORY_MAX), el('h2','',L('Historia runów','Run history')));
    head.append(title); page.append(head,body,foot); card.append(page);
    ydButton(foot,'rh-back',L('Wróć','Back'),m.back,'yd-back');
    if (!list.length) body.append(el('p','rh-empty',L('Zagraj pierwszy run, a pojawi się tutaj.','Play your first run and it will show up here.')));
    else {
      const s = ydHistoryStats(list), stats = el('div','rh-stats'), stat = (value,name,art) => { const d = el('div'); if (art) d.append(art); d.append(el('b','',value),el('span','',name)); stats.append(d); };
      stat(s.wins + ' / ' + list.length, L('Wygrane','Wins'));
      stat(dec(s.held.toFixed(1)), L('Średnio obronionych fal','Waves held on average'));
      if (s.cause) stat(s.cause[1] + '%', L('Porażki: ','Defeats: ') + ydRunEnd({end:s.cause[0]}).toLowerCase());
      if (s.item) stat(ITEMS[s.item[0]]?.name || '', L('Najlepsza obrona','Best defense'), ITEMS[s.item[0]] && ydProjectIcon(s.item[0]));
      if (s.card) stat(UPG[s.card[0]].name, L('Najdalej z tą kartą','Furthest with this card'));
      if (s.omen && OMENS[s.omen[0]]) stat(OMENS[s.omen[0]].name, L('Najgroźniejszy omen','Deadliest omen'));
      body.append(stats);
      const top = Math.max(1,...list.flatMap(r => r.waves.map(w => w[1])));
      list.forEach((r,i) => {
        const row = el('article','rh-run' + (r.won ? ' rh-won' : '')), open = el('button','rh-open'), text = el('div'), bars = el('div','rh-bars');
        open.type = 'button'; row.dataset.end = r.end;
        text.append(el('b','',(r.daily ? L('Wyzwanie, ','Challenge, ') : '') + L('Fala ','Wave ') + (r.waves.at(-1)?.[0] || 0) + ' · ' + ydRunEnd(r)), el('span','',new Date(r.at).toLocaleDateString(L('pl-PL','en-GB'),{day:'numeric',month:'short'}) + ' · ' + r.total + L(' Esencji',' Essence') + ' · ' + (RANKS[r.rank]?.[1] || '')));
        for (const w of r.waves) { const b = el('i',w[2] ? 'lost' : ''); b.style.height = Math.max(6,100 * w[1] / top) + '%'; bars.append(b); }
        bars.setAttribute('aria-hidden','true');
        open.append(text,bars); row.append(open); body.append(row);
        const show = () => {
          const old = row.querySelector('.rh-more'); m.open = old ? null : r.key; open.setAttribute('aria-expanded',String(!old));
          if (old) return old.remove();
          const more = el('div','rh-more'), line = (a,b) => { const d = el('div','rm-line'); d.append(el('span','',a),el('b','',b)); more.append(d); };
          line(L('Obronione fale','Waves held'),r.held); line(L('Spłoszeni / zabici','Scared off / killed'),r.scared + ' / ' + r.kills); line(L('Czas najazdów','Raid time'),mmss(r.sec));
          const omens = r.waves.filter(w => OMENS[w[3]]).map(w => OMENS[w[3]].name);
          if (omens.length) line(L('Omeny','Omens'),[...new Set(omens)].join(', '));
          const best = (r.best || []).filter(([id]) => ITEMS[id]).slice(0,3).map(([id,n]) => ITEMS[id].name + ' ' + n);
          if (best.length) line(L('Najlepsza obrona','Best defense'),best.join(', '));
          const deck = r.deck.filter(id => UPG[id]);
          if (deck.length) {
            const hand = el('div','rh-deck');
            for (const id of deck) { const d = el('div','rf-card'), fused = r.fused.includes(id); ydInspectCard(d,id,() => ({fused,badge:L('Talia na koniec runu','Final deck')})); const art = ART.cardImg(id,false,true,fused); art.alt = UPG[id].name; d.append(art); hand.append(d); }
            more.append(hand);
          }
          if (ydRaidMaps(r.maps).length) ydButton(more,'',L('Mapa najazdu','Raid map') + ' ›',() => ydOpenRaidMap(r.maps,r.maps.at(-1).wave,() => openModal(m)),'rf-link');
          row.append(more);
        };
        open.setAttribute('aria-expanded','false'); open.addEventListener('click',show);
        if (m.open === r.key) show();
      });
    }
    ydScroller(body);
    $('#overlay').hidden = false;
  }
