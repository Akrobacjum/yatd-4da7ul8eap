'use strict'
const patch=require('./patch.cjs')

// One frame in world units. The sprite, both views, and lighting consume the same
// sample. No simulation writes, camera-specific glow layer or new light slot.
function heart11(){
  const palms11=new WeakMap();
  function readyFlight11(f){
    if(!f||reduceMotion||fl.phase!=='raid'||fl.gem||f.age>=f.duration+.22)return false;
    if(f.to<0)return !carrierOf();
    const a=byId(f.to);
    return !!(a?.crystal&&!a.dead&&!a.fled&&!a.gone&&a.crystalFrom===f.from);
  }
  function palm11(a){
    const p=displayPos399(a);
    const dx=a.nx!=null?(a.nx-a.x)-(a.ny-a.y):ydLandingDX395(a);
    // Use the same joint and native pixel offsets as equipment39, without
    // advancing the walk, social or transition controllers for another view.
    const s=GHCast39.describe(a,{time:fl.time,face:dx?Math.sign(dx):a.face,
      walk:a.nx!=null||!!dx,reduceMotion});
    const joint=s&&GHHeroes39.heroJoint(s.id,s.pose,s.t,s.gesture399);
    const offset=(s?.dir||a.face||1)*((joint?.tx||0)+14)*.5/nativeX4;
    const result={x:p.x+offset,y:p.y-offset,z:-((joint?.ty??-42)+6)*R2/(nativeX4*CP)};
    palms11.set(a,result);
    return result;
  }
  function heartHome11(t){
    const h=fl.heart;
    const rank=roomStage23(fl.rooms[h.room])>=5?5:1;
    return {x:h.x+.5,y:h.y+.5,z:GHEcho39.focus11(rank)+
      (37-Math.round(3*Math.sin(t*8*Math.PI/14)))*R2/(nativeX4*CP)};
  }
  function arc11(f,start,end,u){
    const k=f.to>=0?u:u*u*(3-2*u);
    return {x:start.x+(end.x-start.x)*k,y:start.y+(end.y-start.y)*k,
      z:start.z+(end.z-start.z)*k+4*u*(1-u)*(f.to>=0?.58:1.04)};
  }
  function heartSample11(){
    const t=reduceMotion?0:realNow,f=fl.gemFlight,raid=fl.phase==='raid';
    const beat=GHEcho39.pulse(t);
    const drop=raid&&fl.gem;
    if(drop){
      const fall=reduceMotion?0:Math.max(0,1-(fl.time-drop.at)/.27);
      return {x:drop.x+.5,y:drop.y+.5,z:.25+39*.55*fall*fall*R2/(nativeX4*CP),beat,drop,body:drop};
    }
    const carrier=raid&&carrierOf();
    let trail=null;
    if(readyFlight11(f)){
      const start=f.floor?{x:f.x,y:f.y,z:.25}:palms11.get(byId(f.from))||{x:f.x,y:f.y,z:.72};
      const end=f.to<0?heartHome11(t):palm11(byId(f.to));
      const k=Math.min(1,f.age/f.duration);
      trail={start,end,k,f};
      if(k<1)return {...arc11(f,start,end,k),beat,trail};
    }
    if(carrier)return {...palm11(carrier),beat,trail};
    if(ydHeartAway())return null;
    return {...heartHome11(t),beat,trail,body:fl.heart};
  }
  function detailContrast11(px){
    const t=Math.max(0,Math.min(1,(px-9)/29));
    return .14+.86*t*t*(3-2*t);
  }
}

function climate11(){
   function pathToDoor11(source,x,y){
     let best=null,dist=Infinity;
     for(const d of fl.rooms[source.room]?.doors||[]){
       const r=Math.hypot(d.x+.5-x,d.y+.5-y);
       if(r<dist){best=d;dist=r}
     }
     if(!best||dist<.001)return null;
     const dx=(best.x+.5-x)/dist,dy=(best.y+.5-y)/dist;
     return {dx,dy,dist,angle:Math.atan2(dy,dx)};
   }
   function wavePosition11(e,t){
     const path=e.path11;
     const progress=Math.max(0,Math.min(1,(t-.09)/.85));
     const reach=(path.dist+.65)*progress;
     return {x:e.x+path.dx*reach,y:e.y+path.dy*reach};
   }
}

function body(fn){
 const source=String(fn)
 return source.slice(source.indexOf('{')+1,source.lastIndexOf('}'))
}

