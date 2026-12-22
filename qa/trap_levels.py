"""Render and compare all real trap branches and room-dependent building tiers.
Run python build.py, then CHROMIUM=/path/to/chromium python qa/trap_levels.py.
"""
import base64
import json
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = "  // An example dungeon sits behind"
TEST = r"""
window.tierSheet=async buildings=>{
  await Promise.all(['bold 22px "Alegreya Sans"','54px "Grenze Gotisch"','25px "Jersey 10"'].map(f=>document.fonts.load(f)));
  const c=document.createElement('canvas'), types=buildings?[...Object.keys(BUILDINGS),'bait']:Object.keys(TRAPS);
  const versions=buildings?['I','II','III']:['I','II','III A','III B'];
  const w=buildings?246:174,rowHeight=buildings?213:182,columns=buildings?1:2,cellWidth=buildings?1030:912;
  const rows=Math.ceil(types.length/columns);
  c.width=columns*cellWidth+64; c.height=192+rowHeight*rows;
  ctx=c.getContext('2d',{willReadFrequently:true});DPR=1;OX=0;OY=0;realNow=.36;fl.phase='build';
  const r=fl.rooms.find(a=>a.kind==='room'&&tileAt(a.x0,a.y0-1)===WALL);
  if(!r)throw Error('Missing fixture room');
  const x=r.x0,y=r.y0;
  const txt=(x,y,s,k,col,center=false,font='"Alegreya Sans"',weight=400)=>{
    ctx.font=weight+' '+k+'px '+font;ctx.fillStyle=col;ctx.textAlign=center?'center':'left';ctx.textBaseline='alphabetic';ctx.fillText(s,x,y);
  };
  const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  const warm='#d9ad70',white='#ebe5d6',pale='#b4c2cf',mid='#252c37';
  rect(0,0,c.width,c.height,'#080c12');
  txt(45,36,'DUNGEON OVERLORD',21,warm,false,'"Alegreya Sans"',700);
  txt(44,94,buildings?'Budowle i przynęta':'Pułapki',55,white,false,'"Grenze Gotisch"',600);
  txt(buildings?526:320,84,buildings?'Wygląd zależy od poziomu pomieszczenia.':'Trzeci poziom ma dwie ścieżki rozwoju. Nazwy specjalizacji znajdziesz pod modelami.',21,pale);
  const thumbnails={};
  let count=0;
  for(let col=0;col<columns;col++){
    const left=44+col*cellWidth;
    for(const [j,label] of versions.entries()){
      txt(left+202+w*(j+.5),144,'Poziom '+label,24,j<2?pale:warm,true,'"Alegreya Sans"',700);
    }
  }
  for(const [i,t] of types.entries()){
    const col=Math.floor(i/rows),row=i%rows,left=44+col*cellWidth,top=160+row*rowHeight;
    rect(left,top,cellWidth-23,rowHeight-4,row%2?'#101521':'#171c27');
    rect(left,top,cellWidth-23,1,mid);
    txt(left+15,top+41,(buildings?'B':'P')+String(i+1).padStart(2,'0'),26,warm,false,'"Jersey 10"');
    txt(left+15,top+89,ITEMS[t].name,ITEMS[t].name.length>15?19:22,white,false,'"Alegreya Sans"',700);
    txt(left+15,top+118,t,18,pale);
    const buffers=[];
    for(const [j,label] of versions.entries()){
      const rank=Math.min(3,j+1),B=j===3;
      r.lvl=rank-1;
      const T=t==='cage'?47:buildings?({brokenbanner:86,signpost:98}[t]||106):ITEMS[t].slot==='door'||WALL_3D[t]?75:88;
      const ox=left+202+w*(j+.5),oy=top+(buildings?134:t==='cage'?142:104);
      const it={x,y:WALL_3D[t]?y-1:y,type:t,lvl:buildings?1:rank,branch:B?'B':'A',anim:0,cd:0,uses:0};
      const o={kind:'crate',x,y};
      fl.doors.set(key(x,y),{closedUntil:0});
      fl.objects.set(key(x,y),o);
      Object.assign(cam,{s:T,ox:0,oy:0});
      const p=W2S(x+.5,y+.5,0);
      cam.ox=p[0]-ox;cam.oy=p[1]-oy;
      ctx.save();ctx.beginPath();ctx.rect(ox-w/2,top,w,rowHeight-24);ctx.clip();
      screenT();
      isoBox(x+.5,y+.5,.98,.98,.048,'#333846','#222630','#1d202a',-.048);
      if(TOP_ART[t]) {
        floorT(0);TOP_ART[t](it,T,x*T,y*T,T);
        if(t==='cage'){screenT();ISO_ART.cage(it,x+.5,y+.5,T);cageFront(it,T);}
      }else if(WALL_3D[t]) {
        wallHeights()[it.y*WW+it.x]=1.01;
        const K=wallKit(it,{face:[0,1]});
        K.box(0,1,.05,1,-.058,-.01,['#424550','#272b36','#191c26']);
        WALL_3D[t](K,it,false,T);
      }else if(ISO_ART[t]) {
        if(['musicbox','powder','mimic','bell'].includes(t))drawObjectIso(o,T);
        ISO_ART[t](it,x+.5,y+.5,T);
      }else throw Error('missing '+t);
      ctx.restore();
      const pixels=ctx.getImageData(ox-w/2,top,w,rowHeight-24).data;
      for(const other of buffers) {
        let diff=0;
        for(let k=0;k<pixels.length;k+=4)
          if(Math.abs(pixels[k]-other[k])+Math.abs(pixels[k+1]-other[k+1])+Math.abs(pixels[k+2]-other[k+2])>30) diff++;
        if(diff<40)throw Error('Insufficient model change '+t+' '+label+' '+diff);
      }
      buffers.push(pixels);
      // Capture before the caption is painted, excluding the row background.
      const thumb=document.createElement('canvas'),g=thumb.getContext('2d');
      thumb.width=thumb.height=128;
      const side=buildings?187:154;
      g.drawImage(c,ox-side/2,top+1,side,side,0,0,128,128);
      thumbnails[t+rank+(B?'B':'A')]=thumb.toDataURL('image/webp',.94);
      if(!buildings&&rank===3){
        const name=(B?TRAITS_B:TRAITS)[t][0];
        txt(ox,top+167,name,name.length>20?14:17,pale,true);
      }
      count++;
    }
  }
  return {count,image:c.toDataURL(),thumbnails};
};
"""


