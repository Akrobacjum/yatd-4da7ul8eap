"""Check class armour, weapon geometry and levels in the compiled browser game.
Run python build.py, then CHROMIUM=/path/to/chromium python qa/gear.py.
"""
from pathlib import Path
import tempfile
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testGear = () => {
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  c.width=156;c.height=100;
  const pixels=ctx=>ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data;
  const differs=(a,b)=>a.some((n,i)=>n!==b[i]);
  const check=(condition,text)=>{if(!condition)throw Error(text)};
  let renders=0;
  const draw=(type,level,inv=[])=>{
    g.clearRect(0,0,c.width,c.height);
    ydActor(g,type,78,98,66,1,{seed:1,level,inv,pose:'idle',frameIndex:0});
    renders++;
    return pixels(g);
  };
  // Only test foreground alpha for an item's silhouette, so a change of
  // palette cannot pass for different armour or a different weapon.
  const contour=a=>{
    let s='';
    for(let i=3;i<a.length;i+=4)if(a[i])s+=i+',';
    return s;
  };
  for(const type of Object.keys(HEROES)){
    const levels=[];
    for(const level of [...Array.from({length:40},(_,i)=>i+1),60,61,100,101,1024,1025]){
      const pic=draw(type,level);
      check(levels.every(p=>differs(p,pic)),type+' duplicate level '+level);
      levels.push(pic);
    }
    for(const item of ['weapon','armor','boots','charm','amulet']){
      const ranks=[],shapes=new Set();
      for(const r of [0,1,2,3,4,5,6,7,10,12,16,20,64,65]){
        const pic=draw(type,4,r?[{type:item,r}]:[]);
        check(ranks.every(p=>differs(p,pic)),[type,item,'duplicate rank',r].join(' '));
        ranks.push(pic);shapes.add(contour(pic));
      }
      if(item==='armor'||item==='weapon')check(shapes.size>=5,[type,item,'too few silhouettes',shapes.size].join(' '));
    }
    const h={type,nm:'test',id:1,state:'wait',hp:50,max:50,lvl:3,inv:[]};
    const portrait=()=>pixels(ydPortrait(h).getContext('2d'));
    const unarmoured=portrait();
    h.inv=[{type:'armor',r:2},{type:'weapon',r:2}];
    const armoured=portrait();
    check(differs(unarmoured,armoured),type+' inspector ignores equipment');
    h.lvl=10;
    check(differs(armoured,portrait()),type+' inspector ignores level');
    const pose=ydHeroArt(h,{x:fl.heart.x,y:fl.heart.y},{});
    check(pose.level===10&&pose.inv===h.inv,type+' live equipment binding');
    h.inv=[];h.lvl=3;
    check(!differs(unarmoured,portrait()),type+' stale equipment after removal');
  }
  return {classes:Object.keys(HEROES).length,renders};
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'gear.html'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(path.as_uri())
    print(page.evaluate('testGear()'))
    assert not errors,errors
    browser.close()
