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

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('package', type=Path)
    args = parser.parse_args()
    with ZipFile(args.package) as z:
        assert z.testzip() is None, 'Damaged ZIP'
        page_name, = (name for name in z.namelist() if name.endswith('/content/index.html'))
        root = page_name[:-len('content/index.html')]
        exe = z.read(root+'YATD.exe')
        assert b'Microsoft.Web.WebView2.Core' in exe and 'https://yatd.example/index.html'.encode('utf-16le') in exe
        for dll in ('Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll'):
            assert z.read(root+dll)[:2] == b'MZ'
        html = z.read(page_name)
        reports = b'window.YD.desktopReports=true;' in html
        assert reports == (b'const ydSharingKey=' in html)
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
            context.add_init_script('window.YATD_DESKTOP=true;')
            errors, unexpected = [], []
            def route(request):
                url = request.request.url
                if url == HOME:
                    request.fulfill(body=html,content_type='text/html; charset=utf-8')
                else:
                    unexpected.append(url)
                    request.abort()
            context.route('**/*', route)
            page = context.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(HOME)
            page.locator('#yd-start').click(timeout=5000)
            if page.locator('#yd-welcome-go').is_visible():
                assert page.locator('#yd-welcome-cloud').is_visible() == (not demo)
                switch = page.locator('#yd-welcome-share')
                if reports:
                    assert switch.is_visible() and switch.get_attribute('aria-checked') == 'false'
                else:
                    assert not switch.count()
                page.locator('#yd-welcome-go').click(timeout=5000)
                page.locator('#yd-news-go').click(timeout=5000)
            if page.locator('#yd-skip-intro').count():page.locator('#yd-skip-intro').click()
            page.locator('#cv').wait_for(state='visible', timeout=5000)
            page.locator('#of-study').click(timeout=5000)
            page.locator('#yd-setup').click(timeout=5000)
            page.locator('#yd-begin').click(timeout=5000)
            page.wait_for_function("() => !!window.__yatd.run && (!document.querySelector('#yd-begin') || !document.querySelector('#yd-begin').offsetParent)", timeout=5000)
            page.evaluate("window.yatdSuspend()")
            page.evaluate("document.fonts.ready.then(() => localStorage.setItem('test.origin','ok'))")
            page.reload()
            page.locator('#yd-start').click(timeout=5000)
            if page.locator('#yd-welcome-go').is_visible():page.locator('#yd-welcome-go').click(timeout=5000)
            if page.locator('#yd-skip-intro').count():page.locator('#yd-skip-intro').click()
            page.locator('#cv').wait_for(state='visible', timeout=5000)
            page.wait_for_function("() => document.querySelectorAll('button').length>5", timeout=5000)
            page.locator('#of-study').click(timeout=5000)
            page.locator('#start-continue').click(timeout=5000)
            page.wait_for_function("() => !document.querySelector('#start-continue') || !document.querySelector('#start-continue').offsetParent", timeout=5000)
            assert page.evaluate("localStorage.getItem('test.origin')==='ok'")
            assert not errors, errors
            assert not unexpected, unexpected
            print(f'OK {lang} {size} | offline start, quick play, suspend, reload, continue')
            context.close()
        browser.close()

if __name__ == '__main__':
    main()
