"""Isolated office economy, season boundaries and viewport checks.
Run on the offline build. Test funds never reach a release or a real account.
"""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload
from contract_pages import reveal
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = """
  window.mint = {
    ready(){return ydCardCollectionReady},
    open(tab='exchange'){
      userStarted=false;ydLaunched=true;
      ydVault(document.querySelector('#card'),tab);
    },
    set(n){
      const p=ydReadProfile();
      p.earnedRubies=n;p.coins=18;ydSaveProfile(p,false);
    },
    wallet(){const p=ydProgress();return [p.earnedRubies,p.coins]},
    async unit() {
      await ydCardCollectionReady;
      const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
      const week=7*YD_DAY, season={id:'crimson',start:100000}, from=season.start;
      const profile={season:'crimson',xp:200,eventId:'crimson/week/1',progress:999,claimed:['crimson/free/1']};
      const read=(offset,p=profile)=>ydSeasonPlan.project(season,p,from+offset);
      assert(!read(-1) && !read(week*4),'season boundary');
      assert(!ydSeasonPlan.project(null,null,0),'no season');
      assert(read(0).event.progress===ydSeasonPlan.events[0].goal && read(week).event.progress===0,'objective reset');
      assert(read(week-1).event.until===from+week && read(week).event.id.endsWith('/2'),'weekly rollover');
      assert(read(0).rewards.filter(r=>r.ready).length===1,'duplicate');
      assert(read(0,{...profile,plus:true}).rewards.filter(r=>r.ready).length===3,'paths');
      assert(read(0,{...profile,season:'other'}).xp===0,'season isolation');
      const p=ydReadProfile();
      assert(!p.earnedRubies && !ydReviewExchange(1),'empty');
      ydRotateBoards(p);p.weekly.slots.forEach(q=>{q.progress=ydSlotGoal(q,'weekly')});
      run.ydReadyQuests=[];ydCreditBoards(p);ydCreditBoards(p);
      const period=ydStore().weekly.period;
      assert(!p.earnedRubies && ydStore().bonusReady,'bonus awaiting claim');
      ydSaveProfile(p,false);
      const write=Storage.prototype.setItem;
      try{
        Storage.prototype.setItem=()=>{throw Error('quota')};
        assert(!ydClaimQuest(period,'ruby').ok&&!p.earnedRubies&&ydStore().bonusReady,'failed claim rollback');
      }finally{Storage.prototype.setItem=write}
      assert(ydClaimQuest(period,'ruby').ok&&!ydClaimQuest(period,'ruby').ok&&
        p.earnedRubies===1 && p.bonusDay===p.weekly.day,'bonus once');
      ydProfiles.clear();ydCreditBoards(ydReadProfile());
      assert(ydReadProfile().earnedRubies===1&&!ydClaimQuest(period,'ruby').ok,'restart duplicate');
      const current=ydReadProfile();
      ydRotateBoards(current,Date.now()+week);
      current.weekly.slots.forEach(q=>q.done=true);ydCreditBoards(current);
      assert(current.earnedRubies===1&&ydClaimQuest(ydStore().weekly.period,'ruby').ok&&
        current.earnedRubies===2,'next week');
      mint.set(4);
      for(const value of [-1,0,1.3,NaN,Infinity,'1',5])assert(!ydReviewExchange(value),'invalid amount');
      const q=ydReviewExchange(2);
      assert(await ydCommitExchange({...q,reward:150})==='stale','incorrect price');
      const key=ydOfficeKey(false);
      const old=localStorage.getItem(key);
      const saved=Storage.prototype.setItem;
      try{
        Storage.prototype.setItem=()=>{throw Error('quota')};
        assert(await ydCommitExchange(q)==='storage','failed storage');
        assert(ydReadProfile().earnedRubies===4 && localStorage.getItem(key)===old,'rollback');
      }finally{Storage.prototype.setItem=saved}
      localStorage.setItem(key,JSON.stringify({...q.p,coins:19}));
      assert(await ydCommitExchange(q)==='stale' && ydReadProfile().coins===19,'other tab');
      const pair=ydReviewExchange(1);
      const results=await Promise.all([ydCommitExchange(pair),ydCommitExchange(pair)]);
      assert(results.sort().join(',')==='ok,stale','double-spend');
      assert(ydReadProfile().earnedRubies===3 && ydReadProfile().coins===29,'unexpected balance');
      ydProfiles.clear();
      assert(ydReadProfile().earnedRubies===3 && ydReadProfile().coins===29,'persistence');
      userStarted=true; assert(!ydReviewExchange(1),'run active');userStarted=false;
      return true;
    }
  };
"""
GEOMETRY = """() => {
  const issues=[];
  for(const node of document.querySelectorAll('.vault,.vault-main,.vault-copy,.vault h2,.vault .yd-bar,.vault-wallet,.vault-footer,.vault-feedback,.vault-stepper,.vault-pick,.vault-slider,.vault-note,.vault-after,.vault-status,.vault button,.vault-reward,.vault-tiers,.vault-rewards,.vault-rail,.vault-offers,.vault-heading,.vault-token,.vault-casket')){
    const r=node.getBoundingClientRect();
    if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+1)
      issues.push([node.id||node.className,node.scrollWidth,node.clientWidth,node.scrollHeight,node.clientHeight]);
  }
  for(const tile of document.querySelectorAll('.vault-pack')){
    // The picture, name, rubies and price all stay inside their tile.
    const box=tile.getBoundingClientRect();
    if([...tile.querySelectorAll('canvas,span')].some(n=>{const r=n.getBoundingClientRect();
      return r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1}))
      issues.push(['offer geometry',tile.innerText]);
  }
  return issues;
}"""
FRAME="""()=>[...document.querySelectorAll('.vault,.vault-tabs,.vault-tabs button,.vault-main,.vault-footer,#yd-back')].map(e=>{
  const {left,top,width,height}=e.getBoundingClientRect();
  return [left,top,width,height];
})"""
TIERS="""()=>{
  const all=[...document.querySelectorAll('.vault-tier')];
  for(const tile of all){
    const original=JSON.stringify(all.map(n=>n.getBoundingClientRect()));
    tile.click();
    if(tile.getAttribute('aria-pressed')!=='true'||original!==JSON.stringify(all.map(n=>n.getBoundingClientRect())))return false;
  }
  return true;
}"""
def test():
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile=Path(work)/'index.html'
        pagefile.write_text(game.replace(HOOK,TEST+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        issues=[]
        for lang in ['pl','en']:
            errors=[]
            page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
            page.on('pageerror',lambda e: errors.append(e.stack))
            page.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            page.goto(pagefile.as_uri())
            page.set_default_timeout(7000)
            assert page.evaluate('mint.unit()')
            page.evaluate("mint.open()")
            page.evaluate("document.fonts.ready")
            def settle():
                page.evaluate("""() => Promise.all(document.getAnimations()
                    .filter(a=>a.animationName==='yd-open').map(a=>a.finished))""")
            settle()
            def tap(selector):
                page.locator('#'+selector).tap()
            previous=page.evaluate(FRAME)
            tap('vault-more')
            assert page.evaluate(FRAME)==previous
            amounts=lambda:page.locator('.vault-amounts').inner_text().split()
            slider=page.locator('#vault-count')
            assert slider.input_value()=='2' and amounts()==['2','→','20'],amounts()
            tap('vault-all')
            assert slider.input_value()=='3' and amounts()==['3','→','30'],amounts()
            assert page.locator('#vault-all').is_disabled() and page.locator('#vault-more').is_disabled()
            box=slider.bounding_box()
            page.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
            assert slider.input_value()=='2' and amounts()==['2','→','20'],amounts()
            assert page.evaluate(FRAME)==previous
            tap('vault-review')
            assert page.evaluate(FRAME)==previous
            tap('yd-back')
            assert page.evaluate(FRAME)==previous
            assert page.evaluate('mint.wallet()')==[3,29]
            tap('vault-review')
            tap('vault-confirm')
            page.locator('#vault-review').wait_for()
            assert page.evaluate(FRAME)==previous
            saved=page.evaluate("JSON.parse(localStorage.getItem('yatd-office-v1'))")
            assert (saved['earnedRubies'],saved['coins'])==(1,49)
            page.reload()
            page.evaluate("mint.ready()")
            assert page.evaluate('mint.wallet()')==[1,49],(lang,page.evaluate('mint.wallet()'))
            page.evaluate("mint.open()")
            page.evaluate("document.fonts.ready")
            settle()
            for w,h in [(320,568),(568,320),(360,640),(640,360),(390,844),(844,390),(768,1024),(1280,768)]:
                page.set_viewport_size({'width':w,'height':h})
                page.wait_for_timeout(50)
                previous=page.evaluate(FRAME)
                for mode in ['exchange','review','pass','store']:
                    tap('vault-'+mode)
                    assert page.evaluate(FRAME)==previous,(lang,w,mode,previous,page.evaluate(FRAME))
                    if mode=='exchange':action=page.locator('#vault-review').bounding_box()
                    if mode=='review':assert action==page.locator('#vault-confirm').bounding_box()
                    if mode in ['pass','store']:
                        assert page.locator('.vault-locked').is_visible()
                        assert page.locator('.vault-footer button').count()==1
                        art=page.locator('.vault-main canvas')
                        assert art.evaluate_all("""all=>all.every(c=>{
                           const r=c.getBoundingClientRect();
                           return Math.min(r.width,r.height)>24;
                        }) && new Set(all.map(c=>c.toDataURL())).size===all.length"""), (lang,w,mode)
                        if mode=='pass':
                            assert art.count()==12
                            assert page.locator('.vault-tier:has(.free canvas):has(.plus canvas)').count()==6
                            assert page.locator('#vault-tier-1[aria-pressed=true]').count()==1
                            a=page.locator('.vault-reward.free').first.bounding_box()
                            z=page.locator('.vault-reward.plus').first.bounding_box()
                            assert (a['x']+a['width']<z['x'] if w<h else a['y']+a['height']<z['y'])
                            assert page.evaluate(TIERS),(lang,w,mode)
                            tap('vault-tier-6')
                            assert page.locator('#vault-tier-6[aria-pressed=true]').count()==1
                            assert '600' in page.locator('.vault-rewards span').inner_text()
                            assert page.locator('.vault-rewards strong').last.text_content()==('Strój Złodupca' if lang=='pl' else 'Overlord outfit')
                        else:
                            assert art.count()==7
                            assert page.locator('.vault-pack:disabled').count()==7
                            assert page.locator('#vault-no-ads').is_disabled()
                            assert page.locator('.vault-pack .of-gem').all_text_contents()==['5','28','60','130','280','500']
                        assert page.evaluate('mint.wallet()')==[1,49],(lang,page.evaluate('mint.wallet()'))
                    if os.environ.get('VAULT_SHOTS') and lang=='pl':
                        out=os.environ['VAULT_SHOTS']
                        page.screenshot(path=str(Path('/tmp' if out=='1' else out)/f'mint-{w}-{mode}.png'))
                    problems=page.evaluate(GEOMETRY)
                    if problems: issues.append((w,lang,mode,problems))
            # The amount picker, also under the message that follows an exchange.
            for w,h in [(320,568),(568,320),(360,640),(640,360),(390,844),(844,390),(768,1024),(1280,768)]:
                page.set_viewport_size({'width':w,'height':h})
                page.evaluate("mint.set(137)")
                page.evaluate("mint.open()")
                settle()
                for step in ['pick','message']:
                    if step=='message':
                        tap('vault-all');tap('vault-less');tap('vault-review');tap('vault-confirm')
                        page.locator('#vault-review').wait_for()
                        assert page.evaluate('mint.wallet()')[0]==1
                        page.evaluate("mint.set(137)")
                        page.evaluate("mint.open()")
                        tap('vault-review');tap('vault-confirm')
                        page.locator('.vault-status').wait_for()
                        assert page.locator('#vault-count').get_attribute('max')=='136'
                    if os.environ.get('VAULT_SHOTS') and lang=='pl':
                        page.screenshot(path=str(Path(os.environ['VAULT_SHOTS'])/f'mint-{w}-{step}.png'))
                    problems=page.evaluate(GEOMETRY)
                    if problems: issues.append((w,lang,step,problems))
            page.evaluate("mint.set(1)")
            page.evaluate("mint.open()")
            tap('vault-review')
            tap('vault-confirm')
            page.locator('#vault-jobs').wait_for()
            assert page.evaluate('mint.wallet()')==[0,28]
            tap('vault-jobs')
            assert page.locator('#of-weekly').get_attribute('aria-pressed')=='true'
            reveal(page,'.vault-week')
            assert page.locator('.vault-week').is_visible()
            assert not errors,errors
            page.close()
        assert not issues,issues
        print('PASS weekly earnings, atomic exchange, 16 illustrations, preview locks, tier selection, event rollover, 80 layouts.')
        b.close()

if __name__=='__main__':test()
