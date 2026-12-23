"""The rating "Pasuje do Twojego lochu" (0.37.0): every card must have a source for its rating and be able to get "fits".
After build.py run CHROMIUM=/path/to/chromium python qa/card_fit.py. YATD_DUMP=file writes every text for reading."""
from pathlib import Path
import json, os, tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.fitQA=(()=>{
  const cards=()=>UPGRADES.filter(u=>u.kind==='card');
  const add=(type,i,more={})=>fl.items.set('q'+i,{type,x:fl.heart.x,y:fl.heart.y,lvl:1,hp:10,...more});
  const wave=(stats,items={},more={})=>({wave:1,score:9,stats:{...newStats(),...stats},items,heroes:[{out:'dead'},{out:'dead'},{out:'scared'}],hunger:{need:9},tithePts:5,...more});
  const rich={fearPts:100,dmgPts:100,scared:3,killsMon:2,traumas:2,lostTime:30,crystalTaken:1,reactN:4,maxCombo:6,disarmed:2,itemsUsed:4,checkOk:9};
  const rate=(id)=>{const r=cardFit(UPG[id]);return [id,r.state,r.text,r.missing||[]]};
  function start(){ydPlay(false);run.waves=[];fl.items.clear();run.deck=[];run.stash=[];run.famLv={};fl.essence=0;run.shop.rune=null;run.omens={}}
  function empty(){start();return cards().map(u=>rate(u.id))}
  function poor(){start();run.wave=10;run.waves=[wave({},{},{heroes:[{out:'left'}],crystalLost:true,tithePts:0})];return cards().map(u=>rate(u.id))}
  // Everything stands in the dungeon and everything happened lately.
  function full(){
    start();run.wave=3;let i=0;const pts={};
    for(const t of Object.keys(ITEMS)){if(ITEMS[t].tool)continue;add(t,i++,{lvl:2});add(t,i++);pts[t]={pts:5,fires:1,kills:1}}
    fl.rooms.filter(R=>R.kind==='room').forEach(R=>{R.dist=4});
    const base=fl.rooms.find(R=>R.kind==='room');
    for(const t of Object.keys(ITEMS))if(ITEMS[t].tool&&(KINDS[t]||ITEMS[t].rt))fl.rooms.push({...base,id:fl.rooms.length,rk:KINDS[t]||'forge',rt:ITEMS[t].rt||'fog'});
    run.waves=[wave(rich,pts),wave(rich,pts),wave(rich,pts,{hunger:{need:9,tookPurse:4}})];
    run.next=[{known:['phobia'],returning:true}];run.deckSize=12;run.stash=['spikes'];fl.essence=60;run.shop.rune='fire';
    Object.keys(FAMILIES).forEach(f=>run.famLv[f]=1);
    run.deck=['cooldown','walls','greed','soul','haunt'];run.fused=['cooldown'];
    return cards().map(u=>rate(u.id));
  }
  // The cards that want little: a small dungeon, few common cards, a full deck.
  function small(){
    start();run.wave=2;add('spikes',0);run.waves=[wave(rich)];run.deck=['haunt','soul'];run.deckSize=2;fl.rooms.length=Math.min(fl.rooms.length,6);
    return cards().map(u=>rate(u.id));
  }
  // The endless part: bosses beaten, an omen now, a law in force.
  function late(){
    start();run.wave=13;add('spikes',0);run.waves=[wave(rich)];run.bossDown=2;run.laws=['deck'];run.omens={13:'fog',1:'fog'};
    const out=cards().map(u=>rate(u.id));delete run.bossDown;run.laws=[];run.omens={};return out;
  }
  // The window has fixed places: every card's text must fit in both shapes, with the text no smaller than 14 px.
  function windows(){
    full();const bad=[],a=document.createElement('button');a.style.cssText='position:fixed;left:0;top:0;width:90px;height:130px';document.body.append(a);
    for(const u of cards())for(const fused of [false,true]){
      if(fused&&(u.unique||!fuses(u)&&isGift(u.id)))continue;
      run.shop.ids=[u.id];const tip=ydCardTip(a,u.id,{fused,cost:'10 Esencji'});   // alone in the shop it is the best one: the longer text
      for(const wide of [false,true]){
        tip.classList.toggle('yd-wide',wide);ydFitTipText(tip);
        const tx=tip.querySelector('.tx'),fit=tip.querySelector('.ct-fit'),head=tip.querySelector('.ct-head'),size=parseFloat(tx.style.fontSize);
        if(tip.style.height||size<14||fit.scrollHeight>fit.clientHeight+1||head.scrollHeight>head.clientHeight+1)bad.push([u.id,fused,wide,size,tip.style.height,fit.scrollHeight-fit.clientHeight,head.scrollHeight-head.clientHeight]);
      }
      tip.remove();
    }
    a.remove();return bad;
  }
  // At most one offer is the best one, and none when nothing fits.
  function best(){
    const out=[],a=document.createElement('button');document.body.append(a);
    for(const from of [full,small,start])for(let k=0;k<40;k++){
      from();if(from===start)run.waves=[wave({},{},{heroes:[{out:'left'}],crystalLost:true,tithePts:0})],run.wave=10;
      const c=cards();run.shop.ids=[...Array(4)].map((_,i)=>c[(k*37+i*101)%c.length].id);
      const ok=run.shop.ids.filter(id=>cardFit(UPG[id]).state==='ok').length,says=run.shop.ids.filter(id=>{const t=ydCardTip(a,id,{cost:'10'}),r=/Najlepsza dla|Best for/.test(t.textContent);t.remove();return r}).length;
      if(says!==Math.min(1,ok))out.push([from.name,run.shop.ids,ok,says]);
    }
    a.remove();return out;
  }
  return {best,windows,empty,poor,full,small,late,source:()=>cards().filter(u=>!YD_FIT_ANY[u.id]&&!ydFitGroups(u).length&&!YD_FIT_RULES[ydSignOf[u.id]]).map(u=>u.id),
    unknown:()=>Object.keys(ydSignOf).filter(id=>!UPG[id]).concat(Object.values(ydSignOf).filter(s=>!YD_FIT_RULES[s]),Object.keys(YD_FIT_RULES).filter(s=>!Object.values(ydSignOf).includes(s)).map(s=>'unused '+s))};
})();
"""
html=(ROOT/'index.html').read_text(); assert html.count(MARKER)==1
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as play:
    page=Path(tmp)/'index.html'; page.write_text(html.replace(MARKER,FIXTURE+MARKER))
    b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM')); dump={}
    for lang in ('pl','en'):
        p=b.new_page(locale=lang); errors=[]
        p.on('pageerror',lambda e:errors.append(e.message+str(e.stack)))
        p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
        p.goto(page.as_uri()); p.wait_for_timeout(1500); assert not errors,errors
        assert not p.evaluate('fitQA.source()'),p.evaluate('fitQA.source()')
        assert not p.evaluate('fitQA.unknown()'),p.evaluate('fitQA.unknown()')
        got={k:p.evaluate(f'fitQA.{k}()') for k in ('empty','poor','full','small','late')}
        fits={r[0] for k in ('full','small','late') for r in got[k] if r[1]=='ok'}
        never=[r[:3] for r in got['full'] if r[0] not in fits]
        assert not never,(len(never),never[:12])
        for k,rows in got.items():
            for id,state,text,missing in rows:
                assert text and not any(x in text for x in ('{','undefined','null','NaN','..','—')),(k,id,text)
                assert len(text)<=150,(k,id,len(text),text)
        states={k:{s:sum(r[1]==s for r in rows) for s in ('ok','part','any','no')} for k,rows in got.items()}
        print(lang,len(got['full']),'cards',states); dump[lang]=got
        bad=p.evaluate('fitQA.best()'); assert not bad,bad[:4]
        bad=p.evaluate('fitQA.windows()'); assert not bad,(len(bad),bad[:8])
        assert not errors,errors; p.close()
    b.close()
    if os.environ.get('YATD_DUMP'): Path(os.environ['YATD_DUMP']).write_text(json.dumps(dump,ensure_ascii=False))
print('PASS card fit')
