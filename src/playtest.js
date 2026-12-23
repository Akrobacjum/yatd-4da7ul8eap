  // Reports are off until a player of 16 or more agrees, the same in every
  // build. The local switch is independent of per-run report IDs. An answer
  // survives reload. Re-enabling starts a new epoch, never backfills past runs.
  const ydSharingKey='yatd-share-test-2';
  // Capture the build flag before loading a saved run replaces window.YD.
  const ydAndroidReports=window.YD.androidReports===true&&!ydDemo&&
    location.origin==='https://appassets.androidplatform.net'&&location.pathname==='/index.html';
  const ydDesktopReports=window.YD.desktopReports===true&&!ydDemo&&
    location.origin==='https://yatd.example'&&location.pathname==='/index.html';
  const ydReportPlatform=ydAndroidReports?'android':ydDesktopReports?'windows':'web';
  const ydNativeReports=ydAndroidReports||ydDesktopReports;
  const ydPublicTests=()=>ydNativeReports||location.hostname==='akrobacjum.github.io'&&location.protocol==='https:';
  function sharingSession(){
    if(!ydPublicTests())return '';
    try{
      const value=localStorage.getItem(ydSharingKey)||'';
      return /^[0-9a-f-]{36}$/.test(value)&&ydAgeBand()==='adult'?value:'';
    }catch(_){return ''}
  }
  // Up to 0.36.1 reports ran without asking. That is no consent, so its key
  // carries over only a refusal, and "off" there also silences older versions
  // that share this storage.
  try{
    const old='yatd-share-test-1';
    if(ydPublicTests()&&localStorage.getItem(ydSharingKey)===null){
      localStorage.setItem(ydSharingKey,localStorage.getItem(old)==='off'?'off':'ask');
      localStorage.setItem(old,'off');
    }
  }catch(_){}
  function ydConsentOpen(){
    try{return localStorage.getItem(ydSharingKey)==='ask'&&['','adult'].includes(ydAgeBand())}catch(_){return false}
  }
  let pendingTest=Promise.resolve(), lastTransfer='';
  const ydOutbox=ydPublicTests()?ydReportOutbox():null;
  // The receiver upserts a separate JSON document by collection and run ID.
  // Never resend an older run snapshot to attach comments to it.
  function ydAskFirstRun(owner,next){
    const session=owner.reportConsent;
    if(!ydOutbox||!session||session!==sharingSession())return next();
    const id=owner.id;
    let done=false;
    const finish=answers=>{
      if(done)return;
      done=true;
      try{
        if(!answers||session!==sharingSession())return;
        const d={v:1,runId:id,release:ydNoticeVersion,platform:ydReportPlatform,
          at:new Date().toISOString(),language:LANG,scale:5};
        for(const key of ['fun','understanding','difficulty','recommend','returnIntent']){
          const n=answers[key];
          if(!Number.isInteger(n)||n<1||n>5)return;
          d[key]=n;
        }
        // Avoid leaking a pasted save tag through either free-text field.
        for(const key of ['liked','disliked'])d[key]=String(answers[key]||'')
          .replace(/#\s*\d{4}/gu,'#****').trim().slice(0,800);
        ydOutbox.add(session,[['surveys',id,d]]);
      }finally{next()}
    };
    try{ydSurvey(finish)}catch(_){$('#yd-survey')?.remove();finish(null)}
  }
  async function ydResetReportQueue(){
    if(!ydOutbox)return;
    // Rotate the epoch even when sharing stays on. A stale write that
    // survives interrupted storage cleanup must never be sent on restart.
    if(sharingSession())localStorage.setItem(ydSharingKey,crypto.randomUUID());
    await ydOutbox.clear();
  }
  function ydSetSharing(on){
    if(!ydPublicTests() || on&&(ydAgeBand()!=='adult'||sharingSession()))return;
    localStorage.setItem(ydSharingKey,on?crypto.randomUUID():'off');
    if(!on)ydOutbox?.clear();
    if(!on && run){delete run.officeAtStart;delete run.reportConsent}
    ydClearTelemetry();lastTransfer='';
  }
  function reportSettings(card){
    if(!ydPublicTests())return;
    if(ydAgeBand()==='child'){
      card.append(el('p','note',L('Raporty z gier są wyłączone.','Playtest reports are off.')));return;
    }
    const desc=L('Wyniki, przebieg gier, układ lochu, postępy i wydajność trafiają na Dysk Google twórcy, bez nicku. Włączenie dotyczy nowych gier, a wyłączenie zatrzymuje wysyłki.',
      'Results, course of runs, dungeon layout, progress and performance go to the creator’s Google Drive, without your nickname. Turning on applies to new runs, turning off stops transfers.');
    const toggle=btn('','',desc,()=>{
      try{
        if(!sharingSession()&&ydAgeBand()!=='adult')return ydConsentSheet(toggle,show);
        ydSetSharing(!sharingSession());show();
      }catch(_){note.textContent=L('Nie udało się zmienić ustawienia.', 'Could not change setting.')}
    });
    toggle.id='yd-share-tests';
    const note=el('p','note');
    function show(){
      const on=!!sharingSession();
      toggle.setAttribute('aria-pressed',String(on));
      toggle.querySelector('b').textContent=L('Raporty z gier','Playtest reports')+' · '+(on?L('włączone','on'):L('wyłączone','off'));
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
    if(ydNativeReports)r.platform=ydReportPlatform;
    r.agreed=ydPrivacy.date;   // which notice the player agreed to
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
      if(ydNativeReports)out.platform=ydReportPlatform;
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
    const packets=JSON.stringify(docs,(k,v)=>['player','playerId','playerName','device','deviceId','dev','reportConsent','sessions','settings','screen','nick','nickname','identity','tag','cloudTag','token'].includes(k)?undefined:v);
    if(ydNativeReports)return ydOutbox.add(session,JSON.parse(packets));
    pendingTest=pendingTest.then(async()=>{
      if(session!==sharingSession())return;
      const config=await ydReportConfig(AbortSignal.timeout(9000));
      for(const doc of JSON.parse(packets)){
        if(session!==sharingSession())return;
        await ydPostReport(config,doc,AbortSignal.timeout(20000));
        if(doc[0]==='runs')ydRememberReport(doc[1]);
      }
      if(session===sharingSession())ydReportSubmitted();
    }).catch(()=>{lastTransfer=L('Błąd połączenia. Raport znajdziesz w Kronice.', 'Connection failed. Check Records for a local copy.')});
  }
  async function ydReportConfig(signal){
    const path=ydNativeReports?'https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json':'./web_config.json';
    const response=await fetch(path,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal});
    if(!response.ok)throw Error('config unavailable');
    const {url,token}=await response.json();
    const host=new URL(url);
    if(host.origin!=='https://script.google.com'||!/^\/macros\/s\/[\w-]+\/exec$/.test(host.pathname)||!token)throw Error('invalid route');
    return {url,token};
  }
  function ydPostReport({url,token},[c,id,d],signal){
    return fetch(url,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',signal,
      headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({t:token,c,id,d})});
  }
  function ydReportSubmitted(){
    lastTransfer=L('Przekazano raport bez potwierdzenia zapisu przez serwer.', 'Submitted without server confirmation.');
  }

  // Only consented, redacted packets enter this report outbox. The local
  // record book and cloud save are never consulted for retries. Each change
  // is persisted independently of the network so a slow request can't block
  // a newer summary. Only the latest copy of each Drive document is retained.
  function ydReportOutbox(){
    const rows=new Map(), limit=2*1024*1024, backoff=15000;
    let db,order=0,bytes=0,busy=false,active,retry,delay=backoff;
    const ready=new Promise((resolve,reject)=>{
      const open=indexedDB.open('yatd-'+ydReportPlatform+'-reports',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('pending');
      open.onerror=()=>reject(open.error);
      open.onsuccess=()=>{
        db=open.result;
        const get=db.transaction('pending').objectStore('pending').getAll();
        get.onerror=()=>reject(get.error);
        get.onsuccess=()=>resolve(get.result);
      };
    }).then(saved=>{
      if(!saved.length)return;
      const session=sharingSession(),stale=[];
      for(const row of saved.sort((a,b)=>a.order-b.order)){
        if(!session||session!==row.session){stale.push(row.key);continue}
        rows.set(row.key,row);order=row.order;bytes+=row.bytes;
      }
      if(stale.length)persist(stale);
    }).catch(()=>{db=null}); // Storage unavailable: in-memory retries only.

    function persist(keys){
      if(!db)return;
      try{
        const tx=db.transaction('pending','readwrite'), store=tx.objectStore('pending');
        if(!keys)store.clear();
        else for(const key of keys)rows.has(key)?store.put(rows.get(key),key):store.delete(key);
        return new Promise(resolve=>{tx.oncomplete=tx.onabort=resolve});
      }catch(_){}
    }
    function remove(key){
      const row=rows.get(key);
      if(row){bytes-=row.bytes;rows.delete(key)}
    }
    async function add(session,docs){
      await ready;
      if(session!==sharingSession())return;
      const changed=new Set();
      for(const doc of docs){
        const key=doc[0]+'_'+doc[1];
        remove(key);
        const row={key,doc,session,order:++order,bytes:docBytes(doc)};
        rows.set(key,row);bytes+=row.bytes;changed.add(key);
      }
      while(rows.size>48||bytes>limit){
        const first=rows.keys().next().value;
        remove(first);changed.add(first);
      }
      await persist(changed);
      flush();
    }
    async function clear(){
      clearTimeout(retry);delay=backoff;active?.abort();
      await ready;
      rows.clear();bytes=0;
      await persist();
    }
    async function request(ms,send){
      active=new AbortController();
      const timer=setTimeout(()=>active.abort(),ms);
      try{return await send(active.signal)}
      finally{clearTimeout(timer);active=null}
    }
    async function flush(){
      await ready;
      if(busy||!rows.size||document.hidden||navigator.onLine===false)return;
      const session=sharingSession();
      if(!session)return;
      clearTimeout(retry);busy=true;
      try{
        const config=await request(9000,ydReportConfig);
        while(rows.size&&session===sharingSession()&&!document.hidden){
          const row=rows.values().next().value;
          if(row.session!==session)break;
          await request(20000,signal=>ydPostReport(config,row.doc,signal));
          if(row.doc[0]!=='waves')ydRememberReport(row.doc[1]);
          // A newer wave may have replaced this run while the POST was in flight.
          if(rows.get(row.key)===row){
            remove(row.key);await persist([row.key]);
          }
          if(session===sharingSession())ydReportSubmitted();
          delay=backoff;
        }
      }catch(_){
        if(session===sharingSession()){
          lastTransfer=L('Brak połączenia. Gra ponowi wysyłkę.', 'Connection failed. The game will retry.');
          retry=setTimeout(flush,delay);delay=Math.min(300000,delay*2);
        }
      }finally{
        busy=false;
        if(rows.size&&session!==sharingSession())flush();
      }
    }
    window.addEventListener('online',flush);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
    flush();
    return {add,clear};
  }
