"""After build.py run CHROMIUM=/path/to/chromium python qa/tile_tips.py.
Exercise long presses with browser input, including native touch cancellation.
"""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = """
window.tileQA={
  tree(){ydTech($('#card'),'k_spider')},
  build(){
    hideTip();ydPlay(false);
    while(modalKind)closeModal();
    for(const key of Object.keys(MONSTERS))run.unlocked.add(key);
    fl.essence=90;updateHud();setTrayOpen(true);pickTab('monster','goblin');resize();
  },
  show(id){
    pickTab('monster',id);
    $('#item-'+id).scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  },
  state(){return [selected,fl.essence]},
  text(id){return [ITEMS[id].name,ITEMS[id].desc]}
};
"""

CHECK = """(tip,{id,x,y,mobile})=>{
  const [name,desc]=tileQA.text(id),r=tip.getBoundingClientRect();
  let issue='';
  if(tip.hidden || !r.width || !r.height)issue='tip closed';
  else if(tip.querySelector('.th b')?.textContent!==name || tip.querySelector('p')?.textContent!==desc)
    issue='wrong or incomplete description';
  else if(r.left<0 || r.top<0 || r.right>innerWidth+1 || r.bottom>innerHeight+1)
    issue='tip offscreen';
  else if(tip.scrollWidth>tip.clientWidth+1 || tip.scrollHeight>tip.clientHeight+1)
    issue='tip clipped';
  else if(parseFloat(getComputedStyle(tip.querySelector('p')).fontSize)*r.height/tip.offsetHeight<11)
    issue='description too small';
  else if(mobile){
    const gap=8,above=y-r.bottom,left=x-r.right;
    if(Math.max(above,left,r.left-x,r.top-y)<gap)issue='under thumb';
    // At a top-left node of the tree neither preferred side may fit.
    else if((r.height+20<=y || r.width+20<=x) && Math.max(above,left)<gap)
      issue='did not use available space above or left';
  }
  if(issue)return {issue,x,y,bounds:r.toJSON()};
}"""


def exercise(browser, url, w, h):
    mobile = w < 1000
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobile,
                            is_mobile=mobile, offline=True, locale='pl')
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.goto(url)
    page.evaluate('document.fonts.ready')
    session = page.context.new_cdp_session(page) if mobile else None
    tip = page.locator('#tip')

    def pointer(phase, x=0, y=0):
        if session:
            points = [] if phase == 'End' else [dict(x=x, y=y, id=1)]
            session.send('Input.dispatchTouchEvent', dict(type='touch'+phase, touchPoints=points))
        elif phase == 'End':
            page.mouse.up()
        else:
            page.mouse.move(x, y)
            if phase == 'Start':
                page.mouse.down()

    def hover(selector):
        tile = page.locator(selector)
        tile.scroll_into_view_if_needed()
        rect = tile.bounding_box()
        y = rect['y'] + rect['height'] / 2
        # Spend longer than the 420 ms delay inside the same tile, while
        # never resting on one spot long enough to show the description.
        for offset in (16, rect['width']/2, rect['width']-16):
            x = rect['x'] + offset
            page.mouse.move(x, y)
            page.wait_for_timeout(180)
            assert tip.is_hidden(), (selector, 'tip opened before resting')
        tip.wait_for(state='visible', timeout=1500)
        page.wait_for_timeout(180)
        data = dict(id=selector.split('-')[-1], x=x, y=y, mobile=False)
        issue = tip.evaluate(CHECK, data)
        assert not issue, (selector, 'hover', issue)
        page.mouse.move(4, 4)
        tip.wait_for(state='hidden')

    def hold(selector, vertical=False):
        if not mobile:
            hover(selector)
        tile = page.locator(selector)
        tile.scroll_into_view_if_needed()
        rect = tile.bounding_box()
        # Drift 12 px while waiting, then cross the button edge by 5 px.
        x = round(rect['x'] + (rect['width']/2 if vertical else rect['width']-15))
        y = round(rect['y'] + (rect['height']-15 if vertical else rect['height']/2))
        pointer('Start', x, y)
        try:
            page.wait_for_timeout(60)
            for drift in (12, 20):
                px, py = (x, y+drift) if vertical else (x+drift, y)
                pointer('Move', px, py)
                if drift == 12:
                    tip.wait_for(state='visible')
                page.wait_for_timeout(180)
                data = dict(id=selector.split('-')[-1], x=px, y=py, mobile=mobile)
                issue = tip.evaluate(CHECK, data)
                assert not issue, (w, h, selector, drift, issue)
        finally:
            pointer('End')
        tip.wait_for(state='hidden')
        assert not errors, errors[:2]

    page.evaluate('tileQA.tree()')
    hold('#tech-web')
    assert page.locator('#tech-k_spider').get_attribute('aria-pressed') == 'true'
    page.evaluate('tileQA.build()')
    page.wait_for_timeout(500)
    before = page.evaluate('tileQA.state()')
    hold('#item-goblin', vertical=mobile)  # Long, multi-line monster description.
    page.evaluate("tileQA.show('tracker')")  # Last tile at the right edge.
    hold('#item-tracker')
    assert page.evaluate('tileQA.state()') == before
    # A fresh tap should still work after closing a description.
    (page.tap if mobile else page.click)('#item-tracker')
    assert page.evaluate('tileQA.state()[0]') == 'tracker'
    assert not errors, errors[:2]
    page.close()
    print('PASS', w, h, 'touch' if mobile else 'mouse and hover', 'tree, build tiles, drift and tap', flush=True)


def test():
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert source.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page = Path(work) / 'tiles.html'
        page.write_text(source.replace(HOOK, FIXTURE+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for w, h in ((320, 568), (568, 320), (390, 844), (844, 390), (1366, 768)):
            exercise(browser, page.as_uri(), w, h)
        browser.close()


if __name__ == '__main__':
    test()
