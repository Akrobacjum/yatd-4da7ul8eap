"""Simulate real office routes, visitor speech and unlocks without player data."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
TEST=r"""
window.check381=(shape,mask,profile)=>{
 const plan=ydOfficePlan(shape),ids=ydExhibitionRooms('den').flatMap(h=>h.items);
 const owned=new Set(profile===1?['goblin']:profile===2?['goblin','archer']:ids);
 const all=ydOfficeHalls('club').map(h=>h.theme);
 const halls=ydOfficeHalls('den').map(h=>h.theme).concat(all.filter((s,i)=>mask&(1<<i)));
 const wings=Object.fromEntries(Object.keys(plan.layout).map(id=>[id,{clock:{}}]));
 const ok=(x,m)=>{if(!x)throw Error([shape,mask,profile,m].join(' '))};
 const draw=ydOfficeRoam(null,plan,owned,halls,wings),{crew,rooms,visitors,team}=draw.rounds;
 const walk=crew.map(m=>m.id),clubs=[...rooms.values()].filter(r=>r.wing==='club'&&!r.site);
 const book={transient:true,wave:1,v:1,rooms:{},reports:[]};
 ok(walk.length===10&&new Set(walk).size===(profile===1?3:profile===2?2:10),'walker balance '+walk);
 if(profile===1)ok(walk.includes('skeleton')&&walk.includes('ogre')&&owned.size===1,'starter visitors');
 if(mask===31&&profile===27){
   const cast=[...walk,...Object.values(team.residents).flat(),...visitors.map(m=>m.id)];
   ok(new Set(cast).size===Math.min(owned.size,cast.length),'repeated species '+cast);
 }
 if(profile===2)ok(walk.filter(k=>k==='archer').length===5,'second unlock');
 if(profile>1)ok(walk.every(k=>owned.has(k)),'locked walkers');
 ok(visitors.length===(clubs.length?clubs.length+1:0),'break roster');
 if(!clubs.length)return {walk};
 const shifts={},joins=new Map(),locations={},samples={},active={},paths=new Set();
 for(const r of clubs){
   const c=wings[r.id].clock;
   ok(c.hosts381.every(k=>owned.has(k))&&new Set(c.hosts381).size===Math.min(2,owned.size),'hosts '+r.id);
   ydOfficeVisit38(c,r.theme,book,0);
   shifts[r.theme]=new Set();locations[r.theme]=[];
 }
 const previous=new Map();
 let max=0,steps=0;
 for(let n=0;n<=(mask===31?4200:3400);n++){
   const t=n/10,stopped=new Set();
   for(const m of visitors){
     const p=m.at(t),r=p.inside;
     ok(owned.has(m.id)&&Number.isFinite(p.x+p.y),'bad visitor');
     const prev=previous.get(m);
     if(prev){const d=Math.hypot(p.x-prev.x,p.y-prev.y);if(d>45)throw Error(JSON.stringify([d,t,m.id,prev.x,prev.y,prev.inside?.id,p.x,p.y,r?.id]));max=Math.max(max,d)}
     previous.set(m,p);
     if(p.bridge)paths.add(m.key);
     if(!r)continue;
     const local=[320+(p.x-r.x-320)/r.scale,291+(p.y-r.y-291)/r.scale];
     ok((ydWide38(m.id)?r.large:r.small).free(local),'furniture '+[m.id,t,r.id,local]);
     steps++;
     if(!p.visiting)continue;
     const c=wings[r.id].clock;
     ok(!r.site&&c.break381(t)?.m===m&&!stopped.has(r.id),'duplicate or wrong room');
     stopped.add(r.id);shifts[r.theme].add(m.id);
     if(!n)locations[r.theme]=local.map(Math.round);
   }
   for(const r of clubs){
     const c=wings[r.id].clock,guest=c.caller381=c.break381(t);
     const hosts=ydHosts381[r.theme].map(k=>'staff'+k);
     const line=c.talk=ydOfficeTalk38(c,r.theme,hosts,t);
     if(!line)continue;
     if(!n&&mask===31)samples[r.theme]=[c.hosts381,guest?.m.id];
     const who=[line.actor,line.other].find(id=>id.startsWith('break'));
     if(who){
       ok(guest&&guest.m.key===who,'departed speaker '+[r.id,t,who]);
       ok(!line.chapter&&!book.rooms[r.theme].cast.includes(who),'saved guest');
       const key=r.theme+'/'+who+'/'+guest.p.since;
       if(!joins.has(key))joins.set(key,new Set());
       joins.get(key).add(line.turn);
       if(line.actor===who&&line.turn===0&&!active[r.theme]){
         draw(t,{x:5000,y:5000,k:1},1e5,1e5,[]);
         ok(draw.chat.some(b=>b.visiting&&b.id===r.id&&b.line===line.line&&b.x===5000+guest.p.x),'missing bubble '+JSON.stringify([t,r.id,reduceMotion,UI.calmTitle,guest.p.x,who,line.line,draw.chat.slice(0,4)]));
         active[r.theme]=true;
       }
     }
   }
 }
 for(const r of clubs){
   ok(active[r.theme],'visitor never spoke '+r.theme);
   if(profile!==1)ok(shifts[r.theme].size>=2,'same species '+r.theme);
 }
 ok(paths.size===visitors.length,'not all guests travelled');
 ok(max<55,'jump '+max);
 for(const [key,turns] of joins)if(turns.size!==4)ok(+key.split('/')[2]>(mask===31?420:340)-55,'interrupted '+key);
 const reflow=ydOfficeRoam(null,ydOfficePlan(2-shape),owned,halls,null,team);
 ok(reflow.rounds.visitors.every((m,i)=>m.id===visitors[i].id&&m.person===visitors[i].person),'resize');
 ok(ydBreakWeight381({trait:'lazy',wish:'peace'},'lounge')>ydBreakWeight381({trait:'lazy',wish:'peace'},'sports'),'rest preference');
 ok(ydBreakWeight381({trait:'brave',wish:'glory'},'sports')>ydBreakWeight381({trait:'brave',wish:'glory'},'lounge'),'training preference');
 return {walk,steps,max,locations,joins:joins.size,samples};
};
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 html=(ROOT/'index.html').read_text()
 assert HOOK in html
 f=Path(work)/'office.html';f.write_text(html.replace(HOOK,TEST+HOOK))
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for lang,shape in [('pl-PL',0),('en-US',2)]:
  p=b.new_page(locale=lang);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script('let officeSeed=334; Math.random=()=>((officeSeed=(Math.imul(officeSeed,1664525)+1013904223)>>>0)/4294967296)')
  p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
  for profile in (1,2,27):
   total=0
   for mask in ([31,0] if profile!=2 else [31,*range(31)]):
    result=p.evaluate('args=>check381(...args)',[shape,mask,profile])
    if mask==31:print(lang,profile,result)
    total+=result.get('steps',0)
   assert not errors,errors
   print(lang,profile,total,'route samples OK')
  p.close()
 b.close()

