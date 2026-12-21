"""Hold a pending manual check through portrait/landscape changes and verify every target."""
import os,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r'''
window.turn={
 begin(){
  window.YD.mode='classic';ydPlay(false);startWave();
  for(let i=0;i<38;i++)step(.05);
  const it = Array.from(fl.items.values()).find(i => i.type==='spikes');
  for(const other of fl.items.values()) if (other!==it) other.cd=30;
  const h=alive()[0];h.hp=100000;
  h.x=h.tx=it.x; h.y=h.ty=it.y;
  it.cd=0;it.disabled=false;it.jamUntil=-1;
  checkTick();
  if(!fl.check)throw Error('check missing');
  fl.check.go=false;
  fl.check.prepT0=realNow;
  fl.check.t0=realNow+CHECK_PREP;
  fl.check.dur=120;
 },
 box(shape){
   if(fl.check.result)throw Error('unexpected result');
   fl.check.shape=shape;
   draw();
   const r=cv.getBoundingClientRect();
   if(!$('#banner').hidden)throw Error('check obscured by banner');
   const q=fl.check.box;
   if(!q||q.x<-.5||q.y<-.5||q.x+q.w>cw+.5||q.y+q.h>ch+.5)throw Error('clipped '+JSON.stringify([shape,cw,ch,q]));
   return q;
 },
 finish(){
   resolveCheck((fl.check.r0+fl.check.r1)/2);
   return fl.stats.checkCrit;
 }
};
'''
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'manual.html'
 path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,INSPECT+HOOK),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
 for w,h in [(320,568),(390,844),(412,915),(768,1024)]:
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,locale='pl-PL')
  errors=[];p.on('pageerror',lambda e: errors.append(e.stack));p.goto(path.as_uri())
  p.evaluate('document.fonts.ready');p.evaluate('turn.begin()')
  for ww,hh in [(w,h),(h,w),(w,h)]:
   p.set_viewport_size(dict(width=ww,height=hh));p.wait_for_timeout(350)
   for shape in ['bar','double','swing','ring','fuse','spiral','pulse']:
    p.evaluate('s=>turn.box(s)',shape)
   if os.environ.get('YATD_SCREENSHOTS'):p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'{ww}-manual.png'))
  assert p.evaluate('turn.finish()')==1
  assert not errors,errors[:1]
  print('PASS 7 shapes, both orientations, crit',w,h,flush=True)
  p.close()
 b.close()
