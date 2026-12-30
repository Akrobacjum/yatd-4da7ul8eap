'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const out=path.join(__dirname,'../out/levels4')
fs.mkdirSync(out,{recursive:true})
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8')
function openLevels4(){
   const p=ydReadProfile(false)
   p.coins=1000
   p.halls=ydHallPlans.map(h=>h.theme)
   for(const g of YD_RESEARCH)p.workshop.rooms[g.theme]=2
   ydSaveProfile(p,false)
   const el=document.querySelector('#overlay')
   el.classList.add('home');el.hidden=false
   window.branch4=i=>ydTech(document.querySelector('#card'),YD_RESEARCH[i].nodes[0].id)
   window.rank4=id=>ydResearch.get(id).depth
   return YD_RESEARCH.length
}
const html=once(src,'  const yatd = { longDoc:','window.openLevels4='+openLevels4.toString()+';\n  const yatd = { longDoc:')
async function check4(i){
  branch4(i)
  for(let f=0;f<3;f++)await new Promise(r=>requestAnimationFrame(r))
  const lines=[...document.querySelectorAll('.hall-level4')],nodes=[...document.querySelectorAll('.ux39-node')]
  const labels=lines.map(r=>r.querySelector('b').getBoundingClientRect())
  const rows=lines.map(r=>Number(r.dataset.hallLevel))
  const sizes=new Set(),problems=[]
  for(const node of nodes){
    const box=node.getBoundingClientRect(),level=rank4(node.dataset.node)
    const b=labels[rows.indexOf(level)]
    if(!b||Math.abs(b.y+b.height/2-box.y-box.height/2)>3||b.x<0||b.right>box.left+1||b.width<1||b.y<0||b.bottom>innerHeight)
       problems.push([node.dataset.node,level,b?.x,b?.right,box.x,b?.y,box.y])
    sizes.add([box.width,box.height].join('x'))
  }
  return {rows,problems,sizes:[...sizes],caption:lines[0]?.innerText,count:nodes.length}
}
async function inspect(lang){
 const {output}=await run(html,async p=>{
   const count=await p.evaluate(()=>openLevels4())
   assert.equal(count,20)
   let checked=0
   for(const [width,height] of [[1366,768],[390,844],[320,568],[640,320]]){
     await p.setViewportSize({width,height})
     const widths=new Set()
     for(let i=0;i<count;i++){
        const r=await p.evaluate(check4,i)
        if([0,19].includes(i)||r.problems.length)await p.screenshot({path:path.join(out,lang+'-'+width+'-'+i+'.png')})
        const msg=JSON.stringify({lang,width,i,r})
        assert.equal(r.problems.length,0,msg)
        assert.deepEqual(r.rows,[0,1,2,3],msg)
        if(width===1366)assert.match(r.caption,lang==='pl'?/Poz/ : /Hall/,msg)
        assert.equal(r.sizes.length,1,msg)
        widths.add(r.sizes[0])
        checked++
     }
     console.log(lang,width,count,[...widths])
     assert.equal(widths.size,1)
   }
   return checked
 },{init:lang==='pl'?()=>localStorage.setItem('yatd-lang','pl'):()=>localStorage.setItem('yatd-lang','en')})
 console.log(lang,output)
}
;(async()=>{await inspect('pl');await inspect('en');console.log('PASS hall levels')})()
.then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,840));process.exit(1)})
