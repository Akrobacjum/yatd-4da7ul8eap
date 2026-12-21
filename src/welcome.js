  // Changing the notice version publishes one message to existing players.
  // It is independent of tutorial progress, the save and sharing preferences.
  const ydNoticeVersion='1.35.7', ydNoticeKey='yatd-notice-v1'+(window.YD.demo?'-demo':'');
  function ydWelcome(card,enter){
    try{if(localStorage.getItem(ydNoticeKey)===ydNoticeVersion)return enter()}catch(_){}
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
    const link=ydCloudEnabled&&ydCloudLink();
    const label=el('label','welcome-nick'),nick=ydNickField('yd-welcome-nick',link,feedback),original=nick.value;
    if(link)feedback.textContent=nick.title;
    label.htmlFor=nick.id;
    label.append(el('span','',link?L('Tag zapisu','Save tag'):L('Twój nick','Nickname')),nick);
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
    const go=ydButton(actions,'yd-welcome-go',L('Do biura','Enter office'),()=>{
      if(!box.isConnected)return;
      nick.blur();
      const saved=nick.readOnly||nick.value===original||ydUpdateIdentity({nick:nick.value});
      if(saved)try{localStorage.setItem(ydNoticeKey,ydNoticeVersion)}catch(_){}
      enter();
    },'yd-major');
    go.prepend(ydPixelIcon('study'));
    box.append(art,copy);card.append(box);
  }
