  // Placement is permanent. Buying a permit uncovers a case in its original
  // room, even when that branch was missing from the shop on the last visit.
  function ydExhibitionRooms(wing){
    const hall=(theme,pl,en,ids)=>({theme,name:L(pl,en),items:ids.split(' ')});
    switch(wing) {
      case 'gallery': return [
        hall('steel','Ostrza i bełty','Blades & bolts','spikes arrows pendulum bolt trapdoor alarmplate'),
        hall('iron','Łapacze','Catchers','web cage gate snare mimic returngate'),
        hall('alchemy','Laboratorium','Laboratory','fire powder oilslick tar miasma flood'),
        hall('mirrors','Sala luster','Hall of mirrors','portrait eyes mirror musicbox falsedoor'),
        hall('relics','Relikwie','Relics','coffin bones creak bell')
      ];
      case 'den': return [
        hall('green','Koszary goblinów','Goblin barracks','goblin archer shaman sapper ogre warlord'),
        hall('beast','Gniazdo bestii','Beast nest','bats spider rats'),
        hall('undead','Krypta nieumarłych','Undead crypt','skeleton zombie ghost shade lich'),
        hall('demons','Łaźnie demonów','Demon baths','imp hound siren demon'),
        hall('watch','Izba alarmowa','Alarm post','bellkeeper tracker')
      ];
      case 'vault': return [
        hall('hoard','Łupy i przynęty','Loot & bait','loot lpotion loot2 loot3 lcursed bait'),
        hall('armory','Zbrojownia','Armoury','crate decoy shackles fortify'),
        hall('ritual','Sanktuarium','Sanctuary','rune altar acid howl veil')
      ];
      case 'archive': return [
        hall('lairs','Legowiska','Lairs','k_goblin k_ogre k_spider k_bats k_nursery'),
        hall('workshop','Warsztaty','Workshops','k_armory k_forge k_prison k_junk k_lab'),
        hall('tombs','Katakumby','Catacombs','k_haunt k_gallery k_ossuary k_graveyard k_abyssgate'),
        hall('grotto','Żywioły','Elements','r_fog r_swamp r_ice r_grotto r_crypt'),
        hall('blueprints','Sekrety lochu','Dungeon secrets','secret r_vault r_haven r_gears r_hush')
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

  // The office is a scene of its own. Only the cutaway is cached. The residents,
  // exhibits, VFX and desk clerk share the main game's clock units and artwork.
  function ydOfficeArt(canvas,clock=null) {
    const ground = document.createElement('canvas');
    ground.width = canvas.width = 640;
    ground.height = canvas.height = 480;
    let c = ground.getContext('2d'), mode, seed, lights, candles, theme, trim, beam, position;
    const visible = canvas.getContext('2d'), schedules=clock?.schedules||new Map();
    const ink = '#100f18', brass = '#a57446', gilt = '#e5bc7b';
    const rnd = n => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296 * n) | 0;
    const {sin, cos, round:R} = Math;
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
      poly(l,x-w,y-h,x,y-h+w/2,x,y+w/2,x-w,y);
      poly(r,x+w,y-h,x,y-h+w/2,x,y+w/2,x+w,y);
      diamond(x,y-h,w,t);
    }
    function wax(x,y,h) {
      oval(x,y,5,2,'#ac8c68');rect(x-2,y-h,5,h,'#ae805e');rect(x-2,y-h,3,h,'#ead2a2');
      rect(x+2,y-h,1,6,'#ffe8b5');rect(x,y-h-2,1,3,ink);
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
    // Both sides of the passage use the same studded oak leaves. The doors
    // facing the camera are open, with the upper arch cut away for play.
    function oakLeaf(width,height) {
      rect(0,-height,width,height,ink);
      for(let i=0;i<4;i++){
        const x=1+i*width/4;
        const h=height-6+Math.min(i*2,5);
        rect(x,-h,width/4-1,h-2,i%2?'#4b2823':'#63332a');
        rect(x,-h,1,h-4,'#a56542');
        rect(x+2,-h*.78,1,h*.45,'#321d20');
      }
      for(const y of [-height+10,-height*.55,-10]){
        rect(0,y,width,6,'#1d1b25');rect(0,y,width,2,'#76686a');
        rect(2,y+2,2,2,gilt);rect(width-5,y+2,2,2,brass);
      }
      oval(width-6,-height*.43,4,5,'#342126');
      oval(width-6,-height*.43,3,4,gilt);oval(width-6,-height*.43,2,3,'#4e2f26');
    }
    function cutGate(s) {
      for(const d of [-1,1]){
        const x=320+s*(146-42*d),y=364+21*d;
        box(x,y,10,46,'#675c62','#464050','#292433');
        for(const z of [6,41]){
          box(x,y-z,13,6,'#92837b','#524757','#342f3b');
          diamond(x,y-z-6,9,brass);
        }
        diamond(x,y-53,5,'#30242d',10);diamond(x,y-53,3,'#ecad69',7);
        glow(x,y-53,24,'#ffb04e44');
        c.save();c.transform(s*(.85+.22*d),.425-.11*d,0,1,x,y-2);
        oakLeaf(29,40);
        c.restore();
      }
    }
    function arch(x,s) {
      for(const [w,k] of [[43,ink],[40,'#545361'],[36,'#282936'],[32,'#69626b'],[29,'#1c1924'],[26,'#070813']]){
        const y=-78-w;
        poly(k,x-w,0,x-w,-68,x-w*.82,-84,x-w*.45,y+15,x,y,x+w*.45,y+15,x+w*.82,-84,x+w,-68,x+w,0);
      }
      for(const d of [-1,1]){
        for(let i=0;i<5;i++){
          const b=-66-i*9,dx=d*(i>1?i*4-4:0);
          line(x+41*d-dx,b-i*2,x+27*d-dx,b+2,ink,2);
        }
        rect(x+32*d,-60,2,57,'#827575');rect(x+37*d,-61,2,60,'#332f3b');
        rect(x+34*d-9,-68,18,6,'#27222d');rect(x+34*d-9,-69,18,2,'#9b8064');
        rect(x+34*d-9,-7,18,7,'#393543');rect(x+34*d-9,-8,18,2,'#5e5960');
      }
      diamond(x,-107,8,brass,13);diamond(x,-107,5,'#4e3431',9);diamond(x,-107,2,gilt,4);
      let g=c.createLinearGradient(x,-45,x,0);
      g.addColorStop(0,'#1b1524');g.addColorStop(1,'#65555a');
      poly(g,x-26,1,x-21,-18,x,-23,x+26,-14,x+26,1);
      for(const y of [-12,-6,-2])rect(x-25,y,51,2,'#221b2a');
      rect(x-26,-1,52,2,'#997454');
      for(let j=0;j<7;j++){
        rect(x-24+j*8,-76,1,18,'#373240');
        poly('#575160',x-25+j*8,-62,x-21+j*8,-62,x-23+j*8,-53);
      }
      rect(x-25,-71,50,3,'#373340');
      for(const d of [-1,1]){
        c.save();c.translate(x+26*d,-1);c.scale(-d,1);
        oakLeaf(18,76);
        c.restore();
      }
      glow(x,-30,42,s<0?'#976da637':'#709fa535');
    }
    // The west and east walls are drawn in local, unprojected coordinates.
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
    // The surveyor's cutaways are built once. Only the moving pieces and
    // atmospheric effects use the room clock. Keep global dungeon state intact.
    const cutaways=new Map();
    function model(id,w,t){
      const type=id.slice(2), ward=ydWards[type];
      const [dye,metal,glass]=ydInteriors[type]||ydInteriors.barracks;
      const light=ward||glass;
      if(!cutaways.has(id)){
        const tile=document.createElement('canvas'),out=c;
        tile.width=80;tile.height=88;
        c=tile.getContext('2d');c.translate(40,66);
        try{buildCutaway(id,dye,metal,light)}finally{c=out}
        cutaways.set(id,tile);
      }
      c.save();c.imageSmoothingEnabled=false;
      c.drawImage(cutaways.get(id),-40,-66);
      // A shared physical size keeps the brickwork on the office pixel grid.
      const pulse=sin(t*3)*1.5;
      if(id==='r_fog'){
        for(let i=0;i<7;i++){
          const x=sin(t*.72+i*3)*14,y=-21+i*3;
          glow(x,y,21,'#c8dfe8a1',.39);
          oval(x,y,14,1,'#e1f3ff38');
        }
      }else if(id==='r_gears'){
        for(const [x,y,r,d] of [[-13,-15,13,1],[9,-21,9,-1],[19,-7,7,1]]){
          c.save();c.translate(x,y);c.rotate(d*t*6/r);
          for(let j=0;j<8;j++){
            c.rotate(Math.PI/4);rect(-2,-r-2,4,6,brass);rect(-2,-r-2,4,1,gilt);
          }
          for(const [radius,col] of [[r,ink],[r-1,brass],[r-2,gilt],[r-3,'#49302a']])oval(0,0,radius,radius,col);
          for(let j=0;j<4;j++){rect(-1,0,3,r-2,brass);c.rotate(Math.PI/2)}
          diamond(0,0,3,gilt,3);c.restore();
        }
      }else if(id==='k_bats'){
        for(const d of [-1,1]){
          const x=d*12+sin(t*2)*6,y=-21+d*pulse*2,a=sin(10*t+d)*5;
          poly(ink,x,y,x-9,y+a-2,x-6,y+3,x,y+5,x+6,y+3,x+9,y+a-2);
          rect(x-1,y+1,3,1,light);
        }
      }else if(id==='k_haunt'){
        const x=sin(t)*6,y=-20+pulse*2;
        glow(x,y,17,'#8de6ffc9');
        poly('#baf6ffcc',x-6,y,x+7,y,x+4,y+11,x+10,y+16,x,y+13,x-5,y+7);
        oval(x,y,6,7,'#c2fff5');rect(x-3,y-1,2,4,ink);rect(x+2,y,2,3,ink);
      }else if(id==='r_swamp'){
        for(let i=0;i<4;i++){
          const u=(i*.27+t*.4)%1,x=sin(i*4)*10,y=-3+i%2*4;
          oval(x,y,4*u,2*u,'#a8daa060');oval(x,y,3*u,u,'#384f3e');
          rect(x,y-u*7,2,2,light);
        }
      }else if(id==='k_forge'||id==='k_abyssgate'||id==='r_crypt'||id==='r_ice'||id==='k_lab'||id==='r_grotto'){
        const ice=id==='r_ice';
        glow(0,-15,24+pulse,light+'61');
        for(let i=0;i<11;i++){
          const u=(t*.42+i*.18)%1,x=sin(29*i+u)*18;
          rect(x,-4-34*(ice?1-u:u),1,2,i%3?light:'#fff7dd');
        }
      }else if(id==='r_vault'||id==='r_haven'){
        const x=sin(t)*12,y=-11+pulse;
        glow(x,y,11,'#ffec9781');rect(x-2,y,5,1,'#fffada');rect(x,y-2,1,5,'#fffada');
      }
      c.restore();
    }
    function buildCutaway(id,dye,metal,light){
      const pale='#f4ddac',stone='#817d83',oak='#593222',iron='#3e4555';
      const floor=({r_swamp:'#344938',r_ice:'#467391',k_graveyard:'#353d32',r_grotto:'#353363',r_vault:'#553134'})[id]||dye;
      box(0,1,38,7,'#141521','#786248','#514234');
      diamond(0,-6,37,metal);
      diamond(0,-6,35,floor);
      for(let i=-2;i<=2;i++){
        const s=i*6;
        for(const d of [-1,1])line(d*(s-17),-6+(s+17)/2,d*(s+17),-6+(s-17)/2,'#0e122155');
      }
      for(const d of [-1,1]){
        c.save();c.transform(d,.5,0,1,0,-24);
        rect(0,-33,37,33,ink);
        for(let j=0;j<5;j++)for(let x=1-j%2*6;x<36;x+=12){
          const a=Math.max(0,x),width=Math.min(x+11,37)-a,y=-31+j*6;
          rect(a,y,width,5,j%2?'#48404a':'#343242');rect(a,y,width,1,stone);
        }
        rect(0,-33,37,2,metal);rect(0,-31,37,31,dye+'65');
        rect(0,-3,37,2,metal);
        const curtain=id==='r_hush'||id==='k_gallery'||id==='k_nursery'||id==='k_goblin';
        if(curtain){
          for(let j=0;j<7;j++){
            rect(6+j*4,-30,4,id==='r_hush'?29:22-Math.abs(j-3),id==='r_hush'?'#243755':dye);
            rect(6+j*4,-30,1,21,'#00000066');
          }
          rect(5,-30,29,1,metal);rect(5,-28,29,1,metal);
        }
        if(id==='k_gallery'){
          rect(11,-27,15,20,metal);rect(13,-25,11,16,ink);
          oval(18,-20,3,4,d<0?'#cbc6be':'#ae8567');oval(18,-12,5,3,d<0?'#385366':'#924732');
          rect(16,-20,4,1,ink);
        }
        if(id==='k_prison'||id==='k_armory'||id==='k_bats'){
          for(let x=5;x<34;x+=5){
            const h=id==='k_bats'?6+x%9:25;
            rect(x,-29,3,h,ink);rect(x,-29,1,h,stone);
          }
        }
        if(id==='k_spider')web(1,-30,32);
        if(id==='r_ice')for(let x=0;x<36;x+=4)poly('#9ae4ff',x,-32,x+4,-32,x+2,-25+x%11);
        if(id==='r_haven'||id==='k_haunt'||id==='k_ossuary'||id==='r_crypt'||id==='r_fog'){
          for(let j=0;j<3;j++){
            const h=j===1?21:17;
            rect(11+j*5,-7-h,4,h,light);rect(11+j*5,-7-h,1,h,pale);
          }
          rect(10,-16,16,2,ink);
        }
        c.restore();
        box(d*34,-5,4,36,metal,iron,ink);
        box(d*34,-39,5,3,light,metal,brass);
        diamond(d*34,-45,3,metal,4);
      }
      glow(0,-22,35,light+'51');
      function chest(x,y,k=10){
        box(x,y,k,k,metal,oak,'#372329');box(x,y-k+2,k,3,'#b07448',brass,'#714128');
        for(const d of [-1,1])line(x+d*(k-2),y-k,x+d*(k-2),y+1,metal,2);
        rect(x-2,y-5,5,4,gilt);rect(x,y-4,1,2,ink);
      }
      function shard(x,y,h,col){
        poly(col,x-6,y,x-5,y-h+7,x,y-h,x+6,y-h+6,x+6,y,x,y+3);
        poly('#12122a77',x+6,y-h+6,x+6,y,x,y+3,x,y-h+9);
        line(x-4,y-h+7,x,y-h,'#defaff',2);
        line(x-3,y-2,x-3,y-h+9,'#defaff');
      }
      function cross(x,y,h,col){
        box(x,y,3,h,col,col,iron);rect(x-7,y-h+4,15,4,iron);rect(x-7,y-h+4,15,2,col);
      }
      function bottle(x,y,col){
        rect(x-2,y-13,5,9,'#8e9ba1');rect(x-2,y-14,5,2,brass);
        oval(x,y-4,5,5,col);rect(x-3,y-7,1,4,'#e2ffff');rect(x-1,y-10,2,4,col);
      }
      function spark(x,y){
        glow(x,y,9,'#ffba52a8');rect(x-1,y-2,3,6,'#ed9841');rect(x,y-4,1,6,'#fff5b4');
      }
      switch(id){
        case 'k_goblin':
          for(let i=0;i<5;i++){
            const x=-22+i*5,y=-14+i*2;
            rect(x,y-13,5,16,'#7e5331');rect(x,y-12,2,15,gilt);
            diamond(x+2,y-13,2,pale,5);
          }
          line(-22,-17,-1,-9,oak,3);
          chest(13,-6);skull(11,-19,.48);spark(-9,-25);break;
        case 'k_ogre':
          for(const d of [-1,1]){
            shard(d*20,-8,24,'#845849');shard(d*10,-13,31,'#9b6c4a');
            line(d*22,-4,d*10,-26,pale,3);
          }
          oval(0,-15,9,14,ink);oval(0,-4,10,5,ink);
          for(const d of [-1,1])rect(d*4-1,-14,3,2,'#ff9248');
          skull(-14,-3,.58);break;
        case 'k_spider':
          for(const d of [-1,1])for(let i=0;i<3;i++)oval(d*(13+i*4),-6-i*4,4,7,'#cbc7db');
          line(0,-48,0,-18,'#d7e2f1');
          for(let i=0;i<4;i++)for(const d of [-1,1]){
            line(d*4,-21+i*2,d*12,-28+i*5,ink,2);line(d*12,-28+i*5,d*16,-21+i*5,ink,2);
          }
          oval(0,-23,6,8,ink);oval(0,-16,5,5,ink);rect(-3,-16,6,2,'#d54354');break;
        case 'k_bats':
          diamond(0,-4,22,ink);
          for(let i=0;i<12;i++)oval(sin(i)*17,-4+cos(i)*6,4,2,stone);
          break;
        case 'k_nursery':
          box(0,-4,18,8,'#e0adbc',dye,oak);
          oval(-7,-12,6,4,pale);oval(2,-15,5,5,'#906445');
          for(const d of [-1,1])oval(2+d*4,-20,2,2,brass);
          for(let i=-3;i<=3;i++)rect(i*6,-15-Math.abs(i)*2,2,20,metal);
          line(-18,-20,0,-13,pale,2);line(18,-20,0,-13,pale,2);
          line(0,-49,0,-32,metal);line(-12,-34,12,-30,gilt);
          for(const d of [-1,1])diamond(d*10,-28,3,light,5);break;
        case 'k_armory':
          for(let i=0;i<5;i++){
            const x=-18+i*9,y=-3-Math.abs(i-2)*3;
            rect(x,y-28,2,28,oak);diamond(x+1,y-26,3,pale,7);
            rect(x-4,y-8,11,2,metal);
          }
          box(0,-4,17,5,metal,oak,ink);
          oval(1,-9,9,11,light);oval(1,-9,8,10,iron);diamond(1,-9,5,gilt,7);break;
        case 'k_forge':
          box(0,-14,12,32,stone,iron,ink);box(0,-12,20,20,'#705a55',oak,ink);
          oval(0,-17,10,10,'#fc681e');oval(0,-15,7,7,'#ffb429');
          for(let x=-8;x<10;x+=4)rect(x,-22,2,15,ink);
          glow(0,-15,27,'#ff6613bf');spark(0,-16);
          box(11,-2,7,8,stone,iron,ink);box(11,-10,11,5,'#b8bac2',iron,ink);break;
        case 'k_prison':
          box(0,-5,18,5,iron,ink,stone);
          skull(0,-14,.7);
          for(let j=-4;j<=4;j++){const x=j*5,y=-Math.abs(x)/2;rect(x,y-27,3,27,ink);rect(x,y-27,1,27,light)}
          box(0,-27,21,3,stone,iron,ink);rect(-3,-17,7,6,gilt);rect(0,-15,1,3,ink);break;
        case 'k_junk':
          chest(2,-17,13);chest(2,-30,9);chest(-15,-6);chest(14,-7,12);chest(0,0,9);
          skull(-15,-20,.5);break;
        case 'k_lab':
          box(0,-6,21,12,'#705139',oak,ink);
          for(const [x,h,col] of [[0,0,light],[-12,2,'#f59685'],[11,1,'#ab9cea']])bottle(x,-18+h,col);
          bottle(0,0,'#89e7a5');break;
        case 'k_gallery':
          diamond(0,-4,24,'#ac4349');box(0,-6,8,16,pale,stone,iron);
          oval(0,-24,7,4,stone);oval(0,-31,5,7,'#d8c6b7');rect(-3,-30,5,2,iron);break;
        case 'k_haunt':
          for(const d of [-1,1]){box(d*18,-5,4,19,light,stone,iron);spark(d*18,-26)}
          break;
        case 'k_ossuary':
          box(0,-9,19,13,pale,oak,ink);cross(0,-18,25,gilt);
          for(let x=-2;x<=2;x++)skull(x*8,-18-Math.abs(x)*2,.5);
          skull(0,-5,.9);break;
        case 'k_graveyard':
          for(const [x,y,h] of [[0,-14,26],[-17,-9,19],[15,-7,17],[-5,0,16]])cross(x,y,h,stone);
          skull(6,0,.4);break;
        case 'k_abyssgate':
          oval(0,-22,17,23,ink);oval(0,-22,14,19,'#ea6032');oval(0,-22,11,16,'#421122');
          for(let d of [-1,1]){shard(d*18,-7,36,'#863235');shard(d*11,-2,21,'#e65d42')}
          skull(0,-40,.75);break;
        case 'r_fog':
          for(const d of [-1,1])box(d*16,-7,7,25,stone,iron,ink);
          break;
        case 'r_swamp':
          diamond(0,-5,28,'#395642');
          for(let d of [-1,1])for(let i=0;i<4;i++){
            const x=d*(13+i*4),y=-9+i%2*4;
            line(x,y,x+d*2,y-18+i*2,'#9cb65b',2);rect(x+d*2,y-20+i*2,3,7,'#d49c51');
          }break;
        case 'r_ice': case 'r_grotto':
          for(let i=-2;i<=2;i++){
            const x=i*11,h=37-Math.abs(i)*8;
            shard(x,-9,h,i%2?light:id==='r_ice'?'#75c6f4':'#9280ef');
          }
          diamond(0,-3,21,light+'8a');break;
        case 'r_crypt':
          box(0,-6,20,13,light,iron,ink);box(0,-18,22,4,stone,metal,iron);
          skull(0,-23,.73);
          for(let d of [-1,1]){rect(d*12,-34,3,10,pale);spark(d*12,-35)}break;
        case 'r_vault':
          chest(0,-16,15);
          for(let i=0;i<75;i++){
            const x=sin(i*2.7)*21,y=-5+cos(i*13)*6-Math.abs(x)*.24;
            oval(x,y,3,2,'#ae6321');oval(x,y-1,3,1,i%3?gilt:pale);
          }break;
        case 'r_haven':
          box(0,-6,21,8,'#f3d9b1',oak,brass);oval(-9,-15,7,4,'#fff4cd');
          diamond(5,-12,14,'#be4546');
          for(const d of [-1,1]){rect(d*21,-30,3,23,brass);spark(d*21,-30)}break;
        case 'r_gears':
          box(0,-7,19,20,metal,oak,ink);
          for(let i=-3;i<=3;i++)rect(i*5,-30,2,22,metal);break;
        case 'r_hush':
          diamond(0,-5,27,'#526686');diamond(0,-5,24,'#203148');
          for(const d of [-1,1])box(d*13,-10,3,29,metal,iron,ink);
          rect(-16,-41,32,4,metal);
          oval(0,-23,8,13,brass);oval(0,-14,12,4,gilt);oval(0,-13,10,2,ink);
          for(let i=0;i<3;i++)line(-11,-28+i*4,10,-23+i*4,'#adbdd2',3);break;
        case 'secret':
          oval(-3,-22,13,19,ink);
          for(let i=0;i<6;i++)box(-6+i*2,-10+i*3,9,4,stone,iron,ink);
          c.save();c.transform(1,-.38,0,1,4,-3);
          rect(0,-34,18,35,ink);
          for(let i=0;i<4;i++)for(let j=0;j<2;j++)rect(j*9,-34+i*9,8,8,stone);
          rect(13,-16,3,4,gilt);c.restore();break;
      }
    }
    // Tables, curtains and wall fittings are painted only on the first visit.
    // Visitors and moving props share the other rooms' clock, even on the map.
    function commonRoom(kind,t,owned){
      const cook=kind==='kitchen',bar=kind==='tavern',play=kind==='games',gym=kind==='sports';
      const choose=(...ids)=>ids.find(id=>owned?.has(id))||'goblin';
      const cast=(name,x,y,side,pose,n,size=76)=>actor(name,x,y,size,side,t,pose,n);
      const oak='#643729',dark='#331e28',cream='#ffe4ac',silver='#a7abb9';
      function keg(x,y,r){
        oval(x,y+3,r+7,r*.48,'#0806128a');
        for(let i=-r;i<=r;i++){
          const h=R(Math.sqrt(r*r-i*i)*.4);
          rect(x+i,y-r*1.5+h,1,r*1.5,i%7===0?dark:i<0?'#97603e':'#553127');
          for(const j of [.28,1.15])rect(x+i,y-r*j+h,1,5,ink);
        }
        oval(x,y-r*1.5,r,r*.44,brass);oval(x,y-r*1.5,r-3,r*.44-2,oak);
        for(let i=-1;i<=1;i++)line(x-r*.58,y-r*1.5+i*4,x+r*.55,y-r*1.5+i*4,dark);
        rect(x+4,y-r*.79,7,9,brass);rect(x+5,y-r*.8,4,3,gilt);
      }
      function trestle(x,y,r,h,cloth){
        oval(x,y+2,r,r*.32,'#08051096');
        for(const d of [-1,1]){
          box(x+d*r*.64,y,9,h,oak,oak,dark);
          box(x+d*r*.64,y,11,4,brass,oak,dark);
        }
        box(x,y-h+10,r,8,brass,oak,dark);box(x,y-h+3,r+2,5,'#b67d4a',metal,dark);
        diamond(x,y-h-3,r-4,cloth);
        diamond(x,y-h-4,r-9,brass);diamond(x,y-h-4,r-11,cloth);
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
        const layer=document.createElement('canvas'),out=c;
        layer.width=496;layer.height=308;c=layer.getContext('2d');c.translate(-72,-92);
        try{
          if(cook||!bar&&!play&&!gym){
            // The kitchen has an iron range. The lounge has a carved mantel.
            glow(320,216,96,'#ff912a89');
            box(320,213,63,21,'#79564c','#533034','#402c35');
            rect(270,127,100,75,ink);
            for(let d of [-1,1])for(let i=0;i<5;i++){
              const x=320+39*d;
              rect(x-12,128+i*15,24,13,d===1?'#504250':'#7b625c');
              rect(x-12,128+i*15,24,2,'#ac8872');
            }
            rect(261,119,118,11,dark);rect(262,120,116,6,brass);rect(264,121,112,1,gilt);
            for(let j=-2;j<=2;j++)rect(318+j*11,179,4,22,metal);
            skull(320,120,1.2);
            if(cook){
              for(let d of [-1,1]){
                const x=320+d*144;
                trestle(x,252,51,43,oak);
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
                oval(x,288,54,24,'#0e0716a4');
                box(x,282,49,21,oak,oak,dark);
                c.save();c.transform(-d,-.48,0,1,x+42*d,273);
                rect(-29,-73,63,76,dark);rect(-26,-69,57,70,brass);rect(-22,-67,50,68,'#732436');
                for(let i=0;i<3;i++)for(let j=0;j<4;j++)diamond(-13+i*16,-57+j*15,2,gilt,2);
                c.restore();
                box(x,264,48,9,'#a54544','#842435','#4b192e');
                for(let a of [-1,1])box(x+a*32,277,15,33,'#954142','#772536','#4e1f31');
              }
              trestle(320,329,56,30,oak);mug(303,299);
            }
          }else if(bar){
            for(const d of [-1,1]){
              const x=320+132*d;
              keg(x,241,28);keg(x+d*48,264,25);keg(x+d*91,285,22);
              keg(x+d*27,211,21);
              for(let i=0;i<3;i++){
                const y=344-Math.abs(i-1)*15,a=320+d*(58+i*33);
                box(a,y,12,22,oak,oak,dark);oval(a,y-21,17,9,brass);oval(a,y-24,16,8,'#76293b');
              }
            }
            rect(262,91,116,57,ink);rect(265,95,110,51,oak);
            for(let i=0;i<8;i++){
              const x=272+i*13,h=14+i%3*3;
              rect(x,101,9,41,dark);rect(x,132-h,9,h,['#9b6152','#6e9061','#52788c'][i%3]);
              rect(x+2,123-h,5,12,silver);rect(x+2,119-h,5,4,brass);rect(x,136-h,2,h-7,'#eee5bc');
            }
            rect(262,132,116,5,brass);rect(262,132,116,1,gilt);
          }else if(play){
            for(let d of [-1,1]){
              const x=320+d*177;
              trestle(x,259,43,40,'#273949');
              for(let j=-2;j<=2;j++)box(x+j*9,217+Math.abs(j),7,8+(j+2)*3,gilt,brass,metal);
              keg(x+d*42,298,19);
            }
            // Onlookers can watch the roll from the high bench.
            for(let x=282;x<=358;x+=19)rect(x,139,8,80,oak);
            rect(277,136,99,7,brass);rect(280,142,93,13,'#6f2437');
            rect(275,192,103,10,oak);rect(274,191,104,4,gilt);
          }else{
            for(let d of [-1,1]){
              const x=320+186*d,col=d<0?'#ac3b38':'#42759e';
              for(let j=0;j<7;j++){
                line(x-17+j*6,229,x-17+j*6,303,'#d7c5a475');
                line(x-17,231+j*11,x+19,231+j*11,'#d7c5a475');
              }
              for(const a of [-1,1]){
                box(x+a*20,306,8,79,gilt,col,dark);diamond(x+a*20,219,6,gilt,11);
                rect(x+a*20-5,234,11,6,brass);
              }
              rect(x-21,224,45,6,gilt);rect(x-21,221,45,4,col);
              for(let j=0;j<4;j++)diamond(x+2,245+j*9,4,col,5);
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
              prop('drum',274,385);prop('ball',365,389);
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
      c.drawImage(commonRoom.layer,72,92);
      if(cook||kind==='lounge'){
        for(let j=-1;j<=1;j++)fire(320+13*j,191,t+2*j,1.44-Math.abs(j)*.5);
        glow(320,189,90,'#ff903c59');
      }
      if(cook){
        // The apprentice pitches in a mushroom. The soup pitches it back.
        const u=t%7,q=ease((u-.8)/1.2),r=ease((u-3.4)/.8);
        cast(choose('shaman','sapper'),238,304,1,u<1.6?'attack':u>4&&u<5.4?'hurt':'work',13);
        cast(choose('ogre','warlord'),401,306,-1,u>3.6&&u<5.6?'cheer':'eat',16,89);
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
        cast('goblin',202+32*sin(t),336,cos(t)>0?1:-1,'walk',21,53);
      }else if(bar){
        // An overenthusiastic pour. The tankard overshoots the bar.
        const u=t%6,v=ease((u-1)/2.3),fall=ease((u-3.3)/.45);
        cast(choose('bellkeeper','ogre'),262,232,1,u<1.6?'attack':u>3.5?'panic':'work',17,79);
        cast('goblin',414,303,-1,u>3.4&&u<5?'hurt':'talk',21);
        trestle(320,282,103,50,'#713c2d');
        for(let j=0;j<3;j++)mug(298+j*22,209+j*4);
        dish(337,253,0);skull(267,235,.76);const x=274+122*v,y=232+fall*30;
        if(u<4)mug(x,y);
        if(u>=3.3&&u<4.4)for(let j=0;j<16;j++){
          const a=(u-3.3);rect(397+a*cos(j)*43,245-a*98+137*a*a+sin(j)*9,4,4,j%2?gilt:cream);
        }
        if(u>3.5&&u<5)stars(410,219);
        cast(choose('skeleton','sapper'),226,325,1,u>3.5?'cheer':'eat',15);
        dish(245,333,0);mug(263,343);
      }else if(play){
        const u=t%7,q=ease((u-1)/1.9),loss=u>3.1&&u<5.8;
        cast(choose('lich','shaman'),321,208,1,loss?'talk':'sit',22,63);
        trestle(320,303,95,42,'#244437');
        for(let i=0;i<8;i++)for(let j=0;j<8;j++)diamond(320+(i-j)*7,234+(i+j)*3.5,7,(i+j)%2?dark:'#c9ae76');
        for(const d of [-1,1]){
          for(let j=0;j<5;j++){
            const x=320+d*(27-j*5),y=254+d*(9-j*4);
            oval(x,y,5,2,ink);rect(x-2,y-9,5,9,d<0?'#b2494a':'#d6dac2');
            oval(x,y-9,4,3,d<0?'#f47555':'#fff6bb');
          }
        }
        cast('goblin',217,298,1,loss?'cheer':u<1.9?'attack':'idle',13);
        cast(choose('warlord','skeleton'),421,298,-1,loss?'hurt':'talk',18);
        for(let j=0;j<2;j++){
          const x=255+q*93+j*22,y=259+j*6-67*Math.abs(sin(q*Math.PI*2))*(1-q);
          box(x,y,13,16,cream,'#ae8662','#7d5442');diamond(x,y-16,3,ink);
          for(let d of [-1,1])rect(x+d*6-1,y-7,3,3,ink);
        }
        if(loss)stars(422,217);
      }else if(gym){
        const u=t%4,q=(u%2)/2,d=u<2?1:-1,x=320+d*(q-.5)*208;
        const b=sin(q*Math.PI);
        cast(choose('bellkeeper','shaman'),320,215,d,b>.85?'cheer':'talk',23,68);
        for(const s of [-1,1]){
          const kick=(s===d?q>.78:q<.19),a=320+s*(124+16*b);
          cast(s<0?'goblin':choose('tracker','hound','ogre'),a,305,-s,kick?'attack':'run',17+s,78);
        }
        oval(x,294,16-8*b,6-3*b,'#140c1aae');
        c.save();c.translate(x,271-62*b);c.rotate(d*q*2*Math.PI);skull(0,0,1.5);c.restore();
      }else{
        // A bedtime story. The listener dozes off and wakes at the scary part.
        const u=t%10,sleep=u>3&&u<8;
        cast(choose('lich','shaman'),216,258,1,u>7.6&&u<8.7?'cast':'talk',20,76);
        cast('goblin',426,258-(u>8&&u<9?sin((u-8)*Math.PI)*26:0),-1,sleep?'sleep':u>8&&u<9?'panic':'sit',13);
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
        cast(choose('tracker','hound','rats'),423,323,-1,sleep?'sleep':'sit',16,58);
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
      blueprints:['library',1,'books','glass','banner','books']
    };
    function floor() {
      const [rk,v]=fit[theme]||fit.study;
      interior=ydInterior({rk,x0:0,x1:4,y0:0,y1:4,cx:seed%61,cy:seed%7});
      interior.v=v;
      // Use the ordinary room level here. The household colour comes from
      // the corresponding dungeon family, not the player's last campaign.
      const tone=DUNGEON_INKS[theme==='demons'||theme==='workshop'?2:
        ['undead','grotto','beast','alchemy'].includes(theme)?1:0];
      c.save();c.transform(58.4,29.2,-58.4,29.2,320,145);
      c.fillStyle=tone.top;c.fillRect(0,0,5,5);
      for(let i=0;i<5;i++)for(let j=0;j<5;j++) {
        c.drawImage(ydStone('floor',tileHash(i+seed%73,j)),i,j,1,1);
      }
      c.drawImage(ydCarpet(interior),0,0,5,5);
      interior.floor=null; // Only the flattened room needs to stay resident.
      c.restore();
      if(mode==='club')rug(320,294,152,trim);
      if(mode==='study')rug(320,294,194,'#501f31');
      if(['hoard','steel','blueprints','relics'].includes(theme))rug(320,291,138,trim);
    }
    function wall(s) {
      const a=interior,m=ydMoulding(a), h=1.61;
      const F=j=>s===1?wallFrame(j,-1,'S'):wallFrame(-1,j,'E');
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
          c.save();c.transform(s,.5,0,1,320,145);c.translate(146,0);c.scale(.78,.93);
          arch(0,s);c.restore();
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
          c.save();c.transform(s,.5,0,1,320,145);c.translate(29,0);c.scale(.67,.85);
          mapBoard(0);c.restore();
        }else ydShelf(f,h,{...p,a:{...a,shelf:role}});
        ydArch(f,h,m,T,true,role!=='door'&&role!=='banner');
        f.box(.5,-.009,1.016,.138,.072,h-.038,...m.shadow);
        f.box(.5,.016,1.023,.166,.054,h+.029,...m.c);
        f.box(.5,.095,1.011,.023,.022,h+.032,...m.metal);
        for(let l=0;l<3;l++)f.box((l+.5)/3,.022,.315,.158,.016,h+.082,...(l===1?m.shadow:m.c));
      }
      for(let j=0;j<=5;j++){
        if(j===0&&s===1)continue;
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
    function roof(){
      const m=ydMoulding(interior),span=58.4;
      for(const s of [-1,1]){
        c.save();c.transform(s,.5,-s,.5,320,27);
        for(let j=0;j<5;j++){
          c.fillStyle='#41455c';c.fillRect(j*span-.5,-20,span+1,19);
          c.drawImage(ydStone('cap',tileHash(seed%19+j,s)),j*span,-20,span,18);
        }
        rect(0,-22,292,2,m.bright[0]);rect(0,-18,292,2,m.shadow[1]);
        rect(0,-6,292,2,m.metal[2]);rect(0,-5,292,1,m.metal[0]);
        c.restore();
      }
      for(const s of [-1,1]){
        c.save();c.transform(s,.5,0,1,320,27);
        rect(0,-20,20,19,m.shadow[s===1?1:2]);
        c.restore();
      }
      diamond(320,17,20,'#444a5c');line(300,17,320,7,m.bright[0]);line(320,7,340,17,m.c[0]);
      for(const s of [-1,1])for(const j of [1,4]){
        const x=320+s*(j*span+10), y=27+(j*span-10)/2;
        box(x,y,17,4,...m.shadow);box(x,y-4,15,4,...m.c);
        box(x,y-8,11,7,...m.shadow);box(x,y-15,13,3,...m.c);
        oval(x,y-18,8,4,m.metal[1]);oval(x,y-19,7,3,m.metal[0]);
        poly(m.shadow[1],x-6,y-19,x,y-37,x+6,y-19,x,y-16);
        poly(m.c[0],x-6,y-19,x,y-37,x,y-16);
      }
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
        blueprints:['books','bust','chair','books']
      }[theme]||[];
      for(let i=0;i<4;i++){
        const s=i%2?1:-1;
        const far=i<2;
        if(far&&(mode==='den'||theme==='hoard'||theme==='blueprints'))continue;
        const x=320+s*(far?218:220),y=far?266:307;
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
    function background(next,room,slot=next) {
      position=slot;
      theme=room || (next==='den'?'green':next);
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
        grotto:['#224c51','#7bbecc'],blueprints:['#243f60','#91c9ef']
      })[theme]||['#672736','#81b5cf'];
      c=ground.getContext('2d');mode=next;seed=['study','den','gallery','vault','archive'].indexOf(mode)+8;
      for(const ch of theme)seed=(seed*31+ch.charCodeAt(0))>>>0;
      if(!clock)schedules.clear();
      candles=[];lights=[];
      c.clearRect(0,0,640,480);
      for(let s of [-1,1]){
        for(let j=0;j<3;j++){
          c.save();c.transform(s,-.5,0,1,320,437+j*12);
          rect(0,0,292,12,'#0c0c14');
          for(let i=0;i<10;i++){
            const x=i*29;
            rect(x+1,1,28,10,j===0?'#292734':j===1?'#1a1924':'#10101c');
            rect(x+2,1,26,1,j===0?'#585261':'#232330');
          }
          c.restore();
        }
      }
      floor();
      for(let s of [-1,1]){
        for(let j=0;j<14;j++){
          const x=320+s*rnd(230),y=151+Math.abs(x-320)/2+rnd(32);
          glow(x,y,64,'#09081449',.45);
          for(let i=0;i<4;i++){
            let a=x+rnd(26)-13,b=y+rnd(18);
            diamond(a,b,1+rnd(4),'#201d2d');rect(a,b-1,2,1,'#847365');
          }
        }
      }
      projection(()=>{wall(-1);wall(1)});roof();
      for(const s of [-1,1]){
        // Debris and a forgotten chain on the lip of the cutaway.
        for(let j=0;j<22;j++){
          let x=320+s*(68+rnd(187)),y=423-Math.abs(x-320)/2-rnd(21);
          diamond(x,y,3+rnd(4),'#1c1b27');diamond(x,y-1,2+rnd(3),'#72645e');
        }
      }
      // Stairs and an inlaid runner at every open end of a bridge.
      for(let s of [-1,1]) {
        if(Array.isArray(position)?!position.some(g=>g.s===s&&g.d>0):position!=='study' && !(position==='gallery'&&s>0) && !(position==='den'&&s<0))continue;
        // Cut the front retaining wall down to the bridge deck.
        c.save();c.translate(320+s*146,364);c.scale(s,1);
        c.globalCompositeOperation='destination-out';
        poly('#000',-45,22,45,-23,45,19,-45,64);
        c.restore();
        c.save();c.transform(s,.5,-s,.5,320+s*146,364);
        for(let i=0;i<6;i++){
          rect(-43+i*7,-43,6,86,i%2?'#555361':'#675960');
          rect(-43+i*7,-34,6,68,'#382632');
          rect(-43+i*7,-31,6,2,brass);rect(-43+i*7,29,6,2,brass);
        }
        c.restore();
        cutGate(s);
      }
      // A cool ambient pass, followed by localized pools of light. Clip it
      // to the masonry so that the abyss between rooms stays transparent.
      c.save();c.globalCompositeOperation='source-atop';
      rect(0,0,640,480,'#04081a43');
      for(const d of [-1,1]) {
        if(!doorway(d))glow(320+d*146,150,111,beam+'41');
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
        table=document.createElement('canvas');table.width=200;table.height=100;
        const stage=c;
        c=table.getContext('2d');c.translate(-220,-166);lectern();c=stage;
      }
      if(theme==='album')displayAlbum();
      if(mode==='den'){denProps();projection(quartersProps);}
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
    const lordFrames=new Map();
    function lord(t,skin='sovereign'){
      const phase=Math.floor(t*4)%16,id=skin+'-'+phase;
      if(!lordFrames.has(id)){
        // Draw at a fixed pixel pitch. Four beats of writing, a regal pause,
        // then the lord bends over the next page. Transparent edges stay crisp.
        const layer=document.createElement('canvas');layer.width=90;layer.height=68;
        const old=c;c=layer.getContext('2d');c.translate(45,0);
        const {plate:p,mantle:m,gold:g,jewel:j}=regalia[skin]||regalia.sovereign;
        const black='#0d0a15';
        function fill(k,...xy) {
          const n=xy.length;let left=100,right=-100;
          for(let i=1;i<n;i+=2){left=Math.min(left,xy[i]);right=Math.max(right,xy[i])}
          for(let y=left;y<=right;y++) {
            const xs=[];
            for(let i=0;i<n;i+=2){
              const j=(i+2)%n,a=xy[i+1],b=xy[j+1];
              if(y>=Math.min(a,b)&&y<Math.max(a,b))xs.push(R(xy[i]+(xy[j]-xy[i])*(y-a)/(b-a)));
            }
            xs.sort((a,b)=>a-b);
            for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,k);
          }
        }
        const up=phase>=9&&phase<=13,breath=R(sin(phase*Math.PI/8));
        c.translate(0,breath);
        for(let d of [-1,1]) {
          c.save();c.scale(d,1);
          // Split mantle with narrow gold piping and rows of overlapping lames.
          const k=R(sin(phase*Math.PI/8+d)*2);
          fill(black,0,33,18,29,25,32,28,47,37+k,60,8,55,0,52);
          fill(m[1],5,34,21,31,26,45,34+k,58,8,53);
          fill(m[2],14,34,20,32,26,47,31+k,56,22,54);
          line(23,39,32+k,56,m[3]);line(34+k,58,20,54,g[2]);
          fill(p[0],0,28,14,32,11,45,15,54,0,59);
          fill(p[2],0,33,10,31,8,40,0,44);
          fill(p[1],0,45,10,40,11,53,0,54);
          for(let a=0;a<3;a++)line(2,45+a*3,9,42+a*3,p[2]);
          // Winged shoulder plates. The upper spur echoes the crown.
          fill(black,6,29,11,26,19,25,24,20,23,29,27,34,23,33,25,38,12,39,7,36);
          fill(g[2],8,29,19,26,23,23,21,29,25,32,17,31,13,35,8,34);
          fill(p[1],9,29,18,27,19,30,22,32,16,31,11,34);
          line(13,28,18,27,p[4]);line(12,29,20,31,p[3]);
          line(20,27,23,24,g[4]);line(17,30,24,32,g[3]);
          for(let i=0;i<2;i++){
            const y=31+i*4;
            fill(p[0],11,y,18,y-1,24,y+4,18,y+3,13,y+5,9,y+3);
            line(13,y,18,y-1,p[3]);line(18,y-1,23,y+3,p[2]);line(13,y+3,21,y+2,g[2]);
          }
          fill(black,11,34,16,37,19,43,17,48,11,46);
          for(let i=0;i<3;i++)line(11,38+i*2,16,36+i*2,p[2]);
          for(let i=0;i<5;i++) {
            const x=2+i*2,y=35-R(i*i*.28);
            rect(x,y,2,2,g[1]);rect(x,y,1,1,g[3]);
          }
          c.restore();
        }
        fill(p[0],-12,44,0,38,12,44,8,52,-8,52);
        for(let d of [-1,1]){
          line(1*d,39,10*d,43,p[3]);
          line(1*d,40,9*d,44,p[2]);
          line(1*d,41,9*d,45,p[1]);
          line(1*d,42,8*d,46,g[2]);
          line(1*d,44,7*d,47,p[2]);
        }
        // Garnet throat clasp and gorget.
        fill(black,-8,24,8,24,10,31,0,37,-10,31);
        for(let d of [-1,1]){
          line(1*d,32,8*d,28,g[2]);line(1*d,33,8*d,29,g[1]);
          line(0,30,7*d,27,p[2]);line(0,37,7*d,40,g[2]);
        }
        diamond(0,36,4,g[3],5);diamond(0,36,3,g[0],4);diamond(0,36,2,j[1],3);rect(-1,34,2,2,j[3]);
        c.save();c.translate(up?-1:0,up?-2:0);
        // Long, tapering fluted helm. Each horn has its own wrapped ferrule.
        fill(black,-9,16,-7,11,0,7,7,11,9,18,7,25,0,31,-7,25);
        fill(p[1],-8,16,0,9,7,15,6,24,0,29,-6,24);
        for(let d of [-1,1]){
          c.save();c.scale(d,1);
          fill(black,6,15,14,12,19,5,21,3,20,12,15,19,7,23);
          fill(g[1],7,16,15,13,20,5,18,13,15,17,8,21);
          fill(g[3],10,16,15,13,19,8,17,13,14,15,10,17);
          line(17,11,20,5,g[4]);
          line(9,15,11,20,g[2]);line(11,14,13,18,g[0]);line(14,13,16,16,g[1]);
          line(16,11,18,13,g[0]);line(17,10,19,7,g[3]);
          fill(p[0],0,11,6,7,5,12,11,10,8,18,8,24,5,27,6,20,1,20);
          fill(g[2],1,13,6,8,4,14,10,11,7,17,8,21,5,19,1,18);
          fill(d<0?p[3]:p[2],1,13,5,11,4,15,8,13,6,17,1,17);
          fill(black,0,18,7,16,5,22,1,23);
          line(2,17,8,14,g[3]);
          if(phase!==8){
            line(2,20,6,18,j[1],2);line(2,20,5,19,j[2]);rect(4,19,1,1,j[3]);
          }
          line(8,19,6,25,g[2]);rect(7,22,1,2,g[4]);
          for(let i=1;i<=2;i++)rect(i*2,23-i,1,5,black);
          c.restore();
        }
        fill(black,0,0,4,15,0,21,-4,15);
        fill(g[2],0,2,3,14,0,18,-3,14);
        line(-2,14,0,3,g[4]);line(0,4,2,14,g[1]);
        diamond(0,13,2,j[0],4);rect(0,11,1,4,j[1]);rect(-1,12,1,2,j[3]);
        line(0,19,0,29,p[3]);rect(-1,21,1,6,p[2]);rect(-1,22,1,3,p[4]);
        // A single, completely unnecessary monocle and its chain.
        for(let j=0;j<20;j++)rect(-4+cos(j*.314)*3,20+sin(j*.314)*3,1,1,g[j>10?3:2]);
        rect(-6,18,1,2,g[4]);
        for(let i=0;i<5;i++)rect(-8-R(sin(i)*2),21+i*2,1,1,g[2]);
        c.restore();
        // Same pixels, materials and breathing pose as the pauldrons. Two
        // writing beats per body frame, in front of the desk and open book.
        function gauntlets(step){
          const front=document.createElement('canvas');
          front.width=60;front.height=36;
          c=front.getContext('2d');c.translate(30,-23);
          const shadow='#30162679';
          const beat=phase*2+step;
          // The pen stops on the last letter, lifts, then returns to the
          // margin. The wrist follows its grip instead of sliding on the page.
          const lift=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,5,6,6,6,6,6,5,4,3,1,0,0,0][beat];
          const x=[3,4,5,6,7,8,7,6,4,5,6,7,8,9,10,9,10,10,9,8,7,6,6,6,6,6,5,4,3,2,2,3][beat];
          const y=54-R(x*.29)-(beat%2)-lift;
          // A fluted couter at the elbow, a fan of overlapping steel plates
          // down to the cuff. The arm is foreshortened as the pen moves out.
          function sleeve(ex,ey,wx,wy){
            const dx=wx-ex,dy=wy-ey;
            const mag=Math.hypot(dx,dy),nx=-dy/mag,ny=dx/mag;
            const xy=(u,r)=>[R(ex+dx*u+nx*r),R(ey+dy*u+ny*r)];
            const band=(k,a,b,r,s)=>fill(k,...xy(a,r),...xy(a,-r),...xy(b,-s),...xy(b,s));
            const rim=(k,a,r)=>line(...xy(a,r),...xy(a,-r),k);
            const d=ex<0?-1:1;
            fill(black,13*d,37+breath,20*d,37+breath,ex+4*d,ey+2,ex,ey+5,ex-5*d,ey+2);
            fill(p[1],14*d,39+breath,19*d,38+breath,ex+3*d,ey+1,ex,ey+3,ex-3*d,ey);
            line(15*d,39+breath,ex+2*d,ey-2,p[3]);
            band(black,-.16,1.22,5,3);
            band(p[1],-.1,1,4,2);
            band(p[2],0,.95,3,1);
            line(...xy(-.16,-2),...xy(.85,-1),p[3]);
            rim(black,.36,3);rim(p[3],.24,2);
            rim(g[0],.57,3);rim(g[2],.64,3);
            rim(black,.97,3);rim(g[3],.77,3);
            rect(...xy(.77,-2),1,1,g[4]);
            // Angular elbow cap, with the same gilded tip as the shoulder.
            fill(black,ex-4,ey,ex-1,ey-4,ex+4,ey-1,ex+4,ey+2,ex,ey+3,ex-4,ey+2);
            fill(p[2],ex-3,ey,ex-1,ey-3,ex+3,ey-1,ex+3,ey+1,ex,ey+2,ex-3,ey+1);
            line(ex-3,ey,ex-1,ey-2,p[4]);line(ex,ey-2,ex+2,ey-1,p[3]);
            line(ex-3,ey+1,ex+2,ey+1,g[2]);rect(ex+d*2,ey,1,1,g[4]);
          }
          // The free hand stays planted, fanning its fingers over the page.
          fill(shadow,-21,50,-14,48,-7,51,-8,55,-16,55,-20,53);
          fill(shadow,x+1,52,x+9,49,x+15,49,x+13,52,x+4,55);
          sleeve(-18,42+breath,-15,49);
          fill(black,-19,49,-15,47,-11,48,-8,51,-11,52,-12,55,-18,54);
          fill(p[2],-18,49,-14,48,-11,50,-14,52,-17,51);
          line(-17,49,-13,49,p[3]);
          line(-13,48,-10,50,g[2]);rect(-10,50,1,1,g[4]);
          for(let i=0;i<4;i++){
            const a=-18+i*2,b=50+(i===0?0:1),h=i===0||i===3?3:4;
            rect(a-1,b,2,h,black);rect(a,b,1,h-1,p[2]);
            rect(a,b,1,1,i<2?g[3]:p[4]);rect(a,b+h-2,1,1,p[3]);rect(a+(i>0?1:0),b+h-1,1,1,p[2]);
          }
          rect(-16,48,2,1,g[2]);rect(-15,48,1,1,j[2]);
          sleeve(20,42+breath,x+7,y-5);
          c.save();c.translate(x,y);
          // Curled steel fingers behind a real grip. A gold thumb guard and
          // index finger pass in front of the shaft.
          fill(black,0,-6,3,-8,7,-8,8,-4,6,-1,2,-1,1,-3);
          fill(p[2],2,-6,5,-7,7,-5,6,-3,3,-3);

          // Barbs and spine share the nib's origin, including the pause.
          const end=lift>3?9:13;
          fill(black,4,-7,4,-13,end-6,-17,end+1,-21,end-1,-14,8,-8);
          fill('#91656b',5,-8,5,-13,end-5,-17,end,-20,end-2,-14,8,-9);
          fill('#ecd7ae',5,-9,5,-13,end-5,-16,end,-20,end-3,-14);
          line(end-4,-15,end-1,-17,p[0]);rect(5,-12,2,1,m[1]);
          line(0,0,6,-10,black,2);line(1,-2,6,-10,g[3]);line(6,-10,end,-20,'#fff4d8');
          rect(5,-9,2,1,g[2]);rect(5,-9,1,1,g[4]);
          line(1,-5,3,-7,black,2);line(2,-6,4,-6,p[3],2);
          rect(1,-5,2,2,p[1]);rect(1,-5,2,1,p[4]);
          line(3,-4,5,-6,p[0],2);line(3,-4,5,-6,g[2]);rect(4,-5,1,1,g[4]);
          line(6,-7,8,-4,g[3]);rect(7,-6,1,1,g[4]);
          for(let i=0;i<3;i++){
            const a=4+i,b=-2-i;
            rect(a,b-1,3,2,p[0]);rect(a,b-1,2,1,i===2?g[3]:p[3]);
            rect(a,b-1,1,1,p[4]);
          }
          rect(2,-4,1,1,g[3]);rect(2,-3,1,1,g[2]);
          c.restore();
          return front;
        }
        const hands=[gauntlets(0),gauntlets(1)];
        c=old;lordFrames.set(id,{body:layer,hands});
      }
      const frame=lordFrames.get(id);
      // A room resize resets the canvas filter, including on the way back
      // from the floor plan. Keep both halves on the same integer grid.
      c.save();c.imageSmoothingEnabled=false;
      c.drawImage(frame.body,230,99,180,136);
      if(phase!==8) {
        const up=phase>=9&&phase<=13, y=138+(up?-4:0)+2*R(sin(phase*Math.PI/8));
        c.save();c.globalCompositeOperation='lighter';
        for(const d of [-1,1])glow(320+d*8-(up?2:0),y,10,'#f1431673',.76);
        c.restore();
      }
      c.drawImage(table,220,166);
      c.drawImage(frame.hands[Math.floor(t*8)%2],260,145,120,72);
      c.restore();glow(321,181,96,'#ff8e4528');
    }
    function throne(){
      castShadow(320,218,69,76);oval(320,218,87,28,'#110e1ccd');
      for(const d of [-1,1]){
        c.save();c.translate(320,0);c.scale(d,1);
        poly(ink,-1,205,-1,63,20,89,46,99,46,204);
        poly('#423242',-1,205,-1,69,20,93,43,103,43,204);
        poly('#7a4a39',-1,201,-1,75,18,97,40,109,40,201);
        poly('#3f172c',-1,200,-1,80,17,99,38,112,38,200);
        for(let i=0;i<3;i++)for(let j=0;j<5;j++){
          const x=i*12+6+(j%2)*4,y=105+i*6+j*11;
          diamond(x,y,6,'#641f36',7);rect(x,y,2,1,'#975044');
        }
        line(0,71,20,95,gilt,2);line(20,95,45,106,brass,2);
        for(let i=0;i<3;i++){
          const x=42+i*4;
          rect(x,89+i*4,5,111,ink);rect(x,91+i*4,3,106,'#59403c');
          rect(x,91+i*4,1,106,'#b5865c');
        }
        for(const y of [106,151,179]){
          rect(40,y,16,6,'#54342e');rect(40,y,16,2,brass);rect(44,y,3,2,gilt);
        }
        diamond(47,94,10,ink,23);diamond(47,94,7,brass,19);
        diamond(47,94,5,'#3f2a35',16);diamond(47,92,3,'#9b6153',12);
        line(39,94,47,75,gilt);
        c.restore();
      }
      diamond(320,78,8,gilt,17);diamond(320,79,6,'#4d2131',14);diamond(320,79,3,'#b33a44',10);
      glow(320,82,27,'#eb484359');
    }
    function lectern(){
      for(let d of [-1,1]){
        c.save();c.translate(320,0);c.scale(d,1);
        rect(62,222,10,30,ink);rect(62,224,6,27,'#65432e');rect(62,244,10,4,brass);
        poly('#281c25',-1,222,82,206,82,230,-1,263);
        poly('#573532',0,225,79,209,79,229,0,259);
        line(0,258,80,227,brass,2);line(0,232,79,205,'#8a5336',3);
        for(let i=0;i<5;i++) {
          const a=10+i*14,b=242-i*5.4;
          diamond(a,b,6,'#311d28',8);diamond(a,b,2,brass,4);
        }
        poly('#78513a',-1,187,47,184,90,201,0,236);
        poly('#392128',0,234,90,200,90,210,0,245);
        for(let i=0;i<5;i++){
          const dx=16*i;
          line(dx,231-i*6,dx+8,236-i*6,'#ae7754');
          line(dx,234-i*6,dx+9,230-i*6,'#9e6843');
        }
        line(0,235,89,200,gilt,2);line(0,244,89,209,brass);
        c.restore();
      }
      diamond(320,244,10,ink,14);diamond(320,243,8,brass,12);diamond(320,243,5,'#64332a',8);diamond(320,243,2,gilt,5);
      for(let i=0;i<4;i++){
        const x=263+rnd(7),y=202-4*i;
        diamond(x,y,16,'#41272a',6);diamond(x,y-2,15,'#af946b',5);diamond(x,y-4,17,i%2?'#60303b':'#41424b',5);
      }
      diamond(319,209,43,'#38202c',17);
      diamond(319,207,42,'#672738',17);
      for(let s of [-1,1]){
        c.save();c.translate(320,0);c.scale(s,1);
        poly('#efe1b3',0,199,22,193,35,204,0,215);line(0,199,0,214,'#986d46',2);
        line(1,215,34,205,'#bd9869',3);for(let j=1;j<=4;j++)line(5,198+3*j,18+rnd(7),194+3*j,'#9b7956');
        c.restore();
      }
      oval(354,200,7,4,ink);rect(349,192,10,8,'#2d2534');rect(349,192,10,2,brass);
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
        rect(x-8,103,16,88,ink);rect(x-6,104,11,86,'#553c36');rect(x-5,106,4,80,'#8e5743');
        for(const y of [114,133,173,184]){
          rect(x-10,y,21,6,'#332832');rect(x-10,y,19,3,brass);rect(x-1,y,3,2,gilt);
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
      rect(246,102,148,15,ink);rect(248,103,144,8,'#7e5140');rect(249,103,142,2,gilt);
      for(let j=0;j<7;j++)rect(257+j*21,107,3,3,brass);
    }
    function bronzeBell(v){
      const k=v<.65?0:Math.exp(-1.3*(v-.65));
      glow(320,158,88,'#ffb24c5a');
      c.save();c.translate(320,111);c.rotate(k*Math.sin((v-.65)*12)*.48);
      oval(0,7,9,10,ink);oval(0,7,7,8,brass);oval(0,7,4,6,ink);
      oval(0,64,34,10,ink);
      for(const [w,y,h,col] of [[34,11,54,ink],[31,14,48,'#995332'],[26,16,44,'#c88340']]){
        poly(col,-w,y+h,-w*.72,y+h*.68,-w*.62,y+11,-w*.38,y,w*.38,y,w*.62,y+11,w*.72,y+h*.68,w,y+h);
      }
      poly('#70402c',4,15,15,23,23,50,5,51);poly('#ffe09a',-11,23,-6,20,-7,42,-15,49);
      for(const [y,w] of [[24,18],[45,22],[51,26],[57,32]]){
        oval(0,y,w,4,'#744331');rect(-w,y-2,w*2,3,'#ecb65c');
      }
      diamond(0,35,7,ink,10);diamond(0,35,4,'#de4550',7);
      oval(0,64,30,7,'#472839');oval(0,63,23,5,'#241421');
      const d=k*14*Math.sin((v-.65)*12-1.6);
      line(0,60,d,70,brass,4);oval(d,72,6,6,'#bc7235');rect(d-4,69,4,3,gilt);
      c.restore();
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
        const image=isRune?ART.runeCanvas(id,true):ART.cardCanvas(id,true);
        if(image)samples.push(image);
      }
      exhibitCard(card);exhibitCard(rune,true);
      if(samples.length<2)exhibitCard(known.cards.filter(k=>k!==card).at(-1));
      diamond(320,289,230,'#151326d5');sigil(320,295,187,'#967548');
      for(const d of [-1,1]){
        for(let j=0;j<2;j++){
          const x=320+(j+1)*90*d, y=182+(j+1)*45;
          box(x,y,45,75,'#794830','#552f2d','#311f29');
          c.save();c.transform(-d,.5,0,1,x+45*d,y-75);
          for(let l=0;l<3;l++){
            rect(4,l*23+2,37,22,'#1d1220');
            for(let k=0;k<6;k++){
              const h=12+rnd(9),a=6+5*k,b=l*23+23-h;
              rect(a,b,4,h,['#9b3c3a','#53716c','#766494','#97653e'][rnd(4)]);
              rect(a,b+3,4,1,gilt);rect(a,b+h-4,4,1,brass);
            }
            rect(0,l*23+23,45,2,brass);
          }
          c.restore();wax(x,y-78,j?21:15);
        }
      }
      box(320,315,82,28,'#774936','#483035','#38212b');
      diamond(320,286,80,brass);diamond(320,284,76,'#263145');
      for(const d of [-1,1]){
        c.save();c.transform(d,.27,0,.92,320,248);
        for(let j=8;j>=0;j--){
          poly(j===8?'#72242a':j%2?'#9b6e4b':'#d7ad6e',0,4+j,12,j,58,j-8,58,j+35,15,j+44,0,j+48);
        }
        for(let j=0;j<6;j++)line(9,8+j*6,48,1+j*6,'#936541',1);
        c.restore();
        wax(320+d*77,282,27);
      }
      line(320,250,320,294,'#521a27',3);diamond(320,300,6,'#ba5342',9);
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
          // A pair of arched gravestones capped with a rusted iron cross.
          for(const [w,h,color] of [[22,52,ink],[20,51,'#786e71'],[18,46,'#3a3b4a']]){
            oval(a,280-h,w,w,color);rect(a-w,280-h,w*2,h,color);
          }
          rect(a-3,200,7,30,'#17121a');rect(a-11,206,23,5,'#17121a');
          rect(a-2,200,2,27,'#87715d');rect(a-10,206,21,1,'#b0976b');
          skull(a,238,1.3);
          for(let j=0;j<3;j++)rect(a-12+j*2,255+j*5,25-j*4,2,'#817780');
          box(a,283,31,9,'#66616a','#393749','#1c1f2c');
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
          c.save();c.translate(a+55*d,168);c.scale(-d,1);web(0,0,131);c.restore();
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
    const quarters={
      watch:[[190,287],[452,287]],
      green:[[252,233],[388,233],[173,300],[467,300],[248,363],[392,363]],
      beast:[[320,228],[219,333],[421,333]],
      undead:[[249,230],[391,230],[173,302],[467,302],[320,367]],
      demons:[[320,221],[188,295],[452,295],[320,370]]
    };
    function bunk(x,y,d,i){
      c.save();c.translate(x,y);c.scale(d,1);
      const dead=theme==='undead';
      const timber=dead?['#6d6c76','#484357','#292438']:['#8d653c','#61402d','#3f2726'];
      const cloth=dead?'#502839':['#843344','#435669','#916230','#3e4b37','#71323c','#4f4960'][i];
      const board=(u,v,w,h,z,height,top,face,right)=>{
        const x=u-v,y=(u+v)/2-z;
        poly(face,x-h,y+h/2,x+w-h,y+(w+h)/2,x+w-h,y+(w+h)/2-height,x-h,y+h/2-height);
        poly(right,x+w,y+w/2,x+w-h,y+(w+h)/2,x+w-h,y+(w+h)/2-height,x+w,y+w/2-height);
        poly(top,x,y-height,x+w,y+w/2-height,x+w-h,y+(w+h)/2-height,x-h,y+h/2-height);
      };
      oval(1,2,38,12,'#080914b5');
      if(dead){
        board(-22,-12,44,24,1,7,...timber);
        board(-24,-14,48,28,8,2,'#84808a','#51475b','#302938');
        board(-22,-12,44,24,10,6,'#49394c','#443d4f','#272338');
        board(-20,-10,40,20,16,2,'#736475','#393246','#242331');
        board(-20,-10,40,20,18,1,'#241625','#43303c','#261e2d');
        board(-15,-8,30,16,19,1,cloth,'#331f33','#281930');
        for(const a of [-20,-13,13,20]){
          board(a,12,2,1,4,11,'#cc9857','#84614a','#54383b');
        }
        skull(-19,-29,.61);
      }else{
        for(let u of [-21,18])for(let v of [-10,8])board(u,v,4,4,0,10,...timber);
        board(-21,-10,42,20,6,6,...timber);
        board(-21,-10,41,20,12,4,'#c9ac85','#886552','#6a4e42');
        board(-18,-8,9,16,16,4,'#ead3b1','#b69474','#936b55');
        board(-8,-11,28,22,10,8,cloth,kSh(cloth,.67),kSh(cloth,.42));
        for(let u of [-7,-4,12,15])board(u,-11,1,23,9,10,'#c4a471','#93794f','#865739');
        for(let u of [-1,3,6,8])board(u,-11,2,23,10,9,kSh(cloth,1.08),kSh(cloth,.74),'#372a38');
        board(-23,-10,4,20,8,17,...timber);
        for(let u of [-23,19])for(let v of [-12,8]){
          const h=u<0?31:20;
          board(u,v,4,4,1,h,...timber);
          oval(u-v,(u+v)/2-h+1,3,2,'#c2925c');rect(u-v-1,(u+v)/2-h,2,1,gilt);
        }
      }
      c.restore();
    }
    function bedding(x,y,d,i) {
      if(theme==='undead'||theme==='green'||theme==='watch'&&i===0){
        bunk(x,y,d,i);
      }else if(theme==='demons'){
        // A heated stone bath with rolled velvet towels and a brass rail.
        oval(x,y+5,35,14,'#120f1a');oval(x,y,34,14,'#4b2737');
        for(let j=0;j<14;j++){
          const a=x+28*cos(j*.449),b=y+10*sin(j*.449);
          box(a,b,8,9,'#774335','#412537','#301c2c');
          diamond(a,b-10,6,'#997150',3);
        }
        oval(x,y-9,24,8,'#8e2924');oval(x,y-9,20,6,'#c85b31');
        glow(x,y-9,36,'#ff630d8a',.61);
        for(let j=0;j<3;j++)oval(x-13+j*8,y-11+j%2,3,1,'#fcc15f');
        for(let j=0;j<3;j++){
          const a=x-d*24,b=y-10-4*j;
          diamond(a,b,12,'#592333');diamond(a,b-2,12,j===2?'#ab5751':'#933044');
          line(a-7,b-4,a+4,b+1,gilt);
        }
      }else{
        oval(x,y+4,33,12,'#20171d');oval(x,y+1,32,12,'#5c596f');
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
        bedding(x-d*25,y+8,d,i);
        const a=x+d*45;
        if(theme==='beast'){
          prop(i===0?'eggs':i===1?'silk':'meat',a+17*d,y+8,.86);
          continue;
        }
        const high=theme==='demons';
        const copper=theme==='undead'?'#537676':high?'#934231':'#89603c';
        oval(a,y+9,26,10,'#0e0a1597');
        if(theme==='green' && (i<2||i>3)){
          if(i%2===0) {
            // A communal table shared by the two facing bunk beds.
            for(let u of [-1,1]){
              const x=320+u*27;
              rect(x-3,y-9,7,23,'#382126');rect(x-2,y-9,3,21,'#7e5439');
              rect(x-3,y+8,7,2,brass);
            }
            poly('#331d25',271,y-7,290,y-17,350,y-17,369,y-7,350,y+3,290,y+3);
            poly('#75492f',271,y-11,290,y-21,350,y-21,369,y-11,350,y-1,290,y-1);
            line(271,y-11,290,y-1,'#bb8e58');line(290,y-1,350,y-1,'#bb8e58');line(369,y-11,350,y-1,'#bb8e58');
            for(let k=-2;k<3;k++)line(312+k*10,y-20,329+k*10,y-3,'#562e25');
            wax(320,y-14,10);
          }
        }else{
          box(a,y+7,17,14,copper,'#53303a','#2e1f30');
          box(a,y-7,23,5,copper,'#704135','#391f24');
          diamond(a,y-12,20,'#b08151');diamond(a,y-12,18,copper);
          if(theme==='undead') {
            const b=a+d*12;
            rect(b-3,y-25,7,13,'#28606c');oval(b,y-23,5,5,'#4d8c86');
            rect(b-2,y-31,5,7,'#559892');rect(b-2,y-31,5,3,'#bd9568');
            rect(b-2,y-25,2,5,'#9befe0');glow(b,y-21,21,'#80efda45');
          }
        }
        // Low backless stool toward the room, below the dining animation.
        const stool=x+d*16;
        oval(stool,y+6,12,5,'#11101ccc');
        for(let s of [-1,1])line(stool+s*5,y-7,stool+s*9,y+6,'#563829',3);
        oval(stool,y-6,11,5,'#342431');oval(stool,y-8,11,5,high?'#893139':'#996843');
        line(stool-7,y-9,stool+5,y-6,'#deb073');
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
      oval(96,288,30,12,'#20171b');rect(74,251,44,33,'#513126');
      for(let i=0;i<7;i++){
        const x=75+i*6,y=281+sin(i*.5)*7;
        line(x,252,x,y,'#91603b',5);line(x,251,x,y,'#aa7444');
      }
      for(let j of [275,255]){
        for(let i=0;i<44;i++)rect(74+i,j+sin(i*.073)*8,1,4,'#383742');
        for(let i=3;i<44;i+=8)rect(74+i,j+sin(i*.073)*8,2,2,'#928887');
      }
      oval(96,251,22,9,'#bc935e');oval(96,251,18,7,'#232132');
      oval(96,253,15,5,'#464656');rect(91,250,6,1,'#98a6bb');
      for(let i=0;i<10;i++) {
        const x=551+cos(i*.628)*25,y=287+sin(i*.628)*10;
        oval(x,y,7,6,'#201d26');oval(x,y-2,6,3,'#575059');
      }
      glow(551,282,60,'#ed692c77',.6);
      oval(551,264,22,22,ink);oval(551,265,20,19,'#2c2831');
      oval(544,268,11,9,'#433844');oval(551,257,25,9,'#72503c');
      oval(551,256,22,7,'#171321');oval(551,257,17,5,'#b36a32');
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
    // These are pre-rendered from the same world fittings as the dungeon.
    // The little stone stage and its lighting belong to the case, never to the icon atlas.
    function fitting(id,w,t) {
      const i=ydCaseCells.get(id);
      if(i==null||!ydCaseModels.naturalWidth)return;
      const loot=!!LOOT_KIND[id], wall=!!WALL_3D[id];
      const lift=loot?12:wall?5:7;
      const k=R(w*(loot?.65:.82));
      const phase=t*2+ART.hash(id)%17;
      box(0,0,k,lift,'#4c4652','#292633','#191a29');
      diamond(0,-lift,k-2,loot?'#71323b':'#242536');
      for(const d of [-1,1]){
        line(0,k/2-lift,d*k,-lift,'#b68b55');
        rect(d*(k-4),-lift+2,2,2,gilt);
      }
      const col=LOOT_COLOR[id]||beam;
      glow(0,-lift-11,k*1.16,col+'54',.85);
      const side=R(w*1.96),half=R(side*.5),y=-lift-R(side*58/88);
      c.save();
      c.imageSmoothingEnabled=false;
      c.beginPath();c.moveTo(-w,1);c.lineTo(0,w/2);c.lineTo(w,1);c.lineTo(w,-w*1.55);c.lineTo(0,-w*2);c.lineTo(-w,-w*1.55);c.closePath();c.clip();
      c.drawImage(ydCaseModels,i%7*88,Math.floor(i/7)*88,88,88,-half,y,side,side);
      if(loot||id==='acid'||id==='rune'||id==='altar'){
        for(let n=0;n<3;n++){
          const a=phase*.33+n/3, u=a-Math.floor(a);
          c.globalAlpha=.9*sin(u*Math.PI);
          const x=cos(phase*.54+n*3.1)*(10+n*4),py=-lift-u*32;
          rect(x,py,2,2,col);
          if(n===0&&u>.46&&u<.6){rect(x-2,py,6,1,'#ffeac9');rect(x,py-2,1,6,'#ffeac9')}
        }
      }
      c.restore();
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
      if(doorway(-1)&&!doorway(1)){c.translate(640,0);c.scale(-1,1)}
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
    function plinth(x,y,w) {
      castShadow(x,y,w,83);
      oval(x,y+5,w*1.1,w*.44,'#080614b5');
      box(x,y,w,6,'#79593e','#4c3840','#2b2432');
      box(x,y-6,w-6,13,'#6f5344','#342c30','#211c2b');
      box(x,y-19,w,4,'#ce9e60','#5d3b2b','#774935');
      box(x,y-23,w-1,4,'#2e2e3c','#e3ba76','#96734c');
      diamond(x,y-28,w-6,'#171725');
      diamond(x,y-12+w/2,6,gilt,6);diamond(x,y-12+w/2,3,'#873431',3);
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
    function glass(id,x,y,w,t,locked=false) {
      plinth(x,y,w);
      const h=w*1.56;
      c.save();c.translate(x,y-28);
      for(let s of [-1,1]){
        line(w*s,0,w*s,-h,brass,2);line(0,-h-w*.5,w*s,-h,'#a8b5bd',2);
      }
      if(locked)sealed(-h,w-2);
      else if(mode==='archive')model(id,w,t);
      else{
        glow(0,-h*.5,w*1.2,beam+'54',1.24);
        glow(0,-h*.45,w,'#fff6d73d',1.1);
        fitting(id,w,t);
      }
      for(let s of [-1,1]){
        poly(s===1?'#81c5ff20':'#96cdea12',0,w*.5,s*w,0,s*w,-h,0,-h+w*.5);
        poly('#ddf4fa21',s*w*.94,-h+w*.12,s*w*.94,-h+w*.36,s*w*.68,w*.09,s*w*.58,w*.18);
        line(0,w*.5-h,s*w,-h,'#f0d7a4',2);
        line(s*w,0,s*w,-h,'#b3c9cf',1);
        diamond(w*s,-h,4,gilt,5);
      }
      if(!locked)line(0,w*.5-h,0,w*.5,'#d2dfe351',1);
      diamond(0,w*.5-h,3,'#e5bf7c',4);diamond(0,w*.5-h,1,'#69432f',2);
      c.restore();
    }
    function phase(id,t,i){
      const u=(t+(schedules.get(id)??3+i*6.79))%20;
      return {u,q:u<3?0:u<7?(u-3)/4:u<12?1:u<16?(16-u)/4:0};
    }
    // Reschedule at the current position. Issuing orders mid-walk changes the
    // resident's direction without teleporting them across their quarters.
    function call(id,t,i,order){
      cut=t;
      if(clock)clock.cut=cut;
      const {q}=phase(id,t,i);
      const still=reduceMotion||UI.calmTitle;
      const start=order==='eat'?(still?8:3+q*4):(still?18:16-q*4);
      schedules.set(id,start-t);
    }
    function resident(id,x,y,t,i,selected){
      const size=['ogre','demon','warlord'].includes(id)?82:['rats','bats','spider','goblin'].includes(id)?62:74;
      const {u,q}=phase(id,t,i);
      const d=x<=320?1:-1;
      const stride=q*q*(3-2*q);
      let a=x+d*(-25+stride*46);
      const raised=theme==='beast'?0:theme==='demons'?6:11;
      let b=y+R(sin(q*Math.PI)*9)-R(raised*Math.max(0,1-3*q));
      const sleeping=u<2||u>17, dining=u>7.5&&u<10.4;
      const walking=(u>3&&u<7)||(u>12&&u<16);
      const seated=(u>=7&&u<=11.7)||u>16.2||u<2.6;
      let pose=sleeping?'sleep':dining?'eat':walking?'walk':seated?'sit':'idle';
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
        const dog=id==='tracker',lunge=dog?ease((v-1)/1.42)-ease((v-3.68)/1.45):0;
        if(dog&&v>3.7)face=-d;
        a+=rise*(x+d*(12+lunge*63)-a);
        b+=rise*(y-b-4+(dog?-16*sin(lunge*Math.PI):0));
        if(!dog)b-=rise*12*Math.max(0,1-((v-(i===0?3.5:1.75))/.23)**2);
      }
      dish(x+d*45,y-(theme==='beast'?0:11),u);
      oval(a,b+2,size*.32,7,'#100d17aa');
      if(selected)glow(a,b-28,60,'#ffbb6850');
      actor(id,a,b,size,face,t,pose,12+i);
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
      const scale=canvas.width/640;
      c.setTransform(scale,0,0,scale,0,0);
      c.clearRect(0,0,640,480);c.drawImage(ground,0,0);
      if(t>cut+9){cut=Infinity;if(clock)clock.cut=cut}
      for(const [x,y] of lights)fire(x,y,t,1);
      const v=mode==='den' && t<=cut?vignette(t):-1;
      if(mode==='den')habitatLight(t);
      if(theme==='watch')bronzeBell(v);
      const hits=[];
      function target(id,x,y,r) {hits.push({id,x,y,r})}
      if(mode==='site')buildingSite(t);
      else if(mode==='club')commonRoom(theme,t,owned);
      else if(theme==='album'){
        floatingCards(t);target('album',320,243,102);
      }else if(mode==='study'){
        lord(t);
        glass('spikes',165,293,39,t);target('gallery',165,247,57);
        let a=460+13*sin(t*.88);
        oval(a,296,25,8,'#17121fba');
        actor('goblin',a,294,74,cos(t*.88)>0?1:-1,t,Math.abs(cos(t*.88))>.5?'walk':'idle',1);target('den',a,254,59);
        plinth(245,362,34);c.save();c.translate(245,334);fitting('loot',32,t);c.restore();target('vault',245,320,48);
        plinth(395,362,34);ydExhibit(c,'plan',395,326,59,t);target('archive',395,321,48);
        target('desk',320,178,68);
        if(visitor>t){
          const b=320+R(sin(30*t)*3);
          diamond(b,51,13,ink,18);diamond(b,51,11,'#84293c',16);
          rect(b-2,40,5,13,gilt);rect(b-2,56,5,4,gilt);
        }
      } else {
        const points=[[],[[320,310]],[[238,302],[402,302]],
          [[320,228],[219,333],[421,333]],
          [[320,221],[188,295],[452,295],[320,370]],
          [[249,226],[391,226],[173,305],[467,305],[320,367]],
          [[248,222],[392,222],[153,294],[487,294],[248,353],[392,353]]];
        const positions=mode==='den'&&quarters[theme]?.length===items.length?quarters[theme]:points[items.length];
        if(!items.length){
          // An empty collection gets a surveyor's table and folded plans.
          plinth(320,320,68);ydExhibit(c,'plan',320,276,111,t);wax(280,294,19);wax(290,290,11);
          candles.splice(-2);
          fire(280,272,t,.46);fire(290,276,t,.46);
        }
        const troupe=[];
        for(const [i,id] of items.entries()){
          let [x,y]=positions[i];
          const locked=owned && !owned.has(id);
          if(mode==='den'){
            const [a,b]=locked?vacant(x,y,id===selected):resident(id,x,y,t,i,id===selected);
            if(!locked)troupe.push([a,b]);
            target(id,a,b,locked?42:49);
          }else{
            if(selected===id){
              glow(x,y,84,'#ffce845a',.57);diamond(x,y+2,61,'#ebc376');diamond(x,y+2,58,'#443233');
            }
            const w=items.length===6?42:46;
            glass(id,x,y,w,t,locked);
            target(id,x,y-43,54);
          }
        }
        if(mode==='den')officeGag(v,troupe);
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
    return {background,paint,call,play};
  }

  // Every door connects two permanent rooms. Each extension moves along
  // just one axis of the dungeon grid. Bend the outer wings to fit a phone.
  function ydOfficePlan(shape) {
    const tile=29.2,span=18;
    const layout={study:[600,300]},paths=[],doors={study:[]};
    function link(from,id,s,d,trim){
      const [left,top]=layout[from];
        const project=(u,v)=>[left+320+s*tile*(u-v),top+291+d*tile*(u+v)/2];
        const [x,y]=project(span,0);
        layout[id]=[x-320,y-291];
        const length=span-10;
        function at(step){return [...project(step+5,0),s]}
        function contains(x,y){
          const a=s*(x-left-320)/(2*tile),b=d*(y-top-291)/tile;
          return a+b>=4 && a+b<=span-4 && Math.abs(a-b)<=1.5;
        }
        paths.push({from,id,s,d,trim,project,segments:[{u:5,v:0,du:1,dv:0,n:length}],at,length,contains});
        doors[from].push({s,d,id});
        doors[id]=[{s:-s,d:-d,id:from}];
    }
    for(const [wing,sx,sy,trim] of [
      ['gallery',-1,-1,'#674359'],['den',1,-1,'#40564a'],
      ['vault',-1,1,'#714135'],['archive',1,1,'#334d65']
    ]) {
      let from='study';
      for(const [index] of ydOfficeHalls(wing).entries()){
        const id=index?wing+'-'+index:wing;
        const inward=index>1&&index%2===0;
        const s=inward&&shape!==2?-sx:sx, d=inward&&shape===2?-sy:sy;
        link(from,id,s,d,trim);
        from=id;
      }
    }
    // Branch into the unoccupied bays on either side of the main cross.
    // Swap projected grid axes on rotation, keeping all door pairs intact.
    for(const [from,id,s,d] of [
      ['gallery','club',1,-1],['club','club-1',-1,-1],['club','club-2',1,-1],
      ['archive','club-4',-1,1],['club-4','club-3',-1,1]
    ])link(from,id,shape===2?s:d,shape===2?d:s,'#59422b');
    const width=660+(shape===2?10:6)*span*tile,height=534+(shape===2?6:10)*span*tile/2;
    return {shape,layout,paths,width,height,doors};
  }
  // A single, reusable static bridge layer and one 256x192 view per hall.
  // Never retain an active office's event handlers after leaving the map.
  let ydOfficeStonework=null;
  const ydOfficeStart=performance.now()/1000;
  // The cheap schedule outlives canvases, room visits and changes of layout.
  // Never keep a timer per room. Every pose is a function of elapsed time.
  const ydResidentClocks=[new Map(),new Map()];
  function ydResidentClock(hall,page){
    const clocks=ydResidentClocks[+!!window.YD.demo];
    if(!clocks.has(hall.theme))clocks.set(hall.theme,{schedules:new Map(),cue:4.2+page*4.9,cut:Infinity});
    return clocks.get(hall.theme);
  }
  function ydOfficeBridges(world,plan) {
    world.replaceChildren();
    if(ydOfficeStonework?.shape===plan.shape){
      world.append(ydOfficeStonework.canvas);return;
    }
    const canvas=el('canvas','of-bridges');
    ydOfficeStonework={shape:plan.shape,canvas};
    const left=Math.floor(920-plan.width/2),top=Math.floor(540-plan.height/2);
    // Keep the bridge layer below 4 MP even for the widest layout.
    const width=Math.ceil(plan.width)+2,height=Math.ceil(plan.height)+24;
    const scale=Math.min(1,3700/width,Math.sqrt(2.1e6/(width*height)));
    canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    canvas.style.left=left+'px';canvas.style.top=top+'px';
    const c=canvas.getContext('2d');c.scale(canvas.width/width,canvas.height/height);c.translate(-left,-top);world.append(canvas);
    const row=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
    function fade(x,y,w,k){
      const g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');
      row(x-w,y-w,w*2,w*2,g);
    }
    const ink='#090b13',rim='#736c6c',stone=['#494751','#373640','#272732','#171621'];
    for(const [x,y] of Object.values(plan.layout)){
      fade(x+320,y+272,365,'#2c304578');
      for(const s of [-1,1]){
        c.save();c.transform(s,-.5,0,1,x+320,y+454);
        for(let i=0;i<20;i++) {
          const h=14+Math.round(13+9*Math.sin(i*84));
          row(i*14,0,15,h,'#10121d');row(i*14+2,0,3,h,'#171725');
        }
        c.restore();
      }
    }

    for(const [i,path] of plan.paths.entries()){
      const {id,s,d,trim,segments,at,length,project}=path;
      const cells=new Map(),key=(u,v)=>u+','+v;
      // The three-wide footprint is the union of axis-aligned squares.
      // Shared edges disappear at the turns and never get a fake wall.
      for(const {u,v,du,dv,n} of segments)for(let q=0;q<=n;q++){
        for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
          const x=u+q*du+a,y=v+q*dv+b,k=key(x,y);
          if(x<5||x>5+length)continue;
          if(!cells.has(k)||(!a&&!b))cells.set(k,{u:x,v:y,runner:!a&&!b});
        }
      }
      const tiles=[...cells.values()].sort((a,b)=>d*(a.u+a.v-b.u-b.v));
      const borders=[];
      for(const {u,v,runner} of tiles){
        const [x,y]=project(u,v);
        c.save();c.transform(s,d*.5,-s,d*.5,x,y);
        row(-15,-15,30,30,ink);
        row(-14.1,-14.1,28,28,runner?trim:['#393943','#44424c','#3d3b46'][Math.abs(3*u+v)%3]);
        row(-14,-14,28,1.3,runner?'#977357':'#716b70');
        row(-14,-14,1.2,27,'#c6aec826');
        row(-13,12,26,2,'#17131d88');
        if(runner) {
          for(const j of [-10,10])for(const k of [-10,10])row(j-1,k-1,2.4,2.4,'#e1ba7a');
          c.save();c.rotate(Math.PI/4);row(-5,-5,10,10,'#b7976855');row(-3,-3,6,6,trim);c.restore();
        } else {
          for(let a=0;a<8;a++)row((a*33+u*5)%24-12,Math.abs(a*17+v)%24-12,3,1,a%2?'#a698972e':'#07080f40');
        }
        c.restore();
        for(const [du,dv] of [[1,0],[0,1],[-1,0],[0,-1]]) {
          if(cells.has(key(u+du,v+dv)))continue;
          if(du&&(u===5&&du<0||u===5+length&&du>0))continue;
          const [a,b]=project(u+du*.5,v+dv*.5);
          const axis=du?-s:s;
          borders.push({a,b,axis,front:(du+dv)*d>0,post:(u+v)%3===0});
        }
      }
      for(const {a,b,axis,front} of borders.sort((u,v)=>u.b-v.b)){
        c.save();c.transform(axis,d*.5,0,1,a,b);
        if(front) {
          row(-15,0,30,50,ink);
          for(let j=0;j<4;j++){
            row(-14,j*12,28,11,stone[j]);row(-14,j*12,28,1,j===0?rim:'#474250');
            row(j%2?-6:7,j*12,1.5,11,'#14111d');
          }
        }
        // Low parapet with a brass lip and inset merlons.
        row(-15,-10,30,10,'#161420');row(-14,-9,28,7,'#413e4d');
        row(-15,-12,30,3,rim);row(-14,-12,27,1,'#ab9b88');
        row(-6,-18,12,6,ink);row(-5,-18,10,5,'#58535c');row(-5,-18,10,1,'#908172');
        c.restore();
      }
      for(const {a,b,post} of borders)if(post){
        row(a-7,b-33,14,30,ink);row(a-6,b-31,7,26,'#575463');row(a+1,b-31,5,26,'#292632');
        row(a-5,b-30,2,24,'#71666a');
        for(const j of [9,30]){row(a-8,b-j,16,4,'#60483e');row(a-8,b-j,16,1,'#bf965f')}
        row(a-8,b-35,16,3,'#827675');
        fade(a,b-40,47,'#eb8e4846');
        row(a-5,b-46,10,11,'#7f4334');row(a-3,b-50,6,14,'#de9151');row(a-1,b-45,3,8,'#fff2bf');
        row(a-6,b-49,12,2,'#33252c');
      }
    }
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
  function ydContracts(card){
    if(typeof ydObserve==='function')ydObserve('quest',{board:'daily'});
    const frame=ydPane(card,'contracts',L('Zlecenia','Contracts'));
    const panel=el('div','of-panel'),{money}=ydOfficeIcons();
    frame.classList.add('of-frame','of-contracts');
    frame.append(panel);
    let store;
    function refresh(){store=ydStore();panel.replaceChildren();contracts()}
    function title(parent,name,extra) {
      const row=el('div','of-row of-heading');
      row.append(el('div','',name),el('span','',extra));parent.append(row);
    }
    let cycle='daily',clock=null,busy=false,section='',filter='';
    function updateClock(){
      if(!clock?.isConnected || cycle==='quests')return;
      const end=store[cycle].resetAt,remaining=Math.max(0,Math.ceil((end-Date.now())/1000));
      const pad=n=>String(Math.floor(n)).padStart(2,'0');
      const days=Math.floor(remaining/86400);
      clock.textContent=(days?days+L(' d ','d '):'')+
        pad(remaining/3600%24)+':'+pad(remaining/60%60)+':'+pad(remaining%60);
    }
    // Keep write operations behind provider readiness and an explicit choice.
    // An ordinary reset is local, automatic and always free.
    function reroll(line,q,interval){
      if(!interval||q.done||q.rerolled||typeof ydRefreshOptions!=='function')return;
      const options=ydRefreshOptions();
      if(!options.ad&&!options.rubies)return;
      const box=el('div','of-actions');line.append(box);
      const again=ydButton(box,'',L('Zmień zlecenie','Swap contract'),()=>{
        again.hidden=true;
        const row=el('div','of-care');
        box.append(el('div','of-note',L('Zamiana zeruje postęp tego zlecenia.','Swapping clears this contract’s progress.')),row);
        const doSwap=async method=>{
          if(busy)return;
          busy=true;
          for(const b of row.children)b.disabled=true;
          let result;
          try{result=await ydReroll(method,interval.period,q.id)}
          catch(_){result={ok:false,reason:L('Nie udało się zmienić zlecenia.','Could not swap contract.')}}
          finally{busy=false}
          if(!frame.isConnected)return;
          refresh();
          if(!result.ok)panel.prepend(el('div','of-warning',result.reason));
        };
        if(options.ad)ydButton(row,'of-ad-'+q.id,L('Obejrzyj reklamę','Watch ad'),()=>doSwap('ad'));
        if(options.rubies){
          const b=ydButton(row,'of-rubies-'+q.id,'',()=>doSwap('rubies'));b.append(money(options.cost,true));
          b.disabled=store.premium<options.cost;
        }
        ydButton(row,'',L('Anuluj','Cancel'),()=>{again.hidden=false;box.replaceChildren(again)});
        box.scrollIntoView({block:'nearest'});
      });
    }
    function contracts(){
      const n=store.projects.filter(o=>o.owned).length;
      const all=store.quests;
      if(cycle!=='quests')title(panel,L('Zlecenia','Contracts'),L('Zbiory ','Collection ')+n+'/'+store.total);
      if(store.daily&&store.weekly){
        const tabs=el('div','of-periods');
        for(const [id,name] of [['daily',L('Dzienne','Daily')],['weekly',L('Tygodniowe','Weekly')],['quests',L('Kariera','Career')]]){
          const b=ydButton(tabs,'of-'+id,name,()=>{
            if(cycle!==id&&typeof ydObserve==='function')ydObserve('quest',{board:id});
            cycle=id;refresh();
          });
          b.setAttribute('aria-pressed',String(cycle===id));
        }
        panel.append(tabs);
      }else cycle='quests';
      const interval=cycle==='quests'?null:store[cycle];
      const list=el('div','of-scroll');
      if(interval){
        const strip=el('div','of-row of-renewal');
        clock=el('strong');strip.append(el('span','',L('Nowe zlecenia za','New contracts in')),clock);panel.append(strip);
        updateClock();
      }
      if(cycle==='weekly'&&typeof ydWeeklyBonus==='function')ydWeeklyBonus(list,store);
      let rows=interval?interval.quests.slice():all.slice();
      if(!interval){
        const groups=ydCareerGroups(),bar=el('div','of-career-bar');
        const by=el('select'),state=el('select');
        const select=(element,label,choices,current,apply)=>{
          element.setAttribute('aria-label',label);
          for(const [id,text] of choices){
            const opt=el('option','',text);opt.value=id;element.append(opt);
          }
          element.value=current;
          element.onchange=()=>{apply(element.value);refresh()};
          bar.append(element);
        };
        const options=Object.entries({'':L('Cała kariera','All careers'),...groups}).map(([id,title])=>{
          const sub=all.filter(q=>!id||q.group===id);
          return [id,title+'  '+sub.filter(q=>q.done).length+'/'+sub.length];
        });
        select(by,L('Kategoria','Category'),options,section,v=>section=v);
        select(state,L('Stan zlecenia','Contract status'),[
          ['',L('Wszystkie','All')],['started',L('W toku','In progress')],
          ['todo',L('Do zdobycia','Incomplete')],['done',L('Zdobyte','Completed')]],filter,v=>filter=v);
        panel.append(bar);
        rows=rows.filter(q=>(!section||q.group===section)&&(!filter||
          (filter==='done'?q.done:!q.done&&(filter!=='started'||q.progress>0))));
        if(!rows.length)list.append(el('p','of-note',L('Brak zleceń z tym filtrem.','No contracts match this filter.')));
        if(rows.length)list.append(el('div','of-career-note',L(
          'Zlecenia stałe. Po fali korony trafiają do skarbca automatycznie.',
          'Permanent goals. Crowns are paid automatically after the wave.')));
      }
      const groups=ydCareerGroups();
      rows.sort((a,b)=>a.done-b.done||(!interval&&!a.done?b.progress/b.goal-a.progress/a.goal:0));
      for(const q of rows) {
        const line=el('article','of-quest'+(q.done?' of-done':''));
        const row=el('div','of-row');
        if(!interval){
          line.dataset.career=q.id;
          const sign=el('span','of-career-icon');
          sign.append(ydPixelIcon(q.group));sign.title=groups[q.group];
          line.append(sign);
        }
        row.append(el('strong','',q.name),money(q.done?'✓':'+'+q.reward));
        const meta=el('div','of-row');meta.append(el('span','',q.desc),el('span','',q.progress+'/'+q.goal));
        const strip=el('div','of-strip'),progress=el('div');progress.style.width=q.progress/q.goal*100+'%';strip.append(progress);
        line.append(row,meta,strip);list.append(line);reroll(line,q,interval);
      }
      if(interval)list.append(el('div','of-note',L(
        'Korony trafiają do skarbca po fali. Zlecenia odnawiają się bezpłatnie.',
        'Crowns are paid after each wave. Contracts refresh automatically for free.')));
      panel.append(list);
    }
    refresh();
    const timer=setInterval(()=>{
      if(!frame.isConnected||modalKind!=='start'){clearInterval(timer);return}
      if(!busy && store.daily && (store.daily.resetAt<=Date.now() || store.weekly.resetAt<=Date.now()))refresh();
      else updateClock();
    },1000);
  }
  function ydOffice(card,restore=null){
    if(typeof ydObserve==='function')ydObserve('office');
    card.replaceChildren();card.dataset.page='office';card.scrollTop=0;
    const frame=el('section','of-frame'),bar=el('header','of-bar'),wallet=el('div','of-wallet');
    const world=el('div','of-world'),scene=el('div','of-scene'),stage=el('div','of-stage');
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
    const store=ydStore(), sv=loadSave(), items=new Map(store.projects.map(i=>[i.id,i]));
    const owned=new Set(store.projects.filter(i=>i.owned).map(i=>i.id));
    const exchange=ydButton(wallet,'yd-exchange','',()=>ydVault(card,'exchange',()=>ydOffice(card,overview?null:{room,id:chosen})));
    exchange.append(money(store.coins),money(store.premium,true),glyph('exchange','of-exchange-sign'));
    exchange.title=L('Wymiana rubinów na korony','Exchange rubies for crowns');
    exchange.setAttribute('aria-label',exchange.title+' · '+store.premium+' / '+store.coins);
    const title=el('div','of-title',L('Biuro Złodupca','Overlord’s office'));
    bar.append(title,wallet);
    const dock=el('nav','of-dock'), nav=el('div','of-nav'),extras=el('div','of-extras');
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
    launch(nav,'yd-store',L('Sklep','Store'),()=>ydVault(card,'store'),'store',true);
    launch(nav,'yd-pass',L('Przepustka','Battle pass'),()=>ydVault(card,'pass'),'pass',true);
    launch(extras,'yd-book',L('Księga','Codex'),()=>ydBook(card),'manual');
    launch(extras,'yd-settings',L('Ustawienia','Settings'),()=>openModal({type:'settings',back:'start'}),'gear');
    let plan=ydOfficePlan(2), courier=()=>{};
    const labels=el('nav','of-labels'),tools=el('footer','of-return');
    const researchButton=ydButton(scene,'yd-tech',L('Rozwój','Research'),()=>ydTech(card));
    researchButton.prepend(glyph('tech'));
    const goalProgress=el('small','of-goal');
    function showResearchBalance(){
      const p=ydReadProfile(),goal=ydResearchBudget(p);
      if(!goal){goalProgress.remove();return}
      const name=ydGoalName(goal.id);
      const progress=goal.missing?L('Brak ','Need ')+goal.missing:'✓ '+goal.cost;
      goalProgress.replaceChildren(el('span','',name),el('b','',progress));
      goalProgress.dataset.ready=String(!goal.missing);
      goalProgress.title=name+' · '+progress+' '+L('koron','crowns');
      researchButton.append(goalProgress);
    }
    showResearchBalance();
    const buildButton=ydButton(scene,'of-build',L('Rozbudowa','Build'),()=>directory('club'));
    buildButton.prepend(glyph('hammer'));
    function directory(group){
      const drawer=el('section','of-directory');
      drawer.id='of-directory';drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');
      drawer.setAttribute('aria-label',L('Rozbudowa biura','Office construction'));
      const sheet=el('div','of-ledger'),head=el('div','of-row'),tabs=el('div','of-groups'),list=el('div','of-sites');
      function close(){
        drawer.remove();
        for(const n of [bar,content,dock,tools])n.inert=false;
        if(!buildButton.hidden)buildButton.focus({preventScroll:true});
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
            exchange.firstElementChild.replaceWith(money(store.coins));
            exchange.setAttribute('aria-label',exchange.title+' · '+store.premium+' / '+store.coins);
            head.children[1].replaceWith(money(store.coins));
            showResearchBalance();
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
          if(built)b.append(el('b','of-complete',L('Odwiedź','Visit')));
          else b.append(money(hall.price));
        }
      }
      sheet.append(head,tabs,list);drawer.append(sheet);frame.append(drawer);
      for(const n of [bar,content,dock,tools])n.inert=true;
      show(group);back.focus({preventScroll:true});
    }
    const map=ydButton(tools,'of-map',L('Mapa','Map'),()=>enter(null),'of-map');
    map.prepend(glyph('archive'));
    ydButton(tools,'yd-back','‹ '+L('Wróć','Back'),()=>{
      if(chosen){chosen='';enter(room,false)}else enter(null)
    },'yd-back');
    const routes=el('div','of-routes');world.append(routes);
    labels.setAttribute('aria-label',L('Pomieszczenia','Rooms'));
    const wings={};
    for(const [id,[x,y]] of Object.entries(plan.layout)){
      const [wing,index]=id.split('-'),page=Number(index)||0;
      const canvas=el('canvas','of-interior'), halls=ydOfficeHalls(wing),hall=halls[page];
      canvas.dataset.room=id;
      canvas.setAttribute('aria-label',hall?.name||rooms[wing][1]);canvas.setAttribute('role','img');
      world.append(canvas);
      const label=ydButton(labels,'of-'+id,page?hall.name:rooms[wing][0],()=>enter(id),'of-door');
      label.prepend(glyph(wing==='study'?'play':hall?.theme==='album'?'deck':wing));
      label.setAttribute('aria-label',page?hall.name:rooms[wing][0]);
      const unbuilt=!!hall&&!store.halls.includes(hall.theme);
      if(unbuilt){
        label.prepend(glyph('lock'));
        label.setAttribute('aria-label',hall.name+' · '+ydHallPrices[hall.theme]+L(' koron',' Crowns'));
      }else if(halls.length && hall.theme!=='album'&&wing!=='club'){
        const ids=page?hall.items:halls.flatMap(h=>h.items);
        label.append(el('small','',ids.filter(k=>owned.has(k)).length+'/'+ids.length));
      }
      const clock=wing==='den'?ydResidentClock(hall,page):null;
      wings[id]={x,y,wing,page,hall,items:hall?.items||[],label,canvas,clock,unbuilt,last:-Infinity};
    }
    // Keep the architecture. Only the focused room and the near field need
    // full-size output buffers. Map views use the same scene at half scale.
    function buildRoom(id){
      const node=wings[id];
      if(!node.art){
        node.art=ydOfficeArt(node.canvas,node.clock);
        node.art.background(node.unbuilt?'site':node.wing,node.unbuilt?'site':node.hall?.theme,plan.doors[id]);
      }
      return node.art;
    }
    function renderRoom(id,t,focus='',vis=-1){
      const n=wings[id],art=buildRoom(id);
      const width=(!overview&&room===id)||(camera?.k||0)>.40?640:320;
      if(n.canvas.width!==width){n.canvas.width=width;n.canvas.height=width*3/4}
      n.selected=!!focus;n.ready=true;n.last=t;
      return art.paint(t,n.items,focus,vis,owned);
    }
    function visibleRoom(n){
      const {x,y,k}=camera;
      const left=x+k*n.x,top=y+k*n.y;
      return left<lastWidth && left+640*k>0 && top<lastHeight && top+480*k>0;
    }
    function updateRooms(t){
      const queue=[], eco=GFX.mode==='eco', detail=camera.k>.29;
      for(const id of roomIds){
        if(!overview&&room===id)continue;
        const n=wings[id];
        if(!n.ready||!visibleRoom(n))continue;
        const residents=!n.unbuilt&&(n.clock||n.wing==='club'||id==='study');
        const interval=(residents?(detail?.068:.11):detail?.16:.36)*(eco?1.5:1);
        const due=(t-n.last)/interval;
        if(due>=.95)queue.push({id,due});
      }
      // Budget the floor plan across frames. Prioritize newly visible rooms.
      queue.sort((a,b)=>b.due-a.due);
      const limit=eco?4:6;
      for(let j=0;j<Math.min(limit,queue.length);j++)renderRoom(queue[j].id,t);
    }
    let warmup=0;
    function populate(){
      cancelAnimationFrame(warmup);
      const pending=roomIds.filter(id=>!wings[id].ready&&id!==room);
      // The four entrances are usable on the very first frame. Fill in the
      // outer halls between frames instead of blocking input or the tutorial.
      for(const id of pending.splice(0,4))renderRoom(id,time());
      const next=()=>{
        if(!frame.isConnected||card.dataset.page!=='office')return;
        while(pending.length){
          const id=pending.shift();
          if(!wings[id].ready){renderRoom(id,time());break}
        }
        if(pending.length)warmup=requestAnimationFrame(next);
      };
      if(pending.length)warmup=requestAnimationFrame(next);
    }
    scene.append(world,labels,stage,caption);
    caption.setAttribute('aria-live','polite');caption.hidden=true;
    content.append(scene,panel);frame.append(bar,content,dock,tools);card.append(frame);
    let room,overview,chosen='',hits=[],visitor=-1,remark=0;
    const still=reduceMotion||UI.calmTitle;
    const time=()=>still?1:performance.now()/1000-ydOfficeStart;
    let camera=null,flight=0,lastWidth=0,lastHeight=0,scaleMin=1,scaleMax=2;
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    function setCamera(v) {
      camera=v;
      const {x,y,k}=v;
      world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';
      // A pinch or wheel zoom can reveal the entire plan without leaving
      // the map. Collapse labels at that scale to keep room taps unobstructed.
      const atlas=overview&&k<=scaleMin*1.12;
      frame.classList.toggle('of-atlas',atlas);
      if(overview) {
        for(const node of Object.values(wings)){
          const main=node.wing==='study',outer=node.page>0||node.wing==='club';
          const px=x+k*(node.x+320),py=y+k*(node.y+250);
          const sx=Math.sign(node.x-600),sy=Math.sign(node.y-300);
          // Keep the five principal actions clear of one another at minimum zoom.

          const yNudge=k>.48?k*154:main?(atlas?0:k*145):outer?0:sy*(k*145+10);
          node.label.hidden=outer?k<.34:atlas&&!main;
          node.label.style.left=(px+(outer?0:sx*Math.max(0,58-k*467)))+'px';
          node.label.style.top=(py+yNudge)+'px';
        }
      } else {
        const node=wings[room];
        stage.style.left=x+k*node.x+'px';stage.style.top=y+k*node.y+'px';
        stage.style.width=640*k+'px';stage.style.height=480*k+'px';
      }
    }
    function fly(v,animated,travel) {
      cancelAnimationFrame(flight);
      if(!camera || !animated || still){setCamera(v);return}
      const from=camera,begin=performance.now();
      function step(now) {
        if(!frame.isConnected)return;
        const u=Math.min(1,(now-begin)/(travel?640:395)),a=u*u*(3-2*u);
        const k=from.k+(v.k-from.k)*a;
        if(travel) {
          const f=room===travel.from?1-a:a;
          const [px,py]=travel.at((travel.length+10)*f-5);
          const z=k*(1-.15*Math.sin(Math.PI*a));
          const sx=(lastWidth*.5-from.x)/from.k,sy=(lastHeight*.5-from.y)/from.k;
          const [ox,oy]=travel.at(room===travel.from?travel.length+5:-5);
          const x=px+(sx-ox)*(1-a),y=py+(sy-oy)*(1-a)-41*a;
          setCamera({x:lastWidth*.5-x*z,y:lastHeight*.5-y*z,k:z});
        } else setCamera({x:from.x+(v.x-from.x)*a,y:from.y+(v.y-from.y)*a,k});
        if(u<1)flight=requestAnimationFrame(step);
      }
      flight=requestAnimationFrame(step);
    }
    function focusCamera(animated,previousRoom) {
      const w=lastWidth=scene.clientWidth,h=lastHeight=scene.clientHeight;
      if(!w||!h)return;
      const shape=frame.clientWidth>frame.clientHeight*1.25?2:0;
      if(plan.shape!==shape||!routes.childElementCount) {
        plan=ydOfficePlan(shape);
        ydOfficeBridges(routes,plan);
        if(typeof ydOfficeRoam==='function')courier=ydOfficeRoam(world,plan,owned,store.halls);

        for(const [id,node] of Object.entries(wings)) {
          [node.x,node.y]=plan.layout[id];
          node.art=null;node.ready=false;node.last=-Infinity;
          node.canvas.style.left=node.x+'px';node.canvas.style.top=node.y+'px';
        }
        populate();
      }
      const {x,y}=wings[room];
      const fit=Math.min(w/plan.width,h/(plan.height+20)),detail=Math.min(w/636,h/468);
      scaleMin=overview?fit:detail*.9;scaleMax=detail*2.35;
      const centerFit=Math.min(w/1650,h/1260);
      const k=overview?Math.max(fit,centerFit):detail;
      const cx=overview?920:x+320,cy=overview?540:y+250;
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
    function magnify(ratio,px=lastWidth/2,py=lastHeight/2,dx=0,dy=0) {
      const v=camera,k=clamp(v.k*ratio,scaleMin,scaleMax);
      const x=px+(v.x-px)*k/v.k+dx,y=py+(v.y-py)*k/v.k+dy;
      fly(bound(x,y,k),false);
    }
    const pointers=new Map();
    let drag=false;
    function midpoint() {
      const [a,b]=pointers.values();
      return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1};
    }
    scene.addEventListener('pointerdown',e=>{
      if(e.button!==0 || e.target.closest('.of-caption,#yd-tech,#of-build'))return;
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
      const b=midpoint(),r=scene.getBoundingClientRect();
      magnify(b.d/a.d,a.x-r.left,a.y-r.top,b.x-a.x,b.y-a.y);
    });
    for(const event of ['pointercancel','pointerup','lostpointercapture'])scene.addEventListener(event,e=>pointers.delete(e.pointerId));
    scene.addEventListener('wheel',e=>{
      e.preventDefault();const r=scene.getBoundingClientRect();
      magnify(Math.exp(clamp(-e.deltaY*.0025,-.4,.4)),e.clientX-r.left,e.clientY-r.top);
    },{passive:false});
    scene.addEventListener('click',e=>{
      if(e.target.closest('.of-caption,#yd-tech,#of-build'))return;
      if(drag && e.detail){e.preventDefault();e.stopPropagation();return}
      if(e.target.closest('button'))return;
      const r=scene.getBoundingClientRect();
      const x=(e.clientX-r.left-camera.x)/camera.k,y=(e.clientY-r.top-camera.y)/camera.k;
      if(!overview){
        for(const gate of plan.doors[room]){
          const a=wings[room].x+320+gate.s*146,b=wings[room].y+291+gate.d*73;
          if(Math.abs(x-a)<41 && y>=b-(gate.d<0?98:54) && y<=b+15){
            enter(gate.id);
            return;
          }
        }
      }
      for(const [id,node] of Object.entries(wings)) {
        const u=Math.abs(x-node.x-320),v=y-node.y;
        if(u<=298 && v>=14+u*.5 && v<=463-u*.5){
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
      overview=!id;room=id||'study';chosen=focus;visitor=-1;caption.hidden=true;
      if(id&&typeof ydObserve==='function')ydObserve('room',{room:wings[id].wing,page:wings[id].page});
      frame.classList.toggle('of-overview',overview);
      researchButton.hidden=buildButton.hidden=!overview;
      frame.dataset.room=id||'map';
      for(const [key,node] of Object.entries(wings))node.canvas.classList.toggle('of-dim',!overview&&key!==room);
      title.textContent=overview?L('Biuro Złodupca','Overlord’s office'):rooms[wings[room].wing][1];
      tools.hidden=map.hidden=stage.hidden=panel.hidden=overview;
      dock.hidden=labels.hidden=!overview;
      drawPanel();focusCamera(animated&&!!previous,from);setMarkers();
    }
    const roomIds=Object.keys(wings).sort((a,b)=>wings[a].page-wings[b].page);
    function paint(){
      const t=time();
      if(camera)courier(t,camera,lastWidth,lastHeight);
      if(overview){
        hits=[];
        if(!wings.study.ready)renderRoom('study',t);
      }else hits=renderRoom(room,t,chosen,visitor);
      if(camera&&!still)updateRooms(t);
      for(const h of hits) {
        const m=markers.get(h.id);if(!m||m.dataset.xy===h.x+'/'+h.y)continue;
        m.dataset.xy=h.x+'/'+h.y;
        m.style.left=(h.x/6.4)+'%';m.style.top=(h.y/4.8)+'%';
      }
      if(visitor<t&&!caption.hidden)caption.hidden=true;
    }
    const markers=new Map();
    function setMarkers(){
      stage.replaceChildren();markers.clear();paint();
      if(overview)return;
      for(const {id,s,d} of plan.doors[room]) {
        const gate=ydButton(stage,'of-gate-'+id,'',()=>enter(id),'of-gate');
        const dest=wings[id],front=d>0;
        gate.title=dest.hall?.name||rooms.study[1];
        gate.setAttribute('aria-label',L('Przejdź do','Go to')+' · '+gate.title);
        gate.style.left=(320+146*s)/6.4+'%';
        gate.style.top=(front?353:174)/4.8+'%';
        gate.style.height=front?'10%':'17%';
      }
      for(const h of hits){
        const label=h.id==='album'?L('Otwórz album','Open album'):h.id==='desk'?L('Zagadnij Złodupca','Ask the Overlord'):rooms[h.id]?.[0]||items.get(h.id)?.name;
        const b=ydButton(stage,'','',()=>{
          if(h.id==='album')showAlbum();
          else if(h.id==='desk'){
            caption.textContent=remarks[remark++%remarks.length];caption.hidden=false;visitor=time()+4;
            if(still){paint();setTimeout(()=>{caption.hidden=true},4000)}
          }else if(room==='study')enter(h.id);
          else inspect(h.id);
        },'of-spot');
        b.title=label;b.setAttribute('aria-label',label);
        b.style.width=h.r/3.2+'%';b.style.height=h.r/2.4+'%';
        b.style.left=h.x/6.4+'%';b.style.top=h.y/4.8+'%';
        b.classList.toggle('of-selected',h.id===chosen);
        markers.set(h.id,b);
      }
    }
    function inspect(id){
      if(typeof ydObserve==='function')ydObserve('exhibit',{item:id,owned:owned.has(id)});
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
        const tutor=ydButton(play,'start-tut',L('Samouczek','Tutorial'),()=>{
          enter(null,false);ydGuideOffice(card,true);
        },'yd-minor');
        tutor.prepend(glyph('lesson'));
        return;
      }
      const node=wings[room], hall=node.hall;
      pager.replaceChildren();panel.append(pager);
      const exits=plan.doors[room];
      for(const [i,dest] of exits.entries()){
        const next=wings[dest.id];
        const gate=ydButton(pager,i>1?'of-side-'+i:i?'of-next':'of-prev',next.hall?.name||L('Gabinet','Study'),()=>enter(dest.id),'of-walk');
        gate.prepend(glyph(next.hall?.theme==='album'?'deck':next.wing));
        gate.title=L('Przejdź do','Go to')+' · '+gate.textContent;
      }
      title.textContent=hall.name;
      if(node.unbuilt){
        const cost=ydHallPrices[hall.theme];
        const description=hall.desc||hall.items.map(id=>items.get(id).name).join(' · ');
        const line=el('div','of-note of-count',description);
        const info=el('div','of-roomname',node.wing==='club'?L('Potwory +0,6%','Monsters +0.6%'):L('Otwiera badania','Opens research'));
        const help=el('div','of-note of-balance');
        const actions=el('div','of-orders');
        panel.append(info,line,help,actions);
        let confirm=false;
        const build=ydButton(actions,'of-buy-hall','',()=>{
          if(!confirm){
            confirm=true;
            help.textContent=L('Po budowie pozostanie','Balance after building')+'  ♛ '+(store.coins-cost);
            build.textContent=L('Potwierdź','Confirm')+'  ·  ♛ '+cost;
            ydCrownText(help);ydCrownText(build);
            const cancel=ydButton(actions,'of-cancel-hall',L('Anuluj','Cancel'),drawPanel,'yd-minor');
            actions.prepend(cancel);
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
        panel.append(el('div','of-roomname',L('Moc potworów ','Monster power ')+ydBindingPercent(ydSocialRooms.filter(id=>store.halls.includes(id)).length*.006)),el('div','of-note of-count',hall.desc));
        ydButton(panel,'of-all-club',L('Pokoje załogi','Staff rooms'),()=>directory('club'),'yd-minor').prepend(glyph('club'));
        return;
      }
      if(hall.theme==='album'){
        const {cards,runes}=ydCardCollection();
        panel.append(el('div','of-roomname',L('Karty','Cards')+'  '+cards.length+'   ·   '+L('Runy','Runes')+'  '+Object.keys(runes).length));
        panel.append(el('div','of-count of-note',L('Tu trafiają karty i runy zdobyte we wszystkich wyprawach. Sprzedane karty zostają w albumie.','Cards and runes from all your runs appear here. Sold cards stay in the album.')));
        ydButton(panel,'of-open-album',L('Otwórz album','Open album'),showAlbum,'yd-major').prepend(glyph('deck'));
        return;
      }
      const tabs=el('nav','of-tabs');
      for(const id of hall.items){
        const item=items.get(id);
        const b=ydButton(tabs,'of-item-'+id,item.name,()=>inspect(id));
        if(!item.owned)b.prepend(glyph('lock'));
        b.setAttribute('aria-pressed',String(id===chosen));
      }
      panel.append(tabs);
      if(chosen)project(items.get(chosen));
      else {
        const n=node.items.filter(i=>owned.has(i)).length;
        if(node.wing==='den'&&n&&!still){
          const name={green:L('Bitwa o udko','Drumstick duel'),undead:L('Rzut czaszką','Skull toss'),beast:L('Polowanie na świetlika','Firefly hunt'),demons:L('Kaczka w lawie','Lava duck'),watch:L('Próba alarmu','Alarm drill')}[hall.theme];
          ydButton(panel,'of-skit',name,()=>{
            buildRoom(room).play(time());paint();
            if(typeof ydObserve==='function')ydObserve('skit',{room:'den',page:node.page});
          },'of-note of-count').prepend(glyph('skit'));
        }else if(room==='vault'){
          ydButton(panel,'of-visit-album',L('Kolekcja kart','Card collection'),()=>enter('vault-3'),'of-note of-count').prepend(glyph('deck'));
        }else panel.append(el('div','of-note of-count',L('Odkryto ','Discovered ')+n+'/'+node.items.length+' · '+L('Wybierz eksponat','Select an exhibit')));
        const p=ydReadProfile(),next=p.goal&&ydResearchRoute(p,p.goal)[0]?.project;
        const start=hall.items.includes(next)?next:hall.items.find(i=>!owned.has(i))||hall.items[0];
        ydButton(panel,'of-research',L('Drzewo rozwoju','Research tree'),()=>ydTech(card,start,()=>ydOffice(card,{room,page:node.page})),'yd-minor').prepend(glyph('tech'));
      }
    }
    function project(item) {
      const box=el('div','of-detail');
      const body=el('div','of-description');
      body.append(el('strong','',item.name),el('div','',item.desc));
      const info=el('div','of-row');info.append(ydProjectIcon(item.id),body);box.append(info);
      // The action stays in the ledger's footer while long descriptions scroll.
      const footer=el('div','of-footer');panel.append(box,footer);
      if(item.owned) {
        if(item.kind==='monster'){
          const care=el('div','of-care');
          for(const [order,label] of [['eat',L('Nakarm','Feed')],['sleep',L('Ułóż do snu','Tuck in')]]){
            ydButton(care,'of-'+order,label,()=>{
              if(typeof ydObserve==='function')ydObserve('food',{item:item.id,action:order});
              wings[room].art.call(item.id,time(),wings[room].items.indexOf(item.id),order);
              caption.textContent=order==='eat'?L('„Dziś gulasz z drużyny dnia.”','“Today’s special. Adventurer stew.”'):L('„Śpij. Bohaterowie sami się złapią.”','“Sleep tight. The traps have this covered.”');
              caption.hidden=false;visitor=time()+3;paint();
            }).prepend(glyph(order));
          }
          footer.append(care);
        }
        footer.append(el('div','of-owned',L('✓ Dostępne w każdej nowej grze','✓ Available in every new run')));
      } else {
        const b=ydButton(footer,'of-research',L('Pokaż w drzewie','Find in tree'),()=>{
          ydTech(card,item.id,()=>ydOffice(card,{room,page:wings[room].page,id:item.id}));
        },'of-buy');
        b.prepend(glyph('tech'));b.append(money(item.price));
      }
    }
    enter(restore?.room||null,false,restore?.id||'');
    function frameTick(){
      if(!frame.isConnected || modalKind!=='start'||card.dataset.page!=='office'){
        cancelAnimationFrame(warmup);cancelAnimationFrame(flight);observer.disconnect();
        if(ydOfficeStonework?.canvas.parentNode===routes)ydOfficeStonework.canvas.remove();
        return;
      }
      if(!camera){focusCamera(false);if(camera&&still)paint()}
      if(!still&&!document.hidden&&camera)paint();
      const cadence=overview?(camera?.k>.29?44:62):(['den','club'].includes(wings[room].wing)||room==='study')?42:65;
      const delay=still||document.hidden?600:cadence*(GFX.mode==='eco'?1.5:1);
      setTimeout(()=>requestAnimationFrame(frameTick),Math.max(0,delay-12));
    }
    const observer=new ResizeObserver(()=>{
      if(lastWidth!==scene.clientWidth||lastHeight!==scene.clientHeight){focusCamera(false);if(camera)paint()}
    });
    observer.observe(scene);requestAnimationFrame(frameTick);
  }
