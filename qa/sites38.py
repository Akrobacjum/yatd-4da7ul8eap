"""The sixteen additional dig sites, with isolated conditions for every effect."""
from stories38 import *
JS=r"""
testStart38();
run.wave=4;run.next=null;startBuild(false);clear38();startWave();
for(let j=0;j<180&&fl.ending===null;j++){step(.05);realNow+=.05}
const [a,b]=alive(),room=fl.rooms.find(r=>r.kind==='room'&&r.tiles.length>8);
const check=(v,m)=>{if(!v)throw Error(m)};
check(ydSiteNames38.length===24&&ydSiteRules38.length===24&&ydSiteArts38.length===24,'catalogue');
check(new Set(ydSiteNames38).size===24,'unique site labels');
const reset=(h,n)=>{
 const [x,y]=room.tiles[n];
 Object.assign(h,{x,y,tx:x,ty:y,room:room.id,nx:null,ny:null,crystal:false,fleeing:false,fear:0,hurtAt:-10,state:'walk',bubble:null,talkUntil:0,goHome:false,homeRun:false,orders38:true,
  hp:h.max,stamina:10,poison:0,plague:0,blindUntil:0,wardUntil:0,sprintUntil:0,noItemUntil:0,rootImm:-1,stunUntil:0,actionCue:null,inv:[]});
 for(const k of ['wet','oiled','slow','bleed','root','marked','seduced'])clearStatus(h,k);
};
const ready=()=>{
 fl.gateOpen=true;fl.fearless=false;fl.party.plan='explore';fl.party.council=null;
 fl.scene38=null;fl.breath38=fl.major38=0;fl.party.queueSay=[];fl.ending=null;
 for(const [k,m] of fl.items)if(m.temp||m.dropped||m.test)fl.items.delete(k);
 reset(a,0);reset(b,1);
};
const results=[];
for(let i=8;i<24;i++){
 const e=ydExtraSites38[i-8];
 check(ITEMS[e.art]&&e.rule&&e.name&&ydIllustrate38(e.art).includes('<img'),i+' art');
 check(e.lines.length===3&&e.lines.every(l=>l.split('|').length===2),'lines');
 ready();
 const s=run.finds38[room.key]={seen:true,kind:i},ess=fl.essence;
 let trap;
 if(i===10){setStatus(a,'bleed',4);a.hp-=9}
 if(i===12){a.fear=17;a.phobia=Object.keys(PHOBIAS)[0];a.known.delete('phobia')}
 if(i===13)fl.party.rushUntil=0;
 if(i===14)setStatus(a,'marked',8);
 if(i===15){a.mana=3;a.manaMax=46}
 if(i===16)b.hp=b.max-22;
 if(i===17){
   const [x,y]=room.tiles[2];trap={type:'spikes',x,y,test:true,cd:5};
   fl.items.set(key(x,y),trap);
   a.inv.push({type:'boots',cdUntil:fl.time+5,r:1});
 }
 if(i===19)a.cursed=true;
 if(i===20)a.fear=28;
 if(i===22)a.poison=3;
 if(e.pair){ydSiteTick38(a,null,s,.5);check(!s.fired,'needs two')}
 if(e.work){ydSiteTick38(a,b,s,.5);check(!s.fired&&s.progress===.5,'progress')}
 for(let j=0;j<8;j++)ydSiteTick38(a,b,s,.5);
 check(s.fired&&s.visitors.length===1,'trigger '+i);
 const items=[...fl.items.values()],act=[
  ()=>items.some(o=>o.gold===5)&&statusOn(a,'marked'),
  ()=>a.stamina===28&&a.poison===1,
  ()=>!statusOn(a,'bleed')&&a.hp===a.max-3&&statusOn(a,'root'),
  ()=>a.sprintK>=1.2&&statusOn(a,'oiled'),
  ()=>a.known.has('phobia')&&a.fear===7,
  ()=>fl.party.rushUntil===fl.time+4,
  ()=>a.blindUntil===fl.time+4&&!statusOn(a,'marked'),
  ()=>a.mana===19&&statusOn(a,'slow'),
  ()=>a.hp<a.max&&a.hp+b.hp===a.max+b.max-22,
  ()=>trap.cd===2&&a.inv[0].cdUntil===fl.time+2,
  ()=>items.some(o=>o.temp&&o.type==='rats'&&o.hp>0)&&items.some(o=>o.gold===4),
  ()=>!a.cursed&&a.noItemUntil===fl.time+6,
  ()=>a.fear===16&&b.fear===12,
  ()=>fl.essence===ess+3&&items.some(o=>o.item?.type==='potion'),
  ()=>a.poison===0&&a.plague===1,
  ()=>a.wardUntil===fl.time+4&&a.wardK>=.2&&statusOn(a,'slow')
 ][i-8];
 check(act(),'mechanic '+i);
 ydSiteTick38(a,b,s,.5);check(act(),'repeat '+i);
 if(e.each){
   const was=b.cueAt;
   ydSiteTick38(b,a,s,.5);check(s.visitors.length===2,'visitor '+i);
   if(i===9)check(b.poison===1,'second visitor');
 }
 ready();
 const used=new Set();
 for(let n=0;n<3;n++){
   ready();fl.worldSeen38={};b.trait=['loyal','spiteful','dramatic'][n];
   check(ydExtraSiteChat38(a,b,s),'missing scene '+i+' '+n);
   used.add(fl.scene38.ending);
   check(!fl.worldSeen38['site'+i],'offer pending');
   ydSpeak38(fl.scene38);
   check(fl.worldSeen38['site'+i],'reply delivered');
   check(!ydExtraSiteChat38(a,b,s),'scene spam');
 }
 check(used.size===3,'fresh chat '+i);
 ready();fl.worldSeen38={};check(!ydExtraSiteChat38(a,b,s),'exhausted chat');
 s.buried=true;check(!ydSiteOf38(a),'buried');
 s.wave--;s.buried=false;ydSiteTick38(a,null,s,.25);
 check(s.visitors.length===1&&s.wave===run.wave,'wave reset');
 results.push(i);
}
results
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'sites.html'
 path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for lang in ['pl-PL','en-US']:
  p=b.new_page(locale=lang);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda route:route.abort());p.goto(path.as_uri());assert not errors,errors
  print(lang,p.evaluate('code=>probe38(code)',JS));assert not errors,errors;p.close()
 b.close()
