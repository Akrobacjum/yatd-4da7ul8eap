"""The four bosses added in 0.36.2: who is chosen, what each of them does in a raid, what is left after the wave.
After build.py run CHROMIUM=/path/to/chromium python qa/bosses.py. YATD_SCREENSHOTS=dir keeps the pictures of the boss boxes."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
KINDS={'bailiff':5,'tamer':5,'breaker':5,'exlord':10}
FIXTURE=r"""window.bossQA=(()=>{
  const ok=(v,m)=>{if(!v)throw Error(m)};
  function set(kind,wave,party){
    ydPlay(false);run.stage=ONB_FULL;run.wave=wave;run.bosses={[wave]:kind};run.omens={[wave]:null};run.breachNew=0;run.next=null;run.builtFor=0;
    startBuild();closeModal();return run.next;
  }
  function put(type,x,y){const M=ITEMS[type],hp=M.hp||0;const it={type,x,y,lvl:1,cd:0,anim:0,power:1,hp,max:hp,gx:x+.5,gy:y+.5,lf:0,lh:0,lp:0,shot:0,foeT:0};fl.items.set(key(x,y),it);return it}
  const boss=()=>fl.heroes.find(h=>h.boss);
  const tick=n=>{for(let i=0;i<n&&fl.ending===null;i++){realNow+=.05;step(.05)}};
  function inside(kind,wave){   // the wave has started and the boss stands in the dungeon
    const party=set(kind,wave);startWave();for(let i=0;i<400&&!boss();i++)tick(1);const h=boss();ok(h&&h.bossKind===kind,'boss '+kind);return h;
  }
  const spot=(slot,r,near=boss())=>{for(const [x,y] of fl.rooms[r].tiles.slice().sort((a,b)=>Math.hypot(a[0]-near.x,a[1]-near.y)-Math.hypot(b[0]-near.x,b[1]-near.y)))if(slotOf(x,y)===slot&&!fl.items.has(key(x,y))&&!fl.heroes.some(h=>h.x===x&&h.y===y))return [x,y]};
  return {
    party(kind,wave){const p=set(kind,wave),e=p[0];return {boss:e.boss,kind:e.bossKind,type:e.type,name:bossName(e),classes:p.map(x=>x.type),max:e.max,courage:e.courage}},
    box(kind,wave){const e=set(kind,wave)[0];document.querySelector('#boss-qa')?.remove();const d=el('div');d.id='boss-qa';d.style.cssText='position:fixed;left:0;top:0;width:370px;z-index:99999;background:#14151f;padding:8px';d.append(bossBox(e));document.body.append(d);return d.innerText},
    pick(){   // a new account, then variety without repeats
      ydPlay(false);localStorage.removeItem('yatd15-boss');const best=ydReadProfile().bestWave;run.tutorial=false;const out={first:null,row:[],endless:[]};
      ydReadProfile().bestWave=0;userStarted=true;run.bosses={};out.first=ydBossKind(5);
      localStorage.setItem('yatd15-boss',JSON.stringify({champion:'champion',final:'final'}));
      let last='champion';for(let i=0;i<40;i++){run.bosses={};const k=ydBossKind(5);out.row.push([last,k]);localStorage.setItem('yatd15-boss',JSON.stringify({champion:k}));last=k}
      run.bosses={};for(const n of [5,15,25,35]){const k=ydBossKind(n);out.endless.push(k);localStorage.setItem('yatd15-boss',JSON.stringify({champion:k}))}
      ydReadProfile().bestWave=best;return out;
    },
    bailiff(){
      const h=inside('bailiff',5),r=h.room;[...fl.items.values()].forEach(it=>{if(slotRoom(it.type,it.x,it.y)===r)fl.items.delete(key(it.x,it.y))});
      const a=put('spikes',...spot('floor',r)),b=put('spikes',...spot('floor',r));b.lvl=3;h.bossRooms=new Set();ydBossTick();
      const first=[a.jamUntil>fl.time,Math.round(b.jamUntil-fl.time)];ok(!fire(b,1),'a sealed trap fired');b.jamUntil=0;ydBossTick();const again=b.jamUntil>fl.time;
      const d=put('decoy',...spot('floor',r));h.bossRooms=new Set();ydBossTick();
      return {first,again,decoy:d.jamUntil>fl.time&&!(b.jamUntil>fl.time)};
    },
    tamer(){
      const h=inside('tamer',5),n=fl.items.size,at=spot('floor',h.room),m=put('goblin',...at);h.bossCd=0;ydBossTick();
      ok(h.pet===m&&!fl.items.has(key(...at))&&fl.pets.length===1,'not tamed');const other=put('ogre',...spot('floor',h.room));ydBossTick();ok(h.pet===m,'two at a time');
      const copy=ydUnpackGraph(ydPackGraph({fl})).fl;ok(copy.pets[0]===copy.heroes.find(x=>x.boss).pet,'save');
      h.hp-=.12*h.max;ydBossTick();ok(!h.pet&&!fl.pets.length&&[...fl.items.values()].includes(m),'not released');
      h.bossCd=0;ydBossTick();ok(h.pet,'second');const p=h.pet;h.dead=true;ydBossTick();ok([...fl.items.values()].includes(p),'released by death');return {items:fl.items.size-n};
    },
    breaker(){   // a ring of rooms: from one side of it a wall away from the short way
      const h=inside('breaker',5),L=run.layout;const cells=[...L.cells.keys()];
      const start=L.cells.get(L.entrance);let from=null;
      for(let tries=0;tries<2&&!from;tries++){
        // dig a long way round: down from the entrance, one aside
        for(const k of [...L.cells.keys()])if(ydShortcut(k)){from=k;break}
        if(!from){const add=(a,dx,dy)=>{const c=L.cells.get(a),k=cellKey(c.cx+dx,c.cy+dy);if(!L.cells.has(k))digRoom(L,a,c.cx+dx,c.cy+dy);return L.cells.has(k)?k:null};
          const H=L.heartKey,adj=new Map();for(const k of cells)for(const side of [-1,1]){const a=add(k,side,0);if(a){add(a,0,1)}}ok(rebuildRaid()!==null,'rebuild')}
      }
      if(!from)return {skipped:true};
      const before=L.edges.size,R=fl.rooms.find(r=>r.key===from),d0=layoutDist({entrance:L.heartKey,cells:L.cells,edges:L.edges}).get(from);
      const t=R.tiles.find(q=>walkable(...q)&&!fl.items.has(key(...q)));Object.assign(h,{x:t[0],y:t[1],tx:t[0],ty:t[1],nx:null,ny:null,room:R.id,state:'walk',path:[]});fl.time=Math.max(fl.time,6);h.breakLook=-1;
      ydBossTick();ok(h.breakAt,'no windup');fl.time+=1.3;h.room=R.id;ydBossTick();
      const d1=layoutDist({entrance:L.heartKey,cells:L.cells,edges:L.edges}).get(from),e=L.edges.get(fl.wallBroken);
      ok(e&&e.broken&&L.edges.size===before+1,'no wall');ok(!snapshotLayout().edges.some(q=>edgeKey(q[0],q[1])===fl.wallBroken),'the hole was saved');
      const heart=fl.wallBroken.split('|').includes(L.heartKey);h.breakLook=-1;ydBossTick();ok(!h.breakAt,'twice');
      const seen=fl.rooms.find(r=>r.key===fl.wallBroken).tiles.every(q=>fl.known[q[1]*WW+q[0]]);
      tick(200);fl.phase='summary';run.builtFor=0;startBuild();closeModal();
      return {d0,d1,heart,seen,left:[...L.edges.values()].some(e=>e.broken),errors:PERF.errs.splice(0)};
    },
    exlord(){
      const h=inside('exlord',10),r=h.room;const a=put('spikes',...spot('floor',r)),out=[];
      for(const k of [.8,.74,.6,.49,.24,.1]){a.jamUntil=0;h.hp=k*h.max;ydBossTick();out.push(a.jamUntil>fl.time?Math.round(a.jamUntil-fl.time):0)}
      return {out,rage:h.raged,hold:statusOn(h,'root')};
    },
    raid(kind,wave){
      const party=set(kind,wave);startWave();let n=0;while(fl.ending===null&&fl.phase==='raid'&&n++<9000){realNow+=.05;step(.05)}
      return {n:party.length,errors:PERF.errs.splice(0),power:fl.stats.bossPower||0,time:Math.round(fl.time),pets:(fl.pets||[]).length};
    },
    raidOver(){return fl.phase}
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
        for kind,wave in [*KINDS.items(),('champion',5),('final',10)]:
            text=p.evaluate('([k,w])=>bossQA.box(k,w)',[kind,wave])
            assert 'undefined' not in text and '—' not in text and ('Słaby punkt' if lang=='pl' else 'Weak spot') in text,(kind,text)
            if out: Path(out).mkdir(parents=True,exist_ok=True); p.locator('#boss-qa').screenshot(path=f'{out}/boss-{lang}-{kind}.png')
        p.evaluate("document.querySelector('#boss-qa').remove()")
        if lang=='en': p.close(); continue
        for kind,wave in KINDS.items():
            s=p.evaluate('([k,w])=>bossQA.party(k,w)',[kind,wave]); assert s['kind']==kind and s['classes'].count(s['type'])==1,s
        s=p.evaluate('bossQA.pick()'); assert s['first']=='champion' and all(a!=c for a,c in s['row']) and len({c for _,c in s['row']})==4 and len(set(s['endless']))==4,s
        s=p.evaluate('bossQA.bailiff()'); assert s=={'first':[False,8],'again':False,'decoy':True},s; print('ok bailiff')
        s=p.evaluate('bossQA.tamer()'); print('ok tamer',s)
        s=next(r for r in (p.evaluate('bossQA.breaker()') for _ in range(30)) if not r.get('skipped')); assert s.get('d1',9)<s.get('d0',0) and not s['heart'] and s['seen'] and not s['left'] and not s['errors'],s; print('ok breaker',s)
        s=p.evaluate('bossQA.exlord()'); assert s['out']==[0,12,0,12,12,0] and not s['rage'],s; print('ok exlord')
        for kind,wave in KINDS.items():
            s=p.evaluate('([k,w])=>bossQA.raid(k,w)',[kind,wave]); assert not s['errors'] and not s['pets'],(kind,s); print('raid',kind,s,flush=True)
        assert not errors,errors; p.close()
    b.close()
print('PASS bosses')
