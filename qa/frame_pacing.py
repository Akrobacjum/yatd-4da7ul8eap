"""Frame scheduler tests. Run after build.py with CHROMIUM set if needed.

The phone viewport and synthetic refresh ticks test logic and bitmap sizes.
JS timings are local measurements, not readings from physical phone hardware.
"""
import json
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
PROBE = r"""
window.framesQA = {
   status() {
     return {phase:fl.phase, kind:modalKind, paused, drawn:FP.drawn, skipped:FP.skipped,
       iv:FP.iv, clock:fl.time, raf:FP.raf, poll:!!FP.poll, parked:!!FP.parked, dpr:DPR,
       size:[cv.width, cv.height], gfx:GFX.lvl, hudSamples:GQ.hjs.length,
       loopErrors:PERF.errs.slice(), music:MUS.timer>0};
   },
   begin() {
     S.autoFF=1; S.volume=0;
     ydPlay(false);
     while (modalKind) closeModal();
     resize();
   },
   wave() {
     startWave();
     while (modalKind) closeModal();
     setTrayOpen(false); setPaused(false,true);
   },
   event(type) { window.dispatchEvent(new PointerEvent(type,{pointerType:'touch',buttons:1,clientX:21,clientY:120})); },
   hide(yes) {
     Object.defineProperty(document,'hidden',{value:yes,configurable:true});
     document.dispatchEvent(new Event('visibilitychange'));
   },
   pause() { setTrayOpen(true,true); },
   resume() { setTrayOpen(false,true); },
   sheet() { openModal({type:'news'}); },
   close() { closeModal(); },
   music() { S.music=.1;musicStart(); },
   gfx(mode) { setGfxMode(mode); },
   resolutionTest() {
     this.begin();
     setGfxMode('auto');
     this.wave(); trayTick(1); viewTick(1);
     let t = performance.now();
     const before=DPR;
     GQ.skip=0; GQ.last=t;
     for(let i=0;i<101;i++)gfxNote(t+=20,15,true,true);
     const queued=DPR;
     FP.due=0; lastT=t;
     frame(t+17);
     const after=DPR,level=GFX.lvl;
     setGfxMode('low');
     const calm=frameIv(t+18);
     fl.check={};
     const skill=frameIv(t+18);
     fl.check=null;
     // The frame rate each mode aims for, in a raid, in a skill check and while a finger moves the map.
     const pace={};
     for(const mode of ['auto30','auto60','low','high']){
       setGfxMode(mode);const row=[frameIv(t+18)];
       fl.check={};row.push(frameIv(t+18));fl.check=null;
       pointers.set(9,{});row.push(frameIv(t+18));pointers.delete(9);
       pace[mode]=row.map(x=>Math.round(1000/x));
     }
     // A steady 30 frames is good news for one automatic mode and bad news for the other.
     const steady={};
     for(const mode of ['auto30','auto60']){
       setGfxMode(mode);GQ.skip=0;GQ.last=t=1e6;
       for(let i=0;i<140;i++)gfxNote(t+=33.2,10,true,true);
       steady[mode]=[GQ.good>0,GQ.pending!=null];GQ.pending=null;
     }
     const alias=[gfxMode('auto'),gfxMode('full'),gfxMode('eco'),gfxMode('medium'),gfxMode('x')];
     return {before,queued,after,level,calm,skill,pace,steady,alias};
   },
   stepTest({hz, mode, fast}) {
     this.begin();
     setGfxMode(mode);
     this.wave();
     ff=fast;
     trayTick(1); viewTick(1);
     const t0 = performance.now(), before = FP.drawn, start=fl.time;
     const iv=['low','auto30'].includes(mode)?1000/30:1000/60;
     FP.runs=true;FP.due=t0+iv;FP.iv=iv;
     lastT=t0;
     const frames=[], dt=1000/hz;
     for(let i=1;i<=hz;i++) {
       const count=FP.drawn;
       frame(t0+dt*i);
       if(FP.drawn!==count)frames.push(i);
     }
     return {hz,mode,fast,intervals:[...new Set(frames.map((k,i)=>k-(frames[i-1]||0)))],
       count:FP.drawn-before,elapsed:+(fl.time-start).toFixed(3),
       expected:fast?S.ffSpeed:1,dpr:DPR,cache:GQ.hjs.length,
       sim:med(PERF.sim,.5),draw:med(PERF.drw,.5),errors:PERF.errs.slice()};
   }
};
"""
def page(browser, fixture, mobile=True):
    context = browser.new_context(locale='pl-PL', viewport={'width': 360, 'height': 780},
                                  device_scale_factor=3, has_touch=mobile, is_mobile=mobile)
    p = context.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(fixture.as_uri())
    assert p.evaluate('!!window.framesQA'), errors
    return context, p, errors


