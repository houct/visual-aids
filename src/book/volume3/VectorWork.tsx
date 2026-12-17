import { useState } from 'react';
import { ArrowRightLeft, Check, RotateCcw } from 'lucide-react';
import { InlineMathPad } from '../components/InlineMathPad';
import { PracticeCard } from '../components/LessonBlocks';
import { Tex } from '../components/MathFormula';
import { EditorialRow } from '../components/TextbookLayout';
import { Text } from '../chapter3/Text';
import { Arrow, green, indigo, ochre } from './VectorPlane';
import { arrows,complete,correctRow,displacement,matches,pair,signed,terms,vectorBasics,type Point,type VectorState } from './vectorModel';

export type WorkProps={s:VectorState;teacher:boolean;update:(changes:Partial<VectorState>)=>void;tone:(ok:boolean)=>void};
const result=(row:number[])=>row.length===2?signed(row[0]-row[1]):'？';
const number=(n?:number)=>n===undefined?'':n<0?'('+signed(n)+')':String(n);
function Triangle({rows}:{rows:number[][]}){
  const A:Point=[76,237],B:Point=[220,45],corner:Point=[220,237];
  const leg=(start:Point,end:Point,index:number,color:string)=>{
    const row=rows[index];
    if(row.length<2)return <line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} strokeDasharray="5 5" stroke={color} strokeWidth="2"/>;
    return <Arrow start={row[0]>row[1]?start:end} end={row[0]>row[1]?end:start} color={color}/>;
  };
  return <figure data-panel="example" className="vi-triangle">
    <svg viewBox="0 0 320 298" role="img" aria-label={'由 A 到 B，水平分量 '+result(rows[0])+'，鉛直分量 '+result(rows[1])}>
      <path d="M76 237H220V45Z" fill="#e8f3f0"/>
      <path d="M205 237v-15h15" stroke="#747370" strokeWidth="1.5" fill="none"/>
      {leg(A,corner,0,green)}{leg(corner,B,1,ochre)}
      <Arrow start={A} end={B} color={indigo}/>
      <g fontSize="17" fontWeight="600" fill={indigo}>
        <text x="10" y="226">A (−2, 1)</text><text x="202" y="28">B (1, 5)</text>
        <text x="148" y="265" fill={green} textAnchor="middle">水平 {result(rows[0])}</text>
        <text x="231" y="150" fill={ochre}>鉛直 {result(rows[1])}</text>
      </g>
    </svg>
    <figcaption><b>圖 2</b>　兩個分量與位移</figcaption>
  </figure>;
}

