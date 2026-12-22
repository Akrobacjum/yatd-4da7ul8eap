"""Exercise the native update controls against real Android and Windows pages.

CHROMIUM=/path/to/chromium python qa/native_start.py mobile/game.dat desktop.html
No server, update channel, reporting endpoint or player profile is used.
"""
import argparse
import os
from pathlib import Path
import re
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'native' / 'title-update.js'
ANDROID = 'https://appassets.androidplatform.net/index.html'
WINDOWS = 'https://yatd.example/index.html'
CSP = b'<meta http-equiv="Content-Security-Policy"'
CASES = [
    (True, 'pl', 390, 844, 'office'),
    (True, 'en', 844, 390, 'raid'),
    (True, 'en', 568, 320, 'office'),
    (False, 'en', 1366, 768, 'office'),
    (False, 'pl', 1920, 1080, 'raid'),
    (False, 'pl', 800, 500, 'office'),
]

# Use rendered geometry rather than assuming Start is removed, hidden or disabled.
ACTIONABLE = """selector => {
    const node = document.querySelector(selector);
    if (!node || node.disabled || node.closest('[inert]')) return false;
    const r = node.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left >= -1 && r.top >= -1 &&
        r.right <= innerWidth+1 && r.bottom <= innerHeight+1 &&
        node.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
}"""


def document(path, android, script):
    html = path.read_bytes()
    marker = b'window.YD.' + (b'android' if android else b'desktop') + b'Reports=true;'
    assert marker in html, f'Unexpected platform for {path}'
    start = html.index(CSP, 0, 4096)
    end = html.index(b'>', start, 4096) + 1
    assert b"default-src 'none'" in html[start:end] and b"script-src 'unsafe-inline'" in html[start:end]
    assert end <= html.index(b'<style>')
    if android:
        # Match TitlePage.insert, including the original CSP before the new script.
        assert '</script' not in script.lower()
        html = html[:end] + b'<script>\n' + script.encode() + b'\n</script>' + html[end:]
    version = re.search(rb"release:'(\d+\.\d+\.\d+)'", html)[1].decode()
    return html, version


