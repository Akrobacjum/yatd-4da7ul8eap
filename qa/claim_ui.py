"""Contract board, simultaneous payouts, pending rewards and reduced motion."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
from contract_pages import all_cards

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.claimFixture=()=>{
  const p=ydReadProfile();
  p.runs=1;p.coins=128;p.earnedRubies=7;p.bonusDay=0;
  ydRotateBoards(p);
  for(const kind of ['daily','weekly'])for(const q of p[kind].slots)
    {q.progress=ydSlotGoal(q,kind);if(kind==='weekly')q.runIds=['a','b','c','d']}
  p.pending=[{kind:'daily',day:p.daily.day-1,id:p.daily.slots[0].id},
    {kind:'weekly',day:p.weekly.day-7,id:'ruby'}];
  ydSaveProfile(p,false);ydOffice(document.querySelector('#card'));
  return ydStore().readyCount;
};
window.claimState=()=>{
  const s=ydStore();
  const bar=document.querySelector('.of-board-wallet');
  const shown=bar?['.of-cost','.of-gem'].map(key=>Number(bar.querySelector(key).textContent)):[];
  return {shown,actual:[s.coins,s.premium],ready:s.readyCount,flights:document.querySelectorAll('.of-reward-flight').length};
};
window.claimLayout=()=>{
  const rect=sel=>document.querySelector(sel).getBoundingClientRect();
  const bad=[];
  for(const e of document.querySelectorAll('.of-periods button,.of-board-wallet,.of-contracts .yd-bar,.of-scroll,.of-quest,.of-claim,#yd-back')){
    const r=e.getBoundingClientRect();
    if(e.scrollWidth>e.clientWidth+2||r.left<-.5||r.right>innerWidth+.5)bad.push([e.className,e.scrollWidth,e.clientWidth,r.right]);
  }
  const wallet=rect('.of-board-wallet'),list=rect('.of-scroll'),back=rect('#yd-back');
  if(wallet.top<0||wallet.bottom>=list.top||list.height<64||back.bottom>innerHeight+1)bad.push([wallet,list,back]);
  return bad;
};
"""

def check():
    shots=os.environ.get('CLAIM_SHOTS')
    if shots:Path(shots).mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        page=Path(work)/'contract-board.html'
        page.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,INSPECT+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,motion in [('pl',390,844,True),('en',568,320,False),('pl',320,568,False),('en',844,390,True)]:
            p=b.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,
                         reduced_motion='no-preference' if motion else 'reduce')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**',lambda route:route.abort())
            p.set_default_timeout(10000)
            p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined")
            p.goto(page.as_uri())
            p.evaluate('document.fonts.ready')
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            p.tap('#yd-news-go')
            if p.locator('#yd-skip-intro').count():p.tap('#yd-skip-intro')
            count=p.evaluate('claimFixture()')
            def shot(stage):
                if shots:p.screenshot(path=str(Path(shots)/f'{stage}-{lang}-{w}.png'))
            def state():return p.evaluate('claimState()')
            def fit():
                issues=p.evaluate('claimLayout()')
                assert not issues,(lang,w,issues)
            assert int(p.locator('#yd-contracts').get_attribute('data-claims'))==count
            shot('office')
            p.tap('#yd-contracts')
            p.wait_for_timeout(240)
            shot('daily')
            fit()
            assert p.locator('#of-daily').get_attribute('data-claims')=='4'
            assert len(all_cards(p,'.of-claim'))==4
            assert p.locator('.of-ready .of-actions').count()==0
            before=state()
            assert p.locator('.of-board-wallet>.of-gem:first-child+.of-cost').count()==1
            assert before['shown']==before['actual']
            # A double click on the same reward must only pay once.
            first=p.evaluate("""()=>{const b=document.querySelector('.of-claim');b.click();b.click();return claimState()}""")
            assert first['actual'][0]>before['actual'][0] and first['ready']==count-1
            assert first['flights']==int(motion)
            assert first['shown']==(before['actual'] if motion else first['actual'])
            p.tap('#of-weekly')
            shot('weekly')
            fit()
            assert p.locator('#of-weekly').get_attribute('data-claims')=='5'
            assert len(all_cards(p,'.of-claim'))==5
            mid=p.evaluate("""()=>{const b=document.querySelector('.vault-week .of-claim');b.click();b.click();
                const selector='.of-claim:not([disabled]):not([data-task=ruby])',next=document.querySelector('#of-page-next');
                for(let i=0;i<5&&!document.querySelector(selector)&&!next.disabled;i++)next.click();
                document.querySelector(selector).click();return claimState()}""")
            if motion:
                assert mid['flights']>=2 and mid['shown'][1]==before['actual'][1]
                p.wait_for_timeout(210);shot('flight')
            assert mid['actual'][1]==before['actual'][1]+1 and mid['ready']==count-3
            p.locator('.of-reward-flight').first.wait_for(state='detached')
            assert state()['shown']==mid['actual']
            shot('received')
            p.tap('#of-quests')
            fit()
            p.locator('.of-career-bar select').last.select_option('ready')
            assert p.locator('[data-task=first]').count()==1
            p.tap('[data-task=first]')
            p.tap('#yd-back')
            assert int(p.locator('#yd-contracts').get_attribute('data-claims'))==count-4
            assert state()['actual']==[mid['actual'][0]+3,mid['actual'][1]]
            p.reload();assert state()['ready']==count-4
            assert not errors,errors
            print('PASS',lang,w,h,'motion' if motion else 'reduced',flush=True)
            p.close()
        b.close()

if __name__=='__main__':check()
