"""Real settlements and navigation. Only raid duration and purse are controlled."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload

ROOT = Path(__file__).resolve().parents[1]
MARK = '  // An example dungeon sits behind'
TEST = """
  const savedPush = pushLog, savedOpen = openModal;
  const screens=[], finalLogs=[];
  pushLog = function(doc){
    if (!doc) finalLogs.push([run.id,runStatus(),run.defeatCause||null]);
    return savedPush(doc);
  };
  openModal = function(m){screens.push(m.type);return savedOpen(m)};
  function dismissAll(){for(let i=0;i<20&&modalKind;i++)closeModal()}
  window.flow = {
    begin(demo=false) {
      dismissAll();userStarted=true;
      Object.assign(window.YD,{demo,mode:'auto'});
      newRun(false);dismissAll();screens.length=finalLogs.length=0;
    },
    raid() {
      dismissAll();fl.essence=5000;startWave();
      for(let i=0;i<45&&!fl.heroes.length;i++)step(.05);
      screens.length=0;
    },
    held(n){
      while(run.wave<=n){
        this.raid();finishWave();
        if(run.wave===n)break;
        if(modalKind!=='wave'||!$('#wave-next'))throw Error('Missing intermission '+run.wave);
        $('#wave-next').click();
      }
    },
    lose(kind) {
      this.raid();
      if(kind==='theft'){const h=fl.heroes[0];takeCrystal([h]);heroExit(h)}
      else {fl.essence=0;fl.fed=fl.score=fl.stats.essHeart=hungerNeed(run.wave)-.25}
      finishWave();
    },
    resume(){dismissAll();userStarted=true;screens.length=0;return resumeRun()},
    state(){
      const rec=loadRecords(),r=ydReadProfile();
      return {id:run.id,modal:modalKind,queued:modalQueue.length,phase:fl.phase,
        screens,finalLogs,wave:run.wave,status:runStatus(),result:run.result,over:!!run.over,
        checkpoint:loadSave()?.stage||null,outcome:$('#card').dataset.outcome,
        paid:run.ydCoins,pending:ydReportRewards().amount,coins:r.coins,wins:r.wins,rec,free:run.freePicks||0,owed:run.pendingUpgrades.length,
        waves:run.waves.length,partial:!!run.waves.at(-1)?.partial,web:WEB,paused};
    },
    async report(){
      await run.lastLog;
      const db=await reportDB();
      return new Promise((ok,fail)=>{
        const req=db.transaction('reports').objectStore('reports').get(run.id);
        req.onsuccess=()=>{const {run:r,waves}=req.result;ok([r.status,r.defeatCause,waves.length])};
        req.onerror=()=>fail(req.error);
      });
    }
  };
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(MARK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path = Path(work) / 'end.html'
        path.write_text(game.replace(MARK, TEST + MARK), encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        errors = []
        p = b.new_page(viewport=dict(width=390, height=844), locale='pl', is_mobile=True, has_touch=True)
        p.set_default_timeout(5000)
        p.on('pageerror', lambda e: errors.append(e.stack or str(e)))
        p.route('https://**', lambda route: route.abort())
        p.add_init_script("""window.YATD_WEB=true;localStorage.setItem('yatd-lang','pl');
            Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined""")
        p.goto(path.as_uri())
        js = p.evaluate
        click = lambda sel: p.locator(sel).click()
        state = lambda: js('flow.state()')

        def ending(outcome, status, waves, cause=None):
            s = state()
            assert s['web'] and s['modal'] == 'end' and not s['queued'] and s['outcome'] == outcome, s
            assert p.locator('#card.rf-root .rf-art').count() == 1
            assert not p.locator('#wave-next,#survey-skip,#vic-end,.yd-defeat').count()
            assert s['over'] and s['phase'] == 'over' and s['checkpoint'] is None, s
            assert s['finalLogs'] == [[s['id'], status, cause]], s
            assert js('flow.report()') == [status, cause, waves], s
            assert not p.locator('#vic-continue').count()

        for exit_mode in ('office', 'again', 'theft', 'hunger'):
            js('flow.begin()')
            before = state()
            js('flow.held(10)')
            win = state()
            assert win['screens'] == ['end'] and win['outcome'] == 'win' and not win['finalLogs'], win
            assert win['wins'] == before['wins'] + 1 and win['checkpoint'] == 'summary', win
            assert win['rec']['wins'] == before['rec']['wins'] + 1, win
            assert win['rec']['runs'] == before['rec']['runs'] + 1, win
            assert js('flow.report()') == ['win', None, 10]
            assert win['pending'] >= 43 and win['paid'] == win['coins'] - before['coins'], win
            assert p.locator('.rf-coins b').inner_text() == '+' + str(win['paid'])
            assert str(win['pending']) in p.locator('.rf-coins .yd-unclaimed').inner_text()
            if exit_mode == 'theft':
                p.reload()
                assert js('flow.resume()')
                s = state()
                assert s['screens'] == ['end'] and s['rec'] == win['rec'] and s['coins'] == win['coins'], s
            click('#end-details')
            assert p.locator('#vic-continue').count() == 1
            assert p.locator('.rf-unclaimed .rf-line').count() >= 4
            assert state()['pending'] == win['pending'] and state()['coins'] == win['coins']
            p.keyboard.press('Escape')
            assert state()['screens'] == ['end'] and p.locator('#end-details').count()
            if exit_mode == 'office':
                p.keyboard.press('Escape')
                s = state()
                assert s['modal'] == 'start' and s['screens'] == ['end', 'start'], s
                assert not s['checkpoint'] and s['rec'] == win['rec'] and s['coins'] == win['coins'], s
                assert s['finalLogs'] == [[win['id'], 'win', None]], s
                assert s['pending'] == win['pending'], s
            elif exit_mode == 'again':
                click('#end-again')
                s = state()
                assert s['id'] != win['id'] and s['wave'] == 1 and s['phase'] == 'build', s
                assert s['finalLogs'] == [[win['id'], 'win', None]] and s['screens'].count('end') == 1, s
                assert s['coins'] == win['coins'] and s['pending'] == win['pending'], s
            else:
                click('#vic-continue')
                if state()['modal'] == 'news':
                    click('#news-close')
                # The endless part opens with a choice of a law, then comes the shop.
                assert state()['modal'] == 'law', state()
                click('[data-law] >> nth=0')
                s = state()
                assert s['wave'] == 11 and s['modal'] == 'shop' and not s['finalLogs'], s
                assert s['free'] >= win['free'] + win['owed'] and s['checkpoint'] == 'build', s
                assert s['coins'] == win['coins'] and s['pending'] == win['pending'], s
                last = 20 if exit_mode == 'theft' else 11
                if last > 11:
                    js('flow.held(19)')
                    click('#wave-next')
                js('kind=>flow.lose(kind)', exit_mode)
                ending(exit_mode, 'win', last, exit_mode)
                s = state()
                assert s['screens'] == ['end'] and s['wins'] == win['wins'], s
                assert s['rec']['runs'] == win['rec']['runs'] and s['rec']['wins'] == win['rec']['wins'], s
                assert s['rec']['wave'] >= last - 1 and s['coins'] >= win['coins'], s
                assert 'Wygrana zostaje' in p.locator('.rf-reason').inner_text()
            print('PASS campaign +', exit_mode, flush=True)

        js('flow.begin();flow.raid()')
        click('#btn-settings')
        assert state()['paused'] and state()['modal'] == 'menu'
        p.get_by_text('Zakończ run', exact=True).click()
        click('#card [data-sure]')
        ending('quit', 'quit', 1)
        assert state()['partial']
        js('flow.begin();flow.held(1)')
        click('#wave-details')
        click('#wave-retire')
        click('#wave-retire')
        ending('quit', 'quit', 1)
        assert not state()['partial']
        js('flow.begin(true);flow.held(5)')
        ending('demo', 'demo', 5)
        assert state()['screens'] == ['end']
        assert not errors, errors
        print('PASS quit from pause, retire between waves, demo and local reports')
        b.close()


if __name__ == '__main__':
    test()
