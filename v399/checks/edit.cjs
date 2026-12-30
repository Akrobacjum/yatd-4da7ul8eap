'use strict';
let localUrl;
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),os=require('node:os');
let chromium;try{chromium=require('playwright').chromium}catch{chromium=require(path.join(os.homedir(),'AppData/Local/Python/pythoncore-3.14-64/Lib/site-packages/playwright/driver/package')).chromium}
const input=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8');
let src=input;
const init=fs.readFileSync(path.join(__dirname,'fixture.js'),'utf8');
const verify=process.argv.includes('--verify');
const extended=process.argv.includes('--long');
const slow=extended||process.argv.includes('--stress');
const steps='const repeats399='+(extended?500:100)+',verify399='+verify+',stress399='+slow+';\n'+fs.readFileSync(path.join(__dirname,'exercise.js'),'utf8');
function replace(needle,to){
 assert.ok(src.includes(needle)&&src.indexOf(needle)===src.lastIndexOf(needle),needle);
 src=src.replace(needle,()=>to)
}
const before=(n,t)=>replace(n,t+n),after=(n,t)=>replace(n,n+t);
if(verify){
 before('return {world3,previewClient46,install,contact,prepare,reset,worker6:', 'window.cold399=()=>{residentV3=null};\n');
 after('const scene=room.residentV3??=v3compileLevel(room);','if(window.audit399)window.audit399(scene);');
}
before('window.__yatd = new Proxy(yatd,', 'window.bench399=async()=>{\n'+init+'\n'+steps+'\n};\n');
before('function v3world(api) {','let b399=null; function meter399(n,v=1){if(b399)b399[n]=(b399[n]||0)+v}\n');
before('const room=GHField39.world3();','const q399=performance.now();');
after('const room=GHField39.world3();','meter399("assets",performance.now()-q399);const h399=performance.now();');
after('api.mapV3=room.map;','meter399("level",performance.now()-h399);const c399=performance.now();');
after('const scene=room.residentV3??=v3compileLevel(room);','meter399("compile",performance.now()-c399);let m399=performance.now();');
before('if(GFX.lvl<3)for(const p of scene.sources){','meter399("mesh",performance.now()-m399);');
after('function releaseMap(exit=false){','meter399("reset");');
after(src.includes('function rebuildDungeon(quiet,deferTray399=false) {')?'function rebuildDungeon(quiet,deferTray399=false) {':'function rebuildDungeon(quiet) {','meter399("map");');
after('function updateTray() {','meter399("trays");');
after('function v3compileLevel(room){','meter399("compiles");');
after('function fillLots31(v){','const start399=performance.now();');
before('return walls?2:1;','meter399("grid",performance.now()-start399);');
after('function objTargetOk(o, x, y) {','meter399("targetChecks");');
before('const {light,adapted}=populate39(setup,add,[],[]);','meter399("populated");');

const optimized=src.includes('api.level(room);room.donor399=null;');
if(optimized){before('api.level(room);room.donor399=null;', 'const z399=performance.now();');after('api.level(room);room.donor399=null;', 'meter399("level",performance.now()-z399);m399=performance.now();')}
const payload=Buffer.from(src);
(async()=>{
 const options={headless:true,args:['--disable-sync','--disable-background-networking','--disable-component-update','--mute-audio','--use-angle=d3d11','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']};
 if(process.env.CHROMIUM)options.executablePath=process.env.CHROMIUM;
 else if(fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe'))options.executablePath='C:/Program Files/Google/Chrome/Application/chrome.exe';
 const service=require('node:http').createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});res.end(payload)});
 await new Promise(resolve=>service.listen(0,'127.0.0.1',resolve));service.unref();localUrl='http://127.0.0.1:'+service.address().port+'/index.html';
 const browser=await chromium.launch(options);
 try{
 const cx=await browser.newContext({viewport:{width:411,height:692},isMobile:true,hasTouch:true,deviceScaleFactor:2.625,locale:'pl-PL',serviceWorkers:'block',offline:false});
 const url=localUrl;
 await cx.route('**/*',r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():r.abort('internetdisconnected'));
 if(cx.routeWebSocket)await cx.routeWebSocket('**/*',w=>w.close());
 const p=await cx.newPage(),errors=[];
 p.on('pageerror',e=>{errors.push(e.message.slice(0,200));console.error(e.message.slice(0,200))});
 p.on('console',m=>{if(m.text().startsWith('test:'))console.log(m.text().slice(0,380))});
 p.setDefaultTimeout(25000);
 await p.addInitScript(()=>localStorage.setItem('yatd-lang','pl'));
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForFunction(()=>typeof window.bench399==='function'&&document.querySelector('#yd-start:enabled'));
 const data=await p.evaluate(()=>bench399());
 if(optimized){
   assert.ok(data.rows.filter(r=>r.name==='move'||r.name==='held'||r.name==='pick'||r.name==='cancel').every(r=>!r.reset),'unexpected reset');
   assert.ok(data.rows.filter(r=>r.name==='holdBox').every(r=>!r.targetChecks),'preview recomputed');
 }
 assert.deepEqual(errors,[]);
 console.log(data.meta);console.log('PASS',data.rows.length);
 const out=process.argv[3]||'run.json';assert.match(out,/^[\w.-]+\.json$/);
 fs.writeFileSync(out,JSON.stringify({browser:browser.version(),patched:optimized,verify,stress:slow,sha256:require('node:crypto').createHash('sha256').update(input).digest('hex'),...data},null,1));
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,850));process.exitCode=1});
