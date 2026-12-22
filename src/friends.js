  // Invitations are addressed by nickname. Relationship IDs never appear
  // in the dialog and serve only to act on an existing request or friend.
  function ydOpenFriends(){
    const existing=document.getElementById('yd-friends-window');
    if(existing)return existing;
    const dialog=el('dialog'),head=el('header'),title=el('h2','',L('Znajomi','Friends'));
    dialog.id='yd-friends-window';title.id='yf-title';title.autofocus=true;title.tabIndex=-1;
    dialog.setAttribute('aria-labelledby',title.id);
    const crest=el('div','yf-crest');
    crest.append(ydAvatarArt(1),ydAvatarArt(10));head.append(crest,title);
    const refresh=ydButton(head,'yf-refresh',L('Odśwież','Refresh'),()=>send('list'));
    const close=ydButton(head,'yd-friends-close','×',()=>dialog.close());
    close.setAttribute('aria-label',L('Zamknij','Close'));
    const body=el('div','yf-body'),search=el('section','yf-search'),fields=el('div','yf-fields');
    const label=el('label');
    const nick=el('input');
    nick.id=label.htmlFor='yf-nick';nick.dir='auto';
    nick.type='text';nick.autocomplete='off';nick.autocapitalize='none';nick.spellcheck=false;nick.enterKeyHint='send';
    nick.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();invite.click()}
    });
    fields.append(nick);
    const invite=ydButton(fields,'yf-invite','',submit,'yf-main');
    const hint=el('p');
    hint.id='yf-hint';
    const status=el('p');status.id='yf-status';status.setAttribute('role','status');
    nick.setAttribute('aria-describedby',hint.id+' '+status.id);
    search.append(label,fields,hint,status);
    const panel=el('section','yf-panel'),tabs=el('div','yf-tabs'),list=el('ul','yf-list');
    let page=0,groups=[];
    const pager=ydPageNav(next=>{
      if(confirming){confirming='';page=next;render(true)}
      else showPage(next);
    });
    pager.node.hidden=true;
    list.id='yf-list';panel.append(tabs,list,pager.node);
    const sections={
      friends:[L('Znajomi','Friends'),L('Nie masz jeszcze znajomych','No friends yet'),L('Wpisz nick gracza i wyślij pierwsze zaproszenie.','Enter a player’s name to send your first request.')],
      incoming:[L('Otrzymane','Received'),L('Brak nowych zaproszeń','No new requests'),L('Tutaj przyjmiesz lub odrzucisz zaproszenia.','You can accept or decline requests here.')],
      outgoing:[L('Wysłane','Sent'),L('Brak wysłanych zaproszeń','No pending requests'),L('Tutaj zobaczysz, kto jeszcze nie odpowiedział.','See which players haven’t replied yet.')]
    };
    const messages={
      ambiguous:L('Kilka starszych profili ma ten sam nick. Nie wysłano zaproszenia.',
        'Several older profiles share this nickname. No request was sent.'),
      nickname_taken:L('Ten nick jest zajęty. Wybierz inny.','That nickname is taken. Choose another.'),
      not_found:L('Nie znaleziono gracza. Sprawdź nick i zapytaj, czy korzysta z chmury.',
        'Player not found. Check the name and ask whether they use cloud saves.'),
      self:L('Nie możesz zaprosić siebie.','You can’t invite yourself.'),
      pending:L('To zaproszenie już czeka na odpowiedź.','You’ve already sent this request.'),
      incoming:L('Ta osoba już Cię zaprosiła. Sprawdź otrzymane zaproszenia.',
        'This player has already invited you. Check your received requests.'),
      already:L('Ta osoba jest już na Twojej liście.','This player is already on your list.'),
      missing:L('Lista się zmieniła. Wybierz „Odśwież”.','The list has changed. Select Refresh.'),
      invalid:L('Sprawdź nick gracza.','Check the player’s nickname.'),
      limited:L('Za dużo prób. Spróbuj za kilka minut.','Too many requests. Try again in a few minutes.'),
      busy:L('Usługa jest zajęta. Spróbuj za chwilę.','Service busy. Try again shortly.'),
      network:L('Nie udało się połączyć. Sprawdź sieć i wybierz „Odśwież”.',
        'Could not connect. Check your connection and select Refresh.'),
      offline:L('Brak internetu. Po odzyskaniu połączenia wybierz „Odśwież”.',
        'You’re offline. Select Refresh once you reconnect.'),
      changed:L('Profil się zmienił. Odśwież listę.','Your profile changed. Refresh the list.')
    };
    const success={
      invite:L('Zaproszenie wysłane.','Request sent.'),
      choose:L('Zapisano nick do zaproszeń.','Invitation nickname saved.'),
      accept:L('Jesteście teraz znajomymi.','You’re now friends.'),
      decline:L('Zaproszenie odrzucone.','Request declined.'),
      cancel:L('Zaproszenie cofnięte.','Request withdrawn.'),
      remove:L('Usunięto z listy znajomych.','Friend removed.')
    };
    const buttons={},counts={};
    let current='friends',data=null,busy=false,confirming='',identity='';
    for(const [key,[text]] of Object.entries(sections)){
      const button=ydButton(tabs,'yf-'+key,text,()=>{
        if(current===key&&!confirming)return;
        if(!busy&&!status.classList.contains('yf-error'))note();
        current=key;confirming='';render();
      });
      button.setAttribute('aria-controls',list.id);
      counts[key]=el('b');button.append(counts[key]);buttons[key]=button;
    }
    body.append(search,panel);dialog.append(head,body);
    function note(text='',error=false){
      status.classList.toggle('yf-error',error);
      status.textContent=text;
    }
    function empty(icon,heading,detail){
      const box=el('li','yf-empty');
      box.append(ydPixelIcon(icon),el('strong','',heading));
      if(detail)box.append(el('p','',detail));
      list.append(box);
      return box;
    }
    // Keep the list mounted below the profile so closing it restores the
    // selected tab, page and keyboard focus.
    let profile=null;
    function hideProfile(focus=true){
      if(!profile)return;
      const {view,back,opener}=profile;
      profile=null;
      view.remove();back.remove();
      body.hidden=refresh.hidden=crest.hidden=false;
      title.textContent=sections.friends[0];
      if(focus)opener.focus({preventScroll:true});
    }
    function inspect(contact,opener){
      if(profile||busy||!dialog.open||!data?.friends.includes(contact))return;
      if(ydCloudLink()?.tag!==identity)return linkChanged();
      const view=el('section'),portrait=el('div','yf-portrait'),info=el('div','yf-info');
      const back=ydButton(head,'yf-back','',()=>hideProfile());
      profile={view,back,opener};
      view.id='yf-profile';
      body.hidden=refresh.hidden=crest.hidden=true;
      head.prepend(back);back.append(ydPixelIcon('back'));
      back.setAttribute('aria-label',L('Wróć do listy znajomych','Back to friends'));
      title.textContent=L('Profil znajomego','Friend profile');
      const account=ydAccountProgress(contact.xp),name=el('h3','',contact.nick);
      name.dir='auto';name.id='yf-name';view.setAttribute('aria-labelledby',name.id);
      const level=el('div','yf-level',L('Poziom konta ','Account level ')+account.level);
      level.append(ydXPBar(account));
      info.append(name,level);
      portrait.append(ydAvatarArt(contact.avatar,contact.frame),info);
      const stats=el('div','yf-stats');
      function stat(icon,label,count){
        const row=el('div');
        row.append(ydPixelIcon(icon),el('span','',label),el('b','',String(count)));
        stats.append(row);
      }
      stat('trophy',L('Najwyższa ukończona fala','Highest wave cleared'),contact.bestWave);
      stat('play',L('Rozgrywki','Runs played'),contact.runs);
      const kit=el('div','yf-kit'),gear=el('ol');
      kit.append(el('h4','',L('Najczęściej używane','Most used')));
      for(const {id,count} of contact.topUses){
        const item=el('li'),icon=ydProjectIcon(id);
        icon.setAttribute('aria-hidden','true');
        item.append(icon,el('span','',ITEMS[id].name),el('b','','×'+count));
        gear.append(item);
      }
      if(gear.childElementCount)kit.append(gear);
      else{
        const empty=el('p','yf-unused',L('Brak danych o użyciu sprzętu.','No equipment usage recorded yet.'));
        empty.prepend(ydPixelIcon('gallery'));kit.append(empty);
      }
      view.append(portrait,stats,kit);
      if(contact.office){
        const visit=ydButton(view,'yf-visit',L('Odwiedź biuro','Visit office'),()=>{
          if(!view.isConnected||!dialog.open||!data?.friends.includes(contact))return;
          if(ydCloudLink()?.tag!==identity)return linkChanged();
          ydVisitOffice(dialog,contact,visit);
        },'yf-main');
        visit.prepend(ydPixelIcon('study'));
      }
      dialog.append(view);
      title.focus({preventScroll:true});
    }
    function person(contact){
      const {nick:name,id}=contact,known=current==='friends'&&contact.xp!=null;
      const row=el('li','yf-person'),bio=el('span','yf-bio'),actions=el('div','yf-actions');
      const face=known?ydAvatarArt(contact.avatar,contact.frame):el('span','yf-initial',Array.from(name)[0].toUpperCase());
      face.setAttribute('aria-hidden','true');
      if(!known)face.classList.add('yf-tone-'+(parseInt(id.slice(0,6),16)%3));
      const nickText=el('strong','',name);nickText.dir='auto';bio.append(nickText);
      function action(key,text,cls='',fn=()=>send(key,{id})){
        const button=ydButton(actions,'',text,fn,cls);
        button.dataset.action=key;
        button.setAttribute('aria-label',text+' · '+name);
        button.disabled=busy;
      }
      if(current==='incoming'){
        action('accept',L('Akceptuj','Accept'),'yf-yes');
        action('decline',L('Odrzuć','Decline'));
      }else if(current==='outgoing')action('cancel',L('Cofnij','Withdraw'));
      else if(confirming===id){
        bio.append(el('p','yf-confirm',L('Usunąć ze znajomych?','Remove this friend?')));
        action('keep',L('Anuluj','Cancel'),'',()=>{confirming='';render(true)});
        action('remove',L('Usuń','Remove'),'yf-main');
      }else action('confirm',L('Usuń','Remove'),'',()=>{confirming=id;render(true)});
      row.classList.toggle('yf-pair',actions.childElementCount>1);
      if(known&&confirming!==id){
        const open=ydButton(row,'','',()=>inspect(contact,open),'yf-open');
        open.disabled=busy;
        const level=ydLevelLabel(ydAccountProgress(contact.xp).level);
        open.setAttribute('aria-label',L('Profil gracza ','Player profile ')+name+' · '+level);
        bio.append(el('span','yf-list-level',level));
        open.append(face,bio,ydPixelIcon('roomArrow'));
        row.classList.add('yf-friend');
      }else row.append(face,bio);
      row.append(actions);list.append(row);
    }
    function showForm(link){
      nick.disabled=invite.disabled=busy||!data;
      if(data?.socialNick===''){
        label.textContent=L('Wybierz nick do zaproszeń','Choose a nickname for invitations');
        nick.placeholder=L('Twój nowy nick','Your new nickname');
        invite.textContent=L('Zapisz nick','Save nickname');
        hint.textContent=L('W poprzedniej wersji kilka osób wybrało ten sam nick. Twój pełny tag zapisu pozostaje bez zmian.',
          'Several players chose this nickname in a previous version. Your full save tag stays the same.');
      }else{
        label.textContent=L('Zaproś gracza','Invite a player');
        nick.placeholder=L('Wpisz nick','Enter a nickname');
        invite.textContent=L('Zaproś','Invite');
        if(data?.socialNick&&data.socialNick!==link.tag.slice(0,-5)){
          const own=el('strong','',data.socialNick);own.dir='auto';
          hint.replaceChildren(L('Twój nick do zaproszeń to ','Your invitation nickname is '),own);
        }else hint.textContent=L('Wystarczy sam nick gracza.','You only need the player’s nickname.');
      }
    }
    function showPage(index){
      page=pager.update(index,groups.length);
      for(const [i,group] of groups.entries())for(const row of group)row.hidden=i!==page;
    }
    function paginate(){
      if(!list.clientHeight||!list.querySelector('.yf-person'))return;
      // Measure the actual rows, including long names and expanded confirmations.
      // Keep the focused contact visible when rotating the device.
      const anchor=list.querySelector('.yf-confirm,:focus')?.closest('li');
      const rows=Array.from(list.children);
      for(const row of rows)row.hidden=false;
      groups=ydPageRanges(list,rows);
      showPage(anchor?groups.findIndex(group=>group.includes(anchor)):page);
    }
    const observer=new ResizeObserver(paginate);
    observer.observe(list);
    function render(keep=false){
      if(!keep)page=0;
      groups=[];
      pager.node.hidden=true;
      const link=ydCloudLink(),pending=!!ydCloudStarting();
      list.replaceChildren();tabs.hidden=search.hidden=!link;
      body.classList.toggle('yf-local',!link);
      list.setAttribute('aria-labelledby',link?'yf-'+current:title.id);
      if(!link){
        const heading=pending?L('Trwa łączenie z chmurą','Connecting to cloud saves'):L('Włącz zapis w chmurze','Connect a cloud save');
        const detail=pending?L('Zaproszenia będą dostępne po pierwszej synchronizacji.','Invites unlock after your first sync.'):
          L('Znajomi i zaproszenia są powiązani z Twoim profilem w chmurze.',
            'Your friends and requests follow your cloud profile across devices.');
        const box=empty('lock',heading,detail);
        if(ydCloudEnabled)ydButton(box,'yf-connect',L('Zapis w chmurze','Cloud save'),()=>{
          dialog.close();ydOpenCloud(document.getElementById('card'));
        },'yf-main');
        return;
      }
      showForm(link);
      for(const key of Object.keys(sections)){
        buttons[key].setAttribute('aria-pressed',String(key===current));
        const count=data?.[key].length;
        counts[key].textContent=count??'';
        counts[key].classList.toggle('yf-new',key==='incoming'&&count>0);
      }
      if(!data){
        empty('jobs',busy?L('Pobieranie listy…','Loading list…'):L('Lista niedostępna','List unavailable'));
      }else if(!data.socialNick&&current==='friends'&&!data.friends.length){
        empty('den',sections.friends[1],L('Po zapisaniu nicku możesz wysłać pierwsze zaproszenie.',
          'Save your nickname to send your first request.'));
      }else if(!data[current].length)empty(current==='friends'?'den':'jobs',...sections[current].slice(1));
      else{
        pager.node.hidden=false;
        for(const user of data[current])person(user);
        paginate();
        if(confirming)list.querySelector('[data-action=keep]')?.focus({preventScroll:true});
      }
    }
    // Strip the suffix of a pasted profile identifier locally. A malformed
    // suffix is rejected, so it cannot change the intended recipient.
    function nicknameOnly(text){
      return text.replace(/#\d{4}\s*$/u,'').trimEnd();
    }
    nick.addEventListener('input',e=>{
      if(!e.isComposing&&nick.value.includes('#'))nick.value=nicknameOnly(nick.value);
      note();
    });
    function submit(){
      if(busy||!data)return;
      const name=nicknameOnly(nick.value).trim().normalize('NFC').replace(/\s+/gu,' ');
      if(!name){nick.focus();note(L('Wpisz nick.','Enter a nickname.'),true);return}
      if(name.includes('#')||name!==ydNickname(name)){note(messages.invalid,true);return}
      nick.value=name;nick.blur();
      send(data.socialNick===''?'choose':'invite',{target:name});
    }
    function lock(value){
      busy=value;
      dialog.setAttribute('aria-busy',String(value));
      for(const b of dialog.querySelectorAll('input,#yf-invite,#yf-refresh,.yf-actions button,.yf-open'))b.disabled=value;
    }
    async function send(command,options){
      if(busy||!dialog.open)return;
      const tag=ydCloudLink()?.tag||'';
      if(identity!==tag){
        data=null;identity=tag;confirming='';current='friends';nick.value='';
        if(command!=='list'){render();note(messages.changed,true);return}
      }
      if(!tag){render();return}
      lock(true);
      if(!data)render();
      note(command==='list'&&data?L('Odświeżanie…','Refreshing…'):command==='list'?'':L('Chwileczkę…','One moment…'));
      const before=current;
      try{
        const result=await ydFriendsRequest(command,options);
        if(!dialog.open)return;
        if(ydCloudLink()?.tag!==tag)throw Error('changed');
        if(data?.socialNick!==result.socialNick)nick.value='';
        data=result;confirming='';
        if(command==='invite'){
          nick.value='';current='outgoing';
        }else if(command==='accept'&&!data.incoming.length)current='friends';
        render(current===before);
        note(success[command]||'');
      }catch(e){
        if(!dialog.open)return;
        if(e.message==='changed'){data=null;confirming='';nick.value=''}
        note(messages[e.message]||messages.network,true);
      }finally{
        if(dialog.open){
          lock(false);
          if(!data)render();
        }
      }
    }
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.addEventListener('cancel',e=>{
      if(profile){e.preventDefault();hideProfile();return}
      if(confirming){e.preventDefault();confirming='';render(true)}
    });
    // The cloud can finish linking in the background, or a different
    // window can change the active account while the dialog is open.
    function linkChanged(){
      if(!dialog.open||identity===(ydCloudLink()?.tag||''))return;
      hideProfile(false);
      data=null;confirming='';nick.value='';note();
      if(busy)render();
      else send('list');
    }
    document.addEventListener('yd-cloud-change',linkChanged);
    window.addEventListener('storage',linkChanged);
    dialog.addEventListener('close',()=>{
      document.removeEventListener('yd-cloud-change',linkChanged);
      window.removeEventListener('storage',linkChanged);
      observer.disconnect();
      dialog.remove();
    },{once:true});
    document.body.append(dialog);dialog.showModal();
    send('list');
    return dialog;
  }
