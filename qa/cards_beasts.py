"""Both languages, all beast-deck cards and their live raid hooks."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testBeasts=()=>{
  let n=0;
  function check(v,k){if(!v)throw Error(k);n++}
  function near(a,b,k){check(Math.abs(a-b)<1e-6,k+' '+a+' vs '+b)}
  function dismiss(){for(let i=0;i<20 && modalKind;i++)closeModal()}
  dismiss(); clearSave(); userStarted=true;
  Object.assign(window.YD,{demo:false,mode:'auto'});
  let seed=7110;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  newRun(false);dismiss();run.wave=2;startBuild();dismiss();run.omens={};
  startWave();dismiss();fl.time=3;fl.queue=[];fl.gateOpen=true;
  fl.heroes=[];fl.items.clear();fl.objects.clear();
  const defs=UPGRADES.filter(u=>u.id.startsWith('db')&&u.addon);
  check(defs.length===44,'44 cards');
  for(const key of ['name','id','plate'])check(new Set(defs.map(u=>u[key])).size===44,'unique '+key);
  for(const u of defs){
    check(u.kind==='card'&&u.group!=='heart'&&u.name&&u.tag&&u.text&&u.theme,u.id+' data');
    const base=freshMods();near(base[u.id],0,u.id+' default');u.apply(base);
    check(base[u.id]>0,u.id+' applied');
    if(u.unique)continue;
    const fused=freshMods();fuseApply(u,fused);
    near(fused[u.id],base[u.id]*fusePow(u),u.id+' fusion');
  }
  const touched=new Set();
  function use(...names){
    mods=freshMods();
    for(const name of names){const id='db'+name;UPG[id].apply(mods);touched.add(id)}
  }
  const R=fl.rooms.find(o=>o.kind==='room'&&Math.max(o.x1-o.x0,o.y1-o.y0)>=3),r=R.id;
  const [x,y]=R.tiles[0];
  const tiles=[R.tiles[0],...R.tiles.slice(1).sort((a,b)=>cheb(x,y,...a)-cheb(x,y,...b))];
  function put(type,i,hp=100,cd=0){
    const [x,y]=tiles.at(i);
    const m={x,y,type,hp,max:100,cd,lvl:1,power:1,anim:0,disabled:false};
    fl.items.set(key(x,y),m);return m;
  }
  function hero(){
    spawnHero(makeHero('warrior',5,run.wave,new Set()));
    return Object.assign(fl.heroes.at(-1),{inv:[],room:r,trait:null,hp:500,max:500,hpK:1,tx:x,ty:y,
      shield:0,shieldUpUntil:-1,fear:0,courage:500,phobia:null});
  }
  const a=hero(),b=hero(),g=put('goblin',0);
  use();near(ydDbGuard(g,10,a),10,'no cards');
  use('Sentry','Brothers');near(ydDbGuard(g,10,a),8.8,'alone');
  const ar=put('archer',1);
  near(ydDbGuard(g,10,a),9,'kin');
  const sk=put('skeleton',2),rat=put('rats',3);
  use('Coalition');near(ydDbGuard(g,10,a),8.4,'three living families');
  rat.hp=0;near(ydDbGuard(g,10,a),10,'dead do not count');rat.hp=100;
  const spikes=put('spikes',1,100,5);
  use('Barricade');near(ydDbGuard(g,10,a),8.7,'cooling cover');
  spikes.cd=0;near(ydDbGuard(g,10,a),10,'ready cover');
  use('Ribs');sk.reN=1;near(ydDbGuard(sk,10,a),8.2,'reassembly');
  use('Tremor');a.poison=5;near(ydDbGuard(g,10,a),8,'poison cap');a.poison=0;
  use('Thorns','Stand');hurtMonster(g,300,a,true);
  near(g.hp,1,'lethal guard hook');check(statusOn(a,'bleed'),'retaliation');
  near(ydDbGuard(g,40,a),0,'brief shield');
  fl.time+=2;near(ydDbGuard(g,40,a),40,'stand expires');
  check(ydDbGuard({...g,temp:true,dbStandWave:0},40,a)>0,'no stand for minions');
  use('Bandage','Tripwire');spikes.cd=4;const ar2=put('archer',4,50);
  hurtMonster(g,200,a,true);
  near(ar2.hp,62,'death heal hook');near(spikes.cd,2.5,'death cuts trap timer');
  use('Epitaph','Fleas','Pitch');
  ydDbDown(sk,a);check(statusOn(a,'marked'),'epitaph');
  ydDbDown(rat,a);near(a.plague,1,'infection');
  ydDbDown({...g,type:'imp'},a);check(statusOn(a,'oiled'),'pitch');
  clearStatus(a,'oiled');
  use('Relay','RelayBack','Triad');
  near(ydDbCast(spikes,{}),1,'first beat');
  near(ydDbCast(sk,{echo:true}),1,'ignore echo');
  sk.hp=66;ydDbCast(sk,{});near(sk.hp,78,'trap to skill');
  const web=put('web',5);
  clearStatus(a,'marked');a.state='fight';
  near(ydDbCast(web,{}),1.32,'skill to trap plus triad');
  check(statusOn(a,'marked')&&!statusOn(b,'marked'),'marks only fighters');
  a.state='walk';
  fl.time+=7;near(ydDbCast(ar2,{}),1,'beat timeout');
  use('Silk');rat.cd=4;ydDbCast(web,{});near(rat.cd,2,'web primes beasts');
  use('FirstAid');const sh=put('shaman',0);
  rat.hp=30;sk.hp=30;near(ydDbCast(sh,{}),1.3,'shaman triage');
  use('Runic');run.famLv={green:2};near(ydDbCast(sh,{}),1.08,'family rune');
  use('Afterimage');const ghost=put('ghost',3);
  setStatus(a,'marked',5);near(ydDbCast(ghost,{}),1.2,'haunt');
  use('Flank');const distant=put('archer',-1);
  check(cheb(x,y,distant.x,distant.y)>=3,'test range');near(ydDbCast(distant,{}),1.15,'crossfire');
  use('Boiler');const flood=put('flood',4,100,5),oil=put('oilslick',1,100,6);
  ydDbCast(flood,{});near(oil.cd,4,'water to fire');
  ydDbCast(oil,{});near(flood.cd,3,'fire to water');
  ydDbCast(oil,{});near(flood.cd,3,'no boiler loop');
  use('Concert');b.courage=400;ydDbCast({...sh,type:'imp'},{});check(statusOn(b,'marked'),'imp marks weakest');
  const c=hero();
  const hit=(t,h=c,kind='trap')=>ydDbHit(h,10,kind,{type:t},DMG_OF[t]);
  use('Barbs');setStatus(c,'slow',2);hit('spikes');check(statusOn(c,'bleed'),'barbs');
  use('Quills','RedTrail','Numb');clearStatus(c,'slow');c.state='fight';
  hit('arrows');near(c.poison,2,'seep from arrows');
  check(statusOn(c,'marked')&&statusOn(c,'slow'),'blood trail and seep hook');
  hit('arrows');near(c.poison,2,'quill cooldown');
  use('Shepherd');clearStatus(c,'slow');hit('rats',c,'monster');check(statusOn(c,'slow'),'beast slow');
  use('Concussion','Hammer');hit('ogre');check(statusOn(c,'dazed'),'daze');
  near(hit('goblin',c,'monster'),10,'no breach on passive hit');
  near(hit('spikes'),12.2,'breach');near(hit('spikes'),10,'consume breach');
  use('Kindling');c.burnUntil=fl.time+5;near(hit('fire'),8,'fire traded for fear');
  check(c.fear>0,'cinder fear');near(hit('fire'),10,'cinder cooldown');
  use('Sputter');clearStatus(c,'bleed');hit('bolt');check(statusOn(c,'bleed'),'lightning bleed');
  use('Sludge','Acid');clearStatus(c,'burn');setStatus(c,'wet',3);
  near(hit('arrows'),11.4,'poison before the hit');near(c.poison,3,'wet poisoning');
  use('Oath');const bf=b.fear;hit('skeleton',a,'monster');check(b.fear>bf,'fear splash');
  const bf2=b.fear;hit('skeleton',a,'monster');near(b.fear,bf2,'no passive loop');
  use('Mercy');a.hp=100;near(hit('goblin',a,'monster'),5,'mercy contact');
  near(hit('goblin',a),5,'mercy ability');near(hit('spikes',a),10,'no mercy on traps');
  use('Discord');ydDbReaction(c,'discord');check(rooted(c),'discord root');
  use('Splinters');clearStatus(c,'bleed');ydDbReaction(c,'shatter');check(statusOn(c,'bleed'),'shatter bleed');
  use('Ash','Blast');clearStatus(c,'marked');clearStatus(c,'dazed');
  ydDbReaction(a,'blaze');check(statusOn(c,'marked'),'blaze area');
  ydDbReaction(a,'detonate');check(statusOn(c,'dazed'),'blast area');
  const gear=put('spikes',1,100,6);
  use('Dynamo');ydDbReaction(a,'shock');ydDbReaction(a,'shock');near(gear.cd,4.5,'dynamo lock');
  use('Scald');const before=c.fear;ydDbReaction(a,'steam');check(c.fear>before,'steam fear');
  use('Feast');ydDbReaction(a,'outbreak');near(sk.hp,42,'plague feast');
  use('Metronome');ydDbReaction(a,'frost');ydDbReaction(b,'frost');
  near(gear.cd,4.5,'same reaction does not pair');ydDbReaction(b,'shock');
  near(gear.cd,2,'pair consumes both beats');ydDbReaction(a,'seep');near(gear.cd,2,'fresh pair');
  check(touched.size===44,'each card exercised');

  // Run a real activation through both fireRaw and damageRaw. Only the
  // second click (a monster skill) may spend the room's most recent beat.
  use('Barbs','Relay','Numb');
  fl.time+=10;
  gear.cd=0;
  sk.cd=0;
  sk.hp=55;
  clearStatus(b,'bleed');setStatus(b,'slow',.5);setStatus(b,'poison',1);
  check(fire(gear,1,{lock:[b]}),'live trap fired');
  check(statusOn(b,'bleed')&&b.poison===2&&b.slowUntil>=fl.time+2,'live bleed to seep to slow');
  check(fire(sk,1,{lock:[b]}),'live monster fired');
  near(sk.hp,67,'live relay');
  const current=run.wave;
  run.wave++;
  check(!ydDbMemory(r).family,'discard previous wave beat');
  run.wave=current;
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
        print(lang,p.evaluate('testBeasts()'),'checks')
        assert not errors,errors[:1]
        p.close()
    browser.close()
