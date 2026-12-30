'use strict'
// Portable report on the prospective test. Node.js only. In the directory
// containing these six JSON files run: node report9.cjs . check.json
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const digest=s=>createHash('sha256').update(s).digest('hex')
// In the repository --second selects the later folder. A supplied folder
// is always inspected directly so zip exports need no extra flags.
const second=process.argv.includes('--second')
const [dir,file]=process.argv.slice(2).filter(s=>s!=='--second')
const root=path.resolve(dir||path.join(__dirname,'../out/rc9',second?'second':'validation'))
const dest=path.resolve(file||path.join(root,'report9.json'))
const versions=['398','RC8','RC9'],series=['fresh','shop']
const inputs=series.flatMap(k=>versions.map(v=>k+'-'+v+'.json'))
assert(!inputs.some(f=>path.resolve(root,f)===dest))
const read=(k,v)=>JSON.parse(fs.readFileSync(path.resolve(root,k+'-'+v+'.json'),'utf8'))
const id=x=>[x.seed,x.family,x.mode,x.partner||''].join('/')
const single=x=>x.mode==='family'
const map=a=>new Map(a.map(r=>[id(r),r]))
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0)
const round=x=>Math.round(x*1e4)/1e4
const avg=(a,f)=>a.length?round(sum(a,f)/a.length):null
const lookup=(index,x)=>index.get(id({...x,mode:'family',partner:null}))
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function opening(r){
 assert.equal(r.start,22)
 assert.equal(r.held,r.won?10:r.reached-1)
 assert.equal(r.history.length,r.reached)
 assert.equal(r.won,r.reason==='win')
 assert.equal(r.reason,r.history.at(-1).reason)
 for(const [j,t] of r.history.entries()){
   assert.equal(t.n,j+1)
   for(const k of ['need','earned','g0','greed','wallet','reserveLeft','paid','cash'])assert(Number.isFinite(t[k]),k)
 }
 return [r.shape,r.layout,r.start,r.history[0].party,r.history[0].need]
}
function validate(set,k,v,other,prior){
 const n=k==='fresh'?20:12
 const {seeds,results:r,shapes}=set,index=map(r)
 assert.equal(set.tag,v);assert.equal(seeds.length,n)
 assert.equal(new Set(seeds).size,n);assert.equal(Object.keys(shapes).length,n)
 assert.equal(r.length,n*18);assert.equal(index.size,n*18)
 assert.equal(new Set(Object.values(shapes)).size,n)
 assert.equal(new Set(r.map(x=>x.family)).size,9)
 assert.equal(r.filter(x=>x.mode==='mixed').length,108)
 assert.equal(new Set(r.filter(x=>x.mode==='pair').map(x=>x.family+'/'+x.partner)).size,k==='fresh'?72:0)
 if(other)assert.deepEqual(seeds,other.seeds)
 const compare=other&&map(other.results),recent=prior&&map(prior.results)
 for(const seed of seeds){
   const rows=r.filter(x=>x.seed===seed)
   const which=seeds.indexOf(seed)<12?'mixed':'pair'
   assert.equal(rows.filter(single).length,9);assert.equal(rows.filter(x=>x.mode===which).length,9)
   const shape=digest(shapes[seed])
   for(const x of rows){
      assert.equal(x.shape,shape)
      assert.equal(x.version,v==='398'?398:399)
      assert.deepEqual(x.bot,k==='shop'?{cards:4,paid:2,upgrade:true}:undefined)
      if(which==='pair'&&!single(x))assert(x.partner&&x.partner!==x.family)
      assert.deepEqual(opening(x),opening(lookup(index,x)),id(x))
      if(compare)assert.deepEqual(opening(x),opening(compare.get(id(x))),id(x))
      if(recent){
        const y=recent.get(id(x))
        assert.deepEqual(x.line,y.line)
        assert.deepEqual(x.bot,y.bot,id(x))
      }
   }
 }
}
function economy(a){
 const spent=sum(a,w=>w.wallet-w.reserveLeft),earned=sum(a,w=>w.earned)
 return {waves:a.length,spent:round(spent),earned:round(earned),return:spent?round(earned/spent):null,
   meanWallet:avg(a,w=>w.wallet),meanSpent:avg(a,w=>w.wallet-w.reserveLeft),
   meanEarned:avg(a,w=>w.earned),meanPaid:avg(a,w=>w.paid),meanNeed:avg(a,w=>w.need),
   meanGreedStart:avg(a,w=>w.g0),meanGreed:avg(a,w=>w.greed)}
}
function segment(a,lo,hi){
 const w=a.filter(t=>t.n>=lo&&t.n<=hi)
 const held=sum(w,t=>t.reason==='held'||t.reason==='win')
 const hunger=sum(w,t=>t.reason==='hunger'),theft=sum(w,t=>t.reason==='theft')
 assert.equal(w.length,held+hunger+theft)
 return {in:sum(w,t=>t.n===lo),out:sum(w,t=>t.n===hi&&(t.reason==='held'||t.reason==='win')),held,hunger,theft,...economy(w)}
}
function total(a){
 const w=a.flatMap(x=>x.history)
 const early=segment(w,1,6),end=segment(w,7,10),all=segment(w,1,10)
 assert.equal(early.out,end.in)
 assert.equal(all.held,early.held+end.held)
 assert.equal(sum(a,r=>r.held),all.held)
 assert.equal(a.length,all.hunger+all.theft+all.out)
 return {runs:a.length,held:all.held,finals:sum(a,r=>r.reached===10),won:sum(a,r=>r.won),
   hunger:all.hunger,theft:all.theft,return:all.return,early,end}
}
function summary(a){
 const waves=a.flatMap(r=>r.history)
 return {...total(a),maps:new Set(a.map(x=>x.seed)).size,
   mapsWon:new Set(a.filter(x=>x.won).map(x=>x.seed)).size,
   economy:economy(waves),late:economy(waves.filter(t=>t.n>=6)),
   cards:sum(waves,w=>w.cards.length),runes:sum(waves,w=>!!w.rune),
   rooms:sum(waves,w=>w.tech.filter(t=>String(t[0]).startsWith('k_')).length),
   climates:sum(waves,w=>w.tech.filter(t=>String(t[0]).startsWith('r_')).length),
   waves:Array.from({length:10},(_,i)=>{
      const w=waves.filter(t=>t.n===i+1)
      const held=w.filter(t=>t.reason==='held'||t.reason==='win').length
      const hunger=w.filter(t=>t.reason==='hunger').length,theft=w.filter(t=>t.reason==='theft').length
      assert.equal(w.length,held+hunger+theft)
      return {wave:i+1,in:w.length,held,hunger,theft,...economy(w)}
   })}
}
function comparison(a){
 const m=map(a),mix=a.filter(x=>!single(x)),solo=a.filter(single)
 const delta=mix.map(x=>x.held-lookup(m,x).held)
 const at=(lo,hi)=>{
    const holds=x=>Math.max(0,Math.min(x.held,hi)-lo+1)
    const gap=mix.map(x=>holds(x)-holds(lookup(m,x)))
    return {solo:sum(gap,d=>d<0),same:sum(gap,d=>d===0),mix:sum(gap,d=>d>0)}
 }
 assert.equal(mix.length,solo.length)
 const bySeed=Object.fromEntries([...new Set(a.map(x=>x.seed))].map(s=>[s,[solo,mix].map(rows=>total(rows.filter(x=>x.seed===s)))]))
 const byFamily=Object.fromEntries([...new Set(solo.map(x=>x.family))].sort().map(f=>[f,[solo,mix].map(rows=>total(rows.filter(x=>x.family===f)))]))
 // Families sharing one seed are correlated. Report the signed map
 // counts and whether removing any one map reverses the win gap.
 const mapWins=Object.values(bySeed).map(([a,b])=>b.won-a.won)
 const gap=sum(mapWins,x=>x)
 const omit=mapWins.map(v=>gap-v)
 const mapsByWins={solo:sum(mapWins,x=>x<0),same:sum(mapWins,x=>x===0),mix:sum(mapWins,x=>x>0),
   mixMinusSolo:gap,omitOneRange:[Math.min(...omit),Math.max(...omit)]}
 return {solo:summary(solo),mix:summary(mix),mapsByWins,
    heldPairs:{solo:sum(delta,d=>d<0),same:sum(delta,d=>d===0),mix:sum(delta,d=>d>0)},
    earlyPairs:at(1,6),endPairs:at(7,10),wonPairs:at(10,10),bySeed,byFamily}
}
function differences(before,after){
 const m=map(before)
 function group(a){
    const different=a.filter(x=>!same(x.history,m.get(id(x)).history))
    const changes=a.filter(x=>x.held!==m.get(id(x)).held)
    const pre=x=>Math.min(x.held,6)
    return {runs:a.length,changedLogs:different.length,heldChange:sum(a,x=>x.held-m.get(id(x)).held),
        earlyChange:sum(a,x=>pre(x)-pre(m.get(id(x)))),
        logsEarlyChanged:sum(a,x=>!same(x.history.slice(0,6),m.get(id(x)).history.slice(0,6))),
        earlyLosses:sum(a,x=>pre(x)<pre(m.get(id(x)))),earlyGains:sum(a,x=>pre(x)>pre(m.get(id(x)))),
        earlier:sum(a,x=>x.held<m.get(id(x)).held),later:sum(a,x=>x.held>m.get(id(x)).held),
        winsLost:sum(a,x=>!x.won&&m.get(id(x)).won),winsAdded:sum(a,x=>x.won&&!m.get(id(x)).won),
        changed:changes.map(x=>[id(x),m.get(id(x)).held,x.held])}
 }
 return {solo:group(after.filter(single)),mix:group(after.filter(x=>!single(x)))}
}
const hashes={},cache={}
for(const k of series){
 const rows=cache[k]=versions.map(v=>read(k,v))
 for(const [i,v] of versions.entries()){
    hashes[v]??=rows[i].hash
    assert.equal(hashes[v],rows[i].hash)
    validate(rows[i],k,v,i?rows[0]:null,i===2?rows[1]:null)
 }
}
const initial=cache.fresh[0],secondary=cache.shop[0]
const maps=[initial,secondary].flatMap(a=>Object.values(a.shapes).map(digest))
const seeds=[...initial.seeds,...secondary.seeds]
const archiveSize=Object.keys(initial.archive).length
assert([72,104].includes(archiveSize))
if(second)assert.equal(archiveSize,104)
assert.equal(Object.keys(secondary.archive).length,archiveSize+20)
assert.equal(new Set(maps).size,32);assert.equal(new Set(seeds).size,32)
assert(!Object.entries(initial.archive).some(([s,h])=>seeds.includes(+s)||maps.includes(h)))
for(const [seed,h] of Object.entries(initial.archive))assert.equal(secondary.archive[seed],h)
for(const seed of initial.seeds)assert.equal(secondary.archive[seed],digest(initial.shapes[seed]))
assert.equal(hashes['398'],'7f80ee1876d31f48ceb6125350b25fe6199255dd8dd89a421832297ca39ef84a')
assert.equal(hashes.RC8,'c5edb35452b3b05ded74db83651318301b39d071a90092fcc781724e0cec87a3')
assert.notEqual(hashes.RC9,hashes.RC8)
const data={inputs,versions,hashes,archiveSize:Object.keys(initial.archive).length,layoutCount:maps.length,
    labels:{early:[1,6],end:[7,10],late:[6,10],pairs:['solo','mix'],changed:['seed/family/mode/partner','RC8','RC9'],return:'sum(earned)/sum(wallet-reserveLeft)'}}
