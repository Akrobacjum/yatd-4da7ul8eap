"""Full play catalogue, Heart builds, unlocks, timed effects and raid saves."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testExpansion=()=>{
  let n=0,seed=5210;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function check(v,k){if(!v)throw Error(k);n++}
  function near(a,b,k){check(Math.abs(a-b)<1e-6,k+' '+a+' vs '+b)}
  function dismiss(){for(let i=0;i<20 && modalKind;i++)closeModal()}
  dismiss(); clearSave(); userStarted=true;
  Object.assign(window.YD,{demo:false,mode:'auto'});
  newRun(false,4);dismiss();run.wave=2;startBuild();dismiss();run.omens={};
  const cards=UPGRADES.filter(u=>['card','instant'].includes(u.kind)),gifts=cards.filter(u=>u.group==='heart');
  check(cards.length===462&&YD_COLLECTIBLE.size===462,'catalogue '+cards.length);
  check(gifts.length===86&&gifts.filter(u=>isGift(u.id)).length===77,'gift pool');
  check(cards.filter(u=>u.kind==='card').length===450,'permanent cards');
  check(cards.filter(u=>u.addon).length===286,'expansion size');
  for(const u of cards)check(!!ydCardMotif(u),'missing theme '+u.id);
  for(const u of cards.filter(u=>u.addon)){
    check(cards.filter(v=>v.name.toLowerCase()===u.name.toLowerCase()).length===1,'duplicate '+u.name);
    check(u.text&&u.name&&u.tag&&ydThemes[u.theme]&&u.plate&&UPG[u.id]===u,'metadata '+u.id);
    check([...(u.needs||[]),...(u.all||[]),...(typeof u.req==='string'?[u.req]:[])].every(t=>ITEMS[t]),'missing item '+u.id);
    if(u.kind==='card'){
      const m=freshMods();u.apply(m);check(m[u.id]>0&&isFinite(m[u.id]),'effect '+u.id);
      if(!u.unique){const f=freshMods();fuseApply(u,f);near(f[u.id],m[u.id]*fusePow(u),'fuse '+u.id)}
    }
  }
  run.tutorial=true;
  check(!cards.some(u=>u.addon&&reqOk(u)),'guided pool');
  run.tutorial=false;run.stage=4;run.unlocked=new Set(Object.keys(ITEMS));
  run.deck=['dfPortions','dhPendulum'];run.fused=[];run.stash=['dbStand'];run.famLv={beast:2,fire:1};
  run.benefits=null;recomputeMods();
  check(deckUsed()===1&&ydAffinities().has('pain'),'gifts and theme');
  const offered=new Set();
  for(let i=0;i<700;i++){
    run.heartPicks=[{lv:i%2?3:2}];
    const hp=heartOffer(),xs=hp.ids,shop=shopRoll();
    check(xs.length===3&&xs.every(id=>UPG[id].group==='heart')&&new Set(xs).size===3,'gift roll');
    check(shop.length===4&&shop.every(id=>UPG[id].group!=='heart')&&new Set(shop).size===4,'shop roll');
    check(hp===heartOffer()&&(!hp.regrow||xs[0]==='regrow'),'stable gift');
    xs.forEach(id=>offered.add(id));
  }
  for(const u of gifts.filter(u=>u.addon))check(offered.has(u.id),'unreachable '+u.id);
  function take(id){
    run.heartPicks=[{lv:2,regrow:false,ids:[id]}];
    check(heartTake(0)==='ok','take '+id);
  }
  run.shop.ids[0]='dfPortions';
  take('dhSmith');check(!run.shop.ids.includes('dfPortions')&&run.shop.ids[0],'no stale third copy');
  check(isFused('dfPortions')&&!isFused('dhPendulum'),'smith');
  take('dhScribe');check(run.famLv.fire===2&&run.famLv.beast===2,'scribe');
  const prev=run.freePicks||0;run.shop.rerolls=2;
  take('dhToken');check(run.freePicks===prev+1&&!run.shop.rerolls,'token');
  run.satiety=0;run.heartUpWave=run.wave;
  const next=run.next;run.next=[{returning:true}];take('dhToast');near(run.satiety,14,'toast');run.next=next;
  take('dhCache');near(run.satiety,22,'cache');
  take('dhTuning');near(run.satiety,32,'tuning');
  take('dhSmith');near(run.freePicks,prev+2,'stale target');
  take('dhNurse');check(deckUsed()===1&&mods.dhNurse>0,'slot free');
  run.heartPicks=[{lv:2,regrow:false,ids:['dhNurse']}];
  check(heartTake(0)==='fused'&&mods.dhNurse>.3&&deckUsed()===1,'gift fusion');
  run.fused=[];run.deck=['dhNurse','dhPendulum','dhCrucible','dhWinding','dhBell'];run.satiety=0;
  recomputeMods();check(saveRun('build'),'checkpoint');
  startWave();dismiss();fl.time=3;fl.queue=[];fl.gateOpen=true;
  fl.heroes=[];fl.items.clear();fl.objects.clear();
  const room=fl.rooms.find(o=>o.kind==='room'&&o.dist===0)||fl.rooms.find(o=>o.kind==='room');
  const [x,y]=room.tiles[0],trap={type:'spikes',x,y,cd:12,lvl:1};fl.items.set(key(x,y),trap);
  const hero=()=>{
    spawnHero(makeHero('warrior',5,run.wave,new Set()));
    return Object.assign(fl.heroes.at(-1),{inv:[],room:room.id,trait:null,hp:20,max:100,hpK:1,
      shield:0,shieldUpUntil:-1,fear:50,courage:100,phobia:null,phys:null,returning:false});
  }
  let h=hero();
  tormentTick(h,9.9);near(h.hp,20,'no early heal');
  tormentTick(h,5.2);near(h.hp,32,'10 s');near(run.satiety,2,'15 s');
  ydDhReaction(h);ydDhReaction(h);near(run.satiety,5,'single reaction per visitor');
  check(ydSaveRaid(),'raid save');const snap=ydCloudSnapshot();check(snap.raid,'snapshot');ydCheckSnapshot(snap);
  check(ydRestoreRaid(loadSave()),'resume');
  h=fl.heroes[0];ydDhReaction(h);tormentTick(h,10.1);
  near(run.satiety,5,'do not replay');near(h.hp,32,'do not heal twice');near(ydDhPace(h),.65,'bell at 25');
  const t=fl.items.get(key(x,y));near(t.cd,9,'20 s');
  fl.time+=5;near(ydDhPace(h),1,'bell ends');
  function use(...ids){mods=freshMods();for(const id of ids)UPG['dh'+id].apply(mods)}
  fl.needNow=20;fl.needFor=run.wave;fl.fed=0;
  use('Lull','Veil');near(ydDhDamage(h,100,'trap'),65.6,'layered');near(ydDhDamage(h,100,'poison'),100,'status');
  near(ydDhDread(h,100,false),120,'lull');near(ydDhDread(h,100,true),118,'veil');
  use('Lantern','Hour','Ribs','BeaconDeep');
  fl.rooms[h.room].dist=3;near(ydDhFear(h,100),145,'depth and time');near(ydDhDread(h,100,false),118,'ribs');
  near(ydDhCast(t),1.15,'deep trap');
  use('Scent','Torch','Echoes','Coin','Vow','Ritual','Mirror');
  Object.assign(h,{poison:1,burnUntil:fl.time+5,returning:true,loot:1,rootUntil:fl.time+3});
  fl.combo=3;fl.lastTrapC=fl.cclock;near(ydDhDread(h,100,false),184,'pain mix');near(ydDhDread(h,100,true),214,'fear mix');
  use('Spiral');ydDhReaction(h);ydDhReaction(h);near(t.cd,6,'reaction room cooldown');
  use('Farewell','Toll');const other=hero();ydDhFlee(h);ydDhFlee(h);near(run.satiety,7,'farewell');near(ydDhPace(other),.75,'toll');
  use('Chorus','LastWord','Conduct','Artery','Keeper');
  const C={cm:1.75,who:new Map([[1,1],[2,1],[3,1]]),fled:true};
  for(let i=0;i<4;i++)ydDhChain(C,11);
  near(run.satiety,27,'3 chorus, 4 words, 1 keeper');near(t.cd,2,'2 conduct');
  near(ydDhCast({type:'spider'}),1.18,'artery');
  use('Frost','Relay','Resonance','Feast');
  near(ydDhCast({type:'spider'}),1.23,'hungry');
  heartFull(20);near(t.cd,0,'relay');near(ydDhPace(h),.75,'frost');near(ydDhFear(h,100),118,'fed');
  t.cd=10;ydDhFull();near(t.cd,10,'no duplicate relay');
  use('Chain','Beacon','Scream','Ambush');fl.time+=6;h.crystal=true;fl.rooms[h.room].dist=1;
  fl.stats.crystalTaken=1;ydDhTheft(h);fl.stats.crystalTaken=2;ydDhTheft(h);
  near(t.cd,7,'beacon');near(ydDhPace(h),.65,'chain');near(ydDhFear(h,100),130,'scream');
  fl.heart.room=999;near(ydDhCast(t),1.2,'ambush');h.crystal=false;near(ydDhCast(t),1,'ambush ends');
  use('Gems','Glass','Silence','Bloodline');run.deck=['dfPortions','dhBloodline'];run.fused=['dfPortions'];
  run.famLv={beast:3,fire:1};const parts=[];ydDhGreedParts(parts);near(parts.reduce((v,p)=>v+p[1],0),.58,'greed');
  near(ydDhCast({type:'spider'}),1.18,'rune strength');
  // Themes: a sign for each, a counter, and the related offer follows the leader.
  for(const t of Object.keys(ydThemes))check(ydPixelIcon('theme_'+t)?.childNodes.length>1,'theme sign '+t);
  run.famLv={};run.fused=[];fl.items.clear();run.deck=['deaf','badnews','pact'];run.stash=['venom'];
  check(JSON.stringify([...ydThemeCounts()])==='[["dread",2],["pain",1]]','theme counter');
  check([...ydAffinities()][0].join()==='dread,4'&&!ydAffinities().has('venom'),'leading theme');
  const themed=['echo','suicide','plague','maze'].map(id=>UPG[id]),seen={dread:0,pain:0,venom:0,depth:0};
  for(let i=0;i<4000;i++)seen[ydCardTheme(ydRelatedChoice(themed))]++;
  check(seen.dread>2400&&seen.pain<700&&seen.pain>50,'related offer '+JSON.stringify(seen));
  run.fused=['pact'];check([...ydAffinities()].every(([,v])=>v===4),'fused card counts twice');
  run.deck=[];check(!ydAffinities().size&&!ydThemeCounter(),'empty deck');
  check(!!ydRelatedChoice(themed),'offer without a theme');
  return n;
};
"""
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    path=Path(tmp)/'index.html'
    html=(ROOT/'index.html').read_text(encoding='utf-8')
    assert html.count(HOOK)==1
    path.write_text(html.replace(HOOK,TEST+HOOK),encoding='utf-8')
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for lang in ['pl','en']:
        p=browser.new_page(locale=lang,offline=True)
        errors=[]
        p.on('pageerror',lambda e: errors.append(e.stack))
        p.goto(path.as_uri())
        assert not errors,errors[:1]
        print(lang,p.evaluate('testExpansion()'),'checks')
        assert not errors,errors[:1]
        p.close()
    browser.close()
