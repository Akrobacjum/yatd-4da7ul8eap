
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_MODULE||'playwright');


// Small matched RC exercise. All purchases, upgrades, cards, runes, hunger,
// combat and releases run through the game APIs. The only setup is a profile
// that has finished its research, with no collection or shop bonuses.
function trial(opts){
  function shopController(ids=[],reserve=0,opt={}){
 if(!run||fl?.phase!=='build'||run.shop?.wave!==run.wave)throw Error('Missing build shop '+run?.wave);
 const wanted=new Set(ids),avail=()=>Math.max(0,fl.essence-Math.max(0,reserve)),out={
  pre:fl.essence,spent:0,law:null,rune:null,offer:run.shop.ids.slice(),runeOffer:run.shop.rune,
  gifts:[],took:[],fused:[],sold:[],giftOffers:[],paid:0,free:0,refresh:[],freeBefore:run.freePicks||0
 };
 const value=(id,view,owned=false)=>{
   const u=UPG[id];if(!u)return -1e4;
   if(u.kind==='instant')return ({infusion:11,gift:10,heartgrowth:6,regrow:8,crystal:7,pact:-3})[id]??2;
   const fit=cardFit(u,view);
   const target=ydFitGroups(u).some(g=>g.ids.some(t=>wanted.has(t)));
   let z=({ok:4,any:3,part:1,no:-3})[fit?.state]??2;
   z+=Number(fit?.score||0)+(target?1:0)+({c:0,r:.4,l:.8}[u.rar]||0);
   if(owned?isFused(id):fuses(u))z+=1.3;
   return z
 };
 const ranked=(list,owned=false)=>{
   const view=ydFitView();
   return list.map((id,i)=>({id,i,score:value(id,view,owned)})).filter(a=>a.id&&UPG[a.id]).sort((a,b)=>b.score-a.score||a.i-b.i)
 };
 const close=()=>{for(let i=0;i<36&&modalKind;i++)closeModal();if(modalKind)throw Error('Unclosed shop modal '+modalKind)};
 if(ydLawDue()){const law=ydLawOffer(run.wave)[0];if(ydTakeLaw(law))out.law=law}
 close();
 if(!opt.off){
   for(let j=0;j<20&&run.heartPicks?.length;j++){
     const g=heartOffer();if(!g)break;
     out.giftOffers.push(g.ids.slice());
     const best=ranked(g.ids)[0];if(!best)break;
     const r=heartTake(best.i);if(!['ok','fused','stash'].includes(r))break;
     out.gifts.push(best.id);if(r==='fused')out.fused.push(best.id);
   }
   for(let j=0;j<28;j++){
     const free=run.freePicks>0;
     if(!free&&out.paid>=(opt.paid??1))break;
     const choice=ranked(run.shop.ids).find(({id,score})=>{
       const u=UPG[id];
       if(score<0||(!free&&(score<4||priceOf(u)>avail())))return false;
       if(u.kind==='card'&&!fuses(u)&&!isGift(id)&&deckFull()&&run.stash.length>=stashCap()){
         if(!run.stash.length||ranked(run.stash,true).at(-1).score>=score)return false;
       }
       return true
     });
     if(!choice){
       const c=rerollCost();if(!free||out.refresh.length>=1||c>avail()||(c>0&&(run.wave<3||avail()<2*c)))break;
       if(!shopReroll(false,false))break;
       out.spent+=c;out.refresh.push(run.shop.ids.slice());continue;
     }
     const {id,i}=choice,u=UPG[id],cost=free?0:priceOf(u);
     if(u.kind==='card'&&!fuses(u)&&!isGift(id)&&deckFull()&&run.stash.length>=stashCap()){
       const worst=ranked(run.stash,true).at(-1);out.sold.push(worst.id);sellStash(worst.i)
     }
     const r=shopBuy(i);if(!['ok','stash','fused'].includes(r))throw Error('shopBuy '+r+' '+id);
     out.took.push(id);out.spent+=cost;if(free)out.free++;else out.paid++;if(r==='fused')out.fused.push(id)
   }
   // The stash grants no card effects. Move a better card into an ordinary deck slot.
   for(let j=0;j<4&&run.stash.length;j++){
     const high=ranked(run.stash,true)[0];if(!high)break;
     const low=ranked(run.deck,true).filter(z=>!isGift(z.id)).at(-1);
     if(deckFull()&&(!low||high.score<=low.score+.25))break;
     if(!moveCard('s',high.i,'d',deckFull()?low.i:-1))break
   }
   const f=run.shop.rune;
   if(f&&opt.runes!==false){
     const n=[...fl.items.values()].filter(it=>!it.temp&&!it.dropped&&FAMILY_OF[it.sim399||it.type]===f).length;
     const c=runePrice(run.famLv[f]||0);
     if((n>=2||n&&ids.some(t=>FAMILY_OF[t]===f))&&c<=avail()&&runeBuy()==='ok'){out.rune=f;out.spent+=c}
   }
 }
 close();
 return Object.assign(out,{deck:run.deck.slice(),stash:run.stash.slice(),post:fl.essence,net:out.pre-fl.essence,freeAfter:run.freePicks||0})
}

  const rng=off=>{let n=(opts.seed+Math.imul(off,48611))>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)};
  // Share the party draw even if version-specific shop offers consume different RNG calls.
  window.drawPartyRC=(n,choose)=>{const prev=Math.random;Math.random=rng(500*n+2);try{return choose()}finally{Math.random=prev}};
  const round=x=>Math.round(x*100)/100;
  const dismiss=()=>{for(let i=0;i<80&&modalKind;i++)closeModal();if(modalKind)throw Error('dialog '+modalKind);paused=false};
  dismiss();realNow=600;speechClock=0;userStarted=true;
  ydProfiles.clear();localStorage.clear();localStorage.setItem('yatd-cloud-choice-v1','off');
  localStorage.setItem('yatd-player',JSON.stringify({name:'',id:'probeRC'}));
  const p=ydReadProfile(false);
  p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])];
  p.halls=ydHallPlans.filter(h=>h.theme!=='chronicle'||opts.version===399).map(h=>h.theme);
  p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]));
  p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]));
  p.halls=p.halls.filter(t=>!ydSocialRooms.includes(t));
  ydSaveProfile(p,false);
  Math.random=rng(0);cosmeticState39=8188;Date.now=()=>Date.UTC(2026,11,30,11,0,0,opts.seed);
  newRun(false,ONB_FULL);dismiss();
  const common='siren imp eyes ghost creak spider ogre portrait web coffin snare'.split(' ');
  const solo=opts.line.split(' ').filter(id=>ITEMS[id]&&run.unlocked.has(id)&&(!opts.common||!opts.newUnits.includes(id)));
  const line=opts.mixed?[...new Set(solo.flatMap((id,k)=>[id,common[k]]).filter(Boolean))]:solo;
  const result={common:opts.common,version:opts.version,seed:opts.seed,mode:opts.mixed?'mixed':'family',family:opts.family,layout:[...run.layout.cells.keys()].join(','),start:fl.essence,line,history:[]};
  for(let n=1;n<=10;n++){
    if(fl.phase!=='build'||run.wave!==n)throw Error('not build '+n);
    Math.random=rng(500*n+10);
    const wallet=fl.essence,need=hungerNeed(n),reserve=n===1?0:Math.min(Math.floor(wallet*(n>=7?.38:.40)),Math.floor(need*.35)+1);
    const log={n,wallet:round(wallet),reserve,buys:[],tech:[]};
    const cards=shopController(line,n===1?wallet:reserve+10,{paid:n===1?0:1,runes:true});dismiss();
    log.cards=[...cards.took,...cards.gifts];log.rune=cards.rune;log.cardCost=cards.spent;
    const available=()=>fl.essence-reserve;
    if(n>1&&fl.breach&&breachPatchCost()<=(run.layout.breach?.fresh?fl.essence:available()-5)){if(patchBreach())log.tech.push('patch');dismiss()}
    const path=shortestPath(),rooms=[...new Set(path.map(t=>roomOf(...t)).filter(r=>r>=0&&fl.rooms[r]?.key))],set=new Set(path.map(z=>key(...z)));
    if(!path.length)throw Error('no path');
    const slots={};
    const pool=t=>{
      let slot=ITEMS[t].slot;
      if(!slots[slot]){
        const cells=[];
        for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(slotOf(x,y)===slot)cells.push([x,y]);
        slots[slot]=cells
      }
      return slots[slot]
    };
    function place(t,focus){
      const price=costOf(t);if(available()<price||!run.unlocked.has(t))return false;
      const loads=roomLoads();
      let top=-Infinity,best;
      for(const [x,y] of pool(t)){
        if(!canPlace(t,x,y,loads))continue;
        const id=roomOf(x,y),coverage=areaOf({type:t,x,y,lvl:1});
        let score=0,dist=1000;
        for(let j=0;j<path.length;j++){
          const [u,v]=path[j];
          const near=Math.max(Math.abs(x-u),Math.abs(y-v));
          dist=Math.min(dist,near+Math.abs(j/path.length-focus)*3);
          if(!near||coverage.some(([i,k])=>i===u&&k===v))score+=18;
          if(MONSTERS[t]&&near<=1)score+=5
        }
        if(KIND_OF[t]&&fl.rooms[id]?.rk===KIND_OF[t])score+=12;
        score-=dist*5;
        if(score>top){top=score;best=[x,y]}
      }
      if(!best||top<-12)return false;
      const prev=fl.essence;tryPlace(t,...best);dismiss();
      if(fl.items.get(key(...best))?.type!==t)return false;
      if(prev-fl.essence+1e-6<price)throw Error('price mismatch '+t);
      log.buys.push([t,round(prev-fl.essence),...best]);return true
    }
    function tech(t,key){
      if(!ITEMS[t]||!run.unlocked.has(t))return false;
      const mark=toolMarkers(t).find(m=>!m.has&&!m.other&&(m.room||m.edge)===key);
      if(!mark||toolCost(t,mark)>available())return false;
      const pre=fl.essence;
      if(!applyTool(mark))return false;dismiss();log.tech.push([t,round(pre-fl.essence)]);return true
    }
    const current=()=>[...fl.items.values()].filter(i=>!i.temp&&!i.dropped);
    const num=t=>current().filter(v=>v.type===t).length;
    function rank(){
      const arr=current().filter(it=>line.includes(it.type)&&it.lvl<3&&canUpgradeNow(it)&&upgCost(it)<=available());
      arr.sort((a,b)=>(a.lvl-b.lvl)*6+line.indexOf(a.type)-line.indexOf(b.type));
      for(const it of arr){
        const prev=fl.essence;
        if(upgradeItem(it,inKind(it)?'B':'A',true)){
          dismiss();log.tech.push([it.type+'-'+it.lvl,round(prev-fl.essence)]);return true
        }
      }return false
    }
    function add(){
      const order=line.slice().sort((a,b)=>num(a)*6+line.indexOf(a)-num(b)*6-line.indexOf(b));
      for(const id of order)if(num(id)<3&&place(id,[.3,.73,.54][log.buys.length%3]))return true;
      return false
    }
    function grow(){
      const loads=roomLoads();
      for(const r of rooms.slice().reverse()){
        const room=fl.rooms[r];
        if((loads[r]>=roomCap(room)||loads[r]>=2&&room.kind==='room')&&tech('expand',room.key))return true
      }return false
    }
    if(n>=2&&available()>6)rank();
    if(n>=3&&!num('loot')&&available()>=8)place('loot',.48);
    if(n>=3&&available()>18){
      const room=rooms.slice().reverse().map(r=>fl.rooms[r]).find(r=>r.kind==='room'&&!r.rk&&current().some(it=>line.includes(it.type)&&KIND_OF[it.type]&&slotRoom(it.type,it.x,it.y)===r.id));
      if(room){
        const it=current().find(it=>line.includes(it.type)&&KIND_OF[it.type]&&slotRoom(it.type,it.x,it.y)===room.id);
        tech('k_'+KIND_OF[it.type],room.key)
      }
    }
    if(n>=3&&available()>20&&!fl.rooms.some(r=>r.rt)){
      const room=rooms.map(r=>fl.rooms[r]).find(r=>r.kind==='room');
      if(room)tech('r_hush',room.key)
    }
    for(let i=0;i<10&&available()>=2;i++){
      if(n>1&&i%3===2&&rank())continue;
      if(add())continue;
      if(available()>14&&grow())continue;
      if(n>1&&rank())continue;
      break;
    }
    if(fl.essence<-.00001)throw Error('negative wallet');
    log.reserveLeft=round(fl.essence);log.count=fl.items.size;
    Math.random=rng(500*n+50);startWave();dismiss();
    log.need=fl.needNow;log.party=fl.queue.map(x=>[x.type,x.trait,x.lvl,x.hp]);
    for(let j=0;j<480*60&&fl.ending===null&&!ydDefeated();j++){
      realNow+=1/60;speechClock+=1/60;
      if(typeof advance399==='function')advance399(1/60);else step(1/60);
      if(modalKind||paused)dismiss();
    }
    if(fl.ending===null&&!ydDefeated())throw Error('timeout '+n);
    log.seconds=round(fl.time);log.theft=!!fl.crystalLost;
    log.familyEvents=fl.stats.reactions399||{};
    log.fear=fl.stats.scared||0;log.kills=fl.stats.kills||0;
    log.escaped=fl.stats.escaped||0;log.drops=fl.stats.crystalDropped||0;
    log.greed=round(fl.greed||0);log.earned=round(fl.stats.essWave||0);
    log.fedInRaid=round(fl.fed||0);log.beforePayment=round(fl.essence);
    log.ranks=[...fl.items.values()].filter(it=>!it.temp&&!it.dropped).map(it=>[it.type,it.x,it.y,it.lvl,it.branch||'']);
    Math.random=rng(500*n+66);finishWave();dismiss();
    log.paid=round(fl.stats.heartTook||0);log.fed=round(fl.fed);log.income=round(run.lastIncome);log.cash=round(run.essence);log.score=round(fl.score);
    log.reason=run.won?'win':ydDefeated()?log.theft?'theft':'hunger':'held';
    result.history.push(log);
    if(log.reason!=='held'||n===10)break;
    Math.random=rng(500*n+73);proceedToBuild();dismiss();
  }
  return {...result,held:run.won?10:run.wave-1,won:!!run.won,reached:run.wave,reason:result.history.at(-1).reason};
}

