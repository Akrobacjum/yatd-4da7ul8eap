"""Check the numbers players see during a raid, including a partially fed Heart."""
from stories38 import ROOT, HOOK, SETUP
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, os

LEDGER=r"""(()=>{
  const checks=[],ok=(v,label)=>{if(!v)throw Error(label);checks.push(label)};
  const equal=(a,b)=>Math.abs(a-b)<1e-7;
  testStart38();run.wave=4;run.next=null;startBuild(true);clear38();
  saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
  fl.gateOpen=true;setPaused(true);fl.time=18;
  const [a,b]=fl.heroes,room=fl.rooms.find(u=>u.kind==='room'&&!u.secret),[x,y]=room.tiles[0];
  for(const h of [a,b])Object.assign(h,{x,y,tx:x,ty:y,room:room.id,nx:null,ny:null,hp:h.max,shield:0,inv:[],state:'walk',fear:0,homeRun:false,goHome:false,crystal:false,fleeing:false,hurtAt:-10,path:[]});

  fl.essence=0;fl.needFor=4;fl.needNow=6;
  addPts(4,'dmgPts',a);ok(!fl.essence&&fl.fed>0&&equal(waveScoreNow(),fl.fed),'hunger before purse');
  fl.combo=4;fl.lastTrapC=fl.cclock;addPts(14,'dmgPts',a);
  const gross=chainValue(fl.chain),wallet=fl.essence,paid=fl.score;
  ok(wallet>0&&equal(waveScoreNow(),gross)&&equal(paid,6),'live score counts feeding once');
  updateHud();openModal({type:'esencja',unpause:false});
  const rows=[...document.querySelectorAll('#card .stats tr')],total=rows.at(-1),ratio=rows.at(-2);
  ok(document.querySelector('#h-best').textContent.endsWith('+'+fmtE(gross)),'HUD');
  ok(total.lastChild.textContent===fmtE(gross)&&ratio.lastChild.textContent==='×'+fmt2(gross/fl.base),'details');
  const bonus=rows.find(row=>row.firstChild.textContent.startsWith('Combo'));
  ok(bonus?.lastChild.textContent.startsWith(fmtE(gross-fl.chain.prov)),'live combo bonus');
  closeModal();
  ok(fl.score===paid&&fl.essence===wallet,'view is read-only');
  payChain();ok(equal(waveScoreNow(),gross)&&equal(fl.essence,wallet),'same on settlement');

  a.tormentTime=45;
  const g=fl.base;
  addTormentPts(a,10,'dmgPts');
  const amount=fl.base-g,timed=fl.stats.tormentG;
  const base=fl.base;addPts(10,'dmgPts',a);
  ok(timed>0&&equal(amount-(fl.base-base),timed),'time bonus matches credited difference');
  mods.dcWeight=.1;mods.dcReceipt=2;a.gold=1;a.dcReceipt=true;
  const fearStart=fl.base;
  addTormentPts(a,10,'fearPts');
  const fearTime=fl.stats.tormentG-timed,withFear=fl.base-fearStart;
  ok(a.dcReceipt===false,'receipt used once');
  a.dcReceipt=true;const compare=fl.base;addPts(10,'fearPts',a);
  ok(equal(withFear-(fl.base-compare),fearTime),'flat bonuses excluded, multiplicative bonuses included');
  const before=fl.stats.tormentG;
  fl.pauseReason38='rest';a.state='rest';addTormentPts(a,10,'dmgPts');
  ok(fl.stats.tormentG===before,'no bonus during pause');a.state='walk';fl.pauseReason38='';
  const append=addPts,show=floatHero,floats=[];let wound;
  addPts=(g,s,h,t)=>{const prev=fl.base,n=append(g,s,h,t);if(s==null)wound=fl.base-prev;return n};
  floatHero=(h,text,...args)=>{floats.push(text);show(h,text,...args)};
  try{damage(a,22,{type:'spikes'})}finally{addPts=append;floatHero=show}
  ok(wound>0&&floats.some(text=>text.startsWith('+'+fmtG(wound))),'trap number');
  const supplies=ydSheetGear38({...a,manaMax:80,tonics:1,rations:1},a).querySelector('.hs-supply').textContent;
  ok(supplies.includes(L('Tonik many','Mana tonic')+' × 1')&&supplies.includes(L('Racja żywnościowa','Rations')+' × 1'),'caster also carries food');
  const n=fl.stats.killsTrap;b.hp=3;damage(b,10,{kind:'clash',fatal:true});
  ok(b.dead&&fl.stats.killsTrap===n&&fl.stats.killsClash===1,'clash is not a trap kill');
  const row=ydRaidRecord().by.find(row=>row[1]==='clash');
  ok(row&&ydRaidSource(row[1])===L('Walka bohaterów','Party infighting'),'map room label');
  return checks
})()"""

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'ledger.html'
    path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for lang in ['pl-PL','en-US']:
        p=browser.new_page(locale=lang,viewport=dict(width=320,height=568))
        p.route('https://**',lambda route:route.abort())
        p.goto(path.as_uri())
        print(lang,p.evaluate('code=>probe38(code)',LEDGER))
        p.close()
    browser.close()
