"""Check rendered office entrances against their actual touch targets."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
// Watch a small and a large worker cross both edges of each bridge. Limit the
// route to two actual rooms so another patrol cannot obscure the subjects.
window.checkWalk=()=>{
  const plan=ydOfficePlan(2),summary=[];
  const root=document.createElement('div'),rounds=ydOfficeRoam(root,plan,new Set(['goblin']));
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const positions=new Map(),actors=new Map();
  let active;
  window.trackOfficeWorker=(worker,p)=>{
    positions.set(worker.seed,[p.x,p.y].join(','));
    if(!actors.has(worker.seed))actors.set(worker.seed,{front:[],back:[]});
    active=actors.get(worker.seed);
  };
  window.trackOfficeMask=(g,m)=>{
    const count=()=>{
      const a=g.getImageData(0,0,g.canvas.width,g.canvas.height).data;
      let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>100)n++;
      return n;
    };
    const n=count();
    return ()=>{if(n)(m.front?active.front:active.back).push(count()/n)};
  };
  function draw(walk,t){
    const queue=[];
    positions.clear();
    walk(t,{x:5000,y:5000,k:1},10000,10000,queue);
    ydDepthPass([],queue,()=>{},entry=>entry[1](ctx));
    if(!positions.size||new Set(positions.values()).size!==positions.size)
      throw Error('missing or overlapping patrol at '+t);
  }
  for(const t of [0,4.6,6])draw(rounds,t);
  for(const path of plan.paths.filter(p=>p.from==='study')){
    actors.clear();
    const walk=ydOfficeRoam(root,{...plan,paths:[path]},new Set(['goblin','ogre']));
    for(let i=0;i<110;i++)draw(walk,(i+61.25)/14);
    for(const {front,back} of actors.values()){
      const f=Math.min(...front),b=Math.min(...back);
      // The larger study's pillar may briefly cover a small goblin completely.
      // Require partial occlusion as well as a visible approach and departure.
      const crosses=values=>values[0]>.65&&values.at(-1)>.65&&values.some(v=>v>0&&v<.96);
      if(!(crosses(front)&&crosses(back)&&b<.15))
        throw Error(path.id+' missing foreground occlusion or rear emergence '+[f,b,Math.max(...back)]);
      summary.push([path.id,f,b,Math.max(...back)]);
    }
  }
  return summary;
};
window.furnishOffice=()=>{
  const profile=ydReadProfile();
  profile.halls=Object.keys(ydHallPrices);
  profile.owned=YD_STOCK.map(p=>p.id);
  ydSaveProfile(profile,false);
  ydOffice(document.getElementById('card'));
};
window.checkDoors=()=>{
  function expect(ok,msg){if(!ok)throw Error(msg)}
  const frame=document.querySelector('.of-frame'),scene=frame.querySelector('.of-scene').getBoundingClientRect();
  const plan=ydOfficePlan(frame.clientWidth>frame.clientHeight*1.25?2:0);
  // Check compositing as well as canvas pixels. The adjacent rooms darken
  // on travel, but the bridges behind their doors must remain hidden.
  const neighbors=frame.querySelectorAll('.of-interior.of-dim');
  expect(neighbors.length===24,'missing adjacent rooms');
  for(const canvas of neighbors)
    expect(getComputedStyle(canvas).opacity==='1','transparent door '+canvas.dataset.room);
  // The moving character is clipped to the arch, between the far and near leaves.
  for(const s of [-1,1])for(const part of ['sill','near','far','arch','mask']){
    const c=ydOfficeDoor(!['arch','mask'].includes(part),s,part);
    const alpha=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const at=(x,y)=>alpha[4*(x+y*c.width)+3];
    let opaque=0;
    for(let i=3;i<alpha.length;i+=4)if(alpha[i]>128)opaque++;
    expect(opaque>600&&opaque<c.width*c.height*.8,'empty or filled '+part);
    if(part==='mask')expect(!at(104,102)&&at(104+s*30,102)>128,'occlusion mask');
    if(part==='sill')expect(at(104,148)>128,'invisible threshold');
  }
  // Compare identical, fully painted rooms with and without openings.
  function render(gates){
    const c=document.createElement('canvas'),art=ydOfficeArt(c);
    art.background('study',null,gates);art.paint(1,[],null,-1,new Set());
    return c.getContext('2d').getImageData(0,0,640,480).data;
  }
  const open=render(plan.doors.study),closed=render([]);
  // The old, vertical notch left a sliver of retaining wall inside the
  // bridge, right below the far leaf. These are floor coordinates, beyond
  // the threshold and within the old fascia at depths 29 to 33.
  for(const s of [-1,1])for(let v=29;v<=33;v+=2)for(let x=47;x<=53;x+=2){
    const col=320+s*(146+x),row=Math.round(364+v-x/2);
    const i=4*(row*640+col)+3;
    expect(open[i]<64&&closed[i]>170,'fascia intrudes into bridge '+[s,x,v,open[i],closed[i]]);
  }
  expect(frame.querySelectorAll('.of-scene canvas').length===1&&ydOfficeStonework?.shape===plan.shape,'bridge model');
  // Spider and rats walk closest to the thresholds in this habitat.
  const hall=ydOfficeHalls('den')[1],animals=ydOfficeArt(document.createElement('canvas'),ydResidentClock(hall,1));
  animals.background('den',hall.theme,plan.doors['den-1']);
  const poses=[5.5,18.75].flatMap(t=>animals.paint(t,hall.items,null,-1,new Set(hall.items)));
  let n=0;
  for(const node of frame.querySelectorAll('.of-interior')){
    const id=node.dataset.room;
    document.getElementById('of-'+id).click();
    const room=node.getBoundingClientRect(),k=room.width/640;
    const buttons=frame.querySelectorAll('.of-stage button');
    expect(frame.dataset.room===id&&frame.querySelectorAll('.of-gate').length===plan.doors[id].length,id);
    for(const button of buttons){
      const b=button.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
      const hit=document.elementFromPoint(x,y)?.closest('button'),name=id+' '+(button.id||button.title);
      expect(hit===button,name+' obscured by '+(hit?.id||hit?.title));
      if(!button.classList.contains('of-gate'))continue;
      const gate=plan.doors[id].find(g=>'of-gate-'+g.id===button.id);
      const u=Math.round((x-room.x)/k),v=Math.round((y-room.y)/k);
      expect(gate&&button.title&&Math.abs(u-gate.x)<4&&Math.abs(v-gate.y+(gate.d<0?44:7))<=16,name+' misaligned');
      expect(b.left>=scene.left&&b.right<=scene.right&&b.top>=scene.top&&b.bottom<=scene.bottom,name+' cropped');
      if(id==='den-1')for(const m of poses)
        expect(Math.hypot(m.x-u,m.y-v)>m.r,name+' blocked by '+m.id);
      if(id==='study'){
        let changed=0;
        for(let i=u-39;i<=u+39;i++)for(let j=v-35;j<=v+20;j++){
          const t=4*(640*j+i);
          if(Math.abs(open[t]-closed[t])+Math.abs(open[t+1]-closed[t+1])+Math.abs(open[t+2]-closed[t+2])>30)changed++;
        }
        expect(changed>220,name+' missing pixels '+changed);
      }
      n++;
    }
  }
  return n;
};
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    watch='function paint(target,worker,p,t,phase,detail,idx){'
    before='function occlude(g,m,p,alpha){'
    after='g.drawImage(mask.canvas,0,0);g.restore();'
    assert game.count(HOOK)==game.count(watch)==game.count(before)==game.count(after)==1
    game=game.replace(watch,watch+'window.trackOfficeWorker?.(worker,p);')
    game=game.replace(before,before+'const compare=window.trackOfficeMask?.(g,m);')
    game=game.replace(after,after+'compare?.();')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path = Path(work) / 'doors.html'
        path.write_text(game.replace(HOOK, INSPECT+HOOK), encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h in [(390,844),(844,390),(1366,768)]:
            p = b.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=True,
                           locale='pl-PL',reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**/*',lambda route: route.abort())
            p.goto(path.as_uri())
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            p.tap('#yd-news-go')
            p.tap('#yd-skip-intro')
            p.tap('#of-study')
            p.tap('#of-gate-gallery')
            p.tap('#of-gate-study')
            assert p.locator('.of-frame').get_attribute('data-room') == 'study'
            assert p.evaluate('checkDoors()') == 60
            p.tap('#yd-back')
            assert not p.locator('.of-gate').count()
            p.evaluate('furnishOffice()')
            p.tap('#of-study')
            assert p.evaluate('checkDoors()') == 60
            assert not errors,errors[:1]
            print('PASS',w,'all 60 gate targets before and after furnishing')
            p.close()
        p = b.new_page(reduced_motion='no-preference')
        p.route('https://**/*',lambda route: route.abort())
        p.goto(path.as_uri())
        assert len(p.evaluate('checkWalk()')) == 8
        print('PASS 8 walkers through front and rear doors, 110 frames each at 14 fps')
        b.close()


if __name__ == '__main__':
    test()
