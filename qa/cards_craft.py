"""Regression tests for the 44 architecture, combo, loot, workshop and rune cards.
Run after build.py. Uses a disposable offline page with no access to a player save.
"""
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testCraftCards = () => {
  function check(v,label){if(!v)throw Error(label);}
  const checks=new Set();
  function near(id,n,want){
    check(Number.isFinite(n)&&Math.abs(n-want)<1e-8,id+' got '+n+', expected '+want);
    checks.add(id);
  }
  function dismiss(){for(let i=0;i<20&&modalKind;i++)closeModal();}
  dismiss();
  userStarted=true;
  Object.assign(window.YD,{demo:false,mode:'auto'});
  newRun(false);dismiss();
  run.wave=2;startBuild();dismiss();
  run.omens={};startWave();dismiss();
  fl.time=3;fl.queue=[];fl.gateOpen=true;fl.heroes=[];fl.items.clear();fl.objects.clear();
  const deck=(ids=[],fused=[],stash=[])=>{
    run.deck=ids;run.fused=fused;run.stash=stash;mods=buildMods();
  };
  const cards=UPGRADES.filter(u=>/^dc[A-Z]/.test(u.id));
  check(cards.length===44&&new Set(cards.map(u=>u.id)).size===44,'44 distinct ordinary cards');
  check(new Set(cards.map(u=>u.name)).size===44,'distinct names');
  check(new Set(cards.map(u=>u.plate)).size===44,'distinct art');
  let fused=0;
  for(const u of cards){
    const id=u.id;
    check(u.kind==='card'&&!isGift(id)&&u.tag&&u.text&&u.theme&&u.en.name&&u.en.text&&u.en.tag,id+' metadata');
    check(!/[;\u2014]/.test(u.name+u.text+u.tag+u.en.name+u.en.text+u.en.tag),id+' punctuation');
    deck();check(mods[id]===0,id+' missing default');
    deck([id]);const v=mods[id];
    check(v>0&&Number.isFinite(v),id+' base');
    deck([],[],[id]);check(!mods[id],id+' active from stash');
    if(!u.unique){
      deck([id],[id]);
      check(Math.abs(mods[id]-v*fusePow(u))<1e-8,id+' fusion scale');
      deck(['copyist',id]);check(Math.abs(mods[id]-2*v)<1e-8,id+' copy');
      fused++;
    }
    run.benefits.frames=[id];
    deck([id]);check(Math.abs(mods[id]-v*(ydScales[id]?1.02:1))<1e-8,id+' binding');
    run.benefits.frames=[];
  }
  const first=fl.rooms.find(r=>r.kind==='room'&&r.dist===0);
  const last=fl.rooms[fl.heart.room],hall=fl.rooms.find(r=>r.kind==='hall');
  function item(type='spikes',room=last,lvl=1){
    const [x,y]=room.tiles[0];return {type,x,y,lvl,hp:100,cd:0,anim:0};
  }
  const h={room:last.id,fear:50,courage:100,gold:0};
  const dread=(stat='fearPts',who=h)=>ydDcDread(1,stat,who);
  const greed=id=>greedBonusParts().find(p=>p[0]===UPG[id].name)?.[1]||0;
  function chain(previous=null,combo=1,room=last){
    comboReset();
    fl.lastTrapC=previous?fl.cclock:-99;fl.lastTrapType=previous;
    fl.lastTrapRoom=room.id;fl.combo=combo;fl.comboWinNow=S.comboWin;
  }
  const shot=(...args)=>ydDcFire(item(...args));

  // Shortest paths, real map coordinates and entrance exclusions.
  chain();
  deck(['dcLantern']);
  near('dcLantern',dread('fearPts',{room:first.id}),1);
  near('dcLantern',dread(),1.12);near('dcLantern',dread(),1);
  const oldDist=last.dist,oldDoors=last.doors;
  last.dist=3;last.doors=[{}];
  deck(['dcBasement']);near('dcBasement',dread(),1.14);
  deck(['dcBlackMap']);near('dcBlackMap',dread('lostPts'),1.55);
  near('dcBlackMap',dread('splitPts',{room:first.id}),.85);
  deck(['dcBackWall']);near('dcBackWall',shot().power,1.30);near('dcBackWall',shot().power,1);
  deck(['dcTwinDoor']);
  check(!reqOk(UPG.dcTwinDoor),'lair missing');
  last.rk='goblin';last.rt='fog';check(reqOk(UPG.dcTwinDoor),'lair and climate');
  near('dcTwinDoor',shot().power,1.16);last.rk=null;last.rt=null;
  deck(['dcHallClock']);near('dcHallClock',shot('spikes',hall).time,.65);
  deck(['dcFork']);const initial=greed('dcFork');
  last.doors=[{},{},{entrance:true}];near('dcFork',greed('dcFork'),initial);
  last.doors.push({});near('dcFork',greed('dcFork'),initial+.06);
  last.dist=oldDist;last.doors=oldDoors;
  deck(['dcCircle']);const layout=run.layout;
  run.layout={cells:{size:6},edges:{size:5}};near('dcCircle',greed('dcCircle'),0);
  run.layout.edges.size=8;near('dcCircle',greed('dcCircle'),.24);run.layout=layout;

  // Timing. Test both direct modifiers and the real firing pipeline.
  deck(['dcAntiphon']);chain('spikes',2);near('dcAntiphon',shot('goblin').power,1.18);
  deck(['dcWaltz']);chain('web',3);near('dcWaltz',shot().power,1.22);
  deck(['dcRelay']);chain('web',2,first);shot();near('dcRelay',fl.combo,3);
  shot();near('dcRelay',fl.combo,3);
  deck(['dcOverture']);chain();near('dcOverture',shot().time,1.25);
  chain('spikes',4);near('dcOverture',shot('web').time,-.5);
  deck(['dcLoom']);chain();
  for(const type of ['spikes','web','spikes'])check(fire(item(type)),type+' did not fire');
  near('dcLoom',fl.comboWinNow,S.comboWin+1.15);
  fl.cclock+=10;fire(item('web'));near('dcLoom',fl.comboWinNow,S.comboWin);
  deck(['dcDrum']);chain();shot();fl.lastTrapC=fl.cclock;fl.lastTrapType='spikes';
  near('dcDrum',shot('web').power,1.055);near('dcDrum',shot('spikes').power,1.11);
  deck(['dcEncore']);chain('web',2);near('dcEncore',shot().power,1.13);
  near('dcEncore',shot('spikes',first).power,1);
  deck(['dcFermata']);chain('web',7);near('dcFermata',dread(),1.9);near('dcFermata',dread(),1);
  chain('web',7);near('dcFermata',dread(),1.9);
  deck(['dcVelvet']);chain('web',4);near('dcVelvet',shot().power,.80);near('dcVelvet',dread(),1.40);
  deck(['dcDirge']);chain();dread('scarePts',{dead:true});shot();near('dcDirge',fl.combo,1);
  dread('scarePts',{fled:true});dread('scarePts',{fled:true});shot();
  near('dcDirge',fl.combo,3);shot();near('dcDirge',fl.combo,3);

  // Sightings, pickups, no observer on rumours, and a real scoring event.
  const sight=(kind='gold',who=h,room=first)=>ydDcSight(item('loot',room),who,kind);
  deck(['dcBright']);fl.greed=1;fl.stats.lootSeen=0;
  const coins=item('loot',first);
  noticeLoot(coins,null);
  near('dcBright',greedRaw(fl.greed),1+LOOT_GREED.gold[0]*1.90);
  near('dcBright',sight(),1);
  deck(['dcCurio']);near('dcCurio',sight(),1);near('dcCurio',sight('relic'),1.38);
  deck(['dcBones']);near('dcBones',ydDcSight({body:0},null,'gear'),1.85);
  deck(['dcWeight']);h.gold=1;near('dcWeight',dread(),1.18);
  deck(['dcReceipt']);dread('lootPts');dread('lootPts');const base=fl.base;
  addPts(1,'fearPts',h);near('dcReceipt',fl.base-base,1.42);near('dcReceipt',dread(),1);
  deck(['dcFirstChamber']);near('dcFirstChamber',sight(),1.27);near('dcFirstChamber',sight(),1);
  near('dcFirstChamber',sight('potion',null,last),1.27);
  deck(['dcColdCoins']);near('dcColdCoins',sight(),1.55);near('dcColdCoins',sight('gold',null),1);
  deck(['dcRansom']);chain('web',3);sight();sight();near('dcRansom',fl.comboWinNow,S.comboWin+1.4);

  // Ordered deck, price previews, the stash and upgrades.
  deck(['dcBookends','dcOverbook','spikes','heartcry']);near('dcBookends',greed('dcBookends'),.17);
  deck(['spikes','dcBinder','dcTriptych']);near('dcTriptych',greed('dcTriptych'),.38);
  deck(['dcAwl','dcBinder']);run.shop={rerolls:0};
  near('dcAwl',priceOf(UPG.dcBinder),7);near('dcAwl',priceOf(UPG.dcOverbook),9);
  deck(['dcBargain']);run.shop.rerolls=2;near('dcBargain',priceOf(UPG.spikes),4);
  near('dcBargain',priceOf(UPG.income),SHOP_PRICE[UPG.income.rar]-1);
  deck(['dcCommoner','spikes','greed','heartcry'],['spikes']);near('dcCommoner',greed('dcCommoner'),.08);
  deck(['spikes','dcBinder','greed'],['spikes','greed']);near('dcBinder',shot().power,1.20);
  deck(['dcOverbook'],[],['spikes','greed','dcBinder']);near('dcOverbook',greed('dcOverbook'),.16);
  deck(['dcAmbit']);chain();shot('web',last,3);fl.lastTrapC=fl.cclock;fl.lastTrapType='web';
  near('dcAmbit',shot().power,1.34);
  deck(['dcArtificer']);near('dcArtificer',shot('spikes',last,3).time,.72);

  // Runes, including the interaction of more than one condition.
  run.famLv={mech:2,fire:2};deck(['dcTwinned']);near('dcTwinned',ydRunePower('spikes'),2.6);
  deck(['dcDiscount']);near('dcDiscount',runePrice(0),3);near('dcDiscount',runePrice(2),7);
  deck(['dcTapestry']);near('dcTapestry',greed('dcTapestry'),0);run.famLv.beast=3;
  near('dcTapestry',greed('dcTapestry'),.22);
  deck(['dcEcho']);near('dcEcho',shot().power,1.32);near('dcEcho',shot().power,1);
  deck(['dcOnly']);check(!reqOk(UPG.dcOnly),'only one family allowed');
  run.famLv={mech:2};near('dcOnly',ydRunePower('spikes'),3.4);near('dcOnly',ydRunePower('web'),0);
  deck(['dcBlank']);chain('spikes',2);near('dcBlank',shot('web').power,1.22);
  deck(['dcEtch']);run.famLv.beast=3;near('dcEtch',ydRunePower('spikes'),2.76);
  near('dcEtch',ydRunePower('web'),3);
  deck(['dcSpare']);near('dcSpare',runePrice(2),6);near('dcSpare',runePrice(0),5);
  deck(['dcEtchedGate']);chain('web',2);shot();near('dcEtchedGate',fl.combo,3);
  shot();near('dcEtchedGate',fl.combo,3);
  deck(['dcEtchedGate','dcRelay','dcDirge']);chain('web',6,first);dread('scarePts',{fled:true});shot();
  near('dcEtchedGate',fl.combo,7);
  deck(['dcEtch','dcTwinned'],['dcEtch','dcTwinned']);run.famLv.fire=2;
  near('dcEtch',ydRunePower('spikes'),4);
  // Bounded stacking and no repeated awards after a mid-wave save.
  deck(['dcWaltz','dcEncore','dcBlank'],['dcWaltz','dcEncore','dcBlank']);
  run.famLv={beast:1};chain('web',3);near('dcWaltz',shot().power,2);
  deck(['dcLoom','dcArtificer'],['dcLoom','dcArtificer']);
  fl.dcBeforeLast='spikes';near('dcLoom',shot('spikes',last,3).time,4);
  deck(['dcLantern','dcReceipt','dcFirstChamber','dcFermata','dcRansom']);
  chain('spikes',7);dread();dread('lootPts');sight();
  const saved=ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({fl,h}))));
  fl=saved.fl;
  const win=fl.comboWinNow;
  near('dcFirstChamber',sight(),1);near('dcRansom',fl.comboWinNow,win);
  near('dcReceipt',dread('fearPts',saved.h),1.42);near('dcLantern',dread('fearPts',saved.h),1);
  for(const u of cards)check(checks.has(u.id),'missing test '+u.id);
  return {cards:checks.size,fusions:fused};
};
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'cards.html'
        file.write_text(game.replace(HOOK, CHECK + HOOK), encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                     args=['--no-sandbox'])
        for lang in ('pl', 'en'):
            page = browser.new_page(locale=lang)
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            page.route('https://**', lambda route: route.abort())
            page.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            page.goto(file.as_uri())
            report = page.evaluate('testCraftCards()')
            assert not errors, errors
            assert report['cards'] == 44
            print(lang, report)
            page.close()
        browser.close()


if __name__ == '__main__':
    test()
