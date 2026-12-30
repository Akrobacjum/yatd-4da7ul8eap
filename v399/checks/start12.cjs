'use strict'
// Play the actual UI offline. Read-only game hooks locate a legal tile and
// inspect readiness. All purchases, guide steps and save actions use controls.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,sha}=require('./harness.cjs')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8')
// --research additionally follows Expansion > Research > Snare, then starts
// a new campaign. Give this fixture enough crowns for the 20-crown project.
const research=process.argv.includes('--research')
function migrated(coins=12){
  if(localStorage.getItem('test12-seeded'))return
  localStorage.setItem('test12-seeded','1')
  localStorage.setItem('yatd-tab','deck')
  localStorage.setItem('yatd12-ui',JSON.stringify({trayBuild:false,speed:1,hintOpen:false}))
  localStorage.setItem('yatd-office-tour-v1','done')
  localStorage.setItem('yatd-notice-v1','0.39.8')
  localStorage.setItem('yatd-news-v1','0.39.8')
  localStorage.setItem('yatd-office-v1',JSON.stringify({
    progressVersion:2,runs:1,coins,identity:{nick:'Test12',frame:0,avatar:0},
    owned:['spikes','arrows','goblin','loot','crate','archer','creak'],
    halls:['steel','iron','green','armory','chronicle'],
    workshop:{levels:{archer:2,creak:2},rooms:{steel:2,iron:2,green:1,armory:1}}
  }))
}
async function play(p,old){
 const click=async selector=>{
   const button=p.locator(selector)
   if(old)await button.click()
   else await button.tap()
 }
 const state=()=>p.evaluate(()=>{
  const g=window.__yatd,d=document.querySelector('#drawer-body'),r=g.run
  return {phase:g.fl.phase,started:g.userStarted,modal:g.modalKind,paused:g.paused,
    build:g.trayIsOpen(),expanded:document.querySelector('#tray-toggle').getAttribute('aria-expanded'),ready:!d.inert&&d.offsetHeight>0,
    tray:g.TRAY.k,pitch:g.VIEW.p,id:r.id,wave:r.wave,tut:r.tut,mode:r.yd?.mode,coins:g.fl.essence,items:g.fl.items.size,
    spikes:[...g.fl.items.values()].filter(i=>i.type==='spikes').length,clock:g.fl.time,
    remembered:JSON.parse(localStorage.getItem('yatd12-ui')||'{}').trayBuild}
 })
 const enter=async()=>{
   await p.waitForFunction(()=>window.__yatd?.userStarted&&!document.querySelector('#gh-boot391')&&!__yatd.modalKind)
   const s=await state()
   assert.equal(s.phase,'build');assert.equal(s.wave,1);assert.equal(s.clock,0);assert.equal(s.paused,false)
   return s
 }
 const checkOpen=async s=>{
   assert.deepEqual([s.build,s.expanded,s.tray,s.ready,s.pitch],[true,'true',1,true,55])
   assert.equal(s.spikes,1)
   assert(await p.locator('#item-spikes').isVisible())
 }
 const office=async news=>{
   await click('#yd-start:enabled')
   if(news)await click('#yd-news-go')
   if(news&&research){
     await click('#of-sites-list')
     await click('#of-research')
     await click('[data-node="snare"]')
     const buy=p.locator('#ux39-buy:enabled')
     await buy.waitFor({state:'visible'})
     await buy.focus()
     await p.keyboard.down('Enter')
     try{await p.waitForFunction(()=>JSON.parse(localStorage.getItem('yatd-office-v1')).owned.includes('snare'),undefined,{timeout:10000})}
     finally{await p.keyboard.up('Enter')}
     await click('#yd-back')
     await click('#yd-back')
   }
   await click('#of-study')
   await p.locator('#yd-setup').waitFor({state:'visible'})
 }
 const reload=async()=>{
   await p.reload({waitUntil:'domcontentloaded',timeout:90000})
   await office(false)
 }
 if(old){
   await office(true)
   await click('#yd-setup')
   await click('#yd-classic')
   await click('#yd-begin')
 }else{
   await click('#yd-start:enabled')
   await click('#yd-welcome-go')
 }
 const before=await enter()
 console.log('Entered',old?'migrated':'fresh',JSON.stringify({...before,id:undefined}))
 await checkOpen(before)
 if(old&&research)assert(await p.evaluate(()=>__yatd.run.unlocked.has('snare')))
 if(old){assert.equal(before.tut,-1);assert.equal(before.mode,'classic');assert.equal(before.remembered,false)}
 else {assert.equal(before.tut,0);assert.equal(await p.locator('#coach .skip:visible').count(),1)}
 await click('#item-spikes')
 await p.waitForFunction(()=>__yatd.selected==='spikes'&&(!__yatd.run.tutorial||__yatd.run.tut===1))
 const pt=await p.evaluate(()=>{
   const g=__yatd,rect=document.querySelector('#cv').getBoundingClientRect()
   for(const [x,y] of g.shortestPath()){
     if(!g.canPlace('spikes',x,y))continue
     const [a,b]=g.OXY,px=g.tileScreen(x+.5,y+.5)
     const cx=px.x+a+rect.left,cy=px.y+b+rect.top
     if(document.elementFromPoint(cx,cy)?.id==='cv')return {x:cx,y:cy}
   }
 })
 assert(pt,'no visible legal tile')
 if(old)await p.mouse.click(pt.x,pt.y)
 else await p.touchscreen.tap(pt.x,pt.y)
 await p.waitForFunction(()=>[...__yatd.fl.items.values()].filter(it=>it.type==='spikes').length===2)
 const after=await state()
 assert.equal(after.coins,before.coins-4);assert.equal(after.clock,0)
 if(!old){
   const eq=p.locator('#coach .equation399')
   await eq.waitFor({state:'visible'})
   assert.equal(await eq.textContent(),'Groza × Chciwość × Combo = Esencja')
   await click('#btn-action')
   await p.waitForFunction(()=>__yatd.fl.phase==='raid'||document.querySelector('#unspent-go'))
   if(await p.locator('#unspent-go').isVisible())await click('#unspent-go')
   await p.waitForFunction(()=>__yatd.fl.phase==='raid'&&!__yatd.trayIsOpen())
   return {fresh:true,guide:'spikes, placement, formula, wave'}
 }
 if(research)return {migrated:true,research:'snare',placement:'spikes'}
 await click('#tray-toggle')
 await p.waitForFunction(()=>__yatd.VIEW.p===30&&__yatd.TRAY.k===0)
 assert.equal((await state()).remembered,false)
 await reload()
 await click('#yd-setup');await click('#yd-begin');await click('#yd-cancel')
 await click('#start-continue:enabled')
 const restored=await enter()
 assert.equal(restored.id,after.id)
 assert.equal(restored.spikes,2);assert.equal(restored.coins,after.coins);assert.equal(restored.build,false)
 await p.waitForFunction(()=>__yatd.VIEW.p===30&&__yatd.TRAY.k===0)
 await reload()
 await click('#yd-setup');await click('#yd-auto');await click('#yd-begin');await click('#yd-confirm')
 const again=await enter()
 assert.notEqual(again.id,after.id)
 assert.equal(again.coins,before.coins);assert.equal(again.mode,'auto')
 await checkOpen(again)
 return {migrated:true,replaceCancelled:true,resumeFolded:true,newBuildOpen:true,modes:['classic','auto']}
}
async function main(){
 for(const old of [false,true]){
   if(process.argv.includes(old?'--fresh':'--migrated')||(!old&&research))continue
   const seed=research?'('+migrated.toString()+')(75)':migrated
   const response=await probe(html,p=>play(p,old),{gpu:true,init:old?seed:undefined,context:{
     viewport:{width:old?1100:410,height:old?680:700},isMobile:!old,hasTouch:!old
   }})
   console.log('PASS start12',JSON.stringify(response))
 }
 console.log('Tested',sha(html))
}
main().catch(e=>{console.error(e.stack.slice(0,1250));process.exitCode=1})
