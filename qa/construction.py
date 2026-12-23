"""Offline office construction, research gates, save migration and touch UI."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.construction=()=>{
 const valid=(v,m)=>{if(!v)throw Error(m)};
 const k=ydOfficeKey(false);
 localStorage.setItem(k,JSON.stringify({coins:76,owned:['lich','demon'],halls:['bogus']}));
 ydProfiles.clear();
 const p=ydReadProfile();
 valid(p.halls.includes('undead')&&p.halls.includes('demons')&&!p.halls.includes('bogus')&&p.coins===76,'migration');
 valid(!ydBuyHall('bogus').ok&&!ydBuyHall('demons').ok&&!ydBuyHall('tavern').ok&&!ydBuy('rats').ok,'unbuilt room');
 valid(ydBuyHall('beast').ok&&!ydBuyHall('beast').ok&&p.coins===58,'building once');
 valid(ydBuy('rats').ok&&p.coins===44,'opened project');
 p.coins=120;ydSaveProfile(p,false);
 const write=Storage.prototype.setItem;
 try{
   Storage.prototype.setItem=()=>{throw Error('quota')};
   valid(!ydBuyHall('kitchen').ok&&p.coins===120&&!p.halls.includes('kitchen'),'rollback');
 }finally{Storage.prototype.setItem=write}
 ydProfiles.clear();
 valid(!ydReadProfile(true).halls.includes('beast')&&ydReadProfile().halls.includes('beast'),'profile isolation');
 valid(ydHallPlans.length===25&&ydHallPlans.filter(h=>h.price).length===18,'permits '+ydHallPlans.length+' '+ydHallPlans.filter(h=>h.price).length);
 valid(ydHallPlans.reduce((a,h)=>a+h.price,0)===765,'total');
 localStorage.removeItem(k);ydProfiles.clear();
 const fresh=ydReadProfile();
 valid(fresh.halls.length===7&&fresh.halls.includes('album'),'starters');
 fresh.coins=200;ydSaveProfile(fresh,false);
};
window.balance=()=>ydReadProfile().coins;
window.activeCheck=()=>{
 ydPlay(false);
 if(ydBuyHall('tavern').ok||balance()!==155)throw Error('purchase in run');
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'index.html'
 path.write_text((ROOT/'index.html').read_text().replace(HOOK,INSPECT+HOOK))
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 for w,h,lang in [(390,844,'pl'),(844,390,'pl'),(320,568,'en'),(568,320,'en'),(1280,720,'pl')]:
  err=[]
  p=b.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=True,has_touch=True)
  p.on('pageerror',lambda e:err.append(e.stack));p.set_default_timeout(6500)
  p.goto(path.as_uri());p.evaluate('construction()')
  def tap(s):p.tap('#'+s)
  def shot(s):
   if os.getenv('YATD_SCREENSHOTS'):
    p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'{s}-{w}.png'))
  def fits(s):
   assert p.locator(s).evaluate('(n)=>n.scrollWidth<=n.clientWidth+2&&n.scrollHeight<=n.clientHeight+2'),(w,s)
  tap('yd-start');local_welcome(p, tap=True);tap('yd-skip-intro');p.wait_for_timeout(480);shot('main')
  assert not p.locator('#yd-tech,#of-build').count()
  tap('of-gallery');fits('.of-panel');shot('hall')
  assert not p.locator('#of-halls').count()
  tap('of-item-forge');fits('.of-panel');assert p.locator('#of-craft-buy').is_enabled();tap('yd-back')
  def staff():   # an unbuilt staff room holds the list of every hall
   tap('yd-back');p.evaluate("document.querySelector('#of-club').click()");p.wait_for_timeout(480)
  staff();tap('of-sites-list');tap('of-group-gallery');assert p.locator('#of-forge').is_visible()
  tap('of-close-sites');assert p.evaluate("document.activeElement.id")=='of-sites-list'
  tap('of-sites-list');shot('sites');fits('.of-ledger')
  ledger=p.locator('.of-ledger').bounding_box()
  for group in ['gallery','vault','den','archive','club']:
   tap('of-group-'+group);fits('.of-ledger');fits('.of-sites')
   assert p.locator('.of-ledger').bounding_box()==ledger
  tap('of-site-kitchen');p.wait_for_timeout(700);shot('site')
  def build_rects():
   return [p.locator(s).bounding_box() for s in ('.of-panel','.of-pager','#of-buy-hall')]
  initial=build_rects()
  tap('of-buy-hall');fits('.of-panel')
  assert build_rects()==initial
  tap('of-cancel-hall');assert p.evaluate('balance()')==200
  assert build_rects()==initial
  tap('of-buy-hall');tap('of-buy-hall');p.wait_for_timeout(340);shot('kitchen')
  assert p.evaluate('balance()')==155
  fits('.of-panel');tap('of-all-club');tap('of-site-tavern')
  tap('of-buy-hall');p.evaluate('yatdBack()')
  assert p.evaluate('balance()')==155
  p.reload();tap('yd-start');tap('of-den');staff();tap('of-all-club' if p.locator('#of-all-club').count() else 'of-sites-list');tap('of-group-club');tap('of-site-kitchen')
  assert p.locator('#of-all-club').count()==1
  p.evaluate('activeCheck()');assert not err,err[:1]
  print('PASS',w,lang,'migration, rollbacks, actual UI and persisted kitchen')
  p.close()
 b.close()
