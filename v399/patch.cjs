
'use strict'
module.exports=function edit(html,apply){
 let s=html
 const find=(a,from=0)=>{const i=s.indexOf(a,from);if(i<0)throw Error('Missing 398 anchor '+a.slice(0,120));return i}
 function put(a,b){const i=find(a);if(s.indexOf(a,i+a.length)!==-1)throw Error('Not unique '+a.slice(0,100));s=s.slice(0,i)+b+s.slice(i+a.length)}
 function span(a,b,make){const i=find(a),j=find(b,i+a.length);s=s.slice(0,i)+(typeof make==='function'?make(s.slice(i,j)):make)+s.slice(j)}
 apply({put,span,after:(a,b)=>put(a,a+b),before:(a,b)=>put(a,b+a),all:(a,b)=>{find(a);s=s.replaceAll(a,()=>b)},get:()=>s})
 return s
}

