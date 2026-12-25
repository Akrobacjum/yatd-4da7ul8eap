  // Paper dolls shared by the raid, the gallery and the field guide. A sprite is
  // 66 pixels from crown to sole, with headroom for hats, horns and weapons.
  // Keep the painter lazy: art for a shop icon may be requested during startup.
  function ydDolls() {
    if (ydDolls.api) return ydDolls.api;
    const W = 128, H = 98, SOLE = 66, TOP = H - SOLE;
    const colors = {
      iron: [0x232335,0x44495b,0x8392a5,0xc0cddb,0xffefd7],
      brass: [0x3e2732,0x795044,0xb0834f,0xebc77d,0xffefb8],
      bone: [0x392937,0x736060,0xb5a490,0xead8b9,0xffedcc],
      hide: [0x231824,0x462e32,0x764a38,0xa16a49,0xd39866],
      smoke: [0x131320,0x26263a,0x404058,0x706987,0xb4aac0],
      wine: [0x240f24,0x4f1c33,0x8e3044,0xba4b53,0xfa8768],
      pine: [0x142127,0x204140,0x336353,0x579474,0xa0c9a0],
      iris: [0x1d192c,0x39274f,0x604480,0x926aa9,0xd7b5ee],
      tide: [0x171c30,0x252f51,0x3d5683,0x668abe,0xb1d1ee],
      mist: [0x192039,0x344260,0x587b90,0x99cada,0xe1ffff],
      coal: [0x14101c,0x261d2a,0x433745,0x655263,0x9b8693],
      copper: [0x351b29,0x612c2a,0x9c4a34,0xd7834f,0xf5c18b],
      wheat: [0x381e27,0x79503e,0xb07755,0xdca466,0xffde9d],
      pale: [0x4f2e3b,0x914e4b,0xcd886a,0xf1b694,0xffdfb8],
      umber: [0x3a1c2a,0x643034,0x99533f,0xc78061,0xf6b38a],
      olive: [0x20232b,0x454738,0x76794a,0xa3a764,0xdde188],
      moss: [0x162330,0x314744,0x607a58,0x8ba36b,0xc3ca94],
      ash: [0x202237,0x3b4050,0x6a6d78,0x93968d,0xc9c9ad],
      rot: [0x262235,0x4c494d,0x76755e,0xb3ab7d,0xd8d5a5],
      rust: [0x260d20,0x591e30,0x963c41,0xc96350,0xff9967]
    };
    // Garment, trim, default implement. None of these rolls use the game RNG.
    const dress = {
      warrior:['tide','wine','sword'],paladin:['bone','tide','hammer'],
      thief:['pine','smoke','dagger'],mage:['iris','tide','staff'],
      ranger:['pine','hide','bow'],bard:['wine','pine','lute'],
      barbarian:['hide','wine','axe'],priest:['bone','wine','cross'],
      alchemist:['pine','wheat','vial'],cultist:['wine','iris','sickle'],
      noble:['wine','brass','purse'],cook:['bone','copper','pan'],chronicler:['tide','pine','quill'],
      goblin:['hide','wine','knife'],archer:['pine','coal','bow'],
      ogre:['hide','copper','club'],shaman:['wine','pine','totem'],
      warlord:['iron','wine','axe'],sapper:['copper','olive','bomb'],
      skeleton:['hide','pine','sword'],zombie:['olive','coal',''],
      lich:['iris','wine','sceptre'],siren:['mist','pine','harp'],
      demon:['wine','coal','trident'],imp:['rust','iris',''],
      shade:['smoke','iris','sickle'],ghost:['mist','bone',''],
      jailer:['iron','wine','key'],mourner:['coal','wine','kerchief'],slaggolem:['coal','rust','slag'],
      hoarder:['wine','brass','pick'],bridgetroll:['hide','copper','barrier'],mara:['iris','coal','sheep'],
      tracker:['hide','tide',''],bellkeeper:['tide','brass',''],
      spider:['smoke','wine',''],hound:['coal','wine',''],
      bats:['iris','coal',''],rats:['coal','hide','']
    };
    const altTrim = ['wine','tide','pine','iris','hide','copper','mist'];
    const cache = new Map(), tiny = new Map();
    const pix = new Uint32Array(W * H);
    const {round:R, cos, sin, abs, max, min, sqrt, PI} = Math;
    const {iron:S, brass:G, bone:B, hide:L, smoke:D, wine:V, coal:K} = colors;
    const ink = 0x120f1b, ember = 0xffac53, mint = 0x8bf7dd;
    let ox, oy, dir;
    function at(x=0,y=0,d=1) { ox = W/2 + R(x); oy = TOP + R(y); dir = d; }
    function run(c,x,end,y) {
      if (y<0 || y>=H || x>=W || end<0) return;
      const i=y*W;
      for(let j=i+max(0,x), l=i+min(W-1,end);j<=l;j++) pix[j]=c;
    }
    function box(c,x,y,w=1,h=1) {
      x=ox+dir*R(x); y=oy+R(y);
      if(dir<0) x-=w-1;
      for(let j=0;j<h;j++) run(c,x,x+w-1,y+j);
    }
    function oval(c,x,y,w,h=w) {
      x=ox+dir*R(x); y=oy+R(y); h=max(1,R(h));
      for(let i=-h;i<=h;i++){
        const d=R(w*sqrt(1-i*i/((h+.26)*(h+.26)))); run(c,x-d,x+d,y+i);
      }
    }
    function line(c,x,y,u,v,w=1) {
      x=R(x); y=R(y); u=R(u); v=R(v);
      const n=max(abs(u-x),abs(v-y),1), d=w>>1;
      for(let i=0;i<=n;i++) box(c,x+(u-x)*i/n-d,y+(v-y)*i/n-d,w,w);
    }
    // Scan conversion on a small integer grid keeps even the diagonal facets sharp.
    const edges = [];
    function poly(c,...p) {
      let a=H,b=-1;
      for(let i=0;i<p.length;i+=2){
        p[i]=ox+dir*R(p[i]); p[i+1]=oy+R(p[i+1]);
        a=min(a,p[i+1]); b=max(b,p[i+1]);
      }
      for(let y=max(0,a);y<min(H,b);y++) {
        edges.length=0;
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const l=p[i+1],r=p[j+1];
          if((l>y)!==(r>y)) edges.push(R(p[i]+(y+.5-l)*(p[j]-p[i])/(r-l)));
        }
        if(edges.length>2) edges.sort((a,b)=>a-b);
        for(let i=1;i<edges.length;i+=2) run(c,min(edges[i-1],edges[i]),max(edges[i-1],edges[i]),y);
      }
    }
    function gem(c,x,y,r) {
      poly(ink,x-r-1,y,x,y-r-1,x+r+1,y,x,y+r+2);
      poly(c,x-r,y,x,y-r,x+r,y,x,y+r+1); box(0xffffef,x-1,y-1);
    }
    function gleam(c,x,y,r=2) {
      box(c,x-r,y,r*2+1); box(c,x,y-r,1,2*r+1); box(0xfffce4,x,y);
    }
    function potion(x,y,c=0xdb4b59) {
      if(c===0xdb4b59){
        // Keep the health mark legible on a seven-pixel belt bottle.
        box(ink,x-2,y-6,5,5);box(0xb67545,x-1,y-6,3,2);
        box(0xb6c5dc,x-2,y-4,5,1);
        oval(ink,x,y,3);oval(c,x,y,2);
        box(0xfff1c7,x-1,y,3,1);box(0xfff1c7,x,y-1,1,3);
        box(0xcfe3fa,x-2,y-2);return;
      }
      oval(ink,x,y,3,3); box(B[2],x-1,y-5,3,3);
      oval(c,x,y,2,2); box(0xffeddb,x-1,y-1,1,2);
      box(L[3],x-1,y-6,3); box(0xffeddb,x+1,y+1);
    }
    function bomb(x,y) {
      oval(ink,x,y,4,4); oval(D[2],x,y-1,3,2); oval(D[1],x+1,y,2,3);
      line(G[2],x-1,y-4,x+2,y-7,2); box(B[4],x-2,y-2,2); gleam(ember,x+3,y-7,1);
    }
    // Link a pair of articulated joints with tapered, faceted material.
    function link(p,x,y,u,v,a,b,shade=0) {
      const t=Math.atan2(v-y,u-x),dx=sin(t),dy=-cos(t);
      poly(p[shade],x-dx*a,y-dy*a,x+dx*a,y+dy*a,u+dx*b,v+dy*b,u-dx*b,v-dy*b);
      poly(p[shade+1],x-dx*a*.6,y-dy*a*.6,x+dx*a,y+dy*a,u+dx*b,v+dy*b,u,v);
      line(p[shade+2],x+dx*(a-.6),y+dy*(a-.6),u+dx*(b-.6),v+dy*(b-.6));
    }
    function kitOf(inv,time) {
      const gear = {};
      if(!Array.isArray(inv)) return gear;
      for(const it of inv) {
        if(!it || !it.type) continue;
        if(it.type==='potion'||it.type==='bomb')gear[it.type+'Rank']=max(it.r||1,gear[it.type+'Rank']||0);
        if(it.charges===0||it.cdUntil>time)gear[it.type+'Dark']=true;
        gear[it.type]=it.type==='lantern' && it.outUntil>time ? -1 :
          it.type==='potion' || it.type==='bomb' ? min(2,1+(gear[it.type]||0)) :
          max(gear[it.type]||0,max(1,Math.floor(+it.r||1)));
      }
      return gear;
    }
    // The bell hangs from the wrist. Its lip and clapper trail the hand
    // through the upswing, then cross on opposite beats of the ringing pose.
    // Sample all species at the same twelve points on a cue. Coiling,
    // release and follow-through overlap so a paw, wrist or wing can lag
    // its body without keeping any per-actor state in the sprite cache.
    const crouchArc=[0,.42,.89,1,.62,.18,0,0,0,0,0,0];
    const springArc=[0,0,0,.08,.42,.86,1,.91,.63,.3,.08,0];
    const sweepArc=[0,0,0,0,.08,.32,.72,1,.87,.51,.19,0];
    function drawBellkeeper(v,pose,phase,q,blink,beat) {
      const cloak=[colors.tide,colors.pine,colors.iris,V][v],skin=colors.moss;
      const sleep=pose==='sleep',sit=pose==='sit'||sleep||pose==='eat';
      const panic=pose==='panic',run=pose==='run'||panic,walk=run||pose==='walk';
      const strike=pose==='attack'?q:0, toll=pose==='cast'||pose==='cheer', lift=toll?q:0;
      const swing=sin(phase),stride=walk?(run?11:7)*swing:0;
      const brace=toll?crouchArc[beat]:0, ringOut=toll?sweepArc[beat]:0;
      const y=R((sit?15:0)+(walk?abs(stride)*-.38:swing)-lift*6+brace*10+(pose==='hurt'?4:0));
      const x=R((walk?run?5:2:0)+strike*7-lift*4+brace*5+ringOut*7-(pose==='hurt'?6:0));
      const hx=x+(sleep?6:1),head=y+14+(sleep?7:pose==='work'?5:0);
      at();
      // Boots, flaring habit, satin lining, embroidered hem and stole.
      for(const s of [-1,1]){
        const u=s*8+(sit?8:stride*s),k=65-(walk?max(0,s*cos(phase))*(run?10:5):0);
        link(K,x+s*5,42+y,u,k-3,5,3);
        poly(L[1],u-4,k-8,u+3,k-8,u+4,k-4,u+9,k-5,u+6,k,u-4,k);
        line(L[3],u-4,k-7,u+3,k-7,2);box(G[3],u+1,k-7,2,2);
      }
      at(x,y);
      const hem=sit?48:53, tail=walk?R(-9+3*swing):R(2*swing);
      poly(cloak[0],-9,24,9,24,18,hem-1,5,hem+1,-4,hem-2,-20+tail,hem,-13,36);
      poly(cloak[2],-9,21,5,25,6,hem-4,-1,hem-7,-11,hem-3,-18+tail,hem-5,-11,36);
      poly(cloak[1],-6,32,1,39,-10,hem-1,-7,42,-14+tail,hem-4);
      line(cloak[3],-8,34,-16+tail,hem-6,2);
      line(G[2],-19+tail,hem-3,0,hem-5,2);line(G[3],0,hem-5,15,hem-3,2);
      poly(B[2],-4,25,5,24,10,hem-2,4,hem+2,-1,hem-2);
      line(B[4],0,27,3,hem-2,2);line(V[2],2,39,7,39,2);line(V[2],4,37,5,44,2);
      box(L[1],-11,34,22,4);box(G[3],-1,34,6,3);box(L[0],0,35,3);
      // A censer chain attached to the sleeve. He snacks with his free hand.
      const snack=pose==='eat', freeX=snack?6:-14-(walk?stride*.45:2)-9*lift,freeY=snack?22+swing*3:panic?9:35+2*swing-18*ringOut;
      link(cloak,-8,24,-15,29,6,5,1);link(cloak,-15,29,freeX,freeY,5,5,1);
      oval(skin[2],freeX,freeY,4,4);box(skin[4],freeX-2,freeY-2,3);
      if(!snack){
        for(let i=0;i<3;i++)ring(G[2],freeX-i*swing,freeY+4+i*3,2,2);
        gem(ember,freeX-3*swing,freeY+14,3);
      }
      poly(B[2],-14,22,-9,16,10,19,15,26,10,26,5,30,-5,28,-14,31,-12,27,-17,27);
      for(let i=-12;i<=10;i+=5)line(B[4],i,22,i-1,25+(i&1)*2,2);
      gem(G[3],2,28,4);gem(V[3],2,28,2);
      // Unmistakable crooked mitre with a tassel, horned ears and one tusk.
      at(hx,head);
      poly(cloak[0],-14,6,-13,-5,-9,-18,-13,-22,3,-17,10,-10,14,7,4,11,-7,11);
      poly(cloak[2],-12,1,-10,-8,-11,-20,1,-16,10,-6,3,-8,-6,-3,-9,6);
      poly(cloak[3],-9,-8,-10,-18,-4,-15,-6,-7);
      line(G[2],-10,-20,3,-7,2);line(G[3],-11,-4,2,-8,2);line(G[2],2,-8,11,-3,2);
      gem(G[4],2,-9,3);
      line(V[3],-11,-20,-16+swing*3,-12,2);oval(G[3],-16+swing*3,-11,2,3);
      poly(ink,-7,0,2,-6,10,-2,10,6,5,10,-6,8);
      for(const s of [-1,1]){
        poly(skin[2],s*8,0,s*21,-5,s*13,5,s*8,6);
        line(skin[4],s*9,0,s*19,-4);line(L[1],s*10,3,s*16,-1,2);
        ring(G[3],s*12,6,2,3);
      }
      for(const u of [-3,6])if(!sleep&&!blink){
        oval(ember,u,1,panic?3:2,panic?3:1);box(0xfffadc,u,0,2,2);
      }else line(G[1],u-1,2,u+2,2);
      poly(skin[2],1,1,7,4,3,6,0,5);box(skin[4],2,3,3);
      if(panic||pose==='talk'||toll)oval(V[2],3,7,3,1+abs(swing)*2);
      poly(B[3],-4,7,-4,4,-1,7);
      if(snack){oval(L[3],4,9+swing*3,5,3);line(B[3],1,7+swing*3,4,8+swing*3,2);}
      at();
      const bx=x+21+R(8*strike+lift*6+(walk?stride*.35:0)), by=y+28-R(lift*29+strike*7+(sit?3:0));
      link(cloak,x+9,y+26,bx,by,6,5,1);
      const tilt=(toll?sin(beat*1.35)*lift*10:walk?stride*.49:sin(phase)*1.5)+strike*8;
      const u=bx+tilt,k=by+20;
      line(G[1],bx,by-5,bx,by+9,4);line(G[3],bx,by-5,bx,by+7);
      oval(skin[2],bx,by,4,4);line(skin[4],bx-1,by-2,bx+2,by-2,2);
      poly(G[1],bx-6,by+8,bx-2,by+4,bx+5,by+6,u+8,k-4,u+11,k,u-11,k,u-8,k-4);
      poly(G[2],bx-6,by+8,bx-1,by+5,bx+2,by+7,u+4,k-2,u-9,k-2);
      poly(G[3],bx-5,by+8,bx-2,by+7,u-2,k-4,u-7,k-4);
      line(G[4],bx-4,by+8,u-5,k-6,2);
      line(G[3],u-10,k-2,u+10,k-2,2);line(G[4],u-10,k-3,u-3,k-3);
      oval(G[0],u,k,11,2);oval(G[2],u-tilt*.78,k+1,3,3);
      box(G[4],u-tilt*.78-1,k,2,2);
      if(lift>.3||strike>.7)for(const s of [-1,1]){
        line(G[4],u+s*14,k-5,u+s*19,k-8,2);line(ember,u+s*14,k-1,u+s*18,k);
        if(lift>.8)gleam(ember,u+s*17,k+5,2);
      }
      return {lean:x,chest:y+25,head,hx,bx:u,by:k};
    }
    // Membrane and finger bones share a moving wrist. The outer tips trail
    // the upstroke. Fold the wing at the shoulder for rest and recoil.
    function devilWing(x,y,d,bend,spread,small,p) {
      at(x,y,d);
      const u=R((small?19:22)+spread), v=R((small?-17:-21)+bend),
        tip=u+(small?10:13), z=v+(small?25:33)-R(bend*.55);
      poly(p[0],0,0,9,-7,u-4,v,u+1,v-2,tip-2,v+6,tip+3,z,
        tip-5,z-5,u+2,z-4,u-1,z+4,u-6,z-1,4,10,0,17);
      poly(p[1],1,2,u,v+2,tip-3,v+7,tip+1,z-3,tip-6,z-8,u,z-5,
        u-2,z+1,u-6,z-4,9,7,3,11);
      poly(p[2],u,v+2,u+5,v+6,tip,z-6,tip-7,z-11);
      poly(p[2],u-1,v+2,u-5,z-6,8,7);
      poly(p[3],u-1,v+4,u-6,z-10,11,0);
      line(p[0],u,v,u-2,z+2,2);
      line(p[2],u+1,v+2,u,z-4);
      line(p[0],u,v,8,-4,4);line(p[0],9,-4,0,0,4);
      line(p[3],u,v-1,8,-6,2);line(p[4],u,v-2,10,-8);
      line(p[2],u+1,v,tip-2,v+6,2);line(p[3],tip-2,v+5,tip+3,z);
      poly(B[2],u-2,v,u+1,v-6,u+2,v+1);line(B[4],u,v-1,u+1,v-5);
    }

    // An imp is a squat, airborne pickpocket. Its bent hocks, fingers, ears
    // and tail move independently. No human armour, trousers or boots.
    const impHide = [
      [0x270f23,0x65182e,0xb63235,0xf75b38,0xffb347],
      [0x2d0b26,0x76143c,0xb62454,0xf15457,0xffac60],
      [0x300e1f,0x76202a,0xc34029,0xf77a32,0xffca69],
      [0x280e27,0x65122f,0xad2442,0xf54c40,0xff9f47]
    ];
    function drawImp(v,pose,phase,q,blink,weak,beat){
      const sit=pose==='sit', cheer=pose==='cheer', panic=pose==='panic', talk=pose==='talk';
      const snatch=pose==='attack'||pose==='cast'||pose==='blink';
      const coil=snatch?crouchArc[beat]:0, dive=snatch?springArc[beat]:0, tuck=snatch?sweepArc[beat]:0;
      const p=impHide[v], sleep=pose==='sleep'||pose==='rest', hurt=pose==='hurt',
        grab=pose==='attack'||pose==='cast', dart=pose==='blink', walk=/^(walk|run|panic)$/.test(pose),
        eat=pose==='eat'||pose==='drink', aura=pose==='aura', w=sin(phase), b=cos(phase),
        lean=R(dive*(dart?19:13)-coil*9-tuck*3+(walk?4:hurt?-8*q:0)),
        chest=R(39+(sleep?8:sit?6:cheer?-8*q:panic?-7:weak?4:dart?-12*dive:walk?-4:0)+2*w+(hurt?5*q:0)-coil*8+4*dive-3*tuck),
        waist=chest+7,hx=lean+7,head=chest-17+(sleep||eat?4:0)+R(b);
      // A curling hook, with the barb pointing back toward the body.
      for(const d of [1,-1])devilWing(lean-4,chest-7,d,sleep||sit?5+b:5*b-10*coil+7*tuck, sleep||sit?-7:4*w+6*coil-8*dive,true,plum);
      at(lean-6,waist);
      const tx=R(-34+w*2), ty=R(-4+b*3);
      link(p,0,-1,-11,6,4,2,1);link(p,-11,6,-25,10,2,1.8,1);
      link(p,-25,10,tx-3,ty+7,1.8,1.5,1);
      line(p[2],tx-3,ty+7,tx,ty,3);line(p[4],tx-4,ty+5,tx-1,ty);
      poly(p[1],tx-2,ty+2,tx+4,ty-4,tx+10,ty+4,tx+3,ty+2,tx+1,ty+6);
      line(p[3],tx-1,ty,tx+4,ty-4,2);line(p[4],tx+4,ty-4,tx+9,ty+2);
      at(lean,chest);
      // High folded knees and long grasping toes.
      for(const d of [1,-1]){
        const u=d*10-5-7*dive+(sit?5:0),z=R(15+(walk?5*d*b:2*d*w)-(sleep||sit?8:0)-5*coil-6*dive);
        link(p,-6,6,u+5,5+d,5,4,d===1?0:1);
        link(p,u+5,5+d,u-2,z,3,2,1);
        line(p[2],u-2,z,u+3,z+2,4);
        for(let i=0;i<3;i++){
          const a=u+i*3;
          line(p[3],a,z+1,a+2,z+3-i,2);
          line(B[3],a+2,z+3-i,a+3,z+5-i);
        }
      }
      poly(p[1],-11,8,-12,-4,-7,-11,4,-8,8,0,0,7,-4,11);
      poly(p[2],-10,6,-10,-4,-4,-9,4,-5,2,2,-3,9);
      poly(p[3],-3,1,6,-4,1,5,-4,9,-7,7);
      for(let i=0;i<3;i++)line(p[4],-3-i,3+2*i,1-i,2+2*i);
      function claw(d){
        const far=d===1;
        const u=R(cheer||panic?d*19:far?eat?14:grab?17+14*dive-6*coil-5*tuck:aura?18+3*w:17+2*b:
          grab?-5+18*tuck-4*coil:sleep?-7:-5+2*w);
        const z=R(cheer?-4-11*q:panic?-8+d*6*w:far?eat?-3:grab?5-9*coil+4*dive-10*tuck:aura||talk?-3+3*w:4+2*w:sleep?7:8+2*b-7*tuck);
        const ex=far?10:-14,ey=cheer||panic?-4:far?6:2+R(w*2);
        link(p,d*5-2,-4,ex,ey,4,3,far?0:1);
        link(p,ex,ey,u,z,3,2,1);oval(p[2],u,z,3,3);
        for(let i=-1;i<=1;i++){
          const fx=u+2+3*i,fy=z+(far?1:3)-i;
          line(p[3],u+i,z,fx,fy,2);line(B[3],fx,fy,fx+1,fy+2);
          box(B[4],fx+1,fy+2);
        }
        if(far&&(eat||grab&&beat>=6)){gem(eat?0x90ee78:G[3],u+1,z-3,3);gleam(B[4],u+3,z-6,1);}
      }
      claw(1);claw(-1);
      at(hx,head);
      for(const d of [-1,1]){
        at(hx,head,d);
        const z=R((hurt?4:-1)+d*b);
        poly(p[1],5,4,18,z,13,8,7,11);
        poly(p[3],5,4,18,z,11,6,8,9);
        line(p[4],8,3,18,z);line(p[1],9,6,14,z+3);
        poly(K[0],3,3,9,-1,12,-10,13,-1,9,6);
        poly(B[2],5,2,10,-3,12,-9,11,0,9,3);
        line(B[4],6,1,11,-5);
      }
      at(hx,head);
      poly(p[1],-10,3,-7,-1,3,-2,10,2,11,11,4,17,-4,15,-9,11);
      poly(p[2],-9,3,-5,0,4,-1,9,4,10,11,4,15,-2,14,-7,10);
      poly(p[3],-6,2,3,-1,9,2,10,9,5,11,0,5);
      line(p[4],-4,1,3,-1);line(p[4],6,1,9,3);
      for(let i=0;i<3;i++)poly(p[3],-6+i*3,1,-9+i*4,-5-i%2*2,-2+i*3,0);
      for(const d of [-1,1]){
        at(hx+2,head,d);
        poly(ink,0,7,8,3,7,9,2,10);
        if(!blink&&!sleep){poly(0xffcf2e,1,7,7,5,6,9,2,9);box(0xffffb3,3,7,3);}
        line(p[4],1,5,6,3);
      }
      at(hx,head);
      poly(ink,-6,10,2,12,10,9,7,14,2,16,-3,14);
      for(const i of [-4,-1,3,6])poly(B[4],i,11,i+2,11,i+1,i===-4||i===6?15:13);
      box(p[4],2,10,3);box(p[3],0,15,4);
      if(dart||aura||grab){
        for(let i=0;i<4;i++){
          const x=(dart?-30:16)+i*4,y=R(-4+i*5+4*sin(phase+i));
          if(dart)line(p[2],x-12,y,x,y,2);
          gleam(i%2?ember:G[4],x,y,i%2?2:1);
        }
      }
      at();return {lean,chest,waist,head,hx,width:8};
    }

    // The Temptress hovers with her weight over one hip. The other leg
    // curls back, her near hand rests on her waist and the far hand beckons.
    const roseWing=[0x180f22,0x43142e,0x892043,0xc73a61,0xff8590];
    const roseSkin=[0x341324,0x872943,0xc8566a,0xff9595,0xffcfb3];
    function drawTemptress(v,pose,phase,q,blink,weak,beat){
      const sit=pose==='sit', cheer=pose==='cheer', panic=pose==='panic', talk=pose==='talk';
      const kiss=pose==='cast'||pose==='attack', draw=kiss?crouchArc[beat]:0,
        send=kiss?springArc[beat]:0, follow=kiss?sweepArc[beat]:0;
      const sleep=pose==='sleep'||pose==='rest', hurt=pose==='hurt',
        sway=sin(phase), wind=cos(phase), rush=/^(walk|run|panic)$/.test(pose),
        spell=pose==='cast'||pose==='attack', eat=pose==='eat'||pose==='drink',
        aura=pose==='aura', magic=0xff4c95, hair=v%2?[0x211c33,0x44385c,0x806998,0xc0adcc,0xffeee1]:colors.iris,
        p=roseSkin, lean=R(sway*2+(spell?7*send-5*draw:rush?4:hurt?-7*q:0)),
        chest=R(14+2*wind+2*draw-6*send+(sit?7:cheer?-5*q:panic?-3:sleep?6:hurt?4*q:weak?2:0)), head=chest-16+(sleep||eat?3:0)+R(2*draw-send),
        hx=lean+(sleep?4:2), waist=chest+14, hip=lean-5;
      for(const d of [1,-1])devilWing(lean+2*d,chest+1,d,sleep?7:5*sway+7*draw-8*send+6*follow, sleep?-7:4*wind-9*draw+7*follow,false,roseWing);
      // A heart-shaped barb on a long, sinuous tail.
      at(hip,waist);
      const tx=R(-24+3*wind),ty=R(8+3*sway);
      link(roseWing,-2,4,-15,21,2.4,1.3,1);
      link(roseWing,-15,21,tx,20,1.6,1,1);
      line(roseWing[2],tx,20,tx-3,ty+5,2);line(roseWing[3],tx-3,ty+5,tx,ty,2);
      poly(roseWing[2],tx-5,ty+3,tx+3,ty-6,tx+4,ty+3,tx,ty+1);
      line(roseWing[4],tx-4,ty+2,tx+3,ty-6);
      // Flowing locks behind the torso, with a bright outer edge.
      at(hx,head);
      const z=R(4*sway);
      poly(hair[0],6,8,7,26,-2,34,-13,29+z,-23,34+z,-18,18,-22,18,-10,2,-3,-5,5,-4);
      poly(hair[2],-5,0,-12,6,-21,17,-14,13,-21,32+z,-10,24,-12,31,-5,20,0,9);
      poly(hair[3],-8,2,-18,15,-11,11,-19,29+z,-9,18,-3,6);
      line(hair[4],-9,3,-17,13,2);line(hair[4],-13,15,-17,24+z);
      at(hip,waist);
      // High heels, thigh-high boots and a split train.
      poly(roseWing[1],-8,1,6,3,-8,17,-22,19+z,-13,10);
      poly(roseWing[3],-7,1,-1,6,-8,13,-21,18+z);
      line(G[3],-9,2,-21,18+z);
      for(const d of [-1,1]){
        const far=d===-1,kx=sit?12+4*d:far?-5:10,ky=sit?9:far?15:16,
          fx=sit?10+5*d:far?-14-R(4*wind+7*follow):7+R(2*sway),fy=sit?24:far?24-R(3*sway+7*send):30-R(2*wind)-(sleep?5:0);
        link(p,d*4,5,kx,ky,5,3,far?0:1);
        link(K,kx,ky,fx,fy,3,1.5,1);
        link(K,d*5,10,kx,ky+2,4,3,1);
        line(G[3],d*5-3,10,d*5+4,9,2);
        line(plum[3],kx+2,ky+2,fx+1,fy-1);
        poly(K[0],fx-2,fy-2,fx+2,fy-2,fx+6,fy+2,fx+5,fy+4,fx+1,fy+3,fx-1,fy,fx-2,fy+4);
        line(roseWing[3],fx+1,fy+3,fx+6,fy+3);box(G[3],fx-2,fy+2,1,2);
      }
      // A high hip, pinched waist, dark corset and gold boning.
      at(lean,chest);
      poly(p[1],-7,20,-13,16,-8,10,-10,0,-3,-2,-2,-7,4,-7,4,-2,10,1,6,12,4,18,0,22);
      poly(p[3],-10,15,-5,6,-8,0,-1,-1,0,-5,3,-5,4,-1,9,0,4,9,1,16,-6,19);
      poly(K[0],-10,18,-6,10,-8,3,-4,1,2,5,7,1,11,4,8,9,4,12,4,17,-3,22);
      for(const d of [-1,1]){
        const u=2+d*4;
        oval(roseWing[1],u,5,4.2,3);
        poly(roseWing[2],u-4,4,u,2,u+4,5,u+2,7,u-4,6);
        line(roseWing[4],u-3,3,u,2,2);
        line(G[2],u,8,-2+d*3,15);
      }
      line(G[3],-10,16,-3,19,2);line(G[3],-3,19,5,15,2);
      line(G[2],1,6,-2,18);
      for(let j=0;j<3;j++)line(roseWing[3],-2-j,9+2*j,2-j,10+2*j);
      gem(magic,2,7,2);gem(G[4],-3,18,1);
      line(K[0],-2,-3,4,-3,2);gem(ember,1,-2,1);
      // The wings stay behind both arms, even at full extension.
      link(p,-8,0,-15,8,2.8,2,1);link(K,-15,8,-10,14,2.3,1.5,1);
      line(G[3],-13,13,-10,10);line(p[3],-10,13,-7,16,2);
      // Touch her fingertips to her lips, then unfold the elbow and release.
      const u=sit?11:eat?10:R(21+(spell?8*send-13*draw:2*wind));
      const h=cheer?-16*q:panic?-8+5*sway:talk?3*wind:sit?17:eat?-4:R(1+(spell?-5*send-2*draw:sleep?10:2*sway));
      const elbow=13+6*send-2*draw, bend=9-6*send-(cheer||panic?11*q:0);
      link(p,8,0,elbow,bend,2.7,2,1);link(K,elbow,bend,u,h,2.3,1.6,1);
      line(G[3],u-2,h-2,u+2,h+1,2);line(p[3],u,h-2,u+6,h-3,2);
      line(p[4],u+3,h-2,u+5,h-5);line(p[3],u+5,h-5,u+4,h-6);
      if(eat)potion(u+2,h-4);
      if(!sleep&&!sit&&!panic&&!eat&&!hurt&&(!spell||beat>=4&&beat<11)){
        const x=u+5+(spell?min(18,(beat-4)*3):0),y=h-12-R((spell?follow*7:aura?4:0)+2*wind);
        poly(magic,x-4,y,x-2,y-2,x,y,x+2,y-2,x+4,y,x,y+5);
        box(0xffdfdf,x-2,y,2);if(spell||aura)gleam(0xffacce,x+6,y-3,2);
      }
      at(hx,head);
      poly(p[1],-8,4,-17,1,-11,10,1,12);
      line(p[3],-16,2,-7,5,2);ring(G[3],-10,9,2,3);
      poly(p[2],-6,1,2,-2,8,2,7,10,3,14,-3,10);
      poly(p[3],0,0,6,1,8,6,6,11,3,13,-1,9);
      if(!blink&&!sleep){
        line(ink,-4,5,1,7,3);line(ink,5,7,9,5,3);
        box(0xffee8e,-2,7,3);box(0xffee8e,5,7,2);
        box(ink,1,6);box(ink,7,6);
      }else{line(ink,-3,7,1,8);line(ink,5,8,8,7);}
      line(roseWing[1],1,10,5,10);box(0xc11243,2,11,2);
      poly(hair[3],-10,13,-9,0,-5,-5,3,-5,7,-2,9,5,5,2,3,0,-3,6,-5,14,-10,17);
      poly(hair[4],-9,6,-6,-2,1,-5,6,-2,2,-2,-5,3,-9,13);
      for(const d of [-1,1]){
        at(hx,head,d);
        poly(K[0],3,-3,10,-7,12,-14,17,-19,15,-12,15,-5,9,1,5,2);
        poly(plum[2],6,-3,12,-8,13,-14,16,-17,14,-11,13,-5,8,-1);
        line(roseWing[4],5,-3,11,-7);line(roseWing[3],11,-7,13,-14);
        line(G[3],7,-5,10,-1,2);line(G[3],12,-10,15,-9);
      }
      at(hx,head);gem(magic,2,-2,2);
      at();return {lean,chest,waist,head,hx,width:8};
    }

    function drawBeast(t,v,pose,phase,q,beat) {
      const sleep=pose==='sleep', hurt=pose==='hurt', attack=pose==='attack'||pose==='cast', food=pose==='eat';
      const gallop=pose==='run',run=gallop||pose==='walk'||pose==='panic',flap=sin(phase),wag=cos(phase);
      const sit=pose==='sit', cheer=pose==='cheer', talking=pose==='talk', sniff=pose==='work';
      const lift=cheer?R(8*max(0,flap)):0;
      const coil=attack?crouchArc[beat]:0, jump=attack?springArc[beat]:0, land=attack?sweepArc[beat]:0;
      const j=R(jump*(t==='tracker'?12:t==='spider'?9:15)-7*coil);
      const bash=hurt?-4:j, bob=sleep?0:gallop?R(-2-5*wag):R(flap*(run?2:1))-lift;
      const fold=sleep||sit;
      const tracker=t==='tracker', body=tracker?[L,colors.ash,colors.wheat,D][v]:[K,D,colors.hide,colors.smoke][v];
      const mark=tracker?[colors.tide,V,colors.pine,colors.iris][v]:[V,colors.pine,colors.iris,colors.copper][v];
      const eye=hurt?B[4]:[0xff7154,0xc4ed7e,0xf997d6,0xffb95c][v];
      at();
      if(t==='spider') {
        const sy=39+bob+(sleep?9:sit?6:sniff?4+R(3*wag):0)+R(7*coil-11*jump+8*land);
        for(const z of [-1,1]) {
          at(bash,sy,z);
          for(let i=0;i<4;i++){
            const step=sin(phase+PI*(i+z*.5)), spread=i<2?jump:land;
            const x=24+3*i+(fold?-6:0)+R(6*spread-7*coil), y=-(fold?14:27)+i*(fold?5:9)+R(3*step-6*spread);
            // The six rear feet brace as the front pair rear and strike.
            const toe=13+i*8+step*(run?4:1)+(i===0?26*jump:-z*bash);
            // Two front legs applaud, while the other six carry the body.
            const f=cheer&&i===0?-14-lift:65-sy-max(0,step)*(run?9:1)-(i===0?33*jump:0);
            link(body,6,0,x,y,4,2,1); link(body,x,y,toe,f,3,0,1);
            poly(B[2],x-2,y+2,x+4,y-8,x+2,y+2);
            if(i%2===0)gem(eye,x,y+5,1);
            oval(mark[2],x,y,2); box(B[3],x,y-2,2); line(mark[2],x-3,y+3,x,y+4,2);
          }
        }
        at(bash,sy);
        oval(body[0],-5,-9,16,16); oval(body[2],-7,-11,13,12); oval(body[3],-8,-15,11,7);
        // An ossuary spider wears a fragment of a smiling skull.
        for(const z of [-1,1]){
          poly(body[1],-6+z*9,-16,-6+z*16,-29,-6+z*15,-11);
          line(G[3],-6+z*9,-15,-6+z*16,-29);
        }
        poly(B[1],-18,-18,-9,-24,-1,-21,2,-14,-2,-11,-3,-5,-12,-6,-12,-11);
        poly(B[3],-17,-18,-9,-23,-2,-20,1,-14,-3,-12,-8,-11,-13,-13);
        for(const z of [-11,-4]){oval(ink,z,-15,3);box(eye,z-1,-16,2,2);box(B[4],z,-10,2,4);}
        gem(mark[3],-8,-20,2);
        if(pose==='cast'&&beat>=4&&beat<10){
          const reach=21+4*(beat-4), fan=6+9*land;
          for(let i=-1;i<=1;i++)line(B[3],10,5,reach,6+i*fan);
          for(let n=1;n<4;n++){
            const u=10+(reach-10)*n/4;
            for(const s of [-1,1])line(B[2],u-1,6,u+1,6+s*fan*n/4);
          }
        }
        oval(body[0],4,3,13,10); oval(body[2],6,1,10,7); oval(body[1],6,5,11,5);
        for(let i=0;i<3;i++) for(const s of [-1,1]){
          const x=6+s*(3+i*3), y=3-2*i;
          if(sleep) box(ink,x-1,y,2);
          else { oval(ink,x,y,3-i); oval(eye,x,y,max(1,2-i)); box(B[4],x,y-1); }
        }
        for(const s of [-1,1]) {
          at(bash+6,sy+8,s); const l=attack?8*q:food||talking?3*flap:cheer?lift:0;
          poly(B[2],2,0,9,-2,7+l,6,3+l,10); line(B[4],2,0,3+l,8);
        }
        return {bash,bodyY:sy};
      }
      if(t==='bats') {
        const h=42+bob*2+(fold?5:food?3*wag:attack?-12*coil+6*jump-8*land:0);
        const wing=fold?-11+R(wag):cheer?-19+flap*8:attack?-21-8*coil+18*jump-8*land:-22+flap*13;
        const tip=fold?6:wing+(attack?12*land-9*coil:flap*16);
        for(const s of [-1,1]) {
          at(bash,h,s); const a=wing, b=fold?11:36-12*coil+6*jump;
          if(fold){
            poly(mark[1],2,-2,16,a,18,3,13,15,7,12,4,16);
            poly(mark[2],6,1,16,a+1,13,11,8,7);
            line(body[3],3,-4,16,a,3);line(body[3],16,a,b,tip,2);
            line(mark[3],16,a,15,7);continue;
          }
          poly(mark[1],3,-3,16,a,b,tip,b-4,a+17,24,a+16,20,6,13,4,7,14);
          poly(mark[2],8,-4,16,a+2,b-2,tip+3,19,a+10,14,3);
          line(body[3],3,-4,16,a,3); line(body[3],16,a,b,tip,2);
          line(body[2],16,a,20,6,2); line(body[1],16,a,31,a+15);
          poly(B[3],14,a,17,a-8,17,a);
          line(mark[3],17,a+2,29,a+14);
          for(let j=0;j<3;j++)box(mark[3],20+j*4,a+4+5*j);
          if(!sleep)gem(eye,15,a,2);
        }
        at(bash,h);
        oval(body[1],0,5,8,11); oval(body[3],1,6,5,6);
        for(const s of [-1,1]){
          at(bash,h,s); poly(body[1],2,-10,11,-22,8,-3); poly(mark[2],5,-10,9,-17,8,-6);
          line(B[2],3,14,4,19,2);
        }
        at(bash,h); oval(body[2],0,-6,9,7);
        for(const x of [-2,5]) {
          if(sleep) box(ink,x-2,-6,4); else { oval(ink,x,-6,3,2); oval(eye,x,-6,2,1); }
          poly(B[4],x-1,-1,x+1,-1,x,attack?6:3);
        }
        poly(mark[2],-9,1,-1,6,9,2,7,10,0,15,-8,9);
        line(G[3],-7,1,1,6);line(G[3],1,6,7,2);gem(eye,1,8,2);
        if(!sleep){
          poly(ink,-3,-1,7,-1,3,attack||cheer?8:talking?5+3*wag:food?5:3);
          for(const j of [-2,5])poly(B[4],j-1,-1,j+1,-1,j,attack?6:3);
          if(food)potion(1,5+wag);
          if(attack)gleam(eye,12,1,2);
        }
        box(mark[3],1,-3,3,2);return {bash,bodyY:h,wing,tip,fold};
      }
      const rat=t==='rats', h=sleep?52:sit?48:rat?45:tracker?37:33;
      const wave=tracker&&pose==='idle'?22*max(0,flap):food||sniff?4*flap:attack?5*coil-7*jump+10*land:talking?3*wag:cheer?(rat?-4:-1):0;
      const cy=h+bob+R((rat?4:8)*coil-(rat?13:9)*jump+4*land);
      const hy=cy+(sleep?3:food||sniff?(rat?6:tracker?13:17)+wave:sit?rat?-10:-17:(rat?-5:-10)+wave);
      const hx=18+bash-(fold?4:0)+(rat&&food?R(wag*2):0)+(tracker?(sniff||food?6+R(2*wag):attack?7*q:pose==='idle'?R(6*max(0,flap)):0):0);
      at(bash,cy);
      const curl=flap*(sleep?1:cheer?10:6);
      if(tracker){
        const tail=sleep?3:pose==='panic'?10:run?-10+curl:-19+curl;
        poly(body[1],-14,-7,-24,-10,-32,tail-5,-43,tail+2,-36,tail+2,-39,tail+6,-27,tail+5,-20,2,-13,4);
        line(body[3],-16,-8,-23,-10,2);line(body[3],-23,-10,-33,tail-4,3);
        poly(B[3],-30,tail-5,-35,tail-6,-43,tail+2,-36,tail+2,-39,tail+6,-31,tail+3,-34,tail+1);
      }else if(rat) {
        line(0xae706c,-18,0,-26,13,3); line(0xae706c,-26,13,-37,12,2);
        line(0xe69885,-37,12,-39,4+curl,2); line(0xe69885,-39,4+curl,-34,1+curl);
      } else {
        poly(body[1],-15,-7,-24,-8,-36,-22+curl,-32,-5,-20,4);
        line(body[3],-17,-7,-23,-9,3); line(body[3],-23,-9,-35,-20+curl,2);
        poly(mark[2],-34,-18+curl,-27,-12+curl,-30,-8+curl);
      }
      function paws(side) {
        for(const s of [-1,1]){
          const x=12*s+side*3, k=flap*s*side;
          // A hunting hound gathers both hind feet, then extends off the
          // ground. The forelegs take the weight just ahead of the rear pair.
          const lift=attack?(s>0?jump*15:land*9):gallop?max(0,cos(phase-.85*s+.24*side))*13:
            cheer&&s===1?10+5*wag:sit&&rat&&s===1?10:max(0,s*side*wag)*(run?7:0);
          const y=65-cy-lift,foot=x+(gallop?13*s*cos(phase-.35*side):run?8*k:side*2)+s*3+
            (attack?7*coil+(s>0?9*jump-4*land:-bash-4*land):0);
          if(tracker){
            const shade=side<0?0:1,hind=s<0;
            const knee=x+(hind?6:-4)+(run?k*4:0),ankle=foot+(hind?-4:1);
            const joint=max(4,y*.63),paw=foot+(fold&&hind?6:2);
            link(body,x,0,knee,joint*.58,hind?7:5,4,shade);
            link(body,knee,joint*.58,ankle,joint,4,3,shade);
            link(body,ankle,joint,paw,y-3,3,2,shade);
            oval(B[shade+1],paw+1,y-2,4,2);box(B[shade+2],paw+3,y-2,2);
            continue;
          }
          link(body,x,0,x-s*4,7,5,4,side<0?0:1);
          link(body,x-s*4,7,foot,y-3,3,2,side<0?0:1);
          oval(rat?0xc8897d:body[2],foot+1,y-2,4,2); box(B[3],foot+4,y-1,2);
        }
      }
      paws(-1);
      oval(body[1],-4,0,18,rat?10:12); oval(body[2],-6,-3,15,rat?8:9);
      line(body[3],-13,-10,3,-11,2); paws(1);
      if(tracker) {
        link(body,12,0,hx-bash,hy-cy,9,7,1);
        poly(B[2],4,-10,13,-13,23,-4,22,8,17,5,12,16,10,9,4,11,7,1);
        poly(B[3],8,-9,11,-12,19,-7,17,5,14,1,12,9,8,2);
        line(mark[1],5,-13,16,5,6);line(mark[3],4,-13,15,5,2);
        ring(G[3],16,6,3);gem(mint,16,10,2);
      }else if(!rat) {
        poly(body[2],2,5,4,-8,0,-17,6,-14,8,-22,16,-14,22,3,16,16,9,8,6,14);
        line(mark[2],7,-13,16,3,5); line(G[2],6,-9,11,1,2); gem(G[3],13,3,2);
        for(let i=0;i<3;i++) poly(B[2],5+i*3,-12+i*4,i*3,-14+i*4,5+i*3,-9+i*4);
      }
      if(tracker){
        // Padded scent harness, two brass rings and a loose ribbon.
        line(L[0],-12,-11,-8,8,5);line(L[3],-13,-11,-9,7,2);
        line(L[1],-10,0,6,-8,4);line(B[2],-10,-2,5,-9);
        ring(G[3],-9,0,3);ring(G[2],2,-6,2);
        poly(mark[1],9,-11,0,-12,-12,-18+curl,-4,-16+curl,-19,-22+curl,3,-19);
        line(mark[3],-18,-22+curl,3,-18,2);line(mark[3],3,-18,8,-10,2);
      }else if(rat){
        // Tattered livery, a tiny key and the bossiest rat's tarnished crown.
        poly(mark[1],-19,-7,-13,-13,1,-12,6,-5,0,3,-4,-2,-11,5,-12,1,-18,3);
        poly(mark[2],-18,-8,-12,-13,2,-12,-2,-6,-13,-3);
        line(G[2],-19,-7,-8,-3,2);line(G[2],-8,-3,3,-8,2);gem(eye,-8,-3,2);
        ring(G[3],-14,4,2);line(G[3],-14,6,-7,11,2);box(G[3],-8,8,2,3);
      }else{
        // Jagged back plates, furnace cracks and a snapped chain.
        for(let i=0;i<5;i++){
          const u=-14+i*6;
          poly(steel[0],u,-6,u-8,-19-i,u+6,-9,u+1,-3);
          poly(steel[2],u,-10,u-6,-18-i,u+2,-12);
          line(ember,u,-8,u+3,-5);
        }
        for(let j=0;j<4;j++)ring(G[2],14-j*4,7+2*j+flap,3,2);
        line(garnet[3],-12,-1,2,6,2);line(ember,-4,2,0,0);
      }
      at(hx,hy);
      if(tracker) {
        // Long, loose ears lag behind the leap. The muzzle follows the
        // ground when tracking and the lower jaw opens on contact.
        const jaw=attack?10*max(0,jump-.6*land)+4*coil:food||talking?3+2*wag:gallop?4:0;
        const ear=run?-8:attack?-7*q:sleep?4:-2, tip=run?-6*wag:flap*2;
        oval(body[1],-1,-1,11,10);oval(body[2],0,-3,10,8);
        poly(body[3],-6,-8,0,-11,7,-8,10,-1,17,2,11,5,1,1);
        poly(body[0],-4,-8,-11,-8,-15+ear,tip+4,-13+ear,tip+11,-7+ear,tip+10,-2,0);
        poly(body[1],-5,-8,-11,-6,-13+ear,tip+4,-11+ear,tip+8,-7+ear,tip+5,-5,-2);
        line(body[3],-5,-8,-11,-6,2);line(body[2],-11,-6,-12+ear,tip+3,2);
        ring(G[3],-10+ear,tip+10,2);
        poly(B[2],0,3,15,4+jaw,13,9+jaw,4,9,-1,6);
        line(ink,3,4,15,6+jaw,2);
        if(gallop||talking||pose==='panic')line(V[3],10,6,8,11+flap,3);
        poly(B[3],1,-8,5,-8,7,-3,16,0,18,5,11,6,4,4,1,6,-3,3,2,1);
        poly(B[4],4,-4,6,-4,8,-1,15,0,14,2,6,2);
        oval(ink,16,1,4,3);box(S[3],15,-1,3);
        if(attack){poly(B[4],7,5,10,5,8,10);poly(B[4],12,5,15,5,14,9);}
        if(sleep)line(ink,1,-3,6,-3,2);
        else{oval(ink,3,-4,3,2);box(mint,3,-5,3,3);box(0xffffff,4,-5);line(body[0],0,-8,6,-6,2);}
        if(sniff||pose==='idle'&&flap>.5) {
          line(0x9dc6cb,21,0,24,-3+wag*2);line(0x6da29f,22,3,27,2+wag*3);
        }
        return {bash,bodyY:cy,hx,hy};
      }
      if(rat){oval(body[2],-5,-9,5,6); oval(0xce897f,-5,-9,3,4);}
      else {poly(body[2],-5,-5,-9,-18,0,-12,6,-15,8,-5);poly(mark[1],-4,-6,-7,-14,0,-10);}
      oval(body[2],0,0,10,9);
      poly(body[3],-8,-5,-2,-9,8,-7,14,3,4,8,-3,7);
      const bite=attack?(rat?7:12)*max(0,jump-.5*land)+4*coil:food||talking?2+flap*2:cheer?5:0;
      poly(body[2],0,2,13,5+bite,7,9+bite,0,7);line(ink,4,5,13,5+bite,2);
      box(rat?0xf9a39c:ink,11,0,4,4);
      poly(B[4],6,4,9,4,7,9);
      if(rat) { line(B[2],8,3,17,5); line(B[2],8,3,17,2); }
      if(rat){
        poly(G[1],-6,-10,-8,-18,-3,-14,0,-21,3,-14,7,-17,4,-9);
        line(G[3],-6,-10,4,-10,2);gem(eye,0,-12,2);ring(G[3],-8,-7,2,3);
      }else{
        poly(B[1],-9,-5,-4,-10,6,-9,12,-2,10,1,3,-4,-5,-3);
        poly(B[3],-9,-6,-4,-10,6,-8,8,-4,1,-7);
        line(ember,-10,-5,-1,-3);line(B[3],-8,-10,-15,-19,3);
        poly(garnet[2],-13,-15,-18,-23+flap*3,-11,-19,-6,-9);
        poly(B[4],9,4,12,4,10,10);
        if(attack){gleam(ember,14,8,2);box(ember,17,5);}
      }
      if(sleep) line(ink,0,-2,5,-2,2);
      else { oval(ink,3,-3,3,3); box(eye,2,-4,4,3); box(0xfffcee,3,-4);line(body[1],-1,-8,6,-5,2); }
      return {bash,bodyY:cy};
    }
    // Bespoke implements are anchored in the palm. Rotating each blade around its
    // tang gives a readable wind-up, contact and recovery even on very small tiles.
    function tool(kind,x,y,angle,q,upgrade,magic,phase,shoot,hero,released=false,move=null) {
      at(x,y);
      const c=cos(angle),s=sin(angle);
      const rod=(col,a,b,d,e,w=1)=>line(col,c*a-s*b,s*a+c*b,c*d-s*e,s*d+c*e,w);
      const shape=(col,...p)=>{
        for(let i=0;i<p.length;i+=2){const u=p[i],v=p[i+1];p[i]=c*u-s*v;p[i+1]=s*u+c*v;}
        poly(col,...p);
      };
      const rare=rankLight(upgrade);
      const haft=upgrade?G:S;
      if(!kind)return;
      if(YD_NEW_TOOL[kind]){const g=R(max(0,min(11,(angle-.35)*13)));YD_NEW_TOOL[kind]({rod:(col,a,b,d,e,w)=>rod(col,a,b+g,d,e+g,w),shape:(col,...p)=>shape(col,...p.map((n,i)=>i%2?n+g:n)),at:(a,b)=>[R(c*a-s*(b+g)),R(s*a+c*(b+g))],poly,line,oval,ring,gem,gleam,box,colors,ink,ember,mint,garnet,steel,phase,wave:R(sin(phase)*2)});return;}
      if(hero){
        const edge=upgrade?rare:magic, rank=upgrade?1:0;
        const tip=(a,b,r=2)=>gem(edge,c*a-s*b,s*a+c*b,r);
        const spark=(a,b)=>{if(sin(phase)>.4)gleam(edge,c*a-s*b,s*a+c*b,1);};
        if(hero==='noble'){
          // Loose coins under the cinched neck of a velvet purse.
          rod(G[3],0,0,3,8,2);rod(G[4],0,0,8,7);
          shape(garnet[0],0,4,9,3,7,9,14,16,12,22,0,23,-3,19,2,9);
          shape(garnet[2],2,5,8,4,5,10,12,16,10,21,0,20,-1,16,4,9);
          rod(G[2],1,9,8,8,3);rod(G[4],1,8,8,7);
          rod(garnet[4],6,11,10,15,2);tip(5,16,3);tip(7,4,1);
          rod(G[3],-2,-2,4,-4,3);rod(G[4],-2,-3,3,-5);
          return;
        }
        if(hero==='cook'){
          // Cast iron, a copper lip and a sunny-side-up egg.
          rod(K[0],0,4,0,-13,5);rod(colors.copper[3],0,4,0,-12,2);
          const u=19*s,v=-19*c;
          oval(ink,u,v,12,12);oval(colors.copper[2],u,v,11,11);
          oval(S[3],u,v-1,10,10);oval(K[1],u,v,9,9);ring(S[1],u,v,8);
          const flip=move?.flip||0,ex=u+R(8*flip),ey=v-R(18*flip),h=R(3*flip);
          oval(B[3],ex-1,ey+1,6,4-h);oval(B[4],ex+1,ey,4,6-h);
          oval(colors.copper[3],ex,ey,3,3);oval(G[3],ex,ey-1,3,2);box(G[4],ex-1,ey-2,2);
          if(flip>.33){box(B[4],ex-4,ey+7,1,3);box(G[4],ex+3,ey+9,1,3);}
          rod(haft[3],-2,-5,2,-5,2);return;
        }
        if(hero==='chronicler'){
          // A kingfisher plume, its sharpened nib still wet with ink.
          shape(opal[0],0,-6,-5,-16,-3,-28,3,-35,7,-24,5,-17,1,-17,5,-15);
          shape(opal[3],0,-9,-4,-15,-2,-26,3,-33,1,-20,-2,-19,0,-18);
          shape(opal[2],0,-8,3,-31,6,-24,4,-18,1,-17,4,-15);
          rod(B[4],0,-3,2,-26);rod(haft[3],0,-6,0,4,2);
          rod(B[4],-1,3,0,8);rod(ink,0,8,1,10,2);
          tip(0,-5,1);return;
        }
        // The revenant's split flame blade has two different cutting edges.
        if(hero==='warrior'){
          const n=33+rank*3;
          rod(L[1],0,-6,0,9,4);rod(G[3],1,-5,1,7);tip(0,8,2);
          shape(steel[0],-5,-7,-5,-19,-3,-16,-4,-27,1,-n,5,-24,3,-22,5,-17,4,-6);
          shape(steel[2],-4,-6,-3,-15,-1,-13,-2,-26,1,-n,1,-16,3,-12,1,-6);
          shape(S[3],1,-n,4,-24,2,-22,4,-18,3,-8,2,-9);
          rod(S[4],2,-28,3,-24);rod(S[4],4,-18,3,-9);
          rod(edge,-1,-10,1,-15);rod(edge,1,-15,0,-18);rod(edge,0,-18,1,-25);
          shape(G[2],-8,-10,-3,-7,4,-7,8,-11,6,-5,0,-3,-6,-5);
          rod(G[4],-6,-7,-1,-5);tip(0,-6,2);spark(2,-28);
          return;
        }
        if(hero==='thief'){
          // Narrow stiletto with a bright fuller and swept brass quillons.
          shape(steel[0],-3,-4,-3,-10,0,-22,4,-10,3,-4);
          shape(opal[3],-2,-5,-2,-10,0,-21,2,-10,2,-5);
          shape(steel[4],0,-6,0,-21,3,-10,2,-6);
          rod(edge,-1,-9,0,-20);
          rod(G[3],-4,-3,4,-4,2);rod(G[4],4,-4,5,-7);tip(0,-4,1);
          rod(L[3],0,1,0,5,2);tip(0,5,1);return;
        }
        if(hero==='priest'||hero==='mage'){
          const saint=hero==='priest';
          rod(ink,0,saint?34:29,0,-25,4);rod(saint?G[2]:steel[2],0,saint?34:29,0,-25,2);
          rod(saint?G[4]:G[2],1,-19,1,20);
          for(const d of [5,-6,-14,22])rod(G[3],-2,d,2,d,2);
          if(saint){
            const u=25*s,v=-25*c;
            ring(G[2],u,v,7);ring(G[3],u,v,6);
            rod(G[1],-9,-25,9,-25,4);rod(G[2],0,-35,0,-17,4);
            rod(G[4],-8,-25,8,-25,2);rod(G[4],0,-35,0,-16,2);
            for(const z of [-1,1]){
              shape(G[3],z*6,-25,z*10,-29,z*10,-21);
              rod(G[2],z*8,-23,z*8,-14);tip(z*8,-13,1);
            }
            tip(0,-25,3);spark(0,-34);
          }else{
            // Crescent orrery. The star orbits independently of the staff.
            const u=26*s,v=-26*c;
            ring(steel[3],u,v,8,8,3);ring(G[2],u,v,6,6,4);
            rod(steel[4],-6,-21,-8,-27,2);
            shape(G[3],-4,-31,5,-36,1,-32);
            shape(steel[3],-6,-20,1,-16,6,-20,0,-13);
            tip(1,-26,3);
            gleam(edge,u+8*cos(phase),v+7*sin(phase),2);
            gleam(G[4],u-6*cos(phase),v-8*sin(phase),1);
          }
          return;
        }
        if(hero==='barbarian'){
          // A fractured axe head, runes cut into black iron.
          rod(K[1],0,11,0,-24,5);rod(L[3],1,10,1,-25,2);
          for(const j of [7,10,-4,-7,-10])rod(B[2],-2,j,2,j,2);
          shape(steel[0],-9,-18,-5,-25,2,-24,10,-30,18,-22,19,-14,13,-4,13,-10,7,-8,6,-14,-2,-16);
          shape(steel[2],-7,-19,-4,-23,3,-21,10,-27,16,-21,16,-14,11,-11,9,-16,-1,-18);
          shape(S[3],9,-29,17,-23,19,-15,13,-5,15,-16,14,-22);
          rod(S[4],16,-22,18,-16);rod(S[4],18,-15,15,-10);
          rod(edge,6,-20,10,-23,2);rod(edge,10,-23,11,-15);
          rod(edge,7,-19,12,-18);
          tip(0,-21);spark(16,-21);return;
        }
        if(hero==='paladin'){
          rod(G[1],0,13,0,-23,5);rod(G[3],1,12,1,-24,2);
          shape(steel[0],-10,-24,10,-24,12,-10,3,-12,0,-9,-3,-13,-10,-11);
          shape(G[2],-9,-23,-2,-22,0,-29,4,-23,10,-25,11,-11,2,-14,-9,-12);
          shape(amber[1],-7,-21,7,-21,7,-14,0,-15,-7,-14);
          for(const j of [-9,-6,6,9])rod(G[4],j,-22,j,-13,j%2?2:1);
          rod(G[3],0,-25,0,-11,3);rod(G[3],-5,-18,5,-18,3);
          tip(0,-18,3);tip(0,11);spark(9,-24);
          return;
        }
        if(hero==='ranger'){
          const pull=released?8:shoot?5+11*q:10;
          for(const z of [-1,1]){
            rod(B[2],-9,24*z,-pull,0);rod(L[1],0,0,4,z*13,4);
            shape(jade[2],0,3*z,8,z*10,3,z*14,-7,z*22,-4,z*15,1,z*11);
            rod(G[3],1,4*z,5,z*12,2);rod(B[3],5,z*12,-6,z*22,2);
            rod(B[4],-6,z*22,-10,z*25,2);
            shape(B[3],2,z*7,9,z*15,4,z*13);
            tip(3,z*10,2);
          }
          rod(G[2],0,-3,0,3,3);
          if(shoot&&!released){
            rod(B[3],-pull,0,17,0,2);shape(edge,14,-3,20,0,14,3);
            rod(V[3],-pull-2,-2,-pull+1,0,2);
          }
          return;
        }
        if(hero==='cultist'){
          rod(K[0],0,10,0,-19,4);rod(G[2],0,10,0,-19,2);
          shape(garnet[1],-4,-10,-3,-20,3,-26,12,-29,19,-25,22,-18,15,-22,7,-20,4,-15,2,-10);
          shape(steel[2],-2,-16,4,-24,12,-27,18,-24,21,-19,13,-24,6,-22);
          rod(edge,1,-17,5,-22);rod(edge,5,-22,14,-23);rod(edge,14,-23,21,-19);
          tip(0,-15);tip(0,9,1);
          rod(G[2],-3,-13,-5,0);rod(garnet[3],-5,0,-8,6,2);return;
        }
        if(hero==='bard'){
          // Cutaway pearwood body and a gilded headstock, carried neck-up.
          rod(L[0],0,3,8,-19,5);rod(L[3],0,3,8,-19,3);
          shape(G[2],-12,7,-11,1,-6,-3,0,-3,4,-7,6,-1,4,8,-1,13,-8,12);
          shape(garnet[2],-11,6,-9,1,-3,-2,2,-1,4,5,0,11,-7,10);
          oval(ink,-3,4,4,3);
          for(let i=0;i<2;i++)rod(i?edge:G[3],-6+i*2,8,7+i*2,-17);
          rod(B[3],-8,6,-3,9,2);rod(G[3],6,-19,12,-22,3);tip(10,-22,2);
          for(let i=0;i<3;i++)rod(G[3],5+i,-13-i*2,9+i,-12-i*2,2);
          return;
        }
        if(hero==='alchemist'){
          const b=R(sin(phase)*2);
          oval(ink,4,-5,7,7);oval(jade[3],4,-5,6,6);oval(jade[1],4,-6,5,5);
          poly(jade[3],-1,-5,8,-7,9,-4,6,0,2,0);
          line(edge,0,-5,8,-7,2);box(B[4],1,-9,1,3);
          box(S[3],2,-14,4,4);box(G[2],1,-16,6,2);box(G[3],1,-16,6);
          box(edge,6,-3,2,2);box(edge,3,-9);gleam(edge,4+b,-19,1);
          box(jade[4],2-b,-23,2,2);return;
        }
      }

      if(kind==='bomb'){bomb(3,-4);return;}
      if(kind==='vial'){potion(2,-4,mint);return;}
      if(kind==='lute'){
        rod(L[1],0,6,-13,-18,4); rod(G[2],0,6,-13,-18,2);
        oval(L[1],-1,4,8,7); oval(G[2],-1,3,7,6); oval(G[3],-2,2,6,5); oval(L[0],-2,2,3);
        rod(B[3],0,6,-12,-17); rod(L[2],-11,-16,-15,-16,3); return;
      }
      if(kind==='harp') {
        poly(G[1],-6,-10,8,-14,8,-9,4,6,-4,9,-7,4,1,3,6,-10);
        line(G[3],-6,-10,7,-14,2);line(G[3],-6,-10,-3,6,2);
        for(let i=0;i<4;i++)line(B[3],i*2-3,-10-i,i*2-2,5-i);
        return;
      }
      if(kind==='bow'){
        const pull=shoot?6+10*q:5;
        rod(B[2],-5,-17,-pull,0);rod(B[2],-5,17,-pull,0);
        for(const z of [-1,1]){
          rod(L[1],0,0,1,z*7,4);rod(L[2],1,z*7,-5,z*17,3);
          rod(rare,1,z*7,-5,z*17);rod(G[3],-3,z*14,-6,z*17,2);
        }
        rod(G[2],0,-3,0,3,3);
        if(shoot){
          rod(B[3],-pull,0,11,0,2);shape(S[4],9,-3,15,0,9,3);
          rod(V[3],-pull-2,-2,-pull+1,0,2);
        }
        return;
      }
      if(kind==='bar'){
        rod(S[2],1,6,2,-13,3);rod(S[3],2,-13,-3,-14,3);rod(S[4],-3,-14,-4,-11,2);return;
      }
      if(/^(sword|knife|dagger|sickle)$/.test(kind)){
        const len=(kind==='sword'?25:kind==='sickle'?16:14)+(upgrade?3:0);
        rod(G[2],0,6,0,-6,3);rod(G[4],-1,5,1,5,2);
        if(kind==='sickle'){
          shape(S[1],0,-4,-2,-14,0,-19,8,-22,14,-16,7,-17,3,-14,2,-4);
          shape(rare,0,-4,0,-15,6,-19,14,-16,7,-17,3,-13);
        } else {
          shape(S[1],-3,-5,-2,-len+6,0,-len,3,-len+6,3,-5);
          shape(S[3],0,-len,3,-len+6,2,-5,0,-5);
          rod(rare,2,-7,2,-len+5);rod(S[2],-2,-6,-2,-len+6);
          if(upgrade) rod(rare,0,-8,0,-13,2);
        }
        rod(haft[2],-5,-5,5,-5,3);rod(haft[4],-4,-6,5,-6);
        if(upgrade)gem(rare,s*5,-c*5,2);
        return;
      }
      const staff=/^(staff|totem|cross|sceptre|trident)$/.test(kind);
      const len=staff?26:kind==='club'?22:17;
      rod(L[1],0,staff?22:8,0,-len,4); rod(upgrade?G[3]:L[3],1,staff?22:8,1,-len,2);
      for(const d of [5,-6,-len+4])rod(G[3],-1,d,1,d,2);
      if(kind==='axe'){
        shape(S[1],-6,-18,1,-19,10,-23,14,-16,12,-8,2,-14,-6,-14);
        shape(S[3],1,-18,9,-21,10,-15,8,-12,1,-15);
        shape(rare,9,-22,12,-21,14,-16,12,-8,9,-12,11,-16);
        rod(G[3],-4,-17,2,-17,2);rod(G[2],0,-12,0,-20,2);
      } else if(kind==='hammer'){
        rod(G[1],-7,-16,7,-16,9);rod(G[3],-7,-19,7,-19,2);rod(G[2],-6,-15,6,-15,4);
        for(const i of [-7,6])rod(rare,i,-19,i,-13,3); gem(rare,s*16,-c*16,2);
      } else if(kind==='club'){
        shape(L[1],-2,-7,-7,-23,0,-26,6,-23,3,-7);
        shape(L[2],-2,-8,-4,-23,0,-24,5,-22,2,-9);
        rod(S[2],-6,-21,6,-21,3);rod(S[2],-4,-13,3,-13,3);
        for(let i=-1;i<=1;i++)rod(B[3],i*4,-21,i*7,-25,2);
      } else if(kind==='trident'){
        for(let i=-1;i<=1;i++){
          rod(G[2],0,-20,i*5,-23,3);rod(G[3],i*5,-23,i*6,-30,2);
          shape(ember,i*6-2,-29,i*6,-34+abs(i)*2,i*6+2,-29);
        }
      } else if(kind==='cross'){
        rod(G[3],-6,-25,6,-25,4);rod(G[3],0,-31,0,-18,4);rod(G[4],-6,-26,6,-26);
        gem(magic,s*25,-c*25,2);
      } else if(kind==='totem'){
        const u=s*27,v=-c*27;
        line(B[2],u-6,v-3,u+5,v+5,3);line(B[2],u+6,v-3,u-5,v+5,3);
        oval(B[3],u,v-1,5,4);box(B[2],u-2,v+2,5,4);
        for(const j of [-3,1])box(ink,u+j,v-1,3,2);
      } else {
        const u=s*27,v=-c*27;
        for(const i of [-1,1]) {
          rod(G[2],0,-21,i*5,-26,2);rod(G[3],i*5,-26,i*4,-31,2);
        }
        gem(magic,u,v-1,3);gleam(magic,u+4,v-5,1+R(sin(phase)));
      }
    }
    // Each order carries its own silhouette and one bright, recognisable colour.
    // These are costume layers on the existing joint rig, including when kneeling,
    // wielding equipment or carrying the Heart. No random rolls in the renderer.
    const steel=[0x141321,0x293041,0x4c5970,0x8996a9,0xc0ddec];
    const garnet=[0x270f22,0x53152d,0x892237,0xb73b48,0xfb7453];
    const opal=[0x13182b,0x20273e,0x324760,0x6597a6,0xb5efe6];
    const amber=[0x2d1d25,0x54352b,0x946035,0xd1a363,0xffdb94];
    const plum=[0x170f21,0x2f1e3c,0x553064,0x8c598d,0xf2a4c4];
    const jade=[0x141c25,0x1e3437,0x305252,0x53977b,0x9fe0ad];
    const vellum=[0x282134,0x554451,0x8f7670,0xc5ac91,0xf8e4bf];
    const midnight=[0x130f20,0x201c33,0x343055,0x575886,0xa399dc];
    // Mantle, lining, headpiece, signature light, resting hand angle and stance.
    const order={
      warrior:[garnet,steel,S,0xff7654,.32,9],
      thief:[midnight,opal,S,0x83f3e8,1.12,12],
      priest:[vellum,K,B,0xffdb87,-.06,5],
      mage:[midnight,plum,S,0x97e9f2,.16,7],
      bard:[garnet,plum,colors.wheat,0xffb899,.48,7],
      barbarian:[K,garnet,colors.copper,0xff904d,.23,13],
      paladin:[opal,vellum,G,0xffec94,.11,8],
      ranger:[jade,amber,colors.copper,0xb7e385,.05,10],
      alchemist:[K,jade,colors.wheat,0x9bf7ac,.13,7],
      cultist:[K,garnet,garnet,0xff475e,.42,6],
      noble:[garnet,plum,G,0xffeb89,.34,7],
      cook:[colors.copper,B,colors.wheat,0xffbc53,.49,10],
      chronicler:[opal,midnight,S,0x88faec,.45,6]
    };
    // A house colour remains legible even when the party wears full armour.
    const houses=[opal,garnet,jade,midnight,plum,steel];
    function livery(t,v){
      const offset=Object.keys(order).indexOf(t);
      const n=(v-offset+12)%4;
      if(!n)return order[t];
      const [cape,lining,hair,glow,angle,stance]=order[t];
      const secondary=houses[(n+offset)%houses.length];
      return [n===3?secondary:cape,n===3?lining:secondary,hair,glow,angle,stance];
    }
    function ring(col,x,y,r,s=r,skip=0,steps=24){
      for(let i=skip;i<steps-skip;i++){
        const a=i*PI*2/steps,b=(i+1)*PI*2/steps;
        line(col,x+r*cos(a),y+s*sin(a),x+r*cos(b),y+s*sin(b));
      }
    }
    function plume(p,x,y,w,h,flutter) {
      poly(p[1],x,y,x-w*.26,y-h*.82,x-w*.63,y-h,x-w,y-h*.66+flutter,
        x-w*.72,y-h*.64+flutter,x-w*.86,y-h*.38+flutter,x-w*.41,y-h*.46,x-w*.32,y-h*.16);
      poly(p[3],x,y,x-w*.35,y-h*.7,x-w*.62,y-h*.84,x-w,y-h*.66+flutter,x-w*.54,y-h*.97,x-w*.24,y-h*.79);
      line(p[4],x,y,x-w*.46,y-h*.66);
    }
    function train(t,lean,chest,head,waist,wind,wave,v,phase) {
      const [silk,trim,hair,glow]=livery(t,v);
      const offset=wind===2?12:wind?7:0;
      const tail=-24-offset-wave;
      const h=min(63,waist+19+wave)-chest;
      at(lean,chest);
      if(t==='thief'){
        // Long, forked scarf tails and the blue-black lining of a short coat.
        poly(silk[1],-5,0,-13,15,-26-offset,h-5,-12,h-8,-10,h+2,-1,h-8,5,14);
        line(silk[3],-14,18,-22-offset,h-7);
        for(let i=0;i<2;i++){
          const y=i?13:-4,d=tail-8+i*5;
          poly(trim[2],-5,-3,-14,0,-24,y,d-10,y+wave,d,y+6,d+2,y+4,-13,5,-4,4);
          line(trim[4],-9,0,-24,y+1);line(trim[3],-24,y+1,d-8,y+wave+1);
        }
      } else if(t==='barbarian'){
        for(let i=0;i<9;i++){
          const x=-7-i*1.35, y=4+i*2;
          const p=i%2?K:D;
          poly(p[0],x+5,y-7,x-2,y-2,x-6-offset,y+7+wave,x-1,y+4,x-2,y+11,x+7,y+2);
          poly(p[2],x+4,y-5,x-3-offset,y+4,x+2,y+1,x,y+7);
          line(p[3],x+3,y-3,x-2-offset,y+3);
        }
        poly(trim[1],-5,11,5,22,-9,h,tail+wave,h-8,-14,h-9);
        line(trim[3],-14,h-9,tail+wave,h-8);
      } else if(t==='alchemist'){
        poly(K[0],-2,0,-11,11,-14,25,tail,h,-10,h-6,-6,h+1,3,h-9,5,17);
        poly(trim[1],-7,17,tail+3,h-3,-13,h-8,-3,19);
        line(G[2],-12,25,tail+3,h-3);
        // Glass alembic stack, smoke, and an external cooling coil.
        for(let i=0;i<2;i++){
          const x=-17-i*5,y=3+i*8;
          box(ink,x-3,y-8,7,23);box(G[2],x-2,y-8,5,3);
          box(D[2],x-2,y-5,5,17);box(trim[3],x-1,y,4,10);box(glow,x-1,y+1,2,7);
          line(B[4],x-2,y-4,x-2,y,1);
          box(G[2],x-3,y+10,7,3);box(G[4],x-2,y+10,3);
          for(let j=0;j<3;j++){
            const l=(j+(phase/PI*.5))%3;
            oval(trim[j+1],x-1-2*l+wave,y-11-3*l,1+l*.52,1);
          }
        }
        for(let i=0;i<3;i++){line(G[1],-25,13+i*3,-11,19+i*3,3);line(G[3],-25,12+i*3,-11,18+i*3);}
      } else {
        const a=t==='priest'?tail+5:t==='bard'?tail-4:tail;
        const split=t==='mage'||t==='cultist'||t==='warrior';
        const end=min(h+4,65-chest);
        // Ragged, stepped contour, a visible underlining and a diagonal fold.
        poly(silk[0],2,-1,-9,-3,-16,3,-14,4,a-2,18,a+2,16,a-6,h-4,
          a+1,h-8,a+2,end-2,a+7,h-4,a+8,end,-8,h-7,-3,end,7,h-4,9,10);
        poly(silk[1],0,-1,-10,-2,-15,4,a+1,h-10,a-5,h-5,a+5,h-9,a+12,h,-3,h-6,5,h-7);
        poly(silk[2],-6,-2,-14,4,a+1,17,a+4,16,a,h-10,a+6,h-14,-9,10,-10,19,-3,15);
        poly(silk[3],-9,1,-17,9,a+2,15,a+6,10,-16,5);
        line(silk[3],-11,4,a+2,h-12);
        line(trim[2],a,h-8,-9,h-2);
        if(split){
          poly(trim[2],-5,3,-15,16,a+1,h-11,a-9,h-6,a+2,h-8,a-5,h-3,a+7,h-9);
          line(trim[3],a-8,h-6,a+6,h-11);
          for(let i=0;i<4;i++)box(i%2?glow:silk[3],a-3-i*3,h-5-((i*8+wave*2+9)%19));
        }
        if(t==='bard'||t==='paladin'||t==='priest') {
          line(amber[3],a+3,h-10,-9,h-5);gem(G[3],a+7,h-8,1);
          for(let i=0;i<4;i++)box(G[2],a+6+i*3,h-9+i,1,3+i%2);
        }
        if(t==='mage')for(let i=0;i<6;i++)gleam(i%2?glow:trim[4],a+3+i*2,15+(i*7%16),i%2);
      }
      at(lean,head+4);
      if(t==='priest'||t==='cultist') {
        const sun=t==='priest',x=-3,y=-1,r=sun?13:15;
        if(!sun)oval(ink,x,y,14,13);
        ring(sun?G[2]:garnet[2],x,y,r,r,1);
        ring(sun?G[3]:garnet[3],x,y,r-2,r-2,2);
        for(let i=1;i<16;i++){
          const a=i*PI/8,dx=cos(a),dy=sin(a),n=i%2?1:r*.36;
          line(sun?G[3]:garnet[3],x+dx*(r-1),y+dy*(r-1),x+dx*(r+n),y+dy*(r+n),i%4?1:2);
          if(!(i%4)) box(glow,x+dx*(r+n),y+dy*(r+n),2,2);
        }
        if(!sun)gleam(glow,x-8+wave,y-10,2);
      }
      if(t==='paladin') {
        for(let j=0;j<5;j++){
          const x=-9-j*3,y=3+j*4;
          poly(G[1],-1,15,x-1,y,x-5,y-8-j,x-1,y+1,1,8);
          poly(B[2],-2,15,x-4,y-8,x+4,y-2,1,12);
          line(B[4],x-4,y-8,-4,12);box(G[3],x-2,y-3,2);
        }
      }
      if(t==='thief'||t==='barbarian'){
        const p=t==='thief'?S:hair;
        for(let i=0;i<4;i++){
          const x=t==='thief'?-8-3*i:-6-2*i,y=(t==='thief'?-10:-4)-2*i+wave;
          poly(p[1],-3,-1,-11,-7,x-6,y+5,x-8-offset,y+15+2*i+(t==='thief'?0:7),x,y+8,-7,4);
          poly(p[3],-5,-2,x,y,x-6,y+5,x-7-offset,y+11+2*i,x-5,y+5);
          line(p[4],x,y,x-6,y+5);
        }
      }
      at();
    }
    function regalia(t,x,y,phase,v,hair,blink){
      at(x,y);
      const glow=order[t][3],wave=R(cos(phase)*2);
      if(t==='warrior'){
        // Broken knight's helm, swept plume and a single slit of fire.
        plume(garnet,-1,-1,22,12,wave);plume(v%2?G:steel,-3,-1,18,8,wave);
        poly(steel[0],-8,1,-7,-3,1,-6,8,-1,10,6,6,12,1,14,-5,9,-9,10);
        poly(steel[2],-8,2,-6,-3,1,-5,7,-1,8,2,1,4);
        poly(steel[3],-5,-3,1,-5,5,-2,7,2,3,1);
        poly(steel[1],-9,1,-3,4,-4,9,-10,11);
        line(S[4],-3,-4,2,-5);line(G[2],-7,1,1,4);
        poly(steel[3],-2,7,9,5,5,11,2,14);
        poly(steel[1],1,7,8,6,4,11,2,13);
        line(S[4],8,5,3,13);line(S[2],0,8,2,11);
        if(!blink) {line(glow,-1,5,7,4);box(0xffdf8d,4,4,2);box(garnet[3],10,3,3);}
        poly(G[2],-1,-3,2,-9,4,-2,3,5);
        line(G[4],1,-5,2,2);gem(G[3],-5,3,2);
        for(let i=0;i<3;i++){line(steel[2],-6,5+i*2,-11,4+i*2,2);box(steel[4],-11,4+i*2);}
      } else if(t==='paladin'){
        // Winged cathedral visor, with a different silhouette from the knight.
        poly(G[1],-7,1,-5,-5,1,-9,7,-4,9,3,6,10,2,14,-3,11,-7,7);
        poly(G[3],-5,0,1,-8,6,-3,7,2,1,6);
        poly(B[4],2,-7,6,-3,7,2,4,1);
        poly(ink,-5,2,2,5,9,2,7,7,3,11,-2,7);
        if(!blink){line(glow,-3,4,2,6);line(glow,3,6,8,4);}
        poly(B[3],-2,7,3,9,7,6,4,12,2,14);
        line(G[3],2,-8,3,13,2);gem(0x9adde0,2,2,2);
        for(const d of [1,-1]){
          at(x,y,d);
          if(d===1){
            poly(G[3],5,-2,8,-5,13,-13,10,-3,7,1);
            line(B[4],7,-3,12,-11);
          }else{
            for(let i=0;i<3;i++){
              const u=13+2*i,w=-15+6*i;
              poly(G[2],5,6,7,0,u,w,u-2,w+8,8,7);
              line(B[4],6,4,u,w,2);line(G[3],7,6,u-2,w+8);
            }
            gem(G[3],6,5,2);
          }
        }
      } else if(t==='cultist'){
        poly(K[0],-10,6,-7,-4,-1,-10,5,-4,9,5,6,14,-1,12,-6,16);
        poly(garnet[2],-11,11,-9,-3,0,-12,6,-3,8,2,0,-6,-6,1);
        poly(garnet[3],-11,6,-7,-4,-1,-9,-5,-2);
        for(const d of [-1,1]){
          at(x,y,d);
          poly(garnet[1],4,0,10,-4,11,-13,16,-7,14,0,6,6);
          poly(B[2],5,1,13,-6,11,-13,15,-9,16,-4,9,2);
          line(B[4],7,0,14,-6);
          line(G[3],7,0,9,3,2);
        }
        at(x,y);
        poly(ink,-6,4,0,-5,7,3,4,11,2,14,-4,8);
        line(garnet[3],-4,4,2,9);line(garnet[3],2,9,6,3);
        if(!blink){gem(glow,2,3,2);line(glow,2,4,2,11);}
        box(G[3],-6,9,1,5);gem(glow,-6,14,1);
      } else if(t==='alchemist'){
        // Copper respirator and an off-centre stack of stained glass lenses.
        poly(ink,-9,2,-10,-9,4,-8,6,0,11,3,-7,4,-13,5);
        poly(K[2],-9,-8,3,-7,4,-3,-8,-2);
        line(G[2],-7,-3,5,-3,2);line(K[3],-12,3,9,2);
        box(G[3],-10,-9,2,5);box(G[4],-10,-10,4);
        poly(B[1],-3,7,6,6,14,13,8,12,3,11,0,13);
        poly(B[3],1,7,6,6,14,13,5,10);
        for(let i=0;i<3;i++)box(ink,4+i*2,8+i);
        oval(G[2],-4,6,4,4);oval(ink,-4,6,3,3);
        oval(jade[3],-4,6,2,2);box(glow,-5,4,2,2);
        line(G[3],-4,10,-3,15);box(amber[3],-2,13,2,3);
        box(glow,5,5,2,2);plume(jade,-7,1,10,8,wave);
      } else if(t==='ranger'){
        // The white stag. Branching antlers frame the bow and the lower mask.
        for(const d of [1,-1]){
          at(x,y,d);
          line(B[2],3,1,10,-6,3);line(B[3],9,-5,10,-13,2);
          line(B[3],9,-5,15,-9,2);line(B[3],15,-9,15,-14);line(B[4],10,-12,12,-16);
          line(B[3],6,0,17,-4,2);line(B[3],17,-4,19,-8);
          poly(jade[2],4,3,15,0,11,5,4,6);
          line(G[3],5,4,14,1);box(glow,12,4,1,3);
        }
        at(x,y);
        poly(B[1],-7,1,-2,-6,5,-5,9,1,7,6,4,4,0,2,-4,7,-7,6);
        poly(B[3],-6,0,-2,-5,5,-4,8,1,5,4,0,1,-4,4);
        poly(B[4],-3,-4,0,-5,4,-2,2,4,0,-1);
        gem(jade[4],1,-2,1);
        if(!blink){line(glow,-2,5,1,6);line(glow,5,6,7,5);}
        line(jade[3],-5,8,3,12);
        for(let i=0;i<3;i++){line(B[2],-8,5+i*2,-11+i,10+i*2);box(G[3],-11+i,11+i*2);}
      } else if(t==='priest'){
        // A funeral veil, the gold blindfold and a drop of consecrated wax.
        poly(K[1],-5,-5,-9,-1,-11,12,-15-wave,21,-4,13,0,1);
        poly(vellum[3],-5,-5,-10,0,-10,9,-13,15,-7,12,-5,3);
        poly(vellum[4],-6,0,-4,-4,5,-2,7,3,3,2,-4,4,-7,10);
        line(K[0],-6,5,7,6,3);line(G[2],-5,4,6,5);
        gem(G[3],2,5,1);box(B[4],-4,9,1,5);box(G[3],-5,13,2,2);
        for(let i=0;i<3;i++){
          const u=-4+4*i,d=-8-(i===1?4:0);
          poly(amber[2],u-3,0,u,d,u+2,0);
          line(G[4],u,d+2,u,0);
        }
        line(G[3],-6,-1,6,-1,2);gem(garnet[3],0,-2,2);
      } else if(t==='mage'){
        // Enormous bent witch's hat with a miniature constellation on the brim.
        poly(midnight[0],-14,0,-10,-7,-12,-12,-22,-9,-16,-16,-6,-18,3,-14,8,-3,11,3);
        poly(midnight[2],-11,0,-9,-7,-13,-13,-19,-11,-13,-16,-6,-16,1,-13,7,-3);
        poly(midnight[3],-8,-15,-1,-13,6,-4,0,-5);
        line(steel[3],-17,-14,-8,-17);
        line(G[2],-11,-2,7,-4,2);
        poly(midnight[0],-23,5,-10,-2,6,-2,18,-5,13,1,3,3,-9,6,-18,8);
        poly(midnight[3],-22,5,-10,0,10,-2,18,-5,13,0,-8,3);
        line(G[3],-20,5,11,0);gem(glow,-7,0,3);
        line(G[2],-15,5,-15+wave,11);gem(glow,-15+wave,13,2);
        gleam(glow,1,-8,2);gleam(B[4],-6,-12,1);line(G[2],-5,-11,0,-9);
        if(!blink)box(glow,5,6,2,1);
        poly(S[3],-6,4,-2,3,-6,13,-8,7);line(S[4],-3,4,-6,10);
      } else if(t==='bard'){
        poly(K[0],-9,2,-10,-5,-1,-10,5,-7,11,1,4,3,-8,4);
        poly(garnet[2],-8,1,-8,-5,-1,-8,4,-6,7,1);
        plume(v%2?B:plum,-6,0,19,15,wave);plume(garnet,-6,0,23,9,-wave);
        line(G[3],-10,2,11,0,2);line(ink,-7,4,12,1);
        gem(0xf6a188,-6,2,2);box(G[4],-4,8,1,5);box(garnet[4],-5,12,2,2);
        poly(hair[3],-4,4,2,3,-2,9,-3,7,-6,11);
        if(!blink)box(0xb55266,4,8);
      } else if(t==='thief'||t==='barbarian'){
        const p=t==='thief'?v%2?S:midnight:hair;
        poly(p[1],-10,0,-14,-8,-7,-6,-10,-11,-3,-7,3,-10,2,-6,9,-4,7,0,10,4,4,3,2,7,0,2,-4,7,-6,12,-8,6);
        poly(p[3],-10,-1,-12,-6,-5,-4,-6,-8,-1,-4,2,-8,2,-5,7,-4,5,0,8,3,4,2,2,5,0,1,-5,7,-4,1,-9,4);
        line(p[4],-6,-2,-1,-4);line(p[4],1,-3,5,-4);
        if(t==='thief'){
          line(opal[3],-5,7,3,11);line(opal[2],-3,10,2,13);
          gem(glow,-6,5,1);line(G[2],-5,7,-6,14);
          if(!blink)box(glow,4,6,3);
        } else {
          line(garnet[3],-1,4,-3,10,2);
          if(!blink)box(G[4],4,6,2);
          poly(K[1],-4,9,1,11,6,10,2,16,-2,14);
          line(hair[3],-4,9,0,14);
          line(B[3],-5,7,-7,11,2);box(G[3],-6,8);
        }
      }
      at();
    }

    // The retinue shares the stitched cloth, aged brass and luminous accents
    // of the orders above. Back ornaments attach to the spine, masks to the
    // skull. The rear layer never covers the hands, food, or carried Heart.
    function retinue(t,behind,x,y,phase,pose,skin){
      at(x,y);
      const wind=R(sin(phase)*2),fall=pose==='sleep'||pose==='rest',b=fall?0:wind;
      const burning=t==='demon'||t==='imp',a=burning?ember:t==='lich'?0xcd9cff:mint;
      function torn(p,len,width){
        const d=-width+b;
        poly(p[0],5,0,-6,-5,-14,0,d-2,len-7,d+3,len-10,d,len,d+10,len-5,-8,len+3,-2,len-3,3,len);
        poly(p[1],-6,-4,-12,1,d,len-10,d+8,len-16,d+4,len-5,-5,len-15,1,1);
        poly(p[2],-5,-4,-13,1,d+2,len-11,-9,9,-6,16);
        line(p[3],-8,-2,d+3,len-9);line(p[2],d+9,len-6,-9,len-2);
      }
      if(behind){
        if(t==='goblin'){
          // Stolen keys and a red cap tie this scavenger to the workshop.
          torn(garnet,25,20);
          for(let i=0;i<2;i++){
            const u=-14-i*4;
            ring(G[3],u,5+i*4,2);line(G[2],u,8+i*4,u+b,14+i*4,2);box(G[3],u+b,12+i*4,4);
          }
        }else if(t==='archer'){
          torn(jade,35,23);
          for(let i=0;i<3;i++){
            const u=-18-i*3;
            line(L[2],u,-6-i,-10,17,2);plume(i%2?jade:B,u,-4-i,6,6,b);
          }
        }else if(t==='shaman'){
          torn(plum,38,25);
          for(let i=0;i<3;i++){
            const z=-19+i*4;
            line(K[1],z,-6-i*5,-8,22,3);line(B[2],z,-6-i*5,-8,22);
            gem(i%2?mint:G[3],z,-6-i*5,2);
          }
        }else if(t==='ogre'&&pose!=='block'){
          // Chained door carried as a makeshift tower shield.
          poly(K[0],-21,-9,-11,-11,-6,21,-24,24,-27,-3);
          poly(L[2],-24,-3,-12,-9,-8,18,-22,21);
          for(let i=0;i<3;i++){
            line(L[0],-23+i*4,-3,-20+i*4,19);
            line(S[2],-24,-1+i*9,-10,-4+i*9,3);
            box(S[4],-21,i*9-2,2);
          }
          for(let i=0;i<5;i++)ring(G[2],-23+b+R(3*sin(i)),-1+i*5,2,3);
        }else if(t==='sapper'){
          line(L[1],-18,-7,-13,22,8);
          for(let i=0;i<3;i++){
            const u=-22+i*4;line(garnet[2],u,-7+i*2,u+3,10+i*2,4);
            line(garnet[4],u,-7+i*2,u+2,9+i*2);
          }
          line(G[2],-25,5,-11,2,3);line(B[3],-20,-6,-24,-10);gleam(ember,-24,-10,2+b);
          for(let i=0;i<3;i++)box(D[3-i],-24+b-i,-13-i*4,2+i,2+i);
        }else if(t==='warlord'){
          torn(garnet,37,29);
          line(G[2],-16,-25,-12,20,3);
          poly(garnet[1],-16,-21,-31,-18,-39,-9+b,-29,-12,-33,-3+b,-15,-9);
          line(garnet[3],-17,-21,-31,-18,2);line(G[3],-25,-18,-23,-10,2);line(G[3],-29,-13,-20,-16);
          gem(G[3],-16,-23,3);
        }else if(t==='skeleton'){
          torn(opal,29,25);
          // Snapped spear shafts protruding from the ribcage.
          for(const d of [0,1]){
            line(L[2],-4,9,-22+d*4,-2-d*7,2);
            plume(d?garnet:B,-19+d*4,-1-d*7,8,7,b);
          }
        }else if(t==='zombie'){
          torn(colors.rot,23,21);
          for(let i=0;i<4;i++){
            const u=-10-i*3,l=1+i*4;
            line(colors.rot[3],u,l,-5,18,3);
            oval(V[1],u,l,5,3);oval(V[3],u,l-2,4,2);box(B[4],u-1,l-3,2);
            box(0xcdda7d,u+b-3,l-7);
          }
        }else if(t==='ghost'||t==='shade'||t==='lich'||t==='siren'){
          const p=t==='ghost'?colors.mist:t==='siren'?jade:t==='shade'?D:midnight;
          torn(p,39,26);
          for(let i=0;i<3;i++){
            const w=-20-5*i,dy=25+b-i*6;
            poly(p[2],-9,3,w,dy,w-5,dy-8,-17,dy-1,-9,10);
            line(p[3],w,dy,w-5,dy-8);
            gem(i%2?G[3]:a,w-2,dy-11,1);
          }
          if(t==='lich'||t==='ghost'){
            const l=t==='lich'?plum[3]:opal[3];
            ring(l,0,-9,15,14,1);
            for(let i=0;i<7;i++){
              const u=-19*cos(i*PI/6),w=-9-18*sin(i*PI/6)+b;
              gem(i%2?l:a,u,w,i%3?1:2);
            }
          }
        }else if(burning){
          // Wing spurs, ember trails and a torn membrane between the fingers.
          for(const d of [-1,1]){
            at(x,y,d);
            const z=-10+3*b;
            const f=t==='demon'?29:26;
            poly(K[1],11,z,f-7,z-7,f+6,z-10,f,z+1,f+5,23,f-3,12,f-7,17,19,4);
            poly(garnet[2],14,z,f+2,z-8,f-4,z+1,f+1,17,f-9,8);
            line(skin[3],11,z,f+6,z-10,2);line(garnet[4],f+4,z-8,f-4,z+1);
            line(ink,15,z,f+1,17);line(ink,15,z,f-7,14);
            poly(B[2],f+1,z-8,f+7,z-14,f+5,z-5);
            for(let i=0;i<3;i++)box(ember,f+5-i*2,z-8-((i*4+b+12)%10),1,2);
          }
        }
        at();return;
      }
      if(t==='goblin'){
        poly(garnet[1],-13,1,-7,-8,-16,-6,-7,-12,2,-10,7,2);
        poly(garnet[3],-15,-7,-8,-11,1,-9,4,-3,-4,-8);
        line(L[1],-9,2,7,1,3);line(G[2],-8,1,6,0);
        gem(G[3],-5,1,2);ring(G[3],-11,7,2,3);
        box(B[4],1,10,2,3);
      }else if(t==='archer'){
        poly(jade[1],-11,7,-10,-3,-4,-8,5,-4,9,3,-4,3);
        poly(jade[2],-11,4,-9,-3,-3,-8,5,-4,-2,-3);
        line(G[3],-8,2,7,1);plume(jade,-7,0,13,12,b);
        ring(G[3],5,5,3);box(mint,5,5,2);line(B[3],-5,8,4,13);
      }else if(t==='shaman'){
        for(let i=0;i<5;i++){
          const u=-9+i*4,d=-8-(2-abs(i-2))*4+b;
          poly(i%2?plum[2]:B[2],u-3,1,u-2,d,u+2,d+1,u+2,1);
          line(G[3],u,0,u-1,d);box(mint,u-1,d,2);
        }
        poly(B[2],-8,0,5,-1,9,6,2,14,-5,10);
        poly(B[3],-4,1,5,0,8,5,2,12);
        line(ink,-5,4,0,7,3);line(ink,3,7,8,4,3);
        if(!fall){box(mint,-3,5,3);box(mint,4,5,3);}gem(plum[3],1,2,2);
      }else if(t==='ogre'||t==='skeleton'||t==='warlord'){
        const king=t==='warlord',hat=king?G:steel;
        if(t==='ogre'){
          // Broad, low brow, broken tusk, huge underbite and nose ring.
          const hide=skin;
          poly(hide[1],-13,1,-9,-6,5,-5,12,2,11,15,7,21,-4,20,-11,11);
          poly(hide[2],-10,2,-7,-5,5,-4,11,2,9,13,2,17,-7,11);
          poly(hide[3],-8,0,-6,-4,4,-4,10,2,5,4);
          line(ink,-8,2,1,5,3);line(ink,6,5,11,2,3);
          if(!fall){
            box(ink,-6,4,6,4);box(ink,6,4,5,4);
            box(0xffc448,-4,5,3,2);box(0xffc448,7,5,3,2);
          }
          oval(hide[1],2,10,5,3);oval(hide[3],3,8,4,2);box(hide[4],2,7,3);
          oval(hide[2],2,15,11,5);oval(hide[3],4,17,7,2);
          line(ink,-7,14,9,13,3);ring(G[3],3,11,3);
          for(const d of [-1,1]){
            const u=2+d*7;
            poly(B[2],u-d*3,16,u+d*3,16,u+d*5,d>0?3:8);
            line(B[4],u-d*2,15,u+d*4,d>0?4:8,2);
          }
          line(V[2],-6,-4,-1,2,2);
        }else{
          poly(hat[1],-8,8,-9,-2,-2,-6,8,-2,9,4,0,3,-3,5,-6,11);
          poly(hat[2],-7,3,-7,-2,-2,-5,7,-2,8,2);
          line(hat[4],-6,2,7,1);plume(king?garnet:opal,-3,-2,15,9,b);
          if(king){
            for(let i=0;i<3;i++)poly(G[3],-6+5*i,1,-7+6*i,-8-(i%2)*4,-2+5*i,1);
            gem(garnet[3],0,0,2);
          }
          if(!fall)line(king?ember:mint,0,6,6,5);
        }
        at(x-12,y+16);
        for(let i=2;i>=0;i--){
          poly(hat[1],-6,i*4,-2,i*4-5,5,i*4-4,7,i*4,-6,i*4+3);
          line(hat[3],-6,i*4,4,i*4-4,2);
        }
        if(t!=='skeleton')for(let i=0;i<3;i++)poly(B[3],i*4-6,0,i*4-11,-9+i,i*4-3,-2);
      }else if(t==='sapper'){
        poly(amber[1],-9,0,-6,-5,4,-5,8,1);
        line(G[3],-10,0,8,0,2);gem(ember,3,-3,3);gleam(B[4],3,-3,2);
        line(L[1],-6,8,1,13,3);box(steel[2],1,9,5,5);box(S[3],2,10,3);
      }else if(t==='zombie'){
        // A crooked jaw hangs off the pale, pitted skull. Spore sacs
        // repeat the shapes of the fungi that grow on the next levels.
        const rot=colors.rot;
        poly(rot[1],-9,6,-6,-5,5,-6,11,2,9,11,4,12,0,9,-2,16,-7,12);
        poly(rot[2],-7,3,-3,-4,5,-5,10,2,8,10,3,8,-3,10);
        poly(rot[3],-2,0,4,-4,9,2,8,8,3,8);
        oval(V[1],-5,-2,5,4);oval(V[2],-4,-3,4,2);line(V[4],-6,-4,-3,-3);
        oval(ink,-2,5,4,3);oval(ink,7,3,3,3);
        if(!fall){box(0xd0ee57,-3,4,2,3);box(0xe4f768,6,2,4,3);}
        poly(ink,-3,10,8,9,8,15,1,18,-4,13);
        for(const i of [1,4,6])box(B[3],i,10,1,2);
        line(rot[2],-6,9,0,17,3);line(rot[3],0,17,9,15+b,2);
        line(0x9dab4d,8,14,8,19+b,2);box(0xe7ee7a,8,20+b,1,2);
      }else if(t==='lich'||t==='ghost'||t==='shade'||t==='siren'){
        const lich=t==='lich',siren=t==='siren',dark=t==='shade';
        if(siren){
          for(let i=0;i<4;i++){
            const u=-13-i*3;
            poly(jade[2],-4,-2,u,-11+i*5,u-1,2+i*4+b,-7,12);
            line(jade[4],-4,5,u,-10+i*5);
            box(0xf0afbb,u,1+i*4+b,2,2);
          }
          line(G[3],-6,11,-4,16);gem(mint,-4,15,1);
        }else{
          if(!lich){
            poly(ink,-6,6,-3,-1,6,0,9,7,1,14);
            poly(dark?steel[2]:S[3],-9,5,-5,-4,2,-7,10,1,4,2,-3,0,-6,9);
            line(dark?plum[3]:B[4],-8,3,-1,-5);
            for(let j=0;j<3;j++)line(dark?D[2]:S[3],-6-j*2,7,-9-j*3+b,19+j*3);
          }
          if(!fall){line(dark?0xf981ac:a,-2,6,1,7,2);line(dark?0xf981ac:a,5,7,7,6,2);}
        }
        if(lich||siren){
          for(let i=-2;i<=2;i++){
            const h=-15+3*abs(i);
            poly(amber[2],i*3-2,-1,i*5,h,i*3+2,0);
            line(G[4],i*4,h+3,i*3,0);box(a,i*5,h,2,2);
          }
          gem(a,1,-2,3);
        }
      }else if(burning){
        const n=t==='demon'?5:0;
        for(const d of [-1,1]){
          at(x,y,d);
          poly(K[0],4,0,14,-5,13,-17-n,20,-7,16,2,6,7);
          poly(skin[2],5,1,15,-6,13,-16-n,18,-6,12,2);
          line(ember,5,2,16,-5);line(G[3],9,1,11,5,2);
        }
        at(x,y);gem(ember,2,0,2);
        if(!fall)line(ember,-2,5,6,6);
        if(t==='demon'){
          poly(steel[1],-10,13,-19,8,-17,17,-23,15,-18,24,0,18);
          line(G[2],-18,12,-9,18,2);gem(ember,-13,18,2);
          // Charred basalt brow and furnace jaw, split by molten veins.
          poly(K[0],-10,2,0,4,10,0,10,11,3,20,-5,14);
          poly(garnet[2],-8,4,-5,6,0,13,-3,12,0,17,-7,11);
          poly(garnet[2],7,7,10,4,9,11,4,16);
          if(!fall){line(ember,-6,4,1,7,2);line(ember,5,7,10,3,2);}
          line(ember,-3,10,3,13);line(ember,3,13,8,9);
          for(let i=0;i<4;i++)box(0xffeb90,i*3-2,11-i%2,1,3);
          gem(ember,2,0,2);
        }else{line(G[3],-6,14,-2,20);ring(G[3],-1,21,3);box(ember,-1,21);}
      }
      at();
    }

    // The rank of an item is independent from its wearer's experience. An
    // unarmoured veteran still wears the colours and honours of their order.
    const temper={warrior:steel,thief:opal,priest:vellum,mage:midnight,bard:plum,
      noble:G,cook:colors.copper,chronicler:opal,barbarian:colors.copper,paladin:G,ranger:jade,alchemist:amber,cultist:garnet};
    const rarityLight=[S[4],0xe9f3ff,0xa7ddc7,0xb9a4ff,0xff796d,0xffdf83];
    const rankLight=r=>rarityLight[min(5,r||0)];
    const orderIndex=Object.fromEntries(Object.keys(order).map((t,i)=>[t,i]));
    const ornament={at,poly,box,line,oval,gem,gleam,ring,plume,link,potion,colors,ink,ember,mint,steel,garnet,opal,amber,plum,jade,vellum,midnight};
    const heroInk={at,poly,box,line,oval,gem,gleam,ring,plume,ink,colors,notch};
    // Cuirasses are fitted separately to the shoulder and belt, so the
    // decorated front stays attached during a lunge, dodge or Heart lift.
    function cuirass(t,x,y,waist,width,r){
      const p=temper[t],g=order[t][3],a=min(5,r),edge=rankLight(r);
      at(x,y);
      const bottom=waist-y-2, w=width+1;
      const m=(n)=>R(-x*min(1,n/bottom));
      const rail=(c,u,j,z,k,b=1)=>line(c,u+m(j),j,z+m(k),k,b);
      const plate=(c,...pts)=>{
        for(let i=0;i<pts.length;i+=2)pts[i]+=m(pts[i+1]);
        poly(c,...pts);
      };
      // Each piece has a class-specific outline, fastening and engraved motif.
      if(t==='warrior'){
        plate(steel[0],-9,0,1,5,10,0,6,13,1,18,-6,14);
        for(let i=0;i<3;i++){
          const d=4*i;
          plate(steel[i===0?3:2],-w,2+d,1,6+d,w+1,1+d,w-1,5+d,1,10+d,-w+1,6+d);
          rail(S[3],2,7+d,w,3+d,2);rail(S[1],-w+1,4+d,1,8+d);
        }
        rail(ink,0,5,1,15,3);rail(g,1,6,1,14);
      }else if(t==='thief'){
        plate(opal[0],-6,1,7,3,7,9,3,16,-3,17,-8,10);
        for(let i=0;i<4;i++){
          const d=i*3;
          plate(opal[2],-7,1+d,5,5+d,3,8+d,-5,5+d);
          rail(opal[4],-6,2+d,4,6+d);
        }
        rail(K[0],5,2,-4,16,3);rail(G[2],6,2,-3,16);
        for(let j=0;j<3;j++)rail(g,4-j*2,5+j*3,6-j*2,6+j*3);
      }else if(t==='priest'){
        plate(vellum[3],-8,2,7,2,8,7,4,18,0,16,-6,18);
        plate(K[1],-4,2,0,4,5,2,3,16,-1,18,-3,14);
        rail(G[2],-5,2,-3,15,2);rail(G[3],5,2,4,15,2);
        rail(G[4],-3,8,4,8,2);rail(G[3],1,5,1,15,2);
        for(let i=0;i<a;i++)rail(G[1],5,5+2*i,7,5+2*i);
      }else if(t==='mage'){
        plate(midnight[0],-8,0,2,3,8,0,6,10,0,17,-6,11);
        plate(midnight[3],-5,4,1,7,7,3,3,11,0,16);
        for(let i=0;i<3;i++){
          const u=-4+4*i;
          rail(S[3],u,5,u+2,9);rail(S[3],u+2,9,0,14);
        }
        ring(G[3],1+m(9),9,5,4);gem(g,1+m(9),9,2);
      }else if(t==='bard'){
        plate(garnet[1],-7,1,6,1,8,7,4,14,7,19,0,15,-5,19,-7,8);
        plate(plum[2],0,4,6,2,5,14,1,16);
        for(let i=0;i<3;i++){
          rail(G[3],-4,6+i*3,4,5+i*3);
          rail(B[4],4,5+i*3,5,6+i*3);
        }
        rail(B[3],-4,2,0,7,2);rail(G[4],1,6,6,2,2);
      }else if(t==='barbarian'){
        plate(L[1],-10,3,-4,1,7,12,4,17,-7,11);
        for(const z of [-1,1]){
          for(let j=0;j<3;j++){
            const start=z*(9-j),d=j*4;
            plate(B[2],start,d+2,z*4,d+4,0,d+9,z*6,d+7);
            rail(B[4],start,d+2,z*3,d+5);
          }
        }
        rail(ink,-6,2,3,15,3);rail(g,-6,2,3,15);
      }else if(t==='paladin'){
        plate(G[1],-9,0,1,5,9,0,7,13,1,18,-7,13);
        plate(B[3],-6,4,0,7,6,3,4,13,0,16,-4,12);
        for(let i=-1;i<=1;i++){
          const u=i*4;
          rail(G[3],u,3+abs(i),u,15-abs(i),2);
          rail(opal[1],u+1,6,u+1,13);
        }
        rail(G[4],-6,8,6,8,2);gem(opal[4],1+m(8),8,2);
      }else if(t==='ranger'){
        for(let j=2;j>=0;j--){
          const d=4*j;
          for(const z of [-1,1]){
            plate(jade[1],z*8,d+1,z*5,d+7,0,d+10,0,d+4);
            plate(jade[z<0?2:3],z*8,d+1,z*4,d+5,0,d+8,0,d+4);
            rail(jade[4],z*6,d+3,0,d+7);
          }
        }
        rail(G[2],0,5,0,15,2);
      }else if(t==='alchemist'){
        plate(amber[1],-8,1,8,2,8,12,4,17,-5,16,-7,9);
        rail(G[3],-6,4,-3,15,2);rail(G[3],5,4,6,13,2);
        rail(jade[3],0,8,5,14,2);
        const j=m(9)+1;oval(steel[1],j,9,5);ring(G[3],j,9,5);
        ring(jade[3],j,9,3);line(B[4],j,10,j+2,7);
      }else if(t==='cultist'){
        plate(K[0],-9,-1,-1,4,9,-1,5,15,1,18,-6,12);
        for(const z of [-1,1]){
          plate(garnet[2],z*8,2,z*6,10,0,16,z*3,8);
          rail(B[2],z*7,3,0,15);
          rail(g,z*5,4,0,10);
        }
        gem(g,1+m(9),9,2);rail(g,1,10,1,15);
      }
      if(a>=2)rail(edge,5,5,6,10);
      if(a>=3){rail(G[3],-5,12,0,16);rail(G[3],0,16,5,12);}
      if(a>=4)gem(edge,4+m(5),5,1);
      if(a>=5)gleam(g,7+m(5),5,2);
      at();
    }
    // All item powers and character levels can exceed five or twenty.
    // Engrave the value in base four. The lowest digits set the visible
    // length and height of a spur, the others fill its individual notches.
    function notch(r,x,y,p){
      for(let j=0;r>0&&j<26;j++,r=Math.floor(r/4)){
        const d=r%4;
        if(!d)continue;
        const u=x-(j%5)*2,v=y+Math.floor(j/5)*2;
        line(p,u,v,u-1,v-d);
      }
    }
    function pauldron(t,x,y,r,level){
      const p=temper[t],g=order[t][3],edge=rankLight(r),a=min(5,r);
      const n=a+1,u=-6-a*2-(r>5?r%4:0),d=2+level%3,l=level>=10?1:0;
      at(x,y);
      if(t==='warrior'){
        for(let j=2;j>=0;j--){
          const z=j*4;
          poly(steel[0],3,z-3,u,z-6,u+3,z+2,-2,z+5,4,z+3);
          poly(steel[2],2,z-3,u+1,z-5,u+5,z+1,-1,z+2);
          line(steel[4],u+1,z-5,-2,z-2);line(G[2],u+3,z,-1,z+3);
        }
        for(let j=0;j<a;j++)poly(S[3],-3-j*2,-2,-6-j*2,-9-(j%3)*2,-1-j*2,-3);
      }else if(t==='thief'){
        for(let j=n;j>0;j--){
          const z=2*j;
          poly(opal[0],1,z-6,u-j,z+3,-2,z+1);
          line(opal[3],1,z-5,u-j,z+3);
        }
        // The top blade clears the scarf even in the rogue's low stance.
        poly(opal[0],0,-3,u-3,-6-a,u,1,-2,4);
        poly(opal[2],-1,-2,u-2,-5-a,u+2,0,-3,2);
        line(opal[4],u-2,-5-a,-2,-2);
        line(g,-2,0,u-1,4,2);
      }else if(t==='priest'){
        poly(vellum[3],1,-3,u,-2,u,6,-6,4,-3,14,2,8);
        for(let j=0;j<n;j++){
          const k=-3-j*2;
          line(G[2],k,-2,k,6+j);gem(j%2?edge:G[4],k,7+j,1);
        }
        line(G[3],u,-2,0,-5,2);gem(g,-1,0,2);
      }else if(t==='mage'){
        ring(p[3],-3,3,7+a,5+a);
        for(let j=0;j<n;j++){
          const k=PI*(j+1)/(n+1),f=-3-(7+a)*sin(k),z=3+(4+a)*cos(k);
          gem(j%2?g:edge,f,z,2);
        }
        poly(midnight[2],3,-5,-4,-1,-9,10,1,6);
        line(G[3],-8,8,2,-4);gem(g,-2,2,2);
      }else if(t==='bard'){
        plume(vellum,0,2,12+a,9+a,d);
        for(let j=0;j<n;j++){
          const k=-3-j*2;
          line(plum[3],k,-2,k-2,6,3);line(G[2],k,-1,k-2,6);
          box(G[4],k-3,6,2,2);
        }
        gem(g,0,0,2);
      }else if(t==='barbarian'){
        poly(B[1],3,-3,-5,-8,u,0,-5,5,0,6);
        poly(B[3],-1,-3,-6,-7,u,0,-6,1);
        for(let j=0;j<n;j++)poly(B[4],-3-j*2,1,-7-j*2,9+j%3,-6-j*2,2);
        poly(B[2],-5,-4,u-5,-7,u-4,-13-l,u,-7);
        line(B[4],u-4,-12-l,u,-7);gem(g,-3,-2,2);
      }else if(t==='paladin'){
        for(let j=n;j>=0;j--){
          const z=-3-j*2;
          poly(G[1],3,1,z,-5-j*2,z-1,3+j,0,7);
          poly(B[3],1,1,z,-6-j*2,z+2,1+j);
          line(G[4],z,-5-j*2,-1,5);
        }
        line(G[3],u,0,0,7,2);gem(opal[4],-2,3,2);
      }else if(t==='ranger'){
        for(let j=0;j<n;j++){
          const z=j*2;
          poly(jade[1],0,-3,u-j,z,u+2,z+4,-2,z+2);
          line(jade[3],u-j,z,-1,-2);line(jade[4],u-j,z,u+1,z+2);
        }
        line(B[2],u,-3,-1,0,2);line(B[4],u,-3,u-3,-7);
        gem(g,-3,1,2);
      }else if(t==='alchemist'){
        const k=4+a;
        oval(steel[1],-4,2,k,k-1);ring(amber[3],-4,2,k,k-1);
        for(let j=0;j<n;j++){
          const z=PI*(j+1)/(n+1);
          box(G[2],-5-(k+1)*sin(z),1+(k+1)*cos(z),3,3);
        }
        ring(G[3],-4,2,4);line(g,-5,3,-2,0,2);
        line(G[2],-3,7,-6,12,2);line(g,-6,12,-9,10);
      }else if(t==='cultist'){
        for(let j=n;j>0;j--){
          poly(garnet[1],0,0,u-j,4-j*2,u+2,8-j,-3,10);
          line(garnet[3],u-j,4-j*2,-2,6);
        }
        poly(B[2],0,0,u,-4,u-1,-11,u+4,-5);
        gem(g,-3,1,2);
      }
      if(a>1)gem(edge,-1,0,1);
      if(a>3)gleam(edge,u,-d,2);
      if(r>5)notch(r,u+4,3,edge);
      at();
    }
    // Upgrades are drawn in the weapon's coordinate system so sockets,
    // irregular edges and moving counterweights follow the swing exactly.
    function smith(t,x,y,angle,r,level,phase){
      at(x,y);
      const u=cos(angle),v=sin(angle),p=temper[t],edge=rankLight(r),g=order[t][3],a=min(r,5);
      const n=a+(r>5?r%3:0),k=level>=10?1:0;
      const rod=(c,i,j,l,m,w=1)=>line(c,i*u-j*v,i*v+j*u,l*u-m*v,l*v+m*u,w);
      const node=(i,j,s=1,c=edge)=>gem(c,i*u-j*v,i*v+j*u,s);
      const wing=(c,...pts)=>{
        for(let i=0;i<pts.length;i+=2){
          const l=pts[i],m=pts[i+1];pts[i]=l*u-m*v;pts[i+1]=l*v+m*u;
        }
        poly(c,...pts);
      };
      if(t==='noble'){
        // Gold tassel hanging from the drawstring.
        rod(G[3],7,8,13+n,11,2);rod(edge,13+n,11,13+n,12+a,2);
        node(13+n,12+a,2);
        for(let i=0;i<a;i++)node(i*2,19-Math.abs(i-2),1);
      }else if(t==='cook'){
        // A loop riveted to the far rim of the pan.
        for(const z of [-1,1])rod(colors.copper[3],z*4,-29,z*3,-31-n,2);
        rod(edge,-3,-31-n,3,-31-n,2);
        for(let i=0;i<a;i++)node(9*sin(i*.66),-19-9*cos(i*.66),1);
      }else if(t==='chronicler'){
        for(let i=0;i<a;i++)rod(edge,-2,-10-i*3,2,-13-i*3);
      }else if(t==='warrior'){
        for(const z of [-1,1]){
          wing(steel[2],2*z,-6,z*(8+n),-9-n,z*(6+n),-4,2*z,-3);
          rod(edge,z*(8+n),-9-n,3*z,-6);
        }
        for(let i=0;i<a;i++){const j=-11-i*4;wing(S[3],3,j,6+k,j-3,2,j-1);node(1,j,1);}
      }else if(t==='thief'){
        wing(steel[2],-3,-4,-5-n,-10,-1,-18,-3,-10);
        rod(edge,-5-n,-10,-2,-15);
        for(let i=0;i<a;i++)rod(g,2,-5-2*i,4,-7-2*i);
        node(-2,-4,2);rod(G[2],0,4,-3,8+n);node(-3,8+n);
      }else if(t==='priest'){
        const x=9+n;
        for(const z of [-1,1]){
          rod(G[3],z*9,-25,x*z,-26,2);
          rod(G[2],x*z,-26,x*z,-19+n);
          node(x*z,-18+n,2);
          for(let j=0;j<a;j++)rod(B[3],z*(j+3),-26,z*(j+4),-30-j%2);
        }
      }else if(t==='mage'){
        const d=9+n;
        ring(G[2],v*26,-u*26,d,d-2,1);
        for(let j=0;j<a;j++){
          const b=j*2*PI/a+phase;
          node(d*cos(b),-26+(d-2)*sin(b),j===0?2:1);
        }
      }else if(t==='bard'){
        for(let j=0;j<a;j++)rod(edge,5,-12-j*2,11+j,-12-j*2,2);
        wing(G[3],0,8,9,-3,11+n,-8,8,3,2,10);
        rod(g,4,6,11+n,-8);node(11+n,-8,1);
      }else if(t==='barbarian'){
        wing(steel[2],-2,-23,-10-n,-27,-7-n,-12,-1,-17);
        rod(S[4],-10-n,-27,-7-n,-12,2);
        for(let j=0;j<a;j++)rod(edge,-3-j,-18,-5-j,-23);
        node(-3,-19,2,g);
      }else if(t==='paladin'){
        for(const z of [-1,1]){
          rod(G[3],z*11,-11,z*(11+n),-21,3);rod(B[4],z*11,-12,z*(12+n),-23);
          for(let i=0;i<a;i++)rod(edge,10*z,-19+i*2,(12+i)*z,-20+i*2);
        }
        node(0,-18,3);
      }else if(t==='ranger'){
        for(const z of [-1,1]){
          wing(jade[1],3,6*z,(9+n),z*13,6,z*13,5,z*17);
          rod(B[3],4,7*z,9+n,13*z,2);
          for(let j=0;j<a;j++)rod(g,5+j,(9+j)*z,7+j,(6+j)*z);
          node(6,11*z,1);
        }
      }else if(t==='alchemist'){
        const w=10+n;
        rod(amber[2],5,-10,w,-11,2);rod(G[3],w,-11,w,-3,2);rod(G[3],w,-3,8,-2,2);
        for(let i=0;i<a;i++)rod(edge,7,-12+i*2,w,-13+i*2);
        node(w,-12,2);node(7,-17-k,1,g);
      }else if(t==='cultist'){
        for(let i=0;i<a;i++){
          const j=3+i*3;
          wing(garnet[2],j,-22,j+1,-16-i%2*3,j+3,-23);
          rod(g,j,-22,j+1,-17-i%2*3);
        }
        wing(steel[3],-1,-10,-9-n,-16,-7-n,-25,-6,-17,0,-16);
        rod(edge,-8-n,-23,-7-n,-15);node(0,-17,2);
      }
      // A lute's body sits behind the bard's hand. Engrave the headstock.
      if(r>5){
        if(t==='bard')notch(r,12*u+20*v,12*v-20*u,opal[4]);
        else if(t==='noble'||t==='cook'||t==='chronicler'){
          const j=t==='noble'?15:t==='cook'?-23:-17;
          notch(r,8*u-j*v,8*v+j*u,edge);
        }else notch(r,0,5,edge);
      }
      at();
    }
    function anklet(t,r,x,y,d){
      const p=temper[t],a=min(5,r),edge=rankLight(r);
      at(x,y);
      const spike=-3-a-(r>5?r%3:0);
      if(t==='barbarian'||t==='ranger') {
        poly(B[2],1,0,spike,-6,-4,2,0,5);
        line(B[4],spike,-6,0,1);
      }else if(t==='warrior'||t==='paladin'){
        poly(p[2],-4,-4,-1,-a-3,4,-2,5,5,-3,7);
        line(p[4],-1,-a-3,4,-2);line(G[3],-4,2,4,1);
      }else if(t==='mage'||t==='priest'||t==='cultist'){
        ring(p[3],0,1,3+a,2);gem(edge,-2,1,1);
      }else{
        poly(p[2],-3,0,spike-2,-4,-5,2,2,3);
        line(edge,spike-2,-4,1,2);
      }
      for(let i=0;i<a;i++)box(edge,d*2,2*i,2);
      if(r>5)notch(r,0,3,edge);
      at();
    }

    // One foot's eight keys. Opposite foot follows four keys later.
    // The leg folds before it swings through. At keys 2 and 6 both soles
    // leave the floor, something a sped-up walk can never show.
    const stride=[[-12,47,10,40],[5,50,14,39],[17,56,13,39],[12,62,11,45],
                  [0,62,7,48],[-12,62,2,47],[-19,52,-3,42],[-21,45,-1,41]];
    const hipArc=[3,-1,-5,-1], armArc=[-.48,.45,1,.74,.48,-.45,-1,-.74];
    // Weight shift, compression, hand x/y, counterbalancing arm x/y.
    // Key five releases the parcel. The empty wrist follows through before
    // the front leg straightens. Positions are relative to the moving chest.
    const tossKeys=[
      [ 0,0, -6, 14,12,15],[-2,2,-13,  8,14,10],[-5,4,-18, -1,17, 7],
      [-6,5,-18, -8,19, 3],[-1,2,-10,-15,16, 5],[ 7,0, 12, -9, 8, 9],
      [10,4, 17,  3, 5,13],[ 9,5, 14,  9, 3,15],[ 6,4,  9, 12, 6,15],
      [ 2,1,  1, 15, 9,15],[-1,0, -6, 16,13,16],[ 0,0, -7, 16,12,16]
    ];
    // One wrist holds the end of the cloth while the other wraps the roll.
    const wrapKeys=[
      [-7,16],[-3,13],[ 4,10],[11, 6],[16,10],[10,15],
      [ 4,11],[11, 6],[16,11],[12,14],[ 4,13],[-5,15]
    ];
    function parcel(kind,x,y){
      if(kind==='wrench'){
        line(ink,x-1,y+3,x+4,y-8,5);line(S[2],x-1,y+3,x+4,y-8,3);
        line(S[4],x-2,y+2,x+2,y-7);
        poly(S[3],x,y-9,x+5,y-14,x+4,y-9,x+7,y-8,x+10,y-11,x+9,y-6,x+4,y-4);
        line(S[4],x,y-9,x+4,y-13);line(S[1],x+4,y-4,x+9,y-6,2);
        ring(G[3],x-1,y+3,2);
      }else if(kind==='coin'){
        oval(ink,x,y,5);oval(G[2],x,y,4);oval(G[3],x-1,y-1,3);
        line(G[1],x,y-2,x,y+2,2);gleam(B[4],x+2,y-3,2);
      }else if(kind==='tonic'){
        potion(x,y,0x50c5fc);gleam(0xbde9ff,x-2,y-2,2);
      }
      else{
        line(B[3],x-4,y+2,x+4,y-4,3);
        oval(B[3],x+3,y-5,2);oval(B[4],x+5,y-3,2);
        oval(L[0],x-2,y+1,5,4);oval(colors.copper[3],x-3,y,4,3);
        line(B[3],x-5,y-1,x-3,y-2,2);
      }
    }
    // Displacements from each rig's own stance. Carry the spine and
    // attached equipment through each accent, keeping the feet planted.
    // The wrist offsets below follow the base tool trajectory, so arrows
    // and thrown items retain their exact release frames.
    function monsterGesture(t,pose,beat,phase){
      const a=crouchArc[beat], b=springArc[beat], c=sweepArc[beat];
      switch(pose){
        case 'cast':
          if(t==='shaman')return {
            dx:-5*a+4*b,dy:7*a-5*b+3*c,near:[-20*a+6*c,13*a-6*b],far:[-7*a+4*c,5*a-7*b]};
          if(t==='lich')return {
            dx:-3*a+6*c,dy:4*a-8*b,near:[-29*b+10*c,9*a-3*c],far:[5*b,-9*a+6*c]};
          if(t==='ghost')return {
            dx:-6*a+8*b,dy:4*a-9*b+4*c,near:[-32*b,10*a-4*b],far:[8*c,-11*b]};
          if(t==='shade')return {
            dx:-8*a+10*b,dy:10*a-3*b+4*c,near:[-19*a+10*b,9*a+8*c],far:[-5*a+6*b,-6*a+5*c]};
          return {dx:-3*a+6*c,dy:4*a-3*b,near:[-16*a,8*a+4*c],far:[0,-6*b]};
        case 'aura':{
          const d=sin(phase), s=cos(phase);
          return {dx:3*d,dy:4*s,near:[-23+4*s,4*d],far:[3*s,-4*d]};
        }
        case 'rally':
          return {dx:5*a-6*b,dy:7*a-6*b,near:[-7*c,6*a-5*c],far:[4*a+7*b,7*a-11*b]};
        case 'repair':
          return {dx:-6*a+5*b,dy:-10*a+4*b,near:[2,2*abs(sin(phase))],far:[-8*a+3*b,-16*a+5*b]};
        case 'archery':
          return {dx:3*a-5*c,dy:5*a-3*b,near:[-5*a-3*b,-3*a],far:[4*b,-3*a]};
        case 'rejoin':{
          const loose=1-beat/11;
          return {dx:9*loose-5*b,dy:10*loose-8*b,near:[-20*loose-12*b,13*loose],far:[4*b,15*loose-10*b]};
        }
        case 'block':
          return {dx:5*a-2*b,dy:5*b,near:[8*a+5*c,-4*a],far:[-5*a,-8*b]};
        case 'eat':
          return {dx:-4*a+6*b,dy:6*a-3*b+3*c,near:[5*b,-7*b],far:[6*(1-b),9*(1-b)]};
        case 'throw':
          return {dx:-4*a+3*b,dy:4*a-3*b+3*c,near:[-4*a,2*c],far:[-4*b,4*a]};
        case 'attack':
          if(t==='ogre')return {
            dx:-5*a+3*c,dy:-5*a+7*c,near:[-4*a+11*b,-4*a+5*c],far:[-6*a,-10*a+4*c]};
          if(t==='demon')return {
            dx:-5*a+4*b,dy:5*a-6*b+6*c,near:[-6*b,-12*a-5*b],far:[-4*a+2*b,-5*a+4*c]};
          if(t==='zombie')return {
            dx:-7*a+4*b,dy:4*a-7*b+5*c,near:[4*a+24*c,-14*b],far:[6*b,-7*c]};
          if(t==='skeleton')return {
            dx:-4*a+2*c,dy:6*a-4*b,near:[4*a-6*b,-5*b],far:[-4*a+3*b,-6*a]};
          if(t==='goblin')return {
            dx:-6*a+4*b,dy:8*a-7*b+4*c,near:[-6*b,-8*a],far:[-5*a+2*b,4*a-3*b]};
          return {dx:-3*a+2*c,dy:4*a-4*b,near:[-5*b,-4*a],far:[-3*a,-4*a]};
      }
      return null;
    }

    function humanoid(t,v,f,gear,pose,phase,q,blink,weak,level,drive,beat,boss){
      const blade=bladeArc[beat];
      const toss=pose==='throw'?tossKeys[beat]:null, wrap=pose==='bandage';
      const fallen=pose==='fallen', down=fallen?min(1,beat/8):0;
      const sit=pose==='sit', cheer=pose==='cheer', social=sit||cheer;
      const inspect=pose==='disarm', chalk=pose==='chalk', rummage=pose==='loot', fuse=pose==='fuse';
      const search=pose==='search';
      const low=inspect||chalk||rummage||fuse||search, occupied=low||toss||wrap||social||fallen;
      const crouch=low||wrap?min(1,beat*.5,(12-beat)*.5):0;
      const look=YD_BOSS_LOOK[boss],[outfit,trim,ownBase]=dress[t]||dress.warrior,base=look?.tool||ownBase;
      const troll=t==='bridgetroll', slag=t==='slaggolem', warden=t==='jailer', fresh=!!YD_NEW_MON[t];
      const hulk=t==='ogre'||troll||slag;
      const giant=hulk||t==='demon', elf=/^(goblin|shaman|sapper|warlord|archer|ogre|hoarder|bridgetroll)$/.test(t);
      const dead=t==='skeleton'||t==='lich', fiend=t==='imp'||t==='demon';
      const airy=t==='ghost'||t==='shade'||t==='mourner', tail=t==='siren', float=airy||tail||t==='lich'||t==='mara';
      const human=!elf&&!dead&&!fiend&&!float&&!fresh&&t!=='zombie';
      const helm=/^(paladin|warrior|warlord)$/.test(t);
      const hood=/^(ranger|cultist|thief|lich|shade|ghost)$/.test(t);
      const robe=/^(priest|mage|shaman|lich|cultist|alchemist)$/.test(t);
      const plate=gear.armor?(temper[t]||S):helm?t==='paladin'?G:S:warden?steel:null;
      const design=look?look.design(colors):order[t]?livery(t,v):null;
      const cloth=design?design[1]:colors[outfit], accent=design?design[0]:colors[v===0?trim:altTrim[(t.charCodeAt(1)+v*2)%altTrim.length]];
      const skin=fresh?ydNewSkin(t,v,colors):dead?B:airy?D:tail?colors.mist:t==='zombie'?colors.rot:t==='ogre'?(v%2?colors.moss:colors.olive):
        fiend?[colors.rust,garnet,colors.rust,colors.rust][v]:
        elf?[colors.moss,colors.olive,colors.olive,colors.ash][v]:[colors.pale,colors.umber,colors.pale,colors.pale][v];
      const hair=tail?[colors.pine,colors.iris,colors.mist,V][v]:[K,colors.wheat,colors.copper,S][v];
      const magic=design?design[3]:fiend?ember:t==='priest'?G[4]:dead||t==='mage'?0xd6acff:mint;
      const sleep=pose==='sleep',rest=pose==='rest'||sleep||sit;
      const panic=pose==='panic',hurt=pose==='hurt'||fallen,work=pose==='work'||pose==='repair'||pose==='equip'||low;
      const flourish=pose==='rally',mend=pose==='repair',busy=pose==='equip',aid=pose==='help';
      const captive=pose==='caged',talk=pose==='talk',aura=pose==='aura',rejoin=pose==='rejoin';
      const eating=pose==='eat'||pose==='drink'||pose==='tonic', cast=pose==='cast'||aura||pose==='blink'||rejoin;
      const shoot=pose==='archery'||(pose==='attack'&&base==='bow'), guard=pose==='block';
      const strike=pose==='attack'&&!shoot, dodge=pose==='dodge';
      const steal=pose==='steal',carry=pose==='carry'||pose==='haul';
      const running=pose==='run'||panic,braking=pose==='brake';
      const gait=R(phase*4/PI)&7, weight=drive*.25;
      const walk=running||pose==='walk'||pose==='haul';
      // A plate wearer takes the blow in the knees. A lighter fighter
      // recoils through the shoulders and throws from a lower stance.
      const heavy=t==='warrior'||t==='paladin'||giant||warden||t==='warlord';
      const quick=t==='thief'||t==='ranger'||t==='goblin'||t==='imp';
      const impact=guard||hurt?[0,.16,.51,.89,1,.95,.66,.28,.05,-.07,-.04,0][beat]:0;
      const windup=toss?max(0,1-abs(beat-3)/2):0;
      const fold=toss?toss[1]+R((quick?4:heavy?2:0)*windup):low||wrap?R((search?7:wrap?11:16)*crouch):sit?14:cheer?R(5-8*q):
        sleep?24:rest?19:busy?3:work?15:dodge?8:guard||hurt?R(impact*(heavy?7:4)):rejoin?R(12*(1-q)):0;
      const slouch=t==='zombie'?8:t==='ogre'?3:elf&&!giant?3:weak?3:0;
      const breath=R(sin(phase)),swing=walk?sin(phase):0, step=walk?cos(phase):0;
      const bob=running?R(hipArc[gait%4]*weight):walk?-R(abs(step)*3):breath;
      const wave=running?R(4*sin(phase-.75)):strike?R(2*cos(phase)+q*2):R(cos(phase)*2);
      // Class build lives in joint positions, not in a stretch of the final
      // sprite. Hand-held items, actions and floor anchors retain their size.
      const rogue=t==='thief', berserker=t==='barbarian';
      const width=giant?(hulk?slag?13:14:12):warden?10:rogue?4:berserker?11:t==='warrior'?9:t==='paladin'||t==='warlord'?8:
        t==='cook'?10:t==='bard'||t==='mage'||t==='chronicler'?5:f?5:6;
      const poised=t==='noble'?-4:t==='chronicler'?5:rogue?9:t==='ranger'?4:berserker?3:t==='mage'||t==='priest'||t==='bard'?-2:t==='alchemist'?4:0;
      const gesture=!design&&monsterGesture(t,pose,beat,phase);
      const pitch=(running?5+weight*5+cos(phase*2)*1.5:braking?poised-7*weight:walk?3:poised)+(gesture?.dx||0);
      const motion=design&&ydHeroGesture(t,pose,beat,gear.power);
      const lean=R(pitch+slouch+(motion?.lean||0)+(toss?toss[0]+(quick?-3:heavy?2:0)*windup:low?9*crouch:wrap?4*crouch:sit?-3:cheer?2-5*q:
        steal?2+wave*2:carry?-2:strike?q*8:sleep?5:work?7:hurt?-impact*(heavy?4:quick?10:7):guard?-impact*(heavy?3:6):dodge?-8:0));
      const load=(braking?R(4*weight):strike?R(3*abs(q)):0)+R(gesture?.dy||0);
      const stanceDrop=rogue?(rest||occupied?3:walk?6:8):berserker?-2:t==='alchemist'?3:t==='priest'||t==='paladin'?-2:0;
      const waist=34+fold+(running?bob:min(0,bob))+slouch+load+stanceDrop+(motion?.drop||0);
      const chest=waist-(rogue?14:berserker?22:giant?18:19)+(running?1:max(0,bob))+slouch+(sleep?3:0);
      const neck=chest-2, head=neck-12+(motion?.headY||0)+(low||wrap?R(4*crouch):cheer?-R(2*q):eating?1+breath:sleep?4:weak?2:0);
      const hx=lean+(motion?.headX||0)+(elf||weak?3:1)+(low||wrap?R(3*crouch):eating?2:0);
      // Back layer: tails, membranes and cloth all have their own lag.
      if(fiend)for(const d of [-1,1]){
        at(lean,chest,d);const w=sleep?15:giant?31:26, y=sleep?8:-10+wave*3;
        poly(K[0],3,7,11,y,w-6,y-7,w,y-3,w-4,2,w,17,w-9,11,w-14,21,6,14);
        poly(skin[1],6,5,13,y+1,w-4,y-4,w-6,1,w-2,13,w-11,9,w-14,17,7,11);
        line(skin[3],5,4,13,y,2);line(skin[2],13,y,w-6,y-6,2);
        line(K[1],14,y,w-11,10,2);line(K[1],14,y,w-3,13,2);
        poly(B[3],10,y,12,y-5,14,y+1);
      }
      if(fiend||tail){
        at();const end=sleep?-10:-19-wave;
        link(skin,0,waist,-9,57,7,4,1);link(skin,-9,57,end,54+wave,4,1,1);
        if(fiend)poly(skin[2],end,56+wave,end-5,44+wave,end+4,50+wave);
        else {
          poly(hair[2],end+3,53,end-10,46,end-8,56,end-12,63,end+1,58);
          line(hair[4],end,55,end-9,49);line(hair[3],end,56,end-9,61);
          for(let i=0;i<4;i++)line(skin[3],-7-i,42+3*i,1-i,44+3*i);
        }
      }
      if(fresh)ydNewDress(t,true,v,lean,chest,phase,pose,blink,beat,q,ornament);
      else if(!design)retinue(t,true,lean,chest,phase,pose,skin);
      const honours=look?ydBossLook(heroInk,boss,pose,phase,wave):design&&ydHeroLevel(heroInk,t,level,boss,pose,phase,wave,design);
      if(design){
        if(honours.rank)train(t,lean,chest,head,waist,running?2:walk,wave,v,phase);
      }
      else if((!fiend&&!hulk&&t!=='hoarder'&&t!=='sapper'&&t!=='zombie'&&t!=='skeleton')||t==='demon') {
        at();const end=-width-(walk?18:7)-wave,yy=min(62,waist+(robe||float?24:14)+wave);
        const fabric=airy?cloth:tail?hair:accent;
        poly(fabric[0],lean-width,chest-1,lean+4,chest+1,7,yy-3,-5,yy,end+4,yy-1,end,yy-7);
        poly(fabric[1],lean-width,chest,lean,chest,-3,yy-4,end+4,yy-2,end,yy-8);
        poly(fabric[2],lean-width,chest,lean-4,chest,end+9,yy-12,end+10,yy-3,end+4,yy-7);
        line(fabric[3],lean-width,chest,end+2,yy-9);
        if(!airy)line(fabric[3],end+3,yy-5,-7,yy-2);
      }
      at();
      if(design)honours.back(lean,chest);
      if(design)honours.outline(lean,chest,waist,walk,rest);
      if(base==='bow'){
        link(L,-width,waist,-width-6,chest+4,3,5,1);
        for(let i=0;i<3;i++){const x=-width-3-3*i;line(G[2],x+4,chest+7,x,chest-i-2,2);line(B[3],x,chest-3-i,x-1,chest-6-i,3);}
      }
      if(t==='sapper'||t==='alchemist'){
        box(L[1],lean-15,chest,11,20);box(L[2],lean-14,chest+2,9,15);
        for(let i=0;i<2;i++)box(G[2],lean-15,chest+4+i*10,10,2);
        if(t==='sapper')bomb(lean-11,chest+2);else potion(lean-12,chest+3,0x6bb18f);
      }
      if(gear.crowbar&&!work){tool('bar',lean-width-4,chest+9,-.35);at();}
      // Knees bend before the gait swaps the supporting foot.
      let bootX=0,bootY=0;
      function leg(d){
        const hip=d*(giant||berserker?5:rogue?2:3), key=stride[(gait+(d>0?0:4))%8];
        const stance=toss?10:sit?5:rest?11:work?9:guard?8:walk?2:giant?10:design?design[5]:6;
        const prowl=rogue&&!walk&&!occupied&&!rest;
        const x0=d*(stance+(rogue?9:11)*swing)+(sit?12:rest?6:prowl?-3:0)+(motion&&d>0?motion.step:0);
        const y0=62-(walk?R(max(0,d*step)*7):motion&&d>0?motion.lift:0);
        // The nearer heel slides forward, the far knee folds toward
        // the hip. Leave the class-specific boots on both feet.
        const ankle=fallen?R(x0+down*(d<0?5:3)):running?R(x0+(key[0]-x0)*weight):braking?R(x0+d*6*weight):strike?R(x0+d*4*q):R(x0);
        const y=fallen?y0-R(d>0?down*(9+v):0):running?R(y0+(key[1]-y0)*weight):y0;
        const kneeY=running?key[3]+(rogue?4:0):prowl?(d>0?44:54):sit?47+d*2:rest?51:low||wrap?R(47+(d<0?14:-2)*crouch):
          work?(d<0?61:46):R((waist+y)*.5)-max(0,d*step)*4;
        const knee=fallen?R((hip+ankle)*.5+(d>0?10:-3)*down):prowl?(d>0?13:-4):running?key[2]:sit?13+d*4:R((hip+ankle)*.5)+2+
          (rest?7:low||wrap?R((d>0?7:-3)*crouch):work?(d>0?7:-3):R(max(0,d*step)*5));
        const trousers=dead?B:(hulk||fiend?skin:D), boot=gear.boots?(temper[t]||G):plate||L;
        const a=giant?(hulk?6:5):dead||rogue?2:berserker||t==='warrior'?4:3;
        link(trousers,hip,waist,knee,kneeY,a+1,a,d<0?0:1);
        link(dead?B:boot,knee,kneeY,ankle,y,a,a-1,d<0?0:1);
        if(dead){oval(B[2],knee,kneeY,2,2);line(B[3],ankle-1,y,knee-2,kneeY);}
        else {
          oval(boot[1],knee,kneeY+1,a,a-1);line(boot[3],knee-2,kneeY-1,knee+2,kneeY-1,2);
          if(gear.boots&&design){
            anklet(t,gear.boots,ankle,y-6,d);
            line(gear.bootsDark?S[1]:G[3],ankle-3,y-3,ankle+2,y-2,2);
          }
        }
        poly(dead?B[1]:boot[0],ankle-a,y-2,ankle+2,y-2,ankle+6,y+1,ankle+6,y+4,ankle-a,y+4);
        line(dead?B[3]:boot[2],ankle,y,ankle+4,y+1,2);
        if(plate||gear.boots)box(boot[4],ankle+3,y,2);
        if(t==='demon'){
          link(K,knee,kneeY,ankle-d*3,y-3,5,3,1);
          link(garnet,ankle-d*3,y-5,ankle+2,y,3,4,0);
          poly(K[0],ankle-6,y-2,ankle+4,y-4,ankle+10,y+4,ankle-6,y+4);
          line(garnet[3],ankle+1,y-3,ankle+6,y+3,2);
          line(ember,ankle-3,y+3,ankle+8,y+3);
          line(ink,ankle+3,y+3,ankle+1,y);
        }
        if(slag){
          poly(K[0],ankle-7,y-5,ankle+4,y-6,ankle+9,y+4,ankle-8,y+4);poly(K[2],ankle-6,y-5,ankle+3,y-5,ankle+5,y-1,ankle-6,y);
          line(ember,ankle-5,y+2,ankle,y+1);line(ember,ankle,y+1,ankle+5,y+3);line(garnet[4],knee-3,kneeY,knee+3,kneeY-1,2);
        }
        if(t==='ogre'||troll){
          oval(skin[1],ankle+1,y,8,4);
          for(let i=0;i<3;i++){oval(skin[2],ankle+i*4-1,y+1,2,3);box(B[2],ankle+i*4-2,y+2,2);}
        }
        if(d>0){bootX=ankle;bootY=y-2;}
      }
      if(!float){leg(1);leg(-1);}
      if(float&&!tail){
        for(let i=-2;i<=2;i++){
          const x=4*i,yy=min(65,62-abs(i)*4+R(sin(phase+i)*3));
          poly(cloth[i%2?1:2],x-5,waist-5,x+6,waist-5,x+wave,yy-7,x+wave-5,yy+1,x-3,yy-6);
          line(cloth[3],x-4,waist+1,x+wave-4,yy-5);
        }
      }
      // The near shoulder and free hand carry the secondary class read, even
      // when the weapon hand is occupied with food or the Heart.
      function finery(s,u,x,y){
        at(s,u);
        if(t==='noble'||t==='cook'||t==='chronicler'){
          if(t==='noble'){
            for(let i=0;i<5;i++){
              const a=-10+i*3,b=3-i;
              oval(B[2],a,b,3,4);oval(B[4],a,b-1,3,3);box(ink,a-2,b+1);
            }
            line(G[3],-11,6,1,3,2);gem(garnet[4],0,3,2);
          }
          if(carry||steal||eating||work||guard||panic||rest||occupied||gear.lantern&&!motion?.signature)return;
          at(x,y);
          if(t==='noble'){
            // Heraldic shield with a gilt chevron and a three-point coronet.
            poly(G[1],-15,-9,-6,-12,4,-9,4,5,0,11,-5,14,-13,9,-15,3);
            poly(G[3],-14,-8,-6,-11,3,-8,3,4,-1,10,-5,13,-12,8,-14,2);
            poly(garnet[2],-12,-7,-6,-9,1,-7,1,4,-5,11,-11,7,-12,3);
            poly(plum[1],-5,-8,1,-7,1,4,-5,11);
            line(G[4],-11,5,-5,1,2);line(G[4],-5,1,0,5,2);
            poly(G[3],-10,-5,-7,-3,-5,-7,-3,-3,-1,-5,-3,-1,-9,-1);
            gem(G[3],-5,6,1);
            if(motion?.signature&&beat>=4&&beat<10)gleam(G[4],-5,-7,1+R(3*motion.push));
          }else if(t==='cook'){
            // A blackened kettle suspended from the wrist.
            ring(S[3],-6,5,9,10);
            oval(ink,-6,10,12,9);oval(S[1],-6,10,11,8);
            oval(colors.copper[2],-6,9,10,6);oval(colors.copper[3],-2,9,5,5);
            oval(G[2],-6,5,12,4);oval(K[1],-6,5,10,3);oval(jade[3],-6,6,8,2);
            box(G[4],-2,9,3,2);box(garnet[4],-9,5,3,2);
            if(motion?.signature){
              for(let i=0;i<3;i++){
                const w=(beat*2+5*i)%15,a=-12+5*i+R(sin(w*.45));
                line(B[3],a,2-w,a+1,-1-w);box(B[4],a,-1-w);
              }
            }
          }else if(motion?.page>.45){
            // The manuscript opens only for an entry.
            for(const d of [-1,1]){
              poly(L[1],0,-6,16*d,-10,17*d,6,0,9);
              poly(G[2],0,-5,15*d,-9,16*d,5,0,8);
              poly(B[4],0,-6,14*d,-9,14*d,3,0,7);
              for(let j=0;j<3;j++){
                const end=d<0?11:Math.min(11,Math.max(0,beat-2-j*3)*4);
                if(end>2)line(K[2],3*d,j*3-4,end*d,j*3-6);
              }
            }
            line(garnet[3],0,1,1,12,2);box(G[4],0,11,3);
          }else{
            // Leather folio with deckled edges and a brass spine.
            poly(K[0],-17,-10,2,-7,3,11,-17,8);
            poly(B[3],-16,-9,2,-6,2,9,-16,6);
            poly(L[1],-17,-8,0,-5,0,11,-17,8);
            poly(colors.copper[2],-16,-7,-2,-4,-2,9,-16,7);
            line(G[3],-14,-6,-14,7,2);line(G[3],-16,3,-2,5);
            gem(G[2],-8,1,4);gem(opal[4],-8,1,2);
            line(garnet[3],-5,8,-4,14,2);box(G[4],-5,14,3);
          }
          return;
        }
        if(t==='warrior'||t==='paladin'){
          const metal=gear.armor?plate:t==='warrior'?steel:G;
          for(let i=2;i>=0;i--){
            const d=i*3;
            poly(metal[0],-8,d+3,-5,d-4,2,d-6,5,d,3,d+4,-3,d+2);
            poly(metal[2],-7,d+2,-4,d-4,1,d-5,4,d,1,d+2,-3,d);
            line(metal[4],-5,d-3,1,d-5);
            line(G[2],-7,d+2,-3,d);box(G[4],-5,d+1);
          }
          if(t==='warrior'){
            poly(steel[2],-5,-2,-11,-10,-3,-5,-5,-10,2,-4,0,1);
            line(S[3],-11,-10,-5,-3);line(S[3],-5,-10,0,-4);
            gem(garnet[4],0,0,1);
          }
        }else if(t==='barbarian'){
          // Monster's jaw over the bare shoulder, paired with a cut hide glove.
          poly(B[1],-9,3,-8,-4,-1,-8,4,-3,6,3,2,7,-4,0);
          poly(B[3],-8,1,-7,-4,-2,-7,4,-3,5,3,-1,1);
          poly(ink,-2,-4,3,-1,1,1,-3,-1);
          box(ember,0,-1);line(B[4],-6,-4,-2,-6);
          for(let i=0;i<3;i++)poly(B[4],-5+i*4,1,-2+i*4,2,-5+i*4,6);
          line(garnet[2],-3,9,-7,12,2);
          line(K[1],x-s,y-u-5,x-s-1,y-u-2,4);
        }else if(t==='thief'||t==='ranger'){
          for(let i=rogue?0:2;i>=0;i--){
            const d=i*3,p=t==='thief'?opal:jade;
            poly(p[1],2,0,-3,d-3,-11-d/3,d+5,-1,d+3);
            poly(p[2],1,0,-4,d-3,-10,d+4,-2,d+1);
            line(p[3],-1,d-2,-9,d+3);
          }
          gem(magic,-2,-1,2);
          if(rogue&&!carry&&!steal&&!cast&&!eating&&!work&&!guard&&!panic&&!rest&&!occupied){
            at(x,y);poly(steel[2],-2,0,-3,4,-15,8,-9,3);
            line(opal[4],-2,4,-14,8);line(G[2],-4,-2,-1,6,2);
          }
        }else if(t==='mage'||t==='priest'){
          const m=t==='priest'?vellum:midnight;
          poly(m[1],-8,13,-4,-5,2,-3,4,10,1,7,0,14,-4,9);
          poly(m[2],-6,9,-5,-4,2,-2,-1,8,-3,4);
          line(G[3],-5,-3,-2,-4);line(G[2],-6,8,-3,6);
          gem(magic,-2,0,2);
          if(t==='priest'&&!carry&&!steal&&!cast&&!eating&&!work&&!guard&&!panic&&!rest&&!occupied&&!gear.lantern){
            at(x,y);const a=-6+wave;
            line(G[3],0,0,a-3,12);line(G[2],0,0,a+3,12);
            poly(G[1],a-5,13,a,9,a+5,13,a,20);
            line(G[3],a-4,13,a+4,13,2);gem(magic,a,14,2);
            line(G[3],a,17,a,20);gleam(G[4],a+wave,8,1);
          }
        }else if(t==='bard'){
          poly(plum[1],-8,12,-4,-5,2,-3,3,8,-1,6,-5,10);
          for(let i=0;i<3;i++)line(garnet[i+1],-5+i*2,-2,-8+i*3,6,2);
          line(G[3],-8,6,1,3);gem(B[3],-4,-2,2);
          if(!carry&&!steal&&!cast&&!eating&&!work&&!guard&&!panic&&!rest&&!occupied){
            // Score sheets tied to a duelling sabre.
            at(x,y);line(G[3],3,0,-4,2,2);line(steel[4],-4,2,-20,17);
            line(G[2],-6,-2,1,6,2);line(V[3],3,1,0,10+wave,2);
          }
        }else if(t==='alchemist'){
          poly(G[1],-7,1,-4,-4,2,-3,3,4,-6,5);
          line(G[3],-6,1,0,-3);oval(ink,-2,1,3);ring(G[3],-2,1,3);box(jade[4],-3,0,2,2);
          line(G[2],-6,5,-5,9,2);
        }else if(t==='cultist'){
          for(let i=0;i<3;i++){
            const l=i*3;
            poly(garnet[1],1,-3,-10,l-5,-7,l,-10,l+5,2,l);
            line(garnet[3],-8,l-4,1,l,2);
          }
          gem(G[3],-3,0,2);
          if(!carry&&!steal&&!cast&&!eating&&!work&&!guard&&!panic&&!rest&&!occupied){
            at(x-4,y);const d=-7+wave;
            gem(garnet[3],-6,d,4);gleam(garnet[4],-7,d,2);
            box(garnet[3],-6,d+6);box(garnet[4],-5,d+9);
          }
        }
        at();
      }
      function sigilShield(x,y){
        at(x-2,y-2);
        if(t==='warrior'){
          poly(ink,-9,-8,-4,-13,4,-9,8,-10,7,7,-3,15,-8,6);
          poly(steel[3],-8,-7,-4,-11,3,-8,7,-9,6,6,-3,13,-7,5);
          poly(steel[1],-6,-6,-3,-9,4,-6,4,5,-3,10,-6,4);
          poly(steel[0],-3,-9,4,-6,4,5,-3,10);
          line(S[4],-7,-7,-4,-10);line(G[2],-5,4,-3,10);
          poly(garnet[3],-6,-6,-1,-2,3,-7,1,-1,-3,8,-4,0);
          line(G[4],-2,-5,-2,5);gem(garnet[4],-2,0,2);
        }else{
          poly(G[2],-10,-12,-6,-10,0,-16,6,-10,9,-13,8,7,0,17,-8,8);
          poly(G[4],-9,-10,-5,-8,0,-14,5,-8,8,-10,7,7,0,14,-7,7);
          poly(opal[1],-7,-8,-4,-7,0,-11,4,-7,6,-8,5,6,0,12,-5,6);
          for(let i=-1;i<2;i++){
            const u=3*i;
            line(G[3],u,-8+3*abs(i),u,9-4*abs(i),i?1:2);
            line(G[3],u-1,-3,u+1,-3,2);
          }
          gem(0x9adde0,0,-3,2);
        }
      }

      // The weapon arm is behind the torso in three-quarter view. The other
      // reaches across it to nock an arrow, shield, mend or pass an item.
      function arm(d) {
        const far=d===1;
        const shoulder=lean+d*width, upper=chest+2;
        let x=shoulder+d*(far?6:1)-R(d*swing*7),y=chest+17+breath;
        if(airy){x=shoulder+13;y=chest+6+wave;}
        if(t==='zombie'){x=shoulder+(far?21:8)+d*wave;y=chest+(far?-3:20)+d*wave;}
        if(far&&base==='bow')x+=2;
        if(far&&!design&&/^(shaman|lich|siren|warlord|archer|demon|jailer|mara|hoarder|bridgetroll)$/.test(t))x+=t==='mara'?9:t==='hoarder'?8:5;
        if(t==='ghost')y=chest+3+d*wave*2;
        if(design){
          if(far)x+=t==='bard'?-3:t==='mage'||t==='priest'?10:3;
          else if(t==='thief'||t==='barbarian')x-=4;
          if(far&&t==='priest')y-=4;
          if(far&&t==='mage')y-=6;
          if(rogue){y-=far?5:8;x+=far?0:-6;}
          if(t==='bard'&&far)y-=4;
          if(t==='ranger'&&far){x+=4;y-=4;}
          if(t==='noble'||t==='cook'||t==='chronicler'){
            x+=far?4:-5;
            y-=far?(t==='noble'?10:5):t==='chronicler'?4:0;
          }
          if(berserker)y-=far?5:0;
        }
        if(running&&!panic){
          const pump=d*armArc[gait]*weight;
          x=shoulder+R(5-12*pump);y=chest+R(11+6*pump);
        }
        if(toss){
          // Every class reaches the shared projectile release point on beat five.
          x=lean+(far?toss[4]:toss[2])+R((far?2:quick?-4:0)*windup);
          y=chest+(far?toss[5]:toss[3])+R((heavy?-5:quick?6:0)*windup);
        }
        else if(wrap){x=lean+(far?13:wrapKeys[beat][0]);y=chest+(far?11:wrapKeys[beat][1]);}
        else if(cheer){
          // A staggered double fist-pump. The raised elbow leads the wrist.
          x=lean+d*(width+6+R(3*sin(phase)));y=chest+14-R(25*q)+d*wave;
        }
        else if(sit){x=lean+(far?15:4)+wave;y=chest+(far?13:14)+d*breath;}
        else if(search){
          x=lean+(far?14:7)+d*wave*2;
          y=chest+(far?7:13)+R(d*4*sin(phase));
        }
        else if(low){
          const probe=R(3*sin(phase*2)), pull=R(10*max(0,(beat-7)/4));
          x=lean+(far?14:chalk?2+beat:inspect?6+probe:rummage?9-pull:8);
          y=chest+(far?18:chalk?22+breath:inspect?16+wave:rummage?19-pull:16+R(5*q));
        }
        else if(steal){x=lean+12+wave+d*3; y=chest+3-wave+d*2;}
        else if(carry){x=lean+10+d*3; y=chest+11+d;}
        else if(shoot){x=far?lean+19:lean+12-9*q;y=chest+2;}
        else if(panic){x=shoulder+d*8;y=chest-9+d*wave;}
        else if(rest){x=lean+d*6+5;y=chest+14;}
        else if(busy){x=lean+d*3; y=chest+13-R(7*q)+d;}
        else if(mend){x=lean+8+d*5;y=chest+(far?9+R(9*q):17)+d*wave;}
        else if(work){x=lean+11+d*4;y=chest+16+d*wave;}
        else if(captive){x=lean+6+d*6+wave; y=chest+4+d;}
        else if(talk&&far){x=lean+14;y=chest+8+wave*2;}
        else if(aid){x=lean+10+d*3+R(4*q);y=chest+8-R(q*5)+d;}
        else if(flourish&&t==='bard'){x=lean+(far?9:2);y=chest+(far?11:15+wave);}
        else if(flourish){x=lean+d*12;y=chest+(far?9:5)-R((far?7:13)*q);}
        else if(cast&&tail){x=lean+(far?13:8);y=chest+(far?8:6+wave*2);}
        else if(eating&&far){x=hx+9;y=head+13+breath;}
        else if(fallen){
          // The leading forearm reaches the floor one beat before the
          // trailing hand settles. Avoid a rigid rotated standing pose.
          const drop=min(1,max(0,(beat-(far?3:5))/5));
          x=shoulder+d*R(9+drop*(far?1+v:5));
          y=chest+R(8+drop*(far?8:-10+v));
        }
        else if(hurt||dodge){x=shoulder+d*9;y=chest+7+wave;}
        else if(guard&&!far){x=lean+6+q*7-impact*4;y=chest+12-q*6-impact*(heavy?5:3);}
        else if(strike&&far){x=lean+min(17,width+9)+q*4;y=chest+5+q*(q<0?19:6)-6*sin(PI*max(0,q));}
        else if(strike){x=shoulder-5;y=chest+12;}
        else if(cast&&!far){x=lean+(design?9:13);y=chest+3-9*q;}
        else if(cast&&far){x=lean+14;y=chest+6-5*q;}
        if(gesture){
          const wrist=far?gesture.far:gesture.near;
          x+=R(wrist[0]);y+=R(wrist[1]);
        }
        if(motion){
          const wrist=far?motion.far:motion.near;
          x=lean+wrist[0];y=chest+wrist[1];
          if(far&&eating){
            // Grip follows the vessel as its neck turns at the mouth.
            const tilt=motion.tilt, f=motion.sip;
            x=R(x+(hx+(pose==='eat'?10:13)-x)*f);
            y=R(y+(head+11-tilt*7-y)*f);
          }
        }
        const elbow=R((shoulder+x)*.5)+(running?-7:far?2:toss&&beat<5?-6:-4)-R((x-shoulder)*.13);
        const mid=R((upper+y)*.5)+((panic||(eating&&far)||cast||shoot||strike||carry||steal)?5:3);
        const a=giant?(hulk?6:5):dead||rogue?2:berserker?5:t==='warrior'?4:3;
        const armSkin=dead||fiend||elf&&t!=='hoarder'||t==='barbarian'||t==='zombie'||tail||slag||t==='mara';
        const sleeve=armSkin?skin:cloth, bracer=plate||(!armSkin&&robe?cloth:dead||tail||airy?skin:L);
        at();
        link(sleeve,shoulder,upper,elbow,mid,a+1,a,far?0:1);
        link(bracer,elbow,mid,x,y,a,robe?4:a-1,far?0:1);
        if(plate){
          oval(plate[0],shoulder,upper,a+2,a);
          oval(plate[2],shoulder,upper-1,a+1,a);
          line(plate[4],shoulder-2,upper-a,shoulder+2,upper-a,2);
          line(G[3],shoulder-3,upper+1,shoulder+3,upper+1);
          if(gear.armor)gem(G[4],shoulder,upper,1);
        }
        if(!far&&design){
          finery(shoulder,upper,x,y);
          if(gear.armor)pauldron(t,shoulder,upper,gear.armor,level);
        }
        if(far&&!occupied&&!carry&&!steal&&!rest&&!eating&&!hurt&&!panic&&!captive&&!talk&&!aid&&!busy){
          if(mend){
            const u=x+6,v=y-7+R(q*10);
            line(L[2],x,y,u,v,3);line(G[3],x,y-1,u,v-1);
            line(S[1],u-4,v,u+4,v,5);line(S[3],u-3,v-2,u+4,v-2,2);
            if(q>.65){gleam(ember,u+4,v+4,2);box(B[4],u+7,v+1);}
          }else{
          const angle=work?1.31:strike?(motion?.arc??(.32+1.29*blade)):shoot?0:guard?-.27:(design?design[4]:.16)+(motion?.angle||0)+wave*.025-(running?armArc[gait]*.32:swing*.08);
          tool(work?(gear.crowbar?'bar':'dagger'):base,x,y,angle,q,gear.weapon,magic,phase,shoot,work||look?.tool?null:design?t:null,
            t==='ranger'&&pose==='archery'&&beat>=6,motion);
          if(design&&gear.weapon&&!work&&!look?.tool)smith(t,x,y,angle,gear.weapon,level,phase);
          }
        }
        at();oval(ink,x,y,3);oval(plate?plate[2]:skin[2],x,y,2);box(skin[4],x,y-1,2);
        if(t==='zombie'&&!eating){
          // One long reach, one limp hand with broken fingers.
          for(let i=-1;i<=1;i++){
            const u=x+(far?7:i*3),z=y+(far?i*3:6+i);
            line(skin[2],x+i,y+i,u,z,2);line(B[3],u,z,u+1,z+2);
          }
        }
        if(!far&&toss){
          if(beat<5)parcel(gear.toss,x,y-3);
          else if(beat===5||beat===6){
            line(skin[3],x,y-1,x+5,y-3,2);line(skin[2],x,y+1,x+4,y+2,2);
            line(B[3],x-9,y-6,x-2,y-4);line(B[2],x-7,y-8,x-4,y-7);
          }
        }
        if(!far&&wrap){
          const u=lean+13,v=chest+11;
          // The bandaged wrist stays put while the roll circles it twice.
          line(B[1],u,v,x,y,5);line(B[3],u,v-1,x,y-1,3);
          if(beat>=3){
            box(B[2],u-4,v-3,9,7);box(B[4],u-4,v-3,9,5);
            line(B[1],u-3,v-3,u,v+3);line(B[1],u,v-3,u+3,v+3);
          }
          oval(ink,x,y,5);oval(B[3],x,y,4);oval(B[4],x,y-1,3);
          oval(V[2],x-1,y-1,1);oval(V[2],x+1,y-1,1);
          poly(V[2],x-2,y,x+2,y,x,y+3);
          if(beat===9||beat===10)gleam(mint,u+5,v-6,3);
        }
        if(!far&&search){
          line(skin[3],x,y,x+6,y-2,2);line(skin[2],x,y+1,x+5,y+2,2);
        }else if(!far&&inspect){
          // Crossed picks pinch into the mechanism. A crowbar changes the
          // silhouette without replacing the trap's own progress indicator.
          const u=lean+15,v=chest+25;
          line(ink,x,y,u,v,4);line(S[3],x,y,u,v,2);line(G[2],x-3,y-3,x+2,y+2,3);
          if(gear.crowbar){line(S[2],u,v,u+5,v-2,3);line(S[4],u,v-1,u+4,v-3);}
          else{line(S[2],u,v,u+4,v-9,3);line(S[4],u+1,v-1,u+5,v-9);}
          if(beat>2&&beat<10&&wave>0){gleam(ember,u+2,v-1,2);box(G[4],u+7,v-4,2);}
        }else if(!far&&chalk){
          line(B[1],x,y,x+2,y+6,4);line(B[4],x,y,x+2,y+6,2);
          for(let j=0;j<3;j++)box(B[3],x-j*2,y+5+(beat+j)%3,2);
        }else if(!far&&rummage){
          const u=lean+15,v=chest+22;
          oval(L[0],u,v,8,7);oval(L[2],u,v-1,7,5);
          oval(ink,u,v-5,7,3);line(G[3],u-6,v-3,u+6,v-3,2);gem(G[4],u,v-2,2);
          if(beat>6){poly(B[2],x-3,y,x+3,y-4,x+6,y,x,y+3);gleam(B[4],x+2,y-4,2);}
        }else if(!far&&fuse){
          bomb(x+3,y+1);if(beat>5)gleam(ember,x+7,y-7,3);
        }
        if(far&&eating&&motion){
          const f=motion.sip,tilt=motion.tilt;
          if(pose==='eat'){
            oval(L[0],x-2,y-2,5,4);oval(colors.copper[3],x-2,y-2,4,3);
            line(B[4],x-4,y-4,x-2,y-3,2);line(B[3],x+1,y,x+5,y+2,2);
            if(beat===6||beat===7)box(G[4],x-1,y+4,2);
          }else{
            const a=f*1.48+tilt*.53,dx=-sin(a),dy=-cos(a),u=x+7*dx,w=y+7*dy;
            const color=pose==='tonic'?0x71b4f8:0xdb4b59;
            line(ink,x,y,u,w,5);line(B[3],x,y,u,w,3);
            oval(ink,x,y,5);oval(S[4],x,y,4);oval(color,x,y+1,3);
            line(G[3],u+dy*2,w-dx*2,u-dy*2,w+dx*2,2);
            box(0xf4ffff,x-2,y-2,2,2);
            if(pose==='drink'){
              box(0xfff1c7,x-1,y+1,3,1);box(0xfff1c7,x,y,1,3);
            }
            if(beat===5||beat===6)gleam(B[4],x+4,y-4,2);
          }
        }
        else if(far&&eating){
          if(pose==='drink'||pose==='tonic') potion(x-1,y-2,pose==='tonic'?0x71b4f8:0xdb4b59);
          else { oval(L[1],x-1,y-3,4,3); oval(colors.copper[3],x-2,y-4,3,2);line(B[3],x+1,y-2,x+4,y,2); }
        }
        if(!far&&captive){
          for(let j=0;j<4;j++)ring(S[2],x+j*3,y+1+R(sin(j)),2);
          box(S[3],x-2,y-2,4,2);
        }
        if(!far&&talk){box(B[4],hx+5,head+10,1+abs(wave));}
        if(!far&&busy){
          line(G[3],x,y,x+8,y-2,2);gem(G[4],x+4,y-2,2);gleam(B[4],x+4,y-6,1+R(q*2));
        }
        if(!far&&aid){
          line(mint,x,y-5,x+6,y-5,2);line(mint,x+3,y-8,x+3,y-2,2);
          gleam(B[4],x+8,y-6,1);
        }
        if(!far&&(tail&&cast||t==='bard'&&flourish)){
          for(let j=0;j<3;j++){
            const l=(phase/PI*.5+j/3)%1,n=x+14+R(18*l),w=y-6-R(24*l);
            const c=tail?0xffb3d2:G[4];
            oval(c,n,w,2,1);line(c,n+2,w,n+2,w-5);line(c,n+2,w-5,n+5,w-4);
          }
        }
        if(!far&&flourish&&t==='warlord'){
          for(let j=0;j<3;j++){
            const u=11+j*5;
            line(ember,u,chest-3-j*3,u+5,chest,2);line(ember,u+5,chest,u,chest+3+j*3,2);
          }
        }
        if(!far&&motion&&guard&&gear.power){
          const c=gear.power==='amulet'?G[4]:mint;
          line(G[2],lean+1,chest+6,x,y);
          oval(ink,x,y-2,4);gem(c,x,y-2,3);gleam(B[4],x+2,y-5,1+R(motion.push*2));
        }
        if(!far&&motion&&aid&&t==='alchemist')potion(x+7,y-1,0x55ffae);
        if(!far&&cast&&!tail&&!rejoin&&!motion?.signature) {
          oval(accent[2],x,y-5,4,4);gem(magic,x,y-5,3);
          for(let k=0;k<3;k++)gleam(magic,x+cos(phase+k*2)*8,y-5+sin(phase+k*2)*6,1);
        }
        if(!far&&rejoin){
          for(let j=0;j<4;j++){
            const l=-15+j*10, p=waist+14-R(q*(10+j*3));
            line(B[3],l,p,l+3,p-4,2);box(B[4],l-1,p-1,2);
            gleam(mint,l,p+3,1);
          }
        }
        if(!far&&cast&&t==='shaman'){
          for(let j=0;j<2;j++){
            const z=x+8+j*9,l=y-10-((j*10+R(phase*3))%16);
            line(mint,z-3,l,z+3,l,2);line(mint,z,l-3,z,l+3,2);
          }
        }
        if(!far&&cast&&t==='lich'){
          ring(plum[3],x,y-4,14,9);
          for(let j=0;j<5;j++)gem(magic,x+14*cos(phase+j*1.257),y-4+9*sin(phase+j*1.257),1);
        }
        if(!far&&cast&&airy){
          for(let j=0;j<4;j++){
            const l=(phase/PI*.5+j/4)%1;
            const a=x+4+22*l,w=y-7+5*cos(phase+j);
            line(t==='ghost'?mint:0xd888b9,a,w,a+4,w-2);box(S[3],a+2,w+2);
          }
        }
        if(!far&&cast&&t==='imp'){
          if(pose==='blink'){
            ring(ember,lean,chest+8,18+wave,22,1);ring(garnet[4],lean,chest+8,12,16,2);
          }else for(const j of [0,1])line(ember,x+4+j*4,y-5,x+9+j*4,y-11,2);
        }
        if(!far&&strike&&t==='zombie'){
          for(let j=0;j<4;j++)oval(0xb3ce71,lean+14+j*3,chest+6-R(q*8)+wave*j,j%2+1);
        }
        if(!far&&strike&&t==='demon'){
          for(let j=0;j<4;j++){
            const u=lean+16+6*j,v=chest+11+j*3;
            poly(garnet[3],u,v,u+2,v-5-j*2,u+5,v-1);
            line(ember,u+1,v,u+2,v-j-4);
          }
        }
        if(!far&&!occupied&&!carry&&!steal&&!rest&&!eating&&!shoot&&!cast&&!work&&!aid&&!talk&&!captive&&!flourish&&(helm&&!gear.power||guard&&t==='ogre')){
          if(t==='ogre'){
            at(x,y-2);
            poly(ink,-10,-16,9,-14,11,15,-9,16);
            for(let j=-1;j<2;j++)box(L[2],j*6-2,-13,5,27);
            for(const d of [-1,1]){box(S[2],-9,d*9-1,19,3);box(S[4],-8,d*9-1,4);}
            ring(G[3],0,0,5);gem(G[4],0,0,2);
            at();return;
          }
          if(design&&helm){sigilShield(x,y);at();return;}
          at(x,y-2);
          const edge=t==='paladin'||t==='warlord'?G:S;
          poly(ink,-8,-6,0,-10,7,-6,6,5,0,11,-7,5);
          poly(edge[2],-7,-6,0,-9,6,-6,5,5,0,10,-6,5);
          poly(accent[1],-5,-5,0,-7,4,-5,4,4,0,8,-5,4);
          poly(accent[2],0,-7,4,-5,4,4,0,8);
          line(edge[4],-6,-6,0,-8);line(edge[3],0,-6,0,5,2);
          line(edge[3],-3,-2,3,-2,2);gem(G[4],0,-2,1);
        }
        at();
      }
      arm(1);
      const shell=plate||((elf||fiend)&&t!=='hoarder'&&t!=='shaman'&&t!=='sapper'||t==='barbarian'||tail||slag?skin:cloth);
      at();
      if(robe||helm||t==='barbarian'||elf||t==='zombie'){
        const hem=min(63,waist+(robe?21:10)-(rest?8:0)),e=robe?12:9;
        poly(cloth[0],-6,waist-4,6,waist-4,e,hem-4,5,hem+1,-2,hem-2,-e,hem);
        poly(cloth[2],-3,waist,6,waist,e-2,hem-5,5,hem-2,2,hem-7,-3,hem-3);
        poly(cloth[1],-6,waist,-2,waist,-5,hem-3,-e+2,hem-2);
        line(cloth[3],4,waist+1,e-3,hem-6);
        if(robe||helm) {
          poly(accent[1],0,waist,5,waist,7,hem-4,3,hem-1,0,hem-3);
          line(G[3],5,waist,7,hem-4);
          gem(G[3],3,hem-6,1);
        }
      }
      link(shell,lean,chest+1,0,waist,width+1,rogue?3:berserker?7:5,1);
      if(t==='skeleton'){
        line(B[3],lean+1,chest+1,1,waist,2);
        for(let i=0;i<4;i++){const y=chest+5+3*i; line(ink,lean-4,y,lean+5,y,2);line(B[4],lean-4,y-2,lean+5,y);}
      } else {
        poly(shell[3],lean+1,chest,width+lean,chest+2,lean+width-1,chest+8,lean+2,chest+10);
        poly(shell[2],lean-width,chest+3,lean,chest+4,lean+2,chest+10,lean-width+2,chest+9);
        if(plate){
          line(plate[4],lean+2,chest+3,1,waist-3);
          for(let i=0;i<2;i++){
            const y=waist-3-i*4;
            line(plate[1],-5,y,1,y+1,2);line(plate[3],1,y+1,5,y-1,2);
          }
          if(gear.armor)line(G[4],lean-width,chest+3,lean+3,chest+7,2);
        } else {
          line(L[1],lean-width,chest,4,waist,3);line(L[3],lean-width+1,chest,5,waist);
        }
      }
      if(design&&gear.armor)cuirass(t,lean,chest,waist,width,gear.armor);
      if(design)honours.uniform(lean,chest,waist,walk,rest);
      box(L[0],-7,waist-2,15,4);box(L[2],-6,waist-2,14);
      box(G[2],1,waist-2,4,4);box(G[4],1,waist-2,4);box(ink,2,waist-1,2,2);
      if(gear.charm){
        const power=gear.charm,shine=gear.charmDark?D[2]:rankLight(power);
        line(G[3],3,waist,7,waist+6);gem(shine,3,waist,2);
        for(let i=0;i<min(5,power);i++)box(shine,6-i*2,waist+3,1,2+(i%3));
        if(power>5)notch(power,5,waist+6,shine);
      }
      if(gear.amulet){
        const power=gear.amulet,shine=gear.amuletDark?D[2]:rankLight(power);
        const j=lean+3,k=chest+9,shape=(orderIndex[t]||0)%3;
        line(G[4],lean-4,chest+1,j,k);line(G[4],j,k,lean+6,chest+2);
        if(shape===0)gem(shine,j,k,2);
        else if(shape===1){oval(ink,j,k,3);ring(shine,j,k,2);box(B[4],j,k);}
        else {poly(ink,j-3,k-3,j+3,k-3,j,k+4);line(shine,j,k-2,j,k+2,2);}
        for(let i=1;i<min(5,power);i++)box(shine,j-i,k-i,2,2);
        if(power>5)notch(power,j,k+4,shine);
      }
      at(lean,chest);
      const scarf=t==='barbarian'||t==='ogre'?B:slag?skin:accent;
      poly(scarf[1],-width-1,-1,-3,-5,6,-3,width+1,1,3,5,-4,3);
      poly(scarf[2],-width,-2,1,-1,width,0,3,3,-2,2);
      line(scarf[3],-width,-2,2,1);
      if(t==='demon'){
        for(const d of [-1,1]){
          poly(K[1],3*d,2,13*d,-4,19*d,1,13*d,10,4*d,9);
          line(garnet[3],5*d,6,12*d,4,2);line(ember,11*d,4,17*d,1);
          line(ember,7*d,6,10*d,9);
        }
        gem(ember,1,9,4);
      }
      if(t==='zombie'){
        for(let i=0;i<3;i++){
          line(ink,-5-i*2,4+i*3,3-i*2,6+i*3,3);
          line(B[2],-5-i*2,3+i*3,2-i*2,5+i*3,2);
        }
      }
      if(t==='barbarian'||t==='ogre'||t==='shaman'){
        for(let i=-width;i<=width;i+=3)poly(B[2],i,-1,i+3,0,i+1,4+i%3);
      }
      if(hood||robe||helm)gem(G[3],-3,2,1);
      // Head, silhouette and facial expression.
      at(hx,head);
      if((f||tail||t==='bard'||t==='barbarian')&&!helm&&!hood&&!fiend) {
        poly(hair[0],-5,0,5,0,-1,12,-9,21+wave,-8,14,-14,18+wave,-10,8);
        poly(hair[2],-6,1,2,2,-6,13,-10,16+wave,-8,7);
        line(hair[3],-5,3,-10,12+wave);
      }
      if(hood){
        poly(cloth[0],-11,6,-10,1,-5,-4,4,-4,9,3,8,11,-1,15,-9,12);
        poly(cloth[2],-10,6,-5,-4,4,-4,9,3,4,1,-3,5,-8,12);
        line(cloth[3],-5,-3,4,-3);line(cloth[3],4,-3,8,2);
      }
      const a=giant?9:elf?7:5;
      if(elf||fiend||tail)for(const d of [1,-1]){
        at(hx,head,d);
        poly(skin[1],4,4,a+9,1,a+3,8,4,10);
        poly(skin[3],4,4,a+9,1,a+2,5,5,8);
        if(v%2||tail)box(G[3],a+2,6,1,3);
      }
      at(hx,head);
      const face=airy||t==='cultist'?K:skin;
      poly(face[1],-a,3,-3,-1,4,0,a+1,4,a,10,3,13,-1,12,-a,8);
      poly(face[2],-a+1,3,4,1,a,4,a+1,9,3,12,0,11,-4,7);
      poly(face[3],0,2,4,2,a,5,a,9,3,12,1,10);
      if(!hood&&!helm&&!dead&&t!=='ogre'&&t!=='imp'){
        const lock=v%2?3:0;
        poly(hair[0],-7,7,-7,1,-4,-3,2,-3,6,0,8,4,4,3,3,5,1,3,-3,6,-4,11);
        poly(hair[2],-7,4,-6,-2,-2,-3,5,-1,7,3,3,1,1,4,0,1,-4,5,-5,7+lock);
        line(hair[3],-5,-1,-1,-2,2);line(hair[3],0,-2,5,1);
        if(t==='zombie'){box(V[2],-4,1,3,5);box(V[3],-3,5,1,3);}
      }
      if(hood&&!airy) {
        poly(cloth[1],-8,5,-1,-1,6,1,8,4,2,3,-3,5,-4,10,-7,13);
        line(cloth[3],-6,4,0,-1);line(G[2],0,-1,6,1);
      }
      if(dead) {
        oval(B[2],0,4,6,5);oval(B[3],1,3,5,4);
        box(B[2],-2,8,8,5);box(ink,2,8,2,2);box(ink,-1,11,7);
        for(let x=0;x<6;x+=2)box(B[4],x,10,1,3);
      } else if(t==='thief'||t==='ranger'||t==='cultist') {
        poly(K[0],-4,8,5,8,7,10,4,14,-4,12);
        line(cloth[2],-4,9,3,11);
      } else if(!airy) {
        box(face[1],2,10,3);
        if(elf||fiend) {
          box(ink,0,10,7,2);for(let i=0;i<2;i++)poly(B[4],i*5,12,1+i*5,8,2+i*5,12);
        }
        if(!f&&human&&(t==='barbarian'||v===3&&t==='mage')) {
          poly(hair[1],-4,7,1,11,6,10,3,17,-2,14);line(hair[3],-2,10,2,14);
        }
      }
      if(helm) {
        const steel=t==='paladin'?G:S;
        poly(steel[0],-7,1,-3,-3,4,-3,8,1,8,10,4,13,-4,11,-7,7);
        poly(steel[2],-6,2,-3,-2,4,-2,7,2,6,4,-5,4);
        poly(steel[3],1,-2,4,-2,7,2,2,2);
        line(steel[4],-3,-2,4,-2);box(ink,-4,4,12,4);
        poly(steel[2],-7,4,-2,6,-2,11,-6,12);poly(steel[2],-2,8,8,7,7,11,3,14,-2,12);
        line(steel[4],-2,8,8,7);for(let i=0;i<3;i++)box(steel[0],i*2+1,9,1,3);
        line(G[3],-6,3,7,3);
      }
      for(const i of [0,1]){
        const x=i?5:0,w=i?2:3;
        if(sleep||blink||hurt){line(ink,x-1,6,x+1,6+Number(hurt),2);continue;}
        if(panic){oval(ink,x,6,2,3);oval(B[4],x,6,2,2);box(ink,x+1,6,1,2);}
        else if(dead||airy||fiend||t==='cultist'){
          oval(ink,x,6,2,2);box(magic,x-1,6,w,2);
        } else {
          line(ink,x-2,4+i,x+1,5-i,2);
          box(ink,x-1,6,w,2);box(elf?G[4]:B[4],x-1,6,w);box(ink,x,6);
          if(f&&!helm)box(hair[3],x,7);
        }
      }
      if(t==='sapper'){
        box(L[0],-6,4,13,3);
        for(const x of [-1,5]){oval(G[2],x,5,3,3);oval(colors.pine[2],x,5,2);box(mint,x-1,4,2);}
      }
      if(panic){
        box(ink,2,10,3,3);box(V[3],3,12,2);
        poly(0x9fdcef,-9,4,-7,8,-10,10,-11,8);box(0xffffff,-10,8);
      }
      if(t==='archer'){
        poly(accent[1],-10,2,-9,-4,-4,-7,3,-6,8,0,3,2);
        poly(accent[2],-9,1,-6,-5,-2,-6,4,-5,7,-1);
        line(G[2],-6,1,8,-1,2);
        poly(B[3],-6,0,-14,-6+wave,-16,-11+wave,-9,-8+wave);
        line(G[2],-5,1,-13,-8+wave);gem(G[4],-5,1,1);
      }
      if(fiend||t==='warlord'||t==='shaman'){
        for(const d of [-1,1]){
          at(hx,head,d);const n=fiend?5:0;
          poly(B[1],4,1,9,-3,10,-8-n,14,-1-n,10,3,6,5);
          poly(B[3],4,1,9,-3,10,-8-n,11,-1-n,8,2);
          line(G[2],5,0,8,3,2);
        }
      }
      at(hx,head);
      if(t==='lich'||tail){
        poly(G[1],-7,-6,-2,-2,1,-9,4,-3,8,-7,6,2,-5,3);
        line(G[3],-6,0,6,0,2);gem(magic,1,0,2);
      }
      if(t==='ogre'){line(G[3],-8,7,-8,11,2);box(G[4],-9,10,3);line(V[2],-4,2,-1,7);}
      if(design){
        if(honours.rank&&!rogue)regalia(t,hx,head,phase,v,hair,blink||sleep||hurt);
        honours.head(hx,head,blink||sleep||hurt);
      }
      else if(fresh)ydNewDress(t,false,v,hx,head,phase,pose,blink,beat,q,{...ornament,lean,chest,waist,width,skin});
      else retinue(t,false,hx,head,phase,pose,skin);
      if(carry){
        // A small pulsing Heart between the hands, tucked behind the gauntlet.
        at(lean+10,chest+6-breath);
        const flesh={u:0x5b1027,v:0x991224,w:wave>0?0xf62335:0xcf1826,x:0xff6a4d,l:0xffc089};
        for(const [x,y] of ydPixelAtlas.heartPixels)box(ink,x-1,y-1,3,3);
        for(const [x,y,key] of ydPixelAtlas.heartPixels)box(flesh[key],x,y);
      }
      arm(-1);
      if(motion?.signature&&!look?.tool){
        if(t==='noble'){
          at(lean,chest);
          for(let i=0;i<3;i++){
            const flight=(beat-3-i)/5;
            if(flight<=0||flight>=1)continue;
            const x=21+R(29*flight),y=4-R(17*sin(PI*flight))+i*3;
            const r=1+R(2*abs(cos(PI*flight*2)));
            oval(G[1],x,y,r+1,4);oval(G[3],x,y,r,3);box(G[4],x-1,y-2,2);
            if(flight>.3&&flight<.7)gleam(G[4],x+3,y-3,1);
          }
        }else if(t==='chronicler'&&motion.page>.45){
          // Ink and gripping fingers pass over the upper edge of the book.
          const x=lean+motion.far[0],y=chest+motion.far[1],a=design[4]+motion.angle;
          at(x,y);line(B[4],0,0,-10*sin(a),10*cos(a),2);box(ink,-10*sin(a),10*cos(a),2);
          oval(ink,0,0,3);oval(plate?plate[2]:skin[2],0,0,2);box(skin[4],0,-1,2);
          if(beat===8)gleam(opal[4],-6,9,3);
        }
      }
      if(steal){
        at(lean+12+wave,chest+3-wave);
        gleam(0xff9871,wave-1,-3,2);
      }
      at();
      // These follow the inventory, including swapping equipment, a lantern
      // going out, the last potion being drunk and loot dropped on the floor.
      if(gear.lantern){
        const x=-width-5,y=waist+6+breath;
        line(G[2],-5,waist-1,x,y-4,2);
        box(ink,x-4,y-5,9,11);box(gear.lantern>0?ember:D[1],x-2,y-3,5,6);
        if(gear.lantern>0)box(G[4],x-1,y-1,3,3);
        for(const d of [-1,1])box(G[2],x-4,y+d*4,9,2);
      }
      if(gear.tonic)potion(-3,waist+3,0x71b4f8);
      if(gear.ration){
        const y=waist+3;
        oval(L[0],-4,y,4,4);oval(L[2],-4,y,3,3);
        line(L[3],-7,y-2,-1,y-2,2);box(G[3],-5,y-2,2,2);
        line(B[2],-3,y-3,-1,y-6,2);box(B[4],-2,y-6,3);
      }
      for(let j=0;j<gear.potion;j++){
        const x=8+j*5,y=waist+4+j*2;
        potion(x,y);if(gear.potionRank>1)notch(gear.potionRank,x+2,y+2,G[3]);
      }
      for(let j=0;j<gear.bomb;j++){
        const x=-4-j*6,y=waist+5+j;
        bomb(x,y);if(gear.bombRank>1)notch(gear.bombRank,x,y+1,G[3]);
      }
      if(design&&gear.weapon&&(occupied||work||carry||steal||rest||eating||panic||hurt)){
        // When both hands are busy, a matching weapon clasp remains at the hip.
        line(temper[t][3],-8,waist,-12,waist+10,3);
        gem(rankLight(gear.weapon),-7,waist-1,2);
        notch(gear.weapon,-8,waist+8,G[4]);
      }
      // Clasps have recessed facets, including on powers above the last
      // rarity. Draw last so a sleeve cannot erase the entire inset.
      if(design){
        const inset=(r,x,y)=>{
          if(!(r>5))return;
          for(let j=0;j<20&&r>0;j++,r=Math.floor(r/4)){
            const u=x-(j%5)*2,w=y+2*Math.floor(j/5);
            box(ink,u,w,2,2);
            switch(r%4){
              case 1:box(G[4],u,w);break;
              case 2:box(G[4],u,w,1,2);break;
              case 3:box(G[4],u,w,2);box(G[4],u,w+1);break;
            }
          }
        };
        at();
        inset(gear.charm,4,waist+1);
        inset(gear.amulet,lean+4,chest+11);
        inset(gear.boots,bootX,bootY);
      }
      return {lean,chest,waist,head,hx,width};
    }
    // Quantise only the light samples, never movement in screen space. A dark
    // outline, cold bounce and a lit rim keep a figure legible against stone.
    function develop(canvas,strength,side,tint,flash,stone,team) {
      const g=canvas.getContext('2d'), frame=g.createImageData(W,H), a=frame.data;
      const r=tint>>16,gc=tint>>8&255,b=tint&255;
      // The unlit edge catches indirect light from the dungeon floor. Keep the
      // bounce in the actual silhouette, leaving the cast and the ink intact.
      const hero=team===1, boost=team?.23-.09*strength:0;
      for(let y=1;y<H;y++){
        for(let x=1;x<W-1;x++){
          const i=y*W+x,j=i*4, col=pix[i];
          if(!col) {
            if(pix[i-1]||pix[i+1]||pix[i-W]||pix[i+W]){
              a[j]=flash?250:10;a[j+1]=flash?202:8;a[j+2]=flash?183:19;a[j+3]=255;
            }else if(team&&!flash&&(pix[i-W-1]||pix[i-W+1]||pix[i+W-1]||pix[i+W+1])){
              a[j]=5;a[j+1]=6;a[j+2]=13;a[j+3]=192;
            }
            continue;
          }
          const rim=(!pix[i+side]||!pix[i-W])?1:0;
          const facing=min(1,max(.08,.51+side*(x-W/2)/34+.22-y*.004));
          const f=strength*(.22+.78*facing+.35*rim);
          const shade=.65+boost+.13*(1-y/H)+.09*rim+.34*f;
          const glow=f*(.21+.28*rim);
          let cr=(col>>16)*shade+r*glow;
          let cg=(col>>8&255)*shade+gc*glow;
          let cb=(col&255)*shade+b*glow+3+(1-strength)*rim*16;
          if(team){
            const edge=!pix[i-side]||!pix[i-W] ? 1 :
              !pix[i-side*2]||!pix[i-W*2] ? .32 : 0;
            const bounce=edge*(.86-.35*strength)*(.62+.38*(1-y/H));
            cr+=bounce*(hero?85:121);
            cg+=bounce*(hero?125:94);
            cb+=bounce*(hero?153:67);
          }
          if(stone){const grey=(cr+cg+cb)/4+17; cr=grey; cg=grey; cb=grey+8;}
          a[j]=flash?cr*.5+153:cr;a[j+1]=flash?cg*.55+102:cg;a[j+2]=flash?cb*.54+97:cb;a[j+3]=255;
        }
      }
      g.putImageData(frame,0,0);
    }
    // The mask comes from the current animation frame, including its gear.
    // Reuse a half-size alpha stamp while the same sprite stays in the atlas.
    const masks=new WeakMap();
    function cast(g,canvas,light,ground,x,y,h,face,o){
      if(!ground)return;
      const d=Math.hypot(light.dx,light.dy);
      const shade=light.shade??light.strength;
      if(!(d>.08&&shade>.035))return;
      const a=(light.dx-light.dy)/(d*Math.SQRT2),b=(light.dx+light.dy)/(d*Math.SQRT2);
      const pitch=ground.pitch;
      const elevation=max(0,ground.y-y);
      const reach=min(.45+.27*d,1.14,ground.range/h,d*1.5);
      if(reach<.1)return;
      let mask=masks.get(canvas);
      if(!mask){
        mask=document.createElement('canvas');
        mask.width=W/2;mask.height=H/2;
        const m=mask.getContext('2d');
        m.drawImage(canvas,0,0,mask.width,mask.height);
        m.globalCompositeOperation='source-in';
        const grad=m.createLinearGradient(0,0,0,mask.height);
        grad.addColorStop(0,'rgba(2,2,9,.23)');grad.addColorStop(.55,'rgba(2,2,9,.78)');grad.addColorStop(1,'#010108');
        m.fillStyle=grad;m.fillRect(0,0,mask.width,mask.height);
        masks.set(canvas,mask);
      }
      const wscale=face*(o.kx??1);
      const s=h/SOLE;
      g.save();
      g.globalAlpha*=min(.93,1.28*shade)*(o.alpha??1);
      g.translate(x-elevation*reach*a,ground.y-elevation*reach*b*pitch);
      g.transform(wscale*b,-a*pitch*wscale,a*reach,b*pitch*reach,0,0);
      if(o.rot)g.rotate(o.rot);
      g.imageSmoothingEnabled=true;
      g.drawImage(mask,-W*s/2,-H*s,W*s,H*s);
      g.restore();
    }
    const bladeArc=[.13,.01,-.12,-.22,-.21,.23,.96,1.22,1.12,.84,.35,.08];
    const hitArc=[0,-.12,-.29,-.32,-.06,.68,1.1,1.04,.86,.37,-.035,0];
    function actor(g,type,x,y,height,face,o={}) {
      const beast=type==='bat'||type==='rat',stone=type==='statue';
      const t=beast?type+'s':stone?'warrior':type;
      const flipping=(o.actionFace||face)<0?-1:1, seed=Math.abs(Math.floor(+o.seed||0));
      const v=seed%4, time=Number.isFinite(o.t)?o.t:0;
      const pose=o.crystal?(o.walk?'haul':'carry'):o.pose||(o.panic?'panic':o.walk?'walk':o.rot?'hurt':'idle');
      const moving=pose==='walk'||pose==='haul'||pose==='run'||pose==='panic'||t==='bats';
      const rate=moving?2:pose==='idle'?.52:pose==='sleep'?.35:pose==='steal'?1.5:1.25;
      const frame=o.frameIndex==null?Math.floor((time*rate+.177*seed)*8)%8:o.frameIndex;
      const phase=frame*PI/4, progress=Number.isFinite(o.progress)?min(1,max(0,o.progress)):-1;
      // The projectile renderer starts at precisely 45 percent. Hold the
      // drawn object up to that tick regardless of the display frame rate.
      const swing=progress<0?-1:pose==='throw'&&progress<.45?min(4,R(progress*11)):R(progress*11);
      const drive=o.drive??4;
      // Negative recoil, accelerating arc, a short hold past contact and
      // damped recovery. Uncued attacks loop on the same poses.
      const beat=swing<0?R((frame%8)*11/8):swing;
      const q=pose==='attack'?hitArc[beat]:
        swing<0?.5-.5*cos(phase):sin(PI*swing/11);
      const blink=pose==='idle'&&(Math.floor(time*7+seed*3+9)%29===0);
      const light=o.light??.65, src=typeof light==='number'?{strength:light}:light;
      const lamp=kitOf(o.inv||o.gear,o.simTime??time);
      if(pose==='throw')lamp.toss=o.cueItem||'ration';
      if(order[t]&&pose==='block'&&['amulet','charm'].includes(o.cueItem))lamp.power=o.cueItem;
      if(o.tonics>0)lamp.tonic=1;
      if(o.rations>0)lamp.ration=1;
      const red=pose==='steal'||o.crystal||pose==='carry'||pose==='haul';
      const glow=red||lamp.lantern>0;
      const tint=red?0xff4167:glow?0xffbf73:parseInt((src.color||'#ffcb98').slice(1),16);
      const side=glow?(red?1:-1):((src.dx||0)-(src.dy||0)<0?-1:1)*flipping;
      const strength=R(max(glow?.9:0,min(1,src.strength||0))*4)/4;
      const level=max(1,Math.floor(Number(o.level??o.lvl)||1)),branch=o.branch||'';
      const team=o.team||0;
      const boss=o.boss==='champion'||o.boss==='final'||(order[t]&&YD_BOSS_LOOK[o.boss])?o.boss:'';
      const k=[t,v,level,boss,branch,team,+!!o.female,pose,frame,swing,drive,+blink,+!!o.weak,strength,side,tint,+!!o.flash,+stone,JSON.stringify(lamp)].join('/');
      let c=cache.get(k);
      if(!c){
        pix.fill(0); at();
        const anchors=t==='imp'?drawImp(v,pose,phase,q,blink,!!o.weak,beat):
          t==='siren'?drawTemptress(v,pose,phase,q,blink,!!o.weak,beat):
          t==='bellkeeper'?drawBellkeeper(v,pose,phase,q,blink,beat):
          t==='jelly'?ydNewFigure(t,v,pose,phase,q,blink,beat,{at,poly,box,line,oval,gem,gleam,ring,link,potion,colors,ink,ember,mint,crouchArc,springArc,sweepArc}):/^(bats|rats|hound|tracker|spider)$/.test(t)
          ? drawBeast(t,v,pose,phase,q,beat)
          : humanoid(t,v,!!o.female,lamp,pose,phase,q,blink,!!o.weak,level,drive,beat,boss);
        if(!order[t]&&typeof ydMonsterLevel==='function'){
          at();
          ydMonsterLevel(t,v,level,branch,pose,phase,q,{
            poly,box,line,oval,gem,gleam,ring,plume,link,at,colors,ink,ember,mint,...anchors
          });
          at();
        }
        if(cache.size>=240) {
          const key=cache.keys().next().value;c=cache.get(key);cache.delete(key);
        } else {
          c=document.createElement('canvas');c.width=W;c.height=H;
        }
        masks.delete(c);
        develop(c,strength,side,tint,o.flash,stone,team);
        cache.set(k,c);
      }
      const h=beast?height*(type==='bat'?.61:.55):height;
      const scale=h/SOLE;
      if(o.ground)cast(g,c,src,o.ground,x,y,h,flipping,o);
      g.save();
      if(o.alpha!=null)g.globalAlpha*=max(0,min(1,o.alpha));
      g.translate(x,y+(o.dy||0));
      if(o.rot)g.rotate(o.rot);
      g.scale(flipping*(o.kx??1),o.ky??1);
      if(red||(pose==='cast'&&!/^(bats|spider)$/.test(t))||lamp.lantern>0){
        const cx=h*(red?.18:pose==='cast'?.19:-.16),cy=-h*(red?.65:pose==='cast'?.82:.4);
        const r=h*(.4+.03*sin(phase)), halo=g.createRadialGradient(cx,cy,0,cx,cy,r);
        halo.addColorStop(0,red?'rgba(246,57,99,.48)':pose==='cast'?'rgba(139,215,235,.45)':'rgba(255,172,80,.36)');
        halo.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=halo;g.fillRect(cx-r,cy-r,r*2,r*2);
      }
      // Minification needs a small filter to retain one-pixel details. Above
      // native resolution we keep exact pixel edges and never smooth sprites.
      const m=g.getTransform();g.imageSmoothingEnabled=scale*Math.hypot(m.a,m.b)<.95;
      g.drawImage(c,-W*scale/2,-H*scale,W*scale,H*scale);
      g.restore();
      return h;
    }
    // Existing 20x28 icon slots and the grey fallen-monster stamp.
    function icon(type,frame,flash,panic) {
      const key=[type,frame,+!!flash,+!!panic].join('/');
      if(!tiny.has(key)){
        const c=document.createElement('canvas');c.width=20;c.height=28;
        actor(c.getContext('2d'),type,10,28,24,1,{pose:panic?'panic':frame?'walk':'idle',frameIndex:(frame||0)*2,flash});
        tiny.set(key,c);
      }
      return tiny.get(key);
    }
    return ydDolls.api={actor,icon,sole:SOLE};
  }
  function ydActor(context,type,x,feet,height,face,options){
    return ydDolls().actor(context,type,x,feet,height,face,options);
  }
  // The UI uses a single native sprite pixel per grid cell. Add space
  // around a weapon, wing or tall helm instead of stretching the drawing.
  const YD_PORTRAIT_SIDE=100;
  function ydDollPanel(type,options,hero=false) {
    const wide=hero && !options.crystal && (options.pose==='attack' || options.pose==='cast');
    const c=el('canvas');
    c.width=hero?(wide?122:106):YD_PORTRAIT_SIDE;
    c.height=hero?Math.round(c.width*1.1):c.width;
    const shift=type==='demon'?4:type==='tracker'?-5:type==='bridgetroll'?3:0;
    const x=hero?(wide?59:57):c.width/2+shift;
    const y=hero?(wide?115:107):c.height-2;
    ydActor(c.getContext('2d'),type,x,y,ydDolls().sole,1,options);
    return c;
  }
  function ydCuePose(actor) {
    if(actor.cueUntil>fl.time&&actor.actionCue){
      return {
        pose:actor.actionCue==='strike'?'attack':actor.actionCue,
        progress:(fl.time-actor.cueAt)/Math.max(.05,actor.cueUntil-actor.cueAt)
      };
    }
    return {};
  }
  function ydCastGround(x,y,light){
    if(!light||!((light.shade??light.strength)>.035))return null;
    const d=Math.hypot(light.dx,light.dy);
    if(!(d>.08))return null;
    let r=.2;
    for(;r<1.6;r+=.2){
      const tile=tileAt(Math.floor(x-light.dx*r/d),Math.floor(y-light.dy*r/d));
      if(tile===ROCK||tile===WALL)break;
    }
    return {y:W2S(x,y,0)[1],pitch:SP,range:r*cam.s};
  }
  // Presentation only. The AI and save state never depend on draw frequency.
  // Leave one movement tick for stepping over a tile seam before braking.
  const ydStrides=new WeakMap();
  function ydGait(h,o,pose){
    if(reduceMotion||fl.phase!=='raid'||h.dead||h.crystal)return pose;
    const time=fl.time;
    const sprint=o.walk&&!pose&&!h.winded&&time>=h.slowUntil&&(
      h.fleeing||o.panic||h.sprintUntil>time||h.rageUntil>time||fl.fearless||
      ((fl.party.rushUntil>time||h.prepRushUntil>time)&&!exiting(h))||
      (h.rank>=1&&h.nx!=null&&fl.danger[h.ny*WW+h.nx]>0)||
      h.T.speed*h.R.speed>=1.9);
    let stride=ydStrides.get(h);
    if(sprint){
      if(!stride||time<stride.last||(stride.stopped&&time-stride.last>.12)){
        stride={start:time};ydStrides.set(h,stride);
      }
      stride.last=time;stride.stopped=false;
      const u=clamp((time-stride.start)/.18,0,1);
      o.drive=1+Math.round(3*u*u*(3-2*u));
      return o.panic?'panic':'run';
    }
    if(stride)stride.stopped=true;
    if(!stride||pose||rooted(h)||o.walk)return pose;
    const dt=time-stride.last;
    if(dt>=0&&dt<.055)return 'run';
    if(dt>=.055&&dt<.25){
      const u=(dt-.055)/.195;
      o.drive=Math.round(4*(1-u)*(1-u)*Math.cos(3.8*u));
      return 'brake';
    }
    return pose;
  }
  // Only steer the drawing. A glance must not change h.face, targeting,
  // patrol state, pathfinding or a future random roll.
  function ydActionFace(actor,pose,x,y){
    let target,hero=false;
    if(pose==='throw'||pose==='bandage'){
      const s=fl.ydEncounters;
      const f=pose==='bandage'?s?.patch:s?.share?.from===actor?s.share:s?.flight;
      if(f?.from!==actor||f.to===actor)return 0;
      target=f.to;
      hero=pose==='bandage'||f.kind==='tonic'||f.kind==='wrench';
    }else if(pose==='disarm'||pose==='fuse')target=actor.item;
    else if(pose==='search')target=actor.look;
    if(!target)return 0;
    const p=hero?heroPos(target):null;
    const dx=(p?.x??target.gx??target.x+.5)-x;
    const dy=(p?.y??target.gy??target.y+.5)-y;
    return Math.abs(dx-dy)>.05?Math.sign(dx-dy):0;
  }
  function ydHeroArt(h,p,o) {
    const cue=ydCuePose(h),sw=fl.party?.duel38?.swing,fx=fl.clashFx382;
    if(!h.dead&&!h.fleeing&&!h.crystal&&!caged(h)&&h.nx===null&&h.state!=='fight'){
      if(sw&&(sw.from===h.id||sw.to===h.id)){
        cue.pose=sw.from===h.id?'attack':'block';
        cue.progress=clamp((fl.time-sw.at)/.64,0,.5);
      }else if(fx&&fl.time>=fx.at&&fl.time<fx.at+.33&&(h.id===fx.to||h.id===fx.from)){
        const u=(fl.time-fx.at)/.33;
        cue.pose=h.id===fx.from?'attack':fx.parry?'block':'hurt';
        cue.progress=h.id===fx.from?.5+u*.5:u;
        if(!reduceMotion&&h.id===fx.to)o.rot=-h.face*.18*Math.sin(Math.PI*u);
      }
    }
    const light=typeof ydCharacterLight==='function'?ydCharacterLight(p.x,p.y):.7;
    let pose=cue.pose,progress;
    if(pose==='drink'&&h.cueItem==='rations')pose='eat';
    if(pose==='drink'&&h.cueItem==='tonics')pose='tonic';
    if(h.state==='boss'&&!rooted(h)&&fl.party.plan==='assault')pose=h.type==='cultist'?'cast':'steal';
    else if((o.flash&&!cue.pose)||h.dead)pose='hurt';
    else if(h.sliding)pose='dodge';
    else if(o.panic&&!o.walk&&!pose)pose='block';
    else if(h.state==='caged')pose='caged';
    else if(h.state==='disarm'&&(!pose||pose==='repair')){
      pose=h.intent==='bless'?'cast':h.intent==='bomb'?'fuse':'disarm';
      progress=1-h.timer/h.dur;
    }else if(h.state==='loot'&&!pose){
      pose='loot';progress=1-h.timer/h.dur;
    }else if(h.state==='wait'&&!pose&&h.look?.kind==='obj'&&h.look.at>=0&&!h.look.done){
      pose='search';progress=(fl.time-h.look.at)/h.look.dwell;
    }else if(pose==='work'&&fl.ydEncounters?.mark?.author===h.id&&fl.time-fl.ydEncounters.mark.t<.56){
      pose='chalk';progress=cue.progress;
    }
    else if(!pose)pose=({fight:'attack',smash:'attack',free:'work',disarm:'work',loot:'work',drink:'drink',rest:'rest',talk:'talk',fallen:'hurt'})[h.state];
    pose=ydGait(h,o,pose);
    const turn=ydActionFace(h,pose,p.x,p.y);
    ydSides.set(h,(turn||h.face)<0?-1:1);
    return Object.assign(o,{
      team:1,seed:h.id??h.lvl, level:h.lvl||1, boss:h.bossKind||h.boss, female:h.female, inv:h.inv, weak:h.winded||h.hp<h.max*.3,
      tonics:h.tonics, rations:h.rations, simTime:fl.time,
      crystal:!!h.crystal, pose, t:reduceMotion?.28:fl.time,
      progress:pose===cue.pose||(cue.pose==='drink'&&(pose==='tonic'||pose==='eat'))?cue.progress:progress,
      cueItem:h.cueItem,cueInk:h.cueInk,actionFace:turn,
      light,ground:ydCastGround(p.x,p.y,light)
    });
  }
  // A patrol keeps the same coat as it crosses room and tile boundaries.
  function ydMonsterSeed(it) {
    return Math.floor((it.homeX??it.x)*13+(it.homeY??it.y)*7);
  }
  // Old monster art callbacks position bodies, flying units and individual
  // swarm members. Share just the active item's state for this synchronous draw.
  function ydMonsterGroup(art,it,bx,by,T) {
    const before=ydMonsterGroup.current;
    const cue=ydCuePose(it),light=typeof ydCharacterLight==='function'?ydCharacterLight(bx,by):.7;
    let pose=cue.pose||(it.anim>0?'attack':it.flash>0?'hurt':it.walking&&it.hunt?'run':it.walking||it.type==='rats'?'walk':'idle');
    if(fl.phase==='raid'){
      if(it.type==='spider'&&it.anim>0)pose='cast';
      if(it.ydMotion==='flee'&&it.walking)pose='panic';
      else if(it.type==='bellkeeper'&&it.ydRingUntil>fl.time){
        pose='cast';cue.progress=1-(it.ydRingUntil-fl.time)/.85;
      }
      // Read proximity only. Calling driftTarget here would reroll the bat
      // swarm's victim, changing simulation outcomes with the frame rate.
      if(it.type==='imp'&&it.blinkCd-fl.time>1.65)pose='blink';
      else if(DRIFT[it.type]&&pose==='idle'){
        const radius=it.type==='siren'?2:it.type==='shade'?1.4:it.type==='ghost'&&t3(it)?2.6:
          it.type==='bats'&&!t3(it)?1:1.6;
        if(fl.heroes.some(h=>{
          if(h.dead||h.fled||h.gone)return false;
          const p=heroPos(h);
          return (p.x-bx)**2+(p.y-by)**2<=radius*radius;
        }))pose=it.type==='bats'?'attack':'aura';
      }
      if(it.type==='skeleton'){
        const bones=ydMonsterGroup.bones||(ydMonsterGroup.bones=new WeakMap());
        const prev=bones.get(it);
        if(!prev||prev.n!==(it.reN||0))bones.set(it,{n:it.reN||0,at:prev?fl.time:-9});
        const age=fl.time-bones.get(it).at;
        if(age>=0&&age<.55){pose='rejoin';cue.progress=age/.55;}
      }
    }
    ydMonsterGroup.current={
      team:2,seed:ydMonsterSeed(it),level:it.lvl||1,branch:it.branch||'',light,ground:ydCastGround(bx,by,light),
      pose,actionFace:ydActionFace(it,pose,bx,by)||(it.walking&&!(it.anim>0)?it.face:0),
      t:reduceMotion?.28:fl.phase==='raid'?fl.time:realNow,progress:cue.progress,cueItem:it.cueItem,weak:it.hp<it.max*.3,
      flash:it.flash>0,headY:Infinity
    };
    try {art(it,bx,by,T);if(ydMonsterGroup.current.side)ydSides.set(it,ydMonsterGroup.current.side);return ydMonsterGroup.current.headY;} finally {ydMonsterGroup.current=before;}
  }
  function ydCrystalAction(o,h,x,y,H,face) {
    if(o.pose!=='steal'&&!o.crystal)return;
    const t=o.t, pull=o.pose==='steal', u=clamp((fl.party.steal||0)/stealNeed(),0,1);
    const tx=x+face*H*(pull?.22+.05*Math.cos(t*9):.15),ty=y-H*(pull?.71:.67);
    ctx.save();
    if(pull){
      const heart=W2S(fl.heart.x+.5,fl.heart.y+.5,.76);
      ctx.strokeStyle='rgba(252,137,156,'+(.28+u*.44)+')';ctx.lineWidth=Math.max(.7,H*.033);
      ctx.beginPath();ctx.moveTo(heart[0],heart[1]);ctx.lineTo(tx,ty);ctx.stroke();
      ctx.fillStyle='#ffccbc';
      for(let i=0;i<4;i++){
        const f=(t*1.6+i*.25)%1,sz=Math.max(1,H*(.025+u*.023));
        ctx.fillRect(heart[0]*(1-f)+tx*f,heart[1]*(1-f)+ty*f+H*.045*Math.sin(f*12),sz,sz);
      }
    } else {
      const dt=t-h.crystalAt;
      if(dt>=0&&dt<.55&&!reduceMotion){
        const r=H*dt*(h.crystalSource==='heart'?1.05:.68);
        ctx.globalAlpha*=1-dt/.55;ctx.fillStyle='#ffe0b5';
        for(let i=0;i<9;i++){
          const a=i*Math.PI*2/9;
          ctx.fillRect(tx+Math.cos(a)*r,ty+Math.sin(a)*r,H*.045,H*.045);
        }
      }
    }
    ctx.restore();
  }
