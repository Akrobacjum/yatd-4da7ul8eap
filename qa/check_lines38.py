"""Audit a compiled, unmodified game. CHROMIUM=/path/to/chromium python qa/check_lines38.py [index.html] [--json report.json] [--pairs pairs.tsv].

A slot is an authored utterance. Exact strings, collisions with 0.37, duplicate
locations and possible prompt/reply pairs are separate metrics. Name, gender
and actor substitutions never increase the count. Pairs are possible in the
catalogue, not a claim that every scene was observed in a raid. Linguistic
warnings are suggestions for a human reviewer. Malformed data fail the run.
"""
import argparse, csv, json, os, re, tempfile
from pathlib import Path
from collections import Counter, defaultdict
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
PROBE=r"""
window.lineAudit38=()=>{
 const groups=[],fail=[],untranslated=[];
 const add=(part,key,row,shape,indices=[])=>{
   const cells=typeof row==='string'?[row]:row;
   if(!Array.isArray(cells)||shape&&cells.length!==shape||cells.some(t=>typeof t!=='string'||!t.trim())){
     fail.push([part,key,'length or empty',cells?.length]);return;
   }
   groups.push([part,String(key),cells,indices]);
 };
 const grid=(from,to,start,end)=>Array.from({length:to-from},(_,i)=>
     Array.from({length:end-start},(_,j)=>[i+from,j+start])).flat();
 const book=(part,key,row,n,starts)=>add(part,key,row,n,grid(0,starts,starts,n));
 function base(part,key,v){
   if(typeof v==='string'){
     if(!Object.hasOwn(DLG_EN,v))untranslated.push([part,key,v]);
     add(part,key,v,1);
   }else if(v!=null)for(const [k,val] of Object.entries(v))base(part,key+'.'+k,val);
 }
 // The English catalogue rewrites in place. Use the Polish keys paired
 // with DLG_EN, since CHAT_REPLY can merge two translated dictionary keys.
 for(const [key,row] of Object.entries(SAY))base('base.say',key,row);
 for(const [key,row] of Object.entries(SOLO))base('base.solo',key,row);
 for(const [i,[trigger,row]] of Object.entries(Object.entries(CHAT_REPLY))){
    // The trigger is already in SAY. Only the replies are extra slots.
    base('base.chat',i,row);
 }
 for(const [key,scenes] of Object.entries(CONVO))for(const [i,scene] of scenes.entries()){
   const row=scene.l.map(([actor,line])=>line);
   add('base.convo',key+'.'+i,row,0,row.slice(1).map((_,j)=>[j,j+1]));
 }
 const keys=new Set();
 for(const [group,types,min] of [['mob',MONSTERS,6],['class',HEROES,3]])
   for(const id of Object.keys(types))if(!(ydCombatLines38[group+'.'+id]?.length>=min))fail.push(['combat coverage',group,id]);
 for(const rows of Object.values(ydCombatLines38))for(const {key,lines} of rows){
   if(keys.has(key))fail.push(['duplicate combat key',key]);
   keys.add(key);book('combat',key,lines,2,1);
 }
 for(const id of Object.keys(ydWishes38))book('desires',id,ydWishTalk38[id],6,2);
 for(const id of Object.keys(HERO_TRAITS))book('den.temperament',id,ydTraitTalk38[id],6,2);
 for(const [id,row] of ydHabitTalk38.entries())book('habits',id,row,6,2);
 for(const [id,row] of Object.entries(ydPayoffs38))book('payoffs',id,row,6,2);
 for(const [id,takes] of Object.entries(ydMorePayoffs38))takes.forEach((take,i)=>book('payoffs',id+'.'+(i+1),take.split('|'),6,2));
 add('world.vigil','vigil',ydVigilLines38,9);
 for(const [id,s] of Object.entries(ydCompanyText))book('company',id,L(s.pl,s.en),12,3);
 for(const [id,s] of Object.entries(ydThreadBook38))book('company.threads',id,L(...s).split('|'),9,3);
 for(const [id,s] of Object.entries(ydEchoBook38))book('company.echoes',id,L(...s).split('|'),6,2);
 for(const [id,s] of Object.entries(ydCoTerms38))book('company.terms',id,L(s[2],s[3]).split('|'),4,2);
 for(const [id,s] of Object.entries(ydTasks38))book('world.tasks',id,s.lines,4,1);
 ydExtraSites38.forEach((s,i)=>{
   if(s.lines.length!==3)fail.push(['world.sites',i+8,'wrong ending count']);
   s.lines.forEach((v,j)=>book('world.sites',(i+8)+'.'+j,v.split('|'),2,1));
 });
 // The speakers select their voices independently across both books.
 // Include every cross-book pair while counting each utterance once.
 for(const [part,source,variants,n,starts] of [
   ['world',ydWorldBook38,ydWorldVoices38,5,2],['classes',ydTradeTalk38,ydTradeVariants38,9,3]]){
    for(const [kind,rows] of Object.entries(source)){
      const extras=variants[kind];
      if(extras?.length!==rows.length){fail.push([part,kind,'missing voice rows']);continue}
      rows.forEach((s,i)=>{
        const lines=L(...s).split('|'),more=L(...extras[i]).split('|');
        if(lines.length!==n||more.length!==8)fail.push([part,kind,i,'malformed voices']);
        book(part,kind+'.'+(i+1),[...lines.slice(0,starts),...more.slice(0,2),
             ...lines.slice(starts),...more.slice(2)],n+8,starts+2);
      });
    }
 }
 for(const [i,takes] of ydOfficeLines.entries())for(const [j,take] of takes.entries())
   add('office',(i+1)+'.'+j,L(...take).split('|'),4,[[0,1],[2,3]]);
 for(const [area,series] of Object.entries(ydOfficeTales38))series.forEach((s,i)=>s.script.forEach((pair,j)=>add('office.serial',area+'.'+i+'.'+j,L(...pair).split('|'),4,[[0,1],[2,3]])));
 for(const [id,row] of Object.entries(ydErrands38)){
   if(row.length%4)fail.push(['office.walk',id,'misaligned']);
   for(let j=0;j<row.length;j+=4)add('office.walk',id+'.'+j/4,L(row.slice(j,j+2),row.slice(j+2,j+4)),2,[[0,1]]);
 }
 for(const [key,row] of Object.entries(DEN_SCRIPT)){
   book('den',key,row,6,2);
   add('den.alt',key,DEN_ALT[key],12,[...grid(0,1,1,5),...grid(5,6,6,10)]);
 }
 DEN_HABITS.forEach((s,i)=>book('den.habits',i,s,5,1));
 for(const [key,row] of Object.entries(DEN_VOICE))add('den.voice',key,row,4);
 for(const [key,row] of Object.entries(DEN_BOSS))add('den.reports',key,row.split('|'),6);
 for(const [key,row] of Object.entries(DEN_PERSONAL))add('den.personal',key,row,4);
 if(typeof DEN_STORIES!=='undefined')for(const [id,s] of Object.entries(DEN_STORIES)){
   s.lines.forEach((row,i)=>book('den.stories',id+'.'+i,row,5+i,1+i));
 }
 return {groups,fail,untranslated,translations:DLG_EN};
};
"""
PAIR_BLOCKS=[
 ('Obstawiam twoje nogi.', 'Lustro by ci się zdało.'), ('My money’s on your feet.', 'Find a mirror.'),
 ('Podaj dalej. Most!', 'Z masłem czy bez?'), ('Niech ci się wiedzie.', 'Wybierz stronę!'),
 ('Best of luck.', 'Pick a side!'), ('Mam ci coś do oddania.', 'Dwa razy odbiję.'),
 ('Something to return.', 'I’ll hit back twice.')]
