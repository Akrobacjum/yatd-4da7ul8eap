"""Study displays, navigation, bronze casts and ledger motion on the offline build.

Set YATD_STUDY_SHOTS to save the room, casting catalogue and page-turn frames.
"""
import base64
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
ART = r"""
window.studyQA = {
  async prepare(ids) {
    await ydCardCollectionReady;
    const p=ydReadProfile();
    p.collection.placements=Object.fromEntries(ids.map((id,i)=>[id,20-i]));
    p.owned=YD_STOCK.map(k=>k.id);
    p.halls=ydHallPlans.map(h=>h.theme);
    ydSaveProfile(p,false);
    ydOffice(document.querySelector('#card'));
    return ydTopUses().map(e=>[e.id,ydProjectHall(e.id).room]);
  },
  figures(shots) {
    const ids=[...ydDisplayItems].filter(id=>MONSTERS[id]);
    const side=168, c=el('canvas'), sheet=el('canvas');
    c.width=c.height=side;
    sheet.width=side*5;sheet.height=side*Math.ceil(ids.length/5);
    const g=c.getContext('2d',{willReadFrequently:true}), out=sheet.getContext('2d');
    out.fillStyle='#151520';out.fillRect(0,0,sheet.width,sheet.height);
    out.fillStyle='#d5bc8d';out.font='16px sans-serif';out.textAlign='center';
    const unique=new Set();
    ids.forEach((id,i)=>{
      g.clearRect(0,0,side,side);
      g.save();g.scale(2,2);
      ydStudyFigurine(g,id,42,63,36);
      g.restore();
      const shape=g.getImageData(0,0,side,93).data;
      let lit=0,solid=0;
      for(let j=0;j<shape.length;j+=4){
        if(shape[j+3]<180)continue;
        if(j/4%side<2||j/4%side>side-3||j<8*side)throw Error('Clipped '+id);
        if(shape[j]>211)lit++;
        solid++;
      }
      if(lit<20 || solid<270)throw Error('Missing cast above plinth '+id);
      unique.add(c.toDataURL());
      if(shots){
        const x=i%5*side,y=Math.floor(i/5)*side;
        out.drawImage(c,x,y);out.fillText(id,x+side/2,y+161);
      }
    });
    if(unique.size!==ids.length||ids.length<20)throw Error('Duplicate or missing casts');
    return [ids.length,shots&&sheet.toDataURL()];
  },
  frames(shots) {
    const starts=[];
    let active=false;
    for(let i=0;i<8*150;i++){
      const {turn,ink}=ydLedger(i/8);
      if(ink<0||ink>1)throw Error('Invalid ink progress');
      if(turn&&!active)starts.push(i/8);
      active=turn;
    }
    if(reduceMotion||UI.calmTitle){
      if(starts.length)throw Error('Motion preference ignored');
      return [[],null];
    }
    const gaps=starts.slice(1).map((v,i)=>v-starts[i]);
    if(starts.length<6||new Set(gaps).size<2||gaps.some(g=>g<8||g>16))
      throw Error('Turn timing '+starts);
    // Two dips of the quill for every leaf turned, never at the same time.
    const count={turn:0,dip:0};
    for(let i=0,was='';i<8*12*10;i++){
      const {turn,dip}=ydLedger(i/8),now=turn?'turn':dip?'dip':'';
      if(turn&&dip)throw Error('The quill dips during a page turn');
      if(now&&now!==was)count[now]++;
      was=now;
    }
    if(count.turn!==10||count.dip!==20)throw Error('Dips and page turns '+JSON.stringify(count));
    const first=starts[0]+.125;
    if(ydLedger(first).ink!==1||ydLedger(first+1.25).ink!==0||ydLedger(first+3).ink<=0)
      throw Error('The quill should start writing on a fresh page');
    const scale=3,c=el('canvas'),art=ydOfficeArt(c,null,{
      scale,x:230*scale,y:90*scale,width:180*scale,height:150*scale});
    art.background('study');
    const width=152*scale,height=98*scale;
    const sheet=el('canvas');sheet.width=width*3;sheet.height=height*4;
    const out=sheet.getContext('2d'),samples=new Set(),crop=el('canvas');
    crop.width=43*scale;crop.height=29*scale;
    const g=crop.getContext('2d');
    for(let i=0;i<12;i++){
      art.paint(first+i/8,[],null,0);
      // Crop to the sheet itself. The lamps, helmet and moving quill cannot
      // account for twelve different images around the spine of the book.
      g.drawImage(c,-68*scale,-92*scale);samples.add(crop.toDataURL());
      if(shots)out.drawImage(c,14*scale,28*scale,width,height,
        i%3*width,Math.floor(i/3)*height,width,height);
    }
    if(samples.size<9)throw Error('Missing intermediate leaf frames');
    return [gaps,shots&&sheet.toDataURL()];
  },
  cases(ids) {
    const c=el('canvas'),plan=ydOfficePlan(2),k=2;
    const art=ydOfficeArt(c,null,{scale:k,x:0,y:0,width:640*k,height:plan.floors.study.height*k});
    art.background('study',null,plan.doors.study,plan.floors.study,ids.map((id,i)=>({id,count:20-i})));
    const hits=art.paint(.63,[],null,0).filter(h=>h.model);
    if(hits.length!==4||new Set(hits.map(h=>h.model)).size!==4)throw Error('Need four distinct models');
    hits.forEach(({x,y,r,model,count},i)=>{
      if(i<ids.length?(model!==ids[i]||count!==20-i):count!=null)throw Error('Incorrect sample or rank');
      for(const h of hits)if(h.model!==model && Math.hypot(x-h.x,y-h.y)<r+h.r)throw Error('Overlapping cases');
      const p=ydStudyCases[i];
      if(p.x!==x||p.y-43!==y)throw Error('Case off its spot');
    });
    // All nine stand on the floor of the hall, mirrored, and never touch.
    const floor=plan.floors.study;
    for(const a of ydMemoryCases){
      if(!ydMemoryCases.some(b=>Math.abs(a.x+b.x-640)<2&&a.y===b.y))throw Error('Asymmetric cabinets');
      for(const [u,v] of [[-1,0],[1,0],[0,-.5],[0,.5]])if(!floor.contains(a.x+u*a.w,a.y+v*a.w))throw Error('Unsupported plinth '+a.id);
      for(const b of ydMemoryCases)if(b!==a&&Math.abs(a.x-b.x)<a.w*2+4&&Math.abs(a.y-b.y)<60)throw Error('Crowded cases '+[a.id,b.id]);
    }
    return c.toDataURL();
  }
};
"""


