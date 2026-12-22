"""Global collection, stale buttons, rollback and single-tap compatibility."""
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome
from contract_pages import all_cards,group

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.allRewardsFixture=()=>{
  const p=ydReadProfile();
  ydRotateBoards(p);
  Object.assign(p,{coins:128,earnedRubies:7,runs:1,wins:1,waves:10,bestWave:10,xp:367500,
    claimed:['first'],tormentProgress:10,fled:5,bonusDay:0});
  for(const q of YD_CAREER)p.career[q.id]=q.goal;
  for(const kind of ['daily','weekly'])for(const slot of p[kind].slots){
    slot.progress=ydSlotGoal(slot,kind);
    if(kind==='weekly')slot.runIds=Array.from({length:ydMinRuns(slot)},(_,i)=>'run-'+i);
  }
  // Old rounds and days can repeat the same ID. One new job is unfinished.
  p.daily.round=2;
  p.daily.slots[2].progress=0;
  p.pending=[0,1].map(round=>({kind:'daily',day:p.daily.day,round,id:p.daily.slots[0].id}));
  p.pending.push({kind:'weekly',day:p.weekly.day-7,id:'ruby',round:0});
  ydSaveProfile(p,false);
  ydProfiles.clear();
  const s=ydStore(),rows=s.quests.concat(s.daily.quests,s.weekly.quests,s.pending).filter(q=>q.ready);
  ydOffice(document.getElementById('card'));
  return {count:rows.length+1,coins:rows.reduce((n,q)=>n+q.reward,0),
    rubies:rows.filter(q=>q.ruby).length+1,career:s.quests.length};
};
window.batchLayout=()=>{
  const button=document.querySelector('#of-claim-all'),r=button.getBoundingClientRect();
  const broken=[];
  for(const e of [button,...document.querySelectorAll('.of-board-wallet,.of-periods,.of-panel,.of-scroll,#yd-back')]){
    const b=e.getBoundingClientRect();
    if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1&&!e.matches('.of-scroll:not(.of-board)')||b.left<-.5||b.right>innerWidth+.5||b.top<0||b.bottom>innerHeight+1||
      e!==button && r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)broken.push(e.id||e.className);
  }
  if(r.height<38||document.querySelector('.of-scroll').clientHeight<65||button.scrollHeight>button.clientHeight+1)
    broken.push('tappable area');
  return broken;
};
window.batchFailure=()=>{
  const p=ydReadProfile(),key=ydOfficeKey(false);
  const old=localStorage.getItem(key),memory=JSON.stringify(p),save=Storage.prototype.setItem;
  try{
    Storage.prototype.setItem=()=>{throw Error('quota')};
    document.querySelector('#of-claim-all').click();
    return localStorage.getItem(key)===old && memory===JSON.stringify(p) &&
      !!document.querySelector('.of-warning') && !document.querySelector('.of-reward-orb');
  }finally{Storage.prototype.setItem=save}
};
// The data model is [crowns,rubies], independent of the order in the HUD.
window.batchWallet=()=>['.of-cost','.of-gem'].map(
  selector=>Number(document.querySelector('.of-board-wallet>'+selector).textContent));
