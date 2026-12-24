"""Simulate actual combat with throwaway permits, then replay each run's exact
wave awards through the current quest ledger across multiple calendars.
The probe collects all available contract rewards after each simulated run.

CHROMIUM=/tmp/chromium python qa/treasury_probe.py --seeds 16 --out prices.csv --crowns-out crowns.csv
Build with 'python build.py' first. To compare two releases add --before
/path/to/old/index.html. Scenarios are synthetic, *not* telemetry or forecasts
of a player's skill. The armoury and build order within a cohort stay fixed
while cumulative rewards are measured. No automatic purchases occur in-game.
Simulation stops at ten waves. Real players may build, pause or use fast
forward. Combat time shown is simulated time at 1x and excludes planning.

starter: starter permits, line/fort (existing qa/strategy.py).
sparse: one attempted placement per wave, no upgrades, legacy crystals only.
full: all permits, same line/fort, isolates dilution of the shop offer pool.
chase: new alarm, hound, bell keeper, return gate, plus arrows and spikes.
wet: hound and gate, lightning and flood, plus starter weapons.
winning_only: resample only starter wins. An upper-income stress test.
wave5/8/10 count entries, including lost waves. held_mean counts survivals.
All costs are hypothetical budgets. Deep raises nodes costing at least 9 by
20% at depth 2, 35% deeper. Blanket raises every paid node by 25%. Rounded
per node, no changes to game files. Jobs and career use live rules. Medals award no currency.
For the 1.33 crown review, compare the *_original and *_scaled columns.
Both use exactly the same run sequence and payout ledger. Scaled uses the
original price times 2/2.5/3/3.5 at depth 0/1/2/3+, rounded up per project.
A complete branch ends at a leaf. Affordable paths are alternatives. Only
the cheap-node counts estimate several purchases within a single budget.
A new profile starts each UTC day from 2026-12-21. Its first run cycles
through the pool, subsequent runs are sampled with replacement on a paired
seed across schedules. Days include both the start and final date.
"""
import argparse
import csv
import os
import statistics
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from early_waves import opening_bot
from strategy import ROOT, HOOK

def sample_game():
    js=opening_bot()
    for before,after in [
      ('initialSeed,mode,limit]', 'initialSeed,mode,limit,kit]'),
      ("newRun(false);", """const profile=ydReadProfile();
       // Starter vs full offer pool. Each run uses a fixed permit set.
       profile.owned=[...YD_KIT];
       if(kit==='full')profile.owned.push(...YD_STOCK.filter(o=>o.price).map(o=>o.id));
       if(kit==='chase'||kit==='wet') {
         const add=id=>{if(!id||profile.owned.includes(id))return;add(ydResearch.get(id).parent);profile.owned.push(id)};
         for(const id of kit==='wet'?['tracker','bolt','returngate']:['alarmplate','returngate','tracker','bellkeeper'])add(id);
       }
       newRun(false);"""),
      ("const types=strategy==='fort'", """const types=kit==='wet'?
        ['returngate','tracker','flood','bolt','arrows','spikes','arrows','spikes']:
        kit==='chase'?['returngate','tracker','alarmplate','bellkeeper','arrows','spikes','arrows','spikes']:
        strategy==='fort'"""),
      ('if(n>1)upgrade();',"if(n>1 && strategy!=='sparse' && (!['chase','wet'].includes(kit)||n>2))upgrade();"),
      ('for(let i=0;i<12;i++){',"""for(let i=0;i<(strategy==='sparse'?1:12);i++){"""),
      ("const type=types[i%types.length];","const type=types[(strategy==='sparse'?n-1:['chase','wet'].includes(kit)?i+(n-1)*3:i)%types.length];"),
      ('      upgrade();\n      dismiss();', "      if(strategy!=='sparse')upgrade();\n      dismiss();"),
      ('logs.push({wave:run.wave',"""logs.push({wave:run.wave,scared:fl.stats.scared,
        career:typeof ydCareerCounts==='function'?ydCareerCounts():{},
        tasks:Object.fromEntries([...YD_JOBS].map(([key,job])=>[key,ydNat(job.count(fl.stats))])),
        events:Object.fromEntries(['monsterChases','monsterRetreats','pursuitStrikes',
          'alarmPlates','returnGates','gateSplits','bellCalls','bellRelays','wetTracks',
          'carrierHunts','carrierContacts','carrierStrikes','calledMonsters','carrierHits','carrierGoblinHits','ydCarrierUnique'].map(k=>[k,fl.stats[({carrierHits:'ydProbeHits',carrierGoblinHits:'ydProbeGoblinHits'})[k]||k]||0])),
        built:Object.fromEntries(['tracker','bellkeeper','alarmplate','returngate'].map(key=>[key,
          [...fl.items.values()].filter(i=>i.type===key).length]))"""),
      ('return {strategy,mode,seed:','return {strategy,kit,mode,seed:')
    ]:
        if js.count(before)!=1: raise ValueError(before)
        js=js.replace(before,after)
    return js

