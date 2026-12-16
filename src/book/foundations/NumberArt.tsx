import { useState } from 'react';
import { compareDecimals, divisionSteps } from './DecimalArt';
import { blue, gold, grey, ink, label, rose, teal, fmt, view } from '../chapter3/drawing';
import { box, center, dot, line, seq, stage } from './visuals';

const scale = (i:number, n=10) => 40+360*i/n;
function ruler(n:number, tick:(i:number)=>string) {
  return <g>
    {line(28,163,412,163,ink)}
    {seq(n+1).map(i=><g key={i}>
      {line(scale(i,n),153,scale(i,n),174,ink,1.5)}
      {label(scale(i,n),197,tick(i),grey,14)}
    </g>)}
  </g>;
}

export function landingDiagram(solved:boolean) {
  const end=scale(7);
  const result=solved?'−2.3':'？';
  return view(<>
    {center(30,'從 −3 往右走 7 格',ink,21)}
    {line(scale(0),78,end,78,blue,3)}
    <path d={'M'+(end-12)+' 70 l12 8 -12 8'} fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round"/>
    {seq(7).map(i=><g key={i}>
      {label(scale(i+.5),117,String(i+1),blue,21)}
      <path d={'M'+scale(i)+' 159 q18 -54 36 0'} fill="none" stroke={blue} strokeWidth="3"/>
    </g>)}
    {line(24,166,416,166,ink,3)}
    {seq(11).map(i=><g key={i}>{line(scale(i),157,scale(i),177,ink,2)}</g>)}
    {dot(scale(0),166,gold)}{dot(end,166,solved?teal:blue)}
    {label(scale(0),208,'−3',gold,25)}
    {label(scale(2),208,'−2.8',grey,21)}
    {label(scale(5),208,'−2.5',grey,21)}
    {label(end,208,result,solved?teal:blue,25)}
    {label(scale(10),208,'−2',ink,25)}
    {center(269,'−3 + 7 × 0.1 = '+result,solved?teal:ink,24)}
  </>,solved?'往右走 0.7，停在 −2.3。':'每條弧線跨一格。');
}


// Use whole ticks so the two scales share the same endpoints, including trailing zeroes.
function decimal(ticks:number, places:number) {
  return (ticks/10**places).toFixed(places).replace('-','−');
}

function magnifiedRuler(left:number, places:number, v:number) {
  const start=scale(3), end=scale(4);
  return <>
    <path d={`M${start} 73 H${end} L400 163 H40 Z`} fill={teal} fillOpacity=".08"/>
    {line(start,73,40,163,teal,1.5,true)}{line(end,73,400,163,teal,1.5,true)}
    {line(40,73,400,73,grey,1.6)}
    {seq(11).map(i=><g key={i}>{line(scale(i),67,scale(i),79,grey,1.4)}</g>)}
    {line(start,73,end,73,teal,5)}
    {label(start-6,61,decimal(left,places-1),gold,17,'end')}
    {label(end+6,61,decimal(left+1,places-1),teal,17,'start')}
    {dot(start,73,gold)}{dot(end,73,teal)}
    {label(188,122,'十等分',teal,17)}
    {ruler(10,()=> '')}
    {line(40,163,scale(v),163,blue,4)}
    {dot(40,163,gold)}{dot(400,163,teal)}{dot(scale(v),163,blue)}
    {label(40,199,decimal(left*10,places),gold,19)}
    {label(400,199,decimal(left*10+10,places),teal,19)}
  </>;
}

function hundredths(v:number, answered:boolean) {
  const position=decimal(-170+v,2);
  const relation=v<8?'＜':v>8?'＞':'＝';
  const comparison=position+' '+relation+' −1.62';
  const walked='往東走了 '+v*10+' 公尺';
  const scene=stage('放大路牌右邊的一格（100 公尺）',<>
    {magnifiedRuler(-17,2,v)}
    {answered && <>
      <circle cx={scale(8)} cy="163" r="11" stroke={gold} strokeWidth="2.5" fill="none"/>
      {label(scale(8),199,'−1.62',gold,17)}
    </>}
    {center(238,answered?comparison:walked,blue,21)}
  </>,answered?'−1.70 + '+v+' × 0.01 = '+position:'100 公尺 ÷ 10 = 10 公尺',
    answered?`藍點在第 ${v} 格，${comparison}。`:`從 −1.70 公里出發，每格 10 公尺，${walked}。`);
  return {...scene,readInFigure:true};
}

