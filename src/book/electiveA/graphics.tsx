import { FigureLayer } from '../components/FigureCues';
import type { ReactNode } from 'react';
import { blue,gold,grey,ink,teal,label,view,fmt } from '../chapter3/drawing';
import { line,box,dot,seq,center } from '../foundations/visuals';
export { blue,gold,grey,ink,teal,label,view,fmt,line,box,dot,seq,center };
export { rose,rad,type Drawing } from '../chapter3/drawing';
export type Layer=ReactNode;
export const series=(n:number,draw:(i:number)=>ReactNode)=>seq(n).map(i=><g key={i}>{draw(i)}</g>);
export function frame(title:string, body:ReactNode, note:string, show:boolean, detail=note){
  return {...view(<>
    {center(25,title,ink,title.length>19?16:19)}
    {body}
    <FigureLayer visible={show} delay={220}>{center(281,note,teal,note.length>22?15:17)}</FigureLayer>
  </>,show?detail:title),readInFigure:detail===note};
}
export const tile=(x:number,y:number,s:string,c=blue,width=106)=><>
  {box(x-width/2,y-27,width,54,c,.08,9)}
  {label(x,y+6,s,c,17)}
</>;
export function chain(a:string,b:string,c:string){
  return <>{tile(79,145,a)}{label(151,151,'→')}{tile(220,145,b,gold)}
    {label(289,151,'→')}{tile(361,145,c,teal)}</>;
}
export const bars=(values:number[],max:number,hot:number,offset=0)=>{
  const step=368/values.length;
  return <>{line(34,226,406,226)}
    {series(values.length,i=>{
      const h=156*values[i]/max,x=34+(i+.5)*step,c=i===hot?gold:blue;
      return <>{h>0&&box(x-step*.39,226-h,.78*step,h,c,i===hot?.75:.23,2)}
        {step>=21&&label(x,247,String(i+offset),c,13)}
        {(i===hot||step>60)&&label(x,215-h,fmt(values[i]),c,14)}</>;
    })}</>;
};
// Square graph paper for loci. Non-geometric plots may scale the axes independently.
export function graph(left:number,right:number,bottom:number,top:number,equal=false) {
  const sy=188/(top-bottom), sx=equal?sy:364/(right-left);
  const X=(x:number)=>220+sx*(x-(right+left)/2),Y=(y:number)=>147-sy*(y-(top+bottom)/2);
  const at=(x:number,y:number,c=blue,open=false)=>dot(X(x),Y(y),c,open);
  const seg=(a:number,b:number,u:number,v:number,c=grey,d=false,w=2.5)=>line(X(a),Y(b),X(u),Y(v),c,w,d);
  const path=(points:number[][],c=blue,fill='none',w=3)=>
    <polyline points={points.map(([x,y])=>X(x)+','+Y(y)).join(' ')} fill={fill} fillOpacity=".15" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round"/>;
  const plot=(f:(x:number)=>number,c=blue,a=left,b=right)=>path(seq(101).map(i=>{const x=a+(b-a)*i/100;return [x,f(x)]}),c);
  const oval=(x:number,y:number,a:number,b:number,c=blue,fill=false)=>
    <ellipse cx={X(x)} cy={Y(y)} rx={a*sx} ry={b*sy} fill={fill?c:'none'} fillOpacity=".12" stroke={c} strokeWidth="2.6"/>;
  const area=(...items:ReactNode[])=><svg x="15" y="37" width="410" height="220" viewBox="15 37 410 220">
    {seg(left,0,right,0,'#b8b3aa',false,1.4)}{seg(0,bottom,0,top,'#b8b3aa',false,1.4)}
    {items.map((v,i)=><g key={i}>{v}</g>)}
  </svg>;
  return {X,Y,at,seg,path,plot,oval,area,sx,sy};
}
