  // The office is a scene of its own. Only the cutaway is cached. The residents,
  // exhibits, VFX and desk clerk share the main game's clock units and artwork.
  function ydOfficeArt(canvas) {
    const ground = document.createElement('canvas');
    ground.width = canvas.width = 640;
    ground.height = canvas.height = 480;
    let c = ground.getContext('2d'), mode, seed, lights, candles;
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
          rect(i,b-z,1,z,'#180f11080');i+=a+1;if(rnd(6)===0)i+=4;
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
      g.addColorStop(0,'#e1f4ef');g.addColorStop(.24,'#81b5cf');g.addColorStop(1,'#213453');
      for(let l of [-1,1]){
        let a=x+l*10;
        poly(g,a-7,-23,a-7,-73,a-4,-81,a,-84,a+4,-81,a+7,-73,a+7,-23);
        for(let i=0;i<3;i++)rect(a-7,i*17-68,14,2,'#1b2434');
        for(let i=0;i<22;i++) rect(a-7+rnd(13),rnd(45)-70,1,1,'#dae9f59e');
        rect(a-7,-48,1,23,'#f8f2d955');
      }
      diamond(x,-92,8,'#5892b4',15);diamond(x,-92,6,'#26324b',12);diamond(x,-92,3,'#daeaf4',9);
      rect(x-32,-20,64,5,'#555366');rect(x-34,-16,68,6,'#191a2b');rect(x-35,-21,70,2,'#838699');
      glow(x,-76,87,'#93b7e539',1.45);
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
      return mode==='study' || mode==='vault'&&side===1 || mode==='archive'&&side===-1;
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
      glow(x,-30,42,s<0?'#976da637':'#709fa535');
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
      if(mode==='den'){
        rect(16,-101,76,93,'#0c101c');
        for(let i=0;i<8;i++){let x=17+i*10;rect(x,-100,4,91,'#232438');rect(x,-100,1,91,'#656277')}
        rect(16,-69,76,4,'#423d44');
        for(let i=0;i<3;i++){let x=23+rnd(55),y=-40+rnd(23);rect(x,y,2,2,'#df9467');rect(x+5,y+1,2,1,'#dc7461')}
      }else if(mode==='archive')mapBoard(54);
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
      }else if(mode==='gallery'){
        // Hanging iron shield and crossed pikes.
        for(let k of [-1,1]){
          line(53+25*k,-103,53-25*k,-20,'#9d6742',3);
          diamond(54+25*k,-102,4,'#858699',11);
        }
        poly(brass,31,-81,54,-92,77,-81,74,-54,54,-38,34,-54);
        poly('#393c50',34,-80,54,-88,74,-80,71,-55,54,-42,37,-55);
        diamond(54,-66,12,'#1b1b2c',19);diamond(54,-66,9,gilt,14);diamond(54,-66,6,'#65432e',10);
      }else shelf(20,-3,65,84);
      if(doorway(s))arch(149,s);else windowArch(149);
      if(mode==='archive' || (mode==='study' && s===-1) || (mode==='den' && s===1))shelf(206,-2,67,86);
      else flag(239,mode==='den'?'#375052':mode==='gallery'?'#524373':'#772e3f');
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
    function background(next) {
      c=ground.getContext('2d');mode=next;seed=['study','den','gallery','vault','archive'].indexOf(mode)+8;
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
      if(mode==='gallery')rug(320,291,184,'#362e50');
      if(mode==='vault')rug(320,291,190,'#563330');
      if(mode==='archive')rug(320,291,176,'#244053');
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
        glow(x-78*s,270,120,'#92c6ff32',.47);
        for(let i of [-13,-7,7,12]){
          let a=x+s*i;
          const g=c.createLinearGradient(a,138,a-87*s,279);
          g.addColorStop(0,'#85c4ff24');g.addColorStop(.79,'#75aeed10');g.addColorStop(1,'#638fde00');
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
        if(mode!=='study' && !(mode==='gallery'&&s>0) && !(mode==='den'&&s<0))continue;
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
      }
      // A cool ambient pass, followed by localized pools of light. Clip it
      // to the masonry so that the abyss between rooms stays transparent.
      c.save();c.globalCompositeOperation='source-atop';
      rect(0,0,640,480,'#05071561');
      for(const d of [-1,1]) {
        if(!doorway(d))glow(320+d*146,150,111,'#91befb33');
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
    function denProps(){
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
      rug(320,291,155,'#35424a');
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
      const light=.56+.07*cos(t*5)+.22*Math.min(1,Math.abs(x-320)/140);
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
    function glass(id,x,y,w,t) {
      plinth(x,y,w);
      let h=w*1.22;
      c.save();c.translate(x,y-28);
      for(let s of [-1,1]){
        line(w*s,0,w*s,-h,brass,2);line(0,-h-w*.5,w*s,-h,'#a8b5bd',2);
      }
      glow(0,-h*.5,w,'#8ccdff43',1.4);
      exhibit(id,0,-h*.44,w*1.31,t);
      for(let s of [-1,1]){
        poly(s===1?'#81c5ff20':'#96cdea12',0,w*.5,s*w,0,s*w,-h,0,-h+w*.5);
        poly('#ddf4fa21',s*w*.86,-h+w*.12,s*w*.86,-h+w*.32,s*w*.36,w*.19,s*w*.27,w*.22);
        line(0,w*.5-h,s*w,-h,'#f0d7a4',2);
        line(s*w,0,s*w,-h,'#b3c9cf',1);
        diamond(w*s,-h,4,gilt,5);
      }
      line(0,w*.5-h,0,w*.5,'#d2dfe399',1);
      diamond(0,w*.5-h,5,'#e5bf7c',6);diamond(0,w*.5-h,2,'#69432f',3);
      c.restore();
    }
    function phase(id,t,i){
      const u=(t+(schedules.get(id)??3+i*5))%20;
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
      let a=x-34+q*68,b=y+R(sin(q*Math.PI)*6);
      let pose=u<2||u>17?'sleep':u>7 && u<11?'eat':u>3&&u<7||u>12&&u<16?'walk':'idle';
      const face=u>12?-1:1;
      oval(x-31,y+4,33,12,'#20171d');oval(x-31,y+1,32,10,'#84623d');
      for(let j=0;j<37;j++){
        const d=x-31+sin(103*j)*27,e=y+sin(j*3.1)*7;
        line(d,e,d+5,e+2,j%2?'#ba8851':'#583c32');
      }
      oval(x+51,y+3,14,5,ink);oval(x+51,y,12,7,'#705246');oval(x+51,y-3,14,5,'#b78869');
      oval(x+51,y-4,12,4,'#432633');
      if(u<11 ||u>16){
        oval(x+51,y-7,8,5,'#973f31');line(x+55,y-7,x+63,y-15,'#ecd399',3);rect(x+64,y-16,3,4,'#f4e3bf');
      }
      castShadow(a,b,size*.21,size);oval(a,b+2,size*.4,7,'#100d17aa');
      if(selected)glow(a,b-28,60,'#ffbb6850');
      actor(id,a,b,size,face,t,pose,12+i);
      if(pose==='sleep'){
        for(let j=0;j<2;j++){
          let z=(t*11+16*j)%30,px=a+8+z*.5,py=b-22-z;
          line(px,py,px+5,py,gilt,2);line(px+5,py,px,py+5,gilt,2);line(px,py+5,px+5,py+5,gilt,2);
        }
      }
      return [a,b-size*.4];
    }
    function paint(t,items,selected,visitor){
      c=visible;c.clearRect(0,0,640,480);c.drawImage(ground,0,0);
      for(const [x,y] of lights)fire(x,y,t,1);
      if(mode==='den'){
        for(let i=-1;i<2;i++)fire(551+i*10,289,t+i*.24,.44);
        for(let j=0;j<6;j++){
          const v=(t*12+j*8)%48;
          glow(549+7*sin(j+v*.12),252-v,6+v*.24,'#c6c1af28',1.5);
        }
      }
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
        const points=[[],[[320,310]],[[238,302],[402,302]],[[320,231],[219,325],[421,325]],[[320,224],[189,291],[451,291],[320,364]]];
        const positions=points[items.length];
        if(!items.length){
          // An empty collection gets a surveyor's table and folded plans.
          plinth(320,320,68);exhibit('plan',320,276,111,t);wax(280,294,19);wax(290,290,11);
          candles.splice(-2);
          fire(280,272,t,.46);fire(290,276,t,.46);
        }
        for(const [i,id] of items.entries()){
          const [x,y]=positions[i];
          if(selected===id){
            glow(x,y,84,'#ffce845a',.57);diamond(x,y+2,61,'#ebc376');diamond(x,y+2,58,'#443233');
          }
          if(mode==='den'){
            const [a,b]=resident(id,x,y,t,i,id===selected);target(id,a,b,53);
          }else{
            if(mode==='gallery')glass(id,x,y,45,t);
            else {plinth(x,y,44);glow(x,y-58,58,'#8eddf534');exhibit(id,x,y-50+sin(t*2+i)*2,72,t)}
            target(id,x,y-41,56);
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

  // All five interiors share this world. The projection is (u-v, (u+v)/2).
  // Each room spans 292 units. Walkways fill the 308 units between them.
  function ydOfficeBridges(world,layout) {
    const canvas=el('canvas','of-bridges');canvas.width=1840;canvas.height=1080;
    const c=canvas.getContext('2d');world.append(canvas);
    const [cx,cy]=[920,591];
    function row(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
    function fade(x,y,w,k){
      const g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');
      row(x-w,y-w,w*2,w*2,g);
    }
    const ink='#0b0c14',rim='#66636a';
    // Rock underpinnings descend into the unlit floor below the office.
    for(const [x,y] of Object.values(layout)){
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
    for(const [i,[s,d]] of [[-1,-1],[1,-1],[-1,1],[1,1]].entries()){
      const x0=cx-s*d*48,y0=cy+24;
      // The visible face of the retaining wall.
      c.save();c.transform(s,d*.5,0,1,x0,y0);
      row(145,0,310,48,ink);
      for(let j=0;j<4;j++)for(let k=0;k<14;k++){
        row(146+k*22,j*12,20,11,['#454351','#353341','#262736','#161523'][j]);
        row(146+k*22,j*12,20,1,j===0?rim:'#474250');
      }
      for(let k=0;k<7;k++){
        row(153+k*48,0,8,47,'#1d1b28');row(155+k*48,0,2,47,'#3f3643');
        row(152+k*48,6,10,5,'#987850');
      }
      c.restore();
      c.save();c.transform(s,d*.5,-s,d*.5,cx,cy);
      row(144,-48,313,96,ink);
      for(let j=0;j<5;j++)for(let k=0;k<16;k++){
        const a=145+k*19.25,b=-47+j*19;
        row(a,b,18.5,18.25,['#46454d','#363542','#3d3c4a','#393946'][(k+j*3)%4]);row(a,b,18.5,1.3,'#635d65');
      }
      row(146,-22,308,44,['#423344','#30413d','#573336','#2c404e'][i]);
      row(146,-19,308,1.5,'#ae8050');row(146,17,308,1.5,'#ae8050');
      for(let k=0;k<30;k++){
        row(153+k*10,-15,2,2,'#be9258');row(153+k*10,13,2,2,'#be9258');
      }
      for(let k of [-1,1]) {
        row(146,k*44-4,308,8,'#5e5960');row(146,k*44-4,308,2,'#777074');
        fade(300,k*41,80,'#f4af664a');
      }
      c.restore();
      // Wrought-iron chains running from one buttress to the next.
      for(let k of [-1,1]){
        for(let u=155;u<=445;u+=2){
          const x=cx+s*(u-k*44),y=cy+d*(u+k*44)/2;
          const h=21-12*Math.abs(Math.sin((u-155)/72.5*Math.PI));
          row(x-2,y-h,5,4,ink);row(x-1,y-h,3,1,'#716052');
        }
        for(const u of [155,227,300,373,445]){
          const x=cx+s*(u-k*44),y=cy+d*(u+k*44)/2;
          const h=u===300?48:25;
          row(x-7,y-h,14,h,ink);row(x-6,y-h,7,h,'#464352');row(x+1,y-h,4,h,'#272433');
          row(x-4,y-h,1,h,'#736875');
          for(const j of [h-4,5]) {
            row(x-9,y-j,18,4,'#423744');row(x-9,y-j,18,1,'#af8756');
          }
          row(x-8,y-h,16,3,'#817372');
          if(u===300) {
            fade(x,y-h-7,50,'#ea814455');
            row(x-5,y-h-11,10,10,'#b7673a');row(x-3,y-h-16,6,12,'#ffc471');row(x-1,y-h-11,3,8,'#fff5b4');
          }
        }
      }
      if(i===0 || i===3){
        const sprite=el('canvas','of-courier');sprite.width=76;sprite.height=78;world.append(sprite);
        const g=sprite.getContext('2d');
        messengers.push(t=>{
          const p=(t*25+i*51)%616,dist=146+(p>308?616-p:p);
          sprite.style.opacity=String(Math.max(0,Math.min(1,(dist-152)/16,(449-dist)/16)));
          sprite.style.transform='translate('+Math.round(cx+s*dist-38)+'px,'+Math.round(cy+d*dist*.5-68)+'px)';
          g.clearRect(0,0,76,78);g.fillStyle='#07060f99';g.beginPath();g.ellipse(38,68,16,5,0,0,7);g.fill();
          ydActor(g,'goblin',38,68,45,p>308?-s:s,{seed:i*17,t,pose:'haul',light:.67});
        });
      }
    }
    return t=>{if(typeof ydActor==='function')for(const move of messengers)move(t)};
  }

  function ydOffice(card) {
    card.replaceChildren();card.dataset.page='office';card.scrollTop=0;
    const frame=el('section','of-frame'),bar=el('header','of-bar'),wallet=el('div','of-wallet');
    const world=el('div','of-world'),scene=el('div','of-scene'),stage=el('div','of-stage');
    const panel=el('div','of-panel'),pager=el('div','of-pager');
    const content=el('div','of-content'),caption=el('div','of-caption');
    const rooms={
      study:[L('Gabinet','Study'),L('Zlecenia','Contracts'),[]],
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
    const paths={
      reset:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M9 12h6 M12 9v6',
      study:'M2 5l5 4 5-6 5 6 5-4-3 12H5z M5 20h14 M12 10l2 2-2 2-2-2z',
      gallery:'M2 19h20v3H2z M3 18L6 5l3 13m0 0 3-16 3 16m0 0 3-13 3 13',
      den:'M3 3v9l3 6 6 3 6-3 3-6V3l-5 5-4-2-4 2z M7 12l3 2m4 0 3-2m-6 5h2',
      vault:'M2 10V7l3-3h14l3 3v3z M2 10v10h20V10 M6 4v16 M18 4v16 M10 10v4h4v-4',
      archive:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15 M5 10l2 3 M7 10l-2 3',
      gem:'M2 9l5-6h10l5 6-10 12z M2 9h20 M12 21L8 9l4-6 4 6z',
      lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
      web:'M12 2v20 M2 12h20 M5 5l14 14 M19 5 5 19 M12 4l6 2 2 6-2 6-6 2-6-2-2-6 2-6z M12 8l4 4-4 4-4-4z',
      fire:'M12 2q-1 6-7 10Q1 19 12 22q12-4 7-14l-2 4Q16 5 12 2z M12 22q-5-3 0-9 5 6 0 9z',
      eye:'M2 12Q12-2 22 12 12 26 2 12z M8 12a4 4 0 1 1 8 0 4 4 0 0 1-8 0 M12 11v2',
      hazard:'M9 2h6 M10 2v7L3 19l2 2h14l2-2-7-10V2 M7 14h10 M11 17h1',
      cut:'M4 20 19 5 M8 17l-3-3L17 2h5v5L10 19z M3 12l9 9 M2 20l2 2',
      bow:'M4 4Q11 4 17 10T20 20L4 4z M4 20 21 3 M16 3h5v5 M3 16v5h5',
      fang:'M2 6l5 4 5-1 5 1 5-4-3 10-3 5-1-8-3 2-3-2-1 8-3-5z',
      skull:'M7 16Q3 15 3 10a9 8 0 0 1 18 0q0 5-4 6v5H7z M7 10l2 2v-2z M17 10l-2 2v-2z M10 18v3 M14 18v3',
      snare:'M2 5h20 M2 9h20 M5 3v17l2-3 M12 3v19l2-3 M19 3v17l2-3',
      drop:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2z M9 15q0 3 3 3',
      bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
      magic:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9z M4 3v4 M2 5h4 M19 17v4 M17 19h4',
      shield:'M12 2 3 5v6q0 5 9 11 9-6 9-11V5z M12 6v12 M8 10h8',
      lair:'M3 21V10Q3 6 12 2q9 4 9 8v11z M7 21V11l5-4 5 4v10 M10 15h.1',
      split:'M3 3v18 M21 3v18 M6 12h12 M9 9l-3 3 3 3 M15 9l3 3-3 3'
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
    // Heraldry hints at the effect and placement, keeping locked art under seal.
    const crests={
      web:'web spider k_spider',split:'trapdoor gate falsedoor secret',snare:'cage snare shackles k_prison',
      fire:'fire tar powder sapper hound k_forge',eye:'eyes portrait mirror shade ghost veil k_haunt k_gallery',
      cut:'pendulum warlord k_armory',bow:'archer',skull:'bones coffin bell skeleton zombie lich k_graveyard k_ossuary r_crypt',
      hazard:'miasma acid lpotion k_lab',drop:'oilslick flood r_swamp r_ice',bolt:'bolt r_gears',
      fang:'mimic rats demon bats k_bats k_abyssgate',shield:'ogre fortify altar',gem:'imp bait loot2 loot3 lcursed decoy r_vault',
      magic:'creak musicbox howl siren shaman rune r_fog r_grotto r_haven r_hush k_nursery'
    };
    const arms=new Map(Object.entries(crests).flatMap(([k,ids])=>ids.split(' ').map(id=>[id,k])));
    const sites={wall:L('Ściana','Wall'),floor:L('Podłoga','Floor'),door:L('Próg','Doorway'),object:L('Mebel','Furniture')};
    function seal(item){
      const stamp=el('i','of-seal');
      const mark=arms.get(item.id)||(item.kind==='dungeon'?'lair':room);
      stamp.dataset.mark=mark;
      stamp.append(glyph(mark));
      return stamp;
    }
    ydButton(bar,'yd-back','‹ '+L('Wróć','Back'),()=>renderStart(card),'yd-back');
    bar.append(el('div','of-title',L('Biuro Złodupca','Overlord’s office')),wallet);
    const layout={gallery:[0,0],den:[1200,0],study:[600,300],vault:[0,600],archive:[1200,600]};
    const labels=el('nav','of-labels'),tools=el('div','of-tools');
    const map=ydButton(scene,'of-map',L('Mapa','Map'),()=>enter(null),'of-map');
    map.prepend(glyph('archive'));
    const minus=ydButton(tools,'of-minus','−',()=>magnify(.72));
    const reset=ydButton(tools,'of-reset','',()=>focusCamera(true));reset.append(glyph('reset'));
    const plus=ydButton(tools,'of-plus','+',()=>magnify(1.38));
    minus.setAttribute('aria-label',L('Oddal','Zoom out'));plus.setAttribute('aria-label',L('Przybliż','Zoom in'));
    reset.setAttribute('aria-label',L('Wyśrodkuj','Recenter'));
    const intro=el('div','of-intro',L('Wybierz pomieszczenie','Choose a room'));
    labels.setAttribute('aria-label',L('Pomieszczenia','Rooms'));
    const courier=ydOfficeBridges(world,layout),wings={};
    for(const [id,[x,y]] of Object.entries(layout)) {
      const canvas=el('canvas','of-interior');
      canvas.style.left=x+'px';canvas.style.top=y+'px';
      canvas.setAttribute('aria-label',rooms[id][0]);canvas.setAttribute('role','img');
      world.append(canvas);
      const art=ydOfficeArt(canvas);art.background(id);
      const label=ydButton(labels,'of-'+id,rooms[id][0],()=>enter(id),'of-door');
      label.prepend(glyph(id));
      wings[id]={x,y,art,label,canvas,items:[],page:0};
    }
    scene.append(world,labels,stage,pager,caption,intro,tools);
    caption.setAttribute('aria-live','polite');caption.hidden=true;
    content.append(scene,panel);frame.append(bar,content);card.append(frame);
    let room, overview, store, portfolio, owned, page, chosen, hits=[], visitor=-1, remark=0, focusId='';
    const start=performance.now()/1000,time=()=>reduceMotion?1:performance.now()/1000-start;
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
      minus.disabled=k<scaleMin*1.005;plus.disabled=k>scaleMax*.995;
    }
    function fly(v,animated) {
      cancelAnimationFrame(flight);
      if(!camera || !animated || reduceMotion){setCamera(v);return}
      const from=camera,begin=performance.now();
      function step(now) {
        if(!frame.isConnected)return;
        const u=Math.min(1,(now-begin)/395),a=u*u*(3-2*u);
        setCamera({x:from.x+(v.x-from.x)*a,y:from.y+(v.y-from.y)*a,k:from.k+(v.k-from.k)*a});
        if(u<1)flight=requestAnimationFrame(step);
      }
      flight=requestAnimationFrame(step);
    }
    function focusCamera(animated) {
      const w=lastWidth=scene.clientWidth,h=lastHeight=scene.clientHeight;
      if(!w||!h)return;
      const {x,y}=wings[room];
      const fit=Math.min(w/1840,h/1080),detail=Math.min(w/640,h/480);
      scaleMin=fit;scaleMax=detail*2.35;
      let k=overview?fit:detail;
      const cx=overview?920:x+320,cy=overview?540:y+240;
      const top=overview&&w<=425&&h>240?-13:0;
      fly({x:w*.5-cx*k,y:h*.5-cy*k+top,k},animated);
    }
    function bound(x,y,k) {
      const w=lastWidth,h=lastHeight;
      const px=1840*k,py=1080*k;
      return {k,x:px<w?(w-px)*.5:clamp(x,w-px-18,18),y:py<h?(h-py)*.5:clamp(y,h-py-18,18)};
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
      if(e.button!==0 || e.target.closest('.of-tools,.of-map,.of-pager'))return;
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
      if(e.target.closest('.of-tools,.of-map,.of-pager'))return;
      if(drag && e.detail){e.preventDefault();e.stopPropagation();return}
      if(e.target.closest('button'))return;
      const r=scene.getBoundingClientRect();
      const x=(e.clientX-r.left-camera.x)/camera.k,y=(e.clientY-r.top-camera.y)/camera.k;
      for(const [id,node] of Object.entries(wings)) {
        const u=Math.abs(x-node.x-320),v=y-node.y;
        if(u<=298 && v>=14+u*.5 && v<=463-u*.5){
          if(overview||room!==id)enter(id);
          return;
        }
      }
      const a=Math.abs(x-920),b=Math.abs(y-591)*2;
      if(Math.abs(a-b)<106 && a+b>257 && a+b<958){
        const destination=y<591?(x<920?'gallery':'den'):(x<920?'vault':'archive');
        enter(room===destination?'study':destination);
      }
    },true);
    function enter(id){
      const previous=room;
      overview=!id;room=id||'study';page=wings[room].page;chosen='';visitor=-1;focusId='';scrollY=0;
      frame.classList.toggle('of-overview',overview);
      frame.dataset.room=id||'map';
      for(const [key,node] of Object.entries(wings))node.canvas.classList.toggle('of-dim',!overview&&key!==room);
      map.hidden=overview;intro.hidden=!overview;
      caption.hidden=true;stage.hidden=overview;labels.hidden=!overview;
      refresh();focusCamera(!!previous);
    }
    function refresh(){
      store=ydStore();wallet.replaceChildren(money(store.coins),money(store.premium,true));
      for(const [id,node] of Object.entries(wings)){
        node.items=store.catalog.filter(item=>item.owned&&rooms[id][2].includes(item.kind)).map(item=>item.id);
      }
      portfolio=store.catalog.filter(item=>rooms[room][2].includes(item.kind));
      owned=wings[room].items;
      if(owned.includes(chosen))page=Math.floor(owned.indexOf(chosen)/4);
      drawPanel();setPage(page);
    }
    let lastMap=-2;
    function paint(force=false){
      const t=time();
      if(force||overview||t-lastMap>.24) {
        courier(t);
        for(const [id,node] of Object.entries(wings)) {
          if(id===room)continue;
          const i=node.page*4;
          node.art.paint(t,node.items.slice(i,i+4),'',-1);
        }
        lastMap=t;
      }
      hits=wings[room].art.paint(t,owned.slice(4*page,4*page+4),chosen,visitor);
      for(let i=0;i<markers.length;i++) {
        const h=hits[i],m=markers[i];
        if(!h)continue;
        m.style.left=(h.x/6.4)+'%';m.style.top=(h.y/4.8)+'%';
      }
      if(visitor<t)caption.hidden=true;
    }
    let markers=[];
    function setPage(p){
      page=wings[room].page=p;
      for(const m of markers)m.remove();
      markers=[];pager.replaceChildren();pager.hidden=owned.length<=4;
      if(!pager.hidden) {
        const pages=Math.ceil(owned.length/4);
        const turn=n=>{chosen='';setPage((page+n+pages)%pages);drawPanel()};
        ydButton(pager,'of-prev','‹',()=>turn(-1)).setAttribute('aria-label',L('Poprzednia sala','Previous room'));
        pager.append(el('span','',(page+1)+' / '+pages));
        ydButton(pager,'of-next','›',()=>turn(1)).setAttribute('aria-label',L('Następna sala','Next room'));
      }
      paint(true);
      if(overview)return;
      for(const h of hits) {
        const label=h.id==='desk'?L('Zagadnij Złodupca','Ask the Overlord'):rooms[h.id]?.[0]||portfolio.find(i=>i.id===h.id)?.name;
        const b=ydButton(stage,'','',()=>{
          if(h.id==='desk'){
            caption.textContent=remarks[remark++%remarks.length];caption.hidden=false;visitor=time()+4;
            if(reduceMotion)paint();
          } else if(room==='study')enter(h.id);
          else inspect(h.id);
        },'of-spot');
        b.title=label;b.setAttribute('aria-label',label);
        b.style.width=h.r/3.2+'%';b.style.height=h.r/2.4+'%';
        b.style.left=h.x/6.4+'%';b.style.top=h.y/4.8+'%';
        if(h.id===chosen)b.classList.add('of-selected');
        markers.push(b);
      }
    }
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
      const n=store.catalog.filter(o=>o.owned).length;
      title(panel,rooms.study[1],L('Zbiory ','Collection ')+n+'/'+store.total);
      if(store.daily&&store.weekly){
        const tabs=el('div','of-periods');
        for(const [id,name] of [['daily',L('Dzienne','Daily')],['weekly',L('Tygodniowe','Weekly')],['quests',L('Kariera','Career')]]){
          const b=ydButton(tabs,'of-'+id,name,()=>{cycle=id;refresh()});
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
        'Broń lochu, by zdobywać korony. Wybierz salę, żeby wydać je na stałe projekty.',
        'Defend your dungeon to earn Crowns. Pick a room to spend them on permanent unlocks.')));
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
    function thumb(id){
      const icon=el('canvas');icon.width=icon.height=84;
      const ctx=icon.getContext('2d');ctx.imageSmoothingEnabled=false;
      if(typeof ydActor==='function' && MONSTERS[id])ydActor(ctx,id,42,76,62,1,{pose:'idle',seed:122,t:.3,light:.87});
      else if(typeof ydExhibit==='function')ydExhibit(ctx,id,42,42,82,0);
      return icon;
    }
    function inspect(id){
      chosen=id;refresh();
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
              wings[room].art.call(item.id,time(),owned.indexOf(item.id)%4,order);
              caption.textContent=order==='eat'?L('„Dziś gulasz z drużyny dnia.”','“Today’s special. Adventurer stew.”'):L('„Śpij. Bohaterowie sami się złapią.”','“Sleep tight. The traps have this covered.”');
              caption.hidden=false;visitor=time()+3;paint();
            });
          }
          footer.append(care);
        }
        footer.append(el('div','of-owned',L('✓ Dostępne w każdej nowej grze','✓ Available in every new run')));
      } else {
        const afford=store.coins>=item.price;
        const b=ydButton(footer,'of-buy',afford?L('Odblokuj na stałe','Unlock permanently'):L('Cena projektu','Unlock price'),()=>{
          const result=ydBuy(item.id);
          if(!result.ok){refresh();panel.prepend(el('div','of-warning',result.reason));return}
          focusId=item.id;refresh();
          panel.querySelector('#of-list')?.focus({preventScroll:true});
        },'of-buy');
        b.append(money(item.price));
        b.disabled=!afford;
        const price=el('div','of-price');
        if(!afford)price.append(L('Brakuje ','Short by '),money(item.price-store.coins),' · ');
        price.append(L('Od następnej gry','From next run'));
        footer.append(price);
      }
    }
    let scrollY=0;
    function drawPanel(){
      const old=panel.querySelector('.of-scroll');
      if(old && !chosen)scrollY=0;
      panel.replaceChildren();
      if(!store.persistent)panel.append(el('div','of-warning',L('Brak zapisu. Postęp zniknie po zamknięciu gry.','Storage unavailable. Progress lasts until you close the game.')));
      if(room==='study'){panel.classList.remove('of-inspecting');return contracts()}
      const selected=portfolio.find(item=>item.id===chosen);
      panel.classList.toggle('of-inspecting',!!selected);
      title(panel,rooms[room][1],L('Zbiory ','Owned ')+owned.length);
      if(selected) {
        ydButton(panel,'of-list','‹ '+L('Wszystkie projekty','All projects'),()=>{
          chosen='';drawPanel();setPage(page);
          const list=panel.querySelector('.of-scroll');
          if(list)list.scrollTop=scrollY;
          if(focusId){
            const entry=document.getElementById('of-item-'+focusId);
            entry?.focus({preventScroll:true});entry?.scrollIntoView({block:'nearest'});
          }
        },'of-list');
        project(selected);return;
      }
      const list=el('div','of-scroll');
      const locked=portfolio.filter(i=>!i.owned);
      if(locked.length)list.append(el('div','of-note',L('Otwórz ofertę, żeby poznać szczegóły.','Open an offer to see what it unlocks.')));
      function offer(item){
        const b=ydButton(list,'of-item-'+item.id,'',()=>{
          scrollY=list.scrollTop;focusId=item.id;
          inspect(item.id);panel.querySelector('#of-list')?.focus({preventScroll:true});
        },'of-row of-offer');
        if(item.owned)b.append(thumb(item.id),el('span','',item.name),el('small','','✓'));
        else {
          const label=el('span','',item.role||rooms[room][0]);
          const site=item.kind==='trap'?sites[ITEMS[item.id].slot]:
            item.kind==='dungeon'?(item.id.startsWith('k_')?L('Legowisko','Lair'):L('Komnata','Room')):
            item.kind==='loot'?L('Łup','Loot'):item.kind==='object'?L('Obiekt','Object'):'';
          if(site)label.append(el('small','of-site',site));
          b.append(seal(item),label,money(item.price));
          if(store.coins>=item.price)b.classList.add('of-afford');
        }
      }
      for(const item of locked)offer(item);
      if(owned.length)list.append(el('div','of-subtitle',L('Moja kolekcja','My collection')));
      for(const item of portfolio.filter(i=>i.owned))offer(item);
      if(room==='archive')list.append(el('div','of-note',L('Nowe projekty komnat pojawiają się w miarę rozbudowy kolekcji.','New lair plans appear as your collection grows.')));
      panel.append(list);
    }
    enter(null);
    let last=0,lastTimer=0;
    function frameTick(now){
      if(!frame.isConnected || card.dataset.page!=='office'){observer.disconnect();return}
      if(now-lastTimer>1000&&room==='study'&&!document.hidden) {
        lastTimer=now;
        if(!busy && store.daily && (store.daily.resetAt<=Date.now() || store.weekly.resetAt<=Date.now()))refresh();
        else updateClock();
      }
      if(!reduceMotion && now-last>(overview?74:39) && !document.hidden){paint();last=now}
      requestAnimationFrame(frameTick);
    }
    const observer=new ResizeObserver(()=>{
      if(lastWidth!==scene.clientWidth||lastHeight!==scene.clientHeight)focusCamera(false);
    });
    observer.observe(scene);requestAnimationFrame(frameTick);
  }
