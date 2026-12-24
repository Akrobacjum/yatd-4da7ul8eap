"""Verify every stock item has a dedicated, selectable display. Run after build.py."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testExhibits = () => {
    const assert=(ok,msg)=>{if(!ok)throw new Error(msg)};
    const seen=new Set(),themes=new Set(),poses=new Map();
    const expected=new Map(YD_STOCK.map(o=>[o.id, o.kind]));
    const wings={den:['monster'],gallery:['trap'],vault:['loot','object'],archive:['dungeon','guild']};
    const c=document.createElement('canvas'),art=ydOfficeArt(c);
    const original=ydActor;
    ydActor=(ctx,type,x,y,height,face,options)=>{
      // A miniature bat or ghost in a cabinet uses the same renderer but
      // does not occupy a bed and must not count as a resident.
      if(ctx.canvas===c){
        if(!poses.has(type))poses.set(type,new Set());
        poses.get(type).add(options.pose);
      }
      return original(ctx,type,x,y,height,face,options);
    };
    let checks=0;
    for(const [wing,kinds] of Object.entries(wings)) {
      for(const [j,{theme,items,name}] of ydExhibitionRooms(wing).entries()) {
        assert(theme && !themes.has(theme) && name && items.length<=9 && items.length>0, 'Invalid hall '+theme);
        themes.add(theme);
        const slot=['study','gallery','den','vault','archive'][j];
        art.background(wing,theme,slot);
        function check(t,owned){
          const hits=art.paint(t,items,null,0,owned);
          assert(hits.length===items.length,'Missing exhibit in '+theme);
          for(const [i,v] of hits.entries()){
            assert(v.id===items[i], 'Wrong order '+v.id);
            assert(v.x>=v.r && v.y>=v.r && v.x+v.r<=c.width && v.y+v.r<=c.height,'Offscreen '+v.id);
            for(const h of hits)if(h!==v){
              assert(Math.hypot(v.x-h.x,v.y-h.y)>v.r,'Cannot tap '+v.id);
            }
          }
          ++checks;return hits;
        }
        check(1,new Set());
        const locked=c.toDataURL();
        check(1,new Set(YD_KIT));
        check(1,new Set(items));
        assert(c.toDataURL()!==locked,'Nothing revealed in '+theme);
        for(const [i,id] of items.entries()){
          assert(kinds.includes(expected.get(id))||id==='junkheap', 'Wrong room '+id);   // the heap stands with the weapons (0.37.0)
          assert(!seen.has(id),'Duplicate '+id);seen.add(id);
          if(wing!=='den')assert(ydMiniature(id),'Missing miniature '+id);
        }
        if(wing==='den'){
          art.play(3);
          for(let t=0;t<20;t+=.125)check(t);
          art.play(Infinity);
          for(const [i,id] of items.entries()){
            for(const [order,t] of [['eat',22+i*12],['sleep',28+i*12]]){
              const p=check(t)[i];
              art.call(id,t,i,order);
              const q=check(t)[i];
              assert(Math.hypot(q.x-p.x,q.y-p.y)<1.1,'Teleport '+id);
              poses.get(id).clear();
              for(let n=1;n<7;n++)check(t+n-.5);
              assert(poses.get(id).has(order),'Failed to '+order+' '+id);
            }
          }
        }
      }
    }
    assert(seen.size===expected.size,'Missing stock');
    const residents=YD_STOCK.filter(o=>o.kind==='monster').length;
    assert(poses.size===residents&&[...poses.keys()].every(id=>expected.get(id)==='monster'),'Missing residents');
    art.background('study');
    assert(art.paint(0,[],null,0).map(o=>o.id).sort().join(',')==='archive,den,desk,gallery,mem_days,mem_monster,mem_return,mem_thief,mem_trophies,vault','Study navigation');
    ydActor=original;
    return {rooms:themes.size,residents,stock:seen.size,checks};
};
"""
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    path=Path(td)/'test.html';game=(ROOT/'index.html').read_text(encoding='utf-8')
    assert HOOK in game
    path.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf-8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    page.goto(path.as_uri())
    print(page.evaluate('testExhibits()'))
    browser.close()