def main():
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    assert HOOK in html
    thumbnails = {}
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        uri = Path(work) / 'levels.html'
        uri.write_text(html.replace(HOOK, TEST + HOOK), encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox'])
        for buildings, name in [(False, 'trap-levels.png'), (True, 'building-levels.png')]:
            page = browser.new_page(locale='pl-PL')
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(uri.as_uri())
            result = page.evaluate('b=>window.tierSheet(b)', buildings)
            thumbnails.update(result['thumbnails'])
            assert not errors, errors[:2]
            target = Path(tempfile.gettempdir()) / name
            target.write_bytes(base64.b64decode(result['image'].split(',')[1]))
            print(target, result['count'])
            page.close()
        browser.close()
    if os.getenv('TRAP_THUMBS'):
        target = Path(os.environ['TRAP_THUMBS'])
        target.write_text(
            '// Generated by qa/trap_levels.py using TRAP_THUMBS.\n'
            'const ydTrapThumbs=' + json.dumps(thumbnails,separators=(',',':')) + ';\n'
            'function ydTrapPreview(type,lvl=1,branch="A"){\n'
            '  return ydTrapThumbs[type+lvl+(lvl===3&&branch==="B"?"B":"A")]||"";\n'
            '}\n', encoding='utf8')


if __name__ == '__main__':
    main()
