  // Placement is permanent. Buying a permit uncovers a case in its original
  // room, even when that branch was missing from the shop on the last visit.
  function ydExhibitionRooms(wing){
    const hall=(theme,pl,en,ids)=>({theme,name:L(pl,en),items:ids.split(' ')});
    switch(wing) {
      case 'gallery': return [
        hall('steel','Ostrza i bełty','Blades & bolts','spikes arrows pendulum bolt trapdoor alarmplate boulder'),
        hall('iron','Łapacze','Catchers','web cage gate creak snare mimic returngate knobless pushfloor'),
        hall('alchemy','Laboratorium','Laboratory','fire powder oilslick tar miasma flood frostbreath stormjar'),
        hall('mirrors','Sala luster','Hall of mirrors','portrait eyes mirror musicbox falsedoor'),
        hall('relics','Relikwie','Relics','coffin bones bell weepdoll')
      ];
      case 'den': return [
        hall('green','Koszary goblinów','Goblin barracks','goblin archer shaman sapper ogre warlord bridgetroll'),
        hall('beast','Gniazdo bestii','Beast nest','bats spider rats jelly hoarder'),
        hall('undead','Krypta nieumarłych','Undead crypt','skeleton zombie ghost shade lich mourner mara'),
        hall('demons','Łaźnie demonów','Demon baths','imp hound siren demon'),
        hall('watch','Izba alarmowa','Alarm post','bellkeeper tracker jailer slaggolem')
      ];
      case 'vault': return [
        hall('hoard','Łupy i przynęty','Loot & bait','loot lpotion loot2 loot3 lcursed bait heavychest'),
        hall('armory','Zbrojownia','Armoury','crate decoy shackles fortify signpost falsetracks brokenbanner junkheap gargoyle'),
        hall('ritual','Sanktuarium','Sanctuary','rune altar acid howl veil gravestone stalealembic falseidol')
      ];
      case 'archive': return [
        hall('lairs','Legowiska','Lairs','k_goblin k_ogre k_spider k_bats k_nursery k_guard'),
        hall('workshop','Warsztaty','Workshops','k_armory k_forge k_prison k_junk k_lab'),
        hall('tombs','Katakumby','Catacombs','k_haunt k_gallery k_ossuary k_graveyard k_abyssgate'),
        hall('grotto','Żywioły','Elements','r_fog r_swamp r_ice r_grotto r_crypt r_heat r_dark'),
        hall('blueprints','Sekrety lochu','Dungeon secrets','secret r_vault r_haven r_gears r_hush r_draft r_oblivion'),
        hall('chronicle','Kronika gildii','Guild chronicle',Object.keys(YD_GUILD).join(' '))
      ];
      default: return [];
    }
  }

  // The album has no purchasable project, so it lives outside the stock ledger.
  function ydOfficeHalls(wing){
    if(wing==='club')return [
      ['kitchen','Kuchnia','Kitchen','Gulasz z kością. Kucharz twierdzi, że taką znalazł.','Bone stew. The cook swears he found it like that.'],
      ['tavern','Bar pod Toporem','Hatchet Bar','Po służbie nawet goblin ma prawo do ostatniego kufla.','Even a goblin deserves a last pint after work.'],
      ['games','Sala gier','Game room','Zasada domu. Kto przegra, ten pilnuje wejścia.','House rule. The loser takes the night shift.'],
      ['sports','Sala treningowa','Training hall','Dziś trening. Jutro walka z ludźmi, którzy też ćwiczyli.','Train today. Tomorrow the heroes might have trained too.'],
      ['lounge','Świetlica','Common room','Tu odpoczywa załoga. Wstęp bohaterom wzbroniony.','A quiet spot for the crew. No heroes allowed.']
    ].map(([theme,pl,en,a,b])=>({theme,name:L(pl,en),desc:L(a,b),items:[]}));
    const halls=ydExhibitionRooms(wing);
    if(wing==='vault')halls.push({theme:'album',name:L('Kolekcja kart','Card collection'),items:[]});
    return halls;
  }

  // Distances are in bridge tiles, measured along the two floor axes.
  // Each plan owns its masonry, apertures and click silhouette, including
  // before the room has been furnished. The largest room is the study.
  function ydOfficeFootprint(theme){
    const steps=[[-3,0],[-3,1],[-1.5,1],[-1.5,2.1],[0,2.1]];
    const apse=[[-3,0],[-1.9,1.35],[-1,1.8],[0,3]];
    const crags=[[-3.2,0],[-2.9,.7],[-2,.85],[-1.75,1.35],[-.98,1.48],[-.6,2.5],[0,2.83]];
    // The bias lengthens one axis while shortening the other. The second
    // entry cuts the near corner in local (delta-u, minus-delta-v) units.
    const [bias,cut=[]]=({
      study:[0],
      green:[.48], beast:[0,crags], undead:[-.35,steps], demons:[0,[[-3.3,0],[-2.4,.75],[-1.6,.9],[-.74,2.2],[0,3.1]]],
      watch:[0,[[-3.2,0],[-3.2,1.25],[-1.25,1.25],[-1.25,3.2],[0,3.2]]],
      kitchen:[0,[[-2.7,0],[-2.7,1.6],[0,1.6]]], tavern:[0,[[-2.9,0],[0,2.9]]],
      games:[.4,apse], sports:[1.15], lounge:[-.2,[[-3.1,0],[-1.55,1.14],[0,3.2]]],
      steel:[-.85], iron:[.45,steps], alchemy:[-.32,[[-2,0],[-2,2.4],[0,2.4]]],
      mirrors:[1], relics:[-.5,apse],
      hoard:[0,[[-2.6,0],[-1.8,.65],[-1.8,1.8],[-.65,1.8],[0,2.6]]],
      armory:[-.95], ritual:[0,[[-3.4,0],[0,3.4]]], album:[0,apse],
      lairs:[.17,crags], workshop:[.6,[[-2.65,0],[-2.65,2.3],[0,2.3]]],
      tombs:[-.45,steps], grotto:[.25,[[-3.15,0],[-2.5,1.1],[-1.8,1.2],[-1.16,2],[-.88,2.9],[0,3.2]]],
      blueprints:[0,steps], chronicle:[-.4,apse]
    })[theme]||[0];
    const wild=['beast','demons','lairs','grotto'].includes(theme);
    const chord=({beast:92,demons:81,lairs:71,grotto:94,kitchen:72,games:83,watch:75,undead:65,
      ritual:97,relics:81,tombs:79,alchemy:60,blueprints:87,lounge:89,chronicle:78})[theme]||0;
    const a=5+bias,b=5-bias,tile=29.2;
    const project=(u,v)=>[320+tile*(u-v),291+tile*(u+v)/2];
    const back=project(-a,-b),left=project(-a,b),right=project(a,-b);
    const lip=[left,...(cut.length?cut:[[0,0]]).map(([u,v])=>project(a+u,b-v)),right];
    const reach=(s,d)=>s===d?a:b;
    // The hall of memory is the front of the study. Its floor passes between
    // the two front bridges, so it has back edges of its own.
    const hall=theme==='study'?ydMemoryHall.plan.map(([u,v])=>project(u,v)):null;
    const inHall=(x,y)=>{
      let odd=false;
      for(let i=0,j=hall.length-1;i<hall.length;j=i++){
        const [a,b]=hall[i],[c,d]=hall[j];
        if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)odd=!odd;
      }
      return odd;
    };
    function gate(s,d){
      const r=tile*reach(s,d);
      return {x:320+s*r,y:291+d*r/2};
    }
    function edge(x){
      for(let j=1;j<lip.length;j++){
        const [u,v]=lip[j-1],[r,t]=lip[j];
        if(x<=r)return v+(x-u)*(t-v)/(r-u);
      }
      return right[1];
    }
    function contains(x,y){
      if(hall&&(inHall(x,y)||inHall(x,y-26)))return true;
      return x>=left[0]-5&&x<=right[0]+5&&y>=14+Math.max(chord,Math.abs(x-back[0]))*.5&&y<=edge(x)+26;
    }
    // Every room is painted on a sheet 640 wide. The study needs a longer one.
    return {a,b,back,lip,chord,wild,reach,gate,contains,edge,hall,height:hall?640:480};
  }

  // The hall of memory, in floor tiles from the middle of the study. Nine
  // cases stand on a square grid: five keepsakes of the player's runs in the
  // inner cross, and the four most used projects at its corners. Those four
  // also lead to the wings of the office, and take ydTopUses() in this order.
  const ydMemoryHall={near:2.2,far:9.8,centre:6,step:2.75,
    plan:[[2.2,2.2],[2.2,8.85],[3.15,9.8],[8.85,9.8],[9.8,8.85],[9.8,3.15],[8.85,2.2]]};
  const ydMemoryCases=[
    ['gallery',-1,-1],['den',1,-1],['vault',-1,1],['archive',1,1],
    ['mem_trophies',0,0],['mem_return',-1,0],['mem_thief',0,-1],['mem_monster',0,1],['mem_days',1,0]
  ].map(([id,i,j])=>{
    const {centre:c,step:d}=ydMemoryHall,u=c+i*d,v=c+j*d;
    return {id,x:Math.round(320+29.2*(u-v)),y:Math.round(291+14.6*(u+v)),w:30};
  });
  const ydStudyCases=ydMemoryCases.slice(0,4);
  // What of the hall stands in front of the study: the floor with its
  // balustrades, and the outline of every case above it.
  function ydMemoryClip(g,hall,at){
    const {near,far}=ydMemoryHall,shape=points=>{for(const [i,p] of points.entries())g[i?'lineTo':'moveTo'](...at(...p));g.closePath()};
    g.beginPath();shape(hall);
    for(const s of [-1,1]){
      const x=v=>320+s*29.2*(v-near),y=v=>291+14.6*(near+v),a=5.1,b=far-.7;
      shape(s>0?[[x(a),y(a)-54],[x(b),y(b)-54],[x(b),y(b)+9],[x(a),y(a)+9]]:[[x(b),y(b)-54],[x(a),y(a)-54],[x(a),y(a)+9],[x(b),y(b)+9]]);
    }
    for(const {x,y,w} of ydMemoryCases){
      const r=w+2,top=y-32-Math.round(w*1.48);
      shape([[x-r,top],[x,top-r/2],[x+r,top],[x+r,y],[x,y+r/2],[x-r,y]]);
    }
    g.clip();
  }

  // Tie a leaf turn to one of the pauses in the four-second writing loop.
  // Compute it from office time so a camera crop, redraw or zoom cannot restart
  // the gesture. Intervals vary between 8, 12 and 16 s without consuming RNG.
  // The other two pauses of each block dip the quill: twice for every leaf.
  function ydLedger(t){
    if(reduceMotion||UI.calmTitle)return {turn:false,dip:false,u:0,ink:1};
    const cycle=Math.floor(t/4),beat=t*8%32,block=Math.floor(cycle/3);
    const page=j=>3*j+1+tileHash(j,22)%2;
    const index=cycle>page(block)?block+1:block,prev=page(index-1),next=page(index);
    const pause=beat>=16&&beat<30,turn=pause&&cycle===next,dip=pause&&cycle!==next;
    const u=turn?clamp((beat-17)/10,0,1):0;
    const ink=cycle===next&&beat>=27?0:(cycle-prev-1+Math.min(1,beat/16))/(next-prev);
    return {turn,dip,u,ink};
  }

  // The office is a scene of its own. Only the cutaway is cached. The residents,
  // exhibits, VFX and desk clerk share the main game's clock units and artwork.
  function ydOfficeArt(canvas,clock=null,grid={scale:1,x:0,y:0,width:640,height:480}) {
    const ground = document.createElement('canvas');
    ground.width = canvas.width = grid.width;
    ground.height = canvas.height = grid.height;
    const projectGrid=g=>g.setTransform(grid.scale,0,0,grid.scale,-grid.x,-grid.y);
    // Separate furniture can occlude actors. Bake these small layers at the
    // resolution of this view, keeping native sprites on their authored grid.
    function furnishing(layer,w,h){
      const size=Math.max(1,Math.min(3,grid.scale));
      layer.width=Math.ceil(size*w);layer.height=Math.ceil(size*h);
      const g=layer.getContext('2d');g.scale(layer.width/w,layer.height/h);
      return g;
    }
    let c = ground.getContext('2d'), mode, seed, lights, candles, theme, trim, beam, position, foot;
    const visible = canvas.getContext('2d');
    const ink = '#100f18', brass = '#a57446', gilt = '#e5bc7b';
    const rnd = n => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296 * n) | 0;
    const {sin, cos, round:R} = Math;
    // A worker is stamped in world space after the room's cached colour.
    // Keep only small local alpha sources and clip nearer silhouettes out
    // of the worker, using exactly the same projection as the colour pass.
    const scenery=[],fronts=[];
    function fixture(x,y,w,h,draw){
      const layer=document.createElement('canvas'),out=c;
      const left=x-w/2,top=y-h+w/4;
      c=furnishing(layer,w,h);c.translate(-left,-top);
      try{draw()}finally{c=out}
      const item={x,y,r:w/2,h,paint:()=>c.drawImage(layer,left,top,w,h)};
      scenery.push(item);return item;
    }
    function nearer(m,x,y,k){
      return m.y>y&&Math.abs(m.x-x)<m.r+48/k&&m.y-y<m.h+12/k;
    }
    const inFront=(x,y,k)=>fronts.some(m=>nearer(m,x,y,k));
    function shield(g,x,y,k){
      const out=c;c=g;
      try{for(const m of fronts)if(nearer(m,x,y,k))m.paint()}
      finally{c=out}
    }
    function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))}
    function oval(x,y,w,h,k){
      c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
    }
    function poly(k,...v){
      c.fillStyle=k;c.beginPath();
      for(let i=0;i<v.length;i+=2)c.lineTo(R(v[i]),R(v[i+1]));
      c.closePath();c.fill();
    }
    // Pixel-stepped strokes preserve the 2:1 slopes and keep the ironwork sharp.
    function line(x,y,a,b,k,n=1) {
      let m = Math.max(1, R(Math.max(Math.abs(x-a), Math.abs(y-b))));
      c.fillStyle=k;
      for(let i=0;i<=m;i++) c.fillRect(R(x+(a-x)*i/m),R(y+(b-y)*i/m),n,n);
    }
    function glow(x,y,r,k,h=1) {
      c.save();c.translate(x,y);c.scale(1,h);
      const g=c.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');
      rect(-r,-r,r*2,r*2,g);c.restore();
    }
    function diamond(x,y,w,k,h=w*.5){poly(k,x-w,y,x,y-h,x+w,y,x,y+h)}
    function box(x,y,w,h,t,l,r){
      ydOfficeMesh(c,x,y).box(0,0,0,w,w,h,[t,l,r]);
    }
    function wax(x,y,h) {
      const m=ydOfficeMesh(c,x,y);
      m.cylinder(0,0,0,4,1,['#ae8553','#785534','#524145'],8);
      m.cylinder(0,0,1,2.2,h-1,['#ffefbf','#ead2a2','#b2835b'],8);
      m.line([1.7,-.1,h],[1.7,-.1,h-5],'#ffe8b5');
      m.line([0,0,h],[0,0,h+2],ink);
      candles.push([x,y-h-3]);
    }
    function mapBoard(x){
      rect(x-36,-103,72,77,ink);rect(x-34,-101,68,72,'#6b432f');
      rect(x-31,-97,62,65,'#c39d6f');rect(x-29,-95,58,60,'#d7b783');
      for(let j=0;j<7;j++){
        rect(x-27+j*8,-95,1,60,'#6b483433');rect(x-29,-89+j*8,58,1,'#6b483433');
      }
      for(let [a,b,w,h] of [[-25,-91,16,19],[15,-90,10,20],[-7,-81,14,24],[-20,-60,15,20],[8,-58,17,14]]){
        rect(x+a,b,w,h,'#50302b');rect(x+a+2,b+2,w-4,h-4,'#a5825a');
      }
      rect(x-14,-76,30,4,'#926849');rect(x-17,-75,4,25,'#835f4b');
      for(let j=0;j<8;j++)rect(x-21+j*5,-44-j*5,2,2,'#9b2b26');
      line(x+15,-88,x+24,-78,'#a72222',2);line(x+15,-78,x+24,-88,'#a72222',2);
      for(let s of [-1,1])for(let t of [-1,1])diamond(x+s*30,-65+t*33,3,brass,4);
    }
    // The four passage mouths line up with the paths on the shared floor.
    function doorway(side){
      if(Array.isArray(position))return position.some(g=>g.s===side&&g.d<0);
      return position==='study' || position==='vault'&&side===1 || position==='archive'&&side===-1;
    }
    const portalSides=[];
    function drawPortal(s,front,part){
      const {x,y}=foot.gate(s,front?1:-1);
      const {scale:k,x:u,y:v,width:w,height:h}=grid;
      if((x+104)*k<u||(x-104)*k>u+w||(y+54)*k<v||(y-148)*k>v+h)return;
      if(grid.scale<=1){c.drawImage(ydOfficeDoor(front,s,part),R(x)-104,R(y)-148);return}
      c.save();c.translate(R(x)-104,R(y)-148);
      ydOfficeDoor(front,s,part,c);c.restore();
    }
    function skull(x,y,k=1){
      c.save();c.translate(x,y);c.scale(k,k);
      oval(0,0,9,8,ink);oval(0,-1,8,7,'#938378');oval(-1,-3,6,5,'#c7bca1');
      rect(-4,3,9,6,'#a69b88');rect(-3,4,6,3,'#d7c6a9');
      for(const d of [-1,1]){
        oval(d*4,0,2.4,2.6,'#191620');rect(2*d,6,1,3,'#41333a');
      }
      diamond(0,3,1.5,ink,2);c.restore();
    }
    function web(x,y,size){
      const fans=[[.02,1],[.28,.8],[.66,.66],[.82,.3],[1,.03]];
      c.save();c.translate(x,y);
      for(const [i,[a,b]] of fans.entries()){
        line(0,0,a*size,b*size,'#a0b7cc8e');
        if(!i)continue;
        const [u,v]=fans[i-1];
        for(let r=9;r<size;r+=12){
          const x1=(a+u)*r*.43,y1=(b+v)*r*.43;
          line(a*r,b*r,x1,y1,'#bcc4df69');line(x1,y1,u*r,v*r,'#bcc4df69');
        }
      }
      c.restore();
    }
    function crag(x,y,h){
      const w=h*.28,d=rnd(13)-6;
      poly('#100d1c',x-w,y,x-w*.62,y-h*.52,x+d,y-h,x+w,y-h*.32,x+w,y,x,y+w*.42);
      poly('#4a2634',x-w+2,y,x-w*.6,y-h*.52,x+d,y-h,x-2,y-h*.38,x,y+w*.35);
      poly('#261826',x+d,y-h,x+w-2,y-h*.33,x+1,y+w*.25,x-2,y-h*.38);
      line(x-w*.62,y-h*.52,x+d,y-h,'#b34c43',2);
      line(x+d,y-h,x+w,y-h*.32,'#672d37');
      for(let j=0;j<4;j++)diamond(x-w+rnd(w*2),y-rnd(9),2,'#de6842',3);
    }
    // Tables, curtains and wall fittings are painted only on the first visit.
    // Visitors and moving props share the other rooms' clock, even on the map.
    // All heights are measured from the floor. Dining animation, dice and
    // mugs use the same surface height as the corresponding furniture.
    const walnut=['#935d3d','#65392c','#391f28'],bronze=['#efc37f','#ad7043','#684131'];
    function oakTable(x,y,w,d,h,cloth,dir=1,bar=false){
      const m=ydOfficeMesh(c,x,y,1,dir),a=w*.39,b=d*.39;
      const small=h<25,f=small?4:8,r=small?2:5;
      oval(x,y+3,(w+d)*.47,(w+d)*.18,'#090815ad');
      for(const s of [-1,1]){
        for(const t of [-1,1]){
          m.box(s*a,t*b,0,f,f,h-r,walnut);
          m.box(s*a,t*b,1,f+2,f+2,r,walnut);
          m.box(s*a,t*b,r+1,f+1,f+1,2,bronze);
        }
        m.box(s*a,0,h*.32,f*.66,2*b,3,walnut);
      }
      m.box(0,0,h*.32,2*a,f*.7,3,walnut);
      if(bar){
        // Recessed panels, pilasters and a brass foot rail on the serving side.
        m.box(0,0,3,2*a,2*b,h-9,walnut);
        for(let j=0;j<4;j++){
          const u=(j-1.5)*a/2;
          m.box(u,b+1,9,a/2-4,2,h-23,['#4a2630','#482127','#321924']);
          m.box(u,b+2,11,a/2-8,2,h-27,walnut);
          m.cylinder(u,b+4,h-19,2,3,bronze);
        }
        for(const u of [-a,0,a])m.box(u,b,6,3,19,3,bronze);
        m.box(0,b+9,6,2*a+5,3,3,bronze);
      }
      m.box(0,0,h-r-5,w-6,d-6,5,walnut);
      m.box(0,0,h-r-1,w-4,d-4,2,bronze);
      m.box(0,0,h-r,w,d,r,walnut);
      const n=Math.max(3,R(d/10));
      for(let j=1;j<n;j++){
        const v=d*(j/n-.5);
        m.line([-w/2,v,h],[w/2,v,h],'#59342b');
        m.line([w/2,v,h],[w/2,v,h-r],'#271724');
      }
      m.line([-w/2,d/2,h],[w/2,d/2,h],'#d49156');
      m.line([w/2,d/2,h],[w/2,-d/2,h],'#af7146');
      if(cloth){
        const edge=small?5:12;
        m.box(0,0,h,w-edge,d-edge,1,bronze);
        m.box(0,0,h+1,w-edge-3,d-edge-3,0,[cloth]);
      }
      if(!small)for(const u of [-1,1])for(const v of [-1,1]){
        m.box(u*(w/2-3),v*(d/2-3),h-r,7,7,r+1,bronze);
        m.cylinder(u*(w/2-3),v*(d/2-3),h+1,1.4,1,walnut,6);
      }
    }
    function paddedSeat(x,y,scale,cloth){
      const m=ydOfficeMesh(c,x,y,scale);
      oval(x,y+2,19*scale,9*scale,'#090714bd');
      for(const a of [-6,6])for(const b of [-6,6]){
        m.box(a,b,0,4,4,19,walnut);
        m.box(a,b,2,5,5,2,bronze);
      }
      m.cylinder(0,0,17,12,4,walnut);
      m.cylinder(0,0,21,13,2,bronze);
      m.cylinder(0,0,23,12,3,[cloth,kSh(cloth,.72),kSh(cloth,.55)]);
      m.cylinder(0,0,26,10,1,[kSh(cloth,1.12),cloth,cloth]);
    }
    function wingChair(x,y,dir,scale=1){
      const m=ydOfficeMesh(c,x,y,scale,dir),plush=['#a74845','#80273a','#541c2e'];
      oval(x,y+4,53*scale,23*scale,'#0e0716a4');
      for(const u of [-19,19])for(const v of [-19,19]){
        m.box(u,v,0,7,7,15,walnut);m.box(u,v,2,8,8,3,bronze);
      }
      m.box(0,0,10,44,48,7,walnut);
      m.box(-20,0,15,8,50,62,walnut);
      m.box(-15,0,18,4,44,57,bronze);
      m.box(-13,0,18,5,41,54,plush);
      for(let i=0;i<4;i++)for(let j=-1;j<2;j++){
        const v=j*12+i%2*4-2,z=33+i*11;
        for(const s of [-1,1])m.line([-10,v-5,z],[-10,v,z+s*5],'#431729');
        m.box(-10,v,z,2,2,2,bronze);
      }
      m.box(-20,0,77,10,55,3,bronze);
      for(const v of [-22,22]){
        m.box(-19,v,18,7,7,65,walnut);
        m.cylinder(-19,v,82,4,4,bronze);
        m.box(0,v,14,42,6,20,plush);
        m.box(20,v,12,6,7,25,walnut);
        m.box(1,v,34,46,9,3,bronze);
        m.box(1,v,37,44,8,3,plush);
        if(v<0){
          m.box(5,0,17,38,38,7,plush);
          m.box(5,0,24,36,36,1,['#ae4a4b',...plush.slice(1)]);
        }
      }
    }
    function keg(x,y,r){
      const m=ydOfficeMesh(c,x,y),iron=['#8c7460','#483d43','#231d2b'],wood=['#855337','#80482f','#492832'];
      oval(x,y+3,r+7,r*.48,'#0806128a');
      const a=r*.66,h=r*1.52;
      m.cylinder(0,0,0,a,h,wood,14);
      m.cylinder(0,0,h*.2,a+1,h*.6,wood,14);
      for(let i=0;i<7;i++){
        const u=Math.cos(i*.449-.54)*(a+1),v=Math.sin(i*.449-.54)*(a+1);
        m.line([u,v,1],[u,v,h-1],'#35212a');
      }
      for(const z of [.06,.26,.7,.9])m.cylinder(0,0,z*h,a+2,3,[null,iron[1],iron[2]],14);
      m.cylinder(0,0,h,a,2,bronze,14);m.cylinder(0,0,h+2,a-2,1,wood,14);
      for(const i of [-1,0,1])m.line([-a*.72,i*4,h+3],[a*.72,i*4,h+3],'#331e28');
      m.box(a,0,h*.38,6,7,7,bronze);m.box(a+4,0,h*.42,7,3,3,bronze);
    }
    function commonRoom(kind,t,owned){
      const cook=kind==='kitchen',bar=kind==='tavern',play=kind==='games',gym=kind==='sports';
      const hosts=ydHosts381[kind];
      const cast=(x,y,side,pose,n)=>{
        const slot=hosts.indexOf(n);
        // A live visitor is already drawn by the world depth pass.
        if(slot<0&&clock?.break381)return;
        const fallback=clock?.hosts381||ydExhibitionRooms('den').flatMap(h=>h.items).filter(k=>!owned||owned.has(k));
        const name=fallback[(slot<0?2:slot)%fallback.length]||'goblin';
        const size=ydOfficeHeight38(clock?.roomScale38);
        const id='staff'+n,acting=clock?.talk?.actor===id;
        const member=clock?.people?.get(id);
        if(t<member?.habitUntil&&t<member.next)pose=member.job==='watch'?'idle':member.job;
        if(acting){pose=clock.talk.pose;clock.bubble={x,y:y-size,line:clock.talk.line}}
        const paint=()=>actor(name,x,y,size,side,t,pose,n);
        paint();fronts.push({x,y,h:size+18,r:45,paint});
      };
      const oak='#643729',dark='#331e28',cream='#ffe4ac',silver='#a7abb9';
      // The large tables must occlude the rear actors. Cache their meshes
      // separately so their joinery is rendered once, not every frame.
      function frontTable(){
        if(!commonRoom.front){
          const layer=document.createElement('canvas'),out=c;
          c=furnishing(layer,232,182);c.translate(-204,-175);
          try{
            if(bar)oakTable(320,282,123,83,50,'#753a2c',1,true);
            else oakTable(320,303,95,95,42,'#244437');
          }finally{c=out}
          commonRoom.front=layer;
        }
        const paint=()=>c.drawImage(commonRoom.front,204,175,232,182);
        paint();fronts.push({x:320,y:bar?282:303,r:116,h:130,paint});
      }
      const metal='#775145';
      function mug(x,y){
        oval(x+7,y-7,5,6,gilt);oval(x+7,y-7,3,4,dark);
        rect(x-7,y-15,14,15,oak);rect(x-4,y-15,2,14,'#b97d48');
        for(const dy of [-13,-3])rect(x-7,y+dy,14,2,gilt);
        for(let j=0;j<3;j++)oval(x+j*5-5,y-15-(j%2)*2,4,3,cream);
        rect(x+3,y-14,3,5,cream);
      }
      function stars(x,y){
        for(let j=0;j<3;j++){
          const a=t*3+j*2.094,b=x+cos(a)*22,v=y+sin(a)*6;
          diamond(b,v,5,gilt,3);diamond(b,v,2,cream,6);
        }
      }
      // Each ydOfficeArt closure is owned by a single physical room.
      if(commonRoom.kind!==kind){
        commonRoom.front=null;
        const layer=document.createElement('canvas'),out=c;
        c=furnishing(layer,496,308);c.translate(-72,-92);
        try{
          if(cook||!bar&&!play&&!gym){
            // The kitchen has an iron range. The lounge has a carved mantel.
            glow(320,216,96,'#ff912a89');
            const stone=['#8c7469','#654a47','#45323d'];
            for(const d of [-1,1]){
              const m=ydOfficeMesh(c,320,204,1,d);
              m.box(18,-13,0,60,28,12,stone);
              m.box(13,-28,11,45,7,69,['#191520','#25171e','#2e1e21']);
              for(let j=0;j<5;j++){
                m.box(32,-12,11+14*j,17,28,13,stone);
                m.box(32,-12,23+14*j,18,29,2,['#a28773','#8e7366','#594751']);
              }
              m.box(17,-13,81,57,31,9,walnut);
              m.box(17,-13,90,59,32,3,bronze);
              for(let u=0;u<3;u++)m.box(6+u*7,0,12,3,3,15,['#9a6956',metal,dark]);
              m.box(14,0,19,30,3,3,walnut);
            }
            skull(320,115,1.2);
            if(cook){
              for(let d of [-1,1]){
                const x=320+d*144;
                oakTable(x,252,59,43,43,null,-d);
                for(let j=-1;j<=1;j++){
                  const a=x+j*17;
                  line(a,142,a,163,silver,2);
                  oval(a,167,8,j===0?13:9,ink);
                  oval(a-1,165,7,j===0?11:8,j===0?brass:'#66707f');
                  rect(a-4,160,2,6,gilt);
                }
                line(x-27,142,x+28,142,brass,3);
              }
              keg(124,290,18);keg(521,282,22);
            }else{
              for(let d of [-1,1]){
                const x=320+110*d;
                wingChair(x,282,-d);
              }
              oakTable(320,329,56,56,30,'#5e3038');mug(303,299);
            }
          }else if(bar){
            for(const d of [-1,1]){
              const x=320+132*d;
              keg(x,241,28);keg(x+d*48,264,25);keg(x+d*91,285,22);
              keg(x+d*27,211,21);
              for(let i=0;i<3;i++){
                const y=340-Math.abs(i-1)*15,a=320+d*(58+i*30);
                paddedSeat(a,y,.94,'#802d40');
              }
            }
            // Twin wall shelves follow the angle of the stonework.
            for(const d of [-1,1]){
              const m=ydOfficeMesh(c,320,146,1,d);
              m.box(36,-4,0,70,6,47,walnut);
              m.box(36,4,0,71,16,5,walnut);m.box(36,4,5,71,17,2,bronze);
              m.box(36,4,44,71,16,5,walnut);
              for(const u of [3,69])m.box(u,5,6,5,16,39,walnut);
              for(let i=0;i<5;i++){
                const u=12+i*12,h=14+i%3*3,k=['#955244','#4a865d','#497794'][i%3];
                m.cylinder(u,5,7,4,h,[kSh(k,1.25),k,kSh(k,.61)],8);
                m.cylinder(u,5,7+h,2,8,[kSh(k,1.25),k,kSh(k,.72)],8);
                m.cylinder(u,5,15+h,2,3,bronze,8);
                m.line([u,9,11],[u,9,5+h],cream);
              }
            }
          }else if(play){
            for(let d of [-1,1]){
              const x=320+d*177;
              oakTable(x,259,46,40,40,'#273949',-d);
              for(let j=-2;j<=2;j++)box(x+j*9,217+Math.abs(j),7,8+(j+2)*3,gilt,brass,metal);
              keg(x+d*42,298,19);
            }
            // Paired seats in the alcove behind the board.
            for(const d of [-1,1])wingChair(320+28*d,222,-d,.79);
          }else{
            for(let d of [-1,1]){
              const x=320+186*d,col=d<0?'#ac3b38':'#42759e';
              const m=ydOfficeMesh(c,x,293,1,-d),team=[gilt,col,kSh(col,.55)];
              for(let j=-3;j<=3;j++)m.line([-11,j*6,0],[-11,j*6,71],'#d7c5a475');
              for(let j=0;j<=7;j++)m.line([-11,-18,j*10],[-11,18,j*10],'#d7c5a475');
              for(const v of [-20,20]){
                m.box(0,v,0,26,5,4,walnut);
                m.box(10,v,0,6,6,74,team);m.box(10,v,63,7,7,5,bronze);
                m.box(-11,v,0,4,4,72,walnut);m.box(0,v,70,25,5,4,walnut);
                for(let j=0;j<5;j++)m.line([-10,v,8+j*13],[9,v,8+j*13],'#d7c5a475');
                diamond(...m.point(10,v,78),6,gilt,10);
              }
              m.box(10,0,72,7,48,7,team);
              for(let j=0;j<4;j++)diamond(...m.point(-10,0,33+j*9),4,col,5);
            }
            for(let i=0;i<2;i++)oval(320,296,73-4*i,34-2*i,i===0?gilt:'#452c3b');
            for(let j=0;j<14;j++)rect(319,239+j*9,3,6,'#edc586');
          }
          projection(()=>{
            if(cook){
              prop('meat',173,205,1.38);prop('bucket',200,217);
              prop('shroom',453,206,1.24);prop('bottles',484,213);
              prop('sack',146,315,1.3);prop('bowl',478,324,1.2);
            }else if(gym){
              prop('rack',221,217,1.4);prop('target',433,217,1.21);prop('shield',239,227);
              prop('drum',294,377);prop('ball',365,389);
            }else if(play){
              prop('candelabra',169,211);prop('candelabra',469,211);
              prop('blocks',241,352);prop('books',396,357);
            }else if(bar){
              prop('bottles',141,176);prop('bottles',497,175);prop('bucket',158,304);
            }else{
              prop('books',321,298);prop('vase',349,300);
              for(const d of [-1,1]){
                prop('candelabra',320+d*197,280,1.46);prop('books',320+d*212,301,1.4);
              }
            }
          });
        }finally{c=out}
        commonRoom.layer=layer;commonRoom.kind=kind;
      }
      c.drawImage(commonRoom.layer,72,92,496,308);
      // The central moving pieces are separate below. The wall-side tables,
      // barrels, seats and posts get an exact alpha crop from the static pass.
      if(!commonRoom.sides){
        commonRoom.sides=ydFurniture38('club',kind).filter(([x,y])=>x!==320||y===197||kind==='lounge')
          .map(([x,y,r])=>({x,y,r,h:99,paint:()=>{
            c.save();c.beginPath();c.rect(x-r,y-90,2*r,90+r/2);c.clip();
            c.drawImage(commonRoom.layer,72,92,496,308);c.restore();
          }}));
      }
      fronts.push(...commonRoom.sides);
      if(cook||kind==='lounge'){
        for(let j=-1;j<=1;j++)fire(320+13*j,191,t+2*j,1.44-Math.abs(j)*.5);
        glow(320,189,90,'#ff903c59');
      }
      if(cook){
        fronts.push({x:320,y:300,r:64,h:90,paint:()=>{
          oval(320,277,51,43,ink);oval(320,256,54,21,ink);
          for(const d of [-1,1])line(320+54*d,234,320+58*d,311,ink,5);
          line(265,235,373,235,ink,4);
        }});
        // The apprentice pitches in a mushroom. The soup pitches it back.
        const u=t%7,q=ease((u-.8)/1.2),r=ease((u-3.4)/.8);
        cast(238,304,1,u<1.6?'attack':u>4&&u<5.4?'hurt':'work',13);
        cast(401,306,-1,u>3.6&&u<5.6?'cheer':'eat',16);
        glow(320,309,95,'#ff78425c',.48);
        for(let j=-2;j<=2;j++)fire(320+j*15,311,t+j,.81);
        for(const d of [-1,1]){
          line(320+54*d,234,320+58*d,311,oak,5);
          line(320+54*d,235,320+58*d,311,brass);
        }
        line(265,235,373,235,ink,4);line(265,235,373,235,brass);
        for(let j=0;j<4;j++)oval(320,235+j*5,3,4,silver);
        oval(320,276,51,44,ink);oval(318,277,47,39,'#433644');oval(309,272,32,28,'#62474a');
        for(let j=-3;j<=3;j++)rect(318+12*j,290-j*j,4,4,brass);
        oval(320,256,54,21,brass);oval(320,256,50,18,ink);oval(320,257,46,15,'#799046');
        line(294,257,346,263,cream,4);for(let d of [-1,1])for(let j of [-2,2])oval(321+26*d,261+3*d+j,4,4,cream);
        for(let j=0;j<15;j++){
          const v=(t*.56+j*.25)%1,x=320+35*sin(j*77);
          oval(x,260+cos(j)*8,4,2,j%2?'#c86b33':'#d0ca67');
          oval(x,253-v*48,3+v*5,4+v*4,'#c4f09536');
        }
        if(u<2||u>3.4&&u<5.4){
          const p=u<2?q:1-r,x=253+p*65,y=(u<2?267:237)+p*(u<2?-13:17)-sin(p*Math.PI)*86;
          rect(x-2,y,6,10,cream);oval(x,y,11,6,'#c0373e');rect(x-4,y-4,4,3,cream);
        }
        if(u>4.2&&u<5.4)stars(239,221);
        for(const d of [-1,1])dish(320+d*58,340,0);
        // The apprentice paces beside the stove. Leave the pass clear for serving.
        cast(202+32*sin(t),336,cos(t)>0?1:-1,'walk',21);
      }else if(bar){
        // An overenthusiastic pour. The tankard overshoots the bar.
        const u=t%6,v=ease((u-1)/2.3),fall=ease((u-3.3)/.45);
        cast(262,232,1,u<1.6?'attack':u>3.5?'panic':'work',17);
        cast(439,303,-1,u>3.4&&u<5?'hurt':'talk',21);
        frontTable();
        for(let j=0;j<3;j++)mug(298+j*22,209+j*4);
        dish(337,253,0);skull(267,235,.76);const x=274+147*v,y=232+fall*30;
        if(u<4)mug(x,y);
        if(u>=3.3&&u<4.4)for(let j=0;j<16;j++){
          const a=(u-3.3);rect(422+a*cos(j)*43,245-a*98+137*a*a+sin(j)*9,4,4,j%2?gilt:cream);
        }
        if(u>3.5&&u<5)stars(439,219);
        cast(226,325,1,u>3.5?'cheer':'eat',15);
        dish(245,333,0);mug(263,343);
      }else if(play){
        const u=t%7,q=ease((u-1)/1.9),loss=u>3.1&&u<5.8;
        cast(321,208,1,loss?'talk':'sit',22);
        frontTable();
        for(let i=0;i<8;i++)for(let j=0;j<8;j++)diamond(320+(i-j)*7,234+(i+j)*3.5,7,(i+j)%2?dark:'#c9ae76');
        for(const d of [-1,1]){
          for(let j=0;j<5;j++){
            const x=320+d*(27-j*5),y=254+d*(9-j*4);
            oval(x,y,5,2,ink);rect(x-2,y-9,5,9,d<0?'#b2494a':'#d6dac2');
            oval(x,y-9,4,3,d<0?'#f47555':'#fff6bb');
          }
        }
        cast(217,298,1,loss?'cheer':u<1.9?'attack':'idle',13);
        cast(421,298,-1,loss?'hurt':'talk',18);
        for(let j=0;j<2;j++){
          const x=255+q*93+j*22,y=259+j*6-67*Math.abs(sin(q*Math.PI*2))*(1-q);
          box(x,y,13,16,cream,'#ae8662','#7d5442');diamond(x,y-16,3,ink);
          for(let d of [-1,1])rect(x+d*6-1,y-7,3,3,ink);
        }
        if(loss)stars(422,217);
      }else if(gym){
        const u=t%4,q=(u%2)/2,d=u<2?1:-1,x=320+d*(q-.5)*208;
        const b=sin(q*Math.PI);
        cast(320,215,d,b>.85?'cheer':'talk',23);
        for(const s of [-1,1]){
          const kick=(s===d?q>.78:q<.19),a=320+s*(124+16*b);
          cast(a,305,-s,kick?'attack':'run',17+s);
        }
        oval(x,294,16-8*b,6-3*b,'#140c1aae');
        c.save();c.translate(x,271-62*b);c.rotate(d*q*2*Math.PI);skull(0,0,1.5);c.restore();
      }else{
        // A bedtime story. The listener dozes off and wakes at the scary part.
        const u=t%10,sleep=u>3&&u<8;
        cast(216,258,1,u>7.6&&u<8.7?'cast':'talk',20);
        cast(426,258-(u>8&&u<9?sin((u-8)*Math.PI)*26:0),-1,sleep?'sleep':u>8&&u<9?'panic':'sit',13);
        for(const d of [-1,1]){
          c.save();c.transform(d,-.27,0,1,232,229);
          rect(0,-11,25,24,oak);rect(0,-9,24,19,cream);
          for(let j=0;j<4;j++)rect(4,-6+j*4,15,1,brass);c.restore();
        }
        for(let j=0;j<2&&sleep;j++){
          const q=(t*12+j*18)%36,x=438+q/2,y=194-q;
          line(x,y,x+8,y,gilt,2);line(x+8,y,x,y+8,gilt,2);line(x,y+8,x+8,y+8,gilt,2);
        }
        if(u>8&&u<9)stars(427,153);
        cast(423,323,-1,sleep?'sleep':'sit',16);
      }
    }
    function dish(x,y,u){
      oval(x,y+3,14,5,ink);oval(x,y,12,7,'#705246');oval(x,y-3,14,5,'#b78869');
      oval(x,y-4,12,4,'#432633');
      if(u>=11 && u<=16)return;
      if(theme==='undead'){
        oval(x,y-6,9,3,'#659585');glow(x,y-8,20,'#8bdacc4b');
        for(let j=0;j<3;j++)oval(x-5+j*5,y-7-j,2,2,'#b0e1ca');
      }else if(theme==='beast'){
        for(let j=0;j<3;j++){
          const a=x+6*j-6;
          oval(a,y-7-j,4,4,'#c7ab7c');oval(a-1,y-9-j,1,1,'#fce2b1');
        }
      }else {
        oval(x,y-7,8,5,theme==='demons'?'#d35432':'#973f31');
        line(x+4,y-7,x+12,y-15,'#ecd399',3);rect(x+13,y-16,3,4,'#f4e3bf');
      }
    }
    // Same materials, relief meshes, furnishing and optics as a playable room.
    // The diorama uses five masonry bays against ten half-size path tiles.
    const T=58.4/R2;
    let interior,table;
    function projection(draw) {
      // As in the wall stamp renderer, no room reads from or writes to fl.
      // Scope the transform to this synchronous offscreen render, including
      // the auxiliary prop context and the subviewport origin.
      const saved=[ctx,rc,SP,CP,DPR,OX,OY,cam.s,cam.ox,cam.oy];
      c.save();
      try {
        ctx=rc=c;SP=.5;CP=Math.sqrt(.75);DPR=1;OX=OY=0;
        // faceMap and floorT set absolute transforms. Give them the same
        // origin and density as the rest of the room, not the whole display.
        if(c.canvas===ground){DPR=grid.scale;OX=-grid.x/DPR;OY=-grid.y/DPR}
        else {
          const m=c.getTransform();DPR=m.a;OX=m.e/DPR;OY=m.f/DPR;
        }
        cam.s=T;cam.ox=vX(0,0)*T-320;cam.oy=vY(0,0,0)*T-145;
        draw();
      } finally {
        c.restore();
        [ctx,rc,SP,CP,DPR,OX,OY,cam.s,cam.ox,cam.oy]=saved;
      }
    }
    const fit={
      site:['armory',0,'cell','banner','cell','cell'],
      kitchen:['goblin',2,'flasks','pipe','glass','flasks'],
      tavern:['cellar',0,'flasks','banner','glass','flasks'],
      games:['gallery',1,'banner','glass','books','mask'],
      sports:['barracks',3,'arms','banner','cell','arms'],
      lounge:['library',2,'books','glass','banner','books'],
      album:['library',1,'glass','books','books','banner'],
      watch:['barracks',2,'arms','banner','glass','arms'],
      study:['library',2,'books','glass','books','banner'],
      green:['goblin',3,'arms','glass','banner','flasks'],
      beast:['spider',1,'bones','banner','glass','mask'],
      undead:['haunt',2,'bones','glass','bones','banner'],
      demons:['abyssgate',0,'mask','glass','banner','bones'],
      steel:['armory',1,'arms','glass','banner','arms'],
      iron:['prison',0,'cell','banner','glass','cell'],
      alchemy:['lab',3,'flasks','pipe','glass','flasks'],
      mirrors:['gallery',2,'relics','glass','banner','glass'],
      relics:['ossuary',2,'bones','banner','glass','relics'],
      hoard:['cellar',0,'relics','glass','cell','banner'],
      armory:['barracks',3,'arms','banner','glass','arms'],
      ritual:['sanctuary',2,'mask','glass','banner','relics'],
      lairs:['nursery',3,'books','banner','glass','bones'],
      workshop:['forge',0,'arms','pipe','glass','mask'],
      tombs:['graveyard',1,'bones','banner','glass','mask'],
      grotto:['bats',2,'mask','glass','banner','flasks'],
      blueprints:['library',1,'books','glass','banner','books'],
      chronicle:['library',2,'banner','books','glass','relics']
    };
    function floorPath(){
      const {back:[x,y],chord:w}=foot;
      c.beginPath();c.moveTo(x+w,y+w/2);c.lineTo(x-w,y+w/2);
      for(const p of foot.lip)c.lineTo(...p);
      c.closePath();
    }
    function fascia(lip=foot.lip,gates=portalSides){
      for(let j=1;j<lip.length;j++){
        const [x,y]=lip[j-1],[u,v]=lip[j],w=u-x;
        c.save();c.transform(1,(v-y)/w,0,1,x,y);
        // Keep the entire threshold open in edge/depth coordinates. The
        // bridge projects an extra pixel outwards per pixel of wall depth.
        const s=j===1?-1:j===lip.length-1?1:0;
        if(s&&gates.includes(s)){
          const centre=foot.gate(s,1).x-x,half=1.5*29.2;
          const l=centre-half,r=centre+half;
          c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.lineTo(l+(s<0?-36:0),36);c.lineTo(0,36);
          c.closePath();c.moveTo(r,0);c.lineTo(w,0);c.lineTo(w,36);c.lineTo(r+(s>0?36:0),36);
          c.closePath();c.clip();
        }
        const side=v<y?1:0,blocks=Math.max(1,R(w/29.2));
        c.fillStyle='#0c0c14';c.fillRect(0,0,w+.3,36);
        for(let z=0;z<3;z++){
          const fill=[['#2e2c39','#252431'],['#201e2b','#191824'],['#151523','#10101c']][z][side];
          for(let i=0;i<blocks;i++){
            const start=R(i*w/blocks),span=R((i+1)*w/blocks)-start-1;
            rect(start,z*12+1,span,11,fill);
            rect(start,z*12+1,span,1,['#514a5a','#332f40','#242330'][z]);
          }
        }
        c.restore();
      }
    }
    function floor() {
      const [rk,v]=fit[theme]||fit.study;
      interior=ydInterior({rk,x0:0,x1:4,y0:0,y1:4,cx:seed%61,cy:seed%7});
      interior.v=v;
      // Use the ordinary room level here. The household colour comes from
      // the corresponding dungeon family, not the player's last campaign.
      const tone=DUNGEON_INKS[theme==='demons'||theme==='workshop'?2:
        ['undead','grotto','beast','alchemy'].includes(theme)?1:0];
      const {a,b,back}=foot;
      c.save();floorPath();c.clip();
      c.transform(58.4,29.2,-58.4,29.2,...back);
      c.fillStyle=tone.top;c.fillRect(0,0,a,b);
      for(let i=0;i<a;i++)for(let j=0;j<b;j++) {
        c.drawImage(ydStone('floor',tileHash(i+seed%73,j)),i,j,1,1);
      }
      c.drawImage(ydCarpet(interior),0,0,a,b);
      interior.floor=null; // Only the flattened room needs to stay resident.
      c.restore();
      if(mode==='club')rug(320,294,152,trim);
      if(mode==='study')rug(320,294,194,'#501f31');
      if(['hoard','steel','blueprints','relics'].includes(theme))rug(320,291,138,trim);
    }
    // The hall of memory continues the study's floor between the front
    // bridges. A low balustrade closes the two sides that face the bridges.
    function hallPath(){
      c.beginPath();for(const p of foot.hall)c.lineTo(...p);c.closePath();
    }
    function memoryHall(){
      const {hall}=foot,{near,far,centre}=ydMemoryHall,t=29.2;
      fascia([hall[2],hall[3],hall[4],hall[5]],[]);
      const tone=DUNGEON_INKS[0];
      c.save();hallPath();c.clip();
      c.save();c.transform(58.4,29.2,-58.4,29.2,...foot.back);
      c.fillStyle=tone.top;c.fillRect(3.5,3.5,5,5);
      for(let i=3;i<8;i++)for(let j=3;j<8;j++)c.drawImage(ydStone('floor',tileHash(i+seed%73,j+31)),i,j,1,1);
      c.restore();
      const y=291+t*centre;
      rug(320,y,172,'#5a2f2c');
      for(const {x,y} of ydMemoryCases)glow(x,y,58,'#09081466',.5);
      hallPath();c.strokeStyle='#241c26';c.lineWidth=9;c.stroke();
      hallPath();c.strokeStyle='#b98a55';c.lineWidth=4;c.stroke();
      c.restore();
      const m=ydOfficeMesh(c,320,291),stone=['#8c7f7b','#4d4653','#37323f'],cap=['#a99a8c','#6d5f60','#4b434c'],gold=['#efc37f','#ad7043','#684131'];
      function rail(side){
        const at=(u,v,z,w,d,h,k)=>side<0?m.box(u,v,z,w,d,h,k):m.box(v,u,z,d,w,h,k);
        const a=5.35*t,b=(far-.95)*t,u=near*t,mid=(a+b)/2;
        at(u,mid,0,7,b-a,5,stone);
        for(let j=1;j<7;j++)at(u,a+(b-a)*j/7,5,4,4,11,cap);
        at(u,mid,16,8,b-a,4,cap);
        for(const v of [a,b]){
          at(u,v,0,15,15,4,cap);at(u,v,4,11,11,26,stone);at(u,v,28,13,13,2,gold);at(u,v,30,15,15,4,cap);
          const [x,y]=side<0?m.point(u,v,34):m.point(v,u,34);
          m.cylinder(side<0?u:v,side<0?v:u,34,5,4,gold);
          candles.push([R(x),R(y)-5]);
        }
      }
      rail(1);rail(-1);
    }
    function wall(s) {
      const a=interior,m=ydMoulding(a), h=1.61;
      // The five bays follow the length of their particular wall. The
      // entrance itself is a fixed-width stamp, centred on the bridge.
      const k=(s>0?foot.a:foot.b)/5,x0=(5-foot.a)/2,y0=(5-foot.b)/2;
      function F(j){
        const E=s<0,x=x0+(E?0:j*k),y=y0+(E?j*k:0);
        const f=wallFrame(E?x-1:x,E?y:y-1,E?'E':'S');
        return {E,P:(u,d,z)=>f.P(u*k,d,z),W:(u,d)=>f.W(u*k,d),
          box:(u,d,w,...args)=>f.box(u*k,d,w*k,...args),
          plane:(d,z0,z1)=>E?faceMap(x+d,y,x+d,y+k,z0,z1):faceMap(x,y+d,x+k,y+d,z0,z1)};
      }
      const [,,first,second,third,last]=fit[theme]||fit.study;
      const bays=[first,second,doorway(s)?'door':'glass',third,last];
      if(s>0) {
        [bays[1],bays[3]]=[bays[3],bays[1]];
        if(bays[0]==='arms'||bays[0]==='bones')bays[0]='banner';
      }
      const stone=DUNGEON_INKS[theme==='demons'?2:theme==='undead'?1:0];
      for(let j=0;j<5;j++) {
        const f=F(j);
        c.save();f.plane(0,0,h);
        c.fillStyle=s===1?stone.s:stone.e;c.fillRect(-.01,0,1.02,1);
        c.drawImage(ydStone('wall',tileHash(seed%19+j,s)),0,0,1,1);c.restore();
        f.box(.5,.02,1.01,.12,.12,0,...m.shadow);
        f.box(.5,.04,1.02,.105,.04,.12,...m.bright);
      }
      for(let j=0;j<5;j++) {
        const f=F(j),role=bays[j],p={a,role,i:j,face:f.E?'E':'S'};
        if(role==='door') {
          drawPortal(s,false,'arch');
        } else if(role==='glass'){
          ydGlass(f,h,p);
          const [x,y]=f.P(.5,.03,.69);
          c.save();c.globalCompositeOperation='lighter';
          const g=c.createLinearGradient(x,y,x-s*80,y+128);
          g.addColorStop(0,a.glass+'34');g.addColorStop(.85,a.glass+'0f');g.addColorStop(1,a.glass+'00');
          for(const d of [-11,0,9])poly(g,x+d,y+d*s*.5,x+d+5,y+(d+5)*s*.5,x-s*74+d*2,y+135,x-s*87+d*2,y+135);
          c.restore();
        } else if(role==='mask')ydGargoyle(f,h,m,T);
        else if(role==='banner')ydStandard(f,h,p);
        else if(role==='cell'||role==='pipe')ydWallFurniture(f,p,h,T);
        else if(mode==='archive' && j===0 && s<0) {
          c.save();c.transform(s,.5,0,1,...foot.back);c.translate(29*k,0);c.scale(.67,.85);
          mapBoard(0);c.restore();
        }else ydShelf(f,h,{...p,a:{...a,shelf:role}});
        if(role!=='door')ydArch(f,h,m,T,true,role!=='banner');
        f.box(.5,-.009,1.016,.138,.072,h-.038,...m.shadow);
        f.box(.5,.016,1.023,.166,.054,h+.029,...m.c);
        f.box(.5,.095,1.011,.023,.022,h+.032,...m.metal);
        for(let l=0;l<3;l++)f.box((l+.5)/3,.022,.315,.158,.016,h+.082,...(l===1?m.shadow:m.c));
      }
      for(let j=0;j<=5;j++){
        if(j===0&&s===1||doorway(s)&&(j===2||j===3))continue;
        const f=F(Math.min(4,j)),u=j===5?.96:0;
        const large=j===0||j===5;
        ydPier(f,u,h,m,T,large,true);
        if((j===1||j===4)&&!(mode==='study'&&j===1)){
          const [x,y]=f.P(u,.17,.98);
          lights.push([R(x),R(y)]);
        }
      }
    }
    function prop(id,x,y,scale=1,flip=false) {
      const f=PROP[id];
      if(!f)return;
      c.save();c.translate(x,y);c.scale(flip?-scale:scale,scale);c.translate(-320,-145);
      f({x:0,y:0,s:1,v:seed%4,seed:seed%113},T,1.2);
      c.restore();
    }
    // An angled return joins the rear walls in vaulted chambers. Below
    // ground the same face is a seam of fractured rock instead of dressed
    // masonry. Both are part of the footprint even on the building site.
    function returnWall(){
      const {chord:w,back:[x,y],wild}=foot;
      if(!w)return;
      const base=y+w/2;
      lights=lights.filter(([a])=>Math.abs(a-x)>w+8);
      c.save();c.translate(R(x),R(base));
      const m=ydMoulding(interior);
      if(wild){
        const edge='#6b5c71',left='#443a4a',right='#261f34';
        rect(-w,-106,2*w,108,'#181427');
        for(let j=0;j<9;j++){
          const a=R(-w+2*w*j/9),b=R(-w+2*w*(j+1)/9),u=R((a+b)*.5);
          const h=100+Math.floor(Math.abs(Math.cos(j*2.35+w))*37);
          poly(right,a,-h+23,u,-h,b,-h+9,b,-6,u,-1,a,0);
          poly(left,a,-h+23,u,-h,u+3,-h*.67,u-2,-21,a,-5);
          poly(edge,a,-h+23,u,-h,b,-h+9,u+1,-h+16);
          line(u,-h+1,b,-h+9,'#978196',2);
          poly('#171522',a,-6,a+2,-54,u,-66,u+2,-13,b,-7,u,1);
          poly('#383142',a,-6,a+2,-54,u,-66,u-3,-20);
          if(j%2){
            const color=theme==='demons'?'#ff8b38':theme==='beast'?'#b8a7ee':'#75d9e8';
            line(u,-h+24,u-4,-35,color+'83',2);
            diamond(u-4,-35,4,color,9);
            glow(u-4,-35,33,color+'68');
          }
        }
      }else{
        rect(-w,-120,2*w,123,ink);
        for(let j=0;j<9;j++)for(let i=0;i<6;i++){
          const u=Math.max(-w,-w+(i-(j%2)*.5)*w*.4),v=Math.min(w,-w+(i+1-(j%2)*.5)*w*.4);
          if(v<=u)continue;
          rect(u,-116+j*13,v-u-1,12,m.shadow[1+(i+j)%2]);
          rect(u,-116+j*13,v-u-1,1,m.c[1]);
        }
        rect(-w-1,-130,2*w+2,14,m.c[0]);rect(-w,-117,2*w,5,m.shadow[2]);
        rect(-w,-116,2*w,2,m.metal[1]);rect(-w,-126,2*w,1,m.bright[0]);
        for(let u=-w+3;u<w-5;u+=10)rect(u,-121,7,3,m.c[1]);
        const glass=interior.glass;
        // The two cap stones close the seam with the sloping roof.
        for(const s of [-1,1]){
          const u=s*w;
          box(u,-117,14,9,...m.shadow);box(u,-126,15,4,...m.c);
          box(u,-130,9,5,...m.shadow);box(u,-135,6,2,...m.metal);
          diamond(u,-138,3,m.bright[0],5);
        }
        for(const s of [-1,1]){
          const u=s*(w-4);
          rect(u-5,-113,10,110,m.c[1]);rect(u-3,-111,3,101,m.bright[1]);
          for(const j of [0,20,91,105])rect(u-8,-114+j,16,6,m.c[0]);
        }
        for(const u of [-.47,0,.47]){
          const a=R(u*w),h=u?75:99,r=R(w*.155);
          poly(ink,a-r,-12,a-r,-h+16,a,-h,a+r,-h+16,a+r,-12);
          for(const s of [-1,1]){
            poly(glass+'a6',a+s,-16,a+s,-h+7,a+s*(r-3),-h+18,a+s*(r-3),-16);
            line(a,-h+3,a+s*r,-h+16,m.metal[1],2);
          }
          for(let j=0;j<3;j++)rect(a-r,-28-j*16,2*r,2,ink);
          diamond(a,-h+23,4,'#fff0c1',9);glow(a,-h+24,33,glass+'76',1.45);
        }
        rect(-w,-9,2*w,9,m.shadow[2]);rect(-w,-9,2*w,2,m.metal[0]);
      }
      c.restore();
    }
    function roof(){
      const m=ydMoulding(interior),peak=foot.back[0];
      for(const s of [-1,1]){
        const span=58.4*(s>0?foot.a:foot.b)/5,w=span*5;
        c.save();c.transform(s,.5,-s,.5,peak,27);
        for(let j=0;j<5;j++){
          c.fillStyle='#41455c';c.fillRect(j*span-.5,-20,span+1,19);
          c.drawImage(ydStone('cap',tileHash(seed%19+j,s)),j*span,-20,span,18);
        }
        rect(0,-22,w,2,m.bright[0]);rect(0,-18,w,2,m.shadow[1]);
        rect(0,-6,w,2,m.metal[2]);rect(0,-5,w,1,m.metal[0]);
        c.restore();
        c.save();c.transform(s,.5,0,1,peak,27);
        rect(0,-20,20,19,m.shadow[s===1?1:2]);
        c.restore();
        for(const j of [1,4]){
          if(j===1&&foot.chord)continue;
          const x=peak+s*(j*span+10), y=27+(j*span-10)/2;
          box(x,y,17,4,...m.shadow);box(x,y-4,15,4,...m.c);
          box(x,y-8,11,7,...m.shadow);box(x,y-15,13,3,...m.c);
          oval(x,y-18,8,4,m.metal[1]);oval(x,y-19,7,3,m.metal[0]);
          poly(m.shadow[1],x-6,y-19,x,y-37,x+6,y-19,x,y-16);
          poly(m.c[0],x-6,y-19,x,y-37,x,y-16);
        }
      }
      diamond(peak,17,20,'#444a5c');line(peak-20,17,peak,7,m.bright[0]);line(peak,7,peak+20,17,m.c[0]);
    }
    function dressEdges(){
      const props={
        album:['books','books','candelabra','vase'],
        watch:['shield','rack','target','straw'],
        study:['books','vase','chair','books'],
        green:['straw','bowl','straw','meat'],
        beast:['eggs','cocoon','bones','silk'],
        undead:['skullpile','urn','bonestack','bones'],
        demons:['horns','brimstone','chainpile','meat'],
        steel:['target','rack','tongs','shield'],
        iron:['peg','rack','chainpile','bucket'],
        alchemy:['labtable','gcauldron','flasks','bottles'],
        mirrors:['vase','bust','books','sack'],
        relics:['skullpile','urn','bones','candelabra'],
        hoard:['sack','bust','sack','blocks'],
        armory:['shield','rack','chainpile','tongs'],
        ritual:['bust','urn','books','skullpile'],
        lairs:['teddy','drum','blocks','silk'],
        workshop:['anvil','brazier','ingots','tongs'],
        tombs:['gcross','headstone','bones','bonestack'],
        grotto:['stalag','shroom','silk','eggs'],
        blueprints:['books','bust','chair','books'],
        chronicle:['bust','books','books','urn']
      }[theme]||[];
      for(let i=0;i<4;i++){
        const s=i%2?1:-1;
        const far=i<2;
        if(far&&(mode==='den'||theme==='hoard'||theme==='blueprints'))continue;
        const x=320+s*(far?218:220),y=Math.min(far?266:307,foot.edge(x)-18);
        prop(props[i],x,y,far?1.14:.96,s>0);
      }
    }
    function rug(x,y,w,color) {
      for(let i=0;i<w;i+=4){
        for(let s of [-1,1]){
          let a=x+(w-i)*s,b=y+i/2;line(a,b,a+5*s,b+3,'#866248',2);
        }
      }
      diamond(x,y,w+1,'#130d18');diamond(x,y,w,color);diamond(x,y,w-4,'#b17f4b');
      diamond(x,y,w-7,color);diamond(x,y,w-17,'#ab7945');
      diamond(x,y,w-19,color);
      for(let s of [-1,1])for(let t of [-1,1]){
        for(let i=4;i<w-14;i+=8){
          diamond(x+i*s,y+(w-12-i)*t/2,3,'#c7955b');
        }
        for(let i=12;i<w-26;i+=11){
          let a=x+i*s,b=y+(w-24-i)*t/2;
          line(a,b,a-7*s,b,'#d7a88244');line(a-7*s,b,a-7*s,b-4*t,'#d7a88244');
        }
      }
      for(let i=0;i<w*3;i++){
        let a=rnd(w)-w/2,b=rnd(w)-w/2;
        line(x+a+b,y+(a-b)/2,x+a+b+4,y+(a-b)/2+2,'#200f211f');
      }
      for(let w of [69,65,47,37,32,14]){
        diamond(x,y,w,'#9d6c44');diamond(x,y,w-4,color);
      }
    }
    let studyCases=[];
    function background(next,room,slot=next,footprint=null,showcase=[],kept=null) {
      position=slot;
      theme=room || (next==='den'?'green':next);
      foot=footprint||ydOfficeFootprint(theme);
      [trim,beam]=({
        site:['#443d3c','#f3bd79'],kitchen:['#5c4129','#f9b564'],tavern:['#732c2b','#ffa862'],
        games:['#254645','#9febd8'],sports:['#3b3e50','#f2d89e'],lounge:['#472b49','#c1adec'],
        watch:['#592331','#ffd492'],album:['#392539','#e5b477'],
        green:['#40522d','#daac6e'],beast:['#28243e','#ad93d9'],
        undead:['#1b3540','#68d7c6'],demons:['#7a1e2a','#ff8449'],
        steel:['#2a3a50','#98c2dc'],iron:['#492f30','#d39164'],
        alchemy:['#27534b','#a5d38c'],mirrors:['#4d315a','#b399eb'],relics:['#422735','#b79c99'],
        hoard:['#623232','#e1b063'],armory:['#2a414d','#8dd3ec'],ritual:['#4d2a4b','#b887c7'],
        lairs:['#45472e','#baca8b'],workshop:['#764132','#e6a658'],tombs:['#3b3046','#a18fab'],
        grotto:['#224c51','#7bbecc'],blueprints:['#243f60','#91c9ef'],chronicle:['#4a2c52','#d9b06a']
      })[theme]||['#672736','#81b5cf'];
      c=ground.getContext('2d');projectGrid(c);mode=next;seed=['study','den','gallery','vault','archive'].indexOf(mode)+8;
      for(const ch of theme)seed=(seed*31+ch.charCodeAt(0))>>>0;

      candles=[];lights=[];portalSides.length=0;scenery.length=0;
      c.clearRect(0,0,640,foot.height);
      for(const s of [-1,1]){
        const gate=Array.isArray(position)?position.some(g=>g.s===s&&g.d>0):
          position==='study'||position==='gallery'&&s>0||position==='den'&&s<0;
        if(gate)portalSides.push(s);
      }
      fascia();floor();
      c.save();floorPath();c.clip();
      for(let s of [-1,1]){
        for(let j=0;j<14;j++){
          const x=320+s*rnd(230),y=151+Math.max(foot.chord,Math.abs(x-foot.back[0]))/2+rnd(32);
          glow(x,y,64,'#09081449',.45);
          for(let i=0;i<4;i++){
            let a=x+rnd(26)-13,b=y+rnd(18);
            diamond(a,b,1+rnd(4),'#201d2d');rect(a,b-1,2,1,'#847365');
          }
        }
        for(let j=0;j<22;j++){
          const x=320+s*(68+rnd(187)),y=foot.edge(x)-14-rnd(21);
          diamond(x,y,3+rnd(4),'#1c1b27');diamond(x,y-1,2+rnd(3),'#72645e');
        }
      }
      floorPath();c.strokeStyle='#8c7564';c.lineWidth=3;c.stroke();
      c.restore();
      if(foot.hall)memoryHall();
      c.save();
      if(foot.chord){
        // The chord removes a triangle from the rear of the floor. Cut
        // away the old ridge above it before painting the joining wall.
        const {back:[x,y],chord:w}=foot;
        c.beginPath();c.rect(0,0,640,480);c.rect(x-w,0,w*2,y+w/2-125);c.clip('evenodd');
      }
      projection(()=>{wall(-1);wall(1)});roof();
      c.restore();returnWall();
      for(const s of portalSides)drawPortal(s,true,'sill');
      // A cool ambient pass, followed by localized pools of light. Clip it
      // to the masonry so that the abyss between rooms stays transparent.
      c.save();c.globalCompositeOperation='source-atop';
      rect(0,0,640,foot.height,'#04081a43');
      for(const d of [-1,1]) {
        const p=foot.gate(d,-1);
        if(!doorway(d))glow(p.x,p.y-68,111,beam+'41');
      }
      c.restore();
      for(const [x,y] of lights) {
        poly('#171421',x-6,y+3,x+6,y+3,x+4,y+27,x,y+34,x-4,y+27);
        rect(x-1,y+8,3,18,brass);oval(x,y+6,9,4,'#191825');rect(x-8,y+4,16,2,brass);
        c.save();c.globalCompositeOperation='source-atop';
        glow(x,y+1,62,'#f3914f4a',1.15);
        glow(x,y+82,82,'#ed965048',.54);c.restore();
      }
      if(mode==='study'){
        throne();
        table=document.createElement('canvas');
        const stage=c;
        c=furnishing(table,200,126);c.translate(-220,-166);lectern();c=stage;
      }
      if(theme==='album')displayAlbum();
      if(mode==='den'){
        c.save();c.globalCompositeOperation='source-atop';
        denProps();quartersProps();
        c.restore();
      }
      if(theme==='blueprints' || theme==='hoard') {
        for(let s of [-1,1]){
          const x=320+207*s;
          box(x,275,28,23,'#795338','#51312b','#372428');
          for(let i of [-1,1]) {
            line(x,267,x+i*27,254,brass,2);line(x,288,x+i*27,275,brass,2);
          }
          wax(x+4,253,16);wax(x-6,253,8);
          if(mode==='vault') {
            for(let j=0;j<65;j++) {
              const a=x+s*(38+rnd(41)-20),b=272+rnd(40);
              oval(a,b,5,3,'#64452a');oval(a,b-2,5,2,rnd(2)?'#c89554':'#99633b');
              rect(a-3,b-3,4,1,gilt);
            }
            for(let k=0;k<4;k++){
              const a=x+s*(24+rnd(14)),b=278+k*8;
              for(let i=0,h=rnd(7)+3;i<h;i++){
                oval(a,b-i*3,9,4,'#7c4c2b');oval(a,b-i*3-2,9,3,'#d6994c');
                rect(a-6,b-i*3-1,4,1,'#f3d994');
              }
            }
          } else {
            for(let k=0;k<7;k++){
              const a=x+s*(40+rnd(5)),b=291-k*5;
              diamond(a,b,23,'#302535',10);diamond(a,b-3,22,'#bb9564',10);
              diamond(a,b-4,23,k%2?'#533237':'#2a3c48',10);
              line(a-20,b-3,a,b+6,k%2?'#855147':'#3e5b69',2);
            }
            for(let j=0;j<4;j++) {
              const a=x-5+s*rnd(32),b=298+rnd(20);
              diamond(a,b,14,'#5e3c2b',7);diamond(a,b-2,14,'#c3a073',7);
              line(a-5,b-2,a+3,b-6,'#724d3a');oval(a+5,b+1,2,1.5,'#893b33');
            }
          }
        }
      }
      projection(dressEdges);
      if(mode==='study')studyCases=studyDisplay(showcase,kept);
      c=visible;c.imageSmoothingEnabled=false;
    }
    // The regalia belongs to the figure, not to the throne or its backdrop.
    // Future outfits can replace plate, damask, metal, jewels independently.
    const regalia={
      sovereign:{
        plate:['#161326','#2c2d44','#494f69','#777f98','#c5c6ce'],
        mantle:['#280f21','#591833','#912841','#c34252','#fa8065'],
        gold:['#402634','#7c4840','#b17d4a','#efbd72','#ffefb5'],
        jewel:['#641636','#dd3846','#ff9754','#fff4ba']
      }
    };
    // Native study pixels. The helm, mantle and gauntlets share the same grid
    // as the resident sprites, including while the pen passes over the desk.
    // Match the projected spine and fore-edge of the lectern. The near
    // corner leads the turn. Flex across the sheet catches the candlelight.
    function ledger({u,ink}){
      for(let j=0;j<4;j++){
        const f=clamp(ink*4-j,0,1);
        if(f)line(324,197+3*j,324+(12+j*7%8)*f,197+3*j-3*f,'#8a5542');
      }
      if(u<=0||u>=1)return;
      const angle=Math.PI*ease(u),curl=sin(angle);
      function corner(r,v){
        const width=24+v*8,a=angle+curl*(.44*(r-.5)-.28*(1-v));
        return [320-r*width*cos(a),195+17*v-r*(5+v)-r*width*.82*sin(a)-3*curl*sin(Math.PI*r)];
      }
      const shade=320-20*cos(angle);
      c.save();c.globalAlpha*=curl;
      oval(shade,204,11+curl*9,4+curl*2,'#63312449');
      c.restore();
      const reverse=u>.5;
      for(let i=0;i<8;i++){
        const a=i/8,b=(i+1)/8;
        const A=corner(a,0),B=corner(b,0),C=corner(b,1),D=corner(a,1);
        const lum=R(curl*(reverse?25-40*b:54-46*b));
        const parchment='rgb('+(reverse?231-lum:250-lum)+','+(reverse?198-lum:226-lum)+','+(reverse?150-lum:179-lum)+')';
        poly(parchment,...A,...B,...C,...D);
        if(i)line(...A,...D,parchment);
        line(...A,...B,'#b78253');line(...D,...C,'#fff2c0');
        if(!reverse&&i>0&&i<6)for(let j=0;j<4;j++){
          const v=.18+.17*j;
          line(...corner(a,v),...corner(b,v),'#95563c');
        }
      }
      line(...corner(1,0),...corner(1,1),'#fff4c9');
    }
    const lordFrames=new Map();
    function lord(t,skin='sovereign'){
      const page=ydLedger(t);
      const phase=Math.floor(t*4)%16,id=skin+'-'+phase+(page.turn?'-leaf':page.dip?'-dip':'');
      const look=phase>=9&&phase<=13,up=look&&!page.dip,breath=R(2*sin(phase*Math.PI/8));
      const headX=up?-2:look?2:0,headY=breath-(up?4:0);
      if(!lordFrames.has(id)){
        const layer=document.createElement('canvas');layer.width=180;layer.height=136;
        const old=c;c=layer.getContext('2d');c.translate(90,8);
        const {plate:p,mantle:m,gold:g,jewel:j}=regalia[skin]||regalia.sovereign;
        const black='#0d0a15';
        // Horizontal runs avoid antialiasing thin bevels and metal inlays.
        function fill(k,...xy){
          let top=Infinity,bottom=-Infinity;
          for(let i=1;i<xy.length;i+=2){top=Math.min(top,xy[i]);bottom=Math.max(bottom,xy[i])}
          for(let y=top;y<bottom;y++){
            const xs=[];
            for(let i=0;i<xy.length;i+=2){
              const j=(i+2)%xy.length,a=xy[i+1],b=xy[j+1];
              if(y>=Math.min(a,b)&&y<Math.max(a,b))xs.push(R(xy[i]+(xy[j]-xy[i])*(y-a)/(b-a)));
            }
            xs.sort((a,b)=>a-b);
            for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,k);
          }
        }
        function sides(draw){
          for(const d of [-1,1]){
            c.save();if(d<0){c.translate(1,0);c.scale(-1,1)}
            draw(d);c.restore();
          }
        }
        function stone(x,y,w,h){
          const cut=(a,b,k)=>fill(k,x-a,y,x,y-b,x+a,y,x,y+b+1);
          cut(w+2,h+2,black);cut(w+1,h+1,g[3]);cut(w,h,j[0]);cut(w-1,h-1,j[1]);
          line(x-w+1,y,x,y-h+1,j[2]);line(x+1,y+h-2,x+w-2,y,j[2]);
          rect(x-1,y-h+2,1,2,j[3]);
        }
        c.save();c.translate(0,breath);
        sides(d=>{
          // Piped velvet folds behind a blackened steel cuirass.
          const k=R(sin(phase*Math.PI/8+d)*4);
          fill(black,0,66,33,56,48,62,54,94,71+k,119,16,110,0,104);
          fill(m[0],8,68,43,59,52,94,67+k,115,16,106);
          fill(m[1],19,70,42,61,49,94,62+k,113,48,109);
          fill(m[2],36,65,41,63,46,89,55+k,106,47,98);
          line(43,74,50,94,m[3]);line(48,77,53,95,g[2]);line(53,95,67+k,115,g[3]);
          fill(p[0],0,53,28,64,22,90,30,108,0,118);
          fill(p[2],0,67,20,62,16,80,0,88);
          fill(p[1],0,90,20,80,22,106,0,108);
          for(let a=0;a<3;a++)line(4,90+a*6,18,84+a*6,p[2]);
          // Winged pauldrons with raised ridges, brass rims and rivets.
          fill(black,10,57,20,51,35,50,43,44,48,37,48,49,45,56,53,66,46,66,50,74,28,78,15,71);
          fill(g[1],15,57,36,51,45,44,46,43,45,51,42,56,49,64,33,62,25,70,16,67);
          fill(g[3],22,55,36,51,46,42,43,51,39,55,40,58,47,63,30,59);
          fill(g[4],33,53,40,49,45,44,42,50,37,53);
          fill(p[0],15,58,34,54,41,51,37,57,44,62,29,60,21,65);
          fill(p[2],18,57,30,54,37,54,33,57,39,60,25,58);
          fill(p[3],19,56,29,54,35,54,30,56,25,57);
          line(22,55,31,53,p[4]);line(37,54,42,50,g[4]);
          line(18,59,21,63,g[3]);rect(23,58,2,1,g[4]);
          for(let i=0;i<2;i++){
            const y=61+i*7;
            fill(black,18,y+3,28,y-2,37,y,46,y+6,37,y+5,28,y+9,19,y+6);
            fill(p[1],21,y+3,28,y,36,y+1,41,y+4,33,y+4,27,y+7);
            fill(p[2],21,y+3,28,y,33,y+1,26,y+5);
            line(22,y+2,28,y,p[d<0?4:3]);line(29,y,38,y+2,p[3]);
            line(27,y+7,36,y+4,g[2]);line(36,y+4,43,y+5,g[3]);
            rect(25,y+3,2,2,g[1]);rect(25,y+3,1,1,g[4]);
          }
          fill(black,22,70,32,74,38,86,34,96,22,92);
          for(let i=0;i<3;i++)line(22,76+i*4,32,72+i*4,p[2]);
        });
        // The gorget and two runs of articulated links meet at a ruby clasp.
        fill(black,-16,48,16,48,20,60,0,74,-20,60);
        sides(()=>{
          line(0,63,15,55,p[2],2);line(0,65,17,56,g[2]);line(0,66,17,57,g[1]);
          line(0,74,16,81,g[2]);
          for(let i=0;i<6;i++){
            const x=5+i*3,y=69-R(i*i*.32);
            rect(x-1,y,4,3,g[0]);rect(x,y,3,2,g[2]);rect(x,y,2,1,g[4]);
          }
        });
        stone(0,71,5,7);
        c.restore();

        c.save();c.translate(headX,headY);
        fill(black,-18,32,-14,21,0,13,14,21,18,32,15,50,0,63,-15,50);
        fill(p[1],-15,32,0,18,15,32,12,49,0,59,-12,49);
        sides(d=>{
          // Faceted horns. Narrow ferrules wrap across the bend.
          fill(black,10,29,24,24,34,16,39,9,43,4,43,16,40,25,33,34,24,41,13,46);
          fill(g[0],12,30,25,25,35,17,41,9,41,17,38,25,31,34,21,40,13,43);
          fill(g[1],15,31,27,24,36,17,41,10,39,20,34,29,26,36,16,41);
          fill(g[2],14,31,26,26,35,19,40,12,38,20,30,30,22,35,16,36);
          fill(g[3],18,30,28,24,37,16,34,23,26,30,18,33);
          line(23,27,31,22,g[4]);line(31,22,36,17,g[4]);line(36,17,41,9,g[4]);
          line(40,18,40,15,g[3]);line(35,28,39,21,g[2]);
          for(const [x,y,a,b] of [[20,28,24,38],[26,25,30,33],[33,20,36,26]]){
            line(x,y,a,b,g[0],2);line(x,y,a,b,g[2]);line(x,y,x+1,y+2,g[4]);
          }
          // High flutes frame the mask. Cool window reflections sit on the
          // left planes and the candles pick out the lower gilded edge.
          fill(black,0,22,7,18,13,11,12,23,21,18,20,27,17,35,17,47,11,54,0,60);
          fill(g[1],1,24,8,19,11,15,10,26,19,21,18,28,15,35,16,43,11,50,1,55);
          fill(g[3],3,23,10,17,8,28,18,22,16,28,6,33);
          fill(p[0],0,26,9,20,7,29,16,25,13,36,14,47,7,54,0,58);
          fill(p[1],1,27,8,22,7,29,14,26,12,32,3,36);
          fill(p[d<0?3:2],2,28,7,23,6,31,14,27,10,32,4,34);
          line(10,18,8,26,g[4]);line(12,26,18,22,g[4]);
          line(2,34,9,31,g[2],2);line(9,31,17,26,g[2],2);
          line(3,34,9,31,g[4]);line(9,31,16,27,g[3]);
          fill(black,1,36,9,33,15,31,13,39,7,43,1,45);
          fill(p[1],2,44,10,41,14,38,13,48,5,55,1,56);
          fill(p[2],3,44,12,41,9,47,5,53);
          line(4,44,13,40,p[3]);line(4,45,12,42,p[2]);
          line(15,38,14,47,g[2]);line(14,47,9,53,g[3]);
          rect(15,41,1,4,g[4]);line(7,53,1,58,p[3]);
          for(let i=0;i<3;i++){
            const x=4+i*3,y=45-i;
            line(x,y,x-1,y+8-i,black,2);line(x+1,y,x+1,y+4-i,p[1]);
          }
          if(phase!==8){
            fill(j[0],2,38,13,33,12,39,5,42,2,41);
            fill(j[1],3,38,13,34,11,39,4,41);
            line(4,39,12,35,j[2],2);line(5,39,10,37,j[3]);
            rect(8,37,2,3,j[3]);
          }
        });
        // Tapered nasal guard and faceted crown.
        fill(black,0,33,4,39,2,56,0,60,-3,55,-4,40);
        fill(p[2],0,36,2,40,1,55,0,58,-2,54,-2,40);
        line(-1,41,-1,50,p[4]);line(0,46,0,56,p[3]);rect(1,41,1,12,p[1]);
        fill(black,0,0,7,24,8,30,0,38,-8,30,-7,24);
        fill(g[1],0,3,6,26,0,36,-6,26);
        fill(g[2],0,4,0,34,-6,26);
        line(-5,25,0,5,g[4]);line(0,5,4,21,g[2]);
        line(0,8,0,21,g[3]);line(0,35,5,30,g[3]);
        stone(0,25,4,7);
        // Gold monocle and the loose links of its chain.
        for(let i=0;i<48;i++){
          const a=Math.PI*i/24;
          rect(-9+cos(a)*7,39+sin(a)*7,1,1,g[i>24?3:2]);
        }
        line(-14,35,-12,33,g[4]);rect(-15,36,1,2,g[4]);rect(-5,44,2,1,g[4]);
        for(let i=0;i<6;i++){
          const x=-16-R(sin(i*.65)*3),y=42+i*3;
          line(x,y,x+1,y+2,g[1],2);rect(x,y,1,2,g[i%2?2:3]);
        }
        c.restore();
        // Two writing beats per body frame. The pen lifts at the end of
        // the line, pauses while he looks up and returns to the margin.
        function gauntlets(step){
          const front=document.createElement('canvas');
          front.width=120;front.height=72;
          c=front.getContext('2d');c.translate(60,-46);
          const shadow='#30162679',beat=phase*2+step;
          const lift=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,6,10,12,12,12,12,12,10,8,6,2,0,0,0][beat];
          const angle=page.turn?Math.PI*ease((beat-17)/10):0;
          const raise=R(24*sin(angle)),reach=R(26*(1-cos(angle))*ease((29-beat)/7));
          const aside=page.turn?R(10*ease((beat-16)/4)*ease((29-beat)/3)):0;
          // To the inkwell, in twice, and back to the margin.
          const dip=page.dip&&[[22,97,.2],[27,88,.6],[30,83,1],[32,84,1],[32,90,1],[32,92,1],[32,85,1],[32,92,1],[32,85,1],[31,82,1],[26,88,.6],[16,96,.2],[8,104,0]][beat-17];
          const x=dip?dip[0]:[6,8,10,12,14,16,14,12,8,10,12,14,16,18,20,18,20,20,18,16,14,12,12,12,12,12,10,8,6,4,4,6][beat]+aside;
          const y=dip?dip[1]:108-R(x*.29)-2*(beat%2)-lift,out=dip?dip[2]:0;
          function sleeve(ex,ey,wx,wy){
            const dx=wx-ex,dy=wy-ey;
            const mag=Math.hypot(dx,dy),nx=-dy/mag,ny=dx/mag;
            const xy=(u,r)=>[R(ex+dx*u+nx*r),R(ey+dy*u+ny*r)];
            const band=(k,a,b,r,s)=>fill(k,...xy(a,r),...xy(a,-r),...xy(b,-s),...xy(b,s));
            const rim=(k,a,r)=>line(...xy(a,r),...xy(a,-r),k);
            const d=ex<0?-1:1;
            fill(black,26*d,74+breath,40*d,74+breath,ex+8*d,ey+4,ex,ey+10,ex-10*d,ey+4);
            fill(p[1],28*d,78+breath,38*d,76+breath,ex+6*d,ey+2,ex,ey+6,ex-6*d,ey);
            line(30*d,78+breath,ex+4*d,ey-4,p[3]);
            band(black,-.16,1.22,10,6);band(p[1],-.1,1,8,4);
            band(p[2],0,.95,6,2);
            line(...xy(-.16,-4),...xy(.85,-2),p[3]);
            rim(black,.36,7);rim(p[3],.24,5);
            rim(g[0],.57,6);rim(g[2],.64,6);
            rim(black,.97,6);rim(g[3],.77,6);
            rect(...xy(.77,-4),2,1,g[4]);
            // Fluted elbow and the gold lip of the cuff.
            fill(black,ex-9,ey,ex-2,ey-8,ex+7,ey-4,ex+9,ey+3,ex,ey+7,ex-9,ey+4);
            fill(p[1],ex-7,ey,ex-2,ey-6,ex+6,ey-3,ex+7,ey+2,ex,ey+5,ex-7,ey+3);
            fill(p[2],ex-7,ey,ex-2,ey-6,ex+5,ey-3,ex,ey+1,ex-6,ey+2);
            fill(p[3],ex-6,ey,ex-2,ey-5,ex+2,ey-4,ex-2,ey-1);
            line(ex-6,ey,ex-2,ey-5,p[4]);line(ex-2,ey-5,ex+4,ey-3,p[3]);
            line(ex-7,ey+2,ex,ey+3,g[3]);line(ex,ey+3,ex+6,ey+1,g[2]);
            rect(ex+d*4,ey-1,2,2,g[2]);rect(ex+d*4,ey-1,1,1,g[4]);
          }
          // Splayed hand holding the ledger flat, with an enamel signet.
          c.save();c.translate(reach,0);c.globalAlpha*=1-raise/30;
          fill(shadow,-42,100,-28,96,-14,102,-16,110,-32,110,-40,106);c.restore();
          if(out<.5)fill(shadow,x+2,104,x+18,98,x+30,98,x+26,104,x+8,110);
          sleeve(-36+R(reach*.23),84+breath-R(raise*.23),-30+reach,98-raise);
          c.save();c.translate(reach,-raise);
          fill(black,-38,98,-30,93,-22,96,-16,102,-22,104,-24,110,-36,108);
          fill(p[2],-36,98,-28,96,-22,100,-28,104,-34,102);
          line(-34,98,-26,98,p[3]);line(-34,99,-29,99,p[4]);
          line(-26,96,-20,100,g[2]);line(-21,99,-19,101,g[4]);
          for(let i=0;i<4;i++){
            const a=-36+i*4,b=100+(i===0?0:1),h=i===0||i===3?6:8;
            rect(a-1,b,4,h,black);rect(a,b,3,h-2,p[1]);rect(a,b,2,h-2,p[2]);
            rect(a,b,2,1,i<2?g[3]:p[4]);rect(a,b+2,3,1,p[0]);rect(a,b+3,2,1,p[3]);
            rect(a+(i>0?1:0),b+h-2,2,1,p[3]);
          }
          rect(-32,96,5,2,g[2]);rect(-31,95,3,3,j[0]);rect(-30,96,2,1,j[2]);rect(-30,95,1,1,j[3]);
          c.restore();
          sleeve(40+R(14*out),84+breath-R(4*out),x+14,y-10);
          c.save();
          // The nib goes behind the front rim of the well.
          if(out===1){c.beginPath();c.rect(-60,46,120,72);c.rect(26,91,14,12);c.clip('evenodd')}
          c.translate(x,y);
          fill(black,0,-12,6,-16,14,-16,16,-8,12,-2,4,-2,2,-6);
          fill(p[2],4,-12,10,-14,14,-10,12,-6,6,-6);
          // Feather barbs lie on either side of the curved shaft. The nib,
          // index finger and thumb use the same origin through the upstroke.
          const end=lift>6||out?18:26;
          fill(black,8,-14,8,-25,end-12,-34,end+2,-42,end-1,-31,end+1,-32,end-4,-26,15,-18);
          fill('#91656b',10,-16,10,-26,end-10,-33,end,-40,end-3,-29,end-1,-30,end-6,-24,15,-19);
          fill('#e4bd91',10,-18,10,-26,end-9,-33,end,-40,end-6,-27,14,-21);
          fill('#fff2cd',10,-20,11,-26,end-8,-34,end,-40,end-7,-31,13,-23);
          for(let i=0;i<3;i++){
            const u=R(13+(end-13)*i/4);
            line(u,-22-i*4,u+4,-23-i*4,'#e1b990');
          }
          line(end-7,-30,end-2,-33,p[0]);rect(10,-24,3,1,m[1]);
          line(0,0,12,-20,black,3);line(1,-2,12,-20,g[2]);line(2,-2,13,-20,g[4]);
          if(dip&&beat>21)line(0,0,2,-4,black,2);
          line(12,-20,end,-40,'#fff4d8');
          rect(10,-18,5,2,g[2]);rect(10,-18,2,1,g[4]);
          line(2,-10,6,-14,black,4);line(4,-12,8,-12,p[3],3);
          rect(2,-10,4,4,p[1]);rect(2,-10,4,1,p[4]);rect(3,-9,3,1,p[2]);
          line(6,-8,10,-12,p[0],4);line(6,-8,10,-12,g[2],2);rect(8,-10,2,1,g[4]);
          line(12,-14,16,-8,g[3]);rect(14,-12,1,2,g[4]);
          for(let i=0;i<3;i++){
            const a=8+i*2,b=-4-i*2;
            rect(a,b-2,6,4,p[0]);rect(a,b-2,5,3,p[1]);rect(a,b-2,4,2,i===2?g[3]:p[3]);
            rect(a,b-2,2,1,p[4]);
          }
          rect(4,-8,2,1,g[3]);rect(4,-7,1,2,g[2]);
          c.restore();
          return front;
        }
        const hands=[gauntlets(0),gauntlets(1)];
        c=old;lordFrames.set(id,{body:layer,hands});
      }
      const frame=lordFrames.get(id);
      // Restore nearest-neighbour sampling after map/room canvas resizes.
      c.save();c.imageSmoothingEnabled=false;
      c.drawImage(frame.body,230,91);
      if(phase!==8){
        c.save();c.globalCompositeOperation='lighter';
        for(const d of [-1,1])glow(320+d*8+headX,138+headY,10,'#f1431673',.76);
        c.restore();
      }
      c.drawImage(table,220,166,200,126);
      ledger(page);
      c.drawImage(frame.hands[Math.floor(t*8)%2],260,145);
      c.restore();glow(321,181,96,'#ff8e4528');
    }
    function throne(){
      castShadow(320,218,69,76);oval(320,218,87,28,'#110e1ccd');
      // Both wings meet in the rear corner. Pillars sit in front of the
      // upholstered surfaces and remain behind the lord and his desk.
      const m=ydOfficeMesh(c,320,206);
      const wood=['#a26a43','#654037','#3d2932'],metal=['#ecc37a','#ad714d','#674438'];
      m.box(18,18,0,66,66,7,['#443344','#281d2a','#150f1e']);
      m.box(18,18,7,63,63,3,metal);
      m.box(18,18,10,57,57,12,['#601d36','#421729','#2e1729']);
      for(const d of [-1,1]){
        const M=ydOfficeMesh(c,320,203,1,d);
        const A=(u,z,v=0)=>[u+v,v,z];
        const peaks=[[0,135],[16,121],[31,116],[48,115]];
        for(let i=1;i<peaks.length;i++){
          const [a,k]=peaks[i-1],[b,h]=peaks[i];
          M.face([A(a,8),A(a,k),A(b,h),A(b,8)],ink);
          M.face([A(a,k,-6),A(b,h,-6),A(b,h),A(a,k)],'#6a4643');
          M.face([A(a,18),A(a,k-4),A(b,h-4),A(b,18)],d<0?'#75223b':'#571b33');
          M.line(A(a,k),A(b,h),gilt,2);
          M.line(A(a,k-4),A(b,h-4),brass);
          M.line(A(a,k-9),A(b,h-9),'#bc6650');
        }
        for(let j=0;j<7;j++)for(let i=0;i<3;i++){
          const u=6+13*i+(j%2)*5,z=35+11*j;
          M.face([A(u-6,z),A(u,z-7),A(u+6,z),A(u,z+7)],d<0?'#5c1e30':'#431329');
          M.line(A(u-5,z),A(u,z+6),'#a34c49');M.line(A(u,z),A(u,z+1),brass,2);
        }
        M.box(48,0,0,11,12,126,wood);
        M.box(53,5,0,4,4,128,metal);
        for(const z of [25,56,95,116]){
          M.box(48,0,z,14,14,5,wood);M.box(48,0,z+4,15,15,2,metal);
        }
        M.box(48,0,126,14,14,4,metal);
        M.face([[41,7,130],[55,7,130],[48,0,156]],'#915936');
        M.face([[55,-7,130],[55,7,130],[48,0,156]],'#482733');
        M.line([41,7,130],[48,0,156],gilt);
        M.line([55,7,130],[48,0,156],brass);
        M.box(46,27,17,12,46,16,wood);M.box(46,27,33,13,48,3,metal);
      }
      diamond(320,74,9,gilt,18);diamond(320,74,7,'#4d2131',14);diamond(320,74,4,'#c3484a',11);
      glow(320,82,27,'#eb484359');
    }
    function lectern(){
      const m=ydOfficeMesh(c,320,242);
      const oak=['#9d6242','#72442e','#47262a'],ebony=['#452c30','#321e26','#1f1824'];
      const bronze=['#f6d393','#c68952','#8a4c30'];
      const top=['#73402d','#47242a','#2e1d23'];
      // A chamfered back leaves a recess for the seated character.
      const outline=[[-44,5],[5,-44],[44,-44],[44,44],[-44,44]];
      function slab(z,h,k,colors){
        const ring=outline.map(([u,v])=>[k*u,k*v]);
        for(let i=2;i<4;i++){
          const a=ring[i],b=ring[i+1];
          m.face([[...a,z],[...b,z],[...b,z+h],[...a,z+h]],colors[4-i]);
          m.line([...a,z],[...b,z],'#150e19');
        }
        m.face(ring.map(P=>[...P,z+h]),colors[0]);
      }
      for(const [u,v] of [[35,-34],[-34,35],[35,35]]){
        m.box(u,v,0,14,14,5,ebony);m.box(u,v,5,13,13,3,bronze);
        m.box(u,v,8,11,11,26,oak);m.box(u,v,27,13,13,5,bronze);
      }
      slab(14,3,.91,bronze);slab(17,16,.91,ebony);
      for(const d of [-1,1]){
        const M=ydOfficeMesh(c,320,242,1,d);
        for(let i=0;i<5;i++){
          const v=-32+16*i;
          const P=(u,z)=>[40,v+u,z];
          M.face([P(-7,24),P(0,17),P(7,24),P(0,31)],'#73412f');
          M.face([P(-5,24),P(0,19),P(5,24),P(0,29)],'#2b1826');
          M.line(P(-1,24),P(0,25),brass,2);
        }
      }
      slab(32,3,.98,bronze);slab(35,6,1,top);slab(41,2,1.02,bronze);
      slab(43,1,1,oak);
      for(let j=0;j<3;j++){
        const a=43-j*3;
        const col=['#c98b54','#5e3229','#ca8350'][j];
        m.line([-a,a,44],[a,a,44],col);m.line([a,-a,44],[a,a,44],col);
      }
      for(let i=0;i<8;i++){
        const a=-32+9*i;
        m.line([Math.max(-38,-36-a),a,44],[36,a,44],i%2?'#8a5033':'#b57348');
      }
      diamond(320,255,10,ink,14);diamond(320,254,8,brass,12);diamond(320,254,5,'#742b39',8);diamond(320,252,2,gilt,5);
      // Books, writing pad and inkwell on the same Z as the tabletop.
      for(let i=0;i<4;i++){
        const u=-26+i%2,v=30,z=44+5*i;
        const cover=i%2?['#85403b','#5d2832','#3f2030']:['#444958','#373645','#231e2b'];
        m.box(u,v,z,13,18,1,cover);m.box(u,v,z+1,12,16,3,['#f8dda6','#b38b63','#8b664f']);
        m.box(u,v,z+4,13,18,1,cover);m.line([u+4,v-8,z+5],[u+4,v+8,z+5],brass);
      }
      m.box(9,9,44,40,40,2,['#5a2331','#412033','#2d1625']);
      m.box(9,9,46,37,37,1,['#732433','#ae7650','#865032']);
      for(const d of [-1,1]){
        // Pair of slanted leaves with a raised outer fold.
        const M=ydOfficeMesh(c,320,242,1,d),P=(u,v,z)=>[6+v+u/2,6+v-u/2,z];
        M.face([P(0,-5,48),P(24,-5,53),P(32,11,52),P(0,12,48)],d===1?'#e7c696':'#fae2b3');
        M.face([P(0,12,48),P(32,11,52),P(32,11,49),P(0,12,45)],'#b48459');
        M.line(P(0,12,48),P(32,11,52),'#ffedcb');
        if(d<0)for(let j=0;j<4;j++)M.line(P(4,-2+j*3,49),P(16+(j*7%8),-2+j*3,52),'#a57154');
      }
      m.cylinder(17,-17,44,5,8,['#343044','#413b4a','#211929']);
      m.cylinder(17,-17,52,4,2,bronze);m.cylinder(17,-17,54,3,0,ebony);
      wax(382,198,18);wax(373,201,11);wax(269,184,13);
    }
    // Keep borders, reliefs and floor art on the background canvas. Only
    // transient light, moving figures and their shadows need per-frame work.
    function sigil(x,y,r,color) {
      c.save();c.translate(x,y);c.scale(1,.5);
      const point=(i,d)=>[sin(i*Math.PI/6)*d,cos(i*Math.PI/6)*d];
      for(let j=0;j<12;j++){
        for(const d of [r,r-10,r-29])line(...point(j,d),...point(j+1,d),color,2);
        diamond(...point(j,r-5),4,color,7);
        if(j%2===0)line(...point(j,r-29),...point(j+4,r-29),color,2);
      }
      c.restore();
    }
    // One office clock runs the performance as well as care orders. A command
    // interrupts the gag. Only residents the player has hired take part.
    let cue=clock?.cue??Infinity, cut=clock?.cut??Infinity;
    function play(t){
      cue=t;cut=Infinity;
      if(clock)Object.assign(clock,{cue,cut});
    }
    function vignette(t){
      if(t<cue||reduceMotion||UI.calmTitle)return -1;
      const v=(t-cue)%26;
      return v<5.4?v:-1;
    }
    function ease(p){p=Math.min(1,Math.max(0,p));return p*p*(3-2*p)}
    function watchPost(){
      diamond(320,289,225,'#26151d99');
      for(const [w,k] of [[152,brass],[147,'#402334'],[132,'#aa804f'],[129,'#331e29']])diamond(320,293,w,k);
      sigil(320,292,70,'#95603c');
      for(const d of [-1,1]){
        const x=320+59*d;
        box(x,203,16,14,'#897169','#514251','#2e2430');
        const pier=ydOfficeMesh(c,x,203,1,d);
        pier.box(0,0,13,9,9,87,walnut);
        pier.box(3,3,14,4,4,86,['#d39861','#a76744','#66382f']);
        for(const y of [114,133,173,184]){
          pier.box(0,0,199-y,11,11,5,['#82624f','#392636','#221929']);
          pier.box(0,0,202-y,11,11,2,bronze);
        }
        line(x,145,320+d*28,111,ink,9);line(x,145,320+d*28,111,'#885039',5);
        diamond(x,97,11,brass,18);diamond(x,96,7,'#6e2432',11);
        const a=320+d*221;
        for(let i=0;i<3;i++){
          const px=a+(i-1)*15,py=267+i*7;
          line(px,py,px+9*d,py-63,'#7b573c',4);
          diamond(px+10*d,py-64,5,'#879497',14);
          line(px+9*d,py-74,px+9*d,py-59,'#cec9b2',2);
        }
        box(a,282,29,25,'#4e3535','#382630','#201928');
        for(const v of [268,274])line(a-27,v-12,a,v,brass,2);
        diamond(a,256,11,'#aa7943',15);diamond(a,256,8,'#743240',12);diamond(a,255,4,gilt,7);
      }
      // Transverse oak lintel rests on both pillars.
      const support=ydOfficeMesh(c,320,109);
      const rail=(x,z,v)=>[v+x/2,v-x/2,z];
      support.face([rail(-73,2,8),rail(73,2,8),rail(73,-6,8),rail(-73,-6,8)],'#512e32');
      support.face([rail(-73,2,8),rail(73,2,8),rail(73,2,-8),rail(-73,2,-8)],'#946347');
      support.line(rail(-73,2,8),rail(73,2,8),brass);
      for(let j=0;j<7;j++)rect(257+j*21,107,3,3,gilt);
    }
    function bronzeBell(v){
      const k=v<.65?0:Math.exp(-1.3*(v-.65));
      glow(320,158,88,'#ffb24c5a');
      // Sweep a bell profile around its local vertical and swing the whole
      // solid about the yoke. The clapper lags the shell by a quarter cycle.
      const layer=ydOfficeArt.bell||(ydOfficeArt.bell=document.createElement('canvas'));
      const draw=k>.005||!ydOfficeArt.bellAtRest;
      if(draw){
        layer.width=160;layer.height=126;
        const g=layer.getContext('2d'),m=ydOfficeMesh(g,80,17);
        const swing=k*sin((v-.65)*12)*.48,b=cos(swing),a=sin(swing);
        const P=(u,y,v)=>{
          const x=u*b-y*a;
          return [(x+v)/2,(v-x)/2,-(a*u+b*y)*Math.sqrt(.75)];
        };
        m.box(0,0,-12,6,6,16,bronze);
        const shade=['#5f2e26','#8b4930','#a45129','#c37637','#df9544','#ffd184','#e59945','#b4642e','#864027','#62312b'];
        const ring=(r,y)=>Array.from({length:20},(_,i)=>P(r*cos(i*Math.PI/10),y,r*sin(i*Math.PI/10)));
        let last=ring(9,8);
        m.face(last,'#cf9455');
        for(const [r,y,lip] of [[18,14],[19,19],[16,21],[18,30],[22,46],[25,48,1],[24,51],[28,59],[34,63],[34,68,1]]){
          const next=ring(r,y);
          for(const j of [14,15,13,16,12,17,11,18,10,19,0,9,1,8,2,7,3,6,4,5]){
            const i=(j+1)%20;
            m.face([last[j],last[i],next[i],next[j]],j>=10?'#77402a':lip?(j>4?'#f7c97e':'#c37f49'):shade[j]);
          }
          if(lip)for(let j=0;j<10;j++)m.line(next[j],next[j+1],'#633024');
          last=next;
        }
        m.face([P(-7,38,19),P(0,27,19),P(7,38,19),P(0,49,22)],ink);
        m.face([P(-4,38,20),P(0,30,20),P(4,38,20),P(0,46,22)],'#de4550');
        const d=k*15*sin((v-.65)*12-1.6);
        m.line(P(0,68,30),P(d,84,21),'#734032',5);
        const [u,w,z]=P(d,86,20);
        m.cylinder(u,w,z,4,6,bronze,10);
        ydOfficeArt.bellAtRest=k<=.005;
      }
      c.drawImage(layer,240,94);
      if(k>.12)for(const d of [-1,1])for(let i=0;i<4;i++){
        const w=35+((v*74+i*5)%48);
        line(320+d*w,163+i*7,320+d*(w+7),158+i*10,'#ffc85e',2);
      }
    }
    function mockThief(v){
      const run=ease((v-.65)/1.8), hit=ease((v-2.45)/.31), back=ease((v-3.1)/1.65);
      const x=300+61*run-47*hit-14*back,y=318-26*run+4*hit+22*back;
      oval(x,y+3,28,8,'#090815aa');
      c.save();c.translate(x,y);
      rect(-24,-9,48,8,ink);rect(-22,-9,45,5,'#9b6337');
      for(const d of [-1,1]){oval(14*d,-2,7,7,ink);oval(14*d,-2,5,5,'#7e5d42');diamond(14*d,-2,2,gilt,2)}
      c.rotate((hit-back)*-.92+sin(v*15)*.055*(run-hit));
      rect(-3,-48,7,40,'#593434');rect(-2,-48,3,40,'#c38553');
      rect(-17,-34,34,8,'#915638');oval(0,-46,13,13,ink);oval(0,-46,11,11,'#b7945c');
      poly('#60404a',-12,-48,-13,-57,-4,-61,6,-60,14,-49);
      for(const d of [-1,1])rect(5*d-2,-48,4,4,ink);
      line(-4,-41,5,-41,'#43212a',2);
      const h=14+hit*21-back*21;
      glow(h,-32,23,'#f1435e9d');diamond(h,-32,9,'#792235',15);diamond(h,-32,6,'#fb4564',12);diamond(h-1,-35,3,'#ffc09c',6);c.restore();
    }
    function officeGag(v,actors){
      if(theme==='watch'){mockThief(v);return}
      if(v<0||!actors.length)return;
      const a=actors[0],b=actors[1]||[320,277];
      const p=ease((v-.55)/1.17)-ease((v-2.4)/1.05), jump=4*p*(1-p);
      const x=a[0]+(b[0]-a[0])*p, y=a[1]+(b[1]-a[1])*p-66*jump;
      c.save();c.globalAlpha=ease(v/.4)-ease((v-4.1)/.6);
      if(theme==='green'||theme==='undead'){
        c.translate(x,y-21);c.rotate(6.283*p);
        if(theme==='undead'){glow(0,0,31,'#4be6c7ad');skull(0,0,1.45)}
        else{
          line(-5,3,11,-11,'#f9d99d',5);oval(11,-12,4,4,'#f8e6bf');oval(15,-9,4,4,'#f3d9ac');
          oval(-5,5,13,11,ink);oval(-6,4,11,9,'#99382e');oval(-3,0,7,5,'#cf6636');rect(-4,-3,6,2,'#ffc679');
        }
      }else if(theme==='beast'){
        const f=x+sin(v*7)*23,h=y-27+cos(v*10)*10;
        glow(f,h,31,'#b8ee7fb9');oval(f,h,6,5,'#f6ff94');
        for(const d of [-1,1])oval(f+d*7,h-5,5,4+sin(v*25)*3,'#d7ffecac');
        if(v>2&&v<2.6)line(b[0],b[1],f,h,'#e1dded',1);
      }else{
        const h=274-99*Math.pow(Math.sin(Math.min(1,v/3.5)*Math.PI),3);
        for(let j=0;j<12;j++){
          const q=(j*.23+v)%1,u=320+28*cos(j*23)*q,z=286-(287-h)*q;
          oval(u,z,4,4,'#f29056');oval(u-1,z-1,2,2,'#ffe6ac');
        }
        c.translate(320,h);c.rotate(.24*sin(v*9));
        oval(0,0,16,10,ink);oval(0,0,14,8,'#e8a738');oval(-8,-9,9,9,'#ffd05d');rect(-19,-8,8,4,'#fb693c');rect(-12,-12,3,3,ink);oval(4,-1,7,4,'#ffda78');
      }
      c.restore();
    }
    // The collection is an actual destination on the vault's route. Draw the
    // owned cards from the shop's original canvas, never from a rolled offer.
    let samples=[];
    function displayAlbum(){
      const known=typeof ydCardCollection==='function'?ydCardCollection():{cards:[],runes:{}};
      const card=known.cards.at(-1);
      const rune=Object.keys(known.runes).at(-1);
      samples=[];
      function exhibitCard(id,isRune=false){
        if(!id)return;
        const image=isRune?ART.runeCanvas(id,true,known.runes[id]):ART.cardCanvas(id,true);
        if(image)samples.push(image);
      }
      exhibitCard(card);exhibitCard(rune,true);
      if(samples.length<2)exhibitCard(known.cards.filter(k=>k!==card).at(-1));
      // The bookcases run along the walls. Two narrow bays flank an exit
      // instead of blocking the threshold or the wall lamps above it.
      const rosewood=['#855337','#60362e','#40232a'],shadow=['#392635','#231726','#181222'];
      const binding=['#87333c','#376072','#637142','#73476a','#435185','#a0643d'];
      function bookcase(d,x,w){
        const m=ydOfficeMesh(c,320+d*x,169+x*.5,1,d),a=w/2-2;
        m.box(0,6,0,w+9,36,0,['#0807179a']);
        for(const u of [-a,a])for(const v of [-7,7])m.box(u,v,0,6,6,6,bronze);
        m.box(0,0,4,w+4,25,5,rosewood);m.box(0,0,9,w+3,24,2,bronze);
        m.box(0,-9,11,w,4,73,shadow);
        m.box(-a,0,11,5,20,73,rosewood);
        for(let l=0;l<3;l++){
          const z=11+24*l;
          m.box(0,0,z,w,22,3,rosewood);
          m.line([-a,11,z+3],[a,11,z+3],'#bf8251');
          // Leather spines face into the room. Uneven page blocks, bands
          // and an occasional leaning volume break up the rows.
          for(let u=-a+3;u<a-6;){
            const w=4+rnd(4),h=12+rnd(8),v=6+rnd(4),tilt=rnd(5)?0:4;
            if(u+w+tilt>a-2)break;
            const k=binding[rnd(binding.length)];
            const p=(b,t,z1)=>[u+b+tilt*z1/h,t,z+3+z1];
            m.face([p(0,v,0),p(w,v,0),p(w,v,h),p(0,v,h)],k);
            m.face([p(w,v,0),p(w,-6,0),p(w,-6,h),p(w,v,h)],kSh(k,.59));
            m.face([p(0,-6,h),p(w,-6,h),p(w,v,h),p(0,v,h)],'#c89d6d');
            for(const r of [2,h-3])m.line(p(0,v,r),p(w-1,v,r),r===2?brass:gilt);
            if(w>5)m.line(p(2,v,h-6),p(w-2,v,h-6),'#edcd92');
            u+=w+1+tilt;
          }
        }
        m.box(a,0,11,5,21,73,rosewood);
        m.box(a+3,0,18,2,15,59,shadow);
        m.box(a+4,0,21,2,12,53,rosewood);
        for(const u of [-a,a]){
          m.box(u,10,9,5,5,75,rosewood);
          for(const z of [11,14,77,80])m.box(u,10,z,6,6,2,bronze);
          m.line([u,13,16],[u,13,76],'#b97d4a');
        }
        m.box(0,0,83,w+2,24,4,rosewood);
        m.box(0,0,87,w+6,26,2,bronze);
        m.box(0,0,89,w+8,28,4,rosewood);
        m.box(0,0,93,w+2,22,1,walnut);
        // Wall sconces hidden behind a cornice must not flicker on top of it.
        lights=lights.filter(([a,b])=>{
          const u=d*(a-320)-x;
          return Math.abs(u)>w/2+12||b<169+x*.5+u*.5-105;
        });
        m.cylinder(w*.24,1,94,5,3,bronze);
        wax(...m.point(w*.24,1,97),14);
      }
      for(const d of [-1,1]){
        if(doorway(d)){
          bookcase(d,66,42);bookcase(d,222,39);
        }else{
          bookcase(d,94,67);bookcase(d,184,67);
        }
      }
      // Stepped lectern with a velvet inset and a central garnet clasp.
      const m=ydOfficeMesh(c,320,317);
      m.box(0,0,0,112,112,0,['#090714ac']);
      m.box(0,0,0,97,97,5,shadow);
      m.box(0,0,5,95,95,2,bronze);
      m.box(0,0,7,90,90,21,rosewood);
      for(const s of [-1,1]){
        const edge=ydOfficeMesh(c,320,317,1,s);
        edge.box(0,45,9,81,3,15,shadow);
        edge.box(0,47,11,77,2,11,rosewood);
        for(const u of [-43,-24,0,24,43]){
          edge.box(u,45,7,5,7,19,rosewood);
          edge.box(u,45,8,6,7,2,bronze);
          edge.box(u,45,22,6,7,2,bronze);
        }
      }
      m.box(0,0,26,97,97,3,bronze);
      m.box(0,0,29,100,100,5,rosewood);
      m.box(0,0,34,96,96,1,bronze);
      m.box(0,0,35,93,93,1,['#263145','#1a1e2b','#111324']);
      for(const d of [-1,1]){
        m.cylinder(d*38,-d*38,36,6,4,bronze);
        wax(...m.point(d*38,-d*38,40),24);
        // The album lies diagonally across the pedestal. Each page rises
        // towards its binding and casts a narrow shadow on the next leaf.
        const leaf=(w,v,z)=>[d*w/2+v,-d*w/2+v,z+Math.min(5,w*.38)];
        for(const z of [36,38,40,42,44]){
          const edge=z===36?58:55,h=z===36?20:18;
          for(const [a,b] of [[0,14],[14,edge]]){
            m.face([leaf(a,-h,z+2),leaf(b,-h,z+2),leaf(b,h,z+2),leaf(a,h,z+2)],
              z===36?'#802035':a===0?'#d9aa70':d<0?'#ffe5ab':'#eabf85');
            m.face([leaf(a,h,z),leaf(b,h,z),leaf(b,h,z+2),leaf(a,h,z+2)],
              z===36?'#801c36':z%4?'#a56b43':'#c89158');
          }
        }
        // Small illuminated card plates precede the entries in the register.
        const panel=(a,b,t,r,k)=>m.face([leaf(a,t,46),leaf(b,t,46),leaf(b,r,46),leaf(a,r,46)],k);
        panel(14,26,-13,4,'#906039');panel(15,25,-12,3,d<0?'#8f3438':'#3e5b6b');
        diamond(...m.point(...leaf(20,-5,46)),4,gilt,6);
        for(let i=0;i<6;i++)m.line(leaf(i<4?30:10,i*5-12,46),leaf(49-i%3*3,i*5-12,46),'#926342');
        m.line(leaf(10,15,46),leaf(49,15,46),'#ab6938');
        m.line(leaf(2,-18,46),leaf(2,18,46),'#965236');
      }
      line(320,270,320,309,'#85213c',3);
      diamond(320,312,7,gilt,10);diamond(320,312,5,'#982544',7);diamond(318,310,2,'#ffb490',3);
      glow(320,264,114,'#ffc4605f');
    }
    function floatingCards(t){
      for(const d of [-1,1]){
        const x=320+d*38,y=191+6*sin(1.76*t+d);
        c.save();c.translate(x,y);c.rotate(d*.12+sin(t)*.05);
        glow(0,-4,52,d>0?'#ab85ff71':'#ffc16057');
        rect(-29,-41,58,81,ink);rect(-27,-39,54,77,gilt);rect(-25,-37,50,73,'#312333');
        const sample=samples[d>0?1:0];
        if(sample){
          c.imageSmoothingEnabled=false;c.drawImage(sample,-24,-34,48,67);
        }
        else{
          for(const [w,k] of [[21,brass],[18,'#571e2c'],[8,gilt],[5,'#8e3f36']])diamond(0,0,w,k,w*1.52);
          for(const m of [-1,1])for(const q of [-1,1])diamond(m*19,q*29,3,gilt,4);
        }
        c.restore();
      }
    }
    function denProps(){
      if(theme==='watch'){watchPost();return}
      if(theme==='undead'){
        diamond(320,291,233,'#10162070');
        sigil(320,289,126,'#618e87');glow(320,289,118,'#80e5bf53',.52);
        for(let d of [-1,1]){
          const a=320+d*223;
          for(let i=0;i<20;i++) {
            const x=a+rnd(58)-29,y=281+rnd(24);
            line(x,y,x-9,y+3,'#9b9082',3);rect(x,y-2,3,5,'#c7b79c');
            if(i%4===0)skull(x,y-3,.81);
          }
          const m=ydOfficeMesh(c,a,281,1,-d),slate=['#7b7077','#534e61','#373142'];
          m.box(0,0,0,28,36,6,slate);
          m.box(-5,0,6,16,32,5,slate);
          m.box(-6,0,11,10,30,41,slate);
          m.box(-6,0,52,10,24,6,slate);m.box(-6,0,58,10,15,4,slate);
          m.box(0,0,16,2,25,33,['#a89b94','#282838','#252430']);
          m.box(-6,0,62,4,5,25,bronze);m.box(-6,0,77,4,17,4,bronze);
          skull(...m.point(2,0,39),1.1);
          for(let j=0;j<3;j++)m.line([2,j-9,28-j*4],[2,9-j,28-j*4],'#a29697',2);
          for(let j=-1;j<2;j++)wax(a+j*9,281,10+rnd(13));
          glow(a,247,56,'#83ecbf38',1.8);
        }
      }else if(theme==='beast'){
        for(let j=0;j<168;j++){
          const a=rnd(226)-113,b=rnd(226)-113;
          oval(320+a+b,294+(b-a)*.5,12+rnd(22),5+rnd(6),rnd(2)?'#394b4766':'#11132044');
        }
        for(const d of [-1,1]){
          const a=320+223*d;
          c.save();c.translate(a+37*d,168);c.scale(-d,1);web(0,0,131);c.restore();
          for(let i=0;i<14;i++){
            const x=a+rnd(67)-34,y=265+rnd(42),h=rnd(19);
            rect(x-2,y-h,5,h,'#8e8585');oval(x,y-h,7,5,'#744477');oval(x-1,y-h-2,5,3,'#b4769f');
            rect(x-4,y-h-3,3,1,'#f1e0e0');
          }
          for(let i=-1;i<=1;i++) {
            const x=a+i*16,y=288+i*5,h=22+rnd(18);
            oval(x,y,19,6,'#090c1bba');oval(x,y-h/2,13,h*.65,'#393244');
            oval(x-2,y-h/2-2,11,h*.58,'#80758f');oval(x-6,y-h*.78,4,7,'#c1b1c9');
            for(let j=0;j<5;j++)line(x-9,y-h+j*6,x+9,y-h+6+j*6,'#c1b1c96e',2);
          }
          glow(a,268,98,'#aa7af024');
        }
        for(const j of [0,1,2]){
          const a=320+(j-1)*59,b=171+Math.abs(j-1)*22;
          c.save();c.translate(a-35,b-39);web(0,0,78);c.restore();
        }
      }else if(theme==='demons'){
        diamond(320,291,261,'#2d081566');
        for(let j=0;j<11;j++){
          const theta=j*.571;
          let x=320,y=288;
          for(let i=0;i<9;i++){
            const a=x+cos(theta)*20+rnd(27)-13,b=y+sin(theta)*10+rnd(19)-9;
            line(x,y,a,b,'#170c15',8);line(x,y+3,a,b+3,'#93362d',5);line(x+1,y+4,a+1,b+4,'#f58544',2);
            if(i%2===0)glow(a,b,37,'#f6471974',.53);
            x=a;y=b;
          }
        }
        sigil(320,289,83,'#d17446');
        for(let d of [-1,1]){
          glow(320+224*d,270,82,'#e9471961');
          for(let j=-2;j<3;j++)crag(320+(226+j*17)*d,272+(j+2)*7,87-Math.abs(j)*26+rnd(15));
          for(let j=0;j<3;j++)crag(320+(7+15*j)*d,167+j*8,46-j*8);
        }
      }else {
        barracks();
      }
    }
    function habitatLight(t){
      if(theme==='green'){
        for(let i=-1;i<2;i++)fire(551+i*10,289,t+i*.24,.44);
        for(let j=0;j<6;j++){
          const v=(t*12+j*8)%48;
          glow(549+7*sin(j+v*.12),252-v,6+v*.24,'#c6c1af28',1.5);
        }
        return;
      }

      for(const d of [-1,1]){
        const x=320+d*224;
        if(theme==='demons')fire(x,296,t+d,.6);
        for(let j=0;j<7;j++){
          const u=(t*12+j*13)%93,a=x+34*sin(j*19+d*u*.07),b=296-u;
          const light=theme==='undead'?'#75f9e3':theme==='demons'?'#ff8b49':'#daaae9';
          glow(a,b,12,light+'51',1.4);
          rect(a-1,b,2,3,light);
        }
      }
    }
    // The inn, nest, reliquary and bathhouse each have a service point and
    // permanent beds. An unclaimed bed is usable scenery, not a closed vitrine.
    const quarters=ydBunks38;
    function bunk(x,y,d,i){
      const dead=theme==='undead',m=ydOfficeMesh(c,x,y,1,d);
      const cloth=['#933844','#456883','#986638','#536039','#823244','#514e69','#7a5b2f'][i%7];
      oval(x,y+3,36,13,'#080914b5');
      if(dead){
        const stone=['#736d7a','#484357','#292438'];
        m.box(0,0,1,44,24,7,stone);
        m.box(0,0,7,49,29,3,['#94848e','#51475b','#302938']);
        m.box(0,0,10,46,26,6,stone);
        m.box(0,0,16,42,22,3,['#452235','#332237','#242331']);
        m.box(0,0,19,39,19,1,['#562639','#332035','#261e2d']);
        for(const v of [-1,1])m.box(0,12*v,16,46,3,5,stone);
        for(const u of [-21,21])m.box(u,0,16,3,26,5,stone);
        for(const u of [-19,-13,13,19])m.box(u,13,3,2,2,16,bronze);
        m.box(-22,0,16,5,22,11,stone);m.box(-22,0,27,6,13,3,stone);
        skull(...m.point(-21,0,30),.71);
      }else{
        m.box(-21,0,8,4,22,21,walnut);
        m.box(-21,0,27,6,25,3,bronze);
        for(const u of [-20,20])for(const v of [-10,10]){
          m.box(u,v,0,4,4,10,walnut);
          m.box(u,v,1,5,5,2,bronze);
        }
        m.box(0,0,6,44,22,6,walnut);
        m.box(0,0,12,42,20,4,['#c9ac85','#886552','#6a4e42']);
        m.box(-14,0,16,10,16,4,['#ead3b1','#b69474','#936b55']);
        m.box(-14,0,20,8,14,1,['#ffebc9','#ad8459','#795544']);
        // Folded quilt and embroidered hems hang below the mattress.
        m.box(6,0,10,28,24,9,[cloth,kSh(cloth,.67),kSh(cloth,.42)]);
        for(const u of [-7,-4,14,17]){
          m.line([u,-12,19],[u,12,19],'#d2af79');
          m.line([u,12,19],[u,12,10],'#a4734c');
        }
        for(const u of [-1,4,9])m.box(u,0,19,2,24,1,[kSh(cloth,1.18),cloth,kSh(cloth,.74)]);
        m.box(21,0,9,3,23,6,walnut);
        for(const u of [-21,21])for(const v of [-11,11]){
          const h=u<0?34:20;
          m.box(u,v,5,4,4,h-5,walnut);
          m.cylinder(u,v,h,2.7,3,bronze,8);
        }
      }
    }
    function bedding(x,y,d,i) {
      if(theme==='undead'||theme==='green'||theme==='watch'&&i===0){
        bunk(x,y,d,i);
      }else if(theme==='demons'){
        // A heated stone bath with rolled velvet towels and a brass rail.
        const m=ydOfficeMesh(c,x,y,1,d),stone=['#925949','#59323d','#351f2c'];
        oval(x,y+5,37,15,'#120f1a');
        m.cylinder(0,0,0,23,8,stone,16);m.cylinder(0,0,8,24,2,bronze,16);
        m.cylinder(0,0,10,23,2,stone,16);
        m.cylinder(0,0,12,19,0,['#8e2924'],16);m.cylinder(0,0,12,16,0,['#ce552f'],16);
        for(let j=0;j<16;j++){
          const a=Math.PI*j/8;
          m.line([19*cos(a),19*sin(a),12],[23*cos(a),23*sin(a),12],'#4c2030');
        }
        glow(x,y-9,36,'#ff630d8a',.61);
        for(let j=0;j<3;j++)oval(x-13+j*8,y-11+j%2,3,1,'#fcc15f');
        for(let j=0;j<3;j++){
          m.box(-14,12,12+4*j,10,13,4,['#a94a4b','#83213a','#592333']);
          m.line([-16,6,16+4*j],[-16,18,16+4*j],gilt);
        }
        for(const u of [-8,8])m.box(u,-20,11,3,3,10,bronze);
        m.box(0,-20,21,19,3,3,bronze);
      }else{
        const m=ydOfficeMesh(c,x,y,1,d),wicker=['#977462','#654b47','#47303a'];
        oval(x,y+4,34,13,'#20171d');
        for(let j=0;j<4;j++)m.cylinder(0,0,2*j,20+j,2,wicker,14);
        m.cylinder(0,0,8,20,0,['#565068'],14);
        for(let j=0;j<7;j++){
          const u=22*cos(j*.449-.54),v=22*sin(j*.449-.54);
          m.line([u,v,1],[u,v,9],'#bb9063',2);
        }
        y-=6;
        for(let j=0;j<45;j++){
          const a=x+sin(103*j)*27,b=y+sin(j*3.1)*9;
          line(a,b,a+5,b+2,j%2?'#aab0ca':'#49343d');
        }
        for(const j of [1,2,3]) {
          const r=j*6+14;
          c.strokeStyle=j%2?'#ddd8f587':'#abaacf77';
          c.beginPath();c.ellipse(x,y-2,r,r*.44,j*.07,0,Math.PI*2);c.stroke();
        }
      }
    }
    function quartersProps(){
      const slots=quarters[theme]||[];
      for(const [i,[x,y]] of slots.entries()){
        const d=x<=320?1:-1;
        fixture(x-d*25,y+8,88,94,()=>bedding(x-d*25,y+8,d,i));
        const a=x+d*45;
        if(theme==='beast'){
          fixture(a+17*d,y+8,80,96,()=>projection(()=>prop(['eggs','silk','meat','silk','meat'][i],a+17*d,y+8,.86)));
          continue;
        }
        const high=theme==='demons';
        const copper=theme==='undead'?'#537676':high?'#934231':'#89603c';
        if(theme==='green' && (i<2||i>3)){
          if(i%2===0&&i<6) {
            fixture(320,y+8,108,90,()=>{oakTable(320,y+8,49,49,19);wax(320,y-14,10)});
          }
        }else{
          fixture(a,y+8,80,92,()=>{
          oakTable(a,y+8,26,22,19,copper,d);
          if(theme==='undead') {
            const b=a+d*12;
            rect(b-3,y-25,7,13,'#28606c');oval(b,y-23,5,5,'#4d8c86');
            rect(b-2,y-31,5,7,'#559892');rect(b-2,y-31,5,3,'#bd9568');
            rect(b-2,y-25,2,5,'#9befe0');glow(b,y-21,21,'#80efda45');
          }
          });
        }
        // Low backless stool toward the room, below the dining animation.
        fixture(x+d*16,y+6,44,58,()=>paddedSeat(x+d*16,y+6,.53,high?'#893139':'#996843'));
      }
    }
    function vacant(x,y,selected){
      // A hanging vacancy seal leaves the bed and its surroundings visible.
      const d=x<=320?1:-1;
      const a=x-d*25,b=y-32;
      line(a,b,a,b+18,'#533834',3);line(a,b,a,b+16,brass);
      if(selected)glow(a,b,60,'#ffb55e66');
      diamond(a,b,15,'#151326',19);diamond(a,b,13,'#9a6544',16);diamond(a,b,11,'#342736',14);
      oval(a,b-3,5,7,'#c9a16c');oval(a,b-3,3,5,'#301d29');rect(a-6,b-3,13,9,gilt);
      rect(a-1,b-1,3,4,'#4e2a31');
      return [a,b];
    }
    function barracks(){
      // Short straw, mushrooms, a half-empty barrel and the supper pot.
      for(let s of [-1,1]){
        let x=320+218*s,y=269;
        for(let i=0;i<5;i++){
          let a=x+rnd(35)-17,b=y+rnd(17)-9;
          rect(a,b-8,3,8,'#d7ad75');oval(a+1,b-8,5,4,'#883c36');rect(a,b-11,2,2,'#f8cb9d');
        }
        for(let i=0;i<28;i++){
          let a=x-14+rnd(39),b=y-15+rnd(54);line(a,b,a+rnd(8),b+rnd(7),'#907449');
        }
      }
      keg(96,288,23);
      for(let i=0;i<10;i++) {
        const x=551+cos(i*.628)*25,y=287+sin(i*.628)*10;
        oval(x,y,7,6,'#201d26');oval(x,y-2,6,3,'#575059');
      }
      glow(551,282,60,'#ed692c77',.6);
      const cauldron=ydOfficeMesh(c,551,290),iron=['#615363','#3c333f','#231f30'];
      for(const [z,r,h] of [[0,10,5],[5,14,7],[12,16,12],[24,14,6]])
        cauldron.cylinder(0,0,z,r,h,iron);
      cauldron.cylinder(0,0,30,17,3,['#82624a','#594148','#392632']);
      cauldron.cylinder(0,0,33,15,0,['#171321']);
      cauldron.cylinder(.7,.7,33,12,0,['#b36a32']);
      for(let i=0;i<11;i++)rect(537+rnd(25),254+rnd(6),3,2,i%2?'#f7ac65':'#652f2a');
      line(557,257,570,233,'#583726',3);line(557,257,570,233,'#c48f58');
      rug(320,291,144,'#3d4629');
    }
    function fire(x,y,t,k) {
      const wind=sin(t*12+x)*2+sin(t*6+x);
      c.save();c.translate(x,y);c.scale(k,k);
      c.globalCompositeOperation='lighter';
      const f=reduceMotion?.88:.86+.14*sin(t*8.3+x)*sin(t*5.1+y);
      const r=T*.65*f;
      c.drawImage(glowSprite('wick',[[0,'rgba(255,212,117,.96)'],[.25,'rgba(255,139,49,.46)'],[1,'rgba(255,84,11,0)']]),-r,-r-T*.09,r*2,r*2);
      c.globalCompositeOperation='source-over';
      poly('#ff872e',-1,3,-6,-3,-5,-12,-3,-9,wind,-26*f,6,-10,5,-2,1,3);
      poly('#ffdc78',-1,1,-4,-4,wind*.65,-16*f,4,-3,2,2);
      oval(0,-4,3.5,8*f,'#fff4b7f4');
      let u=(t*14+x*7)%29;
      rect(R(sin(u)*5),-9-u,1,2,'#ffbd67');
      c.restore();
    }
    function actor(id,x,y,h,s,t,pose,seed) {
      // A resident is lit by the fixture on the side of their bed, so the
      // silhouette never reverses when they step across the camera centre.
      const ax=mode==='den'?quarters[theme]?.[seed-12]?.[0]??x:x;
      const lx=((ax<=320?96:544)-x)/T,ly=(156-y)*2/T;
      const light={
        dx:(ly+lx)*R2,dy:(ly-lx)*R2,shade:.52,
        strength:Math.min(.92,.56+.42/(1+(lx*lx+ly*ly)*.09)+.045*cos(t*5)),
        color:theme==='undead'?'#9ae6dd':theme==='beast'?'#cdc1f3':'#ffce94'
      };
      const ground={y,pitch:.5,range:Math.max(14,Math.min(h*.83,(428-y)*1.24))};
      if(typeof ydActor==='function')ydActor(c,id,x,y,h,s,{pose,seed,t,light,ground});
      else c.drawImage(sprite(id,0,false,false),x-h*.35,y-h,h*.7,h);
    }
    function buildingSite(t) {
      // All unfinished wings share one transparent stamp. No exhibits,
      // inventory, room seeds or creature clocks enter this scene.
      if(!ydOfficeArt.siteArt){
        const art=document.createElement('canvas'),out=c;
        art.width=464;art.height=340;
        c=art.getContext('2d');c.translate(-88,-68);
        const dark='#271d24',oak='#754631',edge='#bc8750',shadow='#0907128c';
        const slab=(x,y,w,h,k)=> {
          box(x,y,w,h,k?'#686574':'#555765','#383341','#242233');
          line(x-w+1,y-h,x,y-h+w/2,'#8a8180');
          line(x-w+5,y-h+1,x-4,y-h+w/2-3,'#696575');
          rect(x+3,y-h-2,4,1,'#423f4f');rect(x+5,y-h-1,2,1,'#827c7d');
        };
        // Open mortar bed on the room grid. A stepped course of flagstones
        // leaves room for chalk marks, spacers and the mason's offcuts.
        diamond(320,291,190,'#14121b');
        diamond(320,293,183,'#32282a');
        for(let i=0;i<6;i++)for(let j=0;j<6;j++){
          const x=320+(i-j)*30,y=218+(i+j)*15;
          if(i+j<4||j<2||i===0||(i===3&&j===2))slab(x,y,29,6,(i+j*3)%3);
          else{
            line(x-30,y,x,y+15,'#977e624a');line(x,y+15,x+30,y,'#977e624a');
            for(let a=0;a<8;a++){
              const u=x+sin(i*7+j+a*5)*17,v=y+cos(j*8+i*2+a*3)*6;
              diamond(u,v,a%3+2,shadow);diamond(u,v-1,a%3+1,a%2?'#736355':'#524141');
            }
          }
        }
        // Trestles run parallel to a wall. Shade the posts, then put the
        // walkboards and ladder in front so the joints read in isometry.
        poly(shadow,109,262,254,188,317,235,194,302);
        const strut=(x,y,a,b,w=5)=>{
          line(x-1,y-1,a-1,b-1,dark,w+2);line(x,y,a,b,oak,w);line(x,y,a,b,edge);
        };
        for(let z=0;z<2;z++){
          c.save();c.transform(1,-.5,0,1,109+21*z,252+11*z);
          if(z){
            poly('#926141',-8,-101,151,-101,129,-122,-29,-122);
            for(let i=0;i<=3;i++)rect(-8-i*7,-101-i*7,159,1,i===0?'#dca366':dark);
          }
          for(const x of [0,70,140]){
            rect(x-2,-136,11,138,dark);rect(x,-135,7,134,oak);rect(x,-134,2,130,edge);
            rect(x+4,-131,1,84,'#512b25');rect(x-2,-6,11,6,'#332c34');
          }
          for(const y of [-129,-101,-31]){
            rect(-6,y,159,9,dark);rect(-5,y,158,6,oak);rect(-4,y,157,1,edge);
            for(const x of [0,70,140])rect(x+1,y+2,2,2,'#d7ad71');
          }
          if(z){
            for(const x of [0,70]){
              strut(x,-92,x+69,-32,4);strut(x,-31,x+68,-97,4);
              rect(x+34,-64,4,4,dark);rect(x+35,-63,2,2,gilt);
            }
            for(const x of [-2,68,138])for(let i=0;i<3;i++)rect(x,-102+i*3,11,2,i===1?'#865838':'#bd935e');
          }
          c.restore();
        }
        // The block and tackle holds a keystone clear of the worktop.
        strut(267,167,313,126,6);strut(232,87,343,143,8);
        for(const x of [320,328])rect(x,137,2,61,'#bf905a');
        for(const y of [137,197]){
          oval(325,y,9,10,dark);oval(325,y,6,7,brass);oval(325,y,4,5,'#53382d');
          rect(324,y-2,3,3,gilt);
        }
        oval(324,258,37,11,shadow);
        for(const d of [-1,1])line(324,200,324+d*21,224,dark,3);
        slab(324,239,26,19,1);
        for(const d of [-1,1]){
          line(324,201,324+d*11,227,'#bb945f',2);
          rect(324+d*11,227,2,19,'#9b7045');
        }
        // Ladder feet and a short stack of dressed stone.
        for(let i=0;i<9;i++)strut(153+i*5,169+i*14,183+i*5,154+i*14,3);
        for(let j=0;j<2;j++)strut(148+j*30,152-j*15,197+j*30,293-j*15,5);
        oval(463,293,62,20,shadow);
        for(const [x,y,n] of [[462,267,3],[438,279,2],[486,279,2],[462,291,3],[422,306,1],[483,310,1]]){
          for(let i=0;i<n;i++)slab(x,y-i*13,23,13,i%2);
        }
        strut(440,306,480,239,3);
        poly(ink,453,239,472,231,492,239,505,254,483,244,471,240);
        poly('#a99e88',454,239,472,233,490,240,502,251,481,241,471,238);
        for(const [x,y,w] of [[151,274,9],[164,279,5],[205,305,7],[221,306,4],[501,303,7],[400,285,6],[438,324,8],[423,330,4]]){
          box(x,y,w,Math.ceil(w*.62),'#797172','#51464a','#2e2836');
        }
        // Rolled vellum, survey grid, brass dividers and wax seal.
        oval(323,356,87,26,shadow);
        for(const d of [-1,1]){
          strut(323+d*49,320,323+d*54,362);strut(323+d*56,324,323+d*31,369);
        }
        strut(276,350,367,350,3);
        box(323,326,76,8,'#895335','#58342c','#38232a');
        c.save();c.transform(1,.5,-1,.5,318,317);
        for(let i=-37;i<38;i+=12)rect(i,-37,1,74,'#563129');
        rect(-29,-25,59,54,dark);rect(-29,-27,58,53,'#d8bd8b');
        for(let i=-21;i<26;i+=6){rect(i,-25,1,47,'#91776264');rect(-27,i,52,1,'#91776264')}
        for(const [x,y,w,h] of [[-21,-16,26,22],[2,-7,17,18],[-14,4,19,13]]){
          rect(x,y,w,h,'#4e4b54');rect(x+2,y+2,w-4,h-4,'#a1977c');
        }
        for(const x of [-32,26]){
          rect(x,-28,7,56,'#935e3a');rect(x,-29,6,54,'#eed5a1');rect(x,-29,2,54,'#fff0c1');
        }
        rect(15,13,9,9,'#932e36');rect(16,14,6,2,'#df7060');
        for(const d of [-1,1])line(-12,-7,-12+d*9,13,dark,2);
        oval(-11,-7,4,4,brass);rect(-12,-9,3,3,gilt);
        c.restore();
        // Iron lantern. Only its warm pool of light changes at runtime.
        oval(377,319,11,4,ink);rect(369,294,16,25,dark);
        rect(371,296,12,17,'#e68c38');rect(373,299,7,13,'#fff2b0');
        for(const x of [371,379])rect(x,296,2,18,'#724528');
        rect(367,313,20,3,brass);rect(367,294,20,2,edge);
        poly(ink,367,294,374,286,380,286,387,294);
        line(368,293,376,287,gilt);rect(375,283,4,4,brass);
        glow(357,315,77,'#ffb74748',.52);
        c=out;
        ydOfficeArt.siteArt=art;
        ydOfficeArt.siteLight=glowSprite('wick',[[0,'rgba(255,212,117,.96)'],[.25,'rgba(255,139,49,.46)'],[1,'rgba(255,84,11,0)']]);
      }
      c.save();
      if(doorway(-1)&&!doorway(1)||doorway(-1)===doorway(1)&&foot.a>foot.b){
        c.translate(640,0);c.scale(-1,1);
      }
      c.drawImage(ydOfficeArt.siteArt,88,68);
      c.globalCompositeOperation='lighter';
      c.globalAlpha=reduceMotion?.65:.65+.12*sin(5*t)+.06*sin(8*t);
      c.drawImage(ydOfficeArt.siteLight,329,257,96,96);
      c.restore();
    }
    function castShadow(x,y,w,height) {
      // Project silhouettes away from the nearer wall fixture.
      const light=x<320?124:516,dx=(x-light)*height/260,dy=(y-172)*height/385;
      const shape=c.createLinearGradient(x,y,x+dx,y+dy);
      shape.addColorStop(0,'#060612a8');shape.addColorStop(1,'#0606123d');
      poly(shape,x-w,y,x-w+dx,y+dy,x+dx,y+dy+w*.45,x+w+dx,y+dy,x+w,y,x,y+w*.42);
      glow(x+dx*.6,y+dy*.6,w*1.6,'#09061867',.48);
    }
    // The pedestals, cases and display models share one ground anchor.
    // Reuse the carved masonry, leaving the model and reflections independent.
    const plinths=new Map();
    function plinth(x,y,w){
      if(c.globalCompositeOperation!=='destination-out')castShadow(x,y,w,83);
      if(!plinths.has(w)){
        const base=document.createElement('canvas');
        const g=furnishing(base,w*3+2,w+42),cx=w*1.5+1,cy=w*.5+32;
        const {box,line,face}=ydOfficeMesh(g,cx,cy);
        const rim=['#cd9c63','#986345','#603c33'],shale=['#545366','#393445','#211f30'];
        box(0,0,-1,w+5,w+5,1,['#0d0b18b5','#08071592','#09091596']);
        box(0,0,0,w,w,4,shale);
        box(0,0,4,w-2,w-2,2,rim);
        box(0,0,6,w-5,w-5,14,['#44394a','#302739','#1a1927']);
        const a=w/2-3;
        for(const [u,v] of [[-a,a],[a,-a],[a,a]]){
          box(u,v,6,3,3,14,shale);box(u,v,7,3.8,3.8,2,rim);
          box(u,v,17,4,4,2,rim);
        }
        for(const side of [0,1]){
          const A=(u,z)=>side?[a+.65,u,z]:[u,a+.65,z];
          for(let i=-1;i<=1;i++){
            const mid=i*(a-2)*.55;
            face([A(mid-3,13),A(mid,17),A(mid+3,13),A(mid,9)],'#0e0e1c');
            line(A(mid-3,13),A(mid,9),'#836049');
            line(A(mid,9),A(mid+3,13),'#634538');
          }
        }
        box(0,0,20,w-2,w-2,3,shale);
        box(0,0,23,w,w,2,rim);
        box(0,0,25,w-1,w-1,2,['#7c634d','#4b4051','#353042']);
        box(0,0,27,w-4,w-4,1,['#1d1b2b','#e6bd77','#b7885a']);
        for(let i=0;i<3;i++){
          const r=[5,3.5,1.7][i],z=13;
          face([[a-r,a+r,z],[a,a,z+1.4*r],[a+r,a-r,z],[a,a,z-1.4*r]],['#d9b477','#632937','#b54844'][i]);
        }
        plinths.set(w,base);
      }
      c.drawImage(plinths.get(w),x-w*1.5-1,y-w*.5-32,w*3+2,w+42);
    }
    function sealed(y,w){
      // Violet velvet curtains and a little brass padlock. No silhouettes or
      // tooltip names from branches that are still hidden in the dungeon.
      for(let d of [-1,1]){
        poly('#181725',0,y-w*.5,w*d,y,w*d,0,0,w*.5);
        for(let i=1;i<5;i++){
          let a=w*i*d/5,b=y-w*.5+Math.abs(a)*.5;
          poly(i%2?'#312339':'#221d30',a,b,a+w*.14*d,b+w*.07,a+w*.1*d,Math.abs(a)*.5,a,Math.abs(a)*.5);
        }
      }
      oval(0,-12,14,14,'#170e17');oval(0,-12,12,12,'#80343a');oval(0,-12,9,9,'#52202f');
      oval(0,-14,5,7,'#c9a16c');oval(0,-14,3,5,'#301d29');rect(-6,-14,13,9,gilt);
      rect(-1,-12,3,4,'#4e2a31');
    }
    // Preserve the four destinations on a new profile. Each real display
    // replaces one sample. Never repeat a model, even on a partial podium.
    function studyDisplay(showcase,kept) {
      const samples=['spikes','goblin','loot','plan'];
      const used=new Set(showcase.map(o=>o.id));
      const hits=ydMemoryCases.map(({id,x,y,w},i)=>{
        if(i>3)return {id,x,y:y-43,r:43,w,floor:y,empty:!kept?.has(id)};
        const entry=showcase[i];
        const model=entry?.id||(!used.has(samples[i])?samples[i]:samples.find(k=>!used.has(k)));
        used.add(model);
        return {id,x,y:y-43,r:43,w,floor:y,model,count:entry?.count};
      });
      // Back to front, so that a nearer case covers the one behind it.
      for(const h of [...hits].sort((a,b)=>a.floor-b.floor))glass(h.model||h.id,h.x,h.floor,h.w,0,false,h.empty);
      return hits;
    }
    // All cabinets in this room use the same brass and glass. The two
    // transparent layers flank the model, including during worker clipping.
    const windows=new Map();
    function windowLayer(x,y,w,h,front){
      const key=w*2+Number(front),left=x-w-6,top=y-32-h-w*.5;
      const width=2*w+12,height=w+h+10;
      let layer=windows.get(key);
      if(!layer){
        layer=document.createElement('canvas');
        const out=c;c=furnishing(layer,width,height);c.translate(-left,-top);
        try{windowMesh(x,y,w,h,front)}finally{c=out}
        windows.set(key,layer);
      }
      c.drawImage(layer,left,top,width,height);
    }
    function windowMesh(x,y,w,h,front){
      const a=w*.5-1;
      const mesh=ydOfficeMesh(c,x,y-28);
      const posts=[[-a,-a],[-a,a],[a,-a],[a,a]];
      const bronze=['#f0c77e','#b88558','#70504a'];
      function panel(i,j,front){
        const A=posts[i],B=posts[j];
        const at=(u,z)=>[A[0]+u*(B[0]-A[0]),A[1]+u*(B[1]-A[1]),z];
        mesh.face([at(0,0),at(1,0),at(1,h),at(0,h)],front?'#82d2f510':'#66a5cb19');
        mesh.line(at(0,h),at(1,h),front?'#e7c696':'#9db6bf',1);
        if(front){
          mesh.face([at(.06,h-2),at(.16,h-2),at(.50,6),at(.44,6)],'#ddf5ff1c');
          mesh.line(at(.04,h*.65),at(.04,h*.92),'#defaff96');
        }
      }
      if(!front){
        for(const i of [1,2])panel(0,i,false);
        for(const [u,v] of posts.slice(1,3)){
          mesh.box(u,v,0,1.4,1.4,h,['#a4b8c5','#a88153','#745345']);
          mesh.box(u,v,0,3,3,4,bronze);
        }
        return;
      }
      for(const i of [1,2])panel(i,3,true);
      mesh.face([0,1,3,2].map(i=>[...posts[i],h]),'#b4d5e417');
      mesh.line([a,a,0],[a,a,h],'#d2dfe33b');
      for(const [u,v] of posts.slice(1)){
        mesh.box(u,v,h-2,3.5,3.5,3,bronze);
        mesh.box(u,v,h+1,2,2,2,bronze);
      }
    }
    function glass(id,x,y,w,t,locked=false,empty=false) {
      plinth(x,y,w);
      const h=Math.round(w*1.48);
      windowLayer(x,y,w,h,false);
      if(locked){
        c.save();c.translate(x,y-28);sealed(-h,w-2);c.restore();
      }else{
        glow(x,y-28-h*.46,w*1.1,beam+'43',1.18);
        oval(x,y-27,w*.78,w*.32,'#070612b0');
        if(empty){   // a cushion waits for the first keepsake
          const mesh=ydOfficeMesh(c,x,y-28);
          mesh.cylinder(0,0,0,11,3,['#8d3a41','#64283a','#431c2e'],10);mesh.cylinder(0,0,3,8,1,['#a34d4b','#64283a','#431c2e'],10);
        }else if(mode==='study'&&MONSTERS[id])ydStudyFigurine(c,id,x,y-28,w);
        else if(id==='mem_monster'&&ydMemoryStatue)ydStudyFigurine(c,ydMemoryStatue,x,y-28,w);
        else ydOfficeModel(c,id,x,y-28,(w-3)*1.95,t);
      }
      windowLayer(x,y,w,h,true);
    }
    // Darts in the watch post and training hall use the actual returner's
    // name. These are local office memories, never shown on a guest visit.
    function wanted(){
      const witness=clock?.news?.a;
      if(!witness||!['watch','sports'].includes(theme))return;
      const x=theme==='watch'?438:430,y=theme==='watch'?174:177;
      c.save();c.translate(x,y);c.rotate(.06);
      rect(-33,-39,66,79,ink);rect(-31,-37,62,75,'#ad764b');rect(-29,-35,58,70,'#e1ba7e');
      rect(-25,-32,50,5,'#80343a');rect(-2,-36,5,4,gilt);
      oval(0,-5,19,19,'#9b4c37');oval(0,-5,15,15,'#edc789');
      oval(0,-6,9,10,'#784a36');rect(-9,-12,18,8,'#2e2836');
      poly('#4a4657',-12,-12,-6,-20,3,-23,10,-16,11,-12);
      line(-11,-13,10,-13,'#c7c1ad',2);
      for(const d of [-1,1])rect(4*d-1,-9,3,2,'#fff2bf');
      c.font='16px "Jersey 10",monospace';c.textAlign='center';c.fillStyle='#392129';c.fillText(witness,0,29,53);
      const n=[8,62].includes(clock.talk?.story)?clock.talk.turn+1:2;
      for(let j=0;j<n;j++){
        const a=[-12,9,-3,3][j],b=[-3,8,-17,-8][j];
        line(a,b,a+14,b-10,ink,3);line(a,b,a+14,b-10,gilt);
        poly('#a72e3c',a+8,b-7,a+10,b-14,a+17,b-14,a+16,b-7);
        line(a+9,b-7,a+15,b-12,'#fc7967');
      }
      c.restore();
    }
    function business(t){
      const talk=clock?.talk,b=clock?.bubble;
      if(!b||!talk)return;
      const x=b.x+(b.x>=320?-24:24),y=b.y+39+R(2*sin(5*t));
      if(talk.story==='mushroom'){
        const count=1+(talk.chapter||0);
        for(let i=0;i<count;i++){
          const a=x+[0,-11,11][i],z=y+(i?7:0);
          rect(a-3,z-1,6,11,'#ffd9a8');oval(a,z-2,9,6,'#ac3235');
          oval(a,z-5,6,4,'#dc5736');rect(a-4,z-6,3,2,'#fff1c3');
          rect(a+2,z-3,3,2,'#fff1c3');
        }
      }else if(talk.story==='pancake'){
        const z=R(18*Math.abs(sin(3*t)));
        oval(x,y+5,16,5,ink);oval(x,y+4,15,4,'#d7c6ba');
        for(let i=0;i<3;i++){
          const a=y-i*4-(i===2?z:0);
          oval(x,a,12,4,'#994d32');oval(x,a-2,12,4,'#ffb95c');
        }
        rect(x-3,y-13-z,6,4,'#fff6b8');
      }else if(talk.story==='onion'){
        oval(x,y,10,10,'#8e6242');oval(x,y-2,9,9,'#ffdf95');
        for(const d of [-1,1])line(x,y-6,x+6*d,y-14,'#87a848',3);
        oval(x-3,y-5,2,4,'#fff6cd');
      }else if(talk.story==='hand'){
        oval(x,y+2,8,7,'#e3bd83');rect(x-3,y+7,6,5,'#ffebc5');
        for(let i=-2;i<=2;i++){
          const a=x+i*3;
          line(a,y+1,a+i*2,y-13+2*Math.abs(i)+R(2*sin(i+t*5)),'#fff2c9',2);
        }
      }else if(talk.story==='tab'){
        rect(x-12,y-10,25,20,brass);rect(x-11,y-9,23,18,'#ead2a0');
        for(let i=0;i<6;i++)line(x-9+3*i+(i>3?3:0),y-6,x-9+3*i+(i>3?3:0),y+5,ink);
        line(x-10,y+6,x+2,y-6,'#992c42',2);
      }else if(talk.story==='book'){
        for(const d of [-1,1]){
          poly('#873a38',x,y-8,x+d*16,y-12,x+d*16,y+7,x,y+12);
          poly('#f5dcad',x,y-6,x+d*14,y-10,x+d*14,y+5,x,y+9);
          for(let i=-1;i<=1;i++)line(x+d*3,y+i*4,x+d*11,y-2+i*4,brass);
        }
        line(x,y,x-1,y+14,'#ae2b45',2);
      }else if(talk.story==='bell'){
        const z=R(4*sin(t*9));
        rect(x-2,y-13,5,5,brass);oval(x,y-2,9,10,gilt);
        rect(x-12,y+4,24,4,brass);oval(x+z,y+9,3,3,'#ffd56e');
      }else if(talk.story==='egg'){
        oval(x,y,10,14,ink);oval(x,y,9,13,'#ffe5b8');oval(x-3,y-5,3,5,'#fffada');
        for(let i=0;i<talk.turn;i++)line(x-4+i*3,y+i*2,x-1+i*3,y-2+i*2,brass,2);
      }else if(talk.story==='bone'){
        line(x-7,y+6,x+8,y-6,'#edcc9d',5);
        for(const d of [-1,1])for(const a of [-2,2])oval(x+d*8+a,y-d*7+a,4,4,'#ffecbc');
      }else if(talk.story==='duck'){
        oval(x,y+3,12,8,'#e4982a');oval(x+5,y-6,7,7,'#ffda48');
        rect(x+10,y-5,7,4,'#ea7b27');rect(x+6,y-9,3,3,ink);
        oval(x-4,y+2,6,3,'#ffe578');
      }else if(talk.story==='die'){
        box(x,y+10,12,12,'#ffebc5','#cb9561','#926040');
        for(const d of [-1,0,1])oval(x+d*4,y-2+d*2,1.5,1.5,ink);
      }else if(talk.story==='ball'){
        oval(x,y,12,12,ink);oval(x,y,10,10,'#b5483b');
        line(x-9,y+3,x+8,y-4,gilt,3);line(x-4,y-8,x+4,y+8,gilt,2);
      }else if([4,23,49].includes(talk.story)){
        oval(x,y+5,14,4,ink);oval(x,y+3,13,4,'#d7a663');
        rect(x-12,y,23,4,'#a63a3c');rect(x-11,y-3,24,4,'#6c9d4f');
        oval(x,y-5,13,5,'#d18a48');line(x-8,y-7,x+7,y-7,'#ffd096',2);
      }else if([14,16,20,28,44,45].includes(talk.story)){
        rect(x-13,y-8,26,17,ink);rect(x-12,y-7,24,15,'#ebcf9c');
        for(const d of [-1,1])line(x+d*11,y-7,x,y+1,'#895333');
        oval(x,y+2,3,3,'#9c2834');
      }else if(talk.story===42){
        rect(x+7,y-5,6,9,brass);rect(x+7,y-3,4,5,ink);
        rect(x-9,y-7,18,14,'#ffd7af');rect(x+4,y-7,5,14,'#b67c56');
        oval(x,y-7,9,4,'#ffe9c3');oval(x,y-7,7,3,'#562d29');
        for(let i=0;i<2;i++){
          const a=Math.round(t*10+i*8)%16;
          oval(x+2*sin(a*.6)+i*4-2,y-13-a,2,4,'#f1e4d691');
        }
      }else if(talk.story===41||talk.story===53){
        oval(x,y,12,12,ink);oval(x,y,10,10,gilt);oval(x,y,8,8,'#5e362c');
        line(x,y,x+6*sin(3*t),y-6*cos(3*t),'#ffedc7',2);
        line(x,y,x-5,y,gilt,2);
        for(const d of [-1,1])oval(x+d*9,y-10,5,3,brass);
      }else if(talk.story===50||talk.story===52){
        for(let i=0;i<2;i++){
          c.save();c.translate(x+i*7,y);c.rotate(i?.19:-.25);
          rect(-9,-12,18,24,ink);rect(-8,-11,16,22,'#fde1b5');
          diamond(0,0,5,i?'#a43348':'#263748',7);c.restore();
        }
      }else if(talk.story===60||talk.story===61){
        for(const d of [-1,1])line(x+d*8,y-15,x,y,'#b03146',4);
        oval(x,y+3,9,9,brass);oval(x,y+2,8,8,gilt);diamond(x,y+1,4,'#ffc038',6);
      }else if(talk.story===54||talk.story===63){
        rect(x-3,y-9,6,18,'#ffecbd');rect(x-9,y+8,18,4,brass);
        fire(x,y-11,t,.48);
      }else if(talk.story===9){
        rect(x-11,y-2,22,10,'#854040');rect(x-11,y-2,22,3,'#f4dab6');
        rect(x-1,y-12,3,10,'#e9b568');diamond(x,y-16,3,'#ffe97f',5);
        glow(x,y-16,17,'#ffb54366');
      }else if([15,35].includes(talk.story)){
        const v=R(5*sin(t*2));
        for(const d of [-1,1])oval(x+d*4,y+v,5,5,'#e44951');
        poly('#e44951',x-8,y+v+3,x+8,y+v+3,x,y+v+11);rect(x-5,y+v-3,3,2,'#ffdfb4');
      }else if(talk.story===13){
        line(x,y+10,x,y-23,brass,3);rect(x-14,y-28,28,21,ink);rect(x-13,y-27,26,19,'#c69c61');
        rect(x-2,y-25,5,10,'#7c182d');rect(x-2,y-13,5,4,'#7c182d');
      }
    }
    function phase(id,t,i){
      if(clock?.still382){
        const pose=clock.pin382?.[id]||'sleep';
        return {u:1,q:pose==='eat'?1:0,pose};
      }
      if(clock)return ydStaffPose38(clock,id,i,t);
      return {u:1,q:0,pose:'sleep'};
    }
    function call(id,t,i,order){
      cut=t;
      if(!clock)return;
      clock.cut=t;
      const p=ydStaff38(clock,id,i,clock.speech382??t);
      p.job=order==='eat'?'eat':'sleep';p.next=(clock.speech382??t)+9;
      if(reduceMotion||UI.calmTitle){
        p.q=p.job==='eat'?1:0;
        (clock.pin382??={})[id]=p.job;
      }
    }
    function resident(id,x,y,t,i,selected){
      const size=ydOfficeHeight38(clock?.roomScale38);
      const {u,q,pose:action}=phase(id,t,i);
      const d=x<=320?1:-1;
      const stride=q*q*(3-2*q);
      let a=x+d*(-25+stride*46);
      const raised=theme==='beast'?0:theme==='demons'?6:11;
      let b=y+R(sin(q*Math.PI)*9)-R(raised*Math.max(0,1-3*q));
      const walking=action==='walk';
      let pose=action;
      let face=u>12&&u<16?-d:d;
      const v=vignette(Math.min(cut,t)), blend=1-ease((t-cut)/.35);
      if(v>=0&&blend>0){
        const rise=(ease(v/.46)-ease((v-4.25)/1.13))*blend;
        face=d;
        if(rise>.32){
          pose=theme==='watch'?(i===0?(v<1.6?'cast':v<2.6?'idle':'cheer'):
            v<1?'work':v<2.34?'run':v<2.91?'attack':v<3.7?'cheer':'walk'):
            theme==='demons'?(v<1?'cast':v<2.5?'panic':'cheer'):
            theme==='beast'?(v<1?'work':v<2.5?'attack':v<3.3?'hurt':'panic'):
            i===0?(v<1?'attack':v<3.22?'idle':v<3.85?'hurt':'cheer'):
            v<1.65?'idle':v<2?'hurt':v<2.7?'attack':'cheer';
        }
        // The old lunge sent the hound through two tables. It now braces at
        // its own station and follows the thrown prop with its eyes.
        b-=rise*8*Math.max(0,1-((v-(i===0?3.5:1.75))/.23)**2);
      }
      if(clock?.talk?.actor===id){
        if(!walking)pose=clock.talk.pose;
        clock.bubble={x:a,y:b-size,line:clock.talk.line};
      }
      if(clock?.talk?.actor===id||clock?.talk?.other===id){
        const mate=clock.talk.actor===id?clock.talk.other:clock.talk.actor;
        const j=clock.roster.indexOf(mate);
        if(j>=0&&!walking)face=quarters[theme][j][0]>=x?1:-1;
        if(mate==='runner'&&!walking)face=x<320?1:-1;
      }
      const draw=()=>actor(id,a,b,size,face,t,pose,12+i);
      fronts.push({x:a,y:y+8,r:size*.61,h:size+24,paint:draw});
      oval(a,b+2,size*.32,7,'#100d17aa');
      if(selected)glow(a,b-28,60,'#ffbb6850');
      draw();
      if(pose==='eat'){
        for(let j=0;j<3;j++){
          const v=(t*2+j*.34)%1;
          rect(a+d*(21-v*13),b-15-v*15+j*2,2,2,j%2?'#ff8b54':'#fadeac');
        }
        // A satisfied little heart just before the bowl empties.
        if(u>9.0){
          const py=b-size-R((u-9)*11);
          glow(a+11,py,13,'#ea635a67');
          poly('#d44b52',a+5,py,a+8,py-4,a+11,py-2,a+14,py-4,a+17,py,a+11,py+6);
          rect(a+8,py-2,2,2,'#fecb96');
        }
      }
      if(pose==='sleep'){
        for(let j=0;j<2;j++){
          let z=(t*11+16*j)%30,px=a+8+z*.5,py=b-22-z;
          line(px,py,px+5,py,gilt,2);line(px+5,py,px,py+5,gilt,2);line(px,py+5,px+5,py+5,gilt,2);
        }
      }
      return [a,b-size*.4];
    }
    function paint(t,items,selected,visitor,owned){
      c=visible;
      c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(ground,0,0);
      projectGrid(c);c.imageSmoothingEnabled=grid.scale<1;
      if(clock){cue=clock.cue;cut=clock.cut}
      if(t>cut+9){cut=Infinity;if(clock)clock.cut=cut}
      for(const [x,y] of lights)fire(x,y,t,1);
      const v=mode==='den' && t<=cut?vignette(t):-1;
      if(mode==='den')habitatLight(t);
      if(theme==='watch')bronzeBell(v);
      const hits=[];
      fronts.length=0;
      if(clock){
        clock.bubble=null;clock.roster=items;
        const cast=mode==='den'?items.filter(id=>!owned||owned.has(id)):
          mode==='club'?(ydHosts381[theme]||[]).map(n=>'staff'+n):[];
        // A starting barracks has only one unlocked resident. A messenger
        // can share their scene without selling or unlocking a second bed.
        clock.runner=mode==='den'&&cast.length>0&&
          (cast.length===1||clock.focus&&clock.record?.cast?.includes('runner'));
        if(clock.runner)cast.push('runner');
        clock.caller381=mode==='club'?clock.break381?.(t):null;
        clock.talk=cast.length>1?ydOfficeTalk38(clock,theme,cast,clock.speech382??t):null;
      }
      wanted();
      function target(id,x,y,r) {hits.push({id,x,y,r})}
      if(mode==='site')buildingSite(t);
      else if(mode==='club')commonRoom(theme,t,owned);
      else if(theme==='album'){
        floatingCards(t);target('album',320,243,102);
      }else if(mode==='study'){
        lord(t);
        for(const h of studyCases){
          hits.push(h);
          fronts.push({x:h.x,y:h.floor,r:h.w+2,h:h.w*2+40,paint:()=>glass(h.model||h.id,h.x,h.floor,h.w,0,false,h.empty)});
        }
        target('desk',320,178,68);
        const kept=selected&&studyCases.find(h=>h.id===selected);
        if(kept){
          glow(kept.x,kept.y,58,'#ffce8452');diamond(kept.x,kept.y-52,7,ink,9);diamond(kept.x,kept.y-52,5,gilt,7);
        }
        if(visitor>t){
          const b=320+R(sin(30*t)*3);
          diamond(b,51,13,ink,18);diamond(b,51,11,'#84293c',16);
          rect(b-2,40,5,13,gilt);rect(b-2,56,5,4,gilt);
        }
      } else {
        const positions=mode==='den'&&quarters[theme]?.length===items.length?quarters[theme]:ydCaseLayout38(items.length);
        if(!items.length){
          // An empty collection gets a surveyor's table and folded plans.
          plinth(320,320,68);ydOfficeModel(c,'plan',320,292,126,t);wax(280,294,19);wax(290,290,11);
          candles.splice(-2);
          fire(280,272,t,.46);fire(290,276,t,.46);
        }
        const troupe=[],queue=mode==='den'?scenery.slice():[];
        if(mode==='den')fronts.push(...scenery);
        for(const [i,id] of items.entries()){
          let [x,y]=positions[i];
          const locked=owned && !owned.has(id);
          if(mode==='den'){
            queue.push({y:y+8.1,paint:()=>{
              const [a,b]=locked?vacant(x,y,id===selected):resident(id,x,y,t,i,id===selected);
              if(!locked)troupe.push([a,b]);
              target(id,a,b,locked?42:49);
            }});
            if(!locked){
              const d=x<=320?1:-1;
              queue.push({y:y+8,paint:()=>dish(x+d*45,y-(theme==='beast'?0:11),phase(id,t,i).u)});
            }
          }else{
            if(selected===id){
              glow(x,y,84,'#ffce845a',.57);diamond(x,y+2,61,'#ebc376');diamond(x,y+2,58,'#443233');
            }
            const w=ydCaseWidth38(items.length);
            glass(id,x,y,w,t,locked);
            // The cabinet itself is transparent. Use the actual display model
            // and its glass faces so a silhouette remains visible between bars.
            fronts.push({x,y,r:w+2,h:w*2+40,paint:()=>glass(id,x,y,w,t,locked)});
            target(id,x,y-43,w+6);
          }
        }
        if(mode==='den'){
          if(clock?.runner){
            const [x,y]=paint.runner??=ydWalk38({foot,theme,wing:'den'}).seat(0,[318,355],[])||[320,355];
            const size=ydOfficeHeight38(clock.roomScale38),active=clock.talk?.actor==='runner',side=quarters[theme][0][0]<x?-1:1;
            const stamp=()=>{
              actor('goblin',x,y,size,side,t,active?clock.talk.pose:'idle',39);
              line(x-side*9,y-29,x+side*7,y-14,'#7e4925',3);
              rect(x+side*7-5,y-17,11,8,'#fee6b6');rect(x+side*7-1,y-14,3,3,'#9b3644');
            };
            fronts.push({x,y,h:size+22,r:42,paint:stamp});
            queue.push({y,paint:()=>{
              if(active)clock.bubble={x,y:y-size,line:clock.talk.line};
              stamp();
            }});
          }
          queue.sort((a,b)=>a.y-b.y);
          for(const item of queue)item.paint();
          officeGag(v,troupe);
        }
      }
      if(theme==='album')fronts.push({x:320,y:317,r:100,h:102,paint:()=>{
        poly(ink,220,282,320,232,420,282,420,317,320,367,220,317);
      }});
      if(mode==='site'){
        for(const [x,y,r] of ydFurniture38(mode,theme,0,true)){
          fronts.push({x,y,r,h:102,paint:()=>{
            c.save();c.beginPath();c.rect(x-r,y-74,r*2,119);c.clip();
            c.drawImage(ydOfficeArt.siteArt,88,68);c.restore();
          }});
        }
      }
      if(mode==='study')fronts.push({x:320,y:224,r:100,h:126,paint:()=>c.drawImage(table,220,166,200,126)});
      business(t);
      // A doorway on the near parapet is in front of furniture and beds.
      // Keep the entire sill open and never repaint the room behind it.
      for(const s of portalSides){
        drawPortal(s,true,'far');drawPortal(s,true,'near');
      }
      for(const [x,y] of candles)fire(x,y,t,.46);
      c.save();c.globalCompositeOperation='lighter';
      for(let j=0;j<72;j++){
        const a=320+(j%2===0?-1:1)*(126+59*sin(j*77)+sin(t+j)*8);
        const b=148+(j*7+t*6)%152;
        rect(a,b,1+j%2,1+j%2,'rgba(255,230,184,'+(.35+.27*sin(t+j))+')');
      }
      c.restore();
      return hits;
    }
    return {background,paint,call,play,shield,inFront,dispose(){ground.width=canvas.width=0}};
  }

  // ISO coordinates are fixed in both orientations. Save IDs and hall pages
  // remain independent of where the rooms sit on this map. The last number
  // is the floor radius in bridge tiles, measured from the centre to a door.
  // Local room canvases are scaled by the floor radius. Walkers already
  // draw in world coordinates, so compensate exactly once for residents.
  function ydOfficeHeight38(scale=1){return 72/scale}
  function ydOfficePlan(shape) {
    const tile=29.2,span=19;
    const grid={
      study:[0,0,7],
      gallery:[-1,-1,6], 'gallery-1':[-2,-2,5], 'gallery-2':[-3,-3,5],
      'gallery-3':[-4,-2,5], 'gallery-4':[-3,-1,4],
      den:[1,-1,6], 'den-1':[2,-2,5], 'den-2':[3,-3,5],
      'den-3':[4,-2,6], 'den-4':[3,-1,4],
      club:[0,-2,5], 'club-1':[-1,-3,5], 'club-2':[-2,-4,4],
      'club-3':[1,-3,6], 'club-4':[0,-4,4],
      vault:[-1,1,5], 'vault-1':[-2,0,5], 'vault-2':[-3,1,5], 'vault-3':[-2,2,4],
      archive:[1,1,5], 'archive-1':[2,2,6], 'archive-2':[1,3,5],
      'archive-3':[0,4,6], 'archive-4':[-1,3,4], 'archive-5':[-2,4,5]
    };
    // The hall of memory takes the space in front of the study. Every room
    // off the study's two axes moves out by the same step to make way for it.
    const room=2,out=n=>n*span+Math.sign(n)*room;
    const spot=id=>{const [i,j]=grid[id],u=out((i+j)/2),v=out((j-i)/2);return [u-v,u+v]};
    const layout={},scales={},paths=[],doors={},floors={};
    let rx=0,ry=0;
    for(const [id,[,,r]] of Object.entries(grid)){
      const [i,j]=spot(id),x=i*tile,y=j*tile/2,k=r/5;
      const [wing,page]=id.split('-');
      floors[id]=ydOfficeFootprint(ydOfficeHalls(wing)[+page||0]?.theme||wing);
      layout[id]=[600+x,300+y];scales[id]=k;doors[id]=[];
      rx=Math.max(rx,Math.abs(x)+320*k+16);
      ry=Math.max(ry,291*k-y-51+24,(floors[id].height-291)*k+y+51+24);
    }
    function link(from,id,trim){
      const [i,j]=spot(from),[u,v]=spot(id);
      const s=Math.sign(u-i),d=Math.sign(v-j),span=Math.abs(u-i),[left,top]=layout[from];
      const start=floors[from].reach(s,d)*scales[from],end=floors[id].reach(-s,-d)*scales[id];
      const length=span-start-end,n=Math.round(length),step=length/n;
      // The study has formal landings, service passages have loading bays.
      // Keep the first and last courses straight for the walking stencils.
      const bend=from==='study'?0:from.startsWith('den')?2:from.startsWith('club')?-1:
        id.startsWith('vault')?-2:id.startsWith('archive')?1:0;
      const courses=Array.from({length:n+1},(_,q)=>{
        const margin=Math.min(q,n-q),r=Math.abs(q-n/2);
        const turn=Math.sign(bend)*Math.max(0,Math.min(margin-1,Math.abs(bend)));
        const broad=margin>1&&r<=(from==='study'?1.5:1);
        const low=turn-1-(broad&&bend<=0?1:0),high=turn+1+(broad&&bend>=0?1:0);
        return {turn,low,high};
      });
      const project=(u,v)=>[left+320+s*tile*(u*step+start-v),top+291+d*tile*(u*step+start+v)/2];
      function at(distance){
        const q=distance/step,k=Math.floor(q);
        const turn=k<0||k>=n?0:courses[k].turn+(courses[k+1].turn-courses[k].turn)*(q-k);
        return [...project(q,turn),s];
      }
      function contains(x,y){
        const a=s*(x-left-320)/(2*tile),b=d*(y-top-291)/tile;
        const row=courses[Math.round((a+b-start)/step)];
        return !!row&&b-a>=row.low-.5&&b-a<=row.high+.5;
      }
      paths.push({from,id,s,d,trim,project,start,end,span,courses,step,at,length,contains});
      doors[from].push({s,d,id,...floors[from].gate(s,d)});
      doors[id].push({s:-s,d:-d,id:from,...floors[id].gate(-s,-d)});
    }
    for(const [wing,trim] of [['gallery','#674359'],['den','#40564a'],['vault','#714135'],['archive','#334d65']]){
      let from='study';
      for(const [index] of ydOfficeHalls(wing).entries()){
        const id=index?wing+'-'+index:wing;
        link(from,id,trim);
        from=id;
      }
    }
    // Food and leisure between the barracks and the staff entrance.
    for(const [from,to] of [
      ['den','club'],['club','club-1'],['club-1','club-2'],['club-1','club-4'],
      ['den-1','club-3'],['club','club-3'],['gallery','club']
    ])link(from,to,'#59422b');
    link('gallery','vault-1','#674359');  // blades / armoury
    link('den-1','den-4','#40564a');      // beast handlers / watch
    link('vault','vault-3','#714135');    // treasure / collection
    link('vault-3','archive-4','#334d65');// collection / blueprints
    return {shape,layout,scales,paths,floors,width:2*rx,height:2*ry,doors};
  }
  // Keep the bridge plan, never the projected pixels or active canvases.
  // Never retain an active office's event handlers after leaving the map.
  let ydOfficeStonework=null;
  const ydOfficeStart=performance.now()/1000;
  // The cheap schedule outlives canvases, room visits and changes of layout.
  // Use one office clock, advancing needs lazily whenever a hall is redrawn.
  const ydResidentClocks=[new Map(),new Map()];
  function ydResidentClock(hall,page){
    const clocks=ydResidentClocks[+!!window.YD.demo];
    if(!clocks.has(hall.theme))clocks.set(hall.theme,{cue:4.2+page*4.9,cut:Infinity});
    return clocks.get(hall.theme);
  }
  // Convert the office's two floor axes to dungeon tile coordinates once.
  // Only geometry survives between frames. Stone, iron and flames all go
  // through the current camera and the same depth pass as the residents.
  function ydOfficeBridges(world,plan) {
    const tile=29.2,T=tile/R2,slabs=[],edges=[],lamps=[];
    const position=([px,py])=>({px,py,x:(py+px/2)/tile,y:(py-px/2)/tile});
    const stone=['#736d72','#464350','#302e39'],brass=['#d4ad74','#97693e','#604031'];
    let detail,clock;
    for(const [index,path] of plan.paths.entries()){
      const {s,d,trim,courses,step,length}=path,n=courses.length-1,alongX=s===d;
      const at=(u,v)=>position(path.project(u,v)),floor=new Path2D();
      for(const [u,{low,high,turn}] of courses.entries())for(let v=low;v<=high;v++){
        const seed=tileHash(32*index+u,v+8);
        const cell={...at(u,v),seed,trim:v===turn?trim:null,w:alongX?step:1,h:alongX?1:step};
        floor.rect(cell.x-cell.w/2,cell.y-cell.h/2,cell.w,cell.h);
        slabs.push(cell);
        for(const [du,dv] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const adjacent=courses[u+du];
          if(!adjacent||(v+dv>=adjacent.low&&v+dv<=adjacent.high))continue;
          const east=du?alongX:!alongX,front=(du+dv)*d>0;
          const edge={...at(u+du/2,v+dv/2),east,front,seed,len:du?1:step};
          // The foundation meets the threshold. Only the raised railing
          // stops short of the oak leaves, in the door's own scale.
          const a=Math.max((u-.5)*step,.72*plan.scales[path.from]);
          const b=Math.min((u+.5)*step,length-.72*plan.scales[path.id]);
          if(du||b>a){
            const base=du?edge:at((a+b)/(2*step),v+dv/2);
            const pier=!du&&u===Math.max(2,Math.min(n-2,Math.round(n*(dv>0?.34:.66))));
            const span=du?1:b-a;
            edge.wall={d:base.py,paint:()=>parapet(base,span,east,pier)};
            if(pier){
              const lamp={...base,seed,floor};
              lamp.entry=[base.py,()=>torch(lamp)];
              lamps.push(lamp);
            }
          }
          edges.push(edge);
        }
      }
    }
    edges.sort((a,b)=>a.py-b.py);
    function project(g,camera,density,paint){
      // floorT and faceMap install absolute transforms. Give them precisely
      // the same origin and sampling grid as the upright objects in screenT.
      const saved=[ctx,rc,SP,CP,DPR,OX,OY,cam.s,cam.ox,cam.oy];
      g.save();
      try{
        ctx=rc=g;SP=.5;CP=Math.sqrt(.75);
        DPR=camera.k*density;OX=camera.x/camera.k;OY=camera.y/camera.k;
        cam.s=T;cam.ox=vX(0,0)*T;cam.oy=vY(0,0,0)*T;
        screenT();return paint();
      }finally{
        g.restore();[ctx,rc,SP,CP,DPR,OX,OY,cam.s,cam.ox,cam.oy]=saved;
      }
    }
    function parapet({x,y},span,east,pier){
      const block=(l,w,z,h,colors)=>isoBox(x,y,east?w:l,east?l:w,h,...colors,z);
      block(span+.012,.21,-.055,.305,stone);
      if(detail>=12){
        block(span-.036,.232,.235,.047,['#9a8d83','#776452','#514450']);
        block(span+.01,.236,.175,.038,['#48404c','#302935','#211e2c']);
      }
      if(!pier){
        block(.38,.235,.26,.162,stone);
        if(detail>=18)block(.412,.253,.414,.034,['#9b9088','#65585a','#393544']);
      }
    }
    function torch({x,y,seed}){
      // The pedestal, bowl, coals and light are one standing object, so
      // neither a traveller nor a nearer wall can split the flame from it.
      isoBox(x,y,.32,.32,.18,...stone,.19);
      isoBox(x,y,.235,.235,.56,...stone,.36);
      if(detail>=12){
        for(const z of [.38,.79])isoBox(x,y,.26,.26,.048,...brass,z);
        isoBox(x,y,.33,.33,.065,...stone,.9);
        pBowl(x,y,.963,.164,.13,'#48333b','#bc8251',clock,seed);
      }else pCyl(x,y,.16,.17,'#51313a','#e5923f',.92);
      ydTorchFlame(W2S(x,y,1.135),T*1.16,torchFlicker(x,y,clock),x,seed,clock,detail);
    }
    function draw(g,camera,width,height,density,time,walls,objects){
      clock=reduceMotion?0:time;detail=detT(T*camera.k);
      const x0=-camera.x/camera.k,x1=x0+width/camera.k;
      const y0=-camera.y/camera.k,y1=y0+height/camera.k;
      const visible=(x,y,r)=>x+r>x0&&x-r<x1&&y+r>y0&&y-r<y1;
      g.save();
      const haze=glowSprite('office_haze',[[0,'#2c304578'],[1,'#2c304500']]);
      for(const [id,[left,top]] of Object.entries(plan.layout)){
        const k=plan.scales[id],x=left+320,y=top+291-19*k,r=365*k;
        if(visible(x,y,r))g.drawImage(haze,x-r,y-r,2*r,2*r);
      }
      // The lower courses disappear under projecting floor tiles at a bend.
      // Like ydFoundations, draw these first, then the walking plane.
      for(const e of edges){
        if(!visible(e.px,e.py,84))continue;
        if(e.front){
          const dx=e.east?0:e.len/2,dy=e.east?e.len/2:0;
          faceMap(e.x-dx,e.y-dy,e.x+dx,e.y+dy,-1.8,.015);
          g.drawImage(ydFoundationPlate(e.east,e.seed),0,0,1,1);
        }
        if(e.wall)walls.push(e.wall);
      }
      floorT();g.scale(T,T);
      for(const p of slabs){
        if(!visible(p.px,p.py,40))continue;
        const {x,y,w,h,trim,seed}=p,l=x-w/2,t=y-h/2;
        g.fillStyle=trim||['#494854','#514d54','#43434f'][seed%3];
        g.fillRect(l-.012,t-.012,w+.024,h+.024);
        if(detail>=9)g.drawImage(ydStone('floor',seed),l,t,w,h);
        if(trim&&detail>=12){
          g.strokeStyle='#c6925c';g.lineWidth=.024;
          g.strokeRect(l+.043,t+.043,w-.086,h-.086);
          poly([[x,y-.144],[x+.144,y],[x,y+.144],[x-.144,y]],'#d5ac71');
          poly([[x,y-.086],[x+.086,y],[x,y+.086],[x-.086,y]],trim);
        }
      }
      const warm=glowSprite('torch',[[0,'rgba(255,163,75,0.39)'],[.5,'rgba(255,120,50,0.06)'],[1,'rgba(255,120,40,0)']]);
      for(const p of lamps){
        if(!visible(p.px,p.py,108))continue;
        g.save();g.clip(p.floor);g.drawImage(warm,p.x-1.6,p.y-1.6,3.2,3.2);g.restore();
        objects.push(p.entry);
      }
      g.restore();
    }
    ydOfficeStonework={shape:plan.shape,project,draw};
  }

  function ydOfficeIcons(){
    const glyph=ydPixelIcon;
    function money(value,premium=false) {
      const a=el('span',premium?'of-gem':'of-cost',value);
      const label=premium?L('Rubiny','Rubies'):L('Korony','Crowns');
      a.title=label;a.setAttribute('aria-label',label+' '+value);a.prepend(glyph(premium?'gem':'study'));return a;
    }
    return {glyph,money};
  }
  // Commit before starting the animation. Only the displayed amount is held
  // back. Leaving the board or interrupting the flight cannot lose a payout.
  function ydClaimFlight(frame,origin,destination,ruby,arrive){
    if(reduceMotion){arrive();return}
    const layer=el('div','of-reward-flight');
    layer.setAttribute('aria-hidden','true');
    const slots=ruby?1:3,orbs=[];
    for(let i=0;i<slots;i++){
      const orb=el('span',ruby?'of-reward-orb ruby':'of-reward-orb');
      orb.append(ydPixelIcon(ruby?'gem':'study'));layer.append(orb);orbs.push(orb);
    }
    const start=performance.now();
    const src=origin.getBoundingClientRect();
    frame.append(layer);
    const step=now=>{
      if(!frame.isConnected)return;
      const area=layer.getBoundingClientRect();
      const end=destination.getBoundingClientRect();
      const sx=src.left+src.width*.5-area.left,sy=src.top+src.height*.5-area.top;
      const tx=end.left+end.width*.5-area.left,ty=end.top+end.height*.5-area.top;
      const side=sx>area.width*.5?-1:1;
      let complete=true;
      for(const [i,orb] of orbs.entries()){
        const u=Math.min(1,Math.max(0,(now-start-i*73)/555));
        if(u<1)complete=false;
        const t=u*u*(3-2*u), arc=Math.sin(Math.PI*u);
        const x=sx+(tx-sx)*t+side*arc*(35+23*i);
        const y=sy+(ty-sy)*t+(sy<65?1:-1)*arc*(20+5*i);
        orb.style.transform='translate('+x+'px,'+y+'px) scale('+(.68+arc*.52)+')';
        orb.style.opacity=u===0||u===1?'0':'1';
      }
      if(!complete){requestAnimationFrame(step);return}
      layer.remove();arrive();
    };
    requestAnimationFrame(step);
  }
  function ydClaimBadge(node,count){
    if(count){
      node.dataset.claims=count;
      node.setAttribute('aria-label',node.textContent+L(', do odbioru ', ', ready to claim ')+count);
    }else{
      delete node.dataset.claims;node.removeAttribute('aria-label');
    }
  }
  function ydContracts(card,first='daily'){
    if(typeof ydObserve==='function')ydObserve('quest',{board:first});
    const frame=ydPane(card,'contracts',L('Zlecenia','Contracts'));
    const panel=el('div','of-panel'),{money}=ydOfficeIcons();
    frame.classList.add('of-frame','of-contracts');
    const wallet=el('div','of-board-wallet');
    wallet.setAttribute('aria-live','polite');wallet.setAttribute('aria-atomic','true');
    const coins=money(0),gems=money(0,true);
    wallet.append(gems,coins);frame.querySelector('.yd-bar').append(wallet);
    let receipt;
    const batch=ydButton(frame,'of-claim-all','',()=>claim(batch));
    function preview(){
      const {amount,rubies}=ydReportRewards(store);
      const ready=store.readyCount,paid=!ready&&receipt;
      const label=paid?L('Odebrano','Claimed'):L('Odbierz wszystko','Claim all');
      const count=paid?receipt.count:ready;
      batch.disabled=!ready;
      batch.classList.toggle('of-collected',!!paid);
      batch.replaceChildren(el('span','',label+(count?' ('+count+')':'')));
      const prize=el('span','of-prize');
      const gold=paid?receipt.coins:amount,red=paid?receipt.rubies:rubies;
      if(gold)prize.append(money('+'+gold));
      if(red)prize.append(money('+'+red,true));
      if(prize.childElementCount)batch.append(prize);
      batch.title=L('Wszystkie zakładki i zaległe nagrody','All tabs and previous rewards');
      batch.setAttribute('aria-label',[batch.firstChild.textContent,batch.title,
        ...[...prize.children].map(c=>c.getAttribute('aria-label'))].join(' · '));
    }
    frame.append(panel);
    let store,cycle=first,clock=null,busy=false,section='',filter='';
    const levels=['',L('Łatwe','Easy'),L('Średnie','Medium'),L('Trudne','Hard'),L('Mistrzowskie','Master')];
    const sprites={account:'study',torment:'eat',fear:'skit',rooms:'archive',supplies:'vault',expedition:'club'};
    const icon=key=>ydPixelIcon(sprites[key]||key||'jobs');
    let layout,fitted='',level='',airborneCrowns=0,airborneGems=0;
    const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{
      if(frame.isConnected)layout?.();
      else resize.disconnect();
    });
    document.fonts?.ready.then(()=>{if(frame.isConnected)layout?.(true)});
    function totals(){
      for(const [node,n,ruby] of [[coins,store.coins-airborneCrowns,false],[gems,store.premium-airborneGems,true]]){
        const amount=String(Math.max(0,n));
        if(node.lastChild.nodeValue!==amount)node.lastChild.nodeValue=amount;
        node.setAttribute('aria-label',node.title+' '+amount);
        node.dataset.currency=ruby?'rubies':'crowns';
      }
    }
    function refresh(keep=false){
      const place=keep?panel.querySelector('.of-scroll')?.scrollTop||0:0;
      const focus=document.activeElement;
      const id=frame.contains(focus)&&focus.id;
      resize?.disconnect();
      store=ydStore();totals();preview();batch.inert=false;panel.replaceChildren();contracts(place);
      if(id)panel.querySelector('#'+id)?.focus({preventScroll:true});
    }
    // A confirmation replaces the view of the board without changing its
    // geometry or removing any in-flight reward targets.
    function notice(origin,title,body,actions,error=false){
      if(panel.querySelector('.of-refresh-note'))return;
      const note=el('section','of-refresh-note'),buttons=el('div','of-refresh-actions');
      note.setAttribute('role',error?'alert':'group');note.setAttribute('aria-label',title);
      note.append(el('strong','',title),el('p',error?'of-warning':'',body),buttons);
      const cancel=()=>{
        if(busy)return;
        note.remove();
        for(const child of panel.children)child.inert=false;
        batch.inert=false;
        if(origin?.isConnected)origin.focus({preventScroll:true});
      };
      actions?.(buttons);
      ydButton(buttons,'of-cancel-refresh',actions?L('Anuluj','Cancel'):L('Zamknij','Close'),cancel);
      note.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();cancel()}};
      for(const child of panel.children)child.inert=true;
      batch.inert=true;
      panel.append(note);
      buttons.querySelector('button:not(:disabled)').focus({preventScroll:true});
    }
    function warning(reason){
      notice(frame.querySelector('#of-'+cycle),L('Uwaga','Notice'),reason,null,true);
    }
    function groupCount(node,key){
      const sub=key?store.quests.filter(q=>q.group===key):store.quests;
      const n=sub.filter(q=>q.ready).length;
      node.querySelector('small').textContent=sub.filter(q=>q.done).length+'/'+sub.length;
      ydClaimBadge(node,n);
    }
    function badges(){
      for(const b of panel.querySelectorAll('[data-group]'))groupCount(b,b.dataset.group);
      for(const key of ['daily','weekly','quests']){
        const node=panel.querySelector('#of-'+key);
        if(!node)continue;
        const rows=key==='quests'?store.quests:store[key].quests;
        const n=rows.filter(q=>q.ready).length+(store.pending||[]).filter(q=>q.kind===key).length;
        ydClaimBadge(node,n+(key==='weekly'&&store.bonusReady?1:0));
      }
    }
    function claimOld(list){   // earlier rewards share one row, so the board always fits on one page
      const sum={ok:true,coins:0,rubies:0};
      for(const q of list){
        const one=ydClaimQuest(q.period,q.id);
        if(!one.ok)return sum.coins||sum.rubies?sum:one;
        sum.coins+=one.coins;sum.rubies+=one.rubies;
      }
      return sum;
    }
    function claim(b,line,q){
      if(busy||b.disabled||!b.isConnected||batch.inert)return;
      b.disabled=true;
      const result=q?.old?claimOld(q.old):q?ydClaimQuest(q.period,q.id):ydClaimAll();
      if(!result.ok){
        refresh(true);
        warning(result.reason||L('Nie udało się odebrać nagrody.','Could not claim this reward.'));
        return;
      }
      airborneCrowns+=result.coins;airborneGems+=result.rubies;
      // Keep the existing order until a filter changes, so nothing jumps under the finger.
      if(q){q.ready=false;q.done=true;store=ydStore();totals();badges();preview()}
      else {receipt=result;refresh(true)}
      // Just one flight per currency, even for hundreds of career rewards.
      for(const [amount,ruby,target] of [[result.coins,false,coins],[result.rubies,true,gems]]){
        if(!amount)continue;
        const origin=b.querySelector(ruby?'.of-gem':'.of-cost')||b;
        ydClaimFlight(frame,origin,target.firstElementChild,ruby,()=>{
          if(ruby)airborneGems-=amount;else airborneCrowns-=amount;
          totals();
          if(!reduceMotion)target.animate?.([
            {transform:'scale(1)',filter:'brightness(1)'},
            {transform:'scale(1.14)',filter:'brightness(1.65)',offset:.28},
            {transform:'scale(1)',filter:'brightness(1)'}
          ],{duration:340});
          if(!line?.isConnected)return;
          line.classList.remove('of-ready');line.classList.add('of-done');
          const paid=el('span','of-paid',L('Odebrano','Claimed'));
          paid.append(money('✓',ruby));b.replaceWith(paid);
          if(cycle==='quests' && ['ready','started','todo'].includes(filter) && !panel.querySelector('.of-refresh-note'))
            refresh(true);
        });
      }
    }
    function payment(row,line,q){
      if(q.ruby)line.classList.add('of-ruby');
      if(!q.ready){row.append(money(q.done?'✓':'+'+(q.ruby?1:q.reward),q.ruby));return}
      line.classList.add('of-ready');
      const b=ydButton(row,'',L('Odbierz','Claim'),()=>claim(b,line,q),'of-claim');
      b.dataset.period=q.period;b.dataset.task=q.id;
      b.append(money('+'+(q.ruby?1:q.reward),q.ruby));
      b.setAttribute('aria-label',L('Odbierz','Claim')+' · '+q.name+' · '+b.lastChild.getAttribute('aria-label'));
    }
    function weeklyBonus(){
      const completed=store.bonusReady||store.bonusClaimed?3:store.weekly.quests.filter(q=>q.done||q.ready).length;
      return {id:'ruby',name:L('Premia tygodniowa','Weekly bonus')+' · '+completed+'/3',reward:1,ruby:true,
        period:store.weekly.period,ready:store.bonusReady,done:store.bonusClaimed,bonus:true,desc:''};
    }
    function updateClock(){
      if(!clock?.isConnected || cycle==='quests')return;
      const end=store[cycle].resetAt,remaining=Math.max(0,Math.ceil((end-Date.now())/1000));
      const pad=n=>String(Math.floor(n)).padStart(2,'0');
      const days=Math.floor(remaining/86400);
      clock.textContent=(days?days+L(' d ','d '):'')+
        pad(remaining/3600%24)+':'+pad(remaining/60%60)+':'+pad(remaining%60);
    }
    function freeSwap(parent,interval,q=null){
      const label=q?L('Zmień zlecenie','Swap contract'):L('Odśwież zestaw','Refresh set');
      const b=ydButton(parent,q?'of-swap-'+q.id:'of-refresh',q?'':label,()=>{
        if(busy||!b.isConnected||panel.querySelector('.of-refresh-note'))return;
        const apply=()=>{
          if(busy||!frame.isConnected)return;
          const result=ydFreeRefresh(interval.period,q?.id);
          refresh(!!q);
          if(!result.ok)warning(result.reason);
        };
        if(q&&!q.progress)return apply();
        const text=q?L('Wymiana wyzeruje postęp tego zlecenia.','Swapping clears this contract’s progress.'):
          L('Wylosujesz trzy nowe zlecenia. Postęp niezakończonych zadań przepadnie. Gotowe nagrody zostaną.',
            'Draw three new contracts. Unfinished progress will be lost. Unclaimed rewards stay available.');
        notice(b,q?q.name:label,text,buttons=>{
          ydButton(buttons,'of-accept-refresh',L('Odśwież za darmo','Refresh for free'),apply);
        });
      },q?'of-swap':'of-new-set');
      b.title=label+(q?' · '+q.name:'');
      b.setAttribute('aria-label',b.title);b.prepend(ydPixelIcon('exchange'));
    }
    function careerTabs(groups){
      const nav=el('nav','of-categories'),rail=el('div','of-rail');
      nav.setAttribute('aria-label',L('Kategorie kariery','Career categories'));
      const arrow=dir=>{
        const b=ydButton(nav,'',dir<0?'‹':'›',()=>rail.scrollBy({left:dir*rail.clientWidth*.8,behavior:reduceMotion?'auto':'smooth'}),'of-shift');
        b.setAttribute('aria-label',dir<0?L('Poprzednie kategorie','Previous categories'):L('Kolejne kategorie','Next categories'));
        return b;
      };
      const left=arrow(-1);
      nav.append(rail);
      const right=arrow(1);
      let active=null;
      for(const [key,title] of Object.entries({'':L('Całość','All'),...groups})){
        const b=ydButton(rail,'of-group-'+(key||'all'),'',()=>{
          if(section===key)return;
          section=key;refresh();
          panel.querySelector('.of-rail [aria-pressed=true]').focus({preventScroll:true});
        });
        const text=el('span','',title);
        text.append(el('small'));
        b.append(icon(key),text);b.dataset.group=key;groupCount(b,key);
        b.setAttribute('aria-pressed',String(section===key));
        if(section===key)active=b;
      }
      panel.append(nav);
      const mark=()=>{left.disabled=rail.scrollLeft<2;right.disabled=rail.scrollLeft+rail.clientWidth>rail.scrollWidth-2};
      rail.addEventListener('scroll',mark,{passive:true});
      rail.addEventListener('wheel',e=>{if(!e.deltaX&&e.deltaY){rail.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
      return ()=>{
        rail.scrollLeft=active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
        mark();
      };
    }
    // Keep write operations behind provider readiness and an explicit choice.
    // An ordinary reset is local, automatic and always free.
    function reroll(line,q,interval){
      if(!interval||q.done||q.ready||q.rerolled||typeof ydRefreshOptions!=='function')return;
      const options=ydRefreshOptions();
      if(!options.ad&&!options.rubies)return;
      const box=el('div','of-actions');line.querySelector('.of-row').append(box);
      const again=ydButton(box,'',L('Zmień zlecenie','Swap contract'),()=>{
        const next=ydSwapFor(interval.period),job=YD_JOBS.get(next);
        if(!job)return;
        const text=L('Dostaniesz: ','You will get: ')+job.name+'. '+job.desc+' '+
          L('Zamiana zeruje postęp obecnego zlecenia.','Swapping clears the progress of the current one.')+
          (options.rubies?L(' Cena w rubinach to około ',' The price in rubies is about ')+ydRubyValue(options.cost)+'.':'');
        notice(again,q.name,text,row=>{
        const doSwap=async method=>{
          if(busy)return;
          busy=true;
          for(const b of row.children)b.disabled=true;
          let result;
          try{result=await ydReroll(method,interval.period,q.id,next)}
          catch(_){result={ok:false,reason:L('Nie udało się zmienić zlecenia.','Could not swap contract.')}}
          finally{busy=false}
          if(!frame.isConnected)return;
          refresh(!!q);
          if(!result.ok)warning(result.reason);
        };
        if(options.ad)ydButton(row,'of-ad-'+q.id,L('Obejrzyj reklamę','Watch ad'),()=>doSwap('ad'));
        if(options.rubies){
          const b=ydButton(row,'of-rubies-'+q.id,'',()=>doSwap('rubies'));b.append(money(options.cost,true));
          b.disabled=store.premium<options.cost;
        }
      });});
    }
    function contracts(place=0){
      const all=store.quests;
      if(store.daily&&store.weekly){
        const tabs=el('div','of-periods');
        for(const [id,name] of [['daily',L('Dzienne','Daily')],['weekly',L('Tygodniowe','Weekly')],['quests',L('Kariera','Career')]]){
          const b=ydButton(tabs,'of-'+id,name,()=>{
            if(cycle===id)return;
            if(typeof ydObserve==='function')ydObserve('quest',{board:id});
            cycle=id;refresh();
          });
          b.setAttribute('aria-pressed',String(cycle===id));
        }
        panel.append(tabs);badges();
      }else cycle='quests';
      const interval=cycle==='quests'?null:store[cycle];
      let helpHost;
      const list=el('div','of-scroll'),options=ydRefreshOptions(),free=!options.rubies&&!options.ad;
      if(interval){
        const strip=el('div','of-row of-renewal');
        const time=el('span','',L('Nowe za ','Renew in '));
        clock=el('strong');time.append(clock);strip.append(time);
        if(free)freeSwap(strip,interval);
        helpHost=strip;panel.append(strip);
        updateClock();
      }
      let showGroups;
      let rows=interval?interval.quests.slice():all.slice();
      if(!interval){
        const bar=el('div','of-career-bar');
        showGroups=careerTabs(ydCareerGroups());
        const by=el('select'),state=el('select');
        const select=(element,label,choices,current,apply)=>{
          element.id=element===by?'of-level':'of-state';element.setAttribute('aria-label',label);
          for(const [id,text] of choices){
            const opt=el('option','',text);opt.value=id;element.append(opt);
          }
          element.value=current;
          element.onchange=()=>{apply(element.value);refresh()};
          bar.append(element);
        };
        select(by,L('Trudność lub nagroda','Difficulty or reward'),[
          ['',L('Każda trudność','Any difficulty')],...levels.slice(1).map((text,i)=>[String(i+1),text]),
          ['ruby',L('Nagroda w rubinach','Ruby rewards')]],level,v=>level=v);
        select(state,L('Stan zlecenia','Contract status'),[
          ['',L('Wszystkie','All')],['ready',L('Do odbioru','Ready to claim')],['started',L('W toku','In progress')],
          ['todo',L('Do zdobycia','Incomplete')],['done',L('Zdobyte','Completed')]],filter,v=>filter=v);
        helpHost=bar;panel.append(bar);
        rows=rows.filter(q=>(!section||q.group===section)&&
          (!level||(level==='ruby'?q.ruby:q.difficulty===Number(level)))&&(!filter||
          (filter==='ready'?q.ready:filter==='done'?q.done:!q.done&&(filter!=='started'||q.progress>0))));
      }
      const groups=ydCareerGroups();
      rows.sort((a,b)=>Number(!!b.ready)-Number(!!a.ready)||a.done-b.done||(!interval&&!a.done?b.progress/b.goal-a.progress/a.goal:0));
      if(interval){
        const old=(store.pending||[]).filter(q=>q.kind===cycle);
        if(old.length)rows.unshift({id:'old',old,ready:true,period:'old',ruby:old.every(q=>q.ruby),
          name:L('Zaległe nagrody','Earlier rewards')+' · '+old.length,reward:old.reduce((n,q)=>n+(q.ruby?0:q.reward),0)});
      }
      if(cycle==='weekly')rows[store.bonusReady?'unshift':'push'](weeklyBonus());
      function article(q){
        const line=el('article','of-quest'+(q.done?' of-done':''));
        const row=el('div','of-row');
        if(q.bonus||q.old){
          line.classList.add('of-brief',q.bonus?'vault-week':'of-previous');
          row.append(el('strong','',q.name));payment(row,line,q);line.append(row);
          return line;
        }
        if(!interval){
          line.dataset.career=q.id;
          const sign=el('span','of-career-icon');
          sign.append(icon(q.group));sign.title=groups[q.group];
          const rank=el('div','of-rank',levels[q.difficulty]);
          rank.dataset.level=q.difficulty;
          rank.prepend(el('span','','◆'.repeat(q.difficulty)));
          if(!section)rank.append(el('small','',groups[q.group]));
          line.append(sign,rank);
        }
        row.append(el('strong','',q.name));payment(row,line,q);
        const meta=el('div','of-row');meta.append(el('span','',q.desc),el('span','',q.progress+'/'+q.goal));
        const strip=el('div','of-strip'),progress=el('div');progress.style.width=q.progress/q.goal*100+'%';strip.append(progress);
        if(interval&&free&&!q.ready&&!q.done){
          const actions=el('div','of-swap-actions');actions.append(row.lastChild);
          freeSwap(actions,interval,q);row.append(actions);
        }
        line.append(row,meta,strip);
        if(!free)reroll(line,q,interval);
        return line;
      }
      const help=[];
      if(interval){
        if(free)help.push(L(
          'W prototypie wymiana jest darmowa. Gotowe nagrody czekają na odbiór także po odświeżeniu.',
          'Swaps are free in the prototype. Unclaimed rewards stay here after a refresh.'));
        if(cycle==='weekly')help.push(L(
          'Postęp zbiera się ze wszystkich rozgrywek w tygodniu. Premię za komplet możesz odebrać raz w tygodniu.',
          'Progress adds up over all runs in the week. Claim the set bonus once a week.'));
      }else help.push(L('Zlecenia kariery nie mają terminu. Przesuń pasek kategorii, by zobaczyć kolejne grupy.',
        'Career contracts have no deadline. Slide the category bar to browse more groups.'));
      const title=interval?panel.querySelector('#of-'+cycle).textContent:
        (groups[section]||L('Cała kariera','All categories'))+' · '+rows.length;
      const info=ydButton(helpHost,'of-page-help','?',()=>notice(info,title,help.join('\n\n')));
      info.title=L('Zasady zleceń','Contract rules');
      info.setAttribute('aria-label',info.title);
      panel.append(list);
      list.classList.toggle('of-board',!!interval);
      if(!rows.length)list.append(el('p','of-note',L('Brak zleceń z tym filtrem.','No contracts match this filter.')));
      if(!interval){
        // The career list scrolls. Rows are built in portions, because all 461 at once take long on a phone.
        let built=0;
        const more=()=>{
          while(built<rows.length&&(list.scrollHeight<list.scrollTop+list.clientHeight*2.5||built<8)){
            const part=rows.slice(built,built+12);built+=part.length;list.append(...part.map(article));
          }
        };
        list.addEventListener('scroll',more,{passive:true});
        ydScroller(list);
        layout=()=>{showGroups();more()};
        layout();
        while(place&&built<rows.length&&list.scrollHeight<place+list.clientHeight)list.append(...rows.slice(built,built+=12).map(article));
        list.scrollTop=place;
      }else{
        // Daily and weekly boards always fit on one page: try the roomy layout first, then two columns, then tighter rows.
        list.append(...rows.map(article));
        layout=force=>{
          const size=[list.clientWidth,list.clientHeight,getComputedStyle(list).fontSize].join('/');
          if(!force&&size===fitted&&list.dataset.fit)return;
          fitted=size;
          const wide=list.clientWidth>=520;
          for(const fit of ['roomy',...(wide?['two']:[]),'tight',...(wide?['two tight']:[]),(wide?'two ':'')+'tight least']){
            list.dataset.fit=fit;
            if(list.scrollHeight<=list.clientHeight+1)break;
          }
        };
        layout(true);
      }
      resize?.observe(list);
    }
    refresh();
    const timer=setInterval(()=>{
      if(!frame.isConnected||modalKind!=='start'){resize?.disconnect();clearInterval(timer);return}
      if(!busy && store.daily && (store.daily.resetAt<=Date.now() || store.weekly.resetAt<=Date.now()))refresh();
      else updateClock();
    },1000);
  }
  // A visit is a projection of unlocked scenery. It never imports a save,
  // runs the owner's economy or makes the contact the current player.
  function ydVisitData(raw){
    if(!Array.isArray(raw?.halls)||!Array.isArray(raw.owned))return null;
    const owned=YD_STOCK.filter(o=>raw.owned.includes(o.id)).map(o=>o.id);
    return {owned,halls:ydBuiltHalls(raw.halls,owned)};
  }
  function ydVisitOffice(dialog,contact,opener){
    const office=ydVisitData(contact?.office),parent=$('#card');
    if(!office||!parent||!dialog.open||$('#yf-office-window'))return;
    const visit=el('dialog');
    visit.id='yf-office-window';
    visit.setAttribute('aria-label',L('Wizyta w biurze','Office visit')+' · '+contact.nick);
    // Keep the profile open under the modal so back navigation preserves
    // the selected contact, list scroll and the player's own camera.
    const end=()=>visit.close();
    const clean=()=>{
      visit.remove();
      dialog.removeEventListener('close',end);
      document.removeEventListener('yd-cloud-change',check);
      window.removeEventListener('storage',check);
      if(opener?.isConnected&&dialog.open)opener.focus({preventScroll:true});
    };
    const check=()=>{if(!opener?.isConnected||!ydCloudLink())end()};
    visit.addEventListener('close',clean,{once:true});
    dialog.addEventListener('close',end,{once:true});
    document.addEventListener('yd-cloud-change',check);
    window.addEventListener('storage',check);
    parent.append(visit);visit.showModal();
    try{
      ydOffice(visit,null,{nick:contact.nick,office,topUses:contact.topUses||[]});
      visit.querySelector('#yf-leave').focus({preventScroll:true});
    }catch(error){visit.close();throw error}
  }
  function ydOffice(card,restore=null,guest=null){
    if(!guest&&typeof ydObserve==='function')ydObserve('office');
    const behind=card.querySelector(':scope > .of-underlay');
    if(!guest&&behind?.resumeOffice(restore))return;
    card.replaceChildren();card.dataset.page='office';card.scrollTop=0;
    const frame=el('section','of-frame'),bar=el('header','of-bar'),wallet=el('div','of-wallet');
    const world=el('div','of-world'),scene=el('div','of-scene'),stage=el('div','of-stage');
    if(!guest)frame.classList.add('of-player');
    const panel=el('div','of-panel'),pager=el('div','of-pager');
    const content=el('div','of-content'),caption=el('div','of-caption');
    const rooms={
      club:[L('Kuchnia','Kitchen'),L('Zaplecze','Staff quarters'),[]],
      study:[L('Graj','Play'),L('Gabinet Złodupca','Overlord’s study'),[]],
      gallery:[L('Pułapki','Traps'),L('Galeria pułapek','Trap gallery'),['trap']],
      den:[L('Potwory','Monsters'),L('Bestiariusz','Bestiary'),['monster']],
      vault:[L('Skarbiec','Vault'),L('Łupy i obiekty','Loot & objects'),['loot','object']],
      archive:[L('Plany','Plans'),L('Projekty lochu','Dungeon plans'),['dungeon']]
    };
    const remarks=L([
      '„Porządek w papierach. Chaos na korytarzach.”',
      '„Padł bohater. Proszę wykreślić go z listy gości.”',
      '„Urlop? Panie Goblinie, mamy sezon na rycerzy!”',
      '„Kto podpisał mój dekret keczupem?”'
    ],[
      '“Order on my desk. Chaos in the halls.”',
      '“A fallen hero? Cross him off the guest list.”',
      '“Time off? My dear goblin, it’s knight season!”',
      '“Who signed my decree in ketchup?”'
    ]);
    const {glyph,money}=ydOfficeIcons();
    const store=guest?{halls:guest.office.halls,
        projects:YD_STOCK.map(o=>({...o,owned:guest.office.owned.includes(o.id)}))}:ydStore();
    const sv=guest?null:loadSave(),items=new Map(store.projects.map(i=>[i.id,i]));
    function refreshMoney(){
      const exchange=wallet.querySelector('#yd-exchange');
      exchange.replaceChildren(money(store.premium,true),money(store.coins),glyph('exchange','of-exchange-sign'));
      exchange.setAttribute('aria-label',exchange.title+' · '+L('Rubiny','Rubies')+' '+store.premium+' · '+L('Korony','Crowns')+' '+store.coins);
    }
    const showcase=guest?guest.topUses:ydTopUses();
    const owned=new Set(store.projects.filter(i=>i.owned).map(i=>i.id));
    // A case in the hall of memory is uncovered once it holds something.
    // A friend's keepsakes stay on the friend's device, so a visit shows none.
    const remember=()=>{const m=ydMemory();ydMemoryStatue=m.monster?.type||null;if(!guest)for(const id of Object.keys(YD_MEMORY))if(ydMemoryHas(id,m))owned.add(id)};
    remember();
    const title=el('div','of-title',L('Biuro Złodupca','Overlord’s office'));
    const dock=el('nav','of-dock'), nav=el('div','of-nav'),extras=el('div','of-extras');
    if(guest){
      const leave=ydButton(bar,'yf-leave','‹ '+L('Profil','Profile'),()=>card.close(),'yd-minor');
      leave.setAttribute('aria-label',L('Wróć do profilu','Return to profile')+' · '+guest.nick);
      title.id='yf-visit-title';title.setAttribute('aria-live','polite');
      const name=el('bdi','of-host',guest.nick);
      bar.append(title,name);
    }else{
      const exchange=ydButton(wallet,'yd-exchange','',()=>ydVault(card,'exchange',()=>ydOffice(card,overview?null:{room,id:chosen})));
      exchange.title=L('Wymiana rubinów na korony','Exchange rubies for crowns');
      refreshMoney();
      ydProfileButton(card,wallet);
      bar.append(title,wallet);
      dock.append(nav,extras);
      const launch=(parent,id,name,action,symbol,locked=false)=>{
        const b=ydButton(parent,id,name,action);
        b.prepend(glyph(symbol));
        if(locked){
          b.append(glyph('lock'));
          b.setAttribute('aria-label',name+L(' · Podgląd, zablokowane',' · Preview, locked'));
        }
      };
      launch(nav,'yd-contracts',L('Zlecenia','Contracts'),()=>ydContracts(card),'jobs');
      ydClaimBadge(nav.querySelector('#yd-contracts'),store.readyCount);
      launch(nav,'yd-store',L('Sklep','Store'),()=>ydVault(card,'store'),'store',true);
      launch(nav,'yd-pass',L('Przepustka','Battle pass'),()=>ydVault(card,'pass'),'pass',true);
      launch(extras,'yd-book',L('Księga','Codex'),()=>ydBook(card),'manual');
      if(ydCloudEnabled){
        dock.classList.add('of-social');
        launch(extras,'yd-friends',L('Znajomi','Friends'),ydOpenFriends,'friends');
        const friends=extras.querySelector('#yd-friends');
        friends.setAttribute('aria-haspopup','dialog');
        ydShowInvites(friends);
      }
      launch(extras,'yd-settings',L('Ustawienia','Settings'),ydOfficeSettings,'gear');
      extras.querySelector('#yd-settings').setAttribute('aria-haspopup','dialog');
    }
    let plan=ydOfficePlan(2), courier=()=>{};
    const labels=el('nav','of-labels'),tools=el('footer','of-return');
    function directoryButton(parent,id,text,symbol,group){
      const b=ydButton(parent,id,text,()=>directory(group,b),'yd-minor');
      b.prepend(glyph(symbol));
      b.setAttribute('aria-haspopup','dialog');
    }
    function directory(group,opener){
      const drawer=el('section','of-directory');
      drawer.id='of-directory';drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');
      drawer.setAttribute('aria-label',L('Rozbudowa biura','Office construction'));
      const sheet=el('div','of-ledger'),head=el('div','of-row'),tabs=el('div','of-groups'),list=el('div','of-sites');
      function close(){
        drawer.remove();
        for(const n of [bar,content,dock,tools])n.inert=false;
        opener.focus({preventScroll:true});
      }
      head.append(el('div','of-roomname',L('Rozbudowa','Build')),money(store.coins));
      const back=ydButton(head,'of-close-sites',L('Wróć','Back'),close,'yd-minor');
      drawer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}});
      drawer.addEventListener('click',e=>{if(e.target===drawer)close()});
      for(const [id,title] of [['club',L('Załoga','Staff')],['gallery',L('Pułapki','Traps')],['den',L('Potwory','Beasts')],['vault',L('Łupy','Loot')],['archive',L('Plany','Plans')]]){
        const b=ydButton(tabs,'of-group-'+id,title,()=>show(id));b.prepend(glyph(id));
      }
      function equipment(id){
        const traps=id==='gallery',key=traps?'forge':'polish',level=ydReadProfile().workshop[key];
        const cost=ydWorkshopPrices[key][level],name=traps?L('Kuźnia','Forge'):L('Jubiler','Jeweller');
        const target=traps?L('Moc pułapek','Trap power'):L('Chciwość z łupów','Loot Greed');
        const pct=lv=>ydBindingPercent(lv*(traps ? .0075 : .01));
        const description=target+'  '+pct(level)+(cost?' → '+pct(level+1):'');
        const heading=name+'  '+level+'/3';
        const start=ydButton(list,'of-'+key,'',()=>{
          list.replaceChildren();
          const msg=el('div','of-craft-review');
          msg.append(el('strong','',heading),el('span','',description),el('small','',
            L('Na stałe od kolejnej wyprawy','Permanent from your next run')));
          const controls=el('div','of-orders'),note=el('div','of-balance',store.coins<cost?
            L('Brakuje ♛ ','Short by ♛ ')+(cost-store.coins):'♛ '+store.coins+' → '+(store.coins-cost));
          ydCrownText(note);
          ydButton(controls,'of-craft-cancel',L('Anuluj','Cancel'),()=>show(id),'yd-minor');
          const buy=ydButton(controls,'of-craft-buy',L('Ulepsz','Upgrade')+'  ·  ♛ '+cost,()=>{
            const result=ydBuyWorkshop(key,level);
            if(!result.ok){note.textContent=result.reason;buy.disabled=true;return}
            store.coins=ydReadProfile().coins;
            refreshMoney();
            head.children[1].replaceWith(money(store.coins));
            show(id);
            list.querySelector('#of-'+key)?.focus({preventScroll:true});
          },'yd-major');
          buy.disabled=store.coins<cost;
          msg.append(note,controls);list.append(msg);
          controls.firstElementChild.focus({preventScroll:true});
        },'of-site of-craft');
        const title=el('span','',heading);
        title.append(el('small','',description));
        start.append(glyph(traps?'hammer':'gem'),title,cost?money(cost):el('b','of-complete','✓'));
        start.disabled=!cost;
      }
      function show(id){
        list.replaceChildren();
        if(id==='gallery'||id==='vault')equipment(id);
        for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.id==='of-group-'+id));
        for(const hall of ydHallPlans.filter(h=>h.wing===id)){
          const built=store.halls.includes(hall.theme);
          const b=ydButton(list,'of-site-'+hall.theme,'',()=>{close();enter(hall.room)},'of-site');
          b.append(glyph(built?hall.wing:'hammer'),el('span','',hall.name));
          if(built){
            const level=ydReadProfile().workshop.rooms?.[hall.theme]||0;
            if(ydRoomWing(hall.theme))b.append(el('small','of-site-level',L('poz. ','lv. ')+level+'/3'));
            b.append(el('b','of-complete',L('Odwiedź','Visit')));
          }
          else b.append(money(hall.price));
        }
      }
      sheet.append(head,tabs,list);drawer.append(sheet);frame.append(drawer);
      for(const n of [bar,content,dock,tools])n.inert=true;
      show(group);back.focus({preventScroll:true});
    }
    ydButton(tools,guest?'yf-map':'yd-back','‹ '+(guest?L('Mapa','Map'):L('Wstecz','Back')),()=>{
      if(chosen){const wide=inMemory();chosen='';enter(room,wide)}else enter(null)
    },'yd-back');
    const surface=el('canvas','of-surface'),target=surface.getContext('2d');
    surface.setAttribute('aria-hidden','true');
    let displayDevice=0,stonework=null;
    labels.setAttribute('aria-label',L('Pomieszczenia','Rooms'));
    const wings={},officeNews=ydOfficeNews38(guest),officeBook=guest?null:ydReadTales38();
    for(const [id,[x,y]] of Object.entries(plan.layout)){
      const [wing,index]=id.split('-'),page=Number(index)||0;
      const canvas=el('div','of-interior'),preview=document.createElement('canvas'),halls=ydOfficeHalls(wing),hall=halls[page];
      canvas.dataset.room=id;
      canvas.setAttribute('aria-label',hall?.name||rooms[wing][1]);canvas.setAttribute('role','img');
      world.append(canvas);
      const text=guest?(hall?.name||L('Gabinet','Study')):page?hall.name:rooms[wing][0];
      const label=ydButton(labels,(guest?'yf-room-':'of-')+id,text,()=>enter(id),'of-door');
      label.prepend(glyph(wing==='study'?(guest?'study':'play'):hall?.theme==='album'?'deck':wing));
      label.setAttribute('aria-label',text);
      const unbuilt=!!hall&&!store.halls.includes(hall.theme);
      if(unbuilt){
        label.prepend(glyph('lock'));
        label.setAttribute('aria-label',hall.name+' · '+(guest?L('W budowie','Under construction'):ydHallPrices[hall.theme]+L(' koron',' Crowns')));
      }else if(halls.length && hall.theme!=='album'&&wing!=='club'){
        const ids=page?hall.items:halls.flatMap(h=>h.items);
        label.append(el('small','',ids.filter(k=>owned.has(k)).length+'/'+ids.length));
      }
      const clock=(wing==='den'||wing==='club')?(guest?{cue:4.2+page*4.9,cut:Infinity}:ydResidentClock(hall,page)):null;
      if(clock){clock.roomScale38=plan.scales[id];clock.focus=false;clock.break381=null;clock.hosts381=null;clock.caller381=null;ydOfficeReturn38(clock,officeNews)}
      wings[id]={x,y,scale:plan.scales[id],wing,page,hall,items:hall?.items||[],height:plan.floors[id].height,label,canvas,preview,clock,unbuilt,last:-Infinity};
    }
    // Room materials are private to the renderer. The low zoom material is
    // valid only at or below its native size. Above that we sample a crop
    // covering the viewport plus overscan, also while panning and pinching.
    const previewGrid={scale:.5,x:0,y:0,width:320,height:240},previewOf=n=>({...previewGrid,height:n.height/2});
    function roomArt(id,target,grid){
      const n=wings[id],art=ydOfficeArt(target,n.clock,grid);
      art.background(n.unbuilt?'site':n.wing,n.unbuilt?'site':n.hall?.theme,plan.doors[id],plan.floors[id],showcase,owned);
      return art;
    }
    function buildRoom(id){
      const n=wings[id];
      if(n.detail)return n.detail.art;
      return n.art||(n.art=roomArt(id,n.preview,previewOf(n)));
    }
    function renderRoom(id,t,focus='',vis=-1){
      const n=wings[id],art=buildRoom(id);
      n.selected=!!focus;n.ready=true;n.last=t;
      if(n.clock){
        n.clock.still382=still;
        n.clock.speech382=still?speechTime():t;
      }
      const targets=art.paint(t,n.items,focus,vis,owned);
      n.dim=!overview&&id!==room;
      if(n.dim)dimLayer(n.detail?.layer||n.preview);
      return targets;
    }
    function dimLayer(layer){
      // Darken the existing pixels, preserving opacity at doorways.
      const g=layer.getContext('2d');
      g.save();g.resetTransform();g.globalCompositeOperation='source-atop';
      g.fillStyle='rgba(0,0,0,.38)';g.fillRect(0,0,layer.width,layer.height);g.restore();
    }
    // Rebuilding a sharp crop costs several frames. While the camera flies,
    // keep the crops that exist and put a coarse view under their edges.
    // The destination is prepared before the first step, the rest on landing.
    let rebuilt=false,drawnAt=0,movedAt=-1e4,effort=12;
    let flying=false,landing=false,landed=false,unsettled=false,flights=0;
    function coarseRoom(id,t){
      const n=wings[id];
      if(n.coarse===flights)return;
      n.coarse=flights;
      n.art=n.art||roomArt(id,n.preview,previewOf(n));
      n.art.paint(t,n.items,'',-1,owned);
      if(!overview&&id!==room)dimLayer(n.preview);
    }
    function releaseDetail(n){
      if(!n.detail)return;
      n.detail.art.dispose();n.detail=null;n.ready=false;
    }
    function prepareRoom(id,t,density){
      const n=wings[id],k=camera.k*n.scale,scale=k*density;
      n.under=false;
      const x0=-(camera.x+camera.k*n.left)/k,y0=-(camera.y+camera.k*n.top)/k;
      const x1=Math.min(640,x0+lastWidth/k),y1=Math.min(n.height,y0+lastHeight/k);
      const old=n.detail,g=old?.grid;
      const partial=!g||g.x>Math.max(0,x0*g.scale)||g.y>Math.max(0,y0*g.scale)||
        g.x+g.width<x1*g.scale-1||g.y+g.height<y1*g.scale-1;
      // The small picture is sharp enough here. In flight a crop may stay,
      // but only one that holds the whole view: any other shows a cut room.
      if(scale<=previewGrid.scale){if(!flying||partial)releaseDetail(n)}
      else{
        if(flying||landing){
          const stale=partial||g.scale<scale||g.scale>scale*1.55;
          if(landing&&stale&&!landed){landed=true}
          else if(stale){
            if(partial){coarseRoom(id,t);n.under=true}
            if(!n.detail){n.ready=true;n.dim=!overview&&id!==room}
            else if(n.dim!==(!overview&&id!==room))renderRoom(id,t);
            if(landing)unsettled=true;
            return;
          }
        }
        // A partial neighbour needs the very same sampling as the active
        // room. Replace its crop as soon as the next frame leaves the margin.
        const cut=!g||g.x>Math.max(0,x0*g.scale)||g.y>Math.max(0,y0*g.scale)||
           g.x+g.width<x1*g.scale||g.y+g.height<y1*g.scale;
        // One new crop a frame while a hand moves the camera: at one zoom
        // step four or five rooms used to need theirs in the same frame. A
        // crop that still covers its room, or the small picture where it is
        // nearly fine enough, waits its turn.
        const waits=rebuilt&&!still&&performance.now()-movedAt<500&&
          (g?!cut&&g.scale>scale*.88:n.ready&&scale<previewGrid.scale*1.3);
        if(!waits&&(cut||g.scale<scale||g.scale>scale*1.55)){
          rebuilt=true;
          // Spread crop rebuilds over successive pinch steps without ever
          // sampling below the same shared world grid.
          const ahead=1.15+.05*((roomIds.indexOf(id)+2)%6);
          const s=Math.max(scale,Math.min(scale*ahead,scaleMax*n.scale*density));
          const pad=Math.min(172,Math.ceil(Math.min(lastWidth,lastHeight)*density*.20));
          const x=Math.max(0,Math.floor(x0*s-pad)),y=Math.max(0,Math.floor(y0*s-pad));
          const width=Math.ceil(Math.min(640*s,x1*s+pad))-x;
          const height=Math.ceil(Math.min(n.height*s,y1*s+pad))-y;
          const grid={scale:s,x,y,width,height},layer=document.createElement('canvas');
          const art=roomArt(id,layer,grid);
          n.detail={grid,layer,art};n.ready=false;
          old?.art.dispose();
        }
      }
      const active=!overview&&room===id;
      if(!n.ready||n.dim!==(!overview&&!active))renderRoom(id,t,active?chosen:'',active?visitor:-1);
    }
    function drawRoom(g,n){
      const grid=n.detail?.grid||previewOf(n),layer=n.detail?.layer||n.preview,px=n.scale/grid.scale;
      g.save();g.imageSmoothingEnabled=false;
      if(n.under&&n.detail){
        const q=n.scale/previewGrid.scale;
        g.drawImage(n.preview,n.left,n.top,previewGrid.width*q,n.height/2*q);
      }
      g.drawImage(layer,n.left+grid.x*px,n.top+grid.y*px,grid.width*px,grid.height*px);
      g.restore();
    }
    function drawOffice(t){
      // ResizeObserver may report a zero-sized scene during a view change.
      // Leave the shared world surface intact until both dimensions are valid.
      if(!lastWidth||!lastHeight||!frame.isConnected||!stonework)return;
      landed=unsettled=rebuilt=false;drawnAt=performance.now();
      const device=displayDevice=DPR,w=Math.ceil(lastWidth*device),h=Math.ceil(lastHeight*device);
      if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
      else target.clearRect(0,0,w,h);
      ydWorldFrame(target,device,lastWidth,lastHeight,(g,density)=>{
        const walls=[],objects=[];
        for(const id of roomIds){
          const n=wings[id];
          if(!visibleRoom(n)){releaseDetail(n);continue}
          prepareRoom(id,t,density);
          walls.push({d:n.y+291,paint:g=>drawRoom(g,n)});
          // The hall of memory is nearer than the bridges beside it and the
          // walkers in the study. Draw that part once more, over them.
          if(plan.floors[id].hall)walls.push({d:n.y+291+169*n.scale,paint:g=>{
            g.save();ydMemoryClip(g,plan.floors[id].hall,(x,y)=>[n.left+x*n.scale,n.top+y*n.scale]);
            drawRoom(g,n);g.restore();
          }});
        }
        courier(t,camera,lastWidth,lastHeight,objects);
        // Share the dungeon camera and depth queue. A traveller can pass
        // behind a nearer torch and in front of the wall across the bridge.
        stonework.project(g,camera,density,()=>{
          stonework.draw(g,camera,lastWidth,lastHeight,density,t,walls,objects);
          walls.sort((a,b)=>a.d-b.d);
          ydDepthPass(walls,objects,(list,first,end)=>{
            for(let i=first;i<end;i++)list[i].paint(g);
          },entry=>entry[1](g));
        });
      });
      // One legible bubble per viewport, at screen resolution even while
      // zooming. Faraway speakers keep only the three animated dots.
      let best=null,near=Infinity;
      for(const [id,n] of Object.entries(wings)){
        const bubble=n.clock?.bubble;
        if(!bubble||!overview&&room!==id||n.unbuilt)continue;
        const x=camera.x+camera.k*(n.left+n.scale*bubble.x),y=camera.y+camera.k*(n.top+n.scale*bubble.y);
        if(x<0||x>lastWidth||y<0||y>lastHeight)continue;
        const d=Math.hypot(lastWidth/2-x,lastHeight/2-y);
        if(d<near){best={...bubble,x,y,large:!overview||camera.k*n.scale>.61};near=d}
      }
      if(!best&&courier.chat)for(const b of courier.chat){
        if(!overview&&room!==b.id||b.x<0||b.x>lastWidth||b.y<0||b.y>lastHeight)continue;
        if(!overview&&b.visiting){best={...b,large:true};break}
        const d=Math.hypot(lastWidth/2-b.x,lastHeight/2-b.y);
        if(d<near){best={...b,large:!overview||b.large};near=d}
      }
      if(best&&!flying)ydOfficeBalloon38(target,best,lastWidth,lastHeight,device,t);
    }
    function visibleRoom(n){
      const {x,y,k}=camera;
      const left=x+k*n.left,top=y+k*n.top;
      return left<lastWidth && left+640*k*n.scale>0 && top<lastHeight && top+n.height*k*n.scale>0;
    }
    function updateRooms(t){
      const queue=[], eco=GFX.lvl>1, slow=[1,1,1.6,3][GFX.lvl], detail=camera.k>.29;
      for(const id of roomIds){
        if(!overview&&room===id)continue;
        const n=wings[id];
        if(!n.ready||!visibleRoom(n))continue;
        const residents=!n.unbuilt&&(n.clock||n.wing==='club'||id==='study');
        // A narrow strip of a dim neighbour often contains nothing but the
        // far wall. Refresh that strip at ambient speed, keeping couriers
        // and the selected room on every frame.
        const k=camera.k*n.scale,cx=camera.x+camera.k*(n.left+320*n.scale),cy=camera.y+camera.k*(n.top+268*n.scale);
        const edge=n.dim&&(cx+174*k<0||cx-174*k>lastWidth||cy+95*k<0||cy-108*k>lastHeight);
        const interval=(edge?.45:residents?(detail?.068:.11):detail?.16:.36)*slow;
        const due=(t-n.last)/interval;
        if(due>=.95)queue.push({id,due});
      }
      // Budget the floor plan across frames. Prioritize newly visible rooms.
      queue.sort((a,b)=>b.due-a.due);
      const limit=performance.now()-movedAt<120?2:eco?4:6;
      for(let j=0;j<Math.min(limit,queue.length);j++)renderRoom(queue[j].id,t);
    }
    scene.append(world,surface,labels,stage,caption);
    caption.setAttribute('aria-live','polite');caption.hidden=true;
    content.append(scene,panel);frame.append(bar,content,dock,tools);card.append(frame);
    let room,overview,chosen='',hits=[],visitor=-1,remark=0;
    let still=reduceMotion||UI.calmTitle;
    // Hold the models in place under reduced motion. The dialogue can
    // still advance without animating the office or moving the camera.
    const speechTime=()=>performance.now()/1000-ydOfficeStart;
    const time=()=>still?1:speechTime();
    let camera=null,pendingCamera=null,travelStep=null,flight=0,lastWidth=0,lastHeight=0,scaleMin=1,scaleMax=2;
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    let labelScale=0,labelPlan=null,atlas=false,resting=0;
    function setCamera(v) {
      camera=v;drawOffice(time());
      clearTimeout(resting);resting=setTimeout(sharpenLabels,160);
      const {x,y,k}=v;
      const pan='translate3d('+x+'px,'+y+'px,0)';
      world.style.transform=pan+' scale('+k+')';
      const nextAtlas=overview&&k<=scaleMin*1.12;
      if(atlas!==nextAtlas){
        atlas=nextAtlas;
        frame.classList.toggle('of-atlas',atlas);
        labelScale=0;
      }
      if(overview) {
        // Pan all buttons as one layer. Keep text at screen size and
        // recalculate local anchors only on zoom or floor plan changes.
        labels.style.transform=pan;
        if(labelScale===k&&labelPlan===plan)return;
        labelScale=k;labelPlan=plan;
        for(const node of Object.values(wings)){
          const main=node.wing==='study',outer=node.page>0||node.wing==='club';
          const px=k*(node.x+320),py=k*(node.y+291-41*node.scale);
          const sx=Math.sign(node.x-600),sy=Math.sign(node.y-300);
          // Keep the five principal actions clear of one another at minimum zoom.
          // Far out a label sits by its room, close up below it. It slides
          // between the two places instead of jumping at one zoom step.
          const near=clamp((k-.42)/.1,0,1),slide=near*near*(3-2*near),foot=main?70:154;   // Play lies on the carpet, between the desk and the hall of memory
          const far=main?(atlas?0:k*70*node.scale):outer?0:sy*(k*120+10);
          const yNudge=far+(k*foot*node.scale-far)*slide;
          const hide=outer?k<.34:atlas&&!main;
          if(node.label.hidden!==hide)node.label.hidden=hide;
          node.at=[px+(outer?0:sx*Math.max(0,58-k*467)),py+yNudge];
          placeLabel(node);
        }
      } else {
        const node=wings[room];
        stage.style.transform='translate3d('+(x+k*node.left)+'px,'+(y+k*node.top)+'px,0)';
        stage.style.width=640*k*node.scale+'px';stage.style.height=480*k*node.scale+'px';
        for(const m of markers.values())placeMarker(m);
      }
    }
    // left and top snap to whole pixels, each button on its own, so buttons
    // placed with them shake while the map zooms. A transform does not snap.
    function placeLabel(node){
      node.label.style.transform='translate3d('+node.at[0]+'px,'+node.at[1]+'px,0) translate(-50%,-50%)';
    }
    function placeMarker(m){
      const [x,y]=m.dataset.xy.split('/'),q=camera.k*wings[room].scale;
      m.style.transform='translate3d('+x*q+'px,'+y*q+'px,0) translate(-50%,-50%)';
    }
    // Text is sharp only on whole pixels. Move the labels there, by less than
    // one pixel, once the camera rests.
    function sharpenLabels(){
      if(!frame.isConnected||!overview||pointers.size||flying)return;
      const spots=Object.values(wings).filter(n=>n.at&&!n.label.hidden).map(n=>[n,n.label.getBoundingClientRect()]);
      const d=devicePixelRatio||1,off=v=>(Math.round(v*d)-v*d)/d;
      for(const [n,box] of spots)if(box.width){
        const dx=off(box.x),dy=off(box.y);
        if(Math.abs(dx)>.01||Math.abs(dy)>.01){n.at=[n.at[0]+dx,n.at[1]+dy];placeLabel(n)}
      }
    }
    function fly(v,animated,travel) {
      cancelAnimationFrame(flight);pendingCamera=null;travelStep=null;flying=landing=false;
      if(!camera || !animated || still){setCamera(v);return}
      const from=camera,start=time();
      // One straight glide between the two views. The world point under the
      // centre and the zoom share a single curve, so the picture never turns
      // at a doorway or pulls back half way.
      const middle=c=>({x:(lastWidth*.5-c.x)/c.k,y:(lastHeight*.5-c.y)/c.k});
      const a0=middle(from),a1=middle(v),ratio=Math.log(v.k/from.k);
      const length=travel?520:420;
      flying=true;landing=false;flights++;
      if(!overview&&stonework){
        camera=v;flying=false;
        prepareRoom(room,start,DPR);
        camera=from;flying=true;
      }
      let u=0,last=0;
      function step(now) {
        if(!frame.isConnected)return;
        // A slow frame makes the glide a little longer instead of a jump.
        if(last)u=Math.min(1,u+Math.min(34,now-last)/length);
        last=now;
        const a=u*u*u*(u*(6*u-15)+10),k=from.k*Math.exp(ratio*a);
        // Moving in proportion to the zoom keeps the speed on screen even.
        const s=Math.abs(ratio)>.02?(1-Math.exp(-ratio*a))/(1-Math.exp(-ratio)):a;
        const x=a0.x+(a1.x-a0.x)*s,y=a0.y+(a1.y-a0.y)*s;
        if(u<1){
          setCamera({x:lastWidth*.5-x*k,y:lastHeight*.5-y*k,k});
          flight=requestAnimationFrame(step);
        }else{
          travelStep=null;flying=false;landing=true;setCamera(v);
          flight=requestAnimationFrame(settle);
        }
      }
      // Sharpen the neighbours one at a time once the camera stands still.
      function settle(){
        if(!frame.isConnected||!landing)return;
        drawOffice(time());
        if(unsettled)flight=requestAnimationFrame(settle);else landing=false;
      }
      travelStep=step;
      flight=requestAnimationFrame(step);
    }
    function focusCamera(animated,previousRoom) {
      // Focusing a map label can scroll overflow:hidden. The camera, room
      // crops, pointer coordinates and markers must share a single origin.
      scene.scrollLeft=scene.scrollTop=0;
      // Switching fullscreen or safe-area padding inside Settings may
      // resize the viewport. Keep the same world point at its centre.
      const retain=!guest&&overview&&camera&&$('#yd-settings-window')?.open
        ? {x:(lastWidth/2-camera.x)/camera.k,y:(lastHeight/2-camera.y)/camera.k} : null;
      const w=lastWidth=scene.clientWidth,h=lastHeight=scene.clientHeight;
      if(!w||!h)return;
      const shape=frame.clientWidth>frame.clientHeight*1.25?2:0;
      if(plan.shape!==shape||!stonework) {
        plan=ydOfficePlan(shape);
        ydOfficeBridges(world,plan);stonework=ydOfficeStonework;
        if(typeof ydOfficeRoam==='function')courier=ydOfficeRoam(world,plan,owned,store.halls,wings,courier.rounds?.team,officeBook);

        for(const [id,node] of Object.entries(wings)) {
          [node.x,node.y]=plan.layout[id];
          releaseDetail(node);node.art?.dispose();node.art=null;node.ready=false;node.last=-Infinity;
          node.left=node.x+320*(1-node.scale);node.top=node.y+291*(1-node.scale);
          node.canvas.style.left=node.left+'px';node.canvas.style.top=node.top+'px';
          node.canvas.style.width=640*node.scale+'px';node.canvas.style.height=480*node.scale+'px';
        }
      }
      const {x,y,scale,height}=wings[room];
      const fit=Math.min(w/plan.width,h/(plan.height+20)),detail=Math.min(w/636,h/(height-12))/scale;
      scaleMin=overview?fit:detail*.9;scaleMax=Math.min(w/636,h/468)/scale*2.35;
      if(retain){
        const z=clamp(camera.k,scaleMin,scaleMax);
        fly(bound(w/2-retain.x*z,h/2-retain.y*z,z),false);return;
      }
      const centerFit=Math.min(w/1650,h/1260);
      const memory=inMemory();   // closer, on the nine cases
      const k=overview?Math.max(fit,centerFit):memory?Math.min(w/400,h/330)/scale:detail;
      const cx=overview?920:x+320,cy=overview?540:y+291+(memory?160:height/2-286)*scale;
      const path=previousRoom&&room!==previousRoom&&!overview
        ?plan.paths.find(p=>(p.id===room&&p.from===previousRoom)||(p.from===room&&p.id===previousRoom)):null;
      fly({x:w*.5-cx*k,y:h*.5-cy*k,k},animated,path);
    }
    function bound(x,y,k) {
      const w=lastWidth,h=lastHeight;
      const dx=plan.width/2,dy=plan.height/2;
      const limit=(v,span,mid,radius)=>span>2*radius*k?span/2-mid*k:clamp(v,span-(mid+radius)*k-18,18-(mid-radius)*k);
      return {k,x:limit(x,w,920,dx),y:limit(y,h,540,dy)};
    }
    // Zoom around the cursor or the midpoint of a two-finger pinch.
    function moveCamera(v){
      // A pinch emits separate events for its two fingers. Compose all
      // motion first and prepare only the view that will actually be shown.
      if(!pendingCamera){
        cancelAnimationFrame(flight);travelStep=null;flying=landing=false;
        flight=requestAnimationFrame(()=>{
          const target=pendingCamera;pendingCamera=null;
          movedAt=performance.now();
          if(frame.isConnected && target)setCamera(target);
        });
      }
      pendingCamera=v;
    }
    function magnify(ratio,px=lastWidth/2,py=lastHeight/2,dx=0,dy=0) {
      const v=pendingCamera||camera,k=clamp(v.k*ratio,scaleMin,scaleMax);
      const x=px+(v.x-px)*k/v.k+dx,y=py+(v.y-py)*k/v.k+dy;
      moveCamera(bound(x,y,k));
    }
    const pointers=new Map();
    let drag=false;
    function midpoint() {
      const [a,b]=pointers.values();
      return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1};
    }
    scene.addEventListener('pointerdown',e=>{
      if(e.button!==0 || e.target.closest('.of-caption'))return;
      if(!pointers.size)drag=false;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size>1)drag=true;
      e.target.setPointerCapture(e.pointerId);
    });
    scene.addEventListener('pointermove',e=>{
      const p=pointers.get(e.pointerId);if(!p)return;
      if(!drag&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<6)return;
      drag=true;
      const a=midpoint();p.x=e.clientX;p.y=e.clientY;
      const b=midpoint(),dx=b.x-a.x,dy=b.y-a.y;
      if(a.d===b.d){
        const v=pendingCamera||camera;
        moveCamera(bound(v.x+dx,v.y+dy,v.k));
        return;
      }
      const r=scene.getBoundingClientRect();
      magnify(b.d/a.d,a.x-r.left,a.y-r.top,dx,dy);
    });
    for(const event of ['pointercancel','pointerup','lostpointercapture'])scene.addEventListener(event,e=>{
      if(!pointers.delete(e.pointerId)||pointers.size)return;
      clearTimeout(resting);resting=setTimeout(sharpenLabels,160);
    });
    scene.addEventListener('wheel',e=>{
      e.preventDefault();const r=scene.getBoundingClientRect();
      magnify(Math.exp(clamp(-e.deltaY*.0025,-.4,.4)),e.clientX-r.left,e.clientY-r.top);
    },{passive:false});
    scene.addEventListener('click',e=>{
      if(e.target.closest('.of-caption'))return;
      if(drag && e.detail){e.preventDefault();e.stopPropagation();return}
      if(e.target.closest('button'))return;
      const r=scene.getBoundingClientRect();
      const x=(e.clientX-r.left-camera.x)/camera.k,y=(e.clientY-r.top-camera.y)/camera.k;
      if(!overview){
        for(const gate of plan.doors[room]){
          const {x:l,y:t,scale}=wings[room];
          const a=(x-l-320)/scale+320-gate.x,b=(y-t-291)/scale+291-gate.y;
          if(Math.abs(a)<41 && b>=-(gate.d<0?98:54) && b<=15){
            enter(gate.id);
            return;
          }
        }
      }
      for(const [id,node] of Object.entries(wings)) {
        const u=(x-node.left)/node.scale,v=(y-node.top)/node.scale;
        if(plan.floors[id].contains(u,v)){
          if(overview||room!==id)enter(id);
          return;
        }
      }
      const road=plan.paths.find(p=>p.contains(x,y));
      if(road)enter(room===road.id?road.from:road.id);
    },true);
    function enter(id,animated=true,focus=''){
      const previous=room,from=overview?null:room;
      if(previous&&previous!==id&&wings[previous].selected)renderRoom(previous,time());
      if(previous&&wings[previous]?.clock)wings[previous].clock.focus=false;
      overview=!id;room=id||'study';chosen=focus;visitor=-1;caption.hidden=true;
      const opened=wings[room];
      if(!overview&&opened.clock&&!opened.unbuilt)ydOfficeVisit38(opened.clock,opened.hall.theme,officeBook,speechTime());
      if(id&&!guest&&typeof ydObserve==='function')ydObserve('room',{room:wings[id].wing,page:wings[id].page});
      frame.classList.toggle('of-overview',overview);
      frame.dataset.room=id||'map';
      for(const [key,node] of Object.entries(wings))node.canvas.classList.toggle('of-dim',!overview&&key!==room);
      title.textContent=overview?L('Biuro Złodupca','Overlord’s office'):rooms[wings[room].wing][1];
      if(guest){
        const node=wings[room];
        title.textContent=overview?L('Wizyta w biurze','Office visit'):node.hall?.name||L('Gabinet','Study');
        if(!overview&&node.unbuilt)title.textContent+=' · '+L('W budowie','Under construction');
      }
      tools.hidden=stage.hidden=panel.hidden=overview;
      dock.hidden=!!guest||!overview;labels.hidden=!overview;
      drawPanel();focusCamera(animated&&!!previous,from);setMarkers();
      // A window may lead straight into a room. Draw the study ahead of the
      // way out, or its first picture would be made in the middle of the flight.
      if(!overview)setTimeout(()=>{
        const n=wings.study;
        if(frame.isConnected&&!flying&&!n.art&&stonework)n.art=roomArt('study',n.preview,previewOf(n));
      },700);
    }
    const roomIds=Object.keys(wings).sort((a,b)=>wings[a].page-wings[b].page);
    function paint(){
      const t=time();
      if(overview){
        hits=[];
        if(!wings.study.ready)renderRoom('study',t);
      }else hits=renderRoom(room,t,chosen,visitor);
      if(camera&&!still&&!flying)updateRooms(t);
      // A moving camera draws the office itself in every frame.
      if(camera&&!((pointers.size||flying)&&!still&&performance.now()-drawnAt<20))drawOffice(t);
      for(const h of hits) {
        const m=markers.get(h.id);if(!m||m.dataset.xy===h.x+'/'+h.y)continue;
        m.dataset.xy=h.x+'/'+h.y;
        placeMarker(m);
      }
      if(visitor<t&&!caption.hidden)caption.hidden=true;
    }
    const markers=new Map();
    function setMarkers(){
      stage.replaceChildren();markers.clear();paint();
      if(overview)return;
      for(const {id,x,y,d} of plan.doors[room]) {
        const gate=ydButton(stage,(guest?'yf-gate-':'of-gate-')+id,'',()=>enter(id),'of-gate');
        const dest=wings[id],front=d>0;
        gate.title=dest.hall?.name||rooms.study[1];
        gate.setAttribute('aria-label',L('Przejdź do','Go to')+' · '+gate.title);
        gate.style.left=x/6.4+'%';
        gate.style.top=(front?y:y-44)/4.8+'%';
        gate.style.height=front?'11%':'16%';
      }
      if(guest)return;
      for(const h of hits){
        const project=h.model&&items.get(h.model),destination=project&&ydProjectHall(h.model);
        const label=project?project.name+(h.count?' · '+L('Postawiono','Placed')+' ×'+h.count:''):
          h.model==='plan'?rooms.archive[0]:h.id==='album'?L('Otwórz album','Open album'):h.id==='desk'?L('Zagadnij Złodupca','Ask the Overlord'):rooms[h.id]?.[0]||items.get(h.id)?.name||YD_MEMORY[h.id]?.name;
        const b=ydButton(stage,'','',()=>{
          if(h.id==='album')showAlbum();
          else if(h.id==='desk'){
            caption.textContent=remarks[remark++%remarks.length];caption.hidden=false;visitor=time()+4;
            if(still){paint();setTimeout(()=>{caption.hidden=true},4000)}
          }else if(destination)enter(destination.room,true,h.model);
          else if(YD_MEMORY[h.id])openMemory(h.id);
          else if(room==='study')enter(h.model==='plan'?'archive':h.id);
          else inspect(h.id);
        },'of-spot');
        b.title=label;b.setAttribute('aria-label',label);
        if(h.model)b.dataset.exhibit=h.model;
        b.style.width=h.r/3.2+'%';b.style.height=h.r/2.4+'%';
        b.dataset.xy=h.x+'/'+h.y;placeMarker(b);
        b.classList.toggle('of-selected',h.id===chosen);
        markers.set(h.id,b);
      }
    }
    // The hall of memory is a part of the study with a panel and a view of its
    // own. Its first page has no keepsake chosen.
    const inMemory=()=>room==='study'&&!overview&&(chosen==='memory'||!!YD_MEMORY[chosen]);
    function openMemory(id){
      const inside=inMemory();
      inspect(id);
      if(!inside)focusCamera(true);
    }
    function inspect(id){
      if(id!=='memory'&&typeof ydObserve==='function')ydObserve('exhibit',{item:id,owned:owned.has(id)});
      chosen=id;caption.hidden=true;
      for(const [k,m] of markers)m.classList.toggle('of-selected',k===chosen);
      drawPanel();paint();
    }
    function showAlbum(){
      if(typeof ydObserve==='function')ydObserve('album',{action:'open'});
      ydAlbum(card,()=>ydOffice(card,{room:'vault-3'}));
    }
    function drawPanel(){
      panel.replaceChildren();
      if(overview)return;
      pager.replaceChildren();panel.append(pager);
      const exits=plan.doors[room];
      // The two columns always correspond to the world, even for one-way
      // ends and U-turns. Retain the old IDs for keyboard and test clients.
      const stacked=exits.some(g=>exits.some(h=>h!==g&&h.s===g.s));
      for(const dest of [...exits].sort((a,b)=>a.d-b.d||a.s-b.s)){
        const i=exits.indexOf(dest),next=wings[dest.id],left=dest.s<0;
        const gate=ydButton(pager,guest?'yf-to-'+dest.id:i>1?'of-side-'+i:i?'of-next':'of-prev',next.hall?.name||L('Gabinet','Study'),()=>enter(dest.id),'of-walk');
        const name=gate.textContent;
        const pair=exits.some(g=>g!==dest&&g.s===dest.s);
        gate.dataset.target=dest.id;
        gate.style.gridColumn=left?'1':'2';
        gate.style.gridRow=pair?(dest.d<0?'1':'2'):stacked?'1 / span 2':'1';
        gate.replaceChildren(el('span','of-walk-name',name));
        const icon=ydPixelIcon('roomArrow',left?'of-arrow-left':'of-arrow-right');
        if(pair)icon.style.rotate=(dest.d*dest.s*27)+'deg';
        if(left)gate.prepend(icon);else gate.append(icon);
        const direction=left?L('W lewo','Left'):L('W prawo','Right');
        gate.title=direction+' · '+name;
        gate.setAttribute('aria-label',gate.title);
      }
      if(guest)return;
      if(inMemory())return ydMemoryPanel();
      if(room==='study'){
        panel.append(el('div','of-roomname',L('Wyprawy do lochu','Dungeon runs')));
        const ready=sv&&typeof ydRaidAvailable==='function'&&ydRaidAvailable(sv);
        const resume=()=>{
          closeModal();userStarted=true;
          if(!resumeRun()){openModal({type:'start'});setHint(L('Nie udało się wczytać zapisu.', 'Could not load the save.'))}
        };
        const play=el('div','of-expedition');panel.append(play);
        const go=ydButton(play,'start-continue',L('Kontynuuj','Continue'),resume,sv?'yd-major':'yd-minor');
        go.prepend(glyph('resume'));
        go.disabled=!sv;
        go.append(el('small','',sv?(ready?L('Najazd','Raid'):sv.stage==='summary'?L('Po fali','After wave'):L('Fala','Wave'))+' '+sv.run.wave:L('Brak zapisu','No saved run')));
        const fresh=ydButton(play,'yd-setup',L('Nowa gra','New game'),()=>ydSetup(card),sv?'yd-minor':'yd-major');
        fresh.prepend(glyph('play'));
        if(!sv)play.prepend(fresh);
        if(!ydDemo&&onbStage()>4){
          const daily=ydButton(play,'yd-daily',L('Wyzwanie dnia','Daily challenge'),()=>ydDailyPane(card),'yd-minor');
          daily.prepend(glyph('trophy'));daily.append(el('small','',ydDailyLabel()));
        }
        const tutor=ydButton(play,'start-tut',L('Powtórz samouczek','Replay tutorial'),()=>{
          enter(null,false);ydGuideOffice(card,true);
        },'yd-minor');
        tutor.prepend(glyph('lesson'));
        ydButton(play,'of-memory',L('Sala pamięci','Hall of memory'),()=>openMemory('memory'),'yd-minor').prepend(glyph('trophy'));
        return;
      }
      const node=wings[room], hall=node.hall;
      title.textContent=hall.name;
      if(node.unbuilt){
        const cost=ydHallPrices[hall.theme];
        const description=hall.desc||hall.items.map(id=>items.get(id).name).join(' · ');
        const line=el('div','of-note of-count',description);
        const info=el('div','of-roomname',node.wing==='club'?L('Potwory +0,6%','Monsters +0.6%'):L('Otwiera badania','Opens research'));
        const help=el('div','of-note of-balance');
        const actions=el('div','of-orders');
        panel.append(info,line,help,actions);
        directoryButton(actions,'of-sites-list',L('Sale','Halls'),'hammer',node.wing);
        let confirm=false;
        const build=ydButton(actions,'of-buy-hall','',()=>{
          if(!confirm){
            confirm=true;
            help.textContent=L('Po budowie pozostanie','Balance after building')+'  ♛ '+(store.coins-cost);
            build.textContent=L('Potwierdź','Confirm')+'  ·  ♛ '+cost;
            ydCrownText(help);ydCrownText(build);
            const cancel=ydButton(actions,'of-cancel-hall',L('Anuluj','Cancel'),drawPanel,'yd-minor');
            actions.firstElementChild.replaceWith(cancel);
            return;
          }
          const result=ydBuyHall(hall.theme);
          if(!result.ok){help.textContent=result.reason;build.disabled=true;return}
          ydOffice(card,{room});
        },'yd-major');
        build.append(glyph('hammer'),el('span','',L('Zbuduj','Build')),money(cost));
        build.disabled=store.coins<cost;
        help.textContent=build.disabled?L('Brakuje','Missing')+'  ♛ '+(cost-store.coins):
          node.wing==='club'?L('Stała premia do mocy wszystkich potworów.','Permanently boosts every monster.'):
          L('Projekty kupisz osobno w drzewie.','Research each project separately.');
        ydCrownText(help);
        return;
      }
      if(node.wing==='club'){
        hallUpgrade(hall,'club',hall.desc);
        directoryButton(panel,'of-all-club',L('Pokoje załogi','Staff rooms'),'club','club');
        return;
      }
      if(hall.theme==='album'){
        const {cards,runes}=ydCardCollection();
        panel.append(el('div','of-roomname',L('Karty','Cards')+'  '+cards.length+'   ·   '+L('Runy','Runes')+'  '+Object.keys(runes).length));
        panel.append(el('div','of-count of-note',L('Tu trafiają karty i runy zdobyte we wszystkich wyprawach. Sprzedane karty zostają w albumie.','Cards and runes from all your runs appear here. Sold cards stay in the album.')));
        ydButton(panel,'of-open-album',L('Otwórz album','Open album'),showAlbum,'yd-major').prepend(glyph('deck'));
        return;
      }
      const tabs=el('nav','of-tabs');tallPanel=innerHeight>=800;
      for(const id of hall.items){
        const item=items.get(id);
        const b=ydButton(tabs,'of-item-'+id,item.name,()=>{if(id!==chosen)inspect(id)});
        if(!item.owned)b.prepend(glyph('lock'));
        b.setAttribute('aria-pressed',String(id===chosen));
        if(tallPanel){   // a tall panel has room to show what each one is
          const name=el('span','of-tab-name');name.append(...b.childNodes);
          const art=ydProjectIcon(id);art.setAttribute('aria-hidden','true');
          b.append(art,name,el('small','of-tab-desc',item.desc));b.setAttribute('aria-label',item.name);
        }
      }
      const craft=workshops[hall.theme];
      if(craft){   // the Forge and the Jeweller stand among the exhibits of their first room
        const b=ydButton(tabs,'of-item-'+craft.id,'',()=>{if(chosen!==craft.id)inspect(craft.id)});
        const name=el('span','of-tab-name'),art=ydProjectIcon(craft.id);
        name.append(glyph(craft.id==='forge'?'hammer':'gem'),craft.name);art.setAttribute('aria-hidden','true');
        b.append(name);
        if(tallPanel){b.prepend(art);b.append(el('small','of-tab-desc',craft.desc))}
        b.setAttribute('aria-label',craft.name);b.setAttribute('aria-pressed',String(chosen===craft.id));
      }
      panel.append(tabs);
      if(craft&&chosen===craft.id)workshop(craft);
      else if(chosen)project(items.get(chosen));
      else {
        const n=node.items.filter(i=>owned.has(i)).length;
        const found=L('Odkryto ','Discovered ')+n+'/'+node.items.length;
        if(!hallUpgrade(hall,node.wing,found))panel.append(el('div','of-note of-count',found));
        const start=hall.items.find(i=>!owned.has(i))||hall.items[0];
        const actions=el('div','of-orders of-projects');panel.append(actions);
        ydButton(actions,'of-research',L('Drzewo rozwoju','Research tree'),()=>ydTech(card,start,()=>ydOffice(card,{room,page:node.page})),'yd-minor').prepend(glyph('tech'));
      }
      fitTabs();
    }
    // Five keepsakes: a name on every tab, the story of the chosen one below.
    function ydMemoryPanel(){
      title.textContent=L('Sala pamięci','Hall of memory');
      const tabs=el('nav','of-tabs'),data=ydMemory();tallPanel=innerHeight>=800;
      for(const [id,M] of Object.entries(YD_MEMORY)){
        const b=ydButton(tabs,'of-item-'+id,'',()=>{if(id!==chosen)inspect(id)}),name=el('span','of-tab-name',M.name);
        b.setAttribute('aria-label',M.name);b.setAttribute('aria-pressed',String(id===chosen));
        if(tallPanel){const art=ydProjectIcon(id);art.setAttribute('aria-hidden','true');b.append(art,name,el('small','of-tab-desc',M.desc))}
        else b.append(name);
      }
      panel.append(tabs);
      if(!YD_MEMORY[chosen])panel.append(el('div','of-note of-count',L('Pamiątki z Twoich runów na tym urządzeniu, od wersji 0.37. Cztery gabloty na rogach pokazują to, co stawiasz najczęściej.','Keepsakes from your runs on this device, since version 0.37. The four corner cases show what you place most often.')));
      else{
        const box=el('div','of-detail of-memory'),body=el('div','of-description'),info=el('div','of-row'),footer=el('div','of-footer');
        body.append(el('strong','',YD_MEMORY[chosen].name),...ydMemoryLines(chosen,data).map(t=>el('div','',t)));
        info.append(ydMemoryPicture(chosen,data),body);box.append(info);panel.append(box,footer);
        const back=()=>ydOffice(card,{room,id:chosen});
        if(chosen==='mem_trophies'&&ydMemoryHas(chosen,data))ydButton(footer,'of-chronicle',L('Otwórz','Open'),()=>ydChronicle(card,chosen,()=>ydOffice(card,{room,id:'mem_trophies'})),'of-buy').prepend(glyph('archive'));
        if(chosen==='mem_days'&&!ydDemo)ydButton(footer,'of-daily',L('Wyzwanie dnia','Daily challenge'),()=>ydDailyPane(card,()=>ydOffice(card,{room,id:'mem_days'})),'of-buy').prepend(glyph('play'));
      }
      fitTabs();
    }
    // A description is shown whole or not at all: a card never cuts it.
    let tallPanel=false;
    function fitTabs(){
      const tabs=panel.querySelector('.of-tabs');
      if(!tabs||!tabs.clientHeight)return;
      tabs.classList.remove('of-brief');
      tabs.classList.toggle('of-brief',tabs.scrollHeight>tabs.clientHeight+1);
    }
    if(!guest&&typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
      if(!frame.isConnected||overview||!panel.querySelector('.of-tabs'))return;
      if(tallPanel!==(innerHeight>=800))drawPanel();else fitTabs();
    }).observe(panel);
    // Three small permanent upgrades per room, bought like album volumes.
    function hallUpgrade(hall,wing,about){
      const prices=ydRoomPrices[wing];
      if(!prices||hall.theme==='chronicle'||!store.halls.includes(hall.theme))return false;   // the chronicle gives knowledge, not power
      const level=ydReadProfile().workshop.rooms?.[hall.theme]||0,cost=prices[level];
      const base=wing==='club'?.006:0,rate=ydRoomRates[wing],pct=n=>ydBindingPercent(base+n*rate);
      const box=el('section','of-upgrade'),head=el('div','of-upgrade-head'),pips=el('span','of-pips'),line=el('div','of-upgrade-line');
      box.setAttribute('aria-label',L('Ulepszenie pokoju','Room upgrade'));
      for(let i=0;i<3;i++)pips.append(el('i',i<level?'on':''));
      pips.setAttribute('role','img');pips.setAttribute('aria-label',L('Poziom ','Level ')+level+'/3');
      head.append(el('strong','',L('Ulepszenie pokoju','Room upgrade')),pips);
      line.append(el('span','',ydRoomEffect(wing)),el('b','',(level||base?pct(level):'0%')+(cost?' → '+pct(level+1):'')));
      const note=el('p','of-upgrade-note',about);
      box.append(head,line,note);panel.append(box);
      if(!cost){box.append(el('div','of-owned',L('✓ Pełny poziom','✓ Fully upgraded')));return true}
      let confirm=false;
      const buy=ydButton(box,'of-upgrade-room','',()=>{
        if(!confirm){
          confirm=true;label(L('Potwierdź','Confirm'));
          line.textContent=note.textContent=L('Pozostanie ','Balance after ')+'♛ '+(store.coins-cost);
          note.textContent=L('Na stałe od kolejnej wyprawy.','Permanent from your next run.');
          ydCrownText(line);
          return;
        }
        const result=ydBuyRoom(hall.theme,level);
        if(!result.ok){line.textContent=result.reason;buy.disabled=true;return}
        store.coins=ydReadProfile().coins;
        refreshMoney();drawPanel();
        panel.querySelector('#of-upgrade-room')?.focus({preventScroll:true});
      },'yd-major');
      function label(text){buy.replaceChildren(glyph('hammer'),el('span','',text),money(cost))}
      label(L('Ulepsz','Upgrade'));
      if(store.coins<cost){
        buy.disabled=true;
        buy.title=L('Brakuje','Missing')+' ♛ '+(cost-store.coins);
      }
      return true;
    }
    // Permanent upgrades for the whole dungeon: every trap, or all the loot.
    const workshops={
      steel:{id:'forge',rate:.0075,name:L('Kuźnia','Forge'),desc:L('Wzmacnia wszystkie pułapki.','Strengthens every trap.'),target:L('Moc wszystkich pułapek','Power of every trap')},
      hoard:{id:'polish',rate:.01,name:L('Jubiler','Jeweller'),desc:L('Łupy budzą większą chciwość.','Loot stirs more greed.'),target:L('Chciwość ze wszystkich łupów','Greed from all loot')}
    };
    function workshop({id,rate,name,target}){
      const level=ydReadProfile().workshop[id]||0,cost=ydWorkshopPrices[id][level],pct=n=>n?ydBindingPercent(n*rate):'0%';
      const box=el('div','of-detail'),body=el('div','of-description'),info=el('div','of-row'),footer=el('div','of-footer');
      const line=el('div','',target+': '+pct(level)+(cost?' → '+pct(level+1)+'. '+L('Na stałe od kolejnej wyprawy.','Permanent from your next run.'):'.'));
      body.append(el('strong','',name+'  '+level+'/3'),line);
      info.append(ydProjectIcon(id),body);box.append(info);panel.append(box,footer);
      if(!cost){footer.append(el('div','of-owned',L('✓ Pełny poziom','✓ Fully upgraded')));return}
      let confirm=false;
      const buy=ydButton(footer,'of-craft-buy','',()=>{
        if(!confirm){
          confirm=true;label(L('Potwierdź','Confirm'));
          line.textContent=L('Pozostanie ','Balance after ')+'♛ '+(store.coins-cost);ydCrownText(line);
          return;
        }
        const result=ydBuyWorkshop(id,level);
        if(!result.ok){line.textContent=result.reason;buy.disabled=true;return}
        store.coins=ydReadProfile().coins;
        refreshMoney();drawPanel();
        panel.querySelector('#of-craft-buy')?.focus({preventScroll:true});
      },'of-buy');
      function label(text){buy.replaceChildren(glyph('hammer'),el('span','',text),money(cost))}
      label(L('Ulepsz','Upgrade'));
      if(store.coins<cost){buy.disabled=true;buy.title=L('Brakuje','Missing')+' ♛ '+(cost-store.coins)}
    }
    function project(item) {
      const box=el('div','of-detail');
      const body=el('div','of-description');
      body.append(el('strong','',item.name),el('div','',item.desc));
      const info=el('div','of-row');info.append(ydProjectIcon(item.id),body);box.append(info);
      // Inspection changes only the content below the exhibit buttons.
      const footer=el('div','of-footer');panel.append(box,footer);
      if(item.owned) {
        if(item.rankPrice){
          const next=ydButton(footer,'of-research',L('Poziom ','Level ')+ydRoman(item.rank+1)+L(' w drzewie',' in the tree'),()=>{
            ydTech(card,item.id,()=>ydOffice(card,{room,page:wings[room].page,id:item.id}));
          },'of-buy');
          next.prepend(glyph('tech'));next.append(money(item.rankPrice));
        }else if(YD_CHRONICLE[item.id])ydButton(footer,'of-chronicle',L('Otwórz','Open'),()=>ydChronicle(card,item.id,()=>ydOffice(card,{room,page:wings[room].page,id:item.id})),'of-buy').prepend(glyph('archive'));
        else footer.append(el('div','of-owned',L('✓ Dostępne w każdej nowej grze','✓ Available in every new run')));
      } else {
        const b=ydButton(footer,'of-research',L('Pokaż w drzewie','Find in tree'),()=>{
          ydTech(card,item.id,()=>ydOffice(card,{room,page:wings[room].page,id:item.id}));
        },'of-buy');
        b.prepend(glyph('tech'));b.append(money(item.price));
      }
    }
    // Keep the entire scene, including the camera and its resident clocks,
    // under temporary panels. Only the front panel handles input and Back.
    let covered=false;
    if(!guest)frame.coverOffice=()=>{
      const below=el('div','of-underlay'),back=tools.querySelector('#yd-back');
      below.inert=true;below.setAttribute('aria-hidden','true');
      cancelAnimationFrame(flight);
      if(pendingCamera){setCamera(pendingCamera);pendingCamera=null}
      covered=true;
      const previousFocus=document.activeElement;
      if(back)back.id='of-return-covered';
      below.append(frame);
      below.resumeOffice=destination=>{
        const current=ydStore();
        // Changes to the building itself need new geometry. A reward or
        // change of currency only needs new numbers, never another camera.
        if(current.halls.join()!==store.halls.join())return false;
        card.dataset.page='office';card.scrollTop=0;card.replaceChildren(frame);
        covered=false;
        if(back)back.id='yd-back';
        const changed=current.projects.some(p=>p.owned!==owned.has(p.id)&&MONSTERS[p.id]);
        Object.assign(store,current);
        owned.clear();items.clear();
        for(const item of current.projects){
          items.set(item.id,item);if(item.owned)owned.add(item.id);
        }
        remember();
        if(changed){
          courier=ydOfficeRoam(world,plan,owned,store.halls,wings,null,officeBook);
          for(const node of Object.values(wings))if(node.wing==='club'){
            node.clock.scene=null;node.clock.talk=null;node.clock.bubble=null;
            node.clock.beat=undefined;node.last=-Infinity;node.ready=false;
          }
        }
        refreshMoney();
        ydClaimBadge(nav.querySelector('#yd-contracts'),store.readyCount);
        for(const node of Object.values(wings)){
          const count=node.label.querySelector('small');
          if(!count||!node.hall)continue;
          const ids=node.page?node.items:ydOfficeHalls(node.wing).flatMap(h=>h.items);
          count.textContent=ids.filter(id=>owned.has(id)).length+'/'+ids.length;
        }
        if(destination?.room&&destination.room!==room)enter(destination.room,false,destination.id||'');
        else{
          if(!overview){if(destination?.id)chosen=destination.id;drawPanel()}
          if(lastWidth!==scene.clientWidth||lastHeight!==scene.clientHeight)focusCamera(false);
          // Keep the frame while covered. Resume an interrupted room flight
          // at elapsed time, never snap a hand-positioned camera to centre.
          else if(travelStep)travelStep(performance.now());
          setMarkers();
        }
        if(previousFocus?.isConnected&&frame.contains(previousFocus))previousFocus.focus({preventScroll:true});
        return true;
      };
      return below;
    };
    enter(restore?.room||null,false,restore?.id||'');
    function frameTick(){
      if(covered&&frame.isConnected&&modalKind==='start'){
        setTimeout(()=>requestAnimationFrame(frameTick),160);return;
      }
      if(!frame.isConnected || modalKind!=='start'||card.dataset.page!=='office'){
        cancelAnimationFrame(flight);observer.disconnect();
        for(const n of Object.values(wings)){
          if(n.break381&&n.clock?.break381===n.break381)n.clock.break381=n.clock.caller381=null;
          releaseDetail(n);n.art?.dispose();
        }
        if(ydOfficeStonework===stonework)ydOfficeStonework=null;
        surface.width=0;stonework=null;
        return;
      }
      if(!guest&&$('#yf-office-window')?.open){
        setTimeout(()=>requestAnimationFrame(frameTick),200);return;
      }
      still=reduceMotion||UI.calmTitle;
      if(!camera){focusCamera(false);if(camera&&still)paint()}
      if(camera&&displayDevice!==DPR)drawOffice(time());
      if(still&&!document.hidden&&camera&&!overview&&wings[room].clock&&!wings[room].unbuilt)paint();
      if(!still&&!document.hidden&&camera){
        const began=performance.now();paint();effort+=(performance.now()-began-effort)*.12;
      }
      // Thirty frames a second, as in the dungeon while building, wherever
      // the office costs little. A slower device keeps the longer pause.
      const cadence=GFX.lvl<2&&effort<8?33:overview?(camera?.k>.29?44:62):(['den','club'].includes(wings[room].wing)||room==='study')?42:65;
      const delay=still||document.hidden?600:cadence*[1,1,1.5,2.6][GFX.lvl];
      setTimeout(()=>requestAnimationFrame(frameTick),Math.max(0,delay-12));
    }
    const observer=new ResizeObserver(()=>{
      if(!frame.isConnected||covered)return;
      if(lastWidth!==scene.clientWidth||lastHeight!==scene.clientHeight){focusCamera(false);if(camera)paint()}
    });
    observer.observe(scene);requestAnimationFrame(frameTick);
  }
