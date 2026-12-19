import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, Hand, RotateCcw } from 'lucide-react';
import type { Links } from './VectorReading';
import { FigureRef, useLessonLinks } from './vectorReferences';
import { usePlaneMode, useVectorCue } from './VectorNarrator';
import { Trace } from './VectorIllustrations';
import { Tex } from '../components/MathFormula';
import { a,b,c,ab,compare,displacement,equal,fresh,pair,plus,signed,target,components,transfer,startC,endD,type Point,type VectorState } from './vectorModel';

export const indigo='#4947be', green='#087a68', ochre='#b45714';
const unit=38;
const px=([x,y]:Point):Point=>[39+(x+4)*unit,31+(4-y)*unit];
const matrix=(p:Point)=>'translate('+px(p).join(' ')+')';
const ticks=(n:number)=>Array.from({length:n},(_,i)=>i);
const steps:Record<string,Point>={ArrowLeft:[-1,0],ArrowDown:[0,-1],ArrowUp:[0,1],ArrowRight:[1,0]};

export function Arrow({start,end,color,wide=false,trace=false}:{
  start:Point;end:Point;color:string;wide?:boolean;trace?:boolean;
}) {
  const [dx,dy]=displacement(start,end),length=Math.hypot(dx,dy);
  if(length<.1)return <circle cx={start[0]} cy={start[1]} r="7" stroke={color} strokeWidth="3" fill="#fff"/>;
  const head=Math.min(length*.55,wide?18:14);
  return <g transform={'translate('+start.join(' ')+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
    <path className={trace?'vi-travel':undefined} pathLength="1" d={'M0 0 H'+(length-head*.75)} fill="none" stroke={color} strokeWidth={wide?8:4} strokeLinecap="round"/>
    <path className={trace?'vi-tip':undefined} d={'M'+length+' 0l-'+head+' '+head*.45+'v-'+head*.9+'Z'} fill={color}/>
    <circle r="4.7" fill="#fff" stroke={color} strokeWidth="2.8"/>
  </g>;
}

// A hint below the fold should not finish before the reader sees the control.
function Pulse({color}:{color:string}){
  const ring=useRef<SVGCircleElement>(null);
  useEffect(()=>{
    const el=ring.current;
    if(!el)return;
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        el.style.animationPlayState='running';
        observer.disconnect();
      }
    },{rootMargin:'-48px 0px 0px'});
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  return <circle ref={ring} className="vi-pulse" r="13" stroke={color} strokeWidth="2" fill="none"/>;
}

export function DragPoint({at,color,hint}:{at:Point;color:string;hint:boolean}){
  return <g transform={'translate('+at.join(' ')+')'} pointerEvents="none" aria-hidden="true">
    <circle className="vi-grip" r="13" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.6" strokeDasharray="3 3"/>
    {hint&&<Pulse color={color}/>}
  </g>;
}

const readPoint=(e:PointerEvent<SVGSVGElement>):Point=>{
  const cursor=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
  return [(cursor.x-39)/unit-4,4-(cursor.y-31)/unit];
};

function Grid({extra=false}:{extra?:boolean}){
  return <g fill="#77736d" fontSize="13" textAnchor="middle" className="vi-grid">
    {ticks(10).map(i=><g key={i}>
      <path d={'M'+(39+unit*i)+(extra?' -12v314':' 26v276')} stroke={i===4?'#a09d95':'#e4e1da'} strokeWidth={i===4?1.6:1}/>
      <text x={39+unit*i} y="322">{signed(i-4)}</text>
    </g>)}
    {extra&&<g><path d="M34 -7h352" stroke="#e4e1da"/><text x="16" y="-2">5</text></g>}
    {ticks(8).map(i=><g key={i}>
      <path d={'M34 '+(31+unit*i)+'h352'} stroke={i===4?'#a09d95':'#e4e1da'} strokeWidth={i===4?1.6:1}/>
      <text x="16" y={36+unit*i}>{signed(4-i)}</text>
    </g>)}
  </g>;
}

function Tag({p,name,color,above=false}:{p:Point;name:string;color:string;above?:boolean}){
  return <g transform={matrix(p)}><text x={above?9:-11} y={above?-9:21} fontSize="19" textAnchor="middle"
    stroke="#fffefa" strokeWidth="5" paintOrder="stroke" fontFamily="Georgia,serif" fontStyle="italic"
    fill={color} fontWeight="bold">{name}</text></g>;
}

