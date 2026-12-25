"""0.38.2 RC3. Compare building costs, map memory, choices, rendering and actual score."""
import os, tempfile, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from stories38 import ROOT, SETUP, HOOK

TRIALS=r"""(()=>{
 const begin=()=>{
   testStart38(8188); run.wave=4; run.next=null; startBuild(true); clear38();
   run.deck=[];run.stash=[];run.fused=[];run.freeDigs=0;run.finds38={};run.stacks={};
   recomputeMods();fl.essence=800;
 };
 const checks=[];
 const ok=(v,n)=>{if(!v)throw Error(n);checks.push(n)};
 const marker=(t,k)=>toolMarkers(t).find(m=>m.room===k||m.edge===k);
 const fresh=()=>toolMarkers('dig').find(m=>m.tx>0);
 const cost=(t,m)=>toolCost(t,m);
 const keyFor=m=>cellKey(m.tx,m.ty);
 const buy=(m)=>{if(!m||!applyTool(m))throw Error('tool '+JSON.stringify(m))};
 const read=()=>{clear38();if(!resumeRun())throw Error('resume');};
 begin();
 run.deck=['dig'];run.fused=run.deck.slice();recomputeMods();fl.essence=10;
 for(let n=0;n<5;n++){
   const m=fresh();buy(m);buy(marker('demolish',keyFor(m)));
   if(fl.essence!==10)throw Error('excavation arbitrage');
 }
 ok(fl.essence===10,'5 discounted dig cycles');
 run.freeDigs=1;
 const free=fresh(); buy(free);buy(marker('demolish',keyFor(free)));
 ok(fl.essence===10&&run.freeDigs===0,'free dig gives no money');
 undo();undo();
 ok(fl.essence===10&&run.freeDigs===1&&!run.layout.cells.has(keyFor(free)),'undo free dig');
 begin();
 run.deck=['cheapwalls'];run.fused=run.deck.slice();recomputeMods();fl.essence=40;
 const m=fresh(),r=keyFor(m);buy(m);
 for(let n=0;n<5;n++)buy(marker('expand',r));
 ok(fl.essence===8&&run.layout.cells.get(r).expandPaid===24,'5 purchases at discounted prices');
 run.deck=[];run.fused=[];recomputeMods();
 ok(saveRun('build'),'save after losing discount');read();clear38();
 buy(marker('demolish',r));ok(fl.essence===25,'half of actual cost refunded');
 undo();ok(fl.essence===8&&run.layout.cells.get(r).expandPaid===24,'undo refund');
 begin();
 const m2=fresh(), r2=keyFor(m2);buy(m2);buy(marker('expand',r2));
 const receipt=run.layout.cells.get(r2);delete receipt.digPaid;delete receipt.expandPaid;
 delete run.layout.tileStride;saveRun('build');read();clear38();
 ok(run.layout.cells.get(r2).expandPaid===4&&run.layout.cells.get(r2).digPaid<=5,'legacy receipt');
 begin();
 add38('loot');add38('spikes');clear38();
 const l=toolMarkers('dig').find(d=>d.tx===0),w=WW,cell=[...run.layout.cells.keys()][1];
 const trap=[...run.items].find(([k,it])=>it.type==='spikes')[0];
 const treasure=[...run.items].find(([k,it])=>it.type==='loot')[0];
 const row=([x,y],width)=>x+y*width,unpack=s=>s.split(',').map(Number);
 const next=([x,y],dx)=>cellKey(x+dx,y);
 const tile=next(unpack(trap),CELL),reward=next(unpack(treasure),CELL),target=next(unpack(cell),1);
 run.rumor.tiles=new Map([[row(unpack(trap),w),3]]);
 run.rumor.traps=new Map([[trap,{type:'spikes',wave:3}]]);
 run.rumor.loot=new Map([[treasure,{type:'loot',wave:3}]]);
 run.rumors38=[{tile:trap,type:'spikes'}];run.memSpots={[trap]:['spikes',3,1]};
 run.goal38={id:'room',room:cell};run.prison38={room:cell,until:7};run.sacked38={wave:4,room:cell};
 run.aftermath38={room:cell};run.intel38={[cell]:{room:cell,deep:true}};
 const verify=(trap,loot,cell)=>[run.goal38,run.prison38,run.sacked38,run.aftermath38,run.intel38[cell]].every(x=>x?.room===cell)
   &&run.rumor.traps.has(trap)&&run.rumor.loot.has(loot)&&run.rumors38[0].tile===trap
   &&run.items.has(trap)&&run.items.has(loot)&&run.memSpots[trap]&&run.rumor.tiles.has(row(unpack(trap),WW));
 buy(l);ok(WW===w+CELL&&verify(tile,reward,target),'all references move with left column');
 undo();ok(WW===w&&verify(trap,treasure,cell),'all references restored');
 buy(l);saveRun('build');WW=w;read();clear38();
 ok(WW===w+CELL&&verify(tile,reward,target),'save stride independent of background map');
 for(const raid of [false,true]) for(const bury of [false,true]){
   begin();run.deck=['storyfind1'];recomputeMods();
   if(raid){saveRun('build');startWave();clear38();if(!trayIsOpen())setTrayOpen(true,true)}
   const m=toolMarkers('dig').find(x=>raid?!toolBlock(x):x.tx===0);
   const k=raid?keyFor(m):cellKey(1,m.ty),before=fl.essence,cost0=cost('dig',m);
   run.finds38={[keyFor(m)]:{kind:1}};buy(m);
   const after=before-cost0+4;
   if(modalKind!=='find38'||fl.essence!==after)throw Error('no initial discovery');
   for(let i=0;i<3;i++){
     read();
     if(!run.layout.cells.has(k)||modalKind!=='find38'||fl.essence!==after||run.finds38[k]?.pendingBonus!==4)
       throw Error('resume uncommitted '+[raid,bury,i,modalKind,fl.essence,k]);
     if(raid)ydSaveRaid();else saveRun('build');
   }
   document.querySelectorAll('#card button')[bury?1:0].click();
   read();ok(run.finds38[k].buried===bury&&modalKind!=='find38'&&fl.essence===after,
       '3 resumes plus '+(bury?'bury':'keep')+' in '+fl.phase);
 }
 return checks;
})()"""

