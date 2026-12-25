"""Two independent devices, one in-memory cloud. Run after python build.py --web.
All requests, including the Pages document, are intercepted before navigation.
"""
import json
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import answer_consent

import local_play  # opens fresh profiles at the first return to the office

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://akrobacjum.github.io/yatd-4da7ul8eap/'
NICK = 'Żar'
TAG = NICK + '#0042'
PRIVATE = 'qa-local-only-'


class Cloud:
    def __init__(self):
        self.versions = []
        self.calls = []
        self.errors = []
        self.stale = False
        self.offline = False

    def handle(self, route, device):
        request = route.request
        if request.url == SITE:
            return route.fulfill(path=ROOT/'web.html', content_type='text/html; charset=utf-8')
        if request.url.startswith(SITE) and request.url.endswith(('.webmanifest', '.png')):
            return route.fulfill(status=204)
        if not request.url.endswith('/sync/v1') or request.method != 'POST':
            self.errors.append('Unexpected request ' + request.url)
            return route.abort()
        message = json.loads(request.post_data)
        action = message['action']
        self.calls.append((device, action))
        if not request.headers.get('content-type', '').startswith('text/plain'):
            self.errors.append('Cloud request requires a preflight')
        if request.headers.get('referer') or request.headers.get('cookie'):
            self.errors.append('Request leaked referring page or cookies')
        if PRIVATE in json.dumps(message):
            self.errors.append('Device state or reporting consent included in cloud request')
        if self.offline:
            return route.abort('internetdisconnected')

        def reply(status=200, **body):
            route.fulfill(status=status, headers={'Access-Control-Allow-Origin': '*'},
                          json={'ok': status == 200, **body})

        if action == 'create':
            if self.versions or message['nick'] != NICK:
                return reply(400, error='invalid')
        elif message.get('tag') != TAG or not self.versions:
            return reply(404, error='not_found')
        if action == 'save' and message.get('base') != len(self.versions):
            return reply(409, error='conflict')
        if action in ('create', 'save'):
            self.versions.append(dict(revision=len(self.versions)+1, at=int(time.time()*1000),
                                      op=message['op'], data=message['data']))
        elif action not in ('head', 'load'):
            return reply(400, error='invalid')
        # Make the race deterministic even if Chromium fires a focus check.
        # The old device's last observed head predates the other device's edit.
        history = self.versions[:1] if self.stale and device == 'phone' and action == 'head' else self.versions[-4:]
        item = history[-1]
        versions = [dict(revision=v['revision'], at=v['at']) for v in reversed(history)]
        result = {}
        if action == 'load':
            revision = message.get('revision') or item['revision']
            loaded = next((v for v in history if v['revision'] == revision), None)
            if not loaded:
                return reply(404, error='not_found')
            result = dict(loadedRevision=loaded['revision'], data=loaded['data'])
        return reply(tag=TAG, revision=item['revision'], at=item['at'], op=item['op'], versions=versions,
                     **result)


SHOTS = os.environ.get('YATD_SCREENSHOTS')


def device(browser, cloud, name):
    mobile = name == 'phone'
    context = browser.new_context(
        viewport=dict(width=390, height=844) if mobile else dict(width=1280, height=720),
        locale='pl-PL' if mobile else 'en-US', is_mobile=mobile, has_touch=mobile,
        service_workers='block', reduced_motion='reduce')
    context.route('**/*', lambda route: cloud.handle(route, name))
    page = context.new_page()
    page.on('pageerror', lambda e: cloud.errors.append(e.stack))
    page.set_default_timeout(12000)
    page.goto(SITE)
    return page


def click(page, *ids):
    for ident in ids:
        page.locator('#' + ident).click()


def wait_link(page, **expected):
    # Keep the release CSP active. wait_for_function uses eval in Chromium.
    deadline = time.monotonic() + 12
    while True:
        current = page.evaluate("JSON.parse(localStorage.getItem('yatd-cloud-v1'))")
        if current and expected.items() <= current.items():
            return
        if time.monotonic() > deadline:
            raise AssertionError((expected, current))
        page.wait_for_timeout(100)


