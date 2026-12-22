"""Check actual rendered bounds and reachability of every row in the scrolling help sheets."""
import os,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
TEST=r"""
window.pageChecks=(()=>{
 const card=$('#card');
 const dismiss=()=>{for(let i=0;i<14&&modalKind;i++)closeModal()};
 function start(){
   dismiss();userStarted=true;
   const rand=Math.random;let seed=7110;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   try{newRun(false)}finally{Math.random=rand}
   dismiss();fl.essence=500;run.wave=9;run.waves.push({});run.pactDebt=2;
   for(const t of Object.keys(ITEMS))run.unlocked.add(t);
   resize()
 }
 function fit(label){
   const root=card.querySelector(':scope>.yd-pane')||card;
   const frame=root.getBoundingClientRect();
   const seen=new Set(),body=root.querySelector('.yd-reading');
   for(let i=0;i<90;i++){
     if(body)body.scrollTop=i*body.clientHeight*.7;
     const now=root.getBoundingClientRect();
     if(['x','y','width','height'].some(k=>Math.abs(now[k]-frame[k])>1))throw Error(label+' frame changed');
     for(const e of [root,...root.querySelectorAll('.yd-reading,.yd-item-actions,.yd-scroll,.choices,.btn,.row,.yd-booktabs,.yd-options')]){
       if(!e.clientWidth||!e.clientHeight)continue;
       if(!e.matches('.yd-scrolls')&&e.scrollHeight-e.clientHeight>2||e.scrollWidth-e.clientWidth>2)
         throw Error(label+' step '+i+' '+(e.id||e.className)+' overflow '+(e.scrollWidth-e.clientWidth)+'x'+(e.scrollHeight-e.clientHeight)+' '+e.innerText.slice(0,45))
     }
     if(!body)break;
     const view=body.getBoundingClientRect();
     for(const e of body.children){
       const r=e.getBoundingClientRect(),shown=Math.min(r.bottom,view.bottom)-Math.max(r.top,view.top);
       if(e.hidden||!r.height||shown>=Math.min(r.height,view.height*.25)-2)seen.add(e);
     }
     if(body.scrollTop+body.clientHeight>=body.scrollHeight-1)break;
   }
   if(body&&seen.size!==body.childElementCount)throw Error(label+' skipped an entry');
   return [frame.width,frame.height].join('x')
 }
 function runAll(full){
   dismiss();
   const t=[...fl.items.values()].find(t=>t.type==='spikes'),k=key(t.x,t.y),original=t.type;
   const errors=[];
   const check=(name,fn)=>{try{fn()}catch(e){errors.push(name+' '+e.message)}};
   for(const type of ['menu','keys','tests','unspent','name','families','esencja','hungerTip','heart','onb','branch','breach']){
     check(type,()=>{
       if(type==='breach'){run.layout.breach={fresh:true};fl.breach={x:t.x,y:t.y}}
       t.lvl=type==='branch'?2:1;
       openModal({type,k,e:500,stages:[2,3,4]});
       const box=fit(type);
       if(type==='menu'){
         card.querySelector('.choices').lastElementChild.click();
         if(box!==fit(type))throw Error('confirmation resized the menu')
       }
       if(type==='unspent'){
         $('#unspent-noask').click();
         if(box!==fit(type))throw Error('toggle resized the warning')
       }
       if(type==='breach'){fl.breach=run.layout.breach=null}
     })
   }
   t.lvl=1;
   let frame;
   for(const id of full?Object.keys({...MONSTERS,...TRAPS,...BUILDINGS}):['spikes','goblin','arrows']){
     check(id,()=>{
       t.type=id;openModal({type:'item',k});
       const now=fit(id);
       if(frame&&now!==frame)throw Error('item size changed');
       frame=now
     })
   }
   t.type=original;
   check('setup',()=>{
     openModal({type:'start'});ydSetup(card);const box=fit('setup');
     for(const b of card.querySelectorAll('.yd-mode button')){b.click();if(box!==fit('setup'))throw Error('mode changed frame')}
   });
   return errors;
 }
 return {start,runAll};
})();
"""
def test():
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  html=(ROOT/'index.html').read_text();assert html.count(HOOK)==1
  file=Path(work)/'check.html';file.write_text(html.replace(HOOK,TEST+HOOK))
  br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
  issues=[]
  for lang in ('pl','en'):
   page=br.new_page(locale=lang,viewport=dict(width=1366,height=768),reduced_motion='reduce')
   page.route('https://**',lambda route:route.abort())
   page.on('pageerror',lambda e:issues.append(str(e)))
   page.goto(file.as_uri());page.evaluate('document.fonts.ready');page.evaluate('pageChecks.start()')
   for w,h in ((320,568),(480,320),(568,320),(390,844),(844,390),(1024,600),(1366,768)):
    page.set_viewport_size(dict(width=w,height=h));page.wait_for_timeout(130)
    errors=page.evaluate('v=>pageChecks.runAll(v)',w in (320,480,568))
    print(lang,w,h,errors[:4] or 'PASS',flush=True)
    issues.extend(errors)
   page.close()
  br.close()
  assert not issues,(len(issues),issues[:8])
if __name__=='__main__':test()
