"""Measure detail while dragging, pinching, wheeling and following the party.
Run after build.py with CHROMIUM=/path/to/chromium python qa/dungeon_focus.py.
"""
import base64
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
const pasteBefore = wcPaste;
let scaled = 0;
wcPaste = function(e,k){
  if (Math.abs(e.T - cam.s) > 1e-6) scaled++;
  return pasteBefore(e,k);
};
window.focusQA = {
  begin(raid){
    window.manualFrames = true;
    let seed=7402;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    window.YD.mode='auto';
    ydPlay(false);
    while(modalKind)closeModal();
    realNow=1;
    const path=shortestPath();
    for(const [type,frac] of [['goblin',.28],['spikes',.35],['arrows',.35]]){
      const spot=startTrapSpot(type,path,.01,frac);
      if(spot)tryPlace(type,...spot);
    }
    let count=0;
    for(const r of fl.rooms)if(r.kind==='room'){
      r.rk=KIDS[(count++)%KIDS.length];r.lvl=3;
    }
    if(raid){
      startWave();
      while(modalKind)closeModal();
      for(let i=0;i<60;i++){realNow+=.05;step(.05);autoCam(.05);}
    }
    setTrayOpen(false);trayTick(1);updateTray();updateHud();resize();
    setPitchNow(32); VIEW.to=32;
    const r=fl.rooms.find(r=>r.kind==='room');
    cam.s=42;centerOn((r.x0+r.x1+1)/2,(r.y0+r.y1+1)/2);
    WC.budX=2000;
    for(let i=0;i<12;i++)draw();
    const x=Math.floor(OX+cw/2),y=Math.floor(OY+ch/2);
    return {x,y,target:document.elementFromPoint(x,y).id,phase:fl.phase,...this.state()};
  },
  state(){
    const css=getComputedStyle(cv);
    return {s:cam.s,ox:cam.ox,oy:cam.oy,pointers:pointers.size,
      size:[cv.width,cv.height,css.width,css.height,DPR,css.transform],
      level:GFX.lvl,hits:DRAWN.wh,live:DRAWN.wl,scaled};
  },
  sample(settle=false){
    // Compare edges on the actual framebuffer at the identical pose and simulation time.
    scaled=0;
    for(let i=0;i<(settle?12:1);i++){scaled=0;draw();}
    const x=Math.round((OX+cw*.15)*DPR),y=Math.round((OY+ch*.15)*DPR);
    const w=Math.floor(cw*.7*DPR),h=Math.floor(ch*.7*DPR);
    const px=ctx.getImageData(x,y,w,h).data;
    let edges=0;
    for(let j=1;j<h;j++)for(let i=1;i<w;i++){
      const n=(j*w+i)*4+1;
      edges+=(px[n]-px[n-4])**2+(px[n]-px[n-w*4])**2;
    }
    return {edge:Math.sqrt(edges/(w*h)),...this.state()};
  },
  pressure(){
    // Exercise Auto with sustained slow frames during the current gesture.
    let now=performance.now();
    GQ.skip=0;GQ.last=now;FP.iv=IV_FAST;
    const levels=[];
    for(let i=0;i<270;i++){
      gfxNote(now+=22,18,true,fl.phase==='raid');
      if(GQ.pending!=null){
        gfxSet(GQ.pending);GQ.pending=null;draw();levels.push(this.state());
      }
    }
    return levels;
  },
  track(){
    scaled=0;cam.manualUntil=0;
    const start=cam.s;
    for(let i=0;i<18;i++){
      realNow+=.05;step(.05);autoCam(.05);draw();
    }
    return {start,...this.state()};
  },
  modes(){
    const values=[];
    for(const mode of ['low','ultra','auto']){
      setGfxMode(mode);draw();values.push(DPR);
    }
    return values;
  },
  image(){return cv.toDataURL().split(',')[1];}
};
"""


def scenario(browser, fixture, w, h, raid):
    mobile = w < 1000
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobile,
                            is_mobile=mobile, device_scale_factor=3 if mobile else 1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(fixture.as_uri())
    page.add_style_tag(content="*{transition:none!important;animation:none!important}")
    page.evaluate('document.fonts.ready')
    start = page.evaluate('raid=>focusQA.begin(raid)', raid)
    x, y = start['x'], start['y']
    cdp = page.context.new_cdp_session(page)

    def touch(kind, *xs):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
            dict(x=px, y=y, id=i+1) for i, px in enumerate(xs)]))

    def capture(name):
        out = os.environ.get('DUNGEON_FOCUS_OUTPUT')
        if out:
            data = page.evaluate('focusQA.image()')
            Path(out).mkdir(parents=True, exist_ok=True)
            file = Path(out) / f"{w}-{start['phase']}-{name}.png"
            file.write_bytes(base64.b64decode(data))

    def compare(kind):
        moving = page.evaluate('focusQA.sample()')
        capture(kind+'-moving')
        if mobile:
            touch('End')
        elif kind == 'drag':
            page.mouse.up()
        page.wait_for_function('focusQA.state().pointers===0')
        still = page.evaluate('focusQA.sample(true)')
        capture(kind+'-still')
        assert still['hits'] and moving['hits'] + moving['live'], (moving, still)
        for key in ('s', 'ox', 'oy'):
            assert abs(moving[key] - still[key]) < .001, (moving, still)
        # Allow small anti-aliasing differences between live paths and cached layers.
        # A zoom in progress may lay the nearest wall pictures in a new size: at most 2%.
        ratio = moving['edge'] / still['edge']
        assert abs(1 - ratio) < (.02 if kind == 'zoom' else .01), (moving, still)
        print(f"{w}x{h} {start['phase']} {kind} s={moving['s']:.2f} edge ratio={ratio:.5f}", flush=True)
        return moving, still

    assert start['target'] == 'cv', start
    if mobile:
        touch('Start', x)
        touch('Move', x+37)
    else:
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+37, y, steps=3)
    page.wait_for_function('x=>Math.abs(focusQA.state().ox-x)>25', arg=start['ox'])
    levels = page.evaluate('focusQA.pressure()')
    assert [a['level'] for a in levels] == [1, 2], levels
    pan, after_pan = compare('drag')
    if mobile:
        touch('Start', x-60, x+60)
        touch('Move', x-72, x+72)
    else:
        page.mouse.move(x, y)
        page.mouse.wheel(0, -120)
    page.wait_for_function('focusQA.state().s > 47')
    zoom, after_zoom = compare('zoom')
    tracking = page.evaluate('focusQA.track()') if raid else None
    modes = page.evaluate('focusQA.modes()')
    assert start['phase'] == ('raid' if raid else 'build')
    assert pan['pointers'] == 1 and pan['s'] == start['s']
    assert abs(pan['ox'] - start['ox']) > 25
    assert zoom['pointers'] == (2 if mobile else 0)
    assert zoom['s'] > pan['s'] * 1.1
    assert start['size'][-1] == 'none'
    assert modes == ([.75, 2, 1.65] if mobile else [.55, 1, 1])
    # While the zoom changes the nearest wall pictures stand in, and compare() has
    # shown they are as sharp. Once it rests, only exact ones may remain.
    assert after_pan['scaled'] == after_zoom['scaled'] == 0, (after_pan, after_zoom)
    samples = [*levels, pan, after_pan, zoom, after_zoom]
    if raid:
        assert abs(tracking['s'] - tracking['start']) > 1, tracking
        samples.append(tracking)
    for sample in samples:
        assert sample['size'] == start['size'], (start, sample)
    assert not errors, errors
    page.close()


def main():
    html = (ROOT / 'index.html').read_text()
    assert html.count(HOOK) == 1
    html = html.replace('function frame(now) {', 'function frame(now) { if(window.manualFrames)return;')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        fixture = Path(work)/'index.html'
        fixture.write_text(html.replace(HOOK, INSPECT+HOOK))
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w, h in [(1366, 768), (390, 844), (844, 390)]:
            for raid in (False, True):
                scenario(browser, fixture, w, h, raid)
        browser.close()


if __name__ == '__main__':
    main()
