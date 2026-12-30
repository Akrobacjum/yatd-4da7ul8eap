'use strict'
module.exports=src=>require('./patch.cjs')(src,({put,before,after,span})=>{
  // A driver stall on the first raid render can exceed the entire pitch
  // animation. Keep the drawer and lens on the same display step. Unchanged
  // at 9 Hz and up. Do not accumulate a hidden tab's time or touch raid dt.
  put('Math.min(VIEW.dur,Math.max(0,elapsed394)):Math.min(.038,rdt);',
      'Math.min(VIEW.dur*.25,Math.max(0,elapsed394)):Math.min(.038,rdt);')

  // The unmasked presentation pass replaces the entire framebuffer. Avoid a
  // duplicate full-screen backdrop when startGrid4 already painted the plane.
  // The split view needs one shared depth/stencil clear before either side.
  put("beginScene399({target:canvas,width:cv.width,height:cv.height,role:'dungeon'});",
      "beginScene399({target:canvas,width:cv.width,height:cv.height,role:'dungeon'},!V);")
  put('if(!startGrid4(dungeonPixel4(v.s),FW,FH))clip(v);',
      'if(!startGrid4(dungeonPixel4(v.s),FW,FH)){if(!V)backdropPass8();clip(v)}')
  put('beginScene399(scene,front8);','beginScene399(scene,true);')
  put('startGrid4(first4.dot4,first4.w,first4.h);stamp399++;',
      'if(!startGrid4(first4.dot4,first4.w,first4.h)&&!front8)backdropPass8();stamp399++;')

  // A tab may have replaced the shared GPU surface. Re-present the retained
  // frame even when its camera is still. Changing a room, the camera, viewport
  // or context still invalidates the appropriate geometry and picking caches.
  put('source.invalidate399=()=>{if(frame392)frame392.k=null};',
      'source.invalidate399=()=>{if(!frame392)return;if(gpu394)frame392.resume12=true;else frame392.k=null};')
  put('const moved6=target.px6!==px6||target.py6!==py6;',
      'const moved6=target.resume12||target.px6!==px6||target.py6!==py6;target.resume12=false;')
  // Only the Ultra flag reaches the office shader. A high/medium/low
  // transition cannot change the background, its bounds or the hit map.
  put('const changed399=target.detail399!==officeLevel399;',
      'const changed399=(target.detail399===0)!==(officeLevel399===0);')

  // Halving a failed upgrade's retry delay on the eighth good second
  // cancelled the backoff before the next trial. A successful promotion
  // already removes its penalty after six good samples. Retain the full
  // delay (6/12/24/48s) while this specific level continues to be too slow.
  put('if(settled%8===0&&delay>3){delay=Math.max(3,delay>>1);retry399.set(retryKey399(mode,level),delay)}','')

  // The old brush regenerated a wall/noise texture for the entire dungeon
  // on every seat edit. The static layer is valid only for the existing donor
  // contract (unchanged tiles, ownership, assets and lighting). In a build
  // retain one bounded copy. Composite the current seats over each affected
  // patch from scratch: removing one seat cannot erase a neighbour's shadow.
  before(' function releaseMap(exit=false){',' let shadowPage12=null;\n')
  after(' function releaseMap(exit=false){','\n   shadowPage12=null;')
  after(' function level(room){',"\n   if(fl.phase!=='build')shadowPage12=null;")
  span('   const W=WW*8,H=WH*8,data=new Uint8Array(W*H*4);',' const api={mesh,level,has:',String.raw`   const W=WW*8,H=WH*8;
   const retain12=fl.phase==='build'&&W*H<=1024*1024;
   const prev=keep399&&retain12&&shadowPage12;
   const seats=new Map();
   for(const {x,y} of room.seats)seats.set(x+','+y,{x:(x+.54)*8,y:(y+.56)*8});
   let left=0,top=0,right=W,bottom=H,width=W,data;
   function shadow(x,y,r,alpha){
      for(let j=Math.max(top,Math.floor(y-r));j<=y+r&&j<bottom;j++){
         const dy=(j+.5-y)/r;
         for(let i=Math.max(left,Math.floor(x-r));i<=x+r&&i<right;i++){
            const dx=(i+.5-x)/r,a=Math.max(0,1-dx*dx-dy*dy);
            const k=((j-top)*width+i-left)*4;
            if(alpha*a>data[k])data[k]=alpha*a
         }
      }
   }
   function paint(){
      for(const {x,y} of seats.values())shadow(x,y,5.25,218);
      gl.texSubImage2D(gl.TEXTURE_2D,0,left,top,width,bottom-top,gl.RGBA,gl.UNSIGNED_BYTE,data);
      stats.textureBytes+=data.byteLength
   }
   if(prev&&prev.W===W&&prev.H===H){
      const dirty=[];
      for(const [id,p] of seats)if(!prev.seats.has(id))dirty.push(p);
      for(const [id,p] of prev.seats)if(!seats.has(id))dirty.push(p);
      if(dirty.length<=6){
         bind(4,occlusion);
         for(const {x,y} of dirty){
            left=Math.max(0,Math.floor(x-5.25));top=Math.max(0,Math.floor(y-5.25));
            right=Math.min(W,Math.floor(x+5.25)+1);bottom=Math.min(H,Math.floor(y+5.25)+1);
            if(left>=right||top>=bottom)continue;
            width=right-left;
            data=new Uint8Array(width*(bottom-top)*4);
            for(let j=top;j<bottom;j++)
               data.set(prev.base.subarray((j*W+left)*4,(j*W+right)*4),(j-top)*width*4);
            paint()
         }
         prev.seats=seats;
         return
      }
   }
   data=new Uint8Array(W*H*4);
   let seed=1209;
   for(let i=1;i<data.length;i+=4){seed=(Math.imul(1664525,seed)+1013904223)|0;data[i]=seed>>>24}
   for(let i=0;i<room.tiles.length;i++)if(room.tiles[i]===1)shadow((i%WW+.5)*8,((i/WW|0)+.5)*8,6.6,155);
   shadowPage12=retain12?{W,H,base:data.slice(),seats}:null;
   if(keep399)bind(4,occlusion);else occlusion=texture(4,false,W,H);
   paint()
 }
`)

})
