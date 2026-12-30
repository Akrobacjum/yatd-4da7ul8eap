'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {file,fixture}=require('./display6.cjs')
const source=fs.readFileSync(file,'utf8'),base=require('../hover8.cjs').before(source)
const out=path.join(__dirname,'../out/rc10')
fs.mkdirSync(out,{recursive:true})
// The RC8 balance archive predates this style fix. New builds already
// include it during validation, and must still round-trip losslessly.
const prior=sha(base)
if(sha(source)==='c5edb35452b3b05ded74db83651318301b39d071a90092fcc781724e0cec87a3')
 assert.equal(prior,'b15c0f382f223fc4d9431a6c31a27bb178063519b0818d3c1c9c75a6085da5cc')
assert.equal(Buffer.byteLength(source)-Buffer.byteLength(base),187)
assert.equal(require('../hover8.cjs')(base),source)
const results={prior,final:sha(source),difference:source.length-base.length}
let html=fixture(source)
html=once(html,' function open(n){',` function open(n){
    if(window.capture8){capture8.push(n.id);return}`)
async function test(desktop){
 const width=desktop?1920:411,height=desktop?1080:692
 await run(html,async p=>{
   await p.evaluate(()=>startDesk6())
   await p.waitForFunction(()=>window.office6&&window.v3stats?.scene==='office')
   await p.evaluate(()=>{office6.frame(true);window.capture8=[]})
   await p.waitForTimeout(600)
   const nav=p.locator('.estate-door39:visible')
   const n=await nav.count()
   assert(n>0)
   if(desktop)assert.equal(n,6)
   for(let j=0;j<n;j++){
     const target=nav.nth(j)
     const css=await target.evaluate(b=>[b.style.filter,b.style.willChange,b.style.transition,getComputedStyle(b).pointerEvents,b.tabIndex])
     assert.notEqual(css[3],'none')
     assert(css[4]>=0)
     if(!desktop){assert.equal(css[1],'');continue}
     assert.equal(css[0],'none');assert.equal(css[1],'transform')
     const rect=await target.boundingBox()
     const x=rect.x+rect.width/2,y=rect.y+rect.height/2
     await p.mouse.move(x,y)
     assert(await target.evaluate(b=>b.matches(':hover')&&getComputedStyle(b).filter==='none'))
     await p.mouse.click(x,y)
     await target.focus()
     await p.keyboard.press('Enter')
     const events=await p.evaluate(()=>capture8.splice(0))
     assert.equal(events.length,2)
     assert.equal(events[0],events[1])
   }
   if(desktop){
      const b=await nav.first().boundingBox()
      await p.mouse.move(b.x+5,b.y+5);await p.mouse.down()
      await p.mouse.move(b.x+107,b.y+45,{steps:10});await p.mouse.up()
      assert.deepEqual(await p.evaluate(()=>capture8),[])
   }
   console.log('PASS',desktop?'desktop mouse, focus, keyboard, drag':'mobile styles preserved',n)
 },{gpu:true,context:{viewport:{width,height},hasTouch:!desktop,isMobile:!desktop,deviceScaleFactor:1}})
}
test(true).then(()=>test(false)).then(()=>{
 fs.writeFileSync(path.join(out,'overlay8.json'),JSON.stringify(results,null,2))
 console.log('PASS before/after identity',results)
 process.exit(0)
},e=>{console.error(e.stack.slice(0,760));process.exit(1)})
