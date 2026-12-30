'use strict'
// node v399/checks/common9.cjs baseline    # extract catalogs, run 398 then RC8
// node v399/checks/common9.cjs RC9 v399/out/game.html
// Portable JSON analysis only: node common9.cjs report RC9 .
// Old rotation maps only. Compare the same player policy, never copy a
// purchase, wallet, enemy or battle state from a different run/version.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const onlyReport=process.argv[2]==='report'
const {createHash}=require('node:crypto'),sha=x=>createHash('sha256').update(x).digest('hex')
const {run,once}=onlyReport?{}:require('./harness.cjs')
const {trial,lines={}}=onlyReport?{}:require('../core/runs-rc.cjs')
const folder=onlyReport&&process.argv[4]?path.resolve(process.argv[4]):path.join(__dirname,'../out/rc9/common')
const seeds=[855287,651518,168076,918533,591723,512058,650607,987345]
const families=Object.keys(lines),workers=Math.min(4,Math.max(1,Number(process.env.WORKERS)||4))
const paths={398:path.join(__dirname,'../../ios/play.html'),RC8:path.join(folder,'../RC8.html'),RC9:path.join(__dirname,'../out/game.html')}
fs.mkdirSync(folder,{recursive:true})
const local=tag=>path.join(folder,tag+'.json'),read=tag=>JSON.parse(fs.readFileSync(local(tag),'utf8'))
const save=(tag,data)=>fs.writeFileSync(local(tag),JSON.stringify(data))
const byId=r=>[r.seed,r.family,r.partner||'-'].join('/')
const load=tag=>fs.readFileSync(paths[tag],'utf8')
function setup(){
 let code=trial.toString()
 function patch(a,b){code=once(code,a,b)}
 patch('  ydSaveProfile(p,false);',`  if(opts.owned){
    p.owned=opts.owned.slice()
    p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
  }
  ydSaveProfile(p,false);ydProfiles.clear()
  const profile=ydReadProfile(false)`)
 patch("  const common=",`  const record=()=>({
     owned:profile.owned.slice().sort(),unlocked:[...run.unlocked].sort(),
     cards:Object.keys(UPG).sort(),halls:profile.halls.slice(),rooms:profile.workshop.rooms,
     coins:profile.coins,xp:profile.xp,meta:run.benefits,
     ranks:Object.fromEntries([...run.unlocked].filter(t=>ACTIVE[t]).map(t=>[t,[ydRankOf(profile,t),ydLevelCap(t)]])),
     units:Object.fromEntries([...run.unlocked].filter(t=>FAMILY_OF[t]&&(TRAPS[t]||MONSTERS[t]))
       .map(t=>[t,{family:FAMILY_OF[t],slot:ITEMS[t].slot,base:costOf(t),up:[1,2].map(lvl=>upgCost({type:t,lvl}))}]))
  })
  if(opts.peek)return record()
  const initial={
    shape:JSON.stringify([[...run.layout.cells],[...run.layout.edges],run.layout.entrance,run.layout.heartKey,run.layout.entX]),
    board:[...fl.items.values()].map(q=>[q.type,q.x,q.y,q.lvl]),
    levels:opts.owned.map(t=>ACTIVE[t]?ydLevelCap(t):0),
    available:[...run.unlocked].sort()
  }
  const common=`)
 patch('  const fixedLine=line;',`  result.initial=initial
  const fixedLine=line;`)
 patch('    log.cards=[',`    log.offer=cards.offer;log.runeOffer=cards.runeOffer;log.law=cards.law
    log.cards=[`)
 patch('    log.ranks=',`    log.unexpected=[...fl.items.values()].filter(i=>!i.temp&&!i.dropped&&(TRAPS[i.type]||MONSTERS[i.type])&&!opts.owned.includes(i.type)).map(i=>i.type)
    log.ranks=`)
 return code
}
function page(file){
 const h=once(once(file,'  function frame(now) {','  function frame(now) {return;'),'() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
 return once(h,'  const yatd = { longDoc:','window.commonTrial9='+setup()+';\n  const yatd = { longDoc:')
}
const sim=(p,q)=>p.evaluate(q=>commonTrial9(q),q)
const peek=(p,tag,owned)=>sim(p,{version:tag==='398'?398:399,seed:seeds[0],peek:true,owned})
async function survey(){
 const a={},initial={}
 await Promise.all(['398','RC8'].map(tag=>run(page(load(tag)),async p=>{initial[tag]=await peek(p,tag)})))
 const owned=initial['398'].owned.filter(t=>initial.RC8.owned.includes(t))
 await Promise.all(['398','RC8'].map(tag=>run(page(load(tag)),async p=>{a[tag]=await peek(p,tag,owned)})))
 save('profiles',{initial,owned,actual:a})
 for(const [k,q] of Object.entries(a))console.log(k,q.owned.length,q.unlocked.length,q.cards.length,q.halls.length,Object.keys(q.units).length)
}

// Neither order nor preferred card is chosen from measured outcomes.
// All lists include 5 distinct common units. The same lead is offered
// to the paired family and duo. Every ordered pair is used on one map.
function protocol(profiles){
 const roster=Object.fromEntries(families.map(f=>[f,lines[f].split(' ').filter(id=>profiles.owned.includes(id)).sort()]))
 const jobs=[]
 for(const [i,seed] of seeds.entries())for(const [j,family] of families.entries()){
   const partner=families[(j+i+1)%families.length]
   function priorities(f){
     const a=roster[f];assert(a.length>=5)
     const shift=(i+families.indexOf(f)+1)%a.length
     return a.concat(a).slice(shift,shift+5)
   }
   const a=priorities(family),b=priorities(partner)
   const bot={saver:.4,guard:.35,rankAt:2,cards:10,paid:1}
   jobs.push({seed,family,line:a.join(' '),bot})
   jobs.push({seed,family,partner,line:[a[0],b[0],a[1],b[1],a[2]].join(' '),bot})
 }
 assert.equal(new Set(jobs.map(byId)).size,144)
 assert.equal(new Set(jobs.flatMap(q=>q.line.split(' '))).size,60)
 return jobs
}
function opening(r){
 return [r.shape,r.layout,r.start,r.board,r.history[0].party,r.history[0].need,r.history[0].wallet]
}
async function collect(tag,profiles){
 const html=load(tag),hash=sha(html),injected=page(html)
 const jobs=protocol(profiles),data={hash,seeds,tag,shapes:{},results:[]},start=Date.now()
 const old=tag==='398'?null:new Map(read('398').results.map(r=>[byId(r),r]))
 const version=tag==='398'?398:399
 const record=()=>save(tag,data)
 async function loop(i){
   return run(injected,async p=>{
     const sample=await peek(p,tag,profiles.owned)
     assert.deepEqual(sample.unlocked,profiles.owned)
     assert.deepEqual(sample.owned,profiles.owned)
     assert.deepEqual(sample.ranks,profiles.actual[398].ranks)
     assert.equal(sample.meta.forge,0);assert.equal(sample.meta.polish,0);assert.equal(sample.meta.social,0)
     assert(Object.values(sample.meta.runes).every(x=>!x))
     if(!i)data.profile=sample
     while(jobs.length){
       const q=jobs.shift()
       const r=JSON.parse(JSON.stringify(await sim(p,{...q,version,owned:profiles.owned})))
       if(q.partner){r.mode='pair';r.partner=q.partner}
       r.shape=sha(r.initial.shape);r.board=r.initial.board
       data.shapes[r.seed]??=r.initial.shape
       assert.equal(data.shapes[r.seed],r.initial.shape)
       assert.deepEqual(r.initial.available,profiles.owned)
       assert.deepEqual(r.initial.levels,profiles.owned.map(t=>sample.ranks[t]?.[1]||0))
       delete r.initial
       assert.equal(r.start,22);assert.equal(r.held,r.won?10:r.reached-1);assert.equal(r.history.length,r.reached)
       assert.deepEqual(r.line,q.line.split(' '))
       for(const t of r.history){
         assert(t.buys.every(([id])=>r.line.includes(id)||id==='loot'))
         assert(t.tech.every(m=>!Array.isArray(m)||profiles.owned.includes(m[0].replace(/-[23]$/,''))),JSON.stringify(t.tech))
         assert.equal(t.unexpected.length,0,t.unexpected.join(','))
         delete t.unexpected
       }
       if(old){
          const ref=old.get(byId(r));assert(ref)
          assert.deepEqual(opening(ref),opening(r),'start '+byId(r))
          assert.deepEqual(ref.line,r.line)
       }
       data.results.push(r)
       if(data.results.length%24===0){record();console.log(tag,data.results.length,Math.round((Date.now()-start)/1000)+'s')}
     }
   })
 }
 await Promise.all(Array.from({length:workers},(_,i)=>loop(i)))
 assert.equal(data.results.length,144)
 assert.equal(new Set(data.results.map(x=>x.shape)).size,seeds.length)
 data.results.sort((a,b)=>byId(a).localeCompare(byId(b)))
 for(const q of data.results.filter(x=>x.partner)){
   const same=data.results.find(x=>x.seed===q.seed&&x.family===q.family&&!x.partner)
   assert.deepEqual(opening(q),opening(same))
 }
 record()
 console.log('PASS',tag,hash)
}
function compare(current,old){
 const sum=(arr,f)=>arr.reduce((s,x)=>s+Number(f(x)||0),0)
 const avg=(arr,f)=>arr.length?Math.round(sum(arr,f)/arr.length*1000)/1000:null
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const reference=new Map(old.results.map(x=>[byId(x),x]))
 const groups={all:()=>true,family:r=>!r.partner,pair:r=>!!r.partner}
 const active=line=>new Set(line.history.flatMap(t=>t.buys.map(([id])=>id).filter(id=>id!=='loot')))
 function describe(rows,profile){
    const h=rows.flatMap(r=>r.history)
    const expense=sum(h,t=>t.wallet-t.reserveLeft)
    const paid=h.flatMap(t=>t.tech).filter(v=>Array.isArray(v)&&/-[23]$/.test(v[0]))
    // Static repricing of exactly the same basket, never fed back into a run.
    const priced=paid.map(([name,amount])=>{
       const unit=name.slice(0,-2),i=Number(name.at(-1))-2
       if(profile.units[unit]?.up[i]!==amount)return null
       return [old.profile.units[unit].up[i],current.profile.units[unit].up[i]]
    }).filter(Boolean)
    const items=h.flatMap(t=>t.buys).filter(v=>v[0]!=='loot')
    const eligible=h.filter(t=>t.n===7)
    const cards=h.flatMap(t=>t.cards),newCards=cards.filter(t=>!old.profile.cards.includes(t))
    return {runs:rows.length,held:sum(rows,r=>r.held),wins:sum(rows,r=>r.won),
       thefts:sum(rows,r=>r.reason==='theft'),hunger:sum(rows,r=>r.reason==='hunger'),
       entrants:Array.from({length:10},(_,i)=>sum(rows,r=>r.reached>i)),
       seven:{n:eligible.length,held:sum(eligible,r=>r.reason==='held'),cash:avg(eligible,r=>r.wallet),need:avg(eligible,r=>r.need),greed:avg(eligible,r=>r.greed)},
       played:h.length,spendingPerWave:avg(h,t=>t.wallet-t.reserveLeft),earnedPerWave:avg(h,t=>t.earned),
       returnOnCost:Math.round(1000*sum(h,t=>t.earned)/expense)/1000,
       purchases:items.length,basePerPurchase:avg(items,a=>a[1]),
       upgrades:paid.length,upgradeCost:avg(paid,a=>a[1]),tier3:sum(paid,q=>q[0].endsWith('-3')),
       repriced:{matched:priced.length,oldCost:sum(priced,p=>p[0]),newCost:sum(priced,p=>p[1])},
       cards:cards.length,cardsOutside398:newCards.length,
       uniqueNewCards:[...new Set(newCards)].sort(),
       usedTypes:[...new Set(items.map(([id])=>id))].sort(),
       multiFamilyByVersion:sum(rows,r=>new Set([...active(r)].map(k=>profile.units[k]?.family)).size>1),
       multiFamilyBy399:sum(rows,r=>new Set([...active(r)].map(k=>current.profile.units[k]?.family)).size>1),
       multiInPlan:sum(rows,r=>new Set(r.line.map(k=>profile.units[k]?.family)).size>1),
       threeOrMorePurchases:sum(rows,r=>active(r).size>=3)}
 }
 function paired(rows){
   const oldRows=rows.map(r=>reference.get(byId(r)))
   const matches=rows.map((n,i)=>{
      const o=oldRows[i]
      assert.deepEqual(opening(n),opening(o))
      assert.deepEqual(n.line,o.line);assert.deepEqual(n.bot,o.bot)
      const delta=n.held-o.held
      const x=n.history[0],y=o.history[0]
      const buys=w=>w.buys.map(([id,,x,y])=>[id,x,y])
      const orders=w=>w.buys.map(([id])=>id)
      const actions=w=>[buys(w),w.tech.map(t=>Array.isArray(t)?t[0]:t),w.cards,w.rune,w.law]
      const prefix=[]
      for(let j=0;j<Math.min(n.history.length,o.history.length);j++){
         if(!same(actions(n.history[j]),actions(o.history[j])))break
         prefix.push([o.history[j],n.history[j]])
      }
      const samePrices=prefix.length>0&&same(x.buys,y.buys)&&same(x.tech,y.tech)&&x.cardCost===y.cardCost&&x.reserveLeft===y.reserveLeft
      return {delta,prefix,seed:n.seed,paired7:n.reached>=7&&o.reached>=7,samePrices,
          sameOffer:same(x.offer,y.offer),samePicks:same(x.cards,y.cards),
          sameOrder:same(orders(x),orders(y)),sameMapBuys:same(buys(x),buys(y)),
          delta1:(n.held>0)-(o.held>0),deltaFirst:Math.round((x.earned-y.earned)*100)/100}
   })
   const offsets=seeds.map(seed=>sum(matches.filter(t=>t.seed===seed),t=>t.delta))
   const sameStart=matches.filter(t=>t.prefix.length),exact=matches.filter(t=>t.samePrices)
   return {before:describe(oldRows,old.profile),after:describe(rows,current.profile),changes:{
      matched:matches.length,better:sum(matches,x=>x.delta>0),equal:sum(matches,x=>x.delta===0),worse:sum(matches,x=>x.delta<0),
      meanDelta:avg(matches,x=>x.delta),heldDeltaByMap:offsets,
      identicalOpeningOffers:sum(matches,t=>t.sameOffer),identicalOpeningCards:sum(matches,t=>t.samePicks),
      identicalOpeningOrders:sum(matches,t=>t.sameOrder),identicalOpeningPlacements:sum(matches,t=>t.sameMapBuys),
      bothReachedSeven:sum(matches,t=>t.paired7),
      exactOpening:{count:exact.length,oldEarned:avg(exact,t=>t.prefix[0][0].earned),newEarned:avg(exact,t=>t.prefix[0][1].earned),
        totalWithReaction:sum(exact,t=>Object.keys(t.prefix[0][1].familyEvents).length>0)},
      identicalOpeningActions:sameStart.length,firstWaveNetDefensesSameActions:sum(sameStart,t=>t.delta1),
      firstWaveMeanEarningsChangeSameActions:avg(sameStart,t=>t.deltaFirst),sameActionPrefix:sum(matches,t=>t.prefix.length)}}
 }
 return Object.fromEntries(Object.entries(groups).map(([k,test])=>[k,paired(current.results.filter(test))]))
}
function report(tag){
 const baseline=read('398'),data=read(tag)
 for(const x of [baseline,data]){
   assert.deepEqual(x.seeds,seeds);assert.equal(x.results.length,144)
   assert.equal(new Set(x.results.map(byId)).size,144)
 }
 for(const x of [baseline,data])for(const r of x.results){
   assert.equal(r.shape,sha(x.shapes[r.seed]))
   assert.equal(r.history.length,r.reached)
   assert.equal(r.held,r.won?10:r.reached-1)
   assert(r.line.length===5&&r.line.every(id=>baseline.profile.owned.includes(id)))
   assert(r.history.every(w=>w.buys.every(([id])=>r.line.includes(id)||id==='loot')))
 }
 assert.deepEqual(baseline.profile.owned,data.profile.owned)
 assert.deepEqual(baseline.profile.ranks,data.profile.ranks)
 const a=baseline.profile.units,b=data.profile.units
 const costs=Object.entries(a).map(([id,y])=>[id,[y.base,...y.up],[b[id].base,...b[id].up]])
 const target={versions:[baseline.tag,data.tag],hashes:[baseline.hash,data.hash],seeds,costs,
    assignments:Object.keys(a).filter(k=>a[k].family!==b[k].family),
    common:compare(data,baseline)}
 if(tag==='RC9'){
    const prior=read('RC8')
    assert.deepEqual(prior.profile,data.profile,'RC8 and RC9 profile')
    const solos=x=>x.results.filter(r=>!r.partner).map(r=>[byId(r),r.history]).sort(([a],[b])=>a.localeCompare(b))
    const a=solos(prior),b=solos(data)
    assert.equal(a.length,72)
    assert.deepEqual(a,b,'Every solo wave log from RC8 must remain intact')
    target.soloCheck={versions:[prior.tag,data.tag],hashes:[prior.hash,data.hash],runs:a.length,
      waves:a.reduce((n,[,h])=>n+h.length,0),histories:[a,b].map(t=>sha(JSON.stringify(t)))}
    target.changeFrom8=compare(data,prior)
 }
 save(tag+'-report',target)
 for(const [name,v] of Object.entries(target.common)){
    const row=q=>[q.held,q.wins,q.entrants[6],q.seven.held,q.upgrades,q.upgradeCost,q.returnOnCost]
    console.log(name,row(v.before),row(v.after))
 }
 console.log(target.common.all.changes)
}
async function main(){
 const [tag='baseline',file]=process.argv.slice(2)
 if(tag==='profiles')return survey()
 if(onlyReport){assert(['RC8','RC9'].includes(file));return report(file)}
 assert(['baseline','398','RC8','RC9'].includes(tag))
 if(file){assert(['RC8','RC9'].includes(tag));paths[tag]=file}
 if(!fs.existsSync(local('profiles'))||tag==='baseline')await survey()
 const profiles=read('profiles')
 for(const version of tag==='baseline'?['398','RC8']:[tag]){await collect(version,profiles);if(version!=='398')report(version)}
}
main().then(()=>process.exit(0)).catch(e=>{console.error(e.stack.slice(0,1000));process.exit(1)})
