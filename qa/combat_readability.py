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
// What a ring says: its bands follow the numbers, it is painted again only when a step changes, and nobody but its owner moves it.
window.ringCheck=()=>{
  const h=fl.heroes[0],T=cam.s,bad=(c,m)=>{if(!c)throw Error('ring: '+m)},count=c=>{const v=c===YD_RING.wait[1]?((ydRingInk(c)&0xffffff|YD_RING_WAIT_ALPHA<<24)>>>0):ydRingInk(c);return ydRingPicture(h,T,false).ink.reduce((n,x)=>n+(x===v),0)};
  Object.assign(h,{state:'wait',sip:null,bombAim:null,inv:[],shield:0,crystal:false,manaMax:80});
  const seen=(kind,set)=>{const row=[.2,.5,.9].map(f=>{set(f);return count(YD_RING[kind][1])});bad(row[0]<row[1]&&row[1]<row[2],kind+' does not grow '+row)};
  h.fear=0;h.mana=80;seen('hp',f=>{h.hp=h.max*(.36+f*.6)});h.hp=h.max;seen('mana',f=>{h.mana=80*f});seen('fear',f=>{h.fear=h.courage*f*.8});
  bad(!count(YD_RING.wait[1]),'white band without work');h.inv=[{type:'charm',cdUntil:fl.time+HITEMS.charm.cd*.4}];bad(!count(YD_RING.wait[1]),'white band on an idle hero');{const was=[h.state,h.timer,h.dur];Object.assign(h,{state:'disarm',timer:.4,dur:1});bad(count(YD_RING.wait[1])>10,'no white band for work under way');[h.state,h.timer,h.dur]=was}bad(!count(YD_RING.wait[1]),'white band stays after the work');
  h.manaMax=0;bad(!count(YD_RING.mana[1])&&!count(YD_RING_VOID.mana),'mana shown for a hero without it');
  const o=ydRingPicture(h,T,false),put=CanvasRenderingContext2D.prototype.putImageData;let paints=0;CanvasRenderingContext2D.prototype.putImageData=function(){paints++;return put.apply(this,arguments)};
  try{for(let i=0;i<20;i++)ydRingPicture(h,T,false);bad(!paints&&ydRingPicture(h,T,false)===o,'painted again without a change');h.hp=h.max*.5;ydRingPicture(h,T,false);bad(paints===1,'not painted after a change')}finally{CanvasRenderingContext2D.prototype.putImageData=put}
  // Half a ring on the camera's side, filled from the left; the plate hangs under every band, the white one too.
  {Object.assign(h,{hp:h.max*.5,shield:0});const q=ydRingPicture(h,T,false),S=q.S,mid=S.ry+S.pad,green=ydRingInk(YD_RING.hp[1]);q.ink.forEach((c,i)=>{const x=i%S.w,y=i/S.w|0;bad(!c||y>=mid-1,'something behind the figure');bad(c!==green||x<=S.w/2+2,'life does not fill from the left')});
   const stamp=ydStamp,u=ydUnit()*ydGrain(T);let top=0,feet=0;const was=[h.state,h.timer,h.dur];Object.assign(h,{state:'disarm',timer:.4,dur:1});draw();ydStamp=(p,x,y,n)=>{if(p===ydRingPlate(h.lvl,true)&&!top)top=y+YD_RING_LINK*u;return stamp(p,x,y,n)};
   try{for(const t of [...ydCombatTags])if(t.actor===h){ydCombatTags.length=0;ydCombatTags.push(t);feet=t.feet;ydDrawRings(T)}}finally{ydStamp=stamp;[h.state,h.timer,h.dur]=was}bad(top>=feet+(S.ry+3)*T/q.G-.01,'the plate covers the ring '+[top,feet,S.ry])}
  for(const id of ST_PRIO)bad(ydRingSign(id),'no sign for '+id);
  const lab=c=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,[r,g,b]=ydColour(c).map(f),q=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,x=q((.4124*r+.3576*g+.1805*b)/.9505),y=q(.2126*r+.7152*g+.0722*b),z=q((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]},apart=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]));
  let near=[999];for(const c of YD_RING_LEVEL)for(const k of ['hp','low','mana','fear','wait'])if(apart(c,YD_RING[k][1])<near[0])near=[apart(c,YD_RING[k][1]),c,k];
  bad(near[0]>35,'a level colour too close to a band '+near);window.levelNear=near;
  const giant=['ogre','demon','slaggolem','bridgetroll'];
  for(const z of [12,30,62,72,94,164])for(const type in MONSTERS)if(!giant.includes(type)&&monH({type},z)>figH(z))throw Error(type+' is bigger than a hero at zoom '+z);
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
  // Every ring lies at its own hero's feet, whole and in one piece, however close the others stand.
  const astray=active.filter(r=>{const p=heroPos(fl.heroes[r.id]),q=W2S(p.x,p.y,0);return Math.hypot(r.x+r.w/2-q[0],r.y+r.h/2-q[1])>1.5});
  if(depth.some((z,i)=>i&&z<depth[i-1]))throw Error('foreground occluded');
  if(floats.length!==8)throw Error('renderer changed the score events');
  return {text,ids:active.map(r=>r.id),hits:hits.length,astray:astray.length,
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
                assert result['ids'][-1]==1 and len(set(result['ids']))==5, result
                assert not result['hits'] and not result['astray'], result
                assert 'Osłaniajcie mnie!' in result['text'],result
                if scale==59:
                    assert '+2,5 ×6' in result['text'] and '+2,5' not in result['text'],result
                if folder and scale==59:
                    Path(folder).mkdir(exist_ok=True,parents=True)
                    (Path(folder)/f'crowd-{w}.png').write_bytes(base64.b64decode(image.split(',')[1]))
            p.evaluate('giveGem()')
            assert p.evaluate('crowdCheck([59,false]).ids.at(-1)')==4
            p.evaluate('ringCheck()')
            print(w,h,'four zooms, handoff, taps and ring values OK',flush=True)
            assert not errors,errors
            p.close()
        browser.close()
if __name__=='__main__':run(*sys.argv[1:])
