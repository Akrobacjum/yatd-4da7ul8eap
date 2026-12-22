"""Smoke-test the real APK payload in mobile Chromium. This doesn't run Android Java code."""
from pathlib import Path
import argparse, os
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from check_page import check_page, CONFIG, SYNC

ORIGIN = "https://appassets.androidplatform.net/index.html"
USER_AGENT = ("Mozilla/5.0 (Linux; Android 15; Pixel; wv) AppleWebKit/537.36 "
              "(KHTML, like Gecko) Version/4.0 Chrome/134.0.6998.35 Mobile Safari/537.36 YATD-Android/1")


def verify(apk):
    with ZipFile(apk) as z:
        assert z.testzip() is None
        dex = z.read('classes.dex')
        assert ORIGIN.encode() in dex and b'yatdSuspend' in dex and b'yatdBack' in dex
        html = z.read('assets/index.html')
        manifest = z.read('AndroidManifest.xml')
        demo = 'pl.akrobacjum.yatd.preview.demo'.encode('utf-16le') in manifest
        assert ('android.permission.INTERNET'.encode('utf-16le') in manifest) == (not demo)
        check_page(html, demo)
        if demo:
            assert 'assets/title-update.js' not in z.namelist()
        else:
            assert 'pl.akrobacjum.yatd.preview.qa1354'.encode('utf-16le') in manifest
            assert 'Gloomheart'.encode('utf-16le') in manifest
            assert b'title-update.js' in dex and b'ydNativeUpdate' in dex
            future = '1.36.1' if b"release:'1.36.0'" in html else '1.36.0'
            controls=z.read('assets/title-update.js')
            assert b'window.ydNativeUpdate' in controls and b'</script' not in controls.lower()
            policy=html.index(b'<meta http-equiv="Content-Security-Policy"')
            end=html.index(b'>',policy)+1
            assert end<4096 and end<html.index(b'<script>')
            html=html[:end]+b'<script>\n'+controls+b'\n</script>'+html[end:]
            assert SYNC.encode() in dex and CONFIG.encode() in dex
            base = CONFIG.rsplit('/',1)[0].encode() + b'/mobile/'
            assert base+b'update.txt' in dex and base+b'game.dat' in dex
            assert b'setInstanceFollowRedirects' in dex and b'SHA256withRSA' in dex
            assert b'setAcceptCookie' in dex and b'setAcceptThirdPartyCookies' in dex
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h in [('pl-PL',360,690),('en-US',412,853),('pl-PL',1024,690)]:
            issues = []
            context = browser.new_context(viewport={'width': w,'height': h},locale=lang,
                has_touch=True, is_mobile=True,offline=True,user_agent=USER_AGENT,service_workers='block')
            def route(r):
                if r.request.url == ORIGIN:
                    r.fulfill(body=html,content_type='text/html; charset=utf-8')
                else:
                    issues.append(r.request.url)
                    r.abort()
            context.route('**/*',route)
            # A new player starts in the dungeon. Continue from the first return to the office.
            context.add_init_script("try{localStorage.getItem('yatd-office-tour-v1')||localStorage.setItem('yatd-office-tour-v1','office')}catch(e){}")
            page = context.new_page()
            page.set_default_timeout(18000)
            page.on('pageerror',lambda e: issues.append(e.stack))
            def status(state,version=''):
                return page.evaluate('args=>window.ydNativeUpdate(...args)',[state,version])
            page.goto(ORIGIN)
            if not demo:
                page.wait_for_selector('#yd-app-update')
                assert not page.locator('#yd-start').is_visible()
                assert status('checking')=='title' and status('probe')=='title'
                assert status('downloading',future)=='title'
                assert future.replace('1.','0.',1) in page.inner_text('#yd-app-update')
                page.evaluate('document.querySelector("#yd-start").click()')
                assert not page.locator('#yd-welcome-go').count()
                assert status('updated',future)=='apply'
                page.reload()
                assert status('current')=='title'
                for code in ('offline','invalid','storage'):
                    assert status('checking')=='title' and not page.locator('#yd-start').is_visible()
                    assert status(code)=='title' and page.locator('#yd-start').is_visible()
            page.locator('#yd-start').tap()
            if page.locator('#yd-welcome-go').is_visible():
                local = page.locator('#yd-welcome-local')
                new_flow = local.is_visible()
                assert page.locator('#yd-welcome-cloud').is_visible() == (not demo)
                share = page.locator('#yd-welcome-share')
                if demo:
                    assert not share.count() and not new_flow
                else:
                    if b'yd-welcome-local' in html:
                        assert new_flow
                        page.fill('#yd-welcome-nick','OfflineTester')
                    assert share.get_attribute('aria-checked') == 'true'
                    share.tap()
                    assert share.get_attribute('aria-checked') == 'false'
                if new_flow:
                    local.tap()
                    page.wait_for_selector('#yd-news-go,#yd-skip-intro')
                    assert not page.locator('#yd-news-cloud').count()
                    assert page.evaluate('localStorage.getItem("yatd-cloud-v1")') is None
                else:
                    page.locator('#yd-welcome-go').tap()
                # A new player has no earlier version, so there is no news to read.
                if page.locator('#yd-news-go').count():page.locator('#yd-news-go').tap()
            if page.locator('#yd-skip-intro').count():page.locator('#yd-skip-intro').click()
            if not demo:
                assert status('checking')=='away'
                assert status('updated',future)=='away'
                page.locator('#yd-update-ready').tap()
                assert status('updated',future)=='apply'
                page.reload()
                assert status('current')=='title'
                page.locator('#yd-start').tap()
            page.locator('#of-study').tap()
            page.locator('#yd-setup').tap()
            assert page.evaluate('window.yatdBack()')
            # With the persistent office map, Back returns to the study
            # before it returns to the overview. Older APKs go straight there.
            if page.locator('.of-frame[data-room="study"]').is_visible():
                assert page.locator('#yd-setup').is_visible()
                assert page.evaluate('window.yatdBack()')
            assert page.locator('.of-frame[data-room="map"]').is_visible()
            assert page.evaluate('!window.yatdBack()')
            page.locator('#of-study').tap()
            page.locator('#yd-setup').tap()
            page.locator('#yd-begin').tap()
            page.locator('#btn-action').tap()
            if page.locator('#unspent-go').is_visible():
                page.locator('#unspent-go').tap()
            def assert_progress(stamp):
                for _ in range(60):
                    if page.evaluate('n => __yatd.fl.phase==="raid" && __yatd.fl.time>n', stamp):
                        return
                    page.wait_for_timeout(100)
                raise AssertionError((issues, page.locator('body').inner_text()[:250]))
            assert_progress(0.15)
            if not demo:
                for code in ('checking','downloading','updated','updated'):
                    assert status(code,future)=='away'
                    assert not page.locator('#yd-update-ready').count()
            stamp = page.evaluate('''() => {
              window.yatdSuspend();
              return [__yatd.run.id, __yatd.run.wave, __yatd.fl.time, __yatd.fl.essence];
            }''')
            page.reload()
            if not demo:assert status('current')=='title'
            page.locator('#yd-start').tap()
            if page.locator('#yd-welcome-go').is_visible():page.locator('#yd-welcome-go').tap()
            if page.locator('#yd-skip-intro').count():page.locator('#yd-skip-intro').click()
            page.locator('#of-study').tap()
            page.locator('#start-continue').tap()
            assert page.evaluate('__yatd.paused && __yatd.trayIsOpen()')
            assert page.evaluate('[__yatd.run.id, __yatd.run.wave, __yatd.fl.time, __yatd.fl.essence]') == stamp
            page.locator('#tray-toggle').tap()
            assert_progress(stamp[2])
            assert page.evaluate('window.yatdBack() && __yatd.modalKind==="menu"')
            assert page.evaluate('window.yatdBack() && !__yatd.modalKind')
            assert not issues, issues
            print(f'OK {lang} {w}x{h}: start, back, touch, raid, suspend, reload, resume, menu')
            context.close()
        browser.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk",type=Path)
    verify(parser.parse_args().apk)
