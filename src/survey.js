  // Collect a response only. The caller owns persistence and delivery.
  function ydSurvey(done){
    const existing=document.getElementById('yd-survey');
    if(existing)return existing;
    const dialog=el('dialog'),head=el('header'),body=el('div','sv-body'),foot=el('footer');
    dialog.id='yd-survey';
    dialog.setAttribute('aria-labelledby','survey-title');
    dialog.setAttribute('aria-describedby','survey-note');
    const title=el('h2','',L('Jak Ci się grało?','How was your run?'));
    title.id='survey-title';title.tabIndex=-1;title.autofocus=true;
    const intro=el('div');
    intro.append(el('div','sv-thanks',L('Dziękuję za pierwszą rozgrywkę!','Thanks for playing your first run!')),title);
    head.append(ydPixelIcon('jobs'),intro);
    const note=el('p','sv-note',L(
      'Ankieta jest dobrowolna. Gdy wybierzesz „Wyślij”, odpowiedzi i numer rozgrywki trafią na Dysk Google twórcy.',
      'This survey is voluntary. When you select “Send”, your answers and run number will go to the creator’s Google Drive.'));
    note.id='survey-note';

    const no=L('Na pewno nie','Definitely not'),yes=L('Na pewno tak','Definitely');
    const questions=[
      ['fun',L('Ile frajdy dała Ci gra?','How much fun did you have?'),L('Żadnej','None'),L('Mnóstwo','A lot')],
      ['understanding',L('Jak dobrze rozumiesz mechaniki gry?','How well do you understand the game mechanics?'),L('Wcale','Not at all'),L('W pełni','Completely')],
      ['difficulty',L('Jak oceniasz trudność gry?','How difficult was the game?'),L('Zbyt łatwa','Too easy'),L('Zbyt trudna','Too hard'),L('W sam raz','Just right')],
      ['recommend',L('Czy polecisz grę znajomym?','Would you recommend the game to friends?'),no,yes],
      ['returnIntent',L('Czy chcesz zagrać ponownie?','Would you play again?'),no,yes]
    ];
    const ratings=el('div','sv-ratings'),answers={};
    const progress=el('span','sv-progress'),skip=el('button','',L('Pomiń','Skip')),send=el('button','',L('Wyślij','Send'));
    progress.setAttribute('role','status');
    const prev=el('button','',L('Wróć','Back')),next=el('button','',L('Dalej','Next'));
    skip.id='survey-skip';send.id='survey-send';
    prev.id='survey-prev';next.id='survey-next';
    skip.type=send.type=prev.type=next.type='button';
    const refresh=()=>{
      const count=Object.keys(answers).length;
      progress.replaceChildren(el('span','',L('Oceny ','Ratings ')),count+' / '+questions.length);
      next.disabled=fields.some(field=>!field.hidden&&!answers[field.dataset.question]);
      send.disabled=count!==questions.length;
    };
    for(const [id,prompt,low,high,middle] of questions){
      const field=el('fieldset'),row=el('div','sv-row'),scale=el('div','sv-scale');
      field.dataset.question=id;
      const labels=[low,'',middle||'','',high];
      for(let value=1;value<=5;value++){
        const label=el('label'),input=el('input'),hint=labels[value-1];
        input.type='radio';input.name='survey-'+id;input.required=true;
        input.value=input.dataset.value=String(value);
        input.setAttribute('aria-label',value+(hint?' · '+hint:''));
        input.addEventListener('change',()=>{answers[id]=value;refresh()});
        label.append(input,el('span','',String(value)));row.append(label);
      }
      scale.setAttribute('aria-hidden','true');
      for(const text of [low,middle,high])scale.append(el('span','',text));
      field.append(el('legend','',prompt),row,scale);
      ratings.append(field);
    }

    const comments=el('div','sv-comments'),privacy=el('p','',L(
      'Nie wpisuj danych osobowych ani tagu gracza.',
      'Please leave out personal details and your player tag.'));
    privacy.id='survey-privacy';
    comments.append(el('h3','',L('Uwagi (opcjonalnie)','Comments (optional)')),privacy);
    function comment(id,prompt){
      const label=el('label'),area=el('textarea'),count=el('span','sv-counter','0 / 800');
      area.id='survey-'+id;area.maxLength=800;area.rows=3;
      area.setAttribute('aria-describedby',privacy.id);
      count.setAttribute('aria-hidden','true');
      area.addEventListener('input',()=>{count.textContent=area.value.length+' / 800'});
      label.append(el('span','',prompt),area,count);
      comments.append(label);
      return area;
    }
    const liked=comment('liked',L('Co Ci się podobało?','What did you like?'));
    const disliked=comment('disliked',L('Co Ci się nie podobało?','What didn’t you like?'));
    const fields=[...ratings.children],stage=el('div','sv-stage');
    stage.append(ratings,comments);
    body.append(note,stage);
    foot.append(skip,prev,progress,next,send);
    dialog.append(head,body,foot);

    // Keep the original controls alive when the player goes back, rotates
    // the phone or brings up the keyboard. Navigation never submits answers.
    let finished=false,page=0,groups=[];
    function showPage(index){
      const combined=groups.length===1;
      page=Math.max(0,Math.min(index,groups.length-1));
      prev.hidden=combined;
      prev.disabled=page===0;
      next.hidden=page===groups.length-1;
      send.hidden=comments.hidden=!next.hidden;
      ratings.hidden=!combined&&next.hidden;
      for(const field of fields)field.hidden=!groups[page].includes(field);
      refresh();
    }
    function layout(){
      if(finished)return;
      const anchor=document.activeElement.closest('fieldset')||groups[page]?.[0];
      const editing=comments.contains(document.activeElement);
      const wasComments=editing||ratings.hidden;
      for(const field of fields)field.hidden=false;
      ratings.hidden=false;
      stage.classList.remove('paged');
      // Desktop can show the ratings and both comments together. Else
      // split at whole question boundaries, measuring both translations.
      groups=[fields];
      if(stage.clientWidth<660||ratings.scrollHeight>ratings.clientHeight+1){
        stage.classList.add('paged');
        const style=getComputedStyle(ratings);
        const cols=Number(style.getPropertyValue('--cols'));
        const gap=parseFloat(style.rowGap);
        groups=[];
        let left=0;
        for(let i=0;i<fields.length;i+=cols){
          const row=fields.slice(i,i+cols);
          const height=Math.max(...row.map(field=>field.getBoundingClientRect().height));
          if(left<height){groups.push([]);left=ratings.clientHeight}
          groups.at(-1).push(...row);
          left-=height+gap;
        }
        // A 3 + 2 split leaves room for longer questions on both pages.
        if(cols===1&&groups.length===2&&groups[1].length===1)groups[1].unshift(groups[0].pop());
        groups.push([comments]);
      }
      showPage(wasComments?groups.length-1:groups.findIndex(group=>group.includes(anchor)));
    }
    function move(step){
      showPage(page+step);
      title.focus({preventScroll:true});
    }
    prev.onclick=()=>move(-1);
    next.onclick=()=>move(1);
    const observer=new ResizeObserver(layout);
    const viewport=window.visualViewport;
    function fitKeyboard(){
      const offset=viewport?.offsetTop||0;
      const inset=viewport?Math.max(0,innerHeight-viewport.height-offset):0;
      dialog.style.setProperty('--sv-offset',offset+'px');
      dialog.style.setProperty('--sv-ime',inset+'px');
    }
    function finish(result){
      if(finished)return;
      finished=true;
      observer.disconnect();
      viewport?.removeEventListener('resize',fitKeyboard);
      viewport?.removeEventListener('scroll',fitKeyboard);
      if(dialog.open)dialog.close();
      dialog.remove();
      done(result);
    }
    skip.addEventListener('click',()=>finish(null));
    send.addEventListener('click',()=>{
      if(send.disabled||!dialog.open)return;
      finish({...answers,liked:liked.value.slice(0,800).trim(),disliked:disliked.value.slice(0,800).trim()});
    });
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null)});
    dialog.addEventListener('close',()=>finish(null));
    document.body.append(dialog);
    dialog.showModal();
    viewport?.addEventListener('resize',fitKeyboard);
    viewport?.addEventListener('scroll',fitKeyboard);
    fitKeyboard();
    observer.observe(stage);
    document.fonts.ready.then(layout);
    layout();
    return dialog;
  }
