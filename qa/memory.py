"""The hall of memory (0.37.0): what is remembered, the five cases empty and full, its place in the office.
After build.py run CHROMIUM=/path/to/chromium python qa/memory.py. YATD_SHOTS=folder saves screenshots."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.memoryQA=(()=>{
  let n=0; const check=(v,k)=>{if(!v)throw Error(k);n++}, ids=Object.keys(YD_MEMORY);
  const shut=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()};
  const filled=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let k=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)k++;return k/(c.width*c.height)};
  function store(){
    n=0;localStorage.removeItem(YD_MEMORY_KEY);shut();clearSave();userStarted=true;Object.assign(window.YD,{demo:false,mode:'auto'});newRun(false,4);shut();run.wave=5;run.omens={};startBuild(true);shut();
    startWave();shut();const party=makeWave(8).slice(0,3);fl.heroes.splice(0,99,...party);
    const ogre={type:'ogre',lvl:2,x:0,y:0,hp:10,max:10},[a,b,c]=fl.heroes;check(c,'three heroes');fl.items.set('q',ogre);
    for(const h of [a,b]){h.killer=ogre;ydSlain(h,'ogre')}
    Object.assign(a,{boss:'champion',bossKind:'tamer',dead:true});a.entry={times:0};b.entry={times:2};c.entry={times:1};c.carriedOut=true;run.defeatCause='theft';
    ydMemoryWave();let m=ydMemory();
    check(m.bosses.tamer.n===1&&m.bosses.tamer.wave===5&&m.bosses.tamer.by==='ogre','boss '+JSON.stringify(m.bosses));
    check(m.back.times===2&&m.back.nm===[].concat(b.nm)[0],'back');check(m.thief.type===c.type&&m.thief.n===1,'thief');check(m.monster.type==='ogre'&&m.monster.n===2&&m.monster.lvl===2,'monster '+JSON.stringify(m.monster));
    ydMemoryWave();check(ydMemory().bosses.tamer.n===1,'a wave counts once');
    run.wave=6;b.entry.times=1;run.defeatCause=null;ogre.slain=1;ydMemoryWave();m=ydMemory();check(m.back.times===2&&m.monster.n===2&&m.thief.n===1,'only better ones');
    run.wave=7;run.testGrant=true;ydMemoryWave();check(ydMemory().bosses.tamer.n===2,'a test run is not remembered');run.testGrant=false;
    fl.items.delete('q');localStorage.setItem(YD_MEMORY_KEY,'{"bosses":4,"back":{"type":"zzz"},"thief":7}');m=ydMemory();check(!m.back&&!m.thief&&!Object.keys(m.bosses).length,'broken data');
    const pics=ids.map(id=>{const c=ydProjectIcon(id);check(filled(c)>.12,'picture '+id+' '+filled(c));return c.toDataURL()});check(new Set(pics).size===5,'five pictures');
    fl.heroes.splice(0);run.defeatCause=null;newRun(false,4);shut();clearSave();
    check(!ydBuiltHalls||!JSON.stringify(ydReadProfile().halls).includes('memory'),'not in the profile');
    return n;
  }
  const fill=on=>{localStorage.removeItem(YD_MEMORY_KEY);localStorage.removeItem(YD_DAILY_KEY);if(!on)return;const at=Date.now();
    localStorage.setItem(YD_MEMORY_KEY,JSON.stringify({v:1,last:'x',bosses:{champion:{n:4,wave:5,by:'ogre',at},tamer:{n:2,wave:15,by:'spikes',at},exlord:{n:1,wave:10,by:'fire',at}},back:{nm:'Dobrawa',female:true,type:'thief',lvl:6,times:4,wave:13,at},thief:{nm:'Ratibor',female:false,type:'warrior',lvl:4,n:3,wave:8,at},monster:{type:'ogre',lvl:3,n:17,wave:12,at}}));
    ydDailySave({v:1,done:9,streak:5,best:6,last:ydDayKey(),days:{}})};
  const office=id=>{shut();userStarted=false;openModal({type:'start'});ydOffice(document.querySelector('#card'),{room:'archive-6',...(id&&{id})})};
  return {store,fill,office,ids,text:()=>{const m=ydMemory();return ids.flatMap(id=>ydMemoryLines(id,m)).join(' | ')},
    sheet:()=>{const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#1b1922;display:grid;grid-template-columns:repeat(5,1fr);padding:16px;color:#eee;font:16px sans-serif;text-align:center';for(const id of ids){const b=document.createElement('div'),c=ydProjectIcon(id);c.style.cssText='width:128px;height:128px;image-rendering:pixelated;display:block;margin:auto';b.append(c,YD_MEMORY[id].name);d.append(b)}document.body.append(d)},unsheet:()=>document.querySelector('#sheet').remove()};
})();
"""
html=(ROOT/'index.html').read_text(); assert html.count(MARKER)==1
shots=os.environ.get('YATD_SHOTS')
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as play:
    file=Path(tmp)/'index.html'; file.write_text(html.replace(MARKER,FIXTURE+MARKER))
    b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for lang in ('pl','en'):
        ctx=b.new_context(locale=lang,viewport={'width':390,'height':844},device_scale_factor=2)
        p=ctx.new_page(); errors=[]
        p.on('pageerror',lambda e:errors.append(e.message+str(e.stack)))
        p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
        p.goto(file.as_uri()); p.wait_for_timeout(1200)
        print(lang,'store',p.evaluate('memoryQA.store()')); assert not errors,errors
        if shots and lang=='pl': p.set_viewport_size({'width':900,'height':220}); p.evaluate('memoryQA.sheet()'); p.screenshot(path=f'{shots}/pictures.png'); p.evaluate('memoryQA.unsheet()')
        for full in (False,True):
            p.evaluate(f"memoryQA.fill({'true' if full else 'false'})"); text=p.evaluate('memoryQA.text()'); print(text)
            assert not any(x in text for x in ('undefined','NaN','null')),text
            for w,h in ((360,640),(390,844),(844,390),(1440,900)):
                p.set_viewport_size({'width':w,'height':h})
                for id in ('',*p.evaluate('memoryQA.ids')):
                    if not full and id not in ('','mem_trophies','mem_days'): continue
                    p.evaluate(f"memoryQA.office('{id}')"); p.wait_for_timeout(700)
                    if shots: p.screenshot(path=f"{shots}/hall-{id or 'all'}-{'full' if full else 'empty'}-{lang}-{w}.png")
                    bad=p.evaluate("""()=>{const out=[],panel=document.querySelector('.of-panel'),q=panel.getBoundingClientRect();
                      const tabs=[...panel.querySelectorAll('.of-tabs button')];if(tabs.length!==5)out.push(['tabs',tabs.length]);
                      for(const e of panel.querySelectorAll('.of-tabs button,.of-footer button,.of-note,.of-description')){const r=e.getBoundingClientRect();if(!r.height)continue;if(r.right>q.right+1||r.bottom>q.bottom+1||e.scrollWidth>e.clientWidth+1)out.push([e.className||e.id,e.textContent.slice(0,30),r.bottom,q.bottom,e.scrollWidth,e.clientWidth])}
                      return out}""")
                    assert not bad,(lang,w,full,id,bad)
            if full:
                p.evaluate("memoryQA.office('mem_trophies')"); p.wait_for_timeout(500); p.click('#of-chronicle'); p.wait_for_timeout(300)
                assert p.locator('.ch-row').count()==3
                if shots: p.screenshot(path=f'{shots}/trophies-{lang}.png')
                p.click('.yd-pane #yd-back'); p.wait_for_timeout(400); assert p.locator('#of-item-mem_trophies').get_attribute('aria-pressed')=='true'
                p.evaluate("memoryQA.office('mem_days')"); p.wait_for_timeout(500); p.click('#of-daily'); p.wait_for_timeout(300); assert p.locator('.dy-body').count()==1
        assert not errors,errors; ctx.close()
    b.close()
print('PASS memory')
