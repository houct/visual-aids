import { useId, useState, type ReactNode } from 'react';
import { ChevronRight, Lightbulb, RotateCcw } from 'lucide-react';
import './stepHelp.css';

type Help = {
  label:string;
  hint:string;
  idle?:string;
  steps:readonly string[];
  onExplore?:()=>void;
  action?:{button:ReactNode;available:boolean;complete:boolean};
};

// The illustration can read the current demonstration step. Help never
// writes an answer, plays audio, schedules a transition or moves focus.
export function useStepHelp({label,hint,steps,idle,onExplore,action}:Help){
  const id=useId();
  const [state,setState]=useState({label,index:-1});
  if(state.label!==label)setState({label,index:-1});
  const index=state.label===label?state.index:-1;
  const open=index>=0&&!action?.complete;
  const last=index===steps.length;
  function show(next:number){
    if(next>=0)onExplore?.();
    setState({label,index:next});
  }
  // All messages share one grid cell. Inactive copies contribute their
  // wrapped height only, so changing steps never reflows the lesson.
  const messages=[hint,...steps.map((text,i)=>'示範 '+(i+1)+'／'+steps.length+'　'+text)];
  const controls=<div className="step-help" role="group" aria-label={label+'提示'} data-step={index}>
    <div className="step-help-tools" data-demo={steps.length>0}>
      {!action?.complete&&<button type="button" aria-expanded={open} aria-controls={id} onClick={()=>show(open?-1:0)}>
        <Lightbulb size={16} aria-hidden/>{open?'收起提示':'看提示'}
      </button>}
      {action&&(action.complete||last||(!open&&action.available))?action.button:
        open&&steps.length>0&&<button type="button" aria-controls={id} onClick={()=>show(last?1:index+1)}>
        {last?<><RotateCcw size={14} aria-hidden/>再看一次</>:<>{index?'下一步':'看示範'}<ChevronRight size={16} aria-hidden/></>}
      </button>}
    </div>
    <div className="step-help-note">
      {messages.map((text,i)=><span key={i} aria-hidden="true" className="step-help-size" data-text={text}/>)}
      {idle&&<span aria-hidden="true" className="step-help-size" data-text={idle}/>}
      <span id={id} role="status" aria-atomic="true">{open?messages[index]:idle}</span>
    </div>
  </div>;
  return {step:open?index:0,controls,dismiss:()=>{if(open)show(-1)}};
}
