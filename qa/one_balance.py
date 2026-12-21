"""Reproduce the 1.34 one-crystal audit, using disposable profiles only.

python build.py
CHROMIUM=/path/to/chromium python qa/one_balance.py --seeds 8 --out /tmp/one.csv
--game older-index.html checks a previous release. --single-only reproduces
the 1.33 counterfactual, changing crystal count and withholding crystal
replacement offers only. Compare the opening route, not party order: fewer
shop offers can move the simulation RNG even if the dungeon is identical.
Each calendar replays the same recordings with replacement on 64 profiles.
No unlocks are purchased. Crown budgets include quests, exclude rubies.
"""
import argparse
import csv
import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from treasury_probe import HOOK, LEDGER, ROOT, median, sample_game

CASES = [('starter','line','Pułapki'),('starter','fort','Garnizon'),('chase','line','Pościg')]

def play(page,seed,count):
    rows=[]
    for n in range(seed,seed+count):
        for kit,strategy,label in CASES:
            r=page.evaluate('window.testStrategy',[strategy,'normal',n,'auto',10,kit])
            assert len(r['logs'])==r['last'] and 1<=r['last']<=10
            if r.get('oneHeart'):
                e=r['logs'][-1]
                assert (int(r['win'])+int(e['lost'])+int(e['hungerLoss']))==1
                assert all(not x['lost'] and not x['hungerLoss'] for x in r['logs'][:-1])
            rows.append(r)
        print(n, sum(int(r['win']) for r in rows), 'wins in', len(rows),flush=True)
    return rows

def metrics(page,label,rows):
    for kit,strategy,desc in CASES+[('starter',None,'Oba startowe')]:
        group=[r for r in rows if r['kit']==kit and (not strategy or r['strategy']==strategy)]
        if not group:continue
        terminal=[r['logs'][-1] for r in group if not r['win']]
        profiles=page.evaluate('window.pricingProbe',[group,64,1])['results']
        vals=[label,desc,len(group),*[sum(r['last']>=w for r in group) for w in (5,8,10)],
              sum(r['win'] for r in group),sum(bool(e['lost']) for e in terminal),
              sum(bool(e['hungerLoss'])for e in terminal),sum(e['thefts']for r in group for e in r['logs']),
              sum(e['lost']for r in group for e in r['logs']),
              *[('%g'%median([p[k]for p in profiles])).replace('.',',') for k in ('first','five','ten','twenty')]]
        print(*vals,flush=True)
        yield vals

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--game',type=Path,default=ROOT/'index.html')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--raw',type=Path)
    parser.add_argument('--load',type=Path,nargs='+')
    parser.add_argument('--reference',type=Path)
    parser.add_argument('--seeds',type=int,default=8)
    parser.add_argument('--first-seed',type=int,default=8410)
    parser.add_argument('--label',default='1.34')
    parser.add_argument('--single-only',action='store_true')
    opt=parser.parse_args()
    source=opt.game.read_text()
    if opt.single_only:
        assert 'crystals: 3, comboWin:' in source
        source=source.replace('crystals: 3, comboWin:','crystals: 1, comboWin:').replace(
            'UPGRADES.filter(u => u.',"UPGRADES.filter(u => !['crystal','regrow','secondheart','pact'].includes(u.id) && u.")
    assert source.count(HOOK)==1
    # Short audit of 20 games. Same real job and receipt logic as treasury_probe.
    ledger=LEDGER.replace('n<=400','n<=20').replace('if(!stats.flat||!stats.catalog_scaled)', 'if(!stats.twenty)')
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(source.replace(HOOK,sample_game()+ledger+HOOK))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page=browser.new_page(locale='en-US')
        errors=[]
        page.on('pageerror',lambda e: errors.append(e.stack))
        page.goto(file.as_uri())
        assert not errors,errors
        samples=([r for path in opt.load for r in json.loads(path.read_text())] if opt.load
                 else play(page,opt.first_seed,opt.seeds))
        if opt.raw:opt.raw.write_text(json.dumps(samples))
        if opt.reference:
            route=lambda r: json.loads(r['logs'][0]['opening'])[0]
            paths={r['seed']:route(r) for r in json.loads(opt.reference.read_text())}
            assert all(route(r)==paths[r['seed']] for r in samples),'Opening map differs'
        with opt.out.open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.writer(f,delimiter=';')
            writer.writerow(['Wariant','Strategia bota na Normal Auto','Gry','Wejścia w falę 5','Wejścia w falę 8','Wejścia w falę 10','Wygrane','Kradzież w przegranej fali','Głód w przegranej fali','Wszystkie podniesienia kryształu','Wszystkie wyniesienia kryształu',*['Korony po '+str(i)+' grach (mediana, 64 profile, 1 gra dziennie)' if i>1 else 'Korony po 1 grze (mediana, 64 profile)' for i in [1,5,10,20]]])
            writer.writerows(metrics(page,opt.label,samples))
        assert not errors,errors
        browser.close()

if __name__=='__main__':main()
