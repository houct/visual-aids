import { lazy, Suspense, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import { AnswerContext, BookMotionContext } from './TextbookLayout';

// Load the editor only when an unsolved numeric answer is actually shown.
const MathAnswerField = lazy(()=>import('./MathAnswerField'));

export type NumberCheck = { label:string; check:(value:number|null)=>string|null; preview?:(value:number|null)=>void };

interface InlineMathPadProps {
  answers: string[];
  display: ReactNode;
  solved: boolean;
  allowReveal?:boolean;
  onSolved: () => void;
  onWrong?: (hint?: string) => void;
  hint?: string;
  fractionHint?: string;
  numberCheck?: NumberCheck;
}

export function InlineMathPad({ answers,display,solved,allowReveal=true,onSolved,onWrong,hint,fractionHint,numberCheck }:InlineMathPadProps) {
  const {setReveal}=useContext(AnswerContext);
  const {teacherExpand}=useContext(BookMotionContext);
  const solve=useRef(onSolved);
  solve.current=onSolved;
  const reveal=useCallback(()=>solve.current(),[]);
  const activate=useCallback(()=>{
    if (allowReveal && !teacherExpand && !solved) setReveal(()=>reveal);
  },[allowReveal,teacherExpand,solved,setReveal,reveal]);

  useEffect(()=>{
    activate();
    return ()=>setReveal(current=>current===reveal?null:current);
  },[activate,reveal,setReveal]);

  if (solved) return <span className="inline-flex items-center justify-center align-middle mx-1 min-w-[98px] min-h-[44px] px-3.5 py-1 rounded-[8px] bg-emerald-100/85 text-emerald-900 font-bold text-lg animate-pop-solved">
    {display}
  </span>;
  return <Suspense fallback={<span className="inline-flex w-[148px] min-h-11 bg-sky-100 rounded-lg mx-1" aria-label="載入數學輸入框"/>}>
    <MathAnswerField answers={answers} fractionHint={fractionHint} numberCheck={numberCheck} onFocus={activate} onSolved={onSolved} onWrong={reason=>onWrong?.(reason??hint)}/>
  </Suspense>;
}
