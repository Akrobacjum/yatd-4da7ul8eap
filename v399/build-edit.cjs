'use strict';
// Candidate for Gloomheart 0.39.9. Apply to a detached copy only.
// All anchors are asserted. The CLI refuses to overwrite an existing file.
const fs=require('node:fs'),assert=require('node:assert/strict');
function patch(input){
 const crlf=input.includes('\r\n');let s=crlf?input.replaceAll('\r\n','\n'):input;
 function one(a,b){const i=s.indexOf(a);assert.ok(i>=0&&s.indexOf(a,i+1)<0,'anchor '+a.slice(0,86));s=s.slice(0,i)+b+s.slice(i+a.length)}
 function pre(a,b){one(a,b+a)}
 function post(a,b){one(a,a+b)}
 // Allow local builds only with the same room kit, layout and tile ownership.
 pre('   if(same&&r.seats!==seats){',`
   let prior399=null;
   if(same&&r.seats!==seats&&fl.phase==='build'&&!previewOwner&&r.residentV3&&
      r.source399===kit&&r.owners399.length===map.roomAt.length&&
      r.owners399.every((id,i)=>id===map.roomAt[i])&&
      r.rooms399.every(([name,d])=>lib[name]===d))prior399=r;
`);
 post('     const f=map.form39={pieces39:{rooms:new Map(),accents:new Map(),offsets:new Map()}};',`
     if(prior399){
       // This is the same layout, even when several rooms share one palette.
       // Do not keep a linked list of old scenes or use the preview as a donor.
       const old=prior399.form.pieces39,p=f.pieces39;
       p.rooms=new Map(old.rooms);p.accents=new Map(old.accents);
       p.offsets=new Map(old.offsets);p.keys392=new Map(old.keys392);
       f.palette={meshes:{...kit.meshes},m:prior399.bank.m.slice()};
     }`);
 post('     residentV3=r={fl:owner,layout:cache.layout,tiles:map.tiles.slice(),seats,form:f,parts,light,adapted,bank:PassageKit};',`
     r.rooms399=Array.from(new Set(rooms()),name=>[name,lib[name]]);
     r.source399=kit;r.owners399=map.roomAt.slice();
     r.donor399=prior399?.residentV3||null;`);
 one('  api.level(room);api.mapV3=room.map;', '  api.mapV3=room.map;');
 post('  const scene=room.residentV3??=v3compileLevel(room);',`
   api.level(room);room.donor399=null;`);
 // Batch reuse is conditional on the complete static lighting solution.
 pre('  // Triangle cuts are computed on the world grid once.',`
  const lighting399=JSON.stringify([light,windows]);
  if(room.donor399?.lighting399!==lighting399)room.donor399=null;
  const wall399=new Map(),groups399=new Map(),taken399=new Map();
  for(const p of seats){
    const i=p.y*WW+p.x;
    if(tiles[i]!==2)continue;
    const k='room'+roomAt[i];
    taken399.set(k,(taken399.get(k)||'')+'/'+i)
  }
  // A cutout often affects only one 4x4 bin. Preserve byte-identical fragments
  // even when a procedural source got a new object identity.
  function reuse399(fresh,prev){
    if(!prev||prev===fresh)return fresh;
    for(const k of ['xyz','rgb']){
      const a=fresh[k],b=prev[k];
      if(a.length!==b.length)return fresh;
      for(let j=0;j<a.length;j++)if(a[j]!==b[j])return fresh
    }
    return prev
  }
  function sameBatch399(a,b){
    return a.length===b.length&&a.every((p,i)=>{
      const q=b[i];return p.name===q.name&&p.x===q.x&&p.y===q.y&&p.rot===q.rot&&
        p.z===q.z&&p.index===q.index&&p.model399===bank.meshes[q.name]
    })
  }
`);
 one('        geometry=templates.get(key);','        geometry=templates.get(key)||room.donor399?.templates.get(key);');
 one('        if(!geometry){geometry=compile([{...p,local:true}]);templates.set(key,geometry)}',`        if(!geometry)geometry=compile([{...p,local:true}]);
        templates.set(key,geometry)`);
 one('      }else geometry=compile([p]);',`      }else{
        const prev=room.donor399?.wall399.get(p.index);
        geometry=prev&&sameBatch399(prev.batch,[p])?prev.geometry:reuse399(compile([p]),prev?.geometry);
        wall399.set(p.index,{geometry,batch:[{...p,model399:m}]})
      }`);
 one('  for(const batch of chunks.values()){\n     const geo=compile(batch),{xyz,rgb}=geo;',`  for(const [key,batch] of chunks){
     const old=room.donor399?.groups399.get(key),occupied=taken399.get(key);
     if(old&&old.occupied===occupied&&sameBatch399(old.batch,batch)){
        groups399.set(key,old);staticMeshes.push(...old.list);continue
     }
     const list=[];
     groups399.set(key,{occupied,list,batch:batch.map(p=>({...p,model399:bank.meshes[p.name]}))});
     const geo=compile(batch),{xyz,rgb}=geo;`);
 one('if(xyz.length<9000){staticMeshes.push(geo);continue}', 'if(xyz.length<9000){const part=reuse399(geo,old?.list[0]);list.push(part);staticMeshes.push(part);continue}');
 one('        staticMeshes.push({xyz:X,rgb:C})','        const part=reuse399({xyz:X,rgb:C},old?.list[list.length]);list.push(part);staticMeshes.push(part)');
 one('  return {staticMeshes,walls,sources,windows,compile,boards:new Map()}',`  return {staticMeshes,walls,sources,windows,compile,lighting399,groups399,wall399,templates,
     boards:room.donor399?.boards||new Map(),atlas:room.donor399?.atlas,labels:room.donor399?.labels}`);
 // Free both vertex and index ranges. Recycling just the WeakMap keys would leak GPU memory.
 pre(' function indexed(xyz,rgb,count,key){',`
 function releaseSpan399(p,key,top,at,size){
   const spans=p[key]??=[];
   let j=0;while(j<spans.length&&spans[j][0]<at)j++;
   if(j&&spans[j-1][0]+spans[j-1][1]===at){
     const prev=spans.splice(--j,1)[0];at=prev[0];size+=prev[1]
   }
   if(j<spans.length&&at+size===spans[j][0])size+=spans.splice(j,1)[0][1];
   if(at+size===p[top])p[top]=at;
   else spans.splice(j,0,[at,size])
 }
 function available399(p,k,n,cap){
    return cap>=n||p[k]?.some(a=>a[1]>=n)
 }
 function reserve399(p,k,top,n){
   const pool=p[k];let best=-1;
   if(pool)for(let i=0;i<pool.length;i++)
      if(pool[i][1]>=n&&(best===-1||pool[i][1]<pool[best][1]))best=i;
   if(best===-1){const a=p[top];p[top]+=n;return a}
   const r=pool[best],a=r[0];r[0]+=n;r[1]-=n;
   if(!r[1])pool.splice(best,1);
   return a
 }
 function recycle399(a,b){
   const keep=new Set(b.staticMeshes);
   for(const w of b.walls)keep.add(w.geometry);
   function discard(g){
     if(keep.has(g))return;
     const o=shapes.get(g);if(!o)return;
     shapes.delete(g);
     releaseSpan399(o.p,'vf399','at',o.v399,o.n399);
     releaseSpan399(o.p,'if399','used',o.start/4,o.count)
   }
   for(const g of a.staticMeshes)discard(g);
   for(const w of a.walls)discard(w.geometry)
 }
`);
 one('   const p=pages.find(t=>t.at+n<=t.cap&&t.used+count<=t.ic)||page(pages,Math.max(n,(count+1)>>1));',`   const p=pages.find(t=>available399(t,'vf399',n,t.cap-t.at)&&available399(t,'if399',count,t.ic-t.used))||page(pages,Math.max(n,(count+1)>>1));
   const va399=reserve399(p,'vf399','at',n),ia399=reserve399(p,'if399','used',count);`);
 one('idx[i]+=p.at;', 'idx[i]+=va399;');
 one('gl.bufferSubData(gl.ARRAY_BUFFER,p.at*16,verts,0,n*4);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,p.used*4,idx);','gl.bufferSubData(gl.ARRAY_BUFFER,va399*16,verts,0,n*4);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,ia399*4,idx);');
 one('const obj={p,start:p.used*4,count,cx:', 'const obj={p,v399:va399,n399:n,start:ia399*4,count,cx:');
 one('p.at+=n;p.used+=count;shapes.set(key,obj);','shapes.set(key,obj);');
 one('   releaseMap();currentRoom=room;\n   if(occlusion)gl.deleteTexture(occlusion);',`   const keep399=room.donor399&&currentRoom?.residentV3===room.donor399&&occlusion;
   if(keep399)recycle399(room.donor399,room.residentV3);
   else {releaseMap();if(occlusion)gl.deleteTexture(occlusion)}
   currentRoom=room;`);
 one('   occlusion=texture(4,false,W,H);gl.texSubImage2D(', '   if(keep399)bind(4,occlusion);else occlusion=texture(4,false,W,H);gl.texSubImage2D(');
 // The held crate tests connectivity on every candidate tile. Reuse ONLY
 // in build mode, only for this exact map, occupancy and visible region.
 pre(' function fillLots31(v){',' let preview399=null;\n');
 post('    const pixels=tiles31;',`
    let next399=null;
    if(fl.phase==='build'&&object&&movingObj){
       const signature=JSON.stringify([movingObj,x0,y0,x1,y1,fl.heart.x,fl.heart.y,
          Array.from(fl.objects.keys()),Array.from(fl.items,([k,o])=>[k,o.type,!!o.broken])]);
       if(preview399?.pixels===pixels&&preview399.tiles===fl.tiles&&
          preview399.layout===run.layout&&preview399.signature===signature)return 1;
       next399={pixels,tiles:fl.tiles,layout:run.layout,signature}
    }
    preview399=null;`);
 pre('    return walls?2:1;', '    preview399=next399;\n');
 pre('    if(!selected&&!movingKey&&!movingObj)return 3;', '    if(!movingObj)preview399=null;\n');
 post(' function releaseMap(exit=false){','\n   preview399=null;');
 // Keep full validation and refund semantics. Coalesce UI refresh for three
 // furniture edits only. Raids and topology changes use the original code.
 one('function rebuildDungeon(quiet) {','function rebuildDungeon(quiet,deferTray399=false) {');
 one('const refund = validateItems(!!quiet);\n    updateTray();','const refund = validateItems(!!quiet);\n    if(!deferTray399)updateTray();');
 one('} else { rebuildDungeon(true); saveRunSoon(); }\n    fl.threatDirty = true; dustAt(x, y);','} else { rebuildDungeon(true,true); saveRunSoon(); }\n    fl.threatDirty = true; dustAt(x, y);');
 one("raidEdited('rm', o.kind, o.x, o.y); } else { rebuildDungeon(true); saveRunSoon(); }","raidEdited('rm', o.kind, o.x, o.y); } else { rebuildDungeon(true,true); saveRunSoon(); }");
 one("else { rebuildDungeon(); saveRunSoon(); }\n      updateTray();","else { rebuildDungeon(false,true); saveRunSoon(); }\n      updateTray();");
 return crlf?s.replaceAll('\n','\r\n'):s;
}
module.exports=patch;
if(require.main===module){
 assert.ok(process.argv[2]&&process.argv[3],'node patch.cjs input.html NEW-output.html');
 fs.writeFileSync(process.argv[3],patch(fs.readFileSync(process.argv[2],'utf8')),{flag:'wx'})
}
