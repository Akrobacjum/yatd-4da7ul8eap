"""Measure live office sampling during wheel, pinch and pan, including clipped neighbours."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
from office_density import instrument

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
END_PASS='},entry=>entry[1](g));'
CHECK_PASS=r"""
          // Check every submission to the shared scene, including the first
          // one. Waiting for the controls would miss a gradual room reveal.
          const rendered=window.officeRead().samples;
          const expected=Object.values(wings).filter(visibleRoom);
          const missing=expected.filter(n=>!rendered.has(n)||!n.ready||!(n.detail?.layer||n.preview).width);
          const check=window.mapFrames??={first:expected.length,frames:0,rooms:0,missing:0};
          check.frames++;check.rooms+=rendered.size;check.missing+=missing.length;
"""
INSPECT=r"""
window.watchOffice=()=>{
  const scene=document.querySelector('.of-scene'),world=scene.querySelector('.of-world');
  const box=scene.getBoundingClientRect();
  const gallery=world.querySelector('[data-room="gallery"]');
  const rect=e=>e.getBoundingClientRect();
  const extent=r=>[Math.max(box.left,r.left),Math.max(box.top,r.top),
                   Math.min(box.right,r.right),Math.min(box.bottom,r.bottom)];
  const fraction=e=>{
    const r=rect(e),[x,y,u,v]=extent(r);
    return Math.max(0,u-x)*Math.max(0,v-y)/(r.width*r.height);
  };
  const transform=()=>new DOMMatrix(getComputedStyle(world).transform);
  const first=transform(),g=rect(gallery);
  let prev=first,active=true;
  const stats={frames:0,zoom:0,pan:0,issues:[],minDensity:Infinity,peak:0,checks:0,
               start:fraction(gallery),exposed:0,study:0,coverage:0};
  const issue=(...args)=>{if(stats.issues.length<5)stats.issues.push(args)};
  function sample(){
    const m=transform();
    if(m.a===prev.a && m.e===prev.e && m.f===prev.f)return;
    stats.frames++;
    if(m.a!==prev.a)stats.zoom++;else stats.pan++;
    prev=m;
    stats.exposed=Math.max(stats.exposed,fraction(gallery));
    const {checks,minDensity,issue:failure,peak,details}=officeDensity();
    if(failure)issue(failure);
    stats.checks+=checks;
    stats.minDensity=Math.min(stats.minDensity,minDensity);
    if(details.includes('study'))stats.study++;
    if(details.includes('gallery'))stats.coverage++;
    stats.peak=Math.max(stats.peak,peak);
  }
  function tick(){if(active){sample();requestAnimationFrame(tick)}}
  requestAnimationFrame(tick);
  window.stopOfficeWatch=()=>{sample();active=false;return stats};
  return {x:box.x+box.width/2,y:box.y+box.height/2,
          dx:box.x+box.width/2-(g.x+g.width/2),dy:box.y+box.height/2-(g.y+g.height/2)};
};
"""


def exercise(browser,w,h,dpr,touch):
    page=browser.new_page(viewport=dict(width=w,height=h),is_mobile=touch,has_touch=touch,
                          device_scale_factor=dpr,offline=True,locale='pl',reduced_motion='reduce')
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
    html=instrument((ROOT/'index.html').read_text(encoding='utf-8'))
    assert html.count(HOOK)==html.count(END_PASS)==1
    html=html.replace(END_PASS,END_PASS+CHECK_PASS)
    page.route('**/*',lambda r:r.fulfill(body=html.replace(HOOK,INSPECT+HOOK),content_type='text/html; charset=utf-8')
               if r.request.url=='https://game.local/' else r.abort())
    page.goto('https://game.local/')
    act=page.tap if touch else page.click
    act('#yd-start')
    local_welcome(page,tap=touch)
    for button in ['#yd-news-go','#yd-skip-intro']:
        act(button)
    page.wait_for_function('()=>window.officeRead&&officeRead().surface.width>0')
    page.evaluate("""()=>{
        const {surface,camera}=officeRead(),box=surface.getBoundingClientRect();
        window.mapBeforePanel={surface,k:camera.k};
        surface.parentNode.dispatchEvent(new WheelEvent('wheel',{
          clientX:box.left+box.width*.41,clientY:box.top+box.height*.47,deltaY:-90,cancelable:true}));
    }""")
    page.wait_for_function('()=>officeRead().camera.k>mapBeforePanel.k')
    camera=page.evaluate('officeRead().camera')
    act('#yd-contracts')
    act('#of-weekly')
    assert page.evaluate('mapBeforePanel.surface.isConnected')
    act('#yd-back')
    assert page.evaluate('mapBeforePanel.surface===officeRead().surface')
    assert page.evaluate('officeRead().camera')==camera
    act('#of-study')
    page.wait_for_function('()=>window.officeRead&&officeDensity().current')
    page.wait_for_timeout(450)
    session=page.context.new_cdp_session(page) if touch else None

    def frame():
        page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>done()))')

    def fingers(kind,*points):
        session.send('Input.dispatchTouchEvent',dict(type=kind,
                     touchPoints=[dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))

    view=page.evaluate('watchOffice()')
    x,y,dx,dy=(view[k] for k in ('x','y','dx','dy'))
    start=(x-dx/2,y-dy/2)
    if touch:fingers('touchStart',start)
    else:
        page.mouse.move(*start)
        page.mouse.down()
    for i in [*range(1,11),*range(9,-1,-1)]:
        q=(start[0]+i*dx/10,start[1]+i*dy/10)
        if touch:fingers('touchMove',q)
        else:page.mouse.move(*q)
        frame()
    if touch:fingers('touchEnd')
    else:page.mouse.up()
    frame()
    pan=page.evaluate('stopOfficeWatch()')
    print(w,h,'pan',pan,flush=True)
    assert pan['pan']>=10 and pan['zoom']==0 and pan['coverage']>=8 and pan['study']>=8,pan
    assert 0<pan['start']<.7 and pan['exposed']>pan['start']+.18,pan
    assert not pan['issues'] and pan['peak']<5,pan

    page.wait_for_timeout(300)
    page.evaluate('watchOffice()')
    if touch:fingers('touchStart',(x-42,y),(x+42,y))
    else:page.mouse.move(x,y)
    previous=0
    for i in [*range(1,11),*range(9,-1,-1)]:
        if touch:
            radius=42+4*i
            fingers('touchMove',(x-radius,y),(x+radius,y))
        else:page.mouse.wheel(0,-26 if i>0 and i>previous else 26)
        previous=i
        frame()
    if touch:fingers('touchEnd')
    frame()
    zoom=page.evaluate('stopOfficeWatch()')
    print(w,h,'pinch' if touch else 'wheel',zoom,flush=True)
    assert zoom['zoom']>=10 and zoom['study']>=10 and zoom['checks']>20,zoom
    assert not zoom['issues'] and zoom['peak']<5,zoom
    covered=page.evaluate('mapFrames')
    print(w,h,'complete frames',covered,flush=True)
    assert covered['first']>=5 and covered['frames']>=20 and not covered['missing'],covered
    assert not errors,errors[:1]
    page.close()


def test():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for case in [(390,844,3,True),(1366,768,1,False)]:
            exercise(browser,*case)
        browser.close()


if __name__=='__main__':test()
