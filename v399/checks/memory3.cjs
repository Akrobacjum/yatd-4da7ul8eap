'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const out=path.join(__dirname,'../out/layout3')
const lang=process.argv.includes('--en')?'en':'pl'
fs.mkdirSync(out,{recursive:true})
function openMemoryQA(full){
 const card=document.getElementById('card')
 if(full){
   const at=Date.UTC(2026,11,30),boss=Object.keys(YD_BOSSES)[0]
   localStorage.setItem(YD_MEMORY_KEY,JSON.stringify({
     bosses:{[boss]:{n:3,wave:5,by:'goblin',at}},
     back:{type:'warrior',nm:'Wilhelm',times:4,wave:8,lvl:6,at},
     thief:{type:'thief',nm:'Hildegarda',n:11,wave:9,lvl:8,at},
     monster:{type:'goblin',lvl:3,n:17,wave:9,at}
   }))
   const p=ydReadProfile(false)
   p.collection.placements={goblin:200,banshee:81,bridgetroll:78,arrows:73}
   ydSaveProfile(p,false)
 }
 ydOffice(card,{room:'memory'})
 return Object.fromEntries(Object.entries(YD_MEMORY).map(([id,e])=>[id,[e.name,e.desc,...ydMemoryLines(id)]]))
}
async function main(){
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 assert(html.includes("JSON.stringify(['districts',pitch,"))
 assert(html.includes('id="memory399"'))
 const anchor='  const yatd = { longDoc:'
 html=once(html,anchor,'window.memoryQA='+openMemoryQA.toString()+';\n'+anchor)
 await run(html,async p=>{
   const shot=what=>p.screenshot({path:path.join(out,'memory-'+lang+'-'+what+'.png')})
   const ready=async()=>{
     await p.waitForFunction(()=>{const el=document.querySelector('#office-map39');return el&&!el.hasAttribute('aria-busy')&&el.getCamera39().focus==='memory'&&!el.getCamera39().moving},null,{timeout:35000})
   }
   for(const full of [false,true]){
     const content=await p.evaluate(full=>memoryQA(full),full)
     await ready()
     const locator=p.locator('.memory-grid399')
     assert.equal(await locator.locator('.memory-case399').count(),6)
     assert.equal(await locator.locator('#of-chronicle').count(),+full)
     assert.equal(await locator.locator('.memory-top399').count(),full?4:0)
     for(const [id,lines] of Object.entries(content)){
       const tile=locator.locator('#of-item-'+id)
       const text=await tile.textContent()
       assert.equal(await tile.locator('.memory-pic399').count(),1)
       for(const line of lines)assert(text.includes(line),id+' missing '+line)
     }
     for(const [width,height] of [[1366,810],[390,844],[320,568],[844,390],[640,320]]){
       await p.setViewportSize({width,height})
       await p.waitForTimeout(210)
       const layout=await locator.evaluate(grid=>{
         const side=grid.parentElement
         side.scrollTop=0
         const overflow=[side,grid,...grid.querySelectorAll('article,p,button,.memory-title399')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.className)
         return {width:side.clientWidth,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,overflow}
       })
       assert.deepEqual(layout.overflow,[],JSON.stringify({lang,width,layout}))
       if(width===1366)assert.equal(layout.columns,2)
       await shot((full?'filled':'empty')+'-'+width)
       if(width===320||width===390){
         await locator.locator('#of-daily').scrollIntoViewIfNeeded()
         await shot((full?'filled':'empty')+'-'+width+'-end')
       }
       console.log('PASS',lang,full,width,layout)
     }
     await p.setViewportSize({width:1366,height:810})
     if(full){
       await locator.locator('#of-chronicle').click()
       await p.locator('#card[data-page=chronicle] .ch-body').waitFor()
       assert((await p.locator('.ch-body').textContent()).includes('×3'))
       await p.locator('#yd-back').click();await ready()
       assert.equal(await p.evaluate(()=>document.activeElement.id),'of-chronicle')
     }
     await locator.locator('#of-daily').click()
     await p.locator('#card[data-page=daily]').waitFor()
     await p.locator('#yd-back').click();await ready()
     assert.equal(await p.evaluate(()=>document.activeElement.id),'of-daily')
   }
 },{gpu:true,context:{viewport:{width:1366,height:810},deviceScaleFactor:1,isMobile:false,hasTouch:false,reducedMotion:'reduce'},init:lang==='en'?()=>localStorage.setItem('yatd-lang','en'):undefined})
 console.log('PASS actions')
}
main().catch(e=>{console.error(e.stack?.slice(0,1250));process.exitCode=1})
