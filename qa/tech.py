"""Research tree regression checks against an isolated copy of the browser build."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = """
  window.researchCheck = {
    open(id) {
      userStarted=false;
      document.querySelector('#overlay').classList.add('home');
      ydTech(document.querySelector('#card'),id,()=>{window.backCalled=true});
    },
    inventory() {return ydStore()},
    parent(id) {return ydResearch.get(id).parent},
    closed() {
      const {halls,owned}=ydStore();
      const result=[];
      for(const {id} of YD_STOCK) {
        const hall=ydProjectHall(id);
        if(!halls.includes(hall.theme)&&!owned.includes(id))
          result.push({id,...hall,ready:ydOfferable(id,owned)});
      }
      return result;
    },
    setup() {
      const ids=YD_RESEARCH.flatMap(g=>g.nodes.map(n=>n.id));
      const require=(v,msg)=>{if(!v)throw Error(msg)};
      require(ids.length===YD_STOCK.length && new Set(ids).size===ids.length, 'missing or duplicated nodes');
      const p=ydReadProfile();
      p.coins=250;
      const {halls}=ydStore();
      for(const {id,price} of YD_STOCK) {
        const node=ydResearch.get(id),hall=ydProjectHall(id);
        require(node, 'unmapped '+id);
        require(hall?.room&&hall.theme&&hall.name&&Number.isInteger(hall.price),'missing hall '+id);
        require(!KINDS[id] || KIND_INFO[KINDS[id]].items.includes(node.parent),'bad lair '+id);
        if(!ydOfferable(id,p.owned)||!halls.includes(hall.theme))
          require(!ydBuy(id).ok,'bypassed dependency '+id);
      }
      require(p.coins===250,'rejected purchases changed wallet');
      require(YD_STOCK.reduce((s,o)=>s+o.price,0)===3663,'research prices');
      return ids.length;
    },
    prepareWeb() {
      const p=ydReadProfile();
      if(!['web','k_spider'].every(id=>p.halls.includes(ydProjectHall(id).theme)))throw Error('missing starter hall');
      p.coins=15;
      if(ydBuy('web').ok||p.coins!==15)throw Error('price check at one below cost');
      p.coins=16;
      ydSaveProfile(p,!!window.YD.demo);
    },
    legacy() {
      const k=ydOfficeKey(!!window.YD.demo);
      localStorage.setItem(k,JSON.stringify({coins:50,owned:['demon','skeleton']}));
      ydProfiles.clear();
      return ydOwned('demon') && !ydOwned('hound') && ydBuy('zombie').ok && ydOwned('skeleton');
    }
  };
