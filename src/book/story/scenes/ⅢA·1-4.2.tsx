import { useId, useRef } from 'react';
import type { LabProps } from '../../chapter3/Lab';
import { Tex } from '../../components/MathFormula';
import { useSmartSilkScroll } from '../../components/TextbookLayout';
import { blue, orange, green, ink, line, dot, label, seq, fmt, portion, useStage } from '../Stage';
import './lamp.css';

const rad=Math.PI/180;
const peak=Math.atan2(3,4)/rad;
const x=(t:number)=>80+1.6*t;
const a=(t:number)=>3*Math.sin(t*rad);
const b=(t:number,shift=0)=>4*Math.cos((t-shift)*rad);
const sum=(t:number)=>a(t)+b(t);
const mint='#95f1d9', gold='#ffda83', night='#183049';

function trace(y:(t:number)=>number,color:string,draw=1,from=0,width=3.5){
  const points=seq(181).map(i=>{
    const t=from+(180-from)*i/180;
    return x(t)+','+y(t);
  });
  return <polyline fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
    pathLength="1" strokeDasharray={draw+' 1'} points={points.join(' ')}/>;
}

// The lamp marks the maximum. Its beam is decoration, never another measurement.
function Lamp({cx,cy,top,floor}:{cx:number;cy:number;top:number;floor:number}){
  const id=useId();
  return <g transform={'translate('+cx+' '+cy+')'}>
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#ffda80" stopOpacity=".46"/>
        <stop offset="1" stopColor="#ffefc9" stopOpacity=".03"/>
      </linearGradient>
    </defs>
    {line(0,top-cy,0,-6,'#dfcea9',2)}
    <path d={'M-6 3L-34 '+(floor-cy)+'H34L6 3Z'} fill={'url(#'+id+')'}/>
    <ellipse cy={floor-cy} rx="34" ry="3" fill={gold} opacity=".24"/>
    <circle r="18" fill={gold} opacity=".12"/>
    <circle cy="3" r="6.5" fill="#fff3c6"/>
    <path d="M-6 -8H6L12 1Q0 4 -12 1Z" fill={gold} stroke={night} strokeWidth="1"/>
  </g>;
}

function Grip({cx,cy,matched}:{cx:number;cy:number;matched:boolean}){
  return <g transform={'translate('+cx+' '+cy+')'} data-grip="">
    <circle r="20" fill={matched?green:orange} opacity=".12"/>
    {dot(0,0,matched?green:orange,14)}
    <path d={matched?'M-6 0L-2 4L6 -5':'M-3 -4L-7 0L-3 4 M3 -4L7 0L3 4'} stroke="white"
      strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </g>;
}

function topAngle(shift:number){
  // 3 sin x + 4 cos(x-s) = (3+4 sin s) sin x + 4 cos s cos x.
  return Math.atan2(3+4*Math.sin(shift*rad),4*Math.cos(shift*rad))/rad;
}

function Motors({shift,p,ready,done}:{shift:number;p:number;ready:boolean;done:boolean}){
  const aligned=shift===90;
  const first=(t:number)=>65-9*a(t),second=(t:number)=>157-9*b(t,shift);
  const height=(t:number)=>307-10*(a(t)+b(t,shift));
  // First pause on the orange crest. Follow the same instant in all three rows to the true peak.
  const travel=portion(p,.32,.8);
  const top=topAngle(shift)*travel*travel*(3-2*travel);
  const h=8+a(top)+b(top,shift);
  const mark=portion(p,0,.14),add=portion(p,.32,.96);
  const hint=p===0?'先看前半圈。上下對齊是同一時刻。':
    p<.32?'橘波先到頂，燈高 8 + 0 + 4 = 12 公尺。':
    !ready?'藍波升高，燈也跟著升高。':
    aligned?'同時到頂！8 + 3 + 4 = 15 公尺':
    done&&!shift?'原來最高時，8 + 1.8 + 3.2 = 13 公尺':
    '拖橘點到藍點正下方，能升到 15 公尺嗎？';
  return <>
    {label(200,30,hint,ink,18)}
    <g transform="translate(0 32)">
    {line(x(0),65,x(180),65,'#c3cfea',1.2,true)}
    {line(x(0),157,x(180),157,'#edcdbb',1.2,true)}
    {label(39,52,p?'藍':'藍 +3',blue,18)}
    {label(39,141,p?'橘':'橘 +4',orange,18)}
    {trace(first,blue)}{trace(second,orange)}
    {dot(x(90),first(90),blue,7)}
    {!ready&&dot(x(shift),second(shift),orange,7)}
    <g opacity={mark}>
      {line(x(top),first(top),x(top),first(top)+mark*(204-first(top)),'#638984',2,true)}
      {dot(x(top),first(top),blue,6)}
      {dot(x(top),second(top),orange,6)}
      {label(39,78,'+'+fmt(a(top),2),blue,18)}
      {label(39,168,'+'+fmt(b(top,shift),2),orange,18)}
    </g>
    {ready&&<>
      {!aligned&&<>
        {line(x(90),49,x(90),114,blue,1.6,true)}
        <circle cx={x(90)} cy={121} r="12" fill="#ebefff" stroke={blue} strokeDasharray="4 3" strokeWidth="2"/>
        {shift<55&&<g className="lamp-cue">
          <path d={'M'+(x(shift)+24)+' 106H211l-6 -5m6 5l-6 5'} stroke={orange} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </g>}
      </>}
      <Grip cx={x(shift)} cy={121} matched={aligned}/>
    </>}
    <rect x="0" y="204" width="400" height="174" fill={night}/>
    {label(39,235,ready?(shift===0?'原來':aligned?'對齊':'調整'):'燈高','#e1edf7',18)}
    {line(x(0),307,x(180),307,'#597187',1.2,true)}
    {label(41,313,'8 m','#d0deeb',17)}
    {[0,90,180].map(t=><g key={t}>{label(x(t),368,t+'°','#dde8ef',17)}</g>)}
    {add>0&&trace(height,mint,add)}
    {p===0&&label(223,276,'最高 ？',gold,22)}
    <g opacity={mark}>
      <Lamp cx={x(top)} cy={height(top)} top={204} floor={331}/>
      {label(317,235,(travel<1?'現在 ':'最高 ')+(travel===0||travel===1&&(shift===0||aligned)?'':'≈ ')+fmt(h)+' m',gold,19)}
    </g>
    </g>
  </>;
}

