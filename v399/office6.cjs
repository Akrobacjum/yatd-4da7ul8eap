'use strict'
// At the overview scale the entire office fits in a single native-resolution
// window. Keep a centred copy of the static opaque geometry, including depth.
// A pan then costs one integer fetch per covered pixel. Door leaves and glass
// still use the live depth-tested 3D passes. No canvas reads or GPU fences.
function retained6(){
 let rooms6=null,shift6=null,skip6=false
 function freeRooms6(){
    if(!rooms6)return
    gl.deleteFramebuffer(rooms6.f)
    gl.deleteTexture(rooms6.ink)
    gl.deleteTexture(rooms6.depth)
    rooms6=null
    stats.retainedBytes6=0
 }
 function prepareRooms6(W,H){
    if(rooms6&&(rooms6.W!==W||rooms6.H!==H))freeRooms6()
    if(rooms6)return rooms6
    if(skip6||gl.isContextLost())return null
    try{
       shift6??=program(`
         void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}
       `,`
         precision highp float;precision highp int;
         uniform highp sampler2D ink6,z6;
         uniform ivec2 delta6;
         out vec4 paint;
         void main(){
            ivec2 at=ivec2(gl_FragCoord.xy)-delta6;
            if(any(lessThan(at,ivec2(0)))||any(greaterThanEqual(at,textureSize(ink6,0))))discard;
            paint=texelFetch(ink6,at,0);
            if(paint.a==0.)discard;
            gl_FragDepth=texelFetch(z6,at,0).r;
         }`)
       const c=rooms6={W,H,f:gl.createFramebuffer(),ink:texture(6,false,W,H),depth:gl.createTexture()}
       bind(6,c.depth)
       gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,W,H)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
       bind(6,null)
       gl.bindFramebuffer(gl.FRAMEBUFFER,c.f)
       gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c.ink,0)
       gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,c.depth,0)
       if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Office surface unavailable')
       stats.retainedBytes6=8*W*H
       return c
    }catch{
       skip6=true;freeRooms6()
       return null
    }finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 }
 const blank6=new Float32Array(4)
 function slideRooms6(c,v,shader,draw){
    const u=shader.u
    if(c.visible!==v.visible){
       gl.bindFramebuffer(gl.FRAMEBUFFER,c.f)
       gl.clearBufferfv(gl.COLOR,0,blank6)
       gl.clear(gl.DEPTH_BUFFER_BIT)
       lens399(u,v.k*24*Math.SQRT2,.5,Math.sqrt(.75),0,v.anchor6.ox,v.anchor6.oy,v.w,v.h)
       gl.uniform1i(u.pass,0)
       for(const {entry:e} of v.visible)draw(e.chunk,e.x,e.y,0)
       gl.bindFramebuffer(gl.FRAMEBUFFER,null)
       c.visible=v.visible
       stats.bakes6=(stats.bakes6||0)+1
    }
    gl.useProgram(shift6.p);gl.bindVertexArray(null)
    gl.uniform2i(shift6.u.delta6,v.anchor6.px6,-v.anchor6.py6)
    gl.uniform1i(shift6.u.ink6,6);gl.uniform1i(shift6.u.z6,7)
    bind(6,c.ink);bind(7,c.depth)
    gl.drawArrays(gl.TRIANGLES,0,3)
    bind(6,null);bind(7,null)
    gl.useProgram(shader.p)
    stats.calls++;stats.slides6=(stats.slides6||0)+1
 }
}

