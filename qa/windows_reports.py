"""Windows reports: on by default as on Android, an earlier refusal stays, and
players of a 1.x build see the switch once more before anything is sent.
CHROMIUM=/path/to/chromium python qa/windows_reports.py   (after build.py --desktop)
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://yatd.example/index.html'
KEY = 'yatd-share-test-1'

def start(browser, stored):
    sent, errors = [], []
    p = browser.new_page(viewport=dict(width=1366, height=768), locale='pl-PL', service_workers='block')
    p.set_default_timeout(12000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    def serve(route):
        if route.request.url == URL:
            return route.fulfill(path=ROOT / 'desktop.html', content_type='text/html; charset=utf-8')
        if 'script.google.com' in route.request.url: sent.append(route.request.url)
        return route.fulfill(status=204)
    p.route('**/*', serve)
    p.goto(URL)
    p.evaluate("rows=>{localStorage.clear();for(const k in rows)localStorage.setItem(k,rows[k])}",
               {'yatd-office-tour-v1': 'started' if stored else 'office', **stored})
    p.reload()
    p.click('#yd-start')
    p.wait_for_selector('#yd-welcome-share,#yd-news-go,#yd-contracts')
    return p, sent, errors

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    old = {'yatd-notice-v1': '1.35.12', 'yatd-news-v1': '1.35.12'}
    for name, stored, switch, epoch in [
        ('new player', {}, 'true', True),
        ('1.35.12, never chosen', old, 'true', True),
        ('first 0.36.0 build, never chosen', {k: '1.36.0' for k in old}, 'true', True),
        ('1.35.12, turned off', {**old, KEY: 'off'}, None, 'off'),
        ('told in 0.36.0', {**{k: '0.36.0' for k in old}, KEY: 'chosen'}, None, True),
        ('already told', {k: '0.36.1' for k in old}, None, True)]:
        p, sent, errors = start(browser, stored)
        toggle = p.locator('#yd-welcome-share')
        assert (toggle.get_attribute('aria-checked') if toggle.count() else None) == switch, name
        value = p.evaluate('k=>localStorage.getItem(k)', KEY)
        assert value == 'off' if epoch == 'off' else value and value != 'off', (name, value)
        if switch:   # a refusal here survives the next start, without the question
            toggle.click()
            go = p.locator('#yd-welcome-go,#yd-welcome-local').last
            if p.locator('#yd-welcome-nick').is_visible() and not p.input_value('#yd-welcome-nick'):
                p.fill('#yd-welcome-nick', 'Tester')
            go.click()
            p.wait_for_function("()=>localStorage.getItem('yatd-notice-v1')==='0.36.1'")
            p.reload(); p.click('#yd-start')
            p.wait_for_selector('#yd-news-go,#yd-contracts')
            assert not toggle.count() and p.evaluate('k=>localStorage.getItem(k)', KEY) == 'off', name
        assert not sent and not errors, (name, sent, errors)
        print('PASS', name, flush=True)
        p.close()
    browser.close()
