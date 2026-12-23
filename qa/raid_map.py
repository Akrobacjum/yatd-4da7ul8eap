"""Raid map and run history (0.36.2): the record survives a save in the middle of a raid, fits its budget and opens at every size."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
OUT=os.getenv('YATD_SCREENSHOTS')
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.mapQA=(()=>{
  const ok=(x,k)=>{if(!x)throw Error(k)};
  const go=(n,stop=()=>false)=>{for(let i=0;i<n&&fl.ending===null&&!stop();i++){realNow+=.05;step(.05);const c=carrierOf();if(c)dropCrystal(c)}};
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
    ok(size<6000,'record of '+size);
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
  return {play,history,map:()=>ydOpenRaidMap(run.waves,run.waves.at(-1).wave,()=>mapQA.runs()),runs:()=>openModal({type:'runs',back:()=>{window.left=true}})};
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
                if bad:failures.append((lang,name,w,bad));print(failures[-1],flush=True)
                if OUT:
                    Path(OUT).mkdir(exist_ok=True,parents=True);p.screenshot(path=f'{OUT}/{name}-{lang}-{w}.png')
        p.evaluate('mapQA.map()')
        for view in ['pain','fear','time']:
            p.locator('#rm-'+view).click();sizes('map-'+view)
        p.locator('.rm-go').first.click();sizes('map-room')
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
        p.close()
    b.close()
    assert not failures,failures
    print('raid map OK')
