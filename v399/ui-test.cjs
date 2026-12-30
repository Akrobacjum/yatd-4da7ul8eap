
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once}=require('./checks/harness.cjs')
async function test(){
 const p=ydReadProfile(!!YD.demo);p.coins=1000;ydSaveProfile(p,!!YD.demo)
 const el=document.querySelector('#overlay');el.classList.add('home');el.hidden=false;
 const card=document.querySelector('#card');ydTech(card,'spikes');
 window.studyRow399=async level=>{
   const next=ydReadProfile(!!YD.demo);next.workshop.rooms.steel=level;ydSaveProfile(next,!!YD.demo);ydTech(card,'spikes');
   await new Promise(resolve=>requestAnimationFrame(resolve));
   return [...document.querySelectorAll('.ux39-node')].map(b=>({id:b.dataset.node,rank:ydResearch.get(b.dataset.node).depth,owned:next.owned.includes(b.dataset.node),dim:b.hasAttribute('data-required399'),gray:getComputedStyle(b.querySelector('canvas')).filter.includes('grayscale'),plate:getComputedStyle(b).getPropertyValue('--plate23').trim()}))
 }
 const g=ydStore();return {projects:g.projects.length,halls:g.halls,work:g.workshop?.rooms,arcs:YD_RESEARCH.flatMap(g=>g.nodes).flatMap(n=>n.parents).length}
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
 const out=process.env.UI_SHOTS||'v399/out'
 const en=process.argv.includes('--en')
 fs.mkdirSync(out,{recursive:true})
 html=once(html,'  const yatd = { longDoc:','window.ui399='+test.toString()+';\n  const yatd = { longDoc:')
 const h=await probe(html,async p=>{
   p.setDefaultTimeout(6500);console.log(await p.evaluate(()=>ui399()))
   await p.waitForTimeout(300)
   const log=[]
   for(const [width,height] of [[411,692],[320,568],[844,390],[1366,768],[640,320],[390,844]]){
    await p.setViewportSize({width,height})
    // Let the same ResizeObserver / frame cycle as on a rotated phone finish.
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))
    await p.locator('#change-hall399').click()
    await p.keyboard.press('Escape')
    await p.locator('.rooms399').waitFor({state:'hidden'})
    let sizes=[]
    const names=en?['spikes','archer','Gobl','skeleton']:['spikes','lucznik','Gardziel','List gończy']
    for(const name of names){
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
      const strip=document.querySelector('.strip399'),current=strip.querySelector('[aria-pressed=true]'),sr=strip.getBoundingClientRect(),cr=current.getBoundingClientRect()
      const top=document.querySelector('.sections399'),cuts=[...strip.children].filter(b=>b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1).length
      return {id:selection.dataset.node,w:r.width,h:r.height,clipped,bar:bar.bottom,bottom:buy.bottom,nodes:nodes.length,order:buy.top>=bar.bottom-1&&bar.top>=box.bottom-1,button:document.querySelector('.research-dock39').innerText,
        visible:cr.x>=sr.x-1&&cr.right<=sr.right+1&&sr.y>top.getBoundingClientRect().bottom&&strip.children.length===10&&top.children.length===2,cuts}
     })
     if(width===411||field.clipped||field.bottom>height+1||!field.order)console.log(width,field)
     if(name===names[1])assert.equal(field.id,'archer')
     sizes.push([field.w,field.h].join('x'));log.push(field)
     await p.screenshot({path:path.join(out,`study-${en?'en-':''}${width}-${name.slice(0,3)}.png`)})
     if(!field.visible||field.cuts||field.bottom>height+1)console.log('WARN',name,width,field)
     if(name===names[3]){await p.locator('#change-hall399').click();await p.locator('.rooms399 input').fill(en?'spikes':'kolce');await p.locator('.hallList399 button').first().click()}
    }
    assert.equal(new Set(sizes).size,1,width+'×'+height+' '+sizes.join(', '))
    const arrows=await p.locator('#trees-next399').isVisible()
    if(arrows){
      await p.locator('#trees-next399').click()
      await p.waitForFunction(()=>document.querySelector('.strip399').scrollLeft>5)
      await p.locator('#trees-prev399').click()
      await p.waitForFunction(()=>document.querySelector('.strip399').scrollLeft<1)
    }
    await p.locator('#tree-wing399-1').click()
    await p.locator('#tree-hall399-19').click()
    assert.equal(await p.locator('#tree-hall399-19').getAttribute('aria-pressed'),'true')
    await p.locator('#tree-wing399-0').click()
    assert.equal(await p.locator('[aria-pressed=true][data-node]').getAttribute('data-node'),'spikes')
    await p.locator('#tree-wing399-1').click()
    assert.equal(await p.locator('#tree-hall399-19').getAttribute('aria-pressed'),'true')
    await p.locator('#tree-wing399-0').click()
   }
   for(const rank of [0,1,2,3]){
     const states=await p.evaluate(k=>studyRow399(k),rank)
     assert.equal(states.length,10)
     for(const row of states){assert.equal(row.dim,!row.owned&&row.rank>rank);assert.equal(row.gray,row.dim);assert.equal(row.plate==='#19191f',row.dim)}
   }
   assert(log.every(q=>q.order&&!q.clipped&&q.bottom<=845&&q.w>0&&q.visible&&!q.cuts))
   return log.length
 },en?{init:()=>localStorage.setItem('yatd-lang','en')}:{})
 console.log('PASS',h.output)
})().catch(e=>{console.error(e.stack.slice(0,880));process.exitCode=1})
