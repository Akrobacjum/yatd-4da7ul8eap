  // What the game tells the player about data, and what it asks first.
  // The texts live in legal/privacy.json, also used by the web pages.
  const ydPrivacy=PRIVACY_JSON;
  const ydPrivacyFields=PRIVACY_FIELDS;
  const ydContact=key=>ydPrivacyFields[key]||L('[uzupełnimy przed wydaniem]','[added before release]');
  const ydPrivacyLine=pair=>L(pair[0],pair[1]).replace(/\{(\w+)\}/g,(_,key)=>ydContact(key));

  // Only the age range is kept, never sent. "child-2031" lapses in that year,
  // when the player is surely 16, and the game may ask again.
  const ydAgeKey='yatd-age-v1';
  function ydAgeBand(){
    try{
      const value=localStorage.getItem(ydAgeKey)||'';
      if(value==='adult'||value==='unsaid')return value;
      const until=+(value.match(/^child-(\d{4})$/)||[])[1];
      return until>new Date().getFullYear()?'child':'';
    }catch(_){return ''}
  }
  // With the year alone, someone 16 this year may still be 15.
  function ydSetBirthYear(year){
    const child=year&&new Date().getFullYear()-year<17;
    localStorage.setItem(ydAgeKey,!year?'unsaid':child?'child-'+(year+17):'adult');
  }

  // One look for the small windows below: heading, scrolling text, buttons.
  function ydSheet(id,heading,opener){
    const dialog=el('dialog','yd-sheet'),title=el('h2','',heading),body=el('div','yd-sheet-body'),foot=el('footer');
    dialog.id=id;title.id=id+'-title';title.tabIndex=-1;title.autofocus=true;
    dialog.setAttribute('aria-labelledby',title.id);
    dialog.append(title,body,foot);
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.addEventListener('close',()=>{
      dialog.remove();
      if(opener?.isConnected)opener.focus({preventScroll:true});
    },{once:true});
    document.body.append(dialog);dialog.showModal();ydScroller(body);
    return {dialog,title,body,foot};
  }

  // Run numbers are the only link between a player and the reports already
  // sent, so they are remembered here to make deletion on request possible.
  const ydSentKey='yatd-sent-reports-v1';
  function ydSentReports(){
    try{const list=JSON.parse(localStorage.getItem(ydSentKey));return Array.isArray(list)?list.filter(x=>typeof x==='string'):[]}
    catch(_){return []}
  }
  function ydRememberReport(id){
    const list=ydSentReports();
    if(list.includes(id))return;
    try{localStorage.setItem(ydSentKey,JSON.stringify([...list,id].slice(-500)))}catch(_){}
  }
  function ydDataInfo(opener){
    if($('#yd-data-info'))return;
    const {dialog,body,foot}=ydSheet('yd-data-info',L(...ydPrivacy.title),opener);
    for(const section of ydPrivacy.sections){
      body.append(el('h3','',L(...section.title)));
      for(const line of section.text)body.append(el('p','',ydPrivacyLine(line)));
      const sent=section.id==='delete'?ydSentReports():[];
      if(sent.length){
        const numbers=el('p','yd-sent-reports',sent.join(', '));
        const copy=ydButton(body,'yd-copy-reports',L('Kopiuj numery raportów','Copy report numbers')+' ('+sent.length+')',async()=>{
          try{await navigator.clipboard.writeText(sent.join('\n'));copy.textContent=L('Skopiowano','Copied')}
          catch(_){window.getSelection()?.selectAllChildren(numbers);copy.textContent=L('Zaznaczono','Selected')}
        },'btn');
        body.append(numbers);
      }
    }
    body.append(el('p','yd-sheet-date',L('Stan na ','As of ')+ydPrivacy.date));
    ydButton(foot,'yd-data-close',L('Gotowe','Done'),()=>dialog.close(),'btn yd-sheet-back');
  }

  // First the year of birth, then the consent, and only for people of 16 or
  // more. Nothing here is preselected and refusing takes the same one tap.
  function ydConsentSteps(host,done,opener=null){
    const title=host.title,body=host.body,foot=host.foot;
    const info=()=>{
      const link=ydButton(body,'yd-consent-info',L('Informacja o danych','Data and privacy'),()=>ydDataInfo(link),'yd-consent-link');
      link.setAttribute('aria-haspopup','dialog');
    };
    function page(name,heading){
      title.textContent=heading;body.replaceChildren();foot.replaceChildren();body.dataset.step=name;body.scrollTop=0;
    }
    const failed=()=>{
      const old=body.querySelector('[role=alert]')||el('p','yd-consent-error');
      old.setAttribute('role','alert');old.textContent=L('Nie udało się zapisać wyboru na tym urządzeniu.','Could not save your choice on this device.');
      body.append(old);
    };
    function age(){
      page('age',L('Podaj rok urodzenia','Enter your year of birth'));
      body.append(el('p','',L('Od wieku zależą ustawienia prywatności. Rok nie opuszcza tego urządzenia.',
        'Your privacy settings depend on your age. The year does not leave this device.')));
      const label=el('label','yd-consent-year',L('Rok urodzenia','Year of birth')),year=el('select');
      year.id='yd-birth-year';
      const now=new Date().getFullYear(),blank=el('option','',L('Wybierz','Choose'));
      blank.value='';year.append(blank);
      for(let y=now-3;y>=now-100;y--){const o=el('option','',String(y));o.value=y;year.append(o)}
      label.append(year);body.append(label);
      info();
      const save=value=>{
        try{ydSetBirthYear(value)}catch(_){return failed()}
        ydAgeBand()==='adult'?consent():done();
      };
      ydButton(foot,'yd-age-skip',L('Wolę nie podawać','Prefer not to say'),()=>save(0),'yd-minor');
      const next=ydButton(foot,'yd-age-next',L('Dalej','Continue'),()=>{if(+year.value)save(+year.value)},'yd-major');
      next.disabled=true;
      year.onchange=()=>{next.disabled=!year.value};
    }
    function consent(){
      page('consent',L('Czy wysyłać raporty z gier?','Send reports about your runs?'));
      const list=el('ul');
      for(const [name,text] of [
        [L('Co','What'),L('wyniki, przebieg gier, układ lochu, postępy i wydajność. Bez nicku i tagu.','results, course of your runs, dungeon layout, progress and performance. No nickname or tag.')],
        [L('Dokąd','Where'),L('na Dysk Google twórcy gry, najwyżej na ','to the creator’s Google Drive, for up to ')+ydPrivacyFields.months+L(' miesięcy.',' months.')],
        [L('Po co','Why'),L('żeby poprawić balans i usunąć błędy.','to improve balance and fix bugs.')]
      ]){
        const row=el('li');row.append(el('strong','',name+': '),text);list.append(row);
      }
      body.append(list,el('p','',L('Bez zgody grasz tak samo. Decyzję zmienisz w ustawieniach.','The game plays the same without them. You can change this in Settings.')));
      info();
      const choose=on=>{
        try{ydSetSharing(on)}catch(_){return failed()}
        done();
      };
      ydButton(foot,'yd-consent-no',L('Nie wysyłaj','Don’t send'),()=>choose(false),'yd-choice');
      ydButton(foot,'yd-consent-yes',L('Zgadzam się','I agree'),()=>choose(true),'yd-choice');
    }
    ydAgeBand()==='adult'?consent():age();
  }
  // Between the welcome form and the news, once on every device.
  function ydAskConsent(card,next){
    if(typeof ydPublicTests!=='function'||!ydPublicTests()||!ydConsentOpen())return next();
    card.replaceChildren();card.dataset.page='consent';card.scrollTop=0;
    const box=el('section','yd-welcome yd-consent'),title=el('h2'),body=el('div','yd-consent-body'),foot=el('footer','yd-consent-actions');
    title.id='yd-consent-title';box.setAttribute('aria-labelledby',title.id);
    box.append(ydPixelIcon('manual'),title,body,foot);card.append(box);ydScroller(body);
    ydConsentSteps({title,body,foot},()=>{if(box.isConnected)next()});
  }
  function ydConsentSheet(opener,done){
    if($('#yd-consent-window'))return;
    const sheet=ydSheet('yd-consent-window','',opener);
    sheet.dialog.classList.add('yd-consent');
    ydConsentSteps(sheet,()=>{sheet.dialog.close();done()});
  }

  // Settings: reports, the notice and the account in one place.
  function ydPrivacySettings(card){
    if(typeof reportSettings==='function'&&ydPublicTests())reportSettings(card);
    const row=el('div','yd-opt-actions');card.append(row);
    const info=btn('',L('Informacja o danych','Data and privacy'),null,()=>ydDataInfo(info));
    info.id='yd-privacy';info.setAttribute('aria-haspopup','dialog');row.append(info);
    if(!ydCloudEnabled||!ydCloudLink())return;
    const erase=btn('',L('Usuń konto','Delete account'),null,()=>ydDeleteAccount(erase));
    erase.id='yd-delete-account';erase.setAttribute('aria-haspopup','dialog');row.append(erase);
  }
  function ydDeleteAccount(opener){
    const tag=ydCloudLink()?.tag;
    if(!tag||$('#yd-delete-window'))return;
    const {dialog,title,body,foot}=ydSheet('yd-delete-window',L('Usunąć konto?','Delete account?'),opener);
    const name=el('bdi','yd-sheet-name',tag);name.dir='ltr';
    const status=el('p','yd-sheet-status');status.setAttribute('role','status');
    body.append(name,
      el('p','',L('Usuniesz z serwera zapis w chmurze, jego poprzednie wersje, listę znajomych i zaproszenia. Innym urządzeniom z tym tagiem też zabraknie zapisu. Na serwerze zostanie pusty wpis z nickiem, który usuniemy na prośbę.',
        'This deletes your cloud save, its previous versions, friends and requests from the server. Other devices using this tag lose the cloud save too. An empty entry with your nickname stays on the server until you ask us to remove it.')),
      el('p','',L('Gra na tym urządzeniu zostanie. Usuniesz ją osobno przyciskiem „Wyczyść zapis”.','The game on this device stays. Use “Clear save” to delete it.')),
      el('strong','',L('Tej operacji nie można cofnąć.','This cannot be undone.')),status);
    let busy=false,unlinked=false;
    const back=ydButton(foot,'yd-delete-cancel',L('Anuluj','Cancel'),()=>{if(!busy)dialog.close()},'btn yd-sheet-back');
    dialog.oncancel=e=>{if(busy)e.preventDefault()};
    dialog.addEventListener('close',()=>{
      // The office, profile and friends still show the old tag.
      if(unlinked){userStarted=false;clearTimeout(saveTimer);location.reload()}
    });
    // From here this device must never upload the old save again.
    function unlink(){
      if(unlinked)return;
      unlinked=true;
      localStorage.setItem(ydCloudChoiceKey,'off');
      localStorage.removeItem(ydSuffixKey);localStorage.removeItem(ydCloudKey);
    }
    const go=ydButton(foot,'yd-delete-confirm',L('Usuń konto','Delete account'),async()=>{
      if(busy)return;
      busy=true;go.disabled=back.disabled=true;status.classList.remove('yd-sheet-error');
      status.textContent=L('Usuwanie z serwera…','Deleting from the server…');
      const ready=ydCloudReady;
      ydCloudReady=false;clearTimeout(ydCloudTimer);
      try{
        await ydCloudWork;
        if(!unlinked&&ydCloudLink()?.tag!==tag)throw Error('changed');
        const {state,left}=await ydEraseAccount(ydCloudRequest,tag,ydCloudOp,YD_PROGRESS_VERSION,unlink);
        unlink();
        title.textContent=L('Usunięto zapis z serwera','Deleted from the server');
        body.replaceChildren(name,status);
        status.textContent=state!=='emptied'?L('Na serwerze nie ma już Twojego konta.','Your account is no longer on the server.'):
          L('Serwer nie ma już Twoich postępów ani ich poprzednich wersji. Został tam pusty wpis z nickiem. Żeby usunąć i jego, napisz na ',
            'The server no longer has your progress or its previous versions. An empty entry with your nickname is left. To remove it too, write to ')+ydContact('email')+'.'+
          (left?L(' Nie udało się usunąć części znajomych. Dopisz to w wiadomości.',' Some friends could not be removed. Mention it in your message.'):'');
        go.remove();back.textContent=L('Gotowe','Done');
      }catch(e){
        if(!unlinked)ydCloudReady=ready;
        status.classList.add('yd-sheet-error');
        status.textContent=e.message==='limited'?L('Za dużo prób. Spróbuj ponownie za kilka minut.','Too many attempts. Try again in a few minutes.'):
          e.message==='changed'?L('Tag się zmienił. Zamknij to okno i otwórz je ponownie.','The tag has changed. Close this window and open it again.'):
          unlinked?L('Nie dokończono usuwania. Spróbuj ponownie. Jeśli zamkniesz okno, zapisz tag i dokończ na stronie ','Deletion is not finished. Try again. If you close this window, keep the tag and finish at ')+ydPrivacyFields.deletePage+'.':
          L('Brak połączenia z serwerem. Nic nie usunięto.','Could not reach the server. Nothing was deleted.');
        go.disabled=false;
      }finally{busy=false;back.disabled=false}
    },'btn yd-sheet-danger');
  }
