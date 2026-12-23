"""Rotating board catalog and wave receipts in the full and demo builds.

Run after python build.py and python build.py --demo. The disposable pages
use private, offline profiles and the same job closures as the game.
"""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.inspectPool = () => {
  const check = (v, label) => { if (!v) throw Error(label); };
  const demo = window.YD.demo;
  const fresh = {...ydReadProfile(demo), owned:[...YD_KIT], bestWave:0, daily:null, weekly:null};
  const full = {...fresh, owned:[...YD_KIT,...YD_STOCK.filter(o=>o.price).map(o=>o.id)], bestWave:10,
    workshop:{levels:Object.fromEntries(Object.keys(ACTIVE).map(t=>[t,3]))}};
  const eligible = (id,p) => ydJobAvailable(YD_JOBS.get(id),p,demo);
  const rows = ydExtraContracts();
  check(rows.length >= 90 && YD_JOBS.size === rows.length + 15, 'ID collision or missing definition');
  const ids = [...YD_JOBS.keys()];
  check(new Set(ids.map(id=>YD_JOBS.get(id).name)).size === ids.length, 'duplicate title');
  check(new Set(ids.map(id=>YD_JOBS.get(id).desc)).size === ids.length, 'duplicate instructions');
  for (const [id,j] of YD_JOBS) {
    check(j.name && j.desc && !/kryształ|crystal|undefined/i.test(j.name+j.desc), id+' translation');
    check([j.daily,j.weekly,j.reward].every(n=>Number.isSafeInteger(n)&&n>0), id+' target');
    check(j.weekly > j.daily && j.weekly >= 4, id+' weekly scale');
    check(eligible(id,full) === !(demo && ['resolute','challenge'].includes(id)), id+' impossible with full permits');
  }
  check(!eligible('fifth_wave',fresh) && eligible('fifth_wave',{...fresh,bestWave:4}), 'fifth wave');
  check(!eligible('resolute',{...full,bestWave:5}), 'seventh wave too early');
  const needs = {
    hit_fire:'fire', fear_mirror:'mirror', revive:'lich', temper:'goblin spikes fire',
    relay:'alarmplate bellkeeper', wet_trail:'tracker flood', pursuit:'tracker',
    react_shock:'flood bolt', react_frost:'flood r_ice', react_outbreak:'zombie ogre',
    react_spark:'oilslick bolt', react_webfire:'web fire', react_cornered:'snare portrait', react_frenzy:'spikes rats upgrade',
    react_seep:'spikes upgrade miasma', react_detonate:'miasma fire', arsenal:'k_armory arrows spikes',
    den:'k_goblin goblin', prison:'k_prison cage', burial:'r_crypt coffin', exhibition:'k_gallery portrait'
  };
  for (const [id,requirements] of Object.entries(needs)) {
    check(!eligible(id,fresh), id+' leaked to starter');
    for (const missing of requirements.split(' ')) {
      check(!eligible(id,{...full,owned:full.owned.filter(t=>t!==missing)}), id+' missing '+missing);
    }
  }
  // Draw with every intermediate research inventory. Starter candidates must
  // be plentiful even if both active sets and rerolled jobs are unavailable.
  const starter = ids.filter(id=>eligible(id,fresh));
  check(starter.length >= 35, 'starter pool too small');
  for (let n=YD_KIT.length;n<=full.owned.length;n++) {
    const p={...fresh,bestWave:Math.min(demo?5:10,n-YD_KIT.length), owned:full.owned.slice(0,n),workshop:full.workshop};
    ydRotateBoards(p, Date.now(), demo);
    const drawn = YD_PERIODS.flatMap(k=>p[k].slots.map(q=>q.id));
    check(new Set(drawn).size===6 && drawn.every(id=>eligible(id,p)), 'bad initial draw '+n);
    for(const k of YD_PERIODS) {
      const pool=ydCandidates(p,k,p[k].day,demo,7);
      check(pool.length>=3 && pool.every(id=>!drawn.includes(id) && eligible(id,p)), 'bad redraw '+k+' '+n);
    }
  }

  const oldRun=run, oldFl=fl;
  try {
    run={wave:1,crystals:1,ydReadyQuests:[]};
    fl={stats:newStats(),items:new Map(),heroes:[],rooms:[],byType:{},hunger:{}};
    const value=id=>YD_JOBS.get(id).count(fl.stats);
    for (const [id] of rows) check(value(id)===0, id+' passive credit on empty wave');
    const one={hp:40,max:100}, two={hp:100,max:100,fear:1}, healthy={hp:100,max:100};
    fl.heroes.push(one,two,healthy);
    for(const h of fl.heroes) tormentTick(h,15);
    tormentTick(one,15);
    tormentDread(one,10);
    check(value('hours')===45 && value('patience')===1 && value('interest')===6, 'torment time');
    check(value('twins')===1 && !value('witness') && !value('scar'), 'live heroes');
    one.fled=true; two.dead=true;
    check(value('witness')===1 && value('scar')===1, 'living survivor only');
    fl.stats.scared=1;
    check(value('mercy')===1, 'scare without a kill');
    fl.stats.kills=1;
    check(!value('mercy'), 'mercy awarded on kill');
    fl.byType.arrows={hits:1}; fl.byType.spikes={hits:2};
    fl.rooms.push({rk:'armory',visited:false});
    check(value('crossfire')===1 && !value('arsenal'), 'empty armory');
    fl.rooms[0].visited=true;
    check(value('arsenal')===1, 'visited armory');
    run.starved=true;
    check(!value('arsenal') && !value('twins'), 'starved heart');
    run.starved=false;
    run.crystals=0;
    check(!value('arsenal') && !value('twins'), 'stolen heart');
    run.crystals=1;

    // Exercise every wave reader with all recognized sources available.
    const fields='tormentG panics scared loneTime crystalSaved roomsVisited loot goblinAssists '+
      'maxCombo fearDealt falls cages gateSplits baits cursed caltrops bellTolls lullNaps '+
      'ogreGuard ogreThrows shamanHeal skelUp lichRaise impStole batScatter alarmPlates '+
      'bellRelays wetTracks carrierHunts returnGates coatedHits slips hushUnlearned ncLured tolls swallowed ncPushed chests hoards signposts graves forgot slagHeal quenched bombsEaten';
    for (const field of fields.split(' ')) fl.stats[field]=125;
    Object.assign(fl.stats,{tormented:3,kills:0,monstersLost:0,
      reactions:{shock:2,blaze:3,steam:1,frost:1,seep:1,detonate:1,outbreak:1,spark:1,webfire:1,cornered:1,frenzy:1}});
    fl.hunger.fedWave=true;
    for(const t of Object.keys(ACTIVE)) fl.byType[t]={hits:2,dmg:9,passiveDmg:50,fear:20.9};
    for(const type of ['warlord','goblin']) fl.items.set(type,{type,hp:3});
    for(const rt of Object.values(ROOMTYPES)) fl.rooms.push({rt,visited:true});
    for(const rk of Object.values(KINDS)) fl.rooms.push({rk,visited:true});
    fl.rooms.push({id:99,visited:true});fl.bRooms={gargoyle:new Set([99])};
    for (const [id] of rows) {
      if(id==='challenge')continue;   // credited at the end of a scored attempt, see qa/daily.py
      run.wave=id==='fifth_wave'?5:7; run.omens={7:Object.keys(OMENS)[0]}; (fl.careerScene||={}).boss=1;
      check(Number.isSafeInteger(value(id)) && value(id)>0, id+' count');
    }
    check(value('react_shock')===2 && value('react_blaze')===3 && value('fear_mirror')===20, 'source attribution');
    fl.items.get('goblin').temp=true;
    check(!value('den') && !value('banner'), 'temporary allies counted');
    fl.items.get('goblin').temp=false;
    fl.items.get('goblin').down=true;
    check(!value('den') && !value('banner'), 'downed allies counted');

    // The amount alone completes a weekly, in a single run, in any office tier.
    fl.heroes=[one];
    for(const [permits,scale] of [[0,4],[10,5],[30,6]]) {
      const p={...fresh,owned:full.owned.slice(0,YD_KIT.length+permits),workshop:full.workshop};
      ydRotateBoards(p, Date.now(),demo);
      p.weekly.slots=['hours','twins','scar'].map(id=>ydNewSlot(p,'weekly',id));
      p.daily.slots=['panic','crossfire','flight'].map(id=>ydNewSlot(p,'daily',id));
      const goal=ydSlotGoal(p.weekly.slots[0],'weekly');
      check(goal===Math.ceil(YD_JOBS.get('hours').weekly*scale/4),'weekly tier');
      run.id='rotation';
      for(const [time,ready] of [[goal-1,false],[1,true]]) {
        one.tormentTime=time;
        ydCreditBoards(p,demo);
        p.weekly=ydReadBoard(JSON.parse(JSON.stringify(p.weekly)),'weekly');
        const q=ydBoard(p,'weekly').quests[0];
        check(q.progress===(ready?goal:goal-1) && q.ready===ready, 'weekly in one run');
      }
    }
    return {starter:starter.length, available:ids.filter(id=>eligible(id,full)).length,
      texts:rows.map(([id,name,desc])=>[id,name,desc])};
  } finally {run=oldRun;fl=oldFl;}
};
"""


def check():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for filename in ['index.html', 'demo.html']:
            source = (ROOT / filename).read_text(encoding='utf8')
            assert source.count(HOOK) == 1
            url = Path(work) / filename
            url.write_text(source.replace(HOOK, INSPECT + HOOK), encoding='utf8')
            texts = []
            for locale in ['pl-PL', 'en-US']:
                page = browser.new_page(locale=locale, offline=True)
                errors = []
                page.on('pageerror', lambda e: errors.append(e.stack))
                page.goto(url.as_uri())
                result = page.evaluate('inspectPool()')
                assert not errors, errors
                texts.append(result['texts'])
                page.close()
            for pl, en in zip(*texts):
                assert pl[0] == en[0] and pl[1] != en[1] and pl[2] != en[2], (pl, en)
            print(filename, 'PL/EN OK', result['starter'], 'starter,', result['available'], 'with permits')
        browser.close()


if __name__ == '__main__':
    check()
