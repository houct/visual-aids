import { useState } from 'react';
import { blue, gold, grey, ink, label, teal } from '../chapter3/drawing';
import type { Exercise, RootBounds } from '../chapter3/types';
import { Text } from '../chapter3/Text';
import { InlineMathPad } from '../components/InlineMathPad';
import { Term } from '../components/Term';
import { Tex } from '../components/MathFormula';
import { SubReveal } from '../components/TextbookLayout';
import { boundFeedback } from '../../utils/mathExpression';
import { box, center, dot, line, seq } from './visuals';

export function RealNumbers() {
  return <div className="root-classify">
    <p className="book-prose"><Term id="實數"/>與數線上的點一一對應。實數可以分成兩類。</p>
    <div>
      <section><strong><Term id="有理數"/></strong>
        <p>能寫成整數比，分母不為零。</p>
        <p>有限小數或循環小數</p>
        <Tex math="\frac18=0.125,\quad\frac13=0.\overline3"/>
      </section>
      <section><strong>無理數</strong>
        <p>無法寫成整數比。</p>
        <p>無限且不循環的小數</p>
        <Tex math="\sqrt2=1.41421356\ldots"/>
      </section>
    </div>
  </div>;
}

type WorkProps={
  bounds:RootBounds; exercise:Exercise; complete:number; teacher:boolean;
  advance:(n:number)=>void; missed:()=>void;
};
export function BoundsWork({bounds,exercise,complete,teacher,advance,missed}:WorkProps) {
  const [retry,setRetry]=useState<{index:number;message:string}|null>(null);
  const {radicand,places}=bounds;
  const step=teacher?2:complete;
  const slots=[exercise[1],exercise[3]!].map(([name,n,hint],i)=>{
    if(i>step)return <span className="root-empty" key={i}>{name}</span>;
    const value=Number(n);
    return <InlineMathPad key={i} answers={[String(n)]} display={<Tex math={String(n)}/>} solved={step>i}
      numberCheck={{label:name,check:v=>boundFeedback(v,value,radicand,places,i===1)}}
      onSolved={()=>advance(i+1)} onWrong={message=>{setRetry({index:i,message:message??hint});missed();}}/>;
  });
  return <div className="space-y-3">
    <div className="root-blanks">
      {slots[0]}<Tex math={'<\\sqrt{'+radicand+'}<'}/>{slots[1]}
    </div>
    {retry?.index===step&&<p role="status" className="text-base leading-relaxed text-amber-900">{retry.message}</p>}
    <SubReveal visible={step===2} className="c3-solution">
      <Text s={exercise[2]}/>
      {radicand===5&&<details className="c3-notes">
        <summary>也可以用整數平方驗算</summary>
        <p>把邊長放大 10 倍，面積就放大 100 倍。把 5 換成 500，就能比較 <Tex math="22^2=484<500<529=23^2"/>。再把邊長除以 10，得到原來的兩個端點。</p>
      </details>}
    </SubReveal>
  </div>;
}

