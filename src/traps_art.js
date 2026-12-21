  // Three-dimensional trap fittings share the room's alloys, ward and light.
  // Installed once after the core renderers. Only the original trigger logic
  // mutates simulation state. All motion here uses the view clock.
  const ydTrapShadow = (() => {
    const ROOM_SKINS = new WeakMap(), INK='#14121d', TAU=2*Math.PI;
    const FRAME_SKINS = new WeakMap();
    const steelDefault={dye:'#343446',trim:'#ab845c',glass:'#accdde',shelf:'arms'};
    function forge(it, T) {
      const cached=FRAME_SKINS.get(it);
      if(cached && cached.tick===realNow && cached.T===T &&
         cached.x===it.x+.5 && cached.y===it.y+.5 && cached.hot===(it.anim>0))return cached;
      const room=fl.rooms[slotRoom(it.type,it.x,it.y)];
      let alloy=steelDefault;
      if(room && typeof ydArchitecture!=='undefined') {
        alloy=ROOM_SKINS.get(room);
        if(!alloy || alloy.rt!==room.rt || alloy.rk!==room.rk || alloy.plan!==ydArchitecture.rooms) {
          const current=ydArchitecture.rooms.find(a=>a.R===room);
          const surface=current||steelDefault;
          alloy={dye:surface.dye,trim:surface.trim,glass:surface.glass,shelf:surface.shelf,
            ward:ydWards[room.rt],rt:room.rt,rk:room.rk,plan:ydArchitecture.rooms};
          ROOM_SKINS.set(room,alloy);
        }
      }
      const wall=ITEMS[it.type].slot==='wall',dir=wall?wallDirs(it.x,it.y)[0]:null;
      const x=it.x+.5,y=it.y+.5;
      let l=ydCharacterLight(x+(dir?dir[0]:0),y+(dir?dir[1]:0));
      // Door tiles sit on the boundary of two rooms. The brightest side
      // illuminates their lintel, even when the passage itself is unlit.
      if(ITEMS[it.type].slot==='door'){
        const ax=doorAlongX(it.x,it.y);
        for(let i=-1;i<=1;i+=2){
          const dx=ax?0:i,dy=ax?i:0,adj=ydCharacterLight(x+dx,y+dy);
          if(adj.shade*.78>l.shade)l={color:adj.color,dx:adj.dx+dx,dy:adj.dy+dy,strength:adj.strength*.78,shade:adj.shade*.78};
        }
      }
      const hot=it.anim>0, sleeping=it.disabled||it.cd>0&&!hot;
      const tint=alloy.ward||alloy.glass;
      const dist=Math.hypot(l.dx,l.dy);
      const reach=dist>.02?Math.min(.86,.29+.22*dist,dist)/dist:0;
      const m={x,y,T,hot,sleeping,room,rt:alloy.rt,kind:alloy.rk,style:alloy.shelf,tick:realNow,
        dye:alloy.dye,trim:alloy.trim,tint,
        accent:sleeping?'#736b66':hot?'#fff5cd':tint,
        shine:l.strength>.045?l.color:alloy.rt==='ice'?'#b3d5e0':'#bcb3a8',
        strong:Math.min(1,l.strength),shade:l.shade,sx:-l.dx*reach,sy:-l.dy*reach,
        left:l.dx<l.dy, clock:reduceMotion?0:realNow,
        fine:detT(T)>=23, full:detT(T)>=38};
      FRAME_SKINS.set(it,m);
      return m;
    }
    function glint(p, m, radius, col, opacity) {
      const r=radius*m.T;
      ctx.save();ctx.globalAlpha*=opacity;
      ctx.drawImage(ydHalo(col),p[0]-r,p[1]-r,r*2,r*2);ctx.restore();
    }
    // Half-width, half-depth and height in world tiles. These casts are
    // drawn before the depth queue, so no shadow can paint over a hero.
    const forms={
      alarmplate:[.409,.409,.14],returngate:[.45,.08,1.22],
      rune:[.21,.17,.95],howl:[.25,.21,.82],veil:[.4,.04,.95],
      fortify:[.4,.4,.55],shackles:[.08,.08,.9],altar:[.38,.27,.43],acid:[.28,.28,.42],
      coffin:[.22,.42,.3],bones:[.23,.16,.19],spikes:[.4,.4,.1],decoy:[.4,.4,.1],
      trapdoor:[.4,.4,.09],flood:[.3,.3,.06],miasma:[.3,.3,.06],web:[.34,.34,.15],
      cage:[.42,.42,.95],snare:[.31,.31,.16],bait:[.34,.34,.16],
      lpotion:[.12,.12,.33],loot:[.22,.18,.1],loot2:[.27,.23,.33],loot3:[.15,.15,.54],lcursed:[.27,.23,.33],
      gate:[.45,.04,1.22],creak:[.42,.04,1.13],tar:[.46,.04,1.19],falsedoor:[.45,.05,1.19]
    };
    function floorShadow(it,T) {
      const f=forms[it.type];
      if(!f||it.broken||it.dropped||detT(T)<15)return;
      const m=forge(it,T);
      if(m.shade<.025||!(m.sx||m.sy))return;
      const door=ITEMS[it.type].slot==='door',type=it.type;
      const cage=type==='cage',openCage=cage&&!cageShut(it);
      let a=f[0],b=f[1],h=openCage?.08:f[2],ux=m.sx,uy=m.sy;
      if(door&&!doorAlongX(it.x,it.y)) [a,b]=[b,a];
      if(type==='web'&&!m.full)return;
      // Clip the projected length, not the sprite, when a wall blocks the ray.
      if(tileAt(it.x+Math.sign(ux),it.y)===WALL)ux=Math.sign(ux)*Math.min(.5-a,Math.abs(ux)*h)/h;
      if(tileAt(it.x,it.y+Math.sign(uy))===WALL)uy=Math.sign(uy)*Math.min(.5-b,Math.abs(uy)*h)/h;
      const x=ux*h,y=uy*h;
      ctx.save();ctx.translate(m.x*T,(m.y+(type==='veil'?.1:0))*T);ctx.scale(T,T);
      ctx.globalAlpha*=Math.min(.69,.98*m.shade);
      ctx.fillStyle=ctx.strokeStyle='#050510';
      if(type==='gate'||type==='returngate'||type==='tar'||(cage&&!openCage)||type==='web'){
        // Gaps remain visible between the bars of a shut portcullis or cage.
        const d=(type==='gate'||type==='returngate')&&fl.doors.get(key(it.x,it.y));
        const base=d&&!doorClosed(d)?.72:0;
        const n=type==='tar'||type==='web'?1:m.full?5:3;
        ctx.beginPath();ctx.lineWidth=type==='web'?.026:.048;
        for(let k=0;k<=n;k++){
          const u=2*k/n-1;
          if(a>=b){
            ctx.moveTo(a*u+x*base,y*base-b);ctx.lineTo(a*u+x,y-b);
            if(!door){ctx.moveTo(a*u,b);ctx.lineTo(a*u+x,y+b);}
          }
          if(b>=a){
            ctx.moveTo(x*base-a,b*u+y*base);ctx.lineTo(x-a,b*u+y);
            if(!door){ctx.moveTo(a,b*u);ctx.lineTo(x+a,b*u+y);}
          }
        }
        if(type!=='web')ctx.rect(x-a,y-b,a*2,b*2);
        ctx.stroke();
      } else {
        // Silhouette of an extrusion swept away from the dominant light.
        const ax=Math.sign(x||1)*a, by=Math.sign(y||1)*b;
        ctx.beginPath();ctx.moveTo(-ax,-by);ctx.lineTo(ax,-by);
        ctx.lineTo(ax+x,-by+y);ctx.lineTo(ax+x,by+y);
        ctx.lineTo(-ax+x,by+y);ctx.lineTo(-ax,by);ctx.closePath();ctx.fill();
      }
      ctx.restore();
    }
    function metalEdge(m,p,q) {
      if(detT(m.T)<14)return;
      ctx.save();
      ctx.globalAlpha*=m.sleeping?.27:m.hot?.94:Math.min(.9,.48+m.strong*.6);
      line2(p,q,m.hot?'#fff5cd':m.strong>.15?m.shine:'#c0d0da',Math.max(1,m.T*.024));
      if(m.full&&m.strong>.19)glint(p,m,.166,m.shine,.55);
      ctx.restore();
    }
    function box(m,x,y,z,w,d,h) {
      isoBox(x,y,w,d,h,m.trim,m.dye,INK,z);
    }
    function cap(m,x,y,z,r,gem=false) {
      pCyl(x,y,r,.035,INK,gem?m.accent:m.trim,z);
      if(!m.fine)return;
      const p=W2S(x+(m.left?-.25:.25)*r,y,z+.04),s=Math.max(1,m.T*r*.6);
      ctx.fillStyle=m.shine;ctx.fillRect(p[0]-.5*s,p[1]-.5*s,s,s*.8);
    }
    function pins(m,rad,z) {
      for(const i of [-1,1]) for(const j of [-1,1]) {
        const x=m.x+i*rad,y=m.y+j*rad;
        cap(m,x,y,z,.041,i===j);
      }
    }
    // A sliding rail, a spring and a toothed winding wheel are distinct even
    // when the camera is zoomed out. The wheel winds back during cooldown.
    function cog(m,x,y,z,r,it) {
      const a=reduceMotion?0:m.hot?m.clock*4:-Math.max(0,it.cd||0)*.64;
      pCyl(x,y,r*.79,.036,INK,m.trim,z);
      if(m.fine) {
        const teeth=m.full?8:5;
        for(let i=0;i<teeth;i++) {
          const u=Math.cos(a+i*TAU/teeth),v=Math.sin(a+i*TAU/teeth);
          line2(W2S(x+r*u*.67,y+r*v*.67,z+.03),W2S(x+r*u,y+r*v,z+.03),m.trim,Math.max(1,m.T*r*.42));
        }
      }
      cap(m,x,y,z+.04,r*.34,true);
    }
    function skirts(it,m) {
      const {x,y,rt,kind,style}=m;
      if(rt==='ice'||rt==='grotto') {
        for(const [dx,dy,h] of [[-.35,-.28,.14],[-.37,-.39,.23],[-.18,-.4,.12],[.36,-.28,.13]]) {
          const p=W2S(x+dx,y+dy,h);
          crystal3D(p[0],p[1],m.T*h*.43,m.tint,m.dye);
        }
      } else if (rt==='swamp'||kind==='goblin'||kind==='graveyard') {
        for(let i=0;i<7;i++) {
          const px=x-.39+i*.12,py=y-.38;
          const root=W2S(px,py,0),tip=W2S(px+.065*Math.sin(i*2),py,.09+.025*(i%4));
          poly([root,tip,W2S(px+.044,py,.025)],i%2?'#56866a':'#96a66b');
        }
      } else if (rt==='crypt'||style==='bones') {
        skull3D(x-.32,y-.32,.01,.095,'#cfbe9f');
        if(m.full)bone3D(x-.24,y-.32,x+.07,y-.41,.03,.046,'#a69b8a','#ddcfb3');
      } else if (rt==='gears'||kind==='forge'||kind==='junk') {
        cog(m,x-.3,y-.3,.045,.18,it);
        if(m.full)cog(m,x-.07,y-.38,.03,.098,it);
      } else if (rt==='vault'||style==='relics') {
        for(let i=-1;i<=1;i++) {
          const p=W2S(x+i*.22,y-.4,.11);
          crystal3D(p[0],p[1],m.T*(i?.039:.06),m.tint,m.trim);
        }
      } else if(style==='bars' || kind==='armory') {
        for(let i=0;i<4;i++)ring3D(x-.28+.14*i,y-.37+i%2*.02,.025,.076,.02,m.trim,m.shine);
      }
    }
    // A stepped spike socket, two cutting faces, the centre spine catching
    // the local light and a retracting sleeve at the foot of each blade.
    function needles(it,x,y,T,fake) {
      const m=forge(it,T), sp=sparkSet(it,m.hot), H=m.hot?.53:m.sleeping?.19:.301;
      groundShadow(x,y,.44,.44,.46);skirts(it,m);
      isoBox(x,y,.8,.8,.053,m.dye,INK,'#20222e');
      for(const i of [-1,1]) {
        box(m,x,y+i*.38,.052,.8,.05,.035);
        box(m,x+i*.38,y,.052,.05,.71,.035);
      }
      if(fake) {
        ctx.save();ctx.setLineDash([T*.062,T*.06]);ctx.lineWidth=Math.max(1,T*.022);
        ctx.strokeStyle='#faa353';
        ctx.beginPath();
        for(const [a,b] of [[-.44,-.44],[.44,-.44],[.44,.44],[-.44,.44]])ctx.lineTo(...W2S(x+a,y+b,.1));
        ctx.closePath();ctx.stroke();ctx.restore();
        if(it.disabled && fl.phase==='raid')ctx.globalAlpha*=.55;
      }
      if(m.fine && m.strong>.055) {
        const reach=m.hot?.39:.18;
        ctx.save();ctx.globalAlpha*=m.strong*.67;
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const a=i*.231,b=j*.231;
          poly([W2S(x+a-.045,y+b,.06),W2S(x+a+.044,y+b,.06),
            W2S(x+clamp(a+m.sx*reach,-.36,.36),y+clamp(b+m.sy*reach,-.36,.36),.06)],'#090712');
        }
        ctx.restore();
      }
      for(const [i,j] of [[-1,-1],[-1,0],[0,-1],[-1,1],[0,0],[1,-1],[0,1],[1,0],[1,1]]) {
        const a=x+i*.231,b=y+j*.231;
        const h=H+(i===0&&j===0?.084:0)+(m.hot&&!reduceMotion?.03*Math.cos(it.anim*22+i+j):0);
        const tip=W2S(a,b,h),r=T*.066,p=W2S(a,b,.092),mid=[p[0],p[1]+r*.42];
        if(m.fine)pCyl(a,b,.084,.035,INK,m.trim,.05);
        const l=[p[0]-r,p[1]],right=[p[0]+r,p[1]];
        poly([tip,l,mid],m.left?'#dce7ea':'#555e71');poly([tip,mid,right],m.left?'#555e71':'#dce7ea');
        line2(tip,mid,m.hot?'#fff8e4':m.shine,Math.max(.7,T*.014));
        if(m.full)line2(m.left?l:right,tip,INK,.65);
      }
      pins(m,.377,.08);
      metalEdge(m,W2S(x+(m.left?-.377:.377),y+(m.left?.377:-.377),.09),W2S(x+.377,y+.377,.09));
      if(sp.edge)for(let k=0;k<6;k++) {
        const a=TAU*k/6;
        sparkAdd(sp,x+Math.cos(a)*.25,y+Math.sin(a)*.25,.25,Math.cos(a)*.68,Math.sin(a)*.68,1.3,.28,m.shine,.026,5);
      }
      sparkRun(sp,T);
    }
    // The tread sinks inside its frame. The motif is in floor coordinates
    // and the brass hammers move in time with the expanding pressure waves.
    ISO_ART.alarmplate=(it,x,y,T)=>{
      const m=forge(it,T), n=tier(it), tag=n===3&&it.branch==='B';
      const hue=m.sleeping?'#736b66':tag?'#ff5362':n===3?'#7fe3de':'#f0ad50';
      const age=m.hot&&!reduceMotion?clamp(1-it.anim/.8,0,1):0;
      const z=m.hot?.079:m.sleeping?.093:.143, tremor=Math.sin(age*TAU*3);
      const pt=(u,v,h=z+.013)=>W2S(x+u,y+v,h);
      const mark=(col,...pairs)=>poly(pairs.map(([u,v])=>pt(u,v)),col);
      groundShadow(x,y,.49,.42,.46);skirts(it,m);
      isoBox(x,y,.86,.86,.067,m.trim,m.dye,INK,0);
      isoBox(x,y,.77,.77,.01,INK,iron,INK,.067);
      isoBox(x,y,.67,.67,z-.058,m.dye,brass,iron,.058);
      pins(m,.377,.071);
      pCyl(x,y,.294,.015,INK,n===3?tag?'#863849':'#41727a':m.trim,z);
      pCyl(x,y,.256,.013,INK,'#241e2a',z+.016);
      mark(m.hot?pearl:hue,[0,-.185],[.089,-.125],[.124,.043],[.177,.104],[-.177,.104],[-.124,.043],[-.089,-.125]);
      mark(m.hot?hue:'#996143',[0,-.151],[.089,-.109],[.119,.061],[.046,.044]);
      line2(pt(-.168,.086),pt(.168,.086),pearl,Math.max(1,T*.027));
      pCyl(x+.05*tremor,y+.155,.047,.03,iron,hue,z+.025);
      pCyl(x,y-.162,.042,.03,INK,pearl,z+.024);
      if(m.fine)for(const d of [-1,1]){
        for(let i=0;i<3;i++)line2(pt(d*(.165+.046*i),-.29),pt(d*(.29),-.165-.046*i),m.trim,T*.015);
        metalEdge(m,pt(d*.325,-.31),pt(d*.325,.31));
      }
      if(n>1)for(const d of [-1,1]){
        const a=x+d*(.365+.029*tremor);
        isoBox(a,y,.098,.48,.115,n===3?hue:brass,m.dye,INK,.079);
        cog(m,a,y,.192,.094,it);
        if(n===3)for(const s of [-1,1]){
          const b=y+s*.313;
          pCyl(a,b,.074,.115,iron,m.trim,.104);
          if(tag){const p=W2S(a,b,.318);crystal3D(p[0],p[1],T*.084,hue,'#702536');}
          else{
            pCone(a,b,.101,.14,brass,m.trim,.22);
            pCyl(a,b,.038,.045,iron,hue,.326);
          }
        }
      }
      if(m.hot){
        glint(pt(0,0),m,.65,hue,.8);
        if(!reduceMotion)for(const t of [age,age-.31])if(t>=0&&t<.67){
          ctx.save();ctx.globalAlpha*=.86*(1-t/.67);
          const p=pt(0,0,.24+t*.75),r=T*(.22+t*.84);
          ctx.beginPath();ctx.ellipse(p[0],p[1],r,r*SP,0,0,TAU);
          ctx.strokeStyle=hue;ctx.lineWidth=Math.max(1,T*.028);ctx.stroke();ctx.restore();
        }
      }
    };
    // A winged heart lock distinguishes this portcullis from ordinary
    // gates. Only its centre slides, the housings flank the passage.
    ISO_ART.returngate=(it,x,y,T)=>{
      const m=forge(it,T),n=tier(it),tag=n===3&&it.branch==='B';
      const ax=doorAlongX(it.x,it.y),h=DOOR_H,d=fl.doors.get(key(it.x,it.y)),closed=d&&doorClosed(d);
      const fall=closed?m.hot&&!reduceMotion?clamp((.8-it.anim)/.2,0,1)**2:1:0;
      const z=.97-.86*fall,trim=n===3?tag?'#d99263':cobalt:n>1?brass:m.trim;
      const hue=closed?'#ffdd9c':m.sleeping?'#7d6676':tag?'#ff8b45':'#f15771';
      const point=(u,w=0)=>[x+(ax?u:w),y+(ax?w:u)];
      const pt=(u,w,k)=>W2S(...point(u,w),k);
      const beam=(u,w,k,b,a,v,c)=>isoBox(...point(u,w),ax?b:a,ax?a:b,v,c,iron,INK,k);
      for(let i=-2;i<=2;i++){
        const u=.152*i,base=z+Math.abs(i)*.041;
        beam(u,0,base,.058,.068,h-base,n===3?trim:cobalt);
        pCone(...point(u),.062,-.134,trim,'#766578',base);
        if(m.fine)metalEdge(m,pt(u,.038,base),pt(u,.038,h));
      }
      beam(0,0,z+.092,.82,.09,.062,trim);
      if(closed)beam(0,0,z+.59,.82,.088,.062,trim);
      for(const s of [-1,1]){
        const u=s*.435;
        beam(u,0,0,.13,.175,h,m.trim);
        for(const k of [.03,.19,.91,h-.07])beam(u,0,k,.171,.218,.088,trim);
        metalEdge(m,pt(u,.09,.28),pt(u,.09,.91));
        if(n>1){
          beam(u,.102,.345,.079,.063,.413,trim);
          for(const k of [.317,.723])beam(u,.115,k,.122,.084,.093,trim);
          const p=pt(u,.153,.553);
          crystal3D(p[0],p[1],T*.083,hue,m.dye);
        }
        if(n===3) {
          if(tag){
            pCone(...point(u,.21),.123,.182,brass,m.trim,1);
            const p=pt(u,.21,.984);
            crystal3D(p[0],p[1],T*.056,hue,brass);
          }else{
            for(let i=0;i<6;i++)ring3D(...point(u*.68,.105),.18+i*.149,.069,.029,trim,pearl);
          }
        }
      }
      beam(0,0,h-.097,1.05,.19,.142,trim);
      beam(0,0,h+.048,.71,.131,.034,m.dye);
      if(m.fine)for(const u of [-.4,-.23,0,.23,.4])cap(m,...point(u),h+.078,.032,!u);
      metalEdge(m,pt(-.51,.1,h+.039),pt(.51,.1,h+.039));
      for(const s of [-1,1]){
        poly([pt(0,.122,h-.085),pt(.43*s,.122,h+.041),pt(.27*s,.122,h-.161),pt(.138*s,.122,h-.135),pt(.11*s,.122,h-.23)],m.trim);
        line2(pt(0,.124,h-.085),pt(.43*s,.124,h+.041),pearl,T*.025);
      }
      const lock=pt(0,.152,h-.128);
      ydLivingHeart(ctx,lock[0],lock[1],T*.32,closed?1:.4,m.sleeping&&!closed);
      if(!m.sleeping||closed)glint(lock,m,.335,hue,closed?.88:.51);
      if(closed&&m.hot)glint(pt(0,.042,z),m,.53,hue,.63);
    };
    ISO_ART.spikes=(it,x,y,T)=>needles(it,x,y,T,false);
    ISO_ART.decoy=(it,x,y,T)=>needles(it,x,y,T,true);

    // Low traps are drawn on the floor pass so a walking hero occludes them.
    for(const type of ['trapdoor','snare','bait','web','cage','flood','miasma','oilslick']) {
      const original=TOP_ART[type];
      if(!original)continue;
      TOP_ART[type]=function(it,T,px,py,s) {
        if(detT(T)<14)return original(it,T,px,py,s);
        const m=forge(it,T),{x,y}=m;
        trapOnFloor(it,()=>{
          groundShadow(x,y,.43,.42,.3);skirts(it,m);
          if(type==='trapdoor'||type==='snare'||type==='bait') {
            for(const i of [-1,1])box(m,x,y+i*.39,.004,.76,.063,.029);
          }
        });
        original(it,T,px,py,s);
        trapOnFloor(it,()=>{
          if(m.fine&&m.strong>.12&&type!=='oilslick') {
            const r=type==='miasma'||type==='flood'?.27:.36;
            const p=W2S(x+(m.left?-r:r),y+(m.left?r:-r),type==='web'?.19:.06);
            glint(p,m,.19,m.shine,.66*m.strong);
          }
          if(type==='snare'||type==='bait') {
            cog(m,x+.37,y,.068,.103,it);
            cap(m,x-.365,y,.063,.065,true);
          } else if(type==='web') {
            pins(m,.36,.19);
            if(m.fine)for(let i=0;i<3;i++) {
              const u=(m.clock*.32+i*.34)%1, p=W2S(x+.32*u,y-.32*u,.036+.089*u*u);
              ctx.fillStyle=m.shine;ctx.fillRect(p[0],p[1],T*.024,T*.024);
            }
          } else if(type==='trapdoor') {
            pins(m,.38,.07);
            for(const i of [-1,1]) for(const j of [-1,1]) {
              const a=x+i*.32,b=y+j*.19;
              box(m,a,b,.052,.115,.063,.026);
              if(m.full)cap(m,a,b,.075,.025);
            }
          } else if(type==='miasma'||type==='flood') {
            const c=type==='flood'?'#87c6db':'#9bc576';
            pins(m,.29,.052);
            if(m.fine)for(let i=0;i<(m.hot?6:3);i++) {
              const u=(i*.335+m.clock*(m.hot?1.34:.48))%1;
              const p=W2S(x+.16*Math.cos(i*4.3),y+.16*Math.sin(i*4.3),u*(m.hot?.54:.27)+.05);
              ctx.save();ctx.globalAlpha*=.86*(1-u);
              ctx.strokeStyle=c;ctx.lineWidth=Math.max(.85,T*.017);ctx.beginPath();
              ctx.arc(p[0],p[1],Math.max(1,T*.045*u),0,TAU);ctx.stroke();ctx.restore();
            }
            glint(W2S(x,y,.12),m,.31,c,m.hot?.56:.19);
          } else if(type==='oilslick') {
            const u=(m.clock*.23)%1;
            for(let i=0;i<3;i++) {
              const a=x-.17+i*.085,b=y-.165+.19*u;
              line2(W2S(a,b,.014),W2S(a+.11,b-.035,.014),i?m.tint:m.shine,.87);
            }
          } else if(type==='cage') {
            for(let i=0;i<4;i++)cap(m,x+.33*Math.cos(i*TAU/4),y+.33*Math.sin(i*TAU/4),.065,.047,true);
          }
        });
      };
    }

    // A mirrored pair of brackets cradles the existing firing mechanism.
    // K projects the same solid geometry onto a standing face and a cut wall.
    const surrounds={
      arrows:[.08,.24,.63], fire:[.23,.22,.69], portrait:[.13,.08,.8],
      eyes:[.055,.15,.68], mirror:[.18,.08,.82], pendulum:[.18,.07,.29], bolt:[.15,.08,.84]
    };
    for(const [type,[inset,top,bottom]] of Object.entries(surrounds)) {
      const original=WALL_3D[type];
      if(!original)continue;
      WALL_3D[type]=(K,it,hot,T)=>{
        if(detT(T)<14)return original(K,it,hot,T);
        const m=forge(it,T), metal=[m.trim,m.dye,INK],enamel=[m.shine,m.trim,m.dye];
        const haunted=type==='mirror'||type==='portrait'||type==='eyes',
              edged=m.style==='arms'||m.style==='bars'||m.rt==='ice';
        ctx.save();
        if(m.fine&&m.strong>.06) {
          // Project the raised metal surround onto the stone behind it.
          K.plane(.002);ctx.save();ctx.globalAlpha*=.68*m.strong;
          ctx.fillStyle=INK;
          ctx.fillRect(inset+(K.S?m.sx:m.sy)*.19,top+.085,1-2*inset,bottom-top+.04);
          ctx.restore();screenT();
        }
        K.box(inset,1-inset,top,bottom,0,.026,metal);
        for(const x of [inset,1-inset]) {
          K.box(x-.034,x+.034,top-.028,bottom+.04,.02,.065,metal);
          for(const y of [top,bottom]) {
            K.box(x-.049,x+.049,y-.033,y+.033,.05,.083,enamel);
            if(m.fine) {
              const c=K.P(x,y,.087);
              crystal3D(c[0],c[1],T*.026,m.accent,m.dye);
            }
          }
        }
        K.plane(.03);
        ctx.strokeStyle=m.trim;ctx.lineWidth=.024;
        ctx.beginPath();ctx.moveTo(inset,bottom);
        ctx.lineTo(.5,bottom+.08);ctx.lineTo(1-inset,bottom);ctx.stroke();
        if(edged||haunted) {
          ctx.fillStyle=m.trim;
          for(const x of [.32,.5,.68]) {
            ctx.beginPath();ctx.moveTo(x-.045,bottom);ctx.lineTo(x+.045,bottom);
            ctx.lineTo(x,bottom+(x===.5?.14:.076));ctx.fill();
          }
        }
        screenT();original(K,it,hot,T);
        if(type==='arrows') {
          K.plane(.134);ctx.strokeStyle=m.trim;ctx.lineWidth=.017;
          for(const u of [.28,.5,.72]) {
            ctx.beginPath();ctx.arc(u,.43,.075,0,TAU);ctx.stroke();
          }
          screenT();
        }
        if(type==='fire'||type==='bolt'||hot) {
          const c=type==='fire'?'#ff8b38':type==='bolt'?'#81cdea':m.tint;
          glint(K.P(.5,.43,type==='fire'?.24:.12),m,hot?.56:.35,c,hot?.41:.21);
        }
        // Brass corner brackets continue to read as hardware on a cut wall.
        const u=m.left?inset:1-inset,p=K.P(u,top,.09);
        if(m.full)glint(p,m,.17,m.shine,.06+.33*m.strong);
        metalEdge(m,p,K.P(u,bottom,.09));
        metalEdge(m,p,K.P(1-u,top,.09));
        if(!m.sleeping&&type==='arrows'){
          K.plane(.14);
          for(const x of [.28,.5,.72]){
            ctx.fillStyle=hot?'#fff5cd':'#edc382';
            ctx.beginPath();ctx.moveTo(x,.35);ctx.lineTo(x+.047,.43);
            ctx.lineTo(x,.48);ctx.lineTo(x-.047,.43);ctx.fill();
          }
          screenT();
        }
        ctx.restore();
      };
    }

    for(const type of ['gate','tar','creak','falsedoor']) {
      const original=ISO_ART[type];
      if(!original)continue;
      ISO_ART[type]=(it,x,y,T)=>{
        if(detT(T)<14)return original(it,x,y,T);
        const m=forge(it,T), ax=doorAlongX(it.x,it.y),h=DOOR_H;
        for(const s of [-1,1]) {
          const bx=x+(ax?s*.437:0),by=y+(ax?0:s*.437);
          box(m,bx,by,0,.106,.106,h);
          for(const z of [.02,.24,h-.19,h-.05])box(m,bx,by,z,.138,.138,.078);
          if(m.fine)cap(m,bx,by,h+.03,.075,true);
        }
        original(it,x,y,T);
        const s=(ax?m.sx:m.sy)>0?-.44:.44;
        metalEdge(m,W2S(x+(ax?s:0),y+(ax?0:s),h+.044),W2S(x+(ax?s:0),y+(ax?0:s),h-.29));
        if(type==='gate'||type==='falsedoor') {
          const p=W2S(x+(ax?0:.08),y+(ax?.08:0),h);
          crystal3D(p[0],p[1],T*.072,m.accent,m.dye);
          if(m.hot)glint(p,m,.31,m.tint,.48);
        }
        if(type==='tar'&&m.hot)glint(W2S(x,y,.4),m,.39,'#ff9947',.36);
      };
    }

    for(const type of ['bones','coffin','musicbox','bell','powder','mimic']) {
      const original=ISO_ART[type];
      if(!original)continue;
      ISO_ART[type]=(it,x,y,T)=>{
        if(detT(T)<14)return original(it,x,y,T);
        const m=forge(it,T),o=fl.objects.get(key(it.x,it.y)),z=objTopZ(o);
        if(type==='bones'||type==='coffin')skirts(it,m);
        if(o&&m.fine&&m.strong>.05&&type!=='mimic') {
          // These sit on furniture. Only cast onto its tabletop, never a
          // second floor shadow for the underlying crate or barrel.
          const a=type==='musicbox'?-.09:type==='powder'?.12:0;
          const p=W2S(x+a,y+a,z),q=W2S(x+clamp(a+m.sx*.28,-.24,.24),y+clamp(a+m.sy*.28,-.24,.24),z);
          ctx.save();ctx.globalAlpha*=.66*m.strong;ctx.lineCap='round';
          line2(p,q,'#070813',T*.145);ctx.restore();
        }
        if(type==='coffin') {
          for(const u of [-1,1]) for(const v of [-1,1])box(m,x+u*.195,y+v*.34,.02,.087,.109,.22);
        } else if(type==='musicbox') {
          box(m,x-.1,y-.1,z,.35,.27,.05);
          slab3D([x-.25,y-.23],[x+.05,y-.23],.03,z,z+.295,m.trim,m.dye,INK);
        } else if(type==='powder') {
          box(m,x+.14,y+.14,z,.27,.27,.03);
        }
        original(it,x,y,T);
        if(type==='musicbox') {
          for(let k=0;k<6;k++) {
            const h=it.playUntil>fl.time?.02*Math.sin(k*2+m.clock*14):0;
            box(m,x-.2+k*.04,y-.047,z+.15,.032,.091,.028+h);
          }
          const q=W2S(x-.1,y-.21,z+.23);
          crystal3D(q[0],q[1],.047*T,m.accent,m.dye);
        } else if(type==='powder') {
          const a=W2S(x+.14,y+.14,z+.13);
          ctx.save();ctx.strokeStyle=m.trim;ctx.lineWidth=Math.max(.85,.024*T);
          for(const dz of [-.049,.057]) {
            ctx.beginPath();ctx.ellipse(a[0],a[1]+T*dz,.106*T,.045*T,0,0,Math.PI);ctx.stroke();
          }
          ctx.restore();
          glint(W2S(x+.18,y+.14,z+.36),m,.21,'#ffaa64',.36+.13*Math.cos(m.clock*12));
        } else if(type==='bell') {
          const h=o?z+.49:1.034;
          for(const d of [-1,1])cap(m,x+d*(o?.075:.28),y,h,.05,true);
        } else if(type==='bones') {
          if(m.fine)bone3D(x+.08,y+.28,x+.33,y-.12,.042,.044,m.trim,'#e2dac7');
          if(m.hot)glint(W2S(x,y,.2),m,.38,m.tint,.42);
        } else if(type==='coffin') {
          const lid=m.hot?.12:0;
          const sx=x+lid+(m.left?-.19:.19);
          metalEdge(m,W2S(sx,y-lid*.5+.35,.3),W2S(sx,y-lid*.5-.35,.3));
          for(const i of [-1,1])for(const j of [-1,1])cap(m,x+lid+i*.17,y-lid*.5+j*.35,.3,.04);
          const p=W2S(x+lid,y-lid*.5-.13,.35);
          crystal3D(p[0],p[1],T*.045,m.accent,m.dye);
        } else if(type==='mimic'&&m.hot) {
          const p=W2S(x,y+.28,Math.min(z,.45));
          glint(p,m,.26,'#e5954c',.35);
        }
      };
    }
    // Narrow highlights and emissive details on the room's counters.
    for(const type of ['rune','howl','fortify','altar','shackles','acid','veil']) {
      const original=ISO_ART[type];
      ISO_ART[type]=(it,x,y,T)=>{
        original(it,x,y,T);
        if(detT(T)<19 || it.broken)return;
        const m=forge(it,T),[a,b,h]=forms[type];
        if(type==='altar')for(const s of [-1,1]) {
          glint(W2S(x+s*.24,y,.64),m,.45,'#ffb566',.46+.068*Math.sin(m.clock*10+s));
        }
        if(type==='rune'||type==='acid')glint(W2S(x,y+(type==='rune'?.12:0),h*.75),m,.43,type==='rune'?'#86b4ff':'#8ac482',.27);
        if(type==='acid')return;
        const tapered=type==='rune'||type==='howl';
        const w=tapered?a*.616:a,d=tapered?b*.61:b;
        const py=type==='veil'?y+.1:y, side=m.sx>0?-w:w;
        metalEdge(m,W2S(x+side,py+d,h),W2S(x-side,py+d,h));
      };
    }
    // A firing nozzle or lightning rune briefly becomes a world-space light.
    // Register before the floor pass so nearby heroes and props see it too.
    floorShadow.lights=function(T) {
      if(fl.phase!=='raid'||detT(T)<15)return;
      const A=ydArchitecture;
      for(const it of fl.items.values()) {
        if(!(it.anim>0)||(it.type!=='bolt'&&it.type!=='fire'))continue;
        const d=wallDirs(it.x,it.y)[0];if(!d)continue;
        const room=roomOf(it.x+d[0],it.y+d[1]),a=A.byRoom[room];
        if(!a)continue;
        const fire=it.type==='fire',t=reduceMotion?0:realNow;
        const reach=fire?1.12+.05*Math.sin(t*12):.76;
        const power=Math.min(1,it.anim*4)*(fire?.96:.88);
        const l={room,gx:it.x+.5+reach*d[0],gy:it.y+.5+reach*d[1],z:.62,
          color:fire?'#ffa25a':'#93ccff',radius:fire?2.16:2.52,prop:true,power};
        A.active.push(l);a.lamps.push(l);
      }
    };

    // Purchased tiers only. A matching room grants a combat trait but
    // doesn't change which physical mechanism was installed.
    function tier(it){
      if(TRAPS[it.type])return Math.min(3,it.lvl||1);
      if(typeof ydDecorTier==='function')return ydDecorTier(it.x,it.y,it.type);
      return Math.min(3,1+(fl.rooms[roomOf(it.x,it.y)]?.lvl||0));
    }
    // Solid plinths belong behind the monument, or they hide its runes.
    function plinth(it,x,y,n) {
      if(n<2||it.broken)return;
      const trim=n===3?brass:'#938676';
      if(it.type==='rune'||it.type==='howl') {
        isoBox(x,y,.71,.56,.14,trim,iron,INK,.02);
        isoBox(x,y,.60,.48,.06,'#514c52',iron,INK,.15);
      }else if(it.type==='shackles')isoBox(x,y,.46,.39,.093,trim,iron,INK,0);
    }
    const brass='#d9ae6d', cobalt='#839ebb', pearl='#f3dfb8', iron='#424252';
    function fittings(it,m) {
      const t=it.type,n=tier(it), high=n===3,B=high&&it.branch==='B';
      const {x,y,T}=m,metal=high?(B?cobalt:brass):'#938676', glow=B?'#88dce4':'#e47045';
      const pt=(a,b,h)=>W2S(x+a,y+b,h);
      const block=(a,b,z,w,d,h,c=metal)=>isoBox(x+a,y+b,w,d,h,c,iron,INK,z);
      const rod=(a,b,z,u,v,h,w=.039,c=metal)=>rod3D([x+a,y+b,z],[x+u,y+v,h],w,c,pearl);
      const stud=(a,b,z,r=.044,c=metal)=>pCyl(x+a,y+b,r,.041,INK,c,z);
      const barb=(a,b,z,h,r=.052,c=metal)=>pCone(x+a,y+b,r,h,c,iron,z);
      const stone=(a,b,z,r,c=glow)=>{const p=pt(a,b,z);crystal3D(p[0],p[1],T*r,c,iron);};
      const circle=(a,b,z,r,c=metal)=>ring3D(x+a,y+b,z,r,.039,c,pearl);
      function post(a,b,z,h,r=.055) {
        pCyl(x+a,y+b,r,h,iron,metal,z);stud(a,b,z+h,r*1.24);
      }
      function candle(a,b,z,s=1) {
        pCyl(x+a,y+b,.045*s,s*.16,'#b59d7e',pearl,z);
        const p=pt(a,b,z+s*.16);flame(p,T,.82*s);glint(p,m,.22*s,'#ed9249',.48);
      }
      function chain(a,b,u,v,z) {
        const count=m.fine?6:3;
        for(let i=0;i<=count;i++)circle(a+(u-a)*i/count,b+(v-b)*i/count,z,.052);
      }
      const sides=[-1,1];
      if(t==='spikes'||t==='decoy') {
        for(const i of sides){
          block(i*.39,0,.089,.073,.82,.055);
          for(const j of sides) {
            stud(i*.39,j*.38,.145,.074);
            if(high)barb(i*.39,j*.38,.18,.18,.061,B?cobalt:pearl);
          }
        }
        if(high&&B)for(const d of sides)chain(-.31,d*.36,.31,d*.36,.15);
        else if(high)for(const i of sides)for(const j of sides)stone(i*.115,j*.115,.13,.06,t==='decoy'?'#d296df':'#cc5142');
      }else if(t==='web'){
        for(const i of sides)for(const j of sides){
          post(i*.36,j*.36,.15,high?.21:.11,.042);
          rod(i*.36,j*.36,high?.37:.27,0,0,.048,.021,'#b0c2d7');
        }
        if(high&&B){
          pCyl(x,y,.147,.21,'#b5b4bb','#eae5da',.064);
          for(const z of [.08,.17,.24])circle(0,0,z,.145,'#ebe2d5');
        }else if(high)for(const i of sides)for(const j of sides)stone(i*.36,j*.36,.44,.066,'#9acf67');
      }else if(t==='trapdoor'){
        for(const i of sides){
          block(i*.38,0,.056,.091,.87,.054);
          for(const j of sides)stud(i*.38,j*.29,.11,.053);
          if(B)for(let k=-2;k<=2;k++)barb(i*.33,k*.15,.105,.17);
          else if(high)chain(-.36,i*.37,.36,i*.37,.125);
        }
        if(!m.hot) {
          block(0,0,.075,.17,.18,.042);
          if(high)stone(0,0,.148,.066,B?cobalt:'#b499ee');
        }
      }else if(t==='cage'){
        const raised=cageShut(it),z=raised?.97:.025;
        for(const i of sides)for(const j of sides){
          post(i*.413,j*.413,z,.124,.066);
          if(high&&!B)barb(i*.413,j*.413,z+.15,.205,.078,pearl);
          if(B)circle(i*.31,j*.31,z+.155,.096,cobalt);
        }
        if(high)for(const i of sides){
          if(B)chain(-.37,i*.42,.37,i*.42,z+.17);
          else for(let j=-1;j<=1;j++)barb(i*.41,j*.199,z+.05,.143);
        }
      }else if(t==='snare'||t==='bait'){
        for(const i of sides){
          post(i*.38,0,.032,.13,.081);
          if(B)chain(i*.36,-.03,i*.27,-.41,.03);
          else if(high)for(let j=-2;j<=2;j++)barb(j*.138,i*.31,.069,.134,.061,pearl);
          else rod(i*.38,0,.164,i*.36,.29,.04,.063);
        }
        if(t==='bait')for(let k=0;k<n;k++)stud(.017,0,.126+k*.033,.093,brass);
      }else if(t==='miasma'||t==='flood'||t==='oilslick'){
        const fluid=t==='flood'?'#75c6ed':t==='miasma'?'#a2c46a':'#aa88c8';
        for(const i of sides) {
          post(i*.29,-.31,.04,.181,.086);
          rod(i*.29,-.31,.22,i*.19,-.17,.205,.084);
          if(B)stone(i*.29,-.31,.33,.111,fluid);
          else if(high) {
            if(t==='oilslick')candle(i*.29,-.31,.258);
            else {post(i*.29,-.31,.253,.16,.069);stud(i*.29,-.31,.415,.088,fluid);}
          }
        }
        if(high) {
          if(B)circle(0,0,.067,.335,fluid);
          else for(let k=-1;k<=1;k++)stud(.18*k,.295,.06,.085,fluid);
        }
      }else if(t==='gate'||t==='creak'||t==='tar'||t==='falsedoor'){
        const ax=doorAlongX(it.x,it.y),h=1.285;
        const P=(u,d,z)=>ax?pt(u,d,z):pt(d,u,z);
        const lintel=(u,z,w,h)=>ax?block(u,0,z,w,.16,h):block(0,u,z,.16,w,h);
        lintel(0,h,.97,.072);
        for(const i of sides) {
          lintel(i*.41,.04,.13,.15);
          lintel(i*.41,h-.075,.155,.20);
          if(high&&!B)barb(ax?i*.41:0,ax?0:i*.41,h+.121,.214,.083,pearl);
          if(B) {
            const p=P(i*.422,.07,h+.149);
            crystal3D(p[0],p[1],T*.097,t==='tar'?'#de7542':'#9ee3e6',iron);
          }
        }
        if(high&&B&&t==='gate'){
          poly([P(-.37,.1,1.26),P(.37,.1,1.26),P(.37,.1,.79),P(-.37,.1,1.01)],'#9baaba');
          line2(P(.37,.1,.79),P(-.37,.1,1.01),pearl,T*.041);
        } else if(high){
          for(let k=-2;k<=2;k++){
            const p=P(k*.145,.085,h+.052-(B?.21-.042*Math.abs(k):0));
            if(B)line2(P(k*.145,.085,h+.063),p,metal,T*.026);
            crystal3D(p[0],p[1],T*(k?.042:.078),t==='tar'?'#ff8e4e':B?'#b8e3fc':glow,iron);
          }
          if(t==='tar'&&!B)for(const i of sides)candle(ax?i*.23:0,ax?0:i*.23,h+.064,.72);
          if(t==='creak'&&!B)line2(P(-.38,.114,.21),P(.38,.114,1.05),brass,.086*T);
          if(t==='falsedoor'&&!B)for(let j=0;j<3;j++)line2(P(-.35,.105,.24+j*.26),P(.35,.105,.24+j*.26),brass,T*.045);
        }
      }else if(t==='bones'){
        for(const i of sides)skull3D(x+i*.27,y-.18,.018,.116,high?pearl:'#c4b197');
        if(B)for(const i of sides)chain(-.22,i*.28,.23,i*.28,.054);
        else if(high)for(const i of sides)candle(i*.28,.215,.014,1.18);
      }else if(t==='coffin'){
        const a=m.hot?.119:0,b=-a*.5;
        for(const i of sides){
          block(a+i*.206,b,.30,.043,.82,.05);
          if(B)chain(a-.18,b+i*.26,a+.18,b+i*.26,.364);
          else if(high)candle(a+i*.16,b-.31,.346);
        }
        if(high&&!B)skull3D(x+a,y+b+.17,.354,.097,pearl);
        else if(B)block(a,b,.352,.164,.149,.081);
      }else if(t==='rune'||t==='howl'){
        const h=t==='rune'?.95:.82;
        for(const i of sides) {
          block(i*.259,0,.19,.087,.175,high?h-.215:.28);
          if(high)stone(i*.259,0,h+.047,.085,t==='rune'?'#83c8ff':'#8bd3ca');
        }
        if(high) {
          if(t==='rune') {
            block(0,0,h,.43,.32,.073);circle(0,0,h+.089,.19);
            stone(0,0,h+.222,.114,'#83c8ff');
          }else{
            for(const i of sides)rod(i*.155,0,h,i*.242,.02,h+.31,.056,'#8bd3ca');
            skull3D(x,y,h+.018,.136,pearl);
          }
        }
      }else if(t==='altar'){
        block(0,.27,.11,.78,.024,.047);
        for(const i of sides){
          block(i*.325,-.18,.439,.104,.116,high?.47:.19);
          candle(i*.325,-.18,high?.917:.635);
        }
        if(high){block(0,-.184,.858,.69,.129,.072);skull3D(x,y-.185,.937,.131,pearl);}
      }else if(t==='veil'){
        block(0,.1,.95,.934,.151,.112);
        for(const i of sides){
          block(i*.405,.138,.03,.099,.094,.93);
          if(high){barb(i*.405,.138,1.059,.234,.08);chain(i*.07,.137,i*.39,.137,1.082);}
        }
        if(high)skull3D(x,y+.102,1.083,.112,pearl);
      }else if(t==='fortify'){
        for(const i of sides)for(const j of sides) {
          block(i*.309,j*.309,.55,.183,.183,high?.324:.161);
          if(high)block(i*.309,j*.309,.856,.222,.222,.069);
        }
        if(high)for(const i of sides){block(i*.347,0,.55,.103,.58,.122);block(0,i*.347,.55,.58,.103,.122);}
      }else if(t==='acid'){
        for(const z of [.09,.328])circle(0,0,z,.307);
        if(high)for(const i of sides){
          post(i*.323,0,0,.681,.043);
          rod(i*.323,0,.676,i*.165,0,.683,.084);stone(i*.165,0,.571,.063,'#a2c567');
        }
      }else if(t==='shackles'){
        block(0,0,.84,.334,.222,.121);
        if(high)for(const i of sides){
          chain(0,-.043,i*.35,-.295,.095);
          post(i*.356,-.291,.06,.45);barb(i*.356,-.291,.538,.208,.066);
        }
      }else{
        const o=fl.objects.get(key(it.x,it.y)),h=objTopZ(o);
        if(t==='bell'){
          const z=o?h+.476:.98;
          block(0,0,z,.49,.109,.076);
          for(const i of sides) {
            if(o)post(i*.21,0,h,.47,.038);
            if(B)candle(i*.19,0,z+.086);
            else if(high)skull3D(x+i*.19,y,z+.089,.087,pearl);
          }
          if(high&&!B)barb(0,0,z+.068,.19,.079);
        }else if(t==='musicbox'){
          block(.134,-.081,h,.12,.166,.126);rod(.131,-.081,h+.144,.234,-.081,h+.235,.051);
          if(high){
            if(B){circle(-.105,-.095,h+.191,.173);stone(-.09,-.097,h+.331,.09,'#b69cea');}
            else skull3D(x-.106,y-.09,h+.218,.104,pearl);
          }
        }else if(t==='powder'){
          for(const i of sides){
            const a=i<0?-.142:.108,b=i<0?.119:-.123;
            post(a,b,h,.205,.101);stud(a,b,h+.151,.109,brass);
            if(B)barb(a,b,h+.243,.225,.096,cobalt);
            else if(high)candle(a,b,h+.245);
          }
        }else if(t==='mimic'){
          for(const i of sides){
            barb(i*.245,.075,h+.053,.167,.085,pearl);
            if(B)for(let k=0;k<3;k++)stud(i*.193,-.095,h+.069+k*.054,.084,brass);
            else if(high)barb(i*.176,-.081,h+.041,.305,.078,'#d59b62');
          }
          if(high&&!B)skull3D(x,y+.094,h+.079,.108,pearl);
        }
      }
    }


    function wallUpgrade(K,it,T){
      const high=tier(it)===3,B=high&&it.branch==='B',t=it.type;
      const [x,top,bottom]=surrounds[t],metal=high?(B?cobalt:brass):'#938676';
      const box=(a,b,u,v,d=.105)=>K.box(a,b,u,v,.021,d,[metal,iron,INK]);
      const gem=(u,v,r,color)=>{const p=K.P(u,v,.137);crystal3D(p[0],p[1],T*r,color,iron);};
      const eye=(u,v,w)=>{
        ctx.save();K.plane(.137);
        ctx.beginPath();ctx.ellipse(u,v,w,.59*w,0,0,TAU);ctx.fillStyle='#ffcb6e';ctx.fill();
        ctx.beginPath();ctx.ellipse(u,v,w*.25,.54*w,0,0,TAU);ctx.fillStyle=INK;ctx.fill();ctx.restore();
      };
      box(x-.036,1.036-x,top-.084,top+.001);
      for(const i of [-1,1]){
        const u=.5+i*(.493-x);
        box(u-.061,u+.061,top-.057,top+.099,.134);
        if(t==='fire'||t==='bolt'||t==='arrows'){
          box(u-.049,u+.049,top+.117,bottom+.027);
          if(t==='fire')gem(u,bottom,.064,'#eb833d');
        }
        if(!high)continue;
        if(B){
          const end=bottom+.132;
          line2(K.P(u,bottom,.127),K.P(u,end,.127),metal,T*.039);
          gem(u,end,.082,t==='arrows'?'#9cca74':'#99bddd');
        }else{
          const a=K.P(u-.059,top,.131),b=K.P(u+.059,top,.131);
          poly([a,b,K.P(u+i*.094,top-.232,.124)],brass);
          line2(a,K.P(u+i*.094,top-.232,.124),pearl,T*.013);
        }
      }
      if(!high)return;
      if(t==='eyes'||t==='portrait'||t==='mirror'){
        if(B)eye(.5,top-.029,.135);
        else {for(const u of [.31,.5,.69])gem(u,top-.067,.062,'#dc8060');}
      } else if(t==='pendulum'){
        if(B){
          const q=K.P(.5,.749,.162);
          poly([[q[0]-.21*T,q[1]],[q[0]+.21*T,q[1]],[q[0],q[1]+.239*T]],'#98bacc');
        }else for(const i of [-1,1]){
          const a=K.P(.5,.13,.138),b=K.P(.5+i*.257,.673,.133);
          line2(a,b,metal,T*.049);line2([b[0]-.092*T,b[1]],[b[0]+.092*T,b[1]],pearl,T*.074);
        }
      } else if(t==='fire'){
        for(const u of B?[.31,.69]:[.5]) {
          const v=B?.431:.197;
          box(u-.074,u+.074,v-.068,v+.068,.141);gem(u,v,.061,'#ffb05e');
        }
      } else if(t==='arrows'){
        for(const u of [.28,.5,.72]){
          const v=B?.619:.235;
          box(u-.078,u+.078,v-.047,v+.047,.121);gem(u,v,.041,B?'#b3d58c':pearl);
        }
      } else if(t==='bolt'){
        for(const i of [-1,1]){
          const p=K.P(.5+i*.317,.399,.144),q=K.P(.5+i*.282,B?.789:.133,.152);
          line2(p,q,metal,T*.043);crystal3D(q[0],q[1],T*.085,'#84d1ec',iron);
        }
      }
    }
    // Preserve the established drawing order, clipping and animation of
    // each mechanism. A caged hero still needs the two-pass railing.
    for(const t of [...Object.keys(TRAPS),...Object.keys(BUILDINGS),'bait']){
      const wall=WALL_3D[t],floor=TOP_ART[t],standing=ISO_ART[t];
      if(wall)WALL_3D[t]=(K,it,hot,T)=>{
        wall(K,it,hot,T);
        if(tier(it)>1){ctx.save();screenT();wallUpgrade(K,it,T);ctx.restore();}
      };
      if(floor)TOP_ART[t]=(it,T,px,py,s)=>{
        floor(it,T,px,py,s);
        if(!it.broken&&tier(it)>1)trapOnFloor(it,()=>fittings(it,forge(it,T)));
      };
      if(standing&&t!=='alarmplate'&&t!=='returngate')ISO_ART[t]=(it,x,y,T)=>{
        const n=tier(it);
        if(BUILDINGS[t])plinth(it,x,y,n);
        standing(it,x,y,T);
        if(!it.broken&&n>1){ctx.save();fittings(it,forge(it,T));ctx.restore();}
      };
    }

    return floorShadow;
  })();

