"""Consent before reports, birth year, data notice, deleting the account, nickname
filter and reports. Every request stays in Chromium. Run after build.py --web and
python legal_pages.py --preview.
"""
import json
import os
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

import local_play  # opens fresh profiles at the first return to the office

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://akrobacjum.github.io/yatd-4da7ul8eap/'
OUT = os.environ.get('YATD_LEGAL')
TAG = 'Mrok#0042'
AGE, SHARE, OLD = 'yatd-age-v1', 'yatd-share-test-2', 'yatd-share-test-1'
UUID = r'[0-9a-f-]{36}'


class Server:
    """Cloud and friends in memory. knows_delete: whether the new action exists."""
    def __init__(self, knows_delete=False):
        self.knows_delete, self.calls, self.reports, self.errors = knows_delete, [], [], []
        self.versions, self.fail_after = [], None
        self.friends = dict(friends=[self.person(1, 'Zofia'), self.person(2, 'Kurwiszon')],
                            incoming=[self.person(3, 'Bartek')], outgoing=[self.person(4, 'Ola')])

    @staticmethod
    def person(n, nick):
        return dict(id=f'{n:032x}', nick=nick, xp=0, avatar=0, frame=0, runs=1, bestWave=2, topUses=[])

    def fill(self, data):
        self.versions = [dict(revision=n, at=1800000000000 + n, op='0' * 32, data=data) for n in range(5, 9)]

    def handle(self, route):
        request = route.request
        name = request.url.split('?')[0]
        if request.method == 'GET':
            path = {SITE: ROOT / 'web.html', SITE + 'usun-konto.html': ROOT / 'dist/usun-konto.html',
                    SITE + 'prywatnosc.html': ROOT / 'dist/prywatnosc.html'}.get(name)
            if path:
                return route.fulfill(path=path, content_type='text/html; charset=utf-8')
            if name.endswith('web_config.json'):
                return route.fulfill(json=dict(url='https://script.google.com/macros/s/test/exec', token='x'))
            return route.fulfill(status=204)
        message = json.loads(request.post_data)
        if 'script.google.com' in name:
            self.reports.append(message)
            return route.fulfill(status=200, body='ok')
        action = message['action']
        self.calls.append(action + (':' + message['command'] if action == 'friends' else ''))
        head = {'Access-Control-Allow-Origin': '*'}
        fail = lambda status, error: route.fulfill(status=status, headers=head, json=dict(ok=False, error=error))
        if self.fail_after is not None and len(self.calls) > self.fail_after:
            return route.abort('internetdisconnected')
        if message.get('tag') != TAG or not self.versions:
            return fail(404, 'not_found')
        if action == 'delete':
            if not self.knows_delete:
                return fail(400, 'invalid')
            self.versions = []
            return route.fulfill(headers=head, json=dict(ok=True, deleted=True, op=message['op']))
        if action == 'friends':
            for rows in self.friends.values():
                rows[:] = [r for r in rows if r['id'] != message.get('id')]
            return route.fulfill(headers=head, json=dict(ok=True, socialNick='Mrok', **self.friends))
        if action == 'save':
            if message['base'] != self.versions[-1]['revision']:
                return fail(409, 'conflict')
            assert message['data']['office']['identity']['nick'] == 'Mrok'
            self.versions.append(dict(revision=message['base'] + 1, at=1800000000100, op=message['op'], data=message['data']))
            del self.versions[:-4]
        now = self.versions[-1]
        out = dict(ok=True, tag=TAG, op=now['op'], revision=now['revision'], at=now['at'],
                   versions=[dict(revision=v['revision'], at=v['at']) for v in self.versions])
        if action == 'load':
            out['data'] = now['data']
        route.fulfill(headers=head, json=out)


