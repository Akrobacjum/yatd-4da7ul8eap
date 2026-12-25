"""RC3 regression checks against an offline, compiled copy of 0.38.2."""
from stories38 import ROOT, HOOK, SETUP
from replies382 import CASES as REPLIES
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, os

CASES=r"""(mode=>{
 testStart38();run.wave=7;run.next=null;startBuild(true);clear38();
 const used=new Set();
 run.next=['priest','alchemist','warrior','mage','ranger'].map(t=>ydPersona(makeHero(t,5,7,used)));
 saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;
 const [a,b,c,u,v]=fl.heroes,P=fl.party;
 fl.items.clear();fl.fearless=fl.exhausted=false;P.council=P.duel38=null;P.plan='explore';P.leaderId=a.id;
 const tile=(d,r)=>DIRS.map(([x,y])=>[x+d.x,y+d.y]).find(([x,y])=>roomOf(x,y)===r&&passable(x,y));
 const position=(h,[x,y])=>Object.assign(h,{x,y,tx:x,ty:y,nx:null,ny:null,room:roomOf(x,y),bubble:null,hp:h.max,shield:0,state:'walk',stunUntil:0,rootUntil:0,fear:0,winded:false,goHome:false,homeRun:false,crystal:false,fleeing:false,hurtAt:-10,bond:null,path:[],needPlan:true,trait:'curious',cast:0,inv:[],mana:60,talkUntil:0,saidUntil:0,noItemUntil:0,caged:false});
 const hall=fl.rooms.find(u=>{
  if(u.kind!=='hall'||u.secret||u.doors.length!==2)return false;
  const [d,e]=u.doors, f=tile(d,d.a),g=tile(e,e.a);
  if(!f||!g||!tile(d,u.id))return false;
  position(a,f);position(b,g);
  return stepsWithin(a,b,14);
 });
 const [d,e]=hall.doors,X=tile(d,d.a),Y=tile(e,e.a),H=tile(d,hall.id);
 const room=fl.rooms[d.a],R=room.tiles.filter(([i,j])=>passable(i,j)&&!isExitTile(i,j));
 fl.heroes.forEach((h,i)=>position(h,R[i]));P.queueSay=[];fl.scene38=null;fl.breath38=0;

 const checks=[],check=(v,k)=>{if(!v)throw Error(mode+' / '+k);checks.push(k)};
 const nextTo=(h,o)=>position(o,R.find(([x,y])=>Math.abs(h.x-x)+Math.abs(h.y-y)===1));
 const clearTime=(h,t)=>{for(let i=0;i<Math.round(20*t);i++){updateHero(h,.05);fl.time+=.05;}};
 if(mode==='amulet'){
   Object.assign(a,{inv:[{type:'amulet',r:1,charges:2}],giveCd:0,stunUntil:fl.time+5});
   Object.assign(b,{fear:b.courage*.75,inv:[{type:'weapon',r:1},{type:'armor',r:1},{type:'boots',r:1}],invCap:3,calmUntil:0,noItemUntil:fl.time+6});
   Object.assign(ydRelation38(a,b),{like:65,trust:40});
   const give=()=>{P.shareT=0;shareThink([a,b],a,.1)};
   give();check(!fl.stats.amuletGiven&&b.inv.length===3&&a.inv.length===1,'stunned and blocked');
   b.noItemUntil=0;give();check(!fl.stats.amuletGiven&&a.inv.length===1,'stunned giver');
   a.stunUntil=0;b.noItemUntil=fl.time+3;give();check(!fl.stats.amuletGiven&&a.inv.length===1,'blocked receiver');
   b.noItemUntil=0;give();
   check(fl.stats.amuletGiven===1&&fl.stats.amulets===1&&b.inv.length===3&&a.inv[0].charges===1&&b.fear<b.courage*.75,'one use, no overflow');
 }
 if(mode==='bet'){
   a.gold=0;b.gold=3;position(a,X);position(b,Y);a.bet={inside:true,taker:b.id,until:fl.time-5,keys:new Set([tIdx(a)])};
   P.betN=2;betThink([a,b],a);
   check(!fl.stats.betsWon&&a.gold===0&&b.gold===3&&fl.stats.betsOff===1,'timeout without passing');
   a.bet={inside:true,taker:b.id,until:fl.time+5,keys:new Set([tIdx(a)])};
   position(a,R[0]);betStep(a);check(!fl.stats.betsWon&&a.gold===0,'no remote payout');
   a.bet.done=false;nextTo(a,b);betStep(a);betStep(a);
   check(fl.stats.betsWon===1&&a.gold===1&&b.gold===2,'local win only once');
 }
 if(mode==='rescue'){
   position(a,X);position(c,Y);c.lost=true;const G={partner:c.id,target:tIdx(a)};delete a.cries38;
   const lookup=()=>rescueJob(a,G,()=>bfs(a.x,a.y,{known:true}),()=>{});
   check(!canSee(a,c)&&!canHear(a,c)&&canHearShout(a,c)&&!lookup(),'no position before the call');
   ydHearCry38(c,'help');const old=tIdx(c);
   check(lookup()?.goal===old,'localisation by cry');
   const options=fl.rooms.filter(o=>o.kind==='room'&&o.id!==room.id).flatMap(o=>o.tiles).filter(([i,j])=>passable(i,j)&&!isExitTile(i,j)).sort((a,b)=>Math.hypot(X[0]-b[0],X[1]-b[1])-Math.hypot(X[0]-a[0],X[1]-a[1]));
   position(c,options[0]);check(!canHearShout(a,c)&&lookup()?.goal===old&&old!==tIdx(c),'remember tile, not actor');
   position(a,Y);check(!lookup(),'no live tracking after reaching the clue');
 }
 if(['priest','alchemist'].includes(mode)){
   const h=mode==='priest'?a:b;position(h,X);position(c,H);d.closedUntil=fl.time+5;
   Object.assign(h,{cast:0,faith:9,mana:60,barrierCd:0,antT:0,flaskT:99});c.hp=c.max*.2;c.poison=3;c.poisonUntil=fl.time+6;c.burnUntil=mode==='priest'?0:fl.time+6;
   const old=c.hp;heroAbilities(h,.05);
   check(!canSee(h,c)&&c.hp===old&&!c.shield&&h.mana===60,'closed door');
   d.closedUntil=0;h.cast=0;h.antT=0;h.cureHidden38=true;heroAbilities(h,.05);
   check(canSee(h,c)&&c.hp>old&&h.mana<60,'open door');
 }
 if(['mage','ranger','flask'].includes(mode)){
   const h=mode==='mage'?u:mode==='ranger'?v:b; mods.ambush=1;room.rk=KIND_OF.goblin;
   const m=riseZombie(h,'goblin');ydDenInit(m);const hp=m.hp;
   h.antT=99;h.flaskT=h.arrowT=h.shotT=0;heroAbilities(h,.05);
   check(hiddenAmbush(m)&&m.hp===hp&&h.mana===60,'hidden ambush');
   showAmbush(m);h.cast=h.shotT=h.flaskT=0;heroAbilities(h,.05);
   check(!hiddenAmbush(m)&&m.hp<hp,'revealed target');
 }
 if(mode==='vuln'){
   for(const mType of ['ghost','bats','shade','mourner'])for(const h of [u,v,b,a,c]){
     fl.items.clear();mods.ghostPriestOnly=true;if(h===c)h.type='paladin';
     h.antT=99;h.flaskT=h.arrowT=h.shotT=h.cast=0;h.mana=60;h.stamina=80;
     const m=riseZombie(h,mType);ydDenInit(m);m.hp=m.max=ITEMS[m.type].hp;
     const start=m.hp,allow=h===a||h===u&&['bats','mourner'].includes(mType);
     heroAbilities(h,.05);
     if(!allow)hurtMonster(m,1,h);
     check(allow?m.hp<start:m.hp===start&&h.mana===60&&h.stamina===80,mType+' / '+h.type);
   }
   mods.ghostPriestOnly=false;fl.items.clear();u.cast=0;u.mana=60;
   const g=riseZombie(u,'ghost');ydDenInit(g);const hp=g.hp;
   heroAbilities(u,.05);check(g.hp<hp,'ordinary ghost');
 }
 if(mode==='stun'){
   Object.assign(c,{stunUntil:fl.time+5,hp:c.max*.25,inv:[{type:'potion',r:1}]});
   const old=c.hp;clearTime(c,1);check(c.hp===old&&!fl.stats.potions,'potion held');
   c.stunUntil=0;clearTime(c,.55);check(c.hp>old&&fl.stats.potions===1,'potion resumed');
   fl.items.clear();position(c,R[0]);c.stunUntil=fl.time+4;c.rank=0;c.inv=[{type:'bomb',r:1}];
   const m=riseZombie(c,'goblin');ydDenInit(m);c.state='fight';c.foe=m;
   const hp=m.hp;clearTime(c,1);check(m.hp===hp&&!fl.stats.bombs,'bomb held');
   c.stunUntil=0;clearTime(c,.65);check(m.hp<hp&&fl.stats.bombs===1,'bomb resumed');
   fl.items.clear();position(c,R[0]);nextTo(c,a);c.stunUntil=fl.time+4;c.state='free';c.timer=.5;c.freeT=a.id;cageHero(a,{type:'cage',x:a.x,y:a.y},9,1);
   Object.assign(ydRelation38(c,a),{like:45,trust:50});
   clearTime(c,1);check(caged(a)&&c.timer===.5&&!fl.stats.rescues,'bars on hold');
   c.stunUntil=0;clearTime(c,.6);check(!caged(a)&&fl.stats.rescues===1,'rescue resumed');
   c.stunUntil=fl.time+3;c.burnUntil=fl.time+2;const health=c.hp;
   clearTime(c,.2);check(c.hp<health,'burn continues');
 }
 if(mode==='scan'){
   position(v,X);d.closedUntil=fl.time+5; position(c,H);
   const it={x:H[0],y:H[1],type:'spikes',detected:false,disabled:false};fl.items.set(key(it.x,it.y),it);
   scanTraps(v);check(!canSee(v,c)&&!it.detected&&!fl.stats.detected,'closed door');
   d.closedUntil=0;scanTraps(v);check(it.detected&&fl.stats.detected===1,'open door');
 }
 if(['cell','scene','ordinary','refuse','refuse2'].includes(mode)){
   position(a,R[0]);nextTo(a,c);Object.assign(ydRelation38(c,a),{like:50,trust:40});
   const q={type:'cage',x:a.x,y:a.y,lvl:3,branch:'B',cd:5}; fl.items.set(key(a.x,a.y),q); cageHero(a,q,12,1);
   P.leaderId=c.id;P.rescuerId=c.id;P.rescueId=a.id;
   if(mode==='cell')ydArcSettle38(a,c,{start:1},'cell',0);
   else if(mode==='scene'){
     a.bubble=c.bubble=null;const orig=Math.random;Math.random=()=>.001;ydWorldEvent38(a,c,'trap',1);Math.random=orig;
     const s=fl.scene38;check(s&&s.ending===0&&caged(a),'only promised');
     fl.time=s.next;ydDirect38(.05);check(s.i===2,'reply');
   }else{
     if(mode==='refuse')ydSettleWorld382(a,c,'trap',1,1);
     if(mode==='refuse2')ydArcSettle38(a,c,{start:1},'cell',2);
     planHero(c);
     for(let i=0;i<130&&caged(a);i++){updateHero(c,.05);fl.time+=.05;}
   }
   if(mode.startsWith('refuse'))check(caged(a)&&!fl.stats.rescues&&P.rescuerId!==c.id,'no override');
   else check(!caged(a)&&q.disabled&&fl.stats.rescues===1&&c.rootUntil-fl.time>2.9,'tier III B');
 }
 if(mode==='prep'){
   position(v,Y);position(a,X);nextTo(a,b);a.faith=8;a.lvl=6;v.inv=[{type:'charm',r:1,charges:2}];v.talkUntil=fl.time+30;v.state='talk';
   startPrep(v.room);check(P.prep&&!P.prep.ids.includes(v.id)&&P.prep.ids.includes(b.id),'local roster');
   const until=v.talkUntil;position(b,Y);fl.time=P.prep.until;finishPrep();
   check(!v.shield&&v.inv[0].charges===2&&v.state==='talk'&&v.talkUntil===until&&!v.prepRushUntil,'outside roster');
   check(!b.shield&&!b.prepRushUntil&&a.shield>0&&a.prepRushUntil>fl.time,'departure and local ward');
 }
 if(mode==='panic'){
   position(c,[fl.ent.x,fl.ent.y]);c.panicUntil=0;c.courage=100;addFear(c,190,'bats');
   check(panicking(c)&&c.fleeing,'already fleeing');onEnter(c);heroExit(c);
   check(c.fled&&fl.stats.scared===1&&fl.stats.panicExits===1,'once at exit');
 }
 if(mode==='captive'){
   const q={type:'cage',x:a.x,y:a.y,lvl:3,branch:'B',cd:5};fl.items.set(key(a.x,a.y),q);cageHero(a,q,.02,1);b.fled=u.fled=v.fled=true;fall(c,1);fl.time+=.1;
   cageEnds(a);
   check(!a.captive38&&c.gone&&!c.fled&&!run.prison38,'ally returning');
   fl.time=c.fallUntil+.01;updateHero(c,.05);check(!c.gone&&!c.fled&&!c.dead,'ally returned');
 }
 if(mode==='spite'){
   for(const h of fl.heroes){h.rations=h.tonics=0;h.giveCd=h.nextSupply=0;}
   Object.assign(ydRelation38(a,b),{like:-81,trust:-80});a.stamina=a.staminaMax;a.rations=1; b.stamina=2;
   check(!ydCoCanHelp(a,b)&&!takeSupply(b,'rations')&&a.rations===1,'ration refused');
   Object.assign(a,{inv:[{type:'amulet',r:1,charges:1}],giveCd:0});Object.assign(b,{fear:b.courage*.75,inv:[],calmUntil:0});P.shareT=0;
   shareThink([a,b],a,.1);check(!fl.stats.amuletGiven&&a.inv.length===1,'amulet refused');
 }
 if(mode==='sound'){
   position(a,X);position(c,H);d.closedUntil=fl.time+5;P.leaderId=a.id;
   const q={type:'spikes',x:c.x,y:c.y,lvl:1,cd:5};fl.items.set(key(c.x,c.y),q);P.soundCd=0;
   hearFar(q,[c]);check(!P.sound&&!canHearShout(a,c),'closed door');
   d.closedUntil=0;hearFar(q,[c]);check(P.sound?.x===q.x&&P.sound?.y===q.y,'open door');
 }
 if(mode==='chest'){
   nextTo(a,b);a.lootIt={type:'heavychest',x:a.x,y:a.y};a.state='loot';
   b.ncLure={kind:'chest',src:a.lootIt,until:fl.time+5};b.stunUntil=fl.time+2;
   check(ydNcLootK(a)===1,'stunned helper');
   b.stunUntil=0;check(ydNcLootK(a)===2,'active helper');
 }
 if(mode==='cult'){
   const cases=(()=>{
const rows=[];
for(const [stun,full] of [[false,false],[true,false],[false,true]]){
testStart38(8188);run.wave=4;run.next=null;startBuild(true);clear38();startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());fl.time=10;setPaused(true);
const h=fl.heroes[0],x=fl.heart.x,y=fl.heart.y;
Object.assign(h,{type:'cultist',state:'drink',x,y,tx:x,ty:y,room:roomOf(x,y),nx:null,ny:null,stunUntil:stun?fl.time+5:-1,hp:h.max,shield:0,inv:[],fear:0,homeRun:false,goHome:false,crystal:false,fleeing:false,path:[]});
fl.heroes=[h];fl.fed=hungerNeed(run.wave);const start=fl.fed;
for(let i=0;i<10;i++){step(.05);realNow+=.05}
const r={start,stun,full,nowStun:h.stunUntil>fl.time,drank:h.drank||0,state:h.state,fed:fl.fed,need:hungerNeed(run.wave)};
if(full)fl.fed=hungerNeed(run.wave);
const before=fl.fed,wallet=fl.essence;
h.hp=0;h.dead=true;kill(h,'trap','spikes');
Object.assign(r,{returned:fl.fed-before,wallet:fl.essence-wallet,booked:fl.stats.drainBack});
rows.push(r)}
return rows

   })();
   check(cases[0].drank>0&&cases[1].drank===0,'drinking stops during stun');
 }
 if(!checks.length)throw Error('Missing checks '+mode);
 return checks;
})"""

MODES = 'amulet bet rescue priest alchemist mage ranger flask vuln stun scan ordinary cell scene refuse refuse2 prep panic captive spite sound chest cult'.split()

def test():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'ai.html'
        file.write_text((ROOT/'index.html').read_text().replace(HOOK, SETUP+HOOK))
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang in ['pl-PL','en-US']:
            page=browser.new_page(locale=lang)
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.route('https://**',lambda route:route.abort())
            page.goto(file.as_uri())
            for mode in MODES:
                print(lang, mode, page.evaluate('([code, mode])=>probe38(code)(mode)', [CASES, mode]))
            for mode in ['camp', 'rations']:
                page.evaluate('([code, mode])=>probe38(code)(mode)', [REPLIES, mode])
                result=page.evaluate('code=>probe38(code)', "(()=>{const p=ydReadProfile();ydCreditCareer(p);return [fl.stats.suppliesGiven,ydCareerQuests(p,false).find(q=>q.id==='c_supplies_1').progress]})()")
                assert result==[1,1],(mode,result)
                print(lang,mode,'one supply and one quest credit')
            assert not errors,errors
            page.close()
        browser.close()

if __name__=='__main__':
    test()
