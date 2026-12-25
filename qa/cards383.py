"""Card economy, active room rules and casualty accounting for 0.38.2 RC3."""
from stories38 import ROOT, HOOK, SETUP
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, os

CASES=r"""(()=>{
  const checks=[],ok=(v,label)=>{if(!v)throw Error(label);checks.push(label)};
  const equal=(a,b)=>Math.abs(a-b)<1e-7;
  const setup=(deck=[],stars=[])=>{
    testStart38();run.freePicks=0;run.wave=4;run.next=null;startBuild(true);clear38();
    fl.essence=800;run.deck=deck;run.stash=[];run.fused=stars;run.stacks={};recomputeMods();shopRefresh(true);
  };
  const buy=(id,k='d')=>{run.shop.ids=[id];return shopBuy(0,k)};
  const begin=()=>{saveRun('build');startWave();clear38();if(!trayIsOpen())setTrayOpen(true,true)};
  const finish=()=>{fl.fed=hungerNeed(run.wave);fl.score=fl.fed;finishWave()};
  const tile=(r,t='goblin')=>r.tiles.find(([x,y])=>canPlace(t,x,y));
  setup(['broker','pawnshop'],['broker','pawnshop']);
  const start=fl.essence;
  for(let i=0;i<5;i++){
    for(const [j,id] of run.shop.ids.entries()){
      const u=UPG[id];if(!u||u.kind!=='card'||isGift(id)||ownsCard(id))continue;
      const price=priceOf(u),ok=shopBuy(j,'d');if(ok!=='ok')continue;
      const sold=ydTradeCard('d',run.deck.indexOf(id),id);
      if(sold>price||sold==null)throw Error('arbitrage '+id)
    }
    shopReroll(false,false)
  }
  ok(fl.essence<start,'five offers never create resale profit');
  const before=fl.essence;
  buy('hunger','s');buy('hunger');const paid=before-fl.essence;
  const rerolled=shopReroll(false,false);
  ok(rerolled&&isFused('hunger')&&equal(sellFor('hunger'),paid),'two new copies capped after refresh');
  ok(saveRun('build')&&resumeRun()&&equal(sellFor('hunger'),paid),'resale after loading');
  clear38();
  const got=ydTradeCard('s',0,'hunger');
  ok(equal(got,paid)&&!isFused('hunger')&&!ownsCard('hunger'),'correct fused sale');
  run.freePicks=1;buy('hunger');
  ok(ydTradeCard('d',run.deck.indexOf('hunger'),'hunger')===0&&!ownsCard('hunger'),'free pick can be removed at zero');
  setup(['broker','pawnshop','hunger'],['broker','pawnshop']);
  const old=sellFor('hunger'), extra=priceOf(UPG.hunger);
  buy('hunger');
  ok(old>extra&&sellFor('hunger')===old+extra,'merchant effect only for older copy');
  run.wave++;shopRefresh(true);
  ok(sellFor('hunger')===old*2,'normal value after next wave');
  setup(['broker','pawnshop','dcBargain'],['broker','pawnshop']);
  run.shop.rerolls=2;
  run.benefits={...run.benefits,frames:['storyrumor6'],albums:{deck:3}};
  recomputeMods();
  const prior=fl.essence;buy('storyrumor6');
  ok(equal(fl.essence,prior)&&ydTradeCard('d',run.deck.indexOf('storyrumor6'),'storyrumor6')===0,'framed discount covers the cost without gain');
  setup(['hunger']);run.stacks.hunger=5;
  ok(moveCard('d',0,'s',0)&&!mods.hunger&&run.stacks.hunger===5,'pause counter in stash');
  ok(moveCard('s',0,'d',0)&&mods.hunger===1&&run.stacks.hunger===5,'restore growing card');
  moveCard('d',0,'s',0);ydTradeCard('s',0,'hunger');
  ok(run.stacks.hunger==null,'reset counter on permanent sale');
  setup(['deepstash']);run.stash=['hunger','broker','pawnshop','luckydraw','bank'];
  ydTradeCard('d',0,'deepstash');openModal({type:'shop'});
  ok(stashCap()===3&&document.querySelectorAll('#card .stash-zone .slot').length===5,'show all excess slots');
  clear38();
  ok(buy('spikes','s')==='full'&&moveCard('s',4,'d',0)&&run.deck[0]==='bank','withdraw while over capacity');
  setup(['warden']);
  ok(!cardFit(UPG.copyist).ok&&!cardFit(UPG.soulmirror).ok,'no copy target when only gifts are present');
  setup(['copyist','storyfind6'],['storyfind6']);
  const silt=()=>{const h={gold:2,stamina:100,id:0};ydStoryDig38(h,{visitors:[0]});return 100-h.stamina};
  ok(equal(silt(),33),'copyist adds full base to fused silt');
  moveCard('d',0,'s',0);ok(equal(silt(),25),'fused silt without copy');
  setup(['storyorder1','storyorder2','storyfind1','storyrumor6']);
  run.benefits={...run.benefits,frames:run.deck.slice(),albums:{deck:3}};
  recomputeMods();run.goal38=null;fl.crystalLost=false;
  fl.heroes=[{dead:true,entry:{agent38:true}}];run.plan38={first:4,last:4,step:4,holds:0};
  const wallet=fl.essence;ydWorldEnd();
  ok(equal(fl.essence-wallet,7*1.035),'seal and agent preserve fractions');
  const k=Object.keys(run.finds38)[0],bal=fl.essence;
  ydUncover38(k);
  ok(equal(fl.essence-bal,4*1.035),'framed find preserves fractions');
  clear38();
  const reports=[{type:'goblin',n:4}];ydStoryReport38(reports);
  ok(reports[0].n===3&&equal(ydBindingEssence('storyrumor6'),1.4),'whole counts use binding compensation');
  setup(['warden']);
  const inside=fl.rooms[fl.heart.room],p=tile(inside);
  tryPlace('goblin',...p);begin();
  const it=fl.items.get(key(...p));
  ok(it.max===182&&it.hp===182,'warden max matches current');
  it.hp-=30;
  const ratio=it.hp/it.max;
  ok(itemBack(it)===3,'wound reduces refund');
  const outside=fl.rooms.find(r=>r.kind==='room'&&r.id!==fl.heart.room&&tile(r));
  const q=tile(outside);
  ok(moveItem(it,...q)&&it.max===140&&equal(it.hp/it.max,ratio),'move out with wounds');
  ok(moveItem(it,...p)&&it.max===182&&equal(it.hp,152),'move back with wounds');
  ok(removeItem(it)===3&&tryPlace('goblin',...p)&&fl.items.get(key(...p)).max===182,'replacement gets warden');
  const m=fl.items.get(key(...p));m.hp=m.max*.5;
  ok(upgradeItem(m)&&equal(m.hp/m.max,.5),'upgrade preserves health ratio');
  const max=m.max;
  ok(ydSaveRaid()&&resumeRun()&&fl.items.get(key(...p)).max===max,'resuming does not compound');
  clear38();finish();run.wave=5;startBuild(true);clear38();begin();
  ok(fl.items.get(key(...p)).max===max,'next wave does not compound');
  setup();
  const t=Object.keys(BUILDINGS).find(t=>fl.rooms.filter(r=>r.kind==='room').some(r=>tile(r,t)));
  add38(t);
  const a=[...fl.items.values()].find(m=>m.type===t),r=fl.rooms[roomOf(a.x,a.y)],spot=tile(r);
  const cell=run.layout.cells.get(r.key);cell.lvl=r.lvl=3;cell.rt='crypt';r.rt='crypt';
  tryPlace('goblin',...spot);
  const empty=tile(r);
  run.sacked38={wave:run.wave,room:r.key};begin();
  ok(!inB(t,r.id)&&!r.rt&&a.disabled,'inactive room at start');
  const funds=fl.essence;
  ok(empty&&!canPlace('goblin',...empty)&&!tryPlace('goblin',...empty)&&fl.essence===funds,'no building in wrecked room');
  const marker=toolMarkers('dig').find(x=>!toolBlock(x));
  ok(marker&&applyTool(marker)&&!inB(t,r.id)&&!fl.rooms[r.id].rt,'map rebuild keeps room inactive');
  clear38();ok(ydSaveRaid()&&resumeRun()&&!inB(t,r.id)&&!fl.rooms[r.id].rt,'resume inactive room');
  clear38();finish();
  ok(!fl.stats.revived&&!run.revive,'no hunger for wrecked room');
  setup();add38('rats');add38('goblin');add38('goblin');
  const rat=[...fl.items.values()].find(m=>m.type==='rats'),[v,other]=[...fl.items.values()].filter(m=>m.type==='goblin');
  rat.grow=1;rat.baseMax=rat.max;rat.max=Math.round(1.8*rat.baseMax);
  rat.off38=v.off38=run.wave;begin();
  ok(!rat.down&&!v.down&&v.disabled&&v.hp===0,'inactive is distinct from fallen');
  other.hp=0;other.down=true;finish();
  ok(rat.grow===1&&fl.stats.revived===1&&run.revive.n===1,'only the actual casualty increases hunger');
  return checks
})()"""

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path=Path(work)/'cards.html'
        path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang in ['pl-PL','en-US']:
            p=browser.new_page(locale=lang,viewport=dict(width=320,height=568))
            p.route('https://**',lambda route:route.abort())
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(path.as_uri())
            print(lang,p.evaluate('code=>probe38(code)',CASES))
            assert not errors,errors
            p.close()
        browser.close()
