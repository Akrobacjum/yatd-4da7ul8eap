"""Tap the room switches and check the visible pixel arrows at narrow widths."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang,w,h in [('pl',360,780),('en',568,320),('pl',320,568),('pl',1280,720),('en',390,844)]:
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=w<1000,
                has_touch=True,reduced_motion='reduce',offline=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.set_default_timeout(6000)
            p.goto((ROOT/'index.html').as_uri())
            p.tap('#yd-start')
            p.tap('#yd-welcome-go')
            if p.locator('#yd-skip-intro').is_visible():p.tap('#yd-skip-intro')
            p.tap('#of-den')
            p.wait_for_selector('#of-next')
            def inspect():
                rows=p.locator('.of-pager button.of-walk').evaluate_all("""buttons=>buttons.map(b=>{
                    const t=b.querySelector('.of-walk-name'),icon=b.querySelector('svg');
                    const r=b.getBoundingClientRect(),q=t.getBoundingClientRect(),a=icon?.getBoundingClientRect();
                    const prev=b.id==='of-prev',other=b.id!=='of-next'&&!prev;
                    return [b.id,t.textContent,!!(other || a?.width>=12 && a.height>=12 &&
                      (prev?a.right<=q.left+.1:a.left>=q.right-.1) &&
                      (getComputedStyle(icon).transform!=='none')===!prev &&
                      a.top>=r.top&&a.bottom<=r.bottom&&a.left>=r.left&&a.right<=r.right),
                      t.scrollWidth<=t.clientWidth+1&&t.scrollHeight<=t.clientHeight+1&&
                      b.scrollHeight<=b.clientHeight+1&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1,
                      b.getAttribute('aria-label')?.includes(t.textContent)]
                  })""")
                assert rows and all(all(x[2:]) for x in rows),(lang,w,rows)
                return {x[0]:x[1] for x in rows}
            names=inspect()
            assert names['of-prev']==('Gabinet' if lang=='pl' else 'Study'),names
            if os.environ.get('YATD_ARROW_SHOTS'):
                p.locator('.of-pager').screenshot(path=str(Path(os.environ['YATD_ARROW_SHOTS'])/f'rooms-{lang}-{w}.png'))
            p.tap('#of-next .of-walk-name')
            p.wait_for_function("name=>document.querySelector('.of-bar .of-title')?.textContent===name",arg=names['of-next'])
            inspect()
            p.tap('#of-prev')
            assert inspect()==names
            p.tap('#of-prev')
            assert p.locator('#yd-setup').is_visible()
            assert not errors,errors[:1]
            print(lang,w,h,names,flush=True)
            p.close()
        browser.close()
if __name__=='__main__':main()
