"""Render each arrangement offline. Reject NaNs, silence and clipping."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.renderCue = async (scene) => {
  const hz=24000;
  actx=new OfflineAudioContext(2, hz*6, hz);
  musicInit();
  MUS.want=scene;
  MUS.bus.gain.value=.55;
  for (const [k,v] of Object.entries(MUS.g)) v.gain.value=scene===k ? 1 : 0;
  // Include two bars and a tail, starting after the main theme's break.
  for(let i=0;i<32;i++) mStep(i+128,i*60/MUS.bpm/4);
  const buffer=await actx.startRendering();
  let sum=0,peak=0;
  for (const x of buffer.getChannelData(0)) {sum+=x*x; peak=Math.max(peak,Math.abs(x));}
  return {rms:Math.sqrt(sum/buffer.length),peak};
};
"""
def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work)/'index.html'
        file.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        page=b.new_page()
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        for scene in ['A','B','market','march','prophecy']:
            page.goto(file.as_uri())
            r=page.evaluate('renderCue',scene)
            print(scene,r)
            assert .005 < r['rms'] < .35 and .02 < r['peak'] < 1 and not errs,(r,errs)
        b.close()
if __name__=='__main__':test()
