"""Reproduce the office regressions on a compiled game in isolated browser contexts."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright
from stories38 import ROOT, HOOK, SETUP
from local_play import local_welcome

CASES=r"""(()=>{
 testStart38();
 const checks=[],ok=(v,label)=>{if(!v)throw Error(label);checks.push(label)};
 const full=ydNewsKey382(false),demo=ydNewsKey382(true),legacy='yd_lastDen38';
 localStorage.setItem(legacy,JSON.stringify({demo:true,wave:4,winner:'A'}));
 ok(!ydOfficeNews38(false).w,'ignore demo report');
 ydSaveNews382({wave:2,demo:false,winner:'B'});
 ok(ydOfficeNews38(false).w==='B'&&ydLegacyNews382(true).winner==='A','keep older demo report');
 ydSaveNews382({wave:5,demo:true,winner:'C'},true);
 ok(ydOfficeNews38(false).w==='B'&&JSON.parse(localStorage.getItem(demo)).winner==='C','distinct editions');
 localStorage.removeItem(full);
 localStorage.setItem(legacy,JSON.stringify({wave:3,winner:'D'}));
 ok(!ydOfficeNews38(true).w&&localStorage.getItem(legacy),'guest reads nothing');
 ok(ydOfficeNews38(false).w==='D'&&!localStorage.getItem(legacy)&&localStorage.getItem(full),'legacy migration');

 const ambitious=ydPersona({trait:'daring',wish:'medal'});
 ok(ydBreakWeight381(ambitious,'sports')>ydBreakWeight381(ambitious,'lounge'),'derived visitor preferences');
 const kinds=ydExhibitionRooms('den').flatMap(h=>h.items);
 const book={transient:true,wave:0,v:1,rooms:{},reports:[]};
 const roles=['staff13','staff16'],hosts=ydOfficeTeam381(kinds).residents.kitchen;
 const c={hosts381:hosts};
 ydOfficeVisit38(c,'kitchen',book,0);
 ydOfficeTalk38(c,'kitchen',roles,0);
 const start=ydOfficeTalk38(c,'kitchen',roles,3.2);
 const record=structuredClone(book.rooms);
 const kept=ydOfficeTeam381(kinds,record).residents.kitchen;
 ok(kept.join()===hosts.join()&&ydOfficeTeam381(['goblin'],record).residents.kitchen.every(x=>x==='goblin'),'same hosts and no locked residents');
 const fresh={hosts381:kept};
 ydOfficeVisit38(fresh,'kitchen',book,10);
 ok(ydOfficeTalk38(fresh,'kitchen',roles,10).line===start.line,'continue chapter');

 const crew=['goblin','ogre'],news={facts:[['duel',1]]};
 ydOfficeWave38({wave:1},book);
 const first={news};ydOfficeVisit38(first,'green',book,20);
 ydOfficeTalk38(first,'green',crew,20);
 const interrupted=ydOfficeTalk38(first,'green',crew,23.2);
 ok(!book.told38.length,'unfinished report is not spent');
 const restored=structuredClone(book),again={news};
 ydOfficeVisit38(again,'green',restored,40);
 ok(ydOfficeTalk38(again,'green',crew,40).line===interrupted.line,'resume report at interrupted line');
 ydOfficeTalk38(again,'green',crew,43.2);ydOfficeTalk38(again,'green',crew,46.4);
 ok(restored.told38.join()==='duel.1','commit report once');
 const variants=[];
 for(const id of Object.keys(ydOfficeRaid38)){
   const memory={v:1,transient:true,rooms:{},wave:0,reports:[]},seq=[];
   for(let i=0;i<24;i++){
     ydOfficeWave38({wave:1},memory);
     const z={news:{facts:[[id,1]]}};
     ydOfficeVisit38(z,'green',memory,0);
     for(const t of [0,3.2,6.4,9.6]){
       const row=ydOfficeTalk38(z,'green',crew,t);
       if(t===0)seq.push(row.ending);
     }
   }
   ok(new Set(seq.slice(0,3)).size===3&&seq.every((k,j)=>k!==seq[j-1]),'variety '+id);
   if(seq.some((k,j)=>j>=3&&k!==seq[j-3]))variants.push(id);
 }
 ok(variants.length>=15,'avoid fixed ABC rotation across reports');

 startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;fl.items.clear();fl.fearless=fl.exhausted=false;
 const [a,b]=fl.heroes,P=fl.party;
 const room=fl.rooms.find(u=>u.kind==='room'&&!u.secret&&u.tiles.some(([x,y])=>roomOf(x+1,y)===u.id));
 const [x,y]=room.tiles.find(([x,y])=>roomOf(x+1,y)===room.id&&passable(x,y)&&passable(x+1,y));
 fl.heroes=[a,b];P.council=P.duel38=null;P.plan='explore';P.leaderId=a.id;
 for(const [i,h] of [a,b].entries())Object.assign(h,{x:x+i,y,tx:x+i,ty:y,nx:null,ny:null,room:room.id,hp:h.max,
   state:'walk',fear:0,winded:false,goHome:false,homeRun:false,crystal:false,fleeing:false,hurtAt:-10,bond:null,path:[]});
 P.meetingId38='meeting.steel.1800';fl.highlights38=[P.meetingId38];run.officeFacts38={};
 ydCoChallenge(a,b,false,true);
 ok(P.duel38,'captains meet');
 ydDenEnd();ok(!run.lastDen38.facts.duel,'no duel fact before contact');
 for(let i=0;i<200&&P.duel38;i++){fl.time+=.05;ydCoDuel(P,alive())}
 ydDenEnd();
 ok(fl.stats.finishedClashes38===1&&run.lastDen38.facts.duel===run.wave&&fl.highlights38.length===1,'duel in one meeting');
 return {checks:checks.length,variableSequences:variants.length}
})()"""

ENTER="    enter(restore?.room||null,false,restore?.id||'');"
PROBE=r"""
    window.hall382=()=>{
      const c=wings[room].clock;
      return [time(),c.talk?.turn,c.talk?.story,c.hosts381,c.talk?.line,ydReadTales38().told38]
    };
