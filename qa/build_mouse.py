"""A mouse moves, upgrades and removes placed things with the same gestures as a finger, between waves and in a paused one.
Real mouse and touch events in the web, Windows and Android shells. No network or player data."""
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
  function wave(){
    // furniture far from the gate: a room with heroes in it is closed for changes
    const far=fl.rooms.findLast(r=>r.kind==='room'&&r.tiles.some(([x,y])=>crateOk(x,y)));
    run.unlocked.add('crate');tryPlace('crate',...far.tiles.find(([x,y])=>crateOk(x,y)));
    startWave();for(let i=0;i<38;i++)step(.05);
    setTrayOpen(true,true);fl.essence=500;clearUndo();cam.manualUntil=realNow+120;
    trap=[...fl.items.values()].find(t=>t.type==='spikes'&&!raidMoveBlock(t));
    cabinet=[...fl.objects.values()].find(t=>!fl.items.get(key(t.x,t.y))&&!raidObjBlock(t));
    if(!trap||!cabinet)throw Error('nothing away from heroes: '+[!!trap,!!cabinet,[...fl.items.values()].map(t=>t.type+':'+raidMoveBlock(t)),fl.objects.size]);
    src=[trap.x,trap.y];dst=null;
    return fl.phase+paused;
  }
  return {start,aim,state,wave,camera:()=>[cam.ox,cam.oy],tip:()=>$('#hov').hidden?'':$('#hov').innerText};
})();
"""
def test():
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
  only=os.environ.get('ONLY')   # e.g. ONLY=android: one shell, so that they can run side by side
  for shell,lang,w,h,touch in [('desktop','pl',1366,768,False),('web','en',1280,720,False),('desktop','en',1024,600,False),('android','pl',844,390,True)]:
   if only and only!=shell:continue
   html=(ROOT/(shell+'.html')).read_text()
   assert html.count(HOOK)==1
   ctx=br.new_context(viewport=dict(width=w,height=h),locale=lang,reduced_motion='reduce',service_workers='block',has_touch=touch,is_mobile=touch)
   page=ctx.new_page()
   page.set_default_timeout(3900)
   if shell=='desktop':page.add_init_script('window.YATD_DESKTOP=true')
   url='https://yatd.example/'
   page.route('**/*',lambda r:r.fulfill(body=html.replace(HOOK,TEST+HOOK),content_type='text/html; charset=utf-8') if r.request.url==url else r.abort())
   errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
   page.goto(url);page.evaluate('mouseBuild.start()');page.wait_for_timeout(600)
   cdp=ctx.new_cdp_session(page) if touch else None
   def state():return page.evaluate('mouseBuild.state()')
   def press(which,hold=0,times=1,gap=60,wander=0):
    x,y=page.evaluate('s=>mouseBuild.aim(s)',which)
    for i in range(times):
     if i:page.wait_for_timeout(gap)
     if touch:
      cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y)]))
      if hold:page.wait_for_timeout(hold)
      cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
     else:
      page.mouse.move(x,y);page.mouse.down()
      if wander:page.mouse.move(x+wander,y,steps=4)
      if hold:page.wait_for_timeout(hold)
      page.mouse.up()
    assert not state()['popup'],state()
   def cancel():
    if touch:press('src')
    else:page.keyboard.press('Escape')
   def undo():
    if touch:page.evaluate("document.querySelector('#btn-undo').click()")
    else:page.keyboard.press('Control+z')
   for phase in ('build','raid'):
    if phase=='raid':
     page.reload();page.evaluate('mouseBuild.start()');page.wait_for_timeout(300)
     assert page.evaluate('mouseBuild.wave()')=='raidtrue'
     page.wait_for_timeout(600)
    # one click picks up, the same element puts it back
    press('src');assert state()['moving'],state()
    page.wait_for_timeout(600)
    press('src');assert not state()['moving'] and state()['level']==1 and state()['balance']==500,state()
    page.wait_for_timeout(600)
    press('src');cancel() if not touch else (page.wait_for_timeout(600),cancel())
    assert not state()['moving'] and state()['balance']==500,state()
    page.wait_for_timeout(600)
    # two quick clicks upgrade; a mouse may be as slow as a Windows double click
    press('src',times=2,gap=60 if touch else 250)
    assert state()['level']==2 and state()['balance']<500 and not state()['moving'],state()
    price=state()['balance'];page.wait_for_timeout(600)
    press('src');press('dest')
    assert state()['atDest'] and not state()['moving'] and state()['level']==2 and state()['balance']==price,state()
    page.wait_for_timeout(600)
    if not touch:
     # the tip names the gestures, the price and the refund; nothing covers the tiles while something is in hand
     x,y=page.evaluate("mouseBuild.aim('dest')");page.mouse.move(x+3,y);page.mouse.move(x,y);page.wait_for_timeout(500)
     tip=page.evaluate('mouseBuild.tip()')
     assert ('Przytrzymaj: usuń (+' if lang=='pl' else 'Hold: remove (+') in tip,tip
     if lang=='pl' and os.environ.get('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/tip-'+phase+'.png')
     press('dest');page.mouse.move(x+3,y);page.mouse.move(x,y);page.wait_for_timeout(500)
     assert not page.evaluate('mouseBuild.tip()');page.keyboard.press('Escape')
     page.wait_for_timeout(600)
     # a drag that starts on the trap moves the map, not the trap
     c=page.evaluate('mouseBuild.camera()');press('dest',hold=700,wander=40)
     assert state()['exists'] and not state()['moving'],state()
     page.wait_for_timeout(600)
    # a short press is a click, a long one removes and pays back
    press('dest',hold=700)
    assert not state()['exists'] and state()['balance']==500,state()
    undo();assert state()['exists'] and state()['balance']==price and state()['level']==2,state()
    # furniture
    press('obj');assert state()['obj'],state()
    page.wait_for_timeout(600)
    press('obj');assert not state()['obj'] and state()['cabinet'],state()
    press('obj',hold=700)
    assert not state()['cabinet'],state()
    undo();assert state()['cabinet'],state()
    assert not errors,errors
    print('PASS','touch' if touch else 'mouse',shell,lang,w,h,phase,'pick up, put back, upgrade, move, remove, refund, undo and furniture',flush=True)
   ctx.close()
  br.close()
if __name__=='__main__':test()
