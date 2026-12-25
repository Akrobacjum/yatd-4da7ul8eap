  // Geometry is shared by the artist and the pathfinder. Coordinates are local
  // to a 640-pixel room. A box is a diamond in screen space, a rectangle on
  // the two floor axes. The point at its centre is also its painter's key.
  const ydBunks38={
    watch:[[190,287],[452,287],[320,232],[320,352]],
    green:[[252,233],[388,233],[173,282],[467,282],[244,361],[396,361],[320,294]],
    beast:[[320,228],[196,276],[444,276],[250,345],[390,345]],
    undead:[[249,230],[391,230],[170,284],[470,284],[320,292],[238,361],[402,361]],
    demons:[[320,221],[188,295],[452,295],[320,370]]
  };
  const ydCases38=[[],[[320,310]],[[238,302],[402,302]],
    [[320,228],[233,323],[407,323]],
    [[320,221],[188,295],[452,295],[320,370]],
    [[257,231],[383,231],[167,289],[473,289],[320,367]],
    [[257,227],[383,227],[161,287],[479,287],[257,343],[383,343]],
    [[250,222],[390,222],[166,270],[474,270],[320,280],[245,338],[395,338]],
    [[250,221],[390,221],[320,253],[160,273],[480,273],[243,317],[397,317],[320,354]],
    [[320,212],[238,247],[402,247],[156,283],[320,284],[484,283],[238,320],[402,320],[320,357]]];
  function ydCaseLayout38(n) {
    if(ydCases38[n])return ydCases38[n];
    const side=Math.ceil(Math.sqrt(n)),pitch=202/side,rows=[];
    for(let i=0;i<side;i++)for(let j=0;j<side;j++)
      rows.push([320+(i-j)*pitch,289+(i+j-side+1)*pitch/2]);
    rows.sort((a,b)=>a[1]-b[1]);
    return ydCases38[n]=rows.slice(Math.floor((rows.length-n)/2),Math.floor((rows.length+n)/2));
  }
  const ydCaseWidth38=n=>n>9?Math.min(31,Math.floor(152/Math.ceil(Math.sqrt(n)))):n>=5?37:42;
  const ydWide38=id=>['ogre','warlord','demon','slaggolem','bridgetroll'].includes(id);
  function ydFurniture38(wing,theme,n,site){
    if(site)return [[323,326,76],[462,282,59]];
    if(wing==='study')return [[320,212,90],...ydMemoryCases.map(k=>[k.x,k.y,k.w])];
    if(wing==='club'){
      const both=(x,y,r)=>[[320-x,y,r],[320+x,y,r]];
      switch(theme){
        case 'kitchen':return [[320,300,63],[320,197,54],...both(144,252,51),...both(199,287,28)];
        case 'tavern':return [[320,282,106],...both(132,241,36),...both(180,264,32),...both(223,285,30),...both(58,325,20),...both(88,340,20),...both(118,325,20)];
        case 'games':return [[320,303,95],...both(177,259,44),...both(28,222,34),...both(219,298,23)];
        case 'sports':return [...both(186,293,39),...both(102,217,27)];
        case 'lounge':return [[320,197,54],[320,329,56],...both(110,282,51)];
      }
    }
    if(theme==='album')return [[320,317,100], [254,202,37],[386,202,37]];
    if(wing==='den'){
      const list=[[96,286,30],[544,286,30]];
      ydBunks38[theme].forEach(([x,y],i)=>{
        const d=x<=320?1:-1;
        list.push([x-d*25,y+8,theme==='demons'?34:32]);
        if(theme==='beast')list.push([x+d*62,y+8,14]);
        else {
          if(theme==='green'&&(i<2||i>3)){
            if(i%2===0&&i<6)list.push([320,y+8,49]);
          }else list.push([x+d*45,y+8,25]);
          list.push([x+d*16,y+6,10]);
        }
      });
      return list;
    }
    return ydCaseLayout38(n).map(([x,y])=>[x,y,ydCaseWidth38(n)]);
  }
  // Waypoints at the expanded corners form a tiny visibility graph. Build
  // only on first travel to this room, never on a frame tick for every room.
  // Collision is continuous, including the last step through a doorway.
  function ydWalk38(room,wide=false){
    const {foot,wing,theme,n,site}=room,margin=wide?10:5;
    const blocks=ydFurniture38(wing,theme,n,site).map(([x,y,r])=>[x+2*y,x-2*y,r+margin]);
    const dist=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*2);
    function free(a,b=a){
      const u=a[0]+2*a[1],v=a[0]-2*a[1],x=b[0]+2*b[1]-u,y=b[0]-2*b[1]-v;
      for(let j=0;j<blocks.length;j++){
        const [p,q,r]=blocks[j],m=p-u,l=q-v;
        if(!x&&Math.abs(m)>=r||!y&&Math.abs(l)>=r)continue;
        let lo=0,hi=1;
        if(x){const t=m/x,d=r/Math.abs(x);lo=Math.max(lo,t-d);hi=Math.min(hi,t+d)}
        if(y){const t=l/y,d=r/Math.abs(y);lo=Math.max(lo,t-d);hi=Math.min(hi,t+d)}
        if(lo<hi-1e-8)return false;
      }
      return true;
    }
    const inside=([x,y])=>y>=foot.back[1]+Math.max(Math.abs(x-foot.back[0]),foot.chord)*.5+3&&y<=foot.edge(x)-3;
    const nodes=[];
    function add(p){if(inside(p)&&free(p))nodes.push(p)}
    for(const [u,v,r] of blocks){
      const x=(u+v)/2,y=(u-v)/4,d=r+1;
      add([x-d,y]);add([x+d,y]);add([x,y-d/2]);add([x,y+d/2]);
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      const {x,y}=foot.gate(a,b);add([x-a*11,y-b*5.5]);
    }
    // Extra waypoints around the cut-off front corner of an irregular room.
    for(const [x,y] of foot.lip)add([x,y-6]);
    function legal(a,b){
      if(!free(a,b))return false;
      const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]);
      for(const [x,y] of foot.lip)if(x>lo&&x<hi&&a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])>y+.05)return false;
      return true;
    }
    const edges=nodes.map(()=>[]);
    for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++)if(legal(nodes[i],nodes[j])){
      const d=dist(nodes[i],nodes[j]);edges[i].push([j,d]);edges[j].push([i,d]);
    }
    const cache=new Map();
    function from(gate){
      const key=gate.join('/');
      if(cache.has(key))return cache.get(key);
      const D=nodes.map(p=>legal(gate,p)?dist(gate,p):Infinity),parent=nodes.map(()=>-1);
      const done=new Uint8Array(nodes.length);
      for(;;){
        let j=-1,best=Infinity;
        for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<best){j=i;best=D[i]}
        if(j<0)break;
        done[j]=1;
        for(const [k,d] of edges[j])if(D[k]>D[j]+d){D[k]=D[j]+d;parent[k]=j}
      }
      const seek=end=>{
        if(!inside(end)||!free(end))return null;
        if(legal(gate,end))return [end];
        let k=-1,min=Infinity;
        for(let i=0;i<D.length;i++)if(D[i]<min&&D[i]+dist(nodes[i],end)<min&&legal(nodes[i],end)){
          k=i;min=D[i]+dist(nodes[i],end);
        }
        if(k<0)return null;
        const path=[end];
        while(k>=0){path.push(nodes[k]);k=parent[k]}
        return path;
      };
      cache.set(key,seek);return seek;
    }
    const stations=[];
    // Reserve at most one worker per station, regardless of which door
    // they approach from. Even the widest member must be able to get home.
    function seat(key,want,doors){
      if(stations[key])return stations[key];
      const candidates=[want];
      for(let r=9;r<310;r+=9)for(let i=0;i<16;i++){
        const a=i/8*Math.PI;
        candidates.push([want[0]+r*Math.cos(a),want[1]+r*Math.sin(a)/2]);
      }
      for(const p of candidates){
        if(!inside(p)||!free(p)||stations.some(q=>dist(p,q)<40))continue;
        if(doors.every(g=>from(g)(p)))return stations[key]=p;
      }
      return null;
    }
    return {from,free,inside,seat,stations,blocks,nodes};
  }
  // Only moods, friendships and last night's stories live here. Nothing in
  // this simulation adds to a combat stat, consumes resources or grants loot.
  const ydOfficeDay38=t=>Math.floor(t/55)%4;   // wake, work, break, night
  // The full game and the demo may share an origin. Migrate the former
  // shared slot only in the edition that wrote it, after a durable write.
  const ydNewsKey382=demo=>ydOfficeKey(demo)+'-lastDen38';
  function ydLegacyNews382(demo){
    try{
      const data=JSON.parse(localStorage.getItem('yd_lastDen38'));
      if(data&&typeof data==='object'&&!!data.demo===!!demo)return data;
    }catch{}
  }
  function ydSaveNews382(data,demo=ydDemo){
    try{
      localStorage.setItem(ydNewsKey382(demo),JSON.stringify(data));
      if(ydLegacyNews382(demo))localStorage.removeItem('yd_lastDen38');
    }catch{}
  }
  function ydOfficeNews38(guest){
    if(guest)return {};
    try{
      let data=JSON.parse(localStorage.getItem(ydNewsKey382(ydDemo)));
      if(!data&&(data=ydLegacyNews382(ydDemo)))ydSaveNews382(data);
      const name=x=>typeof x==='string'?x.replace(/[|{}]/g,'').slice(0,22):'';
      if(!data||!!data.demo!==!!ydDemo)return {};
      const facts=Object.entries(data.facts||{}).filter(([id,w])=>Object.hasOwn(ydOfficeRaid38,id)&&Number.isSafeInteger(w)&&w>0&&w<=data.wave);
      return {facts,w:name(data.winner),f:name(data.fled),a:name(data.avenger),lost:!!data.lost,wave:Number(data.wave)||0};
    }catch{return {}}
  }
  function ydOfficeReturn38(clock,news) {
    if(JSON.stringify(clock.news)===JSON.stringify(news))return;
    clock.oldNews=clock.news||{};
    clock.news=news;
    clock.start=clock.beat=undefined;
    clock.scene=null;
    clock.visit=(clock.visit||0)+1;
  }
  // Device-local keepsakes, separate from purchases and the run checkpoint.
  // Never save translated strings, map/canvas references or combat actors.
  let ydOfficeGeneration383=0;
  const ydTaleOwners383=new WeakMap();
  function ydReadTales38(){
    let book;
    try{book=JSON.parse(localStorage.getItem(ydOfficeKey(ydDemo)+'-tales38'))}catch{}
    if(!book||book.v!==1||!Number.isSafeInteger(book.wave)||!book.rooms||typeof book.rooms!=='object'||
       Array.isArray(book.rooms)||!Array.isArray(book.reports))book={v:1,wave:0,reports:[],rooms:{}};
    ydTaleOwners383.set(book,ydOfficeGeneration383);
    if(!Array.isArray(book.told38))book.told38=[];
    if(!book.heard38||typeof book.heard38!=='object'||Array.isArray(book.heard38))book.heard38={};
    for(const [id,v] of Object.entries(book.heard38)){
      if(!Object.hasOwn(ydOfficeRaid38,id)||!Array.isArray(v))delete book.heard38[id];
      else book.heard38[id]=[...new Set(v.filter(k=>Number.isInteger(k)&&k>=0&&k<ydOfficeRaid38[id].length))];
    }
    book.reports=book.reports.filter(r=>r&&Number.isInteger(r.n)).slice(-8);
    return book;
  }
  function ydWriteTales38(book){
    if(book.transient||ydTaleOwners383.has(book)&&ydTaleOwners383.get(book)!==ydOfficeGeneration383)return;
    try{localStorage.setItem(ydOfficeKey(ydDemo)+'-tales38',JSON.stringify(book))}catch{}
  }
  // The sequence number spans successive runs, so two different wave ones
  // are not mistaken for one visit. A win never grants a mechanical bonus.
  function ydOfficeWave38(news,book=ydReadTales38()){
    if(!news)return;
    if(news.wave===1)book.told38=[];
    for(const r of Object.values(book.rooms)){
      const s=r?.recall382;
      if(s&&(news.wave===1||news.facts?.[s.id]!==s.wave))delete r.recall382;
    }
    if(Array.isArray(book.told38)&&news.facts)
      book.told38=book.told38.filter(id=>Object.entries(news.facts).some(([k,w])=>id===k+'.'+w));
    book.reports.push({n:++book.wave,won:!!news.winner,fled:!!news.fled,
      lost:!!news.lost,returning:!!news.avenger});
    if(book.reports.length>8)book.reports.shift();
    ydWriteTales38(book);
  }
  function ydOfficeVisit38(clock,theme,book,t){
    // Off-screen previews can advance a shift, but never consume a chapter.
    clock.focus=false;clock.chapter=null;clock.retelling=null;
    const tales=ydOfficeTales38[theme];
    if(!book||!tales?.length)return;
    clock.focus=true;clock.tales=book;clock.readyAt=t;clock.afterNews38=false;
    let r=book.rooms[theme];
    if(!r||!Number.isInteger(r.tale)||!tales[r.tale]||![0,1,2].includes(r.step)||
       !Array.isArray(r.cast)||!r.cast.every(k=>typeof k==='string')||
       (r.step===2&&![0,1].includes(r.path))){
      r=book.rooms[theme]={tale:(book.wave+theme.length)%tales.length,step:0,cast:[],since:book.wave,people:{}};
    }
    clock.record=r;
    // Keep a friendship and the habit it left behind, rather than a stale
    // transform. A later visit places the same worker on the current grid.
    for(const [id,p] of Object.entries(r.people||{})){
      if(!p||!HERO_TRAITS[p.trait]||!Number.isInteger(p.quirk)||!ydHabits38[p.quirk]||!ydWishes38[p.wish])continue;
      const person=ydStaff38(clock,id,0,t);
      Object.assign(person,{trait:p.trait,quirk:p.quirk,wish:p.wish});
      if(p.mate&&typeof p.mate==='string'&&Number.isInteger(p.trust))person.friends[p.mate]=p.trust;
      if(p.until>=book.wave&&['watch','talk','eat','work','sleep'].includes(p.job)){
        person.job=p.job;person.next=t+10;
        person.habit=p.job;person.habitUntil=t+48;
      }
    }
  }
  const ydOfficeNature38=p=>typeof ydNature38==='function'?ydNature38(p):p.trait;
  const ydOfficeMotive38=p=>typeof ydMotive38==='function'?ydMotive38(p):p.wish;
  // The last eight reports are enough to tell a good run from repeated
  // scares. Each participant contributes a disposition and a relationship.
  function ydOfficePath38(a,b,trust,record,book){
    let edge=trust*2;
    for(const p of [a,b]){
      const nature=ydOfficeNature38(p),motive=ydOfficeMotive38(p);
      if(['caring','loyal','sentimental'].includes(nature))edge+=3;
      if(['vain','spiteful','proud'].includes(nature))edge-=2;
      if(['friend','home','peace'].includes(motive))edge++;
      if(motive==='revenge')edge--;
      if(p.sleep>78||p.food>84)edge--;
    }
    for(const r of book.reports)if(r.n>record.since)
      edge+=r.lost?-3:(r.won?2:0)-(r.fled?2:0)-(r.returning?1:0);
    if(record.last===0)edge--;else if(record.last===1)edge++;
    return edge===0?(a.quirk+b.quirk+record.tale+book.wave)%2:edge>0?0:1;
  }
  function ydOfficeChapter38(clock,theme,crew,t){
    const r=clock.record,book=clock.tales;
    if(!clock.focus||!r||!book||crew.length<2||t<clock.readyAt)return;
    if(!clock.chapter){
      if(r.cast.length!==2||!r.cast.every(id=>crew.includes(id))||r.cast[0]===r.cast[1]){
        const a=ydPick38(crew,id=>1+ydStaff38(clock,id,crew.indexOf(id),t).social);
        const b=ydPick38(crew.filter(id=>id!==a),id=>5+(clock.people.get(a).friends[id]||0));
        r.cast=[a,b];r.step=0;r.since=book.wave;r.offset=0;delete r.path;
      }
      if(clock.hosts381)r.hosts382=clock.hosts381.slice();
      const people=r.cast.map(id=>ydStaff38(clock,id,crew.indexOf(id),t));
      const trust=people[0].friends[r.cast[1]]||0;
      if(r.step===1&&![0,1].includes(r.path))r.path=ydOfficePath38(...people,trust,r,book);
      const part=r.step===0?0:r.step===1?1+r.path:3+r.path;
      const tale=ydOfficeTales38[theme][r.tale];
      const lines=L(...tale.script[part]).split('|');
      // A quick look at another room does not reroll the choice or make a
      // returning pair start a conversation from its first word again.
      const offset=[1,2].includes(r.offset)?r.offset:0;
      clock.chapter={start:t-3.1*offset,tale,people,cast:r.cast,lines,part,step:r.step,path:r.path,done:false};
      ydWriteTales38(book);
      clock.scene=null;clock.start=clock.beat=undefined;
    }
    const ch=clock.chapter,dt=t-ch.start;
    if(dt>=12.4||dt<0){
      clock.chapter=null;
      // Very long visits also get the next episode, one shift later. A
      // return through the doorway can pick up the thread immediately.
      clock.readyAt=t+55;clock.afterNews38=false;
      return;
    }
    const turn=Math.min(3,Math.floor(dt/3.1+1e-8)),{cast,step,path,people,tale}=ch;
    if(turn>0&&turn<3&&r.offset!==turn){r.offset=turn;ydWriteTales38(book)}
    if(turn===3&&!ch.done){
      ch.done=true;r.offset=0;
      const jobs=step===2?tale.jobs[path]:step===1&&path?['watch','work']:['talk','work'];
      const trust=Math.max(-4,Math.min(4,(people[0].friends[cast[1]]||0)+(step?(path?-1:1):0)));
      r.people={};
      for(const [i,p] of people.entries()){
        const mate=cast[1-i],job=jobs[i];
        p.friends[mate]=trust;
        p.job=p.habit=job;p.at=t;p.next=t+11;p.habitUntil=t+50;
        r.people[cast[i]]={mate,job,trust,until:book.wave+3,trait:p.trait,quirk:p.quirk,wish:p.wish};
      }
      if(step===2){
        // Each tale is heard once per round, but not always in the
        // same order. Keep the two branches tied to the actual history.
        const choices=ydOfficeTales38[theme].map((_,i)=>i);
        const played=Array.isArray(r.played382)?r.played382.filter(k=>choices.includes(k)):[];
        played.push(r.tale);
        let fresh=choices.filter(i=>!played.includes(i));
        if(!fresh.length){played.length=0;fresh=choices.filter(i=>i!==r.tale)}
        r.played382=played;r.last=path;r.tale=pick(fresh.length?fresh:choices);r.step=0;r.cast=[];
        r.since=book.wave;delete r.path;
      }else r.step=step+1;
      ydWriteTales38(book);
    }
    return {actor:cast[turn%2],other:cast[1-turn%2],line:ch.lines[turn],story:tale.prop,turn,
      ending:path===1?2:0,chapter:step,pose:turn===3?(step===2?(path?'hurt':'cheer'):'work'):turn===1?'help':'talk'};
  }
  function ydStaff38(clock,id,i,t) {
    const people=clock.people??=new Map();
    if(!people.has(id))people.set(id,ydPersona({
      at:t,food:21+i*9%48,sleep:42+i*19%46,social:25+i*29%64,
      friends:{},q:0,job:'sleep',next:t+(i%3)*1.3,started:t
    }));
    const p=people.get(id);
    // Advance on demand from the shared clock, including after a room change.
    // Long absences converge to a few minutes of the current day's routine.
    if(t<p.at){p.at=p.next=t;p.started=t;p.q=0}
    const cap=x=>Math.max(0,Math.min(100,x));
    let now=Math.max(p.at,t-220);
    while(now<t){
      const step=Math.min(t-now,1);
      const day=ydOfficeDay38(now);
      if(now>=p.next){
        // Translate present needs into the same emotional cues the crew use
        // during a raid. A new inclination never replaces the saved identity.
        p.mood.fatigue=p.sleep;
        p.mood.anger=cap((p.food-68)*1.5);
        p.mood.pride=clock.news?.w&&p.job==='work'?22:0;
        p.alone=p.social>78;p.lost=!!clock.news?.lost;
        const nature=ydOfficeNature38(p),motive=ydOfficeMotive38(p);
        const aims=[
          ['eat',p.food+(day===2?45:0)+(motive==='meal'?18:0)],
          ['sleep',p.sleep+(day===3?55:0)+(nature==='lazy'?24:0)+(motive==='peace'?12:0)],
          ['talk',p.social+(day===0?20:0)+(motive==='friend'?16:0)],
          ['work',(day===1?98:day===0?55:day===3?12:26)+(motive==='praise'?10:0)],
          ['watch',(day===3&&i%3===0?88:15)+(motive==='safety'?18:0)]
        ];
        if(now<p.habitUntil)for(const aim of aims)if(aim[0]===p.habit)aim[1]+=27;
        p.job=aims.sort((a,b)=>b[1]-a[1])[0][0];
        p.next=now+9+(i*3+p.quirk+Math.floor(now))%7;
      }
      const target=p.job==='sleep'?0:1,dist=Math.min(step*(ydWide38(id)?.26:.34),Math.abs(target-p.q));
      p.q+=Math.sign(target-p.q)*dist;
      const settled=p.q===target;
      p.food=cap(p.food+(p.job==='eat'&&settled?-9:1.55)*step);
      p.sleep=cap(p.sleep+(p.job==='sleep'&&settled?-9:1.2)*step);
      p.social=cap(p.social+(p.job==='talk'&&settled?-8:1.1)*step);
      now+=step;
    }
    p.at=t;return p;
  }
  function ydStaffPose38(clock,id,i,t){
    const p=ydStaff38(clock,id,i,t),q=p.q;
    const walking=q>0&&q<1;
    const u=walking?(p.job==='sleep'?16-4*q:3+4*q):p.job==='sleep'?1:p.job==='eat'?8+t%2.25:11;
    return {u,q,pose:walking?'walk':p.job==='watch'?'idle':p.job};
  }
  const ydOfficeSubjects=[
    [1,2,3,9,18,20,24,25,26,27,28,30,37],
    [5,11,12,13,16,19,22,25,28,29,32,34,38],
    [4,10,14,15,17,21,23,24,26,27,29,33,35,37],
    [5,9,12,14,15,16,21,30,31,33,35,36,38,39]
  ];
  // The first occupied room can recall a fact. Hidden rooms and guests
  // cannot spend a line. No story progress or mechanical rewards here.
  function ydOfficeRecall38(clock,theme,crew,t){
    const book=clock.tales,r=clock.record,facts=clock.news?.facts;
    if(!clock.focus||!book||!r||!facts?.length||crew.length<2||clock.chapter||r.offset||clock.afterNews38)return;
    const valid=id=>typeof id==='string'&&crew.includes(id);
    const history=book.heard38||={};
    if(!clock.retelling){
      if(t<clock.readyAt)return;
      const news=facts.filter(([id,w])=>Object.hasOwn(ydOfficeRaid38,id)&&
        !book.told38?.includes(id+'.'+w));
      if(!news.length){delete r.recall382;return}
      const prefers={watch:['duel','battle','resolve','cover'],sports:['duel','battle','truce'],
        kitchen:['meal','dose','aid'],tavern:['gold','tab','refusal'],lounge:['vigil','homeward','pyre'],
        green:['needle','tab','wayHome'],undead:['pyre','vigil'],beast:['roar']};
      const prev=r.recall382;
      const resume=prev&&news.find(([id,w])=>prev.id===id&&prev.wave===w&&
        Number.isInteger(prev.k)&&ydOfficeRaid38[id][prev.k]&&[0,1,2].includes(prev.turn));
      const [id,wave]=resume||ydPick38(news,([key])=>(prefers[theme]?.includes(key)?4:1)/(1+(history[key]?.length||0)));
      const takes=ydOfficeRaid38[id],used=Array.isArray(history[id])?history[id]:[];
      // Prefer unseen takes. Once all are known, weigh older lines more
      // heavily. Excluding two of three forever forced a permanent loop.
      const k=resume?prev.k:ydPick38(takes.map((_,j)=>j),j=>{
        const i=used.indexOf(j);
        return i<0?1:used.length<takes.length?0:(used.length-1-i)**2;
      });
      const roles=resume?prev.cast:r.cast;
      const cast=Array.isArray(roles)&&roles.length===2&&roles.every(valid)?roles.slice():crew.slice(0,2);
      const turn=resume?prev.turn:0;
      clock.retelling={id,wave,k,cast,start:t-turn*3.1,lines:L(...takes[k]).split('|')};
      clock.scene=null;clock.start=clock.beat=undefined;
      if(clock.hosts381)r.hosts382=clock.hosts381.slice();
      r.recall382={id,wave,k,turn,cast};
      ydWriteTales38(book);
    }
    const s=clock.retelling,dt=t-s.start;
    if(dt<0||dt>=12.4||!s.cast.every(valid)){
      clock.retelling=null;clock.afterNews38=true;clock.readyAt=t;clock.start=t;clock.beat=undefined;
      return;
    }
    const turn=Math.min(3,Math.floor(dt/3.1+1e-8));
    // A glance or an interrupted visit never marks an unseen ending as heard.
    if(!s.done&&turn===3){
      s.done=true;delete r.recall382;
      history[s.id]=[...(history[s.id]||[]).filter(k=>k!==s.k),s.k];
      (book.told38||=[]).push(s.id+'.'+s.wave);
      ydWriteTales38(book);
    }else if(!s.done&&r.recall382&&r.recall382.turn!==turn){
      r.recall382.turn=turn;ydWriteTales38(book);
    }
    return {actor:s.cast[turn%2],other:s.cast[1-turn%2],line:s.lines[turn],story:'raid.'+s.id,
      wave:s.wave,ending:s.k,turn,pose:turn===1?'help':'talk'};
  }
  function ydOfficeTalk38(clock,theme,crew,t){
    if(!clock||!crew.length)return null;
    // A passing speaker always gets to finish the four turns before
    // the hosts resume their serial. Only the hosts enter the saved cast.
    const caller=clock.caller381;
    const visiting=caller&&clock.scene?.guest===caller.m.key&&
      t>=clock.scene.begin&&t<clock.scene.begin+12.4;
    const story=!visiting&&ydOfficeRecall38(clock,theme,crew,t);
    if(story)return story;
    const chapter=!visiting&&ydOfficeChapter38(clock,theme,crew,t);
    if(chapter)return chapter;
    const news=clock.news||{},day=ydOfficeDay38(t);
    if(t<clock.start){clock.start=t;clock.beat=undefined}
    const start=clock.start??=t;
    const beat=Math.floor((t-start)/15),time=t-start-beat*15;
    if(time>=12.4)return null;
    const roster=crew.join('/');
    if(clock.beat!==beat||clock.scene?.roster!==roster||
      clock.scene.guest&&clock.scene.guest!==caller?.m.key){
      const guest=caller&&caller.p.stay>=12.4-time&&time<1&&
        clock.greeted381!==caller.p.since?caller.m:null;
      if(guest){
        clock.greeted381=caller.p.since;
        (clock.people??=new Map()).set(guest.key,guest.person);
        crew=crew.concat(guest.key);
      }
      clock.beat=beat;
      const people=crew.map((id,i)=>ydStaff38(clock,id,i,t));
      const first=guest?.person||ydPick38(people,p=>1+p.social+(p.job==='talk'?55:0));
      const i=people.indexOf(first);
      const j=people.length===1?i:people.indexOf(ydPick38(people.filter(p=>p!==first),p=>2+p.social*.1+(p.friends[crew[i]]||0)));
      const second=people[j],relation=first.friends[crew[j]]||0;
      const cast=[crew[i],crew[j]];
      const prior=clock.used??=[];
      const featured={green:[11,18,34],beast:[26,31,33],demons:[12,14,15],undead:[9,31,36],
        watch:[19,25,34],kitchen:[4,23,32],games:[10,24,29],sports:[11,25,34],tavern:[13,17,27],lounge:[21,30,36]}[theme]||[];
      // A regular pair can resume their own thread. The two names form an
      // unordered key, so swapping the first speaker doesn't reset a rivalry.
      const pairs=clock.pairs??=new Map(),key=cast.slice().sort().join('/');
      const pair=pairs.get(key)||{visits:0,met:0};
      const returning=pair.visits&&pair.met!==clock.visit;
      const reunion=relation>1?58:relation<0?59:57;
      const old=clock.oldNews||{};
      const aftermath=news.lost?(old.lost?64:40):old.lost?63:0;
      const board=news.w&&old.w?(news.w===old.w?61:60):0;
      const poster=news.a&&old.a===news.a?62:0;
      const report=[aftermath,board,poster,news.w&&6,news.f&&7,news.a&&8,news.w&&5].filter(Boolean);
      const shift=[41+4*day,42+4*day,43+4*day,44+4*day];
      const pool=[...new Set([...featured,...ydOfficeSubjects[day],...report,...shift,
          ...(pair.visits?[57,reunion]:[])])]
        .filter(n=>(n!==5||report.length)&&!prior.slice(-10).includes(n));
      const firstReport=beat===0&&(theme==='watch'||theme==='sports'?poster||aftermath:
        theme==='green'||theme==='tavern'?aftermath||board:0);
      const nature=ydOfficeNature38(first),motive=ydOfficeMotive38(first);
      const story=(firstReport&&!prior.slice(-3).includes(firstReport)&&firstReport||ydPick38(pool,n=>returning&&n===reunion?32:
        n===58||n===59?9:report.includes(n)?6:shift.includes(n)?5:
        n===4&&first.food>60||n===2&&nature==='lazy'||n===9&&cast.includes('zombie')?8:
        n===52&&motive==='story'||n===50&&motive==='treasure'||n===53&&motive==='safety'?7:
        featured.includes(n)?4:1))||featured[0]||1;
      const takes=ydOfficeLines[story-1];
      const seen=clock.endings??={};
      const used=seen[story]??=[];
      // Exhaust a shuffled set, then draw a fresh order. A sliding window
      // of four would turn the first shuffle into a permanent five-beat loop.
      const last=used.at(-1);
      if(used.length===5)used.length=0;
      const ending=ydPick38([0,1,2,3,4].filter(k=>k!==last&&!used.includes(k)),k=>[
        4+relation+(['caring','loyal','sentimental'].includes(nature)?6:0),
        4+(first.quirk%5===1?3:0),
        4-relation+(ydOfficeNature38(second)==='spiteful'?8:0),
        2+first.sleep/12,
        1+Math.min(6,people.length)+(nature==='dramatic'?7:0)
      ][k]+1)??1;
      used.push(ending);
      prior.push(story);if(prior.length>15)prior.shift();
      const lines=L(...takes[ending]).replace(/\{([wfa]|old)\}/g,(_,key)=>key==='old'?old.w:news[key]).split('|');
      pairs.set(key,pair);
      clock.scene={cast,story,ending,lines,roster,first,second,pair,done:false,guest:guest?.key,begin:start+beat*15};
    }
    const scene=clock.scene;if(!scene)return null;
    const turn=Math.min(3,Math.floor(time/3.1));
    if(turn===3&&!scene.done){
      scene.done=true;
      const {first,second,cast,story,ending}=scene;
      scene.pair.visits++;scene.pair.met=clock.visit;
      const delta=[2,1,-2,-1,1][ending];
      if(first!==second){
        first.friends[cast[1]]=Math.max(-4,Math.min(4,(first.friends[cast[1]]||0)+delta));
        second.friends[cast[0]]=Math.max(-4,Math.min(4,(second.friends[cast[0]]||0)+delta));
        if(story===4){
          second.food=0;
          if(ending===0)first.food=0;else{first.food=100;first.next=t}
        }
        if(story===35)first.friends[cast[1]]=second.friends[cast[0]]=3;
        if(story===10&&ending===4){second.job='watch';second.next=t+12}
        if(story===21||story===31||story===55||story===56){first.sleep=100;first.next=t}
        if(story===42){first.sleep=Math.max(0,first.sleep-33);first.next=t}
        if(story===49){first.food=second.food=0;first.next=second.next=t}
        if(story===53){second.job='watch';second.next=t+12}
        if(story===59&&ending===0)first.friends[cast[1]]=second.friends[cast[0]]=0;
      }
    }
    const actor=scene.cast[turn%2],other=scene.cast[1-turn%2];
    return {actor,other,line:scene.lines[turn],story:scene.story,turn,ending:scene.ending,
      pose:turn===3?['cheer','talk','attack','hurt','cheer'][scene.ending]:turn===1&&scene.story===11?'cast':'talk'};
  }
  function ydOfficeBalloon38(c,b,w,h,dpr,t){
    c.save();c.setTransform(dpr,0,0,dpr,0,0);
    const x=Math.round(b.x),tip=Math.round(Math.max(b.large?62:21,b.y-5));
    if(!b.large){
      ydSpeechFrame38(c,{x:x-12,y:tip-15,w:24,h:14});
      for(let i=-1;i<2;i++)c.fillRect(x+i*5-1,tip-9-Math.round(Math.sin(t*5-i)),3,3);
    }else{
      c.font=ydSpeechFont38;c.textAlign='center';c.textBaseline='middle';
      let entry=ydOfficeBalloon38.last;
      if(!entry||entry.line.text!==b.line)entry=ydOfficeBalloon38.last={line:{text:b.line}};
      const {lines,width}=speechLayout(entry,Math.max(30,Math.min(232,w-34)),c);
      const height=lines.length*16+12,bottom=Math.max(tip-7,height+5);
      const left=Math.round(clamp(x-width/2-9,5,w-23-width)),top=bottom-height;
      const point=clamp(x,left+8,left+width+10);
      c.fillStyle='#91826a';c.fillRect(point-1,bottom-1,2,7);
      ydSpeechFrame38(c,{x:left,y:top,w:width+18,h:height});
      lines.forEach((s,i)=>c.fillText(s,left+9+width/2,top+14+i*16));
    }
    c.restore();
  }
