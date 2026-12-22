"""Destructive reset exercised only in isolated Chromium profiles.
Build with python build.py, python build.py --demo and python build.py --web.
The public test URL is fulfilled locally. No report can leave the browser.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
LOCAL='https://dungeon.test/'
SITE='https://akrobacjum.github.io/yatd-4da7ul8eap/'
FIXTURE=r"""
  const alternate=ydDemo?'yatd-preview-v3':'yatd-demo-v3';
  const keep=[ydOfficeKey(!ydDemo),alternate,alternate+'-raid-v1',
    'yatd-office-tour-v1'+(ydDemo?'':'-demo'),'other-app','yatd-lang','yatd-gfx','yatd-title-volume',
    'yatd-loadout-full','yatd-loadout-demo','yatd-noask-ess','yatd-share-test-1',ydDemo?'yatd-notice-v1':'yatd-notice-v1-demo',
    'yatd12-settings','yatd12-ui'];
  const wipe=[ydOfficeKey(ydDemo),ydTourKey,ydNoticeKey,SAVE_KEY,YD_RAID_KEY,'yatd15-records','yatd15-best',
    'yatd-medals-v1',POPS_KEY,ONB_KEY,COACH_KEY];
  (ydDemo?keep:wipe).push('yatd-origins-v1');
  async function otherReports(seed=false){
    const db=await new Promise((ok,fail)=>{
      const req=indexedDB.open('yatd-reports-'+(ydDemo?'full':'demo'),1);
      req.onupgradeneeded=()=>req.result.createObjectStore('reports',{keyPath:'run.runId'}).createIndex('at','run.at');
      req.onerror=()=>fail(req.error);req.onsuccess=()=>ok(req.result);
    });
    try {
      return await new Promise((ok,fail)=>{
        const tx=db.transaction('reports',seed?'readwrite':'readonly'),store=tx.objectStore('reports');
        if(seed)store.put({run:{runId:'alternate',at:10}});
        const item=store.get('alternate');
        tx.oncomplete=()=>ok(item.result?.run.runId);tx.onabort=()=>fail(tx.error);
      });
    } finally {db.close()}
  }
  window.resetSeed=async()=>{
    await ydCardCollectionReady;
    const p=ydReadProfile();
    Object.assign(p,{identity:{nick:'Tester',avatar:7,frame:2},xp:67000,coins:237,earnedRubies:8,runs:15,waves:42,wins:3,bestWave:12,kills:90,fled:11,
      career:{c_goblin:3},claimed:['first'],collectionImported:false,receipts:[{id:'sample',wave:4,total:18}]});
    p.owned.push('web');p.halls.push('kitchen');
    ydRotateBoards(p);p.daily.slots[0].progress=1;
    p.pending.push({kind:'daily',day:p.daily.day-1,id:'hunt'});
    ydSaveProfile(p,ydDemo);
    await reportWrite({format:'yatd-run',run:{runId:'training',at:100,cards:['cooldown'],fused:['cooldown'],runes:{fire:3}},waves:[],long:[]});
    await otherReports(true);
    for(const k of keep)localStorage.setItem(k,'other');
    // Simulate a returning player who hasn't seen this version's notice yet.
    localStorage.removeItem(ydNoticeKey);
    const data={'yatd-origins-v1':{bestWave:99,wins:18},'yatd-medals-v1':['defense'],
      'yatd15-records':{wave:12,best:9000,wins:3,runs:15},'yatd15-best':9000,
      'yatd12-ui':{calmTitle:true,noFull:true},'yatd12-settings':{music:0,volume:.22},
      'yatd-loadout-full':{mode:'classic'},'yatd-loadout-demo':{mode:'classic'},
      [ydOfficeKey(!ydDemo)]:{coins:977},[POPS_KEY]:{one:true},[ONB_KEY]:5,[COACH_KEY]:1};
    for(const [k,v] of Object.entries(data))localStorage.setItem(k,JSON.stringify(v));
    localStorage.setItem(ydTourKey,'done');localStorage.setItem('yatd-gfx','eco');
    localStorage.setItem('yatd-title-volume','0.37');localStorage.setItem('yatd-lang',LANG);
    localStorage.setItem('yatd-noask-ess','1');localStorage.setItem('yatd-share-test-1','off');
  };
  window.resetState=async()=>{
    await ydCardCollectionReady;
    const data=keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
    const db=await reportDB();
    const count=await new Promise((ok,fail)=>{
      const req=db.transaction('reports').objectStore('reports').count();
      req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
    });
    const p=ydReadProfile();
    return {keep:data(keep),wipe:data(wipe),count,alternate:await otherReports(),
      starter:p.xp===0&&!p.identity.nick&&!p.identity.avatar&&!p.identity.frame&&p.coins===0&&p.earnedRubies===0&&!p.bestWave&&!p.wins&&!p.waves&&!p.runs&&!p.kills&&
        !p.fled&&!p.claimed.length&&!p.receipts.length&&!p.pending.length&&!Object.keys(p.career).length&&
        !p.halls.includes('kitchen')&&p.owned.length===YD_KIT.length&&!loadRecords().runs&&!loadBest(),
      album:ydCardCollection(),saved:!!loadSave(),visitor:ydNewVisitor};
  };
