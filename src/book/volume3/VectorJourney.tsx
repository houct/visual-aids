import { useState, type PointerEvent } from 'react';
import { GlossaryWord } from '../components/guidedReading/ReadingGlossary';
import { ReadingQuestion } from '../components/guidedReading/ReadingQuestion';
import { Tex } from '../components/MathFormula';
import { Listen, useVectorCue } from './VectorNarrator';
import { Arrow, DragPoint, green, indigo, ochre } from './VectorPlane';
import { Trace } from './VectorIllustrations';
import { ReadingBeat, ReadThrough } from './VectorReading';
import { useLessonLinks } from '../components/guidedReading/FigureReferences';
import { pair, stage, type Point } from './vectorModel';
import type { WorkProps } from './VectorWork';

type JourneyProps=WorkProps&{move:(tick:number)=>void;turn:(back:boolean)=>void;turning:boolean};
const A:Point=[98,174],B:Point=[212,22];
const segment='M98 174L212 22';

function JourneyPlot({s,move,turn,turning,reached}:JourneyProps){
  const {file,part,task,guided,focus,reading}=useVectorCue();
  const {link,active}=useLessonLinks();
  const seen=reached>=stage.returnTrip,compared=reached>=stage.reverse;
  // Show the projected position live, but only submit a drag when released.
  const [preview,setPreview]=useState<number|null>(null);
  const n=preview??Math.round(20*s.scale),zero=n===0,returning=!zero&&s.swapped;
  const tip:Point=[98+114*n/20,174-152*n/20];
  const dir=returning?-1:1;
  const value:Point=[dir*3*n/20,dir*4*n/20];
  const label=returning?'BA':'AB';
  const canMove=!guided||task==='join'||task==='restoreTip';
  const canTurn=!guided||task==='goBack';
  const [dragged,setDragged]=useState(false);
  const sample=(!dragged||!reading)&&(file==='19'||file==='20');
  const mark=active||focus;
  const demoZero=mark==='zeroPair'||!active&&(
    file==='thinkZero'||!reading&&(file==='21'||file==='opposite'||file==='23'));
  const demoTurn=file==='22'&&!reading;
  const tourEnd=zero?B:tip;
  const reverse=mark==='reverse'||mark==='oppositeSigns';
  const half=sample||mark==='half';
  const follow=(e:PointerEvent<SVGCircleElement>)=>{
    if(!canMove||!e.currentTarget.hasPointerCapture(e.pointerId))return;
    const svg=e.currentTarget.ownerSVGElement!;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    setDragged(true);
    const tick=Math.round(20*((p.x-A[0])*114-(p.y-A[1])*152)/190**2);
    setPreview(Math.min(20,Math.max(0,tick)));
  };
  const set=(tick:number)=>{setDragged(true);move(tick)};
  const message=sample?'橘色箭頭從 A 出發，縮到原長的一半。':
    task==='join'?'讓 B 靠近 A，觀察兩個分量怎麼變。':
    demoZero?'A、B 重合時，兩個分量都是 0。':
    demoTurn?'觀察兩支箭頭的方向和長度。':
    task==='restoreTip'?'先讓 B 回到原來的位置。':
    task==='goBack'?'現在從 B 出發，回到 A。':
    zero?'A、B 重合。讓 B 回到原位，再選回程。':
    !seen?'拖動 B 或按「重合」。兩個分量會變成多少？':
    returning?'回程從 B 指向 A。比較這兩次的長度。':'切換到回程，看看哪兩個數會變號。';
  return <figure data-panel="variant" className="vt-figure" data-focus={mark}>
    <figcaption><b>圖 3</b>　移動終點與原路折返</figcaption>
    <svg viewBox="0 0 320 202" role="group" data-refs="base full half reverse tripLen zeroPair"
      aria-label={label+' 的分量 '+pair(value)+'，長度 '+n/4}>
      <path d="M26 174H295 M98 8V190" stroke="#ccc9c3" strokeWidth="1.4"/>
      <path d={segment} stroke="#9b99b8" strokeWidth="2" strokeDasharray="4 5"/>
      <g fontSize="16" fontWeight="600">
        <text x="228" y="28" fill="#777488">{n===20?'':'原位'}</text>
        <circle cx="155" cy="98" r="4" fill="#ac5d1e"/>
        <text x="175" y="105" fill={ochre}>一半</text>
        <text x="77" y="181" textAnchor="end" fill={indigo}>{zero?'A = B':'A'}</text>
        {!zero&&<text x={tip[0]+(n===20?17:-21)} y={tip[1]+(n===20?6:-5)} fill={indigo}>B</text>}
      </g>
      <g pointerEvents="none" aria-hidden>
        <circle className="vo-light" cx="98" cy="174" r="17" fill="#ffdb7c" opacity={demoZero||mark==='base'||mark==='zeroPair'?.85:0}/>
        <circle className="vo-light" cx={task==='restoreTip'?212:tip[0]} cy={task==='restoreTip'?22:tip[1]}
          r="15" fill="#ffdb7c" opacity={mark==='full'||task==='restoreTip'?.85:0}/>
        <circle className="vo-light" cx="155" cy="98" r="14" fill="#ffdd9a" opacity={mark==='half'?.9:0}/>
        {!zero&&(reverse||mark==='tripLen')&&<path d={'M98 174L'+tip.join(' ')} stroke={returning?green:indigo} className="vi-halo"/>}
        {!zero&&returning&&<g opacity=".23"><Arrow start={A} end={tip} color={indigo} wide/></g>}
        <g opacity={half||demoZero&&!zero?.34:1}>
          <Arrow key={label} start={returning?tip:A} end={returning?A:tip} color={returning?green:indigo} trace={turning}/>
        </g>
        {half&&<g style={{transformOrigin:'98px 174px',transform:file==='19'&&sample?
          part?'scale(calc(1 - .5 * var(--vn-p)))':'scale(1)':'scale(.5)'}}>
          <Arrow start={A} end={B} color={ochre} wide/>
        </g>}
        {reverse&&!returning&&!zero&&<Arrow start={tip} end={A} color={green}/>}
        {demoTurn&&part<2&&<Trace key={part} ink={part?green:indigo}
          path={part?'M'+tourEnd.join(' ')+'L98 174':'M98 174L'+tourEnd.join(' ')}/>}
        {demoZero&&<circle cx="98" cy="174" r="7" fill={indigo}/>}
      </g>
      {compared&&!zero&&<path {...link('reverse')} d={'M98 174L'+tip.join(' ')} strokeWidth="25" stroke="transparent"/>}
      <g fill="transparent">
        <rect {...link('base')} x="20" y="150" width="65" height="42"/>
        <rect {...link('half')} x="166" y="81" width="66" height="38"/>
        <rect {...link('full')} x={n===20?224:tip[0]-45} y={n===20?3:tip[1]-30} width={n===20?70:43} height="33"/>
      </g>
      <DragPoint at={tip} color={indigo} hint={!seen&&canMove&&!dragged}/>
      <circle className="vi-handle" cx={tip[0]} cy={tip[1]} r="23" fill="transparent" pointerEvents={canMove?'all':'none'}
        tabIndex={canMove?0:-1} role="slider" aria-label="沿線段移動 B" aria-orientation="vertical"
        aria-valuemin={0} aria-valuemax={5} aria-valuenow={n/4} aria-disabled={!canMove}
        aria-valuetext={zero?'兩點重合':'距離 A '+n/4+' 單位'}
        onPointerDown={e=>{if(canMove&&e.isPrimary&&e.button===0)e.currentTarget.setPointerCapture(e.pointerId)}}
        onPointerMove={follow}
        onPointerUp={e=>{
          if(canMove&&preview!==null&&e.currentTarget.hasPointerCapture(e.pointerId))move(preview);
          setPreview(null);
        }}
        onLostPointerCapture={()=>setPreview(null)}
        onKeyDown={e=>{
          const ticks:Record<string,number>={ArrowLeft:n-1,ArrowDown:n-1,ArrowRight:n+1,ArrowUp:n+1,Home:0,End:20};
          if(!canMove||ticks[e.key]===undefined)return;
          e.preventDefault();set(ticks[e.key]);
        }}/>
    </svg>
    <div className="vt-values" aria-live="polite">
      <button {...link(zero?'zeroPair':returning?'reverse':'full')}><Tex math={'\\overrightharpoon{'+label+'}='+pair(value).replace(/−/g,'-')}/></button>
      <button {...link('tripLen')}>長度 {n/4}</button>
    </div>
    <div className="vt-example">
      {half?<><span>橘色示範</span><b>{file==='19'?'逐漸縮短':'(1.5, 2)'}</b><span>{file==='19'?'到一半':'長度 2.5'}</span></>:
        demoZero?<><span>重合時</span><b>(0, 0)</b><span>長度 0</span></>:
        <><span>原來的去程</span><b>(3, 4)</b><span>長度 5</span></>}
    </div>
    <div className="vt-move">
      <button type="button" disabled={!canMove||guided&&task!=='restoreTip'||n===20} onClick={()=>set(20)}
        data-vn-focus={task==='restoreTip'?'task':undefined}>回到原位</button>
      <button type="button" disabled={guided||n===10} onClick={()=>set(10)}>停在一半</button>
      <button type="button" disabled={!canMove||zero||guided&&task!=='join'} onClick={()=>set(0)}
        data-vn-focus={task==='join'?'task':undefined}>重合</button>
    </div>
    <div className="vt-directions" role="group" aria-label="選擇行進方向">
      <button disabled={!seen||zero||guided} aria-pressed={!zero&&!returning} onClick={()=>turn(false)}>去程 A 到 B</button>
      <button disabled={!seen||!canTurn||zero} aria-pressed={returning} onClick={()=>turn(true)}
        data-vn-focus={task==='goBack'?'task':undefined}>回程 B 到 A</button>
    </div>
    <p className="vi-instruction">{message}</p>
  </figure>;
}