def extract(html):
 assert html.count(HOOK)==1,'Compile the current game using build.py'
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
  results=[]
  for lang,probe in [('pl',PROBE),('en',PROBE)]:
   f=Path(work)/f'{lang}.html';f.write_text(html.replace(HOOK,probe+HOOK),encoding='utf8')
   p=b.new_page(locale=lang); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
   results.append(p.evaluate('lineAudit38()'))
   assert not errors,errors
   p.close()
  b.close()
 # Additional authored utterances stored directly in executable scene logic.
 # No UI labels, chronicle summaries, temporary names or gender forks.
 for i,d in enumerate(results):
  for j,duo in enumerate(re.findall(r"lines\.push\(L\('([^']+)','([^']+)'\)\)",html)):
   d['groups'].append(['den.special',str(j),[duo[i]],[]])
  pyre=re.search(r'function ydPyre38\(.*?const lines=L\((\[.*?\]),(\[.*?\])\);',html,re.S)
  if pyre:
   for j,duo in enumerate(re.findall(r"\['([^']+)','([^']+)'\]",pyre[i+1])):
    d['groups'].append(['world.pyre',str(j),list(duo),[[0,1]]])
 return results

def render(text,part,female):
 # Fold brace syntax without expanding the authored dialogue inventory.
 if part=='base.say':text=text.replace('{k}','12')
 text=re.sub(r'\{(?:[ABC]:)?([^|{}]*)\|([^{}]*)\}',lambda m:m[1+female],text)
 allowed=('w','f','a','old') if part=='office' else ('m',) if part=='company.threads' else ()
 def name(m):
  token=m[1]
  if token in allowed or (part.startswith('base.') and re.fullmatch(r'[ABC]?[navg]',token)):
   return 'Aleksandra' if female else 'Aleksander'
  return m[0]
 return re.sub(r'\{([^{}]+)\}',name,text)

