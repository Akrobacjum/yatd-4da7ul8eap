"""0.38.2 RC3. Exercise active objects at three levels plus a moving boulder in two views."""
from stories38 import ROOT, SETUP, HOOK
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, os, json

OBJECTS=r"""(()=>{
const cases=[];
for (const type of Object.keys(ACTIVE))for(const branch of [null,'A','B']){
 const r={type,branch};cases.push(r);let stage='build';
 try{
  testStart38(8188);run.wave=5;run.next=null;startBuild(true);clear38();fl.essence=800;
  outer:for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(type,x,y)&&tryPlace(type,x,y))break outer;
  const it=[...fl.items.values()].filter(o=>o.type===type).at(-1);if(!it){r.none=true;continue}
  if(branch){it.lvl=3;it.branch=branch}
  clear38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());fl.time=6;setPaused(true);fl.gateOpen=true;
  const [h]=fl.heroes;
  const point=areaOf(it).find(([u,v])=>passable(u,v))||[it.x,it.y];
  const [x,y]=point;
  Object.assign(h,{x,y,tx:x,ty:y,nx:null,ny:null,room:roomOf(x,y),shield:0,inv:[]});
  centerOn(it.x+.5,it.y+.5);
  stage='attack';r.ready=!!checkWanted(it);r.fired=!!fire(it,1);
  stage='step';for(let j=0;j<2;j++){step(.05);realNow+=.05}
  stage='draw';draw();
  stage='numbers';if([fl.essence,fl.score,fl.base,...fl.heroes.map(u=>u.hp)].some(q=>!Number.isFinite(q)))r.nan=true;
 }catch(e){r.error=String(e);r.stage=stage;r.loc=e.stack?.split('\n')[1]?.split(' (')[0]?.trim()}
}
clear38();fl.rolls=[];return cases;
})()"""

BOUNCE=r"""(()=>{
 testStart38(8188);
 for(const type of ['boulder','pendulum']){
   outer:for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
     if(!canPlace(type,x,y)||wallDirs(x,y).length!==1)continue;
     if(type==='pendulum'&&!hangsFree({type,x,y}))continue;
     if(tryPlace(type,x,y))break outer;
   }
 }
 const rock=[...run.items.values()].find(x=>x.type==='boulder');
 rock.lvl=3;rock.branch='A';
 clear38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());fl.time=6;setPaused(true);
 const pend=[...fl.items.values()].find(x=>x.type==='pendulum');
 const [dx,dy]=wallDirs(rock.x,rock.y)[0],h=fl.heroes[0],x=rock.x+dx,y=rock.y+dy;
 Object.assign(h,{x,y,tx:x,ty:y,nx:null,ny:null,room:roomOf(x,y),shield:0});
 if(!fire(rock,1)||!fl.rolls?.length||!pend)throw Error('missing test objects');
 const oldRock=ydNcDrawRoll,oldStand=drawPendulumStand;
 const count={rock:0,back:0,stand:0,mixed:0};
 ydNcDrawRoll=(o,...args)=>{if(o.it!==rock)count.mixed++;count[o.back?'back':'rock']++;oldRock(o,...args)};
 drawPendulumStand=(o,T)=>{if(o!==pend)count.mixed++;count.stand++;oldStand(o,T)};
 const view=(item,half)=>{
   centerOn(item.x+.5,item.y+.5);
   const a=cw*half/2,b=a+cw/2;
   return {poly:[[a,0],[b,0],[b,ch],[a,ch]],s:cam.s,ox:cam.ox+(half?-.25:.25)*cw,oy:cam.oy};
 };
 try{
   for(let j=0;j<90&&fl.rolls.length;j++){
     ydNcRolls(.05);
     if(!fl.rolls.length)break;
     const o=fl.rolls[0],spot={x:o.x+o.dx*o.pos,y:o.y+o.dy*o.pos};
     withViews([view(spot,0),view(pend,1)],(T,side)=>drawWorld(T,side));
   }
 }finally{drawPendulumStand=oldStand;ydNcDrawRoll=oldRock}
 return {...count,done:fl.rolls.length===0}
})()"""

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'object_test.html'
    path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(locale='pl-PL',viewport=dict(width=1366,height=768))
    p.route('https://**',lambda route:route.abort())
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(path.as_uri())
    ev=lambda code:p.evaluate('code=>probe38(code)',code)
    bounce=ev(BOUNCE)
    print(json.dumps(bounce))
    assert all(bounce[n] for n in ('rock','back','stand','done')) and not bounce['mixed'],bounce
    rows=ev(OBJECTS)
    bad=[x for x in rows if x.get('none') or x.get('error') or x.get('nan')]
    print(json.dumps({'cases':len(rows),'accepted':sum(bool(x.get('fired')) for x in rows),'bad':bad},ensure_ascii=False))
    assert len(rows)>=183 and not bad and not errors,(bad,errors)
    assert all(x['fired'] for x in rows if x['type']=='boulder')
    b.close()
