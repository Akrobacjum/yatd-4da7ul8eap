"""Automatic saves, explicit local play and upgrades. No request leaves Chromium."""
import json
import os
import re
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import answer_consent
import local_play  # keeps the storage of a file:// page over a reload
from cloud import Cloud, ROOT, NICK, TAG, SITE, click, state, wait_link, restore_new, outfit

BUILDS = {'web': SITE, 'android': 'https://appassets.androidplatform.net/index.html',
          'desktop': 'https://yatd.example/index.html', 'demo': 'https://yatd.example/demo.html'}


class Sync(Cloud):
    def __init__(self):
        super().__init__()
        self.created = []
        self.lose_reply = False

    def serve(self, route, build):
        request = route.request
        if request.url == BUILDS[build]:
            path = Path(os.environ.get('YATD_TEST_'+build.upper(),ROOT/(build+'.html')))
            return route.fulfill(path=path,content_type='text/html; charset=utf-8')
        if request.method == 'GET':
            return route.fulfill(status=204)
        if request.url.endswith('/sync/v1'):
            data = json.loads(request.post_data)
            if data['action'] == 'create':
                self.created.append(data)
                if self.lose_reply:
                    self.lose_reply = False
                    self.versions.append(dict(revision=1, at=int(time.time()*1000),
                                              op=data['op'], data=data['data']))
                    return route.abort('internetdisconnected')
                if self.versions:
                    first = self.versions[0]
                    assert first['op'] == data['op']
                    return route.fulfill(headers={'Access-Control-Allow-Origin': '*'},
                        json=dict(ok=True, tag=TAG, op=data['op'], revision=1, at=first['at'],
                                  replayed=True, versions=[]))
        return self.handle(route,build)


def device(browser, server, build):
    touch = build == 'android'
    page = browser.new_page(viewport=dict(width=360,height=780) if touch else dict(width=1366,height=768),
        locale='pl-PL',is_mobile=touch,has_touch=touch,service_workers='block',reduced_motion='reduce')
    page.route('**/*',lambda route: server.serve(route,build))
    page.on('pageerror',lambda exc:server.errors.append(exc.stack))
    page.set_default_timeout(12000)
    page.goto(BUILDS[build])
    page.wait_for_selector('#yd-start:enabled')
    return page


def upgrade(browser, server, build, suffix):
    page = device(browser, server, build)
    page.evaluate("""([nick,suffix])=>{
        localStorage.setItem('yatd-share-test-2','off');
        localStorage.setItem('yatd-office-tour-v1','done');
        localStorage.setItem('yatd-office-v1',JSON.stringify({coins:237,identity:{nick,avatar:3,frame:0}}));
        for(const k of ['notice','news'])localStorage.setItem('yatd-'+k+'-v1','1.35.8');
        if(suffix)localStorage.setItem('yatd-player-suffix-v1',suffix);
    }""",[NICK,suffix])
    page.reload()
    click(page,'yd-start')
    page.wait_for_selector('#yd-news-cloud')
    assert not server.created and not server.calls and not state(page)['link']
    assert page.locator('#yd-cloud-info').is_visible()
    return page


def local(browser):
    server = Sync()
    p = device(browser,server,'web')
    click(p,'yd-start')
    digits = p.inner_text('#yd-welcome-nick-digits')
    assert re.fullmatch(r'#\d{4}',digits)
    p.fill('#yd-welcome-nick','akrobacjum')
    assert p.inner_text('#yd-welcome-local').strip() == 'Tylko lokalnie'
    click(p,'yd-welcome-local')
    answer_consent(p)
    assert not p.locator('#yd-news-cloud,#yd-news-go').count()
    click(p,'yd-skip-intro')
    p.reload()
    click(p,'yd-start')
    assert p.locator('.profile-name').text_content() == 'akrobacjum'+digits
    p.evaluate("window.dispatchEvent(new Event('online'))")
    assert p.evaluate("localStorage.getItem('yatd-cloud-choice-v1')") == 'off'
    assert not state(p)['link'] and not server.calls and not server.created and not server.errors
    p.context.close()
    print('PASS local only, stable random suffix across reload, no upload')


