"""Pass the sync repository path. All browser requests use disposable local data."""
import json
import os
import re
import sys
from pathlib import Path
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright
from local_play import answer_consent
import local_play  # keeps the storage of a file:// page over a reload
from auto_cloud import Sync, device, click, wait_link, state
from cloud import preview_first, back_first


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
        self.calls.append((build, message['action']))
        org = request.headers['origin']
        self.worker.stdin.write(json.dumps({'body': request.post_data, 'origin': org})+'\n')
        self.worker.stdin.flush()
        resp = json.loads(self.worker.stdout.readline())
        body = json.loads(resp['body'])
        assert resp['headers']['access-control-allow-origin'] == org
        if message['action'] == 'friends':
            assert '#' not in message.get('target', '')
            assert not re.search(r'#\d{4}', resp['body']) and 'data' not in body and 'tag' not in body
            for key in ('incoming', 'outgoing'):
                assert all(set(entry) == {'id', 'nick'} for entry in body.get(key, []))
        if resp['status'] != 200:
            self.rejections.append(body['error'])
        route.fulfill(**resp)


def setup(browser, server, build, nick, suffix, taken=False, host=False):
    p = device(browser, server, build)
    p.evaluate("""([nick,suffix,taken,host])=>{
        localStorage.setItem('yatd-share-test-2','off');
        localStorage.setItem('yatd-office-tour-v1',taken?'office':'done');
        const office = {coins:237,identity:{nick,avatar:3,frame:0}};
        if(host)Object.assign(office,{identity:{nick,avatar:11,frame:2},xp:18405,progressVersion:2,
            runs:57,bestWave:19,collection:{placements:{goblin:115,lpotion:85,pendulum:62,sapper:12}}});
        localStorage.setItem('yatd-office-v1',JSON.stringify(office));
        if(host)localStorage.setItem('yatd15-daily',JSON.stringify({
          v:1,last:new Date().toISOString().slice(0,10),streak:8,best:23,done:28,days:{}
        }));
        if(!taken)for(const k of ['notice','news'])localStorage.setItem('yatd-'+k+'-v1','1.35.9');
        localStorage.setItem('yatd-player-suffix-v1',suffix);
    }""", [nick, suffix, taken, host])
    p.reload()
    click(p, 'yd-start')
    if taken:
        p.fill('#yd-welcome-nick', nick)
        click(p, 'yd-welcome-go')
    else:
        click(p, 'yd-news-cloud')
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


def visit(p, host, server, touch=False):
    """A guest may walk around a friend's office without acquiring it."""
    before = state(p)
    office = p.evaluate("localStorage.getItem('yatd-office-v1')")
    start = len(server.calls)
    avatar = host.eval_on_selector('#yd-profile canvas', 'node => node.toDataURL()')
    row = p.locator('.yf-open')
    assert row.locator('.yd-streak').inner_text() == '8'
    assert host.locator('#yd-profile .yd-streak').inner_text() == '8'
    assert row.locator('canvas').evaluate('node => node.toDataURL()') == avatar
    row.tap() if touch else row.click()
    assert p.inner_text('#yf-name') == 'Dawid' and '#' not in p.inner_text('#yf-profile')
    assert p.eval_on_selector('.yf-portrait canvas', 'node => node.toDataURL()') == avatar
    assert '11' in p.inner_text('.yf-level')
    assert p.locator('#yf-profile .yd-streak').inner_text() == '8'
    assert p.locator('.yf-stats b').all_text_contents() == ['19', '57']
    assert p.locator('.yf-kit li b').all_text_contents() == ['×115', '×85', '×62', '×12']
    click(p, 'yf-visit')
    view = p.locator('#yf-office-window')
    assert view.locator('.of-host').inner_text() == 'Dawid'
    assert not view.locator('#yd-profile,#yd-exchange,#of-study').count()
    click(p, 'yf-room-study')
    assert view.locator('.of-frame').get_attribute('data-room') == 'study'
    assert not view.locator('#yd-setup,#start-continue,.of-site').count()
    assert p.evaluate('window.yatdBack()')
    assert view.locator('.of-frame').get_attribute('data-room') == 'map'
    if touch:
        assert p.evaluate('window.yatdBack()')
    else:
        click(p, 'yf-leave')
    view.wait_for(state='detached')
    assert p.locator('#yf-visit').evaluate('node => node === document.activeElement')
    assert p.evaluate('window.yatdBack()')
    assert row.evaluate('node => node === document.activeElement')
    assert state(p) == before and p.evaluate("localStorage.getItem('yatd-office-v1')") == office
    assert not any(action in ('create', 'save') for _, action in server.calls[start:])
    assert not server.errors, server.errors


