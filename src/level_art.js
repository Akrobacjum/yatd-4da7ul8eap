  // Furnishings and treasure have no individual upgrade. They follow the
  // masonry around them, even after relocation, expansion, undo and resume.
  function ydDecorLevel(x,y,type){
    if(!fl||x==null||y==null)return 0;
    const floor=roomOf(x,y);
    if(type&&ITEMS[type]&&['wall','door'].includes(ITEMS[type].slot))
      return Math.max(0,...servedRooms(type,x,y).map(id=>fl.rooms[id]?.lvl||0));
    return fl.rooms[floor]?.lvl||0;
  }
  function ydDecorTier(x,y,type){return 1+Math.min(2,ydDecorLevel(x,y,type))}
  // Small folded, hammered and gilt details use the same material ramp.
  const ydIronTrim=['#aba6a0','#6c727f','#3d4051'],ydGiltTrim=['#e1bd81','#a16d44','#634034'];
  function ydFinial(x,y,z,r,h,gold){
    const c=gold?ydGiltTrim:ydIronTrim;
    isoBox(x,y,r*1.6,r*1.6,.04,...c,z);
    const a=W2S(x-r,y+r,z+.03),b=W2S(x+r,y+r,z+.03),d=W2S(x+r,y-r,z+.03),e=W2S(x,y,z+h);
    poly([a,b,e],c[1]);poly([b,d,e],c[2]);poly([a,e,W2S(x-.48*r,y+r,z+.03)],c[0]);
  }
  function ydFurnitureRank(o,x,y,T){
    const level=ydDecorLevel(o.x,o.y);
    if(!level)return;
    const gold=level>1,metal=gold?ydGiltTrim:ydIronTrim;
    const block=(dx,dy,z,w,d,h,c=metal)=>isoBox(x+dx,y+dy,w,d,h,...c,z);
    const ruby=['#fb8576','#a83246','#562237'];
    if(o.kind==='barrel'){
      // Iron brewer's keg, then a brass reliquary with a tap and handles.
      for(const z of [.085,.51]){
        const band=W2S(x,y,z);
        ctx.save();ctx.translate(...band);
        ctx.lineWidth=T*.052;ctx.strokeStyle=metal[2];ctx.beginPath();ctx.ellipse(0,0,.276*T,.276*T*SP,0,0,Math.PI);ctx.stroke();
        ctx.lineWidth=T*.022;ctx.strokeStyle=metal[0];ctx.beginPath();ctx.ellipse(0,-.021*T,.276*T,.276*T*SP,0,0,Math.PI);ctx.stroke();ctx.restore();
        for(let i=0;i<5;i++){
          const a=-.4+i*.58;
          pBall(x+Math.cos(a)*.292,y+Math.sin(a)*.292,z+.008,.022,metal[0],'#15132380');
        }
      }
      if(gold){
        for(const s of [-1,1])block(s*.238,-s*.05,.59,.071,.15,.13);
        block(.075,.266,.24,.084,.144,.084);block(.075,.32,.195,.054,.054,.13);
        pCyl(x+.075,y+.32,.066,.028,metal[1],metal[0],.326);
        pCyl(x,y,.115,.04,metal[1],metal[0],.627);
      }
    }else if(o.kind==='crate'){
      for(const s of [-1,1]){
        block(s*.232,0,.603,.078,.714,.036);
        block(s*.232,.351,0,.078,.026,.625);
        block(.351,s*.232,0,.026,.078,.625);
        block(0,s*.232,.605,.72,.078,.031);
      }
      block(0,.363,.352,.13,.06,.18);
      if(gold){
        block(0,.39,.39,.071,.03,.095,ruby);
        for(const i of [-1,1])for(const j of [-1,1])block(.313*i,.313*j,.536,.106,.106,.126);
        block(.367,0,.262,.064,.148,.073);
      }
    }else if(o.kind==='statue'){
      block(0,.307,.106,.603,.026,.057);block(.307,0,.106,.026,.603,.057);
      for(const s of [-1,1]){
        block(s*.218,0,.94,.181,.272,.062);
        if(gold)ydFinial(x+s*.233,y,1,.072,.228,true);
      }
      if(gold){
        block(0,0,1.187,.303,.27,.055);
        for(const i of [-1,0,1])ydFinial(x+i*.115,y+.103,1.236,.05,i===0?.194:.146,true);
        block(0,.122,.81,.076,.057,.12,ruby);
      }
    }else{
      block(0,0,1,.89,.49,.075);
      for(const s of [-1,1]){
        block(.395*s,.226,.06,.06,.08,.966);
        block(.395*s,.226,.9,.113,.11,.102);
        if(gold)ydFinial(x+.395*s,y+.18,1.07,.065,.247,true);
      }
      if(gold){
        block(0,0,1.075,.64,.405,.056);
        block(0,0,1.13,.418,.32,.06);
        block(0,.164,1.089,.091,.057,.109,ruby);
      }
    }
    if(level>2){
      const enamel=['#a0c6c6','#416367','#243445'],dark=['#64596a','#403444','#251f29'];
      const size=level>=5?.071:.045;
      if(o.kind==='barrel'){
        for(const s of [-1,1]){
          block(.194,s*.2,.04,.062,.047,.527,dark);
          if(level>=4)ydFinial(x+.16*s,y-.11,.63,.079,.217,level<6);
        }
        if(level>=5)pCyl(x,y,.139,.108,enamel[2],enamel[0],.661);
      }else if(o.kind==='statue'){
        const z=level>=5?.87:.65;
        for(const s of [-1,1]){
          const a=W2S(x+.18*s,y-.18*s,z),b=W2S(x+.395*s,y-.395*s,z+.39);
          const c=W2S(x+.35*s,y-.35*s,z-.19);
          poly([a,b,c],dark[1]);poly([a,b,W2S(x+.31*s,y-.31*s,z+.05)],metal[1]);
          if(level>=4)ydFinial(x+.343*s,y-.343*s,.264,size,.62,true);
        }
        if(level>=6)block(0,.223,.43,.117,.04,.38,enamel);
      }else if(o.kind==='crate'){
        for(const s of [-1,1]){
          block(.369,.222*s,.05,.031,.072,.46,dark);
          block(.225*s,.37,.05,.066,.032,.46,dark);
          if(level>=4)ydFinial(x+.31*s,y-.31*s,.645,.069,.202,true);
        }
        if(level>=5)block(0,.39,.118,.218,.048,.193,enamel);
      }else{
        block(0,.254,.79,.291,.04,.144,level>=5?enamel:dark);
        if(level>=4)for(const s of [-1,1])block(.333*s,.245,.31,.078,.062,.55,dark);
        if(level>=5)block(0,0,1.187,.334,.27,.112,enamel);
      }
      // An engraved frieze with a changing profile above the basic fittings.
      const z=({crate:.64,barrel:.66,shelf:1.19,statue:.26})[o.kind]||.6;
      const n=2+level%5,phase=level*2.399963;
      for(let j=0;j<n;j++){
        const a=phase+j*Math.PI*2/n,r=o.kind==='statue'?.264:.163;
        ydFinial(x+r*Math.cos(a),y+r*Math.sin(a),z,.035,.086+.034*Math.cos(a+level),j%2);
      }
    }
  }
  // Standing loot keeps its original silhouette. Rank adds fittings to the
  // object itself, as distinct from the family's ground inlay.
  function ydTreasureRank(it,x,y,T){
    if(it.dropped||it.type==='bait')return;
    const n=ydDecorLevel(it.x,it.y,it.type), family=famLv(it.type);
    if(!n&&!family)return;
    const high=n>=2,metal=high?ydGiltTrim:ydIronTrim;
    const kind=LOOT_KIND[it.type],h=kind==='relic'?.38:.216;
    for(const s of [-1,1]){
      if(kind==='gold'){
        const count=1+Math.min(3,n)+Math.floor(family/2);
        for(let i=0;i<count;i++)pCyl(x+.184*s,y-.17,.078,.043,'#996238','#efca73',i*.047);
        if(high)ydFinial(x+.23*s,y+.041,0,.082,.172,s===1);
      }else if(kind==='gear'||kind==='cursed'){
        isoBox(x+s*.175,y,.06,.432,.042,...metal,.321);
        isoBox(x+s*.175,y+.204,.06,.033,.316,...metal,.023);
        if(high)ydFinial(x+.219*s,y-.118,.33,.06,.176,true);
      }else{
        const r=kind==='relic'?.165:.128;
        const p=W2S(x+s*r,y,h);
        ctx.save();ctx.translate(...p);ctx.strokeStyle=metal[1];ctx.lineWidth=T*.032;
        ctx.beginPath();ctx.ellipse(0,0,T*.061,T*.089,s*.46,0,Math.PI*2);ctx.stroke();ctx.restore();
        if(high)ydFinial(x+s*r,y-.01,h+.042,.04,.142,true);
      }
    }
    if(kind==='cursed'&&n>0)pBall(x,y+.164,.153,.045,'#c69edc','#3d293d');
    if(n>=3){
      const z=kind==='gold'?.048:h*.43;
      for(const s of [-1,1]){
        const a=x+s*.28,b=y-s*.14;
        pCyl(a,b,.055,.128+z,metal[2],metal[0],0);
        if(n>=4)ydFinial(a,b,z+.114,.065,.132+.036*(n%4),n%3!==0);
        if(n>=5)pBall(a,b,z+.235+.035*(n%4),.042,n===5?'#bc5166':'#91c7c9','#453550');
      }
    }
    if(family>0){
      const offset=kind==='gold'?.23:kind==='potion'?.134:kind==='relic'?.18:.245;
      for(let i=0;i<family;i++){
        const a=.785+(i-(family-1)*.5)*.51;
        pBall(x+offset*Math.cos(a),y+offset*Math.sin(a),h*.6,.034,
          ['#cf9b66','#8cb4c9','#ad93d4','#cc6e76','#efcc7b'][family-1],'#221829aa');
      }
    }
  }
  // Painted in tile coordinates, below the object so seals never cover units.
  function ydRankInlay(it,T){
    const f=famLv(it.type),base=BUILDINGS[it.type]||LOOT_KIND[it.type];
    if(it.broken||it.dropped||(!base&&!f))return;
    const n=base?ydDecorLevel(it.x,it.y,it.type):0;
    if(n<3&&!f)return;
    const drift=(DRIFT[it.type]||it.walking)&&it.gx!==undefined;
    let x=drift?it.gx:it.x+.5,y=drift?it.gy:it.y+.5;
    if(WALL_ITEM[it.type]){
      const d=wallDirs(it.x,it.y)[0];if(!d)return;
      x+=d[0]*.78;y+=d[1]*.78;
    }
    ctx.save();ctx.translate(x*T,y*T);ctx.scale(T,T);
    if(n>=3){
      ctx.save();ctx.rotate(n*2.399963);
      const points=4+n%6;
      for(let i=0;i<points;i++){
        ctx.rotate(Math.PI*2/points);
        poly([[-.097,.326],[0,.49],[.097,.326]],'#14121c');
        poly([[-.077,.344],[0,.459],[.072,.344]],i%2?'#885744':'#c3a36b');
        poly([[-.029,.348],[0,.415],[.029,.348]],'#393344');
      }
      ctx.restore();
    }
    if(f){
      ctx.rotate(-Math.PI/4);ctx.lineWidth=.025;
      ctx.strokeStyle='#120e18';ctx.beginPath();ctx.arc(0,0,.44,.835,2.305);ctx.stroke();
      for(let i=0;i<f;i++){
        ctx.save();ctx.rotate((i-(f-1)*.5)*.29);
        poly([[0,.33],[-.074,.44],[0,.518],[.074,.44]],'#120e18');
        poly([[0,.365],[-.048,.44],[0,.494],[.048,.44]],FAMILIES[FAMILY_OF[it.type]].color);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // Plates in item sheets and branch choices. These never move the live camera.
  function ydLevelPreview(it,level=it.lvl||1,branch=it.branch||'A'){
    let picture;
    if(MONSTERS[it.type]){
      picture=el('canvas');picture.width=picture.height=128;
      ydActor(picture.getContext('2d'),it.type,63,113,91,1,{
        pose:'idle',seed:Math.floor(it.x*13+it.y*7),level,branch,t:.25,light:.86
      });
    }else{
      const tier=ACTIVE[it.type]?level:ydDecorTier(it.x,it.y,it.type);
      const src=ydTrapPreview(it.type,tier,branch);if(!src)return null;
      picture=el('img');picture.alt='';picture.src=src;
    }
    picture.className='yd-level-art';
    picture.setAttribute('aria-hidden','true');
    return picture;
  }
