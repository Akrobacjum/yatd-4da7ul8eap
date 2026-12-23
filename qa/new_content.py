"""How the dungeon elements added in Beta 0.36.0 behave, one short scene each. Run after build.py."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.NEW={traps:['knobless','weepdoll','frostbreath','stormjar','pushfloor','boulder','junkheap'],mons:['jailer','mourner','jelly','slaggolem','hoarder','bridgetroll','mara'],objs:['heavychest','signpost','gravestone','brokenbanner','falsetracks','stalealembic','falseidol','gargoyle'],rt:['draft','oblivion','heat','dark']};
window.setupNew=([mode,seed,wave,lv,types])=>{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  window.YD.mode=mode;userStarted=true;S.volume=S.music=0;perfTest();while(modalKind)closeModal();
  run.wave=wave;const cells=[...run.layout.cells.values()];cells.forEach((c,i)=>{if(i%3===0)c.rt=NEW.rt[(i/3|0)%4];if(i%5===1)c.rk=['guard','ogre','junk','prison'][(i/5|0)%4];});
  if(window.PURE)cells.forEach((c,i)=>{c.objs=[];if(i%3===0)c.rk=null;if(c.rk==='guard')c.rt=null;});run.items.clear();startBuild(true);while(modalKind)closeModal();
  const all=types||[...NEW.traps,...NEW.mons,...NEW.objs];[...all,'flood','fire','miasma','spikes','loot','oilslick','cage','snare'].forEach(t=>run.unlocked.add(t));
  fl.essence=1e6;let miss=[];
  const lp=types?types:[...NEW.traps,...NEW.traps,...NEW.mons,...NEW.mons,...NEW.objs,...NEW.objs,'flood','fire','miasma','spikes','loot','loot','oilslick','cage','snare'];
  const P=shortestPath();
  lp.forEach((t,i)=>{let sp=[];for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(t,x,y))sp.push([x,y]);
    const near=sp.filter(q=>P.some(p=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])<=2));if(near.length)sp=near;
    if(!sp.length){miss.push(t);return;}const s=sp[Math.floor(Math.random()*sp.length)];const n=fl.items.size;tryPlace(t,s[0],s[1]);const it=fl.items.get(key(s[0],s[1]));
    if(!it||it.type!==t){miss.push('X'+t);return;}
    if(ACTIVE[t]||BUILDINGS[t]){const k=lv??(1+i%3);for(let q=1;q<k;q++)upgradeItem(it,(i+seed)%2?'A':'B');}});
  while(modalKind)closeModal();run.next=makeWave(run.wave);return miss;
};
window.mech=()=>{
  const out=[];const ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x!==undefined?' ['+x+']':''));
  const T=(n,f)=>{try{f()}catch(e){out.push('EXC  '+n+' '+(e.stack||e).toString().slice(0,300))}};
  const fresh=(types,lv,br,cfg)=>{ // a room with the given items around, one party inside
    setupNew(['classic',777,5,1,[]]);
    const c=cfg||{};const R=fl.rooms.filter(R=>R.kind==='room'&&R.id!==fl.heart.room).sort((a,b)=>b.tiles.length-a.tiles.length)[0];
    if(c.rt!==undefined){const cell=[...run.layout.cells.values()];R.rt=c.rt;}
    types.forEach(t=>run.unlocked.add(t));fl.essence=1e6;
    const its=types.map(t=>{const sp=[];for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(t,x,y)&&(t==='knobless'||slotRoom(t,x,y)===R.id||roomOf(x,y)===R.id))sp.push([x,y]);
      const m=roomMid(R);sp.sort((a,b)=>Math.hypot(a[0]-m[0],a[1]-m[1])-Math.hypot(b[0]-m[0],b[1]-m[1]));const s=sp[0];if(!s)throw Error('no place '+t);tryPlace(t,s[0],s[1]);const it=fl.items.get(key(s[0],s[1]));for(let q=1;q<(lv||1);q++)upgradeItem(it,br||'A');return it});
    while(modalKind)closeModal();run.next=makeWave(run.wave);startWave();while(modalKind)closeModal();run1(6);
    const mid=roomMid(R),N=fl.rooms.find(q=>q.x0===R.x0&&q.y0===R.y0&&q.kind==='room');if(c.rt!==undefined)N.rt=c.rt;
    return {R:N,its};
  };
  const run1=s=>{for(let i=0;i<s/.05;i++){if(fl.check){resolveCheck((fl.check.g0+fl.check.g1)/2);clearCheck();}realNow+=.05;step(.05);}};
  const put=(h,x,y)=>{h.x=x;h.y=y;h.tx=x;h.ty=y;h.nx=h.ny=null;h.prog=0;h.path=[];h.room=roomOf(x,y);h.state='walk';h.lost=false;h.ncLure=null;h.needPlan=true;};
  const by=(it,d=1)=>roomTilesNear(it.x,it.y,d+.9,roomOf(it.x,it.y)).filter(t=>walkable(t[0],t[1])&&Math.max(Math.abs(t[0]-it.x),Math.abs(t[1]-it.y))===d)[0];
  T('stormjar',()=>{const {its:[jar,fl0]}=fresh(['stormjar','flood']);const h=alive()[0],p=by(jar);put(h,...p);
    for(let i=0;i<3;i++)ydNcAfterFire(fl0,[]);ok('jar charges',jar.ncQ===3,jar.ncQ);setStatus(h,'wet',6,'flood');const hp=h.hp;jar.cd=0;let f=0;for(let i=0;i<40&&!f;i++){put(h,...p);run1(.05);if(jar.ncQ===0||h.hp<hp)f=1;}
    ok('jar fires on a wet hero',f&&h.hp<hp,Math.round(hp-h.hp));});
  T('stormjar dry',()=>{const {its:[jar]}=fresh(['stormjar']);const h=alive()[0];put(h,...by(jar));h.fear=0;const hp=h.hp;ydNcFire(jar,{pw:1,cpow:1,D:1,area:[],cd:3,list:[]});ok('empty jar has no target',!ydNcTargets(jar).length);jar.ncQ=3;ok('full jar reaches the dry',ydNcTargets(jar).includes(h));ydNcFire(jar,{pw:1,cpow:1,D:1,area:[],cd:3,list:[]});ok('jar slows and scares the dry at I without a wound',h.hp===hp&&h.fear>0&&statusOn(h,'slow'));});
  T('knobless',()=>{const {its:[d]}=fresh(['knobless']);const h=alive()[0];const n=DIRS.map(q=>[d.x+q[0],d.y+q[1]]).find(q=>walkable(q[0],q[1]));put(h,...n);h.fear=h.courage;h.fleeing=true;h.path=[[d.x,d.y]];ok('door sees a runaway',ydNcAtDoor(h,d));ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:8,list:[]});ok('holds him',ydNcHeld(h),(h.ncHold.until-fl.time).toFixed(1));ok('step is stopped',ydNcDoor(h,[d.x,d.y]));});
  T('weepdoll',()=>{const {its:[d]}=fresh(['weepdoll']);const hs=alive();hs.forEach((h,i)=>put(h,...(by(d,2)||by(d,1))));const h=hs.find(x=>x!==leader())||hs[0];const f=h.fear;ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:20,list:[]});const l=alive().find(h=>h.ncLure);ok('doll calls one',!!l&&alive().filter(h=>h.ncLure).length===1);const f0=l.fear;for(let i=0;i<300&&l.ncLure;i++){alive().forEach(h=>{if(h!==l){h.state='wait';h.timer=1}});run1(.05);}ok('and scares him there',bt('weepdoll').hits>0||l.fear>f0,(l.fear-f0).toFixed(1)+' '+l.state+' '+[l.x,l.y,d.x,d.y]+' hits '+bt('weepdoll').hits);});
  T('frostbreath',()=>{const {its:[d]}=fresh(['frostbreath']);const [a,b]=alive();const ar=areaOf(d);ok('frost reach',ar.length>=3,ar.length);setStatus(a,'wet',6,'flood');ydNcFire(d,{pw:1,cpow:1,D:1,area:ar,cd:9,list:[a,b]});ok('wet one freezes',rooted(a)&&!statusOn(a,'wet'));ok('dry one is slowed',statusOn(b,'slow')&&!rooted(b));});
  T('pushfloor',()=>{const {its:[d]}=fresh(['pushfloor'],3);const h=alive()[0];put(h,d.x,d.y);h.ldx=1;h.ldy=0;let to=ydNcPushTo(h,d);if(!to){h.ldx=0;h.ldy=1;to=ydNcPushTo(h,d);}ok('has where to push',!!to,to);ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:9,list:[h]});let i=0;while(h.sliding&&i++<200)run1(.05);ok('landed there',i<200&&h.x===to[0]&&h.y===to[1],[h.x,h.y]);});
  T('boulder',()=>{for(const lv of[1,3]){const {its:[d]}=fresh(['boulder'],lv);const h=alive()[0],ar=areaOf(d);ydNcFire(d,{pw:1,cpow:1,D:1,area:ar,cd:9,list:[]});const len=fl.rolls[0].len,hp=h.hp;let i=0;while(fl.rolls.length&&i++<400){if(!h.dead)put(h,...ar[Math.min(2,ar.length-1)]);ydNcRolls(.05);}ok('boulder hits '+lv,h.hp<hp||h.dead,Math.round(hp-h.hp)+' len '+len);ok('boulder stops '+lv,i<400,i);}});
  T('junkheap',()=>{const {its:[d]}=fresh(['junkheap'],3,'B');const h=alive()[0];const hp=h.hp;ydNcFire(d,{pw:1,cpow:1,D:1,area:areaOf(d),cd:9,list:[h]});ok('junk hurts, blinds, slows',h.dead||(h.hp<hp&&h.blindUntil>fl.time&&statusOn(h,'slow')));});
  T('jailer',()=>{const {its:[d]}=fresh(['jailer']);const h=alive()[0];put(h,...by(d));ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:9,list:[]});ok('jailer binds',h.dead||rooted(h));});
  T('mourner',()=>{const {its:[d]}=fresh(['mourner']);const h=alive()[0];put(h,...by(d));ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:9,list:[]});ok('mourner marks',alive().some(h=>statusOn(h,'marked')));ok('blade cannot touch',ydNcHurt(d,10,{type:'warrior'})===0&&ydNcHurt(d,10,{type:'mage'})===10);});
  for(const k of['flood','fire','oilslick','miasma'])T('jelly '+k,()=>{const {its:[d,t]}=fresh(['jelly',k]);const h=alive()[0];h.hp=h.max;h.boss=null;put(h,...by(d));ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:9,list:[]});ok('swallowed',h.gone&&d.ncIn===h.id);ydNcAfterFire(t,[[d.x,d.y]]);ok('soaked '+k,d.ncSoak==={flood:'wet',fire:'burn',oilslick:'oiled',miasma:'poison'}[k],d.ncSoak);
    const s=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({run,fl}))));run=s.run;fl=s.fl;const g=byId(h.id);let i=0;while(g.swallow&&i++<240)run1(.05);ok('spat out after a save',!g.gone&&!g.swallow&&fl.items.get(key(d.x,d.y)).ncIn==null,i);const q={flood:'wet',fire:'burn',oilslick:'oiled',miasma:'poison'}[k];ok('covered in it',g.dead||statusOn(g,q));});
  T('jelly dies',()=>{const {its:[d]}=fresh(['jelly']);const h=alive()[0];h.hp=h.max;put(h,...by(d));ydNcFire(d,{pw:1,cpow:1,D:1,area:[],cd:9,list:[]});d.hp=0;run1(.3);ok('jelly dead lets go',!h.gone&&!h.swallow);});
  T('slag',()=>{const {its:[d,f,w]}=fresh(['slaggolem','fire','flood']);d.hp=d.max*.4;const a=d.hp;ydNcAfterFire(f,[]);ok('fire mends the golem',d.hp>a,Math.round(d.hp-a)+'/'+d.max);ydNcAfterFire(w,[]);ok('water stops it',ydNcStill(d));ok('no blows while cold',Array.isArray(ydNcTargets(d))&&!ydNcTargets(d).length);run1(3.3);ok('it warms up',!ydNcStill(d));});
  T('hoarder',()=>{const {its:[d,l]}=fresh(['hoarder','loot'],3);l.seenWave=run.wave;alive().forEach(h=>{const e=fl.ent;put(h,e.x,e.y);});const from=[l.x,l.y];let i=0,c=0;while(i++<1200){alive().forEach(h=>{if(!h.ncLure)h.timer=1});step(.05);realNow+=.05;if(d.ncCarry)c=1;if(c&&!d.ncCarry)break;}ok('hoarder takes and drops loot',c&&!d.ncCarry,(fl.stats.hoards||0)+' '+from+'->'+[l.x,l.y]+' t'+i);
    if(d.ncCarry||c){const n=[...fl.items.values()].filter(x=>x===l).length;ok('loot kept',n===1,n);} });
  T('hoarder save',()=>{const {its:[d,l]}=fresh(['hoarder','loot']);l.homeX=l.x;l.homeY=l.y;fl.items.delete(key(l.x,l.y));d.ncCarry=l;d.ncTo=[l.x,l.y];ydNcCarryHome();ok('carried loot goes home',!d.ncCarry&&fl.items.get(key(l.x,l.y))===l);});
  T('troll',()=>{const {its:[d]}=fresh(['bridgetroll']);const h=alive()[0];h.gold=3;h.intent='';h.crystal=null;put(h,...by(d));ok('toll taken',ydNcToll(h,d)===1&&h.gold===2);h.ncPay=null;ok('then free to pass',ydNcToll(h,d)===2);ok('and not struck',!ydNcTargets(d).includes(h));});
  T('mara',()=>{const {its:[d]}=fresh(['mara']);const h=alive()[0];h.state='rest';h.restAt=1;const f=h.fear;ydNcDriftNear(d,h,.5,1);ok('mara sits on a sleeper',h.fear>f&&d.ncSit>fl.time,(h.fear-f).toFixed(1));});
  T('idol',()=>{const {its:[d],R}=fresh(['falseidol']);const h=alive()[0];h.type='cultist';h.ncSeen=new Set();put(h,...(by(d,2)||by(d)));let i=0,l=0;while(i++<400){run1(.05);if(h.ncLure&&h.ncLure.kind==='idol')l=1;if(fl.stats.ncIdols)break;}ok('cultist drinks from the idol',l&&fl.stats.ncIdols>0,i);});
  // The decoy: whoever takes it apart sets the room off and locks its other traps till the wave ends, or till the decoy is smashed.
  T('decoy',()=>{
    const set=()=>{const {its:[d,a,b],R}=fresh(['decoy','spikes','fire']);const [h,o]=alive();fl.heroes.forEach(q=>{put(q,fl.ent.x,fl.ent.y);q.hp=q.max=1000;q.fear=0});
      for(const q of [h,o]){q.type='thief';q.T=HEROES.thief;q.R={...q.R,fail:0,sapper:0};}for(const t of [d,a,b])t.detected=true;return {d,a,b,h,o,r:roomOf(d.x,d.y)}};
    const near=t=>disarmSpots(t).find(p=>walkable(p[0],p[1]));
    const work=(h,t)=>{put(h,...near(t));beginDisarm(h,t);let i=0;while(i++<400&&h.state==='disarm'){h.fear=0;updateHero(h,.05)}};
    let {d,a,b,h,o,r}=set();
    work(h,a);ok('without the alarm a trap is disarmed',a.disabled&&!disarmLocked(b));
    ({d,a,b,h,o,r}=set());put(o,...near(b));beginDisarm(o,b);o.timer=99;
    work(h,d);ok('the alarm locks the room',d.alarmed&&decoyLocked(r)&&disarmLocked(a)&&disarmLocked(b)&&!disarmLocked(d));
    updateHero(o,.05);ok('a friend at work gives up',o.state!=='disarm'&&!b.disabled);
    work(h,a);ok('and nothing else is disarmed',!a.disabled&&!b.disabled);
    ok('nor picked as the next job',!disarmJob(h,bfs(h.tx,h.ty,{})));
    h.grudgeOn=a;h.grudgeUntil=fl.time+99;ok('not even for a grudge',!grudgeJob(h,bfs(h.tx,h.ty,{})));h.grudgeOn=null;
    ok('kept in a saved raid',ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({d})))).d.locks===true);
    smashDone(h,{x:d.x,y:d.y,kind:'b',ref:d});ok('a smashed decoy lets go',d.broken&&!disarmLocked(a));work(h,a);ok('and the trap can be disarmed',a.disabled);
    ({d,a,b,h,o,r}=set());smashDone(h,{x:d.x,y:d.y,kind:'b',ref:d});ok('the axe rings but locks nothing',d.alarmed&&!decoyLocked(r));
    ({d,a,b,h,o,r}=set());h.lvl=12;fl.party.prep={room:r,th:h.id};finishPrep();ok('from the doorway too: the decoy first, then nothing',d.alarmed&&!a.disabled&&!b.disabled&&fl.stats.prepDisarms===1,fl.stats.prepDisarms);
  });
  // The gargoyle: a bomb thrown at a trap or a monster of his room comes back to the thrower, once; elsewhere it works as before.
  T('gargoyle',()=>{
    for(const kind of ['trap','monster']){
      const {its:[d,t]}=fresh(['gargoyle',kind==='trap'?'spikes':'ogre']);const hs=alive().sort((a,b)=>(a.type==='mage')-(b.type==='mage')),h=hs[0],mate=hs[1];   // a mage's spell would hurt the ogre too
      hs.forEach(o=>{put(o,fl.ent.x,fl.ent.y);o.inv=o.inv.filter(i=>i.type!=='bomb');o.ncSeen=new Set();o.hp=o.max=1000;o.shield=0});
      const p=by(t);put(h,...p);h.rank=0;h.inv.push({type:'bomb',r:1});const hp=h.hp,mhp=t.hp;
      if(kind==='trap')bombTrap(h,t);else{h.state='fight';h.foe=t;let i=0;while(i++<60&&h.inv.some(b=>b.type==='bomb')){h.state='fight';h.foe=t;updateHero(h,.05)}}
      ok('bomb at a '+kind+' is swallowed',fl.stats.bombsEaten===1&&!t.disabled&&(kind==='trap'||t.hp===mhp),fl.stats.bombsEaten);
      const saved=JSON.stringify(fl.ncBombs);ok('and waits as plain data',saved.length>20&&fl.ncBombs[0].h===h.id,saved);
      let hurt=0;const real=h.hp;for(let i=0;i<60&&fl.ncBombs.length;i++){fl.time+=.05;ydNcBombs();}
      hurt=real-h.hp;ok('it comes back',hurt>0&&!fl.ncBombs.length&&bt('gargoyle').hits>=1,hurt.toFixed(1));
      h.inv.push({type:'bomb',r:1});ok('he has learnt',ydNcBombShy(h,roomOf(t.x,t.y))&&!ydNcBombShy(h,-1));
      if(kind==='trap'){
        d.broken=true;fl.bRooms=computeBRooms();ok('a smashed one is no obstacle',!ydNcBombShy(h,roomOf(t.x,t.y)));bombTrap(h,t);ok('and the bomb works again',t.disabled);
      }
    }
    const {its:[d]}=fresh(['gargoyle']);const h=alive()[0];put(h,...by(d));ok('more fear beside him',Math.abs(ydNcFearK(h)-1.1)<1e-9);
  });
  T('banner',()=>{const {its:[d],R}=fresh(['brokenbanner']);const h=alive()[0];h.type='paladin';h.ncSeen=new Set();h.fear=0;ydNcEnter(h,R.id,true);ok('paladin shaken',h.fear>0,h.fear);ok('no oath here',!ydNcOath(R.id));});
  T('chest',()=>{const {its:[d]}=fresh(['heavychest']);const hs=alive();hs.forEach(h=>put(h,...by(d)));d.seenWave=run.wave;ydNcChest(hs[0],d);ok('calls a helper',hs.some(h=>h.ncLure&&h.ncLure.kind==='chest'));});
  T('grave',()=>{const {its:[d]}=fresh(['gravestone']);run.ncGrave={nm:['Jan','X'],female:false,type:'warrior',wave:run.wave-1,mates:[]};const hs=alive();const p=by(d);hs.forEach(h=>put(h,...p));let i=0;while(i++<200&&!fl.stats.graves){hs.forEach(h=>{if(!h.dead)h.room=roomOf(d.x,d.y)});run1(.05);}ok('grave is read',fl.stats.graves>0,i);});
  T('sign',()=>{const {its:[d]}=fresh(['signpost']);const p=by(d);let i=0;while(i++<200&&!fl.stats.signposts){alive().forEach(h=>put(h,...p));run1(.05);}ok('signpost argument',fl.stats.signposts>0,i);});
  T('tracks',()=>{const {its:[d]}=fresh(['falsetracks']);const p=by(d);alive()[1].type='ranger';fl.rooms[roomOf(d.x,d.y)].doors.forEach(q=>fl.known[q.y*WW+q.x]=1);let i=0;while(i++<300&&!fl.stats.falseTracks){alive().forEach(h=>put(h,...p));run1(.05);}ok('ranger follows false tracks',fl.stats.falseTracks>0,i+' doors '+fl.rooms[roomOf(d.x,d.y)].doors.map(q=>q.x+':'+q.y+(q.entrance?'E':'')+(fl.known[q.y*WW+q.x]?'k':'')).join(' ')+' det '+JSON.stringify(fl.party.detour)+' plan '+fl.party.plan+' out '+goingOut());});
  T('climates',()=>{for(const rt of['heat','draft','dark']){const {R}=fresh([],1,'A',{rt});const h=alive()[0],p=R.tiles[R.tiles.length>>1];put(h,...p);if(rt==='heat'){setStatus(h,'wet',6,'flood');const w=h.wetUntil;ydNcHero(h,1);ok('heat dries',h.wetUntil<w,(w-h.wetUntil).toFixed(1));}
      if(rt==='draft'){setStatus(h,'burn',4,'fire');h.inv.push({type:'lantern'});ydNcHero(h,.05);ok('draft puts out fire and lamp',!statusOn(h,'burn')&&h.inv.some(x=>x.type==='lantern'&&x.outUntil>fl.time));}
      if(rt==='dark'){h.inv=h.inv.filter(x=>x.type!=='lantern');alive().forEach(o=>o.inv=o.inv.filter(x=>x.type!=='lantern'));ok('dark feeds fear',ydNcFearK(h)>1.05&&ydNcCalm(h)===0,ydNcFearK(h));}}});
  T('oblivion',()=>{const {R}=fresh([],1,'A',{rt:'oblivion'});const hs=alive(),p=R.tiles[R.tiles.length>>1];hs.forEach(h=>put(h,...p));R.tiles.forEach(t=>fl.known[t[1]*WW+t[0]]=1);run1(.6);const e=fl.ent;hs.forEach(h=>put(h,e.x,e.y));run1(1.2);ok('they forget the room',(fl.stats.forgot||0)>0,R.tiles.filter(t=>fl.known[t[1]*WW+t[0]]).length+'/'+R.tiles.length);});
  return out;
};
"""
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    path = Path(td) / 'test.html'
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert HOOK in game
    path.write_text(game.replace(HOOK, CHECK + HOOK), encoding='utf-8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(locale='pl-PL')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(path.as_uri())
    rows = page.evaluate('mech()')
    browser.close()
bad = [r for r in rows if r.startswith(('FAIL', 'EXC'))]
print(len(rows), 'scenes and facts.', len(bad), 'failed')
assert not bad and not errors, (bad, errors)
