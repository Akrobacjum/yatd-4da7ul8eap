"""Static portraits retain each solid pixel of the in-game sprite at native scale."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.testPortraits=()=>{
  const canvas=document.createElement('canvas'),source=canvas.getContext('2d',{willReadFrequently:true});
  canvas.width=128;canvas.height=98;
  const stamp=c=>{
    const w=c.width,h=c.height,buf=c.getContext('2d').getImageData(0,0,w,h).data;
    let left=w,top=h,right=0,bottom=0,n=0;
    for(let i=3;i<buf.length;i+=4)if(buf[i]===255){
      const x=(i>>2)%w,y=Math.floor((i>>2)/w);
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);n++;
    }
    if(!n)throw Error('Empty frame');
    // Omit empty padding, keep all colour values and silhouette pixels.
    let hash=0;
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      const i=(y*w+x)*4;
      const pixel=buf[i+3]===255?0x1000000+buf[i]*65536+buf[i+1]*256+buf[i+2]:0;
      hash=(Math.imul(hash,31)+pixel)|0;
    }
    return [n,right-left,bottom-top,hash].join('/');
  };
  let checked=0;
  function compare(type,opts,panel){
    source.clearRect(0,0,canvas.width,canvas.height);
    ydActor(source,type,64,98,66,1,opts);
    const a=stamp(canvas),b=stamp(panel);
    if(a!==b)throw Error('Portrait cropped or resampled '+JSON.stringify([type,opts,a,b]));
    checked++;
  }
  for(const type of Object.keys(MONSTERS)){
    compare(type,{pose:'idle',seed:ART.hash(type),t:.35,light:1},ydProjectIcon(type));
    for(const [level,branch] of [[1,'A'],[2,'A'],[3,'A'],[3,'B']])for(let x=0;x<8;x++){
      const item={type,x,y:0};
      compare(type,{pose:'idle',seed:ydMonsterSeed(item),t:.25,light:.86,level,branch},ydLevelPreview(item,level,branch));
    }
  }
  for(const type of Object.keys(HEROES))for(const level of [1,10,20])for(const seed of [0,1,2,3]){
    for (const [actionCue,pose] of [['','idle'],['strike','attack'],['repair','work'],['cast','cast'],['drink','eat'],['','carry']]){
      const inv=[{type:'weapon',r:4},{type:'armor',r:4}],boss=level===20?'final':'',crystal=pose==='carry';
      const h={type,inv,id:seed,lvl:level,boss,crystal,actionCue,cueUntil:fl.time+1};
      compare(type,{seed,level,boss,inv,t:.8,pose,light:.87,crystal},ydPortrait(h));
    }
  }
  for(const {id} of YD_STOCK){
    const c=ydProjectIcon(id);
    if(c.width!==YD_PORTRAIT_SIDE||c.height!==YD_PORTRAIT_SIDE)throw Error('Frame size '+id);
    stamp(c);
  }
  return {checked,projects:YD_STOCK.length};
}
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'index.html'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,INSPECT+HOOK),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    p=browser.new_page()
    p.route('https://**',lambda route:route.abort())
    p.goto(path.as_uri())
    print(p.evaluate('testPortraits()'))
    browser.close()
