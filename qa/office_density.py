"""Measure the live office texture scale and pixel budget at map and room zoom."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = """window.officeDensity=()=>{
  const scene=document.querySelector('.of-scene').getBoundingClientRect();
  const view=document.querySelector('.of-frame').dataset.room;
  const room=document.querySelector('.of-interior[data-room="'+(view==='map'?'study':view)+'"]');
  const current=room?.querySelector('.of-detail-layer');
  const details=[...document.querySelectorAll('.of-detail-layer')];
  const visible=r=>r.left<scene.right&&r.top<scene.bottom&&r.right>scene.left&&r.bottom>scene.top;
  const density=c=>c.width/c.getBoundingClientRect().width;
  const decks=[...document.querySelectorAll('.of-bridge-deck')].filter(c=>visible(c.getBoundingClientRect()));
  const grid=Math.min(WORLD_DENSITY,DPR);
  let cost=0, issue='';
  for(const canvas of details){
    const r=canvas.getBoundingClientRect(), full=canvas.parentElement.getBoundingClientRect();
    cost+=canvas.width*canvas.height;
    if(Math.abs(density(canvas)-grid)>.025 ||
       Math.abs(canvas.height/r.height-grid)>.025)issue='non-uniform density';
    if(r.left>Math.max(full.left,scene.left)+1||r.top>Math.max(full.top,scene.top)+1||
       r.right<Math.min(full.right,scene.right)-1||r.bottom<Math.min(full.bottom,scene.bottom)-1)issue='crop';
    if(canvas.width>scene.width*grid+120||canvas.height>scene.height*grid+120)issue='unbounded crop';
    if(!canvas.parentElement.querySelector('.of-preview').hidden)issue='double-painted';
  }
  const deckGap=decks.some(c=>density(c)<grid-.02);
  return {count:details.length,cost,current:current?.width,grid,issue,deckGap,
    preview:document.querySelectorAll('.of-preview').length,bridges:decks.length,
    limit:Math.ceil((scene.width*grid+120)*(scene.height*grid+120)*3)};
};
"""


def test():
    source=(ROOT/'index.html').read_text()
    assert source.count(HOOK)==1
    html=source.replace(HOOK,INSPECT+HOOK)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h,dpr,still in [(390,844,3,True),(844,390,2,False),(1366,768,1,True),(1920,1080,1.5,False)]:
            p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=w<1000,
                device_scale_factor=dpr,offline=True,locale='pl',reduced_motion='reduce' if still else 'no-preference')
            p.set_default_timeout(12000)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            p.route('**/*',lambda r: r.fulfill(body=html,content_type='text/html; charset=utf-8')
                    if r.request.url=='https://game.local/' else r.abort())
            p.goto('https://game.local/')
            def click(id):
                p.locator('#'+id).click()
            def zoom():
                rect=p.locator('.of-scene').bounding_box()
                p.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
                for _ in range(5):p.mouse.wheel(0,-210)
            def read(name):
                p.wait_for_function('()=>!!officeDensity().current')
                p.wait_for_timeout(450)
                got=p.evaluate('officeDensity()')
                assert not errors, errors
                assert got['current'] and got['preview']==25 and got['count']<25 and not got['issue'],got
                assert not got['deckGap'] and got['cost']<=got['limit'],got
                print(w,h,dpr,name,got,flush=True)
            for s in ('yd-start','yd-welcome-go','yd-news-go','yd-skip-intro'):click(s)
            zoom()
            read('map zoom')
            click('of-study')
            p.wait_for_timeout(550)
            read('study')
            zoom()
            read('study zoom')
            click('yd-back')
            click('of-den')
            p.wait_for_timeout(550)
            zoom()
            read('den zoom')
            p.close()
        browser.close()


if __name__=='__main__':
    test()
