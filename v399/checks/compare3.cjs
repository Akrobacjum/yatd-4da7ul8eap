
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>{const a=JSON.parse(fs.readFileSync(file,'utf8'));return a.results||a}
const set=(key,v)=>key.split(',').flatMap(read).filter(r=>r.version===v)
const [dst,ref,rc2,rc3,rot398,rot2,rot3]=process.argv.slice(2)
const pool=[set(ref,398),set(rc2,399),set(rc3,399)],rot=[read(rot398),read(rot2),read(rot3)]
const id=r=>[r.family,r.seed,r.mode,r.partner||''].join('.')
const sum=(s,fn)=>s.reduce((n,r)=>n+Number(fn(r)),0)
const round=x=>Math.round(x*1000)/1000
function summarize(s){
 const first=s.map(x=>x.history[0])
 const spend=sum(first,x=>x.wallet-x.reserveLeft),gross=sum(first,x=>x.earned)
 return {n:s.length,held:sum(s,x=>x.held),avg:round(sum(s,x=>x.held)/s.length),win:sum(s,x=>x.won),
  finals:sum(s,x=>x.reached===10),theft:sum(s,x=>x.reason==='theft'),hunger:sum(s,x=>x.reason==='hunger'),
  first:{held:sum(s,x=>x.held>=1),seconds:round(sum(first,x=>x.seconds)/s.length),gross:round(gross/s.length),spent:round(spend/s.length),perSpent:round(gross/spend),greed:round(sum(first,x=>x.greed)/s.length)},
  wave2:sum(s,x=>x.held>=2),wave5:sum(s,x=>x.held>=5)}
}
const out={}
for(const [name,sets] of Object.entries({fixed:pool,rotating:rot,all:pool.map((s,i)=>s.concat(rot[i]))})){
 const data=out[name]={}
 const baseline=new Map(sets[0].map(r=>[id(r),r]))
 for(const [i,s] of sets.entries()){
   assert.equal(s.length,baseline.size)
   assert.equal(new Set(s.map(id)).size,s.length)
   for(const r of s){
     const b=baseline.get(id(r))
     assert.equal(r.layout,b.layout);assert.deepEqual(r.history[0].party,b.history[0].party)
     assert.equal(r.start,b.start);assert.equal(r.start,22)
     // Later bills depend on actual demons, cards, omens and debts.
     assert.equal(r.history[0].need,b.history[0].need)
     if(i===2){
       const v=sets[1].find(a=>id(a)===id(r))
       assert.deepEqual(r.history[0].buys,v.history[0].buys)
     }
   }
   const a=s.filter(r=>r.mode==='family'),b=s.filter(r=>r.mode!=='family')
   assert.equal(a.length,b.length)
   for(const r of a){const x=b.find(m=>m.family===r.family&&m.seed===r.seed);assert.equal(x.layout,r.layout);assert.deepEqual(x.history[0].party,r.history[0].party)}
   if(name==='rotating')assert.equal(new Set(b.map(r=>r.family+'/'+r.partner)).size,72)
   const z=data[['0.39.8','RC2','RC3'][i]]={solo:summarize(a),mixed:summarize(b),byFamily:{}}
   for(const key of new Set(s.map(v=>v.family)))z.byFamily[key]={solo:summarize(a.filter(r=>r.family===key)),mixed:summarize(b.filter(r=>r.family===key))}
   console.log(name,i,...[z.solo,z.mixed].map(k=>[k.n,k.held,k.avg,k.finals,k.win].join('/')))
 }
}
fs.mkdirSync(path.dirname(dst),{recursive:true})
fs.writeFileSync(dst,JSON.stringify(out,null,2))
