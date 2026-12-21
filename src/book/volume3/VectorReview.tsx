import { useState, type CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { PracticeCard } from '../components/LessonBlocks';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { useVectorHelp, WalkDemo } from './VectorHelp';
import { Listen,useVectorCue } from './VectorNarrator';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { arrows,matches,operand,signed,pair,vectorBasics,a as firstA,b as firstB,c as startC,target as endD,ab as transferStep,type Point } from './vectorModel';
import type { WorkProps } from './VectorWork';

const pixel=([x,y]:Point):Point=>[14+28*x,72-28*y];
const names='甲乙丙丁';

export function MatchArrows({s,teacher,update}:WorkProps){
  const {link,active:focus}=useLessonLinks();
  const help=useVectorHelp('比較四支箭頭','找出每支箭頭的起點和尖端。方向相同後，還要比較哪兩個數？',[
    '先看目標箭頭。從尾端向右數 2 格，記作第一個分量 2。',
    '再向上數 1 格，第二個分量是 1。照這個順序，檢查每支箭頭。',
  ]);
  const [hint,setHint]=useState('');
  const done=teacher||s.identified;
  const selected=done?vectorBasics.practice[1].answers:s.selected;
  const check=()=>{
    const wrong=selected.find(i=>!matches(i));
    const error=wrong===2?'checkWay':wrong===1?'checkOrder':selected.length<2?'oneMore':undefined;
    setHint(error==='checkWay'?'丙從右上方出發。箭頭指向哪邊？':
      error==='checkOrder'?'乙的兩個分量順序對嗎？':error?'這支正確，還有一支。':'');
    if(!error)update({identified:true});
  };
  return <PracticeCard num={2} title="找出所有相等向量" solved={done}>
    <p className="book-prose">起點不同，也可能是<GlossaryWord id="相等向量"/>。先看兩個分量是否分別相同。</p>
    <div className="vf-match">
      <div className="vf-target">
        <p className="book-prose">哪幾支箭頭都<button {...link('aimX')}>向右 2 格</button>、<button {...link('aimY')}>向上 1 格</button>？</p>
        <svg viewBox="0 0 108 65" className="vf-plot" data-refs="aimX aimY" role="img" aria-label="目標位移 (2, 1)">
          <path d="M12 43H76V11" stroke="#aaa69b" strokeDasharray="4 3" fill="none"/>
          <path d="M12 43H76" stroke={green} strokeWidth="12" opacity={focus==='aimX'?.32:0}/>
          <path d="M76 43V11" stroke={ochre} strokeWidth="12" opacity={focus==='aimY'?.32:0}/>
          <WalkDemo step={help.step} x="M12 43H76" y="M76 43V11"/>
          <Arrow start={[12,43]} end={[76,11]} color={indigo}/>
          <text x="32" y="61" fill={green}>2 →</text><text x="82" y="34" fill={ochre}>↑1</text>
          <rect {...link('aimX')} x="5" y="34" width="71" height="31" fill="transparent"/>
          <rect {...link('aimY')} x="69" y="3" width="39" height="38" fill="transparent"/>
        </svg>
      </div>
      <div>
        <div className="vi-options vf-options" role="group" aria-label="圖 4，選出所有符合的箭頭">
          {arrows.map(([from,to],i)=>{
            const on=selected.includes(i);
            const key='card'+i;
            const picked=focus===key||focus==='matched'&&matches(i);
            return <button type="button" key={i} aria-pressed={on} data-mark={picked}
              aria-label={names[i]+'，由 '+pair(from)+' 到 '+pair(to)+(done?'，對照解說':'')}
              {...done?link(key):{onClick:()=>{
                setHint('');
                update({selected:on?selected.filter(k=>k!==i):[...selected,i]});
              }}}>
              <svg viewBox="0 0 112 88" aria-hidden="true" data-refs={key}>
                <path d="M14 16H98M14 44H98M14 72H98M14 16V72M42 16V72M70 16V72M98 16V72" stroke="#d0cfca" fill="none"/>
                {picked&&<path d={'M'+pixel(from).join(' ')+'L'+pixel(to).join(' ')} stroke="#ffdd88" strokeWidth="16" strokeLinecap="round"/>}
                <Arrow start={pixel(from)} end={pixel(to)} color={on?green:indigo}/>
              </svg>
              <span>{names[i]}{on&&<Check size={15} aria-hidden/>}</span>
            </button>;
          })}
        </div>
        <div className="vf-match-result">
          <span>圖 4　{done?'點圖看解說':'可複選'}</span>
          <button className="c3-next" disabled={done||!selected.length} onClick={check}>{done?'✓ 已核對':'核對選取'}</button>
        </div>
      </div>
      <p className="vf-note" data-error={!!hint&&!done} role="status">{done?
        <><button {...link('card0')}>甲</button>、<button {...link('card3')}>丁</button> 都是 (2, 1)。
          <button {...link('card1')}>乙</button> 是 (1, 2)，<button {...link('card2')}>丙</button> 是 (−2, −1)。</>:
        hint||'每格 1 單位。再點一次可取消選取。'}</p>
    </div>
    {help.controls}
    {done&&<p className="book-prose">四支箭頭一樣長。乙把水平和鉛直分量對調了，丙則和甲方向相反。只看長度，還不能判斷兩個向量相等。</p>}
  </PracticeCard>;
}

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
