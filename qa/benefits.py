"""Workshop, staff rooms, bound cards and saved expedition invariants in Chromium.

Set CHROMIUM to override the browser and YATD_SCREENSHOTS for optional captures.
The fixture is injected into a local copy. No player save or service is used.
"""
from pathlib import Path
import tempfile
import os
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
FIXTURE=r"""
window.craftQA=(()=>{
  function check(v,msg){if(!v)throw Error(msg)}
  function near(x,y,msg){check(Number.isFinite(x)&&Math.abs(x-y)<1e-8,msg+': '+x+' vs '+y)}
  const profile=()=>ydReadProfile(false);
  const wallet=()=>({coins:profile().coins,...profile().workshop});
  const save=p=>ydSaveProfile(p,false);
  const cash=n=>{const p=profile();p.coins=n;save(p)};
  function migration(){
    const original=localStorage.getItem(ydOfficeKey(false));
    const groups=['deck','runes','gifts','instant'];
    for(const n of [0,1,2,3]){
      const raw=JSON.parse(original);
      raw.workshop.albums=n;
      localStorage.setItem(ydOfficeKey(false),JSON.stringify(raw));ydProfiles.clear();
      const p=profile();
      check(groups.every(k=>p.workshop.albums[k]===n),'legacy level '+n);
      check(p.coins===2000,'charged for migration');
      if(n===2){
        check(ydBuyBinding(null,'gifts',n).ok,'first purchase after migration');
        check(!ydBuyBinding(null,'gifts',n).ok,'paid twice');
        ydProfiles.clear();
        const restored=profile();
        check(restored.coins===1905&&groups.every(k=>restored.workshop.albums[k]===(k==='gifts'?3:2)),'migrated purchase');
      }
    }
    localStorage.setItem(ydOfficeKey(false),original);ydProfiles.clear();
    for(const invalid of [undefined,null,'','unknown','__proto__','toString']){
      check(!ydBuyBinding(null,invalid,0).ok,'invalid category');
    }
    check(!ydBuyBinding(null,'deck',2).ok&&profile().coins===2000,'stale quote');
    // Instant gifts from the heart always belong to Gifts, even if they can
    // also appear in the shop. "gift" itself is the instant Generous Merchant.
    const expected={spikes:'deck',fire:'deck','rune:fire':'runes',heartcry:'gifts',crystal:'gifts',regrow:'gifts',gift:'instant'};
    for(const [id,key] of Object.entries(expected)){
      check(ydBindingCategory(id)===key,'wrong category '+id);
      for(const volume of groups){
        const w={albums:{[volume]:2},frames:[]};
        near(ydBonusOf(w,id),volume===key?.01:0,'album isolation '+id);
      }
    }
  }
  function rejectWrites(){
    const before=JSON.stringify(wallet());
    const set=Storage.prototype.setItem;
    try{
      Storage.prototype.setItem=function(k,v){
        if(k===ydOfficeKey(false))throw new DOMException('Full','QuotaExceededError');
        return set.call(this,k,v);
      };
      for(const k of ['forge','polish']){
        check(!ydBuyWorkshop(k,0).ok,'write failure accepted');
        check(JSON.stringify(wallet())===before,'write failure changed wallet');
      }
      check(!ydBuyHall('kitchen').ok&&!profile().halls.includes('kitchen'),'lost staff payment');
      check(!ydBuyBinding(null,'runes',0).ok,'lost album payment');
      check(JSON.stringify(wallet())===before,'uncommitted wallet');
    }finally{Storage.prototype.setItem=set;ydProfiles.clear()}
    check(JSON.stringify(wallet())===before,'write failure persisted');
  }
  function duplicate(key,lvl){
    const before=JSON.stringify(wallet());
    check(!ydBuyWorkshop(key,lvl).ok,'duplicate '+key+' '+lvl);
    check(JSON.stringify(wallet())===before,'duplicate charged '+key);
  }
  function staff(){
    const rooms=['kitchen','games','sports','tavern','lounge'];
    const paid=profile().coins;
    check(ydStartBenefits(profile()).social===0,'new staff rooms');
    rooms.forEach((id,i)=>{
      check(ydBuyHall(id).ok,'staff room '+id);
      check(!ydBuyHall(id).ok,'duplicate hall');
      check(ydStartBenefits(profile()).social===i+1,'staff count');
    });
    near(paid-profile().coins,370,'total hall costs');
  }
  function snapshot(){
    ydProfiles.clear();
    const p=profile();
    check(p.workshop.forge===3&&p.workshop.polish===3,'workshop not persisted');
    check(p.halls.filter(x=>ydSocialRooms.includes(x)).length===5,'staff not persisted');
    p.collection.cards=['spikes'];p.collection.runes={fire:1};save(p);
    for(const id of ['spikes','rune:fire'])check(ydBuyBinding(id).ok,'setup binding '+id);
    check(ydBuyBinding(null,'deck',0).ok,'deck binding');
    check(!ydBuyBinding(null,'deck',0).ok,'duplicate binding');
    check(ydBuyBinding(null,'gifts',0).ok,'gift binding');
    check(ydBuyBinding(null,'gifts',1).ok,'second gift binding');
    ydPlay(false);
    const walletBefore=JSON.stringify(wallet());
    check(!ydBuyBinding(null,'runes',0).ok&&!ydBuyHall('beast').ok&&!ydBuyWorkshop('forge',3).ok,'purchase in expedition');
    check(JSON.stringify(wallet())===walletBefore,'active wallet');
    const captured=JSON.stringify(run.benefits);
    function verify(){
      check(JSON.stringify(run.benefits)===captured,'benefit snapshot changed');
      near(ydBindingBonus('spikes'),.025,'saved card bonus');
      near(ydBindingBonus('rune:fire'),.02,'saved rune bonus');
      near(ydBindingBonus('heartcry'),.01,'saved gift bonus');
      near(ydBindingEssence('crystal'),.4,'instant heart gift bonus');
      near(ydBindingEssence('gift'),0,'ordinary instant isolated');
      near(famK('spikes'),1.0225,'forge on trap');
      near(famK('loot'),1.03,'jeweller on loot');
      near(famK('goblin'),1.03,'staff on monster');
      near(ydOfficePower('k_goblin'),1,'unrelated lair');
      near(ydOfficePower('crate'),1,'unrelated building');
    }
    verify();
    for(let i=0;i<=5;i++){
      run.benefits.social=i;
      near(famK('goblin'),1+.006*i,'staff '+i);
    }
    for(let i=0;i<=3;i++){
      run.benefits.forge=run.benefits.polish=i;
      near(famK('spikes'),1+.0075*i,'forge '+i);
      near(famK('loot'),1+.01*i,'jeweller '+i);
    }
    check(saveRun('build'),'checkpoint failed');
    check(JSON.stringify(loadSave().run.benefits)===captured,'missing saved snapshot');
    // Simulate an office changed on another tab, then load the old checkpoint.
    p.halls=p.halls.filter(id=>!ydSocialRooms.includes(id));
    p.workshop.forge=0;p.workshop.polish=0;p.workshop.albums=ydAlbumLevels(0);p.workshop.frames.length=0;save(p);
    verify();
    check(!ydBuyWorkshop('forge',0).ok&&!ydBuyWorkshop('polish',0).ok,'active workshop');
    check(resumeRun(),'resume failed');verify();
    // A real numeric 1.34.0 checkpoint must remain independent of today's profile.
    run.benefits.albums=2;
    for(const f of Object.keys(FAMILIES))run.benefits.runes[f]=f==='fire'?.03:.01;
    check(saveRun('build')&&resumeRun(),'resume legacy checkpoint');
    near(ydBindingBonus('spikes'),.03,'legacy bound card');
    near(ydBindingBonus('rune:fire'),.03,'legacy bound rune');
    near(ydBindingBonus('heartcry'),.01,'legacy gift');
    near(ydBindingEssence('gift'),.4,'legacy instant');
    run.famLv.fire=1;near(ydRunePower('fire'),1.03,'legacy rune effect');
    ydPlay(false);
    near(ydBindingBonus('spikes'),0,'fresh bindings');
    near(famK('spikes'),1,'fresh forge');near(famK('loot'),1,'fresh polish');near(famK('goblin'),1,'fresh staff');
  }
  // Independent positive targets. All sibling effects must match the ordinary
  // or fused card exactly, including penalties, switches, counts and extra slots.
  const boosts={
    spikes:'spikeDmg',cooldown:'cooldown',walls:'wallCd',gate:'gateCrush',web:'webDur',fire:'fireDmg',
    mimic:'mimicDmg',trapdoor:'fallDmg',cage:'cageFear',portrait:'portraitFear',ghost:'ghostAura',
    monster:'monster',loottrap:'lootTrap',disarm:'disarm',suicide:'suicideMech',essence:'regen',income:'income',
    usurer:'usurer',harvest:'fearHarvest',soul:'soulMult',greed:'greedMult',fever:'greedStart',depth:'depthBonus',
    infamous:'crystalPts',collector:'collector',miser:'miser',lonely:'loneMult',maze:'lostMult',haunt:'fearMult',
    echo:'scareMult',panic:'panic',curse:'carrierSlow',deaf:'rumorKeep',cursed:'itemPower',
    nopick:'pickGreed',gambler:'critPw',bloodpact:'pactPower',overload:'cooldown',
    cageghost:'cageHaunt',monsterroar:'monsterFear',sharp:'pierce',heavy:'blunt',oil:'fire',venom:'poison',
    weakspot:'weakK',arsenal:'arsenal',nightmares:'phobiaK',scars:'traumaK',memories:'badMemories',
    survivors:'returnGreed',dread:'calmK',screams:'fleeShock',heavyair:'heavyAir',lastgasp:'lastGasp',
    hoard:'stashGreed',wager:'greedFlat',gluttony:'storeK',fasting:'hungerK',heartbeat:'heartbeat',
    gilded:'gilded',golddust:'goldDust',pack:'pack',heartcry:'heartCry',heavycrystal:'heavyCrystal',
    warden:'warden',tithe:'titheAdd',glutton:'satietyK',bloodflow:'bloodflow',kingsfeast:'feastK',
    lastbreath:'lastBreath',fearcrown:'fearCrown',lonewolf:'lonewolf',palette:'palette',
    minimalist:'minimalist',cursedcrown:'cursedCrown',doubleedge:'doubleEdge',tarsulfur:'tarSulfur',
    toxicfume:'toxicDet',heartguide:'pactPower',heartdread:'fearMult',heartgreed:'greedStart',
    heartpatience:'patience',heartcore:'heartCore',heartpulse:'heartPulse'
  };
  const lower=new Set(['cooldown','walls','curse','deaf','cursed','overload','dread','fasting']);
  function matrix(){
    const totals={scaled:0,fallback:0,fused:0,copied:0,checks:0,runes:0};
    const errors=[];
    function compare(actual,expected,path){
      if(typeof expected==='number')return near(actual,expected,path);
      if(expected&&typeof expected==='object'){
        check(actual&&typeof actual==='object',path+' type');
        check(Object.keys(actual).length===Object.keys(expected).length,path+' fields');
        for(const [k,v] of Object.entries(expected))compare(actual[k],v,path+'.'+k);
      }else check(actual===expected,path+' changed');
    }
    const fixed=new Set(['dcRelay','dcDirge','dcAwl','dcBargain','dcDiscount','dcSpare','dcEtchedGate']);
    const extra=UPGRADES.filter(u=>u.addon&&u.kind==='card'&&!fixed.has(u.id));
    check(extra.length===289,'expansion scaling count');
    for(const u of extra)boosts[u.id]=u.id;
    const ids=Object.keys(boosts);
    check(Object.keys(ydScales).length===ids.length,'review new or removed scaling rules');
    for(const id of ids){
      const u=UPG[id],key=boosts[id];
      check(u?.kind==='card'&&u.apply&&ydScales[id]===key,'wrong target '+id);
      check(!FUSE_INT.includes(key),'integer slot '+id);
      const target=m=>['sharp','heavy','oil','venom'].includes(id)?m.dmgType:m;
      const copy=!u.unique&&u.group!=='heart';
      totals.scaled++;
      if(!u.unique)totals.fused++;
      if(copy)totals.copied++;
      for(const fused of u.unique?[false]:[false,true]){
        for(const [albums,frame,rate] of [[0,false,0],[0,true,.02],[3,false,.015],[3,true,.035]]){
          const w=run.benefits;
          w.albums=ydAlbumLevels({[ydBindingCategory(id)]:albums});w.frames=frame?[id]:[];
          check(ydBindingEssence(id)===0,'extra payout '+id);
          const expected=freshMods();
          // Campaign hunger applies once after the card and any copies.
          const checkMods=label=>compare(buildMods(),{...expected,hungerK:expected.hungerK*YD_CAMPAIGN.hunger},label);
          function step(isFused){
            const obj=target(expected),prior=obj[key];
            if(isFused)fuseApply(u,expected);else u.apply(expected);
            const delta=obj[key]-prior;
            check(typeof obj[key]==='number'&&Number.isFinite(prior)&&Number.isFinite(delta),'non-numeric '+id);
            check(lower.has(id)?delta<0:delta>0,'wrong sign or inert '+id+' / '+key);
            obj[key]=prior+delta*(1+rate);
          }
          try{
            step(fused);
            run.deck=[id];run.fused=fused?[id]:[];
            const label=id+' / '+(fused?'fused':'plain')+' / '+rate;
            checkMods(label);
            totals.checks++;
            if(copy){
              // A copy always applies the ordinary effect, even when its target is fused.
              step(false);
              for(const deck of [['copyist',id],[id,'soulmirror']]){
                run.deck=deck;checkMods(label+' / '+deck);
                totals.checks++;
              }
            }else{
              run.deck=['copyist',id];checkMods(label+' / no copy');
            }
          }catch(e){errors.push(e.message)}
        }
      }
    }
    for(const id of YD_COLLECTIBLE){
      if(boosts[id])continue;
      totals.fallback++;
      run.benefits.albums=ydAlbumLevels({[ydBindingCategory(id)]:3});run.benefits.frames=[id];
      near(ydBindingEssence(id),1.4,id+' fallback');
      if(UPG[id].kind==='card'&&UPG[id].apply){
        run.deck=[id];run.fused=[];
        const bound=buildMods();run.benefits.frames=[];run.benefits.albums=ydAlbumLevels(0);
        compare(bound,buildMods(),'fixed '+id);
      }
    }
    check(!errors.length,errors.slice(0,12).join('; '));
    run.deck=[];run.fused=[];run.famLv={};recomputeMods();fl.essence=500;
    const families=Object.keys(FAMILIES);
    run.benefits=ydStartBenefits({halls:[],collection:{cards:['gift'],runes:Object.fromEntries(families.map(f=>[f,5]))},
      workshop:{albums:{runes:3,instant:3},frames:['gift',...families.map(f=>'rune:'+f)]}});
    for(const f of families){
      for(let i=1;i<=5;i++){
        run.shop.rune=f;
        const before=fl.essence;
        check(runeBuy()==='ok','rune purchase '+f);
        near(before-fl.essence,i+4,'rune charge '+f);
        for(const type of FAMILIES[f].items){
          near(famK(type),1+i*.0828,'rune power '+type);
          if(ITEMS[type]?.cd>0)near(cdOf(type)/ITEMS[type].cd,1-i*.0414,'rune cooldown '+type);
        }
        totals.runes++;
      }
    }
    run.shop.ids=['gift'];run.freePicks=0;
    const price=priceOf(UPG.gift),before=fl.essence;
    check(shopBuy(0)==='ok','gift');
    near(fl.essence-before+price,1.4,'instant payout');
    return totals;
  }
  return {cash,wallet,migration,rejectWrites,duplicate,staff,snapshot,matrix};
})();
"""
GEOMETRY="""()=>{
  const bad=[];
  const pane=document.querySelector('.of-sites');
  const controls=document.querySelector('#of-directory').querySelectorAll('.of-ledger,.of-groups button,.of-craft-review,.of-craft,.of-orders button,#of-close-sites');
  for(const el of controls){
    const b=el.getBoundingClientRect();
    if(b.right>innerWidth+1||b.left<0||b.top<0||b.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
      bad.push([el.id||el.className,b.x,b.y,b.width,b.height,el.scrollWidth,el.scrollHeight]);
    if(el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
      bad.push([el.id,'unreachable']);
  }
  if(pane.scrollWidth>pane.clientWidth+1||pane.scrollHeight>pane.clientHeight+1)bad.push(['list overflow']);
  return bad;
}"""

