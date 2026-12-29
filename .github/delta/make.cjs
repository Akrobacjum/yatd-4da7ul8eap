'use strict';
// GHU1. Big endian. No paths, executable instructions, compression or recursion.
// A positive run copies from a monotonically increasing base offset. Negative
// runs carry literal bytes. The separately authenticated target is authoritative.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const check=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const MB=1048576;
function make(base,next,native=false){
  check(base.length&&next.length&&Math.max(base.length,next.length)<=128*MB);
  const index=new Map(),stride=512;
  // Eight-byte anchors. Always compare bytes before emitting a copy.
  for(let i=0;i+8<=base.length;i+=stride){
    const k=base.readUInt32LE(i)^base.readUInt32LE(i+4);
    if(!index.has(k))index.set(k,i);
  }
  const header=Buffer.alloc(80);
  header.write('GHU1');header.writeUInt32BE(base.length,4);header.writeUInt32BE(next.length,8);
  header.write(sha(base),16,'hex');header.write(sha(next),48,'hex');
  let parts=[header],pos=0,start=0,last=0,count=0;
  function literal(end){
    if(end===start)return;
    function raw(a,b){
      if(a===b)return;
      const h=Buffer.alloc(4);h.writeInt32BE(a-b);
      parts.push(h,next.subarray(a,b));count++;
    }
    let a=start;
    // A mobile literal can contain long Base64 runs. Ship the original
    // octets, with the decoder restoring standard unpadded 4-character groups.
    if(native&&end-start>=256){
      const str=next.toString('latin1',start,end);
      for(const m of str.matchAll(/[A-Za-z0-9+/]+/g)){
        const len=m[0].length-m[0].length%4;
        if(len<256)continue;
        const at=start+m.index,bytes=Buffer.from(m[0].slice(0,len),'base64');
        raw(a,at);
        const h=Buffer.alloc(8);h.writeUInt32BE(len,4);
        parts.push(h,bytes);count++;a=at+len;
      }
    }
    raw(a,end);
  }
  while(pos+8<=next.length){
    const k=next.readUInt32LE(pos)^next.readUInt32LE(pos+4);
    let at=index.get(k);
    if(at===undefined||at<last||base.readUInt32LE(at)!==next.readUInt32LE(pos)){pos++;continue}
    let n=0;
    while(at+n<base.length&&pos+n<next.length&&base[at+n]===next[pos+n])n++;
    if(n<128||Math.abs((at-last)-(pos-start))>1048576&&n<4096){pos++;continue}
    while(pos>start&&at>last&&base[at-1]===next[pos-1]){at--;pos--;n++}
    literal(pos);
    const h=Buffer.alloc(8);h.writeInt32BE(n);h.writeUInt32BE(at,4);parts.push(h);count++;
    last=at+n;start=pos+=n;
  }
  literal(next.length);header.writeUInt32BE(count,12);return Buffer.concat(parts)
}
function rebuild(base,d){
  check(d.length>=80&&d.toString('latin1',0,4)==='GHU1'&&base.length===d.readUInt32BE(4));
  check.equal(sha(base),d.toString('hex',16,48));
  const size=d.readUInt32BE(8),count=d.readUInt32BE(12);
  check(size>0&&size<=128*MB&&count>0&&count<=65536);
  const out=Buffer.alloc(size);let p=80,w=0,last=0;
  for(let i=0;i<count;i++){
    const op=d.readInt32BE(p),n=Math.abs(op);p+=4;
    if(!op){
      const len=d.readUInt32BE(p);p+=4;
      const binary=len/4*3;
      check(len>=256&&len%4===0&&len<=size-w&&binary<=d.length-p);
      out.write(d.toString('base64',p,p+binary),w,len,'ascii');
      p+=binary;w+=len;continue;
    }
    check(n&&n<=size-w);
    if(op<0){check(n<=d.length-p);d.copy(out,w,p,p+n);p+=n}
    else{
      const a=d.readUInt32BE(p);p+=4;
      check(a>=last&&n<=base.length-a);base.copy(out,w,a,a+n);last=a+n
    }
    w+=n;
  }
  check(w===size&&p===d.length);check.equal(sha(out),d.toString('hex',48,80));return out;
}
function generate(kind,oldFile,newFile,dir){
  check(['ios','mobile'].includes(kind));
  const base=fs.readFileSync(oldFile),next=fs.readFileSync(newFile),native=kind==='mobile';
  const limit=native?32*MB:128*MB;
  check(base.length<=limit&&next.length<=limit,'Full file exceeds client limit: '+next.length);
  const d=make(base,next,native),from=sha(base),to=sha(next);
  const report={kind,from,to,old:base.length,full:next.length,patch:d.length,ops:d.readUInt32BE(12),savedPercent:+(100*(1-d.length/next.length)).toFixed(3)};
  check(rebuild(base,d).equals(next));
  if(from===to||d.length>Math.min(native?20*MB:16*MB,next.length*0.75)){
    console.log(JSON.stringify({...report,mode:from===to?'same':'full'}));return
  }
  const name=to+'/'+from+'.bin';
  fs.mkdirSync(path.join(dir,to),{recursive:true});
  fs.writeFileSync(path.join(dir,name),d);
  if(!native){
    const sw=fs.readFileSync(path.join(path.dirname(oldFile),'sw.js'),'utf8');
    const old=JSON.parse(sw.match(/^const release = (.*);$/m)[1]);
    const play=old.files.find(([f])=>f==='play.html');
    check(play[1]===from&&play[2]===base.length&&/^[a-f0-9]{64}$/.test(old.id));
    const meta={baseId:old.id,from,to,size:d.length,hash:sha(d)};
    fs.writeFileSync(path.join(dir,to,from+'.json'),JSON.stringify(meta)+'\n');
  }
  console.log(JSON.stringify({...report,mode:'delta',sha256:sha(d)}));
}
module.exports={sha,make,rebuild,generate};
if(require.main===module){
  check(process.argv.length===6,'node make.cjs ios|mobile OLD NEW OUTPUT_DELTA_DIR');
  generate(...process.argv.slice(2))
}
