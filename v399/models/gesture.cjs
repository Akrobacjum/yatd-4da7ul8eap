
'use strict';
const src=f=>f.toString().slice(f.toString().indexOf('{')+1,-1);
module.exports=html=>{
 const start=html.lastIndexOf('\n<script>\n'),pre=start<0?'':html.slice(0,start+10);html=html.slice(pre.length);
 const one=(a,b)=>{if(!html.includes(a))throw Error('Missing 55 hook '+a);html=html.replace(a,()=>b)};
 const after=(a,b)=>one(a,a+b);
 const before=(a,b)=>one(a,b+a);
 // A frame key contains the action whose prop it paints. Two characters in
 // the same disarm frame can be using entirely different items.
 one(' let role=null,regent=null;', " let role=null,regent=null,act399='';");
 one("function inRole(id,fn){","function inRole(id,fn,intent=''){");
 one(" const old=role;\n try{role=id==='paladin'||id==='thief'?null:id;return fn(heroIds[id])}\n finally{role=old}",
     " const old=role,prior399=act399;\n try{act399=intent;role=id==='paladin'||id==='thief'?null:id;return fn(heroIds[id])}\n finally{role=old;act399=prior399}");
 one("const key=[regent,role,id,pose,i,+ash,prev,from,phase,+turn,look].join('|');","const key=[regent,role,id,pose,i,+ash,prev,from,phase,+turn,look,act399].join('|');");
 one("inRole(id,actor=>drawTransition(ctx,actor,x,y,heights[actor],pose,t,facing,skin,prev,fromTime,mix,fromDir,variant))",
     "inRole(id,actor=>drawTransition(ctx,actor,x,y,heights[actor],pose,t,facing,skin,prev,fromTime,mix,fromDir,variant),variant?.gesture399)");
 one("function heroJoint(id,pose='idle',t=0){","function heroJoint(id,pose='idle',t=0,intent=''){");
 one("axis:m.angle}\n })\n}\n// Render individual joints","axis:m.angle}\n },intent)\n}\n// Render individual joints");
 one("const p=GHHeroes39.heroJoint(s.id,s.pose,s.t);","const p=GHHeroes39.heroJoint(s.id,s.pose,s.t,s.gesture399);");
 one("const V={sex:s.sex,tier:s.tier};","const V={sex:s.sex,tier:s.tier,gesture399:s.gesture399};");
 one("items.length,g.simpleHero11,g.software13,g.hero24];","items.length,g.simpleHero11,g.software13,g.hero24,s.gesture399];");
 one("const held=o.cueItem??a.cueItem;", "const held=s.id==='thief'&&s.pose==='disarm'?null:o.cueItem??a.cueItem;");
 before('function scene39(a,o={}){',src(function(){
 const strides399=new WeakMap();
 function stride399(a,x,y,time,rate){
    let q=strides399.get(a);
    if(!q||time<q.time||time-q.time>.5)q={x,y,time,phase:(Math.abs(a.id||0)%6)*2};
    const d=Math.hypot(x-q.x,y-q.y);
    // One stride advances two planted steps. A teleport snaps to double support.
    q.phase=d>1.75?0:(q.phase+12*d/1.26)%12;
    q.x=x;q.y=y;q.time=time;strides399.set(a,q);
    return q.phase/rate
 }
 }));
 before(' const height=hero?(GHHeroes39.heroIds[id]',src(function(){
 let gesture399='';
 if(hero&&!collapsed){
    const live=Number.isFinite(o.footX399)&&Number.isFinite(o.footY399);
    if(!reduced&&live){
       const timing=stride399(a,o.footX399,o.footY399,time,clocks39.walk);
       if(pose==='walk')t=timing
    }
    if(pose==='walk'&&panic||requested==='panic')gesture399=!reduced&&((time*.87+(a.id||0)*.33)%1)>.75?'look':'flee';
    if(pose==='disarm'){
       gesture399=requested==='drink'&&a.cueItem==='rations'?'eat':requested;
       if(gesture399==='loot'&&a.dur>0&&live)t=Math.round(sat39(1-num39(a.timer)/a.dur)*11)/clocks39.disarm;
       if(['drink','tonic','eat'].includes(gesture399)&&a.cueUntil>a.cueAt&&live&&!reduced)
          t=Math.round(sat39((time-a.cueAt)/(a.cueUntil-a.cueAt))*11)/clocks39.disarm
    }
    if(id==='ranger'&&pose==='suspicion'&&live&&a.room>=0){
       for(const [x,y] of [[a.x,a.y],[a.x+1,a.y],[a.x-1,a.y],[a.x,a.y+1],[a.x,a.y-1]]){
          const trap=fl.items.get(key(x,y));
          if(trap?.type==='spikes'&&(trap.detected||a.intent==='disarm')){gesture399='inspect';break}
       }
    }
 }
 }));
 one("return {id,boss,hero,sex,tier,branch,dir,height,time,t,pose,u,requested,", "return {id,boss,hero,sex,tier,branch,dir,height,time,t,pose,u,requested,gesture399,");
 after("raidCast39(a,{scale:1,time:fl.phase==='raid'?fl.time:realNow,", "\n        footX399:q.x,footY399:q.y,");
 // The original rig keeps all weapon and hand anchors in native pixels.
 // Apply role-dependent displacement before mixing, never warp the image.
 before('function rig(id,pose,f){',src(function(){
 function intentGesture399(m,pose,f){
   if(m.g)return;
   const {w,h,rk,d,arm,sp,win}=m,attack=pose==='attack',running=pose==='walk',working=pose==='disarm';
   const warrior=role==='warrior',paladin=!role&&m.k,thief=!role&&!m.k;
   function reach(s,x,y){m['fx'+s]+=x;m['fy'+s]+=y}
   function lean(x,y){
      m.tx+=x;m.ty+=y;m.hx+=x;m.hy+=y;
      reach(1,x,y);reach(-1,x,y)
   }
   function ground(n,wide=0){
      m.y+=n;lean(0,n*.83);
      if(!running){m.foot1+=wide;m['foot-1']-=wide}
   }
   m.inspect399=0;m.book399=0;m.strain399=0;
   if(warrior){
      reach(-1,5+15*w+10*rk,-4*w-10*rk);
      m.angle-=.09*rk
   }else if(paladin){
      reach(-1,4+4*w+2*rk,-4-rk*5);
      if(!attack&&!working){
         reach(1,-2.5,-1);
         m.angle=-1.52+.08*arm+.045*m.slow+.19*sp+.05*rk
      }
   }else if(thief){
      ground(working?2:4,1.6);lean(1.7,running?1.5:0);m.hx+=1;
      if(running){m.lift1*=.72;m['lift-1']*=.72}
      if(working){
         const sip=act399==='drink'||act399==='tonic'||act399==='eat';
         const loot=act399==='loot',pull=[0,0,.03,.13,.31,.59,.78,.9,.98,1,1,1][f];
         if(sip){
            const lip=[0,.16,.41,.83,1,1,1,.97,.72,.44,.17,0][f];
            ground(-6*d);lean(-5*d,-6*d);
            m.hy-=2*lip;m.hx-=2*lip;
            m['fx-1']=m.tx+7+3*lip;
            m['fy-1']=mix(m.ty+12,m.hy+6,lip)
         }else if(loot){
            lean(-4*pull,-5*pull);
            m['fx-1']=mix(m.tx+11,m.x+3,pull);m['fy-1']=mix(-8,m.y+4,pull)
         }else{
            m['fx-1']=m.tx+7+7*d+2*m.tool;
            m['fy-1']=mix(m.ty+10,-12-3*m.tool,d);
            m.angle=1.09-.29*m.tool
         }
      }
   }else if(role==='priest'){
      reach(1,4.2,-1);m.angle=-1.57+.034*arm-.058*w+.13*h;
   }else if(role==='mage'){
      reach(1,2.4,-1.2);reach(-1,-1,2);
      m.angle=-1.10-.09*arm-.59*w+.39*h+.07*m.slow
   }else if(role==='bard'){
      reach(-1,-5.7,1.7);reach(1,-2,1.4);
   }else if(role==='noble'){
      lean(running?-3:-1,-1.8);reach(1,6.4,1+1.6*m.tail)
   }else if(role==='ranger'){
      m.inspect399=working?d:act399==='inspect'?.92:0;
      const t=m.inspect399;
      m.hy+=4*t;m.hx+=2*t;reach(1,3*t,8*t);reach(-1,6*t,7*t);
      m.pull*=1-t;
   }else if(role==='barbarian'){
      const follow=attack?[0,0,0,0,0,.22,.77,1,.72,.38,.16,0][f]:0;
      lean(3*follow,3*follow);reach(1,-2*follow,-1.7*follow);m.angle-=.061*follow;
      if(act399==='eat')reach(-1,18,-6)
   }else if(role==='cook'){
      const pass=attack?[0,0,0,0,0,.28,.7,1,1,.66,.23,0][f]:0;
      reach(1,7*pass,1.6*pass);m.angle+=.17*pass
   }else if(role==='alchemist'){
      reach(1,4.4,-1.8);reach(-1,-1,1);
   }else if(role==='chronicler'){
      m.book399=attack?max(h,w):working?d:win;
      reach(1,4-4*m.book399,2.4-5*m.book399);
   }else if(role==='cultist'){
      m.strain399=attack?max(.67*w,h):working?d:0;
      lean(-5*m.strain399,-1.5*m.strain399);reach(1,4*m.strain399,2.4*m.strain399)
   }
   if(regent==='champion'){ground(-1.6,1);lean(-1.4,-1)}
   else if(regent==='final'){ground(5.3,5.6);lean(1.3,1.5);m.lag+=4.2;reach(1,-1.3,-4)}
   else if(regent==='bailiff'){reach(-1,18+5*h,-7);reach(1,1,0)}
   else if(regent==='tamer'){ground(4.5,2.7);reach(-1,7.8,9.3-3.5*w);m['fy-1']=min(-21,m['fy-1'])}
   else if(regent==='breaker'){
      ground(5,5);lean(2.2,1.2);reach(1,-2,-4.9);
      m.fy1=min(m.fy1,-30);
      m['fx-1']=m.fx1-10*cos(m.angle);m['fy-1']=m.fy1-10*sin(m.angle)
   }else if(regent==='exlord'){m.angle=-1.545+.05*arm+.145*h;reach(-1,14,-4)}
   if(act399==='look'||act399==='flee'){
      const glance=act399==='look';
      lean(3,2.8);m.hx+=glance?-6:1;m.hy+=glance?-2:1;
      if(glance)m.glance=-3;
      for(const s of [-1,1]){
         m['fx'+s]=mix(m['fx'+s],m.tx+s*7,.35);
         m['fy'+s]+=s===1?6:1
      }
      if(warrior||paladin||role==='mage')m.angle+=.56
   }
   if(role==='barbarian'&&regent!=='breaker'&&attack)m.fy1=min(m.fy1,-29)
 }
 }));
 one('if(regent)bossMove(m,pose,f);converse39(m,pose,f);','if(regent)bossMove(m,pose,f);intentGesture399(m,pose,f);converse39(m,pose,f);');
 // Drop the toes before swapping the lead leg, with the head turning first.
 after('m.ty+=r(1.6*q);m.hy+=r(2*q);m.lag-=r(8*q);m.blink=q>.88||m.blink;',`
    if(!m.g){
       for(const s of [-1,1]){
          m['lift'+s]*=1-q;
          m['foot'+s]=mix(m['foot'+s],s*(m.k?8:6),q)
       }
       m.y+=r(1.6*q);m.hx+=r(q*(phase<.5?-3:2));m.glance=phase<.5?-2:1
    }`);

 one("len=mix(k?44:19,10,m.work)", "len=mix(k?(role==='warrior'?36:44):19,10,m.work)");
 one("const s=id==='barbarian'?35:id==='mage'||id==='priest'?25:null;", "const s=id==='barbarian'?35:id==='mage'||id==='priest'?25:id==='warrior'?36:id==='paladin'?44:null;");
 one("const X=id==='barbarian'?k.tip[0]:a.tipX,Y=id==='barbarian'?k.tip[1]:a.tipY;", "const X=k.tip?k.tip[0]:a.tipX,Y=k.tip?k.tip[1]:a.tipY;");
 one('const w=(f?7:9)+(t>=2?2:0),h=12+t+(f?0:1);','const w=(f?8:9)+(t>=2?2:0),h=16+t+(f?0:1);');
 one('poly(q,-w+n,-h+6+n,-w+5,-h+4+n,0,-h-2+n,w-5,-h+4+n,w-n,-h+6+n,w-2-n,3,w-4-n,h-5,0,h+3-n,-w+3+n,h-5,-w+1+n,3);',
    'poly(q,-w+n,-h+1+n,-w+5,-h+6+n,0,-h-2+n,w-5,-h+6+n,w-n,-h+1+n,w-1-n,-h+7,w-3-n,-h+9,w-n,-h+12,w-2-n,3,w-4-n,h-5,0,h+3-n,-w+3+n,h-5,-w+1+n,3,-w+n,-h+12,-w+3+n,-h+9,-w+1+n,-h+7);');
 one('set(x-(m.female?7:2),min(-17,y+2));heraldry(m,p);set()','set(x-(m.female?5:1),min(-21-m.rank,y));heraldry(m,p);set()');
 after("pauldron397(m,s,x,y,coat,w,bare);",`
  if(role==='mage'&&near&&!boss){
     const left=u-5-1.6*m.tail,right=u+2-1.3*m.tail,hem=min(-3,v+16+2*m.slow);
     poly(ink,u-4,v-5,left-2,hem-1,left+3,hem+1,right+1,hem-3,u+5,v-1);
     poly(coat[1],u-3,v-4,left-1,hem-2,left+3,hem,right,hem-4,u+4,v-1);
     poly(coat[2],u-3,v-1,left+1,hem-4,left+3,hem-3,u+1,v+2);
     trace(brass[3],left-1,hem-3,left+3,hem-1,right,hem-4);
     line(coat[3],u-3,v-1,left+1,hem-5)
  }`);
 one("const u=m.tx+1,v=m.ty+10;", "const u=m.tx-6-1.2*m.slow,v=m.ty+12;");
 one("const egg=v-3-r(11*m.w);","const egg=v-3-r(14*m.w+1.6*m.h);");
 one("const z=y+d*24;\n     line(vell397b[3],ex,z,V,y);","const z=y+d*(24-9*m.inspect399);\n     line(vell397b[3],ex,z,V,y);");
 one('const ex=x-4,V=x-12-10*m.pull;', "const ex=x-4+7*m.inspect399,V=x-12-10*m.pull;");
 one("if(!m.release){line(vellum[3],V,y,x+13,y);quill(iron,x+8,y,x+15,y,2)}",
     "if(!m.release&&m.inspect399<.5){line(vellum[3],V,y,x+13,y);quill(iron,x+8,y,x+15,y,2)}");
 one("if(!(m.release&&h>.1))alembic397b(m.win>.1?jade:berry,x+4,y-1,6,t)","if(!(m.release&&h>.1)){rod(tin397b,x,y,x+7,y-4,2);alembic397b(m.win>.1?jade:berry,x+8,y-2,6,t)}");
 before("poly(ink,x-12,y-8,x-2,y-5,x+9,y-11,x+13,y+4,x-2,y+11,x-14,y+6);",`
      if(m.book399<.55){
         const u=x+2,v=y+2;
         poly(ink,u-6,v-8,u+4,v-10,u+8,v+6,u-4,v+9);
         poly(b[2],u-5,v-7,u+3,v-9,u+6,v+5,u-3,v+8);
         poly(umber[1],u-6,v-7,u+1,v-9,u+4,v+5,u-4,v+7);
         trace(umber[3],u-5,v-6,u+1,v-8,u+4,v+5,u-4,v+7);
         trace(gilt[3],u-4,v-3,u+2,v-5,u+2,v-2,u-4,v);
         trace(wine[3],u+1,v+5,u+2,v+10,u+3,v+8);
         if(m.book399>.16)poly(b[3],u+2,v-9,u+6,v-10,u+8,v+4,u+5,v+6);
         return
      }
      `);
 const a=html.indexOf('   const z=v-3-1.6*m.float;'),b=html.indexOf('   trace(b[4],u-9,v-3,u-8,v+3,u-5,v+5);',a);
 if(a<0||b<a)throw Error('Missing orb');
 one(html.slice(a,b),`
   const z=v-2-1.2*m.float;
   oval(ink,u,z,7,7);oval(b[2],u,z,6,6);oval(wine[0],u,z,5,5);
   oval(wine[2],u-1,z-1,4,4);oval(wine[3],u-1,z-2,3,2);
   trace(wine[4],u-3,z-1,u-2,z-3,u,z-3);box(glint,u-3,z-3,2);
   line(b[4],u+2,z+5,u+4,z+3);
`);
 one("const h=x+4+33*(coin?v:1-v),k=y-15*S(PI*v)+i*2;\n       ring(h,k,3,coin?gold:'#ee5347');dot(h-1,k-1,ivory,2)",
     "const h=coin?x+4+33*v:x+4+(k.tx-x-4)*v,b=coin?y-15*S(PI*v)+i*2:y-10+(k.ty-y+13)*v-7*S(PI*v)+i*.8;\n       ring(h,b,coin?3:2,coin?gold:'#ee5347');dot(h-1,b-1,ivory,2)");
 one('const l=x-(monk?15:fray?19:17)-wind*.83-1.28*t,k=(l+a)*.5;', "const l=x-(monk?15:fray?19:17)-wind*.83-1.28*t-(regent==='final'?10+3*m.moving+1.8*m.tail:0),k=(l+a)*.5;");
 one('h=min(-5,y+(monk?34:fray?22:26)+1.85*t+drift+(m.female?2:0))', "h=regent==='final'?min(-1,-3+1.2*m.tail):min(-5,y+(monk?34:fray?22:26)+1.85*t+drift+(m.female?2:0))");
 before("  if(m.work>.5){\n   line(ink,x,y,ex,ey,3);",`
  if(m.work>.5&&!k){
    if(act399==='drink'||act399==='tonic'){
       const liquid=act399==='tonic'?verdigris397b:wine;
       const u=x+1,v=y-3;
       oval(ink,u+1,v,5,4);oval(liquid[2],u+1,v,4,3);
       poly(ink,u-4,v-6,u-1,v-6,u+3,v-2,u-1,v);
       line(liquid[3],u-3,v-5,u,v-2,2);
       trace(vell397b[3],u-2,v,u-1,v+2,u+2,v+2);
       line(gilt[3],u-5,v-5,u-2,v-7);box(glint,u,v-2,2);
       return
    }
    if(act399==='loot'){
       oval(ink,x+1,y-2,5,5);oval(gilt[2],x+1,y-2,4,4);oval(gilt[3],x,y-3,3,3);
       line(gilt[1],x+1,y-4,x+1,y-1);box(glint,x-2,y-5,2);return
    }
    if(act399==='eat'){
       oval(ink,x,y-2,5,4);oval(umber[2],x,y-2,4,3);line(umber[4],x-3,y-3,x+1,y-4);return
    }
  }
`);
 after('c.result = res; c.resT = realNow; c.p = p;', ' c.power399=pw;');
 after("c.result = 'skip'; c.resT = realNow;",' c.power399=0;');
 one("const label = L({ crit: 'Krytyk!', ok: 'Draśnięcie', miss: 'Pudło', skip: 'Odpuszczone' }, { crit: 'Crit!', ok: 'Graze', miss: 'Miss', skip: 'Skipped' })[c.result];",`
    const outcome399=L({crit:'Krytyk!',ok:'Draśnięcie',miss:'Pudło',skip:'Odpuszczone'},{crit:'Crit!',ok:'Graze',miss:'Miss',skip:'Skipped'})[c.result];
    const factor399=String(Math.round((c.power399??(c.result==='crit'?mods.critPw:c.result==='ok'?mods.okPw:0))*100)/100).replace('.',L(',','.'));
    const label=outcome399&&({crit:'◆',ok:'◇',miss:'✕',skip:'»'}[c.result]+' ×'+factor399+'  '+outcome399);`);
 return pre+html
};
