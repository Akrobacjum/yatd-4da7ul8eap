"""Combat-only particle compositor, deterministic paths and pose coverage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, os
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.checkActionArt=()=>{
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true});
  canvas.width=180;canvas.height=132;
  const check=(v,s)=>{if(!v)throw Error(s)};
  const original=ctx,phase=fl.phase,random=Math.random,level=GFX.lvl,density=DPR;
  const observe=()=>{
    const pixels=g.getImageData(0,0,180,132).data;
    let n=0,key=0;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
      n++;key=(Math.imul(key,31)+i+pixels[i-1]+pixels[i-2])|0;
    }
    return [n,key].join('/');
  };
  let samples=0;
  try{
    ctx=g;GFX.lvl=0;DPR=1;fl.phase='raid';
    Math.random=()=>{throw Error('animation touched simulation randomness')};
    for(const action of ydVfxGestures){
      const o={pose:action,seed:1,team:1,progress:.62,t:.7};
      const stamp=(p,quality=0)=>{
        g.clearRect(0,0,180,132);ydActionPixels(g,'mage',86,105,66,1,o,p,quality,1);
        check(g.globalAlpha===1&&g.getTransform().isIdentity,'unbalanced context');
        return observe();
      };
      check(stamp(0)==='0/0'&&stamp(1)==='0/0','particle lifetime');
      const a=stamp(.58),b=stamp(.71);
      check(a!=='0/0'&&a!==b&&a===stamp(.58),action+' static or inconsistent');
      samples+=3;
      for(const q of [1,2]){stamp(.65,q);samples++}
    }
    for(const [type,pose,item] of [['mage','cast'],['bard','rally'],['alchemist','throw','tonic'],['priest','bandage'],
      ['thief','dodge','boots'],['paladin','block','amulet'],['warrior','drink','potion'],['archer','archery'],
      ['imp','blink'],['siren','cast'],['shaman','cast'],['goblin','repair'],['skeleton','rejoin'],['bellkeeper','cast']]){
      const o={pose,cueItem:item,progress:.67,team:HEROES[type]?1:2,seed:3,light:.7,t:.8};
      const draw=(direct=false)=>{
        g.clearRect(0,0,180,132);
        if(direct)ydActor(g,type,86,105,66,1,o);else drawPixelFigure(type,86,105,66,1,o);
        return observe();
      };
      const a=draw(true);
      fl.phase='build';check(draw()===a,'build leaked particles');
      fl.phase='raid';const b=draw();
      check((a===b)===reduceMotion,'battle effect '+type);
      check(b===draw(),'paused frame jitter');samples+=4;
    }
    return {reduceMotion,samples};
  }finally{ctx=original;fl.phase=phase;Math.random=random;GFX.lvl=level;DPR=density}
};
"""
def test():
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        page=Path(work)/'preview.html'
        page.write_text((ROOT/'index.html').read_text().replace(HOOK,INSPECT+HOOK))
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for motion in ('no-preference','reduce'):
            p=browser.new_page(locale='pl',reduced_motion=motion)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.goto(page.as_uri())
            result=p.evaluate('checkActionArt()')
            assert result['reduceMotion']==(motion=='reduce') and not errors,(result,errors)
            print('PASS',result)
            p.close()
        browser.close()
if __name__=='__main__':test()
