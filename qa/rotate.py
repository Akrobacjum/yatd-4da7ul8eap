"""Real mobile viewport rotations with visible UI checks. Uses disposable saves."""
from pathlib import Path
import tempfile, os, sys
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('YATD_SCREENSHOTS',tempfile.mkdtemp()))
OUT.mkdir(exist_ok=True,parents=True)
hook='  // An example dungeon sits behind'
install="""window.inspector={
 grant:()=>{const p=ydReadProfile();p.coins=18;ydSaveProfile(p,false);if(!ydBuyHall('beast').ok)throw Error('build beast')},
 hero:()=>openModal({type:'hero',entry:run.next[0]}),
 raid:()=>{startWave();for(let i=0;i<20;i++)step(.05)},
 summary:()=>{fl.check=null;finishWave()},
 phase:()=>[fl.phase,run.id,run.wave],
 live:()=>openModal({type:'hero',id:0})
};
"""
check="""ids=>{
 const found=[];
 for(const id of ids){
 const el=document.querySelector(id);if(!el){found.push(id+' missing');continue;}
 const r=el.getBoundingClientRect();
 const inside=r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
 const top=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
 if(!inside||!el.contains(top)||r.width*r.height===0)found.push([id,[r.x,r.y,r.width,r.height].map(Math.round),top?.id||top?.className]);
 }
 for(const s of ['.yd-home','.yd-pane','.yd-scroll','.yd-inspect','.yd-vitals','.nplist','.scr-body','#card','#drawer-body','.of-scroll','.of-nav','.yd-options']){
 for(const e of document.querySelectorAll(s))if(e.offsetWidth&&e.scrollWidth-e.clientWidth>3)found.push([s,'horizontal overflow',e.scrollWidth-e.clientWidth]);}
 return found;
}"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'rotate.html'
 path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(hook,install+hook),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage'])
 errors=[]
 for w,h,l in [(320,568,'pl'),(390,844,'pl'),(360,740,'en'),(412,915,'pl'),(768,1024,'en')]:
  if len(sys.argv)>1 and str(w) not in sys.argv[1:]: continue
  p=b.new_page(viewport=dict(width=w,height=h),locale=l,is_mobile=True,has_touch=True)
  p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
  p.set_default_timeout(4000)
  p.on('pageerror',lambda e: errors.append(e.stack))
  p.goto(path.as_uri());p.evaluate('document.fonts.ready')
  def click(x):p.locator(x).first.tap()
  def both(label,*ids):
   for ww,hh in [(w,h),(h,w)]:
    p.set_viewport_size(dict(width=ww,height=hh));p.wait_for_timeout(225)
    result=p.evaluate(check,list(ids))
    if result: print(ww,hh,label,result,flush=True);errors.append([ww,label,result])
    if os.environ.get('YATD_SCREENSHOTS'):p.screenshot(path=str(OUT/f'{ww}-{label}.png'))
   p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(120)
  both('title','#yd-start')
  p.evaluate('inspector.grant()')
  click('#yd-start');local_welcome(p, tap=True);click('#yd-skip-intro');both('office','#yd-store','#yd-contracts','#yd-settings','#yd-pass','#yd-exchange','#of-gallery','#of-den','#of-archive','#of-vault','#of-study')
  click('#of-den');both('den','#yd-back','#of-next','#of-item-goblin','#of-research','#of-halls')
  click('#of-next');click('#of-item-spider');both('spider','#of-item-spider','#of-research','#yd-back')
  click('#of-research');both('research','#yd-back','#tech-tab-1')
  click('#yd-back');click('#yd-back')
  # Interrupt the return trip before a resize can recenter the map and conceal
  # the bug. On a narrow screen the unfinished trip leaves Play offscreen.
  if w==320:
   p.wait_for_timeout(680)  # settle the previous room and its layout
   p.evaluate("""async()=>{
    document.getElementById('yd-back').click();
    for(let i=0;i<2;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
    document.getElementById('yd-contracts').click();
   }""")
   p.wait_for_timeout(500)  # longer than a normal return to the overview
   click('#yd-back')
   p.wait_for_timeout(1000)  # the paused trip glides to its end
   issues=p.evaluate(check,['#of-study'])
   assert not issues,(w,h,'interrupted flight',issues)
  else:
   click('#yd-back')
  click('#yd-contracts')
  assert p.locator('#card>.of-underlay[inert]>.of-frame.of-overview').count()==1
  both('jobs','#of-weekly','#of-quests','#yd-back')
  click('#yd-back')
  issues=p.evaluate(check,['#of-study'])
  assert not issues,(w,h,'return from contracts',issues)
  click('#of-study');both('study','#yd-setup','#start-continue','#start-tut','#yd-back');click('#yd-setup');click('#yd-classic');both('mode','#yd-back','#yd-begin','#yd-auto','#yd-classic')
  click('#yd-begin');both('build','#btn-action','#item-spikes','#item-arrows','#tab-traps','#btn-settings')
  p.evaluate('inspector.hero()');both('preview','.yd-inspect');p.evaluate('window.yatdBack()')
  p.evaluate('inspector.raid()');both('raid','#tray-label')
  p.evaluate('inspector.live()');both('hero','.yd-inspect','#yd-hero-close');p.evaluate('window.yatdBack()')
  p.evaluate('inspector.summary()');both('wave','#wave-next','#wave-details')
  click('#wave-next');both('shop','#shop-close','#card .hand-zone','#offer-0','#shop-reroll');click('#shop-close')
  assert p.evaluate('inspector.phase()')[2]==2
  print('done',w,h,l,len(errors),flush=True);p.close()
 b.close()
 if errors:raise AssertionError(str(errors)[:1600])
