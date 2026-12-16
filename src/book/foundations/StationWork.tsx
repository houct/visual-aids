import { useState } from 'react';
import { blue, fmt, gold, ink, label, teal } from '../chapter3/drawing';
import { blanksOf, type Exercise } from '../chapter3/types';
import { Text } from '../chapter3/Text';
import { InlineMathPad } from '../components/InlineMathPad';
import { Tex } from '../components/MathFormula';
import { SubReveal } from '../components/TextbookLayout';
import { Axis, Measure, track } from './StationLab';
import { stationFeedback } from './stationFeedback';
import { center, dot, line } from './visuals';

export function DistanceRule() {
  return <div className="station-rule">
    <div className="station-definition">
      <Tex math="|t|=\begin{cases}t,&t\ge 0\\-t,&t<0\end{cases}"/>
      <p>若 <Tex math="t=-4"/>，取相反數就得到 <Tex math="-t=-(-4)=4"/>。因此 <Tex math="|-4|=|4|=4"/>，而 <Tex math="|0|=0"/>。</p>
    </div>
    <table>
      <caption>哪些位置滿足 <Tex math="|x-a|=r"/>？</caption>
      <thead><tr><th>右邊的數</th><th>解的個數</th><th>位置</th></tr></thead>
      <tbody>
        <tr><th scope="row"><Tex math="r>0"/></th><td>兩解</td><td><Tex math="a-r"/> 和 <Tex math="a+r"/></td></tr>
        <tr><th scope="row"><Tex math="r=0"/></th><td>一解</td><td>中心 <Tex math="a"/></td></tr>
        <tr><th scope="row"><Tex math="r<0"/></th><td>無解</td><td>距離無法為負</td></tr>
      </tbody>
    </table>
  </div>;
}

type Props={
  exercise:Exercise; complete:number; teacher:boolean;
  advance:(n:number)=>void; missed:()=>void;
};
export function StationWork({exercise,complete,teacher,advance,missed}:Props) {
  const blanks=blanksOf(exercise);
  const answers=blanks.map(b=>Number(b[1]));
  const step=teacher?answers.length:complete;
  const [retry,setRetry]=useState<{index:number;message:string}|null>(null);
  const slots=blanks.map(([name,n,hint],i)=>{
    if(i>step)return <span key={i} className="station-pending">{name}</span>;
    return <InlineMathPad key={i} answers={[String(n)]} display={<Tex math={String(n)}/>} solved={step>i}
      numberCheck={{label:name,check:v=>stationFeedback(v,answers,i,hint)}}
      onSolved={()=>advance(i+1)} onWrong={message=>{setRetry({index:i,message:message??hint});missed();}}/>;
  });
  const hasCenter=slots.length===3;
  return <div className="space-y-3">
    {hasCenter&&<div className="station-center">中心　a = {slots[0]}</div>}
    {slots.length===1?slots[0]:<SubReveal visible={!hasCenter||step>0} className="station-pair" pause={300}>
      {slots.slice(-2).map((slot,i)=><div key={i}>
        <span style={{visibility:step>slots.length-2+i?'visible':'hidden'}}>{i===0?'較小的解':'較大的解'}</span>{slot}
      </div>)}
    </SubReveal>}
    {retry?.index===step&&<p role="status" className="text-base leading-relaxed text-amber-900">{retry.message}</p>}
    <SubReveal visible={step===answers.length} className="c3-solution"><Text s={exercise[2]}/></SubReveal>
  </div>;
}

