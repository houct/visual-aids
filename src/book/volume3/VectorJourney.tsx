import { useState, type PointerEvent } from 'react';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { Tex } from '../components/MathFormula';
import { Listen, useVectorCue } from './VectorNarrator';
import { Arrow, DragPoint, green, indigo, ochre } from './VectorPlane';
import { Trace } from './VectorIllustrations';
import { useVectorHelp } from './VectorHelp';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { pair, stage, tried, type Point } from './vectorModel';
import type { WorkProps } from './VectorWork';

type JourneyProps=WorkProps&{move:(tick:number)=>void;turn:(back:boolean)=>void;turning:boolean};
const A:Point=[98,174],B:Point=[212,22];
const segment='M98 174L212 22';

function JourneyPlot({s,move,turn,turning,teacher}:JourneyProps){
  const {file,part,task,guided,focus,reading}=useVectorCue();
  const {link,active}=useLessonLinks();
  const seen=teacher||tried(s,stage.returnTrip)||s.swapped;
  // Show the projected position live, but only submit a drag when released.
  const [preview,setPreview]=useState<number|null>(null);
  const current=preview??Math.round(20*s.scale);
  const canMove=!guided||task==='join';
  const canTurn=!guided||task==='goBack';
  const [dragged,setDragged]=useState(false);
  const mark=active||focus;
  const sample=file==='19'&&!reading;
  const demoTurn=file==='22'&&!reading;
  const reverse=mark==='reverse'||mark==='oppositeSigns';
  const message=task==='goBack'||current===0?'按「回程」，看看從 B 回到 A 的箭頭。':
    !seen?'把 B 拖到 A，或按「重合」。':
    s.swapped?'對照去程，長度有變嗎？':'按「回程」，比較箭頭的方向。';
  const help=useVectorHelp(seen?'比較去程和回程':'讓兩端重合',
    seen?'同一條路，換成從另一頭出發。':'A 不動。把 B 拉近 A，距離怎麼變？',
    seen?['去程向右 3 格、向上 4 格。','回程向左 3 格、向下 4 格。']:
    ['沿線把 B 拉向 A，箭頭變短。','兩點重合，兩個分量都是 0。'],message);
  // A demonstration has one consistent set of labels, arrow and measurements.
  // It never writes to the learner's point or earns progress.
  const turnDemo=seen&&help.step>0;
  const shorten=sample||!seen&&help.step===1;
  const demoZero=!seen&&help.step===2||mark==='zeroPair'||mark==='zeroLen'||!active&&!reading&&(file==='21'||file==='23');
  const showTrip=active==='outbound'||active==='reverse'&&!s.swapped;
  const previewTurn=turnDemo||demoTurn||showTrip;
  const n=demoZero?0:previewTurn?20:current;
  const zero=n===0;
  const returning=!zero&&(turnDemo?help.step===2:demoTurn?part>0:showTrip?active==='reverse':s.swapped);
  const tip:Point=[98+114*n/20,174-152*n/20];
  const dir=returning?-1:1;
  const value:Point=[dir*3*n/20,dir*4*n/20];
  const label=returning?'BA':'AB';
  const showingDemo=turnDemo||demoZero&&current!==0||demoTurn||showTrip&&n!==current;
  const follow=(e:PointerEvent<SVGCircleElement>)=>{
    if(!canMove||!e.currentTarget.hasPointerCapture(e.pointerId))return;
    const svg=e.currentTarget.ownerSVGElement!;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    setDragged(true);
    const tick=Math.round(20*((p.x-A[0])*114-(p.y-A[1])*152)/190**2);
    setPreview(Math.min(20,Math.max(0,tick)));
  };
  const set=(tick:number)=>{help.dismiss();setDragged(true);move(tick)};
  return <figure data-panel="variant" className="vt-figure" data-focus={mark}>
    <figcaption><b>圖 3</b>　從去程到回程</figcaption>
    <svg viewBox="0 0 320 202" role="group" data-refs="base full outbound reverse tripLen zeroPair zeroLen"
      aria-label={label+' 的分量 '+pair(value)+'，長度 '+n/4}>
      <path d="M26 174H295 M98 8V190" stroke="#ccc9c3" strokeWidth="1.4"/>
      <path d={segment} stroke="#9b99b8" strokeWidth="2" strokeDasharray="4 5"/>
      <g fontSize="16" fontWeight="600">
        <text x="228" y="28" fill="#777488">{n===20?'':'原位'}</text>
        <text x="77" y="181" textAnchor="end" fill={indigo}>{zero?'A = B':'A'}</text>
        {!zero&&<text x={tip[0]+(n===20?17:-21)} y={tip[1]+(n===20?6:-5)} fill={indigo}>B</text>}
      </g>
      <g pointerEvents="none" aria-hidden>
        <circle className="vo-light" cx="98" cy="174" r="17" fill="#ffdb7c" opacity={demoZero||mark==='base'||mark==='zeroPair'?.85:0}/>
        <circle className="vo-light" cx={tip[0]} cy={tip[1]} r="15" fill="#ffdb7c" opacity={mark==='full'?.85:0}/>
        {!zero&&(reverse||mark==='outbound'||mark==='tripLen')&&<path d={'M98 174L'+tip.join(' ')} stroke={returning?green:indigo} className="vi-halo"/>}
        {!zero&&returning&&<g opacity=".23"><Arrow start={A} end={tip} color={indigo} wide/></g>}
        <g opacity={shorten||turnDemo||demoTurn&&part<2?.2:1}>
          <Arrow key={label} start={returning?tip:A} end={returning?A:tip} color={returning?green:indigo} trace={turning}/>
        </g>
        {shorten&&<g className={sample?undefined:'vt-shorten'} style={{transformOrigin:'98px 174px',
          transform:sample?(part?'scale(calc(1 - .84 * var(--vn-p)))':'scale(1)'):undefined}}>
          <Arrow start={A} end={B} color={ochre} wide/>
        </g>}
        {turnDemo&&<g opacity=".8" key={help.step}>
          <Arrow start={help.step===1?A:B} end={help.step===1?B:A} color={ochre} trace/>
        </g>}
        {demoTurn&&part<2&&<Trace key={part} ink={part?green:indigo} path={part?'M212 22L98 174':segment}/>}
        {demoZero&&<circle cx="98" cy="174" r="7" fill={indigo}/>}
      </g>
      {!zero&&<path {...link(returning?'reverse':n===20?'outbound':'full')} d={'M98 174L'+tip.join(' ')} strokeWidth="25" stroke="transparent"/>}
      <g fill="transparent">
        <rect {...link('base')} x="20" y="150" width="65" height="42"/>
        <rect {...link('full')} x={n===20?224:tip[0]-45} y={n===20?3:tip[1]-30} width={n===20?70:43} height="33"/>
      </g>
      <DragPoint at={tip} color={indigo} hint={!seen&&canMove&&!dragged}/>
      <circle className="vi-handle" cx={tip[0]} cy={tip[1]} r="23" fill="transparent" pointerEvents={canMove?'all':'none'}
        tabIndex={canMove?0:-1} role="slider" aria-label="沿線段移動 B" aria-orientation="vertical"
        aria-valuemin={0} aria-valuemax={5} aria-valuenow={current/4} aria-disabled={!canMove}
        aria-valuetext={current===0?'兩點重合':'距離 A '+current/4+' 單位'}
        onPointerDown={e=>{if(canMove&&e.isPrimary&&e.button===0){help.dismiss();e.currentTarget.setPointerCapture(e.pointerId)}}}
        onPointerMove={follow}
        onPointerUp={e=>{
          if(canMove&&preview!==null&&e.currentTarget.hasPointerCapture(e.pointerId))move(preview);
          setPreview(null);
        }}
        onLostPointerCapture={()=>setPreview(null)}
        onKeyDown={e=>{
          const ticks:Record<string,number>={ArrowLeft:current-1,ArrowDown:current-1,ArrowRight:current+1,ArrowUp:current+1,Home:0,End:20};
          if(!canMove||ticks[e.key]===undefined)return;
          e.preventDefault();set(ticks[e.key]);
        }}/>
    </svg>
    <div className="vt-values" aria-live="polite" data-demo={showingDemo}>
      <button {...link(zero?'zeroPair':returning?'reverse':'full')}><Tex math={'\\overrightharpoon{'+label+'}='+pair(value).replace(/−/g,'-')}/></button>
      <button {...link(zero?'zeroLen':'tripLen')}>長度 {n/4}</button>
    </div>
    <div className="vt-move" role="group" aria-label="比較三種位移">
      <button type="button" disabled={guided} aria-pressed={current===20&&!s.swapped} onClick={()=>{help.dismiss();turn(false)}}>去程</button>
      <button type="button" disabled={!canMove} aria-pressed={current===0} onClick={()=>set(0)}
        data-vn-focus={task==='join'?'task':undefined}>重合</button>
      <button type="button" className="vt-turn" disabled={!canTurn} aria-pressed={current===20&&s.swapped}
        onClick={()=>{help.dismiss();turn(true)}} data-vn-focus={task==='goBack'?'task':undefined}>回程</button>
    </div>
    {help.controls}
  </figure>;
}

