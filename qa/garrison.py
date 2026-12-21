"""Check how sensitive the starter garrison is to the first spend.

CHROMIUM=/tmp/chromium python qa/garrison.py --cases fort rotated garrison --out /tmp/gar.json
Repeat with --first 8510 --seeds 16 for 16 more routes.
"fort" and "rotated" have starter permits only. In "garrison" the
three research projects are already available at the start; ordinary
placement and upgrades still cost Essence. Not a forecast of player skill.
"""
import audit135

def toggles():
    src=standard()
    for before,after in [
        ("profile.owned=[...YD_KIT];", """profile.owned=[...YD_KIT];
       if(strategy==='garrison')profile.owned.push(...ydResearchKits.get('kit:fort').ids);"""),
        ("strategy==='fort' ?", """strategy==='garrison'?['ogre','shaman','archer','arrows','goblin','spikes']:
      strategy==='rotated'?['goblin','arrows','goblin','spikes']:
      strategy==='fort' ?"""),
        ("if(fl.essence<reserve+costOf(type))continue;", """if(fl.essence<reserve+costOf(type))continue;
        if(strategy==='garrison'&&['shaman','archer'].includes(type)){
          const number=t=>[...fl.items.values()].filter(m=>m.type===t).length;
          if(number(type)>=number('ogre'))continue;
        }"""),
        ("const spot=(strategy==='ambush'", """const flankSupport=()=>{
          if(type!=='shaman'&&type!=='archer')return null;
          for(const m of fl.items.values())if(m.type==='ogre'){
            const room=roomOf(m.x,m.y);
            for(let d=(type==='shaman'?2:3);d>0;d--){
              for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++) {
                const x=m.x+i,y=m.y+j;
                if(Math.max(Math.abs(i),Math.abs(j))!==d||roomOf(x,y)!==room||
                    path.some(q=>q[0]===x&&q[1]===y)||!canPlace(type,x,y))continue;
                return [x,y];
              }
            }
          }
        };
        const spot=(strategy==='garrison'&&flankSupport())||(strategy==='ambush'"""),
        ("['tracker','bellkeeper','alarmplate','returngate'].map", "['goblin','arrows','archer','spikes','ogre','shaman','tracker','bellkeeper','alarmplate','returngate'].map"),
    ]:
        if src.count(before)!=1: raise ValueError(before)
        src=src.replace(before,after)
    return src

if __name__=='__main__':
    standard=audit135.bot
    audit135.bot=toggles
    audit135.CASES.update(
        fort=('fort','starter','Gobliny i kolce'),
        rotated=('rotated','starter','Gobliny i strzały'),
        garrison=('garrison','starter','Garnizon po badaniach'))
    audit135.main()