def save(folder, name, data):
    if folder:
        (folder / (name + '.png')).write_bytes(base64.b64decode(data.split(',')[1]))


def main():
    folder = os.environ.get('YATD_STUDY_SHOTS')
    if folder:
        folder = Path(folder)
        folder.mkdir(parents=True, exist_ok=True)
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert source.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'study.html'
        file.write_text(source.replace(HOOK, ART + HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h,still in [('pl',390,844,True), ('en',1366,768,False)]:
            p = browser.new_page(locale=lang, viewport=dict(width=w,height=h), offline=True,
                                 reduced_motion='reduce' if still else 'no-preference',
                                 has_touch=w<900, is_mobile=w<900)
            p.set_default_timeout(12000)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.add_init_script('Element.prototype.requestFullscreen=undefined')
            p.goto(file.as_uri())
            p.wait_for_selector('#yd-start:enabled')
            gaps, data = p.evaluate('shots=>studyQA.frames(shots)', bool(folder))
            assert bool(gaps) != still
            if not still:
                save(folder, 'ledger', data)
                count, data = p.evaluate('shots=>studyQA.figures(shots)', bool(folder))
                save(folder, 'casts', data)
                print(count, 'unique figures, page intervals', gaps)
                for name,ids in [('default',[]),('partial',['goblin','loot']),
                                 ('monsters',['goblin','imp','spider','siren']),
                                 ('mixed',['trapdoor','lpotion','goblin','spikes'])]:
                    save(folder, name, p.evaluate('ids=>studyQA.cases(ids)',ids))
            click = p.tap if w<900 else p.click
            click('#yd-start')
            local_welcome(p, tap=w<900)
            click('#yd-skip-intro')
            click('#of-study')
            p.wait_for_selector('#yd-setup')
            samples = p.locator('.of-spot[data-exhibit]')
            assert samples.count() == 4 and not samples.evaluate_all("nodes=>nodes.some(n=>n.title.includes('×'))")
            ids = ['goblin','imp','spider','siren','spikes']
            expected = p.evaluate('ids=>studyQA.prepare(ids)',ids)
            assert [v[0] for v in expected] == ids[:4], expected
            click('#of-study')
            p.wait_for_selector('#yd-setup')
            if folder:
                p.wait_for_timeout(900)
                p.screenshot(path=str(folder / f'office-{w}.png'))
            for i,(ident,room) in enumerate(expected):
                target = f'.of-spot[data-exhibit="{ident}"]'
                assert '×'+str(20-i) in p.locator(target).get_attribute('aria-label')
                click(target)
                p.wait_for_selector(f'.of-frame[data-room="{room}"] #of-item-{ident}[aria-pressed=true]')
                click('#yd-back')
                click('#yd-back')
                click('#of-study')
            # Four monsters must not remove access to traps, loot or plans.
            for wing in ('den','gallery','vault','archive'):
                click('#of-gate-'+wing)
                p.wait_for_selector(f'.of-frame[data-room="{wing}"] #of-gate-study')
                click('#of-gate-study')
            assert not errors, errors[:2]
            print(lang,w,h,'study display and shortcuts OK')
            p.close()
        browser.close()


if __name__ == '__main__':
    main()
