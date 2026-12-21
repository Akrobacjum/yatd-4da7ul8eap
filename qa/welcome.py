"""Fresh and returning visitors, version changes and the actual report preference."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=os.environ.get('YATD_NOTICES')
URL='https://akrobacjum.github.io/yatd-4da7ul8eap/'
def test():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,web in [('pl',390,844,True),('pl',844,390,True),('en',568,320,True),('pl',320,568,True),
                             ('pl',1366,768,True),('en',812,375,False),('pl',360,640,False),('en',1280,720,True)]:
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<1000,
                                service_workers='block',reduced_motion='reduce')
            p.set_default_timeout(6000)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            def capture(route):
                if route.request.url==URL:return route.fulfill(path=ROOT/('web.html' if web else 'index.html'),content_type='text/html; charset=utf-8')
                if route.request.method=='POST' or route.request.url.endswith('web_config.json'):errors.append('Unexpected upload')
                route.fulfill(status=204)
            p.route('**/*',capture)
            def shot(stage):
                if OUT:
                    Path(OUT).mkdir(exist_ok=True,parents=True)
                    p.screenshot(path=str(Path(OUT)/f'{stage}-{lang}-{w}.png'))
            p.goto(URL)
            p.wait_for_selector('#yd-start:enabled')
            p.wait_for_timeout(200)
            shot('title')
            assert p.evaluate("""()=>{const c=document.querySelector('.yd-scene canvas');
                return c.width===528 && c.height===297 && c.getContext('2d').getImageData(240,130,1,1).data[3]===255}""")
            p.tap('#yd-start')
            p.wait_for_selector('#yd-welcome-go')
            p.wait_for_function("""()=>{const c=document.querySelector('.yd-welcome canvas');
                return c.getContext('2d').getImageData(143,43,1,1).data[3]>0}""")
            shot('welcome')
            assert not p.locator('#yd-intro').count()
            sizes=p.evaluate("""()=>{const c=document.querySelector('.yd-welcome'),b=document.querySelector('#yd-welcome-go').getBoundingClientRect();
                return [c.scrollWidth-c.clientWidth,c.scrollHeight-c.clientHeight, b.bottom-innerHeight]}""")
            print(lang,w,h,web,sizes,errors,flush=True)
            assert max(sizes)<=1 and not errors
            switch=p.locator('#yd-welcome-share')
            if web:
                assert switch.get_attribute('aria-checked')=='true'
                switch.tap()
                assert switch.get_attribute('aria-checked')=='false'
                assert p.evaluate("localStorage.getItem('yatd-share-test-1')")=='off'
            else:assert not switch.count()
            p.tap('#yd-welcome-go')
            p.tap('#yd-skip-intro')
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go').count()
            p.evaluate("localStorage.setItem('yatd-notice-v1','older')")
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-welcome-go')
            if web:assert switch.get_attribute('aria-checked')=='false'
            p.evaluate('window.yatdBack()')
            p.wait_for_selector('#yd-contracts')
            assert not errors,errors
            p.close()
        browser.close()
if __name__=='__main__':test()
