'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial,lines}=require('../core/runs-rc.cjs')
const [file,batch,workers='4',design='new',policy='balanced']=process.argv.slice(2)
const variants=[process.env.BUILD_LABEL||'rc12'],families=Object.keys(lines),src=fs.readFileSync(file,'utf8'),hash=sha(src)
const experiments={[variants[0]]:JSON.parse(src.match(/const V8_PRICES=(\{[^\n]*?\});/)[1])}
const seeds=Array.from({length:64},(_,i)=>[76545821,94103117,112385013,126110029][i>>4]+(i%16)*[52291,68371,82903,37549][i>>4])
function tasks(){
 const jobs=[]
 const focus=new Set(['new','intercept','families','mixes','bones','bonesMixed','reassembly'])
 const pick=seeds.map((_,i)=>i).filter(i=>{
   if(focus.has(design))return i>=32&&i<48
   switch(design){
    case 'train':return i<16
    case 'small':return i<8
    case 'verify':return i>=16&&i<32
    case 'all':return i<32
    case 'route':return i<16&&!(i%2)
    case 'more':return i>=48
    case 'smoke':return i===0
    case 'target':return i<12
    case 'holdout':return i>=32&&i<48&&i%2===0
    default:throw Error('Unknown panel '+design)
   }
 })
 assert(pick.length)
 for(const iMap of pick)for(const [i,family] of families.entries()){
   const j=iMap%16
   const bot=j%4>=2?{cards:4,paid:2,upgrade:true}:{}
   if(policy==='flat')bot.rankAt=99
   const x={version:399,seed:seeds[iMap],j,family,line:lines[family],bot,dig:policy==='flat'||policy==='wave'?'balanced':policy,kind:'solo'}
   jobs.push(x)
   if(j<8)jobs.push({...x,kind:'mixed',mixed:true})
   else {
     const partner=families[(i+j-7)%9]
     const b=lines[partner].split(' ')
     const line=lines[family].split(' ').slice(0,5).flatMap((t,k)=>[t,b[k]]).join(' ')
     jobs.push({...x,line,kind:'pair',partner})
   }
 }
 return jobs.filter(x=>{
   const hasBones=x.line.split(' ').some(t=>t==='zombie'||t==='skeleton')
   switch(design){
    case 'reassembly':return hasBones
    case 'bonesMixed':return x.kind==='mixed'&&x.family==='undead'
    case 'bones':return x.kind!=='mixed'&&hasBones
    case 'mixes':return x.kind!=='solo'
    case 'families':return x.kind==='solo'
    case 'intercept':return x.kind==='solo'&&['demons','green','beast','mech'].includes(x.family)
    case 'target':return x.kind==='solo'&&['green','undead','alch','haunt','cells','mech'].includes(x.family)
    default:return true
   }
 }).flatMap((q,id)=>variants.map(v=>({...q,id,v})))
}
function page(){
 let html=src,code=trial.toString()
 const put=(a,b)=>{html=once(html,a,b)}
 code=once(code,"const common='siren imp eyes ghost creak spider ogre portrait web coffin snare'.split(' ');",
    "const common='siren imp eyes ghost creak spider ogre portrait web coffin snare'.split(' ');const j12=opts.j;if(j12%2===1)common.push(...common.splice(0,1+(Object.keys(lines12).indexOf(opts.family)+j12)%10));".replace("Object.keys(lines12)",JSON.stringify(families)))
 const patch=(a,b)=>{code=once(code,a,b)}
 put('  function frame(now) {','  function frame(now) {return;')
 put('() => rollWave(n)','() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)')
 if(policy!=='wave')put('function payEdit392(price){','function payEdit392(price){if(fl.phase==="raid")throw Error("unexpected raid edit");')
 const i=code.indexOf('if(bot.dig&&'),j=code.indexOf('function route(){',i)
 assert(i>0&&j>i)
 code=code.slice(0,i)+'window.dig11=opts.dig==="late"?(n>=4?"max":"none"):opts.dig;\n' +require('./dig11.cjs').bot +'\n'+code.slice(j)
 patch('if(upgradeItem(it,bot.branch', 'const q13=upgCost(it);if(upgradeItem(it,bot.branch')
 patch("dismiss();log.tech.push([it.type+'-'+it.lvl","if(Math.abs(prev-fl.essence-q13)>1e-5)throw Error('wrong price');dismiss();log.tech.push([it.type+'-'+it.lvl")
 patch('  const fixedLine=line;',[
   '  Object.assign(result,{id:opts.id,v:opts.v,kind:opts.kind,partner:opts.partner,startRooms:run.layout.cells.size,shape:JSON.stringify([[...run.layout.cells],[...run.layout.edges],run.layout.entrance,run.layout.heartKey])});',
   '  const fixedLine=line;'
 ].join('\n'))
 // Remove the previous bot's 10 purchase limit, retaining stop conditions for a genuine lack of affordable moves.
 patch('for(let i=0;i<10&&available()>=2;i++){','for(let i=0;available()>=2;i++){if(i>500)throw Error("non-terminating purchase loop");')
 patch("if(!moveCard('s',high.i,'d',deckFull()?low.i:-1))break", "if(!moveCard('s',high.i,'d',deckFull()?low.i:-1))break;out.moves=(out.moves||0)+1")
 patch('    log.reserveLeft=',[
  '    log.gifts=cards.gifts;log.shopOps=cards.took.length+cards.gifts.length+cards.refresh.length+cards.sold.length+(cards.moves||0)+Number(!!cards.rune)+Number(!!cards.law);',
  '    log.spend=round(wallet-fl.essence);log.steps=0;log.rooms=run.layout.cells.size;log.floor=Array.from(fl.tiles).filter(t=>t===FLOOR).length;',
  '    log.defenses=current().filter(it=>TRAPS[it.type]||MONSTERS[it.type]).length;log.route=shortestPath().length;',
  '    log.digs=log.tech.filter(e=>e[0]==="dig").length;log.expand=log.tech.filter(e=>e[0]==="expand").length;',
  '    log.upgrades=log.tech.filter(e=>Array.isArray(e)&&/-[23]$/.test(e[0])).length;',
  '    log.ops=log.buys.length+log.shopOps+log.tech.length+(log.moves?.length||0);',
  '    log.reserveLeft='
 ].join('\n'))
 patch('      realNow+=1/60;', '      log.steps++;realNow+=1/60;')
 patch('    log.need=fl.needNow;', '    log.need=fl.needNow;{const ent=fl.breach||fl.ent;const b=bfs(ent.x,ent.y,{noDanger:true});const candidates=fl.heartAdj.map(([x,y])=>b.dist[y*WW+x]).filter(x=>x>=0);log.pathFromBreach=candidates.length?Math.min(...candidates):null;}')
 patch('    log.seconds=',[
 '    log.visited=fl.rooms.filter(r=>r.kind==="room"&&r.visited).length;',
 '    log.searchRooms=fl.rooms.filter(r=>r.kind==="room").length;',
 '    log.patience=round(fl.patT||0);log.lootTime=ydLootTime38();log.used=!!fl.stats.used11;',
 '    log.seconds='
 ].join('\n'))
 patch('    log.reason=run.won?',[
   '    log.forced=fl.stats.forcedOut||0;log.exhaust=fl.stats.exhausted||0;log.home=fl.stats.homeRun||0;log.calm=round(fl.autoFFTime||0);',
   '    log.combat12=fl.heroes.map(h=>[h.id,h.type,h.lvl,h.max,round(h.courage),round(h.tormentTime||0),round((h.fleeing?h.breakTime12:h.tormentTime)||0),h.dead?1:h.fleeing?2:0,round(h.accG||0)]);',
   '    log.ledger12=Object.fromEntries(["killPts","scarePts","dmgPts","fearPts","tormentG","monstersLost","tormented"].map(k=>[k,round(fl.stats[k]||0)]));',
   '    log.reactions12=fl.stats.reactions399||{};',
   '    const st=fl.stats,raw=st.xp11raw||0,extra=st.essSurplus||0,tithe=st.essTithe||0,net=st.essWave||0;',
   '    if(!campaignPressure(n)||st.comboSpent392||S.waveTime!==120)throw Error("unexpected rules");',
   '    const isXp=!!run.heartXp12;',
   '    const expected=isXp?raw:net;',
   '    if(Math.abs(net-expected)>.00001||Math.abs((st.xp11base||0)-(isXp?net:0))>.00001)throw Error("settlement mismatch "+[net,expected,raw,extra,tithe,n]);',
   '    Object.assign(log,{net:round(net),extra12:st.cut12||0,affected12:st.n12||0,raw:round(raw),xp:round(st.xp11gain||0),xpPaid:round(st.xp11credited||0),growth:round(st.satietyGain||0),level:run.heartLv||0,sim:round(log.steps/60)});',
   '    log.reason=run.won?'
 ].join('\n'))
 if(policy==='wave'){
   // The build plan is the same as balanced. Once the raid is live, use
   // player actions only. At most one placement and one upgrade in either
   // order, with time between decisions. No sales or access to future rolls.
   patch('const available=()=>fl.essence-reserve;',`const available=()=>fl.phase==='raid'
      ?buyingPower392()
      :fl.essence-reserve;`)
   patch("if(!canPlace(t,x,y,loads))continue;", "if(!canPlace(t,x,y,loads)||(fl.phase==='raid'&&heroesIn(editRooms(t,x,y))))continue;")
   patch("const prev=fl.essence;tryPlace(t,...best);dismiss();",`const prev=fl.essence;
      if(fl.phase==='raid'){
        if(!tryPlace(t,...best))return false;
        if(fl.items.get(key(...best))?.type!==t)throw Error('missing raid placement');
        action11={op:'place',type:t,price,x:best[0],y:best[1]};
        return true;
      }
      tryPlace(t,...best);dismiss();`)
   patch('    log.need=fl.needNow;',`    log.raidOps=[];log.raidSpend=0;log.comboSpent=0;
    let action11,nextAttempt11=360;
    const heartStart11=(run.satiety||0)-(fl.stats.satietyGain||0);
    function raidBuy11(){
      if(fl.phase!=='raid'||fl.finishing||fl.ending!=null||ydDefeated()||paused||modalKind||available()<1||trayIsOpen())return;
      // Use the ordinary build drawer so the clock stops and eligibility
      // checks include busy chambers, cooldowns and upgrade level limits.
      setTrayOpen(true,true);
      try{
        if(!raidWorkshop())throw Error('no raid workshop');
        order11();
      }finally{setTrayOpen(false,true)}
    }
    function order11(){
      const purse=fl.essence,open=openEssence392(),drawn=fl.stats.comboSpent392||0;
      const upgrade=()=>{
        if(log.raidOps.some(a=>a.op==='upgrade'))return false;
        const it=current().filter(it=>line.includes(it.type)&&canUpgradeNow(it)&&upgCost(it)<=available())
          .sort((a,b)=>Number(upgCost(b)>purse)-Number(upgCost(a)>purse)||a.lvl-b.lvl||line.indexOf(a.type)-line.indexOf(b.type))[0];
        if(!it)return false;
        const price=upgCost(it),lvl=it.lvl||1;
        if(!upgradeItem(it,bot.branch||(inKind(it)?'B':'A'),false))return false;
        if(it.lvl!==lvl+1)throw Error('missing raid upgrade');
        action11={op:'upgrade',type:it.type,price,lvl:it.lvl,x:it.x,y:it.y};return true;
      };
      action11=null;
      const ok=upgrade()||(!log.raidOps.some(a=>a.op==='place')&&add());
      const cash=purse-fl.essence,draw=(fl.stats.comboSpent392||0)-drawn,cost=action11?.price||0;
      if(!!action11!==!!ok||Math.abs(cash+draw-cost)>1e-6||Math.abs(draw-Math.max(0,cost-purse))>1e-6||
        fl.essence< -1e-6||draw>open+1e-6||Math.abs(open-openEssence392()-draw)>1e-6)throw Error('raid debit '+JSON.stringify([action11,purse,cash,draw,open,openEssence392()]));
      if(!ok)return;
      log.raidOps.push({...action11,time:round(fl.time),purse,open,cash,draw});
      log.raidSpend+=cost;log.comboSpent+=draw;
    }
    log.need=fl.needNow;`)
   patch('      if(modalKind||paused)dismiss();',`      if(modalKind||paused)dismiss();
      if(log.raidOps.length<2&&j>=nextAttempt11&&j%30===0&&(!log.need||openEssence392()>=.5||fl.fed>=log.need||j>=1440)){
        nextAttempt11=j+240;raidBuy11();
      }`)
   patch('    if(!campaignPressure(n)||st.comboSpent392||S.waveTime!==120)', '    if(!campaignPressure(n)||!run.heartXp12||S.waveTime!==120)')
   patch('    const expected=isXp?raw:net;',`    const draw11=st.comboSpent392||0,uncovered11=Math.min(draw11,Math.max(0,log.need-fl.fed));
    const expectedBase11=net-uncovered11;
    const expectedGain11=expectedBase11*(1+(mods.titheAdd||0)+(omenK(n,"tithe")||0))*(mods.satietyK??1);
    const check11=(a,b,k)=>{if(!(Math.abs(a-b)<1e-5))throw Error('wave '+n+' '+k+' '+JSON.stringify([a,b,net,draw11,log.need,fl.fed]))};
    check11(log.comboSpent,draw11,'Combo drawn');
    check11(st.xp12drawn||0,draw11-uncovered11,'eligible Combo');
    check11(raw,expectedBase11,'combat surplus');
    check11(st.xp11base||0,expectedBase11,'base');
    check11(st.xp11gain||0,expectedGain11,'gain');
    check11(st.xp11credited||0,expectedGain11,'credited');
    check11(st.sat_tithe||0,expectedGain11,'once');
    check11((run.satiety||0)-heartStart11,st.satietyGain||0,'Heart progress');
    check11(extra+tithe,0,'no levy');
    Object.assign(log,{comboCredited:draw11-uncovered11,comboUncovered:uncovered11,raidCash:log.raidSpend-draw11,buildSpend:log.spend});
    log.spend=round(log.spend+log.raidSpend);log.ops+=log.raidOps.length;
    log.upgrades+=log.raidOps.filter(a=>a.op==='upgrade').length;
    log.defenses+=log.raidOps.filter(a=>a.op==='place').length;`)
   patch('    if(Math.abs(net-expected)>.00001||Math.abs((st.xp11base||0)-(isXp?net:0))>.00001)throw Error("settlement mismatch "+[net,expected,raw,extra,tithe,n]);','')
 }
 put('  const yatd = { longDoc:','window.sim11='+code+';\n  const yatd = { longDoc:')
 return html
}
// Optional sensitivity test. Replay only the runs that reach the affected
// wave, without changing any source game or any earlier purchases.
const start=Date.now()
let jobs=tasks(),html=page()
if(process.env.HUNGER_BASE){
 const base=JSON.parse(fs.readFileSync(process.env.HUNGER_BASE,'utf8'))
 assert.deepEqual([base.hash,base.design,base.policy,base.n,base.rows.length],[hash,design,policy,jobs.length,jobs.length])
 assert.equal(variants[0],'hunger5')
 const survivors=new Set(base.rows.filter(t=>t.reached>=5).map(t=>t.id))
 jobs=jobs.filter(t=>survivors.has(t.id))
 html=once(html,'let mul = S.hungerK * (projectedK39', 'let mul = (n>=5?1.05:1) * S.hungerK * (projectedK39')
}
const out=batch

