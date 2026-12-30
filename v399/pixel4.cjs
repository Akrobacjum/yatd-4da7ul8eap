'use strict'
// Use the native animation frame as the raster unit for scenery too. There
// is only one display grid per window. Moving the lens never resizes it.
module.exports=html=>require('./patch.cjs')(html,({put,span,after,before})=>{
 span('  function gfxScaleFor(base){','  // Layers of the picture',`  function raster4(w,h,base){
    return Math.min(base,Math.sqrt(8448000/Math.max(1,w*h)))
  }
  function gfxScaleFor(base){return raster4(FW,FH,base)/base}
  const nativeX4=78.43925142*.55;
  const dungeonPixel4=s=>Math.SQRT1_2*s/nativeX4;
  const officePixel4=(k,unit)=>k*.48*unit/24;
  const snap4=(x,q)=>Math.round(x/q)*q;
`)
 put('WORLD_DENSITY = GFX.det > 1 ? 1 : 1.25;', 'WORLD_DENSITY = 1.25;')
 put('const nativeX=78.43925142*.55;', 'const nativeX=nativeX4;')
 put('const unit=R2*cam.s/X, pix=unit*angleScale,','const unit=R2*cam.s/X, pix=dungeonPixel4(cam.s),')
 span('    const px399=[Infinity,5250000,2900000,2100000][officeLevel399];','    const pw89=',`    const density89=raster4(a,b,gfxBase());
`)
 put('const scale=k*.48*unit/24;', 'const scale=officePixel4(k,unit);')
 // Preserve the unsnapped camera for hit-testing and save/resume. Quantize
 // just the final common translation, never individual chunks or doors.
 after('state.map39={ratio,fit:state.map39?.fit||false,cx:(w/2-ox)/k/run,cy:(h/2-oy)/k/rise};',`
    const dot4=officePixel4(k,unit);
    ox=snap4(ox,Math.max(dot4,w/pw89));oy=snap4(oy,Math.max(dot4,h/ph89));`)
 put('node.box={x:Math.round(ox+(node.X-440*m)*k),y:Math.round(oy+(node.Y-pose.sy*m)*k),w:Math.round(880*m*k),h:Math.round(660*m*k)}',
     'node.box={x:ox+(node.X-440*m)*k,y:oy+(node.Y-pose.sy*m)*k,w:880*m*k,h:660*m*k}')
 put('const {s,ox,oy}=v,poly=v.poly||null;',`const {s}=v,poly=v.poly||null,dot4=dungeonPixel4(s);
    const x4=WH*R2*s+OX,y4=HM*CP*s+OY;
    const ox=x4-snap4(x4-v.ox,Math.max(dot4,FW/canvas.width));
    const oy=y4-snap4(y4-v.oy,Math.max(dot4,FH/canvas.height));`)
 // Actors and occlusion paths are authored in CSS coordinates. Preserve
 // their different physical sizes, but draw them on the room's native grid.
 put(" const pen=canvas.getContext('2d');",` const screenPen4=canvas.getContext('2d');
 let pen=screenPen4,plane4=null;
 function startInk4(){
    const dot=officePixel4(k,unit);
    if(dot*canvas.width/w<=1.00001)return;
    if(!plane4||plane4.width!==canvas.width||plane4.height!==canvas.height){
       plane4=document.createElement('canvas');
       plane4.width=canvas.width;plane4.height=canvas.height
    }
    pen=plane4.getContext('2d');
    pen.setTransform(1/dot,0,0,1/dot,0,0);
    pen.imageSmoothingEnabled=false;
    pen.clearRect(0,0,w+dot,h+dot)
 }
 function showInk4(){
    if(pen===screenPen4)return;
    pen=screenPen4;
    const dot=officePixel4(k,unit);
    pen.imageSmoothingEnabled=false;
    pen.drawImage(plane4,0,0,w/dot,h/dot,0,0,w,h)
 }`)
 put('    }else pen.putImageData(frame392.img,0,0);','    }else pen.putImageData(frame392.img,0,0);\n    startInk4();')
 before('    if(foreground393)pen.drawImage(fore,0,0,w,h);','    showInk4();\n')
 put('gpu394.render(target,rendered,w,h,k,ox,oy)','gpu394.render(target,rendered,w,h,k,ox,oy,officePixel4(k,unit))')
 put('render(frame,doors,w,h,k,ox,oy){','render(frame,doors,w,h,k,ox,oy,dot4){')
 put('views:[{w,h,k,ox,oy,visible:frame.visible,doors}]','views:[{w,h,k,ox,oy,dot4,visible:frame.visible,doors}]')
 // Work at the original 1:1 grid. At distance the display cannot show
 // subpixels, so use the same nearest minification as the sprite sheets.
 // Under magnification draw only the visible subset of a fixed-size plane,
 // then copy whole texels. No filtering, multisampling or temporal history.
 span(' // One device, one bound framebuffer',' function beginScene399(scene){',` let plane4=null,copy4=null,stepX4=1,stepY4=1,skip4=false;
 function freePlane4(){
    if(!plane4)return;
    gl.deleteFramebuffer(plane4.f);gl.deleteTexture(plane4.tex);gl.deleteRenderbuffer(plane4.depth);
    plane4=null
 }
 function preparePlane4(W,H){
    if(plane4)return true;
    if(skip4||gl.isContextLost())return false;
    copy4??=program(\`
    void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}
    \`,\`
    precision highp float;precision highp int;
    uniform sampler2D source4;
    uniform vec3 grid4;
    out vec4 paint;
    void main(){
       ivec2 c=ivec2(vec2(gl_FragCoord.x,grid4.z-gl_FragCoord.y)/grid4.xy);
       paint=texelFetch(source4,ivec2(c.x,int(grid4.z)-1-c.y),0);
    }\`);
    const t=plane4={W,H,f:gl.createFramebuffer(),depth:gl.createRenderbuffer(),tex:texture(6,false,W,H)};
    bind(6,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,t.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,t.depth);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(!ok){freePlane4();skip4=true;stats.rasterFallback4=true}
    else stats.allocations4=(stats.allocations4||0)+1;
    return ok
 }
 function startGrid4(dot,w,h){
    const W=canvas.width,H=canvas.height;
    const x=dot*W/w,y=dot*H/h;
    stats.worldPixel4=dot;
    if(x<=1.00001||y<=1.00001||!preparePlane4(W,H)){
       stepX4=stepY4=stats.displayPixel4=1;return false
    }
    stepX4=stats.displayPixel4=x;stepY4=y;
    gl.bindFramebuffer(gl.FRAMEBUFFER,plane4.f);
    gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0,H-Math.ceil(H/y),Math.ceil(W/x),Math.ceil(H/y));
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(backdrop399.p);gl.uniform1f(backdrop399.u.zoom4,y);
    gl.drawArrays(gl.TRIANGLES,0,3);stats.calls++;
    return true
 }
 function presentGrid4(v){
    if(stepX4===1)return;
    gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(v)clip(v);
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.useProgram(copy4.p);
    gl.uniform3f(copy4.u.grid4,stepX4,stepY4,plane4.H);
    gl.uniform1i(copy4.u.source4,6);bind(6,plane4.tex);
    gl.drawArrays(gl.TRIANGLES,0,3);stats.calls++;
    bind(6,null);gl.enable(gl.DEPTH_TEST);
    stepX4=stepY4=1
 }
`)
 after('    const {target,width,height,role}=scene;',`
    if(plane4&&(plane4.W!==width||plane4.H!==height))freePlane4();
    stepX4=stepY4=1;gl.disable(gl.SCISSOR_TEST);`)
 put('gl.useProgram(backdrop399.p);gl.drawArrays(gl.TRIANGLES,0,3);stats.calls++',
     'gl.useProgram(backdrop399.p);gl.uniform1f(backdrop399.u.zoom4,1);gl.drawArrays(gl.TRIANGLES,0,3);stats.calls++')
 put(' out highp float y;\n void main(){\n    vec2 p=vec2(gl_VertexID', ' uniform highp float zoom4;out highp float y;\n void main(){\n    vec2 p=vec2(gl_VertexID')
 put('    y=.5-.5*p.y;', '    y=(.5-.5*p.y)*zoom4;')
 after(' uniform vec4 axis,offset;',`
 uniform vec2 pitch4;
 vec2 place4(vec2 p){return (p+vec2(1.,-1.))/pitch4-vec2(1.,-1.);}`)
 put('gl.uniform4f(u.offset,x,y,2/w,-2/h)', 'gl.uniform4f(u.offset,x,y,2/(w*stepX4),-2/(h*stepY4))')
 after(' function lens399(u,s,sin,cos,z,x,y,w,h){','\n    if(u.pitch4)gl.uniform2f(u.pitch4,stepX4,stepY4);')
 put('gl_Position=vec4(xyz,1.);uv=st;', 'gl_Position=vec4(place4(xyz.xy),xyz.z,1.);uv=st;')
 after('gl.useProgram(quad.p);gl.uniform1i(quad.u.sheet,3);','gl.uniform2f(quad.u.pitch4,stepX4,stepY4);')
 put('gl_PointSize=pos.w;', 'gl_PointSize=pos.w/pitch4.x;')
 put('gl.depthMask(true);clip(v);submit(v,ready31);','gl.depthMask(true);if(!startGrid4(dungeonPixel4(v.s),FW,FH))clip(v);submit(v,ready31);')
 after('         textured(v);','\n         presentGrid4(v);')
 put('    beginScene399(scene);stamp399++;','    beginScene399(scene);\n    const first4=scene.views[0];startGrid4(first4.dot4,first4.w,first4.h);stamp399++;')
 before('    endScene399();\n    if(stats.estateBytes>', '    presentGrid4(null);\n')
 after(' function releaseEstate399(){','\n    freePlane4();')
 after(' function releaseMap(exit=false){','\n    if(exit)freePlane4();')
})
