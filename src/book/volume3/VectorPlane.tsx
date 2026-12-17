import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, Hand, RotateCcw } from 'lucide-react';
import type { Links } from './VectorReading';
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
  const {active,link}=links;
  const [explore,setExplore]=useState(!s.building&&!teacher);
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
  const locked=!comparing||(!explore&&(solved||overlaid));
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
    else update({d:candidate,compared:false});
  };
  const down=(e:PointerEvent<SVGSVGElement>)=>{
    if(locked||e.button!==0||!e.isPrimary)return;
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
    update({compared:true,built:ok});tone(ok);setOverlaid(true);
  }
  function newAttempt(){
    setShowExample(false);setOverlaid(false);setContrast(false);
    update({compared:false,d:null,built:false});
  }
  const coincident=end&&equal(start,end);
  const labels=(p:Point)=>[a,b].some(q=>equal(p,q));
  return <figure data-panel="main" className="vi-plane" data-focus={active}>
    <figcaption className="vi-toolbar">
      <strong>圖 1　{!comparing?'從 A 指向 B':explore?'平移整支箭頭':'從 C 畫出相等向量'}</strong>
      {!comparing?null:!explore?<button type="button" className="c3-link" onClick={()=>{setExplore(true);setOverlaid(false);setContrast(false);}}>
        回看平移</button>:
        <button type="button" className="c3-link" onClick={()=>update({offset:fresh.offset})}><RotateCcw size={15}/>復原</button>}
    </figcaption>
    <p className="vi-instruction">{!comparing?'點課文中有底色的詞或記號，也可以點圖中的 A、B 或箭頭。':explore?<><strong>拖曳綠箭頭</strong>，看看位移會不會變。也可以點格點換起點。</>:
      overlaid?'把藍箭頭的起點 A 平移到 C，對照兩個箭頭。':
      contrast?'從同一點 C 出發，兩支一樣長的箭頭，指向哪裡？':
      solved?'從 C 出發，終點落在 D。試著把兩支箭頭疊起來。':<><strong>{d&&!coincident?'拖曳 D':'從 C 拖出終點 D'}</strong>，讓新箭頭與藍箭頭相等。也可直接點格點。</>}</p>
    <svg viewBox="0 0 420 334" role="img" aria-label={'藍箭頭 A'+pair(a)+' 到 B'+pair(b)+'。'+(!comparing?'':explore?
      '綠箭頭從 '+pair(s.offset)+' 到 '+pair(finish):'起點 C'+pair(c)+(d?'，終點 D'+pair(d):'，尚未選擇終點')+(contrast?'，另有橘箭頭從 C 到 T (3, 2)':''))}
      tabIndex={locked?undefined:0} aria-keyshortcuts={locked?undefined:'ArrowUp ArrowDown ArrowLeft ArrowRight'}
      onKeyDown={keyMove} onPointerDown={down}
      onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(plus(readPoint(e),drag.current.shift));}}
      onLostPointerCapture={()=>{drag.current=null;}} className={locked?'':'vi-touch'}>
      <Grid/>
      <g opacity={overlaid&&!active ? .23 : 1}>
        <g className={active==='arrow'?'vi-reveal':''}>
          {active&&active!=='start'&&active!=='end'&&<path d="M77 183L191 107" stroke="#c8c7fc" strokeWidth="16" strokeLinecap="round"/>}
          <Arrow start={px(a)} end={px(b)} color={indigo}/>
        </g>
        {(active==='start'||active==='end')&&<circle transform={matrix(active==='start'?a:b)} r="13" fill="none" stroke={indigo} strokeWidth="2.5"/>}
        {active==='size'&&<g transform="translate(77 183) rotate(-33.69)" fill={indigo}>
          <path d="M0 -12v-10m0 5H137m0 5v-10" stroke={indigo} strokeWidth="2"/>
          <text x="68" y="-24" fontSize="17" textAnchor="middle">長度</text>
        </g>}
        <Tag p={a} name="A" color={indigo}/><Tag p={b} name="B" color={indigo} above/>
        {!comparing&&<g fill="transparent">
          <path {...link('arrow')} d="M77 183L191 107" stroke="transparent" strokeWidth="28"/>
          <circle {...link('start')} transform={matrix(a)} r="25"/>
          <circle {...link('end')} transform={matrix(b)} r="25"/>
        </g>}
      </g>
      {comparing&&<g className={showHint?'vi-new-arrow':undefined}>
      {!explore&&<g className="vi-overlay" style={{transform:overlaid?'translate(152px,38px)':'none',opacity:overlaid ? .72 : 0}}>
        <Arrow start={px(a)} end={px(b)} color={indigo} wide/>
      </g>}
      {end&&!coincident&&<g data-shaft="">
        <Arrow start={px(start)} end={px(end)} color={green}/>
        <path d={'M'+px(start).join(' ')+'L'+px(end).join(' ')} stroke="transparent" strokeWidth="32"/>
      </g>}
      {!explore&&<>
        <circle transform={matrix(c)} r="5" fill="white" stroke={green} strokeWidth="3"/>
        <Tag p={c} name="C" color={green}/>
        {d&&!coincident&&<Tag p={d} name="D" color={green} above={!equal(d,b)}/>}
        {contrast&&<>
          <Arrow start={px(c)} end={px(ab)} color={ochre} trace/>
          <Tag p={ab} name="T" color={ochre} above/>
        </>}
      </>}
      {explore&&!labels(start)&&<Tag p={start} name="E" color={green} above={start[1]===-3}/>}
      {explore&&!labels(finish)&&<Tag p={finish} name="F" color={green} above/>}
      {!locked&&<DragPoint at={px(point)} color={green} hint={explore?showHint:!d&&!teacher}/>}
      {showHint&&<g aria-hidden="true" pointerEvents="none" transform={matrix(start)}>
        <g transform="translate(45 -42)">
          <g className="vi-gesture"><Hand size={30} fill="#fffefa" color={green}/></g>
        </g>
      </g>}
      </g>}
    </svg>
    {!comparing?<button className="c3-next" onClick={startCompare}>平移一支相等的箭頭<ArrowRight size={17}/></button>:<>
    <div className={'vi-readout'+(explore?' vi-moving':'')} aria-live="polite">
      {explore?<><b>E {pair(s.offset)} → F {pair(finish)}</b><span className={moved?'vi-constant':''}>位移 {pair(ab)}</span></>:
        <><b>C {pair(c)}</b><span>→</span><b>D {d?pair(d):'（　,　）'}</b>{checked&&d&&<span>位移 {pair(displacement(c,d))}</span>}</>}
    </div>
    {!explore&&checked&&d&&<p className={solved?'vi-success':'vi-feedback'} role="status">{contrast?
      <>從 C 到 D，向右 3 格、向上 2 格。若把點 T (3, 2) 當終點，卻是<b>向右 2 格、向上 3 格</b>。兩支箭頭一樣長，方向卻不同。</>:compare(d)}</p>}
    <div className="vi-actions">
      {explore?<button className="c3-next" onClick={()=>{setShowHint(false);setExplore(false);update({building:true});}}>
        {s.building||teacher?'回到作圖':'換你畫一支相等的箭頭'}<ArrowRight size={17}/></button>:
        <>
          {(overlaid||solved)&&<button className="c3-choice" onClick={()=>{setContrast(false);setOverlaid(!overlaid);}}>
            {overlaid?solved?'分開看':'保留我的箭頭，繼續改':'疊合比較'}</button>}
          {solved&&<button type="button" className="c3-link" aria-pressed={contrast}
            onClick={()=>{setOverlaid(false);setContrast(!contrast);}}>{contrast?'收起橘箭頭':'比較 (3, 2) 和 (2, 3)'}</button>}
          {!solved&&!overlaid&&<button className="c3-next" disabled={!d} onClick={check}>確認並疊合</button>}
          {(teacher||!!d&&!solved)&&<button className="c3-link" onClick={newAttempt}>重新畫</button>}
        </>}
    </div>
    </>}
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
  const [checked,setChecked]=useState(false);
  const done=teacher||s.placed;
  const [initiallyDone]=useState(done);
  const d=teacher?endD:s.endpoint;
  const point=d??startC;
  const move=([x,y]:Point)=>{
    if(done)return;
    setChecked(false);
    update({endpoint:[Math.min(5,Math.max(-4,Math.round(x))),Math.min(5,Math.max(-3,Math.round(y)))]});
  };
  const atStart=!!d&&equal(d,startC);
  return <div className="vi-endpoint" data-panel="endpoint">
    <p className="book-prose">沿著淡藍色箭頭的方向走一樣遠，從 C 出發會到哪裡？</p>
    <p className="vi-instruction">{done?'從 C 向左 3 格、向上 4 格。':'拖曳或點格點放置 D，每格 1 單位。'}</p>
    <svg viewBox="0 -38 420 372" role="img" tabIndex={done?undefined:0} className={done?'':'vi-touch'}
      aria-label={'藍箭頭從 A (4, 1) 到 B (1, 5)。起點 C '+pair(startC)+(d?'，終點 D '+pair(d):'，尚未選擇終點 D')} aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      onKeyDown={e=>{
        if(done||!steps[e.key])return;
        e.preventDefault();move(plus(point,steps[e.key]));
      }} onPointerDown={e=>{
        if(done||!e.isPrimary||e.button!==0)return;
        e.currentTarget.setPointerCapture(e.pointerId);move(readPoint(e));
      }} onPointerMove={e=>{
        if(e.currentTarget.hasPointerCapture(e.pointerId))move(readPoint(e));
      }}>
      <Grid extra/>
      <g opacity=".65">
        <Arrow start={px([4,1])} end={px([1,5])} color={indigo}/>
        <Tag p={[4,1]} name="A" color={indigo}/>
        <Tag p={[1,5]} name="B" color={indigo} above/>
      </g>
      {done&&<g className="vi-translate" data-enter={initiallyDone?undefined:'slide'} opacity=".45">
        <Arrow start={px(startC)} end={px(endD)} color={indigo} wide/>
      </g>}
      {d&&!atStart&&<Arrow start={px(startC)} end={px(d)} color={green}/>}
      <circle transform={matrix(startC)} r="5" fill="white" stroke={green} strokeWidth="3"/>
      <Tag p={startC} name="C" color={green}/>
      {d&&!atStart&&<Tag p={d} name="D" color={green} above={!equal(d,[1,5])}/>}
      {!done&&<DragPoint at={px(point)} color={green} hint={!d}/>}
    </svg>
    <div className="vi-readout" aria-live="polite">C {pair(startC)}　→　D {d?pair(d):'（　,　）'}</div>
    {checked&&!done&&d&&<p role="status" className="vi-feedback">{endpointHint(d)}</p>}
    <div className="vi-actions vi-confirm">{done?<strong className="vi-ok" role="status">✓ 終點正確</strong>:
      <button type="button" className="c3-next" disabled={!d} onClick={()=>{
      if(!d)return;
      const ok=equal(d,endD);
      setChecked(true);tone(ok);if(ok)update({placed:true});
    }}>核對終點</button>}</div>
  </div>;
}
