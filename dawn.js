import {clamp} from './controls.js';
import {landscape,riseAt} from './dawn.js';
import {rosette,soft,washi,glow,cast} from './art.js';
export function greeting(c,L,res,elapsed,card=false){
 const {w,h}=L;
 c.save();
 const aspect=w/h;
 const light=riseAt(elapsed);
 landscape(c,w,h,light,res.surfaces);
 const surf=res.surfaces;
 const foot=h*(card?.886:aspect<.86?.831:h<520?.81:.843);
 const grass=foot-h*(card?.061:.039);
 // The pines are grounded below the edge of the bluff.
 for(let s of [-1,1]){
  c.save();c.translate(s===1?w:0,0);c.scale(-s,1);
  const scale=Math.min(w*(s===1?.546:.595),h*(s===1?.393:.439));
  c.translate(-.419*scale,grass+.058*scale);
  c.transform(1,0,s===1?.056:-.014,1,0,0);
  c.drawImage(surf.trees[3],0,-scale*1.235,scale,scale*1.235);c.restore()
 }
 c.save();c.beginPath();c.moveTo(0,grass-h*.054);
 c.quadraticCurveTo(w*.5,grass+h*.047,w,grass-h*.06);c.lineTo(w,h);c.lineTo(0,h);c.clip();
 c.fillStyle='#78943c';c.fillRect(0,grass-.061*h,w,h);
 c.globalAlpha=.85;c.drawImage(surf.images.moss,0,grass-.061*h,w,h*.431);
 c.globalAlpha=1;
 for(let x of [0,w])soft(c,x,grass-h*.02,Math.min(.345*w,h*.35),h*.156,'#172e3d66');
 glow(c,w*.494,grass+h*.038,w*.45,h*.221,'#ffdf85',.48);

 c.restore();
 // A clearing at the water's edge, with a low bank on each side of the sheep.
 const unit=Math.min(h,w*1.14);
 const species=[0,3,1,0,2,1,3,2,0];
 for(let layer=0;layer<2;layer++)for(let dir of [-1,1]){
  const margin=layer?.375:.242,n=Math.max(2,Math.ceil(w*(.5-margin)/(unit*.141)));
  for(let k=0;k<=n;k++){
   const t=k/n;
   const u=margin+(.51-margin)*t;
   const x=w*(.5+dir*u),y=grass+h*((layer?.113:.033)-u*u*.213+.013*Math.sin(139*k+dir));
   const r=1+.21*Math.sin(k*142+dir*12+layer);
   const s=unit*(.00049+.00029*t)*r*(layer?1.42:1);
   const id=species[(k+3*layer+(dir===1?4:0))%species.length];
   soft(c,x,y,121*s,23*s,'#3630259c');
   cast(c,surf.grass[id],x,y,300*s,194*s,dir*u*1.54,.336+(1-light)*.14,.48);
   c.drawImage(surf.grass[id],x-150*s,y-167*s,300*s,194*s)
  }
 }
 glow(c,w*.11,grass-.051*h,w*.27,h*.15,'#ffde8c',.24)
 const side=card?Math.min(h*.298,w*.53):Math.min(w*.515,h*(aspect>1.8?.22:.264));
 const dir=clamp((elapsed-.86)/.67),angle=Math.round(12*dir)*15;
 const sheep=res.ram['sun'+angle]||res.ram['idle'+angle]||res.ram.idle180;
 const y=foot-side*.405;
 const lift=Math.sin(dir*Math.PI);
 // Soft violet under the belly. The cast shadow shortens as the sun rises.
 const fall=.209+.118*(1-light);
 soft(c,w*.5,foot+.031*side,side*.374,side*.104,'#342e2f42');
 soft(c,w*.5,foot+.126*side,side*.298,side*.133,'#44344821');
 cast(c,sheep,w*.5,foot,side,side,.034,fall,.215-.08*lift,.925);
 for(let i of [-1,1]){
  soft(c,w*.5+side*.134*i,foot,side*.093,side*.026,'#321419ad');
  soft(c,w*.5+side*.134*i,foot+.019*side,side*.066,side*.04,'#47312770')
 }

 if(sheep?.naturalWidth)c.drawImage(sheep,w*.5-side*.5,y-side*.5-side*.064*(Math.sin(dir*Math.PI)),side,side);
 // Irregular blades cross the contact edge of the hooves.
 if(dir===0||dir===1){
  c.save();c.translate(w*.5,foot);c.scale(side,side);
  for(const s of [-1,1])for(let k=0;k<39;k++){
   const x=s*(.169+.113*Math.sin(33*k+s)),y=.015+.013*Math.cos(17*k+1);
   const n=.005+.024*Math.sin(9*k+.3*s)**4;
   c.fillStyle=['#a8a44a','#c9ba5b','#8a8c3f','#c7b878'][k%4];
   c.globalAlpha=.62;
   c.beginPath();c.moveTo(x-.003,y);c.lineTo(x+.018*Math.sin(k+5),y-n);
   c.lineTo(x+.003,y);c.fill()
  }
  c.restore()
 }
 // One colour pass for the full scene, including the fleece and the foreground.
 c.save();
 c.globalAlpha=.49*(1-light);c.fillStyle='#384967';c.fillRect(0,0,w,h);
 c.globalAlpha=1;
 c.globalCompositeOperation='soft-light';
 c.globalAlpha=.24*light;c.fillStyle='#ffc284';c.fillRect(0,0,w,h);
 c.globalCompositeOperation='screen';c.globalAlpha=light;
 glow(c,w*.50,h*.516,Math.min(h*.52,w*.65),h*.38,'#ffac55',.226);
 glow(c,w*.49,y-side*.418,side*.84,side*.404,'#ffd386',.28);
 glow(c,w*.52,grass-h*.057,w*.56,h*.097,'#ffdd85',.098);
 c.restore();
 if(card)washi(c,surf.sheet,w,h,1.8);
 const a=clamp((elapsed-1.49)/.69),T=aspect<.86?.164:.142;
 c.save();c.globalAlpha=a;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#252823';
 const sz=Math.min(w*.073,h*.057);
 c.font='700 '+sz+'px "Noto Serif JP",serif';c.letterSpacing='0px';
 c.fillText('頭を使って未来を切り開く。',w/2+.22*sz,h*T+6*(1-a));
 const greetingSize=Math.min(w*.048,h*.033);
 c.fillStyle='#b02f1b';c.font='700 '+greetingSize+'px "Noto Serif JP",serif';
 c.letterSpacing='0px';
 c.fillText('あけましておめでとうございます。',w*.5+.22*greetingSize,h*T+sz*.91+Math.min(w*.038,h*.023)+6*(1-a));
 const year=Math.min(h*.035,w*.065);c.fillStyle='#ae3217';c.font='700 '+year+'px "Noto Serif JP",serif';c.letterSpacing='0px';
 const yy=h*T-sz*.815-h*.027;
 c.fillText('2027',w/2,yy);
 for(let side of [-1,1]){
  let o=w/2+side*year*1.72;c.fillStyle='#b7852d';c.fillRect(o,yy,year*side*1.15,Math.max(1,year*.035));
  rosette(c,o,yy,.163*year,'#be3320','#ffdd8b')
 }
 c.restore();
 c.restore()
}
