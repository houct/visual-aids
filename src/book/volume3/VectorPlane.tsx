import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, Hand, RotateCcw } from 'lucide-react';
import type { Links } from '../components/guidedReading/FigureReferences';
import { FigureRef } from '../components/guidedReading/FigureReferences';
import { usePlaneMode, useVectorCue } from './VectorNarrator';
import { Trace } from './VectorIllustrations';
import { useVectorHelp, WalkDemo } from './VectorHelp';
import { Tex } from '../components/MathFormula';
import { a,b,c,ab,compare,displacement,equal,fresh,pair,plus,signed,target,type Point,type VectorState } from './vectorModel';

export const indigo='#4947be', green='#087a68', ochre='#b45714';
const unit=38;
const px=([x,y]:Point):Point=>[39+(x+4)*unit,31+(4-y)*unit];
const matrix=(p:Point)=>'translate('+px(p).join(' ')+')';
const ticks=(n:number)=>Array.from({length:n},(_,i)=>i);
const steps:Record<string,Point>={ArrowLeft:[-1,0],ArrowDown:[0,-1],ArrowUp:[0,1],ArrowRight:[1,0]};

export function Arrow({start,end,color,wide=false,trace=false,size=1}:{
  start:Point;end:Point;color:string;wide?:boolean;trace?:boolean;size?:number;
}) {
  const [dx,dy]=displacement(start,end),length=Math.hypot(dx,dy);
  if(length<.1)return <circle cx={start[0]} cy={start[1]} r={7*size} stroke={color} strokeWidth={3*size} fill="#fff"/>;
  const head=Math.min(length*.55,(wide?18:14)*size);
  return <g transform={'translate('+start.join(' ')+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
    <path className={trace?'vi-travel':undefined} pathLength="1" d={'M0 0 H'+(length-head*.75)} fill="none" stroke={color} strokeWidth={(wide?8:4)*size} strokeLinecap="round"/>
    <path className={trace?'vi-tip':undefined} d={'M'+length+' 0l-'+head+' '+head*.45+'v-'+head*.9+'Z'} fill={color}/>
    <circle r={4.7*size} fill="#fff" stroke={color} strokeWidth={2.8*size}/>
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

function Grid(){
  return <g fill="#77736d" fontSize="13" textAnchor="middle" className="vi-grid">
    {ticks(10).map(i=><g key={i}>
      <path d={'M'+(39+unit*i)+' 26v276'} stroke={i===4?'#a09d95':'#e4e1da'} strokeWidth={i===4?1.6:1}/>
      <text x={39+unit*i} y="322">{signed(i-4)}</text>
    </g>)}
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
export function VectorPlane({state:s,update,tone,teacher,links,comparing:started,startCompare}:PlaneProps & {
  links:Links;comparing:boolean;startCompare:()=>void;
}) {
  const {beat:current,part,file,focus,guided,task,reading}=useVectorCue();
  // Supplemental speech keeps the same scene without replaying the main trace.
  const beat=file!=='0'+current?0:current;
  const {link}=links;
  const pointing=focus&&['arrow','start','end','size'].includes(focus)?focus:'';
  const active=pointing;
  const [freeExplore,setExplore]=usePlaneMode();
  // A direct listen can start before any drawing. Use a temporary layer, even
  // if the learner has left an incorrect or unfinished point on the grid.
  const demo=!reading&&current>=7&&current<=10;
  const comparing=started||demo||!reading&&(current===4||current===5);
  const explore=freeExplore&&!demo;
  const [showHint,setShowHint]=useState(!comparing&&!teacher);
  const [showExample,setShowExample]=useState(teacher);
  const [overlay,setOverlaid]=useState(false);
  const overlaid=!demo&&overlay;
  const [showContrast,setContrast]=useState(false);
  const contrast=demo?current>=9:showContrast;
  const [moved,setMoved]=useState(false);
  const drag=useRef<{id:number;shift:Point}|null>(null);
  const d=demo||showExample?target:s.d;
  const solved=demo||showExample||s.built;
  const checked=demo||showExample||s.compared;
  const point=explore?s.offset:d??c;
  const finish=plus(s.offset,ab);
  const adjust=task==='drag'||task==='place'||task==='check'||task==='retry'||['06','turn','xok','count'].includes(file);
  const locked=!comparing||!started||(!explore&&solved)||!!guided&&!adjust;
  const takingTurn=task==='drag'||task==='place'||task==='retry';
  const [transition,setTransition]=useState(false);
  useEffect(()=>{
    if(!transition)return;
    const t=window.setTimeout(()=>setTransition(false),550);
    return ()=>window.clearTimeout(t);
  },[transition]);
  const feedback=!explore&&checked&&d
    ?contrast?'從 C 到 D 的位移是 (3, 2)，到 T 是 (2, 3)。等長、不同向。':compare(d)
    :undefined;
  const help=useVectorHelp(
    !comparing?'辨認箭頭':explore?'平移箭頭':'從 C 畫箭頭',
    !comparing?'先找箭頭尖端。向量的記號裡，哪個字母代表出發的地方？':
      explore?'拖曳綠箭頭，也可以點格點改變起點。比一比兩支箭頭各往右、往上幾格。':
      '先數 A 到 B 往右、往上各幾格。換成從 C 出發，哪兩個數要保持一樣？',
    !comparing?['空心圓在 A，表示從 A 出發。','尖端指向 B。讀作「向量 AB」，先讀起點，再讀終點。']:
      explore?['先看藍箭頭。從 A 出發，向右 3 格、向上 2 格。','從綠色起點 E 走同樣的路。移動 E 時，終點 F 也跟著移動。']:
      ['從 C 的橫坐標 1 往右數 3 格，先走到 (4, −1)。','從這裡往上數 2 格。請自己點出終點 D，再核對。'],
    feedback
  );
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
    help.dismiss();
    const ok=equal(d,target);
    update({compared:true,built:ok});tone(ok);setOverlaid(!guided);
  }
  function newAttempt(){
    setShowExample(false);setOverlaid(false);setContrast(false);
    update({compared:false,d:null,built:false});
  }
  const coincident=end&&equal(start,end);
  const labels=(p:Point)=>[a,b].some(q=>equal(p,q));
  const showPoint=contrast||beat===9&&part>=1&&solved;
  const walk=focus==='walk'&&(explore||!solved);
  return <figure data-panel="main" className="vi-plane" data-focus={active||(focus==='walk'||focus==='where'?focus:'')}>
    <figcaption className="vi-toolbar">
      <strong>圖 1　箭頭與位移</strong>
      {!comparing?null:!explore?<button type="button" disabled={guided||!reading} className="c3-link" onClick={()=>{setExplore(true);setOverlaid(false);setContrast(false);}}>
        回看平移</button>:
        <button type="button" className="c3-link" disabled={guided||!reading} onClick={()=>update({offset:fresh.offset})}><RotateCcw size={15}/>復原</button>}
    </figcaption>
    <ol className="vi-phases" aria-label="圖一操作順序">
      {['看方向','平移','從 C 作圖'].map((name,i)=><li key={name}
        aria-current={i===(!comparing?0:explore?1:2)?'step':undefined}>{i+1}　{name}</li>)}
    </ol>
    <p className="vi-instruction"><span key={!comparing?'ab':explore?'move':'draw'}>{
      !comparing?'點 A、B 或藍箭頭找課文，也能點課文找圖。':
      explore?'拖動綠箭頭。E、F 的位置改變時，位移也會變嗎？':solved?
      contrast?'從 C 到 D 和從 C 到 T 一樣遠，位移也相同嗎？':'把兩支箭頭的起點疊在一起，終點也會重合嗎？':'從 C 畫相等的向量。點格點放置 D，也可拖曳調整。'}</span></p>
    <svg data-refs="start end arrow size where walk" data-vn-focus={takingTurn?'task':undefined} viewBox="0 0 420 334" role="img" aria-label={'藍箭頭 A'+pair(a)+' 到 B'+pair(b)+'。'+(!comparing?'':explore?
      '綠箭頭從 '+pair(s.offset)+' 到 '+pair(finish):'起點 C'+pair(c)+(d?'，終點 D'+pair(d):'，尚未選擇終點')+(contrast?'，另有橘箭頭從 C 到 T (3, 2)':''))}
      tabIndex={locked?undefined:0} aria-keyshortcuts={locked?undefined:'ArrowUp ArrowDown ArrowLeft ArrowRight'}
      onKeyDown={keyMove} onPointerDown={down}
      onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(plus(readPoint(e),drag.current.shift));}}
      onLostPointerCapture={()=>{drag.current=null;}} className={locked?'':'vi-touch'}>
      <Grid/>
      <g opacity={overlaid&&!active&&beat!==5 ? .58 : 1}>
        <g>
          {(walk||active==='arrow'||active==='size')&&<path d="M77 183L191 107" stroke="#c8c7fc" strokeWidth="16" strokeLinecap="round"/>}
          <Arrow start={px(a)} end={px(b)} color={indigo}/>
        </g>
        {(active==='start'||active==='end')&&<circle transform={matrix(active==='start'?a:b)} r="13" fill="none" stroke={indigo} strokeWidth="2.5"/>}
        {active==='size'&&<g transform="translate(77 183) rotate(-33.69)" fill={indigo}>
          <path d="M0 -12v-10m0 5H137m0 5v-10" stroke={indigo} strokeWidth="2"/>
          <text x="68" y="-24" fontSize="17" textAnchor="middle">長度</text>
        </g>}
        <Tag p={a} name="A" color={indigo}/><Tag p={b} name="B" color={indigo} above/>
        {(!comparing||(locked||reading)&&!task)&&<g fill="transparent">
          <path {...link('arrow')} d="M77 183L191 107" stroke="transparent" strokeWidth={comparing?20:28}/>
          <circle {...link('start')} transform={matrix(a)} r="25"/>
          <circle {...link('end')} transform={matrix(b)} r="25"/>
        </g>}
      </g>
      {!comparing&&help.step>0&&<circle transform={matrix(help.step===1?a:b)} r="9" stroke={indigo} strokeWidth="2.3" fill="none" pointerEvents="none"/>}
      {transition&&<g className="vo-previous" pointerEvents="none" aria-hidden>
        <Arrow start={px(s.offset)} end={px(finish)} color={green}/>
      </g>}
      {comparing&&<g className={showHint?'vi-new-arrow':undefined}>
      {!explore&&<g className="vi-overlay" style={{transform:overlaid?'translate(152px,38px)':'none',opacity:overlaid&&beat!==8 ? .72 : 0}}>
        <Arrow start={px(a)} end={px(b)} color={indigo} wide/>
      </g>}
      <g pointerEvents="none" aria-hidden="true">
        {end&&<path className="vo-light" opacity={focus==='green'||focus==='walk'&&(solved||explore)?1:0} d={'M'+px(start).join(' ')+'L'+px(end).join(' ')}
          stroke="#a4e0ce" strokeWidth="18" strokeLinecap="round"/>}
        {(showPoint||focus==='where')&&<circle className="vo-light" transform={matrix(ab)} r="14" opacity={focus==='where'?1:0}
          fill="#fbe2b6" stroke={ochre} strokeWidth="2"/>}
        <circle className="vo-light" transform={matrix(c)} r="16" opacity={!explore&&focus==='c'?1:0} fill="#69d9b3" fillOpacity=".3" stroke={green} strokeWidth="2"/>
        {d&&<circle className="vo-light" transform={matrix(d)} r="15" opacity={!explore&&focus==='d'?1:0} fill="none" stroke={green} strokeWidth="2"/>}
      </g>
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
      {(explore||!solved)&&<DragPoint at={px(point)} color={green} hint={guided?!!takingTurn:explore?showHint:!d&&!teacher}/>}
      {showHint&&!guided&&reading&&explore&&<g aria-hidden="true" pointerEvents="none" transform={matrix(start)}>
        <g transform="translate(45 -42)">
          <g className="vi-gesture"><Hand size={30} fill="#fffefa" color={green}/></g>
        </g>
      </g>}
      </g>}
      {solved&&!explore&&<g stroke="transparent" strokeWidth="24" strokeLinecap="round" fill="transparent">
        <path {...link('walk')} d="M229 221L343 145"/>
        <circle {...link('walk')} cx="348" cy="140" r="21" stroke="none"/>
        {showPoint&&<path {...link('where')} d="M229 221L305 107"/>}
        {showPoint&&<circle {...link('where')} cx="310" cy="102" r="21" stroke="none"/>}
      </g>}
      {comparing&&(explore?<WalkDemo step={help.step} x="M77 183H191" y="M191 183V107"/>:
        <WalkDemo step={help.step} x="M229 221H343" y="M343 221V145"/>)}
      {comparing&&explore&&help.step===2&&<g transform={matrix(start)}>
        <WalkDemo step={2} x="M0 0h114" y="M114 0v-76"/>
      </g>}
      {!comparing&&(focus==='where'||focus==='walk')&&<g>
        <Tag p={c} name="C" color={green}/>
        <Arrow start={px(c)} end={px(target)} color={green}/>
        <Tag p={target} name="D" color={green} above/>
        <path {...link('walk')} d="M229 221L343 145" stroke="transparent" strokeWidth="24"/>
        <Arrow start={px(c)} end={px(ab)} color={ochre}/>
        <path {...link('where')} d="M229 221L305 107" stroke="transparent" strokeWidth="24"/>
        <Tag p={ab} name="T" color={ochre} above/>
      </g>}
      {comparing&&focus==='where'&&!showPoint&&<g>
        <circle transform={matrix(ab)} r="6" fill={ochre}/>
        <Tag p={ab} name="T" color={ochre} above/>
      </g>}
      <g aria-hidden="true" pointerEvents="none">
        <g strokeWidth="12" strokeLinecap="round" fill="none">
          <path className="vo-light" d="M77 183H191" stroke="#b8e7da" opacity={focus==='right'?1:0}/>
          <path className="vo-light" d="M191 183V107" stroke="#f9d7ac" opacity={focus==='up'?1:0}/>
          <path className="vo-light" d="M343 221V145" stroke="#f9d7ac" opacity={focus==='upD'?1:0}/>
        </g>
        <g className="vn-mark" opacity={beat===4&&part===1 ? .64 : 0} style={{transform:beat===4&&part===1?
          'translate(calc('+((start[0]-a[0])*unit)+'px * var(--vn-p)), calc('+((a[1]-start[1])*unit)+'px * var(--vn-p)))':
          'translate('+((start[0]-a[0])*unit)+'px,'+((a[1]-start[1])*unit)+'px)'}}>
          <Arrow start={px(a)} end={px(b)} color={green} wide/>
        </g>
        {beat===5&&<g><Trace path="M77 183H191" ink={green} draw={part===0}/>
          {part>0&&<Trace path="M191 183V107" ink={ochre}/>}</g>}
        {beat===7&&solved&&<g><Trace path="M229 221H343" ink={green} draw={part===0}/>
          {part>0&&<Trace path="M343 221V145" ink={ochre} draw={part===1}/>}</g>}
        {beat===8&&solved&&<g opacity=".55" style={{transform:part?'translate(152px,38px)':'translate(calc(152px * var(--vn-p)),calc(38px * var(--vn-p)))'}}>
          <Arrow start={px(a)} end={px(b)} color={indigo} wide/>
        </g>}
      </g>
    </svg>
    <div className="vi-readout vi-coordinates" aria-live="polite">
      {!comparing||current===3?<><b>A {pair(a)} → B {pair(b)}</b>
        <div className="vo-symbols">
          <button {...link('arrow')} data-lit={active==='arrow'}>向量 <Tex math="\overrightharpoon{AB}"/></button>
          <button {...link('size')} data-lit={active==='size'}>長度 <Tex math="|\overrightharpoon{AB}|"/></button>
        </div></>:
        explore?<><b>E {pair(s.offset)} → F {pair(finish)}</b><span className={moved?'vi-constant':''}><FigureRef id="walk">位移 {pair(ab)}</FigureRef></span></>:
        <><b>C {pair(c)} → D {d?pair(d):'（　,　）'}</b>
          {contrast?<span className="vo-same-pair"><strong><button {...link('where')}>點 T (3, 2)</button></strong><strong><button {...link('walk')}>位移 (3, 2)</button></strong></span>:
            <span>{solved?<button {...link('walk')}>位移 {pair(ab)}</button>:checked&&d?'位移 '+pair(displacement(c,d)):'位移待核對'}</span>}</>}
    </div>
    <div className="vi-actions" data-paired={!explore&&solved}>
      {!comparing?<button className="c3-next" disabled={guided&&task!=='translate'} data-vn-focus={task==='translate'?'task':undefined} onClick={startCompare}>試試平移<ArrowRight size={17}/></button>:
        explore?<button className="c3-next" disabled={!started||guided&&task!=='build'} data-vn-focus={task==='build'?'task':undefined}
          onClick={()=>{setTransition(true);setShowHint(false);setExplore(false);update({building:true});}}>
          {s.building||teacher?'回到作圖':'從 C 畫箭頭'}<ArrowRight size={17}/></button>:
        solved?<button className="c3-choice" disabled={guided||!reading} onClick={()=>{help.dismiss();setContrast(false);setOverlaid(!overlaid);}}>
          {overlaid?'分開看':'疊合比較'}</button>:
        <button className="c3-next" data-vn-focus={task==='check'?'task':undefined} disabled={!d||checked||guided&&task!=='check'} onClick={check}>核對箭頭</button>}
      {!explore&&solved&&<button type="button" disabled={guided||!reading} className="c3-link vi-contrast" aria-pressed={contrast}
        onClick={()=>{help.dismiss();setOverlaid(false);setContrast(!contrast);}}>{contrast?'收起橘箭頭':'比較 (3, 2) 和 (2, 3)'}</button>}
    </div>
    <div className="vo-result" data-result={feedback?(solved?'right':'wrong'):undefined}>{help.controls}</div>
    {!explore&&teacher&&<button className="c3-link" disabled={guided||!reading} onClick={newAttempt}>重新畫</button>}
  </figure>;
}
