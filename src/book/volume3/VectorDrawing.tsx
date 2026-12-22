import type { CSSProperties, ReactNode } from 'react';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { useIllustration,Replay } from '../components/guidedReading/Illustration';
import { displacement, signed, type Point } from './vectorModel';

export const blue='#3856ac', teal='#017864', rust='#ae4d1c', ink='#253e59', grey='#80919c';
export const O:Point=[0,0], P:Point=[3,2], S:Point=[1,-1], Q:Point=[4,1],
  R:Point=[4,3], T:Point=[-2,3];
export function grid(ox:number,oy:number,unit:number){
  return ([x,y]:Point):Point=>[ox+unit*x,oy-unit*y];
}
type Projection=ReturnType<typeof grid>;
const ticks=(lo:number,hi:number)=>Array.from({length:hi-lo+1},(_,i)=>i+lo);

export function Plane({project:g,bounds,skipX=[],skipY=[],origin=[-13,17]}:{
  project:Projection;bounds:[number,number,number,number];skipX?:number[];skipY?:number[];origin?:Point;
}){
  const [l,r,b,t]=bounds;
  const [left,top]=g([l,t]),[right,bottom]=g([r,b]),[x,y]=g(O);
  return <g className="vb-grid" pointerEvents="none" aria-hidden>
    {ticks(l,r).map(n=>{
      const xx=g([n,0])[0];
      return <g key={n}><path d={'M'+xx+' '+top+'V'+bottom}/>
        {!!n&&!skipX.includes(n)&&<text x={xx} y={y+17}>{signed(n)}</text>}</g>;
    })}
    {ticks(b,t).map(n=>{
      const yy=g([0,n])[1];
      return <g key={n}><path d={'M'+left+' '+yy+'H'+right}/>
        {!!n&&!skipY.includes(n)&&<text x={x-10} y={yy+4} textAnchor="end">{signed(n)}</text>}</g>;
    })}
    <path className="vb-axis" d={'M'+(left-10)+' '+y+'H'+(right+16)+'l-6 -3m6 3-6 3 M'+x+' '+(bottom+10)+'V'+(top-15)+'l-3 6m3 -6 3 6'}/>
    <g fontFamily="Georgia,serif" fontStyle="italic" fontSize="16">
      <text x={right+25} y={y+5}>x</text><text x={x+12} y={top-9}>y</text>
      <text x={x+origin[0]} y={y+origin[1]}>O</text>
    </g>
  </g>;
}

// An optical trace floats above a permanent drawing. Both playback clocks
// drive the same CSS fraction, so rewinding and playback rate also move it.
export function shift(a:Point,b:Point):CSSProperties{
  const [x,y]=displacement(a,b);
  return {transform:'translate(calc('+x+'px * var(--part)),calc('+y+'px * var(--part)))'};
}
export function Spot({from,to,color=blue}:{from:Point;to:Point;color?:string}){
  return <g style={shift(from,to)} fill={color} pointerEvents="none">
    <circle cx={from[0]} cy={from[1]} r="15" fillOpacity=".18"/>
    <circle cx={from[0]} cy={from[1]} r="7" stroke="white" strokeWidth="2"/>
  </g>;
}
export function Mark({id,children,lit=false,color=blue}:{id?:string;children:ReactNode;lit?:boolean;color?:string}){
  const {link}=useLessonLinks();
  const {focus}=useIllustration();
  return <g {...(id?link(id):{})} className="vb-mark" color={color} data-on={lit||!!id&&focus===id}>
    {children}
  </g>;
}
export function Label({at,dx=0,dy=0,anchor='middle',children}:{
  at:Point;dx?:number;dy?:number;anchor?:'start'|'middle'|'end';children:ReactNode;
}){
  return <text x={at[0]+dx} y={at[1]+dy} className="vb-label" textAnchor={anchor}>{children}</text>;
}
export function Ray({from,to,id,lit,color=blue,dashed=false,weight=3,children}:{
  from:Point;to:Point;id?:string;lit?:boolean;color?:string;dashed?:boolean;weight?:number;children?:ReactNode;
}){
  const [x,y]=displacement(from,to),len=Math.hypot(x,y);
  const tip=Math.min(9+weight*.7,len*.36);
  const d='M0 0H'+Math.max(0,len-tip*.8);
  return <Mark id={id} lit={lit} color={color}>
    {len>.5&&<g transform={'translate('+from+') rotate('+Math.atan2(y,x)*180/Math.PI+')'}>
      <path className="vb-wash" d={'M0 0H'+len} stroke="currentColor" strokeWidth="14" strokeLinecap="round"/>
      <path d={d} stroke="currentColor" strokeWidth={weight} strokeDasharray={dashed?'4 4':undefined}/>
      <path d={'M'+len+' 0l-'+tip+' '+tip*.44+'v-'+tip*.88+'Z'} fill="currentColor"/>
      {id&&<path d={d} stroke="transparent" strokeWidth="22"/>}
    </g>}
    {children}
  </Mark>;
}
export function Dot({at}:{at:Point}){
  return <><circle className="vb-wash" cx={at[0]} cy={at[1]} r="13" fill="currentColor"/>
    <circle cx={at[0]} cy={at[1]} r="3.7" fill="#fff" stroke="currentColor" strokeWidth="2.3"/></>;
}

export function Caption({number,title,sequence}:{
  number?:number;title:string;sequence?:readonly (readonly [string,number])[];
}){
  return <figcaption>{number&&<b>圖 {number}</b>}<span>{title}</span>
    {sequence&&<Replay id={title} label={title} sequence={sequence}/>}
  </figcaption>;
}
