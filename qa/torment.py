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
  check([1,2,3,4,5,6,7,8,9,10].map(n=>hungerParts(n)?.base||0).join()==='0,24,37,58,86,113,146,199,252,306','hunger');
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
  x.room=fl.ent.room;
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
  fl.greed=1;addPts(124,'fearPts',warrior());payChain();
  near(fl.score,124,'conversion');
  near(fl.fed,24,'heart first');
  near(fl.stats.essTithe,40,'tithe on surplus once');
  near(fl.essence-start,60,'purse');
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
