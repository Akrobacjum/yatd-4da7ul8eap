"""Equipment, raid sources, loot and the party clock in the built game."""
from stories38 import ROOT, HOOK, SETUP
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright

SCOUT=r"""(()=>{
  testStart38();
  const ok=(v,n)=>{if(!v)throw Error(n)},count=s=>document.querySelectorAll('#card '+s).length;
  for(const type of Object.keys(HEROES)){
    const e=makeHero(type,5,5,new Set(),null,{known:[],phys:Object.keys(PHYS)[0],phobia:Object.keys(PHOBIAS)[0]});
    e.inv=[];ydPersona(e);
    openModal({type:'hero',entry:e});
    ok(count('.hs-stage .hs-cell')===6&&count('.hs-slot.vacant')===6&&count('button.hs-slot')===0,type+' empty');
    ok(count('.hs-unknown')===1&&count('.hs-meter')>=3,type+' scout');
    ok(!/NaN|undefined|\[object/.test(document.querySelector('#card').innerText),type+' text');
    closeModal();
  }
  run.wave=6;run.next=null;startBuild(true);clear38();startWave();
  while(fl.queue.length)spawnHero(fl.queue.shift());
  fl.gateOpen=true;fl.time=18;setPaused(true);
  const h=fl.heroes[0];h.inv=[
    {type:'weapon',r:2},{type:'armor',r:3,src:'guild'},{type:'boots',r:1,charges:0},
    {type:'charm',r:1,charges:2,cdUntil:23},{type:'amulet',r:2,charges:2,cursed:true},
    {type:'lantern',r:1,outUntil:22},{type:'crowbar',r:1},{type:'potion',r:2},
    {type:'potion',r:1},{type:'bomb',r:1},{type:'weapon',r:3}];
  h.gold=12;h.state='fight';h.burnUntil=21.4;h.poison=2;h.fear=h.courage/2;h.hp=h.max*.6;
  window.invBefore=JSON.stringify(h.inv);openModal({type:'hero',id:h.id,unpause:true});
  ok(count('.hs-stage button.hs-slot')===6&&count('.hs-pack button.hs-slot')===5,'bag');
  ok(count('.hs-stage .hs-flag')===4,'availability');
  ok(document.querySelector('.hs-stage [data-gear=weapon] .hs-rank').textContent==='3','higher rank');
  ok(count('.hs-slot[aria-pressed=true][data-gear=amulet]')===1,'curse first');
  return Object.keys(HEROES).length
})()"""
RAID=r"""(()=>{
  const ok=(v,n)=>{if(!v)throw Error(n)};
  ok(!paused&&invBefore===JSON.stringify(fl.heroes[0].inv),'resume / changed inventory');
  testStart38();startWave();while(fl.queue.length)spawnHero(fl.queue.shift());
  setPaused(true);fl.gateOpen=true;fl.time=12;fl.patT=11;
  const [a,b]=fl.heroes,R=fl.rooms.find(r=>r.kind==='room'),[x,y]=R.tiles[0];
  for(const h of [a,b])Object.assign(h,{tx:x,ty:y,room:R.id});
  const base=ydPatienceLimit38(),gold=extra=>({type:'loot',x,y,gold:3,...extra});
  const take=it=>{fl.items.set(key(x,y),it);return pickup(a,it)};
  const seen=gold();noticeLoot(seen,a);ok(ydLootTime38()===0,'sight');
  ok(take(seen)&&ydPatienceLimit38()===base+2&&fl.patT===11,'first treasure');
  take(gold({dropped:true}));ok(ydLootTime38()===2,'secondhand');
  for(const extra of [{body:0},{noGreed:true},{knocked:0}])ok(!ydLootStay38(a,gold(extra)),'drop');
  const plan=fl.party.plan;fl.party.plan='leave';take(gold());fl.party.plan=plan;
  ok(ydLootTime38()===2,'retreat');
  for(let i=0;i<6;i++)take(gold());
  ok(ydPatienceLimit38()===base+10&&ydLootTime38()===10,'cap');
  fl.raid=null;
  ydRaidHit(a,11,'trap','spikes','pierce');
  ydRaidHit(b,13,'trap','goblin','pierce');
  ydRaidHit(b,17,'monster','goblin','blunt');
  ydRaidHit(a,7,'burn','spikes','pierce');
  ydRaidHit(a,5,'burn','fire','fire');
  ydRaidHit(b,4,'react',null,'shock');
  ydRaidHit(b,3,'poison',null,'poison');
  ydRaidHit(a,2,'heart',null,null);
  ydRaidHit(a,1,'clash',null,null);
  ydRaidDread(a,4.2,5.1);ydRaidHeat('l',b,1,{x,y});
  const r=ydRaidRecord(),sum=(k,off=[],record=r)=>[...ydRaidSum(record,k,off).values()].reduce((a,b)=>a+b,0);
  for(const [k,v] of Object.entries({pain:63,pierce:31,traps:11,monsters:30,bleed:7,burn:5,reactions:4,venom:3,heart:2,clash:1,dread:4.2,loot:1})){
    ok(sum(k)===v&&sum(k,[0,1])===0,k+' total '+sum(k));
  }
  ok(sum('monsters',[1])===0&&sum('pain',[0])===37,'hero filter');
  const legacy={heat:{p:[42,7],b:[44,3]}};
  ok(sum('pain',[0,1],legacy)===10&&sum('monsters',[],legacy)===0,'legacy');
  ok(ydSaveRaid()&&resumeRun()&&ydLootTime38()===10&&sum('pain',[],ydRaidRecord())===63,'resume raid');
  setPaused(true);ydOpenRaidMap([{wave:1,raid:r,time:12}],1,()=>closeModal());
  return [base,ydPatienceLimit38(),sum('pain')];
})()"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    path=Path(work)/'sheet.html'
    path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for lang in ['pl-PL','en-US']:
        p=b.new_page(locale=lang,has_touch=True,viewport=dict(width=390,height=844))
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.route('https://**',lambda route:route.abort())
        p.goto(path.as_uri())
        print(lang,'scouts',p.evaluate('code=>probe38(code)',SCOUT))
        for w,h in [(320,568),(390,844),(844,390),(1180,774)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.locator('.hs-list').evaluate('n=>n.scrollTop=0')
            p.locator('.hs-stage [data-gear=armor]').tap()
            p.wait_for_timeout(650)
            assert p.locator('.hs-item').evaluate("""n=>{
              const a=n.getBoundingClientRect(),b=n.closest('.hs-list').getBoundingClientRect();
              return a.top>=b.top-1&&a.bottom<=b.bottom+1&&n.innerText.includes('3')
            }"""),(lang,w,'equipment description')
            p.locator('.hs-pack [data-gear=bomb]').tap()
            assert p.locator('.hs-slot[aria-pressed=true]').get_attribute('data-gear')=='bomb'
            assert p.evaluate("""()=>{
              const list=document.querySelector('.hs-list');
              for(const d of list.querySelectorAll('details'))d.open=true;
              list.scrollTop=list.scrollHeight;
              return list.clientWidth>=list.scrollWidth-1&&list.getBoundingClientRect().bottom>=list.lastChild.getBoundingClientRect().bottom-1
            }"""),(lang,w,'scroll')
        p.locator('#yd-hero-close').click()
        print(lang,'clock and damage',p.evaluate('code=>probe38(code)',RAID))
        for view in ['traps','monsters','bleed','burn','venom','reactions','heart','clash','dread','loot']:
            p.locator('#rm-'+view).click()
            assert p.locator('#rm-'+view).get_attribute('aria-pressed')=='true'
        assert not errors,errors
        p.close()
    b.close()
