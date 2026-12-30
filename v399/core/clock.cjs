
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_MODULE||'playwright');

function test399(opts){
  const ok=(v,m)=>{if(!v)throw Error(opts.mode+' '+m)};
  const round=n=>Math.round((n||0)*1e5)/1e5;
  let seed=opts.seed||39982;
  const draw=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  Math.random=draw;cosmeticState39=8188;realNow=600;speechClock=0;
  const dismiss=()=>{for(let i=0;i<32&&modalKind;i++) closeModal();ok(!modalKind,'modal '+modalKind);paused=false;};
  dismiss();userStarted=true;
  const demo=!!window.YD.demo;
  const keys=[ydSaveKey(false),ydRaidKey(false),ydOfficeKey(demo)];
  const dump=()=>keys.map(k=>localStorage.getItem(k));
  function load(data){
    ydProfiles.clear();keys.forEach((k,i)=>data[i]?localStorage.setItem(k,data[i]):localStorage.removeItem(k));
    ok(resumeRun(false),'resuming');dismiss();
  }
  const state=()=>({
    phase:fl.phase,step:round(fl.time),hp:fl.heroes.map(h=>[h.type,h.state,round(h.hp),round(h.fear),round(h.tx),round(h.ty),!!h.crystal,!!h.fled,!!h.dead]),
    seed:fl.battleSeed399,fed:round(fl.fed),cash:round(fl.essence),greed:round(fl.greed),ended:fl.ending,heart:run.crystals,
    posts:Array.from(fl.items.values(),it=>[it.type,round(it.hp),it.simFires||0,it.w?.f||0]),
  });
  const boot=(max=false,n=1)=>{
    if(max){
      const o=ydReadProfile(demo);
      o.owned=YD_BASIC.concat(YD_STOCK.map(v=>v.id));o.halls=ydHallPlans.map(h=>h.theme);
      o.workshop.levels=Object.fromEntries(o.owned.map(id=>[id,3]));ydSaveProfile(o,demo);
    }
    newRun(false,ONB_FULL);dismiss();run.tut=-1;
    if(typeof advance399!=='undefined')run.id='probe399'+opts.mode+n;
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
  const difficulty=()=>({campaign:YD_CAMPAIGN,start:fl.essence,globalHunger: Array.from({length:10},(_,i)=>hungerNeed(i+1)),surplus:[surplusStart(1),surplusStart(10),SURPLUS_SHARE]});
  const runFrames=(hz,limit=400)=>{
    const checkpoints=[];let calls=0;
    for(let tick=0;fl.ending===null&&!ydDefeated()&&tick<hz*limit;tick++){
      const dt=1/hz;realNow+=dt;speechClock+=dt;
      // Deliberately consume a frame-dependent amount of cosmetic randomness.
      if(opts.noise!==false) Math.random();
      if(typeof advance399!=='undefined')calls+=advance399(dt);
      else {step(dt);calls++}
      if(modalKind)dismiss();
      if((tick+1)%hz===0)checkpoints.push(state());
    }
    return {calls,checkpoints,last:state()};
  };
  if(opts.mode==='resume'){
    load(opts.snapshot);
    const first=state();
    const a=loadSave(false);
    const v=[a.v,a.gv,JSON.parse(localStorage.getItem(ydRaidKey(false))||'null')?.gv];
    const oldRules=FAMILY_OF.jailer==='mech'&&FAMILY_OF.eyes==='haunt'&&famLv('jailer')===2&&!FAMILIES.cells.items.length;
    if(fl.phase==='raid'){runFrames(60,1);ok(ydSaveRaid(),'second raid save');}
    else if(fl.phase==='build')ok(saveRun('build'),'second build save');
    const p=dump(),second=state();
    const a2=loadSave(false);
    const w=[a2.v,a2.gv,JSON.parse(localStorage.getItem(ydRaidKey(false))||'null')?.gv];
    load(p);const third=state();const persisted=JSON.stringify(second)===JSON.stringify(third);
    const legacyStill=FAMILY_OF.eyes==='haunt'&&famLv('jailer')===2;
    boot();
    return {v,w,first,second,third,persisted,oldRules,legacyStill,next:run.familyRules399&&FAMILY_OF.eyes==='demons'&&FAMILY_OF.jailer==='cells',difficulty:difficulty()};
  }
  if(opts.mode==='replay'){
    load(opts.snapshot);ok(fl.phase==='raid','checkpoint fallback to '+fl.phase);
    const begin=state();
    return {begin,...runFrames(opts.hz)};
  }
  if(opts.mode==='seed'){
    const legacy=typeof advance399==='undefined';
    boot();
    const info=difficulty();
    run.famLv={mech:2,haunt:1};
    for(const t of ['goblin','arrows','spikes'])place(t);
    ok(saveRun('build'),'build save');const build=dump();
    startWave();dismiss();
    runFrames(60,4);ok(fl.ending===null,'seed wave prematurely over');
    ok(ydSaveRaid(),'raid save');
    return {legacy,info,build,snapshot:dump(),before:state()};
  }
  if(opts.mode==='mix'){
    boot(true,opts.wave||6);fl.essence=800;
    for(const t of ['stocks','briar','toad','bellows','threshold','drummer','archer','harpoon','homunculus','scale','maw','purse','forgery','banshee','still','salamander'])
      place(t,1+Math.floor(draw()*2));
    fl.essence=38;
    startWave();dismiss();runFrames(60,5);ok(ydSaveRaid(),'mixed save');
    return {snapshot:dump(),before:state()};
  }
  const strong=opts.mode==='stress';
  boot(strong);const info=difficulty(),history=[];
  for(let i=1;i<=10;i++){
    ok(fl.phase==='build'&&run.wave===i,'phase '+fl.phase+' wave '+run.wave);
    const opening=fl.essence;
    if(strong){
      // Stress fixture only. Give a maxed workshop, every family rune,
      // generous reserve and upgraded rooms, without touching AI, combat,
      // hero stats, victory/failure rules or between-wave progression.
      fl.essence=8000;
      if(i===1){
        run.famLv=Object.fromEntries(Object.keys(FAMILIES).map(f=>[f,5]));
        for(let j=0;j<20;j++){
          const choice=toolMarkers('expand').find(t=>t.room);
          if(!choice||!applyTool(choice))break;
          dismiss()
        }
      }
    }
    const roster=strong?['siren','eyes','mara','portrait','archer','frostbreath','knocker','ghost','eyes','siren','archer','banshee','portrait','threshold','mara','harpoon','sling','stocks','ogre','mirror','press','briar','eyes','spikes','salamander','siren','eyes']:['goblin','spikes','arrows','goblin','spikes','arrows'];
    for(const t of roster)if(fl.essence>=ITEMS[t].cost+(strong?0:Math.min(opening/2,hungerNeed(i)*.45)))place(t,strong?1:0);
    if(strong)fl.essence=500;
    startWave();dismiss();
    const fight=runFrames(opts.hz||60);
    ok(fl.ending!==null||ydDefeated(),'timeout '+i);
    finishWave();dismiss();
    history.push({n:i,calls:fight.calls,seconds:fight.last.step,need:fl.needNow,opening,units:fl.items.size,score:fl.score,wallet:run.essence,held:!ydDefeated(),won:run.won,loss:ydDefeated()?(run.starved?'starved':'heart'):null});
    if(i===10||ydDefeated())break;
    proceedToBuild();dismiss();
  }
  return {info,history};
}
async function check(){
  const pages={};
  for(const [id,file] of [['old',process.argv[2]||path.join(__dirname,'../../ios/play.html')],['current',process.argv[3]||path.join(__dirname,'merged.html')]]){
    const anchor='  const yatd = { longDoc:';
    pages[id]=fs.readFileSync(file,'utf8').replace('  function frame(now) {','  function frame(now) {return;').replace(anchor,()=>`window.test399=${test399.toString()};\n${anchor}`);
  }
  const srv=http.createServer((q,r)=>{if(!pages[q.url.slice(1)]){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});r.end(pages[q.url.slice(1)])});
  await new Promise(f=>srv.listen(0,'127.0.0.1',f));
  const base='http://127.0.0.1:'+srv.address().port+'/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']});
  const errors=[];
  async function run(id,opts){
    const page=await browser.newPage({locale:'pl-PL',serviceWorkers:'block',viewport:{width:800,height:450}});
    page.setDefaultTimeout(25000);
    await page.route('**/*',r=>r.request().url()===base+id&&r.request().isNavigationRequest()?r.continue():r.abort());
    page.on('pageerror',e=>{errors.push(e.message);console.error('page',e.stack.slice(0,320))});
    page.on('console',m=>{if(/raid checkpoint unavailable|returning to pre-wave/i.test(m.text()))console.log(m.text().slice(0,280))});
    await page.addInitScript(()=>{localStorage.setItem('yatd-lang','pl');localStorage.setItem('yatd-cloud-choice-v1','off')});
    try{
      await page.goto(base+id,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#yd-start:enabled');
      return await page.evaluate(opts=>test399(opts),opts);
    }finally{await Promise.race([page.close(),new Promise(f=>setTimeout(f,3000))])}
  }
  const results={};
  try{
    if(!process.env.ONLY||process.env.ONLY==='save'){
      const old=await run('old',{mode:'seed'});
      console.log('398 difficulty',JSON.stringify(old.info));
      for(const what of ['snapshot','build']){
        const r=await run('current',{mode:'resume',snapshot:old[what]});
        const migrated=what==='build'?r.first.phase==='build':JSON.stringify(old.before)===JSON.stringify(r.first);
        results[what]={migrated,v:r.v,w:r.w,persisted:r.persisted,oldRules:r.oldRules,legacyStill:r.legacyStill,next:r.next};
        if(!migrated||!r.persisted)console.log(what,'diverged',JSON.stringify([old.before,r.first,r.second,r.third]).slice(0,1900));
        console.log(what,results[what])
      }
    }
    if(!process.env.ONLY||process.env.ONLY==='clock'){
      for(const mode of ['seed','mix','boss']){
        const q=await run('current',mode==='boss'?{mode:'mix',wave:10}:{mode});
        if(q.info)console.log('399 difficulty',JSON.stringify(q.info));
        console.log(mode,'units',q.before.posts.length,'seed',q.before.seed);
        let reference;
        results[mode]=[];
        for(const hz of [60,30,120]){
          const a=await run('current',{mode:'replay',snapshot:q.snapshot,hz});
          if(!reference)reference=a;
          const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
          const rec={hz,restored:same(a.begin,q.before),calls:a.calls,seconds:a.last.step,matched:same(reference,a)};
          if(!rec.matched){
            const idx=a.checkpoints.findIndex((t,i)=>!same(t,reference.checkpoints[i]));
            rec.divergence=idx+1;console.log('mismatch',JSON.stringify([reference.checkpoints[idx]||reference.last,a.checkpoints[idx]||a.last]).slice(0,1200))
          }
          results[mode].push(rec);console.log(mode,rec);
        }
      }
    }
    if(!process.env.ONLY||['runs','stress'].includes(process.env.ONLY)){
      for(const [id,mode] of [['old','normal'],['current','normal'],['current','stress']]){
        if(process.env.ONLY==='stress'&&mode!=='stress')continue;
        const r=await run(id,{mode,hz:60,noise:false});
        results[id+'-'+mode]=r;
        console.log(id,mode,JSON.stringify(r.history.map(k=>[k.n,k.held,k.loss,k.seconds,k.need,k.wallet,k.units])));
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await Promise.race([browser.close(),new Promise(f=>setTimeout(f,4000))]);srv.closeAllConnections();srv.close()}
  if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify(results,null,2));
  for(const [key,r] of Object.entries(results)){
    if(key==='snapshot'||key==='build')assert(r.migrated&&r.persisted&&r.oldRules&&r.legacyStill&&r.next,key+' compatibility');
    if(['mix','seed','boss'].includes(key))assert(r.every(a=>a.matched&&a.restored),key+' determinism');
  }
}
check().then(()=>process.stdout.write('',()=>process.exit(0)),e=>process.stderr.write(String(e.stack||e).slice(0,1800)+'\n',()=>process.exit(1)));
