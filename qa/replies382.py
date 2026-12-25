"""A pending line is not a transaction. Exercise the live director in PL and EN."""
from stories38 import ROOT, HOOK, SETUP
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, os

CASES = r"""(mode=>{
  const checks=[],check=(v,k)=>{if(!v)throw Error(mode+' / '+k);checks.push(k)};
  testStart38();run.wave=4;run.next=null;startBuild(true);clear38();
  saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
  setPaused(true);fl.time=18;fl.gateOpen=true;
  const [a,b]=fl.heroes,P=fl.party;
  const fits=(x,y,r)=>[0,1,2,3].every(i=>roomOf(x+i,y)===r.id&&passable(x+i,y)&&!isExitTile(x+i,y));
  const room=fl.rooms.find(u=>u.kind==='room'&&!u.secret&&u.tiles.some(([x,y])=>fits(x,y,u)));
  const [x,y]=room.tiles.find(([x,y])=>fits(x,y,room));
  fl.heroes=[a,b];fl.items.clear();fl.fearless=fl.exhausted=false;
  P.council=P.duel38=null;P.plan='explore';P.leaderId=a.id;
  const place=(h,i)=>Object.assign(h,{x:x+i,y,tx:x+i,ty:y,nx:null,ny:null,room:room.id,
    bubble:null,state:'walk',fear:0,winded:false,goHome:false,homeRun:false,crystal:false,
    fleeing:false,hurtAt:-10,bond:null,path:[],banner38:0,trait:'curious',stunUntil:0});
  const ready=()=>{
    fl.scene38=null;fl.breath38=0;fl.major38=0;P.queueSay=[];
    a.bubble=b.bubble=null;a.talkUntil=b.talkUntil=0;
  };
  const reply=()=>{
    const s=fl.scene38;check(s?.i===1,'first line only');
    fl.time=s.next+.01;fl.gateOpen=false;ydDirect38(.05);fl.gateOpen=true;
    return s.i===2;
  };
  place(a,0);place(b,1);ready();
  const roll=Math.random,select=ydPick38;
  try{
    Math.random=()=>0;
    if(mode==='rations'){
      a.wish='meal';a.rations=2;b.rations=0;a.stamina=1;b.stamina=3;
      const ask=()=>ydCoScene(a,b,'a21',true);
      check(!ask(),'cannot share empty pack');
      b.rations=1;place(b,3);check(!ask(),'no long-distance meal');
      place(b,1);check(ask()&&b.rations===1,'no charge for opening');
      place(b,3);check(!reply()&&b.rations===1&&!run.finals38?.company_a21,'lost contact');
      ready();place(b,1);check(ask()&&reply(),'accepted');
      check(a.rations===2&&b.rations===0&&a.stamina===13&&b.stamina===3,'respondent feeds speaker');
      ready();check(ydCoScene(a,b,'a11',true)&&reply()&&a.rations===2,'snoring consumes no food');
    }
    if(mode==='promise'){
      const r=ydRelation38(a,b),before=[r.like,r.trust].join();
      fl.stats.promises38=2;fl.arcCheck38=0;ydArcTick38();
      check(!fl.promise38&&!a.offered38&&!!fl.scene38?.offer382,'third invitation pending');
      b.gone=true;check(!reply()&&!fl.promise38&&[r.like,r.trust].join()===before,'no phantom promise');
      b.gone=false;ready();fl.arcCheck38=0;ydArcTick38();
      check(reply()&&!!fl.promise38&&fl.stats.promises38===3,'third promise accepted');
      ready();fl.time+=6;fl.promise38.apart=true;fl.arcCheck38=0;ydArcTick38();
      const offered=[r.like,r.trust].join();
      check(fl.scene38?.arc382==='alone'&&!!fl.promise38&&!fl.stats.settled38,'reunion pending');
      b.gone=true;check(!reply()&&!!fl.promise38&&[r.like,r.trust].join()===offered,'no phantom reunion');
    }
    if(mode==='noble'){
      a.type='noble';a.trait='coward';a.purse38=3;b.gold=0;
      ydClassNoble(a,[b],null);check(a.purse38===3&&!a.guard38,'unpaid offer');
      place(b,3);check(!reply()&&a.purse38===3&&b.gold===0&&!a.guard38,'lost contact');
      ready();place(b,1);ydClassNoble(a,[b],null);
      check(reply()&&a.purse38===2&&b.gold===1&&a.guard38.id===b.id,'guard hired');
    }
    if(mode==='cook'){
      a.type='cook';a.soup38=3;b.hp=b.max-22;const h=b.hp;
      ydClassCook(a,[b],null);check(a.soup38===3&&b.hp===h,'soup pending');
      a.gone=true;check(!reply()&&a.soup38===3&&b.hp===h,'cook gone');
      a.gone=false;ready();ydClassCook(a,[b],null);check(reply()&&a.soup38===2&&b.hp>h,'soup served');
    }
    if(mode==='camp'){
      ydPick38=(arr,w)=>arr.includes('camp')?'camp':select(arr,w);
      a.rations=1;b.rations=0;b.stamina=b.staminaMax*.8;
      const camp=()=>ydCoNegotiate38(a,b,[a],[b],'join');
      check(camp()==='camp'&&!P.allied38&&a.rations===1,'pooling pending');
      place(b,3);check(!reply()&&a.rations===1&&!b.rations&&!P.allied38,'no distant transfer');
      ready();place(b,1);check(camp()==='camp'&&reply()&&P.allied38&&!a.rations&&b.rations===1,'camp supplied');
    }
    if(mode==='ice'){
      setStatus(a,'root',5);a.saw.add('frostbreath');
      const ice=()=>ydWorldEvent38(a,b,'trap',ydTrapCase38(a,b,[a,b]));
      place(b,3);ice();check(!fl.scene38&&a.rootUntil===fl.time+5,'no distant thaw');
      place(b,1);ice();check(a.rootUntil===fl.time+5&&reply()&&a.rootUntil<=fl.time+.11,'thaw on reply');
    }
    if(mode==='echo'){
      a.returning=a.echoKnown38=true;
      run.legacy38={[ydCoKey(a)]:{wave:2}};
      b.type='alchemist';b.mana=b.manaMax=40;
      a.poison=3;a.echoVow38={key:'remedy',to:ydCoKey(b),after:0};
      const call=()=>ydEchoTick38([a,b]);
      place(b,3);call();check(!fl.scene38&&!a.echoSaid38,'no distant antidote');
      place(b,1);call();check(fl.scene38?.echo382==='remedy'&&a.poison===3&&b.mana===40,'antidote pending');
      b.mana=10;check(!reply()&&a.poison===3&&!!a.echoVow38&&!a.echoSaid38,'lost mana');
      ready();b.mana=40;call();
      check(reply()&&!a.poison&&!a.echoVow38&&b.mana===22&&fl.stats.echoSettled38===1,'returning alchemist paid once');
    }
    if(mode==='potion'){
      a.hp=.4*a.max;a.inv=[{type:'weapon',r:1},{type:'armor',r:1},{type:'amulet',r:1}];
      a.invCap=3;b.inv=[{type:'potion',r:1}];
      const offer=()=>ydWorldEvent38(a,b,'trap',33);
      offer();check(!fl.scene38&&b.inv.length===1,'full backpack');
      a.inv=[];offer();a.noItemUntil=fl.time+10;
      check(!reply()&&b.inv.length===1&&!a.inv.length,'blocked recipient');
      ready();a.noItemUntil=0;offer();check(reply()&&a.inv.length===1&&!b.inv.length&&fl.stats.potionsGiven===1,'one delivered potion');
    }
    return checks;
  }finally{Math.random=roll;ydPick38=select}
})"""

def test():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path=Path(work)/'replies.html'
        path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang in ['pl-PL','en-US']:
            page=browser.new_page(locale=lang)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.route('https://**',lambda route:route.abort())
            page.goto(path.as_uri())
            for mode in ['rations','promise','noble','cook','camp','ice','potion','echo']:
                print(lang,mode,page.evaluate('([code, mode])=>probe38(code)(mode)', [CASES,mode]))
            assert not errors,errors
            page.close()
        browser.close()

if __name__=='__main__':
    test()
