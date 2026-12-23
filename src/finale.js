  // The office owns these rewards. Wave and run reports only display a snapshot.
  function ydReportRewards(store=ydStore()){
    const jobs=[...store.quests,...store.daily.quests,...store.weekly.quests,...(store.pending||[])].filter(q=>q.ready);
    if(store.bonusReady)jobs.push({name:L('Komplet tygodniowy','Weekly set'),ruby:true});
    const amount=jobs.reduce((n,q)=>n+(q.ruby?0:q.reward),0);
    return {jobs,amount,rubies:jobs.filter(q=>q.ruby).length};
  }
  function ydUnclaimedLabel({amount,rubies}){
    const label=el('small','yd-unclaimed');
    label.textContent=rubies ? L('Czeka ','Pending ')+(amount?amount+' + ':'')+rubies+'♦' : L('Do odbioru ','Unclaimed ')+amount;
    label.title=ydOfficeRewardsTitle();
    return label;
  }
  function ydOfficeRewardsTitle(){
    return L('Odbierz nagrody w biurze','Claim rewards at the office');
  }
  function ydReportRewardValue(q){
    return q.ruby ? L('1 rubin','1 ruby') : q.reward+L(' kor.',' crowns');
  }
  // Tiles in two independent columns, so a short tile never leaves a hole beside a tall one. The deck takes the full width.
  function ydPackTiles(list){
    const tiles=[...list.children];
    let width=0;
    function pack(){
      if(list.clientWidth===width)return;
      width=list.clientWidth;
      const top=list.scrollTop;
      list.classList.remove('rf-packed');list.replaceChildren(...tiles);
      if(innerWidth/innerHeight<1.2||tiles.length<2)return;
      list.classList.add('rf-packed');
      const wide=tiles.filter(t=>t.querySelector('.rf-grid')),rest=tiles.filter(t=>!wide.includes(t));
      const columns=[0,1].map(()=>el('div','rf-column'));
      list.replaceChildren(...columns,...wide);
      columns[0].append(...rest);
      const gap=parseFloat(getComputedStyle(columns[0]).rowGap)||0,height=rest.map(t=>t.offsetHeight+gap);
      let best=null;
      for(let mask=0;mask<1<<(rest.length-1);mask++){
        let a=0,b=0;
        height.forEach((h,i)=>{if(mask>>i&1)b+=h;else a+=h});
        if(!best||Math.abs(a-b)<best[0])best=[Math.abs(a-b),mask];
      }
      rest.forEach((t,i)=>columns[best[1]>>i&1].append(t));
      list.scrollTop=top;
    }
    const size=new ResizeObserver(()=>list.isConnected?pack():size.disconnect());
    requestAnimationFrame(()=>{pack();size.observe(list)});
  }
  // The illustrated report shares a single result and payout across both views.
  function renderEnd(card,m={}) {
    const waves=run.waves, last=waves.at(-1), cap=run.yd?.demo?5:RUN_WAVES;
    const lost=w=>w.crystalLost||w.hunger?.starved||w.hunger?.ate||w.defeatCause;
    const held=waves.filter(w=>!w.partial&&!((run.oneHeart||w.crystals===0)&&lost(w))).length;
    const sum=k=>waves.reduce((n,w)=>n+(w.stats?.[k]||0),0);
    const store=ydStore(), rewards=ydReportRewards(store);
    const total=Math.round(run.total), rank=rankOf(run.total), balance=store.coins;
    const won=run.result==='win'||run.won;
    const cause=run.defeatCause||last?.defeatCause||(run.starved||last?.hunger?.ate||last?.hunger?.starved?'hunger':'theft');
    // A won campaign stays on the books. The picture shows what ended the run.
    const endless=won&&(run.endless>0||held>cap);
    const outcome=run.demoDone?'demo':won&&!endless?'win':
      run.result==='quit'||(endless&&!ydDefeated()&&!run.defeatCause)?'quit':cause;
    const rec=loadRecords();
    // This counter belongs to the account, follows cloud imports and is
    // updated once per result. Never store the survey answers in a save.
    m.firstResult??=!run.daily&&((!run.recorded && !rec.runs) ||
      (run.victoryDone && run.recorded && rec.runs===1));
    m.wasBest??=run.bestBeforeVictory??rec.best??0;
    m.duration??=mmss(Math.max(0,(Date.now()-run.startedAt)/1000));
    // Wave ten and its eventual endless ending share one record, even on reload.
    if(!run.daily&&(!run.recorded||total>rec.best||held>rec.wave)){
      if(!run.recorded){run.recorded=true;rec.runs++;if(won)rec.wins++}
      rec.best=Math.max(rec.best||0,total);rec.wave=Math.max(rec.wave||0,held);saveRecords(rec);
    }
    if(m.canContinue){
      run.bestBeforeVictory=m.wasBest;
      saveRun('summary');
    }
    const record=!run.daily&&total>m.wasBest;
    // The advice is chosen once. The history gets the run with the tips it was shown.
    if(!m.advice){
      const ending=['hunger','theft'].includes(outcome)?outcome:null;
      const past=run.daily?[]:ydHistory().filter(r=>r.key!==(run.startedAt||0)&&!r.daily);
      const picked=ydPickTips(ending,store,past);
      m.advice={...picked,turn:past.length,praise:ydPraise(record,past)};
      if(waves.length)ydHistoryAdd(outcome,picked.top.map(t=>t.id),ydMissing(picked,store));
    }
    const maps=ydRaidMaps(waves);
    const title={
      hunger:L('Gloomheart umarł z głodu','The Gloomheart starved'),theft:L('Gloomheart skradziony','Gloomheart stolen'),
      quit:L('Run przerwany','Run ended'),win:L('Zwycięstwo','Victory'),demo:L('Demo ukończone','Demo complete')
    }[outcome];
    const reason=endless ?
      (outcome==='hunger'?hungerDeficit(last?.hunger||fl?.hunger)+' ':L('Tryb bez końca. ','Endless mode. '))+
        L('Wygrana zostaje.','You keep the win.') : {
      hunger:hungerDeficit(last?.hunger||fl?.hunger),
      theft:L('Bohaterowie uciekli z Gloomheartem.','The heroes escaped with the Gloomheart.'),
      quit:run.daily?L('To podejście jest zakończone.','This attempt is over.'):L('Zdobyte korony zostają w biurze.','You keep the crowns you earned.'),
      win:run.reason,
      demo:L('Gloomheart przetrwał 5 fal. W pełnej grze czeka 10.','The Gloomheart survived 5 waves. The full game has 10.')
    }[outcome];
    const scores=new Map();
    for(const wave of waves)for(const [id,b] of Object.entries(wave.items||{})){
      if(!ITEMS[id]||TOOLS[id])continue;
      scores.set(id,(scores.get(id)||0)+(b.pts||0)+(b.passivePts||0)+(b.fearPts||0));
    }
    const best=[...scores].filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
    const art=ydFinalArt(outcome);
    const icon=(name,caption)=>{const a=el('span','rf-label',caption);a.prepend(ydPixelIcon(name));return a};
    const block=label=>{const box=el('section','rf-box');box.append(el('h3','',label));return box};
    const recordRow=(name,value)=>{const row=el('div','rf-line');row.append(el('span','',name),el('b','',value));return row};
    function defenseRow([id,n]){
      const row=el('div','rf-defender'),face=ydProjectIcon(id),bar=el('i');
      face.setAttribute('aria-hidden','true');
      bar.style.width=Math.max(2,100*n/best[0][1])+'%';
      const text=el('div');text.append(el('span','',ITEMS[id].name),bar);
      row.append(face,text,el('b','',Math.round(n)));return row;
    }
    function empty(box){box.append(el('div','rf-empty',L('Nikt jeszcze nie zdobył Esencji.','No Essence earned yet.')))}
    function openMap(wave,view){
      m.detail=card.classList.contains('rf-details');
      ydOpenRaidMap(waves,wave,()=>openModal(m),{...(view&&{view}),next:{
        label:m.canContinue?L('Bez końca','Endless'):run.daily?L('Trening','Practice'):L('Jeszcze raz','Play again'),
        go:()=>{m.detail=false;openModal(m);$(m.canContinue?'#vic-continue':'#end-again').click()}
      }});
    }
    // Where a tip leads: the raid map, the research tree, the final deck or the office.
    function tipAction({id,help}){
      const wave=[...m.advice.top,...m.advice.rest].find(t=>t.id===id)?.wave, g=id[0];
      if(help?.tree&&!m.canContinue)return [L('W drzewku','In the tree'),()=>m.toTree(help.tree)];
      if((id==='M10'||id==='M11'||id==='M9')&&!m.canContinue)return [L('Biuro','Office'),()=>$('#end-office').click()];
      if(g==='L'&&run.deck.length&&!card.classList.contains('rf-details'))return [L('Talia','Deck'),()=>{$('#end-details').click();card.querySelector('.rf-grid')?.closest('.rf-box').scrollIntoView()}];
      if(wave&&!'EIK'.includes(g)&&maps.some(w=>w.wave===wave))return [L('Na mapie','On the map'),()=>openMap(wave,g==='C'?'fear':g==='B'?'time':'pain')];
      return null;
    }
    const mapLink=()=>{const b=el('button','rf-link',L('Mapa najazdu','Raid map')+' ›');b.type='button';b.addEventListener('click',()=>openMap(last.wave));return b};
    function advicePanel(){
      if(!m.advice.top.length)return null;
      const box=block(won&&!endless?L('Co jeszcze poprawić','What to improve'):L('Co poprawić','What to improve'));
      box.classList.add('rf-advice');
      if(maps.length){const b=mapLink();b.id='end-map';box.firstChild.append(b)}
      if(m.advice.praise)box.append(el('p','rf-praise',m.advice.praise));
      for(const t of m.advice.top)box.append(ydTipRow(t,store,m.advice.turn,tipAction));
      return box;
    }
    function overview(){
      const body=el('div','rf-summary');
      const metrics=el('div','rf-metrics');
      function metric(name,value,color){
        const d=el('div',color);d.append(name,el('b','',value));metrics.append(d);return d;
      }
      const essence=metric(icon('heart',L('Esencja','Essence')),total,'rf-ess');
      if(run.ydXP)essence.append(el('small','profile-xp','+'+run.ydXP+' EXP'));
      const crowns=run.daily?metric(icon('trophy',L('Wyzwanie dnia','Daily challenge')),run.daily.scored?L('Liczone','Scored'):L('Trening','Practice'),'rf-coins'):
        metric(icon('crown',L('Korony','Crowns')),'+'+(run.ydCoins||0),'rf-coins');
      if(!run.daily&&rewards.jobs.length)crowns.append(ydUnclaimedLabel(rewards));
      metric(icon('trophy',L('Ranga','Rank')),rank.name,'rf-rank');
      const stats=el('div','rf-stats');
      for(const [name,value] of [
        [L('Obronione fale','Waves held'),held>cap?held:held+'/'+cap],
        [L('Groza','Dread'),waves.reduce((n,w)=>n+(w.groza||0),0)],[L('Spłoszeni','Scared off'),sum('scared')],
        run.oneHeart?[L('Odzyskania','Recoveries'),sum('crystalSaved')]:[L('Głód','Hunger'),waves.filter(w=>w.hunger?.ate).length]
      ]){
        const d=el('div');d.append(el('b','',value),el('span','',name));stats.append(d);
      }
      const chart=block(L('Esencja z fal','Wave Essence'));chart.classList.add('rf-chart');
      const readout=el('output'), bars=el('div','rf-bars');
      chart.firstChild.append(readout);chart.append(bars);
      // The last ten waves remain individually tappable even during endless runs.
      const tail=waves.slice(-10);
      let focus=tail.find(w=>w.wave===m.selectedWave)||tail.reduce((a,b)=>!a||a.score<b.score?b:a,null);
      const max=Math.max(1,...tail.map(w=>w.score||0));
      function choose(w){
        m.selectedWave=w.wave;
        readout.textContent=L('Fala ','Wave ')+w.wave+' · '+Math.round(w.score||0);
        for(const target of bars.children)if(!target.disabled)target.setAttribute('aria-pressed',String(+target.dataset.wave===w.wave));
      }
      const n=Math.max(cap,tail.length),start=tail[0]?.wave||1;
      for(let j=0;j<n;j++){
        const w=tail[j],b=el('button'),v=el('i');
        b.type='button';b.disabled=!w;b.dataset.wave=start+j;
        if(w){
          b.className=lost(w)?'rf-fail':w.partial?'rf-partial':'';
          v.style.height=Math.max(3,100*(w.score||0)/max)+'%';
          b.setAttribute('aria-label',L('Fala ','Wave ')+w.wave+' · '+Math.round(w.score||0)+L(' Esencji',' Essence'));
          b.addEventListener('click',()=>choose(w));
        }
        b.append(v,el('span','',start+j));bars.append(b);
      }
      if(focus)choose(focus);
      const winners=block(L('Najlepsza obrona','Top defenders'));
      winners.classList.add('rf-best');
      winners.firstChild.append(el('small','',L('Esencja','Essence')));
      const rows=el('div','rf-rows');
      for(const pair of best.slice(0,3))rows.append(defenseRow(pair));
      if(!best.length)empty(rows);
      winners.append(rows);
      body.append(metrics,stats);
      const advice=advicePanel();
      if(advice)body.append(advice);else body.classList.add('rf-plain');
      body.append(chart,winners);
      return body;
    }
    function details(){
      const scroll=el('div','rf-scroll');
      const records=block(L('Kronika lochu','Dungeon records'));
      records.append(recordRow(L('Najlepszy wynik','Best score'),rec.best+L(' Esencji',' Essence')),
        recordRow(L('Najwięcej obronionych fal','Most waves held'),rec.wave),
        recordRow(L('Wygrane / rozegrane','Wins / runs'),rec.wins+' / '+rec.runs),
        recordRow(L('Stan skarbca','Treasury'),balance+L(' kor.',' crowns')));
      if(run.ydXP)records.append(recordRow(L('Poziom konta','Account level'),ydAccountProgress(ydProgress().xp).level+' · +'+run.ydXP+' EXP'));
      if(rank.next)records.append(recordRow(L('Do rangi „','To rank “')+rank.next[1]+L('”','”'),Math.ceil(rank.next[0]-run.total)+L(' Esencji',' Essence')));
      const defense=block(L('Esencja z obrony','Defense earnings'));
      for(const pair of best)defense.append(defenseRow(pair));
      if(!best.length)empty(defense);
      const torment=block(L('Ból i strach','Pain and fear'));
      torment.classList.add('rf-torment');
      let longest=0;
      for(const w of waves)for(const h of w.heroes||[])longest=Math.max(longest,h.tormentTime||0);
      torment.append(
        recordRow(L('Przetrzymani przez min. ','Held for at least ')+TORMENT_GOAL_SECONDS+' s',sum('tormented')),
        recordRow(L('Najdłużej w bólu lub strachu','Longest in pain or fear'),longest+' s'),
        recordRow(L('Premia do Grozy','Bonus Dread'),'+'+fmtG(sum('tormentG'))));
      scroll.append(torment);
      if(m.advice.rest.length){
        const more=block(L('Więcej porad','More advice'));
        more.classList.add('rf-more');
        for(const t of m.advice.rest.slice(0,6))more.append(ydTipRow(t,store,m.advice.turn,tipAction));
        scroll.append(more);
      }
      if(rewards.jobs.length){
        const jobs=block(ydOfficeRewardsTitle());
        jobs.classList.add('rf-unclaimed');
        for(const q of rewards.jobs)jobs.append(recordRow(q.name,ydReportRewardValue(q)));
        scroll.append(jobs);
      }
      if(ydHistory().length){
        const b=el('button','rf-link',L('Historia runów','Run history')+' ›');b.type='button';b.id='end-runs';
        b.addEventListener('click',()=>{m.detail=true;openModal({type:'runs',back:()=>openModal(m)})});
        records.firstChild.append(b);
      }
      scroll.append(records,defense);
      if(run.laws?.length){
        const laws=block(L('Pakty głębi','Pacts of the deep'));
        for(const id of run.laws)if(YD_LAWS[id])laws.append(ydLawRow(id));
        scroll.append(laws);
      }
      if(run.ydQuests?.length){
        const jobs=block(L('Wypłacone premie','Bonuses paid'));
        for(const line of run.ydQuests)jobs.append(el('div','rf-line',line));
        scroll.append(jobs);
      }
      const hand=(run.deck||[]).filter(id=>UPG[id]);
      if(hand.length){
        const deck=block(L('Talia na koniec runu','Final deck')),grid=el('div','rf-grid');
        for(const id of hand){
          const d=el('div','rf-card');
          ydInspectCard(d,id,()=>({fused:isFused(id),badge:L('Talia na koniec runu','Final deck')}));
          d.append(ART.cardImg(id,false,true,isFused(id)),el('span','',cardName(id)));grid.append(d);
        }
        deck.append(grid);scroll.append(deck);
      }
      const list=block(L('Przebieg runu','The run, wave by wave'));
      list.classList.add('rf-history');
      if(maps.length)list.firstChild.append(mapLink());
      list.append(el('p','',run.reason));
      if(endless)list.append(el('p','',L('Kampania wygrana. Fale obronione w trybie bez końca: ',
        'Campaign won. Waves held in endless mode: ')+Math.max(0,held-RUN_WAVES)));
      for(const w of waves){
        const status=w.partial?L('Przerwana','Stopped'):w.hunger?.starved||w.hunger?.ate?L('Głód','Hunger'):
          w.crystalLost?L('Kradzież','Theft'):L('Obroniona','Held');
        list.append(recordRow(L('Fala ','Wave ')+w.wave+' · '+status,Math.round(w.score||0)+L(' Esencji',' Essence')));
      }
      scroll.append(list);
      return scroll;
    }
    function page(detail=false){
      m.detail=detail;
      card.classList.add('rf-root');card.dataset.outcome=outcome;
      card.classList.toggle('rf-details',detail);
      const header=el('header','rf-banner'),copy=el('div','rf-copy');
      const meta=el('div','rf-meta',L('Fala ','Wave ')+(last?.wave||run.wave)+'  ·  '+m.duration);
      if(record)meta.append(el('strong','',L('Rekord!','Best!')));
      copy.append(meta,el('h2','',detail?L('Szczegóły runu','Run details'):title),el('div','rf-reason',detail?title+' · '+total+L(' Esencji',' Essence'):reason));
      header.append(art,copy);
      const foot=el('footer',m.canContinue?'rf-foot rf-continue':'rf-foot');
      function leave(){
        // The player has already seen the report. Commit without opening it twice.
        if(m.canContinue){run.victoryDone=true;endRun(run.reason,'win',false)}
        closeModal();
      }
      function action(id,label,fn,primary=false){
        const b=btn(primary?'primary':'',label,null,()=>{if(curModal===m&&b.isConnected)fn()});b.id=id;foot.append(b);return b;
      }
      function finish(next){
        if(!m.firstResult || typeof ydAskFirstRun!=='function')return next();
        if($('#yd-survey'))return;
        m.firstResult=false;
        ydAskFirstRun(run,next);
      }
      action('end-office',L('Biuro','Office'),()=>finish(()=>{leave();openModal({type:'start'})}));
      const toggle=action(detail?'end-back':'end-details',detail?L('Wróć','Back'):L('Szczegóły','Details'),()=>{
        card.classList.remove('enter');page(!detail);
        card.querySelector(detail?'#end-details':'#end-back').focus({preventScroll:true});
      });
      toggle.setAttribute('aria-expanded',String(detail));
      action('end-again',run.daily?L('Trening','Practice'):L('Jeszcze raz','Play again'),()=>finish(()=>{leave();if(run.daily)ydDailyStart();else if(onbStage()<=4)startGuided();else newRun(false)}),!m.canContinue);
      if(m.canContinue){
        const go=action('vic-continue',L('Bez końca','Endless'),()=>{
          run.victoryDone=true;delete run.reason;
          closeModal();proceedToBuild();
        },true);
        go.title=L('Graj dalej. Wygrana zostaje.','Keep playing. Your victory is safe.');
      }
      m.toTree=id=>finish(()=>{leave();openModal({type:'start'});ydTech($('#card'),id)});
      card.replaceChildren(header,detail?details():overview(),foot);
      if(detail)ydPackTiles(card.querySelector('.rf-scroll'));
      if(detail)ydReportPages(card.querySelector('.rf-scroll'),'final-report',L('Szczegóły runu','Run details'),m);
    }
    page(!!m.detail);
  }