for(const k of [...series,'all']){
 const sets=versions.map((v,i)=>k==='all'?series.flatMap(s=>cache[s][i].results):cache[k][i].results)
 const out=data[k]={byVersion:Object.fromEntries(versions.map((v,i)=>[v,comparison(sets[i])])),rc8to9:differences(sets[1],sets[2])}
 if(k==='fresh'){
    for(const mode of ['mixed','pair']){
      const subset=sets.map(r=>{
        const seeds=new Set(r.filter(x=>x.mode===mode).map(x=>x.seed))
        return r.filter(x=>seeds.has(x.seed))
      })
      out[mode]=Object.fromEntries(versions.map((v,i)=>[v,comparison(subset[i])]))
    }
 }
 for(const v of versions){
   const {solo,mix,heldPairs:p}=out.byVersion[v]
   const row=a=>[a.runs,a.early.held,a.end.in,a.held,a.finals,a.won,a.early.return,a.economy.return]
   console.log(k,v,row(solo).join('/'),row(mix).join('/'),[p.solo,p.same,p.mix].join('/'))
 }
 console.log(k,'specialization',JSON.stringify(out.rc8to9.solo).slice(0,200))
}
fs.writeFileSync(dest,JSON.stringify(data,null,2))
console.log('PASS',data.layoutCount,'distinct matched maps with verified opening geometry, party, price of hunger and funds')