export function VectorJourney(props:JourneyProps){
  const {s,reached}=props;
  const {link}=useLessonLinks();
  const seen=reached>=stage.returnTrip,compared=reached>=stage.reverse;
  const n=Math.round(s.scale*20),x=3*n/20,y=4*n/20;
  return <>
    <div className="vt-layout">
      <div className="space-y-3">
        <h2 className="c3-heading">只移動終點，向量會怎麼變？<Listen from={19}/></h2>
        <p className="book-prose">剛才平移整支箭頭，兩個端點一起移動。現在固定<button {...link('base')}>起點 A</button>，讓<button {...link('full')}>終點 B</button>沿線段靠近 A。</p>
        <p className="book-prose">先猜猜看。當箭頭縮到<button {...link('half')}>原長的一半</button>，水平分量、鉛直分量和<button {...link('tripLen')}>長度</button>各是多少？</p>
      </div>
      <JourneyPlot {...props}/>
      <div className="space-y-3 vt-notes">
        <p className="book-prose">圖 3 的原箭頭向右 3 格、向上 4 格。停在中點時，向右 1.5 格、向上 2 格，兩個分量和長度都減半。</p>
        <ReadingBeat visible={seen} className="space-y-3">
          <h3 className="vi-subhead">當兩端重合<Listen from={21}/></h3>
          <p className="book-prose">B 與 A 重合時，水平和鉛直方向都沒有移動，得到<GlossaryWord id="零向量"/>，記作 <button {...link('zeroPair')} aria-label="對照重合的兩點"><Tex math="\overrightharpoon{0}=(0,0)"/></button>。它的長度是 0，沒有指定方向。</p>
          <h3 className="vi-subhead">把去程換成回程{compared&&<Listen from={22}/>}</h3>
          <p className="book-prose">讓 B 回到原位，切換到回程。起點和終點互換，兩個分量會怎麼變？</p>
        </ReadingBeat>
        <ReadingBeat visible={compared} className="space-y-3">
          <p className="book-prose">非零向量和它的<GlossaryWord id="反向量"/>等長、方向相反。沿原路折返，<button {...link('reverse')}>兩個分量都變號</button>，分別變成原來的<GlossaryWord id="相反數"/>。</p>
          <div className="vi-route-values">
            <p>去程　{pair([x,y])}</p>
            <p>回程　{pair([-x,-y])}</p>
            <p>兩段位移的長度都是 {n/4}。</p>
          </div>
          <button {...link('reverse')} className="vi-linked-math" aria-label="對照負號與反向量">
            <Tex display math={'-\\overrightharpoon{AB}='+pair([-x,-y]).replace(/−/g,'-')+'=\\overrightharpoon{BA}'}/>
          </button>
          <p className="book-prose">0 的相反數仍是 0，所以零向量的反向量就是它自己。</p>
        </ReadingBeat>
      </div>
    </div>
    <ReadingBeat visible={compared} className="vi-variation"><TripQuestion {...props}/></ReadingBeat>
  </>;
}