def get_samples(page,seeds,first_seed,kits):
    rows=[]
    for seed in range(first_seed,first_seed+seeds):
        for kit in kits:
            for strategy in (['sparse'] if kit=='sparse' else ['line'] if kit in ('chase','wet') else ['line','fort']):
                sample=page.evaluate('window.testStrategy',[strategy,seed,'auto',10,kit])
                rows.append(sample)
        print('seed',seed,flush=True)
    return rows

def sample_file(browser,path,folder,seeds,first_seed,kits):
    file=folder/'combat.html'
    text=path.read_text(encoding='utf8')
    assert text.count(HOOK)==1
    # Instrument the isolated copy after the melee wind-up and range check.
    # This counter excludes regular melee attacks and ordinary trap damage.
    if 'function ydReachStrike(' in text:
        guard='    const guard = h.crystal && guardOf(h, m);'
        assert text.count(guard)==1
        text=text.replace(guard,"""    if(h.crystal){
       ydCountHunt('ydProbeHits');
       if(m.type==='goblin')ydCountHunt('ydProbeGoblinHits');
       (fl.ydCarrierIds ||= new Set()).add(h.id);fl.stats.ydCarrierUnique=fl.ydCarrierIds.size;
    }
"""+guard)
    file.write_text(text.replace(HOOK,sample_game()+HOOK),encoding='utf8')
    page=browser.new_page(locale='en-US')
    page.route('https://**/*',lambda route:route.abort())
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(file.as_uri())
    assert not errors,errors
    result=get_samples(page,seeds,first_seed,kits)
    assert not errors,errors
    page.close()
    return result

