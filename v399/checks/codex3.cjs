'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const out=path.join(__dirname,'../out/layout3')
const lang=process.argv.includes('--en')?'en':'pl'
fs.mkdirSync(out,{recursive:true})
async function main(){
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 assert(html.includes('.copy89:only-child{grid-column:1/-1}'))
 const anchor='  const yatd = { longDoc:'
 html=once(html,anchor,"window.openCodexQA=()=>ydBook(document.getElementById('card'));\n"+anchor)
 await run(html,async p=>{
   await p.evaluate(()=>openCodexQA())
   for(const [width,height] of [[1366,810],[1024,768],[390,844],[320,568],[844,390]]){
     await p.setViewportSize({width,height})
     // Reproduce the reported desktop pane width regardless of OS DPI.
     const pane=await p.locator('.codex89').evaluate((box,exact)=>{
       if(exact)box.style.setProperty('width','757px','important')
       else box.style.removeProperty('width')
       return Math.round(box.getBoundingClientRect().width)
     },width===1024)
     if(width===1024)assert.equal(pane,757)
     const reports=[]
     for(let i=0;i<6;i++){
       await p.locator('#section-'+i).click()
       const report=await p.evaluate(async()=>{
         await document.fonts.ready
         await new Promise(resolve=>requestAnimationFrame(resolve))
         const entries=[...document.querySelectorAll('.leaf89')].filter(e=>e.clientWidth>0)
         const bad=[],plain=[]
         for(const e of entries){
           const copy=e.querySelector('.copy89'),art=e.querySelector('.yd-preview'),s=getComputedStyle(e)
           if(!copy)continue
           const avail=e.clientWidth-parseFloat(s.paddingRight)-parseFloat(s.paddingLeft)
           if(e.scrollWidth>e.clientWidth+1||copy.scrollWidth>copy.clientWidth+1)bad.push(copy.innerText.slice(0,35)+' overflow')
           if(!art){
             plain.push({name:copy.querySelector('strong').innerText,w:copy.clientWidth,avail})
             if(Math.abs(copy.clientWidth-avail)>1)bad.push(copy.innerText.slice(0,35)+' width '+copy.clientWidth+'/'+avail)
           }else if(!e.classList.contains('plate89')&&copy.getBoundingClientRect().left<art.getBoundingClientRect().right-1)bad.push('overlap')
         }
         return {bad,plain,total:entries.length}
       })
       reports.push(report)
       assert.deepEqual(report.bad,[],JSON.stringify({lang,width,i,bad:report.bad}))
       if(i===5){
         assert(report.plain.some(q=>q.name===(lang==='pl'?'Najpierw ogień, potem woda':'Fire, then water')))
         await p.screenshot({path:path.join(out,'codex-'+lang+'-'+width+'.png')})
         await p.locator('.yd-query').fill(lang==='pl'?'najpierw':'then')
         assert(await p.locator('.copy89:only-child:visible').count()>=2)
       }
     }
     console.log('PASS',lang,width,height,pane,reports.map(r=>[r.total,r.plain.length]),reports[5].plain[0])
   }
 },{context:{viewport:{width:1366,height:810},deviceScaleFactor:1,isMobile:false,hasTouch:false},init:lang==='en'?()=>localStorage.setItem('yatd-lang','en'):undefined})
}
main().catch(e=>{console.error(e.stack?.slice(0,1250));process.exitCode=1})
