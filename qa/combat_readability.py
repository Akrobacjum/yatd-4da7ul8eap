"""Dense combat, crystal handoff, readable captions and fear hit areas.
CHROMIUM=/path/to/chromium python qa/combat_readability.py [screenshot directory]
"""
from pathlib import Path
import tempfile, os, sys, base64
from playwright.sync_api import sync_playwright
from visibility import GAME, HOOK, SETUP

TEST=r"""
window.denseScene=()=>{
  visibilityScene([7110,5,59]);
  fl.queue.length=0;fl.heroes.length=0;
  let seed=8731;
  const previous=Math.random,used=new Set();
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  try{
    for(const type of ['mage','warrior','priest','thief','ranger'])spawnHero(makeHero(type,6,6,used));
  }finally{Math.random=previous}
  const pos=[[0,0],[1,1],[0,-1],[0,1],[1,0]];
  for(const [i,h] of fl.heroes.entries()){
    const [dx,dy]=pos[i];
    Object.assign(h,{x:19+dx,y:6+dy,nx:null,ny:null,path:[],hp:h.max*(i===0?.21:.7),fear:h.courage*(i===1?.83:.44),
      inR:-1,bubble:null,shield:i===0?8:0,poison:i===2?3:0,wetUntil:fl.time+5,burnUntil:i===0?fl.time+1:-1});
    speechShown.delete(h);
  }
  fl.heroes[1].crystal=true;fl.party.carrierId=1;
  const speaker=fl.heroes[2];
  speaker.bubble={text:'Osłaniajcie mnie!',prio:4,at:fl.time,until:fl.time+2};
  speechFor(speaker);speechClock+=.15;
  floats.length=0;
  for(let i=0;i<6;i++)floatHero(fl.heroes[1],'+2,5','#c3b2ff',15);
  floatHero(fl.heroes[3],'Zasadzka!','#ebbd7a',15);
  floatTile(18,6,'Combo ×2','#fff1d2',17,0,'combo');
  setTrayOpen(false);updateTray();resize();updateHud();
  cam.s=59;centerOn(19.5,6.5);
};
window.giveGem=()=>{
  fl.heroes[1].crystal=false;fl.heroes[4].crystal=true;
  fl.party.carrierId=4;
};
window.crowdCheck=([scale,image])=>{
  cam.s=scale;centerOn(19.5,6.5);
  // A maximally zoomed manual crop can put the speaker's head offscreen.
  // Verify that no disconnected caption is shown there, then frame the crowd.
  const speaker=fl.heroes[2];
  const anchor=()=>ydCombatTags.find(t=>t.actor===speaker);
  draw();
  if(anchor().top<20 && ydSpeechBounds.length)throw Error('speech detached from cropped hero');
  cam.oy-=Math.max(0,78-anchor().top);
  const text=[],fill=ctx.fillText,say=ydSay,hero=drawHero,depth=[];
  drawHero=(h,T)=>{const p=heroPos(h);depth.push(p.x+p.y);hero(h,T)};
  ctx.fillText=function(t){text.push(t);return fill.apply(this,arguments)};
  ydSay=function(t){text.push(String(t));return say.apply(this,arguments)};
  try{draw()}finally{ctx.fillText=fill;ydSay=say;drawHero=hero}
  const bubble=ydSpeechBounds[0], unit=anchor();
  if(!bubble || unit.x<bubble.x || unit.x>bubble.x+bubble.w || bubble.y+bubble.h>unit.top+1)
    throw Error('bubble must be overhead '+JSON.stringify([bubble,unit.x,unit.top]));
  const active=FEARR.slice(0,fearRN);
  const hits=active.filter(r=>fearBarAt(r.x+r.w/2,r.y+r.h/2)?.id!==r.id);
  const overlaps=active.filter((a,i)=>active.some((b,j)=>j>i&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y));
  if(depth.some((z,i)=>i&&z<depth[i-1]))throw Error('foreground occluded');
  if(floats.length!==8)throw Error('renderer changed the score events');
  return {text,ids:active.map(r=>r.id),hits:hits.length,overlaps:overlaps.length,
    rects:active.map(r=>[r.id,r.x,r.y,r.w]),cam:[cw,ch,cam.s],image:image?cv.toDataURL():null};
};
"""
def run(folder=None):
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(GAME.read_text().replace(HOOK, SETUP+TEST+HOOK))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h in [(390,844),(844,390),(320,568),(568,320),(1366,768)]:
            p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,device_scale_factor=2,has_touch=w<1000)
            p.add_init_script("window.YATD_LANG_DEFAULT='pl';Date.now=()=>1789123456789;window.requestAnimationFrame=()=>0")
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.goto(file.as_uri());p.evaluate("document.fonts.ready");p.evaluate('denseScene()')
            for scale in [59,59.15,34,72]:
                result=p.evaluate('v=>crowdCheck(v)',[scale,bool(folder) and scale==59])
                image=result.pop('image')
                assert result['ids'][0]==1 and len(set(result['ids']))==5, result
                assert not result['hits'] and not result['overlaps'], result
                assert 'Osłaniajcie mnie!' in result['text'],result
                if scale==59:
                    assert '+2,5 ×6' in result['text'] and '+2,5' not in result['text'],result
                if folder and scale==59:
                    Path(folder).mkdir(exist_ok=True,parents=True)
                    (Path(folder)/f'crowd-{w}.png').write_bytes(base64.b64decode(image.split(',')[1]))
            p.evaluate('giveGem()')
            assert p.evaluate('crowdCheck([59,false]).ids[0]')==4
            print(w,h,'four zooms, handoff and taps OK',flush=True)
            assert not errors,errors
            p.close()
        browser.close()
if __name__=='__main__':run(*sys.argv[1:])
