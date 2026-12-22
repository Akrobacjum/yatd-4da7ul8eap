"""Measure the live office texture scale and pixel budget at map and room zoom."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '    function drawRoom(g,n){'
INSPECT = r"""
window.officeDensity=()=>{
  const {wings,camera,surface,samples,grid,previewGrid}=window.officeRead();
  const scene=surface.parentElement,box=scene.getBoundingClientRect();
  const view=document.querySelector('.of-frame').dataset.room;
  let cost=0,issue='',count=0,checks=0,minDensity=Infinity;
  const details=[];
  if(scene.querySelectorAll('canvas').length!==1||getComputedStyle(surface).imageRendering!=='pixelated')
    issue='not a single pixelated surface';
  if(surface.width!==Math.ceil(scene.clientWidth*DPR)||surface.height!==Math.ceil(scene.clientHeight*DPR))
    issue='surface dimensions';
  if(grid!==Math.min(WORLD_DENSITY,DPR))issue='wrong scene sampling';
  for(const [id,n] of Object.entries(wings)){
    const full=n.canvas.getBoundingClientRect(),crop=n.detail?.grid||previewGrid;
    const layer=n.detail?.layer||n.preview;
    if(n.detail){count++;cost+=layer.width*layer.height;details.push(id)}
    const x=Math.max(box.left,full.left),y=Math.max(box.top,full.top);
    const u=Math.min(box.right,full.right),v=Math.min(box.bottom,full.bottom);
    if(u-x<1||v-y<1)continue;
    const matrix=samples.get(n);
    if(!matrix){issue='missing room '+id;continue}
    const k=matrix.a*n.scale/grid;
    const left=box.left+matrix.e/grid+matrix.a/grid*n.left+k*crop.x/crop.scale;
    const top=box.top+matrix.f/grid+matrix.d/grid*n.top+k*crop.y/crop.scale;
    const right=left+k*layer.width/crop.scale,bottom=top+k*layer.height/crop.scale;
    if(Math.abs(matrix.a-camera.k*grid)>.0001||matrix.d!==matrix.a)issue='camera scale '+id;
    const ratio=crop.scale/(k*grid);
    checks++;minDensity=Math.min(minDensity,ratio);
    if(ratio<.99999||!layer.width||!layer.height)issue='undersampling '+id;
    if(left>x+1||top>y+1||right<u-1||bottom<v-1)issue='crop '+id;
    if(layer.width>box.width*grid*1.55+349||layer.height>box.height*grid*1.55+349)issue='unbounded crop '+id;
  }
  const area=(box.width*grid+120)*(box.height*grid+120);
  return {count,checks,minDensity,cost,grid,issue,details,current:details.includes(view==='map'?'study':view),
    rooms:Object.keys(wings).length,peak:cost/area,limit:Math.ceil(area*5)};
};
"""


def instrument(source):
    start='ydWorldFrame(target,device,lastWidth,lastHeight,(g,density)=>{'
    assert source.count(start)==source.count(HOOK)==1
    source=source.replace(start,start+"""
        const samples=new Map();
        window.officeRead=()=>({wings,camera,surface,samples,grid:density,previewGrid});
""")
    # Probe the transform used at composition, not the DOM layout of the labels.
    return source.replace(HOOK,INSPECT+HOOK+'window.officeRead().samples.set(n,g.getTransform());')


def test():
    source=(ROOT/'index.html').read_text()
    html=instrument(source)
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
                p.wait_for_function('()=>window.officeRead&&officeDensity().current')
                p.wait_for_timeout(1800)  # rooms sharpen one by one after the camera lands
                got=p.evaluate('officeDensity()')
                assert not errors, errors
                assert got['current'] and got['rooms']==25 and got['count']<25 and not got['issue'],got
                assert got['checks']>0 and got['cost']<=got['limit'],got
                print(w,h,dpr,name,got,flush=True)
            p.click('#yd-start')
            local_welcome(p)
            for s in ('yd-skip-intro',):click(s)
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
