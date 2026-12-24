"""Offline case checks and dialogue samples. Run against a compiled, unmodified game."""
import json,os,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
SETUP=r"""
window.probe38=code=>eval(code);
window.testStart38=(seed=8188)=>{
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 window.clear38=()=>{for(let i=0;i<20&&modalKind;i++) closeModal()};
 clear38(); userStarted=true;Object.assign(window.YD,{mode:'auto',demo:false});newRun(false);clear38();
 run.stage=5;run.unlocked=new Set(Object.keys(ITEMS));fl.essence=800;
 window.add38=t=>{const p=fl.rooms.filter(r=>r.kind==='room').flatMap(r=>r.tiles).find(([x,y])=>canPlace(t,x,y));if(p)tryPlace(t,...p)};
};
"""
SAMPLE=r"""([seed,w])=>{
 testStart38(seed);run.wave=w;startBuild(true);clear38();fl.essence=700;
 for(const t of ['goblin','bridgetroll','spider','goblin','cage','spikes','spikes','spikes'])add38(t);
 clear38();startWave();const result=[],seen=new Set();let log=[];
 sayHook=(h,t)=>log.push(gtext(t,h.female));
 for(let j=0;j<8000&&fl.ending===null;j++){
  step(.05);realNow+=.05;
  const s=fl.scene38;
  if(s?.i===2&&!seen.has(s)&&s.b){
   seen.add(s);
   const name=u=>u.denName||u.nm?.[0],txt=u=>u.bubble?.text;
   result.push([run.wave,Math.round(fl.time*10)/10,s.key,name(s.a),gtext(s.lines[0],s.a.female),name(s.b),gtext(s.lines[1],s.b.female)]);
  }
 }
 if(fl.ending===null)throw Error('timeout '+seed);sayHook=null;
 return result;
}"""
DRAW=r"""
testStart38();
const results={};
for(const [type,monster] of [...Object.keys(HEROES).map(t=>[t,false]),...Object.keys(MONSTERS).map(t=>[t,true])]){
 const a={},b={},c={};
 for(let i=0;i<10000;i++){
   const h=monster?ydDenInit({type}):ydPersona(makeHero(type,3,4,new Set()));
   if(!h.trait||!h.wish||h.quirk==null)throw Error(type);
   for(const [x,k] of [[a,h.trait],[b,h.quirk],[c,h.wish]])x[k]=(x[k]||0)+1;
 }
 const chisq=(x,n)=>{if(Object.keys(x).length!==n)throw Error(type+' '+n);return Object.values(x).reduce((s,v)=>s+(v-10000/n)**2/(10000/n),0)};
 results[type]=[chisq(a,48),chisq(b,90),chisq(c,36)];
}
results
"""
CASES=r"""
testStart38();const checked=[];
const ok=(v,k)=>{if(!v)throw Error(k);checked.push(k)};
ok(Object.keys(run.finds38).length===2,'two sites');
const site=JSON.stringify(run.finds38);ydSites38();ok(site===JSON.stringify(run.finds38),'stable sites');
run.wave=4;run.plan38=null;run.next=null;run.lastSurvivors38=0;
run.rumors38=[{wave:3,name:'B',trust:65,n:3,type:'spikes'}];
ok(ydReadOrder38(4).kind==='scout','no survivor');
run.plan38=null;run.lastSurvivors38=1;
ok(ydReadOrder38(4).party==='thief','trap report');
startBuild(false);clear38();fl.essence=700;
ok(run.next.some(e=>e.type==='thief'),'scout roster');
add38('goblin');add38('spider');
const mob=[...fl.items.values()].find(x=>MONSTERS[x.type]);
ydDenInit(mob);mob.history38=['home'];mob.fame=8;
const name=mob.denName, trait=mob.trait;
ok(saveRun('build'),'build saved');ok(resumeRun(),'build loaded');clear38();
const old=[...fl.items.values()].find(x=>x.denName===name);
ok(old?.trait===trait&&old?.history38?.length===1&&old.fame===8,'monster history');
startWave();for(let i=0;i<180&&fl.ending==null;i++){step(.05);realNow+=.05}
const t=fl.time;
ok(ydSaveRaid(),'suspend');ok(resumeRun(),'raid resumed');clear38();
ok(fl.phase==='raid'&&Math.abs(fl.time-t)<.1,'raid time');
for(let i=0;i<8000&&fl.ending==null;i++){step(.05);realNow+=.05}
ok(fl.ending!==null,'raid completed');fl.ending=null;finishWave();
ok(run.waves.at(-1).moments38?.length>=3,'chronicle');
checked
"""
def test():
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  html=(ROOT/'index.html').read_text();f=Path(work)/'stories.html'
  f.write_text(html.replace(HOOK,SETUP+HOOK));b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  for lang in ['pl-PL','en-US']:
   p=b.new_page(locale=lang);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
   if lang=='pl-PL':
    r=p.evaluate('code=>probe38(code)',DRAW)
    print('draws',10000*len(r),'max chi-square by dimension',*[round(max(v[i] for v in r.values()),3) for i in range(3)],flush=True)
   print(lang,p.evaluate('code=>probe38(code)',CASES),flush=True)
   assert not errors,errors
   if len(sys.argv)>1:
    rows=[];seen=set()
    for j in range(100):
     for row in p.evaluate('args=>probe38('+json.dumps(SAMPLE)+')(args)',[41414+j,2+j%9]):
      if (row[4],row[6]) in seen or '…' in (row[4],row[6]):continue
      seen.add((row[4],row[6]));rows.append([41414+j]+row)
     if len(rows)>=100:break
    assert len(rows)>=100 and not errors,(len(rows),errors)
    Path(sys.argv[1]+'-'+lang+'.json').write_text(json.dumps(rows[:100],ensure_ascii=False))
   p.close()
  b.close()
if __name__=='__main__':test()
