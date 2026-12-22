"""Office map panning from the Play button with a finger or a mouse.

Run after building the game with CHROMIUM=/path/to/chromium python qa/office_pan.py.
The test uses disposable browser contexts and makes no network requests.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
WATCH = """()=>{
  const frame = document.querySelector('.of-frame');
  const world = frame.querySelector('.of-world');
  const labels = frame.querySelector('.of-labels');
  const doors = [...labels.querySelectorAll('button.of-door')];
  const study = labels.querySelector('#of-study');
  const camera = () => new DOMMatrix(getComputedStyle(world).transform);
  const first = camera(), issues = [];
  let mutations = 0, travel = 0, frames = 0;
  const observer = new MutationObserver(records => {mutations+=records.length});
  for(const node of doors)observer.observe(node,{attributes:true,attributeFilter:['hidden','style']});
  observer.observe(frame,{attributes:true,attributeFilter:['class']});
  const visible = doors.filter(n=>!n.hidden);
  const anchors = visible.map(n=>n.getBoundingClientRect());
  window.panSample = () => {
    const m=camera(),dx=m.e-first.e,dy=m.f-first.f;
    frames++;
    travel=Math.max(travel, Math.hypot(dx,dy));
    if(m.a!==first.a||frame.dataset.room!=='map')issues.push('unexpected zoom or room');
    visible.forEach((node,i)=>{
      const r=node.getBoundingClientRect(),a=anchors[i],style=getComputedStyle(node);
      if(node.hidden||style.visibility!=='visible'||style.opacity!=='1'||
         Math.abs(r.width-a.width)>.1||Math.abs(r.height-a.height)>.1||
         Math.abs(r.x-a.x-dx)>.1||Math.abs(r.y-a.y-dy)>.1)
        issues.push([node.id,dx,dy,r.x-a.x,r.y-a.y]);
    });
    const box=study.getBoundingClientRect();
    if(!study.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))
      issues.push('Play covered');
  };
  window.panResult=()=>{
    observer.disconnect();
    return {travel,frames,mutations,count:visible.length,issues};
  };
}"""


def frame(page):
    page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))')


def drag(page, session):
    page.wait_for_timeout(280)   # the labels settle on whole pixels first
    box = page.locator('#of-study').bounding_box()
    x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
    page.evaluate(WATCH)
    if session:
        def touch(kind, dx=0, dy=0):
            points = [] if kind=='touchEnd' else [dict(x=x+dx,y=y+dy,id=1)]
            session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
        touch('touchStart')
    else:
        page.mouse.move(x,y)
        page.mouse.down()
    for dx,dy in [(10,4),(22,9),(33,14),(20,19),(-14,12),(-26,-13),(-34,-20),(-20,-14)]:
        if session:
            touch('touchMove',dx,dy)
        else:
            page.mouse.move(x+dx,y+dy)
        frame(page)
        page.evaluate('panSample()')
    if session:
        touch('touchEnd')
    else:
        page.mouse.up()
    frame(page)
    page.evaluate('panSample()')
    result=page.evaluate('panResult()')
    assert result['travel']>16 and result['count']>=5 and result['frames']==9,result
    assert not result['issues'] and not result['mutations'],result


def test():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for width,height,touch in [(390,844,True),(844,390,True),(1366,768,False)]:
            p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=touch,
                has_touch=touch,device_scale_factor=2 if touch else 1,locale='pl',offline=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.set_default_timeout(6000)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            p.goto((ROOT/'index.html').as_uri())
            activate=p.tap if touch else p.click
            activate('#yd-start')
            local_welcome(p, tap=touch)
            for key in ['yd-skip-intro']:
                activate('#'+key)
            p.wait_for_selector('.of-overview #of-study')
            p.evaluate('()=>document.fonts.ready.then(()=>true)')
            session=p.context.new_cdp_session(p) if touch else None
            drag(p,session)
            # Zoom changes local anchors. They should settle before the next pan.
            scene=p.locator('.of-scene').bounding_box()
            x,y=scene['x']+scene['width']/2,scene['y']+scene['height']/2
            before=p.locator('.of-world').evaluate('n=>new DOMMatrix(getComputedStyle(n).transform).a')
            if touch:
                for kind,r in [('touchStart',32),('touchMove',44),('touchMove',57),('touchEnd',0)]:
                    points=[dict(x=x-r,y=y,id=1),dict(x=x+r,y=y,id=2)] if r else []
                    session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
            else:
                p.mouse.move(x,y)
                p.mouse.wheel(0,-150)
            p.wait_for_function("k=>new DOMMatrix(getComputedStyle(document.querySelector('.of-world')).transform).a>k*1.2",arg=before)
            drag(p,session)
            p.wait_for_timeout(280)
            # A settled, hand-positioned camera must survive the same return
            # that completes interrupted flights in rotate.py.
            world=p.locator('.of-world').element_handle()
            pose=world.evaluate('n=>n.style.transform')
            activate('#yd-contracts')
            assert world.evaluate('n=>n.isConnected && !!n.closest(".of-underlay[inert]")')
            activate('#yd-back')
            assert world.evaluate('(n,pose)=>n.isConnected && !n.closest("[inert]") && n.style.transform===pose',pose)
            activate('#of-study')
            p.wait_for_selector('.of-frame[data-room="study"] #yd-setup')
            assert not errors,errors
            print('PASS',width,height,'touch' if touch else 'mouse','pan, zoom, pan, contracts, return, Play',flush=True)
            p.close()
        browser.close()


if __name__=='__main__':
    test()
