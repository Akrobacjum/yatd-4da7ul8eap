  // Seven species that joined with the fittings of new_content.js. Same grid, palettes, joints and light
  // as the rest of the bestiary: characters.js calls ydNewFigure for the body, monster_levels.js calls
  // ydNewFigureLevel for the equipment of levels II, III A and III B.
  const YD_NEW_MON={jailer:1,mourner:1,jelly:1,slaggolem:1,hoarder:1,bridgetroll:1,mara:1};
  function ydNewFigure(t,v,pose,phase,q,blink,beat,a){
    const {at,poly,box,line,oval,gem,gleam,ring,link,potion,colors:C,ink,ember,mint}=a;
    const {iron:S,brass:G,bone:B,hide:L,wine:V,pine:P,mist:M,iris:I,copper:U,coal:K,smoke:D,ash:A,moss:O,olive:Y,tide:T,rust:F}=C;
    const {sin,cos,abs,max,min,round:R}=Math;
    const sleep=pose==='sleep'||pose==='rest',sit=pose==='sit'||pose==='eat',low=sleep||sit;
    const panic=pose==='panic',run=pose==='run'||panic,walk=run||pose==='walk',hurt=pose==='hurt';
    const cheer=pose==='cheer',talk=pose==='talk',work=pose==='work',eat=pose==='eat',spell=pose==='cast'||pose==='aura';
    const strike=pose==='attack'?q:0,wind=spell?a.crouchArc[beat]:0,send=spell?a.springArc[beat]:0,after=spell?a.sweepArc[beat]:0;
    const w=sin(phase),b=cos(phase),stride=walk?(run?11:7)*w:0;
    const shut=sleep||blink||hurt;
    // Two legs with the same gait as the other walkers: the knee folds, the heel lands under the hip.
    function legs(x,y,hip,p,boot,r,foot){
      for(const s of [1,-1]){
        const u=s*hip+(low?9:stride*s)+(work?s*2:0),k=64-(walk?max(0,s*b)*(run?10:5):0)-(low?2:0);
        const kx=(x+u)*.5+(low?9:walk?max(0,s*b)*4:1),ky=low?51+s:(y+k)*.5+1;
        link(p,x+s*(hip-2),y,kx,ky,r+1,r,s<0?1:0);link(p,kx,ky,u,k-3,r,r-1,s<0?1:0);
        foot(u,k,s);
      }
    }
    // The free hand and the working hand, relative to the chest. Every painter gets the same cues.
    function wrists(reach,drop){
      const lift=cheer?-20*q:0;
      const near=[-reach+(walk?-stride*.5:w)+(spell?-6*wind:0)+strike*3,drop+b+lift*.8+(panic?-26:0)-(spell?4*send:0)];
      const far=[reach+(walk?stride*.45:0)+strike*9+7*send-(low?4:0),drop+w+lift+(panic?-24:0)-(strike<0?-strike*52:strike*4)-16*send+6*wind+(talk?-9+w*2:0)];
      if(eat){near[0]=9;near[1]=-3+w*2;}
      if(work){far[0]=reach-2;far[1]=drop-6+R(7*w);near[0]=-2;near[1]=drop-4;}
      if(sleep){near[0]=-5;near[1]=drop-3;far[0]=9;far[1]=drop-2;}
      return {near:near.map(R),far:far.map(R)};
    }
    const bob=walk?-abs(stride)*.34:w,wave=sleep?0:R(w*2),lag=sleep?0:R(b*2);

    if(t==='jailer'){
      // A warden: bucket helm with a barred visor, studded apron and one enormous key.
      const coat=[K,L,D,A][v],apron=[L,D,L,K][v],trim=v%2?S:G,eye=[ember,mint,0xffd25e,0xff7a5e][v];
      const x=R((walk?run?5:2:0)+strike*6-wind*4+after*5-(hurt?6:0)),y=R((sleep?17:sit?12:0)+bob+(hurt?4:0)+wind*7-send*5+max(0,strike)*3);
      const waist=42+y,chest=20+y,hx=x+(sleep?6:3),head=9+y+(sleep?7:work?4:0),n=wrists(22,17);n.near[0]+=3;n.far[0]-=R(13*max(0,strike));
      at();
      legs(R(x*.4),waist,7,D,L,4,(u,k,s)=>{
        poly(L[0],u-5,k-9,u+4,k-9,u+5,k-4,u+10,k-3,u+8,k+1,u-5,k+1);
        poly(L[2],u-4,k-8,u+3,k-8,u+4,k-3,u+8,k-2,u+7,k,u-4,k);
        line(S[2],u-4,k-8,u+3,k-8,2);line(S[3],u+4,k-2,u+8,k-1,2);
      });
      at(x,y);
      // Short cloak and a coil of chain behind the shoulders.
      const hem=low?44:53;
      poly(coat[0],-12,18,8,18,3,hem-3,-6,hem,-13,hem-4,-21-(walk?6:0)-wave,hem-1,-17,32);
      poly(coat[1],-12,20,2,24,-5,hem-5,-13,hem-7,-18-(walk?6:0)-wave,hem-4,-15,33);
      line(coat[3],-13,23,-18-(walk?5:0)-wave,hem-6);
      at();
      // Far arm holds the key. Its bow is a trefoil and its bit has three teeth.
      const kx=x+n.far[0],ky=chest+n.far[1],an=(sleep?1.35:low?.75:.34)+(strike<0?strike*2.1:strike*1.15)+send*-.55+wave*.03+(walk?.16*w:0);
      const dx=sin(an),dy=-cos(an);
      const K1=(d,s=0)=>[kx+dx*d+dy*-s,ky+dy*d+dx*s];
      const shaft=(p,q0,q1,wd,c)=>{const e=K1(q0,p),f=K1(q1,p);line(c,e[0],e[1],f[0],f[1],wd);};
      shaft(0,-17,27,6,ink);shaft(0,-17,27,4,S[1]);shaft(-1,-16,26,2,S[3]);
      for(const d of [15,20,25]){
        const e=K1(d,2),f=K1(d,d===20?9:12);line(ink,e[0],e[1],f[0],f[1],5);line(S[2],e[0],e[1],f[0],f[1],3);line(S[4],e[0],e[1],f[0],f[1]);
      }
      {const e=K1(28,0);oval(S[1],e[0],e[1],3,3);box(S[4],e[0]-1,e[1]-2,2,2);}
      for(const s of [-5,5,0]){const e=K1(s?-20:-26,s);ring(ink,e[0],e[1],5);ring(trim[2],e[0],e[1],4);ring(trim[3],e[0]-1,e[1]-1,3);}
      link(coat,x+11,chest+4,kx,ky,6,4,1);oval(L[1],kx,ky,4);oval(L[3],kx,ky-1,3,2);
      // Barrel body, riveted apron and the belt with the small keys.
      at(x,y);
      poly(coat[0],-14,24,-8,16,9,16,15,24,12,44,-11,44);
      poly(coat[2],-12,25,-7,17,7,17,3,43,-10,43);poly(coat[3],-11,25,-7,18,0,18,-6,26);
      poly(apron[1],-5,22,11,21,13,hem-3,7,hem+1,-4,hem-2);
      poly(apron[2],-4,23,7,22,8,hem-5,3,hem-2,-3,hem-4);line(apron[4],-3,24,5,23);
      for(const u of [-3,3,9])for(const z of [27,35])box(trim[3],u,z,2,2);
      line(L[0],-13,39,14,39,5);line(L[3],-13,38,14,38,2);
      poly(trim[1],-2,36,6,36,6,43,-2,43);poly(trim[3],-1,37,5,37,5,40,-1,40);box(ink,1,39,2,3);
      ring(trim[3],11,43,4,4);
      for(let i=0;i<3;i++){const u=7+i*4+R(w*(i-1)),z=47+i%2;line(trim[2],u,z,u,z+6,2);box(trim[4],u,z+4,3);box(trim[3],u,z+6,3);}
      for(const s of [-1,1]){oval(coat[0],s*12-1,21,6,6);oval(coat[2],s*12-2,20,5,4);line(trim[3],s*12-6,22,s*12+2,24,2);}
      // Riveted bucket, five bars and two patient lights.
      at(hx,head);
      poly(ink,-11,-7,-7,-14,7,-14,11,-7,11,11,-9,12);
      poly(S[1],-10,-7,-6,-13,6,-13,10,-7,10,10,-8,11);
      poly(S[2],-10,-6,-6,-12,3,-12,5,-7,1,9,-8,10);poly(S[3],-9,-6,-6,-12,1,-12,-3,-7);
      poly(ink,-4,-4,9,-5,9,6,-3,7);
      if(!shut){oval(eye,1,1,2,2);oval(eye,7,0,1,2);box(0xfffbe0,1,0);box(0xfffbe0,7,-1);}
      else{line(eye,-1,2,2,2);line(eye,5,1,7,1);}
      for(const u of [-4,0,4,8]){line(S[1],u,-5,u,7,2);line(S[4],u,-4,u,4);}
      line(trim[1],-11,-6,11,-7,3);line(trim[3],-10,-7,10,-8);line(trim[2],-9,9,10,8,3);line(trim[4],-8,8,3,8);
      for(const u of [-8,-2,5])box(trim[4],u,-6,2,2);
      ring(S[3],0,-17,3,3);line(S[2],-2,-14,3,-14,2);
      // Near hand: a dangling shackle, or lunch.
      at();const ux=x+n.near[0],uy=chest+n.near[1];
      link(coat,x-12,chest+4,ux,uy,6,4,1);oval(L[1],ux,uy,4);oval(L[3],ux-1,uy-1,3,2);
      if(eat){oval(U[1],ux+4,uy-2,5,4);oval(U[3],ux+3,uy-3,4,3);line(B[3],ux+8,uy,ux+12,uy+2,2);}
      else if(!panic)for(let i=0;i<4;i++)ring(i===3?trim[2]:S[3],ux-R(w*i*.6),uy+4+i*4,i===3?4:2,i===3?4:2);
      return {lean:x,chest,waist,head,hx,width:12,kx,ky,dx,dy,hem,y};
    }

    if(t==='bridgetroll'){
      // Long-armed, damp and mossy. He carries a milestone and wears the toll box round his neck.
      const skin=[T,A,O,C.rot][v],moss=[O,P,Y,P][v],eye=[0xffd35e,mint,0xffb14f,0xff8f69][v];
      const x=R((walk?run?6:3:1)+strike*7-wind*4+after*6-(hurt?7:0)),y=R((sleep?16:sit?10:0)+bob+(hurt?4:0)+wind*8-send*6+max(0,strike)*4);
      const waist=44+y,chest=22+y,hx=x+(sleep?12:13),head=17+y+(sleep?9:work?5:0),n=wrists(24,28);n.far[0]-=R(17*max(0,strike));
      at();
      legs(R(x*.4),waist,8,skin,skin,6,(u,k,s)=>{
        oval(skin[0],u+2,k-1,9,4);oval(skin[1],u+2,k-2,8,3);
        for(let i=0;i<3;i++){oval(skin[2],u+i*5-2,k-1,3,3);box(B[3],u+i*5-1,k+1,2,2);}
        poly(moss[2],u-5,k-13,u+4,k-13,u+2,k-7,u,k-10,u-3,k-6);
      });
      // Hump with a small garden: moss, two mushrooms and an old signpost arrow.
      at(x,y);
      poly(skin[0],-19,30,-17,10,-6,2,8,4,16,16,14,45,-12,47);
      poly(skin[1],-17,29,-16,11,-6,4,7,6,14,17,12,43,-10,45);
      poly(skin[2],-15,27,-14,12,-6,5,5,7,7,20,2,41,-9,42);
      poly(skin[3],-14,17,-11,9,-5,6,3,7,-4,13,-9,20);
      poly(B[1],1,25,12,22,11,39,4,44,-3,42);poly(B[2],2,26,10,24,8,37,3,41,-1,39);
      for(let i=0;i<3;i++)line(B[1],1,29+i*5,9,27+i*5);
      poly(moss[1],-20,17,-18,7,-8,-1,6,1,3,8,-2,7,-4,12,-9,10,-11,17,-15,14);
      poly(moss[2],-19,14,-17,7,-8,0,4,2,-2,5,-7,6,-10,11,-14,10);
      line(moss[4],-16,7,-8,1,2);line(moss[3],-7,1,2,2);
      for(const [u,z,r,p] of [[-15,4,4,V],[-10,-1,3,U]]){
        line(B[2],u,z,u-1,z-6+lag*.3,2);poly(p[2],u-r-2,z-6,u-r+1,z-10,u+r-1,z-10,u+r+1,z-6);line(p[4],u-r,z-8,u,z-9);box(B[4],u,z-8,2);
      }
      // Loincloth of a stolen road banner.
      poly(V[0],-12,41,13,40,12,46,8,57,2,51,-3,58,-10,49);
      poly(V[2],-11,42,11,41,7,54,2,49,-3,55,-8,47);line(G[3],-11,45,11,44,2);
      line(L[1],-13,41,14,40,4);line(L[3],-12,40,13,39,2);gem(G[3],4,41,3);
      at();
      // Milestone club: a hewn block on a stripped trunk.
      const mx=x+n.far[0],my=chest+n.far[1],an=(sleep?1.4:low?.9:.32)+(strike<0?strike*2.3:strike*1.25)-send*.7+wave*.03+(walk?.15*w:0);
      const dx=sin(an),dy=-cos(an),at2=(d,s)=>[mx+dx*d-dy*s,my+dy*d+dx*s];
      const bar=(p0,p1,s,wd,c)=>{const e=at2(p0,s),f=at2(p1,s);line(c,e[0],e[1],f[0],f[1],wd);};
      bar(-13,20,0,7,ink);bar(-13,20,0,5,L[1]);bar(-12,20,-1,2,L[3]);
      const quad=(c,p0,p1,s0,s1)=>poly(c,...at2(p0,s0),...at2(p0,s1),...at2(p1,s1),...at2(p1,s0));
      quad(ink,13,37,-10,10);quad(S[1],14,36,-9,9);quad(S[2],15,35,-8,4);quad(S[3],28,35,-8,1);
      bar(14,36,7,2,S[0]);bar(17,24,-3,2,S[0]);bar(17,24,1,2,S[0]);bar(29,33,3,1,S[4]);
      {const e=at2(35,-4);poly(moss[2],e[0]-5,e[1]+3,e[0]-2,e[1]-3,e[0]+6,e[1]-2,e[0]+2,e[1]+2,e[0]+3,e[1]+6);}
      link(skin,x+12,chest,R((x+12+mx)/2)+5,R((chest+my)/2)+4,7,5,1);link(skin,R((x+12+mx)/2)+5,R((chest+my)/2)+4,mx,my,5,5,1);
      oval(skin[1],mx,my,5);oval(skin[3],mx-1,my-2,4,2);
      // Drooping nose, split ears, underbite and tiny lights under the brow.
      at(hx,head);
      for(const s of [-1,1]){at(hx,head,s);poly(skin[0],6,-4,20,-9-wave,17,-3-wave,19,2,8,5);poly(skin[2],7,-3,17,-7-wave,14,-2,9,3);line(skin[4],8,-3,16,-7-wave);if(s<0)ring(G[3],15,1,2,3);}
      at(hx,head);
      poly(skin[0],-11,3,-8,-9,2,-12,10,-8,13,2,11,13,3,17,-8,13);
      poly(skin[1],-10,3,-7,-8,2,-11,9,-7,12,2,10,12,3,15,-7,12);
      poly(skin[2],-9,2,-7,-7,1,-10,8,-6,10,1,5,8,-6,10);poly(skin[3],-8,-1,-6,-7,1,-9,3,-6,-3,-4);
      poly(ink,-5,-2,3,1,10,-3,10,3,3,4,-4,3);
      if(!shut){box(eye,-2,0,4,2);box(eye,6,0,3,2);box(0xfff8d8,0,0);box(0xfff8d8,7,0);}else{line(skin[1],-3,2,1,2);line(skin[1],6,2,9,1);}
      poly(skin[1],1,1,7,0,13,9,12,16+(talk?1:0),7,16,4,9);poly(skin[2],2,1,6,1,11,9,10,14,7,13,5,8);line(skin[4],4,2,9,9);
      line(ink,-6,10,9,11+(talk||cheer?wave:0),talk||cheer||pose==='attack'?4:2);
      for(const u of [-4,1]){poly(B[1],u-1,12,u+3,12,u,4);poly(B[3],u,11,u+2,11,u,5);}
      poly(moss[1],-11,1,-10,-9,-2,-14,7,-12,9,-6,2,-8,-4,-4,-7,4,-12,9);poly(moss[2],-10,0,-9,-8,-2,-12,4,-11,-3,-7,-7,0);line(moss[4],-8,-8,-2,-12);
      // Toll box with a coin slot hangs from the near fist.
      at();const ux=x+n.near[0],uy=chest+n.near[1];
      link(skin,x-13,chest,R((x-13+ux)/2)-4,R((chest+uy)/2)+3,8,6,1);link(skin,R((x-13+ux)/2)-4,R((chest+uy)/2)+3,ux,uy,6,5,1);
      oval(skin[1],ux,uy,5);oval(skin[3],ux-1,uy-2,4,2);
      if(eat){oval(U[1],ux+5,uy-3,6,5);oval(U[3],ux+4,uy-4,5,3);line(B[3],ux+10,uy,ux+15,uy+2,3);}
      else if(!panic&&!cheer){
        const z=uy+9,u=ux-R(w);line(G[2],ux-3,uy+2,u-6,z,2);line(G[2],ux+3,uy+2,u+6,z,2);
        poly(ink,u-9,z,u+9,z-1,u+9,z+11,u-9,z+12);poly(L[1],u-8,z+1,u+8,z,u+8,z+10,u-8,z+11);poly(L[2],u-8,z+1,u+3,z,u+3,z+9,u-8,z+10);
        line(G[2],u-8,z+2,u+8,z+1,2);line(G[3],u-8,z+10,u+8,z+9,2);box(ink,u-3,z+4,6,2);gem(G[4],u+1,z-3,2);
      }
      return {lean:x,chest,waist,head,hx,width:14,mx,my,dx,dy,y};
    }

    if(t==='slaggolem'){
      // Cooling slag over a furnace. Heat shows through the seams, the grate and the open crown.
      const rock=[K,D,C.umber,A][v],hot=[[0x7a1b16,0xd0401f,0xff8a2f,0xffd36a,0xfff3b4],[0x701a2c,0xc53a2c,0xff7a3c,0xffc25c,0xfff0b0],[0x6d1d10,0xc94a18,0xff9a2a,0xffdf70,0xfffac8],[0x5f2038,0xb53640,0xf87848,0xffc872,0xfff2c0]][v];
      const x=R((walk?run?5:2:0)+strike*6-wind*3+after*5-(hurt?6:0)),y=R((sleep?17:sit?12:0)+bob*.7+(hurt?3:0)+wind*7-send*5+max(0,strike)*5);
      const waist=45+y,chest=22+y,hx=x+(sleep?8:5),head=9+y+(sleep?8:work?4:0),n=wrists(25,24);
      const pulse=.5+.5*sin(phase),lit=sleep?hot[1]:pulse>.5?hot[3]:hot[2];
      const slab=(p,...s)=>{poly(ink,...s);};
      at();
      legs(R(x*.4),waist,9,rock,rock,7,(u,k,s)=>{
        poly(ink,u-9,k-14,u+7,k-15,u+12,k+1,u-10,k+1);poly(rock[1],u-8,k-13,u+6,k-14,u+11,k,u-9,k);poly(rock[2],u-8,k-12,u+1,k-13,u+2,k-2,u-8,k-1);
        line(rock[4],u-7,k-12,u,k-13);line(hot[1],u-7,k-6,u+7,k-7,2);line(lit,u-3,k-6,u+4,k-7);
      });
      // Chimney on the back, with sparks above it.
      at(x,y);
      poly(S[0],-17,13,-16,-9,-5,-9,-4,12);poly(S[1],-16,13,-15,-8,-6,-8,-6,12);poly(S[2],-15,12,-14,-8,-11,-8,-11,12);
      line(S[3],-17,-9,-4,-9,3);line(G[2],-16,0,-5,0,2);line(ink,-14,-11,-7,-11,2);line(lit,-13,-10,-8,-10,2);
      if(!sleep)for(let i=0;i<4;i++){const l=((phase/6.283)+i/4)%1,u=-11+R(3*sin(phase+i*2)),z=-13-R(17*l);box(l<.5?hot[2]:D[3],u,z,l<.4?3:2,l<.4?3:2);}
      // Torso of four blocks around a grate.
      poly(ink,-19,30,-17,12,-7,5,9,5,19,13,20,31,13,48,-11,48);
      poly(rock[1],-18,30,-16,13,-7,6,8,6,18,14,19,30,12,46,-10,46);
      poly(rock[2],-17,28,-15,14,-7,7,0,7,-2,20,-7,34,-14,33);poly(rock[3],-15,17,-13,13,-7,8,-1,8,-6,13);
      poly(rock[2],5,8,8,7,17,15,17,24,9,21);line(rock[4],-14,13,-7,8,2);line(rock[3],9,8,16,14,2);
      line(hot[1],-7,8,-3,18,3);line(lit,-7,9,-3,18);line(hot[1],-17,31,-9,35,3);line(lit,-15,32,-10,34);line(hot[1],12,20,19,25,3);line(lit,13,21,17,24);
      poly(ink,-9,21,10,20,12,39,-8,41);poly(hot[1],-7,23,8,22,10,37,-6,39);poly(hot[2],-5,27,7,26,8,37,-5,38);
      poly(hot[3],-4,38,-3,31-wave,0,34,2,28+wave,4,33,7,30-wave,8,37);poly(hot[4],-1,38,1,34,3,36,5,33,6,37);
      for(let i=0;i<4;i++){line(S[0],-6+i*5,21,-5+i*5,39,3);line(S[2],-6+i*5,21,-5+i*5,38);}
      line(S[1],-9,21,10,20,3);line(S[3],-8,20,9,19);line(S[1],-8,40,12,38,3);line(G[3],-7,40,-3,40);box(G[3],8,30,3,3);
      at();
      const fist=(sx,sy,u,z,dir,shade)=>{
        const ex=R((sx+u)/2)+dir*4,ey=R((sy+z)/2)+2;
        link(rock,sx,sy,ex,ey,7,6,shade);line(lit,ex-3,ey,ex+3,ey-1,2);link(rock,ex,ey,u,z,6,6,shade);
        poly(ink,u-9,z-5,u-4,z-9,u+6,z-8,u+10,z-1,u+7,z+9,u-6,z+10);
        poly(rock[1],u-8,z-5,u-4,z-8,u+5,z-7,u+9,z-1,u+6,z+8,u-5,z+9);poly(rock[2],u-7,z-4,u-4,z-7,u+3,z-6,u+1,z+4,u-5,z+5);line(rock[4],u-6,z-4,u-3,z-7,2);
        for(let i=0;i<3;i++)line(i===1?lit:hot[1],u-3+i*4,z+3,u-2+i*4,z+8,2);
      };
      fist(x+15,chest+1,x+n.far[0],chest+n.far[1],1,0);
      // Low head between the shoulders: an iron hood, coal teeth, one crack.
      at(hx,head);
      poly(ink,-12,1,-9,-9,2,-13,11,-8,13,2,10,13,-8,14);
      poly(rock[1],-11,1,-8,-8,2,-12,10,-7,12,2,9,12,-7,13);poly(rock[2],-10,0,-8,-7,1,-11,5,-7,1,1,-7,8);poly(rock[3],-8,-3,-7,-7,0,-10,1,-7);
      poly(hot[1],-5,-11,-3,-16-wave,0,-13,2,-19+wave,5,-13,8,-15,8,-8,-1,-6);poly(hot[3],-3,-10,0,-13,2,-15+wave,4,-10,1,-8);
      poly(ink,-6,-3,2,0,11,-4,11,3,3,4,-5,3);
      if(!shut){poly(lit,-4,-1,1,1,1,3,-3,2);poly(lit,5,1,10,-2,9,2,6,3);box(hot[4],-1,1,2,2);box(hot[4],7,0,2,2);}
      poly(hot[1],-5,7,9,6,8,10+(talk||cheer||strike>0?2:0),-4,11+(talk||cheer||strike>0?2:0));for(let i=0;i<4;i++)poly(ink,-5+i*4,6,-1+i*4,6,-3+i*4,10);
      line(S[2],-12,-2,-10,8,2);line(S[2],12,-2,11,8,2);
      at();
      fist(x-15,chest+2,x+n.near[0],chest+n.near[1],-1,1);
      if(eat){const u=x+n.near[0],z=chest+n.near[1]-9;poly(K[0],u-5,z,u,z-6,u+6,z-2,u+4,z+3);line(K[4],u-3,z-1,u,z-4);}
      return {lean:x,chest,waist,head,hx,width:16,hot,rock,y,nx:x+n.near[0],ny:chest+n.near[1],fx:x+n.far[0],fy:chest+n.far[1]};
    }

    if(t==='hoarder'){
      // The old spirit of the mine: a lamp on his cap, a white beard and a sack bigger than himself.
      const coat=[V,P,T,L][v],cap=[L,K,V,P][v],skin=[C.pale,C.umber,A,C.pale][v],hair=[B,S,B,C.wheat][v];
      const x=R((walk?run?7:4:2)+strike*7-wind*3+after*5-(hurt?5:0)),y=R((sleep?15:sit?10:0)+bob+(hurt?4:0)+wind*6-send*4+(run?2:0));
      const waist=49+y,chest=31+y,hx=x+(sleep?10:9),head=22+y+(sleep?7:work?4:0),n=wrists(15,17);
      at();
      // The sack rides behind and swings a beat late.
      const sx=x-15-R(stride*.12),sy=27+y+R(b*(walk?3:1));
      poly(ink,sx-16,sy+4,sx-13,sy-13,sx-3,sy-21,sx+9,sy-18,sx+15,sy-3,sx+12,sy+18,sx-2,sy+23,sx-13,sy+18);
      poly(L[1],sx-15,sy+4,sx-12,sy-12,sx-3,sy-19,sx+8,sy-17,sx+14,sy-3,sx+11,sy+17,sx-2,sy+21,sx-12,sy+17);
      poly(L[2],sx-14,sy+3,sx-11,sy-11,sx-3,sy-17,sx+4,sy-15,sx+5,sy+2,sx-1,sy+16,sx-10,sy+14);
      poly(L[3],sx-12,sy-2,sx-10,sy-10,sx-3,sy-16,sx+1,sy-14,sx-5,sy-6);line(L[1],sx-6,sy-14,sx-9,sy+12,2);line(L[1],sx+4,sy-14,sx+6,sy+14,2);
      poly(coat[1],sx-10,sy+6,sx-2,sy+4,sx-1,sy+12,sx-9,sy+13);line(B[2],sx-10,sy+6,sx-2,sy+4);line(B[2],sx-9,sy+13,sx-1,sy+12);
      // Coins, a goblet and a candlestick stick out of the mouth.
      line(G[2],sx-4,sy-20,sx-8,sy-31,3);line(G[4],sx-5,sy-21,sx-8,sy-31);oval(G[2],sx-9,sy-32,4,2);box(G[4],sx-12,sy-33,4);
      poly(G[1],sx+2,sy-29,sx+12,sy-30,sx+9,sy-22,sx+5,sy-21);poly(G[3],sx+3,sy-28,sx+8,sy-29,sx+6,sy-22);gem(V[3],sx+7,sy-26,2);
      for(const [u,z] of [[-9,-19],[-2,-22],[4,-20],[10,-18],[0,-18],[7,-17]]){oval(G[1],sx+u,sy+z,4,3);oval(G[3],sx+u,sy+z-1,3,2);box(G[4],sx+u-1,sy+z-2,2);}
      line(U[2],sx-12,sy-15,sx+12,sy-14,3);line(U[4],sx-10,sy-16,sx+4,sy-16);
      legs(R(x*.5),waist,5,D,L,3,(u,k,s)=>{
        poly(L[0],u-5,k-8,u+3,k-8,u+4,k-4,u+11,k-4,u+9,k+1,u-5,k+1);poly(L[2],u-4,k-7,u+2,k-7,u+3,k-3,u+9,k-3,u+7,k,u-4,k);line(G[3],u-4,k-7,u+2,k-7);
      });
      at();
      const fx=x+n.far[0],fy=chest+n.far[1];
      // A short pick with a gilded beak.
      const an=(sleep?1.3:low?.8:.45)+(strike<0?strike*2.2:strike*1.2)-send*.8+(walk?.2*w:0),dx=sin(an),dy=-cos(an),pt=(d,s)=>[fx+dx*d-dy*s,fy+dy*d+dx*s];
      {const e=pt(-7,0),f=pt(21,0);line(ink,e[0],e[1],f[0],f[1],5);line(L[2],e[0],e[1],f[0],f[1],3);line(L[4],e[0],e[1],f[0],f[1]);
        const g=pt(15,13),h=pt(21,0),i=pt(16,-11);line(ink,g[0],g[1],h[0],h[1],6);line(ink,i[0],i[1],h[0],h[1],6);line(G[2],g[0],g[1],h[0],h[1],4);line(S[2],i[0],i[1],h[0],h[1],4);line(G[4],g[0],g[1],h[0],h[1]);line(S[4],i[0],i[1],h[0],h[1]);}
      link(coat,x+7,chest+3,fx,fy,5,4,1);oval(skin[1],fx,fy,3);oval(skin[3],fx,fy-1,2,1);
      at(x,y);
      poly(coat[0],-10,34,-7,27,8,27,12,34,14,55,6,58,-3,55,-12,57);
      poly(coat[1],-9,34,-6,28,7,28,11,34,12,53,6,56,-3,53,-10,55);poly(coat[2],-8,34,-6,29,2,29,1,52,-3,51,-9,53);
      line(coat[3],-7,33,-9,51);line(G[2],4,30,6,54,2);for(let i=0;i<3;i++)box(G[4],4+i,34+i*6,2,2);
      line(L[1],-10,46,13,45,4);line(L[3],-9,45,12,44,2);gem(G[3],5,46,3);
      line(L[1],-8,29,11,41,3);
      // Cap, lamp, brows, big nose and the beard over the belt.
      at(hx,head);
      poly(skin[0],-10,1,-17,-1,-14,6,-9,7);poly(skin[2],-10,2,-15,1,-13,5,-9,6);
      poly(skin[1],-9,2,-6,-5,5,-5,9,1,8,10,-6,11);poly(skin[2],-8,2,-5,-4,4,-4,8,1,6,8,-5,9);
      poly(hair[1],-10,5,-5,7,9,6,12,11,9,20+wave,4,27+wave,-1,22,-5,25,-9,16);
      poly(hair[2],-9,6,-4,8,8,7,10,11,7,19+wave,4,25+wave,0,20,-4,22,-7,15);poly(hair[3],-7,8,-3,9,5,8,4,15,2,20,-3,17);line(hair[4],-4,10,-3,17);line(hair[4],2,10,3,18);line(hair[1],-1,13,0,19);
      if(!shut){box(ink,-2,1,4,3);box(ink,5,1,3,3);box(v===2?mint:0xffe07a,0,1,2,2);box(v===2?mint:0xffe07a,6,1,2,2);}else{line(ink,-2,3,1,3);line(ink,5,3,7,3);}
      line(hair[3],-4,-1,2,0,2);line(hair[3],4,0,9,-2,2);oval(skin[1],5,6,4,3);oval(skin[3],4,5,3,2);box(skin[4],3,4,2);
      if(talk||cheer||strike>0)oval(ink,3,11,3,2);
      poly(ink,-13,0,-10,-12,2,-17,10,-10,12,-3,3,-2,-6,1);poly(cap[1],-12,-1,-9,-11,2,-16,9,-10,11,-4,3,-3,-7,0);poly(cap[2],-11,-2,-8,-10,1,-14,5,-9,-1,-5);line(cap[4],-8,-9,0,-14);
      line(G[2],-12,-1,-5,-1,3);line(G[2],-5,-1,12,-4,3);line(G[4],-11,-2,10,-5);
      oval(ink,5,-9,5,5);oval(G[2],5,-9,4,4);oval(sleep?D[2]:ember,5,-9,3,3);if(!sleep){oval(0xfff0b8,5,-10,2,1);gleam(0xffe3a0,13,-11,2);}
      at();
      const ux=x+n.near[0],uy=chest+n.near[1];
      link(coat,x-8,chest+3,ux,uy,5,4,1);oval(skin[1],ux,uy,3);oval(skin[3],ux,uy-1,2,1);
      if(eat){oval(U[1],ux+3,uy-3,4,3);oval(U[3],ux+2,uy-4,3,2);}
      else if(!panic){oval(G[1],ux+1,uy-4,4,4);oval(G[3],ux,uy-5,3,3);box(G[4],ux-1,uy-6,2,2);if(spell||cheer)gleam(G[4],ux+2,uy-10,2);}
      return {lean:x,chest,waist,head,hx,width:9,sx,sy,fx,fy,dx,dy,y};
    }

    if(t==='mourner'){
      // A widow under a long veil. Candles on the crown, a train that never touches the floor, tears of light.
      const gown=[D,K,I,V][v],veil=[A,D,A,K][v],tear=[mint,0xa7d8ff,0xc9f4ff,0xffc6d8][v],skin=A;
      const x=R((walk?run?5:3:0)+w*1.5+strike*6-wind*3+after*5-(hurt?6:0)),y=R(-3+2*b+(sleep?14:sit?9:0)+(hurt?4:0)+wind*6-send*7+(cheer?-5*q:0));
      const chest=21+y,waist=36+y,hx=x+(sleep?6:4),head=10+y+(sleep?7:eat||work?3:0);
      at();
      // Bell of the gown: five gores, each trailing on its own beat.
      const floor=min(65,62+y);
      poly(gown[0],x-6,waist-3,x+6,waist-3,18-(walk?4:0)+wave,floor-6,-22-(walk?8:0)+wave,floor-6);
      for(let i=-2;i<=2;i++){
        const u=i*8-(walk?7+run*4:0)*(1-abs(i)*.1)+R(sin(phase+i)*2),z=floor-abs(i)*3+R(cos(phase+i*1.4)*2);
        poly(gown[i%2?1:2],x+i*2-3,waist-4,x+i*2+4,waist-4,u+7,z-9,u+2,z,u-1,z-6,u-5,z+1,u-6,z-9);
        line(gown[3],x+i*2-2,waist,u-5,z-7);if(i%2===0)gem(tear,u-1,z-10,1);
      }
      for(let i=0;i<5;i++)line(veil[2],-14+i*7-(walk?5:0)+wave,floor-13+abs(i-2)*-1,-10+i*7-(walk?5:0)+wave,floor-10,2);
      // Back of the veil, wide as a cloak.
      at(hx,head);
      const len=low?34:42;
      poly(veil[0],-6,-10,5,-10,8,10,-3,30,-12,len+4,-22-(walk?9:0)-lag,len,-27-(walk?9:0)-lag,len-9,-17,12);
      poly(veil[1],-7,-8,2,-9,-3,16,-9,30,-14,len,-21-(walk?9:0)-lag,len-4,-16,13);
      line(veil[3],-8,-6,-18,14);line(veil[3],-18,14,-25-(walk?8:0)-lag,len-9);line(veil[2],-4,-4,-10,22);line(veil[2],-10,22,-16-(walk?6:0)-lag,len-3);
      for(let i=0;i<4;i++)box(veil[4],-24+i*4-(walk?8:0)-lag,len-7+i*2,2,2);
      at();
      // Corset, jet buttons, folded sleeves.
      poly(gown[0],x-9,chest,x-4,chest-5,x+6,chest-5,x+10,chest+1,x+6,waist+1,x-6,waist+1);
      poly(gown[1],x-8,chest,x-4,chest-4,x+5,chest-4,x+8,chest+1,x+5,waist,x-5,waist);poly(gown[2],x-7,chest,x-3,chest-4,x+2,chest-3,x+1,waist-1,x-4,waist-1);
      line(veil[3],x-8,chest,x+2,chest+5);line(veil[3],x+2,chest+5,x+8,chest+1);for(let i=0;i<3;i++)box(tear,x+2,chest+6+i*4,1,2);
      line(S[2],x-5,waist,x+5,waist,2);gem(S[4],x+2,waist,1);
      // The far hand reaches when she wails, otherwise both hold a kerchief to the face.
      const reach=spell||strike>0,ux=R(x+(reach?16+10*send+8*max(0,strike):panic?14:sleep?8:eat?10:11)),uy=R(chest+(reach?4-15*send-6*max(0,strike)+wind*8:panic?-14+w*3:sleep?12:cheer?-14*q+4:walk?8:-1+w));
      link(gown,x+7,chest,R((x+7+ux)/2)+3,R((chest+uy)/2)+4,4,4,1);link(gown,R((x+7+ux)/2)+3,R((chest+uy)/2)+4,ux,uy,4,3,1);
      poly(gown[1],ux-3,uy-2,ux+2,uy+1,ux-1,uy+11+wave,ux-6,uy+7);oval(skin[3],ux+1,uy-1,3,2);
      if(reach)for(let i=-1;i<2;i++)line(skin[4],ux+2,uy-1,ux+6,uy-3+i*3);
      // Face: pale mask in the dark of the hood, tears in two lines.
      at(hx,head);
      poly(ink,-7,-5,1,-10,8,-5,9,6,4,13,-4,10);
      poly(A[1],-3,-4,2,-6,7,-3,7,5,3,10,-2,7);poly(A[3],-1,-4,2,-5,6,-3,6,4,3,8,0,5);poly(A[4],1,-3,4,-4,6,-1,4,3);
      if(!shut){oval(ink,1,1,2,2);oval(ink,6,0,1,2);box(tear,1,1);box(tear,6,0);}else{line(ink,-1,1,2,2);line(ink,5,1,7,0);}
      line(tear,1,3,1,7);line(tear,6,2,6,5);if(spell||cheer||talk||panic||strike>0)oval(ink,4,7,2,1+R(2*send+abs(w)));else line(D[1],3,7,5,7);
      if(!sleep)for(let i=0;i<2;i++){const l=((phase/6.283)+i*.5)%1;box(tear,2+i*4,9+R(l*17),1,3);}
      // Lace edge and the crown of candles.
      poly(veil[1],-8,8,-10,-4,-4,-11,4,-12,10,-6,10,4,7,-3,2,-8,-3,-6,-5,2);poly(veil[2],-8,4,-9,-4,-4,-10,3,-11,8,-7,2,-9,-4,-6,-6,0);
      line(veil[4],-4,-10,3,-11);for(let i=0;i<4;i++)box(veil[4],-6+i*3,-3-i*2+(i>2?2:0));
      line(S[1],-9,-9,9,-10,3);line(S[3],-8,-10,8,-11);
      for(let i=0;i<4;i++){const u=-7+i*5,z=-12-(i===1||i===2?3:0);line(B[2],u,-10,u,z-3,3);box(B[4],u-1,z-3,1,3);if(!sleep){poly(ember,u-1,z-4,u+R(w*.8),z-9,u+2,z-4);box(0xfff1b4,u,z-6,1,2);}}
      at();
      // Near sleeve crosses in front with a kerchief.
      const vx=R(x+(panic?-12:cheer?-10:sleep?2:eat?9:walk?-7:7)),vy=R(chest+(panic?-12-w*3:cheer?6-16*q:sleep?13:eat?-4:walk?11:3+w));
      link(gown,x-8,chest+1,R((x-8+vx)/2)-2,R((chest+vy)/2)+6,5,4,1);link(gown,R((x-8+vx)/2)-2,R((chest+vy)/2)+6,vx,vy,4,3,1);
      poly(gown[2],vx-4,vy-1,vx+1,vy+2,vx-4,vy+13+wave,vx-9,vy+7);line(gown[4],vx-4,vy,vx-8,vy+6);oval(skin[3],vx+1,vy-1,3,2);
      if(!eat&&!panic){poly(B[3],vx+1,vy-4,vx+6,vy-2,vx+4,vy+6+wave,vx+1,vy+3,vx-1,vy+8+wave);line(B[4],vx+2,vy-3,vx+3,vy+4);}
      else if(eat){oval(U[2],vx+2,vy-3,3,2);box(U[4],vx+1,vy-4,2);}
      return {lean:x,chest,waist,head,hx,width:8,tear,floor,y,veil,len,lag,walk};
    }

    if(t==='mara'){
      // The night moth that sits on sleepers: crouched, all knees and hair, on dusty wings with eyespots.
      const wing=[I,D,V,A][v],body=[A,A,C.rot,B][v],hair=[K,D,I,K][v],eye=[0xffe58a,0xff9ad2,mint,0xffb65a][v];
      const x=R((walk?run?6:3:0)+w+strike*9-wind*4+after*7-(hurt?7:0)),y=R((low?10:0)+3*b+(hurt?4:0)+wind*6-send*10+(cheer?-6*q:0)+(sleep?5:0));
      const chest=30+y,head=18+y+(sleep?6:work||eat?3:0),hx=x+(sleep?5:4),waist=42+y;
      const beatW=low?.25:.6+.4*sin(phase)-(spell?.3*wind-.4*send:0);
      // Moth wings: broad upper pair, ragged lower pair, one eyespot each. The tips lag.
      for(const d of [1,-1]){
        at(x-2,chest,d);
        const s=low?-8:0,u=R(33+s+4*beatW),z=R(-28*beatW-(low?-9:2)),tip=R(4+10*beatW);
        const mid=R((z+tip)/2);
        poly(wing[0],2,0,8,z*.4,19,z*.86,u-6,z-4,u+3,z-1,u+7,z+7,u+3,mid-2,u+4,mid+5,u-2,tip+2,u-8,tip+1,19,16,4,9);
        poly(wing[1],3,1,9,z*.4+1,20,z*.86+1,u-6,z-2,u+2,z+1,u+5,z+7,u+1,mid-2,u+2,mid+5,u-3,tip,u-9,tip-1,18,14,5,8);
        poly(wing[2],6,1,12,z*.45+3,22,z*.86+4,u-8,z+2,u-1,z+6,u-6,mid-4,20,mid,12,5);
        poly(wing[3],9,z*.4+2,20,z*.86+2,u-7,z,u-12,z+4,17,z*.5+5);
        line(wing[4],9,z*.4+1,20,z*.86+1);line(wing[4],20,z*.86+1,u-6,z-2);line(wing[4],u-5,z-2,u+4,z+6);
        for(const [m,k] of [[u-3,mid-3],[u-6,tip-2],[u-14,tip+1]])line(wing[0],6,3,m,k);
        poly(wing[0],3,6,16,11,u-10,15+wave,u-4,22+wave,u-9,29+wave,u-14,26+wave,19,33+wave,14,25,9,29+wave,6,19);
        poly(wing[1],4,8,15,13,u-11,17+wave,u-6,22+wave,u-10,27+wave,u-15,23+wave,18,30+wave,14,22,9,26+wave,7,18);
        poly(wing[2],6,9,14,14,u-14,19+wave,17,23,11,20);line(wing[4],u-11,17+wave,u-6,22+wave);
        const ex=u-10,ey=R((z+tip)/2);oval(wing[0],ex,ey,6,5);oval(B[2],ex,ey,5,4);oval(ink,ex,ey,3,3);box(eye,ex-1,ey-1,3,3);box(0xfffbe6,ex,ey-1);
        for(let i=0;i<3;i++){box(wing[4],u-3-i*6,z+4+i*3,2);box(wing[3],20-i*4,22+i*2+wave,2);}
      }
      at();
      // Folded legs: knees level with the chin, long toes hooked over the edge of a bed that is not there.
      for(const s of [1,-1]){
        const kx=x+(s>0?17:9)+(walk?s*3*w:0),ky=chest+(s>0?4:7)+R(s*w),tx=x+(s>0?11:3)+(walk?-s*5*w:0)+R(12*send),ty=R(chest+27+(s>0?0:2)-7*send+(sleep?-2:0));
        link(body,x-2,waist,kx,ky,5,3,s>0?0:1);link(body,kx,ky,tx,ty,3,2,s>0?0:1);oval(body[s>0?1:2],kx,ky,3);
        for(let i=0;i<3;i++){line(body[s>0?2:3],tx,ty,tx+4+i*2,ty+3-i,2);box(B[4],tx+5+i*2,ty+3-i,2);}
      }
      // Thin ribs under a rag of a nightshirt.
      at(x,y);
      poly(body[0],-8,30,-4,24,6,24,9,31,5,45,-5,46);poly(body[1],-7,31,-4,25,5,25,8,31,4,43,-4,44);poly(body[2],-6,31,-3,26,2,26,1,42,-3,42);
      for(let i=0;i<3;i++)line(body[4],-5+i,31+i*3,3,33+i*3);
      poly(wing[1],-9,36,6,35,9,45,5,53+wave,1,47,-3,56+wave,-8,48);poly(wing[2],-7,37,3,36,5,44,-1,46,-4,51+wave,-6,46);line(wing[4],-7,37,4,36);
      at();
      const fx=R(x+(cheer?17:15)+strike*10+12*send-(sleep?5:0)),fy=R(chest+(panic?-15:cheer?6-18*q:sleep?17:18)-15*send-(strike<0?-strike*24:strike*6)+4*wind);
      link(body,x+7,chest-2,x+14,R((chest+fy)/2)+3,3,2,0);link(body,x+14,R((chest+fy)/2)+3,fx,fy,2,2,1);
      for(let i=-1;i<2;i++){line(body[3],fx,fy,fx+5,fy+i*3+1,2);box(B[4],fx+6,fy+i*3+1,2);}
      // Hair like spilled ink, a small pale face and two very large eyes.
      at(hx,head);
      poly(hair[0],-9,-6,2,-13,10,-7,11,3,3,4,-3,18,-8,30+lag,-13,22,-18,31+wave,-16,8);
      poly(hair[1],-8,-5,2,-12,9,-7,9,1,-1,2,-5,17,-9,26+lag,-12,18,-16,26+wave,-14,7);poly(hair[2],-7,-5,0,-11,4,-9,-3,-3,-7,10,-11,17,-12,6);line(hair[3],-6,-6,1,-11,2);line(hair[3],-10,4,-14,20+wave);
      poly(body[0],-5,-3,2,-6,9,-2,8,6,3,11,-3,7);poly(body[2],-4,-2,2,-5,8,-1,7,5,3,9,-2,6);poly(body[3],-2,-2,2,-4,6,-1,2,1);
      if(!shut){poly(ink,-6,0,-1,-1,2,3,0,7,-4,6);poly(ink,4,2,8,-2,11,0,9,5,5,6);poly(eye,-4,1,-1,1,1,3,-1,5,-3,4);poly(eye,5,3,8,0,9,1,8,4,6,4);box(0xfffff0,-2,2,2,2);box(0xfffff0,7,2,1,2);}
      else{line(ink,-4,3,1,4,2);line(ink,5,3,9,2,2);}
      line(ink,1,8,5,7,spell||strike>0||cheer?3:1);
      // Feathered antennae.
      for(const s of [-1,1]){at(hx+1,head-9,s);line(hair[3],1,0,8,-9-lag,2);line(wing[4],8,-9-lag,15,-12-lag,1);for(let i=0;i<4;i++)line(wing[3],6+i*3,-7-i-lag,5+i*3,-11-i-lag);}
      at();
      const nx=R(x-(cheer?16:panic?14:5)-(strike<0?4:0)),ny=R(chest+(panic?-13:cheer?6-18*q:20)+w);
      if(eat){potion(x+12,chest-3,0x8f7bd8);link(body,x-6,chest,x+4,chest+9,3,2,1);link(body,x+4,chest+9,x+11,chest,2,2,1);}
      else{link(body,x-6,chest-1,R((x-6+nx)/2)-4,R((chest+ny)/2),3,2,1);link(body,R((x-6+nx)/2)-4,R((chest+ny)/2),nx,ny,2,2,1);for(let i=-1;i<2;i++){line(body[3],nx,ny,nx+i*2,ny+5,2);box(B[4],nx+i*2,ny+6);}}
      if(spell||strike>0)for(let i=0;i<4;i++)gleam(i%2?wing[4]:eye,x-20+i*13,R(chest+26-((beat*4+i*9)%34)),1);
      return {lean:x,chest,waist,head,hx,width:7,wing,eye,beatW,lowW:low,y};
    }

    // jelly: a slow cube of alchemical waste. Whatever it ate last still floats in it.
    const slime=[
      [0x10261f,0x1f5a41,0x36935a,0x6fcf6e,0xd2f59a],[0x122a30,0x1f5d63,0x338f8f,0x6cc9b4,0xcdf7dc],
      [0x222a12,0x4c611f,0x7f9a33,0xb9d15a,0xf2f7a8],[0x1d2431,0x35566f,0x4f8b9e,0x86c5c4,0xdcf6ee]][v];
    const squash=(walk?3*abs(w):sleep?7+b:sit?4:1.5*w)+(hurt?6*q:0)+6*wind+(strike<0?-strike*16:0)-(cheer?6*q:0)-(strike>0?4*strike:0);
    const jump=R(6*send+(cheer?7*q:0)+(run?4*max(0,b):0)),x=R(strike*11+(walk?3*w:0)+after*4-(hurt?5:0));
    const wide=R(25+squash*.9),tall=R(47-squash*1.7),base=65-jump,top=base-tall,tilt=R((strike>0?strike*8:walk?3*w:w)+wave*.4);
    at(x,0);
    // Outline, shell, lit slab and a pale upper lid: the same three-value modelling as stone, but wet.
    poly(slime[0],-wide-2,base,-wide+1,top+9,-wide+8+tilt,top+1,wide-9+tilt,top,wide-1+tilt*.6,top+9,wide+3,base-4,wide-1,base+1);
    poly(slime[1],-wide,base-1,-wide+3,top+10,-wide+9+tilt,top+2,wide-10+tilt,top+1,wide-2+tilt*.6,top+10,wide+1,base-4,wide-2,base);
    poly(slime[2],-wide+4,base-4,-wide+6,top+12,wide-12+tilt*.7,top+11,wide-9,base-5);
    poly(slime[3],-wide+6+tilt*.6,top+9,-wide+10+tilt,top+3,wide-11+tilt,top+2,wide-5+tilt*.6,top+9,wide-14+tilt*.7,top+12,-wide+8,top+13);
    line(slime[4],-wide+10+tilt,top+4,wide-14+tilt,top+3,2);line(slime[3],-wide+4,top+14,-wide+3,base-8,2);line(slime[4],-wide+5,top+15,-wide+4,top+23);
    // Swallowed: a skull, a broken sword, coins.
    const dr=R(2*sin(phase+1)),ds=R(2*cos(phase));
    line(S[1],8,top+19+ds,17,base-10+ds,3);line(S[3],8,top+19+ds,16,base-11+ds);line(G[2],5,top+23+ds,12,top+18+ds,2);
    oval(slime[1],-7,base-13+dr,8,7);oval(B[1],-7,base-13+dr,6,6);oval(B[2],-8,base-14+dr,5,4);box(B[1],-9,base-9+dr,6,4);box(ink,-10,base-14+dr,3,3);box(ink,-5,base-14+dr,3,3);box(ink,-7,base-10+dr,1,2);
    for(const [u,z] of [[-15,8],[3,6],[13,5]]){oval(G[1],u,base-z-ds,3,2);oval(G[3],u,base-z-1-ds,2,1);}
    // Eyes swim near the front, one larger than the other. The mouth opens on the attack.
    const ey=top+17+ds,gape=pose==='attack'?R(3+7*max(0,strike)):spell||eat||cheer||panic?5:talk?2+abs(wave):1;
    for(const [u,r] of [[-8+tilt*.5,5],[7+tilt*.5,4]]){
      const n=u>0?1:-1;
      if(shut){line(slime[0],u-r+1,ey+1,u+r-1,ey+1,2);continue;}
      poly(slime[0],u-r-2,ey-(n>0?1:4),u+r+2,ey-(n>0?4:1),u+r+1,ey+3,u,ey+5,u-r-1,ey+3);
      poly(0xffc94d,u-r,ey-(n>0?0:2),u+r,ey-(n>0?2:0),u+r-1,ey+2,u,ey+3,u-r+1,ey+2);
      box(0xfffbd0,u-1,ey,3,2);box(ink,u+(panic?2:1),ey-1,1,4);
    }
    poly(slime[0],-9+tilt*.4,ey+8,9+tilt*.4,ey+8,7+tilt*.4,ey+9+gape,-6+tilt*.4,ey+10+gape);
    if(gape>3)for(let i=0;i<4;i++)poly(slime[4],-7+i*4+tilt*.4,ey+8,-4+i*4+tilt*.4,ey+8,-6+i*4+tilt*.4,ey+11);
    // Bubbles, drips, foot.
    for(let i=0;i<4;i++){const l=((phase/6.283)+i*.27)%1,u=[-17,15,-1,19][i],z=R(base-7-l*(tall-19));ring(slime[4],u,z,i%2?2:1);}
    for(let i=0;i<5;i++){const u=-wide+4+i*(wide*2-8)/4;oval(slime[1],u,base,5,1);line(slime[3],u-3,base-1,u,base-1);}
    if(eat){oval(U[2],0,ey+12,3,2);box(U[4],-1,ey+11,2);}
    if(spell||pose==='attack'&&beat>=5&&beat<9)for(const s of [-1,1])for(let i=0;i<3;i++)oval(slime[3],s*(wide+4+i*4+send*4),R(base-8-i*7-10*send+8*after),2,2);
    at();
    return {lean:x,chest:top+20,waist:base-10,head:top+10,hx:x+tilt,width:wide,slime,top,base,tilt,wide,ds};
  }

  // Equipment. Level II is one honest upgrade, level III picks a silhouette per path.
  function ydNewFigureLevel(t,v,level,branch,pose,phase,q,a,h){
    const {at,poly,box,line,oval,gem,gleam,ring,link,colors:C,ink,ember,mint,lean:x,chest:y,head,hx}=a;
    const {iron:S,brass:G,bone:B,hide:L,wine:V,pine:P,mist:M,iris:I,copper:U,coal:K,smoke:D,ash:A,moss:O}=C;
    const {thorn,plate,skull,coin,flame,flask}=h,elite=level>=3,b=elite&&branch==='B',first=elite&&!b;
    const sleep=pose==='sleep',R=Math.round,wave=sleep?0:R(Math.sin(phase)*2);
    const crown=(p,jewel,u=0,z=0,r=10)=>{
      poly(ink,u-r-1,z+3,u-r-2,z-8,u-r*.4,z-2,u,z-12,u+r*.4,z-2,u+r+2,z-8,u+r+1,z+3);
      poly(p[1],u-r,z+2,u-r-1,z-6,u-r*.4,z-1,u,z-10,u+r*.4,z-1,u+r+1,z-6,u+r,z+2);
      line(p[3],u-r,z+1,u+r,z,2);line(p[4],u-r-1,z-5,u-r*.5,z-1);line(p[4],u,z-9,u+2,z-4);gem(jewel,u,z-2,2);
    };
    const chain=(u,z,n,p,s=1)=>{for(let i=0;i<n;i++)ring(i%2?p[2]:p[3],u+R(wave*i*.25),z+i*4,2,3);};
    if(t==='jailer'){
      at(x,y);
      for(const s of [-1,1])plate(elite?b?U:G:S,s*13-1,0,6,first?mint:b?ember:G[4]);
      if(first){           // two locks: a padlock on the chest and a second key across the back
        line(ink,-14,16,-29,-24,6);line(G[2],-14,16,-29,-24,4);line(G[4],-15,14,-29,-23);ring(ink,-31,-29,6);ring(G[2],-31,-29,5);ring(G[4],-32,-30,4);
        line(G[2],-19,2,-27,5,3);line(G[2],-17,8,-25,11,3);
        ring(S[3],3,6,5,5);poly(ink,-5,9,11,8,11,21,-5,22);poly(G[1],-4,10,10,9,10,20,-4,21);poly(G[3],-3,11,4,10,4,17,-3,18);oval(ink,4,14,2,2);line(ink,4,14,4,18,2);gleam(G[4],9,8,1);
      }
      if(b){               // the heavy shackle: ball, chain and a spiked collar
        for(let i=0;i<4;i++)thorn(B,-13+i*8,3,-17+i*10,-6-(i%2)*2,3);
        chain(-17,6,5,S);oval(ink,-18+wave,31,9);oval(D[1],-18+wave,31,8);oval(D[2],-20+wave,29,5,4);box(D[4],-22+wave,27,3,2);
        for(let i=0;i<5;i++){const n=i*1.257+.3;thorn(S,-18+wave+R(6*Math.cos(n)),31+R(6*Math.sin(n)),-18+wave+R(12*Math.cos(n)),31+R(12*Math.sin(n)),2);}
      }
      at(hx,head);
      const e=elite?b?U:G:S;
      line(e[1],-11,-11,11,-12,4);line(e[3],-10,-12,10,-13,2);
      if(!elite)for(const s of [-1,1])thorn(S,s*9,-11,s*13,-19,3);
      if(first)crown(G,mint,0,-14,9);
      if(b){thorn(B,-9,-10,-20,-24,4);thorn(B,9,-11,20,-25,4);}
    }else if(t==='bridgetroll'){
      at(x,y);
      plate(elite?b?S:G:L,-15,-3,9,elite?first?0xffdf6c:0xa7ddff:G[3]);line(L[1],-10,2,11,18,4);line(L[3],-10,1,11,17);
      if(first){           // the collector: a chest of tolls on the hump, coins on strings
        at(x-13,y-19);poly(ink,-13,9,-14,-6,-9,-13,8,-15,13,-7,13,7);poly(L[1],-12,8,-13,-5,12,-7,12,6);poly(L[2],-12,-5,-8,-11,7,-13,11,-7);line(G[3],-13,-5,12,-7,3);line(G[2],-6,-11,-6,8,3);line(G[2],7,-13,7,6,3);gem(G[4],1,-4,3);
        for(let i=0;i<3;i++)coin(-9+i*8,-15-(i%2)*4,4);
        at(x,y);for(let i=0;i<4;i++){const u=-6+i*5,z=21-Math.abs(i-1.5)*2;line(G[2],u,z-5,u,z);coin(u,z+3,2);}
      }
      if(b){               // the pier: a stone arch block with an iron bar
        at(x-14,y-14);poly(ink,-16,14,-17,-13,-6,-20,9,-18,14,-5,12,13);poly(S[1],-15,13,-16,-12,-6,-18,8,-16,13,-5,11,12);poly(S[2],-14,11,-15,-11,-6,-16,3,-15,2,9);
        for(let i=0;i<3;i++)line(S[0],-15,-8+i*7,12,-10+i*7,1);line(S[0],-5,-16,-5,-9);line(S[0],3,-9,3,-3);line(S[4],-14,-11,-6,-16);
        poly(P[2],-17,-12,-7,-20,4,-19,-2,-15,-4,-10,-9,-13,-14,-6);line(P[4],-15,-12,-7,-18);
      }
      at(hx,head);
      const e=elite?b?S:G:S;
      poly(ink,-12,-3,-11,-13,0,-18,10,-13,12,-5,2,-8);poly(e[1],-11,-4,-10,-12,0,-16,9,-12,11,-6,1,-9);poly(e[2],-10,-5,-9,-11,-1,-15,2,-10);line(e[4],-9,-11,-1,-15);line(e[3],-11,-4,11,-7,2);
      if(first){thorn(G,-1,-14,1,-25,4);gem(0xffdf6c,1,-11,3);}
      if(b){thorn(B,-9,-11,-19,-22,4);thorn(B,8,-12,18,-23,4);}
    }else if(t==='slaggolem'){
      at(x,y);
      for(const s of [-1,1]){plate(elite?b?S:G:S,s*17-1,-3,8,ember);if(!elite)thorn(S,s*18,-8,s*22,-18,3);}
      if(first){           // crucible: molten metal spills over the shoulders
        for(let i=0;i<4;i++)flame(-22+i*4,-9-(i%2)*3,12+i*2);flame(20,-8,13);
        at(hx,head);poly(ink,-14,-6,-12,-14,13,-15,14,-7);poly(G[1],-13,-7,-11,-13,12,-14,13,-8);poly(G[2],-12,-8,-10,-13,3,-14,4,-8);line(G[4],-12,-13,12,-14,2);for(let i=0;i<3;i++)flame(-6+i*7,-14,10+(i%2)*4);
      }else if(b){         // cooled crust: jagged plates like a wall
        for(let i=0;i<5;i++)thorn(A,-20+i*4,-4+i,-33+i*5,-19-(i%2)*7,5);thorn(A,17,-6,29,-22,5);thorn(A,20,0,34,-9,5);
        at(hx,head);poly(ink,-13,1,-12,-12,1,-19,12,-12,13,-1,2,-6);poly(S[1],-12,0,-11,-11,1,-17,11,-11,12,-2,2,-8);poly(S[2],-11,-3,-10,-11,0,-16,2,-9);line(S[4],-10,-11,0,-16);line(S[3],-12,0,2,-7,2);line(S[3],2,-7,12,-2,2);thorn(A,1,-14,3,-29,5);
      }else{at(hx,head);line(S[1],-12,-8,11,-9,4);line(S[3],-11,-9,10,-10,2);gem(ember,1,-9,3);}
      at();for(const [u,z] of [[a.nx,a.ny],[a.fx,a.fy]]){const e=elite?b?S:G:S;line(e[1],u-7,z-6,u+7,z-7,4);line(e[3],u-7,z-7,u+7,z-8,2);}
    }else if(t==='hoarder'){
      at(a.sx,a.sy);line(G[1],-14,2,13,0,4);line(G[3],-14,1,13,-1,2);poly(ink,-5,-4,5,-5,5,6,-5,7);poly(G[2],-4,-3,4,-4,4,5,-4,6);box(ink,-1,0,2,4);
      if(first){           // secret pocket: a small strongbox and keys on top of the sack
        at(a.sx,a.sy-24);poly(ink,-13,8,-13,-8,11,-10,12,6);poly(S[1],-12,7,-12,-7,10,-9,11,5);poly(S[2],-12,-7,10,-9,10,-4,-12,-2);line(S[4],-12,-7,10,-9);line(G[3],-12,-1,11,-3,2);gem(mint,-1,0,3);
        ring(G[3],15,8,4);for(let i=0;i<3;i++){line(G[3],12+i*3,12,11+i*4+wave,20,2);box(G[4],11+i*4+wave,19,3);}
      }
      if(b){               // jealous guard: a halo of floating coins and a barbed sack
        at(a.sx,a.sy);for(let i=0;i<4;i++)thorn(B,-13+i*2,-9+i*6,-25+i,-15+i*7,3);
        at(x,y);for(let i=0;i<6;i++){const n=phase*.5+i*1.047;coin(R(30*Math.cos(n)),R(-4+13*Math.sin(n)),3);}
      }
      at(hx,head);
      if(!elite){gem(G[4],-5,-13,3);line(G[3],-10,-8,2,-15,2);}
      if(first)crown(G,mint,-1,-15,8);
      if(b){thorn(B,-9,-9,-17,-22,4);thorn(B,3,-15,6,-28,4);gem(V[4],-3,-12,3);}
      at(a.fx,a.fy);gem(first?mint:b?V[4]:G[4],0,0,2);
    }else if(t==='mourner'){
      at(x,y);line(S[3],-7,-1,2,5,2);line(S[3],2,5,8,0,2);gem(a.tear,2,6,3);chain(2,12,2,S);
      if(first){           // the long wail: raven wings folded into the veil
        for(let i=0;i<6;i++)thorn(D,-7,2,-38+i*4,-20+i*8+wave,5);for(let i=0;i<4;i++)thorn(D,8,2,33-i*5,-15+i*8-wave,4);gem(ember,-9,0,3);
      }
      if(b){               // black pearls: an urn of tears and ropes of beads
        for(let j=0;j<2;j++)for(let i=0;i<6;i++){const u=-9+i*4,z=5+j*5+Math.abs(i-2.5)*-1.4+4;oval(ink,u,z,2);box(a.tear,u-1,z-1);}
        at(x-14,y+16+wave*.4);poly(ink,-9,-8,9,-9,11,1,5,12,-5,12,-10,2);poly(S[1],-8,-7,8,-8,9,1,4,10,-4,10,-8,2);poly(S[2],-7,-6,1,-7,0,8,-3,9,-7,2);line(S[4],-8,-8,8,-9,2);oval(a.tear,0,-9,6,2);gem(a.tear,1,1,3);for(let i=0;i<3;i++)gleam(a.tear,-5+i*5,-15-i%2*5+wave,1);
      }
      at(hx,head);
      const e=elite?b?S:G:S;line(e[1],-10,-9,10,-10,4);line(e[3],-9,-10,9,-11,2);
      if(first){ring(D[3],0,-14,17,13);for(let i=0;i<5;i++){const n=Math.PI+i*Math.PI/4;thorn(D,R(17*Math.cos(n)),-14+R(13*Math.sin(n)),R(24*Math.cos(n)),-14+R(19*Math.sin(n)),3);}}
      if(b){for(let i=0;i<5;i++)gem(a.tear,-9+i*5,-12-(i%2)*2,2);ring(a.tear,0,-26,13,3);}
      if(!elite)gem(a.tear,0,-11,3);
    }else if(t==='mara'){
      const p=a.wing;
      at(x,y);poly(ink,-10,-4,0,3,10,-4,8,6,0,10,-9,6);poly(p[1],-9,-3,0,4,9,-3,7,5,0,8,-8,5);line(p[4],-9,-3,0,3);line(p[4],0,3,9,-3);gem(a.eye,0,4,3);
      if(first){           // leaden dream: hourglass and a stone collar
        for(let i=0;i<5;i++)thorn(S,-10+i*5,2,-17+i*8,11-Math.abs(i-2)*7,3);
        at(x-16,y+16+wave*.4);line(G[2],-8,-11,8,-11,4);line(G[4],-8,-12,7,-12);line(G[2],-8,11,8,11,4);poly(ink,-6,-9,6,-9,1,0,6,9,-6,9,-1,0);poly(M[2],-5,-8,5,-8,0,0,5,8,-5,8,0,0);poly(G[3],-2,-4,2,-4,0,0);poly(G[3],-4,8,-1,3,2,3,4,8);
      }
      if(b){               // shared dream: smaller moths follow her
        for(const [u,z,s] of [[-27,-15,1],[27,-20,-1],[-24,19,1],[25,14,-1]]){at(x+u,y+z+R(3*Math.sin(phase+u)),s);const f=R(3*Math.cos(phase*2+u));for(const d of [-1,1]){poly(ink,0,0,d*9,-7+f,d*8,3+f,0,5);poly(p[2],0,0,d*7,-5+f,d*6,2+f,0,4);box(a.eye,d*5,-2+f,2,2);}line(B[2],0,-3,0,5,2);}
      }
      at(hx,head);
      if(!elite){line(G[1],-7,-9,8,-9,3);line(G[3],-6,-10,7,-10);gem(a.eye,1,-9,2);}
      if(first)crown(S,a.eye,1,-10,8);
      if(b){ring(a.eye,1,-19,13,4);for(let i=0;i<4;i++)gem(p[4],-9+i*7,-15-(i%2)*3,2);}
    }else if(t==='jelly'){
      const s=a.slime,top=a.top,w=a.wide,z=a.tilt;
      at(x,0);
      // A knight's helm half sunk into the lid.
      const cap=(p,j)=>{poly(ink,-11+z,top+5,-10+z,top-7,-2+z,top-13,9+z,top-8,11+z,top+4);poly(p[1],-10+z,top+4,-9+z,top-6,-2+z,top-11,8+z,top-7,10+z,top+3);poly(p[2],-9+z,top+2,-8+z,top-6,-2+z,top-10,1+z,top-5,0+z,top+3);line(p[4],-8+z,top-6,-2+z,top-10);line(ink,-6+z,top,9+z,top-1,2);line(p[3],-10+z,top+4,10+z,top+3,2);if(j)gem(j,1+z,top-5,2);};
      if(!elite){cap(S,s[4]);for(const u of [-1,1])gem(s[4],u*(w-6),a.base-20,3);}
      if(first){           // hungry: spines of swallowed blades
        cap(S,ember);for(const [u,k,p] of [[-19,17,S],[-12,20,B],[13,21,S],[20,15,B]])thorn(p,u+z,top+6,u*1.45+z,top-k+4,3);
        for(const u of [-1,1])for(let i=0;i<2;i++)thorn(B,u*(w-3),a.base-26+i*11,u*(w+11),a.base-30+i*11,3);
        skull(15,a.base-20+a.ds,ember);
      }
      if(b){               // saturated: flasks dissolved into it, a froth crown
        for(let i=0;i<7;i++){const u=-w+9+i*(w*2-18)/6+z,r=3+(i%2)*2;oval(s[0],u,top-1-(i%3)*3,r+1);oval(s[3],u,top-1-(i%3)*3,r);box(s[4],u-1,top-3-(i%3)*3,2,2);}
        flask(-16,top+29+a.ds,V);flask(17,top+33-a.ds,M);ring(s[4],0,top-17+wave,5);ring(s[4],9,top-25+wave,3);
      }
    }
    at();
  }
