import { useState } from 'react';
import { Check } from 'lucide-react';
import { PracticeCard } from '../components/LessonBlocks';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { useVectorHelp, WalkDemo } from './VectorHelp';
import { Listen,useVectorCue } from './VectorNarrator';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { arrows,matches,pair,vectorBasics,type Point } from './vectorModel';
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

// The two arrows share one scale. Only the demonstration copy translates.
export function Review(){
  const {focus}=useVectorCue();
  const {link}=useLessonLinks();
  const [replay,setReplay]=useState(0);
  const rows=[
    ['diffCD','終點減起點，求位移','(−1 − 2, 3 − (−1)) = (−3, 4)'],
    ['sumCD','起點加位移，找終點','(2, −1) + (−3, 4) = (−1, 3)'],
    ['compareCD','比較兩個分量','AB 和 CD 的位移都是 (−3, 4)'],
  ];
  return <div className="vf-recap">
    <h2 className="c3-heading" id="vi-summary-title">本課重點整理<Listen from={35}/></h2>
    <div className="vf-review">
      <svg className="vf-plot" viewBox="0 0 244 158" role="img" data-refs="diffCD sumCD compareCD" aria-label="藍色箭頭向左平移 2 格，再向下平移 2 格，與綠色箭頭重合">
        <g stroke="#d8d8cd" strokeDasharray="4 4" fill="none"><path d="M170 98L130 138M110 18L70 58M130 138H70V58"/></g>
        <path d="M170 98L110 18" stroke="#ffdb87" strokeWidth="17" opacity={focus==='compareCD'?.85:0}/>
        <path d="M130 138L70 58" stroke="#ffdb87" strokeWidth="17" opacity={focus==='compareCD'||focus==='diffCD'?.8:0}/>
        {focus==='sumCD'&&<path d="M130 138H70V58" stroke={ochre} strokeWidth="4" fill="none"/>}
        <Arrow start={[170,98]} end={[110,18]} color={indigo}/>
        {replay>0&&<g key={replay} opacity=".6" className="vf-overlay-demo" pointerEvents="none" aria-hidden="true">
          <Arrow start={[170,98]} end={[110,18]} color={indigo} wide/>
        </g>}
        <Arrow start={[130,138]} end={[70,58]} color={green}/>
        <g fontSize="16" fontWeight="600">
          <text x="181" y="104" fill={indigo}>A</text><text x="91" y="19" fill={indigo}>B</text>
          <text x="141" y="144" fill={green}>C (2, −1)</text><text x="0" y="50" fill={green}>D (−1, 3)</text>
        </g>
        <path {...link('compareCD')} d="M179 100L110 18" stroke="transparent" strokeWidth="33"/>
        <path {...link('diffCD')} d="M130 138L70 58" stroke="transparent" strokeWidth="32"/>
        <path {...link('sumCD')} d="M212 138H70V69" stroke="transparent" strokeWidth="27" fill="none"/>
      </svg>
      <div>{rows.map(([id,rule,example])=><button key={id} {...link(id)} data-mark={focus===id}>
        <b>{rule}</b><span>{example}</span></button>)}</div>
    </div>
    <button type="button" className="c3-link vf-replay" onClick={()=>setReplay(n=>n+1)}>看平移示範</button>
  </div>;
}
