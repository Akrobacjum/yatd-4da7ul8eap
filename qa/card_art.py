"""Render both crops, verify all live cards/runes and optionally export print sheets."""
from pathlib import Path
import tempfile, os, base64
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_REVIEW')
hook = '  // An example dungeon sits behind'
install = r"""
window.cabinet=()=>{
  const all=UPGRADES.filter(u=>u.kind!=='unlock').map(u=>({id:u.id,label:u.name,rar:u.rar,kind:'card'}));
  for (const [id,f] of Object.entries(FAMILIES))all.push({id,label:'Runa • '+f.name,rar:'f',kind:'rune'});
  const srcs=new Set(),briefs=new Map(),errors=[];
  for(const {id,kind} of all){
    if(kind==='card'){
      // The id changes the specks of dust. Different PNGs alone do not rule
      // out reusing the same subject, foreground prop, scenery and palette.
      const plate=UPG[id].plate||window.cabinetLegacy[id];
      if(!plate||!/^[a-z]+ [a-z]+(?:\+[a-z]+)* [a-z]+(?: [a-z]+)?$/.test(plate))errors.push([id,'bad plate',plate]);
      if(briefs.has(plate))errors.push([id,'duplicate plate',briefs.get(plate),plate]);
      briefs.set(plate,id);
    }
    for(const tall of [true,false]){
      const url=ART[kind+(tall?'Tall':'')](id);
      const c=ART[kind+'Canvas'](id,tall);
      const [w,h]=tall?[112,156]:kind==='card'?[144,96]:[64,64];
      if(!url||url.length<1500||!c||c.width!==w||c.height!==h||srcs.has(url))errors.push([id,tall]);
      if(kind==='card'&&ART.cardImg(id,false,tall)?.src!==url)errors.push(id+' image mismatch');
      srcs.add(url);
    }
  }
  const pages=[];
  for(let i=0;i<all.length;){
    const remaining=all.length-i, count=remaining===49?49:remaining>49&&remaining<96&&remaining%8===1?remaining-49:48;
    pages.push(all.slice(i,i+count));
    i+=count;
  }
  window.sheet=(part)=>{
    const feature=['dhCrucible','dhLull','dhNurse','dhScent','dhFrost',
      'dfBleak','dfOperaGlass','dfInterest','dfWhisper','dfGaoler',
      'dbCoalition','dbTriad','dbBandage','dbDiscord','dbAsh',
      'dcBlackMap','dcCircle','dcTapestry','dcDrum','dcTriptych'];
    const subset=part===0?feature.map(id=>all.find(u=>u.id===id)):pages[part-1];
    const cols=part?(subset.length===49?7:8):5,rows=Math.ceil(subset.length/cols),cw=258,ch=362;
    const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=cw*cols+58;c.height=ch*rows+130;
    g.imageSmoothingEnabled=false;
    const text=(s,x,y,face,col,align='left',max=900)=>{
      g.font=face;g.fillStyle=col;g.textAlign=align;g.fillText(s,x,y,max);
    };
    g.fillStyle='#080911';g.fillRect(0,0,c.width,c.height);
    text(part?'Karty i runy  /  '+part:'Karty z lochu',43,67,'600 53px "Grenze Gotisch"','#fae6ca');
    text('DUNGEON OVERLORD     /     KOLEKCJA',c.width-43,62,'700 21px "Alegreya Sans"','#c79e6c','right');
    for(let i=0;i<subset.length;i++){
      const {id,label,kind,rar}=subset[i],x=29+cw*(i%cols),y=100+ch*Math.floor(i/cols);
      const art=ART[kind+'Canvas'](id,true);if(!art)continue;
      const tint=({c:'#b3c9d9',r:'#bdacf1',l:'#f6c371',f:'#92d9c9'})[rar];
      g.fillStyle='#11131e';g.fillRect(x+10,y-4,cw-20,ch-9);
      g.drawImage(art,x+17,y,224,312);
      text(label,x+cw/2,y+339,'700 23px "Alegreya Sans"',tint,'center',225);
    }
    return c.toDataURL();
  };
  return {cards:all.filter(item=>item.kind==='card').length,briefs:briefs.size,
    gifts:UPGRADES.filter(u=>u.group==='heart').length,runes:Object.keys(FAMILIES).length,
    rendered:srcs.size,pages:pages.length,errors};
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    source = (ROOT / 'index.html').read_text(encoding='utf8')
    assert source.count(hook) == 1
    legacy = '    const plates = {'
    assert source.count(legacy) == 1
    source = source.replace(legacy, '    const plates = window.cabinetLegacy = {')
    path = Path(work) / 'preview.html'
    path.write_text(source.replace(hook, install + hook), encoding='utf8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    p = browser.new_page(locale='pl-PL')
    errors = []
    p.on('pageerror', lambda e: errors.append(e))
    p.goto(path.as_uri())
    p.evaluate('document.fonts.ready')
    results = p.evaluate('cabinet()')
    print(results)
    if OUT:
        Path(OUT).mkdir(exist_ok=True, parents=True)
        for part in range(results['pages']+1):
            data = p.evaluate('n=>sheet(n)', part)
            (Path(OUT)/f'YATD-karty-{part}.png').write_bytes(base64.b64decode(data.split(',')[1]))
    browser.close()
    assert not errors, errors
    assert not results['errors']