export function VectorJourney(props:JourneyProps){
  const {link}=useLessonLinks();
  return <><div className="vt-layout">
    <div className="space-y-3">
      <h2 className="c3-heading">零向量與反向量<Listen from={19}/></h2>
      <p className="book-prose">光點從 A 向右 3 格、向上 4 格到 B，沿直線走了 5 格。若縮短這段位移，會發生什麼事？</p>
      <p className="book-prose">固定<button {...link('base')}>起點 A</button>，讓<button {...link('full')}>終點 B</button>靠近 A。當兩點重合，橫、縱坐標都沒有改變。</p>
    </div>
    <JourneyPlot {...props}/>
    <div className="space-y-3 vt-notes">
      <p className="book-prose">這時兩個分量都是 0，得到<GlossaryWord id="零向量"/> <button {...link('zeroPair')} aria-label="對照重合的兩點"><Tex math="\overrightharpoon{0}=(0,0)"/></button>。它的<button {...link('zeroLen')}>長度是 0</button>，沒有指定方向。</p>
      <h2 className="c3-heading">起點和終點互換時<Listen from={22}/></h2>
      <p className="book-prose">去程從 A 到 B，位移是 <button {...link('outbound')}>(3, 4)</button>。回程從 B 到 A，改成向左 3 格、向下 4 格。</p>
      <div className="space-y-3">
        <p className="book-prose">沿原路折返，<button {...link('tripLen')}>長度不變</button>、方向相反。這兩個向量互為<GlossaryWord id="反向量"/>，<button {...link('reverse')}>兩個分量</button>都變成原來的<GlossaryWord id="相反數"/>。</p>
        <button {...link('reverse')} className="vi-linked-math" aria-label="對照負號與反向量">
          <Tex display math="\overrightharpoon{BA}=-\overrightharpoon{AB}=(-3,-4)"/>
        </button>
        <p className="book-prose">一般而言，<Tex math="\vec u=(a,b)"/> 的反向量是 <Tex math="-\vec u=(-a,-b)"/>。0 的相反數仍是 0，所以零向量的反向量就是它自己。</p>
      </div>
    </div>
  </div>
  <div className="v-roundtrip">
    <h3 className="vi-subhead">來回走了 10 格，全程的位移是多少？</h3>
    <p className="book-prose">去程和回程各走 5 格，路程合計 10 格。看全程時，光點從 A 出發又回到 A，位移是 <Tex math="\overrightharpoon{AA}=(0,0)"/>。<b>全程位移為零</b>只告訴我們終點和起點重合，光點可能一直沒動，也可能曾經離開。</p>
    <details className="v-aside">
      <summary>想一想　從兩端走向中點，位移相等嗎？</summary>
      <p className="book-prose">設 M 是線段 AB 的中點，且 <Tex math="A\ne B"/>。從 A、B 各自走向 M，兩段位移一樣長，方向卻相反。把第二支箭頭反過來，就有</p>
      <Tex display math="\overrightharpoon{AM}=-\overrightharpoon{BM}=\overrightharpoon{MB}"/>
    </details>
  </div></>;
}
