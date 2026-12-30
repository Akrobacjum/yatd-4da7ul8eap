'use strict'
// A board job is the same objective in both periods. Its rank describes
// the action (as in Career), independently of the size of the weekly quota,
// payout and the player's unlock tier. These labels never enter a save.
function boardArt(){
 const map={}
 function add(id,group,difficulty,icon){
    if(map[id]||!(difficulty>=1&&difficulty<=4)||!icon)throw Error('Board label '+id)
    map[id]={group,difficulty,icon}
 }
 // General jobs and pre-399 projects. In particular, IDs shared by the two
 // pools need not have the same meaning (e.g. toll, relay and banner).
 function label(group,rank,keys){
    for(const entry of keys.split(' ')){
       const [id,icon]=entry.split('=')
       add(id,group,rank,icon||id)
    }
 }
 label('defense',1,'hold=nav:defense')
 label('defense',2,'clean=nav:crystal guard=nav:monsters march=nav:defense omen_wave=g_signs')
 label('defense',3,'fifth_wave=nav:trophy boss_hunt=g_bounty')
 label('defense',4,'resolute=g_depths')
 label('torment',1,'hunt=nav:torment hours=nav:torment interest=nav:theme_pain')
 label('torment',2,'patience=nav:torment twins=nav:expedition witness=nav:roomArrow scar=nav:theme_pain')
 label('fear',1,'fear=nav:fear panic=nav:fear solitude=nav:mem_return rattle=bones')
 label('fear',2,'flight=nav:chase dread=nav:theme_dread lured=weepdoll')
 label('fear',3,'mercy=nav:fear')
 label('heart',1,'essence=nav:heart')
 label('heart',2,'meal=nav:eat')
 label('heart',3,'refill=nav:law_feast')
 label('rooms',1,'dig slide=r_ice')
 label('rooms',2,'depth=nav:map silence=r_hush mist=r_fog bog=r_swamp den=k_goblin silk=k_spider exhibition=k_gallery burial=r_crypt vault=r_vault prison=k_prison gears=r_gears directions=signpost blank=r_oblivion drafty=r_draft sauna=r_heat blackout=r_dark sentry=k_guard ogre_games=k_ogre tidy_up=k_junk')
 label('rooms',3,'arsenal=k_armory')
 label('traps',1,'springs=nav:traps spikes arrows below=trapdoor locked=cage')
 label('traps',2,'division=gate knell=bell skittles=boulder')
 label('traps',3,'melody=musicbox')
 label('monsters',1,'teeth=nav:monsters volley=archer swarm=rats smelter=slaggolem troll_work=bridgetroll')
 label('monsters',2,'frontline=goblin caltrops=sapper intercept=ogre medic=shaman rebuild=skeleton pickpocket=imp scatter=bats pack=hound banner=warlord inferno=demon toll_booth=bridgetroll gulp=jelly')
 label('monsters',3,'throw=ogre revive=lich')
 label('combos',1,'upgrades=upgrade combo=nav:combos')
 label('combos',2,'crossfire=arrows winding=goblin duet=goblin rhythm=nav:theme_combo mixed=spikes storm=stormjar shove=pushfloor reheat=slaggolem quench=flood cell_block=jailer')
 label('combos',3,'temper=goblin icebound=frostbreath')
 label('chase',1,'alarm=alarmplate')
 label('chase',2,'lockdown=returngate relay=bellkeeper')
 label('chase',3,'reclaim=nav:crystal wet_trail=tracker pursuit=tracker')
 label('supplies',1,'baited=loot snack=bait curse=lcursed')
 label('supplies',2,'toll=loot joint_effort=heavychest relocation=hoarder')
 label('oddities',2,'remembrance=gravestone bomb_lunch=gargoyle house_rules=gargoyle challenge=g_calendar')
 for(const type of 'web snare pendulum fire powder flood miasma tar bolt mimic falsedoor musicbox coffin boulder frostbreath junkheap knobless jailer'.split(' '))
    add('hit_'+type,type==='jailer'?'monsters':'traps',1,type)
 for(const type of 'portrait eyes mirror creak ghost shade siren weepdoll mourner mara'.split(' '))
    add('fear_'+type,'fear',1,type)
 label('combos',2,'react_shock=bolt react_blaze=fire react_steam=flood react_spark=bolt react_webfire=web react_cornered=cage')
 label('combos',3,'react_frost=r_ice react_seep=miasma react_detonate=powder react_outbreak=zombie react_frenzy=hound')
 // The project atlas and family metadata are shared with the V8 order list.
 const {orders,p}=require('./data.json')
 const master=new Set(['returngate','lich','skeleton_threshold'])
 const hard=new Set('stormjar shade_mara bones_mourner shaman eyes_siren hoarder k_forge k_abyssgate r_grotto lcursed_forgery'.split(' '))
 const simple=new Set('armadillo toad scribe loot2 loot3 leeches spider zombie'.split(' '))
 const conditional=new Set('shell brand ampoule knocker drummer chalice forgery k_burrow k_kiln k_vivarium k_court r_vertigo'.split(' '))
 for(const row of orders.items.filter(o=>o.period==='D')){
    const icon=row.targets[0],project=p[icon]
    const key=row.id.split('_d_')[1]
    const synergy=row.targets.length>1&&!['glass','swarm'].includes(key)
    const group=synergy?'combos':key==='returngate'?'chase':project.r===9?'supplies':
       project.kind==='M'?'monsters':project.kind==='T'?'traps':'rooms'
    const rank=row.id.startsWith('o399_15_')?
       (master.has(key)?4:hard.has(key)?3:simple.has(key)?1:2):
       (['tariff','still'].includes(key)?3:synergy||conditional.has(key)?2:1)
    add(row.id,group,rank,icon)
 }
 return map
}
module.exports=html=>require('./patch.cjs')(html,({put,before,span})=>{
 // Use the exact same integer-pixel corners as a focused wall socket.
 // Draw on the HUD at the snapped destination, even when areaOfRaw omits it.
 let fill,studs
 span('          const pts=q.corners.map(a=>towards(a,q.point,.055));','          frame(q,.085,\'#ffc455\',true,false)',s=>{
    fill=s.replace("g.fillStyle='#ffbb4758';","g.fillStyle=tint;")
    return "          socketFill(q,'#ffbb4758');\n"
 })
 span('          if(lit){\n             for(let i=0;i<4;i++){\n                g.fillStyle=coal;','          frame(q,.1,coal,lit,!free&&!lit);',s=>{
    studs=s.slice(s.indexOf('             for'),s.lastIndexOf('          }')).replace("free?'#fff5ce':color",'tint')
    return "          if(lit)socketStuds(q,free?'#fff5ce':color);\n"
 })
 before('    function focus(x,y,mode,tiles=reach(h,x,y,mode)){',`    function socketFill(q,tint){
${fill}    }
    function socketStuds(q,tint){
${studs}    }
    function groundSocket399({x,y,mode}){
       const point=project(x+.5,y+.5,.025);
       const corners=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(([u,v])=>project(u,v,.025));
       const q={point,corners},carry=mode==='carry',tint=carry?frost:'#fff5ce';
       g.globalAlpha=1;
       socketFill(q,carry?'#948bff73':'#ffb43873');
       socketStuds(q,tint);
       frame(q,.1,coal,true,false);
       frame(q,.15,tint,true,false);
       dot(point[0]-3,point[1]-3,7);
       g.fillStyle=coal;dot(point[0]-2,point[1]-2,5);
       g.fillStyle=tint;dot(point[0]-1,point[1]-1,3)
    }
`)
 put('       for(const [u,v] of tiles){\n          const c=project(u+.5,v+.5,.025);',`       for(const [u,v] of tiles){
          if(preview&&u===x&&v===y)continue;
          const c=project(u+.5,v+.5,.025);`)
 put('try{focus(preview.x,preview.y,preview.mode,preview.tiles)}','try{focus(preview.x,preview.y,preview.mode,preview.tiles);groundSocket399(preview)}')
 // Share the rank, icon, category and localized labels with Career.
 // Bonus and unclaimed-reward summary rows are deliberately left alone.
 put('function careerIcon39(q){','const boardArt399='+JSON.stringify(boardArt())+';\nfunction careerIcon39(q,art){')
 put('  const key=careerArt39[base]||base;','  const key=art||careerArt39[base]||base;')
 put('        if(!interval){\n          line.dataset.career=q.id;',`        {
          if(interval)line.dataset.contract=q.id;
          else line.dataset.career=q.id;
          const info=interval?boardArt399[q.id]:q;`)
 span("          sign.append(careerIcon39(q));","          line.append(sign,rank);",s=>s
    .replace('careerIcon39(q)','careerIcon39(q,interval&&info.icon)').replaceAll('q.group','info.group')
    .replaceAll('q.difficulty','info.difficulty').replace('if(!section)','if(interval||!section)'))
 // Keep the career rail in the same position relative to a short or tall
 // title. In tight layouts, use the whole row for instructions and progress.
 put('.of-quest.of-ready:not([data-career]){padding-left:6px}', '.of-quest.of-ready:not([data-career],[data-contract]){padding-left:6px}')
 before('#card .of-contracts #of-page-help .yd-pixel{width:24px;height:24px}',`
#card .of-contracts .of-board [data-contract]{
 grid-template-columns:36px minmax(0,1fr);column-gap:8px
}
#card .of-contracts .of-board [data-contract]>.of-career-icon{
 position:static;grid-column:1;grid-row:1/3;align-self:center;justify-self:center
}
#card .of-contracts .of-board [data-contract]>:not(.of-career-icon){grid-column:2;min-width:0}
#card .of-contracts .of-board [data-contract]>.of-rank>span{flex:none}
#card .of-contracts .of-board [data-contract]>.of-row>.of-swap-actions{flex:none}
#card .of-contracts .of-board[data-fit~=tight] [data-contract]>.of-rank{margin-bottom:1px}
#card .of-contracts .of-board[data-fit~=tight] [data-contract]>:is(.of-row+.of-row,.of-strip){grid-column:1/-1}
#card .of-contracts .of-board[data-fit~=least]{overflow-y:auto;touch-action:pan-y}
@media(max-height:430px),(max-width:380px){
 #card .of-contracts .of-board [data-contract]{grid-template-columns:29px minmax(0,1fr);column-gap:5px}
}
`)
})
