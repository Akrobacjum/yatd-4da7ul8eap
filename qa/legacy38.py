"""Generate genuine old saves at runtime without contacting any game service."""
from stories38 import *
MAKE=r"""
testStart38();
add38('goblin');add38('spider');
if(!saveRun('build'))throw Error('build');
const data=()=>JSON.parse(JSON.stringify(localStorage));
const old=data();
startWave();for(let i=0;i<180&&fl.ending==null;i++){step(.05);realNow+=.05}
if(!ydSaveRaid())throw Error('suspend');
[old,data()]
"""
LOAD=r"""
userStarted=true;Object.assign(window.YD,{mode:'auto',demo:false});
if(!resumeRun())throw Error('restore');
const roster=[...fl.items.values()].filter(m=>MONSTERS[m.type]);
if(roster.length<1||roster.some(m=>!m.denName||!m.trait||!m.wish||m.quirk==null))throw Error('missing personality');
const phase=fl.phase;for(let i=0;i<20&&modalKind;i++)closeModal();
if(phase==='build')startWave();
for(let i=0;i<8000&&fl.ending===null;i++){step(.05);realNow+=.05}
if(fl.ending===null)throw Error('timeout');
fl.ending=null;finishWave();
[phase,roster.length,fl.phase]
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for src in sys.argv[1:]:
  def page(html):
   f=Path(work)/'legacy.html';f.write_text(Path(html).read_text().replace(HOOK,SETUP+HOOK))
   p=b.new_page(locale='pl-PL');p.route('https://**',lambda route:route.abort());p.goto(f.as_uri());return p
  p=page(src);states=p.evaluate('code=>probe38(code)',MAKE);p.close()
  for i,state in enumerate(states):
   p=page(ROOT/'index.html');p.evaluate('d=>Object.entries(d).forEach(([k,v])=>v&&localStorage.setItem(k,v))',state)
   row=p.evaluate('code=>probe38(code)',LOAD);print(src,row);assert row[0]==['build','raid'][i];p.close()
 b.close()
