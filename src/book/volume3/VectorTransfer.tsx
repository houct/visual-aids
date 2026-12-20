import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { Tex } from '../components/MathFormula';
import { Differences } from './VectorDifferences';
import { Trace } from './VectorIllustrations';
import { Arrow,Endpoint,green,indigo,ochre } from './VectorPlane';
import { Listen,useVectorCue } from './VectorNarrator';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { solved,transfer,accepted,type Draft,type Point } from './vectorModel';
import type { WorkProps } from './VectorWork';

export function LengthSketch({final}:{final:boolean}){
  const {link}=useLessonLinks();
  const {focus,reading,file,part}=useVectorCue();
  const leg=final?'legCD':'legPQ',line=final?'lenCD':'lenPQ';
  const a:Point=final?[104,97]:[38,10],b:Point=final?[38,9]:[78,106];
  const route='M'+a.join(' ')+'H'+b[0]+'V'+b[1];
  const path='M'+a.join(' ')+'L'+b.join(' ');
  return <div className="vf-size">
    <p className="book-prose">
      {final?'從 C 到 D，':'從 P 到 Q，'}<button {...link(leg)}>{final?'位移是 (−3, 4)':'位移是 (5, −12)'}</button>。
      {final?'':<>要求<GlossaryWord id="向量的長度"/>，</>}哪個算式能求出<button {...link(line)}>斜邊長</button>？
    </p>
    <svg viewBox="0 0 146 116" className="vf-plot" data-refs={leg+' '+line} role="img"
      aria-label={final?'CD 是斜邊，兩股長為 3 和 4':'PQ 是斜邊，兩股長為 5 和 12'}>
      <path d={route+'Z'} fill="#edf6f3"/>
      <path d={route} stroke={green} fill="none" strokeWidth="13" opacity={focus===leg?.27:0}/>
      <path d={path} stroke="#ffdb75" strokeWidth="16" opacity={focus===line?.84:0}/>
      <path d={route} fill="none" stroke={green} strokeDasharray="4 3" strokeWidth="2"/>
      <path d={final?'M38 87h10v10':'M69 10v9h9'} fill="none" stroke={green}/>
      <Arrow start={a} end={b} color={indigo}/>
      {!reading&&file==='28'&&<Trace ink={part?indigo:green} path={part?path:route}/>}
      <g fontWeight="600" fontSize="16" fill={green}>
        <text x={final?66:52} y={final?114:30}>{final?3:5}</text>
        <text x={final?17:88} y="62">{final?4:12}</text>
        <text x={final?113:18} y={final?98:17} fill={indigo}>{final?'C':'P'}</text>
        <text x={final?18:89} y={final?16:108} fill={indigo}>{final?'D':'Q'}</text>
      </g>
      <path {...link(leg)} d={route} stroke="transparent" fill="none" strokeWidth="32"/>
      <path {...link(line)} d={path} stroke="transparent" strokeWidth="24"/>
    </svg>
  </div>;
}

export function TransferCalculation({s,teacher,work,update,tone}:Pick<WorkProps,'s'|'teacher'|'update'|'tone'>&{work:Draft}){
  const {focus,task,guided,file,part,reading,report}=useVectorCue();
  const links=useLessonLinks();
  const {link}=links;
  const ready=solved(work,transfer),placed=s.placed||teacher;
  const wrong=transfer.findIndex((_,i)=>work.checked[i]&&!accepted(work,transfer,i));
  const edit=task==='buildLast'&&!ready;
  const submit=(last:Draft)=>{
    update({last});
    report?.('buildLast',!last.checked.every(Boolean)?undefined:solved(last,transfer)?'31b':'swapLast');
  };
  return <>
    <div className="vf-build">
      <p className="book-prose">從 <button {...link('pointA')}>A (4, 1)</button> 到 <button {...link('pointB')}>B (1, 5)</button>。
        把<button {...link('abFinal')}>這支箭頭</button><GlossaryWord id="平移"/>到以 C (2, −1) 為起點，求新終點 D 的坐標與箭頭的長度。<Listen from={31}/></p>
      <div className="vt-calc">
        <svg className="vt-pq vf-plot" viewBox="0 0 300 152" data-refs="abFinal pointA pointB lastX lastY" role="img" aria-label="藍色箭頭由 A (4, 1) 指向 B (1, 5)">
          <path d="M195 136H105V16Z" fill="#edf6f3"/>
          <path d="M195 136H105V16" stroke="#849790" strokeWidth="2" strokeDasharray="4 4" fill="none"/>
          <path d="M195 136H105" stroke={green} strokeWidth="15" opacity={focus==='lastX'?.32:0}/>
          <path d="M105 136V16" stroke={ochre} strokeWidth="15" opacity={focus==='lastY'?.32:0}/>
          <path d="M195 136L105 16" stroke="#ffdd88" strokeWidth="18" opacity={focus==='abFinal'?.76:0}/>
          <circle cx="195" cy="136" r="13" fill="#ffdd88" opacity={focus==='pointA'?1:0}/>
          <circle cx="105" cy="16" r="13" fill="#ffdd88" opacity={focus==='pointB'?1:0}/>
          {!reading&&file==='31b'&&<Trace key={part} path={part?'M105 136V16':'M195 136H105'} ink={part?ochre:green}/>}
          <Arrow start={[195,136]} end={[105,16]} color={indigo}/>
          <g fill={indigo} fontWeight="600" fontSize="17">
            <text x="211" y="143">A (4, 1)</text><text x="18" y="22">B (1, 5)</text>
            <text x="121" y="125" fill={green}>{ready?'向左 3':'向左'}</text>
            <text x="32" y="83" fill={ochre}>{ready?'向上 4':'向上'}</text>
          </g>
          <path {...link('abFinal')} d="M195 136L105 16" stroke="transparent" strokeWidth="22"/>
          <g fill="transparent">
            <rect {...link('pointA')} x="184" y="118" width="109" height="34"/>
            <rect {...link('pointB')} x="6" y="0" width="110" height="33"/>
            <rect {...link('lastX')} x="92" y="107" width="92" height="45"/>
            <rect {...link('lastY')} x="21" y="33" width="95" height="74"/>
          </g>
        </svg>
        <div className="vt-work" data-vn-focus={edit?'task':undefined}>
          <p className="vi-instruction" data-retry={wrong>=0} role="status">{ready?'兩列正確。把這個走法移到 C。':
            wrong===0?'水平列先放 B 的橫坐標。':wrong===1?'鉛直列先放 B 的縱坐標。':'列出位移。兩張 1 都可以用。'}</p>
          <Differences terms={transfer} work={work} names="AB" links={links} axes={['lastX','lastY']} marker={focus}
            inlineFeedback tone={tone} disabled={!!guided&&!edit} setWork={submit}/>
        </div>
      </div>
      {ready&&<p className="book-prose vt-explain">從 A 到 B，<button {...link('lastX')}>向左 3 格</button>、<button {...link('lastY')}>向上 4 格</button>。平移後，兩個分量都不變。</p>}
    </div>
    {ready&&<Endpoint state={s} update={update} teacher={teacher} tone={tone}/>}
    {placed&&<p className="book-prose vf-answer">從 C 出發，<button {...link('destX')}>橫坐標 2 − 3 = −1</button>，
      <button {...link('destY')}>縱坐標 −1 + 4 = 3</button>，所以<button {...link('endD')}>終點是 D (−1, 3)</button>。
      <button {...link('cdFinal')}><Tex math="\overrightharpoon{CD}=\overrightharpoon{AB}"/></button>。</p>}
  </>;
}
