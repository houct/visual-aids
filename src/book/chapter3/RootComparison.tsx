import { useState } from 'react';
import { plane, ink, blue, gold, teal, label, fmt } from './drawing';
import { Tex } from '../components/MathFormula';

/** x = t intersects x² + y² = 9 iff the corresponding parabola has real roots. */
export function RootComparison(){
  const [t,change]=useState(3);
  const q=9-t*t;
  const root=Math.sqrt(Math.max(0,q));
  const a=plane(113,142,23);
  const u=(y:number)=>330+21*y;
  const w=(f:number)=>143-10*f;
  // f(y) = y² - q, drawn exactly by a quadratic Bézier curve.
  return <div className="c3-comparison space-y-3">
    <h3 className="text-lg font-bold">另一種判定法　從交點數看實根數</h3>
    <p className="book-prose">
      回到第一張圖。把 <Tex math="x=t"/> 代入 <Tex math="x^2+y^2=9"/>，
      得到 <Tex math="y^2=9-t^2"/>。每個實數解都給出一個交點 <Tex math="(t,y)"/>。
    </p>
    <figure data-panel="roots">
      <svg viewBox="0 0 440 300" role="img" aria-label="比較圓與鉛直線的交點，和二次函數圖形的零點">
        {a.disk(0,0,3,blue)}
        {a.line(t,-4.35,t,4.35,gold)}
        {label(110,25,'道路與圓周',ink,16)}
        <svg x="224" y="37" width="212" height="211" viewBox="224 37 212 211">
          <path d="M234 143H426M330 48V245" fill="none" stroke="#a8a29e" strokeWidth="1.5"/>
          <path d={`M${u(-5)} ${w(25-q)} Q330 ${w(-25-q)} ${u(5)} ${w(25-q)}`}
            stroke={blue} strokeWidth="2.6" fill="none"/>
        </svg>
        {label(330,25,'二次式的零點',ink,16)}
        {label(414,133,'y',ink)}
        {q>=0 && (q===0?[0]:[-root,root]).map(y=><g key={y}>
          {a.pt(t,y,'',teal)}
          <circle cx={u(y)} cy={143} r="5.5" fill={teal} stroke="white" strokeWidth="1.5"/>
        </g>)}
        {label(110,274,'x = '+fmt(t),gold,17)}
        {label(330,274,'y² '+(q>0?'− '+fmt(q):q<0?'+ '+fmt(-q):'')+' = 0',blue,17)}
      </svg>
      <figcaption><b>3-4.1 · 圖 2B</b>　右圖以未知數 y 為橫軸，畫出左式減右式。</figcaption>
      <div className="flex justify-between items-center">
        <output className="font-bold text-teal-800" aria-live="polite">
          {q>0?'兩個實根':q===0?'一個相異實根':'沒有實根'}　·　{q>0?'兩個交點':q===0?'一個交點':'沒有交點'}
        </output>
        <button className="c3-link" type="button" onClick={()=>change(3)}>回到相切</button>
      </div>
      <input type="range" className="block w-full h-9 accent-indigo-700" min="-4" max="4" step="0.5"
        value={t} onChange={e=>change(Number(e.target.value))} aria-label="聯立方程中的 t"/>
    </figure>
    <p className="book-prose">如果代入後得到 <Tex math="Au^2+Bu+C=0"/> 且 <Tex math="A\ne0"/>，
      也可用 <Tex math="B^2-4AC"/> 的正、零、負判斷。重根只算一個交點。</p>
  </div>;
}
