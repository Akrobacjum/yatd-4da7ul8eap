  // Keep the first-visit form separate from the per-release notes. Both
  // markers are local, so a save imported from another device cannot dismiss
  // this installation's notes or change its reporting preferences.
  const ydNoticeVersion='1.35.11', ydNoticeKey='yatd-notice-v1'+(window.YD.demo?'-demo':'');
  const ydNewsKey='yatd-news-v1'+(window.YD.demo?'-demo':'');
  // This patch adds no release notes. Do not show the same notes twice.
  const ydNotesVersion=ydNoticeVersion==='1.35.11'?'1.35.10':ydNoticeVersion;
  function ydNotesSeen(){
    try{return [ydNoticeVersion,ydNotesVersion].includes(localStorage.getItem(ydNewsKey))}catch(_){return false}
  }
  function ydNews(card,enter,android){
    if(ydNotesSeen())return enter();
    card.replaceChildren();card.dataset.page='news';card.scrollTop=0;
    const box=el('section','yd-welcome yd-news'),head=el('header','yd-news-heading');
    const title=el('h2','',L('Co nowego?','What’s new?'));
    title.id='yd-news-title';
    box.setAttribute('aria-labelledby',title.id);
    // One combined catch-up for players updating from the first mobile release.
    const combined=ydNotesVersion==='1.35.10';
    const version=combined?L('Wersje ','Versions ')+'1.35.8 + 1.35.9 + '+ydNotesVersion:L('Wersja ','Version ')+ydNoticeVersion;
    head.append(el('div','yd-news-version',version),title);
    const list=el('ul','yd-news-list');
    function row(icon,label,detail){
      const item=el('li'),copy=el('div');
      copy.append(el('strong','',label),el('p','',detail));
      item.append(ydPixelIcon(icon),copy);list.append(item);
      return copy.firstElementChild;
    }
    if(ydCloudEnabled){
      row('heart',L('Lista znajomych','Friends list'),
        L('Zaproś gracza po nicku.','Invite a player by nickname.'));
    }
    if(combined){
      const tag=ydPlayerTag(ydAlbumOwner(!!window.YD.demo).identity.nick);
      const name=row('lock',L('Twój tag · ','Your tag · ')+tag,
        L('Gra losuje cztery cyfry.','Your name gets four random digits.'));
      Object.assign(name.style,{overflowWrap:'anywhere',unicodeBidi:'isolate'});
      row('trophy',L('Odbierz wszystko','Claim all'),
        L('Zbierz nagrody ze wszystkich zakładek zleceń.',
          'Collect rewards from all contract tabs in one tap.'));
      row('study',L('Nowe kształty komnat','New room shapes'),
        L('Różne kształty w biurze i lochu. Gabinet jest największy.',
          'Rooms across the office and dungeon have distinct shapes. Your study is the largest office room.'));
      row('eat',L('Kuchnia przy koszarach','Kitchen by the barracks'),
        L('Gobliny mają już tylko krok do obiadu.','Goblins are just a step away from lunch.'));
      row('roomArrow',L('Strzałki zgodne z mapą','Arrows follow the map'),
        L('Prowadzą do sąsiednich sal.',
          'Each arrow points toward the next room.'));
      if(android){
        row('gear',L('Automatyczne aktualizacje','Automatic updates'),
          L('Gra pobiera zmiany w tle. Zobaczysz je przy kolejnym starcie.',
            'Updates download in the background at launch. Restart the game to play the new version.'));
      }
      if(typeof ydPublicTests==='function'&&ydPublicTests()){
        row('jobs',L('Raporty i ankieta','Reports and survey'),
          sharingSession()?L('Po pierwszej grze możesz ją ocenić.','You can rate your first run when it ends.')
            :L('Włącz raporty, by ocenić pierwszą grę.','Enable reports to rate your first run.'));
      }
    }
    box.append(head,list);
    const offer=ydOfferAutoCloud();
    const foot=el('footer','yd-news-actions');
    function start(useCloud){
      if(!box.isConnected)return;
      if(offer)ydChooseCloud(useCloud);
      try{localStorage.setItem(ydNewsKey,ydNoticeVersion)}catch(_){}
      enter();
    }
    if(offer){
      box.classList.add('yd-offer-cloud');
      const info=el('p','yd-cloud-info',L('Chmura zapisuje profil i grę na serwerze. Tag pozwala przenieść postępy na inne urządzenie.',
        'Cloud saves store your profile and game on the server. Use your tag to transfer progress to another device.'));
      info.id='yd-cloud-info';
      const buttons=el('div','yd-save-mode');
      const cloud=ydButton(buttons,'yd-news-cloud',L('Graj z chmurą','Play with cloud saves'),()=>start(true),'yd-major');
      cloud.setAttribute('aria-describedby',info.id);
      ydButton(buttons,'yd-news-go',L('Tylko lokalnie','Local only'),()=>start(false),'yd-minor');
      foot.append(info,buttons);
    }else{
      // Returning players skip the sync choice. The combined notes can
      // still be taller than a phone in landscape, so scroll only the list.
      Object.assign(list.style,{minHeight:'0',maxHeight:'100%',overflowY:'auto',touchAction:'pan-y',scrollbarWidth:'thin'});
      const go=ydButton(foot,'yd-news-go',L('Do biura','Enter office'),()=>start(false),'yd-major');
      go.prepend(ydPixelIcon('study'));
    }
    box.append(foot);
    card.append(box);
  }
  function ydWelcome(card,enter){
    const android=typeof ydAndroidReports!=='undefined'&&ydAndroidReports;
    let previous='';
    try{previous=localStorage.getItem(ydNoticeKey)}catch(_){}
    // Android builds through 1.35.7 had no sharing switch. Show it once
    // on upgrade, including when a nickname is already saved.
    if(previous&&!(android&&/^1\.35\.[0-7]$/.test(previous)))return ydNews(card,enter,android);
    card.replaceChildren();card.dataset.page='welcome';card.scrollTop=0;
    const box=el('section','yd-welcome'),art=el('canvas'),copy=el('div','welcome-copy');
    box.setAttribute('aria-labelledby','welcome-title');
    art.width=288;art.height=131;art.setAttribute('aria-hidden','true');
    const picture=new Image();
    picture.onload=()=>ydDrawScenePlate(art,picture);
    picture.src='WELCOME_ART_URL';
    const title=el('h2','',L('Witaj w prototypie','Welcome to the'));
    title.id='welcome-title';
    title.append(' ',el('strong','',L('Dungeon Overlord','Dungeon Overlord prototype')));
    const prompt=el('p','welcome-prompt');
    const feedback=el('span','',L('Pomóż mi przetestować loch. Jak długo zdołasz karmić Serce bólem i strachem bohaterów?',
        'Help me test the dungeon. How long can you feed the Heart on the heroes’ pain and fear?'));
    feedback.id='yd-welcome-guide';
    prompt.append(el('strong','',L('Dziękuję za zainteresowanie grą!', 'Thanks for your interest in the game!')),' ',feedback);
    const link=ydBoundTag();
    const choose=ydCloudEnabled&&!link;
    const hint=el('p','welcome-help',L('Cyfry dodajemy automatycznie. Chmura zapisze profil i grę na serwerze.',
      'We add the digits for you. Cloud saves store your profile and game on the server.'));
    hint.id='yd-welcome-guide';
    if(choose){
      box.classList.add('welcome-choice');
      feedback.remove();
      prompt.replaceChildren(prompt.firstElementChild,' ',L('Pomóż mi przetestować loch.','Help me test the dungeon.'));
    }
    const label=el('label','welcome-nick'),nick=ydNickField('yd-welcome-nick',link,choose?hint:feedback),original=nick.value;
    if(link)feedback.textContent=nick.title;
    label.htmlFor=nick.id;
    label.append(el('span','',link?L('Tag zapisu','Save tag'):L('Twój nick','Nickname')),ydNickWithNumber(nick,link));
    const note=el('div','welcome-report'),online=typeof ydPublicTests==='function' && ydPublicTests();
    copy.append(el('div','welcome-version',L('Wersja ','Version ')+ydNoticeVersion),title,prompt);
    if(online){
      const toggle=ydButton(note,'yd-welcome-share','',()=>{
        try{ydSetSharing(!sharingSession());show()}
        catch(_){status.textContent=L('Nie udało się zmienić ustawienia.','Could not save your preference.')}
      });
      toggle.setAttribute('role','switch');
      const status=el('p');note.append(status);
      function show(){
        const on=!!sharingSession();
        toggle.setAttribute('aria-checked',String(on));
        toggle.replaceChildren(el('span','',L('Raporty dla twórcy','Playtest reports')),
          el('b','',on?L('Włączone','On'):L('Wyłączone','Off')));
        status.textContent=on?L('Wyniki, układ lochu, postępy i wydajność trafiają na Dysk Google twórcy bez nicku i ID urządzenia.',
          'Results, layouts, progress and performance go to the creator’s Google Drive without your nickname or device ID.'):
          L('Gra nie wysyła raportów. Włączysz je też w ustawieniach.',
            'Reports are off. You can also enable them in Settings.');
      }
      show();
    }else note.append(el('p','',L('W tej wersji raporty zostają na urządzeniu. Gra nie wysyła ich do twórcy.',
      'Reports stay on this device. This version does not send them to the creator.')));
    const actions=el('div','welcome-actions');
    function next(useCloud){
      if(!box.isConnected||box.dataset.mode==='restore'||$('#yd-cloud-window'))return;
      nick.blur();
      if(!nick.readOnly&&nick.value!==original&&!ydUpdateIdentity({nick:nick.value})){
        (choose?hint:feedback).textContent=L('Brak miejsca na zapis na tym urządzeniu.','No space to save on this device.');return;
      }
      if(choose){
        if(useCloud&&ydCloudChoice()==='off'){
          try{localStorage.removeItem(ydCloudChoiceKey)}catch(_){}
        }
        ydChooseCloud(useCloud);
      }
      try{localStorage.setItem(ydNoticeKey,ydNoticeVersion)}catch(_){}
      ydNews(card,enter,android);
    }
    if(!choose){
      copy.append(label,note,actions);
      if(link){
        const manage=ydButton(actions,'yd-welcome-cloud',L('Zapis w chmurze','Cloud save'),
          ()=>ydOpenCloud(card,ydAlbumOwner(false).identity.nick),'yd-minor');
        manage.setAttribute('aria-haspopup','dialog');
      }
      const go=ydButton(actions,'yd-welcome-go',ydNotesSeen()?L('Do biura','Enter office'):L('Dalej','Continue'),
        ()=>next(false),'yd-major');
      go.prepend(ydPixelIcon('study'));
    }else{
      const modes=el('div','welcome-modes');
      modes.setAttribute('role','group');
      modes.setAttribute('aria-label',L('Wybór profilu','Choose a profile'));
      const fresh=ydButton(modes,'yd-welcome-new',L('Nowy gracz','New player'),()=>select(false));
      const saved=ydButton(modes,'yd-welcome-cloud',L('Mam już zapis','Load a save'),()=>select(true));
      fresh.prepend(ydPixelIcon('study'));
      saved.prepend(ydPixelIcon('archive'));

      const tagLabel=el('label','welcome-nick'),tag=el('input');
      tagLabel.htmlFor=tag.id='yd-welcome-tag';
      tag.type='text';tag.autocomplete='off';tag.autocapitalize='none';tag.spellcheck=false;
      tag.enterKeyHint='go';tag.maxLength=520;tag.dir='ltr';tag.placeholder='Nick#1234';
      tagLabel.append(el('span','',L('Pełny tag','Full tag')),tag);
      const tip=el('p','welcome-help',L('Skopiuj tag z profilu w biurze na poprzednim urządzeniu. Potrzebujesz nicku, # i czterech cyfr.',
        'Copy the tag from your office profile on the other device. Include the nickname, # and four digits.'));
      tip.id='yd-welcome-tip';
      const error=el('p','welcome-error');error.id='yd-welcome-error';error.setAttribute('role','alert');
      tag.setAttribute('aria-describedby',tip.id+' '+error.id);
      tag.oninput=()=>{error.textContent='';tag.removeAttribute('aria-invalid')};
      const restore=el('div','welcome-actions');
      const inspect=L('Pokaż zapis','Preview save');
      const load=ydButton(restore,'yd-welcome-load',inspect,preview,'yd-major');
      load.setAttribute('aria-haspopup','dialog');
      const play=ydButton(actions,'yd-welcome-go',L('Graj z chmurą','Play with cloud saves'),()=>next(true),'yd-major');
      play.setAttribute('aria-describedby',hint.id);
      ydButton(actions,'yd-welcome-local',L('Tylko lokalnie','Local only'),()=>next(false),'yd-minor');
      copy.append(modes,label,tagLabel,hint,tip,error,actions,restore,note);
      let checking=false;
      function select(existing){
        if(checking)return;
        box.dataset.mode=existing?'restore':'new';
        fresh.setAttribute('aria-pressed',String(!existing));
        saved.setAttribute('aria-pressed',String(existing));
        label.hidden=hint.hidden=actions.hidden=existing;
        tagLabel.hidden=tip.hidden=restore.hidden=error.hidden=!existing;
      }
      select(false);
      // A pasted save tag belongs in the restore field. Never create an
      // account from a pasted tag or make a request until explicitly asked.
      nick.addEventListener('input',e=>{
        if(e.isComposing)return;
        const raw=nick.value.normalize('NFC').trim();
        if(!raw.includes('#'))return;
        nick.value=original;tag.value=raw;tag.oninput();select(true);tag.focus();
      },true);
      tag.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();load.click()}
      };
      const keyboard=()=>tag.scrollIntoView({block:'center',inline:'nearest'});
      tag.onfocus=()=>window.visualViewport?.addEventListener('resize',keyboard);
      tag.onblur=()=>window.visualViewport?.removeEventListener('resize',keyboard);
      async function preview(){
        if(checking||box.dataset.mode!=='restore'||!box.isConnected)return;
        const code=tag.value.trim().normalize('NFC');
        if(!ydValidTag(code)){
          error.textContent=L('Wpisz cały tag, np. Mrok#0042.','Enter the full tag, e.g. Shade#0042.');
          tag.setAttribute('aria-invalid','true');tag.focus();return;
        }
        tag.blur();error.textContent='';checking=true;
        fresh.disabled=saved.disabled=load.disabled=tag.disabled=true;
        load.textContent=L('Szukam zapisu…','Finding save…');
        try{
          const data=await ydReadCloudPreview(code);
          if(box.isConnected)ydOpenCloud(card,'',data);
        }catch(e){
          error.textContent=e.message==='not_found'?L('Nie znaleziono zapisu. Sprawdź tag i czy na poprzednim urządzeniu włączono chmurę.',
            'Save not found. Check the tag and make sure cloud saves were enabled on the other device.'):
            e.message==='limited'?L('Za dużo prób. Spróbuj ponownie za kilka minut.','Too many attempts. Try again in a few minutes.'):
            e.message==='invalid'?L('Nie udało się odczytać tego zapisu.','Could not read this save.'):
            L('Nie można połączyć się z chmurą. Sprawdź internet i spróbuj ponownie.',
              'Could not reach cloud saves. Check your connection and try again.');
          error.scrollIntoView({block:'nearest'});
        }finally{
          fresh.disabled=saved.disabled=load.disabled=tag.disabled=checking=false;
          load.textContent=inspect;
        }
      }
    }
    box.append(art,copy);card.append(box);
  }
