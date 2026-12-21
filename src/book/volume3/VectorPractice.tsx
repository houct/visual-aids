import { useState } from 'react';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { useVectorHelp } from './VectorHelp';
import { PracticeCalculation } from './VectorCalculation';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import type { WorkProps } from './VectorWork';
import { components, lengthFormula, pq, squares, solved, worked, type Point } from './vectorModel';

const vector=(name:string)=>'\\overrightharpoon{'+name+'}';

function Length({v,solved,onCheck}:{
  v:Point; solved:boolean; onCheck:(ok:boolean)=>void;
}){
  const [hint,setHint]=useState('');
  const name='PQ';
  const help=useVectorHelp('求 '+name+' 的長度','想想畢氏定理。兩個分量的平方和代表什麼？',[
    '先把 5 和 −12 分別平方，負數平方時要加括號。',
    '平方和是長度的平方，求長度還要開根號。',
  ]);
  const correct={math:lengthFormula(v),error:''};
  const choices=[
    {math:squares(v),error:'這是長度的平方。要求長度，還少了哪一步？'},
    correct,
    {math:'|'+v[0]+'|+|'+v[1]+'|',error:'這是先向右再向下走的路程。要求的是 P、Q 兩點間的直線距離。'},
  ];

  return <div className="vi-length vf-length vf-length-pq">
    <p className="book-prose">哪個算式能求出這個<GlossaryWord id="向量的長度"/>？</p>
    <div role="group" aria-label="選擇長度算式" className="vi-actions">
      {choices.map(({math,error})=><button key={math} type="button" className="c3-choice"
        disabled={solved} aria-pressed={solved?!error:!!hint&&hint===error}
        onClick={()=>{
          setHint(error);onCheck(!error);
        }}>
        <Tex math={math}/>{solved&&!error&&<span className="vi-tick" aria-hidden="true">✓</span>}
      </button>)}
    </div>
    <div className="vf-note" role="status" data-error={!!hint&&!solved}>
      {solved?<Tex math={'|'+vector(name)+'|='+correct.math+'='+Math.hypot(...v)}/>:
        hint||'兩個分量是 5 和 −12。'}
    </div>
    {help.controls}
  </div>;
}

export function VectorPractice({s,teacher,update}:WorkProps){
  const work=teacher?worked(pq):s.first;
  const done=teacher||s.firstLength;
  return <PracticeCard num={1} title="求向量的坐標與長度" solved={done}>
    <PracticeCalculation work={work} update={update}/>
    {solved(work,pq)&&<Length v={components(pq)} solved={done} onCheck={ok=>{
      if(ok)update({firstLength:true});
    }}/>}
  </PracticeCard>;
}
