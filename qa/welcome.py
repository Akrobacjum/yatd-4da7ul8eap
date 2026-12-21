"""Test the notice, nickname, reporting preference and keyboard in all three builds."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=os.environ.get('YATD_NOTICES')
URL='https://akrobacjum.github.io/yatd-4da7ul8eap/'
def test():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,build in [('pl',390,844,'web'),('pl',844,390,'web'),('en',568,320,'web'),('pl',320,568,'web'),
                               ('pl',1366,768,'web'),('en',812,375,'index'),('pl',360,640,'index'),('en',1280,720,'web'),
                               ('pl',320,568,'demo')]:
            web=build=='web'
            key='yatd-notice-v1'+('-demo' if build=='demo' else '')
            other='yatd-notice-v1'+('' if build=='demo' else '-demo')
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<1000,
                                service_workers='block',reduced_motion='reduce')
            p.set_default_timeout(6000)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            def capture(route):
                if route.request.url==URL:return route.fulfill(path=ROOT/(build+'.html'),content_type='text/html; charset=utf-8')
                if route.request.method=='POST' or route.request.url.endswith('web_config.json'):errors.append('Unexpected upload')
                route.fulfill(status=204)
            p.route('**/*',capture)
            def shot(stage):
                if OUT:
                    Path(OUT).mkdir(exist_ok=True,parents=True)
                    p.screenshot(path=str(Path(OUT)/f'{stage}-{lang}-{w}-{build}.png'))
            p.goto(URL)
            p.wait_for_selector('#yd-start:enabled')
            p.wait_for_timeout(200)
            shot('title')
            assert p.evaluate("""()=>{const c=document.querySelector('.yd-scene canvas');
                return c.width===528 && c.height===297 && c.getContext('2d').getImageData(240,130,1,1).data[3]===255}""")
            p.evaluate("key=>localStorage.setItem(key,'1.35.6')",other)
            p.tap('#yd-start')
            p.wait_for_selector('#yd-welcome-go')
            p.wait_for_function("""()=>{const c=document.querySelector('.yd-welcome canvas');
                return c.getContext('2d').getImageData(143,43,1,1).data[3]>0}""")
            shot('welcome')
            assert not p.locator('#yd-intro').count()
            sizes=p.evaluate("""()=>{const c=document.querySelector('.yd-welcome'),b=document.querySelector('#yd-welcome-go').getBoundingClientRect();
                return [c.scrollWidth-c.clientWidth,c.scrollHeight-c.clientHeight, b.bottom-innerHeight]}""")
            print(lang,w,h,build,sizes,errors,flush=True)
            assert max(sizes)<=1 and not errors
            assert ('Dziękuję' if lang=='pl' else 'Thanks') in p.locator('.welcome-prompt').inner_text()
            cloud=p.locator('#yd-welcome-cloud')
            if build=='demo':assert not cloud.count()
            else:
                assert cloud.is_visible() and cloud.get_attribute('aria-haspopup')=='dialog'
                assert cloud.inner_text()==('Zapis w chmurze' if lang=='pl' else 'Cloud save')
            nick=p.get_by_label('Twój nick' if lang=='pl' else 'Nickname')
            assert nick.get_attribute('id')=='yd-welcome-nick'
            assert nick.get_attribute('placeholder')=='Overlord'
            value='Łotrzyk 7' if lang=='pl' else 'Night Owl'
            nick.tap()
            if w<=568:
                # Simulate WebView shrinking its layout while the IME is open.
                p.set_viewport_size(dict(width=w,height=h//2))
                p.wait_for_function("""()=>{const n=document.activeElement,r=n.getBoundingClientRect();
                    return n.id==='yd-welcome-nick' && r.top>=0 && r.bottom<=innerHeight}""")
            nick.fill('Ż' * 15 + '🐉!')
            assert nick.input_value()=='Ż' * 15 + '🐉'
            nick.fill('Żaba#0078')
            assert nick.input_value()=='Żaba'
            assert '#' in p.inner_text('#yd-welcome-guide')
            nick.fill(value)
            assert '#' not in p.inner_text('#yd-welcome-guide')
            nick.press('Enter')
            assert p.locator('#yd-welcome-go').is_visible()
            if w<=568:p.set_viewport_size(dict(width=w,height=h))
            switch=p.locator('#yd-welcome-share')
            if web:
                assert switch.get_attribute('aria-checked')=='true'
                switch.tap()
                assert switch.get_attribute('aria-checked')=='false'
                assert p.evaluate("localStorage.getItem('yatd-share-test-1')")=='off'
            else:assert not switch.count()
            p.tap('#yd-welcome-go')
            p.tap('#yd-skip-intro')
            assert p.evaluate("key=>localStorage.getItem(key)",key)=='1.35.6'
            assert p.locator('#yd-profile .profile-name').text_content()==value
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go').count()
            assert p.locator('#yd-profile .profile-name').text_content()==value
            p.evaluate("key=>localStorage.setItem(key,'1.35.5')",key)
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-welcome-go')
            assert nick.input_value()==value
            if web:assert switch.get_attribute('aria-checked')=='false'
            p.evaluate('window.yatdBack()')
            p.wait_for_selector('#yd-contracts')
            assert not errors,errors
            p.close()
        browser.close()
if __name__=='__main__':test()
