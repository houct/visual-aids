import { graph } from './graphics';

// Pointer coordinates are in the SVG viewBox. On touch the native range keeps the page scrollable.
const axis=(a:number,b:number)=>(x:number)=>a+(x-38)/364*(b-a);
const parabola=graph(-6,6,-1.6,4.6,true);
const plane=graph(-8,8,-4.2,4.2,true);
const angle=(x:number,y:number)=>(Math.atan2(147-y,x-220)*180/Math.PI+360)%360;
export const locate:Record<string,(x:number,y:number)=>number>={
  '甲上·1-4.1':(_,y)=>(147-y)*7/188+2.5,
  '甲上·1-4.2':axis(0,4),
  '甲上·2-1.1':x=>Math.sqrt(Math.max(0,(x-40)/38)),
  '甲上·2-1.2':x=>(x-220)*1.8/188,
  '甲上·2-1.3':x=>(x-220)/78,
  '甲上·2-3.1':axis(-2.2,2.2),
  '甲上·2-3.2':axis(-.3,4.4),
  '甲上·2-3.3':x=>(x-220)/182,
  '甲上·2-4.2':x=>(x-220)*2.55/188-.5,
  '甲上·2-4.3':(x,y)=>(96-Math.max(Math.abs(220-x),Math.abs(147-y)))/16,
  '甲上·3-2.1':x=>axis(-1.2,1.2)(x)+1,
  '甲上·3-2.3':axis(-.3,4.2),
  '甲上·3-4.1':(_,y)=>(149-y)/30,
  '甲上·3-4.2':(_,y)=>(232-y)/58,
  '甲下·1-1.2':x=>(x-64)/26,
  '甲下·1-2.1':x=>Math.abs(x-194)/13,
  '甲下·1-2.2':(x,y)=>1+Number(x>228)+2*Number(y>149),
  '甲下·1-4.1':x=>Math.ceil((x-27)/48),
  '甲下·1-4.3':x=>Math.floor((x-33)/34),
  '甲下·2-3.1':(x,y)=>angle(x-188/6.9,y+188/6.9),
  '甲下·2-3.3':(x,y)=>angle(x,Math.min(y,147)),
  '甲下·3-1.1':x=>(x-parabola.X(0))/parabola.sx,
  '甲下·3-1.2':x=>(x-plane.X(0))/plane.sx,
  '甲下·3-2.2':x=>Math.abs(x-220)*13/188,
  '甲下·3-2.3':(x,y)=>angle(220+(x-220)/3,147+(y-147)/2),
  '甲下·3-3.2':x=>(x-220)*22/188,
  '甲下·3-4.1':(x,y)=>angle(Math.max(220,x),Math.min(y,147)),
  '甲下·3-4.2':(x,y)=>Math.hypot(x-220-7*188/34,y-147)*34/188,
};
