  // Two hosts keep the room's serial. The third spot is occupied by a
  // traveller, drawn in world space even while talking to a seated host.
  const ydHosts381={kitchen:[13,16],tavern:[17,21],games:[13,18],lounge:[20,13],sports:[16,18]};
  function ydBreakWeight381(p,theme){
    const interests={
      kitchen:['caring','greedy','meal'],tavern:['loyal','dramatic','friend','story'],
      games:['curious','careful','secret','treasure'],sports:['hothead','brave','proud','glory','praise'],
      lounge:['lazy','sentimental','coward','peace','home','safety']
    }[theme];
    if(!interests)return 1;
    return 1+(interests.includes(ydOfficeNature38(p))?5:0)+(interests.includes(ydOfficeMotive38(p))?3:0);
  }
  function ydOfficeTeam381(kinds,records){
    // An unfinished exchange belongs to these two hosts. Keep their species
    // across a new canvas and a restart, without granting a locked project.
    const residents={},reserved=new Set();
    for(const theme of Object.keys(ydHosts381)){
      const r=records?.[theme],pair=r?.hosts382;
      if(!(r?.cast?.length||r?.recall382)||!Array.isArray(pair)||pair.length!==2||
         !pair.every(k=>kinds.includes(k))||pair[0]===pair[1]&&kinds.length>1)continue;
      residents[theme]=pair.slice();
      for(const k of pair)reserved.add(k);
    }
    // Draw without replacement within a bag. In particular a tiny collection
    // can't lose its second species to the old fixed courier priority list.
    const bag=()=>{
      let left=kinds.filter(k=>!reserved.has(k));
      return (avoid=[])=>{
        if(!left.length)left=kinds.slice();
        const choices=left.filter(k=>!avoid.includes(k));
        const id=pick(choices.length?choices:left);
        left.splice(left.indexOf(id),1);
        return id;
      };
    };
    const next=bag(),walkers=Array.from({length:10},()=>next());
    // Visiting workers are visual only. They are never added to owned, the
    // barracks or the shop, and cannot be recruited into a defence.
    if(kinds.length===1&&kinds[0]==='goblin'){walkers[1]='skeleton';walkers[7]='ogre'}
    const seat=next;
    for(const theme of Object.keys(ydHosts381)){
      if(residents[theme])continue;
      const a=seat(),b=seat([a]);
      residents[theme]=[a,b===a&&kinds.length>1?pick(kinds.filter(k=>k!==a)):b];
    }
    return {walkers,residents};
  }
  // Workers on their rounds are separate from the named residents of a hall.
  // Run on the office clock, with no simulation, save writes or extra frame loop.
  function ydOfficeRoam(world,plan,owned,halls=null,wings=null,previousTeam=null,book=null) {
    const kinds=ydExhibitionRooms('den').flatMap(h=>h.items).filter(k=>owned.has(k));
    const rooms=new Map(),route=[],seen=new Set();
    for(const [id,[x,y]] of Object.entries(plan.layout)){
      const [wing,index]=id.split('-');
      const hall=ydOfficeHalls(wing)[Number(index)||0];
      const stop=hall?.theme==='beast'?330:hall?.items.length===4?263:hall?.items.length===5?257:290;
      rooms.set(id,{id,foot:plan.floors[id],doors:plan.doors[id].map(d=>[d.x,d.y]),x,y,scale:plan.scales[id],wing,site:halls&&hall&&!halls.includes(hall.theme),stop,theme:hall?.theme,n:hall?.items.length,edges:[]});
    }
    for(const road of plan.paths){
      const a=rooms.get(road.from),b=rooms.get(road.id);
      if(!a||!b)continue;
      a.edges.push({road,a,b,reverse:false});
      b.edges.push({road,a:b,b:a,reverse:true});
    }
    // Visit each bridge in both directions. The kitchen shortcuts form loops,
    // so marking just the rooms would skip some of the new doors.
    function tour(room) {
      for(const edge of room.edges){
        if(seen.has(edge.road))continue;
        seen.add(edge.road);
        route.push(edge);tour(edge.b);
        route.push({...edge,a:edge.b,b:edge.a,reverse:!edge.reverse});
      }
    }
    if(rooms.has('study'))tour(rooms.get('study'));
    if(!kinds.length||!route.length)return ()=>{};
    const team=previousTeam||ydOfficeTeam381(kinds,book?.rooms);
    const {abs,round,cos,sin,PI}=Math;
    const clamp=n=>Math.min(1,Math.max(0,n));
    function inside(room,door,member) {
      const {x,y,stop,scale,doors}=room,{seat,duty,seed,id}=member;
      const key=seed-43,wide=ydWide38(id);
      const local=[320+(door[0]-x-320)/scale,291+(door[1]-y-291)/scale];
      // Snap to the actual portal centre before testing against the mesh.
      const gate=doors.find(d=>Math.hypot(d[0]-local[0],d[1]-local[1])<.01)||local;
      const {theme,site}=room;
      const target=!site&&duty&&room.wing==='club'?
        {kitchen:355,tavern:368,games:363,sports:344,lounge:373}[theme]:stop;
      // The place belongs to one worker for the whole shift. A second
      // courier, even coming in through a different door, gets another.
      const seats=room.large??=ydWalk38(room,true);
      const routes=wide?seats:(room.small??=ydWalk38(room));
      const chair=member.key&&!site&&room.wing==='club'?
        {kitchen:[218,342],tavern:[203,330],games:[320,208],sports:[320,215],lounge:[413,333]}[theme]:null;
      const point=seats.seat(key,chair||[320+seat*27/scale,target],doors);
      const path=point&&routes.from(gate)(point);
      return (path||[gate]).map(([u,v])=>[x+320+(u-320)*scale,y+291+(v-291)*scale]);
    }
    function journey({road,a,b,reverse},member) {
      const {seat}=member;
      const at=q=>road.at(reverse?road.length-q:q);
      const start=at(0),end=at(road.length);
      const p=inside(a,start,member);
      const first=p.length;
      for(let j=0;j<road.length;j++)p.push(at(j));
      p.push(end);
      const last=p.length-1;
      p.push(...inside(b,end,member).reverse());
      const distances=[0];
      for(let i=1;i<p.length;i++){
        distances.push(distances[i-1]+Math.hypot(p[i][0]-p[i-1][0],2*(p[i][1]-p[i-1][1])));
      }
      const lead=seat&&Math.sign(start[0]-a.x-320)!==seat;
      const follow=seat&&Math.sign(end[0]-b.x-320)===seat;
      const out=lead?.83:0,wait=follow?0:.83;
      // Same anchors, profiles and door angles as the room renderer.
      const gate=(room,[x,y])=>({room,x,y,scale:room.scale,front:y>room.y+291,side:x<room.x+320?-1:1});
      const entry=gate(a,start),exit=gate(b,end);
      return function(step){
        const u=(step-out)/(7.3-out-wait);
        if(u<=0||u>=1){
          const room=u<=0?a:b;
          const [x,y]=p[u<=0?0:p.length-1];
          return {x,y,room,inside:room};
        }
        // Short ease at either end. Maintain speed through intermediate tiles.
        const m=.12;
        const f=(u<m?u*u/(2*m):u>1-m?1-m-(1-u)*(1-u)/(2*m):u-m/2)/(1-m);
        const d=distances[p.length-1]*f;
        let i=1;
        while(i<p.length-1&&distances[i]<d)i++;
        const [x,y]=p[i-1],dx=p[i][0]-x,dy=p[i][1]-y;
        const k=(d-distances[i-1])/(distances[i]-distances[i-1]||1);
        // The large study has short bridges. Its rear wall can still hide a
        // worker beyond the midpoint, before the next room's jamb takes over.
        const from=(d-distances[first])/entry.scale,to=(distances[last]-d)/exit.scale;
        const near=entry.front?entry:exit,far=entry.front?exit:entry;
        const front=entry.front?from:to,back=entry.front?to:from;
        return {x:x+dx*k,y:y+dy*k,face:dx<0?-1:1,inside:i<=first?a:i>last?b:null,
          jamb:front>-95&&front<88?near:null,wall:back>=-15&&back<190?far:null,back,
          bridge:i>first&&i<=last,run:!!seat&&lead&&u>.16&&u<.52};
      };
    }
    // The cooks feed the barracks. Another team serves the leisure rooms.
    // Walk only the branches that lead to a completed station on this shift.
    // Carry supplies through construction sites without serving them there.
    const supplies={kitchen:'stew',tavern:'ale',games:'die',sports:'ball',lounge:'book'};
    function rounds(hubId,stations){
      const hub=rooms.get(hubId),visited=new Set(),loop=[];
      const pickup=r=>!r.site&&stations.includes(r.theme);
      function visit(room){
        visited.add(room);
        let needed=pickup(room);
        for(const e of room.edges){
          if(e.b.wing!=='club'||visited.has(e.b))continue;
          loop.push({...e});
          if(!visit(e.b)){loop.pop();continue}
          loop.push({...e,a:e.b,b:e.a,reverse:!e.reverse});
          needed=true;
        }
        return needed;
      }
      if(!hub||hub.site||!visit(hub))return null;
      let item=null;
      for(const e of loop){
        if(!e.a.site){
          e.delivery=item;
          item=pickup(e.a)?supplies[e.a.theme]:null;
        }
        e.cargo=item;
      }
      loop[0].delivery=item;
      // Begin the first shift at the kitchen door, on the way to the goblins.
      if(hubId==='den')loop.unshift(loop.pop());
      return loop;
    }

    const crew=[];
    // Keep pairs on opposite grid parities, with solos half a step out of
    // phase. Evenly spaced patrols otherwise sit on the very same seats.
    const teams=Math.min(6,Math.ceil(route.length/5.6));
    const patrol=Array.from({length:teams},(_,i)=>i*route.length/teams-[0,1.5,-1][i%3]);
    for(let i=0;i<teams;i++){
      const pair=i%3!==1;
      const jobs=i===3?rounds('den',['kitchen','tavern']):
        i===5?rounds('gallery',['games','sports','lounge']):null;
      const duty=jobs;
      for(const seat of pair?[-1,1]:[0]){
        const id=team.walkers[crew.length];
        const size=ydOfficeHeight38();
        const member={id,size,seat,team:i,seed:crew.length+43,duty,shift:duty?(i===3?0:.32):patrol[i]};
        // Defer route construction to first use, then reuse the whole leg.
        const legs=duty||route;
        member.legs=legs.map((edge,j)=>step=>{
          const move=journey(edge,member);
          member.legs[j]=move;
          return move(step);
        });
        crew.push(member);
      }
    }
    // One visitor per stop, including a relief worker in the barracks.
    // Between two stops, follow the real doors (including intermediate
    // rooms). Both a coarse overview and a close-up query the same clock.
    const clubs=[...rooms.values()].filter(r=>r.wing==='club'&&!r.site);
    const stops=[rooms.get('den'),...clubs].filter(Boolean);
    const visitors=[];
    function passage(start,end){
      const queue=[[start,[]]],reached=new Set([start]);
      for(const [room,path] of queue)for(const edge of room.edges){
        if(reached.has(edge.b))continue;
        const next=path.concat(edge);
        if(edge.b===end)return next;
        reached.add(edge.b);queue.push([edge.b,next]);
      }
      throw Error('Disconnected office: '+end.id);
    }
    if(clubs.length){
      const sections=stops.map((r,i)=>passage(r,stops[(i+1)%stops.length]));
      const count=stops.length;
      const duration=36+Math.max(...sections.map(s=>s.length))*7.3;
      if(!team.breaks){
        const pool=Array.from({length:count},(_,i)=>({key:'break'+i,person:ydStaff38({},'break'+i,i,0)}));
        // Reserve the first break by personality. Subsequent stops give
        // everyone a turn, with more time to linger in a favourite room.
        const assigned=[];
        // A developed office can fill all jobs without repeating a species.
        const busy=new Set([...team.walkers,...Object.values(team.residents).flat()]);
        let bag=kinds.filter(k=>!busy.has(k));
        if(bag.length<count)bag=[];
        for(let i=1;i<=count;i++){
          const r=stops[i%count],hosts=team.residents[r.theme]||[];
          const m=ydPick38(pool,w=>ydBreakWeight381(w.person,r.theme));
          pool.splice(pool.indexOf(m),1);
          if(!bag.length)bag=kinds.slice();
          const avoid=assigned[i-1]?.id;
          const options=bag.filter(k=>k!==avoid);
          const distinct=options.filter(k=>!hosts.includes(k));
          m.id=pick(distinct.length?distinct:options.length?options:bag);
          bag.splice(bag.indexOf(m.id),1);
          assigned[i%count]=m;
        }
        team.breaks=assigned;
      }
      for(const [slot,data] of team.breaks.entries()){
        const member={...data,seat:0,team:-1,seed:53+slot,size:ydOfficeHeight38(),slot};
        const legs=sections.map(path=>path.map(edge=>null));
        let shift,wait;
        member.at=t=>{
          const tick=Math.floor(t/duration),i=((tick+slot)%count+count)%count;
          const r=stops[i],path=sections[i],seconds=t-tick*duration;
          // Eating or talking can change a visitor's mood. Never shorten
          // an ongoing break or jump along the corridor mid-journey.
          if(shift!==tick){
            shift=tick;
            wait=duration-path.length*7.3-4+Math.min(4,ydBreakWeight381(member.person,r.theme)-1);
          }
          const progress=Math.max(0,(seconds-wait)/(duration-wait))*path.length;
          const j=Math.min(path.length-1,Math.floor(progress));
          const move=legs[i][j]??=journey(path[j],member);
          const p=move(7.3*(progress-j));
          if(seconds<wait&&r.wing==='club'){
            p.visiting=true;p.stay=wait-seconds;p.since=t-seconds;
          }
          return p;
        };
        visitors.push(member);
      }
      for(const r of clubs){
        const clock=wings?.[r.id]?.clock;
        if(!clock)continue;
        clock.hosts381=team.residents[r.theme];
        clock.break381=wings[r.id].break381=t=>{
          const tick=Math.floor(t/duration);
          const m=visitors[((stops.indexOf(r)-tick)%count+count)%count];
          const p=m.at(t);
          if(!p.visiting)return null;
          return {m,p};
        };
      }
    }
    // Errands stay legible in silhouette on the distant map.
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
    // The pair have staggered strides but share the same pickup, handoff and
    // reaction beats. Reconstruct them from the current leg, not the last
    // rendered frame. Looking away cannot lose or duplicate a delivery.
    function routine(member,p,phase,index){
      const {duty,seat}=member,lead=seat<0;
      const edge=duty[index],arrived=p.room===edge.b;
      const station=arrived?duty[(index+1)%duty.length]:edge;
      const u=arrived?0:phase;
      const item=station.cargo;
      if(!p.room||p.room.site){
        return {pose:p.room?'idle':p.run&&!lead?'run':'walk',item:lead?item:null,travel:!p.room};
      }
      const delivery=station.delivery;
      if(delivery&&u<.79){
        const pass=clamp((u-.1)/.32),shared=pass*pass*(3-2*pass);
        const food=delivery==='stew'||delivery==='ale',study=delivery==='book';
        const mine=lead===(shared<.5);
        let pose;
        if(u<.1)pose=lead?'idle':'talk';
        else if(u<.42)pose=lead?'work':'cheer';
        else if(u<.67){
          pose=food?(lead?'talk':'eat'):study?(lead?'sleep':'talk'):
            delivery==='ball'?(lead?'cheer':'attack'):(lead?'hurt':'cheer');
        }else pose=study?'sleep':lead?'rest':'sit';
        return {pose,item:mine&&u<.67?delivery:null,shared};
      }
      const eat=item==='stew'||item==='ale';
      if(u<.45)return {pose:eat?(lead?'work':'eat'):item==='ball'?'run':lead?'talk':'sit'};
      if(u<.79)return {pose:lead?'work':item==='book'?'sleep':'cheer'};
      return {pose:item?(lead?'work':'talk'):'idle',item:lead?item:null,lift:clamp((u-.79)/.17)};
    }
    function parcel(g,task,seat,face,t,h,detail){
      const {item,shared,travel,lift=1}=task;
      const arm=travel?face*16:seat<0?17:-17;
      const handoff=shared!==undefined;
      const air=handoff?sin(PI*shared):0;
      const throwHigh=item==='ball'||item==='die';
      const x=round(64+(handoff?-seat*27+(shared-.5)*20:arm));
      const y=round(101-(handoff?18:h*.39)*lift-(throwHigh?29:7)*air+(travel?sin(t*12)*1.5:0));
      const r=(a,b,w,v,k)=>{g.fillStyle=k;g.fillRect(x+a,y+b,w,v)};
      const dark='#1b1221',gold='#ecb15c',ivory='#ffedbd';
      if(!throwHigh||air<.2){
        // A brass cuff and palm under the tray connect it to the sprite.
        const side=seat<0?1:-1,d=travel?face:side;
        r(d>0?-10:3,2,8,5,dark);r(d>0?-10:7,2,3,5,gold);
        r(d>0?-7:3,2,5,4,'#a88056');
      }
      if(item==='stew'){
        r(-10,-5,20,6,dark);r(-7,1,14,4,dark);r(-5,5,10,2,dark);
        r(-9,-4,18,4,'#a46743');r(-6,0,12,4,'#6c3641');
        r(-8,-5,16,3,'#9bb553');r(-4,-6,4,3,'#f08948');r(4,-5,3,2,ivory);
        r(-8,-1,16,1,gold);r(-3,4,6,1,gold);
        if(detail)for(let j=0;j<3;j++){
          const q=(t*.9+j/3)%1;
          r(round(4*sin(j+q*6)),-7-round(12*q),2,3,'#f6edd09f');
        }
      }else if(item==='ale'){
        r(4,-6,6,9,dark);r(5,-5,4,6,gold);r(5,-4,3,4,dark);
        r(-7,-8,14,15,dark);r(-5,-6,10,11,'#aa582f');r(-3,-6,2,11,'#d7842c');
        r(-6,3,12,2,gold);r(-7,-9,14,4,ivory);r(-4,-11,6,3,ivory);r(1,-6,3,4,ivory);
      }else if(item==='book'){
        r(-9,-7,18,15,dark);r(-8,-6,16,12,'#8d3054');
        r(-8,-5,16,2,gold);r(-8,3,16,2,gold);r(-6,-3,2,6,'#cb764e');r(1,-1,3,3,ivory);
      }else if(item==='ball'){
        g.save();g.translate(x,y);g.rotate(air*PI*2);
        for(const [ink,radius] of [[dark,10],[gold,9],['#993e42',7]]){
          g.fillStyle=ink;g.beginPath();g.arc(0,0,radius,0,PI*2);g.fill();
        }
        g.fillStyle=ivory;g.fillRect(-1,-8,2,16);g.fillRect(-7,-1,14,2);g.restore();
      }else if(item==='die'){
        r(-8,-8,16,16,dark);r(-7,-7,14,14,'#b17f53');r(-7,-7,13,12,ivory);
        for(const d of [-1,0,1])r(-2+d*4,-2+d*4,3,3,dark);
      }
    }
    function act(g,worker,p,t,phase,detail,idx) {
      const {id,seat,seed,size}=worker;
      const task=worker.duty?routine(worker,p,phase,idx):null;
      const pose=p.pose||task?.pose||(p.room?pause(p.room,seat,phase):p.run?'run':'walk');
      const face=p.face||-seat||(seed%2?-1:1);
      const h=size;
      const x=64,y=101;

      g.fillStyle='#0808119d';g.beginPath();g.ellipse(x,y+1,h*.36,h*.105,0,0,7);g.fill();
      const light={dx:1.55,dy:.35,strength:p.bridge?.69:.8,shade:.52};
      ydActor(g,id,x,y,h,face,{pose,seed,t,light,ground:detail?{y,pitch:.5,range:42}:null});
      if(task?.item)parcel(g,task,seat,face,t,h,detail);
      if(!detail||!p.room)return;
      const mark=(a,b,w,v,k)=>{g.fillStyle=k;g.fillRect(round(a),round(b),w,v)};
      const head=y-h-6;
      if(pose==='sleep'){
        const f=(t*.85)%1,a=x+5+9*f,b=head+17-17*f;
        mark(a,b,6,2,'#d7cba8');mark(a+2,b+2,2,2,'#d7cba8');mark(a,b+4,6,2,'#d7cba8');
      }else if(pose==='talk'&&!p.words){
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
      if(seat>0||task)return;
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
    // Draw walking sprites directly on the same grid as the architecture.
    // Only at a gate do we need an isolated alpha mask. Both scratch buffers
    // are reused and cover exactly the actor bounds at the current pixel scale.
    let cutout,mask;
    function scratch(g,w,h){
      if(!g)g=el('canvas').getContext('2d');
      if(g.canvas.width!==w||g.canvas.height!==h){g.canvas.width=w;g.canvas.height=h}
      else {g.resetTransform();g.clearRect(0,0,w,h)}
      g.imageSmoothingEnabled=false;
      return g;
    }
    function occlude(g,m,p,alpha){
      mask=scratch(mask,g.canvas.width,g.canvas.height);
      mask.save();
      mask.setTransform(g.getTransform());
      mask.translate(m.x-p.x+64,m.y-p.y+101);mask.scale(m.scale,m.scale);
      mask.translate(-104,-148);
      ydOfficeDoor(m.front,m.side,m.front?'near':'mask',mask);
      mask.restore();
      g.save();g.resetTransform();g.globalCompositeOperation='destination-out';g.globalAlpha=alpha;
      g.drawImage(mask.canvas,0,0);g.restore();
    }
    function paint(target,worker,p,t,phase,detail,idx){
      target.save();target.translate(p.x-64,p.y-101);
      try{
        const room=p.inside,node=wings?.[room?.id],art=node?.detail?.art||node?.art;
        const x=room?320+(p.x-room.x-320)/room.scale:0,y=room?291+(p.y-room.y-291)/room.scale:0;
        const covered=art?.inFront(x,y,room.scale);
        if(!p.wall&&!p.jamb&&!covered){act(target,worker,p,t,phase,detail,idx);return}
        const m=target.getTransform(),left=Math.floor(m.e-16*m.a),top=Math.floor(m.f-24*m.d);
        cutout=scratch(cutout,Math.ceil(160*m.a)+1,Math.ceil(152*m.d)+1);
        cutout.setTransform(m.a,0,0,m.d,m.e-left,m.f-top);
        act(cutout,worker,p,t,phase,detail,idx);
        if(covered){
          cutout.save();
          cutout.translate(64,101);cutout.scale(room.scale,room.scale);cutout.translate(-x,-y);
          cutout.globalCompositeOperation='destination-out';
          art.shield(cutout,x,y,room.scale);
          cutout.restore();
        }
        if(p.wall)occlude(cutout,p.wall,p,clamp((p.back+15)/20));
        if(p.jamb)occlude(cutout,p.jamb,p,1);
        target.resetTransform();target.drawImage(cutout.canvas,left,top);
      }finally{target.restore()}
    }
    const draw=function(t,camera,w,h,objects) {
      draw.chat=[];
      if(!camera||!w||!h)return;
      if(reduceMotion||UI.calmTitle)t=1;
      const detail=camera.k>.29;
      const pad=96*camera.k;
      for(const member of visitors){
        const p=member.at(t);
        const sx=p.x*camera.k+camera.x,sy=p.y*camera.k+camera.y;
        if(sx< -pad||sy< -pad||sx>w+pad||sy>h+pad)continue;
        const room=p.inside||p.wall?.room;
        if(p.visiting){
          const talk=wings?.[room.id]?.clock?.talk;
          const speaking=talk?.actor===member.key;
          p.words=speaking;
          p.pose=speaking?talk.pose:talk?.other===member.key?'idle':
            ({kitchen:'eat',lounge:'sit',sports:'cheer',games:'sit',tavern:'eat'})[room.theme];
          p.face=p.x<room.x+320?1:-1;
          if(speaking)draw.chat.unshift({visiting:true,id:room.id,x:sx,y:sy-camera.k*member.size,
            large:camera.k*room.scale>.61,line:talk.line});
        }
        const depth=room?Math.max(p.y,room.y+291.01+(p.y-room.y)*.00001):p.y;
        objects.push([depth,g=>paint(g,member,p,t,0,detail,0)]);
      }
      for(const member of crew){
        const pauseFor=member.duty?6.7:4.6,period=pauseFor+7.3;
        const tick=t/period+member.shift,idx=(Math.floor(tick)%member.legs.length+member.legs.length)%member.legs.length;
        const elapsed=(tick%1)*period,phase=clamp(elapsed/pauseFor);
        const p=member.legs[idx](elapsed-pauseFor);
        const sx=p.x*camera.k+camera.x,sy=p.y*camera.k+camera.y;
        if(sx< -pad||sy< -pad||sx>w+pad||sy>h+pad)continue;
        // A room is one static batch. Keep walkers ahead of its floor up to
        // the arch, then let the corridor rail and light posts occlude them.
        const room=p.inside||p.wall?.room;
        if(p.room&&member.seat){
          const words=ydErrands38[room.site?'site':room.theme||'study'];
          if(words&&camera.k*room.scale>.30){
            p.words=true;
            // Freeze the topic at arrival, including if dawn falls mid-stop.
            // Both members share a lap number even on staggered strides.
            const stop=Math.floor(tick),lap=Math.floor(stop/member.legs.length);
            const speak=phase<.5?0:1,variation=((lap+member.team+idx)%3+3)%3;
            if((member.seat===-1)===(speak===0))draw.chat.push({id:room.id,x:sx,y:sy-camera.k*member.size,
              large:camera.k*room.scale>.61,line:words[variation*4+speak+L(0,2)]});
          }
        }
        const depth=room?Math.max(p.y,room.y+291.01+(p.y-room.y)*.00001):p.y;
        objects.push([depth,g=>paint(g,member,p,t,phase,detail,idx)]);
      }
    };
    draw.rounds={rooms,crew,visitors,team};
    return draw;
  }
