
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 // All four projections use exactly the same nine frames as the emptyable
 // alcove. Use the existing pose sheet and update the painted extents.
 put('globalThis.GHEcho39={air,living,pulse};',`globalThis.GHEcho39={air,living,pulse,muscle,beat399:t=>R(8*pulse(t))};`)
 put('fx.heart(...project(0,0,.25),reduceMotion?0:realNow);',`const [x,y]=project(0,0,.25);
        const f=GHEcho39.beat399(reduceMotion?0:realNow);
        const fall=reduceMotion?0:Math.max(0,1-(fl.time-q.a.at)/.27);
        heart.imageSmoothingEnabled=false;
        heart.drawImage(GHEcho39.muscle(f),x-20,y-22-39*fall*fall,41,43);`)
 put('scale391:k,fx:!reduceMotion},project,realNow);','scale391:k,fx:!reduceMotion},project,reduceMotion?0:realNow);')
 before('    set fillStyle(value){scratch.fillStyle=value},',`    drawImage(img,x,y,w,h){
      const mode=scratch.imageSmoothingEnabled;scratch.imageSmoothingEnabled=false;
      scratch.drawImage(img,x,y,w,h);scratch.imageSmoothingEnabled=mode;
      this.l=Math.min(this.l,x);this.r=Math.max(this.r,x+w);this.t=Math.min(this.t,y);this.b=Math.max(this.b,y+h)
    },
`)
 // A grounded grab and tug are visual cues only. Don't move a bearer or
 // advance a timer here. A cancelled hand-off must not leave a second heart.
 put("      {face:dx?Math.sign(dx):a.face,walk:a.nx!==null||!!dx});",`      {face:dx?Math.sign(dx):a.face,walk:a.nx!==null||!!dx,
        heartFrame399:a.crystal?GHEcho39.beat399(reduceMotion?0:realNow):0,
        crystal:a.crystal&&!(ydGemMoving()&&fl.gemFlight.to===a.id),
        grip399:!raid?0:fl.gem?.by===a.id&&fl.gem.last>=fl.time-.5?3:
          a.state==='boss'&&!a.crystal?2:
          ydGemMoving()&&(fl.gemFlight.to===a.id||fl.gemFlight.from===a.id)?1:0});`)
 put('fx,s.hit,o.scale,o.alpha,o.gear,!!(o.crystal??a.crystal),o.cueItem??a.cueItem,','fx,s.hit,o.scale,o.alpha,o.gear,!!(o.crystal??a.crystal),o.heartFrame399,o.grip399,o.cueItem??a.cueItem,')
 put("if(!crystal&&!items.length&&!held&&!a.hunter&&!o.tonics&&!o.rations)return;", "if(!crystal&&!o.grip399&&!items.length&&!held&&!a.hunter&&!o.tonics&&!o.rations)return;")
 span(" if(crystal){\n   const X=s.dir*(p.tx+13),Y=p.ty-3;"," }else if(held&&s.pose==='disarm')",` if(crystal||o.grip399){
   const f=o.heartFrame399??0,d=s.dir,reach=o.grip399,load=crystal?1:0;
   const X=Math.round(x+d*(reach===2?21:reach===1?19:14)),Y=Math.round(reach===3?-10:y+(reach===2?-5:6));
   const span=load?8:reach===2?6:9;
   function arm(side){
     const x0=x+side*7,y0=y+3,x1=X+side*span,y1=Y+(side<0?5:3);
     const mx=Math.round((x0+x1)/2+side*3),my=Math.round((y0+y1)/2+6+load);
     for(const [w,c] of [[6,ink],[4,'#423340'],[2,'#947468']]){
       for(let n=0;n<=12;n++){
         const t=n/12,a=1-t;
         rect(a*a*x0+2*a*t*mx+t*t*x1-w*.5,a*a*y0+2*a*t*my+t*t*y1-w*.5,w,w,c)
       }
     }
   }
   arm(d);arm(-d);
   if(crystal&&globalThis.GHEcho39){
     const im=GHEcho39.muscle(f);
     g.drawImage(im,X-12,Y-13,25,26);
     if(gear394){l394=Math.min(l394,X-12);t394=Math.min(t394,Y-13);r394=Math.max(r394,X+13);b394=Math.max(b394,Y+13)}
   }
   for(const side of [-1,1]){
     const k=X+side*span,l=Y+3-(side===d?1:0);
     rect(k-3,l-3,7,8,ink);rect(k-2,l-2,5,6,'#935648');
     for(let i=0;i<3;i++)rect(k-2-(side>0?1:0),l-2+i*2,4,i===0?2:1,i===0?'#f8cb91':'#df9664')
   }
`)
 put('    const n=GFX.lvl>=2?4:9;', '    const n=GFX.lvl>=2?3:5;')
 put("      ydLivingHeart(ctx,0,0,Math.max(11,T*(target?.32:.32+.39*k*k)),ydPulse());",`      const extent=Math.max(14,T*(target?.42:.42+.44*k*k));
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(GHEcho39.muscle(GHEcho39.beat399(realNow)),-extent/2,-extent*.52,extent,extent*1.04);`)
 after('\n    drawParticles(T,false);ydDrawWounds(T);',`\n    if(fl.phase==='raid'&&fl.gemFlight)ydDrawGem(T);`)
 // Decay from splash to a pair of peripheral marks, without storing
 // rendering state in a save or re-triggering the effect in split view.
 before(' function aura(g,u,v,height,a,time,quiet,level){',' const onset399=new WeakMap();\n')
 put(`       if(!statusOn(a,k))continue;
       if(!brush)brush=pen(g,u,v);`,`       if(!statusOn(a,k)){const state=onset399.get(a);if(state)delete state[k];continue}
       if(!brush)brush=pen(g,u,v);`)
 after('       const {dot,line,star,arc,tongue}=brush,c=STATUS[k].color;',`
       if(k==='burn'||k==='root'||k==='wet'||k==='poison'){
         let state=onset399.get(a);if(!state){state={};onset399.set(a,state)}
         let entry=state[k];if(!entry||time-entry.seen>.7||time<entry.seen)entry=state[k]={t:time};entry.seen=time;
         if(quiet||time-entry.t>.22){
           for(const side of [-1,1]){
             const x=side*8,d=mod(t*1.8+(side>0?.56:0));
             if(k==='burn')tongue(x,-6,R(H*(.19+.04*sin(t*9+side))),4,t);
             if(k==='root'){line(x-4,-5,x+4,-8,'#2b1f26',4);line(x-4,-5,x+4,-8,c,2);line(x-2,-7,x+2,-4,'#f3c582')}
             if(k==='wet')dot(x,-12+R(11*d),c,2,3);
             if(k==='poison'){const y=M+4+R(12*d);dot(x+side*5,y,c,3,4);dot(x+side*5,y,'#e1ff8a',1)}
           }
           continue
         }
       }`)
})

