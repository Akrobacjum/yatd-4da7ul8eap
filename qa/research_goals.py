"""Research planner consistency, disposable profile migration and touch navigation."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.planner = {
  checks(){
    const valid=(ok,name)=>{if(!ok)throw Error(name)};
    const projects=YD_STOCK.map(v=>v.id),k=ydOfficeKey(false);
    for(const bad of [{goal:'bogus'},{goal:['tracker']},{goal:'__proto__'},{goal:'web',owned:['web']},{owned:['demon']}]){
      localStorage.setItem(k,JSON.stringify({...bad,coins:111}));
      ydProfiles.clear();
      const p=ydReadProfile();
      valid(!p.goal&&p.coins===111,'stale bookmark');
      if(p.owned.includes('demon'))valid(!ydResearchPath(p,['demon']).length,'legacy permits');
    }
    localStorage.removeItem(k);ydProfiles.clear();
    const p=ydReadProfile(), copy=JSON.stringify(p);
    for(const id of projects.concat([...ydResearchKits.keys()])){
      const path=ydResearchRoute(p,id),budget=ydResearchBudget(p,id);
      const q=JSON.parse(copy);
      for(const row of path){
        if(row.type==='hall'){
          valid(!q.halls.includes(row.id)&&row.price===ydHallPrices[row.id],row.id);
          q.halls.push(row.id);
        }else{
          valid(!q.owned.includes(row.id)&&ydOfferable(row.id,q.owned)&&q.halls.includes(ydProjectHall(row.id).theme),row.id);
          q.owned.push(row.id);
        }
      }
      valid(!ydResearchBudget(q,id),'finished '+id);
      valid(path.reduce((s,v)=>s+v.price,0)===(budget?.cost||0),'price '+id);
    }
    valid(ydResearchPath(p,['tracker','bellkeeper','tracker']).filter(v=>v.type==='hall').length===1,'shared hall');
    valid(JSON.stringify(p)===copy,'preview changed profile');
    for(const [id,price] of [['kit:chase',246],['kit:elements',88],['kit:fort',78]]){
      valid(ydResearchBudget(p,id).cost===price,'unexpected cost '+id);
    }
    valid(!ydPinResearch('bad')&&!ydPinResearch('arrows'),'invalid pin');
    p.coins=58;ydSaveProfile(p,false);
    valid(ydPinResearch('kit:chase'),'pin with insufficient crowns');
    valid(!ydReadProfile(true).goal,'demo isolation');
    valid(ydBuy('alarmplate').ok&&p.coins===46,'ordinary purchase');
    valid(ydResearchBudget(p).cost===234&&ydResearchBudget(p).missing===188,'credit after purchase');
    valid(ydBuyHall('watch').ok&&p.coins===14&&ydResearchBudget(p).missing===188,'credit after room');
    valid(!ydBuy('tracker').ok&&p.coins===14,'no free project');
    valid(ydBuy('web').ok&&p.coins===1&&ydResearchBudget(p).missing===201,'funds remain available');
    localStorage.removeItem(k);ydProfiles.clear();
    planner.balance(58);
    return projects.length;
  },
  balance(coins){const p=ydReadProfile();p.coins=coins;ydSaveProfile(p,false)},
  read(){const p=ydReadProfile();return {coins:p.coins,goal:p.goal,budget:ydResearchBudget(p),owned:p.owned}},
  open(id){ydTech(document.querySelector('#card'),id)},
  geometry(){
    const errors=[];
    const box=e=>e.getBoundingClientRect();
    for(const el of document.querySelectorAll('.goal-sheet, .goal-sheet button, .goal-choices, .goal-steps, .goal-steps li, .goal-note, .goal-help, .goal-cost')){
      const r=box(el),t=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
      if(r.x<0||r.right>innerWidth+1||r.y<0||r.bottom>innerHeight+1||!el.contains(t)
          ||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)
        errors.push([el.id||el.className||el.tagName,el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]);
    }
    return errors;
  }
};
"""

