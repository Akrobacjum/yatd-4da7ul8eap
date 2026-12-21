  // The checkpoint is deliberately small. Keep reports separately so removing
  // a report never invalidates a run. One atomic transaction per wave / result.
  let reportsReady;
  function reportDB(){
    if(!reportsReady)reportsReady=new Promise((resolve,reject)=>{
      const req=indexedDB.open('yatd-reports-'+(ydDemo?'demo':'full'),1);
      req.onupgradeneeded=()=>req.result.createObjectStore('reports',{keyPath:'run.runId'}).createIndex('at','run.at');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
    return reportsReady;
  }
  function reportSnapshot(live=false){
    const summary=runSummary();
    // Never include a tester's previous nickname or persistent device IDs.
    delete summary.player; delete summary.playerId; delete summary.device;
    const long=LONG_DOCS.filter(d=>d.runId===run.id);
    if(live && fl?.phase==='raid')long.push(longDoc());
    return {format:'yatd-run',run:summary,waves:run.waveDocs.slice(),long};
  }
  function reportMerge(current,previous){
    if(previous?.run?.runId!==current.run.runId)return current;
    // The localStorage checkpoint skips timelines for size. Restore matching
    // waves only. A replayed wave with a different end time replaces the old one.
    current.waves=current.waves.map((doc,i)=>{
      const old=previous.waves[i];
      return !doc.timeline && old?.wave===doc.wave && old.at===doc.at ? old : doc;
    });
    current.long=[...new Map([...previous.long,...current.long].map(d=>[d.at,d])).values()].slice(-6);
    return current;
  }
  async function reportRead(id){
    const db=await reportDB();
    return new Promise((resolve,reject)=>{
      const req=db.transaction('reports').objectStore('reports').get(id);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }
  async function reportWrite(snapshot){
    const db=await reportDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('reports','readwrite'), store=tx.objectStore('reports');
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(tx.error);
      const old=store.get(snapshot.run.runId);
      old.onsuccess=()=>{
        store.put(reportMerge(snapshot,old.result));
        const cursor=store.index('at').openKeyCursor(null,'prev');
        let count=0;
        cursor.onsuccess=()=>{
          const c=cursor.result;if(!c)return;
          if(++count>12)store.delete(c.primaryKey);
          c.continue();
        };
      };
    });
  }
  async function pushLog(wave){
    const owner=run;
    const snapshot=reportSnapshot();
    if(typeof reportSend==='function')reportSend(owner,snapshot,wave);
    try{await reportWrite(snapshot);return owner.logState='local'}
    catch(_){return owner.logState='fail'}
  }
  function logText(state){
    return state==='local'?L('Raport w Kronice.', 'Report in Records.'):
      state==='fail'?L('Brak miejsca na raport lub wyłączona baza.', 'Report storage unavailable.'):'';
  }
  function reportExport(data,note){
    const name='yatd-run-'+data.run.runId+'.json', text=JSON.stringify(data);
    if(/; wv\)|YATD-Android/.test(navigator.userAgent)||window.YATD_ANDROID){
      const area=el('textarea','dump');area.readOnly=true;area.rows=4;area.value=text;
      note.replaceChildren(document.createTextNode(L('Skopiuj raport JSON','Copy JSON report')),area);
      area.focus();area.select();return;
    }
    const a=el('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
    note.textContent=L('Przygotowano raport JSON.', 'JSON report prepared.');
  }
  function reportButton(box,current=null){
    const note=el('p','note','');
    const b=ydButton(box,current?'':'yd-export',L('Pobierz raport JSON','Download JSON report'),async()=>{
      if(current){reportExport(current,note);return}
      const data=reportSnapshot(true);
      try{reportMerge(data,await reportRead(data.run.runId))}catch(_){}
      reportExport(data,note);
    },'mini');
    box.append(note);return b;
  }
  async function reportList(box){
    const status=el('p','note',L('Ostatnie 12 gier na tym urządzeniu. Raporty zawierają przebieg fal i wydajność. Udostępnianie jest opcjonalne.',
      'Last 12 runs on this device. Reports contain wave events and performance. Sharing is optional.'));
    box.append(status);
    try{
      const db=await reportDB();
      const request=db.transaction('reports').objectStore('reports').index('at').openCursor(null,'prev');
      request.onerror=()=>status.textContent=logText('fail');
      request.onsuccess=()=>{
        const c=request.result;if(!c||!box.isConnected)return;
        const data=c.value,s=data.run;
        const label={demo:L('Demo','Demo'),win:L('Wygrana','Win'),quit:L('Przerwana','Quit'),end:L('Przegrana','Defeat'),active:L('W toku','In progress')}[s.status];
        const article=el('article','yd-entry'),block=el('div');
        block.append(el('strong','',label+' · '+new Date(s.at).toLocaleString(L('pl-PL','en-GB'))),
          el('p','note',(s.mode==='classic'?L('Ręczny','Manual'):'Auto')+' · '+s.waves+L(' fal · ',' waves · ')+s.total+L(' Esencji',' Essence')));
        const actions=el('div','minirow');
        reportButton(actions,data);
        const del=ydButton(actions,'',L('Usuń','Delete'),()=>{
          if(!del.dataset.sure){del.dataset.sure='1';del.textContent=L('Usunąć raport?','Delete report?');return}
          const tx=db.transaction('reports','readwrite');
          tx.objectStore('reports').delete(s.runId);
          tx.oncomplete=()=>article.remove();tx.onabort=()=>status.textContent=logText('fail');
        },'mini');
        block.append(actions);article.append(block);box.append(article);c.continue();
      };
    }catch(_){status.textContent=logText('fail')}
  }
