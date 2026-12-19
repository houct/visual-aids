import type {PointerEvent} from 'react';
import type {Point} from './plane';
import {useSaved} from './ReadingMemory';

export function Options({names,choice,select,label}:{names:string[];choice:number;select:(i:number)=>void;label:string}){
  return <div className="ra-toggle vr-options" role="group" aria-label={label}>
    {names.map((name,i)=><button key={name} aria-pressed={choice===i} onClick={()=>select(i)}>{name}</button>)}
  </div>;
}

export function CheckPoint({id,question,choices,feedback}:{id:string;question:string;choices:string[];feedback:string[]}){
  const [pick,choose]=useSaved(id,-1);
  return <div className="ra-panel vr-check">
    <strong>{question}</strong>
    <Options names={choices} choice={pick} select={choose} label={question}/>
    <div aria-live="polite">{feedback[pick]}</div>
  </div>;
}

export function svgPoint(event:PointerEvent<SVGElement>):Point{
  const target=event.currentTarget;
  const svg=target instanceof SVGSVGElement?target:target.ownerSVGElement!;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  return [p.x,p.y];
}

export const fmt=(v:number)=>String(Math.round(v*100)/100).replace('-','−');
export const signed=(v:number)=>(v>0?'+':'')+fmt(v);
export const plus=([x,y]:Point,[u,v]:Point):Point=>[x+u,y+v];
export const minus=([x,y]:Point,[u,v]:Point):Point=>[x-u,y-v];
export const times=([x,y]:Point,t:number):Point=>[x*t,y*t];
export const dot=([x,y]:Point,[u,v]:Point)=>x*u+y*v;
export const lengthOf=([x,y]:Point)=>Math.hypot(x,y);
