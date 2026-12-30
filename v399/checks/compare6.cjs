'use strict'
// Portable reproduction: node compare6.cjs . report6.json
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out'))
const dest=path.resolve(process.argv[3]||path.join(root,'rc6/report6.json'))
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
const rc5=get('rc5/full5'),rc6=get('rc6/confirmed6'),focus5=get('rc5/focus5'),focus6=get('rc6/focus6')
const extra=get('rc6/held6')
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)||0),0),round=n=>Math.round(n*1000)/1000
const avg=(a,f)=>a.length?round(sum(a,f)/a.length):null
const id=x=>[x.family,x.seed,x.mode,x.partner||''].join('/')
const single=r=>r.mode==='family'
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
match(old,rc5,504);match(rc5,rc6,504,true);match(focus5,focus6,80,true)
const sets=[old,rc5,rc6].map(report)
const grouped=[398,399].map(n=>extra.filter(x=>x.version===n))
match(...grouped,216)
assert.equal(new Set(extra.map(x=>x.seed)).size,12)
assert(!extra.some(x=>rc6.some(t=>t.seed===x.seed)))
const single6=map(rc6)
const changed=rc5.filter(single).filter(r=>single6.get(id(r)).held!==r.held).map(id)
const experiments={}
for(const label of ['probe','excess','volley','coop','carry']){
 const a=read('rc6/'+label)
 for(const variant of new Set(a.map(x=>x.variant))){
   const sub=a.filter(x=>x.variant===variant)
   const tally=b=>({n:b.length,heldDelta:sum(b,x=>x.held-x.was),finals:sum(b,x=>x.held>=9),wins:sum(b,x=>x.won),
     income:avg(b.flatMap(x=>x.history),x=>x.earned),fearCredit:avg(b.flatMap(x=>x.history),x=>x.econ?.fearPts),fleeing:avg(b.flatMap(x=>x.history),x=>x.econ?.fleeFear)})
   experiments[label+'/'+variant]={single:tally(sub.filter(single)),mix:tally(sub.filter(r=>!single(r)&&r.mode!=='proof')),proof:tally(sub.filter(x=>x.mode==='proof'))}
 }
}
const proof=read('rc6/strict6')
const s=proof.results||proof
assert.equal(s.length,9);assert.equal(new Set(s.map(x=>x.family)).size,9);assert(s.every(x=>x.won))
const byFamily=Object.fromEntries([...new Set(old.map(x=>x.family))].sort().map(f=>[f,[old,rc5,rc6].map(a=>summary(a.filter(x=>single(x)&&x.family===f)))]))
const result={inputs,versions:['0.39.8','RC5','RC6'],sets,changed,byFamily,extra:[398,399],holdout:grouped.map(report),
   focus:[focus5,focus6].map(summary),experiments,proof:s.map(x=>[x.family,x.won])}
fs.writeFileSync(dest,JSON.stringify(result,null,2))
for(const row of [...sets,...result.holdout]){
 for(const t of ['solo','mix']){
   const {n,held,wins,reached6,finals,lateHeld,lateHunger,lateThefts,late,money}=row[t]
   console.log(t,n,held,reached6,finals,wins,lateHeld,lateHunger,lateThefts,late.return,money.return)
 }
}
console.log('changed solo',changed.length,'proof',s.length)