def open_page(browser, server, stored=None, size=(390, 844), lang='pl-PL', url=SITE, first=False):
    touch = size[0] < 1000
    page = browser.new_page(viewport=dict(width=size[0], height=size[1]), locale=lang, is_mobile=touch, has_touch=touch,
                            service_workers='block', reduced_motion='reduce', device_scale_factor=2 if OUT else 1)
    page.set_default_timeout(10000)
    page.on('pageerror', lambda e: server.errors.append(e.stack))
    page.route('**/*', server.handle)
    page.goto(url)
    if url == SITE:
        if stored is not None:
            page.evaluate('rows=>{localStorage.clear();for(const k in rows)localStorage.setItem(k,rows[k])}', stored)
            page.reload()
        page.wait_for_selector('#yd-start:enabled')
    return page


def shot(page, name):
    if OUT:
        Path(OUT).mkdir(parents=True, exist_ok=True)
        page.wait_for_timeout(150)
        page.screenshot(path=str(Path(OUT) / (name + '.png')))


def get(page, key):
    return page.evaluate('k=>localStorage.getItem(k)', key)


def fits(page, selector):
    """The window stays on the screen, and only its own text part scrolls."""
    assert page.evaluate("""s=>{const n=document.querySelector(s),r=n.getBoundingClientRect();
        const wide=[...n.querySelectorAll('button,p,label,select')].every(x=>x.scrollWidth<=x.clientWidth+1||getComputedStyle(x).display==='inline');
        const shown=[...n.querySelectorAll('footer button')].every(x=>{const b=x.getBoundingClientRect();return b.bottom<=innerHeight&&b.right<=innerWidth&&b.height>=40});
        return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1&&wide&&shown}""", selector), selector


PLAYED = {'yatd-notice-v1': '0.38.2', 'yatd-news-v1': '0.38.2', 'yatd-office-tour-v1': 'done'}


def year(page, years_ago):
    now = page.evaluate('new Date().getFullYear()')
    page.select_option('#yd-birth-year', str(now - years_ago))
    page.click('#yd-age-next')


