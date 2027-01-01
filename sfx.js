// A perspective scene graph projected to Canvas 2D for hardware without WebGL.
// Units in centimetres, +Y up. Four gates along the same world-space path.
import {PerspectiveCamera,Scene,Group,Object3D,Vector3,Matrix4} from './lib/three.core.min.js';
import {landscape} from './dawn.js';
import {door,wall,paper,ellipse,soft,shadow,glow,cast} from './art.js';
import {garden,paving} from './garden.js';
import {gateSpacing as span} from './actions.js';
const {sin,cos,PI}=Math;
const horizon=span+1110;
const pathEnd=-1000-3*span-horizon;
// Keep the scale of the original paving and moss regardless of gate spacing.
const stone=1100/13;
const lerp=(a,b,t)=>a+(b-a)*t;
export function layout(w,h){
 const a=w/h, mob=a<.91,mid=w/2;
 const side=Math.min(w*.514,h*(mob?.251:.248));
 const aperture=Math.min(h*.423,w*.546),dw=aperture*.5;
 const gh=h*.29*(mob?.787:.888),bottom=h*.596,ry=h*.826-side*.404;
 return {w,h,mid,side,mob,gh,bottom,dw,gw:aperture,top:bottom-gh,ry}
}

export function build(images){
 const scene=new Scene(),cam=new PerspectiveCamera(2*Math.atan(.5)*180/PI,1,3,13000);
 const surfaces={...garden(images),images,front:images.frame,side:wall(images),
   leaf:Array.from({length:4},(_,i)=>door(i,images)),plant:images.kadomatsu,sheet:paper(),ground:paving(images)};
 let gates=[];
 for(let i=0;i<4;i++){
  let root=new Group();root.position.z=-1000-i*span;root.name='gate-'+i;scene.add(root);
  const hingepair=[-1,1].map(s=>{
   const pivot=new Object3D();pivot.position.x=s*200;root.add(pivot);return pivot
  });
  gates.push({root,hingepair})
 }
 let seed=321;
 function rng(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 let grove=[],clumps=[];
 for(let i=0;i<4;i++){
  for(let k=0;k<10;k++){
   const s=k%2?1:-1;
   grove.push({x:s*(318+rng()*940),z:-1000-i*span-135-rng()*282,scale:.53+rng()*.42,i:k%4===2?i:3,side:s})
  }
 }
 grove.sort((a,b)=>a.z-b.z);
 for(let i=0;i<4;i++){
  const z=gates[i].root.position.z;
  const herbs=[[0,2,1,0,0,2,0],[0,1,0,2,1,0,3],[0,0,1,0,2,0,1],[3,1,3,0,0,3,1]][i];
  for(let s of [-1,1]){
   const distance=790+53*s*(i%2?1:-1)-i*12;
   clumps.push({z:z+1000-distance,side:s,tree:i,distance});
   // A few smaller clumps occupy the stretch after each threshold.
   for(let k=0;k<(i?9:6);k++){
    const dz=114+k*119+Math.max(0,k-5)*44+rng()*54;
    const kind=herbs[(k+(s===1?1:0))%herbs.length];
    clumps.push({z:z+dz,x:((k===0?314:k===1?244:195)+51*rng())*s,scale:.209+rng()*.147,kind,phase:rng()*8});
    const outer={z:z+dz+35,x:(351+125*rng())*s,scale:.39+.25*rng(),kind:herbs[(k+2)%7],phase:rng()*8};
    if(k>0&&k<4)clumps.push(outer)
   }
  }
 }
 // The extra stretch starts on the far side of each door. Put plants
 // there in world space, out of the launch frame once the camera settles.
 for(let i=1;i<4;i++){
  const z=gates[i].root.position.z;
  for(let s of [-1,1]){
   for(let k=0;k<4;k++){
    const dz=1390+k*184+rng()*91;
    clumps.push({z:z+dz,x:s*(201+92*rng()),kind:(k+2*i+(s>0?1:0))%4,
      scale:.23+rng()*.17,phase:rng()*8});
   }
   const depth=1470+82*s*(i%2?1:-1);
   clumps.push({z:z+depth,side:s,tree:3,distance:606+85*rng()});
  }
 }
 clumps.sort((a,b)=>a.z-b.z);
 // The lakeside clearing beyond "7" has its own frontage, so the
 // camera never flies off the end of the garden into an empty plane.
 const bank=[],edge=gates[3].root.position.z;
 for(const side of [-1,1]){
  for(let n=0;n<3;n++){
   const id=n%2?0:3;
   bank.push({z:edge-1030-724*n-side*79,side,tree:id,distance:782+46*n});
  }
  for(let j=0;j<12;j++){
   bank.push({z:edge-357-212*j-rng()*81,x:side*(185+121*rng()),
     phase:rng()*8,kind:[0,2,1,3,1][j%5],scale:.31+rng()*.19})
  }
 }
 bank.sort((a,b)=>a.z-b.z);
 return {scene,cam,gates,surfaces,grove,clumps,bank}
}
const vec=new Vector3(),transform=new Matrix4();
let W,H,M,F;
function pt(x,y,z){
 vec.set(x,y,z).applyMatrix4(transform);
 return {x:M*(vec.x+1),y:H*.5*(1-vec.y)}
}
function tile(c,x,y,w,h,img,flip=false){
 if(x+w*.5<0||x-w*.5>W||y-h>H)return;
 if(flip){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(img,-w*.5,-h,w,h);c.restore()}
 else c.drawImage(img,x-w*.5,y-h,w,h)
}
function threshold(c,L,res,gate,i,angle,stretch,camZ){
 let {front,side,leaf,plant}=res.surfaces;
 let z=gate.root.position.z;
 if(camZ-z<57)return;
 const vScale=L.gh/(L.h*.29),base=F/(camZ-z),ctr=pt(0,0,z),s=base*vScale,sx=base*stretch;
 const {x,y}=ctr;
 const edge=200*sx;
 if(y<H+14){
  // The closed leaves and roof occlude the path. The centre clears as the hinges turn.
  const occlusion=Math.max(0,cos(angle));
  c.fillStyle='#452c2440';
  c.beginPath();
  c.moveTo(0,y);c.lineTo(W,y);c.lineTo(W,y+17*s);c.lineTo(x+305*sx,y+17*s);
  c.lineTo(x+342*sx,y+s*45);c.lineTo(x+sx*(40+193*(1-occlusion)),y+45*s);
  c.lineTo(x+sx*193*(1-occlusion),y+4*s);
  c.lineTo(x-sx*193*(1-occlusion),y+4*s);c.lineTo(x+sx*(40-193*(1-occlusion)),y+45*s);
  c.lineTo(x-226*sx,y+45*s);c.lineTo(x-268*sx,y+17*s);c.lineTo(0,y+17*s);c.fill();
  soft(c,x,y,310*sx,15*s,'#3b251b58');
  for(let a of [-1,1])soft(c,x+a*217*sx,y+4*s,49*sx,11*s,'#291e1ea3')
 }
 for(let sign of [-1,1]){
  let u=x+sign*sx*(215+366);
  tile(c,u,y+s*4,734*sx,268*s,side);
  if(W>1850*sx)tile(c,u+sign*730*sx,y+s*4,736*sx,268*s,side)
 }
 if(angle<.0001){
  c.drawImage(leaf[i],x-edge-.45,y-290*s,2*edge+.9,290*s+.7)
 }else{
  for(let j=0;j<2;j++){
   const sign=j===0?-1:1,im=leaf[i],pivot=gate.hingepair[j];
   const far=vec.set(-200*sign,0,0).applyMatrix4(pivot.matrixWorld);
   const tx=far.x,tz=far.z;
   const near=x+sign*edge;
   const back=pt(tx,0,tz),high=pt(tx,290*vScale,tz);
   const ko=back.x<near?-1:1;
   const half=im.width/2,pieces=22;
   c.save();c.beginPath();c.moveTo(near,y);c.lineTo(near,y-290*s);c.lineTo(high.x,high.y);
   c.lineTo(back.x,back.y);c.closePath();c.clip();
   if(ko!==sign){
    let last=near;
    for(let t=1;t<=pieces;t++){
     const a=t/pieces,u=lerp(z,tz,a),v=lerp(sign*200*stretch,tx,a);
     const pos=pt(v,0,u),top=pt(v,290*vScale,u);
     c.drawImage(im,j?im.width-half*a:half*(a-1/pieces),0,half/pieces,im.height,Math.min(last,pos.x)-.48,top.y-.32,Math.abs(last-pos.x)+.93,pos.y-top.y+.5);last=pos.x
    }
   }else{c.fillStyle='#9c5f32';c.fillRect(0,0,W,H)}
   c.fillStyle='rgba(61,27,6,'+Math.min(.55,angle*.326)+')';c.fillRect(0,0,W,H);
   c.restore();
   c.fillStyle='#7a451e';let thick=sin(angle)*9*F/(camZ-tz);
   c.fillRect(back.x-thick*.5,high.y,thick,back.y-high.y);
   c.fillStyle='#d8974f';c.fillRect(back.x,high.y,thick*.34,back.y-high.y);
   // A highlight runs along the two edges as light enters the opening.
   const shine=Math.max(0,sin(angle*1.93));
   if(shine>.01){
    c.save();c.globalAlpha=shine;
    const g=c.createLinearGradient(back.x-sign*thick*.23,0,back.x+sign*thick*1.78,0);
    g.addColorStop(0,'#ffffdf');g.addColorStop(.27,'#ffe591');g.addColorStop(1,'#ffb74600');
    c.fillStyle=g;c.fillRect(back.x-sign*thick*.23,high.y,sign*thick*2.01,back.y-high.y);
    c.restore()
   }
  }
 }
 if((y>=H&&y-290*s<=0&&x-edge<=0&&x+edge>=W))return;
 c.drawImage(front,x-384*sx,y-510*s,768*sx,520*s);
 const plantZ=z+47;
 if(camZ-plantZ>40){
  for(let a of [-1,1]){
   let pt0=pt(a*251*stretch,0,plantZ),u=F/(camZ-plantZ),h=u*(L.mob?103:142);
   ellipse(c,pt0.x+h*.105,pt0.y,h*.258,h*.037,'#46301d55');
   shadow(c,pt0.x,pt0.y,h*.39);
   tile(c,pt0.x,pt0.y+h*.056,h*.665,h,plant,a===1)
  }
 }
}
function ground(c,L,res,camZ,stretch){
 // Project one natural ground texture. Stone boundaries are projected as
 // continuous polygons rather than pixels from the resampled surface.
 const X=stretch**.8,road=res.surfaces.ground;
 const top=pt(0,0,Math.min(pathEnd,camZ-2300)).y;
 c.fillStyle='#899652';c.fillRect(0,top,W,H-top);
 // Extend the meadow to the sides of the paving even in very wide windows.
 c.drawImage(res.surfaces.images.moss,0,top,W,H-top);
 c.fillStyle='#3c5d3969';c.fillRect(0,top,W,H-top);
 const end=Math.min(-1,camZ-250);
 const repeat=road.height;
 for(let tile=Math.floor(pathEnd/repeat);tile<0;tile++){
  const near=Math.min((tile+1)*repeat,end);
  let far=Math.max(tile*repeat,camZ-horizon,pathEnd);
  while(far<near){
   const d=camZ-far,next=Math.min(near,far+Math.max(3,Math.min(93,d*d*.000055)));
   const y=pt(0,0,far).y,v=pt(0,0,next).y;
   const middle=(far+next)*.5,k=X*F/(camZ-middle),x=pt(0,0,middle).x;
   const x0=Math.max(0,768-x/k-1),x1=Math.min(1536,768+(W-x)/k+1);
   const sy=far-tile*repeat,sh=next-far;
   c.drawImage(road,x0,sy,x1-x0,sh,x+(x0-768)*k,y-.45,(x1-x0)*k,v-y+1.1);
   // Fill the shoulders of the projected strip from the same moving row.
   if(x>768*k)c.drawImage(road,158,sy,406,sh,0,y-.45,x-768*k+1,v-y+1.1);
   if(W-x>768*k)c.drawImage(road,968,sy,406,sh,x+768*k-1,y-.45,W-x-768*k+1,v-y+1.1);
   far=next;
  }
 }
 const strip=(left,right,z1,z2,color)=>{
  const a=pt(left*X,0,z1),b=pt(right*X,0,z1),p=pt(right*X,0,z2),q=pt(left*X,0,z2);
  c.fillStyle=color;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(p.x,p.y);c.lineTo(q.x,q.y);c.closePath();c.fill()
 };
 const z0=Math.max(pathEnd,camZ-horizon);
 strip(-144,144,z0,end,'#ae815243');
 strip(-141,141,z0,end,'#edd3a7bb');
 strip(-124,124,z0,end,'#a58a6254');
 for(let i=Math.floor(z0/stone);i<0;i++){
  const a=i*stone,b=(i+1)*stone;
  if(a>end||b<=z0)continue;
  const z1=Math.max(a+.57,z0),z2=Math.min(end,b-.57);
  if(z1>=z2)continue;
  for(let side of [-1,1]){
   strip(126*side,141*side,z1,z2,'#dabe8b9a');
   strip(side*.265,122*side,z1,z2,['#f8eed3d9','#f9ebd4d3','#f6e8cfe0','#fff0d8dc'][Math.abs(i*7+side)%4])
  }
 }
 // Keep the gesture hint legible as the moving texture passes beneath.
 glow(c,M,H*.951,Math.min(H*.31,W*.51),H*.108,'#fff4d6',.76);
}
function meadowTuft(c,a,t,stretch,camZ,surf){
 const d=camZ-a.z;
 if(d<92||d>horizon)return;
 const mag=F/d,A=W/H;
 if(a.tree!=null){
  const sc=a.distance/1000;
  const sy=sc*mag*(a.side<0?546:473)*(A<.91?.868:1);
  const sx=sy*(A<.91?.638:.69),pivot=[.22,.39,.315,.23][a.tree];
  // Crop branches beyond the screen edge on narrow phones, leaving the opening clear.
  const reach=Math.min((A<.91?.328:.286)*A,.421);
  const offset=Math.max(.434*A*a.distance,reach*a.distance+(1-pivot)*sx/mag);
  const p=pt(a.side*offset,0,a.z);
  if(Math.abs(p.x-M)>M+sx)return;
  soft(c,p.x+sx*.08,p.y,sx*.4,sx*.072,'#40221b8c');
  c.save();c.translate(p.x,p.y);c.scale(-a.side,1);
  if(a.side===1)c.transform(1,0,.106,1,0,0);
  c.drawImage(surf.trees[a.tree],-pivot*sx,-sy+sx*.03,sx,sy);
  c.restore();return
 }
 const s=a.scale*mag*stretch**.37,q=pt(a.x*stretch**.8,0,a.z);
 if(q.x+150*s<0||q.x-150*s>W||q.y-150*s>H)return;
 soft(c,q.x+8*s,q.y,137*s,26*s,"#29371d8c");
 c.save();c.translate(q.x,q.y);c.transform(a.phase<4?-1:1,0,a.kind===1?0:.019*sin(1.28*t+a.phase)+.012*sin(2*t+a.z*.003),1,0,0);
 cast(c,surf.grass[a.kind],0,0,300*s,194*s,a.phase<4?-.48:.48,.31,.36);
 c.drawImage(surf.grass[a.kind],-150*s,-167*s,300*s,194*s);c.restore()
}
export function motes(c,L,t,stage){
 const {w,h}=L;
 for(let a=0;a<43;a++){
  let x=((a*43.34+t*.014*(1+a%4)*.39)%1.18-.09)*w;
  let y=((a*13.41+t*.022*(1+a%5)*.33)%1.1-.05)*h;
  let s=(.0013+.003*(1+sin(37*a))*.5)*Math.min(w*1.6,h);
  c.save();c.translate(x+sin(t+a)*.016*h,y);c.rotate(t+a*5);
  c.globalAlpha=.63+sin(t*1.39+a)*.26;
  if(a%3===1)ellipse(c,0,0,s*1.5,s*.74,['#de4126','#e9d26b','#fb998f','#f0c465'][stage]);
  else{c.fillStyle=a%3===2?'#ffe893':'#fff6cd';c.fillRect(0,0,s,s*1.2)}c.restore()
 }
}
export function drawRoad(c,L,res,index,open,travel,t,sway=0,zoom=0,fast=false){
 const {cam,gates,scene,surfaces,grove,clumps}=res;
 W=L.w;H=L.h;M=W/2;F=H*(1+.046*zoom);
 const stretch=L.gw/(H*.4);
 let road=(index+travel)*span;
 const camZ=-road;
 cam.aspect=W/H;cam.zoom=F/H;cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[9]=-.144;
 cam.position.set(sway*25*stretch,168+(fast?0:sin(travel*PI)*7),camZ);
 cam.updateMatrixWorld();
 transform.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 // Accelerate the panels away from centre, then give the hinges a
 // little recoil before the camera crosses the sill.
 const spring=.148*sin(open*PI)-.119*sin(open*PI*2);
 const angle=(open+spring)*PI*.52;
 gates.forEach((g,i)=>{
  g.root.scale.x=stretch;
  for(let j=0;j<2;j++)g.hingepair[j].rotation.y=(j?-1:1)*(i<index?PI*.52:i===index?angle:0)
 });
 scene.updateMatrixWorld(true);
 landscape(c,W,H,0,surfaces,true,index===3);
 ground(c,L,res,camZ,stretch,t);
 if(index===3&&open>0){
  for(const a of res.bank)meadowTuft(c,a,t,stretch,camZ,surfaces);
  c.save();c.globalCompositeOperation='screen';
  glow(c,M,.428*H,W*.6,H*.117,'#ffe8af',open*.41);
  glow(c,M,.365*H,W*.38,H*.23,'#ffd275',open*.38);
  c.restore()
 }
 for(let i=3;i>=index;i--){
  const z=gates[i].root.position.z;
  if(camZ-z>span+1000||(open===0&&i!==index))continue;
  c.save();c.globalAlpha=.83;
  for(let b of grove){
   if(b.z>z||b.z<=z-span||camZ-b.z<75)continue;
   let p=pt(b.x*stretch,0,b.z),s=F*b.scale/(camZ-b.z);
   tile(c,p.x,p.y,412*s,546*s,surfaces.trees[b.i],b.side===1)
  }
  c.restore();
  threshold(c,L,res,gates[i],i,i===index?angle:0,stretch,camZ);
  for(let a of clumps)if(a.z>z&&a.z<=z+span)meadowTuft(c,a,t,stretch,camZ,surfaces)
 }
 // Low winter light and fine warm pollen on the approach.
 c.save();c.globalCompositeOperation='screen';
 glow(c,W*.15,H*.239,W*.325,H*.379,'#ffcd78',.31+.035*sin(t*.78));
 glow(c,W*.85,H*.338,W*.27,H*.22,'#ffe9bf',.162);
 glow(c,W*.41,H*.615,W*.36,H*.18,'#ffcb76',.095);
 c.restore();


}
