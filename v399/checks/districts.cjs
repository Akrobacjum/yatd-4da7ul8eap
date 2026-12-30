'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const mod=require('../districts.cjs')
const out=path.join(__dirname,'../out/layout3')
const lang=process.argv.includes('--en')?'en':'pl'
fs.mkdirSync(out,{recursive:true})
function validate(model,owned){
 const {nodes,links}=model
 const names=new Set(['study','memory',...owned])
 assert.equal(nodes.length,names.size)
 assert.equal(links.length,nodes.length-1)
 const used=new Set()
 for(const n of nodes){
   assert(names.delete(n.id),'duplicate hall '+n.id)
   const pos=n.u+','+n.v
   assert(!used.has(pos),'overlapping halls '+pos);used.add(pos)
 }
 const reached=new Set(['study'])
 for(const {parent,item} of links){
   assert(reached.has(parent.id)&&!reached.has(item.id),'detached '+item.id)
   assert.equal(item.v-parent.v,1)
   assert.equal(Math.abs(item.u-parent.u),1)
   if(item.id==='chronicle')assert.equal(parent.id,'memory')
   reached.add(item.id)
 }
}
function combinations(plans,base){
 const extra=plans.filter(h=>!base.includes(h.theme)).map(h=>h.theme)
 for(let bits=0;bits<2**extra.length;bits++){
   const owned=[...base,...extra.filter((id,i)=>bits&(1<<i))]
   validate(mod.routes(plans,owned,true),owned)
 }
 for(const extraHall of extra){
   const owned=[...base,...extra.filter(id=>id!==extraHall)]
   const current=mod.routes(plans,owned,true)
   const view=mod.routes(plans,[...owned,extraHall],true,extraHall)
   for(const node of current.nodes)assert.deepEqual(node,view.nodes.find(n=>n.id===node.id))
 }
 for(const hall of plans)validate(mod.routes(plans,[hall.theme],true),[hall.theme])
 console.log('PASS layouts',2**extra.length)
}
function access(){
 const all=ydHallPlans.map(h=>h.theme)
 window.districtQA={
   plans:ydHallPlans.map(({theme,wing,room,name,price})=>({theme,wing,room,name,price})),
   legacy(){
     // Unsplit 0.39.8 permits, including the sixth page of the archive.
     const owned=[...YD_BASIC,'spikes','arrows','goblin','loot','crate','cage','g_calendar']
     const old={progressVersion:2,coins:31,owned,halls:['steel','iron','green','armory','hoard','album','chronicle'],
       workshop:{rooms:{iron:1,armory:2},levels:{cage:1}}}
     ydProfiles.clear();localStorage.setItem(ydOfficeKey(false),JSON.stringify(old))
     ydOffice(document.getElementById('card'),{room:'archive-5'})
     const p=ydReadProfile(false)
     return {halls:p.halls,coins:p.coins,cage:p.owned.includes('cage')}
   },
   profile(full,focus){
     const p=ydReadProfile(false)
     if(full){
       p.halls=[...all].reverse()
       p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
       p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
       p.workshop.rooms=Object.fromEntries(all.map(t=>[t,3]))
       ydSaveProfile(p,false)
     }
     ydOffice(document.getElementById('card'),focus?{room:focus}:null)
     return p.halls
   },
   guest(){
     const d=document.createElement('dialog')
     d.id='yf-office-window';document.getElementById('card').append(d);d.showModal()
     ydOffice(d,null,{nick:'Visitor QA',office:{owned:YD_STOCK.map(v=>v.id),halls:all},topUses:[]})
   }
 }
}
async function main(){
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 assert(html.includes("JSON.stringify(['districts',pitch,"))
 const anchor='  const yatd = { longDoc:'
 html=once(html,anchor,'('+access.toString()+')();\n'+anchor)
 html=once(html,' source.aim39=aim39;',` canvas.geometryQA=()=>({w,h,k,ox,oy,nodes:nodes.map(n=>({id:n.id,name:n.name,u:n.u,v:n.v,x:n.X,y:n.Y,box:n.box})),links:links.map(e=>[e.parent.id,e.item.id])});
 source.aim39=aim39;`)
 const result=await run(html,async p=>{
   const shot=(what)=>p.screenshot({path:path.join(out,lang+'-'+what+'.png')})
   async function ready(visit=false){
     const id=visit?'#yf-office-map39':'#office-map39'
     await p.waitForFunction(id=>{const b=document.querySelector(id);return b&&!b.hasAttribute('aria-busy')&&b.getCamera39&&!b.getCamera39().moving},id,{timeout:55000})
     await p.waitForTimeout(210)
     const b=p.locator(id)
     const shape=await b.evaluate(el=>el.geometryQA())
     console.log('ready',id,shape.nodes.length)
     fs.writeFileSync(path.join(out,lang+'-'+(visit?'visit':shape.nodes.length)+'.json'),JSON.stringify(shape))
     return b
   }
   const plans=await p.evaluate(()=>districtQA.plans)
   const profile=await p.evaluate(()=>districtQA.profile(false))
   console.log('free',profile)
   const buttons=async()=>{
     const errors=await p.evaluate(()=>{
       const boxes=[...document.querySelectorAll('#card .estate-door39:not([hidden])')].filter(b=>b.offsetWidth>0&&!b.closest('[inert]')).map(b=>({id:b.id,r:b.getBoundingClientRect(),art:b.parentElement.getBoundingClientRect()}))
       return boxes.flatMap(({id,r,art},i)=>{
         const bad=[]
         if(r.left<art.left-1||r.top<art.top-1||r.right>art.right+1||r.bottom>art.bottom+1)bad.push(id+' clipped')
         for(const {id:other,r:q} of boxes.slice(0,i))if(id.startsWith('yf-')===other.startsWith('yf-')&&r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)bad.push(id+' x '+other)
         return bad
       })
     })
     assert.deepEqual(errors,[])
   }
   const focus=async (id,visit=false)=>{
     const map=visit?'#yf-office-map39':'#office-map39'
     await p.waitForFunction(([map,id])=>{const c=document.querySelector(map)?.getCamera39?.();return c&&c.focus===id&&!c.moving},[map,id],{timeout:14000})
   }
   const mobile=async(b,what)=>{
     for(const [width,height] of [[390,844],[320,568],[844,390]]){
       await p.setViewportSize({width,height})
       await p.waitForTimeout(140);await b.press('Home');await p.waitForTimeout(130);await buttons()
       await shot(what+'-'+width);await b.press('0');await p.waitForTimeout(130);await buttons()
       if(width===390)await shot(what+'-fit390')
     }
     await p.setViewportSize({width:1366,height:810})
     await p.waitForTimeout(170);await b.press('Home')
   }
   let b=await ready()
   await buttons();await shot('start')
   await b.press('0');await shot('start-fit')
   await mobile(b,'start')
   await p.locator('#of-sites-list').click()
   await p.locator('[data-hall="chronicle"]').click()
   await p.waitForFunction(()=>document.querySelector('#office-map39')?.dataset.plan==='chronicle')
   await shot('permit')
   await p.locator('#yd-back').click();await p.locator('#yd-back').click()
   await p.evaluate(()=>districtQA.profile(true))
   b=await ready()
   await buttons();await shot('full')
   await b.press('0');await buttons();await shot('full-fit')
   await mobile(b,'full')
   await p.locator('#of-study').click();await focus('study')
   await p.locator('#office-memory39').click();await focus('memory')
   await p.locator('.office-walk39 [data-target="chronicle"]').click();await focus('chronicle')
   await shot('chronicle')
   await p.locator('.office-walk39 [data-target="memory"]').click();await focus('memory')
   await p.locator('#yd-back').click();await focus(null)
   // The old office passes a wing-page key, not the current node index.
   const legacy=plans.find(h=>h.theme==='chronicle').room
   await p.evaluate(old=>districtQA.profile(false,old),legacy)
   b=await ready();await focus('chronicle')
   await p.locator('#yd-back').click();await focus(null)
   await p.evaluate(()=>districtQA.guest());b=await ready(true)
   await b.press('0');await buttons();await shot('visit-fit')
   await p.locator('#yf-memory391').click();await focus('memory',true)
   await p.locator('#yf-office-window [data-target="chronicle"]').click();await focus('chronicle',true)
   await shot('visit-chronicle')
   await p.locator('#yf-office-window [data-target="memory"]').click();await focus('memory',true)
   await p.locator('#yf-leave').click();await focus(null)
   const saved=await p.evaluate(()=>districtQA.legacy())
   assert(saved.cage&&saved.halls.includes('cells')&&saved.halls.includes('chronicle')&&saved.coins===31)
   await ready();await focus('chronicle')
   await p.locator('.office-walk39 [data-target="memory"]').click();await focus('memory')
   await shot('legacy-memory')
   if(lang==='pl')combinations(plans,profile)
   return {plans:plans.length}
 },{gpu:true,context:{viewport:{width:1366,height:810},deviceScaleFactor:1,isMobile:false,hasTouch:false,reducedMotion:'reduce'},init:lang==='en'?()=>localStorage.setItem('yatd-lang','en'):undefined})
 console.log('PASS',result.output)
}
main().catch(e=>{console.error(e.stack?.slice(0,1250));process.exitCode=1})
