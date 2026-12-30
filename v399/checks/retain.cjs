'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const args=process.argv.slice(2),label=args[1]||'retain',folder=path.join(__dirname,'../out/rc3')
fs.mkdirSync(folder,{recursive:true})
const code=fs.readFileSync(args[0]||'v399/out/game.html','utf8')
let s=once(code,'window.__yatd = new Proxy(yatd,',`window.deskOpen=()=>{
 const p=ydReadProfile(false)
 ydLaunched=true;ydNoticeShown=true;ydTourOffered=true;
 p.coins=2500;ydSaveProfile(p,false)
 ydOffice(document.getElementById('card'))
}
window.closeDesk3=()=>closeModal();
window.estateInfo=()=>[focusV3?.valid(),officeView39.get(document.getElementById('card')).frame,window.v3stats?.estateUploads,window.v3stats?.estateFrames,document.getElementById('card').dataset.page]
window.estateUpdate=()=>{const p=ydReadProfile(false);p.workshop.rooms.steel=1;p.coins=2300;ydSaveProfile(p,false)}
window.__yatd = new Proxy(yatd,`)
s=once(s,'async function populate(){\n    startPainter399();',`async function populate(){window.populations=(window.populations||0)+1;
    startPainter399();`)
s=once(s,' async function annex39(id,angle,state,valid){'.trim(),`async function annex39(id,angle,state,valid){(window.bakes??=[]).push(id);`)
run(s,async p=>{
 const wait=()=>p.waitForFunction(()=>document.querySelector('#office-map39:not([aria-busy])')?.getCamera39)
 const map=()=>p.evaluate(()=>{let o=document.querySelector('#office-map39');return [o===window.ref,window.populations,window.bakes.length,o?.getCamera39?.(),estateInfo()]})
 await p.evaluate(()=>deskOpen())
 await wait();await p.waitForTimeout(600)
 await p.evaluate(()=>{window.ref=document.querySelector('#office-map39');ref.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',shiftKey:true,bubbles:true}))})
 await p.waitForTimeout(200)
 const init=await map()
 console.log('ready',JSON.stringify(init))
 const coords=q=>[q.x,q.y,q.k]
 for(const id of ['yd-book','yd-store','yd-contracts','yd-pass','yd-book']){
  await p.locator('#'+id).click()
  await p.waitForTimeout(180)
  let stopped=await p.evaluate(()=>estateInfo())
  const back=p.locator('#yd-back:visible').first()
  await back.waitFor({timeout:4000})
  const resume=await p.evaluate(()=>{const t=performance.now();document.querySelector('#yd-back').click();return [performance.now()-t,!!document.querySelector('#office-map39[aria-busy]')]})
  await wait();await p.waitForTimeout(220)
  const q=await map()
  console.log(id,JSON.stringify({stopped,resume,q}))
  assert.equal(q[1],1);assert(q[0]);assert.equal(q[2],init[2]);assert.equal(resume[1],false)
  assert.deepEqual(coords(q[3]),coords(init[3]));assert.equal(q[4][0],true)
  assert(q[4][1]);assert.equal(stopped[1],null)
 }
 await p.locator('#of-sites-list').click();await p.waitForTimeout(820)
 for(let i=0;i<2;i++){
  await p.locator('#of-research').click()
  await p.waitForTimeout(170)
  if(i)await p.evaluate(()=>estateUpdate())
  await p.locator('#yd-back:visible').first().click();await wait();await p.waitForTimeout(750)
  const q=await map()
  console.log('tree',i,JSON.stringify(q),await p.evaluate(()=>bakes.slice(-1)))
  assert(q[0]);assert.equal(q[1],1);assert.equal(q[2],init[2]+i)
 }
 const rig=await p.evaluate(()=>ref.dataset.rig399)
 console.log('rig',rig)
 if(!process.env.NO_WORKER)assert.equal(rig,'worker')
 await p.evaluate(()=>closeDesk3())
 await p.waitForTimeout(100)
 const closed=await p.evaluate(()=>[estateInfo()[1],!!document.querySelector('#card').releaseOffice399])
 assert.deepEqual(closed,[null,false])
 console.log('PASS warm office')
},{init:process.env.NO_WORKER?()=>{window.Worker=undefined}:undefined,gpu:true,context:{viewport:{width:1440,height:840},isMobile:false,hasTouch:false,deviceScaleFactor:1}}).then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,720));process.exit(1)})
