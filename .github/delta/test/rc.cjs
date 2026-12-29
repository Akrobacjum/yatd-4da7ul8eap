'use strict';
// Private lab only. Use temporary files, never change the input or enable
// production connections. Build a realistic iOS wrapper around private RC1.
const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {generate,sha}=require('../make.cjs');
const root=path.resolve(__dirname,'../../..');
const [rc,dest]=process.argv.slice(2);
const old=path.join(root,'ios/play.html');
assert.equal(sha(fs.readFileSync(old)),'fdacaac2e7e911c481c15600bb511a6eb1a3cbfe2b673516413dde8c65615f68');
const src=fs.readFileSync(rc,'utf8');
assert.equal(sha(src),'4fdba7ec346a4be3866f37cff8116b6a216fe87a71d6778d8c9738dd22c7e700');
fs.mkdirSync(dest);
for(const part of ['.github/apple','ios']){
  const filter=f=>!['play.html','sw.js','delta'].includes(path.basename(f));
  fs.cpSync(path.join(root,part),path.join(dest,part),{recursive:true,filter});
}
for(const f of fs.readdirSync(root).filter(x=>/^(apple-touch-icon|icon-.+)\.png$/.test(x)))
  fs.copyFileSync(path.join(root,f),path.join(dest,f));
fs.writeFileSync(path.join(dest,'index.html'),src.replace('/* offline RC */',"if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});"));
const build=()=>cp.execFileSync(process.execPath,['.github/apple/build.cjs'],{cwd:dest,stdio:'inherit'});
build();
const play=path.join(dest,'ios/play.html');
generate('ios',old,play,path.join(dest,'ios/delta'));build();
assert(fs.readFileSync(play,'utf8').includes("connect-src 'self';"));
