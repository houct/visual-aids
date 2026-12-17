import type { ReactNode } from 'react';
import { Text } from '../chapter3/Text';

export type Scene = {
  title:string;
  optional?:boolean;
  ask:string;
  start:number;
  goal:number;
  choices?:string[];
  sequence?:[label:string, steps:number];
  range?:[label:string, min:number, max:number, step?:number];
  draw:(n:number)=>ReactNode;
  explain:(n:number)=>string;
  accepts?:(n:number)=>boolean;
};

export const blue='#3e55ad', teal='#007862', red='#ac451c', grey='#a1aec4';
export const round=(n:number)=>Number(n.toFixed(4));
export function Plot({children,label,h=148}:{children:ReactNode;label:string;h?:number}){
  return <svg viewBox={'0 0 300 '+h} role="img" aria-label={label}>{children}</svg>;
}
export function line(x:number,y:number,u:number,v:number,color=grey,dash=false){
  return <line x1={x} y1={y} x2={u} y2={v} stroke={color} strokeWidth={color===grey?1.4:2.7} strokeDasharray={dash?'5 4':undefined}/>;
}
export function dot(x:number,y:number,color=blue,open=false){
  return <circle cx={x} cy={y} r={5} stroke={color} strokeWidth="2.2" fill={open?'white':color}/>;
}
export function tag(x:number,y:number,text:ReactNode,color=blue){
  return <text x={x} y={y} textAnchor="middle" style={{fill:color}}>{text}</text>;
}
export function box(x:number,y:number,w:number,h:number,color=blue){
  return <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity=".22" stroke={color} rx={2}/>;
}
export function cards(...items:[string,string|number][]){
  return <div className="depth-cards">{items.map(([title,value])=><div key={title}>
    <span>{title}</span><strong><Text s={String(value)}/></strong>
  </div>)}</div>;
}
export const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
