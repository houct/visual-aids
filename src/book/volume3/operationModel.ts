import type { Point } from './vectorModel';
import type { lessonProgress } from '../progress';

export const points:Record<string,Point>={O:[0,0],A:[3,1],B:[-1,2],C:[2,3],D:[4,-1],P:[3,1],Q:[-1,-2]};
// Keep the first three indices stable for saved choices. Each row includes
// a distractor with the correct x and the wrong operation on y.
export const results:Point[][]=[
  [[-3,5],[3,-5],[-1,1],[-1,5]],
  [[-3,5],[3,-5],[-1,1],[-3,1]],
];
export const answerRows=[2,0];
export const operations={
  prior:'ⅢA·3-1.1',
  practice:[{answers:answerRows.map((n,i)=>results[i][n])},{answers:['P','Q']}] as const,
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
  const [start,end]=task==='difference'?['B','A']:operations.practice[1].answers;
  if(from===start&&to===end)return '';
  if(from===end&&to===start)return task==='difference'
    ?'水平分量一個是 4，一個是 −4。再看鉛直分量，兩支箭頭的方向有什麼關係？'
    :'這支箭頭表示 p 減 q。想一想，回到原點時要沿哪支箭頭反向走？';
  return '從原點出發或走回原點，只走了其中一段。試著直接連接兩支箭頭的尖端。';
}

export type OperationState={
  version:3; joined:boolean; sum:boolean; exchanged:boolean; reversed:boolean; difference:boolean;
  swapped:boolean; mode:'sum'|'reverse'|'common'; readExchange?:boolean; readSum:boolean; readProof:boolean;
  computed:number[]; transfer:boolean; legacy:number; floor:number; legacyFinished:boolean;
};
export const initial:OperationState={
  version:3,joined:false,sum:false,exchanged:false,reversed:false,difference:false,
  swapped:false,mode:'sum',readSum:false,readProof:false,computed:[-1,-1],transfer:false,
  legacy:0,floor:0,legacyFinished:false,
};
type Old={prediction?:string;observed?:boolean;investigated?:boolean;reasoned?:boolean;applying?:boolean;
  worked?:number;attempts?:number[];finished?:boolean};
type Combined=Partial<Omit<OperationState,'version'>>&{version:1|2;factor?:boolean;identified?:boolean};
export function resume(saved:OperationState|Combined|Old,previous:number):OperationState{
  if('version' in saved){
    if(saved.version===3)return {...initial,...saved};
    const {joined,sum,exchanged,reversed,difference,swapped,mode,readExchange,readSum,readProof,transfer}=saved;
    // Keep the construction and final drawing. The old mixed exercise belongs to the scale lesson.
    return {...initial,joined:!!joined,sum:!!sum,exchanged:!!exchanged,reversed:!!reversed,
      difference:!!difference,swapped:!!swapped,mode:mode??'sum',readExchange,readSum:readSum??!!exchanged,
      readProof:readProof??!!difference,transfer:!!transfer,
      legacy:Math.max(saved.legacy??0,saved.identified||transfer?4:saved.factor?2:0),
      floor:Math.max(saved.floor??0,Math.min(.99,previous)),legacyFinished:!!(saved.legacyFinished||transfer)};
  }
  const legacy=saved.finished||saved.attempts?.some(Boolean)||saved.worked?4:saved.applying||saved.reasoned?3:
    saved.investigated||saved.observed?2:saved.prediction?1:0;
  return {...initial,legacy,floor:legacy?Math.min(.99,previous):0,legacyFinished:!!saved.finished};
}
export const computed=(s:OperationState)=>answerRows.every((j,i)=>s.computed[i]===j);
export const finished=(s:OperationState)=>s.legacyFinished||(computed(s)&&s.transfer);
export function operationProgress(s:OperationState,progress:typeof lessonProgress){
  return Math.max(s.floor,progress(finished(s),[
    [s.joined,'figure',16],[s.sum,'figure',10],[s.exchanged,'figure',18],
    [s.reversed,'figure',12],[s.difference,'figure',14],
    ...answerRows.map((j,i):[boolean,'choice',number]=>[s.computed[i]===j,'choice',9]),
    [s.transfer,'figure',12],
  ]));
}
export type Props={s:OperationState;teacher:boolean;update:(patch:Partial<OperationState>)=>void;tone:(ok:boolean)=>void};
