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
        if not demo:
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
            page = context.new_page()
            page.set_default_timeout(10000)
            page.on('pageerror',lambda e: issues.append(e.stack))
            page.goto(ORIGIN)
            page.locator('#yd-start').tap()
            if page.locator('#yd-welcome-go').is_visible():
                assert page.locator('#yd-welcome-cloud').is_visible() == (not demo)
                share = page.locator('#yd-welcome-share')
                if demo:
                    assert not share.count()
                else:
                    assert share.get_attribute('aria-checked') == 'true'
                    share.tap()
                    assert share.get_attribute('aria-checked') == 'false'
                page.locator('#yd-welcome-go').tap()
                page.locator('#yd-news-go').tap()
            if page.locator('#yd-skip-intro').count():page.locator('#yd-skip-intro').click()
            page.locator('#of-study').tap()
            page.locator('#yd-setup').tap()
            assert page.evaluate('window.yatdBack()')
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
            stamp = page.evaluate('''() => {
              window.yatdSuspend();
              return [__yatd.run.id, __yatd.run.wave, __yatd.fl.time, __yatd.fl.essence];
            }''')
            page.reload()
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
            print(f'OK {lang} {w}x{h}: back, touch, raid, suspend, reload, resume, menu')
            context.close()
        browser.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk",type=Path)
    verify(parser.parse_args().apk)
