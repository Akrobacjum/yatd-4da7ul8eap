"""Both HTML targets, isolated browser profiles and one in-memory /sync/v1.

Run after build.py --web and build.py --android. Pass the sync repository path
to run the service's own worker on temporary SQLite instead of the mock.
No request goes to production.
This tests the Android game's HTML in mobile Chromium, not the native APK shell.
"""
import os
import sys
from playwright.sync_api import sync_playwright
from cloud import Cloud, TAG, NICK, ROOT
from auto_cloud import BUILDS
from friends_cloud import Real

HOOK = '  // An example dungeon sits behind'
QA = r"""
window.syncQA = (() => {
  const shut = () => {for (let i=0;i<30 && modalKind;i++) closeModal()};
  const flush = async () => {await ydCloudWork;clearTimeout(ydCloudTimer)};
  const state = () => {
    const b=ydDailyBook(), d=ydDayKey(), row=b.days[d], save=loadSave(true);
    return {day:d,streak:ydDailyStreak(b),done:b.done,used:!!row,
      end:row?.end||'',held:row?.held||0,total:row?.total||0,
      active:save?.run.id||'',scored:!!save?.run.daily.scored,
      coins:ydReadProfile().coins,link:ydCloudLink()};
  };
  return {
    state, android:!!window.YD.androidReports,
    ready:async()=>{await ydCardCollectionReady;await flush();ydLaunched=true;shut()},
    register:async nick=>{
      ydUpdateIdentity({nick});
      const data=ydCloudSnapshot();
      const reply=await ydCloudSend({action:'create',op:ydCloudOp(),nick,preferredSuffix:'#0042',data});
      ydCloudStore(ydCloudMeta(reply));
    },
    load:async tag=>{
      await flush();const {r}=await ydReadCloudPreview(tag);
      await ydApplySnapshot(r.data,ydCloudMeta(r));return state();
    },
    start:()=>{shut();ydDailyStart();shut();return state()},
    raid:()=>{
      startWave();for(let i=0;i<30;i++)step(.05);paused=true;
      if(!ydSaveRaid())throw Error('Missing raid checkpoint');
      return fl.time;
    },
    resume:()=>{
      userStarted=true;
      if(!resumeRun(true)||fl.phase!=='raid'||!paused)throw Error('Missing restored raid');
      return fl.time;
    },
    finish:(n,show=false)=>{
      run.wave=n+1;run.total=n*200;
      run.waves=Array.from({length:n},(_,i)=>({wave:i+1,score:200,essence:260,time:80,heroes:[],items:{},stats:{}}));
      endRun('test','end',show);return state();
    },
    send:async()=>{await flush();await ydCloudSync();await flush();return state()},
    online:async()=>{window.dispatchEvent(new Event('online'));await flush();return state()},
    dialog:()=>ydOpenCloud(document.querySelector('#card')),
    next:()=>{localStorage.setItem('test-day',String(+localStorage.getItem('test-day')+1));return state()},
    pane:()=>ydDailyPane(document.querySelector('#card')),
    click:id=>{document.getElementById(id).click();return state()}
  };
})();
"""

def target(browser, cloud, name):
    mobile = name == 'android'
    path = ROOT / (name + '.html')
    html = path.read_text(encoding='utf8')
    assert html.count(HOOK) == 1
    html = html.replace(HOOK, QA + HOOK)
    home = BUILDS[name]
    ctx = browser.new_context(is_mobile=mobile, has_touch=mobile, service_workers='block',
        viewport={'width':390,'height':844} if mobile else {'width':1280,'height':720})
    def handle(route):
        req = route.request
        if req.url == home:
            return route.fulfill(body=html,content_type='text/html; charset=utf-8')
        if req.url.endswith('/sync/v1') and req.method == 'POST':
            if cloud.offline:
                return route.abort('internetdisconnected')
            if isinstance(cloud,Real):
                return cloud.serve(route,name)
            return cloud.handle(route,name)
        route.fulfill(status=204)
    ctx.route('**/*',handle)
    page = ctx.new_page()
    page.on('pageerror',lambda e:cloud.errors.append(e.stack))
    page.add_init_script("""{
      const now = Date.now, offset = Date.parse('2026-04-15T12:00:00Z') - now();
      Date.now = () => now()+offset+86400000*Number(localStorage.getItem('test-day'));
    }""")
    page.set_default_timeout(12000)
    page.goto(home)
    assert page.evaluate('syncQA.android') == mobile
    page.evaluate('syncQA.ready()')
    return page

