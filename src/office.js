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
        hall('demons','Łaźnie demonów','Demon baths','imp hound siren demon')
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
        c=old;lordFrames.set(id,layer);
      }
      c.drawImage(lordFrames.get(id),230,99,180,136);
      if(phase!==8) {
        const up=phase>=9&&phase<=13, y=138+(up?-4:0)+2*R(sin(phase*Math.PI/8));
        c.save();c.globalCompositeOperation='lighter';
        for(const d of [-1,1])glow(320+d*8-(up?2:0),y,10,'#f1431673',.76);
        c.restore();
      }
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
    function sign(t) {
      // Quill, nib and gauntlet advance together. The raised nib hovers
      // while the chancellor pauses to look up.
      const phase=Math.floor(t*4)%16;
      const lift=phase<9||phase>13?0:Math.min(1,(phase-8)/2,(14-phase)/2);
      let x=326+R(7*sin(t*4)),y=205+R(2*sin(t*20))-lift*11;
      for(const d of [-1,1]){
        const a=d<0?291:x+9,b=d<0?202:y-10;
        line(320+d*33,177,a,b,'#11101f',10);
        line(320+d*33,177,a,b,'#454558',7);
        line(320+d*33,177,a,b,'#918f98',2);
        rect(a-3,b-4,12,12,ink);rect(a-2,b-3,10,8,'#675c62');
        for(let j=0;j<3;j++){
          rect(a-2+j*3,b,2,6,'#332940');
          rect(a-2+j*3,b,2,2,'#bea876');
        }
      }
      line(x,y,x+19,y-32,'#1c1720',2);
      poly('#bfafb1',x+6,y-11,x+7,y-23,x+27,y-38,x+19,y-19,x+12,y-14);
      line(x,y,x+25,y-36,'#ffecbe');
      for(let j=0;j<4;j++)line(x+13+j*2,y-14-j*3,x+16+j*2,y-18-j*3,'#493331');
      glow(321,181,96,'#ff8e4528');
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
      if(theme==='undead'||theme==='green'){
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
      const still=reduceMotion||UI.calmTitle;
      const start=order==='eat'?(still?8:3+q*4):(still?18:16-q*4);
      schedules.set(id,start-t);
    }
    function resident(id,x,y,t,i,selected){
      const size=['ogre','demon','warlord'].includes(id)?82:['rats','bats','spider','goblin'].includes(id)?62:74;
      const {u,q}=phase(id,t,i);
      const d=x<=320?1:-1;
      const stride=q*q*(3-2*q);
      const a=x+d*(-25+stride*46);
      const raised=theme==='beast'?0:theme==='demons'?6:11;
      const b=y+R(sin(q*Math.PI)*9)-R(raised*Math.max(0,1-3*q));
      const sleeping=u<2||u>17, dining=u>7.5&&u<10.4;
      const walking=(u>3&&u<7)||(u>12&&u<16);
      const seated=(u>=7&&u<=11.7)||u>16.2||u<2.6;
      const pose=sleeping?'sleep':dining?'eat':walking?'walk':seated?'sit':'idle';
      const face=u>12&&u<16?-d:d;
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
      c=visible;c.clearRect(0,0,640,480);c.drawImage(ground,0,0);
      for(const [x,y] of lights)fire(x,y,t,1);
      if(mode==='den')habitatLight(t);
      const hits=[];
      function target(id,x,y,r) {hits.push({id,x,y,r})}
      if(mode==='study'){
        lord(t);
        c.drawImage(table,220,166);sign(t);
        glass('spikes',165,293,39,t);target('gallery',165,247,57);
        let a=460+13*sin(t*.88);
        oval(a,296,25,8,'#17121fba');
        actor('goblin',a,294,74,cos(t*.88)>0?1:-1,t,Math.abs(cos(t*.88))>.5?'walk':'idle',1);target('den',a,254,59);
        plinth(245,362,34);exhibit('loot',245,315,55,t);target('vault',245,320,48);
        plinth(395,362,34);exhibit('plan',395,326,59,t);target('archive',395,321,48);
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
          plinth(320,320,68);exhibit('plan',320,276,111,t);wax(280,294,19);wax(290,290,11);
          candles.splice(-2);
          fire(280,272,t,.46);fire(290,276,t,.46);
        }
        for(const [i,id] of items.entries()){
          let [x,y]=positions[i];
          const locked=owned && !owned.has(id);
          if(mode==='den'){
            const [a,b]=locked?vacant(x,y,id===selected):resident(id,x,y,t,i,id===selected);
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

  // Every door connects two permanent rooms. Each extension moves along
  // just one axis of the dungeon grid. Bend the outer wings to fit a phone.
  function ydOfficePlan(shape) {
    const tile=29.2,span=18;
    const layout={study:[600,300]},paths=[],doors={study:[]};
    for(const [wing,sx,sy,trim] of [
      ['gallery',-1,-1,'#674359'],['den',1,-1,'#40564a'],
      ['vault',-1,1,'#714135'],['archive',1,1,'#334d65']
    ]) {
      let from='study';
      for(const [index] of ydExhibitionRooms(wing).entries()){
        const id=index?wing+'-'+index:wing;
        const inward=index>1&&index%2===0;
        const s=inward&&shape!==2?-sx:sx, d=inward&&shape===2?-sy:sy;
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
        from=id;
      }
    }
    const width=660+(shape===2?10:4)*span*tile,height=534+(shape===2?4:10)*span*tile/2;
    return {shape,layout,paths,width,height,doors};
  }
  // A single, reusable static bridge layer and one 256x192 view per hall.
  // Never retain an active office's event handlers after leaving the map.
  let ydOfficeStonework=null;
  const ydOfficeStart=performance.now()/1000;
  const ydOfficeThumbnails=new Map();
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
    const paths={
      store:'M3 10v11h18V10M2 9l2-6h16l2 6q-2 4-5 1-3 3-5 0-3 3-5 0Q4 13 2 9M9 21v-6h6v6',
      pass:'M5 22V2M5 4c6-5 7 4 15 0v12c-6 4-8-4-15-1M12 7l2 3-2 2-2-2z',
      play:'M4 20l5-5m6-6 5-5M4 4l5 2 11 14m-6-2 5-5M4 4l2 5 11 10M5 13l6 6M10 14l8-10 2-1-1 4-7 9',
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
      if(cycle==='weekly'&&typeof ydWeeklyBonus==='function')ydWeeklyBonus(list,store);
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
    exchange.append(money(store.coins),money(store.premium,true),glyph('gem'));
    exchange.lastChild.setAttribute('class','of-exchange-sign');
    exchange.lastChild.firstElementChild.setAttribute('d','M2 8h19l-4-4M22 16H3l4 4');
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
    launch(nav,'yd-tech',L('Rozwój','Research'),()=>ydTech(card),'tech');
    launch(nav,'yd-book',L('Księga','Codex'),()=>ydBook(card),'manual');
    launch(extras,'yd-store',L('Sklep','Store'),()=>ydVault(card,'store'),'store',true);
    launch(extras,'yd-pass',L('Przepustka','Battle pass'),()=>ydVault(card,'pass'),'pass',true);
    launch(extras,'yd-settings',L('Ustawienia','Settings'),()=>openModal({type:'settings',back:'start'}),'gear');
    let plan=ydOfficePlan(2), courier=()=>{};
    const labels=el('nav','of-labels'),tools=el('footer','of-return');
    let atlas=false;
    const planButton=ydButton(scene,'of-plan','',()=>{
      atlas=!atlas;
      labelMap();focusCamera(true);
    },'of-plan');
    function labelMap(){
      planButton.replaceChildren(glyph('archive'),el('span','',atlas?L('Centrum','Centre'):L('Plan biura','Floor plan')));
      planButton.setAttribute('aria-pressed',String(atlas));
      frame.classList.toggle('of-atlas',atlas&&overview);
    }
    const map=ydButton(tools,'of-map',L('Mapa','Map'),()=>{atlas=false;enter(null)},'of-map');
    map.prepend(glyph('archive'));
    ydButton(tools,'yd-back','‹ '+L('Wróć','Back'),()=>{
      if(chosen){chosen='';enter(room,false)}else enter(null)
    },'yd-back');
    const routes=el('div','of-routes');world.append(routes);
    labels.setAttribute('aria-label',L('Pomieszczenia','Rooms'));
    const wings={};
    for(const [id,[x,y]] of Object.entries(plan.layout)){
      const [wing,index]=id.split('-'),page=Number(index)||0;
      const canvas=el('canvas','of-interior'), halls=ydExhibitionRooms(wing),hall=halls[page];
      canvas.dataset.room=id;
      canvas.setAttribute('aria-label',hall?.name||rooms[wing][1]);canvas.setAttribute('role','img');
      world.append(canvas);
      const label=ydButton(labels,'of-'+id,page?hall.name:rooms[wing][0],()=>enter(id),'of-door');
      label.prepend(glyph(wing==='study'?'play':wing));
      label.setAttribute('aria-label',page?hall.name:rooms[wing][0]);
      if(halls.length){
        const ids=page?hall.items:halls.flatMap(h=>h.items);
        label.append(el('small','',ids.filter(k=>owned.has(k)).length+'/'+ids.length));
      }
      const features=hall?.items.map(k=>+owned.has(k)).join('')||'';
      wings[id]={x,y,wing,page,hall,items:hall?.items||[],label,canvas,features};
    }
    // Cache small map snapshots of the distant rooms. Keep full-size backing
    // stores only for the current neighbourhood, avoiding 18 running scenes.
    const recent=new Set();
    function shrink(node,small){
      node.canvas.width=256;node.canvas.height=192;
      node.canvas.getContext('2d').drawImage(small,0,0);
      node.art=null;node.ready=true;
    }
    function buildRoom(id){
      const node=wings[id];
      if(!node.art){
        node.art=ydOfficeArt(node.canvas);
        node.art.background(node.wing,node.hall?.theme,plan.doors[id]);
      }
      recent.delete(id);recent.add(id);
      if(recent.size>4) {
        const old=[...recent].find(k=>k!==id&&k!==room&&k!=='study');
        const prev=wings[old];
        const small=ydOfficeThumbnails.get(old)?.canvas||document.createElement('canvas');
        small.width=256;small.height=192;
        // Never cache a selection highlight, care order or other temporary state.
        if(prev.selected)prev.art.paint(1,prev.items,'',-1,owned);
        small.getContext('2d').drawImage(prev.canvas,0,0,256,192);
        ydOfficeThumbnails.set(old,{key:prev.key,canvas:small});
        shrink(prev,small);recent.delete(old);
      }
      return node.art;
    }
    function renderRoom(id,t,focus='',vis=-1){
      const n=wings[id],art=buildRoom(id);
      n.selected=!!focus;n.ready=true;
      return art.paint(t,n.items,focus,vis,owned);
    }
    let warmup=0;
    function populate(){
      cancelAnimationFrame(warmup);
      const pending=roomIds.filter(id=>!wings[id].ready&&id!==room);
      // The four entrances are usable on the very first frame. Fill in the
      // outer halls between frames instead of blocking input or the tutorial.
      for(const id of pending.splice(0,4))renderRoom(id,1);
      const next=()=>{
        if(!frame.isConnected||card.dataset.page!=='office')return;
        while(pending.length){
          const id=pending.shift();
          if(!wings[id].ready){renderRoom(id,1);break}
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
      if(overview) {
        for(const node of Object.values(wings)){
          const main=node.wing==='study',outer=node.page>0;
          const px=x+k*(node.x+320),py=y+k*(node.y+250);
          const sx=Math.sign(node.x-600),sy=Math.sign(node.y-300);
          // Keep the five principal actions clear of one another at minimum zoom.

          const yNudge=main?(atlas?0:k*145):outer?0:sy*(k*145+10);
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
        if(typeof ydOfficeRoam==='function')courier=ydOfficeRoam(world,plan,owned);
        recent.clear();
        for(const [id,node] of Object.entries(wings)) {
          [node.x,node.y]=plan.layout[id];
          node.key=node.features+':'+plan.doors[id].map(g=>g.s+','+g.d).join('/');
          node.art=null;node.ready=false;
          const snapshot=ydOfficeThumbnails.get(id);
          if(snapshot?.key===node.key)shrink(node,snapshot.canvas);
          node.canvas.style.left=node.x+'px';node.canvas.style.top=node.y+'px';
        }
        populate();
      }
      const {x,y}=wings[room];
      const fit=Math.min(w/plan.width,h/(plan.height+20)),detail=Math.min(w/636,h/468);
      scaleMin=overview?fit:detail*.9;scaleMax=detail*2.35;
      const centerFit=Math.min(w/1650,h/1260);
      const k=overview?(atlas?fit:Math.max(fit,centerFit)):detail;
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
      if(e.button!==0 || e.target.closest('.of-caption,.of-plan'))return;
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
      if(e.target.closest('.of-caption,.of-plan'))return;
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
      planButton.hidden=!overview;
      labelMap();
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
      hits=renderRoom(room,t,chosen,visitor);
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
        panel.append(el('div','of-roomname',L('Wyprawy do lochu','Dungeon runs')));
        const ready=sv&&typeof ydRaidAvailable==='function'&&ydRaidAvailable(sv);
        const resume=()=>{
          closeModal();userStarted=true;
          if(!resumeRun()){openModal({type:'start'});setHint(L('Nie udało się wczytać zapisu.', 'Could not load the save.'))}
        };
        const play=el('div','of-expedition');panel.append(play);
        const go=ydButton(play,'start-continue',L('Kontynuuj','Continue'),resume,sv?'yd-major':'yd-minor');
        go.disabled=!sv;
        go.append(el('small','',sv?(ready?L('Najazd','Raid'):sv.stage==='summary'?L('Po fali','After wave'):L('Fala','Wave'))+' '+sv.run.wave:L('Brak zapisu','No saved run')));
        const fresh=ydButton(play,'yd-setup',L('Nowa gra','New game'),()=>ydSetup(card),sv?'yd-minor':'yd-major');
        fresh.prepend(glyph('play'));
        if(!sv)play.prepend(fresh);
        const tutor=ydButton(play,'start-tut',L('Samouczek','Tutorial'),()=>{
          atlas=false;enter(null,false);ydGuideOffice(card,true);
        },'yd-minor');
        tutor.prepend(glyph('lesson'));
        return;
      }
      const node=wings[room], hall=node.hall;
      pager.replaceChildren();panel.append(pager);
      const exits=plan.doors[room];
      for(const [i,dest] of exits.entries()){
        const next=wings[dest.id];
        const gate=ydButton(pager,i?'of-next':'of-prev',next.hall?.name||L('Gabinet','Study'),()=>enter(dest.id),'of-walk');
        gate.prepend(glyph(next.wing));
        gate.title=L('Przejdź do','Go to')+' · '+gate.textContent;
      }
      title.textContent=hall.name;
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
      if(!frame.isConnected || modalKind!=='start'||card.dataset.page!=='office'){
        cancelAnimationFrame(warmup);cancelAnimationFrame(flight);observer.disconnect();
        if(ydOfficeStonework?.canvas.parentNode===routes)ydOfficeStonework.canvas.remove();
        return;
      }
      if(!camera){focusCamera(false);if(camera&&still)paint()}
      if(!still&&!document.hidden&&camera)paint();
      const cadence=overview?90:(wings[room].wing==='den'||room==='study')?42:78;
      const delay=still||document.hidden?600:cadence*(GFX.mode==='eco'?1.5:1);
      setTimeout(()=>requestAnimationFrame(frameTick),Math.max(0,delay-12));
    }
    const observer=new ResizeObserver(()=>{
      if(lastWidth!==scene.clientWidth||lastHeight!==scene.clientHeight){focusCamera(false);if(camera)paint()}
    });
    observer.observe(scene);requestAnimationFrame(frameTick);
  }