def exercise(browser, html, version, script, android, lang, width, height, scenario):
    label = ('Android' if android else 'Windows', version, lang, width, height, scenario)
    print('Testing', *label, flush=True)
    url = ANDROID if android else WINDOWS
    package, patch = version.rsplit('.', 1)
    newer = f'{package}.{int(patch) + 1}'
    shown = newer.replace('1.', '0.', 1)  # players see Beta 0.36.1 for 1.36.1
    page = browser.new_page(viewport=dict(width=width, height=height), locale=lang,
                            has_touch=android, is_mobile=android, offline=True, bypass_csp=False,
                            reduced_motion='reduce', service_workers='block')
    page.set_default_timeout(10000)
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def route(r):
        if r.request.url == url and r.request.is_navigation_request():
            r.fulfill(body=html, content_type='text/html; charset=utf-8')
        else:
            requests.append((r.request.method, r.request.url[:100]))
            r.abort()

    page.route('**/*', route)
    page.add_init_script("""
        window.__policyErrors = [];
        document.addEventListener('securitypolicyviolation', e =>
            __policyErrors.push([e.violatedDirective, e.blockedURI.slice(0, 100)]));
        Element.prototype.requestFullscreen = Element.prototype.webkitRequestFullscreen = undefined;
    """)
    if not android:
        page.add_init_script('window.YATD_DESKTOP=true;\n' + script)

    def send(state):
        target = newer if state in ('downloading', 'updated') else version
        return page.evaluate('args => window.ydNativeUpdate(...args)', [state, target])

    def probe(expected):
        value, mutations = page.evaluate("""() => {
            const watch = new MutationObserver(()=>{});
            watch.observe(document.body,{attributes:true,childList:true,characterData:true,subtree:true});
            const result = window.ydNativeUpdate('probe','');
            const count = watch.takeRecords().length;
            watch.disconnect();
            return [result, count];
        }""")
        assert (value, mutations) == (expected, 0), (label, value, mutations)

    def click(*ids):
        for name in ids:
            node = page.locator('#' + name)
            if android:
                node.tap()
            else:
                node.click()

    def clean():
        assert not errors and not requests, (label, errors, requests)
        violations = page.evaluate('window.__policyErrors')
        assert violations == [], (label, violations)

    def locked(stage):
        status = page.locator('#yd-app-update')
        status.wait_for(state='visible')
        assert not page.evaluate(ACTIONABLE, '#yd-start'), (label, stage, 'clickable Start')
        assert not page.locator('#yd-app-update :is(a,button):visible').count(), 'unexpected skip option'
        expected = {
            'downloading': ('Pobieranie ', 'Downloading '),
            'apply': ('Uruchamianie', 'Launching'),
        }.get(stage, ('Sprawdzanie', 'Checking'))[lang == 'en']
        text = status.inner_text().strip()
        assert text.startswith(expected), (label, stage, text)
        if stage == 'downloading':
            assert shown in text, (label, text)
        assert status.evaluate("""el => {
            const r = el.getBoundingClientRect();
            return r.x >= -1 && r.y >= -1 && r.right <= innerWidth+1 && r.bottom <= innerHeight+1;
        }"""), (label, stage, 'status outside viewport')
        page.evaluate("""() => {
            const start = document.querySelector('#yd-start');
            if (start) {start.focus(); start.click()}
        }""")
        page.keyboard.press('Enter')
        assert page.locator('#card[data-page="title"]').count() == 1, (label, stage)
        assert not page.locator('#yd-welcome-go').count(), (label, stage, 'entered office')
        probe('title')

    def load():
        page.goto(url)
        page.wait_for_selector('#card[data-page="title"]')
        page.evaluate('document.fonts.ready')
        # Let the game's own asynchronous artwork loader try to re-enable Start.
        page.wait_for_function("""() => document.querySelector('.yd-scene canvas')
            ?.getContext('2d').getImageData(394,82,1,1).data[0] > 80""")
        assert page.evaluate('typeof window.ydNativeUpdate') == 'function', (label, errors)
        assert page.evaluate('document.documentElement.lang') == lang
        locked('initial')
        clean()

    load()
    send('checking')
    locked('checking')
    send('downloading')
    locked('downloading')
    assert send('updated') == 'apply', label
    locked('apply')
    clean()

    # Simulate the native reload. Every failure must let the installed build play.
    load()
    for state in ('offline', 'invalid', 'storage', 'current'):
        send('checking')
        locked('checking')
        send(state)
        page.wait_for_function(ACTIONABLE, arg='#yd-start')
        assert not page.locator('#yd-app-update').count()
        probe('title')
    click('yd-start')
    page.wait_for_selector('#yd-welcome-go')
    probe('away')
    share = page.locator('#yd-welcome-share')
    if share.count() and share.get_attribute('aria-checked') == 'true':
        click('yd-welcome-share')
    local_welcome(page, tap=android)
    page.wait_for_selector('#yd-skip-intro')
    probe('away')
    if scenario == 'office':
        assert send('updated') == 'away', label
        assert not page.locator('#yd-update-ready').count()
    click('yd-skip-intro')
    page.wait_for_selector('#of-study')
    probe('away')

    if scenario == 'office':
        click('yd-profile')
        page.wait_for_selector('#yd-profile-window[open]')
        assert send('updated') == 'away', label
        assert not page.evaluate(ACTIONABLE, '#yd-update-ready')
        click('yd-profile-cancel')
        page.wait_for_selector('#yd-profile-window[open]', state='detached')
        assert send('updated') == 'away', label
        page.wait_for_function(ACTIONABLE, arg='#yd-update-ready')
        text = page.locator('#yd-update-ready').inner_text()
        assert shown in text and ('Uruchom' if lang == 'pl' else 'Apply') in text, (label, text)
        probe('away')
        assert send('updated') == 'away', 'must wait for explicit acceptance'
        click('yd-update-ready')
        blocker = page.locator('dialog#yd-app-restart[open]')
        blocker.wait_for(state='visible')
        assert not page.locator('#yd-update-ready').count()
        assert not page.evaluate(ACTIONABLE, '#of-study')
        page.keyboard.press('Escape')
        assert blocker.is_visible() and not page.evaluate(ACTIONABLE, '#of-study')
        assert send('updated') == 'apply', label
    else:
        click('of-study', 'yd-setup', 'yd-classic', 'yd-begin')
        page.wait_for_function("() => __yatd.userStarted && __yatd.fl.phase === 'build'")
        for phase in ('build', 'raid'):
            if phase == 'raid':
                page.evaluate('window.__yatd.startWave()')
            probe('away')
            result = page.evaluate("""version => {
                const g = window.__yatd, run = g.run, floor = g.fl;
                const wave = run.wave, paused = g.paused, mode = g.modalKind;
                const state = window.ydNativeUpdate('updated', version);
                return [state, floor.phase, run === g.run && floor === g.fl && wave === g.run.wave
                    && paused === g.paused && mode === g.modalKind && g.userStarted];
            }""", newer)
            assert result == ['away', phase, True], (label, result)
            assert not page.evaluate(ACTIONABLE, '#yd-update-ready')
        assert page.evaluate(ACTIONABLE, '#btn-settings')
    clean()
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('android', type=Path, help='Android mobile/game.dat')
    parser.add_argument('windows', type=Path, help='Windows desktop.html')
    args = parser.parse_args()
    script = SCRIPT.read_text(encoding='utf-8')
    pages = {True: document(args.android, True, script), False: document(args.windows, False, script)}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for case in CASES:
            exercise(browser, *pages[case[0]], script, *case)
        browser.close()
    print('Native title, office and raid checks passed.')


if __name__ == '__main__':
    main()