def check(s, **values):
    assert values.items() <= s.items(), (values,s)

def direction(browser, first, second, cloud):
    def uploads():
        return sum(action in ('create','save') for _,action in cloud.calls)
    a,b=target(browser,cloud,first),target(browser,cloud,second)
    a.evaluate('nick=>syncQA.register(nick)',NICK)
    start=a.evaluate('syncQA.start()')
    check(start,used=True,scored=True)
    elapsed=a.evaluate('syncQA.raid()')
    a.evaluate('syncQA.send()')
    check(b.evaluate('tag=>syncQA.load(tag)',TAG),active=start['active'],scored=True)
    assert b.evaluate('syncQA.resume()')==elapsed
    cloud.offline=True
    a.evaluate('syncQA.finish(4)')
    pending=a.evaluate('syncQA.send()')
    assert pending['link']['dirty'] and uploads()==2
    a.reload()
    a.evaluate('syncQA.ready()')
    check(a.evaluate('syncQA.state()'),held=4,total=800,streak=1,used=True,active='')
    cloud.offline=False
    synced=a.evaluate('syncQA.online()')
    assert not synced['link'].get('dirty') and uploads()==3
    # Inspect the older phone/browser and cancel a forced upload. Neither side may change.
    before=b.evaluate('syncQA.send()')
    assert before['link']['newer']==3
    b.evaluate('syncQA.dialog()')
    b.evaluate("syncQA.click('yc-push')")
    b.locator('#yc-accept').wait_for(state='attached')
    b.evaluate("syncQA.click('yc-back')")
    b.evaluate("syncQA.click('yc-close')")
    b.locator('#yd-cloud-window').wait_for(state='detached')
    assert b.evaluate('syncQA.state()')==before and uploads()==3
    expected=dict(held=4,total=800,done=1,streak=1,used=True,end='end',active='',coins=synced['coins'])
    check(b.evaluate('tag=>syncQA.load(tag)',TAG),**expected)
    check(b.evaluate('syncQA.start()'),scored=False)
    check(b.evaluate('syncQA.finish(8)'),**expected)
    b.evaluate('syncQA.send()')
    check(a.evaluate('tag=>syncQA.load(tag)',TAG),**expected)
    # Restoring a backup to the cloud must not let a third client play the scored run again.
    b.evaluate('syncQA.dialog()')
    for ident in ('yc-history','yc-restore-2','yc-accept'):
        b.locator('#'+ident).wait_for(state='attached')
        if ident=='yc-accept':
            with b.expect_navigation():
                b.evaluate("syncQA.click('yc-accept')")
        else:
            b.evaluate('id=>syncQA.click(id)',ident)
    b.evaluate('syncQA.ready()')
    c=target(browser,cloud,first)
    check(c.evaluate('tag=>syncQA.load(tag)',TAG),held=4,total=800,used=True,streak=1,active='')
    # Midnight on a practice results screen and on an open challenge pane.
    c.evaluate('syncQA.start()')
    c.evaluate('syncQA.finish(1,true)')
    check(c.evaluate('syncQA.next()'),used=False,streak=1)
    check(c.evaluate("syncQA.click('end-again')"),used=False,scored=False)
    c.evaluate('syncQA.finish(1)')
    check(c.evaluate('syncQA.start()'),used=True,scored=True)
    check(c.evaluate('syncQA.finish(2)'),streak=2,done=2,held=2)
    c.evaluate('syncQA.pane()')
    c.evaluate('syncQA.next()')
    check(c.evaluate("syncQA.click('dy-go')"),used=False,active='',streak=2)
    check(c.evaluate('syncQA.next()'),streak=0)
    for p in (a,b,c):
        p.context.close()
    assert not cloud.errors,cloud.errors
    if isinstance(cloud,Real):
        assert not cloud.rejections,cloud.rejections
    print(type(cloud).__name__,first,'to',second,'PASS: mid-raid resume, offline finish, restart, reconnect, conflict, practice, backup, UTC rollover')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for first,second in [('web','android'),('android','web')]:
            cloud=Real() if len(sys.argv)>1 else Cloud()
            try:
                direction(browser,first,second,cloud)
            finally:
                if isinstance(cloud,Real):
                    cloud.worker.stdin.close()
                    assert cloud.worker.wait(timeout=10)==0
        browser.close()
