"""Wave prices, blocked shortcuts and undo on a disposable four-room dungeon."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = """
  window.breachCheck = {
    begin() {
      const dismiss=()=>{ for(let i=0;i<16 && modalOpen;i++)closeModal(); };
      dismiss(); userStarted=true; newRun(false); dismiss();
      for(const type of ['dig','demolish','tunnel']) run.unlocked.add(type);
      run.items.clear(); run.wave=6; run.essence=100;
      const map=run.layout={entrance:'1,0',heartKey:'1,2',cells:new Map(),edges:new Map()};
      for(const [x,y] of [[1,0],[1,1],[1,2],[2,0]]) map.cells.set(cellKey(x,y),newRoomSpec(x,y));
      map.entX=map.cells.get(map.entrance).x0;
      for(const [a,b] of [['1,0','1,1'],['1,1','1,2'],['1,0','2,0']]) makeEdge(map,a,b);
      const c=map.cells.get('2,0');
      map.breach={cell:'2,0',x:c.x1,y:c.y1+1,ox:0,oy:1,fresh:true,born:6};
      startBuild(true); dismiss(); setTrayOpen(true); resize(); updateHud();
    },
    sheet(wave,budget) {
      run.wave=wave; run.layout.breach.fresh=wave===6;
      fl.essence=budget; selected=null; updateTray();
      handleTap(fl.breach.x+.5,fl.breach.y+.5);
    },
    state:()=>[fl.essence,!!fl.breach,!!run.layout.breach,fl.stats.patched,undoStack.length,run.layout.cells.size],
    tap(type) {
      if(modalOpen)closeModal();
      selected=type==='beside'?'dig':type;
      const m=toolMarkers(selected).find(m=>type==='dig'?m.from==='2,0'&&m.tx===2&&m.ty===1:
        type==='beside'?m.from==='1,1'&&m.tx===2&&m.ty===1:
        type==='demolish'?m.room==='2,0':m.a==='2,0'&&m.b==='2,1');
      handleTap(m.x,m.y);
    },
    scout(summary) {
      run.nextFor=run.wave+(summary?1:0);
      openModal({type:'news',back:summary?{type:'wave'}:null});
    }
  };
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work) / 'index.html'
        pagefile.write_text(game.replace(HOOK, FIXTURE + HOOK), encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        for lang,unit in [('pl','Esencji'), ('en','Essence')]:
            errors = []
            page = browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
            page.on('pageerror',lambda e: errors.append(e.stack))
            page.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            page.goto(pagefile.as_uri())
            page.set_default_timeout(4000)
            js = page.evaluate
            js('breachCheck.begin()')
            page.locator('#banner').wait_for(state='hidden')
            patch = page.locator('#sheet-patch')
            undo = page.locator('#btn-undo')
            def state(*expected):
                actual = js('breachCheck.state()')
                assert actual == list(expected), (lang,actual,expected)
            for wave,price in enumerate([50,65,80,95,110,125],6):
                js(f'breachCheck.sheet({wave},{price-1})')
                assert js('[__yatd.BREACH_PATCH, __yatd.breachPatchCost()]') == [price,price]
                assert patch.is_disabled() and f'{price} {unit}' in patch.text_content()
                assert str(price-1) in patch.text_content()
                assert f'{price+15} {unit}' in page.locator('#card .note').text_content()
                assert not js('__yatd.patchBreach()')
                state(price-1,True,True,0,0,4)
                js('__yatd.closeModal()')
                js(f'breachCheck.sheet({wave},{price})')
                patch.tap()
                state(0,False,False,1,1,4)
                assert not js('__yatd.patchBreach()')
                undo.tap()
                state(price,True,True,0,0,4)
                assert js('__yatd.run.layout.breach.born') == 6
            js('breachCheck.sheet(9,150);__yatd.closeModal()')
            for summary,price in [('false',95),('true',110)]:
                js(f'breachCheck.scout({summary})')
                if page.locator('#scout-intel').is_visible():
                    page.locator('#scout-intel').tap()
                assert f'{price} {unit}' in page.locator('.scout-notes').text_content()
                js('__yatd.closeModal()')
            for tool in ['dig','demolish','tunnel']:
                if tool == 'tunnel':
                    # Dig into the same empty cell from an unaffected wall.
                    js("breachCheck.tap('beside')")
                    state(142,True,True,0,1,5)
                before = js('breachCheck.state()')
                js(f"breachCheck.tap('{tool}')")
                state(*before)
                reason = page.locator('#card .note').text_content()
                words = ('zasypiesz','filling') if tool=='demolish' else ('kopać','digging')
                assert words[lang=='en'] in reason, reason
                if tool == 'dig':
                    # Free digs cannot patch the breach or be wasted on a blocked attempt.
                    js("__yatd.run.freeDigs=1;breachCheck.tap('dig')")
                    state(*before)
                    assert js('__yatd.run.freeDigs') == 1
                    js('__yatd.run.freeDigs=0')
                patch.tap()
                paid = [before[0]-95,False,False,1,before[4]+1,before[5]]
                state(*paid)
                js(f"breachCheck.tap('{tool}')")
                assert js('breachCheck.state()')[4] == paid[4]+1
                undo.tap()
                state(*paid)
                undo.tap()
                state(*before)
                js(f"breachCheck.tap('{tool}')")
                state(*before)
                assert patch.is_visible()
                js('__yatd.closeModal()')
            js("breachCheck.sheet(9,65);breachCheck.tap('demolish')")
            for w,h in [(320,568),(568,320),(844,390),(390,844)]:
                page.set_viewport_size(dict(width=w,height=h))
                page.wait_for_timeout(120)
                assert page.locator('#card').evaluate(
                    'c=>c.scrollHeight<=c.clientHeight+1 && c.scrollWidth<=c.clientWidth+1'
                ), (lang,w,h)
                assert patch.is_disabled()
            # A fresh breach left open is the actual entrance, even if the player
            # has enough saved Essence to patch it once the raid has begun.
            js("breachCheck.begin();__yatd.startWave()")
            assert js('__yatd.fl.spawnAt') == 'breach'
            assert not js('__yatd.patchBreach()')
            state(100,True,True,0,0,4)
            assert not errors,errors
            page.close()
            print(lang,'breach pricing, scout, shortcuts, patch and undo OK',flush=True)
        browser.close()

if __name__ == '__main__':
    test()