"""

def check():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for name,lang,w,h,live in [('web','pl',390,844,False),('demo','en',568,320,False),('index','en',844,390,True)]:
            html=(ROOT/(name+'.html')).read_text(encoding='utf8')
            assert html.count(HOOK)==1
            html=html.replace(HOOK,FIXTURE+HOOK)
            errors=[]
            context=browser.new_context(locale=lang,viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,service_workers='block')
            p=context.new_page()
            p.set_default_timeout(10000)
            p.on('pageerror',lambda e: errors.append(e.stack))
            def intercept(route):
                url=route.request.url
                if url==SITE:return route.fulfill(body=html,content_type='text/html;charset=utf-8')
                if url==LOCAL:return route.fulfill(body=html,content_type='text/html;charset=utf-8')
                if url.startswith((SITE,LOCAL)) and url.endswith(('.webmanifest','.png')):return route.fulfill(status=204)
                errors.append(url);route.abort()
            p.route('https://**',intercept)
            # The game reloads itself after a reset, and Chromium sometimes drops
            # the latest localStorage writes of a large file:// page then.
            p.goto(SITE if name=='web' else LOCAL)
            p.evaluate('resetSeed()')
            p.reload()
            def tap(selector):p.locator('#'+selector).tap()
            def state():return p.evaluate('resetState()')
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            for sel in ['yd-news-go','of-study','yd-setup','yd-begin']:tap(sel)
            p.evaluate('''()=>{const t=__yatd;t.startWave();t.step(.05);window.yatdSuspend()}''')
            if live:
                tap('btn-settings')
                p.get_by_text('Settings',exact=True).tap()
            else:
                p.reload();tap('yd-start');tap('yd-settings')
            tap('yd-opt-data')
            before=state()
            assert before['saved'] and all(before['wipe'].values()),before['wipe'].keys()
            assert before['count']==1 and before['alternate']=='alternate' and before['album']['runes']['fire']==3
            for action in ['cancel','back','esc']:
                tap('yd-reset-save')
                p.locator('#yd-reset-confirm').wait_for()
                if action=='cancel':tap('yd-reset-cancel')
                elif action=='back':assert p.evaluate('window.yatdBack()')
                else:p.keyboard.press('Escape')
                p.locator('#yd-reset-save').wait_for()
                p.locator('#yd-reset-confirm').wait_for(state='detached')
                assert state()==before,action
            sibling=None
            if name=='web':
                # Fail part-way through the delete loop. The IDB transaction must
                # abort, and the already removed localStorage entries must return.
                tap('yd-reset-save')
                p.evaluate('''()=>{
                  const remove=Storage.prototype.removeItem;
                  Storage.prototype.removeItem=function(key){
                    if(key==='yatd15-records')throw Error('Storage disabled');
                    return remove.call(this,key);
                  };
                  window.restoreStorage=()=>{Storage.prototype.removeItem=remove};
                }''')
                tap('yd-reset-confirm')
                p.locator('#yd-reset-window [role=alert]').wait_for()
                p.evaluate('restoreStorage()')
                assert state()==before,'incomplete rollback'
                tap('yd-reset-cancel')
                p.locator('#yd-reset-confirm').wait_for(state='detached')
                # A second tab holding this very raid must skip its pagehide save.
                sibling=p.context.new_page()
                sibling.set_default_timeout(10000)
                sibling.on('pageerror',lambda e: errors.append(e.stack))
                sibling.route('https://**',intercept)
                sibling.goto(SITE)
                for sel in ('yd-start','of-study','start-continue'):sibling.tap('#'+sel)
                assert sibling.evaluate("__yatd.fl.phase==='raid'")
                p.bring_to_front()
            tap('yd-reset-save');tap('yd-reset-confirm')
            p.locator('#yd-start').wait_for()
            if sibling:
                sibling.locator('#yd-start').wait_for()
                assert not sibling.evaluate('resetState()')['saved']
                sibling.close()
            for _ in range(2):
                after=state()
                assert after['keep']==before['keep'] and after['alternate']=='alternate'
                assert not after['saved'] and after['starter'] and after['visitor']
                assert not after['count'] and after['album']=={'cards':[],'fused':[],'runes':{}}
                assert not any(v is not None for v in after['wipe'].values()),after['wipe']
                p.reload()
            # The wiped device counts as new and would start in the dungeon.
            p.evaluate("for(const k of ['','-demo'])localStorage.setItem('yatd-office-tour-v1'+k,'office')")
            p.reload();tap('yd-start')
            p.locator('#yd-welcome-nick').wait_for()
            assert p.input_value('#yd-welcome-nick')==''
            local_welcome(p, tap=True)
            p.locator('#yd-skip-intro').wait_for()
            assert not p.locator('#yd-welcome-go').count()
            tap('yd-skip-intro');tap('of-study')
            assert not p.locator('#start-continue').is_enabled()
            assert not errors,errors
            print('PASS',name,lang,'raid' if live else 'office','cancel, Back, Esc, reset, records, report reimport, preferences and profile isolation',flush=True)
            context.close()
        browser.close()

if __name__=='__main__':check()
