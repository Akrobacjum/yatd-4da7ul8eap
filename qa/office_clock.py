"""One session clock for the floor plan, full-size rooms, care and skits."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.roomFrames={};
window.inspectOffice=()=>{
  const p=ydReadProfile();
  p.halls=Object.keys(ydHallPrices);p.owned=[...YD_BASIC,...YD_STOCK.map(v=>v.id)];
  ydSaveProfile(p,false);
};
window.goblinClock=()=>{
  const s=ydResidentClocks[0].get('green');
  return [s.schedules.get('goblin'),s.cut,s.cue];
};
window.startCounter=()=>{window.roomFrames={}};
"""
def zoom_out(p):
  p.wait_for_timeout(470)
  scene=p.locator('.of-scene').bounding_box()
  p.mouse.move(scene['x']+scene['width']/2,scene['y']+scene['height']/2)
  for _ in range(5):p.mouse.wheel(0,360)
  p.wait_for_selector('.of-overview.of-atlas')

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'index.html'
 src=(ROOT/'index.html').read_text()
 src=src.replace('n.selected=!!focus;n.ready=true;',"""const series=window.roomFrames[id] ||= [];
      series.push([t, focus || '']);
      n.selected=!!focus;n.ready=true;""")
 path.write_text(src.replace(HOOK,INSPECT+HOOK))
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 for w,h in [(390,844),(844,390)]:
  errors=[]
  p=b.new_page(locale='pl-PL',viewport=dict(width=w,height=h),is_mobile=True,has_touch=True)
  p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
  p.on('pageerror',lambda e: errors.append(e.stack));p.set_default_timeout(10000)
  p.goto(path.as_uri());p.evaluate('inspectOffice()')
  p.tap('#yd-start');local_welcome(p, tap=True);p.tap('#yd-news-go');p.tap('#yd-skip-intro');zoom_out(p)
  p.wait_for_timeout(1200)
  p.evaluate('startCounter()')
  p.wait_for_function('()=>Object.keys(roomFrames).length===25&&Object.values(roomFrames).every(v=>v.length>=2&&v.at(-1)[0]>v[0][0])')
  assert p.locator('.of-frame').get_attribute('data-room')=='map'
  p.evaluate("document.getElementById('of-den').click()")
  p.tap('#of-item-goblin');p.tap('#of-eat')
  clock=p.evaluate('goblinClock()')
  assert clock[0] is not None
  p.tap('#yd-back');p.tap('#yd-back');zoom_out(p);p.set_viewport_size(dict(width=h,height=w))
  p.wait_for_timeout(900)
  assert p.evaluate('goblinClock()')==clock
  p.evaluate("document.getElementById('of-den').click()")
  assert p.evaluate('goblinClock()')==clock
  p.tap('#of-skit')
  assert p.evaluate('goblinClock()[2]')!=clock[2]
  assert not errors,errors
  print('PASS',w,h,'all 25 rooms move before entry, feeding across rotation, cue')
  p.close()
 b.close()
