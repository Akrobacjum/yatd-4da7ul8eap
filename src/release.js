  // Entry, device lifecycle and pause routing.
  document.documentElement.lang=LANG;
  function ydCheckpoint(){
    if(!userStarted||!fl||!run||run.over)return false;
    clearTimeout(saveTimer);
    return fl.phase==='raid'?ydSaveRaid():saveRun(fl.phase==='summary'?'summary':'build');
  }
  window.yatdSuspend=()=>{
    if(!userStarted||!fl||!run||run.over)return;
    if(fl.phase==='raid'&&!modalOpen&&!paused)setTrayOpen(true);
    ydCheckpoint();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)window.yatdSuspend()});
  window.addEventListener('pagehide',window.yatdSuspend);
  function ydPlay(guide){
    closeModal(); userStarted=true; ydClearRaid();
    if(guide){
      setOnb(1); try{localStorage.removeItem(COACH_KEY)}catch(_){}
      startGuided();
    }else{ setOnb(5);newRun(false); }
  }
  const ydModes=[
    {id:'auto',name:L('Auto','Auto'),desc:L('Pułapki odpalają się same ze zwykłą siłą. Podczas najazdu możesz przyglądać się drużynie i planować kolejną falę.', 'Traps fire automatically at normal strength. Watch the party and plan the next wave.')},
    {id:'classic',name:L('Ręczny','Manual'),desc:L('Traf w złote pole, by uzyskać krytyk. Zielone pole oznacza draśnięcie. Pułapka zapamięta wynik.', 'Time your tap to hit gold for a critical. Green means a graze. The trap remembers the result.')}
  ];
  const ydDemo=!!window.YD.demo;
  const ydPrefs='yatd-loadout-'+(ydDemo?'demo':'full');
  function ydRead(){
    let o={};try{o=JSON.parse(localStorage.getItem(ydPrefs))||{}}catch(_){}
    return {
      difficulty:ydDifficulties().find(x=>x.id===o.difficulty)?.id||'normal',
      mode:ydModes.find(x=>x.id===o.mode)?.id||'auto',demo:ydDemo};
  }
  function ydButton(parent,id,text,action,cls=''){
    const b=el('button',cls,text);b.type='button'; if(id)b.id=id;
    b.addEventListener('click',action);parent.appendChild(b);return b;
  }
  function ydAsk(card,guide,opts){
    const go=()=>{Object.assign(window.YD,opts);if(!guide)try{localStorage.setItem(ydPrefs,JSON.stringify(opts))}catch(_){} ydPlay(guide)};
    if(!loadSave())return go();
    const box=ydPane(card,'replace',L('Nowa gra','New game'));
    box.append(el('p','yd-copy',L('Rozpoczęcie gry zastąpi obecny zapis. Zachowasz odkrycia i rekordy.', 'Starting over replaces your current save. Your discoveries and records stay.')));
    ydButton(box,'yd-confirm',L('Zastąp zapis','Replace save'),go,'yd-major');
    ydButton(box,'yd-cancel',L('Anuluj','Cancel'),()=>renderStart(card),'yd-minor');
  }
  function ydPane(card,page,title){
    card.replaceChildren();card.dataset.page=page;card.scrollTop=0;
    const pane=el('section','yd-pane'),bar=el('header','yd-bar');
    card.append(pane);pane.append(bar);
    const back=ydButton(bar,'yd-back','‹ '+L('Wróć','Back'),()=>renderStart(card),'yd-back');
    bar.append(el('h2','',title));
    return pane;
  }
  function ydSetup(card,guide=false){
    let choice=ydRead();
    const box=ydPane(card,'setup',guide?L('Samouczek','Tutorial'):L('Nowy loch','New dungeon'));
    const body=el('div','yd-scroll');box.append(body);
    function group(label,options,k){
      const title=el('div','yd-label',label);
      const buttons=el('div','yd-options yd-'+k);
      const info=el('p','yd-copy');
      body.append(title,buttons,info);
      const pick=opt=>{
        if(opt.locked){info.textContent=L('Przetrwaj falę ','Survive wave ')+opt.need+' · '+opt.desc;return}
        choice[k]=opt.id;
        for(const b of buttons.children)b.setAttribute('aria-pressed',String(b.id==='yd-'+opt.id));
        info.textContent=opt.desc;
      };
      for(const opt of options){
        const b=ydButton(buttons,'yd-'+opt.id,'',()=>pick(opt));
        if(opt.family){
          const im=el('img');im.alt='';im.src=ART.rune(opt.family)||ART.tile(opt.kit[0]);b.append(im);
        }
        b.append(el('strong','',opt.name));
        if(opt.locked){
          b.classList.add('yd-locked');
          b.setAttribute('aria-label',opt.name+' '+L('po fali ','after wave ')+opt.need);
          b.append(el('small','',L('po fali ','wave ')+opt.need));
        }else if(opt.won)b.append(el('small','','✓'));
      }
      pick(options.find(x=>x.id===choice[k])||options[0]);
    }
    group(L('Sterowanie pułapkami','Trap controls'),ydModes,'mode');
    if(guide)choice.difficulty='normal';else group(L('Trudność','Difficulty'),ydDifficulties(),'difficulty');
    ydButton(box,'yd-begin',guide?L('Zacznij naukę','Begin tutorial'):L('Rozpocznij','Begin run'),()=>ydAsk(card,guide,choice),'yd-major');
  }
  function ydBook(card){
    const box=ydPane(card,'book',L('Księga lochu','Dungeon codex'));
    const tabs=el('div','yd-options yd-booktabs'),body=el('div','yd-scroll yd-index');
    const sections=[L('Zasady','Rules'),L('Bohaterowie','Heroes'),L('Budowa','Build'),L('Karty','Cards'),L('Kronika','Records')];
    const filter=el('input','yd-query');filter.placeholder=L('Wyszukaj…','Search…');filter.setAttribute('aria-label',filter.placeholder);
    box.append(tabs,filter,body);
    const search=()=>{const q=filter.value.trim().toLowerCase();for(const line of body.children)line.hidden=!!q&&!line.textContent.toLowerCase().includes(q)};
    filter.oninput=search;
    const row=(name,text,art,tag)=>{
      const r=el('article','yd-entry');body.append(r);
      if(art){const a=el('div','yd-preview');a.append(art);r.append(a)}
      const t=el('div'),h=el('strong','',name);if(tag)h.append(el('small','',tag));t.append(h,el('div','',text));r.append(t);
    };
    function show(i){
      body.replaceChildren();body.scrollTop=0;filter.value='';filter.hidden=i===0||i===4;
      for(const [j,b] of [...tabs.children].entries())b.setAttribute('aria-pressed',String(j===i));
      if(i===0){
        row(L('Chroń kryształy','Guard the crystals'),L('Bohaterowie muszą dotrzeć do serca i wynieść łup. Zastawiaj pułapki także na powrocie. Przetrwaj ','Heroes must reach the heart and escape with their loot. Trap their way back, too. Survive ')+(ydDemo?5:10)+L(' fal.',' waves.'));
        row(L('Buduj i eksperymentuj','Build and experiment'),L('Wybierz element i podświetlone pole. Dotknij raz, by przenieść, dwa razy, by ulepszyć. Przytrzymaj kafelek, aby przeczytać opis. Stuknij numer fali, by zobaczyć drużynę.', 'Choose an item and a highlighted tile. Tap once to move, twice to upgrade. Hold a tile for its description. Tap the wave number to preview the party.'));
        row(L('Głód i Esencja','Hunger and Essence'),L('Rany dają Grozę. Łupy podbijają Chciwość, a szybkie serie trafień budują combo. Im większy iloczyn, tym więcej Esencji. Od drugiej fali nakarm serce lub stracisz kryształ.','Wounds earn Dread. Treasure boosts Greed and quick hits build combos. Multiply them for Essence. Starting on wave two, feed the heart or lose a crystal.'));
        row(L('Przerwa','Take a break'), L('W trakcie fali rozwiń budowę, by zatrzymać czas. Menu pozwala zapisać grę. Przytrzymaj mapę, by przyspieszyć.', 'Expand Build during a raid to pause. Save from the menu. Hold the map to speed up.'));
        row(L('Biuro Złodupca','Overlord’s office'),L('Za obronę i zlecenia dostajesz Korony. W biurze wydajesz je na stałe projekty. Zmiany zobaczysz w nowej grze. Esencja i karty zostają w bieżącym lochu.', 'Earn Crowns by defending waves and completing contracts. Spend them at the office. Purchases apply from your next run. Essence and cards last one run.'));
        row(L('Rozbudowa','Expansion'),L('Pułapki i potwory zmieniają wygląd z każdym ulepszeniem. Na III poziomie wybierasz A lub B. Budowle, meble i skarby zmieniają się wraz z pomieszczeniem. Kamienie na posadzce oznaczają poziom rodziny.', 'Traps and monsters change with each upgrade. Choose A or B at level III. Buildings, furniture and treasure change with the room. Floor gems show the family level.'));
        row(L('Zmęczenie','Fatigue'),L('Stuknij bohatera podczas najazdu. Sprawdź jego siły, zapasy i ciężar plecaka. Obciążony łupem bohater wolniej wraca do wyjścia.', 'Inspect a hero during a raid to see stamina, supplies and pack weight. Loot slows their return to the exit.'));
        ydModes.forEach(m=>row(m.name,m.desc));
        if(PC())row(L('Klawiatura','Keyboard'),L('WASD: mapa · Q/E: kategorie · 1–9: wybór · Enter: fala · P: pauza · F: przyspiesz · Esc: wróć','WASD: pan · Q/E: tabs · 1–9: select · Enter: wave · P: pause · F: speed up · Esc: back'));
        row(L('Dane i napisy','Data & credits'),L('Postęp i raporty zapisują się tutaj. Udostępnianie raportów w przeglądarce wymaga Twojej zgody w ustawieniach.','Progress and reports stay on this device. Web playtest sharing requires your opt-in in Settings.')+'  •  Akrobacjum  /  Alegreya Sans, Grenze Gotisch, Jersey 10 (SIL OFL 1.1).');
      }else if(i===1){
        Object.entries(HEROES).forEach(([k,h])=>{
          const im=ydPortrait({type:k},100);
          row(h.name[0],CLASS_SKILL[k]||L('Poszukiwacz przygód','Adventurer'),im,h.hp+' HP · '+h.dps+' DPS');
        });
      }else if(i===2){
        for(const k of ITEM_ORDER){
          const u=ITEMS[k];if(!u||!u.desc||!ydOwned(k))continue;
          const img=el('img');img.alt='';img.src=ART.has(k)?ART.tile(k):ART.rune(FAMILY_OF[k])||'';
          row(u.name,u.desc,img.getAttribute('src')?img:null,u.cost?u.cost+L(' Esencji',' Essence'):'');
        }
      }else if(i===3){
        for(const u of UPGRADES)if(ydCardVisible(u)&&u.kind!=='unlock')row(u.name,u.text,ART.cardImg(u.id),u.rar==='l'?L('Legendarna','Legendary'):'');
      }else{
        const r=loadRecords(),p=ydProgress();
        row(L('Najlepszy wynik','High score'), Math.round(r.best)+L(' Esencji · ukończone fale: ',' Essence · best wave cleared: ')+p.bestWave);
        row(L('Zakończone gry','Finished runs'),r.runs+L(' · zwycięstwa: ',' · wins: ')+r.wins);
        const reports=el('section');body.append(reports);reportList(reports);
        const earned=ydReadMedals();
        for(const [id,title,desc] of ydMilestones)row(title,desc,null,earned.has(id)?L('Zdobyte ✓','Earned ✓'):L('Do zdobycia','Locked'));
      }
    }
    sections.forEach((s,i)=>ydButton(tabs,'section-'+i,s,()=>show(i)));show(0);
  }
  function renderStart(card){
    userStarted=false;clearTimeout(saveTimer);ff=false;card.replaceChildren();card.dataset.page='title';card.scrollTop=0;
    ydStageTitle(card);const home=el('main','yd-home');card.append(home);
    const mark=el('h1','yd-mark');
    mark.append(el('span','','You are the'),el('strong','','Dungeon'));home.append(mark);
    const sv=loadSave();
    const teach=()=>ydSetup(card,true);
    const first=!coachDone()&&onbStage()===1;
    if(sv){
      const ready=typeof ydRaidAvailable==='function'&&ydRaidAvailable(sv);
      const go=ydButton(home,'start-continue',L('Kontynuuj','Continue'),()=>{
        closeModal();userStarted=true;
        if(!resumeRun()){openModal({type:'start'});setHint(L('Nie udało się wczytać zapisu.', 'Could not load the save.'))}
      },'yd-major');
      go.append(el('small','',(ready?L('Najazd','Raid'):sv.stage==='summary'?L('Po fali','After wave'):L('Fala','Wave'))+' '+sv.run.wave+'  ·  '+Math.round(sv.run.total)+L(' Esencji',' Essence')));
    }
    if(!sv&&first)ydButton(home,'start-tut',L('Zagraj z poradnikiem','Play with guide'),teach,'yd-major');
    const newGame=ydButton(home,'yd-setup',L('Nowa gra','New game'),()=>ydSetup(card),!sv&&!first?'yd-major':'yd-minor');
    const office=ydButton(home,'yd-office',L('Biuro Złodupca','Overlord’s office'),()=>ydOffice(card),'yd-minor');
    office.append(el('span','yd-balance','♛ '+ydStore().coins));
    if(sv||!first)ydButton(home,'start-tut',L('Samouczek','Tutorial'),teach,'yd-minor');
    const row=el('div','yd-extras');home.append(row);
    ydButton(row,'yd-book',L('Księga lochu','Codex'),()=>ydBook(card));
    ydButton(row,'yd-settings',L('Ustawienia','Settings'),()=>openModal({type:'settings',back:'start'}));
    ydButton(row,'yd-language',L('EN','PL'),()=>{try{localStorage.setItem('yatd-lang',L('en','pl'));location.reload()}catch(_){}});
    card.append(el('div','yd-version',ydDemo?'DEMO   /   1.30.0':'PREVIEW   /   1.30.0'));
  }
  window.yatdBack=()=>{
    if(modalKind==='start' && $('#of-map:not([hidden])')){$('#of-map').click();return true}
    if(modalKind==='start'){if($('#card').dataset.page==='title')return false;renderStart($('#card'));return true}
    if(modalKind==='menu'){$('#menu-back').click();return true}
    if(modalKind==='settings'){settingsBack(curModal)();return true}
    if(modalKind==='shop'){$('#shop-close')?.click();return true}
    if(modalKind==='keys'){$('#card .btn.primary')?.click();return true}
    if(['news','hero','item','heart','esencja','families','card'].includes(modalKind)){
      const m=curModal; closeModal(); if(m.back&&typeof m.back==='object')openModal(m.back);
      else if(m.unpause&&fl?.phase==='raid'&&!trayIsOpen())setPaused(false);
      return true;
    }
    if(!modalOpen&&userStarted){
      if(selected||movingKey||movingObj){selected=null;movingKey=null;movingObj=null;updateTray()}
      else $('#btn-settings').click();
    }
    return true;
  };
  document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();window.yatdBack()}},true);
  const ydSide=el('aside'),ydNote=el('div');
  ydSide.id='yd-detail';$('#drawer-body').append(ydSide);
  ydNote.id='yd-selection';ydNote.hidden=true;$('#stage').append(ydNote);
  function ydAction(){
    if(!fl||!run)return;
    const raid=fl.phase==='raid',building=fl.phase==='build';
    $('#app').classList.toggle('yd-raiding',raid);
    $('#btn-zoom').hidden=!building||run.tut>=0;
    if(raid)$('#tray-label').textContent=trayIsOpen()?L('▶ Wznów','▶ Resume'):L('Ⅱ Pauza i budowa','Ⅱ Pause & build');
    const wide=document.documentElement.classList.contains('wide');
    const info=selected&&ITEMS[selected];
    const brief=!!info&&!wide&&building&&run.tut<0;
    ydNote.hidden=!brief;
    if(brief)ydNote.textContent=info.name+' · '+info.desc;
    ydSide.hidden=!wide||!building||run.tut>=0;
    if(ydSide.hidden)return;
    const sig=[run.id,run.wave,selected,tab,fl.essence,run.deck.length].join('/');
    if(ydSide.dataset.key===sig)return;
    ydSide.dataset.key=sig;ydSide.replaceChildren();
    if(info){
      ydSide.append(el('h3','',info.name));
      const d=el('div','yd-brief');
      const family=FAMILIES[FAMILY_OF[selected]];
      d.append(el('strong','',[family?.name,info.tag,costOf(selected)?costOf(selected)+L(' Esencji',' Essence'):''].filter(Boolean).join(' · ')));
      d.append(document.createTextNode(info.desc||''));ydSide.append(d);
      if(info.more)ydSide.append(el('p','note',info.more));
    }else{
      ydSide.append(el('h3','',L('Nadchodzą','Incoming party')));
      guideRoster(ydSide,null);
    }
  }
  // Local milestones survive restart and never require a network profile.
  const ydMilestones=[
    ['defense',L('Ani jednego','None shall pass'),L('Obroń falę bez utraty kryształu.','Hold a wave without losing a crystal.'),()=>!fl.crystalLost&&!fl.hunger?.ate],
    ['panic',L('Rozsądek zwyciężył','The sensible choice'),L('Przegoń dwóch bohaterów w jednej fali.','Scare away two heroes in one wave.'),()=>fl.stats.scared>=2],
    ['champion',L('Łowca czempionów','Champion hunter'),L('Przetrwaj piątą falę.','Survive the fifth wave.'),()=>run.wave===5],
    ['last',L('Ostatni oddech','Last breath'),L('Przetrwaj finał z jednym kryształem.','Finish wave ten with one crystal.'),()=>run.wave===10&&run.won&&run.crystals===1],
    ['night',L('Pan podziemi','Lord of the deep'),L('Wygraj na wysokim poziomie trudności.','Win a run on Hard.'),()=>run.wave===10&&run.won&&run.yd.difficulty==='hard'],
    ['endless',L('Jeszcze jedna fala','Just one more wave'),L('Obroń piętnastą falę.','Survive wave fifteen.'),()=>run.wave===15]
  ];
  function ydReadMedals(){try{const a=JSON.parse(localStorage.getItem('yatd-medals-v1'));return new Set(Array.isArray(a)?a:[])}catch(_){return new Set()}}
  function ydAwards(){
    run.ydAwards=[];
    if(!userStarted||!run.yd||run.crystals<=0)return;
    const medals=ydReadMedals();
    for(const [id,title,desc,test] of ydMilestones)if(!medals.has(id)&&test()){medals.add(id);run.ydAwards.push(title)}
    if(run.ydAwards.length)try{localStorage.setItem('yatd-medals-v1',JSON.stringify([...medals]))}catch(_){}
  }

  function ydPortrait(h,size=120) {
    const c=el('canvas','yd-person');
    c.width=Math.floor(size*.91); c.height=size;
    const g=c.getContext('2d');
    const cue=h.cueUntil>fl?.time?h.actionCue:null;
    const pose=({strike:'attack',cast:'cast',repair:'work',drink:'eat',help:'cast'})[cue]||'idle';
    if(typeof ydActor==='function')ydActor(g,h.type,c.width*.47,size*.90,size*.78,1,{
      seed:h.id??h.lvl??2, level:h.lvl||1, female:!!h.female, inv:h.inv||[], tonics:h.tonics, rations:h.rations, t:.8, pose,light:.87,crystal:h.crystal
    });
    else g.drawImage(sprite(h.type,0,false,false),4,8,c.width-8,c.height-16);
    return c;
  }
  function ydInspect(card,h){
    const hero=h.staminaMax?h:{...h};
    if(!hero.staminaMax)initHeroResources(hero);
    const wrap=el('section','yd-inspect'), list=el('div','yd-vitals');
    const meter=(key,name,value,top)=>{
      if(!(top>0))return;
      const label=el('div','yd-meter '+key),fill=el('i');
      fill.style.width=clamp(100*value/top,0,100)+'%';
      label.append(fill,el('span','',name),el('b','',Math.ceil(value)+' / '+Math.round(top)));
      list.append(label);
    };
    meter('vig',hero.winded?L('Bez tchu','Winded'):L('Kondycja','Stamina'),hero.stamina,hero.staminaMax);
    meter('mana','Mana',hero.mana,hero.manaMax);
    const load=loadOf(h), max=carryOf(h);
    list.append(el('div',load>max?'bad':'',L('Udźwig ','Load ')+dec(load.toFixed(1))+' / '+dec(max.toFixed(1))+' kg'));
    list.append(el('div','',hero.manaMax?L('Tonik many','Mana tonic')+' × '+hero.tonics:L('Racja żywnościowa','Rations')+' × '+hero.rations));
    wrap.append(ydPortrait(h),list);card.append(wrap);
    const cue=fl.time<hero.cueUntil?hero.actionCue:'';
    const verbs={cast:L('Rzuca zaklęcie','Casting'),strike:L('Atakuje','Striking'),dodge:L('Robi unik','Dodging'),block:L('Blokuje cios','Blocking'),drink:L('Uzupełnia siły','Replenishing'),equip:L('Zmienia ekwipunek','Equipping'),help:L('Pomaga kompanowi','Helping'),rally:L('Zagrzewa do walki','Rallying'),archery:L('Strzela','Shooting'),repair:hero.state==='disarm'?L('Rozbraja pułapkę','Disarming'):L('Naprawia','Repairing'),rest:L('Odpoczywa','Resting')};
    if(verbs[cue])card.append(el('div','yd-unlock',verbs[cue]));
    if(hero.winded)card.append(el('div','note',L('Bez tchu. Porusza się wolniej i słabiej walczy wręcz do odzyskania 30% kondycji.', 'Winded. Slower movement and weaker melee until 30% stamina.')));
  }
