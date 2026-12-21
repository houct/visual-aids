import { useState } from 'react';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { operand } from './VectorDifferences';
import { useVectorHelp } from './VectorHelp';
import { PracticeCalculation } from './VectorCalculation';
import { Arrow, green, indigo } from './VectorPlane';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import type { WorkProps } from './VectorWork';
import { components, pq, solved, worked, type Point } from './vectorModel';

const squares=([x,y]:Point)=>operand(x)+'^2+'+operand(y)+'^2';
const lengthFormula=(p:Point)=>'\\sqrt{'+squares(p)+'}';
const vector=(name:string)=>'\\overrightharpoon{'+name+'}';

function LengthSketch({step}:{step:number}){
  const {link,active}=useLessonLinks();
  const leg='legPQ',line='lenPQ';
  const focus=active||(step===1?leg:step===2?line:undefined);
  const a:Point=[38,10],b:Point=[78,106];
  const route='M'+a.join(' ')+'H'+b[0]+'V'+b[1];
  const path='M'+a.join(' ')+'L'+b.join(' ');
  return <div className="vf-size">
    <p className="book-prose">
      從 P 到 Q，<button {...link(leg)}>位移是 (5, −12)</button>。
      要求<GlossaryWord id="向量的長度"/>，哪個算式能求出<button {...link(line)}>斜邊長</button>？
    </p>
    <svg viewBox="0 0 146 116" className="vf-plot" data-refs={leg+' '+line} role="img"
      aria-label="PQ 是斜邊，兩股長為 5 和 12">
      <path d={route+'Z'} fill="#edf6f3"/>
      <path d={route} stroke={green} fill="none" strokeWidth="13" opacity={focus===leg?.27:0}/>
      <path d={path} stroke="#ffdb75" strokeWidth="16" opacity={focus===line?.84:0}/>
      <path d={route} fill="none" stroke={green} strokeDasharray="4 3" strokeWidth="2"/>
      <path d="M69 10v9h9" fill="none" stroke={green}/>
      <Arrow start={a} end={b} color={indigo}/>
      <g fontWeight="600" fontSize="16" fill={green}>
        <text x="52" y="30">5</text>
        <text x="88" y="62">12</text>
        <text x="18" y="17" fill={indigo}>P</text>
        <text x="89" y="108" fill={indigo}>Q</text>
      </g>
      <path {...link(leg)} d={route} stroke="transparent" fill="none" strokeWidth="32"/>
      <path {...link(line)} d={path} stroke="transparent" strokeWidth="24"/>
    </svg>
  </div>;
}

function Length({v,solved,onCheck}:{
  v:Point; solved:boolean; onCheck:(ok:boolean)=>void;
}){
  const [hint,setHint]=useState('');
  const name='PQ';
  const help=useVectorHelp('求 '+name+' 的長度','兩個分量描述方向和距離。直角三角形的兩股各有多長？',[
    '向右 5 格、向下 12 格。兩股的長度是 5 和 12。',
    '要量的是斜邊。兩股的平方相加，得到斜邊長的平方，最後還要開根號。',
  ]);
  const correct={math:lengthFormula(v),error:''};
  const choices=[
    {math:squares(v),error:'這是斜邊長的平方。要求長度，還少了哪一步？'},
    correct,
    {math:'|'+v[0]+'|+|'+v[1]+'|',error:'這是沿著兩條直角邊走的路程。兩點之間的直線距離要用斜邊長。'},
  ];

  return <div className="vi-length vf-length vf-length-pq">
    <LengthSketch step={help.step}/>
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
        hint||'先想想看，圖上的兩股分別有多長？'}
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