module.exports=src=>patch(src,({put,before,after})=>{
 // Remove the permanent red bake, including its residual tint on an empty socket.
 put(`    if(!local){
      const dr=(x-heart.x-.5)**2+(y-heart.y-.5)**2;
      if(dr<2.5)R+=56*(1-dr/2.5)**2
    }`,'')
 put('globalThis.GHEcho39={air,living,pulse,muscle,beat399:', 'globalThis.GHEcho39={air,living,pulse,muscle,focus11:rank=>GHRoom39.proj.rooms.heart[rank].focus[2],beat399:')
 before(' function v3actors(api){',body(heart11))
 put(' function v3actors(api){',' function v3actors(api,ruby){')
 put(`  const drop=raid&&fl.gem,heart=drop||(!ydHeartAway()&&fl.heart);
  const carrier=raid&&!heart&&carrierOf();
  const ruby=heart?{x:heart.x+.5,y:heart.y+.5}:carrier?displayPos399(carrier):null;`,
     '  const drop=ruby?.drop,heart=ruby?.body;')
 put(`      const d=(x-ruby.x)**2+(y-ruby.y)**2;
      if(d<2.5)glow=(1-d*.4)**2*(.64+.07*Math.sin(time*5.4));`,
     `      const d=(x-ruby.x)**2+(y-ruby.y)**2+.36*(.78-ruby.z)**2;
      if(d<2.5)glow=(1-d*.4)**2*(.55+.28*ruby.beat);`)
 put('const renderUnits=v3actors(api),ready31=plan31();','const ruby11=heartSample11(),renderUnits=v3actors(api,ruby11),ready31=plan31();')
 put('function submit(v,ready31){','function submit(v,ready31,ruby){')
 put('clip(v);submit(v,ready31);','clip(v);submit(v,ready31,ruby11);')
 after(' uniform float pitchPx31;',`
 uniform float grainStrength11;
 uniform vec4 heart11;`)
 after('   vec3 rgb=illuminate399(ink,blue,h);',`
   if(heart11.w>0.){
      vec3 delta11=world-heart11.xyz;
      delta11.z*=.59;
      float falloff11=max(0.,1.-.4*dot(delta11,delta11));
      rgb+=vec3(1.,.048,.078)*(heart11.w*falloff11*falloff11);
   }`)
 after('    const q=geometry.u;gl.useProgram(geometry.p);projectUniforms(geometry,v);',`
    if(ruby)gl.uniform4f(q.heart11,ruby.x,ruby.y,ruby.z,.189+.096*ruby.beat);
    else gl.uniform4f(q.heart11,0,0,0,0);
    gl.uniform1f(q.grainStrength11,detailContrast11(v.s*SP));`)
 put('rgb+=(grain.g-.5)*.043;', 'rgb+=(grain.g-.5)*.043*grainStrength11;')
 after('   uniform int kind,pass,detail399;', '\n   uniform float markStrength11;')
 put('if(mod(abs(grain),17.)==1.)rgb*=.9;', 'if(mod(abs(grain),17.)==1.)rgb*=1.-.1*markStrength11;')
 put('if(mod(abs(cell.x+3.*cell.y),36.)==1.)rgb*=1.055;', 'if(mod(abs(cell.x+3.*cell.y),36.)==1.)rgb*=1.+.055*markStrength11;')
 before('       const c6=v.anchor6&&prepareRooms6(scene.width,scene.height);',
   '       gl.uniform1f(u.markStrength11,detailContrast11(v.k*24*Math.SQRT1_2));\n')
 put("return !reduceMotion && fl.phase==='raid' && f && f.age<f.duration;",'return !!(f&&f.age<f.duration&&readyFlight11(f));')
 put('function v3overlay(T,side){','function v3overlay(T,side,ruby11){')
 put('         v3overlay(T,side);','         v3overlay(T,side,ruby11);')
 put("if(fl.phase==='raid'&&fl.gemFlight)ydDrawGem(T);","if(ruby11?.trail)ydDrawGem(T,ruby11);")
 put(`  function ydHeartAnchor() {
    return W2S(fl.heart.x+.5,fl.heart.y+.5,.76+Math.sin(realNow*1.6)*.04);
  }
  function ydDrawGem(T) {
    const f=fl.gemFlight;
    if (!f || reduceMotion || f.age>=f.duration+.22) return;
    const target=f.to<0?null:byId(f.to);
    if(f.to>=0 && (!target?.crystal || target.crystalFrom!==f.from))return;
    const palm=(p,face,boss,type)=>{
      const q=W2S(p.x,p.y,0), h=1.15*figH(T,boss,type);
      return [q[0]+(face||1)*.15*h,q[1]-.67*h];
    };
    const a=f.floor?W2S(f.x,f.y,.2):palm(f,f.face,f.boss,byId(f.from)?.type),b=target?palm(heroPos(target),target.face,target.boss,target.type):ydHeartAnchor();
    const k=clamp(f.age/f.duration,0,1),height=T*(target ? .58:1.04);
    const point=u=>{
      const t=target?u:u*u*(3-2*u);
      return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*u*(1-u)*height];
    };`,`  function ydDrawGem(T,sample=heartSample11()) {
    if(!sample?.trail)return;
    const {f,start,end,k}=sample.trail,target=f.to>=0;
    const b=W2S(end.x,end.y,end.z);
    const point=u=>{
      const p=u===k?sample:arc11(f,start,end,u);
      return W2S(p.x,p.y,p.z);
    };`)
 // Avoid overriding any action or shared cooldown in response to a meal.
 before(' const strides399=new WeakMap();',` const meals11=new WeakMap();
 function receiveMeal11(a,t){if(a?.type==='barbarian')meals11.set(a,t)}
`)
 after(' note:note39,remember:remember39,stats:()=>({...stats39}),ids:Object.freeze([...heroes39,...Object.keys(tools39)]),bosses:Object.freeze([...bosses39.keys()])',',receiveMeal11')
 after("      heroFx('heal',o,{col:'#f7b976'});","\n      if(o!==a)GHCast39.receiveMeal11(o,fl.time);")
 before("    if(id==='ranger'&&pose==='suspicion'&&live&&a.room>=0){",`    if(live&&!reduced&&!action&&!o.pose){
       if(id==='cultist'&&a.state==='drink'&&pose==='disarm'&&!(a.stunUntil>time)){
          gesture399='siphon11';t=Math.floor((time*15)%12)/clocks39.disarm;
       }
       if(id==='barbarian'&&!boss&&!panic&&!a.crystal&&pose==='idle'){
          const age=time-meals11.get(a);
          if(age>=0&&age<1){
            pose='disarm';gesture399='eat';t=Math.round(age*11)/clocks39.disarm;
          }
       }
    }
`)
 put("      if(act399==='eat')reach(-1,18,-6)",`      if(act399==='eat'){
         const reach11=[0,.07,.17,.4,.7,.95,1,.85,.58,.35,.12,0][f];
         reach(-1,18*reach11,-6*reach11)
      }`)
 after("      m.strain399=attack?max(.67*w,h):working?d:0;",`
      if(act399==='siphon11')m.flow11=f/12;`)
 after("   trace(b[4],u-9,v-3,u-8,v+3,u-5,v+5);",`
   if(m.flow11!=null)m.siphon11=[u,z];`)
 // Far hand and gem are drawn behind the torso. Paint the moving
 // beads after the clothing, so the last one actually reaches the chest.
 after("   if(role&&(!regent||!fixedBoss()))heroClothes(m,p);if(regent)bossArmor(m,p);limb(m,-1,p,green);",`
   if(m.siphon11){
      set();
      const [x,y]=m.siphon11;
      for(let i=0;i<4;i++){
         const phase=(m.flow11+i*.25)%1;
         const a=mix(x,m.tx,phase),b=mix(y,m.ty+3,phase)-5*sin(PI*phase);
         box(wine[2],r(a)-1,r(b)-1,3,3);box(wine[4],r(a),r(b),1,1);
      }
   }`)
 // Footsteps remain independent even if a hero outruns the decay envelope.
 put('      if((a[id]??-1)>fl.time)return;', "      if(id!=='swamp'&&id!=='gears'&&(a[id]??-1)>fl.time)return;")
 put("event('gears',r,x,y,0,radius*2.39,a-.14);return",`const angle=a-.14;
            if(state().list.some(d=>d.id==='gears'&&d.x===x&&d.y===y&&d.rot===angle&&d.until>fl.time))continue;
            event('gears',it,x,y,0,radius*2.39,angle);return`)
 before('   function event(id,source,x=source.x+.5,y=source.y+.5,start=0,span=0,angle=0){',body(climate11))
 put(`      q.list.push({id,x,y,until,duration,rot,source,span});
      if(id==='grotto'){
         let best=null,dist=Infinity;
         for(const d of fl.rooms[source.room]?.doors||[]){
            const r=Math.hypot(d.x+.5-x,d.y+.5-y);if(r<dist){best=d;dist=r}
         }
         if(best)q.list.push({id,x:best.x+.5,y:best.y+.5,until:until+.28,duration:.46,rot:0,door:true})
      }`,`      const entry={id,x,y,until,duration,rot,source,span};
      if(id==='grotto'){
         const p=heroPos(source);
         entry.x=p.x;entry.y=p.y;entry.path11=pathToDoor11(source,p.x,p.y);
         if(entry.path11){
            const extra=Math.min(.72,entry.path11.dist*.12);
            entry.duration+=extra;entry.until+=extra;
         }
      }
      q.list.push(entry);`)
 put("'dark','ash','vertigo'];\n   const lifetime={fog:", "'dark','ash','vertigo','front11'];\n   const lifetime={fog:")
 before("         case 'grotto':\n           for(let j=0;j<3;j++){",`         case 'front11':
           for(let j=0;j<2;j++){
             const x=-16-j*8;
             arc(x,0,21,-.78,.78,'#5279be',3.3);
             arc(x,0,21,-.76,.76,j?'#8dddf4':'#d7fdff',1.8);
           }
           break;
`)
 put("const w=id==='grotto'?(e.door?2.45:3.58):id==='swamp'?1.26:id==='gears'?e.span:id==='oblivion'?.76:1.42;",`if(e.path11&&!reduceMotion&&t>.09){
               const pos=wavePosition11(e,t);
               ground('front11',pos.x,pos.y,1.52,t,alpha*Math.min(1,(t-.09)*10),e.path11.angle);
            }
            const w=id==='grotto'?3.58:id==='swamp'?1.26:id==='gears'?e.span:id==='oblivion'?.76:1.42;`)
})