"""
GEOMETRY = """() => {
  const box=el=>el.getBoundingClientRect();
  const field=box(document.querySelector('.tech-field'));
  const errors=[];
  const map=document.querySelector('.tech-map');
  if(map.scrollWidth>map.clientWidth || map.scrollHeight>map.clientHeight || map.scrollLeft || map.scrollTop)
    errors.push(['scrollable map',map.scrollWidth,map.scrollHeight]);
  const nodes=[...map.querySelectorAll('.tech-node')];
  if(new Set(nodes.map(n=>[n.offsetWidth,n.offsetHeight].join('x'))).size!==1) errors.push(['unequal node sizes']);
  if(innerWidth>=390 && innerHeight>=844&&innerWidth<=innerHeight&&nodes.some(n=>n.dataset.shape==='tile'))errors.push(['hidden names']);
  for(const n of nodes){
    const r=box(n);
    if(r.left<field.left-1 || r.right>field.right+1 || r.top<field.top-1 || r.bottom>field.bottom+1)
      errors.push(['outside tree',n.id,r,field]);
    if(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.tech-node')!==n)
      errors.push(['unreachable',n.id]);
    if(innerWidth<=innerHeight && (r.width<43||r.height<43))errors.push(['small node',n.id,r]);
    const id=n.id.slice(5);
    if(n.dataset.hall==='true' && n.dataset.state!=='locked')errors.push(['missing hall lock',id]);
    const parent=researchCheck.parent(id);
    const edge=map.querySelector('path[data-to="'+id+'"]');
    if(parent){
      const p=box(document.querySelector('#tech-'+parent));
      if(!edge?.getAttribute('marker-end') || edge.dataset.from!==parent || p.bottom>=r.top)errors.push(['missing vertical edge',id,parent]);
    }else if(edge)errors.push(['stray edge',id]);
  }
  for(const el of document.querySelectorAll('.tech-heading,.tech-footer button,.tech-node,.tech-detail,.tech-copy,.tech-status,.tech-tabs>button,.tech-name,.tech-map canvas')) {
    if(el.offsetWidth+2<el.scrollWidth||el.offsetHeight+2<el.scrollHeight)
      errors.push(['overflow',el.id||el.className,el.offsetHeight,el.scrollHeight,el.offsetWidth,el.scrollWidth]);
    if(el.matches('canvas') && !el.getContext('2d').getImageData(0,0,96,96).data.some(v=>v))
      errors.push(['blank icon',el.parentElement.id]);
    if(el.closest('.tech-map'))continue;
    const rect=box(el);
    if(rect.x<0||rect.y<0||rect.bottom>innerHeight+1||rect.right>innerWidth+1)
      errors.push(['outside screen',el.id||el.className,rect]);
  }
  return errors;
}"""
def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work)/'index.html'
        pagefile.write_text(game.replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang in ['pl','en']:
            errors=[]
            page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
            page.on('pageerror',lambda e: errors.append(e.stack))
            page.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            page.goto(pagefile.as_uri())
            page.set_default_timeout(2500)
            count=page.evaluate('researchCheck.setup()')
            closed=page.evaluate('researchCheck.closed()')
            for ready in (True,False):
                hall=next(h for h in closed if h['ready']==ready)
                page.evaluate('id=>researchCheck.open(id)',hall['id'])
                node=page.locator('#tech-'+hall['id'])
                assert node.get_attribute('data-state')=='locked'
                assert hall['name'] in page.locator('.tech-status').inner_text()
                action=page.locator('#tech-action')
                assert ('Zbuduj salę' if lang=='pl' else 'Build hall') in action.inner_text()
                assert '♛ '+str(hall['price']) in action.inner_text()
                action.tap()
                assert page.locator('.of-frame').get_attribute('data-room')==hall['room']
                assert page.evaluate('researchCheck.inventory().coins')==250
            page.evaluate('researchCheck.prepareWeb()')
            page.evaluate("researchCheck.open('k_spider')")
            button=page.locator('#tech-web')
            button.hover()
            page.mouse.down()
            tip=page.locator('#tip')
            tip.wait_for(state='visible')
            assert page.evaluate("""() => {
              const pop=document.querySelector('#tip'),overlay=document.querySelector('#overlay');
              const r=pop.getBoundingClientRect();
              return +getComputedStyle(pop).zIndex>+getComputedStyle(overlay).zIndex && r.top>=0 && r.bottom<=innerHeight;
            }""")
            page.mouse.up()
            assert not tip.is_visible()
            assert page.locator('#tech-k_spider').get_attribute('aria-pressed')=='true'
            page.locator('#tech-action').tap()
            assert page.locator('#tech-web').get_attribute('aria-pressed')=='true'
            page.locator('#tech-action').tap()
            assert page.evaluate("researchCheck.inventory().coins===0 && researchCheck.inventory().owned.includes('web')")
            assert page.locator('#tech-action').is_disabled()
            assert page.locator('#tech-k_spider').get_attribute('data-state')=='open'
            page.keyboard.press('ArrowRight')
            assert page.locator('#tech-k_spider').get_attribute('aria-pressed')=='true'
            page.keyboard.press('ArrowLeft')
            assert page.locator('#tech-web').get_attribute('aria-pressed')=='true'
            page.keyboard.press('ArrowDown')
            assert page.locator('#tech-k_spider').get_attribute('aria-pressed')=='true'
            page.keyboard.press('ArrowUp')
            assert page.locator('#tech-web').get_attribute('aria-pressed')=='true'
            page.wait_for_function("() => JSON.parse(localStorage.getItem('yatd-office-v1')||'{}').owned?.includes('web')")
            page.reload()
            assert page.evaluate("researchCheck.inventory().owned.includes('web')")
            page.evaluate("researchCheck.open('spider')")
            assert page.locator('#tech-spider .tech-name').inner_text() == ('Pająk' if lang=='pl' else 'Spider')
            for width,height in [(320,568),(568,320),(360,640),(390,844),(844,390),(768,1024),(1280,768)]:
                page.set_viewport_size({'width':width,'height':height})
                page.wait_for_timeout(80)
                total=0
                sizes=set()
                layout=lambda: [page.locator(s).bounding_box() for s in ('.yd-pane.tech','.tech-field','.tech-detail','#tech-action')]
                bounds=layout()
                for tab in page.locator('.tech-tabs button').all():
                    tab.tap()
                    # A second tap on the open branch must not redraw it.
                    page.evaluate("window.kept=document.querySelector('.tech-map>svg')");tab.tap()
                    assert page.evaluate("kept===document.querySelector('.tech-map>svg')")
                    total+=page.locator('.tech-node').count()
                    sizes.add(page.locator('.tech-node').first.evaluate('n=>n.offsetWidth+"x"+n.offsetHeight'))
                    assert layout()==bounds,(lang,width,'panel changed size')
                    issues=page.evaluate(GEOMETRY)
                    assert not issues,(lang,width,issues)
                assert total==count
                assert len(sizes)==1,(lang,width,sizes)
            page.locator('#yd-back').tap()
            assert page.evaluate('backCalled && researchCheck.legacy()')
            assert not errors,errors
            print(lang,count,'projects, 7 layouts, purchases and legacy saves OK')
            page.close()
        b.close()
if __name__=='__main__':test()