# Switch the store data under an actual covered office. This must update its
# existing scene without a new floor plan, then preserve it across a resize.
from local_play import local_welcome
ENTER="    enter(restore?.room||null,false,restore?.id||'');"
PROBE=r"""
    window.cast381=()=>[courier.rounds.crew.map(m=>m.id),...Object.values(wings).filter(n=>n.wing==='club').map(n=>n.clock.hosts381)];
    window.unlock381=()=>{
      const below=frame.coverOffice();
      card.append(below);
      window.second381=true;
      return below.resumeOffice();
    };
"""
STORE=r"""
window.open381=()=>{
 const store=ydStore,halls=['club','den','vault','archive','gallery'].flatMap(wing=>ydOfficeHalls(wing).map(h=>h.theme));
 ydStore=()=>({...store(),halls,projects:store().projects.map(p=>({...p,owned:p.id==='goblin'||!!window.second381&&p.id==='skeleton'}))});
 ydOffice(document.querySelector('#card'),{room:'club'});
};
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 assert ENTER in html
 f=Path(work)/'unlock.html'
 f.write_text(html.replace(HOOK,STORE+HOOK).replace(ENTER,PROBE+ENTER))
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(locale='pl-PL',viewport=dict(width=844,height=390))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**',lambda route:route.abort())
 p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
 p.goto(f.as_uri());p.locator('#yd-start').click();local_welcome(p)
 if p.locator('#yd-skip-intro').is_visible():p.locator('#yd-skip-intro').click()
 before=p.evaluate('()=>{open381();return cast381()}')
 assert len(before)==6 and all(pair==['goblin','goblin'] for pair in before[1:]),before
 assert p.evaluate('unlock381()')
 after=p.evaluate('cast381()')
 assert after[0].count('skeleton')==5 and all(set(pair)=={'goblin','skeleton'} for pair in after[1:]),after
 p.set_viewport_size(dict(width=390,height=844))
 p.wait_for_function('()=>innerHeight>innerWidth')
 p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
 assert after==p.evaluate('cast381()')
 assert not errors,errors
 print('Second unlock, five host pairs and rotation OK',after)
 b.close()
