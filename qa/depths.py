"""The endless part (0.36.2): "Próg głębi" with ten laws, and the twelve cards of bosses, omens and the endless part.
After build.py run CHROMIUM=/path/to/chromium python qa/depths.py. YATD_SHOTS=folder saves screenshots of the choice."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.depthQA=(()=>{
  let n=0; const check=(v,k)=>{if(!v)throw Error(k);n++}, near=(a,b,k)=>check(Math.abs(a-b)<1e-6,k+' '+a+' vs '+b);
  const shut=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()};
  function at(wave){shut();clearSave();userStarted=true;Object.assign(window.YD,{demo:false,mode:'auto'});newRun(false,4);shut();run.won=true;run.wave=wave;run.omens={};run.laws=[];run.lawTaken={};run.lawOffers={};startBuild(true);shut();run.omens={};recomputeMods()}
  function rules(){
    check([10,12,15,17,20].every(w=>!ydLawWave(w))&&[11,16,21,26].every(w=>ydLawWave(w)),'waves');
    at(11);check(ydLawDue(),'due at 11');
    const ids=ydLawOffer(11);check(ids.length===3&&new Set(ids).size===3,'three laws');
    saveRun('build');const raw=JSON.stringify(ydLawOffer(11));check(raw===JSON.stringify(ids),'same offer');
    check(!ydTakeLaw(Object.keys(YD_LAWS).find(id=>!ids.includes(id))),'not offered');
    check(ydTakeLaw(ids[0])&&run.laws.length===1&&!ydLawDue()&&!ydTakeLaw(ids[1]),'one choice');
    run.wave=16;check(ydLawDue()&&!ydLawOffer(16).some(id=>ids.includes(id)),'new laws come first');
    run.won=false;check(!ydLawDue(),'only after a win');
    at(12);check(!ydLawDue(),'not at 12');
    // every law changes something, up and down, and lasts
    for(const id of Object.keys(YD_LAWS)){
      at(11);const before={...mods},size=run.deckSize,party=(run.next||[]).length;
      run.lawOffers={11:[id]};check(ydTakeLaw(id),'take '+id);
      const diff=Object.keys(mods).filter(k=>typeof mods[k]==='number'&&Math.abs(mods[k]-before[k])>1e-9);
      check(diff.length+(run.deckSize-size)+(run.next.length-party)>=2,'two sides '+id+' '+diff);
      const was=JSON.stringify(mods);recomputeMods();check(was===JSON.stringify(mods),'stable '+id);
      if(id==='crowd')check(run.next.length===Math.max(party,run.next.length)&&run.next.length>=party,'party');
    }
    // all ten laws can be taken, then nothing is offered
    at(11);for(let w=11;w<=56;w+=5){run.wave=w;check(ydLawDue(),'due '+w);check(ydTakeLaw(ydLawOffer(w)[0]),'take at '+w)}
    run.wave=61;check(!ydLawDue(),'no laws left');
    check(run.laws.length===10&&new Set(run.laws).size===10,'ten laws');
    return n;
  }
  function cards(){
    n=0;at(4);const own=(id,fused)=>{run.deck=[id];run.fused=fused?[id]:[];recomputeMods()},H={boss:'final'},h={};
    own('dqKneel');near(ydDqHit(H,'trap'),1.18,'kneel');near(ydDqHit(h,'trap'),1,'kneel others');near(ydDqHit(H,'burn'),1,'kneel burn');
    own('dqClear');near(ydDqHit(h,'monster'),1.08,'clear');run.omens={4:Object.keys(OMENS)[0]};near(ydDqHit(h,'monster'),1,'clear with omen');
    own('dqSuperstition');near(ydDqFear(),1.15,'superstition');run.omens={};near(ydDqFear(),1,'superstition none');
    own('dqDeeper');for(const [w,k] of [[4,1],[7,1],[8,1.03],[10,1.09],[15,1.24],[30,1.24]]){run.wave=w;near(ydDqHit(h,'trap'),k,'deeper '+w)}
    run.wave=4;const parts=id=>{own(id);return greedBonusParts().find(p=>p[0]===UPG[id].name)?.[1]||0};
    run.bossDown=2;near(parts('dqWall'),.5,'wall');run.laws=['deck','gears','pack'];near(parts('dqLawbook'),.6,'lawbook');run.laws=[];
    near(parts('dqSign'),0,'sign none');run.omens={4:Object.keys(OMENS)[0]};near(parts('dqSign'),.25,'sign');
    own('dqAugur');near(ydDqIncome(),10,'augur');run.omens={};near(ydDqIncome(),0,'augur none');
    own('dqVeteran');run.wave=6;near(ydDqIncome(),3,'veteran');run.wave=30;near(ydDqIncome(),8,'veteran cap');
    own('dqAlmanac');run.wave=4;run.omens={4:Object.keys(OMENS)[0]};near(ydDqCool(),1,'almanac build');
    startWave();shut();run.omens={4:Object.keys(OMENS)[0]};fl.time=1;near(ydDqCool(),.88,'almanac raid');
    const mk=()=>{spawnHero(makeHero('warrior',5,run.wave,new Set()));const o=fl.heroes.at(-1);o.phobia=null;o.trait=null;return o};
    fl.queue=[];fl.heroes=[];const b=mk(),c=mk();b.boss='champion';own('dqExample');b.hp=b.max;c.fear=0;ydDqTick();near(c.fear,0,'example too early');
    b.hp=b.max*.4;ydDqTick();const f1=c.fear;check(f1>5,'example '+f1);ydDqTick();near(c.fear,f1,'example once');
    own('dqBounty');run.bossDown=0;const e=fl.stats.essBounty||0;ydDqBossDead(b);near((fl.stats.essBounty||0)-e,14,'bounty');check(run.bossDown===1,'count');
    return n;
  }
  function show(have){at(have?16:11);if(have){run.laws=['gears'];run.lawTaken={11:'gears'}}run.lawOffers={[run.wave]:have?['deck','crowd','whispers']:['masons','market','vault']};queueModal({type:'law'});return modalKind}
  const pick=()=>{document.querySelector('[data-law]').click();return [modalKind,run.laws.length]};
  return {rules,cards,show,pick};
})();
"""
html=(ROOT/'index.html').read_text(); assert html.count(MARKER)==1
shots=os.environ.get('YATD_SHOTS')
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as play:
    page=Path(tmp)/'index.html'; page.write_text(html.replace(MARKER,FIXTURE+MARKER))
    b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for lang in ('pl','en'):
        for w,h in ((390,844),(844,390),(1440,900)):
            p=b.new_page(locale=lang,viewport={'width':w,'height':h},device_scale_factor=2); errors=[]
            p.on('pageerror',lambda e:errors.append(e.message+str(e.stack)))
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(page.as_uri()); p.wait_for_timeout(1200)
            if w==390: print(lang,p.evaluate('depthQA.rules()'),'law checks',p.evaluate('depthQA.cards()'),'card checks')
            for have in (0,1):
                assert p.evaluate(f'depthQA.show({have})')=='law'
                p.wait_for_timeout(500)
                over=p.evaluate("[...document.querySelectorAll('.law')].map(e=>{const r=e.getBoundingClientRect();return [r.left>=0,r.right<=innerWidth,r.height>=44,e.scrollWidth<=e.clientWidth+1]})")
                if shots: p.screenshot(path=f'{shots}/bad.png')
                assert len(over)==3 and all(all(x) for x in over),(w,over)
                if shots: p.screenshot(path=f'{shots}/law-{lang}-{w}-{have}.png')
            kind,laws=p.evaluate('depthQA.pick()'); assert kind!='law' and laws==2,(kind,laws)
            assert not errors,errors; p.close()
    b.close()
print('PASS depths')
