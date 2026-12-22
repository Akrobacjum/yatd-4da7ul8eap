"""Between waves a small eye marks each trap the guild knows about. While the player holds a
trap, a struck out eye marks each place where the guild expects one in vain.

Checked at several zooms, map positions and graphics levels: every eye lands on its own
tile or wall face, and a rumour that can no longer mean anything draws none.
"""
from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
FIX="""window.eyesQA=(zoom,cx,cy,level)=>{
  const R=run.rumor.traps,want=[],add=(k,t)=>R.set(k,{type:t,wave:run.wave});
  R.clear();setTrayOpen(false,true);trayTick(1);viewTick(1);
  GFX.auto=0;GFX.mode=level;GFX.lvl=GFX_LEVELS[level];
  cam.s=zoom;centerOn(WW*cx,WH*cy);
  for(const [k,it] of fl.items)if(LOOKS_TRAP(it.type)){add(k,it.type);want.push([k,'known',it])}
  const count={known:want.length,floor:0,wall:0,none:0};
  for(let y=1;y<WH-1;y++)for(let x=1;x<WW-1;x++){
    const k=key(x,y),s=slotOf(x,y);
    if(fl.items.has(k)){if(!LOOKS_TRAP(fl.items.get(k).type)){add(k,'spikes');count.none++}continue}
    if(s==='wall'&&(x+y)%2){add(k,'arrows');want.push([k,'wall',{type:'arrows',x,y}]);count.wall++}
    else if(s==='floor'&&(x+y)%2){add(k,'spikes');want.push([k,'floor',{type:'spikes',x,y}]);count.floor++}
    else if(tileAt(x,y)===WALL){add(k,'spikes');count.none++}
  }
  const errors=[],hold=selected;let drawn=0,wanted=0;
  for(const held of [null,'spikes','arrows']){
  selected=held;
  const seen=[],saved=eyeIcon;
  eyeIcon=function(px,py,u,filled){const m=ctx.getTransform(),q=m.transformPoint({x:px,y:py});seen.push([q.x/ctx.canvas.width*FW,q.y/ctx.canvas.height*FH,filled]);return saved(px,py,u,filled)};
  try{draw()}finally{eyeIcon=saved}
  screenT();
  const m=ctx.getTransform(),T=cam.s,shown=want.filter(q=>q[1]==='known'||q[1]==='floor'&&held==='spikes'||q[1]==='wall'&&held==='arrows');
  drawn+=seen.length;wanted+=shown.length;
  for(const [k,kind,it] of shown){
    let p=itemAnchor(it);
    if(kind==='known')p=[p[0]+T*.3,p[1]-T*.42];
    const q=m.transformPoint({x:p[0],y:p[1]});q.x*=FW/ctx.canvas.width;q.y*=FH/ctx.canvas.height;
    if(!seen.some(s=>Math.hypot(s[0]-q.x,s[1]-q.y)<=2&&s[2]===(kind==='known')))errors.push([k,kind,q.x,q.y,seen.map(s=>Math.round(Math.hypot(s[0]-q.x,s[1]-q.y))).sort((a,b)=>a-b)[0]]);
  }
  if(seen.length!==shown.length)errors.push([held,seen.length,shown.length]);
  }
  selected=hold;R.clear();
  return {drawn,wanted,count,errors:errors.slice(0,4)};
};"""
def test():
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        page=Path(work)/'eyes.html'
        source=(ROOT/'index.html').read_text(encoding='utf8')
        page.write_text(source.replace(HOOK,FIX+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h in ((390,844),(1366,768)):
            p=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=2 if w<900 else 1)
            errors=[];p.on('pageerror',lambda e:errors.append(e.stack))
            p.goto(page.as_uri());p.locator('#yd-start').click();local_welcome(p)
            if p.locator('#yd-skip-intro').count():p.locator('#yd-skip-intro').click()
            p.locator('#of-study').click();p.locator('#yd-setup').click();p.locator('#yd-begin').click()
            p.wait_for_timeout(300)
            for view in ((22,.5,.5,'ultra'),(40,.3,.6,'medium'),(64,.6,.3,'low')):
                r=p.evaluate('a=>eyesQA(...a)',view)
                assert not r['errors'] and r['drawn']==r['wanted'] and all(r['count'].values()),(w,view,r)
            assert not errors,errors
            print(w,'rumour eyes PASS',r['count'],flush=True)
            p.close()
        b.close()
if __name__=='__main__':test()
