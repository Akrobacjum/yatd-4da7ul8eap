"""Exercise the entire fear, pain and pursuit deck in an offline raid."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testFearDeck=()=>{
  let n=0;
  function check(v,k){if(!v)throw Error(k);n++}
  function near(a,b,k){check(Math.abs(a-b)<1e-6,k+' '+a+' vs '+b)}
  function dismiss(){for(let i=0;i<20 && modalKind;i++)closeModal()}
  dismiss();clearSave();userStarted=true;
  Object.assign(window.YD,{demo:false,mode:'auto'});
  newRun(false);dismiss();run.wave=2;startBuild();dismiss();run.omens={};
  check(saveRun('build'),'checkpoint');
  startWave();dismiss();fl.time=3;fl.queue=[];fl.gateOpen=true;
  fl.heroes=[];fl.items.clear();fl.objects.clear();
  const room=fl.rooms.findIndex(r=>r.kind==='hall');
  check(room>=0,'test hall');
  const deck=(...ids)=>{run.deck=ids;run.fused=[];mods=buildMods()};
  function hero(){
    spawnHero(makeHero('warrior',5,run.wave,new Set()));
    return Object.assign(fl.heroes.at(-1),{inv:[],room,trait:null,hp:100,max:100,hpK:1,
      shield:0,shieldUpUntil:-1,fear:0,courage:100,phobia:null,phys:null,returning:false});
  }
  const cards=UPGRADES.filter(u=>u.id.startsWith('df'));
  check(cards.length===44 && new Set(cards.map(u=>u.plate)).size===44,'44 distinct cards');
  for(const u of cards){
    check(!isGift(u.id) && u.kind==='card' && fuseGroup(u)===u.fusion,u.id+' family');
    check((u.needs||[]).every(k=>ITEMS[k]),u.id+' requirements');
    deck(u.id);
    const v=mods[u.id];
    check(v>0,u.id+' active');
    if(!u.unique){
      run.fused=[u.id];
      near(buildMods()[u.id],v*fusePow(u),u.id+' fusion');
    }
    deck();
    check(!mods[u.id],u.id+' removed');
  }
  const h=hero(),o=hero();
  const hit=(amt=10,kind='trap')=>ydDfDamage(h,amt,kind,'spikes');
  const fear=(amt=10,k='spikes',s='dmg')=>ydDfFear(h,amt,k,s);
  const pts=(scare=true)=>ydDfDread(h,100,scare);
  const tick=(dt=.1)=>ydDfTick(h,dt);
  const pace=()=>ydDfPace(h);
  near(hit(),10,'initial wound');near(fear(),10,'initial fear');
  near(pts(),100,'initial Dread');near(pace(),1,'initial pace');
  deck('dfPortions');near(hit(17),17,'small hit');near(hit(40),29,'soft cap');
  deck('dfOpening');near(hit(),7,'opening');near(hit(),10,'single opening');
  near(fear(),13,'opening window');fl.time+=4;near(fear(),10,'end opening');
  deck('dfThread');h.hp=30;near(hit(),8.4,'weak wound');near(fear(),13.2,'weak terror');
  deck('dfWitness');near(hit(),8.8,'witness');near(pts(false),124,'witness reward');
  o.fled=true;near(hit(),10,'missing witness');o.fled=false;
  deck('dfTruce');h.panicUntil=fl.time+2;near(hit(),8.2,'panic');near(pts(),136,'panic fear');
  h.panicUntil=-1;
  deck('dfSuture');
  for(const k of ['burn','poison','bleed']){
    near(hit(10,k),7.8,k);near(fear(),16.6,k+' fear');
  }
  hit();near(fear(),10,'ordinary damage resets status');
  deck('dfDrip');h.tormentTime=12;tick();tick();near(h.hp,40,'first drip once');
  h.tormentTime=36;tick();near(h.hp,50,'second drip only');
  deck('dfOmen');near(fear(),16.5,'omen');near(fear(),10,'omen once');
  deck('dfWhisper');near(fear(),12.8,'quiet');
  h.fear=80;near(fear(),7.2,'dampen');h.crystal=true;near(fear(),10,'carrier excluded');h.crystal=false;
  deck('dfRefrain');fear(1);fear(4);near(fear(),10,'two rings');near(fear(),19,'third bell');
  deck('dfSilence');near(fear(),10,'no prior scare');fl.time+=6;near(fear(),13,'after silence');
  deck('dfCounterpoint');fear();near(fear(),10,'same source');near(fear(10,'fire'),11.8,'alternating');
  deck('dfAudience');h.slowUntil=fl.time+1;near(fear(),12.2,'slowed');
  deck('dfIntermission');h.fear=60;tick();near(h.fear,40,'pause');near(h.hp,62,'pause heals');
  h.fear=60;tick();near(h.hp,62,'one pause');
  deck('dfScars');h.trauma.fire=true;near(fear(),12,'trauma');
  deck('dfInterest');h.tormentTime=98;near(pts(),120,'four steps');
  deck('dfPoise');near(pts(false),133,'sweet spot');
  deck('dfMidnight');h.tormentTime=20;near(pts(),138,'second window');
  h.tormentTime=24;near(pts(),100,'end window');
  deck('dfDuet');fear(5);near(pts(false),121,'duet');near(pts(false),100,'consumed');
  deck('dfInk');h.dmgBy={blunt:10,pierce:10};near(pts(),113,'two kinds');
  deck('dfOpera');h.hp=100;near(pts(),127,'opera');
  deck('dfMute');h.fear=0;near(pts(false),123,'muted');
  deck('dfOperaGlass');h.hp=34;tick();h.hp=50;tick();near(pts(),142,'encore');
  fl.time+=10;tick();near(pts(),100,'no second encore');
  deck('dfFog');h.lost=true;tick();h.lost=false;near(pace(),.9,'lingering fog');
  fl.time+=4;near(pace(),1,'fog cleared');
  deck('dfVigil');near(fear(2,null,'split'),2.5,'split');
  deck('dfFootfall');h.alone=true;near(pts(),118,'alone in corridor');
  deck('dfLostChoir');o.lost=true;near(fear(),12.2,'missing companion');o.lost=false;
  deck('dfReunion');tick();h.alone=false;near(pts(),132,'reunion');
  o.dead=true;near(pts(),100,'no reunion with fallen companion');o.dead=false;
  deck('dfGuilt');h.bond={id:o.id};o.bond={id:h.id};o.hp=49;near(pts(),124,'bond');
  h.bond=o.bond=null;
  deck('dfGaoler');h.rootUntil=fl.time+1;tick();fl.time+=1;near(pace(),.83,'parole');
  deck('dfBleak');h.alone=true;tick(5);h.alone=false;tick();h.alone=true;tick(4);
  near(h.hp,50,'interrupted');tick(2);near(h.hp,60,'lantern');check(h.fear>0,'lantern fear');
  tick(6);near(h.hp,60,'lantern once');
  deck('dfReturn');h.returning=true;near(hit(),8.4,'return');near(pts(),132,'return fear');
  deck('dfGrudge');h.hp=29;near(pts(),130,'grudge');h.hp=70;h.nemesis=true;
  near(pts(false),130,'Nemesis');h.nemesis=false;
  deck('dfRumour');fl.knownTypes=new Set(['spikes']);near(fear(),12.4,'known threat');
  deck('dfFamiliar');h.fear=40;tick();near(pace(),.88,'remembered fear');fl.time+=10;tick();
  near(pace(),1,'memory expires');
  deck('dfLegends');const next=run.next;run.next=Array(4).fill({returning:true});
  near(pts(),121,'three survivors');run.next=next;
  deck('dfChain');h.crystal=true;h.fear=60;near(pace(),1,'the carrier keeps the pace');
  deck('dfHounds');hit(10,'monster');near(fear(),13.2,'marked');fl.time+=4;near(fear(),10,'mark ends');
  h.crystal=false;
  deck('dfGold');h.gold=10;near(pace(),.9,'gold capped');
  deck('dfStampede','dfRetell','dfThorns','dfAmbush');o.fear=0;startFlee(h);
  near(pace(),.89,'flight');near(pts(),125,'ambush');near(ydDfPace(o),.75,'stampede');
  check(o.fear>0,'retelling via startFlee');
  deck('dfMercy');h.hp=8;h.shield=40;fl.bRooms={acid:new Set([room])};
  near(hit(20),14,'acid shield');near(pace(),.75,'reprieve');
  near(hit(100),100,'mercy once');
  fl.bRooms={};o.room=-1;o.hp=10;o.shield=1;
  damage(o,1000,{kind:'trap'});near(o.hp,1,'mercy via damageRaw');check(!o.dead,'alive');
  check(ydSaveRaid() && ydRestoreRaid(loadSave()),'save and resume');
  const resumed=fl.heroes[1];
  near(ydDfDamage(resumed,20,'trap'),20,'mercy spent on reload');
  deck(...cards.map(u=>u.id));
  run.fused=cards.filter(u=>!u.unique).map(u=>u.id);mods=buildMods();
  Object.assign(resumed,{gold:4,returning:true,hp:20,fear:65,crystal:true,lost:true,tormentTime:35});
  ydDfTick(resumed,.1);
  near(ydDfPace(resumed),.55,'stacked speed floor');
  near(ydDfDread(resumed,100,true),200,'stacked Dread cap');
  check(ydDfDamage(resumed,100,'trap','fire')>0,'stacked defence is not immunity');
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
        print(lang,p.evaluate('testFearDeck()'),'checks')
        assert not errors,errors[:1]
        p.close()
    browser.close()