def consent(browser):
    old_id = '11111111-2222-3333-4444-555555555555'
    for size in ((390, 844), (320, 568), (568, 320), (844, 390), (1366, 768)):
        for lang in ('pl-PL', 'en-GB'):
            server = Server()
            page = open_page(browser, server, {**PLAYED, OLD: old_id}, size, lang)
            # The old automatic identifier is not a consent.
            assert get(page, SHARE) == 'ask' and get(page, OLD) == 'off'
            page.click('#yd-start')
            page.wait_for_selector('#yd-birth-year')
            fits(page, '.yd-consent')
            assert page.locator('#yd-age-next').is_disabled() and not page.locator('#yd-consent-yes').count()
            assert page.evaluate('window.yatdBack()') is False and page.locator('#yd-birth-year').is_visible()
            shot(page, f'rok-{lang[:2]}-{size[0]}')
            year(page, 30)
            page.wait_for_selector('#yd-consent-yes')
            fits(page, '.yd-consent')
            boxes = [page.locator('#yd-consent-' + k).bounding_box() for k in ('no', 'yes')]
            assert abs(boxes[0]['width'] - boxes[1]['width']) < 1 and boxes[0]['height'] == boxes[1]['height']
            page.mouse.move(1, 1)
            styles = page.evaluate("['no','yes'].map(k=>{const s=getComputedStyle(document.querySelector('#yd-consent-'+k));return [s.background,s.color,s.border,s.fontSize].join()})")
            assert styles[0] == styles[1], styles
            shot(page, f'zgoda-{lang[:2]}-{size[0]}')
            page.click('#yd-consent-info')
            page.wait_for_selector('#yd-data-info[open]')
            fits(page, '#yd-data-info')
            shot(page, f'informacja-{lang[:2]}-{size[0]}')
            assert page.evaluate('window.yatdBack()')
            page.wait_for_selector('#yd-data-info', state='detached')
            assert get(page, SHARE) == 'ask'
            page.click('#yd-consent-no')
            page.wait_for_selector('#yd-contracts')
            assert get(page, SHARE) == 'off'
            page.reload()
            page.click('#yd-start')
            page.wait_for_selector('#yd-contracts')
            assert not page.locator('.yd-consent').count() and not server.reports and not server.errors, server.errors
            page.close()
    cases = [('agreed', 30, 'yes', UUID), ('exactly 17 years', 17, 'yes', UUID), ('16 years, maybe still 15', 16, None, 'ask'),
             ('child', 10, None, 'ask'), ('unsaid', None, None, 'ask')]
    for name, age, answer, value in cases:
        server = Server()
        page = open_page(browser, server, dict(PLAYED))
        page.click('#yd-start')
        page.wait_for_selector('#yd-birth-year')
        if age is None:
            page.click('#yd-age-skip')
        else:
            year(page, age)
        if answer:
            page.click('#yd-consent-' + answer)
        page.wait_for_selector('#yd-contracts')
        assert re.fullmatch(value, get(page, SHARE)), (name, get(page, SHARE))
        band = get(page, AGE)
        now = page.evaluate('new Date().getFullYear()')
        assert band == ('adult' if answer else 'unsaid' if age is None else f'child-{now - age + 17}'), band
        assert str(now - (age or 0)) not in json.dumps(server.calls + server.reports)
        page.click('#yd-settings')
        page.click('#yd-opt-reports')
        toggle = page.locator('#yd-share-tests')
        if age is not None and not answer:
            assert not toggle.count() and page.locator('#yd-privacy').is_visible()
            shot(page, 'ustawienia-dziecko')
        elif answer:
            assert toggle.get_attribute('aria-pressed') == 'true'
            toggle.click()
            assert get(page, SHARE) == 'off'
            toggle.click()
            assert re.fullmatch(UUID, get(page, SHARE))
            shot(page, 'ustawienia-dane')
        else:   # asked again only when the player wants the reports
            assert toggle.get_attribute('aria-pressed') == 'false'
            toggle.click()
            page.wait_for_selector('#yd-consent-window #yd-birth-year')
            fits(page, '#yd-consent-window')
            year(page, 20)
            page.click('#yd-consent-yes')
            page.wait_for_selector('#yd-consent-window', state='detached')
            assert toggle.get_attribute('aria-pressed') == 'true' and re.fullmatch(UUID, get(page, SHARE))
        assert not server.reports and not server.errors, server.errors
        page.close()
        print('PASS consent:', name, flush=True)
    # An earlier refusal is respected without another question. A band that has lapsed is asked again.
    server = Server()
    page = open_page(browser, server, {**PLAYED, OLD: 'off'})
    page.click('#yd-start')
    page.wait_for_selector('#yd-contracts')
    assert get(page, SHARE) == 'off'
    page.evaluate("([a,s])=>{localStorage.setItem(a,'child-2020');localStorage.setItem(s,'ask')}", [AGE, SHARE])
    page.reload()
    page.click('#yd-start')
    page.wait_for_selector('#yd-birth-year')
    # Even a planted identifier sends nothing without the age.
    page.evaluate("([a,s])=>{localStorage.setItem(a,'child-2999');localStorage.setItem(s,crypto.randomUUID())}", [AGE, SHARE])
    page.reload()
    page.click('#yd-start')
    page.wait_for_selector('#yd-contracts')
    page.click('#yd-settings')
    page.click('#yd-opt-reports')
    assert not page.locator('#yd-share-tests').count()
    page.close()
    print('PASS earlier refusal, lapsed age', flush=True)


def linked(**more):
    return {**PLAYED, OLD: 'off', 'yatd-office-v1': json.dumps(dict(coins=237, xp=500, identity=dict(nick='Mrok', avatar=0, frame=0))),
            'yatd-cloud-choice-v1': 'on',
            'yatd-cloud-v1': json.dumps(dict(tag=TAG, revision=8, at=1800000000000, fallback=False)), **more}


def office(page):
    page.click('#yd-start')
    page.wait_for_selector('#yd-contracts')


