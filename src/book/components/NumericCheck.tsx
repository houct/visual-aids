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
  hint:string;
  steps:readonly string[];
  solution:ReactNode;
  preview?:boolean;
  allowPartial?:boolean;
  reviewOnRequest?:boolean;
};

export function NumericCheck({label,labels,answers,work,update,fields,diagnose,hint,steps,solution,preview,allowPartial,reviewOnRequest}:Props){
  const [collapsed,setCollapsed]=useState(false);
  const [review,setReview]=useState(false);
  const values=preview?answers.map(String):work.values;
  const done=preview||answers.every((_,i)=>work.correct[i]);
  const ready=allowPartial?values.some((s,i)=>!work.correct[i]&&s.trim()!==''):values.every(s=>s.trim()!=='');
  function feedback(){
    if(preview)return '參考答案';
    if(done)return work.revealed?'已完成訂正。再試著不看解法，說明列式的理由。':'答案正確。';
    if(!work.checked)return;
    if(allowPartial&&values.some(s=>!s.trim())){
      const retry=values.findIndex((s,i)=>s.trim()&&!work.correct[i]);
      if(retry>=0)return '請再檢查「'+labels[retry]+'」。其他空格可以稍後再填。';
      return '填好的部分都正確。接著試試「'+labels[values.findIndex(s=>!s.trim())]+'」。';
    }
    const numbers=values.map(numericValue);
    if(numbers.every(value=>value!==null))return diagnose(numbers,work.correct);
    return '請檢查「'+labels[numbers.indexOf(null)]+'」的數字或算式是否完整。';
  }
  const help=useStepHelp({label,hint,steps,idle:feedback()});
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
    {!done?help.controls:reviewOnRequest&&!preview?
      <div className="nc-result"><p role="status" className="nc-success">{feedback()}</p>
        <button type="button" className="nc-reveal" aria-expanded={review}
          onClick={()=>setReview(!review)}>{review?'收起解法':'看解法'}</button>
      </div>:<p role="status" className="nc-success">{feedback()}</p>}
    {!done&&(work.revealed||(steps.length>0&&help.step===steps.length))&&
      <button type="button" className="nc-reveal" aria-expanded={!!work.revealed&&!collapsed}
        onClick={()=>{
          if(work.revealed)setCollapsed(!collapsed);
          else update({...work,revealed:true});
        }}>{work.revealed&&!collapsed?'收起解法':'看完整解法'}</button>}
    {(done?preview||!reviewOnRequest||review:work.revealed&&!collapsed)&&<div className="nc-solution">{solution}</div>}
  </div>;
}
