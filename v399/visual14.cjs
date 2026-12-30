'use strict'
// UI and office picking only. Keep the 0.39.8 grid, scene geometry,
// lighting, camera pitch and both pixel densities unchanged.
module.exports=source=>require('./patch.cjs')(source,({put,before,after,span})=>{
 // Downsampling the picking plane formerly took the first opaque texel.
 // On a thin object that is often the shelf behind the object. Preserve
 // the foreground exhibit if any of the four samples belongs to it.
 put(`       const shard=baseMask399[a]||baseMask399[a+1]||baseMask399[a+880]||baseMask399[a+881];
       if(!shard)continue;
       mask[i]=choose8?choose8[shard]:1;`,`       const p0=baseMask399[a],p1=baseMask399[a+1],p2=baseMask399[a+880],p3=baseMask399[a+881];
       if(!(p0||p1||p2||p3))continue;
       mask[i]=!choose8?1:choose8[p0]>1?choose8[p0]:choose8[p1]>1?choose8[p1]:
         choose8[p2]>1?choose8[p2]:choose8[p3]>1?choose8[p3]:1;`)
 // Inspecting a miniature twice keeps the information visible. Tabs still
 // toggle to let the player return to the hall upgrade. Restrict changes
 // to the scroll pane, leaving the camera and backdrop in place.
 put(`    if(control.tagName==='DETAILS')control.open=true;else control.click();
    control.scrollIntoView({block:'nearest'})`,`    if(control.tagName==='DETAILS')control.open=true;
    else if(!control.dataset.project||control.getAttribute('aria-pressed')!=='true')control.click();
    if(!control.isConnected)return;
    const target=control.dataset.project?root.querySelector('.room-project39 .exhibit-detail39'):null;
    if(target)control.focus({preventScroll:true});
    (target||control).scrollIntoView({block:'nearest',inline:'nearest'})`)
 after(" const tabs=add(side,'nav','room-tabs39'),footer=add(side,'div','room-project39');",`
 tabs.setAttribute('aria-label',h.name);
 footer.id='room-project14';
 footer.setAttribute('aria-live','polite');footer.setAttribute('aria-atomic','true');
 tabs.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   const keys=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'];
   if(!keys.includes(e.key))return;
   const buttons=[...tabs.children],i=buttons.indexOf(e.target);
   if(i<0)return;
   const cols=getComputedStyle(tabs).gridTemplateColumns.split(' ').length;
   const j=[i+1,i-1,i-cols,i+cols,0,buttons.length-1][keys.indexOf(e.key)];
   e.preventDefault();e.stopPropagation();
   if(buttons[j])buttons[j].focus();
 });`)
 before('    b.dataset.project=id;b.title=item.desc||item.name;',`    b.setAttribute('aria-controls',footer.id);
`)
 // Disabled ruby offers are intentionally still visible in the preview.
 // Ensure the nonbreaking currency + value and savings fit short windows.
 before('</style><style id="tree-selection39">',`
@media (orientation:landscape) and (max-height:540px) and (max-width:980px){
 #card .vault .vault-pack>.vault-cost{
   display:flex;align-items:center;justify-content:center;flex-wrap:wrap;
   min-width:0;max-width:100%;font-size:clamp(12px,1.76vw,15px);
   line-height:1.08;overflow-wrap:anywhere;white-space:normal
 }
 #card .vault .vault-pack>.vault-cost em{font-size:.87em;white-space:nowrap;margin-inline:2px}
}
#card .rh .rh-stats :is(b,span),#card .rh .rh-more .rm-line b,
#card .ux39.study .room-project39 .exhibit-detail39>div{
 min-width:0;max-width:100%;overflow-wrap:anywhere
}
#card .ux39.study .room-tabs39 button[data-project]:focus-visible{
 outline:2px solid #ffe4a5;outline-offset:-3px
}
`)
 // Some retained local v1 summaries have drawings and a deck but no
 // fusion list. Reading one must never rewrite the on-device history.
 span('  function renderRuns(card,m) {','    ydScroller(body);',s=>s
   .replace('const deck = r.deck.filter(id => UPG[id]);','const deck = (Array.isArray(r.deck)?r.deck:[]).filter(id => UPG[id]);')
   .replace('fused = r.fused.includes(id)','fused = Array.isArray(r.fused)&&r.fused.includes(id)')
   .replace(`if (ydRaidMaps(r.maps).length) ydButton(more,'',L('Mapa najazdu','Raid map') + ' ›',() => ydOpenRaidMap(r.maps,r.maps.at(-1).wave,() => openModal(m)),'rf-link');`,
     `if (ydRaidMaps(r.maps).length) ydButton(more,'',L('Mapa najazdu','Raid map') + ' ›',() => {
            const pos=body.scrollTop;
            ydOpenRaidMap(r.maps,r.maps.at(-1).wave,()=>{
              m.open=r.key;openModal(m);
              requestAnimationFrame(()=>{
                const list=card.querySelector('.rh-list');
                const link=list?.querySelector('.rh-open[aria-expanded=true]')?.closest('.rh-run')?.querySelector('.rf-link');
                if(link){list.scrollTop=pos;link.focus({preventScroll:true});link.scrollIntoView({block:'nearest'})}
              })
            })
          },'rf-link');`))
})
