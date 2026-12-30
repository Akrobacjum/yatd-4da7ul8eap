'use strict';
// node v399/checks/compare4.cjs [input directory] [destination JSON]
// Input defaults to v399/out. The six JSON files may also be packed flat
// beside this script (node compare4.cjs . comparison4.json). No game or browser.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out'));
const dst=path.resolve(process.argv[3]||path.join(root,'rc4/comparison4.json'));
const files=['mix3/paired3.json','mix3/hold3.json','rc3/rot398.json','rc3/rot3.json','rc4/fresh3.json','rc4/full4.json'];
const read=f=>{
 const full=path.join(root,f);
 return JSON.parse(fs.readFileSync(fs.existsSync(full)?full:path.join(root,path.basename(f)),'utf8'));
};
const inputs=files.map(read);
const [paired,hold,rot398,rot3,fresh,full]=inputs.map(x=>x.results||x);
assert.deepEqual(inputs.map(x=>(x.results||x).length),[432,144,144,144,144,504]);
const labels=['0.39.8','RC3','RC4'];
const id=r=>[r.family,r.seed,r.mode,r.partner||''].join('/');
const pair=r=>[r.family,r.seed].join('/');
const solo=r=>r.mode==='family';
const first=r=>r.history[0];
function index(rows,n){
 const set=new Map(rows.map(r=>[id(r),r]));
 assert.equal(rows.length,n);assert.equal(set.size,n,'duplicate scenario');
 return set;
}
const oldVersion=(v,rot)=>[...paired,...hold,...rot,...fresh].filter(r=>r.version===v);
const sets=[oldVersion(398,rot398),oldVersion(399,rot3),full];
const lookup=sets.map(s=>index(s,504));
const original=new Set([...paired,...hold,...rot398].map(id));
const added=new Set(fresh.map(id));
assert.equal(original.size,432);assert.equal(added.size,72);
const addedSeeds=new Set(fresh.map(r=>r.seed));
assert.equal(addedSeeds.size,4);
assert(![...paired,...hold,...rot398].some(r=>addedSeeds.has(r.seed)));
const families=[...new Set(sets[0].map(r=>r.family))].sort();
assert.equal(families.length,9);
const siren=r=>original.has(id(r))&&r.mode==='mixed'&&['undead','fire','beast'].includes(r.family);
const out={
 inputs:files,rc4MechanicsHash:inputs[5].hash,
 notes:[
  'first432 includes 288 fixed runs and 144 rotating runs. fresh72 uses four additional seeds. siren48 is the targeted subset of first432 used to tune the Call, not an independent validation set.',
  'Solo denotes the family bot, including normal starting equipment. It is not the independent strict solo replay suite. Mixed includes fixed mixed and rotating pair bots.',
  'First is the common opening wave. Economy averages over waves actually played, including the losing wave, so later waves depend on survival.',
  'Gross is logged earned essence, not score. Spent is wallet minus reserveLeft after preparation. PerSpent is total earned divided by total net spend, not marginal return.',
  'Hunger counts losses attributed to hunger. Need, fed and paid use the recorded bill, final feeding and heartTook respectively. Later bills can differ with the build.'
 ],
 validation:{matched:504,families,startingEssence:22,seeds:28,rotatingOrderedPairs:72,
  sameLayoutPartyBudgetAndInitialNeed:true,rc3Rc4SameInitialPurchasesAndPlan:true}
};
for(const [i,s] of sets.entries()){
 const solos=new Map(s.filter(solo).map(r=>[pair(r),r]));
 const mix=s.filter(r=>!solo(r));
 assert.equal(solos.size,252);assert.equal(mix.length,252);
 assert.equal(new Set(mix.map(pair)).size,252);
 const ordered=mix.filter(r=>r.mode==='pair');
 assert.equal(ordered.length,72);assert.equal(new Set(ordered.map(r=>r.family+'/'+r.partner)).size,72);
 assert(ordered.every(r=>families.includes(r.partner)&&r.partner!==r.family));
 assert.equal(new Set(s.map(r=>r.seed)).size,28);
 for(const r of s){
   const key=id(r),b=lookup[0].get(key),v=lookup[1].get(key),mate=solos.get(pair(r)),h=first(r);
   assert(b&&v&&mate,key);
   assert.equal(original.has(key)+added.has(key),1,key);
   assert.equal(r.version,i?399:398,key);
   assert(solo(r)||r.mode==='mixed'||r.mode==='pair',key);
   assert(r.layout&&h.party?.length,key);
   assert.equal(r.start,22,key);assert.equal(h.wallet,r.start,key);
   assert.equal(r.history.length,r.reached,key);assert.equal(r.held,r.won?10:r.reached-1,key);
   assert.equal(r.history.at(-1).reason,r.reason,key);
   assert.equal(r.won,r.reason==='win',key);
   assert(['theft','hunger','win'].includes(r.reason),key);
   for(const other of [b,mate]){
     assert.equal(r.layout,other.layout,key);
     assert.deepEqual(h.party,first(other).party,key);
     assert.equal(h.need,first(other).need,key);
   }
   if(i===2){
     assert.deepEqual(r.line,v.line,key);
     for(const field of ['buys','cards','tech','rune','reserveLeft'])assert.deepEqual(h[field],first(v)[field],key+' '+field);
   }
   if(siren(r))assert(h.buys.some(([t])=>t==='siren'),key);
   for(const [j,w] of r.history.entries()){
     assert.equal(w.n,j+1,key);
     for(const k of ['wallet','reserveLeft','earned','need','paid','fed','greed','seconds'])assert(Number.isFinite(w[k]),key+' '+k);
   }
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
function modes(s){
 const a=s.filter(solo),b=s.filter(r=>!solo(r));
 return {...(a.length?{solo:summarize(a)}:{}),mixed:summarize(b)};
}
function delta(s){
 const prev=r=>lookup[1].get(id(r));
 return {n:s.length,moreWaves:sum(s,r=>r.held>prev(r).held),fewerWaves:sum(s,r=>r.held<prev(r).held),
   newWins:s.filter(r=>r.won&&!prev(r).won).map(id).sort(),lostWins:s.filter(r=>!r.won&&prev(r).won).map(id).sort(),
   heldDelta:sum(s,r=>r.held-prev(r).held),hungerDelta:sum(s,r=>Number(r.reason==='hunger')-Number(prev(r).reason==='hunger'))};
}
for(const [name,n,test] of [['first432',432,r=>original.has(id(r))],['fresh72',72,r=>added.has(id(r))],['all',504,()=>true],['siren48',48,siren]]){
 const group=out[name]={};
 for(const [i,rows] of sets.entries()){
   const s=rows.filter(test);
   assert.equal(s.length,n);
   if(name!=='siren48')assert.equal(s.filter(solo).length,n/2);
   const report=group[labels[i]]={total:summarize(s),...modes(s)};
   report.byFamily=Object.fromEntries(families.filter(f=>s.some(r=>r.family===f)).map(f=>[f,modes(s.filter(r=>r.family===f))]));
   console.log(name,labels[i],'n/held/finals/win/hunger',...[report.solo,report.mixed].filter(Boolean).map(x=>[x.n,x.held,x.finals,x.win,x.hunger].join('/')));
   if(i===2)group.rc4VsRc3={...(report.solo?{solo:delta(s.filter(solo))}:{}),mixed:delta(s.filter(r=>!solo(r)))};
 }
}
fs.mkdirSync(path.dirname(dst),{recursive:true});
fs.writeFileSync(dst,JSON.stringify(out,null,2)+'\n');
