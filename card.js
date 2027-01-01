import {clamp,aimGesture} from './controls.js';
export function shoot(start,x,y,w,h){
 const {yaw,power}=aimGesture(start,x,y,w,h);
 let at=clamp(yaw/.213,-1.75,1.75);
 // A modest central dead zone keeps a one-handed straight draw on the ink.
 at=Math.sign(at)*Math.max(0,Math.abs(at)-.075)*1.02;
 return {at,power}
}
export const limit=[.34,.45,.56,.67];
export const range=(p,i)=>Math.min(1,p/limit[i]);
export function point(L,a,f){
 const {mid,ry,side,dw,gh,bottom,h}=L;
 let g=f/(.445+.555*f),size=side*(1-g*.56),ground=ry+.403*side;
 const cx=mid+dw*a.at*g,foot=ground+(bottom-ground)*g;
 const rise=(gh*.22+.133*gh*a.power)*g*a.power**.35+.113*h*4*f*(1-f)*a.power;
 return {x:cx,y:foot-size*.403-rise,foot,size}
}

// A single unbroken pull starts a repeating cue. Missed timing still yields a normal hit.
export const chargeAt=.90;
export const beatPeriod=1530, contraction=605, goldWindow=390;
export function timing(heldMs){
 const beat=Math.max(0,heldMs)%beatPeriod;
 const gold=heldMs>=0&&beat>=contraction&&beat<contraction+goldWindow;
 const approach=Math.min(1,beat/contraction);
 const expand=Math.max(0,(beat-contraction-goldWindow)/(beatPeriod-contraction-goldWindow));
 return {gold,offset:gold?0:beat<contraction?1-approach:expand}
}
export const onTarget=a=>Math.abs(a.at)<=1;
export const isCharged=a=>a.power>=chargeAt&&onTarget(a);
export const rushShot=(a,heldMs)=>isCharged(a)&&timing(heldMs).gold;

// The camera and the sheep share one distance clock. Contact stays at
// the same depth ahead of the camera, even as the course gets longer.
export const gateSpacing=2175; // cm
export const contactZ=370/gateSpacing;
export const passDuration=.83;
export const launchTime=power=>.565-.319*power;
export function rushPath(sec,start=0){
 const t=Math.max(0,sec);
 // Preserve the initial throw. Going from one gate to the next, the
 // longer stretches accrue more acceleration, without a camera reset.
 const distance=2120*t+1710*t*t;
 const z=start+distance/gateSpacing;
 const gate=Math.min(3,Math.floor(z)),travel=z-gate;
 const progress=clamp((travel-contactZ)*gateSpacing/496);
 const passed=Math.min(4,Math.floor(z+1-contactZ));
 // Carry the last impact out into sunlight, with room for its second wave.
 const fade=clamp(((z-3)*gateSpacing-1210)/1060);
 return {z,gate,travel,distance,velocity:2120+3420*t,open:1-(1-progress)**3,passed,fade,end:fade>=1}
}
