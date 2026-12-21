  // Workers on their rounds are separate from the named residents of a hall.
  // Run on the office clock, with no simulation, save writes or extra frame loop.
  function ydOfficeRoam(world,plan,owned,halls=null) {
    for(const n of world.querySelectorAll('.of-roam'))n.remove();
    const kinds=ydExhibitionRooms('den').flatMap(h=>h.items).filter(k=>owned.has(k));
    const still=reduceMotion||UI.calmTitle;
    const rooms=new Map(),route=[],seen=new Set();
    for(const [id,[x,y]] of Object.entries(plan.layout)){
      const [wing,index]=id.split('-');
      const hall=ydOfficeHalls(wing)[Number(index)||0];
      const stop=hall?.theme==='beast'?330:hall?.items.length===4?263:hall?.items.length===5?257:290;
      rooms.set(id,{x,y,wing,site:halls&&hall&&!halls.includes(hall.theme),stop,theme:hall?.theme,n:hall?.items.length,edges:[]});
    }
    for(const road of plan.paths){
      const a=rooms.get(road.from),b=rooms.get(road.id);
      if(!a||!b)continue;
      a.edges.push({road,a,b,reverse:false});
      b.edges.push({road,a:b,b:a,reverse:true});
    }
    // A round trip through every branch, including single-door rooms. Rebuild
    // from the actual door network on resize, keeping the workers' clock.
    function tour(room) {
      seen.add(room);
      for(const edge of room.edges){
        if(seen.has(edge.b))continue;
        route.push(edge);tour(edge.b);
        route.push({...edge,a:edge.b,b:edge.a,reverse:!edge.reverse});
      }
    }
    if(rooms.has('study'))tour(rooms.get('study'));
    if(!kinds.length||!route.length)return ()=>{};
    const {abs,round,cos,sin,PI}=Math;
    const clamp=n=>Math.min(1,Math.max(0,n));
    // Walk between display plinths. Each path stops on the carpet rather than
    // on an exhibit. Companions file through the door, then sit face to face.
    function inside(room,door,seat) {
      const {x,y,n,stop}=room,s=door[0]<x+320?-1:1,front=door[1]>y+291;
      let lane;
      if(n===3)lane=front?[82,372]:[109,277];
      else if(n===4)lane=front?[74,335]:[74,246];
      else lane=front?[105,321]:[110,258];
      return [[x+320+seat*27,y+stop],[x+320+s*lane[0],y+lane[1]]];
    }
    function journey({road,a,b,reverse},seat) {
      const at=q=>road.at(reverse?road.length-q:q);
      const start=at(0),end=at(road.length);
      const p=inside(a,start,seat);
      const first=p.length;
      for(let j=0;j<road.length;j++)p.push(at(j));
      p.push(end);
      const last=p.length-1;
      p.push(...inside(b,end,seat).reverse());
      const distances=[0];
      for(let i=1;i<p.length;i++){
        distances.push(distances[i-1]+Math.hypot(p[i][0]-p[i-1][0],2*(p[i][1]-p[i-1][1])));
      }
      const lead=seat&&Math.sign(start[0]-a.x-320)!==seat;
      const follow=seat&&Math.sign(end[0]-b.x-320)===seat;
      const out=lead?.83:0,back=follow?0:.83;
      const entry=start[1]<a.y+291,exit=end[1]<b.y+291;
      return function(step){
        const u=(step-out)/(7.3-out-back);
        if(u<=0||u>=1){
          const room=u<=0?a:b;
          return {x:room.x+320+seat*27,y:room.y+room.stop,room};
        }
        // Short ease at either end. Maintain speed through intermediate tiles.
        const m=.12;
        const f=(u<m?u*u/(2*m):u>1-m?1-m-(1-u)*(1-u)/(2*m):u-m/2)/(1-m);
        const d=distances[last+2]*f;
        let i=1;
        while(i<p.length-1&&distances[i]<d)i++;
        const [x,y]=p[i-1],dx=p[i][0]-x,dy=p[i][1]-y;
        const k=(d-distances[i-1])/(distances[i]-distances[i-1]||1);
        // The tall back arch hides walkers shortly before they emerge. The
        // cutaway gates are open and only shade their feet as they pass.
        const over=Math.max(entry?d-distances[first]:-999,exit?distances[last]-d:-999);
        const gap=over<=26?clamp((20-over)/30):clamp((over-91)/62);
        return {x:x+dx*k,y:y+dy*k,face:dx<0?-1:1,alpha:gap,
          bridge:i>first&&i<=last,run:!!seat&&lead&&u>.16&&u<.52};
      };
    }
    const routes=new Map();
    const crew=[];
    // Stagger arrivals by half a visit to keep workers returning from
    // adjacent cul-de-sacs from piling up over each other on the carpet.
    const teams=Math.min(6,Math.ceil(route.length/5.6));
    for(let i=0;i<teams;i++){
      const pair=i%3!==1;
      for(const seat of pair?[-1,1]:[0]){
        if(!routes.has(seat))routes.set(seat,route.map(edge=>journey(edge,seat)));
        const canvas=el('canvas','of-roam');
        canvas.width=128;canvas.height=120;canvas.setAttribute('aria-hidden','true');
        canvas.style.cssText='position:absolute;left:0;top:0;width:128px;height:120px;pointer-events:none;transition:none;display:none';
        world.append(canvas);
        const id=kinds[(crew.length+Math.max(0,kinds.length-10))%kinds.length];
        const size=['ogre','warlord','demon'].includes(id)?66:['bats','rats','spider','goblin'].includes(id)?46:55;
        crew.push({canvas,id,size,seat,seed:crew.length+43,legs:routes.get(seat),ctx:canvas.getContext('2d'),
          shift:i*Math.floor(2*route.length/teams)/2,shown:false,stamp:-1});
      }
    }
    // All vignettes are pantomime, so they also work at reduced map scale.
    function pause(room,seat,phase) {
      const takesTurn=seat===0||(phase<.5)===(seat<0);
      if(room.site)return takesTurn?'repair':'walk';
      if(room.wing==='club'){
        if(room.theme==='kitchen'||room.theme==='tavern')return takesTurn?'eat':'talk';
        if(room.theme==='sports')return takesTurn?'attack':'cheer';
        if(room.theme==='games')return takesTurn?'cheer':'talk';
        return phase<.6?'rest':'sleep';
      }
      if(room.wing==='den'){
        if(room.theme==='beast')return phase>.26&&phase<.84?'sleep':'sit';
        if(room.theme==='undead')return takesTurn?'talk':'sit';
        if(room.theme==='demons')return takesTurn?'cheer':'eat';
        return phase<.18||phase>.85?'sit':takesTurn?'eat':'talk';
      }
      if(room.wing==='gallery')return takesTurn?'repair':'sit';
      if(room.wing==='archive')return takesTurn?'talk':'rest';
      if(room.wing==='vault')return phase>.63?'cheer':takesTurn?'equip':'sit';
      return phase<.28?'sit':phase>.78?'cheer':takesTurn?'talk':'sit';
    }
    function act(worker,p,t,phase,detail) {
      const {id,ctx:g,seat,seed,size}=worker;
      const pose=p.room?pause(p.room,seat,phase):p.run?'run':'walk';
      const face=p.face||-seat||(seed%2?-1:1);
      const h=p.bridge?round(size*.9):size;
      const x=64,y=101;
      g.clearRect(0,0,128,120);
      g.fillStyle='#0808119d';g.beginPath();g.ellipse(x,y+1,h*.36,h*.105,0,0,7);g.fill();
      const light={dx:1.55,dy:.35,strength:p.bridge?.69:.8,shade:.52};
      ydActor(g,id,x,y,h,face,{pose,seed,t,light,ground:detail?{y,pitch:.5,range:42}:null});
      if(!detail||!p.room)return;
      const mark=(a,b,w,v,k)=>{g.fillStyle=k;g.fillRect(round(a),round(b),w,v)};
      const head=y-h-6;
      if(pose==='sleep'){
        const f=(t*.85)%1,a=x+5+9*f,b=head+17-17*f;
        mark(a,b,6,2,'#d7cba8');mark(a+2,b+2,2,2,'#d7cba8');mark(a,b+4,6,2,'#d7cba8');
      }else if(pose==='talk'){
        // A little three-dot speech balloon. The listener takes the next line.
        const a=x-11,b=head-6+sin(t*4);
        mark(a-1,b-1,24,12,'#100d17');mark(a,b,22,10,'#eee0bc');
        mark(x-2,b+10,4,2,'#eee0bc');
        for(let i=0;i<3;i++)mark(a+4+6*i,b+4-2*Math.max(0,cos(t*8-i*1.6)),3,3,'#332331');
      }else if(pose==='eat'){
        for(let i=0;i<3;i++){
          const f=(t*1.8+i/3)%1;
          mark(x+face*(8+10*f),y-h*.54+f*f*19,2,2,i===1?'#cc7938':'#eeba65');
        }
      }else if(pose==='cheer'){
        for(let j=-1;j<2;j++)mark(x+10*j,head-4+abs(j)*4+2*sin(t*9),2,5,'#f8ce81');
      }
      if(seat>0)return;
      const a=x-seat*27;
      if(p.room.wing==='vault'){
        const arc=clamp((phase-.16)*2);
        const b=y-12-29*sin(PI*arc);
        mark(a-4,b,9,5,'#894321');mark(a-3,b-1,7,4,'#efaa45');mark(a-2,b-1,3,2,'#ffe9a4');
      }else if(p.room.wing==='archive'){
        mark(a-11,y-6,23,7,'#835939');mark(a-10,y-7,21,6,'#edc586');
        mark(a-9,y-9,3,9,'#feebad');mark(a+3,y-6,4,4,'#9b3930');
      }
    }
    return function(t,camera,w,h) {
      if(!camera||!w||!h)return;
      if(still)t=0;
      const detail=camera.k>.29;
      const stamp=Math.floor(t*(detail?14:7));
      const pad=96*camera.k;
      for(const member of crew){
        const tick=t/11.9+member.shift,idx=Math.floor(tick)%route.length;
        const elapsed=(tick%1)*11.9,phase=clamp(elapsed/4.6);
        const p=member.legs[idx](elapsed-4.6);
        const sx=p.x*camera.k+camera.x,sy=p.y*camera.k+camera.y;
        const style=member.canvas.style;
        if(sx< -pad||sy< -pad||sx>w+pad||sy>h+pad||p.alpha===0){
          if(member.shown){style.display='none';member.shown=false}
          continue;
        }
        if(member.shown&&member.stamp===stamp&&member.detail===detail)continue;
        member.stamp=stamp;member.detail=detail;
        if(!member.shown){style.display='block';member.shown=true}
        style.transform='translate('+round(p.x-64)+'px,'+round(p.y-101)+'px)';
        style.opacity=String(p.alpha??1);
        act(member,p,t,phase,detail);
      }
    };
  }
