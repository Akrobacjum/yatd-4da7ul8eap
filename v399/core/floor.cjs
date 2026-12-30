'use strict';
// V8 pass 08 adapted from sweep/recheck/{floor399,forge} to the released
// shared 398 world3/preview builder. The old RC29 worker is gone.

// Called once when the room mesh is built. The specified decoration is
// clipped. A floor mesh stores positions as [world X, -world Y, Z].
function reserveInlay399(mesh,firstFace,seat,key){
 const {t,v}=mesh;let out=firstFace;
 const end=t.length;
 // Keep the original buffers and their face order. Collect replacements
 // separately because a triangle crossing the boundary can be split.
 let scratch=null;
 // At 30 degrees a 0.11-high relief can cross a cell by 0.135
 // units along either axis. Reserve a margin for the projection.
 const pad=.16,corners=[];
 function split(poly,axis,c,sign){
  let a=poly[poly.length-1],s=sign*(v[a*3+axis]-c),neg=[],pos=[];
  for(const b of poly){
   const b3=b*3,a3=a*3,z=sign*(v[b3+axis]-c);
   if((s<0&&z>0)||(s>0&&z<0)){
    const f=s/(s-z),k=v.length/3;
    v.push(v[a3]+f*(v[b3]-v[a3]),v[a3+1]+f*(v[b3+1]-v[a3+1]),v[a3+2]+f*(v[b3+2]-v[a3+2]));
    v[k*3+axis]=c;neg.push(k);pos.push(k)
   }
   if(z<=0)neg.push(b);
   if(z>=0)pos.push(b);
   a=b;s=z
  }
  return [neg,pos]
 }
 // When a polygon hits an occupied cell, keep the four disjoint
 // outside regions. Never discard an adjacent free cell's whole motif.
 function subtract(poly,x,y,list){
  for(const [axis,c,dir] of [[0,x-pad,1],[0,x+1+pad,-1],[1,-y+pad,-1],[1,-y-1-pad,1]]){
   let inside=false,outside=false;
   for(const a of poly){const s=dir*(v[3*a+axis]-c);if(s<0)outside=true;if(s>0)inside=true}
   if(!inside){list.push(poly);return}
   if(!outside)continue;
   const [part,keep]=split(poly,axis,c,dir);
   if(part.length>=3)list.push(part);
   if(keep.length<3)return;
   poly=keep
  }
 }
 for(let j=recess399?0:firstFace;j<end;j+=4){
  const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
  // Protect all support tiles and high fixtures. Only the raised inlay
  // overlays are perched entirely between these two planes.
  if(j<firstFace&&(Math.min(v[a+2],v[b+2],v[c+2])<=.025||Math.max(v[a+2],v[b+2],v[c+2])>.11)){
    if(scratch)scratch.push(t[j],t[j+1],t[j+2],t[j+3]);continue
  }
  const x0=Math.floor(Math.min(v[a],v[b],v[c])-pad),x1=Math.floor(Math.max(v[a],v[b],v[c])+pad);
  const y0=Math.floor(-Math.max(v[a+1],v[b+1],v[c+1])-pad),y1=Math.floor(-Math.min(v[a+1],v[b+1],v[c+1])+pad);
  corners.length=0;
  // Record misses too. Room cache invalidation depends on seat398.
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const k=key(x,y);if(k>=0&&seat(k))corners.push(x,y)
  }
  if(!corners.length){
   if(scratch)scratch.push(t[j],t[j+1],t[j+2],t[j+3]);continue
  }
  if(!scratch){scratch=[];out=j}
  if(x0===x1&&y0===y1)continue;
  let pieces=[[t[j],t[j+1],t[j+2]]];
  for(let n=0;n<corners.length&&pieces.length;n+=2){
    const outside=[];
    for(const p of pieces)subtract(p,corners[n],corners[n+1],outside);
    pieces=outside
  }
  for(const piece of pieces)for(let k=2;k<piece.length;k++)scratch.push(piece[0],piece[k-1],piece[k],t[j+3])
 }
 if(scratch){t.length=out;for(const value of scratch)t.push(value)}
}
function seatsWithObjects399(homes,objects,ww){
 if(!objects.length)return homes.slice();
 const cells=new Set(homes.map(p=>p.x+p.y*ww)),seats=homes.slice();
 for(const p of objects){
  const k=p.x+p.y*ww;
  if(!cells.has(k)){
   cells.add(k);seats.push({x:p.x,y:p.y,type:p.kind})
  }
 }
 return seats
}
function snapshotObjects399(cached,fl,ww,valid,seatsSame){
 const objects=fl.objects,prev=cached.objects399;
 let changed=!prev||prev.length!==(objects?.size||0);
 if(!changed&&prev.length){
  let j=0;
  for(const p of objects.values()){
   const q=prev[j++];
   if(q.x!==p.x||q.y!==p.y||q.kind!==p.kind){changed=true;break}
  }
 }
 if(changed)cached.objects399=Array.from(objects?.values()||[],({kind,x,y})=>({kind,x,y}));
 if(!valid||changed||!seatsSame){
  cached.seats=seatsWithObjects399(cached.homes,cached.objects399,ww)
   .sort((a,b)=>a.y-b.y||a.x-b.x||(a.type>b.type?1:a.type<b.type?-1:0))
 }
}

module.exports=({put,before,after})=>{
 after(' const unit=min(1,rx/2.5,ry/2.5);','\n let first399;');
 after('block(0,0,-.041,2*rx,2*ry,.053,D?root:O?shale:material("201d2b"));','\n   first399=G.t.length;');
 before(' ornament39.border();',' first399??=G.t.length;\n');
 before('})();\n   // Use the same back-wall transform and owner as the window mesh.',`
   const recess399=at==="ossuary"||at==="forge";
   (${reserveInlay399})(G,first399,seat398,key);
`);
 const oldSeats="cached.seats=cached.homes.slice().sort((a,b)=>a.y-b.y||a.x-b.x||(a.type>b.type?1:a.type<b.type?-1:0))\n    }";
 const update=String(snapshotObjects399).replace('seatsWithObjects399(',()=> '('+seatsWithObjects399.toString()+')(');
 put(oldSeats,'}\n    ('+update+')(cached,fl,WW,valid,seatsSame);');
 put('drawKit39(map,Object.assign({},...library),src.kit)','drawKit39({...map,items:('+seatsWithObjects399.toString()+')(map.items,Array.from(base.fl.objects?.values()||[]),WW)},Object.assign({},...library),src.kit)');
};
module.exports.test={reserveInlay399,seatsWithObjects399,snapshotObjects399};

