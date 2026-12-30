
'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
require('./fixtures.js');
const types=Object.keys(GHArt399.slots),old=Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname,'../../ios/play.html'),'utf8').match(/^const PlaceRegistry39=(\{[^\n;]+\})/m)[1])).slice(0,34);
const variants=['I','II','IIIA','IIIB'];
const traps=types.filter(id=>!['purse','forgery'].includes(id));
assert.equal(traps.length,20);
let states=0,cost=0;
for(const id of [...types,...old,'ashCase','vertigoCase','organCase']){
 let kit=GHArt399.kit(id)||GHArt399.extend({m:[],models:Object.fromEntries(variants.map(v=>[id+'-'+v,{}]))});
 const counts=[];
 for(const suffix of variants){
   const model=kit.models[id+'-'+suffix];
   for(let j=0;j<=12;j++){
     const phase=j/12;
     const pose=GHArt399.sample(model,id,suffix,phase,kit);
     let n=0,minZ=Infinity,maxZ=-Infinity;
     for(const q of Object.values(pose)){
       const {v,t}=q;
       assert(v?.length&&v.length%3===0);
       assert(t?.length&&t.length%4===0);
       for(const x of v)if(!Number.isFinite(x))throw Error('Nonfinite coordinate '+id+' '+j);
       for(let i=2;i<v.length;i+=3){minZ=Math.min(minZ,v[i]);maxZ=Math.max(maxZ,v[i]);}
       for(let i=0;i<t.length;i++)if(t[i]>=(i%4===3?kit.m.length:v.length/3))throw Error('Invalid facet '+id+' '+j+' '+t[i]+' '+i%4+' '+kit.m.length);
       n+=t.length/4;
     }
     if(types.includes(id))assert(n>0&&maxZ>minZ,id+' missing 3D geometry');
     if(j===0)counts.push(n);states++;cost+=n;
   }
 }
 if(traps.includes(id))assert.equal(new Set(counts).size,4,id+' missing grade geometry');
 if(require.main===module)console.log(id,counts.join('/'));
}
console.log({states,cost})
