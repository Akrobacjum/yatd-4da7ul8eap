"""Render four visual styles of one heart chamber and the beat cycle."""
import base64,tempfile,os,sys,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('YATD_REVIEW',tempfile.mkdtemp()))
OUT.mkdir(exist_ok=True,parents=True)
hook='  // An example dungeon sits behind'
install=r"""
window.hearts=(time,film=false)=>{
  const W=film?960:740,H=film?610:548;
  const plate=document.createElement('canvas'); plate.width=film?W:W*2+40;plate.height=film?H:H*2+103;
  const g=plate.getContext('2d');g.fillStyle='#050810';g.fillRect(0,0,plate.width,plate.height);
  const label=(txt,x,y,size,color,align='left')=>{g.fillStyle=color;g.textAlign=align;g.font='bold '+size+'px "Alegreya Sans",sans-serif';g.fillText(txt,x,y);};
  if(!film){label('Komnata serca',40,55,39,'#eddeca');label('YOU ARE THE DUNGEON   /   N',plate.width-43,53,22,'#bea17d','right')}
  drawRoomTypeNames=drawRoomLabels=drawHeartLabel=()=>{};
  fl.items.clear();fl.objects.clear();fl.doors.clear();run.tut=-1;fl.breach=null;fl.phase='build';selected=null;
  fl.heart={x:10,y:10,room:0};fl.ent={x:-90,y:-90};
  const R=fl.rooms[0];fl.rooms=[R];R.doors=[];R.tiles=[];R.x0=8;R.y0=8;R.x1=12;R.y1=12;
  fl.roomAt.fill(-1);fl.tiles.fill(ROCK);
  for(let y=7;y<=13;y++)for(let x=7;x<=13;x++){
    let i=y*WW+x;if(x===7||x===13||y===7||y===13) fl.tiles[i]=WALL;
    else {fl.tiles[i]=FLOOR;fl.roomAt[i]=0;R.tiles.push([x,y]);}
  }
  realNow=time;
  for(let k=0;k<(film?1:4);k++) {
    fl.tiles=fl.tiles.slice();R.rk=null;R.rt=null;R.cx=1;R.cy=0;
    while(ydInterior(R,new Set()).v!==k)R.cx++;
    let n=0;do {run.id='review'+n++}while(ydVeinStyle(R)!==k);
    const T=cam.s=film?91:67;setPitchNow(32);VIEW.to=32;
    cam.ox=vX(10.5,10.5)*T-600;cam.oy=vY(10.5,10.5,0)*T-400; OX=OY=0;DPR=1;
    const temp=document.createElement('canvas');temp.width=1200;temp.height=750;ctx=rc=temp.getContext('2d');
    ctx.fillStyle='#080b13';ctx.fillRect(0,0,1200,750);drawWorld(T);
    const x=(k%2)*W+24,y=Math.floor(k/2)*H+82;
    if(film)g.drawImage(temp,600-W/2,376-H/2,W,H,0,0,W,H);
    else {
      g.drawImage(temp,600-W/2+4,376-(H-56)/2,W-8,H-56,x,y,W-8,H-56);
      label('N'+(k+1),x+12,y+H-25,24,'#c69464');label(['Tętnice','Ciernie','Żebra','Kryształowa sieć'][k],x+58,y+H-25,25,'#ede2d5');
    }
  }
  return plate.toDataURL();
};
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'preview.html';path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(hook,install+hook),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1200,height=750),locale='pl-PL')
 p.on('pageerror',lambda e: print(e.stack,flush=True));p.goto(path.as_uri());p.evaluate('document.fonts.ready')
 def frame(t,film):return base64.b64decode(p.evaluate('([a,b])=>hearts(a,b)',[t,film]).split(',')[1])
 (OUT/'YATD-N-Komnata.png').write_bytes(frame(.32,False))
 if '--video' in sys.argv:
  pr=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','png','-framerate','20','-i','-','-an','-vcodec','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'YATD-N-Puls.mp4')],stdin=subprocess.PIPE)
  for n in range(90):pr.stdin.write(frame(n/20,True))
  pr.stdin.close();assert pr.wait()==0
 b.close()
