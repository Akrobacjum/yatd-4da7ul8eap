  // Seven species that joined with the fittings of new_content.js. Same grid, palettes, joints and light as
  // the rest of the bestiary. characters.js asks for ydNewDress and YD_NEW_TOOL while it draws the shared
  // rig, monster_levels.js calls ydNewFigureLevel for the equipment of levels II, III A and III B.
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
    const bob=walk?-abs(stride)*.34:w,wave=sleep?0:R(w*2),lag=sleep?0:R(b*2);

    // The jelly: half a hero still inside it, and it is delighted.
    const {atan2}=Math;
    const s=[[0x0f2a30,0x1c5a4d,0x2f9160,0x6fd46a,0xe2ff9c],[0x2a1236,0x5a2268,0x9a3a8c,0xe566ac,0xffc7ec],[0x10263f,0x1d4c7a,0x2f86b0,0x5fd0dc,0xd8fff6],[0x3a1c14,0x7a3a1c,0xc06a26,0xf2ab42,0xffeea0]][v];
    const base=65,squash=(sleep?10:sit?4:0)+(walk?abs(w)*5:w*1.2)+(hurt?6:0)-strike*7+wind*8-send*9,wide=R(26+squash*.5),top=R(12+squash*1.15),tilt=R(strike*8+after*4+(walk?w*3:lag*.6)),hgt=base-top;
    const x=R(walk?w*2:0),yy=k=>R(base-hgt*k),dome=(m)=>[-wide+m,base-m*.6,-wide-1+m,yy(.22),-wide+2+m,yy(.48),R(-wide*.72)+tilt*.5+m*.8,yy(.74),R(-wide*.34)+tilt+m*.4,yy(.94)+m,tilt+1,top+m,R(wide*.42)+tilt-m*.4,yy(.93)+m,R(wide*.78)+tilt*.5-m*.8,yy(.72),wide-1-m,yy(.44),wide+2-m,yy(.2),wide+1-m,base-m*.6];
    // Puddle and drips.
    at(x,0);poly(ink,-wide-9,65,-wide-4,59,wide+3,59,wide+10,65);poly(s[1],-wide-7,64,-wide-3,60,wide+2,60,wide+8,64);line(s[3],-wide-5,62,-wide+3,61);line(s[2],wide-2,62,wide+6,63);
    // The sword arm of the last guest still waves above the surface.
    const wv=R(sin(phase*1.0)*3),ax=-11+tilt;
    line(ink,ax,top+12,ax-7+wv*.5,top-9,8);line(S[1],ax,top+12,ax-7+wv*.5,top-9,6);line(S[3],ax-1,top+10,ax-7+wv*.5,top-8,2);line(G[3],ax-8,top+1,ax-1,top+3,2);
    oval(ink,ax-8+wv*.5,top-11,5);oval(L[2],ax-8+wv*.5,top-11,4);oval(L[3],ax-9+wv*.5,top-12,2);
    {const u=ax-8+wv*.5,z=top-12;line(ink,u-2,z+3,u-9+wv,z-20,6);line(S[2],u-2,z+2,u-9+wv,z-19,4);line(S[4],u-3,z,u-9+wv,z-18);line(G[2],u-8,z-3,u+5,z-6,3);line(G[4],u-8,z-4,u+5,z-7);}
    // One pseudopod with manners.
    const px=wide-1,py=yy(.42)+R(cheer?-18*q:talk?-6+w*3:w*2)-R(max(0,strike)*8),qx=wide+10+R(max(0,strike)*13)+R(send*8);
    at(x,0);link([s[0],s[1],s[2],s[3]],px-7,yy(.2),px+5,py+8,6,5,1);link([s[0],s[1],s[2],s[3]],px+5,py+8,qx,py-3,5,4,1);oval(ink,qx,py-4,5);oval(s[2],qx,py-4,4);oval(s[3],qx-1,py-5,2);
    poly(ink,...dome(-1));poly(s[1],...dome(0));poly(s[2],...dome(3));
    // Inside: ribs, a surprised skull in a kettle hat, a boot, coins and bubbles.
    const f=R(b*1.5),mx=(p,n=2)=>p[n];
    at(x-15+tilt*.5,yy(.6)+f);
    for(let i=0;i<3;i++){line(s[1],-5,13+i*4,6,12+i*4,3);line(B[2],-5,12+i*4,6,11+i*4,2);}line(B[1],1,9,2,23,2);
    oval(s[1],0,2,8,8);oval(B[2],0,2,7,7);oval(B[3],-1,1,6,5);box(ink,-5,1,3,4);box(ink,1,1,3,4);box(mint,-4,3);box(mint,2,3);oval(ink,0,8,2,2);
    poly(s[1],-11,-2,-6,-9,5,-9,10,-3);poly(S[2],-10,-3,-5,-8,4,-8,9,-4);line(S[4],-5,-8,3,-8);line(S[3],-11,-3,10,-4,2);
    at(x+14+tilt*.2,yy(.2)-f);poly(s[1],-6,-8,1,-8,1,-1,8,0,8,5,-6,5);poly(L[2],-5,-7,0,-7,0,0,7,1,7,4,-5,4);line(L[3],-4,-7,-4,2);line(G[3],-5,-4,0,-4);
    at(x,0);for(const [u,k] of [[-3,.1],[3,.06],[-14,.07]]){oval(s[1],u,yy(k),3,2);oval(G[3],u,yy(k),2,1);}
    // Lit shell in front of it all.
    poly(s[3],R(-wide*.62)+tilt*.6,yy(.78),R(-wide*.3)+tilt,yy(.92),tilt+2,top+4,R(wide*.4)+tilt,yy(.9),R(wide*.1)+tilt,yy(.88),R(-wide*.3)+tilt,yy(.85),R(-wide*.6)+tilt*.6,yy(.7));
    line(s[4],R(-wide*.32)+tilt,yy(.93),tilt+2,top+3,2);line(s[3],-wide+4,yy(.5),-wide+3,yy(.14),2);box(s[4],-wide+4,yy(.42),2,5);
    for(let i=0;i<4;i++){const n=(phase/6.283+i*.27)%1;ring(s[4],R(-wide*.5+i*wide*.34+tilt*n),R(base-6-(hgt-12)*n),i%2?2:1);}
    // Face: slanted eyes, a grin wider than good manners allow and a tongue.
    const e=x+8+tilt*.6,ez=yy(.52);at(e,ez);
    if(shut){line(ink,-9,1,-2,3,3);line(ink,5,3,13,0,3);}
    else{for(const d of [-1,1]){const u=d<0?-6:9;poly(ink,u-6,d<0?-6:-1,u+6,d<0?-1:-6,u+5,5,u-4,5);poly(0xffe45c,u-4,d<0?-3:0,u+4,d<0?0:-3,u+3,3,u-3,3);poly(0xfffbd0,u-3,d<0?-2:1,u+3,d<0?1:-2,u,1);line(ink,u+1,-2,u+1,3,2);}
      line(ink,-13,-8,-1,-2,3);line(ink,4,-2,16,-8,3);}
    const gape=spell||cheer||eat||strike>0?5:0;
    poly(ink,-12,8,-4,10,8,10,17,6,15,14+gape,7,19+gape,-4,19+gape,-10,14+gape);poly(V[1],-9,11,-3,12,8,12,14,9,12,14+gape,6,17+gape,-3,17+gape,-8,14+gape);
    poly(V[3],-2,17+gape,0,14+gape,7,13+gape,9,16+gape,5,18+gape);line(V[4],1,15+gape,6,14+gape);
    for(let i=0;i<6;i++){const u=-9+i*4,z=i<1?9:i>4?8:10;poly(B[4],u-1,z,u+3,z,u+1,z+(i===1||i===4?6:4));}
    for(let i=0;i<3;i++)poly(B[3],-5+i*5,19+gape,-2+i*5,19+gape,-3+i*5,16+gape);
    line(s[4],-14,9,-12,7);line(s[4],18,8,16,5);
    if(!sleep)gem(s[3],15,R(18+gape+((phase*2)%9)),1);
    at();
    return {lean:x,chest:top+20,waist:base-10,head:top+10,hx:x+tilt,width:wide,slime:s,top,base,tilt,wide,ds:f};
  }

  // Skin, weapon and costume of the newcomers. Six of them stand on the shared rig of characters.js, so
  // they breathe, walk, strike and sleep exactly like the goblin, the ogre or the ghost. Only the jelly
  // has a body of its own.
  function ydNewSkin(t,v,C){
    return {jailer:[C.ash,C.pale,C.ash,C.umber][v],mourner:C.coal,slaggolem:[[0x17111c,0x302730,0x56464f,0x86706f,0xbfa391],[0x15131f,0x2a2a38,0x4a4c60,0x767a8c,0xb0b4c0],[0x1b1016,0x3a2526,0x634038,0x946450,0xcb9a78],[0x14151a,0x2b3032,0x4c5653,0x7a867a,0xb4bda8]][v],hoarder:[C.moss,C.pale,C.olive,C.ash][v],
      bridgetroll:[C.tide,C.mist,C.tide,C.iris][v],mara:C.mist}[t]||C.moss;
  }
  // Weapons live in the coordinates of the fist: up is away from the hand.
  const YD_NEW_TOOL={
    key({rod,shape,at,ring,gem,ink,ember,phase,colors:{brass:G,wine:V}}){
      rod(ink,0,17,0,-31,6);rod(G[1],0,17,0,-30,4);rod(G[3],1,16,1,-29,2);
      for(const d of [10,-6,-13])rod(G[4],-2,d,2,d,2);
      // The bit is a cleaver with a keyhole maze cut into it.
      shape(ink,1,-33,16,-34,18,-15,11,-13,1,-14);
      shape(G[2],2,-32,15,-33,17,-16,12,-15,12,-19,8,-19,8,-16,2,-15);
      shape(G[3],2,-31,14,-32,15,-24,9,-23,9,-19,2,-19);rod(G[4],3,-32,15,-33);rod(G[4],16,-31,17,-17);
      rod(ink,6,-28,6,-24,2);rod(ink,11,-26,11,-22,2);
      const [u,w]=at(0,22);ring(ink,u,w,8);ring(G[2],u,w,7);ring(G[3],u,w,6);gem(ember,u,w,2);
      rod(V[3],-1,14,-5,20+(phase>3?1:0),2);
    },
    kerchief(){},
    slag({rod,shape,at,gem,gleam,ink,ember,colors:{iron:S,coal:K,rust:F},garnet,wave}){
      rod(ink,0,13,0,-20,6);rod(S[1],0,12,0,-20,4);rod(S[3],1,11,1,-18,2);for(const d of [8,2,-6])rod(F[2],-2,d,2,d,2);
      // A ladle of slag that set solid around the haft, still glowing in the cracks.
      shape(ink,-15,-18,-12,-32,-1,-37,13,-33,17,-22,12,-13,-9,-12);
      shape(K[1],-14,-19,-11,-31,-1,-35,12,-32,15,-22,11,-15,-8,-14);
      shape(K[2],-12,-22,-9,-30,0,-34,6,-31,1,-24);shape(K[3],-9,-29,-1,-33,3,-31,-4,-27);
      rod(garnet[4],-12,-19,-4,-22,2);rod(ember,-4,-22,1,-17,2);rod(ember,1,-17,8,-25,2);rod(garnet[4],8,-25,14,-24,2);rod(ember,-1,-26,3,-29);
      const [u,w]=at(1,-18);gem(0xfff0a8,u,w,2);const [m,n]=at(10,-36);gleam(ember,m,n-wave,1);
    },
    pick({rod,shape,at,gem,gleam,ink,mint,colors:{brass:G,hide:L,iron:S}}){
      rod(ink,0,10,0,-22,5);rod(L[2],0,9,0,-21,3);rod(L[3],1,8,1,-19);for(const d of [6,0])rod(G[3],-1,d,2,d,2);
      shape(ink,-16,-11,-13,-22,-3,-28,7,-27,18,-19,19,-14,6,-20,-3,-20,-11,-15);
      shape(G[2],-15,-13,-12,-21,-3,-26,7,-25,17,-18,6,-22,-3,-22,-11,-17);
      shape(G[3],-13,-18,-9,-23,-3,-26,6,-25,-3,-24);rod(G[4],-8,-23,6,-25);
      const [u,w]=at(0,-23);gem(mint,u,w,3);const [m,n]=at(17,-19);gleam(G[4],m,n,1);
    },
    // The toll barrier, torn out of its hinge, with the plate still on it.
    barrier({rod,shape,at,poly,oval,ring,gem,line,ink,ember,colors:{bone:B,wine:V,brass:G,iron:S,hide:L}}){
      rod(ink,0,20,0,-40,7);
      for(let i=0;i<10;i++)rod(i%2?B[3]:V[2],0,19-i*6,0,14-i*6,5);
      for(let i=0;i<10;i++)rod(i%2?B[4]:V[3],2,18-i*6,2,14-i*6);
      rod(S[1],-3,20,3,20,4);rod(S[3],-3,18,3,18);
      const [u,w]=at(0,-26);
      oval(ink,u,w,11);oval(V[2],u,w,10);oval(V[3],u-1,w-1,8);oval(B[3],u,w,7);oval(G[2],u,w,5);oval(G[3],u-1,w-1,4);poly(ink,u-3,w+3,u-4,w-3,u-1,w,u,w-4,u+1,w,u+4,w-3,u+3,w+3);
      const [m,n]=at(0,-41);gem(ember,m,n,2);
    },
    // A crook for counting sheep. The sheep has been counted.
    sheep({rod,shape,at,oval,box,ring,gem,line,ink,wave,colors:{bone:B,iris:I,brass:G,smoke:D}}){
      rod(ink,0,27,0,-18,5);rod(I[1],0,26,0,-18,3);rod(I[3],1,25,1,-16);for(const d of [20,8,-4,-11])rod(G[3],-1,d,1,d,2);
      const [u,w]=at(0,-26);
      for(const [a,b,r] of [[-6,-5,5],[0,-8,5],[6,-5,5],[-8,1,4],[8,1,4]]){oval(ink,u+a,w+b,r+1);}
      for(const [a,b,r] of [[-6,-5,5],[0,-8,5],[6,-5,5],[-8,1,4],[8,1,4]]){oval(D[3],u+a,w+b,r);oval(D[4],u+a-1,w+b-2,r-2);}
      for(const d of [-1,1]){ring(B[1],u+d*8,w+1,5,4);ring(B[2],u+d*8,w,4,3);}
      oval(ink,u,w,6,7);oval(B[2],u,w,5,6);oval(B[3],u,w-1,4,5);box(B[3],u-2,w+5,5,4);box(ink,u-1,w+7,1,2);box(ink,u+1,w+7,1,2);
      for(const d of [-4,2]){box(ink,u+d,w-1,3,3);box(0xff8fd0,u+d+1,w,1,1);}
      line(G[3],u-2,w+11,u-2,w+14);gem(G[4],u-2+wave,w+16,2);
    }
  };
  // behind: spine ornaments, drawn before the legs. Otherwise the head and all that hangs from it.
  function ydNewDress(t,behind,v,x,y,phase,pose,blink,beat,q,a){
    const {at,poly,box,line,oval,gem,gleam,ring,plume,colors:C,ink,ember,mint,steel,garnet,opal,amber,plum,jade,vellum,midnight}=a;
    const {iron:S,brass:G,bone:B,hide:L,wine:V,pine:P,mist:M,iris:I,copper:U,coal:K,smoke:D,ash:A,moss:O,olive:Y,tide:T,rust:F}=C;
    const {sin,cos,abs,round:R,PI}=Math,b=pose==='sleep'||pose==='rest'?0:R(sin(phase)*2),shut=blink||pose==='sleep'||pose==='hurt';
    const wide=pose==='attack'||pose==='cast'||pose==='cheer'||pose==='eat';
    function torn(p,len,w){
      const d=-w+b;
      poly(p[0],5,0,-6,-5,-14,0,d-2,len-7,d+3,len-10,d,len,d+10,len-5,-8,len+3,-2,len-3,3,len);
      poly(p[1],-6,-4,-12,1,d,len-10,d+8,len-16,d+4,len-5,-5,len-15,1,1);
      poly(p[2],-5,-4,-13,1,d+2,len-11,-9,9,-6,16);
      line(p[3],-8,-2,d+3,len-9);line(p[2],d+9,len-6,-9,len-2);
    }
    const key=(u,z,n=8)=>{ring(G[3],u,z,2);line(G[2],u,z+3,u,z+n,2);box(G[3],u,z+n-1,4,1);box(G[3],u,z+n-3,3,1);};
    at(x,y);
    if(t==='jailer'){
      if(behind){
        torn(garnet,39,27);
        // The ring of every cell in the dungeon hangs behind him like a dark sun.
        ring(ink,-9,-7,19,18);ring(G[1],-9,-7,18,17);ring(G[3],-9,-7,17,16);
        for(let i=0;i<7;i++){
          const n=PI*(.62+i*.17),u=-9+R(18*cos(n)),z=-7+R(17*sin(n));
          key(u+(i%2?b:0),z,7+i%3*2);
        }
        for(let i=0;i<5;i++)ring(i%2?S[2]:S[3],-20-R(i*1.4)+b,12+i*4,2,3);
        ring(S[3],-26+b,33,4,4);ring(S[1],-26+b,34,3,3);
        return;
      }
      // Black executioner's hood over an iron face. The keyhole is the third eye.
      poly(K[0],-11,14,-10,1,-6,-6,1,-14,6,-6,10,0,11,8,8,15,-4,17);
      poly(garnet[1],-10,13,-9,1,-5,-5,1,-12,5,-6,9,0,4,-1,-2,1,-5,12);
      poly(garnet[2],-9,8,-8,1,-4,-5,1,-11,0,-5,-5,3);line(garnet[3],-7,-1,0,-10);
      poly(steel[0],-6,1,1,-3,10,1,10,11,6,17,0,17,-5,11);
      poly(steel[2],-5,2,1,-1,9,2,9,8,-5,8);poly(steel[3],2,-1,8,2,9,5,3,5);line(S[4],2,-1,8,2);
      poly(steel[1],-5,9,9,9,6,16,0,16);
      for(let i=0;i<5;i++){box(ink,-3+i*2,10,1,5);box(steel[4],-4+i*2+1,10,1,wide?2:4);}
      line(G[3],-5,8,9,8);line(ink,-5,4,1,6,3);line(ink,4,6,9,4,3);
      if(!shut){line(ember,-3,5,0,6,2);line(ember,5,6,8,5,2);box(0xfff0b0,-1,6);box(0xfff0b0,5,6);}
      oval(ink,2,1,1,1);box(ink,2,2,1,3);box(ember,2,1);
      for(const d of [-1,1]){at(x,y,d);poly(ink,7,-2,13,-6,14,-14,18,-5,12,3);poly(steel[2],8,-2,13,-5,14,-12,16,-5,11,1);line(S[4],13,-6,14,-11);}
      // Spiked pauldron with a hanging padlock.
      at(x-13,y+16);
      for(let i=2;i>=0;i--){poly(steel[1],-7,i*4,-2,i*4-6,6,i*4-4,7,i*4,-6,i*4+3);line(steel[3],-6,i*4,4,i*4-5,2);}
      for(let i=0;i<3;i++)poly(S[3],i*4-7,0,i*4-12,-10+i,i*4-3,-3);
      ring(S[3],-3,13,3,3);poly(ink,-8,14,2,14,2,22,-8,22);poly(G[2],-7,15,1,15,1,21,-7,21);line(G[4],-7,15,1,15);box(ink,-4,17,2,3);
    }else if(t==='mourner'){
      if(behind){
        // A broken black sun, its rays ending in tears that never fall.
        ring(ink,0,-9,20,19);ring(plum[2],0,-9,19,18);ring(garnet[3],0,-9,17,16,2);
        for(let i=0;i<11;i++){
          const n=PI*(.88+i*.124),c=cos(n),s=sin(n),l=i%2?5:9;
          line(ink,R(18*c),-9+R(17*s),R((19+l)*c),-9+R((18+l)*s),3);line(i%2?plum[3]:garnet[3],R(18*c),-9+R(17*s),R((19+l)*c),-9+R((18+l)*s));
          if(!(i%2))gem(mint,R((20+l)*c),-9+R((19+l)*s)+(i%4?b:0),2);
        }
        torn(K,43,27);
        for(let i=0;i<3;i++){const u=-20-5*i,z=29+b-i*7;poly(garnet[1],-9,3,u,z,u-5,z-8,-17,z-1,-9,10);line(garnet[3],u,z,u-5,z-8);gem(mint,u-2,z-11,1);}
        return;
      }
      const {lean,chest,waist}=a;
      // Skirt front: crimson lining between the black strips, roses at the belt.
      at(0,waist);
      poly(garnet[1],-3,2,5,2,7+b,18,2+b,28,-2+b,19);poly(garnet[2],0,2,4,2,5+b,17,2+b,24);line(garnet[4],4,3,5+b,16);
      for(const [u,z] of [[-5,1],[0,3],[6,1]]){oval(ink,u,z,4,3);oval(V[2],u,z,3,2);box(V[4],u-1,z-1,2,1);box(V[3],u+1,z);}
      // The veil: a tall comb, black lace to the hip, a white porcelain face.
      at(x,y);
      poly(K[0],-11,4,-9,-7,-2,-12,7,-9,11,1,10,13,5,18,-4,16,-9,31+b,-15+b,35,-17+b,24);
      poly(K[2],-10,4,-8,-6,-2,-10,1,-8,-5,2,-7,17,-13+b,28,-14+b,20);line(D[4],-9,2,-3,-9);
      for(let i=0;i<4;i++)box(D[4],-9-i+R(b*i/4),8+i*5);
      poly(ink,-5,1,2,-3,9,1,9,10,3,17,-3,11);
      poly(B[2],-4,2,2,-2,8,2,8,9,3,15,-2,10);poly(B[4],-2,2,2,-1,7,2,7,8,3,13,-1,8);
      line(ink,-3,3,0,2);line(ink,4,2,7,3);
      if(shut){line(ink,-3,7,0,8,2);line(ink,4,8,7,7,2);}
      else{poly(ink,-3,5,0,5,1,8,-2,8);poly(ink,4,5,7,5,7,8,4,8);box(mint,-1,6,2,2);box(mint,5,6,2,2);box(0xffffff,-1,6);box(0xffffff,5,6);}
      // Mascara and two streams of tears.
      line(garnet[2],-2,9,-2,11);line(mint,-1,9,-1,14+abs(b));line(garnet[2],6,9,6,10);line(mint,5,9,5,13+abs(b));box(0xffffff,-1,12);box(0xffffff,5,11);
      wide?(oval(ink,2,12,2,3),box(V[3],1,13,2,1)):(line(ink,1,12,3,12),box(V[3],2,11));
      poly(G[1],-8,-6,-9,-13,-4,-10,-2,-17,2,-11,6,-16,7,-9,9,-5,0,-9);poly(G[3],-7,-7,-7,-11,-3,-9,-2,-15,1,-10,5,-13,6,-8);
      for(const [u,z] of [[-2,-17],[6,-16],[-9,-13]])gem(garnet[4],u,z,1);gem(mint,0,-9,2);
      for(const [u,z] of [[-9,-3],[-5,-6]]){oval(ink,u,z,4,4);oval(V[2],u,z,3,3);box(V[4],u-1,z-2,2,1);box(V[3],u,z+1,2,1);}
      // The famous handkerchief, wrung out for the ninth time tonight.
      if(!/sleep|rest|hurt|work|fallen/.test(pose)){
        const u=lean+20,z=chest+9+(pose==='cheer'?-16:0);at(u,z);
        poly(ink,-5,-4,5,-5,9+b,12,5+b,10,3+b,17,-1+b,11,-5+b,15);poly(B[3],-4,-3,4,-4,7+b,10,4+b,8,2+b,14,-1+b,9,-4+b,12);poly(B[4],-3,-3,1,-4,2+b,8,-2+b,8);line(V[3],-4+b,10,-1+b,8);line(V[3],3+b,12,7+b,9);
        for(let i=0;i<3;i++){const l=(phase/PI*.5+i/3)%1;box(mint,R(1+b+i*2-2),R(16+22*l),1,2);}
      }
    }else if(t==='slaggolem'){
      if(behind){
        // Two chimneys and a fan of slag that never quite cooled.
        for(let i=0;i<4;i++){const u=-15-i*5,z=-4+i*8;poly(K[0],-5,z+2,u-5,z-9,u-3,z+3,-6,z+12);poly(K[2],-7,z+3,u-3,z-6,u-2,z);line(ember,u-1,z-2,-9,z+5);}
        for(const [u,h] of [[-19,24],[-9,30]]){
          poly(ink,u-6,4,u-5,-h,u+5,-h-1,u+6,4);poly(steel[1],u-5,4,u-4,-h+1,u+4,-h,u+5,4);line(steel[3],u-3,3,u-3,-h+3,2);
          line(F[2],u-5,-h+9,u+5,-h+8,3);line(S[3],u-5,-h,u+5,-h-1,2);oval(ink,u,-h-1,4,1);box(ember,u-2,-h-1,4,1);
          for(let i=0;i<3;i++){const l=(phase/PI*.5+i/3+u*.1)%1;oval(D[2+(i%2)],R(u-3*l-5*l*l),R(-h-4-15*l),R(2+3*l),R(2+2*l));if(i===1)box(ember,u+2,R(-h-3-18*l));}
        }
        return;
      }
      const {lean,chest,waist,skin:Q}=a;
      // Furnace door in the chest.
      at(lean+1,chest+11);
      poly(ink,-11,-7,0,-10,11,-7,10,8,-10,8);poly(steel[1],-10,-6,0,-9,10,-6,9,7,-9,7);line(steel[3],-9,-6,0,-9);line(S[4],0,-9,8,-6);
      poly(garnet[2],-7,-4,0,-6,7,-4,6,5,-6,5);poly(garnet[4],-5,5,-5,-1,-2,1,0,-4-abs(b),2,0,5,-2,5,5);poly(ember,-3,5,-3,2,0,-1-abs(b),2,2,4,1,3,5);box(0xfff3b0,-1,3,2,2);
      for(let i=0;i<4;i++)line(ink,-6+i*4,-5,-6+i*4,5);box(G[3],-9,0,2,2);box(G[3],8,-1,2,2);
      for(const d of [-1,1]){at(lean,chest,d);poly(ink,8,3,11,-9,20,-8,24,2,20,10,11,9);poly(Q[1],9,3,12,-8,19,-7,22,2,19,8,12,8);poly(Q[2],10,0,12,-7,18,-6,16,0);line(Q[3],12,-7,18,-6);line(garnet[4],12,5,16,1,2);line(ember,16,1,21,3);}
      // Head: a cracked crucible with a stolen anvil for a hat.
      at(x,y+3);
      poly(ink,-11,1,-8,-5,8,-5,12,1,11,15,5,20,-6,20,-11,12);
      poly(Q[1],-10,1,-7,-4,7,-4,10,1,10,14,4,18,-5,18,-10,11);poly(Q[2],-8,1,-6,-4,2,-4,0,2,-4,8,-9,9);line(Q[4],-8,-1,-5,-4);line(Q[3],-8,10,-5,15,2);
      line(garnet[4],-9,-1,-3,1);line(ember,-3,1,-1,-3);line(garnet[4],-9,8,-5,10);line(ember,-5,10,-6,13);line(garnet[4],9,3,6,1);
      line(ink,-7,2,0,6,3);line(ink,4,6,10,3,3);
      if(!shut){poly(ember,-6,5,-1,7,-3,8,-6,7);poly(ember,5,7,10,4,9,7,6,8);box(0xfff3b0,-3,6,2,1);box(0xfff3b0,6,6,2,1);}
      poly(ink,-8,11,1,10,10,10,8,17,0,19,-6,17);poly(garnet[4],-6,12,1,11,8,11,7,15,0,17,-5,16);poly(ember,-4,14,1,13,7,13,4,16,-2,16);
      for(let i=0;i<4;i++){poly(steel[3],-6+i*4,11,-3+i*4,11,-4+i*4,14);if(i<3)poly(steel[2],-4+i*4,17,-1+i*4,17,-2+i*4,14);}
      if(wide)gleam(ember,11,16,1);
      for(const [u,z] of [[lean-10,chest+18],[lean+8,chest+17]]){at(u,z);line(garnet[4],-3,-3,1,0,2);line(ember,1,0,0,4);}
      at(x-1,y-6);
      poly(ink,-10,6,-6,1,-6,-3,-20,-5,-12,-11,10,-12,15,-9,14,-4,7,-2,7,1,11,6);
      poly(steel[1],-9,5,-5,1,-5,-4,-17,-6,-11,-10,9,-11,13,-8,13,-5,6,-3,6,1,9,5);poly(steel[2],-15,-6,-11,-10,9,-11,8,-7,-4,-6);line(S[4],-11,-10,9,-11);line(steel[3],-5,0,5,0);line(ember,-1,-8,5,-8);
      gleam(S[4],-13,-10,b>0?2:1);
    }else if(t==='hoarder'){
      if(behind){
        torn(I,27,18);
        // A strongbox with teeth, worn like a rucksack and fed until it no longer shuts.
        poly(ink,-34,-3,-13,-7,-7,-2,-7,21,-12,25,-32,23);poly(L[1],-33,-2,-13,-6,-8,-1,-8,20,-12,23,-31,21);poly(L[2],-32,0,-14,-4,-13,10,-31,13);
        for(const u of [-28,-17])line(G[2],u,-3,u+1,22,3);line(G[3],-32,8,-9,5,3);line(G[4],-32,7,-10,4);line(G[2],-31,21,-12,23,2);
        poly(ink,-24,5,-16,4,-16,13,-24,14);poly(G[2],-23,6,-17,5,-17,12,-23,13);gem(garnet[4],-20,8,1);
        for(const [u,z,r] of [[-31,-5,4],[-26,-8,5],[-19,-9,5],[-13,-8,4],[-23,-13,4],[-16,-14,4]]){oval(ink,u,z,r+1,r);oval(G[2],u,z,r,r-1);oval(G[3],u-1,z-1,r-1,r-2);box(G[4],u-1,z-2,2,1);}
        // A goblet, a sceptre and somebody's left arm in armour.
        line(ink,-29,-9,-37,-25,4);line(S[2],-29,-9,-36,-24,2);gem(garnet[4],-37,-27,3);
        poly(ink,-27,-15,-28,-25,-18,-26,-19,-16);poly(G[1],-26,-17,-27,-24,-19,-25,-20,-18);poly(G[3],-26,-19,-26,-24,-22,-24,-23,-18);gem(mint,-22,-21,1);
        line(ink,-12,-13,-7,-30,7);line(steel[2],-12,-13,-8,-28,5);line(steel[4],-13,-13,-10,-27);line(G[3],-12,-24,-5,-22,2);for(let i=0;i<3;i++)line(S[3],-9+i*2,-29,-10+i*3,-34+b,2);
        poly(ink,-34,-7,-37,-24,-33,-28,-30,-7);poly(L[1],-34,-8,-36,-22,-33,-25,-31,-8);line(G[3],-36,-22,-33,-25);
        const n=(phase/PI*.5)%1;oval(G[3],R(-35-4*n),R(2+32*n),2,R(2*abs(cos(phase*2)))||1);gleam(G[4],-19,-15,1+(b>0?1:0));
        return;
      }
      const {lean,chest,waist}=a;
      at(lean,chest);poly(G[1],-9,-3,0,1,9,-3,7,5,0,8,-8,4);poly(G[3],-8,-3,0,2,8,-3,6,2,0,5,-6,2);for(const u of [-6,-1,4]){gem([garnet[4],mint,0xb58cff][(u+6)/5],u,3,1);}
      at(0,waist);for(let i=0;i<3;i++){oval(ink,-6+i*2,4+i*2,3);oval(G[3],-6+i*2,4+i*2,2);box(G[4],-7+i*2,3+i*2);}
      at(x,y);
      // Long nose, a waxed moustache, one eye behind a loupe and a crown over the miner's hat.
      const s=a.skin;
      poly(s[1],-6,2,-3,-1,5,0,8,4,8,13,3,18,-3,14);poly(s[2],-5,2,3,0,7,4,7,11,2,14,-4,9);poly(s[3],-3,2,2,1,1,4,-3,7);
      line(ink,-4,3,1,5,2);if(!shut){box(ink,-3,5,4,4);box(0xffe15a,-2,6,3,2);box(ink,0,6,1,2);}
      oval(ink,6,6,4,4);oval(G[3],6,6,3,3);oval(shut?D[1]:mint,6,6,2,2);if(!shut){box(ink,6,6,1,2);box(0xffffff,5,5);}line(G[2],5,9,2,16);
      poly(ink,1,7,6,8,13,12,11,15,4,13);poly(s[2],2,8,6,9,12,12,10,14,4,12);line(s[4],4,9,10,12);
      poly(ink,-3,11,9,13,8,18,3,20,-3,17);for(const [u,c] of [[-1,B[4]],[1,G[4]],[3,B[4]],[5,B[4]],[7,G[4]]])box(c,u,14,1,3);
      poly(B[2],-2,12,3,11,-3,14,-9,12,-13,15+b,-9,17,-3,16);poly(B[3],-2,12,2,11,-4,14,-9,12,-12,14+b);poly(B[2],4,12,9,14,14,12,17,15-b,13,17,8,16);line(B[4],8,14,14,13);
      poly(ink,-12,1,-8,-6,-7,-14,5,-15,8,-6,12,0,2,2);poly(midnight[1],-11,1,-7,-6,-6,-13,4,-14,7,-6,11,-1,2,1);poly(midnight[2],-7,-5,-5,-12,0,-13,0,-6);
      line(G[2],-8,-5,7,-6,3);line(G[4],-8,-6,6,-7);
      poly(G[1],-8,-12,-10,-21,-5,-16,-2,-23,2,-16,7,-21,6,-13);poly(G[3],-7,-13,-8,-18,-4,-15,-2,-21,1,-15,5,-18,4,-13);gem(garnet[4],-1,-16,2);
      oval(ink,3,-7,4);oval(G[3],3,-7,3);oval(0xfff3b0,3,-7,2);if(!shut)gleam(G[4],7,-9,1);
    }else if(t==='bridgetroll'){
      if(behind){
        // He took the bridge with him: one arch, moss, a lamp and a stubborn crow.
        poly(ink,-41,21,-41,-6,-34,-19,-18,-25,-3,-22,0,6,-6,9,-10,-3,-21,-8,-30,0,-31,22);
        poly(S[1],-40,20,-40,-6,-33,-18,-18,-23,-4,-21,-1,4,-6,6,-10,-5,-21,-10,-32,-1,-32,20);
        poly(S[2],-39,12,-39,-6,-32,-17,-18,-22,-14,-16,-28,-9,-34,0,-34,13);
        for(const [p,q0,r,s0] of [[-40,8,-32,8],[-40,-4,-31,-2],[-34,-17,-28,-8],[-22,-23,-21,-11],[-9,-22,-11,-7]])line(S[0],p,q0,r,s0,1);line(S[3],-33,-18,-18,-23);line(S[3],-18,-23,-6,-21);
        poly(P[1],-41,-4,-35,-19,-24,-24,-14,-25,-17,-19,-25,-20,-29,-13,-34,-13,-36,-3);poly(P[3],-38,-9,-34,-17,-24,-22,-19,-23,-26,-18,-31,-15,-34,-11);
        for(let i=0;i<4;i++)line(P[2],-39+i*3,16-i*5,-39+i*3+R(b*.5),23-i*4);
        line(G[2],-37,-4,-46,-6,2);line(ink,-46,-6,-46+b,0);poly(ink,-50+b,0,-42+b,0,-42+b,9,-50+b,9);box(ember,-48+b,2,5,6);box(0xfff3b0,-47+b,4,2,3);line(G[3],-50+b,0,-42+b,0,2);
        poly(ink,-28,-23,-30,-30,-25,-34,-20,-30,-17,-22);poly(K[2],-27,-24,-28,-29,-25,-32,-21,-29,-19,-23);poly(G[2],-28,-30,-33,-28,-28,-28);box(ember,-26,-31);
        return;
      }
      const {lean,chest,waist,skin:s}=a;
      // Toll tin on the belly with a slot and a handwritten rate.
      at(lean-2,chest+13);line(L[1],-11,-13,-5,-2,3);line(L[1],13,-12,7,-2,3);
      poly(ink,-8,-4,8,-5,8,8,-8,9);poly(G[1],-7,-3,7,-4,7,7,-7,8);poly(G[2],-7,-3,7,-4,7,0,-7,1);line(G[4],-7,-3,7,-4);box(ink,-3,-2,7,2);poly(B[3],-4,2,4,2,4,6,-4,7);for(const u of [-2,0,2])line(garnet[3],u,3,u,5);
      at(x,y);
      // Heavy brow, a nose like a turnip, one tusk too many and a rust-red mane tied in a topknot.
      poly(U[0],-13,14,-14,-1,-10,-10,-2,-13,6,-9,8,-2,-4,3,-7,16);
      poly(s[0],-13,2,-9,-6,5,-6,13,2,12,15,7,22,-4,21,-11,12);
      poly(s[1],-12,2,-8,-5,5,-5,12,2,11,14,6,20,-4,20,-10,11);poly(s[2],-9,2,-6,-5,5,-4,11,2,9,12,2,16,-7,10);poly(s[3],-7,0,-5,-4,4,-4,9,1,4,3);
      line(U[1],-9,1,1,4,3);line(U[1],5,4,12,0,3);line(U[3],-8,0,0,3);line(U[3],6,3,11,0);
      if(shut){line(ink,-5,6,0,7,2);line(ink,6,7,10,6,2);}else{box(ink,-6,4,6,4);box(ink,6,4,6,4);box(0xffe15a,-4,5,3,2);box(0xffe15a,7,5,3,2);box(ink,-3,5);box(ink,8,5);}
      poly(ink,-10,13,0,14,11,12,10,18,3,21,-6,19);if(wide)poly(V[2],-5,16,4,17,8,15,4,19,-3,18);
      for(const [u,h] of [[-7,8],[-2,4],[3,4],[9,10]]){poly(B[2],u-2,18,u+2,18,u+(u<0?-1:1),18-h);line(B[4],u-1,17,u+(u<0?-1:1),19-h);}box(G[3],3,15,2,2);
      oval(s[0],6,11,6,5);oval(s[2],6,10,5,4);oval(s[3],5,9,4,3);box(s[4],3,7,3,1);box(ink,4,13,2,1);box(ink,9,12,2,1);oval(F[2],10,7,1,1);
      poly(U[1],-12,-1,-12,-8,-6,-12,3,-10,8,-4,1,-6,-5,-4,-8,1);poly(U[2],-10,-4,-9,-9,-4,-11,3,-9,-3,-7);line(U[3],-9,-8,-4,-10);
      poly(U[0],-5,-10,-9,-19,-17,-23+b,-7,-25,1,-21,5,-14,3,-9);poly(U[2],-4,-11,-7,-18,-13,-22+b,-5,-23,1,-19,3,-13);line(U[3],-1,-12,-4,-20);line(B[3],-5,-11,4,-12,3);box(ink,-1,-13,1,3);
      at(x,y,-1);ring(G[3],15,12,3,4);
      at(x,y);poly(F[1],-13,20,-3,21,8,21,3,26,-5,25);line(F[3],-11,20,5,21);
    }else if(t==='mara'){
      if(behind){
        // Tattered moth wings. The eyes on them do not blink in unison.
        for(const d of [-1,1]){
          at(x,y,d);const f=b*2,u=pose==='sleep'?22:33;
          poly(ink,3,3,u-9,-16+f,u+1,-15+f,u+3,-3+f,u-4,5,u-1,13,u-8,22+f,u-10,16,14,19,6,12);
          poly(I[1],5,4,u-9,-14+f,u,-13+f,u+1,-4+f,u-6,5,8,9);poly(I[2],9,2,u-9,-13+f,u-3,-12+f,u-8,-2);line(I[4],u-9,-14+f,u,-13+f);
          poly(plum[1],8,10,u-7,7,u-3,13,u-8,19+f,u-11,14,13,16);line(plum[4],u-6,8,u-4,13);
          line(I[3],6,4,u-3,-8+f);line(I[3],7,8,u-9,12);
          const e=[u-7,-5+f];oval(ink,e[0],e[1],4,4);oval(G[3],e[0],e[1],3,3);oval(ink,e[0],e[1],1,d<0&&b>0?0:2);
        }
        at(x,y);torn(midnight,41,20);return;
      }
      const {lean,chest,waist}=a,pink=0xff7fd0;
      at(0,waist);line(G[3],-7,0,8,0,2);gem(pink,1,1,2);poly(plum[2],-1,3,4,3,6+b,20,2+b,25,-1+b,18);line(plum[4],3,4,5+b,19);
      at(x,y);
      // Ink-black hair past the waist, a paper-white face, one enormous eye and far too many teeth.
      const h=[midnight,K,midnight,plum][v];
      poly(h[0],-9,1,-5,-6,5,-6,10,2,10,16,13+b,28,7+b,24,5,14,-5,14,-8,33+b,-13+b,40,-14+b,27,-19+b,30,-13,12);
      poly(h[2],-9,3,-7,-3,-4,4,-7,16,-10+b,30,-12+b,24);line(h[4],-10,8,-12+b,24);line(h[3],8,8,9+b,21);
      poly(ink,-7,0,2,-3,11,1,11,10,5,18,-3,15);poly(M[3],-6,1,2,-2,10,2,10,9,5,16,-2,13);poly(0xf2f4ff,-4,1,2,-1,9,2,9,8,4,14,-2,11);
      if(shut)line(ink,2,6,9,6,2);
      else{oval(ink,6,4,5,5);oval(pink,6,4,4,4);oval(0xffd9f2,5,3,2,2);box(ink,6,2,2,5);box(0xffffff,4,2,2,2);line(ink,-4,4,-1,5,2);box(pink,-3,5,2,1);}
      poly(ink,-4,9,2,11,10,8,9,13,4,16,-2,14);poly(V[2],-1,12,4,13,8,11,6,14,2,15);for(let i=0;i<4;i++)poly(0xffffff,-3+i*3,10+(i<2?i*.5:1-i*.5),i*3,10+(i<2?i*.5:1-i*.5),-1+i*3,wide?14:13);
      box(0xffa8cf,8,9,2,1);box(0xffa8cf,-4,8,2,1);
      poly(h[0],-8,10,-9,0,-5,-5,4,-5,9,1,3,-1,0,1,-2,4,-5,2,-6,17);poly(h[2],-7,5,-7,0,-4,-4,3,-4,5,-2,0,0,-3,3,-5,1);line(h[4],-5,-2,1,-3);
      // A stolen nightcap, horns through the seams, a bell so the sleeper knows.
      for(const d of [-1,1]){at(x,y,d);poly(ink,5,-2,12,-6,12,-16,17,-6,10,3);poly(B[2],6,-2,12,-5,13,-13,15,-6,10,1);line(B[4],12,-6,13,-12);}
      at(x,y);
      poly(ink,-9,-1,-8,-9,-1,-17,-10,-22,-20,-16,-22+b,-5,-18+b,-5,-15,-13,-10,-13,3,-19,8,-10,10,-2);
      poly(plum[2],-8,-3,-7,-9,1,-16,6,-9,8,-3);poly(plum[2],-1,-17,-10,-20,-18,-15,-20+b,-6,-16,-14,-10,-15,0,-13);poly(plum[3],-6,-5,-5,-9,1,-15,0,-8);line(plum[4],-17,-15,-10,-19);
      for(const [u,z] of [[-3,-7],[4,-8],[-12,-17],[1,-12]])box(G[4],u,z);
      line(B[1],-9,-2,9,-3,5);line(B[3],-9,-3,9,-4,3);line(B[4],-8,-4,8,-5);
      ring(G[3],-20+b,-3,3,3);gem(G[4],-20+b,-3,2);
    }
    at();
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
    const chain=(u,z,n,p)=>{for(let i=0;i<n;i++)ring(i%2?p[2]:p[3],u+R(wave*i*.25),z+i*4,2,3);};
    const e=elite?b?U:G:S,w=a.width,both=f=>{for(const d of [-1,1]){at(x,y,d);f(d);}};
    if(t==='jailer'){
      both(d=>{plate(e,w+3,0,6,first?mint:b?ember:G[4]);if(b)for(let i=0;i<3;i++)thorn(B,w+i*3,-4,w+3+i*5,-15+i*2,3);});
      at(x,y);
      if(!elite){ring(S[3],0,7,4,3);poly(ink,-6,9,7,8,7,17,-6,18);poly(G[1],-5,10,6,9,6,16,-5,17);poly(G[3],-4,11,2,10,2,13,-4,14);box(ink,0,12,2,3);}
      if(first){           // the second lock: a stock of masks for those who will not leave
        line(ink,-16,18,-37,-24,6);line(G[2],-16,18,-37,-24,4);line(G[4],-17,16,-37,-23);ring(ink,-39,-29,7);ring(G[2],-39,-29,6);ring(G[4],-40,-30,5);line(G[2],-23,4,-32,8,4);line(G[2],-20,11,-29,15,4);
        ring(S[3],1,6,6,6);poly(ink,-8,9,11,8,11,23,-8,24);poly(G[1],-7,10,10,9,10,22,-7,23);poly(G[3],-6,11,5,10,5,18,-6,19);oval(ink,2,14,2,2);line(ink,2,14,2,19,2);gleam(G[4],8,9,1);
      }
      if(b){               // the ball that used to belong to a cell
        chain(-w-7,12,6,S);const u=-w-8+wave,z=42;for(let i=0;i<6;i++){const n=i*1.047+.3;thorn(S,u+R(6*Math.cos(n)),z+R(6*Math.sin(n)),u+R(14*Math.cos(n)),z+R(14*Math.sin(n)),2);}
        oval(ink,u,z,10);oval(D[1],u,z,9);oval(D[2],u-2,z-2,6,5);box(D[4],u-4,z-5,3,2);
      }
      at(hx,head);
      if(first){crown(G,mint,1,-9,9);}
      else if(b){for(const d of [-1,1]){at(hx,head,d);thorn(U,9,-1,24,-9,5);thorn(U,22,-7,24,-25,4);line(G[3],13,-6,16,-1,2);}at(hx,head);thorn(B,0,-10,2,-27,4);}
      else{line(S[1],-8,-2,9,-3,4);line(S[3],-7,-3,8,-4,2);gem(G[4],1,-3,2);}
    }else if(t==='bridgetroll'){
      both(d=>{plate(d<0||elite?e:L,w+3,0,7,elite?first?0xffdf6c:0xa7ddff:G[3]);});
      at(x,y);line(L[1],-w,2,w-2,17,4);line(L[3],-w,1,w-2,16);for(let i=0;i<3;i++)coin(-6+i*6,5+i*4,2);
      if(first){           // the collector: today's takings travel on top of the bridge
        at(x-21,y-27);poly(ink,-13,11,-14,-6,-9,-13,8,-15,13,-7,13,9);poly(L[1],-12,10,-13,-5,12,-7,12,8);poly(L[2],-12,-5,-8,-11,7,-13,11,-7);line(G[3],-13,-5,12,-7,3);line(G[2],-6,-11,-6,10,3);line(G[2],7,-13,7,8,3);gem(G[4],1,-4,3);
        for(let i=0;i<4;i++)coin(-10+i*7,-14-(i%2)*4,4);
        at(x,a.waist);for(let i=0;i<5;i++){const u=-10+i*5,z=5-Math.abs(i-2);line(G[2],u,z-4,u,z);coin(u,z+3,2);}
      }
      if(b){               // heavy toll: the pier itself, spiked and barred
        at(x-26,y-4);for(let i=0;i<4;i++)thorn(S,-9+i*5,-13-i*3,-17+i*6,-31-i*2,4);
        poly(ink,-9,-14,8,-20,14,2,-4,9);poly(S[1],-8,-13,7,-18,12,1,-3,7);poly(S[3],-7,-12,6,-17,7,-13,-6,-8);line(S[0],-6,-4,10,-9);line(S[0],-5,2,12,-4);box(S[4],-4,-8,2,2);box(S[4],6,-12,2,2);
      }
      at(hx,head);
      if(first){poly(ink,-11,-4,-13,-15,-5,-9,1,-22,6,-10,14,-16,12,-3);poly(G[1],-10,-5,-11,-13,-5,-7,1,-19,6,-8,12,-13,11,-4);poly(G[3],-9,-6,-9,-10,-4,-6,1,-16,2,-7);gem(0xffdf6c,1,-8,3);}
      else{line(e[1],-12,-4,12,-5,5);line(e[3],-11,-5,11,-6,2);line(e[1],0,-5,0,-12,4);if(b){thorn(B,-11,-5,-22,-22,5);thorn(B,11,-6,22,-23,5);}else gem(G[4],0,-5,2);}
    }else if(t==='slaggolem'){
      both(d=>{plate(e,w+3,-3,8,ember);if(!elite)thorn(S,w+4,-9,w+9,-20,3);if(b){thorn(A,w+2,-7,w+7,-27,6);thorn(A,w+6,-5,w+17,-19,5);thorn(A,w+8,0,w+20,-8,4);}});
      if(first){at(x,y);for(let i=0;i<4;i++)flame(-w-9+i*4,-8-(i%2)*3,13+i*2);flame(w+4,-9,15);flame(w-1,-8,10);
        at(hx,head);for(let i=0;i<4;i++)flame(-9+i*6,-14,11+(i%2)*6);line(G[1],-13,-11,12,-13,4);line(G[4],-12,-12,11,-14,2);gem(ember,-1,-12,3);}
      else if(b){at(x,y);poly(ink,-12,20,0,25,12,20,11,31,0,36,-11,31);poly(S[1],-11,21,0,26,11,21,10,30,0,34,-10,30);poly(S[3],-10,21,0,25,0,28,-10,25);gem(ember,0,29,2);
        at(hx,head);poly(ink,-13,6,-13,-2,0,-6,12,-3,13,6,7,3,0,7,-6,3);poly(S[1],-12,4,-12,-1,0,-5,11,-2,12,4,7,1,0,5,-6,1);poly(S[3],-11,1,-11,-1,0,-4,0,1,-6,0);line(S[4],-10,-1,0,-4);thorn(A,0,-15,1,-29,5);}
      else{at(hx,head);line(G[1],-11,-10,12,-11,3);line(G[3],-10,-11,11,-12);gem(ember,0,-11,2);}
    }else if(t==='hoarder'){
      both(d=>{if(d<0||elite)plate(e,w+3,1,5,first?mint:b?V[4]:G[4]);});
      at(x-20,y+8);line(G[1],-14,2,12,-1,4);line(G[3],-14,1,12,-2,2);poly(ink,-6,-4,5,-5,5,7,-6,8);poly(G[2],-5,-3,4,-4,4,6,-5,7);box(ink,-1,0,2,4);
      if(first){           // the secret pocket: a steel safe strapped above the box
        at(x-22,y-21);poly(ink,-15,9,-15,-9,12,-11,13,7);poly(S[1],-14,8,-14,-8,11,-10,12,6);poly(S[2],-14,-8,11,-10,11,-5,-14,-3);line(S[4],-14,-8,11,-10);ring(ink,-1,1,5);ring(G[3],-1,1,4);line(G[4],-1,-3,-1,5);line(G[4],-5,1,3,1);
        ring(G[3],-18,14,4);for(let i=0;i<3;i++){line(G[3],-21+i*3,18,-22+i*4+wave,27,2);box(G[4],-22+i*4+wave,26,3);}
      }
      if(b){               // jealous guard: coins circle him, each one watching
        at(x-20,y+4);for(let i=0;i<4;i++)thorn(B,-13+i*2,-8+i*7,-26+i,-15+i*8,4);
        at(x,y);for(let i=0;i<7;i++){const n=phase*.5+i*.9,u=R(36*Math.cos(n)),z=R(2+18*Math.sin(n));coin(u,z,4);oval(ink,u,z,2,1);box(V[4],u,z);}
      }
      at(hx,head);
      if(first){for(const d of [-1,1]){at(hx,head,d);line(G[3],8,-7,14,-15,2);gem(mint,14,-17,2);}at(hx,head);gem(mint,-1,-22,3);gleam(G[4],-1,-22,3);}
      else if(b){for(const d of [-1,1]){at(hx,head,d);thorn(B,7,-7,19,-13,5);thorn(B,18,-12,19,-27,4);}at(hx,head);gem(V[4],-1,-16,3);}
      else{line(S[1],-9,-3,9,-4,3);line(S[3],-8,-4,8,-5);}
    }else if(t==='mourner'){
      at(x,y);line(S[3],-7,-1,2,6,2);line(S[3],2,6,9,0,2);gem(first?ember:mint,2,8,4);
      if(first){           // the long wail: raven wings unfold from the veil
        for(const d of [-1,1]){at(x,y,d);for(let i=0;i<6;i++){const u=39-i*3,z=-25+i*9+(d<0?wave:-wave);poly(ink,8,2,u-6,z-1,u+2,z-3,u-3,z+6,11,9);poly(i%2?K[2]:K[1],9,3,u-5,z,u,z-2,u-4,z+5,11,7);line(D[3],10,3,u-4,z);}gem(ember,10,3,3);}
      }
      if(b){               // black pearls: ropes of beads and an urn that catches every tear
        for(let j=0;j<2;j++)for(let i=0;i<7;i++){const u=-10+i*4,z=16+j*5-R(Math.abs(i-3)*1.6);oval(ink,u,z,2);box(mint,u-1,z-1);}
        at(x-20,y+24+wave*.4);for(const d of [-1,1])line(G[3],d*7,-9,d*2,-24,1);poly(ink,-11,-9,11,-10,13,2,6,15,-6,15,-12,3);poly(S[1],-10,-8,10,-9,11,2,5,13,-5,13,-10,3);poly(S[2],-9,-7,1,-8,0,10,-4,11,-9,3);line(S[4],-10,-9,10,-10,2);oval(mint,0,-10,8,2);gem(mint,1,2,4);for(let i=0;i<3;i++)gleam(mint,-6+i*6,-15-((i*3+R(phase*2))%7),1);
      }
      at(hx,head);
      if(first){for(let i=0;i<5;i++)thorn(D,-9+i*5,-9-(i%2)*2,-17+i*9,-23-(2-Math.abs(i-2))*4,3);gem(ember,0,-10,3);}
      else if(b){ring(ink,0,-26,16,5);ring(mint,0,-26,15,4);for(let i=0;i<5;i++)gem(mint,-10+i*5,-8-(i%2)*2,2);}
      else{line(S[2],-9,-6,10,-7,3);line(S[4],-8,-7,9,-8);gem(mint,0,-8,3);}
    }else if(t==='mara'){
      const pink=0xff7fd0;
      at(x,y);poly(ink,-11,-4,0,3,11,-4,9,7,0,12,-10,7);poly(I[1],-10,-3,0,4,10,-3,8,6,0,10,-9,6);line(I[4],-10,-3,0,3);line(I[4],0,3,10,-3);gem(pink,0,6,3);
      if(first){           // leaden dream: an hourglass and a yoke of stone
        both(d=>{for(let i=0;i<3;i++)thorn(S,4+i*4,1,9+i*8,-13+i*5,4);});
        at(x-22,y+22+wave*.4);line(G[2],-9,-14,9,-14,5);line(G[4],-9,-15,8,-15);line(G[2],-9,14,9,14,5);line(G[3],-8,-12,-8,12);line(G[3],8,-12,8,12);poly(ink,-7,-12,7,-12,1,0,7,12,-7,12,-1,0);poly(M[2],-6,-11,6,-11,0,0,6,11,-6,11,0,0);poly(pink,-3,-5,3,-5,0,0);poly(pink,-5,11,-1,4,2,4,5,11);
      }
      if(b){               // shared dream: her own moths, on loan
        for(const [u,z,s] of [[-35,-24,1],[34,-28,-1],[-36,31,1],[33,33,-1]]){at(x+u,y+z+R(3*Math.sin(phase+u)),s);const f=R(3*Math.cos(phase*2+u));for(const d of [-1,1]){poly(ink,0,0,d*10,-8+f,d*9,3+f,0,6);poly(I[2],0,0,d*8,-6+f,d*7,2+f,0,4);line(I[4],d*2,-1,d*8,-6+f);box(G[3],d*6,-3+f,2,2);}line(ink,0,-3,0,6,2);box(pink,0,-3);}
      }
      at(hx,head);
      if(first){for(const d of [-1,1]){at(hx,head,d);thorn(S,12,-10,23,-17,5);thorn(S,22,-16,20,-29,4);}at(hx,head);gem(pink,1,-5,3);}
      else if(b){for(let i=0;i<5;i++)gem(i%2?G[4]:pink,-12+i*6,-24-(2-Math.abs(i-2))*3,2);ring(I[4],0,-23,17,5);}
      else{line(G[1],-9,-1,10,-2,3);line(G[3],-8,-2,9,-3);gem(pink,1,-3,3);}
    }else if(t==='jelly'){
      const s=a.slime,top=a.top,w=a.wide,z=a.tilt;
      at(x,0);
      // A knight's helm half sunk into the lid.
      const cap=(p,j)=>{poly(ink,-11+z,top+5,-10+z,top-7,-2+z,top-13,9+z,top-8,11+z,top+4);poly(p[1],-10+z,top+4,-9+z,top-6,-2+z,top-11,8+z,top-7,10+z,top+3);poly(p[2],-9+z,top+2,-8+z,top-6,-2+z,top-10,1+z,top-5,0+z,top+3);line(p[4],-8+z,top-6,-2+z,top-10);line(ink,-6+z,top,9+z,top-1,2);line(p[3],-10+z,top+4,10+z,top+3,2);if(j)gem(j,1+z,top-5,2);};
      if(!elite){cap(S,s[4]);for(const u of [-1,1])gem(s[4],u*(w-6),a.base-20,3);}
      if(first){           // hungry: spines of swallowed blades
        cap(S,ember);for(const [u,k,p] of [[-19,17,S],[-12,20,B],[13,21,S],[20,15,B]])thorn(p,u+z,top+6,u*1.45+z,top-k+4,3);
        for(const u of [-1,1])for(let i=0;i<2;i++)thorn(B,u*(w-3),a.base-26+i*11,u*(w+11),a.base-30+i*11,3);
      }
      if(b){               // saturated: flasks dissolved into it, a froth crown
        for(let i=0;i<7;i++){const u=-w+9+i*(w*2-18)/6+z,r=3+(i%2)*2;oval(s[0],u,top-1-(i%3)*3,r+1);oval(s[3],u,top-1-(i%3)*3,r);box(s[4],u-1,top-3-(i%3)*3,2,2);}
        flask(-w+7,a.base-7+a.ds,V);flask(w-6,a.base-8-a.ds,M);ring(s[4],0,top-17+wave,5);ring(s[4],9,top-25+wave,3);
      }
    }
    at();
  }
