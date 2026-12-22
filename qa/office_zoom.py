"""Office labels while the map zooms: they glide and never shake.

Run after building the game with CHROMIUM=/path/to/chromium python qa/office_zoom.py.
The painted text of every label is located in screenshots, below one pixel, and
compared with the place the camera asks for. Needs Pillow and numpy.
"""
import io
import os
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
PLACES = """()=>{
  const m=new DOMMatrix(getComputedStyle(document.querySelector('.of-world')).transform);
  return {k:m.a,x:m.e,y:m.f,doors:Object.fromEntries([...document.querySelectorAll('.of-labels .of-door')]
    .filter(n=>!n.hidden).map(n=>{const r=n.getBoundingClientRect();return [n.id,[r.x,r.y,r.width,r.height]]}))};
}"""


def frame(page):
    page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')


def centre(image, box, dpr):
    """Centre of the bright text painted inside one label, in device pixels."""
    x, y, w, h = [v * dpr for v in box]
    l, t, r, b = int(x - 1), int(y - 1), int(x + w + 2), int(y + h + 2)
    if l < 0 or t < 0 or r > image.shape[1] or b > image.shape[0]:
        return None
    part = np.maximum(0, image[t:b, l:r] - 8)
    if part.sum() < 1000:
        return None
    ys, xs = np.mgrid[t:b, l:r]
    return (xs * part).sum() / part.sum() - x, (ys * part).sum() / part.sum() - y


def test():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for width, height, dpr in [(390, 844, 2.75), (844, 390, 2), (1366, 768, 1)]:
            p = browser.new_page(viewport=dict(width=width, height=height), device_scale_factor=dpr,
                                 is_mobile=width < 1000, has_touch=width < 1000, locale='pl', offline=True)
            errors = []
            p.on('pageerror', lambda e: errors.append(e.stack))
            # The labels settle on whole pixels when the map rests. That step is not part of a zoom.
            p.add_init_script('const wait=setTimeout;window.setTimeout=(f,ms,...a)=>ms===160?0:wait(f,ms,...a)')
            p.goto((ROOT / 'index.html').as_uri())
            p.click('#yd-start')
            local_welcome(p)
            p.click('#yd-skip-intro')
            p.wait_for_selector('#of-study')
            p.wait_for_timeout(900)
            # Only the words stay visible, white on black, and overlapping labels are skipped.
            p.add_style_tag(content='''.of-surface,.of-bar,.of-dock{visibility:hidden!important}
              .of-frame,.of-scene,.of-frame *{background:#000!important}
              .of-labels .of-door{box-shadow:none!important;border-color:#000!important;color:#fff!important;text-shadow:none!important}
              .of-labels .of-door>*{visibility:hidden!important}''')
            offsets = {}
            for direction in (-1, 1):
                for _ in range(16):
                    p.evaluate("""d=>{const s=document.querySelector('.of-scene'),r=s.getBoundingClientRect();
                      s.dispatchEvent(new WheelEvent('wheel',{deltaY:d*5,clientX:r.x+r.width*.47,clientY:r.y+r.height*.52,
                      cancelable:true,bubbles:true}))}""", direction)
                    frame(p)
                    at = p.evaluate(PLACES)
                    image = np.asarray(Image.open(io.BytesIO(p.screenshot())).convert('L')).astype(float)
                    for name, box in at['doors'].items():
                        if any(o is not box and o[0] < box[0] + box[2] + 2 and box[0] < o[0] + o[2] + 2 and
                               o[1] < box[1] + box[3] + 2 and box[1] < o[1] + o[3] + 2 for o in at['doors'].values()):
                            continue
                        found = centre(image, box, dpr)
                        if found:
                            offsets.setdefault(name, []).append(found)
            spread = {name: [round(float(np.ptp(axis)), 2) for axis in zip(*seen)]
                      for name, seen in offsets.items() if len(seen) > 10}
            print(width, height, dpr, spread, flush=True)
            assert len(spread) >= 1 and not errors, (spread, errors)
            # One device pixel is the finest step a screen can show.
            assert max(v[1] for v in spread.values()) < 1.1, spread
            p.close()
        browser.close()


if __name__ == '__main__':
    test()
    print('PASS')
