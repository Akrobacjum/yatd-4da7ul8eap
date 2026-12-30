'use strict'
// Test the actual hit snippets and both description paths without a mock game loop.
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../out/game.html'),'utf8')
function part(a,b){
 const i=text.indexOf(a),j=text.indexOf(b,i+a.length)
 assert(i>=0&&j>i&&text.lastIndexOf(a)===i,a)
 return text.slice(i,j)
}
const t3=i=>i.a,t3B=i=>i.b
const imp=new Function('run','fl','it','tgt','t3','t3B','addFear','const pw=1,cpow=1;'+part('const repeat11='," hit++;\n          const has=tgt.inv.length"))
const siren=new Function('run','it','tgt','t3','t3B','setStatus',part("if (setStatus(tgt, 'seduced', run.heartXp12","hit++; floatHero(tgt, L('Zew...'")+'}')
const note=new Function('run','t3','t3B','L',part('  function itemDetails11(type,base,it){','  function showTip(t, b, how) {')+';return itemDetails11')
for(const [run,it,first] of [[{heartXp12:true,wave:1},{},true],[{heartXp12:true,wave:4},{},true],[{heartXp12:true,wave:5},{},false],[{wave:1},{},false],[{wave:1,heartXp12:true},{a:true},false],[{wave:1,heartXp12:true},{b:true},false]]){
 const fear=[],duration=[],subject={},other={}
 for (const [t,time] of [[subject,0],[other,2],[subject,9],[subject,19]]){
   imp(run,{time},it,t,t3,t3B,(_,n)=>fear.push(n))
   siren(run,it,t,t3,t3B,(_,s,d)=>{duration.push(d);return time!==2})
 }
 assert.deepEqual(fear,[20,20,first?8:20,20])
 assert.deepEqual(duration,[4,4,first?2:4,first?2:4])
 assert(!other.sirenCall11)
 for(const i of [0,1]){
  const more=note(run,t3,t3B,(...v)=>v[i])
  for(const key of ['imp','siren','skeleton','shade','ghost','coffin','zombie'])assert.equal(more(key,'base',it)!=='base',first)
  assert.equal(more('ogre','base',it),'base')
 }
}
console.log('PASS 6 rule sets, independent targets, rejection, boundary at 10 s, both rank III branches, 7 tips PL/EN')
