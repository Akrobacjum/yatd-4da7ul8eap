'use strict'
// Replay games which reached wave 6 before changing any late mechanics.
// In-memory experiments only. Inputs are RC5 histories, never simulation state.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const folder=path.join(__dirname,'../out/rc6')
fs.mkdirSync(folder,{recursive:true})
const [file=folder+'/RC5.html',tag='probe',list='trace,top,burst']=process.argv.slice(2)
const variants=list.split(',')
const special=tag==='carry'||tag==='coop'
const sample=require('../out/rc5/full5.json').results.filter(x=>x.reached>=(tag==='carry'?10:6))
if(special)sample.unshift(...require('../core/solo-plans.json').map(x=>({...x,mode:'proof',held:10,won:true,reached:10})))
const jobs=[],results=[],started=Date.now()
for(const x of sample)for(const mode of variants){
 if(!special&&x.mode==='family'&&mode!=='trace'&&!process.env.SOLO)continue
 jobs.push({x,mode})
}
let html=fs.readFileSync(file,'utf8')
function put(a,b){html=once(html,a,b)}
put('  function frame(now) {','  function frame(now) {return;')
put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
put("if(power.repeat){q.next=", "power.starter=family==='mech'&&q.seen.every(t=>!otherMechanism399(t));if(power.repeat){q.next=")
put('        line.hits++;',String.raw`        line.hits++;
        const mode=window.probeMode;
        const late=run.wave>=6&&!op.starter;
        const overlapped=late&&h.prev6&&h.prev6.f!==f&&fl.time-h.prev6.t<6;
        if(late){
          let a=fl.pr6??={hits:0,over:0,fees:0,skipped:0};
          a.hits++;if(overlapped)a.over++;
          if(overlapped&&mode==='burst'){a.skipped++;continue}
          h.prev6={f,t:fl.time}
        }`)
put("line.awards++;line.total+=op.yield;\n          addPts(op.yield,'feastPts',h,0,id);",String.raw`let value6=op.yield;
          if(late){
            const tab=fl.tab6??=[];
            if(mode!=='trace'&&mode!=='fear')value6=Math.max(0,value6-(tab[line.awards]||0));
            tab[line.awards]=Math.max(tab[line.awards]||0,op.yield);
            fl.pr6.fees+=op.yield-value6;
          }
          line.awards++;line.total+=value6;
          if(value6)addPts(value6,'feastPts',h,0,id);`)
put('    fl.base += g;',String.raw`    if(run.wave>=6){
      const o=fl.audit6??={}, k=stat||'other';
      o[k]=(o[k]||0)+e;
      if(stat==='fearPts'&&h&&h.fear>=fearCap399(h))o.highFear=(o.highFear||0)+e;
      if(stat==='fearPts'&&h&&h.fleeing)o.fleeFear=(o.fleeFear||0)+e;
    }
    fl.base += g;`)
put("const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,amt / h.courage * GZ.fear",String.raw`let adjusted6=amt;
    if(run.wave>=6&&['peak','both','fear','active','volley','pulse','half'].includes(window.probeMode)){
      const f=FAMILY_OF[src?.type||attr];
      if(f&&otherMechanism399(src?.type||attr)){
        const extra=Math.max(0,amt-Math.max(0,fearCap399(h)-before));
        if(['volley','pulse'].includes(window.probeMode)&&fl.time>=(h.cost6?.end??0))h.cost6=null;
        const repeat6=h.cost6??={high:0,types:{},end:fl.time+(window.probeMode==='pulse'?5:15)};
        if(window.probeMode==='active'){
          if(repeat6.lock&&repeat6.lock!==f&&extra>0)adjusted6-=extra;
          if(before<fearCap399(h)||!repeat6.lock)repeat6.lock=f;
        }else{
          const weight=['both','volley','pulse','half'].includes(window.probeMode)?amt:extra;
          const val=(repeat6.types[f]||0)+weight;
          repeat6.types[f]=val;
          adjusted6=amt-weight+Math.max(0,val-repeat6.high);
          if(window.probeMode==='half')adjusted6=(amt+adjusted6)/2;
          repeat6.high=Math.max(repeat6.high,val);
        }
      }
    }
    const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,adjusted6 / h.courage * GZ.fear`)
if(special){
put("if(family==='green'||!REACTIONS399[family])return;",String.raw`if(run.wave>=6&&family){
       const seen6=(h.touched6??={})[family]??=[];
       if(!seen6.includes(id))seen6.push(id);
       h.best6=Math.max(h.best6||0,seen6.length-1)
    }
    if(family==='green'||!REACTIONS399[family])return;`)
if(tag==='coop')put("    const pts = addPts(GZ.kill *",String.raw`    if(run.wave>=6&&h.best6&&!h.death6){
      h.death6=true;
      addPts(window.coop6*Math.min(4,h.best6),'feastPts',h,0,attr||kind);
    }
    const pts = addPts(GZ.kill *`)
else put("if (h.crystal && (kind === 'trap' || kind === 'monster')) amt *= 1 + .25 * crystalBurden(h);",String.raw`if (h.crystal && (kind === 'trap' || kind === 'monster')){
        const f6=FAMILY_OF[src?.type];
        const same6=run.wave===10&&f6?h.touched6?.[f6]:null
        const score6=same6?Math.min(4,same6.length-Number(same6.includes(src.type))):0;
        amt *= 1 + (.25 + window.coop6*score6) * crystalBurden(h);
      }`)
}
let code=trial.toString().replace('log.need=fl.needNow','log.g0=fl.greed;log.need=fl.needNow').replace('log.familyEvents=',"log.probe=fl.pr6;log.econ=fl.audit6;log.familyEvents=")
put('  const yatd = { longDoc:','window.trialRC='+code+';\n  const yatd = { longDoc:')
async function worker(){
 return run(html,async p=>{
   while(jobs.length){
     const {x,mode}=jobs.shift()
     const q={seed:x.seed,family:x.family,version:399,line:x.line.join(' '),mixed:false,bot:x.bot,plan:x.plan}
     const r=await p.evaluate(({q,mode,tag})=>{window.probeMode=tag==='coop'?'pulse':tag==='carry'?'volley':mode;window.coop6=+mode;return trialRC(q)},{q,mode,tag})
     if(x.mode!=='proof')for(let i=0;i<5;i++){
       for(const key of ['wallet','reason','greed','seconds','buys','tech','cards','party','score'])assert.deepEqual(r.history[i][key],x.history[i][key],JSON.stringify([q.seed,q.family,i,key]))
     }
     if(mode==='trace'){assert.equal(r.held,x.held);assert.equal(r.reason,x.reason)}
     results.push({...r,mode:x.mode,partner:x.partner,variant:mode,was:x.held,oldReason:x.reason,history:r.history.slice(5)})
     if(results.length%12===0||!jobs.length){console.log(results.length,jobs.length,Math.round((Date.now()-started)/1000)+'s');save()}
   }
 })
}
function save(){fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify(results))}
Promise.all(Array.from({length:+process.env.WORKERS||4},worker)).then(()=>{
 assert.equal(results.length,special?sample.length*variants.length:sample.filter(x=>x.mode!=='family').length*variants.length+sample.filter(x=>x.mode==='family').length*variants.filter(v=>v==='trace'||process.env.SOLO).length)
 save()
 console.log('PASS',results.length)
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,840));process.exit(1)})
