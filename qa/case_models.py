"""Bake the playable dungeon fittings with transparent backgrounds for the office.
CHROMIUM=/path/to/chromium python qa/case_models.py [--write] after python build.py.
"""
import base64, json, os, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
ART=r"""
window.models=()=>{
 const ids=['gallery','vault'].flatMap(k=>ydExhibitionRooms(k).flatMap(r=>r.items));
 const r=fl.rooms.find(a=>a.kind==='room'&&tileAt(a.x0,a.y0-1)===WALL);
 const x=r.x0,y=r.y0,o={kind:'crate',x,y}, d=88;
 const sheet=document.createElement('canvas'),s=sheet.getContext('2d');
 sheet.width=d*7;sheet.height=d*Math.ceil(ids.length/7);
 const c=document.createElement('canvas');c.width=c.height=d;
 ctx=c.getContext('2d',{willReadFrequently:true});DPR=1;OX=0;OY=0;realNow=.36;fl.phase='build';r.lvl=0;
 fl.doors.set(key(x,y),{closedUntil:0});fl.objects.set(key(x,y),o);
 const check=[];
 for(const [i,t] of ids.entries()){
   const wall=!!WALL_3D[t],door=ITEMS[t].slot==='door';
   const T=({lpotion:103,loot3:93,loot2:80,lcursed:80,loot:78,shackles:51,rune:54,howl:60,acid:72,altar:65})[t]||(door?43:wall?48:52);
   const it={x,y:wall?y-1:y,type:t,lvl:1,branch:'A',anim:0,cd:0,uses:0};
   Object.assign(cam,{s:T,ox:0,oy:0});
   const p=W2S(x+.5,y+.5,0);
   cam.ox=p[0]-44;cam.oy=p[1]-58;
   ctx.save();screenT();ctx.clearRect(0,0,d,d);
   if(TOP_ART[t]){floorT(0);TOP_ART[t](it,T,x*T,y*T,T)}
   else if(wall){
     wallHeights()[it.y*WW+it.x]=1.01;
     const K=wallKit(it,{face:[0,1]});
     K.box(0,1,.05,1,-.058,-.01,['#58596a','#3c3b4a','#242333']);
     K.box(-.02,1.02,.96,1.02,-.07,0,['#b49164','#745638','#514042']);
     WALL_3D[t](K,it,false,T);
   }else if(t==='crate')drawObjectIso(o,T);else{
     if(['musicbox','powder','mimic','bell'].includes(t))drawObjectIso(o,T);
     if(!ISO_ART[t]&&!LOOT_KIND[t])throw Error(t);
     (ISO_ART[t]||(LOOT_KIND[t]&&ISO_ART.loot))(it,x+.5,y+.5,T);
   }
   ctx.restore();
   const a=ctx.getImageData(0,0,d,d).data;
   let ink=0,edge=0;
   for(let q=0;q<d*d;q++)if(a[q*4+3]>192){
     ink++; if(q%d===0||q%d===d-1||q<d||q>=d*(d-1))edge++;
   }
   check.push([t,ink,edge]);
   s.drawImage(c,i%7*d,Math.floor(i/7)*d);
 }
 return {ids,check,src:sheet.toDataURL('image/webp',.97)};
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'index.html'
 src=(ROOT/'index.html').read_text()
 assert HOOK in src
 path.write_text(src.replace(HOOK,ART+HOOK))
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(locale='pl-PL');p.goto(path.as_uri())
 r=p.evaluate('models()'); b.close()
assert len(set(r['ids']))==len(r['ids'])>=42
outliers=[a for a in r['check'] if a[1]<85 or a[2]>0]
print(len(r['ids']),'models. Empty or clipped:',outliers)
if '--write' in sys.argv:
 Path('/tmp/cases.webp').write_bytes(base64.b64decode(r['src'].split(',')[1]))
 assert not outliers
 (ROOT/'src/case_models.js').write_text('// Generated from dungeon renderers by qa/case_models.py --write. 7 x 6, 88 px, anchor (44,58).\nconst ydCaseCells=new Map('+json.dumps(r['ids'])+'.map((id,i)=>[id,i]));\nconst ydCaseModels=new Image();\nydCaseModels.src='+json.dumps(r['src'])+';\n')
else:
 assert not outliers