const lines={
  mech:'boulder snare arrows spikes pendulum press harpoon junkheap mimic pushfloor',
  cells:'cage jailer alarmplate trapdoor stocks gate brand returngate falsedoor knobless',
  fire:'fire slaggolem oilslick powder wick bellows charcoal salamander tar grate',
  alch:'flood frostbreath homunculus jelly toad bolt miasma ampoule still stormjar',
  haunt:'shade ghost creak mirror banshee portrait weepdoll musicbox knocker mara',
  undead:'zombie skeleton coffin threshold bones mourner vulture censer lich bell',
  beast:'spider web bats tracker leeches hive armadillo briar rats badger',
  green:'warlord archer shaman goblin ogre drummer sapper bellkeeper bridgetroll sling',
  demons:'siren imp hound eyes scale demon maw scribe chalice inkwell'
};
async function check(){
  const common=process.argv.includes('--common');
  const newUnits=["bellows","salamander","charcoal","toad","homunculus","threshold","leeches","hive","armadillo","maw","scale","scribe","harpoon","press","stocks","brand","wick","grate","ampoule","still","knocker","banshee","censer","vulture","briar","badger","sling","drummer","inkwell","chalice","purse","forgery"];
  const pages={},anchor='  const yatd = { longDoc:';
  for(const [id,file] of [[398,process.argv[2]],[399,process.argv[3]]]){
    pages[id]=fs.readFileSync(file,'utf8').replace('  function frame(now) {','  function frame(now) {return;').replace("() => rollWave(n)","() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)").replace(anchor,()=> 'window.trialRC='+trial.toString()+';\n'+anchor);
  }
  // Counterfactuals only affect the copy served in this test process.
  const variant=process.argv.includes('--no-reactions')?'no-reactions':process.argv.includes('--no-awards')?'no-awards':'';
  const swap=(a,b)=>{assert(pages[399].includes(a)&&pages[399].indexOf(a)===pages[399].lastIndexOf(a),a);pages[399]=pages[399].replace(a,b)};
  if(variant==='no-reactions'){
    for(const sig of ['markFamily399(h,id)','counter399(m,h,dmg)'])swap('function '+sig+'{','function '+sig+'{return;')
  }else if(variant==='no-awards')swap('if(op.yield&&run.wave>=2&&','if(false&&op.yield&&run.wave>=2&&');
  if(variant){
    assert(process.env.REPORT,'Set REPORT to a separate file for the experiment');
    console.log('Isolated test',variant);
  }
  const srv=http.createServer((q,r)=>{if(!pages[q.url.slice(1)]){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});r.end(pages[q.url.slice(1)])});
  await new Promise(f=>srv.listen(0,'127.0.0.1',f));
  const base='http://127.0.0.1:'+srv.address().port+'/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']});
  const errors=[],results=[],started=Date.now(),jobs={398:[],399:[]};
  for(const seed of (process.env.SEEDS||'221593,223190,224787,226384').split(',').map(Number))
    for(const mixed of [false,true])for(const [family,line] of Object.entries(lines))
      for(const version of [398,399])jobs[version].push({version,seed,mixed,family,line,common,newUnits});
  if(process.env.COUNT)for(const id in jobs)jobs[id].splice(+process.env.COUNT);
  async function run(version){
    const page=await browser.newPage({locale:'pl-PL',serviceWorkers:'block',viewport:{width:800,height:450}});
    page.setDefaultTimeout(75000);
    await page.route('**/*',r=>r.request().url()===base+version&&r.request().isNavigationRequest()?r.continue():r.abort());
    page.on('pageerror',e=>{errors.push(e.message);console.error('page',e.stack.slice(0,320))});
    await page.addInitScript(()=>{localStorage.setItem('yatd-lang','pl');localStorage.setItem('yatd-cloud-choice-v1','off')});
    try{
      await page.goto(base+version,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#yd-start:enabled');
      while(jobs[version].length){
        const opts=jobs[version].shift();
        try{
          const r=await page.evaluate(opts=>trialRC(opts),opts);results.push(r);
          if(results.length%10===0||results.length<4||r.reached===10)console.log('done',results.length,Math.round((Date.now()-started)/1000)+'s',r.version,r.family,r.mode,r.held,r.reason);
        }catch(e){console.error(opts);throw e}
      }
    }finally{await page.close()}
  }
  try{
    await Promise.all([398,399].flatMap(id=>Array.from({length:Math.min(+process.env.WORKERS||3,jobs[id].length)},()=>run(id))));
    assert.deepEqual(errors,[]);
  }finally{await browser.close();srv.close()}
  if(common)for(const r of results)for(const wave of r.history)for(const [id] of wave.buys)assert(!newUnits.includes(id),'new unit '+id);
  writeReport(results);
}
function writeReport(results){
  results.sort((a,b)=>a.seed-b.seed||a.mode.localeCompare(b.mode)||a.family.localeCompare(b.family)||a.version-b.version);
  const summary=[];
  for(const version of [398,399])for(const mode of ['family','mixed']){
    const rows=results.filter(a=>a.version===version&&a.mode===mode);
    if(!rows.length)continue;
    const take=key=>rows.filter(r=>r.reason===key).length;
    const waves=rows.flatMap(r=>r.history);
    summary.push({version,mode,n:rows.length,held:rows.reduce((n,r)=>n+r.held,0)/rows.length,final:rows.filter(r=>r.reached===10).length,won:take('win'),theft:take('theft'),hunger:take('hunger'),cards:waves.flatMap(l=>l.cards).length,runes:waves.filter(l=>l.rune).length,rooms:waves.flatMap(l=>l.tech).filter(q=>String(q[0]).startsWith('k_')).length,climates:waves.flatMap(l=>l.tech).filter(q=>String(q[0]).startsWith('r_')).length});
  }
  const pairs=results.filter((r,i)=>i%2===0&&r.layout===results[i+1].layout&&JSON.stringify(r.history[0].party)===JSON.stringify(results[i+1].history[0].party)).length;
  assert.equal(pairs*2,results.length,'non-matching map or opening heroes');
  console.log({summary,pairs});fs.writeFileSync(process.env.REPORT||(process.argv.includes('--common')?'runs-rc-common.json':'runs-rc-final.json'),JSON.stringify({variant:process.argv.filter(arg=>arg.startsWith('--no-')),summary,pairs,results},null,2))
}
check().catch(e=>{console.error(e.stack?.slice(0,1800));process.exitCode=1});
