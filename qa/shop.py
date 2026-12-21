"""Wave summary, between-wave store, return to game and animation smoke tests."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 for w,h,l in [(390,844,'pl-PL'),(1366,768,'en-US')]:
  err=[]
  p=b.new_page(viewport=dict(width=w,height=h),locale=l,is_mobile=w<500,has_touch=w<500)
  p.set_default_timeout(6000)
  p.on('pageerror',lambda e:err.append(str(e)))
  p.goto((ROOT/'index.html').as_uri())
  p.evaluate("document.fonts.ready")
  a=p.evaluate("document.querySelector('.yd-scene canvas').toDataURL()")
  p.wait_for_timeout(600)
  assert a!=p.evaluate("document.querySelector('.yd-scene canvas').toDataURL()")
  p.locator('#yd-setup').click();p.locator('#yd-begin').click()
  p.locator('#btn-zoom').click()
  p.locator('#btn-zoom').click()
  p.evaluate("""() => {let g=window.__yatd;g.startWave();for(let i=0;i<20;i++)g.step(.05);g.finishWave()}""")
  p.locator('#wave-next').click()
  p.locator('#shop-close').wait_for()
  assert not err,err
  assert p.evaluate("JSON.parse(localStorage.getItem('yatd-medals-v1')).includes('defense')")
  p.evaluate('window.yatdSuspend()')
  p.reload();p.locator('#start-continue').click()
  p.locator('#shop-close').click()
  assert p.evaluate("__yatd.run.wave===2&&!__yatd.run.ydShop")
  assert not err,err
  print('PASS',w,l,flush=True)
  p.close()
 b.close()
