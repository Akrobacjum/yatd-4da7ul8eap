'use strict'
// V8 #05. Counterfactual shop ledgers, not simulated win rates.
// The VM uses functions from the built game. No live services, save files,
// browser, random offer generator or campaign AI are involved.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const file=process.argv[2]||path.join(__dirname,'../out/game.html')
const src=fs.readFileSync(file,'utf8')
function part(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+a.length)
 assert(i>=0&&j>i&&src.indexOf(a,i+a.length)<0,'bad trade span '+a)
 return src.slice(i,j)
}
const line=a=>part(a,'\n')
// All compared cards use the ordinary shop. No frame or album bonuses, no
// special room, omen, law or demon modifier. Glass stays in the stash at raid.
const ids=['pawnshop','income','usurer','glass','copyist','spikes','walls','cooldown','luckydraw','broker','arrows']
const code=[
 'const UPGRADES=[',...ids.map(id=>line("    { id: '"+id+"', kind: 'card',")),'];',
 part('    const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));','  const FUSE_TEXT ='),
 part('  const DEFAULTS = {','\n  };')+'\n  };const S=DEFAULTS;',
 part('  const ONB_CARD = {','  const ONB_STAGES ='),
 line('  const RUN_WAVES = '),line('  const YD_CAMPAIGN = '),
 line('  const YD_JOINED='),line('  const ydPlaceStands='),
 part('  const CARD_NEEDS = {','  const CARD_ALL = '),line('  const CARD_ALL = '),
 part('  const YD_EXTRA_NEEDS = {','  // Bindings and workshop purchases'),
 line('  const reqOk = '),
 part('  const isGift = id =>','  function heartLevelUp('),
 part('  function freshMods() {','  // Point multipliers from cards'),
 part('  function ydDcShop(u){','  // Gifts enter only'),
 line('  function ydApplyMods(m) {'),line('  const ydLawMods = m =>'),
 part('  const ydScales={','  // Older saves still have hearts'),
 part('  function ydTakeUpgrade(id) {','  // Recover evidence once'),
 part('  const SHOP_PRICE = {','  function shopRoll('),
 part('  function shopRefresh(fresh) {','  // 1.26 Dar serca'),
 part('  function shopReroll(ad, heart) {','  // v15.1: the screens'),
 part('  function addEss(n) {','  // plural():'),
 part('  const HUNGER_T = [','  // 1.26 (15): the omen'),
 part('  function hungerParts(n, projectedK39) {','  // 1.26 Danina'),
 part('  function balance399(n,expense=0){','  function forecast399('),
 part('  function feedHeart() {','  const OFIARA_MAX = '),
 line('  const ydDqIncome='),
 'function endIncome(){',part('    run.lastInterest = Math.min(Math.floor(fl.essence * mods.usurer)','    }else{'),'}',
 '({shopBuy,shopRefresh,shopReroll,rerollCost,sellFor,sellStash,sellCard,toStash,fromStash,ownsCard,isFused,reqOk,priceOf,recomputeMods,feedHeart,hungerNeed,endIncome,UPG,S,ONB_CARD})'
].join('\n')
const blank=()=>{},zero=()=>0
const ctx={
 L:p=>p,userStarted:true,MON_T:[],LOOT_T:[],ITEMS:{spikes:1},TRAPS:{spikes:1},MONSTERS:{},
 ydCardCounters:{dcBargain:0,dcAwl:0,dqVeteran:0,dqAugur:0},ydCardScales:{},
 YD_COLLECTIBLE:new Set(ids),ydBonusOf:zero,ydCurrentBenefits:()=>null,
 ydDqOmen:zero,omenK:zero,OMENS:{},fmtE:String,stageOf:()=>5,
 shopRoll:()=>ctx.offers.slice(),runeRoll:()=>null,ydShopSeen:blank,warmShop398:blank,
 ydObserve:blank,clearUndo:blank,saveRunSoon:blank,ydRecordCollection:blank,
 sfx:blank,updateTray:blank,floatTile:blank,tl:blank,buzz:blank
}
const game=vm.runInNewContext(code,ctx)
const common=['spikes','spikes','cooldown','cooldown','walls','walls']
const guild12=src.includes("guild12:true")
function experiment(s,policy){
 const opening=s.cash??40
 const run=ctx.run={guild12,wave:4,yd:{mode:'auto'},crystals:1,oneHeart:true,heartXp12:true,
    deck:[],fused:[],stash:[],deckSize:game.S.deckSize,stacks:{},upgrades:[],freePicks:0,
    essence:opening,unlocked:new Set(['arrows','spikes'])}
 const fl=ctx.fl={essence:opening,phase:'build',stats:{},heart:{x:1,y:1}}
 game.recomputeMods()
 const trade=policy==='trade',invest=policy.startsWith('income'),setup=invest?'income':'pawnshop'
 const a={setup:0,stock:0,refresh:0,sold:0,topUps:0,base:0,earned:0,extraPicks:0,trace:[]}
 const card=id=>game.UPG[id]
 const offer=(list,reroll=false)=>{
  assert.equal(new Set(list).size,list.length,'duplicate in one draw')
  for(const id of list){
   const u=card(id)
   assert(u&&!game.isFused(id)&&!u.heartOnly&&u.group!=='heart'&&game.reqOk(u)&&(game.ONB_CARD[id]||1)<=5&&(!u.unique||!game.ownsCard(id)),'unavailable '+id)
  }
  ctx.offers=list
  if(!reroll){game.shopRefresh(true);return}
  const due=game.rerollCost(),start=fl.essence
  assert(game.shopReroll(false,false));assert.equal(start-fl.essence,due)
  a.refresh+=due
 }
 const buy=(id,dest='d')=>{
  const ix=run.shop.ids.indexOf(id),start=fl.essence,free=run.freePicks>0
  assert(ix>=0,'missing '+id)
  const price=free?0:game.priceOf(card(id))
  const result=game.shopBuy(ix,dest)
  assert(['ok','stash','fused'].includes(result),'purchase '+[id,price,result,start])
  assert.equal(fl.essence,start-price)
  assert.equal(game.shopBuy(ix,dest),'no','reused offer')
  if(id==='glass')a.stock+=price;else a.setup+=price
  return price
 }
 const sell=(id,reason)=>{
  const at=run.deck.indexOf(id),slot=run.stash.indexOf(id),before=fl.essence
  assert(at>=0||slot>=0,'nothing for sale '+id)
  const value=game.sellFor(id)
  const cash=at>=0?game.sellCard(at):game.sellStash(slot)
  assert.equal(cash,value);assert.equal(fl.essence,before+cash);assert(!game.ownsCard(id))
  if(reason==='stock')a.sold+=cash
  return cash
 }
 const stop=s.last||5
 for(let wave=4;wave<=stop;wave++){
  run.wave=wave
  const base=common[wave-4]
  // One common free defence pick for every player. Any extra pick is
  // a branch input, never a free card added to the trade path alone.
  run.freePicks+=1+Number(!!s.extra&&wave===5)
  const finalDraw=wave===4?[base,'income','pawnshop','copyist']:wave===5?[base,'income','pawnshop','glass']:[base,'usurer','luckydraw','glass']
  const search=wave===4?s.roll4||0:wave===5?s.roll5||0:0
  const miss=[base,'income','usurer','luckydraw']
  offer(search?miss:finalDraw)
  if(game.ownsCard('glass'))a.trace.at(-1).sold=sell('glass','stock')
  buy(base)
  if(trade)for(let k=1;k<=search;k++)offer(['arrows',...(k===search?finalDraw:miss).slice(1)],true)
  if(wave===4&&(trade||invest)){
   if(s.copy&&(trade||policy.includes('copy')))buy('copyist')
   buy(setup)
  }
  if(wave===5&&(trade||invest)){
   if(s.extra&&trade){buy('glass','s');a.extraPicks++}
   if(s.extra&&invest)a.extraPicks++
   buy(setup)
   assert(game.isFused(setup))
  }
  if(wave===6&&policy.includes('interest'))buy('usurer')
  if(trade&&wave>=5&&!s.setupOnly){
   const previous=a.stock
   if(!s.extra||wave!==5)buy('glass','s')
   if(s.two){
    offer(['glass','usurer','luckydraw','broker'],true)
    buy('glass');assert(game.isFused('glass'))
   }
   if(s.move){
    assert(game.fromStash(run.stash.indexOf('glass')))
    assert(game.toStash(run.deck.indexOf('glass')))
   }
   // Saving and reconstructing the shop state preserves the per-copy cap.
   const before=game.sellFor('glass')
   run.shop=JSON.parse(JSON.stringify(run.shop))
   assert.equal(game.sellFor('glass'),before)
   assert(before<=a.stock-previous,'same wave profit')
   if(s.immediate)sell('glass','stock')
  }
  // Controlled payout: battles meet hunger exactly except the named shortfall.
  // Therefore there is no combat surplus to put in the purse in any branch.
  const need=game.hungerNeed(wave),gap=wave===5?s.gap||0:0
  assert(need>=gap)
  Object.assign(fl,{stats:{},phase:'raid',needFor:wave,needNow:need,fed:need-gap,score:need-gap})
  const cash=fl.essence;game.feedHeart()
  a.topUps+=cash-fl.essence
  const row={wave,cash,need,short:fl.hunger.shortfall||0}
  a.trace.push(row)
  if(run.starved){a.lostAt=wave;break}
  const after=fl.essence
  game.endIncome()
  assert.equal(fl.essence,after+run.lastIncome)
  a.base+=game.S.waveIncome;a.earned+=run.lastIncome-game.S.waveIncome
  fl.phase='build';run.wave++
  // A fresh shop before the next wave. Only actual sales count as income.
  if(wave===stop){
   offer(['usurer','broker','luckydraw','arrows'])
   if(game.ownsCard('glass'))row.sold=sell('glass','stock')
  }
 }
 a.cash=fl.essence
 assert.equal(a.cash,opening+a.base+a.earned+a.sold-a.stock-a.refresh-a.setup-a.topUps,'wallet')
 // Keep and liquidation are mutually exclusive. No sale after losing.
 a.liquid=a.cash
 if(!run.starved){
  for(const id of ['copyist','usurer','income','pawnshop'])if(game.ownsCard(id))a.liquid+=sell(id,'setup')
  assert.equal(a.liquid,fl.essence)
 }
 return a
}

