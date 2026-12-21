"""After build.py run CHROMIUM=/path/to/chromium python qa/dialogue.py."""
from raid_camera import HOOK, ROOT, fixture
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECK = r"""
window.dialogueCheck=()=>{
  const expect=(ok,why)=>{ if(!ok)throw Error(why) };
  const party=alive(), h=party[0];
  const text='Bogdan! Sprawdź najpierw, czy kamienna posadzka jest naprawdę bezpieczna. Potem otwieraj skrzynię!';
  for(const hero of party){ hero.bubble=null; speechShown.delete(hero); }
  expect(say(h,text,4,1.4),'no dialogue');
  const line=h.bubble;
  expect(Math.abs(line.until-fl.time-1.4)<.001,'AI timing changed');
  const started=speechFor(h);
  expect(started.end-started.start>=4,'long line too short');
  const t0=speechClock, sim=fl.time;
  ff=true;S.ffSpeed=6;
  for(let n=0;n<6;n++)frameBody(lastT+50);
  expect(Math.abs(speechClock-t0-.3)<.001 && fl.time-sim>1.7,'fast-forward clock');
  expect(speechFor(h)===started,'expired with simulation');
  paused=true;
  frameBody(lastT+800);
  expect(Math.abs(speechClock-t0-.3)<.001,'pause clock');
  paused=false;ff=false;
  lens.tick(80);
  const drawn=[], fill=ctx.fillText;
  ctx.fillText=function(s,x,y){
    drawn.push(s);
    expect(x>=0 && x+ctx.measureText(s).width<cw && y>=0 && y<ch,'clipped text');
    return fill.apply(this,arguments);
  };
  try{drawBubbles(cam.s)}finally{ctx.fillText=fill}
  expect(drawn.join(' ').includes(text),'lost words '+JSON.stringify(drawn));
  speechClock=started.end+.01;
  expect(speechFor(h)!==started,'stale dialogue');
  h.bubble={text:'Uwaga!',prio:2,at:fl.time,until:fl.time+1.4};
  const short=speechFor(h);
  expect(short.end-short.start>=2.64,'shout too short');
  h.bubble={text:'Ratuj się!',prio:4,at:fl.time,until:fl.time+1.4};
  expect(speechFor(h).line===h.bubble,'urgent interruption missing');
  return drawn;
};
"""
def run():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page=Path(work)/'index.html'
        page.write_text(fixture((ROOT/'index.html').read_text()).replace(HOOK,CHECK+HOOK))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
            p=browser.new_page(locale='pl-PL',viewport=dict(width=w,height=h),is_mobile=w<1000)
            p.goto(page.as_uri())
            p.evaluate('lens.begin();lens.tick(80,true)')
            p.wait_for_timeout(450)
            print(w,h,p.evaluate('dialogueCheck()'),flush=True)
            p.close()
        browser.close()

if __name__=='__main__':run()
