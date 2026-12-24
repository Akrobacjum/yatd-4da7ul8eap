"""Five consecutive ten-wave endurance fixtures in a single local profile."""
from campaign38 import ROOT,HOOK,PROBE
from playwright.sync_api import sync_playwright
from pathlib import Path
from collections import Counter
import os,tempfile,json

def test():
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  html=(ROOT/'index.html').read_text();f=Path(work)/'probe.html';f.write_text(html.replace(HOOK,PROBE+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  page=b.new_page(locale='pl-PL');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda route:route.abort());page.goto(f.as_uri())
  seen=Counter();groups=Counter()
  for i in range(5):
   data=page.evaluate('testStrategy',['fort',7111,True])
   rows=[(k,t) for l in data['logs'] for k,_,t in l['played'] if k.startswith('combat.')]
   names=[k for k,t in rows];new=sum(k not in seen for k in names);seen.update(names)
   groups.update(k.split('.')[1] for k in names)
   print(json.dumps(dict(game=i+1,waves=len(data['logs']),answered=len(rows),new=new,rows=rows),ensure_ascii=False),flush=True)
   assert not errors and len(names)==len(set(names)) and len(data['logs'])==10,errors
  print(json.dumps(dict(total=sum(seen.values()),unique=len(seen),groups=groups)))
  assert sum(seen.values())==len(seen) and len(seen)>=60,seen
  b.close()
if __name__=='__main__':test()
