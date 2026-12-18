import { useState } from 'react';
import { Check } from 'lucide-react';
import { Tex } from '../components/MathFormula';
import { ExampleCard,PracticeCard } from '../components/LessonBlocks';
import { Arrow,green,indigo } from './VectorPlane';
import { Feedback } from './OperationFeedback';
import { pair,signed,type Point } from './vectorModel';
import { ReadingBeat } from './VectorReading';
import { choices,correctRows,example,factorHint,factors,multiples,scaleLesson,rowsDone,values,type ScaleProps as Props } from './scaleModel';

export function Example({s,teacher,update,tone}:Props){
  const [hint,setHint]=useState('');
  const doubled=teacher||s.doubled;
  const picked=doubled?factors:s.picked;
  const term=(i:number)=>{
    const on=picked.includes(i);
    const n=example[i],operand=on&&n<0?'('+n+')':String(n);
    return <button className="vo-term" disabled={doubled} aria-pressed={on}
      aria-label={(i<2?'第一':'第二')+'個向量的'+(i%2?'鉛直':'水平')+'分量 '+signed(n)}
      onClick={()=>{
        setHint('');
        update({picked:on?picked.filter(j=>j!==i):[...picked,i]});
      }}>
      <Tex math={(on?'2\\times ':'')+operand}/>
    </button>;
  };
  function check(){
    const error=factorHint(picked);
    tone(!error);setHint(error);
    if(!error)update({doubled:true});
  }
  return <ExampleCard num={1} title="先求係數積，再相減" problem={<>
    已知 <Tex math="\overrightharpoon{a}=(1,3)"/>、<Tex math="\overrightharpoon{b}=(2,-1)"/>，求 <Tex math="2\overrightharpoon{a}-\overrightharpoon{b}"/>。
  </>} solution={<div className="vo-work">
    <div className="vo-line"><Tex math="2(1,3)-(2,-1)"/></div>
    <p>{doubled?'係數 2 乘上第一個向量的兩個分量。':'哪些數要乘上 2？點選算式中的數，再點一次可取消。'}</p>
    <div className="vo-line vo-expand" role="group" aria-label="展開係數積">
      <span><Tex math={doubled?'=':'\\overset{?}{=}'}/>({term(0)}, {term(1)})</span>
      <span>− ({term(2)}, {term(3)})</span>
    </div>
    {!doubled&&<button className="c3-next" disabled={!picked.length} onClick={check}>核對列式</button>}
    {hint&&!doubled&&<Feedback>{picked.length===4?<span className="vs-scope">
      <span>你列的是</span><Tex math="2(\overrightharpoon{a}-\overrightharpoon{b})=2\overrightharpoon{a}-\textcolor{#a44812}{2}\overrightharpoon{b}"/>
      <span>題目是</span><Tex math="2\overrightharpoon{a}-\overrightharpoon{b}"/>
      <span>加了外面的括號，第二個向量也乘了 2。原題的 2 乘到哪裡為止？</span>
    </span>:hint}</Feedback>}
    <ReadingBeat visible={doubled} className="vo-steps">
      <div className="vo-line"><Tex math="=(2,6)-(2,-1)"/></div>
      <p>兩個向量的對應分量相減。注意鉛直分量，減去負數等於加上它的相反數。</p>
      <div className="vo-line"><Tex math="=(2-2,\,6\textcolor{#a44812}{-(-1)})"/></div>
      <div className="vo-line vo-answer">
        <Tex math="=(2-2,\,6\textcolor{#087a68}{+1})"/>
        <Tex className="c3-solution" math="=(0,7)"/>
      </div>
    </ReadingBeat>
  </div>}/>;
}

export function Calculate({s,teacher,update,tone}:Props){
  const done=teacher||rowsDone(s);
  return <PracticeCard num={2} title="分量的列式" solved={done}>
    <p className="book-prose">計算 <Tex math="(-2,3)+3(1,-2)"/>。分別選出水平與鉛直分量的算式。</p>
    {choices.map((items,i)=>{
      const j=teacher?correctRows[i]:s.rows[i],ok=j===correctRows[i];
      const label=i?'鉛直':'水平';
      return <div key={label}>
        <label className="vo-select"><b>{label}</b><Tex math={i?'3+':'-2+'}/>
          <select aria-label={label+'分量的算式'} value={j} disabled={ok} onChange={e=>{
            const n=Number(e.target.value);tone(n===correctRows[i]);update({rows:s.rows.map((v,r)=>r===i?n:v)});
          }}>
            <option disabled value={-1}>選式</option>
            {items.map((item,n)=><option value={n} key={n}>{item}</option>)}
          </select>
          <output>＝ {j<0?'？':signed(values[i][j])}</output>{ok&&<Check size={17} className="vi-ok" aria-label="正確"/>}
        </label>
        {j>=0&&!ok&&<Feedback>{items[j].includes('×')?(i?'要取第二個向量的鉛直分量。':'要取第二個向量的水平分量。'):'第二個向量的這個分量，還要乘上係數 3。'}</Feedback>}
      </div>;
    })}
    {done&&<p className="c3-solution"><Tex math="(-2,3)+(3,-6)=(1,-3)"/></p>}
  </PracticeCard>;
}

export function Match({s,teacher,update,tone}:Props){
  const [hint,setHint]=useState('');
  const done=teacher||s.identified,answers=scaleLesson.practice[0].answers;
  const selected=done?answers:s.selected;
  const pixel=([x,y]:Point):Point=>[12+23*x,104-23*y];
  const check=()=>{
    const error=selected.includes(0)?'甲的長度符合，但負係數會改變方向。':
      selected.includes(2)?'丙的方向符合。比較格數，長度有變成原來的二分之三倍嗎？':
      selected.length!==answers.length?'還有符合的箭頭。平移後，兩個分量都不變。':'';
    tone(!error);setHint(error);if(!error)update({identified:true});
  };
  return <PracticeCard num={1} title="負係數與箭頭" solved={done}>
    <p className="book-prose">已知 <Tex math="\overrightharpoon{a}=(2,-2)"/>，選出所有表示 <Tex math="-\frac32\overrightharpoon{a}"/> 的箭頭。每格為 1 單位。</p>
    <div className="vi-options" role="group" aria-label="選取所有符合的箭頭">
      {multiples.map(([a,b],i)=>{
        const on=selected.includes(i);
        return <button key={i} aria-pressed={on} aria-label={'甲乙丙丁'[i]+'，由 '+pair(a)+' 到 '+pair(b)} disabled={done}
          onClick={()=>{setHint('');update({selected:on?selected.filter(j=>j!==i):[...selected,i]});}}>
          <svg viewBox="0 0 116 116" aria-hidden="true">
            {Array.from({length:5},(_,j)=><path key={j} d={'M12 '+(12+23*j)+'h92 M'+(12+23*j)+' 12v92'} stroke="#d1d0ca"/>)}
            <Arrow start={pixel(a)} end={pixel(b)} color={on?green:indigo}/>
          </svg>
          <span>{'甲乙丙丁'[i]}{on&&<Check size={16}/>}</span>
        </button>;
      })}
    </div>
    {!done&&<button className="c3-next" disabled={!selected.length} onClick={check}>核對選取</button>}
    {hint&&!done&&<Feedback>{hint}</Feedback>}
    {done&&<p className="c3-solution">乙、丁都向左 3 格、向上 3 格。<Tex math="-\frac32(2,-2)=(-3,3)"/>。</p>}
  </PracticeCard>;
}
