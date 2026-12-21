"""Offline and live-hook checks. Optionally render the game SFX sampler.
CHROMIUM=/path/to/chromium python qa/effects.py [/tmp/YATD-SFX.wav]
"""
import base64
import os
import sys
import tempfile
import wave
from pathlib import Path
from playwright.sync_api import sync_playwright
from visibility import GAME, HOOK, SETUP

CHECK = r"""
window.testEffects=async()=>{
  const expect=(ok,why)=>{if(!ok)throw Error(why)};
  const events=['warn','go','crit','ok','miss','build','enlist','improve','unlock',
    'construct','card','coin','treasure','chain','strike','guard','evade','spell',
    'toss','drink','pick','released','panic','fall','dust','boots','march','danger',
    'breach','stolen','relay','saved','held','win','loss','hungry'];
  const names=[...Object.keys(ACTIVE),...Object.keys(REACTIONS),...events];
  const rate=22050,a=new OfflineAudioContext(1,rate,rate);
  const oldRand=Math.random;
  let bytes=0,peak=0,floor=1,now=0,allocations=0;
  const samples=[],create=a.createBuffer.bind(a);
  a.createBuffer=(...args)=>{
    const b=create(...args);allocations++;samples.push(b.getChannelData(0));return b;
  };
  S.volume=0;
  expect(!ydEffects.play(a,'spikes')&&!allocations,'muted mixer allocated a sample');
  S.volume=1;
  try{
    Math.random=()=>{throw Error('sound changed combat RNG')};
    for(const name of names){
      expect(ydEffects.play(a,name,false,false,now),name);
      expect(!ydEffects.play(a,name,false,false,now+.017),'double trigger '+name);
      now+=1.2;
      const data=samples.at(-1);
      expect(data&&data.length>=1040,name+' too short');
      bytes+=data.byteLength;
      let sum=0;
      for(const x of data){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
      const rms=Math.sqrt(sum/data.length);
      expect(rms>.018&&peak<.8&&Math.abs(data.at(-1))<.01,'invalid PCM '+name+' '+rms);
      floor=Math.min(floor,rms);
      for(const other of samples.slice(0,-1)){
        if(data.length===other.length)expect(data.some((x,i)=>x!==other[i]),'duplicate '+name);
      }
    }
    expect(ydEffects.play(a,'spikes',true,false,now)&&allocations===names.length,'buffer was not reused');
    expect(ydEffects.play(a,'go',false,false,now)&&ydEffects.play(a,'crit',false,false,now),'frame-perfect cue lost');
    expect(bytes<4*1024*1024,'bank memory');
  }finally{Math.random=oldRand}

  const burst=async fast=>{
    const a=new OfflineAudioContext(1,3*rate,rate);
    const oldSource=a.createBufferSource.bind(a),ends=[];
    let voices=0,n=0;
    a.createBufferSource=()=>{
      const src=oldSource(),start=src.start.bind(src);
      src.start=t=>{
        const active=ends.filter(e=>e>t).length;
        voices=Math.max(voices,active+1);n++;ends.push(t+src.buffer.duration/src.playbackRate.value);start(t);
      };
      return src;
    };
    for(let i=0;i<120;i++){
      const now=i/60;
      for(const name of ['powder','ogre','bell','bolt','trapdoor','shock','shatter','strike','guard','boots','coin'])
        ydEffects.play(a,name,i%3===0,fast,now);
      if(i===28)expect(ydEffects.play(a,'warn',false,fast,now),'lost timing warning');
      if(i===29)expect(ydEffects.play(a,'stolen',false,fast,now),'lost objective');
    }
    const audio=await a.startRendering();
    let max=0;for(const x of audio.getChannelData(0))max=Math.max(max,Math.abs(x));
    expect(voices<=8&&max<.96&&max>.05,'invalid burst '+max+' / '+voices);
    return {voices,n,max};
  };
  const normal=await burst(false),fast=await burst(true);
  expect(fast.n<normal.n,'fast playback not limited');

  // Exercise the real event entry points in a fresh, isolated expedition.
  const calls=[],oldSfx=sfx;
  actx=new OfflineAudioContext(1,rate*2,rate);
  S.music=0;S.volume=.6;
  try{
    sfx=(name,crit)=>{calls.push(name);return oldSfx(name,crit)};
    visibilityScene([7110,5,59]);
    const h=alive()[0];expect(h,'need a live hero');
    takeCrystal([h]);crystalReturns(h);
    combatSound('bellkeeper',true);
    for(const name of ['build','enlist','march','stolen','saved','bellkeeper'])expect(calls.includes(name),'missing event '+name);
    S.volume=0;
    expect(!sfx('warn'),'mute ignored');
    S.volume=1;
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    expect(!sfx('warn'),'hidden game played a cue');
    delete document.hidden;
  }finally{sfx=oldSfx}
  return {effects:names.length,bytes,peak,floor,normal,fast,calls:calls.length};
};
window.effectsReel=async()=>{
  // A scripted listening sequence, using exactly the in-game sample bank,
  // playback rates, mixer levels and voice limits. No music or speech.
  const rate=44100,a=new OfflineAudioContext(1,32*rate,rate);
  S.volume=1;
  const sheet=[
    [ .20,'unlock'],[ .87,'construct'],[1.69,'card'],[2.10,'coin'],[2.71,'build'],
    [3.04,'enlist'],[3.48,'improve'],[4.30,'march'],
    [5.24,'alarmplate'],[5.98,'pick'],[6.39,'released'],[6.81,'arrows'],[7.06,'guard'],
    [7.62,'spikes'],[8.03,'pendulum'],[8.56,'snare'],[8.99,'returngate'],
    [9.56,'web'],[9.94,'spider'],[10.33,'bats'],[10.78,'skeleton'],[11.11,'strike'],
    [11.53,'ogre'],[12.18,'tracker'],[12.65,'bellkeeper'],[13.47,'ghost'],
    [14.08,'mirror'],[14.58,'flood'],[15.03,'frost'],[15.58,'shatter'],
    [16.12,'oilslick'],[16.48,'fire'],[16.82,'blaze'],[17.45,'steam'],[17.92,'bolt'],
    [18.06,'shock'],[18.48,'spell'],[18.99,'drink'],[19.35,'toss'],[19.67,'powder'],
    [20.42,'warn'],[20.97,'go'],[21.12,'ok'],[21.51,'cage'],[21.94,'warn'],
    [22.39,'go'],[22.56,'crit'],[22.63,'trapdoor',true],[23.10,'chain'],[23.59,'treasure'],
    [24.32,'danger'],[25.08,'breach'],[25.79,'stolen'],[26.69,'boots'],[27.11,'boots'],
    [27.60,'relay'],[28.12,'boots'],[28.55,'archer'],[28.85,'fall'],[29.13,'saved'],
    [30.07,'held'],[30.94,'win']
  ];
  for(const [t,name,critical] of sheet)
    if(!ydEffects.play(a,name,!!critical,false,t))throw Error('missed cue '+name);
  const b=await a.startRendering(),wave=b.getChannelData(0);
  let peak=0,sum=0;
  const pcm=new DataView(new ArrayBuffer(2*wave.length));
  wave.forEach((v,i)=>{sum+=v*v;peak=Math.max(peak,Math.abs(v));pcm.setInt16(i*2,Math.round(v*32767),true)});
  if(!(peak>.1&&peak<.96&&sum>0))throw Error('invalid waveform');
  const bytes=new Uint8Array(pcm.buffer);
  let encoded='';
  for(let i=0;i<bytes.length;i+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
  return {encoded,rate,peak,rms:Math.sqrt(sum/wave.length),events:sheet.length};
};
"""
def test(output=None):
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(GAME.read_text().replace(HOOK, SETUP+CHECK+HOOK))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
        # Keep the live title conductor out of the offline render graph.
        page.add_init_script("localStorage.setItem('yatd12-settings',JSON.stringify({music:0}))")
        page.add_init_script('window.requestAnimationFrame=()=>0')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(file.as_uri())
        print(page.evaluate('testEffects()'),flush=True)
        if output:
            result=page.evaluate('effectsReel()')
            with wave.open(str(output),'wb') as audio:
                audio.setparams((1,2,result['rate'],0,'NONE','NONE'))
                audio.writeframes(base64.b64decode(result.pop('encoded')))
            print(result)
        assert not errors,errors
        browser.close()
if __name__=='__main__':test(*sys.argv[1:])
