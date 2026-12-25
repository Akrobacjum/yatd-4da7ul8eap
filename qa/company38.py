"""A deterministic party, both localizations. Run against a standalone build."""
import json
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
PROBE = r"""
window.companyProbe38 = () => {
  const tests=[], check=(label,ok)=>{ if(!ok)throw Error(label); tests.push(label); };
  const old=Math.random;
  let seed=807;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const close=()=>{ for(let i=0;modalKind&&i<16;i++)closeModal(); };
  try {
    close();userStarted=true;Object.assign(window.YD,{mode:'auto',demo:false});newRun(false);close();
    run.wave=7;run.stage=ONB_FULL;run.ydBenchmark=true;run.unlocked=new Set(Object.keys(ITEMS));startBuild(true);close();
    const used=new Set();
    run.next=['noble','cook','chronicler','warrior','alchemist'].map(t=>ydPersona(makeHero(t,5,7,used)));
    startWave();fl.gateOpen=true;fl.time=25;
    while(fl.queue.length)spawnHero(fl.queue.shift());
    const [n,c,w,h,a]=fl.heroes, P=fl.party;
    const advance=(dt=10)=>{
      fl.time+=dt;fl.scene38=null;fl.breath38=0;fl.major38=0;P.queueSay=[];
      for(const o of alive()){
        ydPersona(o);o.bubble=null;o.talkUntil=0;o.saidUntil=0;o.hurtAt=-10;
      }
    };
    advance();
    check('five live actors',alive().length===5&&ydCoOn());
    check('trade recruitment',!partyPool(3).includes('cook')&&partyPool(4).includes('cook')&&
      partyPool(5).includes('noble')&&!partyPool(5).includes('chronicler')&&partyPool(6).includes('chronicler'));
    check('localized class names',HEROES.cook.name[0]===L('Kucharz','Cook')&&HEROES.noble.name[1]===L('Szlachcianka','Noblewoman'));
    const lines=[],pairs=new Set(),details={};
    const count=(name,rows,open,answers)=>{
      let n=0;
      for(const row of rows){
        checkRow(row,open+answers);
        lines.push(...row);
        for(const x of row.slice(0,open))for(const y of row.slice(open)){pairs.add(x+'|'+y);n++;}
      }
      details[name]={situations:rows.length,lines:rows.flat().length,unique:new Set(rows.flat()).size,pairs:n};
    };
    function checkRow(row,len){if(row.length!==len||row.some(t=>!t||t.includes('undefined')))throw Error(row.join('|'));}
    count('party',Object.values(ydCompanyText).map(x=>L(x.pl,x.en)),3,9);
    const mix=(book,additional,open)=>Object.entries(book).flatMap(([g,rows])=>rows.map((entry,i)=>{
      const base=L(...entry).split('|'),added=L(...additional[g][i]).split('|');
      return [...base.slice(0,open),...added.slice(0,2),...base.slice(open),...added.slice(2)];
    }));
    count('classes',mix(ydTradeTalk38,ydTradeVariants38,3),5,12);
    count('world',mix(ydWorldBook38,ydWorldVoices38,2),4,9);
    count('treaties',Object.values(ydCoTerms38).map(x=>L(x[2],x[3]).split('|')),2,2);
    count('echoes',Object.values(ydEchoBook38).map(x=>L(...x).split('|')),2,4);
    count('threads',Object.values(ydThreadBook38).map(x=>L(...x).split('|')),3,6);
    check('catalogue sizes',details.party.situations===106&&details.world.situations===64&&details.classes.situations===18);
    for(const k of [0,1,2]){
      for(const [t,rows] of Object.entries(ydTradeTalk38))for(let i=1;i<=rows.length;i++)checkRow(ydClassLines(t,i,c,h,k),2);
      for(const [t,rows] of Object.entries(ydWorldBook38))for(let i=1;i<=rows.length;i++)checkRow(ydWorldLines(t,i,c,h,k),2);
      for(const t of Object.keys(ydThreadBook38))if(ydThreadLines38(t,c,h,k,'Gary').some(x=>x.includes('{m}')))throw Error(t);
    }
    n.bond={id:c.id,type:'sibling'};c.bond={id:n.id,type:'sibling'};
    ydCoShift(n,c,80,80,'rescue');
    check('no romance between siblings',!ydCoLove(ydRelation38(n,c))&&!ydCoScene(n,c,'b1',false));
    ydCoShift(c,w,-80,-80,'lie');
    check('refusal is directional',!ydCoCanHelp(c,w)&&ydCoCanHelp(w,c));
    const votes={fight:0,join:0,apart:0};
    for(const q of [w,h]){q.trait='loyal';q.course38={plan:'scout'};}
    for(let i=0;i<5000;i++){
      const v=[ydCoStance(w,h,3,3),ydCoStance(h,w,3,3)];
      votes[v.includes('fight')?'fight':v.every(x=>x==='join')?'join':'apart']++;
    }
    check('all meeting outcomes possible',Object.values(votes).every(n=>n>300&&n<3500));
    // Drive the positive branch in this fixture independently of dialogue history.
    const pickEnding=ydEnding38;
    const positive=id=>{ydEnding38=(key,w)=>{
      if(key!==id)return pickEnding(key,w);
      ydEnding38=pickEnding;
      const rand=Math.random;Math.random=()=>0;
      try{return pickEnding(key,w)}finally{Math.random=rand}
    }};
    const scene=id=>{check(id,fl.scene38?.key===id);if(fl.scene38.i===1)ydSpeak38(fl.scene38);advance();};
    n.trait='coward';positive('trade_noble1');ydClassNoble(n,[h],null);scene('trade_noble1');
    check('paid guard',n.purse38===2&&n.guard38.id===h.id&&ydCoProtector(n)<1&&ydCoProtector(n)===1);
    const m={type:'goblin',x:n.tx,y:n.ty,hp:20,max:20,trait:'greedy',denName:'Gary'};
    positive('trade_noble2');ydClassNoble(n,[h],m);
    ydSpeak38(fl.scene38);
    check('bribe',n.purse38===1&&m.bribeWave38===run.wave&&m.bribeUntil38>fl.time);scene('trade_noble2');
    h.state='fight';h.foe=m;positive('trade_chronicler2');ydClassChronicler(w,[h],m);
    ydSpeak38(fl.scene38);
    check('temporary inspiration',h.inspired38>fl.time);scene('trade_chronicler2');
    check('buff elapsed',h.inspired38<fl.time);
    h.state='walk';h.foe=null;h.hp=h.max*.5;h.rations=1;positive('trade_cook1');ydClassCook(c,[h],null);
    ydSpeak38(fl.scene38);
    check('real meal',h.hp>h.max*.5&&c.soup38===2);scene('trade_cook1');
    const play=id=>{positive('thread_'+id);ydCoThreads(P);scene('thread_'+id);};
    play('broth');advance(5);h.hp=h.max;play('salt');play('paid');
    check('food was repaid',h.rations===0&&fl.stats.threadMended38===1);
    // An ally with no ailment is never used as a witness to an invented event.
    a.trait='greedy';a.mana=45;
    check('nothing to withhold',!ydCoHideCure(a,[]));
    setStatus(h,'poison',8,'test');h.hp=h.max*.65;
    check('actual hidden dose',ydCoHideCure(a,[h])&&a.antT===3.5&&!ydCoHideCure(a,[h]));
    play('conceal');cageHero(a,null,15);a.bubble=null;P.rescueId=a.id;
    play('bars');check('witness volunteers',P.rescuerId===P.threads38.find(x=>x.kind==='dose').b);
    freeCaged(a,true);advance();play('mend');
    h.loot++;h.gold+=4;ydCoEvidence(P,alive());const total=alive().reduce((s,q)=>s+q.gold,0);
    play('count');play('purse');play('cut');
    check('no gold created',alive().reduce((s,q)=>s+q.gold,0)===total&&fl.stats.shares38===1);
    h.denScary38={...m,denId:293};h.denRouted38=293;ydCoEvidence(P,alive());
    play('roar');play('echoes');advance(5);play('tale');
    check('all four stories resolved',P.threads38.length===4&&P.threads38.every(x=>x.stage===3));
    n.fled=true;n.captive38=true;h.fled=true;ydCompanyEnd();
    check('a captive tells no tales',run.lastSurvivors38===1&&!run.rumors38.some(x=>x.person===ydCoKey(n)));
    // Real roster, survival and two intervening waves. Change formation to
    // catch accidental lookups by the hero's former array offset.
    n.captive38=false;c.fled=true;h.fled=false;n.quirk=20;n.entry.quirk=20;
    n.partner38=ydCoKey(c);c.partner38=ydCoKey(n);
    const nk=ydCoKey(n),ck=ydCoKey(c);
    ydCoShift(n,c,20,20,'rescue');
    ydCompanyEnd();collectReturners();
    check('stable returner identifiers',run.returners.filter(r=>[nk,ck].includes(r.person38)).length===2);
    const oldRelation=ydRelation38(n,c);
    const begin=wave=>{
      run.wave=wave;run.omens[wave]=null;run.next=null;run.builtFor=0;startBuild(true);close();
      run.next=makeWave(wave);
      startWave();fl.gateOpen=true;fl.time=12;
      while(fl.queue.length)spawnHero(fl.queue.shift());
      for(const o of alive()){o.bubble=null;o.talkUntil=0;o.saidUntil=0;ydPersona(o);}
      fl.party.queueSay=[];fl.scene38=null;fl.breath38=0;
    };
    begin(8);check('wave 8 has no early return',!alive().some(o=>ydCoKey(o)===nk||ydCoKey(o)===ck));
    ydCompanyEnd();begin(9);
    const x=alive().find(o=>ydCoKey(o)===nk),y=alive().find(o=>ydCoKey(o)===ck);
    check('wave 9 reunites the pair',x&&y&&x.returning&&y.returning);
    ydEchoEnter38(alive());
    check('wave 9 restores kinship and trust',ydCoKin(x,y)&&ydRelation38(x,y).trust===oldRelation.trust&&!ydCoLove(ydRelation38(x,y)));
    check('returns remember rescue and twins', ['cage','twins'].every(key=>ydEchoPaths38(x,y).some(p=>p.key===key)));
    ydEchoTick38(alive());
    check('a returning pair starts an echo',fl.scene38?.key.startsWith('echo.'));
    ydEchoEffect38(x,y,'twins',3);fl.time+=6;y.hurtAt=fl.time;
    check('deferred pact activated by a new wound',ydEchoDue38(x,y));
    ydEchoEffect38(x,y,'shield',0);check('wound pact protected ally',x.guard38?.id===y.id&&!x.echoVow38);
    const activeKeys=Object.entries(ydEchoPlans38).flatMap(([key,conditions])=>[key,...conditions]);
    check('every echo has a playable path',activeKeys.length===Object.keys(ydEchoBook38).length&&activeKeys.every(k=>ydEchoBook38[k]));
    const modes=new Set(),m1=alive().find(o=>o.type!=='cultist'),companions=alive().filter(o=>o!==m1);
    fl.party.leaderId=companions[0].id;
    companions[0].type='thief';companions[0].manaMax=30;companions[0].hp=companions[0].max*.5;
    ydCoShift(m1,companions[0],95,95,'peace');
    m1.rations=1;m1.gold=4;
    for(const plan of Object.keys(ydCoModes38)){
      for(let i=0;i<320;i++)modes.add(ydCoChooseMode38(m1,companions,{plan,hp:.4,strength:.8}));
    }
    check('thirty modes reachable',modes.size===30);
    m1.course38={plan:'loot',mode:'rich'};
    check('rare loot outranks nearby gold',ydCoLootCost38(m1,{type:'loot3'},5,3)<ydCoLootCost38(m1,{type:'loot'},2,1));
    m1.course38.mode='medicine';
    check('potion priority',ydCoLootCost38(m1,{type:'lpotion'},6,1)<ydCoLootCost38(m1,{type:'loot'},2,1));
    m1.course38.mode='cash';
    check('coin priority',ydCoLootCost38(m1,{type:'loot'},6,1)<ydCoLootCost38(m1,{type:'lpotion'},2,1));
    m1.course38={plan:'cover',mode:'caster'};
    ydCoTacticalTick38(m1,alive());
    check('bodyguard acquired a caster',byId(m1.course38.ally)?.manaMax>0);
    return {language:LANG,passed:tests.length,votes,details,written:lines.length,unique:new Set(lines).size,pairs:pairs.size};
  }finally{Math.random=old;}
};"""
def test():
    html = (ROOT / 'index.html').read_text()
    assert html.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'probe.html'
        file.write_text(html.replace(HOOK, PROBE + HOOK))
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        for locale in ['pl-PL','en-US']:
            page = browser.new_page(locale=locale)
            page.route('https://**', lambda route: route.abort())
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(file.as_uri())
            assert not errors, errors
            result = page.evaluate('companyProbe38()')
            assert result['language'] == locale[:2]
            assert not errors, errors
            print(json.dumps(result, ensure_ascii=False))
            page.close()
        browser.close()

if __name__ == '__main__':
    test()
