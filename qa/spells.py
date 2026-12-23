"""Spells, shots, fields and abilities: they draw at every graphics level, do
not touch the rules' dice, hold still in a paused raid and never flash.

Run after build.py: CHROMIUM=/path/to/chromium python qa/spells.py
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
PROBE = r"""
window.spellsQA={
 // a cage hangs, falls on whoever it catches and is wound up again
 cage(){fl.items.clear();const h=fl.heroes[0],it={x:h.tx,y:h.ty,type:'cage',lvl:1,branch:'A',anim:0,cd:0,uses:0};fl.items.set(key(it.x,it.y),it);const z=()=>+ydCageLift(it).toFixed(2),was=[h.state,h.cageIt,h.gone,fl.time],out=[z()];
  h.gone=false;h.state='caged';h.cageIt=it;for(let i=0;i<10;i++){fl.time+=.05;z()}out.push(z());h.state='wait';h.cageIt=null;for(let i=0;i<60;i++){fl.time+=.05;z()}out.push(z());fl.items.clear();[h.state,h.cageIt,h.gone,fl.time]=was;return out},
 init(){
  while(modalKind)closeModal();userStarted=true;S.volume=0;S.music=0;let seed=7110;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  Object.assign(window.YD,{mode:'auto',demo:false});realNow=1;newRun(false);while(modalKind)closeModal();startWave();while(modalKind)closeModal();
  for(let i=0;i<60;i++){realNow+=.05;step(.05)}
  setTrayOpen(false);resize();const R=fl.rooms.filter(r=>r.kind==='room').sort((a,b)=>(b.x1-b.x0)*(b.y1-b.y0)-(a.x1-a.x0)*(a.y1-a.y0))[0];
  for(let y=R.y0-2;y<=R.y1+2;y++)for(let x=R.x0-2;x<=R.x1+2;x++)fl.known[y*WW+x]=1;
  this.x=Math.floor((R.x0+R.x1+1)/2);this.y=Math.floor((R.y0+R.y1+1)/2);cam.s=Math.min(MAX_S,52);setPitchNow(32);VIEW.to=32;cam.manualUntil=1e9;centerOn(this.x+.5,this.y+.5);
  this.h=fl.heroes[0];fl.heroes.forEach(h=>{h.gone=h!==this.h;h.queued=false});this.h.x=this.h.tx=this.x-1;this.h.y=this.h.ty=this.y;this.h.nx=this.h.ny=null;this.h.state='wait';this.h.cueUntil=-1;this.rand=Math.random},
 clear(){fl.time+=9;realNow+=9;particles.length=floats.length=0;fl.fx=[];fl.items.clear()},
 level(l){GFX.lvl=GFX.det=l;resize()},
 light(){const c=document.createElement('canvas');c.width=48;c.height=34;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0,48,34);const d=g.getImageData(0,0,48,34).data,o=[];for(let i=0;i<d.length;i+=4)o.push(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);return o},
 list(){
  const x=this.x+.5,y=this.y+.5,h=this.h,L=[];
  for(const rgb of [...Object.keys(YD_SHOTS),'1,2,3'])L.push(['shot '+rgb,()=>fxLine(x-1.5,y,x+1,y,.3,rgb)]);
  const area=[-1,0,1].flatMap(i=>[-1,0,1].map(j=>[this.x+i,this.y+j]));
  for(const rgb of [...Object.keys(YD_FIELDS),'1,2,3'])L.push(['field '+rgb,()=>fxTiles(area,rgb,.6)]);
  for(const k of ['heal','ward','exorcism','rage','shield','smash','dodge','charm','boots','light','notes'])L.push(['hero '+k,()=>heroFx(k,h,{x2:x+1,y2:y,col:'#ffe9a8'})]);
  for(const d of ['bomb','flask','potion'])L.push(['throw '+d,()=>afx('throw',x-1,y,{x2:x+1,y2:y,d,col:'#ffb35c'})]);
  for(const type of [...new Set([...Object.keys(TRAP_FX),...Object.keys(MONSTERS)])])L.push(['ability '+type,()=>{const it={x:this.x,y:this.y,type,lvl:2,branch:'A',anim:.5,cd:9,uses:0,hp:100,max:100,power:1,flash:0};if(DRIFT[type]){it.gx=x;it.gy=y}fl.items.set(key(it.x,it.y),it);trapFx(it,area)}]);
  for(const [k,o] of [['throw',{x2:x+1,y2:y,col:'#9dcbff'}],['potion',{h}],['pry',{}],['resonance',{x2:x-2,y2:y,z:.2,d:.2,dur:.46,col:'#ffcd72'}],['caltrop',{}]])L.push(['other '+k,()=>afx(k,x,y,{...o})]);
  L.push(['wave on the floor',()=>particles.push({ring:true,x,y,r:.25,maxR:1.5,life:.6,color:'#ff8b38'})]);
  L.push(['bad air',()=>{(fl.clouds=fl.clouds||[]).push({tiles:area,keys:new Set(),until:fl.time+1})}]);
  // What stays on a hero for a while. Each ends by itself before the next one starts.
  for(const k of ['wardUntil','calmUntil','sprintUntil','rootUntil','stunUntil','wetUntil','oilUntil'])L.push(['state '+k,()=>{h[k]=fl.time+1.2}]);
  L.push(['state frost',()=>{h.frostUntil=h.rootUntil=fl.time+1.2}]);
  L.push(['state shield up',()=>{h.type='warrior';h.T=HEROES.warrior;h.shieldUpUntil=fl.time+1.2}]);
  return L},
 // Every effect at one level: no error, the canvas state comes back, no dice thrown.
 all(l){this.level(l);this.clear();draw();let n=0;for(const [name,go] of this.list()){this.clear();go();n++;
   for(const t of [0,.02,.1,.2,.25,.3,.4]){fl.time+=t;realNow+=t;const T0=ctx.getTransform().toString(),a=ctx.globalAlpha,op=ctx.globalCompositeOperation;Math.random=()=>{if(/ydMagic|ydSpellLamps|drawAfx|ydBurst/i.test(Error().stack))throw Error('dice thrown while drawing '+name);return .5};try{draw()}catch(e){e.message=name+' at level '+l+': '+e.message;throw e}finally{Math.random=this.rand}
    if(ctx.globalAlpha!==a||ctx.globalCompositeOperation!==op||ctx.getTransform().toString()!==T0)throw Error(name+' left the canvas changed')}}
  return n},
 // A paused raid: the same picture while only the wall clock runs.
 still(){this.level(0);const bad=[];for(const [name,go] of this.list()){if(!/^(shot|field|hero)/.test(name))continue;this.clear();go();fl.time+=.2;const M=ydMagic,sum=()=>{const c=document.createElement('canvas');c.width=420;c.height=420;const was=ctx;ctx=c.getContext('2d',{willReadFrequently:true});try{const T=cam.s;ctx.setTransform(1,0,0,1,210-W2S(this.x+.5,this.y+.5,0)[0],210-W2S(this.x+.5,this.y+.5,0)[1]);ydMagicAir(T);let s=0;const d=ctx.getImageData(0,0,420,420).data;for(let i=0;i<d.length;i++)s=(s*31+d[i])>>>0;return s}finally{ctx=was}};
   const a=sum();realNow+=.37;if(sum()!==a)bad.push(name)}return bad},
 // Brightness through an effect: count swings of a tenth over a quarter of the view, the size that matters to photosensitive people.
 flashes(){this.level(0);const out=[];for(const [name,go] of this.list()){this.clear();draw();const base=this.light();go();const cells=base.map(()=>[0,0,0]);let worst=0;const flips=[];
   for(let t=0;t<1.3;t+=.034){fl.time+=.034;realNow+=.034;draw();const v=this.light();let up=0,down=0;for(let i=0;i<v.length;i++){const c=cells[i],d=v[i]-base[i];if(d>c[1])c[1]=d;if(c[2]===0){if(d-c[0]>25.5){c[2]=1;c[1]=d;up++}else c[0]=Math.min(c[0],d)}else if(c[1]-d>25.5){c[2]=0;c[0]=d;down++}}
    if(up/v.length>.25)flips.push('up');if(down/v.length>.25)flips.push('down');worst=Math.max(worst,up/v.length)}
   out.push([name,flips.length,+worst.toFixed(3)])}return out},
 // Every figure strikes to the side it is drawn facing: towards the hero, also when it was walking the other way.
 sides(){this.level(0);const bad=[],h=this.h,flock=['bats','rats'];let n=0;
  for(const type of Object.keys(MONSTERS))for(const s of [-1,1])for(const walking of [false,true]){
   this.clear();h.x=h.tx=this.x+s;h.y=h.ty=this.y-s;const it={x:this.x,y:this.y,type,lvl:2,branch:'A',anim:.5,cd:9,uses:0,hp:100,max:100,power:1,flash:0,face:-s,walking};if(DRIFT[type]||walking){it.gx=this.x+.5;it.gy=this.y+.5}
   fl.items.set(key(it.x,it.y),it);trapFx(it,[]);const f=AFX.find(f=>f.on&&f.m===it),kind=f&&f.kind,was=kind&&AFX_DRAW[kind];let got=null;if(was)AFX_DRAW[kind]=function(...a){if(a[0]===f)got=a[5];return was.apply(this,a)};
   try{fl.time+=.1;realNow+=.1;draw()}finally{if(was)AFX_DRAW[kind]=was}
   if(!flock.includes(type)&&ydSide(it)!==s)bad.push([type,s,walking,'figure']);if(f&&got!==ydSide(it))bad.push([type,s,walking,'effect',kind]);n++}
  h.x=h.tx=this.x-1;h.y=h.ty=this.y;const weigh=(kind,k,face)=>{const c=document.createElement('canvas');c.width=c.height=400;const keep=ctx,P=[200-OX,200-OY];ctx=c.getContext('2d',{willReadFrequently:true});ctx.setTransform(1,0,0,1,OX,OY);let sum=0;try{AFX_DRAW[kind]({kind,n:.4,x:this.x,y:this.y,x2:this.x,y2:this.y,col:'steel',d:null},k,P,cam.s,cam.s*1.2,face);const d=ctx.getImageData(0,0,400,400).data;for(let i=3;i<d.length;i+=4)if(d[i]>60)sum+=((i>>2)%400)-200}finally{ctx=keep}return Math.sign(sum)};
  for(const kind of ['slash','bite','lunge','shield'])for(const k of [.15,.35,.55])for(const s of [-1,1])if(weigh(kind,k,s)!==s)bad.push([kind,k,s,'picture']);
  return [n,bad]},
 // Many at once, for the time of one frame.
 crowd(l){this.level(l);this.clear();const time=()=>{const t=[];for(let i=0;i<40;i++){fl.time+=.012;realNow+=.012;const s=performance.now();draw();ctx.getImageData(0,0,1,1);t.push(performance.now()-s)}t.sort((a,b)=>a-b);return +t[20].toFixed(2)};
  time();const quiet=time();const L=this.list();for(let i=0;i<6;i++){L[i*3][1]();L[Object.keys(YD_SHOTS).length+1+i*4][1]()}['ward','heal','rage','light'].forEach(k=>heroFx(k,this.h));return [quiet,time()]}
};
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(game.replace(HOOK, PROBE + HOOK), encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        errors = []

        def open_page(motion):
            p = b.new_page(viewport=dict(width=900, height=640), reduced_motion=motion)
            p.on('pageerror', lambda e: errors.append(e.stack))
            p.add_init_script("window.requestAnimationFrame=()=>0")
            p.goto(file.as_uri())
            p.evaluate('spellsQA.init()')
            return p

        calm = open_page('reduce')
        assert calm.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        print('reduced motion:', calm.evaluate('spellsQA.all(0)'), 'effects drawn', flush=True)
        calm.close()
        p = open_page('no-preference')
        for level in range(4):
            print('level', level, p.evaluate('l=>spellsQA.all(l)', level), 'effects drawn', flush=True)
        moving = p.evaluate('spellsQA.still()')
        assert not moving, ('moves in a paused raid', moving)
        n, bad = p.evaluate('spellsQA.sides()')
        assert not bad, ('on the wrong side', bad)
        print(n, 'blows on the side their figure faces', flush=True)
        rows = p.evaluate('spellsQA.flashes()')
        print('largest brightening in one frame:', sorted(rows, key=lambda r: -r[2])[:4], flush=True)
        assert not [r for r in rows if r[1] > 2], ('flashes', [r for r in rows if r[1] > 2])
        for level in range(4):
            print('level', level, 'ms a frame, quiet and with 16 effects:', p.evaluate('l=>spellsQA.crowd(l)', level), flush=True)
        hung = p.evaluate('spellsQA.cage()')
        assert hung[0] > 1 and hung[1] == 0 and hung[2] == hung[0], ('the cage', hung)
        assert not errors, errors
        b.close()
    print('spells PASS')


if __name__ == '__main__':
    test()
