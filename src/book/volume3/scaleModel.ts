import type { Point } from './vectorModel';
import type { lessonProgress } from '../progress';

export const example=[1,3,2,-1];
export const factors=[0,1];
export const signs=[-1,1];
export function factorHint(picked:number[]){
  if(picked.some(i=>i>=2))return '係數 2 在第一個括號前面。第二個向量也要跟著乘以 2 嗎？';
  if(!picked.includes(0))return '向量放大為兩倍，水平分量也要乘以 2。';
  if(!picked.includes(1))return '向量放大為兩倍，鉛直分量也要乘以 2。';
  return '';
}
export const choices=[
  ['3 × 1','3 × (−2)','1'],
  ['(−2)','3 × (−2)','3 × 1'],
];
export const values=[[-2+3*1,-2+3*(-2),-2+1],[3+(-2),3+3*(-2),3+3*1]];
export const correctRows=[0,1];
export const multiples:[Point,Point][]=[
  [[1,3],[4,0]], [[3,0],[0,3]], [[3,1],[2,2]], [[4,1],[1,4]],
];
export const targets:Point[]=[[8,4],[-6,-3],[-6,3],[0,0]];
export const scaleLesson={
  prior:'ⅢA·3-1.2',
  practice:[
    {answers:multiples.flatMap(([[x,y],[u,v]],i)=>u-x===-3&&v-y===3?[i]:[])},
    {answers:correctRows.map((j,i)=>values[i][j])},
    {answers:targets.flatMap(([x,y],i)=>x===2*y?[i]:[])},
  ] as const,
};
export function reachHint(picked:number[]){
  const needed=scaleLesson.practice[2].answers;
  if(picked.some(n=>!needed.includes(n)))return '橫分量從 4 變成 −6。用同一個倍數乘上 2，鉛直分量會是正的嗎？';
  if(!picked.includes(3))return '實數也包括 0。哪一個終點對應到零向量？';
  if(!picked.includes(1))return '係數可以是負數。原點另一側有符合的點嗎？';
  return picked.length===needed.length?'':'還有同方向的位移。檢查兩個分量放大的倍數。';
}
export type ScaleState={
  version:1; k:number; viewed:boolean; selected:number[]; identified:boolean; readLaws:boolean;
  doubled:boolean; picked:number[]; signs:number[]; rows:number[]; targets:number[]; verified:boolean;
  carried:boolean;
};
export const start:ScaleState={
  version:1,k:2,viewed:false,selected:[],identified:false,readLaws:false,doubled:false,picked:[],
  signs:[0,0],rows:[-1,-1],targets:[],verified:false,carried:false,
};
export const rowsDone=(s:ScaleState)=>correctRows.every((j,i)=>s.rows[i]===j);
export const exampleDone=(s:ScaleState)=>s.doubled&&signs.every((n,i)=>s.signs[i]===n);
export const finished=(s:ScaleState)=>s.identified&&exampleDone(s)&&rowsDone(s)&&s.verified&&!reachHint(s.targets);
export function scaleProgress(s:ScaleState,credit:typeof lessonProgress){
  return credit(finished(s),[
    [s.viewed,'read',38],[s.identified,'figure',12],[s.readLaws,'read',34],
    [s.doubled,'choice',9],[s.signs[0]===signs[0],'choice',9],[s.signs[1]===signs[1],'choice',0],
    ...correctRows.map((j,i):[boolean,'choice',number]=>[s.rows[i]===j,'choice',6]),
    [s.verified&&!reachHint(s.targets),'explain',18],
  ]);
}
export type ScaleProps={s:ScaleState;teacher:boolean;update:(patch:Partial<ScaleState>)=>void;tone:(ok:boolean)=>void};

// Copy only work from matching tasks. The former slider did not assess reachability.
export function inheritScale(old:Partial<ScaleState>&{factor?:boolean;explored?:boolean;exampleDone?:boolean}):ScaleState{
  const doubled=!!old.doubled;
  const viewed=!!(old.factor||old.readLaws||doubled||old.identified);
  const migrated={...start,carried:true,viewed,k:old.k??2,identified:!!old.identified,
    selected:old.selected??[],doubled,picked:old.picked??(doubled?factors:[]),
    signs:old.signs??(old.exampleDone?signs:[0,0]),rows:old.rows??[-1,-1],
    readLaws:!!(old.readLaws||doubled||old.identified)};
  return viewed||old.explored||old.picked?.length?migrated:start;
}