// In [0°,180°] the original path rises to one peak and then decreases.
function Curtain({start,p,ready,answer}:{start:number;p:number;ready:boolean;answer:boolean}){
  const best=Math.max(start,peak);
  const y=(t:number)=>161-15*sum(t);
  const cut=x(start),excluded=start>peak;
  const drape=useId();
  return <>
    <rect width="400" height="292" fill={night}/>
    <defs>
      <pattern id={drape} width="26" height="16" patternUnits="userSpaceOnUse">
        <path d="M0 0H26V16H0Z" fill="#687299"/>
        <path d="M0 0H7V16H0Z" fill="#444c76"/>
        <path d="M10 0H15V16H10Z" fill="#8795b5"/>
      </pattern>
    </defs>
    {label(104,33,'開燈 '+start+'° → 180°','#edf3fc',18)}
    {answer&&label(306,33,'最高約 '+fmt(8+sum(best))+' m',gold,18)}
    {[0,5].map(h=><g key={h}>
      {line(x(0),161-15*h,x(180),161-15*h,'#607389',1.3,true)}
      {label(37,168-15*h,(h+8)+' m','#d0deeb',17)}
    </g>)}
    {trace(y,'#afc0d2',1,0,2)}
    {trace(y,mint,portion(p,0,.68),start,4)}
    {excluded&&<circle cx={x(peak)} cy={y(peak)} r="7" stroke="white" strokeWidth="2" fill="none"/>}
    <rect x={x(0)} y="52" width={cut-x(0)} height="198" fill={'url(#'+drape+')'} opacity=".62"/>
    <g opacity={portion(p,.65,1)}>
      <Lamp cx={x(best)} cy={y(best)} top={52} floor={250}/>
    </g>
    {line(x(0),52,x(180),52,'#e3c9a2',3)}
    {line(cut,52,cut,250,gold,2.4)}
    {ready&&<>
      {start<90&&<g className="lamp-cue">
        <path d={'M'+(cut+21)+' 224H220l-7 -5m7 5l-7 5'} stroke={gold} fill="none" strokeWidth="2.6" strokeLinecap="round"/>
      </g>}
      {line(x(90),238,x(90),256,'#d1dce7',1.5)}
      <Grip cx={cut} cy={224} matched={start===90}/>
    </>}
    {[0,90,180].map(t=><g key={t}>{label(x(t),279,t+'°',t===90?gold:'#dde8ef',18)}</g>)}
  </>;
}

