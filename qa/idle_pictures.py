"""Idle traps, fittings and furniture on the map are kept pictures (src/surface.js).

Every element at levels I to III, in both camera tilts and at several zooms: a frame made of kept pictures has to
equal the frame in which everything is drawn anew (a few pixels may round differently). all, kept: ms for a frame. Then the picture has to follow a change at once.
Usage: CHROMIUM=... python3 qa/idle_pictures.py [folder for pictures]
"""
import os, sys, tempfile
from pathlib import Path
from local_play import local_welcome
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
JS = r"""
window.ip={
  fill(from){let k=from;const T=[...Object.keys(TRAPS),...Object.keys(BUILDINGS)].filter(t=>TOP_ART[t]||ISO_ART[t]).filter(t=>ITEMS[t].slot!=='wall');
    fl.items.clear();fl.rooms.forEach(R=>(R.tiles||[]).forEach(([x,y])=>{if((R.objs||[]).some(o=>o.x===x&&o.y===y))return;fl.items.set(key(x,y),{x,y,type:T[k%T.length],lvl:1+(k*7+Math.floor(k/T.length))%3,branch:'A',anim:0,cd:0,uses:0,hp:1,max:1});k++}));
    return [T.length,fl.items.size]},
  view(p,s){VIEW.p=p;const [sx,sy]=[cw/2,ch/2],a=S2W?S2W(sx,sy):0;cam.s=s},
  // the same moment twice: all anew, then from pictures
  pair(zoom,pitch){const now=realNow,keep={s:cam.s,ox:cam.ox,oy:cam.oy},k=zoom/cam.s,R=Math.random,iv=FP.iv;cam.ox=(cam.ox+cw/2)*k-cw/2;cam.oy=(cam.oy+ch/2)*k-ch/2;cam.s=zoom;
    const was=SP,wc=CP;SP=Math.sin(pitch*Math.PI/180);CP=Math.cos(pitch*Math.PI/180);
    const shot=(mode,n)=>{for(let i=0;i<n;i++){let q=5;Math.random=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296};FP.iv=mode;draw()}return ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data};
    ydForge.sync=true;shot(IV_STILL,40);const a=shot(IV_STILL,1);const cost=mode=>{let best=1e9;for(let i=0;i<4;i++){const t=performance.now();shot(mode,6);best=Math.min(best,(performance.now()-t)/6)}return +best.toFixed(1)};const all=cost(IV_STILL);
    shot(IV_FAST,5);const b=shot(IV_FAST,1);const kept=cost(IV_FAST);const c=shot(IV_STILL,1);
    let bad=0,drift=0,max=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(b[i]-c[i]),Math.abs(b[i+1]-c[i+1]),Math.abs(b[i+2]-c[i+2]));if(d>max)max=d;if(d>12)bad++;if(Math.abs(a[i]-c[i])>12)drift++}
    const url=ctx.canvas.toDataURL();
    ydForge.sync=false;Math.random=R;FP.iv=iv;SP=was;CP=wc;Object.assign(cam,keep);return {zoom,pitch,bad,max,drift,all,kept,url}},
  change(){const it=[...fl.items.values()].find(i=>i.type==='spikes');it.lvl=1;const R=Math.random,n=realNow;const f=()=>{let q=5;Math.random=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296};FP.iv=IV_FAST;draw();return ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data};
    for(let i=0;i<6;i++)f();const a=f();it.lvl=3;const b=f();let d=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>12)d++;Math.random=R;return d}
};
"""
JS = JS.replace("  view(p,s){VIEW.p=p;const [sx,sy]=[cw/2,ch/2],a=S2W?S2W(sx,sy):0;cam.s=s},\n", '')


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    page_file = Path(tempfile.mkdtemp()) / 'idle.html'
    source = (ROOT / 'index.html').read_text()
    assert source.count(HOOK) == 1
    page_file.write_text(source.replace(HOOK, JS + HOOK))
    fails = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/opt/pw-browsers/chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 900, 'height': 800}, locale='pl-PL')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(page_file.as_uri())
        page.click('#yd-start'); local_welcome(page); page.click('#yd-skip-intro')
        page.click('#of-study'); page.wait_for_timeout(900); page.click('#yd-setup'); page.wait_for_timeout(400); page.click('#yd-begin'); page.wait_for_timeout(1500)
        start = 0
        for zoom, pitch in ((36, 55), (36, 30), (58, 55), (58, 30), (97, 30)):
            kinds, n = page.evaluate('n=>ip.fill(n)', start); start += n
            r = page.evaluate('([z,p])=>ip.pair(z,p)', [zoom, pitch]); url = r.pop('url')
            print(f'{kinds} kinds, {n} on the map', r)
            if out:
                import base64
                out.mkdir(parents=True, exist_ok=True); (out / f'idle-{zoom}-{pitch}.png').write_bytes(base64.b64decode(url.split(',')[1]))
            if r['bad'] > 60 or r['max'] > 90: fails.append(f'zoom {zoom}, tilt {pitch}: {r["bad"]} pixels differ')
        moved = page.evaluate('ip.change()')
        print('pixels changed in the first frame after a level change:', moved)
        if moved < 20: fails.append('a new level shows late')
        fails += errors
        browser.close()
    print('FAIL ' + '; '.join(fails) if fails else 'PASS idle pictures')
    return bool(fails)


if __name__ == '__main__':
    sys.exit(main())
