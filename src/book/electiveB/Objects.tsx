import type { ComponentProps, ContextType } from 'react';
import type { LessonKit } from '../foundations/LessonKit';

type Kit = NonNullable<ContextType<typeof LessonKit>>;
type Widget = NonNullable<NonNullable<Kit['controls']>[string]>;
export type Control = ComponentProps<Widget>;

// A short action is easier to perform on a touch screen than dragging one tick.
function next(action:string, end:number){
  return function Advance({variant,value,change,enabled}:Control){
    return variant?null:<button className="c3-choice my-1 disabled:opacity-50" type="button"
      disabled={!enabled||value===end} onClick={()=>change(value+1)}>{action}</button>;
  };
}
function ReturnBall({variant,change,enabled,value}:Control){
  return <button type="button" className="c3-choice my-1" disabled={!enabled}
    onClick={()=>change(1-value)}>{value?'留在袋外':'放回袋中'}{variant?'再抽':''}</button>;
}
function Price({variant,change,enabled,value}:Control){
  return variant?null:<div className="flex items-center gap-2 my-1">
    {[1,1.5,2].map(p=><button type="button" key={p} aria-pressed={p===value}
      className={'c3-choice '+(p===value?'c3-yes':'')} disabled={!enabled} onClick={()=>change(p)}>{p} 百元</button>)}
  </div>;
}
export const controls={
  '乙上·1-1.1':next('再摺一次',6),
  '乙上·1-1.3':next('放大最後一格',6),
  '乙下·1-1.1':next('放入下一張',4),
  '乙下·1-2.2':ReturnBall,
  '乙下·1-3.1':next('再排一種',6),
  '乙下·1-4.2':next('翻開下一張',8),
  '乙下·2-1.1':next('再乘一次 i',8),
  '乙下·2-2.1':next('展開下一格',4),
  '乙下·3-1.2':next('疊一張限制',2),
  '乙下·3-3.1':Price,
};

// Inverse maps for the first illustration in each lesson. SVG coordinates are 440 × 300.
export const locate:Kit['locate']={
  '乙上·1-2.1':x=>(x-38)*3/364,
  '乙上·1-2.3':x=>Math.abs(x-220)*7/364,
  '乙上·1-3.1':(_,y)=>2+(147-y)*5/188,
  '乙上·1-3.2':x=>2+(x-220)*2/364,
  '乙上·2-1.1':x=>(x-220)*2.6/364,
  '乙上·2-1.2':x=>(x-220)*4.5/364,
  '乙上·2-1.3':x=>(x-220)*2.8/364,
  '乙上·2-3.1':x=>(x-220)*4.6/364,
  '乙上·2-3.3':x=>(x-220)*4.6/364,
  '乙上·2-4.2':x=>(x-38)*32/364,
  '乙上·3-1.1':(_,y)=>2.5+(147-y)*13/188,
  '乙上·3-1.2':x=>(x-38)*4/364,
  '乙上·3-3.1':x=>19.9+(x-38)*2.2/364,
  '乙上·3-3.2':(_,y)=>5+(147-y)*10/188,
  '乙上·3-3.3':x=>(x-38)*4/364,
  '乙上·3-4.1':(_,y)=>54+(147-y)*108/188,
  '乙上·3-4.2':x=>(x-38)*41/364,
  '乙下·1-1.2':x=>(x-60)/32,
  '乙下·1-1.3':x=>Math.abs(x-220)/31,
  '乙下·1-2.1':x=>1+(x-55)/66,
  '乙下·1-4.1':x=>(x-35)*9/370-.5,
  '乙下·2-1.2':(_,y)=>(147-y)*10/188,
  '乙下·2-3.2':(_,y)=>(147-y)*10/188,
  '乙下·3-2.1':(x,y)=>2*(x-220)*14/364+2.5+(147-y)*17/188,
};
