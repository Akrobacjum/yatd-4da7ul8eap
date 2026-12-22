"""One survey per account after the first result. No real network calls."""
import json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome
from auto_cloud import BUILDS
from cloud import ROOT, SITE, click

SCRIPT='https://script.google.com/macros/s/test/exec'
TOKEN='local-only'
RATINGS={'fun':4,'understanding':2,'difficulty':3,'recommend':5,'returnIntent':1}

def survey_geometry(p):
    rects=p.evaluate("""()=>{
        const dialog=document.querySelector('#yd-survey');
        const overflow=[dialog,...dialog.querySelectorAll('.sv-body,.sv-stage,.sv-ratings,.sv-comments,footer')].filter(
            node=>node.scrollHeight>node.clientHeight+1||node.scrollWidth>node.clientWidth+1);
        return [overflow.map(el=>el.className||el.id),[dialog,dialog.querySelector('footer'),
            dialog.querySelector('#survey-skip')].map(el=>{
                const {x,y,width,height}=el.getBoundingClientRect();
                return [x,y,width,height];
            })];
    }""")
    assert not rects[0],rects
    return rects[1]

def play(browser,build,action):
    sent=[];errors=[]
    mobile=build=='android'
    p=browser.new_page(locale='pl-PL' if mobile else 'en-US',has_touch=mobile,is_mobile=mobile,
                       viewport=dict(width=390,height=844) if mobile else dict(width=1366,height=768),
                       service_workers='block',reduced_motion='reduce')
    p.on('pageerror',lambda err:errors.append(err.stack))
    p.set_default_timeout(12000)
    def mock(route):
        req=route.request
        if req.url==BUILDS[build]:
            path=Path(os.environ.get('YATD_TEST_'+build.upper(),ROOT/(build+'.html')))
            return route.fulfill(path=path,content_type='text/html; charset=utf-8')
        if req.url==SITE+'web_config.json':
            return route.fulfill(headers={'Access-Control-Allow-Origin':'*'},json={'url':SCRIPT,'token':TOKEN})
        if req.url==SCRIPT and req.method=='POST':
            data=json.loads(req.post_data)
            assert data['t']==TOKEN
            sent.append(data)
            return route.fulfill(body='ok')
        if req.method=='POST':errors.append(req.url[:75])
        return route.fulfill(status=204)
    p.route('**/*',mock)
    p.goto(BUILDS[build])
    click(p,'yd-start')
    toggle=p.locator('#yd-welcome-share')
    assert (toggle.get_attribute('aria-checked')=='true')==(build!='desktop')
    if (action=='off') != (build=='desktop'):toggle.click()
    p.fill('#yd-welcome-nick','AnonymousTester')
    local_welcome(p)
    click(p,'yd-news-go','yd-skip-intro')
    def run():
        click(p,'of-study','yd-setup','yd-begin')
        if p.locator('#yd-confirm').is_visible():click(p,'yd-confirm')
        p.evaluate("""()=>{const t=__yatd;t.startWave();
            for(let i=0;i<36;i++)t.step(.05);
            t.run.crystals=0;t.finishWave()}""")
        p.locator('#end-office').wait_for()
        assert not p.locator('#yd-survey').count()
        click(p,'end-details','end-back','end-office')
    def surveys():return [v for v in sent if v['c']=='surveys']
    run()
    if action=='off':
        p.locator('#of-study').wait_for()
        assert not p.locator('#yd-survey').count() and not sent
    else:
        p.wait_for_selector('#yd-survey[open]')
        assert p.locator('#survey-send').is_disabled() and not surveys()
        if action=='skip':
            p.keyboard.press('Escape')
        else:
            frame=survey_geometry(p)
            for k,v in RATINGS.items():
                answer=p.locator(f'[data-question="{k}"] [data-value="{v}"]')
                if not answer.is_visible():click(p,'survey-next')
                answer.click()
                assert survey_geometry(p)==frame
            if not p.locator('#survey-liked').is_visible():click(p,'survey-next')
            assert p.locator('#survey-send').is_visible() and p.locator('#survey-send').is_enabled()
            p.fill('#survey-liked','  Bohaterowie! 🦇  ')
            p.fill('#survey-disliked','Losowość #0042')
            assert survey_geometry(p)==frame
            if mobile:
                click(p,'survey-prev','survey-next')
                assert p.input_value('#survey-disliked')=='Losowość #0042'
                assert survey_geometry(p)==frame
                p.context.set_offline(True)
            click(p,'survey-send')
            p.locator('#of-study').wait_for()
            if mobile:
                p.wait_for_timeout(300)
                assert not surveys()
                p.context.set_offline(False)
            for _ in range(120):
                if surveys():break
                p.wait_for_timeout(100)
            assert len(surveys())==1,(errors,[v['c'] for v in sent])
            row=surveys()[0];d=row['d']
            assert d['platform']==('windows' if build=='desktop' else build)
            assert d['runId']==row['id'] and any(x['c']=='runs' and x['id']==d['runId'] for x in sent)
            assert all(d[k]==v for k,v in RATINGS.items())
            assert d['liked']=='Bohaterowie! 🦇' and d['disliked']=='Losowość #****'
            assert 'AnonymousTester' not in json.dumps(sent)
            assert 'Bohaterowie!' not in p.evaluate("JSON.stringify(localStorage)")
        p.locator('#of-study').wait_for()
        assert not p.locator('#yd-survey').count()
        p.reload()
        click(p,'yd-start')
        run()
        p.locator('#of-study').wait_for()
        assert not p.locator('#yd-survey').count() and len(surveys())==int(action=='send')
    assert not errors,errors
    p.context.close()
    print('PASS',build,action,'first result, record, private comments, routing and account gating',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for target in ['web','android','desktop']:play(browser,target,'send')
        play(browser,'web','skip')
        play(browser,'android','off')
        browser.close()
