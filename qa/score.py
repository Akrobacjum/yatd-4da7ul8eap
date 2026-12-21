"""Render and audit the production Web Audio score without a fade or postmix.
Set YATD_SCORE_OUT to export 44.1 kHz stereo WAVs. The four themes loop;
transition.wav is a 28-bar excerpt switching A -> B -> A over the wrap.
"""
from pathlib import Path
import os, tempfile, time, wave
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.renderCue = async ([scene,hz,exportPCM]) => {
  const expect=(ok,why)=>{if(!ok)throw Error(scene+': '+why)};
  const mix=scene==='transition',lane=mix?'A':scene;
  const clock=['A','B'].includes(lane)?'dungeon':lane;
  const s=ydScores[clock],bar=s.bar,N=bar*s.tune.length;
  expect(s.chords.length===s.tune.length,'missing chord');
  const count=mix?28*bar:N,first=mix?N-12*bar:0;
  // Align the cycle (not each bar) to a render quantum. This keeps k-rate
  // pitch automation in phase across the cut, within 1.46 ms at 44.1 kHz.
  const quantum=128,frames=quantum*Math.round(hz*count*15/s.bpm/quantum),pre=2*bar;
  const pos=i=>Math.round((pre+i)*frames/count);
  const start=pos(0),end=start+frames;
  actx=new OfflineAudioContext(2,pos(count+bar),hz);
  musicInit();
  MUS.bus.gain.value=.71;
  MUS.clock=clock;MUS.bpm=s.bpm;MUS.want=lane;
  for(const [k,v] of Object.entries(MUS.g))v.gain.value=lane===k?1:0;
  let notes=0;
  const note=mVoice;
  mVoice=(...args)=>{
    expect(Number.isFinite(args[2]+args[3]+args[4]+args[5]),'non-finite note');
    notes++;return note(...args);
  };
  // Queue a bounded number of sources ahead, like the live scheduler. Pausing
  // an OfflineAudioContext stops its clock and inserts no samples in the mix.
  const jobs=[];
  function at(i,fn){
    jobs.push(actx.suspend(pos(i)/hz).then(()=>{
      try{fn()}finally{actx.resume()}
    }));
  }
  for(let i=-pre;i<count+bar;i+=bar){
    const schedule=()=>{
      for(let j=i;j<i+bar;j++)mStep((first+j+N)%N,pos(j)/hz,clock);
    };
    if(i===-pre)schedule();else at(i-2,schedule);
  }
  const changes=[];
  if(mix){
    for(const [i,target] of [[6*bar+7,'B'],[20*bar+3,'A']]){
      at(i,()=>{
        const t=actx.currentTime;
        changes.push(t-start/hz);
        mScene(target,t);
      });
      at(i+4,()=>{
        const a=MUS.g.A.gain.value,b=MUS.g.B.gain.value;
        expect(Math.abs(a+b-1)<.01&&Math.abs(a-.5)<.05,'broken live crossfade');
      });
      at(i+9,()=>expect(MUS.g[target].gain.value>.99,'unfinished crossfade'));
    }
  }
  const [buffer]=await Promise.all([actx.startRendering(),...jobs]);
  mVoice=note;
  let sum=0,peak=0,minBar=Infinity,edge=0,restartError=0;
  const pcm=exportPCM?new Int16Array(frames*2):null;
  const rms=(x,i,n)=>{
    let e=0;
    for(let j=i;j<i+n;j++)e+=x[j]*x[j];
    return Math.sqrt(e/n);
  };
  for(let k=0;k<2;k++){
    const x=buffer.getChannelData(k);
    let power=0,j=0;
    for(let i=start;i<end;i++,j++){
      const v=x[i];power+=v*v;peak=Math.max(peak,Math.abs(v));
      if(pcm)pcm[2*j+k]=Math.round(v*32767);
    }
    sum+=power;
    for(let i=0;i<count;i+=bar)minBar=Math.min(minBar,rms(x,pos(i),pos(i+bar)-pos(i)));
    if(mix){
      for(const t of changes)for(const d of [0,60/s.bpm,120/s.bpm]){
        const power=rms(x,start+Math.round(hz*(t+d-.05)),Math.round(.1*hz));
        expect(power>.002,'silence in crossfade');
      }
    }else{
      // Compare a hard repeat against the next downbeat of uninterrupted
      // playback. Test both sides of the splice for unintended padding.
      edge=Math.max(edge,Math.abs(x[start]-x[end-1]));
      for(let j=-quantum;j<quantum;j++)
        restartError=Math.max(restartError,Math.abs(x[start+j]-x[end+j]));
      const n=Math.round(.12*hz);
      for(const p of [start-n,start,end-n,end]){
        expect(rms(x,p,n)>.00005,'silent edge');
      }
    }
  }
  window.pcm=pcm;
  return {bars:count/bar,frames,duration:frames/hz,rms:Math.sqrt(sum/(frames*2)),
    peak,minBar,notes,...(mix?{changes}:{edge,restartError})};
};
window.verifyConductor=()=>{
  userStarted=false;ydLaunched=false;modalKind='start';if(musicWant()!=='title')throw Error('title');
  ydLaunched=true;if(musicWant()!=='office')throw Error('office');
  userStarted=true;modalKind=null;paused=false;fl.phase='build';if(musicWant()!=='A')throw Error('build');
  fl.phase='raid';if(musicWant()!=='B')throw Error('wave');
  actx=new OfflineAudioContext(2,8000,8000);musicInit();
  mScene('A',0);MUS.next=1.125;MUS.step=37;
  mScene('B',.1);if(MUS.next!==1.125||MUS.step!==37)throw Error('clock jump');
  mScene('A',.2);if(MUS.next!==1.125||MUS.step!==37)throw Error('clock jump');
  const player=document.createElement('iframe');player.id='yd-archive-player';document.body.append(player);
  S.music=.5;musicTick();if(MUS.gain!==0)throw Error('archive bleed');
  player.remove();musicTick();if(!(MUS.gain>0))throw Error('music after archive');
  return 'title, office, build, wave, transitions, archive OK';
};
"""

def export_wav(page,path,hz,frames):
    # Some bundled headless builds cancel blob downloads on file origins.
    # Bounded pieces keep the test independent of browser download policies.
    import base64
    with wave.open(str(path),'wb') as out:
        out.setparams((2,2,hz,frames,'NONE','NONE'))
        for offset in range(0,frames*4,1<<20):
            part=page.evaluate("""offset=>{
              const data=new Uint8Array(window.pcm.buffer).subarray(offset,offset+1048576);
              let text="";
              for(let i=0;i<data.length;i+=32768)text+=String.fromCharCode(...data.subarray(i,i+32768));
              return btoa(text);
            }""",offset)
            out.writeframesraw(base64.b64decode(part))
    page.evaluate('window.pcm=null')


def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    dest=os.environ.get('YATD_SCORE_OUT')
    if dest:Path(dest).mkdir(exist_ok=True,parents=True)
    hz=44100 if dest else 24000
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work)/'index.html'
        file.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        page=b.new_page()
        # Keep the live title conductor out of the offline render graph.
        page.add_init_script("localStorage.setItem('yatd12-settings',JSON.stringify({music:0}))")
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        page.goto(file.as_uri())
        print(page.evaluate('verifyConductor()'),flush=True)
        durations={}
        for scene in ['title','office','A','B','transition']:
            started=time.monotonic()
            page.goto(file.as_uri())
            r=page.evaluate('renderCue',[scene,hz,bool(dest)])
            print(scene,r,flush=True)
            assert .005 < r['rms'] < .35 and .02 < r['peak'] < 1 and r['minBar']>.002 and not errs,(r,errs)
            if scene=='transition':
                assert 45<=r['duration']<=60 and len(r['changes'])==2
            else:
                durations[scene]=r['frames']
                assert r['edge']<.15 and r['restartError']<.002,r
                if scene=='B':
                    assert durations['A']==durations['B'],'dungeon loops drift'
            if dest:
                export_wav(page,Path(dest)/(scene+'.wav'),hz,r['frames'])
            print(f'{scene} checked in {time.monotonic()-started:.2f} s',flush=True)
        b.close()

if __name__=='__main__':test()
