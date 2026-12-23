  /* Architecture and light. Everything here is derived from the layout. No
     gameplay random numbers and no extra save data. Footprints: furniture.js. */
  const ydInteriors = {
    library:   ['#6c2b3c','#be9862','#a5d8ff','books'],
    cellar:    ['#385658','#9d896b','#81cee1','flasks'],
    sanctuary: ['#443967','#b69875','#b9acff','relics'],
    barracks:  ['#543449','#b9885d','#a4cbee','arms'],
    goblin:    ['#4b572c','#aa8954','#c8d788','flasks'],
    spider:    ['#483c5a','#867e8c','#bbb4ed','bones'],
    ogre:      ['#583629','#b59970','#f0b37c','bones'],
    haunt:     ['#364769','#adaa9e','#99e6e3','books'],
    bats:      ['#4d394b','#9e8077','#d1abf4','relics'],
    ossuary:   ['#482a40','#c3a470','#f4e1ae','bones'],
    armory:    ['#343f51','#a18868','#aac5e2','arms'],
    forge:     ['#60281e','#bf7549','#ff9953','arms'],
    prison:    ['#403b37','#8b7761','#a3c4c6','bars'],
    junk:      ['#554732','#b78453','#f5cd94','flasks'],
    gallery:   ['#6b2337','#c49b58','#e5b3cd','relics'],
    lab:       ['#274b46','#bb8d58','#88e5b5','flasks'],
    graveyard: ['#32413c','#948775','#74d3bd','bones'],
    abyssgate: ['#561e2a','#bc825a','#fb8172','bars'],
    guard:     ['#5e3227','#b98f58','#f2c06c','arms'],
    nursery:   ['#544160','#b99970','#f0b2ce','books']
  };
  const ydWards = {
    fog:'#b1c8d9', swamp:'#9dc773', grotto:'#799afe', crypt:'#c194ee',
    vault:'#f5b25d', haven:'#ffe7a2', gears:'#d38154', hush:'#85a2c2', ice:'#83dcff',
    draft:'#a9d6d0', oblivion:'#c7b6d9', heat:'#ff9350', dark:'#9a78d8'
  };
  const ydBaseRooms = ['library','cellar','sanctuary','barracks'];
  const ydLamps = { torch:'#ffb26d', heart:'#ff6c7d', flame:'#ffac67' };
  const ydArchitecture = { rooms:[], faces:new Map(), occupied:new Set(), lights:[], windows:[], active:[], textures:new Map() };
  const ydFaceKey = (i, face) => i * 2 + (face === 'E' ? 1 : 0);
  function ydInterior(R,used=new Set()) {
    // All four layouts also apply when a family or ward replaces the defaults.
    const W=R.x1-R.x0+1, H=R.y1-R.y0+1, seed=tileHash(R.cx*31+W,R.cy*79+H+29);
    let v=(seed>>>9)%4;
    if(used.size===4) used.clear();
    while(used.has(v)) v=(v+1)%4;
    if(R.look>=0) v=R.look;   // a room of a raid keeps its furniture when others change (raid_digging.js)
    used.add(v);
    const base=v;
    if(R.rk) v=(v+KIDS.indexOf(R.rk)+1)%4;
    const theme=R.rk || ydBaseRooms[v];
    const [dye,trim,glass,shelf]=ydInteriors[theme]||ydInteriors.library;
    const ward=ydWards[R.rt];
    // Office thumbnails reuse these carpets without a dungeon tile map.
    const stone=R.kind==='room' && Array.isArray(R.tiles) && ydCavePalette[R.rk||R.rt];
    return {R,W,H,level:ydExpansion(R),seed,v,base,theme,dye,trim,glass:ward||glass,ward,shelf,props:[],stone};
  }
  function ydPlan() {
    const A=ydArchitecture;
    const sig=fl.rooms.map(r=>(r.rk||'')+':'+(r.rt||'')+':'+ydExpansion(r)).join('|');
    if(A.tiles===fl.tiles && A.sig===sig) return A;
    // Expansion changes the room in place, without rebuilding fl.tiles.
    if(A.tiles===fl.tiles) wcClear();
    A.halls=[]; A.levelled=[]; A.rims=new Map();
    A.tiles=fl.tiles; A.sig=sig; A.rooms=[]; A.byRoom=[]; A.windows=[]; A.faces.clear(); A.occupied.clear(); A.lights=[];
    for(const t of WA.torches) {
      const room=roomOf(Math.floor(t.gx),Math.floor(t.gy));
      A.lights.push({...t,i:t.y*WW+t.x,room,color:ydLamps.torch,radius:3.75,torch:true,z:1.04});
    }
    const used=new Set();
    for(const R of fl.rooms) {
      if(R.kind!=='room') {
        if(ydExpansion(R)) {
          const hall={R,level:ydExpansion(R),theme:'armory',trim:'#bf915c',glass:'#c1d9e3',
            dye:'#66333d',v:tileHash(R.x0,R.y0)%4,W:R.x1-R.x0+1,H:R.y1-R.y0+1};
          A.halls[R.id]=hall; A.levelled.push(hall);
        }
        continue;
      }
      const a=ydInterior(R,used), sides=[[],[]], roll=texRand(a.seed+a.v*31);
      A.rooms.push(a);A.byRoom[R.id]=a;if(a.level) A.levelled.push(a);
      function add(x,y,face) {
        const i=y*WW+x, s=face==='S';
        if(!WA.stand[i] || WA.torchAt.has(i)) return;
        sides[+!s].push({x,y,i,face,a,room:R.id,gx:x+(s?.5:1.04),gy:y+(s?1.04:.5),rank:roll()});
      }
      if(R.form) {
        for(const [x,y] of R.tiles) {
          if(tileAt(x,y-1)===WALL) add(x,y-1,'S');
          if(tileAt(x-1,y)===WALL) add(x-1,y,'E');
        }
      } else {
        for(let x=R.x0;x<=R.x1;x++) add(x,R.y0-1,'S');
        for(let y=R.y0;y<=R.y1;y++) add(R.x0-1,y,'E');
      }
      // Keep at least one source of moonlight, even in a three-tile room.
      if(sides[1].length>sides[0].length || (sides[0].length===sides[1].length && (a.v&1))) sides.reverse();
      sides.forEach(arr=>arr.sort((l,r)=>r.rank-l.rank));
      const busy=new Set();
      if(R.rt && RFX_PLAN[R.rt]) for(const q of rfxPlan(R).props)
        busy.add(key(Math.floor(q.x),Math.floor(q.y)));
      function reserve(p,role) {
        if(!p) return;
        if(ydStandingFit.has(role)) {
          const k=key(Math.floor(p.gx),Math.floor(p.gy));
          if(busy.has(k)||A.occupied.has(k)) role='pillar';
          else A.occupied.add(k);
        }
        p.role=role;
        A.faces.set(ydFaceKey(p.i,p.face),p);
        if(role==='desk'||role==='altar') {
          const south=p.face==='S';
          A.lights.push({gx:p.x+(south?.156:1.158), gy:p.y+(south?1.158:.156), z:.67, room:R.id,
            color:'#ffb864',radius:1.6,prop:true,i:p.i,x:p.x,y:p.y});
        }
        if(role==='window') {
          p.color=a.glass; p.radius=4.18; A.lights.push(p); A.windows.push(p);
        }
      }
      if(a.stone) {
        // A seam of luminous ore instead of a stained-glass window.
        for(const side of sides) if(side.length) {
          const p=side[0];
          reserve(p,'seam');
          p.color=a.stone[4];p.radius=2.6;
          A.lights.push(p);
        }
      } else {
        reserve(sides[0].shift(),'window');
        if(sides[1].length>=3 || (!R.rk && sides[1].length>=2 && a.v%2)) reserve(sides[1].shift(),'window');
        const more=sides.flat().sort((l,r)=>l.rank-r.rank);
        // First reserve the piece that tells the room's story.
        reserve(more.shift(),ydFit[a.theme]||'desk');
        if((R.rk==='lab'||R.rk==='forge'||R.rk==='prison') && more.length>=2)
          reserve(more.pop(),R.rk==='forge'?'workbench':'pipe');
        if(more.length>=2 || !R.rk) reserve(more.shift(),'shelf');
        if(more.length && (!R.rk || more.length>=3)) reserve(more.pop(),'banner');
        if(!R.rk && more.length) reserve(more.pop(),'pillar');
        if(!R.rk && more.length) reserve(more.shift(),a.v&1?'pipe':'bars');
      }
      // Keep a clear centre. All freestanding pieces yield to real game objects.
      if(!R.rk && !a.stone) {
        const list=[
          ['chair','candelabra','bust','bowl','bottles'],
          ['sack','bucket','bottles','rat','sticks'],
          ['urn','candelabra','skullpile','vase','bones'],
          ['shield','sack','bucket','bowl','straw']
        ][a.v];
        const pts=R.tiles.filter(([x,y])=>!busy.has(key(x,y)) && !A.occupied.has(key(x,y))).filter(([x,y])=>x===R.x0||y===R.y0||x===R.x1||y===R.y1)
          .filter(([x,y])=>!R.doors.some(d=>Math.abs(d.x-x)+Math.abs(d.y-y)===1))
          .map(([x,y])=>[x,y,roll() + (x===R.x0 || y===R.y0 ? .6:0)])
          .sort((l,r)=>r[2]-l[2]);
        const n=Math.min(pts.length,R.rt?2:Math.max(3,Math.min(list.length,Math.round(a.W*a.H/5))));
        for(let j=0;j<n;j++) {
          const [tx,ty]=pts[j], x=tx+(tx===R.x0?.38:tx===R.x1?.73:.45), y=ty+(ty===R.y0?.38:ty===R.y1?.73:.5);
          const p={t:list[j],x,y,h:j===0?.85:.58,s:.8,v:(a.seed+j)%4,seed:a.seed%500+j};
          a.props.push(p);

        }
      }
      ydTuck(R,a.props);
      a.shapes=R.rk?kindProps(R).filter(p=>roomOf(Math.floor(p.x),Math.floor(p.y))===R.id):a.props;
      a.fxShapes=R.rt && RFX_PLAN[R.rt]?rfxPlan(R).props:[];
      for(const p of a.shapes) {
        const lamp=ydFloorLamps[p.t];
        if(!lamp||A.occupied.has(key(Math.floor(p.x),Math.floor(p.y)))) continue;
        A.lights.push({gx:p.x,gy:p.y,z:lamp[1],room:R.id,color:lamp[0],radius:lamp[2],prop:true});
      }
    }
    for(const a of A.levelled) for(const [x,y] of a.R.tiles) for(const [dx,dy] of DIRS) {
      if(tileAt(x+dx,y+dy)!==WALL) continue;
      const i=(y+dy)*WW+x+dx, old=A.rims.get(i);
      if(!old||old.level<a.level) A.rims.set(i,a);
    }
    fl.doors.forEach(d=>{   // the face of a hidden passage that lies across it
      if(!d.secret) return;
      const i=d.y*WW+d.x, face=d.horiz?'E':'S', room=roomOf(d.x+(d.horiz?1:0),d.y+(d.horiz?0:1));
      A.faces.set(ydFaceKey(i,face),{x:d.x,y:d.y,i,face,room,role:'false',a:A.byRoom[room]||A.halls[room]});
    });
    if(fl.heart) A.lights.push({gx:fl.heart.x+.5,gy:fl.heart.y+.5,room:fl.heart.room,color:ydLamps.heart,radius:2.6,heart:true});
    return A;
  }
  function ydPropFree(x,y) {
    const tx=Math.floor(x),ty=Math.floor(y),k=key(tx,ty);
    return !fl.items.has(k) && !fl.objects.has(k) && !isHeart(tx,ty) && !(fl.gem && fl.gem.x===tx && fl.gem.y===ty) && tileAt(tx,ty)===FLOOR;
  }
  const ydFloorLamps={
    candelabra:['#ffbe74',.97,2.1],candlesB:['#81baff',.43,1.63],
    candlesW:['#ffc36b',.43,1.67],brazier:['#ff8339',.49,2.88],
    campfire:['#ff9136',.4,2.9],shroom:['#87ca6a',.28,1.17]
  };
  function ydPrepareLights(T) {
    const A=ydPlan(), q=detT(T);
    A.active.length=0;
    for(const a of A.rooms) {if(a.lamps) a.lamps.length=0; else a.lamps=[];}
    for(const l of A.lights) {
      if(l.i!==undefined && fl.items.has(key(l.x,l.y))) continue;
      const exposure=l.i===undefined?1:clamp((WA.cur[l.i]/WALL_H-.35)*2,0,1);
      if(!exposure)continue;
      if(l.prop && (q<14 || !ydPropFree(l.gx,l.gy))) continue;
      if(!l.heart && q<10) continue;
      l.steady=exposure*(l.heart?.93:.91);
      l.power=exposure*(l.torch || l.prop ? .31+.69*torchFlicker(l.gx,l.gy) : l.heart ? (typeof ydPulse==='function'?.70+.45*ydPulse(0):.81) : .91);
      A.active.push(l);
      if(A.byRoom[l.room]) A.byRoom[l.room].lamps.push(l);
    }
    ydSpellLamps(T);
  }
  // Sample the same uncovered lights used to project pools and window bars.
  // Never send light through the wall that separates two rooms.
  function ydCharacterLight(wx,wy) {
    // Flame animation affects the light pool, never the angle of the cast.
    // Blend nearby directions with distance-weighted irradiance. Opposing
    // lamps shorten and soften the umbra instead of swapping it each frame.
    if(!gfxHas.light())return {strength:.62,shade:0,color:'#acbada',dx:0,dy:0};
    let strength=0, color='#acbada', dx=0, dy=0, weight=0, key=0, moment=0;
    if(fl && fl.tiles===ydArchitecture.tiles) {
      const room=roomOf(Math.floor(wx),Math.floor(wy));
      const a=ydArchitecture.byRoom[room];
      for(const l of (a&&a.lamps || ydArchitecture.active)) {
        if(l.room!==room) continue;
        const x=l.gx-wx,y=l.gy-wy,d=(x*x+y*y)/(l.radius*l.radius);
        if(d>=1) continue;
        let f=(1-d)/(1+1.54*d);
        if(l.role==='window') {
          const off=l.face==='S'?x:y;
          f*=.54+.46*Math.max(0,1-Math.abs(off)*1.3);
        }
        // A brief flash (no steady component) only adds illumination.
        const level=f*(l.steady||0), w=level*level;
        dx+=w*x;dy+=w*y;weight+=w;moment+=w*Math.sqrt(x*x+y*y);
        if(level>key){key=level;color=l.color;}
        if(!l.steady&&f*l.power>Math.max(key,strength))color=l.color;
        strength=Math.max(strength,f*l.power);
      }
    }
    const coherence=weight?Math.hypot(dx,dy)/Math.max(weight*.38,moment):0;
    if(weight){dx/=weight;dy/=weight;}
    return {strength:Math.min(strength,1),shade:key*coherence,color,dx,dy};
  }
  function ydLooseProps(SO,T) {
    if(detT(T)<14) return;
    for(const a of ydArchitecture.rooms) {
      if(!a.props.length || !roomSeen(a.R,T)) continue;
      for(const p of a.props) if(ydPropFree(p.x,p.y)) SO.push([p.x+p.y,5,p,p.x,p.y,p.h]);
    }
  }
  // Stone is painted once into a small bank of reusable transparent plates.
  // Keeping the grain snapped to pixels avoids crawling speckles while panning.
  function ydPlate(id,w,h,paint) {
    const bank=ydArchitecture.textures;
    if(bank.has(id)) return bank.get(id);
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const g=c.getContext('2d'); g.scale(w,h); paint(g);
    bank.set(id,c); return c;
  }
  function ydStroke(g,points,col,width) {
    g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
    g.stroke();
  }
  function ydStone(mode,seed) {
    const v=seed%9, face=mode==='wall';
    return ydPlate(mode+v,72,face?120:72,g=>{
      const r=texRand(1007+v*87),cap=mode==='cap', dark='#070c1a';
      const edge=g.createLinearGradient(0,0,.1,1);
      edge.addColorStop(0,'#00041684'); edge.addColorStop(.24,'#00031505');
      edge.addColorStop(.75,'#080a120e');edge.addColorStop(1,'#04061599');
      if(face) {
        g.fillStyle=edge;g.fillRect(0,0,1,1);
        for(let j=0;j<5;j++) {
          const y=j/5, split=(j%2?.16:.6)+r()*.24;
          for(const [x,w] of [[0,split],[split,1-split]]) {
            g.fillStyle=r()<.5?'#070a1c24':'#a0baff12';
            g.fillRect(x,y,w,.18);
            g.fillStyle='#0809168c'; g.fillRect(x,y,w,.014); g.fillRect(x,y,.021,.2);
            g.fillStyle='#d5daff29';g.fillRect(x+.03,y+.016,w-.045,.009);
            g.fillStyle='#00061577'; g.fillRect(x+.03,y+.17,w*r(),.022);
          }
        }
        g.fillStyle=dark+'b5';g.fillRect(0,.068,1,.05);g.fillRect(0,.893,1,.107);
        g.fillStyle='#b9ccdf45';g.fillRect(0,.045,1,.012);g.fillRect(0,.872,1,.015);
      } else {
        const d=cap?.063:.028;
        g.fillStyle=cap?'#0005165a':'#0a142243';g.fillRect(0,0,1,1);
        g.fillStyle=cap?'#bec9e52e':'#c6c1ac18';
        g.beginPath();g.moveTo(d,d+.033);g.lineTo(d+.04,d);g.lineTo(.9,d);
        g.lineTo(1-d,.12);g.lineTo(1-d,.85);g.lineTo(.86,1-d);g.lineTo(d,1-d);
        g.closePath();g.fill();
        ydStroke(g,[d,.87,d,d+.05,d+.04,d,.91,d],cap?'#d9dfdb63':'#ddd8c634',.019);
        ydStroke(g,[.04,1-d,.87,1-d,1-d,.86,1-d,.09],'#040a1961',d);
        if(cap) {
          const z=.42+r()*.16;
          ydStroke(g,[.013,z,.33,z,.39,z+.055,.987,z+.055],'#10111eb7',.038);
          ydStroke(g,[.1,z+.021,.34,z+.021,.39,z+.082,.9,z+.082],'#dfd9cf45',.015);
          ydStroke(g,[z-.12,0,z-.12,z],'#10131c8e',.029);
        }
      }
      if(v%3!==1) {
        const x=r()*.48+.2, y=r()*.14;
        ydStroke(g,[x,y-.15,x-.08,.27,x-.013,.35,x-.18,.58,x-.12,.62,x-.23,.88],'#05081478',.024);
        ydStroke(g,[x-.02,.35,x-.13,.31,x-.26,.43],'#060b165c',.015);
        ydStroke(g,[x-.046,.36,x-.206,.58,x-.154,.62],'#ffebc742',.013);
      }
      for(let j=0;j<72;j++) {
        const x=Math.floor(r()*72)/72,y=Math.floor(r()*72)/72,s=r();
        g.fillStyle=j%3?'#01061337':'#f1e1cc27'; g.fillRect(x,y,s*s*.072+.012,.014+s*s*.014);
      }
      // tiny chips and lichen
      if(v%2===0) for(let j=0;j<14;j++) {
        const x=r(),y=(r()**3)*.15+(v%4?.02:.83),s=.015+r()*.032;
        g.fillStyle='#0a0a11a6';g.fillRect(x,y,s*1.7,s);
        g.fillStyle=cap?'#5963549c':'#b8aa8d69';g.fillRect(x,y-.018,s*1.4,s*.61);
      }
    });
  }
  function ydLipDetails(lips,T) {if(!gfxHas.decor())return;
    if(detT(T)<13) return;
    ctx.save();floorT(WALL_LIP);
    for(const i of lips) {
      const x=i%WW,y=(i-x)/WW;
      const stone=ydCavePalette[KIDS[KW.top[i]-1]];
      ctx.globalAlpha=stone?.89:KW.top[i]?.48:.78;
      ctx.drawImage(ydRockCap(stone,tileHash(x,y)),x*T,y*T,T,T);
      const a=ydArchitecture.rims.get(i);
      if(a) {ctx.globalAlpha=.91;ctx.drawImage(ydTierRim(a),x*T,y*T,T,T);}
    }
    ctx.restore();
  }
  // Shadow, shale, broken edge, mineral and glow. The veins and facets
  // are seeded per tile and only repainted when the wall cache changes.
  const ydCavePalette={
    ogre:['#241720','#513935','#85614a','#c09262','#ffaf52'],
    spider:['#181422','#352b40','#60526b','#907487','#c2ee9c'],
    bats:['#111122','#26253b','#514d70','#777297','#b19aff'],
    grotto:['#101f2a','#293c44','#446267','#7b9886','#8bffdb']
  };
  function ydRockCap(s,seed) {
    if(!s) return ydStone('cap',seed);
    const v=seed%9;
    return ydPlate('crag'+s[0]+v,64,64,g=>{
      const r=texRand(47+v*173);
      g.fillStyle=s[0];g.fillRect(0,0,1,1);
      for(let j=0;j<13;j++) {
        const x=j<4?.19+.57*(j%2):r(),y=j<4?.16+.62*(j>>1):r();
        const d=j<4?.27+r()*.19:.06+r()*.135;
        const pts=Array.from({length:6},(_,k)=>{
          const a=k*Math.PI/3+r()*.42;
          return [x+Math.cos(a)*d,y+Math.sin(a)*d*(.66+r()*.29)];
        });
        const peak=[x-d*.21,y-d*.32];
        kcPoly(g,pts,s[1]);
        for(let i=0;i<6;i++) {
          kcPoly(g,[peak,pts[i],pts[(i+1)%6]],s[[0,1,1,2,2,1][i]]);
        }
        ydStroke(g,[...pts[3],...peak,...pts[5]],s[3]+'8a',.017);
      }
      for(let j=0;j<62;j++) {
        g.fillStyle=s[j%4]+'91';g.fillRect(r(),r(),.015+r()*.034,.016);
      }
    });
  }
  function ydCaveFloor(g,a,r) {
    const {R,stone:s}=a;
    for(const [x,y] of R.tiles) {
      g.save();g.translate(x-R.x0,y-R.y0);
      g.fillStyle=s[1]+'74';g.fillRect(.024,.024,.952,.952);
      for(let j=0;j<20;j++) {
        const u=r(),v=r(),w=.025+r()*.07;
        g.fillStyle=s[j%4]+'79';g.fillRect(u,v,w,.032);
      }
      for(const [dx,dy] of DIRS) {
        if(tileAt(x+dx,y+dy)!==WALL) continue;
        g.save();g.translate(.5,.5);g.rotate(Math.atan2(dx,-dy));g.translate(-.5,-.5);
        for(let j=0;j<4;j++) {
          const x=j*.25,y=.082+r()*.16;
          kcPoly(g,[[x,0],[x+.26,0],[x+.22,y],[x+.07,y+.03]],s[0]);
          kcPoly(g,[[x,0],[x+.26,0],[x+.15,y],[x+.03,y*.61]],s[2]);
          kcPoly(g,[[x+.12,.02],[x+.26,0],[x+.15,y]],s[1]);
          g.fillStyle=s[3];g.fillRect(x+.03,y*.45,.072,.024);
        }
        g.restore();
      }
      g.restore();
    }
  }
  function ydCaveWall(F,h,i,s,seam) {
    const rand=texRand(tileHash(i%WW,(i/WW)|0)+(F.E?831:41));
    const at=(u,d,z)=>F.P(F.E?1-u:u,d,z*h);
    // Let the old worn rock, gouges and stains show between the outcrops.
    poly([at(0,0,0),at(0,0,1),at(1,0,1),at(1,0,0)],s[0]+'67');
    for(let j=0;j<9;j++) {
      const u=rand()*.76,v=rand()*.82,w=.14+rand()*.31,z=.08+rand()*.14;
      const a=at(u,0,v),b=at(u+.035,.02,v+z),c=at(Math.min(1,u+w),0,v+z*.87);
      const d=at(Math.min(1,u+w-.038),0,v+.021),p=at(u+.095,.09,v+z*.38);
      poly([a,b,c,d],s[1]+'d2');
      poly([p,b,c],s[rand()>.86?3:2]+'c3');
      poly([p,c,d],s[0]+'93');
    }
    if(seam) for(let j=0;j<7;j++) {
      const x=.21+j*.082,y=.36+x*.35+rand()*.078;
      poly([at(x,.076,y),at(x+.035,.08,y+.065),at(x+.061,.105,y+.024),at(x+.044,.1,y-.06)],s[4]);
    }
    // Overhanging stone teeth and low stalagmites project beyond the face.
    for(const top of [0,1]) for(let j=0;j<4;j++) {
      const x=j*.25,z=(top?-1:1)*(.13+rand()**2*(top?.42:.19));
      const a=at(x,0,top),b=at(x+.25,0,top),c=at(x+.11,.18,top+z*.21),p=at(x+.08+rand()*.1,.125,top+z);
      poly([a,b,p],s[0]);poly([a,c,p],s[2]);poly([b,c,p],s[1]);poly([a,b,c],s[top?2:3]);
    }
  }
  // Distinct floor plan per household: runner, broken mosaic, astrolabe or
  // dark inlaid parquet. The playable tile seams always shine through.
  function ydCarpet(a) {
    if(a.floor) return a.floor;
    const {R,W,H,dye,trim,seed,v,ward}=a,r=texRand(seed), s=56;
    const c=document.createElement('canvas');c.width=s*W;c.height=s*H;
    const g=c.getContext('2d');g.scale(s,s);a.floor=c;
    if(R.form) {g.translate(-R.x0,-R.y0);g.clip(rfxTilePath(R));g.translate(R.x0,R.y0);}
    if(a.stone) {ydCaveFloor(g,a,r);return c;}
    const metal=ward||trim;
    const rect=(d,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.strokeRect(d,d,W-2*d,H-2*d);};
    const diamond=(x,y,b,col,w)=>{
      ydStroke(g,[x,y-b,x+b,y,x,y+b,x-b,y,x,y-b],col,w);
    };
    const medallion=(n)=>{
      const b=Math.min(W,H)*.32;
      for(let j=0;j<n;j++) {
        g.rotate(Math.PI*2/n);
        ydStroke(g,[-b*.35,-b*.1,0,-b,b*.35,-b*.1],metal+'7a',.023);
        diamond(0,-b*.84,b*.09,metal+'98',.027);
      }
      for(const m of [.13,.23,.68,.78,1,1.08]) {
        g.strokeStyle=metal+'7d';g.lineWidth=m===1?.035:.016;g.beginPath();g.arc(0,0,b*m,0,Math.PI*2);g.stroke();
      }
    };
    g.fillStyle=R.rk?'#050d192a':'#00051a2d';g.fillRect(0,0,W,H);
    g.save();
    g.globalAlpha=R.rk?.42:R.rt?.62:.87;
    if(v===0) {
      const l=W/2-.84;
      g.fillStyle=dye+'ce';g.fillRect(l,.18,1.68,H-.36);
      for(const x of [l+.09,l+1.52]) {
        g.fillStyle=trim+'9e';g.fillRect(x,.18,.055,H-.36);
        for(let y=.4;y<H-.25;y+=.38) diamond(x+.025,y,.079,trim,.026);
      }
      for(let y=.7;y<H-.52;y+=1) {
        diamond(W/2,y,.41,metal+'70',.036);diamond(W/2,y,.28,metal+'58',.023);
      }
      for(let i=0;i<36;i++) {
        g.fillStyle=trim+'a0';g.fillRect(l+i*.046,.086,.026,.067+r()*.09);g.fillRect(l+i*.046,H-.18,.026,.068+r()*.11);
      }
    } else if(v===1 || v===3) {
      for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
        if(v===1) {
          g.fillStyle=(x+y)%2?'#000b1a69':dye+'8f';g.fillRect(x+.04,y+.04,.92,.92);
          diamond(x+.5,y+.5,.43,metal+'44',.021);
          if(r()>.55) diamond(x+.5,y+.5,.13,metal+'66',.039);
        } else {
          g.save();g.translate(x+.5,y+.5);if((x+y)%2) g.rotate(Math.PI/2);
          for(let i=0;i<4;i++) {
            g.fillStyle=r()>.5?dye+'73':'#543d314b';g.fillRect(-.46,i*.24-.46,.92,.218);
            g.fillStyle='#221929b3';g.fillRect(-.46,i*.24-.466,.92,.022);
            g.fillStyle='#ffe2ab3e';g.fillRect(-.42,i*.24-.414,.69*r(),.012);
          }
          g.restore();
        }
      }
    } else {
      g.fillStyle=dye+'7d';g.fillRect(.18,.18,W-.36,H-.36);
      g.save();g.translate(W/2,H/2);medallion(8);g.restore();
    }
    g.restore();
    if(ward) {
      const n={fog:5,swamp:3,grotto:6,crypt:4,vault:8,haven:12,gears:10,hush:2,ice:6,draft:7,oblivion:9,heat:11,dark:13}[R.rt];
      g.save();g.translate(W/2,H/2);g.globalAlpha=.5;g.rotate(v*Math.PI/12);medallion(n);g.restore();
    }
    // Border, soot and a scatter of torn paper, grit, splinters and dropped nails.
    rect(.105,'#04071790',.21);rect(.165,metal+'91',.037);rect(.235,metal+'55',.018);
    for(let i=0;i<4;i++) {
      const w=i%2?H:W;
      const shadow=g.createLinearGradient(0,0,0,.75);shadow.addColorStop(0,'#010613a5');shadow.addColorStop(1,'#04071700');
      g.fillStyle=shadow;g.fillRect(0,0,w,.75);
      for(let k=.5;k<w;k++) {
        diamond(k,.18,.1,metal+'9a',.028);
        for(let j=0;j<10;j++) {
          const x=k+r()-.5,y=.11+r()**3*.62,sz=r()**2*.084+.018;
          g.fillStyle='#030614d0';g.fillRect(x,y,sz*1.4,sz);
          g.fillStyle=j%2?'#74717aa5':'#91765f99';g.fillRect(x-.012,y-.015,sz*1.25,sz*.5);
        }
      }
      if(!R.rk) for(let k=0;k<2;k++) {
        g.save();g.translate(.48+r()*(w-.96),.28+r()*.45);g.rotate(r()*2);
        if((k+i+v)%3===1) {
          g.fillStyle='#15111da5';g.fillRect(.02,.015,.17,.22);g.fillStyle='#bda881bc';g.fillRect(0,0,.17,.21);
          g.fillStyle='#483533a7';g.fillRect(.025,.037,.09,.019);g.fillRect(.025,.085,.12,.02);
          g.fillStyle='#762d3d';g.fillRect(.105,.13,.04,.05);
        } else {
          g.fillStyle='#100c1eaa';g.fillRect(.015,.02,.28,.05);
          g.fillStyle='#98827494';g.fillRect(0,0,.28,.035);g.fillRect(.017,-.025,.028,.096);
        }
        g.restore();
      }
      g.translate(w,0);g.rotate(Math.PI/2);
    }
    for(let x=1;x<W;x++) ydStroke(g,[x,0,x,H],'#070a154f',.024);
    for(let y=1;y<H;y++) ydStroke(g,[0,y,W,y],'#070a154f',.024);
    return c;
  }
  function ydGlass(F,h,p) {
    const {glass,trim,v,ward}=p.a, bars=p.role==='bars';
    const pen=(points,col,w)=>ydStroke(ctx,points,col,w);
    const arch=(x,y,w,b)=>{
      ctx.beginPath();ctx.moveTo(x,b);ctx.lineTo(x,y+.22);
      ctx.quadraticCurveTo(x,y+.117,.5,y);ctx.quadraticCurveTo(1-x,y+.117,1-x,y+.22);
      ctx.lineTo(x+w,b);ctx.closePath();
    };
    ctx.save(); F.plane(.025,0,h);
    arch(.046,.029,.908,.893);ctx.fillStyle='#070916e0';ctx.fill();
    arch(.089,.057,.822,.844);ctx.fillStyle='#424152';ctx.fill();
    arch(.127,.081,.746,.83);ctx.strokeStyle=trim+'9e';ctx.lineWidth=.024;ctx.stroke();
    arch(.169,.117,.662,.83);ctx.fillStyle='#090c18';ctx.fill();
    arch(.218,.155,.564,.78);
    const sky=ctx.createLinearGradient(0,.15,.06,.78);
    sky.addColorStop(0,kSh(glass,.54));sky.addColorStop(.24,kSh(glass,1.36));sky.addColorStop(.52,glass);sky.addColorStop(1,kSh(glass,.35));
    ctx.fillStyle=bars?'#0c0a14':sky;ctx.fill();ctx.clip();
    if(!bars) {
      // Broken spires on the other side of the glass.
      poly([[.15,.84],[.15,.46],[.28,.39],[.37,.62],[.45,.57],[.5,.75],[.69,.55],[.75,.39],[.81,.49],[.81,.84]],'#1823357a');
      if(v===2 || ward) for(let j=0;j<4;j++) {
        const y=.44+.13*j;
        pen([.19,y-.11,.5,y+.02,.8,y-.11],'#18263983',.015);
        pen([.19,y+.13,.5,y-.013,.8,y+.13],'#18263983',.015);
      }
    }
    const ink='#101624';
    if(bars || v===1) {
      for(let j=0;j<3;j++) {
        ctx.fillStyle=ink;ctx.fillRect(.31+j*.167,.16,.05,.67);
        ctx.fillStyle='#697285';ctx.fillRect(.31+j*.167,.18,.013,.59);
      }
    } else {
      const m=v===3?2:1;
      for(let j=0;j<m;j++) {
        const x=m===1?.5:.404+j*.192;
        pen([x,.85,x,.41,.5,.34],ink,.049);
        pen([x,.41,x-.146,.307],ink,.033);pen([x,.41,x+.146,.307],ink,.033);
      }
      ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(.5,.283,.138,.087,0,0,Math.PI*2);ctx.fill();
      poly([[.5,.206],[.596,.281],[.5,.351],[.404,.281]],ward||'#ffe4a6');
      poly([[.5,.242],[.551,.281],[.5,.327],[.448,.281]],bars?ink:glass);
    }
    for(const y of [.42,.633]) pen([.17,y,.83,y],ink,.024);
    ctx.restore();
    // A projecting sill and stone mullions catch the colour of the window.
    const frost=bars?'#6a6268':kSh(glass,.77);
    F.box(.5,.071,.82,.16,.085,h*.146,frost,'#383844','#232431');
    F.box(.5,.049,.65,.107,.049,h*.116,'#514e55','#353443','#1f1f29');
    for(const u of [.139,.861]) {
      F.box(u,.034,.064,.076,h*.459,h*.198,'#6c666a','#51515d','#292d3b');
      F.box(u,.048,.12,.1,.047,h*.62,trim,'#4e4450','#3d3544');
    }
    if(!bars) {
      ctx.save(); F.plane(.08,0,h);ctx.globalAlpha=.52;
      ctx.drawImage(ydHalo(glass),-.29,-.04,1.58,1.05);ctx.restore();
    }
  }
  function ydStandard(F,h,p) {
    const {dye,trim,v,glass}=p.a;
    F.box(.5,.054,.92,.065,.052,h*.84,trim,'#64452f','#342631');
    for(const u of [.055,.945]) {const q=F.W(u,.056);pBall(q[0],q[1],h*.82,.061,trim);}
    ctx.save(); F.plane(.077,0,h*.84);
    const cloth=ctx.createLinearGradient(.14,0,.84,0);
    for(const [x,k] of [[0,.54],[.19,1.09],[.32,.81],[.56,1],[.77,.67],[1,1.05]]) cloth.addColorStop(x,kSh(dye,k));
    poly([[.16,.025],[.84,.025],[.84,.709],[.7,.66],[.67,.799],[.5,.93],[.27,.776],[.23,.66],[.16,.727]],'#00020eaf');
    poly([[.16,-.02],[.84,-.02],[.84,.678],[.7,.623],[.67,.762],[.5,.894],[.27,.741],[.23,.631],[.16,.687]],cloth);
    ydStroke(ctx,[.209,.027,.79,.027,.79,.57,.695,.557,.634,.704,.5,.813,.331,.704,.292,.557,.209,.579,.209,.027],trim+'b0',.016);
    for(const x of [.25,.5,.75]) {ctx.fillStyle=trim;ctx.fillRect(x-.017,-.033,.042,.093);}
    // Heraldry: a crowned eye, a winged chalice, a crescent, crossed sabres.
    ctx.save();ctx.translate(.5,.403);ctx.scale(.8,.56);
    if(v===0) {
      poly([[-.31,0],[0,-.17],[.31,0],[0,.17]],trim);poly([[-.17,0],[0,-.129],[.17,0],[0,.129]],'#160f20');
      ctx.fillStyle=glass;ctx.fillRect(-.032,-.082,.064,.164);
      poly([[-.178,-.2],[-.253,-.365],[-.081,-.28],[0,-.415],[.079,-.28],[.253,-.365],[.178,-.2]],trim);
    } else if(v===1) {
      poly([[-.295,-.24],[.295,-.24],[.148,-.045],[.035,.059],[.035,.24],[.19,.33],[-.19,.33],[-.035,.24],[-.035,.059],[-.148,-.045]],trim);
      ctx.fillStyle='#5b1c28';ctx.fillRect(-.155,-.19,.31,.069);
    } else if(v===2) {
      ctx.fillStyle=trim;ctx.beginPath();ctx.arc(0,0,.28,-1.28,1.28,true);ctx.arc(.146,-.04,.24,1.85,-1.85);ctx.fill();
      poly([[.13,-.29],[.19,-.144],[.33,-.105],[.18,-.069],[.12,.08],[.072,-.063],[-.035,-.108],[.075,-.15]],glass);
    } else for(const sign of [-1,1]) {
      ctx.save();ctx.rotate(.72*sign);poly([[0,-.418],[.048,-.25],[.032,.176],[-.032,.176],[-.044,-.25]],trim);
      ctx.fillStyle=trim;ctx.fillRect(-.132,.175,.264,.04);ctx.fillRect(-.029,.19,.058,.205);ctx.restore();
    }
    ctx.restore();ctx.restore();
  }
  function ydShelf(F,h,p) {
    const {trim,shelf,dye,glass,seed}=p.a;
    const wood=['#795643','#493033','#2e2229'],iron=['#75707a','#423d4d','#252430'];
    const r=texRand(seed+p.i), base=h*.128;
    const box=(u,d,w,z,hh,depth,mat=wood)=>F.box(u,d,w,depth,hh,z,...mat);
    if(shelf==='bars') return ydWallFurniture(F,{...p,role:'cell'},h,cam.s);
    box(.5,.026,.87,0,h*.764,.065,['#291926','#170f1b','#140c17']);
    for(const u of [.112,.888]) {
      box(u,.112,.083,.012,h*.772,.211);
      for(const z of [.049,h*.717]) box(u,.122,.109,z,.051,.23,[trim,'#65432e','#442d27']);
    }
    // Shelves are in world space so the upper lip hides the tops of the books
    // naturally as the camera tilts. The table variant carries a display piece.
    const count=shelf==='arms' ? 1: shelf==='books'?3:2;
    const pitch=(h*.762-base)/count;
    for(let j=0;j<count;j++) {
      const z=base+pitch*j, y=z+.059;
      box(.5,.12,.727,z,.055,.246);box(.5,.245,.74,z+.035,.015,.02,[trim,'#ae7754','#936544']);
      if(shelf==='books') {
        const colours=[dye,'#365655','#9c6443','#6f343a','#78604b','#453954'];
        for(let i=0;i<7;i++) {
          const u=.198+i*.098,bt=colours[Math.floor(r()*colours.length)], ht=pitch*(.45+r()*.32);
          box(u,.145,.081,y,ht,.133,[kSh(bt,1.2),bt,kSh(bt,.78)]);
          if(i%3!==1) box(u,.219,.08,y+ht*.72,.018,.02,[trim,trim,trim]);
        }
      } else if(shelf==='arms') {
        for(let i=0;i<3;i++) {
          const u=.27+i*.239;
          box(u,.111,.084,y,.63,.041,iron);
          box(u,.134,.025,y,.617,.032,['#d5cac2','#a29b99','#827a7b']);
          box(u,.115,.184,y+.61,.049,.064,[trim,trim,'#845640']);
          box(u,.115,.045,y+.65,.139,.04);
          const q=F.W(u,.12);pBall(q[0],q[1],y+.789,.044,trim);
        }
      } else for(let i=0;i<3;i++) {
        const u=.274+i*.226,q=F.W(u,.149), col=[glass,'#ce8347','#7ab7aa'][(i+j)%3];
        if(shelf==='flasks') {
          const height=.126+r()*.13;
          pCyl(q[0],q[1],.083,height,kSh(col,.63),col,y);
          pCyl(q[0],q[1],.039,.078,col,trim,y+height);
          pCyl(q[0],q[1],.046,.029,'#73422a','#996748',y+height+.078);
          box(u-.036,.223,.022,y+.032,height*.64,.013,[col,col,col]);
        } else if(shelf==='bones') {
          pBall(q[0],q[1],y+.038,.102,'#c3b699');
          box(u,.178,.104,y,.066,.094,['#d7c9a9','#a8997f','#92826c']);
          for(const d of [-.045,.045]) box(u+d,.232,.057,y+.085,.055,.022,['#32222b','#1d1620','#231725']);
        } else {
          pCyl(q[0],q[1],.082,.066,'#70523b',trim,y);
          pBall(q[0],q[1],y+.065,.1,i===1?glass:'#705667');
          pCyl(q[0],q[1],.076,.035,'#836143',trim,y+.236);
          pCone(q[0],q[1],.064,.09,trim,'#70523b',y+.271);
        }
      }
    }
    box(.5,.121,.94,h*.76,.084,.257);box(.5,.116,.98,h*.76+.078,.039,.294);
  }
  function ydWall(i,T,x,y,h) {
    if(h<WALL_H*.6) return;
    if(!KW.top[i]) {
      ctx.save();floorT(h);ctx.drawImage(ydStone('cap',tileHash(x,y)),x*T,y*T,T,T);ctx.restore();
    }
    for(const face of ['S','E']) {
      const s=face==='S';
      if(wallH(x+(s?0:1),y+(s?1:0))>=h-.001) continue;
      const F=wallFrame(x,y,face), p=ydArchitecture.faces.get(ydFaceKey(i,face));
      const rock=ydArchitecture.byRoom[roomOf(x+(s?0:1),y+(s?1:0))]?.stone || ydCavePalette[KIDS[KW.top[i]-1]];
      if(rock) {
        ydCaveWall(F,h,i,rock,p?.role==='seam' && !WA.itemAt.has(i));
        if(p?.role==='false') ydFalseSlab(x,y,face,h);
        continue;
      }
      if(!(s?KW.s[i]:KW.e[i])) {
        ctx.save();F.plane(0,0,h);ctx.drawImage(ydStone('wall',tileHash(x+4,y+(s?3:1))),0,0,1,1);ctx.restore();
      }
      const windowFace=p && (p.role==='window'||p.role==='bars') && !WA.itemAt.has(i);
      if(windowFace) ydGlass(F,h,p);
      if(wdT(T)>=12) ydStructure(i,x,y,h,F,p,T);
      if(windowFace && p.a.level) ydFitUpgrade(F,h,p,T);
      if(p?.role==='false') ydFalseSlab(x,y,face,h);
      if(!p || p.role==='false' || windowFace || p.role==='pillar' || WA.itemAt.has(i)) continue;
      ctx.save();
      if(p.role==='banner') ydStandard(F,h,p);
      else if(p.role==='shelf') ydShelf(F,h,p);
      else ydWallFurniture(F,p,h,T);
      if(p.a.level) ydFitUpgrade(F,h,p,T);
      ctx.restore();
    }
  }
  function ydHalo(color) {
    return glowSprite('yd:'+color,[[0,color+'c4'],[.32,color+'64'],[.69,color+'1b'],[1,color+'00']]);
  }
  function ydBeam(l) {
    const {color}=l;
    return ydPlate('beam'+color,80,176,g=>{
      const light=g.createLinearGradient(0,.01,0,1);
      light.addColorStop(0,color+'00');light.addColorStop(.21,color+'94');
      light.addColorStop(.57,color+'7f');light.addColorStop(.84,color+'36');light.addColorStop(1,color+'00');
      g.fillStyle=light;
      for(const x of [.15,.52]) {
        for(const [top,bottom] of [[.06,.26],[.297,.56],[.605,.76]]) g.fillRect(x,top,.33,bottom-top);
        g.beginPath();g.moveTo(x,.794);g.lineTo(x+.33,.794);g.lineTo(x+.33,.876);
        g.lineTo(x+.174,.998);g.lineTo(x,.876);g.closePath();g.fill();
      }
      g.fillStyle=color+'0d';g.fillRect(.132,.073,.74,.72);
    });
  }
  function ydRoomFloor(T) {
    const A=ydArchitecture, q=detT(T);
    if(q<8) return;
    ctx.save();ctx.scale(T,T);
    for(const a of A.rooms) {
      const R=a.R;
      if(!roomSeen(R,T)) continue;
      ctx.drawImage(ydCarpet(a),R.x0,R.y0,a.W,a.H);
    }
    ctx.restore();
  }
  function ydProject(T) {
    if(detT(T)<10) return;
    ctx.save();ctx.scale(T,T);
    for(const a of ydArchitecture.levelled) {
      if(roomSeen(a.R,T)) ctx.drawImage(ydTierFloor(a),a.R.x0,a.R.y0,a.W,a.H);
    }
    ctx.fillStyle='#02061766';
    for(const a of ydArchitecture.rooms) if(roomSeen(a.R,T)) {
      if(a.R.form) ctx.fill(rfxTilePath(a.R));
      else ctx.fillRect(a.R.x0,a.R.y0,a.W,a.H);
    }
    for(const l of ydArchitecture.active) {
      if(l.heart || !onScreen(W2S(l.gx,l.gy,0),4*T)) continue;
      const R=fl.rooms[l.room]; if(!R || R.kind!=='room') continue;
      // Crop the decal directly. A transformed clip per torch forced a large
      // temporary mask on mobile GPUs when the whole floor was in view.
      const r=l.radius*(l.torch?.69:l.prop?.78:.7), x=l.gx-r, y=l.gy-r;
      const x0=Math.max(R.x0,x), y0=Math.max(R.y0,y), w=Math.min(R.x1+1,l.gx+r)-x0, h=Math.min(R.y1+1,l.gy+r)-y0;
      const src=ydHalo(l.color), scale=src.width/(2*r);
      if(R.form) {ctx.save();ctx.clip(rfxTilePath(R));}
      ctx.globalAlpha=(l.torch?.87:l.prop?.62:.61)*l.power;
      ctx.drawImage(src,(x0-x)*scale,(y0-y)*scale,w*scale,h*scale,x0,y0,w,h);
      if(l.role==='window') {
        ctx.save(); ctx.translate(l.gx,l.gy);
        if(l.face==='E') ctx.transform(0,1,1,0,0,0);
        const dir=(l.face==='S'?l.gx>=(R.x0+R.x1+1)/2:l.gy>=(R.y0+R.y1+1)/2) ? -1:1;
        ctx.transform(1,0,dir*.188,1,0,0);
        ctx.globalAlpha=.73;
        ctx.drawImage(ydBeam(l),-.53,.055,1.06,2.77);
        ctx.restore();
      }
      if(R.form)ctx.restore();
    }
    ctx.restore();
    if(detT(T)>=15) ydProjectDecor(T);
  }
  function ydDust(T) {
    if(detT(T)<20) return;
    const t=reduceMotion?0:realNow;
    ctx.save();
    for(const p of ydArchitecture.active) {
      if(p.heart) continue;
      const core=W2S(p.gx,p.gy,p.z||.91);
      if(!onScreen(core,T*2)) continue;
      const r=(p.torch?1.18:p.prop?.7:.78)*T*p.power;
      ctx.globalAlpha=p.torch?.63:p.prop?.42:.37;
      ctx.drawImage(ydHalo(p.color),core[0]-r,core[1]-r,2*r,2*r);
      ctx.globalAlpha=1;
      if(p.role!=='window') continue;
      const q=W2S(p.gx,p.gy,.89);
      if(!onScreen(q,T*3)) continue;
      const S=p.face==='S', c=p.color;
      const point=(u,d,z)=>W2S(p.gx+(S?u:d),p.gy+(S?d:u),z);
      const near=point(0,0,.92), far=point(0,2.19,0);
      const g=ctx.createLinearGradient(near[0],near[1],far[0],far[1]);
      g.addColorStop(0,c+'59');g.addColorStop(.43,c+'23');g.addColorStop(1,c+'00');
      poly([point(-.3,0,.6),point(-.3,0,1.29),point(.3,0,1.29),point(.55,2.34,0),point(-.55,2.34,0)],g);
      for(let j=0;j<7;j++) {
        const f=(t*.24+j*.176+p.rank)%1, d=.15+1.6*((j*.618+p.rank)%1);
        const [x,y]=point(Math.sin(j*73+t*.82)*.32,d,f*(1-d*.4));
        ctx.globalAlpha=.65*Math.sin(Math.PI*f);ctx.fillStyle=c;
        const b=Math.max(.88,T*.022);ctx.fillRect(x,y,b,b);
      }
      ctx.globalAlpha=1;
    }
    ctx.restore();
  }
  // Only the two exposed edges of a floating block need an underside. The deep
  // courses fade into the chasm, behind all interactive ground and walls.
  function ydFoundationPlate(east,seed) {
    const v=seed%8;
    return ydPlate('base'+east+v,64,126,g=>{
      const r=texRand(v*31+17),depth=.49+.46*r(), dark=east?'#0c101b':'#161b29';
      g.fillStyle=dark;g.fillRect(0,0,1,.42);
      g.fillStyle='#070a1495';g.fillRect(0,.044,1,.056);
      for(let j=0;j<4;j++) {
        const y=.1+j*.162,x=.1+(j%2?.54:0)+r()*.19;
        for(const [x0,w] of [[0,x],[x,1-x]]) {
          g.fillStyle=dark;g.fillRect(x0,y,w,.166);
          g.fillStyle='#2e344133';g.fillRect(x0+.02,y,w-.04,.153);
          g.fillStyle='#6563794d';g.fillRect(x0+.03,y,w-.05,.01);
          g.fillStyle='#02051096';g.fillRect(x0,y,.021,.164);
        }
      }
      if(v===2 || v===5) {
        g.fillStyle='#000209';g.fillRect(.347,.149,.298,.37);
        g.beginPath();g.ellipse(.496,.148,.149,.058,0,Math.PI,0);g.fill();
        g.fillStyle='#bb6c3e';g.fillRect(.402,.16,.17,.213);
        g.fillStyle='#140f19';g.fillRect(.46,.13,.051,.23);g.fillRect(.37,.2,.26,.025);
      }
      if(v%3===0) {
        g.fillStyle='#05091a';g.fillRect(.23,.05,.56,.63);
        g.fillStyle=east?'#151b2a':'#202535';g.fillRect(.305,.038,.39,.61);
        g.fillStyle='#4b4d59';g.fillRect(.292,.051,.43,.015);
        g.fillStyle='#101420';g.fillRect(.379,.102,.215,.603);
      }
      for(let k=0;k<8;k++) {
        const x=r(),s=.016+r()*.042;
        g.fillStyle='#263036a8';g.fillRect(x,0,s,r()*.31);
      }
      g.globalCompositeOperation='destination-in';
      const fade=g.createLinearGradient(0,.03,0,depth);
      fade.addColorStop(0,'#000');fade.addColorStop(.33,'#000a');fade.addColorStop(.78,'#0001');fade.addColorStop(1,'#0000');
      g.fillStyle=fade;g.fillRect(0,0,1,1);
    });
  }
  function ydFoundations(T) {if(!gfxHas.decor())return;
    if(detT(T)<12) return;
    const A=ydArchitecture;
    if(A.edgeTiles!==fl.tiles) {
      A.edgeTiles=fl.tiles;A.edges=[];
      for(let i=0;i<fl.tiles.length;i++) if(fl.tiles[i]===WALL) {
        const x=i%WW,y=(i-x)/WW;
        if(tileAt(x+1,y)===ROCK) A.edges.push({x,y,east:true});
        if(tileAt(x,y+1)===ROCK) A.edges.push({x,y,east:false});
      }
      A.edges.sort((a,b)=>a.x+a.y-b.x-b.y);
    }
    ctx.save();
    for(const {x,y,east} of A.edges) {
      if(!onScreen(W2S(x+.5,y+.5,0),T*2.35)) continue;
      faceMap(x+(east?1:0),y+(east?0:1),x+1,y+1,-1.8,.015);
      ctx.drawImage(ydFoundationPlate(east,tileHash(x,y)),0,0,1,1);
    }
    ctx.restore();
  }
  function ydPortal(T) {
    const {x,y}=fl.ent;
    const F=wallFrame(x,y-1,'S'), h=1.69, stone=['#67626b','#484753','#35313d'];
    ctx.save(); F.plane(.08,0,h);
    const sky=ctx.createLinearGradient(0,0,.1,1);
    sky.addColorStop(0,'#362933');sky.addColorStop(.58,'#b97548');sky.addColorStop(1,'#ffd891');
    poly([[-.06,1],[-.06,.27],[.5,-.028],[1.06,.27],[1.06,1]],'#171321');
    poly([[.11,1],[.11,.316],[.5,.112],[.89,.316],[.89,1]],sky);
    for(let i=0;i<6;i++) {
      const dx=.132*i+.159, dy=.37+Math.abs(i-2.5)*.045;
      poly([[dx-.047,.23],[dx+.047,.23],[dx+.047,dy],[dx,dy+.082],[dx-.047,dy]],'#221c27');
    }
    for(let i=0;i<5;i++) {
      const yi=.69+i*.062;
      ctx.fillStyle='#603e36';ctx.fillRect(.091,yi,.83,.064);
      ctx.fillStyle='#ffd78c';ctx.fillRect(.096,yi,.816,.019);
      ctx.fillStyle='#956144';ctx.fillRect(.096,yi+.019,.816,.023);
    }
    ydStroke(ctx,[.086,.92,.086,.293,.5,.071,.916,.293,.916,.92],'#bf935b',.049);
    ydStroke(ctx,[.009,.932,.009,.265,.5,.016,.991,.265,.991,.932],'#534956',.081);
    ctx.restore();
    for(const u of [.035,.965]) {
      F.box(u,.17,.18,.37,1.235,0,...stone);
      F.box(u,.166,.224,.4,.157,0,...stone);
      F.box(u,.169,.217,.43,.145,1.13,...stone);
      F.box(u,.171,.218,.44,.038,1.178,'#b78d59','#7e5b3e','#483137');
      const q=F.W(u,.174);pCone(q[0],q[1],.11,.27,'#554852','#302834',1.265);
    }
    ctx.save();F.plane(.207,.22,h);
    poly([[.337,.065],[.495,-.1],[.66,.065],[.495,.216]],'#755338');
    poly([[.379,.065],[.495,-.045],[.613,.065],[.495,.163]],'#ffc677');
    poly([[.437,.065],[.495,.002],[.556,.065],[.495,.124]],'#5a2833');
    ctx.restore();
    const q=F.P(.5,.4,.45);ctx.save();ctx.globalAlpha=.38;
    ctx.drawImage(ydHalo('#ffb575'),q[0]-T*.77,q[1]-T*.77,T*1.54,T*1.54);ctx.restore();
  }
  function ydShadow(wx,wy,x,y,T,H,width) {
    const l=ydCharacterLight(wx,wy);
    if(l.shade<.04 || Math.abs(l.dx)+Math.abs(l.dy)<.07) return;
    const dir=Math.atan2(-(l.dx+l.dy)*SP,l.dy-l.dx);
    const d=Math.min(T,H)*(.34+.11*Math.hypot(l.dx,l.dy));
    ctx.save();ctx.translate(x,y);ctx.rotate(dir);ctx.globalAlpha*=l.shade*.64;
    ctx.fillStyle='#060510';ctx.beginPath();ctx.ellipse(d*.8,0,d,T*width,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function ydObjectDetail(o,x,y,T) {
    const l=ydCharacterLight(x,y), side=l.dx-l.dy<0?-1:1;
    const rim=l.strength>.08?l.color:'#857c85';
    ctx.save();
    if(o.kind==='statue') {
      // The order's insignia and a narrow highlight along the helmet.
      const q=(u,v,z)=>W2S(x+u,y+v,z);
      poly([q(-.109,.121,.853),q(.109,.121,.853),q(.078,.131,.5),q(0,.134,.406),q(-.085,.134,.51)],'#3c3346');
      pLine(q(-.079,.14,.739),q(.079,.14,.739),'#aa9464',T*.029);
      pLine(q(0,.14,.831),q(0,.14,.523),'#aa9464',T*.026);
      pLine(q(-.095,.121,.858),q(.105,.121,.858),rim,T*.019);
      pLine(q(-.081,.084,1.14),q(.084,.084,1.14),'#24212d',T*.04);
      pLine(q(.078,.078,1.209),q(0,0,1.298),rim,T*.015);
      pLine(q(-.133,.203,.728),q(.132,.203,.728),'#a8976f',T*.031);
    } else if(o.kind==='crate') {
      for(const east of [0,1]) {
        ctx.save();faceMap(x+(east?.35:-.35),y+(east?-.35:.35),x+.35,y+.35,0,.6);
        for(const z of [.04,.862]) {
          ctx.fillStyle='#362836';ctx.fillRect(0,z,1,.11);
          ctx.fillStyle='#b29569';ctx.fillRect(.07,z+.017,.058,.068);ctx.fillRect(.865,z+.017,.058,.068);
        }
        ctx.restore();
      }
      isoBox(x-.156,y+.076,.211,.224,.017,'#9b815b','#6d5440','#423542',.6);
      isoBox(x-.112,y+.096,.064,.073,.02,'#8e3841','#551e22','#361416',.619);
    } else if(o.kind==='barrel') {
      const q=W2S(x,y,.62);
      ctx.strokeStyle='#ae8962';ctx.lineWidth=T*.018;
      ctx.beginPath();ctx.ellipse(q[0],q[1],T*.249,T*.249*SP,0,Math.PI,Math.PI*1.92);ctx.stroke();
      pCyl(x+.078,y+.086,.052,.022,'#36262a','#bf8852',.62);
    } else {
      for(const u of [-.365,.365]) {
        isoBox(x+u,y+.224,.045,.02,.094,'#c8af83','#a18a69','#6b543f',.803);
        isoBox(x+u,y+.224,.045,.02,.096,'#c8af83','#a18a69','#6b543f',.034);
      }
    }
    if(l.strength>.06) {
      const q=W2S(x,y,o.kind==='barrel'||o.kind==='crate'?.52:.83);
      ctx.globalAlpha*=l.strength*.68;
      ctx.drawImage(ydHalo(l.color),q[0]+(side*.23-.49)*T,q[1]-.5*T,.98*T,.96*T);
    }
    ctx.restore();
  }
  // Wall-backed furniture occupies a shallow part of the rear edge. It folds
  // out of the picture when the player uses that tile. Bars and pipes stay.
  const ydFit={
    library:'desk',cellar:'workbench',sanctuary:'altar',barracks:'bed',
    goblin:'broken',spider:'broken',ogre:'bed',haunt:'desk',bats:'broken',
    ossuary:'altar',armory:'workbench',forge:'pipe',prison:'cell',junk:'broken',
    gallery:'desk',lab:'labdesk',graveyard:'altar',abyssgate:'cell',nursery:'bed',guard:'bed'
  };
  const ydStandingFit=new Set(['bed','desk','workbench','altar','labdesk','broken']);
  function ydWallLoad(i,x,y) {
    if(!ydArchitecture.faces.has(i*2) && !ydArchitecture.faces.has(i*2+1)) return 0;
    const busy=(a,b)=>{const k=key(a,b);return fl.items.has(k)||fl.objects.has(k)||isHeart(a,b);};
    return (busy(x,y+1)?16:0)|(busy(x+1,y)?32:0);
  }
  function ydWallFurniture(F,p,h,T) {
    const {role,a}=p, P=F.P, box=F.box;
    const wood=['#865b40','#52372c','#36232a'],iron=['#706c68','#47434d','#292730'];
    const rod=(u0,d0,z0,u1,d1,z1,w,col)=>pRod(P(u0,d0,z0),P(u1,d1,z1),w*T,col);
    const pin=(u,d,z,r,col)=>{const q=P(u,d,z);pKnob(q[0],q[1],T*r,col);};
    const cyl=(u,d,z,r,hh,col,top)=>{const q=F.W(u,d);pCyl(q[0],q[1],r,hh,col,top,z);};
    const brass=[a.trim,'#826042','#54403a'];
    if(role==='cell') {
      ctx.save();F.plane(.032,0,h);
      const dark=ctx.createLinearGradient(0,.1,.4,.95);
      dark.addColorStop(0,'#1c2028');dark.addColorStop(.33,'#060810');dark.addColorStop(1,'#11101b');
      ctx.fillStyle=dark;ctx.fillRect(.024,.105,.952,.892);
      ctx.fillStyle='#ffae57';ctx.fillRect(.284,.403,.043,.027);ctx.fillRect(.376,.403,.043,.027);
      ctx.fillStyle='#776652';ctx.fillRect(.62,.722,.17,.012);ctx.fillRect(.22,.837,.24,.009);ctx.restore();
      for(let j=0;j<6;j++) {
        const u=.073+j*.17;
        rod(u,.084,.013,u,.084,h*.91,.06,'#55575e');
      }
      for(const z of [.085,.51,.86]) {
        box(.5,.086,.99,.109,.089,z*h,...iron);
        for(let j=0;j<6;j++) pin(.073+j*.17,.143,z*h+.045,.018,'#898583');
      }
      for(let j=0;j<13;j++) {
        const f=j/12,q=P(.05+.9*f,.167,.87+.269*(1-Math.sin(f*Math.PI)));
        ctx.lineWidth=T*.018;ctx.strokeStyle=j%2?'#95816b':'#615a5b';
        ctx.beginPath();ctx.ellipse(q[0],q[1],T*(j%2?.054:.029),T*.03,(f-.5)*(F.E?-1.8:1.8),0,Math.PI*2);ctx.stroke();
      }
      rod(.459,.196,.796,.459,.196,.928,.025,'#b4a07d');
      rod(.539,.196,.796,.539,.196,.928,.025,'#b4a07d');
      rod(.459,.196,.928,.539,.196,.928,.025,'#b4a07d');
      box(.5,.198,.188,.076,.157,.675,...brass);
      pin(.5,.248,.747,.03,'#1a131d');
      return;
    }
    if(role==='pipe') {
      const col='#96654c', cuff='#b68766';
      const pipe=(a,b)=>pRod(P(...a),P(...b),T*.128,col);
      pipe([.28,.116,h*.941],[.28,.116,.628]);pipe([.28,.116,.628],[.45,.116,.459]);
      pipe([.45,.116,.459],[.76,.116,.459]);pipe([.76,.116,.459],[.76,.116,.048]);
      rod(.57,.074,h*.926,.57,.074,.716,.058,'#4c575c');
      for(const [u,z] of [[.28,h*.884],[.28,h*.71],[.28,.659],[.76,.407],[.76,.097]]) {
        cyl(u,.117,z,.087,.067,'#57433e',cuff);
        pin(u,.198,z+.032,.017,'#cf9859');
      }
      box(.76,.118,.417,.33,.041,0,...iron);
      for(let i=0;i<5;i++) box(.622+i*.068,.12,.034,.285,.014,.038,'#11111e','#11111e','#11111e');
      const q=P(.28,.221,.987),r=T*.146;
      ctx.save();ctx.translate(q[0],q[1]);ctx.scale(.8,1);
      ctx.strokeStyle='#ac5138';ctx.lineWidth=T*.035;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
      for(let j=0;j<4;j++) {ctx.rotate(Math.PI*.5);pLine([0,0],[r,0],'#934a36',T*.029);}
      ctx.restore();pin(.28,.221,.987,.049,'#ad8b59');
      return;
    }
    // A dressed skirting board remains visible if furniture has yielded.
    box(.5,.035,.998,.086,.125,0,...wood);box(.5,.068,.996,.087,.038,.123,...brass);
    const south=p.face==='S', x=p.x+(south?0:1), y=p.y+(south?1:0);
    if(!ydPropFree(x+.5,y+.5) || detT(T)<14) return;
    const q=F.W(.497,.318);groundShadow(q[0],q[1],.57,.344,.53);
    if(role==='bed') {
      const cover=a.R.rk==='nursery'?'#9c586f':a.R.rk==='ogre'?'#66503b':'#713342';
      for(const u of [.067,.94]) for(const d of [.086,.563]) {
        box(u,d,.077,.075,u<.2?.62:.395,0,...wood);pin(u,d,u<.2?.621:.398,.051,a.trim);
      }
      box(.5,.324,.96,.528,.116,.128,...wood);box(.063,.322,.071,.543,.262,.248,...wood);
      box(.5,.327,.868,.452,.09,.246,'#b09a81','#75695d','#5e5048');
      box(.25,.307,.211,.353,.068,.337,'#d7c6a9','#928173','#766457');
      box(.618,.339,.55,.497,.104,.317,cover,kSh(cover,.75),kSh(cover,.55));
      for(const u of [.392,.438,.798,.856]) {
        box(u,.339,.022,.507,.013,.424,...brass);
        box(u,.593,.022,.014,.153,.283,...brass);
      }
      for(const u of [.515,.637,.702,.747]) {
        box(u,.342,.033,.467,.015,.422,kSh(cover,1.08),cover,cover);
        box(u,.595,.037,.021,.156,.269,kSh(cover,.87),cover,cover);
      }
      for(const d of [.109,.536]) pin(.063,d,.477,.026,a.trim);
      return;
    }
    if(role==='broken') {
      // Split tabletop, a snapped chair and the fourth leg lying loose.
      const shard=(u,d,z,du,dd,dz,w)=>rod(u,d,z,u+du,d+dd,z+dz,w,'#7d5339');
      for(const d of [.116,.352]) {
        shard(.139,d,.032,0,0,.382,.063);
        shard(.089,d,.461,.624,0,-.377,.129);
      }
      shard(.908,.111,.051,-.254,.463,.024,.062);
      shard(.416,.643,.057,.128,-.529,.01,.067);
      box(.297,.518,.199,.191,.056,.061,...wood);
      shard(.266,.511,.093,-.064,.099,.311,.044);
      shard(.36,.51,.084,-.057,.069,.17,.036);
      for(const u of [.65,.71,.826]) pin(u,.617,.032,.018,a.trim);
      return;
    }
    const altar=role==='altar';
    if(altar) {
      box(.495,.232,.736,.326,.384,0,...iron);
      box(.495,.232,.798,.369,.073,.047,...brass);
    } else for(const u of [.134,.837]) {
      for(const d of [.095,.384]) box(u,d,.063,.071,.384,0,...wood);
      box(u,.235,.047,.318,.041,.087,...wood);
    }
    for(let b=0;b<3;b++) box(.5,.092+b*.156,.922,.153,.064,.369,...(altar?iron:wood));
    box(.5,.436,.884,.039,.096,.325,...(altar?brass:wood));
    for(const u of [.112,.386,.65,.894]) pin(u,.462,.373,.016,a.trim);
    if(role==='desk') {
      box(.471,.266,.315,.296,.009,.438,'#bc9e76','#9b744e','#816149');
      for(let j=0;j<4;j++) box(.46,.157+j*.039,.209-j*.025,.012,.008,.449,'#54433c','#514039','#493b34');
      pin(.551,.337,.465,.038,'#9b2b35');
      cyl(.797,.213,.442,.071,.094,'#282337','#926d4a');
      rod(.796,.215,.48,.871,.182,.781,.014,'#ceaf76');rod(.837,.202,.625,.919,.138,.838,.04,'#c4b8aa');
    } else if(role==='labdesk') {
      for(const [u,z,c] of [[.152,.104,'#82b79a'],[.306,.169,'#bd8a58'],[.757,.189,'#7197ae']]) {
        cyl(u,.188,.439,.069,z,kSh(c,.67),c);cyl(u,.188,.438+z,.036,.068,c,a.trim);
        pin(u-.023,.256,.468,.011,'#ede6d7');
      }
      cyl(.549,.27,.446,.09,.06,'#81634c','#382931');rod(.579,.27,.49,.672,.279,.641,.037,'#bea189');
    } else if(altar) {
      const where=F.W(.503,.226);
      pCyl(where[0],where[1],.147,.06,'#453a40',a.trim,.439);pBall(where[0],where[1],.492,.112,a.glass);
    } else {
      rod(.164,.276,.477,.58,.188,.476,.046,'#a37b58');
      box(.546,.19,.093,.198,.085,.451,...iron);
      box(.799,.296,.173,.089,.057,.448,...brass);
    }
    if(role==='desk' || altar) {
      for(const u of altar?[.191,.811]:[.156]) {
        cyl(u,.158,.443,.068,.036,'#81634c',a.trim);cyl(u,.158,.479,.032,.143,'#bfb095','#e3d8b8');
        const q=P(u,.158,.621);pFlame(q[0],q[1],T*.132,0,1,'#ffecaa','#ffad5c',['ydwick',[[0,'#ffb239c4'],[1,'#ff814500']]]);
      }
    }
    if(!altar) {
      for(const [u,d] of [[.244,.552],[.156,.737],[.351,.762]]) rod(u,d,.038,.25+(u-.25)*.66,.657+(d-.657)*.59,.204,.043,'#684838');
      cyl(.247,.661,.185,.143,.056,'#54362c','#976c49');
      rod(.168,.621,.242,.295,.614,.242,.012,'#684531');rod(.134,.681,.243,.358,.674,.243,.009,'#6d4837');
    }
  }

  // Gothic court. The piers, vault ribs and coping form a projecting shell.
  // They use the masonry block's own cache, including on the moving-wall pass.
  const ydCourses={
    basalt:['#66687b','#42485c','#303448'],
    chalk:['#958d8a','#6e6571','#474358'],
    iron:['#656a73','#404653','#262c35'],
    brick:['#8b5744','#593933','#382429'],
    marble:['#857084','#5c4358','#382e43'],
    moss:['#636b60','#3c4640','#273237'],
    timber:['#836145','#594135','#382731']
  };
  const ydMaterial={
    sanctuary:'chalk',ossuary:'chalk',haunt:'chalk',library:'basalt',
    armory:'iron',guard:'brick',lab:'iron',prison:'iron',forge:'brick',abyssgate:'brick',
    gallery:'marble',nursery:'marble',graveyard:'moss',cellar:'moss',
    goblin:'timber',ogre:'timber',junk:'timber'
  };
  const ydMouldings=new Map();
  function ydMoulding(a) {
    const theme=a?a.theme:'basalt', id=theme+'|'+(a&&a.ward||'');
    if(ydMouldings.has(id)) return ydMouldings.get(id);
    const kind=ydMaterial[theme]||'basalt', c=ydCourses[kind].map(c=>kSh(c,.79));
    const trim=a?a.trim:'#ae8963', metal=[trim,kSh(trim,.73),kSh(trim,.46)];
    const p={c,metal,kind,gem:a?a.glass:'#bb9676',dye:a?a.dye:'#583641',
      bright:[kSh(c[0],1.08),kSh(c[1],1.05),kSh(c[2],1.04)],
      shadow:[kSh(c[0],.72),kSh(c[1],.71),kSh(c[2],.66)],
      facets:[.77,1.11,1.03,.86,.97,.79,.69,.66,.72,.58].map(f=>kSh(c[0],f))};
    ydMouldings.set(id,p);return p;
  }
  // An engaged pier is sunk into its backing. A freestanding one has a
  // projecting square plinth, full shaft and a spreading stone capital.
  function ydPier(F,u,h,m,T,full,fine,d=full?.15:.04) {
    const r=full?.115:.077, q=F.W(u,d);
    const sill=h*.142, spring=h*.686;
    const block=(z,H,b,C)=>F.box(u,d,r*b,r*b,H,z,...C);
    const ring=(z,H,b,C)=>pCyl(q[0],q[1],r*b,H,C[1],C[0],z);
    block(0,sill*.48,3.54,m.shadow);
    if(fine) block(sill*.47,sill*.23,3.26,m.bright);
    ring(sill*.67,sill*.33,1.36,m.c);
    ring(sill,.037,1.17,m.metal);
    const point=(k,z,R)=>{
      const angle=Math.PI*(.75-k*.1);
      return W2S(q[0]+Math.cos(angle)*R,q[1]+Math.sin(angle)*R,z);
    };
    if(fine) {
      // Ten visible facets. Shallow concavities between every second ridge
      // catch the light; a little entasis keeps the profile from looking flat.
      let prev=null;
      for(let j=0;j<=10;j++) {
        const f=j%2?.87:1;
        const curr=[point(j,sill+.035,r*f),point(j,sill+.253,r*f*1.07),point(j,spring,r*f*.885)];
        if(prev) poly([prev[0],prev[1],prev[2],curr[2],curr[1],curr[0]],m.facets[j-1]);
        prev=curr;
      }
    } else ring(sill+.025,spring-sill,1,m.c);
    if(full) {
      // Only the front arc of a band encircling the shaft is visible.
      const band=W2S(q[0],q[1],sill+.154);
      ctx.beginPath();ctx.ellipse(band[0],band[1],r*T*1.04,r*T*1.04*SP,0,0,Math.PI);
      ctx.lineWidth=T*.032;ctx.strokeStyle=m.shadow[0];ctx.stroke();
    }
    ring(spring-.052,.066,1.14,m.metal);
    ring(spring+.014,.067,1.33,m.c);
    isoFrustum(q[0],q[1],r*2.35,r*2.35,r*3.47,r*3.47,.112,...m.c,spring+.073);
    block(spring+.183,.061,3.81,m.bright);
    if(fine) block(spring+.242,.019,3.5,m.shadow);
    if(full) {
      // The abacus is bevelled on all four sides.
      isoFrustum(q[0],q[1],r*3.48,r*3.48,r*2.7,r*2.7,.082,...m.c,spring+.258);
      const tip=F.W(u,d+r*1.72);pBall(tip[0],tip[1],spring+.169,.038,m.gem);
    }
    if(fine && full) {
      for(const sign of [-1,1]) {
        const g=F.W(u+sign*r*1.12,d+r*1.27);
        pBall(g[0],g[1],spring+.08,.042,m.metal[0]);
      }
    }
  }
  // Extruded wedge stones. Each half springs from its column and meets its
  // counterpart in a pointed arch. A recessed keystone interrupts the joints.
  function ydArch(F,h,m,T,fine,shallow) {
    const P=F.P,N=fine?5:3,dx=shallow?.076:.117;
    const base=shallow?.79:.67,side=m.c[2];
    for(const dir of [-1,1]) {
      const curve=(s,d,outer)=> {
        const t=1-s, u=.5+dir*(outer?.483:.388)*(1-s*s*.76-s*.24);
        return P(u,d,h*(base+(.947-base)*(1-t**1.58)+(outer?.061:0)));
      };
      for(let j=0;j<N;j++) {
        const a=j/N,b=(j+1)/N,d=dx+(j%2?.013:0);
        const outer=curve(a,d,true),upper=curve(b,d,true);
        const inner=curve(a,d,false),lower=curve(b,d,false);
        const face=(j%2?m.bright:m.c)[F.E?2:1];
        poly([inner,curve(a,0,false),curve(b,0,false),lower],side);
        poly([outer,curve(a,0,true),curve(b,0,true),upper],m.c[0]);
        poly([outer,upper,lower,inner],face);
        if(fine) {
          pLine(inner,outer,'#10131cbe',Math.max(.5,T*.014));
          pLine(lower,inner,m.metal[0]+'bd',Math.max(.5,T*.016));
        }
      }
    }
    const a=dx+.046, k=P(.5,a,h*.888);
    poly([P(.398,a,h*.996),P(.605,a,h*.996),P(.553,a,h*.875),P(.447,a,h*.875)],m.metal[1]);
    poly([P(.398,a,h*.996),P(.605,a,h*.996),P(.5,a,h*.96)],m.metal[0]);
    poly([P(.449,a,h*.945),P(.5,a,h*.975),P(.551,a,h*.945),k],m.gem);
  }
  // Finials also change the outer silhouette. Each one is planted on the
  // rear moulding of the block, clear of the wall's trap and the walking line.
  function ydParapet(F,h,m,spire,fine) {
    F.box(.5,-.87,1.006,.195,.092,h-.017,...m.shadow);
    F.box(.5,-.87,1.02,.224,.042,h+.07,...m.c);
    if(fine) F.box(.5,-.788,.97,.041,.016,h+.113,...m.metal);
    if(!spire) return;
    const q=F.W(.515,-.837);
    F.box(.515,-.837,.422,.363,.133,h+.064,...m.c);
    F.box(.515,-.837,.454,.384,.047,h+.193,...m.bright);
    isoFrustum(q[0],q[1],.346,.307,.183,.156,.209,...m.c,h+.237);
    if(fine) pCyl(q[0],q[1],.124,.043,m.metal[1],m.metal[0],h+.444);
    pCone(q[0],q[1],.101,m.kind==='iron'?.27:.185,m.c[0],m.c[2],h+.48);
  }
  // Raised quatrefoil in a bronze rim and a carved corbel below the boss.
  function ydBoss(F,h,m,T) {
    const P=F.P, z=h*.498;
    const gem=(u,d,v,r,c)=>{
      const q=F.W(u,d);
      pBall(q[0],q[1],v-r*.91,r,c);
    };
    F.box(.5,.041,.272,.114,.35,z-.191,...m.shadow);
    for(const sign of [-1,1]) {
      gem(.5+.152*sign,.126,z,.086,m.c[0]);
      gem(.5,.126,z+.151*sign,.086,m.c[0]);
    }
    const ring=(d,r,col)=>poly([P(.5,d,z+r),P(.5+r,d,z),P(.5,d,z-r),P(.5-r,d,z)],col);
    ring(.192,.196,m.metal[0]);ring(.211,.153,m.shadow[2]);
    gem(.5,.228,z,.075,m.gem);
    F.box(.5,.123,.305,.237,.064,z-.283,...m.bright);
    F.box(.5,.099,.188,.18,.087,z-.361,...m.c);
    pLine(P(.5,.15,z-.364),P(.5,.15,z-.504),m.metal[0],T*.022);
    gem(.5,.15,z-.516,.035,m.metal[0]);
  }
  function ydCrest(F,h,m,T) {
    const P=F.P,z=.493*h;
    for(const dir of [-1,1]) {
      const a=P(.5-.28*dir,.054,z-.336),b=P(.5+.235*dir,.054,z+.287);
      pRod(a,b,T*.042,m.metal[0]);
      poly([b,P(.5+.348*dir,.054,z+.42),P(.5+.164*dir,.054,z+.271)],m.bright[0]);
    }
    const plate=(d,w,c)=>poly([P(.5-w,d,z+w),P(.5+w,d,z+w),P(.5+w*.88,d,z-w*.36),
      P(.5,d,z-w*1.31),P(.5-w*.88,d,z-w*.36)],c);
    plate(.108,.258,m.shadow[2]);plate(.143,.244,m.metal[0]);plate(.147,.206,m.dye);
    poly([P(.5,.163,z+.172),P(.613,.163,z),P(.5,.163,z-.21),P(.387,.163,z)],m.metal[0]);
    poly([P(.5,.17,z+.111),P(.557,.17,z),P(.5,.17,z-.13),P(.443,.17,z)],m.gem);
  }
  function ydGargoyle(F,h,m,T) {
    const P=F.P,z=.48*h;
    F.box(.5,.093,.379,.189,.3,z-.121,...m.shadow);
    F.box(.5,.138,.42,.273,.058,z-.14,...m.bright);
    for(const dir of [-1,1]) {
      const horn=F.W(.5+dir*.145,.111);
      pCone(horn[0],horn[1],.086,.278,m.bright[0],m.shadow[1],z+.131);
      poly([P(.5+.12*dir,.191,z+.22),P(.5+.4*dir,.053,z+.326),
        P(.5+.344*dir,.079,z+.093),P(.5+.205*dir,.118,z+.018)],m.c[0]);
    }
    const q=F.W(.5,.208);pBall(q[0],q[1],z-.075,.178,m.c[0]);
    for(const dir of [-1,1]) {
      const eye=P(.5+dir*.086,.368,z+.109);
      pKnob(eye[0],eye[1],T*.035,m.gem);
      pRod(P(.5+.018*dir,.372,z+.13),P(.5+.157*dir,.285,z+.178),T*.045,m.c[1]);
    }
    F.box(.5,.351,.185,.134,.109,z-.038,...m.c);
    for(const dir of [-1,1]) {
      const tooth=F.W(.5+dir*.064,.391);
      pCone(tooth[0],tooth[1],.027,-.058,m.metal[0],m.metal[1],z-.033);
    }
  }
  function ydStructure(i,x,y,h,F,p,T) {
    const s=!F.E, room=roomOf(x+(s?0:1),y+(s?1:0));
    const a=(p&&p.a)||ydArchitecture.byRoom[room]||ydArchitecture.halls[room], m=ydMoulding(a);
    const q=wdT(T), fine=q>=27;
    const exposed=tileAt(x+(s?0:1),y+(s?1:0))===ROCK;
    const pos=s?x:y, isEnd=wallH(x+(s?1:0),y+(s?0:1))<.66;
    const trapped=WA.itemAt.has(i), full=!trapped&&p&&p.role==='pillar';
    ctx.save();
    // Inset panels, corner mouldings and a recessed black joint beneath the cornice.
    F.box(.5,.018,.998,.087,.119,.004,...m.shadow);
    if(q>=18) F.box(.5,.046,.999,.089,.036,.122,...m.bright);
    if(full || exposed || (!p && !trapped && !WA.torchAt.has(i) && !KW.top[i])) {
      if(fine) {
        ctx.save();F.plane(.032,0,h);
        poly([[.146,.836],[.146,.39],[.243,.209],[.5,.117],[.757,.209],[.854,.39],[.854,.836]],'#0609186e');
        ctx.restore();
      }
      if(q>=16) {
        const motif=tileHash(x*11+(s?3:7),y*23+4)%4;
        if(full||motif===0) ydBoss(F,h,m,T);
        else if(motif===1) ydCrest(F,h,m,T);
        else if(motif===2) ydGargoyle(F,h,m,T);
      }
    }
    const overlap=p && ['shelf','cell','pipe','window','bars','false'].includes(p.role);
    if(!trapped && q>=13 && (full||!overlap||p.role==='window'||p.role==='bars'||p.role==='false')) ydArch(F,h,m,T,fine,!!overlap);
    const corner=tileAt(x+(s?-1:1),y+(s?1:-1))===WALL;
    const prev=ydArchitecture.faces.get(ydFaceKey(i-(s?1:WW),s?'S':'E'));
    const adjacent=prev && prev.role==='pillar';
    // Two faces meet at an outer corner and share one pier. It is drawn with the east face, the later of the two.
    const other=ydArchitecture.faces.get(ydFaceKey(i,s?'E':'S')), round=isEnd && !ydArchitecture.byRoom[roomOf(x+(s?1:0),y+(s?0:1))]?.stone;
    const bold=round && (full || !trapped && other?.role==='pillar');
    if(full) {
      if(!adjacent) ydPier(F,corner?.177:.093,h,m,T,true,fine);
      if(!round) ydPier(F,.907,h,m,T,true,fine);
    } else if(q>=16 && !corner && !adjacent && (pos%2===0 || isEnd || exposed)) {
      ydPier(F,.043,h,m,T,false,fine);
    }
    if(round) { if(!s && (bold || q>=18)) ydPier(F,1,h,m,T,bold,fine,.012); }
    else if(isEnd && !full && q>=18) ydPier(F,.93,h,m,T,false,fine);
    F.box(.5,.021,1.036,.138,.072,h-.038,...m.shadow);
    F.box(.5,.028,1.056,.195,.058,h+.029,...m.c);
    if(fine) {
      for(let j=0;j<3;j++) {
        F.box(.166+j/3,.022,.315,.188,.014,h+.086,...(j===1?m.shadow:m.c));
        if((pos+j)%2===0) F.box(.166+j/3,.111,.063,.029,.054,h+.03,...m.metal);
      }
    }
    if(fine) F.box(.5,.116,1.012,.037,.023,h+.026,...m.metal);
    if(a && a.level) ydTierWall(F,h,m,a,pos,T,fine,trapped);
    else if(!exposed || isEnd) ydParapet(F,h,m,q>=16 && pos%3===1 && !trapped && !(round && s && y%3===1),fine);
    ctx.restore();
  }
  // Shadow masks are drawn in silhouette space, feet at y=0. The projection
  // extends away from one dominant lamp and stops where it meets a wall.
  const ydShadeProfiles={
    statue:['knight',.65,1.29],shelf:['case',.85,1.1],barrel:['barrel',.55,.65],crate:['case',.76,.66],
    chair:['chair',.4,.69],candelabra:['candles',.45,.94],desk:['desk',.92,.52],
    workbench:['desk',.93,.48],labdesk:['desk',.89,.59],bed:['case',.87,.46],altar:['case',.75,.52],
    broken:['chair',.53,.39],pillar:['shaft',.36,1.48],target:['bust',.78,.93],shield:['bust',.47,.52],
    bust:['bust',.32,.81],vase:['bust',.36,.63],brazier:['barrel',.49,.57],anvil:['desk',.59,.48],
    rack:['case',.78,.82],totem:['bust',.34,.9],urn:['barrel',.33,.46],skullpile:['barrel',.47,.33]
  };
  function ydShadowMask(shape) {
    return ydPlate('shade-'+shape,84,108,g=>{
      const ink=g.createLinearGradient(0,0,0,1);
      ink.addColorStop(0,'#00020cf6');ink.addColorStop(.6,'#010411db');ink.addColorStop(1,'#02061790');
      g.fillStyle=ink;
      const rect=(x,y,w,h)=>g.fillRect(x,y,w,h);
      const oval=(x,y,w,h)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();};
      if(shape==='knight') {
        rect(.08,0,.84,.178);rect(.174,.134,.652,.087);
        rect(.26,.199,.189,.384);rect(.55,.199,.189,.384);
        rect(.205,.416,.59,.403);rect(.08,.686,.846,.138);
        rect(.38,.763,.24,.211);oval(.5,.953,.117,.045);
        rect(.45,.192,.063,.38);
      } else if(shape==='chair'||shape==='desk') {
        const h=shape==='desk'?.786:.4;
        for(const u of [.113,.769]) rect(u,0,.09,h);
        rect(.046,h,.915,.118);
        if(h<.5) rect(.065,.48,.866,.515);
      } else if(shape==='candles') {
        rect(.435,0,.122,.764);rect(.019,.729,.96,.061);
        for(const u of [.02,.456,.882])rect(u,.764,.095,.197);
      } else if(shape==='barrel') {
        oval(.5,.861,.44,.138);oval(.5,.445,.495,.547);rect(.066,0,.868,.79);
      } else if(shape==='bust') {
        rect(.27,0,.46,.582);oval(.5,.728,.48,.263);
      } else if(shape==='shaft') {
        rect(.26,0,.48,.986);rect(.11,.814,.78,.12);rect(.046,0,.912,.12);
      } else rect(.046,0,.912,.935);
    });
  }
  function ydProjectDecor(T) {
    ctx.save();ctx.scale(T,T);
    const cast=(x,y,profile,R)=>{
      if(!profile || !R || R.kind!=='room' || !onScreen(W2S(x,y,0),2.65*T))return;
      const [shape,width,height]=profile,l=ydCharacterLight(x,y), dist=Math.hypot(l.dx,l.dy);
      if(dist<=.035||l.shade<=.01)return;
      const ux=-l.dx/dist,uy=-l.dy/dist;
      const L=height*(.75+Math.min(.6,dist*.29))*Math.min(1,dist*2.7);
      const limitX=ux>0?R.x1+1-x:x-R.x0,limitY=uy>0?R.y1+1-y:y-R.y0;
      const len=Math.min(L,limitX/(Math.abs(ux)+.001),limitY/(Math.abs(uy)+.001));
      if(len<.042) return;
      const mask=ydShadowMask(shape);
      ctx.save();
      if(R.form)ctx.clip(rfxTilePath(R));
      ctx.transform(uy,-ux,ux,uy,x,y);
      ctx.globalAlpha=Math.min(.33,l.shade*.66);
      ctx.drawImage(mask,-width*.572,0,width*1.144,len*1.045);
      ctx.globalAlpha=Math.min(.83,l.shade*1.6);
      ctx.drawImage(mask,-width*.5,0,width,len);
      ctx.restore();
    };
    fl.objects.forEach(o=>{
      cast(o.x+.5,o.y+.5,ydShadeProfiles[o.kind]||ydShadeProfiles.shelf,fl.rooms[roomOf(o.x,o.y)]);
    });
    for(const a of ydArchitecture.rooms) {
      if(!roomSeen(a.R,T)) continue;
      for(const p of a.shapes) {
        const profile=ydShadeProfiles[p.t];
        if(profile && ydPropFree(p.x,p.y) && !ydArchitecture.occupied.has(key(Math.floor(p.x),Math.floor(p.y))))
          cast(p.x,p.y,profile,a.R);
      }
      if(detT(T)>=22) for(const p of a.fxShapes) {
        if(p.h>.32 && ydPropFree(p.x,p.y)) cast(p.x,p.y,['barrel',.35,p.h],a.R);
      }
    }
    for(const p of ydArchitecture.faces.values()) {
      if(WA.cur[p.i]<WALL_H*.6 || fl.items.has(key(p.x,p.y)) || !ydShadeProfiles[p.role]) continue;
      if(!onScreen(W2S(p.gx,p.gy,0),2*T)) continue;
      const south=p.face==='S';
      if(p.role==='pillar') {
        for(const u of [.097,.903]) cast(p.x+(south?u:1.146),p.y+(south?1.146:u),ydShadeProfiles.pillar,p.a.R);
      } else if(ydPropFree(p.gx,p.gy)) {
        const z=p.role==='shelf'?.147:.268;
        cast(p.x+(south?.5:1+z),p.y+(south?1+z:.5),ydShadeProfiles[p.role],p.a.R);
      }
    }
    ctx.restore();
  }

  // R.lvl counts paid expansions (initially zero) and has no hard cap.
  // Architectural floors are cached only for the current layout. The mask
  // follows the real tiles, in particular both turns of a dog-leg corridor.
  function ydExpansion(R) {
    return Number.isSafeInteger(R.lvl) && R.lvl>0 ? R.lvl : 0;
  }
  function ydTierCanvas(w,h,s) {
    const c=document.createElement('canvas');c.width=w*s;c.height=h*s;
    const g=c.getContext('2d');g.scale(s,s);return g;
  }
  function ydRosette(g,n,r,col,solid) {
    g.beginPath();
    for(let i=0;i<2*n;i++) {
      const t=Math.PI*i/n,radius=i%2?r*.54:r;
      g.lineTo(Math.cos(t)*radius,Math.sin(t)*radius);
    }
    g.closePath();
    if(solid){g.fillStyle=col;g.fill();}
    else {g.strokeStyle=col;g.lineWidth=.026;g.stroke();}
  }
  function ydTierRim(a) {
    if(a.rail) return a.rail;
    const g=ydTierCanvas(1,1,72), n=a.level;
    const c=n===1?'#8f7764':n===2?'#bc8b53':'#dab979';
    g.strokeStyle='#080914';g.lineWidth=.135;g.strokeRect(.14,.14,.72,.72);
    g.strokeStyle=c+'a4';g.lineWidth=.024;g.strokeRect(.107,.107,.786,.786);
    g.translate(.5,.5);
    for(let i=0;i<4;i++) {
      g.rotate(Math.PI/2);
      g.fillStyle=c;g.fillRect(-.409,-.409,.093,.092);
      if(n>1) ydStroke(g,[-.28,-.35,0,-.222,.28,-.35],c+'b4',.042);
      if(n>2) {
        g.fillStyle=a.glass;g.fillRect(-.036,-.397,.076,.094);
      }
    }
    if(n>=3) {
      g.rotate(Math.PI*(n%7)/14);
      ydRosette(g,4+n%6,.184,a.glass+'c2',true);
      ydRosette(g,4+n%6,.104,'#0e1221',true);
    }
    return a.rail=g.canvas;
  }
  function ydTierFloor(a) {
    if(a.inlay) return a.inlay;
    const {R,level:n,W,H,v}=a, hall=R.kind==='hall', g=ydTierCanvas(W,H,48);
    if(R.form) {g.translate(-R.x0,-R.y0);g.clip(rfxTilePath(R));g.translate(R.x0,R.y0);}
    const metal=n===1?'#a68972':n===2?'#c79355':'#e0c296', light=a.ward||a.glass;
    const set=new Set(R.tiles.map(([x,y])=>key(x,y)));
    for(const [x,y] of R.tiles) {
      const u=x-R.x0,vv=y-R.y0;
      g.save();g.translate(u+.5,vv+.5);
      if(hall) {
        // Crosswise brace, then a woven runner, finally a brass-bound mosaic.
        g.fillStyle=(n===1?'#353943':n===2?'#552732':a.dye)+'cf';
        g.fillRect(-.46,-.46,.92,.92);
        g.rotate(n%2?Math.PI*.25:0);
        ydRosette(g,3+n%8,.383,metal+'ce',false);
        if(n>1) ydRosette(g,4+(n%5),.2,light+'bb',true);
        g.rotate(n%2?-Math.PI*.25:0);
      } else if(n>=2 && (x+y+n)%3===0) {
        g.fillStyle=a.dye+'3d';g.fillRect(-.46,-.46,.92,.92);
        ydRosette(g,4+n%5,.204,metal+'80',false);
      }
      for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
        if(!set.has(key(x+dx,y+dy))) {
          g.fillStyle='#080c18a6';g.fillRect(-.5,-.5,1,.284);
          g.fillStyle=metal;g.fillRect(-.5,-.463,1,.038);
          if(n>1) g.fillRect(-.5,-.283,1,.022);
          const teeth=1+Math.min(n,6);
          for(let j=0;j<teeth;j++) {
            const c=(j+.5)/teeth-.5;
            ydStroke(g,[c-.39/teeth,-.417,c,-.289,c+.39/teeth,-.417],j%2?metal:light,.027);
          }
        }
        g.rotate(Math.PI*.5);
      }
      g.restore();
    }
    if(!hall) {
      g.save();g.translate(W*.5,H*.5);
      const r=Math.min(W,H)*.313,N=3+(n%10);
      g.rotate(Math.PI*(v/4+n*.0381966));
      const circle=(r,c,w)=>{g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();};
      if(n>1) {
        circle(r,metal+'c2',.029);circle(r-.06,metal+'95',.016);
        ydRosette(g,N,r*.96,metal+'99',false);
        if(n>2) {
          circle(r*.49,light+'a5',.045);circle(r*.38,metal+'be',.042);
          ydRosette(g,N,r*.3,light+'75',true);
        }
      }
      for(let j=0;j<N;j++) {
        g.rotate(2*Math.PI/N);
        ydStroke(g,[-.19,r-.02,0,r+.197,.19,r-.02],metal+'c0',.045);
        if(n>2) {
          g.fillStyle=light+'bf';g.fillRect(-.044,r+.035,.088,.088);
          if(n>=4) ydStroke(g,[0,r*.56,0,r-.066],light+'9d',.045);
        }
      }
      g.restore();
    }
    // A series of inset stones is the exact expansion number in the border.
    // The grooves remain distinct even beyond the bespoke architectural tiers.
    const code=n.toString(2), [x,y]=R.tiles[0];
    const step=.77/Math.max(4,code.length);
    for(let i=0;i<code.length;i++) {
      g.fillStyle=code[i]==='1'?light:'#191429';
      g.fillRect(x-R.x0+.124+i*step,y-R.y0+.075,step*.76,.113);
    }
    return a.inlay=g.canvas;
  }
  // Cornices belong to the wall's cached pass. Put the new silhouette on
  // its rear third, behind the existing room's decor and over no build slot.
  function ydTierWall(F,h,m,a,pos,T,fine,trapped) {
    const n=a.level, c=m.c, metal=m.metal, d=-.78, sig=a.ward||a.glass;
    const finish=n===1?m.shadow:n===2?c:m.bright;
    const box=(u,v,z,w,b,t,C)=>F.box(u,v,w,b,t,h+z,...C);
    const pin=(u,v,z,r,C)=>{const q=F.W(u,v);pBall(q[0],q[1],h+z,r,C);};
    const spire=(u,z,r,H)=>{
      const q=F.W(u,d);
      box(u,d,z,r*2,r*2,.078,metal);
      isoFrustum(q[0],q[1],2*r,2*r,r*1.35,r*1.35,H*.47,...finish,h+z+.079);
      pCone(q[0],q[1],r*.95,H*.53,metal[0],metal[2],h+z+.073+H*.47);
    };
    const diamond=(u,v,z,r)=>{
      const q=F.W(u,v),p=W2S(q[0],q[1],h+z);
      pCone(q[0],q[1],r,r*1.85,sig,kSh(sig,.54),h+z);
      pCone(q[0],q[1],r,-r*1.33,kSh(sig,.79),kSh(sig,.38),h+z);
      if(fine) {
        const s=r*T*2.85;
        ctx.save();ctx.globalAlpha=.44;ctx.drawImage(ydHalo(sig),p[0]-s,p[1]-s,2*s,2*s);ctx.restore();
      }
    };
    // Reinforced lintel, deep corner ties and a studded coping.
    box(.5,d,.007,1.016,.299,.127,m.shadow);
    box(.5,d,.128,1.013,.351,.044,n===1?m.c:metal);
    if(wdT(T)<15) return;
    if(!trapped) {
      box(.5,.103,-.022,1,.08,.048,metal);
      for(const u of [.071,.929]) box(u,.024,-.175,.081,.235,.274,finish);
    }
    if(n===1) {
      for(const u of [.175,.825]) {
        box(u,d,.169,.145,.384,.063,c);
        if(fine) pin(u,d,.211,.041,metal[0]);
      }
      if(pos%2===0) box(.5,d,.172,.34,.29,.12,metal);
    } else if(n===2) {
      for(const u of [.24,.76]) {
        box(u,d,.172,.341,.29,.221,c);box(u,d,.392,.365,.327,.055,m.bright);
        if(fine) pin(u,d+.15,.226,.041,metal[0]);
      }
      box(.5,-.035,.092,.259,.216,.139,metal);
    } else if(n===3) {
      box(.5,d,.17,.74,.289,.199,c);
      box(.5,d,.352,.794,.323,.061,metal);
      spire(.5,.416,.171,.29);
      for(const u of [.195,.805]) pin(u,d,.411,.063,metal[0]);
    } else if(n===4) {
      box(.5,d,.169,.573,.242,.067,metal);
      for(const u of [.163,.837]) spire(u,.172,.132,.384);
      diamond(.5,d,.414,.126);
    } else if(n===5) {
      // Reliquary with a pointed arch over a floating shard.
      for(const u of [.226,.774]) {
        const q=F.W(u,d);pCyl(q[0],q[1],.061,.355,c[1],metal[0],h+.166);
        box(u,d,.512,.17,.172,.056,metal);
        const b=F.P(u,d,h+.55),tip=F.P(.5,d,h+.789);
        pRod(b,tip,T*.086,metal[0]);
      }
      diamond(.5,d,.367,.122);
      pin(.5,d,.737,.063,metal[0]);
    } else if(n===6) {
      box(.5,d,.17,.818,.322,.232,c);box(.5,d,.393,.919,.353,.054,metal);
      const q=F.W(.5,d);
      isoFrustum(q[0],q[1],.689,.336,.328,.271,.24,...m.bright,h+.451);
      pin(.5,d,.676,.091,sig);
      for(const u of [.152,.848]) spire(u,.452,.115,.208);
    } else {
      // A progressive constellation of stone teeth. The number of pinnacles,
      // their profile, the position of the jewel and the pierced frieze change.
      const k=2+(n%3),r=.344/k;
      for(let j=0;j<k;j++) {
        const u=(j+.5)/k;
        const height=.271+.329*(.5+.5*Math.cos((n+j*2.6)*2.39996));
        spire(u,.172,r,height);
        if(j===Math.floor(n/3)%k) diamond(u,d,.322+height,r*.568);
      }
      const code=n.toString(2);
      for(let j=0;j<code.length;j++) if(code[j]==='1') {
        const u=(j+.5)/code.length;
        box(u,d+.171,.036,.66/code.length,.063,.099,metal);
      }
    }
    if(fine && a.ward) ydWardCut(F,h,a,m,T);
  }
  // An effect's colour, symbol and placement accompany the room's expansion.
  function ydWardCut(F,h,a,m,T) {
    const L=a.level, color=a.ward, r=.051+.01*(L%5);
    const n={fog:1,swamp:2,grotto:3,crypt:4,vault:5,haven:6,gears:7,hush:8,ice:9,draft:10,oblivion:11,heat:12,dark:13}[a.R.rt];
    const x=.5+.103*Math.sin(L+n), q=F.W(x,-.018);
    F.box(x,-.018,.291,.211,.052,h+.088,...m.metal);
    if(n===3||n===9) {
      for(let j=0;j<3;j++) {
        const p=F.W(x+(j-1)*.085,-.021);
        pCone(p[0],p[1],.058,r*(j===1?4:2.1),color,kSh(color,.65),h+.135);
      }
    } else if(n===4||n===6) {
      F.box(x,-.018,.061,.061,.245,h+.137,...m.c);
      F.box(x,-.018,n===6?.21:.162,.061,.049,h+.28,color,kSh(color,.66),m.c[2]);
    } else if(n===7||n===8) {
      const p=F.P(x,-.018,h+.253);
      ctx.strokeStyle=color;ctx.lineWidth=T*.032;ctx.beginPath();
      ctx.arc(p[0],p[1],.106*T,0,Math.PI*2);ctx.stroke();
      if(n===7) pKnob(p[0],p[1],T*.057,m.metal[0]);
    } else if(n===2) {
      for(const u of [-.076,0,.076])
        pRod(F.P(x+u,0,h+.14),F.P(x+u*1.45,.055,h+.319),T*.036,color);
    } else if(n===10) {   // three gusts, all leaning one way
      for(let j=0;j<3;j++) pRod(F.P(x-.1+j*.03,0,h+.15+j*.07),F.P(x+.05+j*.03,0,h+.19+j*.07),T*.03,color);
    } else if(n===11) {   // a ring that never closes
      const p=F.P(x,-.018,h+.253);
      ctx.strokeStyle=color;ctx.lineWidth=T*.032;ctx.beginPath();
      ctx.arc(p[0],p[1],.1*T,-.4,Math.PI*1.35);ctx.stroke();
    } else if(n===12) {
      pCone(q[0],q[1],.075,r*4.4,color,kSh(color,.6),h+.135);
      pCone(q[0],q[1],.036,r*2.3,'#ffe0a0','#ffb35c',h+.135);
    } else if(n===13) {   // an eye in a lump of the dark
      pBall(q[0],q[1],h+.137,r*1.5,'#2a2140');
      const p=F.P(x,.045,h+.235);pKnob(p[0],p[1],T*.036,color);
    } else {
      pBall(q[0],q[1],h+.137,r*1.23,color);
      if(n===5) pCone(q[0],q[1],r*.87,.122,m.metal[0],m.metal[1],h+.279);
    }
  }
  function ydFitUpgrade(F,h,p,T) {
    const a=p.a,n=a.level, m=ydMoulding(a), c=m.metal, light=a.ward||a.glass;
    const role=p.role;
    if(wdT(T)<16) return;
    const pillar=(u,d,z,t)=>{
      const q=F.W(u,d);
      pCyl(q[0],q[1],.027,t,c[1],c[0],z);
      pBall(q[0],q[1],z+t,.037,n>=3?light:c[0]);
    };
    const jewels=(depth,z)=>{
      const count=1+(n-1)%5;
      for(let j=0;j<count;j++) {
        const q=F.W(.5+.53*((j+.5)/count-.5),depth);
        pBall(q[0],q[1],z,.028+(n%3)*.008,n<3?c[0]:light);
      }
    };
    if(role==='window'||role==='bars'||role==='cell') {
      for(const u of [.166,.838]) {
        F.box(u,.085,.081,.082,h*.484,h*.147,...c);
        if(n>1) pillar(u,.127,h*.61,.088+.047*(n%3));
      }
      F.box(.5,.091,.796,.132,.045,h*.186,...c);
      jewels(.168,h*.184);
      if(n>=3) {
        const y=h*.677;
        for(const u of [.193,.807]) pRod(F.P(u,.118,y),F.P(.5,.118,y+.187),.026*T,c[0]);
      }
    } else if(role==='shelf'||role==='banner') {
      const d=role==='shelf'?.284:.111,z=role==='shelf'?h*.769:h*.826;
      F.box(.5,d,.939,.035,.038,z,...c);jewels(d+.026,z);
      if(n>1) for(const u of [.099,.901]) pillar(u,d,z,.087+.028*(n%4));
    } else if(ydStandingFit.has(role)&&ydPropFree(p.gx,p.gy)) {
      if(role==='broken') {
        for(let i=0;i<1+n%4;i++) {
          const q=F.W(.27+i*.132,.68);pCyl(q[0],q[1],.063,.041,c[1],c[0],0);
        }
        return;
      }
      const bed=role==='bed',d=bed?.614:.451,z=bed?.144:.266;
      F.box(.5,d,.824,.046,.09,z,...m.shadow);
      F.box(.5,d,.851,.056,.021,z+.086,...c);
      jewels(d+.036,z+.022);
      if(n>1) {
        for(const u of [.113,.887]) pillar(u,.068,.362,.277+.045*(n%4));
        if(n>=3) {
          const y=.637+.045*(n%4);
          F.box(.5,.064,.754,.04,.034,y,...c);
          for(let j=0;j<=n%3;j++) {
            const x=.36+j*.146;
            pRod(F.P(x,.089,y),F.P(x,.089,y-.123),T*.021,c[0]);
            const q=F.W(x,.089);pBall(q[0],q[1],y-.167,.039,light);
          }
        }
      }
    }
  }
