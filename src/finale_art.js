  // End plates. Integer scanlines keep the chisel marks sharp even on a
  // scaled phone canvas. Nothing here consumes a run's random stream.
  function ydFinalArt(kind) {
    const canvas=document.createElement('canvas'), W=192,H=80;
    canvas.className='rf-art';
    canvas.setAttribute('aria-hidden','true');
    canvas.width=W;canvas.height=H;
    const c=canvas.getContext('2d',{alpha:false});
    const ink='#090914',deep='#181521',gold='#e0a155',ivory='#ffebb3',ruby='#ec4650';
    const win=kind==='win',hunger=kind==='hunger',quit=kind==='quit',theft=kind==='theft';
    const entry=theft||quit,cx=theft?122:96;
    let seed=7123;
    const dice=(n)=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n)|0;
    const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.round(x),Math.round(y),w,h)};
    function stroke(t,points,n=1){
      for(let i=2;i<points.length;i+=2){
        const x=points[i-2],y=points[i-1],u=points[i]-x,v=points[i+1]-y,d=Math.max(Math.abs(u),Math.abs(v),1);
        for(let j=0;j<=d;j++)box(x+j*u/d,y+j*v/d,n,n,t);
      }
    }
    function shape(t,p){
      const ys=p.filter((_,k)=>k%2);
      for(let y=Math.min(...ys),end=Math.max(...ys);y<=end;y++){
        const xs=[];
        for(let i=0;i<p.length;i+=2){
          const j=(i+2)%p.length,a=p[i+1],b=p[j+1];
          if((a<=y&&y<b)||(b<=y&&y<a))xs.push(Math.round(p[i]+(p[j]-p[i])*(y-a)/(b-a)));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length-1;i+=2)box(xs[i],y,xs[i+1]-xs[i]+1,1,t);
      }
    }
    function light(x,y,r,t){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,t);g.addColorStop(1,t.slice(0,7)+'00');
      box(x-r,y-r,r*2,r*2,g);
    }
    function star(x,y,t=ivory){box(x,y-2,1,5,t);box(x-1,y,3,1,t)}
    function shard(x,y,r){
      light(x,y,r*(r>10?1.7:3),r>10?'#fd373f8a':'#ec244ac0');
      c.save();c.translate(x,y);
      shape('#791833',[0,-r,-r+2,0,0,r,r-2,0]);
      shape('#cd223e',[0,-r,-r+2,0,0,r]);
      shape('#ff655e',[0,-r,-r+2,0,0,-2,r-2,0]);
      shape('#ff9981',[0,-r,-r+2,0,0,-2]);
      shape('#ff434b',[-r+4,0,0,-3,r-4,0,0,r-2]);
      stroke('#ffdab0',[-r+2,0,0,-r,r-2,0]);stroke('#ffa475',[0,-r+1,0,-3,r-3,0]);
      stroke('#ff7470',[0,r-1,0,-1]);star(-2,-2,'#fff6de');c.restore();
    }
    box(0,0,W,H,ink);
    for(let i=0;i<9;i++){
      for(let x=i%2?-13:0;x<W;){
        const w=17+dice(12),y=i*8-2;
        box(x,y,w-1,7,['#24212d','#211f2d','#191827','#151425'][dice(4)]);
        box(x+1,y,w-4,1,'#332e3a');box(x,y+5,w-1,2,'#0908154d');
        box(x+2+dice(9),y+dice(7),2+dice(4),1,'#08071354');
        x+=w;
      }
    }
    // Deep jambs and alternating voussoirs around the exit.
    if(entry){
      const sky=theft?'#91bfc9':'#ffd489',edge=theft?'#597492':'#886141';
      const r=theft?30:24;
      box(cx-r-7,35,2*r+15,29,deep);
      for(let y=34;y<65;y+=6)for(const d of [-1,1]){
        const x=cx+d*(r+4)-3;
        box(x,y,7,5,'#4e4250');box(x,y,7,1,'#756267');box(x+3-d*3,y,1,5,sky);
      }
      for(let i=0;i<15;i++){
        const p=(a,d)=>[Math.round(cx-d*Math.cos(a)),Math.round(35-d*Math.sin(a))];
        const a=i*Math.PI/15,b=a+.185;
        shape(i%2?'#494050':'#574749',[...p(a,r),...p(a,r+8),...p(b,r+8),...p(b,r)]);
        stroke(sky,[...p(a,r),...p(b,r)]);
      }
      for(let y=-r;y<=28;y++){
        const w=y<0?Math.round(Math.sqrt(r*r-y*y)):r;
        box(cx-w,35+y,2*w+1,1,edge);
      }
      light(cx,43,r+6,sky);
      light(cx,50,24,theft?'#def6f8':'#fff4c2');
      for(let i=0;i<5;i++){
        const x=cx-r+3+dice(2*r-10),y=38+dice(16);
        box(x,y,6,64-y,edge);shape(edge,[x-1,y,x+2,y-9,x+6,y]);
      }
      for(let x=cx-r;x<cx+r;x++){
        const d=Math.abs(x-cx);
        box(x,Math.round(52+d*.32),1,15,deep);
      }
      for(const d of [-1,1])shape('#131426',[cx+d*r,26,cx+d*r,64,cx+d*8,64,cx+d*8,52,cx+d*17,50]);
    }else{
      light(96,39,80,hunger?'#822638':'#af5a27');
      // Raking light from the coronation vault.
      for(let i=-6;i<=6;i++){
        const x=96+i*16;
        shape(hunger?'#5c17252a':'#ffe0941c',[x-4,0,x+5,0,96+i*5,50]);
      }
    }
    for(const d of [-1,1]){
      c.save();c.translate(96,0);c.scale(d,1);
      const post=theft&&d===1?73:57;
      for(const s of [post,89]){
        box(s-5,0,15,67,ink);
        box(s-3,0,10,64,'#252537');box(s-3,0,2,64,'#4b4352');
        box(s+1,0,1,64,'#141521');box(s+4,0,2,64,'#191a28');
        for(const y of [2,8,50,56,60]){
          box(s-6,y,16,6,ink);box(s-6,y,15,4,'#423741');box(s-6,y,14,1,'#705251');
        }
      }
      stroke('#080815',[25,-1,35,8,49,13,64,16,81,12],2);
      for(let x=28;x<80;x+=4)box(x,15-Math.round((x-61)**2/71),2,1,'#62515d');
      if(!hunger){
        box(post-8,34,10,3,'#100d17');box(post-6,31,3,10,'#4e372b');
        shape('#9b6732',[post-10,32,post-1,32,post-5,36]);
        light(post-6,28,21,'#ff7c2d7a');
        shape('#ff9f3c',[post-9,32,post-9,26,post-7,29,post-5,21,post-3,30,post-2,27,post-3,32]);
        box(post-7,28,3,4,ivory);
      }
      c.restore();
    }
    box(0,64,W,16,'#15141e');
    for(let y=64;y<80;y+=4)for(let x=-dice(24);x<192;x+=31){
      box(x,y,30,3,'#24202b');box(x+1,y,18+dice(11),1,'#493739');
    }
    if(entry){
      shape(theft?'#6ea7c170':'#ffe49986',[cx-9,63,cx+8,63,cx+23,80,cx-31,80]);
      for(let y=63;y<79;y+=3)box(cx-10-dice(4),y,17+dice(10),1,theft?'#afe6f4a8':'#ffce87bf');
    }
    if(theft){
      // A runner leans into the doorway, stealing a look over one shoulder.
      shape(ink,[79,44,69,57,51,55,49,61,72,65,91,54,104,57,113,68,122,67,120,63,116,62,107,49,96,44]);
      stroke('#995460',[71,62,84,53,92,50]);stroke('#8da6b6',[96,45,106,49,115,61]);
      shape(ink,[87,29,69,26,52,32,34,28,45,38,27,40,52,47,43,51,67,48,53,54,76,51,98,36]);
      shape('#602340',[87,31,69,28,53,34,40,32,52,39,41,41,65,43,55,47,77,43]);
      stroke('#db4f55',[84,29,68,26,53,32,40,30]);stroke('#a7344a',[76,36,63,40,53,39]);
      shape('#161323',[75,48,84,27,101,21,107,22,101,33,96,43,100,47,96,51]);
      shape('#363343',[80,45,86,30,94,26,97,30,90,45]);
      stroke('#ae7441',[79,43,95,46,99,44],3);box(90,45,4,3,gold);
      shape('#171725',[85,30,83,17,92,11,101,11,109,18,107,28,100,33]);
      shape('#494151',[85,27,85,18,92,13,101,13,106,17,96,16,89,20]);
      shape(ink,[91,21,102,18,106,21,103,29,97,31,91,27]);
      stroke('#bacfd6',[92,11,102,11,109,18,107,27]);
      stroke(ivory,[94,23,97,24]);box(102,22,2,2,ivory);
      stroke('#a13b46',[85,28,98,33,104,31],3);stroke('#f08559',[96,32,104,31]);
      stroke(ink,[83,31,74,40,65,36],6);stroke('#785357',[84,32,77,39,71,38]);
      stroke('#7e4750',[74,55,80,51,87,51]);
      stroke('#4e3748',[50,57,65,58,74,56]);
      stroke('#9d6d5f',[78,45,95,48]);box(88,45,4,4,'#352438');box(89,45,2,2,gold);
      stroke('#604b64',[52,43,59,45,74,42]);
      stroke('#ba644d',[95,26,99,27,105,24]);box(99,28,3,2,'#682939');
      shard(114,34,9);
      stroke(ink,[98,33,102,42,115,40],5);stroke('#ef7967',[101,39,104,42,114,40]);
      box(111,39,6,3,'#6b3848');box(114,38,3,2,'#ffbe80');
      for(let i=0;i<16;i++)box(40+dice(39),65+dice(5),1+dice(5),1,'#895760');
    }else if(quit){
      shape('#080811b0',[89,61,101,61,94,80,61,80]);
      stroke(ink,[93,49,94,62],3);stroke(ink,[99,49,101,60],3);
      shape(ink,[95,31,102,33,107,46,100,51,96,55,95,52,89,57,80,54,87,47,88,36]);
      shape('#512837',[91,37,96,34,98,40,93,50,82,54,89,45]);
      shape(ink,[91,33,89,26,94,23,101,22,103,28,101,34]);
      stroke('#ffc367',[90,26,94,22,101,22]);stroke('#cb7547',[91,33,95,35,102,34]);
      stroke('#301d22',[108,26,107,62],2);box(107,25,4,5,'#643932');box(108,24,2,3,ruby);
      stroke('#d28c52',[104,38,106,44,109,44]);
      light(100,16,28,'#ffe0854a');
    }else if(hunger){
      // Withered vessels run all the way through the masonry.
      for(const d of [-1,1]){
        c.save();c.translate(96,0);c.scale(d,1);
        for(let j=0;j<7;j++){
          let x=9,y=37+dice(14);
          const points=[x,y];
          while(x<100){
            x+=7+dice(9);y+=(j-3)*3+dice(19)-10;
            points.push(x,y);
            stroke('#451c34',[x,y,x+3,y-9,x+9,y-14],2);
          }
          stroke(ink,points,5);stroke('#572033',points,2);stroke('#ab3746',points.slice(0,6));
        }
        c.restore();
      }
      light(96,38,41,'#ed384467');
      shape(ink,[97,26,83,14,72,16,61,28,64,43,88,67,92,53,87,45,94,35,90,30]);
      shape(ink,[101,27,115,17,127,23,130,38,123,49,94,69,100,53,95,45,102,36,98,30]);
      shape('#68243b',[91,25,82,16,72,18,64,29,67,41,85,59,76,42,83,35,80,27]);
      shape('#39192e',[100,30,116,19,126,25,127,37,105,57,110,43,105,35]);
      stroke('#e74d50',[65,33,68,22,79,16,90,22]);stroke('#a2364b',[104,26,115,19,124,23,128,34]);
      stroke('#ff7956',[96,26,89,30,93,35,86,45,91,53,88,61]);
      stroke('#eb4647',[101,28,98,30,102,36,95,45,100,53,95,63]);
      stroke('#af373f',[91,36,80,39,78,47]);stroke('#bb444c',[97,44,112,39,117,43]);
      stroke('#792643',[66,28,75,25,81,26,87,25]);
      stroke('#822a3b',[110,26,116,22,123,27,124,32]);
      stroke('#f18559',[91,31,93,35,90,39]);stroke('#ec6950',[96,47,99,53,97,57]);
      stroke('#5c2038',[113,41,108,49,111,53]);
      for(let j=0;j<21;j++)box(88+dice(16),60+dice(18),1+dice(3),2,dice(3)?'#9a3246':ink);
    }else{
      // Laurel branches, a coronation or an unfinished trial.
      for(const d of [-1,1]){
        c.save();c.translate(96,0);c.scale(d,1);
        const branch=[3,68,19,64,32,55,40,40,43,23];
        stroke(ink,branch,3);stroke(gold,branch);
        for(let i=0;i<8;i++){
          const a=.1+i*.17,x=Math.round(43*Math.sin(a)),y=Math.round(21+47*Math.cos(a));
          shape('#9c592a',[x,y,x+7,y-4,x+14,y-3,x+7,y+1]);
          stroke('#fec46b',[x,y,x+11,y-3]);
          shape('#b8753c',[x,y,x-5,y-7,x-4,y-12,x,y-6]);
        }
        c.restore();
      }
      light(96,38,50,'#f992363f');
      if(win){
        shape(ink,[64,23,82,33,96,10,109,33,128,23,117,57,75,57]);
        shape('#8c3822',[67,26,85,35,96,14,110,34,125,26,116,54,76,54]);
        shape(gold,[67,26,80,43,96,14,111,43,125,26,117,47,75,47]);
        stroke(ivory,[67,26,83,36,96,13,109,36,125,26],2);
        for(const y of [45,52]){box(74,y,45,4,'#824020');box(74,y,45,2,gold);box(76,y,38,1,ivory)}
        for(const x of [68,96,124]){const y=x===96?12:25;box(x-2,y-2,5,5,gold);star(x,y)}
        for(const x of [78,84,108,114]){
          box(x-1,48,3,4,'#52202b');box(x-1,48,2,2,ruby);box(x-1,48,1,1,ivory);
        }
        shard(96,41,15);star(80,46);star(107,34);
      }else{
        box(70,50,52,6,'#642933');box(71,50,50,2,gold);
        for(const d of [-1,1]){
          c.save();c.translate(96,0);c.scale(d,1);
          shape('#a5693a',[0,33,11,27,24,29,24,51,9,50,0,54]);
          shape('#ffe1a0',[0,33,12,26,22,27,22,48,12,47,0,51]);
          for(let j=0;j<4;j++)stroke('#bb8150',[4,34+j*4,11,31+j*4,19,32+j*4]);
          c.restore();
        }
        box(95,33,2,19,'#9b4e39');shard(96,24,10);
      }
    }
    for(let i=0;i<75;i++){
      const x=dice(192),y=dice(80);
      if(Math.abs(x-96)<26&&y>16&&y<55)continue;
      box(x,y,1,1+dice(2),hunger?'#e35249':theft?'#abc7de':'#eebb73');
    }
    for(let i=0;i<28;i++){
      const shadow='rgba(3,4,16,'+(.76*(1-i/28)**2)+')';
      box(i,0,1,H,shadow);box(W-1-i,0,1,H,shadow);
    }
    return canvas;
  }
