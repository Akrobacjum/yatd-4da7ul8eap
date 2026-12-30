'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const folder=path.join(__dirname,'../out/rc4')
fs.mkdirSync(folder,{recursive:true})
function measure4(gl,expected,overlay=null){
  const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  const v=window.v3stats
  const err=gl.getError(),step=v.displayPixel4
  if(err||v.rasterFallback4||gl.getContextAttributes().antialias||Math.abs(step-Math.max(1,expected))>.0001)
     throw Error(JSON.stringify({err,expected,step,W,H,scene:v.scene}))
  const rgba=new Uint8Array(W*H*4)
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
  const px=new Uint32Array(rgba.buffer)
  function checkGrid(data,invert){
    let different=0,transitions=0
    const n=Math.round(step)
    for(let y=0;y<H;y++)for(let x=1;x<W;x++){
       const i=y*W+x
       if(data[i]!==data[i-1]){transitions++;if(x%n!==0)different++}
       if(y&&(invert?H-y:y)%n!==0&&data[i]!==data[i-W])different++
    }
    return {different,transitions}
  }
  let world=null,ink=null
  if(Math.abs(step-Math.round(step))<1e-5&&step>1){
    world=checkGrid(px,true)
    if(overlay)ink=checkGrid(new Uint32Array(overlay.getImageData(0,0,W,H).data.buffer))
  }
  return {W,H,step,expected,unit:v.worldPixel4,allocations:v.allocations4||0,world,ink}
}
function office4(){
  frameOffice39(true)
  source.manual39=true
  const out=[],gl=engineV3.gl
  for(const z of [.3,.89,1,1.52,2,3,.39,2]){
    ratio=z/(.48*unit/24*canvas.width/w*base39())
    dx=(.5*(box.x1+box.x0)-desk.X)*base39()*ratio
    dy=(.5*(box.y1+box.y0)-desk.Y)*base39()*ratio
    frame392.k=null
    refresh()
    out.push(measure4(gl,z,pen))
    if(pen.imageSmoothingEnabled)throw Error('smoothing')
  }
  return {rooms:nodes.length,out}
}
function dungeon4(){
  const gl=prepareV3().gl,out=[]
  for(const z of [.3,.89,1,1.52,2,3,.39,2]){
    if(z===.39)gfxSet(3)
    if(z===2)gfxSet(0)
    cam.s=z*78.43925142*.55/Math.SQRT1_2*FW/cv.width
    centerOn(15,13)
    draw()
    out.push(measure4(gl,z))
  }
  // Exercise independent lenses and both orders of the direct vs native pass.
  const split=[]
  for(const steps of [[2,3],[.75,2],[3,.75]]){
     SPLIT.k=1;SPLIT.ang=0
     SPLIT.polys=SPLIT.fullPolys=steps.map((z,i)=>{
        const x=i*FW/2-OX,r=x+FW/2
        return [[x,-OY],[r,-OY],[r,FH-OY],[x,FH-OY]]
     })
     SPLIT.cams=steps.map((z,i)=>({s:z*78.43925142*.55/Math.SQRT1_2*FW/cv.width,
       wx:vX(15,13),wy:vY(15,13,0),ax:FW*(i+.5)/2-OX,ay:FH*.5-OY}))
     const prev=window.v3stats.views
     draw()
     const W=cv.width,H=cv.height,a=new Uint8Array(W*H*4)
     gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a)
     if(gl.getError()||window.v3stats.views-prev!==2)throw Error('split lens submission')
     const data=new Uint32Array(a.buffer)
     for(const [side,z] of steps.entries()){
       let transitions=0,off=0
       for(let y=0;y<H;y++)for(let x=side*W/2+1;x<(side+1)*W/2;x++){
          const i=y*W+x
          if(data[i]!==data[i-1]){transitions++;if(x%Math.max(1,z))off++}
       }
       if(transitions<100||off)throw Error(JSON.stringify({steps,transitions,off,side}))
       split.push({side,z,transitions,off})
     }
  }
  return {out,split}
}
async function inspect(file,name){
 const html=fs.readFileSync(file,'utf8')
 let s=once(html,'window.__yatd = new Proxy(yatd,',`window.fullOffice4=()=>{
 const p=ydReadProfile(false)
 p.halls=ydHallPlans.map(h=>h.theme)
 p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
 p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
 p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
 ydSaveProfile(p,false);setGfxMode('ultra');ydOffice(document.getElementById('card'))
 };window.__yatd = new Proxy(yatd,`)
 const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8')
 s=once(s,'  function frame(now) {','  function frame(now) {return;')
 s=once(s,'window.__yatd = new Proxy(yatd,',`window.measure4=${measure4.toString()};window.dungeon4=async()=>{
 ${fixture}
 return (${dungeon4.toString()})()
 };window.__yatd = new Proxy(yatd,`)
 s=once(s,' canvas.getCamera39=()=>',` window.probe4=${office4.toString()};canvas.getCamera39=()=>`)
 const options={gpu:true,context:{viewport:{width:1200,height:792},deviceScaleFactor:+process.env.PIXEL_DPR||1,isMobile:false,hasTouch:false}}
 const d=await run(s,p=>p.evaluate(()=>dungeon4()),options)
 const o=await run(s,async p=>{
   await p.evaluate(()=>fullOffice4())
   await p.waitForFunction(()=>window.probe4&&window.v3stats?.scene==='office')
   await p.waitForTimeout(300)
   return p.evaluate(()=>probe4())
 },options)
 fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify({d,o,hash:sha(html)},null,2))
 assert.equal(o.output.rooms,28)
 for(const {output:{out}} of [d,o]){
    assert.equal(new Set(out.map(t=>t.W+'x'+t.H)).size,1)
    assert.equal(out.at(-1).allocations,1)
    for(const t of out)for(const r of [t.world,t.ink])if(r){
       assert(r.transitions>100,JSON.stringify(t))
       assert.equal(r.different,0,JSON.stringify(t))
    }
    console.log(out[0].W,out[0].H,out.map(t=>t.step.toFixed(2)))
 }
}
inspect(process.argv[2]||'v399/out/game.html',process.argv[3]||'pixels4').then(()=>{console.log('PASS scene grids');process.exit(0)},e=>{console.error(e.stack.slice(0,830));process.exit(1)})
