'use strict'
// At overview scale, door leaves and rooms share the same integer pan.
// Keep their exact centre-view depth in the existing room target. Only the
// small patches *under* the doors need separate storage for later movement.
function keepDoors8(){
 function freeDoors8(c){
    const a=c.sills8
    if(!a)return
    gl.deleteRenderbuffer(a.z);gl.deleteRenderbuffer(a.ink)
    gl.deleteFramebuffer(a.f)
    c.sills8=null
    stats.sillBytes8=0
 }
 function prepareDoors8(c,v){
    freeDoors8(c)
    if(!v.doors.length)return
    const {W,H}=c,rx=W/v.w,ry=H/v.h
    const cols=Math.ceil(Math.sqrt(v.doors.length)),rows=Math.ceil(v.doors.length/cols)
    // Includes both leaf arcs, jambs and roof. The runtime verifies each
    // mesh's actual projected bounds before touching the colour buffer.
    const hx=Math.ceil(36*v.k*rx)+2,lo=Math.ceil(26*v.k*ry)+2,hi=Math.ceil(65*v.k*ry)+2
    const sw=2*hx,sh=lo+hi,w=cols*sw,h=rows*sh
    if(w>W||h>H||w*h>W*H*.25)return
    const slots=v.doors.map(({gate},i)=>{
       const x=Math.round((v.anchor6.ox+gate.x*v.k)*rx),y=Math.round((v.anchor6.oy+gate.y*v.k)*ry)
       const l=Math.max(0,x-hx),r=Math.min(W,x+hx),b=Math.max(0,H-y-lo),t=Math.min(H,H-y+hi)
       const u=(i%cols)*sw,s=Math.floor(i/cols)*sh
       return {gate,l,b,r,t,u,s,p:u+r-l,q:s+t-b,peers:[],i}
    })
    for(const a of slots){
       if(a.r<=a.l||a.t<=a.b)return
       for(const d of slots){
          if(d!==a&&a.l<d.r&&a.r>d.l&&a.b<d.t&&a.t>d.b)a.peers.push(d)
       }
    }
    const a=c.sills8={slots,queue:[],f:gl.createFramebuffer(),ink:gl.createRenderbuffer(),z:gl.createRenderbuffer()}
    if(!a.f||!a.ink||!a.z){freeDoors8(c);return}
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,a.f)
    const attach=(id,slot,format)=>{
       gl.bindRenderbuffer(gl.RENDERBUFFER,id)
       gl.renderbufferStorage(gl.RENDERBUFFER,format,w,h)
       gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER,slot,gl.RENDERBUFFER,id)
    }
    attach(a.ink,gl.COLOR_ATTACHMENT0,gl.RGBA8)
    attach(a.z,gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24)
    gl.bindRenderbuffer(gl.RENDERBUFFER,null)
    if(gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
       gl.bindFramebuffer(gl.FRAMEBUFFER,c.f)
       freeDoors8(c);return
    }
    for(const e of slots)gl.blitFramebuffer(e.l,e.b,e.r,e.t,e.u,e.s,e.p,e.q,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,c.f)
    stats.sillBytes8=w*h*8
    stats.sillBakes8=(stats.sillBakes8||0)+1
 }
 function updateDoors8(c,v,u,draw){
    const a=c.sills8
    if(!a)return false
    const {slots,queue}=a
    if(slots.length!==v.doors.length)return false
    for(const e of slots){
       const {gate,mesh:m}=v.doors[e.i]
       if(gate!==e.gate)return false
       if(e.mesh===m)continue
       const x=v.anchor6.ox+gate.x*v.k,y=v.anchor6.oy+gate.y*v.k,d=v.k/m.density
       if((x+(m.x0-m.sx)*d)*c.W/v.w<e.l||(x+(m.x1-m.sx)*d)*c.W/v.w>e.r||
          (y+(m.y0-m.sy)*d)*c.H/v.h<c.H-e.t||(y+(m.y1-m.sy)*d)*c.H/v.h>c.H-e.b)return false
       e.dirty=true;queue.push(e)
    }
    stats.sillCandidates8=(stats.sillCandidates8||0)+slots.length
    if(!queue.length)return true
    // Redraw overlapping hinges as a group, in the original depth order.
    for(let i=0;i<queue.length;i++)for(const d of queue[i].peers){
       if(!d.dirty){queue.push(d);d.dirty=true}
    }
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,c.f)
    if(a.ready){
       gl.bindFramebuffer(gl.READ_FRAMEBUFFER,a.f)
       for(const e of queue)gl.blitFramebuffer(e.u,e.s,e.p,e.q,e.l,e.b,e.r,e.t,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
    }
    lens399(u,v.k*24*Math.SQRT2,.5,Math.sqrt(.75),0,v.anchor6.ox,v.anchor6.oy,v.w,v.h)
    gl.uniform1i(u.pass,2)
    for(const e of slots)if(e.dirty){
       e.mesh=v.doors[e.i].mesh
       draw(e.mesh,e.gate.x,e.gate.y,2)
       e.dirty=false
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    stats.sillDraws8=(stats.sillDraws8||0)+queue.length
    queue.length=0
    a.ready=true
    return true
 }
}
// Rasterize at the exact same local resolution and clock. A short strip
// keeps the lifetime of a detached or occluded rig bounded while reducing
// the number of transfers and GPU texture allocations on desktop.
function raster399(){
 const actors=new Map(),pens=[]
 self.onmessage=({data})=>{
   const images=[],height=[]
   for(let i=0;i<data.length;i+=4){
     const n=Math.min(4,data.length-i)
     const ctx=pens[n]??=new OffscreenCanvas(224*n,160).getContext('2d',{willReadFrequently:true})
     ctx.clearRect(0,0,224*n,160)
     for(let j=0;j<n;j++){
       const {key,person,options}=data[i+j]
       let a=actors.get(key)
       if(!a){a=person;actors.set(key,a)}
       else Object.assign(a,person)
       ctx.save();ctx.translate(j*224,0)
       ctx.beginPath();ctx.rect(0,0,224,160);ctx.clip();ctx.beginPath()
       height.push(GHCast39.draw(ctx,a,112,135,{...options,office6:true,scale:1,events:false,vfx:false,reduceMotion:false}))
       ctx.restore()
     }
     images.push(ctx.canvas.transferToImageBitmap())
   }
   self.postMessage({images,height},images)
 }
 self.postMessage('ready')
}
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 before(' function freeRooms6(){',keepDoors8.toString().slice('function keepDoors8(){'.length,-1))
 after(' function freeRooms6(){\n    if(!rooms6)return','\n    freeDoors8(rooms6)')
 put('       gl.bindFramebuffer(gl.FRAMEBUFFER,null)\n       c.visible=v.visible',`       if(!c.skip8)prepareDoors8(c,v)
       gl.bindFramebuffer(gl.FRAMEBUFFER,null)
       c.visible=v.visible`)
 before('    gl.useProgram(shift6.p);gl.bindVertexArray(null)',`    if(c.sills8&&!updateDoors8(c,v,u,draw)){
       // A replacement mesh outside its saved bounds must never leave
       // a ghost. Rebuild the unmodified room cache and use live gates.
       freeDoors8(c);c.skip8=true;c.visible=null
       return slideRooms6(c,v,shader,draw)
    }
`)
 put('       for(const {gate:q,mesh} of v.doors)draw(mesh,q.x,q.y,2);','       if(!c6?.sills8)for(const {gate:q,mesh} of v.doors)draw(mesh,q.x,q.y,2);')
 // Keep the 52 possible door meshes resident so the same opening angle
 // won't be re-uploaded whenever a character crosses another doorway.
 put('       if(m.stamp===stamp399)continue;', '       if(m.stamp===stamp399||rooms6?.sills8&&m.leaf8)continue;')
 after('       const obj=compiledRoom399(q);', '\n       if(pass===2)obj.leaf8=true;')
 // Reuse the sky fragment shader as a single presentation pass for opaque
 // offices. Glass still needs the old depth transfer + transparent pass.
 put(' const backdrop399=program(', ' function skyProgram8(merged){\n const backdrop399=program(')
 put(' uniform float stopAt;\n out vec4 paint;\n void main(){paint=vec4(y<stopAt?',` uniform float stopAt;
 out vec4 paint;
 \${merged?'uniform highp sampler2D pane8;uniform highp ivec2 delta8;':''}
 void main(){
   \${merged?\`
     highp ivec2 at=ivec2(gl_FragCoord.xy)-delta8;
     if(all(greaterThanEqual(at,ivec2(0)))&&all(lessThan(at,textureSize(pane8,0)))){
        paint=texelFetch(pane8,at,0);
        if(paint.a!=0.)return;
     }
   \`:''}
   paint=vec4(y<stopAt?`)
 after(' gl.uniform1f(backdrop399.u.stopAt,sky399[1][0]);',`
 return backdrop399
 }
 const backdrop399=skyProgram8(false)
 let sky8=null,noSky8=false`)
 put(' function beginScene399(scene){',' function beginScene399(scene,defer8=false){')
 before('    gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);\n    gl.useProgram(backdrop399.p)',`    if(!defer8)backdropPass8()
 }
 function backdropPass8(){
`)
 put('    beginScene399(scene);\n    const first4=scene.views[0];',`    const front8=scene.views.length===1&&scene.views[0].anchor6
    beginScene399(scene,front8);
    const first4=scene.views[0];`)
 after('       c.visible=v.visible',`
       c.glass8=v.visible.some(({entry:e})=>estate399.get(e.chunk)?.glass)`)
 before('    gl.useProgram(shift6.p);gl.bindVertexArray(null)',`    if(c.sills8&&!c.glass8&&!noSky8){
       if(!sky8)try{sky8=skyProgram8(true)}catch{noSky8=true}
       if(sky8){
          gl.disable(gl.DEPTH_TEST)
          gl.useProgram(sky8.p);gl.bindVertexArray(null)
          gl.uniform1f(sky8.u.zoom4,1)
          gl.uniform1i(sky8.u.pane8,6)
          gl.uniform2i(sky8.u.delta8,v.anchor6.px6,-v.anchor6.py6)
          bind(6,c.ink)
          gl.drawArrays(gl.TRIANGLES,0,3)
          bind(6,null);gl.enable(gl.DEPTH_TEST)
          stats.calls++;stats.slides6=(stats.slides6||0)+1
          stats.resolves8=(stats.resolves8||0)+1
          return true
       }
    }
    backdropPass8()
`)
 put('       if(c6)slideRooms6(c6,v,program,draw);\n       else freeRooms6();',`       if(c6){
          if(slideRooms6(c6,v,program,draw))continue
       }else{
          freeRooms6()
          if(front8){backdropPass8();gl.useProgram(program.p)}
       }`)
 // Keep the resident room pages hot for zooming into the estate.
 put('m.stamp===stamp399||rooms6?.sills8&&m.leaf8', 'm.stamp===stamp399||rooms6?.sills8&&(m.leaf8||rooms6.active8?.has(q))')
 after('       c.glass8=v.visible.some(({entry:e})=>estate399.get(e.chunk)?.glass)',`
       c.active8=new Set(v.visible.map(({entry:e})=>e.chunk))`)
 // The inverse clip used for depth is local to one 224 x 160 stamp.
 // Drawing a viewport-sized inverse mask for every actor can force a
 // full-size stencil allocation at desktop DPI. Keep generous hop padding.
 put("    if(any){holes.rect(-1,-1,w+2,h+2);pen.clip(holes,'evenodd')}",`    if(any){
       if(frame392.fit6)holes.rect(x-144*scale-8,y-210*scale-8,288*scale+16,320*scale+16)
       else holes.rect(-1,-1,w+2,h+2)
       pen.clip(holes,'evenodd')
    }`)
 span('function raster399(){','  function ydDolls() {',raster399.toString()+'\n')
 before(' function closePainter399(){',` function closeTile8(){
    if(!this.page)return
    if(!--this.page.refs)this.page.image.close()
    this.page=null
 }
`)
 span('             for(let j=0;j<data.images.length;j++){','             lane.sent.length=0',`             let index=0
             for(const image of data.images){
                const page={image,refs:0}
                for(let x=0;x<image.width;x+=224,index++){
                   const u=lane.sent[index]
                   if(!lane.active||!u||u.q.rev!==u.rev||u.q.still)continue
                   const q=u.q
                   q.next5?.close()
                   page.refs++
                   q.next5={page,x,close:closeTile8}
                   q.height5=data.height[index]
                }
                if(!page.refs)image.close()
             }
`)
 put('    pen.drawImage(q.bitmap||q.sheet,-112,-135+Math.round((opt.hop||0)/scale));',`    const y8=-135+Math.round((opt.hop||0)/scale)
    if(q.bitmap)pen.drawImage(q.bitmap.page.image,q.bitmap.x,0,224,160,-112,y8,224,160)
    else pen.drawImage(q.sheet,-112,y8)`)
})
