'use strict'
// Use the same hand and forearm angle in the actor sheet, turn blends,
// collapse layers and the spell origin. Never rotate a finished sprite.
module.exports=html=>require('./patch.cjs')(html,({put,before,span})=>{
 before('function heroEquipment(m,s,p,x,y){',`
// Draw the complete staff in a single local basis before rasterisation.
// d measures distance along the wood from the fist; w is across it.
// Keep the jewel at the existing 25-unit spell socket on every tier.
function mageStaff399(x,y,angle,t){
 const u=cos(angle),v=sin(angle),P=(d,w=0)=>[x+u*d-v*w,y+v*d+u*w];
 const b=patina397b,a=lilac;
 rod(umber,...P(-19),...P(18),3);
 // One overlapping ferrule joins the two arms to the shaft.
 line(ink,...P(16,-2),...P(16,2),3);
 for(const d of [-1,1]){
   const edge=d<0?b[3]:b[2];
   trace(ink,...P(16),...P(21,6*d),...P(28,6*d),...P(34));
   trace(edge,...P(17),...P(21,5*d),...P(28,5*d),...P(33));
   trace(b[1],...P(18),...P(21,4*d),...P(28,4*d),...P(32));
   if(t>=2||t===1&&d<0){
     const n=t>=3?9:7,L=t>=3?30:28;
     poly(ink,...P(18,2*d),...P(22,(n-1)*d),...P(L+1,n*d),...P(24,5*d));
     poly(b[2],...P(19,3*d),...P(22,(n-2)*d),...P(L,n*d),...P(23,5*d));
     line(edge,...P(18,d),...P(22,(n-2)*d));
     line(b[4],...P(22,(n-2)*d),...P(L,n*d));
   }
 }
 line(b[4],...P(28,-5),...P(32,-1));
 line(b[2],...P(13),...P(18),2);
 line(b[3],...P(13),...P(18));
 line(b[3],...P(17,-3),...P(17,3));
 line(b[4],...P(17,-2),...P(17));
 line(b[4],...P(13,-1),...P(13,1));
 if(t>=4)line(b[3],...P(32),...P(35));
 if(t>=5)for(const d of [-1,1])line(b[4],...P(28,d*5),...P(33,d*4));
 // A suspended, faceted crystal with a one-pixel highlight.
 poly(a[1],...P(18),...P(25,-3),...P(32),...P(25,3));
 poly(a[3],...P(19),...P(25,-2),...P(31),...P(25,1));
 line(a[4],...P(23),...P(29));
 box(glint,...P(25));
}
`)
 // Leave the priest's cross and the former overlord's own weapon alone.
 span(" }else if((k==='mage'||k==='priest')&&!near){","     rod(b,X,Y+2,X,Y-13,4);",` }else if((k==='mage'||k==='priest')&&!near){
   if(k==='mage'){
     mageStaff399(x,y,m.angle,t);
   }else{
     const b=patina397b,X=x+cos(m.angle)*25,Y=y+sin(m.angle)*25;
     rod(umber,x-cos(m.angle)*19,y-sin(m.angle)*19,X,Y,3);
`)
 put("function heroJoint(id,pose='idle',t=0,intent=''){","function heroJoint(id,pose='idle',t=0,intent='',sex='m'){")
 put("const m=motion(actor,pose,beat(pose,t)),x=m['fx1'],y=m['fy1'];",`const m=motion(actor,pose,beat(pose,t)),mage=id==='mage';
   const x=mage?r(m.fx1)+(sex==='f'?3:0):m.fx1,y=mage?r(m.fy1):m.fy1;`)
 put("function paintClass(stamp,id,t){","function paintClass(stamp,id,t,sex){")
 put("GHHeroes39.heroJoint(id,'attack',.349);","GHHeroes39.heroJoint(id,'attack',.349,'',sex);")
 put("if(g.sheet393)g.overlay396(t=>paintClass(t,s.id,s.t));else paintClass(g,s.id,s.t);",
     "if(g.sheet393)g.overlay396(t=>paintClass(t,s.id,s.t,s.sex));else paintClass(g,s.id,s.t,s.sex);")
})
