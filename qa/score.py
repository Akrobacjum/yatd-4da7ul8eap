"""Render the complete score using the production Web Audio instruments.
YATD_SCORE_OUT exports stereo WAVs plus a live A/B transition for listening."""
from pathlib import Path
import base64, tempfile, os, wave
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.renderCue = async ([scene,hz]) => {
  const clock=['A','B','transition'].includes(scene)?'dungeon':scene;
  const s=ydScores[clock],step=15/s.bpm,offset=.08,N=s.bar*s.tune.length;
  const count=scene==='transition'?16*16:N;
  actx=new OfflineAudioContext(2,Math.ceil(hz*(step*count+offset+1)),hz);
  musicInit();
  MUS.bus.gain.value=.71;
  const lane=scene==='transition'?'A':scene;
  MUS.clock=clock;MUS.bpm=s.bpm;MUS.want=lane;
  for(const [k,v] of Object.entries(MUS.g))v.gain.value=lane===k?1:0;
  let notes=0;
  const note=mVoice;
  mVoice=(...args)=>{if(!Number.isFinite(args[2]+args[3]+args[4]+args[5]))throw Error('Non-finite score');notes++;return note(...args)};
  for(let i=0;i<count;i++)mStep(i,offset+i*step,clock);
  mVoice=note;
  if(scene==='transition'){
    const a=MUS.g.A.gain,b=MUS.g.B.gain;
    for(const [index,start] of [[16*4+7,1],[16*12+3,0]]){
      const t=offset+index*step;
      a.setValueAtTime(start,t);b.setValueAtTime(1-start,t);
      a.linearRampToValueAtTime(1-start,t+step*8);b.linearRampToValueAtTime(start,t+step*8);
    }
  }
  const buffer=await actx.startRendering();
  let sum=0,peak=0,minBar=Infinity;
  const pcm=window.pcm=new Int16Array(buffer.length*2);
  for(let k=0;k<2;k++){
    const channel=buffer.getChannelData(k);
    let power=0,bar=Math.round(hz*step*s.bar);
    for(let i=0;i<channel.length;i++){
      const x=channel[i];sum+=x*x;power+=x*x;peak=Math.max(peak,Math.abs(x));pcm[i*2+k]=x*32767;
      if((i+1)%bar===0){minBar=Math.min(minBar,Math.sqrt(power/bar));power=0}
    }
  }
  return {rms:Math.sqrt(sum/pcm.length),peak,notes,duration:buffer.duration,minBar,size:pcm.byteLength};
};
window.getPCM = ([offset,size])=>{
  const b=new Uint8Array(window.pcm.buffer,offset,size);
  let str='';for(let j=0;j<size;j+=16384)str+=String.fromCharCode(...b.subarray(j,j+16384));
  return btoa(str);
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
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        page.goto(file.as_uri())
        print(page.evaluate('verifyConductor()'))
        for scene in ['title','office','A','B','transition']:
            page.goto(file.as_uri())
            r=page.evaluate('renderCue',[scene,hz])
            print(scene,r,flush=True)
            assert .005 < r['rms'] < .35 and .02 < r['peak'] < 1 and r['minBar']>.002 and not errs,(r,errs)
            if dest:
                with wave.open(str(Path(dest)/(scene+'.wav')),'wb') as out:
                    out.setnchannels(2);out.setsampwidth(2);out.setframerate(hz)
                    for i in range(0,r['size'],393216):
                        out.writeframesraw(base64.b64decode(page.evaluate('getPCM',[i,min(r['size']-i,393216)])))
        b.close()
if __name__=='__main__':test()
