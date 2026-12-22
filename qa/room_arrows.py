"""Every direction must agree with the rendered map, even at turns and branches."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang,w,h in [('pl',360,780),('en',568,320),('pl',320,568),('pl',1280,720),('en',390,844),('pl',568,320)]:
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=w<1000,
                has_touch=True,reduced_motion='reduce',offline=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.set_default_timeout(10000)
            p.goto((ROOT/'index.html').as_uri())
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            for key in ('yd-news-go','yd-skip-intro','of-den'):
                p.tap('#'+key)
            p.wait_for_selector('#of-next')
            if os.environ.get('YATD_ARROW_SHOTS'):
                p.locator('.of-pager').screenshot(path=str(Path(os.environ['YATD_ARROW_SHOTS'])/f'rooms-{lang}-{w}.png'))
            p.tap('#of-next .of-walk-name')
            assert p.locator('.of-frame').get_attribute('data-room')=='den-1'
            p.tap('#of-prev')
            assert p.locator('.of-frame').get_attribute('data-room')=='den'
            p.tap('#of-prev')
            assert p.locator('#yd-setup').is_visible()
            # Exercise the actual buttons instead of trusting room IDs or array order.
            stats=p.evaluate("""()=>{
              const frame=document.querySelector('.of-frame');
              const assert=(cond,...msg)=>{if(!cond)throw Error(msg.join(' '))};
              const rect=e=>e.getBoundingClientRect(),center=r=>(r.left+r.right)/2;
              const rooms=Object.fromEntries([...frame.querySelectorAll('.of-interior')].map(e=>[e.dataset.room,e]));
              let count=0;
              for(const [id,room] of Object.entries(rooms)){
                document.getElementById('of-'+id).click();
                const pager=frame.querySelector('.of-pager'),pivot=center(rect(pager));
                const panel=rect(frame.querySelector('.of-panel'));
                const targets=[...pager.querySelectorAll('button')].map(b=>b.dataset.target);
                assert(targets.length===frame.querySelectorAll('.of-gate').length,id,'doors');
                for(const target of targets){
                  const b=frame.querySelector('[data-target="'+target+'"]'),r=rect(b);
                  const text=b.querySelector('.of-walk-name'),icon=b.querySelector('svg'),t=rect(text),a=rect(icon);
                  const left=center(rect(rooms[target]))<center(rect(room));
                  assert(left=== (center(r)<pivot),id,target,'wrong column');
                  assert(left? a.right<=t.left+.2:a.left>=t.right-.2,id,target,'icon position');
                  assert(a.width>=12&&a.height>=12&&(getComputedStyle(icon).transform!=='none')===!left,id,target,'arrow');
                  assert(text.scrollWidth<=text.clientWidth+1&&b.scrollHeight<=b.clientHeight+1&&
                    r.top>=panel.top-.5&&r.bottom<=panel.bottom+.5&&r.left>=0&&r.right<=innerWidth+.5,id,target,'overflow',r.top,panel.top);
                  assert(b.getAttribute('aria-label')?.includes(text.textContent),id,target,'label');
                  b.click();assert(frame.dataset.room===target,id,target,'click');count++;
                  const back=frame.querySelector('[data-target="'+id+'"]');
                  assert(back,id,target,'no return');back.click();
                  assert(frame.dataset.room===id,id,'return');
                }
              }
              return [Object.keys(rooms).length,count];
            }""")
            assert stats==[25,60] and not errors,(stats,errors[:1])
            print('PASS',lang,w,h,stats,flush=True)
            p.close()
        browser.close()
if __name__=='__main__':main()
