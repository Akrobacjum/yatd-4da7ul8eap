"""Per-hero time, Dread, settlement, quest credit and interrupted raids."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testTorment=()=>{
  const results=[];
  function check(v,k){if(!v)throw Error(k);results.push(k)}
  function near(a,b,k){check(Math.abs(a-b)<1e-6,k+' '+a+' vs '+b)}
  function dismiss(){for(let i=0;i<20 && modalKind;i++)closeModal()}
  function raid(){
    dismiss();clearSave();userStarted=true;
    Object.assign(window.YD,{demo:false,mode:'auto'});
    newRun(false);dismiss();
    run.wave=2;startBuild();dismiss();run.omens={};
    check(saveRun('build'),'checkpoint');
    startWave();dismiss();fl.time=3;fl.queue=[];fl.gateOpen=true;
    fl.heroes=[];fl.items.clear();fl.objects.clear();
  }
  function warrior(){
    spawnHero(makeHero('warrior',5,run.wave,new Set()));
    return Object.assign(fl.heroes.at(-1),{inv:[],room:-1,trait:null,hp:500,max:500,hpK:1,
      shield:0,shieldUpUntil:-1,fear:0,courage:500,phobia:null});
  }
  raid();
  check([1,2,3,4,5,6,7,8,9,10].map(n=>hungerParts(n)?.base||0).join()==='0,36,55,84,126,170,218,278,342,408','hunger');
  const a=warrior(),b=warrior(),bal=fl.essence;
  tormentTick(a,60);
  near(tormentBonus(a),0,'fresh');
  a.hp--;for(let i=0;i<150;i++)tormentTick(a,.05);
  a.hp++;tormentTick(a,5);
  near(tormentBonus(a),.15,'healthy interval');
  a.fear=1;for(let i=0;i<150;i++)tormentTick(a,.05);
  near(tormentBonus(a),.30,'fear');
  near(tormentBonus(b),0,'no shared bonus');
  check(fl.stats.tormented===1,'one hero at 15 s');
  a.hp--;tormentTick(a,5);
  near(tormentBonus(a),.40,'overlap counts once');
  check(!fl.chain && fl.essence===bal && fl.base===0,'no idle payout');
  check(ydSaveRaid() && ydRestoreRaid(loadSave()) && paused,'resumed');
  const h=fl.heroes[0];
  near(tormentBonus(h),.40,'time survives resume');
  tormentTick(h,90);
  near(tormentBonus(h),.60,'cap');
  near(h.tormentTime,110,'duration tracked past cap');
  check(fl.stats.tormented===1,'no repeat credit');
  const elTest=document.createElement('div');
  renderHero(elTest,{id:0});check(elTest.textContent.includes('+60%'),'hero details');
  raid();
  const x=warrior();
  const hit=()=>{const v=fl.base;damage(x,10,{kind:'trap'});return fl.base-v};
  const scare=()=>{const v=fl.base;addFear(x,5,null,'test');return fl.base-v};
  const w=hit(),f=scare();
  check(w>0 && f>0,'wounds and fear score');
  tormentTick(x,15);
  near(hit(),1.3*w,'wound at 15');
  near(scare(),1.3*f,'scare at 15');
  tormentTick(x,15);
  near(hit(),1.6*w,'wound at 30');
  near(scare(),1.6*f,'scare at 30');
  near(fl.stats.tormentG,.9*(w+f),'only bonus in detail');
  near(fl.base,3.9*(w+f),'no double booking');
  const before=fl.base;
  x.room=roomOf(fl.ent.ix,fl.ent.iy);
  damage(x,10000,{kind:'trap'});
  check(x.dead,'lethal');
  near(fl.base-before,.4,'no time bonus on death');
  near(fl.stats.tormentG,.9*(w+f),'kill excluded');
  raid();
  const mon=warrior();
  feastIn(mon);
  near(fl.stats.feastPts,1.25,'feast');
  raid();
  const start=fl.essence;
  fl.greed=1;addPts(136,'fearPts',warrior());payChain();
  near(fl.score,136,'conversion');
  near(fl.fed,36,'heart first');
  near(fl.stats.titheHeld,18,'tithe only above the limit');
  check(!fl.stats.essTithe&&!fl.stats.satietyGain,'no tithe during the raid');
  near(fl.essence-start,59.5,'the waiting tithe is not in the purse');
  collectTithe();
  near(fl.essence-start,59.5,'purse');near(fl.stats.essTithe,18,'tithe collected at the end');
  near(fl.stats.essSurplus,22.5,'Tithe is part of the 90 percent above 55 in wave 2');
  near(fl.stats.essHeart,58.5,'hunger and excess');
  near(fl.stats.essHeart+fl.stats.essWave+fl.stats.essTithe,fl.score,'no double charge');
  near(fl.stats.satietyGain,18,'no level from excess');
  raid();fl.greed=1;
  for(let i=0;i<34;i++){addPts(4,'fearPts',null);payChain()}
  near(fl.stats.essWave,59.5,'same net with many small payouts');near(fl.stats.titheHeld,18,'same tithe with many small payouts');
  check(ydSaveRaid() && ydRestoreRaid(loadSave()),'resume after surplus');
  const budget=fl.essence;
  essIn(100);near(fl.essence-budget,10,'allowance persists on resume');
  near(fl.stats.titheHeld,58,'held tithe persists on resume');fl.essence=0;
  collectTithe();collectTithe();near(fl.stats.essTithe,58,'the whole tithe is collected once');near(fl.stats.satietyGain,58,'Satiety once');near(fl.essence,0,'purse untouched');
  raid();run.heartLv=0;run.satiety=0;run.heartPicks=[];run.heartUpWave=0;fl.fed=hungerNeed(run.wave);fl.stats.titheHeld=60;
  finishWave();
  near(run.satiety,60,'finishWave collects the tithe');check(run.heartLv===1&&run.heartPicks.length===1,'level and gift after the wave');
  check(fl.hunger.tithe===60&&fl.hunger.satiety===60&&fl.hunger.heartLv===1,'summary shows the collected tithe');
  raid();fl.fed=36;mods.storeK=1.25;
  essIn(100);near(fl.stats.essWave,62,'gluttony before excess share');
  near(fl.stats.titheHeld,22.4,'gluttony does not grow the tithe');near(fl.stats.essGlut,25,'gluttony tracked');
  near(fl.stats.essSurplus,40.6,'bonus adjusted');
  raid();run.wave=1;fl.needFor=-1;
  essIn(100);near(fl.stats.essWave,55,'opening wave');
  for(const [n,keep] of [[5,70],[10,95],[14,95]]){
    raid();run.wave=n;fl.needFor=n;fl.needNow=10;fl.fed=10;
    essIn(500);near(fl.stats.essWave,keep+.1*(500-keep),'kept share grows, wave '+n);
    check(surplusRule(n).includes(String(keep)),'rule names the amount, wave '+n);
  }
  raid();fl.fed=36;essIn(55);check(!fl.stats.titheHeld&&!fl.stats.essSurplus,'no tithe up to the limit');
  check(surplusRule().includes('50')&&surplusRule().includes('95'),'rule without a wave');
  raid();
  const g=warrior();
  g.room=roomOf(fl.ent.ix,fl.ent.iy);fl.spawnAt='ent';
  check(vanguard(g),'entry guard');
  near(entryBlock(g,'monster','goblin'),.6,'monster block');
  near(entryBlock(g,'trap','archer'),.6,'activated archer');
  near(entryBlock(g,'monster','archer'),.85,'repeated projectile');
  near(entryBlock(g,'trap','spikes'),.25,'rotate trap');
  near(entryBlock(g,'trap','spikes'),.85,'repeated spikes');
  const article=el('div');renderHero(article,{id:0});
  check(article.textContent.includes('−60%'),'guard on hero card');
  const guardHp=g.hp;
  damage(g,20,{kind:'trap'});near(guardHp-g.hp,15,'guard applied to damage');
  g.shield=40;const points=fl.stats.dmgPts;
  damage(g,20,{kind:'trap'});near(fl.stats.dmgPts,points,'no pain from shield');
  g.fear=.6*g.courage;check(!vanguard(g),'fear breaks guard');
  const entrance=g.room;
  g.fear=0;
  for(const [i,strength] of [1,.95,.90,.75,.60].entries()){
    const depth=i/2;
    visitGuardRoom(g,fl.rooms.find(r=>r.dist===depth).id);
    near(vanguard(g),strength,'guard at depth '+depth);
    near(vanguardAttack(g),1+.5*strength,'attack at depth '+depth);
    near(entryBlock(g,'monster','goblin'),.6*strength,'monster at depth '+depth);
    g.frontHit=null;
    near(entryBlock(g,'trap','spikes'),.25*strength,'trap at depth '+depth);
    near(entryBlock(g,'trap','spikes'),.85*strength,'repeat at depth '+depth);
  }
  check(g.room===fl.heart.room,'opening Heart is at depth two');
  const target={type:'goblin',x:fl.heart.x,y:fl.heart.y,hp:100,max:100};
  hurtMonster(target,10,g);
  near(target.hp,87,'direct hero attack in Heart room');
  hurtMonster(target,13,g,true);
  near(target.hp,74,'aggregate attack never gains the bonus twice');
  const current=el('div');renderHero(current,{id:0});
  check(['60%','−36%','−15%','+30%','−51%','62%'].every(s=>current.textContent.includes(s)),'current guard on hero card');
  g.shield=0;
  const hp=g.hp,paid=fl.stats.dmgPts;
  damage(g,20,{kind:'trap'});
  near(hp-g.hp,17,'partial reduction in Heart room');
  const pain=17*.62/g.max*GZ.dmg*DMG_FACTOR.trap*depthMult(g.room)*lootMult(g);
  near(fl.stats.dmgPts-paid,pain*greedE(fl.greed)*mods.regen*S.essK*essMultNow(),'partial wound penalty');
  visitGuardRoom(g,entrance);
  near(vanguard(g),.60,'no recovery on backtracking');
  g.room=roomOf(fl.ent.ix,fl.ent.iy);fl.spawnAt='breach';check(!vanguard(g),'breach');
  fl.spawnAt='ent';g.pastEntry=true;check(!vanguard(g),'no return protection');
  g.pastEntry=false;g.fleeing=true;check(!vanguard(g),'flee');
  g.fleeing=false;fl.stats.crystalTaken=1;check(!vanguard(g),'chase');
  fl.stats.crystalTaken=0;
  check(ydSaveRaid()&&ydRestoreRaid(loadSave()),'guard checkpoint');
  const resumed=fl.heroes[0];
  near(vanguard(resumed),.60,'deepest visit survives checkpoint');
  run.tutorial=true;check(!vanguard(resumed)&&!campaignPressure(4)&&campaignPressure(5),'guided opening only');
  run.tutorial=false;
  for(const [i,strength] of [.45,.30,.15,0,0].entries()){
    const depth=2.5+i/2,room=fl.rooms.push({dist:depth})-1;
    visitGuardRoom(resumed,room);
    near(vanguard(resumed),strength,'guard at depth '+depth);
    visitGuardRoom(resumed,entrance);
    near(vanguard(resumed),strength,'no recovery after depth '+depth);
    fl.rooms.pop();
  }
  check(S.waveIncome===5,'fixed income');
  return results.length;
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
        print(lang,p.evaluate('testTorment()'),'checks')
        assert not errors,errors[:1]
        p.close()
    browser.close()
