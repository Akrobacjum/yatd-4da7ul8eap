"""The daily challenge (0.37.0): two devices get the same day, one scored attempt, the streak, its own save, Crowns once.
After build.py run CHROMIUM=/path/to/chromium python qa/daily.py. YATD_SHOTS=folder saves screenshots."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.dailyQA=(()=>{
  let n=0; const check=(v,k)=>{if(!v)throw Error(k);n++};
  const shut=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()};
  const profile=f=>{const p=ydReadProfile();f(p);ydSaveProfile(p,false)};
  const held=k=>Array.from({length:k},(_,i)=>({wave:i+1,score:200,essence:260,time:80,heroes:[],items:{spikes:{placed:2,fires:6,dmg:90}},stats:{}}));
  const hero=h=>[h.type,h.nm,h.female,h.lvl,h.max,Math.round(h.courage*100),h.boss||'',h.bossKind||'',(h.inv||[]).map(i=>i.id||i.t||i.type||i).join('+')].join('/');
  const layout=()=>[...run.layout.cells.entries()].map(([k,c])=>k+(c.kind||'')).sort().join()+'|'+[...run.layout.edges.entries()].map(([k,e])=>k+':'+(typeof e==='object'?e?.kind||e?.type||'':e)).sort().join();
  // One device: what the day looks like from start to wave 10.
  function trace(rich){
    if(rich){userStarted=false;profile(p=>{p.coins=5000;p.level=30;p.xp=50000;for(const g of ['traps','monsters'])ydBuyHall(g);});profile(p=>{p.coins=5000});for(const s of YD_STOCK.slice(0,60))ydBuy(s.id)}
    shut();ydDailyStart();
    const out={day:run.daily.day,deck:run.deck.join(),benefits:JSON.stringify(run.benefits),unlocked:[...run.unlocked].sort().join(),omens:JSON.stringify(run.omens),bosses:JSON.stringify(run.bosses),layout:layout(),waves:[],shops:[],gifts:[],runes:[]};
    for(let w=1;w<=RUN_WAVES;w++){
      run.wave=w;run.greedRep=rich?1.6:1;run.hunters=rich;
      if(rich)for(let i=0;i<137;i++)Math.random();
      out.waves.push(makeWave(w).map(hero).join(' ; '));
      run.shopOwed=1;out.shops.push([0,1,2].map(k=>shopRoll(k).join()).join(' ; '));
      out.gifts.push(ydDailyGifts({lv:w},3).join());out.runes.push(ydDailyRune());
    }
    return out;
  }
  function rules(){
    n=0;const day=ydDayKey();
    localStorage.removeItem(YD_DAILY_KEY);shut();clearSave(true);
    userStarted=true;window.YD.mode='auto';newRun(false,4);shut();saveRun('build');const camp=localStorage.getItem(SAVE_KEY),campId=run.id;check(camp,'campaign save');
    const coins=ydReadProfile().coins,career=JSON.stringify(ydReadProfile().career);
    ydDailyStart();check(run.daily.scored&&run.daily.day===day,'scored');check(localStorage.getItem(SAVE_KEY)===camp,'campaign untouched');check(loadSave(true)?.run.daily.day===day,'own save');
    check(loadSave().run.id===campId,'campaign loads');
    const id=run.id,deck=run.deck.join(),omens=JSON.stringify(run.omens);
    run.wave=4;run.waves=held(3);ydHeldWave();check(ydDailyBook().days[day].held===3,'held '+JSON.stringify(ydDailyBook().days[day]));
    startBuild(true);shut();saveRun('build');run=null;check(resumeRun(true),'resume');shut();check(run.id===id&&run.daily.scored&&run.deck.join()===deck&&JSON.stringify(run.omens)===omens&&run.wave===4,'same run');
    check(run.ydCoins===15&&ydReadProfile().coins===coins+15,'crowns for the waves '+run.ydCoins);ydHeldWave();check(ydReadProfile().coins===coins+15&&run.ydWaveCoins===0,'not paid twice');
    endRun('x','end',false);
    let b=ydDailyBook();check(b.days[day].end==='end'&&b.done===1&&b.streak===1,'finished '+JSON.stringify(b));check(!localStorage.getItem(SAVE_KEY+'-daily'),'daily save cleared');check(localStorage.getItem(SAVE_KEY)===camp,'campaign still there');
    check(ydReadProfile().coins===coins+15,'coins');const c=ydReadProfile().career;check(c.m_daily===1&&c.m_streak===1&&c.m_daywave===3,'counters '+JSON.stringify(c).slice(0,200));check(c.c_day_one===1,'job');
    ydDailyStart();check(!run.daily.scored,'second is practice');run.waves=held(9);endRun('x','end',false);b=ydDailyBook();check(b.days[day].held===3&&b.done===1&&ydReadProfile().coins===coins+15,'practice changes nothing');
    // The streak: yesterday counts, a hole starts again, leaving does not count.
    const at=k=>ydDayKey(ydDayStart(day)-k*86400000);
    ydDailySave({v:1,done:4,streak:4,best:6,last:at(1),days:{}});check(ydDailyStreak()===4,'alive');ydDailyStart();endRun('x','end',false);b=ydDailyBook();check(b.streak===5&&b.best===6&&b.done===5,'streak '+JSON.stringify(b));
    ydDailySave({v:1,done:4,streak:4,best:6,last:at(2),days:{}});check(ydDailyStreak()===0,'broken');ydDailyStart();endRun('x','end',false);check(ydDailyBook().streak===1,'again');
    ydDailySave({v:1,done:4,streak:4,best:6,last:at(1),days:{}});ydDailyStart();endRun('x','quit',false);b=ydDailyBook();check(b.done===4&&b.days[day].end==='quit','quit does not count');
    // Wave 10 ends it: no endless.
    localStorage.removeItem(YD_DAILY_KEY);const before=ydReadProfile().coins;ydDailyStart();shut();run.wave=10;run.waves=held(10);run.won=true;fl.phase='done';afterSummary();check(run.over&&run.result==='win','ten waves end it '+run.result);check(ydDailyBook().days[day].held===10,'ten held');check(ydReadProfile().coins===before+60&&run.ydCoins===60,'sixty '+(ydReadProfile().coins-before));
    // Chance is given back, also after an error.
    const r=Math.random;try{ydSeeded('x',()=>{throw 1})}catch{}check(Math.random===r&&ydSeedLabel===null,'chance');
    // Other days differ.
    const keys=new Set(Array.from({length:20},(_,k)=>{const p=ydDailyPlan(at(-k));check(p.deck.length===3&&p.pool.length>60,'plan '+p.pool.length);return p.deck.join()+JSON.stringify(p.omens)+JSON.stringify(p.bosses)}));check(keys.size===20,'days differ '+keys.size);
    shut();return n;
  }
  const home=()=>{shut();userStarted=false;openModal({type:'start'});return document.querySelector('#card')};
  const book=rich=>{const day=ydDayKey(),days={};if(rich){for(let k=1;k<7;k++)days[ydDayKey(ydDayStart(day)-k*86400000)]={id:'a'+k,held:4+k%5,total:900+k*217,end:'end',at:1};days[day]={id:'z',held:7,total:1840,end:'end',at:1}}ydDailySave({v:1,done:rich?7:0,streak:rich?7:0,best:rich?7:0,last:rich?day:'',days})};
  return {trace,rules,book,pane:()=>{const c=home();ydOffice(c,{room:'study'});ydDailyPane(c)},office:()=>(setOnb(5),ydOffice)(home(),{room:'study'}),end:()=>{book(false);clearSave(true);ydDailyStart();shut();run.wave=6;run.waves=held(5);run.total=1430;endRun(L('Serce przepadło.','The heart is gone.'),'end');document.querySelector('#overlay').classList.remove('home')}};
})();
"""
html=(ROOT/'index.html').read_text(); assert html.count(MARKER)==1
shots=os.environ.get('YATD_SHOTS')
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as play:
    file=Path(tmp)/'index.html'; file.write_text(html.replace(MARKER,FIXTURE+MARKER))
    b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM')); traces=[]
    for lang in ('pl','en'):
        ctx=b.new_context(locale=lang,viewport={'width':390,'height':844},device_scale_factor=2)
        p=ctx.new_page(); errors=[]
        p.on('pageerror',lambda e:errors.append(e.message+str(e.stack)))
        p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
        p.goto(file.as_uri()); p.wait_for_timeout(1200)
        traces.append(p.evaluate(f"dailyQA.trace({'true' if lang=='en' else 'false'})"))
        print(lang,'rules',p.evaluate('dailyQA.rules()')); assert not errors,errors
        for w,h in ((360,640),(390,844),(844,390),(1440,900)):
            p.set_viewport_size({'width':w,'height':h})
            shot=lambda name:shots and p.screenshot(path=f'{shots}/{name}-{lang}-{w}.png')
            for rich in (False,True):
                p.evaluate(f"dailyQA.book({'true' if rich else 'false'});dailyQA.pane()"); p.wait_for_timeout(400); shot('daily-'+('rich' if rich else 'new'))
                bad=p.evaluate("""()=>{const box=document.querySelector('.dy-body'),r=box.getBoundingClientRect(),out=[];
                  if(r.height<110||r.right>innerWidth+1||box.scrollWidth>box.clientWidth+1)out.push(['box',r.width,r.height,box.scrollWidth,box.clientWidth]);
                  for(const e of box.querySelectorAll('section,.dy-sign,.rf-card,p')){const q=e.getBoundingClientRect();if(q.right>r.right+1||e.scrollWidth>e.clientWidth+1)out.push([e.className,e.textContent.slice(0,40)])}
                  for(const e of document.querySelectorAll('.dy-foot button,.yd-pane #yd-back')){const q=e.getBoundingClientRect();if(q.bottom>innerHeight+1||q.height<30||e.scrollWidth>e.clientWidth+1)out.push([e.id,q.bottom,q.height])}
                  if(/undefined|NaN|null/.test(document.querySelector('.yd-pane').textContent))out.push('text');return out}""")
                assert not bad,(lang,w,rich,bad)
            p.evaluate('dailyQA.office()'); p.wait_for_timeout(900); shot('study')
            bad=p.evaluate("""()=>{const out=[],q=document.querySelector('.of-panel').getBoundingClientRect();for(const e of document.querySelectorAll('.of-expedition button')){const r=e.getBoundingClientRect();if(r.height<30||r.bottom>q.bottom+1||r.top<q.top-1||e.scrollWidth>e.clientWidth+1)out.push([e.id,r.top,r.bottom,q.top,q.bottom])}return out.length?out:document.querySelector('#yd-daily')?[]:['none']}""")
            assert not bad,('study',lang,w,bad)
            p.evaluate('dailyQA.end()'); p.wait_for_timeout(900); shot('end')
            text=p.inner_text('#card'); assert not any(x in text for x in ('undefined','NaN')),text
            assert ('Trening' if lang=='pl' else 'Practice') in text,text
        assert not errors,errors; ctx.close()
    a,c=traces
    for k in a:
        assert a[k]==c[k],(k,a[k],c[k])
    print('same on two devices:',', '.join(a)); print(a['waves'][0][:200]); print(a['shops'][0]); print(a['deck'],a['omens'],a['bosses'])
    b.close()
print('PASS daily')
