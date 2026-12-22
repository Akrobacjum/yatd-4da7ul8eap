"""Profile editor, unlocks and career payouts in fresh, local Chromium contexts."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
def test():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,xp,level,n in [('pl',390,844,0,1,1),('en',568,320,2999,4,1),
                                   ('pl',320,568,3000,5,2),('en',844,390,13499,9,2),
                                   ('pl',360,640,13500,10,3),('en',1366,768,13500,10,3),
                                   ('pl',412,712,367499,49,10),('en',1920,1080,367500,50,11)]:
            p=b.new_page(viewport=dict(width=w,height=h),locale=lang,is_mobile=w<1000,has_touch=True,reduced_motion='reduce')
            p.set_default_timeout(12000)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**',lambda route:route.abort())
            p.goto((ROOT/'index.html').as_uri())
            p.evaluate("""xp=>{
              localStorage.setItem('yatd-office-tour-v1','done');
              localStorage.setItem('yatd-office-v1',JSON.stringify({xp,progressVersion:2,coins:763,earnedRubies:6,collectionImported:true}))
            }""",xp)
            p.reload()
            def tap(selector):p.tap('#'+selector)
            def owner():return p.evaluate("JSON.parse(localStorage.getItem('yatd-office-v1'))")
            def close():
                p.locator('#yd-profile-window').wait_for(state='detached')
            def fits():
                bad=p.evaluate("""()=>[...document.querySelectorAll('.of-bar,#yd-profile,#yd-exchange,#yd-profile-window,.profile-tabs,.profile-frames,.profile-avatars,.profile-actions,.profile-bio,.profile-choice,.profile-lock,[role=tabpanel] button')]
                 .filter(e=>e.clientHeight)
                 .filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||e.getBoundingClientRect().bottom>innerHeight+1)
                 .map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])""")
                assert not bad,(w,lang,bad)
            tap('yd-start');local_welcome(p, tap=True);tap('yd-news-go')
            if p.locator('#yd-skip-intro').count():tap('yd-skip-intro')
            suffix=p.locator('.profile-suffix').text_content()
            assert len(suffix)==5 and suffix[0]=='#' and suffix[1:].isdigit()
            assert p.locator('.profile-name').text_content()=='Overlord'+suffix
            assert p.inner_text('.profile-level').endswith(' '+str(level))
            tap('yd-profile');fits()
            assert p.locator('#yd-profile-cloud').get_attribute('aria-haspopup')=='dialog'
            assert not p.locator('#yd-profile-copy').count()
            assert p.locator('#yd-profile-avatars').get_attribute('aria-selected')=='true'
            assert p.locator('.profile-avatars button').count()==20
            assert p.locator('.profile-avatars button:enabled').count()==n+9
            assert p.locator('.profile-frames button:enabled').count()==n
            assert p.locator('.profile-frames button').count()==11
            for key,initial in [('avatar',10),('frame',1)]:
                root='.profile-'+key+'s'
                assert p.locator(root+' button').evaluate_all('buttons=>buttons.map(b=>Number(b.dataset.unlock))')==[1]*initial+list(range(5,51,5))
                assert p.locator(root+' button:disabled .profile-lock').count()==11-n
                assert p.locator(root+' button:enabled .profile-lock').count()==0
                assert p.locator(root+' canvas').evaluate_all('cs=>new Set(cs.map(c=>c.toDataURL())).size')==initial+10
                assert p.locator(root+' button').evaluate_all('bs=>bs.every(b=>b.title.length>0&&b.hasAttribute("aria-label"))')
            p.focus('#yd-profile-avatars');p.keyboard.press('ArrowRight')
            assert p.locator('.profile-frames').is_visible() and not p.locator('.profile-avatars').is_visible()
            fits()
            p.keyboard.press('ArrowLeft')
            assert p.locator('.profile-avatars').is_visible()
            tap('yd-avatar-7')
            tap('yd-profile-cloud')
            assert ('zapisz' if lang=='pl' else 'Save') in p.inner_text('#yd-profile-guide')
            p.fill('#yd-profile-nick','Ż#mi#j')
            assert p.input_value('#yd-profile-nick')=='Żmij'
            assert '#' in p.inner_text('#yd-profile-guide')
            p.fill('#yd-profile-nick','New name')
            assert '#' not in p.inner_text('#yd-profile-guide')
            if lang=='pl':p.keyboard.press('Escape')
            else:assert p.evaluate('window.yatdBack()')
            close()
            assert p.locator('.profile-name').text_content()=='Overlord'+suffix
            tap('yd-profile')
            assert p.locator('#yd-avatar-0').get_attribute('aria-pressed')=='true'
            assert not p.input_value('#yd-profile-nick')
            p.fill('#yd-profile-nick','  Żmij   <🦇>  ')
            tap('yd-avatar-'+str(n+8));tap('yd-profile-frames');tap('yd-frame-'+str(n-1))
            fits()
            assert p.locator('#yd-profile-frames').get_attribute('aria-selected')=='true'
            assert p.evaluate("document.querySelector('.profile-portrait canvas').toDataURL()===document.querySelector('.profile-frames [aria-pressed=true] canvas').toDataURL()")
            tap('yd-profile-save');close()
            assert owner()['identity']=={'nick':'Żmij <🦇>','avatar':n+8,'frame':n-1},owner()['identity']
            p.reload();tap('yd-start')
            assert p.locator('.profile-name').text_content()=='Żmij <🦇>'+suffix
            tap('yd-profile')
            assert p.locator('#yd-frame-'+str(n-1)).get_attribute('aria-pressed')=='true'
            assert p.locator('#yd-avatar-'+str(n+8)).get_attribute('aria-pressed')=='true'
            tap('yd-profile-cancel');close()
            tap('yd-contracts');tap('of-quests');tap('of-group-account')
            assert p.locator('[data-career]').count()==10
            assert p.locator('.of-claim').count()==n-1
            assert owner()['coins']==763 and owner()['earnedRubies']==6
            for i in range(5,5*n,5):
                p.tap('[data-career="account_'+str(i)+'"] .of-claim')
                p.locator('.of-reward-flight').wait_for(state='detached')
            assert not p.locator('.of-claim').count()
            assert owner()['coins']==763+sum([5,8,11,14,17][:n//2]) and owner()['earnedRubies']==6+(n-1)//2
            assert owner()['identity']['frame']==n-1 and owner()['xp']==xp
            assert not errors,errors[:1]
            print('PASS',w,lang,'level',level,n,'frames, editor save/cancel, manual payouts',flush=True)
            p.close()
        b.close()

if __name__=='__main__':test()
