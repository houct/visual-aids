import { useState } from 'react';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { operand } from './VectorDifferences';
import { useVectorCue } from './VectorNarrator';
import { GuidedCalculation } from './VectorCalculation';
import { LengthSketch, TransferCalculation } from './VectorTransfer';
import type { WorkProps } from './VectorWork';
import { components, endD, pq, solved, startC, transfer, worked, type Point } from './vectorModel';

const squares=([x,y]:Point)=>operand(x)+'^2+'+operand(y)+'^2';
const lengthFormula=(p:Point)=>'\\sqrt{'+squares(p)+'}';
const vector=(name:string)=>'\\overrightharpoon{'+name+'}';

function Length({v,final,solved,onCheck}:{
  v:Point; final:boolean; solved:boolean; onCheck:(ok:boolean)=>void;
}){
  const [hint,setHint]=useState('');
  const {guided,task,report,focus}=useVectorCue();
  const which=final?'pickCD':'pickPQ';
  const invited=task===which&&!solved;
  const correct={math:lengthFormula(v),error:''};
  const choices=final?[
    {math:lengthFormula(endD),error:'這是從原點到 D 的距離。從 C 到 D 時，根號裡要用哪兩個分量？'},
    {math:lengthFormula(startC),error:'這算出原點到 C 的距離。要量的是從 C 到 D 的位移。'},
    correct,
  ]:[
    {math:squares(v),error:'這是斜邊長的平方。要求長度，還少了哪一步？'},
    correct,
    {math:'|'+v[0]+'|+|'+v[1]+'|',error:'這是沿著兩條直角邊走的路程。兩點之間的直線距離要用斜邊長。'},
  ];

  return <div className={'vi-length vf-length vf-length-'+(final?'cd':'pq')}>
    <LengthSketch final={final}/>
    <div role="group" aria-label="選擇長度算式" className="vi-actions" data-vn-focus={invited?'task':undefined}>
      {choices.map(({math,error},i)=><button key={math} type="button" className="c3-choice"
        disabled={solved||guided&&!invited} aria-pressed={solved?!error:!!hint&&hint===error}
        onClick={()=>{
          setHint(error);onCheck(!error);
          report?.(which,final?error?'distAgain':'lengthOK':!error?'squareOK':i===0?'rootHint':'diagonal');
        }}>
        <Tex math={math}/>{solved&&!error&&<span className="vi-tick" aria-hidden="true">✓</span>}
      </button>)}
    </div>
    <div className="vf-note" role="status" data-error={!!hint&&!solved} data-mark={solved&&focus===(final?'lenCD':'lenPQ')}>
      {solved?<Tex math={'|'+vector(final?'CD':'PQ')+'|='+correct.math+'='+Math.hypot(...v)}/>:
        hint||'先想想看，圖上的兩股分別有多長？'}
    </div>
  </div>;
}

export function VectorPractice({s,teacher,update,tone,final=false}:WorkProps & {final?:boolean}){
  const terms=final?transfer:pq;
  const work=teacher?worked(terms):final?s.last:s.first;
  const ready=solved(work,terms);
  const placed=teacher||s.placed;
  const done=teacher||(final?s.lastLength:s.firstLength);
  const v=components(terms);
  return <PracticeCard num={final?3:1} title={final?'獨立檢核　由位移找終點':'求向量的坐標與長度'} solved={done}>
    {final?<TransferCalculation {...{s,teacher,work,update,tone}}/>:
      <GuidedCalculation work={work} update={update} tone={tone}/>}
    {ready&&(!final||placed)&&<Length v={v} final={final} solved={done} onCheck={ok=>{
      tone(ok);if(ok)update(final?{lastLength:true}:{firstLength:true});
    }}/>}
  </PracticeCard>;
}
