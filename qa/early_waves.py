"""Paired smoke test for opening balance on the compiled game.

python build.py
CHROMIUM=/path/to/chromium python qa/early_waves.py --before /path/to/old/index.html
Use --raw /tmp/runs.json for individual samples. All times are simulated.
For the full ten-wave run pass --waves 10 --normal-only. To reproduce the
1.32 paired study use --seeds 16 in four separate invocations with --first-seed
7110, 7310, 8110 and 8310. Classic deliberately
hits the normal zone, never simulating a human player's reaction time. "score"
includes feeding the heart; "net" is the purse delta including fixed income.
"taken" counts pickups, whereas "lost" counts successful escapes.
"""
import argparse
import json
import os
import statistics
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
from strategy import BOT, HOOK, ROOT

# Reuse the two starter-only strategies and their card choices unchanged.
# 'idle' has only the game's initial traps; it stops after wave one.
def opening_bot():
    js = BOT
    for target, replacement in [
        ("difficulty,initialSeed]", "difficulty,initialSeed,mode,limit]"),
        ("mode:'auto'", "mode"),
        ("newRun(false);", "newRun(false); if(run.yd.mode!==mode || run.yd.difficulty!==difficulty) throw Error('Wrong settings');"),
        ("n<=10", "n<=limit"),
        ("if(n>1)upgrade();", "if(strategy!=='idle'){ if(n>1)upgrade();"),
        ("const stock=Math.round(fl.essence);", """}
      const stock=fl.essence, hp=run.next.reduce((s,h)=>s+h.max,0);
      const opening=n===1 ? JSON.stringify([path,run.next.map(h=>h.type),
        [...fl.items.values()].map(it=>[it.x,it.y,it.type,it.lvl])]) : null;"""),
        ("step(.05);", """if(mode==='classic' && fl.check) {
          const c=fl.check; resolveCheck((c.g0+c.g1)/2); clearCheck();
        }
        step(.05);"""),
        ("if(fl.check || fl.stats.autoCrits)", "if(mode==='auto' && (fl.check || fl.stats.autoCrits || fl.stats.checkCrit))"),
        ("sec:Math.round(fl.time)", """opening,hp,sec:+fl.time.toFixed(2),earned:+(run.essence-stock).toFixed(2),
        lost:+!!fl.crystalLost"""),
        ("score:Math.round(fl.score)", "score:+fl.score.toFixed(2)"),
        ("n===10", "n===limit"),
        ("return {strategy,difficulty", "return {strategy,mode,difficulty")
    ]:
        if js.count(target) != 1:
            raise ValueError(f'Update opening benchmark for strategy.py at {target}')
        js = js.replace(target, replacement)
    return js


def simulate(browser, folder, version, path, seeds, waves, normal_only, first_seed=7110):
    game = path.read_text(encoding="utf-8")
    assert game.count(HOOK) == 1
    file = folder / (version + '.html')
    file.write_text(game.replace(HOOK, opening_bot() + HOOK), encoding='utf-8')
    page = browser.new_page()
    page.route('https://**/*', lambda route: route.abort())
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(file.as_uri())
    assert not errors, errors
    cases = [('normal','auto',s,waves) for s in ('fort','line')]
    if not normal_only:
        cases += [('normal','auto','idle',1), ('easy','auto','line',1),
                  ('hard','auto','line',1), ('normal','classic','line',1)]
    runs = []
    for seed in range(first_seed, first_seed + seeds):
        for difficulty, mode, strategy, limit in cases:
            result = page.evaluate('window.testStrategy', [strategy, difficulty, seed, mode, limit])
            assert not errors, errors
            runs.append(result)
    page.close()
    return runs


def summary(runs):
    groups = {}
    for run in runs:
        kind = run['difficulty'], run['mode'], run['strategy']
        for wave in run['logs']:
            groups.setdefault((*kind, wave['wave']), []).append(wave)
    for case, logs in groups.items():
        means = {k: round(statistics.fmean(w[k] for w in logs), 2)
                 for k in ('hp', 'sec', 'score', 'earned', 'kills', 'crystals')}
        print(*case, len(logs), *means.values(), sum(w['hungerLoss'] for w in logs),
              sum(w['thefts'] for w in logs), sum(w['lost'] for w in logs), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before', type=Path)
    parser.add_argument('--after', type=Path, default=ROOT/'index.html')
    parser.add_argument('--seeds', type=int, default=12)
    parser.add_argument('--first-seed', type=int, default=7110)
    parser.add_argument('--waves', type=int, default=4, choices=range(1,11))
    parser.add_argument('--normal-only', action='store_true')
    parser.add_argument('--raw', type=Path)
    args = parser.parse_args()
    runs = {}
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        for version, path in [('before',args.before), ('after',args.after)]:
            if path:
                runs[version] = simulate(browser, Path(work), version, path, args.seeds,
                                         args.waves, args.normal_only, args.first_seed)
                print(version, 'difficulty mode strategy wave n hp sec score net kills crystals hungerLosses taken lost')
                summary(runs[version])
                if args.waves == 10:
                    full = [x for x in runs[version] if x['mode']=='auto' and
                            x['difficulty']=='normal' and x['strategy']!='idle']
                    print('Normal Auto runs', len(full), 'reached 10',
                          sum(x['last']==10 for x in full), 'wins', sum(x['win'] for x in full))
        browser.close()
    if args.raw:
        args.raw.write_text(json.dumps(runs, indent=2))
    if args.before:
        for old,new in zip(runs['before'],runs['after']):
            assert old['logs'][0]['opening'] == new['logs'][0]['opening'], f"Opening mismatch {new['seed']}, {new['strategy']}"


if __name__ == '__main__':
    main()
