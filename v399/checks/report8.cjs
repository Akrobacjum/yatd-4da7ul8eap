'use strict'
// Portable report on the prospective test. Node.js only. In the directory
// containing these six JSON files run: node report8.cjs . check.json
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const digest=s=>createHash('sha256').update(s).digest('hex')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out/rc8/validation'))
const dest=path.resolve(process.argv[3]||path.join(root,'report8.json'))
const versions=['398','RC7','RC8'],series=['fresh','shop']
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
        assert.deepEqual(x.history.slice(0,6),y.history.slice(0,6),id(x))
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
function total(a){
 return {runs:a.length,held:sum(a,r=>r.held),finals:sum(a,r=>r.reached===10),won:sum(a,r=>r.won)}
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
    bySeed,byFamily}
}
function differences(before,after){
 const m=map(before)
 function group(a){
    const different=a.filter(x=>!same(x.history,m.get(id(x)).history))
    const changes=a.filter(x=>x.held!==m.get(id(x)).held)
    return {runs:a.length,changedLogs:different.length,heldChange:sum(a,x=>x.held-m.get(id(x)).held),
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
assert.equal(Object.keys(initial.archive).length,40);assert.equal(Object.keys(secondary.archive).length,60)
assert.equal(new Set(maps).size,32);assert.equal(new Set(seeds).size,32)
assert(!Object.entries(initial.archive).some(([s,h])=>seeds.includes(+s)||maps.includes(h)))
for(const [seed,h] of Object.entries(initial.archive))assert.equal(secondary.archive[seed],h)
for(const seed of initial.seeds)assert.equal(secondary.archive[seed],digest(initial.shapes[seed]))
const data={inputs,versions,hashes,archiveSize:Object.keys(initial.archive).length,layoutCount:maps.length,
    labels:{pairs:['solo','mix'],changed:['seed/family/mode/partner','RC7','RC8'],return:'sum(earned)/sum(wallet-reserveLeft)'}}
for(const k of [...series,'all']){
 const sets=versions.map((v,i)=>k==='all'?series.flatMap(s=>cache[s][i].results):cache[k][i].results)
 const out=data[k]={byVersion:Object.fromEntries(versions.map((v,i)=>[v,comparison(sets[i])])),rc7to8:differences(sets[1],sets[2])}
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
   const row=a=>[a.runs,a.held,a.waves[6].in,a.waves[6].held,a.finals,a.won,a.late.return,a.economy.return]
   console.log(k,v,row(solo).join('/'),row(mix).join('/'),[p.solo,p.same,p.mix].join('/'))
 }
 console.log(k,'specialization',JSON.stringify(out.rc7to8.solo).slice(0,200))
}
fs.writeFileSync(dest,JSON.stringify(data,null,2))
assert.equal(data.all.rc7to8.solo.earlier,0,'at least one specialization exited earlier')
console.log('PASS',data.layoutCount,'new maps, all first six waves consistent, no specialization exited earlier')
