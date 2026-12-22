"""Leaving a room: every room on the way back is drawn whole, on a slow processor too."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
DRAW = "    function drawRoom(g,n){\n"
CHECK = """
      {
        const seen=window.officeCuts??={drawn:0,cut:[]},k=camera.k*n.scale,c=n.detail?.grid;
        seen.drawn++;
        if(c&&!n.under){
          const x0=Math.max(0,-(camera.x+camera.k*n.left)/k),y0=Math.max(0,-(camera.y+camera.k*n.top)/k);
          const x1=Math.min(640,x0+lastWidth/k),y1=Math.min(480,y0+lastHeight/k),s=c.scale;
          const x9=Math.min(640,-(camera.x+camera.k*n.left)/k+lastWidth/k),y9=Math.min(480,-(camera.y+camera.k*n.top)/k+lastHeight/k);
          if(c.x>x0*s+2||c.y>y0*s+2||c.x+c.width<Math.min(x1,x9)*s-2||c.y+c.height<Math.min(y1,y9)*s-2)
            seen.cut.push([n.wing+'-'+n.page,+k.toFixed(3)]);
        }
      }
"""
ROOMS = ['den', 'gallery', 'vault', 'archive', 'den-1', 'gallery-2', 'club', 'vault-1']


def test(cases):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert html.count(DRAW) == 1
    page = ROOT / f'office-leave-{os.getpid()}.html'
    page.write_text(html.replace(DRAW, DRAW + CHECK), encoding='utf-8')
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            for w, h, dpr in cases:
                p = b.new_page(viewport=dict(width=w, height=h), device_scale_factor=dpr, locale='pl', has_touch=True, is_mobile=True)
                p.set_default_timeout(20000)
                errors = []
                p.on('pageerror', lambda e: errors.append(e.stack))
                p.goto(page.as_uri())
                p.tap('#yd-start')
                local_welcome(p, tap=True)
                p.tap('#yd-skip-intro')
                p.wait_for_timeout(600)
                p.context.new_cdp_session(p).send('Emulation.setCPUThrottlingRate', dict(rate=4))
                result = {}
                for room in ROOMS:
                    p.evaluate("id=>document.getElementById('of-'+id).click()", room)
                    p.wait_for_timeout(1700)
                    p.evaluate("officeCuts={drawn:0,cut:[]};document.getElementById('yd-back').click()")
                    p.wait_for_timeout(2200)
                    seen = p.evaluate('officeCuts')
                    assert seen['drawn'] > 20, (room, seen['drawn'])
                    if seen['cut']:
                        result[room] = [len(seen['cut']), seen['cut'][:3]]
                print(w, h, dpr, 'rooms drawn cut:', result or 'none', flush=True)
                assert not errors, errors
                assert not result, result
                p.close()
            b.close()
    finally:
        page.unlink()


if __name__ == '__main__':
    sizes = [(412, 800, 2.6), (800, 360, 3), (1280, 720, 1)]
    test([sizes[int(a)] for a in sys.argv[1:]] or sizes)
