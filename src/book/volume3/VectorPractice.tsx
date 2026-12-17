import { useState } from 'react';
import { Text } from '../chapter3/Text';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { Differences, operand } from './VectorDifferences';
import { Endpoint } from './VectorPlane';
import type { WorkProps } from './VectorWork';
import { components, endD, pq, solved, startC, transfer, vectorBasics, type Point } from './vectorModel';

const squares=([x,y]:Point)=>operand(x)+'^2+'+operand(y)+'^2';
const lengthFormula=(p:Point)=>'\\sqrt{'+squares(p)+'}';
const vector=(name:string)=>'\\overrightharpoon{'+name+'}';

function Length({v,final,solved,onCheck}:{
  v:Point; final:boolean; solved:boolean; onCheck:(ok:boolean)=>void;
}){
  const [hint,setHint]=useState('');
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
  if(solved)return <p className="c3-solution">
    <Tex math={'|'+vector(final?'CD':'PQ')+'|='+correct.math+'='+Math.hypot(...v)}/>
  </p>;
  return <div className="vi-length">
    <p className="book-prose">{final?'從 C 到 D 的距離，該用哪個算式？':'哪個算式可以求出向量的長度？'}</p>
    <div role="group" aria-label="選擇長度算式" className="vi-actions">
      {choices.map(({math,error})=><button key={math} type="button" className="c3-choice"
        aria-pressed={!!hint&&hint===error} onClick={()=>{setHint(error);onCheck(!error);}}>
        <Tex math={math}/>
      </button>)}
    </div>
    {hint&&<p className="vi-feedback" role="status">{hint}</p>}
  </div>;
}

export function VectorPractice({s,teacher,update,tone,final=false}:WorkProps & {final?:boolean}){
  const {question}=vectorBasics.practice[final?2:0];
  const terms=final?transfer:pq;
  const work=final?s.last:s.first;
  const names=final?'AB':'PQ';
  const ready=teacher||solved(work,terms);
  const placed=teacher||s.placed;
  const done=teacher||(final?s.lastLength:s.firstLength);
  const v=components(terms);
  const differences=terms.map(([start,end])=>end+'-'+operand(start));
  return <PracticeCard num={final?3:1} title={final?'獨立檢核　由位移找終點':'求向量的坐標與長度'} solved={done}>
    <p className="book-prose"><Text s={question}/></p>
    {!ready?<div>
      <p className="vi-instruction">{final?'先列出從 A 到 B 的兩個分量。':'把坐標拖進空格，或依序點選。點格內的數可取回。'}</p>
      <Differences work={work} terms={terms} names={names} tone={tone}
        setWork={draft=>update(final?{last:draft}:{first:draft})}/>
    </div>:<>
      <p className="c3-solution vi-equation">
        <Tex math={vector(names)+'=('+differences.join(',\\,')+')'}/>
        <Tex math={'=('+v.join(',')+')'}/>
      </p>
      {final&&<>
        <Endpoint state={s} teacher={teacher} update={update} tone={tone}/>
        {placed&&<>
          <p className="c3-solution">把藍箭頭的起點移到 C，兩支箭頭恰好重合。從 C 的坐標加上這段位移，就得到終點 D。</p>
          <p className="c3-solution vi-equation">
            <Tex math="D=(2+(-3),\,-1+4)"/><Tex math="=(-1,3)"/>
          </p>
          <p className="c3-solution vi-equation">
            <Tex math="\overrightharpoon{CD}=(-1-2,\,3-(-1))"/><Tex math="=(-3,4)=\overrightharpoon{AB}"/>
          </p>
        </>}
      </>}
      {(!final||placed)&&<Length v={v} final={final} solved={done} onCheck={ok=>{
        tone(ok);if(ok)update(final?{lastLength:true}:{firstLength:true});
      }}/>}
    </>}
  </PracticeCard>;
}
