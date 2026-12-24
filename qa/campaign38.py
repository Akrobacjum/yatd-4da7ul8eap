"""Campaign probes. Normal bot and a separate endurance fixture with extra stock
and replacement hearts. Never use endurance fixtures for win or balance rates."""
import sys,os,json,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from strategy import BOT,HOOK,ROOT
PROBE=BOT.replace("window.testStrategy = ([strategy,initialSeed])=>","window.testStrategy = ([strategy,initialSeed,stress])=>").replace('const logs=[];',"""
 const logs=[],lines=[],scenes=[],later=[],notes={};
 sayHook=(h,t)=>lines.push(gtext(t,h.female));
 if(stress){run.stage=5;run.unlocked=new Set(Object.keys(ITEMS));}
""").replace('      startWave();',"""
      const plan=run.plan38, goal=run.goal38, specialist=plan?.party;
      if(stress){
        fl.essence=800;run.oneHeart=false;run.maxCrystals=20;run.crystals=20;
        if(n===1)for(const t of ['goblin','bridgetroll','goblin','ghost','spider','goblin','cage']){
          const pos=fl.rooms.filter(r=>r.kind==='room').flatMap(r=>r.tiles).find(([x,y])=>canPlace(t,x,y));
          if(pos)tryPlace(t,...pos);
        }
      }
      const played=[],shown=new Set();const heard=lines.length;const orders=new Set(),ends=new Set();
      const matches=!specialist||run.next.some(e=>e.type===specialist);
      startWave();
""").replace('        step(.05);',"""        const combat=fl.banter38;
        step(.05);
        if(combat?.i===2)played.push([combat.key,null,combat.lines.join(' / ')]);
        if(fl.scene38?.i>=2&&!shown.has(fl.scene38)){
          const s=fl.scene38;shown.add(s);ends.add(s.key);
          played.push([s.key,s.ending,s.lines.join(' / ')]);
        }
        if(fl.heroes.some(h=>h.course38)&&new Set(alive().map(h=>h.course38?.plan).filter(Boolean)).size>=2)orders.add('split');
""").replace('      logs.push({wave:',"""      for(const id of ends)scenes.push(id);
      const s=fl.stats;
      logs.push({played,chains:fl.chainLog38||[],promises:s.promises38||0,ties:s.relationChanges38||0,goal:goal?.id||null,failedGoal:!!goal&&!goal.done,matched:matches,plan:plan?.family,lie:!!plan?.lied,orderKind:plan?.kind,method:plan?.method,meeting:fl.party.meeting38,term:fl.party.treaty38,finished:s.finishedClashes38||0,challenges:s.challenges38||0,
        lines:lines.length-heard,split:orders.size,vet:[...fl.items.values()].filter(m=>m.history38?.length).length,scroll:run.waves.at(-1)?.moments38?.length,
        scenes:[...ends],duels:s.duel38||0,battle:s.battle38||0,den:s.denConvos38||0,party:(s.convos||0)+(s.partyConvos38||0),
        repeat:1-new Set(lines).size/Math.max(1,lines.length),wave:""").replace('return {strategy,seed:',"sayHook=null;return {strategy,stress,seed:")
def test(n):
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  html=(ROOT/'index.html').read_text();f=Path(work)/'probe.html';f.write_text(html.replace(HOOK,PROBE+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  page=b.new_page(locale='pl-PL');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda route:route.abort());page.goto(f.as_uri())
  for i in range(n):
   for stress in [True,False]:
    data=page.evaluate('testStrategy',['fort' if i%2 else 'line',7110+i,stress])
    print(json.dumps(data),flush=True)
    assert not errors,errors
    assert all(x['matched'] for x in data['logs']),data
  b.close()
if __name__=='__main__':test(int(sys.argv[1]) if len(sys.argv)>1 else 2)
