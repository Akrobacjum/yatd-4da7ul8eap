
'use strict';
const fs=require('node:fs');
module.exports=function transform(input){
 const start=input.lastIndexOf('\n<script>\n')+10;
 if(start>9)return input.slice(0,start)+transform(input.slice(start));
 let s=input;
 const missing=[];
 function fix(a,b){
  if(a===b)return;
  const i=s.indexOf(a);
  if(i<0){missing.push(a.slice(0,100));return}
  if(s.indexOf(a,i+a.length)!==-1)throw Error('Ambiguous 399 hook '+a);
  s=s.slice(0,i)+b+s.slice(i+a.length);
 }
 const helpers={before:(a,b)=>fix(a,b+a),after:(a,b)=>fix(a,a+b),fix,get:()=>s,maybe:(a,b)=>{if(s.includes(a))fix(a,b)}};
 for(const k of ['orders','dialogue','hooks','office','reports','exchange','cards'])require('./'+k+'.cjs')(helpers);
 if(missing.length)throw Error('Missing 399 hooks '+JSON.stringify(missing));
 if(!s.includes('const c399='))throw Error('399 collections requires core first');
 return s;
};
if(require.main===module){
 let s=module.exports(require('../core/index.cjs')(fs.readFileSync(__dirname+'/../../ios/play.html','utf8')));
 fs.writeFileSync(__dirname+'/result.html',s);
 new (require('node:vm').Script)(s.slice(s.lastIndexOf('\n<script>\n')+10,s.lastIndexOf('</script>')));
}