def test(b, s):
    web = setup(b, s, 'web', 'Dawid', '#0042', host=True)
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
    assert not pc.locator('.yf-person .yd-streak').count()
    assert not pc.locator('.yf-open').count() and not web.locator('.yf-open').count()
    assert act(pc, 'accept') == ['Dawid']
    visit(pc, web, s)
    assert not pc.locator('#yd-friends').get_attribute('data-claims')
    assert read(web, 'yf-refresh', 'yf-friends') == ['Róg']
    assert invite(mob, 'dawid') == ['Dawid']
    assert read(web, 'yf-refresh', 'yf-incoming') == ['Iskra']
    assert sorted(act(web, 'accept')) == ['Iskra', 'Róg']
    assert read(mob, 'yf-refresh', 'yf-friends') == ['Dawid']
    visit(mob, web, s, touch=True)
    print('PASS private invitations, avatar and frame, friend stats, read-only office, map and focus return')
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
    for p in (pc, mob):
        p.context.close()
    print('PASS unique names, collision during tutorial, case, NFC, accept, decline, cancel, remove, badge, back')
    legacy = device(b, s, 'android')
    click(legacy, 'yd-start', 'yd-welcome-cloud')
    start = len(s.calls)
    before = state(legacy)
    legacy.fill('#yd-welcome-tag', 'Goblin')
    click(legacy, 'yd-welcome-load')
    legacy.locator('#yd-welcome-error').wait_for()
    assert state(legacy) == before and not any(client=='android' for client,_ in s.calls[start:])
    legacy.fill('#yd-welcome-tag', 'Goblin#9999')
    with legacy.expect_response(lambda r: r.url.endswith('/sync/v1') and r.status == 404):
        click(legacy, 'yd-welcome-load')
    legacy.locator('#yd-welcome-error').wait_for()
    assert s.rejections[-1] == 'not_found' and state(legacy) == before
    preview_first(legacy, 'Goblin#2222')
    back_first(legacy, 'Goblin#2222')
    assert state(legacy) == before
    preview_first(legacy, 'Goblin#2222')
    assert state(legacy) == before
    # A complete tag is checked with a read-only head before Load is clicked.
    android_reads=[action for client,action in s.calls[start:] if client=='android']
    assert android_reads.count('head')>=2 and [a for a in android_reads if a!='head']==['load']*3,android_reads
    click(legacy, 'yc-accept', 'yd-start')
    answer_consent(legacy)
    if legacy.locator('#yd-news-go').is_visible():
        assert not legacy.locator('#yd-news-cloud').count()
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
    assert s.rejections == ['nickname_taken','not_found','nickname_taken','ambiguous'] and not s.errors, s.errors
    assert not any(action in ('create','save') for _,action in s.calls[start:])
    print('PASS first restore, unknown tag, preview and back, duplicate, invitation nickname, no writes')
    # A new player choosing an occupied name must not inherit the existing
    # account or lose the option to play locally, even during the tutorial.
    fresh = device(b, s, 'desktop')
    click(fresh, 'yd-start')
    fresh.fill('#yd-welcome-nick', 'DAWID')
    click(fresh, 'yd-welcome-go')
    answer_consent(fresh)
    assert not fresh.locator('#yd-news-cloud,#yd-news-go').count()
    fresh.locator('#yc-local').wait_for()
    assert s.rejections[-1] == 'nickname_taken'
    assert not state(fresh)['link'] and state(fresh)['wallet'][0] != 237
    click(fresh, 'yc-local', 'yd-skip-intro')
    local = state(fresh)
    assert local['choice'] == 'off' and local['identity']['nick'] == 'DAWID'
    fresh.reload()
    click(fresh,'yd-start')
    assert state(fresh) == local and not s.errors, s.errors
    print('PASS new player with occupied nickname can keep a separate local profile')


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
