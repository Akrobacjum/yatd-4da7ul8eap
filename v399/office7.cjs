'use strict'
// A hover changes one small plate. Keep it outside the animated actor layer
// and paint it during the input event, with no delay or extra scene refresh.
function plates7(){
 const plate7=desktop399?add(art,'canvas','office-plate7'):null
 if(plate7){
    plate7.setAttribute('aria-hidden','true')
    plate7.style.cssText='position:absolute;left:0;top:0;visibility:hidden;transform-origin:0 0;transition:none;animation:none;pointer-events:none;z-index:1;image-rendering:pixelated'
 }
 const brush7=plate7?.getContext('2d')
 let lastLabel7,plateKey7='',rect7Cache,afterDrag7=null
 function clearLabel7(){
    if(!lastLabel7)return
    lastLabel7.label=null;lastLabel7=null
    plate7.style.visibility='hidden'
 }
 function label7(node){
    if(!desktop399||!node?.box||!w||!h||doors39.some(d=>d.node===node&&!d.control.hidden))return clearLabel7()
    if(node!==lastLabel7)clearLabel7()
    const {x,y,w:width,h:height}=node.box
    const text=node===desk?T('Gabinet','Study'):node.name
    const font=(width>194?19:16)+'px "Jersey 10",monospace'
    const rx=canvas.width/w,ry=canvas.height/h,key=[text,font,rx,ry,document.fonts.status].join('|')
    if(key!==plateKey7){
       brush7.font=font
       const size=Math.ceil(brush7.measureText(text).width)+19
       const slot=Math.max(256,size)
       if(plate7.width!==Math.round(slot*rx))plate7.width=Math.round(slot*rx)
       if(plate7.height!==Math.round(22*ry))plate7.height=Math.round(22*ry)
       plate7.style.width=slot+'px';plate7.style.height='22px'
       brush7.setTransform(plate7.width/slot,0,0,plate7.height/22,0,0)
       brush7.clearRect(0,0,slot,22)
       brush7.fillStyle='#100d16';brush7.fillRect(0,0,size,22)
       brush7.fillStyle='#f7cb79';brush7.fillRect(1,1,size-2,20)
       brush7.fillStyle='#1b1622';brush7.fillRect(2,2,size-4,18)
       brush7.font=font;brush7.textAlign='center';brush7.textBaseline='middle'
       brush7.fillStyle='#fffbd9';brush7.fillText(text,Math.round(size*.5),11)
       rect7Cache={w:size};plateKey7=key
    }
    const size=rect7Cache.w
    if(x+width<=0||x>=w||y+height<=0||y>=h||size>w-2)return clearLabel7()
    const X=Math.round(clip(x+(width-size)*.5,1,w-1-size))
    const blocked=Y=>doors39.some(({control,bounds:r})=>!control.hidden&&r&&X<r.x+r.hw+4&&X+size>r.x-r.hw-4&&Y<r.y+r.hh+4&&Y+22>r.y-r.hh-4)
    let Y
    for(const a of [.811,.14,.62,.34,.92,.05]){
       const top=Math.round(clip(y+height*a,1,h-23))
       if(!blocked(top)){Y=top;break}
    }
    if(Y===undefined)return clearLabel7()
    if(lastLabel7===node&&node.label?.x===X&&node.label.y===Y&&node.label.w===size)return
    const rect7={x:X,y:Y,w:size}
    plate7.style.transform='translate3d('+X+'px,'+Y+'px,0)'
    plate7.style.visibility='visible';lastLabel7=node
    node.label=rect7;
 }
}
module.exports=html=>require('./patch.cjs')(html,({put,after})=>{
 after(' source.desktop4=desktop399;','\n'+plates7.toString().slice('function plates7(){'.length,-1))
 put('    const captions=[];\n    for(const node of nodes){',`    const captions=[];
    if(desktop399)label7(selected);
    else for(const node of nodes){`)
 put('   selected=n;tool.hidden=!n;tool.textContent=n?.name||\'\';\n   canvas.style.cursor=n?\'pointer\':\'grab\';pan392()',`   selected=n;
   canvas.style.cursor=n?'pointer':'grab';
   if(desktop399){label7(n);return}
   tool.hidden=!n;tool.textContent=n?.name||'';pan392()`)
 put('    if(selected===q)refresh();else hover(q)','    if(selected===q)refresh();else{hover(q);if(desktop399)pan392()}')
 after('    manualView39=false;selected=null;tool.hidden=true;', 'clearLabel7();')
 // A desktop label is a visual overlay, not another hit area. Hover, tap
 // and click must all resolve the actual topmost room underneath it.
 put(' function find(x,y){\n    for(const n of nodes){const l=n.label;',` function find(x,y){
    if(!desktop399)for(const n of nodes){const l=n.label;`)
 after(' source.park399=()=>{','if(desktop399){afterDrag7=null;clearLabel7();selected=null;canvas.style.cursor="grab"}')
 after('      manual39();drag=true;dx+=p[0]-old[0];dy+=p[1]-old[1];pan392()',`
      if(desktop399&&selected)hover(null)`)
 put(' canvas.onpointerup=e=>{release=fingers.delete(e.pointerId)&&!drag?find(...coords(e)):null};',` canvas.onpointerup=e=>{
    const held=fingers.delete(e.pointerId)
    release=held&&!drag?find(...coords(e)):null
    if(held&&desktop399&&e.pointerType==='mouse'&&drag&&!fingers.size){
       const p=coords(e)
       if(queued392)afterDrag7=p
       else hover(find(...p))
    }
 };`)
 after('    captionLayer39(voices,w,h,t)',`
    if(afterDrag7&&!queued392&&!fingers.size){
       const p=afterDrag7;afterDrag7=null;hover(find(...p))
    }`)
 after(' canvas.onpointerleave=()=>{','afterDrag7=null;')
 after('   const old=fingers.get(e.pointerId);','afterDrag7=null;')
 // F8 only. Keep the latest pointer sample that contributed to each new
 // camera position. All intervals end at JS submission, never at scanout.
 put('poses:[],seen:new WeakMap()', 'poses:[],input:[],hover:[],pan:[],gaps:[],seen:new WeakMap()')
 after('   const old=fingers.get(e.pointerId);afterDrag7=null;',`
   const meter7=reading5&&desktop399&&e.pointerType==='mouse'?reading5.window:null
   if(meter7)meter7.input.push(Math.max(0,performance.now()-e.timeStamp))`)
 put("   if(!old){if(e.pointerType==='mouse')hover(find(...p));return}",`   if(!old){
      if(e.pointerType==='mouse'){
         const prev=lastLabel7
         hover(find(...p))
         if(meter7&&lastLabel7&&prev!==lastLabel7)meter7.hover.push(Math.max(0,performance.now()-e.timeStamp))
      }
      return
   }`)
 after('      if(desktop399&&selected)hover(null)',`
      if(meter7){
         if(!meter7.pending){meter7.x=ox;meter7.y=oy}
         meter7.pending=true;meter7.at=e.timeStamp
      }`)
 after('    const sample=reading5.window,now=performance.now()',`
    if(sample.pending){
       if(ox!==sample.x||oy!==sample.y){
          sample.pan.push(Math.max(0,now-sample.at))
          if(sample.moved!=null)sample.gaps.push(now-sample.moved)
          sample.moved=now
       }
       sample.pending=false
    }`)
 after('    const held=fingers.delete(e.pointerId)',`
    if(reading5)reading5.window.moved=null`)
 after('    release=null;\n    const p=coords(e);',`
    if(reading5)reading5.window.moved=null`)
 put("       (canvas.dataset.renderer||'')+'  '+canvas.width+",`       (desktop399?
          T('Mysz p95 ','Input p95 ')+tail(sample.input)+T('   Podpis ','   Label ')+tail(sample.hover)+'\\n'+
          T('Kamera p95 ','Pan p95 ')+tail(sample.pan)+T('   Odstęp ','   Gap ')+tail(sample.gaps)+'\\n':'')+
       (canvas.dataset.renderer||'')+'  '+canvas.width+`)
})
