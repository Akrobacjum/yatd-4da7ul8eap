  // "Gildia" (0.36.2): the sixth branch of the research tree. It gives knowledge about bosses, omens, returning heroes and the
  // endless part, never power. Nothing here is placed in the dungeon, so an entry is a tool nobody can select.
  const YD_GUILD = {
    g_calendar:{base:8, name:['Kalendarz wypraw','Raid Calendar'], tag:['następne fale','coming waves'], desc:['Zwiad pokazuje wielkość drużyny i głód Gloomhearta na 3 następne fale.','Scouting shows the party size and the hunger of the Gloomheart for the next 3 waves.']},
    g_bounty:{base:8, name:['List gończy','Wanted Poster'], tag:['następny boss','next boss'], desc:['Zwiad pokazuje z wyprzedzeniem, który boss przyjdzie i w której fali.','Scouting shows in advance which boss comes and in which wave.']},
    g_dossier:{base:9, name:['Akta bossów','Boss Files'], tag:['zdolność i słabość','ability and weakness'], desc:['Pokazują zdolność i słaby punkt każdego bossa. Zwiad dodaje je do listu gończego.','Show the ability and the weak spot of every boss. Scouting adds them to the wanted poster.']},
    g_trophies:{base:8, name:['Trofea bossów','Boss Trophies'], tag:['kolekcja','collection'], desc:['Zbiór bossów, których udało Ci się zabić.','A collection of the bosses you have killed.']},
    g_seer:{base:10, name:['Szklana kula','Crystal Ball'], tag:['następny omen','next omen'], desc:['Zwiad pokazuje następny omen do 3 fal wcześniej.','Scouting shows the next omen up to 3 waves ahead.']},
    g_signs:{base:8, name:['Księga znaków','Book of Signs'], tag:['kolekcja','collection'], desc:['Zbiór omenów, pod którymi udało Ci się obronić falę.','A collection of the omens under which you held a wave.']},
    g_debts:{base:9, name:['Księga długów','Ledger of Debts'], tag:['kto wróci','who returns'], desc:['Zwiad pokazuje bohaterów, którzy uciekli i wrócą, oraz najbliższą falę ich powrotu.','Scouting lists the heroes who got away and will return, with the earliest wave of their return.']},
    g_depths:{base:14, name:['Sonda głębin','Depth Probe'], tag:['pakty głębi','pacts of the deep'], desc:['Od 8. fali zwiad pokazuje, jakie pakty głębi dostaniesz do wyboru. Pakt to stała zasada z zyskiem i ceną, wybierana co 5 fal po wygranej. Tu przeczytasz wszystkie 10.','From wave 8 scouting shows which pacts of the deep you will choose from. A pact is a lasting rule with a gain and a price, picked every 5 waves after a victory. Read all 10 of them here.']},
    g_ranks:{base:9, name:['Tablica rang','Board of Ranks'], tag:['rangi','ranks'], desc:['Pokazuje wszystkie rangi lochu, Twój rekord i ile brakuje do następnej.','Shows every dungeon rank, your record and what is missing to the next one.']}
  };
  for (const [id,G] of Object.entries(YD_GUILD)) {
    ITEMS[id] = {name:L(...G.name), tag:L(...G.tag), desc:L(...G.desc), cost:0, slot:'guild', tool:true, guild:true};
    TOOLS[id] = 1;
  }
  const ydKnows = id => !!run && !run.yd?.demo && run.unlocked.has(id);

  /* ----- what scouting adds ----- */
  function ydGuildNotes(wave) {
    const out = [], add = (heading,...rows) => { if (!rows.length) return; const box = el('section','scout-note guild-note'); box.append(el('h3','',heading),...rows); out.push(box); }, p = (text,cls='') => el('div',cls,text);
    if (run.tutorial) return out;
    if (ydKnows('g_calendar')) add(ITEMS.g_calendar.name,...[1,2,3].map(k => wave + k).filter(n => run.won || n <= RUN_WAVES).map(n => p(L('Fala ','Wave ') + n + L(': bohaterowie ',': heroes ') + Math.min(6,waveSize(n) + ydLawCrowd()) + L(', głód ',', hunger ') + hungerNeed(n) + (bossOf(n) ? L(', boss',', boss') : '') + '.')));
    if (ydKnows('g_bounty')) {
      const n = Math.ceil((wave + 1) / 5) * 5, B = (run.won || n <= RUN_WAVES) && YD_BOSSES[ydBossKind(n)];
      if (B) add(ITEMS.g_bounty.name,p(B.name[0] + L(', fala ',', wave ') + n + '.'),...(ydKnows('g_dossier') ? [p(B.rule),p(L('Słaby punkt: ','Weak spot: ') + B.weak,'weak')] : []));
    }
    if (ydKnows('g_seer')) {
      const n = [1,2,3].map(k => wave + k).find(k => (run.won || k <= RUN_WAVES) && omenOf(k)), O = OMENS[run.omens?.[n]];
      if (O) add(ITEMS.g_seer.name,p(O.name + L(', fala ',', wave ') + n + '.'),p(O.text));
    }
    if (ydKnows('g_debts')) {
      const back = (run.returners || []).filter(r => !r.used && r.back > wave).sort((a,b) => a.back - b.back).slice(0,4);
      if (back.length) add(ITEMS.g_debts.name,...back.map(r => p([].concat(r.nm || HEROES[r.type].name[r.female ? 1 : 0])[0] + ', ' + HEROES[r.type].name[r.female ? 1 : 0] + L(': najwcześniej fala ',': wave ') + r.back + L('',' at the earliest') + '.')));
    }
    if (ydKnows('g_depths') && wave >= 8) {
      const n = [0,1,2,3,4,5].map(k => Math.max(RUN_WAVES + 1,wave) + k).find(k => ydLawWave(k) && !(run.lawTaken || {})[k]), ids = n ? ydLawOffer(n) : [];
      if (ids.length) add(ITEMS.g_depths.name + L(', fala ',', wave ') + n,...ids.map(id => ydLawRow(id)));
    }
    return out;
  }

  /* ----- the chronicle: collections shown in the office ----- */
  // p.career also keeps plain counters: m_boss_<kind>, m_omen_<id>, m_law_<id> and m_rank (the best total of a run).
  const ydLedgerKey = key => { const [,kind,id] = /^m_(boss|omen|law)_(\w+)$/.exec(key) || []; return ['m_rank','m_daily','m_streak','m_daywave'].includes(key) || kind === 'boss' && !!YD_BOSSES[id] || kind === 'omen' && !!OMENS[id] || kind === 'law' && !!YD_LAWS[id]; };
  const ydLedgerKinds = (career,kind) => Object.keys(career).filter(k => k.startsWith('m_' + kind + '_') && career[k] > 0).length;
  function ydCreditLedger(p) {
    if (!run || run.testGrant) return;
    const c = p.career, up = key => { c[key] = ydNat(c[key]) + 1; }, held = !ydDefeated();
    for (const h of fl.heroes || []) if (h.boss && h.dead) up('m_boss_' + (h.bossKind || h.boss));
    const omen = run.omens?.[run.wave]; if (held && OMENS[omen]) up('m_omen_' + omen);
    const law = run.lawTaken?.[run.wave]; if (YD_LAWS[law]) up('m_law_' + law);
    c.m_rank = Math.max(ydNat(c.m_rank),Math.round(run.total + (held ? 0 : fl.score || 0)));
  }
  const YD_CHRONICLE = {
    g_dossier:(body) => { for (const [kind,B] of Object.entries(YD_BOSSES)) body.append(ydChronicleRow(ydBossFigure(kind),B.name[0],B.rule,L('Słaby punkt: ','Weak spot: ') + B.weak)); },
    g_trophies:(body,c) => { for (const [kind,B] of Object.entries(YD_BOSSES)) { const n = ydNat(c['m_boss_' + kind]); body.append(ydChronicleTile(ydBossFigure(kind),n ? B.name[0] : '?',n,L('Pokonania: ','Defeats: ') + n)); } },
    g_signs:(body,c) => { for (const [id,O] of Object.entries(OMENS)) { const n = ydNat(c['m_omen_' + id]), im = el('img','ch-sign'); im.src = ART.omen(id); im.alt = ''; body.append(ydChronicleTile(im,n ? O.name : '?',n,L('Obronione fale: ','Waves held: ') + n)); } },
    g_depths:(body,c) => { for (const id of Object.keys(YD_LAWS)) { const row = ydLawRow(id), n = ydNat(c['m_law_' + id]); if (n) row.lastChild.append(el('span','ch-n',L('Zawarte: ','Made: ') + n)); body.append(row); } },
    g_ranks:(body,c) => {
      const best = ydNat(c.m_rank), at = rankOf(best);
      body.append(el('p','ch-lead',L('Najlepszy run: ','Best run: ') + best + L(' Esencji',' Essence') + (at.next ? L('. Do następnej rangi brakuje: ','. Missing to the next rank: ') + (at.next[0] - best) + '.' : '.')));
      RANKS.forEach(([need,name],i) => { const row = el('div','ch-rank' + (i <= at.i ? ' on' : '') + (i === at.i ? ' now' : '')); row.append(el('i','',i <= at.i ? '✓' : ''),el('b','',name),el('span','',need + L(' Esencji',' Essence'))); body.append(row); });
    }
  };
  function ydBossFigure(kind) {
    const B = YD_BOSSES[kind], type = B.type || (B.of === 'final' ? 'paladin' : 'warrior'), e = {type, female:!!B.female, boss:B.of, lvl:9, seed:ART.hash(kind), inv:[]};
    if (B.type) e.bossKind = kind;
    const pic = ydPortrait(e); pic.setAttribute('aria-hidden','true'); return pic;
  }
  function ydChronicleRow(pic,name,...lines) { const row = el('article','ch-row'), t = el('div'); t.append(el('b','',name),...lines.map((x,i) => el('span',i ? 'weak' : '',x))); row.append(pic,t); return row; }
  function ydChronicleTile(pic,name,n,note) { const d = el('div','ch-tile' + (n ? ' on' : '')); d.append(pic,el('b','',name),el('span','',n ? note : L('Jeszcze nieznane','Not met yet'))); return d; }
  function ydChronicle(card,id,back) {
    const pane = ydPane(card,'chronicle',(ITEMS[id] || YD_MEMORY[id]).name), body = el('div','yd-scroll ch-body ch-' + id.slice(2)), button = pane.querySelector('#yd-back'), fresh = button.cloneNode(true);
    fresh.addEventListener('click',back); button.replaceWith(fresh);
    YD_CHRONICLE[id](body,ydReadProfile().career || {}); pane.insertBefore(body,fresh); ydScroller(body); fresh.focus({preventScroll:true});
  }

  /* ----- pictures: the nine entries and the ten laws, on the 64-unit board of ydMiniature ----- */
  function ydGuildIcon(type,K) {
    const {g, rect, poly, line, oval, path, plate, skull, eye, spark, coin, rivet, gem} = K, {ink, slate, iron, steel, edge, oak, wood, brass, gold, cream, red, orange, mint, lilac, blue} = K.C;
    const paper = (x,y,w,h) => { rect(x - 2,y - 2,w + 4,h + 4,ink).rect(x,y,w,h,'#e3cfa1'); rect(x,y + h - 3,w,3,'#b99b6b'); };
    const text = (x,y,w,n) => { for (let i = 0; i < n; i++) rect(x,y + i * 5,i % 2 ? w * .7 : w,2,'#8d7a59'); };
    switch (type) {
      case 'g_calendar': paper(11,12,42,44); rect(11,12,42,11,red).rect(11,20,42,3,'#7d2230'); for (const x of [20,32,44]) { rect(x - 3,6,6,12,ink).rect(x - 1,7,3,10,steel); }
        for (let i = 0; i < 9; i++) rect(16 + (i % 3) * 13,28 + Math.floor(i / 3) * 9,8,6,i === 4 ? red : '#b99b6b'); path([31,38,34,42,41,32],ink,3); return true;
      case 'g_bounty': paper(14,8,36,49); rect(19,13,26,4,'#5a3428'); skull(32,31,.72); coin(26,49,.9); coin(38,49,.9); oval(32,8,3.6,3.6,ink).oval(32,8,2.6,2.6,red); return true;
      case 'g_dossier': rect(8,15,49,41,ink).rect(10,20,45,34,'#8f5c33').rect(10,16,20,6,'#8f5c33').rect(10,24,45,30,'#b5793f'); paper(17,10,30,30); eye(32,20,.55,red); text(21,30,22,2); rect(10,38,45,16,'#c98c4c').rect(10,38,45,2,'#e6b271'); rect(25,43,16,6,cream); return true;
      case 'g_trophies': poly([13,8,51,8,51,34,32,58,13,34],ink); poly([15,10,49,10,49,33,32,55,15,33],oak); poly([18,13,46,13,46,32,32,50,18,32],wood); skull(32,29,.95); poly([20,17,18,7,26,12,32,4,38,12,46,7,44,17],ink); poly([22,16,21,10,27,14,32,7,37,14,43,10,42,16],gold); return true;
      case 'g_seer': poly([16,58,20,46,44,46,48,58],ink); poly([19,56,22,48,42,48,45,56],brass); oval(32,28,21,21,ink); oval(32,28,19,19,'#3d2a63'); oval(30,25,15,14,'#6a4aa3'); eye(32,29,.62,lilac); oval(24,17,5,3,cream); spark(51,10,5,cream); spark(11,14,4,lilac); return true;
      case 'g_signs': poly([6,14,30,18,32,20,34,18,58,14,58,52,34,56,32,58,30,56,6,52],ink); poly([8,17,30,20,30,54,8,50],'#e3cfa1'); poly([56,17,34,20,34,54,56,50],'#cdb585'); oval(19,30,7,7,'#673d88').oval(22,28,6,6,'#e3cfa1'); spark(45,30,7,red); text(12,42,14,2); text(38,42,14,2); return true;
      case 'g_debts': rect(12,8,42,50,ink).rect(14,10,38,46,'#5a2330').rect(14,10,6,46,'#7d2f3f'); paper(24,16,23,18); path([28,22,43,22],red,2); path([28,28,39,28],'#8d7a59',2); coin(30,46,1); coin(41,44,1); coin(36,50,1); return true;
      case 'g_depths': oval(32,46,25,13,ink).oval(32,46,22,10,'#1a1230').oval(32,48,15,6,'#673d88').oval(32,49,8,3,'#b184e3'); line(32,2,32,34,ink,5); for (let i = 0; i < 6; i++) rect(30,3 + i * 5,4,3,i % 2 ? brass : gold); poly([25,32,39,32,32,48],ink); poly([28,34,36,34,32,44],steel); return true;
      case 'g_ranks': rect(8,10,48,46,ink).rect(10,12,44,42,oak).rect(13,15,38,36,'#7d4a38'); [[17,42,8,mint],[28,34,8,steel],[39,25,8,gold]].forEach(([x,y,w,k]) => rect(x - 1,y - 1,w + 2,51 - y,ink).rect(x,y,w,49 - y,k)); gem(43,19,4,red); rivet(13,15,1.4); rivet(51,15,1.4); return true;
      case 'law_deck': [[-.38,14],[0,24],[.38,34]].forEach(([a,x],i) => { g.save(); g.translate(x + 8,34); g.rotate(a); rect(-11,-20,22,36,ink).rect(-9,-18,18,32,i === 1 ? '#7d2f3f' : '#5a2330').rect(-7,-16,14,28,i === 1 ? gold : brass).rect(-5,-14,10,24,'#3a1524'); g.restore(); }); spark(32,26,5,cream); return true;
      case 'law_crowd': [[17,28,steel,.8],[47,28,mint,.8],[32,33,gold,1]].forEach(([x,y,k,s]) => { oval(x,y + 25 * s,14 * s,13 * s,ink).oval(x,y + 25 * s,12 * s,11 * s,k); oval(x,y,10 * s,10 * s,ink).oval(x,y,8.4 * s,8.4 * s,'#d8ae88'); poly([x - 9 * s,y - 1,x - 8 * s,y - 9 * s,x,y - 13 * s,x + 8 * s,y - 9 * s,x + 9 * s,y - 1,x,y - 4],k); }); rect(0,58,64,6,'#00000000'); return true;
      case 'law_gears': [[24,27,17,steel],[45,45,11,brass]].forEach(([x,y,r,k]) => { g.save(); g.translate(x,y); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); rect(-4,-r - 5,8,9,ink).rect(-2.5,-r - 3.5,5,8,k); } g.restore(); oval(x,y,r,r,ink).oval(x,y,r - 2,r - 2,k).oval(x,y,r * .42,r * .42,ink); }); return true;
      case 'law_pack': oval(32,41,14,12,ink).oval(32,41,12,10,'#b0533a'); [[15,28],[26,18],[39,18],[50,28]].forEach(([x,y]) => { poly([x - 3,y - 8,x,y - 17,x + 3,y - 8],cream); oval(x,y,6.5,8.5,ink).oval(x,y,5,7,'#b0533a'); }); return true;
      case 'law_whispers': poly([10,18,32,8,54,18,50,42,32,58,14,42],ink); poly([13,20,32,11,51,20,47,41,32,54,17,41],'#d9d3e6'); poly([32,11,51,20,47,41,32,54],'#a99cc4'); poly([18,26,28,29,26,34,19,32],ink); poly([46,26,36,29,38,34,45,32],ink); poly([24,41,32,45,40,41,36,48,28,48],ink); path([3,20,7,26,3,32],lilac,2.4); path([61,20,57,26,61,32],lilac,2.4); return true;
      case 'law_market': line(32,8,32,54,ink,6); line(32,8,32,54,brass,3.5); line(11,17,53,17,ink,6); line(11,17,53,17,gold,3); for (const x of [13,51]) { path([x,17,x - 9,38],steel,1.6); path([x,17,x + 9,38],steel,1.6); poly([x - 11,38,x + 11,38,x + 6,46,x - 6,46],ink); poly([x - 9,39,x + 9,39,x + 5,44,x - 5,44],brass); } coin(13,36,.8); gem(51,34,4,red); plate(21,54,22,5,gold,brass); return true;
      case 'law_masons': for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r === 0); i++) plate(8 + i * 17 + (r % 2 ? 0 : 8),30 + r * 10,15,8,steel,iron); line(16,40,46,10,ink,7); line(16,40,46,10,wood,4); path([30,6,44,8,55,20],ink,8); path([30,6,44,8,55,20],steel,5); path([31,5,44,7],edge,1.6); return true;
      case 'law_vault': rect(8,10,48,46,ink).rect(10,12,44,42,iron).rect(10,12,44,3,steel); oval(32,33,15,15,ink).oval(32,33,13,13,brass).oval(32,33,8,8,slate); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(32 - 12 * Math.cos(a),33 - 12 * Math.sin(a),32 + 12 * Math.cos(a),33 + 12 * Math.sin(a),gold,2.6); } for (const y of [20,46]) { rect(4,y - 4,7,8,ink).rect(5,y - 3,5,6,steel); } return true;
      case 'law_feast': poly([12,14,52,14,46,34,36,40,36,50,46,54,46,58,18,58,18,54,28,50,28,40,18,34],ink); poly([15,16,49,16,44,33,34,38,34,52,42,56,22,56,30,52,30,38,20,33],gold); oval(32,16,18,5,ink).oval(32,16,16,3.6,red); poly([20,20,25,20,27,32,23,31],cream); poly([32,24,36,29,32,35,28,29],red); return true;
      case 'law_locks': path([20,30,20,18,26,10,38,10,44,18,44,30],ink,9); path([20,30,20,18,26,10,38,10,44,18,44,30],'#8d6a58',5); rect(11,27,42,31,ink).rect(13,29,38,27,'#9b5a37').rect(13,29,38,4,'#c17c4c'); oval(20,48,4,3,'#6b3a28').oval(43,39,4,3,'#6b3a28').oval(41,51,3,2,'#6b3a28'); oval(32,40,4.6,4.6,ink); poly([30,41,34,41,36,51,28,51],ink); return true;
    }
    return false;
  }
