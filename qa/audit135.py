"""Reproducible, offline comparison of escape routes in Auto.

Build with python build.py, then (substitute a path to your browser):
  CHROMIUM=/tmp/chromium python qa/audit135.py --game old/index.html --out /tmp/old.json
  CHROMIUM=/tmp/chromium python qa/audit135.py --reference /tmp/old.json --out /tmp/new.json
  python qa/audit135.py --load /tmp/old.json /tmp/new.json --csv /tmp/table.csv

Repeat both sides with --first 8510 --seeds 16 for a held-out block, or
--office for a maximal-bonuses stress test. Hold the permits, build order
and map constant across office scenarios. This is a fixed-permit synthetic
comparison, not the result of unlocking the entire shop or human play.
A recovery counts each return to the Heart, including thefts repeated
in the same wave. Report actual escapes separately. Times run from pickup
to return/loss in simulated seconds at 1x, including hand-offs.
"""
import argparse
import csv
import json
import itertools
import os
import statistics
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from treasury_probe import HOOK, ROOT, sample_game

CASES = {
    'line': ('line','starter','Pułapki startowe'),
    'fort': ('fort','starter','Garnizon startowy'),
    'chase': ('line','chase','Pościg'),
    'flank': ('ambush','chase','Zasadzka'),
}

# Count only numbers produced by the real combat loop. No added RNG calls.
OBSERVE = """
      const chases=[];
      let active=null;
      function observe(){
        const stats=fl.stats;
        if(stats.crystalTaken>chases.length){
          if(active)throw Error('Two carriers');
          active={start:fl.time,trackers:[...fl.items.values()].filter(
            m=>m.type==='tracker'&&ydOnDuty(m)).length};
          chases.push(active);
        }
        if(!active)return;
        const returned=stats.crystalSaved===chases.length;
        if(returned||fl.crystalLost){
          active.seconds=+(fl.time-active.start).toFixed(2);
          active.saved=returned;
          active=null;
        }
      }
"""
# Like the existing chase bot, but place the tracker off the walking line
# on the exit side of the grate (how the codex teaches the player). Only
# fall back to the original tactic when no such free floor tile exists.
FLANK = """
      const flank=()=>{
        const onPath=new Set(path.map(([x,y])=>key(x,y)));
        for(let i=path.length-1;i>0;--i){
          if(fl.items.get(key(...path[i]))?.type!=='returngate')continue;
          const [a,b]=path[i-1],r=roomOf(a,b);
          for(let d=2;d<=4;d++){
            for(let u=-d;u<=d;u++)for(let v of new Set([d-Math.abs(u),Math.abs(u)-d])){
              const x=a+u,y=b+v;
              if(x<0||y<0||x>=WW||y>=WH||roomOf(x,y)!==r||onPath.has(key(x,y)))continue;
              if(canPlace('tracker',x,y))return [x,y];
            }
          }
        }
        return null;
      };
"""
PREP = """
       profile.halls=profile.halls.filter(k=>!ydSocialRooms.includes(k));
       const levels=ydReadRanks(Object.fromEntries(Object.keys(ACTIVE).map(k=>[k,3])));   // measured with every level unlocked
       profile.workshop={frames:[],albums:ydAlbumLevels(0),forge:0,polish:0,levels};
       if(maxOffice){
         profile.halls.push(...ydSocialRooms);
         profile.collection.cards=[...YD_COLLECTIBLE];
         profile.collection.runes=Object.fromEntries(Object.keys(FAMILIES).map(f=>[f,1]));
         profile.workshop={frames:[...YD_COLLECTIBLE,...Object.keys(FAMILIES).map(f=>'rune:'+f)],
            albums:ydAlbumLevels(3),forge:3,polish:3,levels};
       }
       newRun(false);
       if(run.benefits.social!==(maxOffice?ydSocialRooms.length:0)||
          run.benefits.forge!==(maxOffice?3:0)||
          run.benefits.frames.length!==profile.workshop.frames.length)throw Error('Wrong office');
"""

def bot():
    js=sample_game()
    for before,after in [
        ('mode,limit,kit]', 'mode,limit,kit,maxOffice]'),
        ('const profile=ydReadProfile();', '''localStorage.removeItem(ydOfficeKey(false));
       ydProfiles.clear();
       const profile=ydReadProfile();'''),
        ('newRun(false);', PREP),
        ('const path=shortestPath();','const path=shortestPath();'+FLANK),
        ('const spot=startTrapSpot(', "const spot=(strategy==='ambush'&&type==='tracker'&&flank())||startTrapSpot("),
        ("t.type==='arrows'?'B':'A'", "(t.type==='arrows'||(strategy==='ambush'&&['tracker','returngate'].includes(t.type)))?'B':'A'"),
        ('startWave();', 'startWave();'+OBSERVE),
        ('step(.05);', 'step(.05);observe();'),
        ('finishWave();',"""finishWave();
        observe();
        if(active||chases.length!==fl.stats.crystalTaken||
          chases.length!==fl.stats.crystalSaved+fl.stats.crystalLost)throw Error('Unresolved chase');"""),
        ('logs.push({wave:run.wave',"""logs.push({wave:run.wave,chases,
          passes:fl.stats.handOvers||0,forced:fl.stats.forcedOut||0,
          counters:Object.fromEntries(Object.entries(fl.stats).filter(([k,v])=>Number.isFinite(v)))"""),
    ]:
        if js.count(before)!=1: raise ValueError(before)
        js=js.replace(before,after)
    return js

