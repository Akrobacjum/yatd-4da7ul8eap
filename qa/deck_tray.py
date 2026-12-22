from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
FIXTURE="""window.cardsQA={
  arrange(n,capacity=7,gift=false) {
    const ids=UPGRADES.filter(u=>u.kind==='card'&&!isGift(u.id)&&!u.unique).map(u=>u.id);
    run.deckSize=capacity;run.freePicks=0;run.heartPicks=[];
    run.deck=ids.slice(0,n);run.fused=n>2?[ids[2]]:[];
    if(gift)run.deck.push(UPGRADES.find(u=>isGift(u.id)).id);
    run.sold=[];
    run.stash=ids.slice(35,35+Math.min(n,2));
    run.shop.ids=ids.slice(16,21);
    run.shop.rune=null;run.essence=fl.essence=100;
    recomputeMods();pickTab('deck');setTrayOpen(true,false);
  },
  unit:id=>sellOf(UPG[id]),
  saved:()=>{const r=loadSave().run;return [r.deck,r.stash,r.essence,r.fused,r.sold];},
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
  local_welcome(p)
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
  # The shop and the families sit side by side on the rail between the tabs and the cards.
  rail=p.evaluate('''()=>['#subs','#tile-shop','#tile-families','#tabs','#tray'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})''')
  bar,sh,fam,tabs,strip=rail
  for k in (sh,fam):assert k[0]>=bar[0] and k[1]>=bar[1] and k[2]<=bar[2] and k[3]<=bar[3],(w,rail)
  assert sh[2]<=fam[0] and abs((sh[2]-sh[0])-(fam[2]-fam[0]))<2 and tabs[3]<=bar[1] and bar[3]<=strip[1]+1,(w,rail)
  if os.environ.get('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'/deck'+str(w)+'.png')
  test="""()=>{
     const r=(x)=>x.getBoundingClientRect();
     const errs=[];
     for(const b of document.querySelectorAll('#tray .dslot,#subs .yd-key,#tray-toggle,#tabs button:not(.off)')){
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
  p.locator('#tab-traps').click();assert not p.locator('.yd-rack,.yd-key').count()
  p.locator('#tab-deck').click();p.evaluate('cardsQA.arrange(12,12)');p.wait_for_timeout(220)
  assert p.evaluate(test)==[],('large',w,p.evaluate(test))
  assert p.evaluate(geometry)==base,(w,base,p.evaluate(geometry))
  p.evaluate('cardsQA.arrange(5,7,true)');p.wait_for_timeout(250)
  init=state()
  shop='#tile-shop'
  def cleared():
   assert not p.locator('.yd-pop,.yd-lifted,.yd-selling,.droptarget,#overlay:visible,#card-sell,#shop-sheet').count()
  p.locator(d).click();cleared();assert state()==init
  for cancel in ('Escape','resize','second pointer','gift'):
   p.mouse.move(*center('#tray .giftslot' if cancel=='gift' else d));p.mouse.down()
   p.mouse.move(*center(shop),steps=8)
   if cancel!='gift':
    assert p.locator('#tile-shop.droptarget.yd-selling').count()
    if cancel=='Escape':p.keyboard.press('Escape')
    elif cancel=='resize':p.evaluate("dispatchEvent(new Event('resize'))")
    else:p.evaluate("dispatchEvent(new PointerEvent('pointerdown',{pointerId:8,isPrimary:false}))")
   else:assert not p.locator('.yd-selling,.yd-lifted').count()
   p.mouse.up()
   cleared();assert state()==init
  sold=[]
  for source,index,mult in [(0,2,2),(1,1,1),(0,0,1)]:
   prev=state()
   card=prev[source][index]
   gain=p.evaluate('id=>cardsQA.unit(id)',card)*mult
   selector='#tray [data-ck='+('s' if source else 'd')+'][data-ci="'+str(index)+'"]'
   x,y=center(selector);u,v=center(shop)
   if w<900:
    # Generate native touch input to catch synthesized clicks after touchEnd.
    cdp=p.context.new_cdp_session(p)
    def touch(phase,t=0):
     points=[] if phase=='touchEnd' else [dict(x=x+(u-x)*t,y=y+(v-y)*t,id=1)]
     cdp.send('Input.dispatchTouchEvent',dict(type=phase,touchPoints=points))
    touch('touchStart')
    for step in range(1,7):touch('touchMove',step/6)
   else:
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(u,v,steps=6)
   price=p.locator('#tile-shop.droptarget.yd-selling').get_attribute('data-price')
   assert price=='+'+str(gain) and state()==prev,(price,gain)
   if w<900:touch('touchEnd');cdp.detach()
   else:p.mouse.up()
   p.wait_for_timeout(220)
   sold.append(prev[source].pop(index));prev[2]+=gain
   assert state()==prev,(state(),prev)
   assert p.evaluate('cardsQA.saved()')==prev[:3]+[[],sold]
   cleared()
  assert not errors,errors
  print(w,'deck PASS hand, inspect, swap, capacity, sale, save, cancel, gift',flush=True)
  p.close()
 b.close()