# The only replaced functions are local persistence and the job counters from
# recorded battles. Prices, dates, eligibility, first/weekly bonuses, caps and
# one-time awards all come from the game code in the tested build.
LEDGER=r"""
window.pricingProbe=([pool,repeats,pace])=>{
  const today=Date.UTC(2026,11,21), key=ydOfficeKey(false);
  let seed, date=today, counters={};
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const oldDate=Date.now,save=ydSaveProfile,read=ydReadProfile;
  const oldCounts=new Map([...YD_JOBS].map(([key,v])=>[key,v.count]));
  const oldRun=run,oldFl=fl;
  const oldCareer=typeof ydCareerCounts==='function'?ydCareerCounts:null;
  let career={};
  const catalog=YD_STOCK.map(({id,price,basePrice})=>{
    const node=ydResearch.get(id);
    const original=basePrice??price;
    const scaled=Math.ceil(original*(2+Math.min(3,node.depth)*.5));
    if(basePrice!=null && price!==(YD_TRAP_PRICES[id]??scaled))throw Error('Incorrect scaled price for '+id);
    return {...node,price,original,scaled};
  });
  const prices=catalog.filter(t=>t.price>0);
  const total=f=>prices.reduce((s,n)=>s+f(n),0);
  const base=n=>n.price, deep=n=>n.price<9 || n.depth<2?n.price:
       Math.round(n.price*(n.depth===2?1.2:1.35));
  const totals=[total(base),total(deep),total(n=>Math.round(n.price*1.25))];
  const named=new Set();
  function add(id){
    if(!id||named.has(id))return;
    if(!ydResearch.has(id))return;
    named.add(id);
    add(ydResearch.get(id).parent);
  }
  for(const id of ['alarmplate','returngate','tracker','bellkeeper']) add(id);
  const targetCost=total(n=>named.has(n.id)?n.price:0);
  const cumulative=id=>{
    const project=catalog.find(n=>n.id===id);
    return !project?0:project.price+cumulative(project.parent);
  };
  const maxPath=Math.max(...prices.map(n=>cumulative(n.id)));
  const maxItem=Math.max(...prices.map(n=>n.price));
  const kit=new Set(YD_KIT);
  const offers=prices.filter(n=>!n.parent||kit.has(n.parent));
  const cheapest=[];
  while(kit.size<YD_KIT.length+prices.length){
    const choices=prices.filter(n=>!kit.has(n.id)&&(!n.parent||kit.has(n.parent)));
    if(!choices.length)throw Error('tree cannot be completed');
    const next=choices.sort((a,b)=>a.price-b.price)[0];
    cheapest.push((cheapest.at(-1)||0)+next.price);
    kit.add(next.id);
  }
  const leaves=prices.filter(n=>!catalog.some(c=>c.parent===n.id));
  const alternatives={};
  const itemPrices={};
  for(const field of ['original','scaled']){
    const chain=id=>{
      const pr=catalog.find(n=>n.id===id);
      return pr?pr[field]+chain(pr.parent):0;
    };
    const goals={catalog:total(n=>n[field]),bundle:total(n=>named.has(n.id)?n[field]:0),
      alarm:chain('alarmplate'),bell:chain('bellkeeper'),tracker:chain('tracker'),
      gate:chain('returngate'),demon:chain('demon'),lich:chain('lich')};
    goals.half=goals.catalog/2;
    goals.first=Math.min(...prices.map(n=>chain(n.id)));
    goals.trio=total(n=>['tracker','alarmplate','bellkeeper'].includes(n.id)?n[field]:0);
    goals.most=Math.max(...leaves.map(n=>chain(n.id)));
    goals.least=Math.min(...leaves.map(n=>chain(n.id)));
    // A project may unlock a cheaper child. Minimise spend for each
    // cardinality using the actual parent relation, without a greedy guess.
    const merge=(a,b)=>{
      const result=new Array(a.length+b.length-1).fill(Infinity);
      a.forEach((v,i)=>b.forEach((u,j)=>{result[i+j]=Math.min(result[i+j],v+u)}));
      return result;
    };
    const costs=n=>{
      const kids=prices.filter(c=>c.parent===n.id).map(costs).reduce(merge,[0]);
      return [0,...kids.map(v=>v+n[field])];
    };
    const budgets=prices.filter(n=>!prices.some(p=>p.id===n.parent)).map(costs).reduce(merge,[0]);
    if(budgets.at(-1)!==goals.catalog)throw Error('Unreachable projects');
    itemPrices[field]=goals;
    alternatives[field]={projects:prices.map(n=>chain(n.id)),leaves:leaves.map(n=>chain(n.id)),
      budgets:budgets.slice(1)};
  }
  const results=[];
  try {
    ydSaveProfile=p=>{if(typeof ydProfileSource!=='undefined')ydProfileSource.set(p,null)};
    if(oldCareer)ydCareerCounts=()=>career;
    Date.now=()=>date;
    for(const [id,job] of YD_JOBS)job.count=()=>counters[id];
    for(let i=0;i<repeats;i++){
      localStorage.removeItem(key);ydProfiles.clear();const p=read();
      if(p.runs||p.coins||p.wins||p.claimed.length)throw Error('profile was not reset');
      const start=today+i*864e5;
      seed=1807+Math.imul(i,35311);
      let seconds=0;
      const stats={};
      const targetsByPrice={};
      for(const field of Object.keys(itemPrices)){
        for(const [k,v] of Object.entries(itemPrices[field]))targetsByPrice[k+'_'+field]=v;
      }
      const targets={half:totals[0]/2,current:totals[0],deep:totals[1],flat:totals[2]};
      for(let n=1;n<=400;n++){
        const match=pool[n===1?i%pool.length:Math.floor(random()*pool.length)];
        const day=Math.floor((n-1)*pace);
        date=start+day*864e5;
        run={yd:{demo:false},id:'p'+i+'/'+n,ydQuests:[]};
        for(const entry of match.logs){
          run.oneHeart=!!match.oneHeart;run.starved=run.oneHeart&&!!entry.hungerLoss;
          run.crystals=entry.crystals;run.wave=entry.wave;run.won=match.win&&entry.wave===10;
          counters=entry.tasks;career=entry.career||{};
          fl={crystalLost:entry.lost,stats:{kills:entry.kills,tormented:entry.tormented,scared:entry.scared,crystalTaken:entry.thefts}};
          ydRecordWave();seconds+=entry.sec;
        }
        // Exercise the same explicit claims as the office on newer builds.
        if(typeof ydClaimQuest==='function'){
          const ready=ydQuests(p,false).concat(...YD_PERIODS.map(k=>ydBoard(p,k).quests),p.pending.map(ydPendingQuest))
            .filter(q=>q.ready);
          if(ydWeekReady(p))ready.push({period:ydBoard(p,'weekly').period,id:'ruby'});
          for(const q of ready)if(!ydClaimQuest(q.period,q.id).ok)throw Error('unpaid '+q.id);
        }
        for(const [k,v] of Object.entries(targetsByPrice)){
          if(p.coins>=v&&!stats[k]){
            stats[k]=n;
            if(k.startsWith('catalog_')){
              stats['hours_'+k]=seconds/3600;
              stats['days_'+k]=day+1;
            }
          }
        }
        for(const field of Object.keys(itemPrices)){
          if(!stats['exchange_'+field]&&p.coins+p.earnedRubies*YD_CROWNS_PER_RUBY>=itemPrices[field].catalog){
            stats['exchange_'+field]=n;
          }
          if(n===1)for(const [k,costs] of Object.entries(alternatives[field])){
            stats['afford_'+k+'_'+field]=costs.filter(v=>v<=p.coins).length;
          }
        }
        if(n===1){
          stats.first=p.coins;
          stats.firstCareer=ydQuests(p,false).reduce((a,q)=>a+(q.done?q.reward:0),0);
          stats.firstBoard=YD_PERIODS.reduce((a,k)=>a+ydBoard(p,k).quests.reduce((b,q)=>b+(q.done?q.reward:0),0),0);
          stats.firstCombat=p.coins-stats.firstCareer-stats.firstBoard;
          stats.firstProjects=cheapest.filter(k=>k<=p.coins).length;
        }
        if(targetCost && p.coins>=targetCost&&!stats.named)stats.named=n;
        if(n===2) stats.second=p.coins-stats.first;
        if(n===5)stats.five=p.coins;
        if(n===20)stats.twenty=p.coins;
        if(n===10){
          stats.ten=p.coins;
          stats.career10=ydQuests(p,false).reduce((a,q)=>a+(q.done?q.reward:0),0);
          stats.rubies10=p.earnedRubies;
        }
        if(p.coins+p.earnedRubies*YD_CROWNS_PER_RUBY>=totals[0]&&!stats.exchange)stats.exchange=n;
        if(p.coins>=totals[0]&&!stats.current){
          stats.minutes=seconds/60;stats.days=day+1;
          stats.rubies=p.earnedRubies;stats.crowns=p.coins;
        }
        for(const [k,v] of Object.entries(targets))if(!stats[k]&&p.coins>=v)stats[k]=n;
        if(stats.flat&&stats.current&&stats.deep&&stats.twenty&&stats.catalog_scaled)break;
      }
      if(!stats.flat||!stats.catalog_scaled)throw Error('not enough attempts');
      results.push(stats);
    }
    return {results,totals,itemPrices,leafCount:leaves.length,targetCost,maxPath,maxItem,starterOptions:offers.filter(t=>t.price<=6).map(t=>t.id),
      paid:prices.length,prices,cheapest};
  }finally{
    for(const [id,job] of YD_JOBS)job.count=oldCounts.get(id);
    if(oldCareer)ydCareerCounts=oldCareer;
    ydSaveProfile=save;Date.now=oldDate;
    run=oldRun;fl=oldFl;ydProfiles.clear();localStorage.removeItem(key);
  }
};
"""

