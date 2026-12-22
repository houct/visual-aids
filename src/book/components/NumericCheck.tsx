import { useState, type ReactNode } from 'react';
import { matchesAnswer, numericValue } from '../../utils/mathExpression';
import { useStepHelp } from './StepHelp';
import './numericCheck.css';

// The lesson owns both the draft and the progress policy. Reading a solution
// never fills a field, and moving between hints never submits the form.
export type NumericWork = {
  values:string[];
  correct:boolean[];
  checked?:boolean;
  revealed?:boolean;
};

type Props = {
  label:string;
  labels:string[];
  answers:number[];
  work:NumericWork;
  update:(work:NumericWork)=>void;
  fields:(inputs:ReactNode[])=>ReactNode;
  diagnose:(values:number[],correct:boolean[])=>string;
  diagnosePartial?:(values:(number|null)[],correct:boolean[])=>string;
  hint:string;
  steps:readonly string[];
  solution:ReactNode;
  preview?:boolean;
  allowPartial?:boolean;
  reviewOnRequest?:boolean;
};

export function NumericCheck({label,labels,answers,work,update,fields,diagnose,diagnosePartial,hint,steps,solution,preview,allowPartial,reviewOnRequest}:Props){
  const [collapsed,setCollapsed]=useState(false);
  const [review,setReview]=useState(false);
  const values=preview?answers.map(String):work.values;
  const done=preview||answers.every((_,i)=>work.correct[i]);
  const ready=allowPartial?values.some((s,i)=>!work.correct[i]&&s.trim()!==''):values.every(s=>s.trim()!=='');
  function feedback(){
    if(preview)return '參考答案';
    if(done)return work.revealed?'已完成訂正。再試著不看解法，說明列式的理由。':'答案正確。';
    if(!work.checked)return;
    const numbers=values.map(s=>s.trim()?numericValue(s):null);
    const invalid=numbers.findIndex((v,i)=>v===null&&!!values[i].trim());
    if(invalid>=0)return '請檢查「'+labels[invalid]+'」的數字或算式是否完整。';
    if(allowPartial&&values.some(s=>!s.trim())){
      const retry=values.findIndex((s,i)=>s.trim()&&!work.correct[i]);
      if(retry>=0)return diagnosePartial?.(numbers,work.correct)??'請再檢查「'+labels[retry]+'」。其他空格可以稍後再填。';
      return '填好的部分都正確。接著試試「'+labels[values.findIndex(s=>!s.trim())]+'」。';
    }
    if(numbers.every(value=>value!==null))return diagnose(numbers,work.correct);
  }
  const visible=done?!!preview||!reviewOnRequest||review:!!work.revealed&&!collapsed;
  const solutionButton=<button type="button" className="nc-reveal" aria-expanded={visible}
    onClick={()=>{
      if(done)setReview(!review);
      else if(work.revealed)setCollapsed(!collapsed);
      else update({...work,revealed:true});
    }}>{visible?'收起解法':done?'看解法':'看完整解法'}</button>;
  const action=reviewOnRequest&&!preview?{button:solutionButton,available:!!work.revealed,complete:done}:undefined;
  const help=useStepHelp({label,hint,steps,idle:feedback(),action});
  function edit(i:number,value:string){
    if(done||work.correct[i])return;
    const next=values.slice();
    next[i]=value;
    update({...work,values:next,checked:false});
  }
  function submit(){
    if(!ready||done)return;
    help.dismiss();
    const correct=answers.map((answer,i)=>!!values[i].trim()&&matchesAnswer(values[i],[String(answer)]));
    update({...work,correct,checked:true});
  }
  const inputs=labels.map((name,i)=>{
    const ok=done||work.correct[i];
    return <label key={name} className="nc-field" data-ok={ok}>
      <input type="text" autoComplete="off" spellCheck={false} maxLength={160}
        aria-label={name} aria-invalid={!!work.checked&&!ok&&!!values[i].trim()} readOnly={ok}
        value={values[i]} onChange={e=>edit(i,e.currentTarget.value)}/>
      {ok&&<span aria-label="正確">✓</span>}
    </label>;
  });
  return <div className="numeric-check" data-state={done?'done':work.checked?'retry':'draft'}>
    <form aria-label={label} onSubmit={e=>{e.preventDefault();submit()}}>
      {fields(inputs)}
      <button className="nc-submit" type="submit" disabled={!ready||done}>{done?'✓ 已核對':'核對答案'}</button>
    </form>
    {!done||action?help.controls:<p role="status" className="nc-success">{feedback()}</p>}
    {!action&&!done&&(work.revealed||(steps.length>0&&help.step===steps.length))&&solutionButton}
    {visible&&<div className="nc-solution">{solution}</div>}
  </div>;
}
