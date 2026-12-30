'use strict'
// Prospective matched sample. Fixed random seed draw, no map or outcome filtering.
// All runs start in the actual game with the same unlocked profile as RC6/RC8.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {run,once,sha}=require('./harness.cjs')
const {trial,lines}=require('../core/runs-rc.cjs')
// The second series is independent. A card-first player leaves 4 E rather
// than 10 E above the reserve to protect construction, buys up to 2 paid
// cards instead of one and upgrades existing defenders before adding more.
// Reserve, placement and combat are otherwise identical.
const secondary=process.argv.includes('--shop')
const priorities={cards:4,paid:2,upgrade:true}
const second=process.argv.includes('--second')
const recheck=process.argv.includes('--recheck')
assert(!(second&&recheck))
const roundOne=[885563973,320801528,131591242,417973405,201957666,645691814,610235951,480608648,706384672,132210446,561610172,889194274,487457653,839939430,115352440,542489351,793114206,190871626,823669237,444657692,520272972,808886457,431717557,471818240,788644320,88057559,382090329,445761775,473640898,445946273,891732467,545028898]
const roundTwo=[1026913342,1951676017,1749498580,1507397709,1980747539,1664126932,1961904555,1689048457,1747932095,1551840745,1132450603,1621489912,1472833476,1743672445,1282832360,1156559093,1285886574,1577786612,1747041191,1356649651,1547471963,1272162656,1147332145,1512932573,1718491657,1328789093,1189887651,1887905771,1571606755,1632565509,1658922394,1225731142]
const chosen=second?roundTwo:roundOne
const seeds=secondary?chosen.slice(20):chosen.slice(0,20)
const families=Object.keys(lines)
const folder=path.join(__dirname,'../out/rc9',second?'second':recheck?'recheck':'validation')
const sources={'398':path.join(__dirname,'../../ios/play.html'),'RC8':path.join(folder,'../RC8.html'),'RC9':path.join(folder,'../../game.html')}
const original={'398':'7f80ee1876d31f48ceb6125350b25fe6199255dd8dd89a421832297ca39ef84a',RC8:'c5edb35452b3b05ded74db83651318301b39d071a90092fcc781724e0cec87a3'}
const dest=v=>path.join(folder,(secondary?'shop-':'fresh-')+v+'.json')
const id=r=>[r.seed,r.family,r.mode,r.partner||''].join('/')
const opening=r=>[r.shape,r.layout,r.start,r.history[0].party,r.history[0].need]
function protocol(version){
 const a=[]
 for(const [j,seed] of seeds.entries())for(const [i,family] of families.entries()){
   const q={seed,family,line:lines[family],mixed:false,version,...(secondary?{bot:priorities}:{})}
   a.push({...q,mode:'family'})
   if(j<12)a.push({...q,mixed:true,mode:'mixed'})
   else {
     const partner=families[(i+j-11)%9]
     const b=lines[partner].split(' ')
     const line=q.line.split(' ').slice(0,5).flatMap((t,k)=>[t,b[k]]).join(' ')
     a.push({...q,line,mode:'pair',partner})
   }
 }
 assert.equal(a.length,seeds.length*18)
 assert.equal(new Set(a.map(id)).size,seeds.length*18)
 assert.equal(new Set(a.filter(x=>x.partner).map(x=>x.family+'/'+x.partner)).size,secondary?0:72)
 return a
}
async function simulate(tag,file){
 assert(Object.hasOwn(sources,tag))
 fs.mkdirSync(folder,{recursive:true})
 let html=fs.readFileSync(file||sources[tag],'utf8')
 const hash=sha(html)
 if(original[tag])assert.equal(hash,original[tag])
 const version=tag==='398'?398:399
 const data={tag,hash,seeds,shapes:{},results:[]}
 const started=Date.now(),jobs=protocol(version)
 function put(a,b){html=once(html,a,b)}
 put('  function frame(now) {','  function frame(now) {return;')
 put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
 const source=trial.toString().replace('log.need=fl.needNow','log.g0=fl.greed;log.need=fl.needNow')
   .replace('const fixedLine=line;', "result.geometry=JSON.stringify(run.layout,(_,v)=>v instanceof Map||v instanceof Set?[...v]:v);if(opts.peek)return result.geometry;const fixedLine=line;")
 put('  const yatd = { longDoc:','window.trialRC='+source+';\n  const yatd = { longDoc:')
 const reference=tag==='398'?null:new Map(JSON.parse(fs.readFileSync(dest(tag==='RC9'?'RC8':'398'))).results.map(x=>[id(x),x]))
 const save=()=>fs.writeFileSync(dest(tag),JSON.stringify(data))
 if(process.env.RESUME==='1'&&fs.existsSync(dest(tag))){
    const old=JSON.parse(fs.readFileSync(dest(tag)))
    assert.equal(old.hash,hash);assert.deepEqual(old.seeds,seeds)
    Object.assign(data,old)
    const done=new Set(old.results.map(id))
    for(let i=jobs.length-1;i>=0;i--)if(done.has(id(jobs[i])))jobs.splice(i,1)
 }
 async function worker(i){
   return run(html,async p=>{
     if(tag==='398'&&i===0){
        // RC6/7 primary sample, dedicated pairs, old 12-map holdout, plus both RC8 holdouts.
        const prev=new Set([7973,10115,15254,18703,22588,28934,30659,35859,47910,56103,64771,131209,140849,168076,221593,223190,224787,226384,387311,512058,539601,539602,539603,539604,539605,539606,539607,539608,539609,539610,539611,539612,562979,591723,650607,651518,855287,914869,918533,987345,
          39895147,33522825,23471973,30831607,35753247,23778202,14333899,22098638,38071130,26012638,25266514,38428395,17293033,15154188,34816392,39588076,33275080,28132969,23772510,18361757,
          65828559,70938983,58767167,76040377,78123244,78690318,69127182,43053706,50074190,79399566,63230111,52046143])
        if(second)for(const seed of roundOne)prev.add(seed)
        if(secondary)for(const seed of chosen.slice(0,20))prev.add(seed)
        assert.equal(prev.size,72+(second?32:0)+(secondary?20:0))
        const oldSeeds=[...prev]
        assert(!seeds.some(s=>prev.has(s)))
        data.archive=Object.fromEntries(await Promise.all(oldSeeds.map(async seed=>[seed,sha(await p.evaluate(q=>trialRC(q),{...protocol(398)[0],seed,peek:true}))])))
     }
     while(jobs.length){
       const q=jobs.shift()
       const r=JSON.parse(JSON.stringify(await p.evaluate(q=>trialRC(q),q)))
       r.mode=q.mode;if(q.partner)r.partner=q.partner
       r.shape=sha(r.geometry)
       data.shapes[r.seed]??=r.geometry
       assert.equal(data.shapes[r.seed],r.geometry)
       delete r.geometry
       assert.equal(r.start,22);assert.equal(r.held,r.won?10:r.reached-1);assert.equal(r.history.length,r.reached)
       if(reference){
         const old=reference.get(id(q))
         assert.deepEqual(opening(r),opening(old),id(q)+' opening')
         if(tag==='RC9'){
           assert.deepEqual(r.line,old.line)
           assert.deepEqual(r.bot,old.bot)
         }
       }
       data.results.push(r)
       if(data.results.length%36===0){
         save();console.log(tag,data.results.length,Math.round((Date.now()-started)/1000)+'s')
       }
     }
   })
 }
 await Promise.all(Array.from({length:Math.min(second?4:5,Number(process.env.WORKERS)||3)},(_,i)=>worker(i)))
 data.results.sort((a,b)=>id(a).localeCompare(id(b)))
 const shapes=new Set(data.results.map(x=>x.shape))
 assert.equal(data.results.length,seeds.length*18)
 assert.equal(new Set(data.results.map(id)).size,seeds.length*18)
 assert.equal(shapes.size,seeds.length)
 if(data.archive)assert(!Object.values(data.archive).some(k=>shapes.has(k)))
 const index=new Map(data.results.filter(x=>x.mode==='family').map(x=>[[x.seed,x.family].join('/'),x]))
 for(const row of data.results)assert.deepEqual(opening(row),opening(index.get([row.seed,row.family].join('/'))))
 save()
 console.log('PASS',tag,hash,shapes.size,'distinct layouts,',seeds.length*9,'pairs')
}
module.exports={protocol,id,opening,seeds}
if(require.main===module){
 const [tag='baseline',file]=process.argv.slice(2).filter(s=>s!=='--shop'&&s!=='--second'&&s!=='--recheck')
 const main=async()=>{if(tag==='baseline'){await simulate('398');await simulate('RC8')}else await simulate(tag,file)}
 main().then(()=>process.exit(0)).catch(e=>{console.error(e.stack.slice(0,560));process.exit(1)})
}
