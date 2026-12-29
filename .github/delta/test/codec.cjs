'use strict';
const assert=require('node:assert/strict');
const {make,rebuild}=require('../make.cjs');
const {createHash}=require('node:crypto');
let n=0,invalid=0;
function data(count){
  const blocks=[];
  for(let i=0;i<Math.ceil(count/32);i++)blocks.push(createHash('sha256').update('Gloomheart '+(n++)).digest());
  return Buffer.concat(blocks).subarray(0,count);
}
function reject(base,d){assert.throws(()=>rebuild(base,d));invalid++}
let valid=0;
for(const native of [false,true]){
  const base=data(90000);
  for(const size of [1,7,128,255,256,257,511,512,1024,32768,65536,65540,80000]){
    const literal=Buffer.from(data(size).toString('base64'));
    for(const to of [literal,Buffer.concat([base.subarray(0,2000),literal,base.subarray(2700)]),base.subarray(size)]){
      const d=make(base,to,native);assert(d.equals(make(base,to,native)));
      assert(rebuild(base,d).equals(to));valid++;
      for(const ix of [0,4,8,12,16,48,80,d.length-1]){
        const bad=Buffer.from(d);bad[ix]^=128;reject(base,bad);
      }
      reject(base,d.subarray(0,-1));reject(base,Buffer.concat([d,Buffer.of(1)]));
      reject(base.subarray(0,-1),d);
    }
  }
}
console.log({valid,invalid});
