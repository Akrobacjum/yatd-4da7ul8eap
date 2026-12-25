"""Wave summary tests. The synthetic settlement snapshots never reach a player's save."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_SCREENSHOTS')
marker = '  // An example dungeon sits behind'
install = """window.completeWave = () => {
  for (const [x,y] of shortestPath().slice(1)) {
    const t = fl.items.size % 3 ? 'spikes' : 'goblin';
    if (fl.essence >= costOf(t) && canPlace(t,x,y)) tryPlace(t,x,y);
  }
  startWave();
  // The opening party can now steal the Heart. This fixture needs a
  // *held* wave to exercise Continue, rewards, scouting and the next shop.
  // Use the ordinary carrier drop, including its real recovery bookkeeping.
  for(let i=0;i<9000&&fl.ending===null;i++){
    realNow+=.05;
    step(.05);
    const carrier=carrierOf();
    if(carrier)dropCrystal(carrier);
  }
  if(fl.crystalLost || fl.stats.crystalTaken!==fl.stats.crystalSaved)
    throw Error('Expected to recover every theft before the wave summary');
  if(fl.ending===null) throw Error('raid timeout');
  finishWave();
};
window.scoutFixture = (tutorial=false) => {
  run.tutorial=tutorial;
  run.next[0].boss='champion';
  run.next[0].fog=false;
  return run.next.length;
};
window.summaryState = () => [fl.phase,run.wave,modalKind,modalQueue.map(m=>m.type)];
window.waveCase = (which) => {
  run.wave = 4;
  run.nextFor = run.wave+1;
  run.crystals = 1;
  run.ydWaveCoins = 13;
  run.ydQuests = [];
  fl.score = fl.fed = fl.stats.essHeart = 36;
  fl.stats.essTithe = fl.stats.essWave = 0;
  fl.stats.heartTook = 7;
  fl.stats.kills = 2;
  fl.stats.scared = 1;
  fl.hunger = {need:43,fed:true,ate:false,fedWave:false,fedAmt:fl.fed,tookPurse:fl.stats.heartTook,purse0:7};
  fl.crystalLost = which === 'thief';
  if (fl.heroes.length) fl.heroes[0].carriedOut=fl.crystalLost;
  const sample = run.waves[0];
  run.waves = Array.from({length:run.wave},(_,i)=> i===run.wave-1
    ? {...sample,wave:run.wave,score:fl.score,crystalLost:fl.crystalLost,hunger:fl.hunger}
    : {...sample,wave:i+1,score:[28,40,52,29,44,58,50,36,64][i],crystalLost:i===1,hunger:i?{need:12+3*i}:null});
  document.querySelector('#card').replaceChildren();
  renderWave(document.querySelector('#card'),{type:'wave',out:0});
};
"""
layout = """()=>{
 const bad=[];
 if(document.querySelector('.ws-brief')) {
   const chart=document.querySelector('#wave-history'), run=window.__yatd.run;
   const tip=document.querySelector('#card>.ws-advice p');
   if (!tip || !tip.innerText || !tip.checkVisibility() || tip.getBoundingClientRect().bottom>innerHeight) bad.push('missing advice');
   if(!chart)return ['missing wave chart'];
   const r=chart.getBoundingClientRect();
   const top=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
   if(r.width<150||r.height<28||r.bottom>innerHeight+1||r.top<0||!chart.contains(top))
     bad.push(['chart clipped or covered',r.width,r.height]);
   const scale=Math.max(1,...run.waves.flatMap(w=>[w.score,w.hunger?.need||0]));
   for(const w of run.waves) {
     const node=chart.children[w.wave-1],bar=node.querySelector('i'),tick=node.querySelector('u');
     if(!bar||bar.style.height!==Math.max(3,Math.round(100*w.score/scale))+'%')bad.push(['score',w.wave]);
     if(w.hunger?.need && tick?.style.bottom!==Math.round(100*w.hunger.need/scale)+'%')bad.push(['hunger',w.wave]);
     if(bar?.classList.contains('lost')!==Boolean(w.crystalLost||w.hunger?.ate))bad.push(['lost',w.wave]);
     if(w.wave===run.wave && node.querySelector('em')?.textContent!==String(w.score))bad.push(['current wave',w.wave]);
   }
 }
 for(const node of document.querySelectorAll('#card,.ws-advice,.ws-advice .ad-tip,.ws-brief,.ws-history,.ws-chart-label,#wave-history,.ws-head,.ws-ledger,.ws-tale,.ws-event,.ws-story,.ws-book,.ws-heart,.ws-total,.ws-counts,.ws-forecast,.scr-foot,.minirow,.ws-detail,.flist,button')) {
   if(!node.closest('#card')||!node.clientWidth) continue;
   if(node.scrollWidth>node.clientWidth+2||!node.matches('.yd-scrolls')&&node.scrollHeight>node.clientHeight+2)
     bad.push([node.id||node.className,node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight]);
   if(!node.matches('button')||node.closest('.flist'))continue;
   const r=node.getBoundingClientRect();
   if(!node.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)))bad.push([node.id,'covered']);
 }
 return bad;
}"""

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'summary.html'
    html=(ROOT/'index.html').read_text(encoding='utf8')
    assert marker in html
    path.write_text(html.replace(marker,install+marker),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    failures=[]
    for lang in ['pl','en']:
        p=browser.new_page(viewport=dict(width=390,height=844),locale=lang,is_mobile=True,has_touch=True)
        p.set_default_timeout(6500)
        p.on('pageerror',lambda e: failures.append(e.stack or str(e)))
        p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined;let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)')
        p.goto(path.as_uri())
        def click(selector):
            p.locator(selector).click()
        def verify(stage,all_sizes=True):
            for w,h in ([(320,568),(568,320),(390,844),(844,390),(1366,768)] if all_sizes else [(320,568),(568,320)]):
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(120)
                if OUT and lang=='pl':
                    folder=Path(OUT)
                    folder.mkdir(parents=True,exist_ok=True)
                    p.screenshot(path=str(folder/f'{lang}-{w}-wave-{stage}.png'))
                if stage in ('ledger','items','nums'):
                    edges=p.locator('.ws-detail, .ws-detail .flist, .flist>.ws-advice').evaluate_all("""nodes=>nodes.map(node=>{
                        const r=node.getBoundingClientRect();return [r.left,r.right]})""")
                    assert len(edges)>=2 and all(pair==edges[0] for pair in edges),(stage,w,edges)
                if stage=='thief' and w==320:
                    # Check the first frame as well. A delayed rise used to push
                    # the footer past the clip boundary until the entrance ended.
                    overflow=p.evaluate("""()=>{
                      const c=document.querySelector('#card');
                      c.classList.remove('enter');void c.offsetWidth;c.classList.add('enter');
                      const foot=c.querySelector('.scr-foot');
                      for(const a of foot.getAnimations()){a.pause();a.currentTime=0}
                      const extra=c.scrollHeight-c.clientHeight;
                      c.classList.remove('enter');
                      return extra
                    }""")
                    assert overflow<=1,(lang,stage,w,overflow)
                bad=p.evaluate(layout)
                if bad:
                    failures.append((lang,stage,w,bad))
                    print(failures[-1],flush=True)

        click('#yd-start')
        local_welcome(p)
        if p.locator('#yd-skip-intro').is_visible():
            p.locator('#yd-skip-intro').click()
        click('#of-study');click('#yd-setup')
        click('#yd-begin')
        p.evaluate('completeWave()')
        p.locator('#wave-next').wait_for()
        p.wait_for_timeout(950)
        verify('normal')
        assert p.locator('#wave-crowns b').inner_text()=='+4'
        assert p.locator('#wave-crowns .yd-unclaimed').count()==1
        # The primary advice has its own persistent space, independent of the map.
        assert not p.locator('.ws-strip').count() and p.locator('button.ws-event#wave-map .ws-link').is_visible()
        rows=p.evaluate("getComputedStyle(document.querySelector('#card')).gridTemplateRows.split(' ').length")
        assert rows==4,rows
        click('#wave-map')
        p.locator('.rm-head').wait_for()
        assert p.evaluate('summaryState()')[2]=='raidmap'
        p.keyboard.press('Escape')
        p.locator('#wave-map').wait_for()
        tip=p.locator('.ws-advice p').inner_text()
        expected=p.evaluate("()=>{const {tip,more}=window.__yatd.run.ydWaveTip;return [tip,...more].map(t=>t.id)}")
        assert len(expected)>1 and len(expected)==len(set(expected)),expected
        click('#wave-details')
        assert p.locator('.ws-unclaimed').count()==1
        assert tip and p.locator('.flist>.ws-advice:first-child p').inner_text()==tip
        assert p.locator('.flist .ad-tip').evaluate_all('rows=>rows.map(r=>r.dataset.tip)')==expected
        assert p.locator('.rf-more .ad-tip').count()==len(expected)-1
        # The ledger holds tiles only (and the save note), each with a heading and text on one left edge.
        loose=p.locator('.flist>*:not(.rf-box):not(.note)').count()
        tiles=p.locator('.flist>.rf-box').evaluate_all("nodes=>nodes.map(n=>n.id||n.className)")
        assert not loose and all('wave-tile-'+k in tiles for k in ('source','sum','heart','party','rewards','rumours','history')),(loose,tiles)
        p.set_viewport_size(dict(width=1366,height=768))
        gaps=p.evaluate("""()=>{const l=document.querySelector('.flist'),w=l.getBoundingClientRect().width,rows={};
          for(const n of l.querySelectorAll(':scope>.rf-box')){const r=n.getBoundingClientRect();(rows[Math.round(r.top)]??=[]).push(r)}
          return Object.values(rows).filter(r=>r.reduce((a,b)=>a+b.width,0)<w-12||Math.abs(r[0].height-r.at(-1).height)>1).length}""")
        assert not gaps,('gaps between ledger tiles',gaps)
        p.set_viewport_size(dict(width=390,height=844))
        segments=p.locator('.srcbar i').evaluate_all('nodes=>nodes.map(i=>[i.title,i.style.background])')
        labels=p.locator('.srclg span').evaluate_all("nodes=>nodes.map(n=>[n.textContent.trim(),n.querySelector('i').style.background])")
        assert segments and len(segments)==len(labels)
        assert all(text.startswith(name+' ') and color==dot for (name,color),(text,dot) in zip(segments,labels))
        if OUT and lang=='pl':
            p.set_viewport_size(dict(width=390,height=844))
            p.locator('.srcbar').evaluate("n=>n.parentElement.scrollIntoView({block:'center'})")
            p.wait_for_timeout(350)
            p.screenshot(path=str(Path(OUT)/'essence.png'))
        for tab in ['ledger','items','nums']:
            click('#wtab-'+tab)
            verify(tab,True)
        assert not p.locator('#wtab-next').count()
        assert not p.locator('#wtab-heroes').count()
        p.set_viewport_size(dict(width=390,height=844))
        group=p.locator('details.ws-stats').first
        group.locator('summary').click()
        group.locator('.ws-value').last.scroll_into_view_if_needed()
        p.wait_for_timeout(150)
        position=p.locator('.flist').evaluate('n=>n.scrollTop')
        assert position>0
        click('#wtab-map')
        assert p.locator('.rm-hero .rm-fate').count()==p.locator('.rm-hero').count()>0
        if OUT and lang=='pl':
            p.wait_for_timeout(500)
            p.screenshot(path=str(Path(OUT)/'pl-390-wave-map.png'))
        click('#rm-back')
        assert group.evaluate('n=>n.open')
        assert abs(p.locator('.flist').evaluate('n=>n.scrollTop')-position)<3
        assert p.locator('#wtab-nums.on').count()==1
        click('#wtab-scout')
        assert p.locator('.scout-head h2').inner_text().endswith('2/10')
        click('.scout-unit:first-child')
        click('#yd-hero-close')
        assert p.locator('.scout').is_visible()
        p.keyboard.press('Escape')
        assert p.locator('#wtab-nums.on').count()==1
        click('#wave-details')
        p.evaluate('scoutFixture(true)')
        click('#wave-forecast')
        assert p.locator('#news-close').inner_text().lower()==('wróć' if lang=='pl' else 'back')
        click('#news-close')
        assert p.evaluate('summaryState()')==['summary',1,'wave',[]]
        p.evaluate('scoutFixture(false)')
        # Final waves use the illustrated report, covered by final_flow.py.
        for mode in ['thief','purse']:
            p.evaluate('mode=>waveCase(mode)',mode)
            p.wait_for_timeout(350)
            verify(mode,mode=='thief')
            assert p.locator('#wave-purse-loss').inner_text()=='−7'
            assert p.locator('#wave-mine').inner_text()=='+0'
        p.set_viewport_size(dict(width=390,height=844))
        count=p.evaluate('scoutFixture()')
        click('#wave-forecast')
        assert p.locator('.scout-head h2').inner_text().endswith('5/10')
        assert p.locator('.scout-unit').count()==count and p.locator('.bossbox').count()==1
        assert p.evaluate('summaryState()')==['summary',4,'news',[]]
        if OUT and lang=='pl':
            p.wait_for_timeout(450)
            p.screenshot(path=str(Path(OUT)/'scout133.png'))
        click('#scout-dismiss')
        assert p.locator('#wave-history').is_visible()
        click('#wave-forecast')
        click('#news-close')
        p.locator('#shop-close').wait_for()
        state=p.evaluate('summaryState()')
        assert state[:3]==['build',5,'shop'] and not {'shop','news'}.intersection(state[3]),state
        p.close()
        print('Checked wave summary',lang,flush=True)
    browser.close()
    assert not failures,failures
