"""Render and compare fusion art. Test cached images, shop, hand and album.
CHROMIUM=/path/to/chromium python qa/fusion_art.py [output directory]
Uses a disposable offline page. The optional sheet is rendered by the game's
own illustration system, with real card names and their fusion properties.
"""
import base64
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.fusionQA = {
  inspect() {
    const assert=(cond,message)=>{if(!cond)throw Error(message)};
    const groups={}, ids=new Set(), unique=new Set();
    for(const u of UPGRADES){
      if(u.kind==='unlock')continue;
      const id=u.id, allowed=u.kind==='card'&&!u.unique;
      if(allowed){
        ids.add(id);
        const f=fuseGroup(u);
        if(u.addon)assert(f===u.fusion,id+' paints a different fusion group from the catalogue');
        groups[f]=(groups[f]||0)+1;
      }
      for(const tall of [true,false]){
        const request=f=>tall?ART.cardTall(id,f):ART.card(id,f);
        // Both lookup orders need to preserve the original.
        const first=ids.size%2===0;
        const a=request(first),b=request(!first);
        const base=first?b:a, variant=first?a:b;
        assert(!!base && !!variant && (base!==variant)===allowed, id+' variant mismatch');
        if(!allowed)continue;
        for(const fused of [false,true]){
          const url=fused?variant:base;
          const c=ART.cardCanvas(id,tall,fused);
          const im=ART.cardImg(id,false,tall,fused);
          assert(c.width===(tall?112:144)&&c.height===(tall?156:96),id+' wrong crop');
          assert(ART.cardCanvas(id,tall,fused)===c&&url===request(fused),id+' cache changed');
          assert(url===c.toDataURL()&&im.src===url&&!!im.dataset.fused===fused,id+' cache mismatch');
          assert(!unique.has(url),id+' reused an illustration');
          unique.add(url);
        }
      }
    }
    for(const k of Object.keys(FAMILIES)){
      assert(ART.runeTall(k)===ART.runeTall(k,1)&&ART.runeTall(k,RUNE_MAX+1)===ART.runeTall(k,RUNE_MAX),'rune level range '+k);
      for(let lv=1;lv<=RUNE_MAX;lv++)for(const url of [ART.runeTall(k,lv),ART.rune(k,lv)]){assert(!!url&&!unique.has(url),'rune '+k+' '+lv);unique.add(url)}
    }
    assert(Object.keys(groups).sort().join()==='ess,fear,greed,hero,named,power,shop','unexpected fusion group');
    return {groups,count:ids.size,renders:unique.size};
  },
  album(){
    const profile=ydReadProfile();
    profile.collection=ydEmptyCollection();profile.collectionImported=true;
    ydMergeCollection(profile.collection,{cards:['cooldown','spikes'],fused:['cooldown'],runes:{}});
    ydSaveProfile(profile,!!window.YD.demo);
    ydAlbum(document.querySelector('#card'),()=>{});
  },
  albumMatch(fused){
    return document.querySelector('.al-frame .al-art').src===ART.cardTall('cooldown',fused)
      &&document.querySelector('.al-compare').getAttribute('aria-pressed')===String(fused)
      &&!!document.querySelector('.al-copy .al-fused').hidden!==fused;
  },
  market(){
    ydPlay(false);
    run.deck=['dcLantern','spikes'];run.fused=['spikes','fire'];run.stash=['fire'];
    run.shop.ids=['dcLantern','web','gift','powder'];run.shop.rune='fire';
    run.freePicks=0;run.heartPicks=[];fl.essence=100;
    recomputeMods();openModal({type:'shop'});
  },
  hand(){closeModal();pickTab('deck');setTrayOpen(true,false)},
  match(selector,id,fused,tall=null){
    const im=document.querySelector(selector);
    if(!im)return false;
    const upright=tall??(im.clientWidth<=im.clientHeight);
    return im.src===(upright?ART.cardTall(id,fused):ART.card(id,fused));
  },
  sheet(){
    const cards=[
      ['spikes','named','#e9b86c'],['heartcry','power','#e38061'],['haunt','fear','#bb9cf5'],
      ['weakspot','hero','#f48f8b'],['harvest','ess','#71cdc3'],['greed','greed','#edc271'],
      ['broker','shop','#7fcdae']
    ];
    const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=1400;c.height=1784;g.imageSmoothingEnabled=false;
    const fill=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)};
    const shape=(x,y,r,t)=>{
      g.fillStyle=t;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.71,y);
      g.lineTo(x,y+r);g.lineTo(x-r*.71,y);g.fill();
    };
    const write=(s,x,y,px,col,face='Alegreya Sans',align='center',limit=614,weight=700)=>{
      g.font=weight+' '+px+'px "'+face+'"';
      g.fillStyle=col;g.textAlign=align;g.fillText(s,x,y,limit);
    };
    const bar=(x,y,len,t)=>{
      fill(x-len,y,len*2,1,t);shape(x,y,9,t);shape(x,y,5,'#12111c');
      shape(x-len,y,4,t);shape(x+len,y,4,t);
    };
    fill(0,0,c.width,c.height,'#080911');
    const ink='#12111d', parchment='#faeacd', gold='#d2a35c';

    for(let i=0;i<8;i++){
      const x=22+686*(i%2),y=20+440*Math.floor(i/2);
      g.save();g.translate(x,y);
      const cx=335;
      const grad=g.createLinearGradient(0,0,0,422);
      grad.addColorStop(0,'#1b1924');grad.addColorStop(1,'#0e101a');
      fill(0,0,670,422,'#433339');fill(1,1,668,420,grad);
      if(!i){
        for(const s of [-1,1])for(const v of [-1,1]){
          g.save();g.translate(s>0?14:656,v>0?14:408);g.scale(s,v);
          fill(0,0,80,2,'#674c37');fill(0,0,2,80,'#674c37');
          shape(10,10,9,gold);shape(24,10,4,gold);shape(10,26,4,gold);g.restore();
        }
        write('DUNGEON OVERLORD',cx,63,23,gold);bar(cx,91,178,'#976b42');
        write('Fuzje kart',cx,181,88,parchment,'Grenze Gotisch');
        const count=UPGRADES.filter(u=>u.kind==='card'&&!u.unique).length;
        write(count+' KART     /     7 TYPÓW PREMII',cx,230,25,gold);
        write('Fuzja daje moc 2,5 kopii i dodatkową premię.',cx,283,29,'#ebdcc9','Alegreya Sans','center',620,400);
        write('Po lewej oryginał, po prawej karta po fuzji.',cx,321,26,'#c8bbc2','Alegreya Sans','center',620,400);
        write('Pod każdą parą znajdziesz opis premii.',cx,353,26,'#c8bbc2','Alegreya Sans','center',620,400);
        bar(cx,383,83,'#976b42');
      }else{
        const [id,kind,tint]=cards[i-1],u=UPG[id];
        if(fuseGroup(u)!==kind)throw Error('Incorrect sheet group for '+id);
        write(u.name,cx,38,33,parchment);
        const yy=54;
        fill(cx-1,yy+22,2,116,'#514044');fill(cx-1,yy+174,2,116,'#514044');
        shape(cx,yy+156,14,tint);shape(cx,yy+156,8,ink);shape(cx,yy+156,4,tint);
        for(const fused of [false,true]){
          const xx=fused?378:68;
          fill(xx-5,yy-5,234,322,'#08070e');
          g.drawImage(ART.cardCanvas(id,true,fused),xx,yy,224,312);
        }
        const effect=FUSE_TEXT[kind](fuseElems(u).map(k=>ITEMS[k].name).join(' i '));
        const full=id==='spikes'?'Kolce zyskują moc kolejnego poziomu':effect.charAt(0).toUpperCase()+effect.slice(1);
        write(full,cx,402,26,tint);
      }
      g.restore();
    }
    return c.toDataURL();
  }
};
"""

def run(out=None):
    if out:
        out=Path(out)
        out.mkdir(exist_ok=True,parents=True)
    source=(ROOT/'index.html').read_text(encoding='utf-8')
    assert source.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page=Path(work)/'fusion.html'
        page.write_text(source.replace(HOOK,CHECK+HOOK),encoding='utf-8')
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        p=browser.new_page(locale='pl-PL',viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
        p.set_default_timeout(6500)
        errors=[]
        p.on('pageerror',lambda e: errors.append(e.stack))
        p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
        p.goto(page.as_uri())
        p.evaluate('document.fonts.ready')
        print(p.evaluate('fusionQA.inspect()'),flush=True)
        if out:
            data=p.evaluate('fusionQA.sheet()')
            (out/'Fuzje-kart-1.35.png').write_bytes(base64.b64decode(data.split(',')[1]))
        p.tap('#yd-start')
        local_welcome(p, tap=True)
        if p.locator('#yd-skip-intro').count():p.tap('#yd-skip-intro')
        p.evaluate('fusionQA.album()')
        p.locator('.al-face:has(.al-badge)').first.tap()
        assert p.evaluate('fusionQA.albumMatch(true)')
        if out:p.screenshot(path=str(out/'Fuzja-album-1.35.png'))
        for state in [False,True]:
            p.tap('.al-compare')
            assert p.evaluate('f=>fusionQA.albumMatch(f)',state)
        p.evaluate('fusionQA.market()')
        def check(sel,card,fused,tall=True):
            result=p.evaluate('args=>fusionQA.match(...args)',[sel,card,fused,tall])
            assert result, (sel,card,fused,tall)
        for w,h in [(390,844),(844,390),(568,320),(320,568)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(500)
            check('#offer-0 img','dcLantern',True,None)
            check('#offer-1 img','web',False,None)
            check('.hand-zone [data-ci="0"] img','dcLantern',False)
            check('.hand-zone [data-ci="1"] img','spikes',True)
            check('.stash-zone [data-ci="0"] img','fire',True)
            if out and w==390:p.screenshot(path=str(out/'Fuzja-sklep-1.35.png'))
        p.locator('#offer-0').hover()
        p.mouse.down();p.wait_for_timeout(240)
        p.mouse.move(160,340,steps=6)
        check('.yd-lifted img','dcLantern',True)
        p.keyboard.press('Escape');p.mouse.up()
        p.evaluate('fusionQA.hand()')
        p.wait_for_timeout(500)
        check('#tray [data-ck=d][data-ci="1"] img','spikes',True)
        check('#tray [data-ck=s][data-ci="0"] img','fire',True)
        assert not errors,errors[:2]
        browser.close()
        print('PASS all fusion properties, tall and wide crops, cache separation, album comparison, rotation, drag, deck and stash')

if __name__=='__main__':
    run(*sys.argv[1:])