window.batchClick=(individual)=>{
  const key=ydOfficeKey(false),save=Storage.prototype.setItem;
  const b=document.querySelector('#of-claim-all'),single=document.querySelector('.of-claim');
  let writes=0;
  try{
    Storage.prototype.setItem=function(k,v){if(k===key)writes++;return save.call(this,k,v)};
    if(individual)single.click();
    b.click();b.click();single?.click();
    return {writes,orbs:document.querySelectorAll('.of-reward-orb').length,
      visible:batchWallet()};
  }finally{Storage.prototype.setItem=save}
};
window.batchResult=()=>{
  const s=ydStore(),p=ydReadProfile();
  return {balance:[s.coins,s.premium],ready:s.readyCount,paid:new Set(p.claimed).size,
    unique:p.claimed.length===new Set(p.claimed).size,pending:s.pending.length,
    weekly:s.weekly.quests.every(q=>q.done)&&s.bonusClaimed,
    left:s.daily.quests.filter(q=>!q.done).length,replay:ydClaimAll().ok};
};
window.checkRollover=()=>{
  allRewardsFixture();
  const before=ydStore(),p=ydReadProfile(),now=Date.now;
  const amount=ydReportRewards(before);
  try{
    Date.now=()=>before.weekly.resetAt+1;
    const r=ydClaimAll();
    const after=ydStore();
    return r.ok && r.coins===amount.amount && r.rubies===amount.rubies && !after.readyCount &&
      !after.pending.length && p.bonusDay!==p.weekly.day && !after.bonusClaimed && !ydClaimAll().ok;
  }finally{Date.now=now}
};
"""

def check():
    shots=os.environ.get('CLAIM_SHOTS')
    if shots:Path(shots).mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        page=Path(work)/'all-rewards.html'
        page.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,INSPECT+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,motion,tab in [('pl',390,844,True,'quests'),('en',568,320,False,'daily'),
                                    ('pl',320,568,False,'weekly'),('pl',568,320,True,'quests'),
                                    ('en',1280,720,True,'daily')]:
            p=b.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=w<960,has_touch=True,
                         reduced_motion='no-preference' if motion else 'reduce',offline=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.set_default_timeout(12000)
            p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined")
            p.goto(page.as_uri())
            p.evaluate('document.fonts.ready')
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            for key in ['yd-skip-intro']:p.tap('#'+key)
            total=p.evaluate('allRewardsFixture()')
            assert total['count']>450 and total['rubies']>2,total
            expected=[total['coins']+128,total['rubies']+7]
            p.tap('#yd-contracts')
            p.tap('#of-'+tab)
            if tab=='quests':
                group(p,'account')
                p.locator('.of-career-bar select').first.select_option('ruby')
                assert len(all_cards(p,'.of-claim'))==5
            p.wait_for_timeout(240)
            button=p.locator('#of-claim-all')
            def inspect(stage):
                issues=p.evaluate('batchLayout()')
                assert not issues,(lang,w,stage,issues)
                if shots:p.screenshot(path=str(Path(shots)/f'{stage}-{lang}-{w}.png'))
            inspect('before-all')
            assert p.locator('.of-board-wallet>.of-gem:first-child+.of-cost').count()==1
            assert p.evaluate('batchWallet()')==[128,7]
            assert str(total['count']) in button.inner_text()
            assert button.locator('.of-cost').text_content()=='+'+str(total['coins'])
            assert button.locator('.of-gem').text_content()=='+'+str(total['rubies'])
            if w==390:
                assert p.evaluate('batchFailure()')
                p.tap('#of-cancel-refresh')
            individual=w==1280
            clicked=p.evaluate('batchClick',individual)
            assert clicked['writes']==1+2*int(individual),clicked  # an earlier-rewards row pays two at once
            assert clicked['orbs']==((7 if individual else 4) if motion else 0),clicked
            assert clicked['visible']==([128,7] if motion else expected)
            assert button.is_disabled()
            # The covered office keeps its previous badge until Back, checked below.
            assert not p.locator('.of-contracts [data-claims],.of-claim').count()
            if motion:
                p.wait_for_timeout(180)
                inspect('in-flight')
            if w==568 and motion:
                p.tap('#yd-back')
                assert not p.locator('#yd-contracts[data-claims]').count()
            else:
                p.locator('.of-reward-flight').first.wait_for(state='detached')
                if motion:p.wait_for_timeout(380)  # wallet pulse
                inspect('after-all')
                assert p.evaluate('batchWallet()')==expected
            p.reload()
            result=p.evaluate('batchResult()')
            assert result==dict(balance=expected,ready=0,paid=total['career'],unique=True,pending=0,
                                weekly=True,left=1,replay=False),result
            if w==390:assert p.evaluate('checkRollover()')
            assert not errors,errors[:2]
            print('PASS',lang,w,h,tab,total,clicked,flush=True)
            p.close()
        b.close()

if __name__=='__main__':check()
