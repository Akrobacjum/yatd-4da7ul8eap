  // Names and appearances belong to the same ledger as account XP.
  // Never reuse the old playtest identity or feed these fields to reports.
  const ydAccountMilestones=Array.from({length:10},(_,i)=>(i+1)*5);
  const ydFrameLevels=[1,...ydAccountMilestones];
  const ydAvatarLevels=[...Array(10).fill(1),...ydAccountMilestones];
  const ydNickSegments=globalThis.Intl?.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  // The tentative number is independent of the snapshot and telemetry.
  // Linked saves always take their complete, canonical tag from the server.
  const ydSuffixKey='yatd-player-suffix-v1'+(window.YD.demo?'-demo':'');
  let ydSuffixMemory='';
  function ydPlayerSuffix(){
    const linked=ydCloudEnabled&&ydCloudLink();
    if(linked)return linked.tag.slice(-5);
    try{
      const cached=localStorage.getItem(ydSuffixKey);
      if(/^#\d{4}$/.test(cached))return cached;
    }catch(_){}
    if(!ydSuffixMemory){
      let n;
      do{n=crypto.getRandomValues(new Uint16Array(1))[0]}while(n>=60000);
      ydSuffixMemory='#'+String(n%10000).padStart(4,'0');
    }
    try{localStorage.setItem(ydSuffixKey,ydSuffixMemory)}catch(_){}
    return ydSuffixMemory;
  }
  function ydPlayerTag(nick){
    return ydCloudLink()?.tag||(ydNickname(nick)||'Overlord')+ydPlayerSuffix();
  }
  function ydBoundTag(){
    const link=ydCloudLink();
    if(link)return link;
    if(ydCloudStarting())return {tag:ydPlayerTag(ydAlbumOwner(false).identity.nick),pending:true};
    return null;
  }
  function ydNickWithNumber(field,link){
    if(link)return field;
    const box=el('div','profile-tag-entry');
    const code=el('b','profile-digits',ydPlayerSuffix());
    code.id=field.id+'-digits';
    field.setAttribute('aria-describedby',field.getAttribute('aria-describedby')+' '+code.id);
    box.append(field,code);
    return box;
  }
  function ydNickname(raw,typing=false){
    if(typeof raw!=='string')return '';
    let text=raw.slice(0,512).normalize('NFC').replace(/[\p{Cc}\p{Cs}\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu,'');
    // Pasting a whole tag into the nickname field must not append its digits to the name.
    text=text.replace(/#\d{4}\s*$/u,'').replace(/#/g,'');
    if(!typing)text=text.replace(/\s+/gu,' ').trim();
    const chars=ydNickSegments?Array.from(ydNickSegments.segment(text),s=>s.segment):Array.from(text);
    const nick=chars.slice(0,16).join('');
    return typing?nick:(/[^\p{Cf}\p{M}\s]/u.test(nick)?nick.trimEnd():'');
  }
  function ydCleanIdentity(raw,xp){
    const avatar=ydNat(raw?.avatar), frame=ydNat(raw?.frame);
    const level=ydAccountProgress(xp).level;
    return {nick:ydNickname(raw?.nick),avatar:ydAvatarLevels[avatar]<=level?avatar:0,
      frame:ydFrameLevels[frame]<=level?frame:0};
  }
  function ydUpdateIdentity(changes){
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo);
    const identity=ydCleanIdentity({...p.identity,...changes},p.xp);
    if(ydBoundTag())identity.nick=p.identity.nick;
    p.identity=identity;
    ydSaveProfile(p,demo);
    return p.persistent;
  }
  function ydNickField(id,link,feedback){
    const field=el(link?'textarea':'input','profile-nick');
    field.id=id;field.placeholder='Overlord';field.autocomplete='off';
    field.autocapitalize='none';field.spellcheck=false;field.dir='auto';field.enterKeyHint='done';
    field.title=L('Do 16 znaków bez #. Puste pole przywraca nick Overlord.','Up to 16 characters without #. Leave blank for Overlord.');
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();field.blur()}};
    const viewport=window.visualViewport;
    const keepVisible=()=>field.scrollIntoView({block:'center',inline:'nearest'});
    field.onfocus=()=>viewport?.addEventListener('resize',keepVisible);
    field.onblur=()=>viewport?.removeEventListener('resize',keepVisible);
    field.setAttribute('aria-describedby',feedback.id);
    feedback.setAttribute('role','status');
    if(link){
      field.readOnly=true;field.rows=2;field.value=link.tag;
      field.title=L('Nick jest stałą częścią tagu zapisu.','Your nickname is a fixed part of the save tag.');
      field.onclick=()=>field.select();
      return field;
    }
    field.type='text';field.value=ydAlbumOwner(!!window.YD.demo).identity.nick;
    const help=feedback.textContent;
    const limit=()=>{
      const hash=field.value.includes('#'),value=ydNickname(field.value,true);
      if(field.value!==value)field.value=value;
      if(hash){
        feedback.textContent=ydCloudEnabled
          ?L('Nick bez #. Cały tag wpisz w oknie zapisu w chmurze.','Omit # here. Enter your full tag under Cloud save.')
          :L('Nick nie może zawierać #.','Nicknames cannot include #.');
        feedback.classList.add('nick-warning');
      }else if(feedback.classList.contains('nick-warning')){
        feedback.classList.remove('nick-warning');
        feedback.textContent=help;
      }
    };
    field.addEventListener('input',e=>{if(!e.isComposing)limit()});
    field.addEventListener('compositionend',limit);
    return field;
  }
  function ydXPBar(progress){
    const meter=el('span','profile-meter'),fill=el('i');
    meter.setAttribute('aria-hidden','true');
    fill.style.width=(100*progress.current/progress.required)+'%';
    meter.append(fill);return meter;
  }
  function ydLevelLabel(n){
    return L('Poz. ','Lv. ')+n;
  }
  // Use one copy of the memory hall artwork, even on a full friends list.
  let ydStreakArt;
  function ydStreakBadge(count){
    const n=ydNat(count), badge=el('span','yd-streak'+(n?' on':'')), art=el('img');
    art.alt='';art.src=ydStreakArt??=ydProjectIcon('mem_days').toDataURL();
    badge.title=L('Wyzwanie dnia · seria dni','Daily challenge · day streak')+' · '+n;
    badge.setAttribute('role','img');
    badge.setAttribute('aria-label',badge.title);
    badge.append(art,n>999?'999+':String(n));
    return badge;
  }
  function ydProfileButton(card,wallet){
    const button=ydButton(wallet,'yd-profile','',()=>ydProfileEditor(card,button,draw));
    button.setAttribute('aria-haspopup','dialog');
    let rollover;
    function draw(){
      const p=ydAlbumOwner(!!window.YD.demo),account=ydAccountProgress(p.xp);
      const {avatar,frame,nick}=p.identity;
      const name=el('b','profile-name'),info=el('span','profile-id'),row=el('span','profile-line');
      const link=ydBoundTag();
      name.append(el('bdi','profile-stem',link?link.tag.slice(0,-5):nick||'Overlord'));
      name.append(el('span','profile-suffix',ydPlayerSuffix()));
      if(name.textContent.length>=10)name.classList.add('profile-long');
      row.append(el('span','profile-level',ydLevelLabel(account.level)),ydXPBar(account));
      const badge=window.YD.demo?null:ydStreakBadge(ydDailyStreak());
      if(badge){
        row.append(badge);
        clearTimeout(rollover);
        rollover=setTimeout(draw,86400000-Date.now()%86400000+50);
      }
      info.append(name,row);
      button.replaceChildren(ydAvatarArt(avatar,frame),info);
      button.title=[L('Profil gracza','Player profile'),name.textContent,ydLevelLabel(account.level),
        account.current+' / '+account.required+' EXP',badge?.title,link&&ydCloudStatus()].filter(Boolean).join(' · ');
      button.setAttribute('aria-label',button.title);
      button.dataset.sync=link?.newer?'conflict':link?.dirty||link?.pending?'pending':'';
    }
    draw();
    if(ydCloudEnabled)queueMicrotask(ydCloudPrompt);
    // Other open copies can finish a wave or save a different outfit.
    const sync=e=>{if(e.key===null||e.key===ydOfficeKey(!!window.YD.demo)||e.key===ydSuffixKey||e.key===YD_DAILY_KEY)draw()};
    window.addEventListener('storage',sync);
    if(ydCloudEnabled)document.addEventListener('yd-cloud-change',draw);
    const observer=new MutationObserver(()=>{
      if(!button.isConnected){
        clearTimeout(rollover);
        observer.disconnect();window.removeEventListener('storage',sync);
        document.removeEventListener('yd-cloud-change',draw);
      }
    });
    observer.observe(card,{childList:true,subtree:true});
  }
  function ydProfileEditor(card,opener,draw){
    if($('#yd-profile-window'))return;
    const owner=ydAlbumOwner(!!window.YD.demo),progress=ydAccountProgress(owner.xp);
    const draftStart={...owner.identity},draft={...draftStart};
    const dialog=el('dialog'),heading=el('h2','',L('Profil gracza','Player profile'));
    dialog.id='yd-profile-window';heading.id='yd-profile-title';
    if(!window.YD.demo)heading.append(ydStreakBadge(ydDailyStreak()));
    dialog.setAttribute('aria-labelledby',heading.id);
    const grid=el('div','profile-grid'),bio=el('section','profile-bio'),look=el('section','profile-look');
    const portrait=el('div','profile-portrait'),line=el('div','profile-details');
    const link=ydBoundTag();
    const xpHelp=L('Po fali zyskujesz 1 EXP za każdą Esencję z walki, także wydaną.',
      'After each wave, earn 1 EXP per Essence gained in combat, even if spent.');
    const guide=el('p','profile-guide',xpHelp);
    guide.id='yd-profile-guide';
    const label=el('label','profile-label',link?L('Tag zapisu','Save tag'):L('Twój nick','Nickname'));
    const name=ydNickField('yd-profile-nick',link,guide),caption=el('div','profile-caption');
    label.htmlFor=name.id;
    caption.append(label);
    const meter=el('div','profile-track'),level=el('b','',L('Poziom ','Level ')+progress.level);
    meter.append(level,el('span','',progress.current+' / '+progress.required+' EXP'));
    line.append(caption,ydNickWithNumber(name,link),meter,ydXPBar(progress));
    const total=el('div','profile-total',L('Łącznie ','Total ')+progress.total+' EXP');
    meter.title=xpHelp;
    function showGuide(){
      guide.classList.remove('profile-save-note');
      if(!link){
        guide.classList.remove('nick-warning');
        guide.textContent=ydCloudEnabled?L('Tylko na tym urządzeniu. Włącz zapis w chmurze, aby przenieść grę.',
          'Only on this device. Enable cloud saves to transfer the game.'):xpHelp;
        return;
      }
      const live=ydCloudLink();
      if(live){name.value=live.tag;const copy=caption.querySelector('#yd-profile-copy');if(copy)copy.disabled=false}
      const status=ydCloudStatus();
      guide.replaceChildren(el('strong','',status),status?' ':'',live?
        L('Nie udostępniaj tagu. Daje dostęp do zapisu.','Keep your tag private. It grants access to the save.'):
        L('Poczekaj na synchronizację przed zmianą urządzenia.','Wait for sync before switching devices.'));
    }
    if(link){
      const copy=ydButton(caption,'yd-profile-copy',L('Kopiuj','Copy'),async()=>{
        let copied=false;
        if(!ydCloudLink()){showGuide();return}
        try{await navigator.clipboard.writeText(ydCloudLink().tag);copied=true}
        catch(_){
          name.focus();name.select();
          try{copied=document.execCommand('copy')}catch(_){}
        }
        guide.textContent=copied?L('Skopiowano tag. Zachowaj go dla siebie.','Tag copied. Keep it private.')
          :L('Zaznaczono tag. Wybierz „Kopiuj” na urządzeniu.','Tag selected. Use Copy on your device.');
      });
      copy.disabled=!ydCloudLink();
      copy.setAttribute('aria-label',L('Kopiuj tag zapisu','Copy save tag'));
      document.addEventListener('yd-cloud-change',showGuide);
    }
    bio.append(portrait,line,total,guide);
    const tabs=el('div','profile-tabs'),chosen=el('div','profile-choice');
    const avatars=el('div','profile-avatars'),frames=el('div','profile-frames');
    tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',L('Wygląd','Appearance'));
    chosen.setAttribute('aria-live','polite');
    const panels=[
      {key:'avatar',label:L('Awatary','Avatars'),box:avatars,levels:ydAvatarLevels,nameOf:ydAvatarName},
      {key:'frame',label:L('Ramki','Frames'),box:frames,levels:ydFrameLevels,nameOf:ydFrameName}
    ];
    function selectPanel(key){
      for(const entry of panels){
        const active=key===entry.key;
        entry.tab.setAttribute('aria-selected',String(active));
        entry.tab.tabIndex=active?0:-1;
        entry.box.hidden=!active;
      }
    }
    for(const entry of panels){
      const {key,label,box,levels,nameOf}=entry;
      const tab=entry.tab=ydButton(tabs,'yd-profile-'+key+'s',label,()=>selectPanel(key));
      const count=levels.filter(min=>min<=progress.level).length+' / '+levels.length;
      tab.append(el('small','',count));
      tab.setAttribute('role','tab');tab.setAttribute('aria-controls',box.id='yd-'+key+'-gallery');
      tab.setAttribute('aria-label',label+L(', odblokowano ',', unlocked ')+count);
      box.setAttribute('role','tabpanel');box.setAttribute('aria-labelledby',tab.id);
      for(const [i,min] of levels.entries()){
        const locked=progress.level<min;
        const b=ydButton(box,'yd-'+key+'-'+i,'',()=>{
          if(!locked && draft[key]!==i){draft[key]=i;preview()}
        });
        b.title=nameOf(i);b.disabled=locked;b.dataset.unlock=min;
        b.append(el('span','profile-sample'));
        if(locked){
          const tag=el('small','profile-lock');
          tag.append(ydPixelIcon('lock'),ydLevelLabel(min));b.append(tag);
          b.title+=L(' · Odblokujesz na poziomie ',' · Unlock at level ')+min;
        }
        b.setAttribute('aria-label',b.title);
      }
    }
    tabs.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const next=e.key==='Home'?panels[0]:e.key==='End'?panels[1]:panels.find(entry=>entry.box.hidden);
      selectPanel(next.key);next.tab.focus({preventScroll:true});
    };
    look.append(tabs,avatars,frames,chosen);
    selectPanel('avatar');
    let renderedAvatar;
    function preview(){
      showGuide();
      portrait.replaceChildren(ydAvatarArt(draft.avatar,draft.frame));
      chosen.replaceChildren(el('strong','',ydAvatarName(draft.avatar)),el('span','','·'),ydFrameName(draft.frame));
      for(const {box,key} of panels){
        for(const [i,b] of [...box.children].entries()){
          b.setAttribute('aria-pressed',String(i===draft[key]));
          if(key==='avatar' && renderedAvatar===undefined)b.firstChild.append(ydAvatarArt(i,-1));
          if(key==='frame' && renderedAvatar!==draft.avatar)b.firstChild.replaceChildren(ydAvatarArt(draft.avatar,i));
        }
      }
      renderedAvatar=draft.avatar;
    }
    preview();
    const actions=el('footer','profile-actions');
    const cancel=ydButton(actions,'yd-profile-cancel',L('Anuluj','Cancel'),()=>dialog.close());
    if(ydCloudEnabled){
      actions.classList.add('with-cloud');
      const cloud=ydButton(actions,'yd-profile-cloud',L('Zapis w chmurze','Cloud save'),()=>{
        name.blur();
        if(draft.avatar!==draftStart.avatar||draft.frame!==draftStart.frame){
          guide.textContent=L('Najpierw zapisz zmiany wyglądu lub je cofnij.','Save or undo your appearance changes first.');
          return;
        }
        ydOpenCloud(card,link?draftStart.nick:name.value);
      });
      cloud.setAttribute('aria-haspopup','dialog');
    }
    const save=ydButton(actions,'yd-profile-save',L('Zapisz','Save'),()=>{
      if(!link&&!ydNickAllowed(name.value)){
        guide.textContent=ydNickRefusal();guide.classList.add('nick-warning');name.focus();return;
      }
      const changes={};
      const next={...draft,nick:link?draftStart.nick:ydNickname(name.value)};
      for(const key of ['nick','avatar','frame'])if(next[key]!==draftStart[key])changes[key]=next[key];
      if(!Object.keys(changes).length||ydUpdateIdentity(changes)){dialog.close();return}
      draw();guide.classList.add('profile-save-note');
      guide.textContent=L('Brak miejsca na zapis. Zmiany zostaną tylko do zamknięcia gry.',
        'Could not save. Changes will last for this session only.');
      cancel.textContent=L('Zamknij','Close');
      save.textContent=L('Ponów','Retry');
    });
    grid.append(bio,look);
    dialog.append(heading,grid,actions);
    dialog.onclose=()=>{
      document.removeEventListener('yd-cloud-change',showGuide);
      name.onblur();
      dialog.remove();draw();opener.focus({preventScroll:true});
    };
    card.append(dialog);dialog.showModal();
    avatars.children[draft.avatar].focus({preventScroll:true});
  }
