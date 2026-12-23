"""Rings under traps and figures hold still on the floor while the camera pans and zooms slowly."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
import local_play  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
JS = r"""
window.glide={
  begin(){userStarted=true;newRun(false);for(let i=0;i<20&&modalKind;i++)closeModal();startWave();for(let i=0;i<20&&modalKind;i++)closeModal();for(let i=0;i<60;i++)step(.05);return fl.phase},
  // How far the edges and the middle of a lone ring jump between two frames against the floor, in pixels of the scene.
  jumps(what,mode){
    const real=ctx,was=DPR,d=Math.min(DPR,WORLD_DENSITY),cs=document.createElement('canvas');cs.width=Math.ceil(FW*d);cs.height=Math.ceil(FH*d);const g=cs.getContext('2d',{willReadFrequently:true});
    const R=fl.rooms.find(r=>r.kind==='room'),[tx,ty]=R.tiles[0],it={type:'spikes',x:tx,y:ty,lvl:3,cd:0,anim:0,disabled:false};
    const h=fl.heroes[0];Object.assign(h,{state:'disarm',timer:1,dur:3,inR:-9});let last=null,worst=0,sum=0;
    for(let i=0;i<60;i++){
      const s=mode==='zoom'?56+i*.05:62;cam.s=s;cam.ox=cam.oy=0;const o=W2S(tx+.5,ty+.5,0);cam.ox=o[0]-cw/2+(mode==='pan'?i*.13:0);cam.oy=o[1]-ch/2+(mode==='pan'?i*.07:0);const c=W2S(tx+.5,ty+.5,0);
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cs.width,cs.height);ctx=g;DPR=d;screenT();
      if(what==='trap'){ctx.save();tileMap(tx,ty,0,null);ydTrapSigns(it,s);ctx.restore()}else{ydRingHalf(h,c[0],c[1],s,false,false);ydRingHalf(h,c[0],c[1],s,false,true)}
      ctx=real;DPR=was;
      const X=(c[0]+OX)*d,Y=(c[1]+OY)*d,r=Math.ceil(s*d),x0=Math.floor(X-r),y0=Math.floor(Y-r),D=g.getImageData(x0,y0,2*r,2*r).data,cols=new Float64Array(2*r),rows=new Float64Array(2*r);let m=0;
      for(let y=0;y<2*r;y++)for(let x=0;x<2*r;x++){const a=D[(y*2*r+x)*4+3];cols[x]+=a;rows[y]+=a;m+=a}
      if(!m)return null;
      const edge=(v,rev)=>{let t=0;const lim=m*.02;for(let i=0;i<v.length;i++){const q=v[rev?v.length-1-i:i];if(t+q>=lim){const f=i+(lim-t)/q;return rev?v.length-f:f}t+=q}},k=s*d/62;
      const now=[(x0+edge(cols)-X)/k,(x0+edge(cols,1)-X)/k,(y0+edge(rows)-Y)/k,(y0+edge(rows,1)-Y)/k];
      if(last)now.forEach((v,j)=>{const q=Math.abs(v-last[j]);worst=Math.max(worst,q);sum+=q/59/4});last=now;
    }
    return [+sum.toFixed(3),+worst.toFixed(2)];
  }
};
"""


def main():
    source = (ROOT / 'index.html').read_text()
    assert source.count(HOOK) == 1
    page_file = Path(tempfile.mkdtemp()) / 'glide.html'
    page_file.write_text(source.replace(HOOK, JS + HOOK))
    fails = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/opt/pw-browsers/chromium'), args=['--no-sandbox'])
        for w, h, density in ((390, 844, 2.6), (1366, 768, 1)):
            page = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=density, locale='pl-PL')
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(page_file.as_uri())
            assert page.evaluate('()=>glide.begin()') == 'raid'
            for what in ('trap', 'hero'):
                for mode in ('pan', 'zoom'):
                    got = page.evaluate('([a,b])=>glide.jumps(a,b)', [what, mode])
                    print(w, h, what, mode, 'mean and largest jump of an edge, px:', got)
                    if not got or got[0] > .15 or got[1] > .5:
                        fails.append(f'{w}x{h} {what} {mode}: {got}')
            fails += errors
            page.close()
        browser.close()
    print('FAIL ' + '; '.join(fails) if fails else 'PASS ring glide')
    raise SystemExit(bool(fails))


if __name__ == '__main__':
    main()
