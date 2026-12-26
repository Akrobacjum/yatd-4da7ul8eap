"""First visit, interactive tour, skip, replay, and existing progress."""
from pathlib import Path
import json, os, tempfile
from playwright.sync_api import sync_playwright
import local_play
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
TARGETS=['of-den','of-item-goblin','yd-back','of-research','yd-back','yd-back','yd-contracts','yd-back','of-study']
GEOMETRY="""id=>{
 const box=s=>document.querySelector(s).getBoundingClientRect();
 const r=box('#'+id), d=box('.yd-tour-note'), b=box('#yd-skip-intro');
 const overlap=r.x<d.right&&r.right>d.x&&r.y<d.bottom&&r.bottom>d.y;
 const fits=d.left>=0&&d.right<=innerWidth+1&&d.top>=0&&d.bottom<=innerHeight+1;
 const visible=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.id==='yd-skip-intro';
 const [head,copy,buttons]=[...document.querySelector('.yd-tour-note').children].map(e=>e.getBoundingClientRect());
 const readable=copy.top>=head.bottom && copy.bottom<=buttons.top;
 return [!overlap,fits,visible,readable,r.width>0,r.height>0];
}"""
def returning_player(browser,path):
    """An older save, with a run to continue, gets the tour once and stays whole."""
    local_play.DUNGEON_FIRST=True
    snapshot="()=>JSON.stringify(['yatd-preview-v3','yatd15-records','yatd-onb'].map(k=>localStorage.getItem(k)))"
    office="()=>{const o=JSON.parse(localStorage.getItem('yatd-office-v1'));return [o.coins,o.owned]}"
    for lang,w,h in [('pl-PL',390,844),('en-US',568,320),('pl-PL',1280,768)]:
        for way in ('all','skip','dungeon'):
            errors=[]
            page=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<960)
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.set_default_timeout(6000)
            page.goto(path.as_uri());page.wait_for_selector('#yd-start:enabled')
            page.evaluate("""()=>{
                const y=window.__yatd;
                localStorage.setItem('yatd15-records',JSON.stringify({runs:7}));
                localStorage.setItem('yatd-onb','5');
                y.setUser(true);y.newRun(false);y.closeModal();y.saveRun('build');y.setUser(false);
                localStorage.removeItem('yatd-office-tour-v1');
            }""")
            before=page.evaluate(snapshot)
            assert None not in json.loads(before)
            page.reload();page.tap('#yd-start')
            local_welcome(page,tap=True)
            page.tap('#yd-news-go')
            page.wait_for_selector('#yd-intro[data-step="1"]')
            money=page.evaluate(office)
            if way=='all':
                for i,id in enumerate(TARGETS,1):
                    page.wait_for_selector(f'#yd-intro[data-step="{i}"]')
                    checks=page.evaluate(GEOMETRY,id)
                    assert all(checks),(lang,w,i,checks)
                    page.tap('#yd-intro-next')
            elif way=='skip':
                page.tap('#yd-skip-intro');page.tap('#of-study')
            else:
                # The dungeon lesson asks before it replaces the saved run.
                page.tap('#yd-guide-dungeon');page.tap('#yd-begin');page.tap('#yd-cancel')
                page.tap('#of-study')
            assert not page.locator('#yd-intro').count()
            assert page.locator('#start-continue').is_enabled()
            assert page.evaluate(snapshot)==before and page.evaluate(office)==money
            # Neither a restart nor the next release brings it back.
            for version in ('0.38.2','0.1.0'):
                page.evaluate("v=>localStorage.setItem('yatd-news-v1',v)",version)
                page.reload();page.tap('#yd-start')
                if version=='0.1.0':page.tap('#yd-news-go')
                page.wait_for_selector('#of-study')
                page.wait_for_timeout(300)
                assert not page.locator('#yd-intro').count(),(lang,w,way,version)
            assert not errors,errors
            print('Returning player',lang,w,h,way,'OK',flush=True)
            page.close()
