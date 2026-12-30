'use strict'

// Each display case is complete without a separate inspector. Keep the 3D
// exhibit IDs so a tap on the model can still reveal and focus its case.
function hallMemory39(side){
 const grid=add(side,'div','memory-grid399'),m=ydMemory()
 const cardFor=(id,title,art,desc,filled)=>{
   const tile=add(grid,'article','memory-case399')
   tile.id='of-item-'+id;tile.dataset.id=id;tile.tabIndex=-1
   tile.dataset.filled=String(filled)
   art.setAttribute('aria-hidden','true')
   art.classList.add('memory-pic399')
   tile.append(art)
   const heading=add(tile,'strong','memory-title399',title)
   heading.id=tile.id+'-title';tile.setAttribute('aria-labelledby',heading.id)
   add(tile,'p','memory-desc399',desc)
   const status=add(tile,'div','memory-status399')
   tile.onclick=ev=>{if(!ev.target.closest('button'))tile.focus({preventScroll:true})}
   return {tile,status}
 }
 for(const [id,entry] of Object.entries(YD_MEMORY)){
   const filled=ydMemoryHas(id,m)
   const {tile,status}=cardFor(id,entry.name,ydMemoryPicture(id,m),entry.desc,filled)
   for(const line of ydMemoryLines(id,m))if(line&&line!==entry.desc)add(status,'p','',line)
   const action=(key,title,symbol,open)=>{
     const b=button(tile,key,title,()=>open(()=>{
       home()
       const next=card.querySelector('#'+key)
       next?.scrollIntoView({block:'nearest'});next?.focus({preventScroll:true})
     }))
     b.prepend(icon(symbol))
   }
   if(id==='mem_trophies'&&filled)action('of-chronicle',T('Otwórz','Open'),'archive',back=>ydChronicle(card,id,back))
   if(id==='mem_days'&&!ydDemo)action('of-daily',T('Wyzwanie dnia','Daily challenge'),'play',back=>ydDailyPane(card,back))
 }
 const top=ydTopUses(live39())
 const {status}=cardFor('mem_placements',T('Najczęściej stawiane','Most placed'),icon('hammer'),
   T('Narożne gabloty pokazują najczęściej stawiane obiekty.','Corner cases show your most frequent placements.'),top.length>0)
 if(!top.length)add(status,'p','',T('Brak wpisów.','No entries.'))
 for(const [i,{id,count}] of top.entries()){
   const row=add(status,'p','memory-top399')
   row.dataset.id='top-'+(i+1)
   row.append(ydProjectIcon(id))
   add(row,'span','',ledger.items.get(id)?.name||ITEMS[id]?.name||id)
   add(row,'b','','× '+count)
   row.tabIndex=-1;row.onclick=e=>{e.stopPropagation();row.focus({preventScroll:true})}
 }
}

const style=`<style id="memory399">
#card .ux39.study .memory-grid399{
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;min-width:0;flex:0 0 auto;
 text-align:center;overflow-wrap:anywhere;line-height:1.13
}
#card .ux39.study .memory-case399{
 min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:6px;padding:10px 8px;
 background:var(--surface39);border:1px solid #705342;box-shadow:inset 0 0 0 2px #15111a,inset 0 3px #463139;
 color:#e4d6c6;font-size:16px;text-wrap:pretty;scroll-margin:6px
}
#card .ux39.study .memory-case399:focus,#card .ux39.study .memory-top399:focus{outline:2px solid #e7bb78;outline-offset:-2px}
#card .ux39.study .memory-case399[data-filled=true]{border-color:#ad8051;background:linear-gradient(#35242c,#1c1720)}
#card .ux39.study .memory-grid399 .memory-pic399{display:block;position:static;width:54px;height:54px;align-self:center;object-fit:contain;image-rendering:pixelated}
#card .ux39.study .memory-case399 .memory-title399{font-size:19px;color:#ffe1a3;line-height:1.04;text-wrap:balance}
#card .ux39.study .memory-case399 p{margin:0;line-height:1.16;font-size:inherit;color:inherit;text-align:center}
#card .ux39.study .memory-case399 .memory-status399{border-top:1px solid #594148;padding-top:6px;display:grid;gap:3px;color:#c7b5b3;font-size:15px}
#card .ux39.study .memory-case399[data-filled=true] .memory-status399{color:#abe3cf}
#card .ux39.study .memory-case399 .memory-top399{display:flex;gap:4px;align-items:center;text-align:left;min-width:0}
#card .ux39.study .memory-top399 canvas{width:24px;height:24px;flex:none;image-rendering:pixelated}
#card .ux39.study .memory-top399 b{margin-left:auto;color:#f6cb84}
#card .ux39.study .memory-case399 button{margin-top:auto;min-width:0;min-height:42px;gap:6px;padding:4px;font-size:16px}
#card .ux39.study .memory-case399 button .yd-pixel{width:18px;height:18px;flex:none}
@media(max-width:700px),(max-height:660px){
 #card .ux39.study .memory-grid399{gap:5px}
 #card .ux39.study .memory-case399{gap:5px;padding:8px 6px;font-size:15px}
 #card .ux39.study .memory-grid399 .memory-pic399{width:41px;height:41px}
 #card .ux39.study .memory-case399 .memory-title399{font-size:17px}
 #card .ux39.study .memory-case399 .memory-status399{font-size:14px}
}
@media(max-width:360px) and (orientation:portrait),(max-width:740px) and (orientation:landscape){
 #card .ux39.study .memory-grid399{grid-template-columns:minmax(0,1fr)}
 #card .ux39.study .memory-case399{display:grid;grid-template-columns:44px minmax(0,1fr);align-content:start;align-items:center;text-align:left;gap:5px 8px}
 #card .ux39.study .memory-case399 .memory-pic399{grid-row:span 2}
 #card .ux39.study .memory-case399 p{text-align:left}
 #card .ux39.study .memory-case399 :is(.memory-status399,button){grid-column:1/-1}
}
</style>`
module.exports=html=>require('./patch.cjs')(html,({span,before})=>{
 span('function hallMemory39(side){','function viewModel39(canvas,OfficeMesh39){',hallMemory39.toString()+'\n')
 before('</head>',style)
})
