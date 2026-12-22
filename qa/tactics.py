"""Combat interactions in the compiled browser game. Uses a disposable save.
Run python build.py, then CHROMIUM=/path/to/chromium python qa/tactics.py.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testTactics = () => {
  const tests=[];
  const ok=(v,k)=>{if(!v) throw Error(k); tests.push(k)};
  const near=(a,b)=>Math.abs(a-b)<.00001;
  for(let i=0; modalKind && i<15;i++) closeModal();
  userStarted=true;
  window.YD.mode='auto';
  newRun(false); startWave();
  fl.queue=[]; fl.gateOpen=true; fl.time=2;
  const spike=[...fl.items.values()].find(x=>x.type==='spikes');
  const room=roomOf(spike.x,spike.y);
  const [x,y]=fl.rooms[room].tiles.find(([x,y])=>cheb(x,y,spike.x,spike.y)===1);
  const spawn=type=>{
    spawnHero(makeHero(type,3,run.wave,new Set()));
    const h=fl.heroes.at(-1);
    Object.assign(h,{x,y,tx:x,ty:y,room,inv:[],trait:null});
    return h;
  };
  const war=spawn('warrior'),mage=spawn('mage'),pal=spawn('paladin');
  ok(war.staminaMax>mage.staminaMax && mage.manaMax>pal.manaMax && !war.manaMax, 'class resources');
  war.stamina=0; war.state='fight'; war.noItemUntil=fl.time+1;
  heroResourceTick(war,.05);
  ok(war.winded && war.rations===1 && !spendStamina(war,1,'block'), 'exhaustion and item block');
  fl.time+=1.2; heroResourceTick(war,.05);
  ok(war.stamina>30 && !war.winded && !war.rations && war.actionCue==='drink', 'eat one ration');
  war.state='rest'; heroResourceTick(war,1);
  ok(war.stamina>50, 'rest recovers stamina');
  mage.mana=2; heroResourceTick(mage,.05);
  ok(!mage.tonics && mage.mana>37 && mage.cueUntil>fl.time, 'drink one tonic');
  mage.mana=0; pal.trait='greedy'; fl.time+=7;
  ok(!takeSupply(mage,'tonics') && pal.tonics===1, 'greedy donor asks for payment');
  mage.gold=1; heroResourceTick(mage,.05);
  ok(mage.mana>36 && !mage.gold && pal.gold===1 && !pal.tonics && pal.actionCue==='help', 'paid supply transfer');
  war.state='walk';
  ok(giveItem(war,{type:'weapon',r:2}) && gearR(war,'weapon')===2 && war.actionCue==='equip', 'equip a weapon');
  ok(!giveItem(war,{type:'weapon',r:1}), 'reject weaker weapon');
  setStatus(war,'root',4,'snare'); heroAI126(war,.5); heroAI126(pal,.5);
  ok(war.id===0 && !rooted(war) && fl.stats.freed===1, 'rescue hero zero');
  const put=(type,x,y)=>{
    const m={x,y,type,max:ITEMS[type].hp,hp:ITEMS[type].hp,power:1,cd:0,anim:0,lvl:1,shot:0,flash:0};
    fl.items.set(key(x,y),m); return m;
  };
  const goblin=put('goblin',x,y);
  spike.cd=3; goblinAssist(spike); goblinAssist(spike);
  ok(near(spike.cd,1.75) && fl.stats.goblinAssists===1 && goblin.actionCue==='repair','goblin and cooldown');
  fl.time+=1; mage.cast=0; mage.mana=0;
  heroAbilities(mage,.1);
  ok(goblin.hp===goblin.max && !mage.mana,'empty mana blocks fireball');
  mage.mana=32; mage.cast=0; heroAbilities(mage,.1);
  ok(goblin.hp<goblin.max && mage.mana===6 && mage.actionCue==='cast', 'fireball spends mana');
  const ogre=put('ogre',spike.x,spike.y);
  goblin.hp=40; hurtMonster(goblin,20,war);
  // the ogre takes 35% of the whole blow, together with the warrior's vanguard bonus
  const blow=vanguardAttack(war);
  ok(near(goblin.hp,40-13*blow) && near(ogre.hp,ogre.max-7*blow) && ogre.actionCue==='block','ogre intercept');
  ogre.hp=.3*ogre.max; const left=goblin.hp; hurtMonster(goblin,10,war);
  ok(near(goblin.hp,left-10*blow),'low HP guard withdraws');
  setStatus(mage,'marked',8,'portrait'); war.crystal=true;
  ok(archerTarget(ogre,room)===mage,'marked hero targeted');
  clearStatus(mage,'marked');
  ok(archerTarget(ogre,room)===war,'crystal carrier targeted');
  war.crystal=false;
  mage.crystal=true;
  const before=war.stamina;
  ok(interceptArrow(mage)===war && near(war.stamina,before-12) && war.actionCue==='block','warrior intercepts arrow');
  ok(interceptArrow(mage)===mage,'guard cooldown');
  fl.time+=5; war.stamina=0;
  ok(interceptArrow(mage)===mage,'guard needs stamina');
  mage.crystal=false; war.stamina=war.staminaMax;
  takeCrystal([mage]);
  const F=finOf(fl.party);
  handThink(mage,[mage,war],F);
  ok(mage.crystal && mage.crystalAt===fl.time && mage.crystalSource==='heart', 'visible crystal seizure');
  fl.time+=1;
  handThink(mage,[mage,war],F);
  ok(!mage.crystal && war.crystal && war.crystalSource==='handoff' && war.crystalFrom===mage.id, 'crystal handoff');
  return tests;
};
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(game.replace(HOOK, CHECK + HOOK), encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        page = browser.new_page(locale='pl-PL', viewport={'width': 390, 'height': 844}, has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(file.as_uri())
        print(page.evaluate('testTactics()'))
        assert not errors, errors
        browser.close()

if __name__ == '__main__':
    test()
