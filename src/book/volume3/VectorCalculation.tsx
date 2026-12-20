import { Tex } from '../components/MathFormula';
import { Arrow,green,indigo,ochre } from './VectorPlane';
import { Trace } from './VectorIllustrations';
import { Listen,useVectorCue } from './VectorNarrator';
import { Differences } from './VectorDifferences';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { accepted,pq,solved,type Draft } from './vectorModel';
import type { WorkProps } from './VectorWork';

export function GuidedCalculation({work,update,tone}:Pick<WorkProps,'update'|'tone'>&{work:Draft}){
  const {focus,task,guided,file,part,reading}=useVectorCue();
  const links=useLessonLinks();
  const {link}=links;
  const ready=solved(work,pq);
  const errors=pq.map((_,i)=>work.checked[i]&&!accepted(work,pq,i));
  const retry=errors.some(Boolean);
  const prompt=ready?'兩列都正確。留意分量的正負號。':
    !retry?'點選數字列式。先放終點，再減起點。':
    errors.every(Boolean)?'先分橫、縱坐標，兩列都用 Q 減 P。':
    errors[0]?'水平列先放 Q 的橫坐標，再減 P 的。':'鉛直列先放 Q 的縱坐標，再減 P 的。';
  const edit=task==='fill';
  const x=focus==='pqX',y=focus==='pqY';
  const draw=file==='27'&&!reading;
  return <div className="vt-practice" data-focus={focus}>
    <p className="book-prose">由 <button {...link('pPoint')}><Tex math="P=(-1,3)"/></button> 到 <button {...link('qPoint')}><Tex math="Q=(4,-9)"/></button>，求<button {...link('pq')}>位移 <Tex math="\overrightharpoon{PQ}"/></button> 與長度。<Listen from={26}/></p>
    <div className="vt-calc">
      <svg className="vt-pq" viewBox="0 0 300 152" data-refs="pq pPoint qPoint pqX pqY" role="img"
        aria-label="由 P (−1, 3) 到 Q (4, −9)，先水平向右，再鉛直向下">
        <path d="M117 16H167V136Z" fill="#eff6f2"/>
        <path d="M117 16H167V136" stroke="#a5b6b3" strokeDasharray="4 3" strokeWidth="2" fill="none"/>
        {x&&<path className="vi-halo" d="M117 16H167" stroke={green}/>}
        {y&&<path className="vi-halo" d="M167 16V136" stroke={ochre}/>}
        {focus==='pq'&&<path className="vi-halo" d="M117 16L167 136" stroke={indigo}/>}
        <circle className="vo-light" cx="117" cy="16" r="13" fill="#ffda78" opacity={focus==='pPoint'||focus==='ends'?1:0}/>
        <circle className="vo-light" cx="167" cy="136" r="13" fill="#ffda78" opacity={focus==='qPoint'||focus==='ends'?1:0}/>
        {draw&&part%2===0&&<Trace key={part} path="M117 16H167" ink={green}/>}
        {draw&&part%2===1&&<Trace key={part} path="M167 16V136" ink={ochre}/>}
        <Arrow start={[117,16]} end={[167,136]} color={indigo}/>
        <g fontWeight="600" fontSize="17" fill={indigo}>
          <text x="14" y="22">P (−1, 3)</text><text x="181" y="143">Q (4, −9)</text>
          <text x="187" y="22" fill={green}>{ready?'向右 5':'向右'}</text>
          <text x="187" y="85" fill={ochre}>{ready?'向下 12':'向下'}</text>
        </g>
        <path {...link('pq')} d="M117 16L167 136" stroke="transparent" strokeWidth="20"/>
        <g fill="transparent">
          <rect {...link('pPoint')} x="6" y="0" width="120" height="35"/>
          <rect {...link('qPoint')} x="149" y="119" width="138" height="33"/>
          <rect {...link('pqX')} x="126" y="0" width="140" height="34"/>
          <rect {...link('pqY')} x="159" y="34" width="110" height="85"/>
        </g>
      </svg>
      <div className="vt-work" data-vn-focus={edit?'task':undefined}>
        <p className="vi-instruction" data-retry={retry} role="status">{prompt}</p>
        <Differences work={work} terms={pq} names="PQ" links={links} marker={focus} tone={tone}
          inlineFeedback disabled={!!guided&&!edit} setWork={first=>update({first})}/>
      </div>
    </div>
    <p className="book-prose vt-explain">{ready?<>從 P 到 Q，<button {...link('pqX')}>向右 5 格</button>、<button {...link('pqY')}>向下 12 格</button>。鉛直分量是負數，表示終點比起點低。</>:
      <>第一列比較橫坐標，第二列比較縱坐標。要改數字時，點已填的格子就能取回。</>}</p>
  </div>;
}
