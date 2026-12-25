"""Measure every page, including previously offscreen rows and after state changes."""
import os, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from stories38 import ROOT, HOOK, SETUP
OUT = os.environ.get('YATD_SCREENSHOTS')
SIZES = [(320,568),(568,320),(390,844),(844,390),(768,1024),(1366,768),(1920,1080)]
# Play through the first defence for a real score, raid, history and next roster.
FIXTURE = SETUP + """
window.reportStart = () => {
  testStart38(29);
  for (const t of ['goblin','spikes','spider','fire','arrows'])add38(t);
  saveRun('build');startWave();clear38();
  for(let i=0;i<9000&&fl.ending===null;i++){
    realNow+=.05;step(.05);
    const carrier=carrierOf();
    if(carrier)dropCrystal(carrier);
  }
  if(fl.ending===null||fl.crystalLost)throw Error('Missing test wave');
  finishWave();clear38();
  if(!run.waves.length)throw Error('First wave not recorded');
  run.wave=2;startBuild(true);clear38();
};
"""
PREP = """
window.reportQA = mode=>{
  if(mode==='scout'){
    const first=run.next[0];first.boss='champion';first.female=true;first.hunter=true;first.returning=true;
    run.next=Array.from({length:12},(_,i)=>({...run.next[i%run.next.length],fog:false}));
    run.guideNotes=Object.keys(TUT_POP);mods.revealAll=true;
    openModal({type:'news'});
  }else if(mode==='hero'){
    openModal({type:'hero',entry:run.next[0]});
  }else if(mode==='shop'){
    run.wave=9;fl.essence=1000;
    run.deck=UPGRADES.filter(u=>u.kind==='card'&&!isGift(u.id)).slice(0,7).map(u=>u.id);
    run.stash=run.deck.slice(0,3);run.shop.ids=run.deck.slice(0,5);
    run.shop.rune=Object.keys(FAMILIES)[0];openModal({type:'shop'});
  }else if(mode==='pick'){
    openModal({type:'upgrade',picks:UPGRADES.filter(u=>u.kind==='card'&&!isGift(u.id)&&!run.deck.includes(u.id)).sort((a,b)=>b.text.length-a.text.length).slice(0,3)});
  }else if(mode==='replace'){
    const card=$('#card');card.replaceChildren();
    renderReplace(card,curModal,curModal.picks[0]);
  }else if(mode==='summary'){
    run.wave=23;run.nextFor=24;fl.phase='summary';
    run.ydWaveXP=762;run.ydReadyQuests=Array.from({length:24},(_,i)=>'Świeżo zdobyty władca lochów '+i);
    fl.hunger={need:125,fed:true,ate:false,fedWave:false,fedAmt:25,tookPurse:100,purse0:100};
    const sample=run.waves[0];
    run.waves=Array.from({length:23},(_,i)=>({...sample,raid:null,wave:i+1,score:i*25+50}));
    openModal({type:'wave',out:1,rr:2,rt:4});
  }else if(mode==='ledger'){
    $('#wave-details').click();
  }else if(mode==='final'){
    run.over=true;run.oneHeart=true;run.won=true;
    run.reason='Kampania wygrana.';run.result='win';run.endless=13;
    run.ydQuests=run.ydReadyQuests;fl.phase='over';openModal({type:'end'});
    $('#end-details').click();
  }else $('#wtab-'+mode).click();
};
"""
CHECK = """()=>{
 const bad=[],card=document.querySelector('#card');
 const frame=()=>[card.offsetWidth,card.offsetHeight,card.offsetTop,card.offsetLeft].join('/');
 const expected=frame();
 function check(name){
   if(card.scrollWidth>card.clientWidth+2||card.scrollHeight>card.clientHeight+2)bad.push([name,'window overflows',card.scrollWidth-card.clientWidth,card.scrollHeight-card.clientHeight]);
   if(frame()!==expected)bad.push([name,'window changed',expected,frame()]);
   for(const node of card.querySelectorAll('.report-book,.report-book>:first-child,.report-options>*,.scout-unit,.flist>*:not(.report-off),.rf-scroll>.rf-box,button,.offer.ccard,.hero-report .sub')){
     if(!node.clientWidth||!node.clientHeight)continue;
     const r=node.getBoundingClientRect();
     if(node.scrollWidth>node.clientWidth+2||!node.matches('.yd-scrolls')&&node.scrollHeight>node.clientHeight+2)
       bad.push([name,node.id||node.className,node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight,node.textContent.slice(0,40)]);
     const lists=node.closest('.yd-scrolls');   // rows inside a list may wait below its edge
     if(r.left< -2||r.right>innerWidth+2||(!lists||lists===node)&&(r.top< -2||r.bottom>innerHeight+2))bad.push([name,node.id||node.className,'offscreen']);
     if(node.matches('.offer.ccard')&&(Math.abs(r.width*156/112-r.height)>2||r.height>273.5))
        bad.push([name,'offer dimensions',node.offsetWidth,node.offsetHeight]);
   }
   for(const node of card.querySelectorAll('.slot')){
      if(node.offsetWidth&&(Math.abs(node.offsetWidth*156/112-node.offsetHeight)>2||node.offsetHeight>156))
        bad.push([name,'slot dimensions',node.offsetWidth,node.offsetHeight]);
   }
 }
 const history=card.querySelector('#wave-history');
 if(history){
   const seen=new Set(),[prev,next]=history.querySelectorAll('button');
   function visit(){
     for(const col of history.querySelectorAll('.wc'))if(col.offsetWidth)seen.add(col);
     if(history.scrollWidth>history.clientWidth+1)bad.push(['endless history clipped']);
     check('endless history');
   }
   for(let i=0;i<30;i++){
     visit();
     if(prev.disabled)break;
     prev.click();
   }
   for(let i=0;!next.disabled&&i<30;i++)next.click();
   if(seen.size!==23)bad.push(['unreachable waves',seen.size]);
 }
 const reports=[];
 for(const book of card.querySelectorAll('.report-book')){
   if(!book.offsetWidth)continue;
   // The report is one scrolling list: walk it and see every row inside the view.
   const list=book.firstElementChild,start=list.scrollTop;
   const seen=new Set(),rows=[...list.querySelectorAll('.scout-unit,.scout-note,li,.rf-card,.rf-line,.ws-value,.rf-defender,.cell,.frow,.irow,.hrow,.ws-unclaimed>div,.cardpick')].filter(row=>row.offsetWidth);
   let count=0;
   for(let top=0;count<200;top+=list.clientHeight*.6){
     list.scrollTop=top;count++;
     const view=list.getBoundingClientRect();
     for(const row of rows){
       const r=row.getBoundingClientRect(),shown=Math.min(r.bottom,view.bottom)-Math.max(r.top,view.top);
       if(shown>=Math.min(r.height,view.height*.35)-2)seen.add(row);
     }
     check(book.dataset.book+':'+count);
     if(list.scrollTop+list.clientHeight>=list.scrollHeight-1)break;
   }
   if(count===200||seen.size!==rows.length)bad.push([book.dataset.book,'missing',seen.size,rows.length]);
   reports.push([book.dataset.book,count,rows.length]);
   list.scrollTop=start;
 }
 check('base');
 return {bad:bad.slice(0,8),reports,expected};
}"""

