
'use strict'
module.exports=({put,before,after,span})=>{
 // One layout read per distinct HUD anchor, valid only for this paint.
 // The next frame may have animated or reflowed the equation.
 put('const rect=id=>$(id).getBoundingClientRect();\n const center=',`const bounds399=new Map();
 const measure399=n=>{
   let b=bounds399.get(n);
   if(!b){b=n.getBoundingClientRect();bounds399.set(n,b)}
   return b
 };
 const rect=id=>measure399($(id));
 const center=`)
 put('const r=n.getBoundingClientRect();\n   if(r.width)fxc.clearRect','const r=measure399(n);\n   if(r.width)fxc.clearRect')
 // Don't sync every field of the DOM twice between two simulation ticks.
 put('if(fl.phase==="build")buildHud399(now);else updateHud();',`if(fl.phase==="build")buildHud399(now);
      else if(fl.phase==='raid'&&FP.runs&&FRAME.steps===0&&dt>0&&fl===FP.lastRaid399&&
              !modalOpen&&!paused&&!fl.check&&!orbs.length&&now-FP.input>100&&
              hudCache.phase398==='raid'&&SC.last===Math.floor(fl.essence))tickScore();
      else updateHud();
      FP.lastRaid399=fl.phase==='raid'?fl:null;`)
 // Smooth the 60 Hz walk on higher refresh displays. This is purely visual.
 // Measurements and targets in the simulation still see the exact step.
 before('  function advance399(dt){',`  const beforeWalk399=new WeakMap();
  function recordWalk399(floor){
    for(const a of floor.heroes)if(!a.fled&&!a.gone&&!a.dead){
       let p=beforeWalk399.get(a);
       if(!p)beforeWalk399.set(a,p={});
       p.t=floor.time;
       p.x=a.nx==null?a.x:a.x+(a.nx-a.x)*a.prog;
       p.y=a.nx==null?a.y:a.y+(a.ny-a.y)*a.prog
    }
  }
  function displayPos399(a){
    const p=heroPos(a),b=beforeWalk399.get(a);
    if(!b||a.dead||a.fled||a.gone||reduceMotion||paused||modalOpen||
       fl.time<=b.t||fl.time-b.t>.017)return p;
    const dx=(a.nx==null?a.x:a.x+(a.nx-a.x)*a.prog)-b.x;
    const dy=(a.nx==null?a.y:a.y+(a.ny-a.y)*a.prog)-b.y;
    const d=1-(fl.stepCredit399||0);
    if(!(d>0&&d<=1&&dx*dx+dy*dy<=.04)||(!dx&&!dy))return p;
    return {x:p.x-dx*d,y:p.y-dy*d}
  }
`)
 put('credit--;floor.stepCredit399=Math.max(0,credit);step(1/60);n++;','credit--;floor.stepCredit399=Math.max(0,credit);recordWalk399(floor);step(1/60);n++;')
 put('const p=dead?ydBodyPoint(a):heroPos(a);','const p=dead?ydBodyPoint(a):displayPos399(a);')
 put('y:heart.y+.5}:carrier?heroPos(carrier):null;','y:heart.y+.5}:carrier?displayPos399(carrier):null;')
}
