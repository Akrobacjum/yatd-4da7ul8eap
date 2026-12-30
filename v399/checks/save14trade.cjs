'use strict'
// #05. Matched, legal full campaigns with just the starting projects.
// Conditional cases use the normal weighted draw, preselecting a seed with
// a Pawnshop in each of the first two stores for BOTH policies. These cases
// measure opportunity cost when available, not likelihood of a given draw.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const [file=path.join(__dirname,'../out/game.html'),out=path.join(__dirname,'../out/trade14.json'),N='5']=process.argv.slice(2)
let html=fs.readFileSync(file,'utf8'),code=trial.toString()
const hash=sha(html),patch=(a,b)=>{code=once(code,a,b)}
const arm=code.indexOf('  p.owned='),end=code.indexOf('  ydSaveProfile(p,false);',arm)
assert(arm>0&&end>arm)
code=code.slice(0,arm)+code.slice(end)
patch('  const fixedLine=line;',`
  result.projects=run.unlocked.size;result.strategy=opts.strategy;result.scenario=opts.scenario;
  let stock=null;
  const fixedLine=line;`)
patch('    const cards=shopController(',`
    const trade=log.trade={sold:0,stock:0,setup:0};
    if(stock){
      const pre=fl.essence,i=run.stash.indexOf(stock);
      if(i<0)throw Error('missing stock '+stock)
      sellStash(i);trade.sold=fl.essence-pre;trade.soldId=stock;stock=null;
    }
    if(opts.scenario==='earlyPair'&&n<=2){
      const prev=Math.random;Math.random=rng(500*n+188);
      for(let d=0;!run.shop.ids.includes('pawnshop');d++){
        if(d>900)throw Error('Pawnshop unavailable')
        run.shop.ids=shopRoll()
      }
      Math.random=prev;
    }
    trade.offers=run.shop.ids.slice()
    if(opts.strategy==='trade'){
      const id='pawnshop',idx=run.shop.ids.indexOf(id);
      if(idx>=0&&!isFused(id)&&n<10&&(run.freePicks||priceOf(UPG[id])<=fl.essence-reserve-5)){
        const pre=fl.essence,status=shopBuy(idx)
        if(!['ok','fused'].includes(status))throw Error('merchant '+status);
        trade.setup=pre-fl.essence;trade.bought=true;trade.fused=status==='fused'
      }
      if(ownsCard(id)&&n<10&&run.stash.length<stashCap()){
        const choices=run.shop.ids.filter(x=>x&&x!==id&&!ownsCard(x)&&UPG[x].kind==='card'&&!isGift(x));
        const profit=x=>sellOf(UPG[x])-(run.freePicks?0:priceOf(UPG[x]));
        const x=choices.filter(t=>profit(t)>0&& (run.freePicks||priceOf(UPG[t])<=fl.essence-reserve-5)).sort((a,b)=>profit(b)-profit(a))[0];
        if(x){
          const pre=fl.essence
          if(shopBuy(run.shop.ids.indexOf(x),'s')!=='stash')throw Error('stock')
          trade.stock=pre-fl.essence;trade.stockId=stock=x;
        }
      }
    }
    const cards=shopController(`)
patch('if(score<0||(!free', "if(id==='pawnshop'||id===stock||score<0||(!free")
patch('const high=ranked(run.stash,true)[0]', 'const high=ranked(run.stash,true).find(v=>v.id!==stock)')
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
html=once(html,'  const yatd = { longDoc:','window.shop14='+code+';\n  const yatd = { longDoc:')
async function main(){
 const groups=[]
 await probe(html,async p=>{
  for(let i=0;i<+N;i++)for(const scenario of ['earlyPair','normal']){
    const seed=76545821+52291*i,rows=[]
    for(const strategy of ['defense','trade']){
      const row=await p.evaluate(q=>shop14(q),{version:399,seed,scenario,strategy,line:'goblin spikes arrows',family:'basic',bot:{cap:8,dig:3}})
      const sum=key=>row.history.reduce((a,w)=>a+w.trade[key],0)
      row.net=sum('sold')-sum('setup')-sum('stock')
      rows.push(row)
    }
    assert.equal(rows[0].layout,rows[1].layout);assert.deepEqual(rows[0].history[0].party,rows[1].history[0].party)
    assert.deepEqual(rows[0].history[0].trade.offers,rows[1].history[0].trade.offers)
    groups.push(rows)
    fs.writeFileSync(out,JSON.stringify({hash,groups}))
    console.log(seed,scenario,rows.map(r=>[r.projects,r.held,r.net,r.history.filter(h=>h.trade.bought).length,r.reason]))
  }
 })
 console.log('PASS trade14',groups.length,'campaign pairs')
}
main().catch(e=>{console.error(e.stack.slice(0,1500));process.exitCode=1})
