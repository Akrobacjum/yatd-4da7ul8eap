"""Measure repetition in the picker only. These are NOT played raids."""
from stories38 import ROOT,HOOK,SETUP
import tempfile,os
from pathlib import Path
from playwright.sync_api import sync_playwright
TEST=r"""
testStart38(14894);
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const traits=Object.keys(HERO_TRAITS),wishes=Object.keys(ydWishes38);
assert(traits.length===48&&wishes.length===36&&ydHabits38.length===90,'pools');
for(const id of traits)assert(TRAIT_TEXT[id]&&ydTraitTalk38[id].length===6,id);
for(const id of wishes)assert(ydWishTalk38[id].length===6,id);
for(const [id,t] of Object.entries(ydTraitsMore38)){
 const src={trait:id,fear:0,courage:30,max:80,hp:80,mood:{anger:0,pride:0,fatigue:0}};
 const high={...src,hp:20,fear:28,winded:true,mood:{pride:77,anger:77,fatigue:77},alone:true,state:'fight',gold:10};
 assert(ydNature38(src)===t.usual&&ydNature38(high)===t.under&&t.usual!==t.under,id);
}
const sites=new Set();
for(let i=0;i<500;i++){
 run.id='map-'+i;delete run.finds38;ydSites38();
 const pair=Object.values(run.finds38);
 assert(pair.length===2&&pair[0].kind!==pair[1].kind,'site positions');
 for(const site of pair)sites.add(site.kind);
}
assert(sites.size===24,'all discoveries reachable');
const keys=[...traits.map(x=>'den.voice.'+x),...wishes.map(x=>'wish.'+x),...ydHabits38.map((_,i)=>'habit.'+i)];
const counts={},seen=new Set();let decisions=0,skips=0;
localStorage.removeItem(ydRepertoireKey38);
for(let campaign=0;campaign<1000;campaign++){
 delete run.exposure38;delete run.playbill38;run.finals38={};
 for(run.wave=1;run.wave<=10;run.wave++){
  for(let turn=0;turn<8;turn++){
   // Evenly distributed invitations. Every eighth turn reoffers the same
   // scenario to deliberately exhaust all four endings.
   const id=turn===0?'returning':ydPick38([pick(keys),pick(keys),pick(keys)],ydVariety38);
   const k=ydEnding38(id,[4,2,1,1]);
   if(k<0){skips++;continue}
   const identity=campaign+' '+id+' '+k;
   assert(!seen.has(identity),'repeated outcome '+identity);seen.add(identity);
   (run.finals38[id]||={})[k]=run.wave;
   ydArchiveScene38({key:id,ending:k});counts[id]=(counts[id]||0)+1;decisions++;
  }
 }
 ydPublishBill38();
}
assert(run.playbill38.length===240&&run.exposure38.returning===4000&&skips>=6000,'memory');
const all=keys.map(x=>counts[x]||0);
assert(Math.min(...all)>0,'unseen');
({decisions,skips,min:Math.min(...all),max:Math.max(...all),bytes:localStorage.getItem(ydRepertoireKey38).length})
"""
if __name__=='__main__':
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  src=(ROOT/'index.html').read_text();f=Path(work)/'variety.html';f.write_text(src.replace(HOOK,SETUP+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  p=b.new_page(locale='pl-PL');p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
  print(p.evaluate('code=>probe38(code)',TEST))
  b.close()
