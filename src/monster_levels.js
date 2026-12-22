  // Level 1 is the species' original silhouette. Equipment is painted in the
  // sprite's own pixel grid, before lighting, mirroring and the shadow pass.
  function ydMonsterLevel(t,v,level,branch,pose,phase,q,a) {
    if (!(level>=2)) return;
    const {at,poly,box,line,oval,gem,gleam,ring,plume,link,colors:C,ink,ember,mint,
      lean:x,chest:y,waist,head,hx,width:w}=a;
    const {iron:S,brass:G,bone:B,hide:L,wine:V,pine:P,mist:M,iris:I,copper:U,coal:K,smoke:D}=C;
    const elite=level>=3, b=elite&&branch==='B', first=elite&&!b;
    const sleep=pose==='sleep';
    const sin=Math.sin,cos=Math.cos,round=Math.round, wave=sleep?0:round(sin(phase)*2);
    const glint=b?0xb5e693:0xffcb74;
    function thorn(p,x,y,u,v,r=4){
      poly(ink,x-r,y+2,u,v-1,x+r,y+1);
      poly(p[2],x-r+1,y,u,v,x+r-1,y);
      line(p[4],x-r+1,y,u,v);
      line(p[1],x+1,y,u,v+2);
    }
    function plate(p,u,v,r,jewel){
      poly(ink,u-r,v+3,u-r+2,v-5,u,v-8,u+r,v-4,u+r+1,v+2,u,v+8);
      poly(p[1],u-r+1,v+3,u-r+3,v-4,u,v-7,u+r-1,v-3,u+r,v+2,u,v+6);
      poly(p[2],u-r+1,v+2,u-r+3,v-4,u,v-7,u+2,v-1,u,v+5);
      line(p[3],u-r+3,v-4,u,v-7,2);line(p[4],u,v-7,u+r-2,v-4);
      line(p[3],u-r+1,v+2,u,v+6);line(p[2],u,v+6,u+r,v+2);
      if(jewel)gem(jewel,u,v-1,2);else box(p[4],u-1,v-1,2,2);
    }
    function helm(p,edge,eye) {
      poly(ink,-12,5,-11,-6,-5,-11,5,-10,11,-4,12,2,-5,4,-10,11);
      poly(p[1],-10,5,-9,-5,-4,-10,5,-9,10,-4,11,1,-6,3,-10,9);
      poly(p[2],-9,1,-8,-5,-4,-9,3,-9,8,-4,9,-1,0,-3);
      poly(p[3],-8,-2,-5,-8,2,-9,-3,-5);
      line(edge[2],-10,2,12,0,3);line(edge[4],-9,0,11,-2);
      line(edge[3],0,-9,3,1,2);
      for(const i of [-7,-2,7])box(ink,i,1);
      gem(eye,3,0,2);
    }
    function fan(p,u,v,r,top,count=5){
      for(let i=0;i<count;i++){
        const s=i/(count-1), dx=u-r*(1-s*.8),dy=v-top*(.38+.62*s)+wave;
        poly(p[0],u+1,v,dx-3,dy+5,dx,dy-1,dx+3,dy,u+4,v);
        poly(p[2],u,v,dx-2,dy+5,dx,dy,dx+2,dy+3);
        line(p[3],u,v,dx,dy+2);
        box(p[4],dx,dy+1,2,2);
      }
    }
    function skull(u,v,eye){
      oval(ink,u,v,6,6);oval(B[2],u,v,5,5);oval(B[3],u-1,v-2,4,3);
      for(const d of [-1,1]){oval(ink,u+d*2,v,2,1);box(eye,u+d*2,v);}
      box(ink,u,v+2);for(let i=-1;i<=1;i++)box(B[4],u+i*2,v+3,1,3);
    }
    function coin(u,v,r=4){
      oval(G[0],u,v,r+1);oval(G[2],u,v,r);oval(G[1],u+1,v,r-1);
      line(G[4],u-1,v-r+1,u-1,v+r-2);box(G[3],u-2,v-1,4,2);
    }
    function flame(u,v,n) {
      const sway=round(sin(phase*2+u)*2);
      poly(V[2],u-5,v,u-5,v-n*.7,u-2,v-n*.5,u+sway,v-n,u+4,v-n*.45,u+5,v,u,v+3);
      poly(U[3],u-4,v,u+sway,v-.72*n,u+3,v,u,v+2);
      poly(G[4],u-2,v,u+1,v-.44*n,u+2,v,u,v+2);
      box(ember,u+sway+3,v-n-2,1,2);
    }
    function flask(u,v,p) {
      oval(ink,u,v,5);oval(p[1],u,v,4);oval(p[3],u,v+1,3,2);
      box(p[2],u-2,v-7,5,5);box(G[3],u-3,v-8,7,2);box(B[4],u-2,v-2,1,3);
      box(p[4],u+1,v+1,2);
    }
    function standard(u,v,p,sigil){
      const f=wave;
      line(ink,u,v,u+4,v+36,4);line(G[2],u-1,v,u+3,v+36,2);
      poly(p[0],u,v,u-15,v+2,u-25,v+9+f,u-17,v+10+f,u-21,v+18+f,u-12,v+14,u+1,v+12);
      poly(p[2],u-1,v+1,u-14,v+3,u-22,v+8+f,u-14,v+8+f,u-18,v+15+f,u-11,v+12,u,v+11);
      line(G[3],u,v,u-16,v+3);gem(G[3],u,v-2,3);
      if(sigil==='bone')skull(u-9,v+6,B[3]);
      else {gem(sigil,u-9,v+6,3);line(G[3],u-14,v+7,u-4,v+6);}
    }
    // Use the very same joints the body painter used. Galloping, gathering
    // the legs and celebrating must never leave the armour floating behind.
    if(YD_NEW_MON[t]){ydNewFigureLevel(t,v,level,branch,pose,phase,q,a,{thorn,plate,skull,coin,flame,flask});return;}
    if(t==='bellkeeper'){
      at(x,y);
      const trim=b?U:first?M:G;
      // Reliquary epaulettes, silver chimes or a crimson war horn.
      plate(trim,-11,0,6,b?ember:first?mint:G[4]);
      line(trim[3],-8,4,0,8,2);line(trim[3],0,8,8,2,2);
      if(elite){
        if(b){
          fan(V,-13,-2,18,19,7);
          thorn(B,-14,-2,-29,-12,4);thorn(B,-16,3,-30,-3,3);
        }else for(const i of [0,1,2]){
          const u=-14-i*5,z=7+i*3+wave;
          line(G[3],-12,-1,u,z);poly(M[2],u-1,z,u+2,z,u+4,z+7,u-4,z+7);
          line(M[4],u-3,z+6,u+3,z+6,2);box(mint,u,z+8,2,2);
        }
      }
      at(hx,head);
      poly(trim[1],-12,-6,-12,-14,-5,-11,0,-18,8,-11,11,-14,10,-6,2,-9);
      line(trim[3],-11,-7,1,-10,2);line(trim[4],1,-10,10,-7,2);
      gem(b?ember:first?mint:V[4],1,-12,3);
      if(first){
        ring(M[3],-1,-18,14,8);gleam(mint,12,-20);gleam(M[4],-9,-25);
      }else if(b){
        thorn(U,6,-11,13,-24,5);thorn(U,-6,-11,-16,-25,5);
      }
      at(a.bx,a.by);line(trim[3],-10,-3,10,-3,2);gem(b?ember:first?mint:U[4],0,-6,3);
      at();return;
    }
    if(t==='tracker'){
      const trim=b?V:first?M:G;
      at(a.bash,a.bodyY);
      poly(trim[1],-17,-10,-10,-16,2,-15,6,-6,-4,4,-10,8,-20,-1);
      poly(trim[2],-17,-10,-9,-15,2,-14,-10,3,-18,-3);
      line(trim[4],-18,-1,-10,6,2);line(trim[3],-10,6,5,-7,2);
      plate(elite?trim:L,-8,-6,7,first?mint:b?ember:G[3]);
      if(first){
        fan(M,-12,-10,20,16,6);
        for(let i=0;i<3;i++)line(M[3],-8,-12+i*4,-26-i*2,-6+i*5+wave,2);
      }else if(b){
        for(let i=0;i<4;i++)thorn(B,-15+5*i,-11,-24+6*i,-22-i*2,4);
      }
      if(elite){
        at(hx,a.hy);
        poly(trim[1],-9,-6,-2,-13,6,-10,11,-4,6,-6,1,-8,-7,0);
        line(trim[3],-8,-6,-2,-12,2);line(trim[4],-2,-12,6,-9,2);
        if(first){
          thorn(M,-6,-9,-18,-16,3);gem(mint,1,-9,2);
        }else{
          line(S[2],6,0,8,6,3);line(S[3],7,0,14,3,2);
          poly(B[4],6,5,10,5,11,14);poly(B[4],11,5,15,5,16,12);
        }
      }
      at();return;
    }
    if(t==='bats'||t==='spider'||t==='rats'||t==='hound'){
      const {bash,bodyY}=a;
      if(t==='spider'){
        const sy=bodyY;
        at(bash-6,sy-10);
        for(const z of [-1,1]){
          at(bash-6,sy-10,z);
          plate(b?P:D,13,6,6,b?mint:V[4]);
          thorn(B,13,2,19,-13,4);
          if(first){
            for(let i=0;i<3;i++){oval(ink,15+i*4,-8-i*4,5,6);oval(M[2],15+i*4,-8-i*4,4,5);oval(B[3],14+i*4,-10-i*4,2,3);}
            line(M[4],12,6,25,-20);line(M[3],12,7,28,-5);line(M[3],20,-8,28,-5);
          }
          if(b){
            thorn(P,19,4,28,-23,6);thorn(C.olive,13,-4,16,-25,4);
            oval(P[0],21,4,5,8);oval(P[3],21,5,4,6);box(mint,20,1,2,4);
          }
        }
        at(bash-6,sy-10);
        if(!elite){
          for(let i=-1;i<=1;i++)thorn(S,i*6,-9,i*12,i?-18:-23,4);
          plate(V,0,-8,9,ember);
        }
        if(first)skull(0,-18,mint);
        if(b)for(let i=0;i<3;i++)gem(0xb7e678,6*i-6,-15-Math.abs(1-i)*3,3);
      }else if(t==='bats'){
        const h=bodyY;
        const fold=a.wing;
        for(const z of [-1,1]){
          at(bash,h,z);
          const u=a.fold?11:34,dy=a.tip;
          link(first?I:b?V:S,7,-4,16,fold,3,3,1);
          link(b?V:G,16,fold,u,dy,3,2,1);
          thorn(B,16,fold,20,fold-12);
          if(a.fold)continue;
          if(first){
            poly(I[2],10,5,19,1,29,6,35,16,26,12,20,17,14,9);
            line(M[3],9,5,28,6,2);line(I[4],18,5,20,16);
          }
          if(b){
            poly(V[2],16,fold,u,dy,u+9,dy+15,u,dy+9,u+2,dy+21);
            line(V[4],16,fold,u,dy,2);line(B[4],u,dy,u+9,dy+15,2);
            thorn(B,5,2,7,14,3);
          }
        }
        at(bash,h);plate(first?I:b?V:S,0,8,7,b?0xff707a:mint);
      }else{
        const rat=t==='rats',cy=bodyY;
        at(bash,cy);
        if(rat){
          plate(G,-8,-8,9,glint);thorn(B,-16,-11,-20,-22);
          if(first){
            for(let i=0;i<4;i++){const u=-16+6*i, z=-16-7*(i%2);oval(P[0],u,z,6,7);oval(C.olive[3],u,z,5,5);box(C.olive[4],u-3,z-3,3,2);}
            skull(-8,-18,0xd64452);
          }else if(b){
            poly(L[1],-26,-9,-24,-23,-10,-29,1,-21,1,-6);
            for(let i=0;i<4;i++)line(G[2],-23,-21+i*4,0,-20+i*4,2);
            for(const i of [-17,-5]){oval(D[0],i,-25,6,6);oval(K[2],i,-25,5,4);oval(K[3],i-4,-28,3);box(V[4],i+2,-25,2,2);}
          }
        }else{
          for(let i=0;i<3;i++)plate(first?S:b?U:V,-15+i*8,-7,7,b?ember:G[3]);
          if(!elite){
            line(U[1],5,-10,11,8,7);line(G[3],4,-10,10,8,2);
            ring(G[3],11,12,4);thorn(G,-7,-12,-15,-24,5);
          }
          if(first){
            for(const i of [-20,-10,0])thorn(B,i,-10,i-7,-28);
            skull(-11,-9,mint);line(S[3],-6,-2,8,6,3);
          }
          if(b)for(let i=0;i<4;i++)flame(i*7-20,-13,13+7*(i%2));
          if(elite)for(const d of [-1,1]){ring(b?U[3]:S[3],d*4,5,3);ring(b?U[2]:S[2],d*4,11,3,4);}
        }
      }
      at();return;
    }
    // Crests follow the head. Burdens, pauldrons and pennants use the bent
    // torso, leaving the forearms free to aim, mend, rally or cast.
    const back=()=>at(x-w-4,y+1),crown=()=>at(hx,head);
    function diadem(p,eye){
      for(const d of [-1,0,1])thorn(p,d*7,-5,d*12,d?-19:-24,5);
      line(p[1],-10,-3,10,-4,6);line(p[4],-10,-5,10,-6,2);gem(eye,1,-4,4);
    }
    function chain(u,v,n,p){
      for(let i=0;i<n;i++)ring(p[i%2?2:3],u+round(i*wave*.4),v+i*5,i%2?1:3,4);
    }
    function sack(){
      oval(ink,-8,3,13,16);oval(L[1],-8,3,12,15);oval(L[2],-12,4,7,12);
      line(L[3],-14,-9,-18,6,2);line(G[2],-15,-9,0,-6,3);
      coin(-15,-11);coin(-8,-14);coin(-3,-10);coin(-8,6,6);
    }
    function antlers(p){
      for(const d of [-1,1]){
        link(p,d*6,0,d*16,-11,4,3);
        link(p,d*16,-11,d*17,-23,3,1);
        link(p,d*16,-12,d*24,-17+wave,3,1);
        line(p[3],d*17,-15,d*12,-20,2);
        gem(p[4],d*24,-17+wave,2);
      }
    }
    switch(t){
      case 'goblin':
        crown();helm(S,G,ember);
        if(first)plume(V,-1,-8,27,17,wave);
        back();
        if(b)sack();
        else if(first){
          poly(S[0],-2,4,-21,-8,-24,-23,-16,-14,2,-6);
          poly(S[2],-2,2,-19,-9,-22,-19,-15,-13,1,-5);
          line(S[4],-20,-10,-2,3,2);
        }
        plate(b?G:S,0,0,8,b?ember:V[4]);
        break;
      case 'archer':
        crown();plume(b?P:first?U:B,-5,0,19,17,wave);gem(G[3],-6,1,3);
        back();
        for(let i=0;i<3;i++){
          const u=-16+i*6,z=-15-6*(i%2);
          line(B[2],u,z,u+9,10,2);
          if(first)flame(u,z,12+i*2);
          else thorn(b?P:B,u,z,u-4,z-8,3);
        }
        poly(L[1],-17,-6,-2,-12,6,10,-7,14);line(G[3],-17,-6,-2,-12,3);
        if(b){flask(-17,4,P);flask(-7,1,C.olive);}
        else plate(first?U:P,-4,1,7,glint);
        break;
      case 'ogre':
        crown();helm(K,U,ember);
        if(b)for(const d of [-1,1]){
          link(B,d*8,-3,d*20,-8,6,4);thorn(B,20*d,-8,d*24,-24,5);
        }
        back();
        if(first)for(let i=0;i<4;i++)thorn(S,-11+i*5,-3,-26+i*10,-17-(i%2)*12,5);
        if(b){chain(-9,6,5,S);oval(K[1],-9+wave*2,30,7);ring(S[2],-9+wave*2,30,7);}
        plate(first?U:S,-3,0,14,G[4]);plate(K,-6,8,11,ember);
        break;
      case 'shaman':
        crown();antlers(b?I:B);gem(b?I[4]:mint,0,-3,4);
        back();
        if(first){
          for(let i=0;i<8;i++){let f=i*Math.PI/4;line(G[3],-7,1,-7+cos(f)*18,1+sin(f)*18,2);}
          oval(P[0],-7,1,13);ring(G[3],-7,1,13);ring(P[3],-7,1,10);
          gem(mint,-7,1,7);
        }else if(b){
          chain(-13,-12,6,I);
          for(let i=0;i<3;i++)skull(-13+round(i*wave),-12+13*i,I[4]);
        }else plate(L,0,0,7,mint);
        break;
      case 'warlord':
        crown();helm(S,G,V[4]);
        if(b)diadem(G,ember);
        back();
        if(first){
          standard(-8,-40,V,'bone');fan(V,-3,-5,24,17);
          crown();plume(V,-1,-9,20,16,wave);back();
        }else if(!b){fan(S,-2,0,20,20);plate(S,-5,8,11,G[4]);}
        if(b)for(let i=0;i<3;i++)coin(-9+i*6,10+3*(i%2));
        thorn(B,-5,-4,-16,-18,5);plate(b?G:V,-2,0,11,ember);
        break;
      case 'sapper':
        crown();helm(U,G,ember);oval(K[0],4,-5,6);oval(G[2],4,-5,5);gleam(G[4],4,-5,4);
        back();
        if(first){
          for(let i=0;i<2;i++){
            const u=-12+i*11,z=i?-11:2;
            line(L[3],u,z,u-5,z-13,3);flame(u-5,z-14,10);
            oval(ink,u,z,10);oval(D[1],u,z,9);oval(S[2],u-3,z-3,3);
            line(U[2],u-7,z+5,u+8,z,3);
          }
        }else if(b){
          for(let i=0;i<8;i++){const f=i*Math.PI/4+phase/4;line(G[2],-7,0,-7+cos(f)*17,sin(f)*17,4);}
          oval(K[0],-7,0,12);ring(G[3],-7,0,12);ring(G[1],-7,0,10);gem(U[3],-7,0,6);
        }else flask(-3,4,U);
        break;
      case 'skeleton':
        crown();helm(S,G,mint);
        if(first)plume(V,3,-8,24,16,wave);
        back();
        if(first)standard(-8,-29,P,'bone');
        if(b)for(let i=0;i<4;i++){
          const z=i*6;link(B,-9,z,5,z+6,3,2);thorn(B,-9,z,-18,z-11);
        }
        plate(b?B:S,-2,0,10,mint);
        if(b)skull(-4,-2,mint);
        break;
      case 'zombie':
        back();
        for(let i=0;i<4;i++){
          const u=-7+4*(i%2),z=5*i-6;
          oval(K[0],u,z,6);oval(b?V[2]:C.olive[2],u,z,5);oval(b?V[4]:C.olive[4],u-2,z-2,2);
        }
        if(first)for(let i=0;i<3;i++){
          const u=i*8-17,z=-12-(i%2)*11+wave;
          link(B,u,z,-4,0,2,3);oval(P[1],u,z,8,5);oval(P[3],u,z-2,7,4);
          box(C.olive[4],u-4,z-4,3,2);box(C.olive[4],u+2,z-1,2,2);
        }
        if(b){
          crown();thorn(B,-5,0,-13,-19);thorn(B,3,-3,6,-13);
          for(let i=0;i<3;i++){const u=2+i*3;line(V[2],u,10,u,18+i*3+wave,2);oval(V[4],u,18+i*3+wave,1,2);}
          back();skull(-10,1,V[4]);
        }
        break;
      case 'ghost':
        crown();fan(M,-7,4,17,18);
        if(first){
          ring(M[3],0,-16+wave,19,5);ring(mint,0,-15+wave,16,4);
          for(const d of [-1,1]){oval(M[2],d*24,7-wave,6,10);skull(24*d,3-wave,mint);}
        }
        back();
        if(b){
          chain(-9,-7,6,S);flask(-9+2*wave,27,M);gleam(mint,-9+2*wave,27,4);
          chain(-19,-11,4,S);flask(-19+wave,12,I);
        }
        gem(mint,1,0,4);
        break;
      case 'shade':
        back();fan(D,-1,4,22,18);
        crown();
        if(first){
          oval(ink,0,-16+wave,11);ring(I[3],0,-16+wave,12);
          ring(G[4],0,-16+wave,11,11,4);
        }
        for(const d of [-1,1]){
          thorn(b?I:K,d*7,1,d*(b?24:12),b?-23:-12,6);
          if(b){line(I[3],d*21,-18,d*12,4,3);gem(I[4],d*13,-1,3);}
        }
        break;
      case 'lich':
        crown();diadem(first?G:K,I[4]);
        back();
        if(first){
          chain(-10,-13,4,G);oval(I[0],-10+wave,14,10,14);ring(G[3],-10+wave,14,9,13);
          gem(I[3],-10+wave,14,8);gleam(I[4],-10+wave,14,3);
        }else if(b)for(const d of [-1,1]){
          fan(I,-13,d*11+wave,10,17,3);skull(-14,d*11+wave,mint);
        }
        plate(I,0,1,8,I[4]);break;
      case 'siren':
        // Keep her face, bodice and outstretched hand unobscured. Kiss
        // carries a rose halo, Jealousy fractures the halo in green.
        crown();
        for(const d of [-1,1]){
          line(G[3],2,-2,d*8,-7,2);gem(b?mint:0xff56a7,d*8,-6,2);
          line(G[2],d*8,-6,d*11,-10);box(G[4],d*11,-10,2,2);
        }
        thorn(b?P:G,2,-3,2,-12,3);
        if(elite){
          const c=b?mint:0xff76ad;
          ring(c,1,-17+wave,12,3,b?3:0);
          for(const d of [-1,1]){
            if(b)thorn(P,16*d,-4,20*d,-17,4);
            else oval(V[2],16*d,-6,4,3);
            gem(c,16*d,-6,2);
            for(let i=0;i<3;i++)box(c,17*d,i*3-3,1,2);
          }
        }
        break;
      case 'demon':
        back();
        for(let i=0;i<(b?5:2);i++){
          const u=-7+i*2,z=-5+i*6;
          thorn(b?V:B,u,z,u-(b?27:16),z-(b?30:14),6);
          if(b)flame(u-22,z-22,9);
        }
        plate(elite?G:U,-1,0,12,ember);
        if(!elite){
          for(let i=0;i<3;i++)thorn(B,-8+i*6,7,-10+i*6,19-2*(i%2),4);
          flame(-8,-8,16);
        }
        if(first){crown();diadem(G,V[4]);back();skull(-1,1,ember);}
        break;
      case 'imp':
        // Tiny stolen rings catch on his ears. The final branches add
        // dangling loot or actual flames along the wing bones.
        crown();
        for(const d of [-1,1]){
          ring(G[3],d*12,6,2,3);gem(B[4],d*12,10,1);
          thorn(B,d*6,1,d*9,-10,3);
        }
        if(first){
          at(x-17,y-5);
          chain(0,-2,3,G);gem(I[4],wave,12,4);gleam(B[4],wave+2,10,2);
          chain(-7,-6,2,G);gem(mint,-7+wave,3,3);
        }
        if(b){
          at(x,y);
          for(const d of [-1,1])for(let i=0;i<3;i++)flame(d*(20+i*4)-4,-9-i*2,9+i*3);
        }
        break;
    }
    at();
  }