def delete(browser):
    for size in ((390, 844), (568, 320), (1366, 768)):
        for knows in (True, False):
            server = Server(knows)
            server.fill(dict(secret=1))
            page = open_page(browser, server, linked(**{'yatd-sent-reports-v1': '["run-a","run-b"]'}), size)
            office(page)
            page.click('#yd-settings')
            page.click('#yd-opt-reports')
            shot(page, f'ustawienia-konto-{size[0]}')
            page.click('#yd-privacy')
            assert page.inner_text('.yd-sent-reports') == 'run-a, run-b'
            page.click('#yd-data-close')
            page.click('#yd-delete-account')
            page.wait_for_selector('#yd-delete-window[open]')
            fits(page, '#yd-delete-window')
            shot(page, f'usun-konto-{size[0]}')
            assert not [c for c in server.calls if c == 'delete']
            page.click('#yd-delete-confirm')
            page.wait_for_selector('#yd-delete-confirm', state='detached', timeout=20000)
            fits(page, '#yd-delete-window')
            shot(page, f'usunieto-{size[0]}-{"nowy" if knows else "obecny"}-serwer')
            if knows:
                assert not server.versions
            else:
                assert len(server.versions) == 4 and all('secret' not in v['data'] and v['data']['office']['coins'] == 0 for v in server.versions)
                assert not any(server.friends.values())
            assert get(page, 'yatd-cloud-v1') is None and get(page, 'yatd-cloud-choice-v1') == 'off'
            page.click('.yd-sheet-back')
            page.wait_for_selector('#yd-start:enabled')
            before = len(server.calls)
            office(page)
            assert json.loads(get(page, 'yatd-office-v1'))['coins'] == 237   # the game on the device stays
            page.wait_for_timeout(1500)
            assert len(server.calls) == before and not server.errors, server.errors
            if not knows:
                # The empty entry is still a save the game accepts.
                page.evaluate('localStorage.clear()')
                page.reload()
                page.click('#yd-start')
                page.click('#yd-welcome-cloud')
                page.fill('#yd-welcome-tag', TAG)
                page.click('#yd-welcome-load')
                page.wait_for_selector('#yc-accept')
                assert not server.errors, server.errors
            page.close()
    # Nothing is lost when the network fails first, and a break half way says so.
    for after, unlinked in ((0, False), (4, True)):
        server = Server()
        server.fill(dict(secret=1))
        page = open_page(browser, server, linked())
        office(page)
        page.wait_for_timeout(500)
        server.fail_after = len(server.calls) + after
        page.click('#yd-settings')
        page.click('#yd-opt-reports')
        page.click('#yd-delete-account')
        page.click('#yd-delete-confirm')
        page.wait_for_selector('.yd-sheet-error')
        assert (get(page, 'yatd-cloud-v1') is None) == unlinked
        server.fail_after = None
        page.click('#yd-delete-confirm')
        page.wait_for_selector('#yd-delete-confirm', state='detached', timeout=20000)
        assert all('secret' not in v['data'] for v in server.versions)
        page.close()
    print('PASS account deletion in the game, new and present server, lost network', flush=True)


def pages(browser):
    for knows in (True, False):
        for lang in ('pl-PL', 'en-GB'):
            server = Server(knows)
            server.fill(dict(secret=1))
            page = open_page(browser, server, url=SITE + 'usun-konto.html', lang=lang)
            assert page.locator('html').get_attribute('lang') == lang[:2]
            assert page.locator('#go').is_disabled()
            shot(page, 'strona-usuwania-' + lang[:2])
            page.fill('#tag', 'Mrok')
            page.check('#sure')
            page.click('#go')
            assert not server.calls and page.locator('#status.bad').count()
            page.fill('#tag', 'Obcy#1111')
            page.click('#go')
            # The page's own rules forbid eval, so a polled wait_for_function fails here whenever the answer is not there at once.
            page.locator('#status').filter(has_text=re.compile('Nie ma takiego|No such')).wait_for()
            assert server.versions[-1]['data'] == dict(secret=1)
            page.fill('#tag', TAG)
            page.click('#go')
            page.wait_for_selector('#status.good', timeout=20000)
            assert all('secret' not in v['data'] for v in server.versions) and (not knows or not server.versions)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.goto(SITE + 'prywatnosc.html')
            text = page.inner_text('main')
            assert '{' not in text and 'kontakt@example.com' in text and '—' not in text
            shot(page, 'strona-prywatnosci-' + lang[:2])
            assert not server.errors, server.errors
            page.close()
    print('PASS public pages', flush=True)


