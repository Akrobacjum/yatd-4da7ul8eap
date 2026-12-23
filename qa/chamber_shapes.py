"""Construction tools, pathfinding and saved chamber footprints. Run after build.py."""
from pathlib import Path
import tempfile
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
test = r"""
window.testChambers=async()=>{
  await ydCardCollectionReady;
  const ok=(v,msg)=>{if(!v)throw Error(msg);};
  const dismiss=()=>{for(let i=0;i<30&&modalKind;i++) closeModal();};
  userStarted=true; dismiss(); newRun(false); dismiss();
  fl.essence=50000;run.unlocked=new Set(Object.keys(ITEMS));fl.items.clear();
  // Three adjoining plots, with centred passages. Compatible with pre-shape saves.
  const L=run.layout;
  L.cells.clear();L.edges.clear();delete L.breach;
  L.entrance='1,0';L.heartKey='1,2';L.entX=12;
  for(let i=0;i<3;i++) {
    L.cells.set('1,'+i,{cx:1,cy:i,x0:10,x1:14,y0:2+i*CELL,y1:6+i*CELL,objs:[],lvl:0,born:1});
  }
  for(let i=1;i<3;i++) {
    {const e=makeEdge(L,'1,'+(i-1),'1,'+i);e.pa=e.pb=12;}
  }
  rebuildDungeon(true);clearUndo();
  const floor=()=>JSON.stringify(fl.rooms.map(r=>[r.tiles,r.lvl,r.rk,r.rt,roomCap(r)]));
  const legacy=floor(),doors=()=>JSON.stringify([...fl.doors.keys()]);
  const use=(tool,k='1,1')=>{
    const m=toolMarkers(tool).find(m=>m.room===k);
    ok(m && applyTool(m),'construction '+tool+' '+k);
  };
  function check() {
    const {dist}=bfs(fl.ent.ix,fl.ent.iy,{noDanger:true});
    const seen=(x,y)=>dist[y*WW+x]>=0;
    ok(fl.heartAdj.length===4 && fl.heartAdj.every(t=>seen(...t)),'heart inaccessible');
    for(const R of fl.rooms) {
      for(const [x,y] of R.tiles){
        ok(roomOf(x,y)===R.id && tileAt(x,y)===FLOOR,'tile mismatch');
        if(walkable(x,y)&&!ydTaken(x,y))ok(seen(x,y),'isolated floor');
      }
      if(R.kind!=='room') continue;
      for(const d of R.doors) {
        const x=clamp(d.x,R.x0,R.x1), y=clamp(d.y,R.y0,R.y1);
        ok(walkable(x,y) && roomOf(x,y)===R.id && seen(x,y),'door disconnected');
      }
      const m=toolMarkers('expand').find(t=>t.room===R.key);
      ok(m && roomOf(Math.floor(m.x),Math.floor(m.y))===R.id,'upgrade marker');
    }
    const n=fl.items.size;
    ok(!validateItems(true) && fl.items.size===n,'lost investment');
  }
  const styles=[...Object.keys(KINDS),...Object.keys(ROOMTYPES)],forms=new Set();
  for(const tool of styles){
    const d=doors(),cap=roomCap(fl.rooms[1]);
    use(tool);check();
    const r=fl.rooms[1];
    ok(doors()===d && roomCap(r)===cap,tool+' moved doors or changed capacity');
    forms.add(JSON.stringify(r.tiles));
    if(tool==='k_ogre')ok(r.form && r.tiles.length<25,'ogre cave');
    if(tool==='k_gallery')ok(r.tiles.length===15 && r.x1-r.x0===2,'long gallery');
    use('expand');ok(roomCap(fl.rooms[1])===cap+1,'expansion '+tool);
    cam.s=42;setPitchNow(51);VIEW.to=51;centerOn(12.5,12.5);draw();
    undo();undo();ok(floor()===legacy,'undo '+tool);
  }
  ok(forms.size>=15,'too few distinct footprints');
  for(const id of ['1,0','1,1','1,2']) {
    use('k_ogre',id);use('r_fog',id);use('expand',id);check();
  }
  // A new tunnel, then digging west shifts all cells. Objects, masks and ledgers move together.
  const old=fl.rooms[1].form;
  ok(applyTool(toolMarkers('dig').find(m=>m.from==='1,1' && m.tx===0)),'dig west');
  check(); ok(fl.rooms[1].form===old,'shift');
  undo();check();
  use('k_ogre');use('r_fog');
  ok(fl.rooms[1].tiles.length===25,'return to plot');
  run.layout.breach={cell:'1,1',x:15,y:12,ox:1,oy:0};
  rebuildDungeon(true);ok(fl.breach,'breach fixture');
  for(const a of [['crate',14,14],['arrows',9,10],['rune',11,11],['spikes',10,14]]) {
    ok(tryPlace(...a),'place '+a);
  }
  const d=doors(),dirs=JSON.stringify(wallDirs(9,10)),costs=JSON.stringify([...fl.items].map(([k,v])=>[k,v.spent]));
  for(const tool of styles) {
    use(tool);check();
    ok(fl.breach && doors()===d && fl.objects.has('14,14'),'breach or crate lost');
    ok(JSON.stringify(wallDirs(9,10))===dirs,'wall trap changed direction');
    ok(JSON.stringify([...fl.items].map(([k,v])=>[k,v.spent]))===costs,'lost item');
  }
  const before=floor();
  ok(saveRun('build'),'local save');ydCheckSnapshot(ydCloudSnapshot());
  ok(resumeRun(),'load build');dismiss();
  ok(floor()===before,'build geometry changed');check();
  startWave();for(let j=0;j<90;j++)step(.05);
  ok(ydSaveRaid(),'raid save');
  const data=ydCloudSnapshot();ydCheckSnapshot(data);
  ok(data.raid && !data.fallback,'no cloud raid');
  ok(resumeRun() && fl.phase==='raid' && floor()===before,'load raid');
  return [styles.length,forms.size];
};
"""
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    path=Path(tmp)/'chambers.html'
    boot='  // An example dungeon sits behind'
    html=(root/'index.html').read_text(encoding='utf-8')
    assert boot in html
    path.write_text(html.replace(boot,test+boot,1),encoding='utf-8')
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),
                         args=['--no-sandbox','--disable-dev-shm-usage'])
    for w,h in [(390,844),(1280,720)]:
        p=b.new_page(viewport=dict(width=w,height=h),locale='pl-PL')
        errors=[]
        p.route('https://**',lambda route:route.abort())
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(path.as_uri())
        n,forms=p.evaluate("testChambers()")
        assert not errors,errors[:2]
        print(w,h,n,'styles,',forms,'distinct floors. Navigation, upgrades, builds and live raids OK')
        p.close()
    b.close()
