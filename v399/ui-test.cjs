
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once}=require('../sim399/harness.cjs')
async function test(){
 const p=ydReadProfile(!!YD.demo);p.coins=1000;ydSaveProfile(p,!!YD.demo)
 const el=document.querySelector('#overlay');el.classList.add('home');el.hidden=false;
 const card=document.querySelector('#card');ydTech(card,'spikes');
 const g=ydStore();return {projects:g.projects.length,halls:g.halls,work:g.workshop?.rooms,arcs:YD_RESEARCH.flatMap(g=>g.nodes).flatMap(n=>n.parents).length}
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
 html=once(html,'  const yatd = { longDoc:','window.ui399='+test.toString()+';\n  const yatd = { longDoc:')
 const h=await probe(html,async p=>{
   p.setDefaultTimeout(4500);console.log(await p.evaluate(()=>ui399()))
   await p.waitForTimeout(300)
   const log=[]
   for(const [width,height] of [[411,692],[320,568],[844,390],[1366,768]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(140)
    let sizes=[]
    for(const name of ['spikes','lucznik','Gardziel','List gończy']){
     if(name!=='spikes'){
       await p.locator('#change-hall399').click()
       await p.locator('.rooms399 input').fill(name)
       await p.locator('.hallList399 button').first().click()
     }
     const field=await p.evaluate(()=>{
      const nodes=Array.from(document.querySelectorAll('.ux39-node')),selection=nodes.find(b=>b.getAttribute('aria-pressed')==='true')
      const r=selection.getBoundingClientRect(),box=document.querySelector('.ux39-field').getBoundingClientRect();
      const clipped=nodes.filter(b=>{const t=b.getBoundingClientRect();return t.left<box.left-.1||t.right>box.right+.1||t.top<box.top-.1||t.bottom>box.bottom+.1}).length
      const bar=document.querySelector('.switch399').getBoundingClientRect(),buy=document.querySelector('.research-dock39').getBoundingClientRect()
      return {id:selection.dataset.node,w:r.width,h:r.height,clipped,bar:bar.bottom,bottom:buy.bottom,nodes:nodes.length,order:buy.top>=bar.bottom-1&&bar.top>=box.bottom-1,button:document.querySelector('.research-dock39').innerText}
     })
     if(width===411||field.clipped||field.bottom>height+1||!field.order)console.log(width,field)
     if(name==='lucznik')assert.equal(field.id,'archer')
     sizes.push([field.w,field.h].join('x'));log.push(field)
     if(name!=='List gończy'||width===320)await p.screenshot({path:`v399/out/study-${width}-${name.slice(0,3)}.png`})
     if(name==='List gończy'){await p.locator('#change-hall399').click();await p.locator('.rooms399 input').fill('kolce');await p.locator('.hallList399 button').first().click()}
    }
    assert.equal(new Set(sizes).size,1)
   }
   assert(log.every(q=>q.order&&!q.clipped&&q.bottom<=769&&q.w>0))
   return log.length
 })
 console.log('PASS',h.output)
})().catch(e=>{console.error(e.stack.slice(0,880));process.exitCode=1})

