'use strict'
// A regroup can finish only while the leader and quorum are still at safe stops.
module.exports=src=>require('./patch.cjs')(src,({put,before,get})=>{
 const range=(a,b,replacement)=>{
  const s=get(),i=s.indexOf(a),j=s.indexOf(b,i+a.length)
  if(i<0||j<0||s.indexOf(a,i+1)>=0)throw Error('Missing/ambiguous rest anchor '+a)
  put(s.slice(i,j),replacement)
 }
 before('  function checkRest399(L,P){',`  function restTile11(h,x,y,room=fl.party.retreatRoom){
    return roomOf(x,y)===room&&!isExitTile(x,y)&&fl.danger[y*WW+x]<.4&&standOk(h,x,y)&&!heroBlock(h,x,y)
  }
  function restingOrder11(h){
    return fl.party.plan==='retreat'&&planOf(h)==='retreat'&&!onScout(h)&&!h.lost&&!caged(h)&&!panicking(h)&&!exiting(h)
  }
  function gathered11(L,grp){
    const seated=h=>h.state==='rest'&&!(h.napUntil>fl.time)&&restingOrder11(h)&&restTile11(h,h.x,h.y)
    return seated(L)&&grp.filter(seated).length>=Math.ceil(grp.filter(o=>!o.fleeing&&!o.goHome).length/2)
  }
`)
 put('if(L.fleeing||L.goHome||L.crystal||P.council||fl.exhausted||!r||state.leader!==L.id||!safeRoom399(r,L)){',
     'if(L.dead||L.fled||L.gone||L.lost||caged(L)||panicking(L)||L.fleeing||L.goHome||L.crystal||P.council||fl.exhausted||!r||state.leader!==L.id||!safeRoom399(r,L)){')
 put('return r.tiles.some(([x,y])=>!isExitTile(x,y)&&fl.danger[y*WW+x]<.4&&standOk(L,x,y))',
     'return r.tiles.some(([x,y])=>restTile11(L,x,y,r.id))')
 range("      if (P.restSince < 0 && L.state==='rest'",'      // 1.16: while they rest',`      const seated11=gathered11(L,grp);
      if(P.restSince>=0&&!seated11){resumeMarch399(P);return}
      if(P.restSince<0&&seated11){P.restSince=fl.time;restScene(L,crew)}
`)
 // An occupied destination, including a hero stepping into it, isn't a fallback.
 // A stale apart marker or a blocked doorway cannot override the room check.
 range("    else if (planOf(h) === 'retreat' && P.plan === 'retreat' && !h.lost && !onScout(h)) {",
       "    } else if (h.lost) {",`    else if (restingOrder11(h)) {
      intent='retreat';
      if(h.apart===h.y*WW+h.x)h.apart=-1;
      if(restTile11(h,h.x,h.y)){h.state='rest';h.path=[];h.intent=intent;return}
      const spots=fl.rooms[P.retreatRoom]?.tiles.filter(([x,y])=>restTile11(h,x,y))||[];
      goal=spots.length?nearestOf(B(),spots.map(([x,y])=>y*WW+x)):-1;
`)
 put('if (i !== s0 && standOk(h, cx, cy) && !isExitTile(cx, cy) && !heroBlock(h, cx, cy)) near.push(i);',
     'if(i!==s0&&restTile11(h,cx,cy))near.push(i);')
 range("    if (P.plan === 'retreat' && !h.lost && r === P.retreatRoom && !panicking(h) && !exiting(h)",'    if (graspHeart(h)) return;',`    if(r===P.retreatRoom&&restingOrder11(h)&&restTile11(h,h.x,h.y)){
      h.state='rest';h.path=[];h.intent='retreat';h.apart=-1;return;
    }
`)
 // Re-check the current tile before adding HP. Leave magical naps independent.
 before("      const haven = h.room >= 0 && isRt(h.room, 'haven'), dream =",`      if(!(h.napUntil>fl.time)&&(!restingOrder11(h)||!restTile11(h,h.x,h.y))){
        if(restingOrder11(h)&&restApart(h))return;
        h.state='walk';h.napUntil=-1;h.restAt=-1;h.needPlan=true;h.dream=false;return;
      }
`)
})
