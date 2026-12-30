'use strict'
// V8 #05. Ordinary unforced draws at two levels of research. The marketing
// strategy is an isolated wallet experiment, not evidence of campaign wins.
const fs=require('node:fs'),path=require('node:path')
const {run:probe,once,sha}=require('./harness.cjs')
const [file,out,N='96']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8')
const hash=sha(html)
function offers12({max,N}){
 const check=(v,m)=>{if(!v)throw Error(m)}
 let x=0
 Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
 const dismiss=()=>{for(let i=0;i<32&&modalKind;i++)closeModal();paused=false}
 userStarted=true;realNow=600;dismiss()
 ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off')
 if(max){
  const o=ydReadProfile(false)
  o.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
  o.halls=ydHallPlans.map(h=>h.theme)
  o.workshop.levels=Object.fromEntries(o.owned.map(id=>[id,3]))
  ydSaveProfile(o,false)
 }
 newRun(false,ONB_FULL);dismiss()
 const projects=run.unlocked.size
 const startingPool=UPGRADES.filter(u=>u.kind==='card'&&reqOk(u)).length
 const view=ydFitView(),stats={max,projects,startingPool,offers:0,cards:0,unavailable:0,missing:0,budget:0,fusions:0,viableFusions:0,affordableDraws:0,draws:0},rows=[]
 for(let i=0;i<N;i++){
  const seed=7721+Math.floor(i/2)*3137
  run.stash=[];run.deck=[];run.freePicks=0;run.fused=[];run.shop=null;run.shopOwed=1;run.wave=1;run.essence=fl.essence=40;run.sold=[]
  recomputeMods()
  let cost=0,returns=0,reroll=0,stock=null,got=0
   const sell=id=>{
    const v=fl.essence
    if(run.stash.includes(id))sellStash(run.stash.indexOf(id));else sellCard(run.deck.indexOf(id))
    returns+=fl.essence-v
    check(!ownsCard(id),'unsold '+id)
   }
  for(let n=1;n<=10;n++){
   x=seed+743*n;run.wave=n;shopRefresh(true)
   if(stock){sell(stock);stock=null}
   for(let j=0;j<=1;j++){
    const ids=run.shop.ids.filter(Boolean)
    stats.draws++;stats.offers+=ids.length;let usable=false
    for(const id of ids){
      const u=UPG[id],fit=cardFit(u,view)
      if(!reqOk(u)||isFused(id)||u.unique&&ownsCard(id))stats.unavailable++
      if(u.kind!=='card')continue
      stats.cards++
      if(fit?.state==='no')stats.missing++
      if(priceOf(u)<=9){stats.budget++;if(fit?.state!=='no')usable=true}
      if(fuses(u)){stats.fusions++;if(fit?.state!=='no'&&priceOf(u)<=9)stats.viableFusions++}
    }
    if(usable)stats.affordableDraws++
    if(n===10)break
    const buy=(id,stash)=>{
     const v=fl.essence,pos=run.shop.ids.indexOf(id)
     if(pos<0||priceOf(UPG[id])>v-12)return false
     let status=shopBuy(pos,stash?'s':undefined)
     check(['ok','stash','fused'].includes(status),'buy '+id+' '+status)
     cost+=v-fl.essence;return true
    }
    if(buy('pawnshop'))got++
    if(!stock&&ownsCard('pawnshop')){
     const id=run.shop.ids.filter(t=>t&&UPG[t].kind==='card'&&!isGift(t)&&!ownsCard(t)&&sellOf(UPG[t])>priceOf(UPG[t])).sort((a,b)=>sellOf(UPG[b])-sellOf(UPG[a]))[0]
     if(id&&buy(id,true))stock=id
    }
    if(j||i%2===0||got>=2||fl.essence-rerollCost()<12)break
    const v=fl.essence
    if(!shopReroll(false,false))break
    reroll+=v-fl.essence
   }
  }
  if(ownsCard('pawnshop'))sell('pawnshop')
  const net=returns-cost-reroll
  check(Math.abs(fl.essence-40-net)<1e-5,'ledger')
  rows.push({seed,search:i%2===1,got,cost,returns,reroll,net})
 }
 return {stats,rows}
}
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  const yatd = { longDoc:','window.o12='+offers12.toString()+';\n  const yatd = { longDoc:')
probe(html,async p=>{
 const profiles=[]
 for(const max of [false,true]){
  const r=await p.evaluate(q=>o12(q),{max,N:+N})
  console.log(r.stats)
  for(const s of [false,true]){
   const rows=r.rows.filter(a=>a.search===s)
   console.log(s,rows.length,rows.filter(a=>a.got>=2).length,rows.reduce((n,r)=>n+r.net,0)/rows.length)
  }
  profiles.push(r)
 }
 if(profiles[0].stats.projects>=profiles[1].stats.projects||profiles.some(r=>r.stats.unavailable))throw Error('check profiles')
 fs.writeFileSync(out,JSON.stringify({hash,profiles}))
}).catch(e=>{console.error(e);process.exit(1)})
