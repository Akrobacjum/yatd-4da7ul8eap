"""Offline-only checks for consent, bounded reports and redaction.

Install a dummy local sharing flag into the offline build. The fixture blocks
all HTTP(S) and never opens a public deployment or a native service.
"""
from pathlib import Path
import tempfile
import os
import json
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
PROBE = r"""
let qaEpoch='';
function sharingSession(){return qaEpoch}
window.testTelemetry=()=>{
  const ok=(v,msg)=>{if(!v)throw Error(msg)};
  const sentinel='PRIVATE_NOT_A_GAME_CODE';
  const inspect=o=>{
    const encoded=JSON.stringify(o);
    ok(!encoded.includes(sentinel),'untrusted value leaked');
    const deny=['device','nickname','player','playerId','reportConsent','account','name','nm','owner','ownerNm','token','runId','sessions','receipts','settings','screen','text','body','ua','deviceId'];
    JSON.parse(encoded,(k,v)=>{ok(!deny.includes(k),'blocked field: '+k);return v});
    return encoded.length;
  };
  ok(!ydObserve('office') && !ydMetaSnapshot() && !ydGameSnapshot(run),'off by default in fixture');
  qaEpoch=sentinel+'1';
  const p=ydReadProfile();
  p.coins=20; p.owned.push(sentinel); p.claimed.push(sentinel);
  p.receipts.push({id:sentinel,wave:1,total:42});
  const old=JSON.stringify(p);
  ok(!ydObserve('typedText',{text:sentinel}),'unknown event');
  ok(ydObserve('room',{room:'den',page:0,text:sentinel}),'room');
  ok(ydObserve('exhibit',{item:'goblin',owned:true,id:sentinel,name:sentinel}),'exhibit');
  ok(ydObserve('food',{action:'eat',item:'goblin',balance:Infinity}),'food');
  const before=ydMetaSnapshot();
  const length=inspect(before);
  ok(old===JSON.stringify(p),'inspecting changed the game');
  ok(before.events.length===3&&before.events[2].action==='eat','menu actions');
  ok(before.meta.bestiary.unlocked.includes('goblin'),'bestiary');
  ok(before.meta.office.den.some(r=>r.displayed.includes('goblin')),'display case');
  ok(before.meta.quests.weekly.slots.length===3&&before.meta.quests.daily.slots.length===3,'boards');
  ok(before.meta.research.flatMap(c=>c.nodes).length===YD_STOCK.length,'tree');
  ok(ydBuy('web').ok,'buy web');
  const after=ydMetaSnapshot();
  ok(after.meta.crowns===7&&after.meta.owned.includes('web')&&before.meta.crowns===20,'wallet');
  ok(!after.events.some(x=>x.kind==='food'),'events not repeated');
  p.coins=250;p.collection.cards.push('heavy');p.collection.runes.fire=1;ydSaveProfile(p,false);
  ok(ydBuyBinding('heavy').ok&&ydBuyBinding('rune:fire').ok&&ydBuyBinding(null,'deck',0).ok,'bindings');
  ok(ydBuyWorkshop('forge',0).ok&&ydBuyWorkshop('polish',0).ok,'workshop');
  const record=ydMetaSnapshot();inspect(record);
  const w=record.meta.workshop;
  ok(record.events.some(e=>e.kind==='binding'&&e.action==='albums'&&e.album==='deck'&&e.price===60),'named album');
  ok(w.forge===1&&w.polish===1&&w.albums.deck===1&&w.albums.runes===0&&w.albums.gifts===0&&w.albums.instant===0&&w.frames.includes('rune:fire'),'workshop details');
  ok(record.events.some(e=>e.kind==='binding'&&e.family==='fire')&&record.events.some(e=>e.kind==='workshop'&&e.action==='forge'),'purchase details');
  ydPlay(false);
  while (modalKind) closeModal();
  startWave();setTrayOpen(false);
  while (modalKind) closeModal();
  for(let i=0;i<110&&fl.phase==='raid';i++)step(.05);
  const h=fl.heroes[0];ok(h,'hero spawned');
  h.nm=sentinel; h.trait=sentinel; h.id=sentinel;
  h.inv=[{type:'weapon',r:2,ownerNm:sentinel,cdUntil:7.25,charges:3},{type:sentinel}];
  const m={x:2,y:1,type:'goblin',lvl:3,branch:'B',cd:2.4,owner:h};
  h.foe=m; fl.items.set('2,1',m);
  fl.ydEncounters={wave:1,flight:{from:h,to:m,kind:'ration',t:3,dur:.56}};
  run.deck.push(sentinel); run.stash=['heavy',sentinel];
  run.id=sentinel;
  ydObserve('seller',{card:'heavy',action:'buy',result:'s',price:3,text:sentinel});
  ydObserve('room',{room:sentinel,action:sentinel});
  fl.hunger={starved:true,shortfall:.01,tookPurse:9};run.starved=true;run.defeatCause='hunger';
  fl.stats.counterSongs=2;fl.stats.sealTransfers=1;
  run.benefits.frames.push(sentinel);
  const shot=ydGameSnapshot(run), gameBytes=inspect(shot);
  ok(shot.run.oneHeart&&shot.run.starved&&shot.run.defeatCause==='hunger'&&shot.floor.hunger.shortfall===.01,'loss details');
  ok(shot.run.benefits.frames.includes('heavy')&&shot.floor.encounterTotals.counterSongs===2,'effects');
  ok(shot.items.some(m=>m.type==='goblin'&&m.cd===2.4&&m.branch==='B'),'monster');
  ok(shot.heroes[0].gear.length===1&&shot.heroes[0].gear[0].charges===3,'inventory');
  ok(shot.heroes[0].mana===Math.round(h.mana*1000)/1000,'mana');
  ok(shot.encounters.flight.to.type==='goblin','encounter projection');
  ok(shot.events.filter(e=>e.kind==='seller'&&e.card==='heavy'&&e.result==='s').length===1,'purchase');
  for(let i=0;i<12;i++)ok(!ydGameSnapshot(run).events.length,'duplicate emission');
  ydClearTelemetry();
  for(let i=0;i<220;i++)ydObserve('hero',{hero:'mage',action:'cast',nick:sentinel});
  const saturated=ydGameSnapshot(run);
  ok(saturated.events.length===160&&saturated.observedTotals.hero===220&&saturated.droppedEvents===60,'bounded queue');
  inspect(saturated);
  ydObserve('room',{room:'study'});
  qaEpoch='';
  ok(!ydGameSnapshot(run)&&!ydMetaSnapshot()&&!ydObserve('room'),'disabled');
  qaEpoch=sentinel+'2';
  ok(!ydGameSnapshot(run)&&!ydObserve('card',{card:'arrows'}),'old run blocked');
  const reset=ydMetaSnapshot();
  ok(!reset.events.length&&!Object.keys(reset.observedTotals).length,'no backfill');
  ok(!ydGameSnapshot({reportConsent:qaEpoch}),'foreign owner blocked');
  return {metaBytes:length,gameBytes,nodes:before.meta.research.flatMap(c=>c.nodes).length,
    heroes:shot.heroes.length,queue:saturated.events.length,dropped:saturated.droppedEvents};
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    source = (ROOT / 'index.html').read_text(encoding='utf8')
    assert source.count(HOOK) == 1 and 'function reportSend(' not in source
    path = Path(work) / 'telemetry.html'
    path.write_text(source.replace(HOOK, PROBE + HOOK), encoding='utf8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    context = browser.new_context(locale='pl-PL', offline=True, service_workers='block')
    context.route('http://**/*',lambda route:route.abort())
    context.route('https://**/*',lambda route:route.abort())
    p = context.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(path.as_uri())
    assert not errors, errors
    print(json.dumps(p.evaluate("testTelemetry()")))
    assert not errors, errors
    browser.close()
