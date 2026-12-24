"""The ten omens added in 0.37.0: each one is played in a real raid and its rule is measured.
After build.py run CHROMIUM=/path/to/chromium python qa/omens.py. YATD_SCREENSHOTS=dir keeps the pictures of the omen boxes."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
NEW=['banquet','loudheart','storm','darkness','family','apprentices','inspection','hush','twoparties','debtday']
FIXTURE=r"""window.omenQA=(()=>{
  function set(id,wave=6){
    ydPlay(false);run.stage=ONB_FULL;run.wave=wave;run.omens={[wave]:id};run.breachNew=0;
    if(id==='debtday')run.returners=[{type:'warrior',nm:['Borys','Borys'],lvl:5,back:wave+5,times:1,gear:[],trait:null}];
    run.next=null;run.builtFor=0;startBuild();closeModal();
    return run.next;
  }
  function raid(id,watch){
    const party=set(id);
    if(id==='twoparties'&&!fl.breach){   // the starting dungeon is too small for the guild's tunnel: make one in the first room
      const R=fl.rooms.find(r=>r.kind==='room'&&r.id!==fl.heart.room&&r.key!==run.layout.entrance)||fl.rooms.find(r=>r.kind==='room');
      const at=[];
      for(let x=R.x0;x<=R.x1;x++)for(const [y,o] of [[R.y0-1,-1],[R.y1+1,1]])if(tileAt(x,y)===WALL&&tileAt(x,y+o)===ROCK&&!fl.items.has(key(x,y))&&walkable(x,y-o))at.push({cell:R.key,x,y,ox:0,oy:o});
      for(let y=R.y0;y<=R.y1;y++)for(const [x,o] of [[R.x0-1,-1],[R.x1+1,1]])if(tileAt(x,y)===WALL&&tileAt(x+o,y)===ROCK&&!fl.items.has(key(x,y))&&walkable(x-o,y))at.push({cell:R.key,x,y,ox:o,oy:0});
      run.layout.breach={...at[0],fresh:true,born:run.wave};rebuildDungeon(true);
      if(!fl.breach)throw Error('no breach');
    }
    startWave();
    const seen={party:party.map(e=>({lvl:e.lvl,trait:e.trait,natural:e.natural38,inv:e.inv.map(x=>x.type),bond:!!e.bond,recruit:!!e.recruit,returning:!!e.returning})),ways:[],wet:0,times:[]};
    let n=0;
    for(let i=0;i<4000&&fl.ending===null;i++){
      realNow+=.05;step(.05);
      while(n<fl.heroes.length){const h=fl.heroes[n++];seen.times.push(Math.round(fl.time*10)/10);seen.ways.push(fl.spawnAt);if(statusOn(h,'wet'))seen.wet++}
      if(n===party.length&&fl.time>45&&!watch)break;
    }
    seen.errors=PERF.errs.splice(0);seen.debts=fl.stats.debts||0;return seen;
  }
  const hit=(type)=>{const h=fl.heroes.find(x=>!x.dead&&!x.fled);return ydOmenHit(h,type,'trap')};
  return {set,raid,hit,ids:()=>Object.keys(OMENS),
    box(id){document.querySelector('#omen-qa')?.remove();const d=el('div');d.id='omen-qa';d.style.cssText='position:fixed;left:0;top:0;width:370px;z-index:99999;background:#14151f;padding:8px';d.append(omenBox(id));document.body.append(d);return d.innerText},
    ess(){const k=[];fl.phase='raid';k.push(essMultNow());const o=run.omens[run.wave];run.omens[run.wave]=null;k.push(essMultNow());run.omens[run.wave]=o;return k},
    debt(){const h=fl.heroes.find(x=>x.returning);const a=fl.essence+fl.fed+(run.satiety||0);ydOmenDebt(h,heroPos(h));ydOmenDebt(h,heroPos(h));return [fl.stats.debts,!!h.debtPaid]},
    beat(){const h=fl.heroes.find(x=>!x.dead&&!x.fled&&!x.boss);h.room=fl.heart.room;const f=h.fear;fl.ending=null;fl.fearless=false;ydOmenTick(4);return h.fear-f},
    pool(){ydPlay(false);run.stage=ONB_FULL;run.returners=[];const s=new Set();for(let i=0;i<900;i++){run.omens={};run.wave=6;const o=omenOf(6);if(o)s.add(typeof o==='string'?o:run.omens[6])}return [...s]},
    hush(){fl.deaths=[];return omenK(run.wave,'hush')}
  };
})();
"""
html=(ROOT/'index.html').read_text(); assert html.count(MARKER)==1
out=os.environ.get('YATD_SCREENSHOTS')
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as play:
    page=Path(tmp)/'index.html'; page.write_text(html.replace(MARKER,FIXTURE+MARKER))
    b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for lang in ('pl','en'):
        p=b.new_page(locale=lang,device_scale_factor=2); errors=[]
        p.on('pageerror',lambda e:errors.append(e.message+str(e.stack)))
        p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
        p.goto(page.as_uri()); p.wait_for_timeout(1200); assert not errors,errors
        ids=p.evaluate('omenQA.ids()'); assert len(ids)==20 and all(i in ids for i in NEW),ids
        for id in NEW:
            text=p.evaluate('id=>omenQA.box(id)',id)
            assert 'undefined' not in text and '—' not in text and len(text)>50,(id,text)
            assert p.evaluate("()=>{const i=document.querySelector('#omen-qa img');return !!i&&i.src.length>300}"),(id,'no picture')
            if out:
                Path(out).mkdir(parents=True,exist_ok=True); p.locator('#omen-qa').screenshot(path=f'{out}/omen-{lang}-{id}.png')
        p.evaluate("document.querySelector('#omen-qa').remove()")
        if lang=='en': p.close(); continue
        for id in NEW:
            s=p.evaluate('id=>omenQA.raid(id)',id); party=s['party']
            assert not s['errors'],(id,s['errors'][:2])
            assert len(s['times'])==len(party),(id,'not everybody came in',s)
            if id=='banquet': a,c=p.evaluate('omenQA.ess()'); assert abs(a/c-1.2)<.001,(a,c)
            if id=='loudheart': n=p.evaluate('omenQA.beat()'); assert n>0,n
            if id=='storm':
                assert s['wet']==len(party),s
                p.evaluate("omenQA.raid('storm')"); assert p.evaluate("[omenQA.hit('fire'),omenQA.hit('shock'),omenQA.hit('pierce')]")==[.75,1.3,1]
            if id=='family': assert sum(e['bond'] for e in party)>=len(party)-1,party
            if id=='apprentices':
                new=[e for e in party if e['recruit']]; assert len(new)>=2 and all(e['trait'] and e['trait']==e['natural'] for e in new) and len(party)==6,party
                assert max(e['lvl'] for e in new)<party[0]['lvl']-3,party
            if id=='inspection': assert all('charm' in e['inv'] or 'amulet' in e['inv'] for e in party),party
            if id=='twoparties':
                half=-(-len(party)//2); assert s['ways'][:half]==['ent']*half and set(s['ways'][half:])=={'breach'},s
                assert s['times'][half]-s['times'][half-1]>=11.9,s['times']
            if id=='debtday': assert any(e['returning'] for e in party) and (s['debts']==1 or p.evaluate('omenQA.debt()')==[1,True]),party
            print('ok',id,len(party),'heroes',s['times'][-1],flush=True)
        # Without anybody who got away there is no Day of Debts.
        pool=p.evaluate('omenQA.pool()'); assert len(pool)==19 and 'debtday' not in pool,pool
        assert not errors,errors; p.close()
    b.close()
print('PASS omens')