def sample(browser, args, folder):
    text=args.game.read_text()
    assert text.count(HOOK)==1
    file=Path(folder)/'game.html'
    file.write_text(text.replace(HOOK,bot()+HOOK))
    page=browser.new_page(locale='en-US',timezone_id='UTC',offline=True)
    # Freeze the wall clock for calendar quests. Each simulation has its
    # own map seed, already applied by testStrategy in qa/strategy.py.
    page.add_init_script('Date.now=()=>Date.UTC(2026,11,21,12);')
    errors=[]
    page.on('pageerror',lambda e: errors.append(e.stack))
    page.goto(file.as_uri())
    assert not errors,errors
    result=[]
    label=args.label or text.split("release:'")[1].split("'")[0]
    for seed in range(args.first,args.first+args.seeds):
        for case in args.cases:
            strategy,kit,_=CASES[case]
            r=page.evaluate('window.testStrategy',[strategy,seed,'auto',10,kit,args.office])
            assert not errors,errors
            assert len(r['logs'])==r['last'] and 1<=r['last']<=10
            assert int(r['win'])+sum(e['lost']+e['hungerLoss'] for e in r['logs'])==1
            r.update(case=case,release=label,office=args.office)
            result.append(r)
        args.out.write_text(json.dumps(result))
        print(label,seed,*(str(r['last'])+('+' if r['win'] else '-')for r in result[-len(args.cases):]),flush=True)
    page.close()
    return result

def verify(rows,reference):
    old={(r['seed'],r['case']):r for r in reference}
    for r in rows:
        twin=old[r['seed'],r['case']]
        assert json.loads(twin['logs'][0]['opening'])[0]==json.loads(r['logs'][0]['opening'])[0],'Map changed'

def block_description(seeds):
    groups=itertools.groupby(enumerate(sorted(seeds)),key=lambda pair:pair[1]-pair[0])
    parts=[]
    for _,block in groups:
        seq=[value for _,value in block]
        parts.append(str(seq[0]) if len(seq)==1 else f'{seq[0]}–{seq[-1]}')
    return ', '.join(parts)

def stats(rows):
    for release,office,case in dict.fromkeys((r['release'],r['office'],r['case'])for r in rows):
        games=[r for r in rows if (r['release'],r['office'],r['case'])==(release,office,case)]
        seeds=[r['seed'] for r in games]
        assert len(set(seeds))==len(games),'Duplicate seeds'
        waves=[w for r in games for w in r['logs']]
        chases=[t for w in waves for t in w['chases']]
        times=lambda saved:[t['seconds']for t in chases if t['saved']==saved]
        med=lambda values:round(statistics.median(values),2) if values else ''
        yield [release,'Maksymalne premie' if office else 'Bez premii',CASES[case][2],
            block_description(seeds),len(games),len(waves),sum(r['last']==10 for r in games),sum(r['win'] for r in games),
            sum(w['hungerLoss'] for w in waves),len(chases),len(times(True)),len(times(False)),
            med(times(True)),med(times(False)),sum(w['passes']for w in waves),
            sum(t['trackers']>0 for t in chases),*[sum(w['events'][k] for w in waves)for k in
            ('carrierHunts','carrierContacts','carrierStrikes','returnGates','gateSplits')],
            sum(w['forced'] for w in waves),*[sum(w.get('counters',{}).get(k,0)for w in waves)for k in
            ('trackerRallies','trackerAmbushes','trackerPins','bellIntercepts','alarmTransfers','gateBrands')]]

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--game',type=Path,default=ROOT/'index.html')
    parser.add_argument('--out',type=Path)
    parser.add_argument('--reference',type=Path)
    parser.add_argument('--load',type=Path,nargs='+')
    parser.add_argument('--csv',type=Path)
    parser.add_argument('--label')
    parser.add_argument('--split-at',type=int,help='Also show separate subtotals before and from this seed')
    parser.add_argument('--seeds',type=int,default=8)
    parser.add_argument('--first',type=int,default=8410)
    parser.add_argument('--office',action='store_true')
    parser.add_argument('--cases',nargs='+',choices=CASES,default=list(CASES))
    args=parser.parse_args()
    if args.load:
        rows=[r for path in args.load for r in json.loads(path.read_text())]
    else:
        if not args.out:parser.error('Provide --out')
        with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            rows=sample(browser,args,work)
            browser.close()
    if args.reference: verify(rows,json.loads(args.reference.read_text()))
    table=[['Wersja','Biuro','Strategia','Numery map','Gry','Fale','Finały','Wygrane','Głód',
        'Podniesienia','Odzyskania','Ucieczki','Mediana do odzyskania [s]','Mediana do ucieczki [s]','Przekazania',
        'Podniesienia z aktywnym ogarem','Pogonie ogara','Kontakty z nosicielem','Ataki w pogoni wymierzone w nosiciela',
        'Kraty zamknięte','Odcięcia eskorty','Awaryjne wyjścia bohaterów','Drugi oddech','Zasadzki ogarów','Przytrzymania przez ogary',
        'Alarmy dzwonnika przy ucieczce','Przekierowania alarmu','Oznaczenia przez kraty'],*stats(rows)]
    if args.split_at:
        for late in [False,True]:
            table.extend(stats([r for r in rows if (r['seed']>=args.split_at)==late]))
    for row in table:print(*row)
    if args.csv:
        with args.csv.open('w',encoding='utf-8-sig',newline='')as f:
            writer=csv.writer(f,delimiter=';')
            for row in table:writer.writerow([str(v).replace('.',',')if isinstance(v,float)else v for v in row])

if __name__=='__main__':main()