BAD = ['Kurwa', 'k u r w a', 'K.u.r.w.a', 'KUUURWA', 'kurwiszon99', 'Chuj', 'h i t l e r', 'H1tler', 'Jebać', 'Pedał', 'n1gger',
       'FUCK you', 'fück', 'Shit', 'xX_Pizda_Xx', 'Аdolf Hitlеr', 'Nazi', 'user1488', 'Cipa', 'sh1t', 'Gówno']
GOOD = ['Overlord', 'Żar', 'Łotrzyk 7', 'Night Owl', 'Baku Rwanda', 'Ignazio', 'Principal', 'Scunthorpe', 'Shiitake', 'Pedal Pusher', 'Fagot',
        'Grape', 'Suki', 'Sukces', 'Mrok', 'Nigeria', 'Niger', 'Kurier', 'Jerzy', 'Isis', 'Dickens', 'Żaba 🐉', '李小龍', 'Zofia', 'A B C', 'Raper', 'Cipher', 'Hektor', '1410']


def nicks(browser):
    server = Server()
    server.fill(dict(secret=1))
    page = open_page(browser, server, dict(PLAYED))
    source = (ROOT / 'src/nicks.js').read_text(encoding='utf8')
    source = source[:source.index('  const ydNickRefusal')]
    result = page.evaluate('([code,list])=>{const f=Function(code+";return ydNickAllowed")();return list.map(x=>f(x))}', [source, BAD + GOOD])
    wrong = [n for n, ok in zip(BAD + GOOD, result) if ok != (n in GOOD)]
    assert not wrong, wrong
    page.close()
    # A new player can't take such a name.
    page = open_page(browser, server, {})
    page.click('#yd-start')
    page.fill('#yd-welcome-nick', 'Kurwa')
    page.click('#yd-welcome-local')
    assert page.locator('#yd-welcome-nick').is_visible() and 'Wybierz inny' in page.inner_text('.yd-welcome')
    shot(page, 'nick-powitanie')
    page.fill('#yd-welcome-nick', 'Kurier')
    page.click('#yd-welcome-local')
    page.wait_for_selector('#yd-birth-year')
    page.close()
    for size in ((390, 844), (568, 320), (1366, 768)):
        server.reports.clear()
        server.fill(dict(secret=1))
        page = open_page(browser, server, linked(), size)
        office(page)
        page.click('#yd-friends')
        page.wait_for_selector('.yf-person')
        rows = page.inner_text('#yf-list')
        assert 'Kurwiszon' not in rows and 'K***' in rows and 'Zofia' in rows
        page.click('.yf-open >> nth=1')
        page.wait_for_selector('#yf-report')
        shot(page, f'profil-znajomego-{size[0]}')
        page.click('#yf-report')
        page.wait_for_selector('#yd-nick-report[open]')
        fits(page, '#yd-nick-report')
        assert page.locator('#yd-nick-send').is_disabled()
        page.check('#yd-nick-vulgar')
        page.fill('#yd-nick-note', 'mój tag Mrok#0042')
        shot(page, f'zglos-nick-{size[0]}')
        page.click('#yd-nick-send')
        page.wait_for_selector('#yd-nick-send', state='detached')
        (report,) = server.reports
        assert report['c'] == 'nicks' and re.fullmatch(UUID, report['id'])
        body = report['d']
        assert body['nick'] == 'Kurwiszon' and body['reason'] == 'vulgar' and body['note'] == 'mój tag Mrok#****'
        assert '0042' not in json.dumps(report)
        assert page.evaluate('window.yatdBack()')
        page.click('#yf-back')
        page.click('#yf-incoming')
        row = page.locator('.yf-person')
        assert row.locator('[data-action=report]').is_visible()
        assert page.evaluate("[...document.querySelectorAll('.yf-person button')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth)")
        shot(page, f'zaproszenie-{size[0]}')
        assert not server.errors, server.errors
        page.close()
    print('PASS nickname filter, cover and report', flush=True)


