
'use strict'
module.exports=({put,before})=>{
 // Plinth faces are baked independently from floors, standing walls and the
 // fixtures attached to them. Keep their coloured bounced light, but lower
 // the value of the exposed stone, even beside a strong point light.
 before('    R=min(255,max(0,R+.5))|0;G=min(255,max(0,G+.5))|0;B=min(255,max(0,B+.5))|0',`    if(lip){R*=.34;G*=.36;B*=.41}
`)
 put("L('Komnata', 'Room'), YD_PLAIN_NAME","L('Komnata', 'Chamber'), YD_PLAIN_NAME")
 put("LL('Komnata · poz. ','Room · Lv. ')","LL('Komnata · poz. ','Chamber · Lv. ')")
 put("(R.kind === 'hall' ? 'Corridor' : 'Room') + ' full ('","(R.kind === 'hall' ? 'Corridor' : 'Chamber') + ' full ('")
 // Match the decision made by buildTap. A carry may have acquired a level
 // or a branch and floating actors still have coordinates at the old post.
 // Move and furniture validation normally remove/reinsert a map entry. Test
 // on shallow maps so a pointer hover cannot reorder the real simulation.
 before(' function draw(g,r,map,scale){\n    if(!editing())return;',`
 function groundReach399(sx,sy){
    const src=movingKey&&fl.items.get(movingKey);
    const obj=!src&&movingObj&&fl.objects.get(movingObj);
    const carried=src||(obj&&fl.items.get(movingObj));
    const type=carried?.type||(!obj&&selected);
    if(!type||wall(type)||!(ACTIVE[type]||BUILDINGS[type]||isLoot(type)))return null;
    const raid=fl.phase==='raid';
    if(raid&&(src?raidMoveBlock(src):obj&&raidObjBlock(obj)))return null;
    if(!carried&&buyingPower392()<costOf(type))return null;
    const {x:wx,y:wy}=tapWorld(sx,sy);
    const x0=floor(wx),y0=floor(wy),k=key(x0,y0);
    if(x0<0||y0<0||x0>=WW||y0>=WH)return null;
    const direct=fl.items.get(k);
    if(direct&&direct!==carried)return null;
    if(!carried&&ITEMS[type].slot!=='object'&&fl.objects.has(k))return null;
    const items=fl.items,objects=fl.objects;
    let pos;
    try{
       if(direct)pos=[x0,y0];
       else if(src){
          fl.items=new Map(items);
          pos=moveTarget(src,wx,wy);
          if(pos&&raid&&!canMoveTo(src,pos[0],pos[1]))return null
       }else if(obj){
          if(objects.has(k))return null;
          fl.objects=new Map(objects);
          pos=objTarget(obj,wx,wy)
       }else pos=snapTile(type,wx,wy);
    }finally{fl.items=items;fl.objects=objects}
    if(!pos)return null;
    const [x,y]=pos;
    const test={...(carried||{type,lvl:1}),x,y,gx:x+.5,gy:y+.5};
    let tiles;
    if(BUILDINGS[type])tiles=roomTilesNear(x,y,99,roomOf(x,y));
    else if(isLoot(type)){
       // Nominal visibility for an ordinary hero. The optional curiosity
       // bonus belongs to that hero, not to the placed item.
       const rarity=lootLevel(test),radius=rarity===3?12:rarity===2?7:5,room=roomOf(x,y);
       tiles=[];
       const {x0,y0,x1,y1}=viewBox();
       for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){
          if((tileAt(u,v)===FLOOR||tileAt(u,v)===DOOR)&&
             (roomOf(u,v)===room||(u-x)**2+(v-y)**2<=radius**2))tiles.push([u,v])
       }
    }else tiles=areaOfRaw(test);
    return tiles.length?{x,y,mode:carried?'carry':'open',tiles}:null
 }
`)
 put(`    if(!active&&!hold&&(fl.phase!=='build'||selected||movingKey||movingObj))return;
    let over=null;
    if(touch&&touch.fl===fl&&!modalOpen&&!(gesture?.moved||gesture?.type==='pinch')){`,
 `    const ground=!active&&!!(selected||movingKey||movingObj);
    const aim=touch&&touch.fl===fl&&!modalOpen&&!(gesture?.moved||gesture?.type==='pinch')&&
       (!HALF_VIEW||splitSide(touch.x,touch.y)===HALF_VIEW.side);
    const preview=ground&&aim&&groundReach399(touch.x,touch.y);
    if(ground&&!preview&&!hold)return;
    if(!ground&&!active&&!hold&&fl.phase!=='build')return;
    let over=null;
    if(!ground&&aim){`)
 // Ground and wall choices share the very same native-pixel focus renderer.
 put(`    function focus(x,y,mode){
       const tiles=reach(h,x,y,mode);`,
 `    function focus(x,y,mode,tiles=reach(h,x,y,mode)){`)
 // Skip the pixel outlines of tiles fully outside the render target. At
 // close zoom, a relic may cover several chambers beyond the viewport.
 before('          const corners=[[u,v],[u+1,v],[u+1,v+1],[u,v+1]].map(([a,b])=>project(a,b,.025));',
 `          if(c[0]<-64||c[1]<-64||c[0]>r.W+64||c[1]>r.H+64)continue;
`)
 before(`    if(over)focus(floor(over.x),floor(over.y),state(h,floor(over.x),floor(over.y)));`,
 `    if(preview){
       try{focus(preview.x,preview.y,preview.mode,preview.tiles)}finally{g.restore()}
       return
    }
`)
}
