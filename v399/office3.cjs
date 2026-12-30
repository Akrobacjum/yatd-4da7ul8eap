'use strict'
module.exports=html=>require('./patch.cjs')(html,({before,after,put,span})=>{
 // Park the one live office while a pane temporarily owns the card. Only
 // the overlay is detached. Its scene, closures, GPU allocations and view
 // survive. The old render loop is stopped and resumed exactly once.
 before('    focusV3?.close();\n    if (modalQueue.length)',"    $('#card')?.releaseOffice399?.();\n")
 before("    const covered=card.querySelector(':scope > .of-underlay');","    officeView39.get(card)?.active399?.park();\n")
 after(' const state=officeView39.get(card)||{tab:\'open\',hall:null,branch:0,locations:new Map()};',`
 if(!guest391&&state.active399){
    if(!forceTree&&state.active399.valid())return state.active399.enter(restore);
    if(forceTree)state.active399.park();
    else state.active399.dispose()
 }`)
 before(' const rebuild=(name)=>{',`
 let shelved399=null;
 function park399(){
    const view=estateWorld39;
    if(!view||shelved399||guest391)return;
    if(!view.canvas.canPark399?.()){dispose399();return}
    clear();view.canvas.park399?.();
    view.canvas.aside399=true;
    shelved399={view,host:root};
    estateWorld39=null;
 }
 function dispose399(){
    const view=shelved399?.view||estateWorld39;
    clear();view?.canvas.estateStop39?.();
    if(view)view.canvas.aside399=false;
    shelved399=null;estateWorld39=null;
    if(state.active399?.dispose===dispose399){delete state.active399;delete card.releaseOffice399}
 }
 function enter399(restore){
    if(restore?.room){
       const h=ydHallPlans.find(h=>h.room===restore.room);
       if(h){state.directory39=false;state.hall=h.theme;state.tab=ydStore().halls.includes(h.theme)?'open':'plan'}
    }
    home()
 }
`)
 after(' const rebuild=(name)=>{',`
   if(name==='tree')park399();
   if(name==='study'&&shelved399){
     const {view,host}=shelved399;shelved399=null;
     estateWorld39=view;root=host;card.replaceChildren(host);
     view.canvas.aside399=false;view.canvas.returning399=true;
   }`)
 put(" const current=()=>source.isConnected&&root.contains(source)&&!$('#overlay').hidden&&(!guest391||card.open);",` const current=()=>((source.isConnected&&root.contains(source))||source.aside399)&&!$('#overlay').hidden&&(!guest391||card.open);
 source.canPark399=()=>stage39==='ready';`)
 before('     show(start);\n     canvas.showTime=draw;',`     canvas.resume399=()=>{
       if(!current())return;
       clear();prev=performance.now();
       if(!motion.matches||canvas.duet39)state.frame=requestAnimationFrame(tick)
     };
`)
 // Same topology, different workshop. Update just the halls whose input
 // changed. A stale asynchronous purchase must never paint over a new one.
 before(' source.estateStop39=abortUpload39;',`
 let ticket399=0;
 function signature399(n,choice){
    const who=live39(),ids=hall39(n.id)?.items;
    return JSON.stringify([choice,(ids?.length?ids:['goblin','archer','shaman','sapper','warlord']).map(id=>
       who.owned.includes(id)?Math.max(1,ydRankOf(who,id)||1):0)])
 }
 source.refreshRooms399=async()=>{
    if(stage39!=='ready'||guest391)return;
    const token=++ticket399,ok=()=>token===ticket399&&stage39==='ready'&&current();
    for(const arc of links){
       const n=arc.item,choice=learned39(n.id),sig=signature399(n,choice);
       if(n.signature399===sig)continue;
       const from39=Math.sign(n.u-arc.parent.u);
       const image=await liveOffice39.annex39(n.id,pitch,{...choice,from39},ok);
       if(!ok()||!image)return;
       const row=static392.items.find(it=>it.room&&it.n===n);
       if(!row)continue;
       const i=resident39.indexOf(n);if(i>=0)resident39.splice(i,1);
       n.signature399=sig;n.choice=choice;n.image=image;n.actors=null;n.duet=null;
       row.chunk=image.chunk392;prepare39(n);
       if(frame392)frame392.k=null;
       if(!source.aside399)refresh();
    }
 };
 source.invalidate399=()=>{if(frame392)frame392.k=null};
`)
 after('       if(!n.image)throw Error(\'Missing hall \'+n.id);',`
       if(!guest391)n.signature399=signature399(n,n.choice);`)
 put('   if(estateWorld39&&key!==estateWorld39.key){',`   const layout399=JSON.stringify([angle,LANG,ydOfficeGeneration383,p.halls]);
   if(estateWorld39&&key!==estateWorld39.key&&layout399===estateWorld39.layout399&&estateWorld39.canvas.canPark399?.()){
     const view=estateWorld39;view.key=key;
     view.canvas.refreshRooms399().catch(()=>{if(estateWorld39===view){view.key='retry';view.layout399=null;home()}})
   }
   if(estateWorld39&&key!==estateWorld39.key){`)
 put('estateWorld39={key,main,art,canvas,keep:new Set(art.children)};',`estateWorld39={key,layout399,main,art,canvas,keep:new Set(art.children)};
      if(!guest391){
         const language=LANG,generation=ydOfficeGeneration383;
         state.active399={enter:enter399,park:park399,dispose:dispose399,
           valid:()=>language===LANG&&generation===ydOfficeGeneration383&&(shelved399||estateWorld39?.main.isConnected)};
         card.releaseOffice399=dispose399
      }`)
 put('   canvas.aim39();\n   root.showGuide39=guide;',`   if(canvas.returning399){canvas.returning399=false;canvas.invalidate399?.();canvas.resume399?.()}
   canvas.aim39();
   root.showGuide39=guide;`)
})
