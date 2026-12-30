'use strict'
// Optional, local-only office measurements. Neither requestAnimationFrame
// nor a bitmap upload is proof of scanout. Label the sampled stages.
function counters5(){
 let reading5=null
 function cycle5(now){
    return {start:now,last:now,frames:[],poses:[],seen:new WeakMap(),actors:0,turns:0}
 }
 function toggle5(){
    if(!current()||stage39!=='ready'||source.aside399)return false
    if(reading5){
       reading5.label.remove()
       reading5=null
       return true
    }
    const label=document.createElement('div')
    label.id='office-timing5'
    label.style.cssText='position:absolute;left:8px;top:8px;z-index:16;pointer-events:none;white-space:pre-line;background:#100e18eb;border:1px solid #846d54;color:#f6e1bb;padding:6px 9px;font:13px/1.35 monospace;text-align:left'
    label.textContent=T('Pomiar biura…','Measuring office…')
    art.append(label)
    reading5={label,window:cycle5(performance.now())}
    return true
 }
 canvas.toggleTiming5=toggle5
 function sampleActor5(q){
    const sample=reading5.window,entry=sample.seen.get(q)
    // Keep only an integer version. Never retain a bitmap for the meter.
    const version=q.present5||0
    sample.actors++
    if(!entry)sample.seen.set(q,{version,at:sample.last})
    else if(entry.version!==version){
       sample.poses.push(sample.last-entry.at)
       entry.version=version;entry.at=sample.last
       sample.turns++
    }
 }
 function updateMeter5(){
    const sample=reading5.window,now=performance.now()
    const delta=now-sample.last
    if(delta>750||document.hidden){reading5.window=cycle5(now);return}
    const dt=(now-sample.start)*.001
    sample.frames.push(delta);sample.last=now
    if(dt<1.5)return
    const frames=Math.round(sample.frames.length/dt)
    const actors=Math.round(sample.turns*sample.frames.length/Math.max(1,sample.actors)/dt)
    function tail(a){
       a.sort((a,b)=>a-b)
       return a.length?a[Math.floor((a.length-1)*.95)].toFixed(1)+' ms':'...'
    }
    reading5.label.textContent=
       T('Rysowanie ','Drawing ')+frames+'/s   p95 '+tail(sample.frames)+'\n'+
       T('Pozy postaci ','Actor poses ')+actors+'/s   p95 '+tail(sample.poses)+'\n'+
       (canvas.dataset.renderer||'')+'  '+canvas.width+'×'+canvas.height+
       '   '+T('Wątki ','Painters ')+(running399?painters5.length:0)+'  [F8]'
    reading5.window=cycle5(now)
 }
}
module.exports=html=>require('./patch.cjs')(html,({put,before,after})=>{
 before(' function animate392(a,opt,scale){',counters5.toString().slice('function counters5(){'.length,-1))
 put('canvas.setAttribute(\'aria-keyshortcuts\',\'Home 0 + -\');',`canvas.setAttribute('aria-keyshortcuts','Home 0 + - F8');`)
 before('  function perfHud(on) {',`  document.addEventListener('keydown',e=>{
    if(e.code!=='F8'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    const map=document.getElementById('office-map39');
    if(map&&map.getClientRects().length&&map.toggleTiming5?.())e.preventDefault()
  });
`)
 after('q.bitmap=q.next5;q.next5=null;q.tall=q.height5;',`if(reading5)q.present5=(q.present5||0)+1;`)
 before('          q.c.clearRect(0,0,224,160);',`          if(reading5)q.present5=(q.present5||0)+1;\n`)
 before('    pen.drawImage(q.bitmap||q.sheet,',`    if(reading5)sampleActor5(q);\n`)
 after('    captionLayer39(voices,w,h,t)',`\n    if(reading5)updateMeter5();`)
})