const n=jobs.length,rows=[]
function save(){fs.writeFileSync(out+".tmp",JSON.stringify({batch,hash,design,policy,variants,experiments,n,rows}));fs.renameSync(out+".tmp",out)}

if(fs.existsSync(out)){
 const prev=JSON.parse(fs.readFileSync(out,'utf8'))
 assert.deepEqual([prev.hash,prev.design,prev.policy,prev.n,prev.variants],[hash,design,policy,n,variants])
 for(const row of prev.rows){
  const pos=jobs.findIndex(q=>q.id===row.id)
  assert(pos>=0)
  const [q]=jobs.splice(pos,1);assert.deepEqual([q.seed,q.kind,q.family],[row.seed,row.kind,row.family])
  rows.push(row)
 }
}
async function worker(){
 while(jobs.length)await run(html,async p=>{
  for(let left=20;jobs.length&&left>0;left--){
   const q=jobs.shift()
   const r=await p.evaluate(q=>{return sim11(q)},q)
   const {shape,...log}=r
   log.shape=sha(shape);log.style=log.kind;for(const h of log.history){h.spent=h.spend;h.earned=h.net}
   assert.equal(log.history.length,log.reached)
   assert.equal(log.held,log.won?10:log.reached-1)
   rows.push(log)
   if(rows.length%18===0||rows.length===1||policy==='wave'&&design==='smoke'){
    console.log(rows.length,n,Math.round((Date.now()-start)/1000)+'s',q.v,log.held,log.history.at(-1).rooms)
    save()
   }
  }
 })
}
Promise.all(Array.from({length:+workers},worker)).then(()=>{
 rows.sort((a,b)=>a.id-b.id||variants.indexOf(a.v)-variants.indexOf(b.v))
 assert.equal(rows.length,n)
 save()
 console.log('PASS',batch,rows.length,Math.round((Date.now()-start)/1000)+'s')
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,1280));process.exit(1)})
