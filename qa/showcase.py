"""Reproducible contact sheets and motion tests with the game renderer."""
from pathlib import Path
import tempfile, os, sys, base64, subprocess
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get('YATD_REVIEW',tempfile.mkdtemp()))
OUT.mkdir(exist_ok=True,parents=True)
hook='  // An example dungeon sits behind'
install=r"""
window.review=(id,t=0)=>{
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 const film=id==='J', gear=id==='I', monsters=id==='H';
 const cols=film?4:gear?4:monsters?6:5, rows=film?2:gear?3:monsters?3:2;
 const cw=film?300:gear?305:monsters?231:248, ch=film?300:gear?248:monsters?248:275;
 const order=Object.keys(monsters?MONSTERS:HEROES);
 const motions=['walk','block','archery','cast','drink','steal','haul','eat'];
 const captions=['Marsz','Blok','Strzał','Czar','Mikstura','Przejęcie','Ucieczka z łupem','Posiłek'];
 const tools=[[],[{type:'weapon',r:4},{type:'armor',r:2}],[{type:'weapon',r:5},{type:'armor',r:5},{type:'boots',r:2},{type:'amulet'}],[{type:'lantern'},{type:'potion'},{type:'potion'},{type:'crowbar'}]];
 canvas.width=cw*cols+32;canvas.height=ch*rows+96;
 g.fillStyle='#070b12';g.fillRect(0,0,canvas.width,canvas.height);
 function txt(s,x,y,font,c='#ebdbbf',align='left'){g.font=font;g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y)}
 txt(({G:'Bohaterowie',H:'Mieszkańcy lochu',I:'Zmiany ekwipunku',J:'Ruch i reakcje'})[id],30,53,'600 40px "Grenze Gotisch"');
 txt('YOU ARE THE DUNGEON     /     '+id,canvas.width-30,47,'700 17px "Alegreya Sans"','#c79e6c','right');
 for(let i=0;i<cols*rows;i++){
   const j=i%cols,k=Math.floor(i/cols),x=16+j*cw,y=76+k*ch;
   const type=film?['warrior','paladin','ranger','mage','priest','thief','thief','goblin'][i]:gear?['ranger','mage','barbarian'][k]:order[i];
   if(!type)continue;
   const bx=x+cw*.5,by=y+ch-54;
   const spot=g.createRadialGradient(bx,by-57,1,bx,by-68,ch*.77);
   spot.addColorStop(0,'#262934');spot.addColorStop(1,'#0b111c');
   g.fillStyle=spot;g.fillRect(x+5,y+5,cw-10,ch-10);
   g.fillStyle='#0c101b';g.beginPath();g.ellipse(bx,by,54,9,0,0,Math.PI*2);g.fill();
   let pose=film?motions[i]:'idle',u=t%1.8/1.8;
   if(film&&[1,2,3,4].includes(i)&&u>.72)pose='idle';
   const px=film&&[0,6].includes(i)?bx+((t%3)/3-.5)*95:bx;
   ydActor(g,type,px,by,film?171:gear?144:monsters?131:152,1,{seed:gear?k:film&&i===6?5:i,t:t+.2,female:gear?k===1:i%2===0&&i!==6,pose,light:.59,inv:gear?tools[j]:[],progress:film&&[1,2,3,4].includes(i)?u/.72:undefined});
   const label=film?captions[i]:gear?['Podstawowy','Broń i pancerz','Pełna zbroja','Zapasy i latarnia'][j]:monsters?ITEMS[type].name:HEROES[type].name[i%2===0&&i!==6?1:0];
   txt(id+(i+1),x+18,y+32,'700 18px "Alegreya Sans"','#c19b68');
   txt(label,bx,by+33,'700 22px "Alegreya Sans"','#eadfc9','center');
 }
 return canvas.toDataURL();
};
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'preview.html';path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(hook,install+hook),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
 p=b.new_page(locale='pl-PL');p.goto(path.as_uri());p.evaluate('document.fonts.ready')
 def frame(letter,t=0):
  return base64.b64decode(p.evaluate('([a,b])=>review(a,b)',[letter,t]).split(',')[1])
 for letter in 'GHIJ':
  (OUT/f'YATD-{letter}.png').write_bytes(frame(letter,.41))
 if '--video' in sys.argv:
  pr=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','png','-framerate','20','-i','-','-an','-vcodec','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'YATD-J.mp4')],stdin=subprocess.PIPE)
  for n in range(180):pr.stdin.write(frame('J',n/20))
  pr.stdin.close();assert pr.wait()==0
 b.close()
