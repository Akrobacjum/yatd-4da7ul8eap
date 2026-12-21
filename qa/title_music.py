"""One gesture starts the title track. Muting preserves the user's previous volume."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_SCREENSHOTS')
LAYOUT = """()=>{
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
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        errors=[]
        for lang in ['pl','en']:
            p=browser.new_page(viewport=dict(width=390,height=844),locale=lang,is_mobile=True,has_touch=True)
            p.on('pageerror',lambda e: errors.append(e.stack or str(e)))
            p.route('https://**',lambda route: route.abort())
            p.add_init_script("""if(!localStorage.getItem('yatd12-settings'))localStorage.setItem('yatd12-settings',JSON.stringify({music:.3,volume:.7}));""")
            def wait_for(expression):
                for _ in range(50):
                    if p.evaluate(expression):
                        return
                    p.wait_for_timeout(80)
                raise AssertionError(expression)
            p.set_default_timeout(6000)
            p.goto((ROOT/'index.html').as_uri())
            button=p.locator('#yd-title-music')
            button.wait_for()
            p.wait_for_timeout(500)
            assert button.get_attribute('aria-pressed')=='false'
            assert button.inner_text()==('Muzyka' if lang=='pl' else 'Music')
            button.tap()
            wait_for('!!__yatd.MUS.timer && __yatd.MUS.bus?.gain.value>0')
            assert button.get_attribute('aria-pressed')=='true'
            for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(100)
                if OUT and lang=='pl':
                    Path(OUT).mkdir(exist_ok=True,parents=True)
                    p.screenshot(path=str(Path(OUT)/f'title-music-{w}.png'))
                assert p.evaluate(LAYOUT),(w,h,lang)
            button.tap()
            wait_for('!__yatd.MUS.timer')
            assert button.get_attribute('aria-pressed')=='false'
            settings="JSON.parse(localStorage.getItem('yatd12-settings'))"
            assert p.evaluate(settings+'.music')==0
            assert p.evaluate(settings+'.volume')==.7
            p.reload()
            button.tap()
            wait_for('!!__yatd.MUS.timer')
            assert p.evaluate(settings+'.music')==.3
            assert button.get_attribute('aria-pressed')=='true'
            p.locator('#yd-start').tap()
            assert not button.count()
            assert p.evaluate(settings+'.music')==.3
            p.close()
            print('PASS',lang,'title music, layouts, mute, reload, previous volume and distinct effects volume',flush=True)
        browser.close()
        assert not errors,errors


if __name__ == '__main__':
    check()
