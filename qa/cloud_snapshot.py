"""Cloud transport without a network. Run after building web.html."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.snapshotQA = (() => {
  const ok = (x,k) => {if (!x) throw Error(k)};
  const link = {tag:'Łotrzyk#1234',revision:1,at:Date.now()};
  const copy = x => JSON.parse(JSON.stringify(x));
  const dismiss = () => {for(let n=0;modalKind && n<30;n++) closeModal()};
  const storage = () => JSON.stringify(Object.entries(localStorage).sort());
  async function source() {
    await ydCardCollectionReady;
    dismiss(); userStarted=true;
    const p = ydReadProfile();
    Object.assign(p,{coins:54,xp:3000,earnedRubies:4,claimed:['account_5']});
    ydUpdateIdentity({nick:'Łotrzyk',avatar:7,frame:1});
    localStorage.setItem('yatd-medals-v1','["panic"]');
    saveBest(166);
    saveRecords({best:166,wave:4,wins:0,runs:2});
    const empty=ydCloudSnapshot();
    ok(!empty.save && !empty.raid,'empty profile');
    newRun(false); dismiss();
    const secret='PRIVATE_VALUE';
    Object.assign(run,{reportConsent:secret,officeAtStart:{private:secret},playerId:secret,
      sessions:[[secret]],tutLog:{private:secret},waveDocs:[{timeline:[],private:secret}]});
    fl.essence=5000;
    ok(saveRun('build'),'pre-wave save');
    const build = ydCloudSnapshot();
    startWave();
    for(let i=0;i<50;i++) step(.05);
    fl.tl.ev.push([fl.time,secret]);
    fl.score=173;
    ok(ydSaveRaid(),'live save');
    const active = ydCloudSnapshot();
    ok(active.raid && !active.fallback,'live raid retained');
    ok(!JSON.stringify(active).includes(secret),'private field leaked');
    const raw=localStorage.getItem(YD_RAID_KEY);
    ok(raw.includes(secret),'export mutilated the local checkpoint');
    const old = JSON.parse(raw);
    old.nodes.push(['array',Array(300).fill('X'.repeat(6500))]);
    old.nodes[0][1].push(['oversized',[old.nodes.length-1]]);
    localStorage.setItem(YD_RAID_KEY,JSON.stringify(old));
    const fallback=ydCloudSnapshot();
    ok(fallback.fallback && !fallback.raid && fallback.save.run.id===run.id,'fallback');
    localStorage.setItem(YD_RAID_KEY,raw);
    return {empty,build,active,time:fl.time};
  }
  async function target({active,build,empty,time}) {
    await ydCardCollectionReady;
    dismiss();
    localStorage.setItem('yatd12-settings','{"volume":0}');
    localStorage.setItem('yatd-device','local-device');
    localStorage.setItem(ydOfficeKey(true),'{"coins":99}');
    ydUpdateIdentity({nick:'Drugi gracz'});
    const before = storage();
    for(const tamper of [
      d=>d.office.progressVersion=99, d=>d.office.identity.avatar=19,
      d=>d.office.xp=-1, d=>d.v=2, d=>d.raid.wave++, d=>d.save.run.yd.demo=true,
      d=>d.save.run.next[0].nm[0]='<svg onload=alert(1)>',
      d=>d.save.run.layout.cells.__m[0][1].x1=2**40,
      d=>d.save.run.settings='private',
      d=>d.raid.nodes[0][1].push(['constructor','x']),
      d=>d.raid.nodes[0][1].push(['__proto__',[1]]),
      d=>d.raid.nodes[0][1].push(['dev','private']),
      d=>d.save.run.foo=JSON.parse('{"__proto__":{"bad":true}}'),
      d=>d.raid.nodes[0][1].push(['run',[999999]]),
      d=>d.save.run.payload='ą'.repeat(920000)
    ]) {
      const bad=copy(active); tamper(bad);
      let rejected=false;
      try {await ydApplySnapshot(bad,link)} catch (_) {rejected=true}
      ok(rejected && before===storage(),'invalid import: '+tamper);
    }
    const original=Storage.prototype.setItem;
    for (const fail of [SAVE_KEY,YD_RAID_KEY,ydNoticeKey,ydTourKey,ydCloudKey,ydResetKey]) {
      let rollback=false;
      try {
        Storage.prototype.setItem=function(k,v){
          if(k===fail) throw new DOMException('Full','QuotaExceededError');
          return original.call(this,k,v);
        };
        await ydApplySnapshot(active,link);
      } catch (e) {rollback=e.message==='storage'}
      finally {Storage.prototype.setItem=original}
      ok(rollback && before===storage() && ydReadProfile().identity.nick==='Drugi gracz','rollback '+fail);
    }
    const legacy=copy(build);delete legacy.office.progressVersion;
    legacy.office.xp=6750;legacy.office.identity.frame=2;
    await ydApplySnapshot(legacy,link);
    ok(ydReadProfile().identity.frame===2 && ydReadProfile().xp===13500,'old cloud profile');
    const migrated=ydCloudSnapshot();
    ok(migrated.office.progressVersion===2 && migrated.office.xp===13500,'migrated snapshot');
    await ydApplySnapshot(migrated,link);
    ok(ydReadProfile().xp===13500,'no repeated migration');
    await ydApplySnapshot(build,link);
    userStarted=true;
    ok(resumeRun() && fl.phase==='build','build resume');
    dismiss();
    await ydApplySnapshot(empty,link);
    ok(!loadSave() && !localStorage.getItem(YD_RAID_KEY),'empty clears local run');
    ok(await ydApplySnapshot(active,link),'apply');
    ok(JSON.parse(localStorage.getItem(ydCloudKey)).tag===link.tag && localStorage.getItem(ydResetKey),'link and reset notification');
    ok(!userStarted && ydReadProfile().collectionImported,'profile migration');
    ok(localStorage.getItem('yatd-device')==='local-device' &&
      localStorage.getItem('yatd12-settings')==='{"volume":0}' &&
      localStorage.getItem(ydOfficeKey(true))==='{"coins":99}','kept local preferences and demo');
    userStarted=true;
    ok(resumeRun() && fl.phase==='raid' && paused && fl.time===time,'raid resume');
    ok(fl.items===run.items && fl.heroes.length && run.id===active.save.run.id,'simulation graph');
    ok(ydReadMedals().has('panic') && loadRecords().runs===2 && loadBest()===166,'records');
    const p=ydReadProfile();
    ok(p.identity.frame===1 && p.identity.avatar===7 && p.earnedRubies===4 &&
      p.claimed.includes('account_5'),'account');
    step(.05);
    fl.score=173;finishWave();
    const summary=ydCloudSnapshot();
    ok(!summary.raid && summary.save.stage==='summary' && summary.office.xp===3173,'award');
    const {coins,xp}=summary.office;
    await ydApplySnapshot(summary,link);
    userStarted=true;
    ydHeldWave();
    ok(ydReadProfile().xp===xp && ydReadProfile().coins===coins && !run.ydWaveXP,'receipt replay');
    dismiss();
    ok(resumeRun() && run.wave===2,'next wave');
    ok(!ydClaimQuest('quests','account_5').ok,'claimed reward replay');
    return {coins,xp,wave:run.wave};
  }
  return {source,target};
})();
"""


def test():
    with TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        path = Path(work) / 'web.html'
        html = (ROOT / 'web.html').read_text(encoding='utf8')
        assert html.count(HOOK) == 1
        path.write_text(html.replace(HOOK, CHECK + HOOK), encoding='utf8')
        errors = []

        def page(locale):
            p = browser.new_page(locale=locale, offline=True)
            p.on('pageerror', lambda e: errors.append(e.stack))
            p.goto(path.as_uri())
            return p

        source = page('pl-PL')
        packets = source.evaluate('snapshotQA.source()')
        source.close()
        target = page('en-US')
        result = target.evaluate('packets => snapshotQA.target(packets)', packets)
        assert not errors, errors[:1]
        print('Cloud snapshot', result)
        browser.close()


if __name__ == '__main__':
    test()
