"""The guild branch (0.37.0): nine entries of knowledge, the chronicle hall, pictures, scouting notes, the ledger and its contracts.
After build.py run CHROMIUM=/path/to/chromium python qa/guild.py. YATD_SHOTS=folder saves screenshots."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.guildQA=(()=>{
  let n=0; const check=(v,k)=>{if(!v)throw Error(k);n++}, ids=Object.keys(YD_GUILD);
  const shut=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()};
  const profile=f=>{const p=ydReadProfile();f(p);ydSaveProfile(p,false)};
  function at(wave,won=false){shut();clearSave();userStarted=true;Object.assign(window.YD,{demo:false,mode:'auto'});newRun(false,4);shut();run.won=won;run.wave=wave;run.omens={};run.laws=[];run.lawTaken={};run.lawOffers={};startBuild(true);shut()}
  const filled=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let k=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)k++;return k/(c.width*c.height)};
  function shop(){
    n=0;const group=YD_RESEARCH.find(g=>g.knowledge);
    check(YD_RESEARCH.length===6&&group.nodes.length===9&&group.nodes.every(x=>YD_GUILD[x.id]),'tree group');
    const sum=ids.reduce((s,id)=>s+YD_STOCK.find(o=>o.id===id).price,0);check(sum>=180&&sum<=300,'prices '+sum);
    for(const id of ids){check(filled(ydProjectIcon(id))>.12,'picture '+id);check(ydProjectHall(id)?.theme==='chronicle','hall '+id);check(ITEMS[id].desc.length>30,'text '+id)}
    const pics=Object.keys(YD_LAWS).map(id=>{const c=ydProjectIcon('law_'+id);check(filled(c)>.12,'law picture '+id+' '+filled(c));return c.toDataURL()});check(new Set(pics).size===10,'ten different pictures');
    userStarted=false;profile(p=>{p.coins=900});
    check(!ydBuy('g_calendar').ok,'hall first');const hall=ydBuyHall('chronicle');check(hall.ok,'hall '+JSON.stringify(hall));
    check(!ydBuy('g_dossier').ok,'order');check(!ydBuyRoom('chronicle',0).ok,'no power from the room');
    for(const x of group.nodes){const r=ydBuy(x.id);check(r.ok,'buy '+x.id+' '+JSON.stringify(r))}
    check(ids.every(id=>ydStore().owned.includes(id)),'owned');
    at(3);check(ids.every(ydKnows),'known in a run');
    return [n,sum];
  }
  function notes(){
    n=0;at(3);const heads=w=>ydGuildNotes(w).map(x=>x.querySelector('h3').textContent),text=w=>ydGuildNotes(w).map(x=>x.textContent).join('|');
    check(heads(3)[0]===ITEMS.g_calendar.name&&heads(3).includes(ITEMS.g_bounty.name),'notes '+heads(3));
    const b=ydBossKind(5);check(text(3).includes(YD_BOSSES[b].name[0])&&text(3).includes(YD_BOSSES[b].weak),'boss of wave 5');
    check(!!omenOf(6)||!!omenOf(3),'omens');at(4);const o=run.omens[6]||(omenOf(6),run.omens[6]);check(text(4).includes(OMENS[o].name),'omen of wave 6');
    check(!heads(4).includes(ITEMS.g_debts.name),'no debts');run.returners=[{type:'warrior',lvl:3,back:6}];check(text(4).includes(ITEMS.g_debts.name),'debts');
    at(7);check(!text(7).includes(ITEMS.g_depths.name),'laws from wave 8');at(9);const law=ydLawOffer(11);check(law.every(id=>text(9).includes(YD_LAWS[id].name)),'laws at 9');
    at(10);check(!heads(10).includes(ITEMS.g_calendar.name)||run.won,'nothing after the last wave');
    at(12,true);const t=text(12);check(t.includes(ITEMS.g_bounty.name)&&t.includes('15')&&t.includes('16'),'endless '+t);
    check(!/undefined|NaN|null/.test([3,4,7,9,10,12].map(w=>{at(w,w>10);return text(w)}).join()),'clean text');
    return n;
  }
  function ledger(){
    n=0;at(5);run.omens={5:'x',6:Object.keys(OMENS)[1]};startWave();shut();
    const p=ydReadProfile(),boss={boss:'champion',bossKind:'tamer',dead:true};
    fl.heroes=[boss];fl.careerScene={boss:1,boss_tamer:1};run.lawTaken={5:'gears'};run.total=13000;ydCreditLedger(p);
    check(p.career.m_boss_tamer===1&&p.career.m_law_gears===1&&p.career.m_rank>=13000,'ledger '+JSON.stringify(p.career).slice(0,300));
    run.wave=6;ydCreditLedger(p);check(p.career['m_omen_'+Object.keys(OMENS)[1]]===1,'omen');
    const kept=ydReadCareer({...p.career,m_boss_bad:3,m_omen_zzz:1,m_rank:13000},false,1);
    check(kept.m_boss_tamer>=1&&kept.m_rank===13000&&!('m_boss_bad' in kept)&&!('m_omen_zzz' in kept),'only known keys');
    run.testGrant=true;const was=JSON.stringify(p.career);ydCreditLedger(p);check(was===JSON.stringify(p.career),'no credit in a test run');run.testGrant=false;
    for(const [id,goal] of [['b_all',6],['o_ten',10],['o_all',20],['l_five',5],['l_all',10]]){const q=YD_CAREER.find(q=>q.id==='c_'+id);check(q?.goal===goal&&typeof q.ledger==='function','job '+id)}
    const all={};for(const k of Object.keys(YD_BOSSES))all['m_boss_'+k]=2;check(YD_CAREER.find(q=>q.id==='c_b_all').ledger(all)===6&&Object.keys(YD_BOSSES).length===6,'six bosses');
    shut();fl.phase='build';
    userStarted=false;profile(p=>{Object.assign(p.career,{m_boss_tamer:2,m_boss_champion:5,m_boss_exlord:1,m_rank:13400,m_law_gears:2,m_law_deck:1});Object.keys(OMENS).slice(0,12).forEach((id,i)=>{p.career['m_omen_'+id]=i+1})});
    check(ydReadProfile().career.m_boss_champion===5&&ydReadProfile().career.m_rank===13400,'saved');
    return n;
  }
  const office=id=>{userStarted=false;document.querySelector('#overlay').classList.add('home');document.querySelector('#overlay').hidden=false;ydOffice(document.querySelector('#card'),{room:ydProjectHall(id).room,page:ydProjectHall(id).page,id})};
  const book=id=>{office(id);ydChronicle(document.querySelector('#card'),id,()=>{window.backed=(window.backed||0)+1})};
  const tree=id=>{userStarted=false;document.querySelector('#overlay').classList.add('home');document.querySelector('#overlay').hidden=false;ydTech(document.querySelector('#card'),id,()=>{})};
  const scout=()=>{at(9);document.querySelector('#overlay').classList.remove('home');run.returners=[{type:'warrior',lvl:3,back:10}];queueModal({type:'news'});return modalKind};
  const sheet=()=>{const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#1b1922;display:grid;grid-template-columns:repeat(5,1fr);gap:12px;padding:16px;color:#eee;font:16px sans-serif;text-align:center';for(const id of [...ids,...Object.keys(YD_LAWS).map(k=>'law_'+k)]){const b=document.createElement('div'),c=ydProjectIcon(id);c.style.cssText='width:96px;height:96px;image-rendering:pixelated;display:block;margin:auto';b.append(c,ITEMS[id]?.name||YD_LAWS[id.slice(4)].name);d.append(b)}document.body.append(d)};
  return {shop,notes,ledger,office,book,tree,scout,sheet,ids,unsheet:()=>document.querySelector('#sheet').remove()};
})();
"""
html=(ROOT/'index.html').read_text(); assert html.count(MARKER)==1
shots=os.environ.get('YATD_SHOTS')
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as play:
    page=Path(tmp)/'index.html'; page.write_text(html.replace(MARKER,FIXTURE+MARKER))
    b=play.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for lang in ('pl','en'):
        ctx=b.new_context(locale=lang,viewport={'width':390,'height':844},device_scale_factor=2)
        p=ctx.new_page(); errors=[]
        p.on('pageerror',lambda e:errors.append(e.message+str(e.stack)))
        p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
        p.goto(page.as_uri()); p.wait_for_timeout(1200)
        shot=lambda name:shots and p.screenshot(path=f'{shots}/{name}-{lang}-{w}.png')
        w=390
        print(lang,'shop',p.evaluate('guildQA.shop()'),'notes',p.evaluate('guildQA.notes()'),'ledger',p.evaluate('guildQA.ledger()'))
        assert not errors,errors
        if shots and lang=='pl': p.set_viewport_size({'width':900,'height':700}); p.evaluate('guildQA.sheet()'); p.screenshot(path=f'{shots}/pictures.png'); p.evaluate('guildQA.unsheet()')
        for w,h in ((390,844),(844,390),(1440,900)):
            p.set_viewport_size({'width':w,'height':h})
            for id in ('g_dossier','g_trophies','g_signs','g_depths','g_ranks'):
                p.evaluate(f"guildQA.book('{id}')"); p.wait_for_timeout(350); shot(id)
                bad=p.evaluate("""()=>{const box=document.querySelector('.ch-body'),r=box.getBoundingClientRect(),out=[];
                  if(r.height<120||r.right>innerWidth+1||box.scrollWidth>box.clientWidth+1)out.push(['box',r.width,r.height,box.scrollWidth,box.clientWidth]);
                  for(const e of box.children){const q=e.getBoundingClientRect();if(q.right>r.right+1||e.scrollWidth>e.clientWidth+1)out.push([e.className,e.textContent.slice(0,40)])}
                  const back=document.querySelector('.yd-pane #yd-back').getBoundingClientRect();if(back.bottom>innerHeight+1||back.height<30)out.push(['back',back.bottom]);return out}""")
                assert not bad,(id,lang,w,bad)
            n=p.evaluate("window.backed||0"); p.click('.yd-pane #yd-back'); assert p.evaluate("window.backed")==n+1,'back'
            p.evaluate("guildQA.tree('g_calendar')"); p.wait_for_timeout(500); shot('tree')
            assert p.evaluate("document.querySelectorAll('[id^=tech-tab-]').length")==6
            assert p.evaluate("[...document.querySelectorAll('[id^=tech-tab-]')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.height>=28&&e.scrollWidth<=e.clientWidth+1})"),('tabs',lang,w)
            p.evaluate("guildQA.office('g_trophies')"); p.wait_for_timeout(900); shot('office')
            assert p.evaluate("!!document.querySelector('.of-buy')"),'open button'
            assert p.evaluate('guildQA.scout()')=='news'; p.wait_for_timeout(500); shot('scout')
            assert p.evaluate("(e=>e.scrollWidth<=e.clientWidth+1)(document.querySelector('.scout-notes'))"),('scout',lang,w)
        assert not errors,errors; ctx.close()
    b.close()
print('PASS guild')