function TripQuestion({s,tone,advance,reached,teacher}:WorkProps){
  const {task,guided,focus,file,part,reading}=useVectorCue();
  const {link,active}=useLessonLinks();
  const choice=teacher||reached>=stage.practice?1:s.returnChoice;
  const correct=choice===1;
  const options:Point[]=[[-3,-4],[-3,4],[3,4]];
  const asking=task==='chooseTrip';
  const mark=active||focus;
  const outbound=mark==='outbound'||mark==='tripX'||mark==='tripY';
  const trace=!reading&&(file==='24'&&part<2||file==='25');
  const feedback=correct?<span><button {...link('inbound')}>回程</button><button {...link('backX')}>向左 3 格</button>、<button {...link('backY')}>向上 4 格</button>，兩個分量都變號。</span>:
    choice===0?'去程向下，回程還會向下嗎？':choice===2?'去程向右，回程還會向右嗎？':'先想水平方向，再想鉛直方向。';
  return <div className="vt-question" data-focus={mark}>
    <h3 className="vi-subhead">換一條路試試看<Listen from={24}/></h3>
    <div className="vt-trip">
      <p className="book-prose">這次去程<button {...link('tripX')}>向右 3 格</button>、<button {...link('tripY')}>向下 4 格</button>，位移是 <button {...link('outbound')}>(3, −4)</button>。</p>
      <svg viewBox="0 0 158 135" className="vt-return-plot" role="img" data-refs="tripX tripY outbound inbound backX backY"
        aria-label={'去程向右 3 格、向下 4 格'+(correct?'。回程向左 3 格、向上 4 格':'')}>
        <g strokeLinecap="round" fill="none">
          <path d="M42 22H108" stroke={green} opacity={mark==='tripX'?.35:0} strokeWidth="15"/>
          <path d="M108 22V110" stroke={ochre} opacity={mark==='tripY'?.35:0} strokeWidth="15"/>
          <path d="M108 110H42" stroke={green} opacity={mark==='backX'?.35:0} strokeWidth="15"/>
          <path d="M42 110V22" stroke={ochre} opacity={mark==='backY'?.35:0} strokeWidth="15"/>
          <path d="M42 22H108V110" stroke="#88837a" strokeWidth="1.6" strokeDasharray="4 4"/>
          {correct&&<path d="M108 110H42V22" stroke="#397871" strokeWidth="1.6" strokeDasharray="4 4"/>}
          {trace&&<Trace key={part} ink={part%2?ochre:green} path={part%2?
            file==='25'?'M42 110V22':'M108 22V110':
            file==='25'?'M108 110H42':'M42 22H108'}/>}
          <path d="M42 22L108 110" stroke={mark==='inbound'?green:indigo} opacity={mark==='outbound'||mark==='inbound'?.25:0} strokeWidth="16"/>
        </g>
        <g fontSize="15" fontWeight="600">
          <text x="75" y="15" textAnchor="middle" fill={green}>3 →</text>
          <text x="116" y="72" fill={ochre}>↓ 4</text>
          {correct&&<><text x="75" y="129" textAnchor="middle" fill={green}>← 3</text>
            <text x="3" y="72" fill={ochre}>↑ 4</text></>}
        </g>
        <g opacity={correct&&!outbound?.28:1}><Arrow start={[42,22]} end={[108,110]} color={indigo}/></g>
        {correct&&<g opacity={outbound?.23:1}><Arrow start={[108,110]} end={[42,22]} color={green} trace/></g>}
        <path {...link(correct&&!outbound?'inbound':'outbound')} d="M42 22L108 110" stroke="transparent" strokeWidth="24"/>
        <rect {...link('tripX')} x="37" y="0" width="80" height="30" fill="transparent"/>
        <rect {...link('tripY')} x="97" y="30" width="57" height="77" fill="transparent"/>
        {correct&&<g fill="transparent">
          <rect {...link('backX')} x="37" y="102" width="80" height="33"/>
          <rect {...link('backY')} x="0" y="30" width="52" height="72"/>
        </g>}
      </svg>
    </div>
    <ReadingQuestion prompt="沿原路回來，位移是哪一個？" result={correct?'right':choice===undefined?'open':'wrong'} feedback={feedback}>
      <div className="vt-options" role="group" aria-label="選出回程的位移" data-vn-focus={asking?'task':undefined}>
        {options.map((v,i)=><button type="button" className="c3-choice" key={i}
          aria-pressed={choice===i} disabled={correct||guided&&!asking}
          onClick={()=>{tone(i===1);advance(stage.reverse,{returnChoice:i})}}>{pair(v)}</button>)}
      </div>
    </ReadingQuestion>
    {correct&&reached===stage.reverse&&<ReadThrough onReach={()=>advance(stage.practice)}/>}
  </div>;
}
