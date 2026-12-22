"""What keeps the picture smooth: the wall pictures while the camera zooms, the halves of a split
screen, calm changes of the graphics level, pictures made before the wave, the long frames in the report.

Run after build.py with CHROMIUM set if needed. It counts work and compares pictures. It measures no
milliseconds, so it gives the same answer on a slow machine.
"""
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright
import local_play  # noqa: F401  (a fresh profile starts at the office)

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
PROBE = r"""
window.smoothQA = {
  begin() {
    S.autoFF=1; S.volume=0; ydPlay(false); while(modalKind)closeModal(); resize(); run.tut=-1;
    // one of each new trap and object made from a model, wherever there is floor
    const spots=[]; for(let y=1;y<WH-1;y++)for(let x=1;x<WW-1;x++)if(tileAt(x,y)===FLOOR&&!fl.items.has(key(x,y)))spots.push([x,y]);
    ['stormjar','pushfloor','falsetracks','weepdoll'].forEach((type,i)=>{const [x,y]=spots[i*2];
      fl.items.set(key(x,y),{type,x,y,cd:0,anim:0,disabled:false,hp:0,max:0,power:1,shot:.5,flash:0,preview:0,gx:x+.5,gy:y+.5,lvl:1,spent:1})});
    ydForge.makers.stormjar.frames=s=>[0,1,2].map(q=>[...s.slice(0,-1),q]);
    draw();
  },
  bank() { return [...ydForge.bank.keys()]; },
  wave() {
    startWave(); while(modalKind)closeModal(); setTrayOpen(false,true); setPaused(false,true); trayTick(1); viewTick(1);
    cancelAnimationFrame(FP.ticket); clearTimeout(FP.poll); FP.raf=true;   // the page's own loop is parked
    let t=lastT=performance.now(); for(let i=0;i<60;i++){frameBody(t+=17);if(fl.check)clearCheck()} this.t=t;
  },
  // the walls while the zoom changes in every frame, and over a change of the graphics level
  zoom() {
    const s0=cam.s, share=n=>{let h=0,l=0;for(let i=0;i<n;i++){cam.s*=.996;draw();h+=DRAWN.wh;l+=DRAWN.wl}return h/Math.max(1,h+l)};
    for(let i=0;i<40;i++)draw();
    const moving=share(30); gfxSet(2); const level=share(6); gfxSet(3); const size=share(6); gfxSet(0); cam.s=s0;
    for(let i=0;i<60;i++)draw(); const rest=[DRAWN.wh,DRAWN.wl,WC.k];
    return {moving,level,size,rest};
  },
  // each half drawn with only what is in it, against each half drawn whole
  split(ang) {
    const c={s:cam.s,wx:(cam.ox+cw/2)/cam.s,wy:(cam.oy+ch/2)/cam.s};
    SPLIT.k=1; SPLIT.ang=ang; SPLIT.polys=splitPolys(ang); SPLIT.fullPolys=splitPolys(ang,true);
    SPLIT.cams=[0,1].map(i=>{const o=polyCentroid(SPLIT.polys[i]);return {s:c.s*.8,wx:c.wx+(i?.8:-.8),wy:c.wy+(i?-.5:.5),ax:o[0],ay:o[1]}});
    WC.on=false; WC.forceSnap=true; const shot=()=>{draw();return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data};
    shot(); const half=shot(), walls=DRAWN.w; let full;
    window.__whole=true; try{full=shot()}finally{window.__whole=false}
    let off=0; for(let i=0;i<half.length;i+=4)if(Math.abs(half[i]-full[i])+Math.abs(half[i+1]-full[i+1])+Math.abs(half[i+2]-full[i+2])>40)off++;
    const whole=DRAWN.w; WC.on=true; WC.forceSnap=false; SPLIT.k=0; SPLIT.cams=[null,null];
    return {off:off/(half.length/4),walls,whole};
  },
  auto() {
    const out={}, feed=(ms,gap,sec)=>{for(let i=0;i<sec*1000/gap;i++)gfxNote(this.t+=gap,ms,true,true)};
    const fresh=lvl=>{setGfxMode('auto60');gfxSet(lvl);GQ.skip=0;GQ.last=this.t;GQ.pending=null;GQ.up=GQ_UP0;GQ.good=GQ.bad=0};
    fresh(3); feed(8,16.7,30); out.climbs=GQ.pending;            // 60 frames with 8 ms: there is room for a better picture
    fresh(0); feed(15,20,3); out.falls=GQ.pending;
    WC.drift=.02; out.moving=gfxCalm(GQ.since+500); out.late=gfxCalm(GQ.since+GQ_WAIT+1);
    fl.check={}; out.check=gfxCalm(GQ.since+GQ_WAIT+1); fl.check=null; WC.drift=0; out.rest=gfxCalm(GQ.since+1);
    feed(5,16.7,2); out.taken=GQ.pending;                        // it went well again before the change was made
    fresh(1); out.kept=[localStorage.getItem('yatd-gfx-auto'),gfxKept()];
    setGfxMode('auto60'); return out;
  },
  long() {
    perfReset(); let t=this.t; for(let i=0;i<60;i++){perfNote(t+=i%3?17:60+i,9)}
    return perfSummary().long;
  }
};
"""


def test():
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert html.count(HOOK) == 1
    whole = 'HALF_VIEW = { poly'
    assert html.count(whole) == 1
    html = html.replace(HOOK, PROBE + HOOK).replace(whole, 'HALF_VIEW = window.__whole ? null : { poly')
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        page = Path(tmp) / 'smoothness.html'
        page.write_text(html, encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        p = browser.new_page(viewport=dict(width=379, height=822), device_scale_factor=2, is_mobile=True,
                             has_touch=True, locale='pl', offline=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(page.as_uri())
        ask = lambda s: p.evaluate('smoothQA.' + s)

        ask('begin()')
        p.wait_for_timeout(3500)
        bank = ask('bank()')
        for name in ('stormjar', 'pushfloor', 'falsetracks'):
            assert any(k.startswith(name + '|') and k.endswith('|0') for k in bank), (name, 'not ready for the wave', bank)
        ready = [k for k in bank if k.startswith('stormjar|') and k.endswith('|0')]
        assert len(ready) >= 3, ('named states', ready)

        ask('wave()')
        z = ask('zoom()')
        print('walls from pictures', z)
        assert z['moving'] > .8 and z['level'] > .8 and z['size'] > .8, z
        assert z['rest'][1] == 0 and z['rest'][2] == 1, ('at rest every wall has its exact picture', z)

        for ang in (0, .7, 1.5, 2.6):
            s = ask(f'split({ang})')
            print('split', ang, s)
            assert s['off'] < .002, s

        a = ask('auto()')
        print('auto', a)
        assert a['climbs'] == 2 and a['falls'] == 1, a
        assert not a['moving'] and a['late'] and not a['check'] and a['rest'], a
        assert a['taken'] is None and a['kept'] == ['auto60:1', 1], a

        rows = ask('long()')
        keys = {'t', 'gap', 'js', 'sim', 'drw', 'model', 'wall', 'cast', 'T', 'n', 'lvl', 'on'}
        assert len(rows) == 12 and all(set(r) == keys for r in rows), rows
        assert min(r['gap'] for r in rows) > 80, rows
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    test()
    print('PASS')