def median(seq):
    return round(statistics.median(seq),2)

def average(seq):
    return round(statistics.fmean(seq),2)

def pct(seq,n):
    s=sorted(seq)
    return round(s[round((len(s)-1)*n/100)],2)

def pricing(browser,path,folder,rows,version,repeats):
    file=folder/'prices.html'
    text=path.read_text(encoding='utf8')
    assert text.count(HOOK)==1
    file.write_text(text.replace(HOOK,LEDGER+HOOK),encoding='utf8')
    page=browser.new_page(locale='en-US')
    page.route('https://**/*',lambda route:route.abort())
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(file.as_uri())
    assert not errors,errors
    result=[]
    starter=[r for r in rows if r['kit']=='starter']
    # Pace is calendar days per run. Two runs/day share the same daily board.
    scenarios=[('sparse',2),('sparse',1),('starter',1),('starter',0.5),('starter',0.25),
               ('full',1),('chase',1),('wet',1),('winning_only',1),('winning_only',0.25)]
    for name,pace in scenarios:
        sample=[r for r in starter if r['win']] if name=='winning_only' else [r for r in rows if r['kit']==name]
        if not sample: continue
        sim=page.evaluate('window.pricingProbe',[sample,repeats,pace])
        assert not errors,errors
        stats=sim['results']
        first=sim['totals'][0]
        if not result:
            totals=[sim['itemPrices'][t]['catalog'] for t in ('original','scaled')]
            print(version,'paid, old/scaled costs',sim['paid'],totals,flush=True)
        a=lambda k: [s[k] for s in stats]
        row=dict(version=version,combat=name,runs_per_day=1/pace,combat_samples=len(sample),reset_profiles=repeats,
          battle_waves=sum(r['last'] for r in sample),wins=sum(r['win']for r in sample),
          wave5=sum(r['last']>=5 for r in sample),wave8=sum(r['last']>=8 for r in sample),
          wave10=sum(r['last']==10 for r in sample),
          held_mean=average(sum(e['crystals']>0 and not (r.get('oneHeart') and e['hungerLoss']) for e in r['logs'])for r in sample),
          combat_min_mean=average(sum(e['sec'] for e in r['logs'])/60 for r in sample),
          first_crowns_p10=pct(a('first'),10),first_crowns_median=median(a('first')),
          first_crowns_p90=pct(a('first'),90),first_cheap_nodes_median=median(a('firstProjects')),
          max_path=sim['maxPath'],max_path_first=sum(k>=sim['maxPath'] for k in a('first')),
          max_path_two=sum(s['first']+s['second']>=sim['maxPath'] for s in stats),
          max_single=sim['maxItem'],max_single_first=sum(k>=sim['maxItem'] for k in a('first')),
          first_career_mean=average(a('firstCareer')),first_quests_mean=average(a('firstBoard')),
          first_combat_mean=average(a('firstCombat')),first_mean=average(a('first')),
          second_crowns_median=median(a('second')),
          new_bundle_first=sum(k==1 for k in a('named')) if sim['targetCost'] else '',
          new_bundle_cost=sim['targetCost'] or '',new_bundle_runs_median=median(a('named')) if sim['targetCost'] else '',
          crowns_5_median=median(a('five')),crowns_10_median=median(a('ten')),
          career_10_mean=average(a('career10')),rubies_10_mean=average(a('rubies10')),
          crowns_20_median=median(a('twenty')),
          paid_projects=sim['paid'],catalog=first,half_cost_runs_median=median(a('half')),
          runs_p10=pct(a('current'),10),runs_median=median(a('current')),runs_p90=pct(a('current'),90),
          days_median=median(a('days')),combat_hours_median=median([s/60 for s in a('minutes')]),
          rubies_mean=average(a('rubies')),runs_with_rubies_median=median(a('exchange')),
          deep_cost=sim['totals'][1],deep_runs_median=median(a('deep')),
          blanket_cost=sim['totals'][2],blanket_runs_median=median(a('flat')))
        for k in ('tracker','bellkeeper','alarmplate','returngate'):
            row[k+'_runs']=sum(any(e['built'][k] for e in r['logs']) for r in sample)
        for k in ('monsterChases','monsterRetreats','pursuitStrikes','alarmPlates','returnGates',
                  'gateSplits','bellCalls','bellRelays','wetTracks','carrierHunts','carrierContacts','carrierStrikes','calledMonsters','carrierHits','carrierGoblinHits','ydCarrierUnique'):
            row[k]=sum(e.get('events',{}).get(k,0) for r in sample for e in r['logs'])
        for k in ('carrierHits','ydCarrierUnique','pursuitStrikes'):
            row[k+'_wave10']=sum(e.get('events',{}).get(k,0) for r in sample for e in r['logs'] if e['wave']==10)
        row['leaves']=sim['leafCount']
        for field in ('original','scaled'):
            def write_metric(key,value):
                row[key+'_'+field]=value
            for key,amount in sim['itemPrices'][field].items():
                hits=a(key+'_'+field)
                write_metric(key+'_price',amount)
                write_metric(key+'_first',sum(n==1 for n in hits) if amount else '')
                write_metric(key+'_two',sum(n<=2 for n in hits) if amount else '')
                write_metric(key+'_p50',median(hits) if amount else '')
            for key in ('afford_budgets','afford_leaves','afford_projects','catalog',
                        'hours_catalog','days_catalog','exchange'):
                for quantile in (10,50,90):
                    seq=a(key+'_'+field)
                    write_metric(key+'_q'+str(quantile),median(seq) if quantile==50 else pct(seq,quantile))
        result.append(row)
        print(version,name,pace,*(row[k]for k in ['combat_samples','wins','held_mean','first_crowns_median','first_cheap_nodes_median','crowns_10_median','rubies_10_mean','half_cost_runs_median','runs_p10','runs_median','runs_p90','days_median','combat_hours_median','runs_with_rubies_median','deep_runs_median','blanket_runs_median']),flush=True)
    page.close()
    return result

