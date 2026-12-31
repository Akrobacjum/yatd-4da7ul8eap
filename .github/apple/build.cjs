'use strict';
// This step emits only the hosted iPhone/iPad files; no edit to the source build.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.resolve(root,f));
const write=(f,v)=>fs.writeFileSync(path.resolve(root,f),v);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const original=read('index.html');
let page=original.toString('utf8');
const version=page.match(/<meta name="version" content="(\d+\.\d+\.\d+)">/)?.[1];
if(!version || !page.includes("demo:false"))throw Error('Missing full game metadata');
function edit(a,b){
  const pos=page.indexOf(a);
  if(pos<0||page.indexOf(a,pos+a.length)!==-1)throw Error('Check Apple web integration: '+a);
  page=page.slice(0,pos)+b+page.slice(pos+a.length);
}
edit('<link rel="apple-touch-icon" href="apple-touch-icon.png">','<link rel="apple-touch-icon" href="../apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Gloomheart"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">');
edit('<link rel="icon" href="icon-512.png">','<link rel="icon" href="../icon-512.png">');
edit("if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});", read('.github/apple/foreground.js').toString('utf8'));
edit("fetch('archiwum/'+version+'.html'","fetch('../archiwum/'+version+'.html'");
edit(":'./web_settings.json'",":'../web_settings.json'");
if(!page.includes('href="manifest.webmanifest"')||!page.includes('viewport-fit=cover'))throw Error('Missing standalone launch metadata');
write('ios/play.html',page);
const files=['index.html','launch.js','manifest.webmanifest','../apple-touch-icon.png','../icon-192.png','../icon-512.png','../icon-maskable-512.png','play.html'].map(f=>{
  const data=read('ios/'+f);
  const type={'.html':'text/html; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.js':'text/javascript; charset=utf-8'}[path.extname(f)];
  if(!data.length||!type)throw Error(f);
  return [f,sha(data),data.length,type];
});
const template=read('.github/apple/worker.js').toString('utf8');
const to=files.at(-1)[1];
const dir=path.join(root,'ios/delta',to);
const deltas=[];
if(fs.existsSync(dir))for(const file of fs.readdirSync(dir).sort()){
  if(!/^[a-f0-9]{64}\.json$/.test(file))continue;
  const meta=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
  const {baseId,from,size,hash}=meta;
  const d=fs.readFileSync(path.join(dir,file.slice(0,-5)+'.bin'));
  if(!/^[a-f0-9]{64}$/.test(baseId)||from!==file.slice(0,-5)||meta.to!==to||
     d.length!==size||size>16777216||sha(d)!==hash||d.toString('hex',16,48)!==from||
     d.toString('hex',48,80)!==to||deltas.length>=4)throw Error('Invalid iOS delta '+file);
  deltas.push({baseId,from,size,hash});
}
const id=sha(template+JSON.stringify({files,deltas}));
if(template.split('__GH_BUILD__').length!==2)throw Error('worker template');
const release={version,id,files,deltas};
const worker=template.replace('__GH_BUILD__',JSON.stringify(release));
new Function(worker);
write('ios/sw.js',worker);
console.log('Apple',version,'release',id,'base',sha(original),'play',files.at(-1)[1],'worker',sha(worker));
