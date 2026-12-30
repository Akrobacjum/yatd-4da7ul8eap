'use strict'
// Portable paired diagnostics. Treat a whole map, not nine starts on the
// same map, as one resampling unit. Use the same draw on every version.
// The strata are broad mixes, rotating pairs and card-first broad mixes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
// In the repository --second selects the later folder. A supplied folder
// is always inspected directly so zip exports need no extra flags.
const second=process.argv.includes('--second')
const [dir,file]=process.argv.slice(2).filter(s=>s!=='--second')
const root=path.resolve(dir||path.join(__dirname,'../out/rc9',second?'second':'validation'))
const dest=path.resolve(file||path.join(root,'wave9.json'))
const versions=['398','RC8','RC9'],series=['fresh','shop']
const read=(k,v)=>{
 const f=path.join(root,k+'-'+v+'.json')
 assert.notEqual(f,dest)
 const a=JSON.parse(fs.readFileSync(f,'utf8'));assert.equal(a.tag,v)
 return a
}
const source=Object.fromEntries(versions.map(v=>[v,series.map(s=>read(s,v))]))
const [initial,secondary]=source['398']
const archiveSize=Object.keys(initial.archive).length
assert([72,104].includes(archiveSize))
if(second)assert.equal(archiveSize,104)
assert.equal(Object.keys(secondary.archive).length,archiveSize+20)
const mapGroups=[source.RC9[0].seeds.slice(0,12),source.RC9[0].seeds.slice(12),source.RC9[1].seeds]
assert.deepEqual(mapGroups.map(x=>x.length),[12,8,12])
const seeds=mapGroups.flat()
assert.equal(new Set(seeds).size,32)
const known=new Set(Object.values(initial.archive))
const newShapes=new Set([initial,secondary].flatMap(a=>a.results.map(r=>r.shape)))
assert.equal(newShapes.size,32)
assert(!seeds.some(s=>Object.hasOwn(initial.archive,s)))
assert(![...newShapes].some(h=>known.has(h)))
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0)
const round=x=>Number.isFinite(x)?+x.toFixed(5):null
const key=x=>[x.seed,x.family].join('/')
const id=x=>[key(x),x.mode,x.partner||''].join('/')
const solo=x=>x.mode==='family'
const map=a=>new Map(a.map(r=>[id(r),r]))
const rows=Object.fromEntries(versions.map(v=>[v,source[v].flatMap(a=>a.results)]))
const all=map(rows['398'])
assert.equal(all.size,576)
for(const v of versions){
 const r=rows[v]
 assert.equal(map(r).size,576)
 for(const x of r){
   const b=all.get(id(x))
   const start=y=>[y.shape,y.layout,y.start,y.history[0].party,y.history[0].need,y.bot]
   assert.deepEqual(start(x),start(b))
 }
}
function one(a,b,n){
 const both=a.filter((x,i)=>x.reached>=n&&b[i].reached>=n)
 const second=b.filter((x,i)=>x.reached>=n&&a[i].reached>=n)
 function summary(rows){
   const w=rows.map(x=>x.history[n-1]).filter(Boolean)
   const cost=sum(w,t=>t.wallet-t.reserveLeft)
   return {in:w.length,held:sum(rows,r=>r.held>=n),hunger:sum(w,t=>t.reason==='hunger'),theft:sum(w,t=>t.reason==='theft'),
     wallet:round(sum(w,t=>t.wallet)/w.length),greed:round(sum(w,t=>t.greed)/w.length),return:round(sum(w,t=>t.earned)/cost)}
 }
 const bins=[0,0,0,0]
 for(let j=0;j<a.length;j++)bins[2*Number(a[j].held>=n)+Number(b[j].held>=n)]++
 const paired=[0,0,0,0]
 for(let j=0;j<both.length;j++)paired[2*Number(both[j].held>=n)+Number(second[j].held>=n)]++
 return {wave:n,all:[summary(a),summary(b)],both:[summary(both),summary(second)],fromStart:bins,afterBothReached:paired}
}
function compare(a,b){
 assert.equal(a.length,b.length)
 for(const [i,x] of a.entries()){
   assert.equal(x.shape,b[i].shape)
   assert.equal(x.family,b[i].family)
 }
 return Array.from({length:10},(_,i)=>one(a,b,i+1))
}
function pairs(group){
 const current=Object.fromEntries(versions.map(v=>[v,rows[v].filter(r=>group.includes(r.seed))]))
 const result={}
 for(const v of versions){
    const only=new Map(current[v].filter(solo).map(r=>[key(r),r]))
    const mix=current[v].filter(r=>!solo(r))
    result['solo_mix_'+v]=compare(mix.map(t=>only.get(key(t))),mix)
 }
 for(const v of ['398','RC8']){
    const old=map(current[v])
    for(const [name,fn] of [['solo',solo],['mix',x=>!solo(x)]]){
       const newer=current.RC9.filter(fn)
       result[v+'_RC9_'+name]=compare(newer.map(t=>old.get(id(t))),newer)
    }
 }
 return result
}
// Per map and strategy, preserve cumulative survival and realized economic
// return on all attempted waves, including the last failed one.
function metrics(r){
 const x=r.flatMap(q=>q.history),e=x.filter(w=>w.n<=6)
 return [r.length,sum(r,q=>Math.min(q.held,6)),sum(r,q=>q.held),
  sum(r,q=>q.reached>=7),sum(r,q=>q.reached===10),sum(r,q=>q.won),
  sum(e,t=>t.reason==='hunger'),sum(e,t=>t.reason==='theft'),
  sum(e,t=>t.earned),sum(e,t=>t.wallet-t.reserveLeft),
  sum(x,t=>t.earned),sum(x,t=>t.wallet-t.reserveLeft)]
}
const perBoard=seeds.map(s=>versions.flatMap(v=>{
 const g=rows[v].filter(r=>r.seed===s),a=g.filter(solo),b=g.filter(x=>!solo(x))
 assert.equal(a.length,9);assert.equal(b.length,9)
 return [metrics(a),metrics(b),metrics(g)]
}))
const dims=['meanHeld1to6','meanHeld','reached7pp','finalsPP','winPP','earlyHungerPP','earlyTheftPP','return1to6','returnAll']
const stats=([n,early,held,reached,finals,wins,hunger,theft,e,c,all,spent])=>
 [early/n,held/n,100*reached/n,100*finals/n,100*wins/n,100*hunger/n,100*theft/n,e/c,all/spent]
