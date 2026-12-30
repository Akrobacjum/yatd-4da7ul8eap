
const V8creatures399=(()=>{
  // Each V8 rig owns its pixel brushes, so simultaneous combatants and office
  // visitors never replace another rig's palette. Clocks are sampled by the
  // current simulation phase. Nothing here supplies damage or advances time.
  const sculpt13=cfg=>{
'use strict';
const {limb396:limb,R,S,C,PI,abs,max,min,ramp,ink,black,glint,jade,shade,iron,gold,bone,wood,red,sat,mix,ease,wave,at,dot,line,path,poly,stamp,rivet,disk,capsule,raster}=CreaturePixels39();
const ash=ramp('13131c 23212c 3c3942 675861 9c8276'),
 coil=ramp('1b1416 462b25 86513d c08a5e e8bb7b'),
 pearl=ramp('181820 423440 88635b d3ad85 fbe2b8'),
 slag=ramp('291323 73212b c53d1f ff8232 ffd669 fff5c6'),
 lake=ramp('141725 18313b 26616a 57a895 a9d5b3 d9f1d8'),
 ice=ramp('151826 29394e 4e8096 83bfd2 ccf3ef'),
 moss=ramp('11191b 263333 46594a 818c58 c2bb75 ebd991'),
 grape=ramp('130f1b 281c31 513048 915264 c89693'),
 brass=ramp('1b1216 523025 955337 d29254 ebc784'),
 verd=ramp('17131b 29282c 405354 788d81 b1b8a7');
const step=(u,a,b,c,d)=>wave(u,a,b)-wave(u,c,d),pulse=(u,a,b,c)=>step(u,a,b,b,c);
const cap=(p,x,y,r,s=r,h=0)=>{r=R(r);s=R(s);disk(ink,x,y,r+1,s+1);disk(p[1],x,y,r,s);if(r>1&&s>1)disk(p[2],x+1,y-1,r-1,s-1);if(r>2&&s>2){disk(p[3],x+R(r*.24),y-R(s*.41),R(r*.62),R(s*.43));line(p[4],x+1,y-s,x+R(r*.55),y-s+1,h?2:1)}};
function facet(p,x,y,w,h,dx=0){
 const X=x+dx;poly(ink,x-w,y-h*.26,x-w*.45,y-h,X+w*.64,y-h+1,X+w,y-h*.35,X+w*.9,y+h*.54,X+1,y+h,x-w,y+h*.45);
 poly(p[1],x-w+1,y-h*.24,x-w*.38,y-h+1,X+w*.63,y-h+2,X+w-1,y-h*.35,X+w*.85-1,y+h*.45,X+1,y+h-1,x-w+1,y+h*.38);
 poly(p[2],x-w*.65,y-h*.22,x-w*.38,y-h+1,X+w*.63,y-h+2,X+w-1,y-h*.35,X+w*.53,y+h*.23,X-1,y+h*.4,x-w*.55,y+h*.15);
 poly(p[3],x-1,y-h+1,X+w*.64,y-h+2,X+w-1,y-h*.33,X+w*.52,y,X+1,y-1,x-w*.3,y-h*.5);
 line(p[4],X+w*.2,y-h+1,X+w*.66,y-h+2)
}
function prong(p,x,y,w,u,v){
 poly(ink,x-w-1,y,x+w+1,y+1,u,v);poly(p[1],x-w,y,x+w,y,u,v);poly(p[3],x,y,x+w,y,u,v);line(p[4],x+w,y-2,u,v)
}
function join(p,x,y,a,b,r=3,s=2){limb(p,x,y,a,b,r,s,.23)}
function metal(p,x,y,w,h){poly(ink,x-w-1,y-h,x-w+1,y-h-2,x+w,y-h-2,x+w+1,y-h,x+w,y+h,x+1,y+h+2,x-w,y+h);
 poly(p[1],x-w,y-h,x+w,y-h-1,x+w-1,y+h-1,x,y+h+1,x-w+1,y+h-1);
 poly(p[2],x-2,y-h,x+w,y-h-1,x+w-1,y+h-1,x,y+h,x-3,y+h-1);
 path(p[3],x-w,y-h,x+1,y-h+1,x+w,y-h-1);line(p[3],x+w-2,y-h,x+w-2,y+h-2);line(p[4],x+1,y-h+1,x+min(4,w),y-h);dot(p[4],x+w-2,y-h,1,2)}
function pair(x,y,dist,m,large=false){
 const r=large?3:2;
 for(let far of [1,0]){const xx=x+far*dist,l=far?r-1:r;disk(ink,xx,y,l+1,r);if(m.blink){line(bone[2],xx-l,y,xx+l,y);continue}
 disk(slag[3],xx,y,l,r-1);dot(slag[4],xx-l+1,y-1,l+1,2);dot(ink,xx+1,y-r+1,1,2*r-1);dot(glint,xx,y-1);line(ink,xx-l-1,y-r+far,xx+l+1,y-r+1-far)}
}
function shape(m,fn,x,y){at(x,y);fn(m);at()}
function toe(p,x,y,r,far=false){
 poly(ink,x-r,y-3,x+1,y-5,x+r+3,y-2,x+r+3,y+1,x-r,y+1);poly(p[far?1:2],x-r+1,y-3,x,y-4,x+r+2,y-2,x+r+2,y,x-r+1,y);
 for(let i=0;i<3;i++){let q=x+r+2-3*i;line(ink,q-2,y-2,q,y);dot(far?bone[2]:bone[3],q,y-1,2);dot(bone[4],q,y-2)}
}
function walkLeg(m,p,j,near,reach,x0,y0,knee=0,rf=4){
 const phase=m.walkT+((j>0)!==near?PI:0),foot=x0+j*reach+R(m.walk*8*C(phase)),lift=R(m.walk*max(0,S(phase))*6);
 const fy=(near?-1:-5)-lift,kx=(foot+x0)*.5+knee+j*(near?-2:3),ky=(fy+y0)*.5+(near?-3:-2);
 limb(p,x0,y0,kx,ky,rf,rf-.6,.6);limb(p,kx,ky,foot,fy-2,rf-1,rf-2,.35);toe(p,foot,fy,3,!near);return [kx,ky,foot,fy]
}
function timing(t,action,u,tier,branch,hit){
 const walk=action==='walk'?1:0,walkT=t*PI*2,live=+(action==='attack'||action==='miss'),recoiling=action==='recoil';
 const cut=action==='interrupt', a=cut?u*(1-wave(u,.29,.45)):live?u:0,push=pulse(a,.39,.505,.72),wind=step(a,.15,.39,.395,.5),back=pulse(a,.525,.627,.835),rise=pulse(a,.624,.762,.94);
 const hurt=recoiling||cut?pulse(u,.264,.353,.74):0,bob=R(S(t*PI)*1.12+walk*(abs(S(walkT))*3-1)),lean=walk*R(2*S(walkT)),II=tier>=2,A=tier===3&&branch==='A',B=tier===3&&branch==='B';
 return {t,u:a,time:u,walk,walkT,live,hit,action,tier,II,A,B,push,wind,back,rise,hurt,bob,lean,blink:abs((t%2)-1.75)<.065||hurt>.75,die:0}
}
function move(id,m){const {u,t,hurt,bob,lean,push,wind,back,rise,walkT,walk,A,B}=m;
 const recoil=R(5*hurt),shoulder=4*push-4*wind-recoil-3*back;
 const x=R(shoulder+lean),y=R(-bob+3*wind-3*push+3*back+2*hurt);
 m.x=x;m.y=y;m.lag=S(PI*t-.94);
 if(id==='armadillo'){m.roll=step(u,.055,.204,.543,.688);m.burst=(B?.28:1)*pulse(u,.595,.69,.897);m.x=R(lean-6*m.roll+9*m.burst-4*hurt);m.y=R(-bob+2*hurt)}
 if(id==='charcoal'){m.load=pulse(u,.065,.149,.293);m.hip=step(u,.30,.454,.54,.79);m.chop=step(u,.424,.556,.604,.84);m.x=R(-wind*5+lean+7*m.hip-5*hurt);m.y=R(-bob+4*wind+4*m.load-3*m.chop+3*back+4*hurt)}
 if(id==='scribe'){m.write=step(u,.16,.29,.45,.55);m.seal=step(u,.47,.585,.689,.84);m.y=R(-bob+3*m.write+4*m.seal+2*hurt)}
 if(id==='homunculus'){m.swing=step(u,B?.31:.36,B?.453:.509,.56,.792);m.x=R(lean+7*m.swing-6*wind-6*hurt);m.y=R(-bob+4*wind-3*m.swing+3*back+3*hurt)}
}

// Time marks are in displayed frames at 30 Hz, sampled on half-frames. Pose parameters are independent of playback speed.
const times11={};
const choreography11=(id,rank=0)=>{
 const key=id+rank;if(times11[key])return times11[key];
 const fast=rank===3;
 const score={
  salamander:[72,31,.687,[[5,.075],[16,.334],[19,.38],[23,.47],[25,.516],[28,.60],[31,.687],[33,.71],[42,.81],[59,.954]]],
  toad:[90,38,.687,[[7,.075],[20,.35],[23,.406],[27,.47],[30,.532],[38,.687],[40,.708],[48,.78],[53,.8],[63,.89],[75,.955]]],
  scribe:[72,31,.585,[[5,.14],[14,.276],[21,.377],[25,.454],[27,.495],[31,.585],[33,.594],[39,.675],[52,.82],[61,.93]]],
  charcoal:[72,32,.56,[[5,.078],[10,.15],[16,.264],[23,.377],[26,.437],[28,.47],[32,.56],[34,.563],[40,.647],[54,.817],[61,.929]]],
  homunculus:fast?[84,23,.453,[[8,.074],[12,.151],[18,.293],[20,.363],[23,.453],[24,.458],[30,.576],[42,.77],[58,.921]]]:
    [84,26,.509,[[8,.074],[15,.15],[19,.29],[22,.419],[26,.509],[28,.512],[35,.612],[48,.792],[62,.935]]],
  hound:[60,23,.502,[[5,.08],[11,.199],[14,.29],[16,.345],[19,.413],[21,.454],[23,.502],[24,.508],[28,.568],[34,.636],[45,.833],[53,.946]]],
  armadillo:[90,62,.688,[[4,.073],[11,.204],[31,.355],[53,.543],[56,.584],[58,.613],[62,.688],[64,.695],[69,.779],[81,.942]]]
 };
 const [n,h,k,keys]=score[id],stops=[[0,0],...keys,[n,1]];
 const velocity=stops.slice(1).map(([b,v],i)=>(v-stops[i][1])/(b-stops[i][0]));
 const tangent=stops.map((_,i)=>i===0||i===velocity.length?0:2*velocity[i-1]*velocity[i]/(velocity[i-1]+velocity[i]));
 function clock(f){
  f=min(n,max(0,f));let j=1;while(j<stops.length-1&&stops[j][0]<f)j++;
  const [a,u]=stops[j-1],[b,v]=stops[j];
  const s=(f-a)/(b-a);return mix(u,v,ease(s))+(b-a)*s*(1-s)*((1-s)*tangent[j-1]-s*tangent[j])
 }
 const frames=Array.from({length:2*n+1},(_,i)=>clock(i/2));
 if(frames[2*h]!==k||frames.some((v,i)=>i&&v<frames[i-1]))throw new Error('Zaburzony przebieg ataku '+id+' '+rank);
 return times11[key]={n:2*n,h:2*h,k,clock:f=>frames[R(f)]}
};
function interrupted11(frame,n){
 const f=frame/n;
 if(f<.27)return .269*ease(f/.27);
 if(f<.34)return .269+(.365-.269)*((f-.27)/.07);
 return .365+.635*(f-.34)/.66
}


// R03 anatomical stride and supported leg solver from the game. Skin is painted separately.
const feral10=(()=>{
const period=.48,stride=98,stance=.28;
const travel=t=>R(t/period*stride);
function pose(t,action,u,tier,branch,hit){
 const a=t*PI*2/2,g=t*PI*2/period;
 const go=(id,l,r)=>action===id?wave(u,l,r):0;
 const arc=(id,l,r,h,b)=>go(id,l,r)*(1-go(id,h,b));
 const run=action==='sprint'?1:arc('walk',0,.12,.87,1),recoil=arc('hurt',0,.092,.18,.84),duck=arc('dodge',0,.115,.39,.83);

 const load=arc('attack',.112,.307,.356,.458),leap=arc('attack',.345,.446,.452,.536);
 const bite=arc('attack',.375,.5,.518,.712),late=arc('attack',.486,.558,.567,.709);
 const settle=arc('attack',.625,.738,.748,.964),snatch=arc('attack',.413,.49,.5,.57);
 const pre=arc('attack',.015,.096,.112,.216);
 const howl=arc('guard',0,.27,.69,.97);
 const high=tier===3,pack=high&&branch!=='B',blaze=high&&branch==='B';
 // Sudden recoil, airborne rotation, two offset impacts, rebound and skid.
 const kick=arc('fall',0,.134,.218,.44),slide=go('fall',.038,.539);
 const fall=action==='fall'?sat((u-.196)/.288)**2:0;
 const rump=action==='fall'?sat((u-.253)/.295)**2:0;
 const bounce=arc('fall',.484,.548,.563,.697),rearBounce=arc('fall',.548,.594,.615,.732);
 const skid=go('fall',.48,.678),roll=go('fall',.222,.536),die=go('fall',.775,1);
 const up=run*3.1*C(2*g+1.6),reach=run*C(g-2.59);

 // Hips push before the sternum, the snout reaches last. Impact travels back into the hips.
 const breath=1.21*S(a),stride=run*C(g-1.42),tierLift=(pack?5:tier>=2?3:0)*(1-bite);
 const x=R(-5*load+6*bite+2*leap-6*recoil-6*duck-15*slide-5*skid-2*settle);
 const y=-35+breath+up+3*run-9*leap+5*duck;
 const rx=R(x-21-3*reach+3*load+2*duck+4*leap+3*late-2*bite);
 const ry=R(mix(y+2+4*load+4*stride-12*kick-3*bite+3*late-2*settle,-11,rump)-4*rearBounce);
 const tx=R(x+9+2*reach-3*load+4*bite+2*roll+2*pre);
 const ty=R(mix(y-1+1.3*S(a+.61)-4*stride-2*leap+10*load+8*late-4*howl+4*duck-4*recoil-17*kick-2*pre-2*settle-tierLift,-13,fall)-7*bounce);
 const hx=R(tx+18+2*snatch+run-4*howl-3*recoil+6*roll-4*kick-2*load+2*late);
 const hy=R(mix(ty-9+5*bite+1.2*S(a+1.1)+run*2*C(g-.9)+4*load+7*snatch-10*howl-6*kick-2*pre-3*settle,-10,fall)-6*bounce);
 const gape=arc('attack',.317,.447,.465,.511)+(blaze?.57:.21)*arc('attack',.519,.567,.608,.734)+.95*howl+.65*recoil+.74*kick;
 const shift=R(5*load-max(37*bite+14*late,blaze?46*arc('attack',.32,.49,.82,.958):0)+14*slide);
 return {action,t,u,hit,a,g,run,recoil,duck,load,leap,bite,late,howl,gape,settle,snatch,pre,high,tier,pack,blaze,fall,rump,bounce,rearBounce,kick,slide,skid,roll,die,x,y,tx,ty,hx,hy,rx,ry,shift}
}
const fore=[[0,-.5*stance*stride,0],[.12,-20,-6],[.26,-18,-13],[.44,-10,-20],[.62,5,-18],[.79,18,-12],[.92,19,-6],[1,.5*stance*stride,0]];
const hind=[[0,-.5*stance*stride,0],[.14,-23,-7],[.29,-26,-13],[.45,-17,-17],[.62,2,-14],[.8,16,-10],[.93,18,-4],[1,.5*stance*stride,0]];
function gait(t,front,near){
 const delay=front?(near?.44:.528):(near?.082:0);
 const start=Math.floor(t/period-delay)+delay,phase=t/period-start;
 const mid=front?14:-18,ground=near?0:-2;
 if(phase<=stance){
   const anchor=R(mid+.5*stance*stride+start*stride);
   return {x:anchor-travel(t),y:ground,support:true,phase}
 }
 const f=(phase-stance)/(1-stance),keys=front?fore:hind;
 const i=max(1,keys.findIndex(([k])=>f<=k));
 const [l,x,y]=keys[i-1],[r,u,v]=keys[i],k=(f-l)/(r-l);
 return {x:mid+mix(x,u,k),y:ground+mix(y,v,k),support:false,phase}
}
function legPose(m,front,near){
 const {run,rx,ry,tx,ty,leap,load,bite,late,duck,fall,rump,kick,roll,t,x:root}=m;
 const ph=gait(t,front,near);
 const x=front?tx+(near?0:4):rx+(near?0:3),y=front?ty+1:ry;

 const home=front?(near?9:23):(near?-31:-14),first=front?fall:rump;
 const landX=root+(front?(near?28:20):(near?-34:-23));
 const flail=front?m.bounce:m.rearBounce;
 const u=m.action==='attack'?m.u:0;
 const j=near?0:.03;
 const reach=front?step(u,.342+j,.477+j,.65+j,.81+j):step(u,.399+j,.536+j,.598+j,.82+j);
 const liftOff=front?pulse(u,.331+j,.443+j,.526+j):pulse(u,.403+j,.481+j,.571+j);
 const recover=front?pulse(u,.634+j,.728+j,.826+j):pulse(u,.602+j,.729+j,.835+j);
 const fx=R(mix(mix(home,ph.x,run)+(front?(near?21:10):4)*reach+(front?6:-9)*liftOff-4*duck+kick*(front?11:5),landX,roll));
 const fy=R(mix(mix(near?0:-4,ph.y,run)-(front?18:9)*liftOff-5*recover-(front?25:16)*kick-14*roll,near?-2:-8,first)-9*flail);
 const lift=run*max(0,(-ph.y-2)/18)+liftOff+.54*recover;
 // Fold into the limbs on landing. A foot stays planted during the anticipation.
 const bend=Math.sqrt(max(0,1-((fy-y)**2+(fx-x)**2)/1700));
 const kx=R(mix(mix(x,fx,.34)+(front?-6:10)*bend+(front?3:1)*lift+(front?-2:1)*load,x+(front?2:10),roll));
 const ky=R(mix(mix(y,fy,front?.39:.35)+2*lift,near?-7:-13,first)-6*flail);
 const hx=R(mix(front?fx-3-3*lift:mix(kx,fx,.84)-4-5*bend-3*lift,fx+(front?-6:7),roll));
 const hy=R(mix(fy-(front?7:10)-(front?2:-2)*lift,fy-2,first));
 return {x,y,kx,ky,hx,hy,fx,fy,support:ph.support}
}

return {pose,legPose}})();


// Flesh, guard hairs and undercoat share one hindquarter anchor. No plating, rivets or collar.
// Round the transition between muscle groups while retaining a crisp one-pixel silhouette.
function flesh13(c,...points){
 const pts=[],n=points.length;
 for(let i=0;i<n;i+=2){
  const x=points[i],y=points[i+1],a=(x+points[(i+n-2)%n])*.5,b=(y+points[(i+n-1)%n])*.5,u=(x+points[(i+2)%n])*.5,v=(y+points[(i+3)%n])*.5;
  pts.push(a,b,(a+2*x+u)*.25,(b+2*y+v)*.25)
 }
 poly(c,...pts)
}
function bow13(c,x,y,u,v,a,b,thick=1){
 const n=max(2,min(9,Math.ceil((abs(x-u)+abs(y-v)+abs(a-u)+abs(b-v))/4)));
 let px=x,py=y;
 for(let i=1;i<=n;i++){
  const t=i/n,h=1-t,X=R(x*h*h+2*u*h*t+a*t*t),Y=R(y*h*h+2*v*h*t+b*t*t);line(c,px,py,X,Y,thick);px=X;py=Y
 }
}
function arcTuft13(p,x,y,X,Y,r,bend,k=0){
 const len=Math.hypot(X-x,Y-y)||1,mx=(Y-y)/len,my=(x-X)/len;
 const sx=(t,w)=>x+t*(X-x)+mx*(4*bend*t*(1-t)+r*w),sy=(t,w)=>y+t*(Y-y)+my*(4*bend*t*(1-t)+r*w);
 const lit=mx-my>=0?1:-1;
 const coat=(c,a,b)=>poly(c,sx(0,a),sy(0,a),sx(.34,a*.92),sy(.34,a*.92),sx(.69,a*.52),sy(.69,a*.52),X,Y,sx(.69,b*.52),sy(.69,b*.52),sx(.34,b*.92),sy(.34,b*.92),sx(0,b),sy(0,b));
 coat(p[1],-1,1);coat(p[2],-lit*.58,lit*.96);coat(p[3],lit*.15,lit*.93);
 if(k>0)bow13(p[4],sx(.21,lit*.72),sy(.21,lit*.72),sx(.52,lit*.5)+mx*bend*.31,sy(.52,lit*.5)+my*bend*.31,sx(.89,lit*.11),sy(.89,lit*.11));
 if(k>1){line(p[5],sx(.45,.5*lit),sy(.45,.5*lit),sx(.58,.42*lit),sy(.58,.42*lit));line(p[2],sx(.38,lit*.25),sy(.38,lit*.25),sx(.62,.27*lit),sy(.62,.27*lit))}
}
function pearl13(p,x,y,r=2,lit=1){
 disk(p[1],x,y,r,r-1);disk(p[2],x,y-1,r-1,r-1);
 line(p[lit+2],x-r+1,y-1,x+1,y-r);dot(p[lit+3],x,y-r)
}


const wolf10=ramp('121018 201927 412e37 754941 ae6b48 e2a564');
const mane10=ramp('100d18 261521 56212d 9b3327 d6602f ffaa59');
const frost10=ramp('17131c 2e2534 584551 8d7171 c4a58c ffdfb1');
const fire10=ramp('331024 6d1721 b53221 f56328 ffa643 fff09c');
function tuft10(p,x,y,u,v,r,k=0){
 const len=Math.hypot(u-x,v-y)||1,a=(v-y)*r/len,b=(x-u)*r/len;
 poly(p[1],x+a,y+b,x-a,y-b,u,v);
 poly(p[2],x+a*.6,y+b*.6,x-a,y-b,u,v);
 line(p[3+k],x-a*.8,y-b*.8,u,v)
}

const smoke11=ramp('13101e 211827 34232f 61404a 9f5145 e57745');
const soot11=ramp('141318 24212d 3e3646 686072 a99792 e5d4bd');
const coat11=s=>s.pack?soot11:s.blaze?smoke11:wolf10;
function dogFoot10(s,front,near){
 let {x,y,kx,ky,hx,hy,fx,fy}=feral10.legPose(s,front,near);
 let p=coat11(s),r=s.tier===1?0:s.pack?2:1,guard=s.pack?frost10:s.blaze?fire10:s.tier===2?mane10:p;
 if(near){
  limb(p,x,y,kx,ky,front?7+r:9+r,front?4.5:5.5,1.3,2);
  limb(p,kx,ky,hx,hy,4.5+.38*r,3.2+.22*r,.53,2);
  limb(p,hx,hy,fx,fy-3,3.1,2.4,.15,3);
  if(front){
   poly(p[2],x-7,y+1,x+6,y-4,kx+3,ky-4,kx+2,ky+1,kx-4,ky-1);
   poly(p[3],x-2,y-6,x+4,y-6,x+5,y+2,kx+1,ky-3,x-2,y+2);
   path(p[4],x+4,y-4,x+4,y+2,kx+2,ky-4);
   tuft10(p,x-5,y+2,kx-7,ky+2,3);
   
   path(p[1],kx,ky-3,kx+1,ky,hx-1,hy-2);
   path(p[3],x-5,y+3,x-3,y+1,x,y+5,kx,ky-3);
   line(p[4],x+1,y+1,x+2,y+5);dot(p[5],x+1,y+1,2);
   tuft10(p,kx-3,ky-1,kx-6,ky+5,2);
   if(r){
    tuft10(guard,kx-2,ky+1,kx-5,ky+10,3);
    line(guard[4],kx+1,ky+2,hx,hy-2)
   }
  }else{
   poly(p[2],x-9,y-4,x-2,y-8,x+6,y-5,kx+3,ky-3,kx+1,ky+2,kx-6,ky-1,x-9,y+7);
   poly(p[3],x-6,y-5,x-2,y-9,x+5,y-6,kx+3,ky-5,kx-1,ky-5,x-3,y+1);
   path(p[4],x-5,y-7,x,y-9,x+4,y-7,kx+2,ky-5);
   path(p[1],x-6,y-1,x-1,y+1,kx,ky-1,hx-2,hy);
   tuft10(p,x-6,y+4,x-9,ky,3);
   
   tuft10(p,x-3,y+6,x-5,ky+2,2);
   path(p[3],x-6,y+3,x-1,y+5,kx-1,ky-2);
   path(p[2],x-6,y-2,x-3,y-3,x+3,y-1,kx,ky-5);
   line(p[4],x+2,y-3,kx,ky-6);dot(p[5],x,y-8,2);
   if(r){
    tuft10(guard,x-6,y+5,x-12-r,ky,4,0);tuft10(guard,x-5,y+7,x-9,ky+5,3);
    path(guard[3],x-8,y-6,x-3,y-5,x-4,y-8,x+4,y-4);
    line(guard[4],x-3,y-7,x+2,y-5)
   }
  }
  flesh13(p[2],kx-3,ky-3,kx+4,ky-3,kx+4,ky+2,hx+1,hy-1,hx-2,hy+2,hx-3,hy-3);
  bow13(p[3],kx+1,ky-2,mix(kx,hx,.34)+2,mix(ky,hy,.34),hx+1,hy);
  bow13(p[4],hx+2,hy-1,hx+2,hy+1,fx+1,fy-6);
  line(p[3],hx-2,hy-1,hx+1,hy+2);
  if(!front){
    flesh13(p[2],x-10,y-2,x-8,y-9,x+5,y-7,kx+4,ky-3,kx,ky+2,kx-9,ky-2,x-10,y+5);
    flesh13(p[3],x-7,y-4,x-2,y-9,x+6,y-7,kx+3,ky-3,kx-2,ky-5,x-3,y-1);
    bow13(p[4],x-7,y-5,x-2,y-12,x+5,y-6);
    bow13(p[1],x-7,y,x+1,y+1,kx,ky-2);
    bow13(p[4],x+1,y-6,x+6,y-4,kx+1,ky-5);
    bow13(p[3],x-8,y+1,x-4,y+4,kx-4,ky-3);
    for(let i=0;i<4;i++)arcTuft13(p,x-7+i*2,y+3+i,x-11+i*2,y+9+i,3,.8,i%2);
    bow13(p[2],x-9,y+2,x+4,y-5,kx,ky-2,2);
    bow13(p[3],x-7,y+3,x+3,y-7,kx+1,ky-4);
    bow13(p[4],x+4,y-6,kx,ky-6,kx+2,ky-3);
    bow13(p[3],kx+1,ky+1,mix(kx,hx,.34)-1,mix(ky,hy,.34),hx,hy);
    bow13(p[4],x-6,y-6,x-3,y-4,x-2,y-6);
    dot(p[5],x-2,y-8,3);dot(p[4],x+2,y-6,2)
  }else{
    bow13(p[3],x+4,y-5,x-6,y+1,kx+1,ky-5);
    bow13(p[4],x+3,y-5,x+6,y+2,kx+2,ky-4);
    bow13(p[1],x-6,y+1,x-3,y+5,kx-2,ky-1);
    for(let i=0;i<3;i++)arcTuft13(p,kx-3,ky+i*3,kx-8+i,ky+6+i*3,2,1,1)
  }
  path(p[2],kx-1,ky-1,kx+1,ky,hx,hy,fx,fy-2);


  path(p[4],kx+2,ky,hx+2,hy-1,fx+1,fy-4);
  line(guard[3],hx,hy,fx,fy-3);
  line(fire10[2],fx-1,fy-4,fx+1,fy-3);
 }else{
  capsule(p[1],x,y,kx,ky,front?5:7);capsule(p[1],kx,ky,hx,hy,3);capsule(p[1],hx,hy,fx,fy-2,2);
  disk(p[1],kx,ky,4);disk(p[1],hx,hy,2);
  path(p[2],x+4,y,kx+3,ky,hx+2,hy,fx+2,fy-2);
 }

 const z=near?2:1;
 poly(p[z],fx-4,fy-3,fx-1,fy-6,fx+3,fy-5,fx+7,fy-2,fx+8,fy,fx-4,fy);
 if(near){
  path(p[3],fx-3,fy-4,fx+2,fy-5,fx+4,fy-3,fx+6,fy-2);
  if(s.blaze)path(fire10[3],hx-2,hy-2,hx+1,hy,fx,fy-4,fx+3,fy-3);
  if(s.pack)line(frost10[4],fx,fy-5,fx+3,fy-4)
 }
 for(let i=0;i<3;i++){
  const tx=fx+6-i*3;
  dot(p[1],tx-1,fy-2,3,2);line(ink,tx-1,fy-2,tx-2,fy);
  dot(near?guard[3]:p[2],tx-1,fy-3,2);
  line(near?bone[3]:bone[1],tx,fy-2,tx+1,fy-1);if(near)dot(bone[4],tx+1,fy-1)
 }
}
function flame11(x,y,X,Y,r,t,q=0){
 const p=fire10,phase=t*PI*3-q;
 const a=R(mix(x,X,.46)+S(phase)*r*.35),b=R(mix(y,Y,.54)+C(phase)*r*.35);
 const c=R(mix(x,X,.76)+C(phase-.85)*r*.71),d=R(mix(y,Y,.76)+S(phase-.71)*r*.45);
 poly(p[1],x-r,y,a-r,b,c-2,d,X,Y,c+3,d,a+r,b,x+r,y);
 poly(p[2],x-r+2,y,a-r+1,b,c-1,d,X,Y,c+2,d,a+r-1,b,x+r-1,y);
 poly(p[3],x-r+2,y,a-r+2,b,c,d,X,Y,c+1,d,a+r-2,b,x+r-1,y);
 poly(p[4],x-r*.52,y,a-r*.4,b,c,d,a+r*.3,b,x+r*.55,y);
 path(p[4],a-r*.35,b,c,d,X,Y);
 line(p[5],x,y,a,b+2,2)
}

function canineTail10(s){
 const {rx,ry,a,g,run,late,howl,leap,t,pack,blaze,tier,load}=s;
 const pts=[],fur=blaze?mane10:pack?frost10:tier>1?mane10:wolf10;
 const u=s.action==='attack'?s.u:0;
 for(let j=0;j<=22;j++){
  const q=j/22,v=u-.149*q;
  const extension=step(v,.315,.441,.557,.761),follow=pulse(v,.507,.645,.827);
  const x=R(rx-5-(tier===1?31:36)*q+4*S(PI*q)+4*run*q+5*leap*q+(pack?11:blaze?6:0)*q*q);
  const y=R(ry-6-q*(5+14*howl+9*extension-7*load+6*S(a-2*q)-3*run*C(g-1.6*q))-7*S(q*PI)+q*q*((pack?-19:blaze?-9:tier===2?22:10)+9*follow+5*S(t*PI-3*q)));
  const w=2+S(PI*q)*(tier===1?3:tier===2?5:7)-1.4*q;
  pts.push([x,y,w])
 }
 if(blaze){
  for(let i=7;i<=20;i+=3){
   const [x,y,w]=pts[i],amp=S(PI*t*3-i*.49);
   flame11(x,y,x-9+3*amp,y-14-i*.4+3*amp,w*.72+2,t,i*.43)
  }
 }
 ribbon10(fur,pts);
 for(let i of [3,7,10,14,18]){
  let [x,y,w]=pts[i],dx=pack?-7:-5;
  let p=i<7?coat11(s):fur;
  arcTuft13(p,x+2,y+2,x+dx-1,y+w+3,w*.65,1.2,1);arcTuft13(p,x+1,y,x+dx-4,y-w*.62,w*.59,1.5,2);
  line(p[4],x,y-w*.78,x-4,y-w*.67);
  if(tier>1){
   tuft10(p,x,y+1,x-7,y+3,w*.5,1);
   line(p[3],x+1,y-2,x-4,y-3)
  }
 }
 if(blaze)for(let i=6;i<19;i+=3){
  let [x,y,w]=pts[i];
  path(fire10[3],x+1,y+2,x-3,y-3,x-5,y-2,x-8,y-6);
  line(fire10[4],x-2,y-2,x-5,y-5)
 }
}
// Each lock is attached high on the shoulder. Its root, belly and tip have separate delays.
// Guard hairs flow from the nape, the flank has a second coarser coat.
function dogMane10(s){
 const {tx,ty,hx,hy,pack,blaze,tier,late,howl,leap,load,run,g,t}=s,p=pack?frost10:tier>1?mane10:wolf10;
 const x=tx+3,y=ty-5,u=s.action==='attack'?s.u:0;
 const high=pack?19:blaze?13:tier===2?14:3;
 flesh13(p[1],x-19,y+1,x-10,y-12,hx-6,hy-13,hx+3,hy+4,x+4,y+22,x-7,y+16);
 flesh13(p[2],x-18,y+2,x-8,y-10,hx-4,hy-10,hx+2,hy+3,x+4,y+17,x+1,y+12,x-4,y+14);
 const locks=[[-7,4],[-7,0],[-5,4],[-3,-3],[-1,3],[1,1],[1,-3],[2,2],[0,-1],[0,4],[1,0]];
 for(let j=0;j<locks.length;j++){
  const q=j/(locks.length-1),u0=u-(1-q)*.087,unfurl=pulse(u0,.334,.464,.579),bounce=pulse(u0,.482,.581,.76);
  const a=t*PI*2-j*.68,xx=mix(x-15,hx-5,q),yy=mix(y-5,hy-9,q),ang=locks[j];
  let dx=-6-(blaze?14:pack?18:tier===2?17:high*.78)*(1-.55*q)-6*unfurl-3*run+2.2*S(a)+ang[0];
  let dy=-3-high*(.41+.6*S(q*PI))+ang[1]+4*unfurl-4*bounce+1.6*C(a);
  if(blaze){
   const H=13+10*S(q*PI)+4*S(2*a)+7*unfurl;
   flame11(xx,yy+3,xx+dx+R(3*S(a*1.5)),yy+dy-H,6+j%2,t,j*.77)
  }
  const X=xx+dx,Y=yy+dy,k=(j%3===0?2:1);
  // A second curl intersects the long outer tips.
  arcTuft13(p,xx,yy+6,X+(j%3?0:-6),Y,6+high*.16,3+2*C(a-.34),k);
  arcTuft13(p,xx-3,yy+4,X-2,Y+5,3,1.8,1);
 }
 for(let j=0;j<9;j++){
  const q=j/8,v=u-q*.08,lag=5*pulse(v,.375,.511,.642)-4*pulse(v,.552,.685,.904);
  const xx=mix(x-9,hx-6,q),yy=mix(y+1,hy+6,q);
  const X=xx-6-(pack?8:tier>1?4:1)-lag-(j%2?1:4),Y=yy+(pack?24:tier===2?17:blaze?10:9)-5*(j%2)+S(t*PI*2-j)-3*load-4*leap;
  arcTuft13(p,xx+3,yy-3,X,Y,5+2*pack,1.9-j*.42,j%2+1);
  if(pack&&j>3)arcTuft13(p,xx+5,yy+3,X+8,Y+3,4,-2,1)
 }
 for(let j=0;j<9;j++){
   let x1=hx-8-j*2.7,y1=hy-7+(j%3)+j*.34;
   const a=R(2*S(t*PI*2-.42*j));
   arcTuft13(p,x1,y1,x1-9-3*S(j*.94),y1+5+3*C(j*.84)+a,3.8,-1.7,j%2+1)
 }
 if(tier>=2){
   const mx=tx+3,my=ty-5;
   flesh13(p[2],mx-13,my-7,mx,my-10,hx-5,hy-8,hx-5,hy+4,mx-4,my+9,mx-11,my+10);
   for(let j=0;j<7;j++){
     let X=mx-8+j*3,Y=my-2-S(j*.8)*3-.22*j;
     const endY=Y+7+3*S(t*PI-.71*j);
     arcTuft13(p,X+8,Y-3,X-5,endY,4,-1.7,j%2+1);
     bow13(p[3],X+5,Y-4,X-1,Y-2,X-3,endY+1);
   }
   for(let j=0;j<5;j++){
     let X=mx-11+j*5,Y=my-6-S(j*.5)*3;
     bow13(p[3],X+4,Y-2,X+1,Y-7,X-8,Y-6);dot(p[4],X,Y-5,2)
   }
 }
 if(tier===2){
  for(let i=0;i<5;i++){
   const xx=hx-12+3*i,yy=hy+4+2*i;
   arcTuft13(p,xx,yy,xx-10+i,yy+12-2*i+1.6*S(t*PI*2-i)-4*load,4,1.6,1);
   line(mane10[4],xx-2,yy+3,xx-5,yy+6)
  }
 }
 if(tier>=2){
  let x0=tx-2,y0=ty-3;
  bow13(pack?frost10[4]:fire10[2],x0-10,y0-7,x0-4,y0-4,x0+6,y0+2);
  if(leap>.1||blaze)line(fire10[4],x0-6,y0-8,x0+2,y0-4);
  if(blaze)for(let j=0;j<3;j++){
    const X=x0+2+j*4,Y=y0+j*2;
    bow13(fire10[3],X,Y-10,X-5,Y-4,X-11,Y+8);
    line(fire10[4],X-1,Y-9,X-6,Y-3);
    dot(fire10[5],X-4,Y-6,2)
  }
 }
}

function snarl10(s,m){
 const {hx,hy,a,g,blaze,pack,run,gape,leap,late,howl,load,tier}=s;
 const p=coat11(s),light=pack?frost10:blaze?mane10:p;
 at(hx,hy);
 const lag=R(1.7*S(a+.6)+2.4*run*S(g)+4*late+3*load),jaw=R((tier===1?2:4)+9*gape+S(a)+2*late),snout=R(1-10*howl-3*leap+2*load);
 // Two ears articulate independently along the temporal ridge.
 for(let j of [1,-1]){
  const X=j*6-1,tip=X-(blaze?14:pack?3:6)-5*leap-4*run+3*howl-j*2,Y=(blaze?-15:pack?-25:-21)+lag+2*j-R(3*howl);
  arcTuft13(p,X,-7,tip-2,Y-3,6,.9,1);
  poly(light[3],X-4,-6,tip,Y,tip+3,Y+1,X+4,-13,X+3,-6);
  poly(mane10[2],X-2,-7,tip+2,Y+4,X+2,-12,X+2,-7);
  path(light[4],tip,Y,tip+3,Y+2,X+4,-12);
  line(fire10[2],X-2,-9,tip+3,Y+7);bow13(light[4],X+5,-10,X+4,-13,tip,Y);arcTuft13(p,X+1,-9,X-1,-15,2,-1,1);arcTuft13(p,X-2,-7,X-6,-13,2,-1,1)
 }
 // Floating lower jaw, hinge at cheek. Pointed premolars remain inside the lip.
 poly(ink,-6,2,9,-1,20,snout+1,18,snout+2+jaw,6,9+jaw*.64,-6,9);
 if(jaw>4)poly(mane10[2],1,4,17,snout+1,16,snout+jaw,10,5+jaw*.65,2,7);
 poly(p[2],-5,5,7,5+jaw*.56,19,snout+jaw,16,snout+jaw+4,7,10+jaw*.5,-4,9);
 path(light[3],0,8,7,8+jaw*.53,16,snout+jaw+2,18,snout+jaw);
 if(blaze||jaw>7){path(fire10[3],3,6,9,5+jaw*.42,16,snout+jaw-1);dot(fire10[5],13,snout+jaw,2)}
 for(let i=0;i<4;i++){const X=6+i*3,Y=mix(6+jaw*.52,snout+jaw,.19+i*.25);line(bone[2],X,Y,X+.5,Y-2);dot(bone[4],X+1,Y-2)}
 poly(p[1],-13,-5,-9,-11,-1,-13,7,-11,11,-7,12,-2,7,1,5,6,-6,10,-16,11,-13,3,-19,5);
 poly(p[2],-11,-7,-4,-12,5,-11,11,-7,11,-4,8,-2,5,2,-1,6,-14,7,-10,2,-16,3);
 poly(light[3],-8,-7,-4,-12,4,-10,9,-8,2,-6,-2,-7,-8,-4);
 path(light[4],-6,-10,-1,-12,4,-10,7,-9);
 tuft10(light,-7,2,-17,9,4,0);tuft10(light,-8,-2,-16,1,3,1);
 poly(p[3],-5,1,-1,-3,3,1,0,4,-9,6);
 path(light[4],-7,5,-2,1,0,1);
 // Bridge, dark wet nose, lip and two visible canine teeth.
 poly(p[2],2,-5,9,-5,13,snout-4,20,snout-5,21,snout+1,14,snout+2,7,3,3,4,-1,2);
 poly(light[3],7,-4,11,-3,15,snout-4,20,snout-5,19,snout-2,13,snout+1,8,1);
 path(light[4],7,-5,12,snout-4,18,snout-5);
 poly(black,17,snout-4,22,snout-5,22,snout-1,19,snout+1,16,snout-1);
 dot(p[4],18,snout-4,3);
 path(ink,0,1,4,4,8,2,14,snout+2,19,snout+1);
 for(let j of [3,6,10,14,17]){
   const y=R(mix(3,snout+1,j/18)),h=j===14?tier>=2?7:5:j===6?4:2;
   line(bone[2],j,y,j+(j===14?-2:0),y+h);
   line(bone[4],j+1,y,j+(j===14?-2:0),y+h-1);
 }
 poly(ink,-5,-7,-1,-6,4,-5,7,-6,5,-2,1,-1,-3,-3); 
 if(!m.blink){
  line(fire10[2],-3,-5,4,-3,2);line(fire10[4],0,-4,4,-3);
  dot(fire10[5],2,-4,2,2);dot(ink,3,-4,1,2);dot(glint,1,-5);
  dot(fire10[4],9,-5,2,1)
 }
 path(p[4],-5,-7,0,-6,4,-5);
 line(p[3],-2,-8,1,-7);
 // Whisker bed, nasal leather and wrinkled muzzle.
 const whisk=snout;
 flesh13(light[3],7,-4,12,whisk-2,17,whisk-1,15,whisk+2,10,whisk+2,6,1);
 bow13(light[4],7,-4,10,whisk-2,14,whisk-2);dot(light[5],10,whisk-3,2);
 for(let i=0;i<3;i++){let xx=8+i*3,yy=R(mix(-1,whisk,i/3));dot(p[1],xx,yy);dot(light[4],xx-1,yy+1)}
 bow13(p[2],6,-5,9,-3,8,1);line(light[4],7,-5,8,-3);
 disk(black,20,whisk-3,3,2);dot(p[4],18,whisk-4,3);dot(glint,21,whisk-4);
 for(let i=0;i<4;i++){let xx=-8-i,yy=-2+3*i;arcTuft13(light,xx,yy,xx-9+i*1.3,yy+4+2*S(i),3,1,1)}
 bow13(p[1],-6,-6,-2,-6,4,-5);
 bow13(light[4],-9,-6,-2,-9,4,-5);dot(light[5],-4,-8,2);
 bow13(p[3],-4,-2,-1,1,3,0);
 if(!m.blink){
    dot(fire10[4],-1,-4,4,2);dot(fire10[5],1,-4,2,2);
    dot(ink,3,-4,1,3);dot(glint,0,-5);
 }
 bow13(p[1],-7,1,-2,1,4,4);
 bow13(light[3],-2,3,1,2,4,4);
 line(light[4],0,2,1,3);


 if(pack){
    path(frost10[4],-9,-6,-5,-9,-1,-8,3,-7,7,-7);
    line(frost10[5],-4,-9,0,-8);line(mane10[2],5,-10,3,-5);
    for(let i=0;i<3;i++){let x=-4-3*i,y=2-i;tuft10(frost10,x,y,x-9-i*2,y+9-i*4,4,1);line(frost10[5],x-3,y+1,x-7-i,y+6-i*4)}
    poly(ink,12,snout+2,17,snout+1,14,snout+10,10,snout+13);
    poly(bone[3],13,snout+2,16,snout+1,13,snout+10,11,snout+11);
    line(bone[4],15,snout+2,13,snout+8)
 }
 if(blaze){path(fire10[2],-9,1,-5,-1,-3,1,2,1,5,3);line(fire10[4],-7,1,-5,-1)}
 at()
}
function hound(m){
 const waiting=m.action==='idle'||m.action==='compare',active=m.action==='attack'||m.action==='miss'||m.action==='interrupt';
 const phase=m.u;
 let act=active?'attack':m.walk?'sprint':waiting?'idle':'hurt';
 let s=feral10.pose(m.walk?m.t*.96:m.t,act,act==='hurt'?sat((m.time-.23)*1.5):phase,m.tier,m.B?'B':'A',m.hit);
 if(s.pack&&active){
  let q=pulse(phase,.035,.145,.29);
  s.howl=q;s.hx-=R(6*q);s.hy-=R(14*q);s.ty-=R(4*q);s.gape+=q*.93
 }
 if(m.action==='interrupt'){s.hx-=R(4*m.hurt);s.hy+=R(4*m.hurt)}
 if(s.tier===2){s.hy-=R(2*(1-s.bite));s.hx+=R(1-s.load);s.ty-=R(2*(1-s.bite))}
 if(s.pack){s.hy-=R(5*(1-s.bite));s.hx+=R(2*(1-s.bite));s.ty-=R(2*(1-s.bite))}
 if(s.blaze){s.hy+=R(7*(1-s.bite));s.ty+=R(5*(1-s.bite));s.rx-=2;s.ry-=3;s.hx+=3}
 if(!m.hit&&active){let loss=pulse(phase,.463,.549,.724);s.hx+=R(6*loss);s.hy+=R(6*loss);s.tx+=R(4*loss);s.gape+=.6*loss}
 const {rx,ry,tx,ty,hx,hy,run,g}=s,h=R((rx+tx)*.5),v=R((ty+ry)*.5-4+run*C(g-2.6)*3);
 canineTail10(s);dogFoot10(s,false,false);dogFoot10(s,true,false);
 const p=coat11(s);
 // Tucked waist and a deeper chest. Upper contour receives local rim light.
 poly(p[1],rx-10,ry+3,rx-8,ry-8,rx-2,ry-11,h,v-7,tx-4,ty-13,tx+8,ty-10,hx-2,hy-7,hx+1,hy+7,tx+10,ty+10,tx+4,ty+13,tx-4,ty+13,h-2,v+9,rx+1,ry+7);
 poly(p[2],rx-7,ry,rx-5,ry-9,h,v-6,tx-4,ty-12,hx-3,hy-7,tx+5,ty+9,h+5,v+9,h,v+4,rx+4,ry+1);
 poly(p[3],rx-6,ry-7,rx,ry-11,h,v-7,tx,ty-11,h,v-3,rx+3,ry-5);
 path(p[4],rx-5,ry-9,rx,ry-11,h,v-7,tx,ty-11);
 flesh13(p[2],rx-6,ry-5,rx,ry-11,h,v-8,tx+2,ty-10,tx+9,ty+4,tx,ty+13,h-2,v+6,rx+2,ry+5);
 bow13(p[3],rx-5,ry-7,h,v-8,tx,ty-10,2);
 for(let i=0;i<4;i++){
   const z=h-4+4*i;
   bow13(p[1],z,v-2,z+4,v+3,z,v+6+i);
   bow13(p[3],z+1,v-3,z+6,v+2,z+1,v+6+i)
 }
 bow13(p[4],rx-5,ry-10,h,v-10,tx,ty-10);


 for(let i=0;i<4;i++){
  let x=h-5+i*4,y=v-2-i;
  path(p[1],x,y,x+1,y+4,x-1,y+6);line(p[3],x+1,y-2,x+3,y+3);
  tuft10(s.blaze?mane10:p,x+1,y-2,x-6,y-9-(i%2)*2,2);
  if(i===2)line(fire10[2],x-1,y-2,x+1,y+1);
 }
 dogFoot10(s,false,true);dogFoot10(s,true,true);dogMane10(s);snarl10(s,m);
 if(s.tier>1){
   const fur=s.pack?frost10:mane10;
   for(let j=0;j<6;j++){
     let X=tx-14+j*3.1,Y=ty-5-4*S(j*.8)-j*1.2,H=R(2*S(s.a-.6*j));
     const h=7+(j%3)*3;
     bow13(fur[2],X,Y-3,X-6,Y+4,X-12,Y+h+H,2);
     bow13(fur[3],X,Y-3,X-5,Y+2,X-10,Y+h-2+H);
     if(j%2)line(fur[4],X-3,Y,X-6,Y+3)
   }
   for(let j=0;j<7;j++){
     let X=tx-6+j*2.7,Y=ty-5-3*S(j*.6)-j*1.1,H=R(2*S(s.a-.6*j));
     const h=7+(j%3)*3;
     bow13(fur[3],X,Y-3,X-6,Y+4,X-12,Y+h+H,2);
     bow13(fur[4],X,Y-3,X-5,Y+2,X-10,Y+h-2+H);
     if(j===1||j===4)line(fur[5],X-3,Y,X-6,Y+3);
     bow13(fur[2],X+1,Y-2,X-2,Y+4,X-9,Y+h+H)
   }
 }

}


// Continuous skin ribbons and damp, stippled flanks for the two amphibians.
const blue10=ramp('101018 191626 2e293b 50495e 8c7b86 cbbbaf');
const marigold10=ramp('361221 78201f ba4723 e8892a f8bd52 ffe98c');
const throat10=ramp('2b1422 6b1c21 ae3222 e15a23 ffad35 ffed94');
const reed10=ramp('12161c 1d252a 3a4236 697146 b1ad63 e4cf81');
const gum10=ramp('192022 3c302e 715144 a78060 d6b978 f4dc9e');
const dew10=ramp('102127 143942 1f5e63 419785 80cfaa d1f2c3');
function ribbon10(p,points){
 const bars=points.map(([x,y,r],i)=>{
  let A=points[max(0,i-1)],B=points[min(points.length-1,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1;
  return [x,y,r*dy/L,-r*dx/L]
 });
 for(let [color,a,b] of [[ink,-1,1],[p[1],-.8,.84],[p[2],-.71,.39],[p[3],-.66,-.16],[p[4],-.7,-.53]]){
  let pts=[];
  for(let [x,y,u,v] of bars)pts.push(x+u*a,y+v*a);
  for(let i=bars.length-1;i>=0;i--){let [x,y,u,v]=bars[i];pts.push(x+u*b,y+v*b)}
  poly(color,...pts)
 }
}

function amphibStep11(m,front,near){
 const phi=m.t+(front!==near?.5:0)+(near?0:.045),f=phi-Math.floor(phi);
 // Contact points travel back linearly while the contralateral foot is in swing.
 const k=sat((f-.59)/.41);
 return [(f<=.59?1-2*f/.59:2*ease(k)-1)*m.walk,4*k*(1-k)*m.walk]
}
function toes10(p,x,y,side,near,wide=0){
 const reach=(wide?13:10)-(near?0:3),n=near?3:2;
 // Broad palm and a web of long articulated fingers. The middle toe reaches farthest.
 const pts=[[-5,.55],[-2,.88],[1,1],[3,.59]];
 if(near&&wide)flesh13(p[2],x-2,y-2,x+side*7,y-3,x+side*9,y+1,x+side*4,y+3,x,y+3);
 for(let j=0;j<4;j++){
  const [offset,z]=pts[j],h=j-1.6,X=x+R(side*reach*z),Y=y+offset;
  const K=x+side*R(reach*z*.58),L=y+R(h*.88)-1;
  bow13(ink,x,y,K,L,X,Y,3);bow13(p[n-1],x,y,K,L,X,Y,2);
  bow13(p[n],x,y-1,K,L-1,X,Y);
  if(near)line(p[4],K,L-1,mix(X,K,.45),mix(Y,L,.45)-1);
  disk(p[1],X,Y,wide?2:1,1);dot(p[n],X,Y-1,2);if(near){line(p[3],K,L-1,X,Y-1);dot(p[4],X,Y);dot(p[4],K,L-1)}
  if(near)dot(p[4],X,Y-1);
 }
 flesh13(p[n-1],x-3,y,x-1,y-3,x+side*5,y-3,x+side*8,y,x+side*3,y+2,x,y+2);
 bow13(p[n],x-side,y-2,x+side*2,y-3,x+side*5,y-2);
 if(near)dot(p[4],x+side*2,y-2,2)
}
function amphibEye10(p,x,y,r,s,m,toad=false,far=false){
 const v=toad?marigold10:m.B?ruby11:marigold10;
 // Supraorbital ridge, pigmented sclera and a wet, raised eyelid.
 disk(p[1],x-1,y+1,r+2,s+2);
 disk(ink,x,y,r+1,s+1);
 if(!m.blink){
   disk(v[1],x,y,r,s);disk(v[2],x+1,y,r-1,s-1);
   disk(v[3],x+1,y+1,r-2,s-2);
   bow13(v[4],x-r+2,y,x+1,y+s,x+r-1,y);
   if(toad){
     flesh13(v[4],x-r+1,y,x-3,y-3,x+4,y-2,x+r-1,y+1,x+3,y+3,x-3,y+3);
     bow13(black,x-r+2,y+1,x,y-1,x+r-1,y,2);dot(black,x+1,y-1,2,3);
     line(v[5],x-3,y+2,x+1,y+2);
   }else{
     disk(black,x+2,y,2,s-1);
     dot(v[4],x-1,y+2,2);dot(v[5],x,y+1)
   }
   dot(glint,x-2,y-2,2);dot(glint,x-2,y-1);dot(v[4],x+r-2,y+1)
 }else{
   disk(p[2],x,y,r-1,s-1);bow13(ink,x-r,y+1,x,y+3,x+r,y);line(p[4],x-r+1,y-1,x+1,y-2)
 }
 bow13(p[4],x-r-1,y-2,x,y-s-5,x+r,y-2);
 bow13(p[2],x-r-1,y+2,x,y+s+4,x+r+1,y+2);
 if(!far){
  bow13(p[3],x-r-1,y+2,x-3,y+s+5,x+2,y+s+1);dot(p[5],x-2,y-s-1,3)
 }
}


function patch10(p,x,y,dx,dy,k=0){
 poly(p[1],x-dx,y+1,x-dx*.63,y-dy*.61,x+1,y-dy,x+dx,y-dy*.25,x+dx-1,y+dy*.82,x-1,y+dy,x-dx*.54,y+dy*.56);
 poly(p[2+k],x-dx+1,y,x-1,y-dy,x+dx,y-dy*.25,x+dx*.7,y+dy*.75,x,y+dy*.51,x-1,y);
 line(p[3+k],x-dx+2,y-1,x,y-dy+1);dot(p[4+k],x,y-dy+1,2)
}

const coal11=ramp('15111b 211520 422530 724041 a3614a e1aa75');
const brine11=ramp('10111c 151930 263559 3a5b74 67a8ab a2ddc8');
const ruby11=ramp('211327 4c1524 972335 cf473c ff8751 ffe38f');
const salSkin11=m=>m.A?coal11:m.B?brine11:blue10;
function salamanderLeg10(m,front,near){
 const {walk,walkT,wind,push,hurt,x,y,back,u,II}=m;
 const [stride,lift]=amphibStep11(m,front,near);
 const s=front?1:-1,z=near?1:0,b=front?1:0;
 const stepIn=front?step(u,.365+.012*z,.484,.644,.836):0;
 const curl=front?(pulse(u,.352,.433+.022*z,.513+.03*z)+pulse(u,.646,.739,.851)):0;
 const roll=2*walk*S(walkT+(near?0:PI));
 const bx=x+(front?9:-16)+R(roll*s+(near?0:4)),by=y+(front?-15:-14)+(near?0:-3)-R(m.stretch*s);
 const fx=(front?22:-24)+(near?-3:6)+R(8*stride+9*stepIn),fy=(near?-4:-9)-R(6*lift+4*curl);
 // Fore-elbows fold back, knees forward. Their silhouette widens on compression.
 const reach=Math.hypot(fx-bx,fy-by);
 const fold=Math.sqrt(max(5,138-reach*reach*.22))+.91*wind;
 const kx=R(mix(bx,fx,.48)-s*fold+(near?0:2)),ky=R(mix(by,fy,.5)+(near?1:-3)-2*lift-2*curl);
 const p=salSkin11(m),mark=m.B?ruby11:marigold10;
 if(!near){
  limb(p,bx,by,kx,ky,5,4,.65,1);limb(p,kx,ky,fx,fy,3.8,2,.75,1)
 }else{
  limb(p,bx,by,kx,ky,front?5:6,4.2,1.05,2);
  limb(p,kx,ky,fx,fy,4,2.4,.74,2);
  poly(p[2],bx-6,by-5,bx-2,by-8,bx+4,by-6,bx+6,by-3,bx+4,by+2,kx+3,ky-1,kx-2,ky-1,bx-4,by+1);
  poly(p[3],bx-4,by-4,bx-1,by-6,bx+4,by-4,bx+3,by-2,bx-1,by-2,kx+1,ky-2,bx-4,by-2);
  path(p[4],bx-2,by-5,bx+1,by-4,bx+2,by-4);
  path(p[1],bx-4*s,by-1,bx-3*s,by+1,kx-3*s,ky+2);
  path(p[3],kx-2,ky-1,kx+3*s,ky-2,fx,fy-2);
  line(p[4],kx,ky-2,kx+3*s,ky-2);dot(p[4],fx-s,fy-2);
  bow13(p[4],kx-3*s,ky+1,kx-4*s,ky-4,bx,by-5);bow13(p[3],kx+1,ky+1,kx+3*s,ky,fx-s,fy);patch10(mark,bx-2,by-3,II?4:2,II?3:2,1);
  dot(mark[3],bx+3,by-1);dot(mark[2],kx+1,ky-1,2);
  if(II){line(mark[3],kx+4*s,ky-1,fx-3*s,fy-2);dot(mark[4],fx-4*s,fy-2)}
 }
 toes10(p,fx,fy,s,near)
}
function salGill10(x,y,k,m,far){
 const {B,A,t,u,wind,push,hurt,walkT,walk}=m;
 const p=B?ruby11:throat10,n=B?5:3;
 for(let j=n-1;j>=0;j--){
  const l=(B?28:A?18:23)-j*1.4-(far?3:0),s=j/(n-1);
  const phase=-3.29+s*(B?1.73:1.04)+.24*far+.22*wind-.26*push-.2*hurt;
  let X=x,Y=y;
  for(let i=1;i<=8;i++){
   const q=i/8,v=u-q*.088;
   const theta=phase+q*((B?.98:.32)+.34*S(t*PI*2-s*2-q*1.35)+.14*walk*S(walkT-q)-.44*step(v,.345,.455,.481,.598)+.47*pulse(v,.477,.583,.731));
   const a=X+l*.125*C(theta),b=Y+l*.125*S(theta);
   const z=far?0:1;
   line(p[1],X,Y,a,b,4);line(p[z+2],X,Y-1,a,b-1,i<4?3:2);
   if(i>2){
    for(let d of [-1,1]){
     const f=theta+d*.87,xx=a+(5-i*.43)*C(f),yy=b+(5-i*.43)*S(f);
     line(p[1],a,b,xx,yy,2);line(p[z+2],a,b,xx,yy);
     if(!far&&i%2===0)dot(p[4],xx,yy)
    }
   }
   line(p[3+z],X,Y-1,a,b-1);X=a;Y=b
  }
  dot(p[far?3:5],X,Y-1,2,1)
 }
}


function sail11(m,x,y){
 const {t,u,wind,push,back,A,B}=m;
 const fan=step(u,.079,.33,.442,.645);
 const bases=[[-28,0],[-21,-4],[-14,-8],[-6,-9],[2,-9],[10,-8],[17,-6],[23,1]];
 const tips=A?[[-43,7],[-36,-24],[-28,-34],[-15,-42],[-6,-37],[5,-40],[13,-29],[22,-7]]:
  [[-31,1],[-28,-8],[-20,-13],[-12,-17],[-4,-13],[5,-16],[11,-12],[21,-4]];
 at(x,y);
 const ps=tips.map(([X,Y],i)=>{
  let w=S(PI*i/7),lag=(7-i)*.013;
  const sway=-6*step(u-lag,.323,.45,.48,.591)+5*pulse(u-lag,.46,.58,.716)+1.85*S(2*PI*t-.7*i);
  return [X+R(sway*w),Y-R((A?6:3)*w*fan+1.6*w*C(t*PI-.56*i))]
 });
 const p=A?throat10:ruby11;
 // Web sheet between each pair of curved spines, scalloped along the trailing edge.
 const dark=A?coal11:blue10;
 for(let i=1;i<ps.length;i++){
   const [U,V]=ps[i-1],[X,Y]=ps[i],[a,b]=bases[i-1],[c,d]=bases[i],q=R(fan);
   const mx=(U+X)*.5-2,my=(V+Y)*.5+(A?6:3);
   const root=[(a+c)*.5,(b+d)*.5],rib=[(c+X)*.5+3,(d+Y)*.5];
   const edge=[];
   for(let j=0;j<=7;j++){
    const t=j/7,k=1-t;edge.push([U*k*k+mx*k*t*2+X*t*t,V*k*k+my*k*t*2+Y*t*t])
   }
   poly(p[1],a,b+5,U,V,...edge.flat(),X,Y,rib[0]+2,rib[1],c+4,d+6);
   poly(p[2+q],a,b+1,U,V+2,...edge.map(([x,y])=>[x,y+2]).flat(),X,Y+2,...rib,c,d+2);
   flesh13(p[3+q],a+1,b+3,U+2,V+5,mx,my+3,X-2,Y+7,c-1,d+3);
   bow13(p[4],U,V+1,mx,my+1,X,Y+1);
   if(A){
     for(let j of [2,3,5,6]){
      const [x0,y0]=edge[j],v=.48+.22*C(j*1.77+i*3);
      let xx=mix(x0,root[0],v),yy=mix(y0,root[1],v);
      bow13(p[2+q],x0,y0+1,xx+2,yy-1,root[0]+2,root[1]);
      dot(p[4+q],xx,yy+3,1,2)
     }
     flesh13(dark[2],a,b+3,root[0],root[1]-10,c,d-9,c+1,d+2);
     bow13(p[4],a,b+2,a-2,b-2,root[0],root[1]-8);
     dot(p[5],a,b-3,2,2);line(p[4],a-3,b-4,a-2,b-5);
     const [kx,ky]=edge[3];
     pearl13(p,kx+1,ky+5,2,1)
   }
   bow13(dark[1],c,d,rib[0]+2,rib[1],X,Y,3);
   bow13(p[3],c,d,rib[0]+2,rib[1],X,Y,2);
   bow13(p[4+q],c+1,d-2,rib[0]+3,rib[1],X,Y);
   line(p[5],X,Y,X+R((c-X)*.1)+1,Y+3);
 }
 at()
}

function salamander(m){
 const {u,t,walk,walkT,hurt,A,B,II}=m;
 const wind=step(u,.123,.325,.378,.463),push=step(u,.355,.474,.49,.617),back=pulse(u,.488,.596,.765);
 const gather=pulse(u,.012,.118,.251),returning=pulse(u,.641,.754,.944);
 const breath=S(PI*t),curl=walk*S(walkT-.36);
 const x=R(-5*wind+5*push-3*back+gather+returning-5*hurt+curl);
 const y=R(-m.bob+3*wind-3*push+2*back+hurt-returning-(II?2:0)),stretch=R(push*2+gather-wind);
 m={...m,x,y,wind,push,back,stretch};
 const charge=step(u,.076,.365,.424,.523),flash=step(u,.247,.421,.493,.612),flare=R(flash);
 const snap=step(u,.38,.462,.488,.592);
 const hx=x+18+R(3*snap-3*wind+2*returning+S(t*PI-.57)),hy=-21+y-R((II?1:3)*snap+3*gather+2*returning-3*back-3*hurt+wind+curl);
 const mouth=R(7*step(u,.417,.467,.507,.608)+1.62*back),throat=R(5*charge+.66*C(t*PI-.54));
 const skin=salSkin11(m);
 let pts=[];
 for(let i=0;i<=24;i++){
   const k=i/24,v=u-k*.231;
   const wave=step(v,.261,.442,.492,.685)-.52*pulse(v,.521,.681,.77);
   const tx=R(-11-(II?58:54)*k-5*S(k*PI)+x*(1-k)+2*k*C(t*PI-3*k)+3*k*k*wave);
   const ty=R(-17+11*S(k*PI*.86)-(B?30:A?24:17)*k**3+2*S(t*PI-k*5)+walk*5*k*S(walkT-k*4)+y*(1-k)-11*wave*k*k);
   const w=8.7*(1-k)**1.14+1+(B?7.4*S(PI*k)**2:II?1.87*S(PI*k):0);
   pts.push([tx,ty,w])
 }
 // A single tapered fin grows out of the dorsal line.
 if(II){
  const cells=pts.slice(1,-1),q=B?ruby11:marigold10;
  const tip=cells.map(([X,Y,w],i)=>[X-2,Y-w-(A?9:B?6:3)*S(i*PI/(cells.length-1))]);
  const base=cells.map(([X,Y,w])=>[X,Y+w*.2]);
  poly(q[1],...tip.flat(),...base.slice().reverse().flat());
  poly(q[2+flare],...tip.map(([x,y])=>[x,y+1]).flat(),...base.slice().reverse().flat());
  for(let i=1;i<tip.length;i++){
    let [x0,y0]=tip[i],[x1,y1]=base[i];
    line(q[4],...tip[i-1],...tip[i]);
    if(i%2===1)bow13(q[3+flare],x0,y0+1,x0+3,y0+4,x1,y1)
  }
 }
 const upper=(r,start=0,end=pts.length)=>pts.slice(start,end).map(([X,Y,w])=>[X,Y+r*w]);
 const band=(c,r,s)=>poly(c,...upper(r).flat(),...upper(s).reverse().flat());
 band(ink,-1,1);band(skin[1],-.88,.84);band(skin[2],-.8,.58);band(skin[3],-.79,-.08);
 for(let i=1;i<pts.length;i++){
   let [X,Y,w]=pts[i],[U,V,r]=pts[i-1];
   line(skin[4],U,V-r*.75,X,Y-w*.75);
   if(i>19){line(skin[2],U,V,X,Y,2);dot(skin[4],X,Y-1)}
   if(i<19&&i%3===0){bow13(skin[2],U,V+r*.55,X,Y,X-1,Y-w*.18);dot(skin[4],X,Y-w*.45)}
   if(i%4===0&&i<19){
    let accent=B?ruby11:marigold10;
    const h=max(1,R(w*.38));
    flesh13(accent[2],X-3,Y-h,X+3,Y-h-1,X+4,Y,X+1,Y+h+1,X-2,Y+h);
    bow13(accent[3+flare],X-2,Y-h+1,X+1,Y-h-1,X+2,Y);
    dot(accent[4],X,Y-h,2);dot(skin[2],X-2,Y+1)
   }else if(B&&i%2===0&&i<21){bow13(skin[2],U,V+r*.2,X+1,Y,X,Y+w*.42)}
 }

 salamanderLeg10(m,false,false);salamanderLeg10(m,true,false);
 const bx=x-4,by=y-18;
 if(II&&!B)sail11(m,bx,by);
 at(bx,by);
 poly(skin[1],-24,3,-23,-2,-18,-7,-9,-10,5,-11,15,-9,21,-4,25,5,13,10,3,11,-11,8);
 poly(skin[2],-24,0,-18,-6,-10,-9,4,-10,14,-8,22,-4,19,3,10,7,0,6,-14,4);
 poly(skin[3],-22,-3,-12,-8,2,-10,12,-8,16,-5,9,-3,4,-4,-1,-1,-8,-2,-12,0,-18,-1);
 path(skin[4],-21,-4,-13,-8,2,-10,10,-8);
 path(skin[1],-12,5,-3,5,4,7,13,5);
 for(let [dx,dy,r] of [[-17,-3,3],[-9,-6,5],[-5,1,2],[1,-6,3],[8,-3,4],[12,-9,2],[12,3,2]]){
  patch10(B?ruby11:marigold10,dx,dy,r+R(charge),max(2,r-1),II?1:flare)
 }
 for(let [dx,dy] of [[-12,-6],[-7,-1],[-1,-1],[5,1],[9,-6],[5,-7],[-13,2]]){
  dot(skin[4],dx,dy,2);dot(marigold10[3],dx+2,dy+2)
 }
 for(let j=0;j<6;j++){let v=-16+j*4;bow13(skin[2],v,-2,v+2,1,v+2,5);bow13(skin[3],v+1,-1,v+4,2,v+4,5);dot(skin[4],v+2,2)} path(skin[1],-2,3,3,4,10,2,16,1);
 if(II){line(marigold10[3],-21,2,-15,1);line(marigold10[3],-12,3,-8,5);line(marigold10[3],-4,4,1,5)}
 at();
 salamanderLeg10(m,false,true);
 limb(skin,bx+9,by-1,hx+4,hy+2,8,9,.42,2);
 salamanderLeg10(m,true,true);
 at(hx,hy);
 if(II)salGill10(5,-9,0,m,true);

 // Two independent chambers for the branching tongue. The rear pouch loads first.
 for(const j of (B?[0,1]:[1])){
  const X=B?(j===0?-1:15):9,r=B?9:11;
  const h=B?R(5*step(u,.044+j*.079,.26+j*.096,.39+j*.048,.501+j*.039)+S(PI*t+.8*j)):throat;
  const W=r+R(h*.4),H=7+h+(B?2:0),p=B&&j===0?ruby11:throat10;
  disk(p[1],X,5,W,H);
  disk(p[2+flare],X+1,5,W-1,H-1);
  poly(p[3+flare],X-W+3,7,X+1,3,X+W-1,7,X+4,3+H,X,4+H,X-6,2+H);
  path(p[4+flare],X-4,H+2,X+1,H+3,X+5,H+2,X+W-2,8);
  line(p[1],X-W+2,7,X-6,H+1);dot(p[5],X+4,H+1,2);
  for(let i=0;i<3;i++){let xx=X-W+3+i*3;bow13(p[2+flare],xx,5,xx-2,10,xx+4,H+2);dot(p[4+flare],xx+2,H,1,2)} if(j===0)line(skin[1],6,5,7,H+3)
 }
 // Sculpted gland, nasal bridge, mandibular fold and the asymmetrical far eye.
 disk(skin[1],13,-10,6,6);disk(skin[3],13,-11,5,4);
 bow13(skin[4],9,-14,14,-17,17,-12);
 flesh13(ink,10,-10,13,-13,16,-12,18,-9,16,-7,11,-8);
 if(!m.blink){line(marigold10[3],12,-10,16,-10,2);dot(marigold10[5],14,-10);dot(ink,15,-11,1,3);dot(glint,13,-11)}
 bow13(skin[3],9,-12,13,-16,18,-11);dot(skin[4],12,-13);
 flesh13(ink,-10,-6,-5,-11,5,-12,13,-8,20,-7,26,-4,28,0,24,4,15,7,1,6,-8,4);
 flesh13(skin[2],-9,-5,-5,-10,3,-12,9,-7,18,-7,25,-4,27,-1,24,2,14,2,7,1,-1,3,-7,2);
 flesh13(skin[3],-5,-8,0,-10,5,-7,13,-6,20,-6,25,-4,18,-3,9,-4,4,-2,-1,-6);
 bow13(skin[4],8,-6,16,-9,24,-5);dot(skin[5],18,-7,2);
 bow13(skin[1],6,-3,19,-2,25,0);
 bow13(skin[4],16,-3,21,-5,25,-2);
 dot(skin[5],20,-4);dot(skin[1],11,-2);dot(skin[3],14,-2);
 flesh13(ink,-3,-1,8,2,25,-1,26,2+mouth,17,5+mouth,7,4+mouth);
 if(mouth>2){
   flesh13(red[2],3,1,24,1,23,1+mouth,15,3+mouth);bow13(throat10[4],11,3,17,4+mouth*.25,24,3);
   bow13(red[3],8,3,13,4+mouth,20,1+mouth)
 }
 flesh13(skin[2],-4,1,9,3+mouth,25,1+mouth,22,4+mouth,12,7+mouth,3,6+mouth);
 bow13(marigold10[3],1,2,11,4+mouth*1.25,24,1+mouth);
 bow13(skin[4],5,4+mouth,14,8+mouth,22,4+mouth);dot(skin[5],17,5+mouth,2);
 for(let i=0;i<5;i++)dot(skin[3],5+i*3,4+mouth+(i%2));
 dot(ink,23,-3,2,1);dot(ink,18,-3,2,2);dot(skin[4],18,-1);
 patch10(marigold10,-4,-3,5,4,flare);
 if(II)salGill10(-4,-5,0,m,false);
 disk(skin[2],5,-9,8,8);amphibEye10(skin,5,-9,5,4,m);
 bow13(skin[4],-2,-6,0,-16,8,-14);
 dot(skin[5],4,-15,2);dot(marigold10[3],-3,-7,2);
 const brow=R(wind+push-hurt);
 flesh13(skin[3],-1,-14,3,-16,9,-14,12,-10+brow,9,-10+brow,4,-12,1,-11);
 bow13(ink,-1,-11,3,-15,10,-10+brow);
 bow13(skin[4],0,-13,4,-16,11,-11+brow);
 bow13(skin[1],-3,-5,2,-1,9,-3);
 bow13(skin[3],-5,-1,0,-1,5,0);
 for(let j=0;j<3;j++){dot(marigold10[3+j%2],-1+j*3,-2+j%2,2);dot(skin[4],9+j*2,j%2-1)}
 if(!m.blink){
  dot(ink,7,-10,1,3);dot(glint,4,-11,2);dot(marigold10[4],3,-8,2);
  if(II){line(marigold10[4],4,-8,6,-8);dot(marigold10[5],8,-9,1,2)}
 }
 line(skin[4],9,-2,14,-3);dot(glint,16,-6);


 if(mouth>1)for(let i of [7,11,19,22]){dot(bone[3],i,i>14?1:2,2);dot(bone[4],i,i>14?2:3)}
 for(let i=0;i<4;i++){let q=step(u,.14+i*.047,.262+i*.04,.49,.59);if(q>.09)dot(throat10[2+R(q*3)],1+i*5,1+i%2,3)}

 if(B){
  const flick=step(u,.442,.503,.529,.615)+.27*pulse(u,.624,.665,.728);
  if(flick>.05){
   const X=23+R(22*flick),Y=3+R(3*S((u-.499)*45)*flick);
   const base=22+R(9*flick);
   line(ruby11[1],19,3,base,Y,3);line(ruby11[3],19,3,base,Y);
   for(let j of [-1,1]){
    const tip=Y+R(j*flick*6+2*S((u-.506)*45));
    line(ruby11[2],base,Y,X,tip,2);line(ruby11[4],base,Y,X,tip);
    dot(throat10[5],X,tip,2)
   }
  }
 }
 at()
}



const venom11=ramp('151924 212434 2a4740 497753 96af61 d9e685');
const rime11=ramp('141723 1d2639 2c4655 497387 8db7bd c3e3da');
const vial11=ramp('0e1620 14343e 14615e 2da27e 71e39e d2f9ab');
const frostWater11=ramp('1a1b2f 203752 396480 5ea0b8 94e3e1 d6ffeb');
const toadSkin11=m=>m.B?rime11:m.A?venom11:reed10;
function legToad10(m,front,near,x,y,jump){
 const p=toadSkin11(m),k=near?1:0,s=front?1:-1;
 const [stride,lift]=amphibStep11(m,front,near);
 const {u,II,B,walk,walkT}=m;
 const j=near?0:.012;
 const flight=B?step(u,.702+j,.766,.798,.854+j):0;
 const jumpLeg=B?step(u,.68+j,.756,.82,.872+j):0;
 const reach=step(u,.352+j,.477+j,.604,.844);
 const flex=pulse(u,.351+j,.428+j,.509+j)+pulse(u,.608+j,.724+j,.855+j);
 // The front feet reach out before the last thrust of the hind legs.
 let footX=R((front?19:-15)+(near?-3:10)+stride*7+(front?6*reach+14*jumpLeg:-9*flight));
 let footY=R((near?-4:-9)-lift*6-(front?5*flex+11*jumpLeg:6*flight));
 if(front){
  let sx=x+14,sy=y+4,kx=R(mix(sx,footX,.44)-10+6*jumpLeg-2*m.wind),ky=R(mix(sy,footY,.57)-3*jumpLeg-2*lift),ex=footX,ey=footY-1;
  limb(p,sx,sy,kx,ky,II?6:5,4,.86,k+2);
  limb(p,kx,ky,ex,ey,4,2.4,.95,k+2);
  path(p[2+k],sx-2,sy,kx-2,ky-1,ex,ey-2);
  if(near){
   bow13(p[2],sx-1,sy,kx-6,ky-2,kx-1,ky+1,3);
   bow13(p[4],sx-2,sy-2,kx-2,ky-7,kx-2,ky-2);
   bow13(p[4],kx,ky-2,kx+3,ky-5,ex,ey-3);pearl13(p,kx+3,ky-2,2,1);bow13(p[3],sx-2,sy,kx+2,ky-3,kx+1,ky+1);
   line(p[2],sx-2,sy-2,kx-4,ky);
   dot(p[5],kx+1,ky-3,2);dot(p[4],sx+2,sy+2,2);
   path(p[2],kx+1,ky,kx+4,ky-1,ex-2,ey);
   dot(p[4],kx+6,ky-2,2,2);dot(p[2],kx+3,ky+2,2)
  }
 }else{
  const open=R(jump*8+lift*3+stride*2);
  let sx=x-12,sy=y,kx=x-4-open,ky=y+10+R(jump*5),hx=R(x-22-17*jump-4*lift),hy=R(y+12+6*jump-3*lift);
  // The heel trails the hip as the shin unfolds, then tucks beneath the thigh.
  limb(p,hx,hy,footX,footY-1,4,2,.8,k+2);
  limb(p,kx,ky,hx,hy,6,3,.6,k+2);
  limb(p,sx,sy,kx,ky,II?12:11,6,1.3,k+1);
  poly(p[1],sx-11,sy-3,sx-6,sy-10,sx+3,sy-11,sx+9,sy-6,kx+3,ky-4,kx-2,ky+2,sx-11,sy+6);
  poly(p[k+1],sx-11,sy,sx-8,sy-7,sx+1,sy-10,sx+9,sy-4,kx+1,ky-5,kx-5,ky-2,sx-10,sy+3);
  poly(p[k+2],sx-11,sy,sx-8,sy-7,sx+1,sy-10,sx+8,sy-6,sx+9,sy,sx+2,sy-2,sx-4,sy+2);
  path(p[3+k],sx-10,sy-3,sx-7,sy-8,sx-1,sy-10,sx+4,sy-9);
  path(p[2+k],hx,hy-1,kx-1,ky+1,kx+2,ky-2);
  if(near){
   for(let [X,Y] of [[-5,-5],[-3,1],[2,2],[4,-4],[-8,-2]]){
    disk(p[2],sx+X,sy+Y,2);dot(p[4],sx+X,sy+Y-1,2);dot(p[3],sx+X-1,sy+Y)
   }
   flesh13(p[2],sx-10,sy+4,sx-6,sy-5,sx+3,sy-7,kx+3,ky-4,kx-4,ky-1,sx-11,sy+8);
   flesh13(p[3],sx-9,sy-3,sx-4,sy-9,sx+5,sy-6,kx-1,ky-6,sx+3,sy,sx-5,sy+1);
   bow13(p[4],sx-10,sy-1,sx-5,sy-8,sx+4,sy-7);
   bow13(p[1],sx-10,sy+5,sx,sy+1,sx+2,sy-1);
   for(let j=0;j<4;j++){let px=sx-6+j*3,py=sy-3+j%2;pearl13(p,px,py,2,j%2+1);dot(p[3],px,py+2)}
   bow13(p[1],sx-7,sy+4,sx+4,sy+4,kx-1,ky-6);bow13(p[3],sx-4,sy+6,sx+6,sy+6,kx-1,ky-3);bow13(p[4],sx-4,sy-8,sx+8,sy-8,kx,ky-5);pearl13(p,sx-6,sy-5,3,2);pearl13(p,sx+3,sy-5,2,1);bow13(p[2],sx-6,sy+3,sx-1,sy-3,kx-2,ky-8)
   path(p[4],hx+2,hy-1,hx+9,hy,kx-2,ky+1);
   if(II){path(p[3],sx-8,sy+5,sx-1,sy+5,kx-1,ky-4);dot(p[5],sx-7,sy-7,2)}
   if(B){
    for(let i=0;i<3;i++){let px=sx-10+i*3,py=sy-4-i*2;tuft10(frostWater11,px,py,px-8,py-6-i,3,1)}
   }
  }
 }
 toes10(p,footX,footY,front?1:-1,near,1);
}
function flask10(x,y,r,liquid,tilt,fill,neck=0,flick=0){
 const x1=x+R(tilt*1.6),y1=y-r-7-neck;
 disk(ink,x,y,r+1,r+1);disk(ice[1],x,y,r,r);
 poly(ink,x-r+1,y-4,x1-4,y-r+1,x1-4,y1,x1+4,y1,x1+4,y-r+1,x+r-1,y-4);
 poly(ice[1],x-r+2,y-2,x1-3,y-r+1,x1-3,y1,x1+3,y1,x1+3,y-r+1,x+r-2,y-2);
 let h=y+R(fill*r),dx=R(flick);
 for(let j=-r+1;j<r;j++){
  const z=Math.sqrt(max(0,(r-1.6)**2-j*j)),Y=R(h-dx*j/r),end=y+R(z);
  if(Y<end){
   line(liquid[2],x+j,Y,x+j,end);line(liquid[3],x+j,Y+1,x+j,Y+R(.64*(end-Y)));
   if(j<r*.8)dot(liquid[4],x+j,Y)
  }
 }
 bow13(liquid[1],x-r+2,h+dx+1,x-r+2,y+r-3,x+2,y+r-2);
 bow13(liquid[3],x+r-3,y+1,x+r-3,y+4,x+2,y+r-3);
 dot(liquid[5],x+r-5,h-dx,2);dot(liquid[3],x-r+4,h+dx+2);
 line(ice[2],x1-2,y1+2,x1-2,y-r+1);line(ice[3],x1+2,y1+2,x1+2,y-r+1);dot(glint,x1+2,y1+3);
 bow13(ice[3],x-r+1,y-2,x-r+1,y-6,x1-3,y-r+2);
 bow13(ice[4],x1+2,y-r+2,x+r-1,y-r+3,x+r-1,y);
 bow13(ice[4],x+r-1,y,x+r-2,y+5,x+2,y+r-1);
 dot(glint,x+r-3,y-5,1,3);dot(ice[4],x+1,y+3,2);dot(glint,x-2,h-2);
 dot(liquid[5],x+1,h+1);dot(liquid[2],x-3,h+2);dot(liquid[4],x-1,h+3);
 dot(wood[1],x1-3,y1-5,7,5);dot(wood[3],x1-3,y1-5,6,3);dot(wood[4],x1,y1-5,2);
 dot(wood[2],x1-2,y1-4);dot(wood[2],x1+2,y1-3);
 line(ink,x1-4,y1,x1+4,y1,3);line(brass[3],x1-4,y1,x1+4,y1);dot(brass[4],x1+1,y1,2)
}


function shard11(x,y,h,w,dx){
 // Frost grows out of the wetted bottle sling. Each face has its own value.
 const p=frostWater11,X=x+dx,Y=y-h;
 poly(ink,x-w-1,y,x-w+dx*.6,y-h*.66,X,Y-2,x+w+dx*.56,y-h*.54,x+w+1,y+1);
 poly(p[2],x-w,y,x-w+dx*.6+1,y-h*.66,X,Y,x+w+dx*.56-1,y-h*.54,x+w,y);
 poly(p[3],x,y,X,Y,x+w+dx*.56,y-h*.54,x+w,y);
 line(p[4],X,Y,x,y-1);
 path(p[3],X,Y,x-w+dx*.6+1,y-h*.66,x-w+1,y-2);
 path(p[5],X,Y,x+w+dx*.56,y-h*.54,x+w,y-2);
 dot(glint,X,Y+1,2);dot(p[4],x+dx*.52-2,y-h*.47,1,2)
}
function sac11(p,x,y,w,h,near){
 const k=near?1:0;
 disk(ink,x,y,w+1,h+1);disk(p[1],x,y,w,h);
 disk(p[1+k],x+1,y-1,w-1,h-1);
 poly(p[2+k],x-w+2,y-2,x-w+4,y-h+4,x-2,y-h+1,x+4,y-h+2,x+w-1,y-3,x+w-2,y+2,x+4,y+4,x+1,y+2,x-3,y+4);
 path(p[2],x-w+2,y+1,x-5,y+h-4,x,y+h-3,x+4,y+h-4);
 path(p[3+k],x+1,y+h-2,x+5,y+h-4,x+w-2,y+2);
 line(p[3+k],x-3,y-h+3,x+3,y-h+3,2);
 dot(p[4+k],x+2,y-h+3,3,2);dot(p[4+k],x+6,y-h+6,1,2);
 dot(p[2+k],x-5,y+5,2);dot(p[4],x-4,y-h+4);
 if(near){bow13(p[2],x-w+2,y,x-5,y+h-3,x+4,y+h-2);bow13(p[3],x-w+2,y-2,x-3,y+1,x+6,y-2);bow13(p[4],x-w+3,y-3,x-3,y,x+1,y-2);dot(p[3],x-5,y+5,2);dot(p[5],x-6,y-4);dot(glint,x+3,y-h+3,2)}
}
function toad(m){
 const {t,walk,walkT,hurt,bob,A,B,II,u}=m;
 const wind=step(u,.102,.333,.376,.468),push=step(u,.353,.466,.491,.612),back=pulse(u,.478,.586,.729);
 const gulp=step(u,.068,.359,.41,.511),coil=B?pulse(u,.546,.65,.713):0;
 const j=B?sat((u-.674)/.191):0,jump=4*j*(1-j),land=B?pulse(u,.84,.884,.979):0;
 const toss=pulse(u,.024,.115,.263),release=step(u,.374,.456,.48,.575),roll=walk*S(walkT-.32);
 const bx=-8+R(7*push-4*wind-5*hurt-3*back+6*jump-2*coil+2*roll);
 const by=-20+R(-bob-4*push+3*wind-2*toss+2*back+2*coil-11*jump+3*land+hurt-(II?2:0));
 const hx=bx+18+R(3*release-3*wind-2*back+3*jump+S(PI*t-.49)),hy=by-7-R(3*wind+2*release-3*back+1.4*roll-2*land+S(PI*t-.73));
 m={...m,wind,push,back};
 const sway=.48*C(PI*t-.94)+2.4*pulse(u,.477,.583,.683)-1.75*step(u,.384,.473,.492,.57)+1.2*land-.85*jump-.64*roll;
 const flick=1.44*S(PI*2*t-.38)+1.5*pulse(u,.407,.497,.57)-1.9*pulse(u,.517,.63,.717)+1.15*land;
 const p=toadSkin11(m),water=B?frostWater11:A?vial11:dew10;
 legToad10(m,false,false,bx,by,jump);legToad10(m,true,false,bx,by,jump);
 at(bx,by);
 poly(p[1],-24,0,-18,-10,-14,-13,-4,-16,8,-14,17,-8,24,0,20,11,14,16,1,17,-13,15,-23,10);
 poly(p[2],-24,0,-17,-10,-3,-16,9,-14,19,-7,22,6,10,12,-3,14,-16,11,-22,5);
 poly(p[3],-23,-3,-15,-11,-4,-15,6,-14,15,-10,10,-4,4,-6,-5,2,-18,3);
 path(p[4],-21,-4,-14,-11,-6,-14,3,-15,12,-12);
 for(let [X,Y] of [[-15,-9],[-8,-14],[-4,-13],[2,-10],[3,-5],[-2,-1],[4,2],[-1,5]]){
   disk(p[1],X,Y,2);dot(p[3],X-1,Y-1,3,2);dot(p[4],X,Y-1,2)
 }
 poly(gum10[1],-3,11,7,11,19,4,24,12,16,15,2,16);
 path(gum10[3],-3,12,5,13,13,11,21,6);
 // A leather saddle and cord cradle the apothecary's glass.
 poly(wood[1],-17,-14,-13,-20,1,-17,7,-14,3,-8,-4,-8,-7,7,-12,9,-11,-9);
 path(wood[3],-16,-14,-12,-12,-10,-8,-12,5);
 path(wood[4],-12,-12,-10,-9,-11,-4);

 const low=R(2*back-1.4*wind+2*land+S(PI*t-.6)*.61);
 if(B){
  for(const [x,y,h,w,dx] of [[-25,-18,13,6,-23],[-22,-20,25,7,-18],[-18,-20,33,6,-13],[-12,-23,34,8,-4],[-8,-18,30,7,5]]){
   shard11(x,y+low,h,w,dx+R(sway))
  }
 }
 if(II)flask10(-21,-21+low,A?9:10,water,sway-(A?3:1.6),-.15,A?9:2,flick);
 flask10(-6,-22+low,II?10:8,water,sway*.84+(A?2.45:.22),-.17,A?6:B?1:0,-flick*.81);
 // The fitted leather sling crosses both flasks and wraps around the flank.
 let left=II?-31:-14;
 poly(ink,left,-19,-12,-15,4,-18,4,-13,-10,-10,left+1,-14);
 poly(wood[2],left+1,-18,-12,-14,3,-17,3,-14,-10,-11,left+2,-15);
 path(wood[4],left+1,-18,-12,-14,3,-17);
 for(let X of (II?[-23,-7]:[-8])){
  let Y=X===-23?-17:-15;
  dot(brass[1],X-3,Y-2,7,5);dot(brass[3],X-2,Y-1,5,3);dot(wood[1],X-1,Y,2);dot(brass[4],X,Y-1,2)
 }
 if(A){
  const X=-21+R(1.6*(sway-3)),Y=-6+R(1.6*(sway*.84+2.45)),V=-43+low;
  for(let k=0;k<2;k++){
   let c=wood[k?4:1];
   line(c,X,V,X+6,V+4,k?1:3);line(c,X+6,V+4,Y-5,V+4,k?1:3);line(c,Y-5,V+4,Y,V,k?1:3)
  }
  for(const [X,Y] of [[-31,-17],[-28,-13],[-31,-8],[-18,-11]]){
   disk(water[1],X,Y,3);disk(water[3],X,Y-1,2);dot(water[5],X+1,Y-2,1,2)
  }
 }
 if(B){
  for(let k=0;k<4;k++)shard11(-27+k*5,-14+low,8+k%2*4,4,-6+k);
  path(ice[4],-9,-27+low,-5,-26+low,2,-28+low);
  for(let k=0;k<3;k++)line(ice[4],-10+4*k,-27+low,-10+4*k,-24+low+2*(k%2));
 }
 at();
 legToad10(m,false,true,bx,by,jump);
 limb(p,bx+10,by-1,hx,hy,9,9,.8,2);
 at(hx,hy);
 const f=R(5*gulp+.72*S(PI*t-.3)+.89*back);
 // Vocal sac creases remain visible as it takes up water.
 disk(gum10[1],5,9,15+f,9+f);
 disk(water[1],5,9,14+f,8+f);
 poly(water[2],-8-f,6,-5,-1,19,4,19+f,10,13+f,16+f,6,18+f,-3,16+f,-8-f,12);
 poly(water[3],0,6,20+f,7,16+f,13+f,10,16+f,4,16+f,-2,13+f);
 path(water[4],9,15+f,14+f,13+f,16+f,10);
 path(water[1],-5,10,0,14+f,4,15+f);
 if(f>2)line(water[4],17,10,19,9);for(let z=0;z<4;z++){let xx=3+z*4;bow13(water[2],xx,8,xx+1,13+f,xx-3,16+f);bow13(water[4],xx+1,9,xx+2,12+f,xx-1,14+f)}dot(water[5],13,12+f,2);dot(water[4],8,13+f)
 if(A){
  const a=R(4*step(u,.025,.271,.383,.481)+S(PI*t-.84));
  sac11(water,21,5,11+a,10+a,false)
 }
 // Broad brow and fleshy parotoid gland. Crests follow the globe rather than framing the head.
 flesh13(p[1],-18,5,-18,-8,-14,-13,-10,-20,-2,-18,6,-13,13,-15,21,-16,23,-7,26,-4,26,2,24,5,12,10,-6,9,-15,7);
 flesh13(p[2],-17,1,-14,-12,-11,-19,-3,-16,3,-14,12,-12,21,-16,21,-8,26,-3,24,5,14,7,-5,7,-15,4);
 flesh13(p[3],-14,-9,-10,-17,-5,-16,4,-12,13,-12,20,-15,21,-4,25,-2,21,0,15,-1,9,1,1,-3,-7,-2,-9,-4);
 const cheeks=B?rime11:A?vial11:reed10;
 for(let [X,Y,r] of [[-13,-8,3],[-12,-11,2],[-8,-4,3],[-13,-3,2],[6,-8,2],[12,-6,2],[13,-1,2],[9,-1,2]])pearl13(cheeks,X,Y,r,1);
 amphibEye10(p,15,-10,5,4,m,true,true);
 amphibEye10(p,-1,-11,7,5,m,true,false);
 const tilt=R(-m.hurt*2+2*wind);
 // Lower the brow in two asymmetric fleshy folds before the tongue fires.
 flesh13(p[2],-14,-10,-12,-18,-10,-21,-4,-18,0,-18,6,-13+tilt,7,-10+tilt,-2,-13,-9,-13,-11,-9);
 flesh13(p[3],-13,-12,-11,-20,-6,-17,0,-17,4,-13+tilt,-3,-15,-9,-14);
 bow13(p[4],-12,-15,-10,-20,-6,-17);bow13(p[5],-8,-17,-3,-19,0,-16);
 bow13(ink,-9,-12,-4,-15,5,-10+tilt);
 bow13(p[4],-8,-13,-4,-16,6,-11+tilt);
 bow13(ink,10,-10,15,-14-tilt,21,-13);
 bow13(p[4],10,-11,15,-16-tilt,21,-14);
 bow13(p[1],-12,-7,-7,-2,1,-3);bow13(p[4],-10,-9,-6,-4,-1,-4);dot(p[5],-6,-6,2);
 if(!m.blink){line(marigold10[5],-4,-10,0,-10);dot(glint,2,-11,2);dot(ink,2,-10,1,2)}
 if(II){
  for(let i=0;i<3;i++){
   let x=-9-3*i,y=-14+3*i;
   if(B)shard11(x,y,10-i*2,3,-6);
   else arcTuft13(p,x,y,x-5,y-10+i,3,1.3,1)
  }
  if(A){
   arcTuft13(p,-6,-16,-11,-29,5,-1.7,1);arcTuft13(p,17,-14,23,-25,4,1.5,1);
   line(p[5],-9,-21,-5,-18);line(p[5],18,-15,21,-20)
  }
  bow13(p[4],-16,-10,-14,-5,-10,-2)
 }
 // Nasal fold, nostrils, lips and creased lower jaw.
 flesh13(p[3],5,-5,11,-7,17,-6,23,-4,25,-2,23,0,17,-1,10,0);
 bow13(p[4],9,-5,15,-8,23,-3);dot(p[5],13,-6,2);
 bow13(p[2],4,-2,7,-6,9,-6);dot(p[4],7,-3,2);dot(p[4],4,-1);dot(p[3],1,0,2);
 dot(ink,21,-3,2,1);dot(ink,15,-3,2,2);dot(p[5],14,-2);
 bow13(p[1],-16,-1,-9,-5,-4,0);bow13(p[3],-15,-2,-9,-3,-7,1);
 bow13(ink,-13,1,5,3,24,1,2);
 const jaw=R(6*step(u,.39,.455,.484,.573)+3*pulse(u,.495,.544,.623)+5*jump);
 if(jaw){flesh13(ink,-7,2,14,3,25,0,23,4+jaw,12,6+jaw,2,5+jaw);line(red[2],9,4+jaw,20,3+jaw)}
 flesh13(gum10[2],-14,0,-8,2,3,5+jaw,15,4+jaw,26,1+jaw,22,7+jaw,10,10+jaw,1,8+jaw);
 bow13(gum10[3],-11,3,8,9+jaw*1.6,22,3+jaw,3);
 bow13(gum10[4],-11,3,5,5+jaw*1.65,23,2+jaw);
 bow13(gum10[5],11,5+jaw,17,5+jaw,22,3+jaw);dot(gum10[2],16,6+jaw,2);
 bow13(gum10[2],-5,6+jaw,6,13+jaw,16,8+jaw);
 for(let k=0;k<4;k++){dot(gum10[2],k*5,5+jaw+k%2);dot(gum10[4],k*5-1,5+jaw+k%2)}
 if(jaw>2){
  flesh13(red[2],4,6,11,4+jaw*.72,19,3+jaw*.6,22,2+jaw,9,4+jaw);
  line(red[3],12,4+jaw*.82,19,3+jaw*.69)
 }


 if(!jaw){
   bow13(ink,-13,3,0,1,24,2);
   bow13(p[2],-12,0,-10,-2,-5,0);
   bow13(p[4],-9,1,-1,0,6,1);
   dot(gum10[4],-11,4,2);dot(p[3],5,-1);dot(p[4],9,0);
   if(II){line(gum10[4],13,3,14,0);dot(gum10[5],14,1);line(gum10[4],20,3,21,0)}
 }
 if(A){
  sac11(water,-12,4,12+f,11+f,true);
  for(let k=0;k<3;k++){
   let X=-20+4*k,Y=-8-k*3;
   disk(p[1],X,Y,3);disk(p[3],X+1,Y-1,2);dot(p[5],X+1,Y-2,2)
  }
 } if(B){
  path(ice[4],-7,4,6,6+jaw,16,5+jaw,24,2+jaw);
  for(let i=0;i<5;i++){
   let X=2+i*5,Y=5+jaw-(i===4?2:0),h=6+(i*7%5)+(i===4?5:0);
   poly(ice[2],X-3,Y,X+2,Y,X-1+i*.7,Y+h);line(ice[4],X,Y,X-1+i*.7,Y+h-1);dot(glint,X-1,Y+1,2)
  }
 }
 at();legToad10(m,true,true,bx,by,jump)
}

// Tailored on the GH-MYTO-V3-1 grid. Lights run down the camera-right contour.
const soot10=ramp('0d0e17 1a1b25 2d2c37 45434e 776462 bda58d e7c99b'),
 leather10=ramp('190f17 30191d 613124 985237 de9361 fcd896'),
 hide10=ramp('170e15 321923 713c36 a95f48 e99357 f9c888 ffe6b1'),
 ember10=ramp('171220 5c1420 a92821 f15826 ffa33a ffd77b fff3be'),
 dusk10=ramp('0c0b17 1d192c 342641 573653 89516e d28586 f8b197'),
 blood10=ramp('1a0e19 361122 701b32 b22d3d ea4b42 ff9864 ffe4aa'),
 indigo10=ramp('0d0d16 16162b 242444 3c3b63 72628a ab98b2 d8c9bc'),
 och10=ramp('201219 4e241b 854020 c97531 fdb958 ffe293 fff6ce'),
 ivory10=ramp('130e16 362331 694544 ac795a e1b87c fbe6a6 fffbdb');
function joint10(p,x,y,X,Y,r1,r2,b=.68){limb(p,x,y,X,Y,r1,r2,b,3)}

// Pose the forearm on a continuous arc between wrist and shoulder.
function hinge11(x,y,X,Y,r,b=1) {
 const dx=X-x,dy=Y-y,L=max(1,Math.hypot(dx,dy)),
  rise=min(r*.83,Math.sqrt(max(5,r*r-.25*L*L)))*b;
 return [R((x+X)*.5-dy*rise/L),R((y+Y)*.5+dx*rise/L)]
}

// Warm key along upper-right planes, cool bounce beneath. Local anatomical axes stay on the bone.
const smelt13=ramp('100c16 331820 6a3240 984339 cc6846 f69c57 ffda88 fff1c0'),
 mule13=ramp('100f17 241e2d 3e343e 605159 957166 c2947c e6c394 ffe0ac'),
 steel13=ramp('0b0e18 1e1e30 38384a 58596a 84919c aecad1 eafae9'),
 paper13=ramp('1a101b 49212c 7f3b35 ac6443 d9a667 f9d691 fff6cf'),
 ruby13=ramp('140c19 320e24 5c142f 92223b b53543 e65449 ff9161 ffd884');
function tendon13(p,x,y,X,Y,r,w,wide=1,force=.4){
 const dx=X-x,dy=Y-y,L=max(1,Math.hypot(dx,dy)),u=dx/L,v=dy/L;
 const side=(v+u<0?-1:1);
 const coord=(h,d)=>[x+dx*h+v*side*d,y+dy*h-u*side*d];
 // Belly of the flexor near the elbow, narrow tendons above the distal wrist.
 const l=R(max(r,w)+wide+2);
 for(let b=R(min(y,Y))-l;b<=max(y,Y)+l;b++){
  for(let a=R(min(x,X))-l;a<=max(x,X)+l;a++){
   const h=(a-x)*u+(b-y)*v,d=((a-x)*v-(b-y)*u)*side,f=sat(h/L),t=4*f*(1-f);
   const taper=r+(w-r)*f+wide*t*(1.15-f*.65),oi=h-L*f;
   const shift=force*t;
   const dd=d-shift,k=dd*dd+oi*oi;
   if(k>taper*taper)continue;
   const N=dd/taper,end=oi/taper;
   const light=((v*.7+u*.88)*side*N+(u*.7-v*.88)*end)+.17-.38*(N*N+end*end);
   let col=light<-.4?1:light<-.04?2:light<.22?3:light<.52?4:light<.7?5:6;
   if(f>.47&&N<.5)col=max(1,col-1);
   if(f>.2&&f<.53&&N<-.27&&N>-.61)col+=1;
   if(f>.38&&f<.8&&N>.16&&N<.33)col=5;
   if(f<.12&&N<.5)col=max(1,col-1);
   if(k>(taper-1.05)*(taper-1.05))col=0;
   else if(N>-.18+.32*f&&N<.015+.39*f&&f>.1&&f<.64)col=max(1,col-1);
   dot(p[col],a,b)
  }
 }
 if(L>=9){
  path(p[2],...coord(.15,-.2*r),...coord(.45,-.04*r),...coord(.74,.25*w));
  path(p[1],...coord(.38,-.7*r),...coord(.52,-.55*r),...coord(.58,-.35*r));
  line(p[4],...coord(.2,-.25*r),...coord(.4,-.23*r));
  line(p[3],...coord(.27,-.55*r),...coord(.39,-.45*r));
  dot(p[6],...coord(.27,.75*r),2);
  path(p[5],...coord(.22,.62*r),...coord(.32,.68*r),...coord(.54,.65*w));
  path(p[4],...coord(.7,.44*w),...coord(.84,.55*w),...coord(.92,.44*w));
  dot(p[3],...coord(.42,-.45*r),2)
 }
}
function fist13(p,x,y,worker){
 at(x,y);
 const shade=worker?leather10:indigo10;
 // Wrist held partly supinated, knuckle row wraps around the grip.
 poly(ink,-8,-2,-5,-5,-2,-5,0,-6,3,-6,5,-4,7,-4,7,-1,6,0,6,2,4,3,3,5,0,6,-3,5,-7,4);
 poly(p[1],-7,-2,-4,-4,0,-5,3,-5,6,-3,6,0,4,3,2,5,-2,4,-6,3);
 poly(p[3],-5,-2,-3,-4,2,-5,4,-4,3,-2,-1,0,-2,3,-5,1);
 path(p[4],-3,-3,-1,-4,1,-4);dot(p[5],2,-5,2);
 for(let j=0;j<3;j++){
  const xx=5-j,yy=-2+2*j;
  path(p[1],xx-2,yy-1,xx,yy-2,xx+1,yy-1);
  line(p[4],xx-2,yy,xx,yy-1);
  dot(p[5],xx,yy-1);dot(p[2],xx,yy);dot(p[3],xx-3,yy+1)
 }
 path(p[1],-5,-2,-2,-2,0,-1,2,-1,2,1,-2,2);
 path(p[4],-5,-2,-2,-3,1,-1);line(p[3],-4,-1,0,0);dot(p[5],0,-2,2);
 path(ink,-7,-3,-5,0,-5,4);line(shade[3],-7,-2,-6,3);dot(och10[4],-7,-3,2);
 at()
}
function shoulder13(p,x,y,m,size=1){
 at(x,y);
 const g=och10,W=R(10*size),top=R(-11*size);
 // Hammered asymmetric scalloped pauldron. Staggered blooms of reflected light.
 poly(ink,-W-2,6,-W,0,-W,-4,-W+3,-8,-4,top,-1,top-1,4,top,8,-7,10,-3,10,2,8,2,6,5,2,6,-5,4);
 poly(p[1],-W,4,1-W,-3,3-W,-7,-4,top+1,1,top,6,-8,9,-3,9,1,6,3,1,5,-5,3);
 poly(p[2],1-W,1,2-W,-5,-5,-8,1,top+1,5,-8,8,-4,8,-1,3,-3,-3,-3,-6,0);
 poly(p[3],3-W,-4,-4,-8,1,top+1,6,-7,8,-3,4,-5,0,-5,-4,-4);
 path(p[4],-5,-8,-1,top+1,3,top+1,7,-6,8,-4);
 line(p[5],1,top+1,4,top+2);dot(p[6]||p[5],3,top+1,2);
 path(p[3],-8,1,-3,0,2,1,8,0);
 path(g[3],-W,3,-6,1,0,3,4,3,8,1);line(g[5],4,3,7,2);dot(p[4],5,-3,2);
 line(p[1],-4,-8,-1,-5);line(p[3],-5,-6,-2,-4);
 rivet(-5,-1,g);
 if(m.A){path(ember10[4],-4,-1,-2,-2,3,-1,6,-2);line(ember10[5],1,-1,3,-1)}
 if(m.B){path(p[1],-5,-4,0,-6,4,-5);line(p[3],-4,-3,0,-5);rivet(5,0,g)}
 at()
}

// An ash-stained cheek, a crooked bridge and lower lid catch the light out of the hood.
const coal13=[
 '...........kkk333444444333kkk',
 '.........kk233455654333321122kk',
 '.......kk234565433211223332211k',
 '......k234542112333454455443321k',
 '.....k2453221123334v46655444321k',
 '....k25321112112344554v55433211k',
 '...k24321112211k122334443334454k',
 '..k23321221k333333111223332222kk',
 '.k233211211k45555433211133211kkk',
 '.k232211211k1133445532113323ww1k',
 'k232121223322kkkkkkkkkk1432kkk1k',
 'k232112234432k1ooOwwO1k14432kk1k',
 'k23212123343211k1oo11k234543221k',
 'k222121224432222kkkkk2434564321k',
 'k2221112133322223343222344554332k',
 '.k22111212212234565442223345654321k',
 '.k221211123122334443211121233454332k',
 '..k22112121121122221134432112334321k',
 '..k12111221112111kk11211111kk1111kk',
 '...k111211221122k333322222222321k',
 '....kk112122331k3344333223333321k',
 '......k11123222211122233332221111k',
 '.......kk112222111kkk111111kk111k',
 '.........kk1111111111kk11111111k'
];
function coalHead13(m,hx,hy,gather,chop,slack){
 const f=smelt13,p=mule13,g=och10,e=ember10;
 const bd=R(2*gather-3*chop+2*slack+1.6*S(m.t*PI-2)+2*m.hurt);
 at(hx,hy);
 // Cowl along the nape, the straps and the neck.
 poly(ink,-23,10,-21,1,-20,-6,-17,-10,-14,-13,-10,-17,-5,-19,1,-20,7,-19,11,-17,14,-13,15,-9,4,0,-6,9,-14,12);
 poly(p[1],-22,9,-20,2,-19,-6,-13,-13,-5,-18,2,-19,9,-17,13,-13,14,-9,4,0,-7,8,-14,11);
 poly(p[2],-20,6,-18,-5,-11,-13,-5,-17,1,-19,7,-18,11,-14,-2,-12,-13,-3);
 poly(p[3],-15,-8,-10,-14,-4,-17,1,-18,7,-17,10,-15,2,-15,-6,-12);
 path(p[5],-10,-13,-6,-16,0,-18,6,-17,10,-15);line(p[4],-18,-4,-14,-8);
 path(p[3],-21,6,-18,1,-16,-4,-9,-8);
 path(p[4],-19,4,-15,1,-13,-3,-9,-6);line(p[3],-16,6,-12,2);
 // Stippled ash, ear cartilage, glabella, sockets and heavy alar wing.
 stamp(-16,-14,coal13,{k:ink,v:f[2],1:f[1],2:f[2],3:f[3],4:f[4],5:f[5],6:f[6],o:e[3],O:e[4],w:e[5]});
 poly(p[1],-18,5,-15,-7,-10,-12,-5,-14,4,-15,10,-14,15,-11,11,-11,8,-12,0,-12,-7,-9,-11,-4,-10,0,-14,7);
 path(p[4],-17,2,-14,-5,-10,-10,-3,-14,3,-15,11,-13,14,-11);
 line(p[5],-7,-11,-2,-14);dot(p[6],-1,-14,3);
 path(p[2],-13,-3,-10,-7,-6,-9);path(p[3],-14,-1,-11,-4,-10,-3,-8,2);
 // Thick uneven brows fork upward. The far eye foreshortens against the nasal bridge.
 path(p[1],-6,-7,-2,-8,2,-7,6,-5);path(p[3],-5,-8,-2,-9,2,-8,6,-6);
 line(p[5],-3,-9,1,-8);dot(p[6],0,-8,2);line(p[4],10,-6,14,-8);
 path(ink,-5,-6,0,-6,6,-4);line(ink,10,-5,14,-6);
 line(black,11,-4,14,-4,2);
 if(m.blink){line(f[1],-3,-3,5,-3,3);line(f[3],-3,-3,4,-2)}
 else {dot(e[4],11,-4,3,2);dot(e[5],12,-4,1,2);dot(glint,13,-4);dot(glint,3,-3,2);dot(f[4],0,-1,3)}
 path(f[4],-3,1,0,2,4,1);dot(f[6],0,1,2);dot(f[2],-2,2);
 path(f[5],9,-3,10,-1,13,0,15,2);dot(f[6],14,1,2);dot(f[1],9,2,3);
 // Swept beard locks continue below the chin. Braids lag the head by a few pixels.
 poly(ink,-10,-2,-6,1,-2,3,3,4,6,3,10,5,16,3,15,10,12,12,12+bd,18,8+bd,16,5+bd,20,1+bd,16,-2,18,-5,12,-9,12,-11,5);
 poly(p[1],-10,0,-5,3,0,5,7,5,14,5,14,9,10,12,11+bd,16,8+bd,14,5+bd,18,0,13,-1,15,-5,10,-8,10);
 poly(p[2],-9,1,-5,4,2,6,12,6,10,10,7,12,6+bd,16,3,13,-3,9,-4,11,-7,7);
 path(p[3],-9,1,-4,5,0,6);path(p[4],-8,3,-4,7,-4,9);
 path(p[3],-8,5,-6,8,-5,9);path(p[4],-4,9,-2,12,-1,12);
 path(p[3],-1,8,2,10,3+bd,15);path(p[4],2,10,5,12,6+bd,16);
 path(p[3],7,10,9,11,10+bd,15);line(p[5],7,11,9,12);dot(p[4],11+bd,16);
 path(p[2],-3,5,1,4,6,3,10,4,14,4,15,6);
 path(p[4],-1,5,4,3,8,4,13,4,15,6);dot(p[6],6,4,2);dot(p[5],13,5,2);
 poly(black,1,7,4,6,10,6,14,7,11,10,5,10);line(ivory10[4],4,7,10,7);dot(ink,7,7);
 line(e[3],7,9,10,9);dot(e[5],10,9);dot(e[3],3,14);dot(e[4],5+bd,16);
 if(m.II){
 const h=m.A?g:steel13;
 poly(ink,-20,2,-20,-8,-18,-13,-14,-18,-8,-21,-1,-23,6,-22,11,-20,15,-16,16,-12,20,-10,19,-8,12,-10,6,-11,-1,-10,-7,-7,-11,-2,-14,4);
 poly(h[1],-19,1,-19,-7,-16,-14,-13,-17,-7,-20,-1,-22,6,-21,11,-19,14,-16,16,-11,18,-10,10,-11,6,-12,0,-11,-7,-8,-13,-1,-14,3);
 poly(h[2],-17,-4,-16,-11,-12,-17,-4,-20,3,-21,9,-19,13,-15,10,-14,5,-14,-3,-12,-10,-8);
 poly(h[3],-12,-12,-8,-17,-2,-20,4,-21,10,-18,12,-15,5,-16,-2,-15,-6,-13);
 path(h[4],-8,-17,-3,-20,4,-21,10,-18,13,-15);line(h[5],1,-20,6,-20);
 path(h[1],-1,-21,-4,-18,-5,-13);path(h[4],1,-21,-2,-18,-3,-13);
 path(g[3],-16,1,-11,-5,-6,-9,0,-12,6,-13,14,-12,17,-10);line(g[5],3,-13,7,-13);
 rivet(-13,-6,g);rivet(-16,-1,g);
 if(m.A)for(let i=0;i<3;i++){
  const q=-13+i*8,z=-16-i*2;
  poly(ink,q-2,z+2,q-7,z-5,q-7,z-10,q,z-5,q+4,z+1);
  poly(steel13[2],q-2,z+1,q-6,z-6,q-6,z-8,q+1,z-3,q+3,z);line(steel13[4],q-6,z-8,q+2,z-2);line(steel13[6],q-6,z-8,q-4,z-6)
 }
 if(m.B){
  poly(ink,-7,4,-2,1,4,0,10,4,17,3,17,11,14,15,10,17,5,16,-2,13,-5,10);
  poly(h[2],-6,4,3,1,10,5,16,4,16,10,13,14,10,16,4,14,-3,10);
  poly(h[3],-4,4,3,2,10,5,15,4,15,8,10,8,4,6,-3,7);
  path(h[5],-4,4,3,1,9,4,15,4);path(g[3],1,12,8,15,12,14,15,11);rivet(-3,6,g);
  for(let i=0;i<4;i++){let xx=3+3*i,yy=i>2?6:5+i;line(ink,xx,yy,xx,yy+5,2);line(e[3],xx,yy+1,xx,yy+4);dot(e[5],xx,yy+1)}
 }
 }
 at()
}


function poseLeg10(m,worker){
 const {x,y,walk,walkT,hip,wind,write,II,hurt,seal}=m,weight=worker?step(m.u,.31,.448,.72,.90):0,
 raise=worker?pulse(m.u,.269,.37,.45)+.55*pulse(m.u,.72,.81,.9):0;
 for(const d of [1,-1]){
   const f=walkT+(d>0?PI:0),lift=walk*max(0,S(f))+(d>0?raise:0),
   foot=R(d*(worker?13:10)+walk*(worker?9:8)*C(f)+(d>0?5*weight:0)),sole=-4-R(6*lift)-(d>0?2:0),
   hipX=R(x*.77)+d*6,hipY=y-(worker?26:24),k=R((foot+hipX)*.51+5+(worker?(d>0?2:-2):-2*d)+3*lift+3*wind+2*hurt+2*weight),z=R((sole+hipY)*.5-2*lift-1),
   p=worker?leather10:indigo10, guard=II?(worker?iron:och10):p;
   joint10(worker?soot10:dusk10,hipX,hipY,k,z,6,4,.65);
   tendon13(worker?mule13:steel13,k,z,foot,sole,4.5,3.3,.33,.2);
   path(p[1],k+1,z+1,k+3,z+2,foot+2,sole-1);
   line(p[4],k+2,z+2,foot+2,sole-3);
   at(k,z);poly(ink,-6,-3,3,-4,6,-3,5,0,-1,3,-5,2);
   poly(guard[2],-5,-2,4,-3,3,-1,0,1,-4,1);line(guard[4],0,-2,4,-3);dot(och10[3],-3,0,2);
   if(II){line(och10[2],-4,2,2,0);dot(och10[5],-1,1)}at();
   path(ink,k-1,z+4,k+2,z+5,k+3,z+4);line(p[4],k,z+4,k+3,z+3);at(foot,sole);
   const roll=R(walk*3*max(0,-C(f))*max(0,S(f)*2)),toe=R(walk*2*C(f)*lift);
   poly(ink,-5,-2,-2,-6,3,-4,5,-1,10,1-toe,11,4-toe,0,5,-5,4-roll);
   poly(p[1],-4,-2,-2,-4,2,-3,5,0,10,2-toe,9,3-toe,-4,3-roll);
   poly(p[2],-2,-2,1,-3,4,0,9,1-toe,8,2-toe,0,2);
   path(p[4],-2,-2,1,-3,4,0,8,1-toe);line(p[3],-3,3-roll,7,3-toe);dot(p[5],4,0,2);
   path(ink,-3,-2,0,0,3,-1);line(p[3],-2,-3,0,-2);
   if(worker){path(iron[2],-4,2,-3,1,1,1,2,-2,4,0);line(och10[4],0,0,2,-1);dot(ink,0,2,2);line(iron[2],6,1-toe,9,2-toe,2);dot(iron[4],7,1-toe,2);dot(och10[3],1,-1,2)}else{dot(och10[4],0,-1,2,2);line(ink,0,3,-4,3)}
   at()
 }
}
function knuckles10(p,x,y,wrist){
 at(x,y);
 poly(ink,-7,-2,-4,-6,1,-6,5,-3,6,0,4,5,-1,6,-6,3);
 poly(p[1],-6,-1,-3,-5,1,-5,4,-2,5,0,3,4,-1,5,-5,2);
 poly(p[3],-4,-2,-3,-4,2,-4,4,-2,2,1,-2,1);
 for(let i=0;i<3;i++){const a=i*2-2,b=R(i*.6)-1;line(p[2],a,b,a-1,b+3);dot(p[4],a,b-1,1,2);dot(p[3],a-1,b+2)}
 path(p[4],-4,-2,-2,-5,0,-5,3,-3);dot(p[5],1,-4,2);path(p[1],-5,-1,-2,-2,1,-1);dot(p[4],-3,-3,3);
 line(p[1],-4,-1,1,1,2);line(p[3],-5,-2,0,0);dot(p[5],-1,0,2);
 if(wrist){line(ink,-7,-3,-6,3,3);line(och10[3],-7,-3,-6,3);dot(och10[5],-7,-3)}
 at()
}

function hearth10(m,X,Y){
 const {II,A,B,load,u,wind,t}=m,w=B?19:II?16:12,heat=step(u,.10,.155,B?.2:.55,B?.38:.635);
 at(X,Y);
 const l=leather10,r=II?iron:och10,v=ember10;
 if(II&&!A&&!B){
  for(const j of [-1,1]){let cx=j*(w-5);
   line(ink,cx,-35,cx+3,17,6);line(l[2],cx,-35,cx+3,17,4);line(l[4],cx+1,-35,cx+4,15);
   metal(iron,cx,-32,3,2);metal(iron,cx+3,14,3,2)
  }
  line(ink,-8,14,16,16,4);line(iron[2],-8,14,16,16,2);line(iron[4],-6,13,16,15)
 }
 poly(ink,-w,-15,-w+1,-22,-5,-24,w-2,-22,w,-17,w-4,11,0,14,-w+4,11);
 poly(l[1],1-w,-15,1-w,-20,w-2,-20,w-1,-15,w-5,10,1,12,-w+5,10);
 for(let i=0;i<7;i++){
   let k=w-2-R(i*.5),h=-13+3*i;
   poly(l[2],1-k,h-1,0,h+1,k-2,h, k-2,h+2,1,h+3,1-k,h+1);
   path(l[3],1-k,h-1,1,h,k-3,h-1);line(l[4],2,h,k-3,h-1);
   for(let j=0;j<4;j++){let sx=R((j-1.6)*k*.5);line(l[1],sx,h-1,sx,h+1);dot(l[(j+i)%2?2:4],sx+1,h+(j===0?-1:0),1,2)}
   if(heat>.5&&!B){line(v[3],4,h+1,7,h);dot(v[4],3,h+1)}
 }
 for(let d of [-1,1]){line(l[1],d*(w-2),-16,d*(w-5),8,3);line(l[3],d*(w-2),-16,d*(w-5),7);dot(l[4],d*(w-5),7)}
 poly(ink,-w+3,6,0,8,w-3,6,w-3,11,0,14,-w+3,11);
 path(r[2],-w+4,8,0,10,w-4,8);path(r[3],-w+5,9,0,11,w-5,9);
 path(l[3],2-w,-8,2-w,1,5-w,8);line(l[4],4-w,1,5-w,5);path(l[1],-6,-10,-5,2,-3,7,-1,8);line(l[3],-4,-6,-2,6);dot(l[4],-3,-2,1,2);if(II){path(iron[2],-w+2,-9,0,-7,w-2,-9);path(iron[4],-w+2,-10,0,-8,w-2,-10);rivet(-6,-8,och10)}
 for(let i=0;i<5;i++){
   let x=R((i-2)*(w-4)/2),y=-19-[0,4,3,5,1][i]+R(load*2);
   poly(ink,x-6,y+3,x-5,y-3,x-1,y-6,x+4,y-4,x+5,y+1,x+1,y+5);
   poly(soot10[2],x-5,y+1,x-4,y-3,x,y-5,x+4,y-3,x+3,y+1,x-2,y+4);
   path(soot10[4],x-4,y-3,x,y-5,x+3,y-3);line(soot10[1],x+1,y-3,x-1,y);
   path(v[heat>.28?3:2],x-3,y+1,x,y-1,x+2,y+1,x+4,y);
   if(heat>.25){path(v[4],x-2,y,x+1,y-1,x+2,y);dot(v[5],x,y-1,2,2)}
 }
 if(A){
   for(let i=0;i<6;i++){
    let xx=-13+i*5,yy=-23+abs(i-2)*2,h=R((7+3*S(PI*4*t+i*.93)+6*heat)*(1-.14*abs(i-2)));
    poly(v[1],xx-3,yy,xx-3,yy-h*.41,xx-6,yy-h-4,xx+2,yy-h*.52,xx+4,yy-3,xx+1,yy+1);
    poly(v[3],xx-2,yy,xx-4,yy-h,xx+2,yy-3,xx+2,yy);
    line(v[4],xx,yy,xx-2,yy-h*.5);dot(v[5],xx,yy,2)
   }
 }
 const h=II?7:4;
 poly(ink,-w-1,-21,0,-18,w+1,-21,w,-20+h,0,-16+h,-w,-19+h);
 poly(r[1],-w,-20,0,-17,w,-20,w-1,-20+h,0,-17+h,-w+1,-20+h);
 path(r[3],-w,-20,0,-17,w,-20);line(r[4],4,-18,w-1,-20);
 if(II){path(r[2],1-w,-17,0,-14,w-1,-17);for(let i of [-10,-2,8])rivet(i,-14-R(abs(i)/5),och10)}
 if(B){
  const q=step(u,.005,.075,.119,.162),hi=R(26*q),diff=R(19*q);
  for(let i=0;i<2;i++){
   let xx=-w-3+7*i,dy=-30-9*i;
   poly(ink,xx-4,-3,xx-4,dy,xx-6,dy-1,xx-5,dy-5,xx+5,dy-7,xx+5,dy-2,xx+3,dy-1,xx+5,-1);
   poly(iron[1],xx-3,-5,xx-3,dy-2,xx+3,dy-3,xx+4,-4);line(iron[3],xx,dy,xx+2,-6,2);
   line(och10[3],xx-4,dy-4,xx+4,dy-6,2);line(och10[5],xx+1,dy-5,xx+4,dy-6);
   for(let j=0;j<2;j++){line(iron[2],xx-3,dy+4+j*5,xx+3,dy+3+j*5,2);dot(iron[4],xx+2,dy+3+j*5,2)}
  }
  for(let i of [-1,1]){line(ink,i*13,-12,i*12,6,6);line(iron[2],i*13,-12,i*12,6,4);line(iron[3],i*13+1,-11,i*12+1,4);rivet(i*13,-9,gold);rivet(i*12,5,gold)}
  poly(ink,-w-1,-21,-w+1,-26,1-diff*.55,-34-hi*.5,w-diff,-27-hi,w+1-diff,-21-hi,0,-18);
  poly(iron[1],-w,-22,2-w,-25,-diff*.55,-32-hi*.5,w-1-diff,-27-hi,w-diff,-22-hi,0,-19);
  poly(iron[2],-w+2,-25,0-diff*.55,-32-hi*.5,w-2-diff,-27-hi,1-diff*.55,-23-hi*.5);
  path(och10[3],-w+1,-25,-diff*.55,-32-hi*.5,w-1-diff,-27-hi);line(iron[4],0-diff*.55,-31-hi*.5,7-diff*.75,-29-hi*.7);
  path(och10[2],0-diff*.55,-32-hi*.5,1-diff*.55,-25-hi*.5,0,-18);rivet(-1,-18,och10);
  poly(ink,-8,-10,0,-12,8,-10,8,4,0,9,-8,4);poly(iron[2],-7,-9,0,-11,7,-9,7,3,0,7,-7,3);path(och10[4],-6,-9,0,-10,6,-9,6,3,0,7);
  poly(iron[1],-4,-7,4,-7,4,2,0,4,-4,2);line(v[3],-2,-5,2,-5);dot(v[4],-2,-5,1,5);dot(v[3],1,-5,1,5)
 }
 at()
}
function charcoal(m){
 const {x,y,II,A,B,load,hip,t,wind,push,walk,walkT,back,hurt,u}=m,
 chop=step(u,.47,.56,.594,.80),over=pulse(u,.56,.6,.70),
 gather=step(u,.22,.46,.463,.55),slack=pulse(u,.58,.68,.85),
 drift=S(t*PI-.68),stride=walk*C(walkT),
 tx=x+2+R(3*chop-5*gather+2*load+over-3*hurt),ty=y-46+R(5*chop+2*over-4*gather+drift+load),
 hx=tx+8+R(3*chop-2*gather-3*hurt+stride),hy=ty-11+R(3*chop+2*load+2*gather+1.3*S(t*PI-1.6)+2*over),
 bx=tx-23-R(gather*2)+R(m.lag-3*chop-2*stride),by=ty+2-R(chop*5)+R(load*3+4*gather+2*slack+1.3*S(t*PI-2.6)),
 p=soot10,l=leather10,em=ember10;
 poseLeg10(m,true);hearth10(m,bx,by);line(ink,bx+4,by+4,tx-7,ty-6,7);line(och10[2],bx+4,by+4,tx-7,ty-6,4);line(leather10[4],bx+3,by+3,tx-7,ty-7);rivet(bx+4,by+4,och10);
 const handX=tx+17+R(3*stride-1*chop-24*gather+3*load-2*slack-5*hurt),
 handY=ty+16+R(-15*gather-8*chop+4*over-5*load+2*S(t*PI-1.84)+4*stride-4*hurt-5*S(PI*chop)),
 angle=-.40-gather*1.81+chop*.41+over*.22+slack*.31+stride*.17+.05*S(PI*t-2.1)-hurt*.48,
 cs=C(angle),sn=S(angle),pos=(a,b)=>[handX+cs*a-sn*b,handY+sn*a+cs*b],
 wrist=pos(7,0),rear=hinge11(tx+8,ty+1,...wrist,12,-1);
 joint10(hide10,tx+7,ty,...rear,6,4);joint10(l,...rear,...wrist,5,4);
 at(tx,ty);
 const v=R(3*wind-5*chop+2*m.lag);
 poly(ink,-18,2,-15,-8,-5,-14,10,-10,14,2,9,14,12,25,-2,28,-19+v,21,-14,10);
 poly(p[1],-17,2,-14,-8,-5,-13,10,-9,13,2,8,14,11,24,-2,27,-18+v,21,-13,10);
 poly(p[2],-15,-2,-11,-10,-4,-12,7,-7,8,5,0,8,-10,5);
 poly(l[1],-11,6,9,4,8,13,11,23,2,26,-9,23,-14+v,20);
 poly(l[2],-4,8,7,6,7,13,10,23,1,24,-3,21);
 path(l[3],6,12,5,18,8,21);path(l[3],-8,20,-1,22,10,20);line(l[4],2,22,8,21);path(p[2],-15+v,19,-9,13,-11,19,-8,20);
 if(II){path(och10[3],-12+v,19,-5,23,2,25,9,23);line(och10[5],3,24,7,23);line(l[4],4,16,6,19)}
 if(B){for(let j=0;j<3;j++){let off=R(v*(1+j)/3);line(ink,-11+off,14+4*j,5,17+4*j,4);line(iron[2],-11+off,14+4*j,6,17+4*j,3);line(iron[3],-9+off,13+4*j,6,16+4*j);dot(iron[4],5,16+4*j,2)}}
 
 path(l[1],-7,17,0,19,3,16);path(l[3],-2,11,-1,16,-3,20);
 line(ink,-13,9,9,12,6);line(l[2],-13,9,9,12,3);line(l[4],-13,8,9,11);rivet(5,11,och10);
 line(ink,-14,-7,6,7,6);line(l[3],-14,-7,6,7,4);line(l[4],-12,-7,6,6);line(l[1],-11,-4,5,8);rivet(-1,2,och10);at();
 coalHead13(m,hx,hy,gather,chop,slack);
 const blade=A?16:II?10:8;
 line(ink,...pos(-23,0),...pos(25,0),5);line(l[2],...pos(-22,0),...pos(24,0),3);line(l[4],...pos(-21,-1),...pos(21,-1));line(l[1],...pos(-19,1),...pos(18,1));
 line(och10[3],...pos(-22,-2),...pos(-22,2),2);
 poly(ink,...pos(16,-3),...pos(24,-blade),...pos(36,-blade),...pos(35,-2),...pos(32,-1),...pos(36,1),...pos(34,blade),...pos(23,blade-1),...pos(16,3));
 poly(iron[1],...pos(17,-2),...pos(25,1-blade),...pos(35,1-blade),...pos(33,-2),...pos(30,-1),...pos(35,2),...pos(33,blade-1),...pos(23,blade-2),...pos(17,2));
 poly(iron[2],...pos(18,-1),...pos(24,1-blade),...pos(35,1-blade),...pos(32,-2),...pos(25,1),...pos(27,blade-2),...pos(22,blade-3));
 poly(iron[3],...pos(21,-2),...pos(25,2-blade),...pos(35,1-blade),...pos(29,3-blade),...pos(25,4-blade));
 line(iron[4],...pos(26,1-blade),...pos(34,1-blade));line(iron[3],...pos(34,2),...pos(33,blade-2));line(iron[4],...pos(34,-2),...pos(34,2-blade));
 if(II){line(och10[3],...pos(20,-3),...pos(20,3));line(och10[5],...pos(20,-2),...pos(20,0));line(och10[3],...pos(24,0),...pos(30,0))}
 if(A){
   line(och10[3],...pos(24,-12),...pos(24,12),2);
   for(let i of [-1,1]){line(iron[3],...pos(26,3*i),...pos(31,12*i),2);line(iron[4],...pos(27,4*i),...pos(31,11*i));rivet(...pos(24,10*i),och10)}
   line(och10[4],...pos(20,0),...pos(31,0));line(em[4],...pos(34,3),...pos(33,13));line(em[5],...pos(34,5),...pos(34,8))
 }
 if(B){line(och10[3],...pos(23,-5),...pos(23,6),2);line(och10[4],...pos(28,-6),...pos(28,6));rivet(...pos(24,-1),och10)}
 
 if(u>.155&&u<.57&&!B){for(let i=0;i<4;i++){const a=26+(i%3)*3,b=-blade+4+4*(i%2);disk(em[1],...pos(a,b),3);disk(em[3],...pos(a,b),2);dot(em[4],...pos(a,b-1),2,2);dot(em[5],...pos(a+1,b-2))}}
 fist13(mule13,...pos(8,0),true);
 const ax=tx-12+R(6*chop+2*over),ay=ty+3+R(-3*gather),grip=pos(-8,0),
 ex=tx-15+R(10*chop-7*gather-3*load+stride*2),ey=ty+20-R(13*gather+4*chop-2*slack+drift*-2);
 
 const skin13=smelt13;
 tendon13(skin13,ax,ay,ex,ey,7,4.8,1.55);
 at(ax,ay);path(soot10[2],-5,0,-1,-5,4,-3,6,0);at();
 if(II)shoulder13(A?och10:steel13,ax,ay,m,1.04);
 else {
   at(ax,ay);
   path(soot10[1],-7,-3,-5,-7,-1,-9,4,-8,7,-4,8,-1,6,1);
   poly(soot10[2],-7,-3,-5,-7,0,-9,5,-7,7,-3,6,0,3,-2,-2,-2,-4,0,-8,1);
   path(soot10[4],-6,-4,-3,-7,2,-8,6,-5);line(soot10[5],-2,-7,2,-8);
   path(l[3],-8,1,-5,0,-2,-2,2,-2,6,0);line(och10[4],2,-2,6,0);dot(soot10[3],-5,-3,2);
   at()
 }
 tendon13(skin13,ex,ey,...grip,5.4,3.8,1.52,1.1);
 at(ex,ey);
 path(skin13[2],-6,-1,-4,2,0,4,4,4);line(skin13[3],-4,2,-1,3);
 path(skin13[4],-5,-1,-2,-3,2,-3,5,-2);line(skin13[5],-1,-3,1,-3);dot(skin13[2],-2,0,2);dot(skin13[4],2,2);at();
 const [gx,gy]=grip;
 path(skin13[2],ex+3,ey+1,mix(ex,gx,.49),mix(ey,gy,.49)+1,gx-5,gy+2);
 line(skin13[5],ex+3,ey-2,mix(ex,gx,.58),mix(ey,gy,.58)-3);
 const wx=mix(ex,gx,.74),wy=mix(ey,gy,.74);
 line(ink,wx-2,wy-5,wx+1,wy+5,3);line(l[2],wx-2,wy-5,wx+1,wy+5,2);line(och10[4],wx-1,wy-4,wx,wy);
 path(skin13[1],ex-5,ey+1,ex-2,ey+4,ex+3,ey+5);line(skin13[4],ex-4,ey,ex-2,ey+2);
 if(gx-ex>10){path(skin13[3],ex+6,ey-4,ex+9,ey-3,ex+11,ey-3);line(skin13[6],ex+4,ey-5,ex+6,ey-5);dot(skin13[2],ex+8,ey);dot(skin13[4],ex+9,ey+1)}
 fist13(mule13,...grip,true)
}

// Profiled helical horns. The flutes diminish toward the point.
function ram13(m,hx,hy,far){
 const {II,A,B}=m,k=far?.8:1;
 const p=B?mule13:II&&!A?steel13:ivory10,g=och10;
 const pts=B?[[-5,-9,6.4],[-11,-13,6.8],[-18,-14,5.1],[-24,-16,4.2],[-29,-20,3.8],[-33,-25,2.4],[-36,-33,1.1]]
 :II?[[-6,-9,7],[-13,-11,6.8],[-19,-14,5.9],[-23,-19,5.7],[-24,-24,5.4],[-23,-29,4.3],[-19,-33,3.6],[-14,-35,2.7],[-10,-34,2],[-7,-31,1.3],[-7,-28,.5]]
 :[[-5,-9,5],[-11,-12,4.9],[-15,-16,4.1],[-17,-21,3.4],[-17,-25,2.8],[-15,-29,1.8],[-12,-31,.8]];
 at(hx+(far?19:0),hy+(far?-3:0));
 const nodes=pts.map(([x,y,r])=>[R(k*x),R(k*y),k*r]);
 function arc(rim){
  for(let i=1;i<nodes.length;i++){
    const [x,y,a]=nodes[i-1],[u,v,b]=nodes[i],n=max(abs(u-x),abs(v-y));
    for(let j=0;j<=n;j++){
     const w=R(mix(x,u,j/n)),z=R(mix(y,v,j/n)),r=R(mix(a,b,j/n));
     if(rim){disk(ink,w,z,r+1);continue}
     disk(p[1],w,z,r);if(r>=2)disk(p[2],w,z-1,r-1);
     if(r>2)disk(p[far?2:3],w+1,z-1,r-2);
     if(j===0&&r>2){const c=(v-y)/n,e=(u-x)/n;line(p[1],w-c*r*.8,z+e*r*.8,w+c*r*.85,z-e*r*.85)}
    }
  }
 }
 arc(true);arc(false);
 // Tapered bands follow the changing tangent around the curl.
 if(!B&&II){
  const pt=(x,y)=>[k*x,k*y];
  poly(p[2],...pt(-10,-9),...pt(-18,-12),...pt(-25,-17),...pt(-28,-23),...pt(-26,-29),...pt(-21,-34),...pt(-23,-28),...pt(-22,-21),...pt(-17,-17),...pt(-10,-14));
  path(p[3],...pt(-13,-12),...pt(-18,-14),...pt(-23,-19),...pt(-25,-23),...pt(-23,-29),...pt(-20,-32),...pt(-15,-34));
  path(p[4],...pt(-20,-21),...pt(-22,-26),...pt(-20,-30),...pt(-16,-32),...pt(-12,-33),...pt(-9,-32));
  path(p[5],...pt(-21,-25),...pt(-20,-29),...pt(-17,-31));
  line(p[4],...pt(-23,-30),...pt(-20,-33));line(p[5],...pt(-17,-35),...pt(-14,-36));
  path(p[3],...pt(-15,-16),...pt(-18,-18),...pt(-20,-21));line(p[5],...pt(-12,-14),...pt(-18,-17));
  for(let i=0;i<3;i++){line(p[1],...pt(-25-i,-19-4*i),...pt(-22-i,-19-3*i));line(p[3],...pt(-25-i,-20-4*i),...pt(-23-i,-20-3*i))}
 }else if(B){
  line(p[2],-31*k,-24*k,-24*k,-16*k,3);line(p[3],-30*k,-23*k,-24*k,-17*k);line(p[4],-31*k,-26*k,-27*k,-21*k);
  path(p[3],-19*k,-14*k,-14*k,-14*k,-9*k,-12*k);line(p[4],-16*k,-17*k,-11*k,-16*k);
  line(p[3],-24*k,-15*k,-19*k,-12*k)
 }else{
  path(p[3],-14*k,-13*k,-18*k,-19*k,-17*k,-24*k,-14*k,-28*k);
  path(p[4],-15*k,-15*k,-17*k,-20*k,-16*k,-25*k,-14*k,-28*k);
  line(p[3],-12*k,-10*k,-8*k,-9*k);dot(p[4],-13*k,-15*k,2);
 }
 for(let i=1;i<nodes.length;i++){
  const [x,y,a]=nodes[i-1],[u,v,b]=nodes[i],n=max(abs(u-x),abs(v-y)),c=(v-y)/n,e=(u-x)/n;
  const bright=p[far?3:4];
  line(bright,x+a*.42,y-a*.6,u+b*.42,v-b*.6);
  if(i<6&&a>3){
   line(p[1],x-c*a*.72,y+e*a*.72,x+c*a*.16,y-e*a*.16);
   line(bright,x-c*a*.48+e,y+e*a*.48+c,x+e,y+c);dot(p[5],x+a*.45,y-a*.55,2)
  }
  if(II&&(i===2||A&&i===4||B&&i===3)){
   line(ink,x-c*a,y+e*a,x+c*a,y-e*a,3);line(g[3],x-c*a,y+e*a,x+c*a,y-e*a);
   line(g[5],x-c*a*.63,y+e*a*.63,x,y)
  }
 }
 at()
}
function clerk13(m,hx,hy,write,settle,anticipation){
 const g=och10,f=ruby13,iv=ivory10,p=indigo10,{t,A,B,II}=m;
 ram13(m,hx,hy,1);ram13(m,hx,hy,0);
 at(hx,hy);
 // Sideburn, pointed helix and loop of a brass earring.
 poly(ink,-8,-5,-16,-7,-24,-8,-29,-11,-24,-3,-19,1,-14,4,-12,7,-6,6,-3,1);
 poly(f[2],-9,-4,-15,-6,-22,-7,-26,-9,-22,-3,-16,1,-12,4,-7,4);
 poly(f[4],-9,-4,-16,-6,-22,-7,-25,-8,-21,-4,-17,-3,-14,1,-10,2);
 poly(f[1],-10,-3,-19,-5,-16,-2,-12,1,-11,3,-8,2);
 path(f[6],-25,-8,-22,-7,-17,-6,-12,-6,-8,-4);line(f[5],-19,-4,-16,-3);dot(f[4],-12,0,2);
 const drift=R(S(t*PI-1.6)+2*write-3*settle);
 path(ink,-17,0,-18+drift,4,-16+drift,6,-13+drift,6,-12+drift,3,-13,1);
 path(g[3],-17,0,-17+drift,4,-15+drift,5,-13+drift,4,-13,1);
 dot(g[5],-16+drift,5,2);dot(g[4],-17,0,2);
 if(II){line(g[3],-20,-3,-22,1);dot(g[5],-22,0)}
 // Curved cranium and asymmetrical receding hairline.
 poly(ink,-13,-5,-12,-11,-8,-15,-3,-17,4,-17,9,-15,14,-10,14,-5,12,-2,14,4,12,10,8,12,4,13,-2,10,-6,8,-10,4);
 poly(f[2],-12,-6,-11,-11,-7,-15,1,-16,7,-15,12,-11,13,-6,11,-2,13,4,10,9,5,12,-3,8,-9,4);
 poly(f[4],-8,-7,-6,-12,-2,-15,5,-15,11,-11,12,-7,10,-4,12,5,9,8,2,7,-2,5,-6,6);
 poly(f[5],-7,-9,-3,-13,3,-15,8,-13,11,-10,8,-7,5,-6,0,-8);
 path(f[6],-7,-10,-3,-14,2,-15,7,-14,11,-11);dot(f[7],5,-14,3);
 path(f[3],-5,-11,1,-12,6,-10,9,-11);path(f[4],-1,-9,3,-8,5,-8,9,-10);line(f[6],3,-10,5,-9);
 path(ink,-12,-8,-13,-1,-11,4,-7,8,-10,2,-9,-6,-6,-12);
 path(p[3],-11,-9,-12,-5,-11,0,-8,6);path(p[4],-9,-11,-10,-7,-10,-3);
 // Taut brows, cheekbone and a projecting aquiline nose.
 poly(black,-8,-7,-2,-6,5,-3,2,0,-3,1,-6,-2);
 poly(black,8,-4,14,-8,13,-2,10,-1);
 path(p[1],-10,-8,-5,-9,0,-7,5,-5);path(iv[3],-10,-9,-5,-10,1,-7,5,-6);line(iv[5],-5,-10,-2,-9);
 path(iv[2],9,-6,12,-9,15,-9);line(iv[5],12,-9,14,-10);
 if(!m.blink){
   dot(g[4],-3,-4,5,3);dot(g[5],-2,-4,4,2);dot(ink,0,-4,1,3);dot(glint,1,-4);
   dot(g[5],10,-4,2,2);dot(glint,11,-4);
   if(write>.55)line(f[2],-3,-4,2,-3)
 }
 path(f[5],-6,-1,-3,1,1,2,4,0);line(f[6],-3,1,-1,1);
 path(f[2],-6,1,-3,3,1,4,4,3);path(f[6],-5,3,-2,4,0,4);
 poly(f[1],5,-4,8,-6,12,-2,16,0,19,3,18,6,14,7,9,5,5,4,3,2);
 poly(f[4],6,-4,8,-5,12,-1,16,1,18,3,17,5,12,4,8,2,5,3);
 poly(f[5],6,-4,8,-5,14,0,16,1,17,3,13,2,10,0);
 path(f[6],8,-5,11,-2,16,1,17,3);dot(f[7],14,0,2);dot(f[6],6,1,2);line(ink,6,3,9,4);dot(f[5],9,3);
 // One lens sits low over the cheek. The fine chain reaches his earring.
 path(g[2],-12,-5,-6,-4,-5,0,-2,3,2,3,5,1,5,-3,2,-5,-2,-6,-5,-4);
 path(g[4],-5,0,-2,2,2,2,4,1);dot(glint,-4,-4,2);line(iv[6],-4,-3,-2,-2);dot(g[5],2,2);
 path(g[3],-10,-5,-12,-2,-13,0);dot(g[5],-12,-2);
 if(II){
  path(g[2],-11,-11,-4,-16,4,-17,10,-15,14,-11);line(g[5],-3,-16,4,-17);
  rivet(-8,-13,g);path(g[3],-6,-15,-4,-13,2,-14,6,-13)
 }
 if(A){
   poly(ink,-11,-12,-15,-22,-6,-19,-2,-26,4,-20,11,-24,11,-12,4,-15,-3,-14);
   poly(g[2],-10,-13,-13,-20,-5,-17,-2,-24,4,-18,10,-22,9,-14,4,-16,-2,-15);
   path(g[4],-13,-20,-5,-17,-2,-24,4,-18,10,-22,9,-14);
   path(g[5],-8,-13,-1,-16,4,-16,9,-14);dot(f[4],-3,-21,3,4);dot(iv[6],-2,-21,2,2);dot(g[5],10,-22)
 }
 if(B){line(g[3],3,-5,11,-5);path(g[4],8,-5,13,-5,12,-2,9,0,7,-2,8,-5);dot(iv[6],11,-4)}
 path(f[2],-3,6,0,5,3,6,8,7,11,7);line(black,1,6,11,7,2);
 dot(iv[5],3,6,1,3);dot(iv[5],9,7,1,2);line(f[5],5,9,8,9);
 if(settle>.48){poly(black,3,6,10,7,8,10,5,10);line(f[4],5,9,8,9);dot(iv[5],4,6,1,2)}
 const bd=R(5*settle-3*anticipation-2*write+2*S(t*PI-2.1));
 poly(ink,-4,7,1,9,6,10,12,9,9,14,6+bd,19,2+bd,21,3+bd,17,0,13,-2,12);
 poly(p[2],-2,8,5,11,11,10,8,14,4+bd,19,5+bd,16,1,12);
 path(p[4],1,10,5,13,5+bd,16);path(p[3],8,11,7,13,6+bd,16);line(g[4],4,15,7,14);dot(g[5],6,14);
 at()
}

function scribe(m){

 const {x,y,II,A,B,t,walk,walkT,hurt,u}=m,
 write=step(u,.13,.255,.44,.53),seal=step(u,.495,.585,.70,.884),
 anticipation=step(u,.394,.494,.50,.578),settle=pulse(u,.58,.626,.78),
 drift=S(PI*t-.85),stride=walk*S(walkT),
 tx=x+3+R(3*write-3*anticipation+4*settle-3*hurt),ty=y-46+R(drift-3*anticipation+2*settle-2*write),
 hx=tx+5+R(3*write+1.5*stride-4*hurt-3*anticipation+2*settle),hy=ty-15+R(2*settle+3*write+S(t*PI-1.6)+2*hurt);
 const p=dusk10,g=och10,f=ruby13,iv=ivory10,d=B?ramp('100c16 230e21 490f23 88203d c44742 f0884d ffd289'):indigo10;
 poseLeg10(m,false);
 if(B){
  // Wax-sealed contracts in the back of the collar.
  for(let j=0;j<2;j++){
    const sx=tx-19-j*8,sy=ty-11+j*5;
    line(ink,sx-12,sy-7,sx+3,sy+4,8);line(iv[2],sx-11,sy-6,sx+3,sy+4,6);
    line(iv[4],sx-10,sy-7,sx+3,sy+3,4);line(iv[6],sx-8,sy-7,sx+3,sy+1);
    line(f[2],sx-7,sy-1,sx-3,sy-5,3);line(f[5],sx-7,sy-1,sx-4,sy-5);
    disk(ink,sx-10,sy-6,4);disk(iv[4],sx-10,sy-6,3);disk(iv[1],sx-10,sy-6,2);dot(iv[5],sx-11,sy-7,2)
  }
 }
 // Successive joints carry the tail behind the hips.
 const tail=R(S(PI*t-.85)*4+3*write),flap=R(3*m.lag-4*write-3*seal-5*stride+3*hurt);
 let prev=[tx-5,ty+15];
 for(let i=1;i<=9;i++){
   let k=i/9,q=[tx-5-R((II?37:33)*k+2*stride*k),ty+15+R(15*S(k*2.7)+k*(4+4*S(t*PI-3*k)+4*stride-4*anticipation+5*settle))];
   joint10(f,...prev,...q,3.8-2*k,3.6-2*k,.16);line(f[4],prev[0],prev[1]-1,q[0],q[1]-1);prev=q
 }
 at(...prev);poly(ink,-6,-10,5,-2,0,-1,-1,4,-5,1);poly(f[3],-5,-9,3,-2,-1,-1,-2,2,-4,0);line(f[5],-4,-7,2,-2);if(II)line(g[5],-2,0,1,-2);at();
 if(A||B){
   // Folded, lined mantle. The shoulder stays pinned while the lower folds react.
   at(tx,ty);let z=-30+flap,r=B?f:d;
   poly(ink,-3,-5,-22,-17,-20,-6,z+3,7,z-6,29,z+4,26,z+5,34,-8,28,5,12);
   poly(r[1],-4,-5,-21,-15,-19,-6,z+4,7,z-4,27,z+5,24,z+6,32,-8,27,3,12);
   poly(r[2],-5,-5,-21,-14,-13,-5,z+8,9,z-2,25,z+7,20,z+8,28,-6,16);
   path(r[3],-8,-2,-16,10,z+4,19,-15,14,z+9,26);
   path(g[3],z-3,26,z+6,23,z+6,31,-12,28);path(g[4],-21,-15,-14,-13,-6,-7);
   line(r[3],-20,-13,-17,-6);
   path(r[2],-13,12,z+11,16,z+5,23);path(r[4],z+3,18,z+10,11,-16,10);
   path(g[3],z+1,19,z+3,20,z+6,19,z+7,17);line(g[4],z+3,20,z+5,20);
   path(g[2],z+6,25,z+9,26,z+11,28,-14,26);line(g[3],z+6,29,z+12,27);
   at()
 }

 // Coat tails follow the pelvis with a delayed secondary wave.
 at(tx,ty);poly(ink,-12,-2,-22,-12,-10,-10,1,-6,10,0,9,13,14,30,3,27,0,33,-7,29,-26+flap,33,-16,19,-27+flap,21,-20,11);
 poly(d[1],-12,-1,-20,-11,-10,-9,0,-5,9,0,8,13,12,28,2,26,-1,31,-7,28,-24+flap,31,-14,18,-25+flap,20,-18,11);
 poly(p[2],-12,0,-16,12,-22+flap,18,-14,17,-8,8,1,7,-5,23,-14+flap,27,-10,19,-22+flap,30,-10,16);
 poly(p[3],-12,13,-13,22,-18+flap,27,-7,20,-3,10);path(p[4],-9,13,-15,21,-21+flap,29);
 
 path(g[3],-12,1,-20,-11,-10,-9,0,-5);line(g[5],-20,-11,-15,-9);line(f[4],-18,-9,-11,-4);
 poly(p[1],-10,-5,7,-4,7,13,10,26,2,24,0,29,-6,26,-11,25,-5,12);
 poly(p[3],-8,-2,7,-4,5,11,8,25,-1,21,-1,28,-5,24,-3,12);
 path(g[3],-22+flap,30,-9,26,-6,25,-1,30,2,25,11,27);path(g[4],-6,17,-5,23,-1,29,1,24);line(g[2],-13,14,-23+flap,18);
 if(II){path(g[2],-20+flap,28,-10,24,-7,20);poly(f[2],-11,14,-8,13,-9,26,-12,30,-15,32);line(f[4],-10,15,-14,30);dot(g[5],-14,28,2,2)}
 path(iv[2],-5,-6,0,11,7,-1);poly(iv[4],-4,-4,1,8,5,-1);for(let i=0;i<3;i++){line(iv[2],-3+i,i*3,4,i*3+1);dot(iv[5],-2+i,i*3,2)}
 path(p[3],-14,6,-14,12,-20+flap,18);line(p[5],-13,6,-16,11);
 path(d[3],-11,16,-14,23,-20+flap,29);line(d[4],-15,22,-18+flap,28);
 path(d[2],1,16,2,21,5,24);line(d[4],1,16,0,20);
 path(g[3],-8,-2,-7,4,-3,10);path(g[4],7,1,6,5,2,10);dot(g[5],4,8,2);
 for(let i=0;i<3;i++){dot(g[2],0,6+3*i,2,2);dot(g[5],1,6+3*i)}
 line(ink,-9,13,6,14,5);line(g[2],-8,13,6,14,3);line(g[4],-8,12,6,13);rivet(-3,13,g);at();
 clerk13(m,hx,hy,write,settle,anticipation);
 // Separate front cover, lower cover and visible paper stock pivot at the spine.
 const bx=tx+(A?25:22)+R(-2*write+2*stride+4*seal-2*hurt),
 by=ty+19+R(-2*write-3*seal+1.8*S(t*PI-1.64)+3*stride+3*settle-2*anticipation),open=1-seal,bw=A?21:II?15:12;
 
 const [vx,vy]=hinge11(tx+7,ty+2,bx+3,by+6,16);
 joint10(d,tx+7,ty+2,vx,vy,5.2,4);joint10(d,vx,vy,bx+5,by+6,4.3,3.7);
 fist13(ruby13,bx+5,by+6,false);
 at(bx,by);
 const a=R((A?18:II?12:9)*open),L=-bw,Rt=bw;
 if(A&&a){
   for(let j of [-1,1]){let z=j*bw,h=-a-R(4*open+3*m.lag*open);
   poly(ink,z,-1,z+j*6,h,z+j*5,h-3,z-9*j,h+2,z-11*j,-4);
   poly(iv[3],z-j,-3,z+j*5,h,z+j*4,h-1,z-8*j,h+3,z-9*j,-4);
   path(iv[6],z-7*j,h+3,z+j*4,h-1,z,-3)}
 }
 if(II){
  poly(ink,L-2,3,-1,5,Rt+2,3,Rt+2,9,0,12,L-2,9);
  poly(d[3],L-1,5,0,7,Rt+1,4,Rt+1,8,0,10,L-1,8);
  line(iv[3],1,8,Rt-2,6,2);line(g[3],L+3,4,L+3,8,2);line(g[3],L+10,5,L+10,9,2);
  dot(g[5],L+3,5,2);dot(g[5],L+10,6,2);dot(g[4],Rt,5,1,4)
 }
 poly(ink,L-2,-3,0,-1,Rt+2,-4,Rt+1,4,0,7,L-1,5);
 poly(f[2],L-1,-3,0,0,Rt+1,-2,Rt,3,0,6,L,4);
 path(f[4],L,3,0,5,Rt,2);path(iv[3],L,0,0,2,Rt,0);path(iv[5],L,-1,0,1,Rt,-1);
 if(a){
  poly(ink,L,-2,L-1,-2-a,-5,-5-a,0,-3-a,6,-6-a,Rt,-4-a,Rt+1,-2,0,1);
  poly(iv[3],L+1,-2,L,-1-a,-5,-4-a,0,-2-a,6,-5-a,Rt-1,-3-a,Rt,-3,0,-1);
  poly(iv[5],L+2,-3,L,-1-a,-5,-4-a,-1,-2-a,-1,-2,-7,-4);
  poly(iv[4],3,-3,3,-2-a,7,-5-a,Rt-1,-3-a,Rt,-4,9,-5);path(iv[6],1,-3-a,6,-5-a,Rt-1,-3-a);
  for(let i=1;i<=5&&3*i<a+1;i++){
   let k=-2-i*3;
   line(iv[3],L+3,k,-5+(i%2),k+1);line(iv[2],4,k,Rt-3,k-1);
   dot(iv[5],R(Rt*.54),k-1,2);dot(iv[4],Rt-4,k-1);dot(iv[2],-5,k+1,2);
   if(i===2){dot(f[3],L+3,k-2,3,3);dot(g[5],L+4,k-1)}
   if(A){
    dot(iv[5],L+8,k,2);line(iv[2],L+4,k-1,L+6,k);
    dot(iv[3],Rt-9,k-1,2);dot(iv[5],Rt-7,k-1,2);dot(iv[2],Rt-5,k-2);
    if(i===4){line(f[3],Rt-8,k-2,Rt-11,k);dot(f[2],Rt-4,k-1,2)}
   }
  }
  path(iv[3],L,-2,-5,-3,-1,-1);line(iv[5],Rt-7,-3,Rt,-2);
  line(iv[4],-2,-a-2,-2,-2);line(iv[6],2,-a-2,2,-1);path(iv[1],0,-2,0,-2-a);if(A){line(f[3],-1,-a-3,0,4,2);dot(f[5],0,4,2,4);dot(g[5],0,4,2)}
 }else{line(f[3],L,-2,Rt,-3,3);line(f[5],L,-3,Rt,-4);rivet(4,-2,g)}
 if(II){
  const k=R(3*S(t*PI-1.46)+3*stride-4*seal);poly(f[1],7,4,13,5,12+k,18,10+k,15,6+k,18);line(f[4],9,5,8+k,16);dot(g[4],9+k,13,2);
  path(g[3],Rt-4,-1,Rt,-2,Rt+1,6,Rt-3,8);line(g[5],Rt,-1,Rt,3);rivet(L+2,2,g)
 }
 at();

 if(II){
   at(bx,by);poly(ink,L-4,3,L+2,1,L+6,4,L+4,11,L,13,L-4,9);
   poly(f[2],L-3,3,L+2,2,L+5,4,L+3,10,L,12,L-3,9);
   path(f[4],L-3,4,L+2,2,L+4,4);path(g[4],L,4,L+2,6,L+1,9,L-1,6,L,4);dot(g[5],L,4,2)
 }
 at();
 const sign=S((u-.24)*PI*27)*write,flow=step(u,.255,.424,.424,.496),
 px=R(mix(tx-8+3*stride-4*anticipation-8*seal,bx-16+flow*13+2*sign,write)),
 py=R(mix(ty+13+2*S(t*PI-.8)-4*stride-9*anticipation-7*seal+5*settle,by-17+3*sign,write)),
 qang=-2.33-.40*write-.14*stride+.43*anticipation+.08*S(PI*t-1.3)+.12*sign+.26*seal,
 nibX=px+8,nibY=py+7-R(sign);
 // Curve the feather about its hollow shaft. Both tips stay locked to the same grip.
 const quill=(j)=>{
   const q=j?f:iv,ang=qang-(j?.42:0),cs=C(ang),sn=S(ang),len=B?40:II?38:34,
   pt=(a,b)=>{const i=a*len/34,h=b+(-3.3+1.35*sign-3*write-2*settle+1.4*S(t*PI-1.9))*a*a/1100;return [px+cs*i-sn*h,py+sn*i+cs*h]};
   poly(ink,...pt(2,0),...pt(11,-5),...pt(16,-7),...pt(16,-4),...pt(22,-6),...pt(30,-3),...pt(36,1),...pt(28,1),...pt(30,3),...pt(21,5),...pt(21,3),...pt(17,6),...pt(12,5));
   poly(q[3],...pt(4,0),...pt(11,-4),...pt(15,-6),...pt(14,-3),...pt(22,-5),...pt(29,-3),...pt(34,0),...pt(25,1),...pt(28,2),...pt(22,4),...pt(22,2),...pt(17,5),...pt(12,4));
   poly(q[4],...pt(6,0),...pt(20,-3),...pt(27,-3),...pt(32,0),...pt(26,0),...pt(21,2),...pt(17,1),...pt(12,4));
   path(q[5],...pt(3,0),...pt(15,-1),...pt(23,0),...pt(33,0));line(iv[6],...pt(19,0),...pt(27,0));
   for(let n of [10,14,18,24]){line(q[2],...pt(n,-1),...pt(n+3,-3));line(q[5],...pt(n+1,1),...pt(n+3,3))}
   line(q[5],...pt(22,0),...pt(29,-3));line(q[3],...pt(15,-2),...pt(21,-5));line(q[6],...pt(25,1),...pt(28,2));if(II){line(g[2],...pt(7,-2),...pt(7,3),2);line(g[5],...pt(8,0),...pt(8,3))}
 };
 if(B)quill(1);quill(0);
 line(ink,px-3,py-5,nibX,nibY,3);line(g[4],px-3,py-5,nibX,nibY);dot(glint,nibX,nibY);
 if(B){line(ink,px+2,py+2,nibX+4,nibY,2);line(g[4],px+3,py+2,nibX+4,nibY);dot(glint,nibX+4,nibY)}
 const ax=tx-10+R(4*write),ay=ty+1,
 ex=tx-19+R(18*write-4*seal-3*anticipation),ey=ty+16-R(9*write+4*anticipation+6*seal+2*stride);
 tendon13(d,ax,ay,ex,ey,6.6,4,.9);
 if(II){shoulder13(d,ax,ay,m,.89)}
 else{
  at(ax,ay);
  poly(ink,-8,-2,-6,-6,-1,-8,4,-7,8,-2,6,3,1,5,-4,4,-9,2);
  poly(d[2],-7,-2,-4,-6,0,-7,5,-5,7,-1,5,2,0,4,-5,3,-8,1);
  poly(d[3],-6,-3,-2,-6,2,-6,6,-3,0,-3,-3,-2,-7,1);
  path(d[4],-6,-3,-1,-7,3,-6,6,-3);line(d[5],0,-7,3,-6);path(g[3],-8,1,0,3,6,0);dot(g[5],-2,2,2);at()
 }
 joint10(d,ex,ey,px,py,5,3.6);
 line(d[4],ex,ey-3,mix(ex,px,.54),mix(ey,py,.54)-3);line(d[1],ex-1,ey-1,ex+3,ey+2);
 fist13(ruby13,px,py,false);path(g[3],px-7,py,px-7,py+4,px-4,py+5);dot(g[5],px-7,py+3)
}


// Broad, imperfectly blown ampoule. The surface of the fluid rolls through the cross-section independently.
const bile13=ramp('151118 381a1b 772b17 bc5c23 e99932 ffc45f fff0a7'),
 virid13=ramp('0b101a 102127 123836 1b6557 31a578 86e2a2 e1ffc2'),
 azure13=ramp('0c1123 172037 21335c 365c93 55a4c7 9cecf1 edffff');
function vessel13(m,gx,gy,fluid,brace,swing,snap,recover,stride){
 const {t,II,A,B,back}=m,g=och10,f=A?bile13:B?azure13:virid13,
 lens=B?azure13:steel13,glass=ramp('0a121e 172641 294058 466483 78a6b0 acd6d5 eefff2');
 at(gx,gy);
 const ws=[8,8,8,8,8,9,10,11,12,13,14,16,17,18,19,20,20,21,21,22,22,23,23,23,23,23,23,23,23,23,22,22,21,20,19,18,16,15,12,9,6];
 const ripple=(x)=>R(-4-fluid*.032*x+1.4*S(t*PI*2+x*.15)*.6+.004*(x*x));
 for(let j=0;j<ws.length;j++){
  const y=j-23,w=ws[j],z=y+2;
  for(let i=-w;i<=w;i++){
    const dx=i/w,v=abs(i),gap=w-v,h=ripple(i),sub=y-h;
    let col;
    if(gap===0||j===ws.length-1)col=ink;
    else if(gap===1)col=glass[i<0?2:3];
    else if(gap===2)col=glass[i<0?3:y>9?2:4];
    else if(sub<0){
      col=f[v>w-6?2:1];if(sub===-1&&v<w-5)col=f[3]
    }else{
      const k=R(2+dx*.77+1.7*(1-(dx*dx))-.065*abs(z));
      col=f[max(1,min(4,k))];
      if(gap===3||gap===4)col=f[3];
      if(sub===0||sub===1)col=f[5];
      if(sub===3)col=f[2];
      if(y>11)col=f[2];
      if(y>13)col=f[1]
    }
    dot(col,i,y)
  }
 }
 // Slightly foreshortened dark silhouette against the illuminated ellipse of liquid.
 const cx=R(1+1.5*S(t*PI-1)+1.4*brace-2.6*swing+1.5*snap-1.6*recover+stride),
 cy=-5+R(1.3*S(t*PI-.3)+back-1.2*brace-1.4*snap);
 at(gx+cx,gy+cy);
 const twitch=R(S(t*PI-1.5)+1.4*swing-.9*brace);
 // Curled spine under the skull terminates in a fin. Scapula and ribs show through the thin skin.
 poly(f[0],-8,4,0,3,7,5,8,9,5,14,-1,15,-9,12,-13,13,-11,9,-14,7,-9,6,-5,9);
 poly(f[2],-6,5,6,6,7,9,4,13,0,14,-7,11,-4,10);
 path(f[4],-3,8,-2,10,2,11,5,10);path(f[4],0,12,4,12,5,11);
 path(f[1],-9,11,-4,11,-2,10);dot(f[4],-11,9,2);
 // Irregular auricular fins.
 poly(f[0],-7,-3,-11,-4,-15,-7+twitch,-13,-1,-10,2,-6,3);
 path(f[4],-14,-5+twitch,-11,-3,-8,-3);line(f[2],-12,-2,-10,0);
 poly(f[0],8,-4,14,-8+twitch,13,0,8,3);
 path(f[4],9,-4,13,-6+twitch,12,-3);
 // Swollen forehead, thin jaw and asymmetrical eye sockets.
 poly(f[0],-10,-2,-9,-6,-6,-9,-1,-11,5,-10,8,-8,11,-4,11,1,7,5,5,8,0,9,-3,7,-7,5,-10,1);
 poly(f[2],-9,-3,-8,-6,-4,-9,1,-10,6,-8,9,-5,10,0,7,4,4,7,0,8,-4,5,-8,3);
 poly(f[3],-8,-4,-6,-7,-2,-9,3,-9,7,-7,9,-5,8,1,4,4,0,4,-5,2);
 poly(f[4],-5,-6,-2,-8,3,-9,7,-6,3,-4,-1,-5);
 path(f[5],-5,-7,-1,-9,3,-9,6,-7);dot(f[6],0,-9,3);
 path(f[2],-8,-4,-5,-5,-1,-4,2,-2,6,-4,7,-6);
 line(f[5],3,-5,5,-7);dot(f[4],-7,-6,2);dot(f[5],-3,-7);
 poly(black,-8,-3,-5,-5,-1,-3,2,-2,1,1,-2,3,-6,2,-8,0);
 poly(black,4,-2,9,-5,10,0,7,2,5,1);
 if(!m.blink){
  disk(f[4],-3,-1,3,2);disk(f[5],-3,-1,2,2);
  dot(f[1],-2,-2,2,3);dot(glint,-1,-2,2);dot(f[6],-5,0);dot(f[6],-4,-2,2,2);
  dot(f[4],6,-3,3,3);dot(f[5],6,-2,2,2);dot(black,8,-3,1,3);dot(f[6],8,-3);dot(glint,6,-2,1,2)
 }else{line(f[2],-7,-2,0,-1);line(f[2],5,-1,9,-3)}
 path(f[4],-8,-3,-5,-4,-2,-3,1,-2);line(f[5],-5,-4,-2,-3);line(f[5],4,-2,8,-5);
 path(f[3],-7,1,-4,3,-1,3,1,2);dot(f[5],-4,2,2);
 path(f[4],6,2,8,1,9,0);
 path(f[1],1,1,4,0,6,2,3,3,1,2);line(f[5],3,-1,4,1);dot(f[6],4,1);
 path(black,-3,3,-1,5,3,4,7,4);line(f[4],1,6,5,5);line(f[5],1,6,3,6);
 dot(f[5],0,4);dot(f[5],5,4);dot(f[3],-6,3);dot(f[2],1,7);
 // Small articulated hands splayed against the glass. They react after the shoulders.
 for(const side of [-1,1]){
  const X=side*(11+R(.8*brace-.8*swing)),Y=6+R(1.5*S(t*PI+side)-2*brace+1.4*snap);
  const midX=side*7,midY=Y+4,vx=side>0?5:-4;
  line(f[0],vx,7,midX,midY,5);line(f[0],midX,midY,X,Y,4);
  line(f[3],vx,7,midX,midY,3);line(f[4],midX,midY,X,Y,2);
  line(f[4],vx,6,midX,midY-1);
  disk(f[1],X,Y,3);disk(f[3],X,Y,2);
  for(let h=0;h<3;h++){
   let finger=X+side*(h+1),tipY=Y-3+h;
   line(f[1],X+side*h,Y-1,finger,tipY,2);
   line(f[5],X+side*h,Y-1,finger,tipY);dot(f[6],finger,tipY)
  }
  dot(f[5],X-side,Y,2);dot(f[3],midX,midY+1);
 }
 at(gx,gy);
 // Meniscus, gas bubbles and a broken reflection prevent a flat clipping line.
 for(let i=0;i<6;i++){
  const z=R(10-((i*.431+t*.5)%1)*22),xx=R((i%2?1:-1)*min(ws[z+23]-4,15+2*S(t*3+i*2)));
  if(i%3===0){disk(f[2],xx,z,2);disk(f[4],xx,z,1);dot(f[6],xx,z-1)}
  else dot(f[5],xx,z,1+i%2,1+i%2)
 }
 path(glass[3],-17,9,-20,4,-21,-1,-19,-6,-16,-11,-11,-15);
 path(glass[5],-20,2,-20,-2,-18,-6);dot(glass[6],-18,-5,2);
 line(f[5],-17,7,-15,9);dot(f[4],-12,11,3);dot(f[6],-7,-14,2);
 path(glass[4],8,-16,13,-12,18,-6,20,-2,20,3,18,7);
 path(glass[6],9,-15,13,-12,17,-8,20,-2,20,1);
 line(glass[5],14,-10,17,-5,2);line(glass[6],15,-9,17,-6);dot(glass[6],18,-3,2,3);
 line(glass[4],18,3,17,6,2);dot(glass[6],17,4,2);line(f[4],15,9,11,11);
 if(II){path(g[2],-16,-11,-11,-16,-8,-20,7,-21,10,-16,15,-12);path(g[4],9,-18,11,-15,14,-13);rivet(-12,-14,g)}
}

function glove13(p,g,B){
 // Ceramic thimble split into knuckle guards, with a folded thumb and curled finger tips.
 const q=B?azure13:paper13;
 poly(ink,-12,-6,-8,-9,-2,-10,4,-10,8,-8,10,-6,11,0,10,4,8,8,3,10,-5,9,-10,6,-12,2);
 poly(q[1],-11,-5,-6,-8,2,-9,8,-7,10,-3,10,2,8,6,3,9,-5,8,-9,5);
 poly(q[2],-10,-5,-5,-7,1,-8,7,-7,7,-3,3,4,-1,7,-7,5);
 poly(q[3],-9,-5,-6,-7,3,-8,5,-5,2,1,-2,4,-6,2);
 poly(q[4],-8,-6,-3,-8,2,-8,4,-6,0,-4,-6,-3);
 line(q[5],-5,-7,2,-8);dot(q[6],0,-8,2);
 path(q[2],-7,-4,-4,-3,-3,-1,1,0);line(q[4],-4,-2,-1,-1);
 for(let i=0;i<4;i++){
   const x=[5,7,7,5][i],y=-6+i*4;
   disk(q[0],x,y,4,3);disk(q[2],x,y,3,2);disk(q[4],x+1,y-1,2,1);
   line(q[5],x,y-2,x+2,y-2);dot(q[6],x+2,y-2);dot(q[3],x-2,y);
   if(i<3)path(q[1],x-4,y,x-2,y+2,x+2,y+2)
 }
 poly(q[0],-6,0,-2,-2,2,-2,6,0,5,3,0,5,-4,4);
 poly(q[3],-5,1,0,-1,3,-1,5,1,1,3,-2,4);
 path(q[5],-4,1,0,-1,3,-1,5,1);dot(q[6],3,-1,2);
 path(g[2],-9,-7,-7,-3,-8,3,-5,7);line(g[4],-9,-6,-7,-3);rivet(-8,2,g);
 if(B){
  poly(q[0],-9,-6,-6,-10,-6,-15,-1,-12,1,-8,3,-14,6,-11,7,-8,5,-5);
  poly(q[3],-8,-6,-5,-10,-5,-13,-2,-11,1,-7,3,-12,5,-10,6,-8,4,-6);
  path(q[5],-7,-7,-5,-13,0,-7,3,-12,5,-10);line(q[6],3,-12,4,-9);
  path(q[6],-5,-7,-4,-5,1,-6,1,-3);dot(glint,4,-7)
 }
}



// Domed sleeves and elliptical barrel collars, polished to different hardness.
const cu13=ramp('15101a 372032 71342b b76239 ed9b48 ffd482 ffefc4');
function cog13(x,y,r,p=cu13,h=0){
 disk(ink,x,y,r+1);disk(p[1],x,y,r);disk(p[2],x,y-1,r-1);
 path(p[3],x-r,y,x-r+1,y-R(r*.55),x-1,y-r,x+R(r*.55),y-r+1,x+r,y-1);
 line(p[5],x,y-r,x+2,y-r+1);dot(p[6],x+1,y-r,2);
 line(p[4],x+1,y+r-1,x+r-1,y+1);
 if(r>3){disk(ink,x,y,r-2);disk(p[1],x,y,r-3);line(p[3],x-r+3,y,x-1,y-r+3)}
 rivet(x,y,h?steel13:cu13);dot(h?steel13[5]:cu13[6],x,y-1);
}
function paw13(m,sx,sy,dir){
 at(sx,sy);
 const p=steel13;
 // Three sprung toes fan around the ankle. Upper shell overlaps the roots.
 for(let i=0;i<3;i++){
  const side=i===0?-1:1,span=i===0?9:i===1?10:4;
  const ax=i===0?-3:i===1?3:0,h=i===1?-1:1;
  const tx=side*span;
  poly(ink,ax-3,-7,ax+2,-9,tx,-6,tx+side,h-2,tx+side,h+1,tx-side*2,h,ax,-3);
  poly(p[2],ax-2,-7,ax+1,-8,tx-side,-5,tx,h,tx-side*2,h-1,ax,-4);
  path(p[4],ax,-7,tx-side*2,-5,tx-side,h-2);
  line(p[5],tx-side*2,-5,tx-side,-3);dot(p[6],tx,h-1);
  poly(p[1],ax-1,-5,ax+side*2,-6,tx-side*2,h-2,ax,-3);
  line(p[3],ax,-5,tx-side*2,h-2)
 }
 cog13(-1,-7,4,m.B?steel13:cu13,1);at()
}
function pincer13(m,spread,el){
 const p=steel13,g=cu13;
 const h=spread;
 for(let side of [-1,1]){
  const X=(x,y)=>[x,R(side*(y+h*min(1,x*.12+.58)))];
  poly(ink,...X(-5,0),...X(-4,6),...X(-1,9),...X(5,11),...X(10,10),...X(14,7),...X(15,4),...X(9,6),...X(6,5),...X(4,3),...X(1,3),...X(0,0));
  poly(p[1],...X(-4,0),...X(-3,6),...X(1,9),...X(7,10),...X(11,8),...X(13,6),...X(8,7),...X(5,6),...X(4,4),...X(0,3));
  poly(p[2],...X(-2,3),...X(0,8),...X(6,10),...X(11,8),...X(5,7),...X(2,5));
  path(p[3],...X(0,5),...X(3,8),...X(8,9),...X(12,7));
  path(p[5],...X(2,8),...X(6,9),...X(10,8),...X(13,6));line(p[6],...X(7,9),...X(10,8));
  path(g[3],...X(-3,2),...X(-2,6),...X(1,8));line(g[5],...X(0,5),...X(3,7));
  poly(p[3],...X(5,7),...X(6,4),...X(8,7));dot(p[5],...X(6,5));
  dot(el[4],...X(2,5),2)
 }
 cog13(-2,0,5,cu13,1);dot(el[5],-2,0,2);
}
function collar13(x,y,r,p){
 disk(ink,x,y,4,r+1);disk(p[1],x,y,3,r);
 disk(p[2],x+1,y-1,2,r-1);line(ink,x+2,y-r+1,x+2,y+r-1);
 line(p[3],x-1,y-r+1,x-1,y+1,2);
 line(p[5],x-1,y-r+2,x+1,y-r+2);dot(p[6],x,y-r+1,2);
 dot(p[4],x-1,y+r-2,2);
}
function piston13(r,A){
 const p=A?cu13:steel13,c=paper13;
 poly(ink,-r-4,5,-r-4,-5,-r,-7,-4,-r+1,1,-r-2,r-2,-r-2,r+2,-r+1,r+3,r-4,r-1,r+2,1,r+2,-4,r-1,-r,7);
 poly(p[1],-r-3,4,-r-3,-4,-r,-6,-4,1-r,2,-r-1,r-2,-r-1,r+1,-r+1,r+2,r-4,r-2,r+1,1,r+1,-4,r-2,-r,6);
 poly(p[2],-r-2,2,-r-2,-4,-3,-r+2,3,-r,3,r-2,-5,r-5);
 poly(p[3],-r-2,-3,-4,-r+2,2,-r,1,-r+5,-6,-2);
 path(p[5],-r,-5,-5,-r+2,-1,-r+1,4,-r-1);line(p[4],-r+1,-2,-4,-4);line(p[5],-8,-4,-5,-5);
 path(p[1],-r,-1,-6,-1,-2,-2);line(p[3],-r+1,4,-5,r-3);dot(p[5],-r+1,4,2);
 cog13(-6,0,3,A?steel13:cu13,0);collar13(-r-3,0,5,cu13);
 // Foreshortened striking face. The beveled edge has separate light and occlusion bands.
 const x=A?5:6;
 disk(ink,x,0,7,r+2);disk(cu13[2],x,0,6,r+1);disk(cu13[4],x,0,5,r+1);
 disk(ink,x+1,0,5,r);disk(c[2],x+1,0,4,r-1);
 disk(c[3],x+1,-1,4,r-2);
 disk(c[4],x+2,-1,3,r-3);
 disk(c[5],x+2,-2,2,r-4);
 line(c[6],x+1,3-r,x+3,4-r);dot(c[6],x+3,6-r,1,3);dot(c[5],x+1,r-4,2);
 path(c[2],x-2,1,x+1,0,x+1,2,x+2,4);line(c[3],x-1,0,x,2);dot(c[5],x-1,-2);
 path(cu13[6],x-4,2-r,x-2,-r,x+1,-r-1,x+3,-r);
 line(cu13[5],x-5,-3,x-5,0);dot(cu13[4],x-4,r-3,2)
}


function homunculus(m){
 const {x,y,u,t,walkT,walk,push,wind,back,hurt,II,A,B}=m,
 land=B?.453:.509,begin=land-.09, swing=step(u,begin,land,land+.055,land+.25),
 brace=step(u,.132,begin-.03,begin,land-.017),snap=pulse(u,land,land+.052,land+.137),
 recover=pulse(u,land+.085,land+.18,land+.352),stride=walk*S(walkT),
 dx=R(5*swing-3*brace-3*hurt+2*stride),gx=x+dx,gy=y-40+R(-2*stride+2*brace+2*snap+S(PI*t-1.08)),
 fluid=R(-3*brace+5*swing-4*snap-4*recover+1.6*S(t*PI-.6)+2*stride-4*hurt),g=och10,f=leather10,d=soot10,
 el=A?bile13:B?ramp('0b1221 102137 24405c 387094 7dcee2 ddffff'):ramp('0b1118 0e2226 10413c 177465 48b9a2 99f4ba'),
 cr=ramp('101321 182136 284359 5589a1 9ed7d3 e8ffff'),
 ka=ivory10;
 // Hooked feet grip the flagstones. The rear leg compresses under the vessel.
 for(let j of [1,-1]){
   const ph=walkT+(j===1?PI:0),stepOut=step(u,.172,begin-.02,land+.21,land+.327),raise=pulse(u,.172,.252,begin-.012)+pulse(u,land+.21,land+.27,land+.327),
   sx=R((A?16:II?14:12)*j+walk*8*C(ph)+6*stepOut*(j>0?1:0)),sy=-2-R(walk*7*max(0,S(ph))+(j>0?5*raise:0))-(j===1?2:0),
   kx=R(mix(sx,x,.4)+j*(II?10:7)+1+3*swing-3*brace),ky=sy-13+R(y*.5-2*raise+2*brace);
   tendon13(mule13,gx+j*7,gy+14,kx,ky,5.6,4,.8);joint10(d,kx,ky,sx,sy-4,4,3);
   at(kx,ky);cog13(0,0,5,B?steel13:cu13,1);at();
   paw13(m,sx,sy,j)
 }
 
 const reach=R(9*brace-4*swing+4*recover+3*stride),
 cx0=gx+29+reach,cy0=gy+3+R(-7*brace+6*swing-4*recover+4*stride+2*S(t*PI-1.8)),
 rx=R((gx+9+cx0)*.5+2),ry=R((gy+cy0)*.5+9);
 joint10(f,gx+10,gy+2,rx,ry,5,4);joint10(d,rx,ry,cx0,cy0,4.4,3);
 at(cx0,cy0);
 const spread=R(4*brace+2*stride-2*swing);
 pincer13(m,spread,el);at();
 // A brass coil, a paired cylinder block and a vaned glass condenser are distinct at a glance.
 if(II){
  at(gx,gy);
  if(B){
   for(let j=0;j<3;j++){
    const xx=-10-j*3,yy=-11+j*8,tipX=-33-j*5-R(4*brace),tipY=-35+j*13+R(3*S(t*PI-1.6+j*.4)+4*swing);
    poly(ink,xx,yy-5,tipX-3,tipY-2,tipX+8,tipY+13,xx,yy+11);
    poly(cr[1],xx-2,yy-4,tipX-1,tipY,tipX+9,tipY+12,xx,yy+9);
    poly(cr[2],xx-1,yy-4,tipX,tipY+1,tipX+13,tipY+12,xx,yy+7);
    poly(cr[3],xx,yy-3,tipX+1,tipY+1,tipX+12,tipY+5,xx,yy);
    line(cr[4],tipX-1,tipY,xx-2,yy-4);line(cr[5],tipX,tipY+1,tipX+8,tipY+4);
    path(el[4],tipX,tipY+1,tipX+10,tipY+11,xx-2,yy+8)
   }
  }else if(A){
   for(let j=0;j<2;j++){
    const xx=-26-j*12,yy=-28+j*10-R(5*brace-7*swing+4*recover+2*S(t*PI-j));
    line(ink,xx,yy+5,xx+2,9,13);line(iron[1],xx,yy+5,xx+2,9,10);
    line(iron[2],xx-2,yy+5,xx,9,4);line(iron[3],xx+2,yy+5,xx+4,9,2);
    metal(g,xx,yy,7,3);metal(g,xx+1,3,7,2);metal(g,xx+1,-4,7,2);
    disk(ink,xx,yy-3,7,3);disk(steel13[4],xx,yy-3,6,2);disk(steel13[1],xx,yy-3,4,1);
    line(steel13[6],xx+3,yy+5,xx+4,yy+9);dot(steel13[4],xx+3,yy+12,1,3);
    dot(cu13[4],xx+4,-5,2);dot(cu13[6],xx+3,-5,1);
    line(ink,xx-4,yy-3,xx+4,yy-3,3);line(iron[3],xx-2,yy-4,xx+5,yy-4);
    for(let n=0;n<3;n++)line(el[n===1?5:3],xx-2,yy+5+n*3,xx+2,yy+5+n*3)
   }
   line(ink,-34,6,-14,8,7);line(iron[2],-34,6,-14,8,4);line(iron[4],-33,5,-16,7);rivet(-31,6,g)
  }else{
   const pts=[[-8,-24],[-17,-28],[-24,-27],[-28,-22],[-28,-14],[-22,-4],[-14,-3]];
   for(let i=1;i<pts.length;i++){joint10(g,...pts[i-1],...pts[i],4,4,.02);line(g[4],pts[i-1][0],pts[i-1][1]-2,pts[i][0],pts[i][1]-2)}
   metal(iron,-28,-18,4,2);line(el[4],-29,-18,-26,-18);line(g[3],-24,-26,-20,-28)
  }
  at()
 }
 vessel13(m,gx,gy,fluid,brace,swing,snap,recover,stride);
 poly(ink,-8,-25,-10,-32,0,-34,8,-32,7,-25,12,-23,10,-19,2,-17,-10,-19,-12,-23);
 poly(f[3],-7,-24,-8,-31,0,-33,7,-31,6,-24);
 poly(f[4],-8,-31,0,-33,7,-31,0,-29);path(f[5],-7,-31,0,-33,6,-31);line(f[1],-4,-29,-3,-26);dot(f[1],2,-28,2,2);
 poly(g[2],-11,-23,-7,-25,0,-24,7,-25,11,-23,10,-20,1,-18,-10,-20);
 path(g[4],-10,-22,0,-20,10,-22);
 path(cu13[3],-10,-21,-6,-19,1,-18,8,-20,10,-22);line(cu13[5],2,-19,7,-20);dot(cu13[6],6,-20,2);rivet(-6,-21,cu13);line(g[5],0,-20,9,-22);line(g[3],-6,-24,6,-24);
 if(II){line(ink,-10,-28,9,-28,4);line(g[3],-10,-29,9,-29,2);dot(g[5],-7,-29,3);path(g[4],-8,-29,-11,-23,-9,-18);rivet(3,-21,g)}
 if(II&&!B&&!A){
  metal(g,0,-34,11,3);line(ink,-6,-37,-6,-42,6);line(iron[2],-6,-37,-6,-42,4);line(iron[4],-5,-39,-5,-42);
  metal(iron,-6,-42,5,1);disk(ink,4,-37,6);disk(g[3],4,-37,5);disk(g[1],4,-37,4);disk(el[2],4,-37,3);
  line(ivory10[5],4,-37,5+R(2*brace-2*swing),-39);dot(glint,4,-37,1,2)
 }
 if(A){for(let j of [-1,1]){line(ink,j*5,-30,j*9,-37,5);line(g[3],j*5,-31,j*9,-37,3);line(g[4],j*5,-32,j*9,-37);line(iron[3],j*9-2,-38,j*9+2,-38,2)}}
 if(A){
  metal(g,0,-40,13,3);metal(iron,0,-43,10,2);
  for(let j of [-1,1]){line(ink,10*j,-42,15*j,-47,5);line(g[3],10*j,-42,15*j,-47,3);line(g[5],10*j,-43,15*j,-48);rivet(12*j,-42,g)}
  disk(ink,0,-40,6);disk(g[3],0,-40,5);disk(g[1],0,-40,4);disk(el[3],0,-40,3);line(glint,-1,-41,1,-42);line(g[4],0,-39,R(2*swing-1),-42)
 }
 if(B){for(let i=0;i<3;i++){let px=-6+i*6;poly(ink,px-4,-28,px+i*3-3,-44+i*4,px+5,-30);poly(cr[3],px-3,-29,px+i*3-3,-42+i*4,px+4,-30);line(cr[5],px+i*3-3,-42+i*4,px+2,-31)}}
 poly(ink,-17,6,-7,11,4,12,16,7,15,15,5,19,-9,18,-17,14);
 poly(f[2],-16,8,-6,12,4,13,15,9,14,14,4,17,-9,17,-16,13);
 path(g[3],-16,8,-6,12,4,13,14,9);path(g[4],-8,15,3,16,10,14);line(g[5],4,13,11,11);rivet(5,14,g);at();

 const shoulder=[gx-19+R(4*swing),gy+4],
 elbow=[gx-24+R(23*swing-5*brace+4*stride),gy+17-R(4*swing+6*brace-2*recover+2*stride)];
 tendon13(mule13,...shoulder,...elbow,6.6,4.7,1);at(...shoulder);
 const plate=B?azure13:A?g:steel13;
 shoulder13(plate,...shoulder,m,.85);at(...shoulder);
 cog13(-2,-2,II?5:4,A?cu13:steel13,1);at();
 const fist=(j,r)=>{
   const flight=j>0?step(u,begin+.022,land+.026,land+.079,land+.278):swing,
   dx=A?(j>0?-4:3):0,
   ax=R(mix(gx+(B?1:A?22:II?8:2)-(A?4:11)*brace+5*stride-3*hurt+dx,B?51:II?48:51,flight)+3*snap+3*S(PI*flight)),
   ay=R(mix(gy+(A?16:II?16:18)-(A?2:5)*brace-2*stride+1.3*S(t*PI-1.5)+3*recover,-34,flight)-5*S(PI*flight)+3*snap+j*(A?9:0)),
   p=B?cr:ka,end=[ax-r,ay], base=[elbow[0],elbow[1]+4*j],ring=A?g:iron;
   joint10(iron,...base,...end,5,4);
   const ex=R(mix(base[0],ax-r,.32)),ey=R(mix(base[1],ay,.32));
   tendon13(mule13,...base,ex,ey,6,5.6,.6);
   line(iron[4],ex,ey-2,ax-r,ay-2);line(iron[1],ex,ey+2,ax-r,ay+2);
   line(steel13[6],ex,ey-3,mix(ex,ax-r,.52),mix(ey,ay,.52)-3);
   line(steel13[2],ex,ey,ax-r,ay);
   cog13(base[0],base[1],A?4:5,B?steel13:cu13,1);
   if(II){
    for(let jj=0;jj<(B?2:3);jj++){
     let a=.08+jj*.28,sx=R(mix(ax-r,ex,a))-1,sy=R(mix(ay,ey,a));
     collar13(sx,sy,5,cu13);
    }
   }
   at(ax,ay);
   if(!II||B){glove13(p,g,B)}else{
     piston13(r,A);
   }
   at()
 };
 if(A){fist(1,8);fist(-1,8)}else fist(0,B?7:II?11:8)
}

function armadillo(m){
 const {y,walk,t,walkT,roll:q,burst,II,A,B,hit,u,hurt}=m,
 gathered=pulse(u,.055,.086,.173),block=pulse(u,.352,.383,.442),settle=pulse(u,.692,.767,.928),brace=step(u,.399,.56,.63,.694),
 bounce=2*pulse(u,.399,.445,.527)-2*settle,
 x=R(m.x-4*block+2*bounce-2*gathered-3*brace+(hit?0:4)*burst),

 h=R(-20-(II?3:0)-(II?5:3)*q-4*burst+3*gathered+y*(1-q)+2*block+4*settle-1.6*brace),reach=R((II?17:15)*(1-q)),ty=h+4,
 p=B?ramp('100f19 171b2b 243342 42556a 738996 bac9c7 f5e7bc'):A?ramp('14101c 291522 4a1f2c 883530 c06333 e89a4c ffdb8f'):II?ramp('100e16 231b25 543136 8b4840 c47846 f1ad65 ffe99d'):ramp('100e16 291923 512929 7d4031 b56440 e59f66 ffc48a'),
 f=ramp('15111b 271b24 4a2930 79453e ad7060 e8ac86 fff1bd'),skin=hide10,iv=ivory10,
 curl=wave(q,.12,.87),paw=wave(q,.12,.87),fold=wave(q,.055,.88),grow=II?6:0;
 // The whip tail curls beneath the front edge after the paws fold.
 let tail=[x-20,ty],tip13=[];
 for(let i=1;i<=13;i++){
   const k=i/13,a=k*(PI*.87),w=5.5-4*k+(II?1.5:0)+(A?1.8:0)*k*k;
   const ax=R(mix(x-19-(II?42:33)*k+3*k*burst,x-18*C(a)-3*S(a),curl));
   const ay=R(mix(ty+(9+3*S(t*PI-k*5))*k-(B?14:A?7:0)*k*k-12*k*pulse(u-.09*k,.57,.694,.88),ty+16*S(a)-2*C(a),curl));
   joint10(p,...tail,ax,ay,w+.5,w,.2);line(p[4],tail[0],tail[1]-R(w)+1,ax,ay-R(w)+1);
   if(i%2===0){line(p[1],ax-1,ay-R(w)+1,ax+1,ay+R(w)-1);dot(p[5],ax,ay-R(w)+1,2)}
   if(II&&i%3===0&&q<.8){
     const n=R((A?11:B?7:4)*(1-q));
     poly(p[1],ax-3,ay,ax-2,ay-w+1,ax-5,ay-w-n,ax+3,ay-w+1,ax+3,ay);
     poly(A?iv[3]:p[3],ax-2,ay-w,ax-5,ay-w-n,ax+3,ay-w,ax+1,ay-1);
     line(A?iv[5]:p[5],ax-4,ay-w-n+1,ax+1,ay-w);
    }
    tip13.push([ax,ay,w]);tail=[ax,ay]
 }
 if(curl<.8){for(let i=1;i<tip13.length;i++){let [u,v,w]=tip13[i],[a,b,r]=tip13[i-1];limb(p,a,b,u,v,r+.55,w+.6,.1,3);line(p[4],a,b-r*.65,u,v-w*.65);if(i%2){bow13(p[1],u-1,v-w,u+2,v-1,u,v+w-1);dot(p[5],u-2,v-w+1,2)}}}
 function leg(near,j){
   const delay=(j>0)!==near?.5:0,ph=(t+delay+(near?0:.055))%1,v=sat((ph-.64)/.36),stride=walk*(ph<=.64?1-2*ph/.64:2*ease(v)-1),lift=walk*24*v*(1-v);
   const shift=step(u,.56+(j>0?0:.027),.64,.772,.894),rise=pulse(u,.765,.832,.901);
   const xx=x+j*reach+(near?-3:5),yy=R(mix((near?-1:-5)-lift-5*rise,h+6,paw)),
     foot=R(mix(j*(II?19:17)+(near?-3:5)+7*stride+shift*(j>0?10:4),x+j*5,paw));
   const kx=R(mix(xx,foot,.48)-j*(7-paw*5)+.6*lift),ky=R(mix(h+10+2*gathered,h+3,paw));
   limb(f,xx,h,kx,ky,II?8:7,5,.9,near?3:1);limb(f,kx,ky,foot,yy-5,5,4,.72,near?3:1);
   if(near){
     path(f[3],xx+3,h+2,kx+3,ky-2,foot+3,yy-4);
     path(f[1],xx-2,h+6,kx-4,ky+1,foot-2,yy-5);
     line(f[4],kx+3,ky-1,foot+2,yy-6);
     if(II){path(p[1],kx-5,ky-3,kx,ky-1,kx+5,ky-4);line(p[4],kx,ky,kx+5,ky-3)}
   }
   at(foot,yy);poly(ink,-6,-2,-4,-7,4,-6,9,-2,9,1,-5,1);
   poly(f[near?2:1],-5,-1,-3,-6,3,-5,8,-2,7,0,-4,0);
   if(near){path(f[4],-3,-5,0,-6,4,-3);line(f[3],-4,-3,-1,-3)}
   for(let i=0;i<3;i++){let px=6-3*i;line(ink,px-2,-3,px+2,0,2);line(iv[near?4:2],px-1,-3,px+2,0);dot(iv[near?5:3],px,-2,2)}
   at()
 }
 if(paw<1){leg(false,-1);leg(false,1)}
 disk(ink,x,h,24,14+R(7*q));disk(f[1],x,h,23,13+R(7*q));
 if(paw<1){at(x,h);flesh13(f[2],-21,0,-13,-10,11,-8,20,1,15,10,3,13,-8,12,-18,7);for(let z=-12;z<=7;z+=4){bow13(f[1],z-3,-1,z,7,z+5,10);bow13(f[3],z-1,0,z+1,6,z+5,9)}at();leg(true,-1);leg(true,1)}
 // The tapered muzzle and tall ears carry the expression until the head is turned in.
 const hx=x+R((II?28:24)-25*fold+3*burst+1.6*S(t*PI*2-.55)),hy=h+R(3+7*fold-11*burst+3*settle+1.2*S(t*PI-.7)),sniff=R(S(t*2*PI)+hurt*4);
 joint10(f,x+9,h,hx,hy,10,8);
 if(fold<1){
  at(hx,hy);
  for(let j of [1,-1]){
   const X=j>0?6:-4,V=X-5+sniff+R(3*fold-2*burst),Y=(B?-16:II?-25:-20)+R(fold*10+3*settle)+(j>0?3:0);
   flesh13(ink,X-6,-4,V-4,Y+5,V-3,Y,V+2,Y,X+6,-13,X+5,-6);
   flesh13(f[3],X-4,-6,V-3,Y+6,V-2,Y+1,V+1,Y+2,X+4,-13,X+4,-6);
   flesh13(f[1],X-2,-6,V-2,Y+4,X,-11,X+2,-7);bow13(f[5],V-2,Y+2,V+2,Y+1,X+4,-10);
   bow13(f[4],V,Y+5,V+1,Y+10,X,-9)
  }
  flesh13(ink,-10,-6,-5,-11,2,-14,10,-10,14,-4,20,1,26,2,24,7,17,9,7,7,-1,10,-8,6);
  flesh13(f[2],-9,-4,-4,-9,2,-13,9,-9,13,-3,20,2,24,3,23,6,16,7,7,6,0,9,-7,5);
  flesh13(f[3],-5,-4,1,-10,8,-9,13,-2,20,2,22,4,14,4,8,2,3,6,-3,3);
  flesh13(f[4],3,-7,9,-8,13,-2,19,1,21,3,16,3,10,1,8,3,5,2);
  bow13(f[5],8,-8,12,0,22,2);line(f[6],14,-1,18,1);
  bow13(f[3],18,2,16,3,15,4);dot(f[4],15,2);dot(f[2],13,3);
  for(let i=0;i<3;i++){let X=-5+2*i,Y=1-i;bow13(f[4],X,Y,X+1,Y+3,X+5,Y+4)}
  flesh13(p[1],-9,-5,-1,-15,8,-13,12,-7,8,-5,3,-6,-3,-2);
  flesh13(p[3],-7,-7,-1,-14,8,-11,11,-8,4,-7,-4,-5);
  bow13(p[5],-4,-10,2,-15,10,-8);bow13(p[2],0,-10,3,-9,2,-6);
  disk(ink,4,-3,5,4);disk(f[1],4,-3,4,3);
  if(!m.blink){
    disk(och10[3],5,-3,3,2);dot(och10[5],4,-3,4,2);disk(black,6,-3,1,2);
    dot(glint,4,-4,2);dot(glint,7,-2);line(f[2],-1,-3,2,-7)
  }else bow13(f[4],0,-4,5,-2,9,-4);
  bow13(f[5],-1,-5,3,-8,10,-4);bow13(f[4],0,-1,4,3,7,1);
  path(f[1],-5,2,0,6,4,5);line(f[5],0,3,3,4);
  disk(black,23,4,4,3);line(f[3],21,2,24,2);dot(glint,24,2);dot(ink,21,4,2);
  for(let i=0;i<3;i++){
    let X=16+i*2;dot(f[2],X,4);dot(f[4],X-1,4)
  }
  if(II){
    flesh13(p[1],-10,-6,-3,-17,6,-14,13,-8,17,-3,9,-5,2,-8,-4,-5);
    flesh13(p[3],-9,-7,-1,-16,7,-12,14,-5,3,-9,-4,-6);
    bow13(p[5],-5,-11,1,-18,12,-7);
    line(p[4],6,-9,10,-7);pearl13(p,3,-11,2,1);
    if(A){arcTuft13(iv,9,-8,18,-22,4,2,2);bow13(iv[6],12,-8,18,-14,18,-22)}
  }


   for(let j=0;j<3;j++){line(f[2],10-j*2,3,14-j*2,3+j*2);dot(f[5],13-j*2,2+j,1)}
   const gap=R(burst*4);
  poly(black,5,4,10,5,17,5,22,6,17,7+gap,9,7+gap);
  if(gap){
    flesh13(red[2],8,6,15,7,20,6+gap,16,7+gap,11,7+gap);
    line(red[3],13,6+gap,17,6+gap);
    line(f[2],8,8,13,9+gap,2)
  }
  path(f[4],7,7,11,8+gap,17,8+gap,21,6+gap);line(f[5],9,7+gap,14,8+gap);
  dot(iv[5],10,5,2,2);dot(iv[4],16,5,1,2);
  at()
 }
 // Overlapping osteoderms run along an elliptical spine and fan out as it closes.
 const radius=26+grow-R((II?5:4)*q),ry=21+grow+R(q-2*block+brace),spin=-.18*block+.093*bounce+.14*brace-.052*walk*S(walkT),
   start=mix(-1.63,-3.11,q)+spin,end=mix(1.02,3.2,q)+spin,n=A?7:B?6:II?6:8;
 // The shield branch grows higher at the shoulder and widens over the rear flank.
 const pt=(a,r=0,depth=0)=>[x+R((radius+r)*S(a)-.26*depth-(B?3*max(0,-S(a))*(1-q):0)),h-R((ry+r)*C(a)+((B?12:II?7:0)*max(0,C(a))**2*(1-q)))+R(depth)];
 const shield=B?ramp('11101b 1c2231 273e4a 386472 769896 c0d3b1 f6e2a8'):p;
 if(q>.05){
   let d=R((ry-14)*wave(q,.05,.79));
   disk(ink,x,h,radius-2,14+d);disk(p[1],x,h,radius-3,13+d);disk(p[2],x,h-1,radius-6,10+d);
  }
 // Interlocking dorsal scutes taper over the intercostal folds. Each scale follows the rolling spine.
 const vent=1-q;
 const shell=(a,z=0,g=0)=>{
  const cos=C(a),sin=S(a),w=max(0,cos),r=1-z*.87,X=radius*sin,Y=(ry+((B?10:II?6:1)*w*vent))*cos;
  const drift=vent*z*(1-z);
  return [x+X*r+(13*sin-10)*drift+g*sin,h-Y*r+vent*z*(3+7*S(PI*z))+3*drift-g*cos]
 };
 const ground=[];
 for(let i=0;i<=28;i++)ground.push(...shell(mix(start,end,i/28),.012));
 for(let i=28;i>=0;i--)ground.push(...shell(mix(start,end,i/28),.99));
 poly(p[1],...ground);
 if(A)for(let i=0;i<n;i++){
   const k=i/(n-1),a=mix(start+.16,end-.145,k),L=(11+13*S(k*PI)+6*burst-2*(i%2))*wave(C(a-.1),-.7,-.02);
   if(L<2)continue;
   const [X,Y]=shell(a,.13),[U,V]=shell(a-.44,0,L),[M,N]=shell(a-.095,0,L*.58);
   arcTuft13(iv,X,Y,U,V,6,-3.6,2);
   bow13(iv[5],X+.7,Y,M,N,U,V);line(iv[6],U,V,mix(U,M,.36),mix(V,N,.36));
   arcTuft13(iv,X-2,Y+2,X-9,Y-L*.53,3,-1.7,1);
 }
 for(let i=n-1;i>=0;i--){
  const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n),delta=b-a,mid=(a+b)*.5;
  const shine=C(mid-.57),l=shine>.74?1:0;
  let ml=shine>.21?3:2;
  const c=(k,z,g=0)=>shell(a+delta*(k+.12*S(PI*z)-z*.22),z,g);
  const blade=(v,lo,hi,base,flare)=>{
   let pts=[];
   for(let j=0;j<=4;j++){const f=j/4;pts.push(...c(mix(lo,hi,f),base,flare*S(PI*f)))}
   const end=II?.87:.81;
   pts.push(...c(hi+.06,.23),...c(hi,.46),...c(hi-.09,.64),...c(.5,end),...c(lo+.05,.69),...c(lo-.11,.47),...c(lo-.08,.21));
   flesh13(v,...pts)
  };
  blade(ink,-.22,1.14,0,2.1);
  blade(p[1],-.1,1.04,.04,2.2);
  flesh13(p[2],...c(0,.52),...c(.02,.23),...c(.17,.04),...c(.6,-.02),...c(1,.055),...c(.91,.32),...c(.62,.54),...c(.3,.72));
  flesh13(p[ml],...c(.12,.19),...c(.32,.034),...c(.64,-.03),...c(1,.086),...c(.96,.24),...c(.76,.39),...c(.52,.31),...c(.35,.39));
  bow13(p[ml+1],...c(.14,.11),...c(.46,-.106),...c(.93,.086));
  bow13(p[ml],...c(.01,.29),...c(.11,.49),...c(.39,.62));
  bow13(p[1],...c(.28,.35),...c(.54,.44),...c(.85,.32));
  bow13(p[ml],...c(.35,.45),...c(.63,.48),...c(.93,.37));
  if(l){
    line(p[5],...c(.51,.007),...c(.84,.065));dot(p[6],...c(.72,.033));
    bow13(p[4],...c(.55,.14),...c(.49,.2),...c(.25,.26));
    dot(p[5],...c(.69,.17))
  }
  if(II){
    const [X,Y]=c(.57,.215);
    pearl13(p,X,Y,2,shine>.3?2:1);
    line(p[2],...c(.21,.17),...c(.18,.27));
    for(let j=0;j<3;j++){
      const v=.23+j*.225;
      line(p[2],...c(v,.39),...c(v-.04,.6));dot(p[ml],...c(v+.07,.51))
    }
  }
 }
 if(q>.43){
  at(x,h);disk(p[1],0,0,10,9);
  for(let i=0;i<6;i++){
   const a=i*PI/3+spin,X=R(S(a)*6),Y=R(C(a)*6);
   flesh13(p[2],0,0,X-3*C(a),Y+3*S(a),X*1.65,Y*1.65,X+4*C(a),Y-4*S(a));
   bow13(p[i>1&&i<5?4:3],X*.5,Y*.5,X+3*C(a),Y-3*S(a),X*1.4,Y*1.4)
  }
  disk(p[1],0,0,4,3);pearl13(p,0,0,3,1);at()
 }
 if(B){
   const fan=step(u,.13,.282,.59,.79);
   for(let i=0;i<5;i++){
    const j=[0,4,1,3,2][i],s=j-2,xx=x+s*(10+R(3*fan))-8,yy=h-14+R(q-7*burst+abs(s)*4-4*fan),size=30-abs(s)*3;
    const sc=(u,v)=>[xx+u+v*s*.136,yy+v+u*s*.12];
    const v=shield;
    let tip=size+R(3*fan-2*settle-2*q);
    for(let n=0;n<3;n++){
     let w=11-n,H=tip-2*n;
     flesh13(v[n],...sc(-w,1),...sc(-w+1,-9),...sc(-3,-14+n),...sc(5,-11+n),...sc(w,-3),...sc(w,H*.48),...sc(6,H*.79),...sc(-3,H+1),...sc(-w,H*.48))
    }
    flesh13(v[3],...sc(1,-10),...sc(6,-6),...sc(9,4),...sc(6,tip*.6),...sc(0,tip-6),...sc(-6,8),...sc(-6,-3));
    flesh13(v[4],...sc(1,-9),...sc(6,-6),...sc(8,3),...sc(6,tip*.35),...sc(3,5),...sc(-2,3));
    bow13(v[5],...sc(-6,-7),...sc(4,-16),...sc(9,-1));
    for(let k=0;k<3;k++){
     const y0=k*6;
     bow13(v[1],...sc(-8,y0),...sc(-1,y0+12),...sc(8,y0+1));
     bow13(v[4],...sc(-7,y0+2),...sc(-1,y0+14),...sc(8,y0+2));
     dot(v[5],...sc(4,y0+5),2)
    }
    pearl13(v,...sc(2,-1),3,2);dot(v[6],...sc(3,-4),2);
    if(!s){pearl13(iv,...sc(-1,4),3,2);line(iv[6],...sc(-1,3),...sc(-1,8))}
   }
 }


}

const creature = {salamander,toad,hound:typeof hound==='function'?hound:null,scribe,charcoal,homunculus,armadillo}[cfg.id];
const draw399=raster((...args)=>{const m=timing(...args);move(cfg.id,m);return m},creature,()=>{});
return {draw:draw399,score:j=>choreography11(cfg.id,j)};


};
/* 0.39.9 • Projekty postaci. Lokalne osie oparte o punkt podparcia. */
function actorNew13(id){
 const {ramp,raster,path,line,dot,disk,poly,ink,black,glint}=globalThis.CreaturePixels39();
 const {sin:S,cos:C,PI,abs,min,max,round:R,hypot,sqrt}=Math, tau=2*PI;
 const clamp=x=>max(0,min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),rise=(u,a,b)=>ease((u-a)/(b-a)),pulse=(u,a,b,c,d)=>rise(u,a,b)-rise(u,c,d);
 const ranks=[],clock={banshee:[162,64],vulture:[144,58],badger:[138,60],drummer:[120,50]}[id];
 function score(j=0){
  if(ranks[j])return ranks[j];
  const [n,h]=clock, k=.54;
  const markers=[[0,0],[h*.29,.14],[h*.66,.32],[h-9,.393],[h-6,.425],[h-2,.515],[h,k],[h+3,.557],[h+14,.672],[h+(n-h)*.56,.84],[n,1]];
  const slope=markers.slice(1).map(([f,v],i)=>(v-markers[i][1])/(f-markers[i][0]));
  const tan=markers.map((_,i)=>i&&i<markers.length-1?2/(1/slope[i-1]+1/slope[i]):0);
  const frames=Array.from({length:n+1},(_,f)=>{
   let i=0;while(i<markers.length-2&&f>markers[i+1][0])i++;
   const [a,u]=markers[i],[b,v]=markers[i+1],d=b-a,t=(f-a)/d;
   return u+(v-u)*ease(t)+d*t*(1-t)*((1-t)*tan[i]-t*tan[i+1])
  });
  return ranks[j]={n,h,k,clock:f=>frames[R(min(n,max(0,f)))]}
 }
 const bone=ramp('161319 443432 866450 bfa17c e7d2a7 fff0cd'),
 steel=ramp('14141b 2a2633 525362 868999 bdc0bd f5e7cc'),
 dawn=ramp('141321 242635 444456 69677b a098a0 dbccbd'),
 rust=ramp('190f17 441e22 7b2c2a b34c32 e47446 fba252'),
 amber=ramp('1b1418 522722 975030 c78444 edb761 ffeb95'),
 shade=ramp('10101a 191923 282639 464058 716078 ad91a1'),
 chill=ramp('0b1318 15272e 27464a 43807c 7fbbb0 c1eed0'),
 spectral=ramp('0e171c 183737 286b62 58ad96 95e7bf e2ffe0'),
 plum=ramp('1a101b 331727 63243b 993653 d0616b eb937d'),
 fawn=ramp('18131b 36272a 593c33 8c5c40 c48858 f4c583'),
 sage=ramp('101417 1c2824 35462e 566a40 8ca35a c6d47f'),
 soil=ramp('181118 36232a 5e3830 85523a b6794a e1aa69');
 const pick=(p,key)=>p[max(0,min(5,R(key)))];
 // Shaded ovoids are rotated in their joint's local frame.
 function mass(p,x,y,w,h,ang=0,l=0,border=1){
  const c=C(ang),s=S(ang),W=Math.ceil(hypot(w*c,h*s)+border),H=Math.ceil(hypot(w*s,h*c)+border);
  x=R(x);y=R(y);
  const iw=1/(w+border),ih=1/(h+border);
  for(let j=-H;j<=H;j++)for(let i=-W;i<=W;i++){
   let a=i*c+j*s,b=j*c-i*s;
   if((a*iw)**2+(b*ih)**2>1)continue;
   let u=a/w,v=b/h,r=u*u+v*v;
   if(r>1){if(border)dot(ink,x+i,y+j);continue}
   let nx=u*c-v*s,ny=u*s+v*c;
   let intensity=1.02+2.25*sqrt(1-r)+.84*nx-1.6*ny+(nx>.62&&ny<.16?.3:0)+l;
   if(ny>.52&&nx<-.52&&r>.76)intensity=max(intensity,1.65+l);
   dot(pick(p,max(.65,intensity)),x+i,y+j)
  }
 }
 // Quadratic, tapered brush with a thin edge and an optional central texture.
 function arc(color,x,y,a,b,u,v,t=1){
  let x0=R(x),y0=R(y);
  const steps=6;
  for(let i=1;i<=steps;i++){
   let f=i/steps,g=1-f,X=R(g*g*x+2*g*f*a+f*f*u),Y=R(g*g*y+2*g*f*b+f*f*v);
   line(color,x0,y0,X,Y,t);x0=X;y0=Y
  }
 }
 function sweep(p,x,y,a,b,u,v,w,end=0,bulge=.18,l=0,edge=1){
  const L=hypot(a-x,b-y)+hypot(u-a,v-b),n=max(2,Math.ceil(L*1.35));
  // Outline and illumination follow the local normal. Start/end caps stay joined.
  const path=[];
  for(let i=0;i<=n;i++){
   let f=i/n,g=1-f,dx=(a-x)*g+(u-a)*f,dy=(b-y)*g+(v-b)*f,len=hypot(dx,dy)||1;
   let nx=dy/len,ny=-dx/len;
   if(nx*.62-ny<0){nx=-nx;ny=-ny}
   path.push([g*g*x+2*g*f*a+f*f*u,g*g*y+2*g*f*b+f*f*v,nx,ny,max(0,w*g+end*f+4*f*g*w*bulge),f]);
  }
  for(let pass=edge;pass>=0;--pass)for(let [cx,cy,nx,ny,wr,f] of path){
   let r=wr+pass;
   if(pass){
    line(ink,cx-r*nx,cy-r*ny,cx+r*nx,cy+r*ny);
   }else{
    for(let i=-r;i<=r+.05;i+=.66){
     let z=i/max(.6,r),key=2.2+1.4*z+1.28*(1-z*z)-.66*f+l;
     dot(pick(p,key),cx+nx*i,cy+ny*i)
    }
    if(r<.75)dot(pick(p,3.8+l-f),cx,cy)
   }
  }
 }
 function gem(p,x,y,r=2){disk(ink,x,y,r+1);disk(p[2],x,y,r);disk(p[3],x,y,max(1,r-1));dot(p[5],x,y-1);dot(p[4],x+1,y)}
 function chain(p,x,y,a,b,u,v,w=1){
  arc(ink,x,y,a,b,u,v,2);arc(p[2],x,y,a,b,u,v);
  let length=hypot(a-x,b-y)+hypot(u-a,v-b);
  for(let f=0;f<=1;f+=3.1/length){let g=1-f;dot(p[4],g*g*x+2*g*f*a+f*f*u,g*g*y+2*g*f*b+f*f*v,w)}
 }
 function pose(t,action,phase,tier,branch,hit){
  const W=+(action==='walk'),P=t*tau,walk=P,move=S(walk)*W;
  const u=action==='interrupt'?phase*(1-rise(phase,.28,.45)):action==='attack'||action==='miss'?phase:0;
  const hurt=action==='recoil'||action==='interrupt'?pulse(phase,.24,.347,.36,.78):0;
  const II=tier>=2,A=tier===3&&branch==='A',B=tier===3&&branch==='B';
  const wind=pulse(u,.055,.35,.393,.51),push=pulse(u,.393,.54,.579,.8),follow=pulse(u,.552,.68,.69,.88),lag=pulse(u,.49,.60,.66,.86);
  return {t,u,P,W,walk,move,hurt,II,A,B,hit,tier,wind,push,follow,lag,blink:abs((t%2)-1.81)<.061||hurt>.66,inhale:S(t*PI),bob:W*(abs(S(walk))*2-1)}
 }
 function banshee(m){
  const {P,u,W,move,hurt,wind,push,lag,follow,II,A,B,inhale,blink}=m;
  const dread=pulse(u,.358,.532,.62,.825),echo=pulse(u,.50,.624,.718,.91);
  const x=R(-6+5*W+8*push-4*wind-5*hurt-2*follow),y=R(-57+2*inhale+4*wind-4*push+hurt*3+move);
  const silk=B?plum:A?chill:dawn,fold=B?shade:chill;
  const sway=S(P*.5-.8),dx=-7*W-4*lag+2*sway;
  const hX=x+6+4*push-3*wind,hY=y-13-3*II-4*wind+2*follow;
  const light=A?spectral:B?rust:spectral;
  // Wisps and long receding mantle streamers.
  for(let i=0;i<5;i++){
   let a=x-7+i*2,b=y+8+i*4,l=x-27-4*i+dx+S(P*.5+.7*i)*5,q=-14-abs(2-i)*6+S(P*.5-i)*3;
   sweep(i%2?fold:silk,a,b,x-19-i*2,y+41,l,q,4,0,.03,-1,0);
   arc(i===1?light[3]:fold[2],a,b+3,x-22-i*2,y+39,l,q);
   if(i===2||i===4)arc(light[4],l+2,q+2,l-8,q-1,l-4,q-6)
  }
  for(let i=0;i<4;i++){let f=((P/tau*.5+i*.25)%1+1)%1;
   dot(light[f<.45?3:2],x-34+4*S(P*.5+i)-i*3,-12-33*f,1,i%2?1:2)}
  function arm(far){
   let sign=far?1:-1;
   const sx=x+(far?7:-9),sy=y+1+(far?-3:2);
   const elbowX=sx+(far?8:-6)+5*push-2*wind,elbowY=sy+(far?12:18)+2*inhale-8*push;
   const handX=x+(far?28:10)+push*(far?15:23)-wind*(far?9:4)-5*hurt,
    handY=y+(far?-3:10)+2*S(P*.5+sign)-5*wind-10*push+6*follow;
   const hue=far?-1.4:0;
   sweep(silk,sx,sy,sx-6,sy+8,elbowX,elbowY,5,4,.07,hue);
   for(let j=0;j<3;j++){
    let tipX=elbowX-14+j*6+dx,tipY=elbowY+22-abs(j-1)*6+3*S(P*.5+j);
    sweep(fold,elbowX-5+j*4,elbowY-5,elbowX-7+j*3,elbowY+10,tipX,tipY,3,0,.05,hue-.6,j===0?1:0);
    arc(fold[3],elbowX-4+j*4,elbowY-3,elbowX-5+j*2,elbowY+8,tipX,tipY)
   }
   sweep(silk,elbowX,elbowY,handX-6,handY+5,handX,handY,4.4,1.6,.1,hue);
   arc(fold[4],elbowX-2,elbowY-3,handX-6,handY+6,handX,handY);
   if(II)gem(B?steel:amber,handX-1,handY+1,1);
   mass(chill,handX+1,handY-2,3,4,.57,hue+.2);
   for(let j=3;j>=0;j--){
    let px=handX+j-1,py=handY-4+j*.65,
     kx=px+1+j*.82+3*push,ky=py-6+abs(1-j)*2.1+2*push,
     tx=kx+3+2*push,ty=ky+1+j*.4+3*push;
    path(ink,px,py,kx,ky,tx,ty,tx+1,ty+1);
    line(chill[far?2:3],px,py,kx,ky+1);
    line(chill[far?3:5],kx,ky,tx-1,ty);dot(ink,tx,ty+1)
   }
   arc(chill[4],handX-1,handY-1,handX-5,handY-4,handX-2,handY-7)
  }
  arm(true);
  // Wrapped shoulders, attenuated rib cage and asymmetric hem.
  mass(fold,x,y+7,11,16,-.32,-1);
  sweep(fold,x+1,y+11,x+10,-11,x-10,-9,8,2,.48,-.4);
  for(let i=0;i<8;i++){
   const j=i-4,s=x+j*2.35,t=-7+3*S(P*.5+i*.73)-abs(j)*1.1;
   let ex=x+1.7*j+dx-12+7*S(P*.5-.3*i),ey=t+(i%3)*1.5;
   sweep(i%3===0?silk:fold,s,y+11+j*.3,x+4+j*3.1,y+39,ex,ey,3.6,.2,.3,i%2?-.8:-.25,0);
   arc(i%2?fold[1]:fold[3],s,y+13,x+3+j*3.3,y+38,ex,ey);
   if(i%2===0)arc(light[3],x+3+j*2.2,y+29,x+j*2.4,-9,ex,ey)
  }
  for(let i=0;i<3;i++)arc(silk[4-i%2],x-10,y+6+i*4,x+2,y+15+i*4,x+9,y+8+i*3);
  if(II){
   chain(amber,x-9,y+9,x+5,y+29,x+10,y+11);
   gem(amber,x+3,y+19,2);line(amber[3],x+3,y+20,x+2+lag*3,y+26)
  }
  // Trailing hood with pleated edge.
  sweep(silk,hX+1,hY-1,x-21,hY-17,x-31+dx,y+21,10,1,.62,-.3);
  mass(silk,hX-3,hY,14,16,-.23,-.15);
  for(let i=4;i>=0;i--){
   let tailX=x-17-2.6*i+dx,tailY=y+13-3*i+S(P*.5-i)*3;
   sweep(i%2?fold:silk,hX-5,hY-13+i*3,hX-24-i*3,hY-15+i*6,tailX,tailY,3.6,0,.3,-.4-.14*i,0);
   arc(i%2?silk[2]:silk[4],hX-4,hY-13+i*3,hX-23-i*3,hY-14+i*6,tailX,tailY)
  }
  function mask(cx,cy,sm=0){
   const h=sm?5:9,w=sm?4.6:8.6;
   mass(sm?spectral:bone,cx,cy,w,h,-.33,sm?.35:.1);
   let k=sm?1:2;
   for(let side of [-1,1]){
    let z=cx+(side<0?-1.49:1.75)*k+1;
    disk(black,z,cy-1,k,k);
    if(!B&&!blink)dot(light[5],z+1,cy-1,1,k);
    if(!sm){line(bone[2],z-k-1,cy-3,z+k,cy-5+side);line(bone[4],z-k-1,cy-4,z+k,cy-6+side);line(chill[2],z-1,cy+1,z-2,cy+5)}
   }
   if(!sm){path(ink,cx+1,cy+3,cx+3,cy+1,cx+4,cy+3);dot(bone[5],cx+4,cy+1)}
   let mo=(sm?2:3)+(B?0:(sm?2:6)*dread);
   mass(sm?chill:bone,cx+1,cy+h*.78+mo*.44,w*.67,mo*.92,-.2,.25,0);
   disk(black,cx+1,cy+h*.65+mo*.42,w*.45|0,max(1,R(mo*.77)));
   if(B){
    arc(plum[3],cx-3,cy+6,cx+1,cy+8,cx+6,cy+6);
    for(let j=0;j<4;j++)line(steel[4],cx-3+2*j,cy+5,cx-2+2*j,cy+8)
   }else{
    if(!sm)for(let j=0;j<3;j++)dot(bone[4],cx-1+2*j,cy+4,1,1+j%2);
    if(dread>.3){disk(light[3],cx+1,cy+h*.66+mo*.63,sm?1:2,sm?1:3);dot(light[5],cx+1,cy+h*.66+mo*.79,1,2)}
   }
  }
  for(let j=0;j<4;j++)arc(silk[j%2?2:4],hX-5-j*2,hY-14+j,hX-20-j*4+dx,hY-14+j*6,x-27-j*2+dx,y+4+j*3);
  if(II&&!A){
   chain(amber,hX-21,hY-8,hX-36+dx,hY+7,hX-12,hY+11);
   gem(amber,hX-25+dx*.5,hY+5,2);gem(amber,hX-21+dx*.5,hY+10,1)
  }
  mask(hX+2,hY+1);
  sweep(silk,hX-10,hY+8,hX-17,hY-10,hX+4,hY-11,4.8,1,.3,0);
  arc(silk[4],hX-6,hY+4,hX-10,hY-13,hX+11,hY-6);
  arc(silk[5],hX-5,hY-7,hX+3,hY-14,hX+10,hY-6);
  if(II){
   for(let i=0;i<5;i++){
    let ax=hX-12+i*4,ay=hY-12-3*S(i*.64);
    sweep(B?steel:amber,ax,ay,ax-2,ay-3,ax-3+i*.65,ay-5-(i%2)*3,1.7,0,0,0)
   }
   gem(B?steel:amber,hX+2,hY-12,2)
  }
  if(B){
   for(let j=0;j<6;j++)arc(j%2?plum[1]:plum[2],hX-7,hY-4+j,hX+4,hY-7+j,hX+11,hY-1+j);
   chain(steel,hX-9,hY-3,hX+1,hY+5,hX+11,hY-1);
   for(let j=0;j<3;j++){
    let ex=x-33-j*5+dx,ey=y-8-j*7+S(P*.5+j)*3;
    sweep(plum,hX-6,hY-2+j,hX-28,hY-7-j*9,ex,ey,2.1,0,.14,-.3);
    dot(steel[4],ex,ey)
   }
  }
  if(A)for(let i=0;i<3;i++){
   let ax=x-12-i*13-echo*3,ay=y-12-i*2+S(P*.5-i)*3+(i===1?-8:5);
   sweep(fold,ax,ay+1,ax-7,ay+19,x-18+dx,y+13,5,0,.13,-.25);
   mask(ax,ay,1)
  }
  for(let i=0;i<5;i++){
   let c=y+19+i*4;
   arc(fold[3],x+9-i*.9,c,x+11-i*.8,c+12,x+1-i*1.6,c+18);
  }
  arm(false);
  if(dread>.4&&!B){
   for(let i=0;i<(A?3:2);i++){let f=clamp((u-.49-i*.035)/.24);if(f<=0||f>=1)continue;
    let a=hX+17+25*f,w=4+14*f;arc(light[f>.65?2:4],a-3,hY+8-w,a+7+3*f,hY+8,a-3,hY+8+w)}
  }
 }
 function vulture(m){
  const {P,u,W,move,hurt,wind,push,lag,follow,II,A,B,inhale,blink,walk}=m;
  const loft=pulse(u,.055,.354,.397,.536),strike=pulse(u,.425,.54,.558,.759),lift=pulse(u,.63,.77,.77,.962);
  const x=R(-8+12*push-4*wind-5*hurt+move),y=R(-30+inhale-loft*13+3*push-3*lift-2*W*abs(S(walk)));
  const feather=B?chill:A?dawn:shade,quill=II?bone:dawn;
  const flap=loft*.86+.27*lift-.13*lag+.18*W+.075*S(P*.5);
  function plume(p,cx,cy,tx,ty,w,curve=0,l=0){
   const mx=(tx+cx)*.5+curve*.36,my=(ty+cy)*.5+curve;
   sweep(p,cx,cy,mx,my,tx,ty,w,.18,.3,l);
   arc(p[p===bone?4:2],cx,cy,mx,my,tx*.8+cx*.2,ty*.8+cy*.2);
   if(w>2.8){
    let xx=(cx+2*mx+tx)/4,yy=(cy+2*my+ty)/4;
    line(p[1],xx,yy,xx-3,yy+2);line(pick(p,4+l),xx+2,yy-2,xx-1,yy-1)
   }
  }
  function wing(far){
   const sign=far?1:-1,l=far?-1.35:0;
   let cx=x+(far?7:4),cy=y-5,elx=cx+sign*16+3*flap,ely=cy-8-12*flap,
   wx=elx+sign*6+5*flap,wy=ely+3-14*flap;
   if(far){wx-=9;wy-=3}
   sweep(feather,cx,cy,elx+3,ely-7,wx,wy,7,5,.22,l-.26);
   if(far){wx-=8*(1-rise(flap,.03,.35));wy+=12*(1-rise(flap,.03,.35))}
   for(let j=7;j>=0;j--){
    let f=j/7;
    let ex=wx+sign*(20-4*f+13*S(f*PI)+3*(j%2))*(far?rise(flap,.03,.55):1)+4*f*flap,ey=wy+18+13*f-flap*(41-19*f)+3*(j%3);
    if(far){ex-=15*f;ey-=3+12*(1-rise(flap,.03,.55))}
    let ax=wx-sign*10*f,ay=wy+8*f;
    if(A&&j<5){
     plume(bone,ax,ay,ex+sign*5,ey-5,3.8,-1+1.5*f,l-.4);
     arc(ink,ax+sign,ay,ex-sign*11,ey-1,ex+sign*3,ey-4);
     arc(bone[5],ax,ay-1,ex-sign*11,ey-4,ex+sign*2,ey-5)
    }else{
     plume(feather,ax,ay,ex,ey,4,-3+f*3,l-.36);
     if(j%2===0)arc(quill[3],ex-sign*5,ey-4,ex-sign*3,ey-4,ex,ey)
    }
   }
   for(let i=5;i>=0;i--){
    let f=i/5,ex=wx+sign*(15-5*f)*(far?rise(flap,.03,.55):1),ey=wy+11+10*f-20*flap+3*(i%2);
    plume(feather,wx-sign*15*f,wy+8*f,ex,ey,3.5,-4,l-.22)
   }
   mass(feather,elx,ely+4,10,7,sign*.43,l-.09,0);
   for(let i=0;i<5;i++){
    let f=i/4;
    plume(feather,cx+sign*4,cy+3-2*i,wx+sign*(8-f*4),wy+13-f*16,3.1,-3,l+.1)
   }
   if(II){
    sweep(A?bone:amber,cx,cy-2,elx-1,ely-13,wx+sign*6,wy-1,2.4,.15,.13,l);
    gem(A?rust:amber,wx,wy-5,2)
   }
   if(A)for(let i=0;i<3;i++)sweep(bone,elx+sign*i*5,ely+2,elx+sign*(6+i*5),ely-6,elx+sign*(6+i*7),ely-12+i*2,2,.1,.04,l)
  }
  function talon(far){
   let step=walk+(far?PI:0),s=W*C(step),j=far?1:-1;
   let root=x+3+j*6,ey=y+11,ex=root+8-3*push,fx=-4+j*9+7*s+loft*13+7*push,
   fy=(far?-5:-1)-W*max(0,S(step))*6-15*loft-5*lift;
   let ax=fx-4-3*loft,ay=fy-9+2*push;
   const hue=far?-1:0;
   sweep(feather,root,y+1,root+9,y+6,ex,ey,5,4,.3,hue);
   sweep(soil,ex,ey,ex-2,ey+5,ax,ay,2.8,1.9,0,hue);
   sweep(amber,ax,ay,fx-1,fy-6,fx,fy-3,1.8,1.4,.04,hue);
   for(let i=0;i<3;i++)line(bone[2],ax+i,ay+i*2,ax+i+3,ay+i*2-1);
   arc(ink,fx,fy-3,fx-8,fy-7,fx-7,fy);arc(bone[3],fx,fy-3,fx-6,fy-6,fx-7,fy-1);
   for(let i=2;i>=0;i--){
    let end=fx+3+3*i,yt=fy-2-(i===1?1:0);
    arc(ink,fx-1,fy-4,end,yt-3,end+1,fy,2);
    arc(amber[3],fx,fy-4,end,yt-4,end+1,fy-1);
    line(bone[4],end,yt,end+1,fy-1)
   }
  }
  wing(true);talon(true);
  for(let i=0;i<6;i++)plume(feather,x-7,y+3,x-37-i*2+4*flap,y+4+i*3-14*flap,3.1,3,-.4);
  mass(feather,x,y,20,13,-.39,-.27);
  mass(feather,x+11,y-3,10,14,.32,.12,0);
  for(let i=0;i<5;i++)plume(II?quill:feather,x+11+i*2,y-8,x+4+i*3,y+11-i*1.6,3,-3,-.85);
  talon(false);wing(false);
  // Exposed neck, broken ruff and asymmetric hooked mandibles.
  let bx=x+11,by=y-7,nx=bx+7-8*loft+4*strike,ny=by-16+7*strike-3*lift;
  const hx=R(x+27+strike*11-6*wind+2*follow),hy=R(y-19+strike*29-6*loft+S(P*.5)*1.5);
  sweep(rust,bx,by,bx-2,ny-10,hx-3,hy,6,4,.15,-.44);
  arc(rust[4],bx+3,by+1,bx+1,ny-9,hx-4,hy-2);
  for(let i=1;i<5;i++){
   let f=.11*i,g=1-f,cx=g*g*bx+2*g*f*(bx-2)+f*f*(hx-3),cy=g*g*by+2*g*f*(ny-10)+f*f*hy;
   arc(soil[1],cx-4,cy,cx-1,cy+4,cx+2,cy+2);line(rust[3],cx-3,cy,cx,cy+1)
  }
  for(let i=0;i<8;i++){
   let ax=bx+i*2-8,ay=by-2+i*.4;
   plume(quill,ax,ay,ax-11+i*3,by-9+(i%3)*3,3,-2,i%2?-.4:0)
  }
  if(B){chain(amber,bx-6,by,bx+7,by+16,bx+10,by+2);gem(spectral,bx+6,by+9,2)}
  mass(II?bone:rust,hx-2,hy-2,9,7,.28,II?0:-.32);
  for(let i=0;i<4;i++)plume(II?bone:feather,hx-5+i*2,hy-4,hx-15+i*3,hy-6-i*2-5*II,2.4,-1,i%2?0:-.45);
  const gape=pulse(u,.28,.448,.46,.54)+.48*pulse(u,.569,.668,.7,.782);
  let tx=hx+13-3*strike,ty=hy+4+5*strike;
  sweep(soil,hx-1,hy+3,hx+7,hy+7+gape*7,tx-1,ty+1+gape*6,2.2,.3,.03,-.35);
  sweep(bone,hx+2,hy,hx+14,hy-3+strike*2,tx,ty+3,4,.2,.3,-.13);
  arc(bone[5],hx+5,hy-3,hx+14,hy-3+strike*1.8,tx,ty+1);
  line(ink,hx+6,hy,hx+8,hy-1);
  mass(rust,hx,hy-2,4,3,.18,-1);
  if(!blink){disk(amber[4],hx+1,hy-2,2,1);dot(ink,hx+2,hy-3,1,2);dot(glint,hx,hy-2)}
  path(ink,hx-5,hy-6,hx+2,hy-4,hx+4,hy-5);line(bone[4],hx-5,hy-7,hx+2,hy-5);
  if(B){
   let px=tx-2+R(5*inhale)-7*push+5*lag,py=min(-9,ty+15+gape*5);
   chain(amber,tx-2,ty+2,(tx+px)*.5-2,(ty+py)*.5+2,px,py-4);
   mass(amber,px,py,4,6);gem(spectral,px,py,2);line(amber[4],px-3,py+5,px+3,py+5);dot(bone[3],px,py+7)
  }
 }

 function badger(m){
  const {P,u,W,move,hurt,wind,push,lag,follow,II,A,B,inhale,blink,walk}=m;
  const dig=pulse(u,.378,.535,.555,.739),scoop=pulse(u,.519,.596,.652,.824),brace=pulse(u,.093,.37,.398,.504);
  const x=R(-3+6*push-4*wind-5*hurt-3*follow+2*move),
   y=R(-24+inhale+3*wind-3*dig+2*follow-W*abs(S(walk*2))*2);
  const dark=ramp('0d0e17 171520 25232e 413941 6b5753 937568'),
   pelt=B?sage:II?fawn:dawn,face=B?ramp('0f1717 35342f 636142 9c9b73 d9d097 f8f4cd'):bone;
  function tuft(p,sx,sy,ex,ey,b=0,w=2,l=0){
   sweep(p,sx,sy,(ex+sx)*.5,(ey+sy)*.5+b,ex,ey,w,.07,.07,l,0)
  }
  function foot(front,near){
   let phase=walk+((front===near)?PI:0)+(near?.21:-.16),z=near?1:-1;
   let strike=near?dig:pulse(u,.13,.27,.31,.405)*.58,arcUp=near?scoop:pulse(u,.27,.32,.334,.418)*.63;
   let swing=near?brace:pulse(u,.067,.135,.17,.27);
   const cx=x+(front?13:-21)-z*3,cy=y+(front?0:1)-(!near?2:0);
   let fx=(front?17:-22)+(!near?6:-4)+9*W*C(phase)+(front?21*strike-8*swing+7*arcUp:3*push-2*wind),
   fy=(near?-2:-5)-W*max(0,S(phase))*6-(front?9*swing+13*arcUp:2*push);
   const dx=fx-cx;
   let kx=cx+(front?-4+dx*.38:6+dx*.4),ky=cy+(front?10:9)-4*arcUp;
   let ax=fx-(front?2:5),ay=fy-5-3*arcUp;
   const shade=near?0:-1.35;
   if(!front){
    mass(dark,cx,cy,10,12,-.46,shade-.2);
    sweep(dark,cx,cy,cx+6,cy+4,kx,ky,7,5,.25,shade,0);
    sweep(dark,kx,ky,kx-6,ky+1,ax-2,ay,5,3,.04,shade);
    sweep(soil,ax-2,ay,ax,ay+3,fx,fy,3,2,.07,shade);
    if(near){
     arc(pelt[3],cx-7,cy-7,cx-7,cy+2,cx,cy+5);
     for(let i=0;i<5;i++)tuft(pelt,cx-7+2*i,cy-4+i,cx-10+2*i,cy+2+i,1,1.3,-.74)
    }
   }else{
    mass(dark,cx,cy,9,12,.35,shade);
    sweep(dark,cx,cy,cx-6,cy+7,kx,ky,7,5,.12,shade,0);
    sweep(pelt,kx,ky,kx+3,ky+5,ax,ay,5.7,4,.13,shade-.74);
    sweep(dark,ax,ay,fx-1,fy-3,fx+1,fy-1,4,3,.08,shade,0);
    if(near){
     for(let i=0;i<6;i++)tuft(pelt,cx-5+i*2,cy-5+i*.35,cx-9+i*2,cy+1+i*.7,1,2.4,i%2?-.25:-.85);
     arc(dark[2],cx+5,cy-2,cx+8,cy+1,kx+4,ky-3);
     path(dark[4],cx+5,cy-7,cx+6,cy-3,cx+4,cy+1)
    }
    if(A){
     sweep(amber,kx-2,ky,kx+2,ky+3,ax-1,ay,5,4,.16,shade);
     arc(soil[1],kx-3,ky+2,kx+2,ky+5,ax-2,ay);
     gem(amber,kx+1,ky+2,1)
    }
   }
   mass(front?soil:dark,fx+1,fy-1,front?5:4,2.7,-.11,shade,0);
   for(let j=2;j>=0;j--){
    let px=fx+1+j*1.7,py=fy-1.6-j*.35,
    ex=px+(front?(A?15:7)+6*strike:4),ey=fy+1-1.1*j-(front?5*arcUp:0);
    if(front){
     mass(soil,px,py,1.9,1.7,0,shade-.3,0);
     sweep(face,px+1,py,ex-1,py-(A?5:2)-3*arcUp,ex,ey,1.6,.02,.08,shade);
     arc(face[near?4:2],px+1,py-1,ex-1,py-(A?5:2)-3*arcUp,ex,ey-1)
    }else{
     arc(ink,px,py,ex-1,py-1,ex,ey,2);arc(bone[near?3:2],px,py,ex-1,py-1,ex,ey)
    }
   }
  }
  // Layering allows planted paws and the centre of mass to move independently.
  foot(false,false);foot(true,false);
  const tx=x-39+3*S(P*.5),ty=y+7+3*S(P*.5+.7)-7*W+3*dig;
  sweep(dark,x-21,y-2,x-39,y-8,tx,ty,5.5,.4,.43,-.23);
  for(let i=0;i<4;i++)tuft(i>1?face:pelt,x-31+i,y-4+i,tx-3+i,ty+i,-2,2,-.81);
  mass(dark,x-6,y-2,26,15,.07,-.12);
  mass(pelt,x-12,y-8,19,10,.08,-.51,0);
  sweep(pelt,x-26,y-6,x-5,y-21,x+13,y-8,5,7,.28,-.4,0);
  for(let i=0;i<15;i++){
   let f=i/14,xx=x-24+f*35,yy=y-12-5*S(PI*f);
   tuft(pelt,xx+4,yy,xx-3,yy-2-(i%3)*1.3-2*II,-2,2.1,i%2?-.6:-.14);
   if(i%3===0)line(pelt[4],xx+2,yy-2,xx-1,yy-3)
  }
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){
   let xx=x-22+4*i+(j%2),yy=y-11+5*j-(i%3);
   tuft(j===2?dark:pelt,xx+3,yy,xx-4,yy+3,1,2.2,-.35*(j+1)-(i%2?.37:0))
  }
  for(let i=0;i<8;i++)tuft(dark,x-15+i*3,y+7,x-18+i*3,y+14+i%3,-1,2.4,-.54);
  foot(false,true);
  if(B){
   for(let k=0;k<8;k++){
    let q=x-24+k*5,yy=y-13-4*S(PI*k/8);
    mass(steel,q,yy,5,5,.23*k,-.9);
    mass(sage,q+1,yy-3,6,3,-.2,.01,0);
    for(let i=0;i<3;i++){let px=q-3+i*3;arc(sage[i+2],px,yy-3,px-2,yy-7-i,px-4+i,yy-8-i)}
    for(let i=0;i<2;i++)arc(sage[i+1],q-2+i*3,yy-1,q-6+i*3,yy+2,q-3+i*3,yy+4+(k%4))
   }
   for(let i=0;i<4;i++){
    let q=x-20+i*7,yy=y-25-3*(i%2);
    arc(bone[3],q,yy+6,q+1,yy+3,q-1,yy,2);
    mass(rust,q-1,yy,3+i%2,2,.1*i,.17);dot(bone[4],q-2,yy-1)
   }
  }
  if(II){
   sweep(A?amber:soil,x+6,y-12,x+11,y-1,x+20,y+8,3,2,.26,-.1);
   arc(amber[4],x+4,y-15,x+7,y-3,x+20,y+8);gem(A?amber:steel,x+11,y-3,2)
  }
  foot(true,true);
  const hx=R(x+21+push*4-2*wind-3*follow),hy=R(y-4+push*3-3*wind-5*scoop+1.4*move);
  mass(dark,hx-2,hy,14,12,.26,.1,0);
  for(let k=0;k<5;k++)tuft(k<2?pelt:dark,hx-5,hy-8+k*3,hx-19-k%2*4,hy-12+k*5,-3,3,k%2?-.55:.14);
  for(let r=1;r>=0;r--){
   const ex=hx-6+r*12,ey=hy-10-2*r;
   mass(face,ex,ey,4,4,.19,r?-1:0);
   mass(dark,ex,ey+1,3,3,.26,r?-.4:0,0);
   arc(fawn[3],ex-2,ey+1,ex-1,ey-3,ex+1,ey+1)
  }
  const nx=hx+21,ny=hy+4+4*push-3*scoop;
  let gape=pulse(u,.352,.485,.54,.67);
  sweep(dark,hx,hy+4,hx+7,hy+11+gape*3,nx-2,ny+2+gape*4,4,1.5,.12,-.4);
  arc(ink,hx+4,hy+5,hx+9,hy+10+gape*2,nx-1,ny+1,2);
  if(gape>.3)arc(rust[3],hx+7,hy+7,hx+12,hy+11,nx-3,ny+2);
  sweep(face,hx,hy,hx+7,hy-3,nx,ny,9.3,2.7,.1,.1,0);
  for(let k=0;k<4;k++)tuft(face,hx+4,hy+k,hx-9-k,hy+4+k*2,2,2.9,-.35*k);
  sweep(dark,hx-7,hy-7,hx+3,hy-2,nx-3,ny+1,3.8,.24,.1,-.38,0);
  arc(face[5],hx-7,hy-9,hx+7,hy-12,nx-1,ny-1);
  arc(ink,hx+1,hy+6,hx+6,hy+8,nx-1,ny+2);
  if(gape>.3){line(bone[4],hx+12,hy+6,hx+13,hy+9);dot(bone[3],hx+15,hy+7)}
  mass(dark,nx,ny,3,2,-.39,.14);line(steel[4],nx-1,ny-2,nx+1,ny-2);
  const ex=hx+5,ey=hy-1;
  if(!blink){disk(ink,ex,ey,3,2);disk(amber[4],ex,ey,2,1);dot(ink,ex+1,ey-1,1,2);dot(glint,ex,ey-1)}
  path(ink,ex-4,ey-3,ex,ey-2,ex+3,ey-1);line(face[3],ex-2,ey-4,ex+3,ey-2);
  for(let i=0;i<3;i++)line(bone[i+1],nx-5,ny+i,nx-10-i*3,ny+4+i*2);
  if(A)for(let i=0;i<3;i++){
   let q=hx-15-i*5,r=hy-9-i%2;
   sweep(amber,q+1,r+3,q-4,r-7,q-11,r-9-i,3,.1,.14,0)
  }
  if(u>.48&&u<.84){
   for(let i=0;i<12;i++){
    let t=(u-.48-.008*i)/.25;if(t<0||t>1)continue;
    let qx=36+t*(17+2.2*i)-7*(i%2),qy=-2-4*t*(1-t)*(10+(i*11)%23);
    if(qx<78)mass(soil,qx,qy,1+(i%3)*.65,1+(i%2),i*t,-.35,0)
   }
  }
 }
 function drummer(m){
  const {P,u,W,move,hurt,wind,push,lag,follow,II,A,B,inhale,blink,walk}=m;
  const beat=pulse(u,.403,.54,.548,.657),backBeat=pulse(u,.519,.658,.668,.79);
  const x=R(-7+1.9*move+push*2-2*wind-5*hurt),y=R(-35-3*wind+2*beat+2*backBeat+inhale-2*W*abs(S(walk)));
  const hide=B?rust:A?chill:soil,trim=II?amber:steel,skin=ramp('10171a 233126 425137 6e804a a2ad64 d9d886');
  function leg(near){
   const f=walk+(near?0:PI),a=x+(near?-5:5),b=y+13,fx=(near?-16:6)+9*C(f)*W,fy=(near?-1:-4)-6*max(0,S(f))*W;
   const kx=fx+6+4*beat-3*wind,ky=(b+fy)*.5-2;
   let light=near?-.17:-1.16;
   sweep(shade,a,b,a+2,b+6,kx,ky,5,3.8,.05,light);
   sweep(skin,kx,ky,kx-5,ky+4,fx,fy-3,3,2,.1,light);
   mass(hide,kx,ky,4,3,-.25,light);
   line(trim[3],kx-3,ky-1,kx+3,ky-3);
   mass(skin,fx+3,fy-2,5,2,.09,light);
   for(let i=0;i<3;i++){let px=fx+3+i*2;arc(ink,px,fy-3,px+2,fy-2,px+1,fy);dot(bone[3],px+1,fy-1)}
  }
  leg(false);leg(true);
  for(let i=0;i<4;i++){
   let l=x-13-i*4+S(P*.5+i)*2-4*W,r=y+19+i%2*4-4*lag;
   sweep(i%2?hide:rust,x-5,y+5+i,x-17-2*i,y+9,l,r,3,0,.1,-.28);
   arc(i%2?amber[2]:rust[3],x-5,y+8,x-13-i*2,y+10,l,r)
  }
  mass(hide,x,y+5,10,14,.14,-.28);
  arc(ink,x-6,y+14,x,y+18,x+7,y+15,3);arc(amber[3],x-6,y+14,x,y+18,x+7,y+15);
  for(let j=0;j<4;j++)dot(bone[2],x-7+j*3,y+14+j%2);
  let hx=x+2+2*beat,hy=y-10-2*wind+2*push-2*II;
  for(let side of [1,-1]){
   const sx=hx+side*6,sy=hy-1,ex=hx+side*(side>0?14:20),ey=hy-(side>0?8:11)+3*lag;
   sweep(skin,sx,sy,sx+side*9,sy-2,ex,ey,4.7,.1,.15,side>0?-1:0);
   arc(skin[1],sx,sy,sx+side*7,sy,ex-side*3,ey+4,2);
   arc(skin[4],sx,sy-3,sx+side*8,sy-3,ex,ey);
   if(side<0&&II){arc(amber[4],sx-4,sy+1,sx-8,sy+8,sx-10,sy);gem(amber,sx-8,sy+5,1)}
  }
  mass(skin,hx,hy,9.5,10,.08,.08);
  mass(skin,hx+3,hy+5,7,5,-.05,-.3,0);
  let gape=R(3*pulse(u,.2,.39,.66,.85));
  mass(skin,hx+4,hy+8+gape,6,3,-.2,-.55,0);
  arc(black,hx-2,hy+4,hx+4,hy+9+gape,hx+10,hy+4,2+gape);
  if(gape)arc(rust[3],hx+2,hy+8+gape,hx+6,hy+8+gape,hx+8,hy+6+gape);
  for(let i=0;i<3;i++)dot(bone[4],hx+1+2*i,hy+6,1,1+i%2);
  for(let i=0;i<2;i++){
   let a=hx-2+i*11;
   sweep(bone,a,hy+7+gape,a-1,hy+7,a-1+i*2,hy+3,1.3,0,.04,0,0)
  }
  for(let side of [1,-1]){
   const cx=hx+(side<0?-1:6),cy=hy-1;
   disk(ink,cx,cy,side<0?3:2,2);
   if(!blink){disk(amber[4],cx+1,cy,side<0?2:1,1);dot(ink,cx+2,cy-1,1,2);dot(glint,cx,cy-1)}
   line(ink,cx-side*2,cy-1,cx+side*4,cy-4,2);line(skin[4],cx-side*2,cy-2,cx+side*4,cy-5)
  }
  sweep(skin,hx+4,hy,hx+8,hy+3,hx+13,hy+3,2.4,.15,.13,.14,0);
  arc(ink,hx+4,hy+3,hx+10,hy+6,hx+13,hy+3);dot(skin[5],hx+8,hy+2,3);
  // Wrapped brow, rank II plume and full ceremonial crest.
  if(B){
   for(let j=0;j<7;j++){
    let f=j/6,root=hx-10+15*f,tx=hx-32+39*f+5*lag,ty=hy-17-14*S(PI*f)-4*f+2*S(P*.5+j*.5);
    let p=j%2?rust:chill;
    sweep(p,root,hy-8,root-8+j,ty-4,tx,ty,3.8,.2,.49,.11);
    arc(p[2],root,hy-8,root-8+j,ty-4,tx,ty);
    dot(p[5],tx+1,ty+1,2)
   }
  }else if(II)for(let j=0;j<3;j++){
   let ex=hx-21+j*6,ey=hy-13-j*5+lag*4-2*W;
   sweep(A?chill:rust,hx-6+j*2,hy-8,hx-9+j*2,ey-5,ex,ey,3.1,.12,.43,.01);
   arc(amber[3],hx-7+j*2,hy-9,hx-9+j*2,ey-3,ex,ey)
  }
  mass(hide,hx-2,hy-9,9,4,-.14,-.21);
  sweep(II?amber:rust,hx-10,hy-6,hx+3,hy-9,hx+10,hy-5,2.6,.4,.34,.18);
  if(II){
   mass(bone,hx+2,hy-9,3,3,.1);
   dot(ink,hx,hy-9,2,2);dot(ink,hx+4,hy-9,1,2);dot(ink,hx+2,hy-7);dot(bone[3],hx+1,hy-6,3,2)
  }
  const bounce=lag*2-2*wind+W*S(walk+.2)*1.5;
  let dx=x+(B?21:A?18:17),dy=y+6+bounce-(B?2:0),r=B?17:A?9:13,h=B?18:A?14:16;
  sweep(soil,x-7,y+1,x+1,y+1,dx-3,dy+6,2.1,2,.15,-.14);
  arc(amber[3],x-7,y-1,x+1,y,dx-3,dy+4);
  function drum(cx,cy,R0,H,contact){
   const ry=R(R0*.38),P=B?amber:trim,depth=R(1.7*contact);
   const p=B?soil:A?chill:rust;
   mass(p,cx,cy+H*.5,R0-1,H*.5+ry,.04,-.2);
   for(let i=-R0+1;i<R0;i++){
    let f=i/R0;
    line(pick(p,1.8+(1-f*f)*1.24+f*.9),cx+i,cy+1,cx+i*.88,cy+H)
   }
   for(let i=0;i<2;i++){
    let a=cy+H*i;
    if(!i){arc(ink,cx-R0,a+1,cx,a+ry*2,cx+R0,a+1,3)}
    else{arc(ink,cx-R0+1,a,cx,a+ry*2,cx+R0-1,a,3);arc(P[3],cx-R0+1,a,cx,a+ry*2,cx+R0-1,a,2)}
   }
   for(let i=0;i<5;i++){
    let f=i/5,ax=cx+R0*(-1+2*f),c=cy+H+S(f*PI)*ry,tx=ax+R0/5,ty=cy+ry*S((f+.1)*PI);
    path(ink,ax,c,tx,ty,tx+R0/5,c);path(bone[3],ax+1,c-1,tx+1,ty,tx+R0/5,c-1)
   }
   mass(P,cx,cy+1,R0,ry+1,0,-.45);
   mass(bone,cx,cy-1+depth,R0-1,ry-1,0,.09,0);
   arc(bone[5],cx-R0+3,cy-2,cx,cy-ry-2,cx+R0-3,cy-2);
   for(let i=0;i<5;i++)dot(P[4],cx-R0+2+i*(R0-2)*.5,cy+1+S(i*PI/4)*ry);
   if(B){
    let ox=cx+1,oy=cy+ry+8;
    mass(bone,ox,oy,5.3,5.5);dot(bone[3],ox-2,oy+4,5,3);
    for(let i of [-1,1]){disk(ink,ox+2.6*i,oy-1,2,2);dot(rust[4],ox+2*i,oy-1);line(ink,ox+i,oy+4,ox+i,oy+6)}
    dot(ink,ox,oy+1,1,2)
   }
  }
  function arm(far){
   const j=far?1:-1,impact=far?backBeat:beat,ready=far?pulse(u,.25,.503,.529,.65):wind;
   const sx=x+j*8,sy=y+1-(far?3:0);
   let tx=dx+(A?j*10:j*6),ty=dy+(far&&A?-3:0);
   const lean=(.5+.5*inhale);
   let dist=far?10:17;
   let X=tx-(far?-1:1)*dist*C(.27),Y=ty-5-7*ready-3*(.5+.5*inhale)+2*impact;
   if(far){X=tx+8-3*ready;Y=ty-5-8*ready-2*lean}
   else{X=x-11-3*ready+2*impact;Y+=3-3*ready}
   let ex=sx+j*(6+4*ready),ey=sy+10-9*ready+2*impact;
   const lum=far?-1:0;
   sweep(skin,sx,sy,ex+j*3,ey-6,ex,ey,4,3.2,.11,lum);
   sweep(skin,ex,ey,(ex+X)*.5,ey-4,X,Y,3.8,2.7,.15,lum);
   mass(hide,sx,sy,5,4,0,lum);
   line(trim[3],sx-3,sy-3,sx+2,sy-4);
   gem(trim,sx,sy,1);
   const cuffX=X+(ex-X)*.26,cuffY=Y+(ey-Y)*.2;
   mass(trim,cuffX,cuffY,3,3,.4,lum);
   const theta=(far?1:-1)*(1.61+ready*.87+.13*move+.11*inhale)*(1-impact);
   const tipX=X-j*dist*C(theta)+(tx-X+j*dist)*impact,tipY=Y-dist*S(abs(theta))+(ty-Y-3)*impact;
   const bx=X+(X-tipX)*.25,by=Y+(Y-tipY)*.25;
   line(ink,bx,by,tipX,tipY,4);line(bone[2],bx,by,tipX,tipY,2);line(bone[4],bx,by-1,tipX,tipY-1);
   mass(II?bone:soil,tipX,tipY,3.1,3,-.28,lum+.12);
   mass(skin,X,Y,3.8,3.3,.16,lum);
   for(let i=-1;i<=1;i++)arc(skin[4],X+i*2-1,Y-2,X+i*2+1,Y-2,X+i*2,Y+1);
   if(impact>.75){
    line(amber[4],tipX-6,tipY-7,tipX-4,tipY-4);
    line(bone[5],tipX+2,tipY-6,tipX+4,tipY-10)
   }
  }
  arm(true);
  if(A){drum(dx+10,dy-3,r,h,backBeat);drum(dx-10,dy,r,h,beat)}
  else drum(dx,dy,r,h,max(beat,backBeat));
  arm(false)
 }

 const body={banshee,vulture,badger,drummer}[id];
 return {draw:raster(pose,body,()=>{}),score}
}
const cache13=new Map();function model13(id){if(!cache13.has(id))cache13.set(id,['banshee','badger','vulture','drummer'].includes(id)?actorNew13(id):sculpt13({id}));return cache13.get(id)}
  const dimensions={hound:66,salamander:72,toad:69,homunculus:79,armadillo:66,scribe:86,charcoal:84,badger:65,banshee:92,vulture:88,drummer:72};
  function register(id){
    const rig=model13(id),scores=Array.from({length:4},(_,j)=>rig.score(j));
    const contact=scores.map(q=>q.h/q.n);
    function draw(g,x,y,time,dir,pose,u,fx,tier,branch,hit){
      let rank=tier<3?tier-1:branch==='B'?3:2;
      if(pose==='attack'||pose==='miss'){
        const s=scores[rank],f=Math.round(Math.min(1,Math.max(0,u))*s.n);
        u=s.clock(f);
        if(id==='hound'){
          const ease=v=>(v=Math.min(1,Math.max(0,v)),v*v*(3-2*v));
          x+=Math.round(-7+15*(ease((u-.347)/.141)-ease((u-.635)/.195)))*dir;
        }
      } else if(pose==='hurt'||pose==='dodge'||pose==='fall')pose='recoil';
      else if(pose==='move')pose='walk';
      return rig.draw(g,x,y,time,dir,pose,u,fx,tier,branch,hit);
    }
    return {id,draw,contact};
  }
  return {dimensions,actors:Object.fromEntries(Object.keys(dimensions).map(id=>[id,register(id)]))};
})();

