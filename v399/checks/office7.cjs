'use strict'
const {file,folder,fixture}=require('./display7.cjs')
const {run,once}=require('./harness.cjs')
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
let s=fixture(fs.readFileSync(file,'utf8'))
s=once(s,'};canvas.getCamera39=()=>',`};
window.qah7={
   points(){
     return nodes.map(n=>[n.id,ox+n.X*k,oy+n.Y*k,doors39.some(d=>d.node===n&&!d.control.hidden)])
   },
   hover(){
      const l=selected?.label
      return {id:selected?.id||null,shown:plate7.style.visibility==='visible',inside:l&&l.x>=0&&l.y>=0&&l.x+l.w<=w&&l.y+22<=h,
            queued:queued392,full:foreground393,w:plate7.width,h:plate7.height,err:engineV3.gl.getError()}
   },
   // Force a nameplate over another room and test the same picking path
   // used by both hover and pointerup. The underlying geometry must win.
   overlap(from,x,y){
      const o=nodes.find(n=>n.id===from)
      const actual=find(x,y)?.id
      const old=o.label;o.label={x:x-10,y:y-10,w:20}
      const covered=find(x,y)?.id;o.label=old
      return [actual,covered]
   },
   stamp(x,y){
      const r=canvas.getBoundingClientRect()
      canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:8,pointerType:'mouse',clientX:x+r.left,clientY:y+r.top,bubbles:true}))
      return this.hover()
   }
};canvas.getCamera39=()=>`)
s=once(s,"    sfx('office.door');state.directory39=false;state.hall=n.id;",`    if(window.qah7?.capture){qah7.opened=n.id;return}
    sfx('office.door');state.directory39=false;state.hall=n.id;`)
const opt=process.env,width=+opt.WIDTH||1600,height=+opt.HEIGHT||900,dpr=+opt.DPR||1
run(s,async p=>{
   await p.evaluate(()=>startDesk6())
   await p.waitForFunction(()=>window.qah7&&window.v3stats?.scene==='office')
   await p.evaluate(()=>office6.frame(true));await p.waitForTimeout(510)
   const map=p.locator('#office-map39'),box=await map.boundingBox()
   const points=await p.evaluate(()=>qah7.points())
   assert.equal(points.length,28)
   const active=points.filter(v=>!v[3])
   for(const [id,x,y] of active){
      const result=await p.evaluate(([x,y])=>qah7.stamp(x,y),[x,y])
      assert.equal(result.id,id)
      assert(result.shown&&result.inside&&!result.queued&&!result.full,id+' '+JSON.stringify(result))
      assert.equal(result.err,0);assert(result.w<box.width*dpr*.35&&result.h<=23*dpr)
   }
   const [id,x,y]=active.find(v=>v[0]==='iron')
   const overlap=await p.evaluate(([x,y])=>qah7.overlap('study',x,y),[x,y])
   assert.deepEqual(overlap,[id,id])
   await p.mouse.move(box.x+x,box.y+y);await p.waitForTimeout(150)
   assert.equal((await p.evaluate(()=>qah7.hover())).id,id)
   if(opt.PREVIEW)await p.screenshot({path:path.join(folder,'hover7.png')})
   await p.evaluate(()=>qah7.capture=true)
   await p.mouse.down();await p.mouse.up()
   assert.equal(await p.evaluate(()=>qah7.opened),id)
   await p.mouse.down();await p.mouse.move(box.x+x+91,box.y+y+34,{steps:10})
   await p.waitForTimeout(120)
   const drag=await p.evaluate(()=>qah7.hover())
   assert(!drag.shown&&!drag.full&&!drag.id)
   await p.mouse.up();await p.waitForTimeout(120)
   assert.equal((await p.evaluate(()=>qah7.hover())).id,id)
   await p.mouse.move(2,2);await p.waitForTimeout(120)
   const left=await p.evaluate(()=>qah7.hover())
   assert(!left.id&&!left.shown&&!left.full)
   await p.locator('#yd-book').click()
   await p.locator('#yd-back:visible').first().click()
   await p.waitForSelector('#office-map39:not([aria-busy])')
   await p.waitForTimeout(210)
   const resumed=await p.evaluate(()=>{const a=qah7.points().find(n=>n[0]==='iron');return qah7.stamp(a[1],a[2])})
   assert.equal(resumed.id,'iron');assert(resumed.shown&&!resumed.full);assert.equal(resumed.err,0)
   await p.keyboard.press('F8')
   const meter=p.locator('#office-timing5')
   await meter.waitFor({state:'visible'})
   const at=await p.evaluate(()=>qah7.points().find(n=>n[0]==='iron'))
   const panel=await map.boundingBox()
   await p.mouse.move(2,2)
   await p.mouse.move(panel.x+at[1],panel.y+at[2])
   await p.mouse.down()
   for(let j=1;j<=6;j++){
      await p.mouse.move(panel.x+at[1]+j*9,panel.y+at[2])
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   }
   await p.mouse.up()
   await p.waitForFunction(()=>document.querySelector('#office-timing5')?.innerText.includes('p95'))
   const t=await meter.innerText()
   console.log(t)
   assert.match(t,/(?:Mysz|Input) p95 \d+\.\d ms +(?:Podpis|Label) \d+\.\d ms/)
   assert.match(t,/(?:Kamera|Pan) p95 \d+\.\d ms +(?:Odstęp|Gap) \d+\.\d ms/)
   await p.keyboard.press('F8')
   assert.equal(await meter.count(),0)
   console.log('PASS',active.length,'desktop room labels, click-through, drag, leave, return')
},{gpu:true,context:{viewport:{width,height},hasTouch:false,isMobile:false,deviceScaleFactor:dpr}})
.then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,760));process.exit(1)})
