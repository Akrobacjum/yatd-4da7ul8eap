"""Check the real office floor plan, door graph and touch navigation."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r'''
window.physicalTest=()=>{
  const expect=(ok,why)=>{if(!ok)throw Error(why)};
  let checks=0;
  for(const shape of [0,2]){
    const p=ydOfficePlan(shape),ids=Object.keys(p.layout),positions=new Set();
    expect(ids.length===27&&p.paths.length===32,'topology '+ids.length+' '+p.paths.length);
    expect(new Set(Object.values(p.scales)).size===4,'room sizes');
    expect(ids.every(id=>id==='study'||p.scales[id]<p.scales.study),'study size');
    expect(p.doors.club.some(g=>g.id==='den')&&p.doors.club.some(g=>g.id==='club-1'),'kitchen');
    expect(p.doors.gallery.some(g=>g.id==='vault-1'),'armoury');
    expect(p.doors['den-1'].some(g=>g.id==='club-3'),'training');
    for(const id of ids){
      expect(new Set(p.doors[id].map(g=>g.s+','+g.d)).size===p.doors[id].length,'duplicate door');
      expect(p.layout[id].join()===ydOfficePlan(2).layout[id].join(),'rotation');
      const xy=p.layout[id];
      expect(!positions.has(xy.join()),'overlap');positions.add(xy.join());
      for(const gate of p.doors[id]){
        expect(p.doors[gate.id].some(g=>g.id===id&&g.s===-gate.s&&g.d===-gate.d),'back door');
        const [x,y]=p.layout[gate.id];
        expect(Math.abs(Math.abs(x-xy[0])-2*Math.abs(y-xy[1]))<.01,'off axis');
        checks++;
      }
    }
    const areas=[],profiles=new Set();
    for(const id of ids){
      const f=p.floors[id], [x,y]=f.back, w=f.chord;
      const vertices=[[x+w,y+w/2],[x-w,y+w/2],...f.lip];
      expect(f.contains(320,291),id+' centre');
      profiles.add(JSON.stringify(vertices));
      const area=vertices.reduce((acc,[x1,y1],i)=>{
        const [x2,y2]=vertices[(i+1)%vertices.length];
        return acc+x1*y2-x2*y1;
      },0);
      areas.push(Math.abs(area)*p.scales[id]**2);
      for(let i=1;i<f.lip.length;i++)expect(f.lip[i-1][0]<f.lip[i][0],id+' fold');
    }
    expect(profiles.size===ids.length&&Math.max(...areas)===areas[ids.indexOf('study')],'variety / study');
    expect(p.floors['club-3'].a>p.floors['club-3'].b*1.5,'long pitch');
    expect(p.floors['den-1'].wild&&p.floors['den-1'].lip.length>=8,'broken rock');
    const decks=new Set();
    for(const path of p.paths){
      decks.add(JSON.stringify(path.courses));
      for(let i=0;i<80;i++){
        const [x,y]=path.at(i*path.length/80);
        expect(path.contains(x,y),path.id+' worker outside bridge');
      }
      for(const [key,f,q] of [[path.from,1,0],[path.id,-1,path.length]]){
        const [x,y]=path.at(q),[l,t]=p.layout[key],k=p.scales[key];
        const gate=p.doors[key].find(g=>g.s===path.s*f&&g.d===path.d*f);
        expect(gate&&Math.abs(x-l-320-(gate.x-320)*k)<.01&&Math.abs(y-t-291-(gate.y-291)*k)<.01,'misaligned door');
        const floor=p.floors[key];
        const sill=gate.d>0?floor.edge(gate.x):145+Math.abs(gate.x-floor.back[0])/2;
        expect(Math.abs(gate.y-sill)<.01,'sill detached from masonry');
        if(gate.d>0){
          const corner=floor.lip.at(gate.s>0?-2:1)[0];
          expect((gate.x-corner)*gate.s>1.5*29.2,'foundation cuts the threshold '+key);
        }else expect(Math.abs(gate.x-floor.back[0])-floor.chord>34,'wall blocks the arch '+key);
        expect(path.contains(x,y),key);
      }
    }
    expect(decks.size>=8&&p.paths.some(r=>r.courses.some(c=>Math.abs(c.turn)===2)),'bridge bends');
  }
  return checks;
};
'''
def zoom_out(p):
  p.wait_for_timeout(470)
  scene=p.locator('.of-scene').bounding_box()
  p.mouse.move(scene['x']+scene['width']/2,scene['y']+scene['height']/2)
  for _ in range(5):p.mouse.wheel(0,360)
  p.wait_for_selector('.of-overview.of-atlas')

with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
 path=Path(d)/'map.html'
 path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,INSPECT+HOOK),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
 errors=[]
 for w,h in [(390,844),(568,320)]:
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,locale='pl-PL')
  p.on('pageerror',lambda e: errors.append(e.stack));p.set_default_timeout(4500)
  p.goto(path.as_uri());assert p.evaluate('physicalTest()')==128
  p.tap('#yd-start');local_welcome(p, tap=True);p.tap('#yd-skip-intro')
  p.wait_for_timeout(650)
  assert p.locator('#yd-setup,#start-tut,#start-continue').count()==0
  zoom_out(p);p.wait_for_timeout(550)
  centers=p.evaluate("""()=>[...document.querySelectorAll('.of-interior')].map(e=>{
    const v=e.getBoundingClientRect();return [e.dataset.room,v.x+v.width*.5,v.y+v.height*.58];
  })""")
  assert len(centers)==27
  for room,x,y in centers:
   assert 0<x<w and 0<y<h,(room,x,y)
   hit=p.evaluate('([x,y])=>document.elementFromPoint(x,y).closest("button")?.id||""',[x,y])
   assert hit in ('','of-'+room),(w,room,x,y,hit)
  p.touchscreen.tap(*next(c[1:] for c in centers if c[0]=='den-3'))
  assert p.locator('.of-frame').get_attribute('data-room')=='den-3'
  for room in ('den-2','den-1','den','study','archive','archive-1','archive-2','archive-3','archive-4'):
   p.wait_for_timeout(750)
   p.tap('#of-gate-'+room)
   assert p.locator('.of-frame').get_attribute('data-room')==room,room
  assert p.locator('.of-return button').count()==1 and not p.locator('#of-map').count()
  assert p.locator('.of-return #yd-back').inner_text()=='Wstecz'
  p.tap('#yd-back')
  assert p.locator('.of-frame').get_attribute('data-room')=='map'
  p.tap('#of-den');p.tap('#of-item-goblin')
  assert p.evaluate('window.yatdBack()')
  assert p.locator('#of-item-goblin').get_attribute('aria-pressed')=='false'
  p.keyboard.press('Escape')
  assert p.locator('.of-frame').get_attribute('data-room')=='map'
  assert not p.evaluate('window.yatdBack()')
  p.tap('#of-study')
  assert p.locator('#start-continue').is_disabled()
  p.tap('#start-tut');p.tap('#yd-skip-intro');p.tap('#yd-exchange')
  assert p.locator('#vault-exchange').is_visible()
  p.tap('#yd-back');p.tap('#yd-pass');assert p.locator('#vault-pass').is_visible()
  assert not errors,errors[:1]
  print('PASS',w,'25 rooms, actual touch on floor plan, nine gates, start + wallet',flush=True)
  p.close()
 b.close()
