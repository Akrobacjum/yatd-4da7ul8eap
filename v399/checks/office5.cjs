'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const folder=path.join(__dirname,'../out/rc5')
fs.mkdirSync(folder,{recursive:true})
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8')
let s=once(html,'window.__yatd = new Proxy(yatd,',`window.maxDesk5=()=>{
 const p=ydReadProfile(false)
 ydLaunched=true;ydNoticeShown=true;ydTourOffered=true;
 p.halls=ydHallPlans.map(h=>h.theme)
 p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
 p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
 p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
 ydSaveProfile(p,false);setGfxMode('ultra');ydOffice(document.getElementById('card'))
}; window.__yatd = new Proxy(yatd,`)
s=once(s,' canvas.getCamera39=()=>',`window.track5={
   info:()=>[nodes.length,painters5.length,!!running399,canvas.dataset.rig399,sheets399.size,canvas.width,canvas.height,k,dx,dy,engineV3.gl.getError()],
   fail:()=>painters5[0].worker.onerror({preventDefault(){}}),
   show:()=>{window.renders5=0;frameOffice39(true)}
 }; canvas.getCamera39=()=>`)
s=once(s,'    const draw=[],voices=[],t=still39?0:time39;',`    window.renders5++;
    const draw=[],voices=[],t=still39?0:time39;`)
run(s,async p=>{
 await p.evaluate(()=>maxDesk5())
 await p.waitForFunction(()=>window.track5&&window.v3stats?.scene==='office'&&track5.info()[3]==='worker')
 await p.evaluate(()=>track5.show())
 await p.waitForTimeout(500)
 const init=await p.evaluate(()=>track5.info())
 console.log('ready',init)
 assert.equal(init[0],28);assert.equal(init[1],4);assert(init[2]);assert.equal(init[10],0)
 assert.equal(await p.locator('#office-timing5').count(),0)
 const move=await p.evaluate(()=>{
    const map=document.getElementById('office-map39')
    const n=window.renders5
    for(let i=0;i<60;i++)map.dispatchEvent(new WheelEvent('wheel',{deltaY:110,clientX:560,clientY:314,cancelable:true}))
    return window.renders5-n
 })
 assert.equal(move,0)
 const el=p.locator('#office-map39'),box=await el.boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+132,y-65,{steps:10});await p.mouse.up()
 await p.waitForTimeout(220)
 const after=await p.evaluate(()=>track5.info())
 console.log('drag',after);assert(Math.abs(after[8])>=100)
 await p.mouse.wheel(0,180);await p.waitForTimeout(250)
 const home=await p.evaluate(()=>track5.info())
 assert.equal(home[8],0);assert.equal(home[9],0);assert.equal(home[7],init[7])
 await p.keyboard.press('F8')
 await p.waitForFunction(()=>document.querySelector('#office-timing5')?.innerText.includes('p95'))
 const text=await p.locator('#office-timing5').innerText()
 console.log(text);assert(text.includes('Pozy postaci'));assert(!/NaN|Infinity| 0\/s/.test(text))
 await p.screenshot({path:path.join(folder,'timing5.png')})
 await p.keyboard.press('F8')
 assert.equal(await p.locator('#office-timing5').count(),0)
 await p.evaluate(()=>track5.fail())
 await p.waitForTimeout(450)
 const local=await p.evaluate(()=>track5.info())
 assert.equal(local[1],0);assert.equal(local[2],false);assert.equal(local[3],'local');assert.equal(local[4],0);assert.equal(local[10],0)
 assert.deepEqual(local.slice(5,10),init.slice(5,10))
 console.log('PASS pan, wheel limit, timing, worker fallback',local)
},{gpu:true,init:()=>Object.defineProperty(navigator,'hardwareConcurrency',{value:16}),context:{viewport:{width:1600,height:900},hasTouch:false,isMobile:false,deviceScaleFactor:1}})
.then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,740));process.exit(1)})
