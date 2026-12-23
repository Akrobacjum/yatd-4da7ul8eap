"""Test the notice, nickname, reporting preference and keyboard and per-release notes in each built variant."""
import os, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=os.environ.get('YATD_NOTICES')
URL='https://akrobacjum.github.io/yatd-4da7ul8eap/'
import local_play  # opens fresh profiles at the first return to the office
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

def check_notes(p,groups):
    """The list is one scrollable column under a fixed heading and button."""
    initial=geometry(p)
    assert p.locator('.yd-news-list').count()==p.locator('.yd-news-series').count()==groups
    assert p.evaluate("""()=>{
        const c=document.querySelector('.yd-news'),b=document.querySelector('.yd-news-body');
        const fits=c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1&&b.scrollWidth<=b.clientWidth+1;
        const button=document.querySelector('#yd-news-go').getBoundingClientRect();
        b.scrollTop=b.scrollHeight;
        const last=[...b.querySelectorAll('li')].at(-1).getBoundingClientRect(),view=b.getBoundingClientRect();
        const reached=last.bottom<=view.bottom+1&&last.top>=view.top-1;
        b.scrollTop=0;
        return fits&&reached&&button.bottom<=innerHeight+1;
    }""")
    assert geometry(p)==initial
    return p.locator('.yd-news-list li').all_text_contents()

