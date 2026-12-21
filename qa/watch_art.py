"""Check guard and trap art in every branch, cabinet and build icon.
Set YATD_WATCH_FRAMES to output an optional 4-second animation at 16 fps.
"""
import base64
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.watchSheet=async frames=>{
  await Promise.all(['bold 22px "Alegreya Sans"','600 54px "Grenze Gotisch"','25px "Jersey 10"'].map(f=>document.fonts.load(f)));
  const types=['bellkeeper','tracker','alarmplate','returngate'];
  const branches=[[1,''],[2,''],[3,'A'],[3,'B']];
  const canvas=document.createElement('canvas'),s=document.createElement('canvas');
  s.width=s.height=96;
  const g=s.getContext('2d',{willReadFrequently:true}),icons=new Set();
  for(const t of types){
    if(!ART.has(t)||!ART.tileCanvas(t)||!ISO_ART[t])throw Error('Missing art for '+t);
    g.clearRect(0,0,96,96);
    if(!ydExhibit(g,t,48,48,92)||!g.getImageData(0,0,96,96).data.some(x=>x))throw Error('Empty miniature '+t);
    icons.add(s.toDataURL());icons.add(ART.tileCanvas(t).toDataURL());
    if(TRAPS[t])for(const [rank,branch] of branches){
      const image=new Image();image.src=ydTrapPreview(t,rank,branch);
      await image.decode();
      if(image.naturalWidth!==128||image.naturalHeight!==128)throw Error('Missing upgrade preview for '+t);
    }
  }
  if(icons.size!==8)throw Error('Repeated art in build bar or cabinet');
  const r=fl.rooms.find(a=>a.kind==='room'&&tileAt(a.x0,a.y0-1)===WALL);
  const x=r.x0,y=r.y0,d={closedUntil:0};
  fl.doors.set(key(x,y),d);
  canvas.width=1280;canvas.height=960;
  ctx=canvas.getContext('2d',{willReadFrequently:true});DPR=1;OX=0;OY=0;fl.phase='raid';
  const txt=(s,x,y,size,color,align='left',font='"Alegreya Sans"',weight=700,w=300)=>{
    ctx.textAlign=align;ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+font;
    ctx.fillText(s,x,y,w);
  };
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const warm='#e2b574',pale='#bdc6d6',white='#f3e6cf';
  const seen=types.map(()=>branches.map(()=>new Set())),out=[];
  for(const frame of frames){
    const t=frame/16;
    fl.time=realNow=t;
    rect(0,0,1280,960,'#090d14');
    txt('YOU ARE THE DUNGEON',43,42,21,warm);
    txt('Straż lochu',41,97,57,white,'left','"Grenze Gotisch"',600);
    const stage=t<.75?0:t<1.6?1:t<2.6?2:t<3.45?3:4;
    txt(['Na posterunku','Na alarm','W pościgu','W zwarciu','Po walce'][stage],1230,91,32,warm,'right');
    for(let i=0;i<4;i++){
      txt(['I','II','III  A','III  B'][i],398+234*i,139,23,i<2?pale:warm,'center');
    }
    rect(32,154,1216,2,'#48372b');
    for(const [row,id] of types.entries()){
      const top=163+row*193;
      rect(32,top,1216,189,row%2?'#10151f':'#161d29');
      txt(ITEMS[id].name,55,top+86,27,white,'left','"Alegreya Sans"',700,216);
      const note=['Wzywa pomoc','Tropi nosiciela','Podnosi alarm','Odcina eskortę'][row];
      txt(note,55,top+117,21,pale,'left','"Alegreya Sans"',400);
      for(const [i,[rank,branch]] of branches.entries()){
        const center=398+i*234,feet=top+148;
        const it={x,y,type:id,lvl:rank,branch,anim:0,cd:0,uses:0};
        const T=id==='returngate'?87:id==='alarmplate'?105:90;
        const T0=MONSTERS[id]?feet:top+(id==='alarmplate'?99:129);
        Object.assign(cam,{s:T,ox:0,oy:0});
        const p=W2S(x+.5,y+.5,0);
        cam.ox=p[0]-center;cam.oy=p[1]-T0;
        ctx.save();screenT();ctx.beginPath();ctx.rect(center-112,top,224,160);ctx.clip();
        if(MONSTERS[id]){
          const pose=(row?['idle','work','run','attack','sit']:['idle','cast','run','attack','cheer'])[stage];
          const progress=stage===1?(t-.75)/.85:stage===3?(t-2.6)/.85:undefined;
          ctx.beginPath();ctx.ellipse(center,feet-1,59,9,0,0,2*Math.PI);
          ctx.fillStyle='#070910';ctx.fill();
          ydActor(ctx,id,center,feet,row?124:110,1,{pose,t,progress,level:rank,branch,seed:row?0:3,light:.93});
        }else{
          const trigger=id==='alarmplate'?.75:2.55;
          it.anim=t>=trigger?Math.max(0,.8-t+trigger):0;
          it.cd=t>trigger?9:0;
          d.closedUntil=t>=2.55?4:0;
          isoBox(x+.5,y+.5,.98,.98,.048,'#333846','#222630','#1d202a',-.048);
          ISO_ART[id](it,x+.5,y+.5,T);
        }
        ctx.restore();
        const data=ctx.getImageData(center-90,top,180,159).data;
        let checksum=0;
        for(let k=0;k<data.length;k+=4)checksum=(Math.imul(checksum,31)+data[k]+data[k+1]*13+data[k+2]*19)>>>0;
        seen[row][i].add(checksum);
        if(rank===3)txt((branch==='B'?TRAITS_B:TRAITS)[id][0],center,top+178,20,pale,'center','"Alegreya Sans"',700,219);
      }
    }
    out.push(canvas.toDataURL('image/png').split(',')[1]);
  }
  const counts=seen.map(row=>row.map(set=>set.size));
  if(counts.some(row=>row.some(n=>n<3)))throw Error('Static prop or animation '+JSON.stringify(counts));
  return {counts,out};
};
"""


def main():
    directory = os.getenv('YATD_WATCH_FRAMES')
    frames = list(range(64)) if directory else [0, 19, 34, 46, 60]
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path = Path(work) / 'watch.html'
        path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
        page = browser.new_page(locale='pl-PL')
        errors = []
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(path.as_uri())
        data = page.evaluate('frames=>window.watchSheet(frames)', frames)
        assert not errors,errors
        print('Distinct frames per tier',data['counts'])
        result = Path(tempfile.gettempdir()) / 'watch-art.png'
        result.write_bytes(base64.b64decode(data['out'][frames.index(19)]))
        if directory:
            Path(directory).mkdir(parents=True,exist_ok=True)
            for i, png in zip(frames,data['out']):
                (Path(directory)/f'{i:03}.png').write_bytes(base64.b64decode(png))
        print(result)
        browser.close()


if __name__ == '__main__':
    main()
