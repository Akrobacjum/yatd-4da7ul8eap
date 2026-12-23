"""Windows reports: off until the player agrees, whatever an earlier build did.
CHROMIUM=/path/to/chromium python qa/windows_reports.py   (after build.py --desktop)
"""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://yatd.example/index.html'
OLD, KEY = 'yatd-share-test-1', 'yatd-share-test-2'
UUID = '11111111-2222-3333-4444-555555555555'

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
    return p, sent, errors

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    old = {'yatd-notice-v1': '1.35.12', 'yatd-news-v1': '1.35.12'}
    for name, stored, asked in [
        ('new player', {}, True),
        ('1.35.12, never chosen', old, True),
        ('0.36.1, on by default', {**{k: '0.36.1' for k in old}, OLD: UUID}, True),
        ('0.36.1, turned off', {**{k: '0.36.1' for k in old}, OLD: 'off'}, False),
        ('agreed before', {**{k: '0.36.1' for k in old}, OLD: 'off', KEY: UUID, 'yatd-age-v1': 'adult'}, False)]:
        for agree in ((False, True) if asked else (None,)):
            p, sent, errors = start(browser, stored)
            if not stored:
                p.fill('#yd-welcome-nick', 'Tester')
                p.click('#yd-welcome-local')
            if asked:
                p.select_option('#yd-birth-year', '1990')
                p.click('#yd-age-next')
                p.click('#yd-consent-yes' if agree else '#yd-consent-no')
            p.wait_for_selector('#yd-news-go,#yd-contracts,#yd-skip-intro')
            value = p.evaluate('k=>localStorage.getItem(k)', KEY)
            if asked: assert re.fullmatch('[0-9a-f-]{36}' if agree else 'off', value), (name, value)
            else: assert value == ('off' if stored[OLD] == 'off' and KEY not in stored else UUID), (name, value)
            assert p.evaluate('k=>localStorage.getItem(k)', OLD) == 'off'   # older versions stay silent too
            p.reload(); p.click('#yd-start')
            p.wait_for_selector('#yd-news-go,#yd-contracts,#yd-skip-intro')
            assert not p.locator('.yd-consent').count() and not sent and not errors, (name, sent, errors)
            p.close()
        print('PASS', name, flush=True)
    browser.close()
