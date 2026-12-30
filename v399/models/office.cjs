
'use strict';
const src=f=>f.toString().slice(f.toString().indexOf('{')+1,-1);
module.exports=html=>{
 const one=(a,b)=>{if(html.indexOf(a)<0)throw Error('Missing 56a hook '+a.slice(0,160));html=html.replace(a,()=>b)};
 const range=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);if(i<0||j<0)throw Error('Missing 56a range '+a);return html.slice(i,j)};
 // Keep the office material flags, lamp positions, baked occlusion, glass UVs and metal
 // palette. The old context, private depth copy and entire office render loop go away.
 const finish=range('   bool study=kind==1;', '   paint=vec4(rgb/255.,1.);')
    .replace('(1.-min(.314,shade))','contact399(min(.314,shade))')
    .replace('if(pos.z>-.064','if(detail399!=0&&pos.z>-.064');
 const glass=range('   if(pass==1){\n     vec2 edge=min(glassUV,1.-glassUV);','   if(pass==2 && gl_FragCoord.z');
 one(range('function officegl394(canvas,plate,g){','function scan392(part,idx,frame,lamp=null){'),'');
 one('radial-gradient(ellipse at 50% 45%,#221924,#100f18 54%,#090911 88%)','transparent');
 one('function createV3(canvas){',src(function(){
 const sky399=[[0,'#0a0c15'],[.52,'#171a2a'],[1,'#070810']];
 const skyCss399='linear-gradient(to bottom,'+sky399.map(([p,c])=>c+' '+p*100+'%').join(',')+')';
 // The overlay owns interaction and labels. Move the one V3 target under it, never
 // the contents of that target. A visiting window may temporarily cover a study.
 let focusV3=null,fieldStyle399='',cpuEstate399=false;
 function attachV3Estate(overlay,role,valid,refresh){
    if(cpuEstate399)return null;
    const engine=prepareV3();
    if(engine.gl.isContextLost())return null;
    const previous=focusV3;
    let active=false,closed=false;
    const owner={
       valid:()=>!closed&&valid(),
       resume(){
          if(!owner.valid()){owner.close();return}
          if(!focusV3)fieldStyle399=canvasV3.style.cssText;
          focusV3=owner;active=true;
          canvasV3.style.cssText='position:absolute;display:block;inset:0;width:100%;height:100%;transform:none;pointer-events:none;image-rendering:pixelated;z-index:0';
          overlay.before(canvasV3);
          overlay.dataset.backend='V3.1';overlay.dataset.scene=role;
       },
       restore(){
          if(!active)return;
          if(!owner.valid()){owner.close();return}
          overlay.dataset.context='ready';
          refresh()
       },
       lost(){if(active)overlay.dataset.context='lost'},
       suspend(){
          if(!active)return;
          active=false;
          if(engineV3&&!engineV3.gl.isContextLost())engineV3.releaseEstate399()
       },
       render(frame,doors,w,h,k,ox,oy){
          if(!active||!owner.valid()||engineV3?.gl.isContextLost())return;
          const e=prepareV3();
          e.frameEstate399({
             target:canvasV3,role,width:frame.W,height:frame.H,detail:GFX.lvl,
             views:[{w,h,k,ox,oy,visible:frame.visible,doors}]
          });
          overlay.dataset.meshCount=String(frame.visible.length+doors.length);
          overlay.dataset.meshBytes=String(e.stats.estateBytes)
       },
       close(){
          if(closed)return;
          closed=true;
          if(!active)return;
          owner.suspend();
          if(previous?.valid()){
             previous.resume();previous.restore()
          }else{
             focusV3=null;
             cv.before(canvasV3);canvasV3.style.cssText=fieldStyle399;
             canvasV3.style.visibility='hidden';
             FP.wake=true;FP.due=0;kick()
          }
       }
    };
    previous?.suspend();
    owner.resume();
    return owner
 }
 })+'function createV3(canvas){');
 one(" if(!gl||!gl.getContextAttributes().stencil)throw Error('V3 requires WebGL 2 and stencil');",` cpuEstate399=!gl||!gl.getContextAttributes()?.stencil;
 if(cpuEstate399){canvas.style.visibility='hidden';throw Error('V3 requires WebGL 2 and stencil')}`);
 one("()=>enter(()=>ydEnterOffice(card))","()=>enter(()=>cpuEstate399?ydOffice(card):ydEnterOffice(card))");
 one("      if(start.isConnected&&(!engineV3||engineV3.gl.isContextLost()||entry39.read().state!=='active')){",`      if(start.isConnected&&cpuEstate399&&entry39.read().state==='active'){
         start.textContent=L('Biuro · CPU','Office · CPU');start.disabled=false;
         start.title=L('WebGL 2 jest niedostępne. Możesz odwiedzić biuro.','WebGL 2 is unavailable. You can still visit the office.');
         return
      }
      if(start.isConnected&&(!engineV3||engineV3.gl.isContextLost()||entry39.read().state!=='active')){`);
 one('   officeChrome39(main,art,canvas,shelf,side,h,sv);',`   officeChrome39(main,art,canvas,shelf,side,h,sv);
   if(cpuEstate399)for(const button of root.querySelectorAll('#yd-setup,#start-continue')){
      button.disabled=true;button.title=T('Loch wymaga obsługi WebGL 2.','The dungeon requires WebGL 2.');
      button.setAttribute('aria-description',button.title)
   }`);
 one("canvasV3.addEventListener('webglcontextlost',e=>{e.preventDefault();FP.wake=true});","canvasV3.addEventListener('webglcontextlost',e=>{e.preventDefault();focusV3?.lost();FP.wake=true});");
 one("canvasV3.addEventListener('webglcontextrestored',()=>{engineV3=null;FP.wake=true;FP.due=0;kick()});","canvasV3.addEventListener('webglcontextrestored',()=>{engineV3=null;focusV3?.restore();FP.wake=true;FP.due=0;kick()});");
 one('function* draw20(){',`function* draw20(){
 if(focusV3&&!focusV3.valid())focusV3.close();
 if(focusV3){FP.composed398=true;return}`);
 one('if(canvasV3)canvasV3.style.visibility=', 'if(canvasV3&&!focusV3)canvasV3.style.visibility=');
 one("       if(canvasV3)canvasV3.style.visibility='hidden';","       if(canvasV3&&!focusV3)canvasV3.style.visibility='hidden';");
 one(" const geometry=program((ext?",src(function(){
 // Both scenes resolve in the same colour space. The dungeon exposes lights per
 // cell. Office chunks carry incoming intensities and contact masks in an atlas.
 const surface399=`
 float contact399(float shadow){return 1.-shadow;}
 vec3 illuminate399(vec3 base,float cold,float heat){
    return base*(1.+cold*vec3(.16,.37,.61)+heat*vec3(.78,.29,.063))+vec3(.063,.0235,0.)*heat;
 }
 vec4 finish399(vec3 rgb){
    float grey=dot(rgb,vec3(.275,.565,.16));
    return vec4(mix(rgb,vec3(grey),.123)*.969,1.);
 }`;
 const backdrop399=program(`
 out highp float y;
 void main(){
    vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
    y=.5-.5*p.y;
    gl_Position=vec4(p,1.,1.);
 }`,`
 precision highp float;
 in highp float y;
 uniform vec3 top,middle,base;
 uniform float stopAt;
 out vec4 paint;
 void main(){paint=vec4(y<stopAt?mix(top,middle,y/stopAt):mix(middle,base,(y-stopAt)/(1.-stopAt)),1.);}
 `);
 gl.useProgram(backdrop399.p);
 for(const [i,name] of ['top','middle','base'].entries()){
    const n=parseInt(sky399[i][1].slice(1),16);
    gl.uniform3f(backdrop399.u[name],(n>>16)/255,(n>>8&255)/255,(n&255)/255)
 }
 gl.uniform1f(backdrop399.u.stopAt,sky399[1][0]);
 // One device, one bound framebuffer and one depth policy. The gradient replaces
 // the constant colour clear. There is no postprocess, second camera or copy.
 function beginScene399(scene){
    const {target,width,height,role}=scene;
    if(target!==canvas||gl.isContextLost())throw Error('V3 target unavailable');
    if(target.width!==width)target.width=width;
    if(target.height!==height)target.height=height;
    if(width!==gl.drawingBufferWidth||height!==gl.drawingBufferHeight)throw Error('V3 target extent');
    stats.scene=target.dataset.scene=role;stats.frames++;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);
    gl.viewport(0,0,width,height);gl.stencilMask(255);
    gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);
    gl.colorMask(true,true,true,true);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    gl.useProgram(backdrop399.p);gl.drawArrays(gl.TRIANGLES,0,3);stats.calls++
 }
 function endScene399(){
    gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);
    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH,gl.STENCIL])
 }
 function lens399(u,s,sin,cos,z,x,y,w,h){
    gl.uniform4f(u.axis,s,sin,cos,z);gl.uniform4f(u.offset,x,y,2/w,-2/h)
 }
 })+" const geometry=program((ext?");
 one('  out vec4 color;\n void main(){\n   vec3 N=cross'.trimStart(),'out vec4 color;\n ${surface399}\n void main(){\n   vec3 N=cross');
 one('   vec3 rgb=ink*(1.+blue*vec3(.16,.37,.61)+h*vec3(.78,.29,.063))+vec3(.063,.0235,0.)*h;', '   vec3 rgb=illuminate399(ink,blue,h);');
 one('      rgb*=1.-grain.r*.52;', '      rgb*=contact399(grain.r*.52);');
 one('   float grey=dot(rgb,vec3(.275,.565,.16));\n   color=vec4(mix(rgb,vec3(grey),.123)*.969,1.);', '   color=finish399(rgb);');
 one('    gl.uniform4f(u.axis,v.s,SP,CP,HM);\n    gl.uniform4f(u.offset,WH*R2*v.s+OX-v.ox,OY-v.oy,2/FW,-2/FH)','    lens399(u,v.s,SP,CP,HM,WH*R2*v.s+OX-v.ox,OY-v.oy,FW,FH)');
 one(' function page(list,n){',' function page(list,n,indexCount=0){\n   const resident=list===pages||indexCount>0;');
 one('const cap=Math.max(list===pages?262144:65536,n),b=gl.createBuffer()', 'const cap=indexCount?n:Math.max(list===pages?262144:65536,n),b=gl.createBuffer()');
 one('cap*16,list===pages?gl.STATIC_DRAW:gl.STREAM_DRAW','cap*16,resident?gl.STATIC_DRAW:gl.STREAM_DRAW');
 one('   if(list===pages){\n      p.idx=gl.createBuffer();p.ic=cap*2;p.used=0;', '   if(resident){\n      p.idx=gl.createBuffer();p.ic=indexCount||cap*2;p.used=0;');
 one('   if(list!==pages){p.staging=', '   if(!resident){p.staging=');
 one(range("    if(gl.isContextLost())throw Error('V3 WebGL context lost');","    if(terrain&&terrain!==fl){"),"    beginScene399({target:canvas,width:cv.width,height:cv.height,role:'dungeon'});\n");
 one('    frame++;stats.frames++;signs.length','    frame++;signs.length');
 one(range('    gl.viewport(0,0,canvas.width,canvas.height);gl.stencilMask(255);','    const renderUnits=v3actors(api),ready31=plan31();'),'');
 one('    gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);\n    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH,gl.STENCIL]);','    endScene399();');

 one(' return {frame3,gl,stats,stageLevel,releaseMap,resource31}',src(function(){
 let estateProgram399=null,stamp399=0;
 const estate399=new Map(),estatePages399=[];
 stats.estateBytes=0;stats.estateFrames=0;stats.estateUploads=0;
 function estateShader399(){
   return estateProgram399??=program(projection+`
   layout(location=0) in vec3 position;
   layout(location=1) in vec4 paint;
   uniform vec3 origin;
   out vec3 pos;
   out vec2 glassUV;
   flat out int material;
   void main(){
      pos=position;
      ivec2 packedID=ivec2(paint.rg*255.+.5);
      material=packedID.x+(packedID.y<<8);
      glassUV=vec2(material&1,material>>1);
      vec3 world=vec3(origin.xy,0.)+position*vec3(1.,-1.,1.)*origin.z;
      gl_Position=vec4(project(world),1.);
   }`,`
   precision highp float;precision highp int;
   in vec3 pos;
   in vec2 glassUV;
   flat in int material;
   uniform sampler2D palette,irradiance;
   uniform vec3 atlas;
   uniform int kind,pass,detail399;
   out vec4 paint;
   ${surface399}
   void main(){
      vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
      GLASS_SNIPPET
      vec4 meta=texelFetch(palette,ivec2(0,material),0);
      bool unlit=meta.a>.8,metal=!unlit&&meta.a>.2;
      vec2 projected=vec2(pos.x+pos.y,(pos.x-pos.y)*.5-pos.z*1.22474487139);
      vec2 sampleAt=atlas.xy+projected*atlas.z;
      vec4 mapLight=texelFetch(irradiance,clamp(ivec2(floor(sampleAt)),ivec2(0),textureSize(irradiance,0)-1),0);
      if(kind==2){
         float f=unlit?1.:max(.43,.64+.24*N.x-.055*N.y+.46*N.z);
         float heat=mapLight.r,shadow=mapLight.g*.29;
         vec3 base=meta.rgb*f;
         vec3 rgb=illuminate399(base*vec3(.84,.85,.892)*contact399(shadow),0.,heat);
         if(pass==2)rgb=base;
         paint=finish399(rgb);return;
      }
      OFFICE_MATERIAL
      paint=finish399(rgb/255.);
   }`)
 }
 function releasePiece399(key,m){
    free(m.p);estatePages399.splice(estatePages399.indexOf(m.p),1);
    gl.deleteTexture(m.palette);gl.deleteTexture(m.field);
    stats.estateBytes-=m.bytes;estate399.delete(key)
 }
 function releaseEstate399(){
    gl.bindVertexArray(null);
    for(const [key,m] of estate399)releasePiece399(key,m);
    stats.estateBytes=0
 }
 function image399(unit,w,h,rgba){
    const t=texture(unit,false,w,h);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    return t
 }
 function compiledRoom399(q){
    const saved=estate399.get(q);
    if(saved){saved.stamp=stamp399;return saved}
    const {verts,indices,table,triangles,kind,lighting}=q.solid394;
    const count=indices.length,n=verts.length>>2;
    // The V3 page layout is xyz32 + 4 normalized material bytes + 32-bit indices.
    // Keep vertices welded, including hard edges, paint IDs and case glass UVs.
    const v=new Float32Array(verts.length),rgba=new Uint8Array(v.buffer);
    for(let i=0;i<verts.length;i+=4){
       v[i]=verts[i]/2048;v[i+1]=verts[i+1]/2048;v[i+2]=verts[i+2]/2048;
       const m=verts[i+3];rgba[4*i+12]=m&255;rgba[4*i+13]=m>>8;rgba[4*i+15]=255
    }
    const idx=indices instanceof Uint32Array?indices:new Uint32Array(indices);
    const p=page(estatePages399,n,count);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,v);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,idx);
    const W=lighting?q.x1-q.x0:1,H=lighting?q.y1-q.y0:1;
    const field=new Uint32Array(W*H);
    if(lighting)for(let y=q.y0;y<q.y1;y++){
       const l=q.row[3*y],r=q.row[3*y+1],b=q.row[3*y+2];
       if(l<r)field.set(lighting.subarray(b+l,b+r),(y-q.y0)*W+l-q.x0)
    }
    const rec={p,stamp:stamp399,kind,opaque:3*triangles,glass:count-3*triangles,
       palette:image399(0,8,table.length/32,table),
       field:image399(1,W,H,new Uint8Array(field.buffer)),
       bytes:v.byteLength+idx.byteLength+table.byteLength+field.byteLength};
    estate399.set(q,rec);stats.estateBytes+=rec.bytes;
    stats.staticUploads++;stats.estateUploads++;stats.sourceVertices+=count;stats.storedVertices+=n;
    return rec
 }
 function frameEstate399(scene){
    const t0=performance.now(),program=estateShader399(),u=program.u;
    beginScene399(scene);stamp399++;stats.estateFrames++;
    gl.useProgram(program.p);gl.uniform1i(u.palette,0);gl.uniform1i(u.irradiance,1);
    gl.uniform1i(u.detail399,scene.detail===0?1:0);
    function draw(q,x,y,pass){
       const obj=compiledRoom399(q);
       const {kind,p,opaque,glass}=obj,unit=kind===1?29.04:24;
       const count=pass===1?glass:opaque;
       if(!count)return;
       // Invert the projected anchor that the CPU pick and nameplate pass uses.
       gl.uniform3f(u.origin,(.5*x+y)/24,(y-.5*x)/24,unit/24);
       gl.uniform3f(u.atlas,q.sx-q.x0,q.sy-q.y0,q.density*unit);
       gl.uniform1i(u.kind,kind);
       bind(0,obj.palette);bind(1,obj.field);gl.bindVertexArray(p.vao);
       gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,pass===1?opaque*4:0);
       stats.calls++;stats.tris+=count/3
    }
    for(const v of scene.views){
       stats.views++;
       lens399(u,v.k*24*Math.SQRT2,.5,Math.sqrt(.75),0,v.ox,v.oy,v.w,v.h);
       gl.uniform1i(u.pass,0);
       for(const {entry:e} of v.visible)draw(e.chunk,e.x,e.y,0);
       gl.uniform1i(u.pass,2);
       for(const {gate:q,mesh} of v.doors)draw(mesh,q.x,q.y,2);
       gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
       gl.uniform1i(u.pass,1);
       for(const {entry:e} of v.visible)draw(e.chunk,e.x,e.y,1);
       gl.disable(gl.BLEND);gl.depthMask(true)
    }
    endScene399();
    if(stats.estateBytes>48*1024*1024)for(const [q,m] of estate399){
       if(m.stamp===stamp399)continue;
       releasePiece399(q,m);if(stats.estateBytes<36*1024*1024)break
    }
    stats.estateSubmit=performance.now()-t0
 }
 }).replace('GLASS_SNIPPET',()=>glass).replace('OFFICE_MATERIAL',()=>finish)+' return {frame3,gl,stats,stageLevel,releaseMap,resource31,frameEstate399,releaseEstate399}');
 one("const plate=document.createElement('canvas'),g=plate.getContext('2d');","art.style.background=skyCss399;");
 one("const current=()=>source.isConnected&&root.contains(source)&&(!guest391||card.open);","const current=()=>source.isConnected&&root.contains(source)&&!$('#overlay').hidden&&(!guest391||card.open);");
 one("curModal = null; $('#overlay').hidden = true;","curModal = null; $('#overlay').hidden = true;\n    focusV3?.close();");
 one(range('    const small=scene.screen(440,330);','    const choose8=view.base.parts.some(q=>q.panes8)?'),"    const mask=new Uint8Array(440*330),baseMask399=view.base.mask;\n");
 one(range('    for(let i=0;i<mask.length;i++)if(raw[i*4+3]>90){','       if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y'),`    for(let i=0;i<mask.length;i++){
       const x=i%440,y=i/440|0,a=y*1760+x*2;
       const shard=baseMask399[a]||baseMask399[a+1]||baseMask399[a+880]||baseMask399[a+881];
       if(!shard)continue;
       mask[i]=choose8?choose8[shard]:1;
`);
 one("gpu394=officegl394(canvas,plate,g);",`gpu394=attachV3Estate(canvas,guest391?'visit':'office',current,()=>{
          frame392=null;refresh()
       });
       if(gpu394)estateWorld39?.keep.add(canvasV3);`);
 one('    const W=plate.width,H=plate.height;\n    if(!static392)build392();','    const W=canvas.width,H=canvas.height;\n    if(!static392)build392();');
 one('frame392.img=g.createImageData(W,H);', 'frame392.img=pen.createImageData(W,H);');
 one('try{gpu394.render(target,rendered,full,w,h,k,ox,oy,dirty);return}', 'try{gpu394.render(target,rendered,w,h,k,ox,oy);return}');
 one('pen.clearRect(0,0,w,h);pen.drawImage(plate,0,0,w,h)', 'pen.clearRect(0,0,w,h)');
 one('w=a;h=b;canvas.width=plate.width=fore.width=pw89;canvas.height=plate.height=fore.height=ph89;', 'w=a;h=b;canvas.width=fore.width=pw89;canvas.height=fore.height=ph89;');
 one('for(const brush of [pen,g,f])brush.setTransform', 'for(const brush of [pen,f])brush.setTransform');
 one('    canvas.dataset.renderer=\'cpu\';canvas.dataset.meshCount=', '    delete canvas.dataset.backend;canvas.dataset.renderer=\'cpu\';canvas.dataset.meshCount=');
 one('   return {mappedBytes:geometryUsed+streams31+tex,geometry:geometryUsed,streams:streams31,tex,atlas,',`   let officeTextures=0;
    for(const m of estate399.values())officeTextures+=m.bytes-16*m.p.cap-4*m.p.ic;
    return {mappedBytes:geometryUsed+streams31+tex+officeTextures,estateBytes:stats.estateBytes,geometry:geometryUsed,streams:streams31,tex:tex+officeTextures,atlas,`);
 // Keep the CPU fallback for machines without WebGL2 and for an invalid setup.
 one(range('    if (GFX.lvl >= 2) { ctx.fillStyle=INK.deep;', '  // Bevels, tile seams and inset masonry on the static wall passes.'),`    const wash=ctx.createLinearGradient(0,-OY,0,FH-OY);
    for(const [p,c] of sky399)wash.addColorStop(p,c);
    ctx.fillStyle=wash;ctx.fillRect(-OX,-OY,FW,FH)
  }
`);
 return html;
};

