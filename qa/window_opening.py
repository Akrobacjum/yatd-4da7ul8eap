"""Opening a window never blinks: no part of the screen goes darker or brighter than both the old and the new picture.

Every painted frame is recorded while windows open from the office and from the dungeon,
at the highest and the lowest graphics level.
"""
import base64
import io
import os
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
OFFICE = ['yd-book', 'yd-contracts', 'yd-friends', 'yd-settings', 'yd-store', 'yd-pass']
DUNGEON = ['h-wave', 'btn-settings', 'tile-shop', 'tile-families']


def blink(images):
    """Share of the screen that dips or flares between the first and the last frame."""
    # Averages of small tiles, and the new window at any point of its short slide: movement is not a blink.
    def tiles(m):
        return m[:m.shape[0] // 16 * 16, :m.shape[1] // 16 * 16].reshape(m.shape[0] // 16, 16, -1, 16).mean(axis=(1, 3))
    ends = [tiles(images[0])] + [tiles(np.roll(images[-1], d, axis=0)) for d in range(7)]
    images = [tiles(m) for m in images]
    low, high = np.min(ends, axis=0), np.max(ends, axis=0)
    return max(max((m < low - 8).mean(), (m > high + 8).mean()) for m in images)


def test(levels):
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for level in levels:
            p = b.new_page(viewport=dict(width=412, height=915), locale='pl', has_touch=True, is_mobile=True)
            p.set_default_timeout(5000)
            errors = []
            p.on('pageerror', lambda e: errors.append(e.stack))
            p.goto((ROOT / 'index.html').as_uri())
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            if p.locator('#yd-skip-intro').count():
                p.tap('#yd-skip-intro')
            # A still scene: what changes on the screen is the window alone.
            p.evaluate("l=>{document.documentElement.dataset.gfx=l}", level)
            p.wait_for_timeout(600)
            cdp = p.context.new_cdp_session(p)
            frames = []

            def keep(e):
                frames.append(e['data'])
                cdp.send('Page.screencastFrameAck', dict(sessionId=e['sessionId']))
            cdp.on('Page.screencastFrame', keep)
            found = {}

            def watch(name):
                frames.clear()
                cdp.send('Page.startScreencast', dict(format='jpeg', quality=70, maxWidth=206, maxHeight=458, everyNthFrame=1))
                p.wait_for_timeout(120)
                started = max(0, len(frames) - 1)
                p.locator('#' + name).first.tap()
                p.wait_for_timeout(600)
                cdp.send('Page.stopScreencast')
                del frames[:started]
                images = [np.asarray(Image.open(io.BytesIO(base64.b64decode(d))).convert('L')).astype(float) for d in frames]
                found[name] = float(round(100 * blink(images), 1))
                if os.environ.get('MEASURE'):
                    for i, d in enumerate(frames[:14]):
                        Path('/tmp/fr').mkdir(exist_ok=True)
                        Path(f"/tmp/fr/{os.environ['MEASURE']}-{level}-{name}-{i:02}.jpg").write_bytes(base64.b64decode(d))
                p.evaluate('yatdBack()')
                p.wait_for_timeout(350)

            for name in OFFICE:
                watch(name)
            p.tap('#of-study')
            p.tap('#yd-setup')
            p.tap('#yd-begin')
            p.wait_for_timeout(700)
            p.evaluate("l=>{document.documentElement.dataset.gfx=l}", level)
            for name in DUNGEON:
                if name.startswith('tile') and not p.locator('#' + name).is_visible():
                    p.locator('#tabs [data-tab=deck], #tab-deck').first.tap()
                    p.wait_for_timeout(700)
                if True:
                    watch(name)
            print(level, 'blinking part of the screen, %', found, flush=True)
            assert not errors, errors
            # The shop deals its cards one after another over the dungeon, on purpose.
            assert os.environ.get('MEASURE') or all(v < (20 if k == 'tile-shop' else 6) for k, v in found.items()), found
            p.close()
        b.close()


if __name__ == '__main__':
    test(sys.argv[1:] or ['ultra', 'low'])
