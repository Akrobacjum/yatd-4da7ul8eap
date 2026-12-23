"""Render every office miniature on a transparent surface and audit its bounds.
After python build.py, run CHROMIUM=/path/to/chromium python qa/office_models.py.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import os

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.checkCases = () => {
  const ids = ['gallery','vault','archive','den']
    .flatMap(wing => ydExhibitionRooms(wing).flatMap(room => room.items)).concat('plan');
  if (new Set(ids).size !== 124 || ids.length !== 124) throw Error('Review the model inventory: '+ids.length);
  const board = document.createElement('canvas');
  board.width = 144;
  board.height = 128;
  const g = board.getContext('2d',{willReadFrequently:true});
  // Start without any dungeon selected. The model must provide its own room
  // and a fixed projection even if the previous play session used another pitch.
  const resume = [fl,run,mods,SP,CP,Math.random];
  let draws=0;
  try {
    fl=run=mods=null;
    SP=.82;
    CP=Math.sqrt(1-SP*SP);
    Math.random=()=>{throw Error('Cabinet advanced the raid generator')};
    const state=()=>[ctx,rc,SP,CP,DPR,OX,OY,WW,WH,cam.s,cam.ox,cam.oy,realNow,
                    fl,run,mods,WA.tiles,WA.cur,WA.ww,WA.wh,Math.random];
    const expected=state();
    for(let n=0;n<6;n++) for(const id of ids){
      g.clearRect(0,0,144,128);
      if(!ydOfficeModel(g,id,72,92,144,n/5+.01))throw Error('Missing model '+id);
      if(state().some((v,i)=>!Object.is(v,expected[i])))throw Error('State leak '+id);
      const rgba=g.getImageData(0,0,144,128).data;
      let ink=0;
      for(let pixel=0;pixel<144*128;pixel++){
        // Ignore the feathered margin of light pools. Opaque material must
        // fit with at least one transparent pixel all around the object.
        if(rgba[pixel*4+3]<120)continue;
        if(pixel<144 || pixel>=144*127 || pixel%144===0 || pixel%144===143)
          throw Error('Clipped '+id+' frame '+n);
        ink++;
      }
      if(ink<220)throw Error('Empty '+id+' frame '+n);
      draws++;
    }
    return [ids.length,draws];
  } finally {
    [fl,run,mods,SP,CP,Math.random]=resume;
  }
};
"""


def test():
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert source.count(HOOK) == 1
    with TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'cases.html'
        file.write_text(source.replace(HOOK, CHECK + HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page = browser.new_page(locale='pl-PL')
        errors = []
        page.on('pageerror', lambda e: errors.append(e.stack))
        page.goto(file.as_uri())
        models, draws = page.evaluate('checkCases()')
        assert not errors, errors
        assert draws == models * 6
        browser.close()
        print('PASS', models, 'office models,', draws, 'draws, bounds, projection and RNG isolation')


if __name__ == '__main__':
    test()
