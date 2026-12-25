"""Check isolated historic builds. Run after build.py --web.
YATD_ALL_ARCHIVES=1 tests every version. A packed index.html activates offline checks.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import answer_consent
import local_play  # opens fresh profiles at the first return to the office
ROOT=Path(__file__).resolve().parents[1]
ORIGIN='https://yatd.test/game/'
ARCHIVE=ROOT/'archiwum'
WEB=ROOT/'web.html'
if not WEB.is_file(): WEB=ROOT/'index.html'
RECENT=('1.34.0','1.34.1','1.35.0','1.35.1','1.35.2','1.35.3','1.35.4','1.35.5','1.35.6','1.35.7','1.35.8','1.35.9','1.35.10','1.35.11','1.35.12','0.36.0','0.36.1','0.37.0','0.37.1','0.37.2','0.37.3','0.38.0','0.38.1')
SAMPLES=['v1','1.28.2','1.33.0',*RECENT]

def open_archive(p):
    # Keep both the web and offline archive tests entirely local.
    p.tap('#yd-start')
    p.fill('#yd-welcome-nick','Archiwista')
    p.tap('#yd-welcome-local')
    answer_consent(p)
    p.tap('#yd-skip-intro')
    p.tap('#yd-settings')
    p.tap('#yd-opt-data')
    p.tap('#yd-archive')

def choose(p, version):
    button = p.locator(f'#yd-archive-list button[data-version="{version}"]')
    group = button.evaluate("b=>+b.dataset.series")
    if not button.is_visible():
        p.locator('#yd-archive-window nav button').nth(group).tap()
    button.tap()


def check_settings(f, version):
    # The first build with an archive must not offer nested browsing.
    def activate(selector):
        f.locator(selector+':enabled').evaluate('button=>button.click()')
    activate('#yd-start')
    f.wait_for_selector('#yd-welcome-go:visible,#yd-welcome-local:visible,#yd-news-go:visible,#yd-skip-intro:visible')
    if f.locator('#yd-welcome-nick').is_visible():f.fill('#yd-welcome-nick','Archiwista')
    if f.locator('#yd-welcome-local').is_visible():activate('#yd-welcome-local')
    elif f.locator('#yd-welcome-go').is_visible():activate('#yd-welcome-go')
    if not version.startswith('1.'):
        # From 0.36.0 a new player goes from the nickname to the dungeon.
        f.wait_for_selector('#yd-welcome-local,#yd-welcome-go',state='hidden')
        assert f.evaluate('typeof window.ydArchiveHTML')=='undefined'
        assert not f.child_frames
        return
    f.wait_for_selector('#yd-news-go:visible,#yd-skip-intro:visible')
    if f.locator('#yd-news-go').is_visible():activate('#yd-news-go')
    # Historical builds animate the office independently of the outer frame.
    # Activate the controls in their own document during that transition.
    activate('#yd-skip-intro')
    f.wait_for_selector('#yd-skip-intro',state='hidden')
    activate('#yd-settings')
    f.wait_for_selector('#lang-seg')
    assert not f.locator('#yd-archive, #yd-archive-player').count()
    assert not f.child_frames

def main():
 with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    p=b.new_page(locale='pl-PL',viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p.set_default_timeout(15000)
    requested=[];errors=[];outside=[]
    def intercept(route):
        url=route.request.url
        if url==ORIGIN:return route.fulfill(path=WEB,content_type='text/html;charset=utf-8')
        if url.startswith(ORIGIN+'archiwum/'):
            v=url.split('/')[-1];requested.append(v)
            return route.fulfill(path=ARCHIVE/v,content_type='text/html;charset=utf-8')
        if url.startswith(ORIGIN) and url.endswith(('.webmanifest','.png')):return route.fulfill(status=204)
        outside.append(url);route.abort()
    # Disable only the outer page's worker. A sandboxed frame has no
    # service-worker access and must never be given an origin for this test.
    p.add_init_script("if(window===top&&navigator.serviceWorker)navigator.serviceWorker.register=()=>Promise.resolve()")
    p.route('**/*',intercept)
    p.on('pageerror',lambda e: errors.append(e.stack))
    p.goto(ORIGIN)
    open_archive(p)
    ids=p.locator('#yd-archive-list button').evaluate_all('els=>els.map(e=>e.dataset.version)')
    assert len(set(ids))==len(ids)==111,len(ids)
    assert ids[:len(RECENT)]==list(reversed(RECENT))
    assert set(ids)=={e.stem for e in ARCHIVE.glob('*.html')}
    assert p.locator('#yd-archive-heading').inner_text()=='Archiwum gry'
    before=p.evaluate("()=>{localStorage.setItem('proof-parent','safe');return JSON.stringify(localStorage)}")
    assert not errors,errors[:1]
    order=SAMPLES.copy()
    order+=sorted(set(ids)-set(order)) if os.getenv('YATD_ALL_ARCHIVES') else []
    broken=[]
    for v in order:
        e=len(errors)
        choose(p, v)
        node=p.wait_for_selector('#yd-archive-player')
        assert node.get_attribute('sandbox')=='allow-scripts'
        f=node.content_frame()
        node.dispose()
        f.wait_for_selector('canvas',state='attached')
        f.wait_for_function('document.readyState==="complete"')
        result=f.evaluate("""()=>{
          const a=localStorage.getItem('proof-parent');
          localStorage.setItem('proof-parent','old');
          sessionStorage.setItem('test','old');
          let allowed=false;
          try{parent.document.title;allowed=true}catch{}
          return [origin,a,localStorage.getItem('proof-parent'),sessionStorage.getItem('test'),allowed,document.querySelectorAll('canvas').length];
        }""")
        assert result[:5]==['null',None,'old','old',False],(v,result)
        if v in SAMPLES:
            p.wait_for_timeout(200)
            assert f.locator('body').inner_text().strip()
        if v in RECENT:check_settings(f,v)
        if v=='v1':
            f.locator('body').press('Escape')
        elif v=='1.28.2':assert p.evaluate('window.yatdBack()')
        elif v=='1.33.0':p.go_back()
        else:p.locator('#yd-archive-back').evaluate('b=>b.click()')
        p.wait_for_selector('#yd-archive-player',state='detached')
        assert p.locator('#yd-archive-list').is_visible()
        assert p.evaluate("JSON.stringify(localStorage)") == before,v
        assert requested[-1]==v+'.html'
        if len(errors)>e:
            broken.append(v);print('ERROR',v,errors[e][:320],flush=True)
        else:print('PASS',v,flush=True)
    p.context.set_offline(True)
    choose(p, '1.33.0')
    p.wait_for_function('document.querySelector("#yd-archive-window p").innerText.includes("internetu")')
    p.context.set_offline(False)
    p.go_back()
    p.wait_for_selector('#yd-archive-window',state='detached')
    assert p.locator('#yd-archive').is_visible()
    p.close()
    packed=ROOT/'index.html'
    if packed.is_file() and 'window.ydArchiveHTML =' in packed.read_text():
        p=b.new_page(locale='en-US',viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
        p.set_default_timeout(10000)
        p.on('pageerror',lambda e: errors.append(e.stack))
        p.context.set_offline(True)
        p.goto(packed.as_uri())
        open_archive(p)
        assert p.locator('#yd-archive-heading').inner_text()=='Game archive'
        for v in SAMPLES:
            choose(p, v)
            node=p.wait_for_selector('#yd-archive-player')
            f=node.content_frame()
            node.dispose()
            f.wait_for_selector('canvas',state='attached')
            f.wait_for_function('document.readyState==="complete"')
            assert f.evaluate('origin')=='null'
            if v in RECENT:check_settings(f,v)
            p.tap('#yd-archive-back')
            print('PASS offline',v,flush=True)
        p.tap('#yd-archive-back')
        assert p.locator('#yd-archive').is_visible()
        assert not errors,errors[:1]
    assert not outside,outside[:3]
    assert not broken,broken
    b.close()
if __name__=='__main__':main()
