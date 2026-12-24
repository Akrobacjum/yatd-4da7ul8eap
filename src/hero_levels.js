  // Two passes on the same integer grid as the paper doll. Cloaks and rigs
  // follow the upper spine; hats follow the head, underneath the nearer arm.
  // The experience of the wearer is independent of the quality of each item.
  function ydHeroLevel(api,t,level,boss,pose,phase,wave,design){
    const {at,poly,box,line,oval,gem,gleam,ring,plume,ink,colors:C}=api;
    const {round:R,min,max,sin,cos,PI}=Math;
    const {brass:G,bone:B,iron:S,coal:K,iris:P,tide:U,copper:A,pine:J,wine:V}=C;
    const [house,lining,,light]=design;
    const final=boss==='final',champ=boss==='champion';
    const tier=TIERS.reduce((n,r,i)=>level>=r.min?i:n,0);
    const rank=max(tier,final?4:champ?2:0);
    const legend=rank>=4, myth=rank>=5;
    const step=level-TIERS[tier].min, trim=step%5;
    const moving=pose==='run'||pose==='panic'?7:pose==='walk'||pose==='haul'?4:0;
    const slack=pose==='fallen'||pose==='sleep';
    const silk=final?V:myth?B:legend?V:champ?U:rank===3?A:house;
    const plumeHat=t==='bard'||t==='warrior';
    const antler=t==='ranger'||t==='cultist'||t==='barbarian';
    const tall=t==='cook'||t==='mage'||t==='alchemist'||t==='priest';
    const wing=t==='thief'||t==='paladin';
    const edge=legend?G:champ?S:rank===3?A:lining;
    const shine=final?0xff7350:myth?0xffee8d:legend?0xff5366:champ?0x92e4ff:light;
    // A relief on a folded vane. Wing, blade and quill use different facets.
    function vane(p,x,y,u,v,r){
      const a=Math.atan2(v-y,u-x),dx=sin(a)*r,dy=-cos(a)*r;
      const X=x+(u-x)*.54,Y=y+(v-y)*.54;
      poly(p[0],x,y,X+dx,Y+dy,u,v,X-dx,Y-dy);
      poly(p[2],x,y,X+dx*.78,Y+dy*.78,u,v,X-dx*.74,Y-dy*.74);
      poly(p[3],x,y,X+dx*.78,Y+dy*.78,u,v);
      line(p[4],X,Y,u,v);
    }
    function back(x,y){
      at(x,y);
      const h=min(63-y,36+wave),wind=moving+wave;
      if(!rank){
        // Travellers have a short mantle, no train or heraldic back piece.
        const u=-16-wind-step*5;
        poly(house[0],5,0,-8,-2,-13,4,u,21,-12,18,-9,24,7,16);
        poly(house[2],-5,0,-12,4,u+2,18,-9,14,-4,17);
        line(lining[3],-8,1,u+2,16);
        if(step)line(lining[4],u+1,19,-9,15,2);
        at();return;
      }
      // The order's braid lengthens between promotions. The selvage keeps
      // its woven stitches even beyond Myth, where levels remain uncapped.
      const end=max(-59-x,-18-rank*3-trim*2-wind),z=min(h-1,15+rank*2+trim*2+wave);
      if(rank===3&&!champ){
        // Master's split half-cloak, russet lining and fire-gilt hem.
        const u=max(-58-x,-40-wind-trim),v=h-9,tip=u+7;
        poly(house[0],-8,0,u+8,7,u,v,tip,v-1,tip-3,h,-14,h-6,-6,9);
        poly(house[2],-9,0,u+10,9,u+2,v-2,tip+3,v-3,tip,h-2,-15,h-8,-10,9);
        poly(A[2],-11,1,u+11,8,u+4,v-4,u+14,16,-24,24,-14,8);
        line(A[4],u+4,v-4,u+12,9,2);line(G[3],tip+1,h-3,-14,h-8,2);
        vane(G,-18,5,u+2,v-7,4);vane(A,-20,11,tip+5,h-10,4);
      }
      if(legend||champ){
        const u=max(-58-x,-43-wind),v=slack?h-2:h-9;
        poly(silk[0],-2,2,-13,-5,-26,1,u+4,15,u,v,u+9,v-4,u+5,h,-14,h-3,-3,13);
        poly(silk[1],-6,-1,-20,-1,u+5,16,u+2,v-2,u+10,v-5,u+8,h-2,-21,h-6,-7,11);
        poly(silk[2],-10,-1,-23,4,u+4,v-5,u+19,13,-24,27,-10,8);
        poly(silk[3],-17,1,u+5,17,u+16,12,u+6,21,-18,8);
        line(edge[3],u+3,v-3,-24,v-8,2);line(edge[3],u+9,h-3,-15,h-5);
        for(let i=0;i<4;i++)line(edge[4],u+5+i*3,v-6-i,u+9+i*3,v-4-i);
        if(myth||final){
          // A separate short lining, like the tails of a comet.
          const q=max(-60-x,u-6);
          poly(G[1],-8,-4,u+6,6,q,19+wave,u+9,13,u+3,18,-17,4);
          poly(G[3],-12,-4,u+5,7,q,18+wave,u+8,11,-26,3);
          line(G[4],-15,-3,u+5,8,2);
        }
      }
      poly(silk[0],-9,1,end-1,z-6,end+3,z+1,end,z+5,-6,8);
      poly(edge[2],-9,1,end,z-6,end+4,z,end+1,z+4,-8,6);
      line(edge[4],-10,1,end+1,z-5);
      for(let i=0;i<=trim;i++)line(silk[0],end+4+i*3,z-5-i*2,end+6+i*3,z-i*2);
      if(rank>=2){
        const n=min(rank,4),b=-21-n*2-trim,k=-9-n*3;
        if(t==='warrior'){
          // Forked sashimono with a diagonal white breach.
          const u=b-6-wind;
          line(K[0],-9,15,b+6,k-4,4);line(G[2],-9,15,b+6,k-4,2);
          poly(V[0],b+5,k-1,u,k+6,u-4,k+18,u+5,k+13,u+2,k+20,b+10,k+11);
          poly(V[2],b+5,k,u+1,k+7,u-2,k+16,u+6,k+12,b+9,k+10);
          line(V[4],b+4,k+1,u+1,k+7,2);line(B[3],b+2,k+3,u+1,k+13,3);
          vane(G,b+6,k-2,b+3,k-10,3);
        }else if(t==='barbarian'){
          // Grey wolf trophy, with a split ear and a long upper fang.
          for(let i=4;i>=0;i--)vane(i%2?K:S,-8,-1,b-5+2*i,-7+i*8+wave,9);
          poly(K[0],-10,1,b,-1,b-7,-9,b+1,-9,b+3,-19,b+10,-12,-12,-15);
          poly(S[2],-13,-10,b+5,-9,b-5,-8,b,0,b+6,0,-13,5);
          poly(B[3],b,-1,b+3,-2,b+2,7);line(S[4],b+8,-10,b-2,-8,2);
          line(ink,b+4,-6,b+10,-9,3);box(shine,b+5,-7,3,2);
        }else if(t==='paladin'||t==='thief'){
          const dark=t==='thief',p=dark?U:B;
          for(let i=0;i<n+3;i++){
            const u=b-11+i,z=k-(dark?3:12)+i*8+wave;
            vane(dark&&i%2?P:p,-9,i,u,z,6);
            line(dark?0x6799ba:G[3],-11,i+1,u+7,z+1);
          }
          vane(dark?S:G,-6,4,b-4,k+4,5);
        }else if(t==='alchemist'){
          const u=b+1;
          line(G[2],u,-11,-12,-6,3);line(G[3],u,-9,u+2,1,2);
          box(ink,u-3,-15,7,13);box(A[3],u-3,-14,7,4);box(G[4],u-2,-13,5);
          oval(G[1],u,4,10,12);oval(K[0],u,4,9,10);oval(J[2],u,4,8,9);
          oval(0x56cf9e,u,7,7,5);oval(0xc0ffb3,u-3,6,3,3);
          line(0xdefff9,u-5,0,u-6,5,2);box(light,u+3,3,2,2);
          for(let i of [-1,1]){box(G[2],u-7,3+i*8,15,3);box(G[4],u-4,3+i*8,6);}
          line(A[3],u+1,14,-13,16,3);
        }else if(t==='priest'){
          // Reliquary with a traceried lancet and a suspended censer.
          poly(G[1],b-6,10,b-6,k+6,b,k-4,b+6,k+6,b+6,10);
          poly(G[3],b-5,7,b-5,k+6,b,k-2,b+5,k+6,b+5,7);
          poly(V[1],b-3,6,b-3,k+7,b,k+2,b+3,k+7,b+3,6);
          line(B[4],b,k+6,b,4,2);line(B[4],b-4,k+10,b+4,k+10,2);
          box(G[4],b-7,6,15,2);line(G[2],b,9,b+wave,16);
          gem(G[3],b+wave,18,3);
        }else if(t==='mage'){
          // The crescent is bolted to a tilted brass astrolabe.
          ring(G[2],b,0,12,15);ring(P[3],b,0,14,7);
          poly(P[1],b+2,-14,b-8,-8,b-11,4,b-4,12,b+7,13,b-1,6,b-4,-4);
          poly(0xacdbea,b+2,-14,b-6,-7,b-10,3,b-4,11,b+7,13,b-3,7,b-6,0);
          gleam(light,b+3,1,4);box(B[4],b,0,7,2);
          gem(G[3],b+R(11*cos(phase)),R(14*sin(phase)),2);
        }else if(t==='ranger'||t==='bard'){
          const bard=t==='bard';
          for(let j=0;j<=n;j++){
            const u=b-6+j*4,z=k+12-6*j+wave;
            if(bard){
              vane(j%2?P:J,-12,11,u,z,6);oval(G[2],u+3,z+4,4,4);
              oval(U[1],u+3,z+4,3,3);box(0x87edd1,u+1,z+2,3,2);
            }else{
              line(G[1],-12,16,u,z,3);line(G[3],-12,16,u,z);
              vane(j%2?B:J,u+8,z+12,u,z,4);
            }
          }
          if(!bard)vane(J,-10,18,b-7,-6,8);
        }else if(t==='cultist'){
          for(let j=0;j<n;j++){
            const u=b-8+j*4,z=k+18-9*j;
            vane(K,-10,10,u,z,7);line(V[3],-19,4,u+2,z+1,2);gem(shine,u+4,z+4,1);
          }
          ring(V[3],b,0,9);gem(shine,b,0,4);
        }
      }
      if(level>20)api.notch(level,end+7,z+1,G[4]);
      at();
    }
    function outline(x,y,waist,walk,rest){
      at(x,y);
      if(t==='thief'){
        const u=-28-moving-wave,v=1+wave+(walk?-5:2);
        poly(U[0],-2,-2,-10,0,u+8,v-2,u-5,v+3,u+5,v+4,u,v+10,-12,7,0,3);
        poly(U[2],-6,-1,-14,2,u+6,v-1,u-2,v+2,u+9,v+2,-12,5);
        line(U[4],-9,1,-17,2);line(U[3],-17,2,u+4,v);
      }else if(t==='ranger'){
        // A high quiver with three individually fletched arrows.
        poly(J[0],-18,-4,-11,-7,-4,14,-11,19);
        for(let i=0;i<3;i++){
          const a=-18+i*4,b=-20+i*3+wave;
          line(A[3],a,b,-9+i,10,2);
          vane(i===1?B:J,a+3,b+9,a-2,b-2,3);
          line(B[4],a-1,b,a+2,b+6);
        }
        line(A[1],-20,-4,-9,-8,4);line(G[3],-20,-5,-9,-9,2);
      }else if(t==='barbarian'){
        for(const d of [-1,1]){
          at(x,y,d);
          poly(A[0],1,2,7,-7,14,-4,20,1,16,1,17,7,12,5,11,12,4,8);
          poly(A[2],2,2,8,-6,16,-1,12,-2,15,4,10,1,9,7);
          line(B[3],7,-6,13,-4,2);
        }
      }
      at();
    }
    function uniform(x,y,w,walk,rest){
      at();
      const z=rest?Math.min(62,w+8):Math.min(62,w+26);
      if(t==='noble'){
        for(let i=-1;i<=1;i++){
          const a=i*6;
          poly(V[1],a-4,w,a+3,w,a+4,w+9,a,w+12,a-4,w+9);
          line(G[3],a-3,w+1,a-3,w+8,2);gem(G[4],a,w+9,1);
        }
      }else if(t==='cook'){
        const h=rest?w+6:w+16;
        poly(B[1],-9,w-1,9,w-1,12,h,-9,h);
        poly(B[3],-8,w,9,w,11,h-2,-7,h-1);
        poly(B[4],-1,w,8,w,10,h-3,3,h-2);
        line(V[2],-9,w,10,w,3);line(V[3],-7,h-4,9,h-5);
        box(A[2],2,w+5,3,2);box(A[3],-4,w+6);
      }else if(t==='chronicler'){
        const h=rest?w+6:w+19;
        poly(U[0],-7,w,6,w,11,h,-10,h+2);
        poly(U[2],-6,w,6,w,9,h-2,-7,h);
        line(J[3],1,w,4,h-1,3);line(G[3],-7,h-2,9,h-4);
        for(let i=0;i<3;i++)box(G[4],2,w+3+i*3,2);
      }else if(t==='priest'){
        poly(B[1],-6,w-1,6,w,14,z-2,2,z+1,-14,z-2);
        poly(B[3],-4,w,6,w,11,z-4,-1,z-1,-9,z-4);
        poly(B[4],4,w,6,w,11,z-4,6,z-3);
        poly(V[1],-2,w,4,w,5,z-3,1,z,-3,z-3);
        line(G[3],1,w+1,1,z-3,2);line(G[3],-2,w+5,4,w+5,2);
        line(G[3],-13,z-4,-3,z-2,2);line(G[3],5,z-3,12,z-5,2);
      }else if(t==='mage'){
        const u=-15-moving-wave;
        poly(P[0],-6,w-3,6,w,12,z-3,2,z,0,z-6,-8,z-1,u-4,z-5,u+2,z-6,u-4,z-14);
        poly(P[2],-5,w,5,w,10,z-4,3,z-3,-1,z-11,-9,z-4,u,z-6,-9,z-9);
        line(G[2],-4,w+1,u+1,z-6,2);line(P[4],3,w+1,9,z-5,2);
        if(!rest){gleam(light,-8,z-8,2);gleam(B[4],4,z-10,1);}
      }else if(t==='bard'){
        // Slashed doublet, alternating with the folds of a half-skirt.
        poly(V[0],-7,w-2,7,w,9,w+8,1,w+5,-7,w+10,-11,w+7);
        for(let i=0;i<4;i++){
          const u=-7+4*i;
          line(i%2?P[3]:V[3],u,w-1,u+(i-2),w+6,3);box(G[3],u+i-2,w+6,2,2);
        }
      }else if(t==='alchemist'){
        poly(A[1],-6,w,6,w,9,z-5,4,z-3,-9,z-4);
        poly(A[2],-3,w,5,w,7,z-6,4,z-5,-6,z-7);
        for(let i=0;i<3;i++){
          const u=-5+5*i;
          box(K[1],u-1,w+2,5,9);box(i===0?U[3]:i===1?J[3]:V[3],u,w+5,3,5);
          box(G[3],u,w+2,3,2);box(B[4],u,w+5);
        }
      }
      at();
    }
    function head(x,y,blink){
      at(x,y);
      const top=max(-29-y,-15-min(rank,5)*2-trim),tip=top+(moving?3:0);
      if(t==='noble'){
        // Burgundy velvet bonnet, a backed diadem and two rows of ermine.
        const h=-10-min(5,rank)-trim;
        oval(V[0],-1,-3,11,8);oval(V[2],-1,-4,10,7);oval(V[3],0,-7,6,3);
        plume(B,-6,-4,14+min(4,rank),10,wave);
        for(let i=-1;i<=1;i++){
          const a=i*7,b=h+Math.abs(i)*2;
          poly(G[1],a-4,0,a,b-3,a+4,0);poly(G[3],a-3,-1,a,b-1,a+2,-1);
          gem(i?G[4]:V[4],a,b-2,2);
        }
        line(G[2],-10,1,9,0,4);line(G[4],-10,0,9,-1);
        gem(V[4],0,1,2);
        for(let j=0;j<4;j++){oval(B[2],-8+j,4+j*3,3,3);line(B[4],-10+j,3+j*3,-7+j,3+j*3)}
        line(G[3],6,7,8,12);ring(G[4],5,6,3);
      }else if(t==='cook'){
        const h=-9-min(4,rank)-trim;
        poly(B[1],-8,1,-10,h,8,h,7,1);
        poly(B[3],-6,0,-7,h,7,h,6,0);
        for(let i=-1;i<=1;i++){
          const a=i*7-1,b=h-3+Math.abs(i)*3;
          oval(B[2],a,b,7,6);oval(B[4],a+1,b-1,6,5);
          line(B[2],a,b+5,a+1,-1);
        }
        line(V[2],-9,1,7,1,3);line(V[4],-9,-1,7,-1);box(G[3],-7,1,3,2);
        // Embroidery stays visible above the cauldron even at mythical levels.
        if(level>20)api.notch(level,1,-9,V[2]);
        line(K[1],-2,10,6,9,2);line(K[1],-4,8,-2,10,2);line(K[1],6,9,9,8,2);
      }else if(t==='chronicler'){
        // Flat scholar's cap and a brass chain for the reading lenses.
        const h=-6-min(4,rank)-trim;
        box(U[1],-8,h,15,9);
        poly(K[0],-17,h,-1,h-6,15,h,-1,h+6);
        poly(U[2],-15,h,-1,h-5,13,h,-1,h+4);
        line(J[4],-15,h,-1,h-5);line(G[3],-15,h,-2,h+5,2);line(G[3],-2,h+5,13,h);
        line(G[2],-1,h-1,-12,h);line(G[3],-12,h,-13,7);box(G[4],-14,6,3,5);
        for(const a of [-1,6]){ring(G[3],a,6,3,3);box(B[4],a+1,4,2)}
        line(G[3],2,6,3,6);
        gem(J[4],-2,h,1);
      }
      if(t==='thief'){
        // A folded hood with a deep, asymmetric opening. Keep the point and
        // mask visible beneath the rank pins and the champion's headpiece.
        const u=-14-moving-wave;
        poly(K[0],u,-6,-5,-9,4,-7,11,2,8,7,9,11,3,15,-9,13,-13,8,-9,0);
        poly(house[2],u+1,-6,-5,-8,3,-6,9,1,1,0,-5,5,-10,11,-11,7,-8,-1);
        poly(U[2],u+2,-6,-5,-8,3,-6,9,1,0,-3,-6,-2);
        line(U[4],-9,1,-2,-4,2);line(U[3],-2,-4,8,1,2);
        poly(ink,-7,9,-2,0,4,0,9,4,6,11,1,14);
        if(!blink){line(light,-2,5,1,6,2);line(light,5,6,7,5,2);}
        poly(U[1],-7,8,1,9,8,8,7,12,2,14,-7,12);
        line(U[3],-5,8,1,10);line(U[3],1,10,7,8);
        gem(G[3],-7,7,1);line(G[2],-7,8,-8,13);
        if(!rank){if(step)vane(U,-6,6,-14,-9,3);at();return;}
      }
      if(!rank){
        const d=step*4;
        if(t==='mage'){
          const u=-18-d;
          poly(P[0],-13,1,-9,-9,-11,u+4,-19,u+7,-13,u+1,-5,u,3,-10,9,0);
          poly(house[2],-10,0,-7,-9,-11,u+2,-6,u+1,2,-9,7,-2);
          poly(P[3],-8,u+2,-4,u+3,4,-6,-2,-9);
          line(G[2],-10,-3,6,-5,2);
          poly(P[0],-21,6,-9,-3,8,-3,17,-4,12,2,1,3,-15,8);
          poly(P[2],-19,5,-9,-1,14,-3,11,0,1,1,-14,6);
          line(G[3],-16,5,10,0);gem(light,-6,1,2);
          gleam(B[4],-5,-10,2);
          if(!blink)box(light,4,5,2,2);
        }else if(t==='bard'){
          poly(V[0],-14,-1,-12,-6,-3,-9,7,-6,12,1,-8,3);
          poly(V[3],-12,-2,-11,-5,-4,-8,5,-6,9,-2,-5,0);
          line(G[3],-12,2,11,-1,2);
          plume(B,-7,0,17+d,15+d,wave);
          gem(G[3],-7,1,3);gem(V[4],-7,1,1);
          line(G[3],-5,7,-6,11);gem(G[4],-6,12,1);
        }else if(t==='alchemist'){
          poly(A[0],-9,0,-8,-10-d,3,-12-d,6,0);
          poly(A[2],-7,-3,-7,-9-d,2,-11-d,4,-3);
          line(G[3],-9,-9-d,4,-11-d,2);line(G[2],-9,-2,8,-3,2);
          box(K[0],-8,3,17,5);
          for(const k of [-2,6]){
            oval(G[2],k,5,4);oval(J[1],k,5,3);box(light,k-2,3,3,2);
            box(J[3],k+1,6,2);
          }
          poly(A[1],1,8,7,8,14,14,4,12);
          line(G[3],5,8,13,13);
        }else if(t==='warrior')plume(V,-4,-1,15+d,11+d,wave);
        else if(t==='paladin'){
          for(const k of [-1,1])vane(B,5*k,1,k*(13+d),-12-d,4);
          line(G[3],-7,0,7,0,2);gem(light,1,0,2);
        }else if(t==='ranger'){
          poly(J[0],-10,7,-10,-2,-4,-9,5,-6,11,2,2,1,-4,6,-9,10);
          poly(J[2],-9,5,-8,-2,-4,-7,4,-5,9,0,1,-1,-6,4);
          line(J[4],-7,4,-1,-2);line(J[3],-1,-2,10,1,2);
          vane(B,-7,3,-14-d,-11-d,3);gem(G[3],-6,4,2);
        }else if(t==='cultist'){
          poly(V[0],-11,6,-7,-6,0,-18-d,9,0,10,6,2,1,-9,9);
          poly(V[2],-9,5,-6,-5,0,-15-d,7,0,0,-3);
          line(V[4],-8,5,0,-3,2);line(V[3],0,-3,8,3,2);
          gem(light,0,-5,2);if(!blink)line(light,-2,5,5,5);
        }else if(t==='barbarian'){
          poly(A[1],-10,6,-13,-5,-8,-3,-8,-10,0,-7,3,-12,7,-3,5,2);
          poly(A[3],-10,-3,-7,-1,-7,-7,1,-4,3,-9,5,-3);
          line(V[3],-8,1,7,0,2+step);
          line(V[3],-8,2,-19-wave,7,2);
        }else if(t==='priest'){
          poly(G[1],-8,2,-8,-8,0,-15-d,8,-8,7,2);
          poly(B[3],-7,0,-7,-7,0,-13-d,7,-7,6,0);
          line(B[4],0,-12-d,6,-7,2);line(V[2],0,-9-d,0,-1,2);
          line(V[2],-3,-6-d,4,-6-d,2);
          line(G[3],-8,1,7,1,2);line(B[3],-7,0,-10,14,3);
        }
        at();return;
      }
      if(rank>=2){
        if(t==='warrior'||t==='bard'){
          const p=t==='bard'?P:V;
          plume(p,-3,-4,17+rank*3+trim,-tip-2,wave);
          plume(t==='bard'?J:V,-1,-5,13+rank*2,-tip-5,wave);
          if(rank>=3)vane(edge,-5,2,-17,tip+2,4);
        }else if(t==='paladin'||t==='priest'){
          if(t==='priest'){
            poly(G[1],-8,-2,-9,top+7,0,top,9,top+7,7,-2);
            poly(B[3],-6,-2,-7,top+7,0,top+2,7,top+7,6,-2);
            line(V[2],0,top+4,0,-2,3);line(G[2],-6,top+9,6,top+9,2);
          }else for(const d of [1,-1]){
            at(x,y,d);
            for(let i=0;i<rank;i++)vane(i%2?G:B,5,2+i,12+3*i,top+i*4,4);
          }
        }else if(t==='ranger'){
          for(const d of [1,-1]){
            at(x,y,d);
            line(B[3],9,-5,18,-12,3);line(B[4],18,-12,19,tip,2);
            line(B[3],18,-12,26,-16,2);line(B[4],26,-16,25,tip+2);
            vane(J,13,-8,12,tip,4);vane(J,16,-7,28,-11,4);
          }
        }else if(t==='cultist'||t==='barbarian'){
          for(const d of [1,-1]){
            at(x,y,d);
            const p=t==='cultist'?V:B;
            poly(p[1],4,1,13,-8,22,-11,16,top,25,-9,19,0,8,4);
            poly(p[3],6,1,14,-7,22,-10,16,top,24,-9,17,-2);
            line(p[4],17,top+3,23,-9);line(G[2],11,-5,14,1,2);
            if(rank>=3)vane(p,6,2,13,top+3,4);
          }
        }else if(t==='mage'){
          poly(P[1],-12,-11,-27,tip+7,-7,tip,5,-12,9,-3);
          poly(P[3],-25,tip+7,-7,tip+1,2,-13,-10,-15);
          line(G[3],-27,tip+7,-26+wave,-5);gem(light,-26+wave,-5,2);
          vane(P,-8,1,23,-8,5);line(G[3],-21,6,21,-6);
        }else if(t==='thief'){
          for(let i=0;i<=min(3,rank);i++)vane(i%2?U:S,-6,4,-12-5*i,tip+i*4,4);
          poly(U[1],-8,9,3,7,8,9,4,15,-5,13);line(light,0,10,6,9);
        }else if(t==='alchemist'){
          poly(A[1],-10,-3,-13,top+3,5,top,4,-3);
          poly(K[2],-8,-5,-11,top+5,4,top+2,3,-4);
          line(G[3],-13,top+4,5,top+1,2);line(G[2],-9,-6,5,-7,2);
          ring(G[3],-6,-10,4);oval(J[3],-6,-10,3);box(light,-8,-12,3,2);
          if(rank>=3)vane(A,-8,-8,-18,tip,4);
        }
      }
      at(x,y);
      if(rank===3&&!champ){
        // A burnished temple guard, pinned differently on the three hat brims.
        const u=t==='mage'?-12:t==='alchemist'?-10:-7;
        vane(A,u,2,u-5,-13,4);vane(G,u,2,u-12,-6,3);
        gem(A[4],u,2,2);
      }
      // A crimson winged diadem for legends, an ivory sunburst for myths.
      // Champions wear swept silver fins. The prophecy has black forked
      // horns edged in gold even when its wearer is below level fifteen.
      if(legend||champ){
        const p=final?K:myth?B:legend?V:U;
        for(const d of [-1,1]){
          at(x,y,d);
          const off=t==='mage'?5:t==='alchemist'?3:0;
          if(final){
            const u=antler?12:tall?27:22,v=antler?-12:tall?-10:-16;
            poly(G[3],4,1,10,-10,u,v,u-2,top,u+7,v-1,16,-7,11,1);
            poly(K[1],6,0,11,-9,u+2,v,u-1,top+2,u+5,v-1,15,-8);
            line(shine,8,-3,u+1,v+2,2);vane(G,5,-1,antler?7:12,top,4);
          }else if(myth){
            if(tall){
              vane(G,5+off,0,16+off,top+2,4);
              vane(G,5+off,1,20+off,-7,3);
              gem(G[4],8+off,-2,2);
            }else if(plumeHat&&d===-1){
              plume(B,5,-3,-23,18,wave);
              vane(G,5,0,21,-12,4);
            }else{
              for(let i=0;i<3;i++)vane(i===1?B:G,3,-1,(antler?4:8)+i*(antler?5:8),top+3+i*5,4);
            }
          }else if(antler){
            vane(p,3,1,9,tip+3,4);vane(edge,4,0,15,tip+11,3);
          }else if(tall){
            vane(p,4+off,0,18+off,-9,4);
            line(edge[3],4+off,0,16+off,-5,2);
          }else if(plumeHat&&d===-1){
            plume(p,5,-1,-20,18,wave);line(edge[3],3,1,14,-9);
          }else{
            for(let i=0;i<2;i++)vane(i?p:edge,4,1,16+i*7,tip+6+i*7,5);
          }
          line(edge[3],1,1,8+off,-3,2);
        }
        at(x,y);
        if(tall){
          const u=t==='mage'?-10:t==='alchemist'?-6:0;
          line(edge[3],u-1,top+3,1,-1,2);
          gem(edge[3],u,top+5,4);gem(shine,u,top+5,2);
        }else vane(p,1,2,0,final||myth?top:wing?-13:-10,5);
        gem(edge[3],1,-2,4);gem(shine,1,-2,2);
        if(!slack&&legend)gleam(B[4],0,-3,wave===2?2:1);
        if(champ)plume(U,-5,0,28,12,wave);
      }
      at();
    }
    return {rank,back,head,outline,uniform};
  }

  // The cue clock is the only time source. Ease the intake, accelerate on
  // release, then return to the ordinary stance. Coordinates are relative
  // to the moving ribcage, except the bottle, which pivots at the lips.
  function ydHeroGesture(t,pose,beat,power){
    const signature=(t==='noble'||t==='cook'||t==='chronicler')&&
      (pose==='cast'||pose==='rally'||pose==='attack');
    if(!signature&&!['drink','tonic','eat','cast','rally','equip','help','archery','block','dodge','repair','disarm','fuse'].includes(pose))return;
    const round=Math.round;
    function ease(a,b){
      const u=Math.min(1,Math.max(0,(beat-a)/(b-a)));
      return u*u*(3-2*u);
    }
    const prep=ease(0,3)-ease(3,6), push=ease(3,6)-ease(7,11);
    const span=ease(0,4)-ease(7,11), jab=ease(4,6)-ease(6,9);
    const g={lean:0,drop:0,headX:0,headY:0,step:0,lift:0,angle:0,push};
    function wrists(fx,fy,nx,ny){
      g.far=[round(fx),round(fy)];g.near=[round(nx),round(ny)];
    }
    if(signature&&pose==='attack'){
      // Strike with the purse's weight, the rim of the pan or the quill's nib.
      // Keep the contact point at beat six, as for a sword.
      const bag=t==='noble',nib=t==='chronicler';
      g.lean=round(-4*prep+(bag?1:nib?5:2)*push);
      g.drop=round(4*prep+(bag?1:nib?2:5)*push);g.step=round(5*push);
      g.headY=round(-2*prep+jab);
      g.arc=bag?.34+.66*prep-1.42*push:nib?.45+.21*prep+2.28*push:.49-.67*prep+1.12*push;
      wrists((bag?20:18)-6*prep+(nib?12:5)*push,(bag?7:13)-10*prep+(nib?3:1)*push,
        -12+7*prep-3*push,14-6*prep+3*push);
    }else if(signature){
      g.signature=true;
      if(t==='noble'){
        // Draw the purse inwards, snap it open, raise the crest.
        g.lean=round(-4*prep+5*push);g.step=round(4*push);g.headY=round(-2*push);
        g.angle=-.43*prep-1.17*push;
        wrists(20-5*prep+4*push,7+5*prep-12*push,-13+6*push,16-14*push);
      }else if(t==='cook'){
        // A sharp flick, a high toss, then bend the knees to catch the egg.
        const catchEgg=ease(7,9)-ease(9,11);
        g.lean=round(4*prep-3*push);g.drop=round(4*prep+5*catchEgg);
        g.headY=round(-3*push+2*catchEgg);g.angle=.43*prep-.32*jab+.24*catchEgg;
        g.flip=Math.max(0,1-((beat-6)/3)**2);
        wrists(22+4*push,12+5*prep-4*push,-15+4*push,16-4*push);
      }else{
        // Bring the other hand around to support the spine. Go back to the
        // left margin for the second line of the entry.
        const page=ease(0,3)-ease(8,11),write=(beat+1)%3;
        g.page=page;g.headY=round(4*page);g.headX=round(3*page);
        g.lean=round(-4*page);g.drop=round(2*page);g.angle=page*(.04+write*.09);
        wrists(18+page*(write*3-2),13-page*(10+(write===1?1:0)-(beat>5?3:0)),-11+page*16,14+page*2);
      }
    }else if(pose==='drink'||pose==='tonic'||pose==='eat'){
      const sip=ease(1,5)-ease(7,11), tilt=ease(4,6)-ease(7,9);
      g.lean=round(4*prep-5*tilt);g.headX=round(-3*tilt);g.headY=round(3*prep-2*tilt);
      g.drop=round(3*prep);g.sip=sip;g.tilt=tilt;
      wrists(8+10*prep,16-19*sip,-6+11*span,16-10*span);
    }else if(pose==='rally'&&t==='bard'){
      const chord=Math.sin(beat*Math.PI*.72)*span;
      g.lean=round(4*prep-6*push+2*chord);g.drop=round(3*span+2*chord);
      g.step=round(4*span);g.headY=round(2*chord);g.angle=-.24*push;
      wrists(9+2*push,14-6*push,2+4*span+3*chord,16-5*push+5*chord);
    }else if(pose==='cast'||pose==='rally'){
      const holy=t==='priest'||t==='paladin', brew=t==='alchemist', dark=t==='cultist';
      g.lean=round((holy?3:-5)*prep+(holy?-3:brew?10:7)*push);
      g.drop=round(6*prep+(holy?-2:3)*push);
      g.step=round((holy?3:7)*push);g.headY=round(2*prep-2*push);
      g.angle=holy?.24*prep-.10*push:brew?0:-.45*prep+.72*push;
      if(holy)wrists(18-4*prep,12+4*prep-11*push,-6+9*prep-5*push,14-10*prep-25*push);
      else if(brew)wrists(12-11*prep+9*push,13-22*prep-10*push,-6+16*prep-9*push,15-11*prep-6*push);
      else if(dark)wrists(14+4*push,14-15*push,3-16*prep+7*push,12-19*prep-18*push);
      else wrists(16-4*prep+3*push,12-10*prep-7*push,-5+7*prep+22*push,14-7*prep-16*push);
    }else if(pose==='archery'){
      g.lean=round(-6*prep+4*push);g.drop=round(4*span);
      g.step=round(5*span);g.headX=round(3*span);
      wrists(15+5*span,12-13*span,9-8*span-8*jab,14-14*span);
    }else if(pose==='equip'||pose==='help'){
      const equip=pose==='equip';
      g.lean=round(5*prep+(equip?-4:7)*push);
      g.drop=round(4*prep+(equip?0:6)*push);g.headY=round(3*prep);
      g.step=round(5*span);
      if(equip)wrists(9-4*prep+6*push,15-12*push,-6+11*span,14-10*push);
      else wrists(8+12*push,15-11*push,-6+9*prep+18*push,14-5*push);
    }else if(pose==='dodge'){
      g.lean=round(8-6*prep-12*push);g.drop=round(-8+9*prep+1*push+5*jab);
      g.step=round(7*push);g.lift=round(9*jab);g.headX=round(-3*push);
      g.angle=.74*push;wrists(12+4*push,14-12*push,-8-9*push,13-16*push);
    }else if(pose==='block'){
      const medal=power==='amulet'||power==='charm';
      g.lean=round((medal?3:8)*push);g.step=round((medal?2:6)*span);
      g.headY=round(3*prep);g.drop=round(3*push);
      if(medal)wrists(12+4*span,13-9*push,1+8*push,11-14*push);
      else wrists(13-5*prep,13-5*span,-4+9*prep+17*push,15-7*span-6*jab);
    }else{
      const tap=Math.cos(beat*Math.PI*.6)*span;
      g.lean=round(3*tap);g.drop=round(2*tap);g.headX=round(2*span);
      wrists(12+3*tap,17+4*tap,3+6*span,17-4*tap);
    }
    return g;
  }