def state(page):
    return page.evaluate("""() => {
      const read = key => JSON.parse(localStorage.getItem(key));
      const office = read('yatd-office-v1'), raid = read('yatd-preview-v3-raid-v1');
      return {link:read('yatd-cloud-v1'), identity:office?.identity,
        choice:localStorage.getItem('yatd-cloud-choice-v1'), notice:localStorage.getItem('yatd-notice-v1'),
        news:localStorage.getItem('yatd-news-v1'),
        wallet:office && [office.coins, office.earnedRubies, office.xp],
        collection:office?.collection, claimed:office?.claimed,
        medals:read('yatd-medals-v1'), best:read('yatd15-best'), records:read('yatd15-records'),
        run:read('yatd-preview-v3')?.run.id, raid:raid?.id,
        sharing:localStorage.getItem('yatd-share-test-2'), device:localStorage.getItem('yatd-device')};
    }""")


def returning_player(phone):
    phone.evaluate("""([nick,marker]) => {
        const put = (k,v) => localStorage.setItem(k, JSON.stringify(v));
        localStorage.setItem('yatd-office-tour-v1','done');
        localStorage.setItem('yatd-device',marker+'phone');
        localStorage.setItem('yatd-share-test-2',marker+'reports');
        put('yatd-office-v1', {xp:6750, coins:237, earnedRubies:8, identity:{nick,avatar:7,frame:2},
          collectionImported:true, collection:{cards:['cooldown'],fused:['cooldown'],runes:{fire:3}},
          claimed:['first'], runs:15, waves:42, bestWave:12, wins:3});
        localStorage.setItem('yatd-office-tour-v1','done');
        put('yatd-medals-v1',['defense']);
        put('yatd15-records',{best:9000,wave:12,wins:3,runs:15});
        put('yatd15-best',9000);
    }""", [NICK, PRIVATE])
    phone.reload()
    click(phone, 'yd-start', 'yd-welcome-local')
    answer_consent(phone)
    click(phone, 'yd-news-go', 'of-study', 'yd-setup', 'yd-begin')
    phone.evaluate("""() => {
      const t=__yatd;
      t.startWave();
      for(let i=0;i<20;i++) t.step(.05);
      window.yatdSuspend();
    }""")
    phone.reload()
    click(phone, 'yd-start')
    before = state(phone)
    assert before['run'] and before['run'] == before['raid']
    assert before['wallet'] == [237, 8, 13500]
    assert before['identity'] == dict(nick=NICK, avatar=7, frame=2)
    assert before['collection']['runes']['fire'] == 3 and before['claimed'] == ['first']
    return before


def enter(page):
    click(page, 'yd-start')
    answer_consent(page)
    if page.locator('#yd-news-go').is_visible():click(page, 'yd-news-go')
    assert not page.locator('#yd-skip-intro').count()
    assert page.locator('#yd-profile .profile-name').text_content() == TAG


def preview_first(page, tag=TAG, keyboard=False):
    local = state(page)
    # The tag turns green once the cloud knows it, and any edit takes that back.
    colour = "getComputedStyle(document.querySelector('#yd-welcome-tag')).color"
    page.fill('#yd-welcome-tag', tag[:-1])
    plain = page.evaluate(colour)
    page.fill('#yd-welcome-tag', tag)
    page.locator('#yd-welcome-tag.yd-tag-found').wait_for()
    if SHOTS: page.screenshot(path=f'{SHOTS}/tag-{page.viewport_size["width"]}.png')
    assert page.evaluate(colour) != plain and not page.locator('#yd-cloud-window').count()
    page.fill('#yd-welcome-tag', tag[:-1])
    assert page.evaluate(colour) == plain
    page.fill('#yd-welcome-tag', tag)
    if keyboard:
        page.press('#yd-welcome-tag', 'Enter')
    else:
        click(page, 'yd-welcome-load')
    page.locator('#yc-accept').wait_for()
    assert page.inner_text('#yc-tag') == tag
    expected = 2 if local['wallet'] or local.get('run') else 1
    assert page.locator('.yc-summary').count() == expected
    assert not state(page)['link']


def back_first(page, tag=TAG):
    click(page, 'yc-back')
    page.locator('#yd-cloud-window').wait_for(state='detached')
    assert page.locator('#yd-welcome-tag').is_visible()
    assert page.input_value('#yd-welcome-tag') == tag
    assert not state(page)['link']


def restore_new(page):
    # A new visitor can load a save on the welcome screen, before the tutorial.
    page.locator('#yd-start:not([disabled])').wait_for()
    click(page, 'yd-start', 'yd-welcome-cloud')
    before = state(page)
    preview_first(page, keyboard=True)
    assert state(page) == before
    back_first(page)
    assert state(page) == before
    preview_first(page)
    assert state(page) == before
    click(page, 'yc-accept')
    enter(page)