export function StationExample({step}:{step:number}) {
  const [originalAt,setOriginalAt]=useState(-1);
  const stage=step===originalAt?0:step;
  const X=(x:number)=>40+30*(x+9);
  const note=['哪個 x 會讓 x + 3 等於 0？','從 −3 向左量 5 格。','回到 −3，向右量同樣的距離。','左右各 5 格。兩個解都符合原式。'][stage];
  return <figure className="c3-sketch station-figure" data-panel="example">
    <svg role="img" aria-label={['|x + 3| = 5','中心 −3','中心 −3，較小的解 −8','中心 −3，兩解 −8 和 2'][stage]+'。'+note} viewBox="0 0 440 264">
      {center(30,stage===0?'|x + 3| = 5':'|x − (−3)| = 5',ink,23)}
      <Axis min={-9} max={3} y={141}/>
      {stage>=1&&<g>
        {label(X(-3),73,'中心 −3',blue,19)}
        {line(X(-3),83,X(-3),141,blue,2,true)}
        {dot(X(-3),141,blue)}
      </g>}
      {[[-8,2],[2,3]].map(([x,s])=>stage>=s&&<g key={x} className="station-mark">
        <Measure from={X(-3)} to={X(x)} y={111}/>
        {label((X(-3)+X(x))/2,99,'5',gold,18)}
        {dot(X(x),141,teal)}
        {label(X(x),201,fmt(x),teal,21)}
      </g>)}
      {center(242,['先找中心','x + 3 = 0','−3 − 5 = −8','−3 − 5 = −8　　−3 + 5 = 2'][stage],stage===3?teal:ink,20)}
    </svg>
    <figcaption><b>1-2.1 · 圖 3</b>　{note}</figcaption>
    <button type="button" className="c3-link" style={{visibility:step?'visible':'hidden'}} onClick={()=>setOriginalAt(stage?step:-1)}>
      {stage?'看原數線':'看已找到的位置'}
    </button>
  </figure>;
}

function Tower({x,color}:{x:number;color:string}){
  return <g transform={'translate('+x+' 137)'} stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none">
    <path d="M-11 0L0 -42 11 0M-7 -14l12 -7M7 -14l-12 -7"/>
    <circle cy="-42" r="3" fill={color}/>
    <path d="M-7 -48q-6 6 0 12m14 0q6 -6 0 -12M-12 -53q-11 11 0 22m24 0q11 -11 0 -22"/>
  </g>;
}

export function EqualTowers() {
  const [x,setX]=useState(1);
  const X=(n:number)=>40+(n+6)*360/14;
  const left=Math.abs(x+4),right=Math.abs(x-6);
  const result=left===right?'兩邊一樣遠':x<=-4||x>=6?'兩段距離相差 10 公里':left<right?'比較靠近左塔':'比較靠近右塔';
  return <figure data-panel="transfer" className="c3-sketch station-figure">
    <svg role="img" viewBox="0 0 440 309" aria-label={'位置 '+fmt(x)+'，離左塔 '+left+' 公里，離右塔 '+right+' 公里。'+result+'。'}
      {...track(-6,8,setX)}>
      {center(26,'接收器位置　x = '+fmt(x),ink,20)}
      {label(X(-4),62,'左塔 −4',blue,18)}{label(X(6),62,'右塔 6',gold,18)}
      <Tower x={X(-4)} color={blue}/><Tower x={X(6)} color={gold}/>
      <Axis min={-6} max={8} y={141}/>
      {line(X(x),177,X(x),233,teal,1.5,true)}
      {dot(X(x),141,teal)}
      <Measure from={X(-4)} to={X(x)} y={199} color={blue}/>
      <Measure from={X(6)} to={X(x)} y={229} color={gold}/>
      {label(112,269,'離左塔 '+left+' 公里',blue,18)}
      {label(328,269,'離右塔 '+right+' 公里',gold,18)}
      {center(302,result,left===right?teal:ink,19)}
    </svg>
    <figcaption><b>1-2.1 · 圖 4</b>　藍線和橙線分別量出接收器到兩座塔的距離。每格 1 公里。</figcaption>
    <div className="station-controls">
      <div className="station-row">
        <label htmlFor="tower-position">接收器　x = {fmt(x)}</label>
        <button className="c3-link" onClick={()=>setX(x===1?-6:1)}>{x===1?'移到左塔外':'回到等距點'}</button>
      </div>
      <input id="tower-position" type="range" min={-6} max={8} step="1" value={x} onChange={e=>setX(Number(e.target.value))}/>
      <p role="status">{x<=-4||x>=6?'到較遠的塔，還得多走兩塔之間的 10 公里。':x===1?'兩段距離都是 5 公里，接收器正在中點。':'往較遠的塔移動，能讓兩段距離一樣長嗎？'}</p>
    </div>
  </figure>;
}
