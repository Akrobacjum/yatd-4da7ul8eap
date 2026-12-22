"""Test the notice, nickname, reporting preference and keyboard and per-release notes in each built variant."""
import os, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=os.environ.get('YATD_NOTICES')
URL='https://akrobacjum.github.io/yatd-4da7ul8eap/'
ANDROID_URL='https://appassets.androidplatform.net/index.html'
def geometry(p):
    # Test the frame, the active field and each action row. Both tabs use the
    # same slots. The active button count inside the final row can differ.
    return p.evaluate("""()=>['.yd-welcome','.welcome-modes','.welcome-nick:not([hidden])',
       '.welcome-actions:not([hidden])','.welcome-report','#yd-welcome-share',
       '.yd-news-body','#yd-news-go'].map(selector=>{
          const el=document.querySelector(selector);
          if(!el)return null;
          const {x,y,width,height}=el.getBoundingClientRect();
          return [x,y,width,height];
       })""")

def check_notes(p,notes):
    initial=geometry(p)
    read=[]
    while True:
        assert geometry(p)==initial
        assert p.evaluate("""()=>{
            const c=document.querySelector('.yd-news'),list=c.querySelector('ul');
            const r=list.getBoundingClientRect();
            const rows=[...list.querySelectorAll('li:not([hidden])')];
            return c.scrollWidth<=c.clientWidth+1 && c.scrollHeight<=c.clientHeight+1 &&
                list.scrollHeight<=list.clientHeight+1 && list.scrollWidth<=list.clientWidth+1 &&
                rows.length && rows.every(item=>{
                    const row=item.getBoundingClientRect();
                    return row.top>=r.top-1 && row.bottom<=r.bottom+1;
                }) && document.querySelector('#yd-news-go').getBoundingClientRect().bottom<=innerHeight+1;
        }""")
        read.extend(p.locator('.yd-news-list li:visible').all_text_contents())
        assert len(read)<=len(notes)
        if p.locator('#yd-news-next').is_disabled():break
        p.tap('#yd-news-next')
    assert read==notes
    while p.locator('#yd-news-prev').is_enabled():p.tap('#yd-news-prev')
    assert geometry(p)==initial

