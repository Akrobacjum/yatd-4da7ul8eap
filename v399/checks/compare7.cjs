'use strict'
// Portable reproduction: node compare7.cjs . report7.json
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out'))
const dest=path.resolve(process.argv[3]||path.join(root,'rc7/report7.json'))
const inputs=[]
function read(name) {
 let f=path.join(root,name+'.json')
 if(!fs.existsSync(f))f=path.join(root,path.basename(f))
 assert.notEqual(f,dest)
 inputs.push(name+'.json')
 return JSON.parse(fs.readFileSync(f,'utf8'))
}
const get=name=>read(name).results
const old=['mix3/paired3','mix3/hold3','rc3/rot398','rc4/fresh3'].flatMap(get).filter(x=>x.version===398)
const rc6=get('rc6/confirmed6'),focus6=get('rc6/focus6'),extra=get('rc6/held6')
const runs=read('rc7/late7')
const candidate=read('rc7/late7final')
const alternatives=read('rc7/scares7')
assert.equal(candidate.results.length,runs.results.length)
const selected=read('rc7/proof7')
const previous=read('rc6/strict6')
const audit=read('rc7/tales')
const tests={tales:audit,gear:read('rc7/gear'),limit:read('rc7/limit'),response:read('rc7/response'),settle:read('rc7/settle')}
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)||0),0),round=n=>Math.round(n*1000)/1000
const avg=(a,f)=>a.length?round(sum(a,f)/a.length):null
const id=x=>[x.family,x.seed,x.mode,x.partner||''].join('/')
const single=r=>r.mode==='family'
assert.equal(alternatives.results.length,2*runs.results.filter(t=>!single(t)).length)
const map=a=>new Map(a.map(r=>[id(r),r]))
function start(r) {
 const t=r.history[0]
 assert.equal(r.start,22);assert.equal(r.held,r.won?10:r.reached-1)
 assert.equal(r.history.length,r.reached)
 return [r.layout,r.start,t.party,t.need]
}
function match(a,b,n,early=false){
 assert.equal(a.length,n)
 const ref=map(a)
 assert.equal(ref.size,n);assert.equal(map(b).size,n)
 for(const x of b){
   const y=ref.get(id(x))
   assert.deepEqual(start(x),start(y))
   if(early){
     for(const [j,w] of y.history.slice(0,5).entries()){
       const {econ,g0,...log}=x.history[j]
       assert.deepEqual(log,w)
     }
   }
 }
}
function summary(k){
 const all=k.flatMap(r=>r.history),w=all.filter(t=>t.n>=6),six=w.filter(t=>t.n===6)
 function money(a){
   const expense=sum(a,t=>t.wallet-t.reserveLeft)
   return {waves:a.length,earned:avg(a,t=>t.earned),greed:avg(a,t=>t.greed),cost:avg(a,t=>t.wallet-t.reserveLeft),return:expense?round(sum(a,t=>t.earned)/expense):null}
 }
 return {n:k.length,held:sum(k,x=>x.held),wins:sum(k,x=>x.won),reached6:six.length,finals:sum(k,x=>x.reached===10),
    money:money(all),wallet6:avg(six,t=>t.wallet),late:money(w),lateHeld:sum(w,t=>['held','win'].includes(t.reason)),
    lateThefts:sum(w,t=>t.reason==='theft'),lateHunger:sum(w,t=>t.reason==='hunger'),
    reactions:avg(w,t=>sum(Object.values(t.familyEvents||{}),v=>v.total)),
    waves:Array.from({length:5},(_,i)=>{
      const h=w.filter(t=>t.n===i+6)
      return {wave:i+6,in:h.length,held:sum(h,t=>['win','held'].includes(t.reason)),theft:sum(h,t=>t.reason==='theft'),hunger:sum(h,t=>t.reason==='hunger'),...money(h)}
    })}
}
function report(a){
 const m=map(a),mix=a.filter(r=>!single(r))
 const diff=mix.map(r=>{
   const q=m.get(id({...r,mode:'family',partner:null}))
   assert.deepEqual(start(r),start(q))
   return r.held-q.held
 })
 assert.equal(mix.length*2,a.length)
 return {solo:summary(a.filter(single)),mix:summary(mix),wide:summary(mix.filter(r=>r.mode==='mixed')),duos:summary(mix.filter(r=>r.mode==='pair')),
 pairs:[sum(diff,x=>x<0),sum(diff,x=>!x),sum(diff,x=>x>0)]}
}
function combine(group,set){
 const next=map(runs.results.filter(x=>x.group===group))
 assert.equal(next.size,set.filter(r=>r.reached>=7).length)
 return set.map(v=>{
   if(v.reached<7)return v
   const x=next.get(id(v));assert(x,id(v));assert.deepEqual(start(x),start(v))
   assert.deepEqual(v.history.slice(0,6),x.history.slice(0,6))
   return x
 })
}
const grouped=[398,399].map(n=>extra.filter(x=>x.version===n))
const rc7=combine('main',rc6),focus7=combine('duos',focus6),h7=combine('extra',grouped[1])
match(old,rc6,504);match(rc6,rc7,504);match(focus6,focus7,80);match(...grouped,216);match(grouped[1],h7,216)
assert.equal(runs.results.length,183)
assert.equal(new Set(extra.map(x=>x.seed)).size,12)
assert(!extra.some(x=>rc7.some(t=>t.seed===x.seed)))
const sets=[old,rc6,rc7].map(report)
const changes=(a,b)=>{const index=map(b);return a.filter(x=>index.get(id(x)).held!==x.held).map(x=>[id(x),x.held,index.get(id(x)).held])}
const experiments={}
for(const [label,a] of Object.entries(tests)){
 for(const variant of new Set(a.map(x=>x.variant))){
   const sub=a.filter(x=>x.variant===variant)
   const tally=b=>({n:b.length,heldDelta:sum(b,x=>x.held-x.was),wave7:sum(b,x=>Number(x.held>=7)-Number(x.was>=7)),finals:sum(b,x=>Number(x.held>=9)-Number(x.was>=9)),wins:sum(b,x=>Number(x.held===10)-Number(x.was===10))})
   experiments[label+'/'+variant]={single:tally(sub.filter(single)),mix:tally(sub.filter(r=>!single(r)&&r.mode!=='proof')),proof:tally(sub.filter(x=>x.mode==='proof'))}
 }
}
assert.equal(selected.length,9);assert.equal(new Set(selected.map(x=>x.family)).size,9);assert(selected.every(x=>x.won))
const byFamily=Object.fromEntries([...new Set(old.map(x=>x.family))].sort().map(f=>[f,[old,rc6,rc7].map(a=>summary(a.filter(x=>single(x)&&x.family===f)))]))
const compareAlternatives={}
for(const [group,batch] of [['main',rc6],['extra',grouped[1]],['duos',focus6]]){
 const initial=map(batch)
 const label=x=>[id(x),x.held]
 const prior=candidate.results.filter(x=>x.group===group)
 const stats=sub=>({
   n:sub.length,
   held:sum(sub,x=>x.held),
   finals:sum(sub,x=>x.held>=9),
   wins:sum(sub,x=>x.held>=10),
   heldDelta:sum(sub,x=>x.held-initial.get(id(x)).held),
   wave7Delta:sum(sub,x=>Number(x.held>=7)-Number(initial.get(id(x)).held>=7)),
   finalsDelta:sum(sub,x=>Number(x.held>=9)-Number(initial.get(id(x)).held>=9)),
   winsDelta:sum(sub,x=>Number(x.held===10)-Number(initial.get(id(x)).held===10)),
   changed:sub.filter(x=>x.held!==initial.get(id(x)).held).map(label)
 })
 const pick=t=>alternatives.results.filter(x=>x.group===group&&x.seconds===t)
 compareAlternatives[group]={capAndChaseSolo:stats(prior.filter(single)),capAndChaseMix:stats(prior.filter(x=>!single(x))),seconds30:stats(pick(30)),wholeWave:stats(pick(0)),
  changedSoloLogs:runs.results.filter(x=>x.group===group&&single(x)&&JSON.stringify(x.history)!==JSON.stringify(initial.get(id(x)).history)).map(label)}
}
const result={inputs,compareAlternatives,hash:runs.hash,simulated:runs.results.length,versions:['0.39.8','RC6','RC7'],sets,byFamily,holdout:[...grouped,h7].map(report),
   focus:[focus6,focus7].map(summary),experiments,proof:selected.map(x=>[x.family,x.won,JSON.stringify(x.history)===JSON.stringify(previous.find(t=>t.family===x.family).history)]),
   differences:{main:changes(rc6,rc7),extra:changes(grouped[1],h7),duos:changes(focus6,focus7)}}
fs.writeFileSync(dest,JSON.stringify(result,null,2))
for(const row of [...sets,...result.holdout]){
 for(const t of ['solo','mix']){
   const {n,held,wins,reached6,finals,lateHeld,lateHunger,lateThefts,late,money,waves}=row[t]
   console.log(t,n,held,reached6,finals,wins,lateHeld,lateHunger,lateThefts,late.return,money.return,waves.map(w=>w.held))
 }
}
console.log(result.differences, result.proof)
