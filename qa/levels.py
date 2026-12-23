"""Levels II and III of traps and monsters, bought with Crowns in the research tree.
Run python build.py, then python qa/levels.py [folder for screenshots].
"""
import os, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = r"""
window.levelCheck={
  logic(){
    const ok=(v,m)=>{if(!v)throw Error(m)}, key0=ydOfficeKey(false);
    const load=raw=>{ydProfiles.clear();if(raw)localStorage.setItem(key0,JSON.stringify(raw));else localStorage.removeItem(key0);return ydReadProfile()};
    const rank=id=>ydRankOf(ydReadProfile(),id);
    // Somebody new: the kit has all levels, a purchase starts at level I.
    let p=load(null);p.coins=500;
    ok(['spikes','arrows','goblin'].every(id=>rank(id)===3)&&rank('web')===0&&rank('loot')===0,'starting kit');
    ok(!ydBuyRank('web').ok&&!ydBuyRank('spikes').ok&&!ydBuyRank('loot').ok&&p.coins===500,'nothing to buy');
    ok(ydBuy('web').ok&&rank('web')===1,'level I with the project');
    ok(!ydBuyRank('web',2).ok&&p.coins===484,'stale quote');
    ok(ydBuyRank('web',1).ok&&rank('web')===2&&p.coins===480,'level II price');
    ok(ydBuyRank('web',2).ok&&rank('web')===3&&p.coins===472,'level III price');
    ok(!ydBuyRank('web').ok&&p.coins===472,'no level IV');
    ok(ydBuy('archer').ok,'archer');
    ydProfiles.clear();ok(rank('web')===3&&rank('archer')===1&&rank('goblin')===3,'kept over a reload');
    p=ydReadProfile();p.coins=3;ok(!ydBuyRank('archer').ok&&p.coins===3,'too few crowns');
    // An office from before: everything owned keeps its levels, new purchases do not.
    p=load({coins:500,owned:['demon','web'],workshop:{forge:1}});
    ok(rank('demon')===3&&rank('web')===3&&p.workshop.forge===1,'old office keeps levels');
    ok(ydBuy('archer').ok&&rank('archer')===1,'new purchase in an old office');
    ydProfiles.clear();ok(rank('demon')===3&&rank('archer')===1,'kept once');
    load({coins:1,owned:['web'],workshop:{levels:{web:99,spikes:2,loot:3,nope:2}}});
    ok(JSON.stringify(ydReadProfile().workshop.levels)==='{"web":3}','cleaned levels');
    // Every price is a share of the project's own.
    let sum=0;
    for(const o of YD_STOCK){
      const a=ydRankPrice(o.id,2),b=ydRankPrice(o.id,3);sum+=a+b;
      ok(ACTIVE[o.id]&&o.price?a===Math.ceil(o.price*.25)&&b===Math.ceil(o.price*.5):!a&&!b,'price '+o.id);
    }
    // A cloud copy keeps the levels.
    load({coins:5,owned:['web'],workshop:{levels:{web:2}},progressVersion:2,collectionImported:true});ydStore();
    ok(ydCloudSnapshot().office.workshop.levels.web===2,'cloud copy');
    // A contract that needs level III waits for it.
    const job=YD_JOBS.get('throw');
    p=load({owned:['ogre'],bestWave:9,workshop:{levels:{}}});ok(!ydJobAvailable(job,p),'contract too early');
    p=load({owned:['ogre'],bestWave:9,workshop:{levels:{ogre:3}}});ok(ydJobAvailable(job,p),'contract ready');
    return sum;
  },
  run(){
    const ok=(v,m)=>{if(!v)throw Error(m)};
    const close=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()};
    ydProfiles.clear();localStorage.setItem(ydOfficeKey(false),JSON.stringify({owned:['web','archer'],coins:900,workshop:{levels:{web:2}}}));
    close();userStarted=true;newRun(false);close();
    ok(!ydBuyRank('archer').ok,'no purchase during a run');
    const path=shortestPath(),put=t=>{fl.essence=999;const s=startTrapSpot(t,path,.1,.9);ok(s&&tryPlace(t,...s),'place '+t);return fl.items.get(key(...s))};
    const web=put('web'),archer=put('archer'),spikes=put('spikes');fl.essence=999;
    ok(!upgradeItem(archer)&&!canUpgradeNow(archer)&&fl.essence===999,'locked II');
    tapUpgrade(archer);ok((archer.lvl||1)===1&&fl.essence===999,'locked tap');
    ok(upgradeItem(web)&&web.lvl===2&&!upgradeItem(web,'A')&&!canUpgradeNow(web),'locked III');
    ok(upgradeItem(spikes)&&upgradeItem(spikes,'B')&&spikes.lvl===3,'kit goes to III');
    ok(!upgradeAll(archer,'A'),'locked group');
    window.levelItem=key(archer.x,archer.y);
    // The office changed in another tab: the run keeps its own list.
    ydReadProfile().workshop.levels.archer=3;ok(!canUpgradeNow(archer),'frozen for the run');
    // A run saved by an older version has no list at all.
    const list=run.benefits.levels;delete run.benefits.levels;ok(canUpgradeNow(archer)&&canUpgradeNow(web),'older run');run.benefits.levels=list;
    return true;
  },
  card(){closeModal();openModal({type:'item',k:window.levelItem})},
  tree(id,levels,coins){
    closeModal();userStarted=false;run.over=true;
    ydProfiles.clear();localStorage.setItem(ydOfficeKey(false),JSON.stringify({coins,owned:Object.keys(levels),workshop:{levels}}));
    document.querySelector('#overlay').classList.add('home');
    openModal({type:'start'});ydTech(document.querySelector('#card'),id,()=>{});
  }
};
"""
OVERFLOW = """()=>[...document.querySelectorAll('.tech-node,.tech-detail,.tech-status,.tech-footer button,.tech-name,.tech-cost,.tech-rank')]
  .filter(e=>e.offsetWidth&&(e.scrollWidth>e.offsetWidth+2||e.scrollHeight>e.offsetHeight+2)).map(e=>e.id||e.className+':'+e.textContent)
  .concat([...document.querySelectorAll('.tech-node')].filter(n=>{const p=n.querySelector('.tech-pips'),c=n.querySelector('.tech-cost');if(!p)return false;
    const a=p.getBoundingClientRect(),b=c.getBoundingClientRect();return a.right>b.left&&a.bottom>b.top&&a.top<b.bottom&&a.left<b.right}).map(n=>'pips over price '+n.id))"""