export function Components({s,teacher,update,tone}:WorkProps){
  const rows=teacher?terms.map(([u,v])=>[v,u]):s.rows;
  const done=teacher||complete(s);
  const edit=(i:number,row:number[])=>update({rows:rows.map((r,j)=>i===j?row:r),
    checked:s.checked.map((v,j)=>i===j?false:v)});
  return <div data-example="1">
    <h2 className="c3-heading">用坐標表示向量</h2>
    <EditorialRow stickyFigure={false} prose={<>
      <p className="book-prose">從 <Tex math="A=(-2,1)"/> 走到 <Tex math="B=(1,5)"/>。沿著兩條直角邊，分別看橫坐標與縱坐標改變了多少。</p>
      <p className="vi-instruction">{done?'兩列都是終點減起點。圖上的箭頭分別表示向右及向上的位移。':'每列依序點選兩個坐標，算出移動量。點已填的數可取回。'}</p>
      {rows.map((row,i)=>{
        const checked=teacher||s.checked[i],ok=checked&&correctRow(row,i);
        const dir=i?'鉛直':'水平';
        return <div className="vi-sum" key={i} role="group" aria-label={dir+'列式'}>
          <div className="vi-bank">
            <strong style={{color:i?ochre:green}}>{dir}</strong>
            {!ok&&terms[i].map((n,j)=><button key={j} type="button" disabled={row.includes(n)}
              onClick={()=>edit(i,[...row,n])}>{j?'B':'A'} 的 {i?'y':'x'}　{signed(n)}</button>)}
            {ok&&<span className="vi-ok"><Check size={17}/>相減順序正確</span>}
          </div>
          <div className="vi-expression">
            {[0,1].map(j=><span key={j}>{j===1&&' − '}
              <button className="vi-slot" aria-label={dir+(j?'減數':'被減數')+(row[j]===undefined?'空格':' '+signed(row[j]))}
                disabled={ok||row[j]===undefined} onClick={()=>edit(i,row.filter((_,index)=>index!==j))}>
                {j?number(row[j]):row[j]===undefined?'':signed(row[j])}
              </button>
            </span>)}
            <span aria-live="polite"> = {result(row)}</span>
          </div>
          {checked&&!ok&&<p role="status" className="vi-feedback">{i?'從 1 到 5 是往上走。':'從 −2 到 1 是往右走。'}你現在算出負值，試著交換這一列的順序。</p>}
        </div>;
      })}
      {!done&&<button className="c3-next" disabled={rows.some(r=>r.length<2)} onClick={()=>{
        tone(rows.every(correctRow));update({checked:[true,true]});
      }}>核對列式</button>}
    </>} figure={<Triangle rows={rows}/>}/>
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
      <Tex math={'\\overrightarrow{'+label+'}='+pair(disp).replace(/−/g,'-')}/>
      <span>長度 {5*Math.abs(t)}</span>
    </div>
    <p className="vi-instruction">{zero?'兩點重合，沒有指定方向。':(disp[0]>0?'指向右上方。':'指向左下方。')+'交換起終點，長度不變。'}</p>
    <label className="vi-slide">沿虛線移動 B
      <input aria-label="沿虛線移動 B" className="w-full accent-indigo-700" type="range" min="-1" max="1" step=".25" value={t}
        onChange={e=>update({scale:Number(e.target.value)})}/>
    </label>
    <div className="vi-actions">
      <button className="c3-choice" onClick={()=>update({scale:0})}>讓 B 與 A 重合</button>
      <button className="c3-choice" disabled={zero} onClick={()=>update({swapped:!swapped})}><ArrowRightLeft size={16}/>交換起終點</button>
      <button className="c3-link" onClick={()=>update({scale:1,swapped:false})}><RotateCcw size={15}/>復原</button>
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

export function Numbers({s,teacher,update,tone,final=false}:WorkProps & {final?:boolean}){
  const [hint,setHint]=useState('');
  const {question,answers}=vectorBasics.practice[final?2:0];
  const count=teacher?3:final?s.finalCount:s.count;
  const labels=final?['D 的橫坐標','D 的縱坐標','向量長度']:['水平分量','鉛直分量','向量長度'];
  function diagnose(value:number|null,i:number){
    if(value===null)return '請填數值或完整的算式。';
    if(Math.abs(value-answers[i])<1e-9)return null;
    if(i===2)return value<0?'長度不能是負數。':value===answers[2]**2?'這是長度的平方，還要開平方根。':
      final?'CD 與 AB 等長。用兩個分量算斜邊長。':'把兩個分量分別平方，再將它們的和開平方根。';
    if(final){
      if(value===displacement([4,1],[1,5])[i])return '你算出的是位移。要找終點，還要從 C 的對應坐標出發。';
      return i?'縱坐標從 −1 出發，走過的鉛直分量與 AB 相同。':'先看從 A 到 B 向左走幾格，再從 C 出發走相同的格數。';
    }
    if(value===-answers[i])return '方向反了。請用終點 Q 的坐標減去起點 P 的坐標。';
    return i?'從 3 走到 −9，鉛直分量應帶什麼符號？':'從 −1 走到 4，途中經過了 0。';
  }
  return <PracticeCard num={final?3:1} title={final?'獨立檢核　由位移找終點':'求向量的坐標與長度'} solved={count===3}>
    <p className="book-prose"><Text s={question}/></p>
    {answers.map((n,i)=>i<=count&&<div key={i}>
      <div className="vi-field">
        <span>{labels[i]}</span>
        <InlineMathPad answers={[String(n)]} solved={i<count} display={<Tex math={String(n)}/>}
          numberCheck={{label:labels[i],check:v=>diagnose(v,i)}} allowReveal={!final}
          onSolved={()=>{
            setHint('');tone(true);update(final?{finalCount:i+1,finished:i===2}:{count:i+1});
          }} onWrong={message=>{tone(false);setHint(message??'檢查輸入的數值。');}}/>
      </div>
      {hint&&i===count&&<p role="status" className="vi-feedback">{hint}</p>}
    </div>)}
    {count>=2&&<p className="c3-solution">
      <Tex math={final?'D=(-1,3)':'\\overrightarrow{PQ}=(5,-12)'}/>
      {count===3&&(final?'，長度為 5。':'，長度為 13。')}
    </p>}
    {count===3&&<p className="c3-solution">{final?
      <Text s="核對兩組坐標差。$\\overrightarrow{AB}=(1-4,5-1)=(-3,4)$，$\\overrightarrow{CD}=(-1-2,3-(-1))=(-3,4)$。兩個分量都相等，長度也同為 $\\sqrt{(-3)^2+4^2}=5$。"/>:
      <Text s="由 $4-(-1)=5$、$-9-3=-12$ 得到兩個分量。長度為 $\\sqrt{5^2+(-12)^2}=13$。"/>}</p>}
  </PracticeCard>;
}