def test():
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    shots=os.environ.get('YATD_SCREENSHOTS')
    if shots:Path(shots).mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'benefits.html'
        file.write_text(game.replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang in ('pl','en'):
            p=b.new_page(locale=lang,viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.set_default_timeout(6500)
            p.goto(file.as_uri())
            p.evaluate('craftQA.cash(2000);craftQA.migration();craftQA.rejectWrites()')
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            if p.locator('#yd-skip-intro').count():p.tap('#yd-skip-intro')
            p.evaluate("document.querySelector('#of-club').click()");p.wait_for_timeout(480)
            p.locator('#of-sites-list,#of-all-club').first.tap()
            def inspect(name):
                issues=p.evaluate(GEOMETRY)
                if shots:p.screenshot(path=str(Path(shots)/f'{name}-{lang}-{w}.png'))
                assert not issues,(lang,w,name,issues)
            for w,h in [(320,568),(568,320),(360,640),(844,390),(390,844)]:
                p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(90)
                for wing,key in [('gallery','forge'),('vault','polish')]:
                    p.tap('#of-group-'+wing)
                    inspect(key)
                    ledger=p.locator('.of-ledger')
                    rect=ledger.bounding_box()
                    p.tap('#of-'+key)
                    inspect(key+'-confirm')
                    assert ledger.bounding_box()==rect
                    p.tap('#of-craft-cancel')
                    assert ledger.bounding_box()==rect
            assert p.evaluate('craftQA.wallet().coins')==2000
            for wing,key,prices in [('gallery','forge',[50,95,150]),('vault','polish',[40,80,130])]:
                p.tap('#of-group-'+wing)
                for level,cost in enumerate(prices):
                    state=p.evaluate('craftQA.wallet()')
                    p.tap('#of-'+key)
                    assert str(cost) in p.locator('#of-craft-buy').inner_text()
                    p.tap('#of-craft-buy')
                    p.evaluate('([k,l])=>craftQA.duplicate(k,l)',[key,level])
                    current=p.evaluate('craftQA.wallet()')
                    assert current['coins']==state['coins']-cost and current[key]==level+1
                assert p.locator('#of-'+key).is_disabled()
                inspect(key+'-max')
            p.tap('#of-close-sites')
            p.evaluate('craftQA.staff();craftQA.snapshot()')
            totals=p.evaluate("craftQA.matrix()")
            print(lang,totals,flush=True)
            assert not errors,errors
            print(lang,'workshop, layout, duplicate payment, staff, checkpoint and rollback OK',flush=True)
            p.close()
        b.close()

if __name__=='__main__':test()
