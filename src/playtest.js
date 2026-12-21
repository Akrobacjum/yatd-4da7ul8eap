  // The local switch is independent of per-run report IDs. An explicit off
  // survives reload. Re-enabling starts a new epoch, never backfills past runs.
  const ydSharingKey='yatd-share-test-1';
  const ydPublicTests=()=>location.hostname==='akrobacjum.github.io'&&location.protocol==='https:';
  function sharingSession(){
    if(!ydPublicTests())return '';
    try{
      const value=localStorage.getItem(ydSharingKey);
      if(value==='off')return '';
      if(value)return value;
      const key=crypto.randomUUID();
      localStorage.setItem(ydSharingKey,key);return key;
    }catch(_){return ''}
  }
  let pendingTest=Promise.resolve(), lastTransfer='';
  function ydSetSharing(on){
    if(!ydPublicTests() || !!sharingSession()===on)return;
    localStorage.setItem(ydSharingKey,on?crypto.randomUUID():'off');
    if(!on && run){delete run.officeAtStart;delete run.reportConsent}
    ydClearTelemetry();lastTransfer='';
  }
  function reportSettings(card){
    if(!ydPublicTests())return;
    const desc=L('Autor otrzymuje na Dysk Google wyniki, zdarzenia, ekwipunek, układ lochu, stan biura, waluty, odkrycia, zlecenia, wybory i wydajność. Bez nicku i identyfikatora urządzenia. Wyłączenie zatrzymuje dalsze wysyłki. Ponowne włączenie dotyczy nowych gier.',
      'The author receives scores, events, equipment, dungeon layout, office progress, currencies, unlocks, contracts, choices and performance via Google Drive. No nickname or device ID. Turning off stops further transfers. Re-enabling applies to new runs.');
    const toggle=btn('','',desc,()=>{
      try{
        ydSetSharing(!sharingSession());show();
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
    // Keep the receiver's two existing collections. Attach a bounded
    // projection to the wave rather than storing it in every checkpoint.
    const r={...snapshot.run},docs=[];
    let detail;
    try{detail=ydGameSnapshot(owner)}catch(_){r.telemetryMissing=true}
    if(detail){
      r.officeAtStart=owner.officeAtStart;
      r.metagame=detail.meta;
      r.observedTotals=detail.observedTotals;
      if(!wave)r.lastState=detail;
    }
    if(wave){
      const out={...wave,game:detail};
      if(out.timeline&&docBytes(out)>245000){
        out.timeline={...out.timeline,smp:[],thinned:1};
        while(out.timeline.ev?.length>80&&docBytes(out)>245000){
          out.timeline.ev=out.timeline.ev.slice(0,Math.floor(out.timeline.ev.length*.7));
          out.timeline.truncated=true;
        }
      }
      docs.push(['waves',r.runId+'_'+String(wave.wave).padStart(2,'0')+(wave.kind==='long'?'_long'+wave.n:''),out]);
    }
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
