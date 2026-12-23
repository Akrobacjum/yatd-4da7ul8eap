"""Controlled run endings in a temporary page. Set YATD_SCREENSHOTS for captures."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
OUT=os.getenv('YATD_SCREENSHOTS')
MARKER='  // An example dungeon sits behind'
FIXTURE="""window.finaleQA={
  records:()=>loadRecords(),
  treasury:()=>ydStore().coins,
  info:()=>[run.total,run.ydCoins,run.waves.map(w=>[w.wave,w.score,w.groza,w.stats.scared,w.stats.crystalSaved])],
  state:()=>[modalKind,fl.phase,run.over,run.wave],
  show(outcome,empty=false){
    const n=empty?0:{quit:4,hunger:7,theft:8,demo:5,win:10,endless:20,starved:11}[outcome];
    const reason={
      quit:L('Przerwałeś run.','You quit the run.'),
      hunger:L('Serce umarło z głodu. Zabrakło 3 Esencji.','The Heart starved to death. Short by 3 Essence.'),
      theft:L('Bohaterowie uciekli z Sercem.','The heroes escaped with the Heart.'),
      win:L('Serce przetrwało wszystkie 10 fal.','The Heart survived all 10 waves.'),
      demo:L('Demo ukończone. Czempion pokonany! W pełnej grze czeka 10 fal, a potem tryb bez końca.',
        'Demo complete. You beat the champion! The full game has 10 waves and an endless mode.')
    };
    const cause=outcome==='endless'?'theft':outcome==='starved'?'hunger':['theft','hunger'].includes(outcome)?outcome:null;
    const won=['win','endless','starved'].includes(outcome), demo=outcome==='demo', quit=outcome==='quit';
    const waves=Array.from({length:n},(_,i)=>{
      const last=i===n-1, lost=last&&cause==='theft', starved=last&&cause==='hunger';
      const need=hungerParts(i+1)?.need||0,extra=[22,10,26,43,35,21,49,26,80,74,45,33][i%12];
      const score=starved?need-3:need+extra;
      const pts=f=>Math.round(score*f);
      return {wave:i+1,score,time:30+3*i,buildSec:18,partial:last&&quit,
        crystalLost:lost,defeatCause:last?cause:null,crystals:lost?0:1,
        hunger:{need,fed:!starved,fedAmt:Math.min(score,need),starved,shortfall:starved?3:0,tookPurse:0},
        groza:21+5*i,stats:{tormented:i%2,tormentG:2*i+1,kills:1+Math.floor(i/2),scared:i%3===0?1:0,crystalSaved:i%3===2?1:0},
        items:{spikes:{pts:pts(.3),passivePts:pts(.05)},goblin:{pts:pts(.23),fearPts:pts(.04)},arrows:{pts:pts(.14)},
          tracker:{pts:i>3?pts(.1):0},alarmplate:{fearPts:i>2?pts(.05):0}},heroes:[{tormentTime:10+i}]};
    });
    const deck=empty?[]:UPGRADES.filter(u=>u.kind==='card'&&!isGift(u.id)&&!u.unique).slice(0,6).map(u=>u.id);
    Object.assign(run,{won,recorded:false,bestBeforeVictory:null,oneHeart:true,over:outcome!=='win',demoDone:demo,waves,deck,
      fused:deck.slice(0,1),wave:n||1,reason:reason[outcome]||reason[cause],
      result:won?'win':quit?'quit':demo?'demo':'end',endless:won?n-10:0,
      defeatCause:cause,starved:cause==='hunger',crystals:cause==='theft'?0:1,
      total:waves.reduce((s,w)=>s+w.score,0),ydCoins:n*7,
      ydQuests:won?[L('Finał bez kradzieży +5','No theft in the finale +5')]:[],
      startedAt:Date.now()-1000*(n*96+3)});
    run.yd.demo=demo;fl.phase=run.over?'over':'summary';fl.hunger=waves.at(-1)?.hunger;fl.crystalLost=cause==='theft';
    Object.assign(ydReadProfile(), {coins:63+run.ydCoins,runs:n?1:0,bestWave:n,wins:Number(won),fled:5,tormentProgress:10});
    saveRecords({runs:1,wins:0,best:153,wave:2});
    const rec=loadRecords();
    openModal({type:'end',canContinue:outcome==='win'});
    return {runs:rec.runs+1,wins:rec.wins+Number(won),best:Math.max(rec.best,run.total),
      wave:Math.max(rec.wave,n-Number(n>0&&!!(quit||cause)))};
  }
};
"""
CHECK=r"""details=>{
 const card=document.querySelector('#card'),bad=[],buttons=[];
 if(/kryształ|crystal/i.test(card.innerText))bad.push('outdated Heart terminology');
 if(/\bNaN\b|\bundefined\b|\[object Object\]|JSON|\{\s*"/i.test(card.innerText))bad.push('raw report or invalid data');
 for(const e of [card,...card.querySelectorAll('*')]){
   if(!e.clientWidth||!e.clientHeight||e.matches('svg,canvas,img'))continue;
   const box=e.getBoundingClientRect(),style=getComputedStyle(e);
   if(style.visibility==='hidden')continue;
   // Tight display fonts can paint beyond their own line boxes. Check the
   // panels that actually contain them, plus all horizontal text bounds.
   const panel=e.matches('#card,.rf-banner,.rf-summary,.rf-metrics,.rf-stats,.rf-box,.rf-bars,.rf-rows,.rf-foot,.rf-grid,.rf-scroll,button');
   if(e.scrollWidth>e.clientWidth+2||(panel&&!e.matches('.yd-scrolls')&&e.scrollHeight>e.clientHeight+2))
     bad.push([e.id||e.className||e.tagName,'overflow',e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
   if(e.matches('#card,.rf-summary,.rf-metrics,.rf-stats,.rf-rows,.rf-foot,.rf-grid')){
     const boxes=[...e.children].map(c=>c.getBoundingClientRect());
     boxes.forEach((a,i)=>boxes.slice(i+1).forEach(b=>{
       if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)
         bad.push([e.id||e.className,'overlapping cells']);
     }));
   }
   const list=e.closest('.yd-scrolls'),inList=list&&list!==e;   // rows may wait below the edge of a scrolling list
   if((!inList&&(box.top < -1||box.bottom > innerHeight+1)||box.left < -1||box.right > innerWidth+1))
     bad.push([e.id||e.className,'outside viewport']);
   // A button scrolled out of its list can't be pressed, so it can't be covered either.
   const view=inList&&list.getBoundingClientRect();
   if(e.matches('button')&&(!view||box.top>=view.top-1&&box.bottom<=view.bottom+1)){
     if(!e.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))bad.push([e.id,'covered']);
     for(const [id,b] of buttons)if(box.left<b.right-1&&box.right>b.left+1&&box.top<b.bottom-1&&box.bottom>b.top+1)
       bad.push([e.id,'overlaps',id]);
     buttons.push([e.id,box]);
   }
 }
 if(!!card.querySelector('.rf-scroll')!==details)bad.push('details pages');
 // Two packed columns end together, and tiles follow each other with one and the same gap.
 const columns=[...card.querySelectorAll('.rf-column')].map(c=>c.getBoundingClientRect());
 if(details&&innerWidth/innerHeight>=1.2&&columns.length!==2)bad.push('details are not packed');
 if(columns.length&&Math.abs(columns[0].bottom-columns[1].bottom)>2)bad.push('uneven columns');
 for(const c of card.querySelectorAll('.rf-column')){
   const last=c.lastElementChild.getBoundingClientRect();
   if(Math.abs(last.bottom-c.getBoundingClientRect().bottom)>2)bad.push('hole under a tile');
 }
 return bad;
}"""
SIZES=[(320,568),(568,320),(390,844),(844,390),(1366,768)]
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    path=Path(work)/'finale.html'
    html=(ROOT/'index.html').read_text(encoding='utf8')
    assert MARKER in html
    path.write_text(html.replace(MARKER,FIXTURE+MARKER),encoding='utf8')
    if OUT:Path(OUT).mkdir(exist_ok=True,parents=True)
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    failures=[]
    for lang in (os.getenv('YATD_LANG') or 'pl en').split():
        p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,locale=lang)
        p.set_default_timeout(4500)
        p.on('pageerror',lambda e:failures.append(e.stack or str(e)))
        p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined;let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)")
        p.goto(path.as_uri())
        def click(selector):p.locator(selector).click()
        def verify(stage,details=False):
            for w,h in SIZES:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(85)
                errors=p.evaluate(CHECK,details)
                if errors:
                    failures.append((stage,lang,w,errors))
                    print(failures[-1],flush=True)
                if OUT:
                    p.screenshot(path=str(Path(OUT)/f'{stage}-{lang}-{w}.png'))
        click('#yd-start')
        local_welcome(p)
        if p.locator('#yd-skip-intro').is_visible():click('#yd-skip-intro')
        click('#of-study');click('#yd-setup');click('#yd-begin')
        for outcome in ['hunger','theft','demo','quit','win','endless','starved','empty']:
            kind='quit' if outcome=='empty' else outcome
            expected=p.evaluate('([kind,empty])=>finaleQA.show(kind,empty)',[kind,outcome=='empty'])
            art={'endless':'theft','starved':'hunger'}.get(outcome,kind)
            p.locator(f'#card.rf-root[data-outcome="{art}"] .rf-art').wait_for()
            if outcome in ['endless','starved']:
                assert ('Wygrana zostaje' if lang=='pl' else 'You keep the win') in p.locator('.rf-reason').inner_text()
            p.wait_for_timeout(950)
            for btn in ['#end-again','#end-office','#end-details']:
                assert p.locator(btn).is_visible(),(kind,btn)
            assert p.locator('#vic-continue').count()==int(outcome=='win')
            total,coins,waves=p.evaluate('finaleQA.info()')
            assert p.locator('.rf-ess b').text_content()==str(total)
            assert p.locator('.rf-coins b').text_content()=='+'+str(coins)
            cap=5 if outcome=='demo' else 10
            held=len(waves)-int(outcome in ['hunger','theft','quit','endless','starved'])
            counts=[str(held) if held>cap else f'{held}/{cap}']
            counts.append(str(sum(row[2] for row in waves)))
            counts.extend(str(sum(row[i] for row in waves)) for i in [3,4])
            assert p.locator('.rf-stats b').all_text_contents()==counts,(outcome,counts)
            assert p.locator('.rf-bars button:enabled').count()==min(len(waves),10)
            assert p.locator('.rf-bars .rf-fail').count()==int(outcome in ['hunger','theft','endless','starved'])
            assert p.locator('.rf-bars .rf-partial').count()==int(outcome=='quit')
            assert p.locator('.rf-rows .rf-defender').count()==(3 if waves else 0)
            verify(outcome)
            if waves:
                number,score=waves[-10:][0][:2]
                click(f'.rf-bars [data-wave="{number}"]')
                assert p.locator('.rf-bars [aria-pressed=true]').count()==1
                assert p.locator('.rf-chart output').text_content().endswith(f'{number} · {score}')
            click('#end-details')
            p.locator('#end-back').wait_for()
            assert p.locator('.rf-grid .rf-card').count()==(6 if waves else 0)
            torment=p.locator('.rf-torment .rf-line b').all_text_contents()
            assert torment[:2]==[str(len(waves)//2),str(9+len(waves) if waves else 0)+' s'],torment
            assert p.locator('.rf-history .rf-line').count()==len(waves)
            verify(outcome+'-details',True)
            p.locator('.rf-details .report-book').evaluate('''book=>{
                const list=book.firstElementChild;list.scrollTop=1e6;
                const row=book.querySelector('.rf-history');row.scrollIntoView({block:'end'});
                const last=row.getBoundingClientRect(),view=list.getBoundingClientRect();
                if(!last.height||last.bottom>view.bottom+2||last.bottom<view.top)
                    throw Error('Run history missing at the end of the list');
            }''')
            if lang=='pl':click('#end-back')
            else:p.keyboard.press('Escape')
            p.locator('#end-details').wait_for()
            if waves:
                assert p.locator('.rf-chart output').text_content().endswith(f'{number} · {score}')
            records=p.evaluate('finaleQA.records()')
            assert records==expected,(outcome,records,expected)
            assert p.evaluate('finaleQA.treasury()')==63+coins
            print(lang,outcome,'record and navigation OK',flush=True)
        if lang=='pl':click('#end-office')
        else:p.keyboard.press('Escape')
        p.locator('#of-study').wait_for()
        assert not p.locator('#card[data-outcome],#card.rf-root').count()
        p.evaluate("finaleQA.show('win')")
        click('#end-again')
        p.wait_for_function("()=>{const [,phase,over,wave]=finaleQA.state();return !over&&phase==='build'&&wave===1}")
        p.close()
    b.close()
    assert not failures,failures
