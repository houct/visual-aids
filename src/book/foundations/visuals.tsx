import type { ReactNode } from 'react';
import { FigureLayer } from '../components/FigureCues';
import { blue, gold, grey, ink, label, teal, view } from '../chapter3/drawing';

export const seq = (n:number) => Array.from({length:n},(_,i)=>i);
export const line = (x:number,y:number,u:number,v:number,color=grey,w=2,dash=false) =>
  <line x1={x} y1={y} x2={u} y2={v} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash?'5 5':undefined}/>;
export const box = (x:number,y:number,w:number,h:number,color=blue,alpha=.12,r=0) =>
  <rect x={x} y={y} width={w} height={h} rx={r} fill={color} fillOpacity={alpha} stroke={color} strokeWidth="1.6"/>;
export const dot = (x:number,y:number,color=blue,hollow=false) =>
  <circle cx={x} cy={y} r="6" stroke={color} fill={hollow?'#fbfaf6':color} strokeWidth="2.4"/>;
export const center = (y:number,s:string,color=ink,size=18) => label(220,y,s,color,size);

export function stage(title:string, body:ReactNode, note:string, read:string, show=true) {
  return view(<>
    {center(30,title,ink,19)}
    {body}
    <FigureLayer visible={show}>{center(275,note,teal,17)}</FigureLayer>
  </>,show ? read : title);
}

// Matching arrows preserve the order of the argument when the reader toggles the solution.
export function pathDiagram([given,step,end]:string[], solved:boolean) {
  return view(<>
    {[given,solved?step:'？',solved?end:'…'].map((s,i)=>{
      const y=14+102*i, color=[blue,gold,teal][i];
      return <g key={i}>
        {i>0 && <path d={`M220 ${y-28}v21m-6 -7l6 7 6 -7`} fill="none" stroke={grey} strokeWidth="2"/>}
        {box(27,y,386,65,color,.055,10)}
        {center(y+42,s,color,s.length>16?16:19)}
      </g>;
    })}
  </>,solved ? [given,step,end].join('，') : given+'。先寫出中間的一步。');
}
