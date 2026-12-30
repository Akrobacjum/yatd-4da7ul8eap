'use strict'
// Replay the title frame guard, not the dungeon drawing loop.
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
function span(l,r){const a=text.indexOf(l),b=text.indexOf(r,a);assert(a>0&&b>a);return text.slice(a,b)}
const make=Function('GFX','document','UI','matchMedia','scene','$','requestAnimationFrame','show',
 span('function pace398(','  const FP = {')+
 span('    let prev=-1,acc=0;\n    const still=matchMedia(', '      const t=still?.39:ms*.001;')+'show(ms);};return frame')
function test(mode,hz,still,reduce){
 const gfx={auto:mode,mode:'high'},doc={hidden:false},ui={calmTitle:still},scene={isConnected:true}
 let drawn=0,raf=0
 const tick=make(gfx,doc,ui,()=>({matches:reduce}),scene,()=>({classList:{contains:()=>true}}),()=>raf++,()=>drawn++)
 if(still||reduce){tick(0);assert(drawn===1&&raf===0);return}
 for(const offset of [0,57000]){
  const n=drawn
  for(let i=0;i<hz*20;i++)tick(offset+i*1000/hz)
  if(mode)assert.equal(drawn-n,Math.ceil(20*hz));else assert(Math.abs(drawn-n-500)<=1)
  doc.hidden=true;let last=drawn;tick(offset+30000);assert.equal(drawn,last);doc.hidden=false
 }
 const prev=drawn,f=raf;scene.isConnected=false;tick(81000)
 assert.equal(drawn,prev);assert.equal(raf,f);assert.equal(gfx.auto,mode)
}
for(const mode of [30,60,0])for(const hz of [59.94,60,72,75,90,100,119.88,120,144,165,180,240]){
 test(mode,hz,false,false);test(mode,hz,true,false);test(mode,hz,false,true)
}
console.log('PASS title 48 automatic windows uncapped, 24 manual (25 FPS) windows, hidden, 72 still title cases, disconnected scene')
