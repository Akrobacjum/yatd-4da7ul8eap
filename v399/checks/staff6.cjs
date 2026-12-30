'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {once}=require('./harness.cjs')
const html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8').replaceAll('\r\n','\n')
const origin=html.indexOf('/* Gloomheart 0.39 · The Toll · VII. 168×136.')
const start=html.indexOf('(() => {',origin),end=html.indexOf('/* Goblin Mytnik',start)
assert(origin>=0&&start>origin&&end>start,'missing V9 character painter')
assert(html.includes("heroJoint(id,'attack',.349,'',sex)")&&html.includes('paintClass(t,s.id,s.t,s.sex)')&&html.includes('paintClass(g,s.id,s.t,s.sex)'))
const capture=once(html.slice(start,end),'mageStaff399(x,y,m.angle,t);',
  'globalThis.grip6=[t,x,y,m.angle]; mageStaff399(x,y,m.angle,t);')
const source=once(capture+'\n})();','const heroIds=Object.freeze({',String.raw`
globalThis.staffProbe6=function(joint,t,x,y,a){
  // Render the actual weapon in isolation. Hair or the brim may occlude
  // the socket in a composite, especially on the anticipation frame.
  const X=joint.tip[0],Y=joint.tip[1],u=cos(a),v=sin(a);
  if(joint.x!==px(x)||joint.y!==px(y)||joint.axis!==a)throw Error('grip mismatch');
  set();pixels.fill(0);mageStaff399(x,y,a,t);
  const at=(s,w=0)=>pixels[(BASE+px(y+v*s+u*w))*W+CENTER+px(x+u*s-v*w)];
  if(pixels[(BASE+Y)*W+CENTER+X]!==glint)throw Error('spell socket and jewel diverged');
  for(let i=-19;i<=18;i++)if(!at(i))throw Error('gap in shaft or ferrule '+i);
  if(!at(33))throw Error('open crown');
  // Quantised purple facets have to follow the same axis above and
  // below the glint. Verify both ends of the gem, not only its centre.
  for(let i of [21,29]){
    if(![-.6,0,.6].some(w=>lilac.includes(at(i,w))))throw Error('bent crystal '+i)
  }
  for(let i=0;i<H;i++)if(pixels[i*W]||pixels[(i+1)*W-1])throw Error('staff touches horizontal crop')
}
const heroIds=Object.freeze({`)
function test(){
 const heroes=GHHeroes39,canvas=document.createElement('canvas')
 canvas.width=168;canvas.height=136
 const g=canvas.getContext('2d',{willReadFrequently:true})
 g.translate(84,124)
 globalThis.GHRender13={on:true}
 const cases={base:0,gestures:0,turns:0,bosses:0,collapse:0}
 for(const sex of ['m','f'])for(let tier=0;tier<=5;tier++){
   const variant={sex,tier}
   for(const [pose,rate] of Object.entries(heroes.clocks))for(let i=0;i<12;i++){
     const t=(i+.05)/rate,dir=i%2?1:-1
     const gestures=pose==='attack'||pose==='walk'?['','look','flee']:['']
     for(const intent of gestures){
       const j=heroes.heroJoint('mage',pose,t,intent,sex)
       try{
         globalThis.grip6=null
         if(!heroes.draw(g,'mage',0,0,{...variant,gesture399:intent},pose,t,dir))throw Error('missing mage')
         if(grip6?.[0]!==tier)throw Error('wrong staff tier')
         staffProbe6(j,...grip6)
       }catch(e){throw Error([sex,tier,pose,i,intent,e.message].join(' '))}
       if(intent)cases.gestures++;else cases.base++
     }
     if(pose==='attack'){
       heroes.draw(g,'mage',0,0,variant,pose,t,dir,'base','walk',.21,(i+.1)/12,-dir)
       cases.turns++
       for(const badge of ['champion','final']){
         GHBosses39.draw(g,badge,'mage',0,0,variant,pose,t,dir);cases.bosses++
       }
     }
   }
   for(let i=0;i<=24;i++){
     heroes.collapse(g,{id:'mage',sex,tier,dir:1,u:i/24})
     cases.collapse++
   }
 }
 return cases
}
;(async()=>{
 const b=await require(process.env.PW_MODULE||'playwright').chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking']})
 try{
   const page=await b.newPage()
   await page.addScriptTag({content:source})
   const result=await page.evaluate(test)
   assert(result.base>=2448&&result.collapse===300)
   console.log('PASS aligned mage staff and spell socket, both sexes, six tiers',JSON.stringify(result))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
