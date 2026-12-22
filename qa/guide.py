"""Guided run smoke tests. Run python build.py, then python qa/guide.py.
Set CHROMIUM to a system Chromium path if needed. No network or original saves.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.guideTest = {
  begin(style) {
    window.YD.mode = style;
    ydPlay(true);
  },
  state: () => [TUT[run.tut]?.id || null, fl.phase, run.wave, !!paused, modalKind],
  ring() {
    const [x,y] = tutTarget(), [sx,sy] = W2S(x+.5,y+.5,0);
    const r = cv.getBoundingClientRect();
    return [sx + OX + r.left, sy + OY + r.top];
  },
  advance() {
    function dismiss() {
      for (let i=0; modalKind && i<15; ++i) closeModal();
      if (modalKind) throw Error('Modal stack left open');
    }
    dismiss();
    fl.essence = 2000;
    if (fl.phase === 'build') startWave();
    for(let i=0;i<20;i++) step(.05);
    finishWave();
    dismiss();
    afterSummary();
    dismiss();
    return this.state();
  },
  check() {
    for(let i=0; i<35; i++) step(.05);
    const hero = alive()[0], trap = [...fl.items.values()].find(t => t.type === 'spikes');
    hero.x = hero.tx = trap.x;
    hero.y = hero.ty = trap.y;
    trap.cd = 0;
    checkTick();
    if (!fl.check || !tutCheckHold()) throw Error('No guided classic check');
    resolveCheck((fl.check.r0 + fl.check.r1) / 2);
    tutTick();
    if (tutCheckHold()) throw Error('Never left guided check');
  }
};
"""

def go():
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert html.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(html.replace(HOOK, INSPECT + HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,style in [('en-US',568,320,'auto'),('pl-PL',320,568,'auto'),('en-US',390,844,'classic'),
                                ('en-US',1366,768,'auto'),('pl-PL',844,390,'auto')]:
            errors = []
            touch = w < 900
            page = browser.new_page(locale=lang, viewport={'width':w,'height':h},
                                    has_touch=touch, is_mobile=touch)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.set_default_timeout(5000)
            page.goto(file.as_uri())
            page.evaluate("style => guideTest.begin(style)", style)
            click = page.tap if touch else page.click
            point = page.touchscreen.tap if touch else page.mouse.click
            assert not page.locator('#tabs').is_visible()
            page.wait_for_timeout(250)
            def coach_size():
                return page.locator('#coach').evaluate(r'''e=>{
                  const box=e.getBoundingClientRect();
                  const rows=[...e.children].map(c=>c.getBoundingClientRect());
                  if(!box.width||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||
                     rows.some((row,i)=>i && rows[i-1].bottom>row.top+.5))
                    throw Error('Clipped or overlapping coach text: '+e.textContent);
                  return [Math.round(box.width),Math.round(box.height)];
                }''')
            size = coach_size()
            tile = page.locator('#item-spikes').bounding_box()
            point(tile['x'] + tile['width']/2, tile['y'] + tile['height']/2)
            page.locator("#coach .step", has_text="2/3").wait_for()
            page.wait_for_timeout(300)
            assert coach_size() == size
            ring = page.evaluate('guideTest.ring()')
            assert not page.evaluate('r=>!!document.elementFromPoint(...r)?.closest("#coach")',ring)
            point(*ring)
            page.locator(".guide-party").wait_for()
            assert page.locator('#tabs').is_visible()
            assert page.locator('#coach .guide-payout b').all_text_contents() == (
                ['Groza','Chciwość','Esencja'] if lang=='pl-PL' else ['Dread','Greed','Essence'])
            assert page.locator('#coach').evaluate('(e)=>e.getBoundingClientRect().top>=0 && e.scrollWidth<=e.clientWidth+1')
            assert coach_size() == size
            click('.guide-party')
            assert page.locator('#card .guide-list .np').count() == 2
            click('#card .guide-list .np')
            click('#card .primary')
            click('#news-close')
            click('#btn-action')
            page.locator("#coach.guide-live").wait_for()
            assert page.evaluate('guideTest.state().slice(0,4)') == ['novice','raid',1,False]
            assert coach_size() == size
            if style == 'classic':
                page.evaluate('guideTest.check()')
            else:
                expected = 'Pułapki' if lang=='pl-PL' else 'Traps'
                assert expected in page.locator('#coach').inner_text()
            click('#h-eq')
            page.locator('.pay-sample').wait_for(state='attached')
            while not page.locator('.pay-sample').is_visible():
                next_page = page.locator('.yd-pagebar .yd-pages button').last
                assert next_page.is_enabled()
                next_page.click()
            example=page.locator('.pay-sample td:last-child').all_text_contents()
            assert [float(v.replace(',','.')) for v in example]==[10,15,18.75], example
            assert page.locator('.pay-sample').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('guideTest.advance()')[:3] == ['loot','build',2]
            assert coach_size() == size
            click('#coach .next')
            assert page.evaluate('guideTest.advance()')[:3] == ['monster','build',3]
            assert coach_size() == size
            click('#coach .next')
            assert page.evaluate('guideTest.state()')[0] is None
            assert not errors, errors
            print('PASS', lang, w, h, style)
            page.close()
        browser.close()

if __name__ == '__main__':
    go()
