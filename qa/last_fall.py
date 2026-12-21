"""Last kill and escape, real-time delay, stable framing and one wave payout.
Run with CHROMIUM=/path/to/chromium python qa/last_fall.py after python build.py.
"""
from raid_camera import ROOT, HOOK, fixture, os, tempfile, Path, sync_playwright

END = r"""
window.endScene = (mode) => {
  lens.begin();
  lens.tick(80,true);
  const crew=alive();
  if(!crew.length)throw Error('Empty fixture');
  fl.queue.length=0;
  if(mode==='split')lens.spread(true);
  else {
    const [x,y]=shortestPath().at(-2);
    for(const h of crew)Object.assign(h,{x,y,tx:x,ty:y,nx:null,ny:null,prog:0,inR:-1});
    lens.tick(80);
  }
  const last=crew.at(-1), snap=()=>[cam.s,cam.ox,cam.oy,VIEW.p,SPLIT.k,...(splitViews()||[]).flatMap(v=>[v.ox,v.oy,v.s])];
  const before=snap();
  if(mode==='split'&&!(SPLIT.k>0))throw Error('Expected split');
  for(const h of crew){
    if(mode==='exit'){h.fled=true;h.outR=realNow;h.outKind='out';continue}
    h.hp=0;h.dead=true;kill(h,'trap','spikes');
  }
  step(.01);
  const delay=fl.ending, t0=fl.time;
  const tick=n=>{for(let i=0;i<n;i++)frameBody(lastT+50)};
  let checks=0;
  function verify(){
    if(JSON.stringify(snap())!==JSON.stringify(before))throw Error('Camera moved '+JSON.stringify([snap(),before]));
    if(Math.abs(fl.time-t0)>1e-6)throw Error('Combat still running');
    checks++;
  }
  ff=true;
  tick(6);verify();
  if(mode!=='exit'&&!(ydFallTime(last)>0&&ydFallTime(last)<1))throw Error('Skipped fall');
  const held=fl.ending;
  paused=true;tick(3);paused=false;verify();
  if(fl.ending!==held)throw Error('Timer ran in pause');
  tick(mode==='exit'?15:24);verify();
  if(modalKind||fl.phase!=='raid'||run.waves.length)throw Error('Early summary');
  if(mode!=='exit'&&(!ydFallenHero(last)||ydFallTime(last)!==1))throw Error('No final pose');
  tick(8);verify();
  if(modalKind!=='wave'||fl.phase!=='summary'||run.waves.length!==1)throw Error('Missing summary: '+modalKind);
  tick(6);verify();
  document.querySelector('#wave-details').click();tick(2);verify();
  document.querySelector('#wave-details').click();
  document.querySelector('#wave-next').click();tick(11);
  if(fl.phase!=='build'||run.wave!==2||run.waves.length!==1||fl.heroes.length)throw Error('Next build failed');
  if(JSON.stringify(snap())===JSON.stringify(before))throw Error('Lens never released');
  return [mode,delay,checks];
};
"""
def test():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        code=fixture((ROOT/'index.html').read_text(encoding='utf-8')).replace(HOOK,END+HOOK)
        file.write_text(code,encoding='utf-8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for mode,w,h in [('death',390,844),('death',844,390),('split',320,568),('exit',844,390)]:
            p=b.new_page(locale='pl-PL',viewport=dict(width=w,height=h),is_mobile=True,has_touch=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.goto(file.as_uri())
            r=p.evaluate('mode=>endScene(mode)',mode)
            assert abs(r[1]-(1.2 if mode=='exit' else 1.65))<.001,r
            assert not errors,errors
            print('PASS',w,r,flush=True)
            p.close()
        b.close()

if __name__=='__main__':test()
