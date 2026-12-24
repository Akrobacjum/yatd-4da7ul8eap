"""Auto campaigns on one profile. --endurance adds stock and spare hearts.
Count distinct events per wave and identify recurring situations without names.
"""
import argparse
from campaign38 import ROOT, HOOK, PROBE
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, os, json
from collections import Counter

def inspect(n,seed,endurance,html_file):
 probe=PROBE.replace('const played=[]','let skip=0, events=0; const played=[]').replace('if(combat?.i===2)',"""
 if(ydSpotlight38()){events++;if(autoFFOn())skip++}
 if(combat?.i===2)""").replace('logs.push({played,',"""logs.push({played,events,skip,highlights:fl.highlights38||[],vigil:s.vigils38||0,pyre:s.pyres38||0,""")
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  html=html_file.read_text()
  f=Path(work)/'probe.html';f.write_text(html.replace(HOOK,probe+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
  page=b.new_page(locale='pl-PL');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda route:route.abort());page.goto(f.as_uri())
  runs=[]
  for i in range(n):
   data=page.evaluate('testStrategy',['fort' if i%2 else 'line',seed+i,endurance])
   rows=data['logs']
   if endurance:assert len(rows)==10,(seed+i,len(rows))
   assert not errors,errors
   assert all(not w['skip'] and len(w['highlights'])==len(set(w['highlights'])) for w in rows)
   events=[]
   for w in rows:
    for key in w['highlights']:
     kind=key.split('.')[0]
     if kind=='order': key+='.'+str(w['goal'])
     if kind in ('thread','den','echo'): key='.'.join(key.split('.')[:2])
     if kind in ('pyre','vigil','resolve','homeward','truce','repay','duel','battle'): key=kind
     if key=='pyre' and w['vigil'] and 'vigil' not in [x.split('.')[0] for x in w['highlights']]: key='vigil'
     if kind=='meeting': key='.'.join(key.split('.')[:2]) if '.' in key else key+'.'+str(w['term'])
     if kind=='duel' and w['battle'] and 'duel' in w['highlights']: key='battle'
     events.append(key)
   prev=set(k for r in runs[-4:] for k in r['situations'])
   log=dict(freshVsLastFour=sorted(set(events)-prev),situations=events,endurance=endurance,seed=data['seed'],strategy=data['strategy'],waves=len(rows),stories=[w['highlights'] for w in rows],
      vigils=sum(w['vigil'] for w in rows),pyres=sum(w['pyre'] for w in rows),protected=sum(w['events'] for w in rows))
   print(json.dumps(log),flush=True);runs.append(log)
  b.close()
  for least in (1,2,3):
   group=[r for r in runs if r['waves']>=least]
   counts=[sum(map(len,r['stories'])) for r in group]
   waves=sum(r['waves'] for r in group)
   types=Counter(k for r in group for k in r['situations'])
   assert sum(counts)==sum(types.values())
   print(json.dumps(dict(waves=waves,perTen=round(10*sum(counts)/waves,2) if waves else None,distinct=len(types),situations=types,minWaves=least,runs=len(group),total=sum(counts),distribution=Counter(counts),
      categories=Counter(k.split('.')[0] for r in group for w in r['stories'] for k in w))))
if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('n',type=int,nargs='?',default=30)
 parser.add_argument('--seed',type=int,default=7110)
 parser.add_argument('--endurance',action='store_true')
 parser.add_argument('--html',type=Path,default=ROOT/'index.html')
 args=parser.parse_args()
 inspect(args.n,args.seed,args.endurance,args.html)
