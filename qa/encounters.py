"""Gameplay outcomes, checkpoint and actual engine frames from fixed encounters."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = """
  window.meet = {
    begin() {
      const dismiss=()=>{for(let i=0;i<16&&modalKind;i++)closeModal()};
      window.meetBusy=true;
      dismiss();userStarted=true;newRun(false);dismiss();
      startWave();dismiss();
      for(let j=0;j<90;j++)step(.05);
      $('#banner').hidden=true;
      updateHud();resize();
      return {heroes:fl.heroes.length,natural:fl.stats.chalkTrails||0,phase:fl.phase};
    },
    scene(kind) {
      fl.time+=10;
      floats=[];particles=[];
      fl.heroes.slice(2).forEach(h=>{h.fled=true;h.bubble=null});
      fl.ydEncounters=null;
      fl.items.clear();
      fl.ending=null;fl.gateOpen=true;
      const room=fl.rooms.find(r=>r.kind==='room'&&r.tiles.length>=9);
      const tiles=room.tiles.filter(q=>walkable(q[0],q[1]));
      const minx=Math.min(...tiles.map(q=>q[0])),miny=Math.min(...tiles.map(q=>q[1]));
      const midx=Math.floor((minx+Math.max(...tiles.map(q=>q[0])))/2);
      const midy=Math.floor((miny+Math.max(...tiles.map(q=>q[1])))/2);
      const r=roomOf(midx,midy);
      const [a,b]=fl.heroes;
      for(const [h,x,y] of [[a,midx-1,midy],[b,midx,midy-1]]) {
        Object.assign(h,{x,y,tx:x,ty:y,room:r,nx:null,ny:null,prog:0,foe:null,state:'walk',
          dead:false,fled:false,sliding:false,lost:false,crystal:false,fleeing:false,fear:0,
          bubble:null,saidUntil:0,sayQ:[],gold:0,burnUntil:-1,stunUntil:0,rootUntil:0,
          noItemUntil:-1,cueUntil:0,stamina:60,winded:false,tonics:0,rations:0,nextSupply:0});
      }
      const m={type:kind==='coin'?'spikes':'goblin',x:midx+1,y:midy,cd:3,detected:true,
        disabled:false,hp:30,max:40,power:1,anim:0,lvl:1};
      if(kind!=='tonic')fl.items.set(key(m.x,m.y),m);
      if(kind==='tonic') {
        a.tonics=1;a.mana=a.manaMax=60;
        b.burnUntil=fl.time+5;b.burnBy='fire';
      } else if(kind==='ration') {
        a.foe=m;a.state='fight';a.rations=1;
      } else if(kind==='coin') {
        a.trait=null;a.hp=.6*a.max;a.gold=1;
      } else {
        a.nx=midx;a.ny=midy;
      }
      tickEncounters();
      cam.s=MAX_S;centerOn(midx+.5,midy+.5);cam.manualUntil=1e7;
      this.actors=[a,b,m];
      const s=fl.ydEncounters;
      if(kind!=='chalk') {
        if(s.flight?.kind!==kind)throw Error('Missing event '+kind);
        const copy=ydUnpackGraph(ydPackGraph({flight:s.flight,heroes:fl.heroes}));
        if(copy.flight.from!==copy.heroes[0])throw Error('lost checkpoint link');
      }
      return kind;
    },
    advance(dt) {fl.time+=dt;tickEncounters();draw();},
    check(kind) {
      const [a,b,m]=this.actors;
      if(kind==='chalk')return !!fl.ydEncounters.mark?.forged&&ydRouteRisk(b)>1&&b.fear>0;
      if(kind==='coin')return a.gold===0&&Math.abs(m.cd-4.35)<.01&&fl.stats.coinJams===1;
      if(kind==='ration')return a.rations===0&&m.hp===32&&ydMealPower(m)<1&&fl.stats.monsterMeals===1;
      return a.tonics===0&&b.burnUntil<=fl.time&&b.wetUntil>fl.time&&fl.stats.tonicSplashes===1;
    },
    done() {
      this.advance(8);
      const [a,b,m]=this.actors;
      return !fl.ydEncounters.flight&&ydMealPower(m)===1&&ydRouteRisk(b)===1;
    }
  };
"""
def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    game=game.replace('function frame(now) {','function frame(now) { if(window.meetBusy)return;')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work)/'index.html'
        pagefile.write_text(game.replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang,w,h in [('pl',844,490),('en',390,844)]:
            errors=[]
            p=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(pagefile.as_uri())
            p.evaluate('document.fonts.ready')
            print(lang,p.evaluate('meet.begin()'))
            p.wait_for_timeout(300)
            def capture(name):
                if os.environ.get('YATD_SCREENSHOTS'):
                    p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'scene-{lang}-{name}.png'))
            for scene in ['chalk','ration','tonic','coin']:
                p.evaluate('kind=>meet.scene(kind)',scene)
                p.evaluate('meet.advance(.32)')
                capture(scene)
                p.evaluate('meet.advance(.28)')
                p.evaluate('meet.advance(.44)')
                capture(scene+'-impact')
                assert p.evaluate('kind=>meet.check(kind)',scene),scene
                assert p.evaluate('meet.done()'),scene
            assert not errors,errors
            print(lang,'4 scenes and expiry OK')
            p.close()
        b.close()
if __name__=='__main__':test()
