"""Card interactions. A cancelled gesture must never charge, transfer or sell."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
FIXTURE="""window.cardsQA={
  arrange(full,poor=false) {
    const ids=UPGRADES.filter(u=>u.kind==='card'&&!isGift(u.id)&&!u.unique).map(u=>u.id);
    run.deckSize=7;run.freePicks=0;run.heartPicks=[];
    run.deck=ids.slice(0,full?7:3);run.fused=[];
    run.stash=ids.slice(11,full?14:13);
    run.shop.ids=ids.slice(16,21);
    run.shop.rune=null;run.essence=fl.essence=poor?0:100;
    recomputeMods();openModal({type:'shop'});
  },
  state:()=>[...['deck','stash'].map(k=>run[k].slice()),fl.essence,run.shop.ids.slice()]
};"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'cards.html'
 path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,FIXTURE+HOOK),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(390,844),(844,390),(1366,768)]:
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=w<900,locale='pl-PL')
  errors=[]
  p.on('pageerror',lambda e: errors.append(e.stack))
  p.set_default_timeout(5000)
  p.goto(path.as_uri())
  p.locator('#yd-start').click()
  if p.locator('#yd-skip-intro').count():p.locator('#yd-skip-intro').click()
  p.locator('#of-study').click();p.locator('#yd-setup').click();p.locator('#yd-begin').click()
  def fixture(full=False,poor=False):
   p.evaluate('([a,b])=>cardsQA.arrange(a,b)',[full,poor]);p.wait_for_timeout(370)
  def center(s):
   r=p.locator(s).first.bounding_box()
   return r['x']+r['width']/2,r['y']+r['height']/2
  def state():return p.evaluate('cardsQA.state()')
  def drag(start,end,cancel=False):
   p.mouse.move(*center(start));p.mouse.down()
   p.wait_for_timeout(145)
   assert p.locator('.yd-pop:visible').count()
   p.mouse.move(*(center(end) if isinstance(end,str) else end),steps=7)
   if cancel:p.keyboard.press('Escape')
   p.mouse.up()
   p.locator('.yd-lifted').first.wait_for(state='detached',timeout=1500)
   assert not p.locator('.yd-pop,.yd-lifted,#shop-sheet').count()
  d='.hand-zone .slot';s='.stash-zone .slot'
  a='[data-ci="0"]';z='[data-ci="1"]'
  fixture()
  init=state()
  p.locator('#offer-0').click()
  assert state()==init
  drag('#offer-0',(5,6));assert state()==init
  drag('#offer-0',d,True);assert state()==init
  drag(d+a,d+z);assert state()[0][:2]==init[0][:2][::-1]
  drag(s+a,s+z);assert state()[1]==init[1][::-1]
  drag(s+a,d+a);assert state()[0][0]==init[1][1] and state()[1][0]==init[0][1]
  drag('#offer-0',s+a);assert state()[1][0]==init[3][0] and state()[2]<init[2]
  fixture(True);init=state()
  drag('#offer-1',d);assert state()==init
  drag('#offer-1',s);assert state()==init
  fixture(False,True);init=state()
  drag('#offer-1',d);assert state()==init
  assert not errors,errors
  print(w,h,'PASS drop, cancel, swaps, order, full, cost',flush=True)
  p.close()
 b.close()
