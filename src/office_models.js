  // Cabinet miniatures use the actual item, masonry and furnishing renderers.
  // The foot is the *centre* of the plinth. A 45° azimuth and 30° elevation
  // therefore give both its diagonals the same ratio as the surrounding floor.
  const ydOfficeModel = (() => {
    const faces=new Map(),W=144,H=128,foot=92;
    const plans={
      goblin:['campfire','totem','shroom'],ogre:['cauldron','boulder','meat'],
      spider:['eggs','cocoon','spiderling'],bats:['stalag','stalag','guano'],
      nursery:['teddy','blocks','ball'],armory:['target','rack','shield'],
      forge:['brazier','anvil','ingots'],prison:['bucket','straw','rat'],
      junk:['barrelS','crateS','books'],lab:['labtable','gcauldron','flasks'],
      haunt:['chair','candlesB','urn'],gallery:['bust','candelabra','vase'],
      ossuary:['skullpile','candlesW','bonestack'],graveyard:['headstone','gcross','deadgrass'],
      abyssgate:['rbrazier','horns','brimstone'],fog:['rx_snag','rx_vent','rx_vent'],
      swamp:['rx_reeds','rx_stump','rx_toad'],ice:['rx_shard','rx_iceblock','rx_shard'],
      grotto:['rx_stalag','rx_gcrystal','rx_gcrystal'],crypt:['rx_tomb','rx_candlesV','rx_urn'],
      vault:['rx_chest','rx_bars','rx_coins'],haven:['rx_candlesH','rx_bedroll','rx_jug'],
      gears:['rx_cog','rx_pipe','rx_lever'],hush:['rx_bell','rx_bale','rx_snuffed'],
      draft:['dr_vane','dr_leaves','dr_lamp'],oblivion:['ob_mirror','ob_book','ob_poppies'],
      heat:['ht_bowl','ht_rock','ht_well'],dark:['dk_lantern','dk_thorn','dk_lump'],
      guard:['gd_bell','gd_halberds','gd_brazier']
    };
    function miniatureRoom(id,T,R,t){
      const kind=R.rk||R.rt, a=ydInterior(R);
      if(R.rt){
        // Keep the ward hue in the masonry when a furnishing hides the floor.
        a.dye=shade(a.ward,-.62);a.trim=shade(a.ward,-.22);
      }
      const stone=['#736d72','#403d4b','#252330'];
      const trim=[a.trim,'#705240','#513931'];
      const block=(x,y,w,d,h,z,col)=>isoBox(x,y,w,d,h,...col,z);
      block(4,4,2.1,2.1,.046,-.046,stone);
      block(4,4,2.05,2.05,.036,-.018,trim);
      block(4,4,2,2,.014,.018,[a.dye,...stone.slice(1)]);
      if(kind){
        const floor=R.rk?kindFloorCache(R,T):rfxFloorCache(R,T);
        ctx.save();floorT(.033);ctx.drawImage(floor,3*T,3*T,2*T,2*T);
        if(R.rt)rfxLive(R,T,t);
        ctx.restore();
      }
      // Two real perpendicular walls with stone caps and recessed bays.
      // The room's principal piece of furniture faces the open side.
      for(const side of ['S','E'])for(let j=0;j<2;j++){
        const F=side==='S'?wallFrame(3+j,2,'S'):wallFrame(2,3+j,'E');
        const h=id==='plan'?.36:j?.63:.94;
        F.box(.5,.06,1,.12,h,0,...stone);
        ctx.save();F.plane(.122,.01,h);
        ctx.fillStyle=a.dye;ctx.fillRect(0,0,1,1);
        ctx.globalAlpha=.83;ctx.drawImage(ydStone('wall',j),0,0,1,1);ctx.restore();
        F.box(.5,.07,1,.185,.07,h,...trim);
        if(!j)F.box(.055,.105,.15,.2,h+.09,0,...stone);
        else F.box(.93,.105,.14,.2,h+.08,0,...stone);
        if(id==='plan')continue;
        if(!j&&R.rk&&KIND_WALL3D[kind]){
          const inset=side==='S'?wallFrame(3,2.12,'S'):wallFrame(2.12,3,'E');
          ctx.save();KIND_WALL3D[kind](inset,h,T,t,side==='S'?0:1);ctx.restore();
        }
      }
      if(id==='plan'||id==='secret'){
        // A maze in relief with a partially slid stone panel, its handle
        // and a sliver of light. No connection to the UI's question mark.
        block(3.96,3.98,.17,1.05,.4,0,stone);
        block(4.49,4.27,.91,.17,.4,0,stone);
        block(3.34,4.65,.62,.17,.4,0,stone);
        if(id==='plan'){
          // Tiny corner turrets and bronze pins on the physical floor plan.
          block(4.7,3.54,.12,.8,.31,0,stone);
          block(4.4,3.91,.54,.12,.31,0,stone);
          for(const [x,y] of [[3.31,4.13],[4.32,3.6],[4.48,4.74]])
            pCyl(x,y,.10,.08,'#a46b2d','#ffe296');
          block(3.56,3.55,.29,.29,.56,0,trim);
          ydFinial(3.56,3.55,.56,.14,.25,true);
          block(4.65,4.65,.29,.29,.56,0,trim);
          ydFinial(4.65,4.65,.56,.14,.25,true);
        }else{
          block(3.88,4.65,.56,.21,.97,0,stone);
          block(4.77,4.65,.42,.21,.97,0,stone);
          block(4.3,4.65,1.39,.24,.14,.94,trim);
          block(4.36,4.54,.38,.07,.87,.04,['#ddbef6','#ad77eb','#692e92']);
          block(4.2,4.78,.44,.17,.91,0,stone);
          block(4.31,4.89,.09,.08,.19,.3,trim);
        }
        return;
      }
      const spots=[[3.69,3.7],[4.48,3.72],[3.83,4.47]];
      for(const [i,name] of plans[kind].entries()){
        const [x,y]=spots[i];
        drawProp({t:name,x,y,v:i,s:1,seed:1.75+i},T);
      }
      if(kind==='bats'||kind==='haunt'){
        const [x,y]=W2S(4,4,.65);
        ydActor(ctx,kind==='bats'?'bat':'ghost',x,y,T*.79,1,{seed:1,pose:'idle',t,light:.8});
      }
    }
    function hardware(id,T){
      const x=3,y=3, wall=!!WALL_3D[id],door=ITEMS[id].slot==='door';
      const it={x,y:wall?2:y,type:id,lvl:1,branch:'A',anim:id==='cage'?.3:0,cd:0,uses:0};
      const o={kind:'crate',x,y};
      if(door){
        fl.tiles[y*WW+x]=DOOR;
        fl.tiles[y*WW+x-1]=WALL;fl.tiles[y*WW+x+1]=WALL;
        fl.doors.set(key(x,y),{x,y,closedUntil:id==='returngate'||id==='gate'?2:0});
      }
      if(ITEMS[id].slot==='object'||id==='crate'){
        fl.objects.set(key(x,y),o);
        drawObjectIso(o,T);
        if(id==='crate')return;
      }
      if(wall){
        fl.tiles[2*WW+3]=WALL;
        const K=wallKit(it,{face:[0,1]});
        K.box(0,1,.01,1,-.19,0,['#74707e','#383747','#201f2c']);
        K.box(-.03,1.03,-.01,.066,-.22,.04,['#b49164','#79563b','#523b2b']);
        K.box(-.035,1.035,.91,1,-.22,.09,['#767481','#555362','#313140']);
        // The two wall lamps roll a random spark even when idle. Rendering
        // a cabinet must leave the generator for the next raid untouched.
        if(id==='bolt'||id==='fire'){
          const random=Math.random;
          try{Math.random=texRand(212);WALL_3D[id](K,it,false,T)}
          finally{Math.random=random}
        }else WALL_3D[id](K,it,false,T);
      }else if(id==='cage'){
        ISO_ART.cage(it,3.5,3.5,T);cageFront(it,T);
      }else if(TOP_ART[id]){
        isoBox(3.5,3.5,1,1,.062,'#403e4b','#302b39','#201e2d',-.062);
        floorT(.012);drawItemTop(it,T);
      }else (ISO_ART[id]||ISO_ART.loot)(it,3.5,3.5,T);
    }
    function bake(id,phase){
      const board=document.createElement('canvas');board.width=W;board.height=H;
      // The chronicle of the guild keeps papers, a crystal ball and boards: their own pictures, standing in the case.
      if(YD_GUILD[id]||YD_MEMORY[id]){const g=board.getContext('2d'),size=Math.round(H*.62),art=ydMiniature(id);if(art){g.imageSmoothingEnabled=false;g.drawImage(art,Math.round(W/2-size/2),Math.round(foot-size*.96),size,size)}return board}
      const room=id==='plan'||id==='secret'||id.startsWith('r_')||id.startsWith('k_');
      const wall=!!WALL_3D[id], monster=!!MONSTERS[id];
      const T=room?42:monster?62:wall?75:TOP_ART[id]&&id!=='cage'?82:
        ({lpotion:138,loot3:130,loot2:122,loot:124,lcursed:122,crate:106,cage:72,gate:63,returngate:65,falsedoor:67,knobless:67,brokenbanner:78,tar:61,creak:65,bell:84,shackles:79,veil:79,howl:79,rune:86})[id]||89;
      const t=.36+phase*.18;
      const R={kind:'room',key:'cabinet:'+id,id:0,x0:3,y0:3,x1:4,y1:4,cx:4,cy:4,lvl:0,
        tiles:[[3,3],[4,3],[3,4],[4,4]],rk:id.startsWith('k_')?id.slice(2):null,rt:id.startsWith('r_')?id.slice(2):null};
      const area=new Uint8Array(64).fill(FLOOR), table=new Float32Array(64).fill(1);
      const restore=[ctx,rc,SP,CP,DPR,OX,OY,WW,WH,cam.s,cam.ox,cam.oy,realNow,fl,mods,WA.tiles,WA.cur,WA.ww,WA.wh];
      ydForge.sync=true;
      try{
        ctx=rc=board.getContext('2d');SP=.5;CP=Math.sqrt(.75);DPR=1;OX=OY=0;WW=WH=8;
        realNow=t;cam.s=T;
        // A cabinet's brass studs do not inherit cards from the last run.
        if(id==='gate')mods=freshMods();
        const center=room?4:3.5;
        cam.ox=vX(center,wall?3:center)*T-W/2;
        cam.oy=vY(center,wall?3:center,0)*T-foot;
        fl={phase:'build',time:0,tiles:area,roomAt:new Uint8Array(64),rooms:[R],
          items:new Map(),objects:new Map(),doors:new Map(),heroes:[],heart:{x:0,y:0}};
        WA.tiles=area;WA.cur=table;WA.ww=WW;WA.wh=WH;
        screenT();
        if(room)miniatureRoom(id,T,R,t);
        else if(monster)ydActor(ctx,id,W/2,foot,T,1,{seed:1,pose:'idle',t,light:.8});
        else hardware(id,T);
        if(id==='loot3'){
          // A relic also casts a light pool (larger than its visible mesh).
          // Feather the pool before it would meet the square tile boundary.
          const fade=ctx.createRadialGradient(W/2,H/2,54,W/2,H/2,65);
          fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
          ctx.globalCompositeOperation='destination-in';
          ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
        }
      }finally{
        ydForge.sync=false;
        [ctx,rc,SP,CP,DPR,OX,OY,WW,WH,cam.s,cam.ox,cam.oy,realNow,fl,mods,WA.tiles,WA.cur,WA.ww,WA.wh]=restore;
      }
      return board;
    }
    return function ydOfficeModel(c,id,x,y,width,t=0){
      if(!id||!(width>0))return false;
      if(id!=='secret'&&id!=='plan'&&!ITEMS[id]&&!YD_MEMORY[id]&&!plans[id.slice(2)])return false;
      const active=!reduceMotion&&(/^(k_goblin|k_bats|k_haunt|k_forge|k_abyssgate|r_fog|r_gears|r_swamp|r_draft|r_heat|fire|bolt|eyes|altar|acid)$/.test(id)||!!MONSTERS[id]);
      const phase=active?Math.floor(Math.abs(t)*5)%6:0;
      const tag=id+':'+phase;
      let model=faces.get(tag);
      if(!model){
        model=bake(id,phase);
        // Keep the set bounded even if every exhibit has animated variants.
        if(faces.size>=160)faces.delete(faces.keys().next().value);
        faces.set(tag,model);
      }
      c.save();c.imageSmoothingEnabled=false;
      c.drawImage(model,x-width/2,y-foot*width/W,width,H*width/W);
      c.restore();return true;
    };
  })();

  // Cast a miniature from a single native frame of the dungeon model. The
  // silhouette supplies the mould, the folds, armour and scales supply relief.
  // Cache only the small castings. Plinths are projected at the room's density.
  const ydStudyFigurine = (() => {
    const casts = new Map();
    const bronze = ['#27171e','#48252a','#67332a','#915030','#b67340','#de9e56','#fbc96f','#ffe5a0','#fff5d5'];
    function cast(id) {
      const w=144,h=116,model=document.createElement('canvas');
      model.width=w;model.height=h;
      const g=model.getContext('2d',{willReadFrequently:true});
      ydActor(g,id,w/2,h-6,ydDolls().sole,1,{seed:1,pose:'idle',frameIndex:2,light:.72});
      const data=g.getImageData(0,0,w,h).data,relief=new Uint16Array(w*h);
      let left=w,right=0,top=h,bottom=0;
      for(let i=0;i<relief.length;i++){
        const j=i*4;
        if(data[j+3]<120)continue;
        relief[i]=1+Math.floor((data[j]*3+data[j+1]*6+data[j+2])/10);
        const x=i%w,y=Math.floor(i/w);
        left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
      }
      if(right<left)return null;
      const stamp=document.createElement('canvas');
      stamp.width=right-left+3;stamp.height=bottom-top+3;
      const c=stamp.getContext('2d');
      // A dark cast edge on the reverse and a bright bevel on the lit edge.
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        const i=y*w+x,value=relief[i];
        if(!value)continue;
        const u=x-left,v=y-top;
        c.fillStyle=bronze[0];c.fillRect(u+1,v+1,2,2);
        const high=relief[i-w],west=relief[i-1],east=relief[i+1],low=relief[i+w];
        const rise=(east+low-west-high)/140;
        const face=value/40+1.6+rise+(v/stamp.height<.37?.55:0);
        const edge=!high?6:!west?4:(!east||!low)?1:0;
        const shade=edge||Math.min(8,Math.max(0,Math.floor(face)));
        c.fillStyle=bronze[shade];c.fillRect(u,v,1,1);
      }
      return stamp;
    }
    return function ydStudyFigurine(c,id,x,y,w) {
      if(!casts.has(id))casts.set(id,cast(id));
      const statue=casts.get(id);
      if(!statue)return;
      const {cylinder,line}=ydOfficeMesh(c,x,y);
      const stone=['#524254','#342432','#201a28'],gold=['#ffe2a0','#bb793e','#784035'];
      cylinder(0,0,0,w*.40,2,stone);
      cylinder(0,0,2,w*.39,1,gold);
      cylinder(0,0,3,w*.35,4,stone);
      cylinder(0,0,7,w*.37,1,gold);
      cylinder(0,0,8,w*.33,1,['#724532','#412634','#281a27']);
      const flying=id==='bats'||id==='ghost'||id==='shade';
      if(flying) {
        line([-1,-1,8],[-1,-1,21],'#542e28',2);
        line([0,-1,8],[0,-1,21],gold[0]);
      }
      const k=Math.min(w*1.41/statue.width,w*1.11/statue.height);
      c.save();c.translate(x,y-(flying?14:8));c.imageSmoothingEnabled=false;
      if(x>320)c.scale(-1,1);
      c.drawImage(statue,-statue.width*k/2,-statue.height*k,statue.width*k,statue.height*k);
      c.restore();
    };
  })();
