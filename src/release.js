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
    return ydControls({mode:o.mode,demo:ydDemo});
  }
  function ydButton(parent,id,text,action,cls=''){
    const b=el('button',cls,text);b.type='button'; if(id)b.id=id;
    if(typeof text==='string' && text.includes('♛'))ydCrownText(b);
    if((id==='yd-back'&&text.startsWith('‹ '))||id==='of-close-sites'||id==='goal-close'){
      b.replaceChildren(ydPixelIcon('back'),text.replace(/^‹ /,''));
    }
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
    const covered=card.querySelector(':scope > .of-underlay');
    const behind=covered||card.querySelector(':scope > .of-frame')?.coverOffice?.();
    const pane=el('section','yd-pane'),bar=el('header','yd-bar');
    card.dataset.page=page;card.scrollTop=0;
    // The office behind the window dims once and then stays in place.
    behind?.classList.toggle('of-dimming',!covered);
    if(covered){for(const n of [...card.children])if(n!==covered)n.remove();card.prepend(pane)}
    else card.replaceChildren(...[pane,behind].filter(Boolean));
    pane.append(bar);
    const back=ydButton(pane,'yd-back','‹ '+L('Wróć','Back'),()=>renderStart(card),'yd-back');
    bar.append(el('h2','',title));
    return pane;
  }
  function ydSetup(card,guide=false){
    const choice=ydRead();
    const box=ydPane(card,'setup',guide?L('Samouczek','Tutorial'):L('Nowy loch','New dungeon'));
    const body=el('div','yd-scroll');box.append(body);
    const label=L('Sterowanie pułapkami','Trap controls');
    const buttons=el('div','yd-options yd-mode'),info=el('p','yd-copy');
    buttons.setAttribute('role','group');
    buttons.setAttribute('aria-label',label);
    const goal=el('section','yd-goal');
    goal.append(ART.cardImg('panic'),el('p','',L('Chroń Gloomheart i jak najdłużej trzymaj bohaterów przy życiu. Im dłużej cierpią, tym więcej Grozy dają kolejne rany i strach.',
      'Guard the Gloomheart and keep heroes alive as long as you can. The longer they suffer, the more Dread each new wound or scare earns.')));
    body.append(goal,el('div','yd-label',label),buttons,info);
    const select=mode=>{
      choice.mode=mode.id;
      for(const b of buttons.children)b.setAttribute('aria-pressed',String(b.id==='yd-'+mode.id));
      info.textContent=mode.desc;
    };
    for(const mode of ydModes){
      const b=ydButton(buttons,'yd-'+mode.id,'',()=>select(mode));
      b.append(el('strong','',mode.name));
    }
    select(ydModes.find(m=>m.id===choice.mode));
    ydButton(box,'yd-begin',guide?L('Zacznij naukę','Begin tutorial'):L('Rozpocznij','Begin run'),()=>ydAsk(card,guide,choice),'yd-major');
  }
  function ydBook(card){
    const box=ydPane(card,'book',L('Księga lochu','Dungeon codex'));
    const tabs=el('div','yd-options yd-booktabs'),body=el('div','yd-scroll yd-index');
    const sections=[L('Zasady','Rules'),L('Bohaterowie','Heroes'),L('Mechaniki','Mechanics'),L('Lore','Lore'),L('Kronika','Records'),L('Statusy','Statuses')];
    const filter=el('input','yd-query');filter.placeholder=L('Wyszukaj…','Search…');filter.setAttribute('aria-label',filter.placeholder);
    box.append(tabs,filter,body);
    const footer=el('footer','yd-pagebar');box.append(footer);
    body.classList.add('yd-reading');
    body.dataset.empty=L('Brak pasujących wpisów','No matching entries');
    const reader=ydReadPages(body,footer,filter);
    footer.prepend(box.querySelector('#yd-back'));
    const row=(name,text,art,tag)=>{
      const r=el('article','yd-entry');body.append(r);
      if(art){const a=el('div','yd-preview');a.append(art);r.append(a)}
      const t=el('div'),h=el('strong','',name);if(tag)h.append(el('small','',tag));t.append(h,el('div','',text));r.append(t);
    };
    function show(i){
      body.replaceChildren();body.scrollTop=0;filter.value='';filter.hidden=i===0||i===4||i===3;
      body.dataset.section=i;
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.id==='section-'+i));
      if(i===0){
        const legacy=ydInExpedition() && !run.oneHeart;
        row(L('Nakarm Gloomheart','Feed the Gloomheart'),L(
          'Zatrzymaj bohaterów w lochu jak najdłużej. Zadawaj im jak najwięcej bólu i strachu, póki żyją. Każda kolejna rana i każdy przestrach dają Grozę, z której powstaje Esencja dla Gloomhearta.',
          'Keep heroes alive in your dungeon for as long as you can. Inflict as much pain and fear as possible. Each new wound or scare earns Dread that becomes Essence for the Gloomheart.'
        ),ydPixelIcon('heart'));
        row(L('Ból i strach','Pain and fear'),tormentRule());
        if(!legacy) row(L('Chroń Gloomheart','Guard the Gloomheart'),L('Przegrasz, jeśli bohater wyniesie Gloomheart z lochu. Wystrasz lub zabij nosiciela przed wyjściem, a Gloomheart wróci do komnaty. Przetrwaj ','You lose if a hero escapes with the Gloomheart. Scare or kill the carrier before they escape to return the Gloomheart to its chamber. Survive ')+(ydDemo?5:10)+L(' fal.',' waves.'));
        else row(L('Chroń Gloomheart','Guard the Gloomheart'),L('Każda udana kradzież kosztuje Gloomheart 1 PŻ. Zastawiaj pułapki także na powrocie. Przetrwaj ','Each successful theft costs the Gloomheart 1 HP. Trap their way back, too. Survive ')+(ydDemo?5:10)+L(' fal.',' waves.'));
        if(!legacy && !ydDemo) {
          row(L('Obrona Gloomhearta','Gloomheart defence'),L(
            'Podczas kradzieży Gloomheart zadaje pierwszemu napastnikowi 5 obrażeń na sekundę. Strach zwykłych bohaterów rośnie o 15% odwagi na sekundę w pierwszej fali i o 4% w kolejnych. W samouczku Gloomheart broni się mocniej przez cztery fale i zawsze odpiera pierwszą.',
            'During theft the Gloomheart deals 5 damage per second to the first attacker. Ordinary heroes gain fear equal to 15% of their courage per second on wave one and 4% from wave two. In the tutorial the Gloomheart is stronger for four waves and always repels the first wave.'
          ));
          row(L('Pościg za nosicielem','Chasing the carrier'), L('Już pierwsza drużyna może wyrwać Gloomheart. Samotny bohater potrzebuje zwykle 6,5 s. Drużyna potrafi go wyrwać szybciej. Nosiciel porusza się z 55% zwykłej prędkości i stopniowo traci odwagę. Eskorta może przejąć Gloomheart.',
            'The first party can already take the Gloomheart. A lone hero normally needs 6.5 seconds. A group can do it faster. The carrier moves at 55% speed and gradually loses courage. An escort can take over.'));
          row(L('Alarm Gloomhearta','Gloomheart alarm'), L('Pierwsze wyrwanie Gloomhearta w fali alarmuje pobliskie potwory na 6 s. Czas pozostały do odnowienia pułapek podłogowych skraca się o połowę. Rozbrojone pułapki pozostają rozbrojone. Przekazanie Gloomhearta nie powtarza alarmu.',
            'The first theft each wave alerts nearby monsters for 6 seconds and halves the remaining cooldown of floor traps. Disarmed traps stay disarmed. Handing off the Gloomheart does not repeat the alarm.'));
        }
        row(L('Buduj i eksperymentuj','Build and experiment'),L('Wybierz element i podświetlone pole. Myszą kliknij element, żeby go przenieść, usunąć lub ulepszyć. Palcem stuknij raz, by przenieść, dwa razy, by ulepszyć. Przytrzymaj kafelek, aby przeczytać opis. Otwórz Zwiad, żeby poznać drużynę. Tak samo budujesz w trakcie najazdu, poza pokojami, w których są bohaterowie.', 'Choose an item and a highlighted tile. Click to move, remove or upgrade. On touchscreens tap once to move, twice to upgrade. Hold a tile for its description. Scout the next party by tapping the wave number. Building works the same way during a raid, except in rooms with heroes.'));
        row(L('Zarządzanie talią','Managing your deck'),L('Przytrzymaj kartę, by poznać efekt. Przeciągnij ją do talii lub nieaktywnego schowka. Przekładaj karty, by zmienić cel Kopisty. Między falami przeciągnij swoją kartę na oferty lub kafelek Sklep, by ją sprzedać. Darów Gloomhearta nie można sprzedać.', 'Hold to inspect. Drag a card into your deck or inactive stash. Reorder to change the Copyist target. Between waves, drag an owned card onto the offers or the Shop tile to sell. Gloomheart gifts cannot be sold.'));
        if (!legacy && !ydDemo) {
          row(L('Szyk bohaterów','Hero guard'),vanguardRule() + ' ' + vanguardStats() +
            L(' W samouczku szyk działa od piątej fali.', ' In the tutorial, guard begins on wave five.'));
          row(L('Udział Gloomhearta','The Gloomheart’s share'),surplusRule());
        }
        row(L('Głód i Esencja','Hunger and Essence'),L('Rany i strach dają Grozę. Łupy podbijają Chciwość, a szybkie serie trafień budują combo. To zwiększa zysk Esencji. Od drugiej fali Gloomheart je pierwszy. Po fali dobiera brakującą Esencję z sakiewki. ','Wounds and fear earn Dread. Treasure boosts Greed and quick hits build combos. All three earn you more Essence. Starting on wave two, the Gloomheart eats first. After each wave it takes any shortfall from your purse. ')+
          (legacy ? L('Jeśli zabraknie Esencji, Gloomheart straci 1 PŻ.','Running short costs the Gloomheart 1 HP.') : L('Jeśli nadal zabraknie Esencji, Gloomheart umrze z głodu.','If that is not enough, the Gloomheart will starve to death.')));
        row(L('Przerwa','Take a break'), L('W trakcie fali rozwiń budowę, by zatrzymać czas. Menu pozwala zapisać grę. Przytrzymaj mapę, by przyspieszyć.', 'Expand Build during a raid to pause. Save from the menu. Hold the map to speed up.'));
        row(L('Biuro Złodupca','Overlord’s office'),L('Korony za obronę dostajesz po fali. Nagrody za zlecenia czekają w biurze, aż wybierzesz „Odbierz”. W biurze wydajesz je na stałe projekty. Zmiany zobaczysz w nowej grze. Esencja i karty zostają w bieżącym lochu.', 'Earn Crowns for defending waves. Tap “Claim” on completed contracts in the office. Spend them at the office. Purchases apply from your next run. Essence and cards last one run.'));
        row(L('Ulepszenia','Upgrades'),L('Pułapki i potwory zmieniają wygląd z każdym ulepszeniem. Na III poziomie wybierasz A lub B. Poziomy II i III kupionych elementów odblokujesz za korony w drzewie rozwoju. Budowle, meble i skarby zmieniają się wraz z pomieszczeniem. Kamienie na posadzce oznaczają poziom rodziny.', 'Traps and monsters change with each upgrade. Choose A or B at level III. Unlock levels II and III of purchased elements with Crowns in the research tree. Buildings, furniture and treasure change with the room. Floor gems show the family level.'));
        row(L('Zmęczenie','Fatigue'),L('Stuknij bohatera podczas najazdu. Sprawdź jego siły, zapasy i ciężar plecaka. Obciążony łupem bohater wolniej wraca do wyjścia.', 'Inspect a hero during a raid to see stamina, supplies and pack weight. Loot slows their return to the exit.'));
        ydModes.forEach(m=>row(m.name,m.desc));
        if(PC())row(L('Klawiatura','Keyboard'),L('WASD: mapa · Q/E: kategorie · 1–9: wybór · Enter: fala · P: pauza · F: przyspiesz · Esc: wróć','WASD: pan · Q/E: tabs · 1–9: select · Enter: wave · P: pause · F: speed up · Esc: back'));
        row(L('Dane i napisy','Data & credits'),L('Postęp i raporty zapisują się tutaj. Na GitHub Pages raporty z nowych gier są domyślnie wysyłane. Wyłączysz to w ustawieniach.','Progress and reports stay on this device. GitHub Pages shares new playtest reports by default. Turn it off in Settings.')+'  •  Akrobacjum  /  Alegreya Sans, Grenze Gotisch, Jersey 10 (SIL OFL 1.1).');
      }else if(i===1){
        Object.entries(HEROES).forEach(([k,h])=>{
          const im=ydPortrait({type:k});
          row(h.name[0],CLASS_SKILL[k]||L('Poszukiwacz przygód','Adventurer'),im,h.hp+' HP · '+h.dps+' DPS');
        });
      }else if(i===2){
        ydCodexMechanics(row);
        ydCodexSurvivors(row);
      }else if(i===3){
        ydCodexLore(row);
      }else if(i===5){
        row(L('Kolejność ma znaczenie','Order matters'),L('Woda po ogniu tworzy Parę. Ogień po wodzie zadaje połowę obrażeń. Bagno moczy na 4 s, rozbity tonik na 3,5 s, a Zalewnia na 8 s. Stuknij bohatera, by sprawdzić, ile czasu zostało.', 'Water after fire creates Steam. Fire after water deals half damage. A swamp soaks for 4 s, a thrown tonic for 3.5 s and a floodgate for 8 s. Tap a hero to see the time left.'));
        const sentence = s => s[0].toUpperCase()+s.slice(1)+'.';
        const pairs={
          seep:['bleed','poison',STATUS.poison.name], discord:['marked','seduced',STATUS.seduced.name],
          shatter:['dazed','hammer',L('cios obuchowy','blunt hit')],
          outbreak:['infected','hammer',L('cios obuchowy','blunt hit')],
          blaze:['oiled','fire',L('ogień','fire')], detonate:['poison','fire',L('ogień','fire')],
          shock:['wet','bolt',L('piorun','lightning')], steam:['burn','wet',L('woda','water')],
          frost:['wet','ice',L('lód','ice')], rise:['infected','skull',L('śmierć','death')]
        };
        for(const [key,r] of Object.entries(REACTIONS)){
          const [first,second,label]=pairs[key];
          const pic=ART.pic(25,9,1);
          pic.g.drawImage(ART.status(first),0,0);
          ART.bits(pic,'plus',9,1);
          if(STATUS[second])pic.g.drawImage(ART.status(second),16,0);
          else ART.bits(pic,second,17,1);
          pic.c.style.cssText='width:100%;image-rendering:pixelated';
          row(r.name,sentence(r.desc),pic.c,STATUS[first].name+' + '+label);
        }
        for(const [k,s] of Object.entries(STATUS)){
          const img=el('img');img.alt='';img.src=ART.statusUrl(k);img.width=36;img.height=36;
          row(s.name,sentence(s.desc),img);
        }
      }else{
        const r=loadRecords(),p=ydProgress();
        row(L('Najlepszy wynik','High score'), Math.round(r.best)+L(' Esencji · ukończone fale: ',' Essence · best wave cleared: ')+p.bestWave);
        row(L('Zakończone gry','Finished runs'),r.runs+L(' · zwycięstwa: ',' · wins: ')+r.wins);
        const reports=el('section','yd-group');body.append(reports);reportList(reports);
        const earned=ydReadMedals();
        for(const [id,title,desc] of ydMilestones)row(title,desc,null,earned.has(id)?L('Zdobyte ✓','Earned ✓'):L('Do zdobycia','Locked'));
      }
      reader.measure(true);
    }
    [0,2,3,1,5,4].forEach(i=>ydButton(tabs,'section-'+i,sections[i],()=>show(i)));show(0);
  }
  // The note follows the saved setting, including when autoplay is restricted.
  function ydTitleMusic(card) {
    const key='yatd-title-volume';
    let volume=S.music>0?S.music:DEFAULTS.music;
    if(!S.music)try{
      const previous=Number(localStorage.getItem(key));
      if(previous>0&&previous<=1)volume=previous;
    }catch(_){}
    const button=ydButton(card,'yd-title-music','',()=>{
      if(S.music>0){
        volume=S.music;
        try{localStorage.setItem(key,String(volume))}catch(_){}
        S.music=0;
      }else{
        S.music=volume;
        musicStart();
      }
      saveSettings();
      sync();
    });
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h4V4h5V3h5v14h-1v1h-1v1h-4v-1h-1v-3h1v-1h4V8h-3v1h-5v1H9v9H8v1H7v1H3v-1H2v-3h1v-1h4Z"/><path class="yd-mute" d="M3 3l18 18" stroke="#131318" stroke-width="5"/><path class="yd-mute" d="M3 3l18 18" stroke="#db9b86" stroke-width="2"/></svg>';
    button.append(el('span','',L('Muzyka','Music')));
    const sync=()=>{
      const active=S.music>0;
      button.setAttribute('aria-pressed',String(active));
      button.title=active?L('Wycisz muzykę','Mute music'):L('Włącz muzykę','Enable music');
    };
    sync();
    musicStart();
  }
  let ydLaunched=false;
  function renderStart(card){
    userStarted=false;clearTimeout(saveTimer);ff=false;
    if(ydLaunched)return ydArriveOffice(card);
    card.replaceChildren();card.dataset.page='title';card.scrollTop=0;
    const plateReady=ydStageTitle(card);
    const home=el('main','yd-home'),mark=el('h1','yd-mark');
    mark.setAttribute('aria-label',ydGameName);
    mark.append(el('strong','','Gloomheart'),' ',el('span','','Dungeon Roguelike'));
    home.append(mark);card.append(home);
    ydTitleMusic(card);
    const enter=go=>{
      if(start.disabled||ydLaunched)return;
      goFullscreen();
      ydLaunched=true;
      go();
    };
    const start=ydButton(home,'yd-start',L('Wczytywanie…','Loading…'),()=>enter(()=>ydEnterOffice(card)),'yd-major');
    start.disabled=true;
    if(ydNewVisitor&&ydFirstDungeon){
      // A returning player on a new device can load a save before the tutorial.
      if(ydCloudEnabled&&!ydBoundTag()&&!loadSave())
        ydButton(home,'yd-title-load',L('Mam już zapis','Load a save'),
          ()=>enter(()=>ydWelcome(card,()=>ydEnterOffice(card),true)),'yd-minor');
      ydTitleReports(home);
    }
    const version=ydButton(card,'yd-version',ydVersionName(ydDemo?'DEMO   /   0.36.0':'PREVIEW   /   0.36.0'),()=>ydChangelog(version),'yd-version');
    version.title=L('Lista zmian','Changelog');version.setAttribute('aria-haspopup','dialog');
    Promise.allSettled([document.fonts.ready,plateReady]).then(()=>{
      if(start.isConnected){start.textContent='Start';start.disabled=false}
    });
  }
  // The first dungeon starts before the welcome form, so the reporting
  // choice has to be visible (and reversible) on the title screen.
  function ydTitleReports(home){
    if(typeof ydPublicTests!=='function'||!ydPublicTests())return;
    const toggle=ydButton(home,'yd-title-share','',()=>{
      try{ydSetSharing(!sharingSession())}catch(_){}
      show();
    });
    toggle.setAttribute('role','switch');
    function show(){
      const on=!!sharingSession();
      toggle.setAttribute('aria-checked',String(on));
      toggle.replaceChildren(el('span','',L('Anonimowe raporty dla twórcy','Anonymous reports for the creator')),
        el('b','',on?L('Włączone','On'):L('Wyłączone','Off')));
    }
    show();
  }
  window.yatdBack=()=>{
    if($('#yf-office-window')?.open){
      const map=$('#yf-map');
      if(map&&!map.parentElement.hidden)map.click();
      else $('#yf-office-window').close();
      return true;
    }
    if($('#yd-friends-window')?.open&&$('#yf-back')){$('#yf-back').click();return true}
    if($('#yd-friends-window')?.open){$('#yd-friends-close')?.click();return true}
    if($('#yd-survey')?.open){$('#survey-skip')?.click();return true}
    if($('#yd-cloud-window')?.open){$('#yc-close')?.click();return true}
    if($('#yd-profile-window')?.open){$('#yd-profile-window').close();return true}
    if($('#yd-reset-cancel')){$('#yd-reset-cancel').click();return true}
    // Back must never opt the player in to cloud saves.
    if($('#yd-welcome-local')){
      if($('#yd-welcome-cloud')?.getAttribute('aria-pressed')==='true'){
        $('#yd-welcome-new').click();return true;
      }
      return false;
    }
    if($('#yd-welcome-go')){$('#yd-welcome-go').click();return true}
    if($('#yd-news-go')){$('#yd-news-go').click();return true}
    if($('#of-cancel-refresh')){$('#of-cancel-refresh').click();return true}
    if($('#yd-archive-back')){$('#yd-archive-back').click();return true}
    if($('#yd-changes')?.open){$('#yd-changes').close();return true}
    if($('#yd-settings-window')?.open){$('#yd-settings-window').close();return true}
    if(ydLift){ydCancelLift();return true}
    if($('#yd-skip-intro')){$('#yd-skip-intro').click();return true}
    if(modalKind==='start' && $('#of-close-sites')){$('#of-close-sites').click();return true}
    if(modalKind==='start' && $('#of-cancel-hall')){$('#of-cancel-hall').click();return true}
    if(modalKind==='start' && $('.of-return:not([hidden]) #yd-back')){$('#yd-back').click();return true}
    if(modalKind==='start'){if(['title','office'].includes($('#card').dataset.page))return false;const b=$('#yd-back');if(b)b.click();else renderStart($('#card'));return true}
    if(modalKind==='menu'){$('#menu-back').click();return true}
    if(modalKind==='settings'){settingsBack(curModal)();return true}
    if(modalKind==='shop'){$('#shop-close')?.click();return true}
    if(modalKind==='end'){($('#end-back')||$('#end-office'))?.click();return true}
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
  document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();if(ydLift)ydCancelLift();else window.yatdBack()}},true);
  function ydAction(){
    if(!fl||!run)return;
    const raid=fl.phase==='raid',building=fl.phase==='build';
    $('#app').classList.toggle('yd-raiding',raid);
    if(raid)$('#tray-label').textContent=trayIsOpen()?L('▶ Wznów','▶ Resume'):L('Ⅱ Pauza i budowa','Ⅱ Pause & build');
  }
  // Local milestones survive restart and never require a network profile.
  const ydMilestones=[
    ['defense',L('Ani jednego','None shall pass'),L('Obroń Gloomheart i nakarm go do końca fali.','Defend and feed the Gloomheart for a wave.'),()=>!fl.crystalLost&&!fl.hunger?.ate&&!ydStarved()],
    ['panic',L('Rozsądek zwyciężył','The sensible choice'),L('Przegoń dwóch bohaterów w jednej fali.','Scare away two heroes in one wave.'),()=>fl.stats.scared>=2],
    ['champion',L('Łowca czempionów','Champion hunter'),L('Przetrwaj piątą falę.','Survive the fifth wave.'),()=>run.wave===5],
    ['last',L('Ostatni oddech','Last breath'),L('Odzyskaj Gloomheart w dziesiątej fali i wygraj.','Recover the Gloomheart in wave ten and win.'),()=>run.wave===10&&run.won&&(run.oneHeart?fl.stats.crystalSaved>0:run.crystals===1)],
    ['night',L('Pan podziemi','Lord of the deep'),L('Obroń loch przez 10 fal.','Defend the dungeon for 10 waves.'),()=>run.wave===10&&run.won],
    ['endless',L('Jeszcze jedna fala','Just one more wave'),L('Obroń piętnastą falę.','Survive wave fifteen.'),()=>run.wave===15]
  ];
  function ydReadMedals(){try{const a=JSON.parse(localStorage.getItem('yatd-medals-v1'));return new Set(Array.isArray(a)?a:[])}catch(_){return new Set()}}
  function ydAwards(){
    run.ydAwards=[];
    if(!userStarted||!run.yd||ydDefeated())return;
    const medals=ydReadMedals();
    for(const [id,title,desc,test] of ydMilestones)if(!medals.has(id)&&test()){medals.add(id);run.ydAwards.push(title)}
    if(run.ydAwards.length)try{localStorage.setItem('yatd-medals-v1',JSON.stringify([...medals]));ydCloudMark()}catch(_){}
  }

  function ydPortrait(h) {
    const cue=h.cueUntil>fl?.time?h.actionCue:null;
    const pose=({strike:'attack',cast:'cast',repair:'work',drink:'eat',help:'cast'})[cue]||'idle';
    const c=ydDollPanel(h.type,{
      seed:h.id??h.lvl??2, level:h.lvl||1, boss:h.boss, female:!!h.female, inv:h.inv||[], tonics:h.tonics, rations:h.rations, t:.8, pose,light:.87,crystal:h.crystal
    },true);
    c.className='yd-person';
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

  ydCloudStart();