"""
STORE=r"""
window.open382=()=>{
 const store=ydStore,halls=['club','den','vault','archive','gallery'].flatMap(wing=>ydOfficeHalls(wing).map(h=>h.theme));
 ydStore=()=>({...store(),halls,projects:store().projects.map(p=>({...p,owned:true}))});
 try{
   ydSaveNews382({demo:false,wave:1,facts:{duel:1}});
   ydOffice(document.querySelector('#card'),{room:'club'});
 }finally{ydStore=store}
 return hall382();
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'office.html'
    html=(ROOT/'index.html').read_text()
    assert ENTER in html and HOOK in html
    path.write_text(html.replace(HOOK,SETUP+STORE+HOOK).replace(ENTER,PROBE+ENTER))
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for lang in ['pl-PL','en-US']:
        p=b.new_page(locale=lang)
        p.route('https://**',lambda route:route.abort())
        p.goto(path.as_uri())
        print(lang,p.evaluate('code=>probe38(code)',CASES))
        p.close()
    p=b.new_page(locale='pl-PL',viewport=dict(width=844,height=390),reduced_motion='reduce')
    p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
    p.route('https://**',lambda route:route.abort())
    p.goto(path.as_uri())
    p.locator('#yd-start').click()
    local_welcome(p)
    if p.locator('#yd-skip-intro').is_visible():
        p.locator('#yd-skip-intro').click()
    first=p.evaluate('open382()')
    assert first[:3]==[1,0,'raid.duel'] and not first[5],first
    p.wait_for_function('()=>hall382()[1]===1',timeout=9000)
    second=p.evaluate('hall382()')
    assert second[0]==1 and second[4]!=first[4],second
    rebuilt=p.evaluate('open382()')
    assert rebuilt==second,(second,rebuilt)
    p.wait_for_function("()=>hall382()[5]?.includes('duel.1')",timeout=12000)
    print('Reduced motion, stable hosts and resumed report OK')
    b.close()
