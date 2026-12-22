"""Heroes must not stand about or block each other: one short scene per stall found before Beta 0.36.0.
Run python build.py, then CHROMIUM=/path/to/chromium python qa/hero_flow.py [other.html]"""
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.heroFlow=()=>{
  const out=[]; let seed=4242;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x!==undefined?' ['+x+']':''));
  const T=(n,f)=>{try{f()}catch(e){out.push('EXC  '+n+' '+(e.stack||e).toString().slice(0,300))}};
  const run1=(s,each)=>{for(let i=0;i<s/.05;i++){if(fl.check){resolveCheck((fl.check.g0+fl.check.g1)/2);clearCheck();}realNow+=.05;step(.05);if(each&&each())return i*.05;}return -1;};
  const put=(h,t)=>{h.x=h.tx=t[0];h.y=h.ty=t[1];h.nx=h.ny=null;h.prog=0;h.path=[];h.room=roomOf(...t);h.state='walk';h.lost=false;h.needPlan=true;h.hp=h.max;h.fear=0;h.trait=null;};
  const fresh=(types)=>{   // an empty dungeon and a small party of the given classes, all of them inside
    for(let i=0;modalKind&&i<30;i++)closeModal();
    userStarted=true;window.YD.mode='auto';newRun(false);for(let i=0;modalKind&&i<30;i++)closeModal();
    run.wave=3;run.items.clear();startBuild(true);for(let i=0;modalKind&&i<30;i++)closeModal();run.next=makeWave(3);
    startWave();fl.queue=[];fl.heroes.length=0;fl.gateOpen=true;fl.time=5;
    types.forEach(t=>spawnHero(makeHero(t,3,3,new Set())));
    const P=fl.party;P.plan='explore';P.leaderId=fl.heroes[0].id;fl.heroes.forEach(h=>h.plan='explore');fl.tiles.forEach((v,i)=>{fl.known[i]=1;});
    return fl.heroes;
  };
  const free=r=>fl.rooms[r].tiles.filter(t=>walkable(t[0],t[1])&&!fl.items.has(key(t[0],t[1]))&&!(t[0]===fl.heart.x&&t[1]===fl.heart.y));
  const beside=()=>free(fl.heart.room).filter(t=>Math.abs(t[0]-fl.heart.x)+Math.abs(t[1]-fl.heart.y)===1);
  const assault=hs=>{fl.party.plan='assault';fl.heartKnown=true;fl.party.heartSaid=true;hs.forEach(h=>h.plan='assault');};

  T('heart',()=>{const hs=fresh(['warrior','barbarian']),q=beside();put(hs[0],q[0]);put(hs[1],q[1]);assault(hs);
    const t=run1(4,()=>hs.every(h=>h.state==='boss'));ok('two already beside the heart take hold of it',t>=0,t);
    hs.forEach(h=>{h.state='talk';h.talkUntil=fl.time+1;});const u=run1(5,()=>hs.some(h=>h.state==='boss'));ok('and again after a talk',u>=0,u);});
  T('cultist',()=>{const hs=fresh(['warrior','cultist']),q=beside();put(hs[1],q[0]);hs[1].state='wait';hs[1].timer=.2;
    const t=run1(3,()=>hs[1].state==='drink');ok('a cultist beside the heart drinks',t>=0,t);});
  T('all explored',()=>{const hs=fresh(['warrior','ranger']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room);
    hs.forEach((h,i)=>put(h,free(r)[i]));fl.rooms.forEach(R=>{R.visited=true;});fl.heartKnown=true;fl.heartBy=99;fl.party.heartSaid=false;fl.party.target=-1;
    const t=run1(8,()=>fl.party.plan==='assault');ok('nothing left to explore: they go for the heart',t>=0&&t<7,t);});
  T('errand tile',()=>{const hs=fresh(['barbarian','warrior']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room&&free(i).length>=6),f=free(r);
    const a=f.find(t=>f.some(u=>Math.abs(u[0]-t[0])+Math.abs(u[1]-t[1])===1&&DIRS.filter(d=>f.some(w=>w[0]===u[0]+d[0]&&w[1]===u[1]+d[1])).length>=2)),
      b=f.find(u=>Math.abs(u[0]-a[0])+Math.abs(u[1]-a[1])===1&&DIRS.filter(d=>f.some(w=>w[0]===u[0]+d[0]&&w[1]===u[1]+d[1])).length>=2);
    put(hs[0],a);put(hs[1],b);const[h,o]=hs;o.state='wait';o.timer=9;o.needPlan=false;o.thinkT=9;h.intent='bomb';h.path=[b];h.needPlan=false;h.thinkT=9;
    updateHero(h,.05);ok('a friend idling on the tile an errand needs steps aside',o.nx!==null,o.nx+','+o.ny);});
  T('front line',()=>{const hs=fresh(['mage','warrior']);const w=hs[1];let R,d,m;
    for(R of fl.rooms){if(R.kind!=='room'||R.id===fl.heart.room)continue;for(d of R.doors){m=free(R.id).find(t=>Math.max(Math.abs(t[0]-d.x),Math.abs(t[1]-d.y))===2);if(m&&!d.entrance&&roomOf(d.x,d.y)!==R.id)break;m=null;}if(m)break;}
    if(!m){ok('front line scene (no door to stand in here)',true);return;}
    const g={x:m[0],y:m[1],type:'goblin',max:900,hp:900,power:1,cd:0,anim:0,lvl:1,shot:0,flash:0};fl.items.set(key(...m),g);
    put(w,[d.x,d.y]);put(hs[0],free(R.id).find(t=>Math.max(Math.abs(t[0]-m[0]),Math.abs(t[1]-m[1]))>=2));w.front=g;w.needPlan=true;planHero(w);
    ok('a warrior in the doorway goes for the monster he holds',w.intent==='fight',w.intent);});
  T('revenge',()=>{let n=0;for(let i=0;i<20&&!n;i++){const hs=fresh(['warrior','mage','barbarian']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room&&free(i).length>=8),f=free(r);
      const m=f[f.length-1],g={x:m[0],y:m[1],type:'goblin',max:900,hp:900,power:1,cd:0,anim:0,lvl:1,shot:0,flash:0};fl.items.set(key(...m),g);
      hs.forEach((h,k)=>{put(h,f[k]);h.bond=null;h.rageCd=0;});hs[1].killer=g;
      const d={id:hs[1].id,t:fl.time,knows:new Set(),x:f[1][0],y:f[1][1],room:r,killer:g};if(!avenge(hs[0],hs[1],d))continue;
      if(avenge(hs[2],hs[1],d)){n=-9;break;}planHero(hs[0]);n=hs[0].intent==='fight'&&fl.stats.revengeFights===1?1:-1;}
    ok('one who saw a monster kill a friend goes for it, and only one',n===1,n);});
  T('saved ration',()=>{const hs=fresh(['warrior']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room&&free(i).length>=8),f=free(r);
    const mk=(t,hp)=>{const g={x:t[0],y:t[1],type:'goblin',max:100,hp,power:1,cd:9,anim:0,lvl:1,shot:0,flash:0,shown:true};fl.items.set(key(...t),g);return g;};
    const a=mk(f[0],60),b=mk(f[3],100),s={wave:run.wave};const half=ydShareMeal(s,a,hs[0],6);ok('a goblin keeps half of a ration while nobody needs it',half===3&&!!s.saved&&!s.share,half);
    b.hp=50;ydSavedTick(s);ok('and tosses it to a neighbour who gets hurt',!s.saved&&s.share&&s.share.to===b&&s.share.heal===3);
    fl.time+=1;ydShareTick(s,s.share);ok('who eats it',b.hp===53&&fl.stats.sharedMeals===1,b.hp);});
  T('mentor',()=>{const hs=fresh(['warrior','mage']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room&&free(i).length>=8),f=free(r);
    put(hs[0],f[0]);put(hs[1],f[1]);hs[0].bond={type:'mentor',id:hs[1].id,role:'mentor'};hs[1].bond={type:'mentor',id:hs[0].id,role:'apprentice'};
    say(hs[0],'...',4,2);const w=mentorWatch(hs[0],hs[1]);ok('a mentor who has just spoken still warns his apprentice',w&&fl.stats.mentorWatch===1,w);});
  T('repeats',()=>{const s={wave:run.wave};let n=0;while(!ydUsed(s,'jammed',3)&&n<9){ydUse(s,'jammed');n++;}ok('a scene may come back up to its limit',n===3&&!ydUsed({splashed:true},'splashed',3),n);});
  T('one quarrel roll',()=>{const hs=fresh(['warrior','mage']);const q=quarrelsome(hs[0],hs[1]);let same=true;for(let i=0;i<30;i++)same=same&&quarrelsome(hs[1],hs[0])===q;ok('whether two may quarrel is decided once a wave',same);});
  T('searching',()=>{let n=0;for(let i=0;i<20&&!n;i++){const hs=fresh(['thief','warrior']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room),q=free(r).find(t=>DIRS.some(d=>walkable(t[0]+d[0],t[1]+d[1])));const o={x:q[0],y:q[1],kind:'crate'};fl.objects.set(key(...q),o);
      const t=DIRS.map(d=>[o.x+d[0],o.y+d[1]]).find(t=>walkable(t[0],t[1]));const it={x:o.x,y:o.y,type:'mimic',power:1,cd:0,anim:0,lvl:1,shot:0,flash:0};fl.items.set(key(o.x,o.y),it);
      put(hs[0],t);hs[0].look={kind:'obj',sub:o.kind,x:o.x,y:o.y,st:[t[1]*WW+t[0]],it,dwell:.2,at:-1,done:false};
      lookDone(hs[0],hs[0].look);n=fl.stats.lookTraps||0;}
    ok('searching furniture can set off what hides in it',n>0,n);});
  // 0.36.0: the way in and out is one hero wide
  const at=h=>{const p=h.nx===null?0:h.prog;return[h.x+(p?(h.nx-h.x)*p:0),h.y+(p?(h.ny-h.y)*p:0)];};
  const inside=()=>fl.heroes.filter(h=>!h.dead&&!h.gone&&!h.fled);
  const stacked=()=>{const L=inside();return L.some((a,i)=>L.some((b,j)=>j>i&&a.nx===null&&b.nx===null&&a.x===b.x&&a.y===b.y));};
  const wave=n=>{const e=[];for(let i=0;i<n;i++)e.push(makeHero(['warrior','ranger','barbarian','thief'][i%4],3,3,new Set()));return e;};
  T('way in',()=>{fresh(['warrior']);fl.heroes.length=0;fl.queue=wave(4);fl.gateOpen=false;fl.gateT=0;fl.spawnTimer=0;let bad=0,seen=0;
    const t=run1(20,()=>{if(stacked())bad++;const n=fl.heroes.length;if(n>seen){seen=n;const h=fl.heroes[n-1],p=at(h);if(fl.heroes.some(o=>{const q=at(o);return o!==h&&!o.gone&&Math.hypot(q[0]-p[0],q[1]-p[1])<.9;}))bad++;}return !fl.queue.length;});
    ok('four heroes come in one after another, nobody on top of another',t>=0&&!bad,t+' s, '+bad);});
  T('held doorway',()=>{const hs=fresh(['warrior']);const sp=spawnPt(),h=hs[0];put(h,[sp.x,sp.y]);fl.queue=wave(1);fl.spawnTimer=0;fl.doorWait=0;let early=0;
    const t=run1(16,()=>{h.x=h.tx=sp.x;h.y=h.ty=sp.y;h.nx=h.ny=null;h.prog=0;h.state='wait';h.timer=9;if(fl.heroes.length>1)return true;early++;});const n=fl.heroes[1];
    ok('one held in the doorway does not lock the others out, and the next one does not land on him',t>=3.5&&t<=13&&n&&!(n.x===sp.x&&n.y===sp.y),t+' s');});
  T('way out',()=>{const hs=fresh(['warrior','ranger','barbarian']);const f=free(fl.ent.room??roomOf(spawnPt().ix,spawnPt().iy));
    hs.forEach((h,i)=>{put(h,f[i]);h.hp=h.max*.2;h.fleeing=true;h.needPlan=true;});let bad=0;
    const t=run1(25,()=>{if(stacked())bad++;return hs.every(h=>h.fled||h.dead);});ok('three running out go through the door one after another, all of them get out',t>=0&&!bad,t+' s, '+bad);});
  T('out past a held one',()=>{const hs=fresh(['warrior','ranger']);const sp=spawnPt(),o=hs[0],h=hs[1];put(o,[sp.ix,sp.iy]);
    put(h,free(roomOf(sp.ix,sp.iy)).find(t=>Math.abs(t[0]-sp.ix)+Math.abs(t[1]-sp.iy)>=2));h.fleeing=true;h.hp=h.max*.2;
    const t=run1(25,()=>{o.rootUntil=fl.time+1;return h.fled||h.dead;});ok('one held before the door does not lock in the one running out',t>=0&&t<12,t+' s');});
  T('rest apart',()=>{const hs=fresh(['warrior','ranger']);const r=fl.rooms.findIndex((R,i)=>R.kind==='room'&&i!==fl.heart.room&&free(i).length>=8),q=free(r)[3];
    hs.forEach(h=>{put(h,q);h.hp=h.max*.5;h.plan='retreat';h.state='rest';h.needPlan=false;});fl.party.plan='retreat';fl.party.retreatRoom=r;fl.party.restSince=fl.time;
    const t=run1(4,()=>!stacked());ok('two resting on one tile move apart',t>=0&&fl.party.plan==='retreat',t+' s');});
  // 0.36.0: the carrier cannot fight, so he hands the Gloomheart over or puts it down when he is stopped
  const steal=h=>{fl.heartKnown=true;fl.party.heartSaid=true;fl.party.plan='escape';h.plan='escape';h.crystal=true;h.crystalAt=fl.time-9;h.crystalSource='heart';fl.party.carrierId=h.id;fl.stats.crystalTaken=1;fl.chaseAt=fl.time;h.needPlan=true;};
  const mob=(t,hp)=>{const g={x:t[0],y:t[1],type:'goblin',max:hp,hp,power:1,cd:0,anim:0,lvl:1,shot:0,flash:0};fl.items.set(key(...t),g);return g;};
  // a carrier with his way out blocked: he stands on the way, the monster in the door he has to go through
  const corked=(types,hp)=>{const hs=fresh(types),h=hs[0],r=fl.heart.room,D=fl.rooms[r].doors;put(h,free(r)[0]);steal(h);planHero(h);
    const i=h.path.findIndex(p=>D.some(d=>d.x===p[0]&&d.y===p[1])),c=h.path[i],b=h.path[i-1]||[h.x,h.y];
    D.forEach(d=>{if(d.x!==c[0]||d.y!==c[1])d.closedUntil=1e9;});const g=mob(c,hp);put(h,b);steal(h);return{hs,h,g,b,c};};
  T('put down',()=>{const{h,g,b}=corked(['warrior'],60);g.power=.01;let fought=0,down=null;
    const t=run1(4,()=>{if(fl.gem&&!down)down=[fl.gem.x,fl.gem.y];if(h.foe===g&&h.state==='fight')fought++;return !!down&&fought>3;});
    ok('a carrier stopped by a monster puts the Gloomheart down and fights',t>=0&&!h.crystal&&fl.party.carrierId===-1&&down+''===b+'',t+' s');
    ok('it is not back in its chamber',!!fl.gem&&!fl.stats.crystalSaved);
    const u=run1(40,()=>h.crystal);ok('with the monster dead he picks it up again',u>=0&&!(g.hp>0)&&!fl.gem&&fl.party.carrierId===h.id&&fl.party.plan==='escape',u+' s');});
  T('hand over',()=>{const{hs,h,g,b}=corked(['warrior','ranger'],900);g.power=.01;const o=hs[1];put(o,DIRS.map(d=>[b[0]+d[0],b[1]+d[1]]).find(t=>walkable(t[0],t[1])&&!fl.items.has(key(t[0],t[1]))));o.plan='escape';
    const t=run1(3,()=>o.crystal);ok('with a friend beside him he hands it over and fights',t>=0&&!fl.gem&&h.state==='fight'&&h.foe===g&&fl.stats.gemPasses===1,t+' s');
    const n=run1(3,()=>h.state!=='fight'||fl.stats.gemPasses>1);ok('and goes on fighting while the other one waits behind him',n<0&&o.crystal,n);});
  T('caged carrier',()=>{const hs=fresh(['warrior']),h=hs[0],r=fl.heart.room,q=free(r)[2];put(h,q);steal(h);const it={x:q[0],y:q[1],type:'cage',power:1,cd:0,anim:0,lvl:1,shot:0,flash:0};fl.items.set(key(...q),it);cageHero(h,it,8);
    const t=run1(3,()=>!!fl.gem);ok('a caged carrier puts it down beside the cage',t>=0&&caged(h)&&(fl.gem.x!==h.x||fl.gem.y!==h.y),t+' s');});
  T('rooted alone',()=>{const hs=fresh(['warrior']),h=hs[0];put(h,free(fl.heart.room)[2]);steal(h);h.rootUntil=fl.time+3;run1(2.5);ok('held for a moment with nobody near, he keeps it',h.crystal&&!fl.gem);});
  T('left behind',()=>{const hs=fresh(['warrior']),h=hs[0],f=free(roomOf(spawnPt().ix,spawnPt().iy));put(h,f[f.length-1]);steal(h);gemDown(h,'foe',null);const g=fl.gem;h.fleeing=true;h.plan='flee';fl.party.plan='flee';h.needPlan=true;
    const t=run1(20,()=>fl.ending!==null);ok('left on the floor, it is back in its chamber when the wave ends, and nothing is lost',t>=0&&!!g&&!fl.gem&&fl.stats.crystalSaved===1&&!fl.crystalLost&&run.crystals>0,t+' s');});
  T('checkpoint',()=>{const{h}=corked(['warrior'],900);run1(4,()=>!!fl.gem);const c=ydUnpackGraph(ydPackGraph({fl}));ok('a saved raid keeps it on the floor',!!c.fl.gem&&c.fl.gem.x===fl.gem.x&&c.fl.gem.y===fl.gem.y);});
  return out;
};
"""
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    path = Path(td) / 'test.html'
    game = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').read_text(encoding='utf-8')
    assert HOOK in game
    path.write_text(game.replace(HOOK, CHECK + HOOK), encoding='utf-8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(locale='pl-PL')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(path.as_uri())
    rows = page.evaluate('heroFlow()')
    browser.close()
print('\n'.join(rows))
bad = [r for r in rows if r.startswith(('FAIL', 'EXC'))]
print(len(rows), 'facts.', len(bad), 'failed')
assert not bad and not errors, (bad, errors)
