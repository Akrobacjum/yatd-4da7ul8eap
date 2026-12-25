"""Reactions at a body, memories and repeated office visits. Optional RC5 for comparison."""
import os,sys,json,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from stories38 import ROOT,HOOK,SETUP
from campaign38 import PROBE
SCENES=r"""(()=>{
 testStart38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;fl.items.clear();
 const [a,b,d]=fl.heroes,P=fl.party,checks=[];
 const ok=(v,n)=>{if(!v)throw Error(n);checks.push(n)};
 const room=fl.rooms.find(o=>o.kind==='room'),[x,y]=room.tiles[0];
 for(const h of [a,b,d])Object.assign(h,{tx:x,ty:y,x,y,nx:null,ny:null,room:room.id,hp:h.max,state:'walk',fear:0,hurtAt:-10,
   goHome:false,homeRun:false,fleeing:false,crystal:false,bond:null,boss:false,stand:false,bubble:null});
 P.queueSay=[];P.duel38=P.council=null;P.leaderId=b.id;P.plan='explore';fl.fearless=fl.exhausted=false;
 d.dead=true;d.outKind='dead';d.ydRemains={x:x+.5,y:y+.5};fl.deaths=[{id:d.id,t:2,sawBody:new Set([a.id,b.id])}];
 const link=ydRelation38(a,d);
 const reset=()=>{
  Object.assign(link,{like:0,trust:0,kin:false,debt:false,facts:{},why:''});
  Object.assign(a,{trait:'caring',wish:'peace',bubble:null,hp:a.max,goHome:false,rageUntil:0});
  a.mood.anger=0;fl.breath38=0;fl.scene38=null;fl.highlights38=[];P.queueSay=[];delete d.pyre38;
 };
 reset();ydPyre38([a]);ok(!fl.scene38,'no bond from temperament');
 link.kin=true;b.state='fight';ydPyre38([a,b]);ok(!fl.scene38,'busy witness is present');
 b.state='walk';ydPyre38([a,b]);ok(fl.scene38?.key==='pyre'&&d.pyre38&&!d.solo382,'both witnesses safe');
 reset();link.kin=true;ydPyre38([a]);ok(fl.scene38?.key==='vigil'&&d.solo382,'kin farewell without pyre');
 fl.scene38=null;a.bubble=null;ydPyre38([a]);ok(!fl.scene38,'same body');
 reset();Object.assign(link,{like:-35,trust:-20,why:'insult'});a.mood.anger=60;
 ydPyre38([a]);ok(fl.scene38?.key==='truce'&&a.mood.anger===35&&link.why==='peace','old dispute');
 reset();a.wish='safety';a.hp=a.max*.5;link.kin=true;
 ydPyre38([a]);ok(fl.scene38?.key==='homeward'&&a.goHome&&a.needPlan,'turn back');
 reset();link.kin=true;a.wish='revenge';ydPyre38([a]);
 ok(fl.scene38?.key==='resolve'&&a.rageUntil>fl.time,'vow');
 fl.highlights38=['duel.15','den.tab.5.123','repay.1.2.123','order','thread.meal.3.2.18'];
 fl.helpResults38=['refusal'];run.officeFacts38={};ydDenEnd();
 const first=structuredClone(run.lastDen38);ydOfficeWave38(first);
 run.wave=2;fl.highlights38=[];fl.helpResults38=[];ydDenEnd();
 ydOfficeWave38(run.lastDen38);localStorage.setItem('yd_lastDen38',JSON.stringify(run.lastDen38));
 const news=ydOfficeNews38(false),crew=['ogre','goblin'];
 ok(news.facts.length===4&&news.facts.every(([id,w])=>w===1&&['duel','tab','refusal','meal'].includes(id)),'quiet wave preserves facts');
 ok(!ydOfficeNews38(true).facts,'no guest gossip');
 const book=ydReadTales38(),heard=new Set();
 for(const theme of ['watch','tavern','kitchen','green']){
  const clock={news};ydOfficeVisit38(clock,theme,book,0);
  const words=[0,3.2,6.4,9.6].map(t=>ydOfficeTalk38(clock,theme,crew,t));
  const q=words[0].story;
  ok(words.every((o,k)=>o.turn===k&&o.story===q&&o.wave===1&&o.actor===crew[k%2])&&!heard.has(q),'news '+q);
  heard.add(q);
  ok(ydOfficeTalk38(clock,theme,crew,13).chapter===0,'chapter follows news');
 }
 const off={news};ydOfficeVisit38(off,'green',null,0);
 ok(!String(ydOfficeTalk38(off,'green',crew,0).story).startsWith('raid.'),'offscreen');
 let titles=0;
 for(const [id,takes] of Object.entries(ydOfficeRaid38)){
  const lines=new Set();
  for(let n=0;n<takes.length;n++){
   const memory=ydReadTales38();
   // Check a fresh catalogue. The earlier scenario already heard four reports.
   if(!n&&memory.heard38)delete memory.heard38[id];
   ydOfficeWave38({wave:1},memory);
   const room={news:{facts:[[id,1]]}};ydOfficeVisit38(room,'green',memory,0);
   lines.add([0,3.2,6.4,9.6].map(t=>ydOfficeTalk38(room,'green',crew,t).line).join('|'));
  }
  ok(lines.size===takes.length&&[...lines].every(s=>s.split('|').length===4&&s.split('|').every(t=>t&&t.length<55)),'variants '+id);
  titles+=lines.size;
 }
 return {checks:checks.length,titles}
})()"""
VISITS=r"""(mode=>{
 const crew=['goblin','ogre'],rows=[],clock={},book={transient:true,wave:0,v:1,rooms:{},reports:[]};
 for(let i=0;i<18;i++){
  const t=i*(mode==='room'?55:15);
  if(mode==='room')ydOfficeVisit38(clock,'green',book,t);
  const seq=[0,3.2,6.4,9.6].map(s=>ydOfficeTalk38(clock,'green',crew,t+s));
  rows.push(seq.map(r=>r.line).join('|'));
 }
 return {mode,total:rows.length,distinct:new Set(rows).size,firstRepeat:rows.findIndex((a,i)=>rows.indexOf(a)!==i)+1}
})"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for src in [ROOT/'index.html',*map(Path,sys.argv[1:])]:
  f=Path(work)/'post.html';f.write_text(src.read_text().replace(HOOK,SETUP+PROBE+HOOK))
  for lang in ['pl-PL','en-US']:
   p=b.new_page(locale=lang);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
   print(src.name,lang,p.evaluate("""code=>{testStart38();return ['room','regular'].map(probe38(code))}""",VISITS))
   if src==ROOT/'index.html':
    print(lang,p.evaluate('code=>probe38(code)',SCENES))
   assert not errors,errors
   p.close()
 b.close()
