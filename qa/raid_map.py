"""Raid map and run history (0.37.0): the record survives a save in the middle of a raid, fits its budget and opens at every size."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
OUT=os.getenv('YATD_SCREENSHOTS')
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.mapQA=(()=>{
  const ok=(x,k)=>{if(!x)throw Error(k)};
  const go=(n,stop=()=>false)=>{for(let i=0;i<n&&fl.ending===null&&!stop();i++){realNow+=.05;step(.05);const c=carrierOf();if(c&&fl.time-(c.carriedSince??=fl.time)>carryFor&&Math.hypot(c.x-fl.heart.x,c.y-fl.heart.y)>2.8){c.carriedSince=null;dropCrystal(c)}}};
  let carryFor=4.5;   // long enough to see the way of the Gloomheart, short enough to keep the run
  function play(){
    fl.essence=400;
    for(const [x,y] of shortestPath().slice(1)){const t=['spikes','goblin','arrows'][fl.items.size%3];if(canPlace(t,x,y)&&fl.items.size<9)tryPlace(t,x,y)}
    ok(saveRun('build'),'save');
    startWave();
    go(9000,()=>Object.keys(fl.raid?.by||{}).length>3);
    const before=JSON.stringify(fl.raid),time=fl.time;
    ok(ydSaveRaid(),'raid save');
    const cloud=ydCloudSnapshot();
    ok(cloud.raid&&!cloud.fallback,'the cloud copy lost the raid');
    ok(resumeRun()&&fl.phase==='raid','resume');
    ok(Math.abs(fl.time-time)<.01&&JSON.stringify(fl.raid)===before,'the log changed in the save');
    go(9000);finishWave();
    const w=run.waves.at(-1),size=JSON.stringify(w.raid).length;
    ok(!PERF.errs.length,JSON.stringify(PERF.errs));
    ok(w.raid&&w.tips,'no record');
    ok(size<14000,'record of '+size);
    ok(w.raid.v===3&&w.raid.plan.cells.length===run.layout.cells.size&&w.raid.heat.t&&w.raid.heat.f,'no plan or tiles');
    const heart=w.raid.heart,far=w.raid.ev.filter(e=>'bg'.includes(e[0])&&Math.hypot(e[2]-heart[0],e[3]-heart[1])>2);
    ok(!w.raid.ev.some(e=>e[0]==='b')||far.length&&w.raid.carry.length&&w.raid.carry[0].length>6,'the Gloomheart was won back at the heart: '+JSON.stringify([heart,w.raid.ev,w.raid.carry]));
    const all=[...ydRaidSum(w.raid,'pain').values()].reduce((a,b)=>a+b,0),rooms=w.raid.rooms.reduce((a,r)=>a+r[3],0);
    ok(Math.abs(all-rooms)<=Math.max(6,rooms*.05),'tiles '+all+' rooms '+rooms);
    const was=[run,fl,WW,WH,ctx,cam.s,cam.ox,VIEW.p,DPR,JSON.stringify([...run.layout.cells])];ydRaidGlow(w.raid,'pain');const D=ydRaidFloor(w.raid);
    ok(was.every((v,i)=>v===[run,fl,WW,WH,ctx,cam.s,cam.ox,VIEW.p,DPR,JSON.stringify([...run.layout.cells])][i]),'the game changed');
    ok(D.fl!==fl&&D.fl.items.size===w.raid.items.length&&D.fl.heart.x===fl.heart.x&&D.fl.tiles.join()===fl.tiles.join(),'another dungeon');
    const pain=w.raid.rooms.reduce((n,r)=>n+r[3],0);
    ok(pain>0,'no pain');
    ok(saveRun('summary')!==false,'save summary');
    const s=ydCloudSnapshot();
    ok(s.save.run.waves.at(-1).raid,'the cloud copy lost the map');
    ok(resumeRun(),'resume summary');
    ok(JSON.stringify(run.waves.at(-1).raid).length===size,'the map changed in the save');
    return size;
  }
  function history(){
    ydHistorySave([]);
    ydHistoryAdd('theft',['D2'],['web']);
    ydHistoryAdd('win',[],['web']);
    ok(ydHistory().length===1&&ydHistory()[0].end==='win','one entry a run');
    const one=ydHistory()[0];
    ydHistorySave(Array.from({length:40},(_,i)=>({...structuredClone(one),key:i+1})));
    ydHistoryCache=null;
    ok(ydHistory().length===30,'thirty runs');
    ok(ydHistory().filter(r=>r.maps).length===3,'three drawings');
    ok(ydWanted().join()==='web','wanted');
    localStorage.setItem(YD_HISTORY_KEY,'{"broken":1}');ydHistoryCache=null;
    ok(ydHistory().length===0,'broken storage');
    ydHistorySave(Array.from({length:7},(_,i)=>({...structuredClone(one),key:i+1,end:i%2?'theft':'win'})));
    return localStorage.getItem(YD_HISTORY_KEY).length;
  }
  // A late dungeon: eighteen rooms, a hundred things, a room dug to the left during the raid.
  function late(){
    perfTest();while(modalKind)closeModal();startWave();while(modalKind)closeModal();
    for(let i=0;i<900&&fl.ending===null;i++){realNow+=.05;step(.05)}
    const raid=ydRaidRecord(),size=JSON.stringify(raid).length,n=fl.items.size,ww=WW;
    const plan=raid.plan;ok(size<26000,'late record '+size);
    const one=structuredClone(raid),left=Math.min(...one.plan.cells.map(c=>c.cx));one.plan.cells.forEach(c=>{if(c.cx===left)c.moved=1});
    const D=ydRaidFloor(raid);ok(D.dx===(1-left)*CELL&&D.fl.items.size===raid.items.length&&WW===ww,'late floor '+[D.dx,left,D.fl.items.size,n,WW,ww,raid.items.length]);
    window.__late=raid;ydOpenRaidMap([{wave:17,time:45,raid}],17,()=>{});return [size,n];
  }
  const cost=()=>{const r=window.__late,c=document.createElement('canvas'),v={g:c.getContext('2d'),w:390,h:500,k:2,cam:{s:12,ox:0,oy:0}};c.width=780;c.height=1000;const a=performance.now(),plate=ydRaidPlate(r,'pain',[0,0,32,40],12,2),made=performance.now()-a,t=[];for(let i=0;i<20;i++){const a=performance.now();ydRaidPicture(r,v,{view:'pain',room:null},[plate]);t.push(performance.now()-a)}return [made,t.sort((a,b)=>a-b)[10]]};
  // A hidden hero takes the way, the marks and the stolen Gloomheart along; the marks of the others stay.
  function marks(){
    const raid=structuredClone(run.waves.at(-1).raid),v=()=>{const c=document.createElement('canvas');c.width=400;c.height=400;return {g:c.getContext('2d'),w:400,h:400,k:1,cam:{s:1,ox:0,oy:0}}};
    const at=raid.heroes[0][6].slice(0,2),ink=off=>{const V=v();ydRaidWith(raid,V,D=>{const p=W2S(raid.ev[0][2],raid.ev[0][3],0);V.cam={s:10,ox:p[0]*10-200,oy:p[1]*10-200}});ydRaidPicture(raid,V,{view:null,room:null,ways:false,off},[]);const d=V.g.getImageData(0,0,400,400).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>60||d[i+1]>60||d[i+2]>60)n++;return n};
    const [,,x,y]=raid.ev[0]||[0,0,3,3];raid.ev=[['d',0,x,y,1,0],['c',1,x,y,2,0]];raid.carry=[[x,y,x+3,y,x+3,y+3]];
    const all=ink([]),one=ink([1]),two=ink([0,1]);ok(all>one&&one>0&&two===0,'marks '+[all,one,two]);return [all,one,two];
  }
  // The clouds belong to heroes too: together they make the party, and a hidden hero takes the share away. A record of 0.37.0 has no shares.
  function shares(){
    const raid=structuredClone(run.waves.at(-1).raid),n=raid.heroes.length,all=raid.heroes.map((h,j)=>j),sum=(r,k,off)=>[...ydRaidSum(r,k,off).values()].reduce((a,b)=>a+b,0),out={};
    const lit=(r,look)=>{const c=ydRaidGlow(r,look).canvas,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=3;i<d.length;i+=4)s+=d[i];return s};
    for(const k of ['pain','fear','essence','time']){
      const total=sum(raid,k),each=all.map(j=>sum(raid,k,all.filter(q=>q!==j)));out[k]=each.map(v=>Math.round(v*10)/10);
      ok(total>0&&Math.abs(each.reduce((a,b)=>a+b,0)-total)<.01,'shares of '+k+' '+[total,each]);
      ok(sum(raid,k,all)===0&&lit(raid,ydRaidLook(raid,k,all))===0,'a cloud without its heroes: '+k);
      each.forEach((v,j)=>{const look=ydRaidLook(raid,k,[j]);ok(v>0?look===k+'|'+j&&lit(raid,look)<lit(raid,k):look===k,'cloud of '+[k,j,v,look])});
    }
    raid.rooms.forEach((r,i)=>{const a=ydRaidRoomSums(raid,i,[]);all.forEach(j=>ydRaidRoomSums(raid,i,[j]).forEach((v,q)=>ok(v>=0&&v<=a[q],'room sums '+[i,j,q,v,a[q]])));ok(ydRaidRoomSums(raid,i,all).every(v=>v===0),'room without heroes')});
    const old=structuredClone(raid);old.v=2;for(const k in old.heat){const m=new Map();for(const l of old.heat[k])for(let i=0;i<l.length;i+=2)m.set(l[i],(m.get(l[i])||0)+l[i+1]);old.heat[k]=[...m].flat()}
    ok(ydRaidMaps([{raid:old}]).length===1&&ydRaidLook(old,'pain',all)==='pain'&&Math.abs(sum(old,'pain',all)-sum(raid,'pain'))<.01,'a record of 0.37.0');
    return out;
  }
  // Moving the map must not draw the dungeon again.
  let scenes=0;{const draw=ydDrawScene;ydDrawScene=function(){scenes++;return draw.apply(this,arguments)}}
  return {shares,marks,scenes:()=>scenes,late,cost,play,history,map:()=>ydOpenRaidMap(run.waves,run.waves.at(-1).wave,()=>mapQA.runs(),{next:{label:'Dalej',go:()=>{window.gone=true}}}),inked:()=>{const c=document.querySelector('.rm-field canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=404)s.add(d[i]>>4|d[i+1]>>4<<4|d[i+2]>>4<<8);return s.size},runs:()=>openModal({type:'runs',back:()=>{window.left=true}})};
})();
"""
CHECK=r"""()=>{
 const bad=[],card=document.querySelector('#card');
 if(/NaN|undefined|\[object/.test(card.innerText))bad.push('raw text');
 for(const e of card.querySelectorAll('*')){
   const r=e.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&!e.closest('svg'))bad.push([e.className||e.tagName,'overflow',e.scrollWidth-e.clientWidth]);
   const list=e.closest('.yd-scrolls');
   if(r.left< -1||r.right>innerWidth+1||(!list||list===e)&&(r.top< -1||r.bottom>innerHeight+1))bad.push([e.className||e.tagName,'outside']);
   if(e.matches('button')&&!(list&&list!==e)&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push([e.id||e.className,'covered']);
 }
 return bad;
}"""
SIZES=[(320,568),(568,320),(390,844),(844,390),(1366,768)]
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    path=Path(work)/'map.html'
    html=(ROOT/'index.html').read_text(encoding='utf8')
    assert MARKER in html
    path.write_text(html.replace(MARKER,FIXTURE+MARKER),encoding='utf8')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    failures=[]
    for lang in ['pl','en']:
        p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,locale=lang)
        p.set_default_timeout(8000)
        p.on('pageerror',lambda e:failures.append(e.stack or str(e)))
        p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined;let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)")
        p.goto(path.as_uri())
        p.locator('#yd-start').click();local_welcome(p)
        if p.locator('#yd-skip-intro').is_visible():p.locator('#yd-skip-intro').click()
        for q in ['#of-study','#yd-setup','#yd-begin']:p.locator(q).click()
        print(lang,'record',p.evaluate('mapQA.play()'),'history',p.evaluate('mapQA.history()'))
        def sizes(name):
            for w,h in SIZES:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(90)
                bad=p.evaluate(CHECK)
                buttons=p.locator('#rm-ways,.rm-hero').evaluate_all('nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight])')
                if buttons:
                    assert all(max(axis)-min(axis)<=1 for axis in zip(*buttons)),(lang,name,w,buttons)
                if bad:failures.append((lang,name,w,bad));print(failures[-1],flush=True)
                if OUT:
                    Path(OUT).mkdir(exist_ok=True,parents=True);p.screenshot(path=f'{OUT}/{name}-{lang}-{w}.png')
        p.evaluate('mapQA.map()')
        p.wait_for_timeout(400)
        assert p.evaluate('mapQA.inked()')>60,'the map is empty'
        for view in ['pain','fear','essence','time']:
            p.locator('#rm-'+view).click();sizes('map-'+view)
        p.locator('#rm-ways').click();assert p.locator('.rm-hero').first.is_enabled(),'without ways the heroes still have their marks';p.locator('#rm-ways').click()
        print(lang,'marks',p.evaluate('mapQA.marks()'),'shares',p.evaluate('mapQA.shares()'))
        p.locator('#rm-essence').click()
        for i in range(p.locator('.rm-hero').count()):p.locator('.rm-hero').nth(i).click()
        assert p.locator('.rm-sign').count() and p.locator('.rm-sign:not(.off)').count()==0,'a mark of a hidden hero is still in the legend'
        total=p.evaluate("[...document.querySelectorAll('#card b')].map(e=>e.textContent).find(t=>/^(Razem|Total)/.test(t))");assert total.split(': ')[1]=='0',total
        if OUT:p.wait_for_timeout(300);p.screenshot(path=f'{OUT}/map-nobody-{lang}.png')
        for i in range(1,p.locator('.rm-hero').count()):p.locator('.rm-hero').nth(i).click()
        p.locator('.rm-field canvas').focus();p.keyboard.press('ArrowRight');assert p.locator('.rm-info h3').is_visible();sizes('map-room')
        box=p.locator('.rm-field canvas').bounding_box()
        p.locator('#rm-shut').click();p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);p.mouse.wheel(0,-900);p.wait_for_timeout(2500)
        was=p.evaluate('mapQA.scenes()');p.mouse.down();p.mouse.move(box['x']+box['width']/2+60,box['y']+box['height']/2+30,steps=4);p.wait_for_timeout(400);assert p.evaluate('mapQA.scenes()')==was,'a drag draws the dungeon again';p.mouse.up();sizes('map-zoom')
        assert not p.locator('.rm-info').is_visible(),'a drag picked a room'
        p.locator('#rm-go').click();assert p.evaluate('window.gone')
        p.locator('#rm-back').click()
        sizes('runs')
        p.locator('.rh-open').first.click()
        assert p.locator('.rh-more').count()==1
        sizes('runs-open')
        p.locator('.rh-more .rf-link').click()
        assert p.locator('.rm-field').is_visible()
        p.locator('#rm-back').click()
        assert p.locator('.rh-more').count()==1,'the open run closed behind the map'
        p.locator('#rh-back').click()
        assert p.evaluate('window.left')
        print(lang,'late',p.evaluate('mapQA.late()'));p.wait_for_timeout(500);sizes('map-late');made,frame=p.evaluate('mapQA.cost()');print('plate ms',round(made,1),'frame ms',round(frame,2));assert frame<made/10,'a frame costs as much as the dungeon'
        p.close()
    b.close()
    assert not failures,failures
    print('raid map OK')
