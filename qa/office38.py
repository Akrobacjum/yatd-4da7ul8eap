"""Gloomheart 0.38, office. Synthetic profiles only, no network or production saves."""
from pathlib import Path
import os, tempfile, base64
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
OUT=os.getenv('YATD_SCREENSHOTS')
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""
window.officeQA38=(()=>{
 const ok=(x,m)=>{if(!x)throw Error(m)};
 const own=new Set(YD_STOCK.map(o=>o.id));
 const halls=['club','den','vault','archive','gallery'].flatMap(wing=>ydOfficeHalls(wing).map(h=>h.theme));
 function routes(){
   const plan=ydOfficePlan(2),all=new Set();
   let paths=0,steps=0;
   for(const built of [[],halls]){
     const {rooms,crew}=ydOfficeRoam(null,plan,own,built).rounds;
     for(const m of crew)for(const r of rooms.values())ok(Math.abs(ydOfficeHeight38(r.scale)*r.scale-m.size)<.001,'room and bridge heights');
     for(const m of crew)for(let k=0;k<m.legs.length;k++){
       paths++;
       for(let i=0;i<=150;i++){
         const p=m.legs[k](i*7.3/150),r=p.inside;
         ok(isFinite(p.x+p.y),'invalid position');
         if(!r)continue;
         const x=320+(p.x-r.x-320)/r.scale,y=291+(p.y-r.y-291)/r.scale;
         const mesh=ydWide38(m.id)?r.large:r.small;
         ok(mesh.free([x,y]),[r.id,m.id,x,y,'inside furniture']);
         steps++;all.add(r.id);
       }
     }
     for(const room of rooms.values()){
       ok(room.large,'no path through '+room.id);
       for(const nav of [room.large,ydWalk38(room,false)]){
         for(let i=0;i<10;i++){
           const p=nav.seat(i,[320,291],room.doors);
           ok(p,'no distinct stop in '+room.id);
           for(const gate of room.doors){
             const route=nav.from(gate)(p);ok(route,'unreachable stop');
             let last=gate;
             for(const point of route.reverse()){ok(nav.free(last,point),'collision on segment');last=point}
           }
         }
       }
     }
   }
   ok(all.size===Object.keys(plan.layout).length,'missing room');
   return {rooms:all.size,paths,steps};
 }
 function contents(){
   const count=[0,0];
   for(const [id,lines] of Object.entries(ydErrands38)){
     ok(lines.length===12&&lines.every(s=>s.trim()&&s.length<55),'bad patrol '+id);
   }
   ok(ydOfficeLines.length===64,'64 subjects');
   for(const story of ydOfficeLines){
     ok(story.length===5,'5 endings');
     for(const take of story)for(let lang=0;lang<2;lang++){
       const lines=take[lang].split('|');
       ok(lines.length===4&&lines.every(s=>s.trim()&&s.length<55),'bad line '+take);
       count[lang]+=lines.length;
     }
   }
   const traits=Object.keys(HERO_TRAITS),wishes=Object.keys(ydWishes38),quirks=ydHabits38.length;
   for(let i=0;i<Math.max(traits.length,wishes.length,quirks);i++){
     const office={news:{lost:i%2,w:'A'}};
     const h=ydStaff38(office,'goblin',0,0);
     const trait=traits[i%traits.length],wish=wishes[i%wishes.length],quirk=i%quirks;
     Object.assign(h,{trait,wish,quirk});
     for(let now=0;now<221;now+=15){
       const act=ydOfficeTalk38(office,'green',['goblin','ogre'],now);
       ok(act?.line&&ydOfficeNature38(h)&&ydOfficeMotive38(h)&&ydQuirk(h),'missing persona '+i);
       ok(h.trait===trait&&h.wish===wish&&h.quirk===quirk,'identity lost');
     }
   }
   const schedule=new Set(),spoken=new Set(),clock={news:{w:'Ryk',a:'Mira',f:'Grot',lost:true}};
   const members=['ogre','goblin','zombie'];
   for(let i=0;i<500;i++){
     const reply=ydOfficeTalk38(clock,'green',members,i);
     if(i===0)ok(reply.story===40,'no defeat reaction');
     if(reply){ok(!/[{}]/.test(reply.line),'missing substitution');spoken.add(reply.story)}
     for(const [j,id] of members.entries()){
       const person=ydStaff38(clock,id,j,i);
       schedule.add(person.job);
       ok([person.food,person.sleep,person.social].every(n=>n>=0&&n<=100),'unbounded need');
     }
   }
   ok(schedule.size>=4&&spoken.size>=10,'no daily variety');
   const events=new Set(),duo=['goblin','ogre'],book={},takes={};
   const visits=[
     [{w:'Mika',lost:true},40],[{w:'Rafa',lost:true},64],
     [{w:'Rafa'},63],[{w:'Mika'},60],[{w:'Mika'},61],
     [{a:'Ewa'},0],[{a:'Ewa'},62]
   ];
   for(const [wave,[news,expected]] of visits.entries()){
     ydOfficeReturn38(book,{...news,wave});
     for(let sec=0;sec<440;sec++){
       const r=ydOfficeTalk38(book,expected===62?'watch':'green',duo,440*wave+sec);
       if(!sec&&expected)ok(r.story===expected,'wrong news '+r.story);
       if(!r)continue;
       if(!(sec%15)){
         const history=takes[r.story]??=[];
         ok(history.at(-1)!==r.ending,'same ending twice');
         if(history.length===5)history.length=0;
         ok(!history.includes(r.ending),'early ending repeat');
         history.push(r.ending);
       }
       ok(!/[{}]|undefined/.test(r.line),'unresolved name');
       if(r.story>=41&&r.story<=56)events.add(Math.floor((r.story-41)/4));
       if(r.story>=57&&r.story<=59)events.add('pair');
     }
   }
   ok(events.size===5,'missing shift or reunion');
   ok(book.pairs.size===1,'symmetric pair tracking');
   return {count,traits:traits.length,wishes:wishes.length,quirks,patrol:Object.keys(ydErrands38).length*6,subjects:spoken.size,jobs:[...schedule],visits:visits.length};
 }
 function open(room){
   const store=ydStore;
   ydStore=()=>({...store(),halls,projects:store().projects.map(p=>({...p,owned:true}))});
   try{
     localStorage.setItem('yd_lastDen38',JSON.stringify({winner:'Zgrzyt',fled:'Kostek',avenger:'Mira'}));
     ydOffice(document.querySelector('#card'),{room});
   }finally{ydStore=store}
 }
 // Test the production alpha pass on an unmodified doll. Both positions
 // must be reachable from an actual door. Export comparisons only on demand.
 function covering(exportImages){
   const plan=ydOfficePlan(2),{rooms}=ydOfficeRoam(null,plan,own,halls).rounds;
   const sheets=[],checks={};
   const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
   const clip=canvas(108,105),m=clip.getContext('2d',{willReadFrequently:true});
   const sum=()=>{
     const data=m.getImageData(0,0,clip.width,clip.height).data;
     let n=0;for(let i=3;i<data.length;i+=4)n+=data[i];
     return n;
   };
   const npc=()=>{m.clearRect(0,0,108,105);ydActor(m,'goblin',54,99,69,1,{seed:7,pose:'walk',frameIndex:2})};
   npc();const before=sum();
   let index=0,paint;
   for(const room of rooms.values()){
     const {id,wing,foot,theme,n,doors}=room;
     const hall=ydOfficeHalls(wing)[+id.split('-')[1]||0];
     const title=hall?.name||'Gabinet';
     const c=canvas(640,foot.height),art=ydOfficeArt(c,null,{scale:1,x:0,y:0,width:640,height:foot.height});
     art.background(wing,theme,plan.doors[id],foot,[],own);
     const marks=art.paint(2,hall?.items||[],'',-1,own);
     if(wing!=='club'&&hall?.items.length)ok(marks.length===hall.items.length,id+' missing hits');
     const nav=ydWalk38(room);
     const obstacles=ydFurniture38(wing,theme,n).sort((a,b)=>Math.abs(a[0]-320)-Math.abs(b[0]-320));
     const stamp=(x,y)=>{
       npc();m.save();m.translate(54-x,99-y);m.globalCompositeOperation='destination-out';
       art.shield(m,x,y,1);m.restore();
       return sum()/before;
     };
     const positions=[];
     for(const side of [-1,1]){
       let best=Infinity,point;
       for(const [a,b,r] of obstacles){
         for(const d of [0,-.55,.55,-.84,.84]){
           for(const pad of [8,17,28,44,72]){
             const x=Math.round(a+r*d),y=Math.round(b+side*(pad+r*(1-Math.abs(d)))/2);
             if(!nav.inside([x,y])||!nav.free([x,y])||!nav.from(doors[0])([x,y]))continue;
             const keep=stamp(x,y);
             if(side<0&&(keep>.98||keep<.1)||side>0&&keep<.986)continue;
             const score=Math.abs(keep-(side<0?.58:1))+.0008*Math.abs(x-320)+.0008*pad;
             if(score<best){best=score;point=[x,y,keep]}
           }
         }
         if(best<.12)break;
       }
       ok(point,'no visible '+side+' test position in '+id);
       positions.push(point);
     }
     checks[id]=positions.map(p=>Math.round(p[2]*100));
     if(exportImages){
       const row=index%5;
       if(!row){
         const sheet=canvas(1240,94+Math.min(5,rooms.size-index)*397);
         sheets.push(sheet);paint=sheet.getContext('2d');
         paint.fillStyle='#0e1019';paint.fillRect(0,0,sheet.width,sheet.height);
         paint.font='700 25px "Alegreya Sans"';paint.fillStyle='#ffdfab';paint.textAlign='center';
         paint.fillText('Za wyposażeniem',310,46);paint.fillText('Przed wyposażeniem',930,46);
       }
       const y=70+row*397;
       paint.fillStyle='#231f29';paint.fillRect(10,y,1220,390);
       for(const [j,[x,b]] of positions.entries()){
         const layer=canvas(640,foot.height),g=layer.getContext('2d');
         g.drawImage(c,0,0);stamp(x,b);g.drawImage(clip,x-54,b-99);
         g.fillStyle='#ffe2a8';g.beginPath();g.moveTo(x-6,b-96);g.lineTo(x+6,b-96);g.lineTo(x,b-88);g.fill();
         const scale=Math.min(.91,347/(foot.height-65)),left=310+620*j-scale*320;
         paint.drawImage(layer,0,39,640,foot.height-65,left,y+36,640*scale,(foot.height-65)*scale);
       }
       paint.fillStyle='#ffdfab';paint.font='700 23px "Alegreya Sans"';paint.fillText(title,620,y+26);
     }
     art.dispose();index++;
   }
   return {checks,sheets:sheets.map(c=>c.toDataURL())};
 }
 function serials(){
   let endings=0,steps=0,lines=0;
   const themes=Object.entries(ydOfficeTales38);
   ok(themes.length===10,'rooms with serials');
   for(const [theme,cases] of themes){
     ok(cases.length===3,theme+' cases');
     for(const [tale,c] of cases.entries()){
       ok(c.script.length===5,'chapters');
       for(const row of c.script){
         for(const line of row){
           const turns=line.split('|');ok(turns.length===4&&turns.every(x=>x.length&&x.length<55),'script '+line);
         }
         lines+=4;
       }
       for(const path of [0,1]){
         let book={transient:true,wave:0,v:1,rooms:{},reports:[]};
         const crew=['skeleton','ogre'];
         book.rooms[theme]={step:0,tale,cast:crew,since:0,people:{}};
         for(let step=0;step<3;step++){
           const clock={},start=step*55;
           ydOfficeVisit38(clock,theme,book,start);
           const r=book.rooms[theme];
           if(!step){
             for(const [j,id] of crew.entries()){
               Object.assign(ydStaff38(clock,id,j,start),{trait:'dramatic',wish:'story',sleep:10,food:10});
             }
           }
           const idx=!step?0:step===1?1+path:3+path;
           const words=L(...c.script[idx]).split('|');
           for(let turn=0;turn<4;turn++){
             const reply=ydOfficeTalk38(clock,theme,crew,start+turn*3.1+.1+turn*.01);
             ok(reply.chapter===step&&reply.line===words[turn]&&reply.actor===crew[turn%2],theme+' '+tale+' step '+step+' path '+path+' '+reply.line);
             if(turn<3)ok(r.step===step,'early commit');
           }
           ok(r.step===(step+1)%3,'missing commit');
           ydOfficeTalk38(clock,theme,crew,start+10);
           ok(r.step===(step+1)%3,'double commit');
           if(step===2){
             ok(r.last===path&&r.tale!==tale,'next story');
             for(const [j,id] of crew.entries())ok(r.people[id].job===c.jobs[path][j],'no consequence');
             const after={};
             ydOfficeVisit38(after,theme,book,start+27);
             for(const [j,id] of crew.entries())ok(after.people.get(id).job===c.jobs[path][j],'unrestored shift');
             endings++;
           }
           steps++;
           book=JSON.parse(JSON.stringify(book));
           if(!step)for(let k=0;k<3;k++)ydOfficeWave38(path?{lost:true,fled:'P'}:{winner:'W'},book);
         }
       }
     }
   }
   // Fresh players see a messenger, not a locked second resident.
   const plan=ydOfficePlan(2),clock={cue:Infinity,cut:Infinity,news:{}};
   const c=document.createElement('canvas'),art=ydOfficeArt(c,clock);
   const one=new Set(['goblin']),items=ydOfficeHalls('den')[0].items;
   const book={transient:true,wave:0,v:1,rooms:{},reports:[]};
   art.background('den','green',plan.doors.den,plan.floors.den,[],one);
   ydOfficeVisit38(clock,'green',book,0);
   art.paint(0,items,'',-1,one);
   ok(clock.runner&&clock.chapter.cast.includes('runner')&&clock.bubble,'missing messenger');
   art.paint(3.2,items,'',-1,one);
   const previous=clock.bubble.line;
   ydOfficeVisit38(clock,'green',book,20);
   art.paint(20,items,'',-1,one);
   ok(previous===clock.bubble.line,'interrupted conversation restarted');
   art.paint(26.4,items,'',-1,one);
   ok(book.rooms.green.step===1&&one.size===1,'progress or entitlement');
   ydOfficeVisit38(clock,'green',null,40);
   ok(!clock.focus,'guest accepted a personal chapter');
   art.dispose();
   const key=ydOfficeKey(ydDemo)+'-tales38';
   localStorage.setItem(key,'broken');
   ok(ydReadTales38().wave===0,'bad save');
   for(let i=0;i<12;i++)ydOfficeWave38({winner:'O'});
   const persisted=ydReadTales38();
   ok(persisted.wave===12&&persisted.reports.length===8,'wave history');
   localStorage.removeItem(key);
   return {endings,steps,lines};
 }
 return {routes,contents,open,covering,serials};
})();
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    path=Path(work)/'office.html'
    html=(ROOT/'index.html').read_text(encoding='utf8')
    assert MARKER in html
    path.write_text(html.replace(MARKER,FIXTURE+MARKER),encoding='utf8')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    failures=[]
    for lang in ['pl','en']:
        p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,locale=lang)
        p.set_default_timeout(10000)
        p.on('pageerror',lambda e:failures.append(e.stack or str(e)))
        p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined;let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)")
        p.route('https://**',lambda route:route.abort())
        p.goto(path.as_uri())
        assert not failures,failures
        print('Serials',lang,p.evaluate('officeQA38.serials()'))
        if lang=='pl':
            print('Navigation',p.evaluate('officeQA38.routes()'))
            p.evaluate("""document.fonts.load('700 25px "Alegreya Sans"')""")
            coverage=p.evaluate('exportImages=>officeQA38.covering(exportImages)',bool(OUT))
            print('Visible actor % [behind, front]',coverage['checks'])
            for i,data in enumerate(coverage['sheets'],1):
                Path(OUT).mkdir(exist_ok=True,parents=True)
                Path(OUT,f'office-layers-{i}.png').write_bytes(base64.b64decode(data.split(',')[1]))
        print(lang,p.evaluate('officeQA38.contents()'))
        p.locator('#yd-start').click();local_welcome(p)
        if p.locator('#yd-skip-intro').is_visible():p.locator('#yd-skip-intro').click()
        for room in ['den','club','den-2','archive-5','club-3','club-1','den-1','den-4','club-2','club-4','den-3']:
            p.evaluate('r=>officeQA38.open(r)',room)
            p.wait_for_timeout(175)
            assert p.locator('.of-frame').get_attribute('data-room')==room,room
            if OUT:
                Path(OUT).mkdir(exist_ok=True,parents=True)
                p.screenshot(path=f'{OUT}/office-{lang}-{room}.png')
            assert not failures,failures
        p.close()
    b.close()
    assert not failures,failures
