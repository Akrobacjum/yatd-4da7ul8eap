
'use strict';
module.exports=({put,before,after,range})=>{
 // Daily status reflects the active slot and UTC eligibility. It never writes
 // to either campaign or daily storage.
 put("return sv ? L('w toku, fala ','in progress, wave ') + sv.run.wave : row ? L('wynik ','score ') + row.held + '/' + RUN_WAVES :",
 `return sv ? (sv.run.daily?.scored?L('Próba · fala ','Attempt · wave '):L('Trening · fala ','Practice · wave ')) + sv.run.wave : row ? L('Trening · wynik ','Practice · score ') + row.held + '/' + RUN_WAVES :`);
 put(`!eligible ? L('Trening','Practice') : L('Rozpocznij','Begin')`,`!eligible ? L('Trenuj','Practise') : L('Rozpocznij','Begin')`);
 put(`L('Kontynuuj, fala ','Continue, wave ') + sv.run.wave`,`(sv.run.daily?.scored?L('Kontynuuj próbę · ','Resume attempt · '):L('Wznów trening · ','Resume practice · ')) + sv.run.wave+'/'+RUN_WAVES`);
 put(`L('Możesz trenować bez nagrody.','You can still practise without rewards.')`,`L('Trening powtarza dzisiejszy układ bez kolejnej nagrody.','Practise on the same layout without another reward.')`);
 put("row.held + '/' + RUN_WAVES : L('nowe, zostało ','new, ') + ydDailyLeft()", "row.held + '/' + RUN_WAVES : (ydDailyScorable(b,ydDayKey())?L('Nowe, zostało ','New, '):L('Trening, zostało ','Practice, ')) + ydDailyLeft()");
 put("L('Porzuć próbę i zacznij od nowa','Discard attempt and restart')","eligible?L('Porzuć trening i zacznij próbę','End practice and start attempt'):L('Porzuć i zacznij trening','Drop it and practise')");
 // Share the build action's existing second row with the selected tile.
 // Nothing is painted on the grid, a room or a placed object.
 before("  const reachOf = t =>",`
  TAG_REACH.far.push('harpoon','sling','ampoule','bellows','hive','banshee','toad','salamander','scribe','vulture');
  TAG_REACH.area.push('knocker','censer','wick','still','drummer');
  TAG_REACH.tile.push('stocks','press','brand','grate','threshold','leeches','briar','inkwell','chalice','maw','scale');
 `);
 before('  function updateAction() {',`
  function motion399(t){
    return YD_HUNTER[t]?L('Pościg','Pursuit'):YD_PATROL[t]||DRIFT[t]?'Patrol':L('Posterunek','Guard')
  }
  function earn399(n,expense=0){
    if(typeof balance399==='function')return balance399(n,expense).earn;
    const rate=mods.stoneHeart?.75:1,paid=fl.phase==='raid'?fl.fed||0:0;
    return Math.max(0,Math.ceil((hungerNeed(n)-paid-Math.max(0,fl.essence-expense)/rate-1e-9)*100)/100)
  }
  function payment399(n,expense=0){
    const missing=earn399(n,expense);
    return missing?L('Zdobądź ≥ ','Earn ≥ ')+dec(missing)+' E':L('Głód pokryty','Hunger covered')
  }
  function buildChoice399(t){
    if(!t||!ITEMS[t]||MODES[t]||!onbOk(t)||!isOpenT(t))return '';
    const price=costOf(t),p=price+' E · ',exact=n=>dec(Math.floor((n+1e-9)*100)/100);
    if(t==='dig'||t==='tunnel'){
      if(price>fl.essence)return p+L('Brak ','Short ')+dec(Math.ceil((price-fl.essence)*100-1e-8)/100)+' E';
      return price+' E → '+exact(fl.essence-price)+' E · '+payment399(run.wave,price);
    }
    if(t==='demolish')return L('Zasyp pokój lub korytarz','Fill in a room or passage');
    if(t==='expand')return L('Koszt przy każdym pokoju','Cost shown on each room');
    if(t==='crate')return p+L('Blokuje pole · podpora','Blocks tile · support');
    if(t==='loot')return p+L('Widoczne w pokoju','Seen in this room');
    if(LOOT_KIND[t])return p+(ITEMS[t].rarity>=3?L('Widać z daleka','Visible from afar'):ITEMS[t].rarity===2?L('Widać z sąsiedniej sali','Seen from next room'):L('Widać w pokoju','Seen in this room'));
    if(MONSTERS[t])return p+motion399(t);
    if(TRAPS[t])return p+(({near:L('Zwarcie','Melee'),far:L('Dystans','Ranged'),area:L('Obszar','Area'),tile:L('Jedno pole','One tile')})[reachOf(t)]||ITEMS[t].tag);
    if(BUILDINGS[t])return p+(SOFT_BUILD[t]?L('Przejście wolne','Passable'):L('Blokuje pole','Blocks a tile'));
    if(KINDS[t]||ROOMTYPES[t]){
      const special=heartCost81(t);
      return p+(special!=null&&price!==special?L('Serce ','Heart ')+special+' E':L('Bez zajmowania pola','Uses no tile'))
    }
    return p+ITEMS[t].name;
  }
  function trapStatus399(it){
    if(it.disabled||it.worn||it.broken)return L('Nieaktywna','Inactive');
    if(it.sleep)return L('Uśpiona','Asleep');
    if(it.muted38===run.wave)return L('Wyciszona do końca fali','Silenced until the wave ends');
    if(it.jamUntil>fl.time)return L('Zablokowana · ','Jammed · ')+dec(Math.ceil((it.jamUntil-fl.time)*10)/10)+' s';
    if(it.cd>0)return L('Odnowienie · ','Cooldown · ')+dec(Math.ceil(it.cd*10)/10)+' s';
    return L('Gotowa','Ready')
  }
 `);
 put(`const motion = YD_HUNTER[t] ? L('Pościg', 'Pursuit') : YD_PATROL[t] || DRIFT[t] ? 'Patrol' : L('Posterunek', 'Guard');`,`const motion=motion399(t);`);
 put(`if (fl && fl.phase === 'build') updateAction();`,`if (fl && (fl.phase==='build'||fl.phase==='raid'&&paused&&trayIsOpen())) updateAction();`);
 range(`      if (need > 0) { actLabel(b, L('Wypuść falę `,`      return;
    }
    if (fl.phase === 'raid') {   // v14`,`
      const choice=buildChoice399(selected);
      const recap=need>0?L('Głód ','Hunger ')+need+' · '+payment399(run.wave):nH+' · '+left+' E';
      actLabel(b,L('Wypuść falę ','Release wave ')+run.wave,choice||recap);
      if(b.title!==recap)b.title=recap;
      const sm=b.querySelector('small');if(sm)sm.classList.toggle('low',!choice&&need>0&&reserveLow());
 `);
 put("if (paused && trayIsOpen()) { actLabel(b, L('Pauza', 'Paused'), PC() ?", "if (paused && trayIsOpen()) { actLabel(b, L('Pauza', 'Paused'), buildChoice399(selected)|| (PC() ?");
 put(`'Tap: move · 2×: upgrade')); return; }`,`'Tap: move · 2×: upgrade'))); return; }`);
 after('    if(b.dataset.chase)delete b.dataset.chase;',`if(!build&&b.title)b.removeAttribute('title');`);
 put("if(LOOT_KIND[t]&&t!=='bait')fine.push", "if(LOOT_KIND[t]&&!['bait','forgery','purse'].includes(t))fine.push");
 // Price and target are checked both on opening and on following advice.
 // Never suggest a tile the approaching party cannot reach.
 before('    fl.stats.unspentAsk = (fl.stats.unspentAsk || 0) + 1;',`
    const choices399=suggestBuys(e-(run.oneHeart?hungerReserve(run.wave):0));
    if(!choices399.length)return false;
 `);
 put("openModal({ type: 'unspent', e, ch });","openModal({ type: 'unspent', e, ch,choices399 });");
 put("const sg = suggestBuys(m.e - reserve);",`const sg=m.choices399||suggestBuys(m.e-reserve);`);
 after("  function suggestBuys(e) {\n    if (!run || !fl) return [];",`
    e=Math.min(e,Math.floor(fl.essence)-(run.oneHeart?hungerReserve(run.wave):0));
    if(!(e>0)||fl.phase!=='build')return [];
    const reachable=bfs(fl.ent.x,fl.ent.y,{noDanger:true}).dist;
    const valid=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH&&reachable[y*WW+x]>=0;
 `);
 put(`        if (!canPlace(t, x, y)) continue;
        spots++;`,`        if (!canPlace(t, x, y)) continue;
        if(!valid(x,y)&&!(ACTIVE[t]&&areaOf({type:t,x,y,lvl:1}).some(([u,v])=>valid(u,v)))&&
           !(MONSTERS[t]&&DIRS.some(([dx,dy])=>valid(x+dx,y+dy))))continue;
        spots++;`);
 before('      keep(); fl.stats.unspentPick = t; closeModal();',`      if(!suggestBuys(Math.floor(fl.essence)-reserve).some(c=>c.t===t)){closeModal();updateTray();return}
 `);
 // Inspecting a trap and choosing its third level.
 after(`head.append(el('h2',null,T.name+(up?' '+['','I','II','III'][lvl]+(lvl===3?' '+(it.branch||'A'):''):'')));
    card.append(head);`,`
    if(TRAPS[it.type])card.append(el('p','note trap-status399',trapStatus399(it)));`);
 put("up ? (block || status) + ' · ' + Math.floor(buyingPower392())",`up ? (block || (TRAPS[it.type]?L('Dostępne','Available'):status)) + ' · ' + Math.floor(buyingPower392())`);
 put(`L('Wybierz cechę', 'Pick a trait')`,`L('Wybierz cechę III A lub III B', 'Choose trait III A or III B')`);
 put(`k + ': ' + t[0], t[1], () => { if (many ?`, `k+' · '+(it.type==='spikes'?(k==='A'?L('Krwawienie · 7 s','Bleeding · 7 s'):L('Blokada ruchu · 1 s','Root · 1 s')):t[0]), t[1], () => { if (many ?`);
 // The old linear multipliers only describe 398 units. Most of the new
 // ranks change a specific duration, hit or trigger instead.
 put("L('Moc teraz: ', 'Power now: ') + (TRAPS[it.type] ? '×' + fmt2(LVL_POW[lvl]) : L('HP i siła ×', 'HP and strength ×') + fmt2(LVL_MON[lvl])) + '. '",
    "(V8_DEFENDER(it.type)?'':L('Moc teraz: ', 'Power now: ') + (TRAPS[it.type] ? '×' + fmt2(LVL_POW[lvl]) : L('HP i siła ×', 'HP and strength ×') + fmt2(LVL_MON[lvl])) + '. ')");
 put("L('moc ×', 'power ×') + fmt2(TRAPS[it.type] ? LVL_POW[next] : LVL_MON[next])",
    "V8_DEFENDER(it.type)?L('poziom II','level II'):L('moc ×', 'power ×') + fmt2(TRAPS[it.type] ? LVL_POW[next] : LVL_MON[next])");
 before("      const ub = btn('primary', L('Ulepsz → ', 'Upgrade → ') + next",`
      if(next===2&&V8_DEFENDER(it.type))card.appendChild(el('p','note rank-preview399','II · '+V8_CATALOG[it.type].ii));
 `);
 put(`L('Ten sam wzrost mocy, inny wygląd i zdolność.', "Same power boost, different looks and abilities.")`,
    `L('Oba warianty zachowują ulepszenie poziomu II.', 'Both choices keep the level II upgrade.')`);
 // Passage, breach and discovery.
 put(`el('h2', null, ITEMS.secret.name)`,`el('h2',null,!found?L('Gildia widzi ścianę','The guild sees a wall'):build?L('Gildia zna przejście','The guild knows the passage'):L('Drużyna zna przejście','The party found the passage'))`);
 put(`L('Usuń ścianę', 'Remove wall'), gain(back)`,`L('Otwórz korytarz', 'Open corridor'), gain(back)`);
 after(`    const price = breachPatchCost(), next = breachPatchCost(run.wave + 1);`,`
    const missing399=Math.max(0,Math.ceil((price-fl.essence)*100-1e-8)/100);
    if(!missing399)card.append(el('p','note',L('Po naprawie · ','After repairs · ')+payment399(run.wave,price)));
 `);
 range(`pb.disabled = true; pb.querySelector('span').textContent = price`, `    row.appendChild(pb); row.appendChild(btn('', L('Zostaw', 'Leave it')`,`
      pb.disabled=true;pb.querySelector('span').textContent=price+' E · '+L('brak ','short ')+dec(missing399)+' E';
    }
`);
 put(`row.appendChild(pb); row.appendChild(btn('', L('Zostaw', 'Leave it'), B.fresh ? L('wejdą tędy', 'they enter here') : L('niech wybierają', 'let them choose')`,`row.appendChild(pb); row.appendChild(btn('', L('Zostaw wyłom', 'Leave breach open'), B.fresh ? L('Drużyna wejdzie tędy', 'The party will enter here') : L('Drużyna wybierze drogę', 'The party chooses its route')`);
 after(`card.append(el('p','lead',ydSiteRules38[i]));`,`
    card.append(el('p','note',L('Efekt działa na intruzów. Zasypanie wyłączy go na resztę wyprawy.','This affects intruders. Filling it in removes the effect for the rest of the run.')));
 `);
 put("L('Nie zajmuje pola budowy.','Uses no building slot.')","L('Efekt zostaje, pole jest wolne.','Keep the effect and the building slot.')");
 put("L('Na stałe wyłącza efekt.','Permanently removes this effect.')","L('Zwykły pokój do końca wyprawy.','An ordinary room for the rest of the run.')");
 put("el('span','good',W.good),el('span','bad',W.bad)","el('span','good',L('Zysk · ','Gain · ')+W.good),el('span','bad',L('Koszt · ','Cost · ')+W.bad)");
 put(`el('h2','',L('Próg głębi','Threshold of the Deep'))`,`el('h2','',L('Pakt do końca wyprawy','Pact for the rest of this run'))`);
 put(`  card.append(el('p','note law-key',L('Zielona linia to zysk, czerwona pod nią to cena.','The green line is the gain, the red one below is the price.')));`,``);
};