type PlaneProps={
  state:VectorState;update:(patch:Partial<VectorState>)=>void;
  tone:(ok:boolean)=>void;teacher:boolean;
};
export function VectorPlane({state:s,update,tone,teacher,links,comparing,startCompare}:PlaneProps & {
  links:Links;comparing:boolean;startCompare:()=>void;
}) {
  const {beat:current,part,file,focus,guided,task,pilot,extended,reading}=useVectorCue();
  // Supplemental speech keeps the same scene without replaying the main trace.
  const beat=pilot&&file!=='0'+current?0:current;
  const {link}=links;
  const pointing=focus&&['arrow','start','end','size'].includes(focus)?focus:'';
  const active=extended?pointing:pilot?pointing||(guided?'':links.active)
    :links.active||(beat===3?(part===0?'start':part===1?'arrow':'size'):beat===4?'arrow':'');
  const [explore,setExplore]=usePlaneMode();
  const [showHint,setShowHint]=useState(!comparing&&!teacher);
  const [showExample,setShowExample]=useState(teacher);
  const [overlaid,setOverlaid]=useState(false);
  const [contrast,setContrast]=useState(false);
  const [moved,setMoved]=useState(false);
  const drag=useRef<{id:number;shift:Point}|null>(null);
  const d=showExample?target:s.d;
  const solved=showExample||s.built;
  const checked=showExample||s.compared;
  const point=explore?s.offset:d??c;
  const finish=plus(s.offset,ab);
  const adjust=task==='drag'||task==='place'||task==='check'||task==='retry'||['06','turn','xok','count'].includes(file);
  const locked=!comparing||(!explore&&solved)||!!guided&&!adjust;
  const takingTurn=task==='drag'||task==='place'||task==='retry';
  const [transition,setTransition]=useState(false);
  useEffect(()=>{
    if(!transition)return;
    const t=window.setTimeout(()=>setTransition(false),550);
    return ()=>window.clearTimeout(t);
  },[transition]);
  useEffect(()=>{
    if(pilot&&solved&&!reading&&(file==='09'||extended&&['compare','10','change'].includes(file))){
      setOverlaid(false);setContrast(true);
    }
  },[pilot,file,solved,extended,reading]);
  const start=explore?s.offset:c;
  const end=explore?finish:d;
  const knot=(p:Point):Point=>[Math.max(-4,Math.min(explore?2:5,Math.round(p[0]))),
    Math.max(-3,Math.min(explore?2:4,Math.round(p[1])))];
  const move=(p:Point)=>{
    if(locked)return;
    const candidate=knot(p);
    if(explore){
      if(!equal(candidate,s.offset))setMoved(true);
      update({offset:candidate});
    }
    else {setOverlaid(false);update({d:candidate,compared:false});}
  };
  const down=(e:PointerEvent<SVGSVGElement>)=>{
    if(locked||e.button!==0||!e.isPrimary||(e.target as Element).closest('[data-link]'))return;
    setShowHint(false);
    const at=readPoint(e);
    // Grab anywhere on the shaft without snapping its tail to the finger.
    const onArrow=explore && (e.target as Element).closest('[data-shaft],.vi-grip');
    drag.current={id:e.pointerId,shift:onArrow?displacement(at,point):[0,0]};
    e.currentTarget.setPointerCapture(e.pointerId);
    if(!onArrow)move(at);
  };
  const keyMove=(e:KeyboardEvent)=>{
    if(!steps[e.key]||locked)return;
    setShowHint(false);
    e.preventDefault();move(plus(point,steps[e.key]));
  };
  function check(){
    if(!d)return;
    const ok=equal(d,target);
    update({compared:true,built:ok});tone(ok);setOverlaid(!guided);
  }
  function newAttempt(){
    setShowExample(false);setOverlaid(false);setContrast(false);
    update({compared:false,d:null,built:false});
  }
  const coincident=end&&equal(start,end);
  const labels=(p:Point)=>[a,b].some(q=>equal(p,q));
  const result=!explore&&checked&&d&&<p className={solved?'vi-success':'vi-feedback'} role="status">{compare(d)}</p>;
  const showPoint=contrast||beat===9&&part>=1&&solved;
  const walk=focus==='walk'&&(explore||!solved);
  return <figure data-panel="main" className="vi-plane" data-focus={active||(focus==='walk'||focus==='where'?focus:'')}>
    <figcaption className="vi-toolbar">
      <strong>圖 1　箭頭與位移</strong>
      {!comparing?null:!explore?<button type="button" disabled={guided} className="c3-link" onClick={()=>{setExplore(true);setOverlaid(false);setContrast(false);}}>
        回看平移</button>:
        <button type="button" className="c3-link" disabled={guided} onClick={()=>update({offset:fresh.offset})}><RotateCcw size={15}/>復原</button>}
    </figcaption>
    <ol className="vi-phases" aria-label="圖一操作順序">
      {['看方向','平移','從 C 作圖'].map((name,i)=><li key={name}
        aria-current={i===(!comparing?0:explore?1:2)?'step':undefined}>{i+1}　{name}</li>)}
    </ol>
    <p className="vi-instruction"><span key={!comparing?'ab':explore?'move':'draw'}>{pilot?
      !comparing?extended?'點 A、B 或藍箭頭找課文，也能點課文找圖。':'從起點 A 看向終點 B，對照圖下方的記號。':explore?
      extended?'拖動綠箭頭。E、F 的位置改變時，位移也會變嗎？':'拖動綠箭頭時，留意 E 和 F 的位置與位移。':extended&&solved?
      contrast?'從 C 到 D 和從 C 到 T 一樣遠，位移也相同嗎？':'把兩支箭頭的起點疊在一起，終點也會重合嗎？':'從 C 畫相等的向量。點格點放置 D，也可拖曳調整。':
      !comparing?
      '點 A、B 或藍箭頭，對照課文的記號。':explore?
      '拖動綠箭頭，觀察長度和方向有沒有改變。':
      '從 C 畫相等的向量。點格點放置 D，也可拖曳調整。'}</span></p>
    <svg data-refs="start end arrow size where walk" data-vn-focus={takingTurn?'task':undefined} viewBox="0 0 420 334" role="img" aria-label={'藍箭頭 A'+pair(a)+' 到 B'+pair(b)+'。'+(!comparing?'':explore?
      '綠箭頭從 '+pair(s.offset)+' 到 '+pair(finish):'起點 C'+pair(c)+(d?'，終點 D'+pair(d):'，尚未選擇終點')+(contrast?'，另有橘箭頭從 C 到 T (3, 2)':''))}
      tabIndex={locked?undefined:0} aria-keyshortcuts={locked?undefined:'ArrowUp ArrowDown ArrowLeft ArrowRight'}
      onKeyDown={keyMove} onPointerDown={down}
      onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(plus(readPoint(e),drag.current.shift));}}
      onLostPointerCapture={()=>{drag.current=null;}} className={locked?'':'vi-touch'}>
      <Grid/>
      <g opacity={overlaid&&!active&&beat!==5 ? (pilot ? .58:.23) : 1}>
        <g className={active==='arrow'&&!pilot?'vi-reveal':''}>
          {(walk||active==='arrow'||active==='size')&&<path d="M77 183L191 107" stroke="#c8c7fc" strokeWidth="16" strokeLinecap="round"/>}
          <Arrow start={px(a)} end={px(b)} color={indigo}/>
        </g>
        {(active==='start'||active==='end')&&<circle transform={matrix(active==='start'?a:b)} r="13" fill="none" stroke={indigo} strokeWidth="2.5"/>}
        {active==='size'&&<g transform="translate(77 183) rotate(-33.69)" fill={indigo}>
          <path d="M0 -12v-10m0 5H137m0 5v-10" stroke={indigo} strokeWidth="2"/>
          <text x="68" y="-24" fontSize="17" textAnchor="middle">長度</text>
        </g>}
        <Tag p={a} name="A" color={indigo}/><Tag p={b} name="B" color={indigo} above/>
        {(!comparing||extended&&(locked||reading)&&!task)&&<g fill="transparent">
          <path {...link('arrow')} d="M77 183L191 107" stroke="transparent" strokeWidth={comparing?20:28}/>
          <circle {...link('start')} transform={matrix(a)} r="25"/>
          <circle {...link('end')} transform={matrix(b)} r="25"/>
        </g>}
      </g>
      {transition&&<g className="vo-previous" pointerEvents="none" aria-hidden>
        <Arrow start={px(s.offset)} end={px(finish)} color={green}/>
      </g>}
      {comparing&&<g className={showHint?'vi-new-arrow':undefined}>
      {!explore&&<g className="vi-overlay" style={{transform:overlaid?'translate(152px,38px)':'none',opacity:overlaid&&beat!==8 ? .72 : 0}}>
        <Arrow start={px(a)} end={px(b)} color={indigo} wide/>
      </g>}
      {pilot&&<g pointerEvents="none" aria-hidden="true">
        {end&&<path className="vo-light" opacity={focus==='green'||focus==='walk'&&(solved||explore)?1:0} d={'M'+px(start).join(' ')+'L'+px(end).join(' ')}
          stroke="#a4e0ce" strokeWidth="18" strokeLinecap="round"/>}
        {(showPoint||focus==='where')&&<circle className="vo-light" transform={matrix(ab)} r="14" opacity={focus==='where'?1:0}
          fill="#fbe2b6" stroke={ochre} strokeWidth="2"/>}
        <circle className="vo-light" transform={matrix(c)} r="16" opacity={!explore&&focus==='c'?1:0} fill="#69d9b3" fillOpacity=".3" stroke={green} strokeWidth="2"/>
        {d&&<circle className="vo-light" transform={matrix(d)} r="15" opacity={!explore&&focus==='d'?1:0} fill="none" stroke={green} strokeWidth="2"/>}
      </g>}
      {end&&!coincident&&<g data-shaft="">
        <Arrow start={px(start)} end={px(end)} color={green}/>
        <path d={'M'+px(start).join(' ')+'L'+px(end).join(' ')} stroke="transparent" strokeWidth="32"/>
      </g>}
      {!explore&&<>
        <circle transform={matrix(c)} r="5" fill="white" stroke={green} strokeWidth="3"/>
        <Tag p={c} name="C" color={green}/>
        {d&&!coincident&&<Tag p={d} name="D" color={green} above={!equal(d,b)}/>}
        {showPoint&&<>
          <Arrow start={px(c)} end={px(ab)} color={ochre} trace/>
          <Tag p={ab} name="T" color={ochre} above/>
        </>}
      </>}
      {explore&&!labels(start)&&<Tag p={start} name="E" color={green} above={start[1]===-3}/>}
      {explore&&!labels(finish)&&<Tag p={finish} name="F" color={green} above/>}
      {(pilot?explore||!solved:!locked)&&<DragPoint at={px(point)} color={green} hint={guided?!!takingTurn:explore?showHint:!d&&!teacher}/>}
      {showHint&&!guided&&<g aria-hidden="true" pointerEvents="none" transform={matrix(start)}>
        <g transform="translate(45 -42)">
          <g className="vi-gesture"><Hand size={30} fill="#fffefa" color={green}/></g>
        </g>
      </g>}
      </g>}
      {extended&&solved&&!explore&&<g stroke="transparent" strokeWidth="24" strokeLinecap="round" fill="transparent">
        <path {...link('walk')} d="M229 221L343 145"/>
        <circle {...link('walk')} cx="348" cy="140" r="21" stroke="none"/>
        {showPoint&&<path {...link('where')} d="M229 221L305 107"/>}
        {showPoint&&<circle {...link('where')} cx="310" cy="102" r="21" stroke="none"/>}
      </g>}
      {extended&&focus==='where'&&!showPoint&&<Tag p={ab} name="T" color={ochre} above/>}
      <g aria-hidden="true" pointerEvents="none">
        {pilot&&<g strokeWidth="12" strokeLinecap="round" fill="none">
          <path className="vo-light" d="M77 183H191" stroke="#b8e7da" opacity={focus==='right'?1:0}/>
          <path className="vo-light" d="M191 183V107" stroke="#f9d7ac" opacity={focus==='up'?1:0}/>
          <path className="vo-light" d="M343 221V145" stroke="#f9d7ac" opacity={focus==='upD'?1:0}/>
        </g>}
        <g className="vn-mark" opacity={beat===4&&part===1 ? .64 : 0} style={{transform:beat===4&&part===1?
          'translate(calc('+((start[0]-a[0])*unit)+'px * var(--vn-p)), calc('+((a[1]-start[1])*unit)+'px * var(--vn-p)))':
          'translate('+((start[0]-a[0])*unit)+'px,'+((a[1]-start[1])*unit)+'px)'}}>
          <Arrow start={px(a)} end={px(b)} color={green} wide/>
        </g>
        {beat===5&&<g><Trace path="M77 183H191" ink={green} draw={part===0}/>
          {part>0&&<Trace path="M191 183V107" ink={ochre}/>}</g>}
        {!pilot&&beat===6&&part>=2&&!explore&&<circle transform={matrix(c)} r="16" fill="none" stroke={green} strokeWidth="3"/>}
        {beat===7&&solved&&<g><Trace path="M229 221H343" ink={green} draw={part===0}/>
          {part>0&&<Trace path="M343 221V145" ink={ochre} draw={part===1}/>}</g>}
        {beat===8&&solved&&<g opacity=".55" style={{transform:part?'translate(152px,38px)':'translate(calc(152px * var(--vn-p)),calc(38px * var(--vn-p)))'}}>
          <Arrow start={px(a)} end={px(b)} color={indigo} wide/>
        </g>}
      </g>
    </svg>
    <div className="vi-readout vi-coordinates" aria-live="polite">
      {pilot&&(!comparing||current===3)?<><b>A {pair(a)} → B {pair(b)}</b>
        {extended?<div className="vo-symbols">
          <button {...link('arrow')} data-lit={active==='arrow'}>向量 <Tex math="\overrightharpoon{AB}"/></button>
          <button {...link('size')} data-lit={active==='size'}>長度 <Tex math="|\overrightharpoon{AB}|"/></button>
        </div>:<div className="vo-symbols">
          <span data-lit={active==='arrow'}>向量 <Tex math="\overrightharpoon{AB}"/></span>
          <span data-lit={active==='size'}>長度 <Tex math="|\overrightharpoon{AB}|"/></span>
        </div>}</>:!comparing?<><b>A {pair(a)} → B {pair(b)}</b><span>起點 → 終點</span></>:
        explore?<><b>E {pair(s.offset)} → F {pair(finish)}</b><span className={moved?'vi-constant':''}><FigureRef id="walk">位移 {pair(ab)}</FigureRef></span></>:
        <><b>C {pair(c)} → D {d?pair(d):'（　,　）'}</b>
          {extended&&contrast?<span className="vo-same-pair"><strong><button {...link('where')}>點 T (3, 2)</button></strong><strong><button {...link('walk')}>位移 (3, 2)</button></strong></span>:
            <span>{extended&&solved?<button {...link('walk')}>位移 {pair(ab)}</button>:checked&&d?'位移 '+pair(displacement(c,d)):'位移待核對'}</span>}</>}
    </div>
    <div className="vi-actions">
      {!comparing?<button className="c3-next" disabled={guided&&task!=='translate'} data-vn-focus={task==='translate'?'task':undefined} onClick={startCompare}>試試平移<ArrowRight size={17}/></button>:
        explore?<button className="c3-next" disabled={guided&&task!=='build'} data-vn-focus={task==='build'?'task':undefined}
          onClick={()=>{if(pilot)setTransition(true);setShowHint(false);setExplore(false);update({building:true});}}>
          {s.building||teacher?'回到作圖':'從 C 畫箭頭'}<ArrowRight size={17}/></button>:
        solved?<button className="c3-choice" disabled={guided} onClick={()=>{setContrast(false);setOverlaid(!overlaid);}}>
          {overlaid?'分開看':'疊合比較'}</button>:
        <button className="c3-next" data-vn-focus={task==='check'?'task':undefined} disabled={!d||checked||guided&&task!=='check'} onClick={check}>核對箭頭</button>}
    </div>
    {pilot&&!explore?<div className="vo-result">{result}</div>:result}
    {!explore&&solved&&<button type="button" disabled={guided} className="c3-link vi-contrast" aria-pressed={contrast}
      onClick={()=>{setOverlaid(false);setContrast(!contrast);}}>{contrast?'收起橘箭頭':'比較 (3, 2) 和 (2, 3)'}</button>}
    {!explore&&solved&&contrast&&<p className="vi-success">從 C 到 D，向右 3 格、向上 2 格。若把點 T (3, 2) 當終點，卻是<b>向右 2 格、向上 3 格</b>。兩支箭頭一樣長，方向卻不同。</p>}
    {!explore&&teacher&&<button className="c3-link" disabled={guided} onClick={newAttempt}>重新畫</button>}
  </figure>;
}

