  const rows=5,columns=5,quality='auto60';
   const dismiss=()=>{for(let i=0;i<15&&modalKind;i++)closeModal()};
 const seed=()=>{let x=41581; Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)};
 const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const check=(v,m)=>{if(!v)throw Error(m)};
 const cells=new Map(),edges=new Map(),coords=[[1,0]];
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++)coords.push([j%2?columns-i:i+1,j+1]);
 seed(); realNow=4; userStarted=true;setOnb(5);dismiss();setGfxMode(quality);newRun(false);dismiss();
 for(const [x,y] of coords)cells.set(x+','+y,{cx:x,cy:y,x0:x*8+2,x1:x*8+6,y0:y*8+2,y1:y*8+6,objs:[],born:0,lvl:0});
 for(let j=1;j<coords.length;j++){
    let [a,b]=[coords[j-1].join(','),coords[j].join(',')].sort(),key=a+'|'+b;
    const c=cells.get(a),horiz=c.cy===cells.get(b).cy,pos=(horiz?c.y0:c.x0)+2;
    edges.set(key,{a,b,key,horiz,pa:pos,pb:pos,born:0,lvl:0})
 }
 run.layout={cells,edges,entrance:'1,0',heartKey:coords.at(-1).join(','),entX:12};
 run.wave=6;run.builtFor=6;run.items=new Map();run.unlocked=new Set(Object.keys(ITEMS));
 run.benefits??={};run.benefits.levels=Object.fromEntries([...Object.keys(MONSTERS),...Object.keys(TRAPS)].map(k=>[k,3]));
 let z=0;for(const c of cells.values()){c.rt=Object.keys(RT_INFO)[z%13];c.lvl=z++%7}
 startBuild(true);run.tut=-1;if(rows>0&&planBreach())rebuildDungeon(true);dismiss();fl.essence=8000;
 for(const [x,y] of coords)for(const [type,dx,dy] of [['goblin',3,4],['archer',5,4],['spikes',4,3]])if(type!=="spikes"||fl.items.size<57)tryPlace(type,x*8+dx,y*8+dy);
 wallSetup();ydPlan();setTrayOpen(true,true);updateHud();fl.essence=800;run.tut=-1;resize();
 await entry39.load();await GHField39.prepare();trayTick(2,2);resize();
 realNow=8;setPitchNow(55);VIEW.from=VIEW.to=55;VIEW.t=1;S.split=1;shake=0;cosmeticState39=8188;seed();
 cam.s=42;centerOn(15,13);