def test():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        cases=[('pl',390,844,'web'),('pl',844,390,'web'),('en',568,320,'web'),('pl',320,568,'web'),
                               ('pl',1366,768,'web'),('en',812,375,'index'),('pl',360,640,'index'),('en',1280,720,'web'),
                               ('pl',320,568,'demo')]
        if (ROOT/'android.html').exists():
            cases.extend([(lang,w,h,'android') for lang,w,h in (
                ('pl',320,568),('en',568,320),('pl',568,320),('pl',390,844),('pl',844,390),('en',1280,720))])
        for lang,w,h,build in cases:
            android=build=='android'
            url=ANDROID_URL if android else URL
            online=android or build=='web'
            key='yatd-notice-v1'+('-demo' if build=='demo' else '')
            news=key.replace('notice','news')
            suffix='yatd-player-suffix-v1'+('-demo' if build=='demo' else '')
            other='yatd-notice-v1'+('' if build=='demo' else '-demo')
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<1000,
                                service_workers='block',reduced_motion='reduce')
            p.set_default_timeout(6000)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            def capture(route):
                if route.request.url==url:return route.fulfill(path=ROOT/(build+'.html'),content_type='text/html; charset=utf-8')
                if route.request.method=='POST' or route.request.url.endswith('web_config.json'):errors.append('Unexpected upload')
                route.fulfill(status=204)
            p.route('**/*',capture)
            def shot(stage):
                if OUT:
                    Path(OUT).mkdir(exist_ok=True,parents=True)
                    p.screenshot(path=str(Path(OUT)/f'{stage}-{lang}-{w}-{build}.png'))
            p.goto(url)
            p.wait_for_selector('#yd-start:enabled')
            p.wait_for_timeout(200)
            shot('title')
            assert '1.35.12' in p.inner_text('.yd-version')
            assert p.evaluate("""()=>{const c=document.querySelector('.yd-scene canvas');
                return c.width===528 && c.height===297 && c.getContext('2d').getImageData(240,130,1,1).data[3]===255}""")
            p.evaluate("key=>localStorage.setItem(key,'1.35.12')",other)
            p.evaluate("key=>localStorage.setItem(key,'1.35.12')",other.replace('notice','news'))
            p.tap('#yd-start')
            p.wait_for_selector('#yd-welcome-go')
            p.wait_for_function("""()=>{const c=document.querySelector('.yd-welcome canvas');
                return c.getContext('2d').getImageData(143,43,1,1).data[3]>0}""")
            shot('welcome')
            initial=geometry(p)
            assert not p.locator('#yd-intro').count()
            sizes=p.evaluate("""()=>{const c=document.querySelector('.yd-welcome'),b=document.querySelector('#yd-welcome-go').getBoundingClientRect();
                return [c.scrollWidth-c.clientWidth,c.scrollHeight-c.clientHeight, b.bottom-innerHeight]}""")
            print(lang,w,h,build,sizes,errors,flush=True)
            assert max(sizes)<=1 and not errors
            assert ('Dziękuję' if lang=='pl' else 'Thanks') in p.locator('.welcome-prompt').inner_text()
            cloud=p.locator('#yd-welcome-cloud')
            if build=='demo':assert not cloud.count()
            else:
                assert cloud.is_visible() and cloud.get_attribute('aria-pressed')=='false'
                assert cloud.inner_text()==('Mam już zapis' if lang=='pl' else 'Load a save')
                cloud.tap()
                code=p.locator('#yd-welcome-tag')
                assert code.is_visible() and not p.locator('#yd-welcome-nick').is_visible()
                assert p.locator('#yd-welcome-load').is_visible()
                assert p.evaluate("""()=>{const c=document.querySelector('.yd-welcome');
                    return c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1}""")
                shot('restore')
                assert geometry(p)==initial
                code.fill('brak nr')
                p.tap('#yd-welcome-load')
                assert p.inner_text('#yd-welcome-error') and not errors
                assert geometry(p)==initial
                assert p.evaluate("window.yatdBack()")
                assert not code.is_visible()
                assert not p.evaluate("window.yatdBack()")
                assert p.evaluate("localStorage.getItem('yatd-cloud-choice-v1')") is None
            nick=p.get_by_label('Twój nick' if lang=='pl' else 'Nickname')
            assert nick.get_attribute('id')=='yd-welcome-nick'
            assert nick.get_attribute('placeholder')=='Overlord'
            value='Łotrzyk 7' if lang=='pl' else 'Night Owl'
            nick.tap()
            if w<=568:
                # Chrome can shrink only its visual viewport. The field must
                # remain visible with no change in the frame dimensions.
                assert p.evaluate("""()=>{
                    const box=document.querySelector('.yd-welcome'),v=visualViewport;
                    const size=box.getBoundingClientRect();
                    Object.defineProperty(v,'height',{configurable:true,value:innerHeight/2});
                    v.dispatchEvent(new Event('resize'));
                    const input=document.activeElement.getBoundingClientRect();
                    const current=box.getBoundingClientRect();
                    const ok=input.top>=0&&input.bottom<=v.height&&current.width===size.width&&current.height===size.height;
                    delete v.height;
                    v.dispatchEvent(new Event('resize'));
                    return ok;
                }""")
                assert geometry(p)==initial
                # Simulate WebView shrinking its layout while the IME is open.
                p.set_viewport_size(dict(width=w,height=h//2))
                p.wait_for_function("""()=>{const n=document.activeElement,r=n.getBoundingClientRect();
                    return n.id==='yd-welcome-nick' && r.top>=0 && r.bottom<=innerHeight}""")
            typed=geometry(p)
            nick.fill('Ż' * 15 + '🐉!')
            assert geometry(p)==typed
            assert nick.input_value()=='Ż' * 15 + '🐉'
            nick.fill('Żaba#0078')
            if build=='demo':
                assert nick.input_value()=='Żaba'
                assert '#' in p.inner_text('#yd-welcome-guide')
            else:
                assert code.is_visible() and code.input_value()=='Żaba#0078'
                assert not p.inner_text('#yd-welcome-error') and not errors
                p.tap('#yd-welcome-new')
                assert nick.is_visible()
            nick.fill(value)
            assert '#' not in p.inner_text('#yd-welcome-guide')
            nick.press('Enter')
            assert p.locator('#yd-welcome-go').is_visible()
            if w<=568:p.set_viewport_size(dict(width=w,height=h))
            assert geometry(p)==initial
            switch=p.locator('#yd-welcome-share')
            if online:
                assert switch.get_attribute('aria-checked')=='true'
                switch.tap()
                assert switch.get_attribute('aria-checked')=='false'
                assert geometry(p)==initial
                assert p.evaluate("localStorage.getItem('yatd-share-test-1')")=='off'
                if lang=='pl' and w==844:
                    # At this width the longer switch label used to wrap the
                    # report heading and move the entire panel by four pixels.
                    p.set_viewport_size(dict(width=645,height=372))
                    compact=geometry(p)
                    for _ in range(2):
                        switch.tap()
                        assert geometry(p)==compact
                    p.set_viewport_size(dict(width=w,height=h))
                    assert geometry(p)==initial
            else:assert not switch.count()
            p.tap('#yd-welcome-go' if build=='demo' else '#yd-welcome-local')
            assert not p.locator('#yd-news-cloud').count()
            p.wait_for_selector('#yd-news-go')
            shot('news')
            assert not p.locator('#yd-intro').count()
            assert p.inner_text('#yd-news-title')==('Co nowego?' if lang=='pl' else 'What’s new?')
            assert p.locator('.yd-news-list').count()==1
            notes=p.locator('.yd-news-list li').all_text_contents()
            check_notes(p,notes)
            friends=build!='demo'
            assert len(notes)==p.locator('.yd-news-list svg').count()==(7 if android else 6 if online else 5)+friends
            assert '1.35.8 + 1.35.9 + 1.35.10' in p.inner_text('.yd-news-version')
            assert (('Lista znajomych' if lang=='pl' else 'Friends list') in notes[0])==friends
            assert value+p.evaluate("key=>localStorage.getItem(key)",suffix) in notes[int(friends)]
            assert not any('Nie udostępniaj' in n or 'Keep your tag private' in n for n in notes)
            assert ('Odbierz wszystko' if lang=='pl' else 'Claim all') in notes[int(friends)+1]
            assert p.evaluate("key=>localStorage.getItem(key)",news) is None
            sizes=p.evaluate("""()=>{const c=document.querySelector('.yd-news'),b=document.querySelector('#yd-news-go').getBoundingClientRect();
                return [c.scrollWidth-c.clientWidth,c.scrollHeight-c.clientHeight, b.bottom-innerHeight]}""")
            print('News',lang,w,h,build,sizes,errors,flush=True)
            assert max(sizes)<=1 and not errors
            p.tap('#yd-news-go')
            p.tap('#yd-skip-intro')
            assert p.evaluate("key=>localStorage.getItem(key)",key)=='1.35.12'
            assert p.evaluate("key=>localStorage.getItem(key)",news)=='1.35.12'
            digits=p.evaluate("key=>localStorage.getItem(key)",suffix)
            assert digits and re.fullmatch(r'#[0-9]{4}',digits)
            tag=value+digits
            assert p.locator('#yd-profile .profile-name').text_content()==tag
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go,#yd-news-go').count()
            assert p.locator('#yd-profile .profile-name').text_content()==tag
            # A patch with the same notes must not interrupt existing profiles.
            p.evaluate("([key,news])=>[key,news].forEach(k=>localStorage.setItem(k,'1.35.10'))",[key,news])
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go,#yd-news-go').count()
            assert p.locator('#yd-profile .profile-name').text_content()==tag
            # Both previous releases lead to the same combined list once.
            for old in ('1.35.8','1.35.9'):
                p.evaluate("([key,news,old])=>[key,news].forEach(k=>localStorage.setItem(k,old))",[key,news,old])
                p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-news-go')
                assert not p.locator('#yd-welcome-go,#yd-intro').count()
                assert p.locator('.yd-news-list li').all_text_contents()==notes
                check_notes(p,notes)
                p.tap('#yd-news-go');p.wait_for_selector('#yd-contracts')
                assert p.locator('#yd-profile .profile-name').text_content()==tag
                assert p.evaluate("key=>localStorage.getItem(key)",news)=='1.35.12'
            # APKs earlier than 1.35.8 also require a one-time report notice.
            p.evaluate("([key,news])=>{localStorage.setItem(key,'1.35.7');localStorage.removeItem(news)}",[key,news])
            p.reload();p.tap('#yd-start')
            if android:
                p.wait_for_selector('#yd-welcome-go')
                assert nick.input_value()==value
                assert switch.get_attribute('aria-checked')=='false'
                p.tap('#yd-welcome-local')
            p.wait_for_selector('#yd-news-go')
            assert not p.locator('#yd-welcome-go').count()
            assert not p.locator('#yd-intro').count()
            if online:assert p.evaluate("localStorage.getItem('yatd-share-test-1')")=='off'
            p.evaluate('window.yatdBack()')
            p.wait_for_selector('#yd-contracts')
            assert p.locator('#yd-profile .profile-name').text_content()==tag
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go,#yd-news-go,#yd-intro').count()
            assert not errors,errors
            p.close()
        browser.close()
if __name__=='__main__':test()