def check():
    source=(ROOT/'index.html').read_text(encoding='utf8')
    assert source.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path=Path(work)/'index.html'
        path.write_text(source.replace(HOOK,INSPECT+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang in ['pl','en']:
            errors=[]
            p=b.new_page(locale=lang,viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            p.on('pageerror',lambda e:errors.append(e.stack))
            p.set_default_timeout(6000)
            p.goto(path.as_uri())
            p.evaluate('document.fonts.ready')
            def tap(selector):
                p.tap('#'+selector)
            def read():
                return p.evaluate('planner.read()')
            def shot(name):
                if os.getenv('YATD_SCREENSHOTS'):
                    p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'goal-{lang}-{name}.png'))
            count=p.evaluate('planner.checks()')
            tap('yd-start');local_welcome(p, tap=True);tap('yd-news-go');tap('yd-skip-intro');tap('of-gallery');tap('of-research');tap('tech-goal');tap('goal-kit-chase')
            assert read()['goal']=='' and read()['coins']==58
            tap('goal-save')
            assert read()['goal']=='kit:chase' and read()['coins']==58
            assert p.locator('#tech-alarmplate').get_attribute('aria-pressed')=='true'
            shot('tree')
            p.reload();tap('yd-start')
            assert read()['goal']=='kit:chase' and '188' in p.inner_text('.of-goal')
            p.wait_for_timeout(400);shot('office')
            tap('of-den');tap('of-research')
            assert p.locator('#tech-alarmplate').get_attribute('aria-pressed')=='true'
            tap('tech-goal')
            for w,h in [(390,844),(844,390),(320,568),(568,320),(360,640),(768,1024),(1024,546),(1280,720)]:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(60)
                assert p.locator('.goal-steps li').count()==8
                def boxes():
                    return [p.locator(s).bounding_box() for s in ('.goal-sheet','.goal-cost','.goal-steps','#goal-save')]
                before=boxes()
                for goal in ['elements','fort','chase']:
                    tap('goal-kit-'+goal)
                    assert boxes()==before,(lang,w,goal,'moved on select')
                    issues=p.evaluate('planner.geometry()')
                    assert not issues,(lang,w,goal,issues)
                if w in (390,844):shot(w)
            p.evaluate('window.yatdBack()')
            assert not p.locator('.goal-sheet').count() and p.locator('.tech-map').count()
            p.set_viewport_size(dict(width=390,height=844))
            p.evaluate("planner.open('returngate')");tap('tech-goal');tap('goal-returngate');tap('goal-save')
            assert read()['goal']=='returngate' and read()['coins']==58
            p.evaluate("planner.open('skeleton')");tap('tech-goal')
            for w,h in [(320,568),(568,320),(700,373),(844,390)]:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(60)
                issues=p.evaluate('planner.geometry()')
                assert not issues,(lang,w,'single',issues)
            tap('goal-save')
            assert not read()['goal'] and read()['coins']==58
            p.set_viewport_size(dict(width=390,height=844))
            p.evaluate('planner.balance(88)')
            tap('tech-goal');tap('goal-kit-elements');tap('goal-save')
            assert read()['goal']=='kit:elements' and read()['coins']==88
            tap('tech-action');tap('of-buy-hall');tap('of-buy-hall')
            assert read()['coins']==64 and read()['budget']['cost']==64
            tap('of-research')
            assert p.locator('#tech-flood').get_attribute('aria-pressed')=='true'
            tap('tech-action')
            assert read()['coins']==36 and read()['budget']['missing']==0
            tap('tech-action')
            assert read()['coins']==36 and p.locator('#tech-bolt').get_attribute('aria-pressed')=='true'
            tap('tech-action');p.reload()
            result=read()
            assert result['coins']==0 and not result['goal'] and 'bolt' in result['owned']
            assert not errors,errors[:2]
            print(lang,count,'projects + 3 kits, profile recovery, 9 layouts and full purchase path OK',flush=True)
            p.close()
        b.close()

if __name__=='__main__':check()
