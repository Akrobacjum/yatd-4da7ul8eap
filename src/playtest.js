  // Optional web playtests. Load the project's existing public write bridge
  // only after explicit opt-in. The public routing code is not authentication.
  const ydSharingKey='yatd-share-test-1';
  function sharingSession(){
    if(location.hostname!=='akrobacjum.github.io'||location.protocol!=='https:')return '';
    try{return localStorage.getItem(ydSharingKey)||''}catch(_){return ''}
  }
  let pendingTest=Promise.resolve(), lastTransfer='';
  function reportSettings(card){
    if(location.hostname!=='akrobacjum.github.io'||location.protocol!=='https:')return;
    const desc=L('Jeśli włączysz, od następnej gry autor otrzyma na Dysk Google wyniki, układ lochu, zdarzenia fal i pomiary wydajności. Bez nicku i stałego identyfikatora urządzenia. Wyłączenie zatrzyma kolejne wysyłki.',
      'If enabled, from the next run the author receives scores, layouts, wave events and performance on Google Drive. No nickname or persistent device ID. Turn off to stop future transfers.');
    const toggle=btn('','',desc,()=>{
      try{
        if(sharingSession())localStorage.removeItem(ydSharingKey);
        else localStorage.setItem(ydSharingKey,crypto.randomUUID());
        lastTransfer='';show();
      }catch(_){note.textContent=L('Nie udało się zmienić ustawienia.', 'Could not change setting.')}
    });
    toggle.id='yd-share-tests';
    const note=el('p','note');
    function show(){
      const on=!!sharingSession();
      toggle.setAttribute('aria-pressed',String(on));
      toggle.querySelector('b').textContent=L('Udostępnianie raportów testowych','Share playtest reports')+' · '+(on?L('włączone','on'):L('wyłączone','off'));
      note.textContent=lastTransfer;
    }
    show();card.append(toggle,note);
  }
  function reportSend(owner,snapshot,wave){
    const session=owner.reportConsent;
    if(!session||session!==sharingSession())return;
    const r=snapshot.run;
    const docs=[];
    if(wave)docs.push(['waves',r.runId+'_'+String(wave.wave).padStart(2,'0')+(wave.kind==='long'?'_long'+wave.n:''),wave]);
    docs.push(['runs',r.runId,r]);
    // Freeze the outgoing data before asynchronous requests, bypass hardware
    // and account fields and keep writes ordered even on quick quits.
    const packets=JSON.stringify(docs,(k,v)=>['player','playerId','device','dev','reportConsent','sessions','settings','screen'].includes(k)?undefined:v);
    pendingTest=pendingTest.then(async()=>{
      if(session!==sharingSession())return;
      const response=await fetch('./web_config.json',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});
      if(!response.ok)throw Error('config unavailable');
      const {url,token}=await response.json();
      const host=new URL(url);
      if(host.origin!=='https://script.google.com'||!/^\/macros\/s\/[\w-]+\/exec$/.test(host.pathname)||!token)throw Error('invalid route');
      for(const [c,id,d] of JSON.parse(packets)){
        if(session!==sharingSession())return;
        await fetch(url,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000),
          headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({t:token,c,id,d})});
      }
      lastTransfer=L('Przekazano raport bez potwierdzenia zapisu przez serwer.', 'Submitted without server confirmation.');
    }).catch(()=>{lastTransfer=L('Błąd połączenia. Raport znajdziesz w Kronice.', 'Connection failed. Check Records for a local copy.')});
  }
