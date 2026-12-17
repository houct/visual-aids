import type { Point } from './vectorModel';
import type { lessonProgress } from '../progress';

// Coordinates in the usual rectangular grid, and coefficients in the two given directions.
export const combine=([s,t]:Point,h=2):Point=>[2*s+t,h*t];
export const decompose=([x,y]:Point):Point=>[(x-y/2)/2,y/2];
export const target:Point=[1,4];
export const turnTarget:Point=[4,4];
export const exampleTarget:Point=[7,6];
export const problem:Point=[0,-4];
export const counts=['無解','唯一一組','無限多組'];
export const cases=[
  {b:[-2,-2],p:[3,3],answer:2},
  {b:[-2,-2],p:[3,-3],answer:0},
  {b:[2,-2],p:[3,3],answer:1},
];
export const combinations={
  prior:'ⅢA·3-1.2',
  practice:[{answers:decompose(problem)},{answers:[1]},{answers:cases.map(c=>c.answer)}],
};
export function destinationHint(coeff:Point){
  const [x,y]=combine(coeff);
  if(y!==target[1])return y<target[1]?'終點還不夠高。哪一支箭頭能改變高度？':'終點太高了。斜向每走一份，會向上 2 格。';
  if(x!==target[0])return x>target[0]?'高度對了，終點偏右。水平係數可以是負數。':'高度對了，終點偏左。只調整水平係數試試。';
  return '';
}
export function secondHint([s,t]:Point){
  if(s===1&&t===2)return '這是原來的配法。改變其中一個係數，再用另一個補回相同的位移。';
  const [x]=combine([s,t],0);
  return x===4?'':x<4?'終點還在 4 的左邊。第一個係數每增加 1，終點向右移 2 格。':'終點超過 4 了。可以減少第二個係數，甚至讓它變成負數。';
}
export function coefficientHint(index:number,value:number|null){
  if(value===null)return '請輸入一個數或可計算的算式。';
  if(Math.abs(value-combinations.practice[0].answers[index])<1e-9)return null;
  if(index===1)return value>0?'目標在橫軸下方，斜向位移要往哪邊走？':'看鉛直分量，每一份斜向位移會增加 2。';
  return value===0?'水平分量為 0，表示兩段的水平位移互相抵銷。斜向也有水平分量。':'水平分量由兩段合成。扣掉斜向帶來的水平位移，再看需要幾份水平向量。';
}

export type CombinationState={
  version:1; coeff:Point; built:boolean; turn:number; turned:boolean; free:Point;
  collapsed:boolean; outside:number; alternative:Point; second:boolean;
  equations:number[]; solve:number; numeric:boolean[];
  investigationValue?:number; challenge:boolean; judgments:number[];
  legacy:number; legacyFinished:boolean; floor:number;
};
export const initial:CombinationState={
  version:1,coeff:[1,1],built:false,turn:0,turned:false,free:turnTarget,
  collapsed:false,outside:-1,alternative:[1,2],second:false,
  equations:[-1,-1],solve:-1,numeric:[false,false],challenge:false,judgments:[-1,-1,-1],
  legacy:0,legacyFinished:false,floor:0,
};
type Old={
  observed?:boolean;investigated?:boolean;reasoned?:boolean;applying?:boolean;worked?:number;
  attempts?:number[];finished?:boolean;investigationValue?:number;
};
export function restore(saved:CombinationState|Old,previous:number):CombinationState{
  if('version' in saved)return {...initial,...saved};
  const legacy=saved.finished||saved.attempts?.some(Boolean)?4:saved.worked||saved.applying?3:
    saved.reasoned||saved.investigated?2:saved.observed?1:0;
  // The previous version asked for individual components. Do not infer new constructions from them.
  return {...initial,legacy,legacyFinished:!!saved.finished,floor:Math.min(.99,previous),
    investigationValue:saved.investigationValue,challenge:saved.investigationValue===1};
}
export const eqAnswers=[1,2];
export const ready=(s:CombinationState)=>eqAnswers.every((answer,i)=>s.equations[i]===answer);
export const exampleDone=(s:CombinationState)=>ready(s)&&s.solve===1;
export const classified=(s:CombinationState)=>cases.every((c,i)=>s.judgments[i]===c.answer);
export const finished=(s:CombinationState)=>s.legacyFinished||(s.numeric.every(Boolean)&&s.challenge&&classified(s));
export function combinationProgress(s:CombinationState,credit:typeof lessonProgress){
  return Math.max(s.floor,credit(finished(s),[
    [s.built,'figure',28],[s.turned,'figure',23],[s.outside===0,'choice',18],[s.second,'figure',18],
    [s.equations[0]===eqAnswers[0],'choice',16],[s.equations[1]===eqAnswers[1],'choice',4],[exampleDone(s),'choice',8],
    [s.numeric[0],'blank',12],[s.numeric[1],'blank',0],[s.challenge,'figure',12],
    ...cases.map(({answer},i):[boolean,'choice',number]=>[s.judgments[i]===answer,'choice',5]),
  ]));
}
export type Props={
  s:CombinationState;teacher:boolean;update:(patch:Partial<CombinationState>)=>void;tone:(ok:boolean)=>void;
};