function endpointHint(d:Point){
  const step=components(transfer);
  const v=displacement(startC,d);
  if(equal(d,step))return '你把位移當成了終點坐標。這段位移要從 C 出發，從原點出發會走到別處。';
  if(equal(v,[0,0]))return '目前還停在 C。由 A 到 B 的兩個分量都不為 0。';
  if(equal(plus(v,step),[0,0]))return '現在畫成了回程的方向。請看從 A 到 B 的走法。';
  if(v[0]===step[0])return '水平分量對了。保留這個橫坐標，再從 C 的高度算要往上幾格。';
  if(v[1]===step[1])return '鉛直分量對了。保留這個高度，檢查第一個分量的正負。';
  return '你畫出的位移是 '+pair(v)+'。請與上面的兩個分量逐一比對。';
}

export function Endpoint({state:s,teacher,tone,update}:PlaneProps){
  const {beat,part,file,focus,full,report,task,guided,reading}=useVectorCue();
  const {link}=useLessonLinks();
  const [checked,setChecked]=useState(false);
  const done=teacher||s.placed;
  const [initiallyDone]=useState(done);
  const d=teacher?endD:s.endpoint;
  const point=d??startC;
  const edit=full&&task==='placeLast'&&!done;
  const locked=done||!!(full&&guided&&!edit);
  const move=([x,y]:Point)=>{
    if(locked)return;
    if(full)report?.('placeLast');
    setChecked(false);
    update({endpoint:[Math.min(5,Math.max(-4,Math.round(x))),Math.min(5,Math.max(-3,Math.round(y)))]});
  };
  const atStart=!!d&&equal(d,startC);
  return <div className={'vi-endpoint'+(full?' vf-place':'')} data-panel="endpoint">
    {full?<p className="book-prose">從<button {...link('startC')}>起點 C (2, −1)</button>出發，
      <button {...link('refX')}>向左 3 格</button>、<button {...link('refY')}>向上 4 格</button>，終點在哪裡？</p>:
      <><p className="book-prose">沿著淡藍色箭頭的方向走一樣遠，從 C 出發會到哪裡？</p>
        <p className="vi-instruction">從 C 出發，拖曳或點格點放置 D。每格 1 單位。</p></>}
    <svg viewBox="0 -38 420 372" role="img" tabIndex={locked?undefined:0}
      className={(full?'vf-plot vf-grid ':'')+(locked?'':'vi-touch')}
      data-vn-focus={edit&&!d?'task':undefined}
      data-refs={full?'startC refX refY destX destY endD cdFinal':undefined}
      aria-label={'藍箭頭從 A (4, 1) 到 B (1, 5)。起點 C '+pair(startC)+(d?'，終點 D '+pair(d):'，尚未選擇終點 D')} aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      onKeyDown={e=>{
        if(locked||!steps[e.key])return;
        e.preventDefault();move(plus(point,steps[e.key]));
      }} onPointerDown={e=>{
        if(locked||!e.isPrimary||e.button!==0)return;
        e.currentTarget.setPointerCapture(e.pointerId);move(readPoint(e));
      }} onPointerMove={e=>{
        if(e.currentTarget.hasPointerCapture(e.pointerId))move(readPoint(e));
      }}>
      <Grid extra/>
      {full&&<g pointerEvents="none">
        <path d="M343 145H229V-7" fill="none" stroke="#96a7b6" strokeWidth="2" strokeDasharray="5 5"/>
        <path d="M343 145H229" stroke={green} strokeWidth="13" opacity={focus==='refX'?.38:0}/>
        <path d="M229 145V-7" stroke={ochre} strokeWidth="13" opacity={focus==='refY'?.38:0}/>
        <circle cx="267" cy="221" r="17" fill="#ffdd88" opacity={focus==='startC'?.95:0}/>
        {done&&<>
          <path d="M267 221H153V69" fill="none" stroke="#7ba597" strokeWidth="2" strokeDasharray="5 4"/>
          <path d="M267 221H153" stroke={green} strokeWidth="14" opacity={focus==='destX'?.35:0}/>
          <path d="M153 221V69" stroke={ochre} strokeWidth="14" opacity={focus==='destY'?.35:0}/>
          <path d="M267 221L153 69" stroke="#ffdd88" strokeWidth="18" opacity={focus==='cdFinal'?.92:0}/>
          <circle cx="153" cy="69" r="16" fill="#ffdd88" opacity={focus==='endD'?.92:0}/>
        </>}
      </g>}
      <g opacity=".65">
        <Arrow start={px([4,1])} end={px([1,5])} color={indigo}/>
        <Tag p={[4,1]} name="A" color={indigo}/>
        <Tag p={[1,5]} name="B" color={indigo} above/>
      </g>
      {done&&<g className="vi-translate" data-enter={initiallyDone?undefined:'slide'} opacity=".45">
        <Arrow start={px(startC)} end={px(endD)} color={indigo} wide/>
      </g>}
      {d&&!atStart&&<Arrow start={px(startC)} end={px(d)} color={green}/>}
      {done&&file==='33a'&&!reading&&<g pointerEvents="none" aria-hidden="true">
        <Trace path="M267 221H153" ink={indigo} draw={part===0}/>
        {part>=2&&<Trace path="M153 221V69" ink={ochre} draw={part===2}/>}
      </g>}
      {done&&!full&&beat===34&&part>=3&&<g opacity=".55" pointerEvents="none" style={{transform:part===3?'translate(calc(-76px * var(--vn-p)),calc(76px * var(--vn-p)))':'translate(-76px,76px)'}}>
        <Arrow start={px([4,1])} end={px([1,5])} color={indigo} wide/>
      </g>}
      <circle transform={matrix(startC)} r="5" fill="white" stroke={green} strokeWidth="3"/>
      <Tag p={startC} name="C" color={green}/>
      {d&&!atStart&&<Tag p={d} name="D" color={green} above={!equal(d,[1,5])}/>}
      {!done&&<DragPoint at={px(point)} color={green} hint={!d&&!locked}/>}
      {full&&locked&&<g fill="transparent">
        <path {...link('refX')} d="M343 145H229" stroke="transparent" strokeWidth="34"/>
        <path {...link('refY')} d="M229 145V-7" stroke="transparent" strokeWidth="34"/>
        {done&&<>
          <path {...link('cdFinal')} d="M267 221L153 69" stroke="transparent" strokeWidth="31"/>
          <path {...link('destX')} d="M267 221H153" stroke="transparent" strokeWidth="35"/>
          <path {...link('destY')} d="M153 221V69" stroke="transparent" strokeWidth="35"/>
          <circle {...link('endD')} cx="153" cy="69" r="25"/>
        </>}
        <circle {...link('startC')} cx="267" cy="221" r="26"/>
      </g>}
    </svg>
    <div className="vi-readout" aria-live="polite">C {pair(startC)}　→　D {d?pair(d):'（　,　）'}</div>
    <div className="vi-actions vi-confirm">{done?<strong className="vi-ok" role="status">✓ 終點正確</strong>:
      <button type="button" className="c3-next" disabled={!d||locked} data-vn-focus={edit&&d?'task':undefined} onClick={()=>{
      if(!d)return;
      const ok=equal(d,endD);
      if(full)report?.('placeLast',ok?'landed':'moveAgain');
      setChecked(true);tone(ok);if(ok)update({placed:true});
    }}>核對終點</button>}</div>
    {full?<p className="vf-note" data-error={checked&&!done} role="status">{done?'從 C 加上位移 (−3, 4)，就到 D。':
      checked&&d?endpointHint(d):'每格 1 單位。點格點、拖曳或用方向鍵移動 D。'}</p>:
      checked&&!done&&d&&<p role="status" className="vi-feedback">{endpointHint(d)}</p>}
  </div>;
}