def write_csv(outpath,rows):
    with outpath.open('w',encoding='utf8',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=rows[0]);wr.writeheader();wr.writerows(rows)

def write_crowns_csv(outpath,rows):
    """Polish comparison for spreadsheet import. All crown targets include prerequisites."""
    names={'starter':'Start','sparse':'Bez ulepszeń','full':'Pełna pula kart',
           'chase':'Pogoń','wet':'Mokre tropy','winning_only':'Tylko wygrane startowe'}
    with outpath.open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f,delimiter=';')
        first=True
        for row in rows:
            for field,title in [('original','Poprzedni'),('scaled','Po podwyżce')]:
                def get(key):
                    return row[key+'_'+field]
                cells={
                  'Wersja próby':row['version'],'Scenariusz Auto':names[row['combat']],
                  'Gry dziennie':row['runs_per_day'],'Cennik':title,'Gry w puli':row['combat_samples'],
                  'Profile':row['reset_profiles'],'Wypłata 1 (mediana)':row['first_crowns_median'],
                  'Zakupy z 1 wypłaty (maks. liczba tanich projektów, mediana)':get('afford_budgets_q50'),
                  'Alternatywne końce ścieżek w zasięgu 1 wypłaty (mediana)':get('afford_leaves_q50'),
                  'Wszystkie końce ścieżek':row['leaves'],'Pierwszy projekt od':get('first_price'),
                  'Najtańsza cała ścieżka':get('least_price'),
                  'Alarm i obydwa potwory od zera':get('trio_price'),
                  'Profile z budżetem na alarm i obydwa potwory po 1 grze':get('trio_first')
                }
                for key,label in [('gate','Krata powrotna'),('demon','Demon'),('lich','Licz'),('bundle','4 nowości')]:
                    cells[label+' od zera']=get(key+'_price') or ''
                    cells[label+' (profile z budżetem po 1 grze)']=get(key+'_first')
                    cells[label+' (profile z budżetem po 2 grach)']=get(key+'_two')
                    cells[label+' (gry do zakupu, mediana)']=get(key+'_p50')
                cells.update({
                  'Budżet po 10 grach (mediana)':row['crowns_10_median'],
                  'Budżet po 20 grach (mediana)':row['crowns_20_median'],
                  'Płatne projekty':row['paid_projects'],'Cały katalog':get('catalog_price'),
                  'Gry do połowy kosztu (mediana)':get('half_p50'),
                  'Gry do pełnego kosztu P10':get('catalog_q10'),
                  'Gry do pełnego kosztu (mediana)':get('catalog_q50'),
                  'Gry do pełnego kosztu P90':get('catalog_q90'),
                  'Dni do pełnego kosztu (mediana)':get('days_catalog_q50'),
                  'Godziny walki 1× do pełnego kosztu (mediana)':get('hours_catalog_q50'),
                  'Gry z wymianą wszystkich zdobytych rubinów (mediana)':get('exchange_q50')
                })
                if first:
                    writer.writerow(cells)
                    first=False
                writer.writerow([str(v).replace('.',',') if isinstance(v,float) else v for v in cells.values()])

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before',type=Path)
    parser.add_argument('--after',type=Path,default=ROOT/'index.html')
    parser.add_argument('--first-seed',type=int,default=8410)
    parser.add_argument('--seeds',type=int,default=16)
    parser.add_argument('--batches',type=int,default=2,help='repeat with a seed offset of 100')
    parser.add_argument('--repeats',type=int,default=64,help='calendar replays per scenario')
    parser.add_argument('--out',type=Path,default=Path('prices.csv'))
    parser.add_argument('--crowns-out',type=Path,help='Polish CSV comparing original and scaled budgets')
    opt=parser.parse_args()
    output=[]
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        before=None
        for path in (opt.before,opt.after):
            if path is None:continue
            text=path.read_text(encoding='utf8')
            version=text.split("release:'")[1].split("'")[0]
            kits=['starter','sparse','full']
            if 'alarmplate' in text:kits.extend(['chase','wet'])
            samples=[]
            for n in range(opt.batches):
                samples.extend(sample_file(browser,path,Path(work),opt.seeds,opt.first_seed+100*n,kits))
            starter=[r for r in samples if r['kit']=='starter']
            if before is not None:
                for a,b in zip(before,starter):
                    assert (a['seed'],a['strategy'],a['logs'][0]['opening'])==(b['seed'],b['strategy'],b['logs'][0]['opening'])
            before=starter
            output.extend(pricing(browser,path,Path(work),samples,version,opt.repeats))
        browser.close()
    write_csv(opt.out,output)
    if opt.crowns_out: write_crowns_csv(opt.crowns_out,output)
if __name__=='__main__':main()
