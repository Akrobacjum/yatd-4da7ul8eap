'use strict'
// A line about a transferred effect belongs to its recipient. A rejected
// candidate must not occupy the speaker slot before the event occurs.
module.exports=src=>require('./patch.cjs')(src,({put,before,after})=>{
 put('function cue(id,h,event){',`function eligible11(id,event,info){
    switch(id){
      case 'bellows':return event==='transfer';
      case 'leeches':return event==='secondWet';
      case 'chalice':return event==='theft';
      case 'hive':case 'grate':case 'press':return event==='warning';
      case 'brand':return event==='effect'&&!info.returned;
      case 'scale':return event==='effect'&&info.charged&&info.items>0;
      case 'inkwell':return event==='effect'&&!info.drank;
      case 'sling':return event==='effect'&&info.multiple;
      case 'knocker':case 'censer':return event==='fear';
      case 'r_ash':return event==='shortRange'||event==='effect';
      case 'r_vertigo':return event==='effect';
      case 'r_oblivion':case 'r_hush':return event==='leave';
      case 'k_kiln':case 'k_burrow':case 'k_vivarium':case 'k_court':
        return event==='enter'||event==='return'||event==='inspect';
      default:return !calls.has(id)||event==='effect';
    }
  }
  function line11(q,id,event){
    if(q.kind==='heroes'){
      if(id==='r_ash'&&event!=='shortRange')return false;
      if(event==='inspect'||(id==='k_kiln'&&event==='return'&&q.key.endsWith('.first')))return false;
      return !q.key.endsWith('.again')||run.seen38?.[q.key.slice(0,-5)+'first']!=null;
    }
    // Four consecutive sets of 9 arrival, 7 inspection and 7 return lines.
    if(id.startsWith('k_')&&q.key.startsWith('399.s15.k_')){
      const i=+q.key.split('.').pop();
      if(i>=278&&i<370){
        const p=(i-278)%23;
        return event===(p<9?'enter':p<16?'inspect':'return');
      }
    }
    return true;
  }
  function cue(id,h,event,info={}){`)
 put('if(!react.has(id)&&!calls.has(id))return;', 'if((!react.has(id)&&!calls.has(id))||!eligible11(id,event,info))return;')
 put('    fl.v8Tried399[id]=fl.time+2.5;\n','')
 put('const q=select(calls.get(id)?.filter(x=>x.lines.length<=1||mate))||select(react.get(id));',`const fits=x=>(x.lines.length<=1||mate)&&line11(x,id,event);
    const q=select(calls.get(id)?.filter(fits))||select(react.get(id)?.filter(fits));`)
 put('if(ok){fl.v8SpeechAt=fl.time+', 'if(ok){fl.v8Tried399[id]=fl.time+2.5;fl.v8SpeechAt=fl.time+')
 put('chatter399.cue(id,h,kind);','chatter399.cue(id,h,kind,info);')
 put("if(!bee.first399)bee.first399=h;", "if(!bee.first399){chatter399.cue('hive',h,'warning');bee.first399=h}")
 before("later(.8,'press1',{});","chatter399.cue('press',a,'warning');")
 before("later(.6,'grate1',{hit});","chatter399.cue('grate',a,'warning');")
 after("if(h&&setStatus(h,'bleed',trait399?2:1,it.type)){if(token)h.cBlood399=token;extra();","chatter399.cue('leeches',h,'secondWet');")
 before("v8Add(133);a.simStole=null;","chatter399.cue('chalice',a,'theft');")
 put("if(setStatus(v,'burn',1,it.type)){simRoomProc399(it);extra()}", "if(setStatus(v,'burn',1,it.type)){simRoomProc399(it);extra();chatter399.cue('bellows',v,'transfer')}")
 put("else if(burn&&h&&setStatus(h,'burn',2,it.type))extra();","else if(burn&&h&&setStatus(h,'burn',2,it.type)){extra();chatter399.cue('bellows',h,'transfer')}")
 put("if(R.rk)chatter399.cue('k_'+R.rk,h,'enter');",`if(R.rk)chatter399.cue('k_'+R.rk,h,hero.first?'enter':'return');`)
 before("if(inB('altar',old)&&h.hp<h.max)v8Once(113,h.id);",`if(['hush','oblivion'].includes(fl.rooms[old]?.rt))chatter399.cue('r_'+fl.rooms[old].rt,h,'leave');
        `)
 before('if(h.simBrace>t&&h.nx!=null&&!h.sliding)v8Add(159,dt);',`if(x.look11!==x.visit&&t>=x.since+3&&fl.rooms[r]?.rk){
        x.look11=x.visit;chatter399.cue('k_'+fl.rooms[r].rk,h,'inspect');
      }
      `)
 put('let t = null, bd = 4.01, cover = false;', 'let t = null, bd = 4.01, cover = false, obscured11=false;')
 put('if (d >= simRange399(h,4.01)) continue;', 'if (d >= simRange399(h,4.01)) {if(d<4.01)obscured11=true; continue}')
 before("if (t && spendStamina(h, 8, 'archery')) {",`if(!t&&obscured11&&!escort&&h.aware11!==h.ashTime399){h.aware11=h.ashTime399;chatter399.cue('r_ash',h,'shortRange')}
        `)
})
