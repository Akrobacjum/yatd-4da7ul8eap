  // Costumes of the bosses added in 0.36.2, drawn over the shared rig of characters.js like the hero ranks of hero_levels.js.
  // Head coordinates: the face looks right, the eye is near 5,6, the crown of the head near -5.
  Object.assign(YD_NEW_TOOL,{
    // the bailiff's gavel, as big as a war hammer, with the guild's seal on its face
    gavel({rod,shape,at,gem,ring,ink,colors:{hide:L,brass:G,wine:V}}){
      rod(ink,0,14,0,-24,6);rod(L[2],0,13,0,-23,4);rod(L[4],1,12,1,-22);for(const d of [9,0,-9])rod(G[3],-2,d,2,d,2);
      shape(ink,-15,-20,-15,-38,15,-38,15,-20);shape(L[1],-13,-22,-13,-36,13,-36,13,-22);shape(L[3],-12,-31,-12,-35,12,-35,12,-31);
      for(const d of [-13,9])shape(G[2],d,-20,d,-38,d+4,-38,d+4,-20);for(const d of [-12,10])rod(G[4],d,-37,d,-22);
      const [u,w]=at(0,-29);ring(G[3],u,w,5);gem(V[3],u,w,3);
    },
    // a siege maul: one block of the wall he broke last
    maul({rod,shape,at,gleam,ink,phase,colors:{iron:S,hide:L,coal:K,brass:G}}){
      rod(ink,0,20,0,-26,7);rod(L[1],0,19,0,-25,5);rod(L[3],1,18,1,-24,2);for(const d of [14,9,-4])rod(S[2],-3,d,3,d-2,2);
      shape(ink,-19,-19,-20,-42,-6,-46,14,-45,20,-38,19,-20,4,-16);
      shape(S[1],-17,-21,-18,-41,-6,-44,13,-43,18,-37,17,-21,4,-18);
      shape(S[2],-15,-28,-16,-40,-5,-42,12,-41,15,-36,6,-31);shape(S[3],-14,-37,-5,-41,10,-40,-4,-36);
      rod(K[0],-5,-42,-2,-33);rod(K[0],-2,-33,-6,-24);rod(K[0],8,-39,11,-29);
      for(const d of [-26,-37])rod(G[2],-19,d,18,d,2);const [u,w]=at(12,-41);if(Math.sin(phase)>0)gleam(S[4],u,w,2);
    },
    // the old key-sceptre of an Overlord: a cracked heart in a claw
    oldsceptre({rod,shape,at,gem,gleam,ring,ink,phase,colors:{brass:G,iris:I,coal:K}}){
      rod(ink,0,31,0,-24,5);rod(K[2],0,30,0,-24,3);rod(I[3],1,28,1,-20);for(const d of [22,8,-12])rod(G[3],-2,d,2,d,2);
      for(const d of [-1,1]){rod(G[2],0,-20,d*9,-28,3);rod(G[3],d*9,-28,d*6,-39,2);rod(G[4],d*6,-39,d*3,-42);}
      const [u,w]=at(0,-31);ring(ink,u,w,7);gem(0x7b3ab8,u,w,6);gem(0xd59bff,u-1,w-1,3);rod(ink,-2,-37,1,-31);rod(ink,1,-31,-2,-26);
      gleam(0xf3dcff,u+4,w-5,1+Math.round(Math.sin(phase)));
      rod(G[3],0,29,5,29,2);rod(G[3],0,25,4,25,2);
    }
  });
  // cape, lining, hair, light, resting hand angle, stance (as in livery)
  const YD_BOSS_LOOK={
    bailiff:{tool:'gavel',design:C=>[C.coal,C.wine,C.iron,0xffc27a,.16,8]},
    tamer:{design:C=>[C.wine,C.hide,C.copper,0xffd46b,.05,10]},
    breaker:{tool:'maul',design:C=>[C.iron,C.copper,C.wheat,0xffb04a,.2,13]},
    exlord:{tool:'oldsceptre',design:C=>[C.iris,C.coal,C.iron,0xc98bff,.12,7]}
  };
  function ydBossLook(api,kind,pose,phase,wave){
    const {at,poly,box,line,oval,gem,gleam,ring,plume,ink,colors:C}=api;
    const {brass:G,bone:B,iron:S,coal:K,iris:P,wine:V,hide:L,copper:A,smoke:D}=C;
    const {round:R,sin,cos,min}=Math;
    const moving=pose==='run'||pose==='panic'?7:pose==='walk'||pose==='haul'?4:0;
    const slack=pose==='fallen'||pose==='sleep', wind=moving+wave;
    function cape(x,y,p,len,torn,hem){
      const h=slack?20:min(61-y,len+wave),u=-18-wind;
      if(torn){
        poly(p[0],6,-1,-9,-2,-15,5,u-5,h-6,u+1,h-9,u+2,h,-15,h-7,-11,h+2,-6,h-8,0,h,3,h-9,7,h-14);
        poly(p[1],-6,0,-13,5,u-2,h-8,-14,h-10,-10,h-2,-4,h-11);
        poly(p[2],-9,1,-13,6,u+3,h-12,-15,h-16);
      }else{
        poly(p[0],6,-1,-9,-2,-15,5,u-4,h-3,-8,h,6,h-3);
        poly(p[1],-6,0,-13,5,u-1,h-5,-9,h-3,-3,h-6);
        poly(p[2],-9,1,-13,6,u+3,h-8,-13,h-10);
      }
      if(hem){line(hem[2],u-3,h-4,-8,h-1,2);line(hem[3],u-3,h-5,-8,h-2);}
    }
    function back(x,y){
      at(x,y);
      if(kind==='bailiff'){
        cape(x,y,K,34,false,V);
        // a sheaf of writs on his back, the longest one dragging
        const u=-20,h=slack?16:min(60-y,38);
        poly(ink,u-6,-9,u+7,-13,u+13,8,u,13);poly(B[2],u-4,-8,u+6,-11,u+11,7,u+1,11);poly(B[3],u-3,-7,u+5,-10,u+8,0,u,3);
        for(let i=0;i<3;i++)line(L[1],u-1+i,-5+i*4,u+6+i,-7+i*4);
        poly(ink,u-6,9,u+3,6,u-4-wind,h,u-13-wind,h-2);poly(B[3],u-5,10,u+1,8,u-5-wind,h-2,u-11-wind,h-3);
        for(let i=0;i<4;i++)line(L[2],u-4-i*2,14+i*5,u-1-i*2,13+i*5);gem(V[3],u-8-wind,h-3,3);
      }else if(kind==='tamer'){
        cape(x,y,V,24,false,G);
        // coils of a long whip and a net of meat for good monsters
        for(let i=0;i<3;i++){ring(ink,-19,6,9-i*2);ring(L[i+1],-19,6,8-i*2);}
        line(ink,-24,13,-30-wind,28,3);line(L[3],-24,13,-30-wind,28);line(L[3],-30-wind,28,-25-wind,36);
        oval(ink,-12,20,6,7);oval(V[2],-12,20,5,6);oval(V[3],-13,18,3);line(B[3],-14,12,-9,14,3);box(B[4],-10,11,3,3);
      }else if(kind==='breaker'){
        // a keg of powder strapped on, its fuse alight, and a coil of rope
        poly(ink,-27,-15,-10,-19,-5,12,-22,17);poly(L[1],-25,-14,-11,-17,-7,11,-21,15);poly(L[2],-24,-13,-17,-15,-13,12,-20,14);poly(L[3],-23,-12,-20,-13,-16,12,-19,13);
        for(const d of [-9,6]){line(S[1],-25+(d+9)*.2,d-1,-8+(d+9)*.2,d-4,3);line(S[3],-24+(d+9)*.2,d-2,-18+(d+9)*.2,d-3);}
        line(ink,-18,-17,-21,-25,2);line(B[3],-18,-17,-21,-25);gleam(0xffb347,-21,-26+(sin(phase)>0?0:1),2);
        ring(ink,-20,20,7);ring(B[2],-20,20,6);ring(B[1],-20,20,4);
      }else{
        cape(x,y,P,44,true);
        // a high collar with a broken spike, the heraldic eye almost worn off
        poly(ink,-13,6,-19,-17,-9,-10,-2,-3,2,5);poly(P[1],-12,5,-17,-14,-8,-8,-2,-2,1,4);poly(P[3],-13,2,-16,-12,-11,-8);
        line(G[2],-18,-16,-12,5);line(G[3],-9,-10,-2,-3);
        oval(K[1],-17,21,5,4);line(P[3],-22,21,-12,21);gem(0xc98bff,-17,21,1);
      }
      at();
    }
    function outline(x,y,waist){
      at(x,y);
      if(kind==='breaker')for(const d of [-1,1]){
        at(x,y,d);poly(ink,3,-5,15,-7,20,2,17,10,6,8);poly(S[1],5,-3,14,-5,18,2,15,8,7,6);poly(S[2],6,-3,14,-5,15,0,8,2);line(S[4],7,-3,13,-5);
        for(const i of [8,13])box(G[3],i,3,2,2);
      }
      at();
    }
    function uniform(x,y,w,walk,rest){
      at(x,y);
      if(kind==='bailiff'){
        // the chain of office and a satchel of stamps
        line(G[2],-7,2,1,12,2);line(G[3],8,1,1,12,2);gem(G[2],1,14,4);gem(V[3],1,14,2);
        for(let i=0;i<4;i++)box(G[3],-1,3+i*0,1);
        at(0,w);box(ink,-13,1,9,9);box(L[2],-12,2,7,7);box(L[3],-12,2,7,2);box(G[3],-9,4,2,2);
      }else if(kind==='tamer'){
        // brass frogging of the ring, a hoop at the hip
        for(let i=0;i<4;i++){line(G[3],-5,3+i*4,6,2+i*4);box(G[4],0,2+i*4,2,2);}
        at(0,w);ring(ink,-8,8,8);ring(V[3],-8,8,7);ring(G[3],-8,8,7,7,3);
      }else if(kind==='breaker'){
        at(0,w);
        poly(L[1],-8,0,9,0,11,16,2,19,-9,17);poly(L[2],-6,1,7,1,8,13,1,16,-7,14);line(L[4],-6,2,7,2);
        for(const [u,v] of [[-4,6],[3,10],[5,5]]){box(D[2],u,v,3,2);}
        line(S[2],8,2,12,13,3);line(S[4],9,2,12,11);
      }else{
        // a breastplate of the office with its heart cut out
        poly(ink,-7,0,8,-1,7,13,1,17,-6,13);poly(K[2],-6,1,7,0,6,12,1,15,-5,12);poly(K[3],-5,1,1,1,0,10,-4,9);
        gem(ink,1,7,4);gem(0x3b1a58,1,7,3);line(0xc98bff,-1,5,3,9);
        at(0,w);line(G[2],-7,1,8,1,3);line(G[4],-6,0,7,0);for(const d of [-5,4]){line(K[2],d,3,d-1,14,3);line(G[3],d,13,d-1,15,2);}
      }
      at();
    }
    function head(x,y,blink){
      at(x,y);
      if(kind==='bailiff'){
        // powdered wig, black tricorn, monocle, a seal on the hatband
        for(let i=0;i<4;i++){oval(ink,-9-(i%2),1+i*4,5,4);oval(B[2],-9-(i%2),1+i*4,4,3);oval(B[3],-10-(i%2),i*4,2);}
        poly(ink,-18,-2,-13,-9,-9,-19,2,-22,11,-17,13,-8,20,-3,10,1,-8,2);
        poly(K[1],-16,-3,-11,-9,-8,-17,2,-20,9,-16,11,-7,17,-3,9,-1,-7,0);
        poly(K[2],-9,-10,-7,-16,1,-18,4,-11);line(K[4],-7,-16,1,-19);
        line(G[2],-15,-3,-6,-1,2);line(G[3],-6,-1,8,-2,2);line(G[2],8,-2,17,-4,2);line(V[2],-9,-6,10,-7,3);gem(V[3],1,-7,3);gem(G[4],1,-7,1);
        ring(G[3],6,6,4);if(!blink)box(0xfff2c0,5,5,2,2);line(G[2],4,9,1,15);
      }else if(kind==='tamer'){
        // braids, a top hat with fangs for a band and a tall feather
        for(const d of [0,1]){line(ink,-9+d*3,3,-13-moving-wave+d*3,20,4);line(A[2],-9+d*3,3,-13-moving-wave+d*3,20,2);box(G[3],-14-moving-wave+d*3,18,3,2);}
        plume(V,-6,-13,17,16,wave);
        poly(ink,-9,-3,-12,-20,8,-22,10,-4);poly(V[1],-8,-4,-10,-18,6,-20,8,-5);poly(V[2],-7,-5,-9,-17,-2,-18,0,-5);line(V[4],-9,-18,5,-20);
        poly(ink,-16,1,-10,-4,10,-6,16,-3,8,1);poly(V[2],-14,0,-9,-3,9,-4,13,-3,7,-1);line(V[4],-10,-3,9,-4);
        line(G[2],-9,-7,9,-9,3);for(let i=0;i<5;i++)poly(B[4],-7+i*3,-7,-4+i*3,-7,-6+i*3,-2);
        line(0xffd46b,3,10,8,8);   // a scar she is proud of
      }else if(kind==='breaker'){
        // a miner's iron pot with a candle, goggles, a dusty beard
        poly(ink,-11,2,-12,-7,-5,-14,5,-14,11,-7,12,1);poly(S[1],-10,0,-10,-7,-4,-12,4,-12,9,-6,10,0);poly(S[2],-8,-2,-8,-7,-3,-11,2,-11,0,-3);line(S[4],-5,-11,2,-12);
        poly(ink,-14,3,-12,-1,12,-2,17,1,8,4);poly(S[2],-12,2,-11,0,11,-1,14,1,7,2);for(const d of [-7,0,7])box(G[3],d,0,2,2);
        box(ink,5,-17,6,5);box(B[3],6,-16,4,4);box(B[4],6,-16,1,4);line(ink,8,-17,8,-19);
        oval(0xffb347,8,-22+(sin(phase)>0?0:-1),3,4);oval(0xfff0a8,8,-21,1,2);
        for(const d of [1,7]){oval(ink,d,6,4,4);oval(G[2],d,6,3,3);box(blink?K[1]:0x8ee6ff,d-1,5,2,2);}
        poly(ink,-4,10,10,9,9,20,3,25,-3,19);poly(D[2],-3,11,9,10,7,19,3,23,-2,18);line(D[4],1,12,2,21);line(D[3],5,12,5,19);
      }else{
        // a crown broken on one side, one horn left, a pale mask with a crack
        poly(ink,-10,-2,-12,-15,-19,-21,-15,-27,-6,-17,-2,-4);poly(K[2],-9,-3,-10,-14,-16,-21,-14,-24,-7,-15,-3,-5);line(K[4],-14,-23,-8,-14);
        poly(ink,5,-3,7,-9,11,-12,13,-6,9,1);poly(K[2],6,-4,8,-8,10,-9,11,-6);   // the stump
        poly(ink,-11,2,-11,-8,-6,-4,-3,-13,2,-5,6,-9,6,-3,11,-1,10,3);poly(G[2],-9,1,-9,-5,-5,-2,-3,-9,1,-3,4,-6,4,-1,8,1);line(G[4],-9,0,8,0);
        gem(0xb872ff,-3,-1,2);
        poly(B[2],-4,3,9,2,10,9,6,14,-2,13);poly(B[4],-2,3,8,3,8,8,1,9);line(ink,4,2,2,7);line(ink,2,7,4,12);
        for(const d of [0,6]){box(ink,d,6,3,3);if(!blink)box(0xd9a0ff,d+1,7,2);}
        line(D[1],0,12,6,11);
        for(let i=0;i<3;i++)line(S[3],-9+i,4,-12-moving+i*2-wave,16+i,2);
      }
      at();
    }
    return {rank:0,back,head,outline,uniform};
  }
