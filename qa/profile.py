"""Profile editor, unlocks and career payouts in fresh, local Chromium contexts."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
def test():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,xp,level,n in [('pl',390,844,0,1,1),('en',568,320,1499,4,1),
                                   ('pl',320,568,1500,5,2),('en',844,390,6749,9,2),
                                   ('pl',360,640,6750,10,3),('en',1366,768,6750,10,3)]:
            p=b.new_page(viewport=dict(width=w,height=h),locale=lang,is_mobile=w<1000,has_touch=True,reduced_motion='reduce')
            p.set_default_timeout(6500)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**',lambda route:route.abort())
            p.goto((ROOT/'index.html').as_uri())
            p.evaluate("""xp=>{
              localStorage.setItem('yatd-office-tour-v1','done');
              localStorage.setItem('yatd-office-v1',JSON.stringify({xp,coins:763,earnedRubies:6,collectionImported:true}))
            }""",xp)
            p.reload()
            def tap(selector):p.tap('#'+selector)
            def owner():return p.evaluate("JSON.parse(localStorage.getItem('yatd-office-v1'))")
            def close():
                p.locator('#yd-profile-window').wait_for(state='detached')
            def fits():
                bad=p.evaluate("""()=>[...document.querySelectorAll('.of-bar,#yd-profile,#yd-exchange,#yd-profile-window,.profile-frames,.profile-avatars,.profile-actions,.profile-bio,.profile-choice')]
                 .filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||e.getBoundingClientRect().bottom>innerHeight+1)
                 .map(e=>[e.id||e.className,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])""")
                assert not bad,(w,lang,bad)
            tap('yd-start');tap('yd-welcome-go')
            if p.locator('#yd-skip-intro').count():tap('yd-skip-intro')
            assert p.inner_text('.profile-name')=='Overlord'
            assert p.inner_text('.profile-level').endswith(' '+str(level))
            tap('yd-profile');fits()
            assert p.locator('#yd-profile-cloud').get_attribute('aria-haspopup')=='dialog'
            assert not p.locator('#yd-profile-copy').count()
            assert p.locator('.profile-avatars button').count()==10
            assert p.locator('.profile-frames button:enabled').count()==n
            assert p.locator('.profile-frames button').count()==3
            assert p.evaluate("new Set([...document.querySelectorAll('.profile-avatars canvas')].map(c=>c.toDataURL())).size")==10
            assert p.evaluate("new Set([...document.querySelectorAll('.profile-frames canvas')].map(c=>c.toDataURL())).size")==3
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
            assert p.inner_text('.profile-name')=='Overlord'
            tap('yd-profile')
            assert p.locator('#yd-avatar-0').get_attribute('aria-pressed')=='true'
            assert not p.input_value('#yd-profile-nick')
            p.fill('#yd-profile-nick','  Żmij   <🦇>  ')
            tap('yd-avatar-9');tap('yd-frame-'+str(n-1));tap('yd-profile-save');close()
            assert owner()['identity']=={'nick':'Żmij <🦇>','avatar':9,'frame':n-1},owner()['identity']
            p.reload();tap('yd-start')
            assert p.inner_text('.profile-name')=='Żmij <🦇>'
            tap('yd-profile')
            assert p.locator('#yd-frame-'+str(n-1)).get_attribute('aria-pressed')=='true'
            assert p.locator('#yd-avatar-9').get_attribute('aria-pressed')=='true'
            tap('yd-profile-cancel');close()
            tap('yd-contracts');tap('of-quests');tap('of-group-account')
            assert p.locator('[data-career]').count()==2
            assert p.locator('.of-claim').count()==n-1
            assert owner()['coins']==763 and owner()['earnedRubies']==6
            for i in [5,10][:n-1]:
                p.tap('[data-career="account_'+str(i)+'"] .of-claim')
                p.locator('.of-reward-flight').wait_for(state='detached')
            assert not p.locator('.of-claim').count()
            assert owner()['coins']==763+5*(n>=2) and owner()['earnedRubies']==6+(n==3)
            assert owner()['identity']['frame']==n-1 and owner()['xp']==xp
            assert not errors,errors[:1]
            print('PASS',w,lang,'level',level,n,'frames, editor save/cancel, manual payouts',flush=True)
            p.close()
        b.close()

if __name__=='__main__':test()
