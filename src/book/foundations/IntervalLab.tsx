import { useEffect, useRef, useState, type ComponentProps } from 'react';
import type { Lab } from '../chapter3/Lab';
import { blue, fmt, gold, grey, ink, teal } from '../chapter3/drawing';
import { useSmartSilkScroll } from '../components/TextbookLayout';
import { Axis, Measure, track } from './StationLab';
import { center, dot, line } from './visuals';
import './interval.css';

type Props=ComponentProps<typeof Lab> & {
  firstLimit?:number; saveLimit?:(limit:number)=>void;
  visited?:number[]; saveVisits?:(visits:number[])=>void;
};
const X=(x:number)=>220+36*(x-20);
// Test tenths as integers, especially just outside the two limits.
const tenths=(x:number)=>Math.round(x*10)-200;

export function Band({y,left,right,includeLeft,includeRight=includeLeft,outside=false}:{
  y:number;left:number;right:number;includeLeft:boolean;includeRight?:boolean;outside?:boolean;
}) {
  return <g>
    <g className="interval-band" style={{transformOrigin:'220px 0',transform:outside?'scaleX(0)':'scaleX(1)'}}>
      {line(left,y,right,y,teal,7)}
    </g>
    {[left,right].map((x,i)=><g key={i}>
      <g className="interval-band" style={{transformOrigin:x+'px 0',transform:outside?'scaleX(1)':'scaleX(0)'}}>
        {line(x,y,i?418:22,y,teal,7)}
        <path d={'M'+(i?407:33)+' '+(y-9)+'l'+(i?12:-12)+' 9 '+(i?-12:12)+' 9'} stroke={teal} strokeWidth="4" fill="none"/>
      </g>
      <circle className="interval-dot" cx={x} cy={y} r="8" stroke={teal} strokeWidth="3.5"
        fill={(i?includeRight:includeLeft)?teal:'#fbfaf6'}/>
    </g>)}
  </g>;
}

function Length({x,setX,disabled=false,main=false}:{x:number;setX:(n:number)=>void;disabled?:boolean;main?:boolean}) {
  const name=main?'木條長度':'測試值';
  const adjust=(step:number)=>setX((Math.round(10*x)+step)/10);
  return <div className="interval-length">
    <button type="button" disabled={disabled||x<=15} onClick={()=>adjust(-1)} aria-label={name+'減少 0.1'}>−0.1</button>
    <b>{name} {fmt(x)}{main?' 公分':''}</b>
    <button type="button" disabled={disabled||x>=25} onClick={()=>adjust(1)} aria-label={name+'增加 0.1'}>+0.1</button>
    <input type="range" aria-label={name} min={15} max={25} step={0.1} value={x} disabled={disabled}
      onChange={e=>setX(Number(e.target.value))}/>
  </div>;
}

function Plank({lesson,active,done,demo,onGoal,firstLimit,saveLimit}:Props) {
  const [x,setX]=useState(done?18:firstLimit??20);
  const ref=useRef<HTMLDivElement>(null);
  const prevDemo=useRef(demo);
  useSmartSilkScroll(ref,active);
  useEffect(()=>{
    if(prevDemo.current===demo)return;
    prevDemo.current=demo;
    setX(firstLimit===18?22:18);
    ref.current?.closest('figure')?.scrollIntoView({block:'center'});
  },[demo,firstLimit]);
  const delta=tenths(x), d=Math.abs(delta);
  const valid=d===20&&x!==firstLimit;
  const difference=(delta>0?'+':'')+fmt(delta/10);
  const verdict=d<=20?'合格':'不合格';
  const status=x===firstLimit?'已記下這一端，換個方向再找找。':valid?'剛好相差 2 公分，可以記下這個界限了。':
    firstLimit===undefined?lesson.task:'已記下 '+firstLimit+' 公分。另一邊相差 2 公分的位置在哪裡？';
  return <figure data-panel="main" className="interval-figure">
    <svg viewBox="0 0 440 264" role="img" aria-label={'訂購 20 公分，木條長 '+fmt(x)+' 公分。'+(active?
      '長度差 '+difference+'，相差 '+d/10+' 公分，'+verdict+(done?'。合格區間 [18,22]':''):'')}
      {...(active?track(150,250,n=>setX(n/10)):{})}>
      <defs>
        <linearGradient id="plank-wood" x2="0" y2="1">
          <stop stopColor="#fde3ae"/><stop offset="1" stopColor="#e6ab61"/>
        </linearGradient>
        <clipPath id="plank-end"><rect x="14" y="49" width={X(x)-14} height="36"/></clipPath>
      </defs>
      {center(25,'訂購 20 公分',ink,19)}
      <g clipPath="url(#plank-end)">
        <rect x="9" y="49" width="404" height="36" fill="url(#plank-wood)"/>
        <path d="M6 56Q102 52 145 61T300 58T430 57M0 75Q42 76 84 67T207 72T420 66M-1 81Q72 81 92 75T174 79T422 77" stroke="#be762a" strokeWidth="1.6" opacity=".55" fill="none"/>
        <ellipse cx="106" cy="68" rx="16" ry="3" fill="#a96126" opacity=".45"/>
      </g>
      {line(14,49,X(x),49,gold)}{line(14,85,X(x),85,gold)}
      {line(220,33,220,149,ink,1.7,true)}
      {line(X(x),48,X(x),86,blue,4)}{line(X(x),89,X(x),139,blue,1.5,true)}
      <path d={'M'+X(x)+' 141l-7 -10h14Z'} fill={blue}/>
      <Axis min={15} max={25} y={153}/>
      {done?<Band y={153} left={X(18)} right={X(22)} includeLeft/>:firstLimit!==undefined&&dot(X(firstLimit),153,teal)}
      {active?<g>
        <Measure from={220} to={X(x)} y={109}/>
        {center(218,'長度差　'+fmt(x)+' − 20 = '+difference,blue,19)}
        {center(251,'|'+fmt(x)+' − 20| = '+d/10+'　'+verdict,d<=20?teal:gold,22)}
      </g>:center(230,'先預測，再拖動木條右端。',grey,19)}
    </svg>
    <figcaption><b>1-2.2 · 圖 1</b>　{lesson.caption}</figcaption>
    <div ref={ref} hidden={!active} className="interval-controls">
      {done&&<button type="button" className="c3-link" onClick={()=>setX(18)}>回到 18</button>}
      <Length main x={x} setX={setX} disabled={!active}/>
      <div className="interval-record">
        <span aria-live="polite">{done?'18 ≤ x ≤ 22':firstLimit===undefined?'還沒記下界限':'已記下 '+firstLimit}　·　<span style={{color:d<=20?teal:gold}}>{verdict}</span></span>
        {!done&&<button type="button" className="interval-confirm" disabled={!valid}
          onClick={()=>firstLimit===undefined?saveLimit?.(x):onGoal()}>記下界限</button>}
      </div>
      {!done&&<p role="status">{status}</p>}
    </div>
  </figure>;
}