OWN = {'web':3,'k_spider':1,'trapdoor':2,'fire':1,'pendulum':1,'bolt':1,'flood':1,'archer':2,'ogre':1,'rats':3,'skeleton':1,'shaman':1,'portrait':1,'bones':2,'ghost':1}

def test(shots=None):
    game=(ROOT/'index.html').read_text(encoding='utf8'); assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'; file.write_text(game.replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox']); bad=[]
        for lang in ('pl','en'):
            for name,w,h in (('komputer',1440,900),('telefon',390,844),('telefon-poziomo',844,390),('maly',360,640)):
                ctx=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,device_scale_factor=2 if shots else 1)
                p=ctx.new_page(); errors=[]; p.on('pageerror',lambda e:errors.append(str(e)))
                p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')"); p.goto(file.as_uri())
                if name=='komputer': print(lang,'levels cost',p.evaluate('levelCheck.logic()'))
                p.evaluate('levelCheck.run()'); p.evaluate('levelCheck.card()'); p.wait_for_timeout(300)
                assert p.locator('#sheet-locked').count()==1 and p.locator('#sheet-upgrade').count()==0
                if shots and lang=='pl': p.screenshot(path=f'{shots}/{name}-karta.png')
                for tab,item in ((0,'trapdoor'),(1,'ogre'),(2,'bones')):
                    p.evaluate('([i,l])=>levelCheck.tree(i,l,140)',[item,OWN]); p.wait_for_timeout(500)
                    bad+=[(lang,name,item,x) for x in p.evaluate(OVERFLOW)]
                    if shots and lang=='pl': p.screenshot(path=f'{shots}/{name}-drzewo-{tab+1}.png')
                before=p.evaluate("ydText=>document.querySelector('#tech-action').textContent",0)
                assert 'III' in before, before
                p.locator('#tech-action').click(); p.wait_for_timeout(100)
                assert p.locator('#tech-action').is_disabled() and p.locator('#tech-bones .tech-pips .on').count()==3
                assert not errors, errors
                ctx.close()
        b.close()
        assert not bad, bad
    print('Levels OK')

if __name__=='__main__': test(sys.argv[1] if len(sys.argv)>1 else None)
