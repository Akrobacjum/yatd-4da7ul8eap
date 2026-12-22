"""Settlement, pursuit, save compatibility and card effects for a single Heart.

Run after building the game. Set YATD_LEGACY_INDEX to a previously built 1.33
index.html to additionally resume its real build and raid checkpoints.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
LEGACY = r"""
window.oldSave=()=>{
  userStarted=true;newRun(false);
  for(let i=0;i<20&&modalKind;i++)closeModal();
  run.wave=2;startBuild();saveRun('build');
  const build=localStorage.getItem(SAVE_KEY);
  startWave();step(.05);step(.05);
  if(!ydSaveRaid())throw Error('Legacy raid not saved');
  return [build,localStorage.getItem(SAVE_KEY),localStorage.getItem(YD_RAID_KEY),fl.time,run.crystals];
};
"""
TEST = r"""
window.heartRules=(legacy)=>{
  const checks=[],errors=[];
  const ok=(v,k)=>{(v?checks:errors).push(k)};
  function scenario(label,f) {
    try{f()}catch(e){errors.push(label+' '+e.stack)}
  }
  const close=(a,b)=>Math.abs(a-b)<1e-5;
  function dismiss(){for(let i=0;i<18&&modalKind;i++)closeModal()}
  function build(n=2,mode='auto'){
    dismiss();clearSave();userStarted=true;
    Object.assign(window.YD,{demo:false,mode});
    newRun(false);dismiss();
    run.wave=n;run.omens={};startBuild();dismiss();
  }
  function launch(){
    startWave();dismiss();fl.time=3;fl.queue=[];fl.gateOpen=true;
    fl.heroes=[];fl.items.clear();fl.objects.clear();
  }
  function hero(){
    spawnHero(makeHero('warrior',5,run.wave,new Set()));
    const {x,y,room}=fl.heart;
    return Object.assign(fl.heroes.at(-1),{x,y,tx:x,ty:y,room,nx:null,ny:null,prog:0,
      stamina:60,winded:false,inv:[],state:'walk',trait:null,hp:500,max:500,
      shield:0,shieldUpUntil:-1,fear:0,courage:500,thinkT:1,scan:1});
  }
  function settle(short=0,purse=0){
    fl.chain=null;fl.essence=purse;
    fl.stats.essHeart=fl.score=fl.fed=Math.max(0,hungerNeed(run.wave)-short);
    finishWave();
  }
  function reject(cause,n) {
    const hungry=cause==='hunger',count=hungry?1:0;
    const label='wave '+n+' '+cause+' ';
    const profile={...ydReadProfile(false)};
    const s=runSummary(),w=s.waveMini.at(-1);
    ok(runStatus()==='end'&&ydDefeated()&&!run.won&&!fl.victory,label+'is a defeat');
    ok(run.crystals===count&&run.maxCrystals===1&&ydStarved()===hungry,label+'crystal and hunger are separate');
    ok(s.oneHeart&&s.defeatCause===cause&&s.starved===hungry&&w.defeatCause===cause&&
      !!w.lost===!hungry&&!!w.starved===hungry,label+'logged once with correct cause');
    ok(hungry?fl.hunger?.starved&&!fl.hunger.ate&&close(fl.hunger.shortfall,.25):
      !fl.hunger&&fl.stats.crystalLost===1,label+'no duplicate charge');
    ok(!run.pendingUpgrades.length&&run.nextFor!==n+1&&!fl.stats.keepBonus,label+'no card, bonus or next party');
    const before=run.waves.length;
    finishWave();proceedToBuild();startWave();
    ok(run.waves.length===before&&fl.phase==='over'&&run.wave===n,label+'no replay or advance');
    ok(run.over&&modalKind==='end'&&$('#card').dataset.outcome===cause,label+'direct illustrated ending');
    ok(!loadSave()&&!ydSaveRaid(),label+'clears old raid checkpoint');
    dismiss();
    ok(!resumeRun(),label+'cannot replay a completed raid');
    const p={...ydReadProfile(false)};
    ok(p.waves===profile.waves&&p.wins===profile.wins&&p.coins===profile.coins,label+'resume never pays twice');
  }
  scenario('first wave',()=>{
    build(1);
    ok(singleCampaign()&&run.crystals===1&&run.maxCrystals===1&&!buyCrystal(),'one crystal and no replacement purchase');
    launch();settle();
    ok(!fl.hunger&&!ydDefeated()&&run.waves.length===1,'first wave has no hunger bill');
    dismiss();afterSummary();dismiss();
    ok(run.wave===2&&fl.phase==='build'&&hungerNeed(2)>0,'first to second wave transition');
  });
  for(const [n,mode,burn,fear,repel] of [
    [1,'campaign',5,.15,false],[2,'campaign',5,.04,false],
    [1,'tutorial',5,.30,true],[2,'tutorial',8,.06,false],[5,'tutorial',5,.04,false],
    [1,'demo',5,.30,true],[2,'demo',5,.06,false],
    [2,'heartcry',5,.08,false]
  ])scenario('Heart extraction '+mode+' '+n,()=>{
    build(n);launch();
    run.tutorial=mode==='tutorial';run.yd.demo=mode==='demo';
    if(mode==='heartcry')mods.heartCry=.04;
    const thief=hero(),label=mode+' wave '+n;
    thief.state='boss';thief.plan='assault';thief.needPlan=false;thief.phobia=null;
    fl.party.plan='assault';fl.party.thinkT=2;
    const hp=thief.hp;
    step(.05);
    ok(close(hp-thief.hp,burn*.05),'Heart damage '+label);
    const action=el('button');
    ydChaseLabel(action);
    ok((action.dataset.chase==='pry')===!repel,'theft warning '+label);
    ok(close(fl.stats.fearSrc[n===1?'heart':'heartcry'],thief.courage*.05*fear),'Heart fear '+label);
    fl.party.steal=stealNeed()-.01;
    step(.05);
    ok(repel ? fl.stats.repelled===1&&!carrierOf()&&thief.fleeing :
      carrierOf()===thief&&fl.stats.crystalTaken===1,'Heart extraction '+label);
  });
  scenario('card effects',()=>{
    build(10);
    const slots=run.deckSize,base=hungerTab(10)*S.hungerK*mods.hungerK;
    ok(/Gloomheart umrze z głodu|Gloomheart will starve to death/.test(waveHint())&&!/kryształ|crystal/i.test(waveHint()),'hunger hint');
    applyUpgrade(UPG.crystal);
    ok(run.ravenous&&run.crystals===1&&run.maxCrystals===1&&
       hungerParts(10).base===Math.round(base*.92),'Ravenous Heart reduces hunger permanently');
    applyUpgrade(UPG.pact);
    ok(run.deckSize===slots+1&&run.crystals===1&&run.maxCrystals===1&&
       hungerParts(10).base===Math.round(base*.92*1.05),'Pact costs future hunger, not a crystal');
    const need=hungerNeed(10),later=hungerNeed(11);
    run.heartPicks=[{lv:3}];
    ok(heartOffer().ids.includes('regrow'),'Regrowth is available with a full crystal');
    run.heartPicks=[];
    applyUpgrade(UPG.regrow);
    ok(hungerNeed(10)===need-15&&hungerNeed(11)===later&&run.crystals===1,'Regrowth applies to this wave only');
    saveRun('build');dismiss();
    ok(resumeRun()&&singleCampaign()&&hungerNeed(10)===need-15&&run.deckSize===slots+1,
      'persistent and temporary discounts survive a build checkpoint');
    dismiss();launch();
    ok(hungerNeed(10)===need-15,'bill is frozen at launch');
    build(2);const discounts=Math.ceil(hungerNeed(2)/15);
    for(let i=0;i<discounts;i++)applyUpgrade(UPG.regrow);
    ok(hungerNeed(2)===1,'Regrowth cannot skip all hunger');
  });
  scenario('alarm and recovery',()=>{
    build(3);applyUpgrade(UPG.bloodcredit);applyUpgrade(UPG.secondheart);
    ok(mods.bloodCredit&&mods.secondHeart,'active deck contains both defensive cards');
    launch();const h=hero(),o=hero();
    const room=fl.rooms[fl.heart.room],tiles=room.tiles.filter(([x,y])=>x!==fl.heart.x||y!==fl.heart.y);
    function put(type,i,extra={}){
      const [x,y]=tiles[i];
      const it={x,y,type,lvl:1,hp:40,max:40,power:1,cd:8,anim:0,jamUntil:0,shown:true,...extra};
      fl.items.set(key(x,y),it);return it;
    }
    const dog=put('tracker',0),sp=put('spikes',1),disabled=put('spikes',2,{disabled:true});
    const jam=put('spikes',3,{jamUntil:fl.time+5}),wall=put('arrows',4);
    takeCrystal([h]);
    ok(carrierOf()===h&&h.crystal&&!ydDefeated()&&run.crystals===1,'touching the crystal is not defeat');
    ok(rooted(h)&&close(h.rootUntil-fl.time,2.5)&&fl.stats.secondHeart===1,'Second Heart holds the first carrier');
    ok(fl.stats.calledMonsters===1&&dog.ydMob.called===h.id&&close(dog.ydMob.alarm-fl.time,6),
      'first removal alerts a tracker for six seconds');
    ok(sp.cd===4&&disabled.cd===8&&wall.cd===8&&jam.jamUntil===fl.time+5,'alarm hastens floor cooldowns without unjamming');
    fl.time+=3;
    dropCrystal(h);
    ok(!carrierOf()&&fl.stats.crystalSaved===1&&!h.crystal&&run.crystals===1&&!ydDefeated(),
      'panic returns the crystal');
    takeCrystal([o]);
    ok(!rooted(o)&&fl.stats.calledMonsters===1&&dog.ydMob.called===h.id&&sp.cd===4,
      'retaking does not refresh the alarm or Second Heart');
    const purse=fl.essence;
    damage(o,2000,HEART);
    ok(o.dead&&!carrierOf()&&fl.stats.crystalSaved===2&&run.crystals===1&&!ydDefeated(),'killing the carrier returns the crystal');
    ok(fl.stats.bloodIncome===1&&close(fl.essence,purse+1),'Blood Credit pays one Essence per kill');
    settle();dismiss();afterSummary();dismiss();launch();
    const boss=hero();boss.boss='final';takeCrystal([boss]);
    ok(!rooted(boss)&&statusOn(boss,'slow')&&close(boss.slowUntil-fl.time,2.5)&&fl.stats.secondHeart===1,
      'Second Heart resets next wave and slows an immune boss');
  });
  for(const n of [2,10])for(const cause of ['theft','hunger'])scenario(cause+n,()=>{
    build(n,n===10?'classic':'auto');
    applyUpgrade(UPG.bloodcredit);applyUpgrade(UPG.secondheart);
    launch();const h=hero(),prior={...ydReadProfile(false)};
    ok(ydSaveRaid(),'pre-loss raid checkpoint '+n+cause);
    if(cause==='theft'){
      takeCrystal([h]);fl.time+=3;heroExit(h);
      ok(run.defeatCause==='theft'&&ydDefeated()&&!h.crystal&&!fl.check&&
        fl.ending!==null&&!run.secondHeartUsed,'theft closes raid even with Second Heart '+n);
      const time=fl.time;
      step(.05);
      ok(fl.time===time,'no further simulation after theft '+n);
      settle(10);
    }else{
      settle(1.25,1);
      ok(!run.creditUsed&&!run.credit,'Blood Credit cannot postpone defeat '+n);
    }
    const now=ydReadProfile(false);
    ok(now.waves===prior.waves&&now.wins===prior.wins,'no held-wave credit for '+n+cause);
    reject(cause,n);
  });
  for(const suspended of [true,false])scenario('close during theft '+suspended,()=>{
    build(3);launch();
    const thief=hero();
    takeCrystal([thief]);dismiss();
    ok(ydSaveRaid(),'save a live carrier before the exit '+suspended);
    heroExit(thief);
    // A hard termination does not send pagehide or visibilitychange.
    if(suspended)window.yatdSuspend();
    dismiss();
    ok(resumeRun()&&ydDefeated()&&run.defeatCause==='theft'&&run.crystals===0&&fl.anyOut,
      'reloading during the exit animation cannot undo theft '+suspended);
    if(fl.phase==='raid'){
      setTrayOpen(false,true);
      // The display clock settles a defeat even though the simulation is frozen.
      for(let i=0;i<20&&fl.phase==='raid';i++)frameBody(lastT+50);
    }
    ok(fl.phase==='over'&&run.waves.length===1&&run.waves[0].defeatCause==='theft'&&
       !loadSave()&&modalKind==='end','the end animation resolves into one recorded loss '+suspended);
  });
  scenario('stuck carrier',()=>{
    build(2);launch();
    const stuck=hero();takeCrystal([stuck]);fl.patT=S.waveTime+241;
    waveForceOut();
    ok(stuck.fled&&!stuck.crystal&&fl.stats.crystalSaved===1&&run.crystals===1&&!ydDefeated(),
      'forced evacuation returns the crystal');
  });
  scenario('exact purse payment',()=>{
    build(2);launch();settle(2.5,2.5);
    ok(fl.hunger.fed&&close(fl.stats.heartTook,2.5)&&!ydDefeated(),'exact purse payment holds the wave');
    build(2);applyUpgrade(UPG.stoneheart);launch();settle(4,3);
    ok(fl.hunger.fed&&close(fl.stats.heartTook,3)&&!ydDefeated(),'Stone Heart takes only 75 percent');
  });
  scenario('insufficient purse',()=>{
    build(2);launch();settle(2.01,2);
    ok(run.defeatCause==='hunger'&&close(fl.hunger?.shortfall,.01)&&run.crystals===1,
      'a deficit of 0.01 ends the run');
  });
  for(const saved of [true,false])scenario('victory '+saved,()=>{
    build(10);launch();const prior={...ydReadProfile(false)};
    if(saved){const h=hero();takeCrystal([h]);crystalReturns(h)}
    settle();
    const p={...ydReadProfile(false)};
    ok(run.won&&fl.victory&&runStatus()==='win'&&!ydDefeated(),'sated wave ten wins '+saved);
    ok(p.wins===prior.wins+1&&p.waves===prior.waves+1,'win recorded once '+saved);
    ok(saved?!fl.stats.keepBonus:fl.stats.keepBonus===YD_KEEP_BONUS,'untouched final bonus '+saved);
    dismiss();
    ok(resumeRun()&&modalKind==='end'&&$('#vic-continue')&&ydReadProfile(false).wins===p.wins,'resume victory '+saved);
  });
  scenario('legacy',()=>{
    build();
    if(legacy)localStorage.setItem(SAVE_KEY,legacy[0]);
    else{delete run.oneHeart;delete run.benefits;run.crystals=run.maxCrystals=3;saveRun('build')}
    dismiss();
    ok(resumeRun()&&!run.oneHeart&&run.crystals>1&&!singleCampaign(),'legacy build preserves multiple crystals');
    dismiss();
    const count=run.crystals;
    applyUpgrade(UPG.crystal);
    ok(run.crystals===count+1&&run.maxCrystals===count+1&&!run.ravenous,'legacy Ravenous Heart');
    applyUpgrade(UPG.pact);
    ok(run.crystals===count&&!run.pactDebt,'legacy Pact');
    run.crystals--;applyUpgrade(UPG.regrow);
    ok(run.crystals===count&&!run.regrowth,'legacy Regrowth');
    applyUpgrade(UPG.bloodcredit);applyUpgrade(UPG.secondheart);launch();
    const h=hero();takeCrystal([h]);heroExit(h);
    ok(run.crystals===count&&run.secondHeartUsed&&!fl.crystalLost,'legacy Second Heart saves first theft');
    settle(2,0);
    ok(run.creditUsed&&run.credit.n===4&&!ydDefeated(),'legacy Blood Credit defers hunger');
    dismiss();afterSummary();dismiss();launch();settle(4,0);
    ok(fl.hunger.ate&&run.crystals===count-1&&!ydDefeated()&&!run.starved,'legacy hunger consumes a crystal');
    if(legacy){
      dismiss();localStorage.setItem(SAVE_KEY,legacy[1]);localStorage.setItem(YD_RAID_KEY,legacy[2]);
      ok(resumeRun()&&!run.oneHeart&&fl.phase==='raid'&&paused&&close(fl.time,legacy[3])&&
        run.crystals===legacy[4],'resume genuine 1.33 raid without restart');
    }
  });
  return {checks:checks.length,errors};
};
"""


def page_for(browser, dest, source, code, lang='pl'):
    html = source.read_text(encoding='utf8')
    assert html.count(HOOK) == 1
    dest.write_text(html.replace(HOOK, code + HOOK), encoding='utf8')
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page.route('https://**', lambda route: route.abort())
    page.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
    page.goto(dest.as_uri())
    return page


def test():
    legacy = os.environ.get('YATD_LEGACY_INDEX')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        snapshots = None
        if legacy:
            old = page_for(browser, Path(work)/'old.html', Path(legacy), LEGACY)
            snapshots = old.evaluate('oldSave()')
            old.close()
        for lang in ['pl', 'en']:
            page = page_for(browser, Path(work)/f'{lang}.html', ROOT/'index.html', TEST, lang)
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            result = page.evaluate('old=>heartRules(old)', snapshots)
            errors += result['errors']
            print(lang, result['checks'], 'checks passed', flush=True)
            assert not errors, errors
            page.close()
        browser.close()


if __name__ == '__main__':
    test()
