'use strict';
let localUrl;
// node test.cjs path/to/game.html [report.json] [--baseline]
// Browser-only reproduction. Only the response in RAM is instrumented.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const crypto=require('node:crypto');
let chromium;
try {chromium=require('playwright').chromium}
catch {chromium=require(path.join(os.homedir(),'AppData/Local/Python/pythoncore-3.14-64/Lib/site-packages/playwright/driver/package')).chromium}

const file=path.resolve(process.argv[2]||'v399/out/game.html');
const output=path.resolve(__dirname,'../out',process.argv[3]||'voice.json');
assert.equal(path.dirname(output),path.resolve(__dirname,'../out'));
assert.ok(output.endsWith('.json'));
const baseline=process.argv.includes('--baseline');
const clocked=process.argv.includes('--turn-clock');
const src=fs.readFileSync(file,'utf8');
const report={schema:'GH398.voice.opening.1',name:path.basename(file),sha256:crypto.createHash('sha256').update(src).digest('hex'),baseline,offline:true,profiles:{},ok:false};
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
function patched(s){
  const add=(anchor,after,before='')=>{
    assert.ok(s.includes(anchor)&&s.indexOf(anchor)===s.lastIndexOf(anchor),'anchor: '+anchor);
    s=s.replace(anchor,()=>before+anchor+after);
  };



  add('if(!hush&&cry)ydHearCry38(h,cry);','if(!hush&&fl.phase==="raid")window.v399.said.push({id:h.id,text:h.bubble.text,sim:fl.time,pitch:VIEW.p,prio:h.bubble.prio});');
  add('uiScaled(drawBubblesIn);','','if(fl.phase==="raid"){window.v399.frames.push({ms:performance.now(),sim:fl.time,read:speechClock,p:VIEW.p,t:VIEW.t,drawer:TRAY.t,k:TRAY.k,cw,ch,hero:fl.heroes[0]?.id,bubbles:[]})}');
  const cached=s.includes('const image=bubble399(v);');
  add(cached?'const image=bubble399(v);':'ydSpeechFrame38(g,e.slot,e.line.prio>=4);',(cached?'const e=v.entry;':'')+'window.v399.frames.at(-1)?.bubbles.push({id:v.actor?.id,name:v.name,text:e.line.text,drawn:e.lines.join(" "),x:OX+x*UIZ,y:OY+y*UIZ,w:w*UIZ,h:h*UIZ,alpha:v.alpha,sx:v.sx*UIZ+OX,sy:v.sy*UIZ+OY,duration:e.duration392,start:e.start,end:e.end,order:e.order392});');
  return Buffer.from(s);
}
// Optional diagnostic on hosts rendering fewer than three frames during
// the entire turn. Feed a 40 ms frame delta only while the camera turns.
// The default path remains the unmodified wall-clock regression.
if(clocked)report.turnClockMs=40;
const bytes=patched(clocked?src.replace('  function* frameBody(now) {',anchor=>anchor+
 '\n    if(fl?.phase==="raid"&&VIEW.t<1)lastT=now-40;'):src);
