  // Reset only the campaign open in this tab. The record book and medals
  // are shared between the full game and demo. Device preferences survive.
  const ydResetKey=SAVE_KEY+'-reset';
  function ydFinishReset(){
    userStarted=false;clearTimeout(saveTimer);
    ydProfiles.clear();ydClearTelemetry();
    location.reload();
  }
  window.addEventListener('storage',e=>{
    if(e.key===ydResetKey && e.newValue && e.newValue!==e.oldValue)ydFinishReset();
  });
  async function ydEraseProgress(){
    // Finish old album imports before clearing their sources. A readwrite
    // transaction also waits for earlier report writes on this profile.
    await ydCardCollectionReady;
    const db=await reportDB();
    const keys=[ydOfficeKey(ydDemo)+'-tales38','yd_lastDen38',ydRepertoireKey38,ydOfficeKey(ydDemo),ydTourKey,ydNoticeKey,ydSuffixKey,SAVE_KEY,YD_RAID_KEY,ydSaveKey(true),ydRaidKey(true),YD_DAILY_KEY,YD_MEMORY_KEY,ONB_KEY,COACH_KEY,POPS_KEY,
      'yatd15-records','yatd15-best',YD_HISTORY_KEY,'yatd-medals-v1'];
    if(!ydDemo)keys.push('yatd-origins-v1',ydCloudKey,ydCloudChoiceKey);
    const before=new Map();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('reports','readwrite');
      tx.onabort=()=>{
        // Restore only the keys this transaction actually removed.
        try{for(const [key,value] of before)if(localStorage.getItem(key)==null)localStorage.setItem(key,value)}
        finally{reject(tx.error||Error('Reset aborted'))}
      };
      tx.oncomplete=resolve;
      const request=tx.objectStore('reports').clear();
      request.onsuccess=()=>{
        try{
          for(const key of keys){
            const value=localStorage.getItem(key);
            if(value==null)continue;
            before.set(key,value);
            localStorage.removeItem(key);
            if(localStorage.getItem(key)!=null)throw Error('Storage unavailable');
          }
        }catch(_){tx.abort()}
      };
    });
    // Other open copies must drop their active run before a pagehide save.
    try{localStorage.setItem(ydResetKey,String(Date.now()))}catch(_){}
    if(typeof ydResetReportQueue==='function')await ydResetReportQueue();
    ydFinishReset();
  }
  function ydResetSettings(card){
    const link=btn('',L('Wyczyść zapis','Clear save'),L('Zacznij od nowa na tym urządzeniu.','Start over on this device.'),open);
    link.id='yd-reset-save';card.append(link);
    function open(){
      if($('#yd-reset-window'))return;
      const dialog=el('dialog'),title=el('h2','',L('Wyczyścić zapis?','Clear save?'));
      dialog.id='yd-reset-window';title.id='yd-reset-title';
      dialog.setAttribute('aria-labelledby',title.id);
      const note=el('p','',L(
        'Usuniesz z tego urządzenia profil gracza, poziom konta, całe biuro, waluty, zlecenia, kolekcje, bieżącą grę i lokalne raporty tej wersji. Wyzerujesz też wspólne rekordy, medale i liczbę rozgrywek.',
        'This clears the player profile, account level, office, currencies, contracts, collections, current run and local reports for this edition. Shared records, medals and run counts are also reset.'));
      const keep=el('p','',L('Ustawienia zostaną. Wysłane już raporty pozostaną u twórcy.',
        'Settings will stay. Reports already sent to the creator will remain with them.'));
      if(typeof ydPublicTests!=='function'||!ydPublicTests())
        keep.textContent=L('Ustawienia gry zostaną zachowane.','Game settings will stay.');
      if(!ydDemo && ydCloudLink())keep.textContent+=L(' Odłączysz chmurę. Kopia na serwerze zostanie. Usuniesz ją w ustawieniach, w zakładce Dane, przyciskiem „Usuń konto”, zanim wyczyścisz zapis.',' Cloud sync will disconnect. The online copy stays. To delete it, first use “Delete account” in Settings, Data.');
      const warning=el('strong','',L('Tej operacji nie można cofnąć.','This cannot be undone.'));
      const controls=el('div','row'),error=el('p');error.hidden=true;error.setAttribute('role','alert');
      const cancel=ydButton(controls,'yd-reset-cancel',L('Anuluj','Cancel'),()=>dialog.close(),'btn');
      const confirm=ydButton(controls,'yd-reset-confirm',L('Usuń postępy','Erase progress'),async()=>{
        if(confirm.disabled||!dialog.open)return;
        confirm.disabled=cancel.disabled=true;error.hidden=true;
        try{await ydEraseProgress()}
        catch(_){
          error.hidden=false;error.textContent=L('Błąd usuwania. Sprawdź dostęp do pamięci przeglądarki.',
            'Could not clear the save. Check the browser’s storage permissions.');
          confirm.disabled=cancel.disabled=false;
        }
      },'btn');
      dialog.oncancel=e=>{if(confirm.disabled)e.preventDefault()};
      dialog.onclose=()=>{dialog.remove();link.focus({preventScroll:true})};
      dialog.append(title,note,keep,warning,error,controls);
      document.body.append(dialog);dialog.showModal();cancel.focus({preventScroll:true});
    }
  }