def test():
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    errors=[]
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path=Path(work)/'index.html'
        path.write_text(game.replace(HOOK,FIXTURE+PREP+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang,mobile in [('pl',True),('en',True),('pl',False),('en',False)]:
            p=b.new_page(viewport=dict(width=390,height=844),is_mobile=mobile,has_touch=mobile,locale=lang,reduced_motion='reduce')
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script("let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)")
            p.route('https://**',lambda route:route.abort())
            p.goto(path.as_uri())
            p.evaluate('reportStart()')
            p.evaluate('document.fonts.ready')
            for mode in ['scout','hero','shop','pick','replace','summary','ledger','nums','heroes','items','final']:
                p.evaluate('reportQA',mode)
                p.wait_for_timeout(160)
                if mode=='nums':
                    # Exercise every row, including groups collapsed by default.
                    for summary in p.locator('details.ws-stats summary').all():
                        summary.click()
                    assert p.locator('details.ws-stats[open]').count()==5
                if mode=='items':
                    p.evaluate("document.getElementById('wave-retire').click()")
                for w,h in (SIZES[:5] if mobile else SIZES[5:]):
                    p.set_viewport_size(dict(width=w,height=h))
                    p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
                    def verify(name):
                        result=p.evaluate(CHECK)
                        if result['bad']:
                            errors.append((lang,name,w,h,result))
                            print(errors[-1],flush=True)
                        if OUT and lang=='pl' and w in [568,320,1366]:
                            p.screenshot(path=str(Path(OUT)/f'{name}-pages-{w}.png'))
                        return result['expected']
                    size=verify(mode)
                    if mode=='scout' and p.locator('#scout-intel').is_visible():
                        p.evaluate("document.getElementById('scout-intel').click()")
                        p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
                        assert verify('intel')==size
                        p.evaluate("document.getElementById('scout-roster').click()")
                print(lang,'mobile' if mobile else 'desktop',mode,'tested',flush=True)
            p.close()
        b.close()
    assert not errors,errors[:5]

if __name__=='__main__':test()
