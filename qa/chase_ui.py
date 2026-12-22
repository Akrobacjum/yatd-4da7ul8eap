"""Career filters and the action label during an interrupted theft of the Heart.

After build.py run CHROMIUM=/path/to/chromium python qa/chase_ui.py.
Optionally set YATD_SCREENSHOTS to export staged captures of the actual UI.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_SCREENSHOTS')
HOOK = '  // An example dungeon sits behind'
VIEWPORTS = [(320,568),(568,320),(390,844),(844,390)]
FIXTURE = r"""
window.testCareer=()=>{
  const p=ydReadProfile();
  const prize=ydQuests(p,false).find(q=>q.ruby&&q.group==='torment');
  p.career[prize.id]=prize.goal;
  window.testPrize=()=>[prize.id,ydStore().coins,ydStore().premium];
  p.career.c_goblin=7;
  p.career.c_spider=4;
  p.claimed.push('c_archer');
  ydSaveProfile(p,false);
  return ydQuests(p,false).map(q=>[q.id,q.group,q.done,q.progress,q.difficulty,q.ruby]);
};
window.testRaid=()=>{
  let seed=7110;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  window.pinTest=true;
  const dismiss=()=>{ for(let i=0; modalKind && i<15;i++)closeModal() };
  dismiss(); userStarted=true; newRun(false);dismiss();
  startWave();finishWave();dismiss();afterSummary();dismiss();
  const path=shortestPath();
  startWave();dismiss();
  fl.heroes=[];fl.queue=[];fl.gateOpen=true;fl.time=8;
  const place=(h,a)=>{const [x,y]=a;Object.assign(h,{x,y,tx:x,ty:y,room:roomOf(x,y),nx:null,ny:null,prog:0,path:[],state:'walk'})};
  const names=new Set();
  const spawn=(type,a)=>{
    spawnHero(makeHero(type,6,2,names));
    const h=fl.heroes.at(-1);
    Object.assign(h,{stamina:60,winded:false,trait:null,hp:500,max:500,shield:0,shieldUpUntil:-1,fear:0,courage:500});
    place(h,a);return h;
  };
  const first=spawn('thief',path.at(-1)),second=spawn('warrior',path.at(-2));
  // Stand on opposite sides of the same approach when space permits.
  for(const [dx,dy] of DIRS){
    const x=first.x+dx,y=first.y+dy;
    if(passable(x,y)&&dx-dy>0){place(second,[x,y]);break}
  }
  function show(){
    for(let i=0;i<42;i++){realNow+=.05;trayTick(.05);autoCam(.05)}
    updateHud();resize();draw();
    const h=carrierOf(),b=$('#btn-action');
    if(h){
      const distances=bfs(h.x,h.y,{noDanger:true}).dist,paths=exitGoals().map(i=>distances[i]).filter(x=>x>=0);
      const n=paths.length?Math.min(...paths):-1;
      if(n!==ydStepsOut(h))throw Error('wrong tile count '+n+' vs '+ydStepsOut(h));
    }
    return [b.dataset.chase||null,b.innerText,h?.nm[0],paused,h?ydStepsOut(h):null];
  }
  window.chaseAction=k=>{
    switch(k){
      case 'pry':fl.party.steal=.5*stealNeed();break;
      case 'take':takeCrystal([first]);break;
      case 'tick':speechClock+=.23;shake=0;break;
      case 'pass':
        fl.time+=1;first.hp=100;handThink(first,[first,second],finOf(fl.party));
        if(!second.crystal)throw Error('handoff failed');
        break;
      case 'late':fl.time+=2.1;break;
      case 'pin':setStatus(second,'root',1.25,'tracker');break;
      case 'blocked':
        for(const d of fl.doors.values())d.closedUntil=fl.time+1;
        fl.time+=.45;break;
      case 'reopen':fl.time+=.65;break;
      case 'breach':fl.time+=2;fl.breach={x:second.x,y:second.y};break;
      case 'restore':fl.time+=.5;fl.breach=null;break;
      case 'near':place(second,path[2]);break;
      case 'rescue':crystalReturns(second);break;
      case 'idle':fl.time+=3;break;
      case 'again':takeCrystal([first]);break;
      case 'exit':place(first,[fl.ent.x,fl.ent.y]);fl.time+=2;heroExit(first);break;
      case 'summary':finishWave();return [fl.stats.lastChaseSeconds,fl.stats.chaseSeconds];
    }
    return show();
  };
  setTrayOpen(false);updateTray();resize();updateAction();return show();
};
"""
CHECK = r"""selectors=>{
  let bad=[];
  for(const node of document.querySelectorAll(selectors)){
    const r=node.getBoundingClientRect();
    const top=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
    if(!node.contains(top)||r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||
      node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+2)
      bad.push([node.id||node.className||node.tagName,top?.tagName,r.top,r.bottom,node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight]);
  }
  return bad;
}"""


def run():
    source=(ROOT/'index.html').read_text(encoding='utf8')
    assert source.count(HOOK)==1
    source=source.replace('function frame(now) {','function frame(now) {if(window.pinTest)return;')
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(source.replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang in ('pl','en'):
            p=b.new_page(viewport=dict(width=390,height=844),locale=lang,has_touch=True,is_mobile=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack or str(e)))
            p.route('https://**',lambda route:route.abort())
            p.set_default_timeout(6000)
            p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined")
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(file.as_uri());p.evaluate('document.fonts.ready')
            p.tap('#yd-start');local_welcome(p, tap=True);p.tap('#yd-news-go');p.tap('#yd-skip-intro')
            jobs=p.evaluate('testCareer()')
            p.tap('#yd-contracts');p.tap('#of-quests')
            assert len(jobs)>=300 and len(set(q[0] for q in jobs))==len(jobs)
            levels=p.locator('.of-career-bar select').first
            state=p.locator('.of-career-bar select').last
            def shot(stage,w):
                if OUT and lang=='pl':
                    Path(OUT).mkdir(exist_ok=True,parents=True)
                    p.screenshot(path=str(Path(OUT)/f'{stage}-{w}.png'))

            def check(stage,w,selectors):
                bad=p.evaluate(CHECK,selectors)
                if bad:shot(stage,w);errors.append((stage,w,bad))
                assert not errors,errors

            def ids():
                cards=p.locator('[data-career]')
                more=p.locator('.of-show-more')
                while more.count():
                    before=cards.count()
                    assert before<len(jobs)
                    more.evaluate('node=>node.click()')
                    assert cards.count()>before
                result=cards.evaluate_all('nodes=>nodes.map(q=>q.dataset.career)')
                assert len(result)==len(set(result))
                return result

            def group(k):
                selector='#of-group-'+k
                p.tap(selector)
                assert p.locator(selector).get_attribute('aria-pressed')=='true'

            groups=sorted(set(q[1] for q in jobs))
            assert len(groups)>=12
            assert p.locator('[data-career]').count()<len(jobs)
            p.tap('.of-show-more')
            assert set(ids())=={q[0] for q in jobs}
            for k in groups:
                group(k)
                assert set(ids())=={q[0] for q in jobs if k==q[1]}
            # The last category must remain visible after rotating a wide phone.
            group('oddities')
            for w,h in [(844,390),(320,568),(390,844)]:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(225)
                check('category',w,'.of-rail [aria-pressed=true],.of-shift')
            group('all')
            for k in ['1','2','3','4','ruby']:
                levels.select_option(k)
                expected={q[0] for q in jobs if (q[5] if k=='ruby' else str(q[4])==k)}
                assert expected and set(ids())==expected,k
            prize,coins,gems=p.evaluate('testPrize()')
            state.select_option('ready')
            assert ids()==[prize]
            claim=p.locator('.of-claim')
            assert claim.locator('.of-gem').inner_text().strip()=='+1'
            claim.tap()
            p.locator('.of-reward-flight').first.wait_for(state='detached')
            assert p.evaluate('testPrize()')==[prize,coins,gems+1]
            state.select_option('done')
            assert ids()==[prize]
            levels.select_option('')
            state.select_option('')
            group('monsters')
            for k in ['started','todo','done','']:
                state.select_option(k)
                assert set(ids())=={i for i,g,d,v,_,_ in jobs if g=='monsters' and
                    {'started':v>0 and not d,'todo':not d,'done':d,'':True}[k]}
            assert ids()[0]=='c_goblin' and ids()[-1]=='c_archer'
            for w,h in VIEWPORTS:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(225)
                check('career',w,'.of-career-bar select,.of-periods button,#yd-back')
                assert p.evaluate("()=>[...document.querySelectorAll('[data-career]')].every(e=>e.scrollWidth<=e.clientWidth+1)")
                shot('career',w)
            if OUT and lang=='pl':
                for mode in ('oddities','combos','chase'):
                    group(mode)
                    p.set_viewport_size(dict(width=390,height=844));p.wait_for_timeout(250)
                    shot('career-'+mode,390)
                group('monsters')
            p.tap('#of-weekly')
            assert not levels.count() and not p.locator('#of-group-monsters').count()
            p.tap('#of-quests')
            assert p.locator('#of-group-monsters').get_attribute('aria-pressed')=='true'
            p.tap('#yd-back')
            assert p.evaluate('testRaid()')[0] is None
            def act(stage):
                return p.evaluate('k=>chaseAction(k)',stage)
            for w,h in VIEWPORTS:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(140)
                if w!=320:p.evaluate('testRaid()')
                s=act('pry')
                assert s[0]=='pry' and '50%' in s[1],s
                check('pry',w,'#btn-action,#btn-action small,#tray-toggle')
                s=act('take')
                assert s[0]=='carry' and s[2] in s[1] and s[4]>5,s
                if OUT and lang=='pl':p.locator('#banner').wait_for(state='hidden')
                p.wait_for_timeout(250);act('tick')
                check('carry',w,'#btn-action,#btn-action small,#tray-toggle')
                shot('chase',w)
                p.tap('#tray-toggle')
                s=act('pause');assert s[0] is None and s[3],s
                p.tap('#tray-toggle')
                s=act('resume');assert s[0]=='carry' and not s[3],s
                s=act('pass');assert s[0]=='carry' and s[2] in s[1] and ('Podanie' if lang=='pl' else 'Pass') in s[1],s
                check('pass',w,'#btn-action,#btn-action small,#tray-toggle')
                s=act('late');assert ('Pościg' if lang=='pl' else 'Chase') in s[1],s
                s=act('pin');assert ('Spętanie' if lang=='pl' else 'Rooted') in s[1],s
                s=act('blocked');assert s[4]==-1 and ('zamknięta' if lang=='pl' else 'blocked') in s[1],s
                check('blocked',w,'#btn-action,#btn-action small,#tray-toggle')
                assert act('reopen')[4]>5
                s=act('breach');assert s[0]=='danger' and s[4]==0,s
                assert act('restore')[0]=='carry'
                s=act('near');assert s[0]=='danger' and s[4]==3,s
                s=act('rescue')
                assert s[0]=='saved' and ('Serce wróciło' if lang=='pl' else 'Heart returned') in s[1],s
                check('rescue',w,'#btn-action,#btn-action small,#tray-toggle')
                assert act('idle')[0] is None
                assert act('again')[0]=='carry'
                s=act('exit')
                assert s[0]=='danger' and s[2] is None and ('Serce skradzione' if lang=='pl' else 'Heart stolen') in s[1],s
                check('exit',w,'#btn-action,#btn-action small,#tray-toggle')
                s=act('summary')
                assert s==[2,8.7],s
                print(lang,w,'career, chase, pause, handoff, breach, recovery and theft OK',flush=True)
            assert not errors,errors
            p.close()
        b.close()

if __name__=='__main__':run()
