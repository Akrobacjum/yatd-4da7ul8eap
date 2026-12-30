'use strict'
// Explore legal purchases at a failed build using the game's own save.
// A recovered trajectory is only a candidate, until independently replayed
// without checkpoints by league13.cjs. Do not mix with the balanced panel.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const [file,input,dest,workers='1',limit='12']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8'),hash=sha(html)
let code=trial.toString()
function inject(k,e){code=once(code,k,e)}
inject('  for(let n=1;n<=10;n++){',`  const search=window.search13={plan:{},nodes:[],attempts:[],best:0};
  const choices=opts.variants;let repeat13=null;
  let prev=0
  for(let n=1;n<=10;){
    const was=search.nodes[n];
    if(was){
      ghSave398.cancel();ydProfiles.clear();localStorage.clear();
      for(const [k,v] of Object.entries(was.storage))localStorage.setItem(k,v)
      Math.random=rng(500*n+73)
      if(!resumeRun(false))throw Error('resume '+n)
      dismiss();realNow=was.real;speechClock=was.clock;cosmeticState39=was.cosmetic
      if(Math.abs(was.ess-fl.essence)>.001)throw Error('wallet '+n)
    }
    else{
      if(!saveRun('build'))throw Error('cannot save '+n)
      search.nodes[n]={ess:fl.essence,real:realNow,clock:speechClock,cosmetic:cosmeticState39,
        storage:{...localStorage},used:0,situations:[],hunger:false};
    }
    const node=search.nodes[n];
`)
inject('    bot=opts.plan?.[n]||opts.bot||{};',`
    bot=opts.plan?.[n]||opts.bot||{};
    if(node.used>0)bot=choices[(node.used-1+(node.hunger?0:1))%choices.length]
    if(opts.independent&&node.used>0)bot={...bot,sample13:node.used+search.attempts.length*17}
    if(repeat13){
       bot=repeat13;
       repeat13=null;
    }else node.used++;
    if(opts.select13&&node.used>1&&!node.replaying&&node.used<=opts.select13){
       bot={...bot,strict:true,onlyCards:true,nextParty13:search.attempts.length*13+1}
    }
    search.plan[n]=bot
`)
inject('    result.history.push(log);',`
    result.history[n-1]=log;result.history.length=n;
    search.attempts.push([n,node.used,log.reason,log.wallet,log.earned,log.need]);
    if(n>search.best)search.best=n;
    if(log.reason==='win')break;
    if(opts.select13&&n<=9&&!node.replaying&&search.attempts.length<opts.max+n&&node.used<=opts.select13){
      const score=log.cash+.7*(log.wallet-log.reserveLeft)+.1*log.earned
      if(log.reason==='held'&&(!node.pick||node.pick.score<score))node.pick={score,bot}
      if(node.used<opts.select13&&(!node.pick||node.pick.score<log.need*.95))continue
      if(node.pick&&node.pick.bot!==bot){
        repeat13=node.pick.bot;node.replaying=true;continue
      }
    }
    node.replaying=false
    if(log.reason!=='held'){
       if(opts.branch13&&search.attempts.length<opts.max+n&&n>=2&&node.used>=2){
         // Reuse a known legal defence and start the preceding raid again
         // on a separate branch, with a different seed for the next party.
         // No changes to the game state, the hero list, or the AI.
         const parent=search.nodes[n-1]
         parent.branches=(parent.branches||0)+1
         if(parent.branches<=(n<5?2:n===10?9:4)){
           repeat13={...search.plan[n-1],nextParty13:search.attempts.length*13+1}
           search.nodes.length=n;delete search.plan[n];n--;continue
         }
       }
       if(search.attempts.length>=opts.max+n)break
       node.hunger ||= log.reason==='hunger'
       while(n>=1&&search.nodes[n].used>=Math.min(choices.length,opts.branch13?(opts.select13||2):n===10?13:n>=6?9:6)){
          search.nodes.length=n;delete search.plan[n];n--;
       }
       if(n<1||search.best-n>2)break;
       continue;
    }`)
