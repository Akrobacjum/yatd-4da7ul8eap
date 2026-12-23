"""Engine-level tests of the alarm plate, gate crossing and the crystal escape."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testAlarms=()=>{
  const checks=[];
  function check(v,k){ if(!v)throw Error(k); checks.push(k) }
  function spawn(){
    spawnHero(makeHero('warrior',8,1,new Set()));
    return Object.assign(fl.heroes.at(-1),{stamina:60,winded:false,inv:[],state:'walk',trait:null,
      hp:500,max:500,shield:0,shieldUpUntil:-1,fear:0,courage:500,thinkT:1,scan:1});
  }
  function move(h,x,y){
    return Object.assign(h,{x,y,tx:x,ty:y,room:roomOf(x,y),nx:null,ny:null,prog:0,path:[],state:'walk'});
  }
  function install(type,x,y,lvl=1,branch='A'){
    const it={x,y,type,lvl,branch,cd:0,anim:0,disabled:false,detected:false,jamUntil:0};
    fl.items.set(key(x,y),it);
    return it;
  }
  function post(type,distance){
    const room=fl.rooms.find(r=>r.kind==='room'&&r.dist===distance);
    const tile=room.tiles.find(([x,y])=>walkable(x,y)&&!fl.items.has(key(x,y)));
    return Object.assign(install(type,...tile),{cd:100,hp:40,max:40,power:1,shown:true});
  }
  function start(){
    const dismiss=()=>{ for(let i=0; modalKind && i<15;i++) closeModal() };
    dismiss();userStarted=true;
    Object.assign(window.YD,{mode:'auto',demo:false});
    newRun(false);dismiss();startWave();dismiss();
    fl.queue=[]; fl.gateOpen=true; fl.time=2; fl.items.clear(); fl.objects.clear();
    const door=fl.rooms[fl.heart.room].doors.find(d=>!d.entrance);
    const {x,y}=door;
    const [dx,dy]=DIRS.find(([dx,dy])=>roomOf(x+dx,y+dy)===door.b);
    const h=move(spawn(),x,y),o=move(spawn(),x-dx,y-dy);
    return {h,o,x,y,dx,dy,door};
  }
  function depart(s,slide){
    const {h,x,y,dx,dy}=s;
    takeCrystal([h]);
    Object.assign(h,{nx:x+dx,ny:y+dy,prog:.999,sliding:slide});
    updateHero(h,.05);
    check(h.x===x+dx&&h.y===y+dy,'completed crossing');
  }
  {
    const s=start(), {h,o,x,y,dx,dy,door}=s;
    const it=install('returngate',x,y), hp=h.hp;
    check(slotOf(x,y)==='door'&&disarmSpots(it)[0].join()===[x,y].join(),'door and disarm tile');
    check(!checkWanted(it)&&!fire(it,1)&&!it.cd&&passable(x,y),'free passage on the way in');
    Object.assign(o,{nx:x,ny:y,prog:.4,escort:true});
    depart(s,false);
    check(checkWanted(it)&&heroesInArea(it)[0]===h,'only carrier targeted');
    checkTick();
    check(h.hp<hp && o.hp===o.max && h.alone && fl.stats.gateSplits===1,'escort split');
    check(!passable(x,y)&&o.nx===null&&h.x===x+dx&&h.y===y+dy,'carrier is outside, escort remains behind');
    check(door.closedUntil===fl.time+4 && it.cd>4,'four-second closure, then cooldown');
    check(!fire(it,1,{echo:true})&&fl.stats.returnGates===1,'one closure per crossing');
    const copy=ydUnpackGraph(ydPackGraph({door,h}));
    check(copy.h.returnCut.door===copy.door,'checkpoint door link');
    fl.time=door.closedUntil;step(.02);
    check(!door.wasClosed&&passable(x,y),'automatic reopening');
  }
  {
    const s=start(), {o,x,y}=s;
    const it=install('returngate',x,y);
    o.inv.push({type:'crowbar',r:1});
    depart(s,false);
    move(o,x,y);o.ldx=s.dx;o.ldy=s.dy;
    checkTick();
    check(o.x===x-s.dx&&o.y===y-s.dy,'fast escort stays behind');
    for(let i=0;i<20;i++) step(.05);
    check(!passable(x,y)&&o.intent==='pry','escort works on gate');
    for(let i=0;i<24;i++) step(.05);
    check(passable(x,y)&&it.disabled&&fl.stats.crowbarGate===1,'crowbar rescue');
  }
  {
    const s=start(), {x,y,door,h}=s;
    const it=install('returngate',x,y,3,'A');
    h.hp=h.max=5000;  // he has to outlive the critical hit
    window.YD.mode='classic';depart(s,true);checkTick();
    const c=fl.check;
    check(c?.it===it&&c.lock.get(it)[0]===h&&c.shape==='bar','manual lock after ice slide');
    fl.time+=.6;resolveCheck((c.r0+c.r1)/2);
    check(c.result==='crit'&&door.closedUntil===fl.time+6,'critical hit and extended lock');
    door.closedUntil=fl.time;partyThink(.25);
    check(!h.alone,'prying releases isolation');
  }
  {
    const s=start(), {h,x,y,door}=s;
    const it=install('returngate',x,y,3,'B');
    depart(s,false);h.crystal=false;
    // Arrive after the Heart's own alarm to isolate the return gate.
    const ahead=post('tracker',1), behind=post('goblin',2);
    check(!fire(it,1,{lock:[h]})&&!door.wasClosed,'handoff cancels stale lock');
    h.crystal=true;checkTick();
    check(fl.stats.returnGates===1&&fl.stats.calledMonsters===1&&ahead.ydMob.called===h.id&&!behind.ydMob?.alarm,'gate alarm reaches escape side only');
  }
  {
    const {h}=start(),near=post('goblin',2),far=post('tracker',0);
    const spike=post('spikes',2), disarmed=post('spikes',1), wall=post('arrows',1);
    disarmed.disabled=true;
    takeCrystal([h]);
    check(near.ydMob?.called===h.id && near.ydMob.alarm===fl.time+6 && !far.ydMob?.alarm,'heart alarm reaches one room');
    check(spike.cd===50 && disarmed.cd===100 && wall.cd===100,'heart accelerates active floor traps only');
    const alarmUntil=near.ydMob.alarm;
    fl.time+=1;h.crystal=false;takeCrystal([h]);
    check(near.ydMob.alarm===alarmUntil && spike.cd===50,'no second alarm in a wave');
    check(crystalBurden(h)===0,'new carrier starts fresh');
    fl.time+=1.5;check(crystalBurden(h)===.5,'burden builds');
    fl.time+=3;check(crystalBurden(h)===1,'burden caps');
    h.crystal=false;check(crystalBurden(h)===0,'burden ends after handoff');
  }
  {
    const s=start(),{h,x,y}=s;
    const it=install('returngate',x,y);
    it.disabled=true;depart(s,false);it.disabled=false;
    check(!checkWanted(it),'no retroactive trigger after disarm');
  }
  {
    const {o}=start();
    const plate=install('alarmplate',o.x,o.y,3,'B');
    const near=post('goblin',1),far=post('tracker',0);
    check(disarmSpots(plate)[0].join()===[o.x,o.y].join()&&heroesInArea(plate)[0]===o,'plate footprint');
    checkTick();
    check(o.markUntil===fl.time+6&&o.fear>0&&plate.cd>0&&fl.stats.alarmPlates===1,'brand and fear');
    check(near.ydMob?.called===o.id&&near.ydMob.alarm===fl.time+6&&!far.ydMob?.alarm,'one-room radius');
    checkTick();
    check(fl.stats.alarmPlates===1,'no repeat during cooldown');
  }
  {
    const {o,door}=start();
    const plate=install('alarmplate',o.x,o.y,3,'A');
    const far=post('tracker',0);
    door.closedUntil=fl.time+1;
    checkTick();
    check(!far.ydMob?.alarm&&fl.stats.calledMonsters===0,'closed gate blocks alarm');
    fl.time+=12;plate.cd=0;checkTick();
    check(far.ydMob?.called===o.id&&fl.stats.calledMonsters===1,'two-room radius');
  }
  {
    const {o}=start();
    const plate=install('alarmplate',o.x,o.y);
    const keeper=post('bellkeeper',1), far=post('tracker',0);
    checkTick();
    check(keeper.ydMob?.rang&&far.ydMob?.called===o.id&&fl.stats.bellRelays===1,'bell keeper relay');
    fl.time+=12;plate.cd=0;checkTick();
    check(far.ydMob.alarm<fl.time&&fl.stats.bellRelays===1,'relay only once per wave');
  }
  {
    const {o,h,x,y,dx,dy}=start();
    install('returngate',x,y);
    move(h,x-dx,y-dy);o.fled=true;
    fl.known.fill(1);
    takeCrystal([h]);
    for(let i=0;i<1800&&fl.ending===null&&!h.fled&&!h.dead;i++)step(.05);
    check(fl.stats.returnGates===1 && h.carriedOut,'natural escape through a return gate');
  }
  return checks;
};
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page_file = Path(work) / 'index.html'
        page_file.write_text(game.replace(HOOK, TEST+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(e.stack))
        page.route('https://**/*', lambda route: route.abort())
        page.goto(page_file.as_uri())
        print(page.evaluate('window.testAlarms()'))
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    test()
