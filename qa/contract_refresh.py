"""Instant set and slot swaps, weekly bonus safety and same-day receipts."""
import os,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome
from contract_pages import group,reveal
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
CHECK=r"""
window.checkSwaps=()=>{
  const check=(v,why)=>{if(!v)throw Error(why)};
  const demo=window.YD.demo;
  const snapshot=()=>JSON.stringify(ydStore());
  const ids=b=>b.quests.map(q=>q.id);
  const gold=()=>ydStore().coins;
  const finish=(p,k)=>{
    for(const slot of p[k].slots){
      slot.progress=ydSlotGoal(slot,k);
      if(k==='weekly')slot.runIds=Array.from({length:ydMinRuns(slot)},(_,i)=>'run-'+i);
    }
    ydSaveProfile(p,demo);
  };
  const retry=()=>{ydProfiles.clear();return ydStore()};
  const profile=()=>ydReadProfile(demo);
  const initial=ydStore(), day=initial.daily, first=day.quests[0].id;
  check(!ydFreeRefresh('quests').ok&&!ydFreeRefresh(day.period,initial.weekly.quests[0].id).ok,'cross board');
  check(ydFreeRefresh(day.period,first).ok&&!ydFreeRefresh(day.period,first).ok,'single repeated tap');
  check(JSON.stringify(initial.weekly)===JSON.stringify(retry().weekly),'unrelated board');
  const second=ydStore().daily.quests[0].id;
  check(!ids(day).includes(second)&&ydFreeRefresh(day.period,second).ok,'unlimited reroll');
  const unchanged=snapshot(),save=Storage.prototype.setItem;
  try{
    Storage.prototype.setItem=()=>{throw Error('quota')};
    check(!ydFreeRefresh(day.period).ok&&unchanged===snapshot(),'failed save');
  }finally{Storage.prototype.setItem=save}
  for(const k of ['daily','weekly']){
    const used=new Set();
    for(let i=0;i<6;i++){
      const before=ydStore()[k],p=profile();
      finish(p,k);
      check(!ydFreeRefresh(before.period,before.quests[0].id).ok,'swap completed job');
      check(ydFreeRefresh(before.period).ok&&!ydFreeRefresh(before.period).ok,'stale double refresh');
      const s=retry(), after=s[k];
      check(before.period!==after.period&&before.resetAt===after.resetAt,'calendar changed');
      check(after.quests.every(q=>!q.progress&&!q.done&&!q.ready&&!ids(before).includes(q.id)),'fresh jobs');
      check(new Set([...ids(s.daily),...ids(s.weekly)]).size===6,'overlap');
      for(const q of before.quests){
        check(s.pending.some(t=>t.period===q.period&&t.id===q.id&&t.goal===q.goal),'ready reward lost');
        used.add(q.period+'/'+q.id);
      }
      check(s.coins===initial.coins&&s.premium===initial.premium,'unrequested grant');
    }
    check(used.size===18,'distinct receipts');
  }
  const week=ydStore().weekly;
  check(ydStore().bonusReady&&ydStore().pending.length===36,'bonus during refresh');
  check(ydClaimQuest(week.period,'ruby').rubies===1&&!ydClaimQuest(week.period,'ruby').ok,'bonus claim');
  finish(profile(),'weekly');
  check(!ydStore().bonusReady&&ydFreeRefresh(week.period).ok&&retry().bonusClaimed,'bonus cap');
  check(!ydClaimQuest(ydStore().weekly.period,'ruby').ok,'repeated bonus');
  let expected=gold();
  for(const q of ydStore().pending){
    expected+=q.reward;
    check(ydClaimQuest(q.period,q.id).ok&&!ydClaimQuest(q.period,q.id).ok,'duplicate');
  }
  check(!retry().pending.length&&gold()===expected,'all paid');
  const p=profile();
  ydRotateBoards(p,week.resetAt);finish(p,'weekly');
  const current=ydStore().weekly;
  check(ydFreeRefresh(current.period).ok&&retry().bonusReady,'bonus still pending');
  const fresh=profile();
  ydRotateBoards(fresh,current.resetAt);
  ydSaveProfile(fresh,demo);
  const bonus=retry().pending.filter(q=>q.ruby);
  check(bonus.length===1&&ydClaimQuest(bonus[0].period,'ruby').ok,'unclaimed bonus after Monday');
  localStorage.removeItem(ydOfficeKey(demo));ydProfiles.clear();
  return {demo,expected};
};
window.getBoard=()=>ydStore();
window.withProgress=()=>{
  const p=ydReadProfile();
  p.weekly.slots[0].progress=1;p.weekly.slots[0].runIds=['test1'];
  p.career.c_patience_4=60;
  p.career.c_patience_1=10;
  ydSaveProfile(p,window.YD.demo);
};
"""
def test():
    out=os.environ.get('YATD_BOARD')
    if out:Path(out).mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,src in [('pl',390,844,'index'),('en',568,320,'demo'),('pl',320,568,'index'),('en',844,390,'index')]:
            page=Path(work)/'preview.html'
            page.write_text((ROOT/(src+'.html')).read_text().replace(HOOK,CHECK+HOOK))
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,reduced_motion='reduce')
            errors=[]
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            p.route('https://**',lambda route:route.abort())
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.set_default_timeout(6000)
            p.goto(page.as_uri())
            def shot(stage):
                if out:p.screenshot(path=str(Path(out)/f'{stage}-{lang}-{w}.png'))
            print(p.evaluate('checkSwaps()'),flush=True)
            p.tap('#yd-start');local_welcome(p, tap=True)
            if p.locator('#yd-skip-intro').count():p.tap('#yd-skip-intro')
            p.evaluate('withProgress()')
            p.tap('#yd-contracts')
            shot('new-day')
            def board():return p.evaluate('getBoard()')
            initial=board()
            p.locator('.of-swap').first.tap()
            assert initial['daily']!=board()['daily'] and initial['weekly']==board()['weekly']
            p.tap('#of-weekly')
            shot('new-week')
            reveal(p,'.of-swap')
            p.locator('.of-swap').first.tap()
            p.tap('#of-cancel-refresh')
            assert board()['weekly']==initial['weekly']
            p.tap('#of-refresh')
            shot('confirm')
            # Two equal buttons side by side, apart and in the middle of the window.
            assert p.evaluate("""()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),
                a=box('#of-accept-refresh'),b=box('#of-cancel-refresh'),n=box('.of-refresh-note');
                return Math.abs(a.width-b.width)<1&&Math.abs(a.height-b.height)<1&&Math.abs(a.top-b.top)<1&&b.left-a.right>=6&&
                  Math.abs(a.left+b.right-n.left-n.right)<=2&&a.left>=n.left&&b.right<=n.right}""")
            assert p.locator('#of-accept-refresh').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
            p.tap('#of-accept-refresh')
            fresh=board()
            assert fresh['weekly']['period']!=initial['weekly']['period'] and fresh['quests']==initial['quests']
            p.tap('#of-quests')
            shot('new-career')
            group(p,'torment')
            shot('torment')
            p.locator('.of-career-bar select').first.select_option('ruby')
            shot('rubies')
            assert not errors,errors[:2]
            p.close()
        browser.close()
if __name__=='__main__':test()