def shop(browser):
    """Prices in the player's currency, no ruby price for ad removal, no blind paid swap."""
    host = """window.yatdNativeStore={platform:'android',prices:{rubies_5:'5,49 zł'},refreshPrice:2,adConsent:()=>true,
      verifiedAccount:async()=>({rubies:9,noAds:false}),exchangeQuest:async o=>{(window.orders??=[]).push(o);return {...o,granted:true}}}"""
    cases = [('pl-PL', 'Europe/Warsaw', (390, 844), '4,99\xa0zł', '19,99\xa0zł', '299,99\xa0zł'), ('de-DE', 'Europe/Berlin', (1366, 768), '€0.99', '€3.99', '€59.99'),
             ('en-US', 'America/New_York', (568, 320), '$0.99', '$3.99', '$59.99'), ('pl-PL', 'Europe/Warsaw', (320, 568), '4,99\xa0zł', '19,99\xa0zł', '299,99\xa0zł')]
    for locale, zone, size, first, quiet, last in cases:
        for native in (False, True):
            server = Server()
            page = browser.new_page(viewport=dict(width=size[0], height=size[1]), locale=locale, timezone_id=zone, service_workers='block',
                                    reduced_motion='reduce', device_scale_factor=2 if OUT else 1)
            page.set_default_timeout(10000)
            page.on('pageerror', lambda e: server.errors.append(e.stack))
            page.route('**/*', server.handle)
            if native:
                page.add_init_script(host)
            page.goto(SITE)
            page.evaluate('rows=>{for(const k in rows)localStorage.setItem(k,rows[k])}', {**PLAYED, OLD: 'off', SHARE: 'off'})
            page.reload()
            office(page)
            page.click('#yd-store')
            page.wait_for_selector('.vault-pack')
            prices = page.locator('.vault-cost').evaluate_all('a=>a.map(n=>n.firstChild.textContent)')
            assert prices == ['5,49 zł' if native else first, *prices[1:5], last, quiet], prices
            assert not page.locator('#vault-no-ads .of-gem').count()
            assert page.evaluate("[...document.querySelectorAll('.vault-cost,.vault-note,.vault-pack')].every(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().bottom<=innerHeight)")
            assert page.evaluate("""(()=>{const box=document.querySelector('#vault-no-ads').getBoundingClientRect(),r=[...document.querySelectorAll('#vault-no-ads>span')].map(n=>n.getBoundingClientRect());
                return r.every(a=>a.top>=box.top-1&&a.bottom<=box.bottom+1)&&(r[0].right<=r[1].left+1||r[0].bottom<=r[1].top+1)})()"""), size
            shot(page, f'sklep-{locale[:2]}-{size[0]}')
            page.click('#yd-back')
            if native:
                page.click('#yd-contracts')
                page.click('text=/Zmień zlecenie|Swap contract/ >> nth=0')
                note = page.inner_text('.of-refresh-note p')
                name = re.search('(?:Dostaniesz|You will get): (.+?)[.?!]', note).group(1)
                assert re.search('około|about', note)
                shot(page, f'zamiana-{locale[:2]}-{size[0]}')
                page.click('[id^=of-rubies-]')
                page.wait_for_selector('.of-refresh-note', state='detached')
                assert name in page.inner_text('#card') and len(page.evaluate('orders')) == 1
            assert not server.errors, server.errors
            page.close()
    print('PASS shop prices by country, store price first, paid swap shown before paying', flush=True)


if __name__ == '__main__':
    parts = dict(consent=consent, delete=delete, pages=pages, nicks=nicks, shop=shop)
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for part in sys.argv[1:] or parts:
            parts[part](chromium)
        chromium.close()
