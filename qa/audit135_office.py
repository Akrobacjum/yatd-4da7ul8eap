"""Estimate income using identical battles and calendars in two office ledgers.

CHROMIUM=/tmp/chromium python qa/audit135_office.py --before old/index.html \
    --game index.html --load /tmp/new.json --csv /tmp/office.csv

Input is raw qa/audit135.py output from the new game. No purchases, ruby
exchange or extra rerolls. Collect all available rewards after each run.
Use new project routes on both sides to count
how early all requirements (including paid halls) are affordable. This
isolates the effect of rewards from changes in combat or recommendations.
"""
import argparse
import csv
import json
import os
import statistics
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from treasury_probe import HOOK, LEDGER, ROOT

def ledger():
    js=LEDGER
    for target,replacement in [
        ('n<=400','n<=20'),
        ('if(!stats.flat||!stats.catalog_scaled)', 'if(!stats.twenty)'),
        ('if(n===2) stats.second', '''(stats.balances||=[]).push(p.coins);
        const extra=ydQuests(p,false).filter(q=>q.id.startsWith('c_')&&q.done);
        (stats.awards||=[]).push(extra.reduce((n,q)=>n+q.reward,0));
        if(n===2) stats.second'''),
    ]:
        if js.count(target)!=1: raise ValueError(target)
        js=js.replace(target,replacement)
    return js+"""
window.freshRoutes=()=>{
  const key=ydOfficeKey(false);
  localStorage.removeItem(key);ydProfiles.clear();const p=ydReadProfile(false);
  return Object.fromEntries([...ydResearchKits.keys()].map(id=>{
    const route=ydResearchRoute(p,id),budget=ydResearchBudget(p,id);
    if(!budget||budget.cost!==route.reduce((n,row)=>n+row.price,0))throw Error(id);
    return [id,{price:budget.cost,steps:route.map(({type,id,price})=>[type,id,price])}];
  }));
};
"""

def simulate(browser, folder, path, groups, repeats, current):
    text=path.read_text()
    assert text.count(HOOK)==1
    temp=folder/'office.html'
    temp.write_text(text.replace(HOOK,ledger()+HOOK))
    page=browser.new_page(locale='en-US',timezone_id='UTC',offline=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(e.stack))
    page.goto(temp.as_uri())
    routes=page.evaluate('window.freshRoutes') if current else {}
    output={key:page.evaluate('window.pricingProbe',[pool,repeats,1])['results']for key,pool in groups.items()}
    assert not errors,errors
    page.close()
    return routes,output

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before',type=Path,required=True)
    parser.add_argument('--game',type=Path,default=ROOT/'index.html')
    parser.add_argument('--load',type=Path,nargs='+',required=True)
    parser.add_argument('--csv',type=Path,required=True)
    parser.add_argument('--repeats',type=int,default=64)
    args=parser.parse_args()
    rows=[r for file in args.load for r in json.loads(file.read_text()) if not r['office']]
    assert all('career' in w for r in rows for w in r['logs']),'Regenerate samples with career counters'
    assert len(set((r['seed'],r['case'])for r in rows))==len(rows),'Duplicate games'
    groups={'Początkowe pułapki i garnizon':[r for r in rows if r['kit']=='starter'],
            'Pościg i zasadzka':[r for r in rows if r['kit']=='chase']}
    groups={k:v for k,v in groups.items() if v}
    assert groups
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        _,old=simulate(browser,Path(work),args.before,groups,args.repeats,False)
        routes,new=simulate(browser,Path(work),args.game,groups,args.repeats,True)
        browser.close()
    print(routes)
    labels={'kit:chase':'Pościg','kit:elements':'Żywioły','kit:fort':'Garnizon'}
    table=[['Strategia bota','Liczba gier w puli','Liczba profili','Rozliczenie',
            *['Korony po grze '+str(n)+' (mediana)' for n in (1,5,10,20)],
            'Nowe stałe zlecenia po 10 (mediana koron)','Nowe stałe zlecenia po 20 (mediana koron)',
            *[labels[k]+' od zera, koszt '+str(v['price'])+' (mediana gier)'for k,v in routes.items()]]]
    for key,pool in groups.items():
        # Old and new ledger should differ only by new permanent contracts.
        for a,b in zip(old[key],new[key]):
            assert [v-u for u,v in zip(a['balances'],b['balances'])]==b['awards'],(a,b)
        for label,group in [('1.34.1',old[key]),('1.35.0',new[key])]:
            med=lambda fn:statistics.median(fn(profile)for profile in group)
            def time_to(cost):
                n=med(lambda p:next((i+1 for i,v in enumerate(p['balances'])if v>=cost),21))
                return n if n<=20 else '>20'
            table.append([key,len(pool),len(group),label,
                *[med(lambda p:p['balances'][i])for i in [0,4,9,19]],
                *[med(lambda p:p['awards'][i])for i in [9,19]],
                *[time_to(v['price'])for v in routes.values()]])
    with args.csv.open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.writer(f,delimiter=';')
        for row in table:
            print(*row)
            writer.writerow([str(v).replace('.',',')if isinstance(v,float)else v for v in row])

if __name__=='__main__':main()
