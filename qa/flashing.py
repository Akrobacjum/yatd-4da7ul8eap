"""Nothing on the page may flash, at any graphics level.

An endless animation shortened to a few milliseconds flips on every frame, which
is dangerous for people with photosensitive epilepsy. Every state that starts an
endless animation is forced on here, and the running animations are measured.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
FORCE="""()=>{
  const on=(q,c)=>document.querySelectorAll(q).forEach(e=>e.classList.add(...c.split(' ')));
  on('#h-score','afford');on('#btn-action','ready');on('.tray>.item','suggest');on('#subs .yd-key','gift');on('#tabs .tab','tut-hl');
  const box=document.createElement('div');box.id='qa-states';
  box.innerHTML='<div class="hungerrow waiting fed"><span class="heart">x</span><span class="hbar"><i style="width:50%"></i><em></em></span></div><div class="hungerrow waiting"><span class="heart">x</span><span class="hbar"><i style="width:50%"></i><em></em></span></div><div class="pips"><i class="cur"></i></div>';
  document.querySelector('#app').append(box);
  document.querySelector('#overlay').append(box.cloneNode(true));
}"""
LOOK="""()=>document.getAnimations({subtree:true}).map(a=>{
  const t=a.effect.getComputedTiming(),e=a.effect.target;
  return {name:a.animationName||a.transitionProperty||'js',on:(e?.id||e?.className||'')+(a.effect.pseudoElement||''),
    period:t.duration,endless:t.iterations===Infinity||t.iterations>3};
}).filter(x=>x.endless)"""
# Three flashes a second is the usual safe limit; a pulse has one bright phase in each period.
SLOWEST_FLASH=400
def test():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h in ((390,844),(1366,768)):
            p=b.new_page(viewport=dict(width=w,height=h))
            errors=[];p.on('pageerror',lambda e:errors.append(e.stack))
            p.goto((ROOT/'index.html').as_uri());p.locator('#yd-start').click();local_welcome(p)
            if p.locator('#yd-skip-intro').count():p.locator('#yd-skip-intro').click()
            p.locator('#of-study').click();p.locator('#yd-setup').click();p.locator('#yd-begin').click()
            p.wait_for_selector('#h-score')
            seen={}
            for tab in ('traps','deck'):
                p.locator('#tab-'+tab).click()
                p.evaluate(FORCE)
                for level in ('ultra','high','medium','low'):
                    p.evaluate("l=>{document.documentElement.dataset.gfx=l}",level)
                    p.wait_for_timeout(120)
                    rows=p.evaluate(LOOK)
                    assert not [r for r in rows if r['period']<SLOWEST_FLASH],(w,tab,level,rows)
                    seen.setdefault(level,set()).update(r['name'] for r in rows)
                    if level=='low':
                        # The number of Essence stays put, and what appears for a moment still gets its time.
                        colours={p.evaluate("getComputedStyle(document.querySelector('#h-score')).color") for _ in range(12)}
                        assert len(colours)==1,colours
                        life=p.evaluate("""()=>{const f=document.createElement('span');f.className='floater';f.textContent='+1';
                            document.querySelector('#h-mid').append(f);const d=parseFloat(getComputedStyle(f).animationDuration);f.remove();return d}""")
                        assert life>=.5,life
                p.evaluate("document.querySelectorAll('#qa-states').forEach(e=>e.remove())")
            # The states really were on, or the check above would prove nothing.
            assert {'afford','ember','tutpulse','beat','curpip','satwait'}<=seen['ultra'],seen
            assert not seen['low'],seen['low']
            assert not errors,errors
            print(w,'flashing PASS',{k:len(v) for k,v in seen.items()},flush=True)
            p.close()
        b.close()
if __name__=='__main__':test()
