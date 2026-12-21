  // Final report. Changing pages never repeats the record, payout or survey.
  function renderEnd(card,m={}) {
    const waves=run.waves, last=waves.at(-1), cap=run.yd?.demo?5:RUN_WAVES;
    const lost=w=>w.crystalLost||w.hunger?.starved||w.defeatCause;
    const held=waves.filter(w=>!w.partial&&!(run.oneHeart&&lost(w))).length;
    const sum=k=>waves.reduce((n,w)=>n+(w.stats?.[k]||0),0);
    const total=Math.round(run.total), rank=rankOf(run.total), balance=ydStore().coins;
    const won=run.result==='win'||run.won;
    const cause=run.defeatCause||last?.defeatCause||(run.starved||last?.hunger?.ate||last?.hunger?.starved?'hunger':'theft');
    const outcome=run.demoDone?'demo':won?(run.endless>0||held>cap?'endless':'win'):run.result==='quit'?'quit':cause;
    const rec=loadRecords();
    m.wasBest??=rec.best||0;
    m.duration??=mmss(Math.max(0,(Date.now()-run.startedAt)/1000));
    if(!run.recorded){
      run.recorded=true;rec.runs++;if(won)rec.wins++;
      rec.best=Math.max(m.wasBest,total);rec.wave=Math.max(rec.wave||0,held);saveRecords(rec);
    }
    const record=total>m.wasBest;
    const title={
      hunger:L('Serce zgasło','Heart starved'),theft:L('Kryształ skradziony','Crystal stolen'),
      quit:L('Run przerwany','Run ended'),win:L('Zwycięstwo','Victory'),demo:L('Demo ukończone','Demo complete'),
      endless:L('Zwycięstwo','Victory')
    }[outcome];
    const reason={
      hunger:hungerDeficit(last?.hunger||fl?.hunger),
      theft:L('Bohaterowie wynieśli kryształ z lochu.','The heroes escaped with the crystal.'),
      quit:L('Zdobyte korony zostają w biurze.','You keep the crowns you earned.'),
      win:L('Loch przetrwał wszystkie 10 fal.','Your dungeon held all 10 waves.'),
      demo:L('Czempion pokonany. W pełnej grze czeka 10 fal.','Champion defeated. The full game has 10 waves.'),
      endless:L('Tryb bez końca · obronione fale po finale ','Endless · waves held after victory ')+Math.max(0,held-RUN_WAVES)
    }[outcome];
    const scores=new Map();
    for(const wave of waves)for(const [id,b] of Object.entries(wave.items||{})){
      if(!ITEMS[id]||TOOLS[id])continue;
      scores.set(id,(scores.get(id)||0)+(b.pts||0)+(b.passivePts||0)+(b.fearPts||0));
    }
    const best=[...scores].filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
    const art=ydFinalArt(outcome==='endless'?'win':outcome);
    const icon=(name,caption)=>{const a=el('span','rf-label',caption);a.prepend(ydPixelIcon(name));return a};
    const block=label=>{const box=el('section','rf-box');box.append(el('h3','',label));return box};
    const recordRow=(name,value)=>{const row=el('div','rf-line');row.append(el('span','',name),el('b','',value));return row};
    function defenseRow([id,n]){
      const row=el('div','rf-defender'),face=el('canvas'),bar=el('i');
      face.width=face.height=64;face.setAttribute('aria-hidden','true');
      ydExhibit(face.getContext('2d'),id,32,32,63);
      bar.style.width=Math.max(2,100*n/best[0][1])+'%';
      const text=el('div');text.append(el('span','',ITEMS[id].name),bar);
      row.append(face,text,el('b','',Math.round(n)));return row;
    }
    function empty(box){box.append(el('div','rf-empty',L('Nikt jeszcze nie zdobył Esencji.','No Essence earned yet.')))}
    function overview(){
      const body=el('div','rf-summary');
      const metrics=el('div','rf-metrics');
      function metric(name,value,color){
        const d=el('div',color);d.append(name,el('b','',value));metrics.append(d);
      }
      metric(icon('heart',L('Esencja','Essence')),total,'rf-ess');
      metric(icon('crown',L('Korony','Crowns')),'+'+(run.ydCoins||0),'rf-coins');
      metric(icon('trophy',L('Ranga','Rank')),rank.name,'rf-rank');
      const stats=el('div','rf-stats');
      for(const [name,value] of [
        [L('Obronione fale','Waves held'),held>cap?held:held+'/'+cap],
        [L('Groza','Dread'),waves.reduce((n,w)=>n+(w.groza||0),0)],[L('Spłoszeni','Scared off'),sum('scared')],
        run.oneHeart?[L('Odzyskania','Recoveries'),sum('crystalSaved')]:[L('Pożarte','Devoured'),waves.filter(w=>w.hunger?.ate).length]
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
      body.append(metrics,stats,chart,winners);
      return body;
    }
    function details(){
      const scroll=el('div','rf-scroll');scroll.tabIndex=0;
      const records=block(L('Kronika lochu','Dungeon records'));
      records.append(recordRow(L('Najlepszy wynik','Best score'),rec.best+L(' Esencji',' Essence')),
        recordRow(L('Najwięcej obronionych fal','Most waves held'),rec.wave),
        recordRow(L('Wygrane / rozegrane','Wins / runs'),rec.wins+' / '+rec.runs),
        recordRow(L('Stan skarbca','Treasury'),balance+L(' kor.',' crowns')));
      if(rank.next)records.append(recordRow(L('Do rangi „','To rank “')+rank.next[1]+L('”','”'),Math.ceil(rank.next[0]-run.total)+L(' Esencji',' Essence')));
      const defense=block(L('Esencja z obrony','Defense earnings'));
      for(const pair of best)defense.append(defenseRow(pair));
      if(!best.length)empty(defense);
      scroll.append(records,defense);
      if(run.ydQuests?.length){
        const jobs=block(L('Wykonane zlecenia i premie','Contracts and bonuses'));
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
      const list=block(L('Przebieg runu','Run history'));
      list.append(el('p','',run.reason));
      for(const w of waves){
        const status=w.partial?L('Przerwana','Stopped'):w.hunger?.starved||w.hunger?.ate?L('Głód','Hunger'):
          w.crystalLost?L('Kradzież','Theft'):L('Obroniona','Held');
        list.append(recordRow(L('Fala ','Wave ')+w.wave+' · '+status,Math.round(w.score||0)+L(' Esencji',' Essence')));
      }
      scroll.append(list);
      return scroll;
    }
    function page(detail=false){
      card.classList.add('rf-root');card.dataset.outcome=outcome;
      card.classList.toggle('rf-details',detail);
      const header=el('header','rf-banner'),copy=el('div','rf-copy');
      const meta=el('div','rf-meta',L('Fala ','Wave ')+(last?.wave||run.wave)+'  ·  '+m.duration);
      if(record)meta.append(el('strong','',L('Rekord!','Best!')));
      copy.append(meta,el('h2','',detail?L('Szczegóły runu','Run details'):title),el('div','rf-reason',detail?title+' · '+total+L(' Esencji',' Essence'):reason));
      header.append(art,copy);
      const foot=el('footer','rf-foot');
      function action(id,label,fn,primary=false){
        const b=btn(primary?'primary':'',label,null,fn);b.id=id;foot.append(b);return b;
      }
      action('end-office',L('Biuro','Office'),()=>{closeModal();openModal({type:'start'})});
      const toggle=action(detail?'end-back':'end-details',detail?L('Wróć','Back'):L('Szczegóły','Details'),()=>{
        card.classList.remove('enter');page(!detail);
        card.querySelector(detail?'#end-details':'#end-back').focus({preventScroll:true});
      });
      toggle.setAttribute('aria-expanded',String(detail));
      action('end-again',L('Jeszcze raz','Play again'),()=>{closeModal();if(onbStage()<=4)startGuided();else newRun(false)},true);
      card.replaceChildren(header,detail?details():overview(),foot);
    }
    page();
  }
