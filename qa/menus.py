from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('YATD_SCREENSHOTS',tempfile.mkdtemp()))
OUT.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h,l in [(390,844,'pl'),(1366,768,'en'),(320,640,'pl'),(844,390,'en'),(1920,1080,'pl')]:
  err=[]
  p=b.new_page(viewport=dict(width=w,height=h),locale=l,has_touch=w<=844)
  p.set_default_timeout(2500)
  p.on('pageerror',lambda e:err.append(e.stack or str(e)))
  p.on('request',lambda r:err.append(r.url[:65]) if r.url.startswith('http') else None)
  p.goto((ROOT/'index.html').as_uri())
  p.evaluate("document.fonts.ready")
  def click(x):p.locator('#'+x).click()
  def snap(k):
   p.wait_for_timeout(350)
   p.screenshot(path=str(OUT/f'{w}-{k}.png'))
   if err:print(err)
   assert not err
  snap('home');click('yd-start');local_welcome(p);click('yd-news-go');click('yd-skip-intro');snap('office')
  click('yd-book')
  for i in [1,2,3,4,0]:
   click('section-'+str(i))
   assert p.locator('.yd-entry').count()
   if i==1:snap('book')
  click('yd-back');click('yd-settings');p.keyboard.press('Escape')
  click('of-study');click('yd-setup');click('yd-classic');click('yd-auto');snap('setup')
  click('yd-begin');snap('build')
  assert p.evaluate("__yatd.run.yd.mode==='auto'&&!('difficulty' in __yatd.run.yd)")
  p.keyboard.press('Escape');snap('menu');click('menu-back')
  p.reload();click('yd-start');click('of-study');click('yd-setup');click('yd-begin');click('yd-cancel')
  # Cancelling from the study resumes that room with its existing save.
  assert p.locator('#card > .of-frame[data-room="study"] #start-continue').is_visible()
  click('start-continue')
  assert p.evaluate("__yatd.run.yd.mode==='auto'&&!('difficulty' in __yatd.run.yd)")
  p.reload();click('yd-start');click('of-study');click('start-tut');click('yd-guide-dungeon');click('yd-classic');click('yd-begin');click('yd-confirm');snap('tut');assert p.evaluate("__yatd.run.yd.mode==='classic'")
  print('passed',w,h,l,flush=True)
  p.close()
 b.close()
