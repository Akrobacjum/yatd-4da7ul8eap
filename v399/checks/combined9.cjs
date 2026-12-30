'use strict'
// Descriptive pooled check. Only the second panel was untouched after
// the decision to revisit the first candidate. Do not mix in first9.html.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const [left,right,file]=process.argv.slice(2)
const root=path.join(__dirname,'../out/rc9')
const dirs=[left||path.join(root,'recheck'),right||path.join(root,'second')]
const dest=file||path.join(root,'combined9.json')
const read=(dir,v)=>['fresh','shop'].map(s=>JSON.parse(fs.readFileSync(path.join(dir,s+'-'+v+'.json'),'utf8')))
const versions=['398','RC8','RC9']
const hashes=Object.fromEntries(versions.map(v=>[v,read(dirs[0],v)[0].hash]))
assert.equal(hashes.RC9,'b12fc5e8187f0ae29aae0462b22f6051ebf6eddc8ff301d6cb18a8dfb3510fc8')
const count=(rows,fn)=>rows.reduce((s,x)=>s+Number(fn(x)),0)
const round=n=>+n.toFixed(5)
const key=x=>[x.seed,x.family,x.mode,x.partner||''].join('/')
const index=a=>new Map(a.map(r=>[key(r),r]))
const groups=[],rows={},seen=new Set()
for(const v of versions){
 const all=rows[v]=[]
 for(const dir of dirs){
  const [base,shop]=read(dir,v)
  if(v==='398')groups.push(base.seeds.slice(0,12),base.seeds.slice(12),shop.seeds)
  for(const set of [base,shop]){
   assert.equal(hashes[v],set.hash)
   for(const r of set.results){all.push(r);seen.add(r.shape)}
  }
 }
 assert.equal(index(all).size,1152);assert.equal(all.length,1152)
}
const seeds=groups.flat()
assert.equal(seen.size,64)
assert.equal(new Set(seeds).size,64)
const base=index(rows['398']),ref=index(rows.RC8)
for(const r of rows.RC9){
 const q=ref.get(key(r))
 assert.equal(r.shape,q.shape)
 assert.equal(r.shape,base.get(key(r)).shape)
 if(r.mode==='family')assert.deepEqual(r.history,q.history)
}
const single=r=>r.mode==='family'
function tally(a){
 const w=a.flatMap(r=>r.history.filter(h=>h.n<=6))
 return {runs:a.length,pass:Array.from({length:10},(_,i)=>count(a,r=>r.held>i)),early:count(a,r=>Math.min(r.held,6)),
   held:count(a,r=>r.held),wins:count(a,r=>r.won),hunger:count(w,h=>h.reason==='hunger'),theft:count(w,h=>h.reason==='theft'),
   earlyReturn:round(count(w,h=>h.earned)/count(w,h=>h.wallet-h.reserveLeft))}
}
function totals(a){
 const solo=a.filter(single),mix=a.filter(r=>!single(r)),s=new Map(solo.map(r=>[r.seed+'-'+r.family,r]))
 const pairs=[0,0,0]
 for(const r of mix)pairs[1+Math.sign(r.held-s.get(r.seed+'-'+r.family).held)]++
 return {solo:tally(solo),mix:tally(mix),all:tally(a),pairs}
}
const summary={}
for(const [name,subset] of Object.entries({all:seeds,broad:groups[0].concat(groups[3]),duos:groups[1].concat(groups[4]),shop:groups[2].concat(groups[5])})){
 summary[name]=Object.fromEntries(versions.map(v=>[v,totals(rows[v].filter(r=>subset.includes(r.seed)))]))
}
const perBoard=seeds.map(s=>{
 const [old,rc8,rc9]=versions.map(v=>totals(rows[v].filter(r=>r.seed===s)))
 return ['early','held','wins'].flatMap(k=>[(rc9.mix[k]-rc9.solo[k])/9,(rc9.all[k]-old.all[k])/18,(rc9.mix[k]-rc8.mix[k])/9])
})
let state=913612
const rnd=n=>Math.floor((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296*n)
const labels=['early','held','wins'].flatMap(k=>['mix_solo','RC9_398','mix_RC9_RC8'].map(s=>k+'_'+s))
const sims=labels.map(()=>new Float64Array(20000))
for(let j=0;j<20000;j++){
 let offset=0
 for(const g of groups){
  for(let i=0;i<g.length;i++){
   const p=perBoard[offset+rnd(g.length)]
   for(let c=0;c<labels.length;c++)sims[c][j]+=p[c]/64
  }
  offset+=g.length
 }
}
const intervals=Object.fromEntries(labels.map((label,i)=>{
 const a=sims[i].sort()
 return [label,[round(count(perBoard,r=>r[i])/64),round(a[499]),round(a[19499])]]
}))
const result={hashes,maps:64,sameSolo:576,method:'Descriptive paired map bootstrap, 20000 draws within six panel-by-policy strata. Per start, wins as a fraction. Pairs are solo ahead, tied, mix ahead. The first panel informed further development.',summary,intervals}
fs.writeFileSync(dest,JSON.stringify(result,null,2))
console.log('PASS',result.maps,result.sameSolo,intervals)
