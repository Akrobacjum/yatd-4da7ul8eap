'use strict'
// Fixed settlements on real fresh and restored RC11 campaigns in headless Chromium.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const src=fs.readFileSync(process.argv[2],'utf8')
assert.doesNotMatch(src,/enterTest12|xpPreview12|gh\.private\.balance13|gh-essence13|TEST ULEPSZEŃ|window\.setTable13/)
const modern=JSON.parse(src.match(/const V8_PRICES=(\{[^\n]*?\});/)[1])
const legacy=JSON.parse(src.match(/const legacyCosts11=(\{[^\n]*?\});/)[1])
assert.equal(Object.keys(legacy).length,91)
assert.deepEqual(modern,Object.fromEntries(Object.entries(legacy).map(([id,[p,a,b]])=>[id,[p,Math.round(a*1.5),Math.round(b*1.5)]])))
function settle11(q){
 if(!run.heartXp12)throw Error('Missing campaign marker')
 if(q.legacy)delete run.heartXp12
 if(q.save){
   if(/55%/.test(UPG.tithe.tag)!==!!q.legacy||/8 E/.test(ITEMS.dig.desc)!==!!q.legacy)throw Error('wrong rule text')
   const ready=ydReadCareer({c_feast_1:25,c_feast_2:60,c_feast_3:61.5,c_feast_4:61.5},false,2)
   if(ready.c_feast_1!==125||ready.c_feast_2!==225||ready.c_feast_3!==61.5||ready.c_feast_4!==61.5||ready.m_feast11!==1)throw Error('old rewards lost')
   const partial=ydReadCareer({c_feast_1:25,c_feast_2:60,c_feast_3:125,c_feast_4:225,m_feast11:1},false,2)
   if(partial.c_feast_1!==25||partial.c_feast_2!==60||partial.c_feast_3!==125||partial.c_feast_4!==225)throw Error('new goals credited as old')
   const savedMods={upgDisc:mods.upgDisc,digDiscount:mods.digDiscount},cells=run.layout.cells
   mods.upgDisc=mods.digDiscount=0
   for(const [type,prices] of Object.entries(legacyCosts11)){
     for(const lvl of [1,2]){
       const want=Math.round(prices[lvl]*(q.legacy?1:1.5))
       if(upgCost({type,lvl})!==want)throw Error('wrong upgrade price '+type+'/'+lvl)
     }
   }
   for(const n of [3,4,7,8,12]){
     run.layout.cells=new Map(Array.from({length:n},(_,i)=>[i,{}]))
     for(const discount of [0,2]){
       mods.digDiscount=discount
       const want=(q.legacy?8+3*Math.max(0,n-7):10+4*(n-3))-discount
       if(toolCost('dig',null,true)!==want)throw Error('wrong dig price '+n)
     }
   }
   run.layout.cells=cells
   Object.assign(mods,savedMods)
   run.satiety=37
   const ok=saveRun('build')
   const saved=loadSave(false)
   if(!ok||!saved||saved.run.heartXp12!==run.heartXp12)throw Error('save round trip: '+ok)
   if(!resumeRun(false)||run.heartXp12!==saved.run.heartXp12)throw Error('restore failed')
   if(run.satiety!==37||run.heartLv>0)throw Error('lost or prematurely applied progress')
   run.satiety=0
   dismiss()
 }
 const thresholds=Array.from({length:10},(_,i)=>heartLvAt(i))
 const zero=[fl.stats.xp11raw,fl.stats.xp11base,fl.stats.xp11gain]
 fl.essence=run.essence=q.purse??50
 const offered=ofiara(q.offer||0);dismiss()
 startWave();dismiss()
 run.omens={}
 run.wave=fl.needFor=q.wave||2
 fl.needNow=q.need??30
 Object.assign(mods,{satietyK:q.sat||1,titheAdd:q.add||0,storeK:q.glut||1})
 if(q.other)satietyAdd(q.other,'dhKeeper')
 if(q.drop)gainEssence(null,q.drop,'essDrop')
 if(q.sale)editRefund392(q.sale)
 if(q.chain){
   const C=fl.chain={g:q.chain/(mods.regen*S.essK),cm:1,greed:1,prov:0}
   heartLive(q.live??q.chain,C)
   if(q.draw){
     const first=openEssence392()
     if(Math.abs(first-q.chain)>.00001)throw Error('first availability '+first)
     const undo=comboEditSnapshot392()
     payEdit392(q.draw)
     if(Math.abs(openEssence392()-first+q.draw)>.00001)throw Error('draw price')
     if(q.undo){comboEditBack392(undo);if(Math.abs(openEssence392()-first)>.00001)throw Error('undo failed')}
     if(q.refund)editRefund392(q.refund)
     if(q.plus){C.g+=q.plus/(mods.regen*S.essK);heartLive(q.plus,C)}
     if(q.direct)gainEssence(null,q.direct,'essDrop')
   }
   ydCreditChain38();ydCreditChain38()
   payChain();payChain()
 }else for(const v of q.earn||[])essIn(v,null)
 feedHeart()
 const state=()=>({satiety:run.satiety||0,gifts:run.heartPicks?.length||0,level:run.heartLv||0,
   balance:fl.essence,raw:fl.stats.xp11raw,base:fl.stats.xp11base,gain:fl.stats.xp11gain,credited:fl.stats.xp11credited||0,
   net:fl.stats.essWave||0,tithe:fl.stats.essTithe||0,satTithe:fl.stats.sat_tithe||0,starved:!!run.starved})
 const before=state()
 const preview=q.legacy?0:xpPendingUI12(fl.stats)
 if(!q.legacy&&xpPendingUI12(fl.stats)!==preview)throw Error('preview mutated counters')
 collectTithe()
 const settled=state()
 if(q.save){
   const restored=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({run,fl}))))
   run=restored.run
   fl=restored.fl
 }
 collectTithe();collectTithe()
 const repeated=state()
 if(!q.legacy&&xpPendingUI12(fl.stats)>1e-8)throw Error('repeated pending amount')
 const feast=YD_CAREER.find(j=>j.id==='c_feast_4').count(fl.stats)
 if(q.followUp){run.wave++;heartLevelCheck('build');heartLevelCheck('build')}
 return {preview,feast,thresholds,zero,offered,before,settled,repeated,after:state()}
}
let html=src
const setup=trial.toString().split('  const common=')[0]+'return ('+settle11.toString()+')(opts.q)}'
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  const yatd = { longDoc:','window.test12='+setup+';\n  const yatd = { longDoc:')
const cases={
 basic:{earn:[150]},split:{earn:[19,12,52,5,62]},chain:{chain:150},
 first:{wave:1,need:0,earn:[91]},below:{earn:[60]},glut:{earn:[110],glut:1.25},
 tithe:{earn:[150],add:.15},stone:{earn:[150],add:.15,sat:.75},double:{earn:[150],add:.15,sat:2},
 noEarning:{earn:[30],drop:15,offer:7,other:3,sale:13},extra:{earn:[150],drop:21,offer:8,other:4,sale:7},
 short:{earn:[10],purse:30},starved:{earn:[10],purse:1},large:{earn:[2000],followUp:true},
 justBelow:{earn:[129.99]},exact:{earn:[130]},save:{earn:[140],save:true},
 live:{purse:0,chain:80,draw:30,need:100,plus:90},
 titheLive:{purse:0,chain:80,draw:30,need:100,plus:90,add:.15},
 pending:{purse:0,chain:80,draw:60,need:100,plus:90,live:40},
 pendingRefund:{purse:0,chain:80,draw:60,need:100,plus:90,live:40,refund:50},
 refund:{purse:0,chain:80,draw:30,need:100,plus:90,refund:20},
 undo:{purse:0,chain:80,draw:30,need:100,plus:90,undo:true},
 deficit:{purse:0,chain:80,draw:30,need:100,direct:60},
 partial:{purse:0,chain:80,draw:30,need:100,direct:25,plus:30},
 largeDraw:{purse:0,chain:150,draw:120,need:160,plus:240,add:.15,sat:.75}
}
const close=(a,b,k)=>assert(Number.isFinite(a)&&Math.abs(a-b)<1e-6,k+' '+a+' != '+b)
async function test(){
 const records=[]
 const {browser}=await run(html,async p=>{
   for(const [id,q] of Object.entries(cases)){
     for(const mode of q.draw?['play']:['legacy','play']){
       const d=await p.evaluate(({q,mode})=>{return test12({version:399,seed:855287,q:{...q,legacy:mode==='legacy'}})},{q,mode})
       const s=d.settled,key=mode+' '+id+' ',xp=mode==='play'
       const need=q.need??30,earned=(q.chain||q.earn.reduce((a,b)=>a+b,0))+(q.plus||0)
       const raw=Math.max(0,earned-need)*(q.glut||1)
       const over=Math.max(0,raw-(50+3*((q.wave||2)-1)))
       const tithe=need&&!xp?over*(.4+(q.add||0))/(q.glut||1):0
       const net=!xp?raw-.9*over:raw
       const gain=xp?raw*(1+(q.add||0))*(q.sat||1):0
       const satiety=(q.offer||0)+(q.other||0)+gain+tithe*(q.sat||1)
       const spent=q.undo?0:(q.draw||0)-(q.refund||0)
       const balance=(q.purse??50)+net-spent+(q.direct||0)-(q.offer||0)+(q.sale||0)+(q.drop||0)-Math.max(0,need-earned)
       close(d.preview,gain,key+'preview')
       close(d.feast,raw,key+'feast')
       assert.deepEqual(d.zero,[0,0,0],key+'init')
       assert.deepEqual(d.thresholds,xp?[0,100,240,430,670,960,1300,1690,2080,2470]:[0,40,105,195,315,465,645,855,1085,1315],key+'thresholds')
       assert.deepEqual(s,d.repeated,key+'no repeat')
       assert.equal(d.offered,q.offer||0,key+'offered')
       assert.equal(s.starved,balance<0,key+'hunger')
       assert.equal(s.level,Number(satiety>=d.thresholds[1]),key+'level')
       assert.equal(s.gifts,s.level,key+'gifts')
       if(q.followUp)assert.equal(d.after.level,2,key+'carry')
       close(d.before.satiety,(q.offer||0)+(q.other||0),key+'before')
       // essWave includes money diverted from feeding at the time of editing.
       // Only the part later backed by surplus earns XP. The rest consumes
       // the purse, and appears in hunger payments in the normal ledger.
       for(const [k,target] of Object.entries({satiety,balance:Math.max(0,balance),raw:xp?raw:0,base:xp?raw:0,gain,credited:gain,net:Math.max(net,spent),tithe,satTithe:gain+tithe*(q.sat||1)}))close(s[k],target,key+k)
       records.push({id,mode,...s})
     }
   }
 })
 console.log('Verified fixed settlements',records.length,'browser',browser,'sha256',sha(src))
}
test().then(()=>process.exit(0),e=>{console.error(String(e.stack||e).slice(0,1400));process.exit(1)})
