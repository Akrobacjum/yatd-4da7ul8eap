"""Regression cases for overlapping heroes, speed changes and run advice."""
from stories38 import ROOT, HOOK, SETUP
from rc38 import END
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright

SCENES=r"""(()=>{
 testStart38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;
 const ok=(v,n)=>{if(!v)throw Error(n)};
 const h=fl.heroes[0];h.female=h.entry.female=true;h.poison=2;h.burnUntil=23;
 h.entry.phys=h.entry.phobia=null;mods.revealAll=true;
 openModal({type:'hero',id:h.id});
 const text=document.querySelector('#card').textContent;
 ok(!document.querySelector('.hs-unknown')&&text.includes(L('Bez cech szczególnych','No special traits')),'revealed empty traits');
 ok(text.includes(L('Zatruta',STATUS.poison.name))&&text.includes(L('Podpalona',STATUS.burn.name)),'female status');
 closeModal();
 const old={x:5,y:80,w:90,h:40},e={slot:old,vw:cw,vh:ch,anchorX:50,anchorY:140};
 const v={w:90,h:40,sx:88,sy:140,entry:e},wall={x:99,y:80,w:60,h:40};
 for(let i=0;i<35;i++)ok(ydVoicePlace38(v,[wall],[],.016,[])===old,'obstructed');
 const x=ydVoicePlace38(v,[],[],.016,[]).x;
 ok(x>5&&x<=7.57,'catch up without jump');
 const u={actor:h,H:32,x:100,feet:180,top:148};
 ydVoiceUnits38.clear();ydVoiceUnits38.set(h,u);
 h.bubble={text:'A',at:18,until:20,prio:3};drawBubblesIn();
 speechClock+=.7;fl.time+=2.1;h.bubble={text:'B',at:20.1,until:21.7,prio:3,combat38:true};drawBubblesIn();
 speechClock+=.6;fl.time+=1.8;h.bubble=null;drawBubblesIn();
 speechClock+=.2;drawBubblesIn();
 ok(ydVoiceLive38.get(h)?.entry.line.text==='B','reply expired at triple speed');
 h.bubble={text:'C',at:22,until:24,prio:4};drawBubblesIn();
 ok(ydVoiceLive38.get(h)?.entry.line.text==='C','urgent line');
 const r=ydRaidRecord(),a=r.rooms[0][1],q=a[1]*r.W+a[0];
 while(r.heroes.length<3)r.heroes.push(structuredClone(r.heroes[0]));
 r.rooms[0][7]=10;r.heat={t:[[q,10],[q,10],[q,10]],pM:[[q,.4],[q,12]],f:[[q,.3]],e:[[q,5]]};
 const oldRaid={...r,v:2,heat:{p:[q,7],t:[q,17]}};
 ok(ydRaidRoomSums(oldRaid,0,[0,1,2])[0]===7,'legacy anonymous damage');
 ok(ydRaidRoomSums(r,0,[1])[0]===.4&&ydRaidRoomSums(r,0,[0,1,2]).every(n=>!n),'fractional damage');
 for(const k in YD_RAID_LAYERS)ydRaidGlow(r,k);
 ok(ydRaidFloor(r).glow.size<=4,'retained canvases');
 ydOpenRaidMap([{wave:1,raid:r,time:12}],1,()=>closeModal(),{room:0,view:'time'});
 for(const [j,n] of [30,20,10,0].entries()){
   if(j)document.querySelector('#rm-hero-'+(j-1)).click();
   ok(document.querySelector('.rm-facts div:last-child b').textContent===n+' s','room time '+n);
   ok(document.querySelector('.rm-legend b').textContent.endsWith(n+' s'),'time legend '+n);
 }
 return 'OK'
})()"""
HELP=r"""(()=>{
 testStart38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;fl.quietT=2;
 const ok=(v,n)=>{if(!v)throw Error(n)},[a,b]=fl.heroes,P=fl.party;
 ok(ydCoSocial38()&&!ydCoOn(),'wave one scope');
 run.tutorial=true;ok(!ydCoSocial38(),'tutorial');run.tutorial=false;
 const room=fl.rooms.find(r=>r.kind==='room'),[x,y]=room.tiles[0];
 for(const h of [a,b])Object.assign(h,{x,y,tx:x,ty:y,nx:null,room:room.id,bubble:null,hp:h.max});
 P.queueSay=[];fl.breath38=0;fl.scene38=null;
 a.max=a.hp=60;ydOweHelp38(b,a);fl.time+=6;ydReturnHelp38(P);
 ok(!fl.scene38,'no new wound');
 const rand=Math.random;
 a.hp-=2;a.hurtAt=fl.time;ydReturnHelp38(P);ok(!fl.scene38,'minor scratch');
 a.hp-=6;run.finals38={thread_repay:{0:1,1:1,2:1}};
 Math.random=()=>0;try{ydReturnHelp38(P)}finally{Math.random=rand}
 ok(fl.scene38?.repay38&&ydSpotlight38()&&!autoFFOn()&&a.hp===a.max-8,'wait for reply');
 fl.time=fl.scene38.next+.01;ydDirect38(.05);
 ok(a.hp===a.max-4&&fl.highlights38?.length===1,'first aid');
 ok(ydMoments38().some(e=>e.story38?.startsWith('repay.')),'chronicle');
 ydHighlight38(fl.highlights38[0],'test');ok(run.highlights38===1,'deduplication');
 fl.scene38=null;fl.breath38=0;a.bubble=b.bubble=null;
 run.finals38={};ydOweHelp38(b,a);
 ok(P.debts38.length===1,'new help after settlement');
 fl.time+=6;a.hp-=8;a.hurtAt=fl.time;ydReturnHelp38(P);ok(fl.scene38?.repay38,'second fixture');
 b.fled=true;fl.time+=3;ydDirect38(.05);
 ok(a.hp===a.max-12&&fl.highlights38.length===1,'cancelled when helper leaves');
 return 'OK'
})()"""
ADVICE=END.replace("openModal({type:'end'});","""run.waves.at(-1).raid=ydRaidRecord();
run.waves.at(-1).moments38=[{title:'Test',time:18,detail:'A / B',fact38:'Duel'}];
openModal({type:'end',advice:{top:['A1','A4','A2'].map(id=>({id,wave:8,p:{}})),rest:[],turn:0}});""")
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'preflight.html'
 path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for lang in ['pl-PL','en-US']:
  p=b.new_page(locale=lang,has_touch=True,viewport=dict(width=390,height=844))
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda route:route.abort())
  p.goto(path.as_uri())
  print(lang,p.evaluate('code=>probe38(code)',SCENES))
  p.reload();print(lang,'aid',p.evaluate('code=>probe38(code)',HELP))
  p.reload();p.evaluate('code=>probe38(code)',ADVICE)
  p.set_default_timeout(4000)
  for w,h in [(320,568),(360,780),(390,844),(844,390),(1180,774)]:
   p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(240)
   info=p.locator('.rf-summary').evaluate("""s=>{
    const nodes=q=>[...s.querySelectorAll(q)],btn=nodes('.ad-go');
    const box=n=>n.getBoundingClientRect(),labels=nodes('.rf-label').map(box),r=box(s.querySelector('.rf-metrics'));
    const lines=n=>{const a=new Range();a.selectNodeContents(n);return a.getClientRects().length};
    return [s.scrollWidth<=s.clientWidth+1,btn.length===3&&btn.every(n=>lines(n)===1&&n.offsetWidth>=78&&n.scrollWidth<=n.clientWidth+1&&Math.abs(box(n).right-box(btn[0]).right)<1),
      labels.every((e,i)=>Math.abs(e.y-labels[0].y)<1&&Math.abs(e.x+e.width/2-r.x-(i+.5)*r.width/3)<1)]
   }""")
   print(lang,w,info)
   assert all(info),(w,info)
  p.locator('.rf-summary .ad-go').nth(1).tap();p.locator('#rm-back').tap()
  assert p.locator('.rf-summary .ad-go').count()==3 and not errors,errors
  p.locator('#end-details').tap()
  assert 'A / B' in p.locator('.rf-chronicle').inner_text()
  p.set_viewport_size(dict(width=320,height=568));p.wait_for_timeout(240)
  assert p.locator('.rf-scroll').evaluate('n=>n.scrollWidth<=n.clientWidth+1')
  p.close()
 b.close()