def main():
 with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'index.html'
    path.write_bytes((ROOT/'index.html').read_bytes())
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    # A brand new player picks a nickname (or loads a save), then goes to the
    # dungeon lesson. The office and its tour wait for the first return.
    for lang,w,h in [('pl-PL',390,844),('en-US',1280,768)]:
        errors=[]
        local_play.DUNGEON_FIRST=True
        page=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<960)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(6000)
        page.goto(path.as_uri());page.wait_for_selector('#yd-start:enabled')
        assert not page.locator('.yd-home button:not(#yd-start)').count()
        # Leaving on the welcome form brings it back at the next start.
        for _ in range(2):
            page.reload();page.tap('#yd-start')
            page.wait_for_selector('#yd-welcome-go')
            assert not page.evaluate('!!window.__yatd.run?.tutorial')
        page.fill('#yd-welcome-nick','Kruk')
        local_welcome(page,tap=True)
        page.wait_for_function('!!window.__yatd.run?.tutorial')
        assert not page.locator('#yd-welcome-go:visible,#yd-news-go:visible,#yd-intro').count()
        page.evaluate('window.yatdSuspend()')
        page.reload();page.tap('#yd-start')
        page.wait_for_function('!!window.__yatd.run?.tutorial')
        page.tap('#btn-settings')
        page.get_by_text('Zapisz i wyjdź' if lang=='pl-PL' else 'Save & exit').click()
        page.wait_for_selector('#yd-intro[data-step="1"]')
        assert not page.locator('#yd-welcome-go,#yd-news-go').count()
        assert page.locator('.profile-name').first.text_content().startswith('Kruk#')
        page.tap('#yd-skip-intro');page.tap('#of-study')
        assert page.locator('#start-continue').is_enabled()
        assert not errors,errors
        print('Dungeon first',lang,w,h,'OK',flush=True)
        page.close()
    local_play.DUNGEON_FIRST=False
    for lang,w,h in [('pl-PL',390,844),('en-US',568,320),('pl-PL',320,568),('en-US',844,390),('pl-PL',1280,768)]:
        errors=[]
        page=browser.new_page(locale=lang,viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<960)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(6000)
        page.goto(path.as_uri())
        page.tap('#yd-start')
        assert not page.locator('#yd-intro').count()
        name = 'W'*16 if w in (320,568) else 'Kruk'
        if name != 'Kruk':
            page.evaluate("""localStorage.setItem('yatd15-daily', JSON.stringify({
              v:1, last:new Date().toISOString().slice(0,10), streak:1234
            }))""")
        page.fill('#yd-welcome-nick',name)
        local_welcome(page, tap=True)
        assert not page.locator('#yd-news-go').count()
        assert page.locator('#yd-guide-heading').inner_text()==('Samouczek biura' if lang.startswith('pl') else 'Office tutorial')
        assert page.evaluate("JSON.parse(localStorage.getItem('yatd-office-v1')).identity.nick")==name
        if name != 'Kruk':
            assert page.evaluate("""() => {
                const profile=document.querySelector('#yd-profile');
                const box=s=>profile.querySelector(s).getBoundingClientRect();
                const badge=box('.yd-streak'), name=box('.profile-name'), meter=box('.profile-meter');
                const parent=profile.getBoundingClientRect();
                return profile.querySelector('.yd-streak').textContent==='999+' &&
                  name.bottom<=badge.top && meter.right<=badge.left &&
                  badge.right<=parent.right && badge.bottom<=parent.bottom && parent.right<=innerWidth;
            }"""), (lang,w,'profile overflow')
        def note_size():
            return page.locator('.yd-tour-note').evaluate('e=>[e.offsetWidth,e.offsetHeight]')
        size = note_size()
        for i,id in enumerate(TARGETS,1):
            page.wait_for_selector(f'#yd-intro[data-step="{i}"]')
            assert size == note_size(), (w,i,size,note_size())
            checks=page.evaluate(GEOMETRY,id)
            assert all(checks),(lang,w,i,checks)
            if id=='of-study' and w==844:
                # The moving label must stay clear of its note during the glide.
                assert page.evaluate("""async id => {
                    for(let n=0;n<16;n++){
                        await new Promise(resolve=>requestAnimationFrame(resolve));
                        if(!("""+GEOMETRY+""")(id).every(Boolean))return false;
                    }
                    return true;
                }""", id), (lang,w,i,'moving target')
            page.tap('#'+id if w==390 else '#yd-intro-next')
        # The last step opens the study. The dungeon lesson came first.
        assert not page.locator('#yd-intro').count()
        page.tap('#yd-setup');page.tap('#yd-begin')
        page.wait_for_function('!!window.__yatd.run')
        if w==390:
            page.evaluate('window.yatdSuspend()')
            page.reload();page.tap('#yd-start')
            assert not page.locator('#yd-welcome-go').count()
            page.tap('#of-study');assert page.locator('#start-continue').is_enabled() and not page.locator('#yd-intro').count()
            assert page.locator('#start-tut').inner_text()=='Powtórz samouczek'
            page.tap('#start-tut')
            assert size == note_size() and all(page.evaluate(GEOMETRY,'of-den'))
            page.tap('#yd-guide-dungeon')
            page.tap('#yd-begin');page.tap('#yd-cancel')
            page.tap('#of-study');assert page.locator('#start-continue').is_enabled()
        assert not errors,errors
        print('Tour + tutorial',lang,w,h,'OK',flush=True)
        page.close()
    for key in [None,'yatd-office-v1','yatd-preview-v3','yatd-coach','yatd-onb']:
        local_play.DUNGEON_FIRST=bool(key)
        page=browser.new_page(locale='pl-PL')
        if key:page.add_init_script(f"localStorage.setItem('{key}','1')")
        page.goto(path.as_uri())
        page.click('#yd-start')
        assert not page.locator('#yd-intro').count()
        local_welcome(page)
        if key:page.click('#yd-news-go')
        # A player from before the office tour gets it once, after the notes.
        page.wait_for_selector('#yd-intro[data-step="1"]')
        page.click('#yd-skip-intro')
        page.reload();page.click('#yd-start');page.wait_for_selector('#of-study')
        page.click('#of-study');assert page.locator('#yd-setup').is_visible() and not page.locator('#yd-intro').count()
        page.click('#start-tut')
        assert page.locator('#yd-guide-dungeon').is_visible()
        page.keyboard.press('Escape')
        assert not page.locator('#yd-intro').count()
        page.close()
    print('Skip, replay, back and returning players OK')
    returning_player(browser,path)
    # Creating a new cloud tag can reload the game before the first visit.
    # Loading a remote campaign, including a blank office, is a return visit.
    local_play.DUNGEON_FIRST=False
    for imported in (False,True):
        page=browser.new_page(locale='en-US')
        page.set_default_timeout(6000)
        page.goto(path.as_uri());page.click('#yd-start')
        page.evaluate("""imported=>{
            localStorage.setItem('yatd-office-v1',JSON.stringify({identity:{nick:'Raven'}}));
            if(imported)localStorage.setItem('yatd-office-tour-v1','imported');
        }""",imported)
        page.reload();page.click('#yd-start')
        local_welcome(page)
        if imported:page.click('#yd-news-go')
        if not imported:
            page.wait_for_selector('#yd-intro[data-step="1"]')
            page.click('#yd-intro-next')
            page.wait_for_selector('#yd-intro[data-step="2"]')
            # Interrupting a lesson leaves replay available, not a forced loop.
            page.reload();page.click('#yd-start')
        assert not page.locator('#yd-intro').count()
        page.click('#of-study')
        assert page.locator('#start-tut').inner_text()=='Replay tutorial'
        page.click('#start-tut')
        assert page.locator('#yd-intro[data-step="1"]').is_visible()
        page.click('#yd-skip-intro')
        page.close()
    print('New profile after reload, existing import and interrupted lesson OK')
    browser.close()
if __name__=='__main__':main()
