"""Render furnishings and the heart at fixed camera and time, across upgrades."""
from pathlib import Path
import tempfile, os, base64
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.fittingTest=()=>{
 const board=document.createElement('canvas'),g=board.getContext('2d',{willReadFrequently:true});
 const labels=['Beczka','Skrzynia','Posąg','Regał','Monety','Mikstura','Ekwipunek','Relikwia','Przeklęty łup','Serce'];
 const types=['barrel','crate','statue','shelf','loot','lpotion','loot2','loot3','lcursed','heart'];
 const cols=[0,1,2,3,4,6],row=178;
 board.width=1480;board.height=179+row*types.length;
 const text=(x,y,n,s,c='#ebdebf')=>{g.fillStyle=c;g.font='bold '+s+'px "Alegreya Sans",sans-serif';g.fillText(n,x,y)};
 g.fillStyle='#080b12';g.fillRect(0,0,board.width,board.height);
 text(38,59,'Wyposażenie lochu i rozwój serca',40);
 text(1130,52,'DUNGEON OVERLORD   /   V',22,'#bb966a');
 text(40,97,'Meble i łupy zmieniają się wraz z komnatą. Ostatni rząd pokazuje poziom samego serca.',22,'#acb8c2');
 const R=fl.rooms.find(r=>r.kind==='room'),x=R.x0,y=R.y0;
 run.id='art-sample';fl.phase='build';fl.heart={x,y,room:R.id};fl.party.carrierId=-1;
 run.crystals=3;run.maxCrystals=3;run.famLv={};realNow=.36;DPR=1;OX=OY=0;setPitchNow(32);
 wallSetup();ydPrepareLights(90);
 // Finished models at once, not the coarse ones that stand in on the map.
 const cast=ydCast;ydCast=(name,tile,pitch)=>cast(name,tile,pitch);
 const src=document.createElement('canvas');src.width=188;src.height=168;
 ctx=src.getContext('2d',{willReadFrequently:true});
 function draw(i,n,f=0){
   R.lvl=n;run.heartLv=n;run.famLv.treasure=f;
   const o={kind:types[i],x,y},it={x,y,type:types[i],lvl:1,gold:1};
   const T=cam.s=i===9?72:94;
   cam.ox=vX(x+.5,y+.5)*T-94;cam.oy=vY(x+.5,y+.5,0)*T-(i===2||i===3||i===9?126:111);
   ctx.save();screenT();ctx.fillStyle='#121723';ctx.fillRect(0,0,188,168);
   isoBox(x+.5,y+.5,.98,.98,.045,'#333846','#222630','#1d202a',-.045);
   if(i<4)drawObjectIso(o,T);
   else if(i===9)drawHeartIso(T);
   else{ctx.save();floorT(.01);ydRankInlay(it,T);ctx.restore();drawItemUp(it,T)}
   ctx.restore();return ctx.getImageData(0,0,188,168).data;
 }
 for(let j=0;j<cols.length;j++)text(267+j*200,146,'Poziom '+cols[j],23,'#d0ac72');
 let checked=0;
 types.forEach((type,i)=>{
  const prior=[];text(38,247+i*row,'V'+(i+1),22,'#c19862');text(38,282+i*row,labels[i],26);
  for(const [j,n] of cols.entries()){
   const pic=draw(i,n);
   if(prior.some(q=>!q.some((v,k)=>v!==pic[k])))throw Error(type+' repeated level '+n);
   if(type==='lpotion'&&n===0){
     let red=0,cross=0;
     for(let y=60;y<130;y++)for(let x=60;x<128;x++){
       const [r,g,b]=pic.slice((y*src.width+x)*4);
       if(r>110&&r>g*2&&r>b*2)red++;
       if(r>200&&g>180&&b>140)cross++;
     }
     if(red<120||cross<12)
       throw Error('Potion must show the red flask with an ivory cross');
   }
   prior.push(pic);g.drawImage(src,219+j*200,162+i*row);checked++;
  }
  if(i>=4&&i<9){
   const family=new Set();for(let j=0;j<=5;j++){draw(i,1,j);family.add(src.toDataURL());checked++}
   if(family.size!==6)throw Error(type+' family ranks overlap');
  }
 });
 const seals=new Set();
 for(let n=0;n<40;n++){run.heartLv=n;seals.add(ydVeins(R).sig)}
 if(seals.size!==40)throw Error('Heart floor did not invalidate');
 return [checked,board.toDataURL()];
};
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'fixture.html';path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(locale='pl-PL')
 errors=[];p.on('pageerror',lambda e: errors.append(e.stack))
 p.goto(path.as_uri());p.evaluate('document.fonts.ready')
 n,data=p.evaluate('fittingTest()')
 assert not errors,errors[:2]
 out=Path(tempfile.gettempdir())/'fittings.png';out.write_bytes(base64.b64decode(data.split(',')[1]))
 print('PASS',n,'renders, 40 heart levels',out)
 b.close()
