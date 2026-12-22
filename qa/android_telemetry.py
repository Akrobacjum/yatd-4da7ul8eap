"""Play the Android build at its real WebView origin. All network traffic is mocked.

Run after python build.py --android, or pass the packaged APK as the first argument.
"""
import json
import os
from pathlib import Path
import sys
from zipfile import ZipFile

from playwright.sync_api import sync_playwright
from local_play import local_welcome


ROOT = Path(__file__).resolve().parents[1]
BUILD = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'android.html'
if BUILD.suffix == '.apk':
    with ZipFile(BUILD) as apk:
        HTML = apk.read('assets/index.html')
else:
    HTML = BUILD.read_bytes()

ORIGIN = 'https://appassets.androidplatform.net'
START = ORIGIN + '/index.html'
CONFIG = 'https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json'
SCRIPT = 'https://script.google.com/macros/s/test/exec'
TOKEN = 'local-test-config-only'
NICK = 'SilentGargoyle'
OUTBOX = """() => new Promise((ok,fail)=>{
    const r=indexedDB.open('yatd-android-reports');
    r.onerror=()=>fail(r.error);
    r.onsuccess=()=>{
        const db=r.result, get=db.transaction('pending').objectStore('pending').getAll();
        get.onsuccess=()=>{db.close();ok(get.result)};
        get.onerror=()=>fail(get.error);
    };
})"""


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    context = browser.new_context(viewport=dict(width=390, height=844), locale='pl-PL',
                                  service_workers='block', has_touch=True, is_mobile=True)
    context.set_default_timeout(15000)
    context.set_default_navigation_timeout(30000)
    page = None
    errors, configs, attempts, sent = [], [], [], []
    failure = None

    def handle(route):
        req = route.request
        if req.url == START:
            return route.fulfill(body=HTML, content_type='text/html; charset=utf-8')
        if req.url in (CONFIG, SCRIPT):
            assert not {'cookie', 'referer', 'authorization'} & req.all_headers().keys()
            assert req.headers['origin'] == ORIGIN
        if req.url == CONFIG:
            assert req.method == 'GET'
            configs.append(1)
            url = 'https://script.google.com/invalid' if failure == 'config' else SCRIPT
            return route.fulfill(json={'url': url, 'token': TOKEN},
                                 headers={'Access-Control-Allow-Origin': '*'})
        if req.url == SCRIPT:
            assert req.method == 'POST' and req.headers['content-type'].startswith('text/plain')
            data = json.loads(req.post_data)
            assert set(data) == {'t', 'c', 'id', 'd'} and data['t'] == TOKEN
            assert data['d']['platform'] == 'android'
            attempts.append(data['c'])
            if failure == data['c']:
                return route.abort('internetdisconnected')
            sent.append(data)
            return route.fulfill(body='ok')
        errors.append(req.url[:64])
        return route.abort()

    def click(name):
        page.locator('#' + name).click()

    def begin():
        click('of-study')
        click('yd-setup')
        click('yd-begin')
        if page.locator('#yd-confirm').is_visible():
            click('yd-confirm')

    def wave():
        page.evaluate("""() => {
            const t=__yatd;
            t.startWave();
            for(let i=0;i<36;i++)t.step(.05);
            t.finishWave();
        }""")
        assert page.evaluate('__yatd.run.lastLog') == 'local'

    def restart():
        global page
        if page:
            page.close()
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(e.stack))
        page.goto(START)

    def settings(enabled):
        restart()
        click('yd-start')
        click('yd-settings')
        click('yd-opt-reports')
        toggle = page.locator('#yd-share-tests')
        assert toggle.get_attribute('aria-pressed') == str(enabled).lower()

    def pending(count, status=None):
        for _ in range(100):
            rows = page.evaluate(OUTBOX)
            summaries = [r['doc'][2]['status'] for r in rows if r['doc'][0] == 'runs']
            if len(rows) == count and (not status or summaries == [status]):
                return rows
            page.wait_for_timeout(50)
        raise AssertionError((count, len(rows), attempts, errors))

    context.route('**/*', handle)
    # Chromium resets navigator.onLine on locally fulfilled navigations.
    # Keep a deterministic connection state across WebView restarts.
    context.add_init_script("""Object.defineProperty(navigator,'onLine',{
        get:()=>localStorage.getItem('mock-offline')!=='1'
    });""")
    restart()
    click('yd-start')
    assert page.locator('#yd-welcome-share').get_attribute('aria-checked') == 'true'
    page.fill('#yd-welcome-nick', NICK)
    click('yd-welcome-share')
    local_welcome(page)
    if page.locator('#yd-news-go').count():
        click('yd-news-go')
    if page.locator('#yd-skip-intro').count():
        click('yd-skip-intro')
    begin()
    wave()
    settings(False)
    click('yd-share-tests')
    page.keyboard.press('Escape')
    pending(0)
    assert not configs and not sent

    # No connection: a wave and a quit update one summary, even across reload.
    page.evaluate("localStorage.setItem('mock-offline','1')")
    begin()
    wave()
    page.evaluate('() => {__yatd.quitRun()}')
    assert page.evaluate('__yatd.run.lastLog') == 'local'
    pending(2, 'quit')
    restart()
    rows = pending(2)
    docs = {row['doc'][0]: row['doc'][2] for row in rows}
    assert docs['runs']['status'] == 'quit' and docs['waves']['timeline']
    assert docs['runs']['officeAtStart']['meta']['research'] and docs['waves']['game']['floor']
    raw = json.dumps(docs)
    assert NICK not in raw and TOKEN not in raw
    for key in ('nick', 'tag', 'identity', 'device', 'deviceId', 'playerId', 'player',
                'dev', 'screen', 'settings', 'reportConsent', 'sessions'):
        assert '"' + key + '":' not in raw, key
    assert not configs and not sent

    # Simulate a connection drop after the first POST. A subsequent launch only
    # retries the missing summary. Multiple wakeups cannot start parallel sends.
    failure = 'runs'
    page.evaluate("""() => {
        localStorage.removeItem('mock-offline');
        for(let i=0;i<5;i++)window.dispatchEvent(new Event('online'));
    }""")
    pending(1)
    for _ in range(100):
        if len(attempts) >= 2:
            break
        page.wait_for_timeout(50)
    assert attempts == ['waves', 'runs'], (attempts, errors)
    failure = None
    settings(True)
    pending(0)
    assert [doc['c'] for doc in sent] == ['waves', 'runs']
    assert sent[0]['id'] == sent[1]['id'] + '_01'
    assert all(packet['d'] == docs[packet['c']] for packet in sent)

    # Reject unexpected destinations, then opt out while the reports are queued.
    failure = 'config'
    page.keyboard.press('Escape')
    begin()
    wave()
    pending(2)
    settings(True)
    click('yd-share-tests')
    pending(0)
    failure = None
    settings(False)
    click('yd-share-tests')
    page.keyboard.press('Escape')
    assert len(sent) == 2 and len(attempts) == 3

    # Clearing progress also invalidates the consent epoch, keeping the toggle on.
    page.evaluate("localStorage.setItem('mock-offline','1')")
    begin()
    wave()
    epoch = pending(2)[0]['session']
    settings(True)
    click('yd-opt-data')
    click('yd-reset-save')
    with page.expect_navigation():
        click('yd-reset-confirm')
    pending(0)
    page.evaluate("localStorage.removeItem('mock-offline')")
    # A cleared save meets the welcome screen again, with the choice on it.
    click('yd-start')
    assert page.locator('#yd-welcome-share').get_attribute('aria-checked') == 'true'
    assert page.evaluate("localStorage.getItem('yatd-share-test-1')") not in (epoch, 'off', None)
    assert len(sent) == 2 and len(attempts) == 3 and not errors, (attempts, errors)
    browser.close()
    print('PASS Android reports, local history, consent, redaction, bounded retry by ID, reset. Mock network only.')
