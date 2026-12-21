from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
FIXTURE="""window.cardsQA={
  arrange(n,capacity=7) {
    const ids=UPGRADES.filter(u=>u.kind==='card'&&!isGift(u.id)&&!u.unique).map(u=>u.id);
    run.deckSize=capacity;run.freePicks=0;run.heartPicks=[];
    run.deck=ids.slice(0,n);run.fused=n>2?[ids[2]]:[];
    run.stash=ids.slice(35,35+Math.min(n,2));
    run.shop.ids=ids.slice(16,21);
    run.shop.rune=null;run.essence=fl.essence=100;
    recomputeMods();pickTab('deck');setTrayOpen(true,false);
  },
  state:()=>[...['deck','stash'].map(k=>run[k].slice()),fl.essence,run.shop.ids.slice()]
};"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'cards.html'
 path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,FIXTURE+HOOK),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(568,320),(390,844),(844,390),(320,568),(1366,768)]:
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=w<900,locale='en' if w in (1366,320) else 'pl-PL')
  errors=[]
  p.on('pageerror',lambda e: errors.append(e.stack))
  p.set_default_timeout(5000)
  p.goto(path.as_uri())
  p.locator('#yd-start').click()
  if p.locator('#yd-skip-intro').count():p.locator('#yd-skip-intro').click()
  p.locator('#of-study').click();p.locator('#yd-setup').click();p.locator('#yd-begin').click()
  p.evaluate('cardsQA.arrange(5)');p.wait_for_timeout(500)
  # Switching between tabs without a filter row must leave the map in place.
  # The panel and each tab button keep the same height, even with a full hand.
  geometry="""() => ['#tray','#drawer','#stage','#tab-deck','#tab-loot'].map(q=>
      document.querySelector(q).getBoundingClientRect().height)"""
  base=p.evaluate(geometry)
  assert base[-1]==base[-2],(w,base)
  p.locator('#tab-loot').click()
  assert p.evaluate(geometry)==base,(w,base,p.evaluate(geometry))
  p.locator('#tab-deck').click()
  p.wait_for_timeout(150)
  test="""()=>{
     const r=(x)=>x.getBoundingClientRect();
     const errs=[];
     for(const b of document.querySelectorAll('#tray .dslot,#tray-toggle,#tabs button:not(.off)')){
       const box=r(b);
       const e=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
       if(!(b===e||b.contains(e))||box.width<5||box.height<5||box.bottom>innerHeight||box.top<0||box.left<0||box.right>innerWidth)
         errs.push([b.id||b.className,box.x,box.y,box.width,box.height,e?.id||e?.className]);
     }
     return errs;
  }"""
  assert p.evaluate(test)==[],(w,p.evaluate(test))
  d='#tray [data-ck=d][data-ci="0"]'
  s='#tray [data-ck=s][data-ci="1"]'
  def center(s):
   r=p.locator(s).first.bounding_box()
   return r['x']+r['width']/2,r['y']+r['height']/2
  def state():return p.evaluate('cardsQA.state()')
  initial=state()
  p.mouse.move(*center(d));p.mouse.down()
  p.wait_for_timeout(370);assert p.locator('.yd-pop:visible').count()
  p.mouse.up()
  assert state()==initial and not p.locator('.yd-pop:visible,#overlay:visible').count()
  p.mouse.move(*center(d));p.mouse.down();p.mouse.move(*center(s),steps=6)
  assert p.locator('.yd-lifted:visible').count()
  p.mouse.up()
  assert state()[0][0]==initial[1][1] and state()[1][1]==initial[0][0]
  p.locator('#tab-traps').click();assert not p.locator('.yd-rack').count()
  p.locator('#tab-deck').click();p.evaluate('cardsQA.arrange(12,12)');p.wait_for_timeout(220)
  assert p.evaluate(test)==[],('large',w,p.evaluate(test))
  assert p.evaluate(geometry)==base,(w,base,p.evaluate(geometry))
  assert not errors,errors
  print(w,'deck PASS hand, inspect, swap, capacity',flush=True)
  p.close()
 b.close()
