'use strict';
// Read only. Inspect exactly the tree prepared for the client. Never sign,
// change a channel, fetch a remote resource or accept an alternate public key.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {rebuild,sha}=require('./make.cjs');
const [prev,next]=process.argv.slice(2).map(p=>path.resolve(p));
assert(prev&&next&&prev!==next,'node check.cjs PREVIOUS_TREE STAGED_TREE');
const read=(dir,f)=>fs.readFileSync(path.join(dir,f));
const text=(dir,f)=>read(dir,f).toString('utf8');
const pinned=text(path.join(__dirname,'../..'),'desktop/Update.cs');
const field=k=>Buffer.from(pinned.match(new RegExp('const string '+k+' = "([^"]+)"'))[1],'base64').toString('base64url');
const signer=crypto.createPublicKey({key:{kty:'RSA',n:field('Modulus'),e:field('Exponent')},format:'jwk'});
function verifyMobile(dir){
  const channel=dir===prev&& !fs.existsSync(path.join(dir,'mobile/v2/update.txt'))?'mobile/':'mobile/v2/';
  const h=read(dir,channel+'update.txt');
  assert(h.length<=4096);
  const m=h.toString('latin1').match(/^(YATD-MOBILE-1\npackage=pl\.akrobacjum\.yatd\.preview\.qa1354\nchannel=preview-1\nversion=(\d{1,3}\.\d{1,3}\.\d{1,3})\nsize=([1-9]\d{0,7})\nsha256=([a-f0-9]{64})\n)signature=([A-Za-z0-9+/]+={0,2})\n$/);
  assert(m&&m[0].length===h.length&&crypto.verify('RSA-SHA256',Buffer.from(m[1]),signer,Buffer.from(m[5],'base64')),'Invalid signature');
  const bytes=read(dir,channel+'game.dat');
  assert(bytes.length===+m[3]&&bytes.length<=(channel==='mobile/'?33554432:83886080)&&sha(bytes)===m[4],'Signed file mismatch or too large');
  const html=bytes.toString('utf8');
  assert(html.includes("release:'"+m[2]+"'")&&html.includes("PREVIEW   /   "+m[2]+"'"));
  assert(html.split('window.YD.androidReports=true;').length===2&&!html.includes('window.YD.desktopReports=true;'));
  const art=[...html.matchAll(/pack\((\{"offset"[^}]+\})\)/g)].map(x=>JSON.parse(x[1]));
  assert(art.length===2,'Recheck artwork storage scheme');
  return {version:m[2],art,bytes};
}
function apple(dir){
  const sw=text(dir,'ios/sw.js');
  const r=JSON.parse(sw.match(/^const release = (.*);$/m)[1]);
  const play=read(dir,'ios/play.html');
  assert(r.files.some(([file,hash,n])=>file==='play.html'&&hash===sha(play)&&n===play.length));
  return {r,play};
}
function checkPatch(kind,old,bytes){
  const name=(kind==='mobile'?'mobile/v2':kind)+'/delta/'+sha(bytes)+'/'+sha(old)+'.bin';
  const d=read(next,name);
  assert(d.length<=(kind==='ios'?16:40)*1048576);
  assert(rebuild(old,d).equals(bytes));
  return {name,size:d.length,hash:sha(d)};
}
const a=verifyMobile(prev),b=verifyMobile(next);
assert.deepEqual(a.art,b.art,'Artwork dependency changed. Verify offline migration before proceeding.');
const config=read(next,'web_config.json');
for(const art of b.art)assert.equal(sha(config.subarray(art.offset,art.offset+art.size)),art.sha256,'Artwork bytes do not match');
const src=apple(prev),dst=apple(next);
assert.equal(src.r.version,a.version);assert.equal(dst.r.version,b.version);
const version=s=>s.split('.').reduce((n,v)=>n*1000+Number(v),0);
assert(version(b.version)>version(a.version));
for(const [file,hash,n] of dst.r.files){
  const buf=read(next,'ios/'+file);assert(buf.length===n&&sha(buf)===hash);
}
const ios=checkPatch('ios',src.play,dst.play);
assert(dst.r.deltas.some(x=>x.baseId===src.r.id&&x.from===sha(src.play)&&x.hash===ios.hash&&x.size===ios.size));
const mobile=checkPatch('mobile',a.bytes,b.bytes);
console.log(JSON.stringify({version:b.version,remaining:83886080-b.bytes.length,ios,mobile,art:b.art},null,2));
