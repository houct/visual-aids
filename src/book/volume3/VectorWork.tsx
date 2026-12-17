import { useState } from 'react';
import { ArrowRightLeft, Check, RotateCcw } from 'lucide-react';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { Text } from '../chapter3/Text';
import { Arrow, green, indigo, ochre } from './VectorPlane';
import { arrows,blank,complete,matches,pair,rowValues,signed,vertical,vectorBasics,type Point,type VectorState } from './vectorModel';
import { difference, Differences } from './VectorDifferences';

export type WorkProps={s:VectorState;teacher:boolean;update:(changes:Partial<VectorState>)=>void;tone:(ok:boolean)=>void};

function Triangle({active,value}:{active:boolean;value:number|null}){
  const A:Point=[76,237],B:Point=[220,45],corner:Point=[220,237];
  const direction=value===null?'？':signed(value);
  return <figure data-panel="example" className="vi-triangle">
    <svg viewBox="0 0 320 286" role="img" aria-label={'由 A 到 B，水平分量 3'+(active?'，鉛直列式的結果 '+direction:'')}>
      <path d="M76 237H220V45Z" fill="#e8f3f0"/>
      <path d="M205 237v-15h15" stroke="#747370" strokeWidth="1.5" fill="none"/>
      <g className="vi-horizontal"><Arrow start={A} end={corner} color={green}/></g>
      {value===null?<path d="M220 237V45" strokeDasharray="5 5" stroke={active?ochre:'#bbb9b0'} strokeWidth="2"/>:
        <g className={value<0?'vi-down':'vi-up'}>
          <Arrow start={value<0?B:corner} end={value<0?corner:B} color={ochre}/>
        </g>}
      <Arrow start={A} end={B} color={indigo}/>
      <g fontSize="17" fontWeight="600" fill={indigo}>
        <text x="10" y="226">A (−2, 1)</text><text x="202" y="28">B (1, 5)</text>
        <text x="148" y="265" fill={green} textAnchor="middle">向右 3</text>
        {active&&<text x="231" y="150" fill={ochre}>{value===null?'鉛直 ？':(value<0?'向下 ':'向上 ')+Math.abs(value)}</text>}
      </g>
    </svg>
    <figcaption><b>圖 2</b>　{value===-4?'橘色箭頭是你列出的方向，和往 B 的方向相反。':'兩個分量與位移'}</figcaption>
  </figure>;
}

export function Components({s,teacher,update,tone}:WorkProps){
  const done=teacher||complete(s);
  const value=done?4:s.example?difference(rowValues(s.example,vertical,0)):null;
  return <div data-example="1">
    <h2 className="c3-heading">用坐標表示向量</h2>
    <p className="book-prose">從 <Tex math="A=(-2,1)"/> 到 <Tex math="B=(1,5)"/>，可以先向右走，再向上走。</p>
    <div className="vi-demo">
      <div className="vi-given">
        <h3>水平分量</h3>
        <p className="book-prose">橫坐標從 −2 變成 1，向右走了 3 格。用終點的橫坐標減去起點的橫坐標。</p>
        <Tex display math="\underbrace{1}_{\text{終點}}-\underbrace{(-2)}_{\text{起點}}=3"/>
      </div>
      <Triangle active={done||!!s.example} value={value}/>
      <div className="vi-turn">
        {!s.example&&!done?<button className="c3-next" onClick={()=>update({example:blank(vertical)})}>換我算鉛直分量</button>:<>
          <h3>鉛直分量</h3>
          {done?<><p className="book-prose">縱坐標從 1 變成 5，向上走了 4 格。</p>
            <Tex display math="5-1=4"/></>:s.example&&<>
            <p className="book-prose">縱坐標從 1 變成 5。哪個數要放在減號前面？</p>
            <p className="vi-instruction">依序點兩個數，或拖進空格。點格內的數可取回。</p>
            <Differences work={s.example} terms={vertical} names="AB" setWork={example=>update({example})} tone={tone}/>
          </>}
        </>}
      </div>
    </div>
  </div>;
}

