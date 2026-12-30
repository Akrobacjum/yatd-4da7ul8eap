'use strict'
// Replay comparisons only for previously reached seventh waves, never fresh maps.
// Run from repo root or pass a flat folder of JSON archives and an output path.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out'))
const dest=path.resolve(process.argv[3]||path.join(root,'rc8/development8.json'))
const inputs=[]
function read(name) {
 let f=path.join(root,name+'.json')
 if(!fs.existsSync(f))f=path.join(root,path.basename(f))
 assert.notEqual(f,dest);inputs.push(name+'.json')
 return JSON.parse(fs.readFileSync(f,'utf8'))
}
const id=x=>[x.group,x.seed,x.family,x.mode,x.partner||''].join('/')
const single=x=>x.mode==='family'
const map=a=>new Map(a.map(r=>[id(r),r]))
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)||0),0)
const round=x=>+(x.toFixed(4))
const old=read('rc7/late7'),candidate=read('rc8/late8'),original=map(old.results),now=map(candidate.results)
assert.equal(original.size,183);assert.equal(now.size,183)
for(const [k,v] of original){
 const x=now.get(k)
 assert.equal(x.layout,v.layout)
 assert.equal(x.start,v.start)
 assert.equal(x.start,22)
 assert.deepEqual(x.history.slice(0,6),v.history.slice(0,6))
 if(single(x))assert.deepEqual(x.history,v.history,k)
}
const proof7=read('rc7/proof7'),proof8=read('rc8/proof8')
assert.equal(new Set(proof8.map(x=>x.family)).size,9)
for(const x of proof8){
 assert(x.won)
 assert.deepEqual(x.history,proof7.find(y=>x.family===y.family).history,x.family)
}
const experiments={}
function tally(a){
 return {n:a.length,held:sum(a,t=>t.held),pass7:sum(a,t=>t.held>=7),finals:sum(a,t=>t.held>=9),won:sum(a,t=>t.held===10)}
}
const score=a=>Object.fromEntries(['mixed','pair'].map(mode=>[mode,tally(a.filter(t=>t.mode===mode))]))
experiments.RC7=score(old.results.filter(t=>t.group!=='duos'))
for(const exp of ['overlap','sequence','grouped','payout','combined','first8','reserve8']){
 const {hash,results}=read('rc8/'+exp)
 assert.equal(hash,old.hash)
 for(const variant of new Set(results.map(t=>t.variant))){
   const a=results.filter(t=>t.variant===variant)
   assert.equal(map(a).size,86)
   assert.equal(a.length,86)
   a.forEach(x=>assert.equal(x.was,original.get(id(x)).held))
   if(variant==='seriesfree')for(const x of a)assert.equal(now.get(id(x)).held,x.held,id(x))
   experiments[variant]=score(a)
 }
}
function summary(a){
 const w=a.map(t=>t.history[6]),rows=a.flatMap(t=>t.history.slice(6))
 const earned=sum(w,t=>t.earned),spent=sum(w,t=>t.wallet-t.reserveLeft)
 return {...tally(a),thefts:sum(w,t=>t.reason==='theft'),hunger:sum(w,t=>t.reason==='hunger'),
    progress:round(sum(w,t=>t.fed/t.need)/w.length),greed:round(sum(w,t=>t.greed)/w.length),
    wallet:round(sum(w,t=>t.wallet)/w.length),earn:round(earned/w.length),
    return7:round(earned/spent),returnLate:round(sum(rows,t=>t.earned)/sum(rows,t=>t.wallet-t.reserveLeft)),
    fleeing:round(sum(w,t=>t.econ?.fleeFear)/w.length)}
}
function describe(list){
 const base=list.filter(t=>t.group!=='duos')
 const mix=base.filter(t=>!single(t)),solo=base.filter(single),both=[]
 const m=map(base)
 for(const t of mix){
   const f=m.get(id({...t,mode:'family',partner:null}))
   if(f)both.push([f,t])
 }
 return {solo:summary(solo),mix:summary(mix),wide:summary(mix.filter(t=>t.mode==='mixed')),pair:summary(mix.filter(t=>t.mode==='pair')),
         matched:[0,1].map(k=>summary(both.map(a=>a[k]))),focus:summary(list.filter(t=>t.group==='duos'))}
}
const result={inputs,hash:candidate.hash,rc7:describe(old.results),rc8:describe(candidate.results),experiments,proof:proof8.map(x=>x.family),
 changes:old.results.filter(x=>x.held!==now.get(id(x)).held).map(x=>[id(x),x.held,now.get(id(x)).held])}
fs.writeFileSync(dest,JSON.stringify(result,null,2))
for(const key of ['rc7','rc8'])console.log(key,Object.entries(result[key]).map(([k,a])=>[k,...(k==='matched'?a.map(t=>t.pass7):[a.n,a.pass7,a.held,a.finals,a.won,a.return7])]))
console.log('PASS',result.proof.length,'solo victories,',original.size,'compared,',result.changes.length,'changed')
