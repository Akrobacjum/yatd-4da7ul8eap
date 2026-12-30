'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const [file,input,dest,workers='2',version='399']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8'),hash=sha(html)
let code=trial.toString()
function inject(k,e){code=once(code,k,e)}
inject('const fixedLine=line;', "result.geometry=JSON.stringify(run.layout,(_,v)=>v instanceof Map||v instanceof Set?[...v]:v);const fixedLine=line;")
inject('    log.reserveLeft=',"    log.rooms=run.layout.cells.size;log.spent=round(wallet-fl.essence);log.reserveLeft=")
inject('    log.reason=run.won?',`
    log.dread=Object.fromEntries(["killPts","scarePts","dmgPts","fearPts","tormentG","monstersLost","tormented"].map(k=>[k,round(fl.stats[k]||0)]))
    log.time=fl.heroes.map(h=>[h.id,h.type,h.lvl,h.max,round(h.courage),round(h.tormentTime||0),round((h.fleeing?h.breakTime12:h.tormentTime)||0),h.dead?1:h.fleeing?2:0,round(h.accG||0)])
    log.reason=run.won?`)
// The comparison never uses the collector profile. Supplemental search
// can use a real completed office, with the same 22 E as every other start.
inject('  ydSaveProfile(p,false);',`
  if(opts.collector13){
    p.halls=[...new Set([...p.halls,...ydSocialRooms])]
    p.workshop.forge=3;p.workshop.polish=3
    Object.assign(p.workshop.rooms,Object.fromEntries(ydSocialRooms.map(id=>[id,3])))
    p.collection.cards=[...YD_COLLECTIBLE]
    p.collection.runes=Object.fromEntries(Object.keys(FAMILIES).map(f=>[f,1]))
    p.workshop.frames=[...p.collection.cards,...Object.keys(FAMILIES).map(f=>'rune:'+f)]
    p.workshop.albums=Object.fromEntries(Object.keys(ydAlbumPrices).map(k=>[k,3]))
  }
  ydSaveProfile(p,false);`)
inject('const fixedLine=line;', '  if(opts.collector13){result.collector13=true;if(run.benefits.social!==5||run.benefits.forge!==3||!run.benefits.frames.length)throw Error("collector fixture");}const fixedLine=line;')
// Optional independent seeded combat draws are only for existence witnesses.
// League cohorts never use them. No patch to heroes, combat rules or rewards.
inject('Math.random=rng(500*n+2);try{return choose()}', 'Math.random=rng(500*n+2+((bot.nextParty13||0)*50021));try{return choose()}')
inject('Math.random=rng(500*n+50);startWave();', 'Math.random=rng(500*n+50+(bot.sample13||0)*30001);startWave();')
function put(a,b){html=once(html,a,b)}
if(JSON.parse(fs.readFileSync(input)).some(r=>r.offers14))require('./offers14.cjs')(put,inject,false)
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put('  const yatd = { longDoc:','window.probe13='+code+';\n  const yatd = { longDoc:')

let jobs=JSON.parse(fs.readFileSync(input)).map((q,i)=>({...q,id:q.id??i,version:+version,line:typeof q.line==='string'?q.line:q.line.join(' ')}))
const rows=[],started=Date.now(),n=jobs.length,design=sha(JSON.stringify(jobs))
assert.equal(new Set(jobs.map(q=>q.id)).size,n,'Duplicate job id')
if(fs.existsSync(dest)){
  const old=JSON.parse(fs.readFileSync(dest))
  assert.equal(old.hash,hash);assert.equal(old.n,n)
  if(old.design)assert.equal(old.design,design)
  else for(const r of old.rows){
    const q=jobs.find(x=>x.id===r.id)
    assert(q&&q.family===r.family&&q.seed===r.seed&&q.style===r.style)
    assert.deepEqual(q.bot||{},r.bot||{});assert.deepEqual(q.plan||{},r.plan||{})
  }
  rows.push(...old.rows);jobs=jobs.filter(q=>!rows.some(r=>r.id===q.id))
}
function save(){fs.writeFileSync(dest+'.tmp',JSON.stringify({hash,design,n,rows}));fs.renameSync(dest+'.tmp',dest)}
async function worker(){
 while(jobs.length)await run(html,async (p,cdp)=>{
  if(process.env.PROFILE){await cdp.send('Profiler.enable');await cdp.send('Profiler.start')}
  for(let left=36;jobs.length&&left>0;left--){
   const q=jobs.shift()
   const r=JSON.parse(JSON.stringify(await p.evaluate(x=>probe13(x),q)))
   r.style=q.style;r.partner=q.partner;r.id=q.id;r.shape=sha(r.geometry);delete r.geometry
   if(q.shape)assert.equal(r.shape,q.shape)
   assert.equal(r.start,22);assert.equal(r.history.length,r.reached)
   assert.equal(r.held,r.won?10:r.reached-1)
   if(q.bot?.strict){
     assert([q.bot,...Object.values(q.plan||{})].every(o=>o.strict&&o.onlyCards))
     assert(r.history.every(h=>!h.foreignTargets.length&&(!h.rune||h.rune===r.family)&&
         h.buys.every(([t])=>r.line.includes(t))&&h.ranks.every(([t])=>r.line.includes(t)||t==='arrows'||t==='spikes')))
   }
   rows.push(r)
   console.log(rows.length,n,r.family,r.style,r.seed,r.held,Math.round((Date.now()-started)/1000)+'s')
   if(rows.length%2===0||rows.length===1||r.won)save()
  }
  if(process.env.PROFILE){const {profile}=await cdp.send('Profiler.stop');fs.writeFileSync(dest+'.profile',JSON.stringify(profile))}
 })
}
Promise.all(Array.from({length:+workers},worker)).then(()=>{
 rows.sort((a,b)=>a.id-b.id);assert.equal(rows.length,n);save();console.log('PASS',n,hash);process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,1200));process.exit(1)})
