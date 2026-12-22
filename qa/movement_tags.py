"""After build.py, CHROMIUM=/path/to/chromium python qa/movement_tags.py [image directory].
All game state stays on the disposable file origin.
"""
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.orderCheck={
  data(){
    return Object.keys(MONSTERS).map(t=>[t,ITEMS[t].name,ITEMS[t].tag,tagRow(t).querySelectorAll('.yd-motion').length]);
  },
  book(){
    ydBook($('#card'));
    $('#section-2').click();
    return document.querySelectorAll('.yd-entry .yd-motion').length;
  },
  tech(t){ydTech($('#card'),t)},
  office(t){ydOffice($('#card'),{room:ydProjectHall(t).room,id:t})},
  start(){
    hideTip();ydPlay(false);
    while(modalKind)closeModal();
    setTrayOpen(true);pickTab('monster','goblin');resize();
  },
  tiles(t){
    hideTip();pickTab('monster',t);
    $('#tray').scrollLeft=0;$('#tray').scrollTop=0;
    return [...document.querySelectorAll('#tray .item:not([hidden])')].map(b=>b.id);
  },
  tip(t,tree=false){
    hideTip();
    showTip(t,$((tree?'#tech-':'#item-')+t), 'hover');
    const tip=$('#tip'),r=tip.getBoundingClientRect();
    const marks=tip.querySelectorAll('.tlb > span.yd-motion'),c=marks[0];
    const plain=c&&!c.children.length&&getComputedStyle(c,'::before').display==='none';
    return [c?.textContent,marks.length,tip.querySelector('.tg')?.textContent,plain,Math.floor(r.top),Math.ceil(r.bottom),tip.scrollWidth-tip.clientWidth];
  },
  add(){
    hideTip();
    for(const key of Object.keys(MONSTERS))run.unlocked.add(key);
    fl.essence=90;updateHud();updateTray();
  }
};
"""
def run(out=None):
    if out:
        out=Path(out)
        out.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        page=Path(work)/'index.html'
        source=(ROOT/'index.html').read_text()
        assert source.count(HOOK)==1
        page.write_text(source.replace(HOOK,INSPECT+HOOK))
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h in [('pl',390,844),('pl',844,390),('pl',320,568),('en',568,320),('en',1366,768)]:
            p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=True,locale=lang)
            errors=[]
            p.set_default_timeout(5000)
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.goto(page.as_uri())
            p.evaluate('document.fonts.ready')
            names=dict(guard='Posterunek' if lang=='pl' else 'Guard',patrol='Patrol',chase='Pościg' if lang=='pl' else 'Pursuit')
            data=p.evaluate('orderCheck.data()')
            assert len(data)==27
            patrol={'goblin','spider','zombie','rats','ghost','shade','bats','imp','siren','mourner','mara'}
            assert p.evaluate('orderCheck.book()')==0
            p.evaluate('orderCheck.office("goblin")')
            assert p.locator('.of-description strong').count() and not p.locator('.of-description .yd-motion').count()
            p.evaluate("orderCheck.tech('tracker')")
            assert p.locator('.tech-copy strong').count() and not p.locator('.tech-copy .yd-motion').count()
            assert p.evaluate("orderCheck.tip('tracker',true)")[0]==names['chase']
            p.evaluate("orderCheck.start()")
            assert p.evaluate("orderCheck.tiles('goblin')")==['item-goblin']
            assert p.locator('#item-tracker').is_hidden()
            p.evaluate('orderCheck.add()')
            chips=[]
            assert not p.locator('#tray .yd-motion').count()
            for t,name,tag,other in data:
                assert not other,t
                kind='patrol' if t in patrol else 'chase' if t in {'tracker','hound'} else 'guard'
                active=p.evaluate('t=>orderCheck.tiles(t)',t)
                assert 'item-'+t in active,(w,t,active)
                aria=p.locator('#item-'+t).get_attribute('aria-label')
                assert name in aria and tag in aria and names[kind] not in aria
                stats=p.evaluate('t=>orderCheck.tip(t)',t)
                assert stats[:4]==[names[kind],1,tag,True],(w,t,stats)
                chips.append((t,stats[4:]))
            bad=[row for row in chips if row[1][0]<-1 or row[1][1]>h+1 or row[1][2]>1]
            print(lang,w,h,'out of bounds:',bad,flush=True)
            assert not bad
            if lang=='pl' and w in (390,844):
                p.evaluate("orderCheck.tiles('goblin')")
                p.wait_for_timeout(600)
                for t,kind in [('goblin','patrol'),('ogre','guard'),('hound','chase')]:
                    if t=='hound':
                        p.locator('#item-skeleton').evaluate("e=>e.scrollIntoView({block:'nearest',inline:'start'})")
                        p.wait_for_timeout(200)
                    x=p.locator('#item-'+t)
                    x.dispatch_event('pointerdown',dict(pointerType='touch',button=0,buttons=1))
                    p.wait_for_timeout(630)
                    chip=p.locator('#tip .tlb > .yd-motion')
                    assert chip.is_visible() and chip.inner_text()==names[kind]
                    if out:p.screenshot(path=str(out/f'{t}-{lang}-{w}.png'))
                    x.dispatch_event('pointerup',dict(pointerType='touch',button=0,buttons=0))
                    assert p.locator('#tip').is_hidden()
            assert not errors,errors
            p.close()
        b.close()

if __name__=='__main__':run(*sys.argv[1:])
