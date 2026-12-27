'use strict';
// A single read-only, versioned data pack for the deployed game hosts.
const fs=require('node:fs'),assert=require('node:assert/strict');
const digest=text=>require('node:crypto').createHash('sha256').update(text).digest('hex');
const original=fs.readFileSync('web_settings.json');
assert.equal(digest(original),'bf352b89e29569951bc68bebeff6a7f60322afbcaabb476a32e164f4ad022b78');
const settings=JSON.parse(original);
assert.deepEqual(Object.keys(settings).sort(),['token','url']);
const html=fs.readFileSync('index.html','utf8');
const parts=[],seen=new Set();
for(const m of html.matchAll(/<script type="application\/octet-stream" id="gh25-([^"]+)">([a-zA-Z0-9+/=]+)<\/script>/g)){
  const [_,name,body]=m;
  assert(/^(?:i?[brf][0-9]{1,3}|back-[crl])$/.test(name)&&!seen.has(name));
  assert.equal(Buffer.from(body,'base64').toString('base64'),body);
  seen.add(name);
  parts.push(name+':'+body);
}
assert.equal(parts.length,1999);
const art394=parts.join('|'),key=digest(art394);
const output=JSON.stringify({...settings,art394})+'\n';
console.log(JSON.stringify({bytes:art394.length,total:output.length,digest:key,config:digest(output)}));
if(fs.existsSync('mobile/game.dat'))assert(fs.readFileSync('mobile/game.dat').includes(Buffer.from(key)));
fs.writeFileSync('web_config.json',output);
