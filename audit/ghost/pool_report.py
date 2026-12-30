"""python3 audit/ghost/pool_report.py audit/ghost/poolE.json [audit/ghost/poolI.json] [--json]"""
from pathlib import Path
import collections, json, sys

def summarize(doc):
    records, signature, skipped, seen = [], {}, collections.defaultdict(set), set()
    for s in doc['sets']:
        for r in s['rows']:
            t,k=r['t'],r['k']
            hero=s['party'][k]
            key=(s['wave'],s['seed'],k,t)
            assert key not in signature
            signature[key]=(hero,s['choices'][t],r.get('skip'))
            if 'skip' in r:
                skipped[r['skip']].add(t)
                continue
            b,a=r['before'],r['after']
            assert b['hp']==b['max'] and b['fear']==0 and not b['dead'] and not b['fleeing']
            assert abs(r['power']-1.8)<1e-6
            seen.add(t)
            records.append(dict(wave=s['wave'],seed=s['seed'],k=k,t=t,label=s['labels'][t],hero=hero['type'],
                   trait=hero['trait'],phobia=hero.get('phobia'),before=b,after=a,reason=r['reason'],
                   source=(r.get('trigger') or {}).get('source'),damage=round(b['hp']-a['hp'],5)))
    rows=[]
    for t in sorted(seen):
        sub=[x for x in records if x['t']==t]
        stats=[]
        for w in [1,2,3]:
            group=[x for x in sub if x['wave']==w]
            stats.append(dict(n=len(group),dead=sum(x['after']['dead'] for x in group),
                fleeing=sum(x['after']['fleeing'] for x in group),panic=sum(x['after']['panic'] for x in group),
                maxFear=max((x['after']['fear'] for x in group),default=None),
                maxDamage=max((x['damage'] for x in group),default=None)))
        rows.append(dict(t=t,name=sub[0]['label'],waves=stats))
    exceptions=[x for x in records if x['after']['dead'] or x['after']['fleeing']]
    return signature,dict(hash=doc['hash'],groups=len(doc['sets']),total=len(signature),triggered=len(records),
           projects=len(seen),skipped={k:sorted(v) for k,v in skipped.items()},rows=rows,exceptions=exceptions)

reference=None
out={}
for name in sys.argv[1:]:
    if name=='--json':continue
    data=json.loads(Path(name).read_bytes())
    signature,result=summarize(data)
    if reference is None: reference=(signature,data['protocol'])
    assert (signature,data['protocol'])==reference,"Different parties, positions, casts, exclusions or test protocol"
    out[Path(name).name]=result
    if '--json' in sys.argv:continue
    print(name,result['groups'],'drużyn',result['triggered'],'aktywacji',result['projects'],'projektów')
    print('Fale 1 / 2 / 3. Zgony, ucieczki, próby.')
    for row in result['rows']:
        if any(s['dead'] or s['fleeing'] for s in row['waves']):
            print(row['name'],row['t'],' '.join(f"{s['dead']},{s['fleeing']},{s['n']}" for s in row['waves']))
    print('Pominięcia',result['skipped'])
if '--json' in sys.argv:print(json.dumps(out,ensure_ascii=False))
