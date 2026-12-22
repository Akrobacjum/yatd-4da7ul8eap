"""Pass the sync repository path. All browser requests use disposable local data."""
import json
import os
import re
import sys
from pathlib import Path
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright
from auto_cloud import Sync, device, click, wait_link, state


class Real(Sync):
    def __init__(self):
        super().__init__()
        script = Path(__file__).with_name('friends_worker.mjs')
        self.worker = Popen(['node', '--experimental-strip-types', script, Path(sys.argv[1]).resolve()],
                            stdin=PIPE, stdout=PIPE, text=True)
        self.rejections = []

    def serve(self, route, build):
        request = route.request
        if not request.url.endswith('/sync/v1'):
            return super().serve(route, build)
        message = json.loads(request.post_data)
        org = request.headers['origin']
        self.worker.stdin.write(json.dumps({'body': request.post_data, 'origin': org})+'\n')
        self.worker.stdin.flush()
        resp = json.loads(self.worker.stdout.readline())
        body = json.loads(resp['body'])
        assert resp['headers']['access-control-allow-origin'] == org
        if message['action'] == 'friends':
            assert '#' not in message.get('target', '')
            assert not re.search(r'#\d{4}', resp['body']) and 'data' not in body and 'tag' not in body
        if resp['status'] != 200:
            self.rejections.append(body['error'])
        route.fulfill(**resp)


def setup(browser, server, build, nick, suffix, taken=False):
    p = device(browser, server, build)
    p.evaluate("""([nick,suffix,taken])=>{
        localStorage.setItem('yatd-share-test-1','off');
        localStorage.setItem('yatd-office-tour-v1',taken?'pending':'done');
        localStorage.setItem('yatd-office-v1',JSON.stringify({coins:237,identity:{nick,avatar:3,frame:0}}));
        for(const k of ['notice','news'])localStorage.setItem('yatd-'+k+'-v1','1.35.9');
        localStorage.setItem('yatd-player-suffix-v1',suffix);
    }""", [nick, suffix, taken])
    p.reload()
    click(p, 'yd-start', 'yd-news-cloud')
    if taken:
        p.wait_for_selector('#yd-intro',state='attached')
        p.wait_for_selector('#yc-local')
        assert not state(p)['link'] and state(p)['wallet'][0] == 237
        nick = 'Róg'
        p.fill('#yc-nick', nick)
        click(p, 'yc-create')
    wait_link(p, tag=nick+suffix)
    if taken:
        click(p, 'yd-skip-intro')
    p.wait_for_selector('#yd-friends')
    return p


def read(p, *ids):
    click(p, *ids)
    p.wait_for_selector('#yd-friends-window[aria-busy=false]')
    return p.locator('.yf-person strong').all_text_contents()


def act(p, key):
    p.locator('[data-action='+key+']').click()
    return read(p)


def invite(p, name):
    p.fill('#yf-nick', name)
    return read(p, 'yf-invite')


def test(b, s):
    web = setup(b, s, 'web', 'Dawid', '#0042')
    mob = setup(b, s, 'android', 'Iskra', '#0022')
    pc = setup(b, s, 'desktop', 'ISKRA', '#4584', True)
    assert s.rejections == ['nickname_taken']
    assert read(web, 'yd-friends') == []
    assert invite(web, 'róg#4584') == ['Róg']
    assert read(mob, 'yd-friends', 'yf-incoming') == []
    pc.reload()
    click(pc, 'yd-start')
    pc.wait_for_selector('#yd-friends[data-claims="1"]')
    assert read(pc, 'yd-friends', 'yf-incoming') == ['Dawid']
    assert act(pc, 'accept') == ['Dawid']
    assert not pc.locator('#yd-friends').get_attribute('data-claims')
    assert read(web, 'yf-refresh', 'yf-friends') == ['Róg']
    assert invite(mob, 'dawid') == ['Dawid']
    assert read(web, 'yf-refresh', 'yf-incoming') == ['Iskra']
    assert sorted(act(web, 'accept')) == ['Iskra', 'Róg']
    assert act(pc, 'confirm') == ['Dawid'] and act(pc, 'remove') == []
    assert read(web, 'yf-refresh') == ['Iskra']
    assert invite(web, 'Róg') == ['Róg'] and act(web, 'cancel') == []
    assert invite(pc, 'Dawid') == ['Dawid']
    assert read(web, 'yf-refresh', 'yf-incoming') == ['Róg']
    assert act(web, 'decline') == []
    assert mob.evaluate('window.yatdBack()')
    mob.locator('#yd-friends-window').wait_for(state='detached')
    for p in (pc, web, mob):
        assert state(p)['wallet'][0] == 237 and state(p)['link']['revision'] == 1
    print('PASS unique names, collision during tutorial, case, NFC, accept, decline, cancel, remove, badge, back')
    legacy = device(b, s, 'android')
    click(legacy, 'yd-start', 'yd-welcome-cloud')
    legacy.fill('#yc-code', 'Goblin')
    click(legacy, 'yc-load')
    legacy.locator('#yc-error').wait_for()
    assert not state(legacy)['link']
    legacy.fill('#yc-code', 'Goblin#2222')
    click(legacy, 'yc-load', 'yc-accept', 'yd-start')
    if legacy.locator('#yd-news-go').is_visible():
        click(legacy, 'yd-news-go')
    assert read(legacy, 'yd-friends') == []
    assert invite(legacy, 'Dawid') == []
    assert s.rejections[-1] == 'nickname_taken'
    assert invite(legacy, 'Grot') == []
    assert legacy.locator('#yf-hint strong').text_content() == 'Grot'
    assert invite(web, 'Goblin') == [] and s.rejections[-1] == 'ambiguous'
    assert invite(web, 'grot') == ['Grot']
    assert read(legacy, 'yf-refresh', 'yf-incoming') == ['Dawid']
    assert act(legacy, 'accept') == ['Dawid']
    assert state(legacy)['link']['tag'] == 'Goblin#2222'
    assert state(legacy)['wallet'][0] == 237
    assert s.rejections == ['nickname_taken','nickname_taken','ambiguous'] and not s.errors, s.errors
    print('PASS old duplicate, original full tag required, invitation nickname, save unchanged')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        server = Real()
        try:
            test(browser, server)
        finally:
            server.worker.stdin.close()
            server.worker.wait(timeout=10)
            browser.close()
