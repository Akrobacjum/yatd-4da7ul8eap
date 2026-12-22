"""Contract page navigation helpers, plus a no-overflow regression check."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'


def group(page,key):
    """Use the visible category controls, even on a one-category-wide screen."""
    button=page.locator('#of-group-'+key)
    for _ in range(page.locator('.of-rail button').count()):
        if button.is_visible():
            button.tap()
            assert button.get_attribute('aria-pressed')=='true'
            return
        before=button.evaluate("""b=>[...b.parentNode.children].indexOf(b)<
            [...b.parentNode.children].findIndex(x=>!x.hidden)""")
        (page.locator('.of-shift').first if before else page.locator('.of-shift').last).tap()
    raise AssertionError('unreachable category '+key)


PAGES=r"""selector=>{
    const board=document.querySelector('.of-contracts');
    const prev=board.querySelector('#of-page-prev'),next=board.querySelector('#of-page-next');
    const number=()=>board.querySelector('.of-page-number').innerText.split('/').map(Number);
    const [initial,total]=number(),ids=[];
    if(!Number.isInteger(total)||total>2000||total<1)throw Error('wrong page count '+total);
    for(let i=initial;i>1;i--)prev.click();
    for(let i=1;i<=total;i++){
        const [current,count]=number();
        if(current!==i||count!==total||prev.disabled!==(i===1)||next.disabled!==(i===total))
          throw Error('bad navigation on page '+i+' of '+total);
        for(const e of board.querySelectorAll(selector)){
            if(!e.getClientRects().length)throw Error('hidden result '+e.outerHTML.slice(0,200));
            ids.push(e.dataset.career||e.dataset.period+'/'+e.dataset.task);
        }
        if(i!==total)next.click();
    }
    for(let i=total;i>initial;i--)prev.click();
    if(number()[0]!==initial)throw Error('cannot navigate back to page '+initial);
    if(new Set(ids).size!==ids.length)throw Error('duplicate cards '+selector);
    return ids;
}"""


def all_cards(page,selector='[data-career]'):
    return page.evaluate(PAGES,selector)


def reveal(page,selector):
    for _ in range(int(page.locator('.of-page-number').inner_text().split('/')[1])):
        if page.locator(selector).first.is_visible():
            return
        if page.locator('#of-page-next').is_enabled():
            page.tap('#of-page-next')
        else:
            break
    raise AssertionError('unreachable contract '+selector)


FIXTURE=r"""
window.openContracts=()=>{
    const p=ydReadProfile();
    ydRotateBoards(p);
    Object.assign(p,{coins:99990,earnedRubies:9999,runs:1,bestWave:100,xp:367500});
    for(const job of YD_CAREER)p.career[job.id]=job.goal;
    const jobs=[...YD_JOBS.keys()].sort((a,b)=>YD_JOBS.get(b).desc.length-YD_JOBS.get(a).desc.length);
    // Previous rewards use the period to disambiguate completed copies.
    p.pending=['daily','weekly'].flatMap(kind=>jobs.map((job,i)=>({
        id:job,kind,day:p[kind].day-(i+1)*(kind==='weekly'?7:1),round:i,tier:2
    })));
    for(const kind of ['daily','weekly'])for(const q of p[kind].slots){
        q.progress=ydSlotGoal(q,kind);
        if(kind==='weekly')q.runIds=Array.from({length:ydMinRuns(q)},(_,i)=>'run-'+i);
    }
    ydSaveProfile(p,false);
    ydOffice(document.getElementById('card'));
    document.querySelector('#yd-contracts').click();
    const board=ydStore();
    return [board.daily.quests.length+board.pending.filter(q=>q.kind==='daily').length,
        1+board.weekly.quests.length+board.pending.filter(q=>q.kind==='weekly').length,board.quests.length];
};
window.boardGeometry=()=>{
    const board=document.querySelector('.of-contracts');
    return [board,...board.querySelectorAll('.of-periods button,#yd-back,#of-claim-all,#of-page-next,#of-page-prev,.of-page-number')].map(e=>{
        const {left,top,width,height}=e.getBoundingClientRect();
        return [left,top,width,height].map(n=>Math.round(n*10));
    });
};
window.boardFit=()=>{
    const board=document.querySelector('.of-contracts'),r=board.getBoundingClientRect();
    const issues=[];
    if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)issues.push('viewport');
    for(const el of [board,...board.querySelectorAll('button,select,.of-rail,.of-panel,.of-pages,.of-periods,.of-quest,.of-scroll,.of-row,.of-refresh-note,.yd-bar')]){
        if(!el.getClientRects().length)continue;
        const b=el.getBoundingClientRect();
        if(b.left<r.left-.5||b.top<r.top-.5||b.right>r.right+.5||b.bottom>r.bottom+.5||
            el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)
            issues.push([el.id||el.className||el.tagName,el.clientWidth,el.clientHeight,el.scrollWidth,el.scrollHeight,el.innerText.slice(0,90)]);
    }
    return issues;
};
window.checkContractPages=()=>{
    const next=document.querySelector('#of-page-next'),prev=document.querySelector('#of-page-prev');
    let cards=0;
    for(let i=0;i<1000;i++){
        const issues=boardFit();
        if(issues.length)return {issues,i};
        cards+=document.querySelectorAll('.of-quest').length;
        if(next.disabled)break;
        next.click();
    }
    for(let i=0;i<1000&&!prev.disabled;i++)prev.click();
    return {cards};
};
"""


def check():
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'pages.html'
        file.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang in ('pl','en'):
            p=browser.new_page(locale=lang,has_touch=True,offline=True,reduced_motion='reduce')
            p.set_default_timeout(10000)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            p.goto(file.as_uri())
            p.evaluate('document.fonts.ready')
            p.tap('#yd-start')
            local_welcome(p,tap=True)
            p.tap('#yd-news-go')
            if p.locator('#yd-skip-intro').count():p.tap('#yd-skip-intro')
            counts=p.evaluate('openContracts()')
            assert counts[0]>50 and counts[1]>50 and counts[2]>400,counts
            for w,h,large in [(320,568,False),(568,320,False),(390,844,True),(844,390,True),(1366,768,True)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.evaluate("""large=>{document.querySelector('.of-contracts').style.fontSize=large?'20px':''}""",large)
                for i,tab in enumerate(('daily','weekly','quests')):
                    p.tap('#of-'+tab)
                    before=p.evaluate('boardGeometry()')
                    result=p.evaluate('checkContractPages()')
                    assert result=={'cards':counts[i]},(w,h,large,lang,tab,result)
                    assert before==p.evaluate('boardGeometry()'),(w,h,large,lang,tab,before,p.evaluate('boardGeometry()'))
                    for key in ['of-page-help']+(['of-refresh'] if tab!='quests' else []):
                        p.tap('#'+key)
                        assert not p.evaluate('boardFit()'),(w,h,large,lang,tab,key,p.evaluate('boardFit()'))
                        assert before==p.evaluate('boardGeometry()'),(w,h,large,lang,tab,before,p.evaluate('boardGeometry()'))
                        p.tap('#of-cancel-refresh')
                        assert before==p.evaluate('boardGeometry()'),(w,h,large,lang,tab,before,p.evaluate('boardGeometry()'))
                    p.tap('#of-page-advance')
                    assert int(p.locator('.of-page-number').inner_text().split('/')[0])==11
                    p.tap('#of-page-rewind')
                    assert before==p.evaluate('boardGeometry()'),(w,h,large,lang,tab,before,p.evaluate('boardGeometry()'))
                p.locator('.of-career-bar select').last.select_option('done')
                assert p.locator('.of-scroll .of-note').is_visible()
                assert before==p.evaluate('boardGeometry()'),(w,h,large,lang,tab,before,p.evaluate('boardGeometry()'))
                p.locator('.of-career-bar select').last.select_option('')
                print('PASS',lang,w,h,'large' if large else 'standard',counts,flush=True)
            p.tap('#of-claim-all')
            assert before==p.evaluate('boardGeometry()'),(w,h,large,lang,tab,before,p.evaluate('boardGeometry()'))
            assert not p.evaluate('boardFit()')
            assert not errors,errors[:2]
            p.close()
        browser.close()


if __name__=='__main__':check()
