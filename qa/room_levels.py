"""Integration checks for paid expansions, world rendering, and level-specific geometry."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
test = r"""
window.checkExpansionArt = () => {
    closeModal(); newRun(false); closeModal();
    const A = ydArchitecture, R = fl.rooms[0], H=fl.rooms.find(r=>r.kind==='hall');
    const assert = (ok,s) => {if(!ok) throw Error(s);};
    const render = (r,s=41) => {
        cam.s=s; setPitchNow(30); VIEW.to=30;
        centerOn((r.x0+r.x1+1)/2,(r.y0+r.y1+1)/2);
        draw();
        return r.kind==='room'?A.byRoom[r.id]:A.halls[r.id];
    };
    const fingerprint = c => {
        const g=c.getContext('2d'), data=g.getImageData(0,0,c.width,c.height).data;
        let h=0;
        for(let i=0;i<data.length;i++) h=(Math.imul(h,31)+data[i])>>>0;
        return h;
    };
    GFX.lvl=0;
    fl.essence=100000;
    const itemsBefore=Array.from(fl.items.keys()).join(',');
    const candidates=[R,H].filter(Boolean);
    for(const r of candidates) {
        const hall=r.kind==='hall', spec=(hall?run.layout.edges:run.layout.cells).get(r.key);
        const first=render(r), base=roomCap(r);
        const art=new Set();
        for(let n=1;n<=8;n++){
            const marker=toolMarkers('expand').find(m=>(m.edge||m.room)===r.key);
            const oldCost=toolCost('expand',marker), before=fl.essence;
            assert(applyTool(marker),'expand failed '+n);
            const a=render(r);
            assert(a.level===n && r.lvl===n && spec.lvl===n,'stale expansion '+n);
            assert(roomCap(r)===base+n && before-fl.essence===oldCost,'capacity or cost '+n);
            assert(hall || (a.v===first.v && a.seed===first.seed),'family changed on expansion');
            const hash=fingerprint(ydTierFloor(a));
            assert(!art.has(hash),'duplicate inlay '+n);art.add(hash);
            assert(A.rims.size && A.levelled.includes(a),'no upgraded walls');
            const old=a;assert(render(r)===old,'unstable cache');
        }
        // Cover long-running or modified saves without adding a level cap.
        for(const n of [9,10,11,12,16,24,32,128]){
            r.lvl=n;
            const a=render(r), hash=fingerprint(ydTierFloor(a));
            assert(a.level===n && !art.has(hash),'duplicate late tier '+n);
            art.add(hash);
        }
        r.lvl=spec.lvl;
    }
    let count=0;
    for(const rk of [null,...KIDS]) for(const rt of [null,...Object.keys(RT_INFO)]) {
        R.rk=rk;R.rt=rt;R.lvl=1+count%8;
        const a=render(R);
        assert(a.level===R.lvl && a.theme===(rk||ydBaseRooms[a.v]),'lost theme');
        assert(!rt || a.ward===ydWards[rt],'lost ward');
        count++;
    }
    assert(Array.from(fl.items.keys()).join(',')===itemsBefore,'item change');
    return [count,candidates.length*8];
};
"""
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    path=Path(tmp)/'tiers.html'
    boot='  // An example dungeon sits behind'
    html=(root/'index.html').read_text(encoding='utf-8')
    assert boot in html
    path.write_text(html.replace(boot,test+boot,1),encoding='utf-8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),
                               args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in [(844,390),(390,844)]:
        page=browser.new_page(viewport=dict(width=width,height=height), locale='pl-PL')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(path.as_uri())
        pairs,levels=page.evaluate('checkExpansionArt()')
        assert not errors,errors[:2]
        print(width,height,pairs,'upgraded room/effect combinations,',levels,'paid expansions')
        page.close()
    browser.close()