module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 before(' function releaseEstate399(){',retained6.toString().slice('function retained6(){'.length,-1))
 after(' function releaseEstate399(){','\n    freeRooms6();')
 put('views:[{w,h,k,ox,oy,dot4,visible:frame.visible,doors}]','views:[{w,h,k,ox,oy,dot4,visible:frame.visible,doors,anchor6:frame.fit6?frame:null}]')
 put(`       lens399(u,v.k*24*Math.SQRT2,.5,Math.sqrt(.75),0,v.ox,v.oy,v.w,v.h);
       gl.uniform1i(u.pass,0);
       for(const {entry:e} of v.visible)draw(e.chunk,e.x,e.y,0);`,`       const c6=v.anchor6&&prepareRooms6(scene.width,scene.height);
       if(c6)slideRooms6(c6,v,program,draw);
       else freeRooms6();
       lens399(u,v.k*24*Math.SQRT2,.5,Math.sqrt(.75),0,v.ox,v.oy,v.w,v.h);
       if(!c6){
          gl.uniform1i(u.pass,0);
          for(const {entry:e} of v.visible)draw(e.chunk,e.x,e.y,0)
       }`)
 // Centre CPU depth, portal dirty rectangles, picking and actor silhouettes
 // on the same origin. A subpixel fit or magnified pixel-art pass uses the
 // normal projection. Shifts are integral pixels even at fractional DPR.
 put('const ax=(ox+cx*k)*rx,ay=(oy+cy*k)*ry','const ax=(target.ox+cx*k)*rx,ay=(target.oy+cy*k)*ry')
 put('    const full=changed399||target.ox!==ox||target.oy!==oy||target.k!==k||target.rx!==W/w||target.ry!==H/h;',`
    let fit6=!!gpu394&&desktop399&&!flight39&&nodes.length>=8&&ratio===1&&officePixel4(k,unit)*Math.max(W/w,H/h)<=1;
    // Include actual projected extents, even on a narrow or HiDPI view.
    // A changed room sets target.k=null, which forces another bounds check.
    if(fit6&&(target.k!==k||target.rx!==W/w||target.ry!==H/h||target.cover6==null)){
       const cx=snap4(w/2-(box.x0+box.x1)*k/2,w/W),cy=snap4(h/2-(box.y0+box.y1)*k/2,h/H);
       target.cover6=static392.items.every(({chunk:q,x,y})=>{
          const dx=cx+x*k,dy=cy+y*k,u=k/q.density;
          return dx+(q.x0-q.sx)*u>=0&&dx+(q.x1-q.sx)*u<=w&&dy+(q.y0-q.sy)*u>=0&&dy+(q.y1-q.sy)*u<=h
       })
    }
    fit6=fit6&&target.cover6;
    const ax6=fit6?snap4(w/2-(box.x0+box.x1)*k/2,w/W):ox;
    const ay6=fit6?snap4(h/2-(box.y0+box.y1)*k/2,h/H):oy;
    const px6=Math.round((ox-ax6)*W/w),py6=Math.round((oy-ay6)*H/h);
    const moved6=target.px6!==px6||target.py6!==py6;
    const full=changed399||target.fit6!==fit6||target.ox!==ax6||target.oy!==ay6||target.k!==k||target.rx!==W/w||target.ry!==H/h;
    target.fit6=fit6;target.px6=px6;target.py6=py6;
    target.x6=ox-ax6;target.y6=oy-ay6;`)
 put('target.rx=W/w;target.ry=H/h;target.ox=ox;target.oy=oy;target.k=k;', 'target.rx=W/w;target.ry=H/h;target.ox=ax6;target.oy=ay6;target.k=k;')
 put('       const x=ox+gate.x*k,y=oy+gate.y*k;', '       const x=ax6+gate.x*k,y=ay6+gate.y*k;')
 put('if(!full&&!dirty.length){if(rendered)rendered.length=0;return}',`if(!full&&!dirty.length){
       if(!moved6){if(rendered)rendered.length=0;return}
       try{gpu394.render(target,rendered||[],w,h,k,ox,oy,officePixel4(k,unit));return}
       catch(error){software394(error);target.k=null;compose392(people);return}
    }`)
 after(' function mask391(n,x,y,depth,scale,owner){\n    if(!frame392)return;',`
    if(frame392.fit6){
       const sx=frame392.x6,sy=frame392.y6;
       pen.translate(sx,sy);
       maskAt6(n,x-sx,y-sy,depth-sy,scale,owner);
       pen.translate(-sx,-sy)
    }else maskAt6(n,x,y,depth,scale,owner)
 }
 function maskAt6(n,x,y,depth,scale,owner){`)
 put('cache.bottom===bottom&&cache.depth===depth&&untouched399','cache.bottom===bottom&&Math.abs(cache.depth-depth)<1e-8&&untouched399')
 put('    const tx=Math.floor(x*frame392.rx),ty=Math.floor(y*frame392.ry);',`    const tx=Math.floor(x*frame392.rx)-frame392.px6,ty=Math.floor(y*frame392.ry)-frame392.py6;
    if(tx<0||ty<0||tx>=frame392.W||ty>=frame392.H)return null;`)
 // Avoid invalidating the entire office layout on every mouse sample.
 // Let the compositor move actual controls, retaining native hit testing.
 put("   b.style.left=pos.x+'px';b.style.top=pos.y+'px'",`   if(!desktop399){b.style.left=pos.x+'px';b.style.top=pos.y+'px';continue}
   if(d.anchor6!==b||b.style.left!=='0px'||b.style.top!=='0px'){
      b.style.left='0';b.style.top='0';d.anchor6=b;d.applied6=null
   }
   if(pos.x!==d.x6||pos.y!==d.y6||d.applied6!==b.style.transform){
      d.x6=pos.x;d.y6=pos.y;
      b.style.transform='translate3d('+pos.x+'px,'+pos.y+'px,0) translate(-50%,-50%)'
      d.applied6=b.style.transform
   }`)
 after(' const fingers=new Map();','\n let grab6=null;')
 put('    const p=coords(e);if(!fingers.size){drag=false;last=p}else drag=true;',`    const p=coords(e);
    grab6=desktop399&&e.pointerType==='mouse'&&!fingers.size?[e.clientX-p[0],e.clientY-p[1]]:null;
    if(!fingers.size){drag=false;last=p}else drag=true;`)
 put('   const p=coords(e),old=fingers.get(e.pointerId);',`   const old=fingers.get(e.pointerId);
   const p=old&&grab6?[e.clientX-grab6[0],e.clientY-grab6[1]]:coords(e);`)
})
