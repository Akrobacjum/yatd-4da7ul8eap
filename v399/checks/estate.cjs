
'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const env=process.env;
let html=read('../out/game.html');
const file=path.join(__dirname,'../out/estate-test'+(env.CPU?'-cpu':'')+'.html');
const init=read('fixture.js');
const bench=`window.benchV8=async()=>{
${init}
 await wait();await wait();await wait();draw();
 const engine=prepareV3();
 return {engine:engine.stats.frames,errors:engine.gl.getError(),scene:engine.stats.scene,estate:engine.stats.estateBytes}
};
window.v8tools={
  open(){ydOffice(document.getElementById('card'))},
  visit(){
    const dialog=document.createElement('dialog');
    dialog.id='yf-office-window';
    document.getElementById('card').append(dialog);dialog.showModal();
    ydOffice(dialog,null,{nick:'Visitor QA',office:{owned:YD_STOCK.map(v=>v.id),halls:ydHallPlans.map(v=>v.theme)},topUses:[]})
  },
  info(){
    let gl=engineV3?.gl;
    const o=document.querySelector('#yf-office-map39')||document.getElementById('office-map39');
    return {scene:window.v3stats?.scene,err:gl?.getError(),frames:window.v3stats?.estateFrames,uploads:window.v3stats?.estateUploads,
      inspect: o?.getCamera39?.(),res:engineV3?.resource31(),room:o?.dataset.built,owner:focusV3?.valid(),style:canvasV3?.style.cssText,renderer:o?.dataset.renderer,
      extent:[o?.width,o?.height,canvasV3?.width,canvasV3?.height],
      context:o?.dataset.context,backend:o?.dataset.backend,fallback:o?.dataset.fallback}
  },
  lose(){window.ext=engineV3.gl.getExtension('WEBGL_lose_context');window.ext.loseContext()},
  restore(){window.ext.restoreContext()}
};
`;
html=html.replace('window.__yatd = new Proxy(yatd,',()=>bench+'\nwindow.__yatd = new Proxy(yatd,');
html=html.replace('}catch(error){failed39()}','}catch(error){console.error(error.stack);failed39()}');
html=html.replace('function failed39(){',"function failed39(err){console.error('office failed',err?.stack||new Error().stack);");
fs.writeFileSync(file,html);
void (async()=>{
 const browser=await require(process.env.PW_MODULE||'playwright').chromium.launch({executablePath:env.CHROMIUM,headless:true,args:[env.CPU?'--disable-webgl':'--enable-unsafe-swiftshader','--use-angle=d3d11','--disable-sync','--mute-audio']});
 try{
 const p=await browser.newPage({viewport:env.SMALL?{width:411,height:692}:{width:1280,height:830}});
 p.on('pageerror',e=>console.error('page',e.stack.slice(0,320)));
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,620))});
 await p.route(/^https?:/,r=>r.abort());
 await p.goto(require('url').pathToFileURL(file).href);
 await p.waitForFunction(()=>typeof window.benchV8==='function'&&document.querySelector('#yd-start:enabled'));
 if(env.CPU)await p.locator('#yd-start').click();else await p.evaluate(()=>v8tools.open());
 const log=async (label)=>{const a=await p.evaluate(()=>v8tools.info());console.log(label,JSON.stringify(a));return a};
 const snap=async label=>{await p.screenshot({path:path.join(__dirname,'../out',label+(env.SMALL?'-phone':'')+(env.CPU?'-cpu':'')+'.png')})};
 const wait=async scene=> p.waitForFunction(scene=>{
  const c=document.querySelector(scene==='visit'?'#yf-office-map39':'#office-map39');
  return c&&!c.hasAttribute('aria-busy')
 },scene,{timeout:24000});
 await wait('office');await p.waitForTimeout(300);
 const data=await log('office');await snap('office');
 if(env.CPU){assert.equal(data.renderer,'cpu');return}
 assert.equal(data.scene,'office');assert.equal(data.renderer,'webgl2');assert.equal(data.err,0);
 if(!env.SHORT){
 await p.evaluate(()=>v8tools.lose());
 await p.waitForFunction(()=>v8tools.info().context==='lost',null,{timeout:2000});
 await p.evaluate(()=>v8tools.restore());
 await p.waitForFunction(()=>v8tools.info().context==='ready',null,{timeout:6000});
 await log('restored');
 await p.evaluate(()=>v8tools.visit());await wait('visit');await p.waitForTimeout(300);
 const guest=await log('visit');await snap('visit');
 assert.equal(guest.scene,'visit');assert.equal(guest.renderer,'webgl2');assert.equal(guest.err,0);
 await p.evaluate(()=>document.querySelector('#yf-office-window').close());await p.waitForTimeout(500);
 const resume=await log('returned');assert.equal(resume.scene,'office');assert.equal(resume.err,0)
 }
 const field=await p.evaluate(()=>benchV8());console.log('field',JSON.stringify(field));
 await snap('field2');assert.equal(field.scene,'dungeon');assert.equal(field.errors,0);assert.equal(field.estate,0)
 }finally{await browser.close()}
})()
