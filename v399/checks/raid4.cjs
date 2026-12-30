
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {lines,trial}=require('../core/runs-rc.cjs')
const [file='v399/out/game.html',label='full4',version='399']=process.argv.slice(2)
const rc5=process.argv.includes('--rc5')
const controlFile=rc5?'full5':'full4'
const folder=path.join(__dirname,'../out',rc5?'rc5':'rc4')
fs.mkdirSync(folder,{recursive:true})
const html=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),hash=sha(html)
let main=once(html,'  function frame(now) {','  function frame(now) {return;')
main=once(main,'() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
main=once(main,'  const yatd = { longDoc:','window.trialRC='+trial.toString()+';\n  const yatd = { longDoc:')
const families=Object.keys(lines),jobs=[],results=[]
const test=[221593,223190,224787,226384,10115,15254,18703,22588,28934,30659,47910,56103,7973,35859,64771,131209]
const hold=[140849,387311,562979,914869]
const rotation=[855287,651518,168076,918533,591723,512058,650607,987345]
for(const seed of [...hold,...test,...rotation]){
 const i=rotation.indexOf(seed)
 for(const [j,family] of families.entries()){
   for(const multi of [true,false]){
     const partner=i>=0&&multi?families[(j+i+1)%families.length]:null
     const a=lines[family].split(' '),b=partner?lines[partner].split(' '):null
     const line=partner?a.flatMap((id,k)=>[id,b[k]]).slice(0,10).join(' '):lines[family]
     jobs.push({seed,family,line,partner,mixed:multi&&!partner,version:+version})
   }
 }
}
const focus=process.argv.includes('--focus')
if(focus){
  jobs.length=0
  for(const seed of [...test,...hold]){
    for(const family of ['beast','undead','fire','mech']){
      const partner=family==='mech'?'beast':'demons'
      const a=lines[family].split(' '),b=lines[partner].split(' ')
      const line=a.flatMap((id,k)=>[id,b[k]]).slice(0,10).join(' ')
      jobs.push({seed,family,line,partner,mixed:false,version:+version})
    }
  }
}
const dest=path.join(folder,label+'.json')
if(focus&&label===controlFile)throw Error('Use a separate output label for the additional pairs')
async function worker(){
 return run(main,async p=>{
   while(jobs.length){
     const q=jobs.shift()
     const r=await p.evaluate(q=>trialRC(q),q)
     results.push({...r,mode:q.partner?'pair':r.mode,partner:q.partner})
     if(results.length%36===0){
        fs.writeFileSync(dest,JSON.stringify({hash,results}))
        console.log('complete',results.length,results.filter(x=>x.won).length)
     }
   }
 })
}
Promise.all(Array.from({length:+process.env.WORKERS||3},worker)).then(()=>{
 if(focus){
    assert.equal(results.length,80)
    const control=JSON.parse(fs.readFileSync(path.join(folder,controlFile+'.json'),'utf8')).results
    const rows=[]
    for(const family of ['beast','undead','fire','mech']){
      const group=results.filter(r=>r.family===family)
      for(const mode of ['family','pair','mixed']){
        const sample=group.map(r=>{
          const x=mode==='pair'?r:control.find(v=>v.family===family&&v.seed===r.seed&&v.mode===mode)
          assert.deepEqual(x.history[0].party,r.history[0].party)
          assert.equal(x.layout,r.layout)
          return x
        })
        assert.equal(new Set(sample.map(r=>r.seed)).size,20)
        const sum=fn=>sample.reduce((n,r)=>n+Number(fn(r)),0)
        rows.push({family,mode,partner:sample[0].partner,n:20,held:sum(r=>r.held),finals:sum(r=>r.history.length>=10),
                   won:sum(r=>r.won),hunger:sum(r=>r.reason==='hunger')})
      }
    }
    fs.writeFileSync(dest,JSON.stringify({hash,rows,results}))
    console.table(rows)
    process.exit(0)
 }
 assert.equal(results.length,504)
 results.sort((a,b)=>a.seed-b.seed||a.family.localeCompare(b.family)||a.mode.localeCompare(b.mode))
 for(let i=0;i<results.length;i+=2){
    let a=results[i],b=results[i+1]
    assert.equal(a.seed,b.seed);assert.equal(a.family,b.family)
    assert.equal(a.mode,'family');assert.notEqual(b.mode,'family')
    assert.equal(a.layout,b.layout);assert.deepEqual(a.history[0].party,b.history[0].party)
 }
 fs.writeFileSync(dest,JSON.stringify({hash,results}))
 console.log('PASS',label,hash);process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,540));process.exit(1)})
