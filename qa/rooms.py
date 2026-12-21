"""Renderer smoke test. Run after build.py; no changes to the release or actual saves."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
test = r"""
window.checkInteriors = () => {
    closeModal(); newRun(false); closeModal();
    const A = ydArchitecture, R = fl.rooms[0];
    const assert = (ok, s) => {if (!ok) throw Error(s);};
    const variants = new Set(), kinds = [null,...KIDS], wards = [null,...Object.keys(RT_INFO)];
    function render(pitch, size) {
      cam.s = size; setPitchNow(pitch); VIEW.to = pitch;
      centerOn((R.x0+R.x1+1)/2,(R.y0+R.y1+1)/2); draw();
      const p=ydCharacterLight(R.x0+.5,R.y0+.5);
      assert(Number.isFinite(p.strength) && p.strength>=0 && p.strength<=1, 'light range');
      assert(/^#[0-9a-f]{6}$/i.test(p.color),'light colour');
    }
    const before = JSON.stringify([...fl.items.keys()]);
    GFX.lvl = 0;
    render(55,40);
    for(const a of A.rooms) {
      variants.add(a.v);
      assert(a.props.every(p=>!A.occupied.has(key(Math.floor(p.x),Math.floor(p.y)))),'fixture overlaps a prop');
    }
    assert(variants.size===Math.min(A.rooms.length,4), 'duplicate starting rooms');
    const original = A.rooms.map(a=>[a.R.key,a.v,a.seed]);
    for (const rk of kinds) {
      const vs = new Set();
      for(let x=0;x<100;x++) vs.add(ydInterior({...R,cx:x,rk}).v);
      assert(vs.size===4,'variant count '+rk);
      for (const rt of wards) {
        R.rk=rk; R.rt=rt;
        render(rt?30:55,40);
        const plan=A.rooms[0];
        assert(plan.theme===(rk||ydBaseRooms[plan.v]),'theme '+rk);
        if(rt) assert(plan.glass===ydWards[rt],'ward '+rt);
      }
    }
    R.rk=R.rt=null;render(55,40);
    assert(JSON.stringify(original)===JSON.stringify(A.rooms.map(a=>[a.R.key,a.v,a.seed])),'unstable layout');
    const win = A.active.find(l=>l.role==='window');
    if(win) {
      const k=key(win.x,win.y);
      fl.items.set(k,{type:'arrows',x:win.x,y:win.y});ydPrepareLights(40);
      assert(!A.active.includes(win),'light under a wall trap');
      fl.items.delete(k);ydPrepareLights(40);
      assert(A.active.includes(win),'light missing after sale');
    }
    for (const level of [0,1,2]) {
      GFX.lvl=level;
      for(const size of [8,17,28,52])render(55,size);
    }
    assert(before===JSON.stringify([...fl.items.keys()]),'render changed inventory');
    return [kinds.length*wards.length,variants.size];
};
"""
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    path = Path(tmp)/'interiors.html'
    boot = '  // An example dungeon sits behind'
    html = (root/'index.html').read_text(encoding='utf-8')
    assert boot in html
    path.write_text(html.replace(boot, test + boot, 1), encoding='utf-8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'),
                                 args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in [(844,390),(390,844)]:
        page = browser.new_page(viewport=dict(width=width,height=height), locale='pl-PL')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(path.as_uri())
        pairs,variants=page.evaluate('checkInteriors()')
        assert not errors, errors[:2]
        print(width,height,pairs,'room/effect combinations,',variants,'starting variants')
        page.close()
    browser.close()
