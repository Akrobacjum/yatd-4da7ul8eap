  // Keep the first-visit form separate from the per-release notes. Both
  // markers are local, so a save imported from another device cannot dismiss
  // this installation's notes or change its reporting preferences.
  const ydNoticeVersion='1.35.10', ydNoticeKey='yatd-notice-v1'+(window.YD.demo?'-demo':'');
  const ydNewsKey='yatd-news-v1'+(window.YD.demo?'-demo':'');
  function ydNews(card,enter,android){
    let seen=false;
    try{seen=localStorage.getItem(ydNewsKey)===ydNoticeVersion}catch(_){}
    if(seen)return enter();
    card.replaceChildren();card.dataset.page='news';card.scrollTop=0;
    const box=el('section','yd-welcome yd-news'),head=el('header','yd-news-heading');
    const title=el('h2','',L('Co nowego?','What’s new?'));
    title.id='yd-news-title';
    box.setAttribute('aria-labelledby',title.id);
    // One combined catch-up for players updating from the first mobile release.
    const combined=ydNoticeVersion==='1.35.10';
    const version=combined?L('Wersje ','Versions ')+'1.35.8 + 1.35.9 + '+ydNoticeVersion:L('Wersja ','Version ')+ydNoticeVersion;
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
    const label=el('label','welcome-nick'),nick=ydNickField('yd-welcome-nick',link,feedback),original=nick.value;
    if(link)feedback.textContent=nick.title;
    label.htmlFor=nick.id;
    label.append(el('span','',link?L('Tag zapisu','Save tag'):L('Twój nick','Nickname')),ydNickWithNumber(nick,link));
    const note=el('div','welcome-report'),online=typeof ydPublicTests==='function' && ydPublicTests();
    copy.append(el('div','welcome-version',L('Wersja ','Version ')+ydNoticeVersion),title,prompt,label,note);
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
        status.textContent=on?L('Gra wysyła na Dysk Google twórcy m.in. wyniki, układ lochu, postępy, zdarzenia i wydajność. Raporty pomijają nick i identyfikator urządzenia.',
          'The creator receives results, layouts, progress, events and performance via Google Drive. Reports omit your nickname and device ID.'):
          L('Gra nie wysyła raportów. Możesz je włączyć dla nowych rozgrywek tutaj lub w ustawieniach.',
            'No reports will be sent. Enable them here or in Settings for future runs.');
      }
      show();
    }else note.append(el('p','',L('W tej wersji raporty zostają na urządzeniu. Gra nie wysyła ich do twórcy.',
      'Reports stay on this device. This version does not send them to the creator.')));
    const actions=el('div','welcome-actions');
    copy.append(actions);
    if(ydCloudEnabled){
      const cloud=ydButton(actions,'yd-welcome-cloud',L('Zapis w chmurze','Cloud save'),()=>{
        nick.blur();
        ydOpenCloud(card,link?ydAlbumOwner(false).identity.nick:nick.value);
      },'yd-minor');
      cloud.setAttribute('aria-haspopup','dialog');
      cloud.title=link?L('Zarządzaj zapisem w chmurze','Manage your cloud save')
        :L('Wczytaj zapis lub utwórz nowy tag','Load a save or create a new tag');
    }
    let next=L('Dalej','Continue');
    try{if(localStorage.getItem(ydNewsKey)===ydNoticeVersion)next=L('Do biura','Enter office')}catch(_){}
    const go=ydButton(actions,'yd-welcome-go',next,()=>{
      if(!box.isConnected)return;
      nick.blur();
      const saved=nick.readOnly||nick.value===original||ydUpdateIdentity({nick:nick.value});
      if(saved)try{localStorage.setItem(ydNoticeKey,ydNoticeVersion)}catch(_){}
      ydNews(card,enter,android);
    },'yd-major');
    go.prepend(ydPixelIcon('study'));
    box.append(art,copy);card.append(box);
  }