def lifecycle(browser, fixture, baseline=False):
    context, p, errors = page(browser, fixture)
    run = lambda command: p.evaluate('framesQA.' + command)
    def advanced(key, previous):
        for _ in range(60):
            if run('status()')[key] > previous[key]:
                return
            p.wait_for_timeout(25)
        raise AssertionError([key,previous,run('status()'),errors])
    run("event('pointerdown')")
    p.wait_for_timeout(460)
    title = run('status()')
    if not baseline:
        assert title['drawn'] == 0 and not title['poll'] and not title['raf'], title
    run('begin()')
    p.wait_for_timeout(500)
    initial = run('status()')
    p.wait_for_timeout(2050)
    idle = run('status()')
    p.wait_for_timeout(1150)
    settled = run('status()')
    assert idle['iv'] == 1000 and idle['drawn'] == settled['drawn'], [idle,settled]
    if not baseline:
        assert settled['skipped'] - idle['skipped'] <= 2, [idle,settled]
        assert settled['dpr'] == 1.65, settled
    run("event('pointerdown')")
    advanced('drawn', settled)
    run('sheet()')
    p.wait_for_timeout(350)
    sheet = run('status()')
    run("event('pointerup')")
    p.wait_for_timeout(500)
    rest = run('status()')
    if not baseline:
        assert rest['drawn'] == sheet['drawn'], [sheet,rest]
    run('close()')
    run('wave()')
    p.wait_for_timeout(600)
    playing = run('status()')
    assert playing['clock'] > 0 and not playing['paused'], playing
    run('pause()')
    paused = run('status()')
    p.wait_for_timeout(250)
    assert run('status()')['clock'] == paused['clock']
    run('resume()')
    advanced('clock', paused)
    run('music()')
    run('hide(true)')
    hidden = run('status()')
    p.wait_for_timeout(500)
    off = run('status()')
    if not baseline:
        assert hidden['clock'] == off['clock'] and hidden['drawn'] == off['drawn']
        assert off['paused'] and not off['raf'] and not off['poll'] and not off['music'], off
    run('hide(false)')
    p.wait_for_timeout(300)
    ready = run('status()')
    assert ready['paused'] and ready['clock'] == off['clock'], ready
    run('resume()')
    advanced('clock', off)
    run("gfx('ultra')")
    assert run('status()')['dpr'] == 2
    run("gfx('auto')")
    p.set_viewport_size({'width':780,'height':360})
    p.wait_for_timeout(300)
    rotated=run('status()')
    assert rotated['size'] == initial['size'][::-1], [initial,rotated]
    assert not errors and not rotated['loopErrors'], [errors,rotated]
    print(json.dumps(dict(titleDraws=title['drawn'], build=initial['size'],
                          idleSkips=settled['skipped']-idle['skipped'],
                          sheetDraws=rest['drawn']-sheet['drawn'],
                          hiddenDraws=off['drawn']-hidden['drawn'],
                          hudSamples=rotated['hudSamples'])), flush=True)
    context.close()


def pacing(browser, fixture, baseline):
    if not baseline:
        for mobile in [True,False]:
            context, p, errors = page(browser, fixture, mobile)
            levels = p.evaluate('framesQA.resolutionTest()')
            assert levels['before'] == levels['queued'] == (1.65 if mobile else 2), levels
            assert levels['level'] == 1 and levels['after'] == levels['before'], levels
            assert levels['calm'] > 30 and levels['skill'] < 17 and not errors, [levels,errors]
            assert levels['pace'] == dict(auto30=[30,60,30],auto60=[60,60,60],low=[30,60,60],high=[60,60,60]), levels
            assert levels['steady'] == dict(auto30=[True,False],auto60=[False,True]), levels
            assert levels['alias'][0] in ('auto30','auto60') and levels['alias'][1:] == ['ultra','low','medium',''], levels
            context.close()
    for hz,mode,fast in [(60,'auto',False),(90,'ultra',False),(120,'ultra',False),
                         (120,'low',False),(120,'low',True),(120,'auto30',False)]:
        context, p, errors = page(browser,fixture)
        result = p.evaluate('o=>framesQA.stepTest(o)', dict(hz=hz,mode=mode,fast=fast))
        print(json.dumps(result), flush=True)
        if not baseline:
            assert result['count'] == (30 if mode in ('low','auto30') else 60), result
            assert abs(result['elapsed'] - result['expected']) < .005, result
            assert result['cache'] == 0 and not result['errors'] and not errors, [result,errors]
            assert result['dpr'] == {'auto':1.65,'auto30':1.65,'ultra':2,'low':.75}[mode]
        context.close()


with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    fixture = Path(work) / 'frames.html'
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    for filename in [os.environ.get('YATD_BEFORE'), ROOT / 'index.html']:
        if not filename:
            continue
        source = Path(filename).read_text(encoding='utf8')
        assert source.count(HOOK) == 1
        fixture.write_text(source.replace(HOOK, PROBE + HOOK), encoding='utf8')
        baseline = isinstance(filename,str)
        print('Baseline' if baseline else 'Current build', flush=True)
        lifecycle(b, fixture, baseline)
        pacing(b, fixture, baseline)
    b.close()
