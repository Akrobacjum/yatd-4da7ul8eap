"""The daily challenge in the cloud save (0.37.1): a second device goes on with the attempt, two devices with different states
join their books, nothing pays twice. No request leaves Chromium. After build.py --web run python qa/daily_cloud.py.
YATD_OLD_WEB=web.html of 0.37.0 also checks that the old game reads a new save."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
QA=r"""window.dc=(()=>{
  const ok=(v,k)=>{if(!v)throw Error(k)},link={tag:'Dzienny#1234',revision:1,at:1},copy=x=>JSON.parse(JSON.stringify(x));
  const shut=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()};
  const held=k=>Array.from({length:k},(_,i)=>({wave:i+1,score:200,essence:260,time:80,heroes:[],items:{},stats:{}}));
  const at=k=>ydDayKey(ydDayStart(ydDayKey())-k*86400000),empty={v:1,done:0,streak:0,best:0,last:'',days:{}};
  const storage=()=>JSON.stringify(Object.entries(localStorage).sort());
  const linked=()=>localStorage.setItem(ydCloudKey,JSON.stringify(link));
  const hold=n=>{run.wave=n+1;run.waves=held(n);run.total=200*n;ydHeldWave()};
  async function clean(coins=100){await ydCardCollectionReady;shut();userStarted=false;for(const k of [SAVE_KEY,YD_RAID_KEY,ydSaveKey(true),ydRaidKey(true),YD_DAILY_KEY])localStorage.removeItem(k);
    const p=ydReadProfile();p.coins=coins;p.receipts=[];p.career={};ydSaveProfile(p,false);ydUpdateIdentity({nick:'Dzienny'});linked()}
  // The first device: a campaign, a challenge between waves, in a raid and finished.
  async function first(){
    await clean();const none=ydCloudSnapshot();ok(!none.office.career.m_dayrun,'nothing to carry');
    userStarted=true;newRun(false,4);shut();saveRun('build');const camp=run.id;
    ydDailySave({v:1,done:3,streak:3,best:5,last:at(1),days:{[at(1)]:{id:'y',held:6,total:900,end:'end',at:1},[at(3)]:{id:'x',held:2,total:9,end:'quit',at:1}}});
    ydDailyStart();shut();const id=run.id;ok(run.daily.scored,'scored');hold(3);startBuild(true);shut();fl.essence=5000;saveRun('build');
    const build=ydCloudSnapshot();ok(build.office.career.m_dayrun.save.run.id===id&&build.save.run.id===camp&&!build.raid,'both games');
    startWave();for(let i=0;i<50;i++)step(.05);ok(ydSaveRaid(),'raid saved');const raid=ydCloudSnapshot(),time=fl.time;ok(raid.office.career.m_dayrun.raid&&!raid.raid,'raid inside');
    hold(5);endRun('x','end',false);const done=ydCloudSnapshot();ok(!done.office.career.m_dayrun,'no attempt left');
    return {none,build,raid,done,id,camp,time,coins:ydReadProfile().coins};
  }
  async function second({none,build,raid,done,id,camp,time,coins}){
    let n=0;const is=(v,k)=>{ok(v,k);n++},day=ydDayKey(),row=()=>ydDailyBook().days[day],mine=()=>ydReadProfile().coins;
    // A new device goes on with the attempt.
    await clean();localStorage.removeItem(ydCloudKey);await ydApplySnapshot(copy(build),link);let b=ydDailyBook();
    is(row().held===3&&row().id===id&&!row().end&&b.done===3&&b.streak===3&&b.best===5&&b.days[at(1)].total===900&&b.days[at(3)].end==='quit','book '+JSON.stringify(b));
    is(!Object.keys(ydReadProfile().career).some(ydDailyCloudKey)&&!localStorage.getItem(ydOfficeKey(false)).includes('m_day_'),'career is clean');
    is(mine()===115&&loadSave().run.id===camp,'crowns and campaign');
    userStarted=true;is(resumeRun(true)&&run.id===id&&run.daily.scored&&run.wave===4,'goes on');shut();hold(4);is(mine()===120,'pays only the new wave '+mine());
    is(ydCloudSnapshot().office.career.m_dayrun?.save.run.id===id,'back to the cloud');
    // In the middle of a raid.
    await ydApplySnapshot(copy(raid),link);userStarted=true;is(resumeRun(true)&&fl.phase==='raid'&&fl.time===time&&run.id===id,'raid goes on');shut();
    hold(5);endRun('x','end',false);is(mine()===coins&&row().end==='end'&&ydDailyBook().streak===4,'same pay as on the first device '+mine()+' '+coins);
    // Finished elsewhere: only practice is left, with the attempt still open here.
    await ydApplySnapshot(copy(build),link);await ydApplySnapshot(copy(done),link);is(row().end==='end'&&!loadSave(true),'the open copy is gone');
    ydDailyStart();shut();is(!run.daily.scored,'practice');hold(9);endRun('x','win',false);is(mine()===coins&&row().held===5,'practice pays nothing');
    // Finished here, an older state comes back: the end stays.
    await ydApplySnapshot(copy(build),link);is(row().end==='end'&&!loadSave(true),'an old copy does not open the day again');
    // Two different attempts on one day.
    await clean();ydDailyStart();shut();const other=run.id;hold(7);is(mine()===135,'own pay');
    await ydApplySnapshot(copy(build),link);is(row().id===id&&loadSave(true).run.id===id&&mine()===115,'loading: the cloud attempt');
    await clean();ydDailyStart();shut();const own=run.id;hold(7);const beforePush=storage(),draft=ydDailyArrives(copy(build).office.career,true,true),sending=ydCloudSnapshot(draft);
    is(storage()===beforePush&&sending.office.career.m_dayrun.save.run.id===own,'preview leaves both copies untouched');
    ydStoreSnapshot(ydDayWrites(draft));
    is(row().id===own&&loadSave(true).run.id===own&&ydDailyBook().days[at(1)].held===6&&ydDailyBook().done===3,'uploading: this attempt and the days of the cloud');
    // Used here, not known to the cloud yet: loading does not give the day back.
    await clean();ydDailyStart();shut();const open=run.id;hold(2);const early=copy(build);for(const k of ['m_dayrun','m_dayid','m_day_'+day.replace(/-/g,'')])delete early.office.career[k];early.office.coins=100;early.office.receipts=[];
    await ydApplySnapshot(early,link);is(row().id===open&&loadSave(true).run.id===open&&mine()===100,'kept');userStarted=true;resumeRun(true);shut();hold(3);is(mine()===115,'paid once '+mine());
    // The attempt did not fit: the book comes alone, and the device that has the attempt still knows it.
    const alone=copy(build);delete alone.office.career.m_dayrun;await clean();localStorage.removeItem(ydCloudKey);await ydApplySnapshot(alone,link);is(row().held===3&&!loadSave(true),'day used');
    const again=ydCloudSnapshot();is(again.office.career.m_dayid===build.office.career.m_dayid,'the mark travels on');
    await ydApplySnapshot(copy(build),link);await ydApplySnapshot(again,link);is(loadSave(true)?.run.id===id,'the attempt is still here');
    // A save of 0.37.0: the same account keeps the challenge, another account does not get it.
    const old=copy(none);for(const k of Object.keys(old.office.career))delete old.office.career[k];
    await ydApplySnapshot(copy(old),link);is(row().id===id&&loadSave(true),'same account');
    await ydApplySnapshot(copy(old),{...link,tag:'Inny#1111'});is(!row()&&!loadSave(true),'another account');
    // Streaks.
    const book=(last,streak,ds)=>({v:1,last,streak,best:streak,done:streak,days:Object.fromEntries(ds.map(k=>[at(k),{id:'d'+k,held:4,total:1,end:'end',at:1}]))});
    is(ydDailyMerge(book(at(0),2,[0,1]),book(at(2),6,[2,3])).streak===8,'streak joined');is(ydDailyMerge(book(at(0),1,[0]),book(at(2),6,[2,3])).streak===1,'a hole breaks it');
    is(ydDailyMerge(book(at(3),1,[3]),book(at(0),4,[0,1,2,3])).streak===4,'the newer book');is(ydDailyMerge(empty,empty).done===0,'empty');
    is(ydDailyMerge(book(at(0),1,[0]),book(at(1),75,[1,2])).done===76,'days outside the retained history still count');
    // Both devices started a run offline. An unfinished copy cannot replace the other device's finished result.
    await clean();ydDailyStart();shut();hold(4);endRun('x','end',false);await ydApplySnapshot(copy(build),link);
    is(row().held===4&&row().end==='end'&&!loadSave(true)&&ydCloudLink().dirty,'older upload cannot open a completed day');
    await clean();ydDailyStart();shut();const finalDay=ydDailyArrives(done.office.career,true,true);
    is(!ydCloudSnapshot(finalDay).office.career.m_dayrun,'stale attempt not sent');
    ydStoreSnapshot(ydDayWrites(finalDay));is(!loadSave(true)&&row().held===5&&row().end==='end','stale attempt not resumable');
    await clean();const active=ydDailyArrives(raid.office.career,true,true);ydStoreSnapshot(ydDayWrites(active));
    is(loadSave(true)?.run.id===id&&ydReadRaid(loadSave(true))?.id===id,'a push from a device with no attempt keeps the remote raid');
    // Broken and changed data: the rest of the save still loads.
    for(const f of [c=>c.m_dayrun.save.run.next[0].nm[0]='<svg>',c=>c.m_dayrun.save.run.layout.cells.__m[0][1].x1=2**40,c=>c.m_dayrun.save.run.daily.day='x',c=>c.m_dayrun.save.run.daily.day='2026-02-31',c=>c.m_dayrun.save.run.daily.scored=false,c=>delete c.m_dayrun.save.run.daily,c=>c.m_dayrun.raid.wave++,c=>c.m_dayrun.x=1,c=>c.m_dayrun='x']){
      await clean();localStorage.removeItem(ydCloudKey);const bad=copy(raid);f(bad.office.career);await ydApplySnapshot(bad,link);is(!loadSave(true)&&row().held===3&&loadSave().run.id===camp,'broken '+f)}
    {const bad=copy(done);Object.assign(bad.office.career,{m_day_99999999:5,m_day_20260231:5,m_daylast:20261399,m_daystreak:-4});await clean();localStorage.removeItem(ydCloudKey);await ydApplySnapshot(bad,link);is(Object.keys(ydDailyBook().days).length===3&&ydDailyBook().streak===0,'dates '+JSON.stringify(ydDailyBook()))}
    // No space: everything comes back.
    await clean();ydDailyStart();shut();const before=storage(),set=Storage.prototype.setItem;
    for(const key of [YD_DAILY_KEY,ydSaveKey(true),ydRaidKey(true)]){let e='';try{Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Full','QuotaExceededError');return set.call(this,k,v)};await ydApplySnapshot(copy(raid),link)}catch(x){e=x.message}finally{Storage.prototype.setItem=set}is(e==='storage'&&storage()===before,'rollback '+key)}
    // Too large together: the campaign stays whole.
    await ydApplySnapshot(copy(raid),link);const big=JSON.parse(localStorage.getItem(ydRaidKey(true)));big.nodes.push(['array',Array(300).fill('X'.repeat(6500))]);big.nodes[0][1].push(['oversized',[big.nodes.length-1]]);localStorage.setItem(ydRaidKey(true),JSON.stringify(big));
    const small=ydCloudSnapshot();is(small.office.career.m_dayrun.save&&!small.office.career.m_dayrun.raid&&small.save.run.id===camp&&!small.fallback,'the wave start travels');
    return n;
  }
  // Fill the ledger between two waves of the other mode. The 33rd entry cannot evict a live checkpoint.
  async function receipts(daily){
    await clean();userStarted=true;
    if(daily){ydDailyStart();shut();hold(2);startBuild(true);shut()}
    else{newRun(false,4);shut();fl.score=250;ydHeldWave()}
    const id=run.id;ok(saveRun('build'),'suspend');
    const p=ydReadProfile();
    for(let i=0;i<31;i++)p.receipts.push({id:'older'+i,wave:1,total:4,xp:0});
    ydSaveProfile(p,false);
    if(daily){newRun(false,4);shut();ydHeldWave()}
    else{ydDailyStart();shut();hold(1)}
    const snap=ydCloudSnapshot(),ledger=snap.office.receipts;
    await ydApplySnapshot(snap,link);userStarted=true;
    ok(resumeRun(daily)&&run.id===id,'resume after ledger wraps');shut();
    const {coins,xp,runs}=ydReadProfile();
    if(daily)hold(3);else{fl.score=250;ydHeldWave()}
    const after=ydReadProfile();
    return [ledger.length,ledger.some(r=>r.id===id),after.coins-coins,after.xp-xp,after.runs-runs];
  }
  // A server that refuses the attempt, or the whole book, still gets the rest.
  async function strict(raid){
    const real=window.fetch,out=[];await clean();await ydApplySnapshot(copy(raid),link);
    for(const bad of [k=>k==='m_dayrun',k=>/^m_day(_|run|book|id|last|streak)/.test(k),k=>false]){
      let calls=0,saved;ydDailyCloudPart='raid';
      window.fetch=async(u,o)=>{const m=JSON.parse(o.body);calls++;const no=Object.keys(m.data.office.career).some(bad);if(!no)saved=m.data;return {ok:!no,json:async()=>no?{ok:false,error:'invalid'}:{ok:true,tag:link.tag,revision:2,at:2,op:m.op}}};
      try{await ydCloudSend({action:'save',tag:link.tag,base:1,op:ydCloudOp(),data:ydCloudSnapshot()})}finally{window.fetch=real}
      const next=ydCloudSnapshot().office.career;out.push([calls,!!saved.office.career.m_daybook,!!saved.office.career.m_dayrun,!!next.m_daybook,!!next.m_dayrun].join());
    }
    ydDailyCloudPart='raid';window.fetch=async()=>({ok:false,json:async()=>({ok:false,error:'conflict'})});let e;try{await ydCloudSend({action:'save',tag:link.tag,op:'x',data:ydCloudSnapshot()})}catch(x){e=x.message}finally{window.fetch=real}
    ok(e==='conflict'&&ydDailyCloudPart==='raid','other errors pass');return out;
  }
  // Every change of the challenge asks for an upload.
  async function marks(){
    await clean();ydCloudReady=true;ydLaunched=true;const dirty=()=>{const d=!!ydCloudLink().dirty;linked();return d},out=[];clearTimeout(ydCloudTimer);linked();
    userStarted=true;ydDailyStart();shut();out.push(dirty());saveRun('build');out.push(dirty());startWave();step(.05);dirty();ydSaveRaid();out.push(dirty());hold(1);out.push(dirty());clearSave(true);out.push(dirty());clearTimeout(ydCloudTimer);ydCloudReady=false;return out;
  }
  return {first,second,strict,marks,receipts,apply:async d=>{await ydCardCollectionReady;await ydApplySnapshot(d,link);return [ydReadProfile().coins,loadSave()?.run.id]}};
})();
"""

def main():
    with TemporaryDirectory() as tmp, sync_playwright() as play:
        b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM')); errors=[]
        def page(source,locale):
            html=Path(source).read_text(encoding='utf8'); assert html.count(HOOK)==1
            file=Path(tmp)/(locale+str(len(errors))+Path(source).parent.name+'.html'); file.write_text(html.replace(HOOK,QA+HOOK),encoding='utf8')
            p=b.new_context(locale=locale,offline=True).new_page(); p.on('pageerror',lambda e:errors.append(e.stack)); p.goto(file.as_uri()); return p
        one=page(ROOT/'web.html','pl-PL'); data=one.evaluate('dc.first()'); two=page(ROOT/'web.html','en-US')
        print('second device',two.evaluate('d=>dc.second(d)',data))
        ledger=[two.evaluate('d=>dc.receipts(d)',d) for d in (False,True)]
        assert ledger==[[32,True,0,0,0],[32,True,5,0,0]],ledger
        print('receipt rollover',ledger)
        got=two.evaluate('d=>dc.strict(d)',data['raid']); assert got==['2,true,false,true,false','3,false,false,false,false','1,true,true,true,true'],got; print('strict server',got)
        got=two.evaluate('dc.marks()'); assert got==[True]*5,got; print('uploads',got)
        old=os.environ.get('YATD_OLD_WEB')
        if old:
            p=page(old,'pl-PL')
            for k in ('build','raid','done'): print('0.37.0 reads',k,p.evaluate('d=>dc.apply(d)',data[k]))
        assert not errors,errors[:2]; b.close(); print('daily_cloud OK')

if __name__=='__main__': main()