inject('proceedToBuild();dismiss();','proceedToBuild();dismiss();n++;')
inject('  return {...result,held:', '  return {...result,attempts:search.attempts,best:search.best,plan:search.plan,held:')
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
if(JSON.parse(fs.readFileSync(input)).some(r=>r.offers14))require('./offers14.cjs')(put,inject,true)
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put('  const yatd = { longDoc:','window.probe13='+code+';\n  const yatd = { longDoc:')

const variants=[
 {saver:.93,guard:.94,cap:2,paid:0,focus:.68,branch:'B'},
 {saver:.04,guard:.05,cap:4,paid:1,focus:.3,first:2,branch:'B'},
 {saver:.53,guard:.6,rankAt:2,paid:1,focus:.75,first:1,upgrade:true,branch:'A'},
 {saver:.32,guard:.4,rankAt:2,hallAt:4,climateAt:5,cap:2,paid:1,focus:.16,first:2,branch:'B'},
 {saver:.38,guard:.36,rankAt:3,hallAt:4,climateAt:5,cap:2,focus:.52,first:4,branch:'A'},
 {saver:.12,guard:.12,cap:4,paid:0,first:5,focus:.1,branch:'A',upgrade:false},
 {saver:.72,guard:.85,rankAt:3,hallAt:4,climateAt:9,cap:2,paid:0,focus:.68},
 {saver:.28,guard:.28,route:true,cap:2,rankAt:2,focus:.88,branch:'B'},
 {saver:.46,guard:.5,paid:2,focus:.75,cap:3,first:2,upgrade:true,branch:'A'},
 {saver:.8,guard:.8,paid:1,first:2,branch:'B',rankAt:2,focus:.22},
 {saver:.48,guard:.4,paid:1,route:true,focus:.5,relocate:2,rankAt:2,branch:'A'},
 {saver:.01,guard:.01,paid:2,first:1,rankAt:2,focus:.8,branch:'B'},
 {saver:.62,guard:.64,cap:3,paid:0,first:3,focus:.28,branch:'A',upgrade:true}
].map(v=>({strict:true,onlyCards:true,...v}))
const jobs=JSON.parse(fs.readFileSync(input)).map((q,i)=>({...q,id:i,version:399,line:typeof q.line==='string'?q.line:q.line.join(' '),select13:+process.env.SELECT13||0,max:+limit,variants,independent:!!process.env.WITNESS13,branch13:!!process.env.BRANCH13}))
const rows=[],started=Date.now(),n=jobs.length,design=sha(JSON.stringify(jobs))
if(fs.existsSync(dest)){
  const old=JSON.parse(fs.readFileSync(dest))
  assert.equal(old.hash,hash);assert.equal(old.n,n)
  if(old.design)assert.equal(old.design,design)
  else for(const r of old.rows)assert(jobs[r.id].family===r.family&&jobs[r.id].seed===r.seed)
  rows.push(...old.rows)
}
function save(){fs.writeFileSync(dest+'.tmp',JSON.stringify({hash,design,n,rows}));fs.renameSync(dest+'.tmp',dest)}
const busy=new Set()
async function worker(){
 while(jobs.length){
  await run(html,async p=>{
   for(let left=5;jobs.length&&left>0;){
    const q=jobs.shift()
    if(rows.some(r=>r.id===q.id||r.won&&r.family===q.family))continue
    if(busy.has(q.family)){jobs.push(q);if(jobs.every(t=>busy.has(t.family)))return;continue}
    busy.add(q.family)
    left--
    console.log('try',q.family,q.seed)
    const r=JSON.parse(JSON.stringify(await p.evaluate(x=>probe13(x),q)))
    r.id=q.id
    assert(r.history.every(h=>!h.foreignTargets.length&&(!h.rune||h.rune===r.family)&&
         h.buys.every(([t])=>r.line.includes(t))&&h.ranks.every(([t])=>r.line.includes(t)||t==='arrows'||t==='spikes')))
    rows.push(r);save()
    busy.delete(q.family)
    console.log(rows.length,n,r.family,r.seed,r.best,r.won,r.attempts.length,Math.round((Date.now()-started)/1000)+'s')
   }
  })
  if(jobs.every(t=>busy.has(t.family)))return
 }
}
Promise.all(Array.from({length:+workers},worker)).then(()=>{
 rows.sort((a,b)=>a.id-b.id);save();console.log('PASS',rows.filter(r=>r.won).map(x=>x.family));process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,1200));process.exit(1)})
