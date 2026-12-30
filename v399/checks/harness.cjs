'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const sha=x=>createHash('sha256').update(x).digest('hex');
const raw=()=>fs.readFileSync(process.env.GH_SOURCE||path.join(__dirname,'../../ios/play.html'),'utf8');
function once(src,key,edit) {
 const i=src.indexOf(key);assert(i>=0&&src.indexOf(key,i+1)<0,'expected 1 '+key.slice(0,86));
 return src.slice(0,i)+edit+src.slice(i+key.length)
}
function chromium(){return require(process.env.PW_MODULE||'playwright').chromium}
async function run(html,callback,options={}){
 const service=http.createServer((req,res)=>{
   if(req.url!=='/game/'){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'});res.end(html)
 });
 await new Promise(resolve=>service.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+service.address().port+'/game/';
 let browser;
 try {
  browser=await chromium().launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--disable-extensions','--mute-audio',...(options.gpu?['--use-angle=d3d11']:[])]});
  const ctx=await browser.newContext({locale:'pl-PL',serviceWorkers:'block',viewport:{width:800,height:450},deviceScaleFactor:1,hasTouch:true,isMobile:true,...options.context});
  const errors=[],blocks=[];
  await ctx.route('**/*',r=>{if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();blocks.push(r.request().resourceType());return r.abort()});
  const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
  if(options.context?.hasTouch!==false)await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  if(options.throttle)await cdp.send('Emulation.setCPUThrottlingRate',{rate:options.throttle});
  p.on('pageerror',err=>{errors.push(err.message.slice(0,240));console.error('page',err.stack?.slice(0,280))});
  p.on('console',m=>{if(m.text().startsWith('[probe]'))console.error(m.text().slice(0,460))});
  p.setDefaultTimeout(75000);
  await p.addInitScript(()=>{localStorage.setItem('yatd-lang','pl');localStorage.setItem('yatd-cloud-choice-v1','off')});
  if(options.init)await p.addInitScript(options.init);
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#yd-start:enabled');
  const output=await callback(p,cdp,browser.version());
  assert.deepEqual(errors,[]);
  return {output,errors,blocks,browser:browser.version()}
 } finally {
  if(browser)await Promise.race([browser.close(),new Promise(done=>setTimeout(done,3500).unref())])
  service.closeAllConnections();service.close()
 }
}
module.exports={sha,raw,once,run};
