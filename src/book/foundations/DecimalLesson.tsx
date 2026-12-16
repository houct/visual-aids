import { useEffect, useRef, useState, type ComponentProps } from 'react';
import type { Lab } from '../chapter3/Lab';
import { blue, gold, grey, ink, teal } from '../chapter3/drawing';
import { Tex } from '../components/MathFormula';
import { useSmartSilkScroll } from '../components/TextbookLayout';
import './decimal.css';

const pure='272727272727', mixed='233333333333', sixth='166666666666', nines='999999999999';
const pairs=[[1,0],[2,0],[2,1]] as const;
const coeff=(places:number)=>places===0?'x':10**places+'x';
const whole=(digits:string,n:number)=>Number(digits.slice(0,n));
const decimal=(digits:string,n:number)=>whole(digits,n)+'.'+digits.slice(n,n+6)+'…';
type BoardProps={
  digits:string; top:number; bottom:number; title:string; aligned:boolean;
  subtract:boolean; intro?:boolean; stage?:number; result?:string;
};

// All places share a 30-unit pitch. Translate the strip through a fixed decimal point.
function DigitBoard({digits,top,bottom,title,aligned,subtract,intro,stage=3,result}:BoardProps) {
  const a=whole(digits,top), b=whole(digits,bottom), k=10**top-10**bottom;
  const left=stage>=1?k+'x':'□ x', right=stage>=2?String(a-b):'□';
  const summary=intro?'x = '+decimal(digits,0):
    [top,bottom].map(n=>coeff(n)+' = '+decimal(digits,n)).join('，')+
    (subtract?'，'+left+' = '+right+(result&&stage>=3?'，'+result:''):'');
  const color=intro?blue:aligned?teal:gold;
  return <svg className={'decimal-board'+(subtract?' cancelling':'')} viewBox="0 0 440 288" role="img" aria-label={summary}>
    <text x="220" y="28" fontSize="19" fill={ink}>{title}</text>
    {intro ? <g>
      <text x="220" y="80" fill={grey} fontSize="17">循環節有幾位？</text>
      {Array.from({length:4},(_,i)=><g key={i}>
        <rect x={122+i*70} y="103" width="63" height="52" rx="8" stroke={teal} fill="#e5f3ed"/>
        <text x={153+i*70} y="139" fontSize="28" fill={teal}>27</text>
      </g>)}
      <text x="68" y="139" fill={ink} fontSize="25">x = 0.</text>
      <text x="419" y="139" fill={ink}>…</text>
      <text x="220" y="212" fontSize="18" fill={blue}>先預測，再移動數字帶</text>
    </g> : <>
      <rect x="185" y="54" width="244" height="125" rx="10" fill={aligned?'#e3f3ec':'#fff1dc'}/>
      <line x1="178" x2="178" y1="48" y2="182" stroke="#9d9688" strokeDasharray="3 5"/>
      {[top,bottom].map((shift,i)=>{
        const y=99+60*i;
        return <g key={i}>
          <text x="73" y={y} textAnchor="end" fontSize="20" fill={blue}>{coeff(shift)}</text>
          <text x="88" y={y} fill={ink} fontSize="18">=</text>
          {!shift && <text x="163" y={y} fill={ink}>0</text>}
          <text x="178" y={y} fill={ink}>.</text>
          <g className="digit-strip" style={{transform:'translateX('+(-30*shift)+'px)'}}>
            {digits.slice(0,shift+7).split('').map((d,j)=>
              <text key={j} x={193+30*j} y={y} fill={j<shift?ink:color}
                className={j>=shift?'tail-digit':''}>{d}</text>)}
          </g>
          <text className="tail-digit" x="412" y={y} fill={color}>…</text>
          {subtract && <line className="cancel-stroke" x1="187" x2="421" y1={y-8} y2={y-8} stroke={teal} strokeWidth="2.5"/>}
        </g>;
      })}
      {subtract ? <>
        <text x="10" y="159" fill={ink} fontSize="20">−</text>
        <line x1="10" y1="187" x2="429" y2="187" stroke={ink} strokeWidth="2"/>
        <g className="decimal-result">
          <text x="220" y="225" fill={ink} fontSize="20">{coeff(top)} − {coeff(bottom)} = {a} − {b}</text>
          <text x="220" y="266" fill={teal} fontSize="24">{left} = {right}{result&&stage>=3?'　'+result:''}</text>
        </g>
      </> : <>
        <text x="220" y="218" fill={color} fontSize="19">{aligned?'小數部分完全相同':'比較小數點後的第一位'}</text>
        <text x="220" y="259" fill={ink} fontSize="18">{aligned?'兩排相減，小數部分會剩下多少？':
          '上排是 '+digits[top]+'，下排是 '+digits[bottom]}</text>
      </>}
    </>}
  </svg>;
}

