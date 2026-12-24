"""Reproducible, offline balance probe. Compare the same map seeds and waves across builds."""
from pathlib import Path
import tempfile,sys,json,os,statistics
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
PROBE="""window.sim38=([seed,n,limit])=>{
 const random=Math.random;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const clear=()=>{for(let i=0;i<20&&modalKind;i++) closeModal()};
 try{
 clear();userStarted=true;window.YD.mode='auto';newRun(false);clear();
 run.wave=n;run.ydBenchmark=true;run.unlocked=new Set(Object.keys(ITEMS));startBuild(true);clear();
 fl.essence=500;
 const rooms=fl.rooms.filter(r=>r.kind==='room').sort((a,b)=>a.id-b.id);
 for(const [i,t] of ['goblin','spider','ghost','spikes','cage','goblin','archer','hound','oil','spikes'].entries()){
   const order=rooms.slice(i%rooms.length).concat(rooms.slice(0,i%rooms.length));
   const xy=order.flatMap(r=>r.tiles).find(([x,y])=>canPlace(t,x,y));
   if(xy)tryPlace(t,...xy);
 }
 const placed=[...fl.items.values()].map(it=>it.type);
 clear();startWave();fl.limit38=limit;let line=[],standing=0,wait=0,all=0,danger=0;
 sayHook=(h,t)=>line.push([h.nm[0],gtext(t,h.female),lineKey(t),Math.round(fl.time*10)/10]);
 for(let i=0;i<8000&&fl.ending===null;i++){
   step(.05);realNow+=.05;
   if(i%4===0)for(const h of alive()){
    all++;if(['talk','wait'].includes(h.state))wait++;if(h.state==='talk'){standing++;for(const m of fl.items.values())if(MONSTERS[m.type]&&m.hp>0&&Math.hypot(h.tx-m.x,h.ty-m.y)<=2){danger+=.2;break}}
   }
 }
 const s=fl.stats;
 return {wave:n,placed,t:+fl.time.toFixed(1),lines:line,talkWait:wait/Math.max(1,all),heroSeconds:all*.2,waiting:standing/Math.max(1,all),danger,paused:s.paused38||0,
   dialogue:(s.convos||0)+(s.partyConvos38||0),combat:s.combatReplies38||0,openers:s.combatOpen38||0,monsters:s.denConvos38||0,scenes:s.directed38,changes:s.relationChanges38||0,
   signals:s.handoff38||0,help:s.denHelp38||0,race:s.denRace38||0,call:s.denCall38||0,duets:s.duets38||0,vengeance:s.denWitness38||0,stole:s.denPick38||0,
   denTactics:s.denChoices38||0,duel:s.duel38||0,battle:s.battle38||0,stress:fl.party.strain38||0,food:Math.round(fl.fed),theft:!!fl.crystalLost,
   stuck:fl.ending===null,party:fl.heroes.map(h=>h.type),groups:new Set(fl.heroes.map(h=>h.course38?.plan)).size};
 }finally{sayHook=null;Math.random=random}
};"""
def test():
 html=Path(sys.argv[1] if len(sys.argv)>1 else ROOT/'index.html').read_text()
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  f=Path(work)/'probe.html';f.write_text(html.replace(HOOK,PROBE+HOOK))
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
  p=b.new_page(locale=os.getenv('LANG38','pl-PL'));errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
  for limit in map(int,sys.argv[3:] or ['45']):
   rows=[]
   for j in range(int(sys.argv[2]) if len(sys.argv)>2 else 9):
    row=p.evaluate('sim38',[1102+j,2+j%9,limit]);rows.append(row)
    assert not errors,errors
    assert not row['stuck'],row
   print(json.dumps(dict(limit=limit,rows=rows),ensure_ascii=False),flush=True)
   print(limit,{k:round(statistics.mean(row[k] for row in rows),3) for k in ['t','food','theft','waiting','danger','paused','dialogue','monsters','groups']},round(60*sum(len(r['lines']) for r in rows)/sum(r['t'] for r in rows),2),'lines/min',file=sys.stderr)
  b.close()
if __name__=='__main__':test()
