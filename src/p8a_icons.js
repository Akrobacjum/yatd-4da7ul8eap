
  /* ================= UI ================= */
  // 1.27: the words in the static HTML (p0b_body.html) in the current language. Some are never rewritten by the code (the
  // equation's Groza, Żyła and Esencja, the aria-labels, the crystal title); the rest only show until the first HUD update.
  try {
    const STATIC_TXT = [
      ['#h-wave', 'textContent', 'Fala 1', 'Wave 1'], ['#h-time', 'textContent', 'budowa', 'build'], ['#h-hlabel', 'textContent', 'serce', 'heart'],
      ['#h-cry', 'title', 'Gloomheart', 'Gloomheart'], ['#h-pips', 'aria-label', 'Postęp runu', 'Run progress'],
      ['#h-hrow', 'aria-label', 'Gloomheart: głód, Danina, poziom i Ofiara', 'Gloomheart: Hunger, Tithe, level and Offering'],
      ['#h-hrow', 'title', 'Gloomheart: stuknij, żeby zobaczyć głód, Nasycenie i Ofiarę', 'Gloomheart: tap to see Hunger, Satiety and Offering'],
      ['#h-eq', 'aria-label', 'Skąd się bierze Esencja: Groza razy Chciwość razy Combo', 'Where Essence comes from: Dread times Greed times Combo'],
      ['#eq-g i', 'textContent', 'Groza', 'Dread'], ['#eq-c i', 'textContent', 'Chciwość', 'Greed'], ['#eq-k i', 'textContent', 'Combo', 'Combo'],
      ['#eq-r i', 'textContent', 'Żyła', 'Vein'], ['#eq-e i', 'textContent', 'Esencja', 'Essence'],
      ['#cv', 'aria-label', 'Mapa lochu', 'Dungeon map'], ['#tray-label', 'textContent', '▼ Budowa', '▼ Build'],
      ['#btn-settings', 'aria-label', 'Menu', 'Menu'], ['#btn-undo', 'aria-label', 'Cofnij', 'Undo'], ['#btn-action', 'textContent', 'Wypuść falę', 'Release wave'],
    ];
    STATIC_TXT.forEach(([sel, attr, pl, en]) => { const e = document.querySelector(sel); if (!e) return; if (attr === 'textContent') e.textContent = L(pl, en); else e.setAttribute(attr, L(pl, en)); });
  } catch (e) {}

  // The carrier on the battlefield and the counter use one atlas. Paint
  // the integer paths once rather than decoding an SVG on every handoff.
  function ydPixelCanvas(name){
    return ART.keep('ui:'+name,()=>{
      const {c,g}=ART.pic(16,16);
      for(const path of ydPixelAtlas.sprite(name).children){
        g.fillStyle=path.getAttribute('fill');
        g.fill(new Path2D(path.getAttribute('d')));
      }
      return c;
    });
  }

  // The cutaway and its arrow have a common 32-pixel grid. The same
  // sprite marks both the build tool and a room that can gain a slot.
  function ydExpansionIcon(afford=true) {
    return ART.keep('expand-room:'+(afford?1:0),()=>{
      const {c,g}=ART.pic(32,32);
      const ink='#090912', deep='#202335',shade='#38445a',blue='#5d8092',
        silver='#a9d4da',ice='#e6e1d6';
      const [edge,hot,gold,warm,low]=afford?
        ['#fff1c8','#fbd778','#ffb35c','#c07638','#7b3b22']:
        ['#ddd9eb','#b1a6c5','#978ba6','#695d80','#433751'];
      const r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
      // Diamond floor. The higher rear courses support a pair of merlons.
      for(let j=0;j<7;j++){
        const w=2+2*j;
        r(15-w,8+j,2*w+2,16-2*j,ink);
        r(16-w,10+j,2*w,12-j,shade);
      }
      for(const d of [-1,1]){
        const put=(x,y,w,h,k)=>r(d>0?16+x:16-x-w,y,w,h,k);
        for(let i=5;i>=0;i--){
          const x=i*2+2,y=i+7;
          put(x,y,3,7,ink);put(x,y+1,2,4,d<0?blue:shade);
          put(x,y+1,2,1,silver);
        }
        for(const x of [7,11]){
          const y=6+(x-7)/2;
          put(x,y,5,9,ink);put(x+1,y+1,3,6,d>0?shade:blue);
          put(x+1,y+1,3,2,silver);put(x+1,y+1,2,1,ice);
        }
        for(let i=0;i<7;i++){
          const x=i*2,y=21-i;
          put(x,y,2,10,ink);put(x,y+1,2,7,d<0?blue:shade);
          put(x,y+1,2,2,d<0?silver:blue);put(x,y+1,2,1,d<0?ice:silver);
          put(x,y+5,2,1,deep);put(x,y+8,2,1,d<0?shade:deep);
          put(x,y+3+i%2*3,1,2,deep);
        }
        put(13,15,2,10,ink);put(13,16,1,7,blue);
        put(0,23,1,6,d<0?hot:warm);
      }
      // A single, broad upward arrow. Its outline separates it from both
      // the masonry and any torchlight directly underneath a map target.
      r(12,7,8,12,ink);r(13,9,6,9,low);r(13,8,5,9,warm);
      r(13,8,3,9,hot);r(13,9,1,7,edge);
      for(let i=0;i<9;i++){
        r(15-i,i,2+i*2,3,ink);
        if(i>0){
          r(16-i,i,2*i,2,low);
          r(16-i,i,2*i,1,gold);r(16-i,i,i,1,hot);
          r(16-i,i,Math.min(2,i+1),1,edge);
        }
      }
      r(13,8,6,3,gold);r(13,8,3,4,hot);r(13,8,1,5,edge);
      r(15,13,2,2,edge);
      return c;
    });
  }

  // The tray reads 64-unit cutouts at a final resolution of 64 × 32.
  // Larger inspection panels paint directly on the same grid as the actors.
  function ydMiniature(type,side=64) {
    const subject=ART.traySubjects[type];
    if(subject) return ydMiniature(subject,side);
    return ART.keep('cutout:'+side+':'+type, () => {
      if(side!==64 && MONSTERS[type])
        return ydDollPanel(type,{seed:ART.hash(type),pose:'idle',t:.35,light:1});
      const P=ART.pic(side,side,ART.hash(type)), {g,rect,poly,line,oval,path,ring,px}=P;
      if(side!==64){
        g.translate(2,2);
        g.scale((side-4)/64,(side-4)/64);
      }
      const ink = '#100f19', slate = '#37384b', iron = '#72778b', steel = '#9bafbf', edge = '#e1e6e3',
        oak = '#6e4333', wood = '#ae7145', brass = '#bd8b4e', gold = '#e1b870', cream = '#fff1c7',
        red = '#b44335', orange = '#e0793c', mint = '#a4ce9f', lilac = '#b698db', blue = '#8ed6e0';
      function rivet(x, y, r = 2.4) {
        oval(x,y+.5,r+.5,r+.5,ink).oval(x,y,r,r,brass).oval(x-.4,y-.6,r*.62,r*.51,cream);
      }
      function gem(x,y,r,c) {
        poly([x-r,y,x,y-r*1.35,x+r,y,x,y+r*1.35],ink);
        poly([x-r*.82,y,x,y-r,x+r*.82,y,x,y+r],c);
        poly([x-r*.82,y,x,y-r,x,y+.2*r],edge);
        poly([x-r*.82,y,x,y+.2*r,x+r*.82,y,x,y+r],'#30224072');
      }
      function plate(x,y,w,h,top = iron,face = slate) {
        rect(x-1,y-1,w+2,h+2,ink).rect(x,y,w,h,face).rect(x,y,w,2,top).rect(x,y,1,h,top);
        rect(x+1,y+h-1,w-1,1,'#0e122654').rect(x+w-1,y+1,1,h-1,'#09071660');
      }
      function tooth(x,y,w,h) {
        poly([x-w-1,y,x,y-h-2,x+w+1,y,x,y+2],ink);
        poly([x-w,y,x,y-h,x+w,y,x,y+1],iron);
        poly([x-w,y,x,y-h,x-1,y],steel).poly([x-w,y,x,y-h,x-w*.45,y-h*.09],edge);
        poly([x+1,y-h*.64,x+w,y,x+1,y-1],'#4f5367');
      }
      function flame(x,y,k) {
        g.save(); g.translate(x,y); g.scale(k,k);
        poly([-7,0,-13,-10,-11,-24,-7,-17,-4,-27,-7,-41,3,-32,7,-19,10,-26,14,-13,12,-5,7,0],red);
        poly([-7,-1,-11,-12,-6,-8,-2,-18,-3,-30,4,-21,5,-12,10,-18,9,-7,4,0],orange);
        poly([-5,0,-7,-8,-3,-6,0,-18,4,-10,5,-4,2,0],gold);
        poly([-3,0,-1,-8,2,-1],cream);
        g.restore();
      }
      function skull(x,y,k) {
        g.save(); g.translate(x,y); g.scale(k,k);
        oval(0,-2,14,12,ink).oval(0,-2,13,11,'#aa8e73').oval(-2,-4,11,9,'#e1caa3');
        path([-10,-8,-6,-11,0,-12],cream,2);
        poly([-10,-2,11,-4,12,6,8,7,6,14,-7,14,-8,8,-11,7],ink);
        poly([-11,-5,10,-4,10,5,6,6,5,12,-6,12,-7,6,-10,6],'#d4ba91');
        poly([-10,-3,-2,0,-3,4,-8,4],slate);
        poly([10,-3,2,0,3,4,8,4],slate);
        poly([0,2,-2,7,2,7],ink);
        for(let i=-1;i<=1;i++) line(i*3,10,i*3,13,oak,1);
        line(1,-12,0,-8,oak).line(0,-8,3,-7,oak).line(3,-7,1,-5,oak);
        g.restore();
      }
      function eye(x,y,k,c) {
        g.save(); g.translate(x,y); g.scale(k,k);
        poly([-22,-1,-11,-9,0,-12,12,-8,22,0,10,9,-4,11,-14,7],ink);
        poly([-19,-1,-9,-7,0,-8,10,-6,19,0,10,6,-4,8,-12,5],cream);
        oval(0,0,9,9,ink).oval(0,0,8,8,c);
        poly([0,-8,3,-1,0,8,-3,0],ink);
        oval(-4,-3,2,2,cream);
        g.restore();
      }
      function masonry() {
        for (const x of [9,47]) for(let y=23; y<57; y+=9) plate(x,y,8,8,steel,iron);
        for(let i=-3;i<=3;i++) {
          g.save(); g.translate(32,26); g.rotate(i*.43);
          plate(-4,-22,8,11,edge,i%2?iron:steel);g.restore();
        }
      }
      function hatch(x,y,w,h) {
        plate(x,y,w,h,wood,oak);
        for(let i=1;i<4;i++) {
          const X=x+Math.round(i*w/4);
          rect(X-1,y+1,1,h-1,ink).rect(X,y+1,1,h-1,wood);
          rect(X+2,y+2+(i*19)%7,1,h*.3,'#46222b');
        }
        for(const Y of [y+3,y+h-9]) {
          plate(x-1,Y,w+2,6,steel,slate);
          rivet(x+3,Y+3,1.3); rivet(x+w-3,Y+3,1.3);
        }
      }
      function spark(x,y,s,c) {
        poly([x-s,y,x-1,y-1,x,y-s*1.5,x+1,y-1,x+s,y,x+1,y+1,x,y+s*1.5,x-1,y+1],c);
      }
      function coin(x,y,k) {
        oval(x,y+2,6*k,3*k,oak).oval(x,y,6*k,3*k,gold).oval(x,y,4*k,1.8*k,brass);
        line(x-5*k,y,x-2*k,y-2*k,cream,1.2);
      }
      switch (type) {
        case 'alarmplate':
          poly([3,28,32,12,61,28,61,39,32,55,3,39],ink);
          poly([4,28,32,13,60,28,32,45],gold);
          poly([4,28,32,44,32,53,4,38],iron);
          poly([32,44,60,28,60,38,32,53],slate);
          poly([8,28,32,16,56,28,32,41],slate);
          for(const d of [-1,1]){
            rivet(32+21*d,28,2.4);
            path([32+23*d,21,32+19*d,15,32+14*d,13],orange,2);
            path([32+27*d,18,32+24*d,13,32+19*d,10],gold,2);
            line(32+16*d,37,32+16*d,44,brass,2);
          }
          oval(32,34,4,4,ink).oval(32,35,3,2,orange);
          poly([19,33,23,29,25,20,29,17,35,17,39,20,41,29,45,33],ink);
          poly([21,32,25,28,26,21,30,18,34,18,38,21,39,28,43,32],gold);
          poly([32,19,37,21,39,29,35,29],brass);
          line(27,26,28,21,cream,2).line(23,31,41,31,cream,1);
          rivet(32,17);break;
        case 'returngate':
          for(const d of [-1,1]){
            const u=32+21*d;
            plate(u-4,10,8,44,steel,slate);
            for(const y of [12,25,46])plate(u-5,y,10,6,gold,brass);
          }
          for(let i=-1;i<=1;i++){
            const u=32+i*10,h=45-Math.abs(i)*4;
            plate(u-2,14,5,h-13,edge,steel);
            poly([u-4,h,u,h+10,u+4,h],edge);
          }
          plate(6,9,52,9,gold,brass);plate(14,32,36,5,steel,slate);
          for(const d of [-1,1]){
            rivet(32+d*20,13);
            poly([32,20,32+17*d,16,32+10*d,24,32+5*d,24,32,28],gold);
          }
          gem(32,18,10,'#ed4d6a');break;
        case 'spikes': case 'decoy':
          poly([3,40,18,31,60,37,60,49,46,57,3,51],ink);
          poly([5,40,18,33,58,37,46,45],iron);
          poly([5,41,46,46,46,55,5,50],slate);
          path([5,41,46,46,58,38],steel,1.8);
          for (const [x,y,h] of [[22,36,22],[37,37,30],[50,38,19],[15,41,20],[30,43,29],[43,44,21]]) {
            oval(x,y,6,2,ink); tooth(x,y-1,5,h);
          }
          for (const i of [0,1,2]) rivet(10+i*16,46+i*2,1.8);
          if(type==='decoy') { oval(44,40,12,12,ink); eye(44,40,.75,orange); }
          break;
        case 'web':
          for(let a=0;a<8;a++) {
            g.save(); g.translate(32,32); g.rotate(a*Math.PI/4+.13);
            line(0,0,27,0,slate,4).line(0,0,27,0,edge,2);
            for(const r of [9,16,24]) {
              const pts=[r,0,r*.75,r*.29,r*.707,r*.707];
              path(pts,slate,3.8).path(pts,r===16?edge:steel,1.8);
            }
            if(a%2===0) oval(24,-1,2,2,cream);
            g.restore();
          }
          gem(32,32,5,blue);
          break;
        case 'trapdoor':
          poly([5,38,22,19,58,24,44,47,5,43],ink);
          poly([5,42,44,46,58,23,58,31,44,54,5,49],slate);
          path([5,42,44,46,58,23],steel,3);
          poly([7,36,22,16,54,19,42,40],'#3e2e31').poly([15,40,26,20,53,24,42,43],ink);
          g.save();g.transform(1,.12,-.36,1,14,8);hatch(0,0,30,31);g.restore();
          path([25,34,25,29,30,30,30,35],gold,2);
          rivet(10,46,1.6);rivet(40,49,1.6);break;
        case 'cage': case 'gate':
          if(type==='gate') masonry();
          else {ring(32,9,5,5,gold,3); path([10,22,14,14,23,10,41,10,51,15,54,22],iron,4); }
          for(let i=-2;i<=2;i++) {
            const x=32+i*8,y=type==='gate'?42:54;
            rect(x-3,18,6,y-18,ink).rect(x-2,18,4,y-18,iron).rect(x-2,18,1.7,y-18,edge);
            if(type==='gate') poly([x-3,y,x,y+9,x+3,y],steel);
          }
          for(const y of type==='gate'?[17,32]:[16,49]){
            plate(11,y,42,6,steel,slate);
            for(const i of [0,1,2])rivet(16+16*i,y+3,1.7);
          }
          if(type==='cage'){plate(24,28,16,13,gold,brass);oval(32,33,2.4,2.4,ink);rect(31,33,2,6,ink);}
          break;
        case 'arrows':
          for (const [x,y,s] of [[7,8,.7],[22,9,.78],[8,23,1]]) {
            g.save(); g.translate(x,y); g.scale(s,s);
            poly([1,0,12,3,15,13,12,15,2,11],ink).poly([2,1,10,4,14,12,6,9],red);
            line(6,5,33,28,ink,6).line(6,5,33,28,wood,3).line(6,4,33,27,gold,1);
            poly([16,29,26,21,31,12,44,37],ink);
            poly([19,28,28,22,31,16,42,35],steel).poly([20,28,28,22,41,34],edge);
            poly([20,28,30,25,41,34],iron).line(20,21,24,17,cream,2);
            g.restore();
          }
          break;
        case 'fire': case 'k_forge':
          flame(33,50,1.04); flame(16,49,.55); flame(46,50,.6);
          for(const [x,y] of [[18,14],[44,11],[49,25]])spark(x,y,2,orange);
          plate(10,48,44,8,steel,slate);
          for(const x of [16,32,48])rivet(x,52,2);
          break;
        case 'eyes':
          eye(17,19,.65,orange);eye(47,17,.51,red);eye(32,39,1.24,orange);break;
        case 'portrait': case 'k_gallery':
          plate(12,6,40,52,gold,oak);plate(15,9,34,46,brass,ink);
          poly([18,53,19,44,28,38,36,37,45,43,47,53],red);
          poly([23,40,38,41,31,53],cream);skull(32,29,.84);
          poly([18,19,17,10,26,16,32,9,37,15,45,10,43,20],brass);
          line(19,19,43,19,gold,2);gem(32,16,3,red);
          for(const x of [14,50])for(const y of [8,56])rivet(x,y,2.6);
          break;
        case 'mirror':
          for(const x of [13,51]){path([x,47,x,19,x+(x<32?-4:4),16],gold,3);rivet(x,45);}
          oval(32,31,18,25,ink).ring(32,31,16,23,gold,3).oval(32,31,14,21,'#516481');
          poly([19,27,32,11,39,13,19,38],blue).poly([23,45,45,24,45,29,25,48],steel);
          path([39,14,30,26,34,32,25,43],ink,2).path([33,32,38,35,42,31],ink);
          eye(33,32,.45,lilac);gem(32,8,5,lilac);gem(32,54,4,lilac);break;
        case 'creak': case 'falsedoor':
          masonry(); hatch(17,21,22,34);rivet(36,38,2.1);
          if(type==='creak') {
            for(let i=1;i<4;i++)P.arc(42,34,4*i+.5,-.88,.75,cream,2);
          }else {
            poly([27,15,46,15,50,24,50,50,27,50],'#22192e');
            path([31,22,36,18,42,19,45,23,44,28,37,32,37,36],lilac,4);gem(37,43,3,edge);
          }break;
        case 'bones': case 'k_ossuary':
          for(const d of [-1,1]){
            const a=32+21*d,b=32-21*d;line(a,20,b,51,oak,7);line(a,19,b,50,gold,4);
            for(const [x,y] of [[a,19],[b,50]])oval(x-2,y+2,4,4,'#c7ae88').oval(x+2,y-2,4,4,cream);
          }
          skull(32,27,1.24);break;

        case 'coffin': case 'k_graveyard':
          g.translate(32,32);g.rotate(.26);
          poly([-10,-26,9,-26,18,-16,13,27,-11,27,-18,-16],ink);
          poly([-10,-26,7,-26,14,-16,8,24,-10,24,-16,-16],wood);
          poly([-8,-23,5,-23,11,-15,6,21,-8,21,-13,-15],oak);
          path([-10,-26,-16,-16,-10,24,8,24],gold,1.8);
          rect(-3,-20,4,30,gold).rect(-10,-13,18,4,gold);
          rect(-2,-20,1,29,cream).rect(-10,-13,18,1,cream);gem(-1,-11,3,red);
          plate(-11,15,20,5,steel,slate);rivet(-6,17,1.5);rivet(5,17,1.5);
          break;
        case 'powder':
          oval(32,49,16,7,slate);
          poly([16,21,48,21,51,35,48,52,16,52,13,35],oak);
          for(const x of [18,25,32,39,46])path([x,21,x+(x-32)*.18,35,x,51],wood,2);
          for(const y of [20,44]){plate(14,y,36,6,steel,slate);rivet(18,y+3,1.5);rivet(45,y+3,1.5);}
          oval(32,20,18,5,steel).oval(32,20,15,3,oak).oval(32,20,7,2,ink);
          path([32,19,30,12,35,7,43,9],gold,3);spark(44,10,6,orange);spark(44,10,3,cream);
          skull(32,35,.58);break;
        case 'mimic':
          plate(10,32,44,21,brass,oak);
          for(let x=14;x<51;x+=9)tooth(x,39,4,8);
          g.save();g.translate(6,17);g.rotate(-.16);
          plate(0,0,45,14,wood,oak);
          for(const x of [4,35])plate(x,-2,6,17,gold,brass);
          eye(23,7,.54,orange);
          for(let x=3;x<44;x+=8)poly([x,14,x+4,23,x+7,14],cream);g.restore();
          path([26,38,38,40,47,37,54,30,57,34],red,6);
          path([28,37,38,39,47,36],orange);
          plate(10,48,44,6,gold,brass);break;
        case 'musicbox': case 'k_nursery':
          plate(9,36,39,19,wood,oak);plate(8,33,40,6,gold,brass);
          plate(14,42,29,8,gold,ink);for(let x=16;x<=38;x+=5)rect(x,43,3,6,cream);
          path([48,45,54,45,54,40,60,40],brass,3);rivet(58,40);
          path([20,25,20,14,42,7,42,19],cream,4);line(22,18,41,12,cream,2);
          oval(15,26,7,4.7,gold);oval(37,21,7,4.7,gold);spark(51,19,4,lilac);break;
        case 'pendulum':
          g.translate(34,8);g.rotate(.22);plate(-3,-1,6,31,steel,iron);rivet(0,1,5);
          g.beginPath();g.arc(0,16,33,.52,Math.PI-.52);g.arc(0,24,22,Math.PI-.25,.25,true);
          g.closePath();g.fillStyle=steel;g.fill();g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();
          P.arc(0,16,32,.58,Math.PI-.58,edge,2.4);P.arc(0,16,28,.8,Math.PI-.8,iron,2);
          gem(0,33,5,red);break;
        case 'snare': case 'bait':
          oval(32,39,27,15,ink).ring(32,39,24,12,iron,5).ring(32,37,25,12,edge,2);
          for(let i=-2;i<=2;i++) tooth(32+i*9,27+i*i,4,11);
          oval(32,37,14,6,brass).oval(32,36,12,5,gold);
          if(type==='bait') {
            for(let i=0;i<5;i++)coin(33,34-4*i,1.6);
            spark(39,14,5,cream);
          }
          for(let i=-2;i<=2;i++) tooth(32+i*9,51-i*i,4,12);
          for(const x of [9,55])rivet(x,37,3.8);break;
        case 'miasma': case 'flood': case 'oilslick':
          oval(32,46,26,9,ink).ring(32,46,24,8,steel,2.5);
          if(type==='oilslick'){
            poly([32,6,46,29,46,39,40,45,25,45,19,39,19,29],lilac);
            poly([32,9,45,31,43,39,38,43,26,43,21,38,21,30],ink);
            path([25,34,25,29,30,20],edge,2); path([35,40,41,37,41,33],iron,2);
          }else if(type==='miasma'){
            for(const [x,y,s] of [[15,29,8],[42,26,11],[27,21,13],[25,34,9],[39,35,8]])oval(x,y,s,s,'#669074');
            for(const [x,y,s] of [[15,27,6],[42,23,9],[28,19,11]])oval(x,y,s,s,mint);
            skull(30,26,.76);oval(47,11,3,3,mint);oval(18,43,3,2,mint);oval(8,18,2,2,mint);
          } else {
            for (const x of [11,23,34,45]) {
              const y= x===34?11:21;
              poly([x,46,x+2,29,x-4,y,x+7,y+7,x+12,44],'#518ab1');
              path([x+3,41,x+4,29,x-2,y],blue,3);
            }
            path([9,46,20,44,32,48,43,43,52,46],edge,2);
            for(const [x,y] of [[14,15],[24,10],[45,18],[52,30]])oval(x,y,2,3,blue);
          }
          break;
        case 'bolt':
          ring(32,31,18,18,'#536890',4).ring(32,31,22,22,steel);
          for(const x of [9,55])gem(x,31,4,blue);
          poly([34,4,47,4,34,24,49,24,19,61,28,36,13,36],blue);
          poly([35,5,41,5,27,28,42,28,24,51,31,33,19,33],edge);break;
        case 'bell':
          ring(32,10,6,6,gold,3);oval(32,49,7,8,wood);
          poly([6,47,15,35,18,20,26,12,38,12,46,20,49,35,58,47],oak);
          poly([9,44,16,34,19,21,26,12,33,12,41,20,43,34,51,44],brass);
          poly([15,40,20,34,22,20,26,14,31,14,28,22,26,35,23,40],gold);
          path([17,35,32,37,47,35],gold,2);plate(7,43,50,6,gold,wood);gem(32,24,4,red);break;
        case 'tar':
          ring(32,28,22,20,iron,3);
          oval(32,36,22,20,slate);oval(29,35,14,17,iron);oval(34,36,12,15,slate);
          oval(32,27,24,8,steel);oval(32,27,21,6,ink);
          for(const [x,y] of [[22,23],[32,20],[39,26]])oval(x,y,4,3,orange);
          path([18,30,26,32,39,31,48,29,50,41,54,48],red,5);
          path([20,29,33,31,47,28,50,41],orange,2);spark(42,16,3,gold);break;
        case 'loot':
          for(const [x,n] of [[38,8],[21,5],[45,3]])for(let i=0;i<n;i++) coin(x,49-i*4,1.68);
          spark(32,13,6,cream);spark(15,22,4,gold);break;
        case 'lpotion': case 'k_lab': case 'acid':
          {
            const c=type==='lpotion'?red:mint;
            oval(32,38,17,18,'#314361');ring(32,38,17,18,steel,3);plate(26,11,12,16,edge,'#45627d');
            oval(32,41,14,13,c);oval(32,32,13,4,c);oval(30,32,10,3,'#fff2c552');
            plate(27,6,10,9,wood,oak);plate(23,13,18,6,edge,steel);
            path([20,39,21,33,24,29],edge,2);oval(23,44,2,2,edge);
            if(type==='lpotion'){rect(30,35,5,14,cream);rect(26,39,13,5,cream);}
            else {oval(35,42,3,3,cream);oval(39,36,1.5,1.5,cream);}
          }break;
        // A hero's own things, one silhouette for each kind of gear.
        case 'gear_weapon':
          g.translate(33,31);g.rotate(.72);
          poly([-6,10,-6,-20,0,-30,6,-20,6,10],ink);
          poly([-4,10,-4,-19,0,-27,4,-19,4,10],steel).poly([-4,10,-4,-19,0,-27,0,10],edge);
          line(0,-20,0,8,iron,1.4);
          plate(-13,9,26,5,gold,brass);rivet(-12,11.5,2.2);rivet(12,11.5,2.2);
          plate(-3,15,6,12,wood,oak);line(-3,19,3,17,gold,1.4).line(-3,24,3,22,gold,1.4);gem(0,30,4,red);break;
        case 'gear_armor':
          poly([8,17,20,8,27,13,37,13,44,8,56,17,52,29,47,28,48,52,32,59,16,52,17,28,12,29],ink);
          poly([10,18,20,10,27,16,32,17,32,56,18,50,19,26,13,27],steel);
          poly([54,18,44,10,37,16,32,17,32,56,46,50,45,26,51,27],iron);
          poly([12,18,20,11,24,14,18,22],edge).line(32,18,32,55,slate,2);
          path([20,36,26,40,32,41,38,40,44,36],slate,2).path([20,44,26,48,32,49,38,48,44,44],slate,2);
          path([22,28,28,32,32,32],edge,1.6);
          rect(17,49,30,4,brass).rect(17,49,30,1,gold);gem(32,26,4.5,blue);
          rivet(16,20,2);rivet(48,20,2);break;
        case 'gear_boots':
          for(const [x,y] of [[24,-4],[0,3]]){
            g.save();g.translate(x,y);
            poly([8,8,23,8,23,38,36,45,37,54,7,54],ink);
            poly([10,12,21,12,21,40,33,46,34,49,10,49],wood).poly([10,12,14,12,14,49,10,49],'#d19562');
            poly([18,12,21,12,21,40,27,43,18,42],oak);
            plate(8,9,15,6,cream,gold);rect(9,50,27,3,slate);
            line(15,27,21,29,gold,2).line(15,34,21,36,gold,2);rivet(13,42,1.7);
            g.restore();
          }break;
        case 'gear_bomb':
          oval(30,39,20,20,ink).oval(30,39,18,18,slate).oval(27,36,13,13,iron).oval(31,41,14,14,slate);
          oval(22,30,4,5,edge).oval(28,27,1.6,1.6,cream);
          g.save();g.translate(41,24);g.rotate(.75);plate(-6,-6,12,8,steel,iron);g.restore();
          path([44,20,47,14,53,15],ink,5).path([44,20,47,14,53,15],gold,2.4);
          flame(54,16,.4);spark(57,7,3,cream);break;
        case 'gear_charm':
          poly([32,4,52,12,50,36,32,58,14,36,12,12],ink);
          poly([32,7,49,14,47,35,32,54,17,35,15,14],gold);
          poly([32,12,45,17,43,33,32,48,21,33,19,17],'#3b5487').poly([32,12,32,48,21,33,19,17],'#5580bb');
          path([32,17,32,37],cream,3).path([25,24,39,24],cream,3);
          rivet(32,7,2.4);path([17,17,16,30],cream,1.4);break;
        case 'gear_amulet':
          path([12,6,16,24,32,35,48,24,52,6],ink,6).path([12,6,16,24,32,35,48,24,52,6],gold,3);
          for(const [x,y] of [[14,15],[21,28],[43,28],[50,15]])rivet(x,y,2.3);
          oval(32,44,15,15,ink).oval(32,44,13,13,brass).ring(32,44,11,11,gold,2);
          gem(32,44,8.5,lilac);spark(47,34,4,cream);break;
        case 'gear_lantern':
          ring(32,10,8,7,ink,5).ring(32,10,8,7,gold,2.5);
          poly([18,22,32,12,46,22],ink).poly([21,21,32,14,43,21],brass);
          rect(18,22,28,29,ink).rect(20,24,24,25,'#7b3b22');flame(31,47,.72);
          for(const x of [19,31,43])rect(x,22,2,28,steel);
          plate(15,20,34,5,gold,brass);plate(14,49,36,7,gold,brass);rivet(20,52,1.7);rivet(44,52,1.7);break;
        case 'gear_crowbar':
          g.translate(32,33);g.rotate(.62);
          path([0,25,0,-15,4,-24,13,-25,17,-18],ink,10).path([0,25,0,-15,4,-24,13,-25,17,-18],iron,6);
          path([-1.5,25,-1.5,-15,3,-25,12,-26],edge,2);
          poly([13,-18,17,-10,21,-18],ink).poly([-5,22,5,22,7,31,0,28,-7,31],ink).poly([-3,23,3,23,4,28,0,26,-4,28],steel);
          rect(-4,2,8,13,red).rect(-4,5,8,2,gold).rect(-4,11,8,2,gold);break;
        case 'loot2': case 'loot3': case 'lcursed':
          {
            const c=type==='loot2'?blue:type==='loot3'?gold:lilac;
            hatch(9,22,46,29);
            for(const x of [13,45])plate(x,20,6,32,cream,brass);
            gem(32,36,9,c);spark(43,13,6,c);spark(20,15,4,cream);
            if(type==='lcursed')eye(32,35,.57,lilac);
            if(type==='loot3')poly([22,17,20,7,27,12,32,4,36,12,44,7,42,17],gold);
          }break;
        case 'crate':
          g.translate(31,32);g.rotate(-.08);
          hatch(-21,-18,42,38);
          for(const d of [-1,1]) {
            line(-16,14*d,16,-14*d,ink,8);
            line(-16,14*d,16,-14*d,wood,6);
            line(-17,14*d-2,15,-14*d-2,brass,2);
          }
          for(const x of [-16,16])for(const y of [-14,14])rivet(x,y);
          break;
        case 'rune': case 'howl':
          poly([16,54,13,16,24,6,43,9,49,21,49,54],ink);
          poly([17,53,14,16,25,7,43,10,46,22,47,53],iron);
          poly([16,16,25,7,42,10,34,16],steel);
          poly([34,16,42,10,46,22,47,53,38,53],slate);
          if(type==='rune') {
            path([26,44,26,19,36,25,19,34],ink,6);
            path([26,44,26,19,36,25,19,34],blue,3);
            spark(39,16,4,cream);
          } else {
            oval(26,35,6,11,ink).oval(40,39,3,6,ink);
            for(let i=0;i<2;i++)P.arc(32,32,21+i*6,-.6,.6,blue,2).arc(32,32,21+i*6,2.54,3.74,blue,2);
          }
          plate(12,50,40,5,steel,slate);break;
        case 'shackles':
          for(const d of [-1,1]){
            for(let i=0;i<4;i++)ring(32+d*4*i,15+i*6,3.5,5,i%2?steel:iron,2.6);
            ring(32+d*15,42,10,10,iron,6).ring(32+d*15,41,11,11,edge,2);
            rivet(32+d*19,33,3);
          }
          plate(26,8,12,10,gold,brass);break;
        case 'altar':
          plate(12,33,40,18,wood,'#652632');plate(8,27,48,7,gold,brass);
          plate(8,50,48,5,steel,slate);gem(32,41,5,gold);
          for(const x of [15,49]){rect(x-3,17,6,10,cream);flame(x,16,.29);}
          skull(32,22,.55);break;
        case 'veil':
          plate(8,8,48,5,gold,brass);
          for(const d of [-1,1]){
            g.save();g.translate(32,14);g.scale(d,1);
            poly([0,0,20,0,17,23,22,39,10,39,13,22,6,16],'#896dad');
            path([6,1,13,17,16,22,14,37],lilac,2);line(10,21,20,23,gold,4);
            g.restore();
          }
          eye(32,34,.5,lilac);break;
        case 'fortify':
          for(const x of [9,27,45])plate(x,12,11,14,edge,iron);
          for(let i=0;i<3;i++)for(let j=0;j<3;j++)plate(9+j*16-(i%2?4:0),25+i*10,15,9,steel,iron);
          poly([20,23,31,19,44,23,42,39,31,48,22,39],gold);
          poly([23,25,31,22,40,25,39,37,31,44,25,37],slate);
          gem(31,33,5,edge);break;
        case 'dig': case 'demolish':
          g.translate(34,24);g.rotate(.66);
          plate(-3,-8,6,47,gold,oak);
          if(type==='dig') {
            poly([-24,10,-16,-2,-6,-7,7,-7,17,-2,24,10,9,3,-8,3],steel);
            path([-23,8,-14,-2,-5,-5,6,-5,16,-1],edge,2);
          } else {
            plate(-19,-8,38,16,steel,iron);
            for(const x of [-18,11])plate(x,-10,7,20,edge,steel);
          }
          plate(-5,-9,10,16,gold,brass);rivet(0,-2);g.rotate(-.66);
          spark(-15,20,5,type==='dig'?gold:orange);
          break;
        case 'tunnel': case 'secret':
          masonry();
          if(type==='tunnel') {
            line(21,36,43,36,cream,5);path([35,28,44,36,35,44],cream,4);
          } else {
            for(const x of [18,32])for(let y=21;y<=48;y+=9)plate(x,y,13,8,steel,slate);
            eye(32,34,.88,lilac);
          }
          break;
        case 'upgrade':
          for(let i=0;i<2;i++) {
            const y=9+i*19;
            poly([11,y+17,32,y,53,y+17,53,y+29,32,y+13,11,y+29],i?brass:gold);
            path([11,y+17,32,y,53,y+17],i?gold:cream,2);
          }
          break;
        case 'expand':
          g.imageSmoothingEnabled=false;
          g.drawImage(ydExpansionIcon(),0,0,64,64);
          break;
        case 'move':
          for(let i=0;i<4;i++) {
            g.save();g.translate(32,32);g.rotate(Math.PI*.5*i);
            const c=blue;
            rect(-2,-19,4,14,c);poly([0,-27,-9,-16,9,-16],c);
            g.restore();
          }
          gem(32,32,5,edge);
          break;
        case 'r_gears':
          for(const [x,y,r] of [[22,36,15],[46,19,9]]) {
            for(let i=0;i<8;i++){
              g.save();g.translate(x,y);g.rotate(i*.785);plate(-r*.21,-r*1.3,r*.42,9,gold,brass);g.restore();
            }
            ring(x,y,r*.7,r*.7,brass,r*.7).ring(x,y,r*.88,r*.88,gold,2).ring(x,y,r*.4,r*.4,cream,1);
          }
          break;
        case 'r_fog': case 'r_swamp':
          if(type==='r_swamp') {
            for(let i=0;i<3;i++){const x=17+i*13,y=16+(i%2)*7;
              path([x,47,x-1,y+10,x+1,y],mint,2);line(x,y-5,x,y+7,brass,5);
              poly([x,43,x+2,33,x+11,26],mint);
            }
          }
          for(let i=0;i<3;i++){
            const y=type==='r_fog'?20+i*11:41+i*6;
            path([8+i*2,y,23,y-3,36,y,54-i*3,y-3],type==='r_fog'?edge:mint,type==='r_fog'?5:3);
          }
          break;
        case 'r_grotto':
          for(const [x,a,k] of [[14,-.27,.64],[44,.42,.65],[30,.18,1]]){
            g.save();g.translate(x,54);g.scale(k,k);g.rotate(a);
            poly([0,0,-12,-30,-7,-47,7,-36,10,-3],lilac);
            poly([0,0,-12,-30,-7,-47,-3,-33],edge);
            poly([0,0,-3,-33,7,-36,10,-3],'#66547d');g.restore();
          }
          spark(44,14,5,cream);break;
        case 'r_ice':
          // A six-point frost rune, distinct from the grotto's purple shards.
          for(let i=0;i<6;i++) {
            g.save();g.translate(32,32);g.rotate(i*Math.PI/3);
            rect(-2,-24,5,23,blue).rect(-2,-24,2,23,edge);
            for(const d of [-1,1])line(0,-12,d*7,-19,edge,4);
            g.restore();
          }
          gem(32,32,8,steel);break;
        case 'r_hush':
          for(const r of [12,22])P.arc(20,33,r,-1,1,steel,4);
          line(13,52,49,11,ink,9);line(13,52,49,11,cream,4);
          break;
        case 'r_haven':
          plate(8,29,6,25,gold,brass);plate(8,41,48,13,gold,oak);
          rect(15,35,39,9,red).oval(21,35,9,5,cream);
          spark(36,18,8,gold);spark(20,16,4,cream);
          break;
        case 'r_crypt':
          masonry();skull(32,34,1);plate(17,49,30,7,steel,iron);break;
        case 'k_abyssgate':
          masonry();eye(32,32,.91,red);flame(33,50,.29);break;
        case 'k_armory':
          for(const d of [-1,1]) {
            g.save();g.translate(32,33);g.rotate(.72*d);
            poly([-5,8,-4,-23,0,-32,5,-21,5,7],steel);
            poly([-5,8,-4,-23,0,-32,0,8],edge);
            plate(-2,9,5,15,wood,oak);plate(-11,6,22,4,gold,brass);rivet(0,24,3);
            g.restore();
          }
          break;
        default: {
          // Existing prop art is shared with the cards. Recompose only its subject.
          if (MONSTERS[type] && typeof ydActor==='function') {
            ydActor(g,type,32,58,48,1,{seed:ART.hash(type),pose:'idle',t:.32,light:.97});
          } else {
            const draw=ART.EL[type]; if(!draw)return null;
            const post=[];P.after=f=>post.push(f);
            g.scale(1.65,1.65);draw(P,19,31);post.forEach(f=>f());
          }
        }
      }
      return P.c;
    });
  }
  function ydExhibit(g,type,x,y,size,clock=0) {
    const cutout=ydMiniature(type,YD_PORTRAIT_SIDE);
    if(!cutout)return false;
    g.save();g.translate(x,y);
    g.imageSmoothingEnabled=size<cutout.width;
    g.drawImage(cutout,-size/2,-size/2,size,size);
    if(clock && !reduceMotion) {
      // A tiny moving highlight, kept inside the glass.
      g.scale(size/64,size/64);
      const a=Math.sin(clock*1.65+ART.hash(type));
      if(a>.72) {
        g.globalAlpha*=(a-.72)*3.1;g.fillStyle='#ffedcd';
        g.fillRect(-15,-12,7,1);g.fillRect(-12,-16,1,9);
      }
    }
    g.restore();
    return true;
  }

  // Integer details are inked at the target size. In particular the
  // needle tips and arrow fletching disappear in a smaller prop render.
  function ydTrayAccents({g,rect,px},type) {
    const dark='#09090b', slate='#33475a', iron='#6f9aa8', steel='#a9d4da', frost='#e6e1d6',
      bronze='#7a5432', gold='#c4a052', amber='#ffb35c', ivory='#fff1c8', blood='#8c1a24', ruby='#cc3640';
    const clear=()=>g.clearRect(0,0,64,32);
    function star(x,y){
      rect(x-1,y,3,1,gold).rect(x,y-2,1,5,amber).px(x,y,ivory);
    }
    const stud=(x,y)=>rect(x,y,2,2,bronze).px(x,y,ivory).px(x+1,y,gold);
    switch(type){
      case 'spikes':{
        clear();
        // Uneven serrations, cold along the light side, red on the tallest tip.
        rect(19,20,26,8,dark).rect(20,21,24,6,slate).rect(20,22,24,1,iron);
        for(const x of [21,31,41])stud(x,24);
        for(const [x,y,h] of [[23,18,11],[32,17,15],[41,19,12],[27,22,13],[37,22,11]]){
          for(let i=0;i<h;i++){
            const v=Math.floor(i*3.4/h);
            rect(x-v-1,y-h+i,3+v*2,2,dark);
          }
          for(let i=0;i<h;i++){
            const v=Math.floor(i*3.4/h),u=y-h+i;
            rect(x-v,u,v*2+1,1,slate).rect(x-v,u,v+1,1,steel);
            px(x-v,u,i<h*.8?frost:iron);
            if(i%4===0)px(x,u,iron);
          }
          px(x,y-h,ivory).rect(x-2,y,5,1,iron).px(x-2,y,frost);
        }
        px(32,3,ruby).rect(32,4,1,2,blood).px(33,6,blood).px(31,5,ruby);break;
      }
      case 'arrows':{
        clear();
        for(const [x,y,n] of [[17,3,9],[29,3,7],[20,12,10]]){
          for(let j=0;j<n;j++){
            rect(x+j,y+j,2,3,bronze).px(x+j+1,y+j,gold);
            if(j<5)px(x+j+2,y+j,j===3?ivory:ruby).px(x+j,y+j+2,j===3?ivory:blood);
          }
          // Barbed tips. Leave a dark notch where socket meets shaft.
          const a=x+n,b=y+n;
          for(let i=0;i<8;i++){
            const start=Math.floor(i*.57)-2;
            rect(a+i,b+start,1,i-start,iron).px(a+i,b+start,steel);
            rect(a+start,b+i,i-start,1,slate).px(a+start,b+i,iron);
            px(a+i,b+i,frost);
          }
          for(let j=-1;j<3;j++){
            px(a-2,b+j,dark).px(a+j,b-2,dark);
          }
          px(a+8,b+8,ivory);
        }
        break;
      }
      case 'fire':
        for(const [x,y] of [[30,24],[26,22],[36,23]])rect(x,y-3,2,4,amber).rect(x,y-1,1,2,ivory);
        px(21,8,amber).px(20,7,ruby).px(39,7,ivory).px(40,5,amber).px(32,3,ruby);break;
      case 'web':
        px(32,15,ivory).px(31,16,steel).px(33,16,iron);
        for(const [x,y] of [[20,7],[42,8],[26,26]])px(x,y,ivory);
        break;
      case 'loot':case 'loot3':case 'bait':star(39,6);break;
      case 'lpotion':case 'acid':
        rect(27,16,1,4,ivory).px(28,15,ivory).px(38,23,iron);break;
      case 'alarmplate':
        px(32,10,ivory).rect(30,12,1,3,ivory).rect(28,16,8,1,amber);break;
      case 'returngate':
        rect(30,8,2,2,ivory).px(31,7,frost).px(32,6,ruby).px(33,10,blood);break;
      case 'powder':
        star(38,5);px(40,7,amber).px(35,4,ivory);break;
      case 'bolt':
        star(43,13);px(27,9,ivory).px(25,11,steel);break;
      case 'mimic':
        px(26,12,ruby).px(28,11,ivory);break;
      case 'flood':
        for(const [x,y] of [[23,11],[33,7],[39,13]])px(x,y,frost).px(x-1,y-1,steel);
        break;
    }
  }

