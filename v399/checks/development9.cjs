'use strict'
// Descriptive statistics for the tuning set only. No prospective map is read.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out/rc9'))
const prev=process.argv[2]?root:path.join(root,'../rc8/validation')
const read=(dir,f)=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))
const versions=['398','RC8']
const original=v=>['fresh','shop'].flatMap(series=>read(prev,series+'-'+v+'.json').results)
const key=x=>[x.seed,x.family,x.mode,x.partner||''].join('/')
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0)
const round=x=>+x.toFixed(5)
const stats=a=>{
 const early=a.flatMap(x=>x.history.slice(0,6))
 return {runs:a.length,passed:Array.from({length:10},(_,i)=>sum(a,x=>x.held>i)),
  early:sum(a,x=>Math.min(x.held,6)),all:sum(a,x=>x.held),
  incomePerCost:round(sum(early,w=>w.earned)/sum(early,w=>w.wallet-w.reserveLeft)),
  hunger:sum(early,w=>w.reason==='hunger'),theft:sum(early,w=>w.reason==='theft'),
  changedFinish:sum(a,x=>x.was!=null&&x.was!==x.held),
  winsGained:sum(a,x=>x.was!=null&&x.was<10&&x.held===10),winsLost:sum(a,x=>x.was===10&&x.held<10)}
}
const out={groups:{},files:['first.json','joint.json','blend.json','follow.json']},base=original('RC8')
const orig=new Map(base.filter(x=>x.mode!=='family').map(x=>[key(x),x]))
const variants={}
for(const file of out.files){
 const {hash,results}=read(root,file)
 out.base??=hash
 assert.equal(hash,out.base)
 for(const x of results){
   assert.equal(x.was,orig.get(key(x)).held)
   assert.equal(x.history.length,Math.min(x.held+1,10))
   ;(variants[x.variant]??=[]).push(x)
 }
}
for(const [v,a] of Object.entries(variants)){
 assert.equal(a.length,288)
 assert.equal(new Set(a.map(key)).size,288)
}
for(const g of ['all','broad','duo','shop','normal']){
 const pick=q=>g==='duo'?q.mode==='pair':g==='shop'?!!(q.bot||q.shop):g==='normal'?q.mode==='mixed'&&!(q.bot||q.shop):g==='broad'?q.mode==='mixed':true
 const rows=out.groups[g]={}
 const selected=new Set([...orig.values()].filter(pick).map(q=>q.seed))
 for(const v of versions){
   const all=original(v).filter(x=>selected.has(x.seed))
   for(const solo of [true,false])rows[v+(solo?'solo':'mix')]=stats(all.filter(x=>(x.mode==='family')===solo))
 }
 for(const v of Object.keys(variants).sort())rows[v]=stats(variants[v].filter(pick))
 for(const [k,val] of Object.entries(rows))assert.equal(val.runs,rows.RC8mix.runs)
}
const proof=v=>read(process.argv[2]?root:path.join(root,'../rc'+v),'proof'+v+'.json')
const p=proof(8),q=proof(9)
assert.equal(q.length,9)
assert.equal(new Set(q.map(x=>x.family)).size,9)
for(const x of q){
 const y=p.find(y=>y.family===x.family)
 assert.equal(x.won,true)
 assert.equal(x.history.length,10)
 assert.deepEqual(x.history,y.history)
}
out.proof=q.map(x=>x.family)
const final=read(root,'strict.json')
assert.equal(final.length,9)
assert.equal(new Set(final.map(x=>x.family)).size,9)
for(const x of final)assert.deepEqual(x.history,p.find(y=>x.family===y.family).history)
out.finalProof=final.map(x=>x.family)
fs.writeFileSync(process.argv[3]||path.join(root,'development9.json'),JSON.stringify(out,null,2))
for(const [k,r] of Object.entries(out.groups.all))console.log(k,r.early,r.all,r.passed.join('/'),r.incomePerCost)
