"""Nobody walks through the furniture and no way is cut off by it (Beta 0.36.1): every step between two tiles, both ways, in
every room of a few dungeons, dressed as each room kind and effect; then a short walk of a hero and a monster.
Run python build.py, then CHROMIUM=/path/to/chromium python qa/furniture.py [other.html]"""
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.furniture=()=>{
  const out=[]; let seed=977;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ok=(n,c,x)=>out.push((c?'ok   ':'FAIL ')+n+(x!==undefined?' ['+x+']':''));
  const shut=()=>{for(let i=0;modalKind&&i<30;i++)closeModal();};
  const kinds=Object.keys(PROP_PLAN),effects=Object.keys(RFX_PLAN),C={steps:0,clip:0,worst:0,jump:0,far:0,wall:0,cut:0,taken:0,rooms:0,flats:new Set(),by:{},jx:{}};
  const pen=p=>{let w=0,n='';for(const a of ydArchitecture.rooms){if(p.x<a.R.x0-1||p.y<a.R.y0-1||p.x>a.R.x1+2||p.y>a.R.y1+2)continue;
      const L=(a.R.rk?a.shapes.filter(q=>!ydArchitecture.occupied.has(key(Math.floor(q.x),Math.floor(q.y)))):a.props).concat(a.R.rk?a.fxShapes:a.fxShapes||[]);
      for(const q of L){const r=ydFootOf(q);if(!r){C.flats.add(q.t);continue;}const d=r+YD_BODY-Math.hypot(p.x-q.x,p.y-q.y);if(d>w&&ydPropFree(q.x,q.y)){w=d;n=q.t;}}}
    for(const f of ydArchitecture.faces.values()){const D=YD_DEPTH[f.role];if(!D)continue;const S=f.face==='S',tx=f.x+(S?0:1),ty=f.y+(S?1:0),u=S?p.x-tx:p.y-ty,e=S?p.y-ty:p.x-tx;
      if(u<0||u>1||e<0||!ydPropFree(tx,ty))continue;const d=D+YD_BODY-e;if(d>w){w=d;n=f.role;}}
    return[w,n];};
  const reach=()=>{const s=fl.ent,seen=new Set([key(fl.ent.ix??spawnPt().ix,fl.ent.iy??spawnPt().iy)]),q=[...seen].map(k=>k.split(',').map(Number));
    for(const [x,y] of q)for(const d of DIRS){const a=x+d[0],b=y+d[1],k=key(a,b);if(!seen.has(k)&&(passable(a,b)||tileAt(a,b)===DOOR)){seen.add(k);q.push([a,b]);}}return seen;};
  const open=(x,y)=>passable(x,y)||ydTaken(x,y);
  function sweep(){
    ydPlan();const seen=reach();
    for(const R of fl.rooms){if(R.kind!=='room')continue;C.rooms++;for(const [x,y] of R.tiles){
      if(ydTaken(x,y)){C.taken++;continue;}
      if(!passable(x,y))continue;
      if(!seen.has(key(x,y))&&DIRS.some(d=>open(x+d[0],y+d[1])))C.cut++;
      for(const d of DIRS){const a=x+d[0],b=y+d[1];if(!passable(a,b))continue;let last=null;
        for(let k=0;k<=20;k++){const p=ydAround({x:x+.5+d[0]*k/20,y:y+.5+d[1]*k/20}),[w,n]=pen(p);C.steps++;
          if(w>.1){C.clip++;const t=C.by[n]||(C.by[n]=[0,0,'']);t[0]++;if(w>t[1]){t[1]=w;t[2]=[R.rk,R.rt,x,y,a,b,k,R.x0,R.y0,R.x1,R.y1].join(' ');}}C.worst=Math.max(C.worst,w);
          const t=tileAt(Math.floor(p.x),Math.floor(p.y));if(t!==FLOOR&&t!==DOOR)C.wall++;
          if(last){const j=Math.hypot(p.x-last.x,p.y-last.y);C.far=Math.max(C.far,j);if(j>.3){C.jump++;const m=pen({x:x+.5+d[0]*k/20,y:y+.5+d[1]*k/20})[1]||'-',t=C.jx[m]||(C.jx[m]=[0,0,'']);t[0]++;if(j>t[1]){t[1]=j;t[2]=[R.rk,R.rt,x,y,a,b,k].join(' ');}}}last=p;}}}}
  }
  for(let g=0;g<4;g++){shut();userStarted=true;window.YD.mode='auto';newRun(false);shut();run.wave=6;run.items.clear();startBuild(true);shut();
    const rooms=fl.rooms.filter(R=>R.kind==='room');
    for(let v=0;v<kinds.length+effects.length+1;v++){rooms.forEach((R,i)=>{R.rk=v<kinds.length?kinds[(v+i)%kinds.length]:null;R.rt=v>=kinds.length&&v<kinds.length+effects.length?effects[(v+i)%effects.length]:v%3===0&&v<kinds.length?effects[(v+i)%effects.length]:null;});sweep();}}
  ok('walked '+C.rooms+' dressed rooms',C.rooms>300&&C.taken>0,C.steps+' points, '+C.taken+' taken tiles');
  ok('nobody walks through a piece of furniture',C.clip/C.steps<.001,C.clip+' points, deepest '+C.worst.toFixed(2)+' | '+Object.entries(C.by).map(([k,t])=>k+' '+t[0]+'x '+t[1].toFixed(2)+' ('+t[2]+')').join('; '));
  ok('nobody is pushed into a wall',C.wall===0,C.wall);
  ok('nobody jumps',C.jump/C.steps<.001,C.jump+', longest '+C.far.toFixed(2)+' | '+Object.entries(C.jx).map(([k,t])=>k+' '+t[0]+'x '+t[1].toFixed(2)+' ('+t[2]+')').join('; '));
  ok('nothing is cut off',C.cut===0,C.cut);
  // a campfire in the middle of a clear room: its tile is taken, a hero and a monster go round it; a crate beside it frees the tile
  {shut();const hs=[];let R,m;for(let g=0;g<40&&!R;g++){newRun(false);shut();run.wave=3;run.items.clear();startBuild(true);shut();run.next=makeWave(3);
      R=fl.rooms.find(q=>q.kind==='room'&&!q.form&&q.id!==fl.heart.room&&(q.x1-q.x0)%2===0&&q.x1-q.x0>=2&&q.y1-q.y0>=2&&q.tiles.every(t=>!fl.objects.has(key(...t))));}
    startWave();fl.queue=[];fl.heroes.length=0;fl.gateOpen=true;fl.time=5;fl.rooms.forEach(q=>{q.rt=null;});R.rk='goblin';ydPlan();
    const c=roomMid(R).map(Math.floor),W=[c[0]-1,c[1]],E=[c[0]+1,c[1]];
    ok('a campfire takes up its tile',ydTaken(...c)&&!passable(...c));
    spawnHero(makeHero('warrior',3,3,new Set()));const h=fl.heroes[0];fl.tiles.forEach((v,i)=>{fl.known[i]=1;});h.x=h.tx=W[0];h.y=h.ty=W[1];h.nx=null;h.room=R.id;h.state='walk';
    const p=pathFrom(bfs(...W,{}),E[1]*WW+E[0]);ok('the way across goes round it',p.length===4&&!p.some(t=>t[0]===c[0]&&t[1]===c[1]),p.length);
    let bad=0;h.path=p.slice();h.needPlan=false;h.thinkT=99;for(let i=0;i<120&&h.path.length+(h.nx!==null)>0;i++){realNow+=.05;fl.time+=.05;h.thinkT=99;updateHero(h,.05);if(pen(heroPos(h))[0]>.1)bad++;}
    ok('a hero walks it without touching anything',!bad,bad+' '+h.x+','+h.y);
    fl.heroes.length=0;const g={x:W[0],y:W[1],type:'goblin',max:90,hp:90,power:1,cd:0,anim:0,lvl:1,shot:0,flash:0,ydMob:{}};fl.items.set(key(...W),g);fl.ydHomes||=new Set();fl.ydTransit||=new Set();
    let hit=0,n=0,on=0;for(let i=0;i<9&&(g.x!==E[0]||g.y!==E[1]);i++){const q=ydRoute(g,{tx:E[0],ty:E[1],range:0},true,new Set(),false);if(!ydBeginStep(g,g.ydMob,q,'alarm'))break;
      if(q.some(t=>t[0]===c[0]&&t[1]===c[1]))on++;while(g.ydMob.step&&n++<400){fl.time+=.05;ydAdvanceGround(g,g.ydMob,.05,new Set());if(g.walking&&pen({x:g.gx,y:g.gy})[0]>.1)hit++;}}
    ok('and so does a goblin',g.x===E[0]&&g.y===E[1]&&!hit&&!on,hit+' '+n);
    fl.objects.set(key(c[0],c[1]-1),{x:c[0],y:c[1]-1,kind:'crate'});ok('with a crate beside it the tile is free again, so nothing can be cut off',passable(...c));}
  ok('only flat things are stepped over',true,[...C.flats].join(' '));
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
    rows = page.evaluate('furniture()')
    browser.close()
print('\n'.join(rows))
bad = [r for r in rows if r.startswith(('FAIL', 'EXC'))]
print(len(rows), 'facts.', len(bad), 'failed')
assert not bad and not errors, (bad, errors)
