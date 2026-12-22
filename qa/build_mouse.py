"""Use real mouse events in the web and Windows shells. No network or player data."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
TEST=r"""
window.mouseBuild=(()=>{
  let trap,src,dst,cabinet;
  function start(){
    while(modalKind)closeModal();
    userStarted=true;Object.assign(window.YD,{mode:'classic',demo:false});
    const old=Math.random;let seed=7110;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    try{newRun(false)}finally{Math.random=old}
    while(modalKind)closeModal();
    for(const t of Object.keys(ITEMS))run.unlocked.add(t);
    fl.essence=500;pickTab('traps','spikes');setTrayOpen(true,true);selected=null;
    resize();cam.manualUntil=realNow+120;
    trap=[...fl.items.values()].find(t=>t.type==='spikes');
    src=[trap.x,trap.y];
    cabinet=[...fl.objects.values()].find(t=>!fl.items.get(key(t.x,t.y)));
    cam.s=Math.max(42,cam.s);centerOn(trap.x+.5,trap.y+.5);
  }
  function aim(which){
    if(which==='dest'){
      for(let y=1;y<WH-1&&!dst;y++)for(let x=1;x<WW-1;x++){
        const d=moveTarget(trap,x+.5,y+.5);
        if(!d||d[0]!==x||d[1]!==y)continue;
        centerOn(x+.5,y+.5);
        const point=tapWorld(...W2S(x+.5,y+.5,0));
        if(Math.floor(point.x)===x&&Math.floor(point.y)===y){dst=d;break}
      }
    }
    const [x,y]=which==='obj'?[cabinet.x,cabinet.y]:which==='dest'?dst:src;
    centerOn(x+.5,y+.5);
    const [sx,sy]=W2S(x+.5,y+.5,which==='obj'?.4:0),r=cv.getBoundingClientRect();
    return [r.left+OX+sx,r.top+OY+sy];
  }
  function state(){
    const t=fl.items.get(key(trap.x,trap.y));
    return {moving:!!movingKey,obj:!!movingObj,exists:!!t,level:t?.lvl||1,balance:fl.essence,atDest:!!dst&&trap.x===dst[0]&&trap.y===dst[1],
      cabinet:!!objOn(cabinet.x,cabinet.y),popup:modalKind};
  }
  return {start,aim,state};
})();
"""
def test():
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
  for shell,lang,w,h in [('desktop','pl',1366,768),('web','en',1280,720),('desktop','en',1024,600)]:
   html=(ROOT/(shell+'.html')).read_text()
   assert html.count(HOOK)==1
   page=br.new_page(viewport=dict(width=w,height=h),locale=lang,reduced_motion='reduce',service_workers='block')
   page.set_default_timeout(3900)
   if shell=='desktop':page.add_init_script('window.YATD_DESKTOP=true')
   url='https://yatd.example/'
   page.route('**/*',lambda r:r.fulfill(body=html.replace(HOOK,TEST+HOOK),content_type='text/html; charset=utf-8') if r.request.url==url else r.abort())
   errors=[];page.on('pageerror',lambda e: errors.append(e.stack))
   page.goto(url);page.evaluate('mouseBuild.start()');page.wait_for_timeout(600)
   def state():return page.evaluate('mouseBuild.state()')
   def aim(where):
    point=page.evaluate('s=>mouseBuild.aim(s)',where)
    page.mouse.click(*point)
   for sel in ['#sub-dmg','#sub-weak','#sub-hold','#sub-fear']:
    delta=page.locator(sel).evaluate("""e=>{
     const node=[...e.childNodes].find(c=>c.textContent.trim());
     const a=e.getBoundingClientRect(), r=new Range();r.selectNodeContents(node);
     const b=r.getBoundingClientRect();return [(b.left+b.right-a.left-a.right)/2,(b.top+b.bottom-a.top-a.bottom)/2]
    }""")
    assert max(map(abs,delta))<3,(sel,delta)
   aim('src')
   assert state()['popup']=='item',state()
   def rect(): return page.locator('#card').bounding_box()
   frame=rect();page.click('#sheet-move')
   assert state()['moving'] and not state()['popup'],state()
   page.keyboard.press('Escape')
   assert not state()['moving'] and state()['balance']==500
   aim('src');page.click('#sheet-upgrade')
   assert state()['level']==2 and state()['balance']<500 and frame==rect(),(state(),frame,rect())
   price=state()['balance'];page.click('#sheet-move');aim('dest')
   assert state()['atDest'] and not state()['moving'] and state()['level']==2 and state()['balance']==price,state()
   aim('dest');page.click('#sheet-remove')
   assert not state()['exists'] and state()['balance']==500,state()
   page.keyboard.press('Control+z')
   assert state()['exists'] and state()['balance']==price and state()['level']==2,state()
   aim('obj');page.click('#sheet-move')
   assert state()['obj'],state()
   page.keyboard.press('Escape');aim('obj');page.click('#sheet-remove')
   assert not state()['cabinet'] and not errors,(state(),errors)
   print('PASS mouse',shell,lang,w,h,'tabs, cancel, upgrade, move, remove, refund, undo and furniture')
   page.close()
  br.close()
if __name__=='__main__':test()