export function DecimalLab({lesson,active,variant=false,done,onGoal,demo}:ComponentProps<typeof Lab>) {
  const goal=variant?3:2;
  const [value,setValue]=useState(done?goal:1);
  const [subtracted,setSubtracted]=useState(done);
  const controls=useRef<HTMLDivElement>(null);
  const lastDemo=useRef(demo);
  useSmartSilkScroll(controls,active);
  const [top,bottom]=variant?pairs[value-1]:[value,0];
  const aligned=value===goal;
  const digits=variant?mixed:pure;
  function choose(n:number) {
    setValue(n);
    setSubtracted(false);
  }
  useEffect(()=>{
    if(demo===lastDemo.current) return;
    lastDemo.current=demo;
    choose(goal);
    controls.current?.closest('figure')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },[demo,goal]);
  const labels=variant?['10x − x','100x − x','100x − 10x']:['1 位','2 位','3 位'];
  const instruction=variant?'選兩行，讓小數部分完全相同。':'向右移幾位，兩排的小數才會對齊？';
  return <figure data-panel={variant?'variant':'main'} className="c3-lab">
    <DigitBoard digits={digits} top={top} bottom={bottom} intro={!active} aligned={aligned} subtract={subtracted}
      title={!active?'循環小數的數字帶':variant?'x = 0.23333…':'小數點右移 '+value+' 位　× '+10**value}/>
    <figcaption><b>1-1.3 · 圖 {variant?2:1}</b>　{!active?'每個綠框都圈出一個循環節。':variant?lesson.variationCaption:lesson.caption}</figcaption>
    <div ref={controls} className="decimal-actions" hidden={!active}>
      <div className="decimal-options" role="group" aria-label={variant?lesson.variation[1]:lesson.motion[0]}>
        {labels.map((label,i)=><button type="button" key={i} aria-pressed={value===i+1} onClick={()=>choose(i+1)}>{label}</button>)}
      </div>
      <p role="status">{subtracted?'兩排的小數部分抵消了。':aligned?'對齊了。試著消去相同的部分。':instruction}</p>
      <div className="flex items-center justify-center gap-6">
        <button type="button" className="c3-link" onClick={()=>choose(done?goal:1)}>{done?'回到原式':'回到起點'}</button>
        <button type="button" className="decimal-submit" disabled={!aligned} onClick={()=>{
          if(subtracted){setSubtracted(false);return;}
          setSubtracted(true);
          if(!done) onGoal();
        }}>{subtracted?'再看對齊':'相減看看'}</button>
      </div>
    </div>
  </figure>;
}

export function DecimalExample({step}:{step:number}) {
  const [originalAt,setOriginalAt]=useState(-1);
  const show=step>=1&&originalAt!==step;
  return <figure className="c3-sketch" data-panel="example">
    <DigitBoard digits={sixth} title="x = 0.16666…" top={2} bottom={1} aligned subtract={show} stage={step} result="x = 1/6"/>
    <figcaption><b>1-1.3 · 圖 3</b>　{!show?'上排減下排，等號兩側分別算。':step===1?'左邊是 90x，右邊剩下哪兩個整數相減？':'把等式兩邊同除以 90，再約分。'}</figcaption>
    <button type="button" className="c3-link" style={{visibility:step?'visible':'hidden'}}
      onClick={()=>setOriginalAt(show?step:-1)}>{show?'看原式':'看相減結果'}</button>
  </figure>;
}

export function DecimalComparison() {
  return <div className="decimal-comparison">
    <h3>同樣從 23 開始，循環線畫在哪裡？</h3>
    <div className="decimal-pair">
      <div><b>純循環</b><Tex math="0.\overline{23}=0.232323\ldots"/><Tex math="100x-x=23"/><Tex math="x=\dfrac{23}{99}"/></div>
      <div><b>混循環</b><Tex math="0.2\overline3=0.233333\ldots"/><Tex math="100x-10x=23-2"/><Tex math="x=\dfrac{21}{90}=\dfrac7{30}"/></div>
    </div>
    <p className="book-prose">看約分前的分母。純循環這一題是 <Tex math="100-1=99"/>，混循環這一題是 <Tex math="100-10=90"/>。循環節有幾位，就寫幾個 9。小數點後先有幾位不循環，就在 9 後面補幾個 0。</p>
  </div>;
}

export function Nines() {
  const [places,setPlaces]=useState(3);
  const [proof,setProof]=useState(false);
  const value='0.'+'9'.repeat(places), gap='0.'+'0'.repeat(places-1)+'1';
  const start=places===1?'0':'0.'+'9'.repeat(places-1);
  return <figure className="c3-sketch" data-panel="transfer">
    {proof?<DigitBoard digits={nines} title="x = 0.999…　無限循環" top={1} bottom={0} aligned subtract result="x = 1"/>:
      <svg className="decimal-board" role="img" aria-label={value+' 到 1 還差 '+gap} viewBox="0 0 440 288">
        <text x="220" y="32" fill={ink} fontSize="19">放大數線的最後一段</text>
        <text x="220" y="78" fill={blue} fontSize="24">1 − {value} = {gap}</text>
        <line x1="40" y1="152" x2="400" y2="152" stroke={ink} strokeWidth="2"/>
        {Array.from({length:11},(_,i)=><line key={i} x1={40+36*i} x2={40+36*i} y1="144" y2="160" stroke={grey} strokeWidth="2"/>)}
        <line x1="364" x2="400" y1="152" y2="152" stroke={gold} strokeWidth="5"/>
        <circle cx="364" cy="152" r="6" fill={blue}/><circle cx="400" cy="152" r="6" fill={teal}/>
        <text x="364" y="130" fontSize="19" fill={blue}>{value}</text>
        <text x="40" y="190" fontSize="17" fill={ink}>{start}</text>
        <text x="400" y="190" fontSize="20" fill={teal}>1</text>
        <text x="220" y="251" fontSize="18" fill={gold}>橙色這一格還有 {gap}</text>
      </svg>}
    <figcaption><b>1-1.3 · 圖 4</b>　{proof?'無限循環的 9 與 1 表示同一個點。':'每增加一個 9，就把最後一格放大十倍。'}</figcaption>
    <div className="decimal-actions">
      <label className="block text-sm">有限小數中 9 的個數　{places}
        <input type="range" min={1} max={5} step={1} className="w-full h-8 block accent-indigo-700" value={places}
          onChange={e=>{setPlaces(Number(e.target.value));setProof(false);}}/>
      </label>
      <button type="button" className="decimal-submit" onClick={()=>setProof(!proof)}>{proof?'回看有限小數':'用相減證明無限循環的情形'}</button>
    </div>
  </figure>;
}
