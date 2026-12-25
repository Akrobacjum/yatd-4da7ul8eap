  // Optional prototype sync. Only the tag is needed to restore a profile.
  // An operation id deduplicates a retry. It is not a second player credential.
  const ydCloudEnabled=!window.YD.demo, ydCloudKey='yatd-cloud-v1';
  let ydCloudTimer,ydCloudWork,ydCloudReady=false,ydCloudState='',ydCloudPrompted=0;
  // The pending value is the id of one consented create operation. It
  // survives an offline first launch and a lost reply. A tag is looked up only
  // where the player types one in to load a save (ydDetectTag), and a
  // local-only choice never enables network sync.
  const ydCloudChoiceKey='yatd-cloud-choice-v1';
  function ydCloudChoice(){
    try{return localStorage.getItem(ydCloudChoiceKey)}catch(_){return 'off'}
  }
  function ydOfferAutoCloud(){
    return ydCloudEnabled&&!ydCloudLink()&&ydCloudChoice()===null;
  }
  function ydCloudStarting(){
    if(!ydCloudEnabled||ydCloudLink())return '';
    const choice=ydCloudChoice();
    return /^[a-f0-9]{32}$/.test(choice)?choice:'';
  }
  function ydChooseCloud(on){
    if(!ydOfferAutoCloud())return;
    try{
      if(!on){localStorage.setItem(ydCloudChoiceKey,'off');return}
      const p=ydAlbumOwner(false);
      if(!p.identity.nick && !ydUpdateIdentity({nick:'Overlord'}))throw Error('storage');
      ydPlayerSuffix();
      localStorage.setItem(ydCloudChoiceKey,ydCloudOp());
      ydCloudSync();
    }catch(_){ydCloudNotify(L('Tylko lokalnie','Local only'))}
  }
  async function ydStartCloud(op){
    await ydCardCollectionReady;
    if(ydCloudStarting()!==op)return;
    if(navigator.onLine===false)throw Error('network');
    // The first office paint also rolls both boards. Do it before taking
    // the initial snapshot so a slower request won't trigger a second upload.
    const owner=ydAlbumOwner(false);
    if(ydRotateBoards(owner,Date.now(),false))ydSaveProfile(owner,false);
    const data=ydCloudSnapshot(),nick=data.office.identity.nick,preferredSuffix=ydPlayerSuffix();
    if(!ydNickAllowed(nick))throw Error('nickname_taken');   // the same window asks for another
    ydCloudNotify(L('Pierwszy zapis…','First sync…'));
    const r=await ydCloudSend({action:'create',op,nick,data,preferredSuffix});
    // A reset, import or explicit cancellation wins over a late response.
    if(ydCloudStarting()!==op)return;
    const link=ydCloudMeta(r,data.fallback);
    // Do not lose changes made during a slow first upload or after a lost reply.
    if(r.replayed||JSON.stringify(data)!==JSON.stringify(ydCloudSnapshot()))link.dirty=ydCloudOp();
    if(r.tag!==nick+preferredSuffix)link.changedNumber=true;
    ydCloudStore(link);
    try{localStorage.setItem(ydCloudChoiceKey,'on')}catch(_){}
    if(link.dirty)ydCloudSchedule();
  }
  function ydCloudLink(){
    if(!ydCloudEnabled)return null;
    try{
      const a=JSON.parse(localStorage.getItem(ydCloudKey));
      return a && ydValidTag(a.tag) && Number.isSafeInteger(a.revision) && a.revision>0?a:null;
    }catch(_){return null}
  }
  function ydValidTag(tag){
    return typeof tag==='string' && /#\d{4}$/.test(tag) && tag.length>5 && ydNickname(tag.slice(0,-5))===tag.slice(0,-5);
  }
  function ydCloudStatus(){
    const link=ydCloudLink();
    if(!link)return ydCloudStarting()?(ydCloudState||L('Czeka na połączenie','Waiting for network')):'';
    if(link.newer)return link.dirty?L('Konflikt zapisów','Save conflict'):L('Nowszy zapis w chmurze','Newer cloud save');
    return ydCloudState || (link.changedNumber&&!link.dirty?L('Zsynchronizowano · zmieniono zajęty numer','Synced · busy number replaced'):link.dirty?L('Czeka na wysłanie','Upload pending'):
      link.fallback?L('Zapis sprzed fali','Pre-wave checkpoint'):L('Zsynchronizowano','Synced'));
  }
  function ydCloudNotify(state=''){
    ydCloudState=state;
    document.dispatchEvent(new Event('yd-cloud-change'));
  }
  function ydCloudStore(link){
    try{
      const text=JSON.stringify(link);
      localStorage.setItem(ydCloudKey,text);
      if(localStorage.getItem(ydCloudKey)!==text)throw Error();
    }catch(_){throw Error('storage')}
    ydCloudNotify();
  }
  function ydCloudMeta(r,fallback=false){
    return {tag:r.tag,revision:r.revision,at:r.at,fallback:!!fallback};
  }
  function ydCloudOp(){
    return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function ydCloudRequest(message){
    if(!ydCloudEnabled)throw Error('invalid');
    const signal=new AbortController(),timer=setTimeout(()=>signal.abort(),20000);
    try{
      const body=JSON.stringify(message);
      const response=await fetch('CLOUD_ENDPOINT_URL',{
        method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body,
        signal:signal.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
        keepalive:document.hidden && new TextEncoder().encode(body).length<60000
      });
      const r=await response.json();
      if(!response.ok||!r.ok)throw Error(r.error||'network');
      if(message.action==='friends'||message.action==='delete')return r;
      if(!ydValidTag(r.tag) || !Number.isSafeInteger(r.revision) || r.revision<1 || !Number.isSafeInteger(r.at) ||
        (message.tag && message.tag.toLowerCase()!==r.tag.toLowerCase()) ||
        (message.nick && r.tag.slice(0,-5)!==message.nick) || (message.op && r.op!==message.op))throw Error('invalid');
      if(message.action==='load'){
        ydCheckSnapshot(r.data);
        if(r.data.office.identity.nick!==r.tag.slice(0,-5) ||
          (message.revision && (r.loadedRevision||r.revision)!==message.revision))throw Error('invalid');
      }
      return r;
    }finally{clearTimeout(timer)}
  }
  // The server's own checks are not known here. When it refuses a save with the challenge inside, the save goes without the
  // attempt in progress, then without the whole book: the rest of the progress must always get through.
  async function ydCloudSend(message){
    let part='';
    for(;;){
      try{
        const r=await ydCloudRequest(message);
        if(part)ydDailyCloudPart=part;
        return r;
      }catch(e){
        const career=message.data.office.career,run=career[YD_DAILY_RUN]!==undefined;
        const kept=Object.fromEntries(Object.entries(career).filter(([k])=>run?k!==YD_DAILY_RUN:!ydDailyCloudKey(k)));
        if(!['invalid','size'].includes(e.message)||Object.keys(kept).length===Object.keys(career).length)throw e;
        part=run?'book':'none';
        message={...message,data:{...message.data,office:{...message.data.office,career:kept}}};
      }
    }
  }
  function ydCloudSchedule(ms=1200,check=false){
    clearTimeout(ydCloudTimer);
    ydCloudTimer=setTimeout(()=>ydCloudSync(check),ms);
  }
  function ydCloudMark(){
    try{
      if(!ydCloudReady || !ydLaunched)return;
      const link=ydCloudLink();
      if(!link)return;
      ydCloudStore({...link,dirty:ydCloudOp()});
      ydCloudSchedule();
    }catch(_){ydCloudNotify(L('Brak miejsca','Storage full'))}
  }
  function ydCloudAck(a,r){
    const live=ydCloudLink();
    if(!live||live.tag!==a.tag||live.revision!==a.revision)return;
    const updated=ydCloudMeta(r,live.pendingFallback);
    if(live.dirty!==r.op)updated.dirty=live.dirty;
    ydCloudStore(updated);
    if(updated.dirty)ydCloudSchedule();
  }
  function ydCloudPrompt(){
    const link=ydCloudLink(),card=$('#card');
    if(ydCloudEnabled&&!link&&ydCloudChoice()==='taken'){
      if(!document.hidden&&card?.dataset.page==='office'&&$('#yd-profile')&&!document.querySelector('dialog[open]'))
        ydOpenCloud(card,ydAlbumOwner(false).identity.nick);
      return;
    }
    if(!link?.newer || link.newer===ydCloudPrompted || !$('#yd-profile') || document.hidden ||
      card?.dataset.page!=='office' || document.querySelector('dialog[open],#yd-intro'))return;
    ydCloudPrompted=link.newer;
    ydOpenCloud(card);
  }
  // The list lives outside the save history. Refresh the invitation count
  // on the existing cloud check, unless a newer list arrived in the meantime.
  let ydInvites={tag:null,count:0};
  function ydShowInvites(button=$('#yd-friends')){
    if(!button)return;
    const count=ydInvites.tag===ydCloudLink()?.tag?ydInvites.count:0;
    if(count){
      button.dataset.claims=count;
      button.setAttribute('aria-label',button.textContent+L(', zaproszenia ', ', invitations ')+count);
    }else{
      delete button.dataset.claims;button.removeAttribute('aria-label');
    }
  }
  async function ydFriendsRequest(command,options={}){
    const tag=ydCloudLink()?.tag;
    if(!tag||navigator.onLine===false)throw Error('offline');
    const message={action:'friends',tag,command};
    if(command==='invite'||command==='choose'){
      if(!options.target||ydNickname(options.target)!==options.target)throw Error('invalid');
      message.target=options.target;
    }
    else if(command!=='list')message.id=options.id;
    const response=await ydCloudRequest(message);
    if(ydCloudLink()?.tag!==tag)throw Error('changed');
    const {socialNick}=response;
    if(typeof socialNick!=='string'||ydNickname(socialNick)!==socialNick)throw Error('invalid');
    const result={ok:true,socialNick},ids=new Set();
    for(const key of ['friends','incoming','outgoing']){
      if(!Array.isArray(response[key])||response[key].length+ids.size>100)throw Error('invalid');
      result[key]=response[key].map(item=>{
        if(!item||typeof item.id!=='string'||!/^[0-9a-f]{32}$/.test(item.id)||ids.has(item.id)||
           !item.nick||ydNickname(item.nick)!==item.nick)throw Error('invalid');
        ids.add(item.id);
        const contact={id:item.id,nick:ydShownNick(item.nick)};
        if(contact.nick!==item.nick)contact.raw=item.nick;   // only for a report
        // A legacy list and all pending invitations carry a name only.
        // Never forward the source object to the profile or office renderer.
        if(key!=='friends'||!Number.isSafeInteger(item.xp)||item.xp<0)return contact;
        const {avatar,frame}=ydCleanIdentity(item,item.xp),placements={};
        // A missing value from an older server is not a zero-day streak.
        if(Number.isSafeInteger(item.streak)&&item.streak>=0)contact.streak=item.streak;
        if(Array.isArray(item.topUses))for(const use of item.topUses.slice(0,4)){
          if(ydDisplayItems.has(use?.id)&&ydNat(use.count))placements[use.id]=use.count;
        }
        return {...contact,avatar,frame,xp:item.xp,runs:ydNat(item.runs),bestWave:ydNat(item.bestWave),
          topUses:ydTopUses({collection:{placements}}),office:ydVisitData(item.office)};
      });
    }
    ydInvites={tag,count:result.incoming.length};
    ydShowInvites();
    return result;
  }
  async function ydCloudBackground(check){
    await ydCardCollectionReady;
    let a=ydCloudLink();
    if(!a || $('#yd-cloud-window'))return;
    // The local checkpoint can change while an older upload is in flight.
    // Reconcile its operation id on reconnect, then send any later edits.
    if(check||a.sent){
      const before=ydInvites;
      const remote=await ydCloudRequest({action:'head',tag:a.tag,social:true});
      const live=ydCloudLink();
      if(!live||live.tag!==a.tag||live.revision!==a.revision)return;
      if(before===ydInvites&&Number.isInteger(remote.incomingCount)&&remote.incomingCount>=0&&remote.incomingCount<=100){
        ydInvites={tag:a.tag,count:remote.incomingCount};
        ydShowInvites();
      }
      if(remote.revision!==a.revision){
        if(live.sent && remote.op===live.sent)ydCloudAck(live,remote);
        else{ydCloudStore({...live,newer:remote.revision});ydCloudPrompt()}
        return;
      }
      a=live;
      ydCloudNotify();
    }
    if(!a.dirty||a.newer||$('#yd-cloud-window'))return;
    const data=ydCloudSnapshot();
    if(data.office.identity.nick!==a.tag.slice(0,-5))throw Error('invalid');
    ydCloudStore({...a,sent:a.dirty,pendingFallback:!!data.fallback});
    ydCloudNotify(L('Zapisywanie…','Saving…'));
    try{
      const r=await ydCloudSend({action:'save',tag:a.tag,base:a.revision,op:a.dirty,data});
      ydCloudAck(a,r);
    }catch(e){
      const live=ydCloudLink();
      if(e.message!=='conflict')throw e;
      if(live && live.tag===a.tag && live.revision===a.revision){
        ydCloudStore({...live,newer:a.revision+1});
        // Mark the portrait immediately and offer comparison on the next visit.
      }
    }
  }
  function ydCloudSync(check=true){
    const starting=ydCloudStarting();
    if((!starting&&!ydCloudLink())||!ydCloudReady||$('#yd-cloud-window'))return;
    if(ydCloudWork){ydCloudSchedule(2200,true);return}
    ydCloudWork=(starting?ydStartCloud(starting):ydCloudBackground(check)).catch(e=>{
      if(starting&&starting!==ydCloudStarting())return;
      if(starting&&e.message==='nickname_taken'){
        // A collision is permanent. Keep the local progress, unlock editing,
        // and ask in the office, never in the middle of a raid.
        localStorage.setItem(ydCloudChoiceKey,'taken');
        clearTimeout(ydCloudTimer);
        ydCloudNotify(L('Nick jest zajęty','Name taken'));
        ydCloudPrompt();
        return;
      }
      const invalid=['size','storage','invalid'].includes(e.message);
      ydCloudNotify(invalid?L('Sprawdź zapis','Check save'):L('Brak połączenia','Offline'));
      if(!invalid && (ydCloudLink()||ydCloudStarting()))ydCloudSchedule(65000,true);
    }).finally(()=>{ydCloudWork=null});
    return ydCloudWork;
  }
  function ydCloudStart(){
    if(!ydCloudEnabled)return;
    ydCloudReady=true;
    ydCloudSync();
    window.addEventListener('online',()=>ydCloudSync());
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden){ydCloudSync();ydCloudPrompt()}
      else if(ydCloudLink()?.dirty)ydCloudSync(false);
    });
    window.addEventListener('storage',e=>{
      if(e.key!==ydCloudKey)return;
      let before;
      try{before=JSON.parse(e.oldValue)}catch(_){}
      if(before?.tag!==ydCloudLink()?.tag)ydFinishReset();
      else ydCloudNotify();
    });
  }
  // A read-only preview is shared by the welcome page and profile editor.
  async function ydReadCloudPreview(tag,revision){
    if(!ydValidTag(tag))throw Error('invalid');
    await ydCloudWork;await ydCardCollectionReady;
    const before=localStorage.getItem(ydCloudKey);
    const r=await ydCloudRequest({action:'load',tag,revision});
    return {before,r,revision};
  }
  // A typed tag turns green once the cloud knows it. Reads no save and changes
  // nothing. The returned function sets the mark and drops a pending check.
  function ydDetectTag(input,tell=()=>{}){
    let timer,turn=0;
    const mark=on=>{
      clearTimeout(timer);turn++;
      input.classList.toggle('yd-tag-found',on);tell(on);
    };
    input.addEventListener('input',()=>{
      mark(false);
      const tag=input.value.trim().normalize('NFC');
      if(!ydValidTag(tag))return;
      timer=setTimeout(async()=>{
        const mine=turn;
        try{
          await ydCloudRequest({action:'head',tag});
          if(mine===turn&&input.isConnected)mark(true);
        }catch(_){}   // unknown or offline: it stays as it was, the button explains why
      },450);
    });
    return mark;
  }
  function ydOpenCloud(card,initialNick='',preview=null){
    if(!ydCloudEnabled||$('#yd-cloud-window'))return;
    const dialog=el('dialog'),title=el('h2'),panel=el('div','yc-panel'),error=el('p'),closebar=el('div','yc-header');
    // The two groups stack on a phone and sit side by side in landscape.
    // Cloud progress and errors share a permanent slot below both groups.
    const details=el('div','yc-group'),options=el('div','yc-group'),feedback=el('div','yc-feedback');
    panel.append(details,options);
    dialog.id='yd-cloud-window';title.id='yc-title';error.id='yc-error';error.setAttribute('role','alert');
    dialog.setAttribute('aria-labelledby',title.id);
    let busy=false,linkedNow=false,draft=initialNick,code='',createOp='',creation,retryStart=false;
    const date=at=>new Date(at).toLocaleString(L('pl-PL','en-GB'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    const risk=L('Kto zna lub odgadnie tag, może wczytać i zmienić zapis. Zachowaj go dla siebie.',
      'Anyone who knows or guesses your tag can load and edit your save. Keep it private.');
    const reload=()=>{userStarted=false;clearTimeout(saveTimer);location.reload()};
    closebar.append(title);
    const close=ydButton(closebar,'yc-close','×',()=>{if(!busy)dialog.close()});
    close.setAttribute('aria-label',L('Zamknij','Close'));
    const wait=el('small','yc-wait',L('Łączenie z chmurą…','Connecting to cloud…'));
    wait.setAttribute('role','status');feedback.append(wait,error);dialog.append(closebar,panel,feedback);
    dialog.oncancel=e=>{if(busy)e.preventDefault()};
    dialog.onclose=()=>{
      document.removeEventListener('yd-cloud-change',refreshStatus);
      dialog.remove();
      if(retryStart){ydCloudSync();return}
      if(ydCloudChoice()==='taken')localStorage.setItem(ydCloudChoiceKey,'off');
      if(linkedNow){
        // A new player who entered a nickname can go straight into the tour.
        const enter=$('#yd-welcome-go');
        if(enter)enter.click();
        else reload();
        return;
      }
      if(ydCloudLink()?.dirty||ydCloudStarting())ydCloudSchedule();
    };
    function note(text,cls='',section=details){
      const p=el('p',cls,text);section.append(p);return p;
    }
    function page(text){
      title.textContent=text;details.replaceChildren();options.replaceChildren();error.textContent='';
    }
    function explain(e){
      if(e.message==='nickname_taken'){rename(false);return}
      const messages={
        invalid:L('Sprawdź nick i cztery cyfry po #. Możliwe też, że zapis pochodzi z innej wersji gry.',
          'Check your name and all four digits after #. The save may be from a different game version.'),
        storage:L('Brak miejsca na tym urządzeniu. Zwolnij pamięć i spróbuj ponownie.','Free some space on this device and try again.'),
        not_found:L('Nie znaleziono zapisu. Sprawdź cały tag.','Save not found. Check the full tag.'),
        limited:L('Za dużo prób. Odczekaj kilka minut.','Too many attempts. Try again in a few minutes.'),
        conflict:L('Zapis zmienił się w czasie podglądu. Wróć i sprawdź go ponownie.','The save changed during preview. Go back and check again.'),
        size:L('Zapis jest za duży. Spróbuj po zakończeniu fali.','Save too large. Try again after this wave.')
      };
      error.textContent=messages[e.message]||L('Brak połączenia z chmurą. Zapis na urządzeniu jest dostępny.','Cloud unavailable. Your local save is still available.');
    }
    function action(parent,id,text,fn,cls=''){
      return ydButton(parent,id,text,async()=>{
        if(busy)return;
        error.textContent='';busy=true;
        const buttons=dialog.querySelectorAll('button,input');
        buttons.forEach(b=>b.disabled=true);
        dialog.setAttribute('aria-busy','true');
        try{await fn()}
        catch(e){explain(e)}
        finally{busy=false;buttons.forEach(b=>b.disabled=false);dialog.removeAttribute('aria-busy')}
      },cls);
    }
    function actions(){
      const row=el('div','yc-actions');options.append(row);return row;
    }
    function ask(text,fn){
      const row=actions();
      action(row,'yc-back',L('Wróć','Back'),preview?()=>dialog.close():home);
      action(row,'yc-accept',text,fn,'yc-main');
    }
    function field(parent,id,caption,value,placeholder){
      const label=el('label','',caption),input=el('input');
      input.id=id;input.value=value;input.placeholder=placeholder;input.autocapitalize='none';
      input.autocomplete='off';input.spellcheck=false;input.maxLength=520;
      label.htmlFor=id;label.append(input);parent.append(label);
      return input;
    }
    function tagLabel(s,section=details){
      const tag=el('bdi','',s);tag.id='yc-tag';tag.dir='ltr';section.append(tag);return tag;
    }
    function summary(label,data,at){
      const p=data.office,box=el('section','yc-summary');
      const metric=(value,unit)=>value+' '+unit;
      box.append(el('strong','',label+(at?' · '+date(at):'')),
        el('span','',ydLevelLabel(ydAccountProgress(ydAccountXP(p)).level)+' · '+metric(ydAccountXP(p),'EXP')+' · '+L('Korony ','Crowns ')+p.coins+' · '+L('Rubiny ','Rubies ')+p.earnedRubies));
      const save=data.save;
      if(save)box.append(el('span','',L('Fala ','Wave ')+save.run.wave+' · '+(data.raid?L('Najazd','Raid'):
        save.stage==='summary'?L('Podsumowanie','Summary'):L('Budowa','Build'))));
      const day=p.career?.[YD_DAILY_RUN]?.save?.run;
      if(day)box.append(el('span','',L('Wyzwanie dnia: fala ','Daily challenge: wave ')+day.wave));
      if(data.fallback)box.append(el('span','yc-alert',L('Duży najazd. Wrócisz do początku fali.','Large raid. Resume at wave start.')));
      details.append(box);
    }
    async function idle(){
      await ydCloudWork;await ydCardCollectionReady;
    }
    async function create(nick){
      await idle();
      if(ydCloudLink())throw Error('conflict');
      if(!ydNickAllowed(nick)){draft=nick;rename(false);return}
      const data=ydCloudSnapshot();data.office.identity.nick=nick;
      ydCheckSnapshot(data);
      page(L('Włączyć chmurę?','Enable cloud saves?'));
      summary(ydPlayerTag(nick),data);
      note(L('Gra wyśle na serwer profil, biuro, zlecenia, kolekcje, rekordy i trwającą grę. Kolejne zmiany zapisze automatycznie. Zachowa też trzy poprzednie wersje.',
        'Your profile, office, contracts, collections, records and current run will be sent to the server. Changes will sync automatically. Three previous versions are kept.'));
      note(risk,'yc-alert',options);
      if(!creation||JSON.stringify(creation)!==JSON.stringify(data)){creation=data;createOp=ydCloudOp()}
      ask(L('Włącz chmurę','Enable cloud saves'),async()=>{
        if(ydCloudLink())throw Error('conflict');
        const preferredSuffix=ydPlayerSuffix();
        const r=await ydCloudSend({action:'create',op:createOp,nick,data,preferredSuffix});
        page(L('Twój tag zapisu','Your save tag'));
        const label=tagLabel(r.tag);
        if(nick+preferredSuffix!==r.tag)note(L('Poprzedni numer był zajęty. Zapisz nowy tag powyżej.',
          'That number was taken. Keep the new tag above.'),'yc-alert');
        note(L('Na powitaniu na drugim urządzeniu wybierz „Mam już zapis” i wpisz cały tag razem z cyframi.',
          'On the other device, select Load a save on the welcome screen and enter this tag including all four digits.'));
        note(risk,'yc-alert',options);
        const row=actions();
        const copy=action(row,'yc-copy',L('Kopiuj','Copy'),async()=>{
          try{await navigator.clipboard.writeText(r.tag);copy.textContent=L('Skopiowano','Copied')}
          catch(_){window.getSelection()?.selectAllChildren(label);copy.textContent=L('Zaznaczono','Selected')}
        });
        action(row,'yc-done',L('Gotowe','Done'),()=>dialog.close(),'yc-main');
        if(!ydUpdateIdentity({nick}))throw Error('storage');
        ydCloudStore(ydCloudMeta(r,data.fallback));
        linkedNow=true;
        try{localStorage.setItem(ydNoticeKey,ydNoticeVersion)}catch(_){}
      });
    }
    async function load(tag,revision){
      displayPreview(await ydReadCloudPreview(tag,revision));
    }
    function displayPreview({before,r,revision}){
      const old=revision && revision!==r.revision;
      page(old?L('Przywrócić kopię?','Restore backup?'):L('Wczytać zapis?','Load save?'));
      summary(old?L('Kopia','Backup'):L('Chmura','Cloud'),r.data,old?r.versions.find(v=>v.revision===revision)?.at:r.at);
      if(!preview||localStorage.getItem(ydOfficeKey(false))||localStorage.getItem(SAVE_KEY)){
        try{summary(L('To urządzenie','This device'),ydCloudSnapshot())}catch(_){}
      }
      tagLabel(r.tag,options);
      note(old?L('Kopia zastąpi postęp tutaj i stanie się najnowszym zapisem w chmurze.',
        'This replaces local progress and makes the backup your latest cloud save.'):
        L('Zastąpisz postęp na urządzeniu. Gra zapisze kolejne zmiany automatycznie pod tym tagiem.',
          'This replaces local progress. Future changes will auto-save under this tag.'),'yc-alert',options);
      if(!before)note(risk,'',options);
      ask(old?L('Przywróć','Restore'):L('Wczytaj','Load'),async()=>{
        if(before!==localStorage.getItem(ydCloudKey))throw Error('conflict');
        let latest=r,data=r.data;
        if(old){
          // A backup can predate today's scored attempt. Keep the current day's result in
          // the published revision too, so another device cannot play it a second time.
          const current=await ydCloudRequest({action:'load',tag:r.tag});
          if(current.revision!==r.revision||before!==localStorage.getItem(ydCloudKey))throw Error('conflict');
          const recent=ydDailyArrives(current.data.office.career,ydCloudLink()?.tag===r.tag);
          if(recent?.book)data=ydCloudSnapshot(ydDailyJoin(ydDailyRemote(data.office.career),recent),data);
          latest=await ydCloudSend({action:'save',base:r.revision,tag:r.tag,op:ydCloudOp(),data});
          if(before!==localStorage.getItem(ydCloudKey))throw Error('conflict');
        }
        ydCloudReady=false;clearTimeout(ydCloudTimer);
        try{
          await ydApplySnapshot(data,ydCloudMeta(latest,data.fallback));
        }catch(e){ydCloudReady=true;throw e}
        reload();
      });
    }
    async function push(){
      await idle();
      const a=ydCloudLink(),before=localStorage.getItem(ydCloudKey);
      const r=await ydCloudRequest({action:'load',tag:a.tag});
      const day=ydDailyArrives(r.data.office.career,true,true),data=ydCloudSnapshot(day);
      async function send(){
        if(before!==localStorage.getItem(ydCloudKey))throw Error('conflict');
        const saved=await ydCloudSend({action:'save',tag:a.tag,op:ydCloudOp(),base:r.revision,data});
        if(before!==localStorage.getItem(ydCloudKey))throw Error('conflict');
        ydStoreSnapshot([...ydDayWrites(day),[ydCloudKey,JSON.stringify(ydCloudMeta(saved,data.fallback))]]);
        ydCloudNotify();home();
      }
      if(a.revision===r.revision)return send();
      page(L('Zastąpić nowszy zapis?','Replace newer save?'));
      summary(L('Chmura','Cloud'),r.data,r.at);
      summary(L('To urządzenie','This device'),data);
      note(L('Wyślesz stan tego urządzenia. Obecny zapis w chmurze trafi do historii.','This uploads your local progress. The current cloud save will move to history.'),'yc-alert',options);
      ask(L('Zastąp w chmurze','Replace cloud save'),send);
    }
    function refreshStatus(){
      const status=panel.querySelector('#yc-status'),a=ydCloudLink();
      if(!status)return;
      if(!a){status.textContent=ydCloudStatus();return}
      if(panel.querySelector('#yc-retry')){home();return}
      status.textContent=ydCloudStatus()+' · '+date(a.at);
      status.className=a.newer?'yc-alert':'yc-ok';
    }
    document.addEventListener('yd-cloud-change',refreshStatus);
    function rename(automatic){
      const refused=draft&&!ydNickAllowed(draft);
      page(refused?L('Wybierz inny nick','Choose another name'):L('Nick jest zajęty','Name taken'));
      note(L('Wybierz inny nick do zapisu w chmurze i zaproszeń. Twoje postępy są na tym urządzeniu.',
        'Choose another name for your cloud save and invitations. Your progress is on this device.'));
      const input=field(details,'yc-nick',L('Nowy nick','New name'),draft,'Overlord');
      const row=actions();
      action(row,'yc-local',L('Tylko lokalnie','Local only'),()=>dialog.close());
      const save=action(row,'yc-create',L('Zapisz w chmurze','Save to cloud'),async()=>{
        const next=ydNickname(input.value);
        if(!next||input.value.includes('#')||next!==input.value.normalize('NFC').trim().replace(/\s+/gu,' ')){
          error.textContent=L('Wpisz od 1 do 16 znaków bez #.','Enter 1 to 16 characters without #.');return;
        }
        if(!ydNickAllowed(next)){error.textContent=ydNickRefusal();return}
        draft=next;
        if(!automatic)return create(next);
        if(ydCloudLink()||ydCloudChoice()!=='taken')throw Error('conflict');
        if(!ydUpdateIdentity({nick:next}))throw Error('storage');
        localStorage.setItem(ydCloudChoiceKey,ydCloudOp());
        retryStart=true;ydCloudNotify();dialog.close();
      },'yc-main');
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}};
      action(options,'yc-restore-name',L('Mam już tag. Wczytaj zapis','I have a tag. Load save'),()=>home(true),'yc-teal');
      input.select();
    }
    function home(skipRename=false){
      const a=ydCloudLink();
      if(!a&&ydCloudChoice()==='taken'&&!skipRename)return rename(true);
      page(L('Zapis w chmurze','Cloud save'));
      if(!a){
        if(ydCloudStarting()){
          tagLabel(ydPlayerTag(ydAlbumOwner(false).identity.nick));
          note('').id='yc-status';refreshStatus();
          note(L('Pierwszy zapis czeka na połączenie. Przed przeniesieniem gry poczekaj na potwierdzenie synchronizacji.',
            'Your first save is pending. Wait for sync to finish before transferring the game.'));
          const row=actions();
          action(row,'yc-retry',L('Ponów','Retry'),async()=>{await idle();dialog.close();ydCloudSchedule(0)},'yc-main');
          action(row,'yc-cancel-start',L('Tylko lokalnie','Local only'),()=>{
            if(ydCloudLink())return home();
            localStorage.setItem(ydCloudChoiceKey,'off');
            clearTimeout(ydCloudTimer);ydCloudNotify();reload();
          });
          return;
        }
        const restore=el('section','yc-box'),start=el('section','yc-box');details.append(restore,start);
        const input=field(restore,'yc-code',L('Mam już tag','I have a tag'),code,'Nick#0000');
        ydDetectTag(input);
        const name=field(start,'yc-nick',L('Pierwszy zapis w chmurze','First cloud save'),draft,'Overlord');
        const number=el('b','profile-digits',ydPlayerSuffix());
        const entry=el('div','profile-tag-entry');
        name.replaceWith(entry);entry.append(name,number);
        const remember=()=>{draft=name.value;code=input.value.normalize('NFC').trim()};
        const read=action(restore,'yc-load',L('Wczytaj','Load'),()=>{remember();return load(code)},'yc-teal');
        const add=action(start,'yc-create',L('Utwórz','Create'),()=>{
          remember();
          if(draft.includes('#'))throw Error('invalid');
          return create(ydNickname(draft)||'Overlord');
        },'yc-main');
        for(const [f,b] of [[input,read],[name,add]])f.onkeydown=e=>{
          if(e.key==='Enter'&&!e.isComposing){e.preventDefault();b.click()}
        };
        note(L('Wybierz wolny nick do zaproszeń. Do wczytania postępów na drugim urządzeniu potrzebujesz pełnego tagu z cyframi.',
          'Choose an available name for invitations. To load your progress on another device, use your full tag including the digits.'),'',options);
        note(risk,'yc-alert',options);
        return;
      }
      tagLabel(a.tag);
      note('').id='yc-status';refreshStatus();
      if(a.newer)note(L('Inne urządzenie wysłało nowszy zapis. Wstrzymano synchronizację. Porównaj obie wersje.',
        'Another device uploaded a newer version. Auto-save is paused. Compare both saves before choosing.'));
      else note(L('Przed zmianą urządzenia sprawdź stan zapisu. „Wczytaj” pobierze postęp z innego urządzenia.',
        'Check sync before switching devices. Select Load to get progress from another device.'));
      note(risk,'yc-alert',options);
      const row=actions();
      action(row,'yc-load',L('Wczytaj','Load'),()=>load(a.tag),'yc-teal');
      action(row,'yc-push',L('Wyślij teraz','Upload now'),push,'yc-main');
      action(options,'yc-history',L('Poprzednie wersje','Previous versions'),async()=>{
        await idle();
        const r=await ydCloudRequest({action:'head',tag:a.tag});
        page(L('Poprzednie wersje','Previous versions'));
        tagLabel(a.tag);
        note(L('Bieżąca wersja ','Current version ')+'#'+r.revision+' · '+date(r.at),'yc-ok');
        const earlier=r.versions.filter(v=>v.revision<r.revision).slice(0,3);
        if(!earlier.length)note(L('Na razie masz tylko jeden zapis.','Only one save so far.'));
        for(const v of earlier)action(options,'yc-restore-'+v.revision,'#'+v.revision+' · '+date(v.at),()=>load(a.tag,v.revision),'yc-teal');
        action(options,'yc-back',L('Wróć','Back'),home);
      });
      action(options,'yc-unlink',L('Odłącz to urządzenie','Disconnect this device'),()=>{
        page(L('Odłączyć urządzenie?','Disconnect device?'));tagLabel(a.tag);
        note(L('Zachowasz obecną grę na urządzeniu. Chmura przestanie odbierać zmiany. Zapisz tag, aby wrócić do kopii na serwerze.',
          'Your local game stays here. Changes will stop syncing. Keep your tag to return to the cloud copy.'));
        if(a.dirty)note(L('Ostatnie zmiany są tylko tutaj.','Recent changes are only on this device.'),'yc-alert');
        ask(L('Odłącz','Disconnect'),async()=>{
          await idle();
          if(ydCloudLink()?.tag!==a.tag)throw Error('conflict');
          localStorage.setItem(ydCloudChoiceKey,'off');
          localStorage.removeItem(ydSuffixKey);
          localStorage.removeItem(ydCloudKey);
          reload();
        });
      });
    }
    if(preview)displayPreview(preview);else home();
    card.append(dialog);dialog.showModal();
    (panel.querySelector('#yc-local')?panel.querySelector('#yc-nick'):close).focus({preventScroll:true});
  }
