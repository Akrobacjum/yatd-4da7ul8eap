"""Pair seeded raids with identical treasure layouts and a zero or two second pickup bonus."""
from pathlib import Path
from flow38 import PROBE,HOOK,sync_playwright,os,tempfile,json
hook=PROBE.replace("['goblin','spider','ghost','spikes','cage','goblin','archer','hound','oil','spikes']","['loot','loot','loot','lpotion','loot','loot2','loot','spikes','loot','goblin']").replace("return {wave:n,placed,","return {timeBonus:s.lootTime38||0,taken:s.loot||0,wave:n,placed,")
hook=hook.replace('run.wave=n;', 'if(n%3===0){perfTest();clear();run.items.clear();run.deck=[];recomputeMods();run.next=null} S.waveTime=n%3===1?60:120;run.wave=n;')
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 html=(Path(__file__).resolve().parents[1]/'index.html').read_text().replace(HOOK,hook+HOOK)
 assert 'const LOOT_STAY38=2,' in html and 'timeBonus:s.lootTime38' in html
 profiles=[]
 for sec in [0,2]:
  f=Path(work)/f'{sec}.html';f.write_text(html.replace('const LOOT_STAY38=2,','const LOOT_STAY38='+str(sec)+','))
  p=b.new_page(locale='pl-PL');p.route('https://**',lambda route:route.abort());p.goto(f.as_uri());profiles.append(p)
 for i in range(18):
  seed=[9201+i,2+i%9,45]
  a,z=[p.evaluate('sim38',seed) for p in profiles]
  assert not a['stuck'] and not z['stuck'] and a['placed']==z['placed'] and a['timeBonus']==0 and z['timeBonus']<=min(10,2*z['taken'])
  print(json.dumps(dict(seed=seed[0],wave=seed[1],mode=['large','short','normal'][seed[1]%3],before=a['t'],after=z['t'],loot=z['taken'],bonus=z['timeBonus'],placed=z['placed'])),flush=True)
 b.close()
