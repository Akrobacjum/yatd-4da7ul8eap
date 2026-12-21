  // Placement is permanent. Buying a permit uncovers a case in its original
  // room, even when that branch was missing from the shop on the last visit.
  function ydExhibitionRooms(wing){
    const hall=(theme,pl,en,ids)=>({theme,name:L(pl,en),items:ids.split(' ')});
    switch(wing) {
      case 'gallery': return [
        hall('steel','Ostrza i bełty','Blades & bolts','spikes arrows pendulum bolt trapdoor'),
        hall('iron','Łapacze','Catchers','web cage gate snare mimic'),
        hall('alchemy','Laboratorium','Laboratory','fire powder oilslick tar miasma flood'),
        hall('mirrors','Sala luster','Hall of mirrors','portrait eyes mirror musicbox falsedoor'),
        hall('relics','Relikwie','Relics','coffin bones creak bell')
      ];
      case 'den': return [
        hall('green','Koszary goblinów','Goblin barracks','goblin archer shaman sapper ogre warlord'),
        hall('beast','Gniazdo bestii','Beast nest','bats spider rats'),
        hall('undead','Krypta nieumarłych','Undead crypt','skeleton zombie ghost shade lich'),
        hall('demons','Czeluść demonów','Demon pit','imp hound siren demon')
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

  // The office is a scene of its own. Only the cutaway is cached. The residents,
  // exhibits, VFX and desk clerk share the main game's clock units and artwork.
  function ydOfficeArt(canvas) {
    const ground = document.createElement('canvas');
    ground.width = canvas.width = 640;
    ground.height = canvas.height = 480;
    let c = ground.getContext('2d'), mode, seed, lights, candles, theme, trim, beam, position;
    const visible = canvas.getContext('2d'), schedules=new Map();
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
    function shelf(x,y,w,h) {
      const books=['#7b3734','#3a544f','#594258','#426379','#875634','#4b3531','#79554d'];
      rect(x-3,y-h-3,w+6,h+5,ink);rect(x,y-h,w,h,'#51312c');rect(x+3,y-h+3,w-6,h-6,'#170f19');
      for(let j=0;j<3;j++){
        let b=y-4-j*((h-6)/3|0);
        for(let i=x+4;i<x+w-7;){
          let z=12+rnd(9),a=2+rnd(4);
          rect(i,b-z,a,z,books[rnd(books.length)]);
          rect(i,b-z+3,a,1,brass);if(rnd(2))rect(i,b-3,a,1,'#c7a46d');
          rect(i,b-z,1,z,'#180f1180');i+=a+1;if(rnd(6)===0)i+=4;
        }
        rect(x,b,w,5,'#402727');rect(x,b,w,1,'#ad7555');
      }
      for(let i of [x-1,x+w-2]){
        rect(i,y-h,3,h,'#392323');rect(i,y-h,1,h,'#91543b');
        rect(i-1,y-h+2,5,3,brass);rect(i-1,y-6,5,3,brass);
      }
      rect(x-3,y-h-3,w+6,3,'#9b6343');rect(x-2,y-h-2,w+4,2,'#5a3629');
    }
    function windowArch(x){
      // Pointed Gothic frame with tracery and slit lights.
      for(let i=0;i<4;i++){
        let w=[31,29,25,21][i],head=-122+i*4;
        poly([ink,'#575766','#292b3d','#080d1a'][i],x-w,-13,x-w,-84,x-w*.83,-93,x-w*.5,head+10,x,head,x+w*.5,head+10,x+w*.83,-93,x+w,-84,x+w,-13);
      }
      const g=c.createLinearGradient(0,-101,0,-24);
      g.addColorStop(0,'#f9efd6');g.addColorStop(.24,beam);g.addColorStop(1,trim);
      for(let l of [-1,1]){
        let a=x+l*10;
        poly(g,a-7,-23,a-7,-73,a-4,-81,a,-84,a+4,-81,a+7,-73,a+7,-23);
        for(let i=0;i<3;i++)rect(a-7,i*17-68,14,2,'#1b2434');
        for(let i=0;i<22;i++) rect(a-7+rnd(13),rnd(45)-70,1,1,'#dae9f59e');
        rect(a-7,-48,1,23,'#f8f2d955');
      }
      diamond(x,-92,8,'#5892b4',15);diamond(x,-92,6,'#26324b',12);diamond(x,-92,3,'#daeaf4',9);
      rect(x-32,-20,64,5,'#555366');rect(x-34,-16,68,6,'#191a2b');rect(x-35,-21,70,2,'#838699');
      glow(x,-76,87,beam+'45',1.45);
    }
    function flag(x,tint){
      rect(x-25,-113,50,3,brass);
      for(let i=-1;i<2;i+=2)diamond(x+25*i,-112,4,gilt,4);
      poly(ink,x-21,-110,x+21,-110,x+21,-45,x,-24,x-21,-45);
      poly(tint,x-20,-110,x+20,-110,x+20,-46,x,-26,x-20,-46);
      rect(x-11,-110,7,70,'#180d1e4d');rect(x+8,-110,5,64,'#20112455');
      for(let i of [-1,1]){
        rect(x+16*i,-112,2,63,brass);line(x+16*i,-49,x,-33,brass,2);
        // Embroidered horns.
        poly(gilt,x+3*i,-79,x+12*i,-86,x+9*i,-74,x+5*i,-70);
      }
      diamond(x,-68,9,gilt,16);diamond(x,-68,6,tint,10);diamond(x,-68,2,gilt,5);
      rect(x-17,-49,34,2,brass);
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
    function habitatWall(s){
      if(theme==='undead'){
        // Carved niches and exhumed skulls in place of the guardroom bars.
        for(const x of [54,239]){
          for(let d=-1;d<=1;d++){
            const a=x+d*23;
            for(let j=0;j<3;j++){
              const b=-9-j*34;
              oval(a,b-17,11,12,'#666373');rect(a-11,b-17,22,18,'#444253');
              oval(a,b-17,9,10,'#0e111e');rect(a-9,b-17,18,16,'#0e111e');
              if(rnd(4))skull(a,b-9,.91);
              rect(a-11,b,23,2,'#837974');
            }
          }
        }
        glow(54,-42,66,'#66c8b32e');
      }else if(theme==='beast'){
        for(const x of [54,239]){
          for(let j=0;j<11;j++) {
            const a=x+j*7-35,h=10+rnd(47);
            poly('#141622',a-8,-117,a+7,-117,a,-121+h);
            poly('#353446',a-7,-117,a-2,-116,a,-121+h);
            if(j%3===0) {
              line(a,-121+h,a,-85+h,'#abb3d088');
              oval(a,-82+h,5,12,'#646378');oval(a-1,-85+h,4,9,'#9296a6');
              for(let k=0;k<4;k++)line(a-5,-89+h+k*4,a+4,-93+h+k*4,'#afb6cd');
            }
          }
          web(x-41,-116,83);
          c.save();c.translate(x+41,-116);c.scale(-1,1);web(0,0,60);c.restore();
        }
      }else if(theme==='demons'){
        for(const x of [54,239]){
          flag(x,'#70202e');
          for(let d of [-1,1]){
            const a=x+d*19;
            poly('#2a0d19',x,-50,a,-59,a+d*17,-100,a+d*20,-64,a+d*6,-43,x,-37);
            poly('#b2553c',x,-50,a,-59,a+d*17,-100,a+d*5,-55,x,-43);
            line(a,-59,a+d*17,-100,'#fdb257',2);
          }
          skull(x,-53,1.5);glow(x,-53,65,'#d72c284d');
          for(let d of [-1,1])oval(x+d*6,-53,2,2,'#ffb03d');
        }
      }else{
        // A battered weapon rack and shields, patched together from planks.
        for(let i=0;i<7;i++) {
          const a=20+i*10,h=86+rnd(12);
          rect(a,-h,9,h-7,'#412522');rect(a,-h,2,h-7,'#815033');
        }
        for(const b of [-85,-16]){rect(17,b,76,6,'#684333');rect(17,b,76,1,'#ab7547')}
        for(let j=0;j<5;j++){
          const a=30+12*j,h=88+rnd(20);
          line(a-7,-10,a+4,-h,'#a46c3c',3);diamond(a+6,-h,5,'#888a8c',13);diamond(a+5,-h-2,2,'#cfbd94',7);
        }
        oval(54,-50,23,24,'#1c191d');oval(54,-51,21,22,'#977043');oval(54,-51,18,19,'#37432c');
        oval(54,-51,10,10,'#201715');oval(54,-51,8,8,'#a8824e');oval(51,-54,3,3,gilt);
        if(s<0)flag(239,'#414e2a');else shelf(206,-2,67,86);
      }
    }
    function distillery(x){
      rect(x-36,-103,72,96,ink);rect(x-34,-101,68,92,'#573829');
      rect(x-31,-98,62,88,'#1c1521');
      for(let j=0;j<3;j++){
        const b=-12-j*29;
        rect(x-38,b,76,6,'#53332b');rect(x-38,b,76,2,'#b68a53');
        for(let i=0;i<4;i++){
          let a=x-23+i*15,h=4+rnd(6),k=['#c17650','#a9c897','#9a7cc4','#7bb7cc'][rnd(4)];
          rect(a-3,b-h-10,6,h+6,'#919597');rect(a-2,b-h-12,4,4,'#aa724c');
          oval(a,b-h,7,h,'#67617a');oval(a,b-h+1,6,h-2,k);rect(a-5,b-h-3,2,4,'#fff0c8');
          if(rnd(2))glow(a,b-h,15,k+'5b');
        }
      }
    }
    function galleryWall(x) {
      switch(theme){
        case 'alchemy': distillery(x);break;
        case 'mirrors':
          for(const [w,h,k] of [[37,49,ink],[35,47,'#775234'],[33,45,gilt],[31,43,'#382239'],[28,40,'#32314a'],[25,36,'#514866']])oval(x,-64,w,h,k);
          poly('#bfc8ee58',x-24,-59,x-17,-41,x+20,-84,x+9,-96);
          for(let d of [-1,1]){
            diamond(x,-64+d*44,6,gilt,12);
            diamond(x+d*32,-64,6,gilt,9);
          }
          glow(x,-64,38,beam+'45');
          break;
        case 'relics':
          for(let j=0;j<3;j++){
            const b=j*32-79;
            rect(x-34,b-27,68,29,ink);rect(x-31,b-24,62,23,'#232130');
            for(let d=-1;d<=1;d++)skull(x+d*19,b-11);
            rect(x-36,b,72,6,'#58434b');rect(x-36,b,72,2,'#a78160');
          }
          break;
        case 'iron':
          rect(x-35,-103,70,95,ink);rect(x-32,-100,64,88,'#191827');
          for(let j=-3;j<=3;j++){
            let a=x+j*10;
            rect(a-2,-101,5,92,'#343441');rect(a-2,-101,1,92,'#676b78');
            for(const b of [-92,-57,-22]){
              rect(a-5,b,10,5,'#4e4b54');rect(a-2,b+1,3,2,brass);
            }
          }
          for(let d of [-1,1]) {
            for(let j=0;j<13;j++){
              const a=x+d*(33-j*2.7),b=-84+j*3;
              oval(a,b,4,4,ink);oval(a,b,3,3,'#937357');oval(a,b,2,2,ink);
            }
          }
          oval(x,-46,10,11,brass);oval(x,-46,7,8,ink);rect(x-12,-46,24,20,'#724334');rect(x-11,-45,22,17,brass);
          oval(x,-40,4,4,ink);rect(x-2,-40,5,10,ink);break;
        default:
          for(let d of [-1,1]){
            line(x+25*d,-103,x-25*d,-20,'#9d6742',3);
            diamond(x+25*d,-102,4,'#858699',11);
          }
          poly(brass,x-23,-81,x,-92,x+23,-81,x+20,-54,x,-38,x-20,-54);
          poly(trim,x-20,-80,x,-88,x+20,-80,x+17,-55,x,-42,x-17,-55);
          diamond(x,-66,12,'#1b1b2c',19);diamond(x,-66,9,gilt,14);diamond(x,-66,6,beam,10);
      }
    }
    function model(id,w,t){
      // A tiny open-fronted room makes a blueprint distinct from a trap or
      // resident with the same emblem. Brass pins mark the two front corners.
      const k=w*.84;
      box(0,3,k,7,trim,'#9c7048','#644533');
      for(const d of [-1,1]){
        c.save();c.transform(d,.5,0,1,0,-4);
        rect(0,-39,k,40,ink);
        for(let j=0;j<5;j++){
          for(let i=0;i<3;i++){
            const x=1+i*12;
            rect(x,-39+j*8,Math.min(11,k-x),7,i%2?'#3c3a49':'#282c40');
            rect(x,-39+j*8,Math.min(11,k-x),1,'#655867');
          }
        }
        rect(0,-39,k,2,'#b58555');
        rect(k-4,-44,5,45,'#906f4a');rect(k-4,-44,1,45,gilt);
        diamond(k-2,-44,3,gilt,4);c.restore();
      }
      glow(0,-17,k,beam+'43',1.22);
      exhibit(id,0,-16,w*1.14,t);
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
    function wall(s) {
      c.save();c.transform(s,.5,0,1,320,145);
      rect(0,-125,292,125,'#0c0f1b');c.beginPath();c.rect(0,-124,292,124);c.clip();
      const colors=['#343443','#2a2937','#302f41','#2f313e','#363643','#272936'];
      for(let j=0;j<8;j++){
        let y=-(j+1)*16;
        for(let x=-rnd(24);x<292;){
          let w=22+rnd(24);
          rect(x,y,w-1,15,colors[rnd(6)]);
          rect(x+1,y,w-3,1,'#575461');rect(x+w-2,y+2,1,12,'#191b28');
          rect(x,y+12,w-1,3,'#14152145');
          for(let t=0;t<6;t++)rect(x+rnd(w-4),y+2+rnd(11),1+rnd(3),1,rnd(2)?'#11152144':'#aba3ac22');
          if(!rnd(5)){line(x+5,y,x+8,y+5,'#14131f88');line(x+8,y+5,x+6,y+9,'#14131f88')}
          x+=w;
        }
      }
      let g=c.createLinearGradient(0,-124,0,0);
      g.addColorStop(0,'#08071667');g.addColorStop(.45,'#13172611');g.addColorStop(1,'#07050eb5');rect(0,-124,292,124,g);
      rect(0,-10,292,10,'#191724');rect(0,-11,292,2,'#464352');
      rect(0,-124,292,6,'#1c1c2a');rect(0,-119,292,2,'#55505c');
      if(mode==='den')habitatWall(s);
      else if(mode==='archive')mapBoard(54);
      else if(mode==='vault'){
        // Massive iron vault leaves with copper bands and a wheel lock.
        rect(15,-107,77,103,ink);
        for(let i=0;i<6;i++) {
          let a=18+i*12;rect(a,-104,11,97,'#432925');rect(a,-104,1,97,'#855137');
          for(let j of [-94,-71,-45,-20]){rect(a,j,12,8,'#565363');rect(a,j,12,1,'#958684');rect(a+3,j+3,3,3,brass)}
        }
        for(let i=0;i<5;i++){
          oval(54,-53,[27,24,22,18,16][i],[28,25,23,19,17][i],[ink,gilt,'#684638',brass,'#211d26'][i]);
        }
        for(let j=0;j<8;j++)line(54,-53,54+28*sin(j*.7854),-53+28*cos(j*.7854),brass,3);
        diamond(54,-53,11,gilt,12);diamond(54,-53,8,'#59352f',10);
        rect(52,-56,4,7,ink);rect(51,-57,6,3,ink);
      }else if(mode==='gallery')galleryWall(54);
      else shelf(20,-3,65,84);
      if(doorway(s))arch(146,s);else windowArch(149);
      if(mode==='archive' || (mode==='study' && s===-1))shelf(206,-2,67,86);
      else if(mode!=='den')flag(239,trim);
      // Curved insect-like chains on the walls.
      for(let x=0;x<104;x+=4) {
        let y=-125+R(21*sin(x*Math.PI/104));
        rect(x,y,5,4,'#10101b');rect(x+1,y,2,1,'#756563');
      }
      c.restore();
      poly('#434456',320,21,320+292*s,167,320+300*s,163,320+8*s,17);
      line(320,21,320+292*s,167,'#696574');
      for(let j=0;j<292;j+=29)line(320+j*s,21+j/2,320+(j+8)*s,17+j/2,'#212331');
      for(let d of [4,100,196,289]){
        const x=320+s*d,y=145+d/2+5;
        box(x,y,11,132,'#464655','#2d2c3b','#1d1e2d');
        for(let j=0;j<7;j++){
          const b=y-5-j*18;
          box(x,b,10,17,'#4e4c59','#393743','#292939');
          if(d===100||d===196) {
            oval(x,b,9,4,'#1b1b2a');
            for(let f=-8;f<9;f++){
              const edge=Math.round(Math.sqrt(81-f*f)*.45);
              rect(x+f,b-18+edge,1,17,['#353342','#605965','#494854','#34313e','#232231'][Math.floor((f+8)/3.5)]);
              if(f%5===1)rect(x+f,b-17+edge,1,14,'#17162588');
            }
          }else line(x-8,b-2,x-8,b-15,'#706971');
        }
        for(let j of [9,115,126]){
          box(x,y-j,14,6,'#67626a','#403c4b','#2d2c3b');
          line(x-14,y-j-5,x,y-j+2,'#989099');
        }
        if(d>10){
          for(let j of [13,111]) {
            oval(x,y-j,12,5,'#2a2532');oval(x,y-j-2,12,5,'#5c5260');oval(x,y-j-3,10,4,'#403844');
          }
          diamond(x,y-120,5,brass,7);diamond(x,y-120,2,'#43313a',4);
          if(d===289)box(x,y-132,8,8,'#80747a','#464151','#282938');
        }
        if(d>10)lights.push([x,y-76]);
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
      schedules.clear();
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
      diamond(320,291,292,'#10111e');
      const colors=['#44414c','#393541','#393740','#403b46','#30313f','#414253'];
      for(let i=0;i<10;i++)for(let j=0;j<10;j++){
        let x=320+29.2*(i-j),y=145+14.6*(i+j+1);
        diamond(x,y,28.5,'#625d67');diamond(x,y+1,28.5,colors[rnd(6)]);
        for(let k=0;k<11;k++)rect(x-14+rnd(28),y-6+rnd(12),1+rnd(5),1,rnd(2)?'#ded1bb15':'#16142b33');
        if(!rnd(3)){line(x-6,y-11,x-3,y-3,'#23212b');line(x-3,y-3,x+3,y,'#2d2a37')}
      }
      if(mode==='study')rug(320,296,207,'#672736');
      else if(mode!=='den')rug(320,291,191,trim);
      for(let s of [-1,1]){
        for(let j=0;j<14;j++){
          const x=320+s*rnd(230),y=151+Math.abs(x-320)/2+rnd(32);
          glow(x,y,64,'#09081449',.45);
          for(let i=0;i<4;i++){
            let a=x+rnd(26)-13,b=y+rnd(18);
            diamond(a,b,1+rnd(4),'#201d2d');rect(a,b-1,2,1,'#847365');
          }
        }
        wall(s);
      }
      for(let s of [-1,1]){
        const x=320+s*149;
        c.save();c.globalCompositeOperation='lighter';
        if(doorway(s))c.globalAlpha=.16;
        glow(x-78*s,270,120,beam+'45',.47);
        for(let i of [-13,-7,7,12]){
          let a=x+s*i;
          const g=c.createLinearGradient(a,138,a-87*s,279);
          g.addColorStop(0,beam+'32');g.addColorStop(.79,beam+'19');g.addColorStop(1,beam+'00');
          poly(g,a,142+i*.5,a+6*s,145+i*.5,a-79*s,287+i*.5,a-92*s,281+i*.5);
        }
        c.restore();
        // Debris and a forgotten chain on the lip of the cutaway.
        for(let j=0;j<22;j++){
          let x=320+s*(68+rnd(187)),y=423-Math.abs(x-320)/2-rnd(21);
          diamond(x,y,3+rnd(4),'#1c1b27');diamond(x,y-1,2+rnd(3),'#72645e');
        }
      }
      // Stairs and an inlaid runner at every open end of a bridge.
      for(let s of [-1,1]) {
        if(position!=='study' && !(position==='gallery'&&s>0) && !(position==='den'&&s<0))continue;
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
      rect(0,0,640,480,'#05071561');
      for(const d of [-1,1]) {
        if(!doorway(d))glow(320+d*146,150,111,beam+'41');
      }
      c.restore();
      for(const [x,y] of lights) {
        poly('#171421',x-6,y+3,x+6,y+3,x+4,y+27,x,y+34,x-4,y+27);
        rect(x-1,y+8,3,18,brass);oval(x,y+6,9,4,'#191825');rect(x-8,y+4,16,2,brass);
        c.save();c.globalCompositeOperation='source-atop';
        glow(x,y+1,67,'#f3914f70',1.45);
        glow(x,y+82,76,'#ed965056',.54);c.restore();
      }
      if(mode==='study')desk();
      if(mode==='den')denProps();
      if(mode==='archive' || mode==='vault') {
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
      c=visible;c.imageSmoothingEnabled=false;
    }
    function desk() {
      // The chancellor works behind an elevated, carved mahogany counter.
      castShadow(320,218,69,76);oval(320,218,87,28,'#110e1ccd');
      for(let i of [-1,1]){
        const x=320+i*41;
        rect(x-5,95,11,101,ink);rect(x-3,99,7,92,'#65432e');rect(x-3,99,1,92,brass);
        diamond(x,97,9,ink,18);diamond(x,95,7,brass,15);diamond(x,94,4,'#e3aa70',11);diamond(x,94,2,'#633934',7);
        rect(x-7,112,15,3,brass);rect(x-6,116,13,3,'#49302a');
      }
      poly(ink,280,191,280,119,320,77,360,119,360,191);
      poly(brass,284,190,284,121,320,83,356,121,356,190);
      poly('#572139',288,190,288,122,320,89,352,122,352,190);
      for(let j=0;j<4;j++)for(let i=-2;i<3;i++){
        let x=320+i*12+6*(j%2), y=126+j*11;
        diamond(x,y,5,'#63263a',9);diamond(x,y,1,'#c7995d',2);
      }
      // Helmeted bookkeeper. A pair of reading glasses sits on the visor.
      poly(ink,281,209,279,173,302,155,338,155,361,173,359,209);
      for(let s of [-1,1]){
        c.save();c.translate(320,0);c.scale(s,1);
        poly('#882d31',15,161,39,171,45,208,20,196);
        poly('#aa4334',23,163,38,172,40,198,33,177);
        poly('#282632',8,166,19,155,34,156,43,173,24,181);
        poly('#626272',10,166,22,157,33,158,39,170,24,176);
        poly('#363546',15,168,28,158,36,165,36,171,23,176);
        line(20,176,39,169,brass,2);
        // Curling bronze horns bracket the crown.
        poly(ink,14,145,30,136,35,119,30,99,26,118,11,124);
        poly('#9f653e',15,141,28,134,33,119,30,105,28,121,12,126);
        poly('#edc989',26,131,32,118,31,111,30,120,21,131);
        line(23,123,27,132,'#59352e',2);line(28,120,32,121,'#845033');
        c.restore();
      }
      poly(ink,297,138,301,121,320,110,339,121,343,138,335,158,320,168,305,158);
      poly('#676776',300,135,304,123,320,113,336,123,340,135,320,131);
      poly('#37364c',321,115,336,123,340,135,321,131);
      poly('#383748',300,139,318,146,340,139,333,155,320,165,307,155);
      poly('#24212d',320,147,339,140,333,155,320,165);
      diamond(320,128,5,brass,18);diamond(320,126,2,gilt,14);
      line(300,134,318,139,gilt,2);line(321,139,339,134,gilt,2);
      rect(317,142,7,1,gilt);
      for(let i of [-1,1]){
        let x=320+i*10;
        oval(x,144,7,6,brass);oval(x,144,6,5,'#0e111c');
        line(x-i*3,144,x+i*4,142,'#fe6a3e',2);rect(x,143,2,2,'#ffe79d');
        line(x-4,143,x-2,141,'#fff5cd');
        for(let j=0;j<3;j++)rect(320+i*(2+j*3),152-j,1,6,'#0b0c14');
        line(320+i*20,172,320,184,brass,2);
      }
      diamond(320,184,6,gilt,8);diamond(320,184,4,'#c34540',6);
      // Bevelled lectern with an open ledger and a tower of unpaid invoices.
      for(let s of [-1,1]) {
        c.save();c.translate(320,0);c.scale(s,1);
        rect(60,214,11,36,ink);rect(62,217,7,30,'#694633');rect(61,242,10,3,brass);
        poly('#331e22',0,226,82,206,82,227,0,254);
        line(0,249,79,224,brass,2);line(2,238,75,216,'#8a5336',3);
        poly('#71462f',0,191,56,186,87,202,0,230);
        poly('#392128',0,229,87,201,87,209,0,237);
        line(0,228,86,201,gilt,2);
        for(let i=0;i<5;i++)line(5+i*14,223-i*4,10+i*14,229-i*4,'#ae7754');
        c.restore();
      }
      diamond(320,239,10,ink,14);diamond(320,237,8,brass,12);diamond(320,237,5,'#64332a',8);diamond(320,237,2,gilt,5);
      for(let i=0;i<4;i++){
        const x=263+rnd(7),y=202-4*i;
        diamond(x,y,16,'#41272a',6);diamond(x,y-2,15,'#af946b',5);diamond(x,y-4,17,i%2?'#60303b':'#41424b',5);
      }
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
    function denProps(){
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
      if(theme==='demons'){
        for(let j=-1;j<2;j++)fire(320+13*j,288,t+j*.22,.96);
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
    function bedding(x,y){
      if(theme==='undead'){
        box(x,y,37,8,'#67636d','#433d49','#28212c');
        diamond(x,y-8,31,'#15141e');diamond(x,y-8,25,'#4e2d3f');
        skull(x-20,y-12,.68);
      }else if(theme==='demons'){
        oval(x,y+3,33,12,'#20171d');oval(x,y,28,10,'#7c302d');oval(x,y,22,6,'#b55233');
        for(let j=0;j<13;j++){
          const a=x+29*cos(j*.483),b=y+10*sin(j*.483);
          diamond(a,b,7,'#211622',6);diamond(a,b-2,5,'#542735',4);
        }
      }else {
        const nest=theme==='beast';
        oval(x,y+4,33,12,'#20171d');oval(x,y+1,32,10,nest?'#5c596f':'#84623d');
        for(let j=0;j<37;j++){
          const d=x+sin(103*j)*27,e=y+sin(j*3.1)*7;
          line(d,e,d+5,e+2,j%2?(nest?'#aab0ca':'#ba8851'):'#49343d');
        }
      }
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
      rug(320,291,155,trim);
    }
    function fire(x,y,t,k) {
      const wind=sin(t*12+x)*2+sin(t*6+x);
      c.save();c.translate(x,y);c.scale(k,k);
      c.globalCompositeOperation='lighter';
      glow(0,-5,x<60||x>580?31:49,'#ff984540',1.25);
      glow(0,-2,18+2*wind,'#ff842f80',1.4);
      c.globalCompositeOperation='source-over';
      poly('#df5423',-5,3,-7,-5,-3,-9,wind,-20+wind,6,-5,4,4);
      poly('#ffb241',-3,3,-4,-4,wind,-14+wind,4,-3,3,3);
      poly('#fff7c0',-3,4,-1,-6,1,-12+wind,3,3);
      let u=(t*14+x*7)%29;
      rect(R(sin(u)*5),-9-u,1,2,'#ffbd67');
      c.restore();
    }
    function actor(id,x,y,h,s,t,pose,seed) {
      const light=.72+.06*cos(t*5)+.18*Math.min(1,Math.abs(x-320)/140);
      if(typeof ydActor==='function')ydActor(c,id,x,y,h,s,{pose,seed,t,light});
      else c.drawImage(sprite(id,0,false,false),x-h*.35,y-h,h*.7,h);
    }
    function exhibit(id,x,y,w,t){
      if(typeof ydExhibit==='function' && ydExhibit(c,id,x,y,w,t))return;
      // Tools without an independent model are shown as scrolls.
      diamond(x,y,w*.41,'#8b603c');diamond(x,y-4,w*.41,'#d7b384');
      for(let i=-2;i<3;i++)line(x-8+i*5,y+1+i*3,x+7+i*5,y-7+i*3,'#745340');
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
        exhibit(id,0,-h*.265,w*1.41,t);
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
      const {q}=phase(id,t,i);
      const start=order==='eat'?(reduceMotion?8:3+q*4):(reduceMotion?18:16-q*4);
      schedules.set(id,start-t);
    }
    function resident(id,x,y,t,i,selected){
      const size=['ogre','demon','warlord'].includes(id)?82:['rats','bats','spider','goblin'].includes(id)?62:74;
      let {u,q}=phase(id,t,i);
      let a=x-27+q*54,b=y+R(sin(q*Math.PI)*6);
      let pose=u<2||u>17?'sleep':u>7 && u<11?'eat':u>3&&u<7||u>12&&u<16?'walk':'idle';
      const face=u>12?-1:1;
      bedding(x-27,y);
      dish(x+45,y,u);
      castShadow(a,b,size*.21,size);oval(a,b+2,size*.4,7,'#100d17aa');
      if(selected)glow(a,b-28,60,'#ffbb6850');
      actor(id,a,b,size,face,t,pose,12+i);
      if(pose==='eat'){
        for(let j=0;j<3;j++){
          const v=(t*2+j*.34)%1;
          rect(a+18-v*9,b-11-v*15+j*2,2,2,j%2?'#ff8b54':'#fadeac');
        }
        // A satisfied little heart just before the bowl empties.
        if(u>9.7){
          const py=b-size-R((u-9.7)*11);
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
      c=visible;c.clearRect(0,0,640,480);c.drawImage(ground,0,0);
      for(const [x,y] of lights)fire(x,y,t,1);
      if(mode==='den')habitatLight(t);
      const hits=[];
      function target(id,x,y,r) {hits.push({id,x,y,r})}
      if(mode==='study'){
        let x=326+R(8*sin(t*3)),y=202+sin(t*17);
        line(x,y,x+19,y-32,'#1c1720',2);
        poly('#a3a1a1',x+3,y-9,x+5,y-22,x+24,y-37,x+17,y-18,x+10,y-12);
        line(x,y,x+22,y-35,'#f5dfb8');
        for(let j=0;j<4;j++)line(x+11+j*2,y-14-j*3,x+14+j*2,y-18-j*3,'#493331');
        if(t%5<.19)rect(304,142,34,4,'#1a1725');
        glow(320,181,96,'#ff8e4528');
        glass('spikes',165,293,39,t);target('gallery',165,247,57);
        let a=460+13*sin(t*.88);
        castShadow(a,296,14,74);oval(a,296,29,9,'#17121fba');
        actor('goblin',a,294,74,cos(t*.88)>0?1:-1,t,Math.abs(cos(t*.88))>.5?'walk':'idle',1);target('den',a,254,59);
        plinth(245,362,34);exhibit('loot',245,315,55,t);target('vault',245,320,48);
        plinth(395,362,34);exhibit('plan',395,326,59,t);target('archive',395,321,48);
        target('desk',320,178,68);
        if(visitor>t){
          let b=320+R(sin(30*t)*3);
          rect(b-2,67,5,13,gilt);rect(b-2,83,5,4,gilt);
        }
      } else {
        const points=[[],[[320,310]],[[238,302],[402,302]],
          [[320,228],[219,333],[421,333]],
          [[320,221],[188,295],[452,295],[320,370]],
          [[249,226],[391,226],[173,305],[467,305],[320,367]],
          [[248,222],[392,222],[153,294],[487,294],[248,353],[392,353]]];
        const positions=points[items.length];
        if(!items.length){
          // An empty collection gets a surveyor's table and folded plans.
          plinth(320,320,68);exhibit('plan',320,276,111,t);wax(280,294,19);wax(290,290,11);
          candles.splice(-2);
          fire(280,272,t,.46);fire(290,276,t,.46);
        }
        for(const [i,id] of items.entries()){
          let [x,y]=positions[i];
          if(mode==='den'&&items.length===6){
            if(i===2||i===3)x+=i===2?17:-17;
            if(i>=4)y+=8;
          }
          if(selected===id){
            glow(x,y,84,'#ffce845a',.57);diamond(x,y+2,61,'#ebc376');diamond(x,y+2,58,'#443233');
          }
          const locked=owned && !owned.has(id);
          if(mode==='den'&&!locked){
            const [a,b]=resident(id,x,y,t,i,id===selected);target(id,a,b,53);
          }else{
            const w=mode==='den'?37:items.length===6?42:46;
            glass(id,x,y,w,t,locked);
            target(id,x,y-43,54);
          }
        }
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
    return {background,paint,call};
  }

  // Room floors are ten tiles wide, centred on (920,591). Build each
  // passage in tile space, then project its corners exactly once. Portrait
  // uses longer north/south legs, never a stretched picture of the floor.
  function ydOfficePlan(shape) {
    const [reach,turn,knee]=shape===0?[23,11,15]:shape===1?[20,5,11]:[21,-4,10];
    const tile=29.2,cx=920,cy=591;
    const layout={study:[600,300]},paths=[];
    for(const [id,s,d,trim] of [
      ['gallery',-1,-1,'#674359'],['den',1,-1,'#40564a'],
      ['vault',-1,1,'#714135'],['archive',1,1,'#334d65']
    ]) {
      const project=(u,v)=>[cx+s*tile*(u-v),cy+d*tile*(u+v)/2];
      const [x,y]=project(reach,turn);
      layout[id]=[x-320,y-291];
      const route=[[5,0],[knee,0],[knee,turn],[reach-5,turn]];
      const segments=[];
      let length=0;
      for(let j=1;j<route.length;j++){
        const [u,v]=route[j-1],[a,b]=route[j],n=Math.abs(a-u)+Math.abs(b-v);
        segments.push({u,v,du:(a-u)/n,dv:(b-v)/n,start:length,n});
        length+=n;
      }
      function at(step) {
        const part=segments.find(p=>p.start+p.n>=step)||segments[2];
        const q=step-part.start;
        return [...project(part.u+part.du*q,part.v+part.dv*q),s*(part.du-part.dv)];
      }
      function contains(x,y) {
        // Inverse projection, including the vertical reach of both doors.
        const U=s*(x-cx)/(2*tile)+d*(y-cy)/tile;
        const V=-s*(x-cx)/(2*tile)+d*(y-cy)/tile;
        return segments.some(p=>{
          const u=U-p.u,v=V-p.v,along=u*p.du+v*p.dv;
          return along>=-1.5&&along<=p.n+1.5&&Math.abs(u*p.dv-v*p.du)<=1.5;
        });
      }
      paths.push({id,s,d,trim,project,segments,at,length,contains});
    }
    const width=640+(reach-turn)*tile*2,height=480+(reach+turn)*tile;
    return {shape,layout,paths,width,height};
  }
  function ydOfficeBridges(world,plan) {
    world.replaceChildren();
    const canvas=el('canvas','of-bridges');
    const left=Math.floor(920-plan.width/2),top=Math.floor(540-plan.height/2);
    canvas.width=Math.ceil(plan.width)+2;canvas.height=Math.ceil(plan.height)+24;
    canvas.style.left=left+'px';canvas.style.top=top+'px';
    const c=canvas.getContext('2d');c.translate(-left,-top);world.append(canvas);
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
    const messengers=[];
    for(const [i,path] of plan.paths.entries()){
      const {id,s,d,trim,segments,at,length,project}=path;
      const cells=new Map(),key=(u,v)=>u+','+v;
      // The three-wide footprint is the union of axis-aligned squares.
      // Shared edges disappear at the turns and never get a fake wall.
      for(const {u,v,du,dv,n} of segments)for(let q=0;q<=n;q++){
        for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
          const x=u+q*du+a,y=v+q*dv+b,k=key(x,y);
          if(x<5||x>segments[2].u+segments[2].n)continue;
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
          if(du&&(u===5&&du<0||u===segments[2].u+segments[2].n&&du>0))continue;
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
      if(id==='gallery'||id==='archive'){
        const sprite=el('canvas','of-courier');sprite.width=76;sprite.height=78;world.append(sprite);
        const g=sprite.getContext('2d');
        messengers.push(t=>{
          const p=(t*1.3+i*3.1)%(2*length);
          const dist=p>length?2*length-p:p;
          const [x,y,dir]=at(dist);
          sprite.style.opacity=String(Math.max(0,Math.min(1,dist-.1,length-dist-.1)));
          sprite.style.transform='translate('+Math.round(x-38)+'px,'+Math.round(y-68)+'px)';
          g.clearRect(0,0,76,78);g.fillStyle='#07060f99';g.beginPath();g.ellipse(38,68,16,5,0,0,7);g.fill();
          ydActor(g,'goblin',38,68,45,p>length?-dir:dir,{seed:i*17,t,pose:'haul',light:.73});
        });
      }
    }
    return t=>{if(typeof ydActor==='function')for(const move of messengers)move(t)};
  }

  function ydOfficeIcons(){
    const paths={
      tech:'M4 10h5v5H4z M15 3h6v5h-6z M15 16h6v5h-6z M9 12h3V6h3 M12 12v6h3',
      jobs:'M5 5h14v16H5z M9 3h6v4H9z M8 13l3 3 5-6',
      study:'M2 5l5 4 5-6 5 6 5-4-3 12H5z M5 20h14 M12 10l2 2-2 2-2-2z',
      gallery:'M2 19h20v3H2z M3 18L6 5l3 13m0 0 3-16 3 16m0 0 3-13 3 13',
      den:'M3 3v9l3 6 6 3 6-3 3-6V3l-5 5-4-2-4 2z M7 12l3 2m4 0 3-2m-6 5h2',
      vault:'M2 10V7l3-3h14l3 3v3z M2 10v10h20V10 M6 4v16 M18 4v16 M10 10v4h4v-4',
      archive:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15 M5 10l2 3 M7 10l-2 3',
      gem:'M2 9l5-6h10l5 6-10 12z M2 9h20 M12 21L8 9l4-6 4 6z',
      lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
      manual:'M12 5Q8 2 2 4v15q6-2 10 1 4-3 10-1V4Q16 2 12 5v15 M5 8h4 M5 12h4',
      gear:'M10 2h4l1 3 2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1 2-1z M12 8a4 4 0 1 0 .1 0',
      lesson:'M3 19c4-7 11 2 18-16Q6 1 5 16L2 22 M6 16L16 7'

    };
    function glyph(which) {
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',paths[which]);svg.append(path);return svg;
    }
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
    let cycle='daily',clock=null,busy=false;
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
      title(panel,L('Zlecenia','Contracts'),L('Zbiory ','Collection ')+n+'/'+store.total);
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
      if(!interval)list.append(el('div','of-note',L(
        'Broń lochu, by zdobywać korony. Wydaj je w drzewie rozwoju na stałe projekty.',
        'Defend your dungeon to earn Crowns. Spend them in the research tree.')));
      for(const q of [...(interval?.quests||store.quests)].sort((a,b)=>a.done-b.done)) {
        const line=el('article','of-quest'+(q.done?' of-done':''));
        const row=el('div','of-row');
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
      study:[L('Gabinet','Study'),L('Gabinet Złodupca','Overlord’s study'),[]],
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
    wallet.append(money(store.coins),money(store.premium,true));
    const title=el('div','of-title',L('Biuro Złodupca','Overlord’s office'));
    bar.append(title,wallet);
    const dock=el('nav','of-dock'), nav=el('div','of-nav'),play=el('div','of-play'),extras=el('div','of-extras');
    dock.append(nav,play,extras);
    const launch=(id,name,action,symbol)=>{
      const b=ydButton(nav,id,name,action);
      b.prepend(glyph(symbol));
    };
    launch('yd-contracts',L('Zlecenia','Contracts'),()=>ydContracts(card),'jobs');
    launch('yd-tech',L('Rozwój','Research'),()=>ydTech(card),'tech');
    if(sv){
      const ready=typeof ydRaidAvailable==='function'&&ydRaidAvailable(sv);
      const go=ydButton(play,'start-continue',L('Kontynuuj','Continue'),()=>{
        closeModal();userStarted=true;
        if(!resumeRun()){openModal({type:'start'});setHint(L('Nie udało się wczytać zapisu.', 'Could not load the save.'))}
      },'yd-major');
      go.append(el('small','',(ready?L('Najazd','Raid'):sv.stage==='summary'?L('Po fali','After wave'):L('Fala','Wave'))+' '+sv.run.wave));
    }
    ydButton(play,'yd-setup',L('Nowa gra','New game'),()=>ydSetup(card),sv?'yd-minor':'yd-major');
    ydButton(extras,'start-tut',L('Samouczek','Tutorial'),()=>ydGuideOffice(card,true));
    ydButton(extras,'yd-book',L('Księga','Codex'),()=>ydBook(card));
    ydButton(extras,'yd-settings',L('Ustawienia','Settings'),()=>openModal({type:'settings',back:'start'}));
    for(const [button,key] of [...extras.children].map((button,i)=>[button,['lesson','manual','gear'][i]]))button.prepend(glyph(key));
    let plan=ydOfficePlan(2), courier=()=>{};
    const labels=el('nav','of-labels'),tools=el('footer','of-return');
    const map=ydButton(tools,'of-map',L('Mapa','Map'),()=>enter(null),'of-map');
    map.prepend(glyph('archive'));
    ydButton(tools,'yd-back','‹ '+L('Wróć','Back'),()=>{
      if(chosen){chosen='';enter(room,false)}else enter(null)
    },'yd-back');
    const routes=el('div','of-routes');world.append(routes);
    labels.setAttribute('aria-label',L('Pomieszczenia','Rooms'));
    const wings={};
    for(const [id,[x,y]] of Object.entries(plan.layout)){
      const canvas=el('canvas','of-interior'), halls=ydExhibitionRooms(id);
      canvas.setAttribute('aria-label',rooms[id][0]);canvas.setAttribute('role','img');
      world.append(canvas);
      const label=ydButton(labels,'of-'+id,rooms[id][0],()=>enter(id),'of-door');
      label.prepend(glyph(id));
      if(halls.length){
        const ids=halls.flatMap(h=>h.items);
        label.append(el('small','',ids.filter(k=>owned.has(k)).length+'/'+ids.length));
      }
      wings[id]={x,y,art:ydOfficeArt(canvas),label,canvas,halls,page:restore?.room===id?restore.page:0};
      buildRoom(id);
    }
    function buildRoom(id){
      const node=wings[id], hall=node.halls[node.page];
      node.items=hall?.items||[];node.art.background(id,hall?.theme,id);
    }
    scene.append(world,labels,stage,caption);
    caption.setAttribute('aria-live','polite');caption.hidden=true;
    content.append(scene,panel);frame.append(bar,content,dock,tools);card.append(frame);
    let room,overview,chosen='',hits=[],visitor=-1,remark=0;
    const still=reduceMotion||UI.calmTitle;
    const start=performance.now()/1000,time=()=>still?1:performance.now()/1000-start;
    let camera=null,flight=0,lastWidth=0,lastHeight=0,scaleMin=1,scaleMax=2;
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    function setCamera(v) {
      camera=v;
      const {x,y,k}=v;
      world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';
      if(overview) {
        for(const node of Object.values(wings)){
          node.label.style.left=(x+k*(node.x+320))+'px';
          node.label.style.top=(y+k*(node.y+414))+'px';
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
          // Travel between doors along the same orthogonal route as the
          // courier, with a slight pullback at the two corners.
          const f=room==='study'?1-a:a;
          const [px,py]=travel.at((travel.length+10)*f-5);
          const z=k*(1-.18*Math.sin(Math.PI*a));
          const sx=(lastWidth*.5-from.x)/from.k,sy=(lastHeight*.5-from.y)/from.k;
          const [ox,oy]=travel.at(room==='study'?travel.length+5:-5);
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
      const shape=w/h<1.05?0:w/h<1.62?1:2;
      if(plan.shape!==shape||!routes.childElementCount) {
        plan=ydOfficePlan(shape);
        courier=ydOfficeBridges(routes,plan);
        courier(time());
        for(const [id,node] of Object.entries(wings)) {
          [node.x,node.y]=plan.layout[id];
          node.canvas.style.left=node.x+'px';node.canvas.style.top=node.y+'px';
        }
      }
      const {x,y}=wings[room];
      const fit=Math.min(w/plan.width,h/(plan.height+20)),detail=Math.min(w/636,h/468);
      scaleMin=overview?fit:detail*.9;scaleMax=detail*2.35;
      const k=overview?fit:detail;
      const cx=overview?920:x+320,cy=overview?540:y+250;
      const path=previousRoom&&room!==previousRoom&&!overview&&[room,previousRoom].includes('study')
        ? plan.paths.find(p=>p.id===room||p.id===previousRoom):null;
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
      const b=midpoint(),r=scene.getBoundingClientRect();
      magnify(b.d/a.d,a.x-r.left,a.y-r.top,b.x-a.x,b.y-a.y);
    });
    for(const event of ['pointercancel','pointerup','lostpointercapture'])scene.addEventListener(event,e=>pointers.delete(e.pointerId));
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
        // The tall back door and the cutaway gate have different silhouettes.
        for(const path of plan.paths) {
          if(room!=='study'&&room!==path.id)continue;
          const inward=room!=='study';
          const [a,b]=path.at(inward?path.length:0);
          const dy=path.d*(inward?-1:1);
          if(Math.abs(x-a)<41 && y>=b-(dy<0?98:54) && y<=b+15){
            enter(inward?'study':path.id);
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
      if(road)enter(room===road.id?'study':road.id);
    },true);
    function enter(id,animated=true,focus=''){
      const previous=room,from=overview?null:room;
      overview=!id;room=id||'study';chosen=focus;visitor=-1;caption.hidden=true;
      if(id&&typeof ydObserve==='function')ydObserve('room',{room:id,page:wings[id].page||0});
      frame.classList.toggle('of-overview',overview);
      frame.dataset.room=id||'map';
      for(const [key,node] of Object.entries(wings))node.canvas.classList.toggle('of-dim',!overview&&key!==room);
      title.textContent=overview?L('Biuro Złodupca','Overlord’s office'):rooms[room][1];
      tools.hidden=map.hidden=stage.hidden=panel.hidden=overview;
      dock.hidden=labels.hidden=!overview;
      drawPanel();setMarkers();focusCamera(animated&&!!previous,from);
    }
    // The clerk and couriers stay in motion. Stagger the small distant
    // exhibits to avoid uploading five complete textures in a single frame.
    let lastMap=-2,turn=0;
    const distant=['gallery','archive','vault'];
    const roomsToPaint=Object.entries(wings);
    let initial=true;
    function paint(force=false){
      const t=time();
      if(force||overview||t-lastMap>.38){
        courier(t);
        const slot=distant[turn++%distant.length];
        for(const [id,node] of roomsToPaint){
          if(id===room)continue;
          if(!force&&overview&&id!=='den'&&id!==slot)continue;
          if(!force&&camera){
            const x=node.x*camera.k+camera.x,y=node.y*camera.k+camera.y;
            if(x>lastWidth||y>lastHeight||x+640*camera.k<0||y+480*camera.k<0)continue;
          }
          node.art.paint(t,node.items,'',-1,owned);
        }
        lastMap=t;
      }
      hits=wings[room].art.paint(t,wings[room].items,chosen,visitor,owned);
      for(const h of hits) {
        const m=markers.get(h.id);if(!m||m.dataset.xy===h.x+'/'+h.y)continue;
        m.dataset.xy=h.x+'/'+h.y;
        m.style.left=(h.x/6.4)+'%';m.style.top=(h.y/4.8)+'%';
      }
      if(visitor<t&&!caption.hidden)caption.hidden=true;
    }
    const markers=new Map();
    function setMarkers(){
      stage.replaceChildren();markers.clear();paint(initial||still);initial=false;
      if(overview)return;
      for(const path of plan.paths) {
        if(room!=='study'&&room!==path.id)continue;
        const direction=room==='study'?1:-1,id=direction===1?path.id:'study';
        const gate=ydButton(stage,'of-gate-'+id,'',()=>enter(id),'of-gate');
        const front=path.d*direction>0;
        gate.title=rooms[id][0];gate.setAttribute('aria-label',L('Przejdź do','Go to')+' · '+gate.title);
        gate.style.left=(320+146*direction*path.s)/6.4+'%';
        gate.style.top=(front?353:174)/4.8+'%';
        gate.style.height=front?'10%':'17%';
      }
      for(const h of hits){
        const label=h.id==='desk'?L('Zagadnij Złodupca','Ask the Overlord'):rooms[h.id]?.[0]||items.get(h.id)?.name;
        const b=ydButton(stage,'','',()=>{
          if(h.id==='desk'){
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
    function thumb(id){
      const icon=el('canvas');icon.width=icon.height=84;
      const ctx=icon.getContext('2d');ctx.imageSmoothingEnabled=false;
      if(typeof ydActor==='function' && MONSTERS[id])ydActor(ctx,id,42,76,62,1,{pose:'idle',seed:122,t:.3,light:.87});
      else if(typeof ydExhibit==='function')ydExhibit(ctx,id,42,42,82,0);
      return icon;
    }
    function drawPanel(){
      panel.replaceChildren();
      if(overview)return;
      if(room==='study'){
        panel.append(el('div','of-roomname',L('Na biurku','On your desk')));
        ydButton(panel,'of-jobs',L('Zlecenia','Contracts'),()=>ydContracts(card),'yd-minor');
        ydButton(panel,'of-research',L('Drzewo rozwoju','Research tree'),()=>ydTech(card,null,()=>ydOffice(card,{room,page:0})),'yd-minor');
        ydButton(panel,'of-ledger',L('Księga lochu','Dungeon codex'),()=>ydBook(card),'yd-minor');
        return;
      }
      const node=wings[room], hall=node.halls[node.page];
      pager.replaceChildren();panel.append(pager);
      const turn=n=>{
        node.page=(node.page+node.halls.length+n)%node.halls.length;
        buildRoom(room);enter(room,false);
      };
      ydButton(pager,'of-prev','‹',()=>turn(-1)).setAttribute('aria-label',L('Poprzednia sala','Previous room'));
      const name=el('div','of-hall',hall.name);
      name.append(el('small','',(node.page+1)+' / '+node.halls.length));pager.append(name);
      ydButton(pager,'of-next','›',()=>turn(1)).setAttribute('aria-label',L('Następna sala','Next room'));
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
        panel.append(el('div','of-note of-count',L('Odkryto ','Discovered ')+n+'/'+node.items.length+' · '+L('Wybierz eksponat','Select an exhibit')));
        ydButton(panel,'of-research',L('Drzewo rozwoju','Research tree'),()=>ydTech(card,hall.items.find(i=>!owned.has(i))||hall.items[0],()=>ydOffice(card,{room,page:node.page})),'yd-minor');
      }
    }
    function project(item) {
      const box=el('div','of-detail');
      const body=el('div','of-description');
      body.append(el('strong','',item.name),el('div','',item.desc));
      const info=el('div','of-row');info.append(thumb(item.id),body);box.append(info);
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
            });
          }
          footer.append(care);
        }
        footer.append(el('div','of-owned',L('✓ Dostępne w każdej nowej grze','✓ Available in every new run')));
      } else {
        const b=ydButton(footer,'of-research',L('Pokaż w drzewie','Find in tree'),()=>{
          ydTech(card,item.id,()=>ydOffice(card,{room,page:wings[room].page,id:item.id}));
        },'of-buy');
        b.append(money(item.price));
      }
    }
    enter(restore?.room||null,false,restore?.id||'');
    function frameTick(){
      if(!frame.isConnected || modalKind!=='start'||card.dataset.page!=='office'){observer.disconnect();return}
      if(!camera)focusCamera(false);
      if(!still&&!document.hidden&&camera)paint();
      const cadence=overview?90:(room==='den'||room==='study')?42:78;
      const delay=still||document.hidden?600:cadence*(GFX.mode==='eco'?1.5:1);
      setTimeout(()=>requestAnimationFrame(frameTick),Math.max(0,delay-12));
    }
    const observer=new ResizeObserver(()=>{
      if(lastWidth!==scene.clientWidth||lastHeight!==scene.clientHeight)focusCamera(false);
    });
    observer.observe(scene);requestAnimationFrame(frameTick);
  }
