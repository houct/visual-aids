import type { Point } from './vectorModel';
import type { lessonProgress } from '../progress';

export const points:Record<string,Point>={O:[0,0],A:[3,1],B:[-1,2],C:[2,3],D:[4,-1],P:[3,1],Q:[-1,-2]};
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
export const operations={
  prior:'ⅢA·3-1.1',
  practice:[
    {answers:correctRows.map((j,i)=>values[i][j])},
    {answers:multiples.flatMap(([[x,y],[u,v]],i)=>u-x===-3&&v-y===3?[i]:[])},
    {answers:['P','Q']},
  ] as const,
};

export type Task='sum'|'difference'|'transfer';
export function checkArrow(task:Task,from:string,to:string){
  if(from===to)return '起終點重合，畫出的是零向量。這兩點應該不同。';
  const path=from+to;
  if(task==='sum'){
    if(path==='OC')return '';
    if(path==='CO')return '這是回程。請從整趟的出發點畫到最後抵達的地方。';
    if(path==='AB'||path==='BA')return '連接兩個箭頭尖端得到的是兩點間的位移。請沿兩段路找全程的起終點。';
    return '這支箭頭沒有涵蓋整趟位移。先走藍色的一段，再接橙色的一段。';
  }
  const [start,end]=task==='difference'?['B','A']:operations.practice[2].answers;
  if(from===start&&to===end)return '';
  if(from===end&&to===start)return task==='difference'
    ?'水平分量一個是 4，一個是 −4。再看鉛直分量，兩支箭頭的方向有什麼關係？'
    :'這支箭頭表示 p 減 q。想一想，回到原點時要沿哪支箭頭反向走？';
  return '從原點出發或走回原點，只走了其中一段。試著直接連接兩支箭頭的尖端。';
}

export type OperationState={
  version:2; joined:boolean; sum:boolean; exchanged:boolean; reversed:boolean; difference:boolean;
  swapped:boolean; mode:'sum'|'reverse'|'common'; readExchange?:boolean; readSum:boolean; readProof:boolean; readLaws?:boolean;
  k:number; explored:boolean; factor:boolean; doubled:boolean; picked:number[]; signs:number[];
  rows:number[]; selected:number[]; identified:boolean; transfer:boolean;
  legacy:number; floor:number; legacyFinished:boolean;
};
export const initial:OperationState={
  version:2,joined:false,sum:false,exchanged:false,reversed:false,difference:false,
  swapped:false,mode:'sum',readSum:false,readProof:false,readLaws:false,
  k:2,explored:false,factor:false,doubled:false,picked:[],signs:[0,0],
  rows:[-1,-1],selected:[],identified:false,transfer:false,legacy:0,floor:0,legacyFinished:false,
};
type Old={prediction?:string;observed?:boolean;investigated?:boolean;reasoned?:boolean;applying?:boolean;
  worked?:number;attempts?:number[];finished?:boolean};
type FirstDraft=Omit<OperationState,'version'|'readSum'|'readProof'|'explored'|'picked'|'signs'>&{
  version:1; exampleDone:boolean; exampleHalf:boolean; work:unknown;
};
export function resume(saved:OperationState|FirstDraft|Old,previous:number):OperationState{
  if('version' in saved&&saved.version===2)return {...initial,...saved,readLaws:saved.readLaws??saved.factor};
  if('version' in saved&&saved.version===1){
    // A partially filled coordinate bank cannot establish either new sign choice.
    const {work,exampleDone,exampleHalf,...old}=saved;
    return {...initial,...old,version:2,readSum:old.exchanged,readProof:old.difference,readLaws:old.factor,
      explored:old.factor||old.k!==1,picked:old.doubled?factors:[],signs:exampleDone?signs:[0,0],
      rows:old.rows.map((v,i)=>v===correctRows[i]?v:-1),
      floor:Math.max(old.floor,Math.min(.99,previous))};
  }
  const old=saved as Old;
  const legacy=old.finished||old.attempts?.some(Boolean)||old.worked?4:old.applying||old.reasoned?3:
    old.investigated||old.observed?2:old.prediction?1:0;
  return {...initial,legacy,floor:legacy?Math.min(.99,previous):0,legacyFinished:!!old.finished};
}
export const rowsDone=(s:OperationState)=>correctRows.every((j,i)=>s.rows[i]===j);
export const exampleDone=(s:OperationState)=>s.doubled&&signs.every((n,i)=>s.signs[i]===n);
export const finished=(s:OperationState)=>s.legacyFinished||(rowsDone(s)&&s.identified&&s.transfer);
export function operationProgress(s:OperationState,progress:typeof lessonProgress){
  return Math.max(s.floor,progress(finished(s),[
    [s.joined,'figure',16],[s.sum,'figure',10],[s.exchanged,'figure',18],
    [s.reversed,'figure',12],[s.difference,'figure',14],[s.factor,'choice',35],
    [s.doubled,'choice',9],[s.signs[0]===signs[0],'choice',9],[s.signs[1]===signs[1],'choice',0],
    ...correctRows.map((j,i):[boolean,'choice',number]=>[s.rows[i]===j,'choice',6]),
    [s.identified,'figure',10],[s.transfer,'figure',12],
  ]));
}
export type Props={s:OperationState;teacher:boolean;update:(patch:Partial<OperationState>)=>void;tone:(ok:boolean)=>void};