const changes={
  RC8_vs398_solo:[3,0],RC8_vs398_mix:[4,1],RC8_vs398_pool:[5,2],
  RC9_vs398_solo:[6,0],RC9_vs398_mix:[7,1],RC9_vs398_pool:[8,2],
  RC9_vsRC8_solo:[6,3],RC9_vsRC8_mix:[7,4],RC9_vsRC8_pool:[8,5],
  mix_vs_solo_398:[1,0],mix_vs_solo_RC8:[4,3],mix_vs_solo_RC9:[7,6],
  gapChange_RC9_vsRC8:[7,6,4,3],gapChange_RC9_vs398:[7,6,1,0]
}
const effects=Object.entries(changes)
function delta(array,k,[i,j,u,v]){
 const d=array[i][k]-array[j][k]
 return u==null?d:d-(array[u][k]-array[v][k])
}
function drawStats(ix){
 const sums=Array.from({length:9},()=>new Float64Array(12))
 for(const i of ix){
   const a=perBoard[i]
   for(let j=0;j<9;j++)for(let k=0;k<12;k++)sums[j][k]+=a[j][k]
 }
 return sums.map(stats)
}
const reps=20000
function intervals(){
 let state=9908103
 const pick=n=>Math.floor((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296*n)
 const central=drawStats(seeds.map((_,i)=>i))
 const samples=effects.map(()=>dims.map(()=>new Float64Array(reps)))
 const ix=new Int32Array(32)
 for(let r=0;r<reps;r++){
    let from=0
    for(const g of mapGroups){
       for(let j=0;j<g.length;j++)ix[from+j]=from+pick(g.length)
       from+=g.length
    }
    const a=drawStats(ix)
    for(let i=0;i<effects.length;i++)for(let k=0;k<dims.length;k++)samples[i][k][r]=delta(a,k,effects[i][1])
 }
 const out={}
 for(const [i,[name,cols]] of effects.entries()){
   out[name]=Object.fromEntries(dims.map((key,k)=>{
     const d=samples[i][k].sort()
     const values=perBoard.map(a=>round(delta(a.map(stats),k,cols)))
     const split=[sum(values,v=>v<0),sum(values,v=>v===0),sum(values,v=>v>0)]
     return [key,{estimate:round(delta(central,k,cols)),lower:round(d[499]),upper:round(d[19499]),maps:split}]
   }))
 }
 return out
}
const result={
 ...(archiveSize===104?{archiveSize}:{}),versions,method:{replicates:reps,estimator:'stratified paired map percentile bootstrap',confidence:0.95,unit:'map',
    strataSizes:mapGroups.map(g=>g.length),seed:9908103,PP:'percentage point difference from all starts',
    maps:['negative','zero','positive'],paired:['neither','second only','first only','both'],
    caveat:'Descriptive intervals for the tested policies and sample strata. No correction for multiple comparisons. Very rare wins can produce unreliable or degenerate intervals.'},
 intervals:intervals(),pairs:{all:pairs(seeds),fresh:pairs(mapGroups.slice(0,2).flat()),broad:pairs(mapGroups[0]),rotating:pairs(mapGroups[1]),shop:pairs(mapGroups[2])}
}
fs.writeFileSync(dest,JSON.stringify(result,null,2))
for(const [k,v] of Object.entries(result.intervals)){
 const row=['meanHeld1to6','meanHeld','winPP','returnAll'].map(field=>{
   const {estimate,lower,upper}=v[field]
   return estimate+' ['+lower+', '+upper+']'
 })
 console.log(k,row.join('  '))
}
