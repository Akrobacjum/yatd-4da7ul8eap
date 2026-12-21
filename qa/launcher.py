"""Export the title scene's beating Heart as a launcher icon, independent of device DPI."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1672,height=941),device_scale_factor=2,reduced_motion='reduce')
 p.goto((ROOT/'index.html').as_uri())
 p.evaluate('document.fonts.ready')
 p.wait_for_timeout(120)
 for path,size,zoom in [('icon-512.png',512,1.39),('icon-192.png',192,.52),('icon-maskable-512.png',512,1.06),('apple-touch-icon.png',180,.49)]:
  p.evaluate("""([size,zoom])=>{
   const scene=document.querySelector('.yd-scene');
   scene.style.cssText='inset:0 auto auto 0;height:941px;width:1672px;transform-origin:0 0;transform:translate('+size/2+'px,'+size/2+'px) scale('+zoom+') translate(-1249px,-279px)';
   document.querySelectorAll('.yd-home,#yd-title-music').forEach(node=>node.style.display='none')
  }""",[size,zoom])
  p.screenshot(path=str(ROOT/path),clip=dict(x=0,y=0,width=size,height=size),scale='css')
 b.close()
