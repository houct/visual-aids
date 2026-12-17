import { useState } from 'react';
import { InlineMathPad } from '../components/InlineMathPad';
import { ExampleCard,PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { Depth } from '../depth/Depth';
import { ReadingBeat } from './VectorReading';
import { Feedback } from './OperationFeedback';
import { cases,classified,coefficientHint,combinations,counts,eqAnswers,exampleTarget,problem,ready,type Props } from './combinations';

const replace=<T,>(list:T[],index:number,value:T)=>list.map((v,i)=>i===index?value:v);
const options=[['2s','2s + t','s + 2t'],['s + 2t','2s + t','2t']];
const reasons=[
  ['第二段也有水平分量。','', '第一段每份向右 2 格，第二段每份向右 1 格。'],
  ['第一段是水平的，鉛直分量是 0。','要比較的是高度。哪一段有鉛直分量？',''],
];
export function Example({s,teacher,update,tone}:Props){
  const equations=teacher?eqAnswers:s.equations;
  const solve=teacher?1:s.solve;
  return <ExampleCard num={1} title="由分量求係數"
    problem={<>已知 <Tex math="\overrightharpoon{u}=(2,0)"/>、<Tex math="\overrightharpoon{v}=(1,2)"/>。求滿足下式的實數 <Tex math="s,t"/>。
      <Tex display math={'s\\overrightharpoon{u}+t\\overrightharpoon{v}=('+exampleTarget+')'}/></>}
    solution={<>
      <p>先把兩段位移分別寫成坐標。</p>
      <Tex display math="(2s,0)+(t,2t)=(7,6)"/>
      <p>左、右兩邊的向量相等。比較水平分量和鉛直分量，列出兩個等式。</p>
      {['水平','鉛直'].map((label,i)=>{
        const n=equations[i],done=n===eqAnswers[i];
        return <div key={label}>
          <label className="vc-line">{label}分量
            <select value={n} disabled={done} onChange={e=>{
              const next=Number(e.target.value);tone(next===eqAnswers[i]);update({equations:replace(s.equations,i,next)});
            }}>
              <option value={-1} disabled>選擇算式</option>
              {options[i].map((item,j)=><option key={item} value={j}>{item}</option>)}
            </select>
            <Tex math={'='+exampleTarget[i]}/>
          </label>
          {n>=0&&!done&&<Feedback>{reasons[i][n]}</Feedback>}
        </div>;
      })}
      <ReadingBeat visible={teacher||ready(s)} className="space-y-3">
        <p>由 <Tex math="2t=6"/> 得 <Tex math="t=3"/>，代入第一式得到 <Tex math="2s+3=7"/>。如何求 <Tex math="s"/>？</p>
        <div className="vc-line"><Tex math="s="/>{['\\frac{7+3}{2}','\\frac{7-3}{2}','7-3'].map((math,i)=>
          <button key={i} className="c3-choice" aria-pressed={solve===i} disabled={solve===1}
            onClick={()=>{tone(i===1);update({solve:i});}}><Tex math={math}/></button>)}</div>
        {solve===0&&<Feedback>左邊多加了 3，應該在等號兩邊同時減去 3。</Feedback>}
        {solve===2&&<Feedback>減掉 3 得到的是 2s，還要再做什麼？</Feedback>}
        {solve===1&&<div className="c3-solution">所以 <Tex math="s=2,t=3"/>。代回檢查
          <Tex display math="2(2,0)+3(1,2)=(7,6)"/></div>}
      </ReadingBeat>
    </>}/>;
}

export function Coefficients({s,teacher,update,tone}:Props){
  const [feedback,setFeedback]=useState('');
  const done=teacher||s.numeric.every(Boolean);
  return <PracticeCard num={1} title="求兩個係數" solved={done}>
    <p>兩段合起來恰好向下走 4 格。求 <Tex math="s,t"/>。</p>
    <Tex display math={'s(2,0)+t(1,2)=('+problem+')'}/>
    <div className="vc-inputs">
      {['s','t'].map((name,i)=>{
        const answer=String(combinations.practice[0].answers[i]);
        return <div className="vc-line" key={name}><Tex math={name+'='}/>
          <InlineMathPad answers={[answer]} display={<Tex math={answer}/>} solved={teacher||s.numeric[i]}
            allowReveal={false} numberCheck={{label:'係數 '+name,check:value=>coefficientHint(i,value)}}
            onSolved={()=>{tone(true);setFeedback('');update({numeric:replace(s.numeric,i,true)});}}
            onWrong={hint=>{tone(false);setFeedback(hint??'');}}/>
        </div>;
      })}
    </div>
    {feedback&&<Feedback>{feedback}</Feedback>}
    {done&&<p className="c3-solution">由 <Tex math="2t=-4"/> 得 <Tex math="t=-2"/>。斜向這段向左 2 格，第一段要向右 2 格才能抵銷，所以 <Tex math="s=1"/>。</p>}
  </PracticeCard>;
}

export function Directions({s,teacher,update,tone}:Props){
  const [preview,setPreview]=useState(1);
  return <PracticeCard num={2} title="判斷能否到達指定點" solved={teacher||s.challenge}>
    <figure>
      <Depth code="ⅢA·3-1.3" preview={teacher} answer={teacher?preview:s.investigationValue} choose={n=>{
        if(teacher){setPreview(n);return;}
        tone(n===1);update({investigationValue:n,challenge:s.challenge||n===1});
      }}/>
      <figcaption>圖 4　改變第二個向量的方向</figcaption>
    </figure>
  </PracticeCard>;
}

const hints=[
  '第二個向量是第一個向量的負兩倍。試試先向前走三份，或只走一份再反向用第二個向量。',
  '兩個向量都沿著直線 y = x。目標的兩個分量相等嗎？',
  '這兩個向量不平行。即使只用第一個就能到達，也要把第二個係數算進去。',
];
export function Classification({s,teacher,update,tone}:Props){
  const done=teacher||classified(s);
  return <PracticeCard num={3} title="獨立檢核　係數有幾組？" solved={done}>
    <p>固定第一個向量 <Tex math="(1,1)"/>。下面各式中，實數對 <Tex math="(s,t)"/> 各有幾組解？</p>
    {cases.map(({b,p,answer},i)=>{
      const value=teacher?answer:s.judgments[i];
      return <div key={i}>
        <label className="vc-line vc-case">
          <Tex math={'s(1,1)+t('+b+')=('+p+')'}/>
          <select value={value} disabled={value===answer} aria-label={'第 '+(i+1)+' 式的解數'} onChange={e=>{
            const next=Number(e.target.value);tone(next===answer);update({judgments:replace(s.judgments,i,next)});
          }}>
            <option disabled value={-1}>選擇組數</option>
            {counts.map((item,j)=><option key={j} value={j}>{item}</option>)}
          </select>
        </label>
        {value>=0&&value!==answer&&<Feedback>{hints[i]}</Feedback>}
      </div>;
    })}
    {done&&<div className="c3-solution space-y-2">
      <p>前兩式的兩個向量方向相反，仍然平行。合成後兩個分量必相等。第一式只要 <Tex math="s-2t=3"/> 就成立，第二式無解。</p>
      <p>第三式的兩個向量不平行，只有 <Tex math="(s,t)=(3,0)"/> 這一組解。</p>
    </div>}
  </PracticeCard>;
}
