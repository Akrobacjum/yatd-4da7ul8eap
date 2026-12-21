"""Check class and rank across animation poses, including portraits and bosses.
Build first. Optionally pass a PNG filename to export a Polish comparison sheet.
"""
import base64
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testRanks = sheet => {
  const ranks=TIERS.map(t=>t.min);
  const variants=ranks.map(level=>({level})).concat([{level:6,boss:'champion'},{level:6,boss:'final'}]);
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  c.width=128;c.height=98;
  const inv=[{type:'weapon',r:2},{type:'armor',r:2}];
  const draw=(type,opts,pose,size=66)=>{
    g.clearRect(0,0,128,98);
    ydActor(g,type,64,98,size,1,{seed:1,team:1,inv,pose,frameIndex:0,progress:.72,...opts});
    return new Uint32Array(g.getImageData(0,0,128,98).data.buffer);
  };
  const diff=(a,b)=>a.reduce((n,k,i)=>n+(k!==b[i]),0);
  const result={classes:Object.keys(HEROES).length,renders:0,minChanged:Infinity,minChangedSmall:Infinity};
  for(const type of Object.keys(HEROES)){
    for(const pose of ['idle','run','attack','haul','fallen']){
      for(const size of [66,32]){
        const pics=variants.map(o=>draw(type,o,pose,size));
        for(let i=0;i<pics.length;i++){
          for(let j=0;j<i;j++){
            const d=diff(pics[i],pics[j]),key=size===66?'minChanged':'minChangedSmall';
            if(d<(size===66?95:20))throw Error([type,pose,size,i,j,d]);
            result[key]=Math.min(result[key],d);
          }
          if(diff(pics[i],draw(type,variants[i],pose,size)))throw Error('cache '+type);
          result.renders+=2;
        }
      }
    }
    const h={type,nm:'test',id:1,state:'wait',hp:50,max:50,lvl:6,inv};
    const portrait=()=>ydPortrait(h).toDataURL();
    const seen=new Set();
    for(const boss of ['', 'final','champion']){
      h.boss=boss;
      if(ydHeroArt(h,{x:fl.heart.x,y:fl.heart.y},{}).boss!==boss)throw Error('hero '+type);
      seen.add(portrait());
    }
    if(seen.size!==3)throw Error('portrait '+type);
  }
  if(!sheet)return result;
  const art=document.createElement('canvas'),ctx=art.getContext('2d');
  const W=art.width=2080,H=art.height=2300;
  ctx.fillStyle='#0b0d16';ctx.fillRect(0,0,W,H);
  function label(x,y,s,size,col,align='left',face='Alegreya Sans'){
    ctx.fillStyle=col;ctx.textAlign=align;ctx.font='700 '+size+'px "'+face+'"';ctx.fillText(s,x,y);
  }
  label(58,85,'Dungeon Overlord',76,'#e1ba76','left','GrenzeGotisch');
  label(W-58,60,'BOHATEROWIE   /   KLASY I RANGI',34,'#f4e3bf','right');
  label(W-58,98,'Ta sama zbroja i broń w całym rzędzie. Ostatnie dwie kolumny pokazują bossów na poziomie 6.',25,'#aba8b9','right');
  ctx.fillStyle='#806040';ctx.fillRect(58,123,W-116,2);
  const names=['Nowicjusz','Weteran','Elita','Mistrz','Legenda','Mit','Czempion','Przepowiednia'];
  const rows=Object.keys(HEROES);
  for(let i=0;i<8;i++){
    const x=346+224*i,opt=variants[i],col=TIERS[i]?.color||(i===6?'#88c7f5':'#e2af6c');
    label(x,179,names[i],30,col,'center');
    label(x,212,'POZ. '+opt.level,22,'#acacbe','center');
    for(let j=0;j<rows.length;j++){
      const type=rows[j],y=234+j*203;
      ctx.fillStyle=(j+i)%2?'#171924':'#131520';
      ctx.fillRect(x-110,y,220,199);
      const bg=ctx.createRadialGradient(x,y+94,0,x,y+94,108);
      bg.addColorStop(0,'#383342');bg.addColorStop(1,'#38334200');
      ctx.fillStyle=bg;ctx.fillRect(x-110,y,220,199);
      ctx.fillStyle='#0b0913';ctx.beginPath();ctx.ellipse(x,y+179,58,8,0,0,Math.PI*2);ctx.fill();
      if(!i)label(50,y+110,HEROES[type].name[0],29,'#ddc69e');
      ydActor(ctx,type,x+6,y+183,132,1,{seed:j,team:1,inv,pose:'idle',frameIndex:0,light:.65,...opt});
    }
  }
  result.sheet=art.toDataURL();return result;
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'heroes.html'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(path.as_uri())
    page.evaluate("Promise.all([document.fonts.load('700 36px GrenzeGotisch'),document.fonts.load('700 19px Alegreya Sans')])")
    result=page.evaluate('sheet=>testRanks(sheet)',len(sys.argv)>1)
    if 'sheet' in result:
        Path(sys.argv[1]).write_bytes(base64.b64decode(result.pop('sheet').split(',')[1]))
    print(result)
    assert not errors,errors
    browser.close()