def new_player(browser):
    server = Sync()
    p = device(browser,server,'android')
    p.evaluate("localStorage.setItem('yatd-player-suffix-v1','#0042')")
    p.reload()
    click(p,'yd-start')
    assert p.inner_text('#yd-welcome-go').strip() == 'Graj z chmurą'
    assert p.inner_text('#yd-welcome-cloud').strip() == 'Mam już zapis'
    # A tag pasted into the new-player field selects restore, without a
    # lookup or account creation until the player explicitly requests one.
    p.fill('#yd-welcome-nick',TAG)
    assert p.locator('#yd-welcome-tag').is_visible() and p.input_value('#yd-welcome-tag') == TAG
    assert not p.locator('#yd-welcome-go').is_visible() and not server.calls and not server.created
    click(p,'yd-welcome-new')
    p.fill('#yd-welcome-nick',NICK)
    click(p,'yd-welcome-cloud')
    assert p.inner_text('#yd-welcome-new').strip() == 'Nowy gracz'
    click(p,'yd-welcome-new')
    assert p.input_value('#yd-welcome-nick') == NICK
    assert not server.calls and not server.created and not state(p)['link']
    click(p,'yd-welcome-go')
    answer_consent(p)
    assert not p.locator('#yd-news-cloud,#yd-news-go').count()
    click(p,'yd-skip-intro')
    wait_link(p,tag=TAG)
    assert [c['preferredSuffix'] for c in server.created] == ['#0042']
    assert server.created[0]['data']['office']['identity']['nick'] == NICK
    assert p.inner_text('.profile-name') == TAG
    # A linked profile seeing the welcome notice again must keep its tag
    # and must never start a second create on the device.
    p.evaluate("""() => {
        localStorage.removeItem('yatd-notice-v1');
        localStorage.removeItem('yatd-news-v1');
    }""")
    p.reload()
    click(p,'yd-start','yd-welcome-go')
    assert not p.locator('#yd-news-cloud').count()
    click(p,'yd-news-go')
    assert p.inner_text('.profile-name') == TAG
    assert len(server.created)==1 and not server.errors, server.errors
    p.context.close()
    print('PASS first cloud choice, tutorial, linked welcome and no second create')


def demo(browser):
    server = Sync()
    p = device(browser,server,'demo')
    click(p,'yd-start')
    assert not p.locator('#yd-welcome-local,#yd-welcome-cloud').count()
    click(p,'yd-welcome-go')
    assert not p.locator('#yd-news-cloud,#yd-news-go').count()
    assert not server.created and not server.calls and not state(p)['link'] and not server.errors
    p.context.close()
    print('PASS demo welcome, local progress only')


def test():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        local(browser)
        new_player(browser)
        demo(browser)
        server = Sync()
        phone = upgrade(browser,server,'android','#0042')
        click(phone,'yd-news-cloud')
        wait_link(phone,tag=TAG)
        assert [x['preferredSuffix'] for x in server.created] == ['#0042']
        assert server.created[0]['data']['office']['coins'] == 237
        assert phone.locator('.profile-name').text_content() == TAG
        phone.reload()
        click(phone,'yd-start')
        assert len(server.created)==1 and phone.locator('.profile-name').text_content()==TAG
        assert not phone.locator('#yd-news-cloud').count()
        for build in ['web','desktop']:
            pc=device(browser,server,build)
            restore_new(pc)
            assert state(pc)['wallet'][0]==237 and state(pc)['identity']['avatar']==3
            pc.context.close()
        assert not server.errors, server.errors
        phone.context.close()
        print('PASS 1.35.8 Android saves to cloud once, web and Windows restore with identical tag')
        server = Sync()
        server.lose_reply=True
        p = upgrade(browser,server,'web','#0932')
        click(p,'yd-news-cloud')
        p.wait_for_selector('#yd-profile[data-sync=pending]')
        p.wait_for_timeout(350)
        assert len(server.created)==1 and not state(p)['link']
        p.reload()
        click(p,'yd-start')
        wait_link(p,tag=TAG)
        assert len(server.created)==2 and len({c['op'] for c in server.created})==1
        assert p.locator('.profile-name').text_content()==TAG
        wait_link(p,revision=2)
        outfit(p,1)
        assert not server.errors, server.errors
        p.context.close()
        print('PASS lost create response, same retry id, occupied suffix replaced, update, copy')
        server = Sync()
        p = upgrade(browser,server,'desktop',None)
        p.context.set_offline(True)
        click(p,'yd-news-cloud','yd-profile','yd-profile-cloud','yc-cancel-start')
        p.context.set_offline(False)
        p.reload()
        click(p,'yd-start')
        assert not server.created and not state(p)['link'] and not server.errors
        assert p.evaluate("localStorage.getItem('yatd-cloud-choice-v1')") == 'off'
        print('PASS offline cancellation survives reconnect')
        browser.close()


if __name__ == '__main__':
    test()
