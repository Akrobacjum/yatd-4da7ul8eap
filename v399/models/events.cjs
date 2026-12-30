
'use strict';
const src=f=>f.toString().slice(f.toString().indexOf('{')+1,-1);
module.exports=html=>{
 const start=html.lastIndexOf('\n<script>\n'),header=start<0?'':html.slice(0,start+10);html=html.slice(header.length);
 const one=(a,b)=>{if(!html.includes(a))throw Error('Missing climate event '+a);html=html.replace(a,()=>b)};
 const after=(a,b)=>one(a,a+b);
 // Store feedback on the renderer side only. Nothing new is serialized; tactical
 // visibility, movement, spell rolls and primary light sources remain untouched.
 one('function v3actors(api){',src(function(){
 const climateSigns399=(()=>{
   const effects=['fog','swamp','grotto','crypt','vault','haven','gears','hush','ice','draft','oblivion','heat','dark','ash','vertigo'];
   const lifetime={fog:.72,swamp:.47,grotto:.77,crypt:1.04,vault:.44,haven:.88,gears:.28,hush:.25,ice:.52,draft:.76,oblivion:.68,heat:.68,dark:.66,ash:.63,vertigo:.84};
   const queues=new WeakMap(),frames=12,size=56,PI=Math.PI;
   let atlas;
   function sheet(){
     const c=document.createElement('canvas'),g=c.getContext('2d');
     c.width=frames*size;c.height=effects.length*size;
     c.v3dirty=[];
     function arc(x,y,r,a,b,color,width=1.6){
        g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(x,y,r,a,b);g.stroke()
     }
     function path(col,width,...p){
        g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
        if(width){g.strokeStyle=col;g.lineWidth=width;g.stroke()}else{g.fillStyle=col;g.closePath();g.fill()}
     }
     const dot=(x,y,n,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),n,n)};
     for(const [row,key] of effects.entries())for(let i=0;i<frames;i++){
        const t=(i+.5)/frames,u=t*(2-t),q=Math.sin(t*PI),p=i/(frames-1);
        g.save();g.translate((i+.5)*size,(row+.5)*size);
        g.beginPath();g.rect(-27,-27,54,54);g.clip();
        g.lineJoin='round';g.lineCap='round';
        switch(key){
         case 'fog':
         case 'oblivion':
           for(const d of [-1,1]){
             if(d>0&&key==='oblivion')continue;
             g.save();
             g.translate(key==='fog'?d*(3+11*u):0,6-11*u);g.rotate(key==='fog'?d*(.13+.48*u):-.17);
             const col=key==='fog'?'#dce4ef':'#d7adff';
             path('#605977',0,-2,-10,3,-10,5,-4,3,2,-3,2,-5,-5);
             path(col,0,-2,-10,3,-10,4,-6,2,-1,-3,-1,-4,-7);
             dot(-2,3,5,col);dot(0,10+7*t,2,col);
             if(key==='oblivion')for(let j=0;j<4;j++)dot(-6+j*4,5+j*4*u,2,col);
             g.restore()
           }
           break;
         case 'swamp':
           for(let j=0;j<3;j++){
             const x=2.1*j;
             arc(0,0,6+19*u,j*2.1+t,j*2.1+1.51+t,'#4c4725',3);
             arc(0,0,5+19*u,x+t,x+1.55+t,'#c7c781',1.8);
             if(t<.74)arc(0,0,2+13*u,x+.65,x+1.62,'#8aaf75',1.6)
           }
           dot(11*u,-14*u,3,'#e1dd95');dot(-16*u,4,2,'#ced69b');
           break;
         case 'grotto':
           for(let j=0;j<3;j++){
             const f=t*1.41-j*.21;if(f<=0||f>1)continue;
             arc(0,0,4+19*f,-2.87,.02,'#5279be',2.45);
             arc(0,0,4+19*f,.28,2.77,'#8dddf4',1.52);
             arc(0,0,4+19*f,-2.81,-1.69,'#d7fdff',1.42)
           }
           break;
         case 'crypt':
           g.translate(0,7-7*q);
           path('#242338',0,-12,16,-10,-10,-5,-17,6,-17,11,-10,12,16);
           path('#66537b',0,-9,12,-8,-10,-4,-14,5,-14,7,-10,8,12);
           path('#bea6e5',1.7,-9,9,-8,-10,-4,-14,5,-14);
           path('#dbbaff',2.6,0,-8,0,8);path('#e5d6ff',2.5,-5,-3,5,-3);
           path('#8b69b2',0,-14,13,12,13,15,17,-16,17);
           path('#faedff',2,-8,11-23*u,7,6-23*u);
           for(let j=0;j<3;j++)dot(-14+j*11,-3-u*(9+j*5),2,'#e3b2ff');
           break;
         case 'vault':{
           const x=-19+t*37,y=5*Math.cos(t*7),r=2+q*7;
           path('#ffc848',2,x-r,y,x+r,y);path('#fff7b2',2,x,y-r,x,y+r);
           dot(x-2,y-2,4,'#fff9d6');dot(x+5,y+5,2,'#ed9c42');dot(x-7,y+1,2,'#fae796');
           break
         }
         case 'haven':{
           const a=.11+.93*u;
           arc(0,0,20,a,PI*2-a,'#73354c',5);
           arc(0,0,20,a,PI*2-a,'#efd794',2.3);
           path('#d6759c',2,14,-12*u,18,-6*u,14,0,21,5*u);
           for(let j=-1;j<2;j++)dot(18+u*5,-1+j*8*u,3,'#f57f86');
           break
         }
         case 'gears':{
           const shift=Math.min(1,Math.max(0,(t-.12)*3.95));
           g.rotate(.14+(.46*shift+.055*q));
           const col='#ffce83';
           path('#6f422e',0,10,-4,17,-5,18,-9,24,-8,23,1,16,2,13,5);
           path(col,2.2,12,-4,17,-5,18,-9,24,-8,23,1,16,2);
           arc(0,0,15,.07,.63,'#e6a054',2.6);
           if(t>.4&&t<.79){dot(20,4,2,col);dot(17,8,2,col)}
           break
         }
         case 'hush':
           for(let j=0;j<3;j++)if(t<.8-j*.1){
              const d=.87*(1-t);
              arc(-22,0,6+5*j+t*6,-d,d,'#bfdbed',2)
           }
           if(t>.43){dot(-6,-5,2,'#cad7df');dot(-4,1,2,'#cfdefa')}
           break;
         case 'ice':{
           const xy=[-19,10,-10,6,-6,-2,1,-1,7,-9,11,-5,22,-16],n=4+2*Math.min(5,Math.floor(t*13));
           path('#276ab1',4,...xy.slice(0,n));path('#b5eeff',2,...xy.slice(0,n));
           if(t>.31){
             path('#a4d5fb',1.8,-6,-2,-9,-9,-18,-12);path('#d1feff',1.5,1,-1,6,9,16,12);
             dot(18,-13-7*u,4,'#e4faff');dot(24,-9*u,2,'#bfecfb')
           }
           break
         }
         case 'draft':{
           const v=Math.sin(2*PI*t),a=Math.sin(2*PI*(t-.21)),b=Math.sin(2*PI*(t-.42));
           path('#3d6678',0,-25,-7,-13,-5+4*v,2,-5+6*a,21,-4+8*b,13,1+6*b,24,7+8*b,5,6+6*a,-10,5+4*v,-25,6);
           path('#9ec8bb',3,-25,-5,-13,-4+4*v,2,-5+6*a,21,-4+8*b);
           path('#caf0d8',1.7,-23,2,-12,2+4*v,4,1+6*a,14,4+8*b);
           break
         }
         case 'heat':
           for(const j of [0,1]){
             const v=t*2.1-j*1.03;if(v<0||v>1)continue;
             path('#ffc398',2.4,-21+18*v,3,-14+27*v,2-8*v,-5+26*v,3-16*v);
             path('#ea8751',2,-20+19*v,7,-8+24*v,5-8*v);
             dot(-8+30*v,-12*v,2,'#ffe0ad')
           }
           break;
         case 'dark':{
           const a=.74,b=PI*2-.74;
           arc(0,0,21,a,b,'#342346',4.4);arc(0,0,21,a,b,'#685679',1.6);
           arc(0,0,21,a,a+(b-a)*p,'#d994cd',2.3);
           dot(21*Math.cos(a+(b-a)*p)-1,21*Math.sin(a+(b-a)*p)-1,3,'#ffb0dd');
           break
         }
         case 'ash':
           for(let j=1;j<=16;j++){
              const x=18*Math.cos(2.4*j)*u,y=(j%6)*3-22*u+1;
              dot(x,y,1+j%4,j%3?'#d2b292':'#f9e1b4')
           }
           break;
         case 'vertigo':
           for(let j=0;j<3;j++){
              g.rotate(PI*2/3);
              path('#8e53a4',3,-12,-21+9*u,0,-14+10*u,12,-21+9*u);
              path('#deafe1',1.7,-12,-23+9*u,0,-16+10*u,12,-23+9*u)
           }
           break
        }
        g.restore()
     }
     return c
   }
   function state(){
      let q=queues.get(fl);
      if(!q||q.n!==run.wave||q.t>fl.time){
         q={t:fl.time,n:run.wave,list:[],actors:new WeakMap(),drafts:[]};
         for(const room of fl.rooms)if(room?.rt==='draft'){
            let pick=null,dist=Infinity;
            for(const d of room.doors){
               const r=d.a===room.id?d.b:d.a,n=d.entrance?-1:fl.rooms[r]?.dist??room.dist;
               if(n<dist){dist=n;pick=d}
            }
            if(pick){
               const {x,y}=pick,dx=x-(room.x0+room.x1)*.5,dy=y-(room.y0+room.y1)*.5;
               const angle=Math.abs(dx)>Math.abs(dy)?(dx>0?0:PI):(dy>0?PI/2:-PI/2);
               q.drafts.push({x:x+.5,y:y+.5,angle})
            }
         }
         queues.set(fl,q)
      }
      q.t=fl.time;
      return q
   }
   function event(id,source,x=source.x+.5,y=source.y+.5,start=0,span=0,angle=0){
      if(!fl||fl.phase!=='raid'||!source||!Number.isFinite(x+y))return;
      const duration=lifetime[id];if(!duration)return;
      const q=state(),a=q.actors.get(source)||{};
      if((a[id]??-1)>fl.time)return;
      const until=fl.time+start+duration;
      a[id]=until;q.actors.set(source,a);
      if(id==='heat'||id==='hush')return;
      const rot=id==='oblivion'?Math.atan2(source.ldy||0,source.ldx||0)+PI/2:angle;
      if(q.list.length>=48)q.list.shift();
      q.list.push({id,x,y,until,duration,rot,source,span});
      if(id==='grotto'){
         let best=null,dist=Infinity;
         for(const d of fl.rooms[source.room]?.doors||[]){
            const r=Math.hypot(d.x+.5-x,d.y+.5-y);if(r<dist){best=d;dist=r}
         }
         if(best)q.list.push({id,x:best.x+.5,y:best.y+.5,until:until+.28,duration:.46,rot:0,door:true})
      }
   }
   function step(h,r,prev){
      if(fl.rooms[r]?.rt==='swamp')event('swamp',h);
      if(prev!==r&&fl.rooms[prev]?.rt==='oblivion')event('oblivion',h,h.x+.5-(h.ldx||0),h.y+.5-(h.ldy||0))
   }
   function gear(it){
      const r=fl.rooms[slotRoom(it.type,it.x,it.y)];
      if(!r||r.rt!=='gears')return;
      const rx=(r.x1-r.x0+1)/2,ry=(r.y1-r.y0+1)/2;
      const cx=r.x0+rx,cy=r.y0+ry,X=rx*.37,Y=ry*.326,u=Math.min(1,rx/2.5,ry/2.5);
      // Match the three actual inlays. Only the tooth moves. Never animate a
      // device tile, including when a trap covers the large wheel.
      for(const [x,y,radius,phase] of [[cx-X*.847,cy+Y*.392,.74*u,.14],[cx-X*.847+1.106*u,cy+Y*.392-.579*u,.435*u,.32],[cx+X*1.25,cy+Y*.69,.28*u,.22]]){
         if(fl.items.has(key(Math.floor(x),Math.floor(y))))continue;
         for(let j=0;j<6;j++){
            const a=j*PI/3+phase;
            if(fl.items.has(key(Math.floor(x+radius*Math.cos(a)),Math.floor(y+radius*Math.sin(a)))))continue;
            event('gears',r,x,y,0,radius*2.39,a-.14);return
         }
      }
   }
   function sprite(api,id,t,alpha,x,y,z,width,height,points=null,screen=null){
      if(!atlas)atlas=sheet();
      const f=Math.max(0,Math.min(frames-1,Math.floor(t*frames)));
      const row=effects.indexOf(id);
      const [u,v]=screen||W2S(x,y,z);
      api.billboard(atlas,f*size,row*size,size,size,u-width*.5,v-height*.5,width,height,x,y,z,1,1,1,alpha,points)
   }
   function face(api,q,h,pix){
      const a=queues.get(fl)?.actors.get(q.a);
      if(!a)return;
      const dir=q.fx?.face||q.a.face||1;
      for(const id of ['hush','heat']){
         const left=(a[id]??0)-fl.time;if(!(left>0))continue;
         const t=1-left/lifetime[id],w=(id==='heat'?.6:.49)*cam.s;
         sprite(api,id,reduceMotion?.28:t,Math.min(1,w/18)*.9,q.x,q.y,.13,dir*w,w,null,
            [q.px+dir*(.36*w+pix*9),q.py-pix*h*.68])
      }
   }
   function draw(api){
      const q=state(),{time}=fl,detail=Math.max(0,Math.min(1,(cam.s-9)/22));
      function ground(id,x,y,span,t,alpha,angle=0,z=.137){
         const p=W2S(x,y,z);if(!onScreen(p,span*cam.s))return;
         const a=.5*span*Math.cos(angle),b=.5*span*Math.sin(angle);
         const corners=[x-a+b,y-a-b,z,x+a+b,y-a+b,z,x+a-b,y+a+b,z,x-a-b,y+a-b,z];
         sprite(api,id,t,alpha*detail,x,y,z,0,0,corners,p)
      }
      for(let j=q.list.length-1;j>=0;j--){
         const e=q.list[j],{id,x,y,duration,rot}=e;
         const p=1-(e.until-time)/duration;
         if(p>=1){q.list.splice(j,1);continue}
         if(p<0||!detail)continue;
         const t=reduceMotion?.49:p,alpha=(1-Math.max(0,p*1.8-.8)**2);
         if(id==='crypt'||id==='vault'||id==='ash'){
            if(id==='vault'&&fl.items.get(key(e.source.x,e.source.y))!==e.source)continue;
            const size=(id==='vault'?.59:id==='ash'?.95:.73)*cam.s,z=id==='vault'?.24:.42;
            if(onScreen(W2S(x,y,z),size))sprite(api,id,t,alpha*detail,x,y,z,size,size)
         }else{
            const w=id==='grotto'?(e.door?2.45:3.58):id==='swamp'?1.26:id==='gears'?e.span:id==='oblivion'?.76:1.42;
            ground(id,x,y,w,t,alpha,rot)
         }
      }
      if(!detail)return;
      for(const h of fl.heroes)if(h.room>=0&&!h.dead&&!h.gone&&!h.fled&&h.fear>0&&fl.rooms[h.room]?.rt==='dark'&&!lanternNear(h)){
         const {x,y}=heroPos(h),limit=h.courage*(fl.fearless?1.3:1)*(h.trait==='hothead'?1.1:1);
         ground('dark',x,y,1.12,h.fear/Math.max(1,limit),.82)
      }
      for(const d of q.drafts){
         const {x,y,angle}=d;if(!onScreen(W2S(x,y,.4),cam.s))continue;
         const a=Math.cos(angle),b=Math.sin(angle),m=x-b*.39-a*.08,n=y+a*.39-b*.08;
         const e=m+.66*a,f=n+.66*b;
         sprite(api,'draft',reduceMotion?.2:(time*1.76+x+y)%1,.96*detail,x,y,.41,0,0,
               [m,n,.64,e,f,.56,e,f,.21,m,n,.29])
      }
   }
   return {event,gear,step,draw,face}
 })();
 })+'function v3actors(api){');

 one('billboard(canvas,sx,sy,sw,sh,x,y,w,h,fx,fy,fz=0,r=1,g=1,b=1,a=1){',
     'billboard(canvas,sx,sy,sw,sh,x,y,w,h,fx,fy,fz=0,r=1,g=1,b=1,a=1,points=null){');
 one('batch.push({sx,sy,sw,sh,x,y,w,h,fx,fy,fz,r,g,b,a})','batch.push({sx,sy,sw,sh,x,y,w,h,fx,fy,fz,r,g,b,a,points})');
 after('return function submitActorsV3(side){', '\n    if(raid)climateSigns399.draw(api);');
 after('const u=q.px/unit,v=q.py/unit,hudH=h*angleScale;', '\n          if(q.id>0)climateSigns399.face(api,q,h,pix);');
 after("h.lost = !!(L && (hdist(h, L) > 6 || isRt(h.room, 'fog')));", " if(h.lost&&isRt(h.room,'fog'))climateSigns399.event('fog',h);");
 after("    h.lostEver = true;", " if(isRt(h.room,'fog'))climateSigns399.event('fog',h);");
 after("const r = roomOf(h.x, h.y), changed = r >= 0 && r !== h.enteredRoom;", "\n    climateSigns399.step(h,r,h.enteredRoom);");
 after("if (src !== 'echo' && isRt(h.room, 'grotto')) {"," climateSigns399.event('grotto',h);");
 after('const crypt = isRt(h.room, \'crypt\');',"\n    if(crypt)climateSigns399.event('crypt',h,h.tx+.68,h.ty+.57);");
 after("const kind = LOOT_KIND[it.type], r = ITEMS[it.type].rarity || 1, body = it.body != null;", "\n    if(by&&!body&&kind==='gold'&&isRt(roomOf(it.x,it.y),'vault'))climateSigns399.event('vault',it);");
 after("h.dreamSaid = true; say(h, pick(dream && !haven ? SAY.lullDream : SAY.nightmare), 2);", " if(haven)climateSigns399.event('haven',h);");
 after('it.cd=Math.max(0,it.cd-dt);',"\n      if(!it.cd&&TRAPS[it.type])climateSigns399.gear(it);");
 if(html.includes('arm398(o).cd= Math.max(0, o.cd - mods.gearlink);'))after('arm398(o).cd= Math.max(0, o.cd - mods.gearlink);',' if(!o.cd)climateSigns399.gear(o);');
 after("const hush = h.room >= 0 && isRt(h.room, 'hush');", " if(hush)climateSigns399.event('hush',h);");
 one("if (isRt(h.room, 'hush')) { fl.stats.hushLost =", "if (isRt(h.room, 'hush')) { climateSigns399.event('hush',h);fl.stats.hushLost =");
 after("rememberTrigger39(h,'frost','wet','ice');", " climateSigns399.event('ice',h);");
 one("if (rate < 0 && isRt(h.room, 'heat')) rate *= 2;", "if (rate < 0 && isRt(h.room, 'heat')) {rate *= 2;climateSigns399.event('heat',h, h.x+.5,h.y+.5,.24)}");
 if(html.includes('function simRoomActive399(h,key){'))after('function simRoomActive399(h,key){','climateSigns399.event(key,h);');
 return header+html
};