def first_visit(browser):
    cloud = Cloud()
    phone = device(browser, cloud, 'phone')
    click(phone, 'yd-start')
    phone.fill('#yd-welcome-nick', NICK)
    click(phone, 'yd-welcome-cloud')
    before = state(phone)
    # A missing digit is rejected locally. A complete, unknown tag is a
    # read-only lookup and never becomes the new player's nickname.
    phone.fill('#yd-welcome-tag', TAG[:-1])
    click(phone, 'yd-welcome-load')
    error = phone.locator('#yd-welcome-error')
    error.wait_for()
    malformed = error.inner_text().strip()
    assert malformed and not cloud.calls and state(phone) == before
    phone.fill('#yd-welcome-tag', NICK+'#9000')
    phone.wait_for_timeout(900)
    # Looked up once while typing. Unknown, so it does not turn green.
    assert cloud.calls == [('phone','head')] and not phone.locator('.yd-tag-found').count()
    assert not phone.locator('#yd-welcome-error').inner_text()
    with phone.expect_response(lambda r: r.url.endswith('/sync/v1') and r.status == 404):
        click(phone, 'yd-welcome-load')
    error.wait_for()
    assert error.inner_text().strip() not in ('', malformed)
    assert cloud.calls == [('phone','head'),('phone','load')] and state(phone) == before
    assert not phone.locator('#yc-accept').count()
    click(phone, 'yd-welcome-new')
    assert phone.input_value('#yd-welcome-nick') == NICK
    click(phone, 'yd-welcome-go')
    answer_consent(phone)
    assert not phone.locator('#yd-news-cloud,#yd-news-go').count()
    wait_link(phone, tag=TAG)
    assert [action for _,action in cloud.calls if action in ('create','save')] == ['create']
    office=cloud.versions[0]['data']['office']
    assert all(len(office[kind]['slots'])==3 for kind in ('daily','weekly'))
    phone.locator('#yd-intro[data-step="1"]').wait_for()
    assert phone.locator('#yd-profile .profile-name').text_content() == TAG
    phone.context.close()
    assert not cloud.errors, cloud.errors


def outfit(page, avatar):
    click(page, 'yd-profile')
    field = page.locator('#yd-profile-nick')
    assert field.input_value() == TAG and not field.is_editable()
    page.evaluate("""() => {
        Object.defineProperty(navigator,'clipboard',
            {configurable:true, value:{writeText:async text=>{window.copied=text}}});
    }""")
    click(page, 'yd-profile-copy')
    assert page.evaluate('window.copied') == TAG
    page.evaluate("""() => {
        Object.defineProperty(navigator,'clipboard',{value:null});
        document.execCommand = () => false;
    }""")
    click(page, 'yd-profile-copy')
    assert field.evaluate('e => e.value.slice(e.selectionStart, e.selectionEnd)') == TAG
    click(page, 'yd-avatar-' + str(avatar), 'yd-profile-save')
    page.locator('#yd-profile-window').wait_for(state='detached')