ROCKS=r"""(()=>{
const rows=[];
const A=drawPendulumStand,B=ydNcDrawRoll;
for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
testStart38(8188);
outer:for(let j=0;j<WH;j++)for(let i=0;i<WW;i++)if(canPlace('boulder',i,j)&&wallDirs(i,j).some(d=>d[0]===dx&&d[1]===dy)&&wallDirs(i,j).length===1&&tryPlace('boulder',i,j))break outer;
clear38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());fl.time=6;setPaused(true);
const [h]=fl.heroes,it=[...fl.items.values()].find(x=>x.type==='boulder');
if(!it){rows.push(null);continue}
const x=it.x+dx,y=it.y+dy;
Object.assign(h,{x,y,tx:x,ty:y,nx:null,ny:null,room:roomOf(x,y),shield:0});
const hp=h.hp;
let stand=0,rock=0,ex=[];
drawPendulumStand=(o,T)=>{if(o.it===it)stand++;return A(o,T)};
ydNcDrawRoll=(...args)=>{rock++;return B(...args)};
centerOn(x+.5,y+.5);
const wanted=!!checkWanted(it),fired=fire(it,1);const rolls=fl.rolls?.length;const pos=[];
for(let i=0;i<4;i++){ydNcRolls(.05);pos.push(fl.rolls?.[0]?.pos);try{draw()}catch(e){ex.push(e.message)}}
rows.push({source:[it.x,it.y],x,y,hp,now:h.hp,rolls,pos,stand,rock,wanted,fired,hits:bt('boulder').hits,errors:ex.length,error:ex[0]});fl.rolls=[];
}
drawPendulumStand=A;ydNcDrawRoll=B;return rows;
})()"""

SCORE=r"""(()=>{
const cases=[];
for (const how of ['quit','paid','resume']) {
 testStart38(8188);saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());fl.time=18;setPaused(true);let a=fl.heroes[0];fl.essence=0;
 fl.combo=4;fl.lastTrapC=fl.cclock;addPts(14,'dmgPts',a);
 const rcAtStart=window.YD.rc||null;
 if(how==='paid')payChain();
 if(how==='resume'){if(!ydSaveRaid())throw Error('save');clear38();if(!resumeRun())throw Error('restore');clear38()}
 const r={how,rcAtStart,rcNow:window.YD.rc||null,hp:fl.heroes[0].hp,show:waveScoreNow(),actual:fl.score,wallet:fl.essence,base:fl.base,chain:!!fl.chain};
 openModal({type:'menu'});const quit=[...document.querySelectorAll('#card button')].find(x=>x.textContent.includes(L('Zakończ run','End run')));
 if(quit){quit.click();quit.click()}else throw Error('button');
 Object.assign(r,{record:run.waves.at(-1)?.score,total:run.total,groza:run.grozaTotal,over:run.over});cases.push(r);
}
return cases;
})()"""

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'excavation.html'
    path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for lang in ['pl-PL','en-US']:
        p=browser.new_page(locale=lang,viewport={'width':1366,'height':768})
        p.route('https://**',lambda route:route.abort())
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(path.as_uri())
        ev=lambda code:p.evaluate('code=>probe38(code)',code)
        print(lang,ev(TRIALS))
        rocks=ev(ROCKS)
        assert len(rocks)==4 and all(r and r['errors']==0 and r['rock']==4 and r['stand']==0 and r['hp']>r['now'] and r['hits']==1 for r in rocks),rocks
        print(lang,'16 successful draws in 4 directions, hits verified')
        scores=ev(SCORE)
        assert len(scores)==3 and all(r['total']==r['record']==25 and r['groza']==14 and r['rcAtStart']==r['rcNow'] for r in scores),scores
        print(lang,'all 3 exit paths',[(r['total'],r['groza'],r['rcNow']) for r in scores])
        assert not errors,errors
        p.close()
    browser.close()