const done=f=>f.p===30&&f.t===1&&f.k===0&&f.drawer===1;
function analyse(r){
  const frames=r.frames,said=r.said[0];
  const visible=f=>f?.bubbles?.find(b=>b.alpha>0);
  const target=f=>f?.bubbles?.find(b=>b.alpha>0&&b.text===said?.text);
  const settle=frames.findIndex(done);
  const first=frames.findIndex(f=>target(f));
  const move=frames.slice(0,settle),steady=frames.slice(settle);
  const moving=move.filter(f=>f.p<55&&f.p>30);
  const firstAfter=steady.find(target);
  const one=firstAfter&&steady.find(f=>f.read-firstAfter.read>=1);
  const shown=firstAfter&&steady.slice(steady.indexOf(firstAfter),steady.indexOf(one)+1);
  const range=a=>a.length?Math.max(...a)-Math.min(...a):0;
  const painted=move.filter(visible);
  const closest=(xs)=>[...new Set(xs.filter(f=>f))].sort((a,b)=>a.ms-b.ms).map(f=>({
    ms:f.ms-frames[0].ms,sim:f.sim,clock:f.read,pitch:f.p,tray:f.k,stageHeight:f.ch,bubble:visible(f)||null
  }));
  const detail={
    frames:frames.length,turnFrames:moving.length,said,settledMs:frames[settle]?.ms-frames[0].ms,stepped:frames[0].p>=50&&moving.length>=3&&settle>0,
    turnPaints:moving.filter(visible).length,preSettlePaints:painted.length,travelX:range(painted.map(f=>visible(f).x)),travelY:range(painted.map(f=>visible(f).y)),
    firstPaintMs:frames[first]?.ms-frames[0].ms,firstAfterMs:firstAfter?.ms-frames[settle]?.ms,visibleForSecond:!!one&&shown.length>1&&shown.every(target),
    examples:closest([frames[0],painted[0],move[Math.floor(move.length/2)],move.at(-1),frames[settle],firstAfter,one,frames.at(-1)])
  };
  return JSON.parse(JSON.stringify(detail,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));
}
async function run(browser,mobile){
  const name=mobile?'phone':'wide',pageUrl=localUrl;
  const cfg=mobile?{viewport:{width:411,height:692},isMobile:true,hasTouch:true,deviceScaleFactor:2.625}:
    {viewport:{width:1440,height:900},isMobile:false,hasTouch:false,deviceScaleFactor:1};
  
  const entry=report.profiles[name]={ok:false,profile:cfg,browserErrors:0,blocked:{},step:'load'};
  let context,page;
  try {
    context=await browser.newContext({...cfg,locale:'pl-PL',serviceWorkers:'block',offline:false});
    await context.route('**/*',route=>{
      const req=route.request();
      if(req.url()===pageUrl&&req.isNavigationRequest()&&req.method()==='GET')
        return route.continue();
      const key=req.method()+'-'+(new URL(req.url()).origin===new URL(pageUrl).origin?'local-':'external-')+req.resourceType();
      entry.blocked[key]=(entry.blocked[key]||0)+1;
      return route.abort('internetdisconnected');
    });
    if(context.routeWebSocket)await context.routeWebSocket('**/*',socket=>{
      entry.blocked.socket=(entry.blocked.socket||0)+1; socket.close();
    });
    page=await context.newPage();
    page.on('pageerror',e=>{entry.browserErrors++;entry.error??=e.message.slice(0,125)});
    page.setDefaultTimeout(clocked?90000:14000);
    await page.addInitScript(()=>{
      localStorage.setItem('yatd-lang','pl');window.v399={frames:[],said:[]};
    });
    const click=async selector=>{
      const loc=page.locator(selector).first();
      if(mobile)await loc.tap();else await loc.click();
    };
    
    entry.step='load';
    await page.goto(pageUrl,{waitUntil:'domcontentloaded',timeout:60000});await context.setOffline(true);
    entry.step='start';
    await page.locator('#yd-start:enabled').waitFor({timeout:38000});
    await click('#yd-start:enabled');
    await page.waitForTimeout(600);
    entry.step='onboarding';
    if(await page.locator('#yd-welcome-go').isVisible()){await click('#yd-welcome-go');await page.waitForTimeout(750)}
    const skip=page.getByText('Pomiń pomoc',{exact:false}).first();
    if(await skip.isVisible())await skip.click();
    
    await page.waitForFunction(()=>window.v3stats?.frames>5&&window.__yatd?.fl?.phase==='build'&&__yatd.VIEW.p===55&&!__yatd.modalKind);
    entry.buildPitch=await page.evaluate(()=>__yatd.VIEW.p);
    entry.step='release';
    await click('#btn-action');
    await page.waitForTimeout(320);
    if(await page.locator('#unspent-go').isVisible())await click('#unspent-go');
    
    entry.step='observe';
    await page.waitForFunction(()=>{
      const a=window.v399.frames,f=a.find(q=>q.p===30&&q.t===1&&q.k===0&&q.drawer===1);
      if(!f)return false
      // The speaker may still be outside after the turn. Observe for a
      // full second after the actual first paint. Keep a finite failure
      // horizon as well as all of the original visibility assertions.
      const line=window.v399.said[0]?.text
      const first=a.find(q=>q.read>=f.read&&q.bubbles.some(b=>b.alpha>0&&b.text===line))
      return a.at(-1).read-f.read>=9||!!first&&a.at(-1).read-first.read>=1.15
    },null,{timeout:90000});
    entry.step='verify';
    const raw=await page.evaluate(()=>window.v399);
    Object.assign(entry,analyse(raw));
    assert.equal(entry.browserErrors,0);assert.ok(entry.stepped);
    assert.ok(entry.said?.text&&entry.visibleForSecond,'first line at least 1s after rotation');
    if(baseline)assert.ok(entry.turnPaints>0,'expected original bug');
    else assert.equal(entry.preSettlePaints,0,'paint while moving');
    entry.ok=true;entry.step='complete'
  }catch(e){
    entry.failure=e.message.slice(0,170);
    if(page)entry.debug=await page.evaluate(()=>({fl:window.__yatd?.fl?.phase,frames:window.v399?.frames.length,last:window.v399?.frames.at(-1),said:window.v399?.said.slice(0,2)})).catch(()=>null);
    process.exitCode=1;
  }finally{
    await context?.close();
    if(entry.browserErrors){entry.ok=false;process.exitCode=1}
    save();
    console.log(name,entry.step,entry.ok?'PASS':'FAIL',entry.turnPaints,'painted /',entry.turnFrames,'turn frames, first line:',entry.said?.text,entry.failure||'',entry.error||'');
  }
}
(async()=>{
  const service=require('node:http').createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});res.end(bytes)});
 await new Promise(resolve=>service.listen(0,'127.0.0.1',resolve));service.unref();localUrl='http://127.0.0.1:'+service.address().port+'/index.html';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,
    args:['--disable-sync','--disable-background-networking','--disable-component-update','--disable-domain-reliability','--disable-default-apps','--mute-audio','--use-angle=d3d11','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  try {
    report.version=browser.version();
    for(const mobile of [true,false])await run(browser,mobile);
    report.ok=Object.values(report.profiles).every(p=>p.ok);save()
  }finally{await browser.close()}
})().catch(err=>{console.error(err.message.slice(0,200));process.exitCode=1});
