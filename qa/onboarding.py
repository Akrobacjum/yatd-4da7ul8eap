"""First visit, interactive tour, skip, replay, and existing progress."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
TARGETS=['of-den','of-item-goblin','of-eat','yd-back','of-research','yd-back','of-map','yd-contracts','yd-back','of-study','yd-setup']
GEOMETRY="""id=>{
 const box=s=>document.querySelector(s).getBoundingClientRect();
 const r=box('#'+id), d=box('.yd-tour-note'), b=box('#yd-skip-intro');
 const overlap=r.x<d.right&&r.right>d.x&&r.y<d.bottom&&r.bottom>d.y;
 const fits=d.left>=0&&d.right<=innerWidth+1&&d.top>=0&&d.bottom<=innerHeight+1;
 const visible=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.id==='yd-skip-intro';
 return [!overlap,fits,visible,r.width>0,r.height>0];
}"""
def main():
 with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'index.html'
    path.write_bytes((ROOT/'index.html').read_bytes())
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    for lang,w,h in [('pl-PL',390,844),('en-US',568,320),('pl-PL',320,568),('en-US',844,390),('pl-PL',1280,768)]:
        errors=[]
        page=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<960)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(6000)
        page.goto(path.as_uri())
        page.tap('#yd-start')
        assert not page.locator('#yd-intro').count()
        page.tap('#yd-welcome-go')
        for i,id in enumerate(TARGETS,1):
            page.wait_for_selector(f'#yd-intro[data-step="{i}"]')
            checks=page.evaluate(GEOMETRY,id)
            assert all(checks),(lang,w,i,checks)
            page.tap('#'+id if w==390 else '#yd-intro-next')
        assert page.locator('#yd-begin').is_visible() and not page.locator('#yd-intro').count()
        page.tap('#yd-begin')
        page.wait_for_function('!!window.__yatd.run?.tutorial')
        if w==390:
            page.evaluate('window.yatdSuspend()')
            page.reload();page.tap('#yd-start')
            assert not page.locator('#yd-welcome-go').count()
            page.tap('#of-study');assert page.locator('#start-continue').is_enabled() and not page.locator('#yd-intro').count()
            page.tap('#start-tut');page.tap('#yd-guide-dungeon')
            page.tap('#yd-begin');page.tap('#yd-cancel')
            page.tap('#of-study');assert page.locator('#start-continue').is_enabled()
        assert not errors,errors
        print('Tour + tutorial',lang,w,h,'OK',flush=True)
        page.close()
    for key in [None,'yatd-office-v1','yatd-preview-v3','yatd-coach','yatd-onb']:
        page=browser.new_page(locale='pl-PL')
        if key:page.add_init_script(f"localStorage.setItem('{key}','1')")
        page.goto(path.as_uri())
        page.click('#yd-start')
        assert not page.locator('#yd-intro').count()
        page.click('#yd-welcome-go')
        if key is None:
            page.click('#yd-skip-intro')
            page.reload();page.click('#yd-start')
        page.click('#of-study');assert page.locator('#yd-setup').is_visible() and not page.locator('#yd-intro').count()
        page.click('#start-tut')
        assert page.locator('#yd-guide-dungeon').is_visible()
        page.keyboard.press('Escape')
        assert not page.locator('#yd-intro').count()
        page.close()
    print('Skip, replay, back and returning players OK')
    browser.close()
if __name__=='__main__':main()
