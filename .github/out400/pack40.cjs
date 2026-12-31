'use strict';
// Gloomheart 0.40, legacy 32 MiB readers. The input is the staged 0.39.9
// legacy host with the 0.40 overlay inserted. No network, signing or
// publication. Preserve the existing loader and offline illustration fallback.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {gunzipSync}=require('node:zlib');
const sha=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const maxBytes=32*1024*1024;
// Five printable script-safe digits (including HTML whitespace) carry
// 32 or 33 bits. No '<', NUL, carriage return or multi-byte characters.
function encode(bytes){
 const map=Buffer.from([9,10,12,...Array.from({length:95},(_,i)=>i+32).filter(n=>n!==60)])
 const n=bytes.length,result=Buffer.alloc(8+5*Math.ceil(n/4))
 result.write(n.toString(16).padStart(8,'0'))
 let bits=0,v=0,i=0,pos=8
 while(i<n||bits>0){
  while(bits<33&&i<n){v+=bytes[i++]*2**bits;bits+=8}
  const k=v%4294967296<4292372961?33:32
  let value=v%2**k
  v=Math.floor(v/2**k);bits-=k
  for(let j=0;j<5;j++){result[pos++]=map[value%97];value=Math.floor(value/97)}
  assert(value===0)
 }
 return result.toString('latin1',0,pos)
}
function decode97(s){
 const n=parseInt(s.slice(0,8),16),m=(s.length-8)/5
 if(!n||n>33554432||m%1||m<Math.ceil(n*8/33)||m>Math.ceil(n/4))throw Error('Size')
 const out=new Uint8Array(n)
 let v=0,bits=0,w=0
 for(let p=8;p<s.length;p+=5){
  let x=0
  for(let i=p+4;i>=p;i--){
   const c=s.charCodeAt(i)
   const d=c===9?0:c===10?1:c===12?2:c-29-(c>60)
   if(d<0||d>96||c===60||w>=n)throw Error('Digit')
   x=x*97+d
  }
  v+=x*(1<<bits);bits+=x%4294967296<4292372961?33:32
  while(bits>=8&&w<n){out[w++]=v&255;v=Math.floor(v/256);bits-=8}
 }
 if(w!==n||v)throw Error('Padding')
 return out
}
// The older archive uses two printable digits per 13 or 14 bits.
function decode93(s){
 const n=parseInt(s.slice(0,8),16);
 assert(/^[a-f0-9]{8}$/.test(s.slice(0,8))&&n>0&&n<maxBytes);
 assert(!(s.length%2)&&s.length>=8+2*Math.ceil(8*n/14)&&s.length<=8+2*Math.ceil(8*n/13));
 const a=Buffer.alloc(n);
 let bits=0,v=0,w=0;
 for(let p=8;p<s.length;p+=2){
    const x=s.charCodeAt(p),y=s.charCodeAt(p+1),q=(x-33-(x>60))*93+y-33-(y>60);
    assert(x>=33&&x<=126&&x!==60&&y>=33&&y<=126&&y!==60&&w<n);
    v|=q<<bits;bits+=(q&8191)<457?14:13;
    while(bits>=8&&w<n){a[w++]=v&255;v>>>=8;bits-=8}
 }
 assert(w===n&&!v);
 return a
}
const original={
 'gh391-prev':'b153576e6d21505189e5c03b8869dd5b7dbbd484eecac2fee888c4daad877bf7',
 'gh399':'d0ba8189e70387bd7dc2ca6590c948026a837f4c324f1b783945c0f09dfe64e4',
 'gh39-text':'7bebcb0f912f12f94101d3d25935ff9d3cafb44806eaf3b72a44033eba4bfab5',
 'gh39-audio':'133d143cec1f064111a5d9a2258641eb2f64a1e2afae51f0ec072afcb89b4e59'
};
function field(src,id){
 const key='id="'+id+'"',at=src.indexOf(key);
 assert(at>=0&&src.indexOf(key,at+1)<0,'Missing or ambiguous '+id);
 const p=src.indexOf('>',at)+1,q=src.indexOf('</script>',p);
 assert(p>at&&q>p,'Empty or invalid '+id);
 const body=src.slice(p,q);
 if(original[id])assert.equal(sha(body),original[id],'Unexpected 0.39.9 block '+id);
 return {p,q,body}
}
function compress(x){
 const r=execFileSync('python3',[path.join(__dirname,'repack.py')],{input:x,maxBuffer:40<<20});
 assert(r.length<=x.length,'Archive expanded');
 assert(gunzipSync(r).equals(gunzipSync(x)),'Content changed');
 return r
}
function pack(base){
 const src=base.toString('utf8');
 assert(Buffer.from(src).equals(base),'UTF-8');
 assert(src.includes('YATD-MOBILE-1')||src.includes('window.YD.androidReports=true;'));
 assert(!src.includes('window.YD.desktopReports=true;'));
 assert(!src.includes('\0')&&!src.includes('\r'));
 assert(src.includes('const pack399=pack(')&&src.includes('pack395.loadArt(true)')&&src.includes('offline(code.textContent,true)'),'Missing legacy artwork handling');
 const old=src.indexOf("   if(id==='gh391-prev'){"),after=src.indexOf('   return decode97(s);',old);
 assert(old>0&&after>old&&src.indexOf('function bytes(id){')<old);
 const edits=[{p:old,q:after,value:''}],report={};
 field(src,'gh39-audio');
 for(const id of ['gh391-prev','gh39-text','gh399','gh400']){
    const {p,q,body}=field(src,id);
    let before;
    if(id==='gh400'){
      before=Buffer.from(body,'base64');
      assert.equal(before.toString('base64'),body,'Expected canonical base64 in gh400');
      JSON.parse(gunzipSync(before).toString('utf8'));
    }else if(id==='gh391-prev')before=decode93(body);
    else before=Buffer.from(decode97(body));
    const data=id==='gh391-prev'?before:compress(before);
    const value=encode(data);
    assert(Buffer.from(decode97(value)).equals(data),'Failed to read '+id);
    assert(!/[<\0\r]/.test(value),'Unsafe HTML in '+id);
    edits.push({p,q,value});
    report[id]={before:q-p,after:value.length,unpackedSha256:sha(gunzipSync(data))};
 }
 edits.sort((a,b)=>a.p-b.p);
 let at=0;const parts=[];
 for(const {p,q,value} of edits){
   assert(p>=at);parts.push(src.slice(at,p),value);at=q;
 }
 parts.push(src.slice(at));
 const payload=Buffer.from(parts.join(''));
 const info={bytes:payload.length,room:maxBytes-payload.length,sha256:sha(payload),blocks:report};
 if(info.room<0)throw Error('Legacy payload exceeds the 32 MiB cap by '+(-info.room)+' bytes. '+JSON.stringify(info));
 return {payload,info}
}
module.exports={pack,field,decode93,decode97,encode};
if(require.main===module){
 const [input,output]=process.argv.slice(2);
 assert(input&&output&&path.resolve(input)!==path.resolve(output),'Usage: node pack40.cjs staged-v1.dat mobile/game.dat');
 const {payload,info}=pack(fs.readFileSync(input));
 fs.writeFileSync(output,payload);
 console.log(JSON.stringify(info,null,2))
}
