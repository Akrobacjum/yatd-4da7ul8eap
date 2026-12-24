"""Camera fit, wheel, pinch and drag, resuming automatic tracking and splitting.
After python build.py, run CHROMIUM=/path/to/chromium python qa/raid_camera.py.
"""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.lens = {
  resize:()=>resize(),
  begin(seed=7402) {
    window.pinLens=true;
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
    startWave();
    while(modalKind)closeModal();
    setTrayOpen(false);updateTray();resize();
  },
  tick(n,live=false){
    for(let i=0;i<n;i++){
      realNow+=.05;trayTick(.05);
      if(live)step(.05);
      autoCam(.05);
    }
    updateHud();combatUI();draw();
    return {s:cam.s,tx:cam.ox,ty:cam.oy,manual:cam.manualUntil-realNow,
      oldCap:Math.max(34,buildScale()),split:SPLIT.k,
      heroes:alive().map(h=>[h.id,h.type,h.hp,heroPos(h)]),width:cw,height:ch};
  },
  frame() {
    const views=splitViews();
    for(const h of alive()){
      const {x,y}=heroScreen(h);
      if(x<0||x>cw||y<0||y>ch)throw Error('cropped hero '+JSON.stringify([x,y,cw,ch]));
      if(views && splitSide(x,y)!==SPLIT.gid.get(h.id))throw Error('wrong side of view');
      const p=heroPos(h),v=views?views[SPLIT.gid.get(h.id)]:cam;
      const foot=[vX(p.x,p.y)*v.s-v.ox,vY(p.x,p.y,0)*v.s-v.oy];
      const m=toWorld(...foot);
      if(Math.hypot(m.x-p.x,m.y-p.y)>.01)throw Error('tap maps to another hero');
    }
    return alive().length;
  },
  spread(apart) {
    const crew=alive();
    for(const [i,h] of crew.entries()){
      const a=i%2;
      h.nx=h.ny=null;h.prog=0;
      h.x=h.tx=apart?(a?WW-6:5):Math.floor(WW/2)+a;
      h.y=h.ty=apart?(a?5:WH-6):Math.floor(WH/2);
    }
    S.split=1;
    return this.tick(85);
  },
  manual(kind) {
    const send=(ev,id,x)=>cv.dispatchEvent(new PointerEvent(ev,{pointerId:id,clientX:OX+x,
      clientY:OY+ch/2,pointerType:'touch',bubbles:true,cancelable:true}));
    if(kind==='wheel')cv.dispatchEvent(new WheelEvent('wheel',{clientX:OX+cw/2,clientY:OY+ch/2,
      deltaY:45,ctrlKey:true,cancelable:true}));
    else {
      send('pointerdown',1,cw/2-55);
      if(kind==='pinch')send('pointerdown',2,cw/2+55);
      send('pointermove',1,cw/2-15);
      send('pointerup',1,cw/2-15);
      if(kind==='pinch')send('pointerup',2,cw/2+55);
    }
    return this.tick(0);
  }
};
"""
def fixture(source):
    assert HOOK in source
    return source.replace('function frame(now) {','function frame(now) { if(window.pinLens)return;').replace(HOOK,INSPECT+HOOK)

def run():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(fixture((ROOT/'index.html').read_text()))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h in [(390,844),(844,390),(320,568),(568,320),(1366,768)]:
            p=browser.new_page(locale='pl-PL',viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=w<1000)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.goto(file.as_uri());p.evaluate('lens.begin()')
            p.evaluate('lens.tick(80,true)')
            # A late font swap or drawer animation changes the stage height and
            # thus the camera centre. Compare gestures at the same viewport.
            p.evaluate('document.fonts.ready')
            p.evaluate("""async()=>{await Promise.all(document.getAnimations()
              .filter(a=>a.effect.getTiming().iterations!==Infinity)
              .map(a=>a.finished.catch(()=>{})));window.lens.resize()}""")
            stable=p.evaluate('lens.tick(80)')
            print(w,h,'raid lens',round(stable['s'],1),'previous cap',round(stable['oldCap'],1),flush=True)
            assert p.evaluate('lens.frame()')>=2
            assert stable['s']>stable['oldCap']*1.25,stable
            for kind in ('drag','pinch','wheel'):
                manual=p.evaluate('kind=>lens.manual(kind)',kind)
                assert manual['manual']>3.9
                assert (abs(manual['tx']-stable['tx'])>25 if kind=='drag' else manual['s']<stable['s']*.8)
                held=p.evaluate('lens.tick(60)')
                assert all(abs(held[k]-manual[k])<.001 for k in ('s','tx','ty')),(kind,manual,held)
                back=p.evaluate('lens.tick(130)')
                assert all(abs(back[k]-stable[k])<.1 for k in ('s','tx','ty')),(back,stable)
            split=p.evaluate('lens.spread(true)')
            assert split['split']==(1 if w<1000 else 0),split
            assert p.evaluate('lens.frame()')>=2
            assert p.evaluate('lens.spread(false)')['split']==0
            assert p.evaluate('lens.frame()')>=2
            assert not errors,errors
            p.close()
        browser.close()

if __name__=='__main__':run()