const modes=[
  {word:'不到',sign:'<',outside:false,closed:false},
  {word:'最多',sign:'≤',outside:false,closed:true},
  {word:'超過',sign:'>',outside:true,closed:false},
  {word:'至少',sign:'≥',outside:true,closed:true},
];

function Comparison({lesson,done,demo,onGoal,visited,saveVisits}:Props) {
  const [x,setX]=useState(18);
  const [index,setIndex]=useState(visited?.[visited.length-1]??lesson.variation[4]-1);
  const ref=useRef<HTMLDivElement>(null);
  const prevDemo=useRef(demo);
  const seen=visited??[lesson.variation[4]-1];
  function choose(i:number){
    setIndex(i);
    if(done||seen.includes(i))return;
    const next=[...seen,i];
    saveVisits?.(next);
    if(next.length===modes.length)onGoal();
  }
  useEffect(()=>{
    if(prevDemo.current===demo)return;
    prevDemo.current=demo;
    const next=modes.findIndex((_,i)=>!seen.includes(i));
    if(next!==-1)choose(next);
    ref.current?.closest('figure')?.scrollIntoView({block:'center'});
  },[demo,choose,seen]);
  const {word,sign,outside,closed}=modes[index];
  const d=Math.abs(tenths(x));
  const matches=d===20?closed:outside?d>20:d<20;
  const statement='|x − 20| '+sign+' 2';
  const left=closed?'[':'(',right=closed?']':')',less=closed?'≤':'<';
  const interval=outside?'(−∞, 18'+right+' ∪ '+left+'22, ∞)':left+'18, 22'+right;
  const solution=outside?'x '+less+' 18 或 x '+sign+' 22':'18 '+sign+' x '+sign+' 22';
  const result='x = '+fmt(x)+'，距離 '+d/10+'，'+(matches?'符合':'不符合');
  return <figure data-panel="variant" className="interval-figure">
    <div ref={ref} className="interval-modes" role="group" aria-label="距離條件">
      {modes.map(({sign,word},i)=><button key={sign} type="button" aria-pressed={i===index} onClick={()=>choose(i)}
        data-seen={done||seen.includes(i)}><strong>{sign}</strong>{word}</button>)}
    </div>
    <svg role="img" aria-label={statement+'。'+solution+'。'+interval+'。'+result} viewBox="0 0 440 277"
      {...track(150,250,n=>setX(n/10))}>
      {center(37,statement,ink,24)}
      {center(76,result,matches?teal:gold,20)}
      {line(220,92,220,138,grey,1.5,true)}
      <Measure from={220} to={X(x)} y={105} color={blue}/>
      <path d={'M'+X(x)+' 125l-8 -13h16Z'} fill={blue}/>
      <Axis min={15} max={25} y={139}/>
      <Band left={X(18)} right={X(22)} y={139} includeLeft={closed} outside={outside}/>
      {center(205,solution,ink,22)}
      {center(237,interval,teal,23)}
      {center(269,(outside?'取左右兩側':'取中間')+'　·　'+(closed?'實心，含端點':'空心，不含端點'),grey,17)}
    </svg>
    <figcaption><b>1-2.2 · 圖 2</b>　{lesson.variationCaption}</figcaption>
    <div className="interval-controls">
      <Length x={x} setX={setX}/>
      <div className="interval-presets" role="group" aria-label="直接移到測試點">
        {[17,18,20,22,23].map(n=><button key={n} type="button" aria-pressed={n===x} onClick={()=>setX(n)}>{n}</button>)}
      </div>
      <p aria-live="polite">代入 {fmt(x)}，{d/10} {sign} 2 {matches?'成立':'不成立'}。<br/>
        {done?(d===20?'剛好在界限上，「'+word+'」'+(closed?'包含':'排除')+'這一點。':
          '這一點在'+(d<20?'中間':'外側')+'。只加上或拿掉等號，結果會變嗎？'):
          '還可以試試「'+modes.filter((_,i)=>!seen.includes(i)).map(m=>m.word).join('、')+'」。'}</p>
    </div>
  </figure>;
}

export function IntervalLab(props:Props) {
  return props.variant?<Comparison {...props}/>:<Plank {...props}/>;
}
