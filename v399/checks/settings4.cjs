'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const out=path.join(__dirname,'../out/arch4')
fs.mkdirSync(out,{recursive:true})
let src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
assert(src.includes("label.id='yd-opt-reports'"),"Missing combined Data settings")
src=once(src,'window.__yatd = new Proxy(yatd,',`window.sheet4=ydOfficeSettings
window.play4=tab=>openModal({type:'settings',tab,back:'start'})
window.__yatd = new Proxy(yatd,`)
// Isolated profile, no connections, simulated availability of optional features.
src=once(src,'const ydPublicTests=()=>ydNativeReports||',"const ydPublicTests=()=>window.preview4||ydNativeReports||")
async function check(lang,touch){
 const tag=lang+'-'+(touch?'phone':'pc')
 const viewport=touch?{width:360,height:720}:{width:1450,height:840}
 await run(src,async p=>{
   p.setDefaultTimeout(7500)
   const click=selector=>touch?p.tap(selector):p.click(selector)
   const active=async id=>{
     assert.deepEqual(await p.locator('.yd-opt-nav button[aria-pressed=true]').evaluateAll(list=>list.map(x=>x.id)),['yd-opt-'+id])
     assert.deepEqual(await p.locator('.yd-opt-body>section:visible').evaluateAll(list=>list.map(x=>x.id)),['yd-options-'+id])
   }
   const done='.yd-settings>.row .primary'
   const fit=async()=>{
     const metrics=await p.locator('#yd-options-data').evaluate(el=>{
       const projected=el.getBoundingClientRect()
       const parent=el.parentElement.getBoundingClientRect()
       const nav=[...el.closest('.yd-settings').querySelectorAll('nav button')]
       return {left:el.scrollWidth-el.clientWidth,height:el.scrollHeight-el.clientHeight,
         clipped:Math.max(projected.bottom-parent.bottom,parent.top-projected.top),
         overflow:nav.filter(e=>e.scrollWidth-e.clientWidth>1).map(e=>e.textContent)}
     })
     console.log(tag,metrics)
     assert(metrics.left<=1&&metrics.clipped<=1)
     assert.deepEqual(metrics.overflow,[])
   }
   const dialog=async(trigger,id,back)=>{
     await click('#'+trigger)
     await p.waitForSelector('#'+id+'[open]')
     if(id==='yd-data-info')assert((await p.locator('#yd-data-info').textContent()).includes(lang==='pl'?'Ustawienia, Dane,':'Settings, Data,'))
     await click('#'+back)
     await p.waitForSelector('#'+id,{state:'detached'})
     await active('data')
     if(!touch)assert.equal(await p.evaluate(()=>document.activeElement?.id),trigger)
   }
   await p.evaluate(()=>window.sheet4())
   await active('display')
   const labels=await p.locator('.yd-opt-nav button').allTextContents()
   assert.deepEqual(labels,lang==='pl'?['Obraz','Dźwięk','Gra','Dane']:['Display','Sound','Play','Data'])
   await click('#yd-opt-data')
   await active('data')
   for(const id of ['yd-privacy','yd-active-time-39','yd-changelog','yd-reset-save'])
     assert.equal(await p.locator('#yd-options-data #'+id).count(),1)
   await fit()
   await p.screenshot({path:path.join(out,'settings-'+tag+'.png')})
   await dialog('yd-privacy','yd-data-info','yd-data-close')
   await dialog('yd-changelog','yd-changes','yd-changes-close')
   await dialog('yd-reset-save','yd-reset-window','yd-reset-cancel')
   for(const section of ['audio','game','display','reports']){
     await click('#yd-opt-'+section)
     await active(section==='reports'?'data':section)
   }
   await click(done)
   await p.waitForSelector('#yd-settings-window',{state:'detached'})
   if(touch)await p.setViewportSize({width:720,height:360})
   await p.evaluate(()=>{
     window.preview4=true
     window.ydArchiveHTML=()=>{throw Error('Archive game should not launch')}
     localStorage.setItem('yatd-cloud-v1',JSON.stringify({tag:'Test#2987',revision:1}))
     history.replaceState(null,'','#yd-options-reports')
     window.sheet4()
   })
   await active('data')
   for(const id of ['yd-share-tests','yd-archive','yd-delete-account'])assert.equal(await p.locator('#yd-options-data #'+id).count(),1)
   await fit()
   await p.screenshot({path:path.join(out,'settings-'+tag+'-full.png')})
   await dialog('yd-archive','yd-archive-window','yd-archive-back')
   await dialog('yd-reset-save','yd-reset-window','yd-reset-cancel')
   await click(done)
   await p.waitForSelector('#yd-settings-window',{state:'detached'})
   await p.evaluate(()=>{history.replaceState(null,'','#yd-opt-data');window.play4()})
   await active('data')
   await fit()
   await click('#yd-opt-audio')
   await active('audio')
   await click('#yd-opt-data')
   await active('data')
   await click(done)
   await p.waitForSelector('#yd-start:enabled')
 },{init:"localStorage.setItem('yatd-lang','"+lang+"')",context:{viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'}})
}
;(async()=>{
 for(const lang of ['pl','en'])for(const touch of [false,true])await check(lang,touch)
})().catch(err=>{console.error(err.stack?.slice(0,1200));process.exitCode=1})
