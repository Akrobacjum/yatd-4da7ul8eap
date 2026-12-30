'use strict'
// One wave, unupgraded project with no other defenders. Real automatic walk-in
// plus a controlled one-use check with a fresh member of the same rolled party
// placed on a legal tile in range. No changes to damage, fear or escape rules.
// CHROMIUM=/tmp/chromium node audit/ghost/ghost14.cjs work/e.html audit/ghost/e.json 6
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('../../v399/checks/harness.cjs')
const [file,out,N='4']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html),clock=fs.readFileSync(path.join(__dirname,'../../v399/core/clock.cjs'),'utf8')
const head=clock.slice(clock.indexOf('function test399('),clock.indexOf('  function place('))
function test(){
 Date.now=()=>Date.UTC(2026,11,30,12)
 ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
 const profile=ydReadProfile(false)
 profile.owned=[...new Set([...profile.owned,'ghost','eyes'])]
 ydSaveProfile(profile,false)
 window.YD.mode='auto'
 boot(false,2)
 ok(run.wave===2&&run.heartXp12&&run.guild12&&campaignPressure(),'fresh wave 2')
 fl.items.clear();run.items.clear();fl.byType={};clearUndo()
 ok(!run.deck.length&&!Object.values(run.famLv).some(Boolean),'unexpected perks')
 const goods=['ghost','eyes'],choices={},entry=roomOf(fl.ent.ix,fl.ent.iy),P=shortestPath()
 for(const t of goods){
   const list=[]
   for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
     if(!canPlace(t,x,y)||slotRoom(t,x,y)!==entry)continue
     const a=areaOf({type:t,x,y,lvl:1}).filter(([i,j])=>roomOf(i,j)===entry&&walkable(i,j)&&
       (t!=='ghost'||Math.hypot(i-x,j-y)<=1.5))
     const ai=a.map(([i,j])=>({i,j,n:P.findIndex(([u,v])=>i===u&&j===v)})).filter(o=>o.n>=0).sort((a,b)=>a.n-b.n)
     if(ai.length)list.push({x,y,...ai[0],distance:Math.hypot(x-fl.ent.ix,y-fl.ent.iy)})
   }
   if(!list.length)return {skip:t}
   choices[t]=list.sort((a,b)=>a.n-b.n||a.distance-b.distance)[0]
 }
 const data=JSON.stringify(ydPackGraph({run,fl,WW,WH}))
 const party=run.next.map(h=>({type:h.type,lvl:h.lvl,trait:h.trait,hp:h.hp,courage:h.courage,phobia:h.phobia}))
 const result={seed:opts.seed,party,choices,rows:[],cards:run.deck,runes:run.famLv}
 const snap=h=>({hp:round(h.hp),max:round(h.max),fear:round(h.fear),cap:round(fearCap399(h)),
    dead:h.dead,fleeing:h.fleeing,panic:h.panicUntil>fl.time,alone:h.alone,lost:h.lost})
 function trial(t,k,mode){
   const state=ydUnpackGraph(JSON.parse(data));run=state.run;fl=state.fl;WW=state.WW;WH=state.WH
   recomputeMods();clearUndo();dismiss()
   realNow=600;speechClock=0;seed=opts.seed*3;cosmeticState39=8188
   window.YD.mode=mode==='ok'||mode==='crit'?'classic':'auto'
   const {x,y,i,j}=choices[t]
   ok(tryPlace(t,x,y),'tryPlace '+t);dismiss()
   const it=fl.items.get(key(x,y))
   ok(it?.lvl===1&&!inKind(it)&&!fl.rooms[entry].rt&&fl.items.size===1,'empty room')
   const wallet=fl.essence
   seed=opts.seed*7;startWave();dismiss()
   const events=[],counts={},trace={t,k,mode,wallet,office:ydOfficePower(t),events,counts}
   window.observe14=(kind,src,h,amt,fn)=>{
     const before=h?snap(h):null,at=round(fl.time)
     const selected=src===t,active=fl.firing?.type===t
     const target=kind==='fire'?fl.heroes.map(snap):null
     const value=fn()
     if(h){
       const after=snap(h),idx=h.id+'_'+kind+'_'+src+'_'+(+active)
       const n=counts[idx]=(counts[idx]||0)+1
       if(n===1||before.fleeing!==after.fleeing||before.dead!==after.dead||before.panic!==after.panic||active)
         events.push({kind,src,active,at,id:h.id,hero:h.type,n,amt:round(amt),before,after})
     }else if(selected)events.push({kind,src,at,power:amt,before:target,after:fl.heroes.map(snap)})
     return value
   }
   if(mode==='walk'){
     let first
     for(let ticks=0;fl.ending===null&&!ydDefeated()&&ticks<60*48;ticks++){
       realNow+=1/60;speechClock+=1/60;advance399(1/60)
       if(modalKind||paused)dismiss()
       if(fl.byType[t]?.fires&&!first)first=fl.time
       if(first&&fl.time-first>=8)break
     }
     trace.final=fl.heroes.map(snap)
   }else{
     const chosen=fl.queue[k]
     fl.queue.splice(k,1)
     spawnHero(chosen,{x:i,y:j,ix:i,iy:j})
     const h=fl.heroes[0];trace.hero=h.type;trace.trait=h.trait;trace.phobia=h.phobia
     trace.before=snap(h)
     if(h.hp!==h.max||h.fear!==0||h.dead||h.fleeing){
       trace.skip='not pristine'
     }else{
       ok(heroesInArea(it).includes(h),'not in range '+t)
       checkTick()
       if(fl.check){
          const c=fl.check
          resolveCheck(mode==='crit'?(c.r0+c.r1)/2:(c.g0+c.g1)/2)
          trace.check=c.result
       }
       if(!fl.byType[t]?.fires){
         // A zero-time check can still be suppressed by a warm-up timer.
         // Mark the direct engine invocation explicitly in the result.
         trace.invocation='direct'
         fire(it,mode==='auto'?1:mode==='ok'?mods.okPw:mods.critPw)
       }
       ok(fl.byType[t]?.fires===1,'exactly one cast')
       trace.after=snap(h)
     }
   }
   trace.casts=fl.byType[t]?.fires||0
   window.observe14=null
   result.rows.push(trace)
 }
 for(const t of goods){
   for(let k=0;k<party.length;k++)for(const mode of ['auto','ok','crit'])trial(t,k,mode)
   trial(t,null,'walk')
 }
 return result
}
const boot=head+test.toString().slice(test.toString().indexOf('{')+1)
html=once(html,'  function frame(now) {','  function frame(now) {return;')
for(const [name,args,kind,src,hero,amt] of [
 ['fire','it, pw, opt','fire','it.type','null','pw'],
 ['addFear','h, amt, attr, src, dtp','fear','attr||src?.type||src||"other"','h','amt'],
 ['damage','h, amt, src, comboMult, struck, impact399','damage','src?.type||src?.attr||"other"','h','amt']
]){
 const anchor='  function '+name+'('+args+') {'
 html=once(html,anchor,anchor+'const call14=()=>raw14'+name+'('+args+');return window.observe14?window.observe14("'+kind+'",'+src+','+hero+','+amt+',call14):call14()}\n  function raw14'+name+'('+args+') {')
}
html=once(html,'  const yatd = { longDoc:','window.testGhost14='+boot+';\n  const yatd = { longDoc:')
const data={hash,sets:[]}
run(html,async p=>{
 for(let seed=39902;seed<39902+Number(N)*4&&data.sets.length<Number(N);seed++){
   const set=await p.evaluate(o=>testGhost14(o),{seed,mode:'ghost-repro'})
   if(set.skip)continue
   data.sets.push(set)
   fs.writeFileSync(out+'.tmp',JSON.stringify(data));fs.renameSync(out+'.tmp',out)
   console.log(seed,set.rows.filter(r=>r.after).map(r=>[r.t,r.mode,r.hero,r.after.fear,r.after.cap,r.after.fleeing,r.after.dead,r.check||r.invocation||'auto']))
 }
 assert.equal(data.sets.length,Number(N))
 console.log('PASS',data.sets.length,hash)
}).catch(e=>{console.error(e.stack.slice(0,1250));process.exitCode=1})
