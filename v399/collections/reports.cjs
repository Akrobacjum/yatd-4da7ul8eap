
'use strict';
module.exports=({fix,before,after,maybe,get})=>{
 fix("const title = fl.crystalLost ? L('Gloomheart traci 1 PŻ','Gloomheart loses 1 HP')", "const title = H?.starved?L('Gloomheart umarł z głodu','The Gloomheart starved'):fl.crystalLost&&run.oneHeart?L('Skradziono Gloomheart','Gloomheart stolen'):fl.crystalLost?L('Gloomheart traci 1 PŻ','Gloomheart loses 1 HP')");
 fix("frames=moments.sort((a,b)=>b.score-a.score).filter(e=>!seen.has(e.title)", "frames=moments.sort((a,b)=>b.score-a.score).filter(e=>e.focus399||!seen.has(e.title)");
 // One chronological source powers in-raid notices, the chronicle and map jumps.
 after("P.carrierId = h.id; P.plan = 'escape'; P.steal = 0;",`ydRaidMark('c',h);`);
 after("const at = ydRaidAt(h); rrMark39(code,h,by);",`
    if(['c','g','b','w'].includes(code)){
      const facts=fl.heartFacts399??=[];
      const title=heroName(h),detail={
        c:h.crystalSource==='ground'?L('Nowy nosiciel','New carrier'):L('Kradzież Serca','Heart taken'),
        g:L('Serce na ziemi','Heart dropped'),b:L('Serce odzyskane','Heart recovered'),w:L('Serce wyniesione','Heart carried out')
      }[code];
      facts.push({title,detail,code,who:h.id,x:at[0],y:at[1],time:fl.time});
      if(facts.length>32)facts.shift();
      if(code==='c'&&!h.dead)floatHero(h,detail+' · '+title,'#ffb8ae',16,-1.7)
    }`);
 fix("if(carrier)add(carrier.nm[0]",`for(const fact of fl.heartFacts399||[])moments.push({...fact,score:9+fact.time/10000,art:'altar',time:Math.floor(fact.time),focus399:true});
    if(carrier&&!fl.heartFacts399?.length)add(carrier.nm[0]`);
 fix("if(cur==='chronicle')return ydReadMoments38(list,wave.moments38);",`if(cur==='chronicle'){
      ydReadMoments38(list,wave.moments38);
      if(hasMap)[...list.querySelectorAll('.gh-row38')].forEach((row,i)=>{
        const e=wave.moments38[i],time=row.querySelector('time'),b=el('button','rf-link',time.textContent+' ›');
        b.type='button';b.setAttribute('aria-label',time.textContent+' · '+e.title+L(' · mapa',' · map'));
        if(m.moment399===i)b.setAttribute('aria-current','true');
        b.onclick=()=>{
          m.moment399=i;m.scroll399=list.scrollTop;
          const R=wave.raid;
          const who=e.focus399?R.heroes.findIndex(t=>t[0]===e.title):-1;
          const focus=e.focus399&&R.report39?{panel39:true,view:'time',focus39:{code:e.code,who,x:e.x,y:e.y,wave:wave.wave},selected39:who>=0?who:null,off:who<0?[]:R.heroes.map((_,j)=>j).filter(j=>j!==who),ways:true}:{view:'time'};
          ydOpenRaidMap(run.waves,wave.wave,()=>openModal(m),focus)
        };
        time.replaceChildren(b)
      });
      list.scrollTop=m.scroll399||0;
      return
    }`);
 fix("()=>ydOpenRaidMap(run.waves,wave.wave,()=>openModal(m)));",`()=>{m.lastScroll399=list.scrollTop;ydOpenRaidMap(run.waves,wave.wave,()=>openModal(m))});`);
 after("box.appendChild(list); body.appendChild(box);",`
    if(m.lastScroll399!=null)requestAnimationFrame(()=>{if(list.isConnected)list.scrollTop=m.lastScroll399;delete m.lastScroll399});`);
 fix("const b=action(tabs,id,name,()=>mode(on));",`const b=action(tabs,id,(!!m.panel39===on?'✓ ':'')+name,()=>mode(on));`);
 before("  const YD_RAID_LAYERS = {",`  function layerSymbol399(id){
    const symbols=['◆','↗','■','▲','+','ϟ','○','×','●','▣','✦','◊','◐','✚','♦','◉','◈','◎','▧','◇','▼','★'];
    const i=Object.keys(YD_RAID_LAYERS).indexOf(id);return (symbols[i]||String(i+1))+' '
  }
`);
 fix("b=ydButton(group,'rm-'+id,layer.name,","b=ydButton(group,'rm-'+id,(id===m.view?'✓ ':'')+layerSymbol399(id)+layer.name,");
 fix("format(report.total)+' E':'')):V.name;","format(report.total)+' E':'')):layerSymbol399(m.view)+V.name;");
 // Scout and hero detail. Preserve the actual order of entry.
 fix("intro.append(el('span','',L('Raport zwiadu','Scout report')),el('h2','',waveName(wave)));",`intro.append(el('span','',summary?L('Zwiad · następna fala','Scout · next wave'):L('Zwiad · bieżąca fala','Scout · current wave')),el('h2','',waveName(wave)));`);
 fix("const skill=CLASS_SKILL[e.type];","const skill=e.type==='mage'?L('zakłóca pułapki, rzuca kulę ognia','disrupts traps, casts fireballs'):CLASS_SKILL[e.type];");
 before("    if(wave === RUN_WAVES && !run.yd?.demo)block(",`    if(summary)block(L('Prognoza','Forecast'),L('Po zamknięciu bilansu przygotujesz się na falę ','When this report closes, prepare for wave ')+wave+L('. Zakupy mogą zmienić warunki.','. Purchases may change its conditions.'));
    if(party.some(e=>!hidden(e)&&e.type==='mage')&&[...fl.items.values()].some(t=>TRAPS[t.type]))
      block(L('Mag zakłóca pułapki','Mage disrupts traps'),L('Osłoń ważne pułapki Runą albo zatrzymaj Maga potworem.','Protect key traps with a Rune or intercept the mage with a monster.'));
`);
 before("        if(verbs[cue]&&!state.toLowerCase().includes(verbs[cue].toLowerCase()))chip",`        const why=typeof why399==='function'?why399(live):null;
        const blocked=caged(live)||rooted(live)||live.swallow;
        const mark=live.crystal?L('Niesie Serce','Carrying Heart'):
          live.fleeing?L('Ucieka ze strachu','Fleeing in fear'):
          why==='escort'?L('Eskorta nosiciela','Escorting carrier'):
          fl.party?.plan==='retreat'&&!live.goHome?L('Zbiórka i odpoczynek na rozkaz','Regroup and rest on orders'):
          why==='timeout'?L('Koniec czasu','Time expired'):live.goHome?L('Powrót do wyjścia','Returning to exit'):'';
        if(mark)chip(mark,'#ffc794');
        if(blocked&&(live.fleeing||typeof fearRatio399==='function'&&fearRatio399(live)>=1))chip(L('Ucieczka zablokowana','Escape blocked'),'#ff9b94');
`);
 // Actual timing strength, including cards that change the manual timing window.
 fix("all.length > 1 ? L('SERIA: KRYTYK!', 'VOLLEY CRIT!') : L('KRYTYK!', 'CRIT!')","'◆ '+(all.length>1?L('Seria','Volley'):L('Krytyk','Crit'))+' ×'+dec(String(pw))");
 fix("L('Draśnięcie', 'Graze'), '#8be38f'","'◇ '+L('Draśnięcie', 'Graze')+' ×'+dec(String(pw)), '#8be38f'");
 fix("L('Pudło', 'Miss'), '#a69bbb'","'× '+L('Pudło', 'Miss')+' ×0', '#a69bbb'");
 before('  function setPaused(v, quiet) {',`  let lastResume399=-Infinity;
`);
 before("    paused = v; if (paused) ff = false;",`    if(!v&&paused&&!quiet)lastResume399=performance.now();
`);
 after("  function handleTap(wx, wy, mouse=false) {",`
    if(!mouse&&fl?.phase==='raid'&&!paused&&performance.now()-lastResume399<220)return;`);
 if(get().includes('const budget399=balance399(run.wave);')){
    fix("const row = $('#h-hrow'), k = budget399.earn+'|'",`const row = $('#h-hrow'), k = (paused?'p'+purse:'a')+'|'+budget399.earn+'|'`);
    after("if(need&&fl.phase!=='summary')row.title+=' '+forecast399(run.wave);",`
        if(paused&&fl.phase==='raid')hudText395($('#h-hlabel'),forecast399(run.wave));`);
 }
 fix("L('Zdobądź w tej fali ' + cost + ' Esencji, żeby nakarmić Gloomheart.', 'Earn ' + cost + ' Essence this wave to feed the Gloomheart.')",`(run.tutorial?L('Szkolenie','Training'):L('Kampania','Campaign'))+' · '+L('Głód ','Hunger ')+cost+' E · '+(typeof forecast399==='function'?forecast399(run.wave):L('Sakiewka ','Purse ')+fmtE(fl.essence))`);
 fix("L('Ta sama Groza, trzy wypłaty','Same Dread, three payouts')","L('Przykład bazowy · trzy wypłaty','Base example · three payouts')");
 after("ydRaidDread(h, g, e);",`if(g>0&&e>0)fl.example399={g,e,time:fl.time,greed:greedE(fl.greed),cm,stat};`);
 after("    card.append(example);",`
    const earned399=fl.example399;
    if(earned399)card.append(el('p','note',mmss(earned399.time)+' · '+rrKind39(earned399.stat)+' · '+fmtG(earned399.g)+L(' Grozy',' Dread')+' · '+L('Chciwość','Greed')+' ×'+fmt2(earned399.greed)+' · Combo ×'+fmt2(earned399.cm)+' · '+L('Przed premią końcową ','Before final bonus ')+preciseEssence(earned399.e)+' E'));`);
 fix("raid ? waveName() + L(' · fala trwa', ' · wave on') : waveName() + L(' · budowa', ' · building')","waveName()+(raid?L(' · fala trwa', ' · wave on'):fl.phase==='summary'?L(' · bilans',' · ledger'):L(' · budowa', ' · building'))");
 after("    ps.appendChild(lg);",`
      const facts=el('details','wave-event399');
      facts.append(el('summary','',L('Skąd Esencja','Where Essence comes from')+' ›'));
      const example=fl.example399;
      if(example)facts.append(el('p','note',mmss(example.time)+' · '+rrKind39(example.stat)+' · '+fmtG(example.g)+L(' Grozy',' Dread')+' · '+preciseEssence(example.e)+' E'));
      const top=(wave?.raid?.report39?.rows||[]).filter(r=>r[4]>0).sort((a,b)=>b[4]-a[4]).slice(0,5);
      for(const row of top)facts.append(el('div','note',rrSource39(row[2])+' · '+rrKind39(row[3])+' · '+row[8]+' × · '+preciseEssence(row[4])+' E'));
      if(H){facts.append(el('div','note',L('Dopłata z sakiewki ','Paid from purse ')+preciseEssence(H.exactPaid399??H.tookPurse??0)+' E'+(H.starved?' · '+hungerDeficit(H):'')))}
      if(example||top.length||H)ps.append(facts);
      facts.open=!!m.facts399;facts.ontoggle=()=>{m.facts399=facts.open};`);
 fix("const lv = run.famLv || {}, placed = {}; if (fl && fl.items) fl.items.forEach(it => { const f = FAMILY_OF[it.type]; if (f) placed[f] = (placed[f] || 0) + 1; });",`const lv = run.famLv || {}, placed = {},present=new Set();
    if(fl?.items)fl.items.forEach(it=>{if(it.temp||it.dropped)return;const f=FAMILY_OF[it.type];if(f){present.add(it.type);placed[f]=(placed[f]||0)+1}});`);
 fix(".sort((a, b) => (lv[b] || 0) - (lv[a] || 0) || (placed[b] || 0) - (placed[a] || 0))",".sort((a,b)=>Number(!!placed[b])-Number(!!placed[a])||(lv[b]||0)-(lv[a]||0)||(placed[b]||0)-(placed[a]||0))");
 fix("F.items.filter(t => ITEMS[t] && onbOk(t)).map(t => ITEMS[t].name)","F.items.filter(t => ITEMS[t] && onbOk(t)).map(t => (present.has(t)?'✓ ':'')+ITEMS[t].name)");
 after("    if (lesson[s]) card.appendChild(el('p','lead',lesson[s]));",`
    const chapter399=s===2?5:s===3?1:2;
    const guide399=el('p','note',L('Księga · ','Codex · ')+[null,L('Bohaterowie','Heroes'),L('Mechaniki','Mechanics'),null,null,L('Statusy','Statuses')][chapter399]);
    card.append(guide399);try{localStorage.setItem('yatd-last-chapter399',String(chapter399))}catch{}`);
 after("sections[i],()=>show(i))));show(0);",`
    try{const id=Number(localStorage.getItem('yatd-last-chapter399'));
      if([1,2,5].includes(id)){
        const chip=tabs.querySelector('#section-'+id);chip.textContent+=' •';
        chip.addEventListener('click',()=>{chip.textContent=sections[id];try{localStorage.removeItem('yatd-last-chapter399')}catch{}},{once:true})
      }}catch{}`);
 // Menu and wave ledger preserve native save and history routing.
 fix("L('Zapisz i wyjdź', 'Save & exit'), L('Wróć do biura', 'Return to the office')","L('Zapisz i wyjdź', 'Save & exit'), L('Wznowisz falę ','Resume wave ')+run.wave+' · '+(fl.phase==='raid'?L('najazd','raid'):fl.phase==='summary'?L('bilans','ledger'):L('budowa','build'))");
 fix("L('Run zapisany na tym urządzeniu.','Run saved locally.')","L('Zapisano bilans fali ','Saved wave ledger ')+owner398.wave+'.'");
 fix("L('Głód przed dopłatą','Before purse payment')","L('Nakarmiono z sakiewki','Fed from purse')");
 fix("const hunger=el('span',null,status);","const hunger=el('span',null,(fl.crystalLost?L('Kradzież','Stolen'):L('Obrona','Held'))+' · '+status);");
 fix("L('Zabrakło ', 'Short by ') + dec(String(H.shortfall))", "L('Po dopłacie zabrakło ', 'After the purse, short by ') + dec(String(H.shortfall))");
 fix("if (H && H.ate) frow(list,",`if(H?.starved)frow(list,L('Z sakiewki ','Paid from purse ')+preciseEssence(H.exactPaid399??H.tookPurse??0)+' E · '+hungerDeficit(H),'heart');
      else if (H && H.ate) frow(list,`);
 fix("defense.append(el('h3','',L('Esencja z obrony','Defense earnings')));",`defense.append(el('h3','',L('Esencja z obrony · fala ','Defense earnings · wave ')+run.wave),el('p','note',L('Wypłaty pomijają kontrolę i wsparcie bez własnej nagrody.','Earnings exclude control and support with no direct payout.')));`);
 fix("cell(L('Najwyższe combo','Top combo'),'×'+fmt2(1+0.25*(s.maxCombo-1)));",`const earlier=run.waves.filter(w=>w.wave<run.wave&&w.stats?.maxCombo>0).map(w=>w.stats.maxCombo);
      cell(L('Combo · fala ','Combo · wave ')+run.wave,s.maxCombo?'×'+fmt2(1+.25*(s.maxCombo-1)):'…');
      if(earlier.length)cell(L('Wcześniejszy rekord Combo','Earlier peak combo'),'×'+fmt2(1+.25*(Math.max(...earlier)-1)));`);
 after("} else if (cur === 'heroes') {",`
      frow(list,L('Zapis nie zawiera mapy. Poniżej znajdziesz skład i losy drużyny.','This save has no map. The roster and party outcomes remain available.'));`);
 // Ending copy uses saved raid evidence only.
 before("    const cause=run.defeatCause||last?.defeatCause",`    const theft399=last?.raid?.report39?.stolen,carrier399=theft399&&last.raid.heroes[theft399[1]]?.[0];
`);
 fix("theft:L('Bohaterowie uciekli z Gloomheartem.','The heroes escaped with the Gloomheart.'),","theft:carrier399?carrier399+L(' · wyjście z Sercem ',' · escaped with the Heart ')+mmss(theft399[3]):L('Bohaterowie uciekli z Gloomheartem.','The heroes escaped with the Gloomheart.'),");
 fix("L('Zdobyte korony zostają w biurze.','You keep the crowns you earned.')","L('Brak wznowienia. Zachowane korony ','Cannot resume. Crowns kept ')+(run.ydCoins||0)+'.'");
 after("      body.append(metrics,stats);",`
      if(endless)metrics.querySelector('.rf-ess')?.append(el('small','profile-xp',L('Kampania ','Campaign ')+cap+'/'+cap+' · '+L('Dalej +','Endless +')+Math.max(0,held-cap)));`);
 fix("const jobs=block(ydOfficeRewardsTitle());","const jobs=el('details','rf-box');jobs.append(el('summary','',ydOfficeRewardsTitle()+' · '+rewards.jobs.length));");
 fix("Ankieta jest dobrowolna. Gdy wybierzesz „Wyślij”, odpowiedzi i numer rozgrywki trafią na Dysk Google twórcy.","Dobrowolne. „Wyślij” przekaże odpowiedzi i numer gry na Dysk Google twórcy.");
 fix("This survey is voluntary. When you select “Send”, your answers and run number will go to the creator’s Google Drive.","Optional. Send shares your answers and run number with the creator via Google Drive.");
}