const scenarios={
 one:{},setupOnly:{setupOnly:true},move:{move:true},instant:{immediate:true},reroll:{roll4:1,roll5:1},double:{two:true},
 free:{extra:true},copy:{copy:true},repeat:{last:9},copyRepeat:{last:9,copy:true},
 tight:{cash:30,gap:20}
}
const table={}
for(const [name,s] of Object.entries(scenarios)){
 const cash=experiment(s,'none'),trade=experiment(s,'trade')
 const options=['income',...(s.last>5?['income+interest']:[])]
 if(s.copy)options.push(...options.map(p=>p+'+copy'))
 const alts=options.map(p=>({...experiment(s,p),policy:p}))
 const best=alts.sort((a,b)=>b.cash-a.cash)[0]
 assert(!cash.lostAt&&!best.lostAt)
 const row=table[name]={
  setup:trade.setup,rerolls:trade.refresh,bought:trade.stock,sold:trade.sold,
  noTransaction:cash.cash,trade:trade.cash,alternative:best.cash,policy:best.policy,
  net:trade.lostAt?null:trade.cash-cash.cash,
  vsAlternative:trade.lostAt?null:trade.cash-best.cash,
  liquidationNet:trade.lostAt?null:trade.liquid-cash.liquid,
  liquidatedVsAlternative:trade.lostAt?null:trade.liquid-Math.max(...alts.map(a=>a.liquid)),
  lostAt:trade.lostAt||null
 }
 console.log(name,JSON.stringify(row))
}
assert.equal(table.one.bought,14);assert.equal(table.one.sold,34)
assert.equal(table.one.setup,10);assert.equal(table.one.net,10)
assert.equal(table.one.vsAlternative,7.5);assert.equal(table.one.noTransaction,50)
assert.equal(table.setupOnly.liquidationNet,guild12?-6:12,'Lombard self-sale result changed')
assert.deepEqual(table.move,table.one)
assert.equal(table.instant.net,-10)
assert.equal(table.reroll.net,table.one.net-table.reroll.rerolls)
assert.equal(table.double.sold,68)
assert.equal(table.free.bought,0)
assert.equal(table.copy.sold,68)
assert.equal(table.copyRepeat.net,246)
assert(table.repeat.vsAlternative<table.repeat.net)
assert.equal(table.tight.lostAt,5)
console.log('PASS trade11. Cash after the next shop, before liquidating setup. Alternatives use Dark Income, plus Moneylender from wave 6 if worthwhile. Fixed offers and hunger coverage, no odds, combat or win-rate claims.')