def test():
    cloud = Cloud()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        first_visit(browser)
        phone = device(browser, cloud, 'phone')
        original = returning_player(phone)
        click(phone, 'yd-profile', 'yd-profile-cloud', 'yc-create')
        phone.locator('#yc-accept').wait_for()
        assert not cloud.calls and not state(phone)['link']
        click(phone, 'yc-accept')
        assert phone.locator('#yc-tag').text_content() == TAG, cloud.errors
        click(phone, 'yc-done')
        enter(phone)
        assert state(phone)['link']['revision'] == 1
        assert cloud.versions[0]['data']['raid']['id'] == original['run']
        assert not cloud.errors, cloud.errors

        desktop = device(browser, cloud, 'desktop')
        desktop.evaluate("""marker => {
            localStorage.setItem('yatd-share-test-2','off');
            localStorage.setItem('yatd-device',marker+'desktop');
            localStorage.setItem('yatd-office-v1',JSON.stringify({
              coins:71,earnedRubies:4,identity:{nick:'Local',avatar:2,frame:0}}));
            localStorage.setItem('yatd15-best','600');
            localStorage.setItem('yatd-medals-v1','["local"]');
        }""", PRIVATE)
        desktop.reload()
        assert state(desktop)['wallet'][0] == 71 and state(desktop)['best'] == 600
        restore_new(desktop)
        assert [action for name,action in cloud.calls if name=='desktop' and action!='head'] == ['load','load']
        assert len(cloud.versions) == 1
        restored = state(desktop)
        assert restored['link']['tag'] == TAG and restored['link']['revision'] == 1
        for key in ('identity', 'wallet', 'collection', 'claimed', 'medals', 'best', 'records', 'run', 'raid'):
            assert restored[key] == original[key], (key, restored[key], original[key])
        assert restored['sharing'] == 'off' and restored['device'] == PRIVATE+'desktop'

        # The second device wins. The stale edit must stay local until the
        # first player explicitly accepts the newer cloud data.
        cloud.stale = True
        outfit(desktop, 8)
        wait_link(desktop, revision=2)
        assert cloud.versions[-1]['data']['office']['identity']['avatar'] == 8
        with phone.expect_response(lambda r: r.url.endswith('/sync/v1') and r.status == 409):
            outfit(phone, 3)
        cloud.stale = False
        wait_link(phone, newer=2)
        assert state(phone)['identity']['avatar'] == 3 and len(cloud.versions) == 2
        # A newer remote version detected on the title screen must still
        # trigger a comparison prompt once the player enters the office.
        phone.reload()
        enter(phone)
        phone.locator('#yd-cloud-window').wait_for()
        click(phone, 'yc-load')
        phone.locator('#yc-accept').wait_for()
        assert state(phone)['identity']['avatar'] == 3
        click(phone, 'yc-accept')
        enter(phone)
        assert state(phone)['identity']['avatar'] == 8 and state(phone)['link']['revision'] == 2

        click(phone, 'yd-profile', 'yd-profile-cloud', 'yc-unlink', 'yc-accept')
        click(phone, 'yd-start')
        assert not state(phone)['link']
        assert phone.locator('#yd-profile .profile-name').text_content() == NICK+phone.evaluate("localStorage.getItem('yatd-player-suffix-v1')")
        assert state(phone)['raid'] == original['raid'] and state(phone)['wallet'] == original['wallet']

        # A local edit survives a failed upload. Chromium's online event
        # must resend the new frame without a manual push or a second edit.
        desktop.context.set_offline(True)
        cloud.offline = True
        with desktop.expect_event('requestfailed', predicate=lambda r: r.url.endswith('/sync/v1')):
            click(desktop, 'yd-profile', 'yd-profile-frames', 'yd-frame-1', 'yd-profile-save')
        pending = state(desktop)
        assert pending['identity']['frame'] == 1 and pending['link']['dirty']
        assert len(cloud.versions) == 2 and cloud.versions[-1]['data']['office']['identity']['frame'] == 2
        cloud.offline = False
        desktop.context.set_offline(False)
        wait_link(desktop, revision=3)
        assert cloud.versions[-1]['data']['office']['identity']['frame'] == 1

        # Restoring a backup is itself a new revision. Both intermediate
        # versions remain available and a preview alone must change neither copy.
        click(desktop, 'yd-profile', 'yd-profile-cloud', 'yc-history', 'yc-restore-1')
        desktop.locator('#yc-accept').wait_for()
        assert state(desktop)['identity']['avatar'] == 8 and len(cloud.versions) == 3
        click(desktop, 'yc-accept')
        enter(desktop)
        assert state(desktop)['link']['revision'] == 4 and len(cloud.versions) == 4
        assert cloud.versions[-1]['data'] == cloud.versions[0]['data']
        assert state(desktop)['identity'] == original['identity']
        click(desktop, 'of-study', 'start-continue')
        run, phase, seconds = desktop.evaluate('[__yatd.run.id, __yatd.fl.phase, __yatd.fl.time]')
        assert (run, phase) == (original['run'], 'raid') and seconds >= 0.99
        desktop.reload()
        click(desktop, 'yd-start', 'yd-settings', 'yd-opt-data', 'yd-reset-save', 'yd-reset-confirm')
        desktop.locator('#yd-start').wait_for()
        cleared = state(desktop)
        assert not cleared['link'] and not cleared['wallet'] and not cleared.get('run') and not cleared.get('raid')
        assert cleared['sharing'] == 'off'
        restore_new(desktop)
        assert state(desktop)['identity'] == original['identity'] and state(desktop)['wallet'] == original['wallet']
        assert state(desktop)['run'] == original['run']
        browser.close()
        assert not cloud.errors, cloud.errors
        print('PASS local cloud mock: first visit, validation, consent, restore, privacy, autosave, conflict, unlink, reconnect, history, raid and reset')


if __name__ == '__main__':
    test()
