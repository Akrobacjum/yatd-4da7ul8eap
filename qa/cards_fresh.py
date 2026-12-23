"""The 109 cards of the 0.36 dungeon elements: each one alone, doubled, and quiet when its condition is missing. Run after build.py."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testFresh=()=>{
  let n=0,seed=77,label='';
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function check(v,k){if(!v)throw Error(label+': '+k);n++}
  const near=(a,b,k)=>check(Math.abs(a-b)<1e-6,k+' '+a+' vs '+b);
  const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()};
  dismiss();clearSave();userStarted=true;Object.assign(window.YD,{demo:false,mode:'auto'});
  newRun(false,4);dismiss();run.wave=2;startBuild();dismiss();run.omens={};run.tutorial=false;
  const cards=UPGRADES.filter(u=>u.id.startsWith('dn'));

  // The set: how many, of what kind, for which element, and who may be offered what.
  check(cards.length===109,'size '+cards.length);
  const count=(f,v)=>cards.filter(u=>u[f]===v).length;
  check(count('rar','c')===42&&count('rar','r')===52&&count('rar','l')===15,'rarities');
  check(count('group','heart')===21&&cards.every(u=>u.kind==='card'&&!u.unique),'kinds');
  const els=['knobless','pushfloor','boulder','junkheap','jailer','slaggolem','frostbreath','stormjar','jelly','weepdoll','mara','mourner','bridgetroll',
    'heavychest','hoarder','signpost','gravestone','brokenbanner','falsetracks','stalealembic','falseidol','gargoyle','r_draft','r_oblivion','r_heat','r_dark','k_guard'];
  const of=u=>u.req||(u.all||u.needs)[0];
  for(const t of els)check(cards.filter(u=>of(u)===t&&u.id!=='dnStayAWhile').length===4,'four for '+t);
  run.stage=4;run.unlocked=new Set(Object.keys(ITEMS));
  // 0.37.0: a card of a chamber waits for the chamber, and the joined one is not offered any more
  const placed=cards.filter(u=>u.place),standing=t=>{for(const R of fl.rooms){R.rt=R.rk=null}const R=fl.rooms.find(R=>true);if(t[0]==='r')R.rt=t.slice(2);else if(t)R.rk=t.slice(2)};
  const was=fl.rooms.map(R=>[R,R.rt,R.rk]);standing('');
  check(placed.length===16&&placed.every(u=>!reqOk(u)),'16 chamber cards wait '+placed.length);
  for(const u of placed){standing(u.place);check(reqOk(u),u.id+' with its chamber')}
  for(const [R,a,b] of was){R.rt=a;R.rk=b}
  check(cards.filter(u=>!u.place).every(u=>reqOk(u)===!YD_JOINED[u.id])&&!reqOk(UPG.dnScorch)&&!reqOk(UPG.dfVigil)&&!reqOk(UPG.doubleedge),'the rest reachable, joined ones not');
  for(const t of els){
    run.unlocked=new Set(Object.keys(ITEMS).filter(k=>k!==t));
    for(const u of cards)if(of(u)===t&&!['dnStayAWhile','dnCinders'].includes(u.id))check(!reqOk(u),u.id+' needs '+t);
  }
  run.unlocked=new Set(Object.keys(ITEMS).filter(k=>!els.includes(k)));
  check(!cards.some(reqOk),'nothing without the new elements');
  run.unlocked=new Set(Object.keys(ITEMS));

  startWave();dismiss();fl.time=50;fl.queue=[];fl.gateOpen=true;
  const room=fl.rooms.filter(o=>o.kind==='room'&&o.id!==fl.heart.room).sort((a,b)=>b.tiles.length-a.tiles.length)[0];
  const far=fl.rooms.find(o=>o.kind==='room'&&o!==room&&o.id!==fl.heart.room)||fl.rooms[fl.heart.room];
  const plain={rt:room.rt,rk:room.rk};let h,g,m0;
  // A bare room, a warrior and a friend of his; `use` lays one card on (single or doubled).
  function clean(){
    fl.items.clear();fl.objects.clear();fl.heroes=[];fl.dn=null;fl.bRooms={};fl.rolls=[];room.rt=null;room.rk=null;fl.time+=40;fl.stats=newStats();
    fl.greed=1;fl.stats.crystalTaken=0;run.satiety=0;run.ncGrave=null;run.heartUpWave=run.wave;fl.needNow=0;fl.needFor=run.wave;fl.fed=0;
    const make=()=>{spawnHero(makeHero('warrior',5,run.wave,new Set()));
      const t=room.tiles[room.tiles.length>>1];
      return Object.assign(fl.heroes.at(-1),{inv:[],room:room.id,x:t[0],y:t[1],tx:t[0],ty:t[1],nx:null,ny:null,trait:null,hp:100,max:100,hpK:1,shield:0,fear:0,courage:100,gold:3,loot:0,
        alone:false,lost:false,phobia:null,phys:null,returning:false,fleeing:false,crystal:false,state:'walk',bond:null,nemesis:false,boss:null})};
    h=make();g=make();
  }
  let slot=0;
  function put(type,o={}){
    const t=room.tiles[slot++%room.tiles.length],it={type,x:t[0],y:t[1],cd:0,lvl:1,power:1,...(MONSTERS[type]?{hp:50,max:100}:{}),...o};
    fl.items.set(key(it.x,it.y),it);return it;
  }
  const obj=t=>{fl.bRooms[t]=new Set([room.id])};
  function use(id,fused){mods=freshMods();if(id)fused?fuseApply(UPG[id],mods):UPG[id].apply(mods);mods.fearMult=1;return id?mods[id]:0}
  const seen=new Set();
  // ratio: `f` with the card over `f` without it. `off` undoes the condition: then the card must change nothing.
  function scale(id,set,f,off,cap=9,sign=1){
    label=id;seen.add(id);
    for(const fused of [false,true]){
      const run1=(card,un)=>{clean();slot=0;const x=set()||{};if(un)un(x);const v=use(card?id:null,fused);return [f(x),v]};
      const [a]=run1(false),[b,v]=run1(true);
      near(b/a,sign>0?1+Math.min(cap,v):1-Math.min(cap,v),fused?'doubled':'single');
      if(off){const [c]=run1(false,off),[d]=run1(true,off);near(d,c,'quiet without its condition')}
    }
  }
  const cast=it=>ydDnCast(it,{}),fear=()=>ydDnFear(h,10),dread=(k)=>()=>ydDnDread(h,10,k),hit=(kind,t,dtp)=>()=>ydDnHit(h,10,kind,{type:t},dtp);
  const nobody=()=>{fl.heroes.forEach(o=>o.room=far.id)},later=()=>{fl.time+=30},bare=()=>{fl.items.clear()},noObj=()=>{fl.bRooms={}},noMood=()=>{room.rt=null},hold=()=>{h.ncHold={x:0,y:0,until:fl.time+5}};
  const event=(k,...a)=>()=>ydDnEvent(k,h,...a);

  // Fear
  scale('dnPeephole',hold,fear,()=>{h.ncHold=null});
  scale('dnTears',event('doll'),fear,later);scale('dnNumb',event('frost'),fear,later);scale('dnSeasick',event('push'),fear,later);scale('dnInsomnia',event('mara'),fear,later);
  scale('dnWhoAreYou',()=>{ydDnEvent('forget',null,null,room.id)},fear,later);
  scale('dnWrongTurn',()=>{h.lost=true},fear,()=>{h.lost=false});
  scale('dnManacles',()=>{put('jailer');h.rootUntil=fl.time+3},fear,()=>{h.rootUntil=0});
  scale('dnCinders',()=>{put('slaggolem');h.burnUntil=fl.time+3},fear,bare);
  scale('dnNotFunny',()=>{put('jelly',{ncIn:g.id})},fear,bare);
  scale('dnNoChange',()=>{put('bridgetroll');h.gold=0},fear,()=>{h.gold=1});
  scale('dnCarved',()=>{obj('gravestone');run.ncGrave={wave:1}},fear,()=>{run.ncGrave=null});
  scale('dnTatters',()=>{obj('brokenbanner');put('ogre')},fear,bare);
  scale('dnHeresy',()=>{obj('falseidol');h.type='priest'},fear,()=>{h.type='mage'});
  scale('dnScorch',()=>{obj('gargoyle');h.burnUntil=fl.time+3},fear,noObj);
  scale('dnWhistle',()=>{room.rt='draft'},fear,noMood);
  scale('dnHoldHands',()=>{room.rt='dark';h.alone=true},fear,()=>{h.alone=false});
  // Dread
  scale('dnNoExit',()=>{ydDnEvent('held',g);h.fleeing=true},dread(true),()=>{h.fleeing=false});
  scale('dnEmptyRoom',()=>{h.ncLure={kind:'doll',until:fl.time+9}},dread(false),later);
  scale('dnCompress',event('frost'),dread(true),later);
  scale('dnSandman',()=>{h.state='rest'},dread(true),()=>{h.state='walk'});
  scale('dnLastWill',()=>{h.markUntil=fl.time+5},dread(false),later);
  scale('dnEnvy',()=>{h.ncLure={kind:'chest',until:fl.time+9}},dread(false),()=>{h.ncLure=null});
  scale('dnAllRoads',()=>{ydDnEvent('sign',h,null,room.id)},dread(true),later);
  scale('dnRout',()=>{obj('brokenbanner');h.fleeing=true},dread(false),noObj);
  scale('dnVinegar',()=>{obj('stalealembic');h.type='alchemist'},dread(false),noObj);
  scale('dnSweat',()=>{room.rt='heat';h.burnUntil=fl.time+3},dread(true),noMood);
  scale('dnPitchBlack',()=>{room.rt='dark'},dread(true),noMood);
  scale('dnOffering',()=>{obj('falseidol')},dread(false),noObj);
  scale('dnFever',()=>{room.rt='heat';fl.needNow=20},dread(false),()=>{fl.needNow=0;fl.fed=99});
  label='dnDejaVu';seen.add(label);clean();use(label);for(let i=0;i<7;i++)ydDnEvent('push',h);near(ydDnDread(h,10,true),12,'five pushes at most');near(ydDnDread(g,10,true),10,'his own');
  label='dnStayAWhile';seen.add(label);clean();use(label);ydDnEvent('push',h);ydDnEvent('push',h);ydDnEvent('lure',h);near(ydDnDread(h,10,true),12.4,'two ways');
  // Power of elements
  const other=k=>x=>{fl.items.forEach((o,i)=>{if(o.type===k)fl.items.delete(i)})};
  const pow=(id,t,set,off,cap=1.4)=>scale(id,()=>{const it=put(t);set&&set(it);return it},cast,off,cap);
  pow('dnBowling','ogre',()=>put('boulder'),other('boulder'));pow('dnBowling','boulder',()=>put('ogre'),other('ogre'));
  pow('dnScrapyard','mimic',()=>put('junkheap'),other('junkheap'));pow('dnScrapyard','junkheap',()=>put('mimic'),other('mimic'));
  pow('dnFurnace','fire',()=>put('slaggolem'),other('slaggolem'));
  pow('dnHeartburn','fire',()=>obj('gargoyle'),noObj);
  pow('dnHotHeart','slaggolem',()=>{fl.needNow=20},()=>{fl.needNow=0;fl.fed=99});
  pow('dnBadDream','portrait',()=>put('mara'),other('mara'));
  pow('dnHowl','portrait',()=>{room.rt='draft'},noMood);
  pow('dnBlackVeil','skeleton',()=>{h.markUntil=fl.time+5},later);
  pow('dnDigger','zombie',()=>obj('gravestone'),noObj);
  pow('dnFlutter','bats',()=>{room.rt='dark'},noMood);
  pow('dnRedAlert','bellkeeper',()=>{room.rk='guard';h.crystal=true},()=>{h.crystal=false});
  pow('dnLid','spikes',()=>{h.state='loot';h.lootIt={type:'heavychest'}},()=>{h.state='walk'});
  pow('dnCrowd','spikes',()=>{obj('signpost');fl.heroes.push({...g,id:991})},()=>{fl.heroes.pop()});
  pow('dnColdTrail','spikes',()=>obj('falsetracks'),x=>{x.detected=true});
  label='dnCopper';seen.add(label);clean();use(label);{const jar=put('stormjar');near(cast(jar),1,'dry');h.wetUntil=g.wetUntil=fl.time+5;near(cast(jar),1.2,'two wet')}
  label='dnFirstTime';seen.add(label);clean();use(label);{const s=put('spikes');near(cast(s),1,'not yet');ydDnEvent('forget',null,null,room.id);near(cast(s),1.5,'first');near(cast(s),1,'once')}
  label='dnRound';seen.add(label);clean();use(label);near(ydDnLand(),1.25,'landing');
  label='dnSnowball';seen.add(label);clean();use(label);near(ydDnRoll({hit:new Set([1])}),1,'first');near(ydDnRoll({hit:new Set([1,2,3,4,5,6])}),1.45,'three at most');
  // Recharge
  const cdk=it=>ydDnCd(it);
  scale('dnKeyRing',()=>{const s=put('spikes');put('jailer');return s},cdk,other('jailer'),.45,-1);
  scale('dnFerment',()=>{obj('stalealembic');return put('miasma')},cdk,noObj,.45,-1);
  scale('dnBellows',()=>{room.rt='heat';return put('fire')},cdk,noMood,.45,-1);
  scale('dnNightShift',()=>{room.rk='guard';return put('alarmplate')},cdk,()=>{room.rk=null},.45,-1);
  // Wounds
  scale('dnDust',()=>{h.blindUntil=fl.time+3},hit('trap','spikes'),later,1);
  scale('dnIndigestion',event('spit'),hit('trap','spikes'),later,1);
  scale('dnStopThief',()=>{h.ncLure={kind:'loot',until:fl.time+9}},hit('trap','spikes'),()=>{h.ncLure=null},1);
  scale('dnOwnTrail',()=>{obj('falsetracks');h.type='ranger'},hit('trap','spikes'),noObj,1);
  scale('dnDoorAjar',()=>{room.rt='draft';h.crystal=true},hit('trap','spikes'),()=>{h.crystal=false},1);
  scale('dnBackDoor',hold,hit('monster','ogre'),()=>{h.ncHold=null},1);
  scale('dnDeserter',()=>{obj('brokenbanner');h.fear=60},hit('monster','ogre'),()=>{h.fear=10},1);
  scale('dnStiff',()=>{room.rt='draft';h.slowUntil=fl.time+4},hit('trap','spikes'),noMood,1);
  scale('dnIcicles',event('frost'),hit('trap','spikes','pierce'),later,1);
  scale('dnMould',()=>obj('stalealembic'),hit('poison','miasma','poison'),noObj,1);
  scale('dnTinder',()=>{room.rt='heat'},hit('burn','fire','fire'),noMood,1);
  // Guard of monsters
  const guard=it=>ydDnGuard(it,10);
  scale('dnRollCall',()=>{h.rootUntil=fl.time+3;return put('jailer')},guard,()=>{h.rootUntil=0},.7,-1);
  scale('dnTempered',()=>put('slaggolem',{ncStop:fl.time+3}),guard,later,.7,-1);
  scale('dnMoth',()=>put('mara'),guard,null,.7,-1);
  scale('dnMineMine',()=>{put('loot');return put('hoarder')},guard,other('loot'),.7,-1);
  scale('dnStew',()=>{room.rk='guard';return put('tracker')},guard,()=>{room.rk=null},.7,-1);
  scale('dnEmber',()=>{room.rt='dark';return put('ogre')},guard,noMood,.7,-1);
  // Everything that happens once: a cooldown, a status, Satiety, Greed, Essence or fear.
  function once(id,set,act,read,want,wantFused){
    label=id;seen.add(id);
    for(const fused of [false,true]){
      clean();slot=0;const x=set?set():null;use(null);const a0=read(x);act(x);const base=read(x)-a0;
      clean();slot=0;const y=set?set():null;use(id,fused);const a1=read(y);act(y);
      near(read(y)-a1-base,fused?wantFused:want,fused?'doubled':'single');
    }
  }
  const trap=(t='spikes')=>()=>put(t,{cd:30}),cd=x=>-x.cd,sat=()=>run.satiety||0,ev=(k,...a)=>x=>ydDnEvent(k,h,...a);
  once('dnHinges',trap(),x=>ydDnEvent('held',h,null),cd,1.5,4.125);
  once('dnTreadmill',trap('pushfloor'),x=>ydDnEvent('land',h,x),cd,2,5.5);
  once('dnLullaby',trap(),x=>ydDnEvent('doll',h,x),cd,2,6.25);
  once('dnPilgrim',trap(),x=>ydDnEvent('idol',h),cd,3,8.25);
  once('dnShiny',trap(),x=>ydDnEvent('coins',h,x),cd,1.5,4.125);
  once('dnShortcut',trap(),x=>ydDnEvent('sign',h,null,room.id),cd,2,6.25);
  once('dnDetour',trap(),x=>ydDnEvent('tracks',h,null,room.id),cd,4,11);
  once('dnReveille',()=>{room.rk='guard';return put('alarmplate',{cd:30})},x=>{fl.stats.crystalTaken=1;ydDnEvent('theft',h)},cd,8,22);
  once('dnLeyden',()=>{put('stormjar');return put('spikes',{cd:30})},x=>ydDnAfterFire(x),cd,.8,2.2);
  once('dnStormfront',()=>put('stormjar'),x=>ydDnEvent('spark',null,{type:'stormjar',x:x.x,y:x.y}),x=>x.ncQ||0,1,3);
  once('dnRetort',()=>{const j=put('jelly');put('miasma');return j},()=>ydDnAfterFire([...fl.items.values()].find(o=>o.type==='miasma')),x=>x.hp,8,22);
  once('dnCut',()=>put('bridgetroll'),x=>ydDnEvent('toll',h,x),x=>x.hp,12,33);
  const four=k=>()=>{for(let i=0;i<9;i++)ydDnEvent(k,h,put('ogre'),k==='forget'?room.id:undefined)};
  once('dnHush',null,four('doll'),sat,4,11);once('dnTwoStomachs',null,four('gulp'),sat,6,16.5);once('dnTip',null,four('toll'),sat,6,16.5);
  once('dnMemorial',null,ev('grave',null,room.id),sat,3,8.25);once('dnSweet',null,four('forget'),sat,6,16.5);
  once('dnWhiteFlag',()=>obj('brokenbanner'),four('flee'),sat,9,24.75);
  once('dnFlowers',null,ev('grave',null,room.id),()=>fl.essence,2,5);once('dnBail',null,four('cuff'),()=>fl.essence,2,5);
  const left=k=>()=>Math.max(0,(h[k]||-1)-fl.time);
  once('dnMoss',null,()=>ydDnHit(h,1,'trap',{type:'boulder'},'blunt'),left('markUntil'),3,9);
  once('dnNail',null,()=>ydDnHit(h,1,'trap',{type:'junkheap'},'blunt'),left('bleedUntil'),3,9);
  once('dnAmber',null,()=>ydDnHit(h,1,'trap',{type:'stormjar'},'shock'),left('dazedUntil'),1.2,3.5);
  once('dnFingers',null,ev('chest',null,room.id),left('bleedUntil'),4,12);
  once('dnBuffet',null,four('bomb'),sat,15,41.25);once('dnRefund',null,ev('bombBack'),left('markUntil'),8,16);
  once('dnBranded',null,ev('holy'),left('markUntil'),5,15.625);
  once('dnGlacier',null,()=>ydDnReaction(g,'frost'),left('slowUntil'),2,6);
  once('dnWake',()=>{g.markUntil=fl.time+5},()=>ydDnEvent('death',g),left('markUntil'),4,12);
  label='greed';
  for(const [id,k] of [['dnTollBill','toll'],['dnBackVault','hoard'],['dnAgain','forget'],['dnTwoKeys','chest']]){
    seen.add(id);clean();use(id);const a=fl.greed;ydDnEvent(k,h,k==='chest'?g:put('ogre'),room.id);const b=fl.greed;for(let i=0;i<9;i++)ydDnEvent(k,h,k==='chest'?g:put('ogre'),room.id);
    const c=fl.greed;ydDnEvent(k,h,k==='chest'?g:put('ogre'),room.id);check(b>a&&c>b&&fl.greed===c,id+' grows, then stops');
  }
  label='dnJunkFair';seen.add(label);clean();use(label);for(let i=0;i<5;i++)put('junkheap');{const p=[];ydDnGreedParts(p);near(p[0][1],.12,'three heaps')}
  label='fear once';
  for(const [id,act] of [['dnGravel',()=>ydDnHit(g,1,'trap',{type:'boulder'},'blunt')],['dnQuarrel',()=>ydDnEvent('sign',g,null,room.id)],['dnAftertaste',()=>ydDnEvent('sip',h)],
    ['dnCortege',()=>ydDnDown(put('skeleton'))]]){
    seen.add(id);clean();if(id==='dnCortege')put('mourner');use(null);act();check(h.fear===0,id+' quiet');use(id);act();check(h.fear>0,id+' scares');
  }
  label='';for(const u of cards)check(seen.has(u.id),'untested '+u.id);
  check(ydDnEvent.length===4,'signature');

  // Families: a rune works on the new members as on the old ones.
  clean();mods=freshMods();
  for(const [f,t,old] of [['mech','boulder','spikes'],['fire','slaggolem','fire'],['alch','jelly','flood'],['haunt','mara','ghost'],['undead','mourner','skeleton'],['green','bridgetroll','ogre'],['treasure','hoarder',FAMILIES.treasure.items[0]]]){
    check(FAMILY_OF[t]===f,t+' in '+f);run.famLv={};const a=famK(t);run.famLv={[f]:3};check(famK(t)>a&&famLv(t)===3&&Math.abs(famK(t)/a-famK(old)/(run.famLv={},famK(old)))<1e-9,'rune of '+f);
  }
  // A raid saved half way remembers who was pushed and what was forgotten.
  clean();mods=freshMods();ydDnEvent('push',h);ydDnEvent('forget',null,null,room.id);
  const back=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({run,fl})))).fl;
  check(back.heroes[0].dn.pushes===1&&back.dn.rooms[room.id]===1&&back.dn.nAgain===undefined,'saved');
  return n;
};
"""
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    path = Path(tmp) / 'index.html'
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert html.count(HOOK) == 1
    path.write_text(html.replace(HOOK, TEST + HOOK), encoding='utf-8')
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox'])
    for lang in ['pl', 'en']:
        p = browser.new_page(locale=lang, offline=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(e.stack))
        p.goto(path.as_uri())
        assert not errors, errors[:1]
        print(lang, p.evaluate('testFresh()'), 'checks')
        assert not errors, errors[:1]
        p.close()
    browser.close()
