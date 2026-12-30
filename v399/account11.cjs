'use strict'
// RC11. Commit a daily result with its receipt before displaying any Crowns.
module.exports=src=>require('./patch.cjs')(src,({put,before,after,get})=>{
 const range=(from,to,next)=>{
  const s=get(),i=s.indexOf(from),j=s.indexOf(to,i+from.length)
  if(i<0||j<0||s.indexOf(from,i+1)>=0)throw Error('Unexpected account range '+from)
  put(s.slice(i,j),next)
 }
 // Explicit backup restore rewinds balances. A merged day cannot pay a second time.
 after("      if(!before)note(risk,'',options);",`
      if(old)note(L('Wrócisz do salda koron z kopii. Ukończone wyzwanie dnia pozostanie zamknięte. Utracisz korony zdobyte w nim po utworzeniu kopii. Nie odbierzesz ich drugi raz.',
        'Your Crown balance will revert to the backup. A completed daily challenge stays closed. Any Crowns earned from it after the backup will be lost and cannot be claimed again.'),'yc-alert',options);`)
 put('function ydAddReceipt(p,receipt) {','function ydAddReceipt(p,receipt,daily=!!run?.daily) {')
 put('const suspended = loadSave(!run.daily)?.run.id;', 'const suspended = loadSave(!daily)?.run.id;')
 range('    ydDailyPayout(row.held,!!victory);','  // The contracts read counters of the career.',`    const credit=!!end&&end!=='quit';
    const ok=ydDailyPayout(row.held,!!victory,book,credit);
    dailyIssue11=null;
    if(!ok){
      // A full profile can fail while the smaller book still fits. Only an
      // unpaid local result can be retried. Never publish this marker as a claim.
      row.pending11={wave:run.wave,win:!!victory,paid:ydNat(run.ydCoins),credit};
      dailyIssue11={id:run.id,saved:ydDailySave(book)};
    }
  }
  let dailyIssue11=null;
  function ydDayWarning11(){
    if(!run?.daily?.scored||dailyIssue11?.id!==run.id)return '';
    return dailyIssue11.saved?
      L('Rozliczenie czeka. Zwolnij miejsce i otwórz Wyzwanie dnia w biurze.','Reward pending. Free up space and open Daily challenge in the office.'):
      L('Nie udało się zapisać wyniku ani nowych koron. Sprawdź wolne miejsce.','Could not save your score or new Crowns. Check available storage.');
  }
  function ydSettleDaily11(id,wave,held,victory,previous,book,day,credit){
    const p=ydAlbumOwner(false),receipt=p.receipts.find(r=>r.id===id);
    const paid=Math.max(ydNat(previous),ydNat(receipt?.total)),due=ydDailyPay(held,victory);
    const amount=Math.max(0,due-paid),row=book?.days[day];
    if(!Number.isSafeInteger(p.coins+amount))return null;
    const writes=[];
    let next,text;
    if(amount||credit){
      next={...p,persistent:true,coins:p.coins+amount};
      if(amount){
        next.receipts=p.receipts.filter(r=>r.id!==id);
        ydAddReceipt(next,{id,wave,total:due,xp:0},true);
      }
      if(credit){
        next.career={...p.career};next.pending=p.pending.slice();
        for(const kind of YD_PERIODS)if(p[kind])next[kind]={...p[kind],slots:p[kind].slots.map(s=>({...s}))};
        ydDailyCredit(book,row,next,day);
      }
      text=JSON.stringify(next);
      writes.push([ydOfficeKey(false),text]);
    }
    if(book){
      for(const k of Object.keys(book.days).sort().slice(0,-YD_DAILY_KEEP))delete book.days[k];
      const clean={...row};delete clean.pending11;
      writes.push([YD_DAILY_KEY,JSON.stringify({...book,days:{...book.days,[day]:clean}})]);
    }
    // A verified, reversible multi-key commit. On a failed write neither the
    // displayed amount nor the in-memory profile advances. Retry once.
    if(writes.length){
      for(let attempt=0;attempt<2;attempt++){
        try{ydStoreSnapshot(writes);break}catch(_){if(attempt)return null}
      }
      if(next){Object.assign(p,next);ydProfileSource.set(p,text)}
      if(row)delete row.pending11;
      ydCloudMark();
    }
    return {total:paid+amount,amount};
  }
  function ydDailyPayout(held,victory,book=null,credit=false){
    if(!run.daily?.scored)return false;
    const result=ydSettleDaily11(run.id,run.wave,held,victory,run.ydCoins,book,run.daily.day,credit);
    if(!result)return false;
    run.ydCoins=result.total;
    if(result.amount)run.ydWaveCoins=result.amount;
    return true;
  }
  function ydRetryDaily11(){
    const book=ydDailyBook(null);
    let waiting=false,received=0;
    for(const [day,row] of Object.entries(book.days)){
      const ticket=row.pending11;
      if(!ticket||!row.id||!Number.isInteger(row.held)||row.held<0||row.held>RUN_WAVES||
        !Number.isInteger(ticket.wave)||ticket.wave<1||ticket.wave>RUN_WAVES)continue;
      const result=ydSettleDaily11(row.id,ticket.wave,row.held,ticket.win===true,ticket.paid,book,day,ticket.credit===true);
      if(!result){waiting=true;continue}
      received+=result.amount;
      if(dailyIssue11?.id===row.id)dailyIssue11=null;
    }
    return {waiting,received};
  }
`)
 put(`  function ydDailyCredit(book,row) {
    const p = ydAlbumOwner(false), c = p.career, claimed = new Set(p.claimed);`,`  function ydDailyCredit(book,row,p,day) {
    const c = p.career, claimed = new Set(p.claimed);`)
 put(`    for (const kind of YD_PERIODS) for (const q of p[kind].slots) if (q.id === 'challenge' && !q.done) q.progress = Math.min(ydSlotGoal(q,kind),q.progress + 1);
    ydSaveProfile(p,false);`,`    // A delayed settlement cannot advance a later day's or week's contracts.
    for (const kind of YD_PERIODS) if(ydDayStart(day)>=p[kind].day*YD_DAY)
      for (const q of p[kind].slots) if (q.id === 'challenge' && !q.done) q.progress = Math.min(ydSlotGoal(q,kind),q.progress + 1);`)
 after("  function ydDailyPane(card,back = () => ydOffice(card,{room:'study'})) {",`
    const receipt11=ydRetryDaily11();`)
 after("    body.append(result);\n    const deck = el('div','dy-cards');",`
    if(receipt11.received)body.append(el('p','dy-result on',L('Odebrano korony: ','Crowns received: ')+receipt11.received));
    if(receipt11.waiting)body.append(el('p','dy-result on',L('Rozliczenie czeka. Zwolnij miejsce i otwórz wyzwanie ponownie.','Reward pending. Free up space and reopen the challenge.')));`)
 after('    else waveBrief(body,card,m);',`
    if(ydDayWarning11())body.prepend(el('p','yd-unlock',ydDayWarning11()));`)
 after('      body.append(metrics,stats);',`
      if(ydDayWarning11()){const warning=el('p','yd-unlock',ydDayWarning11());warning.style.gridColumn='1/-1';body.append(warning)}`)
})
