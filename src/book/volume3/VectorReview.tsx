import { useState, type CSSProperties } from 'react';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { Listen,useVectorCue } from './VectorNarrator';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { operand,signed,pair,a as firstA,b as firstB,c as startC,target as endD,ab as transferStep,type Point } from './vectorModel';

// Revisit Figure 1 without disclosing the answers to the independent exercise.
const onPlane=([x,y]:Point):Point=>[100+22*x,82-22*y];
const a=onPlane(firstA),b=onPlane(firstB),c=onPlane(startC),d=onPlane(endD);
const slide={'--vf-slide':`translate(${c[0]-a[0]}px,${c[1]-a[1]}px)`} as CSSProperties;
const subtraction=endD.map((n,i)=>signed(n)+' − '+operand(startC[i]).replace('-', '−')).join(', ');
const ab='M'+a+'L'+b,cd='M'+c+'L'+d,legs='M'+c+'H'+d[0]+'V'+d[1];
export function Review(){
  const {focus}=useVectorCue();
  const {link}=useLessonLinks();
  const [replay,setReplay]=useState(0);
  const rows=[
    ['diffCD','終點減起點，求位移','('+subtraction+') = '+pair(transferStep)],
    ['sumCD','起點加位移，找終點',pair(startC)+' + '+pair(transferStep)+' = '+pair(endD)],
    ['compareCD','比較兩個分量','AB 和 CD 的位移都是 '+pair(transferStep)],
  ];
  return <div className="vf-recap">
    <h2 className="c3-heading" id="vi-summary-title">本課重點整理<Listen from={35}/></h2>
    <div className="vf-review">
      <svg className="vf-plot" viewBox="0 0 244 158" role="img" data-refs="diffCD sumCD compareCD" aria-label="藍色箭頭向右平移 4 格，再向下平移 1 格，與綠色箭頭重合">
        <g stroke="#d8d8cd" strokeDasharray="4 4" fill="none"><path d={'M'+a+'L'+c+'M'+b+'L'+d+legs}/></g>
        <path d={ab} stroke="#ffdb87" strokeWidth="15" opacity={focus==='compareCD'?.85:0}/>
        <path d={cd} stroke="#ffdb87" strokeWidth="15" opacity={focus==='compareCD'||focus==='diffCD'?.8:0}/>
        {focus==='sumCD'&&<path d={legs} stroke={ochre} strokeWidth="4" fill="none"/>}
        <Arrow start={a} end={b} color={indigo}/>
        {replay>0&&<g key={replay} opacity=".6" className="vf-overlay-demo" style={slide} pointerEvents="none" aria-hidden="true">
          <Arrow start={a} end={b} color={indigo} wide/>
        </g>}
        <Arrow start={c} end={d} color={green}/>
        <g fontSize="16" fontWeight="600">
          <text x={a[0]-18} y={a[1]+8} fill={indigo}>A</text><text x={b[0]-21} y={b[1]} fill={indigo}>B</text>
          <text x={c[0]-35} y={c[1]+24} fill={green}>C {pair(startC)}</text>
          <text x={d[0]-24} y={d[1]-12} fill={green}>D {pair(endD)}</text>
        </g>
        <path {...link('sumCD')} d={legs} stroke="transparent" strokeWidth="28" fill="none"/>
        <path {...link('compareCD')} d={ab} stroke="transparent" strokeWidth="28"/>
        <path {...link('diffCD')} d={cd} stroke="transparent" strokeWidth="28"/>
      </svg>
      <div>{rows.map(([id,rule,example])=><button key={id} {...link(id)} data-mark={focus===id}>
        <b>{rule}</b><span>{example}</span></button>)}</div>
    </div>
    <button type="button" className="c3-link vf-replay" onClick={()=>setReplay(n=>n+1)}>看平移示範</button>
  </div>;
}