export function RootExample({step}:{step:number}) {
  const [originalAt,setOriginalAt]=useState(-1);
  const stage=originalAt===step?0:step;
  const pos=(n:number)=>40+36*n;
  const text=['從 2 到 3，每格長 0.1。','下界 2.2，平方是 4.84，小於 5。','2.2 < √5 < 2.3，兩端相差 0.1。'][stage];
  return <figure data-panel="example" className="c3-sketch">
    <svg role="img" aria-label={text} viewBox="0 0 440 271">
      {center(31,'2² < 5 < 3²',ink,23)}
      {center(67,'哪兩個相鄰刻度的平方夾住 5？',ink,18)}
      {stage===2&&box(pos(2),121,36,36,teal,.13,5)}
      {line(26,139,414,139,ink)}
      {seq(11).map(i=><g key={i}>
        {line(pos(i),130,pos(i),148,grey)}
        {i%2===0&&!(stage===2&&i===2)&&label(pos(i),174,(2+i/10).toFixed(1),ink,18)}
      </g>)}
      {stage>=1&&<>{dot(pos(2),139,blue)}{label(pos(2)-6,111,'2.2',blue,19)}</>}
      {stage===2&&<>{dot(pos(3),139,gold)}{label(pos(3)+8,111,'2.3',gold,19)}
        {dot(pos((Math.sqrt(5)-2)*10),139,teal)}
        {label(pos((Math.sqrt(5)-2)*10),174,'√5',teal,19)}</>}
      {center(216,stage?'2.2² = 4.84 < 5':'每格長 0.1，先找下界。',blue,20)}
      {center(253,stage===2?'2.3² = 5.29 > 5':stage?'往右走一格，平方是多少？':'',gold,19)}
    </svg>
    <figcaption><b>1-1.4 · 圖 3</b>　{text}</figcaption>
    <button className="c3-link" style={{visibility:step?'visible':'hidden'}} onClick={()=>setOriginalAt(stage?step:-1)}>
      {stage?'看原數線':'看已找到的端點'}
    </button>
  </figure>;
}

export function DisplayBoard() {
  const [cm,setCm]=useState(360);
  const metres=(cm/100).toFixed(2);
  const length=Math.sqrt(13);
  const enough=cm*cm>=130000;
  const color=enough?teal:gold;
  const ratio=cm/(100*length);
  const px=(n:number)=>40+(n-358)*72;
  const end=px(100*length);
  const square=(cm*cm/10000).toFixed(4).replace(/0+$/,'');
  const comparison=metres+'² = '+square+(enough?' > 13':' < 13');
  const result=enough?'夠長':'不夠長';
  return <figure data-panel="transfer" className="c3-sketch root-figure">
    <svg role="img" aria-label={'展示板長 3 公尺、寬 2 公尺。裝飾線 '+cm+' 公分。'+comparison+'，'+result+'。'} viewBox="0 0 440 337">
      {box(45,35,192,128,blue,.065)}
      {label(141,24,'3 公尺',ink,17)}<g transform="translate(27 99) rotate(-90)">{label(0,0,'2 公尺',ink,17)}</g>
      {line(45,163,237,35,blue,5)}
      {line(45,163,45+192*ratio,163-128*ratio,color,3.5)}
      <circle cx="237" cy="35" r="13" fill="none" stroke={blue} strokeWidth="2.2"/>
      {label(333,68,'對角線長',ink,17)}
      {label(333,100,'√13 公尺',blue,22)}
      {label(333,142,cm+' 公分',color,21)}
      {center(194,'沿線放大末端，每格 1 公分',ink,17)}
      {line(40,244,400,244,grey,2)}
      {seq(6).map(i=><g key={i}>
        {line(px(i+358),237,px(i+358),252,grey)}
        {label(px(i+358),276,String(358+i),ink,17)}
      </g>)}
      {line(end,221,end,257,blue,2,true)}
      {label(end,220,'對角',blue,16)}
      {line(40,244,px(cm),244,color,5)}
      {dot(px(cm),244,color)}
      {center(316,comparison+'　'+result,color,21)}
    </svg>
    <figcaption><b>1-1.4 · 圖 4</b>　虛線標出對角的位置。移動線尾，看看哪個整公分刻度剛好越過虛線。</figcaption>
    <div className="root-controls">
      <div className="root-row"><label htmlFor="line-cm">裝飾線　{cm} 公分</label>
        <button className="c3-link" onClick={()=>setCm(cm===360?361:360)}>{cm===360?'多試 1 公分':'回到 360 公分'}</button>
      </div>
      <input id="line-cm" type="range" min={358} max={363} step={1} value={cm} onChange={e=>setCm(Number(e.target.value))}/>
      <p role="status">{cm===361?'360 公分太短，361 公分就夠。最少要買 361 公分。':cm<361?'裝飾線還沒到對角，試著加長。':'線已經夠長了。少買 1 公分，還夠嗎？'}</p>
    </div>
  </figure>;
}
