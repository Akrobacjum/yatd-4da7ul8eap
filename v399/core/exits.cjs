
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_MODULE||'playwright');

function test399(opts){
  const ok=(v,m)=>{if(!v)throw Error(opts.mode+' '+m)};
  const round=n=>Math.round((n||0)*1e5)/1e5;
  // Allocate the throwaway browser identity before seeding gameplay draws.
  playerIdNow();
  let seed=opts.seed||39982;
  const draw=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  Math.random=draw;cosmeticState39=8188;realNow=600;speechClock=0;
  const dismiss=()=>{for(let i=0;i<32&&modalKind;i++) closeModal();ok(!modalKind,'modal '+modalKind);paused=false;};
  dismiss();userStarted=true;
  const demo=!!window.YD.demo;
  const boot=(max=false,n=1)=>{
    if(max){
      const o=ydReadProfile(demo);
      o.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));o.halls=ydHallPlans.map(h=>h.theme);
      o.workshop.levels=Object.fromEntries(o.owned.map(id=>[id,3]));ydSaveProfile(o,demo);
    }
    newRun(false,ONB_FULL);dismiss();run.tut=-1;
    if(n!==1){run.wave=n;startBuild(true);dismiss()}
  };
  function place(t,up=0){
    const P=shortestPath(),grid=[];
    for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(t,x,y)){
      const a=areaOf({type:t,x,y,lvl:1});
      let score=0;
      P.forEach(([u,v],i)=>{
        if(u===x&&v===y||a.some(([X,Y])=>u===X&&v===Y))score+=500-i;
        if(MONSTERS[t]&&Math.max(Math.abs(x-u),Math.abs(y-v))<=1)score+=80;
      });
      grid.push({x,y,score})
    }
    if(!grid.length)return false;
    const {x,y}=grid.sort((a,b)=>b.score-a.score)[0];
    tryPlace(t,x,y);dismiss();
    const item=fl.items.get(key(x,y));
    if(item?.type!==t)return false;
    if(up&&ACTIVE[t]){upgradeItem(item);upgradeItem(item,up===2?'B':'A');dismiss()}
    return true;
  }


  // Controlled states for the V8 audit. These exercise live game functions
  // with synthetic inputs, independently of the 500 seeded combat cases.
  if(opts.mode==='specs'){
    window.observe399=null;
    const passed=[];
    function fresh(id){
      boot(false,4);run.id='spec399'+id;
      fl.items.clear();run.items.clear();fl.byType={};
      startWave();dismiss();
      for(let j=0;j<90&&alive().length<2;j++){realNow+=1/15;speechClock+=1/15;advance399(1/15);dismiss()}
      ok(alive().length>=2,'spawn '+id);
      fl.fearless=false;
      const h=alive()[0];
      Object.assign(h,{fear:0,courage:100,hp:100,max:100,trait:'hothead',hotW:run.wave,nemesis:false,panicUntil:-1});
      return h
    }
    const ring=h=>ydRingState(h,false).bands[1][1];
    const trial=(id,fn)=>{const h=fresh(passed.length);fn(h);passed.push(id)};
    for(const n of [100,109,110,111])trial('hothead '+n,h=>{
      h.fear=n;
      ok(fearCap399(h)===110&&((ring(h)===YD_RING_STEPS)===(n>=110)),'hothead ring '+n+' '+ring(h));
      startFlee(h);
      ok(!!h.fleeing===(n>=110),'hothead logic '+n);
      if(h.fleeing){
        const prev=fl.stats.flees;
        startFlee(h);
        ok(fl.stats.flees===prev&&h.fearTrigger399.threshold===110,'repeated scare');
      }
    });
    trial('coward',h=>{
      h.trait='coward';h.fear=99;
      startFlee(h);
      ok(!h.fleeing&&ring(h)<YD_RING_STEPS,'coward low');
      h.fear=100;startFlee(h);
      ok(h.fleeing&&ring(h)===YD_RING_STEPS,'coward trigger')
    });
    trial('fearless hothead',h=>{
      fl.fearless=true;h.fear=142;startFlee(h);
      ok(fearCap399(h)===143&&!h.fleeing&&ring(h)<YD_RING_STEPS,'fearless low');
      h.fear=143;startFlee(h);ok(h.fleeing&&ring(h)===YD_RING_STEPS,'fearless trigger')
    });
    trial('Nemesis',h=>{
      h.nemesis=true;h.fear=120;h.hp=16;startFlee(h);
      ok(!h.fleeing&&nemHold(h),'held Nemesis');h.hp=15;startFlee(h);
      ok(h.fleeing&&!nemHold(h),'released Nemesis')
    });
    trial('trait change',h=>{
      h.fear=105;ok(ring(h)<YD_RING_STEPS,'change before');h.trait='careful';
      ok(ring(h)===YD_RING_STEPS&&fearCap399(h)===100,'change after');startFlee(h);ok(h.fleeing,'change triggered')
    });
    trial('carrier and escort',h=>{
      const o=alive().find(v=>v!==h);
      takeCrystal([h]);
      o.intent='escort';o.escort=true;o.plan='escape';
      ok(why399(h)==='heart'&&why399(o)==='escort','carrier context');
      h.fear=108;dropCrystal(h);
      ok(!h.fleeing&&!h.crystal&&!o.escort&&o.plan!=='escape'&&o.intent!=='escort'&&fl.party.carrierId===-1,'stale escort')
    });
    trial('healed Paladin, bonus time',h=>{
      h.type='paladin';h.hp=20;h.fear=110;startFlee(h);
      const pot={type:'potion',r:1};h.inv.push(pot);h.sip={pot,left:.1};
      h.state='walk';h.noItemUntil=h.stunUntil=h.calmUntil=-1;
      potionTick(h,1);
      ok(h.hp>20&&useAmulet(h,{type:'amulet',r:1}),'heal paladin');
      const oldLimit=ydPatienceLimit38();mods.patience=(mods.patience||0)+13;
      fl.stats.lootTime38=(fl.stats.lootTime38||0)+6;
      ok(ydPatienceLimit38()===oldLimit+19,'bonus patience');
      heroExit(h);heroExit(h);
      ok(h.exit399.cause==='fear'&&h.exit399.trigger.value===110&&h.exit399.fear<110&&fl.stats.scared===1&&fl.stats.escaped===1,'paladin trigger')
    });
    trial('council',h=>{
      const crew=alive().slice(0,2),P=fl.party;
      const vote=councilVote,group=talkGroup;
      // Supply two controlled ballots. Let the original tally, discussion,
      // and decision paths choose the result, including one-member groups.
      function ballot(both,solo){
        fl.heroes=solo?[h]:crew;
        P.leaderId=h.id;P.plan='explore';P.council={stage:'wait',t0:fl.time};P.councilMore=false;
        for(const actor of crew){actor.talkUntil=-1;actor.rank=0;actor.fear=0;actor.panicUntil=-1}
        talkGroup=()=>fl.heroes.slice();
        councilVote=actor=>actor===h||both?'home':'more';
        councilThink(h);
        return P.council?.res
      }
      try{
        const one=ballot(false,false),two=ballot(true,false),single=ballot(false,true);
        ok(one==='more'&&two==='home'&&single==='home','ballots '+[one,two,single].join('/'))
      }finally{talkGroup=group;councilVote=vote;fl.heroes=crew}
    });
    return passed
  }
  const i=opts.i,group=Math.floor(i/100),wave=i%10+1;
  // New campaigns suppress the previous boss on this device. Isolate that
  // local history per case so parallel scheduling cannot choose a boss.
  const prior={};
  if(group>0)for(const type of ['champion','final']){
    const kinds=Object.keys(YD_BOSSES).filter(k=>YD_BOSSES[k].of===type);
    prior[type]=kinds[(Math.floor(i/10)+group)%kinds.length];
  }
  localStorage.setItem(YD_BOSS_KEY,JSON.stringify(prior));
  boot(true,wave);run.id='probe399'+i;run.unlocked=new Set(Object.keys(ITEMS));fl.essence=800;
  const [family,book]=Object.entries(FAMILIES)[Math.floor(i/10)%10];
  run.famLv[family]=1+group%5;
  const roster=[...book.items].sort();
  const count=[1+Math.ceil(wave*.4),2+Math.floor(wave*.8),Math.min(10,4+wave),6,10][group%5];
  const extra=group===3?['goblin','arrows','spikes','loot','purse','forgery','banshee','chalice','mirror','inkwell']:group===4?['loot','purse','forgery']:[];
  for(let n=0;n<count;n++)place(roster[(wave+n+group*3)%roster.length],group===0||wave===1?0:1+((wave+n+group)%2));
  for (const t of extra)place(t,1+Math.floor(draw()*2));
  if(group>=2){
    let idx=0;
    for(const r of fl.rooms)if(r.kind==='room'){
      r.rt=['ash','vertigo','ice','swamp','draft','heat','dark','grotto','hush','oblivion'][(i+idx)%10];
      r.rk=['court','burrow','vivarium','kiln'][(i+idx++)%4]
    }
  }
  fl.essence=24;
  const starts=[],blocked=[],issues=[];
  window.observe399=(h,kind,reason)=>{
    const row={id:h.id,t:fl.time,phase:fl.party.plan,plan:planOf(h),intent:h.intent,trait:h.trait,fear:h.fear,threshold:fearCap399(h),nem:!!nemHold(h),reason};
    if(kind==='start'){
      starts.push(row);
      if((reason==='fear'&&row.fear<row.threshold)||row.nem||h.fled||h.dead||h.fleeing)issues.push(['false-fear',row])
    }else if(blocked.length<3)blocked.push(row)
  };
  startWave();dismiss();
  let ticks=0;
  for(let j=0;fl.ending===null&&!ydDefeated()&&j<480*15;j++){
    realNow+=1/15;speechClock+=1/15;ticks+=advance399(1/15);
    if(modalKind||paused)dismiss();
  }
  const exits=fl.stats.exits399||[];
  const frightened=exits.filter(x=>x.cause==='fear');
  const heroes=fl.heroes.map(h=>[h.id,h.type,h.trait,h.boss,!!h.nemesis,!!h.fled&&!h.captive38,!!h.dead,!!h.captive38]);
  if(fl.ending===null&&!ydDefeated()||fl.stats.forcedOut)issues.push(['stuck',fl.time,fl.patT,fl.stats.forcedOut,fl.heroes.filter(h=>!h.dead&&!h.fled).map(h=>[h.id,h.x,h.y,h.intent,h.state,planOf(h)])]);
  if(exits.length!==new Set(exits.map(x=>x.id)).size||exits.length!==fl.stats.escaped||frightened.length!==fl.stats.scared||exits.length!==heroes.filter(a=>a[5]).length)issues.push(['counts',exits.length,fl.stats.escaped,frightened.length,fl.stats.scared,heroes.filter(a=>a[5]).length]);
  for(const x of exits){
    if(!x.cause||!x.threshold||typeof x.fear!=='number'||x.cause==='fear'&&(!x.trigger||x.trigger.value<x.trigger.threshold||!starts.some(a=>a.id===x.id&&a.t===x.trigger.at&&a.fear===x.trigger.value)))issues.push(['reason',x]);
  }
  return {i,wave,family,boss:run.bosses?.[wave],seed:opts.seed,units:Array.from(fl.items.values(),it=>it.type),seconds:fl.time,ticks,heroes,starts,exits,issues,blocked,scared:fl.stats.scared,stolen:!!fl.crystalLost};
}
async function check(){
  const file=process.argv[2]||path.join(__dirname,'merged.html'),anchor='  const yatd = { longDoc:';
  const src=fs.readFileSync(file,'utf8');
  function tag(s,a,b){
    assert(s.indexOf(a)>0&&s.indexOf(a)===s.lastIndexOf(a),'Missing anchor '+a);
    return s.replace(a,()=>b)
  }
  let html=tag(src,'  function frame(now) {','  function frame(now) {return;');
  html=tag(html,'h.scare399=why;',"window.observe399?.(h,'start',why);h.scare399=why;");
  html=tag(html,'if(!reason399){h.intent=null;',"if(!reason399){window.observe399?.(h,'block',reason399);h.intent=null;");
  html=tag(html,anchor,'window.test399='+test399.toString()+';\n'+anchor);

  const srv=http.createServer((q,r)=>{if(q.url!=='/current'){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});r.end(html)});
  await new Promise(f=>srv.listen(0,'127.0.0.1',f));
  const base='http://127.0.0.1:'+srv.address().port+'/current';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']});
  const errors=[],results=[],total=+process.env.COUNT||500;
  const offset=+process.env.START||0,max=+process.env.WORKERS||5;
  const jobs=process.env.CASES?process.env.CASES.split(',').map(Number):Array.from({length:total},(_,i)=>offset+i);
  const started=Date.now();
  let specs;
  async function run(_,index){
    const page=await browser.newPage({locale:'pl-PL',serviceWorkers:'block',viewport:{width:800,height:450}});
    page.setDefaultTimeout(75000);
    await page.route('**/*',r=>r.request().url()===base&&r.request().isNavigationRequest()?r.continue():r.abort());
    page.on('pageerror',e=>{errors.push(e.message);console.error('page',e.stack.slice(0,320))});
    await page.addInitScript(()=>{localStorage.setItem('yatd-lang','pl');localStorage.setItem('yatd-cloud-choice-v1','off')});
    try{
      await page.goto(base,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#yd-start:enabled');
      if(!index)specs=await page.evaluate(()=>test399({mode:'specs',seed:991399}));
      while(jobs.length){
        const i=jobs.shift();
        try{
          const r=await page.evaluate(opts=>test399(opts),{mode:'case '+i,i,seed:399071+971*i});
          results.push(r);
          if(r.issues.length)console.log('problem',r.i,r.family,JSON.stringify(r.issues).slice(0,400));
          if(results.length%25===0||results.length===1)console.log('done',results.length,Math.round((Date.now()-started)/1000)+'s',results.filter(x=>x.issues.length).length,'issues');
        }catch(e){console.error('case',i);throw e}
      }
    }finally{await page.close()}
  }
  try{
    await Promise.all(Array.from({length:Math.min(max,jobs.length)},run));
    assert.deepEqual(errors,[]);
  }finally{await browser.close();srv.close()}
  results.sort((a,b)=>a.i-b.i);
  const exits=results.flatMap(r=>r.exits),summary={specs,waves:results.length,heroes:results.flatMap(r=>r.heroes).length,exits:exits.length,captives:results.flatMap(r=>r.heroes).filter(h=>h[7]).length,causes:{},fearStarts:results.flatMap(r=>r.starts).length,underAtExit:exits.filter(x=>x.cause==='fear'&&x.fear<x.threshold).length,issues:results.filter(r=>r.issues.length).map(r=>r.i),blocked:results.filter(r=>r.blocked.length).map(r=>r.i),maxSeconds:Math.max(...results.map(r=>r.seconds))};
  for(const {cause} of exits)summary.causes[cause]=(summary.causes[cause]||0)+1;
  console.log(summary);
  if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify({summary,results},null,2));
  assert.deepEqual(summary.issues,[]);
}
check().catch(e=>{console.error(e.stack?.slice(0,1800));process.exitCode=1});
