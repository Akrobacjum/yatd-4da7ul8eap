'use strict';
// node v399/checks/compare5.cjs [input directory] [destination JSON]
// Portable use: node compare5.cjs . comparison5.json with the eight JSON
// inputs in one directory. No browser, game files or new simulations.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {isDeepStrictEqual:equal}=require('node:util');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out'));
const dst=path.resolve(process.argv[3]||path.join(root,'rc5/comparison5.json'));
const files=['mix3/paired3.json','mix3/hold3.json','rc3/rot398.json','rc4/fresh3.json',
 'rc4/full4.json','rc5/full5.json','rc4/focus4.json','rc5/focus5.json'];
const inputs=files.map(f=>{
 const nested=path.join(root,f),name=fs.existsSync(nested)?nested:path.join(root,path.basename(f));
 assert.notEqual(name,dst,'Destination overwrites input');
 return JSON.parse(fs.readFileSync(name,'utf8'));
});
const rows=inputs.map(x=>x.results||x);
assert.deepEqual(rows.map(x=>x.length),[432,144,144,144,504,504,80,80]);
const [paired,hold,rotation,fresh,full4,full5,focus4,focus5]=rows;
const old=arr=>arr.filter(r=>r.version===398);
const first432=old([...paired,...hold,...rotation]),fresh72=old(fresh);
const labels=['0.39.8','RC4','RC5'];
const id=r=>[r.family,r.seed,r.mode,r.partner||''].join('/');
const duo=r=>[r.family,r.partner].join('/');
const first=r=>r.history[0];
const solo=r=>r.mode==='family',broad=r=>r.mode==='mixed',pair=r=>r.mode==='pair';
const methods={solo,mixed:r=>!solo(r),broad,rotating:pair};
const families=['alch','beast','cells','demons','fire','green','haunt','mech','undead'];
const ordered=['beast/demons','fire/demons','mech/beast','undead/demons'];
const by=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const unique=(s,f)=>new Set(s.map(f));
function index(s,n){
 const m=new Map(s.map(r=>[id(r),r]));
 assert.equal(s.length,n);assert.equal(m.size,n,'Duplicate scenario');
 return m;
}
const original=index(first432,432),added=index(fresh72,72);
const sets=[[...first432,...fresh72],full4,full5],main=sets.map(s=>index(s,504));
const focus=[null,index(focus4,80),index(focus5,80)];
const fixedSeeds=unique(sets[0].filter(broad),r=>r.seed);
assert.equal(fixedSeeds.size,20);
assert.equal(unique(fresh72,r=>r.seed).size,4);
assert.equal(unique(sets[0],r=>r.seed).size,28);
const mate=(m,r,mode='family',family=r.family)=>m.get(id({family,seed:r.seed,mode}));
function match(r,b){
 const label=id(r);
 assert(b,'No scenario match for '+label);
 assert.equal(r.seed,b.seed,label);
 assert.equal(r.start,b.start,label);
 assert.equal(r.layout,b.layout,label);
 assert.deepEqual(first(r).party,first(b).party,label);
 assert.equal(first(r).need,first(b).need,label);
}
function check(r,version){
 const k=id(r);
 assert.equal(r.version,version,k);
 assert(families.includes(r.family)&&Number.isInteger(r.seed),k);
 assert(solo(r)||broad(r)||pair(r),k);
 if(pair(r))assert(families.includes(r.partner)&&r.partner!==r.family,k);
 else assert(!r.partner,k);
 assert(r.layout&&first(r).party?.length&&r.line?.length,k);
 assert.equal(r.start,22,k);assert.equal(first(r).wallet,r.start,k);
 assert.equal(r.history.length,r.reached,k);assert(r.reached>=1&&r.reached<=10,k);
 assert.equal(r.held,r.won?10:r.reached-1,k);
 assert.equal(r.history.at(-1).reason,r.reason,k);
 assert.equal(r.won,r.reason==='win',k);
 assert(['theft','hunger','win'].includes(r.reason),k);
 for(const [j,w] of r.history.entries()){
   assert.equal(w.n,j+1,k);
   for(const f of ['wallet','reserveLeft','earned','need','paid','fed','greed','seconds'])
     assert(Number.isFinite(w[f]),k+' '+f);
 }
}
for(const [i,s] of sets.entries()){
 assert.deepEqual([s.filter(solo).length,s.filter(broad).length,s.filter(pair).length],[252,180,72]);
 assert.equal(unique(s.filter(pair),duo).size,72);
 assert.equal(unique(s.filter(r=>!solo(r)),r=>r.family+'/'+r.seed).size,252);
 for(const r of s){
   check(r,i?399:398);
   assert.equal(original.has(id(r))+added.has(id(r)),1,id(r));
   match(r,main[0].get(id(r)));
   match(r,mate(main[i],r));
   if(!solo(r))assert.equal(fixedSeeds.has(r.seed),broad(r),id(r));
 }
 for(const f of families)assert.equal(s.filter(r=>r.family===f&&solo(r)).length,28,f);
}
for(const [i,s] of [[1,focus4],[2,focus5]])for(const r of s){
 check(r,399);
 assert(pair(r)&&ordered.includes(duo(r))&&fixedSeeds.has(r.seed),id(r));
 assert(!main[i].has(id(r)),id(r)+' also in core sample');
 match(r,focus[1].get(id(r)));
 for(const m of [main[0],main[i]]){
   match(r,mate(m,r));
   match(r,mate(m,r,'mixed'));
   match(r,mate(m,r,'family',r.partner));
 }
}
const sum=(s,fn)=>s.reduce((n,r)=>n+Number(fn(r)),0);
const round=x=>Math.round(x*1000)/1000;
const mean=(s,f)=>round(sum(s,f)/s.length);
function economy(w){
 const spent=sum(w,h=>h.wallet-h.reserveLeft),gross=sum(w,h=>h.earned);
 return {waves:w.length,gross:round(gross/w.length),spent:round(spent/w.length),perSpent:spent?round(gross/spent):null,
   greed:mean(w,h=>h.greed),need:mean(w,h=>h.need),fed:mean(w,h=>h.fed),paid:mean(w,h=>h.paid)};
}
function summarize(s){
 assert(s.length>0);
 const openings=s.map(first),held=sum(s,r=>r.held);
 return {n:s.length,held,avg:round(held/s.length),win:sum(s,r=>r.won),finals:sum(s,r=>r.reached===10),
   theft:sum(s,r=>r.reason==='theft'),hunger:sum(s,r=>r.reason==='hunger'),
   first:{held:sum(s,r=>r.held>=1),seconds:mean(openings,h=>h.seconds),...economy(openings)},
   wave2:sum(s,r=>r.held>=2),wave5:sum(s,r=>r.held>=5),
   heldByWave:Array.from({length:10},(_,i)=>sum(s,r=>r.held>i)),economy:economy(s.flatMap(r=>r.history))};
}
function opening(r){
 const {buys,cards,tech,rune,reserveLeft}=first(r);
 return {buys,cards,tech,rune,reserveLeft};
}
function delta(s,ref){
 const before=s.map(ref);
 s.forEach((r,i)=>match(r,before[i]));
 const a=summarize(before),b=summarize(s);
 const count=fn=>s.reduce((n,r,i)=>n+Number(fn(r,before[i])),0);
 const keys=fn=>s.filter((r,i)=>fn(r,before[i])).map(id).sort();
 const perSpentChange=k=>a[k].perSpent==null||b[k].perSpent==null?null:round(b[k].perSpent-a[k].perSpent);
 return {n:s.length,moreWaves:count((r,p)=>r.held>p.held),fewerWaves:count((r,p)=>r.held<p.held),
  sameWaves:count((r,p)=>r.held===p.held),heldDelta:b.held-a.held,avgDelta:round((b.held-a.held)/s.length),
  firstDelta:b.first.held-a.first.held,wave2Delta:b.wave2-a.wave2,wave5Delta:b.wave5-a.wave5,
  finalsDelta:b.finals-a.finals,winDelta:b.win-a.win,hungerDelta:b.hunger-a.hunger,theftDelta:b.theft-a.theft,
  newWins:keys((r,p)=>r.won&&!p.won),lostWins:keys((r,p)=>!r.won&&p.won),
  newHunger:count((r,p)=>r.reason==='hunger'&&p.reason!=='hunger'),
  avoidedHunger:count((r,p)=>r.reason!=='hunger'&&p.reason==='hunger'),
  firstPerSpentDelta:perSpentChange('first'),perSpentDelta:perSpentChange('economy')};
}
function changes(s,ref){
 return {...delta(s,ref),changedPlans:sum(s,r=>!equal(r.line,ref(r).line)),
  changedOpeningBuys:sum(s,r=>!equal(opening(r),opening(ref(r)))),
  changedHistories:sum(s,r=>!equal(r.history,ref(r).history))};
}
function modes(s,fn){
 const result={};
 for(const [name,test] of Object.entries(methods)){
   const part=s.filter(test);
   if(part.length)result[name]=fn(part);
 }
 return result;
}
const out={
 inputs:files,hashes:by(files.slice(4),f=>inputs[files.indexOf(f)].hash||null),
 notes:[
  'All contains 504 matched scenarios per version. First432 and fresh72 partition all. Siren48 is a tuning subset of first432. Focus80 is a separate targeted check using the same 20 fixed seeds. Never pool either subset with all.',
  'Family bots use normal starting equipment. Solo here is the family policy, not the strict single-family suite.',
  'Mixed retains the compare4 convention. It includes 180 broad mixes and 72 rotating ordered pairs. Broad and rotating partition mixed.',
  'Focus80 compares four ordered duos against their lead family solo and broad mix. Partner solo appears only within a specific duo to avoid pooling the same partner runs repeatedly. Version 0.39.8 supplies matched base scenarios only.',
  'First uses wave one. Economy averages all played waves including losses. Later survival, bills and parties may differ. Hunger counts losses from hunger. Need, fed and paid use the recorded bill, final feeding and heartTook.',
  'Gross is logged earned essence. Spent is wallet less reserveLeft after preparation. PerSpent is total earned divided by total net spend. Its delta compares the displayed ratios and is not a marginal return.',
  'Deltas subtract the comparator using matched scenarios. Positive heldDelta means more defended waves, positive hungerDelta means more losses to hunger. New and lost wins carry scenario IDs. Histories compare the complete logged wave records.'
 ],
 validation:{matched:504,families,startingEssence:22,seeds:28,rotatingOrderedPairs:72,
  solo:252,broad:180,focusPairs:ordered,seedsPerFocusPair:20,sameLayoutPartyBudgetAndInitialNeed:true}
};
const contrasts=[['rc4Vs398',1,0],['rc5Vs398',2,0],['rc5VsRc4',2,1]];
const siren=r=>original.has(id(r))&&broad(r)&&['undead','fire','beast'].includes(r.family);
for(const [key,n,keep] of [['all',504,()=>true],['first432',432,r=>original.has(id(r))],['fresh72',72,r=>added.has(id(r))],['siren48',48,siren]]){
 const group=out[key]={},selected=sets.map(s=>s.filter(keep));
 const present=families.filter(f=>selected[0].some(r=>r.family===f));
 for(const [i,s] of selected.entries()){
   assert.equal(s.length,n);assert.equal(s.filter(solo).length,key==='siren48'?0:n/2);
   const report=group[labels[i]]={total:summarize(s),...modes(s,summarize)};
   const vsSolo=arr=>delta(arr,r=>mate(main[i],r));
   report.byFamily=by(present,f=>{
     const family=s.filter(r=>r.family===f),data=modes(family,summarize);
     if(key==='all')data.mixedVsSolo=vsSolo(family.filter(r=>!solo(r)));
     return data;
   });
   report.broadVsSolo=vsSolo(s.filter(broad));
   if(report.rotating)report.rotatingVsSolo=vsSolo(s.filter(pair));
   if(report.solo)report.mixedVsSolo=vsSolo(s.filter(r=>!solo(r)));
   console.log(key,labels[i],'n/held/finals/win/hunger/earnedPerSpent',...[report.solo,report.broad,report.rotating].filter(Boolean).map(x=>[x.n,x.held,x.finals,x.win,x.hunger,x.economy.perSpent].join('/')));
 }
 for(const [name,a,b] of contrasts){
   const compare=s=>changes(s,r=>main[b].get(id(r))),s=selected[a];
   const diff=group[name]={total:compare(s),...modes(s,compare)};
   if(key==='all')diff.byFamily=by(families,f=>modes(s.filter(r=>r.family===f),compare));
 }
}
function focused(list){
 const report={};
 for(const [i,name] of labels.entries()){
   const lead=r=>mate(main[i],r),mixed=r=>mate(main[i],r,'mixed'),partner=r=>mate(main[i],r,'family',r.partner);
   const single=unique(list,duo).size===1;
   const q=report[name]={solo:summarize(list.map(lead)),broad:summarize(list.map(mixed))};
   if(single)q.partnerSolo=summarize(list.map(partner));
   if(!i)continue;
   const runs=list.map(r=>focus[i].get(id(r)));
   q.duo=summarize(runs);
   q.duoVsSolo=delta(runs,lead);
   q.duoVsBroad=delta(runs,mixed);
   if(single)q.duoVsPartnerSolo=delta(runs,partner);
 }
 for(const [name,a,b] of contrasts){
   const q=report[name]={};
   for(const [k,mode] of [['solo','family'],['broad','mixed']])
     q[k]=changes(list.map(r=>mate(main[a],r,mode)),r=>main[b].get(id(r)));
   if(b)q.duo=changes(list.map(r=>focus[a].get(id(r))),r=>focus[b].get(id(r)));
 }
 return report;
}
out.focus80=focused(focus4);
out.focus80.byPair=by(ordered,k=>focused(focus4.filter(r=>duo(r)===k)));
for(const name of labels.slice(1)){
 const q=out.focus80[name];
 console.log('focus80',name,'solo/broad/duo held',q.solo.held,q.broad.held,q.duo.held,'duo wins/hunger/perSpent',q.duo.win,q.duo.hunger,q.duo.economy.perSpent);
}
fs.mkdirSync(path.dirname(dst),{recursive:true});
fs.writeFileSync(dst,JSON.stringify(out,null,2)+'\n');
