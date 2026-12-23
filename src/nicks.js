  // Nicknames other players can see. A small list of stems stops the plain
  // cases, the report button covers the rest.
  const ydNickStems=[
    // anywhere in a word
    'kurw','kurew','chuj','huje','huju','pierdol','pierdal','pierdziel','jeba[cnlt]','jebi[ec]','jebn','jebc','pojeb','zjeb',
    'pizd','dziwk','kutas','skurwiel','gowno','gowni','wyrucha','ruchac','ruchan','pedofil','hitler','holokaust','holocaust',
    'auschwitz','fuck','motherf','n+i+g{2,}(?:e+r|a+)','faggot','cunt','bitch','whore','pussy','retard','swastik','kukluks'
  ];
  const ydNickWords=[
    // only as the start of a word, or as the whole word
    'cip(?:a|y|e|ka|ki|sko)$','fiut','suka$','ciota$','czarnuch','zydzisk','gwalc','gwalt','nazi(?:sta|st|s)?$','heil','rap(?:e|es|ed|ist)$',
    'shit(?!ake)','penis$','slut$','porn','huj$','kkk$'
  ];
  const ydNickRule=(()=>{
    // Every letter may be repeated: "kuuurwa" is caught like the plain word.
    const loose=stem=>/[+{]/.test(stem)?stem:stem.replace(/\((?:\?[:!=])?|\[[^\]]*\]|[a-z]/g,part=>/^\(/.test(part)?part:part+'+');
    return RegExp('(?:'+ydNickStems.map(loose).join('|')+')|^(?:'+ydNickWords.map(loose).join('|')+')');
  })();
  const ydNickExempt=/scunthorpe|snigger/;
  const ydNickSwap={'ł':'l','0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i','|':'i',
    'а':'a','е':'e','о':'o','р':'p','с':'c','х':'x','у':'y','к':'k','і':'i','ѕ':'s'};
  function ydNickAllowed(nick){
    const text=String(nick||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'');
    if(/peda[łl]y?$|pedałow/.test(text)&&text.includes('ł'))return false;
    if(/(?:^|\D)(?:1488|14\/88)(?:\D|$)/.test(text))return false;
    const words=Array.from(text,c=>ydNickSwap[c]||c).join('').replace(/[._\-*'’~+,/\\]/g,'').split(/[^a-z]+/).filter(Boolean);
    // Letters written apart ("k u r w a") make one word.
    const tokens=[];let single='';
    for(const word of [...words,'']){
      if(word.length===1){single+=word;continue}
      if(single)tokens.push(single);
      single='';
      if(word)tokens.push(word);
    }
    return !tokens.some(word=>ydNickRule.test(word)&&!ydNickExempt.test(word));
  }
  const ydNickRefusal=()=>L('Tego nicku nie można użyć. Wybierz inny.','This nickname can’t be used. Choose another.');
  // An older or slipped-through nickname is covered on every screen. Its first
  // letter stays, so two such friends can be told apart.
  function ydShownNick(nick){
    return ydNickAllowed(nick)?nick:Array.from(nick)[0]+'***';
  }
  function ydReportNick(contact,opener){
    if($('#yd-nick-report'))return;
    const nick=contact.raw||contact.nick,route=typeof ydPostReport==='function'&&ydPublicTests();
    const {dialog,body,foot}=ydSheet('yd-nick-report',L('Zgłoś nick','Report nickname'),opener);
    const name=el('bdi','yd-sheet-name',contact.nick);name.dir='auto';body.append(name);
    if(!route){
      body.append(el('p','',L('Napisz na ','Write to ')+ydContact('email')+L(' i podaj ten nick.',' and give this nickname.')));
      ydButton(foot,'',L('Zamknij','Close'),()=>dialog.close(),'btn yd-sheet-back');
      return;
    }
    const reasons=el('fieldset','yd-sheet-choices');
    reasons.append(el('legend','',L('Co jest nie tak?','What is wrong with it?')));
    const options=[['vulgar',L('Wulgarny','Vulgar')],['hate',L('Obraża ludzi lub szerzy nienawiść','Insults people or spreads hate')],
      ['person',L('Podszywa się lub zdradza czyjeś dane','Impersonates or exposes someone')],['other',L('Inny powód','Something else')]];
    for(const [id,text] of options){
      const label=el('label'),input=el('input');
      input.type='radio';input.name='yd-nick-reason';input.value=id;input.id='yd-nick-'+id;
      input.onchange=()=>{send.disabled=false};
      label.append(input,el('span','',text));reasons.append(label);
    }
    const label=el('label','yd-sheet-field',L('Opis, jeśli chcesz','A note, if you like')),note=el('input');
    note.type='text';note.id='yd-nick-note';note.maxLength=200;note.autocomplete='off';label.append(note);
    const status=el('p','yd-sheet-status',L('Nick, powód i opis trafią do twórcy gry. Nie wpisuj tu swoich danych.',
      'The nickname, reason and note go to the game’s creator. Don’t enter your own details here.'));
    status.setAttribute('role','status');
    body.append(reasons,label,status);
    const cancel=ydButton(foot,'yd-nick-cancel',L('Anuluj','Cancel'),()=>dialog.close(),'btn yd-sheet-back');
    const send=ydButton(foot,'yd-nick-send',L('Wyślij zgłoszenie','Send report'),async()=>{
      const reason=reasons.querySelector('input:checked')?.value;
      if(!reason||send.disabled)return;
      send.disabled=true;status.textContent=L('Wysyłanie…','Sending…');
      const id=crypto.randomUUID();
      try{
        const config=await ydReportConfig(AbortSignal.timeout(9000));
        await ydPostReport(config,['nicks',id,{v:1,nick,reason,
          note:note.value.replace(/#\s*\d{4}/gu,'#****').trim(),release:ydNoticeVersion,language:LANG,at:new Date().toISOString()}],
          AbortSignal.timeout(20000));
        ydRememberReport('nick-'+id);
        reasons.disabled=note.disabled=true;send.remove();
        cancel.textContent=L('Gotowe','Done');cancel.focus({preventScroll:true});
        status.textContent=L('Przekazano zgłoszenie. Dziękuję!','Your report was submitted. Thank you!');
      }catch(_){
        send.disabled=false;
        status.textContent=L('Brak połączenia. Spróbuj ponownie.','Could not connect. Try again.');
      }
    },'btn yd-sheet-main');
    send.disabled=true;
  }