function WhyFive(){
  return <details className="c3-notes lamp-proof">
    <summary>為什麼原來只能升高 5 公尺？</summary>
    <p>把 3 和 4 當成直角三角形的兩股，斜邊就是 5。</p>
    <div>
      <svg viewBox="0 0 133 133" role="graphics-symbol" aria-label="角 φ 的鄰邊長 3，對邊長 4，斜邊長 5">
        <path d="M24 108H96V12Z" fill="#e5eff9" stroke={green} strokeWidth="2.5"/>
        {line(24,108,96,108,blue,3)}{line(96,108,96,12,orange,3)}
        <path d="M85 108V97H96 M48 108A24 24 0 0 0 38.4 88.8" stroke={ink} strokeWidth="1.6" fill="none"/>
        {label(60,128,3,blue,19)}{label(112,68,4,orange,19)}{label(47,55,5,green,19)}
        {label(56,97,'φ',ink,18)}
      </svg>
      <div>
        <Tex math="\cos\phi=\dfrac35"/><br/>
        <Tex math="\sin\phi=\dfrac45"/>
      </div>
    </div>
    <p>把 5 提出來，括號裡剛好是正弦的和角公式。</p>
    <Tex math="3\sin x+4\cos x"/><br/>
    <Tex math="=5(\tfrac35\sin x+\tfrac45\cos x)"/><br/>
    <Tex math="=5\sin(x+\phi)"/>
    <p>當 <Tex math="x+\phi=90^\circ"/> 時，正弦達到最大值 1，燈就比中線高 5 公尺。</p>
    <p>此時 <Tex math="\sin x=\cos\phi=3/5"/>，所以藍波升高 <Tex math="3\times3/5=1.8"/> 公尺。剩下的 <Tex math="5-1.8=3.2"/> 公尺來自橘波。</p>
  </details>;
}

export default function StageLight(props:LabProps){
  const {active,done,variant,answered,code,snapshot}=props;
  // Before direct dragging, a single number in figure 1 meant a time, not a phase shift.
  const initial=variant?[0]:[0,1],goal=variant?[90]:[90,1];
  const saved=!variant&&snapshot?.length===1?initial:snapshot;
  const {ref,p,ready,values:[v],move,replay,restore}=useStage({...props,snapshot:saved},initial,goal,variant?950:2800);
  const captionRef=useRef<HTMLElement>(null);
  useSmartSilkScroll(captionRef,active);
  const max=variant?150:90,step=variant?15:5,height=variant?292:410;
  const peakAt=topAngle(v);
  const lift=Math.hypot(3+4*Math.sin(v*rad),4*Math.cos(v*rad));
  const best=Math.max(v,peak);
  const description=variant?
    '允許範圍從 '+v+'° 到 180°，'+(v>peak?'原峰已被遮住':'原峰仍在範圍內')+
      (answered?'，最高約 '+fmt(8+sum(best))+' 公尺':''):
    !ready?'圖中橫軸是轉角 x，藍波在 90° 到頂，橘波在 0° 到頂。':
    '橘波右移 '+v+'°，在 '+fmt(peakAt)+'° 兩個位移為 '+fmt(a(peakAt))+' 和 '+fmt(b(peakAt,v))+
      ' 公尺，燈最高約 '+fmt(8+lift)+' 公尺';
  const hint=!done?(v>90?'拉回一點，讓幕邊停在 90°。':'把幕布拉到 90°，看哪一段還亮著。'):
    v>peak?'原來的峰被遮住了。燈從哪裡開始下降？':'看得見原來的峰，燈就能升到 13 公尺。';
  const motor=v===90?'4\\sin x':v?'4\\cos(x-'+v+'^\\circ)':'4\\cos x';
  function change(n:number){
    move(variant?[n]:[n,1],n===90);
  }
  return <figure className="c3-lab story-stage lamp-score" data-panel={variant?'variant':'main'} data-ready={ready}>
    <svg ref={ref} role="img" aria-label={description} viewBox={'0 0 400 '+height}>
      {variant?<Curtain start={v} p={p} ready={ready} answer={!!answered}/>:<Motors shift={v} p={p} ready={ready} done={done}/>}
    </svg>
    <fieldset disabled={!ready} hidden={!active} style={{aspectRatio:'400 / '+height}}>
      <input type="range" aria-label={variant?'移動幕布，改變起點':'拖動橘波，讓兩峰對齊'}
        aria-valuetext={description} min="0" max={max} step={step} value={v}
        style={{top:100*(variant?224:153)/height+'%',width:'calc('+(x(max)-x(0))/4+'% + 44px)'}}
        onChange={e=>change(e.target.valueAsNumber)}/>
    </fieldset>
    <figcaption ref={captionRef}><b>{code} · 圖 {variant?2:1}</b>　{variant?'亮線是允許的路徑。':<span><Tex math={'h=8+3\\sin x+'+motor}/></span>}</figcaption>
    {active&&<div className="story-tools">
      {variant?<div role="status" className="story-hint">{ready?hint:'從左往右看，找找原來的峰。'}</div>:
        <span role="status" className="sr-only">{ready&&!done?props.lesson.task:''}</span>}
      <div className="story-nav">
        {done&&<button type="button" disabled={!ready} onClick={v===90?()=>change(0):restore}>
          {variant?v===90?'拉開幕布':'拉到 90°':v===90?'看原來的吊燈':'再讓兩峰對齊'}
        </button>}
        <button type="button" disabled={!ready} onClick={replay}>重播</button>
      </div>
    </div>}
    {!variant&&done&&<WhyFive/>}
  </figure>;
}
