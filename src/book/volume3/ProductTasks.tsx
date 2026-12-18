import { createContext,useContext,useState,type ReactNode } from 'react';
import { Tex } from '../components/MathFormula';
import { InlineMathPad } from '../components/InlineMathPad';
import { ReadThrough,ReadingBeat } from './VectorReading';
import { Feedback } from './OperationFeedback';
import { sameSelection,type ProductState } from './products';

type Session={
  s:ProductState; teacher:boolean; answers:number[][]; tone:(ok:boolean)=>void;
  done:(id:string)=>boolean; solve:(id:string)=>void;
  change:(id:string,value:number)=>void; pick:(id:string,values:number[])=>void;
};
export const ProductSession=createContext<Session|null>(null);
export function useProduct(){return useContext(ProductSession)!;}
export function After({ids,children}:{ids:string;children:ReactNode}){
  const {s,done}=useProduct();
  // Only readers who completed the old lesson start in review mode.
  return <ReadingBeat visible={s.floor===1||ids.split(' ').every(done)} className="dp-after space-y-5">{children}</ReadingBeat>;
}
export function EndOfReading(){
  const {done,solve}=useProduct();
  return done('read')?null:<ReadThrough onReach={()=>solve('read')}/>;
}

type Question={id:string;label:string;items:ReactNode[];solution:ReactNode};
export function Choose({id,label,items,answer,hints,solution}:Question&{answer:number;hints:string[]}){
  const {s,done,solve,pick,tone}=useProduct();
  const ok=done(id);
  const selected=ok?answer:s.picks[id]?.[0];
  return <div className="dp-question" data-question={id}>
    <div className="dp-choices" role="group" aria-label={label}>
      {items.map((item,i)=><button key={i} className="c3-choice" aria-pressed={selected===i}
        disabled={ok} onClick={()=>{
          if(i===answer)solve(id);
          else {tone(false);pick(id,[i]);}
        }}>{item}</button>)}
    </div>
    {ok?<div className="c3-solution">{solution}</div>:selected!==undefined&&<Feedback>{hints[selected]}</Feedback>}
  </div>;
}
export function Collect({id,label,items,answers,hint,solution,preview}:Question&{
  answers:number[];hint:(extra:number)=>string;preview?:(list:number[])=>ReactNode;
}){
  const {s,done,solve,pick,tone}=useProduct();
  const [error,report]=useState('');
  const ok=done(id),list=ok?answers:s.picks[id]??[];
  return <div className="dp-question" data-question={id}>
    <div className="dp-choices" role="group" aria-label={label}>
      {items.map((item,i)=><button key={i} className="c3-choice" aria-pressed={list.includes(i)}
        disabled={ok} onClick={()=>{
          if(preview&&!list.includes(i)&&list.length===answers.length){report('已選好兩項。再點一次要換掉的項目，就可以重選。');return;}
          report('');pick(id,list.includes(i)?list.filter(n=>n!==i):[...list,i]);
        }}>{item}</button>)}
    </div>
    {!ok&&preview?.(list)}
    {ok?<div className="c3-solution">{solution}</div>:<button className="c3-next" disabled={!list.length}
      onClick={()=>{
        if(sameSelection(list,answers)){report('');solve(id);}
        else{tone(false);report(hint(list.find(n=>!answers.includes(n))??-1));}
      }}>核對選取</button>}
    {error&&!ok&&<Feedback>{error}</Feedback>}
  </div>;
}
export function Fill({id,label,math,answer,display,hint,solution}:{
  id:string;label:string;math:string;answer:number;display?:string;hint:(value:number|null)=>string;solution:ReactNode;
}){
  const {done,solve,tone}=useProduct();
  const [error,report]=useState('');
  return <div className="dp-question" data-question={id}>
    <div className="dp-input"><Tex math={math}/>
      <InlineMathPad answers={[String(answer)]} solved={done(id)} allowReveal={false}
        display={<Tex math={display??String(answer)}/>} onSolved={()=>solve(id)}
        numberCheck={{label,preview:()=>report(''),check:v=>v!==null&&Math.abs(v-answer)<1e-9?null:hint(v)}}
        onWrong={message=>{tone(false);report(message??hint(null));}}/>
    </div>
    {done(id)?<div className="c3-solution">{solution}</div>:error&&<Feedback>{error}</Feedback>}
  </div>;
}
export function Notes({children}:{children:ReactNode}){
  return <section className="vi-summary"><h2 className="c3-heading">本課重點整理</h2>
    <dl className="book-prose">{children}</dl></section>;
}
