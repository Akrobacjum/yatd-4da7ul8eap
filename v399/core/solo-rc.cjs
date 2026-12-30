'use strict';
// With REPLAY=v399/core/solo-plans.json run
// node v399/core/solo-rc.cjs v399/out/game.html v399/out/balance2/replay.json
// Each recipe runs from a fresh profile. Its single seed drives separate
// map, shop, party and combat draws so versions consume comparable draws.
// These are selected examples of feasibility, never a win-rate estimate.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {trial,lines}=require('./runs-rc.cjs');
const http=require('node:http');
const {chromium}=require(process.env.PW_MODULE||'playwright');
const args=process.argv.slice(2);
const work=path.join(__dirname,'../out/balance2');
fs.mkdirSync(work,{recursive:true});
const read=s=>fs.readFileSync(s,'utf8').replaceAll('\r\n','\n');
function once(src,key,s){assert(src.includes(key)&&src.indexOf(key)===src.lastIndexOf(key),key);return src.replace(key,()=>s)}
const profiles=[
 {saver:.72,guard:.85,rankAt:3,hallAt:4,climateAt:9,cap:2,paid:0,focus:.68},
 {saver:.65,guard:.92,rankAt:2,hallAt:5,climateAt:9,cap:2,paid:1,focus:.75,upgrade:true,branch:'A'},
 {saver:.51,guard:.55,rankAt:3,hallAt:3,climateAt:5,cap:3,paid:1,focus:.4},
 {saver:.32,guard:.4,rankAt:2,hallAt:4,climateAt:5,cap:2,paid:1,focus:.64},
 {}
];
const openers={
 mech:'snare arrows spikes press pushfloor boulder pendulum harpoon junkheap mimic',
 cells:'cage jailer gate stocks alarmplate trapdoor brand returngate falsedoor knobless',
 fire:'fire slaggolem oilslick charcoal powder bellows wick salamander tar grate',
 alch:'flood bolt homunculus jelly frostbreath toad miasma ampoule still stormjar',
 haunt:'shade ghost creak mirror banshee portrait weepdoll musicbox knocker mara',
 undead:'zombie skeleton coffin mourner bones threshold vulture bell censer lich',
 beast:'spider web bats tracker leeches hive armadillo briar rats badger',
 green:'ogre archer shaman goblin drummer sling sapper bellkeeper bridgetroll warlord',
 demons:'siren eyes imp hound maw inkwell scale scribe chalice demon',
 treasure:'hoarder'
};
function order(f,i){
 const list=(openers[f]||lines[f]).split(' ');
 const rotate=i%5;list.unshift(...list.splice(rotate,1));
 return list.join(' ')
}
function config(){
 if(process.env.PLANS)return JSON.parse(read(process.env.PLANS));
 if(process.env.REPLAY)return JSON.parse(read(process.env.REPLAY)).map(({seed,family,line,bot,plan})=>({version:399,seed,family,line:Array.isArray(line)?line.join(' '):line,bot,plan}));
 const tasks=[];
 for(let i=0;i< +(process.env.CASES||8);i++)for(const [f,family] of (process.env.FAMILIES||Object.keys(lines).join(',')).split(',').entries()){
   const seed=process.env.SEEDS?+process.env.SEEDS.split(',')[i]:+(process.env.FIRST||221593)+1597*i;
   const bot={strict:true,onlyCards:true,...profiles[+(process.env.PLAN??i%profiles.length)],...(process.env.EXTRA?JSON.parse(process.env.EXTRA):{})};
   const line=process.env.LINE||order(family,+(process.env.ROT??(i+f)%5));
   const search=process.env.SEARCH?Array.from({length:+process.env.SEARCH},(_,j)=>({strict:true,onlyCards:true,...profiles[(i+j+f+1)%profiles.length],first:(f+j+1)%6,focus:[.16,.52,.85,.66][j%4],branch:j%2?'A':'B',...(process.env.EXTRA?JSON.parse(process.env.EXTRA):{}),...(j%3===2?{saver:.93,guard:.94}:{})})):null;
   tasks.push({version:399,seed,family,line,bot,search})
 }
 return tasks
}
async function main(){
 const source=read(args[0]||path.join(__dirname,'../out/game.html'));
 const anchor='  const yatd = { longDoc:';
 const html=once(once(once(source,'  function frame(now) {','  function frame(now) {return;'),"() => rollWave(n)","() => window.drawPartyRC?window.drawPartyRC(n,()=>rollWave(n)):rollWave(n)"),anchor,'window.trialRC='+trial.toString()+';\n'+anchor);
 const jobs=config(),out=args[1]||path.join(work,'solo.json');
 const srv=http.createServer((q,r)=>{if(q.url!=='/'){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});r.end(html)});
 await new Promise(f=>srv.listen(0,'127.0.0.1',f));
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']});
 const results=[],errors=[],started=Date.now(),wins=new Set(),num=jobs.length;
 async function run(){
   const page=await browser.newPage({locale:'pl-PL',serviceWorkers:'block',viewport:{width:800,height:450}});
   try{
     page.setDefaultTimeout(75000);
     await page.route('**/*',r=>r.request().url()===base&&r.request().isNavigationRequest()?r.continue():r.abort());
     page.on('pageerror',e=>{errors.push(e.message);console.error('page',e.stack.slice(0,320))});
     await page.addInitScript(()=>{localStorage.setItem('yatd-lang','pl');localStorage.setItem('yatd-cloud-choice-v1','off')});
     await page.goto(base,{waitUntil:'domcontentloaded'});
     await page.waitForSelector('#yd-start:enabled');
     while(jobs.length){
       const opts=jobs.shift();
       if(wins.has(opts.family)&&process.env.SKIP)continue;
       try{
         let r=await page.evaluate(opts=>trialRC(opts),opts);
         if(opts.search){
           const search=opts.search;
           let spent=0;
           while(!r.won&&spent<search.length*2){
             const last=r.reached;
             for(const bot of search){
               const plan={...r.plan,[last]:bot};
               const next=await page.evaluate(opts=>trialRC(opts),{...opts,plan});
               spent++;
               if(next.won||next.held>r.held){r=next;break}
             }
             if(last===r.reached)break;
           }
         }
         results.push(r);
         if(r.won)wins.add(r.family);
         if(process.env.FAST||results.length%10===0||r.reached>=8)console.log(results.length,num,Math.round((Date.now()-started)/1000)+'s',r.family,r.seed,r.held,r.reason);
         if(r.won||results.length%5===0||!jobs.length)fs.writeFileSync(out,JSON.stringify(results));
       }catch(e){console.error(opts);throw e}
     }
   }finally{await Promise.race([page.close(),new Promise(f=>setTimeout(f,3000))])}
 }
 try{await Promise.all(Array.from({length:Math.min(+process.env.WORKERS||5,num)},run));assert.deepEqual(errors,[])}
 finally{await Promise.race([browser.close(),new Promise(f=>setTimeout(f,3000))]);srv.close()}
 results.sort((a,b)=>a.seed-b.seed||a.family.localeCompare(b.family));
 fs.writeFileSync(out,JSON.stringify(results));
 for(const family of new Set(results.map(r=>r.family))){
   const a=results.filter(r=>r.family===family);
   console.log(family,a.length,Math.max(...a.map(t=>t.held)),a.filter(t=>t.won).length,a.filter(t=>t.reason==='hunger').length,a.filter(t=>t.reason==='theft').length)
 }
 if(process.env.REPLAY){
   assert.equal(results.length,num,'incomplete replay');
   for(const r of results){
     assert([r.bot,...Object.values(r.plan||{})].every(o=>o.strict&&o.onlyCards),'unrestricted bot');
     assert.equal(r.start,22,'starting essence');
     assert(r.history.every(h=>!h.foreignTargets.length&&(!h.rune||h.rune===r.family)&&
       h.buys.every(([t])=>r.line.includes(t))&&h.ranks.every(([t])=>r.line.includes(t)||t==='arrows'||t==='spikes')),'foreign content');
     assert(r.won&&r.held===10&&r.history.length===10,'replay failed '+r.family);
   }
 }
}
main().catch(e=>{console.error(e.stack?.slice(0,1800));process.exitCode=1});