def audit(pl,en):
 errors=pl['fail']+en['fail']; warnings=defaultdict(list)
 sources=defaultdict(lambda:{'slots':0,'pairs':0,'pl':set(),'en':set()})
 index={l:defaultdict(list) for l in ['pl','en']};pairs=[]
 by_id=lambda data:{(part,key):(cells,edges) for part,key,cells,edges in data['groups']}
 raw=by_id(pl);english=by_id(en)
 for (part,key),(cells,edges) in raw.items():
  base=part.startswith('base.')
  other=english.get((part,key))
  if part=='base.chat':other=([pl['translations'].get(x,x) for x in cells],edges)
  if not other or len(other[0])!=len(cells) or other[1]!=edges:
   errors.append([part,key,'mismatched columns']);continue
  translated=other[0]
  s=sources[part];s['slots']+=len(cells);s['pairs']+=len(edges)
  for lang,row in [('pl',cells),('en',translated)]:
   for n,t in enumerate(row):
    ref=f'{part}/{key}/{n}'
    index[lang][t].append(ref);s[lang].add(t)
    forms=[render(t,part,female) for female in (0,1)]
    if any(re.search(r'[{}|]|\b(?:undefined|null|NaN)\b|\s+,',x) for x in forms):
     errors.append([lang,ref,'unresolved placeholder',t])
    if max(map(len,forms))>55:warnings['long'].append([lang,ref,t])
    if lang=='pl' and forms[0]==forms[1] and re.search(r'\b(?!(?:tyłem|stołem|masłem|sznurowadłem|kołem|czołem|węzłem|dołem|rozłam|[a-ząćęłńóśźż]*wołam|[a-ząćęłńóśźż]*dołam|kłam)\b)[\wąćęłńóśźż]+(?:łem|łam|łeś|łaś)\b',t,re.I):
     warnings['check_gender'].append([ref,t])
    if lang=='en' and re.search(r'[ąćęłńóśźż]',t,re.I):
     warnings['check_translation'].append([ref,t])
   for a,b in edges:
    if a>=len(row) or b>=len(row):
     errors.append([lang,part,key,'pair out of range',a,b]);continue
    pair=(row[a],row[b]);item=[lang,part,key,a,b,*pair]
    if pair in PAIR_BLOCKS:errors.append(['known bad pair',*item])
    if row[a].casefold()==row[b].casefold():warnings['same_reply'].append(item)
    pairs.append(item)
  for n,(x,y) in enumerate(zip(cells,translated)):
   if part in ('office','company.threads') and Counter(re.findall(r'\{\w+\}',x))!=Counter(re.findall(r'\{\w+\}',y)):
    warnings['name_mismatch'].append([part,key,n,x,y])
 warnings['missing_dictionary']=[v for v in pl['untranslated'] if any(c.isalpha() for c in v[2]) and english.get(tuple(v[:2]),([None],))[0][0]==v[2]]
 totals={'slots':sum(v['slots'] for k,v in sources.items() if not k.startswith('base.'))}
 for lang in index:
  old={x for x,v in index[lang].items() if any(k.startswith('base.') for k in v)}
  new={x for x,v in index[lang].items() if any(not k.startswith('base.') for k in v)}
  unique_pairs={(a,b) for l,part,_,_,_,a,b in pairs if l==lang and not part.startswith('base.')}
  totals[lang]=dict(base=len(old),unique=len(new),reused=len(old&new),added=len(new-old),combined=len(new|old),pairs=len(unique_pairs))
  warnings[lang+'_duplicates']={x:v for x,v in index[lang].items() if len(v)>1}
 for counts in sources.values():
  for lang in index:counts[lang]=len(counts[lang])
 return dict(sources=sources,totals=totals,errors=errors,warnings=warnings),pairs

if __name__=='__main__':
 cli=argparse.ArgumentParser(description=__doc__)
 cli.add_argument('html',nargs='?',type=Path,default=ROOT/'index.html')
 cli.add_argument('--json',type=Path);cli.add_argument('--pairs',type=Path)
 args=cli.parse_args()
 result,pairs=audit(*extract(args.html.read_text(encoding='utf8')))
 if args.json:args.json.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
 if args.pairs:
  with args.pairs.open('w',encoding='utf8',newline='') as f:
   writer=csv.writer(f,delimiter='\t');writer.writerow(['lang','catalog','scene','from','to','opening','reply']);writer.writerows(pairs)
 print('catalogue              slots     PL     EN    pairs')
 for k,n in result['sources'].items():print(f"{k:21} {n['slots']:6} {n['pl']:6} {n['en']:6} {n['pairs']:8}")
 print(result['totals']);print('Review', {k:len(v) for k,v in result['warnings'].items()})
 print('Failures',len(result['errors']),result['errors'][:6])
 raise SystemExit(bool(result['errors']))