export function Reverse({s,update}:WorkProps){
  const {scale:t,swapped}=s;
  const origin:Point=[180,155],tip:Point=[180+90*t,155-120*t];
  const v:Point=[3*t,4*t],zero=t===0;
  const disp:Point=swapped?[-v[0],-v[1]]:v;
  const label=swapped?'BA':'AB';
  return <figure data-panel="variant">
    <svg viewBox="0 0 360 310" role="img" aria-label={label+' 的分量 '+pair(disp)+'，長度 '+signed(5*Math.abs(t))}>
      <path d="M20 155H340 M180 12V298" stroke="#d7d4cb" strokeWidth="1.4"/>
      <path d="M90 275L270 35" stroke="#aca9cc" strokeDasharray="4 5" strokeWidth="2"/>
      <Arrow start={swapped?tip:origin} end={swapped?origin:tip} color={indigo}/>
      <g fill={indigo} fontSize="19" fontWeight="700">
        <text x={t<0?197:164} y="162" textAnchor={t<0?'start':'end'}>{zero?'A = B':'A'}</text>
        {!zero&&<text x={tip[0]+(t>0?16:-16)} y={tip[1]+6} textAnchor="middle">B</text>}
      </g>
    </svg>
    <div className="vi-readout" aria-live="polite">
      <Tex math={'\\overrightharpoon{'+label+'}='+pair(disp).replace(/−/g,'-')}/>
      <span>長度 {5*Math.abs(t)}</span>
    </div>
    <p className="vi-instruction">{zero?'兩點重合，沒有指定方向。':(disp[0]>0?'指向右上方。':'指向左下方。')+'交換起終點，長度不變。'}</p>
    <label className="vi-slide">沿虛線移動 B
      <input aria-label="沿虛線移動 B" className="w-full accent-indigo-700" type="range" min="-1" max="1" step=".25" value={t}
        onChange={e=>update({scale:Number(e.target.value)})}/>
    </label>
    <div className="vi-actions">
      <button className="c3-choice" disabled={zero} onClick={()=>update({scale:0})}>讓 B 與 A 重合</button>
      <button className="c3-choice" disabled={zero} onClick={()=>update({swapped:!swapped})}><ArrowRightLeft size={16}/>交換起終點</button>
      <button className="c3-link" onClick={()=>update({scale:1,swapped:false})}><RotateCcw size={15}/>{zero?'回到原來的位移':'復原'}</button>
    </div>
    <figcaption><b>圖 3</b>　零向量與反向量</figcaption>
  </figure>;
}

export function Identify({s,update,tone,teacher}:WorkProps){
  const [hint,setHint]=useState('');
  const {question,answers}=vectorBasics.practice[1];
  const done=teacher||s.identified;
  const selected=done?answers:s.selected;
  const pixel=([x,y]:Point):Point=>[14+28*x,72-28*y];
  const check=()=>{
    const extra=selected.findIndex(i=>!matches(i));
    const error=extra>=0?selected[extra]===2?'丙與目標等長，但起終點的順序相反。':'乙向右 1 格、向上 2 格。請比較分量的順序。':
      selected.length!==answers.length?'已選的方向和長度都對。還有一支從別處出發，走法相同。':'';
    tone(!error);setHint(error);if(!error)update({identified:true});
  };
  return <PracticeCard num={2} title="找出所有相等向量" solved={done}>
    <p className="book-prose"><Text s={question}/></p>
    <figure data-panel="identify">
      <div className="vi-options">
        {arrows.map(([from,to],i)=>{
          const on=selected.includes(i);
          return <button type="button" aria-pressed={on} key={i} disabled={done}
            aria-label={'甲乙丙丁'[i]+'，由 '+pair(from)+' 到 '+pair(to)} onClick={()=>{
              setHint('');update({selected:on?selected.filter(k=>k!==i):[...selected,i]});
            }}>
            <svg viewBox="0 0 112 88" aria-hidden="true">
              <path d="M14 16H98M14 44H98M14 72H98M14 16V72M42 16V72M70 16V72M98 16V72" stroke="#d0cfca" fill="none"/>
              <Arrow start={pixel(from)} end={pixel(to)} color={on?green:indigo}/>
            </svg>
            <span>{'甲乙丙丁'[i]}{on&&<Check size={16}/>}</span>
          </button>;
        })}
      </div>
      <figcaption><b>圖 4</b>　{done?'同長的四支箭頭':'點箭頭選取，再點一次取消'}</figcaption>
    </figure>
    {!done&&<button className="c3-next" disabled={!selected.length} onClick={check}>核對選取</button>}
    {hint&&!done&&<p className="vi-feedback" role="status">{hint}</p>}
    {done&&<p className="c3-solution">甲、丁都向右 2 格、向上 1 格。四支箭頭一樣長，乙的分量對調，丙的方向相反。</p>}
  </PracticeCard>;
}
