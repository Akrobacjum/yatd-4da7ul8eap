  // Names and appearances are local to the same ledger as account XP.
  // Never reuse the old playtest identity or feed these fields to reports.
  const ydFrameLevels=[1,5,10];
  const ydNickSegments=globalThis.Intl?.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  function ydNickname(raw,typing=false){
    if(typeof raw!=='string')return '';
    let text=raw.slice(0,512).normalize('NFC').replace(/[\p{Cc}\p{Cs}\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu,'');
    if(!typing)text=text.replace(/\s+/gu,' ').trim();
    const chars=ydNickSegments?Array.from(ydNickSegments.segment(text),s=>s.segment):Array.from(text);
    const nick=chars.slice(0,16).join('');
    return typing?nick:(/[^\p{Cf}\p{M}\s]/u.test(nick)?nick.trimEnd():'');
  }
  function ydCleanIdentity(raw,xp){
    const avatar=ydNat(raw?.avatar), frame=ydNat(raw?.frame);
    return {nick:ydNickname(raw?.nick),avatar:avatar<10?avatar:0,
      frame:ydFrameLevels[frame]<=ydAccountProgress(xp).level?frame:0};
  }
  function ydUpdateIdentity(changes){
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo);
    const identity=ydCleanIdentity({...p.identity,...changes},p.xp);
    p.identity=identity;
    ydSaveProfile(p,demo);
    return p.persistent;
  }
  function ydNickField(id){
    const field=el('input','profile-nick');
    field.id=id;field.type='text';field.placeholder='Overlord';field.autocomplete='off';
    field.autocapitalize='none';field.spellcheck=false;field.dir='auto';field.enterKeyHint='done';
    field.title=L('Do 16 znaków. Puste pole przywraca nick Overlord.','Up to 16 characters. Leave blank for Overlord.');
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();field.blur()}};
    const viewport=window.visualViewport;
    const keepVisible=()=>field.scrollIntoView({block:'center',inline:'nearest'});
    field.onfocus=()=>viewport?.addEventListener('resize',keepVisible);
    field.onblur=()=>viewport?.removeEventListener('resize',keepVisible);
    field.value=ydAlbumOwner(!!window.YD.demo).identity.nick;
    const limit=()=>{
      const value=ydNickname(field.value,true);
      if(field.value!==value)field.value=value;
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
  function ydProfileButton(card,wallet){
    const button=ydButton(wallet,'yd-profile','',()=>ydProfileEditor(card,button,draw));
    button.setAttribute('aria-haspopup','dialog');
    function draw(){
      const p=ydAlbumOwner(!!window.YD.demo),account=ydAccountProgress(p.xp);
      const {avatar,frame,nick}=p.identity;
      const name=el('b','profile-name',nick||'Overlord'),info=el('span','profile-id'),row=el('span','profile-line');
      name.dir='auto';
      if(name.textContent.length>=10)name.classList.add('profile-long');
      row.append(el('span','profile-level',ydLevelLabel(account.level)),ydXPBar(account));
      info.append(name,row);
      button.replaceChildren(ydAvatarArt(avatar,frame),info);
      button.title=[L('Profil gracza','Player profile'),name.textContent,ydLevelLabel(account.level),
        account.current+' / '+account.required+' EXP'].join(' · ');
      button.setAttribute('aria-label',button.title);

    }
    draw();
    // Other open copies can finish a wave or save a different outfit.
    const sync=e=>{
      if(!button.isConnected){window.removeEventListener('storage',sync);return}
      if(e.key===ydOfficeKey(!!window.YD.demo))draw();
    };
    window.addEventListener('storage',sync);
    const observer=new MutationObserver(()=>{
      if(!button.isConnected){observer.disconnect();window.removeEventListener('storage',sync)}
    });
    observer.observe(card,{childList:true});
  }
  function ydProfileEditor(card,opener,draw){
    if($('#yd-profile-window'))return;
    const owner=ydAlbumOwner(!!window.YD.demo),progress=ydAccountProgress(owner.xp);
    const draftStart={...owner.identity},draft={...draftStart};
    const dialog=el('dialog'),heading=el('h2','',L('Profil gracza','Player profile'));
    dialog.id='yd-profile-window';heading.id='yd-profile-title';
    dialog.setAttribute('aria-labelledby',heading.id);
    const grid=el('div','profile-grid'),bio=el('section','profile-bio'),look=el('section','profile-look');
    const portrait=el('div','profile-portrait'),line=el('div','profile-details');
    const label=el('label','profile-label',L('Twój nick','Nickname')),name=ydNickField('yd-profile-nick');
    label.htmlFor=name.id;
    const meter=el('div','profile-track'),level=el('b','',L('Poziom ','Level ')+progress.level);
    meter.append(level,el('span','',progress.current+' / '+progress.required+' EXP'));
    line.append(label,name,meter,ydXPBar(progress));
    const guide=el('p','profile-guide',L('Po fali zyskujesz 1 EXP za każdą Esencję z walki, także wydaną.',
      'After each wave, earn 1 EXP per Essence gained in combat, even if spent.'));
    const total=el('div','profile-total',L('Łącznie ','Total ')+progress.total+' EXP');
    bio.append(portrait,line,total,guide);
    const avatars=el('div','profile-avatars'),frames=el('div','profile-frames');
    const title=el('div','profile-choice',L('Awatar','Avatar')),chosen=el('strong');
    chosen.setAttribute('aria-live','polite');title.append(chosen);
    const frameLabel=el('div','profile-choice',L('Ramka','Frame'));
    for(const [box,text] of [[avatars,L('Awatar','Avatar')],[frames,L('Ramka','Frame')]]){
      box.setAttribute('role','group');box.setAttribute('aria-label',text);
    }
    look.append(title,avatars,frameLabel,frames);
    for(let i=0;i<10;i++){
      const b=ydButton(avatars,'yd-avatar-'+i,'',()=>{draft.avatar=i;preview()});
      b.title=ydAvatarName(i);b.setAttribute('aria-label',b.title);
      b.append(ydAvatarArt(i,-1));
    }
    for(const [i,min] of ydFrameLevels.entries()){
      const locked=progress.level<min;
      const b=ydButton(frames,'yd-frame-'+i,'',()=>{if(!locked){draft.frame=i;preview()}});
      b.disabled=locked;b.dataset.unlock=min;
      const text=el('span','profile-frame-name',ydFrameName(i)),tag=el('small');
      if(locked){
        tag.append(ydPixelIcon('lock'),ydLevelLabel(min));
        b.title=L('Odblokujesz na poziomie ','Unlock at level ')+min;
      }else tag.textContent=L('Dostępna','Available');
      b.append(el('span','profile-sample'),text,tag);
    }
    function preview(){
      portrait.replaceChildren(ydAvatarArt(draft.avatar,draft.frame));
      chosen.textContent=ydAvatarName(draft.avatar);
      for(const [i,b] of [...avatars.children].entries())b.setAttribute('aria-pressed',String(i===draft.avatar));
      for(const [i,b] of [...frames.children].entries()){
        const active=i===draft.frame;
        b.setAttribute('aria-pressed',String(active));
        if(!b.disabled)b.lastChild.textContent=active?L('Wybrana','Selected'):L('Dostępna','Available');
        b.firstChild.replaceChildren(ydAvatarArt(draft.avatar,i));
      }
    }
    preview();
    const actions=el('footer','profile-actions'),hint=el('p','profile-save-note');
    hint.hidden=true;hint.setAttribute('role','status');
    const cancel=ydButton(actions,'yd-profile-cancel',L('Anuluj','Cancel'),()=>dialog.close());
    const save=ydButton(actions,'yd-profile-save',L('Zapisz','Save'),()=>{
      const changes={};
      const next={...draft,nick:ydNickname(name.value)};
      for(const key of ['nick','avatar','frame'])if(next[key]!==draftStart[key])changes[key]=next[key];
      if(!Object.keys(changes).length||ydUpdateIdentity(changes)){dialog.close();return}
      draw();hint.hidden=false;
      hint.textContent=L('Brak miejsca na zapis. Zmiany zostaną tylko do zamknięcia gry.',
        'Could not save. Changes will last for this session only.');
      cancel.textContent=L('Zamknij','Close');
      save.textContent=L('Ponów','Retry');
      hint.scrollIntoView({block:'nearest'});
    });
    grid.append(bio,look);
    dialog.append(heading,grid,hint,actions);
    dialog.onclose=()=>{
      name.onblur();
      dialog.remove();draw();opener.focus({preventScroll:true});
    };
    card.append(dialog);dialog.showModal();
    avatars.children[draft.avatar].focus({preventScroll:true});
    dialog.scrollTop=0;
  }
