 await wait();await wait();await wait();
 const rows399=[];
 const engine=prepareV3();check(!(stress399&&verify399),'use separate runs');
 
 const checks=[];
 // Correctness only. These readbacks and the forced full rebuild are never in timing runs.
 function verifyFrame(name) {
    const gl=engine.gl;
    function frame(){
       let scene;window.audit399=s=>{scene=s};
       try{draw()}finally{delete window.audit399}
       check(scene,'missing scene');
       const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
       gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
       return {scene,pixels}
    }
    const a=frame();window.cold399();const b=frame();
    const A=a.scene,B=b.scene;
    let mismatches=0;
    function mesh(x,y){
       if(!x||!y||x.xyz.length!==y.xyz.length||x.rgb.length!==y.rgb.length){mismatches++;return}
       for(const k of ['xyz','rgb'])for(let i=0;i<x[k].length;i++)if(x[k][i]!==y[k][i]){mismatches++;return}
    }
    A.staticMeshes.forEach((g,i)=>mesh(g,B.staticMeshes[i]));
    A.walls.forEach((w,i)=>{const r=B.walls[i];mesh(w.geometry,r?.geometry);
       for(const k of ['x','y','scale','index'])if(w[k]!==r?.[k])mismatches++
    });
    let pixels=0,maxDelta=0,ink=0;
    for(let i=0;i<a.pixels.length;i+=4){
       let diff=0;if(a.pixels[i]>15||a.pixels[i+1]>15)ink++;
       for(let j=i;j<i+4;j++)diff=Math.max(diff,Math.abs(a.pixels[j]-b.pixels[j]));
       if(diff){pixels++;maxDelta=Math.max(diff,maxDelta)}
    }
    const match=A.staticMeshes.length===B.staticMeshes.length&&A.walls.length===B.walls.length&&
       JSON.stringify([A.sources,A.windows])===JSON.stringify([B.sources,B.windows])&&mismatches===0;
    const c={name,meshes:A.staticMeshes.length,walls:A.walls.length,match,mismatches,pixels,maxDelta,ink};
    console.log('test: '+JSON.stringify(c));checks.push(c);
 }
 function test(name,fn=()=>true){
    const was=engine.stats.staticUploads,frames=engine.stats.frames,bytes=engine.stats.geometryBytes;
    const one=b399={name};
    const t=performance.now(),ok=fn(),d=performance.now();check(ok!==false,'failed '+name);
    draw();const end=performance.now();
    check(engine.stats.frames>frames,'no V3 frame '+name);
    Object.assign(one,{action:d-t,draw:end-d,uploads:engine.stats.staticUploads-was,geo:engine.stats.geometryBytes-bytes,pages:engine.resource31().staticPages});
    b399=null;rows399.push(one);one.memory=engine.resource31().geometry;
    if(verify399&&['place','move','undo','holdBox','moveBox','removeBox','loaded','arrows','moveWall','sameRoom','monster','dig','drop'].includes(name))verifyFrame(name);
 }
 const free=(type,skip=-1)=>{const loads=roomLoads();
   for(const c of cells.values())for(let x=c.x0;x<=c.x1;x++)for(let y=c.y0;y<=c.y1;y++)if(roomOf(x,y)!==skip&&(type!=='crate'||!roomFull('powder',x,y,loads))&&canPlace(type,x,y,loads))return [x,y];throw Error('no space '+type)};
 const meta={rooms:cells.size,items:fl.items.size,width:WW,height:WH,level:GFX.lvl,buffer:[engine.gl.drawingBufferWidth,engine.gl.drawingBufferHeight]};
 check(meta.rooms===26&&meta.items===71,'fixture');
 console.log('test: '+JSON.stringify(meta));test('warm');test('idle');
 const a=free('spikes');test('place',()=>tryPlace('spikes',...a));
 const it=fl.items.get(key(...a));
 test('pick',()=>pickUp(it));test('held');test('cancel',()=>dropCarry());
 const b=free('spikes',roomOf(...a));meta.route=[a,b];
 const route399=[a,b];
 if(stress399){
   const loads=roomLoads();
   for(const c of cells.values()){
      if([a,b].some(([x,y])=>x>=c.x0&&x<=c.x1&&y>=c.y0&&y<=c.y1))continue;
      let target=null;
      for(let x=c.x0;x<=c.x1&&!target;x++)for(let y=c.y0;y<=c.y1;y++)if(canPlace('spikes',x,y,loads)){target=[x,y];break}
      if(target)route399.push(target)
   }
   meta.stressRoute=route399;
 }
 for(let j=0;j<(stress399?repeats399:verify399?2:12);j++){
    await wait();test('lift',()=>pickUp(it));const [x,y]=route399[(j+1)%route399.length];
    test('move',()=>{const p=moveTarget(it,x+.5,y+.5);check(p&&x===p[0]&&y===p[1],'invalid move');dropCarry();return moveItem(it,...p)});
    test('after');
 }
 test('undo',()=>undo());
 check(fl.items.get(key(...route399[(stress399?repeats399-1:verify399?1:11)%route399.length]))?.type==='spikes','undo picked item');
 const box=free('crate');check(tryPlace('crate',...box),'seed crate');await GHField39.prepare();await wait();test('firstBox');removeObj(fl.objects.get(key(...box)));test('prep');test('crate',()=>tryPlace('crate',...box));
 let obj=fl.objects.get(key(...box));test('pickBox',()=>pickUpObj(obj));test('holdBox');
 const dest=free('crate',roomOf(...box));test('moveBox',()=>{check(objTargetOk(obj,...dest),'bad box');dropCarry();return moveObj(obj,...dest)});
 test('removeBox',()=>removeObj(fl.objects.get(key(...dest))));
  
 if(verify399){
   const fee=fl.essence;
   test('box2',()=>tryPlace('crate',...box));check(canPlace('powder',...box),'powder tile '+JSON.stringify([box,slotOf(...box),roomFull('powder',...box),run.unlocked.has('powder')]));
   check(tryPlace('powder',...box),'powder placed');
   await GHField39.prepare();test('loaded');
   obj=fl.objects.get(key(...box));
   test('grip',()=>pickUpObj(obj));test('holdBox');
   test('loaded',()=>{check(objTargetOk(obj,...dest),'bad box target');dropCarry();return moveObj(obj,...dest)});
   check(!fl.items.has(key(...box))&&fl.items.get(key(...dest))?.type==='powder','lost passenger');
   check(saveRun('build'),'write in fresh isolated storage');
   const sv=loadSave(false);
   check(sv?.run.items.get(key(...dest))?.type==='powder'&&sv.run.essence===fl.essence,'reload passenger');
   const c1=fl.rooms[roomOf(...dest)].key;
   check(sv.run.layout.cells.get(c1).objs.some(q=>q[0]===dest[0]&&q[1]===dest[1]&&q[2]==='crate'),'saved crate');
   test('removeBox',()=>removeObj(fl.objects.get(key(...dest))));
   check(fl.essence===fee,'refund');test('undo',()=>undo());
   check(fl.items.get(key(...dest))?.type==='powder'&&fl.objects.get(key(...dest))?.built,'undo passenger');
   const move=(it,xy)=>{const [x,y]=xy,p=moveTarget(it,x+.5,y+.5);check(p&&x===p[0]&&y===p[1],'bad target');dropCarry();return moveItem(it,...p)};
   const findSpot=(type,cond)=>{
     const loads=roomLoads();
     for(let x=1;x<WW-1;x++)for(let y=1;y<WH-1;y++)if(cond(x,y)&&canPlace(type,x,y,loads))return [x,y];
     throw Error('no valid '+type)
   };
   const spike=fl.items.get(key(...b));
   const near=fl.rooms[roomOf(...b)].tiles.find(([x,y])=>{const p=moveTarget(spike,x+.5,y+.5);return p&&x===p[0]&&y===p[1]});check(near,'same room');
   test('sameRoom',()=>move(spike,near));test('drop',()=>removeItem(spike));
   const mob=[...fl.items.values()].find(o=>o.type==='goblin');
   const mxy=free('goblin',roomOf(mob.x,mob.y));test('monster',()=>move(mob,mxy));
   const w=findSpot('arrows',(x,y)=>x>=9&&x<20&&y>=8&&y<18);
   check(tryPlace('arrows',...w),'arrows');await GHField39.prepare();test('arrows');
   const next=findSpot('arrows',(x,y)=>x>=9&&x<20&&y>=8&&y<18);
   test('moveWall',()=>move(fl.items.get(key(...w)),next));
   if(roomFull('spikes',fl.heart.x,fl.heart.y))removeItem([...fl.items.values()].find(i=>roomOf(i.x,i.y)===fl.heart.room));
   const heart=findSpot('spikes',(x,y)=>roomOf(x,y)===fl.heart.room);
   centerOn(...heart);test('place',()=>tryPlace('spikes',...heart));
   check(addPassage(run.layout,'1,1','1,2'),'passage');
   rebuildDungeon(true);wallSetup();ydPlan();await GHField39.prepare();test('dig');
   check(rows399.at(-1).reset===1,'topology must reset');
 }
if(verify399)check(checks.length>=19&&checks.every(q=>q.match&&q.ink>10000&&q.maxDelta<=1),'geometry or pixel parity');
 if(stress399)meta.pageGrowth=Math.max(...rows399.map(r=>r.pages))-rows399[0].pages;
 check(engine.gl.getError()===0,'GL errors');
 return JSON.parse(JSON.stringify({meta,checks,rows:rows399},(k,v)=>typeof v==='number'?Math.round(v*100)/100:v))
