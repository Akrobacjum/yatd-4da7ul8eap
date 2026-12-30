'use strict'
const {file,folder,fixture}=require('./display6.cjs'),{run,once}=require('./harness.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const opt=process.env
let html=fixture(fs.readFileSync(file,'utf8'))
html=once(html,'let fit6=!!gpu394&&desktop399','let fit6=!window.direct6&&!!gpu394&&desktop399')
html=once(html,'};canvas.getCamera39=()=>',`};
 window.testPan6={
   snap(x,y,direct){
      window.direct6=direct;source.manual39=true;time39=5.28;still39=true;
      manual39();ratio=1;dx=x;dy=y;frame392.k=null
      refresh()
      const gl=engineV3.gl,W=canvas.width,H=canvas.height
      const rgba=new Uint8Array(W*H*4)
      gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      const ink=screenPen4.getImageData(0,0,W,H).data
      const rooms=[]
      for(let j=7;j<h;j+=21)for(let i=8;i<w;i+=21)rooms.push(find(i,j)?.id)
      const data={rgba,ink,rooms}
      if(!direct){this.before=data;return}
      let changes=0,strong=0,paint=0,hits=0
      for(let i=0;i<rgba.length;i+=4){
         const d=Math.max(Math.abs(rgba[i]-this.before.rgba[i]),Math.abs(rgba[i+1]-this.before.rgba[i+1]),Math.abs(rgba[i+2]-this.before.rgba[i+2]))
         if(d>0)changes++
         if(d>12)strong++
         if(ink[i]!==this.before.ink[i]||ink[i+1]!==this.before.ink[i+1]||ink[i+2]!==this.before.ink[i+2]||ink[i+3]!==this.before.ink[i+3])paint++
      }
      for(let i=0;i<rooms.length;i++)if(rooms[i]!==this.before.rooms[i])hits++
      this.before=null
      return {changes,strong,paint,hits,pixels:W*H,checks:rooms.length,error:gl.getError()}
   },
   controls(){
      const a=canvas.getBoundingClientRect()
      return doors39.filter(d=>!d.control.hidden).map(d=>{
         const b=d.control.getBoundingClientRect()
         return Math.hypot((b.left+b.right)/2-a.x-d.bounds.x,(b.top+b.bottom)/2-a.y-d.bounds.y)
      })
   },
   drive(x,y){
      window.direct6=false;dx=x;dy=y
      const b=engineV3.stats.tris
      refresh()
      return {fit:frame392.fit6,tris:engineV3.stats.tris-b,err:engineV3.gl.getError(),bakes:engineV3.stats.bakes6}
   },
   zoom(){
      ratio=1.19;refresh()
      return [frame392.fit6,engineV3.stats.retainedBytes6,engineV3.gl.getError()]
   }
 };canvas.getCamera39=()=>`)
const width=+opt.WIDTH||1600,height=+opt.HEIGHT||900,dpr=+opt.DPR||1
run(html,async p=>{
 await p.evaluate(()=>startDesk6())
 await p.waitForFunction(()=>window.office6&&window.v3stats?.scene==='office')
 await p.evaluate(()=>office6.frame(true))
 await p.waitForTimeout(540)
 const initial=await p.evaluate(()=>office6.info())
 assert.equal(initial.rooms,28);assert.equal(initial.err,0);assert(initial.stats.retainedBytes6>0)
 const map=p.locator('#office-map39'),box=await map.boundingBox()
 const x=.5*box.width+box.x,y=.5*box.height+box.y
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+172,y-65,{steps:14});await p.mouse.up()
 await p.waitForTimeout(150)
 const after=await p.evaluate(()=>office6.info())
 assert(Math.abs(after.ox-initial.ox-172)<1.2&&Math.abs(after.oy-initial.oy+65)<1.2)
 assert.equal(initial.k,after.k);assert.equal(after.stats.bakes6,initial.stats.bakes6)
 assert(after.stats.slides6>initial.stats.slides6)
 const controls=await p.evaluate(()=>testPan6.controls())
 assert(controls.length>=1&&controls.every(d=>d<1))
 await p.locator('#yd-book').click()
 await p.locator('#yd-back:visible').first().click()
 await p.waitForSelector('#office-map39:not([aria-busy])')
 await p.waitForTimeout(140)
 const resumed=await p.evaluate(()=>[office6.info(),testPan6.controls()])
 assert.deepEqual([resumed[0].ox,resumed[0].oy,resumed[0].k],[after.ox,after.oy,after.k])
 assert(resumed[1].length===controls.length&&resumed[1].every(d=>d<1))
 // Prime the readback path and let the workers finish the last live poses
 // before comparing two deterministic, paused canvas layers.
 await p.evaluate(()=>testPan6.snap(0,0,false))
 for(const [x,y] of [[0,0],[129,-75],[-215,132],[353,-146]]){
   const v=await p.evaluate(([x,y])=>{testPan6.snap(x,y,false);return testPan6.snap(x,y,true)},[x,y])
   console.log(x,y,v)
   // Single precision in the 3D projection can change isolated subpixel
   // triangle boundaries. Doors and hit tests must not drift with the map.
   assert.equal(v.error,0);assert(v.strong<v.pixels*.001);assert(v.paint<v.pixels*.001);assert.equal(v.hits,0)
 }
 const bake=await p.evaluate(()=>testPan6.drive(0,0))
 const pushed=await p.evaluate(()=>testPan6.drive(110,34))
 assert(pushed.fit&&pushed.tris<bake.tris*.2);assert.equal(pushed.bakes,bake.bakes)
 assert.equal(pushed.err,0)
 if(opt.PREVIEW)await p.screenshot({path:path.join(folder,'pan6.png')})
 assert.deepEqual(await p.evaluate(()=>testPan6.zoom()),[false,0,0])
 console.log('PASS desktop pan, depth, controls, camera, disposal',bake,pushed)
},{gpu:true,context:{viewport:{width,height},hasTouch:false,isMobile:false,deviceScaleFactor:dpr}})
.then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,970));process.exit(1)})
