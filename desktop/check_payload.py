"""Verify the ZIP's HTML under its offline desktop origin in Playwright. No Windows host required."""
import argparse
import os
import re
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

HOME = 'https://yatd.example/index.html'
CONFIG = 'https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json'
SCRIPT = 'https://script.google.com/macros/s/'
RESPONSE = 'https://script.googleusercontent.com'

# Only the two immutable byte ranges used by installPlates395 for optional art.
ART_RANGES = {'bytes=169-39783881', 'bytes=39783894-72086158'}

def art_request(req):
    if (req.url != CONFIG or req.method != 'GET' or req.resource_type != 'fetch'
            or req.post_data_buffer is not None or req.redirected_from is not None):
        return False
    headers = req.all_headers()
    return (headers.get('range') in ART_RANGES
            and not {'authorization', 'cookie', 'referer', 'proxy-authorization',
                     'content-length', 'content-type', 'transfer-encoding'}.intersection(headers))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('package', type=Path)
    args = parser.parse_args()
    with ZipFile(args.package) as z:
        assert z.testzip() is None, 'Damaged ZIP'
        page_name, = (name for name in z.namelist() if name.endswith('/content/index.html'))
        root = page_name[:-len('content/index.html')]
        exe = z.read(root+'Gloomheart.exe')
        assert b'Microsoft.Web.WebView2.Core' in exe and 'https://yatd.example/index.html'.encode('utf-16le') in exe
        for dll in ('Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll'):
            assert z.read(root+dll)[:2] == b'MZ'
        html = z.read(page_name)
        reports = b'window.YD.desktopReports=true;' in html
        assert reports == (b'const ydSharingKey=' in html)
        init = 'window.YATD_DESKTOP=true;'
        if reports:
            script = (Path(__file__).resolve().parents[1]/'native/title-update.js').read_bytes()
            assert script and script in exe
            init += "if(window===window.top && location.href==='" + HOME + "'){\n" + script.decode('utf-8-sig') + "\n}"
            loading = z.read(root+'content/checking.html')
            assert b'skip-update' not in loading and b'retry-update' in loading
            version = re.search(rb"release:'([0-9.]+)'", html).group(1).decode('ascii')
        else:
            assert b'title-update.js' not in exe and root+'content/checking.html' not in z.namelist()
        assert reports == (CONFIG.encode('utf-16le') in exe)
        assert reports == ((RESPONSE + '/macros/echo?').encode('utf-16le') in exe)
        assert b'window.YD.androidReports=true;' not in html
        targets = re.search(rb'connect-src ([^;]+);', html[:2048]).group(1).decode('ascii').split()
        demo = 'YATD-Demo'.encode('utf-16le') in exe
        if demo:
            assert not reports and targets == ["'none'"]
            assert '/sync/v1'.encode('utf-16le') not in exe
        else:
            assert re.fullmatch(r'https://[a-zA-Z0-9.-]+/sync/v1', targets[0])
            assert targets[0].encode('utf-16le') in exe
            assert set(targets[1:]) == ({CONFIG, SCRIPT, RESPONSE} if reports else set())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang, size in [('pl-PL',(1366,768)), ('en-US',(1920,1080))]:
            context = browser.new_context(viewport=dict(zip(('width', 'height'),size)),
                                          locale=lang, service_workers='block', offline=True)
            context.add_init_script(init)
            # A new player starts in the dungeon. Continue from the first return to the office.
            context.add_init_script("try{localStorage.getItem('yatd-office-tour-v1')||localStorage.setItem('yatd-office-tour-v1','office')}catch(e){}")
            errors, unexpected, blocked_art = [], [], []
            def route(request):
                req = request.request
                if (req.url == HOME and req.is_navigation_request() and req.method == 'GET'
                        and req.post_data_buffer is None and req.frame == page.main_frame):
                    request.fulfill(body=html,content_type='text/html; charset=utf-8')
                else:
                    if reports and art_request(req):
                        blocked_art.append(req.headers.get('range'))
                    else:
                        unexpected.append((req.method, req.resource_type, req.url.split('?')[0]))
                    request.abort()
            context.route('**/*', route)
            page = context.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            def unlock():
                if reports:
                    page.wait_for_function("typeof window.ydNativeUpdate==='function'")
                    page.locator('#yd-app-update').wait_for()
                    assert not page.locator('#yd-start').is_visible()
                    page.evaluate("v=>window.ydNativeUpdate('current',v)", version)
                else:
                    assert page.evaluate("typeof window.ydNativeUpdate==='undefined'")
            page.goto(HOME)
            unlock()
            if reports:
                # Drive the packaged bridge with the same status calls as the host.
                def signal(state):
                    return page.evaluate("([s,v])=>window.ydNativeUpdate(s,v)", [state,version])
                assert signal('probe') == 'title'
                assert signal('checking') == 'title' and not page.locator('#yd-start').is_visible()
                assert signal('downloading') == 'title' and page.locator('#yd-app-update').is_visible()
                assert signal('updated') == 'apply'
                page.reload()
                unlock()
                assert signal('checking') == 'title'
                assert signal('offline') == 'title'
                assert page.locator('#yd-start').is_visible()
            page.locator('#yd-start').click(timeout=12000)
            if page.locator('#yd-welcome-go').is_visible():
                assert page.locator('#yd-welcome-cloud').is_visible() == (not demo)
                nick = page.locator('#yd-welcome-nick')
                if not demo:
                    # Check invalid and pasted save tags without contacting the service.
                    tag = page.locator('#yd-welcome-tag')
                    fresh = page.locator('#yd-welcome-new')
                    page.locator('#yd-welcome-cloud').click(timeout=12000)
                    assert not nick.is_visible() and tag.is_visible()
                    tag.fill('Offline#123')
                    page.locator('#yd-welcome-load').click(timeout=12000)
                    assert tag.get_attribute('aria-invalid') == 'true'
                    fresh.click(timeout=12000)
                    nick.fill('Offline#0042')
                    assert tag.is_visible() and tag.input_value() == 'Offline#0042'
                    assert not unexpected, unexpected
                    fresh.click(timeout=12000)
                nick.fill('OfflineTester')
                choice = '#yd-welcome-go' if demo else '#yd-welcome-local'
                page.locator(choice).click(timeout=12000)
                if reports:   # nothing is sent before an answer, declined here
                    page.select_option('#yd-birth-year', '1990', timeout=12000)
                    page.locator('#yd-age-next').click(timeout=12000)
                    page.locator('#yd-consent-no').click(timeout=12000)
                assert not page.locator('.yd-consent').count()
                assert not page.locator('#yd-news-cloud').count()
                page.locator('#ux39-skip, #yd-skip-intro').wait_for(timeout=12000)
            if page.locator('#ux39-skip, #yd-skip-intro').count():page.locator('#ux39-skip, #yd-skip-intro').click()
            page.locator('#cv').wait_for(state='visible', timeout=12000)
            page.locator('#of-study').click(timeout=12000)
            page.locator('#yd-setup').click(timeout=12000)
            page.locator('#yd-begin').click(timeout=12000)
            page.wait_for_function("() => !!window.__yatd.run && (!document.querySelector('#yd-begin') || !document.querySelector('#yd-begin').offsetParent)", timeout=12000)
            if reports:
                assert signal('probe') == 'away'
                assert signal('checking') == 'away'
                assert signal('updated') == 'away'
                assert not page.locator('#yd-update-ready').count()
            page.evaluate("window.yatdSuspend()")
            page.evaluate("document.fonts.ready.then(() => localStorage.setItem('test.origin','ok'))")
            page.reload()
            unlock()
            page.locator('#yd-start').click(timeout=12000)
            assert not page.locator('#yd-welcome-go,#yd-welcome-local,#yd-news-go').count()
            if page.locator('#ux39-skip, #yd-skip-intro').count():page.locator('#ux39-skip, #yd-skip-intro').click()
            page.locator('#cv').wait_for(state='visible', timeout=12000)
            page.wait_for_function("() => document.querySelectorAll('button').length>5", timeout=12000)
            page.locator('#of-study').click(timeout=12000)
            page.locator('#start-continue').click(timeout=12000)
            page.wait_for_function("() => !document.querySelector('#start-continue') || !document.querySelector('#start-continue').offsetParent", timeout=12000)
            assert page.evaluate("localStorage.getItem('test.origin')==='ok'")
            assert not errors, errors
            assert not unexpected, unexpected
            print(f'OK {lang} {size} | offline start, quick play, suspend, reload, continue | blocked optional art {blocked_art}')
            context.close()
        browser.close()

if __name__ == '__main__':
    main()
