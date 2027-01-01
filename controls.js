import {clamp} from './controls.js';
const {PI,cos,sin}=Math;
const tau=2*PI;
export const digits='2027';
export function make(w,h){
 const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c.getContext('2d')
}

function rect(c,x,y,w,h,s){c.fillStyle=s;c.fillRect(x,y,w,h)}
export function ellipse(c,x,y,w,h,s){c.fillStyle=s;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
const masks=new Map();
export function soft(c,x,y,w,h,col){
 if(!masks.has(col)){
  const m=make(256,64);m.scale(1,.25);
  // Soften just the contact edge. No airbrushing on the coat.
  const fade=m.createRadialGradient(128,128,16,128,128,128);
  fade.addColorStop(0,col);fade.addColorStop(.49,col);fade.addColorStop(1,'transparent');
  m.fillStyle=fade;m.fillRect(0,0,256,256);masks.set(col,m.canvas)
 }
 c.drawImage(masks.get(col),x-w,y-h,2*w,2*h)
}
export function shadow(c,x,y,r){
 soft(c,x+.17*r,y+.031*r,r*.98,.16*r,'#43301a47');
 soft(c,x,y,r*.66,.081*r,'#301e1952')
}
export function hoofShadow(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,.079,.006,.406,.053,'#50392436');
 soft(c,.019,-.004,.36,.054,'#291e2040');
 for(let side of [-1,1])soft(c,side*.136,-.004,.086,.024,'#26181da8');
 c.restore()
}
let seed=2027;
function r(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
export function rosette(c,x,y,s,hue,inside){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let i=0;i<5;i++){ellipse(c,0,-.64,.43,.483,hue);c.rotate(tau/5)}
 ellipse(c,0,0,.21,.21,inside);
 for(let j=0;j<8;j++){
  rect(c,-.022,-.53,.044,.39,inside);ellipse(c,0,-.54,.062,.062,inside);c.rotate(tau/8)
 }
 c.restore()
}
// One sheet, fixed in print coordinates so grain never crawls as the camera moves.
export function paper(){
 const n=640,c=make(n,n);seed=4808;
 const data=c.createImageData(n,n);
 for(let i=0;i<data.data.length;i+=4){
  const light=r()>.47;
  data.data[i]=light?255:35;data.data[i+1]=light?255:19;data.data[i+2]=light?239:14;
  data.data[i+3]=r()*188
 }
 c.putImageData(data,0,0);
 c.lineCap='round';
 for(let i=0;i<19200;i++){
  const x=r()*n,y=r()*n,a=r()*tau,len=1.1+24*r()**4;
  const dx=cos(a)*len,dy=sin(a)*len*.82,bend=(r()-.5)*.42;
  c.lineWidth=.22+r()**3*1.34;c.strokeStyle=r()<.45?'#271904db':'#fffef7ed';
  const edge=x<27?1:x>n-27?-1:0,top=y<27?1:y>n-27?-1:0;
  for(let xx of edge?[x,x+n*edge]:[x])for(let yy of top?[y,y+n*top]:[y]){
   c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+dx*.5+dy*bend,yy+dy*.5-dx*bend,xx+dx,yy+dy);c.stroke()
  }
 }
 return c.canvas
}
export function washi(c,sheet,w,h,scale=1){
 c.save();c.scale(scale,scale);c.globalAlpha*=.05;
 rect(c,0,0,w/scale,h/scale,c.createPattern(sheet,'repeat'));c.restore()
}

// A single painted foreground and two separately pivoting door halves.
// Orthographic Blender render spacing: 2.5 pixels/cm. x origin 960, sill 1275.
export function door(n,images){
 const c=make(1000,725);
 c.fillStyle='#613e27';c.fillRect(0,0,1000,725);
 c.drawImage(images.leaf,460,550,1000,725,0,0,1000,725);
 // Keep each brush stroke intact until the instant the two doors swing apart.
 const centers=[268,816,1368,1917];
 c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.91;
 c.drawImage(images.ink,centers[n]-259,80,518,607,281,116,438,500);
 c.restore();
 const shade=c.createLinearGradient(0,0,52,303);
 shade.addColorStop(0,'#61250760');shade.addColorStop(1,'#64301a00');
 c.fillStyle=shade;c.fillRect(0,0,1000,725);
 c.fillStyle='#5531148a';c.fillRect(498,0,4,725);
 return c.canvas
}
export function wall(images){
 const c=make(1470,536);
 c.fillStyle='#efdec2';c.fillRect(0,135,1470,400);
 c.fillStyle='#805236';c.fillRect(0,438,1470,96);
 for(let x=0;x<1470;x+=22)rect(c,x,439,19,95,x%3?'#9e5c32':'#b27947');
 for(let x=0;x<=1470;x+=367){
  c.drawImage(images.frame,1466,702,80,430,x-15,129,29,401)
 }
 for(let y of [145,430,519]){
  c.fillStyle='#754423';c.fillRect(0,y,1470,17);
  c.fillStyle='#c38754';c.fillRect(0,y+1,1470,4)
 }
 // Continue the tiled roof over the flanking plaster walls.
 for(let x=0;x<1470;x+=367)c.drawImage(images.frame,642,63,637,338,x,54,369,94);
 let g=c.createLinearGradient(0,158,0,261);
 g.addColorStop(0,'#53260d72');g.addColorStop(.45,'#5d291829');g.addColorStop(1,'#9d523200');
 rect(c,0,158,1470,115,g);
 c.globalAlpha=.11;c.globalCompositeOperation='multiply';c.drawImage(images.moss,0,129,1470,400);
 return c.canvas
}
export function glow(c,x,y,rx,ry,color,alpha){
 c.save();c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}

// Project the actual silhouette of each plant onto the ground. A smaller mask
// blurs the distant edge while the contact at the base stays sharp.
const masksOfObjects=new WeakMap();
export function cast(c,img,x,y,w,h,away,fall,depth=.36,base=.86){
 if(!img||!img.width)return;
 if(!masksOfObjects.has(img)){
  const tmp=make(192,160),m=make(192,160);
  tmp.drawImage(img,6,6,180,148);
  tmp.globalCompositeOperation='source-in';tmp.fillStyle='#352c39';tmp.fillRect(0,0,192,160);
  m.filter='blur(2.5px)';m.drawImage(tmp.canvas,0,0);
  masksOfObjects.set(img,m.canvas)
 }
 c.save();c.translate(x,y);c.transform(1,0,-away,-fall,0,0);
 c.globalAlpha*=depth;
 c.drawImage(masksOfObjects.get(img),-w*96/180,-h*(base+6/148),w*192/180,h*160/148);
 c.restore()
}
