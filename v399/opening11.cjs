'use strict'
// Diminishing fear on the same target, never a roster or research check.
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
 put("addFear(tgt, 20 * pw * cpow, 'imp');",`const repeat11=run.heartXp12&&run.wave<=4&&!t3(it)&&!t3B(it)&&tgt.impScare11>fl.time;
          if(run.heartXp12&&run.wave<=4)tgt.impScare11=fl.time+10;
          addFear(tgt, (repeat11?8:20) * pw * cpow, 'imp');`)
 put("if (setStatus(tgt, 'seduced', 4, it))", "if (setStatus(tgt, 'seduced', run.heartXp12&&run.wave<=4&&tgt.sirenCall11&&!t3(it)&&!t3B(it)?2:4, it))")
 put("hit++; floatHero(tgt, L('Zew...', 'The call...')","if(run.heartXp12&&run.wave<=4)tgt.sirenCall11=true;hit++; floatHero(tgt, L('Zew...', 'The call...')")

 before('  function showTip(t, b, how) {',`  function itemDetails11(type,base,it){
    if(!run?.heartXp12||run.wave>4||(it&&(t3(it)||t3B(it))))return base;
    let text;
    switch(type){
      case 'imp':text=L('Kolejne Zwędzenie tego samego celu w ciągu 10 s dodaje 8 strachu zamiast 20.', 'Another Pilfer on the same target within 10 s adds 8 fear instead of 20.');break;
      case 'siren':text=L('Kolejny skuteczny Zew na tę samą osobę trwa 2 s.', 'Repeated successful Calls on one hero last 2 s.');break;
      case 'zombie':text=L('Zaraża co 3 s, przyjmuje o 40% więcej obrażeń i pomija truciznę przy Zarazie.', 'Infects every 3 s, takes 40% more damage and skips poison on infected heroes.');break;
      case 'coffin':text=L('Poboczne cele dostają 10 zamiast 18 strachu.', 'Nearby secondary targets get 10 fear instead of 18.');break;
      case 'ghost':text=L('Aura daje 9 zamiast 12 strachu na sekundę.', 'The aura adds 9 fear per second instead of 12.');break;
      case 'shade':text=L('Główny cel dostaje 29 zamiast 40 strachu.', 'The primary target gets 29 fear instead of 40.');break;
      case 'skeleton':text=L('Po złożeniu cios zadaje 12 zamiast 20 obrażeń.', 'After reassembly, strikes deal 12 damage instead of 20.');break;
      default:return base;
    }
    return base+L(' Fale 1–4, poniżej III poziomu i poza pasującą komnatą. ', ' Waves 1–4, below rank III outside a matching chamber. ')+text;
  }
`)
 put('if (I.more) fine.push(I.more);','if (I.more) fine.push(itemDetails11(t,I.more));')
 put("if (T.more) d.appendChild(el('p', 'note', T.more));","if (T.more) d.appendChild(el('p', 'note', itemDetails11(it.type,T.more,it)));")
})
