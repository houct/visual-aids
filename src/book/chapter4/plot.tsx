import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import { dot, line, seq } from '../foundations/visuals';
import type { ReactNode } from 'react';

export const sign=(n:number)=>n<0?'− '+(-n):'+ '+n;
export const shift=(n:number)=>n===0?'x':'(x '+sign(-n)+')';
export const round=(n:number)=>Number(n.toFixed(6));
export const point=(x:number,y:number)=>'('+round(x)+', '+round(y)+')';

// Axes keep their units as the probe moves. Clip all curves and guides to the graph,
// leaving separate margins for tick labels, the equation and the current reading.
export function plot(left:number,right:number,bottom:number,top:number) {
  const X=(x:number)=>40+(x-left)*360/(right-left);
  const Y=(y:number)=>50+(top-y)*166/(top-bottom);
  const segment=(a:number,b:number,c:number,d:number,color=grey,dash=false,w=1.6)=>
    line(X(a),Y(b),X(c),Y(d),color,w,dash);
  const mark=(x:number,y:number,color=gold,hollow=false)=>dot(X(x),Y(y),color,hollow);
  const curve=(f:(x:number)=>number,color=blue,dash=false,from=left,to=right,width=3)=>
    <polyline fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash?'6 5':undefined}
      strokeLinejoin="round" points={seq(241).map(i=>{
        const x=from+(to-from)*i/240;
        return X(x)+','+Y(f(x));
      }).join(' ')}/>;
  const probe=(x:number,y:number,color=gold)=><>
    {segment(x,bottom,x,top,color,true)}{segment(left,y,x,y,color,true)}{mark(x,y,color)}
  </>;
  const render=(body:ReactNode,steps=6)=><>
    <rect x="40" y="50" width="360" height="166" fill="#f3f3ef" rx="3"/>
    {seq(steps+1).map(i=>{
      const x=left+(right-left)*i/steps;
      return <g key={i}>{segment(x,bottom,x,top,'#dedfdc',false,1)}
        {label(X(x),237,String(round(x)),grey,13,i===0?'start':i===steps?'end':'middle')}</g>;
    })}
    {seq(5).map(i=>{
      const y=bottom+(top-bottom)*i/4;
      return <g key={i}>{segment(left,y,right,y,'#dedfdc',false,1)}
        {(i%2===0 || y===0) && label(34,Y(y)+5,String(round(y)),grey,12,'end')}</g>;
    })}
    <svg x="40" y="50" width="360" height="166" viewBox="40 50 360 166" overflow="hidden">
      {segment(left,0,right,0,ink)}{segment(0,bottom,0,top,ink)}
      {body}
    </svg>
    {label(415,218,'x',ink,14)}{label(18,38,'y',ink,14)}
  </>;
  return {X,Y,segment,mark,curve,probe,render};
}

// Overlay the solution on a separate number line, retaining isolated zeros.
export function intervals(X:(x:number)=>number, roots:number[], test:(x:number)=>boolean,
  min:number,max:number) {
  const limits=[min,...roots,max];
  return <g>
    {line(40,252,400,252,'#c5c4bd',2)}
    {limits.slice(1).map((end,i)=>test((limits[i]+end)/2)
      ? <g key={i}>{line(X(limits[i]),252,X(end),252,teal,5)}</g> : null)}
    {roots.map(x=><g key={x}>{dot(X(x),252,teal,!test(x))}</g>)}
    {test(min) && <path d="M48 244l-10 8 10 8" stroke={teal} strokeWidth="3" fill="none"/>}
    {test(max) && <path d="M392 244l10 8 -10 8" stroke={teal} strokeWidth="3" fill="none"/>}
  </g>;
}
