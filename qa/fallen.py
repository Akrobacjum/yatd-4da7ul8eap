"""Regression cases for fallen heroes, witnesses, rumours and raid checkpoints."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testFallen=(lang)=>{
  const checks=[];
  function check(v,k){if(!v)throw Error(k);checks.push(k)}
  function move(h,x,y){
    return Object.assign(h,{x,y,tx:x,ty:y,room:roomOf(x,y),nx:null,ny:null,prog:0,path:[],state:'walk'});
  }
  function spawn(x,y){
    spawnHero(makeHero('warrior',8,1,new Set()));
    return move(Object.assign(fl.heroes.at(-1),{stamina:60,winded:false,inv:[],trait:null,
      hp:500,max:500,shield:0,shieldUpUntil:-1,fear:0,courage:500,bond:null,phobia:null}),x,y);
  }
  function start(){
    const dismiss=()=>{ for(let i=0; modalKind && i<15;i++) closeModal() };
    dismiss();userStarted=true;
    Object.assign(window.YD,{mode:'auto',difficulty:'normal',demo:false});
    newRun(false);dismiss();startWave();dismiss();
    fl.queue=[];fl.gateOpen=true;fl.time=2;fl.items.clear();fl.objects.clear();
    fl.rooms.forEach(r=>r.rt=null);
    for(const door of fl.doors.values()){
      const {x,y}=door;
      if(door.entrance||!passable(x,y))continue;
      for(const [dx,dy] of DIRS){
        const a=[x+dx,y+dy],b=[x-dx,y-dy];
        if(!walkable(...a)||!walkable(...b))continue;
        const far=fl.rooms[roomOf(...b)]?.tiles.find(([u,v])=>walkable(u,v)&&Math.hypot(u-a[0],v-a[1])>3.5&&
          stepsWithin({tx:u,ty:v},{tx:a[0],ty:a[1]},8));
        if(far)return {door,a,b,far,h:spawn(...a)};
      }
    }
    throw Error('missing fixture door');
  }
  function fall(h){
    h.dead=true;h.hp=0;kill(h,'trap','spikes');
    return fl.deaths.at(-1);
  }
  {
    const {door,a,b,h,far}=start(),d=fall(h),o=spawn(...b);
    const find=()=>perceiveThink(o,[o]);
    find();check(!o.fear,'wait for fall');
    fl.time+=1;move(o,...far);find();check(!o.fear,'out of sight');
    move(o,...b);door.closedUntil=fl.time+5;find();check(!o.fear&&!d.knows.has(o.id),'closed gate');
    door.closedUntil=0;find();
    const fear=o.fear,morale=fl.party.morale;
    check(fear>0&&d.sawBody.has(o.id)&&fl.stats.bodies===1&&fl.stats.deathFear===fear,'first sight');
    check(floats.some(f=>f.text===(lang==='pl'?'Ciało!':'Body!')),'feedback');
    move(o,...far);find();move(o,...a);find();
    check(o.fear===fear&&fl.party.morale===morale&&fl.stats.bodies===1,'no farming');
    const other=spawn(...b);ydFindFallen(o,[o,other]);
    check(other.fear>0&&fl.stats.bodies===2&&fl.party.morale===morale,'each hero once');
    check(ydSaveRaid()&&ydRestoreRaid(loadSave()),'raid checkpoint');
    const restored=byId(o.id);ydFindFallen(restored,[restored]);
    check(restored.fear===fear&&fl.deaths[0].sawBody.has(o.id)&&fl.stats.bodies===2,'resume without repeat');
    delete fl.deaths[0].sawBody;
    ydFindFallen(restored,[restored]);check(restored.fear===fear,'legacy checkpoint');
  }
  {
    const {h,b,far}=start(),w=spawn(...b),o=spawn(...far),d=fall(h),fear=w.fear,heard=o.fear;
    check(d.sawBody.has(w.id)&&fear>0,'witness');
    check(d.knows.has(o.id)&&!d.sawBody.has(o.id)&&heard>0,'cries around the corner');
    fl.time+=1;move(o,...b);ydFindFallen(w,[w,o]);
    check(w.fear===fear&&o.fear>heard&&fl.stats.bodies===1&&fl.stats.bodiesAfterNews===1,'only listener gets a second fright');
  }
  {
    const {h,b}=start(),d=fall(h),o=spawn(...b);
    fl.time+=1;
    function shock(card=0,hush=false,crypt=false,heard=false){
      d.knows.clear();d.sawBody.clear();o.fear=0;mods.body=card;d.hush=hush;d.crypt=crypt;
      if(heard)d.knows.add(o.id);
      ydFindFallen(o,[o]);return o.fear;
    }
    const base=shock(),full=shock(1),near=(a,b)=>Math.abs(a-b)<.00001;
    check(base>0&&near(base,full*.35),'baseline and card');
    check(near(shock(0,false,false,true),base*.5),'heard half');
    check(near(shock(2),full*1.5)&&near(shock(1,true),full*2)&&near(shock(0,false,true),base*2),'copies, Hush and Crypt');
  }
  {
    const {h,b,far}=start(),o=spawn(...far);
    h.bond={type:'rival',id:o.id};o.bond={type:'rival',id:h.id};
    const d=fall(h),morale=fl.party.morale;
    check(d.knows.has(o.id)&&!d.sawBody.has(o.id)&&fl.stats.griefs===1,'grief on hearing');
    move(o,...b);fl.time+=1;perceiveThink(o,[o]);
    check(d.sawBody.has(o.id)&&fl.stats.griefs===1&&fl.party.morale===morale,'no repeat grief or morale loss');
  }
  {
    const {h,b,door}=start(),o=spawn(...b);
    door.closedUntil=fl.time+5;
    const d=fall(h);
    check(!d.sawBody.has(o.id),'gate blocks witnessing');
    door.closedUntil=0;fl.time+=1;perceiveThink(o,[o]);
    check(d.sawBody.has(o.id)&&fl.stats.bodies===1&&o.fear>0,'delayed discovery');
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
        for lang in ('pl','en'):
            page = browser.new_page(locale=lang)
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            page.route('https://**/*', lambda route: route.abort())
            page.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            page.goto(page_file.as_uri())
            print(lang, page.evaluate('lang=>window.testFallen(lang)',lang))
            assert not errors, errors
            page.close()
        browser.close()


if __name__ == '__main__':
    test()
