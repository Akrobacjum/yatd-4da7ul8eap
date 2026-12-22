"""Check 3D office bridges on the actual dungeon grid, including foreground occlusion."""
from pathlib import Path
import os
import tempfile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.checkBridges=()=>{
  const expect=(ok,why)=>{if(!ok)throw Error(why)};
  const near=(a,b)=>Math.abs(a-b)<.0005;
  const plan=ydOfficePlan(2),width=720,height=430;
  const target=document.createElement('canvas').getContext('2d');
  const old=[ctx,rc,SP,CP,DPR,OX,OY,cam.s,cam.ox,cam.oy];
  const before=ydOfficeStonework,box=isoBox,flame=ydTorchFlame,face=faceMap,floor=floorT;
  let solids=0,flames=0,faces=0,planes=0,samples=0;
  try{
    const routes=document.createElement('div');
    for(const [index,path] of plan.paths.entries()){
      ydOfficeBridges(routes,{...plan,paths:[path]});
      expect(!routes.children.length,'independent bridge canvases');
      const [x,y]=path.at(path.length/2);
      const k=index%2?1.12:1.04,camera={x:width/2-k*x,y:height/2-k*y,k};
      const device=index%3?2:1;
      target.canvas.width=width*device;target.canvas.height=height*device;
      ydWorldFrame(target,device,width,height,(g,density)=>{
        const view=ydOfficeStonework,scale=k*density;
        const grid=()=>{
          const m=ctx.getTransform();
          expect(ctx===g&&rc===g&&near(DPR,scale),'wrong world surface');
          expect(near(m.a,scale)&&near(m.d,scale)&&near(m.e,camera.x*density)&&near(m.f,camera.y*density),
            'independent pixel grid '+[m.a,m.d,m.e,m.f,scale,camera.x*density,camera.y*density]);
        };
        view.project(g,camera,density,()=>{
          const walls=[],objects=[],points=[];
          faceMap=(...a)=>{faces++;return face(...a)};
          floorT=(...a)=>{planes++;return floor(...a)};
          view.draw(g,camera,width,height,density,1.3,walls,objects);
          walls.sort((a,b)=>a.d-b.d);
          expect(walls.length>=6&&objects.length===2,'missing railing or light '+path.id);
          // Probe the base of every object and verify it shares its
          // occlusion depth with all of its faces, trim, bowl and flame.
          let depth=-Infinity,kind;
          const enter=(d,k)=>{expect(d>=depth,'out of order');depth=d;kind=k};
          isoBox=(...a)=>{
            grid();
            const [px,py]=W2S(a[0],a[1],0);
            expect(near(py,depth),'floating block');
            if(kind==='wall'&&a[8]<0)points.push({x:px,y:py-5,d:depth,kind});
            solids++;return box(...a);
          };
          ydTorchFlame=(point,...args)=>{
            grid();expect(kind==='flame','flame painted as overlay');
            points.push({x:point[0],y:depth-22,d:depth,kind});
            flames++;return flame(point,...args);
          };
          const run=(list,a,b)=>{for(let i=a;i<b;i++){enter(list[i].d,'wall');list[i].paint(g)}};
          const actor=e=>{enter(e[0],'flame');e[1](g)};
          ydDepthPass(walls,objects,run,actor);
          expect(points.length===walls.length+2,'missing solid face or flame');
          isoBox=box;ydTorchFlame=flame;
          // Cross the last post and a railing with a bright moving marker.
          // Sample the framebuffer, including its real depth composition.
          for(const kind of ['wall','flame']){
            const p=points.findLast(p=>p.kind===kind);
            const px=Math.round(density*(p.x*k+camera.x)),py=Math.round(density*(p.y*k+camera.y));
            expect(px>0&&px<g.canvas.width&&py>0&&py<g.canvas.height,'sample offstage');
            for(const sign of [-1,1]){
              const marker=[p.d+sign*.01,()=>{
                g.fillStyle='#00ffff';g.fillRect(p.x-3,p.y-3,6,6);
              }];
              depth=-Infinity;
              ydDepthPass(walls,[...objects,marker],run,actor);
              const [r,b,c]=g.getImageData(px,py,1,1).data;
              expect((r===0&&b===255&&c===255)===(sign>0),'wrong occlusion '+path.id+' '+kind);
              samples++;
            }
          }
        });
        expect(old.every((v,i)=>v===[ctx,rc,SP,CP,DPR,OX,OY,cam.s,cam.ox,cam.oy][i]),'leaked camera state');
      });
    }
    expect(faces>0&&planes===plan.paths.length&&flames===plan.paths.length*2,'incomplete scene');
    return {bridges:plan.paths.length,solids,flames,faces,samples};
  }finally{
    isoBox=box;ydTorchFlame=flame;faceMap=face;floorT=floor;ydOfficeStonework=before;
  }
};
"""


if __name__ == '__main__':
    source = (ROOT / 'index.html').read_text()
    assert source.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'bridges.html'
        file.write_text(source.replace(HOOK, INSPECT+HOOK))
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(file.as_uri())
        print(page.evaluate('checkBridges()'))
        assert not errors, errors
        browser.close()
