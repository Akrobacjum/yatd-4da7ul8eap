"""Title music defaults on under both Chromium autoplay policies. Muting preserves the user's previous volume."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_SCREENSHOTS')
LAYOUT = """()=>{
  const mark=document.querySelector('.yd-mark');
  if(document.title!=='Dungeon Overlord'||mark.textContent!==document.title||mark.getAttribute('aria-label')!==document.title)return false;
  const start=document.querySelector('#yd-start').getBoundingClientRect();
  const logo=mark.getBoundingClientRect();
  if(logo.left<0||logo.top<0||logo.right>innerWidth||logo.bottom>start.top||start.bottom>innerHeight)return false;
  if(mark.scrollWidth>mark.clientWidth+1)return false;
  const b=document.querySelector('#yd-title-music');
  const box=b.getBoundingClientRect();
  const hit=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
  if(!b.contains(hit)||box.width<44||box.height<44||box.top<0||box.left<0||box.right>innerWidth)return false;
  return [...document.querySelectorAll('#yd-start,.yd-mark,.yd-version')].every(n=>{
    const r=n.getBoundingClientRect();
    return r.left>=box.right||r.right<=box.left||r.top>=box.bottom||r.bottom<=box.top;
  });
}"""


def check():
    source=(ROOT/'index.html').read_text(encoding='utf8')
    with sync_playwright() as pw:
        errors=[]
        for allowed in [True,False]:
            policy='no-user-gesture-required' if allowed else 'document-user-activation-required'
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                       args=['--no-sandbox','--autoplay-policy='+policy])
            for lang in ['pl','en']:
                p=browser.new_page(viewport=dict(width=390,height=844),locale=lang,is_mobile=True,has_touch=True)
                p.set_default_timeout(6500)
                p.on('pageerror',lambda e: errors.append(e.stack or str(e)))
                # A fresh origin enforces the real Chromium autoplay policy.
                url='https://game.local/'
                p.route('**/*',lambda route: route.fulfill(body=source,content_type='text/html; charset=utf-8')
                        if route.request.url==url else route.abort())
                volume=.5
                if lang=='en':
                    volume=.3
                    p.add_init_script("""if(!localStorage.getItem('yatd12-settings'))localStorage.setItem('yatd12-settings',JSON.stringify({music:.3,volume:.7}));""")
                p.goto(url)
                button=p.locator('#yd-title-music')
                button.wait_for()
                settings="JSON.parse(localStorage.getItem('yatd12-settings'))"
                label='Muzyka' if lang=='pl' else 'Music'
                def state(enabled):
                    assert button.get_attribute('aria-pressed')==str(enabled).lower()
                    assert button.inner_text()==label
                    assert button.get_attribute('title')==(
                        ('Wycisz muzykę' if lang=='pl' else 'Mute music') if enabled else
                        ('Włącz muzykę' if lang=='pl' else 'Enable music'))
                    assert button.get_attribute('aria-label') in (None,label)
                def wait_for(expression,arg=None):
                    for _ in range(60):
                        if p.evaluate(expression,arg):return
                        p.wait_for_timeout(80)
                    raise AssertionError(expression)
                def playing():
                    wait_for("""v=>!!__yatd.MUS.timer && __yatd.MUS.bus?.context.state==='running'
                        && __yatd.MUS.bus.gain.value>0 && __yatd.MUS.want==='title'
                        && Math.abs(__yatd.MUS.gain-v*.71)<.001""",arg=volume)
                p.wait_for_timeout(450)
                state(True)
                if allowed:
                    playing()
                else:
                    assert not p.evaluate('!!__yatd.MUS.timer || !!__yatd.MUS.bus')
                    if lang=='en':
                        # An explicit press of the enabled note always means mute.
                        button.tap()
                        state(False)
                        p.wait_for_timeout(200)
                        assert not p.evaluate('!!__yatd.MUS.timer')
                        button.tap()
                    else:
                        p.touchscreen.tap(48,400)
                    playing()
                    state(True)
                for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
                    p.set_viewport_size(dict(width=w,height=h))
                    p.wait_for_timeout(100)
                    if OUT and lang=='pl' and allowed:
                        Path(OUT).mkdir(exist_ok=True,parents=True)
                        p.screenshot(path=str(Path(OUT)/f'title-music-{w}.png'))
                    assert p.evaluate(LAYOUT),(w,h,lang)
                button.tap()
                wait_for('!__yatd.MUS.timer')
                state(False)
                assert p.evaluate(settings+'.music')==0
                if lang=='en':assert p.evaluate(settings+'.volume')==.7
                p.reload()
                button.wait_for()
                state(False)
                p.touchscreen.tap(48,400)
                p.wait_for_timeout(220)
                assert not p.evaluate('!!__yatd.MUS.timer')
                button.tap()
                playing()
                assert p.evaluate(settings+'.music')==volume
                state(True)
                p.reload()
                button.wait_for()
                state(True)
                if not allowed:p.keyboard.press('Shift')
                playing()
                p.locator('#yd-start').tap()
                local_welcome(p, tap=True)
                p.locator('#yd-news-go').tap()
                assert not button.count()
                assert p.evaluate(settings+'.music')==volume
                p.close()
                print('PASS',lang,policy,'title, layouts, toggle, saved settings and reload',flush=True)
            browser.close()
        assert not errors,errors


if __name__ == '__main__':
    check()
