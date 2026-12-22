"""Per-wave account progression. Run after building the full and demo pages."""
from pathlib import Path
import os
import tempfile

from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.checkXP = async () => {
  await ydCardCollectionReady;
  const check=(v,label)=>{ if(!v)throw Error(label); };
  const demo=window.YD.demo,key=ydOfficeKey(demo);
  const read=()=>ydReadProfile(demo);
  const milestone=n=>ydStore().quests.find(q=>q.id==='account_'+n);
  function seed(raw){
    localStorage.setItem(key,JSON.stringify(raw));
    ydProfiles.clear();
    return read();
  }
  function dismiss(){
    for(let i=0;i<20 && modalKind;i++)closeModal();
    check(!modalKind,'modal stuck');
  }
  // Check all early level boundaries and avoid a loop proportional to EXP.
  let threshold=0;
  for(let i=1;i<=200;i++){
    const a=ydAccountProgress(threshold),b=ydAccountProgress(threshold+300*i-1);
    check(a.level===i && a.current===0 && a.required===300*i && a.total===threshold,'threshold '+i);
    check(b.level===i && b.current===b.required-1,'below next threshold '+i);
    threshold+=a.required;
  }
  const cap=ydAccountProgress(Number.MAX_SAFE_INTEGER);
  check(cap.current>=0 && cap.current<cap.required,'extreme level');
  for(const xp of [null,-5,'200',true,1.5,Number.MAX_SAFE_INTEGER+1])
    check(seed({xp}).xp===0,'invalid stored XP');
  for(const xp of [0,1,149,150,1499,1500,6749,6750,6751,183750]){
    const p=seed({xp,identity:{avatar:9,frame:xp>=6750?2:xp>=1500?1:0}});
    check(p.xp===xp*2 && p.progressVersion===2,'legacy XP '+xp);
    check(p.identity.frame===(xp>=6750?2:xp>=1500?1:0),'legacy frame '+xp);
    ydSaveProfile(p,demo);ydProfiles.clear();check(read().xp===2*xp,'migration once');
  }
  for(let i=1;i<=10;i++){
    const level=5*i,xp=150*level*(level-1),avatar=9+i,frame=i;
    const locked=ydCleanIdentity({avatar,frame},xp-1),open=ydCleanIdentity({avatar,frame},xp);
    check(!locked.avatar&&!locked.frame&&open.avatar===avatar&&open.frame===frame,'cosmetics '+level);
    const next=seed({xp:xp-1,progressVersion:2});
    check(!milestone(level).ready,'locked '+level);
    next.xp++;
    check(milestone(level).ready,'milestone '+level);
  }
  const p=seed({coins:17,waves:42,runs:16,receipts:[{id:'old',wave:1,total:4}]});
  check(p.xp===0 && p.coins===17 && p.waves===42 && p.runs===16,'legacy profile');
  check(!milestone(5).ready && !milestone(10).ready,'initial account goals');
  ydUpdateIdentity({nick:'Łotrzyk',avatar:9,frame:1});
  check(!read().identity.frame,'level one cannot equip second frame');
  dismiss();
  userStarted=true;
  newRun(false);
  check(run.ydXP===0 && !run.ydWaveXP && !read().xp,'starting purse');
  run.id='old';fl.score=3000;
  ydHeldWave();
  check(!read().xp && !run.ydXP && !run.ydWaveXP,'old receipt');
  newRun(false);
  run.ydBenchmark=true;fl.score=5000;
  ydHeldWave();
  check(!read().xp && !run.ydXP,'benchmark');
  newRun(false);
  dismiss();
  fl.essence=5000;startWave();
  addPts(10,'scarePts');payChain();
  const gross=Math.round(fl.score);
  check(gross>0 && gross<150 && fl.essence>gross,'real combat fixture');
  fl.essence=0;
  finishWave();
  check(run.total===gross && run.ydWaveXP===gross && run.ydXP===gross && read().xp===gross,'gross, not purse');
  check(loadSave().run.ydXP===gross,'wave checkpoint');
  ydProfiles.clear();dismiss();
  check(resumeRun() && run.ydXP===gross,'resume from summary');
  dismiss();
  check(run.wave===2,'second wave');
  fl.essence=1000;startWave();
  fl.score=3000-gross-.3;
  finishWave();
  check(read().xp===3000 && run.ydXP===3000 && run.ydWaveXP===3000-gross,'same rounding as wave score');
  check(run.ydLevelBefore===1 && run.ydLevelAfter===5,'multi-level award');
  check(milestone(5).ready && !milestone(10).ready && run.ydReadyQuests.includes(milestone(5).name),'level five notice');
  ydUpdateIdentity({frame:1});
  check(read().identity.frame===1 && !milestone(5).done,'second frame before payout');
  const after=read().coins;
  ydProfiles.clear();run.ydXP=0;fl.score=99999;
  ydHeldWave();
  check(ydStore().xp===3000 && run.ydXP===3000 && run.ydWaveXP===0 && read().coins===after,'repeat receipt');
  check(run.ydLevelBefore===5 && run.ydLevelAfter===5,'repeat level message');
  dismiss();newRun(false);
  check(!run.ydXP && read().xp===3000,'new run preserves account');
  fl.score=10499.6;run.starved=true;
  ydHeldWave();
  check(ydProgress().xp===13500 && run.ydXP===10500 && run.ydLevelAfter===10,'earned on defeat');
  check(milestone(10).ready && run.ydReadyQuests.includes(milestone(10).name),'level ten notice');
  ydUpdateIdentity({frame:2});
  check(read().identity.frame===2 && !milestone(10).done,'third frame before payout');
  check(!run.ydReadyQuests.includes(milestone(5).name),'no repeated level five notice');
  check(read().earnedRubies===0 && !milestone(5).done && !milestone(10).done,'manual claim');
  const coins=read().coins;
  check(ydClaimQuest('quests','account_5').coins===5 && ydClaimQuest('quests','account_10').rubies===1,'account payouts');
  ydProfiles.clear();
  check(!ydClaimQuest('quests','account_5').ok && !ydClaimQuest('quests','account_10').ok,'no repeat payouts');
  check(read().coins===coins+5 && read().earnedRubies===1,'wallet after reload');
  const {nick,avatar,frame}=read().identity;
  check(nick==='Łotrzyk' && avatar===9 && frame===2,'identity survives payouts');
  check(!ydReadProfile(!demo).xp,'demo isolation');
  return {demo,gross,xp:read().xp};
};
window.savedXP = () => ydAccountProgress(ydStore().xp);
"""


def test():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for name in ['index.html', 'demo.html']:
            path = Path(work) / name
            html = (ROOT / name).read_text(encoding='utf8')
            assert html.count(HOOK) == 1
            path.write_text(html.replace(HOOK, CHECK + HOOK), encoding='utf8')
            page = browser.new_page(locale='pl-PL', offline=True)
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            page.goto(path.as_uri())
            result = page.evaluate('checkXP()')
            assert result['demo'] == (name == 'demo.html')
            page.reload()
            assert page.evaluate('savedXP()') == dict(level=10, current=0, required=3000, total=13500)
            assert not errors, errors[:1]
            print(name, result)
            page.close()
        browser.close()


if __name__ == '__main__':
    test()