export function Thousandths() {
  const [v,setV]=useState(5);
  const position=decimal(-1710+v,3);
  const inside=v>0 && v<10;
  const relation=inside?'−1.710 ＜ '+position+' ＜ −1.700':v===0?'−1.710 ＝ −1.71':'−1.700 ＝ −1.70';
  const reading=inside?'在兩端之間':v===0?'與左端點重合':'與右端點重合';
  return <figure className="c3-sketch" data-panel="transfer">
    <svg role="img" aria-label={position+'，'+reading} viewBox="0 0 440 300">
      {center(28,'放大路牌左邊的一格',ink,20)}
      {magnifiedRuler(-171,3,v)}
      {center(238,relation,blue,21)}
      {center(278,reading,inside?teal:gold,18)}
    </svg>
    <figcaption><b>1-1.1 · 圖 4</b>　每小格是 0.01 ÷ 10 ＝ 0.001 公里。</figcaption>
    <div className="c3-instrument">
      <div className="flex justify-between items-center text-sm font-semibold">
        <span>從左端往右走 <output className="text-indigo-700">{v}</output> 小格</span>
        <button type="button" className="c3-link" onClick={()=>setV(v===5?10:5)}>
          {v===5?'試試右端點':'回到中點'}
        </button>
      </div>
      <input type="range" min={0} max={10} value={v} className="w-full block cursor-pointer h-8 accent-indigo-700"
        aria-label="從左端往右走的小格數" aria-valuetext={v+' 小格，'+position+'，'+reading}
        onChange={e=>setV(Number(e.target.value))}/>
    </div>
  </figure>;
}

function trail(v:number, show:boolean) {
  const tick=(i:number)=>decimal(-20+i,1);
  const x=scale(v);
  const position=tick(v);
  const equation=`${tick(0)} + ${v} × 0.1 = ${position}`;

  const signposts=[3,6];
  const marker=Math.min(381,Math.max(59,x));
  const sign=signposts.includes(v)?`，到達 ${position} 公里的路牌`:'';
  const description=`你在 ${position} 公里處${sign}。兩塊路牌分別在 −1.7 和 −1.4 公里處，山屋在東邊的原點。`;
  const scene=stage('步道位置（公里）',<>
    {label(20,30,'← 西',grey,15,'start')}{label(420,30,'往東回山屋 →',teal,15,'end')}
    <g strokeLinejoin="round">
      <path d="M30 153L96 108L128 127L219 77L274 109L299 94L410 153Z" fill="#dce8e6"/>
      <path d="M186 96L219 77L249 95L230 92L222 101L210 91Z" fill="#fffefb"/>
      <path d="M28 155Q98 107 191 137T338 130L410 155Z" fill="#bed9cc"/>
      {[65,88,317,336,365,383].map((u,i)=><path key={u} transform={`translate(${u} 154) scale(${i%2 ? .7 : 1})`}
        fill={teal} opacity=".7" d="M0 -44L-10 -23H-5L-15 -6H-2V0H2V-6H15L5 -23H10Z"/>)}
    </g>
    {ruler(10,tick)}
    {line(x,81,x,163,blue,1.6,true)}
    {signposts.map(i=><g key={i} transform={`translate(${scale(i)} 0)`}>
      {line(0,120,0,163,gold,3)}
      <path d="M-34 103H26L38 117L26 131H-34Z" fill="#fff8eb" stroke={gold} strokeWidth="1.8"/>
      {label(0,123,tick(i),gold,16)}
      <circle cx="0" cy="163" r={v===i?10:6} fill="#fff8eb" stroke={gold} strokeWidth="2.5"/>
    </g>)}
    {v>0 && line(40,163,x,163,blue,3)}
    <rect x={marker-51} y="45" width="102" height="30" rx="15" fill={blue}/>
    <path d={`M${x-6} 73 h12 l-6 8 Z`} fill={blue}/>
    <text x={marker} y="66" fill="white" fontWeight="700" fontSize="16" textAnchor="middle">你在 {position}</text>
    {dot(x,163,blue)}
    {center(234,`離山屋還有 ${2000-100*v} 公尺`,blue,16)}
  </>,equation,sign?`到達 ${position} 公里的路牌。`:`從起點往東走了 ${100*v} 公尺。`,show);
  return show?scene:{...scene,read:description};
}

export function numberArt(code:string,v:number,alt:boolean,show:boolean,answered=false) {
  switch(code){
    case '1-1.1': return alt?hundredths(v,answered):trail(v,show);
    case '1-1.2': return alt?compareDecimals(v):divisionSteps(v);
    default: {
      const i=alt?4-v:v, p=3*i-2;
      return stage(alt?'從 B 往左走':'從 A 往右走',<>
        {ruler(4,j=>fmt(j*3-2))}
        {seq(4).map(j=><g key={j}>
          {box(scale(j,4),99,90,32,(alt?j>=i:j<i)?gold:grey,(alt?j>=i:j<i) ? .45 : .07)}
          {label(scale(j,4)+45,121,'3')}
        </g>)}
        {label(40,221,'A',blue)}{label(400,221,'B',blue)}
        {dot(scale(i,4),163,rose)}{label(scale(i,4),82,'P',rose,20)}
      </>,`${alt?'10 −':'−2 +'} ${v} × 3 = ${fmt(p)}`,`已走 ${v*3}，還剩 ${12-v*3}，P 在 ${p}。`,show);
    }
  }
}
