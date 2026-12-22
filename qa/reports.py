"""Verify game history, pause menu, reloading and export from Records only."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(locale='pl-PL',viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.on('request',lambda r:errors.append(r.url[:70]) if r.url.startswith('http') else None)
 p.goto((ROOT/'index.html').as_uri())
 def click(x):p.locator(x).first.click()
 def export(x):
  with p.expect_download() as ev: click(x)
  return json.loads(ev.value.path().read_text())
 click('#yd-start');local_welcome(p);click('#yd-news-go');click('#yd-skip-intro');click('#of-study');click('#yd-setup');click('#yd-begin')
 enter="()=>{const t=__yatd;t.startWave();for(let i=0;i<32;i++)t.step(.05);}"
 p.evaluate(enter)
 p.evaluate("window.yatdBack()")
 assert not p.locator('#yd-export,button:has-text("Pobierz raport JSON")').count()
 click('#menu-back')
 p.evaluate('()=>{__yatd.finishWave()}')
 assert p.evaluate('__yatd.run.lastLog')=='local'
 uid=p.evaluate('__yatd.run.id')
 p.reload();click('#yd-start');click('#of-study');click('#start-continue');click('#shop-close')
 if p.evaluate("__yatd.modalKind==='hungerTip'"): click('button:has-text("Rozumiem")')
 p.evaluate(enter)
 p.evaluate("window.yatdBack()")
 click("button:has-text('Zakończ run')");click("button:has-text('Na pewno')")
 assert p.evaluate('__yatd.run.lastLog')=='local'
 assert not p.locator('#yd-export,button:has-text("Pobierz raport JSON")').count()
 p.reload();click('#yd-start');click('#yd-book');click('#section-4')
 report='.yd-index section .mini'
 def show_report():
  p.locator(report).first.wait_for(state='attached')
  for i in range(10):
   if p.locator(report).first.is_visible():return
   click('.yd-pages button:last-child')
  raise AssertionError('Report unreachable')
 show_report()
 out=export(report)
 assert out['run']['runId']==uid and out['run']['status']=='quit'
 assert all(k not in out['run'] for k in ['player','playerId','device'])
 assert len(out['waves'])==2 and all(w['timeline'] and w['heroes'][0]['staminaMax'] for w in out['waves'])
 assert out['waves'][1]['partial'] and out['run']['mode']=='auto'
 # Chromium cannot resize a fullscreen native window. Rotate the emulated phone.
 p.context.new_cdp_session(p).send('Emulation.setDeviceMetricsOverride',
     dict(width=568,height=320,mobile=True,deviceScaleFactor=1))
 assert not p.evaluate("document.querySelector('.yd-index').scrollWidth>document.querySelector('.yd-index').clientWidth+2")
 p.screenshot(path=os.environ.get('YATD_HISTORY_SHOT','/tmp/yatd-reports.png'))
 p.wait_for_timeout(200);show_report()
 click(report+':last-child');click(report+':last-child')
 p.locator(report).first.wait_for(state='detached')
 assert not errors,errors
 print('PASS JSON only in Records, full wave + quit after reload, timelines, Records, delete')
 b.close()
