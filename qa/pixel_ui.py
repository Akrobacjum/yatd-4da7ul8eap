"""Verify crisp sprite grids, office layout and text in both orientations.
CHROMIUM=/path/to/chromium python qa/pixel_ui.py [screenshot directory]
"""
from pathlib import Path
import tempfile, os, sys
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.inspectSprites=()=>{
  const keys=ydPixelAtlas.keys;
  for(const name of keys){
    const svg=ydPixelIcon(name);
    if(svg.getAttribute('viewBox')!=='0 0 16 16'||svg.getAttribute('shape-rendering')!=='crispEdges'||
      svg.getAttribute('aria-hidden')!=='true'||svg.children.length<4)throw Error('sprite grid '+name);
    for(const path of svg.children){
      if(!/^#[\da-f]{6}$/i.test(path.getAttribute('fill'))||!/^(M\d+ \d+h\d+v1H\d+Z)+$/.test(path.getAttribute('d')))
        throw Error('sprite pixels '+name);
    }
    const clone=ydPixelIcon(name,'ic');
    if(svg===clone||svg.classList.contains('ic')||!clone.classList.contains('ic'))throw Error('shared state');
  }
  return keys;
};
window.spriteGrid=()=>{
  const grid=el('div','');
  grid.style.cssText='position:fixed;inset:0;display:grid;grid-template-columns:repeat(6,1fr);justify-items:center;align-items:center;background:#111119;padding:20px;z-index:9000';
  for(const key of ydPixelAtlas.keys){
    const icon=ydPixelIcon(key);
    icon.style.cssText='width:80px;height:80px';
    grid.append(icon);
  }
  document.body.append(grid);
};
window.validateButtons=selector=>[...document.querySelectorAll(selector)].map(e=>{
  const svg=e.querySelector('.yd-pixel');
  if(!svg||!svg.clientWidth||!svg.clientHeight||!e.textContent.trim())throw Error('missing sprite '+e.id);
  if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)
    throw Error('overflow '+e.id+' '+[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]);
  return svg.dataset.sprite;
});
"""

def run(folder=None):
    if folder:
        folder=Path(folder)
        folder.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        source=(ROOT/'index.html').read_text()
        assert source.count(HOOK)==1
        file.write_text(source.replace(HOOK,INSPECT+HOOK))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h in [('pl',390,844),('pl',844,390),('pl',320,568),('en',568,320),('en',1366,768)]:
            p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=True,locale=lang)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.set_default_timeout(5000)
            p.goto(file.as_uri())
            p.evaluate('document.fonts.ready')
            keys=p.evaluate('inspectSprites()')
            def tap(item):p.locator('#'+item).tap()
            def snap(item):
                if folder:
                    p.wait_for_timeout(300)
                    p.screenshot(path=str(folder/f'{item}-{lang}-{w}.png'))
            tap('yd-start')
            local_welcome(p, tap=True)
            tap('yd-news-go')
            if p.locator('#yd-skip-intro').count():tap('yd-skip-intro')
            p.wait_for_selector('#yd-contracts')
            p.wait_for_timeout(250)
            snap('office')
            buttons=p.evaluate("validateButtons('.of-dock button,#yd-exchange')")
            assert set(buttons)=={'manual','jobs','store','pass','gear','study','friends'},buttons
            tap('of-gallery')
            assert set(p.evaluate("validateButtons('#of-research,#of-halls')"))=={'tech','hammer'}
            tap('yd-back')
            tap('of-study')
            snap('study')
            assert set(p.evaluate("validateButtons('.of-expedition button,.of-return button')"))=={'play','resume','lesson','back'}
            tap('yd-back')
            tap('yd-store')
            snap('store')
            assert 'back' in p.evaluate("validateButtons('#yd-back')")
            assert not errors,errors
            print(lang,w,h,len(keys),'sprites, office, study, store OK',flush=True)
            p.close()
        if folder:
            p=browser.new_page(viewport=dict(width=760,height=760))
            p.goto(file.as_uri())
            p.evaluate('spriteGrid()')
            p.screenshot(path=str(folder/'sprites.png'))
        browser.close()

if __name__=='__main__':run(*sys.argv[1:])
