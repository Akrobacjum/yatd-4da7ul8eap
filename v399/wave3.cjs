'use strict'
// RC3: presentation only. Leave the fixed step, random stream and hit tests alone.
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 // The camera must track the same sub-frame point the artist paints. In
 // particular its headroom clamp and the split angle both use these points.
 put('const pts = alive().map(heroPos);','const pts = alive().map(displayPos399);')
 // On a breach the door and the spawn can be several screens apart. Before
 // the first hero exists, follow their actual entry. During the initial tilt
 // let the headroom correction converge instead of teleporting the camera.
 put('if (!pts.length) { pts.push({ x: fl.ent.x + 0.5, y: fl.ent.y + 0.5 }); }',
     'if (!pts.length) { const door=spawnPt(); pts.push({ x: door.x + 0.5, y: door.y + 0.5 }); }')
 put('if (footEdge < topEdge) cam.oy = clamp(cam.oy,footEdge,topEdge);',
 `if (footEdge < topEdge) {
       const edge=clamp(cam.oy,footEdge,topEdge);
       if(!reduceMotion&&entryVoice399?.floor===fl&&VIEW.t<1)
          cam.oy+=(edge-cam.oy)*(1-Math.exp(-rdt*8/Math.max(.15,1-VIEW.t)));
       else cam.oy=edge;
    }`)
 put('const [x,y] = W2S(fl.ent.x + .5, fl.ent.y + .5, .5);',
     'const door=spawnPt(),[x,y]=W2S(door.x+.5,door.y+.5,.5);')
 // A late HUD reflow changes the safe rectangle, not the physical display.
 // Keep the map under the same screen pixels, then let autoCam ease towards
 // its new centre. Retain the original behaviour for pinch, tray and resize.
 before("     }else if(had&&oldW===FW&&oldH===FH&&fl&&(viewSettling()||TRAY.t<1||VIEW.p!==wantPitch())){",
 `     }else if(had&&oldW===FW&&oldH===FH&&fl?.phase==='raid'&&!paused&&!modalOpen&&
       VIEW.t===1&&VIEW.p===PITCH_RAID&&TRAY.t===1&&!trayIsOpen()){
       const x=OX-prevX83,y=OY-prevY83;
       cam.ox+=x;cam.oy+=y;
       if((x||y)&&SPLIT.k>0)for(const lens of SPLIT.cams)if(lens){lens.ax-=x;lens.ay-=y}
`)
 put('const P = crew.map(h => { const p = heroPos(h); return { x: vX(p.x, p.y),','const P = crew.map(h => { const p = displayPos399(h); return { x: vX(p.x, p.y),')
 // Capture moving perches and followers only once, before the final step of
 // a frame. Large moves, falls, new spawns and reduced motion stay immediate.
 before('  function recordWalk399(floor){',`  const beforeGlide399=new WeakMap();
  function recordGlide399(floor){
    function keep(a){
       if(!Number.isFinite(a.gx)||!Number.isFinite(a.gy)||a.down)return;
       let b=beforeGlide399.get(a);
       if(!b)beforeGlide399.set(a,b={});
       b.x=a.gx;b.y=a.gy;b.t=floor.time
    }
    for(const a of floor.items.values())if(MONSTERS[a.type])keep(a);
    if(floor.pets)for(const a of floor.pets)keep(a)
  }
`)
 put('recordWalk399(floor);step(1/60);n++;','recordWalk399(floor);if(credit<1&&!reduceMotion)recordGlide399(floor);step(1/60);n++;')
 put('  for(const a of fl.items.values())if(MONSTERS[a.type]&&!a.down&&!a.disabled&&!a.tempHidden&&!hiddenAmbush(a))\n    add(a,a.gx??a.x+.5,a.gy??a.y+.5,--mobID);\n  for(const a of fl.pets||[])if(!a.down&&Number.isFinite(a.gx))add(a,a.gx,a.gy,--mobID);',
 `  function glider399(a){
     const x=a.gx??a.x+.5,y=a.gy??a.y+.5,b=beforeGlide399.get(a);
     if(raid&&b&&!reduceMotion&&!paused&&!modalOpen&&fl.time>b.t&&fl.time-b.t<.017){
        const dx=x-b.x,dy=y-b.y;
        if((dx||dy)&&dx*dx+dy*dy<=.04){
           const f=fl.stepCredit399||0;
           return add(a,b.x+dx*f,b.y+dy*f,--mobID)
        }
     }
     add(a,x,y,--mobID)
  }
  for(const a of fl.items.values())if(MONSTERS[a.type]&&!a.down&&!a.disabled&&!a.tempHidden&&!hiddenAmbush(a))
    glider399(a);
  for(const a of fl.pets||[])if(!a.down&&Number.isFinite(a.gx))glider399(a);`)
 // Positioning the banner should not force layout on every refresh. Its CSS
 // animation changes opacity, never size. Resize and font loading invalidate
 // the measurements. The flying particles still target animated text live.
 before('let labels395;\nfunction draw(){',`let anchorMap399=new WeakMap(),anchorFrame399='';
 const resetAnchors399=()=>{anchorMap399=new WeakMap()};
 document.fonts?.addEventListener('loadingdone',resetAnchors399);
 window.addEventListener('resize',resetAnchors399);
 function anchor399(n,mark=''){
   const cached=anchorMap399.get(n);
   if(cached?.mark===mark)return cached.box;
   const box=n.getBoundingClientRect();
   anchorMap399.set(n,{mark,box});
   return box
 }
`)
 put('let labels395;\nfunction draw(){\n notice();',`let labels395;
function draw(){
 const boundsKey=[FW,FH,cw,ch,OX,OY,UIZ,fl?.phase,paused,document.documentElement.lang,
   document.documentElement.className,$('#eq-r')?.hidden].join('|');
 if(boundsKey!==anchorFrame399){anchorFrame399=boundsKey;resetAnchors399()}
 notice();`)
 put(' const bounds399=new Map();\n const measure399=n=>{\n   let b=bounds399.get(n);\n   if(!b){b=n.getBoundingClientRect();bounds399.set(n,b)}\n   return b\n };',
 ` const now399=performance.now();
 const measure399=n=>{
   if(n.id==='banner')return anchor399(n,n.textContent+n.style.top+'/'+n.style.left);
   if(n.id==='h-score'&&realNow-(scoreHit.t??-1)<.32||n.tagName==='B'&&now399-hudCache.pops?.[n.parentElement.id]<300)
     return n.getBoundingClientRect();
   return anchor399(n,n.textContent)
 };`)
 put('orbs.some(moving)?cv.getBoundingClientRect():null;', 'orbs.some(moving)?anchor399(cv):null;')
 put(" const host=$('#stage').getBoundingClientRect();\n const {width:w,height:h}=n.getBoundingClientRect();",
 ` const host=anchor399($('#stage'));
 const {width:w,height:h}=anchor399(n,n.textContent+n.style.top+'/'+n.style.left);`)
 after('    const rect = measured10 || stage.getBoundingClientRect();','\n    liveHud39.invalidate399();')
 after('return Object.freeze({art,eventArt,balanceArt,','invalidate399:resetAnchors399,')
 // A refresh between fixed steps still needs the wall cut and ambient
 // clock, but the same raid has exactly the same props and trap events.
 // Never reuse during a wall sweep, a preview, editing or a skill check.
 before(' let present39=null;\n function preflight39(){',` const fieldSample399=new WeakMap();
 function frameProps399(){
    const active=fl.phase==='raid'&&fl.ending==null&&!fl.check&&!paused&&!modalOpen&&
       !previewOwner&&!WA.moving.size&&VIEW.t===1&&TRAY.t===1;
    if(!active){fieldSample399.delete(fl);return layer.capture(state())}
    const prev=fieldSample399.get(fl);
    if(prev&&FRAME.steps===0&&fl.time===prev.t&&prev.input===FP.input&&prev.layer===layer&&
       prev.tiles===fl.tiles&&prev.rooms===fl.rooms&&prev.layout===ydArchitecture&&prev.gem===fl.gem&&
       prev.wall===WA.cur&&prev.sig===WA.sig&&prev.items===fl.items&&prev.n===fl.items.size&&
       prev.objects===fl.objects&&prev.m===fl.objects.size&&prev.motion===reduceMotion){
       return {...prev.scene,tick:reduceMotion?0:realNow}
    }
    const scene=layer.capture(state());
    fieldSample399.set(fl,{scene,t:fl.time,input:FP.input,layer,tiles:fl.tiles,rooms:fl.rooms,
       layout:ydArchitecture,gem:fl.gem,wall:WA.cur,sig:WA.sig,items:fl.items,n:fl.items.size,
       objects:fl.objects,m:fl.objects.size,motion:reduceMotion});
    return scene
 }
`)
 put('    const scene=layer.capture(state());\n    if(!layer.available39(scene))', '    const scene=frameProps399();\n    if(!layer.available39(scene))')
 // Rasterize each caption once at native HUD density. The pointer and fade
 // remain live. Aligning the text surface to output pixels prevents shimmer.
 before(' function speech(entries){placed=entries}',` const bubbles399=new WeakMap();
 function bubble399(v){
    const e=v.entry,{w,h}=e.slot,sx=dx*UIZ,sy=dy*UIZ;
    const old=bubbles399.get(e),alarm=e.line.prio>=4;
    if(old&&old.sx===sx&&old.sy===sy&&old.lines===e.lines&&old.w===w&&old.h===h&&
       old.name===v.name&&old.color===v.color&&old.alarm===alarm)return old.image;
    const image=document.createElement('canvas');
    const pad=image.pad399=ceil(2*max(sx,sy))+1;
    image.width=ceil(w*sx)+2*pad;image.height=ceil(h*sy)+2*pad;
    const p=image.getContext('2d');
    p.setTransform(sx,0,0,sy,pad,pad);
    p.textAlign='left';p.textBaseline='middle';
    ydSpeechFrame38(p,{x:0,y:0,w,h},alarm);
    p.fillStyle=v.color;p.fillRect(9,8,5,5);
    p.font='700 13px "Alegreya Sans",system-ui,sans-serif';
    p.fillText(v.name,18,12,max(1,w-24));
    p.fillStyle=ydSpeechInk38;p.font=ydSpeechFont38;
    e.lines.forEach((s,i)=>p.fillText(s,9,29+i*18,max(1,w-18)));
    bubbles399.set(e,{sx,sy,lines:e.lines,w,h,name:v.name,color:v.color,alarm,image});
    return image
 }
`)
 span(`   for(const v of placed){
      const e=v.entry,{x,y,w,h}=e.slot;
      g.globalAlpha=v.alpha;g.textAlign='left';`, '      track((x-3)*UIZ,(y-3)*UIZ,(w+6)*UIZ,(h+6)*UIZ)',`   g.resetTransform();
   for(const v of placed){
      const {x,y,w,h}=v.entry.slot;
      g.globalAlpha=v.alpha;
      const image=bubble399(v);
      g.drawImage(image,Math.round((OX+x*UIZ)*dx)-image.pad399,Math.round((OY+y*UIZ)*dy)-image.pad399);
`)
})
