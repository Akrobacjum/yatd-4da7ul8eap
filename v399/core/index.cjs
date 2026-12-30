
'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=function(input){
 const pos=input.lastIndexOf('\n<script>\n');if(pos>0)return input.slice(0,pos+10)+module.exports(input.slice(pos+10));
 let s=input;
 const once=(source,needle,replacement)=>{
   const p=source.indexOf(needle);
   if(p<0||source.indexOf(needle,p+needle.length)>=0)throw Error('Missing or ambiguous 399 core anchor '+JSON.stringify(needle.slice(0,125)));
   return source.slice(0,p)+replacement+source.slice(p+needle.length);
 };
 const put=(a,b)=>{s=once(s,a,b)},before=(a,b)=>put(a,b+a),after=(a,b)=>put(a,a+b);
 const range=(a,b,replacement)=>{
   const left=s.indexOf(a),right=s.indexOf(b,left);
   if(left<0||right<0||right<=left)throw Error('Bad range '+a+' → '+b);
   s=s.slice(0,left)+replacement+s.slice(right);
 };
 const tools={put,after,before,range,once,get:()=>s,set:t=>s=t};
 for(const file of ['research','migration','catalog','engine','loot','families','pending','floor','legacy','account','build-ui'])require('./'+file+'.cjs')(tools);
 return s
};
if(require.main===module){
 let input=fs.readFileSync(path.resolve(__dirname,'../../ios/play.html'),'utf8');
 fs.writeFileSync(path.resolve(__dirname,'core.html'),module.exports(input));
}
