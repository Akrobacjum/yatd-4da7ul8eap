"""Check the Heart's name in both languages in the full game and optional demo."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.checkHeartTerms=()=>{
  const texts=[];
  function collect(v){
    if(typeof v==='string')texts.push(v);
    else if(v && typeof v==='object')Object.values(v).forEach(collect);
  }
  function inspect(node){
    collect(node.textContent);
    for(const n of node.querySelectorAll('[title],[aria-label],[alt]'))
      collect([n.title,n.getAttribute('aria-label'),n.getAttribute('alt')]);
  }
  const check=(v,msg)=>{if(!v)throw Error(msg)};
  const card=el('div');
  ydSetup(card);inspect(card);
  ydBook(card);inspect(card);
  check(card.textContent.includes(L('Gloomheart umrze z głodu','Gloomheart will starve to death')),'missing hunger rule');
  check(card.textContent.includes(L('Gloomheart wróci do komnaty','return the Gloomheart to its chamber')),'missing recovery rule');
  for(const tab of card.querySelectorAll('.yd-booktabs button')){tab.click();inspect(card)}
  collect([SAY,SOLO,CONVO,LINE_NEEDS,Object.keys(CHAT_REPLY),CHAT_REPLY,TUT_POP,FEAR_SRC,STATE_TEXT]);
  collect(Object.keys(DLG_EN));collect(DLG_EN);
  for(const u of UPGRADES)collect([u.name,u.tag,u.text]);
  for(const item of Object.values(ITEMS))collect([item.name,item.tag,item.desc,item.more]);
  const question=L('Ile płacą za taki Gloomheart? Tak tylko pytam.', 'How much is a Gloomheart like that worth? Just asking.');
  check(SAY.rookie.includes(question)&&CHAT_REPLY[question]?.length,'broken dialogue and reply lookup');
  check(SAY.steal.some(v=>v.includes(L('Mam Gloomheart','the Gloomheart'))),'missing carrier dialogue');
  check(UPG.well.text.includes(L('do swojej komnaty','to its chamber')),'trapdoor return');
  check(UPG.crystal.text.includes('8%')&&!/PŻ|\bHP\b/.test(UPG.crystal.text),'legacy effect on new card');
  for (const [title,female] of [['the Crystal Thief',false],['Złodziejka Kryształu',true]]) {
    const h={nm:['Test'],female,nemesis:{title}};
    check(heroName(h)==='Test '+NEM_TITLE.thief[female?1:0]&&nemName(h)===heroName(h),'outdated saved title');
    collect(heroName(h));
  }
  const stale=texts.filter(v=>v!==ITEMS.g_seer.name&&/kryszta|\bcrystals?\b/i.test(v));
  check(!stale.length,'stale copy '+JSON.stringify(stale.slice(0,5)));
  return texts.length;
};
"""

def run():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for filename in ['index.html','demo.html']:
            if filename=='demo.html' and not (ROOT/filename).is_file():
                continue
            html=(ROOT/filename).read_text(encoding='utf-8')
            assert html.count(HOOK)==1
            path=Path(work)/filename
            path.write_text(html.replace(HOOK,INSPECT+HOOK),encoding='utf-8')
            for lang in ['pl','en']:
                p=browser.new_page(locale=lang,viewport=dict(width=390,height=844))
                p.route('https://**',lambda route:route.abort())
                p.goto(path.as_uri())
                count=p.evaluate('checkHeartTerms()')
                print(filename,lang,count,'Heart texts verified',flush=True)
                p.close()
        browser.close()

if __name__=='__main__':
    run()