def check_changelog(p,build,lang):
    """The version number opens every release's notes, also on a first visit."""
    before=p.evaluate("JSON.stringify(localStorage)")
    for close in ('button','back','key'):
        p.locator('#yd-version').tap()
        p.wait_for_selector('#yd-changes[open]')
        assert p.inner_text('#yd-changes-title')==('Lista zmian' if lang=='pl' else 'Changelog')
        if close=='button':
            names=p.locator('#yd-changes .yd-news-series').all_text_contents()
            assert names[0]=='Beta 0.36.1' and names[-1]=='Alpha 0.28.0' and len(set(names))==len(names)>=20,names
            assert {'Beta 0.36.0','Beta 0.35.12','Beta 0.35.0','Beta 0.31.0'}<=set(names),names
            assert not re.search('dawniej|formerly|was ',p.inner_text('#yd-changes'))
            assert p.evaluate("""()=>{const c=document.querySelector('#yd-changes .yd-news'),b=c.querySelector('.yd-news-body');
                b.scrollTop=b.scrollHeight;
                const last=[...b.querySelectorAll('li')].at(-1).getBoundingClientRect(),r=c.getBoundingClientRect();
                return c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1&&b.scrollWidth<=b.clientWidth+1&&
                  last.bottom<=b.getBoundingClientRect().bottom+1&&r.top>=0&&r.bottom<=innerHeight}""")
            p.tap('#yd-changes-close')
        elif close=='back':assert p.evaluate('window.yatdBack()')
        else:p.keyboard.press('Escape')
        p.wait_for_selector('#yd-changes',state='detached')
        assert p.locator('#yd-start').is_visible()
    assert p.evaluate("JSON.stringify(localStorage)")==before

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
            assert '0.36.1' in p.inner_text('.yd-version')
            check_changelog(p,build,lang)
            assert p.evaluate("""()=>{const c=document.querySelector('.yd-scene canvas');
                return c.width===528 && c.height===297 && c.getContext('2d').getImageData(240,130,1,1).data[3]===255}""")
            p.evaluate("key=>localStorage.setItem(key,'1.36.0')",other)
            p.evaluate("key=>localStorage.setItem(key,'1.36.0')",other.replace('notice','news'))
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
            # Nothing is "new" to a first-time player, so the office tour comes next.
            p.wait_for_selector('#yd-skip-intro')
            assert not p.locator('#yd-news-go').count()
            p.tap('#yd-skip-intro')
            assert p.evaluate("key=>localStorage.getItem(key)",key)=='0.36.1'
            assert p.evaluate("key=>localStorage.getItem(key)",news)=='0.36.1'
            digits=p.evaluate("key=>localStorage.getItem(key)",suffix)
            assert digits and re.fullmatch(r'#[0-9]{4}',digits)
            tag=value+digits
            assert p.locator('#yd-profile .profile-name').text_content()==tag
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go,#yd-news-go').count()
            assert p.locator('#yd-profile .profile-name').text_content()==tag
            # The list covers what is new since the last played version. Without a
            # record of it (or with a broken one) it covers everything since 0.28.
            sizes=[]
            history=(('1.28.0',5),('1.33.0',3),('1.35.8',2),('1.35.12',1),(None,5),('v12',5))
            if (w,h) not in ((390,844),(568,320)):history=history[3:5]   # the shortest and the longest list
            for old,groups in history:
                p.evaluate("([key,news,old])=>[key,news].forEach(k=>old?localStorage.setItem(k,old):localStorage.removeItem(k))",[key,news,old])
                p.reload();p.tap('#yd-start')
                if old is None:   # the marker of the welcome form is gone too
                    p.locator('#yd-welcome-go,#yd-news-go').first.wait_for()
                    if p.locator('#yd-welcome-go').count():
                        p.locator('#yd-welcome-local,#yd-welcome-go').locator('visible=true').last.tap()
                p.wait_for_selector('#yd-news-go')
                assert not p.locator('#yd-welcome-go,#yd-intro,#yd-news-cloud').count()
                assert p.inner_text('#yd-news-title')==('Co nowego?' if lang=='pl' else 'What’s new?')
                version=p.text_content('.yd-news-version')
                assert version.endswith('Beta 0.36.1') and version.startswith('Alpha 0.28.0 →' if old in (None,'v12') else 'Beta 0.' if old!='1.28.0' else 'Alpha 0.28.0 →'),version
                shown=check_notes(p,groups)
                sizes.append(len(shown))
                assert ('Pierścienie' if lang=='pl' else 'Rings') in shown[0] and any('Gloomheart' in n for n in shown)
                assert p.locator('.yd-news-list svg').count()==len(shown)
                friends='Znajomi' if lang=='pl' else 'Friends'
                assert any(friends in n for n in shown)==(build!='demo' and groups>1)
                shot('news-'+str(old))
                print('News',lang,w,h,build,old,len(shown),errors,flush=True)
                p.tap('#yd-news-go');p.wait_for_selector('#yd-contracts')
                assert p.locator('#yd-profile .profile-name').text_content()==tag
                assert p.evaluate("key=>localStorage.getItem(key)",news)=='0.36.1'
            newest={'web':37,'android':37,'index':36,'demo':35}[build]
            # Loading a cloud save on a new installation leaves only this marker.
            p.evaluate("([key,news])=>{localStorage.setItem(key,'0.36.1');localStorage.removeItem(news)}",[key,news])
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-news-go')
            assert p.text_content('.yd-news-version')=='Alpha 0.28.0 → Beta 0.36.1' and len(check_notes(p,5))==max(sizes)
            shot('news-loaded')
            p.tap('#yd-news-go');p.wait_for_selector('#yd-contracts')
            # A patch shows only its own notes.
            p.evaluate("([key,news])=>[key,news].forEach(k=>localStorage.setItem(k,'0.36.0'))",[key,news])
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-news-go')
            assert p.text_content('.yd-news-version')=='Beta 0.36.0 → Beta 0.36.1' and len(check_notes(p,1))==8
            shot('news-patch')
            p.tap('#yd-news-go');p.wait_for_selector('#yd-contracts')
            # 1.36.0 was the first build of Beta 0.36.0 and held only a part of it.
            # Its players see the notes of the whole release, once.
            p.evaluate("([key,news])=>[key,news].forEach(k=>localStorage.setItem(k,'1.36.0'))",[key,news])
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-news-go')
            assert p.text_content('.yd-news-version')=='Beta 0.36.1' and len(check_notes(p,1))==newest
            p.tap('#yd-news-go');p.wait_for_selector('#yd-contracts')
            p.reload();p.tap('#yd-start');p.wait_for_selector('#yd-contracts')
            assert not p.locator('#yd-welcome-go,#yd-news-go').count()
            assert min(sizes)==newest,sizes
            if len(sizes)==6:assert sizes[0]>sizes[1]>sizes[2]>sizes[3]==newest and sizes[4]==sizes[5]==sizes[0]+1,sizes
            else:assert sizes[0]==newest<sizes[1],sizes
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
