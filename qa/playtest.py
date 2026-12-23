"""Intercept the web bridge locally. No real credentials or writes are used."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
url='https://akrobacjum.github.io/yatd-4da7ul8eap/'
mock='https://script.google.com/macros/s/test/exec'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=390,height=844),locale='pl-PL',service_workers='block',has_touch=True,is_mobile=True)
 p.set_default_timeout(7000)
 errors=[];sent=[];settings=[]
 def handle(route):
  req=route.request
  if req.url==url:return route.fulfill(path=ROOT/'web.html',content_type='text/html; charset=utf-8')
  if req.url==url+'web_config.json':
   settings.append(1)
   return route.fulfill(json={'url':mock,'token':'test'})
  if req.url==mock:
   sent.append(json.loads(req.post_data))
   return route.fulfill(body='ok')
  if not req.url.startswith(url): errors.append(req.url[:52])
  return route.fulfill(status=204)
 p.route('**/*',handle)
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.goto(url)
 def click(id):p.locator('#'+id).click()
 def begin():
  click('of-study');click('yd-setup');click('yd-begin')
  if p.locator('#yd-confirm').is_visible(): click('yd-confirm')
 def wave():
  p.evaluate("()=>{const t=__yatd;t.startWave();for(let i=0;i<36;i++)t.step(.05);t.finishWave()}")
  assert p.evaluate("__yatd.run.lastLog")=='local'
 assert not p.locator('#yd-share-tests').count()
 click('yd-start')
 assert not settings and not sent
 p.fill('#yd-welcome-nick','SilentGargoyle')
 local_welcome(p)
 if p.locator('#yd-skip-intro').count():click('yd-skip-intro')
 assert p.locator('.profile-name').text_content()=='SilentGargoyle'+p.evaluate("localStorage.getItem('yatd-player-suffix-v1')")
 click('yd-settings');click('yd-opt-reports')
 assert p.locator('#yd-share-tests').get_attribute('aria-pressed')=='false'
 assert not settings and not sent
 p.reload();click('yd-start');click('yd-settings');click('yd-opt-reports')
 assert p.locator('#yd-share-tests').get_attribute('aria-pressed')=='false'
 p.keyboard.press('Escape')
 begin();wave()
 assert not settings and not sent
 p.reload();click('yd-start');click('yd-settings');click('yd-opt-reports')
 assert p.locator('#yd-share-tests').get_attribute('aria-pressed')=='false'
 click('yd-share-tests')
 assert p.locator('#yd-share-tests').get_attribute('aria-pressed')=='true'
 p.keyboard.press('Escape')
 assert not settings and not sent
 begin();wave()
 for _ in range(60):
  if len(sent)>=2:break
  p.wait_for_timeout(100)
 assert [v['c'] for v in sent]==['waves','runs'],(len(settings),len(sent),errors)
 data=sent[-1]['d']
 assert data['officeAtStart']['meta']['research'] and data['metagame']['bestiary'] and sent[0]['d']['game']['floor']
 print('Packet bytes', [len(json.dumps(v).encode()) for v in sent])
 assert data['status']=='active' and data['mode']=='auto' and sent[0]['d']['timeline']
 assert 'SilentGargoyle' not in json.dumps(sent)
 assert not any('"'+k+'":' in json.dumps(sent) for k in ('reportConsent','device','playerId','player','dev','screen','settings'))
 assert p.evaluate("localStorage.getItem('yatd-sent-reports-v1')")==json.dumps([sent[-1]['id']]) and data['agreed']
 p.reload();click('yd-start');click('yd-settings');click('yd-opt-reports');click('yd-share-tests');p.keyboard.press('Escape')
 begin();wave();p.wait_for_timeout(200)
 assert len(sent)==2 and len(settings)==1 and not errors,(len(settings),len(sent),errors)
 print('PASS web refusal kept, enabled later, new run, wave + summary, field redaction, opt-out. Intercepted locally.')
 b.close()
