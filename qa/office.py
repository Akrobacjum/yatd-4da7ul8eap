"""Start, office, technology round-trip, visible controls and fullscreen."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'office.html'
 fixture="""window.auditOffice={
  cash(){const p=ydReadProfile();p.coins=20;ydSaveProfile(p,false)},
  build(){const p=ydReadProfile();p.halls=Object.keys(ydHallPrices);ydSaveProfile(p,false);this.open()},
  open(){ydOffice(document.getElementById('card'))},
  owned:()=>ydReadProfile().owned,
  stats:()=>[ydStore().coins,ydStore().total]
 };"""
 path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,fixture+HOOK),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for lang,w,h in [('pl',390,844),('en',568,320)]:
  p=b.new_page(viewport=dict(width=w,height=h),locale=lang,is_mobile=True,has_touch=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(e.stack))
  p.set_default_timeout(7000)
  p.goto(path.as_uri())
  def tap(id):p.locator('#'+id).tap()
  p.evaluate("auditOffice.cash()")
  assert not p.locator('#yd-setup').count()
  tap('yd-start')
  local_welcome(p, tap=True)
  if p.locator('#yd-skip-intro').count():tap('yd-skip-intro')
  p.wait_for_function('()=>!!document.fullscreenElement')
  tap('yd-settings')
  tap('yd-full')
  p.wait_for_function('()=>!document.fullscreenElement')
  p.evaluate("window.yatdBack()")
  tap('of-gallery');tap('of-next')
  tap('of-item-web');tap('of-research')
  tap('tech-action');tap('yd-back')
  assert p.evaluate("auditOffice.owned().includes('web')&&auditOffice.stats()[0]===4")
  assert p.locator('#of-item-web').get_attribute('aria-pressed')=='true'
  assert not p.locator('#of-item-web svg').count()
  tap('yd-back');tap('yd-back');tap('of-den');tap('of-item-goblin')
  assert not p.locator('#of-eat,#of-sleep').count();tap('yd-back')
  assert p.locator('#of-item-goblin').get_attribute('aria-pressed')=='false'
  tap('yd-back');tap('yd-contracts');tap('of-weekly');tap('of-quests');tap('yd-back')
  p.reload();tap('yd-start')
  assert p.evaluate("!document.fullscreenElement && auditOffice.owned().includes('web')")
  p.evaluate("auditOffice.build()")
  count=p.evaluate("""()=>{
    const check=(v,msg)=>{if(!v)throw Error(msg)};
    const taken=new Set();
    for(const [wing,n] of [['gallery',5],['den',5],['vault',3],['archive',6]]) {
      document.getElementById('of-'+wing).click();
      for(let j=0;j<n;j++){
        const ids=[...document.querySelectorAll('.of-tabs button')].map(e=>e.id);
        check(document.querySelectorAll('.of-spot').length===ids.filter(id=>!/-(forge|polish)$/.test(id)).length,wing+': hit targets');
        const layout=()=>['.of-panel','.of-pager','.of-tabs','.of-scene'].map(s=>{
          const el=document.querySelector(s);
          return [el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight];
        }).join();
        const original=layout();
        for(const id of ids){
          const b=document.getElementById(id);
          check(!taken.has(id)&&b.textContent.trim(),id+': label');
          taken.add(id);b.click();
          const panel=document.querySelector('.of-panel');
          const overflow=panel.scrollHeight-panel.clientHeight;
          check(overflow<=2,id+': panel overflow '+overflow);
          check(panel.scrollWidth-panel.clientWidth<=2,id+': panel width');
          check(layout()===original,id+': moved on select');
          const detail=panel.querySelector('.of-detail');
          check(detail.scrollHeight<=detail.clientHeight+1 && detail.scrollWidth<=detail.clientWidth+1,id+': description overflow '+[detail.scrollHeight,detail.clientHeight,detail.textContent.length]);
          const heading=document.querySelector('.of-description strong').textContent,name=(b.querySelector('.of-tab-name')||b).textContent;
          // The Forge and the Jeweller add their level to the name.
          check(/-(forge|polish)$/.test(id)?/ [0-3][/]3$/.test(heading)&&heading.startsWith(name.split(/ *[0-9]/)[0]):heading===name,id+': '+heading+' | '+name);
        }
        if(j+1<n)document.getElementById('of-next').click();
      }
      document.getElementById('yd-back').click()
      check(!document.querySelector('.of-detail'),wing+': close exhibit');
      document.getElementById('yd-back').click()
      check(document.querySelector('.of-overview'),wing+': return to office');
    }
    return taken.size
  }""")
  assert count==125,count
  tap('of-study');tap('yd-setup');tap('yd-begin');tap('item-spikes')
  assert not p.locator('#yd-selection,#btn-zoom,#of-plus,#of-minus').count()
  assert not errors,errors
  print(lang,w,h,count,'displays, map, contracts, fullscreen off persisted, buy and return, tile',flush=True)
  p.close()
 b.close()
